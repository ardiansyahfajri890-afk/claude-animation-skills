// Solo street (kampung): an asphalt road along x, tiled sidewalks, rows of Javanese houses (joglo/limasan roofs), trees, lamps.
// Extras switched by the shot's world(): W.stall (martabak cart "MARKOBAR" at x=0,z=-2.2), W.road (signpost "PERJALANAN HIDUP"), W.signFall 0..1 (an "END" sign falls over at x=6).
export const build = (ctx) => {
  const { THREE, k, M, mat, add, tbox, panelTex, toon } = ctx; const g = new THREE.Group();
  g.add(k.ground(500, 500, M.grass, { tile: 5 }));
  const road = k.road(220, 7, {}); road.rotation.y = Math.PI / 2; road.position.z = 2.4; g.add(road);
  const walk = k.ground(220, 4, M.tiles, { tile: 1.5, y: 0.04 }); walk.position.z = -2.2; g.add(walk);
  // houses: a row behind the sidewalk + a row across the road
  const walls = ['#f1e4c8', '#e9d6b4', '#f3ead6', '#dfe8d8', '#f0dcc8', '#e8e0f0'];
  const house = (x, z, w, d, h, i, face) => {
    const hg = new THREE.Group(); hg.position.set(x, 0, z); if (face < 0) hg.rotation.y = Math.PI; g.add(hg);
    k.slab(w, h, d, walls[i % walls.length], 0, 0, 0, hg, 2);
    k.slab(w + 0.2, 0.3, d + 0.2, mat('#8a6a4a'), 0, 0, 0, hg, 2);
    const rf = add(new THREE.CylinderGeometry(0.12, 1, 1, 4), M.roof, 0, h + 1.05, 0, hg); rf.scale.set(w * 0.78, 2.1, d * 0.8); rf.rotation.y = Math.PI / 4;
    k.slab(1.1, 2.1, 0.12, mat('#6a4428'), -w * 0.18, 0, d / 2 + 0.02, hg);
    for (const s of [0.2, 0.36]) k.slab(1.0, 0.9, 0.1, mat('#2b3442'), w * s, 1.1, d / 2 + 0.03, hg);
    k.slab(w * 0.9, 0.12, 1.4, mat('#7a5a3a'), 0, h - 0.5, d / 2 + 0.6, hg); // porch awning
    for (const s of [-1, 1]) k.cyl(0.08, 0.08, h - 0.5, mat('#6a4428'), s * w * 0.42, 0, d / 2 + 1.2, hg, 8);
  };
  for (let i = 0; i < 12; i++) house(-48 + i * 8.6, -9.5, 7, 6, 3.4 + (i % 3) * 0.4, i, 1);
  for (let i = 0; i < 12; i++) house(-44 + i * 8.6, 13, 7, 6, 3.4 + (i % 2) * 0.5, i + 3, -1);
  for (let i = 0; i < 14; i++) { const t = k.tree(4.5 + (i % 3), { seed: i + 2 }); t.position.set(-52 + i * 8, 0, -5.2); g.add(t); }
  for (let i = 0; i < 10; i++) { const l = k.lamp(4.4); l.position.set(-40 + i * 9, 0, -0.6); g.add(l); }
  const hills = k.hills(16, 240, { hmax: 50 }); g.add(hills);
  // martabak cart
  const stall = new THREE.Group(); stall.position.set(0, 0, -2.6); g.add(stall);
  k.slab(3.2, 1.05, 1.3, mat('#d62f33'), 0, 0, 0, stall, 2); k.slab(3.3, 0.1, 1.4, mat('#e9e2d0'), 0, 1.05, 0, stall);
  for (const s of [-1, 1]) k.cyl(0.05, 0.05, 1.5, mat('#3b3b44'), s * 1.5, 1.05, 0.55, stall, 8);
  k.slab(3.5, 0.12, 1.6, mat('#ffd23a'), 0, 2.55, 0.1, stall);
  const sign = k.panel(2.8, 0.7, (c, w, h) => { c.fillStyle = '#1b1a21'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23a'; c.lineWidth = 14; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#ffd23a'; c.font = '700 84px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MARKOBAR', w / 2, h / 2 + 4); }, 512, { lit: false });
  sign.position.set(0, 2.3, 0.9); stall.add(sign);
  for (let i = 0; i < 2; i++) k.cyl(0.42, 0.42, 0.12, mat('#2b2b30'), -0.7 + i * 1.3, 1.12, 0.05, stall, 20); // griddles
  for (const x of [-1.8, 1.8]) { const b = k.ball(0.18, new THREE.MeshBasicMaterial({ color: '#fff2b0' }), x, 2.4, 0.7, stall); b.userData.ndSkip = true; }
  // life-road signpost + "END" sign
  const post = new THREE.Group(); post.position.set(-3.2, 0, -1.2); g.add(post);
  k.cyl(0.08, 0.08, 3.2, mat('#5a3b22'), 0, 0, 0, post, 8);
  const arrow = k.panel(2.6, 0.7, (c, w, h) => { c.fillStyle = '#2f8f4e'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w - 90, 0); c.lineTo(w, h / 2); c.lineTo(w - 90, h); c.lineTo(0, h); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#fff'; c.font = '700 64px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PERJALANAN HIDUP', w / 2 - 30, h / 2 + 3); }, 512, { lit: false });
  arrow.position.set(1.2, 2.3, 0.05); post.add(arrow);
  const endS = new THREE.Group(); endS.position.set(6, 0, -1.0); g.add(endS);
  k.cyl(0.07, 0.07, 2.2, mat('#5a5a64'), 0, 0, 0, endS, 8);
  const plate = k.panel(1.5, 1.0, (c, w, h) => { c.fillStyle = '#d62f33'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 16; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#fff'; c.font = '700 120px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STOP', w / 2, h / 2 + 6); }, 512, { lit: false });
  plate.position.set(0, 1.9, 0.06); endS.add(plate);
  return { group: g, update: (W) => {
    stall.visible = !!W.stall; post.visible = !!W.road; endS.visible = W.signFall != null;
    endS.rotation.z = -(W.signFall || 0) * 1.5; endS.position.y = 0;
  } };
};
