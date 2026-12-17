"""
Finds the fastest Gemini model for the "Ask ISI" chat.

Run from the backend folder (with venv on):
    python -m scripts.test_chat_speed

It lists the "flash" models your key can use, asks each one the same short
question, and prints how many seconds each took (fastest first).
"""

import time

from google.genai import types

from app.ai_reader import _get_client
from app.database import SessionLocal  # noqa: F401  (loads the .env file)

SKIP_WORDS = ("image", "tts", "audio", "live", "embedding", "vision", "thinking", "exp")
MAX_MODELS = 8
QUESTION = "Ek line mein batao: parking tile ke liye kaunsa design accha hai? Hinglish mein jawab do."


def ask(client, model: str, no_thinking: bool) -> float:
    options = {"max_output_tokens": 120}
    if no_thinking:
        options["thinking_config"] = types.ThinkingConfig(thinking_budget=0)
    started = time.time()
    client.models.generate_content(model=model, contents=[QUESTION], config=types.GenerateContentConfig(**options))
    return time.time() - started


def main() -> None:
    client = _get_client()

    names = []
    for m in client.models.list():
        name = m.name.replace("models/", "")
        actions = getattr(m, "supported_actions", None) or []
        if "flash" in name and not any(w in name for w in SKIP_WORDS):
            if not actions or "generateContent" in actions:
                names.append(name)
    names = sorted(set(names))[:MAX_MODELS]
    print(f"Testing {len(names)} models: {', '.join(names)}\n")

    results = []
    for name in names:
        try:
            try:
                seconds = ask(client, name, no_thinking=True)
                note = "no thinking"
            except Exception:
                seconds = ask(client, name, no_thinking=False)
                note = "normal"
            results.append((seconds, name, note))
            print(f"  {name:<35} {seconds:5.1f}s  ({note})")
        except Exception as error:
            print(f"  {name:<35} failed: {str(error)[:80]}")

    if results:
        results.sort()
        best = results[0]
        print(f"\nFastest: {best[1]} ({best[0]:.1f}s)")
        print(f"Put this in backend/.env:\nASSISTANT_MODEL={best[1]}")


if __name__ == "__main__":
    main()