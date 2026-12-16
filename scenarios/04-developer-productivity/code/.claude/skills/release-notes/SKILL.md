---
name: release-notes
description: Draft release notes from merged PRs and tickets since a
  git tag. Use when asked for release notes or a changelog.
argument-hint: [since-tag]
context: fork
agent: general-purpose
allowed-tools: Bash(git log *) Read mcp__tickets__search_tickets
---
<!-- Exam D3 and D5. A weekly multi-step job is a skill, not the same long
     prompt pasted again. context: fork above keeps the git log and ticket
     lookups out of the main session and returns only the notes. -->
Draft release notes for changes since $ARGUMENTS.
1. Run `git log $ARGUMENTS..HEAD --merges --oneline`.
2. Look up each ticket ID in the log with search_tickets.
3. Group changes by component (see the tickets://components resource).
Return only the notes, at most 40 lines.
