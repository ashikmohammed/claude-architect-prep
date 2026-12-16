---
paths:
  - "**/*.test.ts"
  - "**/__tests__/**"
---
<!-- Exam D3. One rules file, loaded only when the path matches. A CLAUDE.md
     in every test folder still misses tests that live somewhere else, and
     it loads those rules into sessions that are not editing tests (D5). -->
# Testing rules
- Use Vitest `describe` and `it`, never Jest globals
- One behaviour per test, named "does X when Y"
- Mock the network with msw, not fetch stubs
