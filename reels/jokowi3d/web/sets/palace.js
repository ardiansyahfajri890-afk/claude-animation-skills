// Presidential palace plaza (Jakarta): white neoclassical palace with a columned portico, wide steps, red-white flags, palms and a paved plaza.
// Coordinates: ground y=0; plaza centre at x=0,z=0; the palace facade stands at z=-34 facing +z (the camera side).
// world state W: { flagWind: 1 }   (flags wave by themselves)
export const build = (ctx) => {
  const { THREE, k, M, mat, add, tbox } = ctx; const g = new THREE.Group();
  g.add(k.ground(600, 600, M.grass, { tile: 5 }));
  const plaza = k.ground(86, 64, M.tiles, { tile: 3, y: 0.03 }); plaza.position.z = -6; g.add(plaza);
  // central path to the stairs
  const path = k.ground(10, 40, M.concrete, { tile: 4, y: 0.05 }); path.position.z = -14; g.add(path);
  // palace body
  const body = k.building({ w: 36, h: 10, d: 14, wall: '#f1ede2', rows: 2, cols: 9, roofType: 'hip', roof: '#8f9aa6', door: false }); body.position.set(0, 0, -41); g.add(body);
  for (const s of [-1, 1]) { const wing = k.building({ w: 14, h: 7.5, d: 11, wall: '#efe9dc', rows: 2, cols: 5, roofType: 'hip', roof: '#8f9aa6', door: false }); wing.position.set(s * 25, 0, -39); g.add(wing); }
  // portico: 8 columns + entablature + pediment
  const base = k.slab(26, 1.0, 5.6, M.marbleTop, 0, 0, -34.2, g, 3);
  for (let i = 0; i < 8; i++) { const c = k.column(8.4, 0.5); c.position.set(-11.4 + i * 3.26, 1.0, -32.6); g.add(c); }
  k.slab(26.4, 1.3, 5.2, M.marbleTop, 0, 9.4, -34.4, g, 3);
  const tri = new THREE.Shape(); tri.moveTo(-13.2, 0); tri.lineTo(13.2, 0); tri.lineTo(0, 3.6); tri.lineTo(-13.2, 0);
  const ped = add(new THREE.ExtrudeGeometry(tri, { depth: 5, bevelEnabled: false }), M.marbleTop, 0, 10.7, -36.9, g);
  const garuda = add(new THREE.CircleGeometry(1.0, 20), mat('#d9a43a'), 0, 12.0, -31.88, g, { cast: false }); garuda.userData.ndSkip = false;
  // dark doorway + stairs
  k.slab(5.2, 5.5, 0.3, mat('#2a2230'), 0, 1.0, -36.6, g);
  const st = k.stairs(15, 5, 0.2, 0.62, M.marbleTop); st.position.set(0, 0, -31.6); g.add(st);
  // flags
  g.userData.flags = [];
  for (const x of [-19, 19]) { const f = k.flagpole(17, { w: 3.4, hh: 2.3 }); f.group.position.set(x, 0, -22); g.add(f.group); g.userData.flags.push(f); }
  // palms + trees + lamps + hedge
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const p = k.palm(8 + (i % 3), i + (s > 0 ? 9 : 0)); p.position.set(s * (26 + (i % 2) * 3), 0, -26 + i * 10); g.add(p); }
  for (let i = 0; i < 10; i++) { const t = k.tree(6 + (i % 4), { seed: i + 3 }); t.position.set(-90 + i * 20, 0, -80 - (i % 3) * 12); g.add(t); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = k.lamp(4.6); l.position.set(s * 8, 0, -10 + i * 14); l.rotation.y = s > 0 ? Math.PI : 0; g.add(l); }
  for (const s of [-1, 1]) { const b = k.slab(22, 1.1, 1.4, mat('#3f8f3c'), s * 22, 0, -29.5, g, 2); }
  const fence = k.fence(70, 1.0); fence.position.set(0, 0, 25); g.add(fence);
  // distant city
  const city = k.skyline(22, 360, -190, 5, { h0: 20, h1: 80 }); g.add(city);
  return { group: g, update: (W, lf, f) => { for (const fl of g.userData.flags) fl.tick(f, W.flagWind ?? 1); } };
};
