"""
Reminders for the owner:
  1. Low stock      -> products at or below their alert level
  2. Payment due    -> confirmed sales that are still unpaid / partly paid
  3. Repeat order   -> customers who have not bought for REORDER_DAYS days
"""

import os
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.auth import get_current_admin
from app.database import get_db
from app.models import Customer, Entry, EntryItem, Product

router = APIRouter(
    prefix="/admin/reminders",
    tags=["Reminders"],
    dependencies=[Depends(get_current_admin)],
)

REORDER_DAYS = int(os.getenv("REORDER_DAYS", "15"))
PAYMENT_GRACE_DAYS = int(os.getenv("PAYMENT_GRACE_DAYS", "7"))
UNPAID_STATUSES = ["unpaid", "partial"]


# ---------------- Response shapes ----------------
class LowStockItem(BaseModel):
    product_id: int
    name: str
    code: str | None
    category: str | None
    current_stock: int
    low_stock_alert: int
    unit: str | None
    out_of_stock: bool


class PaymentReminder(BaseModel):
    entry_id: int
    bill_number: str | None
    bill_date: str | None
    customer_id: int | None
    customer_name: str | None
    phone: str | None
    city: str | None
    total_amount: float | None
    amount_paid: float | None
    amount_due: float | None
    days_since_sale: int | None
    overdue: bool
    payment_status: str


class RepeatOrderReminder(BaseModel):
    customer_id: int
    name: str | None
    phone: str | None
    city: str | None
    last_purchase_at: datetime
    days_since: int
    last_items: list[str]


class ReminderSettings(BaseModel):
    reorder_days: int
    payment_grace_days: int


class RemindersOut(BaseModel):
    settings: ReminderSettings
    low_stock: list[LowStockItem]
    payments: list[PaymentReminder]
    repeat_orders: list[RepeatOrderReminder]


class MarkPaidRequest(BaseModel):
    # Leave empty = fully paid. Give a number = this much was paid now.
    amount: float | None = Field(default=None, gt=0)


# ---------------- Helpers ----------------
def _as_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def _days_since(dt: datetime | None, now: datetime) -> int | None:
    dt = _as_utc(dt)
    if dt is None:
        return None
    return max(0, (now - dt).days)


def _to_float(value) -> float | None:
    return None if value is None else float(value)


def _to_decimal(value) -> Decimal:
    return Decimal(str(value or 0))


# ---------------- Builders ----------------
def _low_stock(db: Session) -> list[LowStockItem]:
    products = db.scalars(
        select(Product)
        .where(Product.is_active.is_(True), Product.current_stock <= Product.low_stock_alert)
        .order_by(Product.current_stock, Product.category, Product.id)
    ).all()
    return [
        LowStockItem(
            product_id=p.id,
            name=p.name,
            code=p.code,
            category=p.category,
            current_stock=p.current_stock,
            low_stock_alert=p.low_stock_alert,
            unit=p.unit,
            out_of_stock=p.current_stock <= 0,
        )
        for p in products
    ]


def _payments(db: Session, now: datetime) -> list[PaymentReminder]:
    entries = db.scalars(
        select(Entry)
        .options(selectinload(Entry.customer))
        .where(
            Entry.entry_type == "sale",
            Entry.status == "confirmed",
            Entry.payment_status.in_(UNPAID_STATUSES),
        )
    ).all()

    result = []
    for e in entries:
        due = None
        if e.total_amount is not None:
            due = float(_to_decimal(e.total_amount) - _to_decimal(e.amount_paid))
        days = _days_since(e.confirmed_at or e.created_at, now)
        c = e.customer
        result.append(
            PaymentReminder(
                entry_id=e.id,
                bill_number=e.bill_number,
                bill_date=str(e.bill_date) if e.bill_date else None,
                customer_id=c.id if c else None,
                customer_name=c.name if c else None,
                phone=c.phone if c else None,
                city=c.city if c else None,
                total_amount=_to_float(e.total_amount),
                amount_paid=_to_float(e.amount_paid),
                amount_due=due,
                days_since_sale=days,
                overdue=days is not None and days >= PAYMENT_GRACE_DAYS,
                payment_status=e.payment_status or "unpaid",
            )
        )
    result.sort(key=lambda r: r.days_since_sale or 0, reverse=True)  # oldest first
    return result


def _repeat_orders(db: Session, now: datetime) -> list[RepeatOrderReminder]:
    cutoff = now - timedelta(days=REORDER_DAYS)
    customers = db.scalars(select(Customer).where(Customer.last_purchase_at.is_not(None))).all()

    result = []
    for c in customers:
        last_at = _as_utc(c.last_purchase_at)
        if last_at is None or last_at > cutoff:
            continue

        last_entry = db.scalars(
            select(Entry)
            .options(selectinload(Entry.items).selectinload(EntryItem.product))
            .where(
                Entry.customer_id == c.id,
                Entry.entry_type == "sale",
                Entry.status == "confirmed",
            )
            .order_by(Entry.confirmed_at.desc())
            .limit(1)
        ).first()

        last_items = []
        if last_entry:
            for item in last_entry.items:
                last_items.append(item.product.name if item.product else (item.raw_description or "Item"))

        result.append(
            RepeatOrderReminder(
                customer_id=c.id,
                name=c.name,
                phone=c.phone,
                city=c.city,
                last_purchase_at=last_at,
                days_since=_days_since(last_at, now) or 0,
                last_items=last_items,
            )
        )
    result.sort(key=lambda r: r.days_since, reverse=True)
    return result


# ---------------- Routes ----------------
@router.get("", response_model=RemindersOut)
def get_reminders(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    return RemindersOut(
        settings=ReminderSettings(reorder_days=REORDER_DAYS, payment_grace_days=PAYMENT_GRACE_DAYS),
        low_stock=_low_stock(db),
        payments=_payments(db, now),
        repeat_orders=_repeat_orders(db, now),
    )


@router.post("/payments/{entry_id}/mark-paid")
def mark_paid(entry_id: int, body: MarkPaidRequest | None = None, db: Session = Depends(get_db)):
    entry = db.get(Entry, entry_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Entry not found")
    if entry.entry_type != "sale" or entry.status != "confirmed":
        raise HTTPException(status_code=400, detail="Only confirmed sales can be marked as paid")

    total = entry.total_amount
    if body is None or body.amount is None:
        # Fully paid
        entry.payment_status = "paid"
        if total is not None:
            entry.amount_paid = total
    else:
        new_paid = _to_decimal(entry.amount_paid) + _to_decimal(body.amount)
        if total is not None and new_paid >= _to_decimal(total):
            entry.payment_status = "paid"
            entry.amount_paid = total
        else:
            entry.payment_status = "partial"
            entry.amount_paid = new_paid

    db.commit()
    return {
        "entry_id": entry.id,
        "payment_status": entry.payment_status,
        "amount_paid": _to_float(entry.amount_paid),
    }