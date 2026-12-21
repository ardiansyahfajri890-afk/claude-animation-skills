// Nadiem Makarim reel — shots N1..N25. Timing slots from plan.js (tools/gib_plan.py on the ElevenLabs voice).
// Shot contract: see ../../NOTES.md. Everything is a pure function of the frame.
// Neutral by design: allegations are labelled DUGAAN, his denial is shown, verdict numbers follow the narration.
import { slot, camFromKeys, dist3, pop, rampf, impact, q, idle, blinkAt, M, lerp, clamp } from '../kit/shot.js';
import { person, card, fx, panel, T } from '../kit/actors.js';
import { wordT } from '../kit/words.js';
import { WORDS } from '../words_data.js';
import * as street from '../sets/g_street.js';
import * as stage from '../sets/g_stage.js';
export const SETS_N = { street, stage };

// ---- helpers ----
const S_ = {}; const sl = (id) => S_[id] || (S_[id] = slot(id));
const W = (id, word, after) => { const s = sl(id), w = wordT(word, after ?? s.start); return w ? Math.round((w.s - s.start) * 30) : 0; };
const ls = (lf) => lf / 30;
const speaking = (id, lf) => { const t = sl(id).start + lf / 30; return WORDS.some((w) => t >= w.s && t <= w.e); };
const flap = (id, lf, open = 'talk', shut = 'smile') => (speaking(id, lf) && Math.floor(lf / 4) % 2 === 0 ? open : shut);
const drawPerson2D = (g, who, o, x, y, s) => { g.save(); g.translate(x - 300 * s, y - 975 * s); g.scale(s, s); T.jkwFront(new T.Pen(g), who, o); g.restore(); };
const tag = (g, str, x, y, size, a) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(a, a); nameTag(g, str, 0, 0, size); g.restore(); };
const grad = (g, a, b) => { const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const GREEN = '#1fa54a';
const phone = (g, x, y, w, h, scr = '#f7f8fb') => { rrect(g, x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 70); fillStroke(g, '#1b1a21', 10); rrect(g, x - w / 2, y - h / 2, w, h, 46); g.fillStyle = scr; g.fill(); };
const stamp = (g, str, x, y, size, lt, at, col = '#d62f33', rot = -0.12) => { if (lt < at) return; const k = clamp((lt - at) / 0.22), sc = 1 + (1 - M.easeOut(k)) * 1.6; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = 0.35 + 0.65 * k;
  g.font = `700 ${size}px Poppins`; const w = g.measureText(str).width + size * 0.9, h = size * 1.5; rrect(g, -w / 2, -h / 2, w, h, 16); g.lineWidth = size * 0.12; g.strokeStyle = col; g.stroke(); rrect(g, -w / 2 + size * 0.14, -h / 2 + size * 0.14, w - size * 0.28, h - size * 0.28, 10); g.lineWidth = size * 0.05; g.stroke();
  text(g, str, 0, size * 0.04, size, col, col, 0); g.restore(); };
const moto = (g, x, y, s, col = GREEN) => { g.save(); g.translate(x, y); g.scale(s, s);
  for (const wx of [-110, 110]) { circle(g, wx, 0, 56); fillStroke(g, '#2a2a33', 10); circle(g, wx, 0, 22); fillStroke(g, '#c9ced8', 6); }
  path(g, [[-130, -40], [-40, -40], [10, -90], [90, -90], [130, -30], [60, -10], [-80, -10]]); fillStroke(g, col, 9);
  rrect(g, -110, -78, 120, 30, 14); fillStroke(g, '#1b1a21', 7); line(g, 90, -90, 120, -150, 9, INK); line(g, 100, -150, 150, -150, 9, INK); circle(g, 140, -60, 16); fillStroke(g, '#ffe9a0', 5); g.restore(); };
const laptop = (g, x, y, s, scr = '#2f63c9', label = '') => { g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -150, -200, 300, 200, 16); fillStroke(g, '#3b3f4a', 9); rrect(g, -130, -182, 260, 164, 8); g.fillStyle = scr; g.fill();
  if (label) text(g, label, 0, -100, 34, '#fff', INK, 0); path(g, [[-180, 0], [180, 0], [200, 30], [-200, 30]]); fillStroke(g, '#c9ced8', 9); g.restore(); };
const box = (g, x, y, s, label = 'CHROMEBOOK', col = '#c9925a') => { g.save(); g.translate(x, y); g.scale(s, s); rrect(g, -160, -120, 320, 240, 10); fillStroke(g, col, 9); line(g, -160, -50, 160, -50, 6, '#8a5a2c'); text(g, label, 0, 30, 40, '#fff', INK, 8); g.restore(); };
const scales = (g, x, y, s, tilt, L = '', R = '') => { g.save(); g.translate(x, y); g.scale(s, s); line(g, 0, -260, 0, 140, 16, INK); line(g, 0, -260, 0, 140, 10, '#d9a43a'); rrect(g, -110, 130, 220, 40, 14); fillStroke(g, '#d9a43a', 8); circle(g, 0, -270, 20); fillStroke(g, '#ffd23a', 6);
  g.save(); g.translate(0, -240); g.rotate(tilt); line(g, -260, 0, 260, 0, 14, INK); line(g, -260, 0, 260, 0, 8, '#d9a43a');
  for (const [sx, lab] of [[-1, L], [1, R]]) { const px = sx * 250, py = Math.sin(-tilt) * 0; g.save(); g.translate(px, py); g.rotate(-tilt); line(g, -70, 160, 0, 0, 4, INK); line(g, 70, 160, 0, 0, 4, INK); g.beginPath(); g.ellipse(0, 160, 100, 30, 0, 0, Math.PI); g.closePath(); fillStroke(g, '#d9a43a', 7); if (lab) text(g, lab, 0, 105, 40, '#fff', INK, 9); g.restore(); }
  g.restore(); g.restore(); };
const gavel = (g, x, y, s, ang) => { g.save(); g.translate(x, y); g.scale(s, s); rrect(g, -120, 60, 240, 50, 14); fillStroke(g, '#7a4a28', 8); g.save(); g.rotate(ang); line(g, 0, 0, 0, -230, 18, INK); line(g, 0, 0, 0, -230, 11, '#a0683a'); rrect(g, -90, -290, 180, 80, 24); fillStroke(g, '#8a5530', 9); g.restore(); g.restore(); };
const money = (g, x, y, s, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (let i = 0; i < 3; i++) { rrect(g, -110, -60 - i * 16, 220, 110, 10); fillStroke(g, '#7ec07a', 7); } circle(g, 0, -37, 30); fillStroke(g, '#5aa05a', 5); text(g, 'Rp', 0, -35, 32, '#fff', INK, 0); g.restore(); };
const xMark = (g, x, y, s, lt, at) => { if (lt < at) return; const k = popIn(lt, at); g.save(); g.translate(x, y); g.scale(k * s, k * s); line(g, -60, -60, 60, 60, 34, INK); line(g, 60, -60, -60, 60, 34, INK); line(g, -60, -60, 60, 60, 22, '#e8262d'); line(g, 60, -60, -60, 60, 22, '#e8262d'); g.restore(); };
const clouds = (g, lt, a = 1, col) => { for (let i = 0; i < 6; i++) drawCloud(g, ((i * 230 + lt * 40) % 1400) - 160, 160 + (i % 3) * 110, 1.3 + (i % 2) * 0.4, i + 2, a); };
const bolt = (g, x, y, s, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); path(g, [[0, 0], [60, 0], [20, 120], [80, 120], [-20, 320], [10, 170], [-50, 170]]); fillStroke(g, '#ffe14d', 8); g.restore(); };
const stormBg = (g, lt, seed = 0) => { grad(g, '#2a2f45', '#4a3a4a'); const fl = ((Math.floor(lt * 2.3 + seed) * 7919) % 13) === 0 ? 0.35 : 0; if (fl) { g.fillStyle = `rgba(255,255,240,${fl})`; g.fillRect(0, 0, 1080, 1920); } };
// courtroom flat (judges' bench at the top half, wood panels)
const courtBg = (g) => { grad(g, '#8a5a36', '#5a3820'); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)'; g.fillRect(i * 120, 0, 120, 1920); }
  circle(g, 540, 250, 90); fillStroke(g, '#d9a43a', 10); star5(g, 540, 250, 50, 0, '#fff3b0');
  g.fillStyle = '#3a2416'; g.fillRect(0, 1200, 1080, 720); };
const bench = (g) => { rrect(g, 90, 790, 900, 260, 16); fillStroke(g, '#6a3e20', 12); rrect(g, 70, 770, 940, 50, 12); fillStroke(g, '#8a5530', 10); for (let i = 0; i < 3; i++) { rrect(g, 150 + i * 280, 860, 220, 140, 10); fillStroke(g, 'rgba(0,0,0,.12)', 5, '#4a2a14'); } };
const polaroid = (g, x, y, s, rot, who, o, cap) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rrect(g, -200, -260, 400, 520, 14); fillStroke(g, '#fff', 10); g.save(); rrect(g, -180, -240, 360, 400, 8); g.clip(); grad(g, '#dfe7f5', '#a9c4e8'); drawPerson2D(g, who, o, 0, 520, 0.95); g.restore(); text(g, cap, 0, 210, 40, '#2a2a33', INK, 0); g.restore(); };
const flashes = (g, lt, at, n = 8) => { if (lt < at) return; for (let i = 0; i < n; i++) { const ph = (lt * 1.7 + i * 0.37) % 1; if (ph > 0.18) continue; const x = 120 + ((i * 271) % 840), y = 300 + ((i * 433) % 900); g.save(); g.globalAlpha = 1 - ph / 0.18; burst(g, x, y, 90, 10, '#fff'); g.restore(); } };
const NDM = 'ndmSuit';

export const SHOTS_N = [
  // ---------- N1: "Bayangkan, seorang pria yang berhasil membangun salah satu perusahaan teknologi terbesar di Indonesia," ----------
  { id: 'N1', set: 'stage', light: 'bright',
    world: (lf) => ({ screen: lf >= W('N1', 'teknologi') ? 'TEKNOLOGI|TERBESAR' : 'STARTUP', screenCol: GREEN }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.6, 10.0], look: [0, 2.0, 0], fov: 46 }, { f: 199, pos: [0.4, 1.85, 5.2], look: [0, 1.75, 0], fov: 38 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.8, 0]), cinf: 5 }),
    actors: (lf) => [person('ndmGreen', { expr: lf > W('N1', 'terbesar') ? 'beam' : 'smile', L: lf > W('N1', 'terbesar') ? 'up' : 'hip', R: 'out', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'BAYANGKAN...', 540, 240, 60, popIn(lt, 0.1)); tag(g, 'PERUSAHAAN TEKNOLOGI', 540, 360, 50, popIn(lt, ls(W('N1', 'teknologi'))));
      sticker(g, 'TERBESAR DI INDONESIA!', 540, 1250, 76, lt, ls(W('N1', 'terbesar')), { fill: '#ffd23a', rot: -0.04, wob: 0.03 });
      if (lt > ls(W('N1', 'Indonesia,'))) confetti(g, 540, 700, lt, ls(W('N1', 'Indonesia,')), 50); },
  },
  // ---------- N2: "justru harus menghadapi kasus korupsi ketika dirinya menjabat sebagai Menteri Pendidikan." ----------
  { id: 'N2', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf); stormBg(g, lt); clouds(g, lt, 0.5); },
    ov: (g, lf) => { const lt = ls(lf), kt = ls(W('N2', 'korupsi')), mt = ls(W('N2', 'Menteri'));
      bolt(g, 860, 120, 1.1, lt > kt && lt < kt + 0.5 ? 1 : 0);
      drawPerson2D(g, NDM, { expr: lt > kt ? 'shock' : 'neutral', L: 'hang', R: lt > kt ? 'temple' : 'hang', blink: blinkAt(lf, 3), headTilt: lt > kt ? -5 : 0 }, 540, 1380, 0.8);
      tag(g, 'JUSTRU...', 540, 240, 60, popIn(lt, 0.05));
      stamp(g, 'KASUS KORUPSI', 540, 420, 92, lt, kt);
      tag(g, 'SAAT MENJADI MENTERI', 540, 1660, 50, popIn(lt, mt)); },
  },
  // ---------- N3: "Sebelum dikenal sebagai menteri, Nadim lebih dulu mencuri perhatian lewat Gojek." ----------
  { id: 'N3', set: 'street', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [-1.6, 1.7, 7.6], look: [0, 1.5, 0], fov: 42 }, { f: 158, pos: [0.6, 1.75, 5.0], look: [0, 1.6, 0], fov: 38 }], lf, { kicks: [{ f: W('N3', 'Gojek.'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 0]), cinf: 6 }),
    actors: (lf) => { const gt = W('N3', 'Gojek.'); return [
      person('ndmGreen', { expr: lf > W('N3', 'Nadim') ? 'grin' : 'smile', L: lf > gt ? 'thumb' : 'hang', R: 'hip', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [-0.5, 0, 0], {}),
      person('driver', { expr: 'beam', L: 'hang', R: lf > gt ? 'thumb' : 'hang', facing: -1, blink: blinkAt(lf, 6), ...idle(lf, 6) }, [0.8, 0, -0.6], { s: 0.97 })]; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'SEBELUM JADI MENTERI', 540, 240, 52, popIn(lt, 0.1));
      tag(g, 'NADIEM MAKARIM', 540, 360, 62, popIn(lt, ls(W('N3', 'Nadim'))));
      sticker(g, 'GOJEK', 540, 1260, 150, lt, ls(W('N3', 'Gojek.')), { fill: GREEN, stroke: '#fff', rot: -0.05, wob: 0.03 }); },
  },
  // ---------- N4: "Berawal dari keresahannya melihat sulitnya mencari ojek, pada tahun 2010, ia mendirikan Gojek bersama rekan-rekannya." ----------
  { id: 'N4', set: 'street', light: 'golden',
    world: (lf) => ({}),
    cam: (lf) => camFromKeys([{ f: 0, pos: [1.8, 1.7, 7.8], look: [0, 1.5, 0], fov: 42 }, { f: W('N4', 'mendirikan'), pos: [0.4, 1.8, 7.4], look: [0, 1.5, 0], fov: 44 }, { f: 241, pos: [0, 1.9, 6.6], look: [0, 1.5, 0], fov: 44 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 0]), cinf: 5 }),
    actors: (lf) => { const dt = W('N4', 'mendirikan'), wait = lf < dt;
      const out = [person('ndmGreen', { expr: wait ? (Math.floor(lf / 45) % 2 ? 'think' : 'nervous') : 'beam', L: wait ? 'temple' : 'up', R: wait ? 'hip' : 'thumb', look: wait ? q(Math.sin(lf * 0.05) * 0.8, 2) : 0, blink: blinkAt(lf, 3), headTilt: wait ? q(4 * Math.sin(lf * 0.07), 1) : 0, ...(wait ? {} : idle(lf, 3)) }, [0, 0, 0], {})];
      if (!wait) for (let i = 0; i < 2; i++) { const k = M.easeOut(rampf(lf, dt + i * 6, dt + 20 + i * 6)); out.push(person(T.mkCrowd(70 + i * 3), { expr: 'grin', L: i ? 'up' : 'hang', R: i ? 'hang' : 'up', blink: blinkAt(lf, i + 8) }, [q((i ? 1 : -1) * lerp(3.4, 1.05, k), 2), 0, -0.5], { s: 0.96 })); }
      return out; },
    ov: (g, lf) => { const lt = ls(lf), ot = ls(W('N4', 'ojek,'));
      tag(g, 'SUSAH CARI OJEK', 540, 240, 56, popIn(lt, ot - 0.3));
      for (let i = 0; i < 3; i++) sticker(g, '?', 220 + i * 320, 420 + (i % 2) * 60, 120, lt, ot + i * 0.15, { fill: '#ffd23a', rot: 0.1, wob: 0.05 });
      calendar(g, 800, 640, 0.42, lt, { month: 'TAHUN', big: '2010', at: ls(W('N4', '2010,')) - 0.25 });
      sticker(g, 'GOJEK BERDIRI!', 540, 1260, 92, lt, ls(W('N4', 'mendirikan')) + 0.2, { fill: GREEN, stroke: '#fff', rot: -0.04, wob: 0.03 });
      tag(g, 'BERSAMA REKAN-REKANNYA', 540, 1660, 46, popIn(lt, ls(W('N4', 'bersama')))); },
  },
  // ---------- N5: "Awalnya, Gojek hanya menyediakan layanan pemesanan ojek melalui telepon." — call centre ----------
  { id: 'N5', skip3d: true,
    bg: (g, lf) => { grad(g, '#d8f2dd', '#8fd0a0'); g.fillStyle = '#7a5a3a'; g.fillRect(0, 1180, 1080, 740); },
    ov: (g, lf) => { const lt = ls(lf), tt = ls(W('N5', 'telepon.'));
      drawPerson2D(g, 'ndmWhite', { expr: Math.floor(lf / 5) % 2 && lt < tt + 0.6 ? 'talk' : 'smile', L: 'lift', R: 'hang', heldL: 'phone', blink: blinkAt(lf, 3) }, 420, 1330, 0.74);
      rrect(g, 120, 1130, 840, 70, 14); fillStroke(g, '#a0683a', 10);
      // desk phone ringing
      const rg = Math.sin(lt * 40) * (Math.floor(lt * 1.5) % 2 ? 6 : 0); g.save(); g.translate(790 + rg, 1060); rrect(g, -110, -40, 220, 100, 26); fillStroke(g, '#e8262d', 9); rrect(g, -120, -90, 240, 56, 26); fillStroke(g, '#c81f26', 9); rrect(g, -60, -20, 120, 60, 10); fillStroke(g, '#fff', 5); g.restore();
      if (Math.floor(lt * 1.5) % 2) for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha = 0.8; g.beginPath(); g.arc(790, 1000, 90 + i * 30, -2.4, -0.7); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore(); }
      tag(g, 'AWALNYA...', 540, 240, 60, popIn(lt, 0.05));
      { const k = popIn(lt, 0.6); if (k > 0) { g.save(); g.translate(700, 560); g.scale(k, k); bubble(g, 0, 0, 520, 160, -200, 150); text(g, 'Halo, pesan ojek?', 0, 4, 52, INK, INK, 0); g.restore(); } }
      sticker(g, 'LEWAT TELEPON', 540, 1680, 96, lt, tt, { fill: '#ffd23a', rot: -0.04, wob: 0.03 }); },
  },
  // ---------- N6: "Namun, pada tahun 2015, Gojek mulai berkembang pesat setelah meluncurkan aplikasi digitalnya." ----------
  { id: 'N6', skip3d: true,
    bg: (g, lf) => { grad(g, '#5fd08a', '#127a3a'); speedLines(g, 540, 860, ls(lf), { a: 0.18 }); },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('N6', 'aplikasi')), yt = ls(W('N6', '2015,'));
      const et = ls(W('N6', 'berkembang')) - 0.3; calendar(g, lt > et ? 860 : 540, lt > et ? 420 : 760, lt > et ? 0.34 : 0.62, lt, { month: 'TAHUN', big: '2015', at: yt - 0.25 });
      if (lt > et) { const k = popIn(lt, et); g.save(); g.translate(540, 1000); g.scale(k * 0.9, k * 0.9); g.translate(-540, -900);
        phone(g, 540, 900, 460, 820); g.save(); rrect(g, 310, 490, 460, 820, 46); g.clip(); g.fillStyle = GREEN; g.fillRect(310, 490, 460, 150); text(g, 'GOJEK', 540, 570, 64, '#fff', INK, 0);
        [['OJEK', '#1fa54a'], ['MAKAN', '#e8262d'], ['KIRIM', '#2f9bf0'], ['BELANJA', '#f39c2a']].forEach(([s, c], i) => { const x = 430 + (i % 2) * 220, y = 760 + Math.floor(i / 2) * 230, kk = popIn(lt, at + 0.2 + i * 0.12); if (kk <= 0) return; g.save(); g.translate(x, y); g.scale(kk, kk); rrect(g, -80, -80, 160, 160, 36); fillStroke(g, c, 7); text(g, s, 0, 120, 30, '#2a2a33', INK, 0); g.restore(); });
        g.restore(); g.restore(); }
      tag(g, 'BERKEMBANG PESAT', 540, 240, 58, popIn(lt, ls(W('N6', 'berkembang'))));
      sticker(g, 'APLIKASI DIGITAL!', 540, 1660, 90, lt, at + 0.3, { fill: '#ffd23a', rot: -0.04, wob: 0.03 }); },
  },
  // ---------- N7: "Perusahaan itu terus tumbuh." — chart ----------
  { id: 'N7', skip3d: true,
    bg: (g, lf) => { grad(g, '#eaf6ff', '#a9d4f5'); },
    ov: (g, lf) => { const lt = ls(lf);
      rrect(g, 110, 380, 860, 900, 30); fillStroke(g, '#fff', 10);
      for (let i = 0; i < 5; i++) { const h = clamp((lt - 0.1 - i * 0.18) / 0.4) * (120 + i * 140); rrect(g, 190 + i * 160, 1200 - h, 110, h, 10); fillStroke(g, i === 4 ? GREEN : '#7ec07a', 7); }
      const ak = clamp((lt - 0.8) / 0.6); if (ak > 0) { g.save(); g.globalAlpha = ak; path(g, [[200, 1120], [400, 1000], [560, 900], [720, 760], [880, 560]], false); g.lineWidth = 16; g.strokeStyle = '#e8262d'; g.lineCap = 'round'; g.stroke(); path(g, [[880, 520], [920, 610], [830, 590]]); fillStroke(g, '#e8262d', 6); g.restore(); }
      sticker(g, 'TERUS TUMBUH!', 540, 260, 110, lt, ls(W('N7', 'tumbuh.')) - 0.2, { fill: '#ffd23a', rot: -0.05, wob: 0.03 });
      drawPerson2D(g, 'ndmGreen', { expr: 'beam', L: 'up', R: 'hang', blink: blinkAt(lf, 3) }, 920, 1890, 0.45); },
  },
  // ---------- N8: "Dari layanan ojek online, Gojek berkembang menjadi layanan pesan antar makanan, pengiriman barang, hingga berbagai kebutuhan sehari-hari." ----------
  { id: 'N8', skip3d: true,
    bg: (g, lf) => { grad(g, '#fff3cf', '#ffc46a'); },
    ov: (g, lf) => { const lt = ls(lf);
      const items = [['OJEK ONLINE', 'ojek', 0.1], ['PESAN ANTAR MAKANAN', 'makanan,', 0], ['KIRIM BARANG', 'barang,', 0], ['KEBUTUHAN SEHARI-HARI', 'sehari-hari.', 0]];
      items.forEach(([s, w], i) => { const at = i === 0 ? 0.2 : ls(W('N8', w)) - 0.2, k = popIn(lt, at); if (k <= 0) return; const x = i % 2 ? 790 : 290, y = 560 + Math.floor(i / 2) * 520;
        g.save(); g.translate(x, y + Math.sin(lt * 3 + i) * 6); g.scale(k, k); rrect(g, -220, -200, 440, 400, 40); fillStroke(g, '#fff', 10);
        if (i === 0) moto(g, 0, 40, 0.8); else if (i === 1) { g.beginPath(); g.arc(0, 0, 120, 0, Math.PI); g.closePath(); fillStroke(g, '#fff', 9); ellipse(g, 0, 0, 120, 28); fillStroke(g, '#f2c46a', 7); for (let j = 0; j < 3; j++) { g.save(); g.globalAlpha = 0.5; line(g, -40 + j * 40, -40, -30 + j * 40 + Math.sin(lt * 5 + j) * 8, -110, 6, '#9aa3b0'); g.restore(); } }
        else if (i === 2) box(g, 0, 20, 0.7, 'PAKET', '#c9925a'); else { rrect(g, -100, -60, 200, 170, 18); fillStroke(g, '#2f9bf0', 9); g.beginPath(); g.arc(0, -60, 50, Math.PI, 0); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); text(g, '+', 0, 30, 110, '#fff', INK, 10); }
        text(g, s, 0, 160, s.length > 14 ? 30 : 38, '#2a2a33', INK, 0); g.restore(); });
      tag(g, 'GOJEK BERKEMBANG', 540, 240, 58, popIn(lt, ls(W('N8', 'berkembang')))); },
  },
  // ---------- N9: "Kesuksesannya membawa Nadim masuk ke pemerintahan." — palace ----------
  { id: 'N9', set: 'palace', light: 'day',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 1.4, 9.5], look: [0, 3.0, -20], fov: 46 }, { f: 101, pos: [0, 1.6, 7.0], look: [0, 2.0, -10], fov: 42 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.6, 2]), cinf: 3 }),
    actors: (lf) => { const z = lerp(-2.0, 2.4, lf / 101); return [person(NDM, { expr: 'smile', L: 'hang', R: 'lift', heldR: 'bag:#2a2a33', step: q((lf / 12) % 1, 2), blink: blinkAt(lf, 3) }, [0, 0, q(z, 2)], {})]; },
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'KESUKSESANNYA...', 540, 240, 58, popIn(lt, 0.05)); sticker(g, 'MASUK PEMERINTAHAN', 540, 400, 84, lt, ls(W('N9', 'pemerintahan.')) - 0.3, { fill: '#ffd23a', rot: -0.04, wob: 0.03 }); },
  },
  // ---------- N10: "Pada Oktober 2019, Presiden Joko Widodo menunjuknya sebagai Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi." ----------
  { id: 'N10', set: 'palace', light: 'bright',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.2, 9.0], look: [0, 1.8, 0], fov: 44 }, { f: 260, pos: [0.2, 1.8, 6.2], look: [0, 1.7, 0], fov: 40 }], lf, { kicks: [{ f: W('N10', 'Pendidikan,'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 4 }),
    actors: (lf) => { const wt = W('N10', 'menunjuknya'), mt = W('N10', 'Pendidikan,'); return [
      person('jkw', { expr: lf > wt ? 'smile' : 'neutral', L: lf > wt ? 'point' : 'hang', R: 'hang', facing: 1, look: 0.5, blink: blinkAt(lf, 4), ...idle(lf, 4) }, [-0.85, 0, 0], {}),
      person(NDM, { expr: lf > mt ? 'beam' : 'smile', L: 'hang', R: lf > mt ? 'salute' : 'hang', facing: -1, look: -0.4, blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0.85, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf);
      calendar(g, 850, 660, 0.4, lt, { month: 'OKTOBER', big: '2019', at: ls(W('N10', 'Oktober')) - 0.25 });
      tag(g, 'PRESIDEN JOKO WIDODO', 540, 240, 50, popIn(lt, ls(W('N10', 'Widodo')) - 0.3));
      const mt = ls(W('N10', 'Pendidikan,')); sticker(g, 'MENDIKBUDRISTEK', 540, 400, 92, lt, mt, { fill: '#ffd23a', rot: -0.04, wob: 0.03 });
      ['PENDIDIKAN', 'KEBUDAYAAN', 'RISET', 'TEKNOLOGI'].forEach((s, i) => { const at = ls(W('N10', ['Pendidikan,', 'Kebudayaan,', 'Riset,', 'Teknologi.'][i])); tag(g, s, 270 + (i % 2) * 540, 1640 + Math.floor(i / 2) * 110, 40, popIn(lt, at)); }); },
  },
  // ---------- N11: "Seorang pengusaha teknologi kini dipercaya mengurus pendidikan jutaan anak Indonesia." — classroom ----------
  { id: 'N11', skip3d: true,
    bg: (g, lf) => { grad(g, '#f6ead2', '#e8d2a8'); rrect(g, 120, 300, 840, 420, 16); fillStroke(g, '#2f5a44', 14, '#7a4a28'); },
    ov: (g, lf) => { const lt = ls(lf), jt = ls(W('N11', 'jutaan'));
      text(g, 'A B C  1 2 3', 540, 420, 64, '#f3f3e8', INK, 0); text(g, '+  ×  ÷', 540, 540, 64, '#f3f3e8', INK, 0);
      drawPerson2D(g, NDM, { expr: flap('N11', lf, 'talk', 'smile'), L: 'point', R: 'hang', blink: blinkAt(lf, 3) }, 860, 1150, 0.5);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, k = popIn(lt, jt - 0.6 + i * 0.07); if (k <= 0) continue; const x = 180 + c * 200 + (r ? 100 : 0), y = 1180 + r * 220;
        g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); drawPerson2D(g, T.mkCrowd(100 + i), { expr: i % 3 ? 'beam' : 'smile', L: i % 2 ? 'up' : 'hang', R: 'hang', blink: blinkAt(lf, i + 3) }, x, y, 0.3); g.restore(); }
      tag(g, 'PENGUSAHA → MENTERI', 540, 240, 52, popIn(lt, 0.1));
      sticker(g, 'JUTAAN ANAK!', 540, 830, 100, lt, jt, { fill: '#ffd23a', rot: -0.03, wob: 0.03 });
      tag(g, 'DI SELURUH INDONESIA', 540, 1680, 50, popIn(lt, jt + 0.4)); },
  },
  // ---------- N12: "Salah satu program yang menjadi sorotan adalah digitalisasi pendidikan melalui pengadaan laptop Chromebook untuk sekolah-sekolah." ----------
  { id: 'N12', skip3d: true,
    bg: (g, lf) => { grad(g, '#d6e6fb', '#8fb4e8'); g.fillStyle = '#c8b090'; g.fillRect(0, 1250, 1080, 670); },
    ov: (g, lf) => { const lt = ls(lf), dt = ls(W('N12', 'digitalisasi')), ct = ls(W('N12', 'Chromebook'));
      for (let i = 0; i < 6; i++) { const k = popIn(lt, ct - 1.6 + i * 0.1); if (k <= 0) continue; const x = 220 + (i % 3) * 320, y = 1180 - Math.floor(i / 3) * 210; g.save(); g.translate(x, y); g.scale(k, k); box(g, 0, 0, 0.85); g.restore(); }
      if (lt > ct) { const k = popIn(lt, ct); g.save(); g.translate(540, 760); g.scale(k * 1.4, k * 1.4); laptop(g, 0, 0, 1, '#2f63c9', 'LAPTOP'); g.restore(); }
      tag(g, 'SOROTAN', 540, 240, 60, popIn(lt, ls(W('N12', 'sorotan'))));
      sticker(g, 'DIGITALISASI PENDIDIKAN', 540, 380, 70, lt, dt, { fill: '#ffd23a', rot: -0.04, wob: 0.03 });
      sticker(g, 'CHROMEBOOK', 540, 1660, 110, lt, ct, { fill: '#fff', rot: -0.04 });
      tag(g, 'UNTUK SEKOLAH-SEKOLAH', 540, 1790, 42, popIn(lt, ls(W('N12', 'sekolah-sekolah.')))); },
  },
  // ---------- N13: "Namun, beberapa tahun kemudian, justru program inilah yang menyeret namanya ke dalam kasus hukum." ----------
  { id: 'N13', skip3d: true, tr: 'cut',
    bg: (g, lf) => { const lt = ls(lf); stormBg(g, lt, 3); clouds(g, lt, 0.6); },
    ov: (g, lf) => { const lt = ls(lf), st = ls(W('N13', 'menyeret')), ht = ls(W('N13', 'hukum.'));
      box(g, 760, 1260, 0.8); laptop(g, 760, 1120, 0.7, '#1b1a40', '');
      const pull = M.easeOut(clamp((lt - st) / 0.8)); drawPerson2D(g, NDM, { expr: lt > st ? 'shock' : 'neutral', L: lt > st ? 'reach' : 'hang', R: 'hang', blink: blinkAt(lf, 3), headTilt: lt > st ? 6 : 0 }, 360 + pull * 60, 1370, 0.7);
      bolt(g, 700, 140, 1.2, lt > ht && lt < ht + 0.5 ? 1 : 0);
      tag(g, 'BEBERAPA TAHUN KEMUDIAN...', 540, 240, 48, popIn(lt, ls(W('N13', 'beberapa'))));
      stamp(g, 'KASUS HUKUM', 540, 500, 100, lt, ht); if (lt > ht && lt < ht + 0.12) flash(g, 0.5); },
  },
  // ---------- N14: "Pada September 2025, Kejaksaan Agung menetapkan Nadim sebagai tersangka" ----------
  { id: 'N14', set: 'stage', light: 'interior',
    world: () => ({ screen: 'KEJAKSAAN|AGUNG', screenCol: '#7a2a2a' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.2, 8.4], look: [0, 1.9, 0], fov: 44 }, { f: 164, pos: [-0.3, 1.9, 6.4], look: [0, 1.8, 0], fov: 40 }], lf, { kicks: [{ f: W('N14', 'tersangka'), a: 0.06 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.7, 0]), cinf: 4 }),
    actors: (lf) => [person('jaksa', { expr: flap('N14', lf, 'talk', 'stern'), L: 'hang', R: 'lift', heldR: 'paper', blink: blinkAt(lf, 3), ...idle(lf, 3) }, [-0.7, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf), tt = ls(W('N14', 'tersangka'));
      calendar(g, 290, 560, 0.4, lt, { month: 'SEPTEMBER', big: '2025', at: ls(W('N14', 'September')) - 0.25 });
      tag(g, 'KEJAKSAAN AGUNG', 540, 240, 56, popIn(lt, ls(W('N14', 'Kejaksaan'))));
      const k = popIn(lt, ls(W('N14', 'menetapkan')) - 0.2); if (k > 0) { g.save(); g.translate(780, 860); g.scale(k, k); polaroid(g, 0, 0, 0.95, 0.06, NDM, { expr: lt > tt ? 'nervous' : 'neutral', L: 'hang', R: 'hang' }, 'NADIEM MAKARIM'); g.restore(); stamp(g, 'TERSANGKA', 780, 1000, 76, lt, tt); } },
  },
  // ---------- N15: "dalam kasus dugaan korupsi pengadaan laptop Chromebook dan Chrome Device Management periode 2019 sampai 2022." ----------
  { id: 'N15', skip3d: true,
    bg: (g, lf) => { grad(g, '#3a2a3a', '#1b1a2a'); },
    ov: (g, lf) => { const lt = ls(lf), a = ls(W('N15', '2019')), b = ls(W('N15', '2022.'));
      tag(g, 'DUGAAN KORUPSI', 540, 240, 64, popIn(lt, ls(W('N15', 'dugaan'))));
      { const k = popIn(lt, ls(W('N15', 'pengadaan')) - 0.1); if (k > 0) { g.save(); g.translate(540, 640); g.scale(k, k); laptop(g, -200, 0, 0.9, '#2f63c9', 'LAPTOP'); rrect(g, 90, -190, 280, 220, 20); fillStroke(g, '#5a5a66', 8); text(g, 'CDM', 230, -90, 70, '#fff', INK, 0); g.restore(); } }
      sticker(g, 'CHROMEBOOK', 340, 860, 50, lt, ls(W('N15', 'Chromebook')), { fill: '#fff', rot: -0.03 });
      sticker(g, 'CHROME DEVICE MGMT', 770, 960, 40, lt, ls(W('N15', 'Device')), { fill: '#fff', rot: 0.03 });
      // timeline
      const p = clamp((lt - a) / Math.max(0.3, b - a)); line(g, 160, 1160, 920, 1160, 14, '#5a5a66'); if (lt > a) line(g, 160, 1160, 160 + 760 * p, 1160, 14, '#e8262d');
      for (const [x, s, t] of [[160, '2019', a], [920, '2022', b]]) { const k = popIn(lt, t - 0.1); if (k <= 0) continue; circle(g, x, 1160, 26 * k); fillStroke(g, '#ffd23a', 7); text(g, s, x, 1260, 70 * k, '#fff', INK, 10); }
      tag(g, 'PERIODE', 540, 1080, 44, popIn(lt, ls(W('N15', 'periode')))); },
  },
  // ---------- N16: "Jaksa menduga terdapat penyalahgunaan wewenang dalam proses pengadaan yang menyebabkan kerugian negara." ----------
  { id: 'N16', skip3d: true,
    bg: (g, lf) => { grad(g, '#e9eef6', '#a9b8d0'); },
    ov: (g, lf) => { const lt = ls(lf), pt = ls(W('N16', 'penyalahgunaan')), kt = ls(W('N16', 'kerugian'));
      const tilt = lt > pt ? 0.25 * M.easeOut(clamp((lt - pt) / 0.6)) + Math.sin(lt * 3) * 0.02 : Math.sin(lt * 2) * 0.05; scales(g, 540, 960, 1.2, tilt, 'ATURAN', 'WEWENANG');
      tag(g, 'MENURUT JAKSA...', 540, 240, 58, popIn(lt, 0.05));
      sticker(g, 'DUGAAN PENYALAHGUNAAN WEWENANG', 540, 380, 46, lt, pt, { fill: '#fff', rot: -0.03 });
      if (lt > kt - 0.1) { for (let i = 0; i < 5; i++) { const t = lt - kt - i * 0.15; if (t < 0) continue; const y = 1080 + t * 500 + t * t * 300; if (y > 1900) continue; money(g, 300 + i * 120, y, 0.45, i * 0.4 + t * 2); } }
      sticker(g, 'KERUGIAN NEGARA', 540, 1680, 100, lt, kt, { fill: '#e0383a', rot: -0.04, wob: 0.03 }); },
  },
  // ---------- N17: "Nadim membantah tuduhan tersebut dan menyatakan dirinya tidak menerima aliran dana sebagaimana yang dituduhkan." ----------
  { id: 'N17', set: 'stage', light: 'bright',
    world: () => ({ screen: 'MEMBANTAH', screenCol: '#2f63c9' }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [0.3, 1.9, 6.6], look: [0, 1.7, 0], fov: 40 }, { f: 204, pos: [-0.2, 1.9, 5.4], look: [0, 1.75, 0], fov: 38 }], lf, { kicks: [{ f: W('N17', 'membantah'), a: 0.05 }] }),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.85, 0]), cinf: 8 }),
    actors: (lf) => { const bt = W('N17', 'membantah'); return [person(NDM, { expr: lf > bt ? 'determined' : 'neutral', L: lf > bt ? 'out' : 'hang', R: lf > W('N17', 'menyatakan') ? 'cheek' : 'hang', blink: blinkAt(lf, 3), headTilt: q(3 * Math.sin(lf * 0.05), 1), ...idle(lf, 3) }, [0, 0, 0], {})]; },
    ov: (g, lf) => { const lt = ls(lf), at = ls(W('N17', 'aliran'));
      sticker(g, 'MEMBANTAH', 540, 260, 120, lt, ls(W('N17', 'membantah')), { fill: '#fff', stroke: '#2f63c9', rot: -0.05, wob: 0.03 });
      if (lt > at - 0.2) { money(g, 820, 640, 1.1 * popIn(lt, at - 0.2), 0.1); xMark(g, 820, 610, 1.7, lt, at + 0.2); }
      tag(g, 'TIDAK MENERIMA ALIRAN DANA', 540, 1680, 46, popIn(lt, at)); },
  },
  // ---------- N18: "Kasus ini pun menjadi perhatian publik." — press flashes ----------
  { id: 'N18', skip3d: true,
    bg: (g, lf) => { grad(g, '#2a2a40', '#151520'); },
    ov: (g, lf) => { const lt = ls(lf);
      drawPerson2D(g, NDM, { expr: 'nervous', L: 'hang', R: 'hang', blink: blinkAt(lf, 3) }, 540, 1360, 0.8);
      for (let i = 0; i < 5; i++) { const x = 160 + i * 190, y = 1150 + (i % 2) * 40; line(g, x, y + 260, x + (540 - x) * 0.25, y, 10, '#3b3b44'); circle(g, x + (540 - x) * 0.25, y - 10, 34); fillStroke(g, ['#e8262d', '#2f63c9', '#ffd23a', '#3fa35b', '#9b59b6'][i], 6); }
      flashes(g, lt, 0.1, 10);
      sticker(g, 'PERHATIAN PUBLIK', 540, 300, 96, lt, ls(W('N18', 'perhatian')) - 0.1, { fill: '#ffd23a', rot: -0.04, wob: 0.03 }); },
  },
  // ---------- N19: "Bagaimana mungkin seorang mantan bos perusahaan teknologi yang pernah dipercaya mengurus pendidikan nasional, kini harus duduk sebagai terdakwa di pengadilan?" ----------
  { id: 'N19', skip3d: true,
    bg: (g, lf) => { const lt = ls(lf), kt = ls(W('N19', 'kini')) - 0.2; if (lt < kt) { grad(g, '#cfe0f5', '#8fa8d0'); speedLines(g, 540, 820, lt, { a: 0.12 }); } else courtBg(g); },
    ov: (g, lf) => { const lt = ls(lf), kt = ls(W('N19', 'kini')) - 0.2, tt = ls(W('N19', 'terdakwa'));
      if (lt < kt) {
        tag(g, 'BAGAIMANA MUNGKIN?', 540, 240, 60, popIn(lt, 0.05));
        polaroid(g, 320, 720, 0.9 * popIn(lt, ls(W('N19', 'bos')) - 0.2), -0.08, 'ndmGreen', { expr: 'beam', L: 'thumb', R: 'hang' }, 'BOS TEKNOLOGI');
        polaroid(g, 760, 1030, 0.9 * popIn(lt, ls(W('N19', 'pendidikan')) - 0.3), 0.07, NDM, { expr: 'smile', L: 'hang', R: 'salute' }, 'MENTERI');
        for (const [x, y, d] of [[880, 420, 0], [160, 1240, 0.3]]) sticker(g, '?', x, y, 140, lt, 1.2 + d, { fill: '#ffd23a', rot: 0.1, wob: 0.05 });
      } else {
        drawPerson2D(g, 'hakim', { expr: 'stern', L: 'hang', R: 'hang', blink: blinkAt(lf, 5) }, 540, 1000, 0.55); bench(g);
        drawPerson2D(g, NDM, { expr: lt > tt ? 'nervous' : 'neutral', L: 'hang', R: 'hang', blink: blinkAt(lf, 3), look: 0 }, 540, 1700, 0.62);
        rrect(g, 300, 1330, 480, 60, 10); fillStroke(g, '#6a3e20', 9);
        tag(g, 'PENGADILAN', 540, 520, 56, popIn(lt, ls(W('N19', 'pengadilan?'))));
        stamp(g, 'TERDAKWA', 540, 680, 90, lt, tt);
      } },
  },
  // ---------- N20: "Pada 30 Juni 2026, Pengadilan Tipikor menjatuhkan hukuman 10 tahun penjara kepada Nadim." ----------
  { id: 'N20', skip3d: true, tr: 'cut',
    bg: (g, lf) => courtBg(g),
    ov: (g, lf) => { const lt = ls(lf), vt = ls(W('N20', '10')), ht = vt - 0.15;
      drawPerson2D(g, 'hakim', { expr: lt > vt ? 'stern' : 'neutral', L: 'hang', R: 'hang', blink: blinkAt(lf, 5) }, 540, 1000, 0.55); bench(g);
      const sw = lt < ht - 0.4 ? -0.5 : lt < ht ? lerp(-0.5, -1.4, (lt - ht + 0.4) / 0.4) : lt < ht + 0.12 ? lerp(-1.4, 0.15, (lt - ht) / 0.12) : 0.15; gavel(g, 820, 760, 0.7, -sw * 0.6 - 0.3);
      calendar(g, 260, 560, 0.4, lt, { month: 'JUNI', big: 30, small: '2026', at: ls(W('N20', 'Juni')) - 0.3 });
      tag(g, 'PENGADILAN TIPIKOR', 540, 240, 54, popIn(lt, ls(W('N20', 'Pengadilan'))));
      if (lt > vt) { sticker(g, '10 TAHUN', 540, 1260, 150, lt, vt, { fill: '#fff', stroke: '#b3242b', rot: -0.04, wob: 0.02 }); tag(g, 'PENJARA', 540, 1680, 60, popIn(lt, ls(W('N20', 'penjara')))); }
      if (lt > ht + 0.1 && lt < ht + 0.22) flash(g, 0.5); ring(g, 820, 760, lt, ht + 0.1, 260); },
  },
  // ---------- N21: "Namun, perjuangan hukumnya belum selesai." ----------
  { id: 'N21', set: 'street', light: 'overcast',
    world: () => ({ road: true }),
    cam: (lf) => camFromKeys([{ f: 0, pos: [-2.0, 1.9, 7.9], look: [-2.0, 1.9, 0], fov: 40 }, { f: 95, pos: [-1.8, 1.9, 7.0], look: [-1.9, 1.9, 0], fov: 40 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [-1, 1.7, 0]), cinf: 6 }),
    actors: (lf) => [person(NDM, { expr: 'determined', L: 'hang', R: 'lift', heldR: 'paper', facing: 1, look: 0.4, blink: blinkAt(lf, 3), ...idle(lf, 3) }, [-1.4, 0, 0.4], {})],
    ov: (g, lf) => { const lt = ls(lf); tag(g, 'PERJUANGAN HUKUM', 540, 240, 58, popIn(lt, ls(W('N21', 'perjuangan')))); sticker(g, 'BELUM SELESAI', 540, 400, 110, lt, ls(W('N21', 'belum')), { fill: '#ffd23a', rot: -0.05, wob: 0.03 }); },
  },
  // ---------- N22: "Pada September 2026, Pengadilan Tinggi memangkas hukumannya menjadi 9 tahun penjara." ----------
  { id: 'N22', skip3d: true,
    bg: (g, lf) => { grad(g, '#3a3a58', '#1b1a30'); speedLines(g, 540, 860, ls(lf), { a: 0.1 }); },
    ov: (g, lf) => { const lt = ls(lf), mt = ls(W('N22', 'memangkas')), nt = ls(W('N22', '9'));
      calendar(g, 540, 560, 0.5, lt, { month: 'SEPTEMBER', big: '2026', at: ls(W('N22', 'September')) - 0.25 });
      tag(g, 'PENGADILAN TINGGI', 540, 240, 58, popIn(lt, ls(W('N22', 'Tinggi')) - 0.3));
      const k = popIn(lt, mt - 0.3); if (k > 0) { g.save(); g.translate(540, 1080); g.scale(k, k);
        const cut = lt > nt - 0.2, x0 = cut ? -220 : 0; text(g, '10', x0, 0, 220, cut ? '#9aa3b0' : '#fff', INK, 16); if (cut) { line(g, x0 - 150, 20, x0 + 150, -40, 22, '#e8262d'); text(g, '→', 0, 0, 140, '#fff', INK, 12); const kk = popIn(lt, nt); g.save(); g.translate(220, 0); g.scale(kk, kk); text(g, '9', 0, 0, 260, '#ffd23a', INK, 18); g.restore(); }
        g.restore(); }
      tag(g, 'DIPANGKAS', 540, 830, 50, popIn(lt, mt));
      if (lt > nt) tag(g, '9 TAHUN PENJARA', 540, 1680, 60, popIn(lt, nt + 0.2)); },
  },
  // ---------- N23: "Nadim tetap menyatakan tidak bersalah dan mengajukan kasasi ke Mahkamah Agung." ----------
  { id: 'N23', skip3d: true,
    bg: (g, lf) => { grad(g, '#cfe0f5', '#e9eef6'); g.fillStyle = '#b9b2a0'; g.fillRect(0, 1250, 1080, 670); },
    ov: (g, lf) => { const lt = ls(lf), bt = ls(W('N23', 'bersalah')), kt = ls(W('N23', 'kasasi')), mt = ls(W('N23', 'Mahkamah'));
      { const k = popIn(lt, 0.15); if (k > 0) { g.save(); g.translate(540, 1080); g.scale(k, k); path(g, [[-420, -420], [0, -560], [420, -420]]); fillStroke(g, '#f1ede2', 10); rrect(g, -440, -430, 880, 40, 6); fillStroke(g, '#e6e0d0', 8);
        for (let i = 0; i < 6; i++) { rrect(g, -380 + i * 140, -380, 60, 330, 8); fillStroke(g, '#fbf8ef', 7); } rrect(g, -460, -50, 920, 60, 6); fillStroke(g, '#e6e0d0', 8); text(g, 'MAHKAMAH AGUNG', 0, -470, 44, '#7a1d1d', INK, 0); g.restore(); } }
      drawPerson2D(g, NDM, { expr: lt > bt ? 'determined' : 'neutral', L: lt > kt ? 'hold' : 'hang', heldL: lt > kt ? 'sign:KASASI:#2f63c9' : null, R: 'cheek', blink: blinkAt(lf, 3) }, 300, 1390, 0.72);
      tag(g, 'TETAP MENYATAKAN', 540, 240, 52, popIn(lt, ls(W('N23', 'tetap'))));
      sticker(g, 'TIDAK BERSALAH', 540, 370, 92, lt, bt, { fill: '#fff', rot: -0.04 });
      sticker(g, 'KE MAHKAMAH AGUNG', 640, 1300, 64, lt, mt, { fill: '#ffd23a', rot: 0.06, wob: 0.03 }); },
  },
  // ---------- N24: "Dari seorang pendiri Gojek yang sukses membangun kerajaan bisnis, menjadi menteri yang mengurus pendidikan, hingga akhirnya terseret dalam perkara korupsi." ----------
  { id: 'N24', skip3d: true,
    bg: (g, lf) => { grad(g, '#2a2a3a', '#14141e'); },
    ov: (g, lf) => { const lt = ls(lf); const P = [['PENDIRI GOJEK', 'pendiri', 'ndmGreen', 'beam', GREEN], ['MENTERI', 'menteri', NDM, 'smile', '#2f63c9'], ['PERKARA KORUPSI', 'terseret', NDM, 'nervous', '#b3242b']];
      P.forEach(([cap, w, who, ex, col], i) => { const at = ls(W('N24', w)) - 0.2, k = popIn(lt, at); if (k <= 0) return; const y = 410 + i * 380, x = 540 + (i - 1) * 0;
        g.save(); g.translate(x, y); g.scale(k, k); rrect(g, -470, -170, 940, 340, 26); fillStroke(g, col, 10); g.save(); rrect(g, -450, -150, 420, 300, 18); g.clip(); grad(g, '#eef3fb', '#c7d6ee'); drawPerson2D(g, who, { expr: ex, L: 'hang', R: i === 0 ? 'thumb' : 'hang', blink: blinkAt(lf, i + 3) }, -240, 330, 0.6); g.restore();
        text(g, cap, 220, 0, cap.length > 10 ? 44 : 60, '#fff', INK, 10); if (i === 2) stamp(g, 'DUGAAN', 220, 80, 36, lt, at + 0.3, '#ffd23a', -0.06); g.restore();
        if (i < 2 && lt > at + 0.5) { const kk = clamp((lt - at - 0.5) / 0.3); g.save(); g.globalAlpha = kk; path(g, [[520, y + 175], [560, y + 175], [540, y + 205]]); fillStroke(g, '#fff', 5); g.restore(); } });
      if (lt > ls(W('N24', 'korupsi.'))) tag(g, 'DARI PUNCAK KE MEJA HIJAU', 540, 1700, 46, popIn(lt, ls(W('N24', 'korupsi.')))); },
  },
  // ---------- N25: "Perjalanan Nadim Makarim menjadi pengingat bahwa jabatan dan kesuksesan besar selalu datang bersama tanggung jawab yang besar pula." ----------
  { id: 'N25', set: 'palace', light: 'golden', tr: 'cut',
    cam: (lf) => camFromKeys([{ f: 0, pos: [0, 2.2, 9.6], look: [0, 1.8, 0], fov: 44 }, { f: 298, pos: [0.2, 1.85, 6.0], look: [0, 1.75, 0], fov: 38 }], lf),
    dof: (lf, f, S, C) => ({ focus: dist3(C.pos, [0, 1.75, 0]), cinf: 4 }),
    actors: (lf) => [person(NDM, { expr: lf > W('N25', 'tanggung') ? 'determined' : 'neutral', L: 'hang', R: 'hang', look: q(Math.sin(lf * 0.02) * 0.3, 2), blink: blinkAt(lf, 3), ...idle(lf, 3) }, [0, 0, 0], {})],
    ov: (g, lf) => { const lt = ls(lf), jt = ls(W('N25', 'jabatan')), tt = ls(W('N25', 'tanggung'));
      tag(g, 'PERJALANAN NADIEM MAKARIM', 540, 240, 46, popIn(lt, 0.2));
      if (lt > jt - 0.3) { const k = popIn(lt, jt - 0.3), tilt = lt > tt ? 0 : 0.2 * Math.cos(lt * 2); g.save(); g.translate(540, 640); g.scale(k * 0.7, k * 0.7); scales(g, 0, 0, 1, tilt, 'JABATAN', 'TANGGUNG'); g.restore(); }
      sticker(g, 'JABATAN BESAR', 540, 1650, 76, lt, jt + 0.6, { fill: '#fff', rot: -0.03 });
      sticker(g, '= TANGGUNG JAWAB BESAR', 540, 1770, 56, lt, tt, { fill: '#ffd23a', rot: 0.02, wob: 0.02 });
      const tEnd = (sl('N25').b - sl('N25').a) / 30; if (lt > tEnd - 1.2) tag(g, 'BAGAIMANA PENDAPATMU?', 540, 400, 50, popIn(lt, tEnd - 1.2)); },
  },
];

// slow push-in + drift on every flat (skip3d) shot so no frame ever freezes
const kb = (id, lf) => { const n = Math.max(1, sl(id).b - sl(id).a), t = lf / n; return { s: 1.015 + 0.045 * t, x: Math.sin(lf * 0.021) * 6, y: Math.cos(lf * 0.017) * 5 }; };
const wrapKB = (fn, id) => (g, lf) => { const k = kb(id, lf); g.save(); g.translate(540 + k.x, 960 + k.y); g.scale(k.s, k.s); g.translate(-540, -960); fn(g, lf); g.restore(); };
for (const s of SHOTS_N) if (s.skip3d) { if (s.bg) s.bg = wrapKB(s.bg, s.id); if (s.ov) s.ov = wrapKB(s.ov, s.id); }
