# Scenario 1: Customer support resolution agent

**Main domains:** D1 Agentic architecture, D2 Tool design & MCP, D5 Context & reliability

A support agent built on the Claude Agent SDK, with four tools (`get_customer`,
`lookup_order`, `process_refund`, `escalate_to_human`) and three hooks. The lab follows
three cases along a route map and highlights the code for each step.

![Demo, blocked step](assets/demo-step-blocked.png)

## Cases

| Case | Path | What it teaches |
|---|---|---|
| Refund, $89 | message → loop → gate (blocked) → verify → lookup → gate (allowed) → refund (timeout, retry) → resolve | Hooks enforce order; descriptions steer tool choice; structured errors; case facts |
| Refund, $1,240 | message → verify → lookup → gate (blocked: over limit) → escalate → resolve | Limits in code; structured handoff |
| Asks for a person | message → loop → escalate → resolve | An explicit request is enough; sentiment alone isn't |

## Concepts and where they live in the code

| Concept | Domain | Code |
|---|---|---|
| Agentic loop exits on `stop_reason`, not on reply text | D1 | `loop.py`, `run()` |
| PreToolUse hook denies a call (`permissionDecision: "deny"`) | D1 | `agent_sdk.py`, `refund_gate`, `deny` |
| PostToolUse hook trims and normalises output (`updatedToolOutput`) | D1, D5 | `agent_sdk.py`, `trim_order` |
| Tool descriptions say when, and when not, to use a tool | D2 | `agent_sdk.py`, `@tool(...)` blocks |
| Structured errors: `errorCategory`, `isRetryable`, `is_error` | D2 | `agent_sdk.py`, `process_refund`, `error` |
| Small, scoped tool set (`allowed_tools`) | D2 | `agent_sdk.py`, `options` |
| Escalation triggers and structured handoff | D1, D5 | `agent_sdk.py`, `escalate_to_human` |
| Case-facts block sent every turn | D5 | `agent_sdk.py`, `case_facts`, `inject_case_facts` |

For the exact line numbers of every demo step, see [`code/STEP_MAP.md`](code/STEP_MAP.md).

![Code panel](assets/code-panel-refund-gate.png)

## Exam traps

| Decision | Tempting answer | Architect's answer |
|---|---|---|
| Make "verify before refund" reliable | Stronger prompt wording | PreToolUse hook that blocks until verified |
| Agent picks the wrong tool | Add a router or more tools | Rewrite descriptions: input, output, when not to use |
| When to escalate | Negative sentiment, low self-rated confidence | Explicit request, policy gap or limit, no progress |
| A tool fails | Empty success, generic error string | `is_error` + category + retryable flag + message |
| Long chats lose amounts and IDs | Bigger window, summarise more | Persistent case-facts block |
| End the loop | Parse text for "done"; iteration cap | `stop_reason` "end_turn"; cap only as safety net |
| Mixed backend formats | Ask Claude to convert | PostToolUse hook normalises |

## Files

| File | What it is |
|---|---|
| `code/agent_sdk.py` | The agent: tools, hooks, options (Claude Agent SDK, Python). Backends (`crm`, `orders`, `payments`, `helpdesk`, `text_of`) are stubs. |
| `code/loop.py` | The Messages API loop that the Agent SDK runs for you, shown for understanding |
| `code/quiz_answers.py` | Each practice question as tempting code vs architect code |
| `code/STEP_MAP.md` | Demo step → file and line numbers |
| `assets/*.png` | Screenshots of the lab |

The code is a teaching implementation, not a production service. The hook and tool return
formats follow the Claude Agent SDK hooks documentation (code.claude.com/docs/en/agent-sdk/hooks).
Check them against the SDK version you install.
