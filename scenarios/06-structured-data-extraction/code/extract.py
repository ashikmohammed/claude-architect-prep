"""One Claude call per invoice. Exam domain D4.

output_format (task 4.3) makes the API enforce Invoice. Parsing cannot fail
because the text was prose. The returned object can still have wrong totals.

feedback (task 4.4) is the retry. Send the original document, the failed
extraction's errors, and which fields to fix. "Try again" is the trap.

EXAMPLES (task 4.2) teach layouts the schema cannot describe: a handwritten
total, a missing PO left as null. A weak document type is fixed by adding
examples of that type, not by making a present field optional.
"""
import anthropic
from schema import Invoice
from examples import EXAMPLE_1_TEXT, EXAMPLE_1_JSON

client = anthropic.Anthropic()

# "null, never estimate" is what keeps Optional fields honest.
SYSTEM = """Extract invoice data. Use only what the document states.
If a field is not in the document, return null. Never estimate it.
List any field you could not read with certainty in low_confidence_fields."""

# Few-shot pair: user shows a messy invoice, assistant shows the record.
EXAMPLES = [
    # Handwritten total and no PO: po_number is null, not invented.
    {"role": "user", "content": EXAMPLE_1_TEXT},
    {"role": "assistant", "content": EXAMPLE_1_JSON},
]

def extract(doc_text, feedback=None):
    content = doc_text  # the document goes on every attempt, including retries
    if feedback:
        # Name the failed checks. Do not say "there were errors".
        content += ("\n\nYour previous extraction failed these checks:\n"
                    f"{feedback}\nRe-read the document and correct only those fields.")
    resp = client.messages.parse(
        model="claude-opus-5-5",
        max_tokens=16000,  # caps the answer, not how well a long document is read
        system=SYSTEM,
        messages=EXAMPLES + [{"role": "user", "content": content}],
        output_format=Invoice,  # API enforces the schema; prompt wording does not
    )
    return resp.parsed_output  # an Invoice. Shape is valid. Meaning is not checked yet.
