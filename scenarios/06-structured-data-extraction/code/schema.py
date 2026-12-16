"""Invoice record for scenario 6. Exam domain D4, task 4.3 (schema design).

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
class Category(str, Enum):
    goods = "goods"
    services = "services"
    other = "other"

class LineItem(BaseModel):
    description: str
    quantity: float
    unit_price: float
    amount: float

class Invoice(BaseModel):
    vendor: str
    invoice_number: str  # always present, so required is safe
    # Put the date format on the field, next to the schema, not only in prose.
    issue_date: str = Field(description="YYYY-MM-DD")
    # Often absent. Optional + "null if absent". A required str gets a fake PO.
    po_number: Optional[str] = Field(
        default=None, description="null if the document has no PO number")
    category: Category
    category_detail: Optional[str] = None  # only when category is "other"
    line_items: list[LineItem]
    subtotal: float
    tax: float
    total: float
    # D5 provenance: where a reviewer should look. Stay null if the page is unknown.
    # Retrying will not invent a page the scan does not show (task 4.4).
    stated_total_page: Optional[int] = None
    # Fields the model could not read. route() sends these to a person (task 5.5).
    low_confidence_fields: list[str] = Field(
        default_factory=list, description="fields you could not read with certainty")
