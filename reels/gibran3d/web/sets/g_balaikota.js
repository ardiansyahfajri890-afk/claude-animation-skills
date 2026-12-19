// Solo city hall (generic colonial-style town hall): white two-storey building with a columned portico, red tiled roof, plaza, flags, palms.
export const build = (ctx) => {
  const { THREE, k, M, mat, add } = ctx; const g = new THREE.Group();
  g.add(k.ground(500, 500, M.grass, { tile: 5 }));
  const plaza = k.ground(50, 30, M.tiles, { tile: 2.5, y: 0.03 }); plaza.position.z = -4; g.add(plaza);
  const body = k.building({ w: 30, h: 9, d: 12, wall: '#f4efe2', rows: 2, cols: 9, roofType: 'gable', door: false }); body.position.set(0, 0, -22); g.add(body);
  k.slab(14, 0.8, 5, M.marbleTop, 0, 0, -14.4, g);
  for (let i = 0; i < 6; i++) { const c = k.column(7.2, 0.42, M.white); c.position.set(-6 + i * 2.4, 0.8, -12.6); g.add(c); }
  k.slab(15, 1.1, 5.4, M.marbleTop, 0, 8, -14.6, g);
  const sign = k.panel(10, 1.0, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1d1d'; c.font = '700 70px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BALAI KOTA SOLO', w / 2, h / 2 + 3); }, 512, { lit: true });
  sign.position.set(0, 8.05, -11.85); g.add(sign);
  const st = k.stairs(10, 3, 0.27, 0.7, M.marbleTop); st.position.set(0, 0, -12.2); g.add(st);
  g.userData.flags = [];
  for (const x of [-9, 9]) { const f = k.flagpole(12, { w: 2.6, hh: 1.7 }); f.group.position.set(x, 0, -8); g.add(f.group); g.userData.flags.push(f); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = k.palm(7 + (i % 2), i + (s > 0 ? 5 : 0)); p.position.set(s * (17 + (i % 2) * 3), 0, -14 + i * 7); g.add(p); }
  for (const s of [-1, 1]) k.slab(9, 0.9, 1.2, mat('#3f8f3c'), s * 11, 0, -10, g, 2);
  g.add(k.hills(14, 240, { hmax: 40 }));
  return { group: g, update: (W, lf, f) => { for (const fl of g.userData.flags) fl.tick(f, 1); } };
};
