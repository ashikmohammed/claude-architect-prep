"""Run Scenario 2, Claude Code configuration, on a small sample project.

    python run.py                # live if ANTHROPIC_API_KEY is set, else a dry run
    python run.py --dry-run      # no Claude: check the config, set up the project, show the bug

This lab has no business backend to mock. What it needs is a project to work
in, so sample_repo/ is a tiny TypeScript app with the paginate() bug from
case B. The run copies it to a temporary folder, adds this lab's CLAUDE.md
and .claude/ (settings, rules, skill), makes it a git repo and runs npm install.

The live run then sends case B's prompt with `claude -p` and runs npm test.
home/.claude/CLAUDE.md is the personal memory file from the lab: it is shown,
never copied into your real ~/.claude. Needs Node 22.18+ and the claude CLI.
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

CASE_B = ("paginate() in src/api/list.ts drops the last item when total % pageSize == 0. "
          "For total=20, pageSize=10 expect 2 full pages. Fix it and add that case as a test.")
NPM = shutil.which("npm") or "npm"


def frontmatter(path):
    """The key: value lines between the --- markers at the top of a Markdown file."""
    lines = path.read_text().split("---")[1].strip().splitlines()
    out, key = {}, None
    for line in lines:
        if line.startswith((" ", "\t")) and key:
            out[key] += " " + line.strip()
        elif ":" in line:
            key, value = line.split(":", 1)
            out[key.strip()] = value.strip()
    return out


def check_config():
    heading("Claude Code configuration in this lab")
    settings = json.loads((HERE / ".claude/settings.json").read_text())
    note(f"settings.json allow: {settings['permissions']['allow']}")
    note(f"settings.json deny:  {settings['permissions']['deny']}")
    hook = settings["hooks"]["PostToolUse"][0]
    note(f"PostToolUse hook on {hook['matcher']}: {hook['hooks'][0]['command']}")
    rule = frontmatter(HERE / ".claude/rules/testing.md")
    note("rule testing.md loads for paths: " + ", ".join(p.strip(' -') for p in rule['paths'].split(' - ') if p.strip(' -')))
    skill = frontmatter(HERE / ".claude/skills/map-usages/SKILL.md")
    note(f"skill /{skill['name']}: context={skill['context']}, agent={skill['agent']}, "
         f"allowed-tools={skill['allowed-tools']}")
    assert skill["context"] == "fork", "map-usages should run in a forked context"


def make_workspace():
    work = Path(tempfile.mkdtemp(prefix="s2-lab-"))
    shutil.copytree(HERE / "sample_repo", work, dirs_exist_ok=True)
    shutil.copy(HERE / "CLAUDE.md", work)
    shutil.copytree(HERE / ".claude", work / ".claude")
    subprocess.run(["git", "init", "-q"], cwd=work, check=True)
    subprocess.run(["git", "add", "-A"], cwd=work, check=True)
    subprocess.run(["git", "-c", "user.name=lab", "-c", "user.email=lab@example.com",
                    "commit", "-qm", "sample project"], cwd=work, check=True)
    heading("Sample project")
    note(f"working copy: {work}")
    if shutil.which("npm") is None:
        note("npm not found: install Node.js 22.18+ to run the tests")
        return work, False
    ok = subprocess.run([NPM, "install", "--silent", "--no-audit", "--no-fund"], cwd=work).returncode == 0
    note("npm install: " + ("done" if ok else "failed (no network?), skipping tests"))
    return work, ok


def npm_test(work):
    r = subprocess.run([NPM, "test", "--silent"], cwd=work, capture_output=True, text=True)
    summary = [l.strip() for l in r.stdout.splitlines() if "Tests" in l or "FAIL" in l]
    note("npm test: " + ("; ".join(summary) or f"exit {r.returncode}"))


def show_bug(work):
    code = ("import {paginate} from './src/api/list.ts';"
            "const p = paginate(Array.from({length: 20}, (_, i) => i), 10);"
            "console.log(JSON.stringify(p.map(x => x.length)));")
    r = subprocess.run(["node", "--input-type=module", "-e", code], cwd=work, capture_output=True, text=True)
    if r.returncode == 0:
        note(f"paginate(20 items, 10) page sizes: {r.stdout.strip()}  (expected [10,10])")
    else:
        note("could not run the .ts file directly (needs Node 22.18+)")


def main():
    p = add_common_args(argparse.ArgumentParser(description=__doc__.splitlines()[0]))
    args = p.parse_args()
    live = live_requested(args)
    explain_mode(live, needs_cli=live)
    check_config()
    work, installed = make_workspace()
    if installed:
        npm_test(work)
    show_bug(work)
    heading('Case B: "Small, clear fix: no plan mode"')
    note(f"> {CASE_B}")
    if not live:
        note("(dry run: not sent. With a key set, run.py sends it with claude -p in the working copy)")
        return
    subprocess.run(["claude", "-p", CASE_B, "--permission-mode", "acceptEdits",
                    "--allowedTools", "Read", "Grep", "Glob", "Edit", "Write", "Bash(npm test *)",
                    "--max-turns", "20"], cwd=work, stdin=subprocess.DEVNULL)
    heading("After Claude's fix")
    if installed:
        npm_test(work)
    show_bug(work)
    note(subprocess.run(["git", "diff", "--stat"], cwd=work, capture_output=True, text=True).stdout.strip())


if __name__ == "__main__":
    main()
