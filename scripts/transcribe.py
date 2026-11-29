"""Word-level transcription using the project's .venv (openai-whisper + stable-ts).

Usage (from repo root):
  .venv/Scripts/python.exe scripts/transcribe.py <audio-or-video> <out.json> [--language ar|en|...]

Output JSON: {"language": "en", "duration": 12.3, "words": [{"w": "Hello", "s": 0.12, "e": 0.40}, ...]}
Times are in seconds. Used only for caption text/timing and reference analysis, never to cut footage.
Always uses the multilingual "turbo" model (language auto-detected; already cached on this machine).
"""
import argparse
import json
import sys


def main():
    p = argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--model", default="turbo")
    p.add_argument("--language", default=None)
    a = p.parse_args()

    import stable_whisper

    model = stable_whisper.load_model(a.model)
    kwargs = {"word_timestamps": True, "fp16": False}
    if a.language:
        kwargs["language"] = a.language
    result = model.transcribe(a.input, **kwargs)

    words = []
    for seg in result.segments:
        for w in seg.words:
            text = w.word.strip()
            if text:
                words.append({"w": text, "s": round(float(w.start), 2), "e": round(float(w.end), 2)})

    out = {
        "language": getattr(result, "language", a.language),
        "duration": words[-1]["e"] if words else 0,
        "words": words,
    }
    with open(a.output, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)
    print(f"{len(words)} words -> {a.output}")


if __name__ == "__main__":
    sys.exit(main())
