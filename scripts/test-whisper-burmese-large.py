import argparse
import json
from pathlib import Path

import whisper


def format_timestamp(seconds):
    milliseconds = round(seconds * 1000)
    hours, milliseconds = divmod(milliseconds, 3_600_000)
    minutes, milliseconds = divmod(milliseconds, 60_000)
    seconds, milliseconds = divmod(milliseconds, 1000)
    return f"{hours:02}:{minutes:02}:{seconds:02},{milliseconds:03}"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("audio", type=Path)
    args = parser.parse_args()

    audio = args.audio.resolve()
    if not audio.is_file():
        raise FileNotFoundError(f"Audio file not found: {audio}")

    output_dir = Path("whisper-large-test-output")
    output_dir.mkdir(parents=True, exist_ok=True)

    print(f"Audio: {audio}")
    print("Loading Whisper large-v3 model on CPU...")
    model = whisper.load_model("large-v3", device="cpu")

    print("Transcribing with Burmese language forced...")
    result = model.transcribe(
        str(audio),
        language="my",
        task="transcribe",
        fp16=False,
        verbose=False,
    )

    (output_dir / "transcription.txt").write_text(
        result.get("text", "").strip() + "\n",
        encoding="utf-8",
    )

    (output_dir / "transcription.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    srt_lines = []
    for index, segment in enumerate(result.get("segments", []), start=1):
        text = segment.get("text", "").strip()
        if not text:
            continue
        srt_lines.extend([
            str(index),
            f"{format_timestamp(segment['start'])} --> {format_timestamp(segment['end'])}",
            text,
            "",
        ])

    (output_dir / "transcription.srt").write_text(
        "\n".join(srt_lines),
        encoding="utf-8",
    )

    print(f"Completed. Segments: {len(result.get('segments', []))}")
    print(f"Results saved in: {output_dir}")


if __name__ == "__main__":
    main()
