"""PostToolUse hook: after every Edit or Write of a .py file, compile it and run the tests.

Claude Code sends the tool call as JSON on stdin. Exit code 2 sends stderr back to
Claude as feedback, so a failing edit is seen and fixed in the same session.
"""
import json
import os
import py_compile
import subprocess
import sys

event = json.load(sys.stdin)
path = event.get("tool_input", {}).get("file_path", "")
if not path.endswith(".py"):
    sys.exit(0)

try:
    py_compile.compile(path, doraise=True)
except py_compile.PyCompileError as e:
    print(f"Syntax error in {path}:\n{e.msg}", file=sys.stderr)
    sys.exit(2)

root = os.environ.get("CLAUDE_PROJECT_DIR", ".")
run = subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "tests", "-t", "."],
                     cwd=root, capture_output=True, text=True, timeout=120)
with open(os.path.join(root, ".claude", "hook-runs.log"), "a") as log:
    log.write(f"{os.path.relpath(path, root)}: tests {'pass' if run.returncode == 0 else 'FAIL'}\n")
if run.returncode != 0:
    print("Tests fail after this edit:\n" + run.stderr[-3000:], file=sys.stderr)
    sys.exit(2)
print("tests pass")
