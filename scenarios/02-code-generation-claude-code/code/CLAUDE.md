# Acme Web: project memory (committed, shared by the team)

## Commands
- `npm test` runs Vitest; `npm run lint` runs ESLint
- `npm run dev` starts the app on port 3000

## Conventions
- TypeScript strict mode; no `any`
- API handlers live in src/api/, one file per route
- Money is integer cents, never floats

See @docs/architecture.md for module boundaries.
