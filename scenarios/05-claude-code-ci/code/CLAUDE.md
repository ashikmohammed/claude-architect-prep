<!-- Exam D3. The CI job and a local session both load this file from the
     repo. A long prompt buried in the workflow drifts from these rules, and
     the interactive sessions never see it. -->

# Notes for Claude, also used by the CI review
- Tests: `npm test`. Lint runs separately, so don't review style.
- Money is integer cents everywhere. A float for money is a bug.
- Public API lives in src/api/. Changes there need a version bump.
