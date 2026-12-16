"""Extract one invoice into the Invoice schema with Claude.

Two backends, same prompt, schema and validation:
  api       Claude API, client.messages.parse(output_format=Invoice). Needs ANTHROPIC_API_KEY
            (or `ant auth login`). This is also what batch.py uses.
  agent-sdk Claude Agent SDK with output_format=<JSON schema>. Runs on a Claude Code login.
Default: api if ANTHROPIC_API_KEY is set, else agent-sdk.
"""
import asyncio
import json
import os

import anthropic
from schema import Invoice

MODEL = "claude-opus-5-5"

SYSTEM = """You extract invoice data into the given schema.
- Use only what the document states. If a field is not in the document, return null;
  never estimate or compute a missing value.
- Copy subtotal, tax and total exactly as printed, even if they do not add up.
  Validation is done in code afterwards.
- Dates as YYYY-MM-DD. If a date's order is ambiguous and the document doesn't say,
  list issue_date in low_confidence_fields.
- category: goods, services, or other with category_detail.
- List in low_confidence_fields every field you could not read with certainty, and say
  why in notes."""

EXAMPLE_DOC = """ACME PARTS
Invoice INV-1 dated 15 Jan 2026. No PO.
Widget x1 @ 10.00 = 10.00
Subtotal 10.00  Tax 0.00  Total 10.00 (total handwritten, partly illegible)"""

EXAMPLE_OUT = {
    "vendor": "ACME PARTS", "invoice_number": "INV-1", "issue_date": "2026-01-15",
    "po_number": None, "category": "goods", "category_detail": None,
    "line_items": [{"description": "Widget", "quantity": 1, "unit_price": 10.0, "amount": 10.0}],
    "subtotal": 10.0, "tax": 0.0, "total": 10.0,
    "low_confidence_fields": ["total"],
    "notes": "Total is handwritten and partly illegible.",
}

# Few-shot pair for the API backend: shows null for a missing PO and a low-confidence field.
EXAMPLES = [
    {"role": "user", "content": EXAMPLE_DOC},
    {"role": "assistant", "content": json.dumps(EXAMPLE_OUT)},
]

STRICT_SCHEMA = anthropic.transform_schema(Invoice)  # additionalProperties false, all required


def _user_content(doc_text, feedback=None, previous=None):
    content = doc_text
    if feedback:
        content += ("\n\nYour previous extraction:\n" + json.dumps(previous) +
                    "\n\nIt failed these checks:\n" + feedback +
                    "\nRe-read the document. Correct any field you misread. If the document "
                    "itself is inconsistent, keep the printed values and explain in notes.")
    return content


def backend():
    return os.environ.get("EXTRACT_BACKEND") or ("api" if os.environ.get("ANTHROPIC_API_KEY") else "agent-sdk")


def extract_api(doc_text, feedback=None, previous=None):
    client = anthropic.Anthropic()
    resp = client.messages.parse(
        model=MODEL,
        max_tokens=16000,
        system=SYSTEM,
        messages=EXAMPLES + [{"role": "user", "content": _user_content(doc_text, feedback, previous)}],
        output_format=Invoice,  # the API constrains output to the schema
    )
    if resp.stop_reason == "refusal" or resp.parsed_output is None:
        raise RuntimeError(f"no structured output (stop_reason={resp.stop_reason})")
    return resp.parsed_output


async def _extract_agent_sdk(doc_text, feedback=None, previous=None):
    from claude_agent_sdk import ClaudeAgentOptions, ResultMessage, query
    options = ClaudeAgentOptions(
        system_prompt=SYSTEM + "\n\nExample document:\n" + EXAMPLE_DOC +
                      "\nExample output:\n" + json.dumps(EXAMPLE_OUT),
        tools=[], max_turns=3, model=MODEL,
        output_format={"type": "json_schema", "schema": STRICT_SCHEMA},
    )
    result = None
    async for msg in query(prompt=_user_content(doc_text, feedback, previous), options=options):
        if isinstance(msg, ResultMessage):
            result = msg  # keep reading so the stream closes cleanly
    if result is None or result.is_error or result.structured_output is None:
        raise RuntimeError(f"no structured output ({result and result.subtype})")
    return Invoice.model_validate(result.structured_output)


def extract(doc_text, feedback=None, previous=None):
    if backend() == "api":
        return extract_api(doc_text, feedback, previous)
    return asyncio.run(_extract_agent_sdk(doc_text, feedback, previous))
