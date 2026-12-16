#!/usr/bin/env bash
# Review the PR diff with Claude Code in headless mode. Used by the workflow and by run_local.sh.
#
#   bash .github/review.sh <base-ref>        # writes reviews/*.json
#
# Small PRs: one pass over the whole diff. Large PRs (more than LARGE_PR_FILES files):
# one focused pass per file, then one cross-file pass for what per-file passes can't see.
# Each claude -p call is a fresh session, independent of whoever wrote the code.
set -euo pipefail
BASE="${1:-origin/main}"
LARGE_PR_FILES="${LARGE_PR_FILES:-4}"
SCHEMA="$(cat .github/review-schema.json)"
PROMPT="$(cat .github/review-prompt.md)"
[ -f prior.json ] || echo "[]" > prior.json
rm -rf reviews && mkdir -p reviews

git diff "$BASE"...HEAD > pr.diff
FILES=$(git diff --name-only "$BASE"...HEAD)
COUNT=$(echo "$FILES" | grep -c . || true)
echo "PR changes $COUNT files"

review() {  # $1 = output file, $2 = extra instructions
  claude -p "$PROMPT

$2" \
    --output-format json \
    --json-schema "$SCHEMA" \
    --allowedTools "Read" "Grep" "Glob" "Bash(git diff *)" "Bash(git show *)" \
    --max-turns 20 < /dev/null > "$1"
  python3 -c 'import json,sys; r=json.load(open(sys.argv[1])); f=(r.get("structured_output") or {}).get("findings"); print("  %s: %s findings%s" % (sys.argv[1], "?" if f is None else len(f), " (run failed)" if r.get("is_error") else ""))' "$1"
}

if [ "$COUNT" -le "$LARGE_PR_FILES" ]; then
  review reviews/full.json "Review the whole diff in pr.diff."
else
  for f in $FILES; do
    git diff "$BASE"...HEAD -- "$f" > "reviews/$(echo "$f" | tr / _).diff"
    review "reviews/$(echo "$f" | tr / _).json" \
      "Review ONLY the changes to $f, in reviews/$(echo "$f" | tr / _).diff. Ignore other files' changes."
  done
  review reviews/cross-file.json \
    "Per-file reviews are done (reviews/*.json); do not repeat their findings. Read pr.diff and
report only problems that span files: a changed signature or return shape whose callers were
not updated, broken data flow between modules, or a public API change without a version bump."
fi
