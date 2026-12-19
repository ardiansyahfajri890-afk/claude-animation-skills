// A generic university abroad: red-brick hall with a clock tower, white columns, lawn, path, autumn trees.
export const build = (ctx) => {
  const { THREE, k, M, mat, add } = ctx; const g = new THREE.Group();
  g.add(k.ground(500, 500, M.grass, { tile: 4 }));
  const path = k.ground(6, 60, M.concrete, { tile: 3, y: 0.04 }); path.position.z = 0; g.add(path);
  const hall = k.building({ w: 34, h: 11, d: 12, wall: '#b4553f', rows: 3, cols: 10, roofType: 'hip', roof: '#4a4f5c', door: false }); hall.position.set(0, 0, -24); g.add(hall);
  k.slab(6, 22, 6, M.brick, 0, 0, -20, g, 2);
  k.cone(4.6, 5, mat('#4a4f5c'), 0, 22.4, -20, g, 4).rotation.y = Math.PI / 4;
  const clock = add(new THREE.CircleGeometry(1.6, 32), mat('#f4f1e8'), 0, 18.5, -16.95, g, { cast: false });
  for (const a of [0, 1.9]) { const h = add(new THREE.BoxGeometry(0.12, 1.1, 0.05), mat('#26262c'), 0, 18.5, -16.9, g, { cast: false }); h.geometry.translate(0, 0.5, 0); h.rotation.z = -a; }
  for (let i = 0; i < 6; i++) { const c = k.column(7, 0.42, M.white); c.position.set(-7.5 + i * 3, 0, -17.2); g.add(c); }
  k.slab(19, 1, 2.4, M.marbleTop, 0, 7, -17.4, g);
  k.slab(19, 0.5, 4, M.marbleTop, 0, 0, -17, g);
  const banner = k.panel(9, 1.3, (c, w, h) => { c.fillStyle = '#1f3f7a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c230'; c.font = '700 54px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GRADUATION DAY', w / 2, h / 2 + 3); }, 512, { lit: true });
  banner.position.set(0, 8.4, -16.0); g.add(banner);
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, t = k.tree(5 + (i % 3), { seed: i + 7, leaf: ['#d9822b', '#c4452c', '#e6b13a'][i % 3] }); t.position.set(s * (6 + (i % 3) * 3), 0, -12 + Math.floor(i / 2) * 6); g.add(t); }
  g.add(k.hills(14, 230, { hmax: 40, color: '#8aa85c' }));
  return { group: g };
};
