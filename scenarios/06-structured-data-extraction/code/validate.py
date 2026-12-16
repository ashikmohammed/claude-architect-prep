"""Meaning checks, a bounded retry, then a person. D4 task 4.4, D5 task 5.5.

check() runs after the schema has already passed. Valid JSON with a bad
sum is still a failure. The error text is specific so the retry can fix
a misread amount ("line 3 is 120, not 60").

process() stops after two retries. A retry can fix a misreading. It cannot
find a PO number or a tax figure that is not on the page. Looping until
every field is filled is the trap.

route() does not use the model's self-rated confidence score. It uses
facts: failed checks, and the fields the model listed as unreadable.
"""
from extract import extract

def check(inv):
    errors = []
    items = round(sum(i.amount for i in inv.line_items), 2)
    if items != round(inv.subtotal, 2):
        # Say both numbers. "Totals look wrong" is not feedback the model can use.
        errors.append(f"line items sum to {items}, subtotal says {inv.subtotal}")
    if round(inv.subtotal + inv.tax, 2) != round(inv.total, 2):
        errors.append(f"subtotal + tax = {inv.subtotal + inv.tax:.2f}, total says {inv.total}")
    return errors

def process(doc_text, max_retries=2):
    inv = extract(doc_text)
    for _ in range(max_retries):  # cap is the point: then a person, not another retry
        errors = check(inv)
        if not errors:
            break
        # Same document again, plus these errors. Not a stronger system prompt.
        inv = extract(doc_text, feedback="\n".join(errors))
    return inv, check(inv)  # leftover errors mean the source and the record disagree

def route(inv, errors):
    # Same rule for one invoice and for the overnight batch.
    if errors or inv.low_confidence_fields:
        return "human_review"  # the failed check and the field names go with the record
    return "auto_store"
