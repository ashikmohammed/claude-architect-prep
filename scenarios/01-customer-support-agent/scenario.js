// Scenario 1 data for the CCA Scenario Lab. Code in `files` is tagged with ⟦tags⟧ that steps highlight.
(window.SCN=window.SCN||[]).push({
 "n": 1,
 "slug": "01-customer-support-agent",
 "title": "Customer support resolution agent",
 "short": "Support agent",
 "sub": "A support agent on the Claude Agent SDK with four tools and three hooks. Send a request down the line and see which exam domain each design decision tests.",
 "dom": [
  "D1",
  "D2",
  "D5"
 ],
 "map": {
  "st": {
   "msg": {
    "l": [
     "Customer",
     "message"
    ],
    "x": 0.06,
    "y": 0.5,
    "lp": "a"
   },
   "loop": {
    "l": [
     "Agentic",
     "loop"
    ],
    "x": 0.2,
    "y": 0.5,
    "lp": "a"
   },
   "verify": {
    "l": [
     "Verify",
     "identity"
    ],
    "x": 0.34,
    "y": 0.5,
    "lp": "a"
   },
   "lookup": {
    "l": [
     "Look up",
     "order"
    ],
    "x": 0.48,
    "y": 0.5,
    "lp": "a"
   },
   "gate": {
    "l": [
     "Policy",
     "gate"
    ],
    "x": 0.62,
    "y": 0.5,
    "lp": "a"
   },
   "refund": {
    "l": [
     "Issue",
     "refund"
    ],
    "x": 0.77,
    "y": 0.5,
    "lp": "a"
   },
   "resolve": {
    "l": [
     "Resolve",
     "& reply"
    ],
    "x": 0.93,
    "y": 0.5,
    "lp": "a"
   },
   "esc": {
    "l": [
     "Escalate",
     "to human"
    ],
    "x": 0.775,
    "y": 0.84,
    "lp": "b"
   }
  },
  "lines": [
   {
    "pts": [
     "loop",
     [
      0.2,
      0.84
     ],
     "esc",
     [
      0.93,
      0.84
     ],
     "resolve"
    ],
    "kind": "branch"
   },
   {
    "pts": [
     "gate",
     [
      0.62,
      0.84
     ]
    ],
    "kind": "branch"
   },
   {
    "pts": [
     "msg",
     "loop",
     "verify",
     "lookup",
     "gate",
     "refund",
     "resolve"
    ],
    "kind": "main"
   }
  ]
 },
 "cases": [
  {
   "n": "Refund, $89",
   "steps": [
    {
     "s": "msg",
     "t": "A request arrives at an agent with a small, sharp toolset",
     "b": "The agent runs on the Claude Agent SDK with four tools, each with one job. Fewer, well-described tools mean fewer wrong picks; with too many tools per agent, selection gets less reliable.",
     "c": "User: \"My blender arrived cracked. Order A-4471.\n       I'd like a refund.\"\n\ntools = [get_customer, lookup_order,\n         process_refund, escalate_to_human]",
     "d": [
      [
       "D2",
       "Scoping tools per agent"
      ]
     ],
     "im": [
      "agent",
      [
       "wire"
      ],
      "Four tools go into one in-process MCP server; <b>allowed_tools</b> keeps the agent to exactly those four."
     ]
    },
    {
     "s": "loop",
     "t": "The loop runs on stop_reason, not on reply text",
     "b": "Each turn, check stop_reason. \"tool_use\" means run the tool, append its tool_result to the messages and call Claude again. \"end_turn\" means stop and reply.",
     "c": "while True:\n    resp = client.messages.create(\n        model=MODEL, tools=tools, messages=msgs)\n    if resp.stop_reason != \"tool_use\":\n        break\n    msgs += [assistant(resp), tool_results(resp)]",
     "d": [
      [
       "D1",
       "Agentic loop"
      ]
     ],
     "x": "Stopping when the reply says \"done\", or using an iteration cap as the main exit. A cap is only a safety net.",
     "im": [
      "loop",
      [
       "loop"
      ],
      "The SDK runs this loop for you. It keeps calling Claude while <b>stop_reason</b> is \"tool_use\" and sends every tool result back in one message."
     ]
    },
    {
     "s": "gate",
     "blk": 1,
     "t": "Claude jumps ahead and the hook says no",
     "b": "Claude calls process_refund before verifying the customer. A PreToolUse hook checks the prerequisite in code and blocks the call with a reason Claude can act on. The prompt asks for verification too, but for money only code is a guarantee.",
     "c": "> process_refund(order_id=\"A-4471\", amount=89.00)\n\nPreToolUse hook: BLOCKED\n  \"customer not verified: call get_customer first\"",
     "d": [
      [
       "D1",
       "Programmatic enforcement with hooks"
      ]
     ],
     "x": "Fixing this with stronger prompt wording (\"ALWAYS verify first!\"). Prompts lower the error rate; they don't remove it.",
     "im": [
      "agent",
      [
       "gate"
      ],
      "<b>refund_gate</b> is registered as a PreToolUse hook on process_refund. With verified still false, it returns <b>permissionDecision: \"deny\"</b> and the call never runs."
     ]
    },
    {
     "s": "verify",
     "t": "The right tool, because its description says when to use it",
     "b": "get_customer's description states its input, what it returns, and when to use it instead of lookup_order. Clear descriptions are the first fix for wrong tool choice.",
     "c": "get_customer:\n  \"Find and verify a customer by email or phone.\n   Returns customer_id and verified flag.\n   Call BEFORE any order or refund action.\n   Not for order numbers: use lookup_order.\"\n\n< { \"customer_id\": \"C-2210\", \"verified\": true }",
     "d": [
      [
       "D2",
       "Tool descriptions"
      ]
     ],
     "x": "Adding a routing classifier or merging tools before improving the descriptions.",
     "im": [
      "agent",
      [
       "desc"
      ],
      "The description is what Claude chooses from: input, output, when to call it, and which tool to use instead."
     ]
    },
    {
     "s": "lookup",
     "t": "Trim and normalise results before they reach context",
     "b": "The order system returns 40 fields and Unix timestamps. A PostToolUse hook keeps the five fields the agent needs and converts dates to ISO 8601, so context stays small and consistent.",
     "c": "< raw: 40 fields, \"placed\": 1796169600\n\nafter PostToolUse hook:\n{ \"order_id\": \"A-4471\", \"item\": \"Blender\",\n  \"amount\": 89.00, \"placed\": \"2026-12-02\",\n  \"status\": \"delivered\" }",
     "d": [
      [
       "D1",
       "PostToolUse hooks"
      ],
      [
       "D5",
       "Trimming tool output"
      ]
     ],
     "im": [
      "agent",
      [
       "trim"
      ],
      "<b>trim_order</b> is a PostToolUse hook. It keeps four fields, turns the Unix time into an ISO date, and replaces what Claude sees."
     ]
    },
    {
     "s": "gate",
     "t": "Second try: the gate opens",
     "b": "Now verified is true and $89.00 is under the agent's $500 refund limit, so the hook allows the call. Limits live in code, where they can be tested.",
     "c": "check verified ............ true\ncheck 89.00 <= limit 500.00 true\n> allow process_refund",
     "d": [
      [
       "D1",
       "Prerequisite gates"
      ]
     ],
     "im": [
      "agent",
      [
       "allow",
       "limit"
      ],
      "Same hook, second call: verified is true and 89.00 is under the limit, so it returns <b>{}</b> and the call goes ahead."
     ]
    },
    {
     "s": "refund",
     "t": "A timeout comes back as a structured error",
     "b": "The payment API times out. The tool returns isError with a category and a retryable flag, so Claude retries once instead of guessing or giving up. The retry succeeds.",
     "c": "< { \"isError\": true,\n    \"errorCategory\": \"transient\",\n    \"isRetryable\": true,\n    \"message\": \"Payment service timeout after 10s\" }\n\n> retry process_refund(...)\n< { \"refund_id\": \"R-77310\", \"status\": \"issued\" }",
     "d": [
      [
       "D2",
       "Structured error responses"
      ]
     ],
     "x": "Returning an empty result as success, or a bare \"operation failed\" that hides whether a retry could help.",
     "im": [
      "agent",
      [
       "err"
      ],
      "Timeouts become a structured error with <b>errorCategory</b>, <b>isRetryable</b> and <b>is_error</b>, so Claude knows a retry is safe."
     ]
    },
    {
     "s": "resolve",
     "t": "end_turn, with every figure intact",
     "b": "Claude returns stop_reason \"end_turn\" and replies. Amounts, IDs and dates come from a case-facts block kept outside the summarised history, so they stay exact in a long chat.",
     "c": "CASE FACTS\n  customer: C-2210 (verified)\n  order:    A-4471, Blender, $89.00\n  refund:   R-77310, issued\n\nClaude: \"Your $89.00 refund (R-77310) has been\n         issued to your original payment method.\"",
     "d": [
      [
       "D5",
       "Case-facts block"
      ],
      [
       "D1",
       "Loop termination"
      ]
     ],
     "x": "Relying on a bigger context window or more frequent summaries; summaries round off exact numbers.",
     "im": [
      "agent",
      [
       "facts"
      ],
      "<b>case_facts</b> is filled by the tools and the hook, then sent with each prompt by a UserPromptSubmit hook, so exact values never depend on a summary."
     ]
    }
   ]
  },
  {
   "n": "Refund, $1,240",
   "steps": [
    {
     "s": "msg",
     "t": "A refund outside the agent's authority",
     "b": "Same agent, same tools. The difference is a business rule: refunds above $500 need a person.",
     "c": "User: \"The laptop from order B-9902 never arrived.\n       That's $1,240. Please refund it.\"",
     "d": [
      [
       "D1",
       "Workflow design"
      ]
     ],
     "im": [
      "agent",
      [
       "limit"
      ],
      "The limit is a constant in code, checked by the hook. The prompt can mention it, but the code enforces it."
     ]
    },
    {
     "s": "verify",
     "t": "Verified up front this time",
     "b": "Claude calls get_customer first. The hook would catch it anyway: good prompts and hard rules work together, each doing what it is good at.",
     "c": "> get_customer(email=\"j.ortiz@example.com\")\n< { \"customer_id\": \"C-5874\", \"verified\": true }",
     "d": [
      [
       "D2",
       "Tool descriptions"
      ]
     ],
     "im": [
      "agent",
      [
       "desc"
      ],
      "The same descriptions steer Claude to get_customer first."
     ]
    },
    {
     "s": "lookup",
     "t": "The records disagree with the customer",
     "b": "The carrier marks the parcel delivered; the customer says it never came. The agent records both facts and does not pick a side.",
     "c": "< { \"order_id\": \"B-9902\", \"amount\": 1240.00,\n    \"carrier_status\": \"delivered\",\n    \"delivered_at\": \"2026-12-04\" }",
     "d": [
      [
       "D5",
       "Handling ambiguity"
      ]
     ],
     "im": [
      "agent",
      [
       "trim"
      ],
      "The PostToolUse hook keeps the record small, so the conflicting carrier status is easy for Claude to spot."
     ]
    },
    {
     "s": "gate",
     "blk": 1,
     "t": "$1,240 is over the $500 limit, so code blocks it",
     "b": "The hook rejects the refund and tells Claude what to do instead. The decision rests on a rule, not on how sure Claude feels.",
     "c": "> process_refund(order_id=\"B-9902\", amount=1240.00)\n\nPreToolUse hook: BLOCKED\n  \"1240.00 exceeds agent limit 500.00.\n   Use escalate_to_human.\"",
     "d": [
      [
       "D1",
       "Programmatic enforcement with hooks"
      ],
      [
       "D5",
       "Escalation triggers"
      ]
     ],
     "x": "Escalating when Claude's self-rated confidence is low. Self-reported confidence is poorly calibrated; route on rules.",
     "im": [
      "agent",
      [
       "limit"
      ],
      "1240.00 > REFUND_LIMIT, so the hook denies the call, and its reason tells Claude which tool to use instead."
     ]
    },
    {
     "s": "esc",
     "t": "A handoff a person can act on without rereading the chat",
     "b": "escalate_to_human receives a structured summary: who, what, amounts, what was checked and a suggested next step. The human agent may never see the transcript.",
     "c": "{ \"customer_id\": \"C-5874\",\n  \"order_id\": \"B-9902\", \"amount\": 1240.00,\n  \"issue\": \"Carrier shows delivered 2026-12-04;\n            customer reports not received\",\n  \"checked\": [\"identity\", \"order\", \"carrier\"],\n  \"reason\": \"Refund above $500 authority\",\n  \"suggested\": \"Open carrier trace\" }",
     "d": [
      [
       "D1",
       "Structured handoff"
      ],
      [
       "D5",
       "Preserving context"
      ]
     ],
     "x": "Passing the raw transcript, or a one-line note like \"customer wants refund\".",
     "im": [
      "agent",
      [
       "esc"
      ],
      "The handoff schema forces a structured summary: IDs, amount, what was checked, why, and a suggested next step."
     ]
    },
    {
     "s": "resolve",
     "t": "Tell the customer what happens next",
     "b": "The reply is honest about the handoff and promises nothing the agent cannot deliver.",
     "c": "Claude: \"I've passed this to our support team with\n         the order details and carrier record, so you\n         won't need to repeat anything.\"",
     "d": [
      [
       "D5",
       "Escalation patterns"
      ]
     ],
     "im": [
      "loop",
      [
       "end"
      ],
      "Claude answers without a tool call, so <b>stop_reason</b> is \"end_turn\" and the loop returns."
     ]
    }
   ]
  },
  {
   "n": "Asks for a person",
   "steps": [
    {
     "s": "msg",
     "t": "An explicit request for a human is enough",
     "b": "When a customer asks for a person, honour it straight away. Tone alone is not a trigger: an annoyed customer with a fixable problem gets help first, and escalation if they then ask.",
     "c": "User: \"I don't want a bot. Put me through to\n       a person.\"",
     "d": [
      [
       "D5",
       "Escalation triggers"
      ]
     ],
     "x": "Trying to fix the issue first anyway, or escalating every angry message because of sentiment.",
     "im": [
      "agent",
      [
       "escdesc"
      ],
      "The escalation triggers live in the tool description, where Claude reads them when it chooses a tool."
     ]
    },
    {
     "s": "loop",
     "t": "Claude goes straight to the escalation tool",
     "b": "stop_reason is \"tool_use\" with escalate_to_human as the first call. No investigation is needed before honouring the request.",
     "c": "resp.stop_reason == \"tool_use\"\nresp.content[-1].name == \"escalate_to_human\"",
     "d": [
      [
       "D1",
       "Agentic loop"
      ]
     ],
     "im": [
      "loop",
      [
       "loop"
      ],
      "The first response is a tool_use for escalate_to_human, so the loop runs that tool right away."
     ]
    },
    {
     "s": "esc",
     "t": "Hand over what is known, and say what is not",
     "b": "The summary is short because little is known. Marking fields as unknown is better than guessing them.",
     "c": "{ \"customer_id\": null,\n  \"verified\": false,\n  \"issue\": \"not stated\",\n  \"reason\": \"Customer requested a human\" }",
     "d": [
      [
       "D1",
       "Structured handoff"
      ]
     ],
     "im": [
      "agent",
      [
       "esc"
      ],
      "The same structured handoff, with unknown fields left empty instead of guessed."
     ]
    },
    {
     "s": "resolve",
     "t": "Confirm and end the turn",
     "b": "A short confirmation, then end_turn.",
     "c": "Claude: \"Of course. I'm connecting you with a\n         member of our team now.\"",
     "d": [
      [
       "D5",
       "Escalation patterns"
      ]
     ],
     "im": [
      "loop",
      [
       "end"
      ],
      "A short reply, then <b>stop_reason</b> \"end_turn\" ends the loop."
     ]
    }
   ]
  }
 ],
 "files": {
  "agent": {
   "n": "agent_sdk.py",
   "lang": "py",
   "src": `"""Support agent on the Claude Agent SDK. Exam domains D1, D2, D5.

The model chooses the next tool. Code enforces the rules that must always hold.
- D1 task 1.5: "verify before refund" and the $500 cap are refund_gate, a
  PreToolUse hook. Louder wording in SYSTEM_PROMPT does not make it reliable.
- D2 task 2.1: a wrong tool is fixed by rewriting its description (what it
  returns, when not to use it). A router in front of the agent is the trap.
- D2 task 2.2: a failure is errorCategory + isRetryable + message. "Operation
  failed", an empty success, or a silent absolute value hides the recovery.
- D5 task 5.1: case_facts is attached on every turn. A bigger context window
  does not keep amounts and order ids exact after a long chat.
- D5 task 5.2: escalate when the customer asks, policy is silent, or no
  progress is possible. Negative sentiment and low confidence are not triggers.
"""
import json
from datetime import datetime, timezone
from claude_agent_sdk import (
    ClaudeAgentOptions, ClaudeSDKClient, HookMatcher,
    create_sdk_mcp_server, tool,
)
from backends import crm, orders, payments, helpdesk

REFUND_LIMIT = 500.00  ⟦limit⟧
# Session state the hook reads. The model must not be the one that sets "verified".
case_facts = {"customer_id": None, "verified": False}  ⟦facts⟧

SYSTEM_PROMPT = """You resolve customer support cases.
Verify the customer before any order or refund action.
Escalate when the customer asks for a person, when policy
does not cover the case, or when a tool tells you to."""

# D2: one job each. The description is how the model chooses. Say when NOT to use it.
@tool("get_customer",  ⟦desc⟧
      "Find and verify a customer by email or phone. Returns "  ⟦desc⟧
      "customer_id and verified flag. Call BEFORE any order or "  ⟦desc⟧
      "refund action. Not for order numbers: use lookup_order.",  ⟦desc⟧
      {"email": str})  ⟦desc⟧
async def get_customer(args):
    c = crm.find(args["email"])
    case_facts.update(customer_id=c.id, verified=c.verified)  ⟦facts⟧
    return ok({"customer_id": c.id, "verified": c.verified})

@tool("lookup_order",  ⟦desc⟧
      "Get one order by its number (e.g. A-4471): item, amount, "  ⟦desc⟧
      "date, delivery status. Needs a verified customer first.",  ⟦desc⟧
      {"order_id": str})  ⟦desc⟧
async def lookup_order(args):
    return ok(orders.get(args["order_id"]))  # raw record, ~40 fields; trim_order shrinks it

@tool("process_refund",
      "Refund an order to the original payment method.",
      {"order_id": str, "amount": float})
async def process_refund(args):
    try:  ⟦err⟧
        r = payments.refund(args["order_id"], args["amount"], timeout=10)  ⟦err⟧
    except TimeoutError:  ⟦err⟧
        return error("transient", retryable=True,  ⟦err⟧
                     msg="Payment service timeout after 10s")  ⟦err⟧
    except payments.Declined as e:  ⟦err⟧
        return error("business", retryable=False, msg=str(e))  ⟦err⟧
    return ok({"refund_id": r.id, "status": "issued"})

@tool("escalate_to_human",  ⟦escdesc,esc⟧
      "Hand the case to a human agent. Use when the customer asks "  ⟦escdesc⟧
      "for a person, policy does not cover the case, or a limit "  ⟦escdesc⟧
      "blocks you. Send a summary a person can act on alone.",  ⟦escdesc⟧
      {"customer_id": str, "order_id": str, "amount": float,  ⟦esc⟧
       "issue": str, "checked": list, "reason": str, "suggested": str})  ⟦esc⟧
async def escalate_to_human(args):  ⟦esc⟧
    ticket = helpdesk.create(handoff=args)  # ids, amount, what was tried; not the chat log  ⟦esc⟧
    return ok({"ticket": ticket.id})  ⟦esc⟧

# D1: PreToolUse can deny the call. A prompt line "always verify first" cannot.
async def refund_gate(input_data, tool_use_id, context):  ⟦gate,limit,allow⟧
    amount = input_data["tool_input"]["amount"]  ⟦gate,limit⟧
    if not case_facts["verified"]:  ⟦gate⟧
        return deny("customer not verified: call get_customer first")  ⟦gate⟧
    if amount > REFUND_LIMIT:  ⟦limit⟧
        return deny(f"{amount:.2f} exceeds agent limit {REFUND_LIMIT:.2f}. "  ⟦limit⟧
                    "Use escalate_to_human.")  ⟦limit⟧
    return {}  # no objection: the call goes ahead  ⟦allow⟧

def text_of(tool_response):  ⟦trim⟧
    """The SDK may pass a string, one block, or a list of blocks."""  ⟦trim⟧
    if isinstance(tool_response, list):  ⟦trim⟧
        for block in tool_response:  ⟦trim⟧
            if isinstance(block, dict) and isinstance(block.get("text"), str):  ⟦trim⟧
                return block["text"]  ⟦trim⟧
        return json.dumps(tool_response)  ⟦trim⟧
    if isinstance(tool_response, dict):  ⟦trim⟧
        if isinstance(tool_response.get("text"), str):  ⟦trim⟧
            return tool_response["text"]  ⟦trim⟧
        if "content" in tool_response:  ⟦trim⟧
            return text_of(tool_response["content"])  ⟦trim⟧
    if isinstance(tool_response, str):  ⟦trim⟧
        return tool_response  ⟦trim⟧
    return json.dumps(tool_response)  ⟦trim⟧

async def trim_order(input_data, tool_use_id, context):  ⟦trim⟧
    raw = json.loads(text_of(input_data["tool_response"]))  ⟦trim⟧
    slim = {k: raw[k] for k in ("order_id", "item", "amount", "status")}  ⟦trim⟧
    slim["placed"] = datetime.fromtimestamp(  ⟦trim⟧
        raw["placed"], timezone.utc).date().isoformat()  ⟦trim⟧
    case_facts["order"] = slim  ⟦trim,facts⟧
    return {"hookSpecificOutput": {"hookEventName": "PostToolUse",  ⟦trim⟧
            "updatedToolOutput": json.dumps(slim)}}  # model sees names and ISO dates, not raw codes  ⟦trim⟧

async def inject_case_facts(input_data, tool_use_id, context):  ⟦facts⟧
    return {"hookSpecificOutput": {"hookEventName": "UserPromptSubmit",  ⟦facts⟧
            "additionalContext": "CASE FACTS " + json.dumps(case_facts)}}  ⟦facts⟧

def deny(reason):  ⟦gate,limit⟧
    return {"hookSpecificOutput": {"hookEventName": "PreToolUse",  ⟦gate,limit⟧
            "permissionDecision": "deny",  ⟦gate,limit⟧
            "permissionDecisionReason": reason}}  ⟦gate,limit⟧

def ok(data):
    return {"content": [{"type": "text", "text": json.dumps(data)}]}

def error(category, retryable, msg):  ⟦err⟧
    body = {"errorCategory": category, "isRetryable": retryable, "message": msg}  ⟦err⟧
    return {"content": [{"type": "text", "text": json.dumps(body)}],  ⟦err⟧
            "is_error": True}  ⟦err⟧

# Four tools for this role, not every tool on the server. Hooks are wired by event.
support = create_sdk_mcp_server("support", "1.0.0", tools=[  ⟦wire⟧
    get_customer, lookup_order, process_refund, escalate_to_human])  ⟦wire⟧
options = ClaudeAgentOptions(  ⟦wire⟧
    system_prompt=SYSTEM_PROMPT,  ⟦wire⟧
    mcp_servers={"support": support},  ⟦wire⟧
    allowed_tools=["mcp__support__get_customer", "mcp__support__lookup_order",  ⟦wire⟧
                   "mcp__support__process_refund", "mcp__support__escalate_to_human"],  ⟦wire⟧
    hooks={
        "PreToolUse": [HookMatcher(matcher="mcp__support__process_refund",  ⟦gate,limit⟧
                                   hooks=[refund_gate])],  ⟦gate,limit⟧
        "PostToolUse": [HookMatcher(matcher="mcp__support__lookup_order",  ⟦trim⟧
                                    hooks=[trim_order])],  ⟦trim⟧
        "UserPromptSubmit": [HookMatcher(hooks=[inject_case_facts])],  ⟦facts⟧
    },
)

async def handle(message):
    async with ClaudeSDKClient(options=options) as client:
        await client.query(message)
        async for msg in client.receive_response():
            print(msg)`
  },
  "loop": {
   "n": "loop.py",
   "lang": "py",
   "src": `"""The loop the Agent SDK runs for you. Exam domain D1, task 1.1.

stop_reason "tool_use" means run the tools and continue. Anything else,
including "end_turn", means Claude is done. Do not scan the reply text for
"done". The range(25) cap is only a safety net for a stuck loop.

Each request sends the full messages list. The API stores nothing between
calls. A tool_result sits in the next user message, after the assistant
message that asked for the tool, with the same tool_use id.
"""
import anthropic

client = anthropic.Anthropic()

def run(user_msg):
    messages = [{"role": "user", "content": user_msg}]
    for _ in range(25):  # safety net, not the exit  ⟦loop⟧
        resp = client.messages.create(  ⟦loop⟧
            model="claude-opus-5-5", max_tokens=16000,  ⟦loop⟧
            system=SYSTEM_PROMPT, tools=TOOLS, messages=messages)  ⟦loop⟧
        if resp.stop_reason != "tool_use":  # "end_turn": Claude is done  ⟦loop,end⟧
            return resp  ⟦loop,end⟧
        messages.append({"role": "assistant", "content": resp.content})  ⟦loop⟧
        results = []  ⟦loop⟧
        for block in resp.content:  ⟦loop⟧
            if block.type == "tool_use":  ⟦loop⟧
                out, failed = execute(block.name, block.input)  # hooks run here  ⟦loop⟧
                results.append({"type": "tool_result", "tool_use_id": block.id,  ⟦loop,err⟧
                                "content": out, "is_error": failed})  ⟦loop,err⟧
        messages.append({"role": "user", "content": results})  # all results, one message  ⟦loop⟧
    return escalate("Loop cap reached without a resolution")`
  }
 },
 "traps": [
  [
   "Make \"verify before refund\" reliable",
   "Stronger, louder prompt wording",
   "PreToolUse hook that blocks until verified",
   "D1",
   [
    0,
    2
   ]
  ],
  [
   "Agent picks the wrong tool",
   "Add a router, or more tools",
   "Rewrite descriptions: input, output, when not to use",
   "D2",
   [
    0,
    3
   ]
  ],
  [
   "Decide when to escalate",
   "Negative sentiment, or low self-rated confidence",
   "Explicit request, policy gap or limit, no progress possible",
   "D5",
   [
    1,
    3
   ]
  ],
  [
   "A tool call fails",
   "Empty success, or a generic error string",
   "isError + errorCategory + isRetryable + message",
   "D2",
   [
    0,
    6
   ]
  ],
  [
   "Long chats lose amounts and IDs",
   "Bigger context window, or summarise more",
   "Persistent case-facts block sent every turn",
   "D5",
   [
    0,
    7
   ]
  ],
  [
   "End the agentic loop",
   "Parse reply text for \"done\"; iteration cap",
   "stop_reason \"end_turn\"; cap only as a safety net",
   "D1",
   [
    0,
    1
   ]
  ],
  [
   "Backends return mixed formats",
   "Ask Claude in the prompt to convert them",
   "PostToolUse hook normalises before Claude sees it",
   "D1",
   [
    0,
    4
   ]
  ]
 ],
 "quiz": [
  {
   "q": "Logs show the agent sometimes calls process_refund before get_customer, despite a system prompt rule. What is the most reliable fix?",
   "o": [
    "Repeat the rule in capitals with few-shot examples",
    "Add a PreToolUse hook that blocks process_refund until a verified customer_id exists",
    "Lower the temperature to make behaviour deterministic",
    "Add a classifier that routes refund requests first"
   ],
   "a": 1,
   "w": "Business-critical ordering needs deterministic enforcement. Prompt changes reduce failures; a hook removes them.",
   "bad": "SYSTEM_PROMPT += \"\"\"\nIMPORTANT: ALWAYS call get_customer\nBEFORE process_refund!!!\"\"\"\n# Usually obeyed. Not always.",
   "good": "async def refund_gate(input_data, tool_use_id, context):\n    if not case_facts[\"verified\"]:\n        return deny(\"customer not verified: call get_customer first\")\n    return {}\n\nhooks={\"PreToolUse\": [HookMatcher(\n    matcher=\"mcp__support__process_refund\", hooks=[refund_gate])]}",
   "go": [
    0,
    2
   ]
  },
  {
   "q": "The agent often calls lookup_order when it should call get_customer. Both tools have one-line descriptions. What should you do first?",
   "o": [
    "Merge the two tools into one",
    "Add a routing layer that chooses the tool",
    "Expand both descriptions with inputs, outputs and when to use each instead of the other",
    "Add 20 few-shot examples of correct tool use"
   ],
   "a": 2,
   "w": "Tool descriptions are what Claude chooses from. Improving them is the cheapest, highest-leverage first step.",
   "bad": "@tool(\"get_customer\", \"Gets customer info.\", {\"email\": str})\n@tool(\"lookup_order\", \"Gets order info.\", {\"order_id\": str})",
   "good": "@tool(\"get_customer\",\n      \"Find and verify a customer by email or phone. Returns \"\n      \"customer_id and verified flag. Call BEFORE any order or \"\n      \"refund action. Not for order numbers: use lookup_order.\",\n      {\"email\": str})",
   "go": [
    0,
    3
   ]
  },
  {
   "q": "Which situation should trigger escalate_to_human?",
   "o": [
    "The customer explicitly asks to speak to a person",
    "The customer's message has strongly negative sentiment",
    "Claude rates its own confidence below 0.7",
    "The conversation has gone past three tool calls"
   ],
   "a": 0,
   "w": "Explicit requests, policy gaps or limits, and being unable to make progress are sound triggers. Sentiment and self-rated confidence are unreliable.",
   "bad": "if sentiment(user_msg) < -0.5 or claude_confidence < 0.7:\n    escalate()  # angry or unsure is not a rule",
   "good": "@tool(\"escalate_to_human\",\n      \"Use when the customer asks for a person, policy does not \"\n      \"cover the case, or a limit blocks you.\", {...})\n\nif amount > REFUND_LIMIT:\n    return deny(\"... Use escalate_to_human.\")",
   "go": [
    2,
    0
   ]
  },
  {
   "q": "The payment API times out during process_refund. What should the tool return?",
   "o": [
    "An empty result so the loop continues",
    "The string \"operation failed\"",
    "A structured error with isError, a category such as transient, a retryable flag and a message",
    "Raise an exception that ends the agent loop"
   ],
   "a": 2,
   "w": "Structured errors let Claude choose sensibly between retrying, trying another way and escalating.",
   "bad": "except TimeoutError:\n    return ok({})  # looks like success\n    # or: return ok(\"operation failed\")",
   "good": "except TimeoutError:\n    return error(\"transient\", retryable=True,\n                 msg=\"Payment service timeout after 10s\")\n\n# error() adds errorCategory, isRetryable and \"is_error\": True",
   "go": [
    0,
    6
   ]
  },
  {
   "q": "In long conversations the agent starts misquoting order numbers and refund amounts. What is the best fix?",
   "o": [
    "Switch to a model with a larger context window",
    "Summarise the history more often",
    "Ask the customer to restate details each time",
    "Keep a case-facts block of IDs, amounts and dates outside the summarised history and send it every turn"
   ],
   "a": 3,
   "w": "Summaries are lossy for exact values. A persistent facts block keeps them verbatim.",
   "bad": "messages = summarise(messages)\n# \"customer wants a refund of about $90 for an order\"",
   "good": "case_facts[\"order\"] = slim  # exact IDs, amounts, dates\n\nasync def inject_case_facts(input_data, tool_use_id, context):\n    return {\"hookSpecificOutput\": {\"hookEventName\": \"UserPromptSubmit\",\n            \"additionalContext\": \"CASE FACTS \" + json.dumps(case_facts)}}",
   "go": [
    0,
    7
   ]
  },
  {
   "q": "How should your agentic loop decide it is finished?",
   "o": [
    "When stop_reason is \"end_turn\"",
    "When the reply text contains \"resolved\"",
    "After a fixed five iterations",
    "When the response has no text block"
   ],
   "a": 0,
   "w": "stop_reason is the contract. \"tool_use\" means continue; \"end_turn\" means done. Iteration caps are a safety net, not the exit.",
   "bad": "for _ in range(5):\n    resp = client.messages.create(...)\n    if \"done\" in resp.content[0].text:\n        break",
   "good": "for _ in range(25):  # safety net, not the exit\n    resp = client.messages.create(...)\n    if resp.stop_reason != \"tool_use\":  # \"end_turn\"\n        return resp",
   "go": [
    0,
    1
   ]
  }
 ]
});
