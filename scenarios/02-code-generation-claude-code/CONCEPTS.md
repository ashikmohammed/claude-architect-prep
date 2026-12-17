# Core concepts: scenario 2

Generated from `concepts/cards.js`. Numbers in brackets are task statements in the official exam guide.

## The CLAUDE.md hierarchy (3.1)

Instructions load from several levels; where you put a rule decides who gets it.

| Tempting | Architect |
|---|---|
| Send the new teammate a copy of your personal file. | Move team rules into the committed project CLAUDE.md. |

**Rule of thumb:** Team rules missing for one person? They are in a user-level file.

- **User** (~/.claude/CLAUDE.md): only you, never shared through git.
- **Project** (./CLAUDE.md or .claude/CLAUDE.md): the whole team, committed.
- **Directory** (a CLAUDE.md in a subfolder): rules that apply only inside that folder.
- **@import** keeps files modular: each package imports only the standards it needs.
- Split a huge CLAUDE.md into topic files in **.claude/rules/**.
- **/memory** shows which memory files are loaded, which is how you diagnose "works on my machine".
- **Pick the mechanism by the kind of requirement** (guide v1.2): a **preference** goes in CLAUDE.md; a **prohibition** goes in a settings permission rule (deny); an **action that must run every time** goes in a hook. Permission rules and hooks are enforced configuration; CLAUDE.md is guidance.
- Deny rules are checked before allow rules, so a personal allow cannot override a team deny.

## Slash commands and skills (3.2)

CLAUDE.md is always loaded; commands and skills are invoked on demand for specific tasks.

| Tempting | Architect |
|---|---|
| Put the long, occasional workflow in CLAUDE.md. | Make it a skill, with context: fork if its output is verbose. |

**Rule of thumb:** Always applies → CLAUDE.md. Sometimes needed → skill. Noisy → context: fork.

- **.claude/commands/** or **.claude/skills/** in the repo: shared with the team. **~/.claude/…**: personal.
- Skill frontmatter: **context: fork** runs it in an isolated sub-agent context, so verbose output stays out of the main conversation.
- **allowed-tools** restricts which tools the skill can use (for example no Bash for a file generator).
- **argument-hint** shows the argument a skill expects, so developers supply it.
- For a personal variant of a team skill, create it in ~/.claude/skills/ under a **different name**.

```yaml
---
name: analyze-deps
description: Map dependency usage across packages
context: fork
allowed-tools: Read, Grep, Glob
argument-hint: "[package]"
---
```

## Path-scoped rules (3.3)

A .claude/rules/ file with a paths glob loads only when Claude edits matching files, wherever they live.

| Tempting | Architect |
|---|---|
| A CLAUDE.md copied into every folder that has tests. | One rules file with paths: ["**/*.test.tsx"]. |

**Rule of thumb:** Same convention, files in many places → glob rule.

- `paths: ["terraform/**/*"]` for infrastructure; `["**/*.test.tsx"]` for tests spread across the codebase.
- Better than a directory CLAUDE.md when the files are scattered across many folders.
- Less irrelevant context and fewer tokens than putting everything in the root file.

```yaml
---
paths: ["**/migrations/**/*"]
---
Migrations must be reversible and include a down step.
```

## Plan mode or direct execution (3.4)

Plan mode explores and designs before any edits. Use it when the change is large, architectural, or has several valid approaches.

| Tempting | Architect |
|---|---|
| Start editing and let the design emerge. | Plan mode first, because the complexity is already known. |

**Rule of thumb:** If the task statement already says "many files" or "architecture", choose plan mode.

- **Plan mode:** monolith to services, a migration touching 45+ files, choosing between designs with different infrastructure.
- **Direct:** a one-function bug with a clear stack trace, a single validation check.
- Common pattern: plan the migration, then execute the plan directly.
- The **Explore** subagent keeps verbose discovery out of the main context and returns a summary.

## Iterating towards the right result (3.5, 4.2)

When prose instructions give inconsistent results, show concrete examples or tests instead of writing more prose.

| Tempting | Architect |
|---|---|
| A longer, more detailed description. | Two or three concrete examples, or a failing test. |

**Rule of thumb:** Inconsistent output → examples. Unknown domain → interview first.

- 2–3 **input/output examples** pin down a transformation.
- **Test-first:** write tests for behaviour and edge cases, then iterate by sharing the failures.
- The **interview pattern:** have Claude ask you questions (for example about cache invalidation or failure modes) before building in an unfamiliar domain.
- **Interacting** problems: describe them all in one message. **Independent** ones: fix them one at a time.
- Specific edge-case tests (a null email, say) fix edge-case bugs; "handle nulls properly" does not.

## settings.json: permissions and hooks

.claude/settings.json holds the team’s permissions and hooks: commands Claude Code runs itself, every time, at set moments.

| Tempting | Architect |
|---|---|
| "Always run Prettier" in CLAUDE.md. | A PostToolUse hook in .claude/settings.json. |

**Rule of thumb:** "Must happen every time" in Claude Code → a hook, not an instruction.

- A **PostToolUse** hook on Edit|Write can run Prettier on every file Claude changes, so formatting no longer depends on remembering an instruction.
- Command hooks receive JSON on stdin (for example `tool_input.file_path`).
- **permissions** allow or deny tools and commands for everyone who uses the repo.
- Committed in the repo like CLAUDE.md, so the whole team gets the same behaviour.

```json
{"hooks": {"PostToolUse": [{"matcher": "Edit|Write",
  "hooks": [{"type": "command",
    "command": "jq -r .tool_input.file_path | xargs npx prettier --write"}]}]}}
```

## Sliding windows and tool definitions (5.1)

Context holds more than the conversation: tool definitions use it on every request, and a sliding window keeps history bounded only if key facts live outside it.

| Tempting | Architect |
|---|---|
| Make the window bigger, or keep every MCP server connected. | A bounded window plus pinned facts, and only the tools the task needs. |

**Rule of thumb:** Context = system prompt + tool definitions + history + results. Trim all four.

- A **sliding window** keeps the last N turns (or retrieved results) verbatim and drops older ones, so context stays bounded.
- Facts that must survive (ids, amounts, decisions) go in a pinned block outside the window, sent every request.
- **Tool definitions** (names, descriptions, schemas) take up context. Many connected MCP servers leave less room for the work; disable the ones a task doesn’t need, for example in `/mcp`.

## Context in long Claude Code sessions (5.4)

Long sessions fill up with stale output and lose earlier decisions; compact the context and keep notes in files.

| Tempting | Architect |
|---|---|
| Raise max_tokens, or ask Claude to remember. | /compact, plus a decisions file. |

**Rule of thumb:** max_tokens limits the reply length; it never adds memory.

- **/compact** condenses the conversation when old output is crowding it.
- Record key decisions and findings in a **scratchpad** notes file, and refer back to it.
- Delegate verbose discovery to subagents and keep their summaries.
