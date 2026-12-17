"""
Photo search for customers: "Upload a photo, find matching ISI designs".

How it works (two steps):
1. Index (made once by scripts/describe_products.py): the AI has described every
   product photo (pattern, shape, colours) in app/visual_index.json.
2. Search: the AI looks at the customer's photo and compares it with those
   descriptions, then returns the closest ISI products.
"""

import json
import time
from pathlib import Path

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from google.genai import errors, types
from sqlalchemy.orm import Session

from app.ai_reader import _get_client, _is_temporary
from app.assistant import (
    ASSISTANT_FALLBACK_MODEL,
    ASSISTANT_MODEL,
    BUSY_REPLIES,
    LANGUAGE_RULES,
    MAX_SUGGESTED_PRODUCTS,
    AssistantAnswer,
    ChatResponse,
    Language,
    _check_rate_limit,
    _products,
    _visitor_id,
)
from app.database import get_db

router = APIRouter(prefix="/assistant", tags=["Customer assistant"])

INDEX_FILE = Path(__file__).resolve().parent / "visual_index.json"
MAX_PHOTO_BYTES = 8 * 1024 * 1024  # 8 MB
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"}

PROMPT = """You are "Ask ISI", the shop assistant of Indian Silicon Industry (ISI).
A customer has sent the attached photo and wants to find similar ISI products.

1. Look at the photo: what is it (tile, paver, wall panel, ceiling design, machine, colour powder, chemical...)?
   What pattern, shape and texture does it have?
2. From the ISI product list below, choose up to 4 products that look MOST similar
   (same kind of product first, then pattern and shape). Put their ids in product_ids, best match first.
3. Write a short reply (2-3 sentences): what you see in the photo and which design codes match best.
   {language_rule}
4. If the photo is not related to tiles, moulds, panels, machines, colours or chemicals,
   leave product_ids empty and politely ask for a clear photo of a tile or design.
5. NEVER mention prices, rates or stock. Set needs_whatsapp to true so the customer can ask for rates.

ISI products (id | code | name | category | how it looks):
{catalog}
"""

_index_cache: dict = {"data": None, "loaded_at": 0.0}


def _visual_index() -> dict:
    if _index_cache["data"] is None or time.time() - _index_cache["loaded_at"] > 600:
        if not INDEX_FILE.exists():
            return {}
        _index_cache["data"] = json.loads(INDEX_FILE.read_text(encoding="utf-8"))
        _index_cache["loaded_at"] = time.time()
    return _index_cache["data"]


def _catalog_text(db: Session) -> str:
    products, by_id = _products(db)
    index = _visual_index()
    lines = []
    for p in products:
        info = index.get(by_id[p["id"]].image_url or "")
        if not info:
            continue
        looks = f"{info.get('looks_like', '')} Pattern: {info.get('pattern', '')}. Shape: {info.get('shape', '')}."
        lines.append(f"{p['id']} | {p['code'] or '-'} | {p['name']} | {p['category']} | {looks}")
    return "\n".join(lines)


def _config(no_thinking: bool) -> types.GenerateContentConfig:
    options = dict(
        response_mime_type="application/json",
        response_schema=AssistantAnswer,
        temperature=0.2,
        max_output_tokens=500,
    )
    if no_thinking:
        options["thinking_config"] = types.ThinkingConfig(thinking_budget=0)
    return types.GenerateContentConfig(**options)


def _ask_with_photo(prompt: str, photo: bytes, mime: str) -> AssistantAnswer:
    models_to_try = [ASSISTANT_MODEL]
    if ASSISTANT_FALLBACK_MODEL and ASSISTANT_FALLBACK_MODEL != ASSISTANT_MODEL:
        models_to_try.append(ASSISTANT_FALLBACK_MODEL)
    contents = [prompt, types.Part.from_bytes(data=photo, mime_type=mime)]

    for model in models_to_try:
        no_thinking = True
        for attempt in range(3):
            try:
                started = time.time()
                response = _get_client().models.generate_content(
                    model=model, contents=contents, config=_config(no_thinking)
                )
                print(f"[Photo search] {model} answered in {time.time() - started:.1f}s")
                data = json.loads(response.text or "{}")
                return AssistantAnswer(
                    reply=str(data.get("reply") or "").strip(),
                    product_ids=[int(i) for i in (data.get("product_ids") or []) if str(i).isdigit()],
                    needs_whatsapp=bool(data.get("needs_whatsapp", True)),
                )
            except errors.APIError as error:
                if error.code == 400 and no_thinking:
                    no_thinking = False  # this model wants its normal settings
                    continue
                if not _is_temporary(error):
                    raise
                time.sleep(1 + attempt * 2)
            except (httpx.TimeoutException, httpx.NetworkError):
                time.sleep(1 + attempt * 2)
            except (json.JSONDecodeError, ValueError):
                break
    raise RuntimeError("busy")


@router.post("/photo-search", response_model=ChatResponse)
async def photo_search(
    request: Request,
    photo: UploadFile = File(...),
    language: Language = Form("hinglish"),
    db: Session = Depends(get_db),
):
    if photo.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Please send a photo (JPG, PNG or WEBP).")
    data = await photo.read()
    if not data:
        raise HTTPException(status_code=400, detail="The photo is empty. Please try again.")
    if len(data) > MAX_PHOTO_BYTES:
        raise HTTPException(status_code=400, detail="The photo is too big. Please send one under 8 MB.")

    _check_rate_limit(_visitor_id(request))

    catalog = _catalog_text(db)
    if not catalog:
        raise HTTPException(status_code=503, detail="Photo search is being set up. Please try again later.")

    prompt = PROMPT.format(language_rule=LANGUAGE_RULES[language], catalog=catalog)
    try:
        answer = _ask_with_photo(prompt, data, photo.content_type)
    except (RuntimeError, errors.APIError):
        return ChatResponse(reply=BUSY_REPLIES[language], products=[], needs_whatsapp=True)

    _, by_id = _products(db)
    matches = [by_id[i] for i in answer.product_ids if i in by_id][:MAX_SUGGESTED_PRODUCTS]
    return ChatResponse(reply=answer.reply or BUSY_REPLIES[language], products=matches, needs_whatsapp=True)