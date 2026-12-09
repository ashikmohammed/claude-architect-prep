from extract import extract

def check(inv):
    errors = []
    items = round(sum(i.amount for i in inv.line_items), 2)
    if items != round(inv.subtotal, 2):
        errors.append(f"line items sum to {items}, subtotal says {inv.subtotal}")
    if round(inv.subtotal + inv.tax, 2) != round(inv.total, 2):
        errors.append(f"subtotal + tax = {inv.subtotal + inv.tax:.2f}, total says {inv.total}")
    return errors

def process(doc_text, max_retries=2):
    inv = extract(doc_text)
    for _ in range(max_retries):
        errors = check(inv)
        if not errors:
            break
        inv = extract(doc_text, feedback="\n".join(errors))  # the specific errors
    return inv, check(inv)

def route(inv, errors):
    if errors or inv.low_confidence_fields:
        return "human_review"  # failing checks travel with the record
    return "auto_store"
