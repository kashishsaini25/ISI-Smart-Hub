from decimal import Decimal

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


# ---------- Owner panel ----------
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