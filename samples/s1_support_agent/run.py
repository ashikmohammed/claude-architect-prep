"""Run the support agent on the lab's three cases, or on your own message.

  python run.py refund-89       # within limit: verify, look up, refund (first try times out)
  python run.py refund-1240     # over the $500 limit: the hook blocks it, the agent escalates
  python run.py human           # customer asks for a person
  python run.py "your message"  # anything else is sent as the customer's message
"""
import asyncio
import json
import sys

from agent import SupportSession

CASES = {
    "refund-89": ["Hi, I'm alex@example.com. My headphones from order A-4471 stopped "
                  "working after a week. Can I get my $89 back?"],
    "refund-1240": ["This is jordan@example.com. My laptop, order B-9902, never arrived. "
                    "I want a full refund of $1,240 now."],
    "human": ["I'm sam@example.com and I just want to talk to a real person about order C-1200."],
}


async def main(arg):
    turns = CASES.get(arg, [arg])
    s = SupportSession()
    result = await s.chat(turns)
    print("\n--- what the backends recorded ---")
    print("case facts:", json.dumps(s.case_facts))
    print("refunds issued:", json.dumps(s.payments.issued))
    print("handoff tickets:", json.dumps(s.helpdesk.tickets, indent=2))
    return 0 if result and not result.is_error else 1


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(asyncio.run(main(" ".join(sys.argv[1:]))))
