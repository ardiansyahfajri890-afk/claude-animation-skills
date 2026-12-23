#!/usr/bin/env bash
# build.sh [name]  renders every frame, adds audio/mix.wav -> <name>.mp4   (WORKERS=4 ; RESUME=1 keeps frames already made)
set -euo pipefail; cd "$(dirname "$0")"; source "${KARTUN_HOME:-$HOME/.cache/kartun-3d}/env.sh"; n=${WORKERS:-4}; O="${1:-$(basename "$PWD")}.mp4"
[ -f audio/mix.wav ] || { echo "make the sound first: \$PY audio.py"; exit 1; }
D=$(python3 -c "import re;print(re.search(r'DUR=([\d.]+)',open('web/timing.js').read())[1])")
[ "${RESUME:-}" ] || rm -rf frames; pids=(); for ((i=0;i<n;i++)); do W=$i/$n node render.mjs frames "0-$D" & pids+=($!); done; for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i audio/mix.wav -c:v libx264 -preset medium -crf 22 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 192k -shortest -movflags +faststart part.mp4 && mv part.mp4 "$O"
ffmpeg -v error -i "$O" -f null - && ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 "$O"
ffmpeg -hide_banner -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):" ; echo "done: $PWD/$O"
