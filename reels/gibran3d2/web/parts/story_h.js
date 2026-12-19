// Gibran reel PART 2 (lanjutan) — shots H1..H20. Timing slots from plan.js (tools/gib_plan.py on the part-2 ElevenLabs voice).
// Shot contract: see ../../NOTES.md. Everything is a pure function of the frame.
import { slot, camFromKeys, dist3, pop, rampf, impact, q, idle, blinkAt, M, lerp, clamp } from '../kit/shot.js';
import { person, card, fx, panel, T } from '../kit/actors.js';
import { wordT } from '../kit/words.js';
import { WORDS } from '../words_data.js';
import * as street from '../sets/g_street.js';
import * as stage from '../sets/g_stage.js';
import * as balaikota from '../sets/g_balaikota.js';
import * as city from '../sets/g_city.js';
export const SETS_H = { street, stage, balaikota, city };

// ---- helpers ----
const S_ = {}; const sl = (id) => S_[id] || (S_[id] = slot(id));
const W = (id, word, after) => { const s = sl(id), w = wordT(word, after ?? s.start); return w ? Math.round((w.s - s.start) * 30) : 0; };
const ls = (lf) => lf / 30;
const speaking = (id, lf) => { const t = sl(id).start + lf / 30; return WORDS.some((w) => t >= w.s && t <= w.e); };
const flap = (id, lf, open = 'talk', shut = 'smile') => (speaking(id, lf) && Math.floor(lf / 4) % 2 === 0 ? open : shut);
const drawPerson2D = (g, who, o, x, y, s) => { g.save(); g.translate(x - 300 * s, y - 975 * s); g.scale(s, s); T.jkwFront(new T.Pen(g), who, o); g.restore(); };
const tag = (g, str, x, y, size, a) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(a, a); nameTag(g, str, 0, 0, size); g.restore(); };
const crowdP = (i, o, pos, extra = {}) => person(T.mkCrowd(i), o, pos, { res: 0.5, ...extra });
const grad = (g, a, b) => { const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const spot = (g, x0, y0, x1, y1, w, a) => { g.save(); g.globalAlpha = a; const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,250,215,.9)'); gr.addColorStop(1, 'rgba(255,250,215,.15)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - 20, y0); g.lineTo(x0 + 20, y0); g.lineTo(x1 + w, y1); g.lineTo(x1 - w, y1); g.closePath(); g.fill(); g.restore(); };
const star = (p, x, y, r) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } p.poly(pts, '#d62f33', 3); };
const throne = (p) => {
  const gold = '#e8b83a', red = '#b3242a';
  p.poly([[150, 980], [180, 600], [420, 600], [450, 980]], '#7a4a1a', 10);
  p.poly([[120, 640], [480, 640], [470, 700], [130, 700]], gold, 10);
  p.poly([[160, 630], [180, 160], [300, 90], [420, 160], [440, 630]], gold, 12);
  p.poly([[205, 600], [220, 210], [300, 160], [380, 210], [395, 600]], red, 8);
  for (const x of [130, 470]) p.poly([[x - 40, 660], [x - 30, 460], [x + 30, 460], [x + 40, 660]], gold, 10);
  p.ell(300, 110, 40, 40, '#ffe680', 8); star(p, 300, 110, 22);
};
// big "19 JUTA" counter block
const juta = (g, lt, at, x, y, s = 1) => { if (lt < at) return; const k = popIn(lt, at); const n = counter(lt, at, 1.1, 0, 19000000);
  g.save(); g.translate(x, y); g.scale(k * s, k * s); g.rotate(-0.04);
  rrect(g, -400, -150, 800, 300, 40); fillStroke(g, '#ffd23a', 14);
  text(g, fmtID(n), 0, -40, 120, '#fff', INK, 22); text(g, 'LAPANGAN KERJA', 0, 90, 58, '#7a1d1d', INK, 0); g.restore(); };
// 2D props for flat shots
const diploma2D = (g, x, y, s, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rrect(g, -220, -150, 440, 300, 18); fillStroke(g, '#f6efd9', 10); rrect(g, -190, -120, 380, 240, 10); fillStroke(g, '#fbf7ea', 5, '#c8a14a');
  text(g, 'IJAZAH', 0, -60, 64, '#7a1d1d', INK, 0); for (let i = 0; i < 3; i++) line(g, -130, 0 + i * 32, 130, 0 + i * 32, 6, '#b9b3a2');
  circle(g, 140, 90, 44); fillStroke(g, '#d62f33', 7); star5(g, 140, 90, 24, 0, '#ffd23a'); g.restore(); };
const phone = (g, x, y, w, h) => { rrect(g, x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 70); fillStroke(g, '#1b1a21', 10); rrect(g, x - w / 2, y - h / 2, w, h, 46); g.fillStyle = '#f7f8fb'; g.fill(); rrect(g, x - 70, y - h / 2 + 4, 140, 30, 15); g.fillStyle = '#1b1a21'; g.fill(); };
const post = (g, x, y, w, i, str, a) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(a, a); rrect(g, -w / 2, -80, w, 160, 26); fillStroke(g, '#ffffff', 5, '#d5d9e2');
  circle(g, -w / 2 + 64, -22, 36); fillStroke(g, ['#f6a04d', '#5fb0e8', '#8bd05a', '#e86aa0', '#b28cf0', '#ffd23a'][i % 6], 4); line(g, -w / 2 + 120, -40, -w / 2 + 260, -40, 14, '#c9ced8');
  text(g, str, -w / 2 + 120, 20, 40, '#2a2a33', INK, 0, 'Poppins', 700, 'left'); g.restore(); };
const gavel = (g, x, y, s, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  line(g, 0, 0, 0, -300, 30, INK); line(g, 0, 0, 0, -300, 18, '#a8743a'); rrect(g, -110, -380, 220, 110, 24); fillStroke(g, '#8a4f22', 10); rrect(g, -120, -370, 26, 90, 8); fillStroke(g, '#e8b83a', 5); rrect(g, 94, -370, 26, 90, 8); fillStroke(g, '#e8b83a', 5); g.restore(); };
const scales = (g, x, y, s, tilt) => { g.save(); g.translate(x, y); g.scale(s, s);
  line(g, 0, 0, 0, -300, 16, '#c89a2a'); rrect(g, -110, -10, 220, 40, 12); fillStroke(g, '#c89a2a', 8);
  g.save(); g.translate(0, -300); g.rotate(tilt); line(g, -220, 0, 220, 0, 14, '#c89a2a'); circle(g, 0, 0, 22); fillStroke(g, '#ffd23a', 6);
  for (const sx of [-1, 1]) { g.save(); g.translate(sx * 210, 0); g.rotate(-tilt); line(g, 0, 0, -60, 160, 4, INK); line(g, 0, 0, 60, 160, 4, INK); g.beginPath(); g.arc(0, 160, 80, 0, Math.PI); g.closePath(); fillStroke(g, '#e8b83a', 8); g.restore(); }
  g.restore(); g.restore(); };
const stamp = (g, str, x, y, size, lt, at) => { if (lt < at) return; const k = clamp((lt - at) / 0.18), sc = lerp(2.4, 1, M.easeOut(k)); g.save(); g.translate(x, y); g.rotate(-0.16); g.scale(sc, sc); g.globalAlpha = 0.25 + 0.75 * k;
  g.font = `700 ${size}px Poppins`; const w = g.measureText(str).width + size * 0.9, h = size * 1.5; rrect(g, -w / 2, -h / 2, w, h, 18); g.lineWidth = size * 0.12; g.strokeStyle = '#d62f33'; g.stroke();
  rrect(g, -w / 2 + size * 0.14, -h / 2 + size * 0.14, w - size * 0.28, h - size * 0.28, 12); g.lineWidth = size * 0.05; g.stroke(); text(g, str, 0, size * 0.04, size, '#d62f33', '#d62f33', 0); g.restore(); };
const factory = (g) => { rrect(g, -80, -20, 160, 90, 6); fillStroke(g, '#9aa3b0', 7); for (const x of [-60, -10]) { rrect(g, x, -90, 30, 80, 4); fillStroke(g, '#7a8290', 6); } path(g, [[-80, -20], [-40, -50], [-40, -20], [0, -50], [0, -20], [40, -50], [40, -20], [80, -20]]); fillStroke(g, '#d62f33', 6); for (let i = 0; i < 3; i++) { rrect(g, -60 + i * 45, 20, 26, 26, 4); fillStroke(g, '#ffd23a', 4); } };
const leaf = (g) => { g.beginPath(); g.moveTo(-70, 70); g.bezierCurveTo(-80, -40, 20, -90, 80, -80); g.bezierCurveTo(70, 20, 0, 80, -70, 70); g.closePath(); fillStroke(g, '#4fae45', 8); line(g, -60, 60, 50, -50, 6, '#2c7a33'); };
const chartUp = (g) => { rrect(g, -80, -70, 160, 140, 12); fillStroke(g, '#fff', 7); for (let i = 0; i < 4; i++) { rrect(g, -60 + i * 32, 50 - (i + 1) * 26, 22, (i + 1) * 26, 3); fillStroke(g, ['#5fb0e8', '#4fae45', '#ffd23a', '#d62f33'][i], 4); } path(g, [[-60, 20], [-20, -4], [10, 6], [60, -50]], false); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
const carDraw = (g, w, h) => { g.clearRect(0, 0, w, h); const u = w / 420; g.save(); g.scale(u, u); g.lineJoin = 'round';
  path(g, [[20, 120], [30, 80], [120, 66], [170, 30], [280, 28], [330, 64], [400, 74], [408, 120]]); fillStroke(g, '#e8262d', 7);
  path(g, [[180, 36], [272, 34], [312, 64], [160, 64]]); fillStroke(g, '#9fd4ff', 5); line(g, 236, 34, 236, 64, 5, INK);
  rrect(g, 30, 94, 90, 12, 6); g.fillStyle = '#ffd23a'; g.fill(); for (const x of [105, 330]) { circle(g, x, 122, 34); fillStroke(g, '#1b1a21', 6); circle(g, x, 122, 14); fillStroke(g, '#c8ccd4', 4); } g.restore(); };

export const SHOTS_H = [
  // ---------- H1: "Kita lanjut cerita Gibran Rakabuming Raka." ----------
  { id: 'H1', set: 'palace', light: 'bright',
    world: () => ({ flagWind: 1 }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.8, 1.6, 7.6], look: [0, 1.5, 0], fov: 42 }, { f: 97, pos: [0.1, 1.8, 4.6], look: [0, 1.7, 0], fov: 36 }], lf, { kicks: [{ f: W('H1', 'Gibran'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 8 }),
    actors: (lf) => { const at = W('H1', 'Gibran'), k = pop(lf, at - 4, 10);
      return k > 0 ? [person('gibSuitBare', { expr: lf > at + 8 ? 'beam' : 'joy', L: 'wave', R: 'hang', wv: q(lf * 0.45, 1), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], { sy: q(0.6 + 0.4 * k, 2), sx: q(1.3 - 0.3 * k, 2) })] : []; },
    fx: (lf) => { const at = W('H1', 'Gibran') - 4; return lf >= at && lf < at + 14 ? [fx('b', T.fxBurst, [q((lf - at) / 14, 2)], [0, 0.6, -0.4], 1.8)] : []; },
    ov: (g, lf) => { const lt = ls(lf); sticker(g, 'PART 2', 540, 330, 170, lt, 0.05, { fill: '#ffd23a', rot: -0.06, wob: 0.03 });
      tag(g, 'LANJUTAN CERITA', 540, 480, 52, popIn(lt, 0.4)); tag(g, 'GIBRAN RAKABUMING RAKA', 540, 1260, 50, popIn(lt, ls(W('H1', 'Gibran')) + 0.1)); },
  },
  // ---------- H2: "Masih ingat ketika Gibran maju sebagai calon wakil presiden pada Pilpres 2024? [berdeham]" ----------
  { id: 'H2', set: 'stage', light: 'bright',
    world: () => ({ screen: 'PILPRES|2024', screenCol: '#2f63c9' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.2, 9.0], look: [0, 2.4, -2], fov: 44 }, { f: 160, pos: [0.3, 1.75, 5.0], look: [0, 1.65, 0], fov: 38 }, { f: 216, pos: [0.1, 1.85, 3.9], look: [0, 1.8, 0], fov: 34 }], lf, { kicks: [{ f: W('H2', '2024?'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 5 }),
    actors: (lf) => { const cough = lf >= 172 && lf < 214, c2 = cough && Math.floor((lf - 172) / 7) % 2 === 0;
      const out = [person('gibSuitBare', { expr: cough ? (c2 ? 'talkO' : 'nervous') : lf > W('H2', 'calon') ? 'proud' : 'smile', L: cough ? 'cheek' : 'fist', R: 'hang', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], { sy: c2 ? 0.97 : 1 })];
      for (let i = 0; i < 7; i++) out.push(crowdP(60 + i, { expr: 'joy', L: 'up', R: i % 2 ? 'up' : 'hang', heldR: i % 3 === 0 ? 'flag' : null, bob: q(Math.abs(Math.sin(lf * 0.35 + i)) * 0.03, 3) }, [-3 + i, -0.9, 2.6 + (i % 2) * 0.4], { s: 0.95 }));
      return out; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'MASIH INGAT?', 540, 260, 62, popIn(lt, 0.1)); tag(g, 'CALON WAKIL PRESIDEN', 540, 380, 48, popIn(lt, ls(W('H2', 'calon'))));
      sticker(g, '?', 860, 640, 260, lt, ls(W('H2', '2024?')), { fill: '#ffd23a', rot: 0.1, wob: 0.03 });
      if (lf >= 172) sticker(g, 'EHEM!', 300, 700, 110, lt, 172 / 30, { fill: '#fff', rot: -0.15, wob: 0.05 }); },
  },
  // ---------- H3: "Dalam debat Pilpres, Gibran menyampaikan target pembukaan 19 juta lapangan pekerjaan" ----------
  { id: 'H3', set: 'stage', light: 'interior',
    world: (lf) => ({ screen: lf >= W('H3', '19') ? '19 JUTA|LAPANGAN KERJA' : 'DEBAT|PILPRES', screenCol: lf >= W('H3', '19') ? '#d62f33' : '#2f63c9', podiums: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.2, 9.5], look: [0, 1.9, -1], fov: 44 }, { f: W('H3', 'Gibran'), pos: [1.6, 1.8, 5.6], look: [2.3, 1.7, -0.3], fov: 40 }, { f: 179, pos: [1.9, 1.85, 4.4], look: [2.5, 1.8, -0.3], fov: 36 }], lf, { kicks: [{ f: W('H3', '19'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [2.6, 1.8, -0.4]), cinf: lf > W('H3', 'Gibran') ? 8 : 0 }),
    actors: (lf) => { const big = lf >= W('H3', '19');
      return [person('gibSuitBare', { expr: big ? (Math.floor(lf / 5) % 2 ? 'shout' : 'beam') : flap('H3', lf, 'talkO', 'determined'), L: big ? 'up' : 'hang', R: 'point', blink: blinkAt(lf, 3), facing: -1, ...idle(lf, 3) }, [2.6, 0, -0.5], { order: 1 }),
        person('mnE', { expr: big ? 'shock' : 'think', L: 'hang', R: big ? 'temple' : 'hang', facing: 1, blink: blinkAt(lf, 6) }, [-2.6, 0, -0.5], { order: 1 })]; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'DEBAT PILPRES', 540, 260, 60, popIn(lt, ls(W('H3', 'debat'))));
      juta(g, lt, ls(W('H3', '19')) - 0.1, 540, 560, 0.95); if (lf >= W('H3', 'pekerjaan')) confetti(g, 540, 560, lt, ls(W('H3', 'pekerjaan')), 50, { seed: 3 }); },
  },
  // ---------- H4: "melalui berbagai program ekonomi, termasuk hilirisasi dan green jobs." — flat icons ----------
  { id: 'H4', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); grad(g, '#7ad0ff', '#2f63c9'); speedLines(g, 540, 760, lt, { a: 0.18 }); drawCloud(g, 180 + lt * 40, 220, 0.9, 3, 0.9); drawCloud(g, 920 - lt * 30, 1700, 0.8, 6, 0.8); },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'PROGRAM EKONOMI', 540, 250, 64, popIn(lt, ls(W('H4', 'ekonomi,')) - 0.25));
      const items = [[chartUp, 'EKONOMI', W('H4', 'ekonomi,'), '#fff3cf'], [factory, 'HILIRISASI', W('H4', 'hilirisasi'), '#ffe2c4'], [leaf, 'GREEN JOBS', W('H4', 'green'), '#d9f5cf']];
      items.forEach(([fn, lab, at, col], i) => { const k = popIn(lt, ls(at)); if (k <= 0) return; const x = 200 + i * 340, y = 560 + (i % 2) * 120 + Math.sin(lt * 3 + i) * 10;
        g.save(); g.translate(x, y); g.scale(k, k); circle(g, 0, 0, 140); fillStroke(g, col, 12); g.scale(1.25, 1.25); fn(g); g.restore(); sticker(g, lab, x, y + 200, 52, lt, ls(at) + 0.1, { fill: '#fff', rot: -0.04 }); });
      drawPerson2D(g, 'gibSuitBare', { expr: flap('H4', lf, 'talk', 'beam'), L: 'point', R: 'hip', blink: blinkAt(lf, 3), bob: q(Math.abs(Math.sin(lf * 0.25)) * 0.015, 3) }, 540, 1400, 0.56); },
  },
  // ---------- H5: "Pernyataan tersebut menjadi salah satu hal yang banyak dibicarakan masyarakat. [sigh]" ----------
  { id: 'H5', set: 'street', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [-1.6, 1.6, 7.6], look: [0, 1.4, -1], fov: 44 }, { f: 152, pos: [1.4, 1.7, 6.2], look: [0, 1.5, -1], fov: 40 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.5, -1]), cinf: 6 }),
    actors: (lf) => { const t = W('H5', 'dibicarakan'), on = lf >= t - 10, out = [];
      const P = [[-2.4, -1.2, 1], [-1.2, -0.4, 1], [0.0, -1.6, 0], [1.2, -0.4, -1], [2.4, -1.2, -1], [-0.6, 0.8, 1], [0.8, 0.8, -1]];
      P.forEach(([x, z, f], i) => out.push(crowdP(70 + i, { expr: on ? ((Math.floor(lf / 5) + i) % 2 ? 'talkO' : (i % 3 ? 'shock' : 'laugh')) : 'neutral', facing: f, look: f * 0.6, L: on && i % 2 ? 'point' : 'hang', R: on && i % 3 === 0 ? 'lift' : 'hang', heldR: i % 3 === 0 ? 'phone' : null, blink: blinkAt(lf, i + 70), bob: on ? q(Math.abs(Math.sin(lf * 0.3 + i)) * 0.02, 3) : 0 }, [x, 0, z], {})));
      return out; },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('H5', 'dibicarakan'));
      const B = [[230, 640, '19 JUTA?'], [800, 560, 'BENERAN?'], [540, 820, 'WAH!'], [270, 960, 'HMM...'], [830, 900, 'SERIUS?']];
      B.forEach(([x, y, s], i) => { const k = popIn(lt, at - 0.3 + i * 0.12); if (k <= 0) return; g.save(); g.translate(x, y + Math.sin(lt * 4 + i) * 6); g.scale(k, k); bubble(g, 0, 0, 280, 130, i % 2 ? -60 : 60, 120); text(g, s, 0, -4, 46, INK, INK, 0); g.restore(); });
      sticker(g, 'RAMAI DIBICARAKAN!', 540, 300, 84, lt, at + 0.2, { fill: '#ffd23a', rot: -0.05 }); },
  },
  // ---------- H6: "Namun, perjalanan politik Gibran tidak selalu berjalan mulus." — trips on a bumpy road ----------
  { id: 'H6', set: 'street', light: 'golden',
    world: () => ({ road: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-4.8, 1.6, 6.4], look: [-3.4, 1.3, 0.8], fov: 42 }, { f: 138, pos: [1.0, 1.6, 5.8], look: [1.2, 1.2, 0.8], fov: 40 }], lf, { kicks: [{ f: W('H6', 'mulus.'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [lerp(-3.6, 1.0, lf / 138), 1.4, 1.0]), cinf: 6 }),
    actors: (lf) => { const tp = W('H6', 'mulus.') - 4, trip = rampf(lf, tp, tp + 8), x = lf < tp ? lerp(-4, 0.6, lf / tp) : 0.6 + 0.5 * trip;
      return [person('gibSuitBare', { expr: lf >= tp ? 'shock' : 'determined', L: lf >= tp ? 'up' : 'hang', R: lf >= tp ? 'up' : 'hang', facing: 1, look: 0.6, step: lf < tp ? q((lf / 16) % 1, 2) : 0, blink: blinkAt(lf, 3), ...(lf < tp ? idle(lf, 3) : {}) }, [q(x, 3), 0, 1.0], { roll: q(-0.5 * M.easeOut(trip), 2) })]; },
    fx: (lf) => { const tp = W('H6', 'mulus.') + 4; const out = [-2.4, -0.8].map((x, i) => fx('rock' + i, T.fxPuff, [0.15], [x, -0.75, 1.3], 0.45, { alpha: 0.9 }));
      if (lf >= tp && lf < tp + 16) out.push(fx('dust', T.fxPuff, [q((lf - tp) / 16, 2)], [1.4, -0.6, 1.2], 1.3)); return out; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'PERJALANAN POLITIK', 540, 270, 56, popIn(lt, ls(W('H6', 'politik'))));
      sticker(g, 'TIDAK SELALU MULUS!', 540, 420, 84, lt, ls(W('H6', 'mulus.')), { fill: '#e0383a', rot: -0.06, wob: 0.03 });
      if (lf >= W('H6', 'mulus.')) for (const [x, y, d] of [[760, 820, 0], [880, 700, 0.1]]) star5(g, x + Math.sin(lt * 8 + d) * 20, y, 30, lt * 4, '#ffe14d'); },
  },
  // ---------- H7: "Namanya kembali menjadi sorotan setelah muncul polemik mengenai ijazah pendidikannya." ----------
  { id: 'H7', set: 'stage', light: 'night',
    world: () => ({ screen: 'POLEMIK|IJAZAH', screenCol: '#1b1a40' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.6, 7.0], look: [0, 1.6, 0], fov: 40 }, { f: W('H7', 'sorotan'), pos: [0, 1.75, 5.0], look: [0, 1.7, 0], fov: 37 }, { f: 171, pos: [0.3, 1.85, 4.0], look: [0, 1.8, 0], fov: 33 }], lf, { kicks: [{ f: W('H7', 'sorotan'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 9 }),
    lightAt: (lf) => ({ hemi: lf >= W('H7', 'sorotan') ? 1.35 : 0.9 }),
    actors: (lf) => { const s = lf >= W('H7', 'sorotan'); return [person('gibSuitBare', { expr: s ? 'nervous' : 'smile', L: s ? 'cheek' : 'hang', R: 'hang', look: s ? q(Math.sin(lf * 0.2) * 0.8, 1) : 0, blink: blinkAt(lf, 3), sweat: s, ...idle(lf, 3) }, [0, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('H7', 'sorotan')), ij = ls(W('H7', 'ijazah'));
      const a = lt >= at ? 1 : 0.25 + 0.15 * Math.sin(lt * 3); spot(g, 120, -40, 520, 1250, 260, a * 0.55); spot(g, 960, -40, 560, 1250, 260, a * 0.55); if (lt >= at) spot(g, 540, -60, 540, 1250, 300, 0.45);
      sticker(g, 'SOROTAN!', 540, 280, 120, lt, at, { fill: '#ffd23a', rot: -0.06, wob: 0.03 });
      const k = popIn(lt, ij - 0.1); if (k > 0) { diploma2D(g, 290, 660, 0.85 * k, -0.12 + Math.sin(lt * 3) * 0.04); sticker(g, '?', 500, 540, 190, lt, ij + 0.15, { fill: '#ffd23a', rot: 0.12 }); }
      tag(g, 'POLEMIK IJAZAH', 760, 860, 44, popIn(lt, ls(W('H7', 'polemik')))); },
  },
  // ---------- H8: "Isu dugaan ijazah palsu ramai diperbincangkan di media sosial," — flat phone feed ----------
  { id: 'H8', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); grad(g, '#ffb36b', '#e0383a'); speedLines(g, 540, 820, lt, { a: 0.2 }); },
    ov: (g, lf) => { const lt = ls(lf), sc = Math.max(0, lt - 0.6) * 120;
      phone(g, 540, 860, 640, 1060);
      g.save(); rrect(g, 220, 330, 640, 1060, 46); g.clip(); g.fillStyle = '#2f63c9'; g.fillRect(220, 330, 640, 120); text(g, 'TRENDING', 540, 396, 48, '#fff', INK, 0);
      const P = ['#ijazah lagi rame', 'asli atau palsu?', 'katanya... katanya...', 'tunggu faktanya dulu', 'rame banget nih', 'cek sumbernya!'];
      P.forEach((s, i) => post(g, 540, 560 + 40 + i * 190 - sc, 580, i, s, popIn(lt, 0.15 + i * 0.25))); g.restore();
      tag(g, 'DUGAAN', 540, 230, 70, popIn(lt, ls(W('H8', 'dugaan'))));
      const n = Math.round(counter(lt, ls(W('H8', 'sosial,')) - 0.6, 1.2, 1, 999));
      if (lt > ls(W('H8', 'sosial,')) - 0.6) { const k = popIn(lt, ls(W('H8', 'sosial,')) - 0.6); g.save(); g.translate(860, 330); g.scale(k, k); circle(g, 0, 0, 70); fillStroke(g, '#e8262d', 10); text(g, n >= 999 ? '99+' : String(n), 0, 2, 50, '#fff', INK, 0); g.restore(); }
      for (let i = 0; i < 4; i++) { const ph = (lt * 1.4 + i * 0.25) % 1; if (lt > 1) { g.save(); g.globalAlpha = 1 - ph; text(g, ['+1', '!', '?', '#'][i], 130 + i * 270 + Math.sin(i * 3) * 40, 1700 - ph * 500, 90, '#fff', INK, 12); g.restore(); } } },
  },
  // ---------- H9: "bahkan memicu berbagai gugatan dan perdebatan hukum." — gavel + scales ----------
  { id: 'H9', skip3d: true,
    bg: (g, lf) => { grad(g, '#8a5a34', '#4a2e1a'); g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 9; i++) g.fillRect(i * 130, 0, 60, 1920); },
    ov: (g, lf) => { const lt = ls(lf), gt = ls(W('H9', 'gugatan')), ht = ls(W('H9', 'hukum.'));
      const sw = lt < gt - 0.25 ? -0.9 : lt < gt ? lerp(-0.9, 0.15, (lt - gt + 0.25) / 0.25) : 0.15 - 0.15 * Math.exp(-(lt - gt) * 8) * Math.cos((lt - gt) * 30);
      rrect(g, 580, 1130, 300, 60, 16); fillStroke(g, '#6a3c1c', 10); gavel(g, 820, 1130, 1.0, sw - 0.6);
      if (lt >= gt) { ring(g, 730, 1130, lt, gt, 260, '#ffd23a'); sticker(g, 'GUGATAN!', 540, 320, 130, lt, gt, { fill: '#ffd23a', rot: -0.07, wob: 0.03 }); }
      const tilt = 0.25 * Math.sin(lt * 3.2) * (lt > ht - 0.4 ? 1 : 0.3); scales(g, 280, 1190, 1.0, tilt);
      tag(g, 'PERDEBATAN HUKUM', 540, 480, 56, popIn(lt, ht - 0.2));
      if (lt >= gt) for (let i = 0; i < 6; i++) { const k = clamp((lt - gt - i * 0.08) / 1.2); if (k > 0 && k < 1) { g.save(); g.translate(540 + (i - 2.5) * 140 * k * 2, 900 - 500 * k + 600 * k * k); g.rotate(k * 6 + i); rrect(g, -40, -55, 80, 110, 6); fillStroke(g, '#fbfbf6', 5); g.restore(); } } },
  },
  // ---------- H10: "Meski begitu, tuduhan tersebut tidak boleh dianggap sebagai fakta yang sudah terbukti." ----------
  { id: 'H10', skip3d: true,
    bg: (g, lf) => { grad(g, '#eef1f6', '#b9c4d8'); g.strokeStyle = 'rgba(47,99,201,.12)'; g.lineWidth = 3; for (let y = 0; y < 1920; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); } },
    ov: (g, lf) => { const lt = ls(lf), tt = ls(W('H10', 'tuduhan')), bt = ls(W('H10', 'terbukti.'));
      const k = popIn(lt, 0.05); g.save(); g.translate(540, 780 + Math.sin(lt * 2.4) * 14); g.scale(k, k); g.rotate(0.03 + Math.sin(lt * 1.7) * 0.025); rrect(g, -330, -420, 660, 840, 30); fillStroke(g, '#f6efd9', 12);
      rrect(g, -120, -460, 240, 80, 16); fillStroke(g, '#9aa3b0', 8); text(g, 'BERKAS', 0, -320, 70, '#2a2a33', INK, 0);
      for (let i = 0; i < 6; i++) line(g, -250, -200 + i * 70, 250 - (i % 3) * 60, -200 + i * 70, 10, '#c9c2ae'); g.restore();
      tag(g, 'TUDUHAN', 540, 260, 66, popIn(lt, tt));
      if (lt > tt) { const mx = 540 + 200 * Math.sin((lt - tt) * 2.2), my = 760 + 120 * Math.cos((lt - tt) * 1.7); circle(g, mx, my, 110); g.save(); g.fillStyle = 'rgba(190,230,255,.35)'; g.fill(); g.restore(); fillStroke(g, 'rgba(0,0,0,0)', 16); line(g, mx + 78, my + 78, mx + 170, my + 170, 30, '#6b4a2a'); }
      stamp(g, 'BELUM TERBUKTI', 540, 860, 96, lt, bt - 0.1);
      if (lt >= bt - 0.1 && lt < bt + 0.1) flash(g, 0.35);
      sticker(g, 'BUKAN FAKTA', 540, 1260, 78, lt, ls(W('H10', 'fakta')), { fill: '#fff', rot: 0.04 }); },
  },
  // ---------- H11: "Sementara itu, perjalanan politiknya terus menjadi perhatian publik. [chuckle]" ----------
  { id: 'H11', set: 'palace', light: 'bright',
    world: () => ({ flagWind: 1 }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-1.0, 1.7, 7.6], look: [0, 1.6, 0], fov: 42 }, { f: 149, pos: [0.6, 1.8, 5.2], look: [0, 1.7, 0], fov: 38 }], lf, { kicks: [{ f: W('H11', 'publik.'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.75, 0]), cinf: 6 }),
    actors: (lf) => { const lau = lf >= W('H11', 'publik.') + 8;
      const out = [person('gibSuit', { expr: lau ? (Math.floor(lf / 5) % 2 ? 'laugh' : 'beam') : 'smile', L: 'wave', R: 'hang', wv: q(lf * 0.4, 1), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})];
      [-2.7, -1.7, 1.7, 2.7].forEach((x, i) => out.push(crowdP(80 + i, { expr: 'talkO', L: 'lift', heldL: 'phone', R: i % 2 ? 'mic' : 'hang', heldR: i % 2 ? 'mic' : null, facing: x < 0 ? 1 : -1, look: x < 0 ? 0.6 : -0.6 }, [x, 0, 1.4 + (i % 2) * 0.5], { s: 0.95 })));
      return out; },
    ov: (g, lf) => { const lt = ls(lf);
      for (let i = 0; i < 6; i++) { const ph = (lt * 1.9 + i * 0.37) % 1; if (ph < 0.12) { g.save(); g.globalAlpha = 1 - ph / 0.12; burst(g, 140 + i * 160, 1640 - (i % 2) * 120, 70, 9, '#fff'); g.restore(); } }
      sticker(g, 'PERHATIAN PUBLIK', 540, 300, 92, lt, ls(W('H11', 'perhatian')), { fill: '#ffd23a', rot: -0.05 });
      if (lf >= W('H11', 'publik.') + 8) { sticker(g, 'HEHE', 780, 600, 90, lt, ls(W('H11', 'publik.')) + 0.3, { fill: '#fff', rot: 0.18 }); } },
  },
  // ---------- H12: "Dan di sinilah muncul ironi yang sering dijadikan bahan sindiran warganet." — comment section ----------
  { id: 'H12', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); grad(g, '#b28cf0', '#5b3aa8'); speedLines(g, 540, 820, lt, { a: 0.18 }); },
    ov: (g, lf) => { const lt = ls(lf), it = ls(W('H12', 'ironi')), wt = ls(W('H12', 'warganet.'));
      phone(g, 540, 900, 640, 1000);
      g.save(); rrect(g, 220, 400, 640, 1000, 46); g.clip(); g.fillStyle = '#5b3aa8'; g.fillRect(220, 400, 640, 110); text(g, 'KOMENTAR', 540, 460, 46, '#fff', INK, 0);
      const C = ['wkwkwk', '19 juta ya...', 'ironis banget', 'kok bisa gini?', 'hmm...', 'netizen jago'];
      C.forEach((s, i) => post(g, 540, 620 + i * 175 - Math.max(0, lt - 2.4) * 90, 580, i + 2, s, popIn(lt, it - 0.6 + i * 0.32))); g.restore();
      sticker(g, 'IRONI!', 540, 250, 150, lt, it, { fill: '#ffd23a', rot: -0.08, wob: 0.04 });
      tag(g, 'SINDIRAN WARGANET', 540, 1560, 52, popIn(lt, wt));
      if (lt > it) for (let i = 0; i < 3; i++) sticker(g, 'HA', 140 + i * 400, 1700 + (i % 2) * 60, 80, lt, it + 0.3 + i * 0.15, { fill: '#ffd23a', rot: -0.2 + i * 0.2, wob: 0.06 }); },
  },
  // ---------- H13: "Sosok yang pernah menyampaikan target 19 juta lapangan pekerjaan," — flashback to the debate ----------
  { id: 'H13', set: 'stage', light: 'interior',
    world: () => ({ screen: '19 JUTA|LAPANGAN KERJA', screenCol: '#d62f33', podiums: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [2.2, 1.9, 6.4], look: [2.4, 1.75, -0.3], fov: 40 }, { f: 130, pos: [2.0, 1.85, 4.2], look: [2.5, 1.8, -0.3], fov: 35, roll: -2 }], lf, { kicks: [{ f: W('H13', '19'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [2.6, 1.8, -0.4]), cinf: 8 }),
    actors: (lf) => [person('gibSuitBare', { expr: lf >= W('H13', '19') ? (Math.floor(lf / 5) % 2 ? 'shout' : 'beam') : 'proud', L: lf >= W('H13', '19') ? 'up' : 'hang', R: 'point', blink: blinkAt(lf, 3), facing: -1, ...idle(lf, 3) }, [2.6, 0, -0.5], { order: 1 })],
    ov: (g, lf) => { const lt = ls(lf); g.save(); g.fillStyle = 'rgba(160,110,50,.18)'; g.fillRect(0, 0, 1080, 1920); g.restore();
      tag(g, 'FLASHBACK', 540, 230, 58, popIn(lt, 0.05)); juta(g, lt, ls(W('H13', '19')) - 0.1, 540, 560, 0.95);
      g.save(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 14; g.strokeRect(30, 30, 1020, 1860); g.restore(); },
  },
  // ---------- H14: "kini justru dikaitkan dengan kabar kehilangan jabatan sebagai wakil presiden." — the chair wobbles ----------
  { id: 'H14', set: 'palace', light: 'golden',
    world: () => ({ flagWind: 1.3 }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.4, 1.9, 6.8], look: [0.8, 1.9, -0.8], fov: 40 }, { f: 155, pos: [1.2, 2.0, 5.0], look: [1.0, 2.0, -0.8], fov: 36 }], lf, { kicks: [{ f: W('H14', 'kehilangan'), a: 0.05 }, { f: W('H14', 'presiden.'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [1.0, 1.8, -0.8]), cinf: 6 }),
    actors: (lf) => { const kt = W('H14', 'kehilangan'), pt = W('H14', 'presiden.'), wob = lf < kt ? 0 : 0.12 * Math.sin((lf - kt) * 0.7) * (lf < pt ? 1 : 1.6);
      return [card('throne', throne, [1.05, 0, -1.05], 1.25, { blob: true, shadow: true, roll: q(wob, 2) }),
        person('gibSuit', { expr: lf >= kt ? (lf >= pt ? 'shock' : 'nervous') : 'smile', L: lf >= kt ? 'up' : 'hip', R: lf >= kt ? 'up' : 'thumb', blink: blinkAt(lf, 3), sweat: lf >= kt }, [1.05, 0.62, -0.7], { ground: 0.62, roll: q(wob * 1.3, 2) })]; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'KABAR...', 540, 280, 66, popIn(lt, ls(W('H14', 'kabar'))));
      sticker(g, 'KEHILANGAN JABATAN?', 540, 420, 78, lt, ls(W('H14', 'kehilangan')), { fill: '#e0383a', rot: -0.05, wob: 0.03 });
      for (const [x, y, d] of [[180, 760, 0], [900, 700, 0.15]]) sticker(g, '?', x, y, 150, lt, ls(W('H14', 'presiden.')) + d, { fill: '#ffd23a', rot: 0.1 }); },
  },
  // ---------- H15: "Dari anak muda bergaya mohawk, pengusaha kuliner, Wali Kota Solo, hingga wakil presiden. [sigh]" — career staircase ----------
  { id: 'H15', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); grad(g, '#ffd56a', '#ff8a3a'); speedLines(g, 540, 700, lt, { a: 0.22 }); drawCloud(g, 220 + lt * 20, 260, 1.0, 4, 0.85); },
    ov: (g, lf) => { const lt = ls(lf);
      const steps = [['gibPunk', 'ANAK PUNK', 'mohawk,', 'thumb'], ['gibChef', 'PENGUSAHA KULINER', 'pengusaha', 'out'], ['gibSash', 'WALI KOTA SOLO', 'Wali', 'salute'], ['gibSuit', 'WAKIL PRESIDEN', 'wakil', 'wave']];
      steps.forEach(([who, lab, w, pose], i) => { const at = ls(W('H15', w)), k = popIn(lt, at - 0.15); const x = 150 + i * 260, top = 1250 - i * 140;
        rrect(g, x - 125, top, 250, 1920 - top, 10); fillStroke(g, ['#2f63c9', '#3fa35b', '#e8a32a', '#d62f33'][i], 10);
        text(g, lab.split(' ')[0], x, top + 60, 34, '#fff', INK, 8); if (lab.includes(' ')) text(g, lab.split(' ').slice(1).join(' '), x, top + 104, 30, '#fff', INK, 8);
        if (k > 0) drawPerson2D(g, who, { expr: i === 3 ? 'proud' : 'beam', L: 'hang', R: pose, heldR: who === 'gibChef' ? 'spatula' : null, wv: q(lf * 0.5, 1), blink: blinkAt(lf, 3 + i) }, x, top + 4, 0.36 * k);
        if (i > 0 && lt > at - 0.15) { const a = clamp((lt - at + 0.15) / 0.3); g.save(); g.globalAlpha = a; path(g, [[x - 175, top - 40], [x - 120, top - 40], [x - 120, top - 62], [x - 82, top - 30], [x - 120, top + 2], [x - 120, top - 20], [x - 175, top - 20]]); fillStroke(g, '#fff', 6); g.restore(); } });
      tag(g, 'PERJALANAN KARIER', 540, 300, 56, popIn(lt, 0.1)); },
  },
  // ---------- H16: "Perjalanan Gibran Rakabuming Raka memang penuh lika-liku." — winding road ----------
  { id: 'H16', skip3d: true,
    bg: (g, lf) => { grad(g, '#8fd16a', '#4fae45'); for (let i = 0; i < 14; i++) { const x = (i * 337) % 1080, y = 200 + (i * 521) % 1600; tree(g, x, y, 0.5, i, '#3f8f3c'); } },
    ov: (g, lf) => { const lt = ls(lf), P = (t) => [540 + 330 * Math.sin(t * Math.PI * 3.2), 1820 - t * 1500];
      g.save(); g.beginPath(); for (let i = 0; i <= 80; i++) { const [x, y] = P(i / 80); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 150; g.strokeStyle = INK; g.stroke(); g.lineWidth = 132; g.strokeStyle = '#5a5a66'; g.stroke(); g.setLineDash([30, 30]); g.lineWidth = 10; g.strokeStyle = '#f4f0e0'; g.stroke(); g.restore();
      const [fx_, fy] = P(1); flagMP(g, fx_ - 10, fy - 140, 120, lt);
      const t = clamp(lt / 3.4) * 0.92, [x, y] = P(t);
      drawPerson2D(g, 'gibSuitBare', { expr: 'determined', L: 'hang', R: 'hang', step: q((lf / 10) % 1, 2), blink: blinkAt(lf, 3) }, x, y + 30, 0.26);
      sticker(g, 'LIKA-LIKU!', 540, 260, 130, lt, ls(W('H16', 'lika-liku.')), { fill: '#ffd23a', rot: -0.07, wob: 0.04 }); },
  },
  // ---------- H17: "Dan kalau sekarang sudah tidak sibuk mengurus negara," — papers away, game pad ----------
  { id: 'H17', skip3d: true,
    bg: (g, lf) => { grad(g, '#ffe2b8', '#f0b87a'); g.fillStyle = '#c98a4a'; g.fillRect(0, 1330, 1080, 590); line(g, 0, 1330, 1080, 1330, 10, INK);
      rrect(g, 640, 560, 360, 230, 16); fillStroke(g, '#1b1a21', 10); rrect(g, 660, 580, 320, 190, 8); g.fillStyle = '#3d98e8'; g.fill(); text(g, 'GAME', 820, 675, 60, '#fff', INK, 8);
      rrect(g, 60, 1060, 520, 300, 60); fillStroke(g, '#b3242b', 10); rrect(g, 100, 980, 440, 160, 40); fillStroke(g, '#d6383d', 9); },
    ov: (g, lf) => { const lt = ls(lf), nt = ls(W('H17', 'negara,')) - 0.2, tossed = lt >= nt;
      drawPerson2D(g, 'gibRelax', { expr: tossed ? 'joy' : 'nervous', L: tossed ? 'hold' : 'lift', R: tossed ? 'hold' : 'lift', heldL: tossed ? 'pad' : 'paper', heldR: tossed ? null : 'paper', blink: blinkAt(lf, 3), bob: q(Math.abs(Math.sin(lf * 0.3)) * 0.015, 3) }, 330, 1360, 0.62);
      if (tossed) for (let i = 0; i < 7; i++) { const k = clamp((lt - nt - i * 0.03) / 1.4); if (k < 1) { g.save(); g.translate(330 + (i - 3) * 90 * k * 3, 900 - 700 * k + 500 * k * k); g.rotate(k * 7 + i); rrect(g, -45, -60, 90, 120, 6); fillStroke(g, '#fbfbf6', 5); g.restore(); } }
      tag(g, 'TIDAK SIBUK LAGI?', 540, 260, 58, popIn(lt, 0.15)); if (tossed) sticker(g, 'SANTAI!', 760, 460, 110, lt, nt + 0.2, { fill: '#ffd23a', rot: 0.08, wob: 0.04 }); },
  },
  // ---------- H18: "siapa tahu di masa depan kita justru melihat beliau muncul di Los Santos. [laughs]" — sunset city ----------
  { id: 'H18', set: 'city', light: 'sunset',
    world: (lf) => ({ sign: lf >= W('H18', 'Los') - 2 }),
    cam: (lf) => { const lt = W('H18', 'Los'); return camFromKeys([{ f: 0, pos: [-6, 9, 16], look: [-4, 7, -40], fov: 52 }, { f: lt - 4, pos: [-1.4, 2.0, 9.0], look: [-1.2, 2.4, -6], fov: 46 }, { f: 161, pos: [0.4, 1.8, 6.4], look: [-0.6, 1.9, -1], fov: 42 }], lf, { kicks: [{ f: lt, a: 0.06 }] }); },
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: lf > W('H18', 'Los') ? 6 : 0 }),
    actors: (lf) => { const lt = W('H18', 'Los'), lau = lf >= W('H18', 'Santos.') + 14, k = pop(lf, lt - 2, 10);
      const cx = q(lerp(-26, 3.4, M.easeOut(clamp(lf / (lt - 6)))), 3), car = panel('car', 4.2, 1.6, carDraw, [cx, 0.8, 2.6], { bb: false, ry: 0 });
      if (k <= 0) return [car];
      return [person('gibCasual', { expr: lau ? (Math.floor(lf / 5) % 2 ? 'laugh' : 'joy') : 'smug', L: lau ? 'belly' : 'thumb', R: 'hip', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0.6], { sy: q(0.6 + 0.4 * k, 2), sx: q(1.3 - 0.3 * k, 2) }),
        car]; },
    fx: (lf) => { const lt = W('H18', 'Los') - 2; return lf >= lt && lf < lt + 14 ? [fx('b', T.fxBurst, [q((lf - lt) / 14, 2)], [0, 0.6, 0.2], 1.8)] : []; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'SIAPA TAHU...', 540, 260, 62, popIn(lt, 0.1)); sticker(g, 'LOS SANTOS?!', 540, 420, 120, lt, ls(W('H18', 'Los')), { fill: '#ffd23a', rot: -0.06, wob: 0.04 });
      if (lf >= W('H18', 'Santos.') + 14) for (let i = 0; i < 3; i++) sticker(g, 'HA!', 200 + i * 340, 700 + (i % 2) * 90, 100, lt, ls(W('H18', 'Santos.')) + 0.5 + i * 0.15, { fill: '#ffd23a', rot: -0.2 + i * 0.2 }); },
  },
  // ---------- H19: "Bukan lagi sebagai wakil presiden Indonesia," — the title gets crossed out ----------
  { id: 'H19', set: 'palace', light: 'bright',
    world: () => ({ flagWind: 1 }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.8, 5.6], look: [0, 1.7, 0], fov: 38 }, { f: 73, pos: [0.3, 1.85, 4.6], look: [0, 1.75, 0], fov: 35 }], lf, { kicks: [{ f: W('H19', 'Indonesia,'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 9 }),
    actors: (lf) => { const x_ = lf >= W('H19', 'Indonesia,'); return [person('gibSuit', { expr: x_ ? 'smug' : 'neutral', L: x_ ? 'spread' : 'hang', R: x_ ? 'spread' : 'hang', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf), xt = ls(W('H19', 'Indonesia,'));
      tag(g, 'WAKIL PRESIDEN RI', 540, 300, 62, popIn(lt, 0.05));
      if (lt >= xt) { const k = clamp((lt - xt) / 0.2); line(g, 230, 330, lerp(230, 850, k), lerp(330, 270, k), 22, '#e8262d'); sticker(g, 'BUKAN LAGI', 540, 460, 96, lt, xt + 0.1, { fill: '#fff', rot: -0.06 }); } },
  },
  // ---------- H20: "melainkan sebagai pemain GTA 6!" — open-world player ending ----------
  { id: 'H20', set: 'city', light: 'sunset', tr: 'cut',
    world: () => ({ sign: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [1.6, 1.4, 6.4], look: [0, 1.6, 0], fov: 42 }, { f: 118, pos: [-0.6, 1.6, 4.4], look: [0, 1.7, 0], fov: 37, roll: 3 }], lf, { kicks: [{ f: W('H20', 'GTA'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0.4]), cinf: 7 }),
    actors: (lf) => { const gt = W('H20', 'GTA'), j = lf >= gt ? q(Math.max(0, Math.sin((lf - gt) * 0.35)) * 0.35, 3) : 0;
      return [person('gibCasual', { expr: lf >= gt ? 'joy' : 'smug', L: 'hold', R: lf >= gt ? 'up' : 'hold', heldL: 'pad', blink: blinkAt(lf, 3), ...(lf >= gt ? {} : idle(lf, 3)) }, [0, j, 0.4], {}),
        panel('car', 4.2, 1.6, carDraw, [-2.6, 0.8, -0.6], { bb: false, ry: 0.3 })]; },
    ov: (g, lf) => { const lt = ls(lf), gt = ls(W('H20', 'GTA'));
      const hk = popIn(lt, ls(W('H20', 'pemain')) - 0.1); if (hk > 0) { g.save(); g.translate(60, 120); g.scale(hk, hk); rrect(g, 0, 0, 360, 110, 20); fillStroke(g, 'rgba(20,20,30,.75)', 6); text(g, 'PLAYER 1', 180, 40, 46, '#ffd23a', INK, 0); rrect(g, 30, 72, 300, 20, 10); fillStroke(g, '#3fa35b', 4); g.restore(); }
      sticker(g, 'GTA 6?!', 540, 380, 170, lt, gt, { fill: '#ff7a3a', rot: -0.08, wob: 0.04 });
      if (lt >= ls(W('H20', '6!'))) confetti(g, 540, 800, lt, ls(W('H20', '6!')), 80, { seed: 9 });
      const end = (S_.H20 || sl('H20')); const tEnd = (end.b - end.a) / 30; if (lt > tEnd - 1.0) tag(g, 'TAMAT... ATAU BELUM?', 540, 1250, 50, popIn(lt, tEnd - 1.0)); },
  },
];
