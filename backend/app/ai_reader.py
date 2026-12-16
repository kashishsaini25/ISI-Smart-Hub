"""
AI reader: turns a bill photo/PDF or a typed/spoken sentence into structured data,
using Google Gemini. Retries automatically when Google is busy or slow, and switches
to a backup model if needed.
"""

import json
import os
import time
from datetime import date

import httpx
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import SessionLocal  # noqa: F401  (also loads the .env file)
from app.models import Product

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
GEMINI_FALLBACK_MODEL = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.6-flash")

REQUEST_TIMEOUT_SECONDS = 90   # give up on one request after this long
ATTEMPTS_PER_MODEL = 3
WAIT_SECONDS = [2, 5, 10]      # wait times between retries

# Google error codes that mean "busy / slow, try again"
TEMPORARY_ERROR_CODES = {429, 500, 502, 503, 504}

_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is missing. Add it to backend/.env")
    if _client is None:
        _client = genai.Client(
            api_key=GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=REQUEST_TIMEOUT_SECONDS * 1000),  # milliseconds
        )
    return _client


# ---------- The shape of the answer we want from the AI ----------
class ExtractedItem(BaseModel):
    description: str = Field(description="The item exactly as written on the bill or as said by the user")
    quantity: int | None = Field(description="Number of units as a whole number")
    unit: str | None = Field(description="piece, set, bale, drum, kg, bag, etc. Null if not given")
    rate: float | None = Field(description="Price per unit if shown, else null")
    amount: float | None = Field(description="Line total if shown, else null")
    product_id: int | None = Field(
        description="id from the ISI product list ONLY if clearly the same product, else null"
    )


class ExtractedEntry(BaseModel):
    entry_type: str = Field(description="'sale' (sold to a customer) or 'stock_in' (made/received/bought)")
    bill_number: str | None = Field(description="Bill or invoice number if shown")
    bill_date: str | None = Field(description="Date in YYYY-MM-DD format")
    customer_name: str | None = Field(description="Customer or party name")
    customer_phone: str | None = Field(description="10-digit mobile number, digits only")
    customer_city: str | None = Field(description="City or village of the customer")
    customer_gstin: str | None = Field(description="Customer GSTIN if printed on the bill")
    payment_status: str | None = Field(description="'paid', 'unpaid', 'partial', or null if not mentioned")
    amount_paid: float | None = Field(description="Amount already paid, if mentioned")
    total_amount: float | None = Field(description="Bill grand total, if shown")
    items: list[ExtractedItem]
    notes: str | None = Field(description="Anything unclear that the owner should double-check")


INSTRUCTIONS = """You are the data-entry assistant for ISI (Indian Silicon Industry), an Indian business
that sells paver and tile moulds, 3D wall panel moulds, tile making machines, oxide colours and
construction chemicals.

Convert the input into structured data. The input can be a printed bill, a HANDWRITTEN bill-book page,
a PDF, or a Hindi / English / Hinglish sentence (typed or spoken).

Rules:
- entry_type: "sale" if goods were sold or given to a customer. "stock_in" if goods were made,
  received or bought (stock goes up). The owner selected: {hint}. Use that unless the input clearly says otherwise.
- items: one entry per product line. description = exactly as written or said.
  quantity = whole number of units (e.g. "2 dozen" = 24, "sau" = 100, "pachas" = 50).
- product_id: pick from the ISI product list below ONLY when you are confident it is the same product.
  Design codes like WP-07, OT-12, PT-03 are strong signals. Otherwise use null.
- Numbers: plain numbers only, no commas and no ₹ sign.
- Dates: output YYYY-MM-DD. Indian bills write dates as DD/MM/YYYY. Today is {today}.
  "aaj" = today. "kal" in past tense = yesterday.
- customer_phone: 10 digits only (remove +91, spaces and dashes).
- payment_status: "paid"; "unpaid" for words like baaki, udhaar, credit, pending; "partial" if part was paid;
  null if nothing is mentioned.
- NEVER invent data. If something is unreadable or you are unsure, use null and explain in notes.

ISI product list (id | code | name | category):
{catalog}
"""


def build_catalog(db: Session) -> str:
    """A short text list of all products, so the AI can match items."""
    products = db.scalars(select(Product).order_by(Product.category, Product.id)).all()
    return "\n".join(f"{p.id} | {p.code or '-'} | {p.name} | {p.category}" for p in products)


def _parse(raw_json: str, hint: str) -> ExtractedEntry:
    """Read the AI's JSON safely, filling any missing fields with null."""
    data = json.loads(raw_json)
    for key in ExtractedEntry.model_fields:
        data.setdefault(key, None)
    items = data.get("items") or []
    for item in items:
        for key in ExtractedItem.model_fields:
            item.setdefault(key, None)
        item["description"] = item.get("description") or ""
    data["items"] = items
    if data.get("entry_type") not in ("sale", "stock_in"):
        data["entry_type"] = hint
    return ExtractedEntry.model_validate(data)


def _is_temporary(error: Exception) -> bool:
    """Busy/slow servers, too many requests, timeouts and network blips are worth retrying."""
    if isinstance(error, errors.APIError):
        return error.code in TEMPORARY_ERROR_CODES
    return isinstance(error, (httpx.TimeoutException, httpx.NetworkError))


def _generate(parts: list, catalog: str, hint: str) -> ExtractedEntry:
    prompt = INSTRUCTIONS.format(hint=hint, today=date.today().isoformat(), catalog=catalog)
    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=ExtractedEntry,
    )

    models_to_try = [GEMINI_MODEL]
    if GEMINI_FALLBACK_MODEL and GEMINI_FALLBACK_MODEL != GEMINI_MODEL:
        models_to_try.append(GEMINI_FALLBACK_MODEL)

    last_error: Exception | None = None
    for model in models_to_try:
        for attempt in range(ATTEMPTS_PER_MODEL):
            try:
                print(f"[AI] Asking {model} (attempt {attempt + 1})...")
                response = _get_client().models.generate_content(
                    model=model,
                    contents=[prompt, *parts],
                    config=config,
                )
                if not response.text:
                    raise RuntimeError("The AI returned an empty answer.")
                return _parse(response.text, hint)
            except (errors.APIError, httpx.TimeoutException, httpx.NetworkError) as error:
                last_error = error
                if not _is_temporary(error):
                    raise  # a real problem (wrong key, bad file...): stop now
                wait = WAIT_SECONDS[min(attempt, len(WAIT_SECONDS) - 1)]
                reason = getattr(error, "code", None) or type(error).__name__
                print(f"[AI] {model} busy or slow ({reason}), retrying in {wait}s...")
                time.sleep(wait)
        print(f"[AI] {model} still not responding, switching to the backup model...")

    raise RuntimeError("The AI service is busy right now. Please try again in a minute.") from last_error


def read_document(file_bytes: bytes, mime_type: str, catalog: str, hint: str = "sale") -> ExtractedEntry:
    """Read a bill photo (jpg/png/webp) or PDF."""
    part = types.Part.from_bytes(data=file_bytes, mime_type=mime_type)
    return _generate([part, "Read this bill."], catalog, hint)


def read_text(text: str, catalog: str, hint: str = "sale") -> ExtractedEntry:
    """Read a typed sentence or a voice transcript (Hindi/English/Hinglish)."""
    return _generate([f"Owner's note:\n{text}"], catalog, hint)