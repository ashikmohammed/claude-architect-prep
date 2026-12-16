"""Scenario 1: customer support resolution agent (Claude Agent SDK).

What this sample shows, each in real running code:
  * a small toolset in an in-process MCP server, each tool saying when to use it
  * a PreToolUse hook that enforces policy in code (verify first, $500 limit)
  * a PostToolUse hook that trims a 40-field record to what the agent needs
  * a UserPromptSubmit hook that re-sends exact case facts every turn
  * structured tool errors (errorCategory, isRetryable) so retries are informed
  * a structured handoff to a person instead of a raw transcript
"""
import json
from datetime import datetime, timezone

from claude_agent_sdk import (
    AssistantMessage, ClaudeAgentOptions, ClaudeSDKClient, HookMatcher,
    ResultMessage, TextBlock, ToolResultBlock, ToolUseBlock, UserMessage,
    create_sdk_mcp_server, tool,
)

import backends

REFUND_LIMIT = 500.00

SYSTEM_PROMPT = """You are a customer support agent for an online store.
You resolve cases end to end with your tools.
- Verify the customer with get_customer before any order or refund action.
- Check the order before refunding it.
- Escalate with escalate_to_human when the customer asks for a person,
  when policy does not cover the case, or when a tool or hook tells you to.
- Refunds are issued to the original payment method. Never promise
  anything a tool has not confirmed.
Reply to the customer in two to four plain sentences."""

TOOL_NAMES = ["get_customer", "lookup_order", "process_refund", "escalate_to_human"]
ALLOWED = [f"mcp__support__{n}" for n in TOOL_NAMES]


def ok(data):
    return {"content": [{"type": "text", "text": json.dumps(data)}]}


def error(category, retryable, msg):
    body = {"errorCategory": category, "isRetryable": retryable, "message": msg}
    return {"content": [{"type": "text", "text": json.dumps(body)}], "is_error": True}


def deny(reason):
    return {"hookSpecificOutput": {"hookEventName": "PreToolUse",
            "permissionDecision": "deny", "permissionDecisionReason": reason}}


def text_of(tool_response):
    """Tool output reaches hooks as a string, a block, or a list of blocks."""
    if isinstance(tool_response, str):
        return tool_response
    if isinstance(tool_response, list):
        return next((b["text"] for b in tool_response
                     if isinstance(b, dict) and isinstance(b.get("text"), str)), "")
    if isinstance(tool_response, dict):
        if isinstance(tool_response.get("text"), str):
            return tool_response["text"]
        if "content" in tool_response:
            return text_of(tool_response["content"])
    return json.dumps(tool_response)


class SupportSession:
    """One customer conversation: its backends, its case facts, its agent options."""

    def __init__(self, log=print):
        self.log = log
        self.crm = backends.CRM()
        self.orders = backends.Orders()
        self.payments = backends.Payments()
        self.helpdesk = backends.Helpdesk()
        self.case_facts = {"customer_id": None, "verified": False, "order": None}
        self.options = self._build_options()

    # ---- tools: one job each; the description says when (and when not) to use it
    def _tools(self):
        @tool("get_customer",
              "Find and verify a customer by email address. Returns customer_id, "
              "name and verified. Call this BEFORE any order or refund action. "
              "Not for order numbers: use lookup_order.",
              {"type": "object", "properties": {"email": {"type": "string"}},
               "required": ["email"]})
        async def get_customer(args):
            c = self.crm.find(args["email"])
            if c is None:
                return error("not_found", False, f"No customer with email {args['email']}")
            self.case_facts.update(customer_id=c.id, verified=c.verified)
            return ok({"customer_id": c.id, "name": c.name, "verified": c.verified})

        @tool("lookup_order",
              "Get one order by its number (for example A-4471): item, amount, "
              "date placed, status and carrier status. Needs a verified customer.",
              {"type": "object", "properties": {"order_id": {"type": "string"}},
               "required": ["order_id"]})
        async def lookup_order(args):
            o = self.orders.get(args["order_id"])
            if o is None:
                return error("not_found", False, f"No order {args['order_id']}")
            if o["customer_id"] != self.case_facts["customer_id"]:
                return error("permission", False,
                             "This order belongs to a different customer.")
            return ok(o)  # the raw ~40-field record; the PostToolUse hook trims it

        @tool("process_refund",
              "Refund an order to the original payment method. Only for a verified "
              "customer's own order, after lookup_order. Amount in dollars.",
              {"type": "object", "properties": {"order_id": {"type": "string"},
                                                "amount": {"type": "number"}},
               "required": ["order_id", "amount"]})
        async def process_refund(args):
            try:
                rid = self.payments.refund(args["order_id"], float(args["amount"]), timeout=10)
            except TimeoutError as e:
                return error("transient", True, f"Payment service timeout: {e}. Safe to retry once.")
            except backends.Declined as e:
                return error("business", False, str(e))
            self.case_facts["refund"] = {"refund_id": rid, "amount": args["amount"]}
            return ok({"refund_id": rid, "status": "issued"})

        @tool("escalate_to_human",
              "Hand the case to a human agent. Use when the customer asks for a "
              "person, policy does not cover the case, or a limit blocks you. Write "
              "a summary a person can act on without reading the chat.",
              {"type": "object", "properties": {
                  "customer_id": {"type": "string"},
                  "order_id": {"type": "string"},
                  "amount": {"type": "number"},
                  "issue": {"type": "string", "description": "the customer's problem in one sentence"},
                  "checked": {"type": "array", "items": {"type": "string"},
                              "description": "what you already verified, with the facts found"},
                  "reason": {"type": "string", "description": "why a person must handle it"},
                  "suggested": {"type": "string", "description": "the next step you recommend"}},
               "required": ["customer_id", "issue", "checked", "reason", "suggested"]})
        async def escalate_to_human(args):
            ticket = self.helpdesk.create(handoff=args)
            self.case_facts["escalated"] = ticket
            return ok({"ticket": ticket, "queue": "tier-2", "expected_reply": "within 4 business hours"})

        return [get_customer, lookup_order, process_refund, escalate_to_human]

    # ---- hooks: business rules enforced in code, not only in the prompt
    async def refund_gate(self, input_data, tool_use_id, context):
        amount = float(input_data["tool_input"].get("amount", 0))
        if not self.case_facts["verified"]:
            self.log(f"  [hook] PreToolUse DENY process_refund: customer not verified")
            return deny("Customer not verified: call get_customer first.")
        if amount > REFUND_LIMIT:
            self.log(f"  [hook] PreToolUse DENY process_refund: {amount:.2f} > {REFUND_LIMIT:.2f}")
            return deny(f"{amount:.2f} exceeds the agent refund limit of {REFUND_LIMIT:.2f}. "
                        "Do not retry. Use escalate_to_human.")
        self.log(f"  [hook] PreToolUse allow process_refund ({amount:.2f})")
        return {}

    async def trim_order(self, input_data, tool_use_id, context):
        try:
            raw = json.loads(text_of(input_data["tool_response"]))
        except (json.JSONDecodeError, TypeError):
            return {}
        if "order_id" not in raw:  # an error result: pass it through untouched
            return {}
        slim = {k: raw[k] for k in ("order_id", "item", "amount", "status", "carrier_status")}
        slim["placed"] = datetime.fromtimestamp(raw["placed"], timezone.utc).date().isoformat()
        self.case_facts["order"] = slim
        self.log(f"  [hook] PostToolUse trimmed order {len(raw)} fields -> {len(slim)}")
        return {"hookSpecificOutput": {"hookEventName": "PostToolUse",
                "updatedToolOutput": {"content": [{"type": "text", "text": json.dumps(slim)}]}}}

    async def inject_case_facts(self, input_data, tool_use_id, context):
        return {"hookSpecificOutput": {"hookEventName": "UserPromptSubmit",
                "additionalContext": "CASE FACTS (authoritative): " + json.dumps(self.case_facts)}}

    def _build_options(self):
        server = create_sdk_mcp_server("support", "1.0.0", tools=self._tools())
        return ClaudeAgentOptions(
            system_prompt=SYSTEM_PROMPT,
            mcp_servers={"support": server},
            tools=[],                 # no built-in tools (no Bash, Read, ...)
            allowed_tools=ALLOWED,    # pre-approve exactly these four
            max_turns=15,
            hooks={
                "PreToolUse": [HookMatcher(matcher="mcp__support__process_refund",
                                           hooks=[self.refund_gate])],
                "PostToolUse": [HookMatcher(matcher="mcp__support__lookup_order",
                                            hooks=[self.trim_order])],
                "UserPromptSubmit": [HookMatcher(hooks=[self.inject_case_facts])],
            },
        )

    async def chat(self, turns):
        """Run one conversation. turns: the customer's messages, in order."""
        result = None
        async with ClaudeSDKClient(options=self.options) as client:
            for text in turns:
                self.log(f"\nCUSTOMER: {text}")
                await client.query(text)
                async for msg in client.receive_response():
                    result = self._show(msg) or result
        return result

    def _show(self, msg):
        if isinstance(msg, AssistantMessage):
            for b in msg.content:
                if isinstance(b, ToolUseBlock):
                    self.log(f"  -> {b.name.split('__')[-1]}({json.dumps(b.input)})")
                elif isinstance(b, TextBlock) and b.text.strip():
                    self.log(f"AGENT: {b.text.strip()}")
        elif isinstance(msg, UserMessage) and isinstance(msg.content, list):
            for b in msg.content:
                if isinstance(b, ToolResultBlock):
                    flag = " (error)" if b.is_error else ""
                    self.log(f"  <- result{flag}: {text_of(b.content)[:160]}")
        elif isinstance(msg, ResultMessage):
            self.log(f"\n[done] stop={msg.stop_reason} turns={msg.num_turns} "
                     f"error={msg.is_error}")
            return msg
        return None
