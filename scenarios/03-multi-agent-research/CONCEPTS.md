# Core concepts: scenario 3

Generated from `concepts/cards.js`. Numbers in brackets are task statements in the official exam guide.

## The coordinator: decomposition and routing (1.2, 1.6)

A hub-and-spoke coordinator decides which subagents to use, splits the work and routes every message, so coverage and errors stay visible.

| Tempting | Architect |
|---|---|
| Blame the search agent for missing topics. | Look at what the coordinator assigned. |

**Rule of thumb:** Subagents all succeeded but coverage is poor → the coordinator’s decomposition.

- All subagent communication goes **through the coordinator**, for observability and consistent error handling.
- Pick subagents to suit the query; a quick fact does not need the full five-agent pipeline.
- Give each subagent a **distinct** subtopic or source type, to avoid duplicate work.
- Decomposition that is **too narrow** (visual arts only, for "creative industries") gives incomplete reports even when every subagent does its job.
- **Iterative refinement:** evaluate the draft for gaps, re-delegate targeted queries, re-synthesise.
- Fixed pipelines suit predictable work; open-ended investigations need **dynamic** decomposition.

## Spawning subagents and passing context (1.3)

Subagents start with a fresh, empty context: they only know what the coordinator puts in their task.

| Tempting | Architect |
|---|---|
| Assume the subagent can see the user’s request. | Put the scope, date range and findings into the task. |

**Rule of thumb:** If a subagent "ignored" something, check whether it was ever given it.

- The coordinator’s allowedTools must include the subagent tool (**Task** in the guide; **Agent** in newer SDKs).
- Pass prior findings **in the prompt**, for example search and analysis results for the synthesis agent.
- Use structured data that separates content from metadata (URL, document, page), so attribution survives.
- **Parallel:** emit several subagent calls in **one** coordinator response, not one per turn.
- Give subagents goals and quality criteria, not step-by-step procedures.
- **fork_session** creates independent branches from a shared baseline, for comparing approaches.

```py
options = ClaudeAgentOptions(
    allowed_tools=["Agent", "Read"],   # "Task" in older SDKs
    agents={"web_search": AgentDefinition(
        description="Searches the web for ONE sub-question.",
        prompt="Return findings with source URLs and dates.",
        tools=["WebSearch", "WebFetch"])})
```

## Tools for each agent (2.1, 2.3)

Each agent gets a few clearly described tools that fit its role. Overlap and over-provisioning cause misuse.

| Tempting | Architect |
|---|---|
| Give every agent every tool, for flexibility. | The minimum tools per role, plus narrow scoped helpers. |

**Rule of thumb:** Least privilege: only the tools the role needs.

- Near-identical tools (analyze_content vs analyze_document) get misrouted: rename and redescribe them, for example extract_web_results.
- Split a vague generic tool into purpose-specific ones: extract_data_points, summarize_content, verify_claim_against_source.
- A synthesis agent with web search wanders off-topic: restrict its tools.
- Replace open tools with constrained ones: load_document, which validates URLs, instead of fetch_url.
- For a frequent simple need, a **scoped** cross-role tool (verify_fact) beats full access or extra round trips.

## Failures and partial results (2.2, 5.3)

Handle transient failures locally, and report everything else to the coordinator with enough context to decide what to do next.

| Tempting | Architect |
|---|---|
| A generic "search unavailable" after retries. | Structured error context with partial results. |

**Rule of thumb:** Give the coordinator facts to decide with, not a shrug.

- Retry transient blips **inside** the subagent; propagate only what it cannot resolve.
- Report: failure type, what was attempted (the query), partial results and possible alternatives.
- "Zero results" is a valid answer; a timeout is an access failure. Report them differently.
- Anti-patterns: returning empty-as-success, and killing the whole workflow over one failure.
- Final reports carry **coverage notes** showing which areas are well supported and which have gaps.

## Context budgets across agents (5.1, 5.4)

Downstream agents have limited context, so upstream agents send compact, structured findings, and inputs are ordered with that in mind.

| Tempting | Architect |
|---|---|
| A bigger context window. | Structured, summarised inputs, ordered with the key points first. |

**Rule of thumb:** Long inputs: summary first, headers throughout.

- **Lost in the middle:** put a key-findings summary first and use clear section headers.
- Upstream agents return key facts, citations and relevance, not long prose or reasoning chains.
- Include dates, source locations and methodology with each finding.
- Between phases, summarise and inject the essentials into the next subagents.
- **Crash recovery:** each agent writes its state to a known location; the coordinator reloads a manifest on resume.

## Provenance, conflicts and dates (5.6)

Every claim keeps its source, from the first finding to the final report; conflicts are shown, never silently resolved.

| Tempting | Architect |
|---|---|
| Pick the newer figure, or average the two. | Report both, attributed, and flag the conflict. |

**Rule of thumb:** Never average or quietly pick between conflicting sources.

- **Claim–source mappings** (URL or document, excerpt) that every step preserves and merges.
- Two credible sources disagree: show both values with their sources and mark the point as contested.
- Require **publication or collection dates**, so time differences are not read as contradictions.
- Separate well-established findings from contested ones.
- Present each content type well: financial data as tables, news as prose, technical findings as lists.
