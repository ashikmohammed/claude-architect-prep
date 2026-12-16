"""Offline checks of validation, retry-with-feedback and routing. No model, no credentials.

  python test_offline.py
"""
from extract import STRICT_SCHEMA
from schema import Invoice
from validate import check, process, route

BASE = {
    "vendor": "Northwind", "invoice_number": "INV-1", "issue_date": "2026-03-02",
    "po_number": None, "category": "goods", "category_detail": None,
    "line_items": [{"description": "Cable", "quantity": 2, "unit_price": 15.0, "amount": 30.0}],
    "subtotal": 30.0, "tax": 2.4, "total": 32.4, "low_confidence_fields": [], "notes": None,
}


def inv(**changes):
    return Invoice.model_validate({**BASE, **changes})


def scripted(*outputs):
    """A stand-in extractor returning the given invoices in order; records the feedback it got."""
    calls = []

    def extractor(doc_text, feedback=None, previous=None):
        calls.append(feedback)
        return outputs[len(calls) - 1]
    return extractor, calls


def main():
    # 1. strict schema for batch/Agent SDK: no extra keys, every field required
    assert STRICT_SCHEMA["additionalProperties"] is False
    assert set(STRICT_SCHEMA["required"]) == set(Invoice.model_fields)

    # 2. clean invoice: no errors, auto-stored
    assert check(inv()) == [] and route(inv(), [])[0] == "auto_store"

    # 3. a misread total is caught, the retry gets the specific error, the fix passes
    ex, calls = scripted(inv(total=23.4), inv())
    result, errors, attempts = process("doc", extractor=ex, log=lambda *_: None)
    assert errors == [] and attempts == 2
    assert "total says 23.40" in calls[1]  # the feedback names the failing check

    # 4. a document that is itself wrong: the retry can't fix it, so it goes to a person
    ex, calls = scripted(inv(total=33.4), inv(total=33.4))
    result, errors, attempts = process("doc", extractor=ex, log=lambda *_: None)
    assert errors and attempts == 2 and route(result, errors)[0] == "human_review"

    # 5. checks pass but the model flagged a field: human review, with the reason
    dest, why = route(inv(low_confidence_fields=["total"]), [])
    assert dest == "human_review" and "total" in why

    # 6. line arithmetic and category rules
    bad = inv(line_items=[{"description": "Cable", "quantity": 2, "unit_price": 15.0, "amount": 25.0}],
              subtotal=25.0, total=27.4, category="other")
    errs = check(bad)
    assert any("line 1" in e for e in errs) and any("category_detail" in e for e in errs)

    print("s6 offline checks: 6 passed")


if __name__ == "__main__":
    main()
