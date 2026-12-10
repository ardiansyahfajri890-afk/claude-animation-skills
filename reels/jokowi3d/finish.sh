#!/usr/bin/env bash
# Encode frames + mix -> mp4 (+720p share copy), then QA.   MIX=../jokowi/audio/mix.wav bash finish.sh "Title Of Short"
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"
MIX="${MIX:-mix_raw.wav}"; mkdir -p out work
ffmpeg -v error -y -i "$MIX" -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -ac 2 work/mix_norm.wav
ffmpeg -v error -y -framerate 30 -i "${FR:-frames}/f%04d.jpg" -i work/mix_norm.wav -map 0:v:0 -map 1:a:0 -vf setsar=1 -aspect 9:16 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,display_aspect_ratio,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"; ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ffmpeg -v error -y -i "$F" -vf "fps=2,scale=180:-1,tile=10x4" -frames:v 1 out/qa_sheet.jpg; echo "$F"
# smaller copy for sharing (720x1280)
ffmpeg -v error -y -i "$F" -vf scale=720:1280:flags=lanczos,setsar=1 -aspect 9:16 -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "${F%.mp4}-720p.mp4" && echo "${F%.mp4}-720p.mp4"
