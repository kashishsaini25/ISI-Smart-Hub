"""
Reads product photos from frontend/public/images/products/<category>/
and adds one product per photo to the database.

Safe to run again: existing photos are updated, new photos are added.
Run from the backend folder:  python -m scripts.import_products
"""

from pathlib import Path

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Product

PROJECT_ROOT = Path(__file__).resolve().parents[2]
PRODUCTS_DIR = PROJECT_ROOT / "frontend" / "public" / "images" / "products"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

# folder name (small letters) -> (category shown on website, design code prefix, singular label)
CATEGORIES = {
    "3d-wall-panels": ("3D Wall Panels", "WP", "3D Wall Panel"),
    "ceiling-tiles": ("Ceiling Tiles", "CT", "Ceiling Tile"),
    "indoor-tiles": ("Indoor Tiles", "IT", "Indoor Tile"),
    "outdoor-tiles": ("Outdoor Tiles", "OT", "Outdoor Tile"),
    "parking-tiles": ("Parking Tiles", "PT", "Parking Tile"),
    "sandstone-tiles": ("Sandstone Tiles", "ST", "Sandstone Tile"),
    "moulds": ("Moulds", None, None),
    "tile-machines": ("Tile Machines", None, None),
    "oxide-colours": ("Oxide Colours", None, None),
    "construction-chemicals": ("Construction Chemicals", None, None),
}


def nice_title(text: str) -> str:
    """'phool-patti-12x12' -> 'Phool Patti 12x12'"""
    words = text.replace("_", " ").replace("-", " ").split()
    return " ".join(w if any(ch.isdigit() for ch in w) else w.capitalize() for w in words)


def make_name(stem: str, category_info: tuple) -> tuple[str, str | None]:
    """Return (product name, design code) from a file name."""
    _, prefix, singular = category_info
    if prefix and stem.lower().startswith(prefix.lower() + "-"):
        number = stem.split("-", 1)[1]
        code = f"{prefix}-{number}"
        return f"{singular} · Design {code}", code
    return nice_title(stem), None


def main() -> None:
    if not PRODUCTS_DIR.exists():
        print(f"Folder not found: {PRODUCTS_DIR}")
        return

    added = updated = 0
    db = SessionLocal()
    try:
        for folder in sorted(PRODUCTS_DIR.iterdir()):
            if not folder.is_dir():
                continue

            slug = folder.name.lower()          # '3D-wall-panels' -> '3d-wall-panels'
            info = CATEGORIES.get(slug)
            if info is None:
                print(f"⚠ Skipping unknown folder '{folder.name}' (check the spelling)")
                continue

            count = 0
            for photo in sorted(folder.iterdir()):
                if photo.suffix.lower() not in IMAGE_EXTENSIONS:
                    continue

                # keep the real folder/file name in the link so the photo always loads
                image_url = f"/images/products/{folder.name}/{photo.name}"
                name, code = make_name(photo.stem, info)

                product = db.scalar(select(Product).where(Product.image_url == image_url))
                if product:
                    product.name = name
                    product.code = code
                    product.category = info[0]
                    product.category_slug = slug
                    updated += 1
                else:
                    db.add(
                        Product(
                            name=name,
                            code=code,
                            category=info[0],
                            category_slug=slug,
                            image_url=image_url,
                        )
                    )
                    added += 1
                count += 1

            print(f"  {info[0]}: {count} photos")

        db.commit()
    finally:
        db.close()

    print(f"✅ Done. Added {added} new products, updated {updated} existing ones.")


if __name__ == "__main__":
    main()