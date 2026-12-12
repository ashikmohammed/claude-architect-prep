"""The few-shot example extract.py sends before each document.

A hard case on purpose: a handwritten total and no PO number, so Claude sees
that a missing field is null (not a guess) and an uncertain one is listed in
low_confidence_fields.
"""
import json

EXAMPLE_1_TEXT = """[scanned, one page; the total is handwritten]
HARBOUR PRINT CO.                     Invoice HP-1029    Date: 2026-11-14
Item                         Qty   Price    Amount
Flyers, A5, full colour      500    0.30    150.00
Posters, A2                   10    5.00     50.00
                                  Subtotal  200.00
                                  VAT 20%    40.00
                                  Total     24O.00   <- handwritten"""

EXAMPLE_1_JSON = json.dumps({
    "vendor": "Harbour Print Co.",
    "invoice_number": "HP-1029",
    "issue_date": "2026-11-14",
    "po_number": None,
    "category": "goods",
    "category_detail": None,
    "line_items": [
        {"description": "Flyers, A5, full colour", "quantity": 500, "unit_price": 0.30, "amount": 150.00},
        {"description": "Posters, A2", "quantity": 10, "unit_price": 5.00, "amount": 50.00},
    ],
    "subtotal": 200.00,
    "tax": 40.00,
    "total": 240.00,
    "stated_total_page": 1,
    "low_confidence_fields": ["total"],
})
