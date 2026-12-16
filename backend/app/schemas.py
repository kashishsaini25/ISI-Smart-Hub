from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# ---------- Public (customers) ----------
class ProductPublic(BaseModel):
    """What customers see. Rates and stock stay private for the owner panel."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    code: str | None
    category: str
    category_slug: str | None
    size: str | None
    unit: str
    description: str | None
    image_url: str | None


# ---------- Owner login ----------
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str
    full_name: str | None


# ---------- Owner panel: products ----------
class ProductAdmin(BaseModel):
    """Everything about a product, including private rate and stock."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    code: str | None
    category: str
    category_slug: str | None
    size: str | None
    price: Decimal | None
    unit: str
    current_stock: int
    low_stock_alert: int
    description: str | None
    image_url: str | None
    is_active: bool


class ProductUpdate(BaseModel):
    """Fields the owner can edit. Only the fields sent are changed."""

    name: str | None = None
    size: str | None = None
    price: Decimal | None = Field(default=None, ge=0)
    unit: str | None = None
    current_stock: int | None = Field(default=None, ge=0)
    low_stock_alert: int | None = Field(default=None, ge=0)
    description: str | None = None
    is_active: bool | None = None


# ---------- Owner panel: smart entries (sale / stock-in) ----------
EntryType = Literal["sale", "stock_in"]
PaymentStatus = Literal["paid", "unpaid", "partial"]


class TextEntryRequest(BaseModel):
    """A typed sentence or a voice transcript."""

    text: str = Field(min_length=3, max_length=2000)
    entry_type: EntryType = "sale"


class CustomerIn(BaseModel):
    name: str | None = None
    phone: str | None = None
    city: str | None = None
    gstin: str | None = None


class EntryItemIn(BaseModel):
    """One line after the owner has reviewed it."""

    raw_description: str
    product_id: int | None
    quantity: int = Field(gt=0)
    unit: str | None = None
    rate: Decimal | None = Field(default=None, ge=0)
    amount: Decimal | None = Field(default=None, ge=0)


class EntryReview(BaseModel):
    """The final, owner-checked version of an entry, sent with 'Confirm'."""

    entry_type: EntryType
    bill_number: str | None = None
    bill_date: date | None = None
    payment_status: PaymentStatus | None = None
    amount_paid: Decimal = Field(default=Decimal("0"), ge=0)
    total_amount: Decimal | None = Field(default=None, ge=0)
    customer: CustomerIn | None = None
    items: list[EntryItemIn]


class EntryItemOut(BaseModel):
    id: int
    product_id: int | None
    product_name: str | None
    product_code: str | None
    current_stock: int | None
    raw_description: str
    quantity: int
    unit: str | None
    rate: Decimal | None
    amount: Decimal | None
    match_confidence: Decimal | None


class EntryOut(BaseModel):
    id: int
    entry_type: str
    source: str
    status: str
    bill_number: str | None
    bill_date: date | None
    payment_status: str | None
    amount_paid: Decimal
    total_amount: Decimal | None
    raw_text: str | None
    notes: str | None
    customer_id: int | None
    customer: CustomerIn | None
    created_at: datetime
    confirmed_at: datetime | None
    cancelled_at: datetime | None
    items: list[EntryItemOut]