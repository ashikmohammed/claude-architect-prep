---
name: map-usages
description: Find every place a symbol is used and return a short table.
  Use before changes that touch many files.
argument-hint: [symbol]
context: fork
agent: Explore
allowed-tools: Read Grep Glob
---
Find all usages of $ARGUMENTS in src/.
Return a table of file, line and how it is used, at most 40 lines.
Do not propose changes.
