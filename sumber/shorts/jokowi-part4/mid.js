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

