"""CoLearn pipeline: lecture recording -> reviewed-by-a-human concept drafts.

    python colearn.py transcribe lecture.mp4      # Whisper    -> work/segments.json
    python colearn.py extract                     # LLM        -> work/concepts.json
    python colearn.py draft                       # LLM        -> work/drafts.json
    python colearn.py check                       # no LLM     -> ../data/ai-drafts.json

Each stage reads the previous stage's file, so any of them can be re-run alone.
Whisper and Ollama are imported lazily: `check` needs only the standard library.
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
WORK = HERE / "work"
APP_DATA = HERE.parent / "data" / "ai-drafts.json"

MODEL = "llama3.2"
# Ollama truncates prompts longer than its context window without an error, so
# the window is set explicitly and the transcript is sent in chunks that fit it.
NUM_CTX = 8192
CHUNK_SECONDS = 10 * 60

LEVELS = {
    "simple": "in at most 2 sentences, in plain language, without jargon",
    "standard": "in about 6 sentences, with the main points and one example",
    "advanced": "in depth, with the relevant formulas in LaTeX between $ signs",
}


# ---------------------------------------------------------------- helpers

def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {path}")


def slugify(term: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", term.lower()).strip("-")


def ask(prompt: str, schema: dict | None = None):
    import ollama

    reply = ollama.chat(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        format=schema,
        options={"num_ctx": NUM_CTX, "temperature": 0.2},
    )
    text = reply["message"]["content"].strip()
    return json.loads(text) if schema else text


def chunks(segments: list[dict], seconds: int = CHUNK_SECONDS) -> list[str]:
    grouped: dict[int, list[str]] = {}
    for seg in segments:
        grouped.setdefault(int(seg["start"] // seconds), []).append(seg["text"].strip())
    return [" ".join(texts) for _, texts in sorted(grouped.items())]


def find_mentions(term: str, segments: list[dict]) -> list[int]:
    """Seconds at which a term is spoken. Tolerates hyphens and a plural 's'."""
    words = [re.escape(w) for w in re.split(r"[\s-]+", term.strip().rstrip("s"))]
    pattern = re.compile(r"\b" + r"[\s-]+".join(words), re.IGNORECASE)
    return [int(seg["start"]) for seg in segments if pattern.search(seg["text"])]


def main_moment(mentions: list[int], window: int = 180) -> int | None:
    """Start of the densest window. A first mention is often only an aside."""
    if not mentions:
        return None
    return max(mentions, key=lambda t: (sum(t <= m < t + window for m in mentions), -t))


# ----------------------------------------------------------------- stages

def transcribe(source: str) -> None:
    import whisper

    result = whisper.load_model("base").transcribe(source)
    save(WORK / "segments.json", [
        {"start": s["start"], "end": s["end"], "text": s["text"]} for s in result["segments"]
    ])


def extract() -> None:
    segments = load(WORK / "segments.json")
    schema = {
        "type": "object",
        "properties": {"concepts": {"type": "array", "items": {"type": "string"}}},
        "required": ["concepts"],
    }
    found: dict[str, str] = {}
    for i, text in enumerate(chunks(segments), 1):
        reply = ask(
            "This is part of a lecture transcript. List the 1 to 4 concepts it actually "
            "teaches, using the names a textbook would use. Skip anything only named in "
            f"passing.\n\n{text}",
            schema,
        )
        print(f"part {i}: {', '.join(reply['concepts'])}")
        for term in reply["concepts"]:
            found.setdefault(slugify(term), term.strip())
    save(WORK / "concepts.json", list(found.values()))


def draft() -> None:
    schema = {
        "type": "object",
        "properties": {
            "question": {"type": "string"},
            "options": {"type": "array", "items": {"type": "string"}, "minItems": 4, "maxItems": 4},
            "correctAnswer": {"type": "integer", "minimum": 0, "maximum": 3},
        },
        "required": ["question", "options", "correctAnswer"],
    }
    drafts = []
    for term in load(WORK / "concepts.json"):
        print(f"drafting {term}")
        # Naming the course keeps ambiguous terms in the right field.
        context = f"the concept '{term}' for students of a deep learning course"
        explanations = {
            level: ask(f"Explain {context}, {style}. Start directly, without an introduction.")
            for level, style in LEVELS.items()
        }
        quiz = ask(
            f"Write one multiple-choice question that tests {context}. Give 4 options with "
            "exactly one correct; correctAnswer is its index from 0. Base it on this text:\n\n"
            + explanations["standard"],
            schema,
        )
        drafts.append({"term": term, "explanations": explanations, "quiz": quiz})
    save(WORK / "drafts.json", drafts)


def sounds_like(term: str, others: list[str], mentions: dict[str, list[int]]) -> bool:
    """True if a near-identical term is said more often: a likely mishearing."""
    return any(
        difflib.SequenceMatcher(None, term.lower(), other.lower()).ratio() >= 0.8
        and len(mentions[other]) > len(mentions[term])
        for other in others if other != term
    )


def flags_for(mentions: list[int], duration: float) -> list[str]:
    """Reasons a professor should look twice before publishing."""
    if not mentions:
        return ["not-in-transcript"]
    flags = []
    if len(mentions) == 1:
        flags.append("single-mention")
    if min(mentions) > duration * 0.95:
        flags.append("closing-remarks-only")
    return flags


def check() -> None:
    segments = load(WORK / "segments.json")
    duration = segments[-1]["end"]
    drafts = load(WORK / "drafts.json")
    terms = [d["term"] for d in drafts]
    all_mentions = {term: find_mentions(term, segments) for term in terms}
    out = []
    for item in drafts:
        mentions = all_mentions[item["term"]]
        flags = flags_for(mentions, duration)
        if sounds_like(item["term"], terms, all_mentions):
            flags.append("possible-mishearing")
        out.append({
            "id": slugify(item["term"]),
            **item,
            "time": main_moment(mentions),
            "mentions": mentions,
            "flags": flags,
        })
    save(APP_DATA, out)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    stages = parser.add_subparsers(dest="stage", required=True)
    stages.add_parser("transcribe").add_argument("source", help="audio or video file")
    for name in ("extract", "draft", "check"):
        stages.add_parser(name)
    args = parser.parse_args()
    if args.stage == "transcribe":
        transcribe(args.source)
    else:
        {"extract": extract, "draft": draft, "check": check}[args.stage]()


if __name__ == "__main__":
    main()
