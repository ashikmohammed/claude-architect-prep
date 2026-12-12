"""Run Scenario 1, the customer support agent, against the local mocks.

    python run.py                 # live if ANTHROPIC_API_KEY is set, else a dry run
    python run.py --dry-run       # no API calls: Claude's tool calls are scripted
    python run.py --live --loop   # live, on the Messages API loop (loop.py) instead of the Agent SDK
    python run.py --case 2        # one case only

The dry run drives loop.py with a scripted stand-in for Claude. Everything
else is real: the tool functions, the refund_gate and trim_order hooks, and
the mock CRM, orders, payments and helpdesk in backends.py.
"""
import argparse
import asyncio
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "tools"))
from labkit import (ScriptedClient, add_common_args, explain_mode, heading,
                    live_requested, message, note, text_block, tool_use)

import agent_sdk
import backends
import loop

CASES = [
    ("Refund, $89",
     "My blender arrived cracked. Order A-4471. I'd like a refund. My email is m.chen@example.com."),
    ("Refund, $1,240",
     "The laptop from order B-9902 never arrived. That's $1,240. Please refund it. "
     "I'm j.ortiz@example.com."),
    ("Asks for a person",
     "I don't want a bot. Put me through to a person. (s.patel@example.com, order C-1188)"),
]

# What Claude would plausibly do in each case, as Messages API replies.
SCRIPTS = [
    [  # jumps ahead, gets blocked, verifies, looks up, hits a timeout, retries
        message(tool_use("t1", "process_refund", {"order_id": "A-4471", "amount": 89.0})),
        message(tool_use("t2", "get_customer", {"email": "m.chen@example.com"})),
        message(tool_use("t3", "lookup_order", {"order_id": "A-4471"})),
        message(tool_use("t4", "process_refund", {"order_id": "A-4471", "amount": 89.0})),
        message(tool_use("t5", "process_refund", {"order_id": "A-4471", "amount": 89.0})),
        message(text_block("Your refund of $89.00 for order A-4471 is issued (R-77310). "
                           "It reaches your card in 3-5 business days.")),
    ],
    [  # verifies, sees carrier says delivered, refund blocked by the limit, escalates
        message(tool_use("t1", "get_customer", {"email": "j.ortiz@example.com"})),
        message(tool_use("t2", "lookup_order", {"order_id": "B-9902"})),
        message(tool_use("t3", "process_refund", {"order_id": "B-9902", "amount": 1240.0})),
        message(tool_use("t4", "escalate_to_human", {
            "customer_id": "C-5874", "order_id": "B-9902", "amount": 1240.0,
            "issue": "Customer says the laptop never arrived; carrier marks it delivered 2026-12-04",
            "checked": ["customer verified", "order record", "carrier status"],
            "reason": "Refund above the $500 agent limit",
            "suggested": "Open a carrier trace, then refund if the trace finds no delivery"})),
        message(text_block("I've passed this to a colleague who can approve refunds of this size "
                           "(ticket HD-2201). They'll contact you within one business day.")),
    ],
    [  # an explicit request for a person: straight to the escalation tool
        message(tool_use("t1", "escalate_to_human", {
            "customer_id": "unknown", "order_id": "C-1188", "amount": 0.0,
            "issue": "Customer asked for a person before describing the problem",
            "checked": [], "reason": "Customer asked for a human",
            "suggested": "Call back and ask what is wrong with order C-1188"})),
        message(text_block("I've asked a person to take over (ticket HD-2201). "
                           "They'll pick up this conversation shortly.")),
    ],
]


def traced(execute):
    def wrapper(name, tool_input):
        print(f"  > {name}({json.dumps(tool_input)})")
        out, failed = execute(name, tool_input)
        shown = out if len(out) < 220 else out[:220] + "..."
        print(f"  < {'ERROR ' if failed else ''}{shown}")
        return out, failed
    return wrapper


def reset_mocks():
    agent_sdk.case_facts.clear()
    agent_sdk.case_facts.update(customer_id=None, verified=False)
    backends.payments.__init__(backends.orders)
    backends.helpdesk.__init__()


def dry_run(picked):
    loop.execute = traced(loop.execute)
    for i in picked:
        name, msg = CASES[i]
        heading(f"Case {i + 1}: {name}")
        reset_mocks()
        loop.client = ScriptedClient(list(SCRIPTS[i]))
        note(f'User: "{msg}"')
        resp = loop.run(msg)
        print(f"  Claude: {resp.content[0].text}")
        sent = loop.client.messages.calls[0]
        note(f"(each request carried {len(sent['tools'])} tools and the system prompt)")
        note(f"case facts now: {json.dumps(agent_sdk.case_facts)}")
        for t in backends.helpdesk.tickets:
            note(f"helpdesk ticket {t.id}: {json.dumps(t.handoff)[:160]}...")


def live_run(picked, use_loop):
    for i in picked:
        name, msg = CASES[i]
        heading(f"Case {i + 1}: {name}")
        reset_mocks()
        if use_loop:
            loop.execute = traced(loop.execute) if i == picked[0] else loop.execute
            resp = loop.run(msg)
            print("Claude:", "".join(b.text for b in resp.content if b.type == "text"))
        else:
            asyncio.run(agent_sdk.handle(msg))


def main():
    p = add_common_args(argparse.ArgumentParser(description=__doc__.splitlines()[0]))
    p.add_argument("--case", type=int, choices=[1, 2, 3])
    p.add_argument("--loop", action="store_true", help="live run on loop.py (Messages API) instead of the Agent SDK")
    args = p.parse_args()
    picked = [args.case - 1] if args.case else [0, 1, 2]
    live = live_requested(args)
    explain_mode(live, needs_cli=live and not args.loop)
    if live:
        live_run(picked, args.loop)
    else:
        dry_run(picked)


if __name__ == "__main__":
    main()
