// Prop kit for sets: ctx.k.*  — every builder returns a THREE.Group / Mesh with its ORIGIN AT THE BOTTOM CENTRE unless noted.
// Units are metres; a character card is 2.25 m tall. Ground is y=0 in every set. Meshes are toon-shaded and get ink outlines automatically.
export const makeKit = (ctx) => {
  const { THREE, add, box, tbox, M, mat, toon, P2, panelTex, uvScale } = ctx;
  const G = () => new THREE.Group();
  const k = {};
  const R = (seed) => ctx.rng(seed);
  const M2 = (m) => (typeof m === 'string' ? mat(m) : m);

  /** big flat ground; texture tile size in metres */
  k.ground = (w, d, m = M.grass, { tile = 4, y = 0, parent } = {}) => {
    const g = uvScale(new THREE.PlaneGeometry(w, d), w / tile, d / tile); const o = add(g, M2(m), 0, y, 0, parent || ctx.cur(), { cast: false }); o.rotation.x = -Math.PI / 2; return o;
  };
  /** box sitting on yBase (bottom face), centred at x,z */
  k.slab = (w, h, d, m, x = 0, yBase = 0, z = 0, parent, tile = 2) => add(tbox(w, h, d, tile), M2(m), x, yBase + h / 2, z, parent || ctx.cur());
  k.cyl = (rt, rb, h, m, x = 0, yBase = 0, z = 0, parent, seg = 20) => add(new THREE.CylinderGeometry(rt, rb, h, seg), M2(m), x, yBase + h / 2, z, parent || ctx.cur());
  k.ball = (r, m, x = 0, y = 0, z = 0, parent, sx = 1, sy = 1, sz = 1) => { const o = add(new THREE.SphereGeometry(r, 16, 12), M2(m), x, y, z, parent || ctx.cur()); o.scale.set(sx, sy, sz); return o; };
  k.cone = (r, h, m, x = 0, yBase = 0, z = 0, parent, seg = 4) => add(new THREE.ConeGeometry(r, h, seg), M2(m), x, yBase + h / 2, z, parent || ctx.cur());

  /** classical column (base + fluted shaft + capital) */
  k.column = (h = 7, r = 0.45, m = M.marble) => {
    const g = G(); k.slab(r * 2.8, 0.35, r * 2.8, M.marbleTop, 0, 0, 0, g); k.cyl(r * 0.92, r, h - 0.35 - 0.4, m, 0, 0.35, 0, g, 18); k.slab(r * 3.1, 0.4, r * 3.1, M.marbleTop, 0, h - 0.4, 0, g); return g;
  };
  /** stairs descending toward +z: top tread at z=0, `n` steps, each `rise` high and `run` deep; width w */
  k.stairs = (w, n = 5, rise = 0.28, run = 0.7, m = M.stone) => { const g = G(); for (let i = 0; i < n; i++) k.slab(w, rise * (n - i), run, m, 0, 0, i * run + run / 2, g, 1.5); return g; };

  /** puffy low-poly tree */
  k.tree = (h = 5, { leaf = '#4f9a3e', trunk = '#6a4a32', seed = 1 } = {}) => {
    const g = G(), r = R(seed); k.cyl(h * 0.045, h * 0.06, h * 0.55, mat(trunk), 0, 0, 0, g, 8);
    const lc = [leaf, '#5fae48', '#44893a'];
    for (let i = 0; i < 4; i++) { const a = r() * 6.28, d = i ? h * 0.12 : 0; k.ball(h * (0.26 - i * 0.015), mat(lc[i % 3]), Math.cos(a) * d, h * (0.62 + i * 0.1) + r() * 0.2, Math.sin(a) * d, g, 1, 0.9, 1); }
    return g;
  };
  /** coconut palm */
  k.palm = (h = 8, seed = 1) => {
    const g = G(), r = R(seed); const lean = (r() - 0.5) * 0.5; const segs = 8;
    for (let i = 0; i < segs; i++) { const t = i / segs, o = k.cyl(h * 0.03 * (1 - t * 0.35), h * 0.034 * (1 - t * 0.3), h / segs * 1.12, M.trunk, lean * t * t * h * 0.25, t * h * 0.95, 0, g, 7); o.rotation.z = -lean * t * 0.6; }
    const top = [lean * h * 0.25, h * 0.97, 0];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + r() * 0.4, f = add(new THREE.ConeGeometry(h * 0.045, h * 0.42, 4), mat(i % 2 ? '#3f8f3c' : '#4aa046'), top[0] + Math.cos(a) * h * 0.1, top[1] - h * 0.02, Math.sin(a) * h * 0.1, g); f.scale.set(1, 1, 0.22); f.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15); }
    k.ball(h * 0.03, mat('#6a4a2a'), top[0], top[1] - h * 0.02, 0, g); return g;
  };
  k.bush = (r = 0.8, color = '#4e9640', seed = 1) => { const g = G(), rr = R(seed); for (let i = 0; i < 3; i++) k.ball(r * (0.7 + rr() * 0.3), mat(i ? '#5aa646' : color), (i - 1) * r * 0.7, r * 0.55, (rr() - 0.5) * r * 0.4, g, 1, 0.8, 1); return g; };
  /** facade-textured building box: rows x cols windows; roofType 'flat' | 'gable' | 'hip' */
  k.building = ({ w = 10, h = 12, d = 8, wall = '#e8e2d2', rows = 4, cols = 4, roof = '#b9503a', roofType = 'flat', glass = '#6fa6c8', door = true } = {}) => {
    const g = G(), tf = panelTex((c, W, H) => c.drawImage(P2.facade(rows, cols, wall, glass), 0, 0, W, H), 512, 512);
    const fm = toon({ map: tf }), side = toon({ map: tf });
    const body = add(box(w, h, d), [side, side, M2(wall), M2(wall), fm, fm], 0, h / 2, 0, g);
    if (door) { const dr = add(box(Math.min(2, w * 0.2), 2.4, 0.2), mat('#4a3426'), 0, 1.2, d / 2 + 0.02, g); }
    if (roofType === 'gable') { const rf = add(new THREE.CylinderGeometry(0, 1, 1, 4), M.roof, 0, h + 1.2, 0, g); rf.scale.set(w * 0.72, 2.4, d * 0.72); rf.rotation.y = Math.PI / 4; }
    else if (roofType === 'hip') k.slab(w + 0.6, 0.8, d + 0.6, M2(roof), 0, h, 0, g);
    else k.slab(w + 0.5, 0.5, d + 0.5, M.concrete, 0, h, 0, g);
    return g;
  };
  /** standing signboard: cream board (text) on two posts; faces +z */
  k.signboard = (text, w = 4, h = 1.6, opts = {}) => {
    const g = G(), tex = panelTex((c, W, H) => c.drawImage(P2.signTex(text, 512, Math.round(512 * h / w), opts), 0, 0, W, H), 512, Math.round(512 * h / w));
    const bm = toon({ map: tex }); const post = opts.postH ?? 1.2;
    for (const s of [-1, 1]) k.cyl(0.07, 0.07, post + h, mat('#5a3b22'), s * (w / 2 - 0.3), 0, 0, g, 8);
    add(box(w, h, 0.16), [mat('#5a3b22'), mat('#5a3b22'), mat('#5a3b22'), mat('#5a3b22'), bm, mat('#5a3b22')], 0, post + h / 2, 0, g);
    return g;
  };
  /** flag on a tall pole (red over white, Indonesian). returns {group, tick(f)} */
  k.flagpole = (h = 14, { w = 3, hh = 2, colors = ['#e8262d', '#ffffff'] } = {}) => {
    const g = G(); k.cyl(0.07, 0.1, h, mat('#d9d3c4'), 0, 0, 0, g, 8); k.ball(0.14, mat('#e8b83a'), 0, h + 0.05, 0, g);
    const tex = panelTex((c, W, H) => { c.fillStyle = colors[0]; c.fillRect(0, 0, W, H / 2); c.fillStyle = colors[1]; c.fillRect(0, H / 2, W, H / 2); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 6; c.strokeRect(0, 0, W, H); }, 256, 170);
    const geo = new THREE.PlaneGeometry(w, hh, 14, 4); const cloth = add(geo, new THREE.MeshToonMaterial({ gradientMap: ctx.grad, map: tex, side: THREE.DoubleSide }), w / 2 + 0.06, h - hh / 2 - 0.15, 0, g); cloth.castShadow = true;
    const base = geo.attributes.position.array.slice();
    const tick = (f, wind = 1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + w / 2; p.setZ(i, Math.sin(f * 0.22 + x * 2.2) * 0.12 * x / w * wind * 2 + Math.sin(f * 0.13 + x) * 0.04); p.setY(i, base[i * 3 + 1] + Math.sin(f * 0.22 + x * 2.2 + 1) * 0.04 * x * wind); } p.needsUpdate = true; geo.computeVertexNormals(); };
    return { group: g, cloth, tick };
  };
  /** road along z: length, width, lane count; dashed centre line; curbs */
  k.road = (len = 100, width = 9, { lanes = 2, curb = true, line = '#f4f0e0', m = M.asphalt } = {}) => {
    const g = G(); const r = k.ground(width, len, m, { tile: 6 }); r.position.y = 0.02; g.add(r);
    const lt = panelTex((c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = line; for (let i = 0; i < 10; i++) c.fillRect(W / 2 - 6, i * H / 10 + H * 0.02, 12, H * 0.05); }, 64, 512);
    const stripe = add(new THREE.PlaneGeometry(0.22, len), new THREE.MeshBasicMaterial({ map: lt, transparent: true }), 0, 0.03, 0, g, { cast: false }); stripe.rotation.x = -Math.PI / 2; uvScale(stripe.geometry, 1, len / 12); stripe.material.map.wrapT = THREE.RepeatWrapping; stripe.scale.x = 8; stripe.userData.ndSkip = true;
    if (curb) for (const s of [-1, 1]) k.slab(0.4, 0.22, len, M.concrete, s * (width / 2 + 0.2), 0, 0, g, 2);
    return g;
  };
  k.lamp = (h = 5, col = '#fff2c0') => { const g = G(); k.cyl(0.07, 0.1, h, mat('#3b3b44'), 0, 0, 0, g, 8); k.slab(0.9, 0.08, 0.2, mat('#3b3b44'), 0.4, h - 0.05, 0, g); k.ball(0.22, new THREE.MeshBasicMaterial({ color: col }), 0.8, h - 0.2, 0, g); return g; };
  k.fence = (len = 10, h = 1, m = '#f2eee2') => { const g = G(); const n = Math.max(2, Math.round(len / 1.2)); for (let i = 0; i <= n; i++) k.slab(0.14, h, 0.14, M2(m), -len / 2 + i * len / n, 0, 0, g); for (const y of [h * 0.35, h * 0.8]) k.slab(len, 0.08, 0.08, M2(m), 0, y, 0, g); return g; };
  /** ring of rolling green hills / far mountains for the horizon. */
  k.hills = (n = 14, radius = 260, { color = '#7aa64c', far = '#86ad60', hmax = 40, seed = 3, arc = [0, Math.PI * 2] } = {}) => {
    const g = G(), r = R(seed);
    for (let i = 0; i < n; i++) { const a = arc[0] + (arc[1] - arc[0]) * (i + r() * 0.6) / n, d = radius * (0.9 + r() * 0.5), hh = hmax * (0.35 + r() * 0.65), rr = hh * (1.6 + r());
      const o = k.ball(rr, mat(r() > 0.4 ? color : far), Math.cos(a) * d, 0, Math.sin(a) * d, g, 1, hh / rr, 1); o.castShadow = false; }
    return g;
  };
  /** skyline of simple towers for a city backdrop on one side (along x, at z) */
  k.skyline = (n = 18, spread = 120, z = -90, seed = 2, { h0 = 14, h1 = 60 } = {}) => {
    const g = G(), r = R(seed);
    for (let i = 0; i < n; i++) { const w = 6 + r() * 8, h = h0 + r() * (h1 - h0), x = -spread / 2 + (i + r() * 0.5) * spread / n; const b = k.building({ w, h, d: w, wall: ['#d9dfe8', '#cfd8e2', '#e6e0d4', '#c8d4e4'][i % 4], rows: Math.round(h / 3), cols: Math.round(w / 2.2), roofType: 'flat', door: false }); b.position.set(x, 0, z - r() * 20); g.add(b); }
    return g;
  };
  /** a plain panel mesh from a draw function (static): draw(g,w,h) */
  k.panel = (w, h, draw, px = 512, { lit = false, double = true } = {}) => {
    const tex = panelTex(draw, px, Math.round(px * h / w)); const m = lit ? toon({ map: tex }) : new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: double ? THREE.DoubleSide : THREE.FrontSide });
    return add(new THREE.PlaneGeometry(w, h), m, 0, h / 2, 0, undefined, { cast: false });
  };
  return k;
};
