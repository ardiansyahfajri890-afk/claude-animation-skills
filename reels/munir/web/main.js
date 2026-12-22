// Shot list -> frames. window.renderFrame(f), window.TOTAL
const SHOTS = [...SHOTS1, ...SHOTS2]; const TAIL = 2.4, DUR = 84.689 + TAIL; window.TOTAL = Math.round(DUR * FPS);
SHOTS.forEach((s, i) => { s.a = i ? s.at : 0; s.b = SHOTS[i + 1] ? SHOTS[i + 1].at : DUR; s.d = s.b - s.a; });
const cv = document.getElementById('c'), G = cv.getContext('2d', { willReadFrequently: false });
const drawShot = (g, s, T) => { const t = T - s.a; g.save(); g.fillStyle = '#04060b'; g.fillRect(0, 0, W, H); s.draw(g, t, s.d, T); g.restore(); };
window.renderFrame = (f) => { const T = f / FPS; let i = SHOTS.findIndex((s) => T >= s.a - 1e-6 && T < s.b - 1e-6); if (i < 0) i = SHOTS.length - 1; const s = SHOTS[i], t = T - s.a, tr = s.tr || 'cut'; G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; G.filter = 'none';
  drawShot(G, s, T); const p = SHOTS[i - 1];
  const D = { cross: .4, ink: .45, dip: .28, whip: .22 }[tr] || 0;
  if (p && t < D) { const k = t / D; if (tr === 'cross' || tr === 'ink') { const b = tmp(7, W, H)[1]; drawShot(b, p, T); G.save(); if (tr === 'cross') G.globalAlpha = 1 - smooth(k); else { G.beginPath(); const R = rngf(9), y = lerp(-250, H + 250, eIO(k)); G.moveTo(0, H + 10); G.lineTo(0, y); for (let x = 0; x <= W; x += 60) G.lineTo(x, y + Math.sin(x * .011 + 1) * 90 + (R() - .5) * 70); G.lineTo(W, H + 10); G.closePath(); G.clip(); } G.drawImage(pool[7], 0, 0, W, H, 0, 0, W, H); G.restore(); if (tr === 'ink') { G.save(); G.strokeStyle = C.red; G.lineWidth = 10; G.beginPath(); const R = rngf(9), y = lerp(-250, H + 250, eIO(k)); for (let x = 0; x <= W; x += 60) { const yy = y + Math.sin(x * .011 + 1) * 90 + (R() - .5) * 70; x ? G.lineTo(x, yy) : G.moveTo(x, yy); } G.stroke(); G.restore(); } }
    if (tr === 'dip') { G.fillStyle = `rgba(3,4,8,${1 - smooth(k)})`; G.fillRect(0, 0, W, H); } if (tr === 'whip') { const b = tmp(7, W, H)[1]; b.drawImage(cv, 0, 0); const o = (1 - eOut(k)) * 700; for (let j = 0; j < 7; j++) { G.globalAlpha = 1 / (j + 1); G.drawImage(pool[7], 0, 0, W, H, o * (.75 + j * .08), 0, W, H); } G.globalAlpha = 1; } }
  const n = SHOTS[i + 1]; if (n && (n.tr === 'dip')) { const k = prog(T, s.b - .2, s.b); if (k > 0) { G.fillStyle = `rgba(3,4,8,${k})`; G.fillRect(0, 0, W, H); } }
  post(G, f, s.post || {}); captions(G, T); const fo = prog(T, DUR - .7, DUR - .1); if (fo > 0) { G.fillStyle = `rgba(0,0,0,${fo})`; G.fillRect(0, 0, W, H); } };
window.grab = (q) => cv.toDataURL('image/jpeg', q);
Promise.all(['80px Anton', '80px Elite', '700 80px Barlow'].map((f) => document.fonts.load(f, 'ABCabc'))).then(() => { window.ready = 1; });
