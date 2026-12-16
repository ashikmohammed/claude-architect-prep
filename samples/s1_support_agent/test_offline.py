"""Offline checks: the hooks and tools, called directly. No model, no credentials.

  python test_offline.py
"""
import asyncio
import json

from agent import REFUND_LIMIT, SupportSession


def tools_by_name(s):
    return {t.name: t for t in s._tools()}


async def main():
    s = SupportSession(log=lambda *_: None)
    tools = tools_by_name(s)
    pre = lambda amount: s.refund_gate({"tool_input": {"order_id": "A-4471", "amount": amount}}, "t1", None)

    # 1. refund before verification is denied in code
    r = await pre(89)
    assert r["hookSpecificOutput"]["permissionDecision"] == "deny", r
    assert "get_customer" in r["hookSpecificOutput"]["permissionDecisionReason"]

    # 2. verify, then a small refund is allowed
    await tools["get_customer"].handler({"email": "alex@example.com"})
    assert s.case_facts["verified"] is True
    assert await pre(89) == {}

    # 3. over the limit is denied, and the reason names the tool to use instead
    r = await pre(REFUND_LIMIT + 740)
    assert r["hookSpecificOutput"]["permissionDecision"] == "deny"
    assert "escalate_to_human" in r["hookSpecificOutput"]["permissionDecisionReason"]

    # 4. the PostToolUse hook trims the 40-field record
    raw = await tools["lookup_order"].handler({"order_id": "A-4471"})
    assert len(json.loads(raw["content"][0]["text"])) == 40
    out = await s.trim_order({"tool_response": raw["content"]}, "t2", None)
    slim = json.loads(out["hookSpecificOutput"]["updatedToolOutput"]["content"][0]["text"])
    assert set(slim) == {"order_id", "item", "amount", "status", "carrier_status", "placed"}
    assert len(slim["placed"]) == 10  # ISO date, not a Unix timestamp

    # 5. another customer's order is refused
    r = await tools["lookup_order"].handler({"order_id": "B-9902"})
    assert r["is_error"] and json.loads(r["content"][0]["text"])["errorCategory"] == "permission"

    # 6. a timeout comes back structured and retryable; the retry succeeds
    r = await tools["process_refund"].handler({"order_id": "A-4471", "amount": 89})
    body = json.loads(r["content"][0]["text"])
    assert r["is_error"] and body["errorCategory"] == "transient" and body["isRetryable"] is True
    r = await tools["process_refund"].handler({"order_id": "A-4471", "amount": 89})
    assert json.loads(r["content"][0]["text"])["status"] == "issued"

    # 7. case facts are injected on every prompt
    r = await s.inject_case_facts({}, None, None)
    assert '"verified": true' in r["hookSpecificOutput"]["additionalContext"]

    print("s1 offline checks: 7 passed")


if __name__ == "__main__":
    asyncio.run(main())
