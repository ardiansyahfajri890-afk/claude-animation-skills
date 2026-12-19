// Sunset coastal city (a generic open-world-game style city, part 2 ending): boulevard along x, palm rows, pastel towers, far hills + sea glow.
// Extras switched by the shot's world(): W.sign (green highway sign "LOS SANTOS" at x=-3,z=-2.6), W.car 0..1 (sports car drives in along the road).
export const build = (ctx) => {
  const { THREE, k, M, mat, add } = ctx; const g = new THREE.Group();
  g.add(k.ground(500, 500, M.concrete, { tile: 5 }));
  const road = k.road(220, 8, {}); road.rotation.y = Math.PI / 2; road.position.z = 2.6; g.add(road);
  const walk = k.ground(220, 4, M.tiles, { tile: 1.5, y: 0.04 }); walk.position.z = -1.6; g.add(walk);
  const sand = k.ground(220, 20, mat('#f0cf8e'), { tile: 6, y: 0.01 }); sand.position.z = 18; g.add(sand);
  const sea = add(new THREE.PlaneGeometry(600, 200), new THREE.MeshBasicMaterial({ color: '#ff9f7a' }), 0, 0.02, 128, g, { cast: false }); sea.rotation.x = -Math.PI / 2; sea.userData.ndSkip = true;
  // palms both sides of the boulevard
  for (let i = 0; i < 16; i++) { const p = k.palm(7 + (i % 3), i + 3); p.position.set(-60 + i * 8, 0, -3.6); g.add(p); }
  for (let i = 0; i < 16; i++) { const p = k.palm(6.5 + (i % 2), i + 31); p.position.set(-56 + i * 8, 0, 8.2); g.add(p); }
  // pastel towers behind
  const walls = ['#f3c7c0', '#f7dfb3', '#c9e2e6', '#e6cfe8', '#f2e8d6', '#d6e6c9'];
  for (let i = 0; i < 12; i++) { const h = 8 + ((i * 37) % 18), w = 7 + (i % 3) * 2; const b = k.building({ w, h, d: 8, wall: walls[i % 6], rows: Math.round(h / 3), cols: Math.round(w / 2.2), roofType: 'flat', glass: '#7fb9d6' }); b.position.set(-50 + i * 9.5, 0, -24 - (i % 2) * 4); g.add(b); }
  g.add(k.skyline(22, 300, -70, 9, { h0: 30, h1: 95 }));
  g.add(k.hills(14, 260, { color: '#8a6a7a', far: '#9a7a8a', hmax: 60, seed: 5, arc: [Math.PI, Math.PI * 2] }));
  for (let i = 0; i < 9; i++) { const l = k.lamp(4.6, '#ffd9a0'); l.position.set(-31.5 + i * 9, 0, 0.3); g.add(l); }
  // green highway sign
  const sign = new THREE.Group(); sign.position.set(-3, 0, -2.6); g.add(sign);
  for (const s of [-1, 1]) k.cyl(0.08, 0.08, 3.4, mat('#9aa3b0'), s * 1.7, 0, 0, sign, 8);
  const plate = k.panel(4.0, 1.5, (c, w, h) => { c.fillStyle = '#1f7a45'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 66px Poppins'; c.fillText('LOS SANTOS', w / 2 - 30, h / 2 - 22); c.font = '600 36px Poppins'; c.fillText('NEXT EXIT  >>', w / 2 - 30, h / 2 + 40); }, 512, { lit: false });
  plate.position.set(0, 2.3, 0.1); sign.add(plate);
  return { group: g, update: (W) => { sign.visible = !!W.sign; } };
};
