#!/bin/bash
# Raise the normalized mix by a fixed gain and swap it into every MP4 of a project (video streams untouched), then print loudness and true peak.
# Usage: gainfix.sh <project dir> <gain dB> <mp4> [<mp4> ...]
export PATH="/nix/var/nix/profiles/default/bin:$PATH"; set -e
cd "$1"; G="$2"; shift 2
ffmpeg -v error -y -i mix.wav -af "volume=${G}dB" mix_fix.wav
for f in "$@"; do
  ffmpeg -v error -y -i "$f" -i mix_fix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -aac_coder fast -shortest -movflags +faststart "${f%.mp4}.tmp.mp4"
  mv "${f%.mp4}.tmp.mp4" "$f"
  echo "== $f"
  ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,nb_frames -of compact "$f"
  ffmpeg -hide_banner -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -n 2
done
