// Shared helpers for authoring shots (parts/story_*.js). Everything is a pure function of the frame.
import { PLAN_BY_ID, FPS } from '../plan.js';
export { M, clamp, lerp, lerp3, ramp, spline, camFromKeys, idle, blinkAt, walk, q } from '../motion.js';
export { lerpLight, LIGHTS } from '../lights.js';
export { FPS };
/** timing slot of a plan shot: {id,part,title,a,b,start,end,tr,beats,at(t)}; at(t) = absolute seconds -> local frame (0 = first frame of the shot) */
export const slot = (id) => {
  const s = PLAN_BY_ID[id]; if (!s) throw new Error('no plan shot ' + id);
  return { ...s, at: (t) => Math.round((t - s.start) * FPS), len: s.b - s.a + 1 };
};
export const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** pop-in scale 0 -> 1 with overshoot, driven by local frames since `at` */
export const pop = (lf, at, dur = 9, s = 1.7) => { if (lf < at) return 0; const t = Math.min(1, (lf - at) / dur) - 1; return t * t * ((s + 1) * t + s) + 1; };
/** 0..1 ramp over [a,b] local frames */
export const rampf = (lf, a, b) => Math.max(0, Math.min(1, (lf - a) / (b - a)));
/** decaying shake value (use for camera shake / impacts): amplitude at lf for an impact at `at` */
export const impact = (lf, at, dur = 10) => (lf < at || lf > at + dur ? 0 : (1 - (lf - at) / dur));
