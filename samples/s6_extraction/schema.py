"""The extraction schema. One Pydantic model drives the API request, the batch
request (as strict JSON schema) and validation of every result."""
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class Category(str, Enum):
    goods = "goods"
    services = "services"
    other = "other"  # with category_detail, instead of forcing a wrong fit


class LineItem(BaseModel):
    description: str
    quantity: float
    unit_price: float
    amount: float


class Invoice(BaseModel):
    vendor: str
    invoice_number: str
    issue_date: str = Field(description="YYYY-MM-DD")
    po_number: Optional[str] = Field(description="null if the document has no PO number")
    category: Category
    category_detail: Optional[str] = Field(description="only when category is other")
    line_items: list[LineItem]
    subtotal: float = Field(description="as printed on the document")
    tax: float = Field(description="as printed on the document")
    total: float = Field(description="as printed on the document, even if it looks wrong")
    low_confidence_fields: list[str] = Field(
        description="names of fields you could not read with certainty, else empty")
    notes: Optional[str] = Field(description="anything a reviewer should know, else null")
