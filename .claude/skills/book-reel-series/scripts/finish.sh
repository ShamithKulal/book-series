#!/bin/bash
# From the episode folder: bash <skill>/scripts/finish.sh <rendered.mp4> <final.mp4> <series folder>
# Sets loudness to about -14 LUFS, then checks the final file. Look at review.jpg yourself afterwards.
set -e
I="$1"; O="$2"; R="$3"; PY="$R/.tools/venv/Scripts/python"; [ -f "$PY.exe" ] || PY="$R/.tools/venv/bin/python"
L=$(ffmpeg -hide_banner -nostats -i "$I" -vn -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}')
G=$(python -c "print(round(max(-12,min(12,-14-($L))),2))"); echo "loudness $L LUFS, gain $G dB"
ffmpeg -v error -y -i "$I" -c:v copy -af "volume=${G}dB,alimiter=limit=0.82:level=false" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$O"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of compact "$O"
E=$(ffmpeg -v error -i "$O" -f null - 2>&1 | head -5); [ -z "$E" ] && echo "decode ok" || { echo "DECODE ERRORS: $E"; exit 1; }
ffmpeg -hide_banner -nostats -i "$O" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E " I:|Peak:" | tail -2
ffmpeg -v error -y -i "$O" -vf "fps=1/2,scale=270:-1,tile=10x5" -frames:v 1 "$(dirname "$O")/review.jpg"
PYTHONIOENCODING=utf8 "$PY" tools/check_voice.py "$R/.tools/asr" "$O"
