# Munir — noir documentary reel (9:16, 87 s)

Canvas-2D engine (no three.js). Every frame is a pure function of its number; narration timing comes from `audio/voice_words.json`.

- `web/engine.js` camera layers, rim light, smoke, type, captions, bloom/grain. `web/fig.js` silhouettes, suitcase, airliner, Munir portrait.
- `web/shots1.js` shots 1–8, `web/shots2.js` shots 9–22, `web/main.js` shot list and transitions.
- Red thread = the visual link: luggage tag → flight route → ECG → lab chart → evidence board → question mark.
- `tools/build_data.mjs` builds `web/words.js` and `web/land.js` (Natural Earth 50m). `tools/snap.mjs t:1.2,3.4 out.jpg .33` makes contact sheets.

Build: `bash render_all.sh 3` → `<venv>/bin/python audio.py` → `MIX=audio/mix.wav bash finish.sh "Munir"`.
`CHECK=1` on audio.py lists the words closest to being masked by music or effects.

Content notes: the portrait was drawn without a supplied photo. The forensic chart is illustrative (no dose shown). Muchdi PR is shown as acquitted ("DIVONIS BEBAS"). Nobody is shown as the one who gave the order.
