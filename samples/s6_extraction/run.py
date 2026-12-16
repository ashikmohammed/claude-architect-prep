"""Extract every invoice in docs/, validate, retry once with feedback, and route.

  python run.py                 # all of docs/*.txt
  python run.py docs/INV-2201.txt
Writes out/results.jsonl: one record per document, with its route and reasons.
"""
import json
import sys
from pathlib import Path

from extract import backend
from validate import process, route

HERE = Path(__file__).parent


def main(paths):
    out = HERE / "out"
    out.mkdir(exist_ok=True)
    print(f"backend: {backend()}")
    records = []
    for p in paths:
        print(f"\n{p.name}")
        inv, errors, attempts = process(p.read_text())
        dest, why = route(inv, errors)
        print(f"   {inv.vendor} | {inv.invoice_number} | {inv.issue_date} | PO {inv.po_number} | "
              f"{inv.category.value} | total {inv.total:.2f}")
        if inv.notes:
            print(f"   notes: {inv.notes}")
        print(f"   -> {dest} after {attempts} attempt(s): {why}")
        records.append({"doc": p.name, "route": dest, "reason": why, "attempts": attempts,
                        "errors": errors, "invoice": inv.model_dump(mode="json")})
    (out / "results.jsonl").write_text("".join(json.dumps(r) + "\n" for r in records))
    print(f"\n{sum(r['route'] == 'auto_store' for r in records)} auto-stored, "
          f"{sum(r['route'] == 'human_review' for r in records)} to human review -> out/results.jsonl")


if __name__ == "__main__":
    args = [Path(a) for a in sys.argv[1:]] or sorted((HERE / "docs").glob("*.txt"))
    main(args)
