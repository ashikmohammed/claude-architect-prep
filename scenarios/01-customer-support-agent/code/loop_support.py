"""What loop.py needs to run on the plain Messages API, built from agent_sdk.py.

The Agent SDK runs tools and hooks for you. On the Messages API you do it
yourself, so this file turns the same four tools into Messages API tool
definitions and runs the same hooks around each call.
"""
import asyncio
import json

import agent_sdk
from backends import helpdesk

SYSTEM_PROMPT = agent_sdk.SYSTEM_PROMPT
SDK_TOOLS = [agent_sdk.get_customer, agent_sdk.lookup_order,
             agent_sdk.process_refund, agent_sdk.escalate_to_human]
PRE_HOOKS = {"process_refund": [agent_sdk.refund_gate]}   # PreToolUse
POST_HOOKS = {"lookup_order": [agent_sdk.trim_order]}     # PostToolUse

JSON_TYPES = {str: {"type": "string"}, float: {"type": "number"}, int: {"type": "integer"},
              bool: {"type": "boolean"}, list: {"type": "array", "items": {"type": "string"}}}


def to_json_schema(fields):
    return {"type": "object",
            "properties": {k: JSON_TYPES[t] for k, t in fields.items()},
            "required": list(fields)}


TOOLS = [{"name": t.name, "description": t.description,
          "input_schema": to_json_schema(t.input_schema)} for t in SDK_TOOLS]
HANDLERS = {t.name: t.handler for t in SDK_TOOLS}


def execute(name, tool_input):
    """Run one tool call with its hooks. Returns (text for Claude, is_error)."""
    return asyncio.run(_execute(name, tool_input))


async def _execute(name, tool_input):
    for hook in PRE_HOOKS.get(name, []):
        verdict = await hook({"tool_name": name, "tool_input": tool_input}, None, None)
        out = verdict.get("hookSpecificOutput", {})
        if out.get("permissionDecision") == "deny":
            return "Blocked by policy: " + out["permissionDecisionReason"], True
    if name not in HANDLERS:
        return f"Unknown tool {name}", True
    result = await HANDLERS[name](tool_input)
    text = result["content"][0]["text"]
    for hook in POST_HOOKS.get(name, []):
        change = await hook({"tool_name": name, "tool_input": tool_input,
                             "tool_response": result}, None, None)
        text = change.get("hookSpecificOutput", {}).get("updatedToolOutput", text)
    return text, bool(result.get("is_error"))


def escalate(reason):
    ticket = helpdesk.create(handoff={"reason": reason, "facts": json.dumps(agent_sdk.case_facts)})
    return {"escalated": True, "ticket": ticket.id, "reason": reason}
