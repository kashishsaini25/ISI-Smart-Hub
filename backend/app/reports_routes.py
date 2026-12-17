"""
Sales reports for the owner: how much was sold, received and is still pending,
which products and customers matter most, and how entries were made (photo / voice / typing).
"""

from collections import defaultdict
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.auth import get_current_admin
from app.database import get_db
from app.models import Entry, EntryItem

router = APIRouter(prefix="/admin/reports", tags=["Reports"], dependencies=[Depends(get_current_admin)])

IST = timezone(timedelta(hours=5, minutes=30))  # dates are counted in Indian time
ALLOWED_DAYS = (7, 30, 90, 365)


class Totals(BaseModel):
    sales_count: int
    sales_amount: float
    received: float
    pending: float
    pieces_sold: int
    pieces_added: int  # stock in
    customers: int


class DayPoint(BaseModel):
    day: date
    amount: float
    pieces: int
    bills: int


class TopProduct(BaseModel):
    product_id: int | None
    name: str
    code: str | None
    category: str | None
    pieces: int
    amount: float


class TopCustomer(BaseModel):
    customer_id: int
    name: str | None
    city: str | None
    bills: int
    amount: float
    pending: float


class CategoryShare(BaseModel):
    category: str
    pieces: int
    amount: float


class ReportOut(BaseModel):
    days: int
    start: date
    end: date
    totals: Totals
    daily: list[DayPoint]
    top_products: list[TopProduct]
    top_customers: list[TopCustomer]
    categories: list[CategoryShare]
    sources: dict[str, int]  # photo / voice / text


def _f(value) -> float:
    return float(value or 0)


def _ist_day(dt: datetime) -> date:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST).date()


@router.get("", response_model=ReportOut)
def get_report(days: int = Query(30), db: Session = Depends(get_db)):
    if days not in ALLOWED_DAYS:
        days = 30
    today = datetime.now(IST).date()
    start = today - timedelta(days=days - 1)
    since = datetime.combine(start, datetime.min.time(), tzinfo=IST)

    entries = db.scalars(
        select(Entry)
        .options(selectinload(Entry.customer), selectinload(Entry.items).selectinload(EntryItem.product))
        .where(Entry.status == "confirmed", Entry.confirmed_at >= since)
    ).all()

    daily = {start + timedelta(days=i): {"amount": 0.0, "pieces": 0, "bills": 0} for i in range(days)}
    products: dict = defaultdict(lambda: {"pieces": 0, "amount": 0.0})
    customers: dict = defaultdict(lambda: {"bills": 0, "amount": 0.0, "pending": 0.0})
    categories: dict = defaultdict(lambda: {"pieces": 0, "amount": 0.0})
    sources: dict = defaultdict(int)
    totals = {"sales_count": 0, "sales_amount": 0.0, "received": 0.0, "pending": 0.0, "pieces_sold": 0, "pieces_added": 0}

    for e in entries:
        sources[e.source or "text"] += 1
        pieces = sum(item.quantity for item in e.items)

        if e.entry_type == "stock_in":
            totals["pieces_added"] += pieces
            continue

        amount = _f(e.total_amount) or sum(_f(item.amount) for item in e.items)
        paid = amount if e.payment_status == "paid" else min(_f(e.amount_paid), amount)
        pending = max(0.0, amount - paid)

        totals["sales_count"] += 1
        totals["sales_amount"] += amount
        totals["received"] += paid
        totals["pending"] += pending
        totals["pieces_sold"] += pieces

        day = _ist_day(e.confirmed_at)
        if day in daily:
            daily[day]["amount"] += amount
            daily[day]["pieces"] += pieces
            daily[day]["bills"] += 1

        if e.customer:
            c = customers[e.customer.id]
            c["name"], c["city"] = e.customer.name, e.customer.city
            c["bills"] += 1
            c["amount"] += amount
            c["pending"] += pending

        for item in e.items:
            p = item.product
            key = p.id if p else f"raw:{item.raw_description}"
            row = products[key]
            row.update(
                product_id=p.id if p else None,
                name=p.name if p else (item.raw_description or "Item"),
                code=p.code if p else None,
                category=p.category if p else None,
            )
            row["pieces"] += item.quantity
            row["amount"] += _f(item.amount)
            cat = categories[p.category if p else "Other"]
            cat["pieces"] += item.quantity
            cat["amount"] += _f(item.amount)

    top_products = sorted(products.values(), key=lambda r: (r["pieces"], r["amount"]), reverse=True)[:10]
    top_customers = sorted(
        ({"customer_id": cid, **c} for cid, c in customers.items()), key=lambda r: r["amount"], reverse=True
    )[:10]
    category_list = sorted(
        ({"category": name, **v} for name, v in categories.items()), key=lambda r: r["pieces"], reverse=True
    )

    return ReportOut(
        days=days,
        start=start,
        end=today,
        totals=Totals(**totals, customers=len(customers)),
        daily=[DayPoint(day=d, **v) for d, v in daily.items()],
        top_products=[TopProduct(**r) for r in top_products],
        top_customers=[TopCustomer(**r) for r in top_customers],
        categories=[CategoryShare(**r) for r in category_list],
        sources={k: sources.get(k, 0) for k in ("photo", "voice", "text")},
    )