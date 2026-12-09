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

// ---------- small helpers ----------
const sm = (f, a, b) => M.smooth(ramp(f, a, b));
const pop = (f, f0, d = 9) => (f < f0 ? 0 : M.back(ramp(f, f0, f0 + d)));                      // 0 -> overshoot -> 1
const bump = (f, f0, d = 10) => (f < f0 || f > f0 + d ? 0 : Math.sin(Math.PI * (f - f0) / d));  // 0 -> 1 -> 0
const osc = (f, per, ph = 0) => Math.sin((f + ph) / per * Math.PI * 2);
const stp = (f, f0, per = 18, ph = 0) => q(((((f - f0) / per + ph) % 1) + 1) % 1, 2);          // walk-cycle phase
const hop = (ph) => 0.02 * Math.abs(Math.sin(ph * Math.PI * 2));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hexMix = (a, b, t) => '#' + [16, 8, 0].map((s) => Math.round(lerp((parseInt(a.slice(1), 16) >> s) & 255, (parseInt(b.slice(1), 16) >> s) & 255, t)).toString(16).padStart(2, '0')).join('');
const mixL = (A, B, t) => { const o = { ...A }; for (const k in B) { const a = A[k], b = B[k]; o[k] = typeof a === 'number' && typeof b === 'number' ? lerp(a, b, t) : typeof a === 'string' && typeof b === 'string' && a[0] === '#' && b[0] === '#' ? hexMix(a, b, t) : t < 0.5 ? a : b; } return o; };
const strikeK = (f, ST) => { for (const ts of ST) { if (f >= ts - 3 && f <= ts) return (f - (ts - 3)) / 3; if (f > ts && f <= ts + 5) return 1 - (f - ts) / 10; if (f > ts + 5 && f < ts + 9) return 0.5 * (1 - (f - ts - 5) / 4); } return 0; };
const tr = (dx, dy, fn) => (p) => { p.g.translate(dx, dy); fn(p); };
const spin = (a, fn) => (p) => { p.g.translate(300, 500); p.g.rotate(a); p.g.translate(-300, -500); fn(p); };
// recurring effect cards (X places a card so that design point (300,500) sits on the given world point); TT = toon module, set in fxAt
let TT = null;
const heart = (X, f, f0, c, s, d = 30, dy = 0.6) => { if (f >= f0 && f < f0 + d) { const t = (f - f0) / d; X('heart', (p) => TT.fxHeart(p), [c[0] + 0.05 * Math.sin(t * 6 + f0), c[1] + dy * t, c[2]], s * pop(f, f0, 7) * (1 - 0.7 * sm(f, f0 + d * 0.65, f0 + d))); } };
const spark = (X, f, f0, c, s, d = 16) => { if (f >= f0 && f < f0 + d) X('spark', (p) => TT.fxSpark(p), c, s * bump(f, f0, d)); };
const puff = (X, f, f0, c, s, d = 12) => { if (f >= f0 && f < f0 + d) { const t = q((f - f0) / d, 1); X('puff' + t, tr(150, 320, (p) => TT.fxPuff(p, t)), c, s); } };
const burst = (X, f, f0, c, s, col = '#fff3b0', d = 6) => { if (f >= f0 && f < f0 + d) { const t = q((f - f0) / d, 1); X('burst' + t + col, tr(50, 250, (p) => TT.fxBurst(p, t, col)), c, s); } };

// ---------- lights ----------
const base = { az: 125, el: 44, sky: '#cfe2f6', ground: '#8f8a62', hemi: 1.15, sun: '#fff0d4', sunI: 2.4, fog: '#d6e6f2', fogNear: 70, fogFar: 1100, skyTop: '#4a90dc', skyHor: '#d2e6f4', sat: 1.12, vig: 0.2, shadowExt: 14, unlit: '#ffffff', cloud: '#ffffff' };
export const LIGHTS = {
  stage: { ...base, az: 118, el: 52, sky: '#dfe6ff', ground: '#9a8a80', hemi: 1.25, sun: '#fff4e2', sunI: 2.0, fog: '#1c2440', fogNear: 60, fogFar: 400, skyTop: '#141a33', skyHor: '#1c2440', vig: 0.3, cloud: 'none' },
  shop: { ...base, az: 120, el: 50, sky: '#fff1dc', ground: '#a08468', hemi: 1.25, sun: '#ffe9c8', sunI: 2.1, fog: '#f1e2c8', fogNear: 40, fogFar: 300, skyHor: '#f3e3c3', vig: 0.26 },
  pagi: { ...base },
  siang: { ...base, az: 135, el: 58, sunI: 2.6, skyTop: '#3f84d8' },
  sore: { ...base, az: 160, el: 16, sky: '#b0a0d0', ground: '#7a5844', hemi: 1.05, sun: '#ffbe7c', sunI: 2.7, fog: '#f2c29a', fogNear: 50, fogFar: 800, skyTop: '#7478b8', skyHor: '#ffc88a', gain: '#fff2e2', vig: 0.26, unlit: '#ffe6cc', cloud: '#ffd9c0' },
  mendung: { ...base, el: 48, sky: '#c9ced6', ground: '#7e7c74', hemi: 1.3, sun: '#dfe3ea', sunI: 1.0, fog: '#b9c0c8', fogNear: 40, fogFar: 460, skyTop: '#8d98a6', skyHor: '#c4cbd2', sat: 0.8, vig: 0.3, unlit: '#d8dce2', cloud: '#c9ced6' },
  hutan: { ...base, az: 120, el: 55, sky: '#bfe0c4', ground: '#4f6a48', hemi: 1.0, sun: '#f4ffd8', sunI: 1.9, fog: '#a9c9b0', fogNear: 14, fogFar: 130, skyTop: '#6fa8c8', skyHor: '#bcd9c4', sat: 1.05, vig: 0.3, unlit: '#e4eede' },
  senja: { ...base, az: 170, el: 9, sky: '#8f86c0', ground: '#5a4250', hemi: 0.95, sun: '#ff9c5c', sunI: 2.2, fog: '#c98f8a', fogNear: 40, fogFar: 560, skyTop: '#4a4a8c', skyHor: '#ff9f6a', sat: 1.1, gain: '#ffe9dc', vig: 0.3, unlit: '#edc2ac', cloud: '#f0a890' },
  malam: { ...base, az: 140, el: 40, sky: '#6f84c8', ground: '#2a3050', hemi: 0.8, sun: '#9fb4ff', sunI: 1.15, fog: '#1c2444', fogNear: 30, fogFar: 300, skyTop: '#0e1430', skyHor: '#27325e', sat: 0.9, gain: '#e6ecff', vig: 0.36, cloud: 'none', unlit: '#8f9cc8' },
  fajar: { ...base, az: 140, el: 40, sky: '#a9a4d4', ground: '#4a4458', hemi: 0.9, sun: '#ffd0a8', sunI: 1.5, fog: '#5a5478', fogNear: 30, fogFar: 320, skyTop: '#2a2f5c', skyHor: '#c98a7a', sat: 1.0, gain: '#fff0e6', vig: 0.32, cloud: 'none', unlit: '#c9bcd4' },
};
const TINT = { stage: '#ffffff', shop: '#fff4e6', pagi: '#ffffff', siang: '#ffffff', sore: '#ffe4c8', mendung: '#dcdfe4', hutan: '#e4eede', senja: '#f0c4ae', malam: '#a9b3dc', fajar: '#d2c4d6' };


// ---------- 2D cards drawn here (600x1000 design units, centred on 300,500) ----------
const INK = '#241726';
const FONT = (px, w = 900) => `${w} ${px}px Inter, 'DejaVu Sans', sans-serif`;
const txt = (g, s, x, y, px, fill, stroke = 0, sc = INK) => { g.font = FONT(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = stroke; g.strokeStyle = sc; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
const rr = (g, x0, y0, x1, y1, r) => { g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, r); };
const fitPx = (g, s, px, maxW) => { g.font = FONT(px); const w = g.measureText(s).width; return w > maxW ? px * maxW / w : px; };
/** name board: text on a framed plate */
const signC = (s, bg = '#f6f1de', fg = '#5a2f1a', bd = '#5a2f1a') => (p) => {
  const g = p.g, px = fitPx(g, s, 112, 470); g.font = FONT(px); const W = g.measureText(s).width / 2 + 42, H = px * 0.78;
  g.fillStyle = '#00000030'; rr(g, 300 - W + 12, 500 - H + 14, 300 + W + 12, 500 + H + 14, 24); g.fill();
  g.fillStyle = bg; rr(g, 300 - W, 500 - H, 300 + W, 500 + H, 24); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 7; g.strokeStyle = bd; rr(g, 300 - W + 17, 500 - H + 17, 300 + W - 17, 500 + H - 17, 12); g.stroke();
  txt(g, s, 300, 506, px, fg);
};
/** French flag on a short pole */
const flagFR = (p) => {
  const g = p.g; g.fillStyle = '#6b4f38'; g.fillRect(112, 300, 20, 520); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(112, 300, 20, 520);
  const x0 = 132, y0 = 310, w = 330, h = 220;
  [['#2f4fa0', 0], ['#f7f6f1', 1], ['#d63b34', 2]].forEach(([c, i]) => { g.fillStyle = c; g.fillRect(x0 + i * w / 3, y0, w / 3 + 1, h); });
  g.lineWidth = 14; g.strokeRect(x0, y0, w, h); g.beginPath(); g.arc(122, 296, 18, 0, Math.PI * 2); g.fillStyle = '#e2be55'; g.fill(); g.lineWidth = 8; g.stroke();
};
/** map: Solo (Java) to Europe, the route drawn up to t (0-1) */
const mapC = (t) => (p) => {
  const g = p.g;
  g.fillStyle = '#00000030'; rr(g, 52, 262, 562, 762, 30); g.fill();
  g.fillStyle = '#a9dcef'; rr(g, 40, 250, 550, 750, 30); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.save(); rr(g, 40, 250, 550, 750, 30); g.clip();
  const land = (pts, c = '#9fcf7f') => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
  land([[40, 270], [270, 262], [300, 330], [262, 380], [300, 430], [220, 470], [130, 455], [70, 420], [40, 400]]);   // Europe
  land([[330, 250], [550, 250], [550, 420], [470, 400], [400, 360], [330, 330]], '#c9d98f');                          // Asia
  land([[300, 640], [420, 652], [452, 672], [330, 676]]); land([[458, 600], [520, 598], [512, 640], [470, 646]]); land([[372, 560], [430, 556], [440, 600], [380, 610]]); // Java, Borneo-ish, Sumatra-ish
  g.restore();
  txt(g, 'EROPA', 165, 365, 54, '#ffffff', 14); txt(g, 'SOLO', 380, 715, 46, '#ffffff', 12);
  const P0 = [395, 660], C = [520, 470], P1 = [200, 420], B = (u) => [0, 1].map((k) => (1 - u) * (1 - u) * P0[k] + 2 * u * (1 - u) * C[k] + u * u * P1[k]);
  g.setLineDash([22, 16]); g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = '#d63b34'; g.beginPath();
  for (let i = 0; i <= 40; i++) { const u = (i / 40) * t, [x, y] = B(u); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(P0[0], P0[1], 15, 0, Math.PI * 2); g.fillStyle = '#d63b34'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  const [sx, sy] = B(t);   // little crate riding the route
  g.fillStyle = '#c99a5b'; rr(g, sx - 26, sy - 22, sx + 26, sy + 22, 6); g.fill(); g.lineWidth = 7; g.stroke(); g.beginPath(); g.moveTo(sx - 26, sy); g.lineTo(sx + 26, sy); g.stroke();
  if (t > 0.97) { g.beginPath(); g.arc(P1[0], P1[1], 22, 0, Math.PI * 2); g.fillStyle = '#ffd84a'; g.fill(); g.lineWidth = 8; g.stroke(); }
};
/** envelope of money */
const amplopC = (p) => {
  const g = p.g;
  g.fillStyle = '#00000030'; rr(g, 92, 352, 522, 662, 18); g.fill();
  g.fillStyle = '#f3e2b8'; rr(g, 80, 340, 510, 650, 18); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(84, 346); g.lineTo(295, 490); g.lineTo(506, 346); g.lineWidth = 10; g.stroke();
  g.fillStyle = '#8fbf7a'; rr(g, 150, 300, 440, 380, 10); g.fill(); g.lineWidth = 8; g.stroke();
  txt(g, 'Rp 30 JUTA', 295, 575, 70, '#2f6b3a', 0);
};
/** shout bubble */
const bubbleC = (s, col = '#c9302c') => (p) => {
  const g = p.g; g.beginPath(); g.ellipse(300, 450, 270, 160, 0, 0, Math.PI * 2); g.moveTo(170, 570); g.lineTo(130, 690); g.lineTo(250, 600);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(300, 450, 262, 152, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  txt(g, s, 300, 458, fitPx(g, s, 104, 430), col);
};
/** signpost arrow with a big question mark */
const arahC = (p) => {
  const g = p.g; g.fillStyle = '#6b4f38'; g.fillRect(286, 420, 28, 420); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(286, 420, 28, 420);
  g.beginPath(); g.moveTo(110, 330); g.lineTo(420, 330); g.lineTo(500, 410); g.lineTo(420, 490); g.lineTo(110, 490); g.closePath();
  g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 14; g.stroke(); txt(g, '? ? ?', 290, 414, 92, INK);
};
const iconC = (kind) => (p) => { // round badge with a small symbol, for the recap
  const g = p.g; g.beginPath(); g.arc(300, 500, 170, 0, Math.PI * 2); g.fillStyle = kind === 'tipu' ? '#d63b34' : kind === 'naik' ? '#3f9a5a' : '#f4c531'; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  if (kind === 'naik') { g.beginPath(); g.moveTo(300, 380); g.lineTo(400, 500); g.lineTo(340, 500); g.lineTo(340, 610); g.lineTo(260, 610); g.lineTo(260, 500); g.lineTo(200, 500); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 10; g.stroke(); }
  if (kind === 'tipu') txt(g, '!', 300, 510, 230, '#ffffff', 16);
};


/** market stall: striped awning, table, goods (feet on y = 975) */
const stallC = (c1 = '#d63b34', seed = 0) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  for (const x of [110, 490]) { g.fillStyle = '#8a6a4a'; g.fillRect(x - 9, 470, 18, 505); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(x - 9, 470, 18, 505); }
  g.fillStyle = '#b98a54'; rr(g, 80, 720, 520, 780, 8); g.fill(); g.lineWidth = 12; g.stroke(); g.fillStyle = '#9a6f40'; g.fillRect(96, 780, 408, 150); g.strokeRect(96, 780, 408, 150);
  const cols = ['#e9a13b', '#6aa84f', '#3f8fbf', '#e8475f', '#c9b48a'];
  for (let i = 0; i < 6; i++) { g.fillStyle = cols[(i + seed) % 5]; rr(g, 104 + i * 68, 664 + ((i + seed) % 2) * 14, 160 + i * 68, 722, 8); g.fill(); g.lineWidth = 7; g.stroke(); }
  g.save(); g.beginPath(); g.moveTo(60, 500); g.lineTo(110, 410); g.lineTo(490, 410); g.lineTo(540, 500); g.closePath(); g.clip();
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fffdf6' : c1; g.fillRect(50 + i * 62, 400, 62, 110); } g.restore();
  g.beginPath(); g.moveTo(60, 500); g.lineTo(110, 410); g.lineTo(490, 410); g.lineTo(540, 500); g.closePath(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
};
/** big counter: number + label */
const numC = (n, label) => (p) => {
  const g = p.g; g.fillStyle = '#00000030'; rr(g, 92, 322, 532, 702, 36); g.fill();
  g.fillStyle = '#fff3c9'; rr(g, 80, 310, 520, 690, 36); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, String(n), 300, 455, fitPx(g, String(n), 210, 390), '#c9302c'); txt(g, label, 300, 622, fitPx(g, label, 62, 390), INK);
};
/** ballot box with a paper dropping in (t 0-1) */
const kotakC = (t) => (p) => {
  const g = p.g, y = 330 + 190 * t;
  g.fillStyle = '#fffdf6'; g.save(); g.translate(300, y); g.rotate(0.15 * (1 - t)); g.fillRect(-60, -80, 120, 160); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(-60, -80, 120, 160); g.restore();
  g.fillStyle = '#c9ccd2'; rr(g, 130, 500, 470, 800, 16); g.fill(); g.lineWidth = 14; g.stroke(); g.fillStyle = '#8d929c'; rr(g, 110, 470, 490, 540, 12); g.fill(); g.stroke();
  g.fillStyle = INK; g.fillRect(220, 494, 160, 16); txt(g, 'PILKADA', 300, 670, 62, '#3a3f4a');
};
/** vote bar filling to 90 % (t 0-1) */
const pctC = (t) => (p) => {
  const g = p.g, n = Math.round(90 * t);
  g.fillStyle = '#00000030'; rr(g, 62, 312, 562, 712, 36); g.fill(); g.fillStyle = '#fffdf6'; rr(g, 50, 300, 550, 700, 36); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, n + '%', 300, 440, 200, '#2f7a43'); g.fillStyle = '#dfe3ea'; rr(g, 90, 570, 510, 640, 18); g.fill(); g.lineWidth = 9; g.stroke();
  if (t > 0.02) { g.fillStyle = '#3f9a5a'; rr(g, 90, 570, 90 + 420 * 0.9 * t, 640, 18); g.fill(); g.stroke(); }
};
/** direction sign with text */
const panahC = (s) => (p) => {
  const g = p.g; g.fillStyle = '#6b4f38'; g.fillRect(286, 470, 28, 505); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(286, 470, 28, 505);
  g.beginPath(); g.moveTo(60, 330); g.lineTo(450, 330); g.lineTo(550, 420); g.lineTo(450, 510); g.lineTo(60, 510); g.closePath(); g.fillStyle = '#2f6fb0'; g.fill(); g.lineWidth = 14; g.stroke(); txt(g, s, 270, 426, fitPx(g, s, 92, 350), '#ffffff');
};
/** speech dots */
const dotsC = (p) => { const g = p.g; g.beginPath(); g.ellipse(300, 470, 210, 130, 0, 0, Math.PI * 2); g.moveTo(200, 570); g.lineTo(170, 670); g.lineTo(270, 590); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(300, 470, 202, 122, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); for (const x of [220, 300, 380]) { g.beginPath(); g.arc(x, 470, 24, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); } };

// ---------- Part 4 cards ----------
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
const starPts = (cx, cy, n, r0, r1, sy = 1, a0 = -Math.PI / 2) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, r = i % 2 ? r1 : r0; o.push([cx + r * Math.cos(a), cy + r * sy * Math.sin(a)]); } return o; };
/** plate with stacked lines [{t, px, fg}] */
const plateC = (lines, bg = '#ffe9a8', fg = '#7a1f1f', bd = '#d63b34') => (p) => {
  const g = p.g; let W = 0, H = 0;
  const L = lines.map((l) => { const px = fitPx(g, l.t, l.px, 470); g.font = FONT(px); W = Math.max(W, g.measureText(l.t).width); H += px * 1.14; return { ...l, px }; });
  const hw = W / 2 + 46, hh = H / 2 + 26;
  g.fillStyle = '#00000030'; rr(g, 300 - hw + 12, 500 - hh + 14, 300 + hw + 12, 500 + hh + 14, 26); g.fill();
  g.fillStyle = bg; rr(g, 300 - hw, 500 - hh, 300 + hw, 500 + hh, 26); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 7; g.strokeStyle = bd; rr(g, 300 - hw + 17, 500 - hh + 17, 300 + hw - 17, 500 + hh - 17, 13); g.stroke();
  let y = 500 - H / 2; for (const l of L) { txt(g, l.t, 300, y + l.px * 0.6, l.px, l.fg || fg); y += l.px * 1.14; }
};
/** map of Indonesia (lon/lat -> design units) */
const MAPX = (lon) => 40 + (lon - 94.5) * 11.06, MAPY = (lat) => 372 + (7.6 - lat) * 13.8;
const ISLES = [
  [[95.3, 5.6], [97.5, 5.2], [98.7, 3.7], [100.3, 2.2], [101.8, 1.7], [103.4, 0.5], [104.5, -1.0], [106.0, -2.9], [105.9, -5.8], [104.6, -5.9], [103.0, -4.9], [101.4, -3.2], [100.3, -1.6], [99.1, 0.2], [97.9, 1.7], [96.5, 3.5], [95.3, 4.9]],
  [[105.2, -6.2], [106.2, -5.9], [107.0, -5.9], [108.6, -6.7], [110.4, -6.9], [110.9, -6.4], [112.6, -6.9], [114.4, -7.7], [114.5, -8.7], [112.7, -8.4], [111.0, -8.2], [109.4, -7.8], [108.0, -7.8], [106.5, -7.4], [105.3, -6.9]],
  [[109.0, 1.5], [109.6, 2.0], [111.2, 1.6], [113.0, 3.2], [115.0, 5.0], [116.8, 6.9], [117.7, 6.3], [119.0, 5.2], [118.2, 4.3], [117.6, 3.1], [118.9, 1.0], [117.6, 0.4], [117.5, -0.9], [116.4, -2.2], [116.2, -3.9], [114.7, -4.1], [113.6, -3.4], [111.8, -3.5], [110.2, -2.9], [110.0, -1.4], [109.1, -0.3], [109.0, 0.9]],
  [[119.6, -0.1], [120.1, 0.8], [121.0, 1.3], [123.3, 0.9], [125.0, 1.6], [124.9, 0.9], [123.4, 0.3], [121.5, 0.5], [120.4, 0.4], [120.0, -0.6], [121.2, -0.9], [122.9, -0.9], [123.4, -0.6], [123.3, -1.1], [121.8, -1.7], [121.6, -2.6], [122.6, -3.4], [123.2, -4.4], [122.6, -4.9], [122.0, -4.6], [121.5, -3.6], [120.9, -3.2], [120.8, -4.3], [120.4, -5.6], [119.5, -5.5], [119.6, -3.9], [118.9, -2.8], [119.2, -1.5]],
  [[130.9, -0.9], [132.3, -0.4], [134.1, -0.8], [134.3, -2.5], [135.3, -3.3], [136.4, -2.2], [137.9, -1.5], [139.5, -2.1], [141.0, -2.6], [141.0, -9.1], [139.9, -8.2], [138.9, -8.3], [138.0, -7.4], [137.6, -5.4], [136.0, -4.6], [134.5, -3.9], [133.5, -4.0], [132.8, -2.9], [133.6, -2.4], [132.0, -2.2], [131.0, -1.4]],
];
const ISLETS = [[115.2, -8.4, 7, 5, 0], [116.3, -8.6, 6, 5, 0], [118.0, -8.6, 12, 5, -8], [121.3, -8.6, 17, 4.5, -4], [119.9, -9.7, 10, 5, 10], [124.7, -9.5, 20, 6, 28], [127.9, 0.9, 7, 16, 10], [129.5, -3.1, 16, 5, 0], [126.7, -3.4, 7, 5, 0], [106.1, -2.2, 6, 9, -30], [107.9, -2.9, 5.5, 5, 0], [113.4, -7.05, 9, 3.5, 0], [97.6, 1.1, 4, 9, 35], [131.5, -7.8, 5, 8, -30], [134.5, -6.2, 5, 9, 0]];
const petaC = (title = 'INDONESIA') => (p) => {
  const g = p.g; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 32, 284, 592, 674, 28); g.fill();
  g.fillStyle = '#bfe4f2'; rr(g, 20, 270, 580, 660, 28); g.fill();
  g.save(); rr(g, 20, 270, 580, 660, 28); g.clip();
  g.fillStyle = '#2f6fb0'; g.fillRect(20, 270, 560, 72);
  for (const P_ of ISLES) { poly(g, P_.map(([lo, la]) => [MAPX(lo), MAPY(la)])); g.fillStyle = '#9fcf7f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  for (const [lo, la, a, b, r] of ISLETS) { g.beginPath(); g.ellipse(MAPX(lo), MAPY(la), a, b, r * Math.PI / 180, 0, Math.PI * 2); g.fillStyle = '#9fcf7f'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.restore();
  rr(g, 20, 270, 580, 660, 28); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(20, 342); g.lineTo(580, 342); g.lineWidth = 8; g.stroke();
  txt(g, title, 300, 309, 50, '#ffffff');
};
/** globe; rot 0..1 turns it once */
const globeC = (rot = 0) => (p) => {
  const g = p.g, R = 190; g.lineJoin = 'round';
  g.beginPath(); g.arc(300, 500, R, 0, Math.PI * 2); g.fillStyle = '#4f9fe0'; g.fill();
  g.save(); g.beginPath(); g.arc(300, 500, R, 0, Math.PI * 2); g.clip();
  const lands = [[[-150, -90], [-60, -130], [10, -100], [30, -30], [-30, 30], [-100, 10], [-160, -30]], [[60, 10], [140, 0], [170, 70], [120, 140], [70, 110]], [[-60, 80], [-10, 70], [10, 130], [-40, 170]], [[200, -110], [290, -120], [300, -50], [240, -20], [190, -60]], [[250, 60], [320, 50], [330, 120], [280, 140]]];
  for (const off of [-1040, -520, 0, 520]) for (const L of lands) { poly(g, L.map(([x, y]) => [300 + x + off + rot * 520, 500 + y])); g.fillStyle = '#8fcf6f'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = '#ffffff38'; g.beginPath(); g.ellipse(235, 425, 60, 100, -0.6, 0, Math.PI * 2); g.fill();
  g.restore();
  g.beginPath(); g.arc(300, 500, R, 0, Math.PI * 2); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
};
const ringC = (col = '#d63b34') => (p) => { const g = p.g; g.beginPath(); g.arc(300, 500, 240, 0, Math.PI * 2); g.lineWidth = 26; g.strokeStyle = col; g.stroke(); };
const dotC = (col = '#d63b34') => (p) => { const g = p.g; g.beginPath(); g.arc(300, 500, 150, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(255, 455, 40, 0, Math.PI * 2); g.fillStyle = '#ffffffa0'; g.fill(); };
/** winners' podium: blocks stand on y = 975; JUARA[k] = [centre x, height] */
const JUARA = { 1: [300, 250], 2: [120, 200], 3: [480, 150] };
const juaraC = (p) => {
  const g = p.g; g.lineJoin = 'round';
  for (const k of [2, 3, 1]) { const [cx, h] = JUARA[k];
    g.fillStyle = k === 1 ? '#f4c531' : k === 2 ? '#c9ccd2' : '#d08f4e'; rr(g, cx - 90, 975 - h, cx + 90, 975, 8); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff50'; g.fillRect(cx - 82, 975 - h + 8, 164, 14);
    txt(g, String(k), cx, 975 - h / 2 + 10, 96, '#ffffff', 12); }
};
/** vote chart: bars [{v, col, lab: [lines]}], t 0-1 grows them, line 0-1 draws the 50 % mark, win puts a star on bar 0 */
const chartC = ({ title, bars, t = 1, line = 0, win = 0 }) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 42, 244, 582, 784, 30); g.fill();
  g.fillStyle = '#fffdf6'; rr(g, 30, 230, 570, 770, 30); g.fill();
  g.save(); rr(g, 30, 230, 570, 770, 30); g.clip(); g.fillStyle = '#2f4fa0'; g.fillRect(30, 230, 540, 78); g.restore();
  rr(g, 30, 230, 570, 770, 30); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(30, 308); g.lineTo(570, 308); g.lineWidth = 8; g.stroke();
  txt(g, title, 300, 271, 52, '#ffffff');
  const n = bars.length, xs = n === 3 ? [122, 300, 478] : [165, 435], hw = n === 3 ? 74 : 88, Y0 = 668, K = 4.6;
  bars.forEach((b, i) => { const h = b.v * K * t, x = xs[i];
    if (h > 3) { g.fillStyle = b.col; rr(g, x - hw, Y0 - h, x + hw, Y0, 8); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); }
    if (h > 62) { const s = (b.v * t).toFixed(2).replace('.', ',') + '%'; txt(g, s, x, Y0 - h + 34, fitPx(g, s, n === 3 ? 36 : 46, hw * 2 - 18), '#ffffff'); }
    b.lab.forEach((s, k) => txt(g, s, x, 698 + k * 30, fitPx(g, s, 28, hw * 2 + 14), INK)); });
  g.beginPath(); g.moveTo(46, Y0); g.lineTo(554, Y0); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  if (line > 0) { const y = Y0 - 50 * K; g.setLineDash([20, 14]); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#c9302c'; g.beginPath(); g.moveTo(48, y); g.lineTo(48 + 504 * line, y); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
    if (line > 0.9) txt(g, '50%', 300, y - 26, 34, '#c9302c', 9, '#fffdf6'); }
  if (win) { const h = bars[0].v * K * t; poly(g, starPts(xs[0], Y0 - h - 46, 5, 40, 17)); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
};
/** Kartu Jakarta Sehat / Pintar */
const kartuC = (kind) => (p) => {
  const g = p.g, c1 = kind === 'sehat' ? '#2f9a5a' : '#2f6fb0', c2 = kind === 'sehat' ? '#e9f7ee' : '#e6f0fb', nm = kind === 'sehat' ? 'SEHAT' : 'PINTAR'; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 72, 364, 552, 664, 30); g.fill();
  g.fillStyle = c2; rr(g, 60, 350, 540, 650, 30); g.fill();
  g.save(); rr(g, 60, 350, 540, 650, 30); g.clip(); g.fillStyle = c1; g.fillRect(60, 350, 480, 96); g.restore();
  rr(g, 60, 350, 540, 650, 30); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, 'KARTU JAKARTA', 300, 401, 46, '#ffffff');
  txt(g, nm, 372, 522, fitPx(g, nm, 88, 286), c1);
  g.strokeStyle = INK;
  if (kind === 'sehat') { g.fillStyle = c1; rr(g, 96, 476, 204, 584, 22); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(138, 496, 24, 68); g.fillRect(116, 518, 68, 24); }
  else { poly(g, [[112, 536], [112, 572], [150, 592], [188, 572], [188, 536], [150, 556]]); g.fillStyle = c1; g.fill(); g.lineWidth = 8; g.stroke();
    poly(g, [[150, 480], [222, 514], [150, 548], [78, 514]]); g.fillStyle = c1; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(222, 514); g.lineTo(222, 562); g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(222, 568, 9, 0, Math.PI * 2); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = c1 + '66'; rr(g, 236, 584, 512, 602, 9); g.fill(); rr(g, 236, 612, 430, 628, 8); g.fill();
};
/** newspaper front page with a car photo */
const koranC = (h1, h2) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 82, 254, 542, 774, 10); g.fill();
  g.fillStyle = '#f4efe2'; rr(g, 70, 240, 530, 760, 10); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  txt(g, 'KORAN HARI INI', 300, 286, 38, INK); g.fillStyle = INK; g.fillRect(94, 314, 412, 7);
  txt(g, h1, 300, 364, fitPx(g, h1, 62, 404), '#c9302c'); txt(g, h2, 300, 424, fitPx(g, h2, 46, 404), INK);
  g.fillStyle = '#bfe0f2'; rr(g, 100, 462, 500, 652, 6); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#9fcf7f'; g.fillRect(104, 606, 392, 42);
  poly(g, [[150, 612], [150, 562], [192, 552], [222, 506], [372, 506], [404, 552], [450, 562], [450, 612]]); g.fillStyle = '#2f3644'; g.fill(); g.lineWidth = 7; g.stroke();
  g.fillStyle = '#bfe3f2'; poly(g, [[232, 517], [292, 517], [292, 550], [211, 550]]); g.fill(); g.lineWidth = 5; g.stroke(); g.beginPath(); g.rect(302, 517, 60, 33); g.fill(); g.stroke();
  for (const x of [212, 392]) { g.beginPath(); g.arc(x, 614, 28, 0, Math.PI * 2); g.fillStyle = '#232227'; g.fill(); g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(x, 614, 11, 0, Math.PI * 2); g.fillStyle = '#c9ccd2'; g.fill(); }
  g.fillStyle = '#8a8478'; for (let i = 0; i < 4; i++) g.fillRect(100, 676 + i * 20, i === 3 ? 250 : 400, 8);
};
const vsC = (p) => { const g = p.g; g.lineJoin = 'round'; poly(g, starPts(300, 500, 12, 215, 150)); g.fillStyle = '#c9302c'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); txt(g, 'VS', 300, 510, 170, '#ffffff', 14); };
const kabarC = (p) => { const g = p.g; g.lineJoin = 'round'; poly(g, starPts(300, 500, 14, 285, 212, 0.86)); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, 'KABAR', 300, 452, 98, '#c9302c'); txt(g, 'BESAR!', 300, 552, 92, '#c9302c'); };
/** small town: three little houses and a name plate */
const kotaC = (name) => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.strokeStyle = INK;
  g.beginPath(); g.ellipse(300, 598, 250, 46, 0, 0, Math.PI * 2); g.fillStyle = '#9fcf7f'; g.fill(); g.lineWidth = 10; g.stroke();
  [[120, 590, 120, 88, '#f3e2b8', '#b5533a'], [404, 588, 110, 80, '#e9d3c0', '#b5533a'], [240, 606, 150, 118, '#f6f1de', '#8a5a3a']].forEach(([x, yb, w, h, c, rc]) => {
    g.fillStyle = c; g.fillRect(x, yb - h, w, h); g.lineWidth = 9; g.strokeRect(x, yb - h, w, h);
    poly(g, [[x - 16, yb - h], [x + w / 2, yb - h - 0.5 * w], [x + w + 16, yb - h]]); g.fillStyle = rc; g.fill(); g.stroke();
    g.fillStyle = '#6b4f38'; g.fillRect(x + w / 2 - 14, yb - 0.52 * h, 28, 0.52 * h); g.lineWidth = 6; g.strokeRect(x + w / 2 - 14, yb - 0.52 * h, 28, 0.52 * h); });
  const px = fitPx(g, name, 62, 380); g.font = FONT(px); const W = g.measureText(name).width / 2 + 30;
  g.fillStyle = '#fffdf6'; rr(g, 300 - W, 652, 300 + W, 652 + px * 1.5, 16); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); txt(g, name, 300, 652 + px * 0.8, px, '#5a2f1a');
};
/** shout bubble; right = tail on the right */
const teriakC = (s, col = '#c9302c', right = false) => (p) => {
  const g = p.g, X_ = (x) => (right ? 600 - x : x);
  g.beginPath(); g.ellipse(300, 450, 270, 160, 0, 0, Math.PI * 2); g.moveTo(X_(170), 570); g.lineTo(X_(130), 690); g.lineTo(X_(250), 600);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(300, 450, 262, 152, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  txt(g, s, 300, 458, fitPx(g, s, 104, 430), col);
};
/** tall signpost (foot on y = 975) with an arrow board */
const tiangC = (s) => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.fillStyle = '#6b4f38'; g.fillRect(286, 330, 28, 645); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(286, 330, 28, 645);
  poly(g, [[90, 180], [420, 180], [510, 260], [420, 340], [90, 340]]); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 14; g.stroke(); txt(g, s, 268, 266, fitPx(g, s, 96, 300), INK);
};

// ---------- shots ----------
const HIDE = ['m_solo', 'm_papan', 'm_potong', 'm_rangka', 'm_kursi', 'k_solo', 'k_p1', 'k_p2', 'k_p3', 'k_bagus', 'k_jelek', 'u_plang', 'a_plang', 's_karung',
  'r_sewa', 'r_plang', 'r_bangku', 'r_k1', 'r_k2', 'r_k3', 'r_meja', 'r_kursiMiring', 'r_gerobak', 'r_kursiJatuh', 'r_truk', 'u_balai', 'u_flag', 's_pasar',
  'u_mobil', 'r_mobil', 'r_smk', 's_pusk', 's_plus', 'j_kursi', 'p_flag'];
const SC = { adik1: 0.72, adik2: 0.66 };
const OPEN = { r_pintuL: { dr: [0, 1.75, 0] }, r_pintuR: { dr: [0, -1.75, 0] } };
const BALAI = (W) => { W.obj.u_fak = { v: false }; W.obj.u_ugm = { v: false }; };
const NOMIMBAR = (W) => { W.obj.p_mimbar = { v: false }; };
const U = 0.00225;                                              // metres per design unit at scale 1
const PL = (lines, bg, fg, bd) => plateC(lines.map(([t, px]) => ({ t, px })), bg, fg, bd);
const GOLD = ['#ffe9a8', '#7a1f1f', '#d63b34'], BLUE = ['#eef3fb', '#1f3a5f', '#2f4fa0'], CREAM = ['#f6f1de', '#5a2f1a', '#5a2f1a'], GREEN = ['#e9f3dc', '#2f6b3a', '#2f6b3a'], RED = ['#fffdf6', '#c9302c', '#c9302c'];
const conf = (X, f, f0, c, s) => { if (f >= f0) { const t = q(((f - f0) / 90) % 1, 2); X('conf' + t, (p) => TT.fxConfetti(p, t), c, s); } };
// 1: the car drives in along the cross path
const carX = (f) => lerp(-10.5, 0.2, M.easeOut(ramp(f, 58, 104)));
const SMKHIT = [188, 201, 214, 227, 240, 253];
// 4: the map and the places that shout his name [frame, lon, lat, tail on the right]
const MAPC = [0.1, 2.4, 0.9], MAPS = 1.0;
const mapPt = (lon, lat, dz = 0.03) => [MAPC[0] + (MAPX(lon) - 300) * U * MAPS, MAPC[1] + (500 - MAPY(lat)) * U * MAPS, MAPC[2] + dz];
const SHOUT = [[364, 99.5, 2.6, 0], [378, 114.5, 0.3, 0], [392, 121.0, -2.2, 1], [406, 137.5, -4.2, 1], [420, 106.9, -6.2, 0]];
// 5: winners' podium card
const JK = [0.1, 0, 2.0], JS = 1.6;
const blockAt = (k) => [JK[0] + (JUARA[k][0] - 300) * U * JS, JUARA[k][1] * U * JS];
// 14-16: the vote chart and the pair in front of it
const CH = [0.1, 2.72, 1.2], CS = 1.5;
const R1 = [{ v: 42.60, col: '#d63b34', lab: ['JOKOWI', '& AHOK'] }, { v: 34.05, col: '#3f7fc4', lab: ['FAUZI', 'BOWO'] }, { v: 23.35, col: '#9aa1ac', lab: ['4 PASANG', 'LAIN'] }];
const R2 = [{ v: 53.82, col: '#d63b34', lab: ['JOKOWI', '& AHOK'] }, { v: 46.18, col: '#3f7fc4', lab: ['FAUZI', 'BOWO'] }];
const barTop = (n, i, v) => [CH[0] + ((n === 3 ? [122, 300, 478] : [165, 435])[i] - 300) * U * CS, CH[1] + (500 - (668 - v * 4.6)) * U * CS];
const pair = (A, e1, e2, o1 = {}, o2 = {}, j = 0) => { A('cagub', [-0.42, j, 2.1], { expr: e1, ...o1 }); A('ahokKotak', [0.62, j, 2.1], { expr: e2, ...o2 }); };
const gangZ = (f) => lerp(-8.5, -0.6, ramp(f, 1901, 1972));

const DEF = {
  // "Awal tahun 2012, Pak Jokowi memakai mobil Esemka sebagai mobil dinasnya."
  esemka: { sets: ['kampus', 'far'], show: ['u_balai', 'u_flag', 'u_mobil'], ext: 22,
    cam: [{ f: 0, pos: [-0.5, 1.5, 11.8], look: [-0.55, 1.17, 7.5], fov: 32 }, { f: 56, pos: [-0.5, 1.5, 11.5], look: [-0.55, 1.18, 7.5], fov: 32 },
      { f: 100, pos: [0.3, 1.75, 15.4], look: [0.2, 1.75, 2.4], fov: 41 }, { f: 173, pos: [0.3, 1.75, 15.3], look: [0.2, 1.76, 2.4], fov: 41 }],
    world: (f, W) => { BALAI(W); W.obj.u_mobil = { p: [carX(f), 0, 2.4], r: [0, 0, -0.035 * bump(f, 100, 12)] }; },
    act: (f, A) => A('walikota', [-0.75, 0, 7.5], { expr: f < 62 ? 'smile' : f < 108 ? 'ooh' : 'grin', L: f < 56 ? 'hip' : 'hang', R: f >= 112 ? 'show' : f >= 8 && f < 50 ? 'pointUp' : 'hang', look: f >= 62 && f < 108 ? -0.7 : f >= 112 ? 0.5 : 0 }),
    fx: (f, X) => {
      if (f < 96) X('cal2012', (p) => TT.fxCalendar(p, 2012), [-0.28, 1.88, 7.7], 0.44 * pop(f, 5, 10) * (1 + 0.1 * bump(f, 22, 8)) * (1 - sm(f, 84, 96)));
      puff(X, f, 100, [-1.7, 0.45, 3.5], 1.3, 14);
      if (f >= 98) X('pESEMKA', PL([['MOBIL', 64], ['ESEMKA', 118]], ...GOLD), [0.2, 3.1, 2.8], 1.9 * pop(f, 98, 9));
      if (f >= 132) X('sDINAS', signC('MOBIL DINAS', ...BLUE), [0.2, 2.2, 3.0], 1.45 * pop(f, 132, 9));
      spark(X, f, 106, [1.7, 3.9, 2.9], 0.5, 18); spark(X, f, 112, [-1.3, 3.6, 2.9], 0.4, 18);
    },
  },
  // "Mobil ini dirakit oleh anak-anak SMK."
  smk: { sets: ['rakabu', 'far'], show: ['r_smk', 'r_mobil'], ext: 16,
    cam: [{ f: 174, pos: [0.3, 1.7, 13.4], look: [0.15, 1.7, 2.0], fov: 38 }, { f: 264, pos: [0.3, 1.7, 12.9], look: [0.15, 1.72, 2.0], fov: 38 }],
    world: (f, W) => { Object.assign(W.obj, OPEN); W.obj.r_mobil = { p: [-0.45, 0, 1.0] }; W.obj.r_smk = { s: 1 + 0.08 * bump(f, 236, 12) }; },
    act: (f, A) => { const yay = f >= 226;
      A('smk1', [-1.05, 0, 3.4], { expr: 'firm', R: 'hammer', propR: 'wrench', strike: q(strikeK(f, SMKHIT), 2), look: 0.5 });
      A('smk2', [1.1, 0, 1.35], { expr: yay ? 'grin' : 'smile', L: 'up', propL: 'wrench', look: -0.3 });
      A('smk3', [1.38, yay ? 0.04 * Math.abs(osc(f, 10)) : 0, 3.6], { expr: yay ? 'laugh' : 'grin', L: yay ? 'up' : 'thumb', R: yay ? 'up' : 'hang', look: -0.5 });
    },
    fx: (f, X) => { SMKHIT.forEach((t) => spark(X, f, t, [-0.65, 0.95, 3.45], 0.3, 10)); [[238, [-1.3, 4.5]], [244, [1.5, 4.4]], [250, [0.1, 4.8]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, -2.6], 0.6, 16)); },
  },
  // "Beritanya langsung ramai di mana-mana."
  berita: { sets: ['kampus', 'far'], show: ['u_balai', 'u_flag', 'u_mobil'], ext: 16,
    cam: [{ f: 265, pos: [0.05, 1.45, 11.6], look: [0, 1.32, 4.4], fov: 35 }, { f: 342, pos: [0.05, 1.45, 11.4], look: [0, 1.33, 4.4], fov: 35 }],
    world: (f, W) => { BALAI(W); W.obj.u_mobil = { p: [0.9, 0, 2.2] }; },
    act: (f, A) => {
      A('walikota', [0, 0, 4.4], { expr: Math.floor(f / 10) % 2 ? 'grin' : 'smile', R: f >= 300 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), L: 'hip' });
      A('wartawan1', [-0.64, 0, 5.2], { facing: 1, expr: 'ooh', R: 'point', propR: 'mic', look: 0.7 });
      A('wartawan2', [0.66, 0, 5.3], { facing: -1, expr: 'smile', L: 'holdUp', propL: 'camera', look: -0.7 });
    },
    fx: (f, X) => {
      for (let f0 = 270; f0 < 338; f0 += 13) burst(X, f, f0, [0.5, 1.32, 5.4], 0.42, '#ffffff', 5);
      if (f >= 296) X('koranA', koranC('MOBIL ESEMKA', 'JADI MOBIL DINAS'), [0, 2.62, 4.9], 0.9 * pop(f, 296, 9), { roll: -0.04 });
      if (f >= 312) X('koranB', koranC('ESEMKA!', 'DIRAKIT ANAK SMK'), [-0.72, 2.2, 4.8], 0.4 * pop(f, 312, 8), { roll: 0.2 });
      if (f >= 320) X('koranC', koranC('RAMAI!', 'MOBIL WALI KOTA SOLO'), [0.74, 2.15, 4.8], 0.4 * pop(f, 320, 8), { roll: -0.22 });
    },
  },
  // "Nama Pak Jokowi makin dikenal di seluruh Indonesia."
  kenal: { sets: ['podium'], ext: 9,
    cam: [{ f: 343, pos: [0.2, 1.7, 5.5], look: [0.1, 1.78, 0.6], fov: 34 }, { f: 452, pos: [0.2, 1.7, 5.4], look: [0.1, 1.79, 0.6], fov: 34 }],
    act: (f, A) => A('walikota', [0.05, 0, 0], { expr: f < 364 ? 'smile' : f < 410 ? 'amazed' : 'grin', R: f >= 410 ? 'wave' : 'hang', wv: q(osc(f, 12), 1) }),
    fx: (f, X) => {
      X('peta', petaC('INDONESIA'), MAPC, MAPS * pop(f, 343, 9), { order: 4 });
      const s0 = mapPt(110.8, -7.57);
      for (let i = 0; i < 4; i++) { const f0 = 356 + i * 22; if (f >= f0 && f < f0 + 44) { const t = (f - f0) / 44; X('ring', ringC(), [s0[0], s0[1], s0[2] + 0.01], lerp(0.06, 0.62, t), { alpha: q(0.9 * (1 - t), 1) }); } }
      if (f >= 352) X('dotSolo', dotC(), [s0[0], s0[1], s0[2] + 0.02], 0.07 * pop(f, 352, 7));
      SHOUT.forEach(([f0, lon, lat, right]) => { if (f < f0) return; const c = mapPt(lon, lat);
        X('dotY', dotC('#f4c531'), c, 0.05 * pop(f, f0, 6));
        const s = 0.34 * pop(f, f0, 7) * (1 - sm(f, f0 + 34, f0 + 42));
        X('bJ' + right, teriakC('JOKOWI!', '#c9302c', !!right), [c[0] + (right ? -1 : 1) * 170 * U * s, c[1] + 190 * U * s, c[2] + 0.02], s); });
    },
  },
  // "Di tahun yang sama, beliau juga masuk tiga besar wali kota terbaik dunia."
  dunia: { sets: ['podium'], ext: 10,
    cam: [{ f: 453, pos: [0.35, 1.6, 7.4], look: [0.35, 1.45, 2.0], fov: 33 }, { f: 492, pos: [0.35, 1.6, 7.2], look: [0.35, 1.46, 2.0], fov: 33 }, { f: 524, pos: [0.2, 2.0, 8.8], look: [0.12, 2.15, 2.0], fov: 38.5 }, { f: 605, pos: [0.2, 2.0, 8.7], look: [0.12, 2.15, 2.0], fov: 38.5 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const k = pop(f, 497, 10), [x3, h3] = blockAt(3), [x1, h1] = blockAt(1), [x2, h2] = blockAt(2);
      A('walikota', [x3, h3 * k, 1.9], { expr: f < 497 ? 'smile' : f < 524 ? 'ooh' : 'grin', R: f >= 560 ? 'wave' : f >= 524 ? 'thumb' : 'hang', wv: q(osc(f, 12), 1), L: f < 497 ? 'hip' : 'hang' }, {}, f >= 522 ? { medal: 3 } : null);
      if (f >= 505) A('mayor1', [x1, h1, 1.9], { expr: 'grin', R: 'up', propR: 'trophy' }, { s: Math.max(0.02, pop(f, 505, 9)) }, { medal: 1 });
      if (f >= 511) A('mayor2', [x2, h2, 1.9], { expr: 'laugh', L: 'wave', wv: q(osc(f, 11), 1) }, { s: Math.max(0.02, pop(f, 511, 9)) }, { medal: 2 });
    },
    fx: (f, X) => { const [x3, h3] = blockAt(3);
      if (f < 512) X('cal2012', (p) => TT.fxCalendar(p, 2012), [-0.08, 2.2, 2.1], 0.46 * pop(f, 457, 10) * (1 + 0.1 * bump(f, 470, 8)) * (1 - sm(f, 500, 512)));
      const ps = JS * pop(f, 497, 10); if (f >= 497) X('juara', juaraC, [JK[0], 1.069 * ps, JK[2]], ps, { order: 4 });
      puff(X, f, 495, [0.1, 0.5, 2.2], 1.8, 14);
      if (f >= 524) X('s3B', signC('3 BESAR', ...GOLD), [x3 + 0.04, h3 + 2.08, 2.25], 0.55 * pop(f, 524, 8));
      if (f >= 546) X('pWKTD', PL([['WALI KOTA', 78], ['TERBAIK DUNIA', 78]], ...BLUE), [0.1, 3.36, 2.2], 0.92 * pop(f, 546, 9));
      if (f >= 550) { const r = q(((f - 550) / 80) % 1, 2); X('globe' + r, globeC(r), [0.1, 3.98, 2.1], 0.45 * pop(f, 550, 9)); }
      [[528, [1.25, 2.9]], [552, [-0.72, 3.75]], [560, [0.9, 3.9]], [572, [-0.6, 3.0]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, 2.3], 0.24, 18));
    },
  },
  // "Nah, waktu itu Jakarta sedang mencari gubernur baru."
  jakarta: { sets: ['jakarta'], show: ['j_kursi'], ext: 16,
    cam: [{ f: 606, pos: [0.5, 1.6, 9.0], look: [0.2, 17, -60], fov: 40 }, { f: 636, pos: [0.5, 1.6, 8.9], look: [0.2, 16.4, -60], fov: 39.6 },
      { f: 668, pos: [-0.9, 1.55, 8.6], look: [0.25, 1.6, -1.3], fov: 42 }, { f: 720, pos: [-0.85, 1.55, 8.2], look: [0.27, 1.62, -1.3], fov: 41.6 }],
    world: (f, W) => { W.obj.j_kursi = { p: [0.5, 0, -1.3], r: [0, -0.12, 0], s: pop(f, 668, 9) }; },
    fx: (f, X) => {
      if (f >= 644) X('sJKT', signC('JAKARTA', ...GOLD), [0.55, 3.55, -0.9], 1.6 * pop(f, 644, 9));
      puff(X, f, 666, [0.5, 0.6, -1.0], 1.6, 14);
      if (f >= 689) X('pDICARI', PL([['DICARI:', 60], ['GUBERNUR BARU', 80]], ...RED), [0.55, 2.4, -1.0], 1.5 * pop(f, 689, 9));
      if (f >= 700) X('q', (p) => TT.fxQ(p), [0.5, 1.2 + 0.03 * osc(f, 24), -0.95], 0.3 * pop(f, 700, 8));
    },
  },
  // "Dan Pak Jokowi diajak maju."
  diajak: { sets: ['jakarta'], show: ['j_kursi'], ext: 14,
    cam: [{ f: 721, pos: [0.02, 0.65, 6.6], look: [0.02, 1.3, 0.3], fov: 34 }, { f: 795, pos: [0.02, 0.65, 6.35], look: [0.02, 1.31, 0.3], fov: 34 }],
    world: (f, W) => { W.obj.j_kursi = { p: [0.02, 0, -1.6] }; },
    act: (f, A) => {
      const w = f < 745, s = w ? stp(f, 721, 14) : 0, go = f >= 774, w2 = go && f < 792, s2 = w2 ? stp(f, 774, 12) : 0;
      A('walikota', [lerp(lerp(-1.9, -0.64, sm(f, 721, 745)), -0.36, sm(f, 774, 792)), hop(s) + hop(s2), 0.3], { facing: w || w2 ? 1 : 0, step: s || s2, expr: f < 756 ? 'smile' : f < 772 ? 'ooh' : 'firm', L: f >= 756 && f < 772 ? 'chin' : 'hang', R: go ? 'pointUp' : 'hang', look: 0.6 });
      A('pembeliKota', [0.6, 0, 0.3], { expr: f >= 750 ? 'grin' : 'smile', L: f >= 750 && f < 790 ? 'show' : 'hang', R: f >= 776 ? 'thumb' : 'hang', look: -0.6 });
    },
    fx: (f, X) => {
      if (f >= 754 && f < 792) X('bAYO', teriakC('AYO MAJU!', '#c9302c', true), [0.26, 2.2, 0.6], 0.7 * pop(f, 754, 8) * (1 - sm(f, 784, 792)));
      if (f >= 756 && f < 772) X('q', (p) => TT.fxQ(p), [-0.6, 2.15, 0.5], 0.28 * pop(f, 756, 7));
      if (f >= 772) X('ex#ffd84a', (p) => TT.fxExclaim(p, '#ffd84a'), [-0.62, 2.2, 0.5], 0.3 * pop(f, 772, 7) * (1 - sm(f, 786, 794)));
    },
  },
  // "Beliau berpasangan dengan Pak Basuki, yang biasa dipanggil Ahok."
  ahok: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 796, pos: [0.05, 0.65, 5.9], look: [0.02, 1.3, 0], fov: 33 }, { f: 918, pos: [0.05, 0.65, 5.7], look: [0.02, 1.31, 0], fov: 33.3 }],
    act: (f, A) => {
      const sh = f >= 862 && f < 894, by = sh ? 0.012 * osc(f, 6) : 0, k = sm(f, 850, 860);
      A('gubKerja', [lerp(-0.6, -0.38, k), by, 0], { expr: sh ? 'laugh' : f >= 836 ? 'grin' : 'smile', R: sh ? 'shake' : f >= 806 && f < 834 ? 'show' : 'hang', L: f >= 896 ? 'thumb' : 'hang', look: f >= 806 ? 0.6 : 0 });
      if (f >= 833) A('ahok', [lerp(0.62, 0.42, k), by, 0], { expr: sh ? 'laugh' : 'grin', L: sh ? 'shake' : 'hang', R: f >= 896 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), look: f < 896 ? -0.6 : 0 }, { s: Math.max(0.02, pop(f, 833, 9)) });
    },
    fx: (f, X) => {
      puff(X, f, 830, [0.62, 0.9, 0.2], 1.5, 14);
      if (f >= 840 && f < 893) X('sBAS', signC('PAK BASUKI', ...BLUE), [0.4, 2.14, 0.3], 0.6 * pop(f, 840, 8));
      if (f >= 893) X('sAHOK', signC('AHOK', ...GOLD), [0.42, 2.17, 0.3], 0.7 * pop(f, 893, 8));
      heart(X, f, 874, [0.02, 1.9, 0.3], 0.2, 22, 0.35); spark(X, f, 896, [0.86, 2.48, 0.3], 0.2);
    },
  },
  // "Ciri khas mereka gampang banget dikenali. Kemeja kotak-kotak."
  kotak: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 919, pos: [0.04, 0.65, 5.7], look: [0.02, 1.3, 0], fov: 33 }, { f: 1000, pos: [0.04, 0.65, 5.55], look: [0.02, 1.3, 0], fov: 33.3 }, { f: 1022, pos: [0.03, 0.8, 5.3], look: [0.02, 1.3, 0], fov: 33.5 }, { f: 1058, pos: [0.03, 0.8, 5.2], look: [0.02, 1.3, 0], fov: 33.8 }],
    act: (f, A) => { const pl = f >= 1012, j = pl ? 0.04 * bump(f, 1012, 10) : 0;
      A(pl ? 'cagub' : 'gubKerja', [-0.38, j, 0], { expr: pl ? 'grin' : f >= 944 ? 'think' : 'smile', L: pl ? 'hip' : 'hang', R: pl ? (f >= 1024 ? 'thumb' : 'hip') : f >= 944 ? 'chin' : 'hang', look: pl ? 0 : 0.4 });
      A(pl ? 'ahokKotak' : 'ahok', [0.42, j, 0], { expr: pl ? 'laugh' : 'smile', L: pl ? (f >= 1024 ? 'thumb' : 'hip') : 'hang', R: pl ? 'hip' : 'hang', look: pl ? 0 : -0.4 });
    },
    fx: (f, X) => {
      if (f >= 940 && f < 1010) X('q', (p) => TT.fxQ(p), [0.02, 2.2 + 0.03 * osc(f, 24), 0.2], 0.34 * pop(f, 940, 8) * (1 - sm(f, 1002, 1010)));
      puff(X, f, 1006, [-0.38, 1.0, 0.25], 1.5, 12); puff(X, f, 1008, [0.42, 1.0, 0.25], 1.5, 12); burst(X, f, 1012, [0.02, 1.1, 0.3], 0.8, '#fff3b0', 7);
      if (f >= 1018) X('pKOTAK', PL([['KEMEJA', 70], ['KOTAK-KOTAK', 84]], ...GOLD), [0.02, 2.2, 0.4], 0.8 * pop(f, 1018, 9));
      [[1022, [-0.7, 2.0]], [1030, [0.72, 1.95]], [1040, [0, 2.5]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, 0.4], 0.2));
    },
  },
  // "Tapi lawannya berat."
  lawan: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1059, pos: [0.5, 0.7, 5.6], look: [0.02, 1.3, 0], fov: 33 }, { f: 1111, pos: [0.44, 0.7, 5.45], look: [0.02, 1.31, 0], fov: 33 }],
    light: (f, L) => Object.assign(L, mixL(LIGHTS.siang, LIGHTS.mendung, sm(f, 1062, 1092))),
    tint: (f) => hexMix(TINT.siang, TINT.mendung, sm(f, 1062, 1092)),
    act: (f, A) => { const wr = f >= 1070;
      A('cagub', [-0.38, 0, 0], { expr: wr ? 'worry' : 'smile', R: wr ? 'temple' : 'hang', sweat: f >= 1080 ? 1 : 0, look: 0.6 });
      A('ahokKotak', [0.42, 0, 0], { expr: wr ? 'nervous' : 'smile', look: 0.7 });
    },
    fx: (f, X) => { if (f >= 1074) X('vs', vsC, [0.02, 2.3, 0.3], 0.55 * pop(f, 1074, 8) * (1 + 0.06 * bump(f, 1090, 8))); },
  },
  // "Gubernur yang sedang menjabat, Pak Fauzi Bowo."
  petahana: { sets: ['podium'], ext: 9,
    cam: [{ f: 1112, pos: [0.25, 1.35, 5.2], look: [0.06, 1.38, 0], fov: 32 }, { f: 1202, pos: [0.22, 1.35, 5.05], look: [0.06, 1.39, 0], fov: 32.3 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => A('foke', [0, 0, 0], { expr: f < 1168 ? 'firm' : 'smile', L: 'cross', R: 'cross', headTilt: q(f >= 1168 && f < 1186 ? 3 * bump(f, 1168, 18) : 0, 0) }),
    fx: (f, X) => {
      if (f >= 1120) X('pPETAHANA', PL([['GUBERNUR DKI', 76], ['SEDANG MENJABAT', 60]], ...BLUE), [0.06, 2.46, 0.1], 0.84 * pop(f, 1120, 9));
      if (f >= 1168) X('sFOKE', signC('PAK FAUZI BOWO', ...GOLD), [0.06, 2.04, 0.12], 0.9 * pop(f, 1168, 9));
    },
  },
  // "Banyak yang ragu."
  ragu: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1203, pos: [0.03, 0.65, 6.3], look: [0.02, 1.3, 0.1], fov: 33 }, { f: 1248, pos: [0.03, 0.65, 6.15], look: [0.02, 1.31, 0.1], fov: 33 }],
    act: (f, A) => {
      A('warga1', [-0.58, 0, 0.1], { expr: 'think', R: 'chin', headTilt: 4, look: 0.3 });
      A('warga2', [0.02, 0, 0.45], { expr: 'worry', L: 'cheek', look: -0.2 });
      A('warga3', [0.62, 0, 0], { expr: 'stern', L: 'cross', R: 'cross', look: -0.3 });
    },
    fx: (f, X) => [[1209, -0.56, 2.05], [1217, 0.04, 2.2], [1225, 0.64, 2.0]].forEach(([f0, x, y]) => { if (f >= f0) X('q#y', (p) => TT.fxQ(p, '?', '#ffd84a'), [x, y + 0.03 * osc(f, 22, x * 30), 0.5], 0.3 * pop(f, f0, 7)); }),
  },
  // "Masa wali kota dari kota kecil bisa menang di ibu kota?"
  masa: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1249, pos: [0.2, 1.05, 7.2], look: [0.1, 2.85, -8], fov: 42 }, { f: 1356, pos: [0.2, 1.05, 7.05], look: [0.1, 2.85, -8], fov: 42 }],
    act: (f, A) => A('cagub', [0.5, 0, 1.4], { expr: f < 1284 ? 'smile' : f < 1338 ? 'nervous' : 'firm', L: f >= 1284 && f < 1310 ? 'show' : 'hang', R: f >= 1338 ? 'pointUp' : 'hang', sweat: f >= 1312 && f < 1338 ? 1 : 0, look: f >= 1284 && f < 1310 ? -0.6 : 0, headTilt: q(f >= 1312 ? -4 : 0, 0) }),
    fx: (f, X) => {
      if (f >= 1262) X('sWK', signC('WALI KOTA', ...CREAM), [0.5, 1.96, 1.6], 0.62 * pop(f, 1262, 8));
      if (f >= 1284) X('kota', kotaC('KOTA KECIL'), [-0.5, 1.5, 1.6], 0.62 * pop(f, 1284, 9));
      if (f >= 1326) X('pIBU', PL([['IBU KOTA', 78], ['JAKARTA', 112]], ...GOLD), [0.1, 3.5, 1.2], 0.9 * pop(f, 1326, 9));
      if (f >= 1312) X('q', (p) => TT.fxQ(p), [-0.12, 2.6 + 0.04 * osc(f, 24), 1.5], 0.5 * pop(f, 1312, 8));
    },
  },
  // "Putaran pertama, Pak Jokowi unggul."
  putaran1: { sets: ['podium'], ext: 10,
    cam: [{ f: 1357, pos: [-0.5, 1.9, 8.6], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1434, pos: [-0.45, 1.9, 8.45], look: [0.1, 1.68, 1.5], fov: 35 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const win = f >= 1412; pair(A, win ? 'laugh' : 'ooh', win ? 'grin' : 'ooh', { L: win ? 'up' : 'hang', R: win ? 'up' : 'hang' }, { R: win ? 'thumb' : 'hang' }, win ? 0.05 * Math.abs(osc(f, 10)) : 0); },
    fx: (f, X) => { const t = q(M.easeOut(ramp(f, 1370, 1410)), 2), [bx, by] = barTop(3, 0, 42.6);
      X('ch1_' + t, chartC({ title: 'PUTARAN 1', bars: R1, t }), CH, CS * pop(f, 1357, 9), { order: 4 });
      burst(X, f, 1411, [bx, by, CH[2] + 0.15], 0.6, '#fff3b0', 7);
      if (f >= 1412) X('sUNGGUL', signC('UNGGUL!', ...GOLD), [bx + 0.1, by + 0.32, CH[2] + 0.2], 0.6 * pop(f, 1412, 8));
    },
  },
  // "Tapi belum cukup, jadi harus lanjut ke putaran kedua."
  belum: { sets: ['podium'], ext: 10,
    cam: [{ f: 1435, pos: [0.6, 1.9, 8.5], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1546, pos: [0.5, 1.9, 8.35], look: [0.1, 1.68, 1.5], fov: 35.3 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const go = f >= 1478; pair(A, f < 1456 ? 'ooh' : go ? 'firm' : 'worry', f < 1456 ? 'smile' : go ? 'firm' : 'nervous', { R: go ? 'pointUp' : 'hang', L: f >= 1456 && !go ? 'temple' : 'hang' }, { L: f >= 1514 ? 'thumb' : 'hang' }); },
    fx: (f, X) => { const two = f >= 1508, ln = q(sm(f, 1443, 1462), 2), [bx, by] = barTop(3, 0, 42.6);
      if (!two) X('ch1b_' + ln, chartC({ title: 'PUTARAN 1', bars: R1, t: 1, line: ln }), CH, CS, { order: 4 });
      else X('ch2_0', chartC({ title: 'PUTARAN 2', bars: R2, t: 0, line: 1 }), CH, CS * (0.9 + 0.1 * pop(f, 1508, 8)) * (1 + 0.04 * bump(f, 1516, 10)), { order: 4 });
      if (f >= 1456 && !two) X('cross', (p) => TT.fxCross(p), [bx, by + 0.42, CH[2] + 0.2], 0.2 * pop(f, 1456, 8));
      if (f >= 1480 && f < 1508) X('bLANJUT', bubbleC('LANJUT!', '#2f6fb0'), [0.1, 1.62, 2.5], 0.44 * pop(f, 1480, 8) * (1 - sm(f, 1500, 1508)));
      puff(X, f, 1504, [CH[0], CH[1] - 0.2, CH[2] + 0.3], 2.2, 10);
    },
  },
  // "Dan di putaran kedua, beliau menang lagi."
  menang: { sets: ['podium'], ext: 10,
    cam: [{ f: 1547, pos: [0.3, 1.9, 8.5], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1590, pos: [0.3, 1.9, 8.35], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1604, pos: [0.28, 1.9, 9.3], look: [0.1, 1.8, 1.5], fov: 35.4 }, { f: 1632, pos: [0.26, 1.9, 9.15], look: [0.1, 1.8, 1.5], fov: 35.4 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const win = f >= 1598, o = { L: win ? 'up' : 'hang', R: win ? 'up' : 'hang' }; pair(A, win ? 'laugh' : 'ooh', win ? 'laugh' : 'ooh', o, o, win ? 0.07 * Math.abs(osc(f, 9)) : 0); },
    fx: (f, X) => { const t = q(M.easeOut(ramp(f, 1558, 1596)), 2), win = f >= 1598, [bx, by] = barTop(2, 0, 53.82);
      X('ch2_' + t + (win ? 'w' : ''), chartC({ title: 'PUTARAN 2', bars: R2, t, line: 1, win: win ? 1 : 0 }), CH, CS * (1 + 0.05 * bump(f, 1597, 8)), { order: 4 });
      burst(X, f, 1597, [bx, by, CH[2] + 0.2], 0.8, '#fff3b0', 7);
      if (win) X('sMENANG', signC('MENANG!', '#e9f3dc', '#2f7a43', '#2f7a43'), [0.1, 3.6, 1.45], 1.05 * pop(f, 1598, 8));
      conf(X, f, 1598, [0.1, 2.4, 2.6], 1.7);
    },
  },
  // "Tanggal lima belas Oktober 2012, Pak Jokowi resmi jadi Gubernur DKI Jakarta."
  lantik: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1633, pos: [-0.5, 0.7, 5.0], look: [-0.5, 1.33, 0.2], fov: 32 }, { f: 1700, pos: [-0.5, 0.7, 4.9], look: [-0.5, 1.33, 0.2], fov: 32.3 }, { f: 1736, pos: [0.1, 0.65, 6.4], look: [0.08, 1.3, 0.2], fov: 34 }, { f: 1817, pos: [0.1, 0.65, 6.25], look: [0.08, 1.31, 0.2], fov: 34.5 }],
    act: (f, A) => { const ok = f >= 1754;
      A('gubernur', [-0.38, 0, 0.2], { expr: ok ? 'grin' : 'firm', R: ok ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) });
      A('ahokWagub', [0.6, 0, -0.25], { expr: ok ? 'grin' : 'smile', L: f >= 1770 ? 'thumb' : 'hang', look: -0.3 });
    },
    fx: (f, X) => {
      if (f < 1720) X('cal15', (p) => TT.fxCalendar(p, 15, 'OKT 2012'), [-0.8, 2.16, 0.4], 0.5 * pop(f, 1639, 10) * (1 + 0.1 * bump(f, 1656, 8)) * (1 - sm(f, 1706, 1720)));
      burst(X, f, 1753, [0.08, 2.45, 0.5], 0.8, '#fff3b0', 7);
      if (f >= 1754) X('pGUB', PL([['GUBERNUR', 84], ['DKI JAKARTA', 84]], ...GOLD), [0.08, 2.45, 0.6], 0.9 * pop(f, 1754, 9));
      conf(X, f, 1756, [0.08, 2.2, 1.2], 1.6);
    },
  },
  // "Di Jakarta, kebiasaannya enggak berubah."
  kebiasaan: { sets: ['jakarta'], ext: 16,
    cam: [{ f: 1818, pos: [0.05, 0.65, 6.8], look: [0.03, 1.3, 0.2], fov: 35 }, { f: 1900, pos: [0.05, 0.65, 6.65], look: [0.03, 1.31, 0.2], fov: 35.3 }],
    act: (f, A) => { const w = f < 1872, s = w ? stp(f, 1818, 15) : 0;
      A('gubKerja', [0.02, hop(s), lerp(-6.5, 0.2, ramp(f, 1818, 1872))], { step: s, expr: 'grin', R: 'wave', wv: q(osc(f, 12), 1), L: w ? 'hang' : 'hip' });
      A('warga1', [-0.62, 0, 0.7], { expr: 'grin', R: f >= 1850 ? 'wave' : 'hang', wv: q(osc(f, 11, 3), 1), look: 0.5 });
      A('mhs1', [0.64, 0, 0.8], { expr: 'laugh', L: f >= 1856 ? 'up' : 'hang', look: -0.5 });
    },
    fx: (f, X) => {
      if (f >= 1858) X('sTETAP', signC('TETAP SAMA', ...GREEN), [-0.04, 2.25, 0.6], 0.8 * pop(f, 1858, 9));
      if (f >= 1876) X('check', (p) => TT.fxCheck(p), [0.62, 2.26, 0.65], 0.24 * pop(f, 1876, 8));
      heart(X, f, 1880, [-0.6, 1.95, 0.9], 0.2, 20, 0.35);
    },
  },
  // "Beliau tetap blusukan, masuk ke gang-gang sempit"
  gang: { sets: ['gang'], ext: 16,
    cam: [{ f: 1901, pos: [0.12, 1.6, 4.9], look: [0.05, 1.3, -4], fov: 37 }, { f: 1985, pos: [0.12, 1.6, 5.5], look: [0.05, 1.3, -4], fov: 37.5 }],
    light: (f, L) => { L.az = 97; L.el = 52; },
    act: (f, A) => { const w = f < 1972, s = w ? stp(f, 1901, 15) : 0;
      A('gubKerja', [0.05, hop(s), gangZ(f)], { step: s, expr: 'grin', R: 'wave', wv: q(osc(f, 12), 1), look: Math.floor(f / 28) % 2 ? 0.5 : -0.5 });
      A('tukang2', [-0.92, 0, -3.4], { expr: 'grin', R: 'wave', wv: q(osc(f, 12, 3), 1), look: 0.5 });
      A('warga3', [0.95, 0, -5.4], { expr: 'smile', L: 'thumb', look: -0.5 });
      A('warga2', [0.76, 0, -1.2], { expr: 'laugh', L: 'up', look: -0.5 });
      A('adik1', [-0.8, 0.1 * Math.abs(osc(f, 9)), -1.6], { expr: 'laugh', L: 'up', R: 'up' });
    },
    fx: (f, X) => { if (f >= 1925) X('sBLUS', signC('BLUSUKAN', ...GOLD), [0.05, 2.6, -0.2], 0.95 * pop(f, 1925, 9)); heart(X, f, 1950, [-0.9, 1.9, -3.2], 0.22, 24, 0.4); heart(X, f, 1966, [0.76, 1.9, -1.0], 0.22, 18, 0.4); },
  },
  // "dan pasar."
  pasar: { sets: ['gang'], ext: 16,
    cam: [{ f: 1986, pos: [0.1, 1.6, 23.8], look: [0.05, 1.5, 17], fov: 38 }, { f: 2020, pos: [0.1, 1.6, 23.5], look: [0.05, 1.5, 17], fov: 38 }],
    light: (f, L) => { L.az = 97; L.el = 52; },
    act: (f, A) => { const s = stp(f, 1986, 15);
      A('gubKerja', [0.05, hop(s), lerp(15.2, 17.2, ramp(f, 1986, 2020))], { step: s, expr: 'grin', R: 'wave', wv: q(osc(f, 12), 1), look: -0.5 });
      A('penjual', [-0.76, 0, 17.0], { expr: 'grin', R: 'show', look: 0.5 });
      A('ibuPasar', [0.74, 0, 17.6], { expr: 'laugh', L: 'wave', wv: q(osc(f, 11), 1), look: -0.5 });
      A('tukang3', [0.98, 0, 14.6], { expr: 'smile', L: 'thumb', look: -0.4 });
    },
    fx: (f, X) => { [[-1.3, 15.6], [-1.35, 13.1], [1.3, 16.2], [1.35, 13.6]].forEach(([x, z], i) => X('stall' + i, stallC(['#d63b34', '#2f6fb0', '#3f9a5a', '#e9a13b'][i], i), [x, 1.069, z], 1.0, { order: 0 })); },
  },
  // "Beliau juga meluncurkan Kartu Jakarta Sehat dan Kartu Jakarta Pintar,"
  kartu: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2021, pos: [0.03, 0.65, 5.9], look: [0.02, 1.3, 0], fov: 33 }, { f: 2152, pos: [0.03, 0.65, 5.75], look: [0.02, 1.31, 0], fov: 33.5 }],
    act: (f, A) => A('gubKerja', [0.02, 0, 0], { expr: f < 2062 ? 'smile' : 'grin', L: f >= 2062 ? 'up' : 'hang', R: f >= 2110 ? 'up' : f >= 2030 && f < 2058 ? 'pointUp' : 'hang' }),
    fx: (f, X) => {
      if (f >= 2062) X('kjs', kartuC('sehat'), [-0.39, 2.2, 0.3], 0.6 * pop(f, 2062, 9) * (1 + 0.08 * bump(f, 2089, 9)), { roll: 0.06 });
      if (f >= 2110) X('kjp', kartuC('pintar'), [0.43, 2.2, 0.3], 0.6 * pop(f, 2110, 9) * (1 + 0.08 * bump(f, 2136, 9)), { roll: -0.06 });
      spark(X, f, 2066, [-0.7, 2.5, 0.35], 0.2); spark(X, f, 2114, [0.74, 2.5, 0.35], 0.2);
    },
  },
  // "supaya warga lebih mudah berobat"
  berobat: { sets: ['klinik', 'far'], ext: 14,
    cam: [{ f: 2153, pos: [0.1, 1.5, 5.6], look: [0.05, 1.2, -0.8], fov: 34 }, { f: 2213, pos: [0.1, 1.5, 5.4], look: [0.05, 1.21, -0.8], fov: 34 }],
    act: (f, A) => { const w = f < 2186, s = w ? stp(f, 2153, 14) : 0, k = sm(f, 2153, 2186);
      A('ibuKjs', [lerp(-1.7, -0.5, k), hop(s), -0.8], { facing: w ? 1 : 0, step: s, expr: f >= 2190 ? 'grin' : 'smile', R: 'holdUp', propR: 'card', px: { col: '#3fae5a' }, look: 0.5 });
      A('adik2', [lerp(-1.15, 0.02, k), hop(s), -0.6], { facing: w ? 1 : 0, step: s, expr: 'smile', look: 0.5 });
      A('dokter', [0.66, 0, -0.9], { expr: f >= 2190 ? 'grin' : 'smile', L: f >= 2190 ? 'show' : 'hang', R: f >= 2196 ? 'thumb' : 'hang', look: -0.5 });
    },
    fx: (f, X) => { if (f >= 2160) X('kjsS', kartuC('sehat'), [-0.42, 2.05, -0.5], 0.4 * pop(f, 2160, 8)); if (f >= 2203) X('check', (p) => TT.fxCheck(p), [0.12, 2.07, -0.45], 0.18 * pop(f, 2203, 8)); heart(X, f, 2194, [0.05, 1.3, -0.4], 0.2, 16, 0.3); },
  },
  // "dan sekolah."
  sekolah: { sets: ['sekolah', 'far'], ext: 14,
    cam: [{ f: 2214, pos: [0.1, 1.3, 3.0], look: [0.05, 1.2, -3.4], fov: 34 }, { f: 2248, pos: [0.1, 1.3, 2.8], look: [0.05, 1.21, -3.4], fov: 33.8 }],
    world: (f, W) => { W.obj.s_sd = { dp: [0, -1.05, 0], s: 0.6 * (1 + 0.08 * bump(f, 2222, 10)) }; },
    act: (f, A) => { A('anakSD', [-0.45, 0.06 * Math.abs(osc(f, 10)), -3.4], { expr: 'laugh', L: 'up', R: 'up' }); A('anakSD2', [0.5, 0.06 * Math.abs(osc(f, 10, 5)), -3.2], { expr: 'grin', R: 'holdUp', propR: 'card', px: { col: '#3f7fc4' }, L: 'up' }); },
    fx: (f, X) => { if (f >= 2216) X('kjpS', kartuC('pintar'), [-0.05, 1.78, -3.0], 0.4 * pop(f, 2216, 8)); if (f >= 2226) X('check', (p) => TT.fxCheck(p), [0.5, 1.8, -2.95], 0.18 * pop(f, 2226, 8)); },
  },
  // "Dari tukang kayu,"
  r_kayu: { sets: ['mebel'], show: ['m_papan', 'm_potong'], ext: 10,
    cam: [{ f: 2249, pos: [1.2, 1.5, 2.9], look: [0, 1.1, -1.4], fov: 30 }, { f: 2288, pos: [0.95, 1.46, 2.4], look: [0, 1.12, -1.4], fov: 29 }],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.48, -1.5]), cinf: 7 }),
    act: (f, A) => A('tukang', [0, 0, -1.5], { expr: 'firm', R: 'saw', propR: 'saw', L: 'hold', sawT: q(osc(f, 7), 1), tilt: q(1.5 * osc(f, 7), 0) }),
    fx: (f, X) => { const t = q(((f - 2249) % 7) / 7, 1); X('sd' + t, (p) => TT.fxSawdust(p, t), [0.12, 0.96, -1.3], 0.3); },
  },
  // "jadi wali kota,"
  r_wali: { sets: ['podium'], ext: 9,
    cam: [{ f: 2289, pos: [0.2, 1.55, 3.6], look: [0.1, 1.6, 0], fov: 30 }, { f: 2325, pos: [0.2, 1.55, 3.4], look: [0.1, 1.62, 0], fov: 29.7 }],
    act: (f, A) => A('walikota', [0, 0, 0], { expr: 'grin', R: 'wave', wv: q(osc(f, 14) * 1.5, 1), L: 'belly' }),
    fx: (f, X) => { [[2292, -0.3], [2300, 0.32], [2308, -0.14], [2316, 0.26]].forEach(([f0, x]) => heart(X, f, f0, [x, 1.95, 0.9], 0.16, 24, 0.45)); },
  },
  // "sekarang jadi gubernur ibu kota."
  r_gub: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2326, pos: [0.05, 0.7, 3.9], look: [0.02, 1.38, 0], fov: 30 }, { f: 2338, pos: [0.05, 0.7, 3.82], look: [0.02, 1.38, 0], fov: 30 }, { f: 2360, pos: [0.05, 0.65, 5.7], look: [0.02, 1.3, 0], fov: 34 }, { f: 2403, pos: [0.05, 0.65, 5.55], look: [0.02, 1.31, 0], fov: 34.3 }],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.45, 0]), cinf: lerp(7, 0, sm(f, 2338, 2358)) }),
    act: (f, A) => A('gubernur', [0.02, 0, 0], { expr: f < 2351 ? 'smile' : 'grin', R: f >= 2356 ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) }),
    fx: (f, X) => { if (f >= 2351) X('pGUBIK', PL([['GUBERNUR', 86], ['IBU KOTA', 86]], ...GOLD), [0.02, 2.42, 0.4], 0.86 * pop(f, 2351, 9));
      [[2354, [-0.75, 2.2]], [2360, [0.8, 2.45]], [2368, [0.5, 2.8]], [2378, [-0.6, 2.8]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, 0.4], 0.24, 18)); },
  },
  // "Tapi belum genap dua tahun, muncul kabar yang lebih besar lagi."
  kabar: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2404, pos: [0.05, 0.65, 5.9], look: [0.05, 1.3, 0], fov: 33 }, { f: 2460, pos: [0.05, 0.65, 5.75], look: [0.05, 1.3, 0], fov: 33 }, { f: 2478, pos: [0.08, 0.65, 6.3], look: [0.08, 1.36, 0], fov: 34 }, { f: 2538, pos: [0.08, 0.65, 6.15], look: [0.08, 1.37, 0], fov: 34.5 }],
    act: (f, A) => { const sh = f >= 2468; A('gubKerja', [-0.32, sh ? 0.05 * bump(f, 2468, 9) : 0, 0], { expr: sh ? (f < 2500 ? 'shock' : 'amazed') : 'smile', L: sh ? 'cheek' : 'hip', R: !sh && f >= 2412 && f < 2456 ? 'show' : 'hang', look: sh ? 0.5 : 0.3 }); },
    fx: (f, X) => {
      if (f < 2476) { const y = f < 2424 ? 2012 : f < 2440 ? 2013 : 2014; X('cal' + y, (p) => TT.fxCalendar(p, y), [0.42, 2.02, 0.3], 0.46 * pop(f, 2408, 9) * (1 + 0.1 * (bump(f, 2424, 7) + bump(f, 2440, 7))) * (1 - sm(f, 2464, 2476))); }
      burst(X, f, 2465, [0.1, 2.3, 0.5], 1.0, '#fff3b0', 7);
      if (f >= 2466) X('kabar', kabarC, [0.12, 2.3, 0.5], 0.84 * pop(f, 2466, 9) * (1 + 0.05 * bump(f, 2500, 9)));
      [[2474, -0.76, 1.95], [2484, 0.82, 1.9]].forEach(([f0, x, y]) => { if (f >= f0) X('q#y', (p) => TT.fxQ(p, '?', '#ffd84a'), [x, y + 0.03 * osc(f, 22, x * 30), 0.5], 0.26 * pop(f, f0, 7)); });
    },
  },
  // "Kira-kira, ke mana langkah Pak Jokowi selanjutnya?"
  kemana: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2539, pos: [0.1, 0.65, 6.4], look: [0.08, 1.3, 0], fov: 34 }, { f: 2633, pos: [0.1, 0.65, 5.95], look: [0.08, 1.3, 0], fov: 34.3 }],
    act: (f, A) => A('gubKerja', [-0.4, 0, 0], { expr: f < 2571 ? 'think' : f < 2596 ? 'ooh' : 'firm', L: f < 2590 ? 'chin' : 'hang', R: f >= 2596 ? 'point' : 'hang', look: 0.6, headTilt: q(f < 2590 ? 4 : 0, 0) }),
    fx: (f, X) => { const s = 1.1 * pop(f, 2545, 10); if (f >= 2545) X('tiang', tiangC('? ? ?'), [0.42, 1.069 * s, -0.1], s, { order: 4 });
      if (f >= 2575) X('q', (p) => TT.fxQ(p), [-0.36, 2.2 + 0.03 * osc(f, 26), 0.2], 0.36 * pop(f, 2575, 8)); },
  },
};
for (const s of SHOTS) if (!DEF[s.id]) throw new Error('no definition for shot ' + s.id);

export const lightFor = (S, f) => { const D = DEF[S.id], L = { ...LIGHTS[S.light], shadowExt: D.ext || 14 }; if (D.light) D.light(f, L); return L; };

// ---------- cameras ----------
// impact kicks (flip-shake, 7 frames) and white flashes for the time jumps
const KICKS = [{ f: 100, a: 0.03 }, { f: 296, a: 0.02 }, { f: 524, a: 0.025 }, { f: 644, a: 0.02 }, { f: 772, a: 0.02 }, { f: 833, a: 0.025 }, { f: 1012, a: 0.04 }, { f: 1074, a: 0.04 }, { f: 1168, a: 0.025 }, { f: 1326, a: 0.03 }, { f: 1412, a: 0.03 }, { f: 1456, a: 0.03 }, { f: 1508, a: 0.025 }, { f: 1597, a: 0.05 }, { f: 1754, a: 0.04 }, { f: 1925, a: 0.02 }, { f: 2062, a: 0.02 }, { f: 2110, a: 0.02 }, { f: 2351, a: 0.03 }, { f: 2466, a: 0.05 }, { f: 2575, a: 0.02 }];
const FLASH = [606, 1357, 1633, 2249, 2289, 2326];
export const camAt = (f) => {
  const S = shotAt(f), D = DEF[S.id];
  const c = typeof D.cam === 'function' ? { roll: 0, ...D.cam(f) } : camFromKeys(D.cam, f);
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  c.flash = 0; for (const f0 of FLASH) if (f >= f0 && f < f0 + 6) c.flash = (1 - (f - f0) / 6) * 0.85;
  return c;
};
export const dofAt = (f) => { const D = DEF[shotAt(f).id]; return D.dof ? D.dof(f, camAt(f)) : { focus: 10, cinf: 0 }; };

// ---------- world state ----------
export const worldAt = (f) => {
  const D = DEF[shotAt(f).id], W = { sets: D.sets, obj: {}, gusur: 0, rumahV: 0, rumahS: 1 };
  for (const k of HIDE) if (!(D.show || []).includes(k)) W.obj[k] = { v: false };
  if (D.world) D.world(f, W);
  return W;
};

// ---------- actors and effect cards ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), D = DEF[S.id], out = [], tint = D.tint ? D.tint(f) : TINT[S.light];
  const A = (who, pos, o = {}, extra = {}, O = null) => {
    const P0 = T.PEOPLE[who], seed = P0.seed ?? 3, oo = { blink: blinkAt(f, seed), headTilt: q(1.6 * Math.sin((f + seed * 5) * 0.045), 0) };
    for (const k in o) if (o[k] !== undefined && o[k] !== null) oo[k] = o[k];
    out.push({ key: who + (O ? JSON.stringify(O) : '') + JSON.stringify(oo), draw: (p) => T.personFront(p, O ? { ...P0, ...O } : who, oo), x: pos[0], y: pos[1] || 0, z: pos[2],
      s: SC[who] || 1, roll: 0.012 * Math.sin((f + seed * 9) * 0.07), tint, ...extra });
  };
  if (D.act) D.act(f, A, T);
  return out;
};
export const fxAt = (f, T) => {
  const D = DEF[shotAt(f).id], out = []; TT = T;
  const X = (key, draw0, c, s, extra = {}) => { const draw = (p) => { p.g.save(); try { draw0(p); } finally { p.g.restore(); } }; if (s > 0.004) out.push({ key, draw, x: c[0], y: c[1] - 1.069 * s, z: c[2], s, blob: false, shadow: false, order: 5, ...extra }); };
  if (D.fx) D.fx(f, X, T);
  return out;
};

