#!/bin/bash
# Stamp the corner logo onto a finished MP4 whose frames are gone: the video is encoded once more, the audio is copied untouched.
# When the frames still exist, use CAP=... with final.sh instead (one encode less).
# Usage: capmp4.sh <in.mp4> <out.mp4> [crf=17] [stamp png, default ../tanda/cap-video.png] [x=34] [y=202]
export PATH="/nix/var/nix/profiles/default/bin:$PATH"; set -e
IN="$1"; OUT="$2"; CRF="${3:-17}"; CAP="${4:-$(dirname "$0")/../tanda/cap-video.png}"
[ -n "$OUT" ] || { echo "usage: capmp4.sh <in.mp4> <out.mp4> [crf] [stamp png] [x] [y]"; exit 1; }
[ -f "$CAP" ] || { echo "no stamp at $CAP"; exit 1; }
ffmpeg -v error -y -i "$IN" -i "$CAP" -filter_complex "[0:v][1:v]overlay=${5:-34}:${6:-202}[v]" -map "[v]" -map 0:a:0 -c:v libx264 -preset medium -crf "$CRF" -pix_fmt yuv420p -c:a copy -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,nb_frames -of compact "$OUT"
