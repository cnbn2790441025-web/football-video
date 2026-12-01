#!/usr/bin/env python3
import argparse
import csv
import difflib
import unicodedata
import importlib.util
import itertools
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BASE_SCRIPT = ROOT / "scripts" / "test-myanmar-ctc-alignment.py"
OUTPUT_ROOT = ROOT / "ctc-mixed-test-output"


def load_base():
    spec = importlib.util.spec_from_file_location("ctc_base", BASE_SCRIPT)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load base script: {BASE_SCRIPT}")

    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def apply_replacements(text, replacements):
    if not replacements:
        return text, [(i, i + 1) for i in range(len(text))], []

    ordered = sorted(
        replacements,
        key=lambda item: len(item["source"]),
        reverse=True,
    )

    pattern = re.compile(
        "|".join(re.escape(item["source"]) for item in ordered),
        re.IGNORECASE,
    )

    source_map = []
    for i in range(len(text)):
        source_map.append((i, i + 1))

    output = []
    output_map = []
    replacement_log = []
    cursor = 0

    for match in pattern.finditer(text):
        if match.start() < cursor:
            continue

        output.extend(text[cursor:match.start()])
        output_map.extend(source_map[cursor:match.start()])

        original = text[match.start():match.end()]
        selected = next(
            item for item in ordered
            if item["source"].casefold() == original.casefold()
        )

        target = selected["target"]
        output.extend(target)
        output_map.extend(
            [(match.start(), match.end())] * len(target)
        )

        replacement_log.append({
            "source_found": original,
            "target": target,
            "source_start": match.start(),
            "source_end": match.end(),
        })

        cursor = match.end()

    output.extend(text[cursor:])
    output_map.extend(source_map[cursor:])

    return "".join(output), output_map, replacement_log



AUTO_SPELLING_ALIASES = {
    "ကျနော့်": "ကျွန်တော့်",
    "ကျွန်တော့်": "ကျွန်တော့်",
}


def _alias_candidates(text, spans):
    for source, target in AUTO_SPELLING_ALIASES.items():
        matches = list(re.finditer(re.escape(source), text))
        if not matches:
            continue

        output, mapped, cursor = [], [], 0
        for match in matches:
            output.append(text[cursor:match.start()])
            mapped.extend(spans[cursor:match.start()])
            output.append(target)
            source_span = (
                min(x[0] for x in spans[match.start():match.end()]),
                max(x[1] for x in spans[match.start():match.end()]),
            )
            mapped.extend([source_span] * len(target))
            cursor = match.end()

        output.append(text[cursor:])
        mapped.extend(spans[cursor:])
        yield "".join(output), mapped, "known_spelling_alias"


def _mark_swap_candidates(text, spans):
    for i in range(len(text) - 1):
        pair = text[i:i + 2]
        if pair not in ("\u103a\u1037", "\u1037\u103a"):
            continue

        chars = list(text)
        mapped = list(spans)
        chars[i], chars[i + 1] = chars[i + 1], chars[i]
        mapped[i], mapped[i + 1] = mapped[i + 1], mapped[i]
        yield "".join(chars), mapped, "myanmar_mark_order"


def _nfc_candidate(text, spans):
    normalized = unicodedata.normalize("NFC", text)
    if normalized == text:
        return None

    mapped = [None] * len(normalized)
    matcher = difflib.SequenceMatcher(
        None, text, normalized, autojunk=False
    )

    for tag, a1, a2, b1, b2 in matcher.get_opcodes():
        if tag == "equal":
            for offset in range(b2 - b1):
                mapped[b1 + offset] = spans[a1 + offset]
        elif b2 > b1:
            if a2 > a1:
                source_span = (
                    min(x[0] for x in spans[a1:a2]),
                    max(x[1] for x in spans[a1:a2]),
                )
            else:
                anchor = spans[min(a1, len(spans) - 1)]
                source_span = (anchor[0], anchor[0] + 1)

            for j in range(b1, b2):
                mapped[j] = source_span

    if all(x is not None for x in mapped):
        return normalized, mapped, "unicode_nfc"

    return None


def auto_tokenize_run(text, trie, base, max_candidates=64, max_steps=2):
    original_spans = [(i, i + 1) for i in range(len(text))]
    direct = base.tokenize(text, trie)

    if direct is not None:
        return {
            "tokens": direct,
            "text": text,
            "char_spans": original_spans,
            "method": "original",
            "ambiguity": False,
        }

    queue = [(text, original_spans, 0, "original")]
    visited = {text}
    valid = []
    examined = 0
    candidate_checks = 0

    while (
        queue
        and examined < max_candidates
        and candidate_checks < max_candidates
    ):
        current, current_spans, depth, parent_method = queue.pop(0)
        examined += 1

        if depth >= max_steps:
            continue

        nfc = _nfc_candidate(current, current_spans)
        candidates = itertools.chain(
            _alias_candidates(current, current_spans),
            _mark_swap_candidates(current, current_spans),
            (nfc,) if nfc is not None else (),
        )

        for candidate, candidate_spans, method in candidates:
            if candidate_checks >= max_candidates:
                break
            if candidate in visited:
                continue
            visited.add(candidate)
            candidate_checks += 1

            if not candidate or len(candidate) > len(text) + 8:
                continue

            tokens = base.tokenize(candidate, trie)
            cost = depth + 1

            if tokens is not None:
                valid.append({
                    "cost": cost,
                    "tokens": tokens,
                    "text": candidate,
                    "char_spans": candidate_spans,
                    "method": method,
                })
            elif cost < max_steps:
                queue.append((
                    candidate,
                    candidate_spans,
                    cost,
                    method,
                ))

            if examined + len(queue) >= max_candidates:
                break

    if not valid:
        return {
            "tokens": None,
            "text": text,
            "char_spans": original_spans,
            "method": "unsupported",
            "ambiguity": False,
        }

    best_cost = min(item["cost"] for item in valid)
    best = {
        item["text"]: item
        for item in valid
        if item["cost"] == best_cost
    }

    if len(best) != 1:
        return {
            "tokens": None,
            "text": text,
            "char_spans": original_spans,
            "method": "ambiguous_auto_variant",
            "ambiguity": True,
            "candidate_count": len(best),
        }

    selected = next(iter(best.values()))
    selected["ambiguity"] = False
    return selected


def write_json(path, data):
    path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("match_key")
    parser.add_argument("--mapping", help="Optional explicit mapping JSON path")
    parser.add_argument("--model-dir")
    parser.add_argument("--srt", type=Path, help="Optional SRT path relative to repository root")
    parser.add_argument("--audio", type=Path, help="Optional audio path relative to repository root")
    args = parser.parse_args()

    base = load_base()

    match_key = args.match_key

    if args.mapping:
        mapping_path = (ROOT / args.mapping).resolve()
    else:
        candidates = [
            ROOT / "experiments" / "myanmar-ctc-mixed" / f"{match_key}.mapping.json",
            ROOT / "matches" / f"{match_key}.mapping.json",
        ]
        mapping_path = next((path for path in candidates if path.is_file()), None)

    if mapping_path is not None:
        mapping = json.loads(mapping_path.read_text(encoding="utf-8"))
        if mapping.get("match_key") != match_key:
            raise ValueError("Mapping match_key does not match requested match.")
        print(f"Using mapping: {mapping_path.relative_to(ROOT)}")
    else:
        mapping = {"match_key": match_key, "replacements": []}
        print(f"No mapping found for {match_key}; using no replacements.")
    srt_path = (ROOT / args.srt).resolve() if args.srt else ROOT / "public" / "assets" / "srt" / f"{match_key}.srt"
    audio_path = (ROOT / args.audio).resolve() if args.audio else ROOT / "public" / "assets" / "mp3" / f"{match_key}.mp3"

    if not srt_path.is_file():
        raise FileNotFoundError(srt_path)

    if not audio_path.is_file():
        raise FileNotFoundError(audio_path)

    captions = base.read_srt(srt_path)
    original_text, source_spans = base.combine(captions)

    transformed_text, char_map, replacement_log = apply_replacements(
        original_text,
        mapping.get("replacements", []),
    )

    latin_words = sorted(set(
        re.findall(r"[A-Za-z]+(?:['’-][A-Za-z]+)*", transformed_text)
    ))

    runs = base.runs(transformed_text)

    vocab_path = None
    model_dir = args.model_dir

    if model_dir:
        model_dir = Path(model_dir)
        vocab_path = model_dir / "vocab.json"
    else:
        vocab_path = None

    vocab = None
    tokenizer_results = []
    unsupported_runs = []

    if vocab_path and vocab_path.is_file():
        vocab = json.loads(vocab_path.read_text(encoding="utf-8"))
    else:
        try:
            from huggingface_hub import snapshot_download
            model_folder = Path(snapshot_download(repo_id=base.REPO))
            vocab_path = model_folder / "vocab.json"
            vocab = json.loads(vocab_path.read_text(encoding="utf-8"))
            model_dir = model_folder
        except Exception as exc:
            raise RuntimeError(
                "Cannot load model vocabulary. Provide --model-dir."
            ) from exc

    trie = base.trie_for(vocab)

    for run_index, run in enumerate(runs, 1):
        auto = auto_tokenize_run(run["text"], trie, base)

        if auto["tokens"] is None:
            unsupported_runs.append({
                "run": run_index,
                "start": run["a"],
                "end": run["b"],
                "text": run["text"],
                "method": auto["method"],
                "ambiguity": auto.get("ambiguity", False),
                "candidate_count": auto.get("candidate_count", 0),
            })
            continue

        tokenizer_results.append({
            "run_index": run_index,
            "run": run,
            "tokens": auto["tokens"],
            "candidate_text": auto["text"],
            "char_spans": auto["char_spans"],
            "method": auto["method"],
        })

    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    output_dir = OUTPUT_ROOT / f"{match_key}-{timestamp}"
    output_dir.mkdir(parents=True, exist_ok=False)

    auto_replacements = [
        {
            "run": item["run_index"],
            "original": item["run"]["text"],
            "replacement": item["candidate_text"],
            "method": item["method"],
        }
        for item in tokenizer_results
        if item["method"] != "original"
    ]

    result = {
        "match_key": match_key,
        "original_srt": str(srt_path.relative_to(ROOT)),
        "audio": str(audio_path.relative_to(ROOT)),
        "original_text": original_text,
        "transformed_text": transformed_text,
        "replacements": replacement_log,
        "automatic_spelling_fallbacks": auto_replacements,
        "remaining_latin_words": latin_words,
        "unsupported_myanmar_runs": unsupported_runs,
        "failed_alignment_runs": [],
        "tokenization": [],
        "aligned_tokens": [],
        "caption_results": [],
        "alignment_status": "BLOCKED",
    }

    token_rows = []
    for item in tokenizer_results:
        run = item["run"]
        char_spans = item["char_spans"]

        for token in item["tokens"]:
            candidate_spans = char_spans[token["a"]:token["b"]]
            if not candidate_spans:
                continue

            local_a = min(span[0] for span in candidate_spans)
            local_b = max(span[1] for span in candidate_spans)
            transformed_positions = run["positions"][local_a:local_b]
            if not transformed_positions:
                continue

            transformed_a = min(transformed_positions)
            transformed_b = max(transformed_positions) + 1
            mapped = char_map[transformed_a:transformed_b]
            if not mapped:
                continue

            source_a = min(pair[0] for pair in mapped)
            source_b = max(pair[1] for pair in mapped)
            caption_ids = base.source_captions(
                source_a, source_b, source_spans
            )

            row = {
                "run": item["run_index"],
                "auto_method": item["method"],
                "token": token["text"],
                "token_id": token["id"],
                "transformed_start": transformed_a,
                "transformed_end": transformed_b,
                "source_start": source_a,
                "source_end": source_b,
                "caption_ids": caption_ids,
                "start": min(
                    (span["start"] for span in source_spans
                     if span["caption"] in caption_ids),
                    default=None,
                ),
                "end": max(
                    (span["end"] for span in source_spans
                     if span["caption"] in caption_ids),
                    default=None,
                ),
            }
            token_rows.append(row)

    result["tokenization"] = token_rows

    caption_rows = []
    for caption in captions:
        caption_rows.append({
            "caption": caption["index"],
            "start": caption["start"],
            "end": caption["end"],
            "text": caption["text"],
            "tokens": [
                row["token"]
                for row in token_rows
                if caption["index"] in row["caption_ids"]
            ],
        })
    result["caption_results"] = caption_rows

    write_json(output_dir / "result.json", result)

    with (output_dir / "tokens.csv").open(
        "w", newline="", encoding="utf-8-sig"
    ) as file:
        fields = [
            "run", "auto_method", "token", "token_id",
            "transformed_start", "transformed_end",
            "source_start", "source_end",
            "caption_ids", "start", "end",
        ]
        writer = csv.DictWriter(file, fieldnames=fields)
        writer.writeheader()
        for row in token_rows:
            csv_row = dict(row)
            csv_row["caption_ids"] = ",".join(
                str(x) for x in row["caption_ids"]
            )
            writer.writerow(csv_row)

    (output_dir / "transformed.txt").write_text(
        transformed_text, encoding="utf-8"
    )

    print("Myanmar runs:", len(runs))
    print("Tokenized runs:", len(tokenizer_results))
    print("Automatic spelling fallbacks:", len(auto_replacements))
    print("Unsupported Myanmar runs:", len(unsupported_runs))
    print("Remaining Latin words:", latin_words)
    print("Token count:", len(token_rows))

    if not token_rows:
        result["alignment_status"] = "BLOCKED"
        result["block_reason"] = "No Myanmar runs could be tokenized."
        write_json(output_dir / "result.json", result)
        print("ALIGNMENT BLOCKED: no tokenizable Myanmar runs.")
        print("Output:", output_dir)
        return 2

    model, cmvn, mel = base.load_bundle(
        Path(model_dir),
        max(int(value) for value in vocab.values()) + 1,
    )
    waveform = base.audio_load(audio_path)
    waveform_samples = waveform.shape[-1]
    duration = waveform_samples / base.SR

    aligned = []
    failed_runs = []

    for item in tokenizer_results:
        run = item["run"]
        run_rows = [
            row for row in token_rows
            if row["run"] == item["run_index"]
        ]
        if not run_rows:
            continue

        source_positions = run["positions"]
        if not source_positions:
            continue

        source_a = min(
            char_map[position][0] for position in source_positions
        )
        source_b = max(
            char_map[position][1] for position in source_positions
        )

        try:
            window_start, window_end = base.window_for(
                source_a, source_b, source_spans, duration
            )
            sample_start = max(0, int(window_start * base.SR))
            sample_end = min(
                waveform_samples, int(window_end * base.SR)
            )
            crop = waveform[..., sample_start:sample_end]

            if crop.shape[-1] < int(0.15 * base.SR):
                raise ValueError("Audio crop is shorter than 150 ms.")

            log_probs = base.log_probs_for(
                model, cmvn, mel, crop
            )
            ids = [row["token_id"] for row in run_rows]
            frame_spans, score = base.viterbi(log_probs, ids)

            if len(frame_spans) != len(run_rows):
                raise ValueError(
                    "Viterbi token count does not match run token count."
                )

            for row, frame in zip(run_rows, frame_spans):
                first, last, token_score = frame
                aligned.append({
                    **row,
                    "first_frame": first,
                    "last_frame": last,
                    "start_seconds": (
                        window_start + first * base.FRAME_SEC
                    ),
                    "end_seconds": (
                        window_start + (last + 1) * base.FRAME_SEC
                    ),
                    "mean_log_probability": token_score,
                    "run_mean_frame_score": score,
                })

        except Exception as exc:
            failed_runs.append({
                "run": item["run_index"],
                "text": run["text"],
                "error": f"{type(exc).__name__}: {exc}",
            })

    result["aligned_tokens"] = aligned
    result["failed_alignment_runs"] = failed_runs

    aligned_run_count = len({row["run"] for row in aligned})
    all_runs_succeeded = (
        len(tokenizer_results) == len(runs)
        and aligned_run_count == len(runs)
        and not unsupported_runs
        and not failed_runs
        and not latin_words
    )

    if not aligned:
        result["alignment_status"] = "BLOCKED"
        result["block_reason"] = "No Myanmar runs could be aligned."
        exit_code = 2
    elif all_runs_succeeded:
        result["alignment_status"] = "COMPLETED"
        exit_code = 0
    else:
        result["alignment_status"] = "PARTIAL"
        result["block_reason"] = (
            "Some runs were unsupported, ambiguous, failed alignment, "
            "or contain remaining Latin words."
        )
        exit_code = 0

    result["aligned_run_count"] = len({
        row["run"] for row in aligned
    })
    run_scores = {
        row["run"]: row["run_mean_frame_score"]
        for row in aligned
    }
    result["mean_frame_score"] = (
        sum(run_scores.values()) / len(run_scores)
        if run_scores else None
    )

    write_json(output_dir / "result.json", result)

    with (output_dir / "aligned-tokens.csv").open(
        "w", newline="", encoding="utf-8-sig"
    ) as file:
        fields = list(aligned[0].keys()) if aligned else []
        writer = csv.DictWriter(file, fieldnames=fields)
        if fields:
            writer.writeheader()
            writer.writerows(aligned)

    print("ALIGNMENT", result["alignment_status"])
    print("Aligned tokens:", len(aligned))
    print("Aligned runs:", result["aligned_run_count"])
    print("Failed alignment runs:", len(failed_runs))
    print("Output:", output_dir)
    return exit_code


if __name__ == "__main__":
    sys.exit(main())