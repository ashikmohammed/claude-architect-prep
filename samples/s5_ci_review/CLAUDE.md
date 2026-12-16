# Notes for Claude, also read by the CI review
- Tests: `python3 -m unittest discover -s tests -t .`. Lint runs separately: don't review style.
- Money is integer cents everywhere. A float for money is a bug.
- Public API lives in `billing/api.py`. Changing a public function's signature or return
  shape needs a version bump in `billing/__init__.py` (`__version__`).
- SQL goes through parameterised queries (`?` placeholders). String-built SQL is a security bug.
