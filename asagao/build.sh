#!/bin/sh
# LIB = Lemo-Opuscar の場所(既定 ~/lemo-opuscar)。ffmpeg 7 以上が必要。
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
[ -f "$HERE/paper.jpg" ] || (cd "$HERE" && "$PY" paper.py)
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers 4 --out "$HERE/out/video.mp4" &
R=$!
"$PY" "$HERE/mix.py"
wait $R
"$PY" core/render/srt.py "$HERE/cues.json" "$HERE/subtitles_ja.srt"
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/asagao.mp4" 30 1
ffmpeg -y -loglevel error -ss 20.5 -i "$HERE/asagao.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
