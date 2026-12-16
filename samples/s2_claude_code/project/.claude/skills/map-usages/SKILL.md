---
name: map-usages
description: Find every place a symbol is defined or used and return a short table.
  Use before a change that may touch several files.
argument-hint: [symbol]
context: fork
agent: Explore
allowed-tools: Read Grep Glob
---
Find every definition and use of $ARGUMENTS in shop/ and tests/.
Return a table of file, line and how it is used, at most 30 rows.
Do not propose changes.
