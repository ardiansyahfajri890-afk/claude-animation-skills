# Loop tetes air

Vertical 3D cartoon short (1080x1920, 30 fps, 35 s, Indonesian): why roller coaster loops are teardrops, not circles.
2D cut-out characters stand in a three.js (r170) fairground. Everything is drawn in code; no image or model files.

| File | What |
|---|---|
| `script.json` | Narration. `shown|spoken` gives a word its own pronunciation, `_` joins two words, `gap` is the pause after a line (s) |
| `tools/voice.py` | Narration -> `audio/vo.wav` and `web/timing.js` (word times) |
| `tools/audio.py` | Music and sound effects, mixed under the voice -> `audio/mix.wav` |
| `web/shots.js` | The edit: 12 shots, each a pure function of time, keyed to the spoken words |
| `web/cast.js` | Characters: faces, outfits, poses |
| `web/world.js`, `web/track.js` | Fairground, light, car; the track that morphs from circle to teardrop |
| `web/overlay.js` | Captions, G gauge, arrows, sparks, confetti |
| `render.mjs`, `build.sh` | Stills (`node render.mjs out 3.9,12.4`) and the full video |

## Build
```bash
export NODE_PATH=$(npm root -g)          # where playwright is installed
pip install piper-tts onnx scipy soundfile
# voice: vits-piper-id_ID-news_tts-medium, from the tts-models release of k2-fsa/sherpa-onnx
python -m piper_tts.patch_voice_with_alignment id_ID-news_tts-medium.onnx
python tools/voice.py id_ID-news_tts-medium.onnx && python tools/audio.py && bash build.sh
```
Speech differs slightly each time it is generated, so run all three steps in that order.
The voice model ships without a clear licence note: check it, or use your own recording, before commercial use.
12G is the figure usually given for early circular loops; 5G is typical of modern teardrop ones.
