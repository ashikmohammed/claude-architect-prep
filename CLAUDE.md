# CLAUDE.md

Study app for the **Claude Certified Architect – Foundations** exam (CCAR-F). It's a static site
with no build step and no package manager. Open the HTML files in a browser, or serve the folder
with `python3 -m http.server`. Progress is saved in localStorage (`progress.js`).

## Source of truth

- **Anthropic's exam guide (v1.2, December 2026) is the authority** on exam scope and answers.
  Anthropic's certification FAQ calls the guide authoritative, and appeals are judged against it.
- When the guide and the current Claude docs disagree, **keep the guide's answer as the key** and
  explain the docs' behaviour in the option's `why` text. Known conflicts:
  - A skill's `allowed-tools`: the guide says it restricts tools. The docs say it pre-approves them, and `disallowed-tools` blocks them.
  - "allowedTools must include Task": the tool is now called Agent, and it needs no approval.
  - Grep and Glob are no longer default tools in the Claude Code CLI on macOS, Linux and WSL.
  - Read-before-edit is relaxed for newer models.
- Anything the guide doesn't settle must match the current docs. Check the docs (docs.claude.com,
  code.claude.com) before you write or change an answer. Don't answer from memory.
- Every task statement number (e.g. `3.6`) must exist in guide v1.2.
- `.claude/rules/question-accuracy.md` holds the full accuracy checklist. It loads when you open a
  question or card file.
- When a new exam guide comes out, run `/exam-guide-update <path-to-pdf>`
  (`.claude/skills/exam-guide-update/`).

## Layout

| Path | What it is |
|---|---|
| `index.html` + `scenarios/NN-*/scenario.js` | The Scenario Lab: six interactive labs, each with a quiz |
| `fundamentals.html`, `fundamentals/questions.js` | Beginner guide and quiz (`window.FQS`) |
| `practice.html`, `practice/questions.js` (Sets A/B), `practice/more.js` (C/D), `practice/v12.js` (E) | Practice sets (`window.PS`) |
| `mock.html`, `mock/questions.js` (`window.MOCK`, 90 questions), `mock/final.js` (`window.FINAL`, 60 questions) | Timed mock exam and the one-time final check |
| `dashboard.html` | Progress dashboard that reads every saved answer |
| `concepts/cards.js` | Core concept cards (`window.Concepts`) |
| `samples/s1_…`–`s6_…` | Runnable Python samples, one per scenario |
| `tools/` | Node scripts that check and generate files |

## Question format

Every question bank uses `[taskStatement, stem, [[option, why], ...], k]`. The **first `k` options
are correct**, and the page shuffles them. So `k` is 1 for single-answer questions and 2 for
"select two". Every option, right or wrong, needs a `why` that explains it.

Practice sets are `{n: <scenario 1-6>, set: 'A'..'E', qs: [...]}` with 8 questions each.
`more.js` and `v12.js` push onto `window.PS`, so they must load after `questions.js`.

## Concept cards

Every practice, mock and lab question must map to **exactly one card** in its scenario, matched on
(scenario, task statement), and every card must be tested. When you add a question for a new task
statement, add the `ts` to a card or create a card.

## Generated files: never hand-edit

- `scenarios/*/code/`, `code/STEP_MAP.md`, `QUIZ.md` and the scenario `README.md` are generated
  from `scenario.js` by `node tools/extract_code.js`.
- `scenarios/*/CONCEPTS.md` is generated from `concepts/cards.js` by `node tools/extract_concepts.js`.

Edit the source file, run the generator, and commit both.

## Checks: run before every commit

```sh
node tools/check_concepts.js     # every question maps to one card; every card is tested
node tools/check_scenarios.js    # scenario stations, code highlights, links, quiz answers
node --check <each edited .js>   # syntax
bash samples/check_all.sh        # offline sample checks (needs .venv; only if samples/ changed)
```

For UI changes, also open the page you changed (Playwright is fine) and confirm there are no
console errors and the new content renders.

## Adding a practice set or a data file

A new data file must be wired into every place that loads the bank:
- a `<script>` tag in `practice.html` and in `dashboard.html`
- the `require` line in `tools/check_concepts.js`
- the dashboard's set regex and labels (e.g. `ps[CDE]`), plus the question counts in
  `practice.html` and `README.md`

## Writing style

- Questions are **original**. Never copy them from exam dumps, other prep sites or the guide's sample questions.
- Write scenario-based stems with plausible distractors. Each `why` says why the option is right or wrong, not just that it is.
- Use plain English and short sentences. Avoid jargon the exam doesn't use.
- Make a factual fix in the question and in its concept card, then regenerate.

## Secrets

Never commit `ANTHROPIC_API_KEY`, `.env` or other credentials (see `SETUP.md`). `.env` and `.venv/`
are git-ignored.
