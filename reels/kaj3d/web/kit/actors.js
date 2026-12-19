// Actor / fx / panel constructors for the per-frame lists returned by shot.actors(lf,f,S) and shot.fx(lf,f,S).
// A *card* is a 2D painted billboard (characters, trees, props) standing in the 3D world, drawn by a function (p:T.Pen) on a 600x1000 design canvas
// (the card is 2.25 m tall at s=1, ground contact at the bottom). The texture is cached by `key`, so ROUND animated values with q() to avoid redraws.
import * as T from '../toon.js';
export { T };
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export { q };
/** a character card. who = CAST key | outfit object | mkCrowd(seed). o = jkwFront opts. pos=[x,y,z] feet position (metres). extra: s (scale), flip, tint, alpha, order, res(0.5 for far/small), yaw, roll, sx, sy, blob:false, shadow:false */
const rnd3 = (o) => { const r = {}; for (const k in o) { const v = o[k]; r[k] = typeof v === 'number' ? Math.round(v * 1000) / 1000 : v; } return r; };
export const person = (who, o0, pos, extra = {}) => { const o = rnd3(o0 || {}); return {
  key: 'p' + (typeof who === 'string' ? who : JSON.stringify(who)) + JSON.stringify(o), draw: (p) => T.jkwFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra,
}; };
/** any custom card: draw(p) on the 600x1000 design canvas; key must change whenever the drawing changes */
export const card = (key, draw, pos, s = 1, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, ...extra });
/** an effect card (no ground blob, no shadow, drawn late): fx('burst', T.fxBurst, [t], pos, s) */
export const fx = (name, fn, args, pos, s = 1, extra = {}) => ({ key: 'fx' + name + JSON.stringify(args), draw: (p) => fn(p, ...args), x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
/** a flat textured quad with an arbitrary aspect: banners, signs, price tags, calendars, maps...  draw(g, pw, ph) paints on a pw x ph canvas (origin top-left).
 *  w,h = size in metres; pos = CENTRE of the panel; face the camera by default (bb:true) or set ry (yaw radians) with bb:false. key must change when the drawing changes. */
export const panel = (key, w, h, draw, pos, extra = {}) => ({ kind: 'panel', key, w, h, draw, x: pos[0], y: pos[1], z: pos[2], bb: true, px: 512, ...extra });
