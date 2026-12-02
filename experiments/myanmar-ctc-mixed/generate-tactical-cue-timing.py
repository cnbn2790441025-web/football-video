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
    parser = argparse.ArgumentParser()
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

    captions = preview.get("captions")
    if not isinstance(captions, list):
        raise ValueError("Preview captions must be a list.")

    updated = copy.deepcopy(cues)
    timed = 0
    skipped = []

    player_caption_indexes = {
        cue.get("captionIndex")
        for cue in cues
        if isinstance(cue, dict)
        and cue.get("kind") == "player"
        and isinstance(cue.get("captionIndex"), int)
    }

    overlapping_tactical = [
        cue for cue in updated
        if isinstance(cue, dict)
        and cue.get("kind") == "tactical"
        and cue.get("captionIndex") in player_caption_indexes
    ]

    updated = [
        cue for cue in updated
        if cue not in overlapping_tactical
    ]

    for cue in overlapping_tactical:
        skipped.append(
            f"Tactical cue '{cue.get('title', '')}' omitted: "
            f"caption {cue.get('captionIndex')} also contains a Player cue"
        )

    for cue in updated:
        if not isinstance(cue, dict) or cue.get("kind") != "tactical":
            continue

        trigger = norm(cue.get("triggerText", ""))
        caption_index = cue.get("captionIndex")

        if not trigger:
            skipped.append("Tactical cue: missing triggerText")
            continue

        if not isinstance(caption_index, int) or caption_index < 1:
            skipped.append("Tactical cue: invalid captionIndex")
            continue

        if caption_index > len(captions):
            skipped.append(
                f"Tactical cue: captionIndex {caption_index} not found"
            )
            continue

        caption = captions[caption_index - 1]
        words = caption.get("words", []) if isinstance(caption, dict) else []

        if not isinstance(words, list):
            skipped.append(
                f"Tactical cue: caption {caption_index} has no word list"
            )
            continue

        combined = ""
        ranges = []

        for word in words:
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
                (word_start, len(combined), float(start))
            )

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
            skipped.append(
                f"Tactical cue '{cue.get('title', '')}': {status} "
                f"in caption {caption_index}"
            )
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
                f"Tactical cue '{cue.get('title', '')}': no timed word found"
            )
            continue

        cue["startSeconds"] = round(first_word[2], 3)
        timed += 1
        print(
            f"{cue.get('title', 'Tactical')}: "
            f"startSeconds={cue['startSeconds']:.3f}s"
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(updated, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"Tactical cues timed: {timed}")
    print(f"Tactical cues unchanged: {len(skipped)}")
    for message in skipped:
        print(f"WARNING: {message}")
    print(f"Output: {output_path}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"TACTICAL CUE TIMING FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
