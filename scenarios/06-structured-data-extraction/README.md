# Scenario 6: Structured data extraction

**Main domains:** D4 Prompt engineering & structured output, D5 Context management & reliability

An accounts team turns supplier invoices into records with the Claude API. Follow a clean invoice, one whose totals don't add up, and an overnight batch of 50,000.

Open the lab at `index.html#s6` in the app.

![Structured data extraction](assets/demo.png)

## Cases

| Case | Stations | Steps |
|---|---|---|
| Clean invoice | Document arrives → Schema & examples → Extract (Claude) → Validate in code → Confidence routing → Audit sample | 6 |
| Totals don't add up | Document arrives → Extract (Claude) → Validate in code (blocked) → Retry with errors → Extract (Claude) → Validate in code → Store record | 7 |
| 50,000 overnight | Document arrives → Extract (Claude) → Validate in code → Confidence routing → Human review → Audit sample | 6 |

## Concepts and where they live in the code

| Domain | Concept | Code | First seen |
|---|---|---|---|
| D4 | Extraction pipeline | `extract.py` | Clean invoice, step 1 |
| D4 | Schema design | `schema.py` | Clean invoice, step 2 |
| D4 | Structured output | `extract.py` | Clean invoice, step 3 |
| D4 | Semantic validation | `validate.py` | Clean invoice, step 4 |
| D4 | Nullable fields | `schema.py` | Totals don't add up, step 2 |
| D4 | Validation-retry loop | `extract.py` | Totals don't add up, step 4 |
| D4 | Limits of retries | `schema.py` | Totals don't add up, step 7 |
| D4 | Batch processing | `batch.py` | 50,000 overnight, step 1 |
| D4 | Few-shot examples | `extract.py` | 50,000 overnight, step 6 |
| D5 | Human review routing | `validate.py` | Clean invoice, step 5 |
| D5 | Stratified sampling | `audit.py` | Clean invoice, step 6 |
| D5 | Provenance | `schema.py` | Totals don't add up, step 7 |

Exact line numbers for every step: [`code/STEP_MAP.md`](code/STEP_MAP.md).

## Exam traps

| Decision | Tempting answer | Architect's answer | Domain |
|---|---|---|---|
| Guarantee valid JSON | "Return only JSON" in the prompt | Structured outputs: the API enforces the schema | D4 |
| A field some documents lack | Make it required | Optional field and "return null if absent" | D4 |
| A value that fits no category | Force the closest enum value | An "other" value plus a detail field | D4 |
| Totals that don't add up | Trust valid JSON | Check in code, retry with the specific errors | D4 |
| Information missing from the document | Retry until a value appears | Keep it null; route to a person if it matters | D5 |
| 50,000 documents overnight | A synchronous loop | Message Batches API with custom_id | D4 |
| How accurate is it? | One overall accuracy figure | A stratified sample per document type | D5 |

Practice questions with code for each answer: [`QUIZ.md`](QUIZ.md).

## Files

| File | Language | Lines |
|---|---|---|
| [`code/schema.py`](code/schema.py) | python | 30 |
| [`code/extract.py`](code/extract.py) | python | 29 |
| [`code/validate.py`](code/validate.py) | python | 24 |
| [`code/batch.py`](code/batch.py) | python | 27 |
| [`code/audit.py`](code/audit.py) | python | 9 |
| `scenario.js` | the lab's data: map, cases, tagged code, traps, quiz | |
| `assets/` | 4 screenshots of the lab | |

## Run it

From the repository root, after `pip install -r requirements.txt` (see [SETUP.md](../../SETUP.md)):

```bash
python lab.py 6 --dry-run   # no API key needed: local mocks, nothing sent to Claude
python lab.py 6             # live, once ANTHROPIC_API_KEY is set
```

These files make the lab runnable. They are hand-written, not generated from `scenario.js`:

| File | What it is |
|---|---|
| `code/examples.py` | The few-shot example extract.py sends before each document. |
| `code/invoice_schema.json` | strict JSON schema of Invoice for batches, written by make_schema.py |
| `code/invoices/` | 3 sample files for the lab |
| `code/make_schema.py` | Write invoice_schema.json, the strict JSON schema batch.py sends, from schema.Invoice. |
| `code/run.py` | Run Scenario 6, structured data extraction, on local sample invoices. |
| `code/store.py` | A local mock of the invoice store that batch.py reads from and writes to. |

The code is a teaching implementation. What it calls besides Claude is a small local mock or sample; swap in your own. Check SDK and CLI details against the version you install.
