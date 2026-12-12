"""Write invoice_schema.json, the strict JSON schema batch.py sends, from schema.Invoice.

    python make_schema.py

Batches take a raw JSON schema, not a Pydantic class, so this keeps the two in step.
"""
import json

from anthropic import transform_schema
from schema import Invoice

with open("invoice_schema.json", "w") as f:
    json.dump(transform_schema(Invoice), f, indent=2)
    f.write("\n")
print("wrote invoice_schema.json")
