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


def apply_replacements(text, replacements):
    for replacement in replacements:
        source = replacement.get("source", "")
        target = replacement.get("target", "")
        if source:
            text = text.replace(source, target)
    return text


def clean_prefix(text):
    prefix = [0]
    for char in text:
        prefix.append(prefix[-1] + (0 if REMOVE_CHARS.fullmatch(char) else 1))
    return prefix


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
    mixed = json.loads(mixed_path.read_text(encoding="utf-8"))

    status = mixed.get("alignment_status")
    if status not in ("COMPLETED", "PARTIAL"):
        fail(f"Mixed CTC alignment status cannot be converted: {status}")

    captions = updated.get("captions")
    tokens = mixed.get("aligned_tokens")
    transformed_text = mixed.get("transformed_text")

    if not isinstance(captions, list) or not isinstance(tokens, list):
        fail("Preview captions or Mixed CTC aligned_tokens is not a list.")
    if not isinstance(transformed_text, str):
        fail("Mixed CTC transformed_text is missing or invalid.")
    if not tokens:
        fail("Mixed CTC aligned_tokens is empty.")

    replacements = []
    if args.mapping_json:
        mapping_path = args.mapping_json.resolve()
        if not mapping_path.is_file():
            fail(f"Mapping JSON not found: {mapping_path}")
        mapping_data = json.loads(mapping_path.read_text(encoding="utf-8"))
        replacements = mapping_data.get("replacements", [])

    # Include spelling corrections discovered by the Mixed CTC pipeline.
    ctc_replacements = mixed.get("replacements", [])
    if not isinstance(ctc_replacements, list):
        fail("Mixed CTC replacements is not a list.")
    for item in ctc_replacements:
        if not isinstance(item, dict):
            continue
        source = item.get("source_found", item.get("source", ""))
        target = item.get("target", "")
        if isinstance(source, str) and source and isinstance(target, str) and target:
            replacements.append({"source": source, "target": target})

    transformed_stream = clean(transformed_text)
    prefix = clean_prefix(transformed_text)

    # Use transformed-text offsets, not original-source offsets.
    # Replacement words may change character counts.
    token_spans = []
    previous_start = -math.inf
    previous_end = -math.inf
    skipped_nonmonotonic = []

    for index, token in enumerate(tokens):
        token_text = clean(token.get("token", ""))
        if not token_text:
            fail(f"Aligned token {index} has no mappable text.")

        raw_start = token.get("transformed_start")
        raw_end = token.get("transformed_end")
        start = token.get("start_seconds")
        end = token.get("end_seconds")

        if not isinstance(raw_start, int) or not isinstance(raw_end, int):
            fail(f"Aligned token {index} has invalid transformed offsets.")
        if raw_start < 0 or raw_end <= raw_start or raw_end > len(transformed_text):
            fail(f"Aligned token {index} has out-of-range transformed offsets.")
        if not isinstance(start, (int, float)) or not math.isfinite(start):
            fail(f"Aligned token {index} has invalid start_seconds.")
        if not isinstance(end, (int, float)) or not math.isfinite(end):
            fail(f"Aligned token {index} has invalid end_seconds.")
        if end < start:
            fail(f"Aligned token {index} ends before it starts.")
        clean_start = prefix[raw_start]
        clean_end = prefix[raw_end]
        if transformed_stream[clean_start:clean_end] != token_text:
            fail(
                f"Token text/offset mismatch at token {index}: "
                f"{token_text!r} vs "
                f"{transformed_stream[clean_start:clean_end]!r}."
            )

        if start < previous_start or end < previous_end:
            skipped_nonmonotonic.append({
                "index": index,
                "token": token_text,
                "start": start,
                "end": end,
                "previous_start": previous_start,
                "previous_end": previous_end,
            })
            continue

        token_spans.append((clean_start, clean_end, start, end))
        previous_start = start
        previous_end = end

    token_spans.sort(key=lambda span: (span[0], span[1]))

    # Confirm the mapped Preview word stream matches the transformed CTC text.
    preview_parts = []
    mapped_word_texts = []
    punctuation_words = 0

    for caption_index, caption in enumerate(captions):
        words = caption.get("words")
        if not isinstance(words, list):
            fail(f"Caption {caption_index} has no valid words list.")

        for word in words:
            mapped = apply_replacements(word.get("text", ""), replacements)
            text = clean(mapped)
            mapped_word_texts.append(text)
            if not text:
                punctuation_words += 1
            else:
                preview_parts.append(text)

    preview_stream = "".join(preview_parts)
    if preview_stream != transformed_stream:
        fail(
            "Preview/CTC transformed text mismatch: "
            f"Preview={len(preview_stream)} chars, "
            f"CTC={len(transformed_stream)} chars."
        )

    # Assign CTC timing only when the entire Preview word is covered.
    # Uncovered or partially covered words retain their original SRT timing.
    cursor = 0
    mapped_words = 0
    fallback_words = 0
    token_index = 0

    for caption in captions:
        for word in caption["words"]:
            text = mapped_word_texts.pop(0)
            if not text:
                continue

            word_start = cursor
            word_end = cursor + len(text)
            cursor = word_end

            while token_index < len(token_spans) and token_spans[token_index][1] <= word_start:
                token_index += 1

            overlapping = []
            scan = token_index
            while scan < len(token_spans) and token_spans[scan][0] < word_end:
                span = token_spans[scan]
                if span[1] > word_start:
                    overlapping.append(span)
                scan += 1

            covered = word_start
            for span in overlapping:
                span_start, span_end = span[0], span[1]
                if span_start > covered:
                    break
                covered = max(covered, span_end)

            if overlapping and covered >= word_end:
                word["start"] = overlapping[0][2]
                word["end"] = overlapping[-1][3]
                if word["end"] < word["start"]:
                    fail("Generated CTC word timing ends before it starts.")
                mapped_words += 1
            else:
                # Keep the original SRT timing for this word.
                fallback_words += 1

    if cursor != len(transformed_stream):
        fail(
            f"Preview consumed {cursor} of "
            f"{len(transformed_stream)} transformed characters."
        )

    updated["tokens"] = copy.deepcopy(tokens)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(updated, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )

    print("CONVERSION SUCCESS")
    print(f"Alignment status: {status}")
    print(f"Words mapped with CTC timing: {mapped_words}")
    print(f"Words preserved with original SRT timing: {fallback_words}")
    print(f"Non-monotonic CTC tokens skipped: {len(skipped_nonmonotonic)}")
    for item in skipped_nonmonotonic:
        print(
            f"  token {item['index']} {item['token']!r}: "
            f"{item['start']:.2f}-{item['end']:.2f}s"
        )
    print(f"Punctuation-only words preserved: {punctuation_words}")
    print(f"Transformed characters consumed: {cursor} / {len(transformed_stream)}")
    print(f"Output: {output_path}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"CONVERSION FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
