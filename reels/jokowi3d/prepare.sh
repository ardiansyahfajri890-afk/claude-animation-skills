#!/usr/bin/env bash
# One-time setup of generated/third-party files in a fresh checkout:  bash reels/jokowi3d/prepare.sh
#  - web/lib/three.module.js  (three.js r160 from npm / GitHub)
#  - web/toonbase.js          (Pen/head/face library from mromidev/claude-animated-shorts, MIT, types stripped)
#  - web/toon.js              (= toonbase.js + roman.js + cast.js)
#  - node_modules/playwright  (symlink to the global install)
set -e; P="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$P/web/lib" "$P/out" "$P/work"
if [ ! -f "$P/web/lib/three.module.js" ]; then
  ( cd /tmp && rm -rf _three && mkdir _three && cd _three && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz && cp package/build/three.module.js "$P/web/lib/" ) \
  || ( cd /tmp && rm -rf _t3 && git clone -q --depth 1 --filter=blob:none --sparse --branch r160 https://github.com/mrdoob/three.js _t3 && cd _t3 && git sparse-checkout set build && cp build/three.module.js "$P/web/lib/" )
fi
if [ ! -f "$P/web/toonbase.js" ]; then
  CACHE="${XDG_CACHE_HOME:-$HOME/.cache}/cartoon-short-kit"; TOON="$CACHE/toon.ts"
  if [ ! -f "$TOON" ]; then mkdir -p "$CACHE"; rm -rf /tmp/_cas; git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts /tmp/_cas && cp /tmp/_cas/templates/bridge/toon.ts "$TOON"; fi
  node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync(process.argv[2],m.stripTypeScriptTypes(fs.readFileSync(process.argv[1],'utf8'),{mode:'transform'}))" "$TOON" "$P/web/toonbase.js"
fi
bash "$P/build.sh"
mkdir -p "$P/node_modules"; [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
echo "ready: $P"
