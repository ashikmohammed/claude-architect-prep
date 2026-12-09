import random

# Accuracy per document type, not one overall number
def audit_sample(records, per_type=25):
    by_type = {}
    for r in records:
        by_type.setdefault(r.doc_type, []).append(r)
    return {t: random.sample(rs, min(per_type, len(rs)))
            for t, rs in by_type.items()}
