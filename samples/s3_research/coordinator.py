"""Scenario 3: multi-agent research system (Claude Agent SDK).

A coordinator plans the sub-areas, delegates them to specialised subagents in
parallel, then writes one report in which every claim keeps its source.

  python coordinator.py                    # local corpus + dataset
  python coordinator.py --web              # also adds a web_search subagent
  python coordinator.py --simulate-timeout # the doc analyst's first file read fails
  python coordinator.py --question "..."   # your own question

Subagents only see the prompt the coordinator writes for them, so the
coordinator must pass all the context they need (question, sub-area, scope).
"""
import argparse
import asyncio
import json
from pathlib import Path

from claude_agent_sdk import (
    AgentDefinition, AssistantMessage, ClaudeAgentOptions, ClaudeSDKClient,
    HookMatcher, ResultMessage, ToolUseBlock,
)

HERE = Path(__file__).parent
OUT = HERE / "out"

QUESTION = ("How did the European residential heat pump market perform in 2025, "
            "what drove it, and what are the risks for 2026?")

COORDINATOR_PROMPT = """You lead a research team. You do not read sources yourself:
you delegate to subagents with the Agent tool.
1. Write down the sub-areas the question covers, and check them against the full
   scope of the question before you delegate (size of the market, drivers, risks,
   and any figures that need checking against data).
2. Delegate independent sub-areas in parallel: several Agent calls in one response.
3. Each subagent sees only your prompt. Give it the question, its sub-area, the
   time window, and where to look.
4. If a subagent reports status "failed" or "partial", keep what it found, record
   the gap, and retry once with a narrower task.
5. Every claim keeps its source. When sources disagree, report both figures with
   source and date and explain the difference if a source does; never average them.
6. Write the report only after every subagent has returned its result.
Return the final report in the required JSON shape."""

FINDINGS_SHAPE = """Return JSON only, in this shape:
{"findings": [{"claim": "...", "source": "...", "published": "YYYY-MM-DD or unknown",
               "quote": "exact words or numbers from the source"}],
 "status": "complete" | "partial" | "failed",
 "attempted": ["what you searched or read"],
 "error": {"type": "timeout" | "no_results" | "access_denied", "detail": "..."} or null}
If a step fails, say so in status and error. Never return an empty findings list
as if the topic had no results."""

AGENTS = {
    "doc_analyst": AgentDefinition(
        description="Reads the reports in ./corpus and extracts claims with page "
                    "references. Use for anything the published reports say.",
        prompt="You read the documents in ./corpus for ONE sub-area given in your task. "
               "Set source to the file and page, e.g. corpus/x.md#page2.\n" + FINDINGS_SHAPE,
        tools=["Read", "Grep", "Glob"],
        model="sonnet",
        background=False,  # the coordinator waits for each result
    ),
    "data_analyst": AgentDefinition(
        description="Computes figures from the CSV files in ./data (totals, changes, "
                    "shares). Use to check numbers that reports state.",
        prompt="You compute figures from ./data for ONE sub-area given in your task. "
               "Read data/README.md for scope first. Do the arithmetic step by step. "
               "Set source to the file and columns used.\n" + FINDINGS_SHAPE,
        tools=["Read", "Grep", "Glob"],
        model="sonnet",
        background=False,  # the coordinator waits for each result
    ),
}

WEB_AGENT = AgentDefinition(
    description="Finds recent public sources on ONE sub-area on the web. Returns "
                "findings with URL, date and quote.",
    prompt="You search the web for ONE sub-area given in your task. "
           "Set source to the URL.\n" + FINDINGS_SHAPE,
    tools=["WebSearch", "WebFetch"],
    model="sonnet",
    background=False,
)

REPORT_SCHEMA = {
    "type": "object",
    "additionalProperties": False,
    "required": ["question", "sub_areas", "sections", "conflicts", "gaps"],
    "properties": {
        "question": {"type": "string"},
        "sub_areas": {"type": "array", "items": {"type": "string"}},
        "sections": {"type": "array", "items": {
            "type": "object", "additionalProperties": False,
            "required": ["heading", "claims"],
            "properties": {
                "heading": {"type": "string"},
                "claims": {"type": "array", "items": {
                    "type": "object", "additionalProperties": False,
                    "required": ["text", "sources"],
                    "properties": {"text": {"type": "string"},
                                   "sources": {"type": "array", "items": {"type": "string"}}}}}}}},
        "conflicts": {"type": "array", "items": {
            "type": "object", "additionalProperties": False,
            "required": ["topic", "positions", "explanation"],
            "properties": {
                "topic": {"type": "string"},
                "positions": {"type": "array", "items": {"type": "string"}},
                "explanation": {"type": "string"}}}},
        "gaps": {"type": "array", "items": {"type": "string"}},
    },
}


def deny(reason):
    return {"hookSpecificOutput": {"hookEventName": "PreToolUse",
            "permissionDecision": "deny", "permissionDecisionReason": reason}}


class Trace:
    """Hooks that log and steer delegation, and optionally inject one failure."""

    def __init__(self, simulate_timeout=False):
        self.simulate_timeout = simulate_timeout
        self.failed_once = False
        self.delegations = []

    async def on_agent_call(self, input_data, tool_use_id, context):
        ti = input_data["tool_input"]
        self.delegations.append(ti)
        print(f"\n[delegate -> {ti.get('subagent_type')}] {ti.get('description', '')}")
        print("   prompt: " + ti.get("prompt", "").replace("\n", " ")[:300])
        # Wait for the subagent's findings. Left to default, the CLI may start it in
        # the background and the coordinator could write its report before they arrive.
        return {"hookSpecificOutput": {"hookEventName": "PreToolUse",
                "permissionDecision": "allow",
                "updatedInput": {**ti, "run_in_background": False}}}

    async def on_source_tool(self, input_data, tool_use_id, context):
        # Delegation enforced in code: only subagents (they carry an agent_id) may read sources.
        if "agent_id" not in input_data:
            return deny("The coordinator does not read sources. Delegate with the Agent tool.")
        # Optionally fail the first corpus read, as a source outage would.
        path = input_data["tool_input"].get("file_path", "")
        if (self.simulate_timeout and not self.failed_once
                and input_data["tool_name"] == "Read" and "/corpus/" in path):
            self.failed_once = True
            print(f"   [hook] simulated timeout reading {Path(path).name}")
            return deny("TIMEOUT: document store did not respond in 30s. "
                        "The file may be readable on retry.")
        return {}

    async def on_subagent_stop(self, input_data, tool_use_id, context):
        print(f"[subagent done] {input_data.get('agent_type')}")
        return {}


def build_options(trace, web=False):
    agents = dict(AGENTS)
    allowed = ["Agent", "Read", "Grep", "Glob"]  # pre-approved for the subagents
    if web:
        agents["web_search"] = WEB_AGENT
        allowed += ["WebSearch", "WebFetch"]
    return ClaudeAgentOptions(
        cwd=str(HERE),
        system_prompt=COORDINATOR_PROMPT,
        agents=agents,
        tools=allowed,
        allowed_tools=allowed,    # nothing waits for a person to approve
        max_turns=30,
        output_format={"type": "json_schema", "schema": REPORT_SCHEMA},
        hooks={
            "PreToolUse": [HookMatcher(matcher="Agent", hooks=[trace.on_agent_call]),
                           HookMatcher(matcher="Read|Grep|Glob", hooks=[trace.on_source_tool])],
            "SubagentStop": [HookMatcher(hooks=[trace.on_subagent_stop])],
        },
    )


def to_markdown(report):
    lines = [f"# {report['question']}", "", "Sub-areas: " + "; ".join(report["sub_areas"]), ""]
    for s in report["sections"]:
        lines += [f"## {s['heading']}", ""]
        lines += [f"- {c['text']} [{'; '.join(c['sources'])}]" for c in s["claims"]]
        lines.append("")
    if report["conflicts"]:
        lines += ["## Where sources disagree", ""]
        for c in report["conflicts"]:
            lines += [f"**{c['topic']}**", ""] + [f"- {p}" for p in c["positions"]]
            lines += ["", c["explanation"], ""]
    if report["gaps"]:
        lines += ["## Gaps", ""] + [f"- {g}" for g in report["gaps"]]
    return "\n".join(lines) + "\n"


async def research(question, web=False, simulate_timeout=False):
    trace = Trace(simulate_timeout)
    result = None
    async with ClaudeSDKClient(options=build_options(trace, web)) as client:
        await client.query(question)
        async for msg in client.receive_response():
            if isinstance(msg, AssistantMessage) and msg.parent_tool_use_id is None:
                parallel = sum(isinstance(b, ToolUseBlock) and b.name == "Agent" for b in msg.content)
                if parallel > 1:
                    print(f"\n[coordinator] {parallel} subagents started in one response (parallel)")
            if isinstance(msg, ResultMessage):
                result = msg
    if result is None or result.is_error or not result.structured_output:
        raise SystemExit(f"run failed: {result and (result.subtype, result.errors)}")
    report = result.structured_output
    OUT.mkdir(exist_ok=True)
    (OUT / "report.json").write_text(json.dumps(report, indent=2))
    (OUT / "report.md").write_text(to_markdown(report))
    print(f"\n[done] turns={result.num_turns} delegations={len(trace.delegations)} "
          f"-> out/report.md")
    return report


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--question", default=QUESTION)
    ap.add_argument("--web", action="store_true")
    ap.add_argument("--simulate-timeout", action="store_true")
    a = ap.parse_args()
    report = asyncio.run(research(a.question, a.web, a.simulate_timeout))
    print("\n" + to_markdown(report))
