from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request
from extract import client, SYSTEM, EXAMPLES
from store import tonights_docs, save, resubmit  # your invoice store (a local mock here)
import json
INVOICE_JSON_SCHEMA = json.load(open("invoice_schema.json"))  # strict JSON schema of Invoice

# Overnight and non-blocking: lower cost, results within 24 hours
batch = client.messages.batches.create(requests=[
    Request(
        custom_id=doc.id,
        params=MessageCreateParamsNonStreaming(
            model="claude-opus-5-5", max_tokens=16000, system=SYSTEM,
            messages=EXAMPLES + [{"role": "user", "content": doc.text}],
            output_config={"format": {"type": "json_schema",
                                      "schema": INVOICE_JSON_SCHEMA}},
        ),
    )
    for doc in tonights_docs
])

# Next morning: results arrive in any order, so key them by custom_id
for r in client.messages.batches.results(batch.id):
    if r.result.type == "succeeded":
        save(r.custom_id, r.result.message)
    else:
        resubmit(r.custom_id)  # errored, canceled or expired
