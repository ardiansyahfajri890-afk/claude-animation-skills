// ---------- shots ----------
const HIDE = ['m_solo', 'm_papan', 'm_potong', 'm_rangka', 'm_kursi', 'k_solo', 'k_p1', 'k_p2', 'k_p3', 'k_bagus', 'k_jelek', 'u_plang', 'a_plang', 's_karung',
  'r_sewa', 'r_plang', 'r_bangku', 'r_k1', 'r_k2', 'r_k3', 'r_meja', 'r_kursiMiring', 'r_gerobak', 'r_kursiJatuh', 'r_truk', 'u_balai', 'u_flag', 's_pasar',
  'u_mobil', 'r_mobil', 'r_smk', 's_pusk', 's_plus', 'j_kursi', 'p_flag'];
const SC = { adik1: 0.72, adik2: 0.66 };
const OPEN = { r_pintuL: { dr: [0, 1.75, 0] }, r_pintuR: { dr: [0, -1.75, 0] } };
const BALAI = (W) => { W.obj.u_fak = { v: false }; W.obj.u_ugm = { v: false }; };
const NOMIMBAR = (W) => { W.obj.p_mimbar = { v: false }; };
const U = 0.00225;                                              // metres per design unit at scale 1
const PL = (lines, bg, fg, bd) => plateC(lines.map(([t, px]) => ({ t, px })), bg, fg, bd);
const GOLD = ['#ffe9a8', '#7a1f1f', '#d63b34'], BLUE = ['#eef3fb', '#1f3a5f', '#2f4fa0'], CREAM = ['#f6f1de', '#5a2f1a', '#5a2f1a'], GREEN = ['#e9f3dc', '#2f6b3a', '#2f6b3a'], RED = ['#fffdf6', '#c9302c', '#c9302c'];
const conf = (X, f, f0, c, s) => { if (f >= f0) { const t = q(((f - f0) / 90) % 1, 2); X('conf' + t, (p) => TT.fxConfetti(p, t), c, s); } };
// 1: the car drives in along the cross path
const carX = (f) => lerp(-10.5, 0.2, M.easeOut(ramp(f, 58, 104)));
const SMKHIT = [188, 201, 214, 227, 240, 253];
// 4: the map and the places that shout his name [frame, lon, lat, tail on the right]
const MAPC = [0.1, 2.4, 0.9], MAPS = 1.0;
const mapPt = (lon, lat, dz = 0.03) => [MAPC[0] + (MAPX(lon) - 300) * U * MAPS, MAPC[1] + (500 - MAPY(lat)) * U * MAPS, MAPC[2] + dz];
const SHOUT = [[364, 99.5, 2.6, 0], [378, 114.5, 0.3, 0], [392, 121.0, -2.2, 1], [406, 137.5, -4.2, 1], [420, 106.9, -6.2, 0]];
// 5: winners' podium card
const JK = [0.1, 0, 2.0], JS = 1.6;
const blockAt = (k) => [JK[0] + (JUARA[k][0] - 300) * U * JS, JUARA[k][1] * U * JS];
// 14-16: the vote chart and the pair in front of it
const CH = [0.1, 2.72, 1.2], CS = 1.5;
const R1 = [{ v: 42.60, col: '#d63b34', lab: ['JOKOWI', '& AHOK'] }, { v: 34.05, col: '#3f7fc4', lab: ['FAUZI', 'BOWO'] }, { v: 23.35, col: '#9aa1ac', lab: ['4 PASANG', 'LAIN'] }];
const R2 = [{ v: 53.82, col: '#d63b34', lab: ['JOKOWI', '& AHOK'] }, { v: 46.18, col: '#3f7fc4', lab: ['FAUZI', 'BOWO'] }];
const barTop = (n, i, v) => [CH[0] + ((n === 3 ? [122, 300, 478] : [165, 435])[i] - 300) * U * CS, CH[1] + (500 - (668 - v * 4.6)) * U * CS];
const pair = (A, e1, e2, o1 = {}, o2 = {}, j = 0) => { A('cagub', [-0.42, j, 2.1], { expr: e1, ...o1 }); A('ahokKotak', [0.62, j, 2.1], { expr: e2, ...o2 }); };
const gangZ = (f) => lerp(-8.5, -0.6, ramp(f, 1901, 1972));

const DEF = {
  // "Awal tahun 2012, Pak Jokowi memakai mobil Esemka sebagai mobil dinasnya."
  esemka: { sets: ['kampus', 'far'], show: ['u_balai', 'u_flag', 'u_mobil'], ext: 22,
    cam: [{ f: 0, pos: [-0.5, 1.5, 11.8], look: [-0.55, 1.17, 7.5], fov: 32 }, { f: 56, pos: [-0.5, 1.5, 11.5], look: [-0.55, 1.18, 7.5], fov: 32 },
      { f: 100, pos: [0.3, 1.75, 15.4], look: [0.2, 1.75, 2.4], fov: 41 }, { f: 173, pos: [0.3, 1.75, 15.3], look: [0.2, 1.76, 2.4], fov: 41 }],
    world: (f, W) => { BALAI(W); W.obj.u_mobil = { p: [carX(f), 0, 2.4], r: [0, 0, -0.035 * bump(f, 100, 12)] }; },
    act: (f, A) => A('walikota', [-0.75, 0, 7.5], { expr: f < 62 ? 'smile' : f < 108 ? 'ooh' : 'grin', L: f < 56 ? 'hip' : 'hang', R: f >= 112 ? 'show' : f >= 8 && f < 50 ? 'pointUp' : 'hang', look: f >= 62 && f < 108 ? -0.7 : f >= 112 ? 0.5 : 0 }),
    fx: (f, X) => {
      if (f < 96) X('cal2012', (p) => TT.fxCalendar(p, 2012), [-0.28, 1.88, 7.7], 0.44 * pop(f, 5, 10) * (1 + 0.1 * bump(f, 22, 8)) * (1 - sm(f, 84, 96)));
      puff(X, f, 100, [-1.7, 0.45, 3.5], 1.3, 14);
      if (f >= 98) X('pESEMKA', PL([['MOBIL', 64], ['ESEMKA', 118]], ...GOLD), [0.2, 3.1, 2.8], 1.9 * pop(f, 98, 9));
      if (f >= 132) X('sDINAS', signC('MOBIL DINAS', ...BLUE), [0.2, 2.2, 3.0], 1.45 * pop(f, 132, 9));
      spark(X, f, 106, [1.7, 3.9, 2.9], 0.5, 18); spark(X, f, 112, [-1.3, 3.6, 2.9], 0.4, 18);
    },
  },
  // "Mobil ini dirakit oleh anak-anak SMK."
  smk: { sets: ['rakabu', 'far'], show: ['r_smk', 'r_mobil'], ext: 16,
    cam: [{ f: 174, pos: [0.3, 1.7, 13.4], look: [0.15, 1.7, 2.0], fov: 38 }, { f: 264, pos: [0.3, 1.7, 12.9], look: [0.15, 1.72, 2.0], fov: 38 }],
    world: (f, W) => { Object.assign(W.obj, OPEN); W.obj.r_mobil = { p: [-0.45, 0, 1.0] }; W.obj.r_smk = { s: 1 + 0.08 * bump(f, 236, 12) }; },
    act: (f, A) => { const yay = f >= 226;
      A('smk1', [-1.05, 0, 3.4], { expr: 'firm', R: 'hammer', propR: 'wrench', strike: q(strikeK(f, SMKHIT), 2), look: 0.5 });
      A('smk2', [1.1, 0, 1.35], { expr: yay ? 'grin' : 'smile', L: 'up', propL: 'wrench', look: -0.3 });
      A('smk3', [1.38, yay ? 0.04 * Math.abs(osc(f, 10)) : 0, 3.6], { expr: yay ? 'laugh' : 'grin', L: yay ? 'up' : 'thumb', R: yay ? 'up' : 'hang', look: -0.5 });
    },
    fx: (f, X) => { SMKHIT.forEach((t) => spark(X, f, t, [-0.65, 0.95, 3.45], 0.3, 10)); [[238, [-1.3, 4.5]], [244, [1.5, 4.4]], [250, [0.1, 4.8]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, -2.6], 0.6, 16)); },
  },
  // "Beritanya langsung ramai di mana-mana."
  berita: { sets: ['kampus', 'far'], show: ['u_balai', 'u_flag', 'u_mobil'], ext: 16,
    cam: [{ f: 265, pos: [0.05, 1.45, 11.6], look: [0, 1.32, 4.4], fov: 35 }, { f: 342, pos: [0.05, 1.45, 11.4], look: [0, 1.33, 4.4], fov: 35 }],
    world: (f, W) => { BALAI(W); W.obj.u_mobil = { p: [0.9, 0, 2.2] }; },
    act: (f, A) => {
      A('walikota', [0, 0, 4.4], { expr: Math.floor(f / 10) % 2 ? 'grin' : 'smile', R: f >= 300 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), L: 'hip' });
      A('wartawan1', [-0.64, 0, 5.2], { facing: 1, expr: 'ooh', R: 'point', propR: 'mic', look: 0.7 });
      A('wartawan2', [0.66, 0, 5.3], { facing: -1, expr: 'smile', L: 'holdUp', propL: 'camera', look: -0.7 });
    },
    fx: (f, X) => {
      for (let f0 = 270; f0 < 338; f0 += 13) burst(X, f, f0, [0.5, 1.32, 5.4], 0.42, '#ffffff', 5);
      if (f >= 296) X('koranA', koranC('MOBIL ESEMKA', 'JADI MOBIL DINAS'), [0, 2.62, 4.9], 0.9 * pop(f, 296, 9), { roll: -0.04 });
      if (f >= 312) X('koranB', koranC('ESEMKA!', 'DIRAKIT ANAK SMK'), [-0.72, 2.2, 4.8], 0.4 * pop(f, 312, 8), { roll: 0.2 });
      if (f >= 320) X('koranC', koranC('RAMAI!', 'MOBIL WALI KOTA SOLO'), [0.74, 2.15, 4.8], 0.4 * pop(f, 320, 8), { roll: -0.22 });
    },
  },
  // "Nama Pak Jokowi makin dikenal di seluruh Indonesia."
  kenal: { sets: ['podium'], ext: 9,
    cam: [{ f: 343, pos: [0.2, 1.7, 5.5], look: [0.1, 1.78, 0.6], fov: 34 }, { f: 452, pos: [0.2, 1.7, 5.4], look: [0.1, 1.79, 0.6], fov: 34 }],
    act: (f, A) => A('walikota', [0.05, 0, 0], { expr: f < 364 ? 'smile' : f < 410 ? 'amazed' : 'grin', R: f >= 410 ? 'wave' : 'hang', wv: q(osc(f, 12), 1) }),
    fx: (f, X) => {
      X('peta', petaC('INDONESIA'), MAPC, MAPS * pop(f, 343, 9), { order: 4 });
      const s0 = mapPt(110.8, -7.57);
      for (let i = 0; i < 4; i++) { const f0 = 356 + i * 22; if (f >= f0 && f < f0 + 44) { const t = (f - f0) / 44; X('ring', ringC(), [s0[0], s0[1], s0[2] + 0.01], lerp(0.06, 0.62, t), { alpha: q(0.9 * (1 - t), 1) }); } }
      if (f >= 352) X('dotSolo', dotC(), [s0[0], s0[1], s0[2] + 0.02], 0.07 * pop(f, 352, 7));
      SHOUT.forEach(([f0, lon, lat, right]) => { if (f < f0) return; const c = mapPt(lon, lat);
        X('dotY', dotC('#f4c531'), c, 0.05 * pop(f, f0, 6));
        const s = 0.34 * pop(f, f0, 7) * (1 - sm(f, f0 + 34, f0 + 42));
        X('bJ' + right, teriakC('JOKOWI!', '#c9302c', !!right), [c[0] + (right ? -1 : 1) * 170 * U * s, c[1] + 190 * U * s, c[2] + 0.02], s); });
    },
  },
  // "Di tahun yang sama, beliau juga masuk tiga besar wali kota terbaik dunia."
  dunia: { sets: ['podium'], ext: 10,
    cam: [{ f: 453, pos: [0.35, 1.6, 7.4], look: [0.35, 1.45, 2.0], fov: 33 }, { f: 492, pos: [0.35, 1.6, 7.2], look: [0.35, 1.46, 2.0], fov: 33 }, { f: 524, pos: [0.2, 2.0, 8.8], look: [0.12, 2.15, 2.0], fov: 38.5 }, { f: 605, pos: [0.2, 2.0, 8.7], look: [0.12, 2.15, 2.0], fov: 38.5 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const k = pop(f, 497, 10), [x3, h3] = blockAt(3), [x1, h1] = blockAt(1), [x2, h2] = blockAt(2);
      A('walikota', [x3, h3 * k, 1.9], { expr: f < 497 ? 'smile' : f < 524 ? 'ooh' : 'grin', R: f >= 560 ? 'wave' : f >= 524 ? 'thumb' : 'hang', wv: q(osc(f, 12), 1), L: f < 497 ? 'hip' : 'hang' }, {}, f >= 522 ? { medal: 3 } : null);
      if (f >= 505) A('mayor1', [x1, h1, 1.9], { expr: 'grin', R: 'up', propR: 'trophy' }, { s: Math.max(0.02, pop(f, 505, 9)) }, { medal: 1 });
      if (f >= 511) A('mayor2', [x2, h2, 1.9], { expr: 'laugh', L: 'wave', wv: q(osc(f, 11), 1) }, { s: Math.max(0.02, pop(f, 511, 9)) }, { medal: 2 });
    },
    fx: (f, X) => { const [x3, h3] = blockAt(3);
      if (f < 512) X('cal2012', (p) => TT.fxCalendar(p, 2012), [-0.08, 2.2, 2.1], 0.46 * pop(f, 457, 10) * (1 + 0.1 * bump(f, 470, 8)) * (1 - sm(f, 500, 512)));
      const ps = JS * pop(f, 497, 10); if (f >= 497) X('juara', juaraC, [JK[0], 1.069 * ps, JK[2]], ps, { order: 4 });
      puff(X, f, 495, [0.1, 0.5, 2.2], 1.8, 14);
      if (f >= 524) X('s3B', signC('3 BESAR', ...GOLD), [x3 + 0.04, h3 + 2.08, 2.25], 0.55 * pop(f, 524, 8));
      if (f >= 546) X('pWKTD', PL([['WALI KOTA', 78], ['TERBAIK DUNIA', 78]], ...BLUE), [0.1, 3.36, 2.2], 0.92 * pop(f, 546, 9));
      if (f >= 550) { const r = q(((f - 550) / 80) % 1, 2); X('globe' + r, globeC(r), [0.1, 3.98, 2.1], 0.45 * pop(f, 550, 9)); }
      [[528, [1.25, 2.9]], [552, [-0.72, 3.75]], [560, [0.9, 3.9]], [572, [-0.6, 3.0]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, 2.3], 0.24, 18));
    },
  },
  // "Nah, waktu itu Jakarta sedang mencari gubernur baru."
  jakarta: { sets: ['jakarta'], show: ['j_kursi'], ext: 16,
    cam: [{ f: 606, pos: [0.5, 1.6, 9.0], look: [0.2, 17, -60], fov: 40 }, { f: 636, pos: [0.5, 1.6, 8.9], look: [0.2, 16.4, -60], fov: 39.6 },
      { f: 668, pos: [-0.9, 1.55, 8.6], look: [0.25, 1.6, -1.3], fov: 42 }, { f: 720, pos: [-0.85, 1.55, 8.2], look: [0.27, 1.62, -1.3], fov: 41.6 }],
    world: (f, W) => { W.obj.j_kursi = { p: [0.5, 0, -1.3], r: [0, -0.12, 0], s: pop(f, 668, 9) }; },
    fx: (f, X) => {
      if (f >= 644) X('sJKT', signC('JAKARTA', ...GOLD), [0.55, 3.55, -0.9], 1.6 * pop(f, 644, 9));
      puff(X, f, 666, [0.5, 0.6, -1.0], 1.6, 14);
      if (f >= 689) X('pDICARI', PL([['DICARI:', 60], ['GUBERNUR BARU', 80]], ...RED), [0.55, 2.4, -1.0], 1.5 * pop(f, 689, 9));
      if (f >= 700) X('q', (p) => TT.fxQ(p), [0.5, 1.2 + 0.03 * osc(f, 24), -0.95], 0.3 * pop(f, 700, 8));
    },
  },
  // "Dan Pak Jokowi diajak maju."
  diajak: { sets: ['jakarta'], show: ['j_kursi'], ext: 14,
    cam: [{ f: 721, pos: [0.02, 0.65, 6.6], look: [0.02, 1.3, 0.3], fov: 34 }, { f: 795, pos: [0.02, 0.65, 6.35], look: [0.02, 1.31, 0.3], fov: 34 }],
    world: (f, W) => { W.obj.j_kursi = { p: [0.02, 0, -1.6] }; },
    act: (f, A) => {
      const w = f < 745, s = w ? stp(f, 721, 14) : 0, go = f >= 774, w2 = go && f < 792, s2 = w2 ? stp(f, 774, 12) : 0;
      A('walikota', [lerp(lerp(-1.9, -0.64, sm(f, 721, 745)), -0.36, sm(f, 774, 792)), hop(s) + hop(s2), 0.3], { facing: w || w2 ? 1 : 0, step: s || s2, expr: f < 756 ? 'smile' : f < 772 ? 'ooh' : 'firm', L: f >= 756 && f < 772 ? 'chin' : 'hang', R: go ? 'pointUp' : 'hang', look: 0.6 });
      A('pembeliKota', [0.6, 0, 0.3], { expr: f >= 750 ? 'grin' : 'smile', L: f >= 750 && f < 790 ? 'show' : 'hang', R: f >= 776 ? 'thumb' : 'hang', look: -0.6 });
    },
    fx: (f, X) => {
      if (f >= 754 && f < 792) X('bAYO', teriakC('AYO MAJU!', '#c9302c', true), [0.26, 2.2, 0.6], 0.7 * pop(f, 754, 8) * (1 - sm(f, 784, 792)));
      if (f >= 756 && f < 772) X('q', (p) => TT.fxQ(p), [-0.6, 2.15, 0.5], 0.28 * pop(f, 756, 7));
      if (f >= 772) X('ex#ffd84a', (p) => TT.fxExclaim(p, '#ffd84a'), [-0.62, 2.2, 0.5], 0.3 * pop(f, 772, 7) * (1 - sm(f, 786, 794)));
    },
  },
  // "Beliau berpasangan dengan Pak Basuki, yang biasa dipanggil Ahok."
  ahok: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 796, pos: [0.05, 0.65, 5.9], look: [0.02, 1.3, 0], fov: 33 }, { f: 918, pos: [0.05, 0.65, 5.7], look: [0.02, 1.31, 0], fov: 33.3 }],
    act: (f, A) => {
      const sh = f >= 862 && f < 894, by = sh ? 0.012 * osc(f, 6) : 0, k = sm(f, 850, 860);
      A('gubKerja', [lerp(-0.6, -0.38, k), by, 0], { expr: sh ? 'laugh' : f >= 836 ? 'grin' : 'smile', R: sh ? 'shake' : f >= 806 && f < 834 ? 'show' : 'hang', L: f >= 896 ? 'thumb' : 'hang', look: f >= 806 ? 0.6 : 0 });
      if (f >= 833) A('ahok', [lerp(0.62, 0.42, k), by, 0], { expr: sh ? 'laugh' : 'grin', L: sh ? 'shake' : 'hang', R: f >= 896 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), look: f < 896 ? -0.6 : 0 }, { s: Math.max(0.02, pop(f, 833, 9)) });
    },
    fx: (f, X) => {
      puff(X, f, 830, [0.62, 0.9, 0.2], 1.5, 14);
      if (f >= 840 && f < 893) X('sBAS', signC('PAK BASUKI', ...BLUE), [0.4, 2.14, 0.3], 0.6 * pop(f, 840, 8));
      if (f >= 893) X('sAHOK', signC('AHOK', ...GOLD), [0.42, 2.17, 0.3], 0.7 * pop(f, 893, 8));
      heart(X, f, 874, [0.02, 1.9, 0.3], 0.2, 22, 0.35); spark(X, f, 896, [0.86, 2.48, 0.3], 0.2);
    },
  },
  // "Ciri khas mereka gampang banget dikenali. Kemeja kotak-kotak."
  kotak: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 919, pos: [0.04, 0.65, 5.7], look: [0.02, 1.3, 0], fov: 33 }, { f: 1000, pos: [0.04, 0.65, 5.55], look: [0.02, 1.3, 0], fov: 33.3 }, { f: 1022, pos: [0.03, 0.8, 5.3], look: [0.02, 1.3, 0], fov: 33.5 }, { f: 1058, pos: [0.03, 0.8, 5.2], look: [0.02, 1.3, 0], fov: 33.8 }],
    act: (f, A) => { const pl = f >= 1012, j = pl ? 0.04 * bump(f, 1012, 10) : 0;
      A(pl ? 'cagub' : 'gubKerja', [-0.38, j, 0], { expr: pl ? 'grin' : f >= 944 ? 'think' : 'smile', L: pl ? 'hip' : 'hang', R: pl ? (f >= 1024 ? 'thumb' : 'hip') : f >= 944 ? 'chin' : 'hang', look: pl ? 0 : 0.4 });
      A(pl ? 'ahokKotak' : 'ahok', [0.42, j, 0], { expr: pl ? 'laugh' : 'smile', L: pl ? (f >= 1024 ? 'thumb' : 'hip') : 'hang', R: pl ? 'hip' : 'hang', look: pl ? 0 : -0.4 });
    },
    fx: (f, X) => {
      if (f >= 940 && f < 1010) X('q', (p) => TT.fxQ(p), [0.02, 2.2 + 0.03 * osc(f, 24), 0.2], 0.34 * pop(f, 940, 8) * (1 - sm(f, 1002, 1010)));
      puff(X, f, 1006, [-0.38, 1.0, 0.25], 1.5, 12); puff(X, f, 1008, [0.42, 1.0, 0.25], 1.5, 12); burst(X, f, 1012, [0.02, 1.1, 0.3], 0.8, '#fff3b0', 7);
      if (f >= 1018) X('pKOTAK', PL([['KEMEJA', 70], ['KOTAK-KOTAK', 84]], ...GOLD), [0.02, 2.2, 0.4], 0.8 * pop(f, 1018, 9));
      [[1022, [-0.7, 2.0]], [1030, [0.72, 1.95]], [1040, [0, 2.5]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, 0.4], 0.2));
    },
  },
  // "Tapi lawannya berat."
  lawan: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1059, pos: [0.5, 0.7, 5.6], look: [0.02, 1.3, 0], fov: 33 }, { f: 1111, pos: [0.44, 0.7, 5.45], look: [0.02, 1.31, 0], fov: 33 }],
    light: (f, L) => Object.assign(L, mixL(LIGHTS.siang, LIGHTS.mendung, sm(f, 1062, 1092))),
    tint: (f) => hexMix(TINT.siang, TINT.mendung, sm(f, 1062, 1092)),
    act: (f, A) => { const wr = f >= 1070;
      A('cagub', [-0.38, 0, 0], { expr: wr ? 'worry' : 'smile', R: wr ? 'temple' : 'hang', sweat: f >= 1080 ? 1 : 0, look: 0.6 });
      A('ahokKotak', [0.42, 0, 0], { expr: wr ? 'nervous' : 'smile', look: 0.7 });
    },
    fx: (f, X) => { if (f >= 1074) X('vs', vsC, [0.02, 2.3, 0.3], 0.55 * pop(f, 1074, 8) * (1 + 0.06 * bump(f, 1090, 8))); },
  },
  // "Gubernur yang sedang menjabat, Pak Fauzi Bowo."
  petahana: { sets: ['podium'], ext: 9,
    cam: [{ f: 1112, pos: [0.25, 1.35, 5.2], look: [0.06, 1.38, 0], fov: 32 }, { f: 1202, pos: [0.22, 1.35, 5.05], look: [0.06, 1.39, 0], fov: 32.3 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => A('foke', [0, 0, 0], { expr: f < 1168 ? 'firm' : 'smile', L: 'cross', R: 'cross', headTilt: q(f >= 1168 && f < 1186 ? 3 * bump(f, 1168, 18) : 0, 0) }),
    fx: (f, X) => {
      if (f >= 1120) X('pPETAHANA', PL([['GUBERNUR DKI', 76], ['SEDANG MENJABAT', 60]], ...BLUE), [0.06, 2.46, 0.1], 0.84 * pop(f, 1120, 9));
      if (f >= 1168) X('sFOKE', signC('PAK FAUZI BOWO', ...GOLD), [0.06, 2.04, 0.12], 0.9 * pop(f, 1168, 9));
    },
  },
  // "Banyak yang ragu."
  ragu: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1203, pos: [0.03, 0.65, 6.3], look: [0.02, 1.3, 0.1], fov: 33 }, { f: 1248, pos: [0.03, 0.65, 6.15], look: [0.02, 1.31, 0.1], fov: 33 }],
    act: (f, A) => {
      A('warga1', [-0.58, 0, 0.1], { expr: 'think', R: 'chin', headTilt: 4, look: 0.3 });
      A('warga2', [0.02, 0, 0.45], { expr: 'worry', L: 'cheek', look: -0.2 });
      A('warga3', [0.62, 0, 0], { expr: 'stern', L: 'cross', R: 'cross', look: -0.3 });
    },
    fx: (f, X) => [[1209, -0.56, 2.05], [1217, 0.04, 2.2], [1225, 0.64, 2.0]].forEach(([f0, x, y]) => { if (f >= f0) X('q#y', (p) => TT.fxQ(p, '?', '#ffd84a'), [x, y + 0.03 * osc(f, 22, x * 30), 0.5], 0.3 * pop(f, f0, 7)); }),
  },
  // "Masa wali kota dari kota kecil bisa menang di ibu kota?"
  masa: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1249, pos: [0.2, 1.05, 7.2], look: [0.1, 2.85, -8], fov: 42 }, { f: 1356, pos: [0.2, 1.05, 7.05], look: [0.1, 2.85, -8], fov: 42 }],
    act: (f, A) => A('cagub', [0.5, 0, 1.4], { expr: f < 1284 ? 'smile' : f < 1338 ? 'nervous' : 'firm', L: f >= 1284 && f < 1310 ? 'show' : 'hang', R: f >= 1338 ? 'pointUp' : 'hang', sweat: f >= 1312 && f < 1338 ? 1 : 0, look: f >= 1284 && f < 1310 ? -0.6 : 0, headTilt: q(f >= 1312 ? -4 : 0, 0) }),
    fx: (f, X) => {
      if (f >= 1262) X('sWK', signC('WALI KOTA', ...CREAM), [0.5, 1.96, 1.6], 0.62 * pop(f, 1262, 8));
      if (f >= 1284) X('kota', kotaC('KOTA KECIL'), [-0.5, 1.5, 1.6], 0.62 * pop(f, 1284, 9));
      if (f >= 1326) X('pIBU', PL([['IBU KOTA', 78], ['JAKARTA', 112]], ...GOLD), [0.1, 3.5, 1.2], 0.9 * pop(f, 1326, 9));
      if (f >= 1312) X('q', (p) => TT.fxQ(p), [-0.12, 2.6 + 0.04 * osc(f, 24), 1.5], 0.5 * pop(f, 1312, 8));
    },
  },
  // "Putaran pertama, Pak Jokowi unggul."
  putaran1: { sets: ['podium'], ext: 10,
    cam: [{ f: 1357, pos: [-0.5, 1.9, 8.6], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1434, pos: [-0.45, 1.9, 8.45], look: [0.1, 1.68, 1.5], fov: 35 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const win = f >= 1412; pair(A, win ? 'laugh' : 'ooh', win ? 'grin' : 'ooh', { L: win ? 'up' : 'hang', R: win ? 'up' : 'hang' }, { R: win ? 'thumb' : 'hang' }, win ? 0.05 * Math.abs(osc(f, 10)) : 0); },
    fx: (f, X) => { const t = q(M.easeOut(ramp(f, 1370, 1410)), 2), [bx, by] = barTop(3, 0, 42.6);
      X('ch1_' + t, chartC({ title: 'PUTARAN 1', bars: R1, t }), CH, CS * pop(f, 1357, 9), { order: 4 });
      burst(X, f, 1411, [bx, by, CH[2] + 0.15], 0.6, '#fff3b0', 7);
      if (f >= 1412) X('sUNGGUL', signC('UNGGUL!', ...GOLD), [bx + 0.1, by + 0.32, CH[2] + 0.2], 0.6 * pop(f, 1412, 8));
    },
  },
  // "Tapi belum cukup, jadi harus lanjut ke putaran kedua."
  belum: { sets: ['podium'], ext: 10,
    cam: [{ f: 1435, pos: [0.6, 1.9, 8.5], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1546, pos: [0.5, 1.9, 8.35], look: [0.1, 1.68, 1.5], fov: 35.3 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const go = f >= 1478; pair(A, f < 1456 ? 'ooh' : go ? 'firm' : 'worry', f < 1456 ? 'smile' : go ? 'firm' : 'nervous', { R: go ? 'pointUp' : 'hang', L: f >= 1456 && !go ? 'temple' : 'hang' }, { L: f >= 1514 ? 'thumb' : 'hang' }); },
    fx: (f, X) => { const two = f >= 1508, ln = q(sm(f, 1443, 1462), 2), [bx, by] = barTop(3, 0, 42.6);
      if (!two) X('ch1b_' + ln, chartC({ title: 'PUTARAN 1', bars: R1, t: 1, line: ln }), CH, CS, { order: 4 });
      else X('ch2_0', chartC({ title: 'PUTARAN 2', bars: R2, t: 0, line: 1 }), CH, CS * (0.9 + 0.1 * pop(f, 1508, 8)) * (1 + 0.04 * bump(f, 1516, 10)), { order: 4 });
      if (f >= 1456 && !two) X('cross', (p) => TT.fxCross(p), [bx, by + 0.42, CH[2] + 0.2], 0.2 * pop(f, 1456, 8));
      if (f >= 1480 && f < 1508) X('bLANJUT', bubbleC('LANJUT!', '#2f6fb0'), [0.1, 1.62, 2.5], 0.44 * pop(f, 1480, 8) * (1 - sm(f, 1500, 1508)));
      puff(X, f, 1504, [CH[0], CH[1] - 0.2, CH[2] + 0.3], 2.2, 10);
    },
  },
  // "Dan di putaran kedua, beliau menang lagi."
  menang: { sets: ['podium'], ext: 10,
    cam: [{ f: 1547, pos: [0.3, 1.9, 8.5], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1590, pos: [0.3, 1.9, 8.35], look: [0.1, 1.67, 1.5], fov: 35 }, { f: 1604, pos: [0.28, 1.9, 9.3], look: [0.1, 1.8, 1.5], fov: 35.4 }, { f: 1632, pos: [0.26, 1.9, 9.15], look: [0.1, 1.8, 1.5], fov: 35.4 }],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const win = f >= 1598, o = { L: win ? 'up' : 'hang', R: win ? 'up' : 'hang' }; pair(A, win ? 'laugh' : 'ooh', win ? 'laugh' : 'ooh', o, o, win ? 0.07 * Math.abs(osc(f, 9)) : 0); },
    fx: (f, X) => { const t = q(M.easeOut(ramp(f, 1558, 1596)), 2), win = f >= 1598, [bx, by] = barTop(2, 0, 53.82);
      X('ch2_' + t + (win ? 'w' : ''), chartC({ title: 'PUTARAN 2', bars: R2, t, line: 1, win: win ? 1 : 0 }), CH, CS * (1 + 0.05 * bump(f, 1597, 8)), { order: 4 });
      burst(X, f, 1597, [bx, by, CH[2] + 0.2], 0.8, '#fff3b0', 7);
      if (win) X('sMENANG', signC('MENANG!', '#e9f3dc', '#2f7a43', '#2f7a43'), [0.1, 3.6, 1.45], 1.05 * pop(f, 1598, 8));
      conf(X, f, 1598, [0.1, 2.4, 2.6], 1.7);
    },
  },
  // "Tanggal lima belas Oktober 2012, Pak Jokowi resmi jadi Gubernur DKI Jakarta."
  lantik: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 1633, pos: [-0.5, 0.7, 5.0], look: [-0.5, 1.33, 0.2], fov: 32 }, { f: 1700, pos: [-0.5, 0.7, 4.9], look: [-0.5, 1.33, 0.2], fov: 32.3 }, { f: 1736, pos: [0.1, 0.65, 6.4], look: [0.08, 1.3, 0.2], fov: 34 }, { f: 1817, pos: [0.1, 0.65, 6.25], look: [0.08, 1.31, 0.2], fov: 34.5 }],
    act: (f, A) => { const ok = f >= 1754;
      A('gubernur', [-0.38, 0, 0.2], { expr: ok ? 'grin' : 'firm', R: ok ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) });
      A('ahokWagub', [0.6, 0, -0.25], { expr: ok ? 'grin' : 'smile', L: f >= 1770 ? 'thumb' : 'hang', look: -0.3 });
    },
    fx: (f, X) => {
      if (f < 1720) X('cal15', (p) => TT.fxCalendar(p, 15, 'OKT 2012'), [-0.8, 2.16, 0.4], 0.5 * pop(f, 1639, 10) * (1 + 0.1 * bump(f, 1656, 8)) * (1 - sm(f, 1706, 1720)));
      burst(X, f, 1753, [0.08, 2.45, 0.5], 0.8, '#fff3b0', 7);
      if (f >= 1754) X('pGUB', PL([['GUBERNUR', 84], ['DKI JAKARTA', 84]], ...GOLD), [0.08, 2.45, 0.6], 0.9 * pop(f, 1754, 9));
      conf(X, f, 1756, [0.08, 2.2, 1.2], 1.6);
    },
  },
  // "Di Jakarta, kebiasaannya enggak berubah."
  kebiasaan: { sets: ['jakarta'], ext: 16,
    cam: [{ f: 1818, pos: [0.05, 0.65, 6.8], look: [0.03, 1.3, 0.2], fov: 35 }, { f: 1900, pos: [0.05, 0.65, 6.65], look: [0.03, 1.31, 0.2], fov: 35.3 }],
    act: (f, A) => { const w = f < 1872, s = w ? stp(f, 1818, 15) : 0;
      A('gubKerja', [0.02, hop(s), lerp(-6.5, 0.2, ramp(f, 1818, 1872))], { step: s, expr: 'grin', R: 'wave', wv: q(osc(f, 12), 1), L: w ? 'hang' : 'hip' });
      A('warga1', [-0.62, 0, 0.7], { expr: 'grin', R: f >= 1850 ? 'wave' : 'hang', wv: q(osc(f, 11, 3), 1), look: 0.5 });
      A('mhs1', [0.64, 0, 0.8], { expr: 'laugh', L: f >= 1856 ? 'up' : 'hang', look: -0.5 });
    },
    fx: (f, X) => {
      if (f >= 1858) X('sTETAP', signC('TETAP SAMA', ...GREEN), [-0.04, 2.25, 0.6], 0.8 * pop(f, 1858, 9));
      if (f >= 1876) X('check', (p) => TT.fxCheck(p), [0.62, 2.26, 0.65], 0.24 * pop(f, 1876, 8));
      heart(X, f, 1880, [-0.6, 1.95, 0.9], 0.2, 20, 0.35);
    },
  },
  // "Beliau tetap blusukan, masuk ke gang-gang sempit"
  gang: { sets: ['gang'], ext: 16,
    cam: [{ f: 1901, pos: [0.12, 1.6, 4.9], look: [0.05, 1.3, -4], fov: 37 }, { f: 1985, pos: [0.12, 1.6, 5.5], look: [0.05, 1.3, -4], fov: 37.5 }],
    light: (f, L) => { L.az = 97; L.el = 52; },
    act: (f, A) => { const w = f < 1972, s = w ? stp(f, 1901, 15) : 0;
      A('gubKerja', [0.05, hop(s), gangZ(f)], { step: s, expr: 'grin', R: 'wave', wv: q(osc(f, 12), 1), look: Math.floor(f / 28) % 2 ? 0.5 : -0.5 });
      A('tukang2', [-0.92, 0, -3.4], { expr: 'grin', R: 'wave', wv: q(osc(f, 12, 3), 1), look: 0.5 });
      A('warga3', [0.95, 0, -5.4], { expr: 'smile', L: 'thumb', look: -0.5 });
      A('warga2', [0.76, 0, -1.2], { expr: 'laugh', L: 'up', look: -0.5 });
      A('adik1', [-0.8, 0.1 * Math.abs(osc(f, 9)), -1.6], { expr: 'laugh', L: 'up', R: 'up' });
    },
    fx: (f, X) => { if (f >= 1925) X('sBLUS', signC('BLUSUKAN', ...GOLD), [0.05, 2.6, -0.2], 0.95 * pop(f, 1925, 9)); heart(X, f, 1950, [-0.9, 1.9, -3.2], 0.22, 24, 0.4); heart(X, f, 1966, [0.76, 1.9, -1.0], 0.22, 18, 0.4); },
  },
  // "dan pasar."
  pasar: { sets: ['gang'], ext: 16,
    cam: [{ f: 1986, pos: [0.1, 1.6, 23.8], look: [0.05, 1.5, 17], fov: 38 }, { f: 2020, pos: [0.1, 1.6, 23.5], look: [0.05, 1.5, 17], fov: 38 }],
    light: (f, L) => { L.az = 97; L.el = 52; },
    act: (f, A) => { const s = stp(f, 1986, 15);
      A('gubKerja', [0.05, hop(s), lerp(15.2, 17.2, ramp(f, 1986, 2020))], { step: s, expr: 'grin', R: 'wave', wv: q(osc(f, 12), 1), look: -0.5 });
      A('penjual', [-0.76, 0, 17.0], { expr: 'grin', R: 'show', look: 0.5 });
      A('ibuPasar', [0.74, 0, 17.6], { expr: 'laugh', L: 'wave', wv: q(osc(f, 11), 1), look: -0.5 });
      A('tukang3', [0.98, 0, 14.6], { expr: 'smile', L: 'thumb', look: -0.4 });
    },
    fx: (f, X) => { [[-1.3, 15.6], [-1.35, 13.1], [1.3, 16.2], [1.35, 13.6]].forEach(([x, z], i) => X('stall' + i, stallC(['#d63b34', '#2f6fb0', '#3f9a5a', '#e9a13b'][i], i), [x, 1.069, z], 1.0, { order: 0 })); },
  },
  // "Beliau juga meluncurkan Kartu Jakarta Sehat dan Kartu Jakarta Pintar,"
  kartu: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2021, pos: [0.03, 0.65, 5.9], look: [0.02, 1.3, 0], fov: 33 }, { f: 2152, pos: [0.03, 0.65, 5.75], look: [0.02, 1.31, 0], fov: 33.5 }],
    act: (f, A) => A('gubKerja', [0.02, 0, 0], { expr: f < 2062 ? 'smile' : 'grin', L: f >= 2062 ? 'up' : 'hang', R: f >= 2110 ? 'up' : f >= 2030 && f < 2058 ? 'pointUp' : 'hang' }),
    fx: (f, X) => {
      if (f >= 2062) X('kjs', kartuC('sehat'), [-0.39, 2.2, 0.3], 0.6 * pop(f, 2062, 9) * (1 + 0.08 * bump(f, 2089, 9)), { roll: 0.06 });
      if (f >= 2110) X('kjp', kartuC('pintar'), [0.43, 2.2, 0.3], 0.6 * pop(f, 2110, 9) * (1 + 0.08 * bump(f, 2136, 9)), { roll: -0.06 });
      spark(X, f, 2066, [-0.7, 2.5, 0.35], 0.2); spark(X, f, 2114, [0.74, 2.5, 0.35], 0.2);
    },
  },
  // "supaya warga lebih mudah berobat"
  berobat: { sets: ['klinik', 'far'], ext: 14,
    cam: [{ f: 2153, pos: [0.1, 1.5, 5.6], look: [0.05, 1.2, -0.8], fov: 34 }, { f: 2213, pos: [0.1, 1.5, 5.4], look: [0.05, 1.21, -0.8], fov: 34 }],
    act: (f, A) => { const w = f < 2186, s = w ? stp(f, 2153, 14) : 0, k = sm(f, 2153, 2186);
      A('ibuKjs', [lerp(-1.7, -0.5, k), hop(s), -0.8], { facing: w ? 1 : 0, step: s, expr: f >= 2190 ? 'grin' : 'smile', R: 'holdUp', propR: 'card', px: { col: '#3fae5a' }, look: 0.5 });
      A('adik2', [lerp(-1.15, 0.02, k), hop(s), -0.6], { facing: w ? 1 : 0, step: s, expr: 'smile', look: 0.5 });
      A('dokter', [0.66, 0, -0.9], { expr: f >= 2190 ? 'grin' : 'smile', L: f >= 2190 ? 'show' : 'hang', R: f >= 2196 ? 'thumb' : 'hang', look: -0.5 });
    },
    fx: (f, X) => { if (f >= 2160) X('kjsS', kartuC('sehat'), [-0.42, 2.05, -0.5], 0.4 * pop(f, 2160, 8)); if (f >= 2203) X('check', (p) => TT.fxCheck(p), [0.12, 2.07, -0.45], 0.18 * pop(f, 2203, 8)); heart(X, f, 2194, [0.05, 1.3, -0.4], 0.2, 16, 0.3); },
  },
  // "dan sekolah."
  sekolah: { sets: ['sekolah', 'far'], ext: 14,
    cam: [{ f: 2214, pos: [0.1, 1.3, 3.0], look: [0.05, 1.2, -3.4], fov: 34 }, { f: 2248, pos: [0.1, 1.3, 2.8], look: [0.05, 1.21, -3.4], fov: 33.8 }],
    world: (f, W) => { W.obj.s_sd = { dp: [0, -1.05, 0], s: 0.6 * (1 + 0.08 * bump(f, 2222, 10)) }; },
    act: (f, A) => { A('anakSD', [-0.45, 0.06 * Math.abs(osc(f, 10)), -3.4], { expr: 'laugh', L: 'up', R: 'up' }); A('anakSD2', [0.5, 0.06 * Math.abs(osc(f, 10, 5)), -3.2], { expr: 'grin', R: 'holdUp', propR: 'card', px: { col: '#3f7fc4' }, L: 'up' }); },
    fx: (f, X) => { if (f >= 2216) X('kjpS', kartuC('pintar'), [-0.05, 1.78, -3.0], 0.4 * pop(f, 2216, 8)); if (f >= 2226) X('check', (p) => TT.fxCheck(p), [0.5, 1.8, -2.95], 0.18 * pop(f, 2226, 8)); },
  },
  // "Dari tukang kayu,"
  r_kayu: { sets: ['mebel'], show: ['m_papan', 'm_potong'], ext: 10,
    cam: [{ f: 2249, pos: [1.2, 1.5, 2.9], look: [0, 1.1, -1.4], fov: 30 }, { f: 2288, pos: [0.95, 1.46, 2.4], look: [0, 1.12, -1.4], fov: 29 }],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.48, -1.5]), cinf: 7 }),
    act: (f, A) => A('tukang', [0, 0, -1.5], { expr: 'firm', R: 'saw', propR: 'saw', L: 'hold', sawT: q(osc(f, 7), 1), tilt: q(1.5 * osc(f, 7), 0) }),
    fx: (f, X) => { const t = q(((f - 2249) % 7) / 7, 1); X('sd' + t, (p) => TT.fxSawdust(p, t), [0.12, 0.96, -1.3], 0.3); },
  },
  // "jadi wali kota,"
  r_wali: { sets: ['podium'], ext: 9,
    cam: [{ f: 2289, pos: [0.2, 1.55, 3.6], look: [0.1, 1.6, 0], fov: 30 }, { f: 2325, pos: [0.2, 1.55, 3.4], look: [0.1, 1.62, 0], fov: 29.7 }],
    act: (f, A) => A('walikota', [0, 0, 0], { expr: 'grin', R: 'wave', wv: q(osc(f, 14) * 1.5, 1), L: 'belly' }),
    fx: (f, X) => { [[2292, -0.3], [2300, 0.32], [2308, -0.14], [2316, 0.26]].forEach(([f0, x]) => heart(X, f, f0, [x, 1.95, 0.9], 0.16, 24, 0.45)); },
  },
  // "sekarang jadi gubernur ibu kota."
  r_gub: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2326, pos: [0.05, 0.7, 3.9], look: [0.02, 1.38, 0], fov: 30 }, { f: 2338, pos: [0.05, 0.7, 3.82], look: [0.02, 1.38, 0], fov: 30 }, { f: 2360, pos: [0.05, 0.65, 5.7], look: [0.02, 1.3, 0], fov: 34 }, { f: 2403, pos: [0.05, 0.65, 5.55], look: [0.02, 1.31, 0], fov: 34.3 }],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.45, 0]), cinf: lerp(7, 0, sm(f, 2338, 2358)) }),
    act: (f, A) => A('gubernur', [0.02, 0, 0], { expr: f < 2351 ? 'smile' : 'grin', R: f >= 2356 ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) }),
    fx: (f, X) => { if (f >= 2351) X('pGUBIK', PL([['GUBERNUR', 86], ['IBU KOTA', 86]], ...GOLD), [0.02, 2.42, 0.4], 0.86 * pop(f, 2351, 9));
      [[2354, [-0.75, 2.2]], [2360, [0.8, 2.45]], [2368, [0.5, 2.8]], [2378, [-0.6, 2.8]]].forEach(([f0, [x, y]]) => spark(X, f, f0, [x, y, 0.4], 0.24, 18)); },
  },
  // "Tapi belum genap dua tahun, muncul kabar yang lebih besar lagi."
  kabar: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2404, pos: [0.05, 0.65, 5.9], look: [0.05, 1.3, 0], fov: 33 }, { f: 2460, pos: [0.05, 0.65, 5.75], look: [0.05, 1.3, 0], fov: 33 }, { f: 2478, pos: [0.08, 0.65, 6.3], look: [0.08, 1.36, 0], fov: 34 }, { f: 2538, pos: [0.08, 0.65, 6.15], look: [0.08, 1.37, 0], fov: 34.5 }],
    act: (f, A) => { const sh = f >= 2468; A('gubKerja', [-0.32, sh ? 0.05 * bump(f, 2468, 9) : 0, 0], { expr: sh ? (f < 2500 ? 'shock' : 'amazed') : 'smile', L: sh ? 'cheek' : 'hip', R: !sh && f >= 2412 && f < 2456 ? 'show' : 'hang', look: sh ? 0.5 : 0.3 }); },
    fx: (f, X) => {
      if (f < 2476) { const y = f < 2424 ? 2012 : f < 2440 ? 2013 : 2014; X('cal' + y, (p) => TT.fxCalendar(p, y), [0.42, 2.02, 0.3], 0.46 * pop(f, 2408, 9) * (1 + 0.1 * (bump(f, 2424, 7) + bump(f, 2440, 7))) * (1 - sm(f, 2464, 2476))); }
      burst(X, f, 2465, [0.1, 2.3, 0.5], 1.0, '#fff3b0', 7);
      if (f >= 2466) X('kabar', kabarC, [0.12, 2.3, 0.5], 0.84 * pop(f, 2466, 9) * (1 + 0.05 * bump(f, 2500, 9)));
      [[2474, -0.76, 1.95], [2484, 0.82, 1.9]].forEach(([f0, x, y]) => { if (f >= f0) X('q#y', (p) => TT.fxQ(p, '?', '#ffd84a'), [x, y + 0.03 * osc(f, 22, x * 30), 0.5], 0.26 * pop(f, f0, 7)); });
    },
  },
  // "Kira-kira, ke mana langkah Pak Jokowi selanjutnya?"
  kemana: { sets: ['jakarta'], ext: 14,
    cam: [{ f: 2539, pos: [0.1, 0.65, 6.4], look: [0.08, 1.3, 0], fov: 34 }, { f: 2633, pos: [0.1, 0.65, 5.95], look: [0.08, 1.3, 0], fov: 34.3 }],
    act: (f, A) => A('gubKerja', [-0.4, 0, 0], { expr: f < 2571 ? 'think' : f < 2596 ? 'ooh' : 'firm', L: f < 2590 ? 'chin' : 'hang', R: f >= 2596 ? 'point' : 'hang', look: 0.6, headTilt: q(f < 2590 ? 4 : 0, 0) }),
    fx: (f, X) => { const s = 1.1 * pop(f, 2545, 10); if (f >= 2545) X('tiang', tiangC('? ? ?'), [0.42, 1.069 * s, -0.1], s, { order: 4 });
      if (f >= 2575) X('q', (p) => TT.fxQ(p), [-0.36, 2.2 + 0.03 * osc(f, 26), 0.2], 0.36 * pop(f, 2575, 8)); },
  },
};
for (const s of SHOTS) if (!DEF[s.id]) throw new Error('no definition for shot ' + s.id);
