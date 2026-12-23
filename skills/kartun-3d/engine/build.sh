#!/usr/bin/env bash
# build.sh [name]      draws the film, adds audio/mix.wav and makes
#   <name>.mp4         1440x2560, 60 frames per second: the best copy, for keeping, Instagram and big screens
#   <name>_1080.mp4    1080x1920, 60 frames per second, scaled down from the same picture: plays on every phone, for TikTok, Shorts, WhatsApp
# Stopped halfway? Run it again, it goes on. Changed a shot? Run it again, only that shot is drawn again (the pieces are in work/).
#   DRAFT=1 540x960 at 30, to judge the movement -> <name>_draft.mp4 ;  W=1080 smaller and faster, one file ;  FPS=30 ;  WORKERS=3
#   CRF=22 smaller files, CRF=17 larger ones (19 is the standard; the drawn pieces are used again) ;  PRESET=medium packs faster, a little larger
set -euo pipefail; cd "$(dirname "$0")"; E="${KARTUN_HOME:-$HOME/.cache/kartun-3d}/env.sh"; [ -f "$E" ] || { echo "run tools/setup.sh of the skill first"; exit 1; }; source "$E"
[ -f audio/mix.wav ] || { echo "make the sound first: \$PY audio.py"; exit 1; }
N="${1:-$(basename "$PWD")}"; if [ "${DRAFT:-}" ]; then W=540 FPS=30 PRESET=${PRESET:-veryfast} N="${N}_draft"; fi; export W="${W:-1440}" FPS="${FPS:-60}"; node render.mjs film; H=$((W*16/9)); D="work/${W}x$FPS"
# the pieces are numbered frame by frame, so rounded time stamps can never drop or repeat a frame
IN=(-f concat -safe 0 -i "$D/list.txt" -i audio/mix.wav); Q="settb=1/$FPS,setpts=N"; C="chr_pos=0"; V="chr_pos=128"
# level, reference frames and peak rate stay within what phones and the upload sites accept for that size
OUT(){ local L="4.2 -refs 4 -maxrate 16M -bufsize 32M"; [ "$1" -le 1080 ] || L="5.1 -refs 8 -maxrate 24M -bufsize 48M"; [ "$1" -le 1440 ] || L="5.2 -refs 5 -maxrate 60M -bufsize 120M"
  echo "-map 1:a -r $FPS -c:v libx264 -preset ${PRESET:-slow} -tune animation -crf ${CRF:-19} -profile:v high -level $L -bf 4 -aq-mode 3 -g $((FPS*2)) -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -chroma_sample_location left -c:a aac -b:a 256k -movflags +faststart"; }
if [ "$W" -gt 1080 ]; then echo "packing two files"; ffmpeg -v error -y "${IN[@]}" -filter_complex "[0:v]$Q,split[a][b];[b]scale=1080:1920:in_h_$C:in_v_$V:out_h_$C:out_v_$V:flags=lanczos+accurate_rnd,format=yuv420p[c]" -map '[a]' $(OUT "$W") "$D/a.mp4" -map '[c]' $(OUT 1080) "$D/b.mp4"; F=("$N.mp4" "${N}_1080.mp4")
else ffmpeg -v error -y "${IN[@]}" -filter_complex "[0:v]$Q[a]" -map '[a]' $(OUT "$W") "$D/a.mp4"; F=("$N.mp4"); fi
want=$(sed -n 's/.*DUR=\([0-9.]*\).*/\1/p' web/timing.js | awk -v f="$FPS" '{printf "%d",$1*f+.5}'); i=0
for p in a b; do [ $i -lt ${#F[@]} ] || break; n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$D/$p.mp4"); [ "$n" = "$want" ] || { echo "PROBLEM: $n frames, expected $want; nothing was replaced"; exit 1; }; mv "$D/$p.mp4" "${F[$i]}"; i=$((i+1)); done
for f in "${F[@]}"; do echo "$PWD/$f  $(du -m "$f" | cut -f1) MB  $(ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,nb_frames,duration -of csv=p=0 "$f")"; done
ffmpeg -hide_banner -i "$N.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
