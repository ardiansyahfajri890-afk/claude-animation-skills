// B2 set "yard": a sunny ceremony yard in front of a white palace (used for the ribbon cutting B10 and the bicycle giveaway B17-B19).
// Ground y=0, performers around x=0,z=0, camera on +z looking toward -z, palace at z=-30.
// world state W: { rib: { t (frames since the snip, <0 = still tied), show (0..1 stretch-in), wave (frame) }, bikes: [ {x,y,z,rx,ry,rz,s,spin} | null ... 12 ], flagWind }
import { makeBike, BIKE_COLORS } from '../kit/b2_bike.js';

export const build = (ctx) => {
  const { THREE, k, M, mat, add, tbox, toon, panelTex } = ctx; const g = new THREE.Group();
  const put = (o, x, y, z, ry = 0, parent = g) => { o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  g.add(k.ground(500, 500, M.grass, { tile: 5 }));
  const plaza = k.ground(30, 26, M.tiles, { tile: 3, y: 0.03 }); plaza.position.set(0, 0.03, -4); g.add(plaza);
  const carpet = k.ground(2.8, 26, mat('#c4372f'), { y: 0.05 }); carpet.position.set(0, 0.05, -4); g.add(carpet);
  for (const s of [-1, 1]) { const e = k.ground(0.16, 26, mat('#e8b83a'), { y: 0.055 }); e.position.set(s * 1.48, 0.055, -4); g.add(e); }
  // ---- palace backdrop ----
  const body = k.building({ w: 40, h: 10, d: 12, wall: '#f1ede2', rows: 2, cols: 11, roofType: 'hip', roof: '#8f9aa6', door: false }); put(body, 0, 0, -38);
  const baseS = k.slab(30, 0.9, 6, M.marbleTop, 0, 0, -30.4, g, 3);
  for (let i = 0; i < 8; i++) { const c = k.column(8.6, 0.5); put(c, -10.5 + i * 3, 0.9, -28.4); }
  k.slab(30, 1.2, 5.6, M.marbleTop, 0, 9.5, -30.4, g, 3);
  const tri = new THREE.Shape(); tri.moveTo(-15, 0); tri.lineTo(15, 0); tri.lineTo(0, 4); tri.lineTo(-15, 0);
  put(add(new THREE.ExtrudeGeometry(tri, { depth: 5, bevelEnabled: false }), M.marbleTop, 0, 0, 0, g), 0, 10.7, -33);
  add(new THREE.CircleGeometry(1.1, 20), mat('#d9a43a'), 0, 12.2, -27.9, g, { cast: false });
  k.slab(5.4, 6, 0.3, mat('#2a2230'), 0, 0.9, -32.7, g);
  const st = k.stairs(16, 5, 0.18, 0.6, M.marbleTop); put(st, 0, 0, -27.5);
  // ---- trees / palms / hedges ----
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) put(k.palm(7.5 + (i % 3), i + (s > 0 ? 9 : 0)), s * (11 + (i % 2) * 3.5), 0, -4 - i * 5.5);
  for (let i = 0; i < 9; i++) put(k.tree(6 + (i % 4), { seed: i + 3 }), -64 + i * 16, 0, -52 - (i % 3) * 10);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(k.bush(1.3, '#4e9640', i + s * 5), s * (7 + i * 1.8), 0, -9 + i * 0.8);
  // flags
  g.userData.flags = [];
  for (const x of [-9, 9]) { const f = k.flagpole(11, { w: 2.8, hh: 1.9 }); put(f.group, x, 0, -15); g.userData.flags.push(f); }
  // ---- bunting strings (vertex-coloured triangles) ----
  const bunting = (x0, x1, y, z, sag, n, phase = 0) => {
    const cols = ['#e8262d', '#f6f1e6', '#f2b632', '#2f6fd1', '#f6f1e6', '#2e9b5a'].map((c) => new THREE.Color(c));
    const pos = [], col = [], cat = (t) => [x0 + (x1 - x0) * t, y - sag * (1 - (2 * t - 1) ** 2)];
    for (let i = 0; i < n; i++) { const a = cat(i / n), b = cat((i + 0.86) / n), m = cat((i + 0.43) / n); pos.push(a[0], a[1], z, b[0], b[1], z, m[0], m[1] - 0.62, z + 0.03); const c = cols[(i + phase) % cols.length]; for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, toon({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = false; g.add(m);
    const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const p = cat(i / 12); return new THREE.Vector3(p[0], p[1], z); })), 24, 0.014, 4, false), mat('#3a2a22')); cord.castShadow = false; g.add(cord);
  };
  bunting(-11, 11, 5.0, -7.5, 0.9, 22, 0); bunting(-9, 9, 4.0, -3.5, 0.7, 18, 2);
  // ---- peresmian banner (static texture) ----
  const bt = panelTex((c, W, H) => { c.fillStyle = '#c4372f'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8b83a'; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16); c.fillStyle = '#fff4cf'; c.font = '700 168px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PERESMIAN', W / 2, H / 2 + 6); }, 1024, 256);
  const banG = new THREE.Group(); g.add(banG);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), toon({ map: bt })); banner.position.set(0, 3.55, -5.2); banG.add(banner);
  for (const s of [-1, 1]) { const po = k.cyl(0.07, 0.09, 4.4, mat('#d9d3c4'), s * 1.95, 0, -5.25, banG, 8); }
  // ---- ribbon stanchions + ribbon ----
  const RIB = { z: -0.28, y0: 1.12, w: 0.17, xl: -1.3, xr: 1.3, cut: 0.62, N: 30 };
  const stanG = new THREE.Group(); g.add(stanG);
  for (const x of [RIB.xl, RIB.xr]) { k.cyl(0.26, 0.3, 0.1, mat('#e8b83a'), x, 0, RIB.z, stanG, 18); k.cyl(0.035, 0.045, 1.2, mat('#e8b83a'), x, 0.1, RIB.z, stanG, 10); k.ball(0.075, mat('#f6d26a'), x, 1.34, RIB.z, stanG); }
  const ribMat = new THREE.MeshToonMaterial({ gradientMap: ctx.grad, color: '#d62f33', side: THREE.DoubleSide });
  const mkRibbon = () => { const geo = new THREE.BufferGeometry(), n = RIB.N; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 2 * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n + 1) * 2 * 3), 3));
    const idx = []; for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
    const m = new THREE.Mesh(geo, ribMat); m.castShadow = true; m.frustumCulled = false; g.add(m); return m; };
  const ribL = mkRibbon(), ribR = mkRibbon();
  const fillRibbon = (mesh, sgn, Lh, T, show, wave, cutX, yb) => {
    // u = distance from the cut point toward the post (0..Lh); sgn = -1 left half, +1 right half. T = seconds since the snip (<0 tied)
    const p = mesh.geometry.attributes.position, n = RIB.N, cut = T >= 0;
    const retract = cut ? Math.min(1, T / 0.42) : 0, u0 = Math.max(Lh * (1 - (1 - retract) ** 3) * 1.02, Lh * (1 - Math.min(1, show)));      // free end zips toward its post; show = ribbon grows from the posts
    const lenShow = Lh;
    for (let i = 0; i <= n; i++) {
      const u = u0 + (lenShow - u0) * i / n; const f = Lh > 0 ? u / Lh : 0;
      let y = yb - 0.1 * (1 - f * f) * (cut ? Math.exp(-T * 4) : 1), z = RIB.z, tw = 0.25 * Math.sin(wave * 0.2 + u * 2.4);
      if (cut) { const a = Math.exp(-T * 2.6); y += Math.sin(u * 5 - T * 22) * 0.1 * a * (1 - f * 0.4) - 0.5 * (1 - Math.exp(-T * 3)) * (1 - f) ** 2 * (u0 < Lh ? 1 : 0); z += Math.sin(u * 4 - T * 18) * 0.12 * a; tw += 1.2 * a * Math.sin(u * 7 - T * 25); }
      else { y += Math.sin(wave * 0.12 + u * 3.2) * 0.012; }
      const x = cutX + sgn * u, hw = RIB.w / 2;
      // tangent for the in-plane normal
      const du = 0.02, f2 = Math.min(1, (u + du) / Lh); let y2 = yb - 0.1 * (1 - f2 * f2) * (cut ? Math.exp(-T * 4) : 1); if (cut) y2 += Math.sin((u + du) * 5 - T * 22) * 0.1 * Math.exp(-T * 2.6) * (1 - f2 * 0.4) - 0.5 * (1 - Math.exp(-T * 3)) * (1 - f2) ** 2 * (u0 < Lh ? 1 : 0); else y2 += Math.sin(wave * 0.12 + (u + du) * 3.2) * 0.012;
      let tx = sgn * du, ty = y2 - (y - 0); const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; const nx = -ty, ny = tx;
      const wx = nx * Math.cos(tw) * hw, wy = ny * Math.cos(tw) * hw, wz = Math.sin(tw) * hw;
      p.setXYZ(i * 2, x + wx, y + wy, z + wz); p.setXYZ(i * 2 + 1, x - wx, y - wy, z - wz);
    }
    p.needsUpdate = true; mesh.geometry.computeVertexNormals(); mesh.visible = lenShow - u0 > 0.02;
  };
  // ---- bikes pool ----
  const pool = []; for (let i = 0; i < 12; i++) { const b = makeBike(ctx, BIKE_COLORS[i % BIKE_COLORS.length], 1); const h = new THREE.Group(); b.group.position.set(0, -0.5, 0); h.add(b.group); h.visible = false; g.add(h); pool.push({ h, b }); }
  const lamp = (x, z) => put(k.lamp(4.4), x, 0, z, x > 0 ? Math.PI : 0); lamp(-8, -2); lamp(8, -2);
  return {
    group: g,
    update: (W, lf, f) => {
      for (const fl of g.userData.flags) fl.tick(f, W.flagWind ?? 1);
      banG.visible = !W.noBanner; stanG.visible = !W.noRibbon;
      const R = W.rib; ribL.visible = ribR.visible = !!R && !W.noRibbon;
      if (R && !W.noRibbon) { const cx = R.cx ?? RIB.cut, yb = R.y0 ?? RIB.y0, T = R.t < 0 ? -1 : R.t / 30; fillRibbon(ribL, -1, cx - RIB.xl, T, R.show ?? 1, R.wave ?? f, cx, yb); fillRibbon(ribR, 1, RIB.xr - cx, T, R.show ?? 1, R.wave ?? f, cx, yb); }
      pool.forEach((e, i) => {
        const b = (W.bikes || [])[i]; e.h.visible = !!b; if (!b) return;
        e.h.position.set(b.x, b.y, b.z); e.h.rotation.set(b.rx || 0, b.ry || 0, b.rz || 0); e.h.scale.setScalar(b.s ?? 1);
        e.b.wheels.forEach((w) => { w.rotation.z = -(b.spin || 0); });
      });
    },
  };
};
export const RIBBON = { z: -0.28, y0: 1.12, w: 0.17, xl: -1.3, xr: 1.3, cut: 0.62 };
