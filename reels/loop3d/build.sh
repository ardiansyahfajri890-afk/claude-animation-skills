#!/usr/bin/env bash
# Renders every frame and joins it with the soundtrack -> loop-tetes-air.mp4   (WORKERS=4; frames go to frames/, RESUME=1 keeps finished ones)
set -euo pipefail; cd "$(dirname "$0")"; export NODE_PATH="${NODE_PATH:-$(npm root -g)}"; n=${WORKERS:-4}
[ -f audio/mix.wav ] || { echo "make the sound first: see README.md"; exit 1; }
D=$(python3 -c "import re;print(re.search(r'DUR=([\d.]+)',open('web/timing.js').read())[1])")
[ "${RESUME:-}" ] || rm -rf frames; pids=(); for ((i=0;i<n;i++)); do W=$i/$n node render.mjs frames "0-$D" & pids+=($!); done; for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i audio/mix.wav -c:v libx264 -preset medium -crf 22 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart part.mp4 && mv part.mp4 loop-tetes-air.mp4
echo "done: $PWD/loop-tetes-air.mp4"
