# Core concepts: scenario 4

Generated from `concepts/cards.js`. Numbers in brackets are task statements in the official exam guide.

## Choosing the right built-in tool (2.5)

Grep searches file contents, Glob matches file names, Read and Write handle whole files, and Edit changes a unique piece of text.

| Tempting | Architect |
|---|---|
| Read every file first, to understand the codebase. | Grep for the entry point, then follow the imports. |

**Rule of thumb:** Contents → Grep. Names → Glob. Edit fails → Read + Write.

- "Who calls X?" or "where is this error message?" → **Grep**.
- "All **/*.test.tsx files" → **Glob**.
- A one-line change with a unique anchor → **Edit**. Anchor not unique → **Read** the file, then **Write** it.
- Explore incrementally: Grep for the entry point, then Read and follow imports. Do not read everything up front.
- Re-exported under other names: find every exported alias, then Grep for each one.
- Bulk rename: Grep, Edit each, then Grep again to verify.

## MCP servers in developer tooling (2.4, 2.1, 2.2)

Share team servers through the project config, keep personal ones in user scope, and make MCP tools descriptive enough to be chosen.

| Tempting | Architect |
|---|---|
| Commit the token into .mcp.json so CI works. | "${GITHUB_TOKEN}" in .mcp.json, set per person. |

**Rule of thumb:** Shared → project scope. Secret → environment variable. Standard integration → existing server.

- **Project** .mcp.json (committed) for team servers; **user** ~/.claude.json for personal or experimental ones.
- Secrets through `${ENV_VAR}` expansion; each person sets their own variable.
- All configured servers are available at the same time.
- If the agent prefers Grep over a better MCP tool, improve the MCP tool’s name and description.
- Use existing community servers (Jira, GitHub) and build custom ones only for team-specific workflows.
- Resources (such as a database schema) prevent exploratory calls. Auth failures must not look like "no results".

```json
{"mcpServers": {"github": {
  "command": "github-mcp",
  "env": {"GITHUB_TOKEN": "${GITHUB_TOKEN}"}}}}
```

## Designing the productivity agent (1.1, 1.6, 2.3, 3.2)

A good dev-tools agent stops on stop_reason, breaks open-ended work into an adaptive plan, scopes tools per role, and packages repeated tasks as skills.

| Tempting | Architect |
|---|---|
| A 25-iteration cap as the stop condition. | stop_reason first, cap as a backstop. |

**Rule of thumb:** Open-ended task → explore, prioritise, adapt.

- Stop on `stop_reason`; keep a generous iteration cap only as a safety net.
- "Add comprehensive tests to legacy code": map the structure, find the high-impact areas, then follow a prioritised plan that adapts as you go.
- A docs-writer subagent does not need Bash: remove tools outside the role.
- Repeated boilerplate → a project skill with argument-hint and allowed-tools.

## Resume, fork or start fresh (1.7)

Sessions can be resumed, forked or restarted. Choose by how much of the old context is still true.

| Tempting | Architect |
|---|---|
| Resume and hope it notices the changes. | Resume and name the changed files, or start fresh with a summary. |

**Rule of thumb:** Mostly valid → resume. Mostly stale → fresh session with a summary. Comparing → fork.

- `claude --resume auth-audit` continues a named session.
- Files changed since? Tell the resumed session **which** files, for targeted re-analysis.
- Most old tool results stale after a big merge → a **new session** with a structured summary.
- Compare two approaches from one analysis → **fork_session** (independent branches).

## Staying accurate in long explorations (5.4)

After hours of exploration, answers drift towards "typical patterns". Persist findings and delegate the noisy parts.

| Tempting | Architect |
|---|---|
| Read everything into the main agent. | Delegate, summarise and write findings down. |

**Rule of thumb:** Generic answers after a long session = context degradation.

- **Scratchpad files** of key findings that the agent refers back to.
- **Subagents** for specific questions ("trace the refund flow"); keep only their summaries.
- **/compact** when verbose discovery output fills the context.
- **Manifests** of agent state for crash recovery.
