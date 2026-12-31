#!/bin/bash
# One-time setup, from the series folder: bash .claude/skills/book-reel-series/scripts/setup.sh
# Installs the free voice + speech-check tools into ./.tools (about 1.5 GB). Safe to run again.
set -e
mkdir -p .tools/kokoro .tools/asr
[ -d .tools/venv ] || python -m venv .tools/venv
PY=.tools/venv/Scripts/python; [ -f "$PY.exe" ] || PY=.tools/venv/bin/python
"$PY" -m pip install -q --only-binary=:all: kokoro-onnx soundfile numpy scipy faster-whisper
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -f ".tools/kokoro/$f" ] || { curl -sSfL -o ".tools/kokoro/$f.part" "$B/$f" && mv ".tools/kokoro/$f.part" ".tools/kokoro/$f"; }
done
"$PY" -c "from faster_whisper import WhisperModel; WhisperModel('small.en',device='cpu',compute_type='int8',download_root='.tools/asr')"
echo "setup ok"
