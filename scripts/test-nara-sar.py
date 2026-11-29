#!/usr/bin/env python3
import argparse
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("audio")
parser.add_argument("--model-dir", default="nara-sar")
args = parser.parse_args()

audio = Path(args.audio).resolve()
model = Path(args.model_dir).resolve()
out = Path("nara-sar-test-output")
out.mkdir(exist_ok=True)

wav = (out / "input-16k-mono.wav").resolve()
subprocess.run([
    "ffmpeg", "-y", "-i", str(audio),
    "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(wav)
], check=True)

cmd = [
    "python", str(model / "transcribe.py"),
    "--audio", str(wav),
    "--json",
    "--threads", "2"
]
with (out / "transcription.json").open("w", encoding="utf-8") as f, (out / "transcription.log").open("w", encoding="utf-8") as log:
    subprocess.run(cmd, cwd=model, stdout=f, stderr=log, check=True)

print(f"Transcription output: {out / 'transcription.json'}")
