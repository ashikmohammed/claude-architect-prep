#!/usr/bin/env bash
# Scenario 4: developer productivity with Claude Code, built-in tools and an MCP server.
#
#   bash run.sh explore         # "how does retry work?": built-in Grep/Read plus ticket lookups
#   bash run.sh ticket          # fix PAY-142 from the ticket, run tests, comment on the ticket
#   bash run.sh release-notes   # the forked release-notes skill, from git log + tickets
#
# Each run builds work/repo: a small git repo with tagged history, this folder's
# .mcp.json, tools/ and .claude/skills/, and a fresh ticket database.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
CASE="${1:-explore}"
REPO="$HERE/work/repo"
export TICKETS_PYTHON="${TICKETS_PYTHON:-$(cd "$HERE/../.." && pwd)/.venv/bin/python}"  # needs the mcp package
export TICKETS_DB="$REPO/tools/tickets.json"

build_repo() {
  rm -rf "$REPO" && mkdir -p "$REPO/payments" "$REPO/tests"
  cp -R "$HERE/tools" "$HERE/.claude" "$HERE/.mcp.json" "$REPO/"
  rm -rf "$REPO/tools/__pycache__" "$REPO/tools/tickets.json"
  cd "$REPO"
  git init -q
  g() { git -c user.email=dev@example.com -c user.name=dev "$@"; }
  printf '"""Payments package."""\n' > payments/__init__.py
  touch tests/__init__.py
  cat > payments/refunds.py <<'EOF'
"""Refund jobs. Amounts are integer cents."""
def refund_job(gateway, order_id, cents):
    return gateway.refund(order_id, cents)
EOF
  g add -A && g commit -qm "Initial payments service" && g tag v1.0
  echo "# search normalises accents" > SEARCH.md && g add -A && g commit -qm "Normalise accented characters in search (SRCH-7)"
  echo "# money in integer cents" >> payments/refunds.py && g add -A && g commit -qm "Keep refunds in integer cents (PAY-150)"
  cat > payments/retry.py <<'EOF'
"""Retry helper used by refund jobs."""
import time


def with_retry(fn, attempts=3, delay=0.0):
    """Call fn until it succeeds, at most `attempts` times; re-raise the last error."""
    last = None
    for _ in range(attempts - 1):
        try:
            return fn()
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(delay)
    raise last
EOF
  cat > tests/test_retry.py <<'EOF'
import unittest

from payments.retry import with_retry


class RetryTest(unittest.TestCase):
    def test_returns_value_when_first_call_succeeds(self):
        self.assertEqual(with_retry(lambda: 7), 7)


if __name__ == "__main__":
    unittest.main()
EOF
  g add -A && g commit -qm "Add retry helper for refund jobs"
  printf 'tools/tickets.json\n__pycache__/\n' > .gitignore && g add -A && g commit -qm "Ignore local ticket db"
  echo "repo: $REPO ($(git rev-list --count HEAD) commits, tag v1.0)"
}

summary() {
  python3 -c 'import json,sys; r=json.load(sys.stdin); print(r.get("result","")); print("\n[done] turns=%s error=%s" % (r.get("num_turns"), r.get("is_error")))'
}

# MCP config is passed explicitly, so it works without approving the project's .mcp.json.
MCP=(--mcp-config "$REPO/.mcp.json" --strict-mcp-config)
READ_TOOLS=("Read" "Grep" "Glob" "mcp__tickets__get_ticket" "mcp__tickets__search_tickets" "ReadMcpResourceTool")

build_repo
case "$CASE" in
  explore)
    claude -p "How does retry logic work in this repo, who calls it, and are there open tickets about it? \
Answer in under 12 lines with file:line references and ticket IDs." \
      "${MCP[@]}" --allowedTools "${READ_TOOLS[@]}" --max-turns 15 --output-format json < /dev/null | summary
    ;;
  ticket)
    claude -p "Work on ticket PAY-142. Read it with get_ticket, fix the bug in this repo, and add a \
unittest that fails without the fix. Run python3 -m unittest discover -s tests -t . until it passes. \
Then add a short comment on PAY-142 saying what you changed." \
      "${MCP[@]}" --permission-mode acceptEdits \
      --allowedTools "${READ_TOOLS[@]}" "Edit" "Write" "Bash(python3 -m unittest *)" "mcp__tickets__add_comment" \
      --max-turns 25 --output-format json < /dev/null | summary
    echo; echo "--- independent check, outside Claude ---"
    python3 -m unittest discover -s tests -t . 2>&1 | tail -3
    python3 -c 'import json; t=[x for x in json.load(open("tools/tickets.json"))["tickets"] if x["id"]=="PAY-142"][0]; print("PAY-142 comments:", json.dumps(t["comments"], indent=2))'
    git --no-pager diff --stat
    ;;
  release-notes)
    claude -p "/release-notes v1.0" "${MCP[@]}" \
      --allowedTools "Bash(git log *)" "${READ_TOOLS[@]}" \
      --max-turns 20 --output-format json < /dev/null | summary
    ;;
  *) echo "unknown case: $CASE (explore | ticket | release-notes)"; exit 2 ;;
esac
