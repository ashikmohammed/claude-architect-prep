"""Post review findings on the PR and gate the merge.

  python .github/post_findings.py review.json [more.json ...]

Reads structured_output from `claude -p --output-format json --json-schema` (never
parses prose). Skips findings already posted (prior.json). Posts with `gh pr comment`
when running on a PR with GH_TOKEN set; otherwise prints. Exits 1 if any new or
previously posted finding is high severity, so the check blocks the merge.
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

MARK = "<!-- claude-review -->"


def load_findings(paths):
    findings = []
    for p in paths:
        run = json.loads(Path(p).read_text())
        if run.get("is_error") or not isinstance(run.get("structured_output"), dict):
            sys.exit(f"{p}: review run failed ({run.get('subtype')}); failing the check")
        findings += run["structured_output"]["findings"]
    return findings


def key(f):
    return f"{f['file']}:{f['line']}:{f['category']}"


def main(paths):
    prior_path = Path("prior.json")
    prior = json.loads(prior_path.read_text()) if prior_path.exists() else []
    posted = {key(f) for f in prior if isinstance(f, dict)}
    findings = {}  # one per file:line:category, even if two passes report it
    for f in load_findings(paths):
        findings.setdefault(key(f), f)
    findings = list(findings.values())
    new = [f for f in findings if key(f) not in posted]

    on_pr = shutil.which("gh") and os.environ.get("GH_TOKEN") and os.environ.get("PR_NUMBER")
    for f in new:
        body = f"{MARK}\n**{f['severity']} {f['category']}** `{f['file']}:{f['line']}`\n\n{f['explanation']}"
        if on_pr:
            subprocess.run(["gh", "pr", "comment", os.environ["PR_NUMBER"], "--body", body], check=True)
        else:
            print(f"[{f['severity']:6}] {f['category']:15} {f['file']}:{f['line']}  {f['explanation']}")

    prior_path.write_text(json.dumps([f for f in prior if isinstance(f, dict)] + new, indent=2))
    high = [f for f in findings if f["severity"] == "high"]
    print(f"\n{len(findings)} findings ({len(new)} new, {len(findings) - len(new)} already posted); "
          f"{len(high)} high -> {'BLOCK merge' if high else 'pass'}")
    # A high finding blocks the merge on every run until the code is fixed, posted or not.
    return 1 if high else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or ["review.json"]))
