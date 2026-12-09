#!/bin/bash
export PATH="/nix/var/nix/profiles/default/bin:$PATH"; set -e; cd "$(dirname "$0")"; mkdir -p out
V=out/Dari-Solo-ke-Jakarta.mp4
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix_raw.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$V"
bash ../../shorts-src/loudnorm2.sh "$PWD" "$V"
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v:0 -map 1:a:0 -vf ass=work/sub_caps.ass -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "${V%.mp4}-subtitle.mp4"
ffmpeg -v error -y -i "$V" -c:v libx264 -preset medium -crf 26 -c:a copy -movflags +faststart "${V%.mp4}-ringan.mp4"
echo "--- QA"; ffmpeg -i "$V" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -v error -y -i "${V%.mp4}-subtitle.mp4" -vf "fps=1/3,scale=180:-1,tile=9x4" -frames:v 1 out/qa_sheet.jpg; ls -la out
