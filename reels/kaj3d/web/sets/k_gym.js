// Fight gym ("sasana"): a boxing ring (floor top at y=0, ring 7x7 m centred at the origin), corner posts + ropes, punching bags,
// brick back wall with a big banner (W.banner text, W.bannerCol), a queue-number display (W.queue: string -> shown on the left wall),
// hanging lamps. W.frontRopes: show the ropes on the camera side (default false so characters stay clear).
export const build = (ctx) => {
  const { THREE, k, M, mat, add } = ctx; const g = new THREE.Group();
  g.add(k.ground(200, 200, M.woodFloor, { tile: 3, y: -0.9 }));
  k.slab(7.4, 0.9, 7.4, mat('#2b2b36'), 0, -0.9, 0, g);
  k.slab(7.0, 0.06, 7.0, mat('#3d6fc0'), 0, -0.04, 0, g);
  k.slab(5.2, 0.02, 5.2, mat('#4a7fd0'), 0, 0.0, 0, g);
  const cols = ['#d62f33', '#f4f4f4', '#2f63c9', '#f4f4f4'];
  [[-3.4, -3.4], [3.4, -3.4], [3.4, 3.4], [-3.4, 3.4]].forEach(([x, z], i) => { k.cyl(0.09, 0.09, 1.6, mat('#9aa3b0'), x, 0, z, g, 10); k.slab(0.3, 1.2, 0.3, mat(cols[i]), x, 0.3, z, g); });
  const ropes = new THREE.Group(), front = new THREE.Group(); g.add(ropes); g.add(front);
  const rope = (x0, z0, x1, z1, y, parent, col) => { const len = Math.hypot(x1 - x0, z1 - z0), r = k.cyl(0.035, 0.035, len, mat(col), 0, 0, 0, parent, 8); r.rotation.z = Math.PI / 2; r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); r.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); };
  for (const [y, col] of [[0.45, '#d62f33'], [0.85, '#f4f4f4'], [1.25, '#2f63c9']]) {
    rope(-3.4, -3.4, 3.4, -3.4, y, ropes, col); rope(-3.4, -3.4, -3.4, 3.4, y, ropes, col); rope(3.4, -3.4, 3.4, 3.4, y, ropes, col); rope(-3.4, 3.4, 3.4, 3.4, y, front, col);
  }
  // back wall + banner
  k.slab(40, 12, 0.5, M.brick || mat('#8a4a34'), 0, -0.9, -9, g, 3);
  const cvs = document.createElement('canvas'); cvs.width = 1024; cvs.height = 384; const sg = cvs.getContext('2d');
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(9, 3.4), new THREE.MeshBasicMaterial({ map: tex }), 0, 5.4, -8.7, g, { cast: false });
  let cur = '';
  const paint = (txt, col) => { const key = txt + col; if (key === cur) return; cur = key;
    sg.fillStyle = col; sg.fillRect(0, 0, 1024, 384); sg.strokeStyle = '#ffd23a'; sg.lineWidth = 18; sg.strokeRect(14, 14, 996, 356);
    sg.fillStyle = '#fff'; sg.font = '700 110px Poppins'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; const L = txt.split('|'); L.forEach((l, i) => sg.fillText(l, 512, 192 + (i - (L.length - 1) / 2) * 120)); tex.needsUpdate = true; };
  // side walls
  for (const s of [-1, 1]) k.slab(0.5, 12, 30, M.brick || mat('#8a4a34'), s * 12, -0.9, 4, g, 3);
  // queue display on the left
  const qc = document.createElement('canvas'); qc.width = 512; qc.height = 256; const qg = qc.getContext('2d');
  const qt = new THREE.CanvasTexture(qc); qt.colorSpace = THREE.SRGBColorSpace;
  const qm = add(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ map: qt }), -6.2, 3.0, -8.6, g, { cast: false });
  k.slab(3.9, 2.1, 0.2, mat('#1b1a21'), -6.2, 1.95, -8.75, g);
  let qcur = null;
  const paintQ = (n) => { if (n === qcur) return; qcur = n; qg.fillStyle = '#0d0f18'; qg.fillRect(0, 0, 512, 256); qg.fillStyle = '#ff5a4a'; qg.font = '700 44px Poppins'; qg.textAlign = 'center'; qg.fillText('NOMOR ANTREAN', 256, 62); qg.fillStyle = '#ffd23a'; qg.font = '700 120px Poppins'; qg.fillText(n || '', 256, 190); qt.needsUpdate = true; };
  // punching bags + lamps
  for (const [x, z] of [[-7.5, -3], [7.5, -3], [-7.5, 2], [7.5, 2]]) { k.cyl(0.02, 0.02, 1.4, mat('#555'), x, 2.6, z, g, 6); k.cyl(0.38, 0.38, 1.6, mat(x < 0 ? '#d62f33' : '#26262c'), x, 1.0, z, g, 16); }
  for (const x of [-2.5, 2.5]) { k.cyl(0.02, 0.02, 2, mat('#333'), x, 5, 0, g, 6); k.cone(0.7, 0.5, mat('#26262c'), x, 4.6, 0, g, 16); const b = k.ball(0.2, new THREE.MeshBasicMaterial({ color: '#fff4c8' }), x, 4.55, 0, g); b.userData.ndSkip = true; }
  return { group: g, update: (W) => { paint(W.banner || 'SASANA', W.bannerCol || '#b3242b'); front.visible = !!W.frontRopes; qm.visible = W.queue != null; if (W.queue != null) paintQ(W.queue); } };
};
