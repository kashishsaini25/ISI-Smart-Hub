"""
Try the AI reader from the terminal.

Typed / voice-style text:
    python -m scripts.test_ai_reader text "Ramesh Rohtak 50 piece WP-07, payment baaki"

A bill photo or PDF:
    python -m scripts.test_ai_reader file "C:\\Projects\\sample-bills\\bill1.jpg"
"""

import mimetypes
import sys
from pathlib import Path

from app.ai_reader import build_catalog, read_document, read_text
from app.database import SessionLocal


def main() -> None:
    if len(sys.argv) < 3 or sys.argv[1] not in ("text", "file"):
        print(__doc__)
        return

    db = SessionLocal()
    try:
        catalog = build_catalog(db)
    finally:
        db.close()

    mode, value = sys.argv[1], sys.argv[2]
    if mode == "text":
        result = read_text(value, catalog)
    else:
        path = Path(value)
        mime_type = mimetypes.guess_type(path.name)[0] or "image/jpeg"
        result = read_document(path.read_bytes(), mime_type, catalog)

    print(result.model_dump_json(indent=2))


if __name__ == "__main__":
    main()