// Catering kitchen (Chili Pari): tiled floor, back wall with a hanging sign, steel counter with pots + steam, shelves, stacked lunch boxes.
export const build = (ctx) => {
  const { THREE, k, M, mat, add, tbox } = ctx; const g = new THREE.Group();
  g.add(k.ground(40, 40, M.tiles, { tile: 1.2 }));
  k.slab(24, 6, 0.4, M.plaster, 0, 0, -4.2, g, 3);                // back wall
  for (const s of [-1, 1]) k.slab(0.4, 6, 14, M.plaster2, s * 9, 0, 2, g, 3);
  k.slab(24, 0.08, 0.5, mat('#2f8f4e'), 0, 1.25, -3.95, g);      // wall stripe
  // counter + stove
  k.slab(10, 0.95, 1.4, M.steel, 0, 0, -2.6, g, 2); k.slab(10.2, 0.08, 1.5, mat('#c9d0d8'), 0, 0.95, -2.6, g);
  const pots = [];
  for (let i = 0; i < 4; i++) { const x = -3.6 + i * 2.4; k.cyl(0.55, 0.5, 0.75, mat(i % 2 ? '#9aa3ae' : '#b9c0ca'), x, 1.03, -2.6, g, 18); k.cyl(0.58, 0.58, 0.06, mat('#5c5a57'), x, 1.78, -2.6, g, 18); pots.push(x); }
  // shelves with lunch boxes
  for (let r = 0; r < 2; r++) { k.slab(8, 0.1, 0.6, mat('#7a5434'), 0, 2.6 + r * 1.0, -3.7, g); for (let i = 0; i < 9; i++) k.slab(0.62, 0.42, 0.45, mat(['#e8262d', '#ffd23a', '#2f9bf0'][(i + r) % 3]), -3.6 + i * 0.9, 2.7 + r * 1.0, -3.65, g); }
  const sign = k.panel(4.4, 1.1, (c, w, h) => { c.fillStyle = '#d62f33'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23a'; c.lineWidth = 16; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff'; c.font = '700 92px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CHILI PARI', w / 2, h / 2 + 4); }, 512, { lit: false });
  sign.position.set(0, 4.5, -3.95); g.add(sign);
  // a table with boxed meals in front
  k.slab(3.2, 0.85, 1.2, mat('#8a5a34'), 3.2, 0, 1.2, g);
  for (let i = 0; i < 6; i++) k.slab(0.5, 0.18, 0.4, mat('#f4f1e8'), 2.2 + (i % 3) * 0.9, 0.85 + Math.floor(i / 3) * 0.2, 1.2, g);
  // ceiling lamps (unlit glow)
  for (const x of [-4, 0, 4]) { k.cyl(0.02, 0.02, 1.2, mat('#333'), x, 4.8, 0, g, 6); const sh = k.cone(0.5, 0.4, mat('#2f8f4e'), x, 4.5, 0, g, 16); }
  g.userData.pots = pots;
  return { group: g };
};
