"""Run Scenario 6, structured data extraction, on local sample invoices.

    python run.py                 # live if ANTHROPIC_API_KEY is set, else a dry run
    python run.py --dry-run       # no API calls: Claude's extractions are scripted
    python run.py --live --batch  # also submit invoices/ as a Message Batch and wait for it

invoices/ holds three sample documents: a clean invoice (case 1), a scan with a
smudged handwritten amount (case 2) and one whose tax is unreadable. store.py
is the mock invoice store batch.py reads from and saves to (out/).

The dry run replaces the API client with a scripted one. Everything else is
real: the Pydantic schema, the checks in validate.py, the retry with specific
feedback, routing, the batch request building and the per-type audit sample.
"""
import argparse
import json
import os
import random
import shutil
import sys
import time
from pathlib import Path
from types import SimpleNamespace

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from labkit import add_common_args, explain_mode, heading, live_requested, note

os.chdir(HERE)  # batch.py opens invoice_schema.json relative to here
import audit
import extract
import store
import validate
from schema import Invoice


def inv(vendor, number, date, po, items, subtotal, tax, total, page=1, low=()):
    return Invoice(vendor=vendor, invoice_number=number, issue_date=date, po_number=po,
                   category="goods", line_items=[dict(description=d, quantity=q, unit_price=u, amount=a)
                                                 for d, q, u, a in items],
                   subtotal=subtotal, tax=tax, total=total, stated_total_page=page,
                   low_confidence_fields=list(low))


CLEAN = inv("Nordic Paper AB", "8841", "2026-12-01", "PO-55120",
            [("A4 copy paper, 80 g (box)", 100, 8.40, 840.00), ("A3 copy paper, 80 g (box)", 25, 16.00, 400.00)],
            1240.00, 310.00, 1550.00)
CATERING = [("Lunch buffet, 20 people", 1, 200.0, 200.0), ("Coffee and tea service", 1, 150.0, 150.0)]
SMUDGED_FIRST = inv("Greenleaf Catering", "2291", "2026-12-03", None,
                    CATERING + [("Room hire, half day", 1, 120.0, 60.0)], 470.0, 0.0, 470.0)
SMUDGED_FIXED = inv("Greenleaf Catering", "2291", "2026-12-03", None,
                    CATERING + [("Room hire, half day", 1, 120.0, 120.0)], 470.0, 0.0, 470.0)
UNREADABLE_TAX = inv("Bright Spark Electrical Ltd", "7730", "2026-12-05", "PO-55407",
                     [("Rewire meeting room", 1, 900.0, 900.0), ("LED panels", 12, 45.0, 540.0)],
                     1440.0, 258.0, 1728.0, page=2, low=["tax"])

# What Claude returns for each document, in order (a retry gets the next reply).
SCRIPT = {"invoice_8841": [CLEAN], "scan_2291": [SMUDGED_FIRST, SMUDGED_FIXED],
          "scan_7730": [UNREADABLE_TAX] * 3}


class ScriptedExtractions:
    """Stands in for client.messages (parse) and client.messages.batches."""

    def __init__(self):
        self.replies = {k: list(v) for k, v in SCRIPT.items()}
        self.parse_calls = []
        self.batches = SimpleNamespace(create=self._create, results=self._results)
        self.submitted = []

    def _doc_id(self, text):
        return next(d.id for d in store.tonights_docs if d.text in text)

    def parse(self, **params):
        self.parse_calls.append(params)
        reply = self.replies[self._doc_id(params["messages"][-1]["content"])].pop(0)
        return SimpleNamespace(parsed_output=reply)

    def _create(self, requests):
        self.submitted = requests
        return SimpleNamespace(id="msgbatch_lab_0001", processing_status="in_progress")

    def _results(self, batch_id):
        results = []
        for r in self.submitted:
            if r["custom_id"] == "scan_7730":  # one request expires overnight
                results.append(SimpleNamespace(custom_id=r["custom_id"], result=SimpleNamespace(type="expired")))
                continue
            text = SCRIPT[r["custom_id"]][-1].model_dump_json()
            msg = SimpleNamespace(content=[SimpleNamespace(type="text", text=text)])
            results.append(SimpleNamespace(custom_id=r["custom_id"],
                                           result=SimpleNamespace(type="succeeded", message=msg)))
        random.Random(7).shuffle(results)  # results arrive in any order
        return results


def show_invoice(i):
    note(f"{i.vendor} #{i.invoice_number}  po={i.po_number}  "
         f"items={[li.amount for li in i.line_items]}  subtotal={i.subtotal} tax={i.tax} total={i.total}")


def run_documents(fake=None):
    for doc in store.tonights_docs:
        heading(f"{doc.id} ({doc.doc_type})")
        before = len(fake.parse_calls) if fake else 0
        invoice, errors = validate.process(doc.text)
        show_invoice(invoice)
        if fake:
            for call in fake.parse_calls[before + 1:]:
                feedback = call["messages"][-1]["content"][len(doc.text):]
                note("retry sent: " + " ".join(feedback.split())[:150])
        note(f"errors={errors}  low_confidence_fields={invoice.low_confidence_fields}")
        note(f"-> {validate.route(invoice, errors)}")


def run_batch():
    heading("Overnight batch: batch.py")
    import batch  # builds the requests, submits them, then reads results by custom_id
    note(f"submitted {len(store.tonights_docs)} requests as {batch.batch.id}")
    for f in sorted(store.OUT.glob("*")):
        note(f"out/{f.name}: {' '.join(f.read_text().split())[:90]}")


class WaitForBatch:
    """Live only: batch.py reads results straight after creating the batch. Wait until it has ended."""

    def __init__(self, batches):
        self._b = batches

    def __getattr__(self, name):
        return getattr(self._b, name)

    def results(self, batch_id):
        while self._b.retrieve(batch_id).processing_status != "ended":
            note("batch still processing; checking again in 60s (can take up to 24h)")
            time.sleep(60)
        return self._b.results(batch_id)


def main():
    p = add_common_args(argparse.ArgumentParser(description=__doc__.splitlines()[0]))
    p.add_argument("--batch", action="store_true", help="live: also submit the batch and wait for its results")
    args = p.parse_args()
    live = live_requested(args)
    explain_mode(live)
    if live:
        run_documents()
        if args.batch:
            extract.client.messages.batches = WaitForBatch(extract.client.messages.batches)
            run_batch()
        return

    shutil.rmtree(store.OUT, ignore_errors=True)  # start each dry run with an empty store
    fake = ScriptedExtractions()
    extract.client = SimpleNamespace(messages=fake)
    run_documents(fake)
    sent = fake.parse_calls[0]
    note(f"(each request: model={sent['model']}, {len(sent['messages']) - 1} few-shot messages, "
         f"output_format={sent['output_format'].__name__})")
    run_batch()
    first = fake.submitted[0]["params"]
    note(f"each batch request uses output_config.format = {first['output_config']['format']['type']} "
         f"with {len(first['output_config']['format']['schema']['properties'])} fields")
    heading("Audit sample, per document type")
    for kind, docs in audit.audit_sample(store.tonights_docs, per_type=25).items():
        note(f"{kind}: {[d.id for d in docs]}")


if __name__ == "__main__":
    main()
