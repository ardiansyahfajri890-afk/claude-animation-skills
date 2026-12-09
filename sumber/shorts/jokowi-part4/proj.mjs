// screen position (percent from left, percent from top) of world points at a frame
import { camAt } from './web/story.js';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
export const proj = (f, P) => { const c = camAt(f), fw = nrm(sub(c.look, c.pos)), r = nrm(cross(fw, [0, 1, 0])), u = cross(r, fw), d = sub(P, c.pos), z = dot(d, fw), k = 2 * Math.tan(c.fov * Math.PI / 360);
  return [50 + 100 * dot(d, r) / (z * k * 0.5625), 50 - 100 * dot(d, u) / (z * k)]; };
const T = JSON.parse(process.argv[2] || '[]');
for (const [f, pts] of T) { console.log('f' + f + ': ' + Object.entries(pts).map(([n, P]) => { const [x, y] = proj(f, P); return n + ' ' + x.toFixed(0) + ',' + y.toFixed(0); }).join(' | ')); }
