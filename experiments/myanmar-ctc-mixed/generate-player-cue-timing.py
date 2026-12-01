#!/usr/bin/env python3
import argparse
import copy
import json
import math
import sys
import unicodedata
from pathlib import Path

def norm(value):
    text = unicodedata.normalize("NFD", str(value or "")).lower()
    return "".join(c for c in text if unicodedata.category(c)[0] in "LMN")

def read_json(path, label):
    if not path.is_file():
        raise ValueError(f"{label} not found: {path}")
    return json.loads(path.read_text(encoding="utf-8"))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("cues_json", type=Path)
    parser.add_argument("preview_json", type=Path)
    parser.add_argument("mapping_json", type=Path)
    parser.add_argument("output_json", type=Path)
    args = parser.parse_args()

    cues_path, preview_path, mapping_path, output_path = [
        p.resolve() for p in (
            args.cues_json, args.preview_json,
            args.mapping_json, args.output_json
        )
    ]
    if output_path in (cues_path, preview_path, mapping_path):
        raise ValueError("Output must not overwrite an input.")

    cues = read_json(cues_path, "Cue JSON")
    preview = read_json(preview_path, "Preview JSON")
    mapping = read_json(mapping_path, "Mapping JSON")

    if not isinstance(cues, list):
        raise ValueError("Cue JSON must be a list.")

    replacements = mapping.get("replacements", [])
    if not isinstance(replacements, list):
        raise ValueError("Mapping replacements must be a list.")

    name_map = {
        item["source"]: item["target"]
        for item in replacements
        if isinstance(item, dict)
        and isinstance(item.get("source"), str)
        and isinstance(item.get("target"), str)
        and item["source"] and item["target"]
    }

    captions = preview.get("captions")
    if not isinstance(captions, list):
        raise ValueError("Preview captions must be a list.")

    stream_parts = []
    spans = []
    cursor = 0

    for ci, caption in enumerate(captions):
        for wi, word in enumerate(caption.get("words", [])):
            if not isinstance(word, dict):
                continue
            text = norm(word.get("text", ""))
            start, end = word.get("start"), word.get("end")
            if not text:
                continue
            if not isinstance(start, (int, float)) or not math.isfinite(start):
                continue
            if not isinstance(end, (int, float)) or not math.isfinite(end) or end < start:
                continue
            spans.append((cursor, cursor + len(text), float(start), ci, wi))
            stream_parts.append(text)
            cursor += len(text)

    stream = "".join(stream_parts)
    updated = copy.deepcopy(cues)
    mapped = 0
    skipped = []

    for i, cue in enumerate(updated):
        if not isinstance(cue, dict) or cue.get("kind") != "player":
            continue

        name = cue.get("name", "")
        target = name_map.get(name)
        needle = norm(target)
        if not needle:
            skipped.append(f"{name}: no mapped Burmese name")
            continue

        positions = []
        offset = 0
        while True:
            pos = stream.find(needle, offset)
            if pos < 0:
                break
            positions.append(pos)
            offset = pos + 1

        if len(positions) != 1:
            skipped.append(
                f"{name}: {'not found' if not positions else 'ambiguous match'}"
            )
            continue

        pos = positions[0]
        first = next((s for s in spans if s[0] <= pos < s[1]), None)
        if first is None:
            skipped.append(f"{name}: no timed word found")
            continue

        cue["startSeconds"] = round(first[2], 3)
        mapped += 1
        print(f"{name}: startSeconds={cue['startSeconds']:.3f}s")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(updated, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )

    print(f"Player cues timed: {mapped}")
    print(f"Player cues unchanged: {len(skipped)}")
    for message in skipped:
        print(f"WARNING: {message}")
    print(f"Output: {output_path}")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"PLAYER CUE TIMING FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
