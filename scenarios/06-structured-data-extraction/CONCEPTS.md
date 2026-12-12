# Core concepts: scenario 6

Generated from `concepts/cards.js`. Numbers in brackets are task statements in the official exam guide.

## Schema design and tool_choice (4.3)

Tool use with a JSON schema guarantees valid, well-formed output. Schema design decides whether the model is pushed to invent values.

| Tempting | Architect |
|---|---|
| Make every field required so nothing is missing. | Nullable fields wherever the source may lack the data. |

**Rule of thumb:** Required field + missing data = invented data.

- Define an extraction tool whose input schema is your record, and read the `tool_use` input.
- **Required** only for fields that are always present (invoice number); **nullable** for fields that may be absent (PO number).
- Enums with **"other" + a detail field** for growing categories, and **"unclear"** for ambiguous values.
- **tool_choice:** "auto" may reply in text; "any" guarantees a tool call when there are several schemas; a forced tool runs a specific step first.
- Put format normalisation rules (dates as ISO 8601) in the prompt alongside the schema.
- A strict schema removes syntax errors and wrong types, **not** semantic errors such as totals that do not add up.

```py
class Invoice(BaseModel):
    invoice_number: str             # always present
    po_number: str | None = None    # often absent
    category: Literal["goods", "services", "other"]
    category_detail: str | None = None
```

## Validation, retries and their limits (4.4)

Validate meaning in code, retry with the specific errors, and know when a retry cannot help.

| Tempting | Architect |
|---|---|
| Keep retrying with stronger wording. | Retry with feedback, then escalate. |

**Rule of thumb:** Missing from the source → no retry will find it.

- A retry request includes the **original document**, the **failed extraction** and the **specific errors**.
- Retries fix format and structure errors ("March 4" → ISO date).
- Retries cannot find information that is not in the document; make the field nullable or supply the missing source.
- Extract calculated_total alongside stated_total; set **conflict_detected** when the source contradicts itself, and keep both values.
- After a couple of failed retries, route to a human instead of looping.

## Few-shot examples for messy documents (4.2)

Examples teach the model to find fields in unfamiliar layouts and to record vague values faithfully.

| Tempting | Architect |
|---|---|
| Make the field optional to silence the nulls. | Examples covering the layouts that fail. |

**Rule of thumb:** Fails on unfamiliar layouts → examples of those layouts.

- Show extraction from varied layouts (tables, prose, inline) to fix nulls on fields that are actually present.
- Show how to record informal values ("about 3 feet") without inventing precision.
- Few-shot examples reduce hallucination in extraction.

## Batch processing at volume (4.5)

Batches suit large, latency-tolerant extraction jobs; plan them around custom_id, failures and deadlines.

| Tempting | Architect |
|---|---|
| Resubmit the whole batch after failures. | Resubmit the failed custom_ids, with a fix. |

**Rule of thumb:** Deadline shorter than 24h → do not rely on batches.

- `custom_id` = the document’s own id, so results and failures map back to the source.
- Resubmit **only** the failed requests, with a fix (for example chunking oversized documents).
- Refine the prompt on a representative sample before submitting 50,000 documents.
- Up to 24 hours with no guarantee: a 14-hour deadline needs synchronous calls.
- No multi-turn tool calls inside a batch request.

## Human review and confidence calibration (5.5)

High overall accuracy can hide weak segments. Measure by segment, keep sampling, and calibrate confidence before cutting human review.

| Tempting | Architect |
|---|---|
| 97% overall, so stop reviewing. | Per-segment accuracy plus ongoing sampling. |

**Rule of thumb:** Aggregate accuracy is not segment accuracy.

- Check accuracy by **document type and field**, not just overall (97% can hide one bad field).
- Keep **stratified random sampling** of high-confidence extractions, to catch new error patterns.
- Calibrate field-level confidence against a **labelled validation set** before routing on it.
- Send conflicting or low-confidence documents to reviewers first; reviewer time is scarce.

## Long documents (5.1)

Very long inputs lose detail in the middle; extract section by section and merge.

| Tempting | Architect |
|---|---|
| One giant request with a stronger instruction. | Section-by-section extraction, then merge. |

**Rule of thumb:** Middle sections missed → chunk the document.

- Chunk by section, extract each, then merge, annotating conflicts between sections.
- A key summary first and clear section headers help on long inputs.
- max_tokens limits the output, not the model’s attention.
