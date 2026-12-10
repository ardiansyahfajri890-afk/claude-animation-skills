// B2 set "papua": lush green highland valley (Papua inland): layered jungle mountains with a snowy far peak, palms, honai huts (round thatched huts), clouds, a lone wooden fuel stall
// with a red jerrycan and a tall price pole. Camera on +z looking toward -z. Ground y=0; the stall stands at x~1, z~0, the price pole at x=2.4.
// world state W: { cloudT (frames), jerry (0..1 pop scale), flagWind }
export const STALL = { x: 1.0, z: 0.0 }, POLE = { x: 2.5, z: 0.5 };

export const build = (ctx) => {
  const { THREE, k, M, mat, add, toon, panelTex, P } = ctx; const g = new THREE.Group();
  const put = (o, x, y, z, ry = 0, parent = g) => { o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  const R = ctx.rng(11);
  // ---- ground: lush grass, dirt path ----
  g.add(k.ground(700, 700, M.grass, { tile: 6 }));
  const dirtM = M.dirt;
  const patch = (x, z, rx, rz, rot = 0) => { const o = new THREE.Mesh(new THREE.CircleGeometry(1, 28), dirtM); o.rotation.x = -Math.PI / 2; o.rotation.z = rot; o.scale.set(rx, rz, 1); o.position.set(x, 0.03, z); o.receiveShadow = true; g.add(o); return o; };
  patch(1.2, 1.4, 3.2, 2.0, 0.1); patch(0.2, 5.5, 2.2, 3.2, 0.3); patch(-1.5, 11, 2.0, 3.4, -0.2); patch(-0.5, 18, 2.4, 4.4, 0.1); patch(-3.0, -5, 2.6, 4.0, 0.5);
  // ---- mountains: far hazy blue-green with a snow cap, mid jungle domes, near rolling hills ----
  const cone = (x, z, r, h, col, snow) => { const m = add(new THREE.ConeGeometry(r, h, 9, 1), mat(col), x, h / 2, z, g, { cast: false }); if (snow) { const s = add(new THREE.ConeGeometry(r * 0.3, h * 0.24, 9, 1), mat('#f6fbff'), x, h * 0.88, z, g, { cast: false }); } return m; };
  [[-210, -330, 120, 150, '#7fa9b8'], [-90, -360, 140, 190, '#86b0bd', true], [40, -340, 110, 140, '#7ba7b4'], [170, -350, 130, 170, '#84aebb'], [290, -330, 110, 130, '#7aa5b2']].forEach(([x, z, r, h, c, s]) => cone(x, z, r, h, c, s));
  const dome = (x, z, r, hy, col) => { const o = k.ball(r, mat(col), x, 0, z, g, 1, hy, 1); o.castShadow = false; return o; };
  const greens = ['#4f9a48', '#5fae52', '#3f8a3e', '#6bb85a', '#488f45'];
  [[-150, -170, 80, 0.8], [-60, -190, 90, 0.95], [40, -180, 70, 0.75], [120, -195, 95, 1.0], [-100, -120, 55, 0.7], [20, -130, 60, 0.9], [105, -115, 52, 0.7], [190, -150, 70, 0.8], [-200, -130, 60, 0.65]].forEach(([x, z, r, hy], i) => {
    dome(x, z, r, hy, greens[i % greens.length]);
    for (let j = 0; j < 4; j++) { const o = k.ball(r * 0.34, mat(greens[(i + j + 2) % greens.length]), x + (R() - 0.5) * r * 1.2, r * hy * (0.35 + R() * 0.35), z + r * 0.45, g, 1, 0.8, 0.6); o.castShadow = false; }
  });
  [[-42, -58, 26, 0.5], [32, -62, 30, 0.55], [-8, -76, 34, 0.5], [75, -70, 28, 0.45], [-80, -66, 30, 0.5]].forEach(([x, z, r, hy], i) => dome(x, z, r, hy, greens[(i + 1) % greens.length]));
  for (const s of [-1, 1]) { dome(s * 24, -6, 12, 0.28, '#5aa64a'); dome(s * 40, -22, 20, 0.42, '#4f9a48'); }
  // ---- mist bands (no ink) ----
  const mist = (x, y, z, rx, ry) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), new THREE.MeshBasicMaterial({ color: '#f1f8f6', transparent: true, opacity: 0.55, depthWrite: false })); o.scale.set(rx, ry, rx * 0.5); o.position.set(x, y, z); o.userData.ndSkip = true; g.add(o); return o; };
  mist(-70, 16, -140, 70, 5); mist(60, 26, -160, 80, 6); mist(10, 34, -250, 120, 8); mist(-120, 40, -220, 90, 6);
  // ---- clouds (puffy white, drift with W.cloudT) ----
  g.userData.clouds = [];
  const cloud = (x, y, z, s, seed) => { const c = new THREE.Group(), r = ctx.rng(seed); for (let i = 0; i < 6; i++) { const b = k.ball(s * (0.55 + r() * 0.45), mat('#ffffff'), (i - 2.5) * s * 0.6, (i % 2) * s * 0.18, (r() - 0.5) * s * 0.4, c, 1, 0.78, 1); b.castShadow = false; } c.position.set(x, y, z); g.add(c); c.userData.x0 = x; g.userData.clouds.push(c); return c; };
  cloud(-60, 46, -120, 14, 3); cloud(40, 58, -150, 18, 5); cloud(110, 40, -110, 12, 7); cloud(-150, 62, -170, 20, 9); cloud(-12, 34, -90, 9, 4); cloud(150, 70, -200, 22, 12);
  // ---- palms + ferns ----
  const palmPos = [[-5.5, -3], [-8, -9], [-12, 1], [-3.6, -14], [6.5, -5], [9, -2.5], [11.5, -10], [5, -16], [-16, -12], [15, -16], [-10, -22], [-1, -26], [8, -26], [-20, -4], [20, -6]];
  palmPos.forEach(([x, z], i) => put(k.palm(7 + (i % 4) * 1.3, i + 2), x, 0, z));
  for (let i = 0; i < 18; i++) put(k.bush(0.9 + R() * 0.8, ['#3f8a3e', '#4e9640', '#5fae52'][i % 3], i), (R() - 0.5) * 36, 0, -3 - R() * 20);
  // ---- honai huts ----
  const thatch = panelTex((c, W, H) => { c.fillStyle = '#c6a049'; c.fillRect(0, 0, W, H); const r = ctx.rng(5); for (let i = 0; i < 380; i++) { c.strokeStyle = ['#8a6a24', '#d9b55a', '#a98030', '#e6c870'][i % 4]; c.lineWidth = 2 + r() * 3; const x = r() * W, y = r() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 12, y + 22 + r() * 26); c.stroke(); } c.fillStyle = 'rgba(70,45,10,.28)'; for (let y = 0; y < H; y += 56) c.fillRect(0, y, W, 5); }, 256, 256);
  thatch.wrapS = thatch.wrapT = THREE.RepeatWrapping; thatch.repeat.set(5, 1.6);
  const thatchM = toon({ map: thatch });
  const honai = (x, z, s = 1, ry = 0) => {
    const h = new THREE.Group();
    k.cyl(1.15, 1.2, 1.55, M.plank, 0, 0, 0, h, 18);
    const roof = add(new THREE.ConeGeometry(1.9, 2.1, 18, 1), thatchM, 0, 1.55 + 1.05, 0, h); roof.castShadow = true;
    add(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8), mat('#6a4a2a'), 0, 3.85, 0, h);
    const door = add(new THREE.CircleGeometry(0.42, 14), mat('#2a1c14'), 0, 0.62, 1.2, h, { cast: false }); door.scale.set(1, 1.5, 1);
    h.scale.setScalar(s); put(h, x, 0, z, ry); return h;
  };
  honai(-3.0, -10, 1.4, 0.3); honai(7.5, -17, 1.2, -0.4); honai(-12, -20, 1.1, 0.9); honai(14, -9, 0.95, 0.2);
  // ---- the lone fuel stall (wood, thatched roof) + jerrycan + bottles ----
  const st = new THREE.Group(); put(st, STALL.x, 0, STALL.z);
  for (const x of [-0.9, 0.9]) for (const z of [-0.3, 0.3]) k.cyl(0.055, 0.065, 2.0, mat('#7a5230'), x, 0, z, st, 8);
  k.slab(2.1, 0.1, 0.8, mat('#9b6b3c'), 0, 0.88, 0, st, 1);                      // counter
  for (const x of [-0.65, 0.65]) k.slab(0.5, 0.88, 0.5, mat('#8a5a2c'), x, 0, 0, st, 1);   // crates under the counter
  const roof = add(new THREE.ConeGeometry(1.75, 0.7, 4, 1), thatchM, 0, 2.35, 0, st); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.62);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), toon({ map: panelTex((c, W, H) => { c.fillStyle = '#f2e3b8'; c.fillRect(0, 0, W, H); c.lineWidth = 12; c.strokeStyle = '#7a3a14'; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#7a1d1d'; c.font = '700 120px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BENSIN', W / 2, H / 2 + 6); }, 512, 144) })); put(sign, 0, 1.78, 0.34, 0, st);
  // jerrycan
  const jerry = new THREE.Group(); put(jerry, -0.25, 0.93, 0.05, 0, st);
  add(new THREE.BoxGeometry(0.46, 0.56, 0.22), mat('#d62f33'), 0, 0.28, 0, jerry);
  add(new THREE.BoxGeometry(0.2, 0.08, 0.2), mat('#d62f33'), -0.1, 0.6, 0, jerry);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10), mat('#26262c'), 0.12, 0.6, 0, jerry);
  const hnd = add(new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI), mat('#a91f24'), -0.1, 0.64, 0, jerry); hnd.rotation.z = 0;
  add(new THREE.PlaneGeometry(0.3, 0.2), mat('#f6c21a'), 0, 0.28, 0.115, jerry, { cast: false });
  for (const x of [0.42, 0.68]) { add(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 10), mat('#f2d26a'), x, 1.03, 0.1, st); add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), mat('#e8262d'), x, 1.21, 0.1, st); }
  // ---- price pole ----
  const flagp = k.flagpole(7, { w: 1.6, hh: 1.1 }); put(flagp.group, 6.6, 0, 1.5); g.userData.flag = flagp;
  return {
    group: g,
    update: (W, lf, f) => {
      const t = W.cloudT ?? f; g.userData.clouds.forEach((c, i) => { c.position.x = c.userData.x0 + t * (0.05 + i * 0.012); });
      const j = W.jerry ?? 1; jerry.visible = j > 0.01; jerry.scale.setScalar(Math.max(0.01, j) * 1.4);
      g.userData.flag.tick(f, 1);
    },
  };
};
