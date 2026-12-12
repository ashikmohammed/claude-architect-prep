"""Small helpers shared by every scenario's run.py.

Nothing here is exam material. It prints headings, decides between a live run
and a dry run, and builds the fake Messages API responses that dry runs use.
"""
import os
import shutil
import sys
from types import SimpleNamespace


def heading(text):
    print(f"\n=== {text} ===")


def note(text):
    print(f"  {text}")


def live_requested(args):
    """Live when --live is given, or when ANTHROPIC_API_KEY is set and --dry-run is not."""
    if args.dry_run:
        return False
    if args.live:
        return True
    return bool(os.environ.get("ANTHROPIC_API_KEY"))


def explain_mode(live, needs_cli=False):
    if live:
        print("Mode: LIVE (calls Claude; this spends API credit)")
        if needs_cli and not shutil.which("claude"):
            sys.exit("This lab drives Claude Code. Install it first: npm install -g @anthropic-ai/claude-code")
    else:
        reason = "--dry-run" if "--dry-run" in sys.argv else "ANTHROPIC_API_KEY is not set"
        print(f"Mode: DRY RUN ({reason}). Local mocks run for real; nothing is sent to Claude.")


def add_common_args(parser):
    parser.add_argument("--dry-run", action="store_true", help="never call Claude; use scripted replies")
    parser.add_argument("--live", action="store_true", help="call Claude (needs ANTHROPIC_API_KEY or a signed-in claude CLI)")
    return parser


# Fake Messages API objects: just the fields the lab code reads.
def text_block(text):
    return SimpleNamespace(type="text", text=text)


def tool_use(id, name, input):
    return SimpleNamespace(type="tool_use", id=id, name=name, input=input)


def message(*content, stop_reason=None):
    if stop_reason is None:
        stop_reason = "tool_use" if any(b.type == "tool_use" for b in content) else "end_turn"
    return SimpleNamespace(content=list(content), stop_reason=stop_reason)


class ScriptedMessages:
    """Stands in for client.messages: returns the next scripted reply on each create()."""

    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []

    def create(self, **params):
        self.calls.append(params)
        if not self.replies:
            raise RuntimeError("the dry-run script ran out of replies")
        return self.replies.pop(0)


class ScriptedClient:
    def __init__(self, replies):
        self.messages = ScriptedMessages(replies)
