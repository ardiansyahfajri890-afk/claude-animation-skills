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
const chartC = ({ title, bars, t = 1, line = 0, win = 0, num = 1 }) => (p) => {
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
    if (num && h > 62) { const s = (b.v * t).toFixed(2).replace('.', ',') + '%'; txt(g, s, x, Y0 - h + 34, fitPx(g, s, n === 3 ? 36 : 46, hw * 2 - 18), '#ffffff'); }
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
