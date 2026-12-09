#!/bin/bash
# Two-pass loudness normalization of mix_raw.wav -> mix.wav (-14 LUFS, true peak -1.5 dB), then swap the audio into the MP4 (video stream untouched).
set -e
cd "$1"; V="$2"
J=$(ffmpeg -hide_banner -nostats -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$J" | /usr/local/bin/python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
I=$(get input_i); TP=$(get input_tp); LRA=$(get input_lra); TH=$(get input_thresh); OFF=$(get target_offset)
echo "pass 1: I=$I TP=$TP LRA=$LRA thresh=$TH offset=$OFF"
ffmpeg -v error -y -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=7:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF" -ar 48000 -ac 2 mix.wav
ffmpeg -v error -y -i "$V" -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "${V%.mp4}.tmp.mp4"
mv "${V%.mp4}.tmp.mp4" "$V"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -of compact "$V"
ffmpeg -hide_banner -nostats -i "$V" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:" | tail -n 2
