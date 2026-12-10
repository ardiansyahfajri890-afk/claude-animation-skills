// Cartoon bicycle built from toon meshes (frame tubes in one colour, black tyres/saddle, silver spokes). Origin = ground contact below the bottom bracket,
// the bike rides along +x. Returns { group, wheels:[front, rear], bell } so a set can spin the wheels (rotation.z) and tumble the whole group.
export const BIKE_COLORS = ['#e8262d', '#2f6fd1', '#f2b632', '#2e9b5a', '#e8741f', '#c2509a', '#27b1c9', '#7a4fc2'];

export function makeBike(ctx, color = '#e8262d', sc = 1) {
  const { THREE, mat } = ctx;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Yax = V(0, 1, 0);
  const tube = (a, b, r = 0.03) => {
    const A = V(...a), B = V(...b), d = B.clone().sub(A), len = d.length();
    const m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(Yax, d.normalize()), V(1, 1, 1));
    return [new THREE.CylinderGeometry(r, r, len, 7, 1), m];
  };
  const place = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => [geo, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz))];
  const merge = (parts) => {
    const gl = parts.map(([g, m]) => { const c = g.clone().applyMatrix4(m); return c.index ? c.toNonIndexed() : c; });
    const total = gl.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
    let o = 0; for (const g of gl) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return out;
  };
  const mesh = (parts, m, parent) => { const o = new THREE.Mesh(merge(parts), m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  const g = new THREE.Group(), R = 0.34, AX = R + 0.045;
  const RA = [-0.58, AX, 0], FA = [0.58, AX, 0], BB = [0, 0.33, 0], STt = [-0.2, 0.93, 0], HTt = [0.42, 0.98, 0], HTb = [0.48, 0.8, 0];
  // frame (colour)
  const fr = [tube(STt, HTt, 0.032), tube(BB, HTb, 0.036), tube(BB, STt, 0.032), tube(HTb, HTt, 0.044)];
  for (const z of [-0.07, 0.07]) {
    fr.push(tube(BB, [RA[0], RA[1], z], 0.022), tube([STt[0], STt[1], z * 0.5], [RA[0], RA[1], z], 0.022), tube([HTb[0], HTb[1], z * 0.3], [FA[0], FA[1], z], 0.026));
  }
  fr.push(place(new THREE.SphereGeometry(0.05, 8, 6), 0, 0.33, 0)); // bottom bracket shell
  mesh(fr, mat(color), g);
  // dark parts: saddle, post, bars, grips, tyres' hub covers
  const dk = [tube(STt, [-0.215, 1.03, 0], 0.022), place(new THREE.SphereGeometry(1, 10, 8), -0.23, 1.06, 0, 0, 0, 0.03, 0.15, 0.04, 0.075),
    tube(HTt, [0.4, 1.08, 0], 0.026), tube([0.4, 1.08, -0.3], [0.4, 1.08, 0.3], 0.02), tube([0.4, 1.08, -0.3], [0.31, 1.05, -0.3], 0.02), tube([0.4, 1.08, 0.3], [0.31, 1.05, 0.3], 0.02)];
  for (const z of [-0.07, 0.07]) dk.push(place(new THREE.BoxGeometry(0.12, 0.03, 0.05), 0.02, 0.2, z * 2.1 + Math.sign(z) * 0.05));
  mesh(dk, mat('#2a2830'), g);
  // silver parts: bell, chainring, pedals axle
  const sv = [place(new THREE.SphereGeometry(0.045, 10, 8), 0.4, 1.13, 0.1, 0, 0, 0, 1, 0.8, 1), place(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 14), 0, 0.33, -0.065, Math.PI / 2, 0, 0), tube([0, 0.33, -0.17], [0, 0.33, 0.17], 0.012)];
  mesh(sv, mat('#c9ced6'), g);
  // wheels
  const wheels = [];
  for (const [i, ax] of [[0, FA], [1, RA]]) {
    const w = new THREE.Group(); w.position.set(ax[0], ax[1], 0); g.add(w);
    mesh([[new THREE.TorusGeometry(R, 0.045, 7, 22), new THREE.Matrix4()]], mat('#26262c'), w);
    const sp = []; for (let k = 0; k < 6; k++) sp.push(place(new THREE.BoxGeometry(2 * R - 0.02, 0.014, 0.014), 0, 0, 0, 0, 0, k * Math.PI / 6));
    sp.push(place(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), 0, 0, 0, Math.PI / 2, 0, 0));
    sp.push(place(new THREE.BoxGeometry(0.07, 0.06, 0.02), R - 0.05, 0, 0.0)); // a reflector patch so the spin reads
    mesh(sp, mat(i ? '#dfe4ec' : '#f4f1e8'), w); wheels.push(w);
  }
  g.scale.setScalar(sc);
  return { group: g, wheels };
}
