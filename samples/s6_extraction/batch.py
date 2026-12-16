"""Overnight extraction with the Message Batches API: half price, results within 24 hours.

  python batch.py --dry-run     # build and print the requests; nothing is sent
  python batch.py submit        # submit docs/*.txt, print the batch id
  python batch.py collect ID    # poll until ended, validate each result, route, list resubmits

Needs the Claude API (ANTHROPIC_API_KEY or `ant auth login`); a Claude Code login is not enough.
"""
import json
import sys
import time
from pathlib import Path

import anthropic
from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request
from pydantic import ValidationError

from extract import EXAMPLES, MODEL, STRICT_SCHEMA, SYSTEM
from schema import Invoice
from validate import check, route

HERE = Path(__file__).parent


def build_requests(paths):
    # Same system prompt, examples and schema for every document. custom_id ties each
    # result back to its document, because results come back in any order.
    return [
        Request(
            custom_id=p.stem,
            params=MessageCreateParamsNonStreaming(
                model=MODEL, max_tokens=16000, system=SYSTEM,
                messages=EXAMPLES + [{"role": "user", "content": p.read_text()}],
                output_config={"format": {"type": "json_schema", "schema": STRICT_SCHEMA}},
            ),
        )
        for p in paths
    ]


def submit(paths):
    batch = anthropic.Anthropic().messages.batches.create(requests=build_requests(paths))
    print(f"submitted {len(paths)} documents: batch {batch.id} ({batch.processing_status})")
    return batch.id


def collect(batch_id, poll_seconds=60):
    client = anthropic.Anthropic()
    while (b := client.messages.batches.retrieve(batch_id)).processing_status != "ended":
        print(f"{b.processing_status}: {b.request_counts.processing} still processing")
        time.sleep(poll_seconds)

    records, resubmit = [], []
    for r in client.messages.batches.results(batch_id):
        if r.result.type != "succeeded":  # errored, canceled or expired
            resubmit.append(r.custom_id)
            continue
        msg = r.result.message
        text = next((c.text for c in msg.content if c.type == "text"), "")
        try:
            inv = Invoice.model_validate_json(text)
        except ValidationError as e:  # e.g. stop_reason max_tokens cut the JSON short
            resubmit.append(r.custom_id)
            print(f"{r.custom_id}: invalid output ({msg.stop_reason}): {e.errors()[0]['msg']}")
            continue
        errors = check(inv)
        dest, why = route(inv, errors)
        records.append({"doc": r.custom_id, "route": dest, "reason": why,
                        "invoice": inv.model_dump(mode="json")})
        print(f"{r.custom_id}: {dest} ({why})")

    out = HERE / "out"
    out.mkdir(exist_ok=True)
    (out / "batch_results.jsonl").write_text("".join(json.dumps(r) + "\n" for r in records))
    print(f"\n{len(records)} results -> out/batch_results.jsonl; resubmit: {resubmit or 'none'}")
    return records, resubmit


if __name__ == "__main__":
    docs = sorted((HERE / "docs").glob("*.txt"))
    cmd = sys.argv[1] if len(sys.argv) > 1 else "--dry-run"
    if cmd == "--dry-run":
        reqs = build_requests(docs)
        print(json.dumps(reqs[0], indent=2, default=str)[:1500] + "\n...")
        print(f"\n{len(reqs)} requests built, custom_ids: {[r['custom_id'] for r in reqs]} (nothing sent)")
    elif cmd == "submit":
        submit(docs)
    elif cmd == "collect" and len(sys.argv) > 2:
        collect(sys.argv[2])
    else:
        print(__doc__)
        sys.exit(2)
