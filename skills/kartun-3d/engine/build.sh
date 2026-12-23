#!/usr/bin/env bash
# build.sh [name]      draws the film, adds audio/mix.wav and makes
#   <name>.mp4         1440x2560, 60 frames per second: the best copy, for keeping and for big screens
#   <name>_1080.mp4    1080x1920, 60 frames per second, scaled down from the same picture: for uploading
# Stopped halfway? Run it again, it goes on. Changed a shot? Run it again, only that shot is drawn again (the pieces are in work/).
#   DRAFT=1 540x960 at 30, to judge the movement -> <name>_draft.mp4 ;  W=1080 smaller and faster, one file ;  WORKERS=3
set -euo pipefail; cd "$(dirname "$0")"; E="${KARTUN_HOME:-$HOME/.cache/kartun-3d}/env.sh"; [ -f "$E" ] || { echo "run tools/setup.sh of the skill first"; exit 1; }; source "$E"
[ -f audio/mix.wav ] || { echo "make the sound first: \$PY audio.py"; exit 1; }
N="${1:-$(basename "$PWD")}"; if [ "${DRAFT:-}" ]; then W=540 FPS=30 N="${N}_draft"; fi; export W="${W:-1440}" FPS="${FPS:-60}"; node render.mjs film; H=$((W*16/9)); D="work/${W}x$FPS"
# the pieces are numbered frame by frame, so rounded time stamps can never drop or repeat a frame
IN=(-f concat -safe 0 -i "$D/list.txt" -i audio/mix.wav); Q="settb=1/$FPS,setpts=N,scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int"
OUT(){ echo "-map 1:a -r $FPS -c:v libx264 -preset ${PRESET:-medium} -crf ${CRF:-18} -pix_fmt yuv420p -g $((FPS*2)) -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart"; }
if [ "$W" -gt 1080 ]; then ffmpeg -v error -y "${IN[@]}" -filter_complex "[0:v]split[a][b];[a]$Q[big];[b]$Q:w=1080:h=1920[small]" -map '[big]' $(OUT) "$D/a.mp4" -map '[small]' $(OUT) "$D/b.mp4"; mv "$D/a.mp4" "$N.mp4"; mv "$D/b.mp4" "${N}_1080.mp4"; F=("$N.mp4" "${N}_1080.mp4")
else ffmpeg -v error -y "${IN[@]}" -filter_complex "[0:v]$Q[big]" -map '[big]' $(OUT) "$D/a.mp4"; mv "$D/a.mp4" "$N.mp4"; F=("$N.mp4"); fi
for f in "${F[@]}"; do echo "$PWD/$f  $(du -m "$f" | cut -f1) MB"; ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration -of csv=p=0 "$f"; done
ffmpeg -hide_banner -i "$N.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
