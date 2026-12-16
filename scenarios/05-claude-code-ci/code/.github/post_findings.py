"""Post the review and fail the check on a high finding. Exam D3 and D4.

review.json is the stdout of claude -p --output-format json --json-schema.
The validated object is structured_output. Parsing the prose with a regex
is the trap: the wording changes and the gate silently stops working.

exit 1 when any finding is high, so the merge check fails. Medium findings
are comments only. The reviewer that produced this file is a fresh session,
not the session that wrote the pull request (D4).
"""
import json
import shutil
import subprocess
import sys

result = json.load(open(sys.argv[1]))
# With --json-schema, the validated object is in structured_output
findings = result["structured_output"]["findings"]

for f in findings:
    body = f"{f['file']}:{f['line']} {f['severity']} {f['category']}: {f['explanation']}"
    if shutil.which("gh"):
        subprocess.run(["gh", "pr", "comment", "--body", body], check=True)
    else:
        print(body)

high = [f for f in findings if f["severity"] == "high"]
sys.exit(1 if high else 0)  # a high finding fails the check
