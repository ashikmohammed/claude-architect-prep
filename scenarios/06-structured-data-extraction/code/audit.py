"""How accurate is the pipeline? Exam domain D5, task 5.5.

One overall figure is the trap. 97% can be almost all printed invoices,
while handwritten ones sit at 81% and disappear inside the average.
A random sample of 100 is mostly the common type, so it repeats the lie.

Draw a fixed number per document type (stratified). Keep sampling the
high-confidence records too: new layouts show up after you stop reviewing
everything. A weak type is fixed with few-shot examples of that type
(extract.EXAMPLES), not by trusting the headline accuracy.
"""
import random

def audit_sample(records, per_type=25):
    by_type = {}
    for r in records:
        by_type.setdefault(r.doc_type, []).append(r)
    # min() so a rare type with 4 records is fully checked, not crashed on.
    return {t: random.sample(rs, min(per_type, len(rs)))
            for t, rs in by_type.items()}
