# Notes for Claude, also used by the CI review
- Tests: `npm test`. Lint runs separately, so don't review style.
- Money is integer cents everywhere. A float for money is a bug.
- Public API lives in src/api/. Changes there need a version bump.
