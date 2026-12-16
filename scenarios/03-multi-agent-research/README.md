# Scenario 3: Multi-agent research system

**Main domains:** D1 Agentic architecture & orchestration, D2 Tool design & MCP integration, D5 Context management & reliability

A coordinator agent splits a research question, sends subagents out in parallel and merges what they find. Follow a clean run, a failed search and a decomposition that misses half the topic.

Open the lab at `index.html#s3` in the app.

![Multi-agent research system](assets/demo.png)

## Cases

| Case | Stations | Steps |
|---|---|---|
| Market report | Research question → Coordinator → Web search subagent → Document subagent → Data subagent → Merge & check → Synthesize → Report | 8 |
| Search times out | Research question → Coordinator → Web search subagent (blocked) → Merge & check → Coordinator → Web search subagent → Report | 7 |
| Narrow decomposition | Research question → Coordinator → Document subagent → Merge & check (blocked) → Coordinator → Report | 6 |

## Concepts and where they live in the code

| Domain | Concept | Code | First seen |
|---|---|---|---|
| D1 | Task decomposition | `coordinator.py` | Market report, step 1 |
| D1 | Parallel subagents | `coordinator.py` | Market report, step 3 |
| D1 | Explicit context passing | `delegation_example.md` | Market report, step 4 |
| D1 | Coordinator decisions | `coordinator.py` | Search times out, step 4 |
| D1 | Re-delegation | `delegation_example.md` | Search times out, step 5 |
| D1 | Subagent quality | `prompts.py` | Narrow decomposition, step 3 |
| D1 | Root-cause analysis | `coordinator.py` | Narrow decomposition, step 4 |
| D2 | Tool scoping per agent | `coordinator.py` | Market report, step 5 |
| D4 | Structured subagent output | `prompts.py` | Market report, step 6 |
| D5 | Context in subagents | `delegation_example.md` | Market report, step 4 |
| D5 | Provenance | `prompts.py` | Market report, step 6 |
| D5 | Provenance and conflicts | `report_example.md` | Market report, step 7 |
| D5 | Error propagation | `prompts.py` | Search times out, step 3 |
| D5 | Partial results | `coordinator.py` | Search times out, step 4 |
| D5 | Coverage gaps | `report_example.md` | Search times out, step 7 |
| D5 | Coverage | `report_example.md` | Narrow decomposition, step 6 |

Exact line numbers for every step: [`code/STEP_MAP.md`](code/STEP_MAP.md).

## Exam traps

| Decision | Tempting answer | Architect's answer | Domain |
|---|---|---|---|
| Subagent answers miss earlier constraints | Assume subagents share the coordinator's history | Put the full context in each delegation prompt | D1 |
| Independent sub-areas | Delegate one at a time | Several Agent calls in one response | D1 |
| Report misses whole areas | Tune the subagents' prompts | Fix the coordinator's decomposition with a coverage check | D1 |
| A subagent's search fails | Return empty results, or abort the run | Structured error with attempts and partial results; record the gap | D5 |
| Sources give different figures | Average them or pick one | Report both, each with source and date | D5 |
| Tools for subagents | Give every subagent every tool | Each subagent gets only what its role needs | D2 |

Practice questions with code for each answer: [`QUIZ.md`](QUIZ.md).

## Files

| File | Language | Lines |
|---|---|---|
| [`code/coordinator.py`](code/coordinator.py) | python | 67 |
| [`code/prompts.py`](code/prompts.py) | python | 31 |
| [`code/delegation_example.md`](code/delegation_example.md) | markdown | 12 |
| [`code/report_example.md`](code/report_example.md) | markdown | 15 |
| `scenario.js` | the lab's data: map, cases, tagged code, traps, quiz | |
| `assets/` | 4 screenshots of the lab | |

The code is a teaching implementation: backends are stubs and it has not been run against live services. Check SDK and CLI details against the version you install.
