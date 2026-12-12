# Scenario 2: Code generation with Claude Code

**Main domains:** D3 Claude Code configuration & workflows, D5 Context management & reliability

A team uses Claude Code on a TypeScript web app. Follow a migration, a quick fix and a new teammate through memory files, plan mode, hooks and tests.

Open the lab at `index.html#s2` in the app.

![Code generation with Claude Code](assets/demo.png)

## Cases

| Case | Stations | Steps |
|---|---|---|
| Multi-file migration | Task arrives → CLAUDE.md & rules → Explore subagent → Plan mode → Edit files → Format hook → Run tests (blocked) → Fix from failures → Commit | 9 |
| One-line bug fix | Task arrives → CLAUDE.md & rules → Edit files → Run tests → Commit | 5 |
| New teammate | Task arrives → CLAUDE.md & rules (blocked) → CLAUDE.md & rules → Edit files → Commit | 5 |

## Concepts and where they live in the code

| Domain | Concept | Code | First seen |
|---|---|---|---|
| D3 | Plan mode vs direct execution | `session.sh` | Multi-file migration, step 1 |
| D3 | CLAUDE.md hierarchy | `CLAUDE.md` | Multi-file migration, step 2 |
| D3 | Skills | `.claude/skills/map-usages/SKILL.md` | Multi-file migration, step 3 |
| D3 | Plan mode | `session.sh` | Multi-file migration, step 4 |
| D3 | Path-scoped rules | `.claude/rules/testing.md` | Multi-file migration, step 5 |
| D3 | Hooks for deterministic steps | `.claude/settings.json` | Multi-file migration, step 6 |
| D3 | Iterative refinement | `.claude/settings.json` | Multi-file migration, step 7 |
| D3 | Direct execution | `session.sh` | One-line bug fix, step 1 |
| D3 | CLAUDE.md content | `CLAUDE.md` | One-line bug fix, step 2 |
| D3 | Permissions | `.claude/settings.json` | One-line bug fix, step 4 |
| D3 | User vs project memory | `~/.claude/CLAUDE.md` | New teammate, step 2 |
| D3 | Shared configuration | `CLAUDE.md` | New teammate, step 5 |
| D4 | Concrete feedback | `session.sh` | Multi-file migration, step 8 |
| D4 | Concrete examples | `session.sh` | One-line bug fix, step 3 |
| D5 | Context isolation | `.claude/skills/map-usages/SKILL.md` | Multi-file migration, step 3 |
| D5 | Managing long sessions | `session.sh` | Multi-file migration, step 9 |
| D5 | Loading context only when needed | `.claude/rules/testing.md` | New teammate, step 4 |

Exact line numbers for every step: [`code/STEP_MAP.md`](code/STEP_MAP.md).

## Exam traps

| Decision | Tempting answer | Architect's answer | Domain |
|---|---|---|---|
| Team coding standards | Put them in ~/.claude/CLAUDE.md | Project CLAUDE.md or .claude/rules, committed to git | D3 |
| Conventions for test files all over the repo | A CLAUDE.md in every test folder | One .claude/rules file with a paths glob | D3 |
| Architectural change across many files | Start editing directly | Plan mode: explore, propose, review, then execute | D3 |
| Small, clear bug fix | Plan mode for everything | Direct execution with a concrete example | D3 |
| Format code after every edit | An instruction in CLAUDE.md | PostToolUse hook in .claude/settings.json | D3 |
| Exploring a large codebase | Read every file in the main session | A forked Explore skill that returns a summary | D5 |
| Fixes that do not converge | "Still broken, try again" | Exact failing tests, expected vs actual, and constraints | D3 |

Practice questions with code for each answer: [`QUIZ.md`](QUIZ.md).

## Files

| File | Language | Lines |
|---|---|---|
| [`code/CLAUDE.md`](code/CLAUDE.md) | markdown | 12 |
| [`code/home/.claude/CLAUDE.md`](code/home/.claude/CLAUDE.md) | markdown | 7 |
| [`code/.claude/rules/testing.md`](code/.claude/rules/testing.md) | markdown | 9 |
| [`code/.claude/settings.json`](code/.claude/settings.json) | json | 19 |
| [`code/.claude/skills/map-usages/SKILL.md`](code/.claude/skills/map-usages/SKILL.md) | markdown | 12 |
| [`code/session.sh`](code/session.sh) | bash | 18 |
| `scenario.js` | the lab's data: map, cases, tagged code, traps, quiz | |
| `assets/` | 4 screenshots of the lab | |

## Run it

From the repository root, after `pip install -r requirements.txt` (see [SETUP.md](../../SETUP.md)):

```bash
python lab.py 2 --dry-run   # no API key needed: local mocks, nothing sent to Claude
python lab.py 2             # live, once ANTHROPIC_API_KEY is set
```

These files make the lab runnable. They are hand-written, not generated from `scenario.js`:

| File | What it is |
|---|---|
| `code/run.py` | Run Scenario 2, Claude Code configuration, on a small sample project. |
| `code/sample_repo/` | 7 sample files for the lab |

The code is a teaching implementation. What it calls besides Claude is a small local mock or sample; swap in your own. Check SDK and CLI details against the version you install.
