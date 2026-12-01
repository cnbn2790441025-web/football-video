#!/usr/bin/env python3
import argparse
import json
import re
from pathlib import Path

REMOVE_CHARS = re.compile(r"[\s။၊,;:!?…—–\-]")

def seconds(value):
    h, m, tail = value.replace(",", ".").split(":")
    sec, ms = tail.split(".")
    return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms) / 1000

def is_myanmar(char):
    n = ord(char)
    return (
        (0x1000 <= n <= 0x109F and char not in "၊။")
        or 0xA9E0 <= n <= 0xA9FF
        or 0xAA60 <= n <= 0xAA7F
    )

def read_srt(path):
    blocks = re.split(
        r"\r?\n\s*\r?\n",
        path.read_text(encoding="utf-8-sig").strip()
    )
    captions = []

    for block in blocks:
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        time_index = next(
            (i for i, line in enumerate(lines) if "-->" in line),
            None
        )
        if time_index is None:
            continue

        match = re.match(
            r"(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*"
            r"(\d{2}:\d{2}:\d{2}[,.]\d{3})",
            lines[time_index]
        )
        if not match:
            raise ValueError(f"Invalid SRT timestamp: {lines[time_index]}")

        parts = []
        for line in lines[time_index + 1:]:
            if parts:
                join_fragments = [
                    ("အနို", "င်ရထား"),
                    ("တည်", "ငြိမ်မှု"),
                    ("ကိုင်", "ဟာဗက်"),
                    ("တိုက်စ", "စ်မှာ"),
                    ("အဆုံးသတ်စွ", "မ်းရည်"),
                    ("စွ", "မ်းရည်"),
                    ("ထားရပါမ", "ယ်"),
                    ("အမြ", "င်အရ"),
                    ("ခ", "န့်မှန်း"),
                    ("ခန့်", "မှန်းခဲ့"),
                ]
                join_word = any(
                    parts[-1].endswith(left) and line.startswith(right)
                    for left, right in join_fragments
                )
                parts.append("" if join_word else " ")
            parts.append(line)

        text = "".join(parts).strip()
        if not text:
            continue

        start = seconds(match.group(1))
        end = seconds(match.group(2))
        if end <= start:
            raise ValueError(f"Invalid caption duration: {lines[time_index]}")

        captions.append({
            "index": len(captions) + 1,
            "start": start,
            "end": end,
            "text": text
        })

    if not captions:
        raise ValueError("No valid SRT captions found")

    return captions

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("template", type=Path)
    parser.add_argument("srt", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--match-key", help="Override the template matchKey")
    parser.add_argument("--audio", help="Audio path relative to the public directory")
    args = parser.parse_args()

    if args.output.exists():
        raise FileExistsError(f"Refusing to overwrite: {args.output}")

    preview = json.loads(args.template.read_text(encoding="utf-8"))
    if args.match_key:
        preview["matchKey"] = args.match_key

    source_captions = read_srt(args.srt)

    # Rejoin words split across adjacent SRT cue boundaries.
    cross_cue_joins = [
        ("အနို", "င်ရထား"),
        ("တည်", "ငြိမ်မှု"),
        ("တိုက်စ", "စ်မှာ"),
        ("ရပါမ", "ယ်"),
    ]
    for current, following in zip(source_captions, source_captions[1:]):
        for left, right in cross_cue_joins:
            if current["text"].endswith(left) and following["text"].startswith(right):
                current["text"] = current["text"][:-len(left)]
                following["text"] = left + following["text"]

    captions = []
    clean_length = 0

    for caption in source_captions:
        words = caption["text"].split()
        if not words:
            continue

        clean_length += len(
            REMOVE_CHARS.sub("", "".join(words))
        )

        captions.append({
            "id": caption["index"],
            "start": caption["start"],
            "end": caption["end"],
            "text": caption["text"],
            "words": [
                {
                    "text": word,
                    "start": caption["start"],
                    "end": caption["end"]
                }
                for word in words
            ]
        })

    preview["captions"] = captions
    if args.audio:
        preview["audio"] = args.audio
    preview["durationSeconds"] = max(c["end"] for c in source_captions)
    preview["characterEnd"] = clean_length
    preview["tokens"] = []

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(preview, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )

    print(f"Created: {args.output}")
    print(f"Captions: {len(captions)}")
    print(f"Duration: {preview['durationSeconds']:.3f}s")
    print(f"Characters: {clean_length}")

if __name__ == "__main__":
    main()
