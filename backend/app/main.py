import os

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.admin_routes import router as admin_router
from app.assistant import router as assistant_router
from app.database import get_db
from app.entries_routes import router as entries_router
from app.reminders_routes import router as reminders_router
from app.reports_routes import router as reports_router
from app.models import Product
from app.photo_search import router as photo_search_router
from app.schemas import ProductPublic

app = FastAPI(
    title="ISI Smart Hub API",
    description="Backend for ISI (Indian Silicon Industry): catalog, owner panel, stock, smart entries, reminders, reports, customer assistant and photo search",
    version="1.0.0",
)

# Website addresses allowed to call this API.
# Locally: localhost. Live: set ALLOWED_ORIGINS on the server (comma-separated).
allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Owner-only routes
app.include_router(admin_router)    # login, stock manager
app.include_router(entries_router)  # smart entries (AI bills, voice, typed)
app.include_router(reminders_router)  # low stock, payment due, repeat orders
app.include_router(reports_router)  # sales reports

# Public routes
app.include_router(assistant_router)  # "Ask ISI" chat for customers
app.include_router(photo_search_router)  # find designs from a customer photo


@app.get("/")
def home():
    return {"message": "Welcome to ISI Smart Hub API"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/health/db")
def health_db(db: Session = Depends(get_db)):
    """Touches the database so the free Supabase project never pauses."""
    db.execute(text("select 1"))
    return {"status": "ok", "database": "awake"}


@app.get("/products", response_model=list[ProductPublic])
def list_products(category: str | None = None, db: Session = Depends(get_db)):
    query = select(Product).where(Product.is_active.is_(True))
    if category:
        query = query.where(Product.category_slug == category)
    return db.scalars(query.order_by(Product.category, Product.id)).all()


@app.get("/products/{product_id}", response_model=ProductPublic)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    return product