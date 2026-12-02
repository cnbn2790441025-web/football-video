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
    return "".join(
        c for c in text
        if unicodedata.category(c)[0] in "LMN"
    )


def read_json(path, label):
    if not path.is_file():
        raise ValueError(f"{label} not found: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def main():
    parser = argparse.ArgumentParser(
        description="Set Prediction cue startSeconds from CTC word timings."
    )
    parser.add_argument("cues_json", type=Path)
    parser.add_argument("preview_json", type=Path)
    parser.add_argument("output_json", type=Path)
    args = parser.parse_args()

    cues_path, preview_path, output_path = [
        p.resolve()
        for p in (args.cues_json, args.preview_json, args.output_json)
    ]

    if output_path in (cues_path, preview_path):
        raise ValueError("Output must not overwrite an input.")

    cues = read_json(cues_path, "Cue JSON")
    preview = read_json(preview_path, "Preview JSON")

    if not isinstance(cues, list):
        raise ValueError("Cue JSON must be a list.")

    captions = preview if isinstance(preview, list) else preview.get("captions") if isinstance(preview, dict) else None
    if not isinstance(captions, list):
        raise ValueError("Preview captions must be a list.")

    updated = copy.deepcopy(cues)

    combined = ""
    ranges = []

    for caption_index, caption in enumerate(captions, start=1):
        words = caption.get("words", []) if isinstance(caption, dict) else []
        if not isinstance(words, list):
            continue

        for word_index, word in enumerate(words):
            if not isinstance(word, dict):
                continue

            text = norm(word.get("text", ""))
            start = word.get("start")
            end = word.get("end")

            if (
                not text
                or not isinstance(start, (int, float))
                or not math.isfinite(start)
                or not isinstance(end, (int, float))
                or not math.isfinite(end)
                or end < start
            ):
                continue

            word_start = len(combined)
            combined += text
            ranges.append(
                (word_start, len(combined), float(start), caption_index, word_index)
            )

    timed = 0
    skipped = []

    for cue in updated:
        if not isinstance(cue, dict) or cue.get("kind") != "prediction":
            continue

        trigger = norm(cue.get("triggerText", ""))
        if not trigger:
            skipped.append("Prediction cue: missing triggerText")
            continue

        positions = []
        offset = 0

        while True:
            found = combined.find(trigger, offset)
            if found < 0:
                break
            positions.append(found)
            offset = found + 1

        if len(positions) != 1:
            status = "not found" if not positions else "ambiguous match"
            skipped.append(f"Prediction cue '{cue.get('triggerText')}': {status}")
            continue

        found = positions[0]
        first_word = next(
            (
                item for item in ranges
                if found < item[1] and found + len(trigger) > item[0]
            ),
            None,
        )

        if first_word is None:
            skipped.append(
                f"Prediction cue '{cue.get('triggerText')}': no timed word found"
            )
            continue

        cue["startSeconds"] = round(first_word[2], 3)
        timed += 1
        print(
            f"Prediction: {cue.get('triggerText')} "
            f"startSeconds={cue['startSeconds']:.3f}s "
            f"(CTC caption {first_word[3]})"
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(updated, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"Prediction cues timed: {timed}")
    print(f"Prediction cues unchanged: {len(skipped)}")
    for message in skipped:
        print(f"WARNING: {message}")
    print(f"Output: {output_path}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"PREDICTION CUE TIMING FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
