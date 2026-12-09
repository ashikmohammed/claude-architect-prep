from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field

class Category(str, Enum):
    goods = "goods"
    services = "services"
    other = "other"  # use with category_detail instead of a wrong fit

class LineItem(BaseModel):
    description: str
    quantity: float
    unit_price: float
    amount: float

class Invoice(BaseModel):
    vendor: str
    invoice_number: str
    issue_date: str = Field(description="YYYY-MM-DD")
    po_number: Optional[str] = Field(
        default=None, description="null if the document has no PO number")
    category: Category
    category_detail: Optional[str] = None
    line_items: list[LineItem]
    subtotal: float
    tax: float
    total: float
    stated_total_page: Optional[int] = None  # where the total was found
    low_confidence_fields: list[str] = Field(
        default_factory=list, description="fields you could not read with certainty")
