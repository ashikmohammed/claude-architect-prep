#!/usr/bin/env bash
# Offline checks for every sample: no model calls, no credentials, a few seconds.
set -euo pipefail
cd "$(dirname "$0")"
PY="${PYTHON:-$(cd .. && pwd)/.venv/bin/python}"
(cd s1_support_agent && "$PY" test_offline.py)
(cd s2_claude_code/project && "$PY" -m unittest discover -s tests -t . 2>&1 | tail -1 | sed 's/^/s2 project tests: /')
(cd s3_research && "$PY" -c "import coordinator as c; t=c.Trace(); o=c.build_options(t); assert set(o.agents)=={'doc_analyst','data_analyst'}; print('s3 options build: ok')")
(cd s4_dev_productivity && "$PY" check_mcp.py 2>/dev/null | tail -1)
(cd s5_ci_review && "$PY" -c "import json; json.load(open('.github/review-schema.json')); print('s5 review schema: ok')")
(cd s6_extraction && "$PY" test_offline.py && "$PY" batch.py --dry-run | tail -1)
bash -n s2_claude_code/run.sh s4_dev_productivity/run.sh s5_ci_review/run_local.sh s5_ci_review/.github/review.sh && echo "shell scripts: syntax ok"
