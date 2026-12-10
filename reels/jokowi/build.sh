#!/usr/bin/env bash
# Renders every shot in parallel, joins them and muxes with audio/mix.wav  ->  jokowi-periode-1.mp4
#   bash build.sh            (WORKERS=4 by default; AUDIO_ONLY=1 reuses silent.mp4 and only re-muxes)
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENGINE="$(cd "$DIR/../../skills/stick-figure/engine" && pwd)"
export NODE_PATH="${NODE_PATH:-/opt/node22/lib/node_modules}"
WORKERS="${WORKERS:-4}"; NAME=jokowi-periode-1
cd "$DIR"
if [ "${AUDIO_ONLY:-0}" != "1" ] || [ ! -f silent.mp4 ]; then
  N=$(cat web/shots_a.js web/shots_b.js web/shots_c.js | grep -c "SHOTS.push")
  echo "== rendering $N shots with $WORKERS workers"
  rm -rf seg; mkdir -p seg; pids=()
  for ((w = 0; w < WORKERS; w++)); do
    ids=""; for ((i = w; i < N; i += WORKERS)); do ids="${ids:+$ids,}$i"; done
    [ -n "$ids" ] && { node "$ENGINE/tools/render.js" segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); }
  done
  for p in "${pids[@]}"; do wait "$p"; done
  [ "$(ls seg/shot_??.mp4 | wc -l)" -eq "$N" ] || { echo "a shot failed to render, see $DIR/seg/log*.txt"; exit 1; }
  for f in seg/shot_??.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
  ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4
fi
echo "== mux"
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "alimiter=limit=0.8:attack=2:release=60,loudnorm=I=-14:TP=-1.5:LRA=9" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$NAME.part.mp4"
mv "$NAME.part.mp4" "$NAME.mp4"; echo "done: $DIR/$NAME.mp4"
