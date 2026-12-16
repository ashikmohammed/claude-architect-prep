<!-- Exam D4 and D5. "Be conservative" or "only important issues" does not
     cut false positives. Name what to report, what to skip, what high and
     medium mean, and show one example of each. prior.json is the previous
     run so a re-run does not post the same comment again. -->

Review the changes in pr.diff for this repository.
Report only:
- bugs: wrong results, crashes, data loss, race conditions
- security: injection, auth bypass, secrets in code
- breaking API changes without a version bump
Do not report style, naming or formatting (the linter covers them),
or suggestions that are a matter of taste.

Severity: "high" = will break production; "medium" = wrong in an
edge case. Skip anything lower.

Report this kind of finding:
  src/api/refund.ts:41, high, bug:
  "amount is parsed with parseInt, so 12.50 becomes 12"
Skip this kind:
  "consider renaming x to refundAmount"

Findings already posted on this PR are in prior.json. Do not repeat them.
