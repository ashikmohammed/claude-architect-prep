# Core concepts: scenario 1

Generated from `concepts/cards.js`. Numbers in brackets are task statements in the official exam guide.

## The agent loop and conversation history (1.1)

An agent is a loop: send the conversation, run the tools Claude asks for, append the results, repeat until Claude says it is done.

| Tempting | Architect |
|---|---|
| Stop when the reply contains text, or after N iterations. | Stop when stop_reason is "end_turn". |

**Rule of thumb:** If an answer decides when to stop by reading Claude’s words, it is wrong.

- **stop_reason** drives the loop: `"tool_use"` means run tools and continue; `"end_turn"` means finished.
- Each `tool_result` goes in a user message right after the assistant message holding its `tool_use`, with matching ids.
- Send the full history every request. The API keeps no memory between calls.
- Let the model choose tools from context; hard-coded sequences break on requests they did not anticipate. Enforce only the orderings that matter, in code.
- An iteration cap is a safety net, never the main stop condition. Do not parse the reply text for "done".

```py
while True:
    r = client.messages.create(model=M, tools=tools, messages=history, max_tokens=1024)
    history.append({"role": "assistant", "content": r.content})
    if r.stop_reason != "tool_use":
        break
    history.append({"role": "user", "content": run_tools(r.content)})
```

## Enforced workflows, multi-issue requests and handoffs (1.4)

When an ordering or limit must hold every time (verify before refund, $500 cap), enforce it with code gates, not prompt wording.

| Tempting | Architect |
|---|---|
| "Always verify first" in the system prompt. | A PreToolUse gate that blocks refunds until the customer is verified. |

**Rule of thumb:** Financial or compliance rule + "sometimes fails" = move it from the prompt into code.

- **Prerequisite gate:** track "verified" in session state when get_customer succeeds, and block lookup_order and process_refund until it is set.
- Check **cumulative** amounts per order or case, so a $1,200 refund cannot slip through as three $400 refunds.
- **Multi-concern messages:** split into separate items, investigate each (in parallel where possible) with shared context, then reply once.
- **Structured handoff** to humans: customer id, root cause, amounts, what was tried, recommended action. The human does not have the transcript.

## Hooks: intercept tool calls and results (1.5)

Agent SDK hooks run your code around every tool call: PreToolUse can block a call, PostToolUse can rewrite what Claude sees.

| Tempting | Architect |
|---|---|
| Explain the date formats and status codes in the system prompt. | A PostToolUse hook that converts them before Claude sees the result. |

**Rule of thumb:** Block or check before the call → PreToolUse. Clean or shrink the result → PostToolUse.

- **PreToolUse:** deny with a reason that redirects, for example "Over $500: use escalate_to_human". Never silently drop the call or crash the session.
- **PostToolUse:** normalise data before the model reads it: Unix vs ISO timestamps, numeric status codes into names. Also trim 40 fields down to the 5 that matter.
- Hooks are deterministic; prompt instructions are probabilistic. Style and tone stay in the prompt.

```py
async def refund_gate(input_data, tool_use_id, ctx):
    if input_data["tool_input"]["amount"] > 500:
        return {"hookSpecificOutput": {"hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": "Over $500: use escalate_to_human."}}
    return {}
```

## Tool descriptions, tool count and tool_choice (2.1, 2.3)

Claude chooses tools by reading their descriptions, so selection quality depends on clear, distinct descriptions and a small, focused tool set.

| Tempting | Architect |
|---|---|
| A routing classifier in front of the agent. | Rewrite the two tool descriptions so they no longer overlap. |

**Rule of thumb:** Wrong tool chosen? The first fix is the description, not new infrastructure.

- A good description says what the tool does, the input format, an example, and when to use it **instead of** a similar tool.
- Check the system prompt for broad keyword instructions ("always check the account first") that override good descriptions.
- Too many tools (18 instead of 4–5) makes selection less reliable. Give the agent only the tools its role needs.
- **tool_choice:** "auto" lets Claude reply in text; "any" forces some tool; {"type":"tool","name":…} forces one specific tool (for example get_customer on the first turn), then switch back to "auto".

## Structured tool errors (2.2)

A tool error should tell the agent what kind of failure it was and whether retrying could help, so it can choose the right recovery.

| Tempting | Architect |
|---|---|
| Return "Operation failed" or an empty list. | Return {errorCategory: "business", isRetryable: false, message: "…"}. |

**Rule of thumb:** Could a retry succeed? The error must say so explicitly.

- Categories: **transient** (timeout: retry), **validation** (bad input: fix and retry), **business** (policy: explain, do not retry), **permission** (escalate).
- Return `isError` with `errorCategory`, `isRetryable` and a customer-friendly message.
- An access failure must not look like a valid empty result. "No orders found" during an outage misleads the customer.
- "Operation failed" gives the agent nothing to act on, so it retries pointlessly or blames a "technical problem".

```json
{"isError": true,
 "errorCategory": "business",
 "isRetryable": false,
 "message": "Refunds over $500 need a manager."}
```

## MCP tools and resources for the support backend (2.4)

The backend is exposed through MCP: tools for actions, resources for catalogues of content the agent should know about up front.

| Tempting | Architect |
|---|---|
| Paste every policy into the system prompt. | Expose the policy catalogue as an MCP resource. |

**Rule of thumb:** Things to look up → resource. Things to do → tool.

- **Resources** (for example the list of policy documents) give visibility without exploratory tool calls.
- Tools are discovered when the client connects. A tool added later appears after a reconnect, or straight away if the server sends a list_changed notification.
- Tools from every configured server are available at the same time.

## Keeping facts straight in long conversations (5.1)

Long conversations lose exact details through summarisation and noise, so pin the facts that matter outside the summarised history.

| Tempting | Architect |
|---|---|
| A bigger context window, or "be careful with numbers". | A persistent case-facts block outside the summarised history. |

**Rule of thumb:** Numbers drifting late in a conversation = a context design problem, not a model problem.

- A **case facts** block (amounts, dates, order ids, promises made) is included in every prompt and never summarised.
- For several issues in one session, keep a structured layer per issue (order id, amount, status).
- Trim verbose tool results before they pile up in the context.
- Always send the conversation history; sending only the latest message makes the agent forget.

## When to escalate, and when not to (5.2)

Escalate for explicit requests, policy gaps or exceptions, and lack of progress. Do not escalate just because a customer is upset or the case looks complex.

| Tempting | Architect |
|---|---|
| Escalate when sentiment is negative or confidence is low. | Explicit escalation criteria, with examples, in the prompt. |

**Rule of thumb:** Customer asks → escalate now. Policy is silent → escalate. Customer is annoyed → try to resolve first.

- **Explicit request for a human:** honour it immediately, without investigating first.
- **Frustrated, but the issue is fixable:** acknowledge it, offer the fix, and escalate if they ask again.
- **Policy silent or an exception needed** (for example a competitor price match): escalate; do not invent policy either way.
- **Several matching accounts:** ask for another identifier; never guess.
- Sentiment scores and self-reported confidence are poor proxies for complexity. Explicit criteria with few-shot examples calibrate escalation.
