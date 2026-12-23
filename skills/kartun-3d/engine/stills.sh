#!/usr/bin/env bash
# stills.sh            one frame per shot -> stills/sheet.jpg (what you show for approval)
# stills.sh 1.2,3.4    those seconds ; stills.sh 2x = two per shot ; W=1440 stills.sh 3.4 = full size, to judge details
set -euo pipefail; cd "$(dirname "$0")"; source "${KARTUN_HOME:-$HOME/.cache/kartun-3d}/env.sh"; rm -rf stills; W=${W:-720} node render.mjs stills stills "${1:-1x}"
c=$(ls stills/f*.jpg | wc -l); col=$((c<5?c:5)); ffmpeg -v error -y -pattern_type glob -i 'stills/f*.jpg' -vf "scale=360:-1:flags=area,tile=${col}x$(((c+col-1)/col)):padding=6" -frames:v 1 stills/sheet.jpg; ls stills; echo "$PWD/stills/sheet.jpg"
