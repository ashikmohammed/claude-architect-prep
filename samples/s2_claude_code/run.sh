#!/usr/bin/env bash
# Scenario 2: code generation with Claude Code, run headless against a real project.
#
#   bash run.sh fix     # small, clear bug: Claude fixes it directly, the hook runs tests on every edit
#   bash run.sh plan    # multi-file change: plan mode, Claude proposes and edits nothing
#   bash run.sh skill   # the forked map-usages skill: exploration stays out of the main context
#
# Each run copies project/ to work/<case>/, so project/ never changes.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
CASE="${1:-fix}"
WORK="$HERE/work/$CASE"

rm -rf "$WORK" && mkdir -p "$WORK"
cp -R "$HERE/project/." "$WORK/"
find "$WORK" -name __pycache__ -prune -exec rm -rf {} +
cd "$WORK"
echo "work dir: $WORK"
# work/ stays inside this repo (no git init of its own), so Claude Code applies the
# project's .claude/settings.json: permissions and hooks. Claude Code only does that in a
# trusted workspace: run `claude` once at the repo root and accept the trust prompt.
changes() { diff -ru -x __pycache__ -x hook-runs.log "$HERE/project" "$WORK" || true; }

summary() {  # print Claude's final answer and the run's numbers from --output-format json
  python3 -c 'import json,sys; r=json.load(sys.stdin); print(r.get("result","")); print("\n[done] turns=%s error=%s" % (r.get("num_turns"), r.get("is_error")))'
}

case "$CASE" in
  fix)
    # A precise prompt: the symptom, an exact example and what "done" means. No plan mode needed.
    claude -p "paginate() in shop/pagination.py drops the last page when the number of items \
is an exact multiple of page_size. For 20 items and page_size 10, expect two pages of 10. \
Fix it and add that case as a test in tests/test_pagination.py." \
      --permission-mode acceptEdits \
      --allowedTools "Read" "Edit" "Write" "Grep" "Glob" "Bash(python3 -m unittest *)" \
      --max-turns 20 --output-format json < /dev/null | summary
    echo; echo "--- independent check, outside Claude ---"
    python3 -m unittest discover -s tests -t . 2>&1 | tail -3
    python3 -c 'from shop.pagination import paginate; p=[len(x) for x in paginate(list(range(20)),10)]; print("20 items ->", p); assert p==[10,10]'
    echo; echo "--- hook runs (written by .claude/hooks/run_tests.py) ---"; cat .claude/hook-runs.log 2>/dev/null || echo "none: the hook did not run"
    echo; changes
    ;;
  plan)
    # Plan mode: read-only exploration, then a plan for a person to approve before any edit.
    claude -p "We want order history to support multiple currencies. Each order gets a \
currency code and amounts are formatted for that currency. List each file you would change, \
what you would change in it and why, and any test to add. Do not edit files." \
      --permission-mode plan --max-turns 15 --output-format json < /dev/null | summary
    echo; echo "changes (should be none):"; changes
    ;;
  skill)
    # Runs in a forked Explore subagent; only its short table comes back.
    claude -p "/map-usages paginate" --max-turns 10 --output-format json < /dev/null | summary
    ;;
  *) echo "unknown case: $CASE (fix | plan | skill)"; exit 2 ;;
esac
