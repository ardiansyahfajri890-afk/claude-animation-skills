// Extra painted textures (same hand-painted look as paint.js). All deterministic canvases; wrap with ctx.P.tex(c, rx, ry).
import { rng } from '../paint.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
export function asphalt(seed = 21) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = '#4a4a52'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = hsl(240, 6, 26 + r() * 22, .7); g.beginPath(); g.arc(r() * 256, r() * 256, .8 + r() * 2, 0, 7); g.fill(); }
  for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(20,20,26,.35)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 40 - 20; y += r() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
  return c;
}
export function concrete(seed = 22, hue = 40, lig = 74) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = hsl(hue, 8, lig); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { g.fillStyle = hsl(hue, 8, lig - 10 + r() * 14, .55); g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 6, 1 + r() * 4, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(60,56,50,.45)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
  return c;
}
export function brick(seed = 23, hue = 12, sat = 48, lig = 48) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = '#d9cdb6'; g.fillRect(0, 0, 256, 256);
  const bw = 64, bh = 32;
  for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) { const x = col * bw + (row % 2) * bw / 2, y = row * bh; g.fillStyle = hsl(hue + r() * 8 - 4, sat, lig + r() * 10 - 5); g.fillRect(x + 2, y + 2, bw - 4, bh - 4); g.fillStyle = 'rgba(255,230,200,.18)'; g.fillRect(x + 4, y + 3, bw - 8, 4); }
  return c;
}
export function woodFloor(seed = 24) {
  const [c, g] = cv(256, 256), r = rng(seed); const n = 6, w = 256 / n;
  for (let i = 0; i < n; i++) { const L = 46 + r() * 10; g.fillStyle = hsl(28, 46, L); g.fillRect(i * w, 0, w, 256); g.fillStyle = 'rgba(40,22,10,.9)'; g.fillRect(i * w, 0, 2.5, 256); for (let k = 0; k < 5; k++) { g.strokeStyle = hsl(26, 40, L - 8, .5); g.lineWidth = 1.5; g.beginPath(); const x = i * w + 4 + r() * (w - 8); g.moveTo(x, 0); g.bezierCurveTo(x + 4, 80, x - 4, 170, x + 2, 256); g.stroke(); } const cut = r() * 256; g.fillStyle = 'rgba(40,22,10,.8)'; g.fillRect(i * w, cut, w, 2.5); }
  return c;
}
export function tiles(seed = 25, a = '#e9e4d6', b = '#cfc8b4') {
  const [c, g] = cv(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 64, j * 64, 64, 64); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 4); } g.strokeStyle = 'rgba(80,70,56,.55)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  return c;
}
export function sand(seed = 26) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = '#e6cf98'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 350; i++) { g.fillStyle = hsl(40, 45, 62 + r() * 20, .5); g.beginPath(); g.arc(r() * 256, r() * 256, .8 + r() * 2.2, 0, 7); g.fill(); }
  return c;
}
/** facade with a window grid: rows x cols, wall colour, glass colour; optional ground-floor door */
export function facade(rows = 4, cols = 5, wall = '#e8e2d2', glass = '#6fa6c8', opts = {}) {
  const cw = 512, ch = Math.round(512 * rows / cols * 1.0), [c, g] = cv(cw, Math.max(256, ch)), W = c.width, H = c.height;
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  const mx = W / cols, my = H / rows;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const x = j * mx + mx * 0.2, y = i * my + my * 0.18, w = mx * 0.6, h = my * 0.58;
    g.fillStyle = 'rgba(60,50,40,.35)'; g.fillRect(x - 3, y - 3, w + 6, h + 8);
    const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, glass); gr.addColorStop(1, opts.glass2 || '#3f6f94'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + w * .15, y); g.lineTo(x + w * .45, y); g.lineTo(x + w * .15 + 0, y + h); g.lineTo(x - w * .15, y + h); g.fill();
    g.strokeStyle = '#2b2a2e'; g.lineWidth = 3; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke();
  }
  g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, H - 8, W, 8);
  return c;
}
/** simple banner/sign texture: text on a rounded rect (used by ctx.k.signboard) */
export function signTex(text, w = 512, h = 256, { bg = '#fff3d6', fg = '#6b2a14', border = '#6b2a14', font = 'Poppins', size, lines } = {}) {
  const [c, g] = cv(w, h); const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); };
  rr(6, 6, w - 12, h - 12, h * .12); g.fillStyle = bg; g.fill(); g.lineWidth = Math.max(6, h * .035); g.strokeStyle = border; g.stroke();
  const L = lines || [text]; const fs = size || Math.min(h * 0.6 / L.length, (w * 0.86) / Math.max(...L.map((s) => s.length)) * 1.55);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${fs}px ${font}, Arial`;
  L.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * fs * 1.1 + fs * 0.04));
  return c;
}
