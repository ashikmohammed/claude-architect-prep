"""A local mock of the invoice store that batch.py reads from and writes to.

tonights_docs is every .txt file in invoices/. save() writes each extracted
invoice to out/<custom_id>.json and resubmit() queues a failed one in
out/resubmit.txt. Replace these with your document store and database.
"""
import json
from dataclasses import dataclass
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "out"


@dataclass
class Doc:
    id: str
    text: str
    doc_type: str = "printed"


def load_docs():
    docs = []
    for p in sorted((HERE / "invoices").glob("*.txt")):
        text = p.read_text()
        kind = "handwritten" if "handwritten" in text else "scanned" if "[scanned" in text else "printed"
        docs.append(Doc(id=p.stem, text=text, doc_type=kind))
    return docs


tonights_docs = load_docs()


def save(custom_id, message):
    """Store one batch result. The message's text is the invoice JSON."""
    OUT.mkdir(exist_ok=True)
    text = next(b.text for b in message.content if b.type == "text")
    (OUT / f"{custom_id}.json").write_text(json.dumps(json.loads(text), indent=2))


def resubmit(custom_id):
    OUT.mkdir(exist_ok=True)
    with open(OUT / "resubmit.txt", "a") as f:
        f.write(custom_id + "\n")
