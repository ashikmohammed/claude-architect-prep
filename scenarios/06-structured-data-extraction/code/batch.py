"""50,000 invoices overnight. Exam domain D4, task 4.5 (Message Batches).

Use a batch when nobody is waiting on a single result. It costs less and
can take up to 24 hours, with no guarantee sooner. A 14-hour deadline, a
pre-merge check, or a customer on the phone needs the synchronous API.

Each request is one shot: the same system prompt, few-shot examples, and
schema as extract.py. A batch request cannot run a multi-turn tool loop.

custom_id is the document's own id. Results come back in any order, so
never match them by position. On failure, resubmit only those custom_ids,
after a fix (for example splitting a document that was too long). Do not
resubmit all 50,000.
"""
from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request
from extract import client, SYSTEM, EXAMPLES
import json
# Same Invoice contract as extract.py, written out as JSON Schema for the batch API.
INVOICE_JSON_SCHEMA = json.load(open("invoice_schema.json"))

def submit(docs, save, resubmit):
    # Non-blocking. Results by morning, not while a person waits on this call.
    batch = client.messages.batches.create(requests=[
        Request(
            custom_id=doc.id,  # the invoice id, so a result maps back to its scan
            params=MessageCreateParamsNonStreaming(
                model="claude-opus-5-5", max_tokens=16000, system=SYSTEM,
                messages=EXAMPLES + [{"role": "user", "content": doc.text}],
                output_config={"format": {"type": "json_schema",
                                          "schema": INVOICE_JSON_SCHEMA}},
            ),
        )
        for doc in docs
    ])

    # Order is not submission order. Key by custom_id.
    for r in client.messages.batches.results(batch.id):
        if r.result.type == "succeeded":
            save(r.custom_id, r.result.message)  # still run validate.check on the record
        else:
            resubmit(r.custom_id)  # this id only: errored, canceled, or expired

if __name__ == "__main__":
    import os
    from examples import tonight
    def save(cid, message):
        print("saved", cid)
    def resubmit(cid):
        print("resubmit", cid)
    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("ANTHROPIC_API_KEY is not set; batch was not submitted")
    else:
        submit(tonight(), save, resubmit)
