"""Checks in code, a retry with the specific errors, and routing on facts."""
from extract import extract


def check(inv):
    """Arithmetic the model is not trusted to do; returns a list of specific errors."""
    errors = []
    for i, li in enumerate(inv.line_items):
        if round(li.quantity * li.unit_price, 2) != round(li.amount, 2):
            errors.append(f"line {i + 1} ({li.description}): {li.quantity} x {li.unit_price} "
                          f"= {li.quantity * li.unit_price:.2f}, amount says {li.amount:.2f}")
    items = round(sum(li.amount for li in inv.line_items), 2)
    if items != round(inv.subtotal, 2):
        errors.append(f"line items sum to {items:.2f}, subtotal says {inv.subtotal:.2f}")
    if round(inv.subtotal + inv.tax, 2) != round(inv.total, 2):
        errors.append(f"subtotal + tax = {inv.subtotal + inv.tax:.2f}, total says {inv.total:.2f}")
    if inv.category.value == "other" and not inv.category_detail:
        errors.append("category is other but category_detail is empty")
    return errors


def process(doc_text, max_retries=1, extractor=extract, log=print):
    """Extract, check, and retry with the specific errors. A retry fixes misreads;
    it cannot fix a document that is itself wrong, so stop after max_retries."""
    inv = extractor(doc_text)
    errors = check(inv)
    attempts = 1
    while errors and attempts <= max_retries:
        log(f"   retry {attempts}: " + "; ".join(errors))
        inv = extractor(doc_text, feedback="\n".join(errors), previous=inv.model_dump(mode="json"))
        errors = check(inv)
        attempts += 1
    return inv, errors, attempts


def route(inv, errors):
    if errors:
        return "human_review", "failed checks: " + "; ".join(errors)
    if inv.low_confidence_fields:
        return "human_review", "low confidence: " + ", ".join(inv.low_confidence_fields)
    return "auto_store", "all checks pass"
