// Part B2 shots (B9..B19): MRT Jakarta inauguration, one-price fuel in Papua, the bicycle-giveaway anecdote. See ../../NOTES.md for the shot contract.
import { slot, camFromKeys, dist3, pop, rampf, impact, q, blinkAt, M, lerp, clamp } from '../kit/shot.js';
import { person, card, fx, panel, T } from '../kit/actors.js';
import * as FX from '../kit/b2_fx.js';
import * as b2_yard from '../sets/b2_yard.js';
import * as b2_mrt from '../sets/b2_mrt.js';
import * as b2_papua from '../sets/b2_papua.js';
import * as b2_sun from '../sets/b2_sun.js';

export const SETS_B2 = { b2_yard, b2_mrt, b2_papua, b2_sun };

const D2R = Math.PI / 180, TAU2 = Math.PI * 2;
const sm = M.smooth, eo = M.easeOut, bk = M.back;
const life = (f, seed = 1, a = 1) => ({ roll: 0.018 * a * Math.sin(f * 0.11 + seed * 2), sy: 1 + 0.008 * a * Math.sin(f * 0.23 + seed) });
const WVQ = [0, 1.047, 2.094, 3.142, 4.189, 5.236];
const wvq = (f, sp = 0.5) => WVQ[Math.floor(Math.max(0, f) * sp) % 6];      // 6 cached wave phases instead of a new texture every frame
const hop = (f, seed, amp = 0.12, sp = 0.36) => Math.abs(Math.sin(f * sp + seed * 1.7)) * amp;
const mk = (seed, o = {}) => T.mkCrowd(seed, o);
const lightMrt = { az: 150, el: 62, sky: '#f5f1e6', ground: '#a09a88', hemi: 1.55, sun: '#fff6e0', sunI: 1.5, fog: '#e6e4dc', fogNear: 70, fogFar: 320, skyTop: '#e9dcc0', skyHor: '#f1e6cc', sat: 1.12, vig: 0.24, shadowExt: 16 };
const lightSun = { az: 140, el: 58, sky: '#fff3c8', ground: '#f0cd70', hemi: 1.6, sun: '#fff6e0', sunI: 1.3, fog: '#ffe9a6', fogNear: 200, fogFar: 900, skyTop: '#ffd84a', skyHor: '#ffe9a6', sat: 1.15, vig: 0.14, shadowExt: 8 };

// ------------------------------------------------------------------ calendar backgrounds (B9, B14)
const calBg = (g, lt, A, B, ray, dots) => {
  const gr = g.createRadialGradient(540, 840, 60, 540, 960, 1350); gr.addColorStop(0, A); gr.addColorStop(1, B); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.translate(540, 840); g.rotate(lt * 0.32);
  for (let i = 0; i < 16; i++) { const a0 = i / 16 * TAU2, a1 = a0 + TAU2 / 32; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * 2000, Math.sin(a0) * 2000); g.lineTo(Math.cos(a1) * 2000, Math.sin(a1) * 2000); g.closePath(); g.fillStyle = ray; g.fill(); }
  g.restore();
  const R = rng(7); g.fillStyle = dots;
  for (let i = 0; i < 46; i++) { const x = R() * 1080, sp = 40 + R() * 90, y = ((R() * 2100 - lt * sp) % 2100 + 2100) % 2100 - 100, r = 6 + R() * 12; g.save(); g.translate(x, y); g.rotate(lt * (1 + R() * 2) + i); g.fillRect(-r, -r * 0.6, r * 2, r * 1.2); g.restore(); }
  const vg = g.createRadialGradient(540, 960, 500, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,40,.28)'); g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
};

const B9 = slot('B9'), B14 = slot('B14');

// ------------------------------------------------------------------ B10: ribbon cutting
const B10 = slot('B10'), SNIP = B10.at(55.5), OPEN10 = B10.at(55.1);
const J10 = { pos: [-0.5, 0, 0], s: 1.08 }, SCS = 0.85, BASE = -5;
const HAND10 = FX.cardPt(J10.pos, J10.s, ...FX.handAt('jkw', 'out', 1, {}), [0, 1.3, 5]);
const CUT10 = [HAND10[0] + 0.00225 * SCS * 310 * Math.cos(BASE * D2R), HAND10[1] + 0.00225 * SCS * 310 * Math.sin(BASE * D2R), -0.28];
const camB10 = (lf) => {
  const c = camFromKeys([
    { f: 0, pos: [1.1, 1.2, 6.8], look: [0.05, 1.25, 0], fov: 44, roll: -3 },
    { f: 22, pos: [0.3, 1.32, 4.9], look: [0.1, 1.25, 0], fov: 36, roll: 0.6 },
    { f: 35, pos: [0.15, 1.4, 4.4], look: [0.08, 1.32, 0], fov: 33.5, roll: 2 },
  ], lf, { creep: 0.0004, kicks: [{ f: SNIP, a: 0.045 }] });
  c.shake = 0.9 * impact(lf, SNIP, 10); c.flash = 0.3 * impact(lf, SNIP, 3); return c;
};
const openAng = (lf) => {
  if (lf >= SNIP) return lf === SNIP ? 8 : 0;
  if (lf === SNIP - 1) return 26;
  if (lf < OPEN10) return 14 + 6 * Math.sin(lf * 1.3);
  return lerp(14, 52, bk((lf - OPEN10) / 4, 2)) + 3 * Math.sin(lf * 0.9);
};
// ------------------------------------------------------------------ B11: MRT platform
const B11 = slot('B11'), STOP11 = 36, XS = -7.0;
const trainX = (lf) => { const p = clamp(lf / STOP11); return XS + 14 * Math.pow(1 - p, 2.25) + (lf > STOP11 ? 0.07 * Math.sin((lf - STOP11) * 0.9) * Math.exp(-(lf - STOP11) * 0.2) : 0); };
const trainV = (lf) => Math.abs(trainX(lf) - trainX(lf + 1));
const camB11 = (lf) => {
  const c = camFromKeys([
    { f: 0, pos: [2.9, 1.9, 9.8], look: [-0.7, 2.0, -2], fov: 52, roll: 3.5 },
    { f: 30, pos: [1.0, 1.9, 8.6], look: [0.2, 2.0, -2], fov: 48, roll: -0.5 },
    { f: 60, pos: [0.55, 1.85, 7.4], look: [0.1, 1.95, -1.6], fov: 45, roll: 0.8 },
    { f: 83, pos: [0.3, 1.8, 6.5], look: [0.0, 1.9, -1.2], fov: 43, roll: -0.8 },
  ], lf, { creep: 0.0006 });
  c.shake = 0.6 * impact(lf, STOP11 - 2, 10) + 0.3 * (lf < 30 ? 1 - lf / 30 : 0); return c;
};
const signDraw = (word2) => (g, w, h) => {
  const bw = word2 ? w * 0.92 : w * 0.5, bx = (w - bw) / 2, by = h - 250, bh = 220;
  // chains up to the ceiling
  for (const cx of [bx + 70, bx + bw - 70]) { for (let y = 20; y < by + 6; y += 34) { g.beginPath(); g.ellipse(cx, y + 14, 8, 17, 0, 0, 7); g.lineWidth = 7; g.strokeStyle = '#4a4e5a'; g.stroke(); } g.fillStyle = '#9ea3b0'; g.fillRect(cx - 30, 0, 60, 22); }
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(bx, by, bw, bh, 40); g.fill(); g.lineWidth = 14; g.strokeStyle = '#241726'; g.stroke();
  g.beginPath(); g.roundRect(bx + 14, by + 14, bw - 28, bh - 28, 30); g.lineWidth = 9; g.strokeStyle = '#d62f33'; g.stroke();
  g.textBaseline = 'middle'; g.font = `700 ${word2 ? 118 : 150}px Poppins`;
  const t1 = 'MRT', t2 = ' JAKARTA', w1 = g.measureText(t1).width, w2 = word2 ? g.measureText(t2).width : 0, x0 = (w - w1 - w2) / 2;
  g.textAlign = 'left'; g.fillStyle = '#d62f33'; g.fillText(t1, x0, by + bh * 0.54); if (word2) { g.fillStyle = '#241726'; g.fillText(t2, x0 + w1, by + bh * 0.54); }
};
// ------------------------------------------------------------------ B12 / B13: Papua
const B12 = slot('B12'), B13 = slot('B13');
const VILLAGER = { skin: '#8a5230', shirt: '#e8b82a', pants: '#31496b', shoes: '#5a3b22', hair: '#1c1618' };
const VPOS = [0.32, 0, 1.5];
const rpText = (n) => 'Rp' + fmtID(n);
// arrow-shaped price tag (overlay), centred at (x,y); `up` draws rising chevrons next to it
const priceTagOv = (g, x, y, sc, str, col, rot, up) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  const w = 560, h = 250; g.save(); g.translate(12, 16); g.beginPath(); g.moveTo(-w / 2 + 70, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2 + 70, h / 2); g.lineTo(-w / 2, 0); g.closePath(); g.fillStyle = 'rgba(20,10,40,.3)'; g.fill(); g.restore();
  g.beginPath(); g.moveTo(-w / 2 + 70, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2 + 70, h / 2); g.lineTo(-w / 2, 0); g.closePath(); fillStroke(g, col, 14);
  g.beginPath(); g.arc(-w / 2 + 96, 0, 20, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  text(g, str, 36, 6, str.length > 8 ? 92 : str.length > 7 ? 104 : 124, '#fff', INK, 14, 'Poppins', 700);
  if (up) for (let i = 0; i < 3; i++) { const k = ((up * 2.2 + i / 3) % 1), a = Math.sin(k * Math.PI); g.save(); g.globalAlpha = a; g.translate(w / 2 + 46, 80 - k * 170); g.beginPath(); g.moveTo(0, -30); g.lineTo(32, 14); g.lineTo(-32, 14); g.closePath(); fillStroke(g, '#3fd37a', 9); g.restore(); }
  g.restore();
};
// the big flashing price board (overlay), centred at (cx,cy)
const boardOv = (g, cx, cy, w, h, num, flash, liter, hot) => {
  g.save(); g.translate(cx - w / 2, cy - h / 2);
  g.fillStyle = 'rgba(20,10,40,.3)'; g.beginPath(); g.roundRect(14, 20, w, h, h * 0.1); g.fill();
  g.fillStyle = '#4a3322'; g.beginPath(); g.roundRect(0, 0, w, h, h * 0.1); g.fill();
  g.fillStyle = '#7a5230'; g.beginPath(); g.roundRect(h * 0.025, h * 0.025, w - h * 0.05, h - h * 0.05, h * 0.085); g.fill(); g.lineWidth = h * 0.02; g.strokeStyle = '#241726'; g.stroke();
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, hot ? '#f0343e' : '#cf2630'); gr.addColorStop(1, hot ? '#b01822' : '#951b24'); g.fillStyle = gr; g.beginPath(); g.roundRect(h * 0.1, h * 0.1, w - h * 0.2, h - h * 0.2, h * 0.06); g.fill(); g.lineWidth = h * 0.022; g.strokeStyle = '#ffe9a6'; g.stroke();
  const bulb = (x, y, on) => { g.beginPath(); g.arc(x, y, h * 0.026, 0, 7); g.fillStyle = on ? '#fff59a' : '#8a6a3a'; g.fill(); g.lineWidth = h * 0.007; g.strokeStyle = '#241726'; g.stroke(); if (on) { g.save(); g.globalAlpha = 0.35; g.beginPath(); g.arc(x, y, h * 0.05, 0, 7); g.fillStyle = '#fff59a'; g.fill(); g.restore(); } };
  const nb = 18; for (let i = 0; i < nb; i++) { const x = h * 0.058 + i / (nb - 1) * (w - h * 0.116); bulb(x, h * 0.058, (i + flash) % 2 === 0); bulb(x, h - h * 0.058, (i + flash + 1) % 2 === 0); }
  for (let i = 0; i < 7; i++) { const y = h * 0.14 + i / 6 * (h * 0.72); bulb(h * 0.058, y, (i + flash) % 2 === 0); bulb(w - h * 0.058, y, (i + flash + 1) % 2 === 0); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.115}px Poppins`; g.fillStyle = '#ffe9a6'; g.fillText('HARGA BENSIN', w / 2, h * 0.21);
  const str = rpText(num); let fs = h * 0.3; g.font = `700 ${fs}px Poppins`; const tw = g.measureText(str).width; if (tw > w * 0.8) { fs *= w * 0.8 / tw; g.font = `700 ${fs}px Poppins`; }
  g.lineJoin = 'round'; g.lineWidth = h * 0.05; g.strokeStyle = '#241726'; g.strokeText(str, w / 2, h * 0.5); g.fillStyle = hot ? '#fff7c2' : '#fff'; g.fillText(str, w / 2, h * 0.5);
  if (liter) { g.fillStyle = '#ffe14d'; g.beginPath(); g.roundRect(w * 0.2, h * 0.66, w * 0.6, h * 0.2, h * 0.06); g.fill(); g.lineWidth = h * 0.02; g.strokeStyle = '#241726'; g.stroke(); g.fillStyle = '#7a1d1d'; g.font = `700 ${h * 0.15}px Poppins`; g.fillText('/ LITER', w / 2, h * 0.765); }
  g.restore();
};

// ------------------------------------------------------------------ B15 scale (2D)
const B15 = slot('B15');
const mapPin = (g, x, y, s, col) => {          // tip at (x,y)
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-64, -70, -64, -152, 0, -152); g.bezierCurveTo(64, -152, 64, -70, 0, 0); g.closePath(); fillStroke(g, col, 9);
  g.beginPath(); g.arc(0, -100, 24, 0, TAU2); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore();
};
const scaleDraw = (g, lt) => {
  const kp = elastic(clamp(lt / 0.45)); if (kp <= 0.001) return null;
  const lev = clamp((lt - 0.7) / 0.55), dropK = M.smooth(clamp((lt - 0.7) / 0.55));
  const ang = 0.3 * (1 - M.back(lev, 2.4)) + (lt > 1.25 ? Math.sin((lt - 1.25) * 16) * 0.04 * Math.exp(-(lt - 1.25) * 3.2) : Math.sin(lt * 5) * 0.012);
  g.save(); g.translate(540, 1000); g.scale(kp, kp); g.translate(-540, -1000);
  const px = 540, py = 690, BL = 300, CH = 320;
  g.beginPath(); g.roundRect(px - 190, 1250, 380, 70, 26); fillStroke(g, '#8a5a34', 11);
  g.beginPath(); g.roundRect(px - 34, py, 68, 570, 16); fillStroke(g, '#b98a54', 11);
  const lx = px - BL * Math.cos(ang), ly = py + BL * Math.sin(ang), rx = px + BL * Math.cos(ang), ry = py - BL * Math.sin(ang);
  const pan = (ex, ey) => {
    const y2 = ey + CH; for (const dx of [-150, 0, 150]) line(g, ex, ey, ex + dx, y2, 6, INK);
    g.beginPath(); g.moveTo(ex - 175, y2); g.quadraticCurveTo(ex - 150, y2 + 78, ex, y2 + 78); g.quadraticCurveTo(ex + 150, y2 + 78, ex + 175, y2); g.closePath(); fillStroke(g, '#e8b83a', 10);
    g.beginPath(); g.ellipse(ex, y2, 175, 32, 0, 0, TAU2); fillStroke(g, '#ffe9a6', 8);
    return y2;
  };
  const yl = pan(lx, ly), yr = pan(rx, ry);
  g.save(); g.translate(px, py); g.rotate(-ang); g.beginPath(); g.roundRect(-BL - 24, -22, BL * 2 + 48, 44, 22); fillStroke(g, '#c99a5a', 11); g.restore();
  g.beginPath(); g.arc(px, py, 38, 0, TAU2); fillStroke(g, '#ffd23a', 10);
  // loads: price tag + pin of each region standing on its pan
  const val = lerp(100000, 6450, dropK), sL = lerp(0.66, 0.52, dropK);
  const bob = lt > 1.3 ? Math.sin((lt - 1.3) * 18) * 5 * Math.exp(-(lt - 1.3) * 4) : 0;
  priceTagOv(g, lx, yl - 52 * sL - 6 + bob, sL, 'Rp' + fmtID(Math.round(val / 10) * 10), '#d62f33', -0.05, 0); mapPin(g, lx, yl - 52 * sL * 2 - 8 + bob, 0.9, '#e8262d');
  priceTagOv(g, rx, yr - 52 * 0.52 - 6 - bob, 0.52, 'Rp6.450', '#2f6fd1', 0.04, 0); mapPin(g, rx, yr - 52 * 0.52 * 2 - 8 - bob, 0.9, '#2f6fd1');
  g.restore();
  return { lx, ly: yl, rx, ry: yr };
};
// ------------------------------------------------------------------ B16: laugh
const B16 = slot('B16'), BURST16 = B16.at(69.41), JK16 = [0, 0, 0], S16 = 1.05;
const camB16 = (lf) => { const c = camFromKeys([
  { f: 0, pos: [0.2, 1.45, 3.7], look: [0, 1.36, 0], fov: 35, roll: -1 },
  { f: BURST16, pos: [0.0, 1.42, 3.3], look: [0, 1.34, 0], fov: 33, roll: 0 },
  { f: 35, pos: [-0.1, 1.45, 3.1], look: [0, 1.34, 0], fov: 32, roll: 1 },
], lf, { creep: 0, kicks: [{ f: BURST16, a: 0.06 }] }); c.shake = (lf < BURST16 ? 0.25 : 0.7) + 1.2 * impact(lf, BURST16, 8); c.roll = (c.roll || 0) + (lf > BURST16 ? 1.6 * Math.sin(lf * 1.26) : 0); return c; };
// ------------------------------------------------------------------ B17-B19: bikes
const B17 = slot('B17'), B18 = slot('B18'), B19 = slot('B19');
/** a bike thrown from `from` to `to` (bike-centre coords): arc of height h, `turns` whole in-plane flips, bounce on landing */
const bikeFly = (t0, dur, from, to, h, turns, sc) => (lf) => {
  if (lf < t0) return null; const u = clamp((lf - t0) / dur), landed = lf >= t0 + dur, tau = Math.max(0, lf - t0 - dur) / 30;
  const x = lerp(from[0], to[0], u), z = lerp(from[2], to[2], u), yb = lerp(from[1], to[1], u) + 4 * h * u * (1 - u);
  const bounce = landed ? 0.14 * Math.exp(-tau * 7) * Math.abs(Math.sin(tau * 16)) : 0;
  return { x, y: yb + bounce, z, rz: turns * TAU2 * (landed ? 1 : eo(u)) + (landed ? 0.1 * Math.sin(tau * 18) * Math.exp(-tau * 6) : 0), spin: (lf - t0) * 0.55 * (landed ? Math.exp(-tau * 5) : 1), landed, tau, s: sc };
};

export const SHOTS_B2 = [
  // ======================================================================= B9 calendar MARET 2019
  { id: 'B9', skip3d: true,
    bg: (g, lf) => { const lt = lf / 30; calBg(g, lt, '#a6efff', '#2aa7e6', 'rgba(255,255,255,.17)', 'rgba(255,255,255,.55)'); },
    ov: (g, lf) => {
      const lt = lf / 30, z = 1 + 0.06 * punch(lt, 0.46, 0.4) + 0.03 * lt;
      zoomed(g, z, 540, 900, () => { FX.calendar2(g, 540, 860, 1.55, lt, { month: 'MARET', big: 2019, col: '#2fa860', pageAt: 0.0, pageDur: 0.25, bigAt: 0.22, pageHard: false }); }, 0);
      confetti(g, 540, 920, lt, 0.46, 56, { seed: 33 }); FX.sparkles(g, lt, 0.5, [140, 330, 800, 760], 9, { seed: 5, r: 40 });
      speedLines(g, 540, 860, lt, { a: lt < 0.3 ? 0.4 : 0, n: 30 });
    } },
  // ======================================================================= B10 ribbon cutting
  { id: 'B10', set: 'b2_yard', light: 'bright',
    cam: (lf) => camB10(lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0.1, 1.25, 0]), cinf: 9, near: 1 }),
    world: (lf, f) => ({ rib: { t: lf >= SNIP ? lf - SNIP : -1, show: rampf(lf, 0, 8), wave: f, cx: CUT10[0], y0: CUT10[1] }, flagWind: 1.8 }),
    actors: (lf, f) => {
      const C = camB10(lf), pp = Math.max(0.02, pop(lf, 0, 9)), snip = lf >= SNIP, raised = lf >= SNIP + 3, out = [];
      const op = raised ? 'up' : 'out', ex = lf < OPEN10 ? 'smug' : snip ? 'joy' : 'grin';
      const lk = life(f, 3, 1);
      out.push(person('jkw', { expr: ex, blink: blinkAt(lf, 3), L: snip ? 'up' : 'hip', R: op }, J10.pos, { s: J10.s * pp, sy: lk.sy * (0.9 + 0.1 * pp), roll: lk.roll + (snip ? 0.03 * Math.sin(f * 0.9) : 0) }));
      const h = FX.handAt('jkw', op, 1, {}), hw = FX.cardPt(J10.pos, J10.s * pp, h[0], h[1], C.pos);
      const base = raised ? 58 + 6 * Math.sin(f * 0.8) : BASE, open = raised ? (Math.floor((lf - SNIP) / 3) % 2 ? 34 : 6) : Math.round(openAng(lf) / 3) * 3;
      const G = [300 - 140 * Math.cos(base * D2R), 700 + 140 * Math.sin(base * D2R)];
      for (const [dz, ang, col, scr] of [[-0.3, base + open / 2, '#d62f33', true], [0.5, base - open / 2, '#e8b83a', false]]) {
        const t2 = FX.onRay(C.pos, hw, dz), pos = FX.cardAnchor(t2.p, SCS * t2.k * pp, G[0], G[1], C.pos);
        out.push(card('sc' + q(ang, 0) + col + scr, (p) => FX.scissorsHalf(p, ang, col, scr), pos, SCS * t2.k * pp, { order: 3, blob: false, res: 0.6 }));
      }
      // cheering guests behind the ribbon
      [[1.1, -1.6, 3], [1.75, -1.35, 5], [2.4, -1.5, 7], [-1.5, -1.5, 4], [0.3, -2.8, 9]].forEach(([x, z, a], i) => {
        const sc = pop(lf, a, 9); if (sc <= 0) return;
        out.push(person(mk(60 + i), { expr: snip ? 'joy' : 'beam', L: snip ? 'up' : 'hang', R: snip ? 'up' : i % 2 ? 'wave' : 'hang', wv: wvq(f + i * 2) }, [x, snip ? hop(f, i, 0.16, 0.45) : hop(f, i, 0.03, 0.2), z], { s: 0.98 * Math.max(0.02, sc), res: 0.5, ...life(f, i + 1) }));
      });
      return out;
    },
    ov: (g, lf, f, S) => {
      const lt = lf / 30, C = S.cam(lf, f, S), cp = FX.project(C, CUT10, f); tagPop(g, 'MERESMIKAN', 540, 290, 58, lt, OPEN10 / 30 - 0.03);
      if (lf >= SNIP && cp) {
        const t = (lf - SNIP) / 30; confetti(g, cp.x, cp.y, t, 0, 90, { v: 1350, spread: 3.7, seed: 21 }); confetti(g, cp.x, cp.y, t, 0.04, 50, { v: 850, spread: 4.4, seed: 44 }); FX.streamers(g, cp.x, cp.y, t, 0, 16, { seed: 5 });
        if (lf < SNIP + 5) { const p = (lf - SNIP) / 5; g.save(); g.globalAlpha = 1 - p * 0.6; burst(g, cp.x, cp.y, 90 + 280 * p, 12, '#ffe14d', 5, 0.5); g.restore(); }
        sticker(g, 'SNIP!', Math.min(900, Math.max(180, cp.x - 40)), cp.y - 230, 120, lt, SNIP / 30, { fill: '#ffe14d', rot: -0.12, wob: 0.03 });
      }
    } },
  // ======================================================================= B11 MRT Jakarta
  { id: 'B11', set: 'b2_mrt', light: lightMrt, sky: false,
    cam: (lf) => camB11(lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0.2, 1.6, lf < 36 ? -2.5 : lf < 60 ? -0.5 : 1.5]), cinf: lf < 36 ? 6 : 8, near: 1 }),
    world: (lf) => ({ trainX: trainX(lf), door: rampf(lf, STOP11 + 3, STOP11 + 13), sway: lf < STOP11 ? 0.004 * Math.sin(lf * 0.9) * (1 - lf / STOP11) : 0.003 * Math.sin((lf - STOP11) * 1.2) * Math.exp(-(lf - STOP11) * 0.15) }),
    actors: (lf, f) => {
      const out = [];
      // JKW welcomes the first train
      out.push(person('jkw', { expr: lf < 48 ? 'beam' : 'joy', blink: blinkAt(lf, 3), L: 'wave', R: lf >= 66 ? 'up' : lf > 48 ? 'up' : 'hang', heldR: lf >= 66 ? 'flag' : null, wv: wvq(lf) }, [-0.3, hop(f, 1, lf > 48 ? 0.1 : 0.04, 0.3), 3.3], { s: 1.12 * Math.max(0.02, pop(lf, 2, 9)), ...life(f, 3), res: 1 }));
      // cheering crowd on the platform (the door area in the middle stays clear)
      const cr = [[-1.55, 1.7], [-1.05, 0.5], [1.25, 2.3], [1.8, 1.0], [2.35, 2.1], [-2.2, 0.2]];
      cr.forEach(([x, z], i) => { const sc = pop(lf, 4 + i * 2, 9); if (sc <= 0) return; out.push(person(mk(i * 3 + 2), { expr: i % 2 ? 'joy' : 'beam', L: lf > 40 ? 'up' : 'hang', R: i % 3 ? 'up' : 'hang', wv: 0 }, [x, hop(f, i + 3, lf > 40 ? 0.14 : 0.04, 0.34 + (i % 3) * 0.04), z], { s: (0.96 + (i % 3) * 0.04) * Math.max(0.02, sc), res: 0.5, ...life(f, i + 2) })); });
      // passengers step out of the door
      [[-0.15, 46, -0.35, 0.3], [0.45, 49, 0.2, 0.1], [0.95, 52, 0.95, -0.2]].forEach(([x, a, tx, tz], i) => { const sc = pop(lf, a, 8); if (sc <= 0) return; const walk = M.smooth(clamp((lf - 58 - i * 3) / 20)); out.push(person(mk(40 + i), { expr: 'beam', L: 'wave', R: 'hang', wv: wvq(f + i * 2) }, [lerp(x, tx, walk), hop(f, i, 0.1, 0.36), lerp(-1.55, 0.9 + tz, walk)], { s: lerp(1.05, 1.0, walk) * Math.max(0.02, sc), res: 0.5, ...life(f, i) })); });
      // hanging station sign: MRT drops in with the first word, JAKARTA joins on "Jakarta"
      if (lf >= 2) { const k2 = clamp((lf - 2) / 6), drop = (1 - eo(k2)) * 3.6, jak = lf >= 17, sw = 0.05 * Math.sin((lf - 8) * 0.45) * Math.exp(-(lf - 8) * 0.09); out.push(panel('sign' + jak, 3.8, 3.4, signDraw(jak), [0.2, 4.7 + drop, -1.0], { px: 1024, s: (1 + 0.12 * impact(lf, 17, 5) + 0.06 * impact(lf, 8, 5)), roll: sw })); }
      return out;
    },
    ov: (g, lf) => {
      const lt = lf / 30, v = trainV(lf);
      if (lf > 3 && lf < 36) streaks(g, 640, 1380, lt, { a: Math.min(0.55, v * 0.5), n: 14, dir: -1 });
      if (lf >= 48) { medal(g, 880, 520, 150, lt, 48 / 30, { top: '#1' }); if (lf < 66) sticker(g, 'PERTAMA!', 640, 780, 96, lt, 49 / 30, { fill: '#ffd23a', stroke: INK, rot: -0.08, wob: 0.03 }); }
      if (lf >= 68) { sticker(g, 'INDONESIA', 540, 740, 84, lt, 68 / 30, { fill: '#fff', rot: -0.05, wob: 0.02 }); sparkles(g, lt, 68 / 30, [120, 640, 840, 260], 6, { seed: 4, r: 36 }); }
    } },
  // ======================================================================= B12 Papua
  { id: 'B12', set: 'b2_papua', light: 'tropic',
    cam: (lf) => { const c = camFromKeys([
      { f: 0, pos: [-6.5, 6.5, 24], look: [-1.5, 3.5, -30], fov: 50, roll: -2.5 },
      { f: 24, pos: [-3.4, 3.6, 14], look: [0.4, 2.0, -6], fov: 46, roll: 0.5 },
      { f: 56, pos: [-0.1, 2.3, 10.0], look: [0.9, 1.7, 0], fov: 41, roll: 1 },
      { f: 108, pos: [0.85, 1.7, 6.9], look: [0.85, 1.6, 0], fov: 38, roll: -0.8 },
    ], lf, { creep: 0.0004, kicks: [{ f: 66, a: 0.03 }] }); c.shake = 0.5 * impact(lf, 66, 8); return c; },
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, lf < 40 ? [0, 2, -20] : [0.9, 1.4, 0.4]), cinf: lf < 40 ? 7 : 10, near: 1 }),
    world: (lf, f) => ({ cloudT: f, jerry: lf >= 66 ? Math.max(0.01, pop(lf, 66, 9)) : 0 }),
    actors: (lf, f) => {
      const out = [], S12 = pop(lf, 66, 9);
      if (lf >= 66) out.push(person({ ...VILLAGER }, { expr: lf < 89 ? 'think' : 'worry', blink: blinkAt(lf, 5), L: lf < 89 ? 'temple' : 'up', R: 'hang', swirl: wvq(f, 0.4), sweat: lf >= 89 }, [VPOS[0], hop(f, 5, lf >= 89 ? 0.03 : 0, 0.9), VPOS[2]], { s: 1.0 * Math.max(0.02, S12), ...life(f, 5, lf >= 89 ? 2 : 1) }));
      return out;
    },
    ov: (g, lf) => {
      const lt = lf / 30; tagPop(g, 'PAPUA', 540, 290, 64, lt, 33 / 30);
      if (lf >= 56) {
        const k0 = clamp((lf - 56) / 10), sc0 = k0 < 1 ? elastic(k0) : 1, cl = rampf(lf, 89, 108), e = M.easeOut(cl), val = lf < 89 ? 6450 : Math.round(lerp(6450, 38000, e) / 50) * 50;
        const sc = sc0 * lerp(0.62, 0.92, e) * (1 + 0.04 * Math.sin(lf * 1.3) * (lf >= 89 ? 1 : 0)), y = lerp(600, 470, e) + (lf >= 89 ? 5 * Math.sin(lf * 1.7) : 0);
        priceTagOv(g, 540, y, Math.max(0.01, sc), rpText(val), lf >= 89 ? '#e5303a' : '#2f6fd1', -0.05 + 0.03 * Math.sin(lf * 0.5) * (lf >= 89 ? 2 : 1), lf >= 89 ? lt : 0);
      }
      if (lf >= 66 && lf < 90) sticker(g, '?', 170, 1010, 130, lt, 70 / 30, { fill: '#fff', rot: -0.15, wob: 0.06 });
      if (lf >= 89) sparkles(g, lt, 89 / 30, [140, 350, 800, 300], 6, { seed: 3, r: 34 });
    } },
  // ======================================================================= B13 Rp100.000 per liter
  { id: 'B13', set: 'b2_papua', light: 'tropic',
    cam: (lf) => { const c = camFromKeys([
      { f: 0, pos: [1.2, 1.85, 6.8], look: [0.8, 1.9, 0], fov: 41, roll: -2.5 },
      { f: 23, pos: [0.95, 1.8, 6.2], look: [0.8, 1.9, 0], fov: 38, roll: 0 },
      { f: 64, pos: [0.85, 1.75, 5.6], look: [0.8, 1.9, 0], fov: 36, roll: 1.2 },
    ], lf, { creep: 0.0005, kicks: [{ f: 23, a: 0.05 }, { f: 40, a: 0.02 }] }); c.shake = 1.0 * impact(lf, 23, 10) + 0.5 * impact(lf, 40, 6); c.flash = 0.25 * impact(lf, 23, 3); return c; },
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [VPOS[0], 1.5, VPOS[2]]), cinf: 9, near: 1 }),
    world: (lf, f) => ({ cloudT: 100 + f, jerry: 1 }),
    actors: (lf, f) => {
      const slam = lf >= 23;
      return [person({ ...VILLAGER }, { expr: slam ? 'shock' : 'worry', blink: slam ? 0 : blinkAt(lf, 5), L: slam ? 'up' : 'temple', R: slam ? 'up' : 'hang', sweat: true, swirl: wvq(f, 0.4) }, [VPOS[0], slam ? hop(f, 2, 0.05, 0.9) : 0, VPOS[2]], { s: 1.0, sx: slam ? 1 + 0.03 * Math.sin(f * 1.7) : 1, ...life(f, 5, slam ? 2.5 : 1) })];
    },
    ov: (g, lf, f, S) => {
      const lt = lf / 30, n = Math.round(counter(lt, 0, 0.76, 38000, 100000) / 50) * 50, slam = lf >= 23, flash = Math.floor(f / 3) % 2, k0 = clamp(lt / 0.25);
      const bx = 540, by = 545, bw = 1000, bh = 720;
      let sc = (k0 < 1 ? 0.78 + 0.22 * M.easeOut(k0) : 1) + (slam ? 0.28 * impact(lf, 23, 8) : 0) + 0.04 * impact(lf, 40, 6), sh = slam ? shake(lt, 22 * impact(lf, 23, 10), 3, 2) : [0, 0];
      g.save(); g.translate(bx + sh[0], by + sh[1]); g.rotate(0.012 * Math.sin(f * 0.4) * (slam ? 0.4 : 1)); g.scale(sc, sc); g.translate(-bx, -by);
      boardOv(g, bx, by, bw, bh, slam ? 100000 : n, flash, lf >= 40, slam); g.restore();
      if (lf >= 23 && lf < 29) { g.save(); g.globalAlpha = 0.6 * (1 - (lf - 23) / 6); speedLines(g, 540, 545, lt, { n: 36, a: 0.9, col: '#fff3b0' }); g.restore(); }
      if (slam) { ring(g, 540, 545, lt, 23 / 30, 520, '#fff'); confetti(g, 540, 545, lt, 23 / 30, 60, { seed: 9, v: 1100, spread: 4.6 }); sparkles(g, lt, 23 / 30, [60, 230, 960, 700], 8, { seed: 11, r: 40 }); }
    } },
  // ======================================================================= B14 calendar OKTOBER 2016
  { id: 'B14', skip3d: true,
    bg: (g, lf) => { const lt = lf / 30; calBg(g, lt, '#ffd7a0', '#ff7f95', 'rgba(255,255,255,.17)', 'rgba(255,255,255,.55)'); },
    ov: (g, lf) => {
      const lt = lf / 30, z = 1 + 0.05 * punch(lt, 0.3, 0.4) + 0.06 * punch(lt, 0.83, 0.4) + 0.03 * lt;
      zoomed(g, z, 540, 900, () => { FX.calendar2(g, 540, 860, 1.55, lt, { month: 'OKTOBER', big: 2016, col: '#7b46c8', pageAt: 0.05, pageDur: 0.25, bigAt: 0.58, pageHard: true }); }, 0);
      confetti(g, 540, 920, lt, 0.83, 56, { seed: 17 }); FX.sparkles(g, lt, 0.85, [140, 330, 800, 760], 9, { seed: 8, r: 40 });
    } },
  // ======================================================================= B15 balance scale (2D)
  { id: 'B15', skip3d: true,
    bg: (g, lf) => { const lt = lf / 30; calBg(g, lt, '#d9fff0', '#44c9a0', 'rgba(255,255,255,.2)', 'rgba(255,255,255,.5)'); },
    ov: (g, lf) => {
      const lt = lf / 30; const zz = 1 + 0.05 * punch(lt, 1.3, 0.4); zoomed(g, zz, 540, 900, () => {
        const sc = scaleDraw(g, lt); if (!sc) return;
        tagPop(g, 'PAPUA', sc.lx, sc.ly - 330, 46, lt, 0.2); tagPop(g, 'JAWA', sc.rx, sc.ry - 330, 46, lt, 0.28);
        if (lt >= 1.3) { const k = clamp((lt - 1.3) / 0.38), sc = k < 1 ? elastic(k) : 1, size = 340; g.save(); g.translate(540, 430); g.scale(Math.max(0.01, sc), Math.max(0.01, sc)); g.rotate(Math.sin(lt * 9) * 0.03);
          for (const dy of [-size * 0.2, size * 0.2]) { g.beginPath(); g.roundRect(-size / 2 + 10, dy - size * 0.11 + 14, size, size * 0.22, size * 0.11); g.fillStyle = 'rgba(20,10,40,.3)'; g.fill(); g.beginPath(); g.roundRect(-size / 2, dy - size * 0.11, size, size * 0.22, size * 0.11); g.fillStyle = '#ffe14d'; g.fill(); g.lineWidth = size * 0.045; g.strokeStyle = INK; g.stroke(); }
          g.restore(); ring(g, 540, 430, lt, 1.3, 330, '#fff'); }
      });
      if (lt >= 1.3) confetti(g, 540, 430, lt, 1.3, 50, { seed: 5 });
      FX.sparkles(g, lt, 2.05, [160, 520, 760, 520], 9, { seed: 6, r: 44 });
    } },
  // ======================================================================= B16 the laugh
  { id: 'B16', set: 'b2_sun', light: lightSun, sky: false,
    cam: camB16,
    world: (lf, f) => ({ rot: f * 0.014, pulse: lf >= BURST16 ? Math.abs(Math.sin(lf * 0.63)) : 0 }),
    actors: (lf, f) => {
      const burst = lf >= BURST16, jit = lf < 12 ? Math.sin(f * 1.9) * 0.012 : 0, ph = Math.sin(lf * 1.26), ph2 = Math.sin(lf * 0.63);
      const expr = lf < 6 ? 'beam' : lf < BURST16 ? 'joy' : 'laugh';
      let sy = 1, sx = 1, roll = jit, y = 0;
      if (lf >= 12 && lf < BURST16) { const k2 = (lf - 12) / 5; roll = -0.06 * k2; sy = 1 + 0.045 * k2; }       // inhale: lean back
      else if (burst) { const k2 = lf - BURST16, big = Math.exp(-k2 * 0.16); sy = 1 + (0.1 * ph + 0.12 * big * Math.sin(k2 * 2.4)); sx = 1 - (sy - 1) * 0.8; roll = 0.045 * ph2 + 0.05 * big * Math.sin(k2 * 1.9); y = Math.abs(ph) * 0.05; }
      else roll = 0.012 * Math.sin(f * 1.9);
      return [person('jkw', { expr, L: 'belly', R: 'belly', blink: 0 }, [JK16[0], y, JK16[2]], { s: S16, sy, sx, roll, blob: true })];
    },
    ov: (g, lf, f, S) => {
      const lt = lf / 30, C = S.cam(lf, f, S), hd = FX.headAt('jkw', {});
      // tears of joy squirt out of both eyes (stronger after the burst)
      if (lf >= 7) for (let j = 0; j < 40; j++) for (const side of [-1, 1]) {
        const t0 = 7 + j * (lf < BURST16 ? 3.4 : 2.0) * (lf < BURST16 ? 1 : 0.8) + (side > 0 ? 1.3 : 0), a = lf - t0; if (a < 0 || a > 16) continue;
        const eye = FX.cardPt(JK16, S16, 300 + side * 42, hd.y + 8, C.pos), pr = FX.project(C, eye, f); if (!pr) continue;
        const t = a / 30, vx = side * (520 + (j % 3) * 130), vy = -(430 + (j % 4) * 110), x = pr.x + vx * t, y = pr.y + vy * t + 2600 * t * t * 0.5;
        sweat(g, x, y, 30 + (j % 3) * 8, clamp((16 - a) / 6));
      }
      if (lf >= BURST16) { const at = BURST16 / 30;
        FX.hahaBubble(g, 'HA!', 860, 330, 150, lt, at, 0.12); FX.hahaBubble(g, 'HA', 210, 410, 110, lt, at + 0.1, -0.15); FX.hahaBubble(g, 'HA!', 880, 1010, 100, lt, (BURST16 + 7) / 30, 0.2);
        FX.hahaBubble(g, 'HA', 190, 950, 92, lt, (BURST16 + 10) / 30, -0.1); FX.hahaBubble(g, 'HA!', 190, 190, 100, lt, (BURST16 + 14) / 30, 0.15); FX.hahaBubble(g, 'HA', 900, 170, 90, lt, (BURST16 + 17) / 30, -0.2); }
      if (lf >= BURST16 && lf < BURST16 + 6) { g.save(); g.globalAlpha = 0.5 * (1 - (lf - BURST16) / 6); speedLines(g, 540, 760, lt, { n: 34, a: 0.8, col: '#fff' }); g.restore(); }
    } },
  // ======================================================================= B17 bike giveaway
  bikeShot(),
  // ======================================================================= B18 syarat
  syaratShot(),
  // ======================================================================= B19 ikan
  ikanShot(),
];

// =========================================================================== B17
function bikeShot() {
  const FLY = [
    bikeFly(37, 12, [0.2, 1.9, 0.2], [-1.2, 0.36, 0.9], 1.5, 1, 0.72), bikeFly(41, 12, [-0.2, 1.9, 0.2], [1.25, 0.36, 0.8], 1.6, -1, 0.72),
    bikeFly(45, 12, [0.2, 1.9, 0.1], [-0.95, 0.36, 1.6], 1.2, 1, 0.72), bikeFly(49, 12, [-0.2, 1.9, 0.1], [1.0, 0.36, 1.5], 1.2, -1, 0.72),
  ];
  const BIG = bikeFly(42, 12, [0, 2.0, 0.3], [0.45, 0.5, 1.7], 1.4, 1, 1.0);
  const PARK = [[-1.05, -0.9], [-0.55, -1.3], [0.6, -1.3], [1.1, -0.9]];
  const camB17 = (lf) => { const c = camFromKeys([
    { f: 0, pos: [-1.8, 1.0, 6.4], look: [0.2, 1.5, 0], fov: 54, roll: 4 },
    { f: 20, pos: [0.6, 1.25, 6.0], look: [0.1, 1.55, 0], fov: 52, roll: -2 },
    { f: 40, pos: [0.2, 1.2, 5.7], look: [0.0, 1.6, 0], fov: 52, roll: 1.5 },
    { f: 60, pos: [-0.1, 1.1, 5.3], look: [0.1, 1.45, 0.3], fov: 54, roll: -1 },
    { f: 82, pos: [0.0, 1.0, 4.9], look: [0.0, 1.4, 0.5], fov: 54, roll: 2 },
  ], lf, { creep: 0.0004, kicks: [{ f: 54, a: 0.05 }] }); c.shake = 1.4 * impact(lf, 54, 10) + 0.4 * (impact(lf, 49, 5) + impact(lf, 45, 5) + impact(lf, 41, 5)); return c; };
  return { id: 'B17', set: 'b2_yard', light: 'bright',
    cam: camB17, dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.5, 0]), cinf: 7, near: 1 }),
    world: (lf, f) => {
      const bikes = [];
      FLY.forEach((fl, i) => { const b = fl(lf); if (b) bikes[i] = { x: b.x, y: b.y, z: b.z, rz: b.rz, s: b.s, spin: b.spin }; });
      const bg = BIG(lf); if (bg) bikes[4] = { x: bg.x, y: bg.y, z: bg.z, rz: bg.rz, s: bg.s, spin: bg.spin };
      PARK.forEach(([x, z], i) => { const pp = pop(lf, 6 + i * 2, 8); if (pp > 0) bikes[5 + i] = { x, y: 0.4 * Math.max(0.02, pp), z, ry: i < 2 ? 0.5 : -0.5, rz: 0, s: Math.max(0.02, pp) * 0.8, spin: lf * 0.03 }; });
      return { bikes, noBanner: true, noRibbon: true, flagWind: 1.6 }; },
    actors: (lf, f) => {
      const out = [], toss = lf >= 37, arm = (i) => (!toss ? 'hip' : (Math.floor((lf - 37) / 4) + i) % 2 ? 'up' : 'hang');
      const pp = Math.max(0.02, pop(lf, 8, 9));
      out.push(person('jkw', { expr: lf < 37 ? 'beam' : lf < 55 ? 'shout' : 'joy', blink: blinkAt(lf, 3), L: toss ? (lf >= 54 ? 'up' : arm(0)) : 'hip', R: toss ? (lf >= 54 ? 'up' : arm(1)) : 'hip' }, [0, 0, 0], { s: 1.1 * pp, ...life(f, 3), sy: 1 + 0.012 * Math.sin(f * 0.6) + (lf >= 37 && lf < 55 ? 0.03 * Math.sin(f * 1.3) : 0) }));
      const cr = [[-1.55, -0.5], [-2.2, 0.6], [-1.2, 1.1], [-2.7, 1.9], [-1.9, -1.6], [1.6, -0.5], [2.3, 0.7], [1.5, 1.8], [2.9, 1.9], [2.0, -1.7]];
      cr.forEach(([x, z], i) => { const sc = pop(lf, 4 + i, 8); if (sc <= 0) return; out.push(person(mk(i * 5 + 1), { expr: i % 2 ? 'joy' : 'beam', L: 'up', R: i % 3 ? 'up' : 'hang' }, [x, hop(f, i + 1, lf >= 37 ? 0.2 : 0.08, 0.36 + (i % 4) * 0.05), z], { s: (0.95 + (i % 3) * 0.05) * Math.max(0.02, sc), res: 0.5, ...life(f, i + 2, 1.4) })); });
      return out;
    },
    fx: (lf) => { const out = []; for (const [t0, x, z] of [[49, -1.2, 0.9], [53, 1.25, 0.8], [57, -0.95, 1.6], [61, 1.0, 1.5], [54, 0.45, 1.7]]) if (lf >= t0 && lf < t0 + 7) out.push(fx('dust', T.fxPuff, [q((lf - t0) / 7, 1)], [x - 0.0, 0.0, z], 1.0)); return out; },
    ov: (g, lf, f, S) => {
      const lt = lf / 30; tagPop(g, 'BAGI-BAGI', 540, 270, 56, lt, 39 / 30); tagPop(g, 'SEPEDA!', 540, 372, 64, lt, 54 / 30, -0.04);
      if (lf >= 41) FX.risers(g, lt, 44 / 30, 140, 940, 1330, 11, { seed: 3, gap: 0.12, r: 34, rise: 480 });
      if (lf >= 54) { g.save(); g.globalAlpha = 0.5 * impact(lf, 54, 6); speedLines(g, 540, 1000, lt, { n: 34, a: 0.8 }); g.restore(); confetti(g, 540, 1180, lt, 54 / 30, 60, { seed: 8 }); }
    } };
}
// =========================================================================== B18
function syaratShot() {
  const camB18 = (lf) => { const c = camFromKeys([
    { f: 0, pos: [0.8, 1.4, 5.3], look: [0.1, 1.5, 0.2], fov: 44, roll: 3.5 },
    { f: 30, pos: [0.2, 1.38, 4.8], look: [0.05, 1.47, 0.2], fov: 42, roll: -1 },
    { f: 61, pos: [0.0, 1.38, 4.4], look: [0.05, 1.45, 0.2], fov: 40, roll: 1.2 },
  ], lf, { creep: 0.0005, kicks: [{ f: 43, a: 0.05 }] }); c.shake = 1.1 * impact(lf, 43, 9); c.flash = 0.25 * impact(lf, 43, 3); return c; };
  return { id: 'B18', set: 'b2_yard', light: 'bright',
    cam: camB18, dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0.1, 1.3, 0.3]), cinf: 8, near: 1 }),
    world: (lf) => ({ noRibbon: true, noBanner: true, bikes: [{ x: 1.55, y: 0.4, z: -0.7, ry: -0.5, rz: 0, s: 0.8, spin: lf * 0.02 }], flagWind: 1.6 }),
    actors: (lf, f) => {
      const out = [], wink = lf >= 25;
      out.push(person('jkw', { expr: wink ? (lf >= 43 ? 'beam' : 'wink') : 'talk', blink: wink ? 0 : blinkAt(lf, 3), L: 'hip', R: wink ? 'thumb' : 'out' }, [0.5, 0, -0.2], { s: 1.05, ...life(f, 3), sy: 1 + 0.01 * Math.sin(f * 0.5) }));
      out.push(person('kid', { expr: lf >= 43 ? 'joy' : lf >= 25 ? 'think' : 'worry', blink: lf >= 43 ? 0 : blinkAt(lf, 7), L: lf >= 43 ? 'up' : 'cheek', R: lf >= 43 ? 'up' : 'hang', sweat: lf < 43 }, [-0.45, lf >= 43 ? hop(f, 1, 0.08, 0.5) : 0, 0.6], { s: 0.72, ...life(f, 7, 1.6) }));
      return out;
    },
    ov: (g, lf, f, S) => {
      const lt = lf / 30;
      // SYARAT? sign (wobbles), dims when the stamp lands
      { const k = clamp(lt / 0.34), sc = k < 1 ? elastic(k) : 1, dim = lf >= 43 ? 0.45 : 1; g.save(); g.globalAlpha = dim; g.translate(540, 380); g.rotate(Math.sin(lt * 7) * 0.05 * (lf < 43 ? 1 : 0.2) - 0.03); g.scale(sc, sc);
        g.save(); g.translate(14, 18); g.beginPath(); g.roundRect(-380, -150, 760, 300, 44); g.fillStyle = 'rgba(20,10,40,.28)'; g.fill(); g.restore();
        g.beginPath(); g.roundRect(-380, -150, 760, 300, 44); fillStroke(g, '#ffe14d', 14); g.beginPath(); g.roundRect(-355, -125, 710, 250, 34); g.lineWidth = 7; g.strokeStyle = '#b3242b'; g.stroke();
        text(g, 'SYARAT?', 0, 8, 150, '#7a1d1d', INK, 0, 'Poppins', 700); g.restore(); }
      if (lf >= 6 && lf < 43) sticker(g, '?', 170, 880, 120, lt, 6 / 30, { fill: '#fff', rot: -0.2, wob: 0.07 });
      if (lf >= 25 && lf < 43) sticker(g, 'GAMPANG', 540, 590, 118, lt, 25 / 30, { fill: '#3fd37a', stroke: INK, rot: -0.07, wob: 0.015 });
      FX.stampSlam(g, ['GAMPANG', 'BANGET!'], 540, 560, 124, lt, 43 / 30, { rot: -0.1, col: '#d8232a', k2: 1.1 });
      if (lf >= 43) { confetti(g, 540, 560, lt, 43 / 30, 60, { seed: 2 }); FX.sparkles(g, lt, 45 / 30, [90, 700, 900, 500], 7, { seed: 9, r: 42 }); }
    } };
}
// =========================================================================== B19
function ikanShot() {
  const KID = [-0.5, 0, 0.6], JK = [0.62, 0, -0.2];
  const camB19 = (lf) => { const c = camFromKeys([
    { f: 0, pos: [0.0, 1.35, 4.9], look: [0.05, 1.45, 0.3], fov: 46, roll: -3 },
    { f: 26, pos: [0.0, 1.35, 4.6], look: [0.0, 1.45, 0.3], fov: 44, roll: 1 },
    { f: 51, pos: [0.0, 1.35, 4.2], look: [0.0, 1.45, 0.3], fov: 42, roll: -1.5 },
  ], lf, { creep: 0.0005, kicks: [{ f: 14, a: 0.03 }, { f: 27, a: 0.04 }] }); c.shake = 0.5 * impact(lf, 27, 8); return c; };
  const POP = [14, 17, 20, 23, 25, 27];
  const SCR = [[130, 520], [380, 520], [620, 540], [140, 800], [370, 800], [540, 780]];        // where the fish bubble up (overlay pixels, projected onto the plane z=0.5)
  const C0 = camB19(26), FW = SCR.map(([x, y]) => FX.unproject(C0, x, y, 0.5));
  return { id: 'B19', set: 'b2_yard', light: 'bright',
    cam: camB19, dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.2, 0.4]), cinf: 7, near: 1 }),
    world: (lf) => ({ noRibbon: true, noBanner: true, bikes: [{ x: 1.5, y: 0.4, z: -0.3, ry: -0.6, rz: 0, s: 0.8, spin: lf >= 27 ? (lf - 27) * 0.3 * Math.exp(-(lf - 27) * 0.15) : 0 }], flagWind: 1.6 }),
    actors: (lf, f) => {
      const out = [], ans = lf >= 14;
      out.push(person('jkw', { expr: lf < 14 ? 'talkO' : lf < 27 ? 'smile_closed' : 'laugh', blink: blinkAt(lf, 3), L: 'hip', R: lf < 14 ? 'out' : 'thumb' }, JK, { s: 1.05, ...life(f, 3), sy: 1 + 0.01 * Math.sin(f * 0.5) }));
      out.push(person('kid', { expr: ans ? 'shout' : 'think', blink: ans ? 0 : blinkAt(lf, 7), L: ans ? 'up' : 'cheek', R: ans ? 'up' : 'hang' }, [KID[0], ans ? hop(f, 1, 0.06, 0.7) : 0, KID[2]], { s: 0.72, ...life(f, 7, 1.6) }));
      POP.forEach((a, i) => { const sc = pop(lf, a, 8, 2.2); if (sc <= 0) return; const [wx, wy, wz] = FW[i], sf = i === 5 ? 0.58 : 0.48, bob = Math.sin(f * 0.22 + i * 1.3) * 0.05, wag = Math.floor(((f * 0.07 + i * 0.3) % 1) * 4) / 4;
        out.push(card('fish' + i + '_' + wag, (p) => FX.fishCard(p, i, +wag, true), [wx, wy + bob - 1.226 * sf * Math.max(0.02, sc), wz], sf * Math.max(0.02, sc), { res: 0.5, order: i === 5 ? 6 : 4, roll: Math.sin(f * 0.2 + i) * 0.1 })); });
      return out;
    },
    ov: (g, lf, f, S) => {
      const lt = lf / 30, C = S.cam(lf, f, S);
      // JKW's speech bubble with the question
      const hd = FX.headAt('jkw', {}), mp = FX.project(C, FX.cardPt(JK, 1.05, 300, hd.y + 60, C.pos), f);
      { const k = clamp(lt / 0.3), sc = k < 1 ? elastic(k) : 1, a = lf > 30 ? clamp(1 - (lf - 30) / 8) : 1; if (a > 0 && sc > 0) { g.save(); g.globalAlpha = a; g.translate(540, 330); g.scale(sc, sc); g.rotate(Math.sin(lt * 6) * 0.012); g.translate(-540, -330);
        bubble(g, 540, 330, 800, 250, mp ? mp.x : 700, mp ? mp.y - 90 : 620, '#fff', 9); text(g, 'Sebutkan', 540, 290, 84, '#241726', INK, 0, 'Poppins', 700); text(g, 'nama-nama ikan!', 540, 380, 70, '#d62f33', INK, 0, 'Poppins', 700); g.restore(); } }
      POP.forEach((a, i) => { if (lf >= a && lf < a + 8) { const p = FX.project(C, FW[i], f); if (p) FX.sparkles(g, lt, a / 30, [p.x - 130, p.y - 130, 260, 260], 3, { seed: i + 1, r: 30, gap: 0.02 }); } });
      if (lf >= 27) { const bp = FX.project(C, [1.55, 1.1, -0.3], f); if (bp) { const k = clamp((lf - 27) / 24); g.save(); g.globalAlpha = 1 - k; g.translate(bp.x, bp.y - 50 - k * 30); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { line(g, s * (30 + i * 5) * 1.2, -18 - i * 16, s * (58 + i * 10) * 1.2, -34 - i * 22, 9, INK); line(g, s * (30 + i * 5) * 1.2, -18 - i * 16, s * (58 + i * 10) * 1.2, -34 - i * 22, 4, '#ffe14d'); } g.restore(); sticker(g, 'TRING!', 850, 540, 80, lt, 27 / 30, { fill: '#ffe14d', rot: -0.1, wob: 0.04 }); } }
    } };
}

// local helpers used above (thin wrappers so the shots read well)
function zoomed(g, z, cx, cy, fn) { FX.zoomed(g, z, cx, cy, fn); }
function tagPop(g, s, x, y, size, lt, at, rot) { FX.tagPop(g, s, x, y, size, lt, at, rot); }
function sparkles(g, lt, at, box, n, o) { FX.sparkles(g, lt, at, box, n, o); }
function medal(g, x, y, r, lt, at, o) { FX.medal(g, x, y, r, lt, at, o); }
