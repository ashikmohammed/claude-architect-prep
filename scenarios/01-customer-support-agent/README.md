# Scenario 1: Customer support resolution agent

**Main domains:** D1 Agentic architecture & orchestration, D2 Tool design & MCP integration, D5 Context management & reliability

A support agent on the Claude Agent SDK with four tools and three hooks. Send a request down the line and see which exam domain each design decision tests.

Open the lab at `index.html#s1` in the app.

![Customer support resolution agent](assets/demo.png)

## Cases

| Case | Stations | Steps |
|---|---|---|
| Refund, $89 | Customer message → Agentic loop → Policy gate (blocked) → Verify identity → Look up order → Policy gate → Issue refund → Resolve & reply | 8 |
| Refund, $1,240 | Customer message → Verify identity → Look up order → Policy gate (blocked) → Escalate to human → Resolve & reply | 6 |
| Asks for a person | Customer message → Agentic loop → Escalate to human → Resolve & reply | 4 |

## Concepts and where they live in the code

| Domain | Concept | Code | First seen |
|---|---|---|---|
| D1 | Agentic loop | `loop.py` | Refund, $89, step 2 |
| D1 | Programmatic enforcement with hooks | `agent_sdk.py` | Refund, $89, step 3 |
| D1 | PostToolUse hooks | `agent_sdk.py` | Refund, $89, step 5 |
| D1 | Prerequisite gates | `agent_sdk.py` | Refund, $89, step 6 |
| D1 | Loop termination | `agent_sdk.py` | Refund, $89, step 8 |
| D1 | Workflow design | `agent_sdk.py` | Refund, $1,240, step 1 |
| D1 | Structured handoff | `agent_sdk.py` | Refund, $1,240, step 5 |
| D2 | Scoping tools per agent | `agent_sdk.py` | Refund, $89, step 1 |
| D2 | Tool descriptions | `agent_sdk.py` | Refund, $89, step 4 |
| D2 | Structured error responses | `agent_sdk.py` | Refund, $89, step 7 |
| D5 | Trimming tool output | `agent_sdk.py` | Refund, $89, step 5 |
| D5 | Case-facts block | `agent_sdk.py` | Refund, $89, step 8 |
| D5 | Handling ambiguity | `agent_sdk.py` | Refund, $1,240, step 3 |
| D5 | Escalation triggers | `agent_sdk.py` | Refund, $1,240, step 4 |
| D5 | Preserving context | `agent_sdk.py` | Refund, $1,240, step 5 |
| D5 | Escalation patterns | `loop.py` | Refund, $1,240, step 6 |

Exact line numbers for every step: [`code/STEP_MAP.md`](code/STEP_MAP.md).

## Exam traps

| Decision | Tempting answer | Architect's answer | Domain |
|---|---|---|---|
| Make "verify before refund" reliable | Stronger, louder prompt wording | PreToolUse hook that blocks until verified | D1 |
| Agent picks the wrong tool | Add a router, or more tools | Rewrite descriptions: input, output, when not to use | D2 |
| Decide when to escalate | Negative sentiment, or low self-rated confidence | Explicit request, policy gap or limit, no progress possible | D5 |
| A tool call fails | Empty success, or a generic error string | isError + errorCategory + isRetryable + message | D2 |
| Long chats lose amounts and IDs | Bigger context window, or summarise more | Persistent case-facts block sent every turn | D5 |
| End the agentic loop | Parse reply text for "done"; iteration cap | stop_reason "end_turn"; cap only as a safety net | D1 |
| Backends return mixed formats | Ask Claude in the prompt to convert them | PostToolUse hook normalises before Claude sees it | D1 |

Practice questions with code for each answer: [`QUIZ.md`](QUIZ.md).

## Files

| File | Language | Lines |
|---|---|---|
| [`code/agent_sdk.py`](code/agent_sdk.py) | python | 115 |
| [`code/loop.py`](code/loop.py) | python | 23 |
| `scenario.js` | the lab's data: map, cases, tagged code, traps, quiz | |
| `assets/` | 4 screenshots of the lab | |

## Run it

From the repository root, after `pip install -r requirements.txt` (see [SETUP.md](../../SETUP.md)):

```bash
python lab.py 1 --dry-run   # no API key needed: local mocks, nothing sent to Claude
python lab.py 1             # live, once ANTHROPIC_API_KEY is set
```

These files make the lab runnable. They are hand-written, not generated from `scenario.js`:

| File | What it is |
|---|---|
| `code/backends.py` | Local mocks of the business systems the support agent calls. |
| `code/fixtures/` | 2 sample files for the lab |
| `code/loop_support.py` | What loop.py needs to run on the plain Messages API, built from agent_sdk.py. |
| `code/run.py` | Run Scenario 1, the customer support agent, against the local mocks. |

The code is a teaching implementation. What it calls besides Claude is a small local mock or sample; swap in your own. Check SDK and CLI details against the version you install.
