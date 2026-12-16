<!-- Exam D3. Team standards live in this file, committed with the repo.
     ~/.claude/CLAUDE.md is one person and one machine; a new teammate never
     loads it. Rules that apply only to some paths go in .claude/rules with
     a paths glob, not a CLAUDE.md in every folder. Formatting after each
     edit is a PostToolUse hook in settings.json, not a sentence here. -->

# Acme Web: project memory (committed, shared by the team)

## Commands
- `npm test` runs Vitest; `npm run lint` runs ESLint
- `npm run dev` starts the app on port 3000

## Conventions
- TypeScript strict mode; no `any`
- API handlers live in src/api/, one file per route
- Money is integer cents, never floats

See @docs/architecture.md for module boundaries.
