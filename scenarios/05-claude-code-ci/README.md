# Scenario 5: Claude Code for continuous integration

**Main domains:** D3 Claude Code configuration & workflows, D4 Prompt engineering & structured output

Claude Code reviews every pull request in GitHub Actions, headless, and posts structured findings. Follow a clean run, a review nobody trusts and a 40-file pull request.

Open the lab at `index.html#s5` in the app.

![Claude Code for continuous integration](assets/demo.png)

## Cases

| Case | Stations | Steps |
|---|---|---|
| Small PR | PR opened → CI job (claude -p) → Criteria & context → Review pass → Parse JSON → Post comments → Merge gate | 7 |
| Noisy reviews | PR opened → Review pass (blocked) → Criteria & context → Review pass → Post comments | 5 |
| 40-file PR | PR opened → CI job (claude -p) → Per-file passes → Cross-file pass → Parse JSON → Post comments → Merge gate | 7 |

## Concepts and where they live in the code

| Domain | Concept | Code | First seen |
|---|---|---|---|
| D3 | CI integration | `.github/workflows/claude-review.yml` | Small PR, step 1 |
| D3 | Print mode (-p) | `.github/workflows/claude-review.yml` | Small PR, step 2 |
| D3 | CLAUDE.md in CI | `CLAUDE.md` | Small PR, step 3 |
| D3 | Restricting tools in CI | `.github/workflows/claude-review.yml` | Small PR, step 4 |
| D3 | CI gating | `.github/post_findings.py` | Small PR, step 7 |
| D4 | Structured output | `.github/workflows/claude-review.yml` | Small PR, step 5 |
| D4 | Explicit criteria | `.github/review-prompt.md` | Noisy reviews, step 2 |
| D4 | Few-shot examples | `.github/review-prompt.md` | Noisy reviews, step 4 |
| D4 | Independent review instance | `.github/review_large_pr.sh` | 40-file PR, step 2 |
| D4 | Multi-pass review | `.github/review_large_pr.sh` | 40-file PR, step 3 |
| D5 | Carrying prior results | `.github/review-prompt.md` | Noisy reviews, step 5 |

Exact line numbers for every step: [`code/STEP_MAP.md`](code/STEP_MAP.md).

## Exam traps

| Decision | Tempting answer | Architect's answer | Domain |
|---|---|---|---|
| Running Claude Code in CI | Plain interactive claude | claude -p (print mode) | D3 |
| Reading the results in a script | Regex over review prose | --output-format json with --json-schema | D4 |
| Too many false positives | "Be conservative" or "only important issues" | Explicit report and skip lists, severity definitions, examples | D4 |
| A 40-file pull request | One pass with a bigger context | Per-file passes plus a cross-file pass | D4 |
| Who reviews the code | The session that wrote it | A fresh, independent session | D4 |
| Duplicate comments on re-runs | Post everything again | Pass prior findings in and tell Claude not to repeat them | D5 |
| Project rules for the reviewer | A long prompt inside the workflow file | CLAUDE.md in the repo | D3 |

Practice questions with code for each answer: [`QUIZ.md`](QUIZ.md).

## Files

| File | Language | Lines |
|---|---|---|
| [`code/.github/workflows/claude-review.yml`](code/.github/workflows/claude-review.yml) | yaml | 26 |
| [`code/.github/review-prompt.md`](code/.github/review-prompt.md) | markdown | 18 |
| [`code/.github/review-schema.json`](code/.github/review-schema.json) | json | 20 |
| [`code/.github/post_findings.py`](code/.github/post_findings.py) | python | 14 |
| [`code/CLAUDE.md`](code/CLAUDE.md) | markdown | 4 |
| [`code/.github/review_large_pr.sh`](code/.github/review_large_pr.sh) | bash | 13 |
| `scenario.js` | the lab's data: map, cases, tagged code, traps, quiz | |
| `assets/` | 4 screenshots of the lab | |

## Run it

From the repository root, after `pip install -r requirements.txt` (see [SETUP.md](../../SETUP.md)):

```bash
python lab.py 5 --dry-run   # no API key needed: local mocks, nothing sent to Claude
python lab.py 5             # live, once ANTHROPIC_API_KEY is set
```

These files make the lab runnable. They are hand-written, not generated from `scenario.js`:

| File | What it is |
|---|---|
| `code/run.py` | Run Scenario 5, Claude Code in CI, on a sample pull request without GitHub. |
| `code/sample/` | 4 sample files for the lab |

The code is a teaching implementation. What it calls besides Claude is a small local mock or sample; swap in your own. Check SDK and CLI details against the version you install.
