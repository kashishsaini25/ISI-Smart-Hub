"""
Smart entries: create a 'waiting for review' entry from the AI's answer,
then confirm it (stock + customer + history) or cancel it (stock back).
"""

from collections import defaultdict
from datetime import date, datetime, timezone
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.ai_reader import ExtractedEntry
from app.matcher import ProductMatcher, alias_key, has_design_code
from app.models import Customer, Entry, EntryItem, Product, ProductAlias, StockMovement
from app.schemas import CustomerIn, EntryReview

VALID_PAYMENT = {"paid", "unpaid", "partial"}


class EntryError(Exception):
    """A business-rule problem with a clear message for the owner."""


# ---------- small helpers ----------
def _dec(value) -> Decimal | None:
    return None if value is None else Decimal(str(value))


def _parse_date(value: str | None) -> date | None:
    try:
        return date.fromisoformat(value) if value else None
    except ValueError:
        return None


def _clean_phone(phone: str | None) -> str | None:
    digits = "".join(ch for ch in (phone or "") if ch.isdigit())
    return digits[-10:] if len(digits) >= 10 else None


def _now() -> datetime:
    return datetime.now(timezone.utc)


# ---------- 1. Create a pending entry from the AI's answer ----------
def create_pending_entry(
    db: Session,
    extracted: ExtractedEntry,
    source: str,
    raw_text: str | None = None,
    file_path: str | None = None,
) -> Entry:
    matcher = ProductMatcher(db)
    entry = Entry(
        entry_type=extracted.entry_type,
        source=source,
        status="pending_review",
        bill_number=(extracted.bill_number or "").strip() or None,
        bill_date=_parse_date(extracted.bill_date),
        payment_status=extracted.payment_status if extracted.payment_status in VALID_PAYMENT else None,
        amount_paid=_dec(extracted.amount_paid) or Decimal("0"),
        total_amount=_dec(extracted.total_amount),
        raw_text=raw_text,
        file_path=file_path,
        ai_output=extracted.model_dump(),
    )
    for item in extracted.items:
        product_id, confidence = matcher.match(item.description, item.product_id)
        quantity = item.quantity if item.quantity and item.quantity > 0 else 1
        entry.items.append(
            EntryItem(
                product_id=product_id,
                raw_description=item.description or "(unreadable)",
                quantity=quantity,
                unit=item.unit,
                rate=_dec(item.rate),
                amount=_dec(item.amount),
                match_confidence=Decimal(str(confidence)),
            )
        )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


# ---------- 2. Confirm (after the owner reviewed it) ----------
def _upsert_customer(db: Session, data: CustomerIn | None) -> Customer | None:
    if data is None or not ((data.name or "").strip() or data.phone):
        return None
    name = (data.name or "").strip() or None
    phone = _clean_phone(data.phone)
    city = (data.city or "").strip() or None
    gstin = (data.gstin or "").strip().upper() or None

    customer = None
    if phone:
        customer = db.scalar(select(Customer).where(Customer.phone == phone))
    if customer is None and name:
        query = select(Customer).where(func.lower(Customer.name) == name.lower())
        if city:
            query = query.where(func.lower(Customer.city) == city.lower())
        customer = db.scalars(query).first()

    if customer is None:
        customer = Customer(name=name or "Unknown", phone=phone, city=city, gstin=gstin)
        db.add(customer)
    else:
        customer.name = name or customer.name
        customer.phone = customer.phone or phone
        customer.city = city or customer.city
        customer.gstin = gstin or customer.gstin
    db.flush()
    return customer


def _learn_aliases(db: Session, review: EntryReview) -> None:
    seen: set[str] = set()
    for item in review.items:
        if item.product_id is None or has_design_code(item.raw_description):
            continue
        key = alias_key(item.raw_description)
        if len(key) < 5 or key in seen:
            continue
        seen.add(key)
        alias = db.scalar(select(ProductAlias).where(ProductAlias.alias == key))
        if alias:
            alias.product_id = item.product_id
        else:
            db.add(ProductAlias(alias=key, product_id=item.product_id))


def _apply_stock(db: Session, entry: Entry, quantities: dict[int, int], sign: int, reason: str) -> None:
    """sign = -1 takes stock out, +1 puts stock in. Checks stock never goes below zero."""
    products = {
        p.id: p
        for p in db.scalars(
            select(Product).where(Product.id.in_(sorted(quantities))).with_for_update()
        ).all()
    }
    missing = set(quantities) - set(products)
    if missing:
        raise EntryError(f"Product(s) not found: {sorted(missing)}")

    for product_id, qty in quantities.items():
        product = products[product_id]
        if sign < 0 and product.current_stock < qty:
            raise EntryError(
                f"Not enough stock for '{product.name}': stock is {product.current_stock}, "
                f"this needs {qty}. Update the stock first or correct the quantity."
            )

    for product_id, qty in quantities.items():
        product = products[product_id]
        product.current_stock += sign * qty
        db.add(
            StockMovement(
                product_id=product_id,
                entry_id=entry.id,
                change=sign * qty,
                reason=reason,
                stock_after=product.current_stock,
            )
        )


def confirm_entry(db: Session, entry_id: int, review: EntryReview) -> Entry:
    entry = db.get(Entry, entry_id, with_for_update=True)
    if entry is None:
        raise EntryError("Entry not found")
    if entry.status != "pending_review":
        raise EntryError("This entry is already confirmed or cancelled")
    if not review.items:
        raise EntryError("Add at least one item")
    for item in review.items:
        if item.product_id is None:
            raise EntryError(f"Please choose the product for '{item.raw_description}'")

    is_sale = review.entry_type == "sale"
    bill_number = (review.bill_number or "").strip() or None

    # Same bill can't be counted twice
    if is_sale and bill_number:
        duplicate = db.scalar(
            select(Entry.id).where(
                func.lower(Entry.bill_number) == bill_number.lower(),
                Entry.entry_type == "sale",
                Entry.status == "confirmed",
                Entry.id != entry.id,
            )
        )
        if duplicate:
            raise EntryError(f"Bill {bill_number} is already confirmed (entry #{duplicate}). It won't be counted twice.")

    try:
        customer = _upsert_customer(db, review.customer) if is_sale else None

        # Total quantity per product
        quantities: dict[int, int] = defaultdict(int)
        for item in review.items:
            quantities[item.product_id] += item.quantity

        _apply_stock(db, entry, quantities, sign=-1 if is_sale else 1, reason="sale" if is_sale else "stock_in")

        # Replace the lines with the owner-checked version
        entry.items.clear()
        for item in review.items:
            entry.items.append(
                EntryItem(
                    product_id=item.product_id,
                    raw_description=item.raw_description,
                    quantity=item.quantity,
                    unit=item.unit,
                    rate=item.rate,
                    amount=item.amount,
                    match_confidence=Decimal("1"),
                )
            )

        _learn_aliases(db, review)

        entry.entry_type = review.entry_type
        entry.bill_number = bill_number
        entry.bill_date = review.bill_date
        entry.customer_id = customer.id if customer else None
        entry.payment_status = review.payment_status if is_sale else None
        entry.amount_paid = review.amount_paid
        entry.total_amount = review.total_amount
        entry.status = "confirmed"
        entry.confirmed_at = _now()

        if customer:
            when = (
                datetime(review.bill_date.year, review.bill_date.month, review.bill_date.day, 12, tzinfo=timezone.utc)
                if review.bill_date
                else _now()
            )
            if customer.last_purchase_at is None or when > customer.last_purchase_at:
                customer.last_purchase_at = when

        db.commit()
    except EntryError:
        db.rollback()
        raise
    except IntegrityError:
        db.rollback()
        raise EntryError("This bill number was already confirmed. It won't be counted twice.")

    db.refresh(entry)
    return entry


# ---------- 3. Cancel ----------
def cancel_entry(db: Session, entry_id: int) -> Entry:
    entry = db.get(Entry, entry_id, with_for_update=True)
    if entry is None:
        raise EntryError("Entry not found")
    if entry.status == "cancelled":
        raise EntryError("This entry is already cancelled")

    try:
        if entry.status == "confirmed":
            quantities: dict[int, int] = defaultdict(int)
            for item in entry.items:
                if item.product_id:
                    quantities[item.product_id] += item.quantity
            # Undo: a sale puts stock back (+), a stock-in takes it out again (-)
            sign = 1 if entry.entry_type == "sale" else -1
            if quantities:
                _apply_stock(db, entry, quantities, sign=sign, reason="cancel")

        entry.status = "cancelled"
        entry.cancelled_at = _now()
        db.commit()
    except EntryError:
        db.rollback()
        raise

    db.refresh(entry)
    return entry


# ---------- Shape an entry for the owner panel ----------
def entry_to_out(entry: Entry) -> dict:
    ai = entry.ai_output or {}
    if entry.customer:
        customer = {
            "name": entry.customer.name,
            "phone": entry.customer.phone,
            "city": entry.customer.city,
            "gstin": entry.customer.gstin,
        }
    else:
        draft = {
            "name": ai.get("customer_name"),
            "phone": ai.get("customer_phone"),
            "city": ai.get("customer_city"),
            "gstin": ai.get("customer_gstin"),
        }
        customer = draft if any(draft.values()) else None

    return {
        "id": entry.id,
        "entry_type": entry.entry_type,
        "source": entry.source,
        "status": entry.status,
        "bill_number": entry.bill_number,
        "bill_date": entry.bill_date,
        "payment_status": entry.payment_status,
        "amount_paid": entry.amount_paid,
        "total_amount": entry.total_amount,
        "raw_text": entry.raw_text,
        "notes": ai.get("notes"),
        "customer_id": entry.customer_id,
        "customer": customer,
        "created_at": entry.created_at,
        "confirmed_at": entry.confirmed_at,
        "cancelled_at": entry.cancelled_at,
        "items": [
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product.name if item.product else None,
                "product_code": item.product.code if item.product else None,
                "current_stock": item.product.current_stock if item.product else None,
                "raw_description": item.raw_description,
                "quantity": item.quantity,
                "unit": item.unit,
                "rate": item.rate,
                "amount": item.amount,
                "match_confidence": item.match_confidence,
            }
            for item in entry.items
        ],
    }