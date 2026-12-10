// Word timings of the voiceover (seconds from the start of the video). Use to hit a cue exactly on a spoken word.
import { WORDS } from '../words_data.js';
export { WORDS };
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
/** first word (at or after `after` seconds) whose normalised text equals/contains `w`: returns {w,s,e,i} or null */
export const wordT = (w, after = 0) => { const n = norm(w); const i = WORDS.findIndex((x) => x.s >= after - 0.001 && (norm(x.w) === n || norm(x.w).includes(n))); return i < 0 ? null : { ...WORDS[i], i }; };
/** words spoken inside [t0,t1] seconds */
export const wordsIn = (t0, t1) => WORDS.filter((x) => x.s >= t0 - 0.001 && x.s < t1);
/** the spoken text between two times, for reference while authoring */
export const sayIn = (t0, t1) => wordsIn(t0, t1).map((x) => x.w).join(' ');
