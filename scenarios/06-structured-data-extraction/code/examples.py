"""Study fixtures for scenario 6. Exam domain D4, task 4.2 (few-shot).

EXAMPLE_1 is one worked invoice: the user message is the document, the
assistant message is the record. It shows a layout the schema cannot
explain by itself (no PO number, so po_number is null, not invented).

Add more pairs when audit_sample shows a weak document type. Examples of
handwritten invoices fix handwritten invoices. Making a field optional
only hides nulls; it does not teach the model where the value sits.

tonight() is the overnight batch's input. custom_id must be the document
id (INV-1044), because batch results are not returned in send order.
"""
import json


class Doc:
    def __init__(self, id, text):
        self.id = id
        self.text = text


EXAMPLE_1_TEXT = """Vendor: Acme Parts
Invoice number: INV-1
Issue date: 2026-01-15
No PO number
Category: goods
Widget, quantity 1, unit price 10.00, amount 10.00
Subtotal 10.00
Tax 0.00
Total 10.00
"""

EXAMPLE_1_JSON = json.dumps({
    "vendor": "Acme Parts",
    "invoice_number": "INV-1",
    "issue_date": "2026-01-15",
    "po_number": None,
    "category": "goods",
    "category_detail": None,
    "line_items": [{
        "description": "Widget",
        "quantity": 1,
        "unit_price": 10.0,
        "amount": 10.0,
    }],
    "subtotal": 10.0,
    "tax": 0.0,
    "total": 10.0,
    "stated_total_page": None,
    "low_confidence_fields": [],
})

INVOICE_TEXT = """Vendor: Northwind Supply
Invoice number: INV-1044
Issue date: 2026-03-02
No PO number
Category: goods
Cable, quantity 2, unit price 15.00, amount 30.00
Subtotal 30.00
Tax 2.40
Total 32.40
"""


def tonight():
    return [Doc("INV-1044", INVOICE_TEXT)]
