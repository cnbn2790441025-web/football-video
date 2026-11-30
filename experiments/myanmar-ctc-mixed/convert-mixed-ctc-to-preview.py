#!/usr/bin/env python3
import argparse
import copy
import json
import math
import re
import sys
from pathlib import Path

REMOVE_CHARS = re.compile(r"[\s။၊,;:!?…—–\-]")

def clean(text):
    return REMOVE_CHARS.sub("", text)

def fail(message):
    raise ValueError(message)

def main():
    parser = argparse.ArgumentParser(
        description="Create an isolated Preview JSON using Mixed CTC word timings."
    )
    parser.add_argument("preview_json", type=Path)
    parser.add_argument("mixed_result_json", type=Path)
    parser.add_argument("output_json", type=Path)
    parser.add_argument("--mapping-json", type=Path)
    args = parser.parse_args()

    preview_path = args.preview_json.resolve()
    mixed_path = args.mixed_result_json.resolve()
    output_path = args.output_json.resolve()

    if output_path in (preview_path, mixed_path):
        fail("Output path must not overwrite either input file.")
    if not preview_path.is_file():
        fail(f"Preview JSON not found: {preview_path}")
    if not mixed_path.is_file():
        fail(f"Mixed CTC result not found: {mixed_path}")

    preview = json.loads(preview_path.read_text(encoding="utf-8"))
    updated = copy.deepcopy(preview)
    replacements = []
    if args.mapping_json:
        mapping_path = args.mapping_json.resolve()
        if not mapping_path.is_file():
            fail(f"Mapping JSON not found: {mapping_path}")
        mapping_data = json.loads(mapping_path.read_text(encoding="utf-8"))
        replacements = mapping_data.get("replacements", [])
    mixed = json.loads(mixed_path.read_text(encoding="utf-8"))

    if mixed.get("alignment_status") != "COMPLETED":
        fail(f"Mixed CTC alignment status is not COMPLETED: {mixed.get('alignment_status')}")

    captions = updated.get("captions")
    tokens = mixed.get("aligned_tokens")

    if not isinstance(captions, list) or not isinstance(tokens, list):
        fail("Preview captions or Mixed CTC aligned_tokens is not a list.")
    if not tokens:
        fail("Mixed CTC aligned_tokens is empty.")

    # Build one continuous character stream across all captions and tokens.
    token_spans = []
    token_parts = []
    token_cursor = 0
    previous_start = -math.inf
    previous_end = -math.inf

    for index, token in enumerate(tokens):
        token_text = clean(token.get("token", ""))
        if not token_text:
            fail(f"Aligned token {index} has no mappable text.")

        start = token.get("start_seconds")
        end = token.get("end_seconds")

        if not isinstance(start, (int, float)) or not math.isfinite(start):
            fail(f"Aligned token {index} has invalid start_seconds.")
        if not isinstance(end, (int, float)) or not math.isfinite(end):
            fail(f"Aligned token {index} has invalid end_seconds.")
        if end < start:
            fail(f"Aligned token {index} ends before it starts.")
        if start < previous_start or end < previous_end:
            fail(f"Aligned token timings are not monotonic at token {index}.")

        token_end = token_cursor + len(token_text)
        token_spans.append((token_cursor, token_end, start, end))
        token_parts.append(token_text)
        token_cursor = token_end
        previous_start = start
        previous_end = end

    ctc_stream = "".join(token_parts)

    # Match Preview words in their original global order.
    preview_cursor = 0
    mapped_words = 0
    punctuation_words = 0
    for caption_index, caption in enumerate(updated["captions"]):
        words = caption.get("words")
        if not isinstance(words, list):
            fail(f"Caption {caption_index} has no valid words list.")

        for word_index, word in enumerate(words):
            comparison_text = word.get("text", "")
            for replacement in replacements:
                source = replacement.get("source", "")
                target = replacement.get("target", "")
                if source:
                    comparison_text = comparison_text.replace(source, target)
            word_text = clean(comparison_text)

            # Keep punctuation-only entries and their original timings.
            if not word_text:
                punctuation_words += 1
                continue

            word_end = preview_cursor + len(word_text)
            actual = ctc_stream[preview_cursor:word_end]

            if actual != word_text:
                fail(
                    f"Text mapping mismatch at caption {caption_index + 1}, "
                    f"word {word_index + 1}: expected {word_text!r}, "
                    f"CTC stream has {actual!r}."
                )

            overlapping = [
                span for span in token_spans
                if span[0] < word_end and span[1] > preview_cursor
            ]
            if not overlapping:
                fail(
                    f"No CTC token timing found for caption {caption_index + 1}, "
                    f"word {word_index + 1} ({word.get('text')!r})."
                )

            word["start"] = overlapping[0][2]
            word["end"] = overlapping[-1][3]

            if word["end"] < word["start"]:
                fail(f"Invalid generated timing at caption {caption_index + 1}, word {word_index + 1}.")

            preview_cursor = word_end
            mapped_words += 1

    if preview_cursor != len(ctc_stream):
        fail(
            f"Unconsumed CTC text remains: Preview consumed "
            f"{preview_cursor} of {len(ctc_stream)} characters."
        )

    # Keep Preview's root structure, replacing only its token data.
    updated["tokens"] = copy.deepcopy(tokens)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(updated, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )

    print("CONVERSION SUCCESS")
    print(f"Words mapped: {mapped_words}")
    print(f"Punctuation-only words preserved: {punctuation_words}")
    print(f"CTC characters consumed: {preview_cursor} / {len(ctc_stream)}")
    print(f"Output: {output_path}")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"CONVERSION FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
