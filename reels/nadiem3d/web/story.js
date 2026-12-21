// Merges the shot parts and indexes them by frame.
import { PLAN, TOTAL } from './plan.js';
import { SHOTS_N } from './parts/story_n.js';
export { TOTAL };
const byId = Object.fromEntries([...SHOTS_N].map((s) => [s.id, s]));
export const SHOTS = PLAN.map((p, i) => {
  const s = byId[p.id] || { id: p.id, set: 'blank', light: 'day', placeholder: true };
  return { ...p, ...s, a: p.a, b: p.b, start: p.start, end: p.end, tr: s.tr || p.tr, index: i, at: (t) => Math.round((t - p.start) * 30) };
});
const idx = new Int16Array(TOTAL); SHOTS.forEach((s, i) => { for (let f = s.a; f <= s.b && f < TOTAL; f++) idx[f] = i; });
export const shotAt = (f) => SHOTS[idx[Math.max(0, Math.min(TOTAL - 1, f))]];
