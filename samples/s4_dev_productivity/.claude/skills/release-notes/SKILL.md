---
name: release-notes
description: Draft release notes from merged changes and tickets since a git tag.
  Use when asked for release notes or a changelog.
argument-hint: [since-tag]
context: fork
agent: general-purpose
allowed-tools: Bash(git log *) Read mcp__tickets__get_ticket mcp__tickets__search_tickets ReadMcpResourceTool
---
Draft release notes for changes since $ARGUMENTS.
1. Run `git log $ARGUMENTS..HEAD --oneline`.
2. For each ticket ID in the log (PAY-, WEB-, SRCH-, OPS-), call get_ticket.
3. Group changes by component, using the tickets://components resource for owners.
Return only the notes in Markdown, at most 30 lines: a heading per component,
one line per change with its ticket ID, and nothing about tickets not in the log.
