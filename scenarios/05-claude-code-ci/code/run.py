"""Run Scenario 5, Claude Code in CI, on a sample pull request without GitHub.

    python run.py                # live if ANTHROPIC_API_KEY is set, else a dry run
    python run.py --dry-run      # no Claude: check a sample review, then post and gate it

What stands in for GitHub:
  sample/pr.diff      the diff of PR #418 "Add refund endpoint" (the workflow's pr.diff)
  sample/prior.json   findings already posted on the PR (none yet)
  sample/review.json  a review in the shape `claude -p --output-format json --json-schema` returns
  sample/bin/gh       a fake gh CLI that prints comments instead of posting them

The live run makes a temporary git repo with CLAUDE.md, .github/ and the
sample diff, runs the same `claude -p` command as .github/workflows/claude-review.yml,
then runs post_findings.py on the result with the fake gh. It needs the claude CLI.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from labkit import add_common_args, explain_mode, heading, live_requested, note

SCHEMA = json.loads((HERE / ".github/review-schema.json").read_text())


def schema_problems(output):
    """Check a review against review-schema.json (just the keywords it uses)."""
    item = SCHEMA["properties"]["findings"]["items"]
    data = output.get("structured_output")
    if not isinstance(data, dict) or not isinstance(data.get("findings"), list):
        return ["no structured_output.findings list"]
    problems = []
    for i, f in enumerate(data["findings"]):
        for key in item["required"]:
            if key not in f:
                problems.append(f"finding {i}: missing {key}")
        for key, rule in item["properties"].items():
            if "enum" in rule and key in f and f[key] not in rule["enum"]:
                problems.append(f"finding {i}: {key}={f[key]!r} not in {rule['enum']}")
    return problems


def post_and_gate(review_path):
    """Run post_findings.py the way the workflow does, with the fake gh first on PATH."""
    env = dict(os.environ, PATH=f"{HERE / 'sample/bin'}{os.pathsep}{os.environ['PATH']}")
    code = subprocess.run([sys.executable, str(HERE / ".github/post_findings.py"), str(review_path)],
                          env=env).returncode
    note(f"post_findings.py exit code {code}: the check {'FAILS (a high finding blocks the merge)' if code else 'passes'}")


def dry_run():
    heading("Case \"Small PR\": the review Claude returned (sample/review.json)")
    review = json.loads((HERE / "sample/review.json").read_text())
    for f in review["structured_output"]["findings"]:
        note(f"{f['file']}:{f['line']} {f['severity']} {f['category']}: {f['explanation']}")
    problems = schema_problems(review)
    note("schema check: " + ("matches review-schema.json" if not problems else "; ".join(problems)))

    heading("A finding the schema would reject")
    noisy = {"structured_output": {"findings": [{"file": "src/api/refund.ts", "line": 3,
             "severity": "low", "category": "style", "explanation": "consider renaming x"}]}}
    for p in schema_problems(noisy):
        note(p)

    heading("Post the findings and gate the merge")
    post_and_gate(HERE / "sample/review.json")


def live_run():
    work = Path(tempfile.mkdtemp(prefix="s5-lab-"))
    shutil.copytree(HERE / ".github", work / ".github")
    shutil.copy(HERE / "CLAUDE.md", work)
    shutil.copy(HERE / "sample/pr.diff", work)
    shutil.copy(HERE / "sample/prior.json", work)
    subprocess.run(["git", "init", "-q"], cwd=work, check=True)
    note(f"working copy: {work}")
    heading("claude -p review (same flags as the workflow)")
    with open(work / "review.json", "w") as out:
        done = subprocess.run(["claude", "-p", (work / ".github/review-prompt.md").read_text(),
                        "--output-format", "json",
                        "--json-schema", (work / ".github/review-schema.json").read_text(),
                        "--allowedTools", "Read", "Grep", "Glob", "Bash(git diff *)",
                        "--max-turns", "20"], cwd=work, stdout=out, stdin=subprocess.DEVNULL)
    if done.returncode:
        sys.exit(f"claude -p failed (exit {done.returncode}); its output is in {work / 'review.json'}")
    review = json.loads((work / "review.json").read_text())
    problems = schema_problems(review)
    note("schema check: " + ("ok" if not problems else "; ".join(problems)))
    heading("Post the findings and gate the merge")
    post_and_gate(work / "review.json")


def main():
    p = add_common_args(argparse.ArgumentParser(description=__doc__.splitlines()[0]))
    args = p.parse_args()
    live = live_requested(args)
    explain_mode(live, needs_cli=live)
    live_run() if live else dry_run()


if __name__ == "__main__":
    main()
