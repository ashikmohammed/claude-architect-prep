# Core concepts: scenario 5

Generated from `concepts/cards.js`. Numbers in brackets are task statements in the official exam guide.

## Claude Code in the pipeline (3.6)

CI runs Claude Code non-interactively with machine-readable output, and gives it project context through the repo.

| Tempting | Architect |
|---|---|
| CLAUDE_HEADLESS=true, or --batch. | claude -p "…" --output-format json --json-schema schema.json |

**Rule of thumb:** CI = -p, JSON output, project CLAUDE.md.

- `-p` (print mode) runs without waiting for input; without it the job hangs.
- `--output-format json` with `--json-schema` gives parseable findings (file, line, severity) for inline comments.
- The **project** CLAUDE.md is what CI reads: testing standards, fixtures, review criteria. A developer’s ~/.claude file is not there.
- Re-runs: pass the earlier findings and report only new or still-open issues.
- Test generation: include the existing tests, to avoid duplicates.
- Review with an **independent** session, not the one that wrote the code.
- Bound unattended runs: `--max-turns` caps agentic turns and `--max-budget-usd` stops the run once estimated spend reaches the cap (print mode; leave headroom).
- `--append-system-prompt` adds to the default system prompt; `--system-prompt` replaces all of it.
- **REVIEW.md** at the repo root holds review-only instructions (what to flag, severity, what to skip). CLAUDE.md is read for every task. Reviews read REVIEW.md from the base branch, not from the PR.

```bash
claude -p "$(cat .github/review-prompt.md)" \
  --output-format json \
  --json-schema "$(cat .github/review-schema.json)"
```

## Explicit criteria and fewer false positives (4.1)

Precision comes from specific categorical criteria. "Be conservative" or confidence thresholds do not improve it.

| Tempting | Architect |
|---|---|
| "Only report high-confidence findings." | A list of categories to report, and categories to skip. |

**Rule of thumb:** Vague adjectives never fix precision.

- Say what to report (bugs, security) and what to skip (minor style, accepted local patterns).
- Make criteria testable: "flag a comment only when its claim contradicts the code".
- Define each severity level with explicit criteria and a code example.
- One noisy category erodes trust in all of them: turn it off temporarily while you fix its criteria.

## Few-shot examples for reviews and tests (4.2)

Examples are the most reliable way to get a consistent format and judgement on ambiguous cases.

| Tempting | Architect |
|---|---|
| A longer prose description of the format. | Two or three worked examples. |

**Rule of thumb:** Inconsistent format or judgement → few-shot.

- Show the exact output format: location, issue, severity, suggested fix.
- 2–4 examples of ambiguous cases, each explaining why one decision was chosen.
- Contrast an acceptable pattern with a genuine issue, so the model generalises without hard-coding.
- For test generation, show what a branch-level coverage gap looks like and the test that covers it.

## Independent and multi-pass review (4.6, 1.6, 5.1)

Reviews are sharper when split into focused passes and run by an instance that did not write the code.

| Tempting | Architect |
|---|---|
| Ask the same session to double-check. | A second, independent instance. |

**Rule of thumb:** Reviewer ≠ author, and many files → many focused passes.

- **Self-review is weak:** the generating session keeps its reasoning and rarely questions itself. Use a fresh instance.
- Large PRs: per-file passes for local issues, plus a cross-file integration pass.
- Predictable reviews suit **prompt chaining** (security → performance → style).
- Huge diffs: start with a summary of the changed files and give each file a header (lost in the middle).
- A self-reported confidence per finding can route reviewer attention.

## Batches or synchronous calls (4.5)

The Message Batches API halves the cost but can take up to 24 hours, with no latency guarantee.

| Tempting | Architect |
|---|---|
| Move the pre-merge check to batches to save money. | Batch only the latency-tolerant jobs. |

**Rule of thumb:** Someone waiting for the result → not a batch.

- **Batch:** nightly test generation, weekly audits, overnight reports. **Synchronous:** blocking pre-merge checks.
- Correlate results with `custom_id` (an id you map to each file; only letters, digits, - and _, up to 64 characters), never by order.
- SLA arithmetic: 30h promised − 24h maximum processing = 6h slack, so submit roughly every 4 hours.
- Batches cannot run multi-turn tool calls inside one request.
- Refine the prompt on a sample before batching at scale.

## Structured findings and feedback data (4.3, 4.4)

Get findings in a guaranteed shape, validate what the schema cannot check, and record data that explains dismissals.

| Tempting | Architect |
|---|---|
| Ask for JSON in the prompt. | Schema-enforced output plus semantic validation. |

**Rule of thumb:** The schema fixes the shape; validation fixes the meaning.

- Calling the API directly: define a tool whose input schema is the finding format, and read the tool_use input.
- Schema-valid does not mean correct: check line numbers against the diff, and retry with the specific errors.
- Add a **detected_pattern** field, so dismissed findings can be analysed by pattern.
