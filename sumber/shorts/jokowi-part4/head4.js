// Shot plan for "Dari Solo ke Jakarta" (Part 4) - timed to voice.mp3 (87.80 s, 30 fps, 2634 frames). Phrase frames: work/phrases.json (aligned to script_rec.txt).
import { clamp, lerp, lerp3, ramp, M, camFromKeys, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 2634, DECK = 0;
export const SHOTS = [
  { id: 'esemka', a: 0, b: 173, light: 'pagi' }, { id: 'smk', a: 174, b: 264, light: 'siang' }, { id: 'berita', a: 265, b: 342, light: 'pagi' },
  { id: 'kenal', a: 343, b: 452, light: 'stage' }, { id: 'dunia', a: 453, b: 605, light: 'stage' }, { id: 'jakarta', a: 606, b: 720, light: 'siang' },
  { id: 'diajak', a: 721, b: 795, light: 'siang' }, { id: 'ahok', a: 796, b: 918, light: 'siang' }, { id: 'kotak', a: 919, b: 1058, light: 'siang' },
  { id: 'lawan', a: 1059, b: 1111, light: 'siang' }, { id: 'petahana', a: 1112, b: 1202, light: 'stage' }, { id: 'ragu', a: 1203, b: 1248, light: 'mendung' },
  { id: 'masa', a: 1249, b: 1356, light: 'mendung' }, { id: 'putaran1', a: 1357, b: 1434, light: 'stage' }, { id: 'belum', a: 1435, b: 1546, light: 'stage' },
  { id: 'menang', a: 1547, b: 1632, light: 'stage' }, { id: 'lantik', a: 1633, b: 1817, light: 'pagi' }, { id: 'kebiasaan', a: 1818, b: 1900, light: 'siang' },
  { id: 'gang', a: 1901, b: 1985, light: 'pagi' }, { id: 'pasar', a: 1986, b: 2020, light: 'pagi' }, { id: 'kartu', a: 2021, b: 2152, light: 'siang' },
  { id: 'berobat', a: 2153, b: 2213, light: 'pagi' }, { id: 'sekolah', a: 2214, b: 2248, light: 'pagi' }, { id: 'r_kayu', a: 2249, b: 2288, light: 'shop' },
  { id: 'r_wali', a: 2289, b: 2325, light: 'stage' }, { id: 'r_gub', a: 2326, b: 2403, light: 'siang' }, { id: 'kabar', a: 2404, b: 2538, light: 'sore' },
  { id: 'kemana', a: 2539, b: 2633, light: 'senja' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
