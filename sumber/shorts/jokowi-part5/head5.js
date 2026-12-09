// Shot plan for "Jalan Menuju Istana" (Part 5). Cut points and word frames are not typed in here: they come from work/cues.json
// (mkcues.py, from the timed narration) and asm5.py puts them where the CUES marker is, so a new recording retimes every shot.
import { clamp, lerp, lerp3, ramp, M, camFromKeys, blinkAt, q } from './motion.js';
const CUES = /*CUES*/null;
export const FPS = 30, TOTAL = CUES.TOTAL, DECK = 0;
export const SHOTS = CUES.shots;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
export const MISSING = [];                                        // words a shot looked for and the recording did not have (check5.mjs prints them)
/** frame where the n-th `word` of a shot starts (+d); a shot that is not in the recording gets an empty range far before frame 0 */
const R = (id) => SH[id] || { a: -99999, b: -99990 };
const wf = (id, word, n = 0, d = 0) => { const S = SH[id]; if (!S) return -99999; const hit = (CUES.words[id] || []).filter((w) => w[0] === word)[n]; if (!hit) { MISSING.push(id + ':' + word); return S.a; } return Math.max(S.a, Math.min(S.b, hit[1] + d)); };
/** sound cues for audio.py: SFX.push via snd(kind, frame, gain) while the shots are defined */
export const SFX = [];
const snd = (kind, f, g = 1, x = null) => { if (f >= 0 && f < TOTAL) SFX.push(x === null ? [kind, Math.round(f), g] : [kind, Math.round(f), g, x]); return f; };
