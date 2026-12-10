// Part B2 helpers: camera projection (world -> overlay px), card geometry (hand / head positions of person cards),
// custom painted cards (scissors, fish, price tag boards) and 2D overlay graphics (calendar slam, stamps, streamers, hearts, medals...).
// Classic-script globals from lib.js / env2.js (clamp, lerp, easeOut, backOut, elastic, text, rrect, fillStroke, circle, shake, punch, rng, INK, TAU ...) are used directly.
import { T } from './actors.js';

// ------------------------------------------------------------------ math / projection
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const shakeAt = (f, k) => [Math.sin(f * 2.3 + 1) * 0.6 + Math.sin(f * 5.1) * 0.4, Math.sin(f * 2.9 + 2) * 0.6 + Math.sin(f * 4.3 + 1) * 0.4, Math.sin(f * 3.7) * 0.5 + Math.sin(f * 6.1 + 3) * 0.5].map((v) => v * k);
/** world point -> overlay pixel (replicates main.js camera incl. shake + roll). returns {x,y,ppm,z} (ppm = pixels per metre at that depth) or null when behind the camera */
export const project = (C, p, f = 0) => {
  const sh = C.shake ? shakeAt(f, C.shake) : [0, 0, 0];
  const pos = [C.pos[0] + sh[0] * 0.12, C.pos[1] + sh[1] * 0.12, C.pos[2] + sh[2] * 0.12];
  const fw = norm(sub(C.look, pos)), rt = norm(cross(fw, [0, 1, 0])), up = cross(rt, fw);
  const d = sub(p, pos), x = dot(d, rt), y = dot(d, up), z = dot(d, fw);
  if (z < 0.05) return null;
  const th = Math.tan(C.fov * Math.PI / 360);
  const px = x / (z * th) * 960, py = y / (z * th) * 960;
  const a = ((C.roll || 0) + sh[2] * 0.6) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return { x: 540 + px * c + py * s, y: 960 - (-px * s + py * c), ppm: 960 / (z * th), z };
};
/** inverse of project(): the world point on the plane z = zPlane that appears at overlay pixel (px,py) (roll/shake ignored) */
export const unproject = (C, px, py, zPlane) => {
  const pos = C.pos, fw = norm(sub(C.look, pos)), rt = norm(cross(fw, [0, 1, 0])), up = cross(rt, fw), th = Math.tan(C.fov * Math.PI / 360);
  const d = [fw[0] + rt[0] * ((px - 540) / 960 * th) + up[0] * ((960 - py) / 960 * th), fw[1] + rt[1] * ((px - 540) / 960 * th) + up[1] * ((960 - py) / 960 * th), fw[2] + rt[2] * ((px - 540) / 960 * th) + up[2] * ((960 - py) / 960 * th)];
  const t = (zPlane - pos[2]) / d[2]; return [pos[0] + d[0] * t, pos[1] + d[1] * t, zPlane];
};
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
export const D2R = Math.PI / 180;

// ------------------------------------------------------------------ person-card geometry (design px on the 600x1000 card)
/** design-space position of a hand for an arm pose (mirrors jkwFront's arm table). side = -1 (viewer's left) | +1 */
export const handAt = (who, pose, side = 1, o = {}) => {
  const O = typeof who === 'string' ? T.CAST[who] : who;
  const H = T.headBlob(o.seed ?? 3, 118, o.facing ?? 0), W2 = 2 * H.a, HH = 2 * H.b, u = W2 / 100;
  const torsoBot = 975 - 1.38 * HH - (o.bob || 0) * HH, chin = torsoBot - (O.stout ? 1.12 : 1.08) * HH, hipY = torsoBot - 0.12 * HH;
  const Ta = (0.4 * W2) / 1.06 * (O.stout ? 1.12 : 1), tcx = 300 + 3 * u * (o.facing || 0), sy = chin + 0.12 * HH, X = (k) => tcx + side * (Ta * 1.1 + k * u);
  const tbl = {
    reach: () => [X(82), sy - 0.5 * HH - (o.lift || 0) * 0.62 * HH], out: () => [X(54), sy + 0.16 * HH], up: () => [X(22), sy - 0.75 * HH], fist: () => [X(26), sy - 0.66 * HH],
    wave: () => [X(30), sy - 0.62 * HH], point: () => [X(62), sy - 0.1 * HH], lift: () => [X(4), sy - 0.82 * HH], hold: () => [tcx + side * 0.55 * Ta, sy + 0.3 * HH],
    thumb: () => [X(44), sy - 0.12 * HH], spread: () => [X(70), sy + 0.3 * HH], hip: () => [tcx + side * Ta * 0.95, torsoBot - 0.3 * HH], belly: () => [tcx + side * 0.25 * Ta, torsoBot - 0.35 * HH],
    cheek: () => [300 + side * (H.a + 2 * u), chin - H.b + 0.25 * H.b], hang: () => [X(3), chin + 1.04 * HH],
  };
  const P = (tbl[pose] || tbl.hang)();
  if (o.tilt) { const a = o.tilt * D2R, c = Math.cos(a), s = Math.sin(a), dx = P[0] - 300, dy = P[1] - hipY; return [300 + dx * c - dy * s, hipY + dx * s + dy * c]; }
  return P;
};
/** design-space head: {x,y (centre), a,b (radii), top, chin, mouthY, eyeY} */
export const headAt = (who, o = {}) => {
  const O = typeof who === 'string' ? T.CAST[who] : who;
  const H = T.headBlob(o.seed ?? 3, 118, o.facing ?? 0), HH = 2 * H.b, u = H.a / 50;
  const torsoBot = 975 - 1.38 * HH - (o.bob || 0) * HH, chin = torsoBot - (O.stout ? 1.12 : 1.08) * HH, hc = chin - H.b;
  return { x: 300, y: hc, a: H.a, b: H.b, top: hc - H.b, chin, u, eyeY: hc, mouthY: hc + 20 * u * 2 * 0.5 };
};
/** design px -> world metres on a billboard card standing at `pos` (feet), scale s, seen from camera position camPos */
export const cardPt = (pos, s, dx, dy, camPos, flip = false) => {
  const yaw = Math.atan2(camPos[0] - pos[0], camPos[2] - pos[2]), k = 0.00225 * s * (flip ? -1 : 1);
  return [pos[0] + (dx - 300) * k * Math.cos(yaw), pos[1] + (975 - dy) * 0.00225 * s, pos[2] - (dx - 300) * k * Math.sin(yaw)];
};

/** world position for a card so that its design point (gx,gy) lands on world point `target` (card scale s, seen from camPos) */
export const cardAnchor = (target, s, gx, gy, camPos, flip = false) => {
  const yaw = Math.atan2(camPos[0] - target[0], camPos[2] - target[2]), k = 0.00225 * s * (flip ? -1 : 1);
  return [target[0] - (gx - 300) * k * Math.cos(yaw), target[1] - (975 - gy) * 0.00225 * s, target[2] + (gx - 300) * k * Math.sin(yaw)];
};
/** move `target` along the camera ray by dz metres (positive = away from the camera); returns {p, k} with k = scale factor that keeps the apparent size */
export const onRay = (camPos, target, dz) => {
  const d = sub(target, camPos), l = Math.hypot(d[0], d[1], d[2]) || 1, kk = (l + dz) / l;
  return { p: [camPos[0] + d[0] * kk, camPos[1] + d[1] * kk, camPos[2] + d[2] * kk], k: kk };
};

// ------------------------------------------------------------------ painted cards (Pen on the 600x1000 design canvas)
const INKC = '#241726';
/** ONE half of the giant scissors (blade + ring handle), pivot at design (300,700); ang = direction of the blade in degrees (math orientation, 0 = +x, 90 = up).
 *  Draw two cards (angles base +/- open/2) at different depths so a ribbon can pass between the blades. The grip (ring centre) is 140 px behind the pivot. */
export const scissorsHalf = (p, ang = 20, handleCol = '#e8b83a', screw = false) => {
  const px = 300, py = 700, g = p.g, a = -ang * D2R, ca = Math.cos(a), sa = Math.sin(a), pt = (l, w) => [px + ca * l - sa * w, py + sa * l + ca * w];
  p.stroke([pt(-4, 0), pt(-92, 0)], 28, INKC); p.stroke([pt(-4, 0), pt(-92, 0)], 15, handleCol);
  const rc = pt(-148, 0);
  g.save(); g.translate(rc[0], rc[1]); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 62, 46, 0, 0, TAU); g.lineWidth = 46; g.strokeStyle = INKC; g.stroke();
  g.beginPath(); g.ellipse(0, 0, 62, 46, 0, 0, TAU); g.lineWidth = 29; g.strokeStyle = handleCol; g.stroke();
  g.beginPath(); g.ellipse(0, 0, 62, 46, 0, 3.5, 5.0); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(); g.restore();
  p.poly([pt(-8, -24), pt(250, -11), pt(310, 5), pt(250, 15), pt(-8, 24)], '#e3e9f2', 10);
  p.stroke([pt(30, -4), pt(270, 2)], 5, '#ffffff'); p.stroke([pt(14, 12), pt(240, 9)], 4, '#a9b3c4');
  if (screw) { p.dot(px, py, 21, INKC); p.dot(px, py, 13, '#aeb6c4'); p.dot(px - 3, py - 3, 4, '#fff'); }
};

/** colourful cartoon fish on a card (centre ~ (300,420)). kind 0..5, optional label pill underneath */
const FISH = [
  { name: 'LELE', body: '#5d6a73', belly: '#aab6bd', fin: '#46525a', tail: 'fan', whisk: true, stripe: null, len: 1.15 },
  { name: 'NILA', body: '#8fb8d6', belly: '#e8eef2', fin: '#e8683a', tail: 'fork', stripe: '#5f89ab', len: 0.95 },
  { name: 'MAS', body: '#ffa21c', belly: '#ffe08a', fin: '#ff6a1c', tail: 'fan', stripe: '#ffcf5a', len: 0.9, scales: true },
  { name: 'TUNA', body: '#2f7fd6', belly: '#d8ecff', fin: '#f2c230', tail: 'moon', stripe: '#1d57a8', len: 1.2 },
  { name: 'GURAME', body: '#c9863e', belly: '#f2c98a', fin: '#a65a24', tail: 'fan', stripe: '#a8672a', len: 0.88, scales: true },
  { name: 'BAWAL', body: '#b9c3cf', belly: '#f1f4f8', fin: '#7d8a99', tail: 'fork', stripe: '#8e9aab', len: 0.8 },
];
export const FISH_NAMES = FISH.map((f) => f.name);
export const fishCard = (p, kind = 0, wag = 0, label = true) => {
  const F = FISH[kind % FISH.length], g = p.g, cx = 300, cy = 430, L = 150 * F.len, Hh = 92 * (kind === 2 || kind === 4 ? 1.12 : 0.9);
  const tw = Math.sin(wag * TAU) * 12;
  // tail
  const tx = cx - L * 0.78;
  const tailPts = F.tail === 'fork' ? [[tx + 18, cy], [tx - 62, cy - 62 + tw], [tx - 36, cy + tw * 0.4], [tx - 62, cy + 62 + tw], [tx + 18, cy]] : F.tail === 'moon' ? [[tx + 18, cy], [tx - 50, cy - 74 + tw], [tx - 20, cy + tw * 0.5], [tx - 50, cy + 74 + tw], [tx + 18, cy]] : [[tx + 18, cy - 8], [tx - 70, cy - 66 + tw], [tx - 84, cy + tw * 0.6], [tx - 70, cy + 66 + tw], [tx + 18, cy + 8]];
  p.poly(tailPts, F.fin, 8);
  // fins
  p.poly([[cx - L * 0.25, cy - Hh * 0.8], [cx + L * 0.08, cy - Hh * 1.32], [cx + L * 0.22, cy - Hh * 0.74]], F.fin, 7);
  p.poly([[cx - L * 0.12, cy + Hh * 0.78], [cx + L * 0.02, cy + Hh * 1.2 + tw * 0.4], [cx + L * 0.28, cy + Hh * 0.76]], F.fin, 7);
  // body
  const body = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; const xx = Math.cos(a), yy = Math.sin(a); body.push([cx + xx * L * (xx > 0 ? 0.98 : 0.82), cy + yy * Hh * (0.9 + 0.1 * xx)]); }
  p.shadedFill(body, F.body, F.stripe || F.body, -2.2, L, 0.5);
  p.clip(body, () => {
    p.poly([[cx - L, cy + Hh * 0.28], [cx + L, cy + Hh * 0.28], [cx + L, cy + Hh * 1.3], [cx - L, cy + Hh * 1.3]], F.belly, 0);
    if (F.stripe && !F.scales) for (let i = 0; i < 4; i++) p.stroke([[cx - L * 0.5 + i * L * 0.3, cy - Hh], [cx - L * 0.4 + i * L * 0.3, cy + Hh * 0.3]], 12, F.stripe + 'aa');
    if (F.scales) for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) p.arc(cx - L * 0.5 + c * L * 0.28 + (r % 2) * L * 0.14, cy - Hh * 0.4 + r * Hh * 0.45, 22, 20, 20, 160, 4, F.stripe);
  });
  p.poly(body, null, 9);
  // gill + eye + mouth
  p.arc(cx + L * 0.42, cy, 26, 46, 100, 260, 5);
  p.ell(cx + L * 0.68, cy - Hh * 0.18, 17, 17, '#ffffff', 5); p.dot(cx + L * 0.71, cy - Hh * 0.15, 8.5);
  p.arc(cx + L * 0.9, cy + Hh * 0.22, 14, 8, 20, 160, 4);
  if (F.whisk) { p.stroke([[cx + L * 0.9, cy + Hh * 0.1], [cx + L * 1.2, cy - 30 + tw * 0.3]], 5); p.stroke([[cx + L * 0.9, cy + Hh * 0.28], [cx + L * 1.22, cy + 36 - tw * 0.3]], 5); }
  if (label) {
    g.save(); g.font = '700 70px Poppins'; const w = g.measureText(F.name).width + 64;
    g.beginPath(); g.roundRect(cx - w / 2, 575, w, 98, 30); g.fillStyle = '#fff3cf'; g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.roundRect(cx - w / 2 + 8, 583, w - 16, 82, 24); g.lineWidth = 5; g.strokeStyle = '#b3242b'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a1d1d'; g.fillText(F.name, cx, 626); g.restore();
  }
};

// ------------------------------------------------------------------ 2D overlay helpers
/** wrap overlay drawing in a zoom-punch about (cx,cy): fn() draws inside */
export const zoomed = (g, z, cx, cy, fn, rot = 0) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(z, z); g.translate(-cx, -cy); fn(); g.restore(); };
/** popping label (nameTag with overshoot scale around its centre) */
export const tagPop = (g, str, x, y, size, lt, at, rot = 0) => {
  if (lt < at) return; const k = clamp((lt - at) / 0.34), sc = k < 1 ? elastic(k) : 1;
  g.save(); g.translate(x, y); g.rotate(rot + Math.sin(lt * 5) * 0.012); g.scale(sc, sc); nameTag(g, str, 0, 0, size); g.restore();
};
/** 4-point sparkle */
export const sparkle = (g, x, y, r, rot = 0, col = '#fff', a = 1) => {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.beginPath();
  for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
  g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = Math.max(2, r * 0.1); g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.restore();
};
/** twinkling sparkles scattered inside a box, deterministic */
export const sparkles = (g, lt, at, box, n = 8, o = {}) => {
  if (lt < at) return; const R = rng(o.seed || 9);
  for (let i = 0; i < n; i++) {
    const t0 = at + i * (o.gap ?? 0.05), k = clamp((lt - t0) / 0.5); if (lt < t0) continue;
    const life = Math.sin(Math.min(1, k) * Math.PI), x = box[0] + R() * box[2], y = box[1] + R() * box[3], r = (o.r ?? 38) * (0.5 + R() * 0.8);
    sparkle(g, x, y - k * 30, r * life, k * 1.4 + i, o.col || (i % 2 ? '#fff6a8' : '#ffffff'), life);
  }
};
/** heart shape */
export const heart = (g, x, y, r, rot = 0, fill = '#ff5a7d', a = 1) => {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.beginPath();
  g.moveTo(0, r * 0.9); g.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.45); g.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9); g.closePath();
  g.fillStyle = fill; g.fill(); g.lineWidth = Math.max(3, r * 0.16); g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(-r * 0.5, -r * 0.35, r * 0.2, r * 0.12, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); g.restore();
};
/** floating hearts / stars rising from (x,y) region starting at `at` */
export const risers = (g, lt, at, x0, x1, y, n = 8, o = {}) => {
  if (lt < at) return; const R = rng(o.seed || 4);
  for (let i = 0; i < n; i++) {
    const t0 = at + i * (o.gap ?? 0.09), k = (lt - t0) / (o.life ?? 1.1); if (k < 0 || k > 1) continue; const x = lerp(x0, x1, R()) + Math.sin(lt * 4 + i) * 14, r = (o.r ?? 34) * (0.7 + R() * 0.6);
    const sc = k < 0.18 ? backOut(k / 0.18) : 1, a = clamp((1 - k) * 3);
    if ((o.mix ?? 0.6) > R()) heart(g, x, y - k * (o.rise ?? 360), r * sc, Math.sin(lt * 3 + i) * 0.3, ['#ff5a7d', '#ff8fab', '#ff3d6a'][i % 3], a);
    else sparkle(g, x, y - k * (o.rise ?? 360), r * 1.1 * sc, lt * 2 + i, i % 2 ? '#ffe14d' : '#fff', a);
  }
};
/** curly streamers shot out of (x,y) at time `at` (screen px) */
export const streamers = (g, x, y, lt, at, n = 14, o = {}) => {
  if (lt < at) return; const t = lt - at, R = rng(o.seed || 12), cols = o.cols || ['#e8262d', '#ffd23a', '#2f9bf0', '#3fc06b', '#ff7fb0', '#ffffff'];
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (R() - 0.5) * (o.spread ?? 2.8), v = (o.v ?? 1250) * (0.45 + R() * 0.6), ph = R() * TAU, life = 1.2 + R() * 0.8, w = 11 + R() * 7, col = cols[i % cols.length];
    const posAt = (tt) => { const d = 1 - Math.exp(-tt * 2.4); return [x + Math.cos(a) * v * d * 0.42 + Math.sin(tt * 9 + ph) * 22 * d, y + Math.sin(a) * v * d * 0.42 + 520 * tt * tt + Math.cos(tt * 8 + ph) * 14 * d]; };
    if (t > life + 0.4) continue; const pts = []; for (let k = 0; k < 16; k++) { const tt = t - k * 0.018; if (tt < 0) break; pts.push(posAt(tt)); }
    if (pts.length < 2) continue; g.globalAlpha = clamp((life + 0.4 - t) * 2.4);
    for (const [lw, c] of [[w + 7, INK], [w, col]]) { g.beginPath(); pts.forEach((pp, k) => (k ? g.lineTo(pp[0], pp[1]) : g.moveTo(pp[0], pp[1]))); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }
  }
  g.restore();
};
/** gold medal with "#1" and a text sticker below; pops with overshoot */
export const medal = (g, x, y, r, lt, at, o = {}) => {
  if (lt < at) return; const k = clamp((lt - at) / 0.45), sc = k < 1 ? elastic(k) : 1;
  g.save(); g.translate(x, y); g.rotate((o.rot ?? -0.1) + Math.sin(lt * 6) * 0.025 * clamp(1.3 - (lt - at))); g.scale(sc, sc);
  // ribbon tails
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.15, 0); g.lineTo(s * r * 0.95, r * 1.55); g.lineTo(s * r * 0.55, r * 1.35); g.lineTo(s * r * 0.15, r * 1.7); g.lineTo(-s * r * 0.15 + s * r * 0.15, 0); g.closePath(); g.fillStyle = s < 0 ? '#e8262d' : '#c41d24'; g.fill(); g.lineWidth = r * 0.07; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  // star-rim disc
  g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr = i % 2 ? r * 0.9 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
  const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, '#fff0a0'); gr.addColorStop(0.5, '#ffd23a'); gr.addColorStop(1, '#e0961c'); g.fillStyle = gr; g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.72, 0, TAU); g.lineWidth = r * 0.06; g.strokeStyle = '#b87912'; g.stroke();
  text(g, o.top || '#1', 0, r * (o.dy ?? 0.04), r * (o.fs ?? 0.95), '#fff', '#8a4b0a', r * 0.16, 'Poppins', 700);
  g.restore();
  if (lt - at < 0.5) { const p = (lt - at) / 0.5; g.save(); g.globalAlpha = (1 - p) * 0.9; g.translate(x, y); g.beginPath(); g.arc(0, 0, r * (0.8 + p * 1.3), 0, TAU); g.lineWidth = 14 * (1 - p) + 2; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
};
/** rubber-stamp text slam: lines[] stacked, red double border. returns nothing. size = font px of first line */
export const stampSlam = (g, lines, x, y, size, lt, at, o = {}) => {
  if (lt < at) return; const k = clamp((lt - at) / 0.2), sc = 1 + (1 - easeOut(k)) * 2.6, rot = (o.rot ?? -0.1), col = o.col || '#d8232a';
  const hit = punch(lt, at + 0.17, 0.4), sh = shake(lt, 12 * hit, 3, 7);
  g.save(); g.translate(x + sh[0], y + sh[1]); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = clamp(k * 4);
  const fs = lines.map((_, i) => size * (i === 0 ? 1 : (o.k2 ?? 1))); g.font = `700 ${size}px Poppins`;
  const wmax = Math.max(...lines.map((s, i) => { g.font = `700 ${fs[i]}px Poppins`; return g.measureText(s).width; })) + 90, hh = fs.reduce((a, b) => a + b * 1.12, 0) + 60;
  g.beginPath(); g.roundRect(-wmax / 2, -hh / 2, wmax, hh, 26); g.fillStyle = o.bg || 'rgba(255,248,230,.94)'; g.fill();
  for (const [off, lw] of [[0, 18], [-22, 7]]) { g.beginPath(); g.roundRect(-wmax / 2 - off, -hh / 2 - off, wmax + off * 2, hh + off * 2, 26 - off * 0.6); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); }
  let yy = -hh / 2 + 30; lines.forEach((s, i) => { yy += fs[i] * 0.56; text(g, s, 0, yy, fs[i], col, col, 0, 'Poppins', 700); yy += fs[i] * 0.56; });
  g.restore();
  if (lt > at + 0.17 && lt < at + 0.6) { const p = (lt - at - 0.17) / 0.43; g.save(); g.translate(x, y); g.globalAlpha = (1 - p) * 0.85; g.beginPath(); g.ellipse(0, 0, 420 * (0.5 + p), 250 * (0.5 + p), rot, 0, TAU); g.lineWidth = 16 * (1 - p) + 2; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
};
/** comic "HA" speech blobs */
export const hahaBubble = (g, str, x, y, size, lt, at, rot = 0, o = {}) => {
  if (lt < at) return; const k = clamp((lt - at) / 0.3), sc = k < 1 ? elastic(k) : 1, jig = Math.sin(lt * 26 + x) * (o.jig ?? 0.04);
  g.save(); g.translate(x, y); g.rotate(rot + jig); g.scale(sc, sc);
  const w = g.measureText(str).width; g.font = `700 ${size}px Poppins`; const tw = g.measureText(str).width + size * 0.9, th = size * 1.45;
  g.beginPath(); g.roundRect(-tw / 2, -th / 2, tw, th, th / 2); g.fillStyle = o.fill || '#fff'; g.fill(); g.lineWidth = size * 0.12; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.moveTo(-tw * 0.18, th * 0.4); g.lineTo(-tw * 0.32, th * 0.78); g.lineTo(tw * 0.02, th * 0.42); g.closePath(); g.fillStyle = o.fill || '#fff'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-tw * 0.15, th * 0.3); g.lineTo(-tw * 0.01, th * 0.3); g.lineTo(-tw * 0.17, th * 0.5); g.closePath(); g.fillStyle = o.fill || '#fff'; g.fill();
  text(g, str, 0, size * 0.04, size, o.col || '#e8262d', INK, 0, 'Poppins', 700); g.restore();
};

/** staged tear-off calendar: the page drops at pageAt (lands with a soft or hard slam), the big number slams at bigAt.
 *  o: {month, big, small, col, pageAt, bigAt, pageHard, bigCol} - (x,y) centre, s scale, lt seconds into the shot */
export function calendar2(g, x, y, s, lt, o = {}) {
  const pageAt = o.pageAt ?? 0, bigAt = o.bigAt ?? 0.5, dur = o.pageDur ?? 0.32; if (lt < pageAt) return;
  const k = clamp((lt - pageAt) / dur), kb = clamp((lt - bigAt) / 0.26);
  const drop = (1 - easeOut(k)) * -1000, over = k < 1 ? 1 + (1 - easeOut(k)) * 0.9 : 1;
  const hitP = o.pageHard ? punch(lt, pageAt + dur - 0.03, 0.35) : 0, hitB = lt >= bigAt ? punch(lt, bigAt + 0.2, 0.42) : 0;
  const sh = shake(lt, 18 * (hitP * 0.7 + hitB), 3, 5), wob = Math.sin(lt * 7.5) * 0.02 * Math.exp(-Math.max(0, lt - pageAt) * 1.8);
  g.save(); g.translate(x + sh[0], y + drop + sh[1] + (1 - easeOut(Math.min(1, kb * 1.2))) * 0); g.rotate((o.rot ?? -0.05) + wob + (k < 1 ? (1 - k) * 0.25 : 0)); g.scale(s * over, s * over);
  const W2 = 520, H2 = 560;
  g.save(); g.translate(16, 24); rrect(g, -W2 / 2, -H2 / 2, W2, H2, 34); g.fillStyle = 'rgba(20,10,40,.28)'; g.fill(); g.restore();
  rrect(g, -W2 / 2, -H2 / 2, W2, H2, 34); fillStroke(g, '#fffdf6', 12);
  g.save(); rrect(g, -W2 / 2, -H2 / 2, W2, H2, 34); g.clip();
  g.fillStyle = o.col || '#e8262d'; g.fillRect(-W2 / 2, -H2 / 2, W2, 170); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-W2 / 2, -H2 / 2, W2, 60);
  g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(W2 / 2 - 140, -H2 / 2 + 170, 140, H2);
  // faint day grid behind the number
  g.fillStyle = 'rgba(40,30,70,.07)'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) g.fillRect(-W2 / 2 + 40 + c * 78, -H2 / 2 + 205 + r * 70, 56, 44);
  g.restore();
  rrect(g, -W2 / 2, -H2 / 2, W2, H2, 34); fillStroke(g, null, 12);
  for (const bx of [-150, 150]) { rrect(g, bx - 20, -H2 / 2 - 44, 40, 86, 16); fillStroke(g, '#cfd3dc', 9); circle(g, bx, -H2 / 2 + 10, 12); g.fillStyle = INK; g.fill(); }
  const mfs = (o.month || '').length > 8 ? 76 : 92; text(g, o.month || '', 0, -H2 / 2 + 98, mfs, '#fff', INK, 0, 'Poppins', 700);
  if (lt >= bigAt) {
    const big = String(o.big ?? ''), bfs = big.length <= 2 ? 300 : 230, sc = 1 + (1 - easeOut(kb)) * 2.4;
    g.save(); g.translate(0, 34); g.scale(sc, sc); g.globalAlpha = clamp(kb * 3);
    text(g, big, 7, 7, bfs, o.col || '#e8262d', o.col || '#e8262d', 0, 'Poppins', 700);        // coloured drop shadow
    text(g, big, 0, 0, bfs, o.bigCol || '#2a2540', INK, 0, 'Poppins', 700); g.restore();
  }
  if (o.small) text(g, o.small, 0, H2 / 2 - 62, 96, o.col || '#e8262d', INK, 0, 'Poppins', 700);
  g.restore();
  // shockwave rings: page landing (hard) and year slam
  const ringAt = (t0, r) => { if (lt > t0 && lt < t0 + 0.42) { const p = (lt - t0) / 0.42; g.save(); g.translate(x, y); g.globalAlpha = (1 - p) * 0.85; circle(g, 0, 0, r * s * (0.55 + p * 1.15)); g.lineWidth = 16 * (1 - p) + 2; g.strokeStyle = '#fff'; g.stroke(); g.restore(); } };
  if (o.pageHard) ringAt(pageAt + dur - 0.03, 300); ringAt(bigAt + 0.2, 330);
}
