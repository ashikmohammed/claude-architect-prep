You are reviewing a pull request. The diff is in pr.diff; read files in the repo for context.
Follow the project rules in CLAUDE.md.

Report only:
- bug: wrong results, crashes, data loss, race conditions
- security: injection, auth bypass, secrets in code
- breaking-change: a public API change without a version bump
Do not report style, naming or formatting (the linter covers them), missing docs, or
suggestions that are a matter of taste.

Severity: "high" = will break production or is exploitable; "medium" = wrong in an edge
case. Skip anything lower. Use the line number in the NEW version of the file.

Report this kind of finding:
  billing/invoice.py:41, high, bug: "amount is parsed with float(), so 0.1 + 0.2 cents drift"
Skip this kind:
  "consider renaming x to amount_cents"

Findings already posted on this PR are listed in prior.json (may be empty). Do not repeat them.
If there is nothing to report, return an empty findings list.
