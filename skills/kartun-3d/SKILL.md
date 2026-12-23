---
name: kartun-3d
description: Turn the user's voice over (plus a script or word-timing JSON) into a finished vertical 3D cartoon short in the "Loop Tetes Air" style - white round-headed characters with thick outlines in a bright 3D world, bold word-by-word captions, whip cuts, music and sound effects, sharp 1440x2560 picture at a smooth 60 frames per second, plus a 1080x1920 copy for uploading. Use when the user sends a voice over for an animation in this style, or says "kartun 3D", "buat animasi dari voice over", "animasi seperti video loop/Bang Jaka", "video kartun dari suara saya". Works for Indonesian and English voices.
---

# Kartun 3D: voice over -> finished MP4

The user sends a recording and what is said in it; you write the shots; code renders them. Talk to the user in their language, without file names or code. `K` = the folder of this file.

**The style is fixed** (that is why people use this skill): white round heads with a thick ink outline and thin limbs, bright low-poly world, day or night, bold white captions, slightly tilted moving camera, whip cuts, 9:16 at 60 frames per second. Do not restyle the engine. What changes per video: story, place, clothes, props, music mood, length (= the voice over).

## 1. Intake
Needed: a **voice over** (mp3, wav, m4a; voice only, no music). Nice to have: the **script** (txt or pasted text) or a **JSON** (list of sentences, or word timings: `w/s/e`, `word/start/end`, ElevenLabs alignment). JSON is optional; never make the user write one.
- Recording without script: run `transcribe.py`, correct the draft with common sense, show it and ask the user to confirm names and odd words.
- Script without recording: ask them to record it, or offer the robotic stand-in voice (`narrate.py`) and say that it sounds robotic.
- Neither: offer 5 story ideas (one surprising fact, a cause you can see, a twist in the last line), write a 20-40 s script, then as above. Check facts that are presented as true.
- Rules: original stories only, never a copy of another creator's video. No real people as characters, no brand logos.

## 2. Project and timing
```bash
bash K/tools/setup.sh                       # once per machine, ~650 MB; `setup.sh en` for English voices
bash K/tools/new.sh <folder>; cd <folder>; source ~/.cache/kartun-3d/env.sh
$PY tools/align.py <voice over> <script.txt|.json>   # [--lang en]  -> web/timing.js, audio/vo.wav
$PY tools/transcribe.py --check                      # always
```
One sentence per line in the script; lines are called l1, l2, ... `--check` says CHECK when a line does not match what is heard. Compare the script with the "heard" text: fix the script to what is really said, or accept it when only a name, a number or an accent was misheard. Numbers are best written as words (`shown|spoken`: `1895|seribu_delapan_ratus_sembilan_puluh_lima`).

## 3. Shots
Read `K/REFERENCE.md` and the story in `K/example/pencuri-kelapa/story.js` (6 shots, village, small). `K/example/loop-tetes-air/story.js` is the rich one (12 shots, fairground). Then write `web/story.js`.
- A new shot every 1.5-4 s, cut just before a line starts. First frame: character big, something already happening.
- **Every action lands on its word**: `W('l2','mencuri')`. Something visible happens on each key word: a face change, a fall, a label, an arrow. The picture shows what the voice says; it doesn't decorate it.
- Vary size: wide, medium, close. Tilt 2-4 degrees, small drift (`hand`), shake on hits (`kick`). Mix day and night when the story allows.
- **Movement stays smooth.** Switching a pose or a face at a moment is fine (`t>W('l2',1)?A:B`): the engine finds every such switch, lets hands glide on an arc so that they are half way on the word, changes faces behind a blink and blurs what moves fast. A number of your own that a character's drawing uses (`P.talk`) glides too when its outfit names it: `own:['talk']`. A card with `s:0` is not there. The engine does not touch world options and what you draw in `ov`: move those with `lerp(a,b,smooth(inv(t0,t1,t)))` or `kf`, never with a switch. Let your own drawings grow and shrink in .15 s, never appear or vanish in one frame. `O.label`, `count`, `bubble` and `mark` grow by themselves and shrink when you give them an `end`; a label stays at least .4 s and never starts in the last .4 s of a shot.
- In a crowd, look and `cache` key belong to the place where someone stands, not to their number in a list that changes.
- Captions sit at 70 % of the height, so keep faces and important props above that and below 8 % from the top.
- Reuse characters between a user's videos (Bang Jaka, the dummy Boni) if they want a series.
- Place missing? Write a set (`web/sets/<name>.js`, see REFERENCE) or build a few props in `extra`. Good new sets are worth copying back into `K/engine/web/sets/`.

`./stills.sh` renders one frame per shot into `stills/sheet.jpg` (`2x` two per shot, or seconds: `3.2,4.1`). Look at it yourself first and fix: cut-off heads, captions over faces, arms through faces, floating feet, empty frames, text mirrored or misspelled. Check fast actions at three moments; a blurred arm or object there is the open shutter, not a fault. `W=1440 ./stills.sh 3.2` shows one frame at full size.

**Send the sheet to the user with a one-line description per shot and wait for their OK** before the full render, unless they asked you to just finish it.

## 4. Sound
Write `audio.py` (moods, effects and an example in REFERENCE), run `$PY audio.py`. The voice is never cut, stretched or equalised, only its volume is set. Music and effects sit 6-10 dB under it; the printed levels should show that; if the music comes closer, use `finish(music_gain=.7)`. An effect on every visible hit, `whip(t)` on every whip cut, nothing louder than the voice. After a new recording or any change in `web/timing.js` run `audio.py` again; `build.sh` refuses sound that belongs to another timing.

## 5. Render, check, deliver
`./build.sh <name>` makes `<name>.mp4` (1440x2560, the best copy) and `<name>_1080.mp4` (1080x1920, for uploading), both 60 frames per second. On 4 processor cores without a graphics card count 4-5 minutes per 10 seconds of film; `W=1080 ./build.sh <name>` (one 1080x1920 file) takes half that. Tell the user roughly how long it takes, and run it in the background. If it stops halfway, run the same command: it goes on. `MISTAKE in shot 4 ...` names the shot, the second and the line of a slip in the story. `DRAFT=1 ./build.sh <name>` makes a small 30 fps version first, good for judging movement and timing. `CRF=22 ./build.sh <name>` afterwards packs the same drawn pictures into smaller files, in a few minutes.

It prints size, frame count and loudness: expect frames = seconds x 60, about -14 LUFS, peak below -1 dBFS. Then look at a contact sheet of the MP4 itself, at least one frame per second, and at the first and last frame. Send both MP4s and say which is for what: the `_1080` one for TikTok, YouTube Shorts and WhatsApp, the large one to keep and for Instagram. The upload apps shrink videos on a weak connection unless "upload in HD" is on (TikTok: More options, "Allow high-quality uploads"; Instagram: Settings, Media quality, "Upload at highest quality"). Say honestly what you could not check: you cannot hear, so ask the user to listen once.

Changes afterwards: edit the shot and run `./build.sh <name>` again; only shots that changed are drawn again, and the neighbour when you move a cut. A change outside the shots (a helper or number they share, `extra`, `FIT`, a set, the timing, the engine) draws everything again, so finish those before the full render. `work/` holds the drawn pieces, about 3 GB per minute of film; delete it when the video is approved.
Typical last-frame mistake: a walking character has already left the picture. Pace moves over the whole shot, up to `DUR`.
