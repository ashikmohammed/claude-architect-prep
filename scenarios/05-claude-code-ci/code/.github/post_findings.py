import json
import subprocess
import sys

result = json.load(open(sys.argv[1]))
# With --json-schema, the validated object is in structured_output
findings = result["structured_output"]["findings"]

for f in findings:
    body = f"{f['file']}:{f['line']} {f['severity']} {f['category']}: {f['explanation']}"
    subprocess.run(["gh", "pr", "comment", "--body", body], check=True)

high = [f for f in findings if f["severity"] == "high"]
sys.exit(1 if high else 0)  # a high finding fails the check
