---
name: map-usages
description: Find every place a symbol is used and return a short table.
  Use before changes that touch many files.
argument-hint: [symbol]
context: fork
agent: Explore
allowed-tools: Read Grep Glob
---
<!-- Exam D3 and D5. A skill is the reusable prompt. context: fork above runs
     it in its own session (agent: Explore) and returns the short table, so a
     large search does not fill the main conversation. allowed-tools keeps
     it to Read, Grep, and Glob. -->
Find all usages of $ARGUMENTS in src/.
Return a table of file, line and how it is used, at most 40 lines.
Do not propose changes.
