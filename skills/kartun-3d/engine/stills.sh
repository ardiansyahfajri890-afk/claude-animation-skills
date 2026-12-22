#!/usr/bin/env bash
# stills.sh            one frame per shot -> stills/sheet.jpg (what you show for approval)
# stills.sh 1.2,3.4    those seconds ; stills.sh 2x = two per shot
set -euo pipefail; cd "$(dirname "$0")"; source "${KARTUN_HOME:-$HOME/.cache/kartun-3d}/env.sh"; n=${WORKERS:-3}; rm -rf stills; mkdir stills; pids=()
for ((i=0;i<n;i++)); do W=$i/$n SCALE=${SCALE:-.5} node render.mjs stills "${1:-1x}" & pids+=($!); done; for p in "${pids[@]}"; do wait "$p"; done
c=$(ls stills/f*.jpg | wc -l); col=$((c<5?c:5)); ffmpeg -v error -y -pattern_type glob -i 'stills/f*.jpg' -vf "scale=360:-1,tile=${col}x$(((c+col-1)/col)):padding=6" -frames:v 1 stills/sheet.jpg; ls stills; echo "$PWD/stills/sheet.jpg"
