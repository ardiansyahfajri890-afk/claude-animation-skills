# Gibran — dari anak punk ke Wakil Presiden (3D cartoon short, same engine as jokowi3d)

Vertical 1080x1920 @30 fps, 108.7 s = 3261 frames. Voice: `audio/voice.mp3` (ElevenLabs, Indonesian) with word timings `audio/voice_words.json`.
- `python3 tools/gib_plan.py` -> `web/plan.js`, `web/words_data.js`, `audio/plan.json` (24 shots G1-G24 cut on sentence starts, beat cues per shot)
- Gibran's face: stencil traced from `ref/gibran_face_stencil_ref.jpg` (OpenCV contours) -> `gibFace` in `web/gib_cast.js` (outfits `gib gibPunk gibStudent gibChef gibBatik gibSash gibSuit gibSuitBare gibBaby`, plus `teguh`; mohawk + neat hair). `bash build.sh` rebuilds toon.js.
- Shots: `web/parts/story_g.js`; sets: `web/sets/g_street|g_campus|g_kitchen|g_stage|g_balaikota.js` (+ palace from jokowi3d).
- Audio: `<venv with numpy scipy soundfile>/bin/python audio.py` -> `audio/mix.wav` (music bed + SFX on every beat, ducked under the voice).
- Render: `bash prepare.sh` once, then `bash render_all.sh 3 0 3260` (4 workers can run out of memory), then `MIX=audio/mix.wav bash finish.sh "Gibran Dari Punk ke Wapres"`.

---
(engine notes from the Jokowi reel follow)

# Jokowi periode 1 — 3D cartoon short (cartoon-short-kit engine, extended)

Vertical 1080x1920 @30 fps, 109.2 s = 3276 frames (0..3275), Indonesian voiceover (ElevenLabs) + music/SFX already mixed (`../jokowi/audio/mix.wav`, keyed to the same plan).
**Look = the user's reference episode**: round big-head 2D "cards" (skin-tone bean head, black bowl-cut hair / black peci, egg torso, thin gray arms, stilt legs, painted ink outline)
standing in a painted 3D toon world (textured walls, terracotta roofs, columns, 3D signboards), black ink outlines from depth/normal edges, depth-of-field, warm light, gliding cameras;
UPPERCASE white captions with dark outline at y≈1472 (automatic); cream pill labels with a red border near the top (`nameTag`). Energetic: nothing is ever static.

**Look at these first** (Read tool): `ref/reference_sheet.jpg` (frames of the user's reference episode — the target look) and `ref/cast_sheet.png` (every `CAST` outfit, labelled; last row = `T.mkCrowd` samples).

## Pipeline in one paragraph
`web/main.js` renders a frame: active **set** (3D scene, `sets/*.js`) + **cards** (`actors`, painted 2D billboards) + `fx` cards -> colour pass, normal/depth pass, ink + grade pass, DOF -> 1080x1920 canvas -> **overlay**
(`ov`, 2D screen-space graphics: labels, calendars, counters, stickers, confetti, speed lines) -> whip transition (automatic, from plan `tr`) -> captions (automatic) -> fade out at the very end.
Shots with `skip3d:true` skip WebGL and draw only `bg` + `ov` (fast; use for calendars, title cards, maps, price signs...).

## Files (shared = read-only for part authors; add NEW files with your own prefix instead of editing them)
- `web/plan.js` (generated) — `PLAN` shot slots `{id,part,title,a,b,start,end,tr,beats[]}`; `web/words_data.js` — `WORDS` word timings; `kit/words.js` — `wordT('bekerja')`, `sayIn(t0,t1)`.
- `web/main.js` engine, `lights.js` presets, `story.js` merge, `kit/shot.js` + `kit/actors.js` authoring helpers, `toon.js` (= `toonbase.js + roman.js + cast.js`; don't edit), `paint.js`, `motion.js`.
- `web/sets/ctx.js` (build context), `sets/kit.js` (prop kit `ctx.k`), `sets/paint2.js` (textures), `sets/palace.js` (palace plaza set, owned by part A), `sets/index.js` (registry; parts register their own sets).
- `web/lib.js` + `web/env2.js` — classic-script 2D helpers (globals): `calendar, sticker, nameTag, counter, fmtID, confetti, confettiRain, speedLines, streaks, flash, dust, ring, burst, star5, sweat, puff, bubble, text, path, rrect, circle, ellipse, line, fillStroke, kf, rng, shake, popIn, punch` + easing (`ease, easeOut, easeIn, backOut, elastic, clamp, lerp, inv, TAU`). Their first param is a 2D context.
- **Your part files**: `web/parts/story_<x>.js` exports `SHOTS_<X>` (array of shot objects) and `SETS_<X>` (`{ name: module }`, modules from `web/sets/<name>.js`). Helpers you write go in `web/kit/<x>_*.js` or `web/sets/<x>_*.js`. Parts: A (A1-A13), B1 (B1-B8), B2 (B9-B19), C (C1-C12).

## Shot contract (`parts/story_x.js`)
```js
import { slot, camFromKeys, dist3, pop, rampf, impact, q, idle, blinkAt, M, lerp, clamp, ramp, lerpLight } from '../kit/shot.js';   // M = easings (smooth, easeOut, back, anticip, spring)
import { person, card, fx, panel, T } from '../kit/actors.js';
import { wordT } from '../kit/words.js';
import * as office from '../sets/office.js';
const S1 = slot('A4');                // timing: S1.a/b (global frames), S1.start/end (s), S1.at(22.10) -> local frame of absolute time 22.10 s
export const SETS_A = { office };     // extra sets used by this part
export const SHOTS_A = [{
  id: 'A4', set: 'palace', light: 'day',            // set name from the registry; light = key of LIGHTS (lights.js) or an object overriding LIGHTS.day
  cam:    (lf, f, S) => camFromKeys([{ f: 0, pos: [x,y,z], look: [x,y,z], fov: 38, roll: 0 }, { f: 30, ... }], lf, { creep: 0.0012, kicks: [{ f: 20, a: 0.05 }] }),  // keys in LOCAL frames; you may add shake: 0.5, flash: 0.4 to the returned object
  dof:    (lf, f, S, C) => ({ focus: dist3(C.pos, [x,y,z]), cinf: 10, near: 1 }),   // cinf = blur radius px (0 = off, 6-14 typical). OMIT to disable
  world:  (lf, f, S) => ({ ... }),                  // passed to set.update(W, lf, f, S)
  actors: (lf, f, S) => [ person('jkw', {...}, [x, y, z], { s: 1 }), ... ],   // characters & props as cards (see below) — pure function of the frame
  fx:     (lf, f, S) => [ fx('burst', T.fxBurst, [t], [x,y,z], 1.2) ],         // effect cards (drawn late, no shadow)
  ov:     (g, lf, f, S) => { nameTag(g, 'PERIODE PERTAMA', 540, 300, 52); calendar(g, 540, 800, 1, lf / 30, { month: 'OKTOBER', big: 26, small: '2014' }); },  // 2D overlay in screen px (1080x1920)
  // skip3d: true, bg: (g, lf, f, S) => {...}       // pure 2D shot: bg paints the whole frame, ov paints on top
  // lightAt: (lf, f, S) => ({ hemi: 1.2 })          // animated light overrides (e.g. lightning)
  // sky: false                                      // hide the sky dome (interiors)
}];
```
Local frame `lf` = f - S.a (0 = first frame of the shot); `lf/30` = seconds into the shot. Everything must be a **pure function of the frame** (no state between frames); frames may be rendered in any order / in parallel.
Do not change `a/b/tr` (they come from the plan; the audio is already mixed to them). Use `S1.at(t)` to land actions on cue times (see `beats` in `../jokowi/audio/plan.json`, words via `wordT`).

## Cards (characters & props) — `kit/actors.js`
- `person(who, opts, [x,y,z], extra)`: `who` = key of `CAST` (see `cast.js`: `jkw` (peci, white shirt), `jkwBatik, jkwSash, jkwHard, jkwHelmet, jkwYoung, maruf, marufBlack, prabowo, sandi, mnA..mnH` (white-shirt ministers, incl. hijab), `worker, workerB, kid, kidGirl, stunt, popcorn`) **or an outfit object** (`{...T.CAST.jkw, hardhat:'#f6c21a'}` or `T.mkCrowd(seed)`). Outfit fields: `skin, shirt, collar, buttons, batik, sash, stripes, vest(+vestText), pants, shoes, arms, hair, bun, peci, peciCol, hardhat, helmet, cap, hijab, glasses, beard, brows, moustache, stout, jacket`.
  - `opts`: `expr` (neutral smile beam grin laugh joy wink proud determined smug stern shock worry sad think shout talk talkO nervous relief whistle pained dazed snore stubborn squint lick), `blink` (0..1, use `blinkAt(lf,seed)`), `look` (-1..1 pupils), `facing` (-1/0/1 head turn), `seed` (face shape), `L`/`R` arm poses (`hang up fist wave point thumb hip belly cross cheek temple lift reach spread hold mic out salute`) + `wv` (wave phase, round it), `heldL`/`heldR` props (`'sign:01:#e8262d' 'mic' 'flag' 'clip' 'scissors' 'hammer' 'pointer' 'popcorn' 'card:#2aa87a' 'bag' 'phone' 'wrench'`; sign props are tall: use arm pose `hold`), `tilt`/`headTilt` (deg), `bob` (0..0.03 squash), `step` (0..1 walk-cycle phase), `sweat`.
  - **Jokowi's face** (outfits with `face:'jkw'`: `jkw, jkwBatik, jkwSash, jkwHard, jkwHelmet` (open-face helmet), `jkwYoung, popcorn`; NOT `stunt`) is the user's stencil caricature: heavy black droopy brows, long nose stroke, nostril dash, pouty mouth (`jkwFace` in `cast.js`, traced from `ref/jokowi_face_stencil_ref.jpg`; all expressions: `ref/jokowi_face_sheet.png`). Every `expr`/`blink`/`look`/`facing`/`headTilt`/`sweat` option still works (`facing:-1` mirrors the face; laugh/grin/teeth show teeth+tongue; shock/dazed use round eyes). It is bold and dark, so keep what is directly behind the head light/mid-tone. Live preview: `web/face.html?cells=jkw:laugh;jkwHard:worry:-1;jkw:neutral:0:0.5` (`outfit:expr:facing:blink:look`) rendered with `node shot.mjs web face.html out.png`. Give another outfit this face with `face:'jkw'`.
  - `extra`: `s` (scale; 1 = 2.25 m card, kid ≈ 0.62), `sx/sy` (non-uniform squash&stretch), `flip`, `yaw/roll`, `tint`, `alpha`, `order` (draw order, default 2), `res` (texture resolution 1|0.5 — use 0.5 for crowds/background), `blob:false` (no ground shadow blob), `ground` (y of the floor under it for the blob), `shadow:false`.
  - Position = feet centre in metres. Cards always face the camera (billboards). Move characters by changing x/y/z; add `step`, `bob`, `tilt`, `roll` for life. **Texture cache key = who + opts**: ROUND animated opts with `q(x, n)` (and `idle(lf, seed)` gives bob/tilt/headTilt) or every frame redraws a 1200x2000 canvas (~15 ms each).
- `card(key, draw(p), pos, s, extra)`: any custom card painted with the Pen on a 600x1000 design canvas (`p.g` is the raw 2D context; Pen helpers `p.poly, p.stroke, p.ell, p.dot, p.arc, p.band, p.gradFill, p.shadedFill, p.inkRing`) — use for vehicles (bike, plane, steamroller side view), trees, props. `fx(name, T.fxBurst|fxPuff|fxStars|fxCloud|fxSplash|fxRing|fxDust|fxLeaf|fxDrip|fxZ|fxCreak|fxShadow, args, pos, s)`.
- `panel(key, w, h, draw(g, pw, ph), pos, { px: 512, bb: true, ry, s, alpha, order })`: flat textured quad of arbitrary aspect (w x h metres, pos = centre): signs, banners, price tags, calendars on a wall, maps; faces the camera unless `bb:false` (then `ry/rx/rz`).
- `fx` cards are drawn around the CENTRE of the card canvas (300,500) = about 1.1 m above `pos[1]` at s=1 — lower `pos[1]` accordingly (e.g. a burst meant at y=3 → pos y≈1.9). Effect size ≈ 1.5 m at s=1.
- ≤ ~40 actors per frame; unique texture count matters more than actor count (crowd: 8-12 variants via `T.mkCrowd(i % 10)` and `res:0.5`).

## Sets (`web/sets/<name>.js`): `export const build = (ctx) => { const { THREE, k, M, mat, add, tbox, toon, P2 } = ctx; const g = new THREE.Group(); ...; return { group: g, update: (W, lf, f, S) => {...} }; }`
- Built once (lazily) and shown only for shots that name it. Ground is y = 0; characters stand at y = 0 near z ≈ 0, camera usually 3-8 m away. Keep sets tight (fog `fogNear/Far` in the light preset hides the rest); a skyline/hills ring gives the horizon.
- `ctx.M`: painted/flat materials (`grass dirt plaster plaster2 roof marble marbleTop stone plank beam wood trunk iron bronze asphalt concrete brick woodFloor tiles sand white red glass steel black`) — all texture repeat = 1, use `tbox(w,h,d,tileMetres)` / `k.ground(..., {tile})` so textures scale with world size. `ctx.mat('#hex')` = cached flat toon colour. `ctx.toon({map,color})`, `ctx.panelTex(draw(g,w,h), w, h)` = static canvas texture (signs).
- `ctx.k` (prop kit, origin at bottom centre): `ground slab cyl ball cone column stairs tree palm bush building({w,h,d,wall,rows,cols,roofType}) signboard(text,w,h,{bg,fg,border}) flagpole(h) -> {group,tick(f)} road(len,width) lamp fence hills skyline panel`. Combine with `new THREE.*Geometry` for anything else (toon materials only, so ink outlines + cel shading apply). Mark things that must not get ink lines (mist, glow, light shafts) with `mesh.userData.ndSkip = true`.
- Animate by returning state from the shot's `world()` and reading it in `update` (cranes, doors, trains, water levels, ribbon, gates). Add everything to your `group`.
- Lights (`lights.js`): `day bright golden sunset overcast interior night storm tropic`; per-shot object overrides + `lightAt` animation; `lerpLight(A,B,t)` blends presets.

## Overlay / graphics rules (screen px, 1080x1920)
- **Keep the caption band free: y ≈ 1400-1560** (captions are drawn there at y=1472). Labels (`nameTag(g, 'TEXT', 540, y, 52)`) sit near the top (y 220-340) or beside the subject, uppercase, short. Everything pops with overshoot (`popIn`, `sticker`, `elastic`) and settles.
- Counters: `fmtID(counter(lt, at, dur, a, b))` ("Rp100.000"), calendars: `calendar(g, 540, 820, 1, lt, { month, big, small, col, at })` (slams in at `at` seconds; own shake + shockwave).
- Whip transitions are automatic where the plan says `whip` (first/last 6 frames of a shot are motion-blurred sideways) — don't put critical info there.

## Energy / quality bar
Cameras always glide (≥ 2 keys; `shake` on impacts, `kicks`, `roll` ±2-4°, fov punches), DOF on for hero shots (`cinf` 8-14, focus on the subject), characters never freeze (`idle`, bobs, blinks, arm changes on beats), pop-in props with overshoot (`pop(lf, at)` + `sx/sy`), speed lines / dust puffs / bursts on actions, a new angle at every cut.
Show literally what the voice says and sync key actions to the plan beats / words. Readable at phone size: hero large in the middle third, simple background.

## Dev loop (work in a private dev copy; copy back only your own files)
```bash
cd /home/user/claude-animation-skills/reels
DEV=_dev3d_X; mkdir -p $DEV && cp -r jokowi3d/web $DEV/web && cp jokowi3d/render.mjs jokowi3d/tools/shotsheet.mjs $DEV/ && mkdir -p $DEV/node_modules && ln -sf /opt/node22/lib/node_modules/playwright $DEV/node_modules/playwright
cd $DEV
node shotsheet.mjs web sheets A4,A5 8 0.5          # 8 evenly spaced frames per shot at 0.5x scale -> sheets/A4.jpg (look at it with the Read tool); ~0.7 s/frame
SCALE=0.5 WEB=web node render.mjs out "100,112,130" 1 0.9   # specific frames -> out/fNNNN.jpg
```
Check each shot at 8-12 frames incl. first/last frames and the beat frames. Console errors print as `ERR ...`. The first frame builds sets/textures (a few seconds).
When done, copy ONLY your own files into `/home/user/claude-animation-skills/reels/jokowi3d/web/` (`parts/story_x.js`, your `sets/*.js`, `kit/<x>_*.js`) and verify the shared tree still loads (`cd /home/user/claude-animation-skills/reels/jokowi3d && SCALE=0.4 node render.mjs /tmp/chk "0" 1 0.8`).
Never run git. Never edit shared files; report needed engine changes in your final message instead.
