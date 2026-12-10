---
name: cartoon-short-kit
description: Turn a voiceover into a finished vertical cartoon short (1080x1920, 30 fps MP4) with 2D bean-head characters as cards in an inked, painted three.js world, rendered headless in Chromium with no GPU and no Remotion, plus a synthesized music bed, SFX, loudness normalization and automatic QA. Use this skill whenever the user wants an animated short, cartoon video, story or history-fact video, animated explainer, or a TikTok / Reels / YouTube Shorts clip made from narration audio, or asks to animate a voice recording or script, even if they never name this kit. Needs the voice audio file; also ask for the script text, because word timing falls back to script alignment when Whisper is not installed.
compatibility: Needs bash, Node 22+ (module.stripTypeScriptTypes), python3 with numpy and Pillow, ffmpeg/ffprobe, git and Playwright with Chromium. Setup downloads three.js r160 (npm or GitHub) and toon.ts from github.com/mromidev/claude-animated-shorts. Works in the claude.ai code sandbox, where CPU rendering takes about 10 s per frame.
---

# Cartoon Short Kit

Audio in, finished vertical cartoon short out. The look: flat 2D bean-head characters drawn on
cards that stand in a painted 3D toon world with black ink outlines, depth of field, gliding
cameras and a colour grade. three.js renders every frame in headless Chromium (no GPU), numpy
synthesizes the music bed and SFX, and ffmpeg encodes and checks the result.

`$KIT` below is the folder this SKILL.md is in (shown with the skill's listing, for example
`/mnt/skills/user/cartoon-short-kit`). It may be read-only: never edit files in it. All work
happens in the project folder that setup creates.

## What's in the kit

| Path | Role |
|---|---|
| `engine/main.js` | Renderer: materials, the 3D set, character cards, ink pass, lens blur, grade, `renderFrame(f)` |
| `engine/paint.js` | Deterministic painted textures: planks, beam, rotten, stone, mossy, grass, dirt, plaster, roof, marble, banner, radial |
| `engine/roman.js` | The cast (`OUTFITS`, `romanFront`) and 2D effect cards, on top of the Pen/head/face library `toon.ts` that setup fetches |
| `engine/motion.js` | Motion helpers for story.js: `camFromKeys` (creep + kicks), `idle`, `walk`, `blinkAt`, `spline`, `q` |
| `example/soldier/` | Worked example "The Soldier Who Never Left" (19.7 s, 592 frames): `story.js` shot plan, `audio.py` music + SFX cue table, `stills.jpg` contact sheet, which is the quality bar |
| `tools/setup.sh` | New project: engine, example starting points, three.js, toon base |
| `tools/timing.py` | Word and phrase timings from the voice |
| `tools/render.mjs` | Renders frames to JPGs in headless Chromium |
| `tools/sheet.py` | Contact sheet of rendered stills |
| `tools/finish.sh` | Normalized mix + frames to MP4, then QA |

## Before you start

Get from the user: the voiceover file (any format ffmpeg reads), the script text, and a title.
Useful but optional: setting or era, the characters, the mood of the music. The kit does not
make the voice; if there is no recording yet, ask for one (a TTS file is fine).

Rendering is slow in the sandbox (step 6), so show the user the shot plan and a preview sheet
and agree on them before the full render. That is the cheapest moment to change anything.

## Workflow

### 1. Set up the project

```bash
P=/home/claude/shorts/<slug>
bash "$KIT/tools/setup.sh" "$P" && cd "$P"
cp "<voice>.mp3" voice.mp3                          # or convert: ffmpeg -v error -y -i "<voice file>" voice.mp3
# save the script text as script.txt
```

Setup copies the soldier example as a starting point: `web/story.js`, `audio.py`, and the
soldier's set inside `web/main.js`. All of it gets replaced for the new story. The tools land in
the project root (`timing.py`, `render.mjs`, `sheet.py`, `finish.sh`), so every command below runs
from `$P`.

### 2. Time the voice

```bash
python3 timing.py voice.mp3 script.txt --out work
```

It prints each phrase with its seconds and frame range, and writes `work/words.json` and
`work/phrases.json` (`duration`, `frames30` = total frames, `phrases`). With faster-whisper or
openai-whisper installed it transcribes; otherwise, the usual case in the sandbox, it finds speech
by silence detection and aligns the script's phrases to it. `NO_ASR` means it needs the script.
Check that each phrase's duration fits its length and fix a phrase that landed in the wrong gap
by hand in `phrases.json`. The syllable counter is tuned for English, so check the alignment more
carefully for other languages (Indonesian, for example).

`TOTAL = frames30`. It goes into story.js, and `DUR = TOTAL / 30` into audio.py.

### 3. Plan the shots

Write the plan before the code. One shot per phrase or beat; shots `[a, b]` run contiguously from
0 to TOTAL-1 and cut on phrase boundaries. Put the phrase table as a comment at the top of
story.js, as the example does. For each shot decide what the line literally shows, who is on
screen with which expression and pose, the camera move, the light, 2D effects and sound hits.

Craft rules, from the look targets and readability notes of claude-animated-shorts, which this kit
is built on:

- The picture starts with the voice (no intro or logo) and the video ends on the last word.
  Illustrate every line literally; props carry the joke.
- Prefer continuous camera moves to hard cuts; glides last 18-40 frames with smootherstep. Every
  hold creeps with a slow push-in, because finish.sh flags 12 or more still frames as a freeze.
- Impact shakes flip sign every frame and decay over 7 frames (`KICKS` in the example); a 4-6
  frame white flash marks a time jump; rolls of 4-5 degrees add drama.
- Depth of field on close-ups, mediums and inserts (about a third of the runtime), focused on the
  eyes. Wide shots stay sharp.
- Light can change with the story beat (day, golden, night).
- Readability: a prop within about 2 m of the lens becomes a cut-off blob at the frame edge, so
  re-check props whenever a camera moves. A foreground prop must be recognisable or gone. Railings
  should cross legs, not torsos. Text and signs need an unlit material to stay readable. Flags and
  symbols must fit the period.
- The kit draws no captions.

### 4. Write `web/story.js`

main.js imports exactly `SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt,
fxAt` from story.js, so keep those names and follow the example's structure:

- `SHOTS`: `{ id, a, b, light }`, plus `shotAt(f)`.
- `LIGHTS` presets and `lightFor(S, f)` for per-shot tweaks: sun `az`/`el`, `sun`/`sunI`,
  `sky`/`ground`/`hemi`, `fog`/`fogNear`/`fogFar`, `skyTop`/`skyHor`, `sat`, `vig`, `shadowExt`,
  optional `gain`, `lift`, `sunDisc`/`sunSize`, and the river's `waterDeep`/`waterShal`/`glint`
  (see step 5).
- `camAt(f)`: per-shot keys `{ f, pos, look, fov, roll }` with smootherstep between them. It
  returns `pos, look, fov, roll`, plus optional `flash` (0-1 white) and `shadowAt` (where the sun's
  shadow box centres). `camFromKeys` in motion.js adds the creep and kicks for you.
- `dofAt(f)`: `{ focus, cinf, near }`. `focus` is the distance from camera to subject (the eyes);
  `cinf` is the blur amount, 0 for sharp.
- `worldAt(f)`: the set's state for this frame, read by `worldState()` in main.js. The two must
  agree on field names.
- `actorsAt(f, T)` returns character cards and `fxAt(f, T)` 2D effect cards; `T` is the toon
  module.
- `DECK` in story.js is the ground height characters stand on and must equal `DECK` in main.js.

Cards (see `drawActors` in main.js) are `{ key, draw(p), x, y, z }` with optional `s` (scale),
`flip`, `yaw`, `roll`, `tint`, `alpha`, `shadow`, `order`, `blob` (ground shadow, drawn only near
DECK) and `ground`. A card is 600x1000 design units, 2.25 m tall, and always turns to face the
camera. Its texture is redrawn only when `key` changes, so round every animated option with `q()`
as the example does: raw floats make a new texture every frame and slow the render badly.

Characters are `T.romanFront(p, outfit, opts)`, wrapped as `R(T, who, opts, pos, extra)` in the
example. Options: `expr`, `blink` (use `blinkAt`), `look` (eye direction, about -1 to 1),
`facing` (-1, 0, 1), `seed` (head shape), arm poses `L` and `R`, `tilt`, `headTilt`, `bob`, `step`
(walk phase 0-1, see `walk` in motion.js), and outfit flags such as `nohelmet`, `web`, `swirl`,
`lift`.

- Expressions: neutral, stern, grin, laugh, whistle, nervous, shock, relief, dazed, pained, smile,
  lick from the toon base, plus snore, stubborn, squint from roman.js.
- Arm poses: hang (default), spear, point, up, wave, hip, belly, temple, lift, shield, cross,
  reach, cheek, thumb.
- New characters: add an entry to `OUTFITS` in `web/roman.js` (keys: tunic, skin, hair, cap,
  apron, dress, cape, toga, beard, moustache, brows, stout, helmet, armor, spear, shield), or draw
  new accessories with the Pen helpers (`p.poly`, `p.stroke`, `p.ell`). Then rebuild, or the
  render keeps the old cast: `cat web/toonbase.js web/roman.js > web/toon.js`.
- Effect cards in roman.js: `fxZ`, `fxLeaf`, `fxDust`, `fxDrip`, `fxWood`, `helmetCard`. The toon
  base adds its own cast and effects (`soldier`, `townsfolk`, `bodySide`, `fxPuff`, `fxCreak`,
  `fxSplash`, `fxNote`, `fxBurst`, `fxStars`, `fxCloud` and more). toon.ts is fetched from the
  upstream repo at setup, so read signatures in `web/toonbase.js` before using one, and grep there
  if a name above doesn't match.

### 5. Build the set in `web/main.js`

Replace these parts for each new story:

- the `// ---------- world ----------` section through the clouds (river, banks, bridge, gate,
  banner, hut, temple, village, trees, hills), keeping `const DECK` (ground height) and the
  `world` group;
- the `helmet prop (3D)` section and `helmetState()`, or its call in `renderFrame`;
- the body of `worldState(S, f)`, which animates the set from `worldAt(f)`.

The river shader's uniforms (`waterU`) are also set in `applyLight()` and at the end of
`worldState()`. Remove those lines if the new set has no water, or keep the water and its LIGHTS
keys.

Keep everything else as it is: renderer, `toon` and `texM`, the ink / normal-depth contract,
helpers (`add`, `box`, `tbox`, `uvScale`), sky, lights, cards, render targets and post,
`applyLight`, `placeSun`, `drawActors`, `swapForNd`, `renderFrame`. Build with the material table
`M` (planks, beams, rotten wood, stone, moss, grass, dirt, plaster, roof, marble, foliage, hills,
metals) and add entries there, for example `texM(P.planks(seed), repeatX, repeatY)`. Far clouds
are painted billboards. Build only what the cameras see: plan the set from the camera keys.

### 6. Preview, then render

Preview every 10th frame and look at it before the full render:

```bash
node render.mjs stills/v1 0-<TOTAL-1> 10
python3 sheet.py stills/v1 work/sheet_v1.jpg 7
```

View the sheet next to `$KIT/example/soldier/stills.jpg`: big readable faces, a clear subject on a
phone screen, no broken or empty frames, light consistent within a shot. `ERR` lines are page
errors, and `page error` means main.js or story.js threw; fix those first. Debug views:
`HASH=#nd` shows the normal/depth pass and `HASH=#e` the ink edges only, for example
`HASH=#e node render.mjs stills/dbg 120`.

The full render runs on the CPU (SwiftShader) at about 10 s per 1080x1920 frame in the claude.ai
sandbox, so a 20 s short (600 frames) takes roughly 1.5-2 hours; a desktop machine is much faster.
Render in chunks that finish well within one command's time limit, with `RESUME=1` so finished
frames are skipped:

```bash
RESUME=1 node render.mjs frames 0-24
RESUME=1 node render.mjs frames 25-49     # and so on up to TOTAL-1
ls frames | wc -l                         # must equal TOTAL
```

If the render can't finish in one turn, tell the user how far it got; the same commands continue
where it stopped, as long as the project folder still exists (sandbox files don't last forever).
finish.sh reads `frames/f%04d.jpg`, so frames must start at 0 with no gaps.

### 7. Sound: `audio.py`

Rewrite the copied audio.py for the new story:

- `DUR = TOTAL / 30`.
- The music bed: `BPM`, the chord progression `prog`, the voices `pluck`, `brass` and `drum`, and
  `MUSIC_END`, where the bed stops for a sting before a drone takes over.
- The SFX cue table: `place(sfx, sound, F(frame), gain)` with frame numbers taken from story.js,
  so every camera kick, flash and effect gets its sound on the same frame. Library: `whoosh`,
  `leaves`, `thunk`, `rumble`, `crash`, `cuckoo`, `scrape`, `ting`, `sting`, `creak`, `snap`,
  `splash`, `water`, `snore`, `noise`.

The bed ducks under the voice automatically. `python3 audio.py` reads `voice.mp3` and writes
`mix_raw.wav`.

### 8. Finish and check

```bash
bash finish.sh "Title Of Short"
```

It normalizes the mix (-14 LUFS, true peak -1.5 dB), encodes `out/Title-Of-Short.mp4` (H.264
CRF 17, AAC 192 kbps, 30 fps), prints duration and size, any freeze or black spans (nothing listed
means none), and the integrated loudness, and writes `out/qa_sheet.jpg`. View the QA sheet; fix a
flagged span (usually a hold without creep) and re-render those frames. Deliver by copying the MP4
to `/mnt/user-data/outputs/` and presenting it.

## Easy mistakes

- `TOTAL` in story.js equals `frames30`, `DUR` in audio.py equals `TOTAL / 30`, and the shots
  cover 0 to TOTAL-1.
- After editing `web/roman.js`, rebuild `web/toon.js`.
- `worldAt()` in story.js and `worldState()` in main.js agree, and `DECK` is the same in both.
- Animated card options are rounded with `q()`.
- setup.sh never writes inside `$KIT`; the toon.ts download is cached in
  `~/.cache/cartoon-short-kit`.

Credits: built on github.com/mromidev/claude-animated-shorts (MIT): toon.ts, look values and
readability rules.
