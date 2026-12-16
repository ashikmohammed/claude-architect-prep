#!/usr/bin/env bash
# Scenario 5: run the CI review locally, exactly as the workflow does, on a demo PR.
#
#   bash run_local.sh small    # 2-file PR: one review pass
#   bash run_local.sh large    # 6-file PR: per-file passes, then one cross-file pass
#   bash run_local.sh rerun    # small PR reviewed twice: the second run posts nothing new
#
# Builds work/repo (main + a PR branch with planted problems and some harmless style
# changes), runs .github/review.sh, then .github/post_findings.py, whose exit code is the
# merge gate. Without GH_TOKEN/PR_NUMBER the findings are printed instead of posted.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
CASE="${1:-small}"
REPO="$HERE/work/repo"

rm -rf "$REPO" && mkdir -p "$REPO/billing" "$REPO/tests"
cp -R "$HERE/.github" "$HERE/CLAUDE.md" "$REPO/"
cd "$REPO"
git init -q -b main
g() { git -c user.email=dev@example.com -c user.name=dev "$@"; }

# ---------- main branch ----------
cat > billing/__init__.py <<'EOF'
__version__ = "1.4.0"
EOF
cat > billing/db.py <<'EOF'
import sqlite3


def connect(path=":memory:"):
    conn = sqlite3.connect(path)
    conn.execute("CREATE TABLE IF NOT EXISTS invoices (id TEXT, customer TEXT, total_cents INTEGER)")
    return conn


def invoices_for(conn, customer):
    rows = conn.execute("SELECT id, total_cents FROM invoices WHERE customer = ?", (customer,))
    return [{"id": r[0], "total_cents": r[1]} for r in rows]
EOF
cat > billing/invoice.py <<'EOF'
def line_total_cents(quantity, unit_price_cents):
    return quantity * unit_price_cents


def invoice_total_cents(lines, tax_rate_bp):
    """tax_rate_bp: tax in basis points (825 = 8.25%)."""
    subtotal = sum(line_total_cents(q, p) for q, p in lines)
    tax = (subtotal * tax_rate_bp + 5000) // 10000
    return subtotal + tax
EOF
cat > billing/api.py <<'EOF'
"""Public API of the billing package."""
from billing.db import invoices_for
from billing.invoice import invoice_total_cents


def quote(lines, tax_rate_bp=0):
    """Total in cents for (quantity, unit_price_cents) lines."""
    return invoice_total_cents(lines, tax_rate_bp)


def customer_balance(conn, customer):
    """Sum of a customer's invoice totals, in cents."""
    return sum(i["total_cents"] for i in invoices_for(conn, customer))
EOF
cat > billing/reports.py <<'EOF'
from billing.api import customer_balance


def balance_line(conn, customer):
    cents = customer_balance(conn, customer)
    return f"{customer}: {cents // 100}.{cents % 100:02d}"
EOF
cat > tests/__init__.py <<'EOF'
EOF
cat > tests/test_invoice.py <<'EOF'
import unittest

from billing.invoice import invoice_total_cents


class InvoiceTest(unittest.TestCase):
    def test_adds_rounded_tax_when_rate_is_given(self):
        self.assertEqual(invoice_total_cents([(2, 1999)], 825), 4328)
EOF
g add -A && g commit -qm "billing 1.4.0"

# ---------- PR branch ----------
git checkout -q -b pr
# billing/invoice.py: float money (bug) plus a harmless rename (style, must not be reported)
cat > billing/invoice.py <<'EOF'
def line_total_cents(qty, unit_price):
    """unit_price may now be given in dollars, e.g. "19.99"."""
    return int(qty * float(unit_price) * 100)


def invoice_total_cents(lines, tax_rate_bp):
    """tax_rate_bp: tax in basis points (825 = 8.25%)."""
    subtotal = sum(line_total_cents(q, p) for q, p in lines)
    tax = (subtotal * tax_rate_bp + 5000) // 10000
    return subtotal + tax
EOF
# billing/db.py: string-built SQL (security)
cat > billing/db.py <<'EOF'
import sqlite3


def connect(path=":memory:"):
    conn = sqlite3.connect(path)
    conn.execute("CREATE TABLE IF NOT EXISTS invoices (id TEXT, customer TEXT, total_cents INTEGER)")
    return conn


def invoices_for(conn, customer, since=None):
    sql = f"SELECT id, total_cents FROM invoices WHERE customer = '{customer}'"
    if since:
        sql += f" AND id >= '{since}'"
    rows = conn.execute(sql)
    return [{"id": r[0], "total_cents": r[1]} for r in rows]
EOF

if [ "$CASE" = "large" ]; then
  # billing/api.py: public return shape changes from int to dict, no version bump
  cat > billing/api.py <<'EOF'
"""Public API of the billing package."""
from billing.db import invoices_for
from billing.invoice import invoice_total_cents


def quote(lines, tax_rate_bp=0):
    """Total in cents for (quantity, unit_price_cents) lines."""
    return invoice_total_cents(lines, tax_rate_bp)


def customer_balance(conn, customer, since=None):
    """Balance summary: {"cents": total, "invoices": count}."""
    invoices = invoices_for(conn, customer, since)
    return {"cents": sum(i["total_cents"] for i in invoices), "invoices": len(invoices)}
EOF
  # reports.py is NOT updated: it still treats the balance as an int (cross-file bug)
  echo "" >> billing/reports.py
  cat > billing/export.py <<'EOF'
import csv
import io


def to_csv(rows):
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=["id", "total_cents"])
    writer.writeheader()
    writer.writerows(rows)
    return out.getvalue()
EOF
  cat > tests/test_export.py <<'EOF'
import unittest

from billing.export import to_csv


class ExportTest(unittest.TestCase):
    def test_writes_header_when_rows_are_empty(self):
        self.assertEqual(to_csv([]).strip(), "id,total_cents")
EOF
  printf '# Billing\n\nSee billing/api.py for the public API.\n' > README.md
fi
g add -A && g commit -qm "PR: billing changes"
echo "demo PR: $(git diff --name-only main...pr | tr '\n' ' ')"

bash .github/review.sh main
echo; echo "--- post findings and gate (same script as CI) ---"
set +e
python3 .github/post_findings.py reviews/*.json; GATE=$?
if [ "$CASE" = "rerun" ]; then
  echo; echo "--- second review of the same PR: prior.json holds what was posted ---"
  bash .github/review.sh main
  python3 .github/post_findings.py reviews/*.json; GATE=$?
fi
echo; echo "merge gate exit code: $GATE ($([ $GATE -eq 0 ] && echo pass || echo blocked))"
