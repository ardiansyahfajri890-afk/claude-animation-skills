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
