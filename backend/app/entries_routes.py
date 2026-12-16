"""
Owner-only API for smart entries: from text/voice, from a bill photo/PDF,
list, view, confirm (stock changes) and cancel (stock goes back).
"""

import mimetypes
from typing import Literal

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from google.genai import errors as genai_errors
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.ai_reader import build_catalog, read_document, read_text
from app.auth import get_current_admin
from app.database import get_db
from app.entries_service import (
    EntryError,
    cancel_entry,
    confirm_entry,
    create_pending_entry,
    entry_to_out,
)
from app.models import AdminUser, Entry, EntryItem
from app.schemas import EntryOut, EntryReview, TextEntryRequest

router = APIRouter(prefix="/admin/entries", tags=["Smart entries"])

MAX_FILE_MB = 10
ALLOWED_FILE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
    "application/pdf",
}


def _ask_ai(task):
    """Run an AI call and turn its problems into clear messages for the owner."""
    try:
        return task()
    except RuntimeError as error:  # busy / missing key
        raise HTTPException(status_code=503, detail=str(error))
    except genai_errors.APIError as error:
        raise HTTPException(status_code=502, detail=f"The AI could not read this ({error.code}). Please try again.")


def _load_entry(db: Session, entry_id: int) -> Entry:
    entry = db.scalar(
        select(Entry)
        .where(Entry.id == entry_id)
        .options(selectinload(Entry.items).selectinload(EntryItem.product), selectinload(Entry.customer))
    )
    if entry is None:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry


@router.post("/from-text", response_model=EntryOut)
def entry_from_text(
    body: TextEntryRequest,
    source: Literal["text", "voice"] = "text",
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    catalog = build_catalog(db)
    extracted = _ask_ai(lambda: read_text(body.text, catalog, body.entry_type))
    entry = create_pending_entry(db, extracted, source=source, raw_text=body.text)
    return entry_to_out(_load_entry(db, entry.id))


@router.post("/from-file", response_model=EntryOut)
def entry_from_file(
    file: UploadFile = File(...),
    entry_type: Literal["sale", "stock_in"] = Form("sale"),
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    content = file.file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The file is empty")
    if len(content) > MAX_FILE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File is too big (max {MAX_FILE_MB} MB)")

    mime_type = file.content_type
    if mime_type not in ALLOWED_FILE_TYPES:
        mime_type = mimetypes.guess_type(file.filename or "")[0]
    if mime_type not in ALLOWED_FILE_TYPES:
        raise HTTPException(status_code=400, detail="Please upload a photo (JPG, PNG, WEBP, HEIC) or a PDF")

    catalog = build_catalog(db)
    extracted = _ask_ai(lambda: read_document(content, mime_type, catalog, entry_type))
    entry = create_pending_entry(db, extracted, source="photo")
    return entry_to_out(_load_entry(db, entry.id))


@router.get("", response_model=list[EntryOut])
def list_entries(
    status: Literal["pending_review", "confirmed", "cancelled"] | None = None,
    limit: int = 50,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    query = (
        select(Entry)
        .options(selectinload(Entry.items).selectinload(EntryItem.product), selectinload(Entry.customer))
        .order_by(Entry.created_at.desc())
        .limit(min(max(limit, 1), 200))
    )
    if status:
        query = query.where(Entry.status == status)
    return [entry_to_out(entry) for entry in db.scalars(query).all()]


@router.get("/{entry_id}", response_model=EntryOut)
def get_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    return entry_to_out(_load_entry(db, entry_id))


@router.post("/{entry_id}/confirm", response_model=EntryOut)
def confirm(
    entry_id: int,
    review: EntryReview,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    try:
        confirm_entry(db, entry_id, review)
    except EntryError as error:
        raise HTTPException(status_code=400, detail=str(error))
    return entry_to_out(_load_entry(db, entry_id))


@router.post("/{entry_id}/cancel", response_model=EntryOut)
def cancel(
    entry_id: int,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    try:
        cancel_entry(db, entry_id)
    except EntryError as error:
        raise HTTPException(status_code=400, detail=str(error))
    return entry_to_out(_load_entry(db, entry_id))