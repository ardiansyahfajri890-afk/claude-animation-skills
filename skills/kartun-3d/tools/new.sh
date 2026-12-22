#!/usr/bin/env bash
# new.sh <project folder> : a fresh project = engine + starter story + sound cue file
set -euo pipefail; K="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"; D="${1:?usage: new.sh <folder>}"
[ -e "$D/web/story.js" ] && { echo "$D already holds a project"; exit 1; }
mkdir -p "$D"; cp -r "$K/engine/." "$D/"; cp "$K"/tools/{align,transcribe,narrate}.py "$D/tools/"; mkdir -p "$D/audio"
printf 'frames/\nstills/\n*.mp4\naudio/*.wav\n__pycache__/\n' > "$D/.gitignore"; echo "project: $(cd "$D" && pwd)"
