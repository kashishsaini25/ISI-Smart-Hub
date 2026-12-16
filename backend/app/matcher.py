"""
Finds which ISI product a bill line means.

Order (best first):
1. design code in the text (WP-07, ot 5, PT-3)  -> 100%
2. a name learned before ("diamond panel")        -> 95%
3. the AI's own suggestion                         -> 85%
4. similar spelling to a product name              -> up to 90%
"""

import difflib
import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Product, ProductAlias

CODE_PATTERN = re.compile(r"\b(wp|ct|it|ot|pt|st)\s*[-.]?\s*0*(\d{1,3})\b", re.IGNORECASE)

UNIT_WORDS = {
    "piece", "pieces", "pc", "pcs", "pis", "set", "sets", "bale", "bales", "drum", "drums",
    "kg", "kgs", "bag", "bags", "nos", "no", "box", "boxes", "dozen", "sau", "pachas", "x",
}
FILLER_WORDS = {"aur", "and", "diye", "diya", "bane", "bana", "ka", "ki", "ke", "of", "ji"}

MIN_FUZZY_SCORE = 0.75


def normalize(text: str) -> str:
    """'Milano  Mould!!' -> 'milano mould'"""
    cleaned = re.sub(r"[^a-z0-9\u0900-\u097f\s-]", " ", text.lower())
    return " ".join(cleaned.split())


def has_design_code(text: str) -> bool:
    return CODE_PATTERN.search(text) is not None


def alias_key(description: str) -> str:
    """The 'name part' of a line: '50 pcs Diamond Panel' -> 'diamond panel'."""
    words = normalize(description).replace("-", " ").split()
    kept = [w for w in words if not w.isdigit() and w not in UNIT_WORDS and w not in FILLER_WORDS]
    return " ".join(kept)


class ProductMatcher:
    def __init__(self, db: Session):
        products = db.scalars(select(Product)).all()
        self.products = {p.id: p for p in products}
        self.by_code = {p.code.lower(): p.id for p in products if p.code}
        self.names = {p.id: normalize(p.name) for p in products}
        self.aliases = {a.alias: a.product_id for a in db.scalars(select(ProductAlias)).all()}

    def match(self, description: str, ai_product_id: int | None = None) -> tuple[int | None, float]:
        """Return (product_id or None, confidence 0..1)."""
        # 1. Design code
        found = CODE_PATTERN.search(description)
        if found:
            code = f"{found.group(1).upper()}-{int(found.group(2)):02d}"
            product_id = self.by_code.get(code.lower())
            if product_id:
                return product_id, 1.0

        # 2. A name learned before
        key = alias_key(description)
        if key and key in self.aliases and self.aliases[key] in self.products:
            return self.aliases[key], 0.95

        # 3. The AI's suggestion
        if ai_product_id in self.products:
            return ai_product_id, 0.85

        # 4. Similar spelling
        target = key or normalize(description)
        best_id, best_score = None, 0.0
        for product_id, name in self.names.items():
            score = difflib.SequenceMatcher(None, target, name).ratio()
            if score > best_score:
                best_id, best_score = product_id, score
        if best_score >= MIN_FUZZY_SCORE:
            return best_id, round(best_score * 0.9, 3)

        return None, 0.0