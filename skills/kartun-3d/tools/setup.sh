#!/usr/bin/env bash
# One-time setup, safe to re-run: Python tools, the reference voice, the speech checker and Playwright. About 650 MB in ~/.cache/kartun-3d
#   setup.sh            install what is missing
#   setup.sh en         also the English reference voice (for align.py --lang en)
set -euo pipefail
H="${KARTUN_HOME:-$HOME/.cache/kartun-3d}"; mkdir -p "$H"; cd "$H"; R=https://github.com/k2-fsa/sherpa-onnx/releases/download
for c in ffmpeg node npm python3 curl; do command -v $c >/dev/null || { echo "missing: $c (install it first)"; exit 1; }; done
# the speech checker downloads while the rest installs
(if [ ! -f whisper/small-tokens.txt ]; then rm -rf dl-w; mkdir -p dl-w whisper; curl -fL --retry 3 -sS -o dl-w/w.tbz "$R/asr-models/sherpa-onnx-whisper-small.tar.bz2"; tar xjf dl-w/w.tbz -C dl-w; find dl-w -name 'small-*.int8.onnx' -exec mv {} whisper/ \;; find dl-w -name small-tokens.txt -exec mv {} whisper/ \;; rm -rf dl-w; fi) & whisper=$!
[ -x venv/bin/python ] || python3 -m venv venv
venv/bin/python -c "import piper_tts,sherpa_onnx,scipy,soundfile,onnx" 2>/dev/null || venv/bin/pip install -q "piper-tts==1.9.2" numpy scipy soundfile onnx onnxruntime sherpa-onnx
voice(){ [ -f "voice-$1.onnx" ] && [ -f "voice-$1.onnx.json" ] && return; local dl=dl-$1; rm -rf $dl; mkdir $dl; curl -fL --retry 3 -sS -o $dl/v.tbz "$R/tts-models/$2.tar.bz2"; tar xjf $dl/v.tbz -C $dl; local f; f=$(find $dl -name '*.onnx' | head -1); cp "$f.json" tmp-$1.onnx.json; cp "$f" tmp-$1.onnx; (cd "$H" && venv/bin/python -m piper_tts.patch_voice_with_alignment tmp-$1.onnx >/dev/null); mv tmp-$1.onnx.json "voice-$1.onnx.json"; mv tmp-$1.onnx "voice-$1.onnx"; rm -rf $dl; }
voice id vits-piper-id_ID-news_tts-medium
if [ "${1:-}" = en ]; then voice en vits-piper-en_US-lessac-medium; fi
wait $whisper
NP="$(npm root -g)"
if ! NODE_PATH="$NP:$H/node_modules" node -e "require('playwright')" 2>/dev/null; then npm i --silent --prefix "$H" playwright && (cd "$H" && npx playwright install chromium); fi
echo "export KARTUN_HOME='$H' PY='$H/venv/bin/python' NODE_PATH='$NP:$H/node_modules'" > env.sh
echo "ready: $H"
