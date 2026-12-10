#!/usr/bin/env bash
# Render every frame (1080x1920 jpg) into frames/ with a pool of headless-chromium workers; resumable (RESUME=1 skips existing frames).
#   bash render_all.sh [workers=4] [first=0] [last=3275] [chunk=120] [quality=0.93]     env: SCALE=0.5 (quick low-res pass), FRAMES=frames (output dir)
# Frames are pure functions of the frame number, so chunks are independent.
set -e
cd "$(dirname "$0")"
N=${1:-4}; A=${2:-0}; B=${3:-3275}; C=${4:-120}; Q=${5:-0.93}
FR=${FRAMES:-frames}; mkdir -p "$FR" work
: > work/chunks.txt
for ((s=A; s<=B; s+=C)); do e=$((s+C-1)); ((e>B)) && e=$B; echo "$s-$e" >> work/chunks.txt; done
export Q FR RESUME=1 NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules}
xargs -P "$N" -I{} bash -c 'node render.mjs "$FR" "{}" 1 "$Q" >> work/render_{}.log 2>&1 || echo "FAILED chunk {}"' < work/chunks.txt
echo "frames present: $(ls "$FR"/f*.jpg 2>/dev/null | wc -l) / $((B-A+1))"
