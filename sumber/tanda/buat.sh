#!/bin/bash
# Regenerate logo-profil.png, logo-bulat.png and cap-video.png from the cast in a project's web/toon.js.
# Usage: bash buat.sh [web dir with toon.js, default ../shorts/jokowi-part4/web]
export PATH="/nix/var/nix/profiles/default/bin:$PATH"; set -e
WEB="$(cd "${1:-$(dirname "$0")/../shorts/jokowi-part4/web}" && pwd)"
cd "$(dirname "$0")"
mkdir -p node_modules work; ln -sfn /opt/node22/lib/node_modules/playwright node_modules/playwright
node mark.mjs "$WEB" work/logo.png "$(cat pilihan.json)"
python3 mkcap.py work/logo_profil.png work/logo_bulat.png .
