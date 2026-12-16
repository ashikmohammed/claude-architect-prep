// Scenario 6 data for the CCA Scenario Lab. Code in `files` is tagged with ⟦tags⟧ that steps highlight.
(window.SCN=window.SCN||[]).push({
n:6,shuffle:true,slug:'06-structured-data-extraction',title:'Structured data extraction',short:'Extraction',
sub:'An accounts team turns supplier invoices into records with the Claude API. Follow a clean invoice, one whose totals don\'t add up, and an overnight batch of 50,000.',
dom:['D4','D5'],
map:{st:{
 doc:{l:['Document','arrives'],x:.06,y:.5,lp:'a'},
 schema:{l:['Schema','& examples'],x:.2,y:.5,lp:'a'},
 extract:{l:['Extract','(Claude)'],x:.35,y:.5,lp:'a'},
 validate:{l:['Validate','in code'],x:.5,y:.5,lp:'a'},
 route:{l:['Confidence','routing'],x:.65,y:.5,lp:'a'},
 store:{l:['Store','record'],x:.8,y:.5,lp:'a'},
 audit:{l:['Audit','sample'],x:.93,y:.5,lp:'a'},
 retry:{l:['Retry with','errors'],x:.425,y:.84,lp:'b'},
 human:{l:['Human','review'],x:.8,y:.84,lp:'b'}},
 lines:[
  {pts:['validate',[.5,.84],'retry',[.35,.84],'extract'],kind:'branch'},
  {pts:['route',[.65,.84],'human',[.93,.84],'audit'],kind:'branch'},
  {pts:['doc','schema','extract','validate','route','store','audit'],kind:'main'}]},
cases:[
{n:'Clean invoice',steps:[
 {s:'doc',t:'A supplier invoice arrives',b:'A two-page PDF with five line items, tax and a PO number.',c:'invoice_8841.pdf  (Nordic Paper AB, 2 pages)',d:[['D4','Extraction pipeline']],im:['extract',['call'],'One call per document, through the Claude API.']},
 {s:'schema',t:'The schema is the contract',b:'Types, a date format, an enum with an "other" option plus a detail field, and optional fields for things not every invoice has.',c:'Invoice: vendor, invoice_number, issue_date (YYYY-MM-DD),\n  po_number?, category (goods|services|other),\n  line_items[], subtotal, tax, total',d:[['D4','Schema design']],x:'A closed enum with no "other": unusual invoices get forced into the nearest wrong category.',im:['schema',['enum','fmt','null'],'The Pydantic model is turned into the JSON schema the API enforces.']},
 {s:'extract',t:'Schema-valid output, guaranteed',b:'messages.parse with output_format returns JSON that matches the schema every time. No "please return JSON" and no parsing failures.',c:'resp = client.messages.parse(..., output_format=Invoice)\ninv = resp.parsed_output   # a validated Invoice',d:[['D4','Structured output']],x:'Asking for "JSON only" in the prompt and parsing whatever comes back. Exam answers may describe this as tool use with a JSON schema; the idea is the same: let the API enforce the shape.',im:['extract',['call'],'<b>output_format</b> makes the API enforce the schema.']},
 {s:'validate',t:'The shape is guaranteed; the meaning is not',b:'A schema can\'t check that line items add up to the subtotal. That check runs in code.',c:'line items sum: 1,240.00 = subtotal 1,240.00  OK\nsubtotal + tax: 1,550.00 = total 1,550.00     OK',d:[['D4','Semantic validation']],im:['validate',['val'],'<b>Semantic checks</b> in plain code, after extraction.']},
 {s:'route',t:'Valid and confident: store automatically',b:'No failed checks and no low-confidence fields, so the record goes straight to storage.',c:'errors: []  low_confidence_fields: []\n-> auto_store',d:[['D5','Human review routing']],im:['validate',['route'],'Routing uses the check results and Claude\'s own list of uncertain fields.']},
 {s:'audit',t:'Measure accuracy per document type',b:'A weekly sample is drawn per document type and checked by hand, so a weak type can\'t hide inside a good overall number.',c:'sample: 25 per type\n  printed 99%  scanned 96%  handwritten 81%',d:[['D5','Stratified sampling']],x:'Reporting one overall accuracy figure, which hides the weak document type.',im:['audit',['strat'],'Sample <b>by type</b>, not from the whole pile.']}]},
{n:'Totals don\'t add up',steps:[
 {s:'doc',t:'A scanned invoice with no PO number',b:'A blurry scan. One line item is hard to read, and the invoice has no PO number at all.',c:'scan_2291.pdf  (1 page, 150 dpi)',d:[['D4','Extraction pipeline']],im:['extract',['call'],'Same extraction call.']},
 {s:'extract',t:'po_number comes back null',b:'The field is optional and the prompt says to return null when the document has no value. Claude doesn\'t invent a plausible PO number.',c:'"po_number": null',d:[['D4','Nullable fields']],x:'Making every field required. The model then fills po_number with a plausible invented value.',im:['schema',['null'],'<b>Optional[str]</b> with a "null if absent" description.']},
 {s:'validate',blk:'Validation failed',t:'The totals don\'t add up',b:'The line items sum to 410.00 but the subtotal says 470.00. One amount was misread.',c:'line items sum to 410.0, subtotal says 470.0',d:[['D4','Semantic validation']],im:['validate',['val'],'The check produces a <b>specific</b> error message.']},
 {s:'retry',t:'Send back the specific errors',b:'The second request includes the document, the failed checks and an instruction to re-read only those fields.',c:'Your previous extraction failed these checks:\nline items sum to 410.0, subtotal says 470.0\nRe-read the document and correct only those fields.',d:[['D4','Validation-retry loop']],x:'Retrying with the same prompt, or "there were errors, try again".',im:['extract',['retry'],'The <b>feedback</b> names the exact failed checks.']},
 {s:'extract',t:'The second pass fixes the misread amount',b:'Claude re-reads line 3: 120.00, not 60.00.',c:'line 3 amount: 60.00 -> 120.00',d:[['D4','Validation-retry loop']],im:['validate',['loop'],'At most two retries, each with the current errors.']},
 {s:'validate',t:'All checks pass',b:'The totals now add up.',c:'errors: []',d:[['D4','Semantic validation']],im:['validate',['val'],'Same checks, now clean.']},
 {s:'store',t:'Store with provenance; the null stays null',b:'The record is stored with the page where the total was found. Retrying would never produce the PO number, because it isn\'t in the document.',c:'stored: scan_2291  po_number: null\nstated_total_page: 1',d:[['D5','Provenance'],['D4','Limits of retries']],x:'Retrying until every field has a value. Retries fix misreadings, not missing information.',im:['schema',['prov'],'Provenance fields help reviewers check the record fast.']}]},
{n:'50,000 overnight',steps:[
 {s:'doc',t:'A nightly batch that no one waits for',b:'50,000 invoices from the day\'s mailroom scans. Results are needed by morning, not in seconds, so the Message Batches API fits: lower cost, results within 24 hours.',c:'batches.create(requests=[50,000 x Request(...)])',d:[['D4','Batch processing']],x:'Using the Batches API for a check someone is waiting on, such as a pre-merge or customer-facing step. Results can take up to 24 hours.',im:['batch',['batch'],'Each request carries the same system prompt, examples and schema.']},
 {s:'extract',t:'custom_id ties each result to its document',b:'Batch results can come back in any order. Each result carries the custom_id it was sent with.',c:'r.custom_id = "inv-2026-12-09-00412"\nr.result.type = "succeeded"',d:[['D4','Batch processing']],im:['batch',['cid'],'Key results by <b>custom_id</b>; resubmit the ones that errored or expired.']},
 {s:'validate',t:'Same checks, every record',b:'Every extracted record runs through the same semantic checks.',c:'50,000 checked: 49,210 clean, 790 with errors',d:[['D4','Semantic validation']],im:['validate',['val'],'Validation does not change for batch mode.']},
 {s:'route',t:'Uncertain or failing records go to people',b:'Records with failed checks or low-confidence fields go to the review queue, with the reasons attached.',c:'-> human_review: 1,104 records\n   (790 failed checks, 314 low confidence)',d:[['D5','Human review routing']],im:['validate',['route'],'Routing on facts: failed checks and the model\'s own flagged fields.']},
 {s:'human',t:'Reviewers see why each record is there',b:'The queue shows the failing check, the uncertain fields and the page they came from, so a reviewer can fix a record in seconds.',c:'scan_7730: total mismatch (subtotal + tax != total)\n  low confidence: tax   page: 2',d:[['D5','Human review routing']],im:['schema',['conf','prov'],'<b>low_confidence_fields</b> and the page reference travel with the record.']},
 {s:'audit',t:'Sample by type to keep score',b:'The weekly audit samples each document type separately.',c:'handwritten: 81% -> add two handwritten examples\nto the few-shot set',d:[['D5','Stratified sampling'],['D4','Few-shot examples']],im:['extract',['few'],'A weak type is fixed with <b>examples</b> of that type.']}]}],
files:{
schema:{n:'schema.py',lang:'py',src:`"""Invoice record for scenario 6. Exam domain D4, task 4.3 (schema design).

This model is the contract the API enforces: messages.parse(output_format=Invoice),
or the same schema as strict tool input / json_schema. The API then refuses
output that is not this shape. "Return only JSON" in the prompt does not.

A strict schema removes syntax errors and wrong types. It does not check
that line items add up. That is validate.py (task 4.4).

Exam traps this file is built to avoid:
- Required field + data the document lacks = the model invents a value.
- A closed enum with no escape forces the nearest wrong category.
"""
from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field

# "other" plus category_detail. Do not make the model pick the closest label.
class Category(str, Enum):  ⟦enum⟧
    goods = "goods"  ⟦enum⟧
    services = "services"  ⟦enum⟧
    other = "other"  ⟦enum⟧

class LineItem(BaseModel):
    description: str
    quantity: float
    unit_price: float
    amount: float

class Invoice(BaseModel):
    vendor: str
    invoice_number: str  # always present, so required is safe
    # Put the date format on the field, next to the schema, not only in prose.
    issue_date: str = Field(description="YYYY-MM-DD")  ⟦fmt⟧
    # Often absent. Optional + "null if absent". A required str gets a fake PO.
    po_number: Optional[str] = Field(  ⟦null⟧
        default=None, description="null if the document has no PO number")  ⟦null⟧
    category: Category  ⟦enum⟧
    category_detail: Optional[str] = None  # only when category is "other"  ⟦enum⟧
    line_items: list[LineItem]
    subtotal: float
    tax: float
    total: float
    # D5 provenance: where a reviewer should look. Stay null if the page is unknown.
    # Retrying will not invent a page the scan does not show (task 4.4).
    stated_total_page: Optional[int] = None  ⟦prov⟧
    # Fields the model could not read. route() sends these to a person (task 5.5).
    low_confidence_fields: list[str] = Field(  ⟦conf⟧
        default_factory=list, description="fields you could not read with certainty")  ⟦conf⟧`},
extract:{n:'extract.py',lang:'py',src:`"""One Claude call per invoice. Exam domain D4.

output_format (task 4.3) makes the API enforce Invoice. Parsing cannot fail
because the text was prose. The returned object can still have wrong totals.

feedback (task 4.4) is the retry. Send the original document, the failed
extraction's errors, and which fields to fix. "Try again" is the trap.

EXAMPLES (task 4.2) teach layouts the schema cannot describe: a handwritten
total, a missing PO left as null. A weak document type is fixed by adding
examples of that type, not by making a present field optional.
"""
import anthropic
from schema import Invoice
from examples import EXAMPLE_1_TEXT, EXAMPLE_1_JSON

client = anthropic.Anthropic()

# "null, never estimate" is what keeps Optional fields honest.
SYSTEM = """Extract invoice data. Use only what the document states.
If a field is not in the document, return null. Never estimate it.
List any field you could not read with certainty in low_confidence_fields."""

# Few-shot pair: user shows a messy invoice, assistant shows the record.
EXAMPLES = [  ⟦few⟧
    # Handwritten total and no PO: po_number is null, not invented.  ⟦few⟧
    {"role": "user", "content": EXAMPLE_1_TEXT},  ⟦few⟧
    {"role": "assistant", "content": EXAMPLE_1_JSON},  ⟦few⟧
]  ⟦few⟧

def extract(doc_text, feedback=None):  ⟦call⟧
    content = doc_text  # the document goes on every attempt, including retries  ⟦call⟧
    if feedback:  ⟦retry⟧
        # Name the failed checks. Do not say "there were errors".
        content += ("\\n\\nYour previous extraction failed these checks:\\n"  ⟦retry⟧
                    f"{feedback}\\nRe-read the document and correct only those fields.")  ⟦retry⟧
    resp = client.messages.parse(  ⟦call⟧
        model="claude-opus-5-5",  ⟦call⟧
        max_tokens=16000,  # caps the answer, not how well a long document is read  ⟦call⟧
        system=SYSTEM,  ⟦call⟧
        messages=EXAMPLES + [{"role": "user", "content": content}],  ⟦call⟧
        output_format=Invoice,  # API enforces the schema; prompt wording does not  ⟦call⟧
    )  ⟦call⟧
    return resp.parsed_output  # an Invoice. Shape is valid. Meaning is not checked yet.  ⟦call⟧`},
validate:{n:'validate.py',lang:'py',src:`"""Meaning checks, a bounded retry, then a person. D4 task 4.4, D5 task 5.5.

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

def check(inv):  ⟦val⟧
    errors = []  ⟦val⟧
    items = round(sum(i.amount for i in inv.line_items), 2)  ⟦val⟧
    if items != round(inv.subtotal, 2):  ⟦val⟧
        # Say both numbers. "Totals look wrong" is not feedback the model can use.
        errors.append(f"line items sum to {items}, subtotal says {inv.subtotal}")  ⟦val⟧
    if round(inv.subtotal + inv.tax, 2) != round(inv.total, 2):  ⟦val⟧
        errors.append(f"subtotal + tax = {inv.subtotal + inv.tax:.2f}, total says {inv.total}")  ⟦val⟧
    return errors  ⟦val⟧

def process(doc_text, max_retries=2):  ⟦loop⟧
    inv = extract(doc_text)  ⟦loop⟧
    for _ in range(max_retries):  # cap is the point: then a person, not another retry  ⟦loop⟧
        errors = check(inv)  ⟦loop⟧
        if not errors:  ⟦loop⟧
            break  ⟦loop⟧
        # Same document again, plus these errors. Not a stronger system prompt.
        inv = extract(doc_text, feedback="\\n".join(errors))  ⟦loop⟧
    return inv, check(inv)  # leftover errors mean the source and the record disagree  ⟦loop⟧

def route(inv, errors):  ⟦route⟧
    # Same rule for one invoice and for the overnight batch.
    if errors or inv.low_confidence_fields:  ⟦route⟧
        return "human_review"  # the failed check and the field names go with the record  ⟦route⟧
    return "auto_store"  ⟦route⟧`},
batch:{n:'batch.py',lang:'py',src:`"""50,000 invoices overnight. Exam domain D4, task 4.5 (Message Batches).

Use a batch when nobody is waiting on a single result. It costs less and
can take up to 24 hours, with no guarantee sooner. A 14-hour deadline, a
pre-merge check, or a customer on the phone needs the synchronous API.

Each request is one shot: the same system prompt, few-shot examples, and
schema as extract.py. A batch request cannot run a multi-turn tool loop.

custom_id is the document's own id. Results come back in any order, so
never match them by position. On failure, resubmit only those custom_ids,
after a fix (for example splitting a document that was too long). Do not
resubmit all 50,000.
"""
from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request
from extract import client, SYSTEM, EXAMPLES
import json
# Same Invoice contract as extract.py, written out as JSON Schema for the batch API.
INVOICE_JSON_SCHEMA = json.load(open("invoice_schema.json"))

def submit(docs, save, resubmit):
    # Non-blocking. Results by morning, not while a person waits on this call.  ⟦batch⟧
    batch = client.messages.batches.create(requests=[  ⟦batch⟧
        Request(  ⟦batch⟧
            custom_id=doc.id,  # the invoice id, so a result maps back to its scan  ⟦cid⟧
            params=MessageCreateParamsNonStreaming(  ⟦batch⟧
                model="claude-opus-5-5", max_tokens=16000, system=SYSTEM,  ⟦batch⟧
                messages=EXAMPLES + [{"role": "user", "content": doc.text}],  ⟦batch⟧
                output_config={"format": {"type": "json_schema",  ⟦batch⟧
                                          "schema": INVOICE_JSON_SCHEMA}},  ⟦batch⟧
            ),  ⟦batch⟧
        )  ⟦batch⟧
        for doc in docs  ⟦batch⟧
    ])  ⟦batch⟧

    # Order is not submission order. Key by custom_id.  ⟦cid⟧
    for r in client.messages.batches.results(batch.id):  ⟦cid⟧
        if r.result.type == "succeeded":  ⟦cid⟧
            save(r.custom_id, r.result.message)  # still run validate.check on the record  ⟦cid⟧
        else:  ⟦cid⟧
            resubmit(r.custom_id)  # this id only: errored, canceled, or expired  ⟦cid⟧

if __name__ == "__main__":
    import os
    from examples import tonight
    def save(cid, message):
        print("saved", cid)
    def resubmit(cid):
        print("resubmit", cid)
    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("ANTHROPIC_API_KEY is not set; batch was not submitted")
    else:
        submit(tonight(), save, resubmit)`},
audit:{n:'audit.py',lang:'py',src:`"""How accurate is the pipeline? Exam domain D5, task 5.5.

One overall figure is the trap. 97% can be almost all printed invoices,
while handwritten ones sit at 81% and disappear inside the average.
A random sample of 100 is mostly the common type, so it repeats the lie.

Draw a fixed number per document type (stratified). Keep sampling the
high-confidence records too: new layouts show up after you stop reviewing
everything. A weak type is fixed with few-shot examples of that type
(extract.EXAMPLES), not by trusting the headline accuracy.
"""
import random

def audit_sample(records, per_type=25):  ⟦strat⟧
    by_type = {}  ⟦strat⟧
    for r in records:  ⟦strat⟧
        by_type.setdefault(r.doc_type, []).append(r)  ⟦strat⟧
    # min() so a rare type with 4 records is fully checked, not crashed on.
    return {t: random.sample(rs, min(per_type, len(rs)))  ⟦strat⟧
            for t, rs in by_type.items()}  ⟦strat⟧`}},
traps:[
 ['Guarantee valid JSON','"Return only JSON" in the prompt','Structured outputs: the API enforces the schema','D4',[0,2]],
 ['A field some documents lack','Make it required','Optional field and "return null if absent"','D4',[1,1]],
 ['A value that fits no category','Force the closest enum value','An "other" value plus a detail field','D4',[0,1]],
 ['Totals that don\'t add up','Trust valid JSON','Check in code, retry with the specific errors','D4',[1,3]],
 ['Information missing from the document','Retry until a value appears','Keep it null; route to a person if it matters','D5',[1,6]],
 ['50,000 documents overnight','A synchronous loop','Message Batches API with custom_id','D4',[2,0]],
 ['How accurate is it?','One overall accuracy figure','A stratified sample per document type','D5',[0,5]]],
quiz:[
 {q:'About 2% of extraction responses fail to parse as JSON, even though the prompt says "Return only JSON". What is the most reliable fix?',o:['Add "valid JSON only, no prose" in capitals','Use structured outputs so the API enforces the schema','Parse leniently and drop failures','Retry until it parses'],a:1,w:'Structured outputs (or strict tool use) guarantee schema-valid output, so parsing can\'t fail.',lang:'py',bad:'system = "Return ONLY valid JSON. No prose!"\ndata = json.loads(resp.content[0].text)  # fails 2% of the time',good:'resp = client.messages.parse(\n    model="claude-opus-5-5", max_tokens=16000,\n    messages=[...], output_format=Invoice)\ninv = resp.parsed_output',go:[0,2]},
 {q:'The extractor fills po_number with realistic-looking values on invoices that have no PO number. What should you change?',o:['Lower the temperature','Make po_number optional and tell Claude to return null when it is absent','Validate PO numbers with a regex','Remove po_number from the schema'],a:1,w:'A required field pushes the model to produce something. Nullable fields with clear instructions let it say "not present".',lang:'py',bad:'class Invoice(BaseModel):\n    po_number: str   # required, so something gets filled in',good:'class Invoice(BaseModel):\n    po_number: Optional[str] = Field(\n        default=None, description="null if the document has no PO number")',go:[1,1]},
 {q:'Extracted invoices are valid JSON, but line items sometimes don\'t add up to the subtotal. What is the best approach?',o:['Trust the output; the schema guarantees correctness','Check the sums in code and retry with the specific failed checks in the prompt','Ask Claude to double-check its maths in the system prompt','Recompute the subtotal from the line items and overwrite it'],a:1,w:'Schemas guarantee shape, not meaning. Validation in code plus targeted feedback fixes misreadings.',lang:'py',bad:'inv = extract(doc_text)\nsave(inv)  # valid JSON, so it must be right',good:'errors = check(inv)\nif errors:\n    inv = extract(doc_text, feedback="\\n".join(errors))',go:[1,3]},
 {q:'An invoice keeps failing validation because the tax amount is cut off at the edge of the scan. What should the pipeline do?',o:['Retry until validation passes','Stop after a bounded number of retries and route the record to human review with the failed check','Estimate the tax from the subtotal','Drop the invoice'],a:1,w:'Retries fix misreadings, not missing information. Bound the retries and hand the record to a person with the reason.',lang:'py',bad:'while check(inv):\n    inv = extract(doc_text, feedback=...)  # never ends',good:'inv, errors = process(doc_text, max_retries=2)\nif errors or inv.low_confidence_fields:\n    return "human_review"',go:[2,3]},
 {q:'Each night 50,000 invoices must be processed. Nobody waits for individual results. What should you use?',o:['A synchronous loop with many parallel workers','The Message Batches API, keying results by custom_id','Streaming responses','One request containing all invoices'],a:1,w:'Batches suit large, non-urgent jobs: lower cost and results within 24 hours. custom_id matches results to documents.',lang:'py',bad:'for doc in tonights_docs:\n    save(doc.id, extract(doc.text))  # 50,000 blocking calls',good:'batch = client.messages.batches.create(requests=[\n    Request(custom_id=doc.id, params=...) for doc in tonights_docs])',go:[2,0]},
 {q:'Overall accuracy is 97%, yet the team handling handwritten invoices says the data is often wrong. What should change?',o:['Nothing; 97% is good','Measure accuracy with a stratified sample per document type','Sample more documents at random','Switch models'],a:1,w:'A random overall sample is dominated by the common types. Stratified sampling shows each type\'s real accuracy.',lang:'py',bad:'sample = random.sample(records, 100)  # mostly printed invoices',good:'by_type = {}\nfor r in records:\n    by_type.setdefault(r.doc_type, []).append(r)\nsample = {t: random.sample(rs, min(25, len(rs))) for t, rs in by_type.items()}',go:[0,5]}]
});
