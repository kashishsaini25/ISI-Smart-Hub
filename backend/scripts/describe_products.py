"""
Builds the photo-search index: the AI looks at every product photo ONCE and
writes a short description of how it looks (pattern, shape, colours).
The result is saved in backend/app/visual_index.json and used by photo search.

Run from the backend folder (with venv on):
    python -m scripts.describe_products

Safe to stop and run again: products already described are skipped.
Run it again whenever you add new product photos.
"""

import json
import mimetypes
import os
import time
from pathlib import Path

from google.genai import errors, types
from pydantic import BaseModel, Field
from sqlalchemy import select

from app.ai_reader import _get_client
from app.database import SessionLocal
from app.models import Product

PROJECT_ROOT = Path(__file__).resolve().parents[2]
PUBLIC_DIR = PROJECT_ROOT / "frontend" / "public"
INDEX_FILE = PROJECT_ROOT / "backend" / "app" / "visual_index.json"

MODEL = os.getenv("ASSISTANT_MODEL") or "gemini-3.1-flash-lite"
WAIT_BETWEEN_PHOTOS = 4  # seconds, to stay inside the free Gemini limits

PROMPT = """This is a product photo from Indian Silicon Industry (ISI), which sells tile/paver moulds,
3D wall panel moulds, tile machines, oxide colours and construction chemicals.
Product name: {name}. Category: {category}.
Describe only what you SEE, in simple English, so a customer's photo can later be matched to it."""


class VisualInfo(BaseModel):
    looks_like: str = Field(description="One sentence (max 25 words) describing how the product looks")
    pattern: str = Field(description="The design pattern in a few words, e.g. 'wavy lines', 'hexagon', 'brick'")
    shape: str = Field(description="Overall shape, e.g. 'square tile', 'I-shaped paver', 'machine', 'powder bag'")
    colors: list[str] = Field(description="Main colours seen")
    keywords: list[str] = Field(description="5 to 8 search words")


def load_index() -> dict:
    if INDEX_FILE.exists():
        return json.loads(INDEX_FILE.read_text(encoding="utf-8"))
    return {}


def save_index(index: dict) -> None:
    INDEX_FILE.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")


def describe(client, product: Product, image_path: Path) -> dict:
    mime = mimetypes.guess_type(image_path.name)[0] or "image/jpeg"
    config = types.GenerateContentConfig(
        response_mime_type="application/json", response_schema=VisualInfo, temperature=0.2
    )
    for attempt in range(4):
        try:
            response = client.models.generate_content(
                model=MODEL,
                contents=[
                    PROMPT.format(name=product.name, category=product.category),
                    types.Part.from_bytes(data=image_path.read_bytes(), mime_type=mime),
                ],
                config=config,
            )
            return json.loads(response.text)
        except errors.APIError as error:
            if error.code in (429, 500, 502, 503, 504) and attempt < 3:
                wait = 15 * (attempt + 1)
                print(f"    busy ({error.code}), waiting {wait}s...")
                time.sleep(wait)
                continue
            raise


def main() -> None:
    client = _get_client()
    index = load_index()
    db = SessionLocal()
    try:
        products = db.scalars(
            select(Product).where(Product.is_active.is_(True), Product.image_url.is_not(None)).order_by(Product.id)
        ).all()
    finally:
        db.close()

    todo = [p for p in products if p.image_url not in index]
    print(f"{len(products)} products with photos, {len(index)} already done, {len(todo)} to describe (model: {MODEL})\n")

    for i, product in enumerate(todo, start=1):
        image_path = PUBLIC_DIR / product.image_url.lstrip("/")
        if not image_path.exists():
            print(f"[{i}/{len(todo)}] {product.name}: photo file not found, skipped")
            continue
        try:
            info = describe(client, product, image_path)
        except Exception as error:
            print(f"[{i}/{len(todo)}] {product.name}: failed ({str(error)[:60]}), skipped")
            continue
        index[product.image_url] = info
        save_index(index)  # save after every photo, so nothing is lost if you stop
        print(f"[{i}/{len(todo)}] {product.name}: {info.get('looks_like', '')[:70]}")
        time.sleep(WAIT_BETWEEN_PHOTOS)

    print(f"\nDone. {len(index)} products in {INDEX_FILE.name}")


if __name__ == "__main__":
    main()