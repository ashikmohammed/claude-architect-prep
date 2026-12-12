"""Run Scenario 3, the multi-agent research system, on a local corpus and data set.

    python run.py                # live if ANTHROPIC_API_KEY is set, else a dry run
    python run.py --dry-run      # no API calls: checks the agents and the local files
    python run.py --question "How is AI changing the creative industries?"

The doc_analyst reads ./corpus and the data_analyst reads ./data. Both folders
hold small fictional fixtures so runs are repeatable; replace them with your own
files to research real material. The web_search subagent uses the built-in
WebSearch tool, so it needs no mock. A live run needs the claude CLI.
"""
import argparse
import asyncio
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from labkit import add_common_args, explain_mode, heading, live_requested, note

os.chdir(HERE)  # the subagents' ./corpus and ./data are relative to here
import coordinator

QUESTION = "How large is the EU heat-pump market for 2024-2026, and what limits its growth?"
WEB_TOOLS = {"WebSearch", "WebFetch"}

# What subagents send back in the "Search times out" case, in the shape SEARCH_PROMPT asks for.
SCRIPTED_RESULTS = {
    "web_search": {"findings": [], "status": "failed", "attempted": ["EU heat pump sales 2025"],
                   "error": {"type": "timeout", "detail": "search API did not answer in 30s"}},
    "doc_analyst": {"findings": [{"claim": "EU-21 sales were 2.64 million units in 2024",
                                  "source_url": "corpus/ehpa-2026.md#p3", "published": "2026-02-01",
                                  "quote": "Sales of heat pumps in the 21 tracked EU markets were 2.64 million units in 2024"}],
                    "status": "complete", "attempted": ["Grep 'million units' corpus/"], "error": None},
}


def check_result(result):
    """The checks a coordinator can run on a subagent's JSON before trusting it."""
    problems = []
    if result.get("status") not in {"complete", "partial", "failed"}:
        problems.append("status missing or unknown")
    if result["status"] != "complete" and not result.get("error"):
        problems.append("not complete, but no error says why")
    if result["status"] == "complete" and not result.get("findings"):
        problems.append("complete with no findings: an empty result passed off as success")
    for f in result.get("findings", []):
        missing = [k for k in ("claim", "source_url", "published", "quote") if not f.get(k)]
        if missing:
            problems.append(f"finding without {', '.join(missing)}")
    return problems


def readable_files(tools):
    if not {"Read", "Grep", "Glob"} & set(tools):
        return []
    return sorted(str(p) for d in ("corpus", "data") for p in Path(d).glob("*"))


def dry_run():
    heading("The team")
    note("coordinator tools: " + ", ".join(coordinator.options.allowed_tools))
    for name, agent in coordinator.agents.items():
        web = "web access" if WEB_TOOLS & set(agent.tools) else "no web access"
        note(f"{name:13} tools={agent.tools}  ({web})")
    assert not WEB_TOOLS & set(coordinator.agents["doc_analyst"].tools), "doc_analyst must stay off the web"

    heading("Local material the subagents can read")
    for f in readable_files(["Read"]):
        note(f)

    heading('Case "Search times out": what comes back, and what the coordinator checks')
    for name, result in SCRIPTED_RESULTS.items():
        problems = check_result(result)
        verdict = "well-formed" if not problems else "malformed: " + "; ".join(problems)
        note(f"{name}: status={result['status']}, {len(result['findings'])} finding(s), {verdict}")
        if result["error"]:
            note(f"  error: {json.dumps(result['error'])}  -> keep the gap, retry once with a narrower query")
    bad = {"findings": [], "status": "complete", "attempted": ["q"], "error": None}
    note("a silent empty result would be caught: " + "; ".join(check_result(bad)))


def main():
    p = add_common_args(argparse.ArgumentParser(description=__doc__.splitlines()[0]))
    p.add_argument("--question", default=QUESTION)
    args = p.parse_args()
    live = live_requested(args)
    explain_mode(live, needs_cli=live)
    if live:
        heading(args.question)
        asyncio.run(coordinator.research(args.question))
    else:
        dry_run()


if __name__ == "__main__":
    main()
