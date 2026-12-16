# Shop library: project memory (committed, shared by the team)

## Commands
- `python3 -m unittest discover -s tests -t .` runs every test
- No third-party packages: standard library only

## Conventions
- Money is integer cents (`shop/money.py`). A float for money is a bug.
- Public functions have a one-line docstring saying what they return.
- Fix the code, not the tests, unless a test is wrong. Say so if it is.

## Layout
- `shop/` library code, one module per concern
- `tests/` unittest tests, one file per module (`test_<module>.py`)
