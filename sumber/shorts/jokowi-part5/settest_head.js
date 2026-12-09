import { clamp, lerp, lerp3, ramp, M, camFromKeys, blinkAt, q } from './motion.js';
const NV = 12, LT = ['pagi', 'pagi', 'pagi', 'pagi', 'pagi', 'pagi', 'siang', 'siang', 'pagi', 'senja', 'siang', 'stage'];
export const FPS = 30, TOTAL = NV, DECK = 0;
export const SHOTS = Array.from({ length: NV }, (_, i) => ({ id: 'v' + i, a: i, b: i, light: LT[i] }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
