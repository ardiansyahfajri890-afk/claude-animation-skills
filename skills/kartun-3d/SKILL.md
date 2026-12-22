---
name: kartun-3d
description: Turn the user's voice over (plus a script or word-timing JSON) into a finished vertical 3D cartoon short in the "Loop Tetes Air" style - white round-headed characters with thick outlines in a bright 3D world, bold word-by-word captions, whip cuts, music and sound effects, 1080x1920 MP4. Use when the user sends a voice over for an animation in this style, or says "kartun 3D", "buat animasi dari voice over", "animasi seperti video loop/Bang Jaka", "video kartun dari suara saya". Works for Indonesian and English voices.
---

# Kartun 3D: voice over -> finished MP4

The user sends a recording and what is said in it; you write the shots; code renders them. Talk to the user in their language, without file names or code. `K` = the folder of this file.

**The style is fixed** (that is why people use this skill): white round heads with a thick ink outline and thin limbs, bright low-poly world, day or night, bold white captions, slightly tilted moving camera, whip cuts, 1080x1920 at 30 fps. Do not restyle the engine. What changes per video: story, place, clothes, props, music mood, length (= the voice over).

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
- Captions sit at 70 % of the height, so keep faces and important props above that and below 8 % from the top.
- Reuse characters between a user's videos (Bang Jaka, the dummy Boni) if they want a series.
- Place missing? Write a set (`web/sets/<name>.js`, see REFERENCE) or build a few props in `extra`. Good new sets are worth copying back into `K/engine/web/sets/`.

`./stills.sh` renders one frame per shot into `stills/sheet.jpg` (`2x` two per shot, or seconds: `3.2,4.1`). Look at it yourself first and fix: cut-off heads, captions over faces, arms through faces, floating feet, empty frames, text mirrored or misspelled. Check fast actions at three moments.

**Send the sheet to the user with a one-line description per shot and wait for their OK** before the full render, unless they asked you to just finish it.

## 4. Sound
Write `audio.py` (moods, effects and an example in REFERENCE), run `$PY audio.py`. The voice is never cut, stretched or equalised, only its volume is set. Music and effects sit 6-10 dB under it; the printed levels should show that. An effect on every visible hit, `whip(t)` on every whip cut, nothing louder than the voice.

## 5. Render, check, deliver
`./build.sh <name>` (about 6 s of render per second of video with 4 workers; run it in the background; `RESUME=1` continues). It prints size, frame count and loudness: expect 1080x1920, frames = seconds x 30, about -14 LUFS, peak below -1 dBFS. Then look at a contact sheet of the MP4 itself, at least one frame per second, and at the first and last frame. Send the MP4 and say honestly what you could not check: you cannot hear, so ask the user to listen once.

Changes afterwards: edit the shot, delete only its frames in `frames/`, run `RESUME=1 ./build.sh`.
Typical last-frame mistake: a walking character has already left the picture. Pace moves over the whole shot, up to `DUR`.
