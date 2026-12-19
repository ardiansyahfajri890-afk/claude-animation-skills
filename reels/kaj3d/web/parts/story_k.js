// KAJ reel (Jekson Karmela "KKajhe") — shots K1..K31. Timing slots from plan.js (tools/gib_plan.py on the ElevenLabs voice).
// Shot contract: see ../../NOTES.md. Everything is a pure function of the frame.
import { slot, camFromKeys, dist3, pop, rampf, impact, q, idle, blinkAt, M, lerp, clamp } from '../kit/shot.js';
import { person, card, fx, panel, T } from '../kit/actors.js';
import { wordT } from '../kit/words.js';
import { WORDS } from '../words_data.js';
import * as gym from '../sets/k_gym.js';
import * as street from '../sets/g_street.js';
import * as stage from '../sets/g_stage.js';
export const SETS_K = { gym, street, stage };

// ---- helpers ----
const S_ = {}; const sl = (id) => S_[id] || (S_[id] = slot(id));
const W = (id, word, after) => { const s = sl(id), w = wordT(word, after ?? s.start); return w ? Math.round((w.s - s.start) * 30) : 0; };
const ls = (lf) => lf / 30;
const speaking = (id, lf) => { const t = sl(id).start + lf / 30; return WORDS.some((w) => t >= w.s && t <= w.e); };
const flap = (id, lf, open = 'talk', shut = 'smug') => (speaking(id, lf) && Math.floor(lf / 4) % 2 === 0 ? open : shut);
const drawPerson2D = (g, who, o, x, y, s) => { g.save(); g.translate(x - 300 * s, y - 975 * s); g.scale(s, s); T.jkwFront(new T.Pen(g), who, o); g.restore(); };
const tag = (g, str, x, y, size, a) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(a, a); nameTag(g, str, 0, 0, size); g.restore(); };
const crowdP = (i, o, pos, extra = {}) => person(T.mkCrowd(i), o, pos, { res: 0.5, ...extra });
const grad = (g, a, b) => { const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const spot = (g, x0, y0, x1, y1, w, a) => { g.save(); g.globalAlpha = a; const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,250,215,.9)'); gr.addColorStop(1, 'rgba(255,250,215,.12)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - 20, y0); g.lineTo(x0 + 20, y0); g.lineTo(x1 + w, y1); g.lineTo(x1 - w, y1); g.closePath(); g.fill(); g.restore(); };
const FOREIGN = ['fighterA', 'fighterB', 'fighterC'];
const kajGl = { heldL: 'glove', heldR: 'glove' };
const phone = (g, x, y, w, h) => { rrect(g, x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 70); fillStroke(g, '#1b1a21', 10); rrect(g, x - w / 2, y - h / 2, w, h, 46); g.fillStyle = '#f7f8fb'; g.fill(); };
// a comment bubble "LAWAN KAJ!" style
const cbub = (g, x, y, s, str, i, a = 1) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(s * a, s * a); g.rotate(((i * 37) % 11 - 5) * 0.02); g.font = '700 46px Poppins'; const w = g.measureText(str).width + 110;
  rrect(g, -w / 2, -42, w, 84, 40); fillStroke(g, '#ffffff', 6); circle(g, -w / 2 + 40, 0, 24); fillStroke(g, ['#f6a04d', '#5fb0e8', '#8bd05a', '#e86aa0', '#b28cf0', '#ffd23a'][i % 6], 4); text(g, str, 22, 2, 46, '#2a2a33', INK, 0); g.restore(); };
const STRS = ['LAWAN KAJ!', 'lawan KAJ!!', 'KAJ!', 'fight KAJ!', 'LAWAN KAJ', 'come to Indonesia!', 'KAJ KAJ KAJ', 'LAWAN KAJ!!!'];
/** comments popping all over from `at` (seconds) */
const commentRain = (g, lt, at, n = 18, yTop = 260, yBot = 1340) => { if (lt < at) return; for (let i = 0; i < n; i++) { const t0 = at + i * 0.07; if (lt < t0) continue; const k = popIn(lt, t0, 0.25);
  const x = 120 + ((i * 263) % 840), y = yTop + ((i * 397) % (yBot - yTop)) + Math.sin(lt * 3 + i) * 6; cbub(g, x, y, 0.75 + (i % 3) * 0.12, STRS[i % STRS.length], i, k); } };
const liveBadge = (g, x, y, lt) => { rrect(g, x, y, 130, 56, 12); fillStroke(g, '#e8262d', 5); text(g, 'LIVE', x + 65, y + 30, 36, '#fff', INK, 0); circle(g, x + 150, y + 28, 10); g.fillStyle = Math.floor(lt * 2) % 2 ? '#e8262d' : '#fff'; g.fill(); };
const medal = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); path(g, [[-40, -150], [-10, -40], [10, -40], [40, -150]], false); g.lineWidth = 26; g.strokeStyle = '#d62f33'; g.stroke(); circle(g, 0, 0, 62); fillStroke(g, '#ffd23a', 9); star5(g, 0, 0, 34, 0, '#fff3b0'); g.restore(); };
const flames = (g, cx, by, w, lt, a = 1) => { g.save(); g.globalAlpha = a; for (let i = 0; i < 9; i++) { const x = cx - w / 2 + (i + 0.5) * w / 9, h = 220 + 120 * Math.sin(lt * 9 + i * 1.7) + (i % 3) * 60;
  for (const [col, k] of [['#e8262d', 1], ['#ff8a2a', 0.72], ['#ffd23a', 0.45]]) { g.beginPath(); g.moveTo(x - 60 * k, by); g.quadraticCurveTo(x - 40 * k, by - h * k * 0.6, x + Math.sin(lt * 7 + i) * 20, by - h * k); g.quadraticCurveTo(x + 40 * k, by - h * k * 0.6, x + 60 * k, by); g.closePath(); g.fillStyle = col; g.fill(); } } g.restore(); };
const ringBg = (g, lf, col = ['#2a1d3a', '#5a2b3a']) => { grad(g, col[0], col[1]); speedLines(g, 540, 820, ls(lf), { a: 0.14 }); };
const xMark = (g, x, y, s, lt, at) => { if (lt < at) return; const k = popIn(lt, at); g.save(); g.translate(x, y); g.scale(k * s, k * s); line(g, -60, -60, 60, 60, 34, INK); line(g, 60, -60, -60, 60, 34, INK); line(g, -60, -60, 60, 60, 22, '#e8262d'); line(g, 60, -60, -60, 60, 22, '#e8262d'); g.restore(); };
const quote = (g, str, x, y, w, lt, at, tail = -80) => { const k = popIn(lt, at); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); const L = str.split('|'), h = 80 + L.length * 72; bubble(g, 0, 0, w * 1.15, h, tail, h / 2 + 50); L.forEach((l, i) => text(g, l, 0, (i - (L.length - 1) / 2) * 72, 60, INK, INK, 0)); g.restore(); };
const beltPanel = (g, w, h) => { g.clearRect(0, 0, w, h); const u = w / 400; g.save(); g.scale(u, u);
  rrect(g, 10, 50, 380, 60, 26); fillStroke(g, '#1b1a21', 6); ellipse(g, 200, 80, 90, 66); fillStroke(g, '#ffd23a', 8); ellipse(g, 200, 80, 64, 46); fillStroke(g, '#f2c230', 5); text(g, '57 KG', 200, 82, 36, '#7a1d1d', INK, 0);
  for (const x of [70, 330]) { circle(g, x, 80, 22); fillStroke(g, '#ffd23a', 5); } g.restore(); };

export const SHOTS_K = [
  // ---------- K1: 'Petarung lain, "Saya pilih-pilih lawan."' ----------
  { id: 'K1', set: 'gym', light: 'interior',
    world: () => ({ banner: 'PILIH|LAWAN', bannerCol: '#2f63c9' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.6, 1.8, 6.2], look: [0, 1.7, 0], fov: 40 }, { f: 105, pos: [0.1, 1.85, 4.6], look: [0, 1.75, 0], fov: 36 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 8 }),
    actors: (lf) => [person('fighterA', { expr: lf > W('K1', 'pilih-pilih') ? 'smug' : 'think', L: 'temple', R: 'hold', heldR: 'clip', blink: blinkAt(lf, 3), headTilt: q(4 * Math.sin(lf * 0.1), 1), ...idle(lf, 3) }, [0, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('K1', 'pilih-pilih')); tag(g, 'PETARUNG LAIN', 540, 260, 58, popIn(lt, 0.1));
      for (let i = 0; i < 3; i++) { const k = popIn(lt, 0.3 + i * 0.2); if (k <= 0) continue; const x = 220 + i * 320, y = 520; g.save(); g.translate(x, y); g.scale(k, k); g.rotate((i - 1) * 0.08); rrect(g, -110, -150, 220, 300, 20); fillStroke(g, '#fff3cf', 8); circle(g, 0, -40, 56); fillStroke(g, '#5a5a66', 6); rrect(g, -70, 30, 140, 90, 30); fillStroke(g, '#5a5a66', 6); text(g, '?', 0, -40, 70, '#fff', INK, 0); g.restore(); xMark(g, x, y, 0.9, lt, at + i * 0.15); }
      sticker(g, 'PILIH-PILIH...', 540, 820, 90, lt, at + 0.2, { fill: '#fff', rot: -0.05 }); },
  },
  // ---------- K2: 'KAJ, "Kalau sa, jangankan pilih-pilih, kasih semua juga sa layani" [laugh]' ----------
  { id: 'K2', set: 'gym', light: 'interior',
    world: () => ({ banner: 'SASANA|KAJ', bannerCol: '#b3242b' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.7, 7.2], look: [0, 1.6, 0], fov: 42 }, { f: W('K2', 'semua'), pos: [0, 1.8, 5.4], look: [0, 1.7, 0], fov: 38 }, { f: 193, pos: [0.4, 1.85, 4.4], look: [0, 1.75, 0], fov: 34 }], lf, { kicks: [{ f: W('K2', 'KAJ,'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 8 }),
    actors: (lf) => { const at = W('K2', 'KAJ,'), k = pop(lf, at, 10), all = lf >= W('K2', 'kasih'), lau = lf >= W('K2', 'layani') + 12;
      const out = [person('kaj', { expr: lau ? (Math.floor(lf / 5) % 2 ? 'laugh' : 'joy') : flap('K2', lf, 'talk', 'smug'), L: all ? 'spread' : 'hip', R: all ? 'spread' : 'point', blink: blinkAt(lf, 3), bob: lau ? q(Math.abs(Math.sin(lf * 0.6)) * 0.02, 3) : 0, ...(lau ? {} : idle(lf, 3)) }, [0, 0, 0], { sy: q(0.6 + 0.4 * k, 2), sx: q(1.3 - 0.3 * k, 2) })];
      if (all) [-2.6, -1.6, 1.6, 2.6].forEach((x, i) => out.push(person(i < 3 ? FOREIGN[i] : T.mkCrowd(5), { expr: 'shock', L: 'up', R: 'hang', blink: blinkAt(lf, i + 5) }, [x, 0, -2.2], { s: 0.9, res: 0.5 })));
      return out; },
    fx: (lf) => { const at = W('K2', 'KAJ,'); return lf >= at && lf < at + 14 ? [fx('b', T.fxBurst, [q((lf - at) / 14, 2)], [0, 0.6, -0.3], 1.8)] : []; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'KAJ', 540, 250, 70, popIn(lt, ls(W('K2', 'KAJ,'))));
      quote(g, 'SA LAYANI|SEMUA!', 760, 560, 400, lt, ls(W('K2', 'semua')), -140);
      if (lf >= W('K2', 'layani') + 12) for (let i = 0; i < 3; i++) sticker(g, 'HA!', 180 + i * 360, 900 + (i % 2) * 80, 100, lt, ls(W('K2', 'layani')) + 0.4 + i * 0.15, { fill: '#ffd23a', rot: -0.2 + i * 0.2 }); },
  },
  // ---------- K3: "Bayangkan, ada seorang petarung yang bukannya menghindari tantangan, malah seperti sedang menunggu orang datang untuk mengajaknya bertarung." ----------
  { id: 'K3', set: 'gym', light: 'interior',
    world: () => ({ banner: 'SIAPA|MAU?', bannerCol: '#2f63c9' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-3.2, 2.2, 7.4], look: [0, 1.5, 0], fov: 42 }, { f: 262, pos: [2.6, 1.9, 6.0], look: [0, 1.6, 0], fov: 40 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 0]), cinf: 6 }),
    actors: (lf) => { const w = lf >= W('K3', 'menunggu');
      return [person('kaj', { expr: w ? (Math.floor(lf / 40) % 2 ? 'smug' : 'neutral') : 'determined', L: 'cross', R: w ? 'hold' : 'cross', heldR: w ? 'sign:AYO!:#d62f33' : null, look: w ? q(Math.sin(lf * 0.06), 2) : 0, blink: blinkAt(lf, 3), bob: q(Math.abs(Math.sin(lf * 0.5)) * 0.008, 3) }, [0, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'BUKANNYA MENGHINDAR...', 540, 250, 52, popIn(lt, 0.4));
      if (lf >= W('K3', 'menunggu')) { const k = popIn(lt, ls(W('K3', 'menunggu'))); g.save(); g.translate(860, 560); g.scale(k, k); circle(g, 0, 0, 110); fillStroke(g, '#fff', 12); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, Math.cos(a) * 86, Math.sin(a) * 86, Math.cos(a) * 98, Math.sin(a) * 98, 6, INK); } line(g, 0, 0, Math.cos(lt * 6) * 80, Math.sin(lt * 6) * 80, 10, INK); line(g, 0, 0, Math.cos(lt * 0.5 - 1.5) * 55, Math.sin(lt * 0.5 - 1.5) * 55, 12, INK); g.restore();
        sticker(g, 'MENUNGGU LAWAN...', 540, 380, 78, lt, ls(W('K3', 'menunggu')) + 0.2, { fill: '#ffd23a', rot: -0.04 }); for (let i = 0; i < 3; i++) { const ph = (lt * 0.8 + i / 3) % 1; g.save(); g.globalAlpha = 1 - ph; text(g, '.', 700 + i * 30, 700 - ph * 40, 90, '#fff', INK, 10); g.restore(); } } },
  },
  // ---------- K4: "Inilah Jackson Karmela atau yang lebih dikenal dengan nama KAJ." ----------
  { id: 'K4', set: 'gym', light: 'interior',
    world: () => ({ banner: 'JEKSON|KARMELA', bannerCol: '#b3242b' }),
    cam: (lf) => { const at = W('K4', 'Karmela'); const c = camFromKeys([{ f: 0, pos: [0, 1.75, 5.6], look: [0, 1.7, 0], fov: 38 }, { f: at, pos: [0, 1.8, 4.4], look: [0, 1.75, 0], fov: 36 }, { f: at + 6, pos: [0, 1.85, 3.6], look: [0, 1.8, 0], fov: 32 }, { f: 140, pos: [0.3, 1.9, 3.2], look: [0, 1.82, 0], fov: 30 }], lf, { kicks: [{ f: at, a: 0.05 }] }); c.flash = lf >= at && lf < at + 5 ? 0.8 * (1 - (lf - at) / 5) : 0; return c; },
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.85, 0]), cinf: 10 }),
    actors: (lf) => [person('kaj', { expr: lf > W('K4', 'KAJ.') ? 'smug' : 'neutral', L: 'hang', R: lf > W('K4', 'KAJ.') ? 'thumb' : 'hang', blink: blinkAt(lf, 3), headTilt: lf > W('K4', 'KAJ.') ? -4 : 0, ...idle(lf, 3) }, [0, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'JEKSON KARMELA', 540, 260, 62, popIn(lt, ls(W('K4', 'Karmela')) - 0.2)); sticker(g, 'KAJ', 540, 420, 170, lt, ls(W('K4', 'KAJ.')), { fill: '#ffd23a', rot: -0.06, wob: 0.03 }); },
  },
  // ---------- K5: "Pria asal Papua ini bukan petarung sembarangan." — combo ----------
  { id: 'K5', set: 'gym', light: 'bright',
    world: () => ({ banner: 'PAPUA', bannerCol: '#b3242b' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [1.6, 1.4, 5.6], look: [0, 1.5, 0], fov: 40 }, { f: 95, pos: [-1.0, 1.5, 4.6], look: [0, 1.55, 0], fov: 37 }], lf, { kicks: [{ f: W('K5', 'sembarangan.'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 0]), cinf: 7 }),
    actors: (lf) => { const c = Math.floor(lf / 6) % 4; return [person('kajFight', { expr: c % 2 ? 'shout' : 'determined', L: c === 1 ? 'point' : 'fist', R: c === 3 ? 'point' : 'fist', ...kajGl, blink: blinkAt(lf, 3), bob: q(Math.abs(Math.sin(lf * 0.5)) * 0.02, 3) }, [0, 0, 0], { roll: q(c === 1 ? 0.05 : c === 3 ? -0.05 : 0, 2) })]; },
    fx: (lf) => { const at = W('K5', 'sembarangan.'); return lf >= at && lf < at + 14 ? [fx('b', T.fxBurst, [q((lf - at) / 14, 2)], [0, 1.0, 0.3], 1.6)] : []; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'ASAL PAPUA', 540, 260, 64, popIn(lt, ls(W('K5', 'Papua'))));
      sticker(g, 'BUKAN SEMBARANGAN!', 540, 420, 84, lt, ls(W('K5', 'sembarangan.')), { fill: '#e0383a', rot: -0.05, wob: 0.03 });
      for (let i = 0; i < 4; i++) { const ph = (lt * 2.5 + i * 0.25) % 1; if (ph < 0.2) { g.save(); g.globalAlpha = 1 - ph / 0.2; burst(g, 300 + (i % 2) * 480, 760 + (i >> 1) * 140, 60, 9, '#fff'); g.restore(); } } },
  },
  // ---------- K6: "Dia merupakan peraih medali emas Muay Thai PON." — podium ----------
  { id: 'K6', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); grad(g, '#ffd56a', '#ff8a3a'); speedLines(g, 540, 800, lt, { a: 0.25 }); },
    ov: (g, lf) => { const lt = ls(lf), et = ls(W('K6', 'emas'));
      for (const [x, h, col, n] of [[270, 260, '#c9ced8', '2'], [540, 400, '#ffd23a', '1'], [810, 180, '#d9925a', '3']]) { rrect(g, x - 130, 1380 - h, 260, h, 10); fillStroke(g, col, 10); text(g, n, x, 1380 - h + 70, 90, '#fff', INK, 12); }
      drawPerson2D(g, 'kajFight', { expr: lt > et ? 'beam' : 'proud', L: 'up', R: lt > et ? 'up' : 'hang', ...kajGl, blink: blinkAt(lf, 3) }, 540, 984, 0.62);
      if (lt >= et - 0.1) medal(g, 540, 720 + Math.sin(lt * 4) * 8, popIn(lt, et - 0.1) * 0.9);
      tag(g, 'MEDALI EMAS PON', 540, 250, 64, popIn(lt, et)); tag(g, 'MUAY THAI', 540, 370, 50, popIn(lt, ls(W('K6', 'Muay'))));
      if (lt > ls(W('K6', 'PON.'))) confetti(g, 540, 600, lt, ls(W('K6', 'PON.')), 70); },
  },
  // ---------- K7: "Tapi belakangan ini, namanya justru ramai dibicarakan karena ulah netizen Indonesia" — notifications ----------
  { id: 'K7', skip3d: true,
    bg: (g, lf) => { grad(g, '#8fd0ff', '#2f63c9'); speedLines(g, 540, 820, ls(lf), { a: 0.18 }); },
    ov: (g, lf) => { const lt = ls(lf), rt = ls(W('K7', 'ramai'));
      phone(g, 540, 820, 600, 1000); g.save(); rrect(g, 240, 320, 600, 1000, 46); g.clip(); g.fillStyle = '#2f63c9'; g.fillRect(240, 320, 600, 110); text(g, 'NOTIFIKASI', 540, 378, 44, '#fff', INK, 0);
      const N = ['KAJ disebut 999x', 'KAJ trending #1', 'KAJ lagi rame!', 'netizen: LAWAN KAJ', 'KAJ disebut lagi', 'KAJ KAJ KAJ'];
      N.forEach((s, i) => { const k = popIn(lt, rt - 0.5 + i * 0.22); if (k <= 0) return; g.save(); g.translate(540, 500 + i * 150 - Math.max(0, lt - 3) * 60); g.scale(k, k); rrect(g, -270, -60, 540, 120, 24); fillStroke(g, '#fff', 5, '#d5d9e2'); circle(g, -210, 0, 34); fillStroke(g, '#e8262d', 4); text(g, '!', -210, 2, 40, '#fff', INK, 0); text(g, s, -160, 2, 38, '#2a2a33', INK, 0, 'Poppins', 700, 'left'); g.restore(); }); g.restore();
      tag(g, 'RAMAI DIBICARAKAN', 540, 230, 58, popIn(lt, rt)); sticker(g, 'ULAH NETIZEN!', 540, 1640, 96, lt, ls(W('K7', 'netizen')), { fill: '#ffd23a', rot: -0.05, wob: 0.03 }); },
  },
  // ---------- K8: "yang hobi menjodoh-jodohkannya dengan petarung luar negeri." — matchmaking app ----------
  { id: 'K8', skip3d: true,
    bg: (g, lf) => { grad(g, '#ffb3d0', '#e86aa0'); },
    ov: (g, lf) => { const lt = ls(lf), mt = ls(W('K8', 'menjodoh-jodohkannya'));
      tag(g, 'DIJODOH-JODOHKAN', 540, 240, 60, popIn(lt, 0.05));
      for (const [x, who, rot] of [[300, 'kaj', -0.08], [780, FOREIGN[Math.floor(lt * 3) % 3], 0.08]]) { g.save(); g.translate(x, 760); g.rotate(rot); rrect(g, -200, -300, 400, 600, 34); fillStroke(g, '#fff', 10); g.save(); rrect(g, -180, -280, 360, 470, 24); g.clip(); g.fillStyle = '#dfe7f5'; g.fillRect(-180, -280, 360, 470); drawPerson2D(g, who, { expr: 'smug', L: 'hang', R: 'hang', blink: blinkAt(lf, 3) }, 0, 560, 0.75); g.restore(); text(g, who === 'kaj' ? 'KAJ' : 'LUAR NEGERI', 0, 240, 46, '#e8262d', INK, 0); g.restore(); }
      const k = popIn(lt, mt); g.save(); g.translate(540, 700); g.scale(0.7 + 0.3 * k + 0.05 * Math.sin(lt * 8), 0.7 + 0.3 * k + 0.05 * Math.sin(lt * 8)); g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-120, -30, -60, -120, 0, -60); g.bezierCurveTo(60, -120, 120, -30, 0, 50); fillStroke(g, '#e8262d', 10); g.restore();
      sticker(g, "IT'S A MATCH!", 540, 1210, 100, lt, mt + 0.25, { fill: '#fff', rot: -0.05, wob: 0.03 }); },
  },
  // ---------- K9: "Awalnya, semua ini cuma bermula dari komentar iseng [laugh]." — typing ----------
  { id: 'K9', skip3d: true,
    bg: (g, lf) => { grad(g, '#fff3cf', '#ffd56a'); },
    ov: (g, lf) => { const lt = ls(lf), kt = ls(W('K9', 'komentar')) - 0.3, msg = 'lawan KAJ wkwk', n = clamp(Math.floor((lt - kt) * 9), 0, msg.length);
      phone(g, 540, 860, 620, 1000); text(g, 'KOMENTAR', 540, 440, 46, '#2a2a33', INK, 0);
      rrect(g, 270, 1180, 540, 100, 40); fillStroke(g, '#eef1f6', 5, '#c9ced8'); text(g, msg.slice(0, n) + (Math.floor(lt * 3) % 2 ? '|' : ''), 300, 1232, 46, '#2a2a33', INK, 0, 'Poppins', 700, 'left');
      if (n >= msg.length) { const k = popIn(lt, kt + msg.length / 9 + 0.15); cbub(g, 540, 640, 1.0, 'lawan KAJ wkwk', 2, k); }
      g.save(); g.translate(760 + Math.sin(lt * 18) * 6, 1440); g.rotate(-0.4); ellipse(g, 0, 0, 70, 150); fillStroke(g, '#b9794e', 9); g.restore();
      tag(g, 'KOMENTAR ISENG', 540, 240, 60, popIn(lt, kt));
      if (lt > ls(W('K9', 'iseng')) + 0.1) for (let i = 0; i < 3; i++) sticker(g, 'HA', 200 + i * 340, 1640 + (i % 2) * 60, 90, lt, ls(W('K9', 'iseng')) + 0.2 + i * 0.15, { fill: '#ffd23a', rot: -0.2 + i * 0.2 }); },
  },
  // ---------- K10: "Netizen Indonesia mulai menyerbu live TikTok para petarung luar negeri." ----------
  { id: 'K10', skip3d: true,
    bg: (g, lf) => { grad(g, '#3a2a5a', '#1b1a40'); speedLines(g, 540, 820, ls(lf), { a: 0.18 }); },
    ov: (g, lf) => { const lt = ls(lf), st = ls(W('K10', 'menyerbu'));
      phone(g, 540, 860, 640, 1060); g.save(); rrect(g, 220, 330, 640, 1060, 46); g.clip(); grad(g, '#9ac6e8', '#e3eef8'); drawPerson2D(g, 'fighterB', { expr: lt > st + 0.6 ? 'shock' : 'smile', L: 'wave', R: 'hang', wv: q(lf * 0.4, 1), blink: blinkAt(lf, 4) }, 540, 1500, 1.0); g.restore();
      liveBadge(g, 250, 360, lt); commentRain(g, lt, st, 16, 500, 1300);
      tag(g, 'MENYERBU LIVE!', 540, 230, 62, popIn(lt, st)); },
  },
  // ---------- K11: "Ada yang lagi latihan, diserbu." ----------
  { id: 'K11', skip3d: true,
    bg: (g, lf) => { grad(g, '#6a4a3a', '#3a2a22'); },
    ov: (g, lf) => { const lt = ls(lf), dt = ls(W('K11', 'diserbu.'));
      const sw = Math.sin(lt * 9) * 0.12; g.save(); g.translate(760, 380); g.rotate(sw); line(g, 0, -200, 0, 0, 8, '#555'); rrect(g, -90, 0, 180, 420, 60); fillStroke(g, '#d62f33', 10); g.restore();
      drawPerson2D(g, 'fighterA', { expr: lt > dt ? 'shock' : 'determined', L: Math.floor(lf / 5) % 2 ? 'point' : 'fist', R: 'fist', heldL: 'glove', heldR: 'glove', blink: blinkAt(lf, 3) }, 420, 1300, 0.75);
      tag(g, 'LAGI LATIHAN...', 540, 230, 58, popIn(lt, 0.05)); commentRain(g, lt, dt - 0.1, 14, 300, 1300); },
  },
  // ---------- K12: "Lagi makan, diserbu." ----------
  { id: 'K12', skip3d: true,
    bg: (g, lf) => { grad(g, '#ffe2b8', '#f0b87a'); g.fillStyle = '#c98a4a'; g.fillRect(0, 1180, 1080, 740); },
    ov: (g, lf) => { const lt = ls(lf), dt = ls(W('K12', 'diserbu.'));
      drawPerson2D(g, 'fighterB', { expr: lt > dt ? 'shock' : (Math.floor(lf / 6) % 2 ? 'talkO' : 'smile'), L: 'lift', R: 'hang', blink: blinkAt(lf, 3) }, 540, 1360, 0.7);
      rrect(g, 160, 1120, 760, 70, 14); fillStroke(g, '#8a5a34', 10); g.beginPath(); g.arc(540, 1080, 130, 0, Math.PI); g.closePath(); fillStroke(g, '#fff', 9); ellipse(g, 540, 1080, 128, 30); fillStroke(g, '#f2c46a', 6); for (let i = 0; i < 5; i++) line(g, 470 + i * 30, 1070, 480 + i * 30, 960 - (i % 2) * 20, 6, '#f2c46a');
      tag(g, 'LAGI MAKAN...', 540, 230, 58, popIn(lt, 0.05)); commentRain(g, lt, dt - 0.1, 14, 300, 1300); },
  },
  // ---------- K13: "Bahkan ada yang lagi ulang tahun pun tetap kena." ----------
  { id: 'K13', skip3d: true,
    bg: (g, lf) => { grad(g, '#d9c8ff', '#b28cf0'); for (let i = 0; i < 8; i++) { const x = 80 + i * 130, y = 160 + (i % 2) * 40; line(g, x, y, x + 130, y + 30, 4, '#fff'); path(g, [[x + 30, y + 6], [x + 70, y + 16], [x + 50, y + 70]]); fillStroke(g, ['#e8262d', '#ffd23a', '#3fa35b', '#2f63c9'][i % 4], 4); } },
    ov: (g, lf) => { const lt = ls(lf), kt = ls(W('K13', 'kena.'));
      drawPerson2D(g, 'fighterC', { expr: lt > kt ? 'shock' : 'beam', L: 'up', R: 'hang', blink: blinkAt(lf, 3) }, 400, 1350, 0.72);
      g.save(); g.translate(400, 640); path(g, [[-60, 0], [0, -170], [60, 0]]); fillStroke(g, '#e8262d', 7); circle(g, 0, -176, 18); fillStroke(g, '#ffd23a', 5); g.restore();
      rrect(g, 600, 1040, 320, 200, 20); fillStroke(g, '#ffb3d0', 9); rrect(g, 640, 940, 240, 110, 16); fillStroke(g, '#fff3cf', 8); for (let i = 0; i < 4; i++) { line(g, 670 + i * 60, 940, 670 + i * 60, 880, 10, '#5fb0e8'); ellipse(g, 670 + i * 60, 862 + Math.sin(lt * 12 + i) * 3, 9, 16); fillStroke(g, '#ffd23a', 3); }
      tag(g, 'LAGI ULANG TAHUN...', 540, 330, 56, popIn(lt, 0.1)); commentRain(g, lt, kt - 0.1, 16, 420, 1300); sticker(g, 'TETAP KENA!', 540, 1660, 100, lt, kt + 0.2, { fill: '#ffd23a', rot: -0.05 }); },
  },
  // ---------- K14: 'Komentarnya selalu sama, "Lawan KAJ!"' — wall of text ----------
  { id: 'K14', skip3d: true,
    bg: (g, lf) => { grad(g, '#e0383a', '#8a1a22'); },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('K14', 'KAJ!')) - 0.4;
      for (let r = 0; r < 10; r++) { const k = popIn(lt, at + r * 0.05); if (k <= 0) continue; const y = 260 + r * 140, off = ((lt * 300 * (r % 2 ? 1 : -1)) % 700); g.save(); g.globalAlpha = 0.35 + 0.65 * (r === 5 ? 1 : 0.4); for (let c = -1; c < 3; c++) text(g, 'LAWAN KAJ!', c * 700 + off + 200, y, 96 * k, '#fff', INK, 14); g.restore(); }
      sticker(g, 'SELALU SAMA!', 540, 260, 110, lt, 0.3, { fill: '#ffd23a', rot: -0.06, wob: 0.03 }); },
  },
  // ---------- K15: 'Sampai-sampai para petarung luar negeri kebingungan, "Who is KAJ? Why does everyone keep telling me to fight KAJ?"' ----------
  { id: 'K15', set: 'street', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.6, 7.0], look: [0, 1.5, 0], fov: 42 }, { f: 229, pos: [0.4, 1.8, 4.8], look: [0, 1.7, 0], fov: 36 }], lf, { kicks: [{ f: W('K15', 'Who'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 6 }),
    actors: (lf) => { const wt = W('K15', 'Who'); return [
      person('fighterA', { expr: lf > wt ? (Math.floor(lf / 30) % 2 ? 'shock' : 'dazed') : 'think', L: lf > wt ? 'temple' : 'lift', R: 'lift', heldR: 'phone', look: q(Math.sin(lf * 0.1) * 0.6, 2), blink: blinkAt(lf, 3), headTilt: q(5 * Math.sin(lf * 0.08), 1), ...idle(lf, 3) }, [-0.9, 0, 0], {}),
      person('fighterB', { expr: lf > W('K15', 'fight') ? 'shock' : 'dazed', L: 'spread', R: 'spread', facing: -1, look: -0.5, blink: blinkAt(lf, 6), ...idle(lf, 6) }, [1.0, 0, -0.4], {})]; },
    ov: (g, lf) => { const lt = ls(lf), wt = ls(W('K15', 'Who'));
      tag(g, 'PETARUNG LUAR NEGERI', 540, 240, 54, popIn(lt, 0.3));
      quote(g, 'WHO IS|KAJ??', 330, 520, 380, lt, wt, 60);
      quote(g, 'WHY EVERYONE|SAY FIGHT KAJ?!', 740, 760, 520, lt, ls(W('K15', 'everyone')), -80);
      for (const [x, y, d] of [[140, 900, 0], [940, 420, 0.2], [880, 1100, 0.4]]) sticker(g, '?', x, y, 140, lt, wt + 0.3 + d, { fill: '#ffd23a', rot: 0.1, wob: 0.05 }); },
  },
  // ---------- K16: "Lama-lama, bukannya menghindar, mereka malah ikut menantang." ----------
  { id: 'K16', set: 'stage', light: 'bright',
    world: () => ({ screen: 'CALL OUT|KAJ!', screenCol: '#d62f33' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.0, 8.4], look: [0, 1.8, 0], fov: 44 }, { f: 126, pos: [0.3, 1.8, 6.0], look: [0, 1.6, 0], fov: 40 }], lf, { kicks: [{ f: W('K16', 'menantang.'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 0]), cinf: 5 }),
    actors: (lf) => { const ch = lf >= W('K16', 'menantang.') - 6;
      return FOREIGN.map((k, i) => person(k, { expr: ch ? (i % 2 ? 'shout' : 'determined') : 'nervous', L: ch ? 'hold' : 'hang', heldL: ch ? 'sign:KAJ!:#d62f33' : null, R: ch ? 'point' : 'hang', blink: blinkAt(lf, i + 3), bob: ch ? q(Math.abs(Math.sin(lf * 0.4 + i)) * 0.03, 3) : 0 }, [(i - 1) * 1.15, 0, i === 1 ? -0.8 : 0], {})); },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'BUKANNYA MENGHINDAR...', 540, 240, 54, popIn(lt, ls(W('K16', 'bukannya'))));
      sticker(g, 'IKUT MENANTANG!', 540, 400, 96, lt, ls(W('K16', 'menantang.')), { fill: '#ffd23a', rot: -0.05, wob: 0.03 }); },
  },
  // ---------- K17: 'Bahkan ada yang sampai mengibarkan bendera Indonesia sambil berteriak, "Indonesia!"' ----------
  { id: 'K17', set: 'stage', light: 'bright',
    world: () => ({ screen: 'INDONESIA!', screenCol: '#d62f33' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-1.0, 1.6, 6.0], look: [0, 1.7, 0], fov: 40 }, { f: 161, pos: [0.6, 1.75, 4.4], look: [0, 1.8, 0], fov: 35, roll: -2 }], lf, { kicks: [{ f: W('K17', 'Indonesia!'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 8 }),
    actors: (lf) => { const sh = lf >= W('K17', 'Indonesia!'); return [person('fighterA', { expr: sh ? 'shout' : 'joy', L: 'up', R: 'hang', blink: blinkAt(lf, 3), bob: q(Math.abs(Math.sin(lf * 0.4)) * 0.03, 3) }, [0, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf), bt = ls(W('K17', 'bendera')) - 0.2;
      if (lt > bt) { const k = popIn(lt, bt); g.save(); g.translate(380, 700); g.scale(k, k); line(g, 0, 0, 0, -460, 12, '#7a5a3a'); g.restore(); flagMP(g, 380, 240 + 460 * (1 - k), 300 * k, lt); }
      tag(g, 'BENDERA INDONESIA', 540, 240, 56, popIn(lt, ls(W('K17', 'bendera'))));
      sticker(g, 'INDONESIA!', 600, 400, 130, lt, ls(W('K17', 'Indonesia!')), { fill: '#fff', stroke: '#b3242b', rot: -0.06, wob: 0.04 });
      if (lt >= ls(W('K17', 'Indonesia!'))) confetti(g, 540, 700, lt, ls(W('K17', 'Indonesia!')), 60, { seed: 2 }); },
  },
  // ---------- K18: "Mungkin mereka sudah menyerah menghadapi serangan komentar netizen kita [laugh]." ----------
  { id: 'K18', skip3d: true,
    bg: (g, lf) => { grad(g, '#cfe6fb', '#7ab4e8'); },
    ov: (g, lf) => { const lt = ls(lf), mt = ls(W('K18', 'menyerah'));
      drawPerson2D(g, 'fighterA', { expr: 'dazed', L: 'up', R: 'hang', heldL: 'sign: :#ffffff', blink: blinkAt(lf, 3) }, 540, 1360, 0.7);
      for (let i = 0; i < 26; i++) { const k = popIn(lt, 0.1 + i * 0.05, 0.25); if (k <= 0) continue; const x = 140 + ((i * 211) % 800), y = 1340 - Math.floor(i / 5) * 95 + ((i * 37) % 30); cbub(g, x, y, 0.7, STRS[i % STRS.length], i, k); }
      if (lt > mt) { const k = popIn(lt, mt); g.save(); g.translate(720, 640); g.scale(k, k); line(g, 0, 0, 0, -300, 10, '#7a5a3a'); path(g, [[0, -300], [170 + Math.sin(lt * 8) * 14, -280], [160, -200], [0, -210]]); fillStroke(g, '#fff', 7); g.restore(); }
      sticker(g, 'MENYERAH!', 540, 260, 130, lt, mt + 0.1, { fill: '#fff', rot: -0.06, wob: 0.03 });
      if (lt > ls(W('K18', 'kita')) + 0.2) for (let i = 0; i < 3; i++) sticker(g, 'HA!', 200 + i * 340, 1700 + (i % 2) * 60, 90, lt, ls(W('K18', 'kita')) + 0.3 + i * 0.15, { fill: '#ffd23a', rot: -0.2 + i * 0.2 }); },
  },
  // ---------- K19: "Nah, yang bikin tambah menarik, KAJ sendiri justru tidak terlihat keberatan dengan banyaknya tantangan ini." ----------
  { id: 'K19', set: 'gym', light: 'interior',
    world: () => ({ banner: 'SASANA|KAJ', bannerCol: '#b3242b' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [1.4, 1.8, 6.6], look: [0, 1.6, 0], fov: 42 }, { f: 193, pos: [-0.6, 1.8, 4.8], look: [0, 1.7, 0], fov: 38 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 6 }),
    actors: (lf) => [person('kaj', { expr: lf > W('K19', 'keberatan') ? 'smug' : 'neutral', L: 'hip', R: 'lift', heldR: 'paper', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf), kt = ls(W('K19', 'keberatan')) - 0.3;
      if (lt > kt) { const len = clamp((lt - kt) / 1.2) * 1050; g.save(); rrect(g, 640, 560, 300, len, 8); fillStroke(g, '#fbfbf6', 7); g.save(); rrect(g, 640, 560, 300, len, 8); g.clip(); for (let i = 0; i < 24; i++) text(g, `${i + 1}. penantang`, 670, 610 + i * 44, 30, '#2a2a33', INK, 0, 'Poppins', 700, 'left'); g.restore(); g.restore(); }
      tag(g, 'TIDAK KEBERATAN', 540, 240, 60, popIn(lt, kt)); sticker(g, 'SANTAI...', 300, 420, 100, lt, kt + 0.6, { fill: '#ffd23a', rot: -0.08 }); },
  },
  // ---------- K20: 'KAJ, "Siapa saja boleh datang. Sa tra pilih-pilih lawan."' ----------
  { id: 'K20', set: 'gym', light: 'interior',
    world: () => ({ banner: 'SIAPA|SAJA!', bannerCol: '#2f63c9' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.3, 1.85, 4.2], look: [0, 1.8, 0], fov: 36 }, { f: 146, pos: [-0.2, 1.9, 3.4], look: [0, 1.85, 0], fov: 32 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.85, 0]), cinf: 10 }),
    actors: (lf) => [person('kaj', { expr: flap('K20', lf, 'talk', 'smug'), L: lf > W('K20', 'datang.') ? 'wave' : 'hip', wv: q(lf * 0.5, 1), R: 'thumb', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf); quote(g, 'SIAPA SAJA|BOLEH DATANG!', 560, 420, 560, lt, ls(W('K20', 'Siapa')), -60);
      sticker(g, 'SA TRA PILIH-PILIH!', 540, 1260, 80, lt, ls(W('K20', 'tra')), { fill: '#ffd23a', rot: -0.04, wob: 0.03 }); },
  },
  // ---------- K21: "Kalau begini terus, sepertinya KAJ harus segera membuka layanan pendaftaran pertandingan." ----------
  { id: 'K21', skip3d: true,
    bg: (g, lf) => { grad(g, '#e9eef6', '#b9c4d8'); g.fillStyle = '#c8b090'; g.fillRect(0, 1300, 1080, 620); },
    ov: (g, lf) => { const lt = ls(lf), pt = ls(W('K21', 'segera')) - 0.2, k = popIn(lt, pt);
      if (k > 0) { g.save(); g.translate(540, 560); g.scale(k, k); rrect(g, -440, -230, 880, 460, 30); fillStroke(g, '#1f7a45', 12); rrect(g, -410, -200, 820, 400, 20); fillStroke(g, 'rgba(0,0,0,0)', 5, '#fff'); text(g, 'PENDAFTARAN', 0, -100, 96, '#fff', INK, 12); text(g, 'PENANTANG KAJ', 0, 10, 70, '#ffd23a', INK, 10); text(g, 'BUKA 24 JAM', 0, 120, 56, '#fff', INK, 8); g.restore(); }
      drawPerson2D(g, 'kaj', { expr: 'smug', L: 'hip', R: 'thumb', blink: blinkAt(lf, 3) }, 540, 1420, 0.68);
      tag(g, 'KALAU BEGINI TERUS...', 540, 220, 54, popIn(lt, 0.1)); if (lt > pt + 0.6) sticker(g, 'OPEN!', 860, 900, 110, lt, pt + 0.6, { fill: '#e8262d', rot: 0.15, wob: 0.04 }); },
  },
  // ---------- K22: "Bayangkan, depan sasananya sudah seperti kantor pelayanan." — the queue ----------
  { id: 'K22', set: 'gym', light: 'interior',
    world: (lf) => ({ banner: 'LOKET|PENANTANG', bannerCol: '#1f7a45', queue: 'A-' + String(Math.min(347, 1 + Math.floor(Math.max(0, lf - 30) * 3))).padStart(3, '0') }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [3.6, 2.2, 8.4], look: [-2.0, 1.8, -3], fov: 44 }, { f: 131, pos: [1.2, 2.0, 7.0], look: [-3.0, 2.2, -5], fov: 42 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [-1, 1.6, -1]), cinf: 4 }),
    actors: (lf) => { const out = []; for (let i = 0; i < 8; i++) { const who = i % 3 === 0 ? FOREIGN[(i / 3) % 3] : T.mkCrowd(30 + i); out.push(person(who, { expr: ['neutral', 'think', 'dazed', 'smile'][i % 4], L: 'hang', R: 'lift', heldR: 'ticket', blink: blinkAt(lf, i + 30), look: -0.5, facing: -1, bob: q(Math.abs(Math.sin(lf * 0.2 + i)) * 0.01, 3) }, [2.8 - i * 0.9, 0, -1.8 + i * 0.35], { res: 0.5, s: 0.95 })); } return out; },
    ov: (g, lf) => { const lt = ls(lf); sticker(g, 'KANTOR PELAYANAN', 540, 300, 88, lt, ls(W('K22', 'kantor')), { fill: '#ffd23a', rot: -0.05 }); tag(g, 'SILAKAN AMBIL NOMOR', 540, 440, 46, popIn(lt, ls(W('K22', 'pelayanan.')))); },
  },
  // ---------- K23: "Salah satu nama yang sudah lebih dulu mencuri perhatian adalah Tofan." ----------
  { id: 'K23', set: 'gym', light: 'interior',
    world: (lf) => ({ banner: 'LOKET|PENANTANG', bannerCol: '#1f7a45', queue: lf >= W('K23', 'Tofan.') - 6 ? 'A-001' : 'A-000' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.8, 7.0], look: [0, 1.7, 0], fov: 40 }, { f: 129, pos: [0.4, 1.8, 4.8], look: [0.4, 1.7, 0], fov: 36 }], lf, { kicks: [{ f: W('K23', 'Tofan.'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0.4, 1.7, 0]), cinf: 7 }),
    actors: (lf) => { const tt = W('K23', 'Tofan.') - 8, x = lerp(4.5, 0.4, M.easeOut(rampf(lf, tt - 20, tt + 4)));
      const out = [person('tovan', { expr: lf > tt ? 'smug' : 'determined', L: lf > tt ? 'up' : 'hang', R: 'lift', heldR: 'ticket', facing: lf < tt ? -1 : 0, step: lf < tt + 4 && lf > tt - 20 ? q((lf / 10) % 1, 2) : 0, blink: blinkAt(lf, 4) }, [q(x, 3), 0, 0], {})];
      for (let i = 0; i < 4; i++) out.push(crowdP(40 + i, { expr: 'shock', L: 'hang', R: 'lift', heldR: 'ticket', look: 0.6, facing: 1 }, [-3.2 + i * 0.7, 0, -2.4], { s: 0.92 })); return out; },
    ov: (g, lf) => { const lt = ls(lf), tt = ls(W('K23', 'Tofan.')); tag(g, 'MENCURI PERHATIAN', 540, 240, 56, popIn(lt, ls(W('K23', 'mencuri'))));
      sticker(g, 'TOVAN', 540, 400, 150, lt, tt, { fill: '#ffd23a', rot: -0.06, wob: 0.03 }); tag(g, 'NOMOR A-001', 540, 560, 46, popIn(lt, tt + 0.3)); },
  },
  // ---------- K24: "Keduanya dikabarkan bakal memperebutkan sabuk kelas 57 kg." — face-off ----------
  { id: 'K24', set: 'gym', light: 'interior',
    world: () => ({ banner: 'KAJ vs TOVAN', bannerCol: '#b3242b' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.0, 7.6], look: [0, 1.6, 0], fov: 42 }, { f: 149, pos: [0, 1.8, 5.6], look: [0, 1.7, 0], fov: 38 }], lf, { kicks: [{ f: W('K24', '57'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 6 }),
    actors: (lf) => { const bt = W('K24', 'sabuk'), bk = pop(lf, bt - 4, 10); const out = [
      person('kajFight', { expr: 'determined', L: 'fist', R: 'fist', ...kajGl, facing: 1, look: 0.6, blink: blinkAt(lf, 3), ...idle(lf, 3) }, [-1.0, 0, 0], {}),
      person('tovan', { expr: 'determined', L: 'fist', R: 'fist', heldL: 'glove:#2f63c9', heldR: 'glove:#2f63c9', facing: -1, look: -0.6, blink: blinkAt(lf, 5), ...idle(lf, 5) }, [1.0, 0, 0], {})];
      if (bk > 0) out.push(panel('belt', 1.6 * bk + 0.01, 0.6 * bk + 0.01, beltPanel, [0, 2.75 + Math.sin(lf * 0.15) * 0.05, 0.3], { key: 'belt' + q(bk, 2) }));
      return out; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'KABARNYA...', 540, 240, 60, popIn(lt, ls(W('K24', 'dikabarkan'))));
      sticker(g, 'SABUK 57 KG', 540, 1250, 100, lt, ls(W('K24', '57')), { fill: '#ffd23a', rot: -0.04, wob: 0.03 }); if (lt > ls(W('K24', '57'))) for (let i = 0; i < 2; i++) { const ph = (lt * 1.5 + i * 0.5) % 1; g.save(); g.globalAlpha = 1 - ph; star5(g, 380 + i * 320, 380 - ph * 60, 30, lt * 3, '#ffe14d'); g.restore(); } },
  },
  // ---------- K25: "Tapi jangan salah, perjalanan KAJ juga bukan tanpa kekalahan." ----------
  { id: 'K25', set: 'gym', light: 'night',
    world: () => ({ banner: 'KEKALAHAN', bannerCol: '#1b1a40' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-2.0, 2.4, 6.0], look: [0, 1.4, 0], fov: 42 }, { f: 127, pos: [-0.8, 2.0, 4.6], look: [0, 1.5, 0], fov: 38 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.5, 0]), cinf: 7 }),
    lightAt: () => ({ hemi: 1.1 }),
    actors: (lf) => [person('kajFight', { expr: lf > W('K25', 'kekalahan.') ? 'nervous' : 'think', L: 'temple', R: 'hang', ...kajGl, look: -0.4, blink: blinkAt(lf, 3), headTilt: -6 }, [0, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf); spot(g, 540, -60, 540, 1300, 300, 0.4); tag(g, 'JANGAN SALAH...', 540, 240, 58, popIn(lt, 0.1)); sticker(g, 'PERNAH KALAH', 540, 400, 96, lt, ls(W('K25', 'kekalahan.')), { fill: '#9fd4ff', rot: -0.04 }); },
  },
  // ---------- K26: "Dia pernah dua kali kalah saat menghadapi Aziz Kalim." — scoreboard ----------
  { id: 'K26', skip3d: true,
    bg: (g, lf) => ringBg(g, lf),
    ov: (g, lf) => { const lt = ls(lf), dt = ls(W('K26', 'dua'));
      rrect(g, 90, 360, 900, 260, 30); fillStroke(g, '#0d0f18', 12); text(g, 'AZIZ CALIM', 300, 430, 54, '#ffd23a', INK, 0); text(g, 'KAJ', 780, 430, 54, '#ff5a4a', INK, 0); text(g, String(lt > dt ? 2 : lt > dt - 0.4 ? 1 : 0), 300, 540, 110, '#fff', INK, 0); text(g, '0', 780, 540, 110, '#fff', INK, 0); text(g, '-', 540, 540, 110, '#fff', INK, 0);
      drawPerson2D(g, 'azizC', { expr: 'smug', L: 'up', R: 'hang', heldL: 'glove:#2f63c9', heldR: 'glove:#2f63c9', blink: blinkAt(lf, 4) }, 300, 1360, 0.62);
      drawPerson2D(g, 'kajFight', { expr: lt > dt ? 'nervous' : 'determined', L: 'hang', R: 'hang', ...kajGl, blink: blinkAt(lf, 3), headTilt: lt > dt ? -8 : 0 }, 780, 1360, 0.62);
      xMark(g, 690, 740, 0.7, lt, dt - 0.4); xMark(g, 870, 740, 0.7, lt, dt);
      tag(g, 'AZIZ CALIM', 300, 1430 - 200, 40, popIn(lt, ls(W('K26', 'Aziz')))); sticker(g, '2X KALAH', 540, 240, 110, lt, dt + 0.1, { fill: '#fff', rot: -0.05 }); },
  },
  // ---------- K27: "Meski begitu, sepertinya hal tersebut tidak membuatnya berhenti menerima tantangan." ----------
  { id: 'K27', set: 'gym', light: 'interior',
    world: () => ({ banner: 'TIDAK|BERHENTI', bannerCol: '#b3242b' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.3, 5.4], look: [0, 1.6, 0], fov: 40 }, { f: 156, pos: [0.4, 1.4, 4.2], look: [0, 1.75, 0], fov: 36 }], lf, { kicks: [{ f: W('K27', 'berhenti'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 8 }),
    actors: (lf) => { const bt = W('K27', 'berhenti') - 6, up = lf >= bt, sq = up ? 1 - 0.2 * impact(lf, bt, 8) : 0.82;
      return [person('kajFight', { expr: up ? 'determined' : 'think', L: up ? 'fist' : 'temple', R: up ? 'up' : 'hang', ...kajGl, blink: blinkAt(lf, 3), ...(up ? idle(lf, 3) : {}) }, [0, 0, 0], { sy: q(sq, 2), sx: q(2 - sq, 2) })]; },
    fx: (lf) => { const at = W('K27', 'berhenti') - 6; return lf >= at && lf < at + 14 ? [fx('b', T.fxBurst, [q((lf - at) / 14, 2)], [0, 0.8, -0.3], 1.8)] : []; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'MESKI BEGITU...', 540, 240, 58, popIn(lt, 0.1)); sticker(g, 'TIDAK BERHENTI!', 540, 400, 100, lt, ls(W('K27', 'berhenti')), { fill: '#ffd23a', rot: -0.05, wob: 0.03 }); },
  },
  // ---------- K28: 'KAJ, "Sa pernah kalah, tapi bukan berarti sa berhenti. Kalau ko mau lawan, mari sudah."' ----------
  { id: 'K28', set: 'gym', light: 'interior',
    world: () => ({ banner: 'MARI|SUDAH!', bannerCol: '#b3242b' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-0.3, 1.85, 4.0], look: [0, 1.8, 0], fov: 36 }, { f: W('K28', 'mari'), pos: [0, 1.9, 3.3], look: [0, 1.85, 0], fov: 32 }, { f: 191, pos: [0.2, 1.9, 3.0], look: [0, 1.85, 0], fov: 30 }], lf, { kicks: [{ f: W('K28', 'mari'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.85, 0]), cinf: 10 }),
    actors: (lf) => { const mt = W('K28', 'mari'); return [person('kaj', { expr: lf > mt ? 'smug' : flap('K28', lf, 'talk', 'determined'), L: lf > mt ? 'wave' : 'hip', wv: q(lf * 0.6, 1), R: lf > W('K28', 'ko') ? 'point' : 'hang', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf); quote(g, 'SA PERNAH KALAH...', 560, 380, 560, lt, ls(W('K28', 'pernah')), -60); quote(g, 'TAPI SA|TRA BERHENTI!', 560, 620, 520, lt, ls(W('K28', 'berhenti.')), -60);
      sticker(g, 'MARI SUDAH!', 540, 1260, 120, lt, ls(W('K28', 'mari')), { fill: '#ffd23a', rot: -0.06, wob: 0.04 }); },
  },
  // ---------- K29: "Karena bagi KAJ, menang atau kalah itu urusan belakangan." ----------
  { id: 'K29', skip3d: true,
    bg: (g, lf) => ringBg(g, lf, ['#3d98e8', '#1b4a8a']),
    ov: (g, lf) => { const lt = ls(lf), mt = ls(W('K29', 'menang')), bt = ls(W('K29', 'belakangan.')) - 0.3;
      drawPerson2D(g, 'kaj', { expr: lt > bt ? 'smug' : 'neutral', L: 'spread', R: 'spread', blink: blinkAt(lf, 3) }, 540, 1400, 0.85);
      [['MENANG', '#3fa35b', -1], ['KALAH', '#e8262d', 1]].forEach(([s, col, d], i) => { const k = popIn(lt, mt + i * 0.25); if (k <= 0) return; const tt = clamp((lt - bt) / 0.8); const x = 540 + d * (260 + tt * 380), y = 560 - tt * 300 + tt * tt * 900; g.save(); g.translate(x, y); g.rotate(d * (0.1 + tt * 4)); g.scale(k * (1 - tt * 0.5), k * (1 - tt * 0.5)); rrect(g, -170, -90, 340, 180, 24); fillStroke(g, col, 10); text(g, s, 0, 4, 62, '#fff', INK, 10); g.restore(); });
      tag(g, 'BAGI KAJ...', 540, 230, 60, popIn(lt, 0.1)); sticker(g, 'URUSAN BELAKANGAN!', 540, 1660, 80, lt, bt + 0.4, { fill: '#ffd23a', rot: -0.04 }); },
  },
  // ---------- K30: "Yang penting, kalau ada yang mau bertarung, dia selalu siap." ----------
  { id: 'K30', set: 'gym', light: 'bright',
    world: () => ({ banner: 'SELALU|SIAP!', bannerCol: '#e8262d' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [1.6, 1.3, 5.6], look: [0, 1.6, 0], fov: 40 }, { f: 131, pos: [-0.4, 1.4, 4.2], look: [0, 1.7, 0], fov: 35, roll: 2 }], lf, { kicks: [{ f: W('K30', 'siap.'), a: 0.07 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 8 }),
    actors: (lf) => { const st = lf >= W('K30', 'siap.') - 4; return [person('kajFight', { expr: st ? 'shout' : 'determined', L: 'fist', R: st ? 'point' : 'fist', ...kajGl, blink: blinkAt(lf, 3), bob: q(Math.abs(Math.sin(lf * 0.45)) * 0.025, 3) }, [0, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf), st = ls(W('K30', 'siap.')) - 0.15; if (lt > st) flames(g, 540, 1920, 1300, lt, clamp((lt - st) / 0.3) * 0.55);
      tag(g, 'MAU BERTARUNG?', 540, 240, 60, popIn(lt, ls(W('K30', 'bertarung,'))));
      sticker(g, 'SELALU SIAP!', 540, 400, 130, lt, st + 0.1, { fill: '#ffd23a', rot: -0.06, wob: 0.04 }); if (lt > st && lt < st + 0.15) flash(g, 0.5); },
  },
  // ---------- K31: "Nah, sekarang pertanyaannya, siapa lagi petarung luar negeri yang berani berhadapan dengan si bengis dari timur ini?" ----------
  { id: 'K31', set: 'gym', light: 'night', tr: 'cut',
    world: () => ({ banner: '???', bannerCol: '#1b1a40' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.4, 9.0], look: [0, 1.6, 0], fov: 44 }, { f: W('K31', 'bengis'), pos: [0, 1.9, 5.2], look: [0, 1.75, 0], fov: 38 }, { f: 258, pos: [0.3, 1.9, 4.2], look: [0, 1.8, 0], fov: 34 }], lf, { kicks: [{ f: W('K31', 'bengis'), a: 0.07 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 7 }),
    lightAt: (lf) => ({ hemi: lf >= W('K31', 'bengis') ? 1.35 : 1.0 }),
    actors: (lf) => { const bt = W('K31', 'bengis'); const out = [person('kaj', { expr: lf > bt ? 'smug' : 'determined', L: lf > W('K31', 'siapa') ? 'wave' : 'cross', R: lf > W('K31', 'siapa') ? 'hip' : 'cross', wv: q(lf * 0.6, 1), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})];
      FOREIGN.forEach((k, i) => out.push(person(k, { expr: 'nervous', L: 'hang', R: 'hang', blink: blinkAt(lf, i + 6) }, [(i - 1) * 1.5, 0, -2.4], { tint: '#1a1a22', s: 0.95 }))); return out; },
    ov: (g, lf) => { const lt = ls(lf), st = ls(W('K31', 'siapa')), bt = ls(W('K31', 'bengis'));
      spot(g, 540, -60, 540, 1300, 300, lt > bt ? 0.5 : 0.25);
      tag(g, 'SIAPA LAGI YANG BERANI?', 540, 240, 52, popIn(lt, st));
      for (const [x, y, d] of [[180, 700, 0], [900, 640, 0.15], [540, 560, 0.3]]) sticker(g, '?', x, y, 140, lt, st + 0.3 + d, { fill: '#ffd23a', rot: 0.1, wob: 0.05 });
      sticker(g, 'SI BENGIS', 540, 1150, 130, lt, bt, { fill: '#e0383a', rot: -0.05, wob: 0.03 }); sticker(g, 'DARI TIMUR', 540, 1290, 96, lt, bt + 0.25, { fill: '#fff', rot: 0.03 });
      const tEnd = (sl('K31').b - sl('K31').a) / 30; if (lt > tEnd - 1.4) tag(g, 'TULIS DI KOMENTAR!', 540, 1660, 54, popIn(lt, tEnd - 1.4)); },
  },
];
