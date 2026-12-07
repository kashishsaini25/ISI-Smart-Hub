"""
Owner-only API: login, full product list (with rates and stock), edit product.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import create_access_token, get_current_admin, verify_password
from app.database import get_db
from app.models import AdminUser, Product
from app.schemas import LoginRequest, ProductAdmin, ProductUpdate, TokenResponse

router = APIRouter(tags=["Owner panel"])

# These columns can never be empty in the database
REQUIRED_FIELDS = {"name", "unit", "current_stock", "low_stock_alert", "is_active"}


@router.post("/auth/login", response_model=TokenResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    username = body.username.strip().lower()
    user = db.scalar(select(AdminUser).where(AdminUser.username == username))

    # Same message for wrong username or wrong password (safer)
    if user is None or not user.is_active or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Wrong username or password")

    return TokenResponse(
        access_token=create_access_token(user),
        username=user.username,
        full_name=user.full_name,
    )


@router.get("/auth/me")
def who_am_i(admin: AdminUser = Depends(get_current_admin)):
    return {"username": admin.username, "full_name": admin.full_name}


@router.get("/admin/products", response_model=list[ProductAdmin])
def admin_list_products(
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    return db.scalars(select(Product).order_by(Product.category, Product.id)).all()


@router.patch("/admin/products/{product_id}", response_model=ProductAdmin)
def admin_update_product(
    product_id: int,
    body: ProductUpdate,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    changes = body.model_dump(exclude_unset=True)
    for field, value in changes.items():
        if isinstance(value, str):
            value = value.strip()
            if value == "":
                value = None
        if value is None and field in REQUIRED_FIELDS:
            raise HTTPException(status_code=400, detail=f"'{field}' cannot be empty")
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product