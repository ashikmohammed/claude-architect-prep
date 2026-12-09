# Large PRs: one focused pass per file, then one cross-file pass
# Each claude -p call is a fresh session, not the one that wrote the code
SCHEMA="$(cat .github/review-schema.json)"
mkdir -p reviews
for f in $(git diff --name-only origin/main...HEAD); do
  git diff origin/main...HEAD -- "$f" > one.diff
  claude -p "Review one.diff (file $f) with the rules in .github/review-prompt.md" \
    --output-format json --json-schema "$SCHEMA" \
    > "reviews/$(echo "$f" | tr / _).json"
done
claude -p "Read reviews/*.json and pr.diff. Report only problems that span
files: changed signatures, callers not updated, broken data flow." \
  --output-format json --json-schema "$SCHEMA" > reviews/cross-file.json
