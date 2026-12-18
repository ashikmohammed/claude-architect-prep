---
name: exam-guide-update
description: Update the study app for a new version of the CCA Foundations exam guide. Diffs the new guide against the current one, maps the impact on questions and cards, and adds or fixes questions.
argument-hint: "[path-to-new-guide.pdf]"
disable-model-invocation: true
---

# Exam guide version change

Bring the app in line with a new version of Anthropic's *Claude Certified Architect – Foundations
Exam Guide*. The new guide is at: $ARGUMENTS

If no path was given, ask for the PDF. The current version is the one `CLAUDE.md` cites. Get the
new guide from Anthropic's Skilljar academy. Don't use a copy from a third-party site.

## 1. Extract the new guide

1. Run `pdftotext -layout <pdf> /tmp/guide-new.txt`. Read the version number, date and change
   log from the guide itself.
2. Write `exam-guide/v<X.Y>.md` in the same shape as the current file in `exam-guide/`: format,
   weights, scenarios and the task statement titles, copied exactly, plus a short summary of
   what changed. **Only the outline goes in the repo.** The repo is public, so don't paste the
   guide's knowledge and skills bullets or its sample questions into it.
3. For the bullet-level diff, also extract the old PDF. Ask for it if you don't have it. The
   project files may keep copies under `exam-guide/`.

## 2. Diff the guides

List each of these changes, citing the section number:
- exam format, domains and weights, scenarios
- task statements that were **added**, **removed**, **renumbered** or **reworded**
- knowledge and skills bullets that were added or removed in a task statement that is otherwise unchanged
- changed sample questions (for reference only: never copy them into the app)

If the change log says "formatting only", still confirm it against the diff.

## 3. Map the impact

For each changed task statement, find every question and card that uses it:

```sh
grep -n "\['3\.6'" practice/*.js mock/*.js fundamentals/questions.js scenarios/*/scenario.js
grep -n "3\.6" concepts/cards.js
```

Sort what you find into three groups:
- **Key at risk:** questions whose correct answer, or a distractor's reason, now contradicts the guide.
- **Stale reference:** a renumbered or removed task statement (fix the `ts` or retire the question).
- **Uncovered:** new statements or bullets that no question tests yet.

Also review the guide-vs-docs conflicts listed in `CLAUDE.md` and
`.claude/rules/question-accuracy.md`. A new guide may settle some of them or add new ones.

## 4. Report and agree the scope

Before you edit anything, give the person a short report with the diff, the three groups with
counts, and a proposed scope. For example: "fix 3 keys, add ~10 questions in a new Set F". Let
them choose the scope. Fixes to clear errors can go ahead.

## 5. Make the changes

Follow `CLAUDE.md` and `.claude/rules/question-accuracy.md`:
- Fix keys and `ts` values in place. Put new questions in a new set file (e.g. `practice/v13.js`,
  pushing onto `window.PS` with the next set letter) and wire it into `practice.html`,
  `dashboard.html` (script tag, set regex, labels) and the `require` in `tools/check_concepts.js`.
- Add each new `ts` to a concept card, or create a card. Then run `node tools/extract_concepts.js`.
- Check facts the guide doesn't settle against the current docs. Don't rely on memory.
- Update every place that cites the guide version. Find them with
  `grep -rn "v<old>" --include=*.md --include=*.html --include=*.js . | grep -v /code/`.
  This covers `CLAUDE.md`, `README.md`, `practice.html`, the rule file and set-file headers.
  Update question counts and domain weights in `README.md` and `practice.html` too.

## 6. Check and ship

1. Run `node tools/check_concepts.js`, `node tools/check_scenarios.js`, and `node --check` on each
   edited file.
2. Open `practice.html`, `dashboard.html` and `mock.html` with Playwright. Confirm there are no
   console errors and that the new set renders after you click its button. Opening the page with
   a hash doesn't select the set.
3. Open a PR that summarises the diff, links each change to its guide section, and lists any
   guide-vs-docs conflicts kept or resolved.
