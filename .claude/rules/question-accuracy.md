---
paths:
  - "practice/*.js"
  - "mock/*.js"
  - "fundamentals/questions.js"
  - "concepts/cards.js"
  - "scenarios/*/scenario.js"
---

# Question accuracy

These files hold exam questions or the concept cards behind them. A wrong answer key teaches the
wrong thing, so check every question you add or change against this list before you commit.

## 1. Task statement

- The `ts` (e.g. `3.6`) exists in exam guide v1.2, and the stem tests what that statement says.
- The stem sits in the right scenario (`n`), and the topic belongs to that scenario.

## 2. Answer key

- The first `k` options are the correct ones. A stem that says "select two" (or "choose two")
  has `k = 2`, and a single-answer stem has `k = 1`.
- Each correct option is right without extra assumptions. Each distractor is clearly wrong for a
  reason that its `why` states. "Also works, but less good" isn't wrong: say what makes it worse
  (cost, reliability, scope), or rewrite the option.
- The `why` text agrees with the key. A distractor's `why` never reads as an endorsement, and a
  correct option's `why` never hedges.

## 3. Facts

- **The exam guide decides.** Where the guide and the current docs disagree, keep the guide's
  answer as the key and explain the docs' behaviour in the `why`. The known conflicts are in
  `CLAUDE.md`.
- Anything the guide doesn't settle must match the current docs (docs.claude.com for the API and
  Agent SDK, code.claude.com for Claude Code). Look it up rather than answering from memory, since
  these features change often.
- Spell names, flags, fields and limits exactly as the docs do (`--append-system-prompt`,
  `custom_id`, `PostToolUse`, `list_changed`). Use current tool names, with the old name in the
  `why` only when it matters (Agent, formerly Task).
- These points were checked and have tripped questions before:
  - `allowedTools` / `--allowedTools` only pre-approve tools. `--tools` and `--disallowedTools` restrict them.
  - Permission rules are checked deny first, then ask, then allow.
  - Batch `custom_id` must match `^[a-zA-Z0-9_-]{1,64}$`.
  - MCP `list_changed` lets the client refresh its tool list without reconnecting.
  - Skills support a `paths` field. A personal skill wins over a project skill with the same name.
  - `--max-budget-usd` works only in print mode, is based on an estimate, and can overshoot.
  - `--system-prompt` replaces the default prompt, while `--append-system-prompt` adds to it.
  - REVIEW.md is read from the base branch, never from the PR under review.

## 4. Quality

- The question is original. Don't copy from the guide's sample questions, exam dumps or prep sites.
- The question doesn't duplicate a stem in another bank (practice, mock, final, fundamentals, labs).
  `mock/final.js` must stay unseen, so never reuse its questions elsewhere.
- Options are similar in length and style. Avoid "all of the above", giveaway words such as
  "always" and "never" on distractors only, and a correct option that's obviously the longest.

## 5. After the edit

- If a fact changed, fix the concept card in `concepts/cards.js` too.
- Regenerate: `node tools/extract_concepts.js` after editing cards, and
  `node tools/extract_code.js` after editing a `scenario.js`.
- Run `node tools/check_concepts.js`, `node tools/check_scenarios.js` and `node --check` on each
  edited file.
