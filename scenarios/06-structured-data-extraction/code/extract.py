import anthropic
from schema import Invoice
from examples import EXAMPLE_1_TEXT, EXAMPLE_1_JSON

client = anthropic.Anthropic()

SYSTEM = """Extract invoice data. Use only what the document states.
If a field is not in the document, return null. Never estimate it.
List any field you could not read with certainty in low_confidence_fields."""

EXAMPLES = [
    # Handwritten total and no PO: po_number is null
    {"role": "user", "content": EXAMPLE_1_TEXT},
    {"role": "assistant", "content": EXAMPLE_1_JSON},
]

def extract(doc_text, feedback=None):
    content = doc_text
    if feedback:
        content += ("\n\nYour previous extraction failed these checks:\n"
                    f"{feedback}\nRe-read the document and correct only those fields.")
    resp = client.messages.parse(
        model="claude-opus-5-5",
        max_tokens=16000,
        system=SYSTEM,
        messages=EXAMPLES + [{"role": "user", "content": content}],
        output_format=Invoice,  # the API enforces the schema
    )
    return resp.parsed_output  # a validated Invoice
