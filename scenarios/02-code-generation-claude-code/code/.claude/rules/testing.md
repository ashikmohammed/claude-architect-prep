---
paths:
  - "**/*.test.ts"
  - "**/__tests__/**"
---
# Testing rules
- Use Vitest `describe` and `it`, never Jest globals
- One behaviour per test, named "does X when Y"
- Mock the network with msw, not fetch stubs
