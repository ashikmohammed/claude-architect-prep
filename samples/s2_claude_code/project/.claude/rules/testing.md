---
paths:
  - "tests/**/*.py"
---
# Testing rules (load only when Claude works on test files)
- Use `unittest.TestCase`; no pytest-only features
- One behaviour per test, named `test_<does_x>_when_<y>`
- Cover the edge case that the change is about, with exact expected values
