// B2 set "mrt": a bright metro station platform (plain text signage only). Platform top y=0 (z from -1.5 toward the camera), track + far wall behind it (z<-1.5).
// The train runs along x on the track nearest the platform; doors face +z (the platform). Camera on the platform looks toward -z.
// world state W: { trainX (x of the nose, train extends toward +x), door (0..1 doors open), sway (small pitch/roll wobble), lights (0..1 flicker) }
export const DOORS = [3.4, 7.3, 11.2, 15.1, 19.0];   // door centres in train-local x
export const TRAIN_L = 23;

export const build = (ctx) => {
  const { THREE, k, M, mat, add, tbox, toon, panelTex } = ctx; const g = new THREE.Group();
  const put = (o, x, y, z, parent = g) => { o.position.set(x, y, z); parent.add(o); return o; };
  const bas = (c) => new THREE.MeshBasicMaterial({ color: c });
  // ---- platform ----
  const floor = k.ground(90, 14, M.tiles, { tile: 2.4, y: 0.02 }); floor.position.set(0, 0.02, 5.5); g.add(floor);
  k.slab(90, 1.3, 14, M.concrete, 0, -1.3, 5.5, g, 3);
  k.slab(90, 0.035, 0.52, mat('#f2c230'), 0, 0.02, -1.22, g);
  for (let i = -30; i <= 30; i++) k.slab(0.12, 0.03, 0.46, mat('#d9a91d'), i * 1.5, 0.05, -1.22, g);
  // track bed, rails, sleepers
  const bed = k.ground(90, 8, mat('#3b3a42'), { y: -1.28 }); bed.position.set(0, -1.28, -5.5); g.add(bed);
  for (const z of [-2.95, -4.35]) k.slab(90, 0.1, 0.12, mat('#b7bcc6'), 0, -1.28, z, g);
  for (let i = -24; i <= 24; i++) k.slab(0.3, 0.07, 2.3, mat('#6a5a4a'), i * 1.0, -1.28, -3.65, g);
  // ---- far wall (tile + colour band + ad boards) ----
  const wt = panelTex((c, W, H) => {
    c.fillStyle = '#eef0ee'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,130,140,.35)'; c.lineWidth = 3; for (let x = 0; x < W; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#2b5fb8'; c.fillRect(0, H * 0.62, W, H * 0.11); c.fillStyle = '#d62f33'; c.fillRect(0, H * 0.73, W, H * 0.03);
    const ads = [['#ffd23a', 'SEHAT'], ['#7fd1ae', 'HEMAT'], ['#ff8f8f', 'CEPAT'], ['#9fc4ff', 'NYAMAN'], ['#ffd23a', 'AMAN'], ['#7fd1ae', 'MURAH']];
    ads.forEach(([col, t], i) => { const x = 120 + i * 330, y = H * 0.12, w = 260, h = H * 0.4; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.lineWidth = 8; c.strokeStyle = '#26262c'; c.stroke(); c.fillStyle = '#26262c'; c.font = '700 60px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x + w / 2, y + h * 0.82); c.beginPath(); c.arc(x + w / 2, y + h * 0.38, 64, 0, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); c.stroke(); });
  }, 2048, 512);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 8.6), toon({ map: wt })); wall.material.map.wrapS = THREE.RepeatWrapping; wall.material.map.repeat.set(4.2, 1); put(wall, 0, 3.05, -9.6);
  // ---- ceiling + lights + pillars ----
  k.slab(90, 0.5, 24, mat('#e6e3da'), 0, 6.4, 1.5, g);
  for (let i = -8; i <= 8; i++) for (const z of [-5, 0.5, 6]) put(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 0.5), bas('#fffdf0')), i * 5.5, 6.36, z);
  for (const x of [-15, -6.6, 6.6, 15]) k.slab(0.9, 6.4, 0.9, M.concrete, x, 0, 3.4, g, 3);
  // ---- bench + signage poles on the platform ----
  for (const x of [-4.4, 5.2]) { k.slab(2.2, 0.1, 0.6, mat('#2b5fb8'), x, 0.48, 6.2, g); for (const s of [-1, 1]) k.slab(0.08, 0.48, 0.5, mat('#7b7f8a'), x + s * 0.9, 0, 6.2, g); }
  // ---- the train ----
  const train = new THREE.Group(); g.add(train);
  const L = TRAIN_L, hw = 1.45;
  const sh = new THREE.Shape(); sh.moveTo(0.55, -0.55); sh.lineTo(0, -0.1); sh.lineTo(0, 1.55); sh.quadraticCurveTo(0.06, 2.65, 1.35, 3.12); sh.lineTo(2.3, 3.22); sh.lineTo(L, 3.22); sh.lineTo(L, -0.55); sh.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(sh, { depth: 2 * hw, bevelEnabled: false, curveSegments: 10 }); bodyGeo.translate(0, 0, -hw);
  const body = new THREE.Mesh(bodyGeo, toon({ color: '#eef1f5' })); body.castShadow = true; body.receiveShadow = true; train.add(body);
  // painted side (windows, stripes, door recesses) — one long texture, 198 px / metre
  const PXM = 150, SW = L - 1.4, TH = 3.6, sideTex = panelTex((c, W, H) => {
    const X = (m) => (m - 1.4) * PXM, Yy = (y) => (3.0 - y) * PXM;
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f6f8fb'); gr.addColorStop(0.7, '#e3e8ef'); gr.addColorStop(1, '#bfc6d2'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = '#454b5a'; c.fillRect(0, Yy(0.0), W, H - Yy(0.0));
    c.fillStyle = '#d62f33'; c.fillRect(0, Yy(0.72), W, 0.3 * PXM); c.fillStyle = '#2b5fb8'; c.fillRect(0, Yy(0.4), W, 0.12 * PXM);
    c.lineJoin = 'round';
    for (let i = 0; i <= DOORS.length; i++) {
      const x0 = i ? DOORS[i - 1] + 0.72 + 0.22 : 1.5, x1 = i < DOORS.length ? DOORS[i] - 0.72 - 0.22 : L - 0.2; if (x1 - x0 < 0.5) continue;
      // two windows per segment
      const w = (x1 - x0 - 0.12) / 2;
      for (let j = 0; j < 2; j++) { const wx = X(x0 + j * (w + 0.12)), wy = Yy(2.4), ww = w * PXM, wh = 1.35 * PXM; c.beginPath(); c.roundRect(wx, wy, ww, wh, 22); const g2 = c.createLinearGradient(0, wy, 0, wy + wh); g2.addColorStop(0, '#42688e'); g2.addColorStop(1, '#1d3550'); c.fillStyle = g2; c.fill(); c.lineWidth = 7; c.strokeStyle = '#26262c'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(wx + ww * 0.15, wy + 6); c.lineTo(wx + ww * 0.4, wy + 6); c.lineTo(wx + ww * 0.2, wy + wh - 6); c.lineTo(wx - ww * 0.05, wy + wh - 6); c.fill(); }
    }
    for (const d of DOORS) { // open-door recess: warm lit interior with seats, handrail and a far window
      const dx = X(d - 0.74), dw = 1.48 * PXM, dy = Yy(2.4), dh = 2.4 * PXM;
      c.beginPath(); c.roundRect(dx - 8, dy - 8, dw + 16, dh + 8, 10); c.fillStyle = '#26262c'; c.fill();
      const g3 = c.createLinearGradient(0, dy, 0, dy + dh); g3.addColorStop(0, '#fff1c8'); g3.addColorStop(1, '#e6cf98'); c.fillStyle = g3; c.fillRect(dx, dy, dw, dh);
      c.fillStyle = '#5d86b8'; c.fillRect(dx + dw * 0.1, dy + dh * 0.12, dw * 0.8, dh * 0.3); c.strokeStyle = '#26262c'; c.lineWidth = 6; c.strokeRect(dx + dw * 0.1, dy + dh * 0.12, dw * 0.8, dh * 0.3);
      c.fillStyle = '#2b5fb8'; c.fillRect(dx, dy + dh * 0.62, dw * 0.22, dh * 0.2); c.fillRect(dx + dw * 0.78, dy + dh * 0.62, dw * 0.22, dh * 0.2);
      c.fillStyle = '#9aa3b0'; c.fillRect(dx + dw * 0.48, dy, dw * 0.04, dh);
    }
  }, Math.round(SW * PXM), Math.round(TH * PXM));
  sideTex.anisotropy = 8;
  put(new THREE.Mesh(new THREE.PlaneGeometry(SW, TH), toon({ map: sideTex })), 1.4 + SW / 2, 1.2, hw + 0.012, train);
  // roof boxes
  for (let i = 0; i < 4; i++) put(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 1.5), toon({ color: '#c7ccd6' })), 5 + i * 5.4, 3.36, 0, train);
  // headlights + front window (seen at an angle)
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 1.9), toon({ color: '#233447' })); nose.position.set(0.12, 2.05, 0); nose.rotation.z = 0.5; train.add(nose);
  put(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bas('#fff8c8')), 0.0, 0.7, 0.8, train); put(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bas('#fff8c8')), 0.0, 0.7, -0.8, train);
  // door leaves (slide open by shrinking toward their outer edge)
  const leaves = [];
  for (const d of DOORS) for (const s of [-1, 1]) {
    const lg = new THREE.Group(); const geo = new THREE.BoxGeometry(0.74, 2.4, 0.06); geo.translate(-s * 0.37, 0, 0);
    const lm = new THREE.Mesh(geo, toon({ color: '#dfe4ec' })); lm.castShadow = true; lg.add(lm);
    const wnd = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.1), toon({ color: '#33506f' })); wnd.position.set(-s * 0.37, 0.4, 0.034); lg.add(wnd);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.3), toon({ color: '#d62f33' })); stripe.position.set(-s * 0.37, -0.85, 0.034); lg.add(stripe);
    lg.position.set(d + s * 0.74, 1.2, hw + 0.05); train.add(lg); leaves.push(lg);
  }
  train.position.set(0, 0, -3.4);
  return {
    group: g,
    update: (W, lf, f) => {
      train.position.x = W.trainX ?? -7; train.rotation.z = (W.sway || 0); train.position.y = Math.abs(W.sway || 0) * 0.5;
      const o = Math.max(0.0, Math.min(1, W.door || 0)); leaves.forEach((l) => { l.scale.x = Math.max(0.06, 1 - o * 0.95); });
    },
  };
};
