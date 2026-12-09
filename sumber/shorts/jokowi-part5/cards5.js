// ---------- Part 5 cards ----------
/** horse, side view facing right (hooves on y = 975); ph 0-1 is one trot cycle */
const kudaC = (ph = 0, col = '#8a5a34', dark = '#3a2418') => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.lineCap = 'round';
  const far = hexMix(col, INK, 0.28), bob = 7 * Math.sin(Math.PI * 4 * ph);
  const limb = (pts, w, c) => { for (const [ww, cc] of [[w + 13, INK], [w, c]]) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = ww; g.strokeStyle = cc; g.stroke(); } };
  const leg = (x0, y0, pp, c) => { const a = Math.PI * 2 * pp, sw = Math.sin(a), up = Math.max(0, Math.cos(a)), hx = x0 + 52 * sw, hy = 962 - 64 * up, kx = (x0 + hx) / 2 + 26 * up + 8, ky = (y0 + hy) / 2 - 12 * up;
    limb([[x0, y0 + bob], [kx, ky], [hx, hy]], 25, c); limb([[hx - 3, hy], [hx + 15, hy + 3]], 19, '#2a2024'); };
  leg(392, 700, ph + 0.5, far); leg(206, 700, ph, far);
  limb([[150, 610 + bob], [104, 660 + bob], [96, 770 + bob + 16 * Math.sin(Math.PI * 2 * ph)]], 30, dark);
  g.save(); g.translate(0, bob);
  poly(g, [[392, 588], [462, 462], [520, 486], [462, 700]]); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(296, 650, 162, 84, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.stroke();
  g.beginPath(); g.ellipse(420, 640, 60, 70, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill();
  poly(g, [[474, 452], [468, 398], [498, 436]]); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.stroke();
  g.save(); g.translate(500, 478); g.rotate(0.62); g.beginPath(); g.ellipse(38, 0, 80, 41, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.stroke();
  g.beginPath(); g.ellipse(96, 4, 26, 30, 0, 0, Math.PI * 2); g.fillStyle = hexMix(col, '#ffffff', 0.25); g.fill(); g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(102, -6, 5, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(22, -12, 9, 0, Math.PI * 2); g.fill();
  g.lineWidth = 9; g.strokeStyle = '#c9302c'; g.beginPath(); g.moveTo(62, -40); g.lineTo(66, 40); g.stroke(); g.restore();
  limb([[466, 430], [428, 500], [396, 580]], 22, dark);
  rr(g, 238, 566, 352, 668, 12); g.fillStyle = '#c9302c'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); rr(g, 250, 578, 340, 656, 8); g.lineWidth = 6; g.strokeStyle = '#f4c531'; g.stroke();
  g.lineWidth = 8; g.strokeStyle = '#3a2a24'; g.beginPath(); g.moveTo(402, 600); g.lineTo(418, 700); g.stroke();
  g.restore();
  leg(412, 706, ph, col); leg(186, 706, ph + 0.5, col);
};
/** a knot of onlookers with little flags: three behind, two in front (feet on y = 975); wv -1..1 swings the flags */
const CROWD_SK = ['#e2ad7e', '#cf9565', '#ecc097'], CROWD_SH = ['#e9a13b', '#5f9f8f', '#4f6f9f', '#e79ab0', '#f6f5f0', '#c9685a', '#7ea4c7', '#6f9b70'], CROWD_HJ = ['#7a4f86', '#2f6b6b', '#c9685a', '#2f4a7a'];
const crowdC = (seed = 0, wv = 0, flags = true) => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.lineCap = 'round';
  const one = (x, yb, k, i) => { const sk = CROWD_SK[(i + seed) % 3], sh = CROWD_SH[(i * 3 + seed * 5) % 8], hij = (i + seed * 2) % 3 === 1, hc = yb - 250 * k, R = 62 * k;
    const side = (i + seed) % 2 ? 1 : -1, ax = x + side * 56 * k, ay = yb - 165 * k, hx = ax + side * 30 * k, hy = hc - 66 * k;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(hx, hy); g.lineWidth = 22 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12 * k; g.strokeStyle = hexMix(sh, INK, 0.3); g.stroke();
    if (flags) { g.save(); g.translate(hx, hy); g.rotate(side * 0.1 + 0.16 * wv * (i % 2 ? 1 : -1)); g.fillStyle = '#d9c9a2'; g.fillRect(-4 * k, -128 * k, 8 * k, 134 * k); g.lineWidth = 3 * k; g.strokeStyle = INK; g.strokeRect(-4 * k, -128 * k, 8 * k, 134 * k);
      const x0 = side > 0 ? 4 * k : -76 * k; g.fillStyle = '#d63b34'; g.fillRect(x0, -128 * k, 72 * k, 26 * k); g.fillStyle = '#fffdf6'; g.fillRect(x0, -102 * k, 72 * k, 26 * k); g.lineWidth = 5 * k; g.strokeRect(x0, -128 * k, 72 * k, 52 * k); g.restore(); }
    rr(g, x - 64 * k, yb - 205 * k, x + 64 * k, yb + 30, 40 * k); g.fillStyle = sh; g.fill(); g.lineWidth = 9 * k; g.strokeStyle = INK; g.stroke();
    if (hij) { g.beginPath(); g.ellipse(x, hc + 10 * k, R * 1.18, R * 1.26, 0, 0, Math.PI * 2); g.fillStyle = CROWD_HJ[(i + seed) % 4]; g.fill(); g.lineWidth = 8 * k; g.stroke(); }
    g.beginPath(); g.ellipse(x, hc, R * (hij ? 0.86 : 1), R * (hij ? 0.9 : 1.04), 0, 0, Math.PI * 2); g.fillStyle = sk; g.fill(); g.lineWidth = 8 * k; g.stroke();
    if (!hij) { g.beginPath(); g.arc(x, hc - 2 * k, R * 1.03, Math.PI * 1.06, Math.PI * 1.94); g.closePath(); g.fillStyle = (i + seed) % 5 === 4 ? '#b9b6b2' : '#211c20'; g.fill(); g.lineWidth = 8 * k; g.stroke(); }
    for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 22 * k, hc + 6 * k, 6.5 * k, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); }
    g.beginPath(); g.arc(x, hc + 18 * k, 21 * k, 0.12 * Math.PI, 0.88 * Math.PI); g.lineWidth = 6 * k; g.strokeStyle = INK; g.stroke();
  };
  [[100, 905, 1.22, 0], [300, 895, 1.22, 1], [500, 905, 1.22, 2]].forEach((a) => one(...a));
  [[196, 975, 1.42, 3], [408, 975, 1.42, 4]].forEach((a) => one(...a));
};
/** state emblem, simplified: golden bird, shield, ribbon */
const garudaC = (p) => {
  const g = p.g, GOLD_ = '#e9b93a', GD = '#b9861f'; g.lineJoin = 'round';
  for (const s of [-1, 1]) for (let i = 5; i >= 0; i--) { const a = (-0.95 + i * 0.3) , x1 = 300 + s * (200 + 46 * Math.cos(a) ) , y1 = 470 + 190 * Math.sin(a);
    poly(g, [[300 + s * 40, 430], [300 + s * 60, 540], [x1, y1 + 34], [x1 + s * 14, y1 - 10]]); g.fillStyle = i % 2 ? GOLD_ : '#f2cd5a'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); }
  for (let i = -3; i <= 3; i++) { poly(g, [[300 + i * 12, 590], [300 + i * 30 - 14, 716 - Math.abs(i) * 14], [300 + i * 30 + 14, 716 - Math.abs(i) * 14]]); g.fillStyle = i % 2 ? GOLD_ : '#f2cd5a'; g.fill(); g.lineWidth = 8; g.stroke(); }
  g.beginPath(); g.ellipse(300, 500, 74, 112, 0, 0, Math.PI * 2); g.fillStyle = GOLD_; g.fill(); g.lineWidth = 10; g.stroke();
  g.beginPath(); g.ellipse(292, 372, 40, 42, 0, 0, Math.PI * 2); g.fillStyle = GOLD_; g.fill(); g.lineWidth = 10; g.stroke();
  poly(g, [[262, 362], [214, 380], [262, 392]]); g.fillStyle = GD; g.fill(); g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(280, 364, 6, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
  poly(g, [[246, 446], [354, 446], [354, 520], [300, 580], [246, 520]]); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); poly(g, [[246, 446], [354, 446], [354, 520], [300, 580], [246, 520]]); g.clip(); g.fillStyle = '#c9302c'; g.fillRect(246, 446, 54, 56); g.fillRect(300, 502, 54, 80); g.restore();
  poly(g, [[246, 446], [354, 446], [354, 520], [300, 580], [246, 520]]); g.lineWidth = 9; g.stroke();
  g.fillStyle = INK; rr(g, 282, 484, 318, 528, 6); g.fill(); poly(g, starPts(300, 506, 5, 14, 6)); g.fillStyle = '#f4c531'; g.fill();
  g.beginPath(); g.moveTo(170, 742); g.quadraticCurveTo(300, 800, 430, 742); g.lineTo(424, 786); g.quadraticCurveTo(300, 846, 176, 786); g.closePath(); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
};
/** ballot box on a small table (legs on y = 975); a folded ballot drops in as t goes 0-1 */
const kotak5C = (t = 0) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  for (const x of [150, 450]) { g.fillStyle = '#8a6a4a'; g.fillRect(x - 13, 772, 26, 203); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(x - 13, 772, 26, 203); }
  g.fillStyle = '#b98a54'; rr(g, 84, 724, 516, 778, 9); g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
  if (t > 0 && t < 1) { g.save(); g.beginPath(); g.rect(0, 0, 600, 452); g.clip(); g.translate(300, 150 + 330 * t); g.rotate(0.2 * (1 - t)); g.fillStyle = '#fffdf6'; g.fillRect(-58, -76, 116, 152); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(-58, -76, 116, 152);
    g.fillStyle = '#a9a7b4'; for (let i = 0; i < 3; i++) g.fillRect(-38, -44 + i * 34, 76, 10); g.restore(); }
  g.fillStyle = '#cfd3da'; rr(g, 150, 462, 450, 724, 14); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#9499a3'; rr(g, 130, 430, 470, 498, 12); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(222, 455, 156, 16);
  txt(g, 'KOTAK', 300, 572, 62, '#3a3f4a'); txt(g, 'SUARA', 300, 644, 62, '#3a3f4a');
};
/** number rosette (ballot number) */
const nomorC = (n, col = '#c9302c') => (p) => { const g = p.g; g.lineJoin = 'round'; poly(g, starPts(300, 500, 16, 250, 214)); g.fillStyle = col; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(300, 500, 176, 0, Math.PI * 2); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 10; g.stroke(); txt(g, String(n), 300, 514, 250, col); };
/** a folded ballot (drawn large; used small) */
const suratC = (p) => { const g = p.g; g.lineJoin = 'round'; g.fillStyle = '#fffdf6'; rr(g, 170, 320, 430, 680, 16); g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#a9a7b4'; for (let i = 0; i < 4; i++) g.fillRect(215, 395 + i * 62, 170, 24); };
/** the map with the first n places of pts marked */
const petaN = (title, pts, n, cols = ['#f4c531']) => (p) => { petaC(title)(p); const g = p.g;
  for (let i = 0; i < Math.min(n, pts.length); i++) { g.beginPath(); g.arc(MAPX(pts[i][0]), MAPY(pts[i][1]), 9.5, 0, Math.PI * 2); g.fillStyle = cols[i % cols.length]; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(); } };
