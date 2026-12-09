// =============== Part 5 sets ===============
// ---- 11. pitung (Rumah Si Pitung: a red stilt house by the sea in Marunda, North Jakarta) ----
{ const S = mkSet('pitung');
  floorT(S, M.grassT, 600, 300, 0, 60, 0, 5);
  floorT(S, M.dirtD, 15, 17, 0, -1, 0.012, 4);
  add(box(900, 0.06, 600), colM('#63aecb'), 0, -0.05, -390, S, { cast: false });               // the sea beyond z = -90
  const B = G(S, 0.2, 0, -14), red = colM('#8f3d2b'), dark = colM('#55241a'), cream = colM('#f3ead2');
  for (const x of [-4.2, -2.1, 0, 2.1, 4.2]) for (const z of [-2.2, 0.2, 2.6]) add(box(0.28, 1.7, 0.28), dark, x, 0.85, z, B);
  add(tbox(9.4, 0.24, 6.0, 2), dark, 0, 1.82, 0.2, B);
  add(tbox(8.4, 2.8, 3.6, 2), red, 0, 3.34, -1.0, B);
  for (const x of [-2.9, 2.9]) { add(box(1.5, 1.5, 0.06), cream, x, 3.4, 0.82, B, { cast: false }); add(box(1.2, 1.2, 0.07), M.window, x, 3.4, 0.83, B, { cast: false }); for (const s of [-1, 1]) add(box(0.46, 1.3, 0.05), dark, x + s * 0.93, 3.4, 0.84, B, { cast: false }); }
  add(box(1.5, 2.3, 0.06), cream, 0, 3.09, 0.82, B, { cast: false }); add(box(1.2, 2.1, 0.07), dark, 0, 3.0, 0.83, B, { cast: false });
  for (const x of [-4.5, -1.1, 1.1, 4.5]) add(box(0.18, 2.86, 0.18), cream, x, 3.37, 3.0, B);
  for (const s of [-1, 1]) { add(box(3.4, 0.09, 0.1), cream, s * 2.8, 2.78, 3.0, B, { cast: false }); add(box(3.4, 0.07, 0.08), cream, s * 2.8, 2.1, 3.0, B, { cast: false });
    for (let i = 0; i < 9; i++) add(box(0.07, 0.75, 0.07), cream, s * (1.3 + i * 0.4), 2.4, 3.0, B, { cast: false }); }
  add(tbox(10.6, 0.2, 7.2, 2), dark, 0, 4.86, 0.3, B, { cast: false });
  { const rf = add(hipGeo(2.3), toon({ color: '#a8492f' }), 0, 6.1, 0.3, B); rf.scale.set(7.5, 1, 5.1); }
  for (let i = 0; i < 7; i++) add(tbox(1.7, 0.12, 0.36, 1), dark, 0, 0.14 + i * 0.26, 5.05 - i * 0.3, B);
  for (const s of [-1, 1]) { const rl = add(box(0.08, 0.08, 2.5), cream, s * 0.9, 1.7, 4.15, B, { cast: false }); rl.rotation.x = Math.atan2(1.56, 1.8); }
  reg('pi_plang', signpost(S, ['RUMAH', 'SI PITUNG'], -2.05, -7.6, { H: 2.7, w: 2.2, h: 1.06, ch: 384, bg: '#f6f1de', fg: '#7a1f1f', border: '#7a1f1f' }));
  reg('pi_flag', (() => { const g = G(S, 0.95, 0, -0.06); add(cyl(0.02, 0.022, 2.07, 7), colM('#e4decb'), 0, 1.035, 0, g); add(sph(0.035, 8, 6), colM('#e2be55'), 0, 2.09, 0, g); add(cyl(0.12, 0.15, 0.06, 10), M.woodDark, 0, 0.03, 0, g); mkFlag(g, 0.75, 0.5, 0.395, 1.8, 0, 0.035); return g; })());
  for (const [x, z, h, l] of [[-6.5, -8, 7.5, 0.1], [7.2, -11, 8.5, 0.14], [-9.5, -19, 8, 0.08], [10.5, -4, 6.5, 0.16], [-5.2, -24, 9, 0.1], [12, -24, 8.5, 0.1], [-13, -6, 7, 0.12], [6, -27, 9, 0.06]]) palm(S, x, z, h, l);
  bush(S, -4.6, -8.6, 0.7); bush(S, 4.9, -8.9, 0.65, M.leafL); bush(S, -5.6, -3.2, 0.55, M.leafL); banana(S, 5.6, -4.4, 1.3); banana(S, -7.2, -12.5, 1.4);
  for (const [x, z] of [[-40, -130], [30, -160], [80, -120]]) { const b = add(box(5, 0.8, 1.6), colM('#7a5434'), x, 0.3, z, S, { cast: false }); add(box(0.15, 4, 0.15), colM('#5a3a24'), x, 2.4, z, S, { cast: false }); add(box(0.05, 3, 2.4), colM('#f4efe2'), x + 0.2, 2.6, z, S, { cast: false }); }
}
// ---- 12. tps (a neighbourhood polling station under a tent) ----
{ const S = mkSet('tps');
  floorT(S, M.grassT, 300, 300, 0, 0, 0, 5); floorT(S, M.dirtD, 13, 12, 0, -1.5, 0.012, 4);
  const T_ = G(S, 0, 0, -4.8), steel = colM('#c9ccd2'), blue = colM('#2f6fb0');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.05, 0.05, 3.0, 7), steel, sx * 3.3, 1.5, sz * 1.9, T_);
  { const rf = add(hipGeo(1.25), blue, 0, 3.62, 0, T_); rf.scale.set(5.3, 1, 3.3); }
  for (let i = 0; i < 11; i++) add(box(0.66, 0.42, 0.03), i % 2 ? M.white : blue, -3.3 + i * 0.66, 2.8, 2.1, T_, { cast: false });
  board(T_, 'TPS 01', 2.6, 0.66, 0, 3.62, 2.35, { bg: '#fffdf6', fg: '#c9302c', border: '#c9302c' });
  add(tbox(4.6, 0.07, 0.8, 1), M.woodMid, 0, 0.8, -1.0, T_); for (const sx of [-1, 1]) add(box(0.08, 0.8, 0.7), M.woodDark, sx * 2.1, 0.4, -1.0, T_);
  for (const x of [-1.5, 0, 1.5]) { add(box(1.2, 0.72, 0.04), M.white, x, 1.2, -1.36, T_); for (const s of [-1, 1]) add(box(0.04, 0.72, 0.66), M.white, x + s * 0.6, 1.2, -1.05, T_);
    board(T_, 'BILIK SUARA', 1.02, 0.22, x, 1.36, -1.33, { bg: '#fffdf6', fg: '#1f3a5f', border: '#1f3a5f', bw: 6, back: M.white }); }
  for (let i = 0; i < 16; i++) { const x = -4.5 + i * 0.6, y = 3.16 - 0.3 * Math.sin(Math.PI * i / 15); add(box(0.32, 0.2, 0.012), flatM('#d63b34'), x, y, 2.9, T_, { cast: false }); add(box(0.32, 0.2, 0.012), flatM('#fffdf6'), x, y - 0.2, 2.9, T_, { cast: false }); }
  for (const sx of [-1, 1]) add(cyl(0.04, 0.05, 3.5, 7), M.bambooG, sx * 4.6, 1.75, 2.9, T_);
  house(S, -8.6, -10, { wall: M.wallY, w: 5.2, h: 2.7 }); house(S, 8.8, -11, { wall: M.wallG, w: 5.2, h: 2.7, roofM: M.tin }); house(S, 0.6, -17, { wall: M.wallP, w: 6.4, h: 2.9 });
  treeRound(S, -5.6, -11.5, 4.8, 2.6); treeRound(S, 5.8, -12, 5.2, 2.8, M.leafL); treeRound(S, -12, -3, 5, 2.7, M.leafL); treeRound(S, 12.5, -2, 4.6, 2.5);
  banana(S, -6.4, -4.4, 1.3); bush(S, 5.4, -4.8, 0.6); bush(S, -4.9, -7.6, 0.55, M.leafL); palm(S, 11.5, -17, 7.5);
}
// ---- 13. senayan (the MPR/DPR building: white base with fins, twin green half-domes) ----
{ const S = mkSet('senayan');
  floorT(S, M.grassT, 600, 600, 0, -150, 0, 5);
  floorT(S, M.concrete, 22, 130, 0, -45, 0.012, 2.6); floorT(S, M.concrete, 80, 6, 0, 2.5, 0.013, 2.6);
  const B = G(S, 0, 0, -62), green = toon({ color: '#3f8f6a' });
  add(tbox(34, 1.0, 15, 3), colM('#dedacb'), 0, 0.5, 0, B);
  add(tbox(30, 5.4, 12, 3), M.wallW, 0, 3.7, 0, B);
  for (let i = -9; i <= 9; i++) add(box(0.46, 5.4, 0.7), M.white, i * 1.6, 3.7, 6.25, B);
  add(box(31.6, 0.7, 13.6), M.white, 0, 6.75, 0, B);
  for (const s of [-1, 1]) { const d = add(sph(1, 28, 14), green, s * 4.7, 6.9, 0, B); d.scale.set(7.9, 7.4, 5.5); }
  add(box(0.5, 7.0, 11.4), colM('#e9efe6'), 0, 10.2, 0, B, { cast: false });                    // the white ridge between the two halves
  board(B, 'GEDUNG MPR / DPR', 11.5, 1.35, 0, 4.3, 6.68, { bg: '#f6f1de', fg: '#1f4a2c', border: '#1f4a2c', back: M.white });
  for (let i = 0; i < 8; i++) add(tbox(16 + i * 0.6, 0.2, 0.55, 2), colM('#dedacb'), 0, 0.9 - i * 0.11, 7.9 + i * 0.5, B, { cast: false });
  for (const s of [-1, 1]) for (const z of [-10, -22, -34]) { const g = G(S, s * 7.2, 0, z); add(cyl(0.05, 0.06, 7.6, 8), M.white, 0, 3.8, 0, g); add(sph(0.09, 8, 6), colM('#e2be55'), 0, 7.64, 0, g); mkFlag(g, 1.7, 1.13, s > 0 ? 0.9 : 0.9, 6.9, 0, 0.09); }
  for (const s of [-1, 1]) { for (const z of [-4, -16, -28, -40]) treeRound(S, s * (13.5 + (z % 8 ? 0 : 1.5)), z, 5.4, 3.0, z % 3 ? M.leaf : M.leafL); treeRound(S, s * 24, -52, 7, 3.8); treeRound(S, s * 21, -8, 5.6, 3.1, M.leafL);
    for (let i = 0; i < 7; i++) bush(S, s * 11.4, -1.5 - i * 3.2, 0.7, i % 2 ? M.leafL : M.bush); }
  const TW = [winM('#8fa9c4', '#dcecf7', '#fff3c9', 6, 14, 31), winM('#b9c4d0', '#6f8cab', '#fff3c9', 5, 12, 32)];
  for (const [x, z, h, w] of [[-52, -110, 46, 15], [-34, -128, 62, 14], [44, -116, 54, 16], [62, -134, 70, 15], [-70, -140, 58, 16], [28, -150, 40, 14]]) add(box(w, h, w * 0.8), TW[(x > 0) ? 0 : 1], x, h / 2, z, S, { cast: false });
}
// ---- 14. thamrin (the Bundaran HI roundabout; the parade road runs along x in front of it) ----
{ const S = mkSet('thamrin'), r = P.rng(707);
  floorT(S, M.concrete, 700, 700, 0, -150, 0, 2.6);
  floorT(S, M.asphalt, 700, 9.2, 0, 0.5, 0.012, 4);
  for (let x = -90; x <= 90; x += 5) add(box(2.2, 0.012, 0.16), flatM('#f4f1e6'), x, 0.024, 3.0, S, { cast: false });
  for (const z of [-4.2, 5.2]) add(tbox(700, 0.18, 0.3, 2), colM('#d9d6cc'), 0, 0.09, z, S, { cast: false });
  const R = G(S, 0, 0, -18), stone = colM('#ece7d9');
  add(cyl(8.6, 8.8, 0.55, 44), colM('#e4dfd0'), 0, 0.275, 0, R); add(cyl(8.1, 8.1, 0.57, 44), colM('#5fb4d8'), 0, 0.285, 0, R, { cast: false });
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.2, hh = 2.2 + (i % 2) * 0.9; add(cyl(0.02, 0.15, hh, 6), flatM('#eaf7ff'), Math.cos(a) * 5.6, 0.55 + hh / 2, Math.sin(a) * 5.6, R, { cast: false }); }
  for (const s of [-1, 1]) add(tbox(1.0, 12, 1.5, 2), stone, s * 0.8, 6.5, 0, R);
  add(box(3.8, 0.5, 2.6), stone, 0, 12.75, 0, R);
  for (const s of [-1, 1]) { const g = G(R, s * 0.75, 13.0, 0.3); add(cyl(0.2, 0.32, 2.0, 8), M.bronze, 0, 1.0, 0, g); add(sph(0.32, 10, 8), M.bronze, 0, 2.3, 0, g);
    const arm = add(cyl(0.08, 0.1, 1.4, 6), M.bronze, s * 0.55, 2.25, 0, g); arm.rotation.z = -s * 0.7; if (s > 0) add(sph(0.24, 8, 6), M.bronze, 1.08, 2.9, 0, g); }
  const TW = [winM('#8fa9c4', '#dcecf7', '#fff3c9', 6, 14, 21), winM('#b9c4d0', '#6f8cab', '#fff3c9', 5, 12, 22), winM('#7f95b0', '#cfe2f2', '#ffe9a8', 7, 16, 23), winM('#cdbfa8', '#7c8fa6', '#fff3c9', 5, 11, 24)];
  for (let i = 0; i < 30; i++) { const x = -175 + i * 12 + r() * 5, z = -44 - r() * 60 - (Math.abs(x) < 24 ? 30 : 0), h = 30 + r() * 64, w = 12 + r() * 8; add(box(w, h, w * 0.8), TW[i % 4], x, h / 2, z, S, { cast: false }); }
  const UM = ['#d63b34', '#fffdf6', '#f4c531', '#d63b34', '#fffdf6'];
  for (let i = 0; i < 28; i++) { const x = -81 + i * 6; add(cyl(0.03, 0.035, 5.2, 6), colM('#d9d2c0'), x, 2.6, -4.7, S); add(box(0.62, 3.3, 0.02), flatM(UM[i % 5]), x + 0.34, 3.5, -4.7, S, { cast: false }); }
  for (let i = 0; i < 14; i++) { const x = -84 + i * 12; if (Math.abs(x) > 15) treeRound(S, x, -8.2, 4.6, 2.4, i % 2 ? M.leaf : M.leafL); if (i % 2) { add(cyl(0.06, 0.08, 5.0, 8), colM('#4a5058'), x + 6, 2.5, -4.9, S); add(box(0.9, 0.07, 0.1), colM('#4a5058'), x + 6, 4.96, -4.5, S, { cast: false }); } }
  { const K = G(S, 0, 0, 0.6); reg('h_kereta', K);
    const redM = colM('#b8282b'), gold = colM('#e2be55'), dk = colM('#3a2a24'), crm = colM('#fffdf6'), deep = colM('#7a1f1f');
    add(box(3.0, 0.1, 0.5), dk, 0.15, 0.62, 0, K);
    add(box(2.0, 0.12, 1.2), dk, -0.3, 0.76, 0, K);
    for (const sz of [-1, 1]) { add(box(2.0, 0.6, 0.06), redM, -0.3, 1.1, sz * 0.6, K); add(box(2.08, 0.07, 0.1), gold, -0.3, 1.42, sz * 0.6, K, { cast: false }); add(box(2.08, 0.06, 0.1), gold, -0.3, 0.82, sz * 0.6, K, { cast: false });
      for (let i = 0; i < 5; i++) add(box(0.36, 0.24, 0.02), i % 2 ? redM : crm, -1.1 + i * 0.4, 1.16, sz * 0.635, K, { cast: false }); }
    for (const sx of [-1.3, 0.7]) add(box(0.06, 0.6, 1.2), redM, sx, 1.1, 0, K);
    add(box(0.8, 0.5, 1.06), deep, 1.14, 1.0, 0, K); add(box(0.86, 0.06, 1.12), gold, 1.14, 1.27, 0, K, { cast: false });
    { const d = add(box(0.07, 0.8, 1.1), redM, 1.62, 1.1, 0, K); d.rotation.z = -0.22; }
    const wheel = (name, x, z, R_) => { const w = G(K, x, R_, z); reg(name, w); add(new THREE.TorusGeometry(R_ - 0.05, 0.05, 6, 24), dk, 0, 0, 0, w);
      for (let i = 0; i < 4; i++) { const sp = add(box(2 * R_ - 0.12, 0.05, 0.04), gold, 0, 0, 0, w, { cast: false }); sp.rotation.z = i * Math.PI / 4; }
      add(cyl(0.09, 0.09, 0.14, 10), gold, 0, 0, 0, w).rotation.x = Math.PI / 2; };
    wheel('h_w0', -0.85, 0.72, 0.62); wheel('h_w1', -0.85, -0.72, 0.62); wheel('h_w2', 1.0, 0.72, 0.46); wheel('h_w3', 1.0, -0.72, 0.46);
    for (const sz of [-1, 1]) { const sh = add(cyl(0.035, 0.035, 2.6, 6), dk, 2.9, 0.98, sz * 0.46, K); sh.rotation.z = Math.PI / 2; }
    for (const sx of [-1.3, 0.7]) for (const sz of [-1, 1]) add(sph(0.09, 8, 6), gold, sx, 1.5, sz * 0.6, K, { cast: false });
  }
}
// ---- 15. istana (Istana Merdeka: white palace, six columns, the flag on the lawn) ----
{ const S = mkSet('istana'), wh = M.white, base = colM('#e6e1d2');
  floorT(S, M.grassT, 700, 700, 0, -150, 0, 5);
  floorT(S, M.concrete, 6.5, 84, 0, -8, 0.012, 2.6); floorT(S, M.concrete, 70, 5, 0, 2.5, 0.013, 2.6);
  const B = G(S, 0, 0, -38);
  add(tbox(32, 1.3, 11, 3), base, 0, 0.65, 0, B);
  add(tbox(30, 7.6, 9, 3), M.wallW, 0, 5.1, 0, B);
  add(tbox(31.2, 1.1, 10.2, 3), wh, 0, 9.45, 0, B); add(box(31.8, 0.3, 10.8), wh, 0, 10.15, 0, B);
  for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; add(cyl(0.44, 0.5, 6.3, 16), wh, x, 4.45, 6.6, B); add(box(1.2, 0.28, 1.2), wh, x, 7.74, 6.6, B); add(box(1.2, 0.28, 1.2), wh, x, 1.44, 6.6, B); }
  add(tbox(17.4, 1.5, 3.4, 3), wh, 0, 8.63, 5.6, B); add(box(18, 0.3, 4.0), wh, 0, 9.5, 5.6, B);
  add(tbox(17.4, 1.3, 3.4, 3), base, 0, 0.65, 5.9, B);
  for (let i = 0; i < 6; i++) add(tbox(12 + i * 0.5, 0.22, 0.5, 2), colM('#dedacb'), 0, 1.19 - i * 0.22, 7.85 + i * 0.5, B, { cast: false });
  for (const x of [-6, -3, 0, 3, 6]) { add(box(1.5, 4.2, 0.08), wh, x, 3.4, 4.52, B, { cast: false }); add(box(1.2, 3.9, 0.09), x ? M.window : M.door, x, 3.3, 4.53, B, { cast: false }); }
  for (const x of [-13, -10.6, 10.6, 13]) windowBox(B, x, 5.2, 4.51, 1.3, 3.0);
  reg('i_papan', board(B, 'ISTANA MERDEKA', 8.4, 0.95, 0, 8.63, 7.34, { bg: '#f6f1de', fg: '#7a1f1f', border: '#c9a44a', back: wh }));
  reg('i_flag', (() => { const g = G(S, -3.6, 0, -9.5); add(cyl(0.06, 0.08, 10, 8), wh, 0, 5, 0, g); add(sph(0.11, 8, 6), colM('#e2be55'), 0, 10.05, 0, g); add(tbox(1, 0.4, 1, 1), M.concrete, 0, 0.2, 0, g); mkFlag(g, 2.2, 1.47, 1.16, 9.1, 0, 0.11); return g; })());
  for (const s of [-1, 1]) { for (const z of [-5, -14, -23]) palm(S, s * 5.4, z, 8.5, 0.05); treeRound(S, s * 11, -12, 6, 3.2); treeRound(S, s * 15.5, -26, 6.5, 3.4, M.leafL); treeRound(S, s * 20, -8, 5.6, 3); treeRound(S, s * 13, 7, 5, 2.7, M.leafL);
    for (let i = 0; i < 7; i++) bush(S, s * 3.9, -1.5 - i * 2.6, 0.6, i % 2 ? M.leafL : M.bush); }
}
