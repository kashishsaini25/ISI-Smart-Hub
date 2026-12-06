from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Product
from app.schemas import ProductPublic

app = FastAPI(
    title="ISI Smart Hub API",
    description="Backend for ISI (Indian Silicon Industry): catalog, AI assistant, billing, stock and reminders",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # the website address (we'll add the live one later)
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Welcome to ISI Smart Hub API"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/products", response_model=list[ProductPublic])
def list_products(category: str | None = None, db: Session = Depends(get_db)):
    query = select(Product).where(Product.is_active.is_(True))
    if category:
        query = query.where(Product.category == category)
    return db.scalars(query.order_by(Product.id)).all()


@app.get("/products/{product_id}", response_model=ProductPublic)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    return product