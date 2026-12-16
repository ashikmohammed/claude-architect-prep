"""Support agent on the Claude Agent SDK. Exam domains D1, D2, D5.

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

REFUND_LIMIT = 500.00
# Session state the hook reads. The model must not be the one that sets "verified".
case_facts = {"customer_id": None, "verified": False}

SYSTEM_PROMPT = """You resolve customer support cases.
Verify the customer before any order or refund action.
Escalate when the customer asks for a person, when policy
does not cover the case, or when a tool tells you to."""

# D2: one job each. The description is how the model chooses. Say when NOT to use it.
@tool("get_customer",
      "Find and verify a customer by email or phone. Returns "
      "customer_id and verified flag. Call BEFORE any order or "
      "refund action. Not for order numbers: use lookup_order.",
      {"email": str})
async def get_customer(args):
    c = crm.find(args["email"])
    case_facts.update(customer_id=c.id, verified=c.verified)
    return ok({"customer_id": c.id, "verified": c.verified})

@tool("lookup_order",
      "Get one order by its number (e.g. A-4471): item, amount, "
      "date, delivery status. Needs a verified customer first.",
      {"order_id": str})
async def lookup_order(args):
    return ok(orders.get(args["order_id"]))  # raw record, ~40 fields; trim_order shrinks it

@tool("process_refund",
      "Refund an order to the original payment method.",
      {"order_id": str, "amount": float})
async def process_refund(args):
    try:
        r = payments.refund(args["order_id"], args["amount"], timeout=10)
    except TimeoutError:
        return error("transient", retryable=True,
                     msg="Payment service timeout after 10s")
    except payments.Declined as e:
        return error("business", retryable=False, msg=str(e))
    return ok({"refund_id": r.id, "status": "issued"})

@tool("escalate_to_human",
      "Hand the case to a human agent. Use when the customer asks "
      "for a person, policy does not cover the case, or a limit "
      "blocks you. Send a summary a person can act on alone.",
      {"customer_id": str, "order_id": str, "amount": float,
       "issue": str, "checked": list, "reason": str, "suggested": str})
async def escalate_to_human(args):
    ticket = helpdesk.create(handoff=args)  # ids, amount, what was tried; not the chat log
    return ok({"ticket": ticket.id})

# D1: PreToolUse can deny the call. A prompt line "always verify first" cannot.
async def refund_gate(input_data, tool_use_id, context):
    amount = input_data["tool_input"]["amount"]
    if not case_facts["verified"]:
        return deny("customer not verified: call get_customer first")
    if amount > REFUND_LIMIT:
        return deny(f"{amount:.2f} exceeds agent limit {REFUND_LIMIT:.2f}. "
                    "Use escalate_to_human.")
    return {}  # no objection: the call goes ahead

def text_of(tool_response):
    """The SDK may pass a string, one block, or a list of blocks."""
    if isinstance(tool_response, list):
        for block in tool_response:
            if isinstance(block, dict) and isinstance(block.get("text"), str):
                return block["text"]
        return json.dumps(tool_response)
    if isinstance(tool_response, dict):
        if isinstance(tool_response.get("text"), str):
            return tool_response["text"]
        if "content" in tool_response:
            return text_of(tool_response["content"])
    if isinstance(tool_response, str):
        return tool_response
    return json.dumps(tool_response)

async def trim_order(input_data, tool_use_id, context):
    raw = json.loads(text_of(input_data["tool_response"]))
    slim = {k: raw[k] for k in ("order_id", "item", "amount", "status")}
    slim["placed"] = datetime.fromtimestamp(
        raw["placed"], timezone.utc).date().isoformat()
    case_facts["order"] = slim
    return {"hookSpecificOutput": {"hookEventName": "PostToolUse",
            "updatedToolOutput": json.dumps(slim)}}  # model sees names and ISO dates, not raw codes

async def inject_case_facts(input_data, tool_use_id, context):
    return {"hookSpecificOutput": {"hookEventName": "UserPromptSubmit",
            "additionalContext": "CASE FACTS " + json.dumps(case_facts)}}

def deny(reason):
    return {"hookSpecificOutput": {"hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason}}

def ok(data):
    return {"content": [{"type": "text", "text": json.dumps(data)}]}

def error(category, retryable, msg):
    body = {"errorCategory": category, "isRetryable": retryable, "message": msg}
    return {"content": [{"type": "text", "text": json.dumps(body)}],
            "is_error": True}

# Four tools for this role, not every tool on the server. Hooks are wired by event.
support = create_sdk_mcp_server("support", "1.0.0", tools=[
    get_customer, lookup_order, process_refund, escalate_to_human])
options = ClaudeAgentOptions(
    system_prompt=SYSTEM_PROMPT,
    mcp_servers={"support": support},
    allowed_tools=["mcp__support__get_customer", "mcp__support__lookup_order",
                   "mcp__support__process_refund", "mcp__support__escalate_to_human"],
    hooks={
        "PreToolUse": [HookMatcher(matcher="mcp__support__process_refund",
                                   hooks=[refund_gate])],
        "PostToolUse": [HookMatcher(matcher="mcp__support__lookup_order",
                                    hooks=[trim_order])],
        "UserPromptSubmit": [HookMatcher(hooks=[inject_case_facts])],
    },
)

async def handle(message):
    async with ClaudeSDKClient(options=options) as client:
        await client.query(message)
        async for msg in client.receive_response():
            print(msg)
