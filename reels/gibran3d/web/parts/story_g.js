// Gibran reel — all 24 shots (G1..G24). Timing slots come from plan.js (tools/gib_plan.py, cut on sentence starts of the ElevenLabs voice).
// Shot contract: see ../../NOTES.md. Everything is a pure function of the frame.
import { slot, camFromKeys, dist3, pop, rampf, impact, q, idle, blinkAt, M, lerp, clamp } from '../kit/shot.js';
import { person, card, fx, panel, T } from '../kit/actors.js';
import { wordT } from '../kit/words.js';
import * as street from '../sets/g_street.js';
import * as campus from '../sets/g_campus.js';
import * as kitchen from '../sets/g_kitchen.js';
import * as stage from '../sets/g_stage.js';
import * as balaikota from '../sets/g_balaikota.js';
export const SETS_G = { street, campus, kitchen, stage, balaikota };

// ---- helpers ----
const S_ = {}; const sl = (id) => S_[id] || (S_[id] = slot(id));
/** local frame of a spoken word inside shot `id` (first occurrence at/after the shot start, optional min time) */
const W = (id, word, after) => { const s = sl(id), w = wordT(word, after ?? s.start); return w ? Math.round((w.s - s.start) * 30) : 0; };
const ls = (lf) => lf / 30;
/** mouth flaps while a word is being spoken in the shot (talk <-> neutral every ~4 frames) */
import { WORDS } from '../words_data.js';
const speaking = (id, lf) => { const t = sl(id).start + lf / 30; return WORDS.some((w) => t >= w.s && t <= w.e); };
const flap = (id, lf, open = 'talk', shut = 'smile') => (speaking(id, lf) && Math.floor(lf / 4) % 2 === 0 ? open : shut);
/** draw a cast member straight onto the 2D overlay (for flat shots): feet at (x,y), s = px scale of the 600x1000 design */
const drawPerson2D = (g, who, o, x, y, s) => { g.save(); g.translate(x - 300 * s, y - 975 * s); g.scale(s, s); T.jkwFront(new T.Pen(g), who, o); g.restore(); };
const bigQ = (g, lt, at, x = 540, y = 700, size = 520) => sticker(g, '?', x, y, size, lt, at, { fill: '#ffd23a', sw: size * 0.09, rot: 0.08, wob: 0.03 });
const kidGib = { skin: '#efb07c', face: 'gib', shirt: '#e0383a', pants: '#2c3b6e', neat: '#1c1618', shoes: '#222' };
const gibPunkFlat = { ...T.CAST.gibPunk, mohawk: null, mohawkTip: null, neat: '#1c1618' };
const crowdP = (i, o, pos, extra = {}) => person(T.mkCrowd(i), o, pos, { res: 0.5, ...extra });
// throne card for G4
const throne = (p) => {
  const g = p.g, gold = '#e8b83a', red = '#b3242a';
  p.poly([[150, 980], [180, 600], [420, 600], [450, 980]], '#7a4a1a', 10);             // legs/base
  p.poly([[120, 640], [480, 640], [470, 700], [130, 700]], gold, 10);                    // seat edge
  p.poly([[160, 630], [180, 160], [300, 90], [420, 160], [440, 630]], gold, 12);         // back
  p.poly([[205, 600], [220, 210], [300, 160], [380, 210], [395, 600]], red, 8);          // cushion
  for (const x of [130, 470]) p.poly([[x - 40, 660], [x - 30, 460], [x + 30, 460], [x + 40, 660]], gold, 10); // arms
  p.ell(300, 110, 40, 40, '#ffe680', 8); star(p, 300, 110, 22);
};
const star = (p, x, y, r) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } p.poly(pts, '#d62f33', 3); };
const martabak = (p) => { for (let i = 0; i < 4; i++) { const y = 900 - i * 70; p.poly([[120, y], [480, y], [470, y - 60], [130, y - 60]], i % 2 ? '#e4a84c' : '#c98a3a', 9); p.stroke([[150, y - 30], [450, y - 30]], 8, '#7a3d1c'); } p.ell(300, 590, 160, 26, '#5a2e14', 6); };
const plane2D = (g, x, y, s, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  ellipse(g, 0, 0, 230, 52); fillStroke(g, '#f4f6fa', 10);
  path(g, [[-40, -10], [60, -10], [-80, -170], [-130, -170]]); fillStroke(g, '#e8262d', 9);
  path(g, [[-40, 10], [60, 10], [-80, 150], [-130, 150]]); fillStroke(g, '#d9dde6', 9);
  path(g, [[-180, -20], [-150, -20], [-200, -120], [-235, -120]]); fillStroke(g, '#e8262d', 8);
  for (let i = 0; i < 6; i++) { circle(g, -90 + i * 40, -14, 11); fillStroke(g, '#79b1d4', 4); }
  path(g, [[200, -18], [232, 0], [200, 18]]); fillStroke(g, '#79b1d4', 6);
  g.restore();
};
const flagRP = (g, x, y, w, t) => { flagMP(g, x, y, w, t); };
const spot = (g, x0, y0, x1, y1, w, a) => { g.save(); g.globalAlpha = a; const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,250,215,.9)'); gr.addColorStop(1, 'rgba(255,250,215,.15)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - 20, y0); g.lineTo(x0 + 20, y0); g.lineTo(x1 + w, y1); g.lineTo(x1 - w, y1); g.closePath(); g.fill(); g.restore(); };

const foodBowl = (g) => { g.beginPath(); g.arc(0, 10, 80, 0, Math.PI); g.closePath(); fillStroke(g, '#e8262d', 8); ellipse(g, 0, 8, 78, 46); fillStroke(g, '#fbfbf6', 7); for (const [x, y] of [[-24, -6], [18, -14], [4, 14]]) { circle(g, x, y, 12); fillStroke(g, '#3fa35b', 4); } };
const foodMartabak = (g) => { for (let i = 0; i < 3; i++) { rrect(g, -80, 40 - i * 36, 160, 34, 8); fillStroke(g, i % 2 ? '#e4a84c' : '#c98a3a', 7); } line(g, -60, -30, 60, -30, 6, '#7a3d1c'); };
const foodSate = (g) => { for (const dx of [-30, 0, 30]) { line(g, dx - 40, 70, dx + 30, -80, 6, '#a8743a'); for (let i = 0; i < 3; i++) { circle(g, dx - 18 + i * 16, 28 - i * 36, 16); fillStroke(g, '#8a3d1c', 5); } } };
const thought = (g) => { for (const [x, y, r] of [[-50, 60, 12], [-20, 30, 20]]) { circle(g, x, y, r); fillStroke(g, '#fff', 6); } g.beginPath(); for (const [x, y, r] of [[-40, -30, 46], [10, -50, 56], [60, -24, 44], [20, 0, 46], [-30, 4, 36]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } fillStroke(g, '#fff', 7); g.save(); g.beginPath(); for (const [x, y, r] of [[-40, -30, 40], [10, -50, 50], [60, -24, 38], [20, 0, 40], [-30, 4, 30]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fillStyle = '#fff'; g.fill(); g.restore(); text(g, '!', 10, -24, 80, '#e8262d', INK, 0); };

export const SHOTS_G = [
  // ---------- G1: "Kalian tahu enggak? [laughs]" — punk Gibran close, laughing ----------
  { id: 'G1', set: 'street', light: 'bright',
    world: () => ({}),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.5, 1.75, 4.2], look: [0, 1.65, 0], fov: 40 }, { f: 26, pos: [0.15, 1.85, 3.0], look: [0, 1.75, 0], fov: 34 }, { f: 62, pos: [0, 1.9, 2.6], look: [0, 1.8, 0], fov: 32, roll: -2 }], lf, { kicks: [{ f: W('G1', 'enggak?'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.85, 0]), cinf: 10 }),
    actors: (lf) => { const lau = lf >= 30; const pp = pop(lf, 0, 10);
      return [person('gibPunk', { expr: lau ? (Math.floor(lf / 5) % 2 ? 'laugh' : 'joy') : flap('G1', lf, 'talk', 'smug'), L: lau ? 'belly' : 'point', R: lau ? 'belly' : 'hip', blink: blinkAt(lf, 3), bob: lau ? q(Math.abs(Math.sin(lf * 0.6)) * 0.02, 3) : 0, headTilt: lau ? q(4 * Math.sin(lf * 0.5), 1) : 0 }, [0, 0, 0], { sy: q(0.6 + 0.4 * pp, 2), sx: q(1.3 - 0.3 * pp, 2) })]; },
    fx: (lf) => lf < 14 ? [fx('b', T.fxBurst, [q(lf / 14, 2)], [0, 0.6, -0.4], 1.6)] : [],
    ov: (g, lf) => { const lt = ls(lf); bigQ(g, lt, ls(W('G1', 'enggak?')), 820, 420, 260); if (lf >= 30) { sticker(g, 'HA', 230, 520, 110, lt, 1.0, { fill: '#ffd23a', rot: -0.25 }); sticker(g, 'HA!', 300, 660, 90, lt, 1.25, { fill: '#ffd23a', rot: -0.1 }); } },
  },
  // ---------- G2: "Dulu ada seorang anak muda yang penampilannya mirip anak punk." ----------
  { id: 'G2', set: 'street', light: 'bright',
    world: () => ({}),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-3.2, 1.4, 6.5], look: [-2.2, 1.2, 0], fov: 42 }, { f: 102, pos: [1.0, 1.5, 5.2], look: [1.2, 1.3, 0], fov: 38 }], lf, { kicks: [{ f: W('G2', 'punk.'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [lerp(-3, 1.4, lf / 102), 1.6, 0.6]), cinf: 7 }),
    actors: (lf) => { const x = lerp(-3.4, 1.4, M.smooth(lf / 95)), stp = lf < 92 ? q((lf / 16) % 1, 2) : 0;
      return [person('gibPunk', { expr: lf > W('G2', 'punk.') ? 'smug' : 'determined', L: 'hang', R: lf > W('G2', 'punk.') ? 'thumb' : 'hang', step: stp, blink: blinkAt(lf, 3), ...idle(lf, 3) }, [x, 0, 0.6], {}),
        crowdP(2, { expr: 'nervous', facing: -1, look: -0.6 }, [3.6, 0, -1.4]), crowdP(5, { expr: 'shock', facing: -1, look: -0.5, blink: blinkAt(lf, 5) }, [4.6, 0, -1.0])]; },
    ov: (g, lf) => { const lt = ls(lf); const a = popIn(lt, ls(W('G2', 'Dulu'))); if (a > 0) { g.save(); g.translate(540, 300); g.scale(a, a); nameTag(g, 'DULU...', 0, 0, 60); g.restore(); }
      sticker(g, 'PUNK!', 760, 640, 150, lt, ls(W('G2', 'punk.')), { fill: '#e0383a', rot: -0.12, wob: 0.04 }); },
  },
  // ---------- G3: "Rambutnya bergaya mohawk." — the mohawk springs up ----------
  { id: 'G3', set: 'street', light: 'bright',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.2, 2.0, 3.2], look: [0, 1.95, 0], fov: 38 }, { f: 51, pos: [0, 2.15, 3.0], look: [0, 2.1, 0], fov: 36, roll: 2 }], lf, { kicks: [{ f: W('G3', 'mohawk.'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.9, 0]), cinf: 12 }),
    actors: (lf) => { const at = W('G3', 'mohawk.'), on = lf >= at, k = pop(lf, at, 8, 2.6);
      return [person(on ? 'gibPunk' : gibPunkFlat, { expr: on ? 'proud' : 'think', look: on ? 0 : -0.6, L: 'hang', R: on ? 'thumb' : 'temple', blink: blinkAt(lf, 3), headTilt: on ? 0 : -4 }, [0, 0, 0], { sy: on ? q(0.85 + 0.15 * k, 2) : 1 })]; },
    fx: (lf) => { const at = W('G3', 'mohawk.'); return lf >= at && lf < at + 18 ? [fx('st', T.fxStars, [q((lf - at) / 18, 2)], [0, 1.6, 0.2], 1.0)] : []; },
    ov: (g, lf) => { const lt = ls(lf); sticker(g, 'MOHAWK!', 540, 330, 130, lt, ls(W('G3', 'mohawk.')) + 0.05, { fill: '#ffd23a', rot: -0.06, wob: 0.03 }); },
  },
  // ---------- G4: "Tapi siapa sangka, suatu hari nanti dia akan duduk di kursi Wakil Presiden Indonesia." ----------
  { id: 'G4', set: 'palace', light: 'bright',
    world: () => ({ flagWind: 1 }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-1.2, 1.6, 7.6], look: [0, 1.5, 0], fov: 42 }, { f: 90, pos: [0.4, 1.8, 6.4], look: [0.6, 1.7, -0.6], fov: 40 }, { f: 167, pos: [1.2, 2.0, 5.0], look: [1.0, 2.0, -0.8], fov: 36 }], lf, { kicks: [{ f: W('G4', 'duduk'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0.8, 1.8, -0.7]), cinf: 6 }),
    actors: (lf) => { const rise = M.back(rampf(lf, W('G4', 'sangka,') - 6, W('G4', 'sangka,') + 12)), hop = W('G4', 'duduk');
      const jt = rampf(lf, hop - 6, hop + 8), onC = lf >= hop + 8;
      const x = lf < hop - 6 ? lerp(-3.2, -0.6, M.smooth(lf / Math.max(1, hop - 6))) : lerp(-0.6, 1.05, jt);
      const y = lf < hop - 6 ? 0 : onC ? 0.62 : 0.62 * jt + 1.4 * Math.sin(Math.PI * jt);
      const stp = lf < hop - 6 ? q((lf / 16) % 1, 2) : 0;
      return [card('throne', throne, [1.05, q(-3 + 3 * rise, 3), -1.05], 1.25, { blob: true, shadow: true }),
        person('gibPunk', { expr: onC ? 'smug' : 'determined', L: onC ? 'hip' : 'hang', R: onC ? 'thumb' : 'hang', step: stp, blink: blinkAt(lf, 3), ...idle(lf, 3) }, [q(x, 3), q(y, 3), -0.7], { ground: y > 0.3 ? 0.62 : 0 })]; },
    fx: (lf) => { const at = W('G4', 'Presiden'); return lf >= at && lf < at + 20 ? [fx('stars', T.fxStars, [q((lf - at) / 20, 2)], [1.0, 1.9, -0.5], 1.4)] : []; },
    ov: (g, lf) => { const lt = ls(lf); const a = popIn(lt, ls(W('G4', 'Presiden')) - 0.2); if (a > 0) { g.save(); g.translate(540, 300); g.scale(a, a); nameTag(g, 'KURSI WAKIL PRESIDEN', 0, 0, 50); g.restore(); } },
  },
  // ---------- G5: "Orang tersebut adalah Gibran Rakabuming Raka." — reveal ----------
  { id: 'G5', set: 'palace', light: 'bright',
    world: () => ({ flagWind: 1 }),
    cam: (lf) => { const at = W('G5', 'Gibran'); const c = camFromKeys([{ f: 0, pos: [0, 1.7, 6.0], look: [0, 1.6, 0], fov: 40 }, { f: at, pos: [0, 1.75, 4.6], look: [0, 1.65, 0], fov: 38 }, { f: at + 6, pos: [0, 1.8, 4.0], look: [0, 1.7, 0], fov: 33 }, { f: 99, pos: [0.4, 1.85, 3.6], look: [0, 1.75, 0], fov: 31 }], lf, { kicks: [{ f: at, a: 0.05 }] }); c.flash = lf >= at && lf < at + 5 ? 0.8 * (1 - (lf - at) / 5) : 0; return c; },
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 9 }),
    actors: (lf) => { const at = W('G5', 'Gibran'); const shown = lf >= at;
      return [person(shown ? 'gibSuitBare' : { ...T.CAST.gibSuitBare, shirt: '#2a2a33', pants: '#2a2a33' }, { expr: shown ? (lf > at + 20 ? 'beam' : 'proud') : 'neutral', L: shown ? 'wave' : 'hang', R: 'hang', wv: q(lf * 0.45, 1), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], { tint: shown ? '#ffffff' : '#222222' })]; },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('G5', 'Gibran')); const a = popIn(lt, at + 0.05);
      if (a > 0) { g.save(); g.translate(540, 300); g.scale(a, a); nameTag(g, 'GIBRAN', 0, 0, 78); g.restore(); const b = popIn(lt, at + 0.45); if (b > 0) { g.save(); g.translate(540, 420); g.scale(b, b); nameTag(g, 'RAKABUMING RAKA', 0, 0, 48); g.restore(); } }
      confetti(g, 540, 900, lt, ls(W('G5', 'Raka.')), 70); },
  },
  // ---------- G6: "Gibran lahir di Solo pada 1 Oktober 1987." — flat: calendar + baby ----------
  { id: 'G6', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#ffd56a'); gr.addColorStop(1, '#ff8a3a'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); speedLines(g, 540, 760, lt, { a: 0.28 }); drawCloud(g, 200 + lt * 30, 260, 1.0, 3, 0.9); drawCloud(g, 900 - lt * 25, 1180, 0.8, 5, 0.8); },
    ov: (g, lf) => { const lt = ls(lf); const tS = ls(W('G6', 'Solo')), tO = ls(W('G6', 'Oktober')) - 0.25;
      const a = popIn(lt, tS); if (a > 0) { g.save(); g.translate(540, 250); g.scale(a, a); nameTag(g, 'LAHIR DI SOLO', 0, 0, 62); g.restore(); }
      calendar(g, 540, 720, 0.95, lt, { month: 'OKTOBER', big: 1, small: '1987', at: tO });
      const b = popIn(lt, 0.15); if (b > 0) drawPerson2D(g, 'gibBaby', { expr: Math.floor(lf / 10) % 2 ? 'beam' : 'joy', L: 'wave', R: 'up', wv: q(lf * 0.5, 1), blink: blinkAt(lf, 3), bob: q(Math.abs(Math.sin(lf * 0.3)) * 0.02, 3) }, 250, 1380, 0.5 * b);
      if (lt > tO + 0.4) confetti(g, 540, 700, lt, tO + 0.4, 50, { seed: 4 }); },
  },
  // ---------- G7: "Dia merupakan anak pertama dari Joko Widodo." ----------
  { id: 'G7', set: 'street', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.6, 1.45, 5.6], look: [0, 1.25, -1.2], fov: 40 }, { f: 88, pos: [-0.2, 1.4, 4.6], look: [0, 1.2, -1.2], fov: 37 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.4, -1.2]), cinf: 7 }),
    actors: (lf) => { const wv = lf >= W('G7', 'Widodo.') - 6;
      return [person('jkw', { expr: wv ? 'beam' : 'smile', L: wv ? 'wave' : 'hang', R: 'hang', wv: q(lf * 0.5, 1), blink: blinkAt(lf, 5), facing: 1, look: 0.4, ...idle(lf, 5) }, [-0.75, 0, -1.3], {}),
        person(kidGib, { expr: lf > W('G7', 'pertama') ? 'joy' : 'smile', L: 'up', R: 'hang', blink: blinkAt(lf, 3), facing: -1, look: -0.4, bob: q(Math.abs(Math.sin(lf * 0.4)) * 0.03, 3) }, [0.6, 0, -1.1], { s: 0.66 })]; },
    ov: (g, lf) => { const lt = ls(lf); const a = popIn(lt, ls(W('G7', 'pertama')) - 0.1); if (a > 0) { g.save(); g.translate(720, 700); g.scale(a, a); nameTag(g, 'ANAK PERTAMA', 0, 0, 44); g.restore(); }
      const b = popIn(lt, ls(W('G7', 'Joko'))); if (b > 0) { g.save(); g.translate(420, 300); g.scale(b, b); nameTag(g, 'JOKO WIDODO', 0, 0, 56); g.restore(); } },
  },
  // ---------- G8: "Saat muda, penampilannya sempat mencuri perhatian karena rambutnya yang nyentrik." ----------
  { id: 'G8', set: 'street', light: 'bright',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.5, 8.0], look: [0, 1.4, 0], fov: 44 }, { f: 150, pos: [0, 1.6, 5.4], look: [0, 1.55, 0.4], fov: 40 }], lf, { kicks: [{ f: W('G8', 'nyentrik.'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, lerp(-1, 1.2, lf / 150)]), cinf: 6 }),
    actors: (lf) => { const turn = lf >= W('G8', 'mencuri'), z = lerp(-1.2, 1.2, M.smooth(lf / 140)), out = [];
      out.push(person('gibPunk', { expr: 'smug', L: 'hang', R: 'hip', step: q((lf / 16) % 1, 2), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, q(z, 3)], {}));
      const P = [[-2.6, -0.4], [-2.0, -1.8], [2.4, -0.6], [2.9, -1.9], [-3.3, 1.0], [3.4, 0.8]];
      P.forEach(([x, zz], i) => out.push(crowdP(i + 3, { expr: turn ? (i % 2 ? 'shock' : 'dazed') : 'neutral', facing: turn ? (x < 0 ? 1 : -1) : 0, look: turn ? (x < 0 ? 0.7 : -0.7) : 0, L: turn && i % 3 === 0 ? 'point' : 'hang', blink: blinkAt(lf, i + 4), bob: turn ? q(impact(lf, W('G8', 'mencuri'), 8) * 0.03, 3) : 0 }, [x, 0, zz], { flip: x > 0 && turn && i % 3 === 0 })));
      return out; },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('G8', 'mencuri')), bt = ls(W('G8', 'nyentrik.'));
      for (const [x, y, d] of [[180, 760, 0], [900, 720, 0.12], [240, 940, 0.24], [860, 980, 0.3]]) sticker(g, '!', x, y, 120, lt, at + d, { fill: '#ffd23a', rot: 0.1 });
      sticker(g, 'NYENTRIK!', 540, 340, 120, lt, bt, { fill: '#e0383a', rot: -0.05, wob: 0.03 }); },
  },
  // ---------- G9: "Namun, di balik penampilannya itu, Gibran punya perjalanan hidup yang cukup menarik." ----------
  { id: 'G9', set: 'street', light: 'golden',
    world: () => ({ road: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-6.5, 1.6, 6.2], look: [-4.6, 1.4, 0.8], fov: 42 }, { f: 173, pos: [2.0, 1.8, 6.4], look: [2.4, 1.5, 0.8], fov: 40 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [lerp(-5, 2.6, lf / 173), 1.6, 1.0]), cinf: 6 }),
    actors: (lf) => [person('gibPunk', { expr: lf > W('G9', 'perjalanan') ? 'determined' : 'think', L: 'hang', R: 'hang', facing: 1, look: 0.6, step: q((lf / 16) % 1, 2), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [q(lerp(-5.2, 2.6, lf / 173), 3), 0, 1.0], {})],
    fx: (lf) => [0, 1, 2].map((i) => fx('leaf' + i, T.fxLeaf, [['#d9822b', '#c4452c', '#e6b13a'][i]], [q(-6 + ((lf * 0.05 + i * 2.6) % 10), 2), q(2.6 - ((lf * 0.012 + i * 0.4) % 2.4), 2), 0.2 + i * 0.4], 0.14, { roll: q(lf * 0.1 + i, 1) })),
    ov: (g, lf) => { const lt = ls(lf); sticker(g, 'CUKUP MENARIK!', 540, 330, 96, lt, ls(W('G9', 'menarik.')), { fill: '#ffd23a', rot: -0.05 }); },
  },
  // ---------- G10: "Setelah menyelesaikan pendidikan di luar negeri," ----------
  { id: 'G10', set: 'campus', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.4, 0.9, 6.2], look: [0, 2.6, -4], fov: 46 }, { f: 71, pos: [0, 1.2, 4.6], look: [0, 2.2, -2], fov: 42 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 5 }),
    actors: (lf) => { const up = lf >= W('G10', 'pendidikan');
      return [person('gibStudent', { expr: up ? 'joy' : 'smile', L: up ? 'lift' : 'hang', R: 'hang', heldL: 'diploma', blink: blinkAt(lf, 3), bob: up ? q(Math.abs(Math.sin(lf * 0.4)) * 0.03, 3) : 0 }, [0, 0, 0], {}),
        crowdP(8, { expr: 'beam', L: 'up', R: 'up', blink: blinkAt(lf, 8) }, [-2.2, 0, -1.6]), crowdP(9, { expr: 'joy', L: 'wave', wv: q(lf * 0.5, 1) }, [2.3, 0, -1.4])]; },
    ov: (g, lf) => { const lt = ls(lf); const a = popIn(lt, ls(W('G10', 'negeri,')) - 0.3); if (a > 0) { g.save(); g.translate(540, 300); g.scale(a, a); nameTag(g, 'LUAR NEGERI', 0, 0, 62); g.restore(); } confetti(g, 540, 1000, lt, ls(W('G10', 'pendidikan')), 40); },
  },
  // ---------- G11: "dia kembali ke Indonesia dan mulai merintis bisnis kuliner." — flat: plane home + food ----------
  { id: 'G11', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#3d98e8'); gr.addColorStop(1, '#cfeaff'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      for (let i = 0; i < 6; i++) drawCloud(g, ((i * 260 - lt * 420) % 1500 + 1500) % 1500 - 200, 300 + i * 230, 0.7 + (i % 3) * 0.25, i + 2, 0.95); },
    ov: (g, lf) => { const lt = ls(lf), tk = ls(W('G11', 'kuliner.')) - 0.3, fly = clamp(lt / Math.max(0.5, tk - 0.2));
      if (lt < tk + 0.3) { streaks(g, 640, 980, lt, { a: 0.35, dir: 1 }); plane2D(g, lerp(-200, 1250, M.smooth(fly)), 800 - Math.sin(fly * Math.PI) * 120, 1.0, -0.08 + fly * 0.16); }
      const a = popIn(lt, 0.5); if (a > 0) { g.save(); g.translate(540, 300); g.scale(a, a); nameTag(g, 'PULANG KE INDONESIA', 0, 0, 52); g.restore(); }
      if (lt > 0.6) flagMP(g, 820, 520, 180, lt);
      if (lt >= tk) { const icons = [foodBowl, foodMartabak, foodSate];
        icons.forEach((fn, i) => { const k = popIn(lt, tk + i * 0.12); if (k <= 0) return; g.save(); g.translate(300 + i * 240, 1120); g.scale(k, k); circle(g, 0, 0, 120); fillStroke(g, '#fff3cf', 10); fn(g); g.restore(); });
        sticker(g, 'BISNIS KULINER', 540, 860, 100, lt, tk + 0.3, { fill: '#ffd23a', rot: -0.04 }); } },
  },
  // ---------- G12: "Pada tahun 2010, Gibran mendirikan usaha catering bernama Chili Pari." ----------
  { id: 'G12', set: 'kitchen', light: 'interior', sky: false,
    cam: (lf) => { const at = W('G12', 'Chili'); return camFromKeys([{ f: 0, pos: [0.6, 1.7, 3.6], look: [0, 1.6, -2.2], fov: 40 }, { f: at - 8, pos: [0.3, 1.8, 4.6], look: [0, 1.9, -2.4], fov: 42 }, { f: at + 10, pos: [0, 2.5, 8.6], look: [0, 2.8, -3.6], fov: 48 }, { f: 150, pos: [0, 2.5, 8.2], look: [0, 2.75, -3.6], fov: 46 }], lf, { kicks: [{ f: W('G12', '2010,'), a: 0.04 }] }); },
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, -1.3]), cinf: 5 }),
    actors: (lf) => [person('gibChef', { expr: flap('G12', lf, 'talk', 'beam'), L: 'hang', R: 'out', heldR: 'spatula', blink: blinkAt(lf, 3), tilt: q(3 * Math.sin(lf * 0.3), 1), ...idle(lf, 3) }, [-0.2, 0, -1.3], {})],
    fx: (lf) => [-3.6, -1.2, 1.2, 3.6].map((x, i) => fx('steam' + i, T.fxPuff, [q(((lf / 30) * 0.7 + i * 0.27) % 1, 2)], [x, q(1.2 + (((lf / 30) * 0.7 + i * 0.27) % 1) * 0.6, 2), -2.6], 0.7, { alpha: 0.8 })),
    ov: (g, lf) => { const lt = ls(lf); calendar(g, 830, 560, 0.42, lt, { month: 'TAHUN', big: '2010', at: ls(W('G12', '2010,')) - 0.3 });
      const a = popIn(lt, ls(W('G12', 'catering'))); if (a > 0) { g.save(); g.translate(330, 300); g.scale(a, a); nameTag(g, 'USAHA CATERING', 0, 0, 50); g.restore(); } },
  },
  // ---------- G13: "Tak berhenti di situ, dia juga mengembangkan bisnis martabak yang dikenal dengan nama Markobar." ----------
  { id: 'G13', set: 'street', light: 'night',
    world: () => ({ stall: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [2.4, 2.0, 8.6], look: [0, 1.7, -2.4], fov: 44 }, { f: W('G13', 'martabak'), pos: [0.8, 2.0, 7.4], look: [0, 1.7, -2.4], fov: 42 }, { f: 172, pos: [0, 2.2, 7.8], look: [0, 1.9, -2.4], fov: 44 }], lf, { kicks: [{ f: W('G13', 'Markobar.'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, -2.2]), cinf: 7 }),
    lightAt: () => ({ hemi: 1.1 }),
    actors: (lf) => { const at = W('G13', 'martabak'), k = pop(lf, at, 10);
      const out = [person('gibChef', { expr: lf > at ? 'beam' : 'determined', L: 'hang', R: Math.floor(lf / 8) % 2 ? 'out' : 'lift', heldR: 'spatula', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0.2, 0, -3.5], {})];
      if (k > 0) out.push(card('martabak', martabak, [-0.8, 1.12, -2.0], q(0.45 * k, 3), { order: 4 }));
      out.push(crowdP(12, { expr: 'lick', facing: -1, look: -0.5, L: 'belly', blink: blinkAt(lf, 12) }, [2.2, 0, -0.6]), crowdP(14, { expr: 'beam', facing: -1, look: -0.5, L: 'thumb' }, [3.0, 0, 0.2]));
      return out; },
    ov: (g, lf) => { const lt = ls(lf); sticker(g, 'MARTABAK!', 540, 360, 120, lt, ls(W('G13', 'martabak')), { fill: '#ffd23a', rot: -0.07, wob: 0.03 }); },
  },
  // ---------- G14: "Namun, perjalanan hidupnya berubah ketika pada tahun 2020, dia memutuskan terjun ke dunia politik." ----------
  { id: 'G14', set: 'stage', light: 'bright',
    world: (lf) => ({ screen: lf >= W('G14', 'politik.') - 4 ? 'DUNIA|POLITIK' : 'TAHUN|2020', screenCol: lf >= W('G14', 'politik.') - 4 ? '#d62f33' : '#2f63c9' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-1.2, 2.6, 9.6], look: [-1.4, 2.4, 0], fov: 44 }, { f: W('G14', 'terjun') - 4, pos: [-1.6, 2.5, 8.4], look: [-1.6, 2.3, 0], fov: 44 }, { f: W('G14', 'politik.') + 6, pos: [0.4, 1.7, 6.0], look: [0.5, 1.5, 0], fov: 40 }, { f: 210, pos: [0.7, 1.75, 5.4], look: [0.5, 1.6, 0], fov: 38 }], lf, { kicks: [{ f: W('G14', 'politik.'), a: 0.07 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 0]), cinf: 4 }),
    actors: (lf) => { const t0 = W('G14', 'terjun') - 2, t1 = W('G14', 'politik.'), jt = rampf(lf, t0, t1), land = lf >= t1, PH = 1.72;
      const x = lf < t0 ? -2.9 : lerp(-2.9, 0.5, jt), y = lf < t0 ? PH : land ? 0 : lerp(PH, 0, jt) + 1.6 * Math.sin(Math.PI * jt);
      const squash = land ? 1 - 0.25 * impact(lf, t1, 6) : 1;
      return [card('platform', (p) => { p.poly([[150, 975], [450, 975], [430, 330], [170, 330]], '#8a5a34', 10); for (const y of [500, 680, 840]) p.stroke([[165, y], [440, y]], 6, '#5a3b22'); p.poly([[120, 330], [480, 330], [480, 300], [120, 300]], '#d62f33', 8); }, [-2.9, 0, -0.3], 1.2, { blob: false, shadow: true }),
        person('gibBatik', { expr: land ? 'shout' : lf < t0 ? 'determined' : 'shock', L: land || lf >= t0 ? 'up' : 'hip', R: land || lf >= t0 ? 'up' : 'hip', blink: blinkAt(lf, 3), ...(land ? {} : idle(lf, 3)) }, [q(x, 3), q(y, 3), 0], { sy: q(squash, 2), sx: q(2 - squash, 2), ground: y > 1 ? PH : 0 })]; },
    fx: (lf) => { const t1 = W('G14', 'politik.'); return lf >= t1 && lf < t1 + 16 ? [fx('land', T.fxBurst, [q((lf - t1) / 16, 2)], [0.5, -0.4, 0.4], 1.8), fx('dust', T.fxPuff, [q((lf - t1) / 16, 2)], [0.5, -0.6, 0.6], 1.4)] : []; },
    ov: (g, lf) => { const lt = ls(lf); sticker(g, 'TERJUN!', 540, 380, 140, lt, ls(W('G14', 'terjun')), { fill: '#ffd23a', rot: -0.1, wob: 0.04 }); if (lf > W('G14', 'terjun') && lf < W('G14', 'politik.')) speedLines(g, 540, 900, lt, { a: 0.4 }); },
  },
  // ---------- G15: "Gibran maju dalam Pilkada Solo bersama Teguh Prakosa." ----------
  { id: 'G15', set: 'stage', light: 'bright',
    world: () => ({ screen: 'PILKADA|SOLO 2020', screenCol: '#d62f33' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.8, 1.6, 6.0], look: [0, 1.5, 0], fov: 40 }, { f: 111, pos: [-0.2, 1.7, 5.0], look: [0, 1.6, 0], fov: 38 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 6 }),
    actors: (lf) => { const tt = W('G15', 'Teguh'), k = M.back(rampf(lf, tt - 8, tt + 6));
      const out = [person('gibBatik', { expr: lf > tt ? 'beam' : flap('G15', lf, 'talk', 'determined'), L: 'fist', R: lf > tt ? 'wave' : 'hang', wv: q(lf * 0.5, 1), blink: blinkAt(lf, 3), facing: lf > tt ? 1 : 0, ...idle(lf, 3) }, [q(lerp(0, -0.8, k), 3), 0, 0], {})];
      if (lf > tt - 8) out.push(person('teguh', { expr: 'beam', L: 'wave', R: 'hang', wv: q(lf * 0.5, 1), blink: blinkAt(lf, 7), facing: -1 }, [q(lerp(4.5, 0.9, k), 3), 0, 0], { s: 0.98 }));
      for (let i = 0; i < 7; i++) out.push(crowdP(20 + i, { expr: 'joy', L: 'up', R: i % 2 ? 'up' : 'hang', heldR: i % 3 === 0 ? 'flag' : null, bob: q(Math.abs(Math.sin(lf * 0.35 + i)) * 0.03, 3) }, [-3 + i, -0.9, 2.6 + (i % 2) * 0.4], { s: 0.95 }));
      return out; },
    ov: (g, lf) => { const lt = ls(lf); const a = popIn(lt, ls(W('G15', 'Pilkada'))); if (a > 0) { g.save(); g.translate(540, 260); g.scale(a, a); nameTag(g, 'PILKADA SOLO', 0, 0, 60); g.restore(); }
      const b = popIn(lt, ls(W('G15', 'Teguh')) + 0.15); if (b > 0) { g.save(); g.translate(740, 560); g.scale(b, b); nameTag(g, 'TEGUH PRAKOSA', 0, 0, 40); g.restore(); } },
  },
  // ---------- G16: "Keduanya berhasil memenangkan pemilihan" ----------
  { id: 'G16', set: 'stage', light: 'bright',
    world: (lf) => ({ screen: lf >= W('G16', 'memenangkan') ? 'MENANG!' : 'PILKADA|SOLO 2020', screenCol: '#e8a32a' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-1.4, 1.3, 5.8], look: [0, 1.6, 0], fov: 40 }, { f: 81, pos: [1.4, 1.4, 5.4], look: [0, 1.7, 0], fov: 38, roll: 2 }], lf, { kicks: [{ f: W('G16', 'memenangkan'), a: 0.05 }] }),
    actors: (lf) => { const j = (s) => q(Math.max(0, Math.sin((lf + s) * 0.35)) * 0.45, 3);
      return [person('gibBatik', { expr: 'joy', L: 'fist', R: 'fist', blink: blinkAt(lf, 3) }, [-0.8, j(0), 0], {}), person('teguh', { expr: 'joy', L: 'fist', R: 'up', blink: blinkAt(lf, 7) }, [0.9, j(5), 0], { s: 0.98 })]; },
    ov: (g, lf) => { const lt = ls(lf); confettiRain(g, lt); sticker(g, 'MENANG!', 540, 330, 150, lt, ls(W('G16', 'memenangkan')), { fill: '#ffd23a', rot: -0.06, wob: 0.04 }); },
  },
  // ---------- G17: "...dan pada Februari 2021, Gibran resmi menjadi Wali Kota Solo." ----------
  { id: 'G17', set: 'balaikota', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.6, 13], look: [0, 4.4, -10], fov: 46 }, { f: W('G17', 'Wali') - 4, pos: [0, 1.7, 6.4], look: [0, 2.2, -4], fov: 42 }, { f: 141, pos: [0.3, 1.7, 4.8], look: [0, 1.7, 0], fov: 38 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: lf > W('G17', 'Wali') ? 6 : 0 }),
    actors: (lf) => { const w = lf >= W('G17', 'Wali');
      return [person('gibSash', { expr: w ? 'proud' : 'smile', L: w ? 'salute' : 'hang', R: 'hang', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})]; },
    fx: (lf) => { const at = W('G17', 'Wali'); return lf >= at && lf < at + 20 ? [fx('st', T.fxStars, [q((lf - at) / 20, 2)], [0, 1.1, 0.3], 1.3)] : []; },
    ov: (g, lf) => { const lt = ls(lf); calendar(g, 800, 560, 0.48, lt, { month: 'FEBRUARI', big: '2021', at: ls(W('G17', 'Februari')) - 0.2 });
      const a = popIn(lt, ls(W('G17', 'Wali'))); if (a > 0) { g.save(); g.translate(540, 260); g.scale(a, a); nameTag(g, 'WALI KOTA SOLO', 0, 0, 64); g.restore(); } },
  },
  // ---------- G18: "Tapi siapa sangka, perjalanan politiknya ternyata belum berhenti sampai di situ." — walks past a falling STOP sign ----------
  { id: 'G18', set: 'street', light: 'golden',
    world: (lf) => ({ signFall: M.easeIn(rampf(lf, W('G18', 'belum'), W('G18', 'belum') + 12)) }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [1.0, 1.6, 6.8], look: [2.6, 1.4, 0], fov: 42 }, { f: 164, pos: [8.6, 1.7, 6.4], look: [8.8, 1.5, 0.6], fov: 40 }], lf, { kicks: [{ f: W('G18', 'belum') + 12, a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [lerp(2, 9.4, lf / 164), 1.6, 0.8]), cinf: 6 }),
    actors: (lf) => { const sb = W('G18', 'belum'), x = lf < sb ? lerp(1.6, 5.0, lf / sb) : lerp(5.0, 9.6, rampf(lf, sb, 164));
      return [person('gibSash', { expr: lf > sb + 12 ? 'smug' : 'think', L: 'hang', R: lf > sb + 12 ? 'thumb' : 'hang', facing: 1, look: lf > sb ? 0.2 : 0.7, step: q((lf / 16) % 1, 2), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [q(x, 3), 0, 0.9], {})]; },
    fx: (lf) => { const at = W('G18', 'belum') + 12; return lf >= at && lf < at + 14 ? [fx('dust', T.fxPuff, [q((lf - at) / 14, 2)], [7.4, -0.8, -0.8], 1.2)] : []; },
    ov: (g, lf) => { const lt = ls(lf); sticker(g, 'BELUM BERHENTI!', 540, 330, 96, lt, ls(W('G18', 'berhenti')), { fill: '#ffd23a', rot: -0.05 }); },
  },
  // ---------- G19: "Pada Pilpres 2024, Gibran maju sebagai calon wakil presiden mendampingi Prabowo Subianto." ----------
  { id: 'G19', set: 'stage', light: 'bright',
    world: () => ({ screen: 'PILPRES|2024', screenCol: '#2f63c9' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.0, 8.0], look: [0, 2.2, -2], fov: 44 }, { f: 204, pos: [0.3, 1.7, 5.0], look: [0, 1.65, 0], fov: 38 }], lf, { kicks: [{ f: W('G19', '2024,'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 5 }),
    actors: (lf) => { const tp = W('G19', 'Prabowo'), k = M.back(rampf(lf, tp - 10, tp + 6));
      const out = [person('gibSuitBare', { expr: lf > tp ? 'beam' : flap('G19', lf, 'talk', 'determined'), L: 'fist', R: 'hang', blink: blinkAt(lf, 3), facing: lf > tp ? -1 : 0, ...idle(lf, 3) }, [q(lerp(0, 0.85, k), 3), 0, 0], {})];
      if (lf > tp - 10) out.push(person('prabowo', { expr: 'beam', L: 'wave', R: 'hang', wv: q(lf * 0.45, 1), blink: blinkAt(lf, 9), facing: 1 }, [q(lerp(-4.6, -0.9, k), 3), 0, 0], { s: 1.02 }));
      return out; },
    ov: (g, lf) => { const lt = ls(lf); const a = popIn(lt, ls(W('G19', 'calon'))); if (a > 0) { g.save(); g.translate(540, 260); g.scale(a, a); nameTag(g, 'CALON WAKIL PRESIDEN', 0, 0, 52); g.restore(); }
      const b = popIn(lt, ls(W('G19', 'Prabowo')) + 0.1); if (b > 0) { g.save(); g.translate(360, 560); g.scale(b, b); nameTag(g, 'PRABOWO SUBIANTO', 0, 0, 40); g.restore(); } },
  },
  // ---------- G20: "Pasangan ini berhasil memenangkan pemilihan." ----------
  { id: 'G20', set: 'stage', light: 'bright',
    world: () => ({ screen: 'MENANG!', screenCol: '#e8a32a' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [1.6, 1.3, 5.6], look: [0, 1.7, 0], fov: 40 }, { f: 84, pos: [-1.4, 1.4, 5.2], look: [0, 1.75, 0], fov: 37, roll: -2 }], lf, { kicks: [{ f: W('G20', 'memenangkan'), a: 0.05 }] }),
    actors: (lf) => { const j = (s) => q(Math.max(0, Math.sin((lf + s) * 0.35)) * 0.4, 3);
      return [person('prabowo', { expr: 'joy', L: 'fist', R: 'wave', wv: q(lf * 0.5, 1), blink: blinkAt(lf, 9) }, [-0.9, j(4), 0], { s: 1.02 }), person('gibSuitBare', { expr: 'joy', L: 'fist', R: 'fist', blink: blinkAt(lf, 3) }, [0.85, j(0), 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf); confettiRain(g, lt); sticker(g, 'MENANG!', 540, 330, 150, lt, ls(W('G20', 'memenangkan')), { fill: '#ffd23a', rot: 0.06, wob: 0.04 }); },
  },
  // ---------- G21: "Hingga pada 20 Oktober 2024, Gibran resmi dilantik menjadi Wakil Presiden Republik Indonesia." ----------
  { id: 'G21', set: 'palace', light: 'bright',
    world: () => ({ flagWind: 1.2 }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 4.5, 16], look: [0, 4, -20], fov: 46 }, { f: W('G21', 'dilantik') - 4, pos: [0.2, 1.9, 6.4], look: [0, 1.8, 0], fov: 40 }, { f: 215, pos: [0.4, 1.85, 4.4], look: [0.2, 1.8, 0], fov: 34 }], lf, { kicks: [{ f: W('G21', 'dilantik'), a: 0.04 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0.3, 1.8, 0]), cinf: lf > W('G21', 'dilantik') ? 8 : 0 }),
    actors: (lf) => { const d = lf >= W('G21', 'dilantik');
      return [person('prabowo', { expr: 'smile', L: 'hang', R: 'hang', blink: blinkAt(lf, 9), facing: 1, look: 0.4, ...idle(lf, 9) }, [-1.2, 0, -0.6], { s: 1.02 }),
        person('gibSuit', { expr: d ? 'proud' : 'neutral', L: d ? 'salute' : 'hang', R: 'hang', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0.45, 0, 0], {})]; },
    fx: (lf) => { const at = W('G21', 'dilantik'); return lf >= at && lf < at + 22 ? [fx('st', T.fxStars, [q((lf - at) / 22, 2)], [0.45, 1.1, 0.3], 1.4)] : []; },
    ov: (g, lf) => { const lt = ls(lf); calendar(g, 800, 560, 0.48, lt, { month: 'OKTOBER', big: 20, small: '2024', at: ls(W('G21', 'Oktober')) - 0.25 });
      const a = popIn(lt, ls(W('G21', 'Wakil'))); if (a > 0) { g.save(); g.translate(540, 250); g.scale(a, a); nameTag(g, 'WAKIL PRESIDEN RI', 0, 0, 60); g.restore(); }
      if (lf >= W('G21', 'Wakil')) confetti(g, 540, 1000, lt, ls(W('G21', 'Wakil')), 60, { seed: 8 }); },
  },
  // ---------- G22: "Namun, setelah menduduki jabatan tertinggi kedua di Indonesia, namanya justru kembali menjadi sorotan." — spotlights ----------
  { id: 'G22', set: 'stage', light: 'night',
    world: () => ({ screen: 'SOROTAN', screenCol: '#1b1a40' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.6, 7.0], look: [0, 1.6, 0], fov: 40 }, { f: W('G22', 'sorotan.'), pos: [0, 1.75, 4.6], look: [0, 1.75, 0], fov: 36 }, { f: 204, pos: [0.3, 1.85, 3.6], look: [0, 1.8, 0], fov: 32 }], lf, { kicks: [{ f: W('G22', 'sorotan.'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 9 }),
    lightAt: (lf) => ({ hemi: lf >= W('G22', 'sorotan.') ? 1.35 : 0.9 }),
    actors: (lf) => { const s = lf >= W('G22', 'sorotan.'); const out = [person('gibSuitBare', { expr: s ? 'nervous' : 'smile', L: s ? 'cheek' : 'hang', R: 'hang', look: s ? q(Math.sin(lf * 0.2) * 0.8, 1) : 0, blink: blinkAt(lf, 3), sweat: s, ...idle(lf, 3) }, [0, 0, 0], {})];
      for (let i = 0; i < 5; i++) out.push(crowdP(40 + i, { expr: 'talkO', L: 'lift', heldL: 'phone', R: i % 2 ? 'mic' : 'hang', heldR: i % 2 ? 'mic' : null, facing: 0 }, [-2.6 + i * 1.3, -0.9, 2.2 + (i % 2) * 0.5], { s: 0.95 }));
      return out; },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('G22', 'sorotan.'));
      const a = lt >= at ? 1 : 0.25 + 0.15 * Math.sin(lt * 3); spot(g, 120, -40, 520, 1250, 260, a * 0.55); spot(g, 960, -40, 560, 1250, 260, a * 0.55); if (lt >= at) spot(g, 540, -60, 540, 1250, 300, 0.45);
      for (let i = 0; i < 6; i++) { const ph = (lt * 2.2 + i * 0.37) % 1; if (ph < 0.12) { g.save(); g.globalAlpha = 1 - ph / 0.12; burst(g, 140 + i * 160, 1600 - (i % 2) * 120, 70, 9, '#fff'); g.restore(); } }
      sticker(g, 'SOROTAN!', 540, 300, 130, lt, at, { fill: '#ffd23a', rot: -0.06, wob: 0.03 });
      if (lt >= at && lt < at + 0.15) flash(g, 0.7 * (1 - (lt - at) / 0.15)); },
  },
  // ---------- G23: "Bahkan, ada satu pernyataan Gibran dalam debat Pilpres yang sampai sekarang sering diingat masyarakat." ----------
  { id: 'G23', set: 'stage', light: 'interior',
    world: () => ({ screen: 'DEBAT|PILPRES', screenCol: '#2f63c9', podiums: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.2, 9.5], look: [0, 1.8, -1], fov: 44 }, { f: W('G23', 'debat'), pos: [1.8, 1.8, 5.2], look: [2.4, 1.7, -0.2], fov: 38 }, { f: 192, pos: [2.0, 1.85, 4.2], look: [2.5, 1.8, -0.2], fov: 34 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [2.6, 1.8, -0.3]), cinf: lf > W('G23', 'debat') ? 8 : 0 }),
    actors: (lf) => { const out = [person('gibSuitBare', { expr: flap('G23', lf, 'talkO', 'smug'), L: 'hang', R: 'point', blink: blinkAt(lf, 3), facing: -1, ...idle(lf, 3) }, [2.6, 0, -0.5], { order: 1 }),
        person('mnE', { expr: lf > W('G23', 'pernyataan') ? 'shock' : 'think', L: 'hang', R: 'hang', facing: 1, blink: blinkAt(lf, 6) }, [-2.6, 0, -0.5], { order: 1 })];
      for (let i = 0; i < 7; i++) out.push(crowdP(50 + i, { expr: lf > W('G23', 'diingat') ? (i % 2 ? 'think' : 'shock') : 'neutral', L: lf > W('G23', 'diingat') && i % 2 ? 'temple' : 'hang', blink: blinkAt(lf, i + 50) }, [-3.2 + i * 1.05, -0.9, 2.4 + (i % 2) * 0.5], { s: 0.95 }));
      return out; },
    ov: (g, lf) => { const lt = ls(lf); const a = popIn(lt, ls(W('G23', 'debat'))); if (a > 0) { g.save(); g.translate(540, 260); g.scale(a, a); nameTag(g, 'DEBAT PILPRES', 0, 0, 60); g.restore(); }
      const b = popIn(lt, ls(W('G23', 'pernyataan'))); if (b > 0) { g.save(); g.translate(700, 560); g.scale(b, b); bubble(g, 0, 0, 300, 160, 60, 150); text(g, '...', 0, -10, 110, INK, INK, 0); g.restore(); }
      if (lt >= ls(W('G23', 'diingat'))) for (const [x, y, d] of [[200, 1180, 0], [540, 1230, 0.15], [880, 1180, 0.3]]) { const k = popIn(lt, ls(W('G23', 'diingat')) + d); if (k > 0) { g.save(); g.translate(x, y); g.scale(k, k); thought(g); g.restore(); } } },
  },
  // ---------- G24: "Lalu, apa sebenarnya pernyataan tersebut?" — close-up + giant ? ----------
  { id: 'G24', set: 'stage', light: 'interior', tr: 'cut',
    world: () => ({ screen: '?', screenCol: '#d62f33', podiums: false }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [2.9, 1.95, 3.2], look: [2.6, 1.72, -0.5], fov: 38 }, { f: 79, pos: [2.75, 2.0, 2.7], look: [2.6, 1.78, -0.5], fov: 35, roll: 3 }], lf, { kicks: [{ f: W('G24', 'tersebut?'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [2.6, 1.9, -0.5]), cinf: 12 }),
    actors: (lf) => [person('gibSuitBare', { expr: lf > W('G24', 'tersebut?') ? 'smug' : 'think', L: 'hang', R: 'temple', look: 0.6, blink: blinkAt(lf, 3), headTilt: 5, ...idle(lf, 3) }, [2.6, 0, -0.5], {})],
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('G24', 'tersebut?')); if (lt > at - 0.3) speedLines(g, 540, 700, lt, { a: 0.35 }); bigQ(g, lt, at - 0.2, 540, 560, 460); },
  },
];
