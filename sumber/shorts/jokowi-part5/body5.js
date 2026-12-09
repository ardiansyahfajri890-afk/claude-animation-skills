// ---------- shots ----------
const HIDE = ['m_solo', 'm_papan', 'm_potong', 'm_rangka', 'm_kursi', 'k_solo', 'k_p1', 'k_p2', 'k_p3', 'k_bagus', 'k_jelek', 'u_plang', 'a_plang', 's_karung',
  'r_sewa', 'r_plang', 'r_bangku', 'r_k1', 'r_k2', 'r_k3', 'r_meja', 'r_kursiMiring', 'r_gerobak', 'r_kursiJatuh', 'r_truk', 'u_balai', 'u_flag', 's_pasar',
  'u_mobil', 'r_mobil', 'r_smk', 's_pusk', 's_plus', 'j_kursi', 'p_flag'];
const SC = { adik1: 0.72, adik2: 0.66 };
const NOMIMBAR = (W) => { W.obj.p_mimbar = { v: false }; };
const U = 0.00225;                                              // metres per design unit at scale 1
const PL = (lines, bg, fg, bd) => plateC(lines.map(([t, px]) => ({ t, px })), bg, fg, bd);
const GOLD = ['#ffe9a8', '#7a1f1f', '#d63b34'], BLUE = ['#eef3fb', '#1f3a5f', '#2f4fa0'], CREAM = ['#f6f1de', '#5a2f1a', '#5a2f1a'], GREEN = ['#e9f3dc', '#2f6b3a', '#2f6b3a'], RED = ['#fffdf6', '#c9302c', '#c9302c'];
const conf = (X, f, f0, c, s) => { if (f >= f0) { const t = q(((f - f0) / 90) % 1, 2); X('conf' + t, (p) => TT.fxConfetti(p, t), c, s); } };
const K = (f, pos, look, fov) => ({ f, pos, look, fov });
const mapAt = (C, S_) => (lon, lat, dz = 0.03) => [C[0] + (MAPX(lon) - 300) * U * S_, C[1] + (500 - MAPY(lat)) * U * S_, C[2] + dz];
const KICKS = [], FLASH = [];
const kick = (f, a = 0.03) => { KICKS.push({ f, a }); return f; };
const DEF = {};

// "Kalian tahu enggak? Belum genap dua tahun jadi gubernur,"
{ const s = R('hook'), tTahu = wf('hook', 'tahu'), tBelum = wf('hook', 'belum'), tDua = wf('hook', 'dua'), tTahun = wf('hook', 'tahun'), tJadi = wf('hook', 'jadi');
  snd('pop', tTahu, 0.42); snd('blip', tTahu + 2, 0.3, 72); snd('pop', tBelum, 0.45); snd('flip', tDua, 0.32); snd('flip', tTahun, 0.32); snd('thunk', kick(tJadi, 0.02), 0.4); snd('pop', tJadi + 1, 0.4);
  DEF.hook = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.1, 0.65, 6.0], [0.08, 1.32, 0], 33), K(s.b, [0.1, 0.65, 5.7], [0.08, 1.33, 0], 33.4)],
    act: (f, A) => A('gubernur', [-0.34, 0, 0], { expr: f < tBelum ? 'grin' : 'smile', R: f < tBelum - 4 ? 'wave' : 'show', wv: q(osc(f, 13) * 1.3, 1), look: f >= tBelum ? 0.5 : 0 }),
    fx: (f, X) => {
      if (f >= tTahu && f < tBelum) X('q', (p) => TT.fxQ(p), [0.3, 2.14 + 0.03 * osc(f, 24), 0.3], 0.44 * pop(f, tTahu, 8) * (1 - sm(f, tBelum - 8, tBelum)));
      if (f >= tBelum) { const y = f < tDua ? 2012 : f < tTahun ? 2013 : 2014; X('cal' + y, (p) => TT.fxCalendar(p, y), [0.46, 2.02, 0.3], 0.46 * pop(f, tBelum, 9) * (1 + 0.1 * (bump(f, tDua, 7) + bump(f, tTahun, 7)))); }
      if (f >= tJadi) X('sGUBJ', signC('GUBERNUR', ...GOLD), [-0.34, 2.1, 0.3], 0.6 * pop(f, tJadi, 8));
    } };
}
// "Pak Jokowi dapat tugas yang jauh lebih besar. Kita lanjut ceritanya."
{ const s = R('tugas'), tDapat = wf('tugas', 'dapat'), tTugas = wf('tugas', 'tugas'), tLebih = wf('tugas', 'lebih'), tKita = wf('tugas', 'kita'), tLanjut = wf('tugas', 'lanjut');
  snd('whoosh', tDapat - 2, 0.35, 2200); snd('thunk', tTugas, 0.3, 110); snd('pop', tTugas, 0.4); snd('whoosh', tLebih - 3, 0.4, 2600); snd('thunk', kick(tLebih + 2, 0.04), 0.45); snd('sparkle', tLebih + 3, 0.42, 91); snd('pop', tLanjut, 0.45);
  DEF.tugas = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.05, 0.65, 5.9], [0.05, 1.3, 0], 33), K(tLebih - 4, [0.05, 0.65, 5.75], [0.05, 1.3, 0], 33), K(tLebih + 12, [0.08, 0.65, 6.3], [0.08, 1.36, 0], 34), K(s.b, [0.08, 0.65, 6.1], [0.08, 1.37, 0], 34.5)],
    act: (f, A) => { const sh = f >= tTugas, go = f >= tKita;
      A('gubernur', [-0.32, sh ? 0.05 * bump(f, tTugas, 9) : 0, 0], { expr: go ? 'grin' : sh ? (f < tLebih ? 'ooh' : 'amazed') : 'smile', L: sh && !go ? 'cheek' : 'hang', R: go ? 'pointUp' : 'hang', look: sh && !go ? 0.5 : 0.2 }); },
    fx: (f, X) => {
      if (f >= tDapat && f < tLebih + 6) { const k = M.easeOut(ramp(f, tDapat, tDapat + 12)), st = f >= tTugas; X('paperT' + (st ? 1 : 0), (p) => TT.fxPaper(p, st ? 'TUGAS|BARU' : ''), [0.44, lerp(3.3, 2.02, k), 0.3], 0.5 * (1 + 0.12 * bump(f, tTugas, 8)) * (1 - sm(f, tLebih - 2, tLebih + 6)), { roll: 0.1 * (1 - k) - 0.04 }); }
      burst(X, f, tLebih + 1, [0.1, 2.3, 0.5], 1.0, '#fff3b0', 7);
      if (f >= tLebih + 2 && f < tKita + 6) X('pTUGAS', PL([['TUGAS', 76], ['LEBIH BESAR', 96]], ...GOLD), [0.12, 2.32, 0.5], 0.84 * pop(f, tLebih + 2, 9) * (1 - sm(f, tKita - 2, tKita + 6)));
      if (f >= tLanjut) X('bLANJUT', bubbleC('LANJUT!', '#2f6fb0'), [0.3, 2.2, 0.5], 0.62 * pop(f, tLanjut, 8));
      [[tLebih + 8, -0.7, 2.0], [tLebih + 16, 0.84, 1.95]].forEach(([f0, x, y]) => spark(X, f, f0, [x, y, 0.5], 0.22, 18));
    } };
}
// "Tanggal empat belas Maret 2014, beliau ditunjuk jadi calon presiden."
{ const s = R('capres'), tEmpat = wf('capres', 'empat'), tMaret = wf('capres', 'maret'), t2014 = wf('capres', '2014'), tBeliau = wf('capres', 'beliau'), tDit = wf('capres', 'ditunjuk'), tCalon = wf('capres', 'calon'), tPres = wf('capres', 'presiden');
  FLASH.push(s.a); snd('flash', s.a, 1); snd('pop', s.a + 6, 0.45); snd('blip', tEmpat, 0.3, 72); snd('blip', tMaret, 0.3, 74); snd('blip', t2014, 0.3, 77); snd('pop', tDit - 2, 0.42); snd('stamp', tDit + 8, 0.42); snd('thunk', kick(tCalon, 0.04), 0.45); snd('ding', tCalon, 0.45); snd('sparkle', tCalon + 1, 0.42, 91); snd('applause', tCalon + 2, 0.24, 2.0);
  DEF.capres = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [-0.5, 0.7, 5.3], [-0.5, 1.33, 0.2], 32), K(tBeliau - 8, [-0.5, 0.7, 4.8], [-0.5, 1.34, 0.2], 32.3), K(tBeliau + 22, [0.1, 0.65, 6.4], [0.08, 1.3, 0.2], 34), K(s.b, [0.1, 0.65, 6.2], [0.08, 1.31, 0.2], 34.5)],
    act: (f, A) => { const got = f >= tDit + 8, ok = f >= tCalon;
      A('gubKerja', [-0.38, ok ? 0.05 * bump(f, tCalon, 9) : 0, 0.2], { expr: ok ? 'grin' : got ? 'ooh' : 'smile', R: ok && f >= tPres ? 'wave' : got && !ok ? 'show' : 'hang', L: f >= tEmpat && f < tBeliau - 6 ? 'pointUp' : 'hang', wv: q(osc(f, 13) * 1.3, 1), look: f >= tEmpat && f < tBeliau - 6 ? -0.5 : got && !ok ? 0.5 : 0 }); },
    fx: (f, X) => {
      if (f < tBeliau + 14) X('cal14', (p) => TT.fxCalendar(p, 14, 'MAR 2014'), [-0.67, 2.16, 0.4], 0.5 * pop(f, s.a + 6, 10) * (1 + 0.09 * (bump(f, tEmpat, 8) + bump(f, tMaret, 8) + bump(f, t2014, 8))) * (1 - sm(f, tBeliau + 2, tBeliau + 14)));
      if (f >= tDit - 2 && f < tCalon + 4) { const st = f >= tDit + 8; X('mandat' + (st ? 1 : 0), (p) => TT.fxPaper(p, st ? 'MANDAT' : ''), [0.5, 2.04, 0.5], 0.52 * pop(f, tDit - 2, 9) * (1 + 0.12 * bump(f, tDit + 8, 8)) * (1 - sm(f, tCalon - 4, tCalon + 4)), { roll: -0.05 }); }
      burst(X, f, tCalon - 1, [0.08, 2.45, 0.5], 0.9, '#fff3b0', 7);
      if (f >= tCalon) X('pCAPRES', PL([['CALON', 84], ['PRESIDEN', 104]], ...GOLD), [0.08, 2.46, 0.6], 0.84 * pop(f, tCalon, 9) * (1 + 0.05 * bump(f, tPres, 9)));
      conf(X, f, tCalon + 2, [0.08, 2.2, 1.2], 1.6);
    } };
}
// "Kabar itu beliau sampaikan waktu blusukan di Rumah Si Pitung, Jakarta Utara."
{ const s = R('pitung'), tDi = wf('pitung', 'di'), tRumah = wf('pitung', 'rumah'), tJkt = wf('pitung', 'jakarta');
  for (let f0 = s.a + 8; f0 < tDi - 6; f0 += 15) snd('shutter', f0, 0.34);
  snd('whoosh', tDi - 8, 0.3, 1500); snd('thunk', kick(tRumah, 0.02), 0.42); snd('pop', tRumah + 1, 0.42); snd('pop', tJkt, 0.45); snd('amb', s.a, 0.5, ['sea', R('cium').b]);
  DEF.pitung = { sets: ['pitung'], ext: 26,
    cam: [K(s.a, [0.0, 1.45, 6.8], [0, 1.32, 0.2], 36), K(tDi - 10, [0.0, 1.45, 6.6], [0, 1.33, 0.2], 36), K(tRumah + 8, [0.3, 1.7, 8.8], [0.15, 2.7, -8], 41), K(s.b, [0.3, 1.7, 8.6], [0.15, 2.73, -8], 41)],
    act: (f, A) => {
      A('gubKerja', [-0.05, 0, 0], { expr: Math.floor(f / 11) % 2 ? 'grin' : 'smile', R: 'show', L: 'hip', look: Math.floor(f / 40) % 2 ? 0.4 : -0.4 });
      A('wartawan1', [-0.7, 0, 0.8], { facing: 1, expr: 'ooh', R: 'point', propR: 'mic', look: 0.7 });
      A('wartawan2', [0.64, 0, 0.9], { facing: -1, expr: 'smile', L: 'holdUp', propL: 'camera', look: -0.7 });
    },
    fx: (f, X) => {
      for (let f0 = s.a + 8; f0 < tDi - 6; f0 += 15) burst(X, f, f0, [0.5, 1.3, 1.0], 0.4, '#ffffff', 5);
      if (f >= tRumah) X('sPITUNG', signC('RUMAH SI PITUNG', ...CREAM), [0.55, 9.6, -13], 4.6 * pop(f, tRumah, 9));
      if (f >= tJkt) X('sJAKUT', signC('JAKARTA UTARA', ...BLUE), [0.55, 8.2, -12.9], 4.0 * pop(f, tJkt, 9));
    } };
}
// "Di sana, beliau mencium bendera Merah Putih."
{ const s = R('cium'), tBeliau = wf('cium', 'beliau'), tCium = wf('cium', 'mencium'), tMerah = wf('cium', 'merah'), kF = tCium + 2;
  snd('steps', s.a, 0.18, [s.a + 22, 8]); snd('sparkle', kF + 2, 0.34, 84); snd('pop', tMerah, 0.42); for (let i = 0; i < 4; i++) snd('blip', kF + 6 + i * 13, 0.2, 81 + (i % 2) * 3);
  DEF.cium = { sets: ['pitung'], ext: 14,
    cam: [K(s.a, [0.78, 1.35, 5.5], [0.72, 1.45, 0], 31), K(kF - 4, [0.74, 1.35, 5.2], [0.68, 1.46, 0], 31), K(kF + 16, [0.62, 1.35, 4.5], [0.56, 1.47, 0], 31), K(s.b, [0.6, 1.35, 4.3], [0.55, 1.48, 0], 31)],
    world: (f, W) => { W.obj.pi_plang = { v: false }; if (f >= kF) W.obj.pi_flag = { v: false }; },
    act: (f, A) => { const w = f < s.a + 22, st = w ? stp(f, s.a, 13) : 0, ks = f >= kF;
      A('gubKerja', [lerp(-0.1, 0.4, sm(f, s.a, s.a + 22)), hop(st), 0], ks ? { expr: 'smile_closed', L: 'lick', R: 'lick', kiss: 1, headTilt: 0, blink: 0 } : { facing: w ? 1 : 0, step: st, expr: 'smile', R: f >= tBeliau - 4 ? 'show' : 'hang', look: 0.6 }); },
    fx: (f, X) => {
      for (let i = 0; i < 4; i++) heart(X, f, kF + 6 + i * 13, [0.42 + 0.14 * (i % 2 ? 1 : -1), 2.02, 0.3], 0.17, 26, 0.3);
      if (f >= tMerah) X('sMP', signC('MERAH PUTIH', ...RED), [0.55, 2.37, 0.3], 0.54 * pop(f, tMerah, 9));
    } };
}
// "Pasangannya adalah Pak Jusuf Kalla, yang biasa dipanggil Pak JK."
{ const s = R('jk'), tPak = wf('jk', 'pak', 0), tJusuf = wf('jk', 'jusuf'), tYang = wf('jk', 'yang'), tPak2 = wf('jk', 'pak', 1), tJK = wf('jk', 'jk');
  const in0 = tPak - 6, sh0 = tYang - 2, sh1 = tPak2 - 4;
  FLASH.push(s.a); snd('flash', s.a, 1); snd('whoosh', in0 - 6, 0.3); snd('thunk', kick(in0, 0.025), 0.45); snd('pop', in0 + 1, 0.42); snd('pop', tJusuf, 0.42); snd('sparkle', sh0 + 10, 0.32); snd('pop', tPak2, 0.42, 420);
  DEF.jk = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.05, 0.65, 5.9], [0.02, 1.3, 0], 33), K(s.b, [0.05, 0.65, 5.7], [0.02, 1.31, 0], 33.3)],
    act: (f, A) => { const sh = f >= sh0 && f < sh1, by = sh ? 0.012 * osc(f, 6) : 0, k = sm(f, sh0 - 10, sh0);
      A('gubKerja', [lerp(-0.6, -0.38, k), by, 0], { expr: sh ? 'laugh' : f >= in0 + 4 ? 'grin' : 'smile', R: sh ? 'shake' : f >= s.a + 8 && f < in0 + 2 ? 'show' : 'hang', L: f >= sh1 + 2 ? 'thumb' : 'hang', look: f >= s.a + 8 ? 0.6 : 0 });
      if (f >= in0) A('jk', [lerp(0.62, 0.42, k), by, 0], { expr: sh ? 'laugh' : 'grin', L: sh ? 'shake' : 'hang', R: f >= sh1 + 2 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), look: f < sh1 ? -0.6 : 0 }, { s: Math.max(0.02, pop(f, in0, 9)) }); },
    fx: (f, X) => {
      puff(X, f, in0 - 3, [0.62, 0.9, 0.2], 1.5, 14);
      if (f >= tJusuf && f < tPak2) X('sJKL', signC('PAK JUSUF KALLA', ...BLUE), [0.3, 2.17, 0.3], 0.84 * pop(f, tJusuf, 8));
      if (f >= tPak2) X('sJK', signC('PAK JK', ...GOLD), [0.42, 2.17, 0.3], 0.7 * pop(f, tPak2, 8) * (1 + 0.08 * bump(f, tJK, 8)));
      heart(X, f, sh0 + 10, [0.02, 1.9, 0.3], 0.2, 22, 0.35); spark(X, f, tPak2 + 3, [0.86, 2.48, 0.3], 0.2);
    } };
}
// "Lawannya cuma satu pasangan."
{ const s = R('lawan'), tCuma = wf('lawan', 'cuma'), tSatu = wf('lawan', 'satu');
  snd('sting', kick(tCuma, 0.04), 0.3); snd('thunk', tCuma, 0.32, 70); snd('pop', tSatu, 0.42, 300); snd('blip', tSatu, 0.32, 69);
  DEF.lawan = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.5, 0.7, 5.6], [0.02, 1.3, 0], 33), K(s.b, [0.44, 0.7, 5.45], [0.02, 1.31, 0], 33)],
    act: (f, A) => { const w = f >= tCuma;
      A('gubKerja', [-0.38, 0, 0], { expr: w ? 'firm' : 'smile', L: w ? 'hip' : 'hang', look: 0.6 });
      A('jk', [0.42, 0, 0], { expr: w ? 'think' : 'smile', R: w ? 'hip' : 'hang', look: 0.7 }); },
    fx: (f, X) => { if (f >= tCuma) X('vs', vsC, [0.02, 2.56, 0.3], 0.5 * pop(f, tCuma, 8) * (1 + 0.06 * bump(f, tSatu, 8)));
      if (f >= tSatu) X('s1P', signC('1 PASANGAN', ...BLUE), [0.02, 2.13, 0.35], 0.66 * pop(f, tSatu, 7)); },
  };
}
// "Pak Prabowo Subianto dan Pak Hatta Rajasa."
{ const s = R('prabowo'), tPra = wf('prabowo', 'prabowo'), tDan = wf('prabowo', 'dan'), tHat = wf('prabowo', 'hatta'), tRaj = wf('prabowo', 'rajasa'), in1 = s.a + 2, in2 = tDan - 2;
  snd('thunk', in1, 0.42); snd('pop', in1 + 1, 0.4, 250); snd('pop', tPra, 0.42, 300); snd('thunk', in2, 0.42); snd('pop', in2 + 1, 0.4, 250); snd('pop', tHat, 0.42, 330); snd('blip', tRaj + 6, 0.3, 74);
  DEF.prabowo = { sets: ['podium'], ext: 9,
    cam: [K(s.a, [0.2, 1.35, 5.6], [0.04, 1.42, 0], 33), K(s.b, [0.14, 1.35, 5.4], [0.04, 1.43, 0], 33.3)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => {
      A('prabowo', [-0.42, 0, 0], { expr: f >= tPra ? 'grin' : 'smile', L: f >= tPra + 6 ? 'wave' : 'hang', wv: q(osc(f, 13), 1) }, { s: Math.max(0.02, pop(f, in1, 9)) });
      if (f >= in2) A('hatta', [0.46, 0, 0], { expr: f >= tHat ? 'grin' : 'smile', R: f >= tHat + 6 ? 'wave' : 'hang', wv: q(osc(f, 12, 4), 1) }, { s: Math.max(0.02, pop(f, in2, 9)) }); },
    fx: (f, X) => {
      puff(X, f, in2 - 3, [0.46, 0.9, 0.2], 1.5, 14);
      if (f >= tPra) X('sPRA', signC('PAK PRABOWO', ...CREAM), [-0.42, 2.14, 0.15], 0.64 * pop(f, tPra, 8));
      if (f >= tHat) X('sHAT', signC('PAK HATTA', ...CREAM), [0.5, 2.14, 0.15], 0.56 * pop(f, tHat, 8));
      if (f >= tRaj + 6) X('no1', nomorC(1, '#2f6fb0'), [0.02, 2.66, 0.2], 0.36 * pop(f, tRaj + 6, 8));
    } };
}
// "Pak Jokowi dan Pak JK dapat nomor urut dua."
{ const s = R('nomor'), tJok = wf('nomor', 'jokowi'), tJK = wf('nomor', 'jk'), tNomor = wf('nomor', 'nomor'), tDua = wf('nomor', 'dua');
  snd('pop', tJok, 0.4, 330); snd('pop', tJK, 0.4, 380); snd('pop', tNomor, 0.42); snd('whoosh', tDua - 4, 0.36, 2600); snd('thunk', kick(tDua, 0.04), 0.45); snd('ding', tDua, 0.45); snd('sparkle', tDua + 1, 0.4, 91);
  DEF.nomor = { sets: ['podium'], ext: 9,
    cam: [K(s.a, [-0.2, 1.35, 5.6], [0.02, 1.42, 0], 33), K(tDua - 2, [-0.16, 1.35, 5.5], [0.02, 1.42, 0], 33), K(tDua + 9, [-0.1, 1.4, 6.3], [0.02, 1.62, 0], 34.5), K(s.b, [-0.08, 1.4, 6.15], [0.02, 1.63, 0], 34.5)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const up = f >= tDua, j = up ? 0.05 * Math.abs(osc(f, 10)) : 0;
      A('gubKerja', [-0.38, j + 0.04 * bump(f, tJok, 9), 0], { expr: up || (f >= tJok && f < tNomor) ? 'grin' : 'smile', L: up ? 'dua' : f >= tJok && f < tNomor - 4 ? 'wave' : 'hang', wv: q(osc(f, 12) * 1.2, 1), look: up ? 0 : 0.3 });
      A('jk', [0.42, j + 0.04 * bump(f, tJK, 9), 0], { expr: up ? 'laugh' : f >= tJK && f < tNomor ? 'grin' : 'smile', R: up ? 'dua' : f >= tJK && f < tNomor - 4 ? 'wave' : 'hang', wv: q(osc(f, 11, 3) * 1.2, 1), look: up ? 0 : -0.3 }); },
    fx: (f, X) => {
      if (f >= tJok && f < tNomor) X('sJOK', signC('PAK JOKOWI', ...GOLD), [-0.42, 2.14, 0.2], 0.56 * pop(f, tJok, 8) * (1 - sm(f, tNomor - 7, tNomor)));
      if (f >= tJK && f < tNomor) X('sJK2', signC('PAK JK', ...GOLD), [0.46, 2.14, 0.2], 0.5 * pop(f, tJK, 8) * (1 - sm(f, tNomor - 7, tNomor)));
      if (f >= tNomor) X('sNU', signC('NOMOR URUT', ...BLUE), [0.02, 2.16, 0.2], 0.7 * pop(f, tNomor, 8));
      burst(X, f, tDua - 1, [0.02, 2.75, 0.25], 0.9, '#fff3b0', 7);
      if (f >= tDua) X('no2', nomorC(2), [0.02, 2.78, 0.25], 0.6 * pop(f, tDua, 9) * (1 + 0.06 * bump(f, tDua + 14, 9)));
      [[tDua + 4, -0.62, 2.7], [tDua + 10, 0.68, 2.85], [tDua + 18, 0.5, 2.4]].forEach(([f0, x, y]) => spark(X, f, f0, [x, y, 0.3], 0.22, 18));
    } };
}
// "Makanya, para pendukungnya kompak mengacungkan dua jari."
{ const s = R('jari'), tAcung = wf('jari', 'mengacungkan'), tDua = wf('jari', 'dua');
  const FOLK = [['tukang2', -1.2, -0.7, 'L'], ['warga2', -0.36, -0.75, 'R'], ['mhs2', 0.46, -0.7, 'L'], ['warga3', 1.2, -0.75, 'R'], ['warga5', -0.72, 0.45, 'R'], ['warga4', 0.04, 0.55, 'R'], ['mhs1', 0.74, 0.45, 'R']];
  snd('whoosh', tAcung - 3, 0.3); for (let i = 0; i < 4; i++) snd('pop', tAcung + i * 2, 0.3, 300 + 40 * i); snd('pop', tDua, 0.45); snd('cheer', tAcung + 4, 0.26, (s.b - tAcung) / 30 + 0.3);
  DEF.jari = { sets: ['jakarta'], ext: 16,
    cam: [K(s.a, [-0.14, 1.3, 7.3], [-0.04, 1.6, 0], 35), K(s.b, [0.14, 1.3, 6.9], [0.04, 1.62, 0], 35)],
    act: (f, A) => FOLK.forEach(([who, x, z, arm], i) => { const up = f >= tAcung + (i % 4) * 2;
      A(who, [x, up ? 0.05 * Math.abs(osc(f, 10, i * 3)) : 0, z], { expr: up ? (i % 2 ? 'laugh' : 'grin') : 'smile', [arm]: up ? 'duaUp' : 'hang', look: up ? 0 : (x < 0 ? 0.3 : -0.3) }); }),
    fx: (f, X) => {
      for (let k = 0; k < 3; k++) X('crowdN' + k, crowdC(k + 3, 0, false), [-2.3 + k * 2.3, 1.069 * 1.8, -2.3], 1.8, { order: 1 });
      if (f >= tDua) X('bSALAM', teriakC('SALAM 2 JARI!', '#c9302c'), [0.05, 3.0, 0.6], 0.72 * pop(f, tDua, 8) * (1 + 0.05 * bump(f, tDua + 14, 8)));
      heart(X, f, tAcung + 20, [-0.95, 2.5, 0.6], 0.2, 22, 0.4); heart(X, f, tAcung + 34, [0.95, 2.5, 0.6], 0.2, 22, 0.4);
    } };
}
// "Tanggal sembilan Juli 2014, rakyat Indonesia memilih."
{ const s = R('pilih'), tRakyat = wf('pilih', 'rakyat'), tMem = wf('pilih', 'memilih'), drop0 = tMem + 2, ink0 = drop0 + 18, BOX = [0.42, 0, 0.3], BS = 0.9;
  FLASH.push(s.a); snd('flash', s.a, 1); snd('pop', s.a + 6, 0.45); snd('steps', s.a + 10, 0.18, [tRakyat + 6, 8]); snd('flutter', drop0, 0.3); snd('thunk', drop0 + 13, 0.3, 140); snd('ding', drop0 + 14, 0.42); snd('pop', ink0, 0.4, 420); snd('sparkle', ink0 + 1, 0.34);
  snd('amb', s.a, 0.5, ['birds', s.b]);
  DEF.pilih = { sets: ['tps'], ext: 16,
    cam: [K(s.a, [0.1, 1.6, 7.8], [0.05, 1.95, -4], 40), K(tRakyat - 10, [0.1, 1.6, 7.6], [0.05, 1.95, -4], 40), K(tRakyat + 14, [0.32, 1.5, 6.4], [0.26, 1.36, 0.3], 34), K(s.b, [0.32, 1.5, 6.2], [0.26, 1.37, 0.3], 34)],
    act: (f, A) => { const w = f >= s.a + 10 && f < tRakyat + 6, x = lerp(-1.6, -0.44, ramp(f, s.a + 10, tRakyat + 6)), done = f >= ink0;
      const ph = (d) => (w ? stp(f, s.a, 15, d) : 0);
      A('warga1', [x, hop(ph(0)), 0.3], { facing: w ? 1 : 0, step: ph(0), expr: done ? 'grin' : 'smile', R: done ? 'pointUp' : f >= drop0 ? 'point' : 'holdUp', propR: f < drop0 ? 'paper' : null, tinta: done ? 1 : 0, look: done ? 0 : 0.5 });
      A('warga5', [x - 0.8, hop(ph(0.4)), 0.05], { facing: w ? 1 : 0, step: ph(0.4), expr: 'smile', L: 'holdUp', propL: 'paper', look: 0.5 });
      A('warga3', [x - 1.6, hop(ph(0.7)), -0.2], { facing: w ? 1 : 0, step: ph(0.7), expr: 'smile', look: 0.5 });
      A('kpps', [1.0, 0, -0.5], { expr: done ? 'grin' : 'smile', L: f >= tRakyat && !done ? 'show' : 'hang', R: done ? 'thumb' : 'hang', look: -0.5 });
    },
    fx: (f, X) => {
      if (f < tRakyat + 4) X('cal9', (p) => TT.fxCalendar(p, 9, 'JUL 2014'), [0.66, 3.4, 1.6], 0.55 * pop(f, s.a + 6, 10) * (1 + 0.1 * bump(f, s.a + 24, 8)) * (1 - sm(f, tRakyat - 8, tRakyat + 4)));
      const t = q(ramp(f, drop0, drop0 + 14), 2); X('kotak' + t, kotak5C(t), [BOX[0], 1.069 * BS, BOX[2]], BS, { order: 4 });
      if (f >= drop0 + 14) X('check', (p) => TT.fxCheck(p), [BOX[0], 1.82, BOX[2] + 0.15], 0.26 * pop(f, drop0 + 14, 8));
      spark(X, f, ink0 + 1, [-0.1, 2.25, 0.4], 0.22, 16);
    } };
}
// "Lebih dari seratus tiga puluh juta suara masuk."
{ const s = R('suara'), tLebih = wf('suara', 'lebih'), tJuta = wf('suara', 'juta'), tMasuk = wf('suara', 'masuk');
  const MC = [0.14, 2.45, 0.9], MS = 0.98, mp = mapAt(MC, MS), BX = [0.1, 0, 1.7], BXS = 0.95, SLOT = [0.1, 1.17, 1.75];
  const SRC = [[97, 4.5], [101, 0.5], [104, -3], [107, -6.6], [110.5, -7.4], [113, -7.8], [111, 0], [114.5, -1], [116.5, 2], [120, -2], [121.5, 0.8], [124, 1.2], [119.8, -4.5], [128, -3.3], [133, -2], [138, -4.5], [140, -7], [116.3, -8.6], [124.5, -9.4], [106.2, -6.2]];
  const N = SRC.length, per = Math.max(3, Math.floor((tMasuk + 12 - (s.a + 10)) / N)), f0of = (i) => s.a + 10 + i * per;
  for (let i = 0; i < N; i++) { snd('blip', f0of(i), 0.16, 64 + (i % 8) * 2); snd('tick', f0of(i) + 17, 0.2); }
  snd('pop', tLebih - 2, 0.42); snd('thunk', kick(tJuta, 0.03), 0.42); snd('ding', tJuta, 0.45); snd('sparkle', tJuta + 1, 0.4, 91);
  DEF.suara = { sets: ['podium'], ext: 10,
    cam: [K(s.a, [0.1, 1.75, 6.7], [0.1, 1.22, 0.9], 36), K(s.b, [0.1, 1.75, 6.45], [0.1, 1.23, 0.9], 36)],
    world: (f, W) => NOMIMBAR(W),
    fx: (f, X) => {
      const nd = SRC.filter((_, i) => f >= f0of(i) - 4).length;
      X('petaS' + nd, petaN('INDONESIA', SRC, nd), MC, MS * pop(f, s.a - 6, 9), { order: 4 });
      X('kotakS', kotak5C(0), [BX[0], 1.069 * BXS, BX[2]], BXS, { order: 4 });
      SRC.forEach(([lon, lat], i) => { const f0 = f0of(i), c = mp(lon, lat);
        if (f >= f0 && f < f0 + 18) { const u = M.smooth((f - f0) / 18); X('surat', suratC, [lerp(c[0], SLOT[0], u), lerp(c[1], SLOT[1], u) + 0.3 * Math.sin(Math.PI * u), lerp(c[2] + 0.1, SLOT[2], u)], lerp(0.17, 0.1, u), { roll: 0.6 * Math.sin(u * 5 + i), order: 7 }); } });
      const n = Math.round(130 * M.easeOut(ramp(f, tLebih, tJuta)));
      X('cnt' + n, PL([['LEBIH DARI', 44], [n + ' JUTA', 124], ['SUARA', 66]], ...GOLD), [0.1, 1.62, 1.3], 0.6 * pop(f, tLebih - 2, 9) * (1 + 0.07 * bump(f, tJuta, 9)), { order: 6 });
    } };
}
// "Hasilnya ketat." / "Pak Jokowi dan Pak JK menang, dengan lima puluh tiga persen suara."
const CH5 = [0.18, 2.72, 1.2], CS5 = 1.31;
const bar5 = (v) => [{ v, col: '#d63b34', lab: ['JOKOWI', '& JK'] }, { v: 100 - v, col: '#3f7fc4', lab: ['PRABOWO', '& HATTA'] }];
const barTop5 = (i, v) => [CH5[0] + ([165, 435][i] - 300) * U * CS5, CH5[1] + (500 - (668 - v * 4.6)) * U * CS5];
const pair5 = (A, e1, e2, o1 = {}, o2 = {}, j = 0) => { A('gubKerja', [-0.42, j, 2.1], { expr: e1, ...o1 }); A('jk', [0.62, j, 2.1], { expr: e2, ...o2 }); };
{ const s = R('ketat'), s2 = R('menang'), tKetat = wf('ketat', 'ketat'), tMenang = wf('menang', 'menang'), tLima = wf('menang', 'lima'), tPersen = wf('menang', 'persen');
  const wob = (f) => 2.4 * Math.sin((f - s.a) / 4.2) + 1.1 * Math.sin((f - s.a) / 2.3 + 1);
  const settle = (f) => sm(f, s2.a + 4, tMenang - 3), val = (f) => lerp(50 + wob(f), 53.15, settle(f));
  snd('whoosh', s.a - 2, 0.3, 2200); for (let f0 = s.a + 4; f0 < tMenang - 6; f0 += 5) snd('blip', f0, 0.16, 66 + ((f0 - s.a) / 5 % 2) * 3, 0.07); snd('thunk', tKetat, 0.3, 80);
  snd('thunk', kick(tMenang, 0.05), 0.45, 110); snd('ding', tMenang, 0.5); snd('sparkle', tMenang + 1, 0.42, 91); snd('applause', tMenang + 2, 0.26, 2.4); snd('cheer', tMenang + 2, 0.22, 2.2); snd('pop', tLima, 0.36, 420);
  DEF.ketat = { sets: ['podium'], ext: 10,
    cam: [K(s.a, [0.3, 1.9, 8.5], [0.1, 1.67, 1.5], 35), K(s.b, [0.28, 1.9, 8.4], [0.1, 1.67, 1.5], 35)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => pair5(A, 'worry', 'nervous', { sweat: f >= tKetat ? 1 : 0, L: 'temple' }, { R: 'cheek' }),
    fx: (f, X) => { const v = q(val(f), 1), t = q(M.easeOut(ramp(f, s.a, s.a + 12)), 2);
      X('hs_' + v + '_' + t, chartC({ title: 'PILPRES 2014', bars: bar5(v), t, line: 1, num: 0 }), CH5, CS5 * pop(f, s.a - 6, 9), { order: 4 }); },
  };
  DEF.menang = { sets: ['podium'], ext: 10,
    cam: [K(s2.a, [0.28, 1.9, 8.4], [0.1, 1.67, 1.5], 35), K(tMenang - 6, [0.3, 1.9, 8.3], [0.1, 1.67, 1.5], 35), K(tMenang + 8, [0.28, 1.9, 9.3], [0.1, 1.95, 1.5], 35.4), K(s2.b, [0.26, 1.9, 9.1], [0.1, 1.95, 1.5], 35.4)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const win = f >= tMenang, o = { L: win ? 'up' : 'hang', R: win ? 'up' : 'hang' }; pair5(A, win ? 'laugh' : 'ooh', win ? 'laugh' : 'ooh', win ? o : { sweat: 1 }, o, win ? 0.07 * Math.abs(osc(f, 9)) : 0); },
    fx: (f, X) => { const done = settle(f) >= 1, win = f >= tMenang, v = done ? 53.15 : q(val(f), 1), [bx, by] = barTop5(0, 53.15);
      X('hm_' + v + (done ? 'n' : '') + (win ? 'w' : ''), chartC({ title: 'PILPRES 2014', bars: bar5(v), t: 1, line: 1, win: win ? 1 : 0, num: done ? 1 : 0 }), CH5, CS5 * (1 + 0.05 * bump(f, tMenang - 1, 8) + 0.03 * bump(f, tLima, 9)), { order: 4 });
      burst(X, f, tMenang - 1, [bx, by, CH5[2] + 0.2], 0.8, '#fff3b0', 7);
      if (win) X('sMENANG', signC('MENANG!', '#e9f3dc', '#2f7a43', '#2f7a43'), [0.1, 4.0, 1.45], 1.0 * pop(f, tMenang, 8));
      spark(X, f, tLima + 1, [bx - 0.3, by + 0.05, CH5[2] + 0.25], 0.26, 18); spark(X, f, tPersen, [bx + 0.3, by - 0.1, CH5[2] + 0.25], 0.22, 18);
      conf(X, f, tMenang, [0.1, 2.4, 2.6], 1.7);
    } };
}
// "Tanggal dua puluh Oktober 2014,"
{ const s = R('senayan'), n = s.b - s.a, t1 = s.a + Math.round(n * 0.42), t2 = s.a + Math.round(n * 0.78);
  FLASH.push(s.a); snd('flash', s.a, 1); snd('pop', s.a + 5, 0.45); snd('whoosh', t1, 0.3, 1500);
  DEF.senayan = { sets: ['senayan'], ext: 20,
    cam: [K(s.a, [0.3, 1.6, 9], [0.2, 7.4, -60], 40), K(t1, [0.3, 1.6, 8.9], [0.2, 7.0, -60], 39.6), K(t2, [0.05, 1.0, 6.7], [0.05, 1.5, 0], 35), K(s.b, [0.05, 1.0, 6.55], [0.05, 1.51, 0], 35)],
    act: (f, A) => { A('presJas', [-0.4, 0, 0], { expr: 'smile', look: 0.2 }); A('jkJas', [0.46, 0, 0], { expr: 'smile', look: -0.2 }); },
    fx: (f, X) => { X('cal20', (p) => TT.fxCalendar(p, 20, 'OKT 2014'), [0.25, 3.45, 2.0], 0.9 * pop(f, s.a + 5, 10) * (1 + 0.1 * bump(f, s.a + 22, 8)) * (1 - sm(f, t1 + 4, t1 + 16))); },
  };
}
// "Pak Jokowi resmi dilantik jadi Presiden Indonesia yang ketujuh."
{ const s = R('lantik'), tPres = wf('lantik', 'presiden'), tKe7 = wf('lantik', 'ketujuh');
  snd('gong', s.a + 2, 0.3); snd('whoosh', tPres - 4, 0.36, 2600); snd('thunk', kick(tPres, 0.05), 0.45); snd('ding', tPres, 0.5); snd('sparkle', tPres + 1, 0.42, 91); snd('applause', tPres + 2, 0.28, (s.b - tPres) / 30 + 0.4); snd('pop', tKe7, 0.45, 420);
  DEF.lantik = { sets: ['podium'], show: ['p_flag'], ext: 10,
    world: (f, W) => { W.obj.p_flag = { dp: [0, -0.4 * (1 - sm(f, tPres - 6, tPres + 10)), 0] }; },   // keeps the flag below the corner stamp in the close view
    cam: [K(s.a, [0.2, 1.7, 5.7], [0.1, 1.86, 0.6], 34), K(tPres - 6, [0.2, 1.7, 5.5], [0.1, 1.87, 0.6], 34), K(tPres + 10, [0.16, 1.8, 6.7], [0.12, 2.02, 0.6], 36), K(s.b, [0.16, 1.8, 6.5], [0.12, 2.03, 0.6], 36)],
    act: (f, A) => { const ok = f >= tPres;
      A('presJas', [0.05, 0, 0], { expr: ok ? 'grin' : 'firm', R: ok && f >= tPres + 8 ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) });
      A('jkJas', [0.82, 0, -0.5], { expr: ok ? 'grin' : 'smile', look: -0.3 }); },
    fx: (f, X) => {
      X('garuda', garudaC, [0.62, 3.95, -2.9], 1.15, { order: 1 });
      burst(X, f, tPres - 1, [0.1, 2.2, 0.9], 0.9, '#fff3b0', 7);
      if (f >= tPres) X('pPRES', PL([['PRESIDEN', 86], ['INDONESIA', 86]], ...GOLD), [0.1, 2.2, 0.9], 0.7 * pop(f, tPres, 9));
      if (f >= tKe7) X('sKE7', signC('KE-7', ...RED), [0.76, 2.52, 1.0], 0.5 * pop(f, tKe7, 8) * (1 + 0.08 * bump(f, tKe7 + 12, 8)), { roll: -0.1 });
      conf(X, f, tPres + 2, [0.1, 2.3, 1.6], 1.6);
    } };
}
// "Sesudah itu, beliau diarak naik kereta kuda dari Bundaran HI menuju Istana." / "Ribuan warga menyambut di sepanjang jalan."
const KX0 = -4.4, KV = 0.036;                                    // the carriage: start x and speed (metres per frame), a slow parade walk
{ const s = R('kirab'), s2 = R('warga'), tDari = wf('kirab', 'dari'), tBund = wf('kirab', 'bundaran'), tMenuju = wf('kirab', 'menuju'), tSambut = wf('warga', 'menyambut');
  const kx = (f) => KX0 + KV * (f - s.a), SX = KX0 + KV * (tMenuju - s.a) + 5.0;
  const ride = (f, A, x) => { const b = 0.012 * Math.sin(f * 0.5);
    A('presJas', [x - 0.55, 0.8 + b, 0.6], { expr: Math.floor(f / 26) % 2 ? 'laugh' : 'grin', L: 'wave', wv: q(osc(f, 12) * 1.2, 1), look: Math.floor(f / 44) % 2 ? 0.3 : -0.3 });
    A('jkJas', [x + 0.2, 0.8 + b, 0.55], { expr: 'grin', R: 'wave', wv: q(osc(f, 11, 4), 1) });
    A('kusir', [x + 1.15, 0.6 + b, 0.6], { expr: 'smile', L: 'hold', R: 'hold', look: 0.5 }); };
  const team = (f, X, x) => { const d = x - KX0, ph = Math.floor(((d / 1.7) % 1) * 12) / 12;
    X('kudaB' + ph, kudaC((ph + 0.5) % 1, '#ece7db', '#a8a296'), [x + 3.75, 1.069 * 1.75, 0.28], 1.75, { order: 3 });
    X('kudaA' + ph, kudaC(ph, '#8a5a34', '#3a2418'), [x + 3.25, 1.069 * 1.75, 0.9], 1.75, { order: 3 }); };
  const wheels = (W, x) => { const d = x - KX0; W.obj.h_kereta = { p: [x, 0, 0.6] }; for (const [k, r] of [['h_w0', 0.62], ['h_w1', 0.62], ['h_w2', 0.46], ['h_w3', 0.46]]) W.obj[k] = { dr: [0, 0, -d / r] }; };
  const crowd = (f, X, cx, z, half, off = 0) => { for (let k = -14; k <= 14; k++) { const x = k * 2.45 + off; if (Math.abs(x - cx) > half) continue; const sd = (k + 28 + (off ? 2 : 0)) % 5, lv = Math.round(Math.sin(f / 5 + k * 1.7)); X('crowd' + sd + lv, crowdC(sd, lv), [x, 1.069 * 1.85, z], 1.85, { order: 1 }); } };
  snd('amb', s.a, 0.5, ['street', s2.b]); snd('hooves', s.a, 0.3, [s.b, 1.7 / KV / 2]); snd('cheer', s.a, 0.2, (s2.b - s.a) / 30); snd('whoosh', tDari - 8, 0.3, 1500); snd('thunk', kick(tBund, 0.02), 0.4); snd('pop', tBund + 1, 0.42); snd('pop', tMenuju, 0.45);
  snd('pop', tSambut, 0.42); snd('applause', s2.a, 0.22, (s2.b - s2.a) / 30);
  DEF.kirab = { sets: ['thamrin'], ext: 30,
    cam: (f) => { const x = kx(f), k = sm(f, tDari - 10, tBund + 6), c = lerp(x - 0.15, x + 1.75, k); return { pos: [c, lerp(2.1, 1.5, k), lerp(8.3, 13.2, k)], look: [c, lerp(2.2, 2.55, k), 0.6], fov: lerp(34, 44, k) }; },
    world: (f, W) => wheels(W, kx(f)),
    act: (f, A) => ride(f, A, kx(f)),
    fx: (f, X) => { const x = kx(f); team(f, X, x); crowd(f, X, x + 1.5, -5.3, 7);
      if (f >= tBund) X('sBHI', signC('BUNDARAN HI', ...GOLD), [0, 9.4, -14], 3.2 * pop(f, tBund, 9));
      if (f >= tMenuju) { const sc = 1.55 * pop(f, tMenuju, 9); X('pISTANA', panahC('ISTANA'), [SX, 1.069 * sc, -3.6], sc, { order: 2 }); }
      conf(X, f, s.a + 4, [x - 0.2, 3.2, 1.6], 2.2);
    } };
  const FOLK = [['warga1', -1.95, 'R'], ['warga5', -1.3, 'L'], ['anakSD', -0.68, 'R'], ['warga4', -0.05, 'R'], ['ibuPasar', 0.62, 'L'], ['adik1', 1.2, 'R'], ['mhs1', 1.78, 'L'], ['warga3', 2.45, 'R']];
  DEF.warga = { sets: ['thamrin'], ext: 20,
    cam: [K(s2.a, [-0.9, 1.5, 4.7], [-0.7, 1.5, -3], 40), K(s2.b, [1.1, 1.5, 4.5], [0.9, 1.52, -3], 40)],
    world: (f, W) => { W.obj.h_kereta = { v: false }; },
    act: (f, A) => FOLK.forEach(([who, x, arm], i) => A(who, [x, 0.05 * Math.abs(osc(f, 10, i * 4)), -3.0 - (i % 2) * 0.35], { expr: i % 3 ? 'laugh' : 'grin', [arm]: 'up', ['prop' + arm]: 'bendera', px: { ang: q(10 + 14 * osc(f, 12, i * 5), -1) / 1 }, look: -0.3 })),
    fx: (f, X) => { const cx = lerp(-0.8, 1.0, ramp(f, s2.a, s2.b)); crowd(f, X, cx, -4.4, 4.6); crowd(f, X, cx, -5.6, 5.2, 1.2);
      if (f >= tSambut) X('bSEL', teriakC('SELAMAT!', '#c9302c'), [cx + 0.3 - 0.3 * ramp(f, tSambut, s2.b), 3.02, -2.6], 0.95 * pop(f, tSambut, 8) * (1 + 0.05 * bump(f, tSambut + 14, 8)));
      conf(X, f, s2.a, [cx, 2.6, -2.0], 2.0);
      heart(X, f, s2.a + 18, [-0.7, 2.0, -2.6], 0.22, 24, 0.5); heart(X, f, s2.a + 44, [0.9, 2.0, -2.6], 0.22, 24, 0.5);
    } };
}
// "Kursi gubernur Jakarta diteruskan oleh wakilnya, Pak Ahok."
{ const s = R('ahok'), tKursi = wf('ahok', 'kursi'), tOleh = wf('ahok', 'oleh'), tPak = wf('ahok', 'pak'), tAhok = wf('ahok', 'ahok'), tDit = wf('ahok', 'diteruskan'), tWakil = wf('ahok', 'wakilnya'), in0 = tDit - 2, in1 = Math.max(in0 + 20, tWakil + 4);
  snd('pop', tKursi + 2, 0.42); snd('steps', in0, 0.2, [in1, 8]); snd('thunk', kick(tAhok, 0.025), 0.42); snd('pop', tAhok + 1, 0.42, 420); snd('pop', tAhok + 6, 0.4); snd('sparkle', tAhok + 4, 0.3);
  DEF.ahok = { sets: ['jakarta'], show: ['j_kursi'], ext: 14,
    cam: [K(s.a, [0.02, 0.65, 6.7], [0.02, 1.3, 0.3], 34), K(s.b, [0.02, 0.65, 6.4], [0.02, 1.31, 0.3], 34)],
    world: (f, W) => { W.obj.j_kursi = { p: [0.02, 0, -0.5], s: 1 + 0.06 * bump(f, tKursi + 2, 10) }; },
    act: (f, A) => { const w = f >= in0 && f < in1, st = w ? stp(f, in0, 13) : 0, here = f >= in1;
      A('presJas', [lerp(-0.58, -0.78, sm(f, in0 - 4, in0 + 12)), 0.04 * bump(f, tKursi + 2, 9), 0.3], { expr: here ? 'grin' : 'smile', R: f >= tKursi && f < in1 ? 'show' : here && f >= tAhok ? 'thumb' : 'hang', look: 0.5 });
      if (f >= in0) A('ahokWagub', [lerp(1.9, 0.66, sm(f, in0, in1)), hop(st), 0.3], { facing: w ? -1 : 0, step: st, expr: here ? 'grin' : 'smile', R: f >= tAhok + 4 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), look: -0.4 }); },
    fx: (f, X) => {
      if (f >= tKursi + 2 && f < tAhok + 2) X('sKG', signC('KURSI GUBERNUR', ...CREAM), [0.08, 2.24, -0.2], 0.9 * pop(f, tKursi + 2, 9) * (1 - sm(f, tAhok - 6, tAhok + 2)));
      if (f >= tAhok) X('sAHOK5', signC('PAK AHOK', ...GOLD), [0.6, 2.17, 0.5], 0.58 * pop(f, tAhok, 8));
      if (f >= tAhok + 6) X('pGJ', PL([['GUBERNUR', 70], ['JAKARTA', 86]], ...BLUE), [0.02, 2.75, 0.3], 0.62 * pop(f, tAhok + 6, 9));
      spark(X, f, tAhok + 4, [0.98, 2.48, 0.5], 0.2); spark(X, f, tKursi + 10, [0.5, 1.7, 0.2], 0.2); spark(X, f, tKursi + 22, [-0.3, 1.35, 0.2], 0.18);
    } };
}
// "Dari tukang kayu, jadi wali kota, jadi gubernur, sekarang jadi presiden."
{ const s = R('r_kayu'); FLASH.push(s.a); snd('flash', s.a, 1); snd('saw', s.a, 0.45, [s.b, 7]);
  DEF.r_kayu = { sets: ['mebel'], show: ['m_papan', 'm_potong'], ext: 10,
    cam: [K(s.a, [1.2, 1.5, 2.9], [0, 1.1, -1.4], 30), K(s.b, [0.95, 1.46, 2.4], [0, 1.12, -1.4], 29)],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.48, -1.5]), cinf: 7 }),
    act: (f, A) => A('tukang', [0, 0, -1.5], { expr: 'firm', R: 'saw', propR: 'saw', L: 'hold', sawT: q(osc(f, 7), 1), tilt: q(1.5 * osc(f, 7), 0) }),
    fx: (f, X) => { const t = q((((f - s.a) % 7) + 7) % 7 / 7, 1); X('sd' + t, (p) => TT.fxSawdust(p, t), [0.12, 0.96, -1.3], 0.3); },
  }; }
{ const s = R('r_wali'); FLASH.push(s.a); snd('flash', s.a, 1); snd('sparkle', s.a + 5, 0.34);
  DEF.r_wali = { sets: ['podium'], ext: 9,
    cam: [K(s.a, [0.2, 1.55, 3.6], [0.1, 1.48, 0], 30), K(s.b, [0.2, 1.55, 3.4], [0.1, 1.5, 0], 29.7)],
    act: (f, A) => A('walikota', [0, 0, 0], { expr: 'grin', R: 'wave', wv: q(osc(f, 14) * 1.5, 1), L: 'belly' }),
    fx: (f, X) => { [[3, -0.3], [11, 0.32], [19, -0.14], [27, 0.26]].forEach(([d, x]) => heart(X, f, s.a + d, [x, 1.95, 0.9], 0.16, 24, 0.45)); },
  }; }
{ const s = R('r_gub'); FLASH.push(s.a); snd('flash', s.a, 1); snd('sparkle', s.a + 4, 0.3, 91);
  DEF.r_gub = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.05, 0.7, 4.3], [0.02, 1.38, 0], 30), K(s.b, [0.05, 0.7, 4.1], [0.02, 1.38, 0], 30)],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.45, 0]), cinf: 6 }),
    act: (f, A) => A('gubernur', [0.02, 0, 0], { expr: 'grin', R: 'wave', wv: q(osc(f, 13) * 1.3, 1) }),
    fx: (f, X) => { [[4, -0.5, 2.0], [14, 0.55, 2.15]].forEach(([d, x, y]) => spark(X, f, s.a + d, [x, y, 0.4], 0.2, 16)); },
  }; }
{ const s = R('r_pres'), tPres = wf('r_pres', 'presiden'); FLASH.push(s.a); snd('flash', s.a, 1); snd('thunk', kick(tPres, 0.04), 0.45); snd('ding', tPres, 0.45); snd('sparkle', tPres + 1, 0.42, 91);
  DEF.r_pres = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.05, 0.7, 4.1], [0.02, 1.38, 0], 30), K(tPres - 6, [0.05, 0.7, 4.0], [0.02, 1.38, 0], 30), K(tPres + 14, [0.05, 0.65, 5.9], [0.02, 1.32, 0], 34), K(s.b, [0.05, 0.65, 5.75], [0.02, 1.33, 0], 34.3)],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.45, 0]), cinf: lerp(6, 0, sm(f, tPres - 6, tPres + 12)) }),
    act: (f, A) => A('presJas', [0.02, 0, 0], { expr: f < tPres ? 'smile' : 'grin', R: f >= tPres + 5 ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) }),
    fx: (f, X) => { if (f >= tPres) X('pPRES2', PL([['PRESIDEN', 86], ['INDONESIA', 86]], ...GOLD), [0.02, 2.44, 0.4], 0.86 * pop(f, tPres, 9));
      [[3, -0.75, 2.2], [9, 0.8, 2.45], [17, 0.5, 2.8], [27, -0.6, 2.8]].forEach(([d, x, y]) => spark(X, f, tPres + d, [x, y, 0.4], 0.24, 18)); },
  }; }
// "Banyak yang menyebut beliau presiden pertama yang bukan dari kalangan elite politik atau militer."
{ const s = R('pertama'), tBanyak = wf('pertama', 'banyak'), tMeny = wf('pertama', 'menyebut'), tPert = wf('pertama', 'pertama'), tBukan = wf('pertama', 'bukan'), tElite = wf('pertama', 'elite'), tPol = wf('pertama', 'politik'), tAtau = wf('pertama', 'atau'), tMil = wf('pertama', 'militer');
  const x1 = tPol + 8, in2 = tAtau - 2, x2 = Math.min(s.b - 22, tMil + 12), end = x2 + 14;
  snd('pop', tBanyak + 2, 0.36, 360); snd('pop', tMeny, 0.36, 420); snd('thunk', tPert, 0.36, 110); snd('pop', tPert, 0.4, 420); snd('sparkle', tPert + 2, 0.34, 88); snd('whoosh', tBukan - 6, 0.3, 1500); snd('thunk', tElite - 4, 0.4); snd('pop', tElite, 0.4, 300); snd('buzz', x1, 0.34); snd('thunk', in2, 0.4); snd('pop', tMil, 0.4, 300); snd('buzz', x2, 0.34); snd('ding', end, 0.42);
  DEF.pertama = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.05, 0.65, 5.9], [0.02, 1.3, 0], 33), K(tBukan - 8, [0.05, 0.65, 5.75], [0.02, 1.3, 0], 33), K(tBukan + 12, [0.05, 0.8, 7.3], [0.02, 1.44, 0], 35.5), K(s.b, [0.05, 0.8, 7.1], [0.02, 1.45, 0], 35.5)],
    act: (f, A) => {
      A('presJas', [0.02, 0, 0], { expr: f >= end || (f >= tPert && f < tBukan) ? 'grin' : 'smile', R: f >= tPert && f < tBukan - 4 ? 'pointUp' : f >= end ? 'thumb' : 'hang', look: f < tMeny ? -0.5 : f < tPert ? 0.5 : f >= tElite && f < in2 ? -0.5 : f >= in2 && f < end ? 0.5 : 0 });
      if (f >= tElite - 4) A('politisi', [-0.88, 0, -0.2], { expr: f >= x1 ? 'ooh' : 'smile', L: 'cross', R: 'cross', look: 0.4 }, { s: Math.max(0.02, pop(f, tElite - 4, 9)) });
      if (f >= in2) A('jenderal', [0.92, 0, -0.2], { expr: f >= x2 ? 'ooh' : 'firm', L: 'hip', R: 'hip', look: -0.4 }, { s: Math.max(0.02, pop(f, in2, 9)) }); },
    fx: (f, X) => {
      const out = 1 - sm(f, tBukan - 8, tBukan);
      if (f >= tBanyak + 2 && f < tBukan) X('bKiri', teriakC('KATANYA...', '#2f6fb0', true), [-0.62, 2.0, 0.3], 0.4 * pop(f, tBanyak + 2, 8) * (1 - sm(f, tPert - 6, tPert)));
      if (f >= tMeny && f < tBukan) X('bKanan', teriakC('WAH!', '#c9302c'), [0.66, 2.06, 0.3], 0.38 * pop(f, tMeny, 8) * (1 - sm(f, tPert - 6, tPert)));
      if (f >= tPert && f < tBukan) { X('sPP', PL([['PRESIDEN', 80], ['PERTAMA', 100]], ...GOLD), [0.02, 2.5, 0.3], 0.66 * pop(f, tPert, 9) * out); X('n1p', nomorC(1, '#c9302c'), [0.66, 2.02, 0.35], 0.3 * pop(f, tPert + 3, 8) * out); }
      puff(X, f, tElite - 7, [-0.88, 0.9, 0], 1.5, 14); puff(X, f, in2 - 3, [0.92, 0.9, 0], 1.5, 14);
      if (f >= tElite) X('sELITE', signC('ELITE POLITIK', ...BLUE), [-0.8, 2.16, 0.0], 0.62 * pop(f, tElite, 8));
      if (f >= tMil) X('sMIL', signC('MILITER', ...GREEN), [0.88, 2.16, 0.0], 0.6 * pop(f, tMil, 8));
      if (f >= x1) X('crossA', (p) => TT.fxCross(p), [-0.88, 1.18, 0.1], 0.36 * pop(f, x1, 8));
      if (f >= x2) X('crossB', (p) => TT.fxCross(p), [0.92, 1.18, 0.1], 0.36 * pop(f, x2, 8));
      if (f >= end) X('checkP', (p) => TT.fxCheck(p), [0.02, 1.18, 0.1], 0.36 * pop(f, end, 8));
    } };
}
// "Tapi ceritanya belum selesai."
{ const s = R('belum'), tBelum = wf('belum', 'belum');
  snd('pop', tBelum, 0.45);
  DEF.belum = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.3, 0.7, 5.7], [0.02, 1.32, 0], 33), K(s.b, [0.24, 0.7, 5.5], [0.02, 1.33, 0], 33)],
    act: (f, A) => A('presJas', [-0.3, 0, 0], { expr: f >= tBelum ? 'firm' : 'smile', R: f >= tBelum ? 'pointUp' : 'hang', L: 'hip' }),
    fx: (f, X) => { if (f >= tBelum) X('sBS', signC('BELUM SELESAI', ...BLUE), [0.28, 2.32, 0.3], 0.8 * pop(f, tBelum, 9)); },
  }; }
// "Memimpin lebih dari dua ratus lima puluh juta orang itu enggak gampang."
{ const s = R('juta'), tLebih = wf('juta', 'lebih'), tJuta = wf('juta', 'juta'), tOrang = wf('juta', 'orang'), tEng = wf('juta', 'enggak'), firm0 = s.b - 16;
  const MC = [0.16, 3.05, 0.9], MS = 1.03;
  const PPL = [[96.5, 4.8], [98.7, 3.0], [100.8, 0.6], [102.5, -1.5], [104.3, -3.6], [105.3, -5.2], [106.8, -6.3], [108.2, -7.0], [109.8, -7.3], [111.3, -7.6], [112.8, -7.6], [110.2, 0.6], [111.8, -1.6], [113.8, -0.4], [115.5, 1.8], [116.6, -1.4], [114.6, -3.0], [120.0, -3.2], [121.4, -1.2], [122.6, 0.7], [120.4, -5.0], [115.3, -8.4], [118.3, -8.6], [121.6, -8.6], [124.6, -9.4], [127.8, 0.9], [128.9, -3.3], [133.2, -1.2], [136.6, -3.2], [139.2, -5.2], [140.2, -7.6]];
  const NP = PPL.length, per = Math.max(1, (tOrang - tLebih) / NP);
  snd('pop', s.a + 1, 0.4); for (let i = 0; i < NP; i += 2) snd('blip', tLebih + i * per, 0.15, 64 + (i % 10), 0.07); snd('thunk', kick(tJuta, 0.03), 0.42); snd('ding', tJuta, 0.42); snd('wobble', tEng, 0.3); snd('pop', firm0, 0.4, 420);
  DEF.juta = { sets: ['podium'], ext: 10,
    cam: [K(s.a, [0.2, 1.7, 7.0], [0.1, 1.8, 0.9], 36), K(s.b, [0.2, 1.7, 6.75], [0.1, 1.81, 0.9], 36)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const hard = f >= tEng && f < firm0;
      A('presJas', [0.05, 0, 1.9], { expr: f >= firm0 ? 'firm' : hard ? 'worry' : f >= tJuta ? 'ooh' : 'smile', L: hard ? 'temple' : 'hang', R: f >= firm0 ? 'pointUp' : 'hang', sweat: hard ? 1 : 0 }); },
    fx: (f, X) => {
      const nd = Math.max(0, Math.min(NP, Math.floor((f - tLebih) / per) + 1));
      X('petaP' + nd, petaN('INDONESIA', PPL, f >= tLebih ? nd : 0, ['#d63b34', '#f4c531', '#2f6fb0']), MC, MS * pop(f, s.a - 6, 9), { order: 4 });
      const n = Math.round(250 * M.easeOut(ramp(f, tLebih, tJuta)));
      X('cntP' + n, PL([['LEBIH DARI', 40], [n + ' JUTA', 112], ['ORANG', 60]], ...GOLD), [0.1, 2.25, 1.3], 0.56 * pop(f, tLebih - 2, 9) * (1 + 0.07 * bump(f, tJuta, 9)), { order: 6 });
    } };
}
// "Kira-kira, apa yang pertama kali beliau kerjakan sebagai presiden?"
{ const s = R('kirakira'), tApa = wf('kirakira', 'apa'), tPert = wf('kirakira', 'pertama'), tKerja = wf('kirakira', 'kerjakan'), tSeb = wf('kirakira', 'sebagai');
  snd('whoosh', s.a - 2, 0.3); snd('pop', s.a + 6, 0.45); snd('thunk', tApa, 0.28, 100); snd('blip', tApa, 0.35, 69); snd('pop', tSeb, 0.36, 420); snd('sparkle', tSeb + 6, 0.34, 84);
  DEF.kirakira = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.1, 0.65, 6.4], [0.08, 1.3, 0], 34), K(s.b, [0.1, 0.65, 5.9], [0.08, 1.3, 0], 34.3)],
    act: (f, A) => A('presJas', [-0.4, 0, 0], { expr: f < tPert ? 'think' : f < tSeb ? 'ooh' : 'firm', L: f < tKerja ? 'chin' : 'hang', R: f >= tSeb ? 'point' : 'hang', look: 0.6, headTilt: q(f < tKerja ? 4 : 0, 0) }),
    fx: (f, X) => { const sc = 1.0 * pop(f, s.a + 6, 10); if (f >= s.a + 6) X('tiang', tiangC('? ? ?'), [0.44, 1.069 * sc, -0.1], sc, { order: 4 });
      if (f >= tApa) X('q', (p) => TT.fxQ(p), [-0.36, 2.2 + 0.03 * osc(f, 26), 0.2], 0.36 * pop(f, tApa, 8)); },
  }; }
for (const s of SHOTS) if (!DEF[s.id]) throw new Error('no definition for shot ' + s.id);
