import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
// Seven small sets share the origin; worldAt(f).sets says which are visible. Camera sits at +z looking toward -z.
const DECK = 0; // ground height the cards stand on
const world = new THREE.Group(); scene.add(world);
const SETS = {}, OBJ = {}, FLAGS = [], UNLIT = [];
const mkSet = (name) => { const g = new THREE.Group(); g.visible = false; world.add(g); SETS[name] = g; return g; };
const G = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const reg = (name, o) => (OBJ[name] = o); // animated from worldAt(f).obj[name]
const cyl = (rt, rb, h, seg = 10) => new THREE.CylinderGeometry(rt, rb, h, seg);
const sph = (r, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b);
const _cm = {}; const colM = (hex) => _cm[hex] || (_cm[hex] = toon({ color: hex }));
const unlit = (opts) => { const m = new THREE.MeshBasicMaterial(opts); UNLIT.push(m); return m; };
const _fm = {}; const flatM = (hex) => _fm[hex] || (_fm[hex] = new THREE.MeshBasicMaterial({ color: hex }));
const floorT = (parent, mat, w, d, x, z, y = 0, tile = 4) => { const m = add(uvScale(new THREE.PlaneGeometry(w, d), w / tile, d / tile), mat, x, y, z, parent, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
Object.assign(M, {
  grassT: texM(P.grass(6)), grassD: texM(P.grass(16), 1, 1, '#7d9a78'), forestFloor: texM(P.grass(26), 1, 1, '#6f8a5a'), dirtT: texM(P.dirt(7)), dirtD: texM(P.dirt(17), 1, 1, '#c9b79c'),
  gedek: texM(P.gedek(21)), gedekB: texM(P.gedek(22), 1, 1, '#d9e2c4'), plankWall: texM(P.planks(5)), plankWallB: texM(P.planks(6), 1, 1, '#c9d4dc'),
  bark: texM(P.bark(22)), barkD: texM(P.bark(32, [22, 30, 22])), endgrain: texM(P.endgrain(23)), tin: texM(P.tin(24, 0.1)), tinRust: texM(P.tin(25, 1)),
  concrete: texM(P.concrete(26)), asphalt: texM(P.asphalt(27)), woodFine: texM(P.woodFine(28)), woodDark: texM(P.woodFine(29, 24, 36, 46)), woodMid: texM(P.woodFine(30, 28, 50, 50)),
  woodBad: texM(P.woodBad(31)), wallW: texM(P.wall(32, '#f3efe4')), wallY: texM(P.wall(33, '#efdcae')), wallG: texM(P.wall(34, '#cfe2d2')), wallP: texM(P.wall(35, '#ecc9b4')),
  curtain: texM(P.curtain(36)), carpet: toon({ color: '#b3262c' }), bamboo: toon({ color: '#bdb858' }), bambooG: toon({ color: '#93a14a' }),
  leaf: toon({ color: '#4f8f3c' }), leafD: toon({ color: '#3d7434' }), leafL: toon({ color: '#7db64c' }), palmLeaf: toon({ color: '#4a9040' }), palmTrunk: toon({ color: '#8a7358' }),
  coconut: toon({ color: '#5a4a2c' }), forest: toon({ color: '#2f6638' }), forestD: toon({ color: '#25522f' }), rock: toon({ color: '#8d8a86' }), white: toon({ color: '#f1efe8' }),
});
const flagTex = P.tex(P.flagRW());

// ---- small builders ----
const board = (parent, lines, w, h, x, y, z, o = {}) => { // wooden slab + unlit text face looking toward +z
  const g = G(parent, x, y, z, o.ry || 0), ch = o.ch || 256;
  add(box(w + 0.08, h + 0.08, 0.06), o.back || M.woodDark, 0, 0, -0.035, g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), unlit({ map: P.tex(P.sign(lines, { w: Math.round(ch * w / h), h: ch, bg: o.bg, fg: o.fg, border: o.border, bw: o.bw, weight: o.weight, pad: o.pad, radius: o.radius })) })); m.position.z = 0.004; g.add(m);
  return g;
};
const signpost = (parent, lines, x, z, o = {}) => { // post with a board on top
  const { H = 2.6, w = 1.2, h = 0.5 } = o, g = G(parent, x, 0, z, o.ry || 0);
  add(box(0.1, H, 0.1), M.woodDark, 0, H / 2, -0.09, g);
  board(g, lines, w, h, 0, H - h / 2 - 0.05, 0, { ...o, ry: 0 });
  return g;
};
const mkFlag = (parent, w, h, x, y, z, amp = 0.07) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 4), unlit({ map: flagTex, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.castShadow = true; parent.add(m); m.userData.cloth = m.geometry.attributes.position.array.slice(); m.userData.w = w; m.userData.amp = amp; FLAGS.push(m); return m;
};
const treeRound = (parent, x, z, h = 4.5, r = 2.2, leaf = M.leaf) => {
  const g = G(parent, x, 0, z), rr = P.rng(Math.abs(Math.round(x * 31 + z * 17)) + 7);
  add(cyl(0.14 + r * 0.04, 0.22 + r * 0.05, h, 8), M.trunk, 0, h / 2, 0, g);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + rr() * 0.8, d = i ? r * 0.55 : 0; const s = add(sph(r * (i ? 0.72 : 1), 12, 9), i % 2 ? leaf : M.leafD, Math.cos(a) * d, h + r * 0.4 + (i ? (rr() - 0.5) * r * 0.5 : 0.2), Math.sin(a) * d, g); s.scale.y = 0.82; }
  return g;
};
const palm = (parent, x, z, h = 6, lean = 0.12) => {
  const g = G(parent, x, 0, z, (Math.abs(x * 7 + z * 3)) % 6.28);
  const t = add(cyl(0.11, 0.17, h, 8), M.palmTrunk, Math.sin(lean) * h / 2, Math.cos(lean) * h / 2, 0, g); t.rotation.z = -lean;
  const top = G(g, Math.sin(lean) * h, Math.cos(lean) * h, 0);
  for (let i = 0; i < 8; i++) { const fr = G(top, 0, 0, 0, i * Math.PI / 4 + 0.2); const l = add(sph(1, 8, 5), i % 2 ? M.palmLeaf : M.leafD, 1.25, -0.25, 0, fr); l.scale.set(1.35, 0.06, 0.32); l.rotation.z = -0.42; }
  for (let i = 0; i < 3; i++) add(sph(0.13, 8, 6), M.coconut, Math.cos(i * 2.1) * 0.16, -0.18, Math.sin(i * 2.1) * 0.16, top);
  return g;
};
const banana = (parent, x, z, s = 1) => {
  const g = G(parent, x, 0, z, x + z); g.scale.setScalar(s);
  add(cyl(0.09, 0.13, 1.5, 8), colM('#9aa85a'), 0, 0.75, 0, g);
  for (let i = 0; i < 6; i++) { const fr = G(g, 0, 1.45, 0, i * 1.05); const l = add(sph(1, 8, 5), i % 2 ? M.leafL : M.palmLeaf, 0.55, 0.5, 0, fr); l.scale.set(0.8, 0.05, 0.26); l.rotation.z = 0.75 - (i % 3) * 0.25; }
  return g;
};
const bush = (parent, x, z, r = 0.8, mat = M.bush) => { const b = add(sph(r, 10, 8), mat, x, r * 0.35, z, parent); b.scale.y = 0.7; return b; };
const gableGeo = (w, rise, t = 1.6) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, rise); s.closePath(); return uvScale(new THREE.ShapeGeometry(s), 1 / t, 1 / t); };
const roofOn = (g, w, d, h, rise, mat, over = 0.4, cast = true) => { // gable roof, ridge along z
  const run = w / 2 + over, k = rise / (w / 2), sl = run * Math.hypot(1, k), ang = Math.atan(k), out = [];
  for (const s of [-1, 1]) { const rf = add(tbox(sl, 0.09, d + 2 * over, 1.4), mat, s * run / 2, h + rise - k * run / 2 + 0.05, 0, g, { cast }); rf.rotation.z = -s * ang; out.push(rf); }
  return out;
};
const house = (parent, x, z, o = {}) => {
  const { w = 4.4, d = 3.6, h = 2.4, rise = 1.3, wall = M.gedek, roofM = M.roof, ry = 0, door = 0, win = 1, y = 0 } = o, g = G(parent, x, y, z, ry);
  add(tbox(w, h, d, 1.6), wall, 0, h / 2, 0, g);
  for (const s of [-1, 1]) { const m = add(gableGeo(w, rise), wall, 0, h, s * (d / 2 - 0.001), g, { cast: false }); if (s < 0) m.rotation.y = Math.PI; }
  roofOn(g, w, d, h, rise, roofM);
  add(box(0.85, 1.75, 0.08), M.door, door * w * 0.25, 0.875, d / 2 + 0.02, g, { cast: false });
  if (win) for (const s of door ? [-Math.sign(door)] : [-1, 1]) { add(box(0.8, 0.7, 0.06), M.window, s * w * 0.3, h * 0.6, d / 2 + 0.02, g, { cast: false }); add(box(0.92, 0.07, 0.1), M.wood, s * w * 0.3, h * 0.6 - 0.4, d / 2 + 0.04, g, { cast: false }); }
  return g;
};
const longRoof = (parent, len, depth, h, rise, mat, over = 0.5, cast = true) => roofOn(G(parent, 0, 0, 0, Math.PI / 2), depth, len, h, rise, mat, over, cast); // ridge along x
const chair = (parent, x, z, ry = 0, mat = M.woodFine, s = 1, y = 0) => { // faces +z
  const g = G(parent, x, y, z, ry); g.scale.setScalar(s);
  add(box(0.46, 0.05, 0.44), mat, 0, 0.46, 0, g);
  for (const sx of [-1, 1]) { add(box(0.05, 0.46, 0.05), mat, sx * 0.2, 0.23, 0.19, g); add(box(0.05, 0.96, 0.05), mat, sx * 0.2, 0.48, -0.19, g); }
  add(box(0.44, 0.1, 0.04), mat, 0, 0.9, -0.19, g); add(box(0.44, 0.06, 0.03), mat, 0, 0.68, -0.19, g);
  return g;
};
const table = (parent, x, z, ry = 0, mat = M.woodMid, w = 1.2, d = 0.7) => {
  const g = G(parent, x, 0, z, ry); add(box(w, 0.06, d), mat, 0, 0.74, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.07, 0.71, 0.07), mat, sx * (w / 2 - 0.08), 0.355, sz * (d / 2 - 0.08), g);
  return g;
};
const cabinet = (parent, x, z, ry = 0, mat = M.woodMid, hh = 1.6) => {
  const g = G(parent, x, 0, z, ry); add(tbox(0.95, hh, 0.45, 1.2), mat, 0, hh / 2 + 0.08, 0, g); add(box(1.02, 0.06, 0.5), M.woodDark, 0, hh + 0.11, 0, g);
  add(box(0.02, hh - 0.2, 0.02), M.woodDark, 0, hh / 2 + 0.08, 0.23, g, { cast: false });
  for (const sx of [-1, 1]) { add(sph(0.03, 6, 5), colM('#e2be55'), sx * 0.07, hh / 2 + 0.1, 0.24, g, { cast: false }); add(box(0.06, 0.08, 0.06), M.woodDark, sx * 0.4, 0.04, 0.16, g); }
  return g;
};
const workbench = (parent, x, z, ry = 0, w = 2.3) => {
  const g = G(parent, x, 0, z, ry); add(tbox(w, 0.09, 0.8, 1.2), M.woodFine, 0, 0.775, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.09, 0.73, 0.09), M.woodDark, sx * (w / 2 - 0.12), 0.365, sz * 0.31, g);
  add(box(w - 0.3, 0.05, 0.6), M.woodDark, 0, 0.22, 0, g);
  return g;
};
const sawhorse = (parent, x, z, ry = 0) => {
  const g = G(parent, x, 0, z, ry); add(box(1.3, 0.09, 0.12), M.woodDark, 0, 0.7, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = add(box(0.07, 0.76, 0.07), M.woodDark, sx * 0.5, 0.35, sz * 0.16, g); l.rotation.x = -sz * 0.38; }
  return g;
};
const plankStack = (parent, x, z, n = 6, w = 2.4, d = 0.9, ry = 0) => {
  const g = G(parent, x, 0, z, ry), r = P.rng(Math.abs(Math.round(x * 13 + z * 7)) + 99);
  for (let i = 0; i < n; i++) add(tbox(w * (0.92 + r() * 0.08), 0.085, d, 1.2), i % 3 === 1 ? M.woodMid : M.woodFine, (r() - 0.5) * 0.12, 0.05 + i * 0.1, (r() - 0.5) * 0.06, g);
  return g;
};
const logGeo = (r, len) => { const g = cyl(r, r, len, 12); g.rotateZ(Math.PI / 2); return g; }; // axis along x
const logPile = (parent, x, z, n = 4, r = 0.22, len = 2.2, ry = 0, y = 0) => {
  const g = G(parent, x, y, z, ry), mats = [M.bark, M.endgrain, M.endgrain], rr = P.rng(n * 7 + 3);
  for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) add(logGeo(r, len * (0.9 + rr() * 0.1)), mats, (rr() - 0.5) * 0.1, r + row * r * 1.74, (i - (n - row - 1) / 2) * r * 2.02, g);
  return g;
};
const bambooRack = (parent, x, z, n = 9, ry = 0) => {
  const g = G(parent, x, 0, z, ry), r = P.rng(n + 17);
  for (const sx of [-1, 1]) add(cyl(0.06, 0.06, 2.3, 8), M.woodDark, sx * 1.3, 1.15, 0, g);
  add(box(2.8, 0.08, 0.08), M.woodDark, 0, 2.2, 0, g);
  for (let i = 0; i < n; i++) { const L = 3.2 + r() * 0.9, a = 0.32, b = add(cyl(0.045, 0.055, L, 7), i % 3 ? M.bamboo : M.bambooG, -1.15 + i * (2.3 / (n - 1)), L / 2 * Math.cos(a), 0.75 - L / 2 * Math.sin(a), g); b.rotation.x = -a; }
  return g;
};
const plankUp = (parent, x, z, mat, w = 0.34, h = 1.75, lean = 0.16) => { // a plank standing on end, leaning back (pivot at the foot)
  const g = G(parent, x, 0, z); const m = add(tbox(w, h, 0.05, 1.1), mat, 0, h / 2, 0, g); g.rotation.x = -lean; g.userData.plank = m; return g;
};
const rail = (parent, x, z, w = 2.6, h = 1.45) => { const g = G(parent, x, 0, z); for (const sx of [-1, 1]) add(box(0.09, h, 0.09), M.woodDark, sx * w / 2, h / 2, 0, g); add(box(w + 0.2, 0.09, 0.09), M.woodDark, 0, h, 0, g); return g; };
const lampPost = (parent, x, z, h = 2.9) => { const g = G(parent, x, 0, z); add(box(0.1, h, 0.1), M.woodDark, 0, h / 2, 0, g); add(box(0.7, 0.07, 0.07), M.woodDark, 0.3, h - 0.1, 0, g); const c = add(new THREE.ConeGeometry(0.22, 0.16, 12, 1, true), colM('#3f4a52'), 0.6, h - 0.2, 0, g); c.material.side = THREE.DoubleSide; add(sph(0.09, 10, 8), flatM('#ffe9a8'), 0.6, h - 0.3, 0, g, { cast: false }); return g; };
const hipGeo = (hh) => { const g = new THREE.ConeGeometry(1, hh, 4); g.rotateY(Math.PI / 4); return g; };
const windowBox = (parent, x, y, z, w = 1.0, h = 1.2, frame = M.white) => { add(box(w + 0.16, h + 0.16, 0.05), frame, x, y, z, parent, { cast: false }); add(box(w, h, 0.06), M.window, x, y, z + 0.01, parent, { cast: false }); add(box(0.05, h, 0.07), frame, x, y, z + 0.015, parent, { cast: false }); };

// ---- Part 4 builders ----
const frustum4 = (sTop, sBot, h) => { const g = new THREE.CylinderGeometry(sTop / Math.SQRT2, sBot / Math.SQRT2, h, 4).toNonIndexed(); g.rotateY(Math.PI / 4); g.computeVertexNormals(); return g; }; // square frustum, flat faces
const winM = (base, win, lit, cols, rows, seed) => { // tower wall with a window grid
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), rr = P.rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 512); const cw = 256 / cols, rh = 512 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { g.fillStyle = rr() < 0.22 ? lit : win; g.fillRect(i * cw + cw * 0.2, j * rh + rh * 0.24, cw * 0.6, rh * 0.52); }
  return toon({ map: P.tex(c) });
};
/** boxy SUV (faces +x, wheels on y = 0): the Esemka */
const suv = (parent, x, z, ry = 0) => {
  const g = G(parent, x, 0, z, ry), bodyC = '#2f3644', body = colM(bodyC), trim = colM('#17181d'), glass = colM('#a9d4e8'), silver = colM('#cfd3da'), tyre = colM('#1d1c21');
  add(box(4.3, 0.7, 1.74), body, 0, 0.8, 0, g);
  add(box(2.75, 0.64, 1.6), body, -0.42, 1.45, 0, g);
  add(box(1.12, 0.07, 1.56), body, 1.56, 1.18, 0, g);
  add(box(2.62, 0.05, 1.5), trim, -0.42, 1.79, 0, g, { cast: false });
  for (const sz of [-1, 1]) add(box(2.3, 0.05, 0.05), silver, -0.42, 1.84, sz * 0.62, g, { cast: false });
  { const w = add(box(0.05, 0.56, 1.42), glass, 0.975, 1.46, 0, g, { cast: false }); w.rotation.z = -0.2; }
  add(box(0.04, 0.42, 1.36), glass, -1.8, 1.5, 0, g, { cast: false });
  for (const sz of [-1, 1]) {
    for (const [wx, ww] of [[0.32, 0.96], [-0.74, 0.96], [-1.5, 0.32]]) add(box(ww, 0.42, 0.03), glass, wx, 1.5, sz * 0.805, g, { cast: false });
    add(box(4.0, 0.09, 0.04), silver, 0, 0.6, sz * 0.875, g, { cast: false });
    for (const hx of [0.42, -0.62]) add(box(0.2, 0.045, 0.03), silver, hx, 1.16, sz * 0.875, g, { cast: false });
    for (const sx of [1.36, -1.36]) {
      add(box(1.02, 0.5, 0.05), trim, sx, 0.58, sz * 0.865, g, { cast: false });
      const w = add(cyl(0.39, 0.39, 0.3, 18), tyre, sx, 0.39, sz * 0.8, g); w.rotation.x = Math.PI / 2;
      add(cyl(0.2, 0.2, 0.32, 12), silver, sx, 0.39, sz * 0.8, g, { cast: false }).rotation.x = Math.PI / 2;
    }
    add(box(0.07, 0.2, 0.36), flatM('#fff3b0'), 2.14, 0.98, sz * 0.62, g, { cast: false });
    add(box(0.07, 0.3, 0.2), flatM('#e0433c'), -2.14, 1.0, sz * 0.74, g, { cast: false });
    add(box(0.16, 0.12, 0.05), trim, 0.9, 1.3, sz * 0.9, g, { cast: false });
  }
  add(box(0.06, 0.28, 0.8), silver, 2.15, 0.94, 0, g, { cast: false });
  for (const sx of [1, -1]) add(box(0.2, 0.26, 1.8), trim, sx * 2.12, 0.55, 0, g);
  board(g, 'ESEMKA', 1.36, 0.27, -0.2, 0.9, 0.876, { bg: bodyC, fg: '#ffffff', border: bodyC, back: body });
  board(g, 'ESEMKA', 1.36, 0.27, -0.2, 0.9, -0.876, { bg: bodyC, fg: '#ffffff', border: bodyC, back: body, ry: Math.PI });
  board(g, 'AD 1 A', 0.56, 0.18, 2.235, 0.55, 0, { bg: '#c9302c', fg: '#ffffff', border: '#ffffff', bw: 8, back: trim, ry: Math.PI / 2 });
  return g;
};

// ---- river shader (flows along x; used by the riverside kampung) ----
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#3f7f86') }, shal: { value: new THREE.Color('#7fc0b4') }, glint: { value: new THREE.Color('#f2fbf6') }, zc: { value: -19 }, hw: { value: 8 } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t, zc, hw; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.zx*vec2(.5,.14) + vec2(0., -t*.22);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4; float edge = smoothstep(hw*.55, hw, abs(vW.z - zc));
      vec3 c = mix(deep, shal, .35 + .4*n + .4*edge);
      float streak = smoothstep(.7, .76, noise(vW.zx*vec2(1.3,.11) + vec2(0., -t*.5))) * (1.-edge*.5);
      c = mix(c, glint, streak*.7);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});

// =============== far backdrop (hills + two volcano cones behind, toward -z) ===============
{ const F = mkSet('far'), r = P.rng(71);
  for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, dd = 170 + r() * 150, h = add(sph(36 + r() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * dd, -14, Math.sin(a) * dd, F, { cast: false }); h.scale.y = 0.42 + r() * 0.3; }
  for (const [x, z, hh, rr] of [[-150, -620, 250, 270], [190, -700, 200, 250]]) { add(new THREE.ConeGeometry(rr, hh, 28), M.mount, x, hh / 2 - 8, z, F, { cast: false }); add(new THREE.ConeGeometry(rr * 0.16, hh * 0.16, 28), colM('#a9968c'), x, hh * 0.92 - 8, z, F, { cast: false }); }
}

// =============== 1. podium (the hook) ===============
{ const S = mkSet('podium');
  floorT(S, M.woodMid, 40, 30, 0, 4, 0, 2.5);
  floorT(S, M.carpet, 3.4, 16, 0, 5, 0.012, 4);
  add(tbox(60, 20, 0.3, 3), M.curtain, 0, 10, -3.4, S, { cast: false });
  add(tbox(60, 0.5, 0.5, 3), colM('#c9a44a'), 0, 0.25, -3.1, S, { cast: false });
  const pd = G(S, 0, 0, 0.55); reg('p_mimbar', pd);
  add(tbox(1.02, 1.05, 0.56, 1.2), M.woodMid, 0, 0.525, 0, pd);
  add(box(1.16, 0.07, 0.7), M.woodDark, 0, 1.085, 0, pd);
  add(box(0.7, 0.6, 0.02), colM('#8a1f24'), 0, 0.58, 0.29, pd, { cast: false }); add(box(0.78, 0.68, 0.015), colM('#e2be55'), 0, 0.58, 0.284, pd, { cast: false });
  for (const s of [-1, 1]) { const m = add(cyl(0.012, 0.012, 0.13, 6), colM('#2a2a30'), s * 0.3, 1.17, -0.2, pd); m.rotation.z = s * 0.3; add(sph(0.036, 8, 6), colM('#1c1c20'), s * 0.28, 1.25, -0.2, pd); }
  const fp = G(S, -1.5, 0, -1.4); reg('p_flag', fp);
  add(cyl(0.03, 0.03, 3.6, 8), colM('#c9a44a'), 0, 1.8, 0, fp); add(sph(0.07, 8, 6), colM('#e2be55'), 0, 3.64, 0, fp); add(cyl(0.2, 0.26, 0.08, 12), M.woodDark, 0, 0.04, 0, fp);
  mkFlag(fp, 1.3, 0.87, 0.03 + 0.65, 3.12, 0, 0.05); // high enough to stay out of the opening close-up
  for (const s of [-1, 1]) { const pl = G(S, s * 2.5, 0, -2.2); add(cyl(0.26, 0.2, 0.5, 10), colM('#b0714a'), 0, 0.25, 0, pl); for (let i = 0; i < 5; i++) { const fr = G(pl, 0, 0.5, 0, i * 1.26); const l = add(sph(1, 8, 5), i % 2 ? M.leafL : M.leaf, 0.3, 0.45, 0, fr); l.scale.set(0.55, 0.05, 0.2); l.rotation.z = 0.9; } }
}

// =============== 2. mebel (the uncle's furniture workshop; also the hook's carpenter) ===============
{ const S = mkSet('mebel');
  floorT(S, M.grassT, 240, 240, 0, 20, -0.02, 5);
  floorT(S, M.dirtT, 240, 9, 0, 6.5, 0, 5);
  floorT(S, M.concrete, 9.6, 6.8, 0, -1.9, 0.02, 3);
  add(tbox(9.6, 3.5, 0.2, 2), M.plankWall, 0, 1.75, -5.2, S);
  for (const s of [-1, 1]) add(tbox(0.2, 3.5, 6.6, 2), M.plankWall, s * 4.7, 1.75, -1.9, S, { cast: false });
  for (const s of [-1, 1]) add(tbox(0.26, 3.5, 0.26, 1), M.beam, s * 4.6, 1.75, 1.3, S, { cast: false });
  add(tbox(9.8, 0.5, 0.22, 2), M.beam, 0, 3.7, 1.34, S, { cast: false });
  longRoof(G(S, 0, 0, -1.9), 10.4, 7.4, 3.9, 1.5, M.tin, 0.5, false);
  for (const s of [-1, 1]) { const m = add(gableGeo(7.4, 1.5), M.plankWall, s * 5.0, 3.9, -1.9, S, { cast: false }); m.rotation.y = s * Math.PI / 2; }
  reg('m_papanNama', board(S, 'MEBEL', 3.6, 0.95, 0, 4.72, 1.5, { bg: '#f4e6c2', fg: '#5a2f1a', border: '#5a2f1a' }));
  reg('m_solo', signpost(S, 'SOLO', -2.6, 2.1, { H: 2.7, w: 1.15, h: 0.48, bg: '#f6f1de', fg: '#1f3a5f', border: '#1f3a5f' }));
  workbench(S, 0, -0.9);
  // tool board + window + shelves on the back wall
  add(box(2.5, 1.25, 0.05), colM('#d2ad6a'), -2.1, 2.15, -5.07, S, { cast: false });
  { const tb = G(S, -2.1, 2.15, -5.03), ir = colM('#aeb6bf'), hd = colM('#8a4f2c');
    const sw = add(box(0.7, 0.16, 0.02), ir, -0.6, 0.25, 0, tb, { cast: false }); sw.rotation.z = 0.12; add(box(0.16, 0.2, 0.03), hd, -1.0, 0.2, 0, tb, { cast: false });
    add(box(0.05, 0.6, 0.03), hd, 0.1, 0.1, 0, tb, { cast: false }); add(box(0.26, 0.12, 0.05), ir, 0.1, 0.42, 0, tb, { cast: false });
    add(box(0.05, 0.6, 0.03), hd, 0.5, 0.1, 0, tb, { cast: false }); add(box(0.22, 0.1, 0.05), ir, 0.5, 0.42, 0, tb, { cast: false });
    add(box(0.5, 0.05, 0.02), ir, 0.75, -0.3, 0, tb, { cast: false }); add(box(0.05, 0.36, 0.02), ir, 0.98, -0.14, 0, tb, { cast: false });
    for (let i = 0; i < 4; i++) { add(box(0.035, 0.3, 0.02), ir, -0.95 + i * 0.16, -0.36, 0, tb, { cast: false }); add(box(0.05, 0.14, 0.03), hd, -0.95 + i * 0.16, -0.16, 0, tb, { cast: false }); } }
  add(box(1.9, 1.3, 0.04), M.white, 2.3, 2.2, -5.08, S, { cast: false }); add(box(1.7, 1.1, 0.05), flatM('#bfe3f2'), 2.3, 2.2, -5.07, S, { cast: false });
  add(box(0.06, 1.1, 0.06), M.white, 2.3, 2.2, -5.06, S, { cast: false }); add(box(1.7, 0.06, 0.06), M.white, 2.3, 2.2, -5.06, S, { cast: false });
  for (const y of [1.2, 2.0]) { add(box(1.7, 0.06, 0.4), M.woodDark, -0.05 + 0, y, -4.9, S); }
  for (let i = 0; i < 5; i++) add(box(0.22, 0.22 + (i % 3) * 0.08, 0.22), [colM('#c9574a'), colM('#4f8fbf'), colM('#e2be55'), colM('#6fa86a'), colM('#f1efe8')][i], -0.7 + i * 0.33, 1.34 + (i % 3) * 0.04, -4.9, S, { cast: false });
  for (let i = 0; i < 4; i++) add(box(0.26, 0.2, 0.3), i % 2 ? M.woodFine : M.woodMid, -0.6 + i * 0.36, 2.13, -4.9, S, { cast: false });
  for (let i = 0; i < 6; i++) { const pl = add(tbox(0.3, 2.6 + (i % 3) * 0.3, 0.05, 1.2), i % 2 ? M.woodFine : M.woodMid, 3.5 + i * 0.16, 1.3 + (i % 3) * 0.15, -4.85 + i * 0.04, S); pl.rotation.x = -0.1; pl.rotation.z = (i - 3) * 0.02; }
  plankStack(S, -3.5, -4.2, 6, 1.9, 0.8, 0.1);
  cabinet(S, 3.6, -2.4, -Math.PI / 2 + 0.2); table(S, -3.4, -1.7, 0.2); chair(S, -3.1, -0.7, 0.5, M.woodMid); chair(S, 3.3, -0.6, -0.6, M.woodFine);
  for (const [x, z, s] of [[-1.5, -0.2, 0.4], [1.7, -1.6, 0.3], [0.9, 0.5, 0.26], [-2.4, -2.9, 0.34]]) { const d = add(sph(s, 10, 6), colM('#e6c58f'), x, 0.02, z, S, { cast: false }); d.scale.y = 0.22; }
  { const lp = G(S, 0.2, 3.6, -2.2); add(cyl(0.008, 0.008, 0.9, 5), colM('#2a2a30'), 0, 0.45, 0, lp, { cast: false }); const c = add(new THREE.ConeGeometry(0.3, 0.2, 14, 1, true), colM('#3f6f5a'), 0, -0.05, 0, lp, { cast: false }); c.material.side = THREE.DoubleSide; add(sph(0.08, 10, 8), flatM('#ffe9a8'), 0, -0.12, 0, lp, { cast: false }); }
  // animated props
  reg('m_papan', add(tbox(0.24, 0.05, 1.15, 1.1), M.woodFine, -0.03, 0.845, -0.92, S));       // plank across the bench (sawn in the hook)
  reg('m_potong', add(tbox(0.24, 0.05, 0.3, 1.1), M.woodFine, -0.03, 0.845, -0.195, S));     // the offcut
  { const fr = G(S, 0.5, 0.82, -1.0); for (const sz of [-1, 1]) add(box(0.56, 0.07, 0.06), M.woodFine, 0, 0.035, sz * 0.2, fr); for (const sx of [-1, 1]) add(box(0.06, 0.07, 0.46), M.woodFine, sx * 0.25, 0.035, 0, fr); add(box(0.44, 0.03, 0.34), M.woodMid, 0, 0.05, 0, fr); reg('m_rangka', fr); }
  reg('m_kursi', chair(S, 0.55, 0.5, -0.35, M.woodFine, 1.15));
  // outside: neighbours and trees
  house(S, -11.5, -3.5, { wall: M.wallY, w: 6, h: 2.8 }); house(S, 11.8, -4, { wall: M.wallG, w: 5.5, h: 2.8, roofM: M.tin });
  treeRound(S, -7.2, -2.5, 4.2, 2.4); treeRound(S, 7.4, -3.2, 4.8, 2.6, M.leafL); palm(S, -8.6, 1.2, 6.5); palm(S, 14.5, -8, 7); banana(S, 6.3, 0.6); bush(S, -5.6, 1.6, 0.7); bush(S, 5.7, 2.0, 0.6);
}

// =============== 3. kali (riverside kampung: the family home and the father's timber and bamboo stall) ===============
const RUMAH = {};
{ const S = mkSet('kali');
  floorT(S, M.grassT, 500, 150, 0, 65, 0, 5);                                   // near bank, z -10 .. 140
  { const sl = add(uvScale(new THREE.PlaneGeometry(500, 3.4), 100, 1), M.dirtT, 0, -0.62, -11.55, S, { cast: false }); sl.rotation.x = -Math.PI / 2 - 0.39; }
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(900, 17), waterMat); w.rotation.x = -Math.PI / 2; w.position.set(0, -1.05, -19.5); w.userData.nd = waterNd; S.add(w); }
  { const sl = add(uvScale(new THREE.PlaneGeometry(900, 3.4), 180, 1), M.dirtT, 0, -0.5, -27.4, S, { cast: false }); sl.rotation.x = -Math.PI / 2 + 0.46; }
  floorT(S, M.grassD, 900, 400, 0, -228.6, 0.25, 6);                             // far bank
  floorT(S, M.dirtT, 400, 3.6, 0, 3.6, 0.012, 4);                                // lane along x
  floorT(S, M.dirtT, 3.4, 70, -4.0, 40, 0.011, 4);                               // lane toward the camera
  floorT(S, M.dirtD, 7.5, 5.2, -4.2, 0.2, 0.013, 4); floorT(S, M.dirtD, 11, 7.6, 5.2, -1.7, 0.013, 4);
  // the family home: four hinged walls and a roof so it can be torn down
  { const g = G(S, -4.2, 0, -3.4), w = 4.0, d = 3.2, h = 2.2, rise = 1.2, R = RUMAH; R.g = g; R.h = h; R.walls = [];
    const wall = (px, pz, bw, bd) => { const pv = G(g, px, 0, pz); const m = add(tbox(bw, h, bd, 1.6), M.gedek, 0, h / 2, 0, pv); R.walls.push(m); return pv; };
    R.front = wall(0, d / 2, w, 0.09); R.back = wall(0, -d / 2, w, 0.09); R.left = wall(-w / 2, 0, 0.09, d); R.right = wall(w / 2, 0, 0.09, d);
    add(box(0.82, 1.7, 0.07), M.door, -0.75, 0.85, 0.06, R.front, { cast: false }); add(box(0.8, 0.66, 0.07), M.window, 0.95, 1.3, 0.06, R.front, { cast: false }); add(box(0.92, 0.07, 0.12), M.wood, 0.95, 0.92, 0.08, R.front, { cast: false });
    R.roof = G(g, 0, h, 0); roofOn(R.roof, w, d, 0, rise, M.roof, 0.45);
    for (const s of [-1, 1]) { const m = add(gableGeo(w, rise), M.gedek, 0, 0, s * (d / 2 - 0.02), R.roof, { cast: false }); if (s < 0) m.rotation.y = Math.PI; R.walls.push(m); }
    { const pt = add(tbox(1.1, 0.03, 0.9, 1), M.tinRust, 0.95, 0.75, 0.5, R.roof, { cast: false }); pt.rotation.z = -Math.atan(rise / (w / 2)); }
    R.mats = [M.gedek, M.plankWallB, M.gedekB];
    // clothes line beside the house
    const cl = G(S, -1.55, 0, -2.6); add(cyl(0.035, 0.035, 1.9, 6), M.bambooG, 0, 0.95, 0, cl); add(cyl(0.035, 0.035, 1.9, 6), M.bambooG, 0, 0.95, -2.2, cl);
    const ln = add(cyl(0.012, 0.012, 2.2, 5), colM('#3a3430'), 0, 1.8, -1.1, cl, { cast: false }); ln.rotation.x = Math.PI / 2;
    [['#e9879b', -0.5], ['#f0e6c2', -1.1], ['#7b9ac0', -1.7]].forEach(([c, z], i) => { add(box(0.03, 0.5 + i * 0.07, 0.42), colM(c), 0, 1.52 - i * 0.035, z, cl); if (i === 1) add(box(0.035, 0.16, 0.14), colM('#c9574a'), 0, 1.45, z + 0.06, cl, { cast: false }); });
    R.jemuran = cl;
  }
  reg('k_solo', signpost(S, 'SOLO', -4.5, -1.55, { H: 3.1, w: 1.15, h: 0.48, bg: '#f6f1de', fg: '#1f3a5f', border: '#1f3a5f' }));
  // the stall
  plankStack(S, 3.7, -2.3, 7, 2.2, 0.9, 0.05); bambooRack(S, 6.7, -2.6, 10);
  for (const sx of [-1, 1]) add(box(0.1, 3.3, 0.1), M.woodDark, 4.2 + sx * 1.25, 1.65, -3.5, S);
  board(S, 'KAYU & BAMBU', 2.7, 0.62, 4.2, 3.0, -3.42, { bg: '#f4e6c2', fg: '#5a2f1a', border: '#5a2f1a' });
  { const sh = G(S, 5.4, 0, -5.8); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.07, 0.07, 2.6 + (sz < 0 ? 0 : 0.5), 7), M.bambooG, sx * 2.3, 1.3 + (sz < 0 ? 0 : 0.25), sz * 1.4, sh);
    const rf = add(tbox(5.2, 0.07, 3.6, 1.2), M.tin, 0, 2.95, 0, sh); rf.rotation.x = -0.17; plankStack(sh, -0.9, 0, 8, 2.1, 0.9, 0); logPile(sh, 1.3, 0.1, 3, 0.2, 1.8, Math.PI / 2); }
  logPile(S, 9.4, -1.9, 4, 0.24, 2.4, Math.PI / 2 - 0.35);
  sawhorse(S, 2.2, -0.4);
  reg('k_papanSaw', add(tbox(0.24, 0.05, 1.05, 1.1), M.woodFine, 2.2, 0.77, -0.075, S));
  reg('k_potong', add(tbox(0.24, 0.05, 0.32, 1.1), M.woodFine, 2.2, 0.77, 0.61, S));
  rail(S, 0.55, -1.85, 2.5, 1.45);
  reg('k_p1', plankUp(S, -0.1, -1.55, M.woodBad, 0.3, 1.8)); reg('k_p2', plankUp(S, 0.42, -1.55, M.woodFine, 0.3, 1.8)); reg('k_p3', plankUp(S, 0.94, -1.55, M.woodMid, 0.3, 1.8));
  reg('k_bagus', plankUp(S, -0.15, -1.55, M.woodFine, 0.38, 1.8)); reg('k_jelek', plankUp(S, 1.25, -1.55, M.woodBad, 0.38, 1.8));
  // neighbours, trees, far bank
  house(S, -11.6, -4.2, { wall: M.plankWall, door: 1 }); house(S, -18.2, -3.6, { wall: M.gedekB, roofM: M.tin, w: 4 }); house(S, 14.8, -4.6, { wall: M.gedek, door: -1, roofM: M.tin }); house(S, 21.5, -3.9, { wall: M.plankWallB, w: 5 });
  house(S, -17, 13, { wall: M.gedek, ry: 0.5 }); house(S, 15.5, 14.5, { wall: M.plankWall, ry: -0.4, roofM: M.tin });
  palm(S, -8.2, -6.6, 6.5); palm(S, -1.0, -7.6, 7.2, 0.18); palm(S, 1.9, -8.3, 5.8, 0.08); palm(S, 11.9, -7.2, 6.8); palm(S, -14.5, -7.6, 6.2, 0.16); palm(S, 17.8, -7.9, 7.4); palm(S, -22, -7, 6.6); palm(S, 25, -7.5, 6.4);
  banana(S, -7.0, -4.4, 1.1); banana(S, -1.5, -5.0); banana(S, 10.9, -4.5, 1.15); banana(S, -13.9, -2.2); bush(S, -6.9, -1.3, 0.6); bush(S, 0.9, -4.6, 0.75); bush(S, 11.5, -1.2, 0.7); bush(S, -8.8, 1.0, 0.55);
  treeRound(S, -12.5, 6.5, 4.2, 2.2); treeRound(S, 12.5, 8.2, 3.8, 1.9, M.leafL);
  { const r = P.rng(55); for (let i = 0; i < 16; i++) { const x = -110 + i * 14.5 + r() * 6, z = -34 - r() * 22; if (i % 3 === 0) palm(S, x, z, 6 + r() * 2).position.y = 0.25; else if (i % 3 === 1) treeRound(S, x, z, 4 + r() * 2, 2.4 + r()).position.y = 0.25; else house(S, x, z, { y: 0.25, wall: i % 2 ? M.gedekB : M.plankWall, ry: r() * 0.6 - 0.3, roofM: i % 4 ? M.roof : M.tin }); }
    for (let i = 0; i < 12; i++) treeRound(S, -120 + i * 22 + r() * 8, -66 - r() * 30, 5 + r() * 2, 3 + r() * 1.5, i % 2 ? M.leafL : M.leaf).position.y = 0.25; }
  { const raft = G(S, 7.5, -1.0, -17.2, 0.2); for (let i = 0; i < 6; i++) add(logGeo(0.07, 2.6), M.bamboo, 0, 0.05, -0.36 + i * 0.145, raft, { cast: false }); for (const sx of [-0.9, 0.9]) { const c = add(logGeo(0.05, 0.95), M.bambooG, sx, 0.13, 0, raft, { cast: false }); c.rotation.y = Math.PI / 2; } }
}

// =============== 4. sekolah (primary school and the lane in front of it) ===============
{ const S = mkSet('sekolah');
  floorT(S, M.grassT, 300, 300, 0, 0, 0, 5);
  floorT(S, M.dirtD, 28, 12.5, 0, -2.6, 0.012, 4);
  floorT(S, M.asphalt, 300, 5.4, 0, 6.6, 0.013, 3);
  const B = G(S, 0, 0, -11);
  add(tbox(20, 3.3, 5, 2.5), M.wallW, 0, 1.65, 0, B); add(box(20.04, 0.95, 5.04), colM('#5f8f6a'), 0, 0.475, 0, B, { cast: false });
  longRoof(B, 20, 5, 3.3, 1.7, M.roof, 0.6); for (const s of [-1, 1]) { const m = add(gableGeo(5, 1.7), M.wallW, s * 10.0, 3.3, 0, B, { cast: false }); m.rotation.y = s * Math.PI / 2; }
  add(tbox(20.6, 0.2, 2.2, 2), M.concrete, 0, 0.1, 3.6, B);
  { const vr = add(tbox(21, 0.08, 2.9, 1.4), M.roof, 0, 3.05, 3.9, B); vr.rotation.x = 0.2; }
  for (let i = 0; i < 6; i++) add(box(0.16, 2.75, 0.16), M.white, -9.6 + i * 3.84, 1.45, 4.6, B);
  for (const x of [-6.4, 0, 6.4]) add(box(1.0, 2.0, 0.08), colM('#4a6f8f'), x, 1.2, 2.53, B, { cast: false });
  for (const x of [-8.3, -4.4, -2.0, 2.0, 4.4, 8.3]) windowBox(B, x, 1.9, 2.52, 1.0, 1.0);
  reg('s_sd', board(B, 'SEKOLAH DASAR', 4.8, 0.66, 0, 3.6, 5.22, { bg: '#f4ecd6', fg: '#1f3a5f', border: '#1f3a5f' }));
  reg('s_pasar', board(B, ['PASAR KLITHIKAN', 'NOTOHARJO'], 5.6, 1.5, 0, 3.75, 5.26, { ch: 384, bg: '#fff3c9', fg: '#7a1f1f', border: '#c9302c' }));
  reg('s_pusk', board(B, 'PUSKESMAS', 4.6, 0.72, 0, 3.62, 5.24, { bg: '#eaf6ee', fg: '#1f6b3f', border: '#2f9a5a' }));
  reg('s_plus', (() => { const g = G(B, -3.15, 3.62, 5.3); add(box(0.62, 0.2, 0.05), flatM('#2f9a5a'), 0, 0, 0, g, { cast: false }); add(box(0.2, 0.62, 0.05), flatM('#2f9a5a'), 0, 0, 0, g, { cast: false }); return g; })());
  const fp = G(S, -3.3, 0, -2.4); add(cyl(0.045, 0.06, 6.4, 8), M.white, 0, 3.2, 0, fp); add(sph(0.09, 8, 6), colM('#e2be55'), 0, 6.45, 0, fp); add(tbox(0.9, 0.3, 0.9, 1), M.concrete, 0, 0.15, 0, fp);
  mkFlag(fp, 1.5, 1.0, 0.05 + 0.75, 5.8, 0, 0.08);
  for (const s of [-1, 1]) { add(tbox(11.5, 0.45, 0.18, 2), M.wallW, s * 7.9, 0.225, 3.6, S); for (let i = 0; i < 10; i++) add(box(0.09, 0.85, 0.09), M.white, s * (2.5 + i * 1.2), 0.85, 3.6, S); add(box(11.5, 0.07, 0.07), M.white, s * 7.9, 1.15, 3.6, S); add(tbox(0.42, 1.6, 0.42, 1), M.wallW, s * 2.1, 0.8, 3.6, S); add(box(0.5, 0.12, 0.5), colM('#5f8f6a'), s * 2.1, 1.66, 3.6, S); }
  { const t = G(S, 7.2, 0, -1.2); add(cyl(0.42, 0.6, 3.6, 10), M.bark, 0, 1.8, 0, t); for (const [x, y, z, r] of [[0, 5.2, 0, 3.1], [-2.1, 4.4, 0.6, 2.1], [2.2, 4.6, -0.4, 2.3], [0.4, 4.3, 2.0, 2.0], [0.2, 6.6, -0.6, 2.0]]) add(sph(r, 12, 9), r > 2.2 ? M.leaf : M.leafD, x, y, z, t).scale.y = 0.8; }
  palm(S, -11.5, -14.5, 7.5); palm(S, 12.5, -15, 7); palm(S, -15, -2, 6.5); treeRound(S, -9.5, 0.5, 4, 2.2, M.leafL); bush(S, -5.6, 2.6, 0.6); bush(S, 4.4, 2.7, 0.55);
  house(S, -17, 1.5, { wall: M.wallY, ry: 0.3 }); house(S, 17.5, -0.5, { wall: M.wallP, ry: -0.3, roofM: M.tin });
  // ice-lolly cart at the roadside
  { const c = G(S, 2.75, 0, 5.75); add(box(1.1, 0.72, 0.7), M.white, 0, 0.86, 0, c); add(box(1.18, 0.06, 0.78), colM('#3f8fbf'), 0, 1.25, 0, c); add(box(0.5, 0.05, 0.4), colM('#bfe3f2'), -0.2, 1.3, 0, c, { cast: false });
    for (const sz of [-1, 1]) { const w = add(cyl(0.32, 0.32, 0.05, 16), colM('#2a2a30'), 0, 0.32, sz * 0.4, c); w.rotation.x = Math.PI / 2; add(cyl(0.07, 0.07, 0.07, 8), colM('#c9ccd2'), 0, 0.32, sz * 0.41, c).rotation.x = Math.PI / 2; }
    add(box(0.06, 0.5, 0.06), M.woodDark, -0.45, 0.25, 0, c); add(cyl(0.02, 0.02, 1.5, 6), colM('#c9ccd2'), 0.42, 1.95, -0.2, c);
    const um = add(new THREE.ConeGeometry(0.95, 0.36, 12), colM('#e8475f'), 0.42, 2.78, -0.2, c); add(sph(0.05, 6, 5), M.white, 0.42, 2.98, -0.2, c, { cast: false }); um.userData.um = 1;
    board(c, 'ES LILIN', 0.96, 0.4, 0, 0.86, 0.39, { bg: '#fff6e0', fg: '#e8475f', border: '#3f8fbf', back: M.white });
  }
  reg('s_karung', (() => { const s = add(sph(0.27, 12, 9), colM('#cdb98c'), -0.25, 0.2, 5.15, S); s.scale.set(1, 0.78, 0.8); return s; })());
}

// =============== 5. kampus (the forestry faculty) ===============
{ const S = mkSet('kampus');
  floorT(S, M.grassT, 300, 300, 0, 0, 0, 5);
  floorT(S, M.concrete, 5.2, 66, 0, 26, 0.012, 2.6); floorT(S, M.concrete, 70, 3.2, 0, 2.4, 0.013, 2.6);
  const B = G(S, 0, 0, -13);
  add(tbox(19, 7.2, 6, 3), M.wallW, 0, 3.6, 0, B); add(box(19.04, 0.8, 6.04), colM('#c9c2b0'), 0, 0.4, 0, B, { cast: false });
  add(tbox(20, 0.3, 7, 2), M.white, 0, 7.35, 0, B); { const rf = add(hipGeo(2.5), toon({ color: '#b5533a' }), 0, 8.75, 0, B); rf.scale.set(14.4, 1, 5.3); }
  for (const y of [2.3, 5.3]) for (const x of [-8, -5.9, 5.9, 8]) windowBox(B, x, y, 3.01, 1.1, 1.5);
  add(tbox(8.6, 0.25, 4.6, 2), M.concrete, 0, 0.125, 4.9, B); add(tbox(7.8, 0.5, 3.8, 2), M.concrete, 0, 0.25, 4.7, B);
  for (const x of [-3.0, -1.0, 1.0, 3.0]) { add(cyl(0.3, 0.34, 4.5, 14), M.marble, x, 2.75, 5.9, B); add(box(0.8, 0.16, 0.8), M.white, x, 5.05, 5.9, B); add(box(0.8, 0.16, 0.8), M.white, x, 0.58, 5.9, B); }
  add(tbox(7.6, 1.7, 3.6, 2), M.white, 0, 5.98, 4.6, B);
  { const sh = new THREE.Shape(); sh.moveTo(-4.1, 0); sh.lineTo(4.1, 0); sh.lineTo(0, 2.0); sh.closePath(); add(new THREE.ExtrudeGeometry(sh, { depth: 3.9, bevelEnabled: false }), M.white, 0, 6.83, 2.6, B); for (const s of [-1, 1]) { const rf = add(tbox(4.8, 0.14, 4.2, 2), toon({ color: '#b5533a' }), s * 2.15, 7.9, 4.55, B); rf.rotation.z = -s * Math.atan2(2.0, 4.1); } }
  add(box(1.9, 2.9, 0.1), M.door, 0, 1.95, 3.03, B, { cast: false });
  reg('u_fak', board(B, ['FAKULTAS', 'KEHUTANAN'], 3.7, 1.3, 0, 5.98, 6.43, { ch: 384, bg: '#f6f1de', fg: '#1f4a2c', border: '#1f4a2c', back: M.white }));
  reg('u_ugm', board(B, 'UGM', 1.7, 0.74, 0, 7.42, 6.54, { bg: '#f6f1de', fg: '#1f3a5f', border: '#1f3a5f', back: M.white }));
  reg('u_balai', board(B, ['BALAI KOTA', 'SOLO'], 3.7, 1.3, 0, 5.98, 6.44, { ch: 384, bg: '#f6f1de', fg: '#7a1f1f', border: '#7a1f1f', back: M.white }));
  reg('u_flag', (() => { const g = G(B, -5.0, 0, 8.4); add(cyl(0.05, 0.06, 7.0, 8), M.white, 0, 3.5, 0, g); mkFlag(g, 1.5, 1.0, 0.78, 6.4, 0, 0.09); return g; })());
  reg('u_mobil', suv(S, 0.5, 2.4, 0));
  for (const s of [-1, 1]) for (const z of [-4.5, 9, 16, 23, 30]) treeRound(S, s * (5.6 + (z > 5 ? 0.6 : 0)), z, 4.4, 2.3, z % 2 ? M.leafL : M.leaf);
  for (const s of [-1, 1]) { treeRound(S, s * 12.5, -6, 5.5, 3); treeRound(S, s * 17, 4, 5, 2.8, M.leafL); bush(S, s * 3.4, -7.4, 0.7); bush(S, s * 4.3, -6.8, 0.55); lampPost(S, s * 3.2, 9.5, 3.1).rotation.y = s > 0 ? Math.PI : 0; }
  // junction signpost
  { const g = G(S, -0.9, 0, 3.4); add(box(0.12, 3.7, 0.12), M.woodDark, 0, 1.85, -0.1, g);
    const mk = (txt, y, side, o) => board(g, txt, 1.06, 0.34, side * 0.56, y, 0, o);
    mk('← HUKUM', 3.38, -1, { bg: '#f6f1de', fg: '#2a2420' }); mk('TEKNIK →', 2.98, 1, { bg: '#f6f1de', fg: '#2a2420' }); mk('← EKONOMI', 2.58, -1, { bg: '#f6f1de', fg: '#2a2420' });
    reg('u_khut', mk('KEHUTANAN →', 2.16, 1, { bg: '#3f8f52', fg: '#ffffff', border: '#1f4a2c' }));
    reg('u_plang', g); }
  // graduation banner
  { const g = G(S, 0, 0, -3.6); for (const sx of [-1, 1]) add(cyl(0.05, 0.05, 4.9, 7), M.bambooG, sx * 1.9, 2.45, 0, g); board(g, 'WISUDA', 3.4, 0.9, 0, 4.3, 0.02, { bg: '#2f5f9f', fg: '#ffffff', border: '#e2be55', back: colM('#24497a') }); g.visible = false; reg('u_banner', g); }
}

// =============== 6. aceh (a work site deep in the forest) ===============
{ const S = mkSet('aceh'), r = P.rng(303);
  floorT(S, M.forestFloor, 400, 400, 0, 0, 0, 5);
  floorT(S, M.dirtT, 9, 8, 0.4, 0.2, 0.012, 4);
  const tall = (x, z, h, cr) => { const g = G(S, x, 0, z); add(uvScale(cyl(0.2 + h * 0.008, 0.36 + h * 0.014, h, 9), 2, h / 3.5), M.barkD, 0, h / 2, 0, g, { cast: false });
    for (let i = 0; i < 3; i++) { const a = r() * 6.28, d = i ? cr * 0.5 : 0; add(sph(cr * (i ? 0.75 : 1), 10, 8), i === 1 ? M.forest : M.forestD, Math.cos(a) * d, h + cr * 0.2 - i * cr * 0.25, Math.sin(a) * d, g, { cast: false }).scale.y = 0.72; } };
  for (let i = 0; i < 300; i++) { const x = (r() - 0.5) * 150, z = (r() - 0.55) * 150, h = 15 + r() * 9, cr = 3.6 + r() * 2.4;
    if (Math.hypot(x * 0.8, z + 1) < 7.4) continue; if (Math.hypot(x - 3.1, z + 4.6) < 4.5) continue; if (Math.abs(x) < 4.6 && z > -2 && z < 15) continue; tall(x, z, h, cr); }
  for (const [x, z, h] of [[-6.4, -5.5, 19], [7.2, -6.2, 21], [-8.6, 1.5, 18], [9.2, 0.8, 20], [-7.8, 6.5, 17], [8.2, 7.4, 22]]) tall(x, z, h, 4.4);
  for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = 6.5 + r() * 26, x = Math.cos(a) * d, z = Math.sin(a) * d - 2; if (Math.abs(x) < 3.2 && z > 0) continue; bush(S, x, z, 0.55 + r() * 0.7, i % 2 ? M.forest : M.leafD); }
  // site cabin
  { const c = G(S, 3.1, 0, -4.6, -0.25); add(tbox(4.2, 2.5, 3, 1.6), M.plankWall, 0, 1.55, 0, c); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.16, 0.34, 0.16), M.woodDark, sx * 1.9, 0.17, sz * 1.3, c);
    { const rf = add(tbox(5, 0.08, 3.9, 1.3), M.tin, 0, 3.0, 0.1, c); rf.rotation.x = 0.16; } add(box(0.85, 1.8, 0.08), M.door, -1.0, 1.25, 1.52, c, { cast: false }); windowBox(c, 0.9, 1.75, 1.5, 0.9, 0.75);
    add(box(1.6, 0.3, 0.9), M.woodDark, -1.0, 0.15, 1.9, c); board(c, 'KANTOR', 1.7, 0.42, 0.9, 2.55, 1.56, { bg: '#f4ecd6', fg: '#2a2420' }); }
  logPile(S, -3.6, -3.0, 4, 0.3, 3.2, 0.25);
  for (const [x, z] of [[-2.2, 2.6], [2.9, 1.9], [-4.4, 0.4]]) { add(cyl(0.3, 0.36, 0.34, 10), [M.barkD, M.endgrain, M.endgrain], x, 0.17, z, S); }
  reg('a_duduk', add(logGeo(0.22, 1.9), [M.bark, M.endgrain, M.endgrain], 0.15, 0.22, 0.85, S));
  reg('a_plang', signpost(S, 'ACEH', -0.55, -1.3, { H: 3.05, w: 1.25, h: 0.5, bg: '#f6f1de', fg: '#1f4a2c', border: '#1f4a2c' }));
}

// =============== 7. rakabu (his own first workshop, 1988) ===============
{ const S = mkSet('rakabu');
  floorT(S, M.grassT, 300, 300, 0, 0, 0, 5);
  floorT(S, M.dirtD, 17, 9.6, 0, 1.4, 0.012, 4);
  floorT(S, M.dirtT, 300, 4.6, 0, 8.7, 0.013, 4);
  const B = G(S, 0, 0, -3.3);
  add(tbox(7.6, 3.3, 4.4, 2), M.wallY, 0, 1.65, -2.3, B);
  add(box(2.2, 2.45, 0.02), colM('#2b2430'), 0, 1.225, -0.085, B, { cast: false });
  add(box(1.1, 1.0, 0.02), colM('#4a3a34'), 0.3, 0.5, -0.08, B, { cast: false }); add(box(0.5, 1.5, 0.02), colM('#4a3a34'), -0.7, 0.75, -0.08, B, { cast: false });
  for (const s of [-1, 1]) add(tbox(2.72, 3.3, 0.16, 2), M.wallY, s * 2.46, 1.65, 0, B);
  add(tbox(2.2, 0.85, 0.16, 2), M.wallY, 0, 2.875, 0, B);
  add(box(7.64, 0.7, 0.2), colM('#8a6a4a'), 0, 0.35, 0.0, B, { cast: false });
  windowBox(B, 2.5, 1.75, 0.07, 1.15, 0.95, M.woodDark); windowBox(B, -2.5, 1.75, 0.07, 1.15, 0.95, M.woodDark);
  longRoof(G(B, 0, 0, -2.2), 7.6, 4.6, 3.3, 1.4, M.roof, 0.55); for (const s of [-1, 1]) { const m = add(gableGeo(4.6, 1.4), M.wallY, s * 3.8, 3.3, -2.2, B, { cast: false }); m.rotation.y = s * Math.PI / 2; }
  { const pv = G(B, -1.1, 0, 0.1); add(tbox(1.08, 2.42, 0.06, 1.2), M.woodMid, 0.55, 1.21, 0, pv); add(sph(0.04, 6, 5), colM('#e2be55'), 0.98, 1.2, 0.05, pv, { cast: false }); reg('r_pintuL', pv); }
  { const pv = G(B, 1.1, 0, 0.1); add(tbox(1.08, 2.42, 0.06, 1.2), M.woodMid, -0.55, 1.21, 0, pv); add(sph(0.04, 6, 5), colM('#e2be55'), -0.98, 1.2, 0.05, pv, { cast: false }); reg('r_pintuR', pv); }
  { const g = board(B, 'DISEWAKAN', 1.75, 0.44, 0, 1.6, 0.2, { bg: '#fffdf6', fg: '#c9302c', border: '#c9302c', back: M.white }); g.rotation.z = 0.05; reg('r_sewa', g); }
  { const pv = G(B, -1.6, 4.05, 0.42); board(pv, 'CV RAKABU', 3.2, 0.82, 1.6, -0.41, 0, { bg: '#f4e6c2', fg: '#5a2f1a', border: '#5a2f1a' }); for (const sx of [0.1, 3.1]) add(box(0.04, 0.3, 0.04), colM('#3a3430'), sx, 0.1, -0.03, pv, { cast: false }); reg('r_plang', pv); }
  { const pv = G(B, -1.6, 4.05, 0.42); board(pv, 'BENGKEL SMK', 3.2, 0.82, 1.6, -0.41, 0, { bg: '#eef3fb', fg: '#1f3a5f', border: '#1f3a5f' }); for (const sx of [0.1, 3.1]) add(box(0.04, 0.3, 0.04), colM('#3a3430'), sx, 0.1, -0.03, pv, { cast: false }); reg('r_smk', pv); }
  reg('r_mobil', suv(S, 0.2, 1.0, -1.12));
  reg('r_lampu', lampPost(S, -3.3, -2.5, 2.9));
  reg('r_bangku', workbench(S, -0.2, 0.9, 0, 1.9));
  reg('r_k1', chair(S, 0.35, -1.5, 0.3)); reg('r_k2', chair(S, 1.05, -1.2, -0.35, M.woodMid)); reg('r_k3', chair(S, 1.6, -1.9, -0.2, M.woodFine)); reg('r_meja', table(S, 0.9, -2.25, 0.1, M.woodMid, 1.0, 0.65));
  reg('r_kursiMiring', chair(S, 0.78, 1.25, -0.4, M.woodFine, 0.95));
  // hand cart (pusher stands on its -x side) with two chairs on it
  { const g = G(S, 0, 0, 8.6); add(tbox(1.25, 0.1, 0.9, 1.2), M.woodFine, 0, 0.62, 0, g);
    for (const sz of [-1, 1]) { add(box(1.25, 0.26, 0.05), M.woodDark, 0, 0.78, sz * 0.45, g); const wh = add(cyl(0.36, 0.36, 0.07, 16), colM('#3a3430'), 0, 0.36, sz * 0.54, g); wh.rotation.x = Math.PI / 2; add(cyl(0.09, 0.09, 0.09, 8), colM('#b9a27a'), 0, 0.36, sz * 0.55, g).rotation.x = Math.PI / 2; add(box(0.6, 0.05, 0.05), M.woodDark, -0.9, 0.84, sz * 0.38, g); }
    add(box(0.05, 0.26, 0.9), M.woodDark, 0.6, 0.78, 0, g); add(box(0.05, 0.05, 0.81), M.woodDark, -1.18, 0.84, 0, g); add(box(0.06, 0.56, 0.06), M.woodDark, 0.5, 0.29, 0, g);
    chair(g, 0.2, -0.05, Math.PI / 2 - 0.2, M.woodFine, 0.95, 0.67); reg('r_gerobak', g); }
  reg('r_kursiJatuh', chair(S, 0, 0, 0, M.woodMid, 0.95));
  // small truck (faces +x), loaded with furniture
  { const g = G(S, 0.9, 0, 1.7), body = colM('#3f8f8a'), dark = colM('#2a2a30'), glass = colM('#bfe3f2');
    add(box(1.45, 1.4, 1.86), body, 1.85, 1.3, 0, g); add(box(0.05, 0.62, 1.5), glass, 2.59, 1.62, 0, g, { cast: false });
    for (const sz of [-1, 1]) add(box(0.8, 0.56, 0.04), glass, 1.95, 1.62, sz * 0.94, g, { cast: false });
    add(box(3.2, 0.14, 1.9), colM('#6a4a32'), -0.55, 0.74, 0, g); for (const sz of [-1, 1]) add(box(3.2, 0.44, 0.07), M.woodFine, -0.55, 1.03, sz * 0.93, g); add(box(0.07, 0.44, 1.9), M.woodFine, -2.12, 1.03, 0, g);
    add(box(4.5, 0.26, 1.4), dark, 0.25, 0.54, 0, g); add(box(0.12, 0.2, 1.9), colM('#d9d9de'), 2.6, 0.6, 0, g);
    for (const sx of [1.75, -1.45]) for (const sz of [-1, 1]) { const w = add(cyl(0.42, 0.42, 0.28, 16), colM('#232227'), sx, 0.42, sz * 0.84, g); w.rotation.x = Math.PI / 2; add(cyl(0.18, 0.18, 0.3, 10), colM('#c9ccd2'), sx, 0.42, sz * 0.85, g).rotation.x = Math.PI / 2; }
    for (const sz of [-1, 1]) add(sph(0.1, 8, 6), flatM('#fff3b0'), 2.6, 0.92, sz * 0.62, g, { cast: false });
    chair(g, -0.1, 0.35, 0.3, M.woodFine, 1, 0.81); chair(g, -0.75, -0.4, -0.4, M.woodMid, 1, 0.81); chair(g, 0.45, -0.35, 0.9, M.woodFine, 1, 0.81);
    { const c = cabinet(g, -1.55, 0.3, 0.1, M.woodMid, 1.3); c.position.y = 0.81; } { const t = table(g, -1.0, 0.1, 0, M.woodFine, 0.9, 0.6); t.position.y = 1.62; t.rotation.z = Math.PI; t.position.y = 2.42; }
    reg('r_truk', g); }
  for (const [x, z] of [[-2.6, 8.2], [0.32, 9.12], [0.78, 9.16], [3.4, 8.7], [5.5, 8.55], [-4.6, 8.2], [-1.4, 9.9], [2.6, 10.2]]) { const k = add(sph(0.17, 8, 6), M.rock, x, 0.02, z, S); k.scale.y = 0.55; } // two of them sit under the cart's near wheel (frames 2996, 3008)
  house(S, -10.8, -5.4, { wall: M.wallG, w: 5.2, h: 2.7, door: 1 }); house(S, 10.9, -5.0, { wall: M.wallP, w: 5.4, h: 2.7, roofM: M.tin, door: -1 });
  treeRound(S, -6.3, -6.5, 4.6, 2.5); treeRound(S, 6.2, -7.0, 5, 2.7, M.leafL); palm(S, -7.5, -1.5, 6.4); palm(S, 8.2, -2.2, 6.8, 0.16); banana(S, 5.2, -3.6); bush(S, -4.8, -3.0, 0.6); bush(S, 4.6, -2.9, 0.7); bush(S, -6.2, 3.4, 0.55);
  treeRound(S, -14, 2, 4.4, 2.4, M.leafL); treeRound(S, 14.5, 3, 4.6, 2.5);
}
// =============== 8. jakarta (the walk in front of Monas, towers behind) ===============
{ const S = mkSet('jakarta'), r = P.rng(505);
  floorT(S, M.grassT, 700, 700, 0, -150, 0, 5);
  floorT(S, M.concrete, 12, 190, 0, -70, 0.012, 2.6);
  floorT(S, M.concrete, 90, 7, 0, 2.5, 0.013, 2.6);
  const mo = G(S, 0, 0, -124);
  add(tbox(38, 1.0, 38, 3), M.concrete, 0, 0.5, 0, mo, { cast: false });
  add(tbox(11.5, 4.4, 11.5, 3), M.marble, 0, 3.2, 0, mo);
  add(frustum4(19.5, 10.6, 5.4), M.marble, 0, 8.1, 0, mo);
  add(box(20.3, 0.55, 20.3), M.white, 0, 11.05, 0, mo);
  add(frustum4(1.7, 3.8, 31), M.marble, 0, 26.8, 0, mo);
  add(box(4.4, 0.7, 4.4), M.white, 0, 42.6, 0, mo);
  add(box(2.5, 1.0, 2.5), colM('#c9a44a'), 0, 43.4, 0, mo);
  { const fl = add(sph(1.6, 14, 10), colM('#f0bd38'), 0, 45.7, 0, mo); fl.scale.set(1, 1.55, 1); const tip = add(new THREE.ConeGeometry(0.8, 2.4, 10), colM('#f0bd38'), 0.3, 48.5, 0, mo); tip.rotation.z = -0.22; }
  const TW = [winM('#8fa9c4', '#dcecf7', '#fff3c9', 6, 14, 11), winM('#b9c4d0', '#6f8cab', '#fff3c9', 5, 12, 12), winM('#7f95b0', '#cfe2f2', '#ffe9a8', 7, 16, 13), winM('#cdbfa8', '#7c8fa6', '#fff3c9', 5, 11, 14), winM('#a3b7c9', '#eaf4fb', '#fff3c9', 8, 18, 15)];
  for (let i = 0; i < 30; i++) { const sd = i % 2 ? 1 : -1, x = sd * (30 + r() * 150), z = -190 - r() * 110, h = 26 + r() * 62, w = 13 + r() * 11, m = TW[i % 5];
    add(box(w, h, w * (0.7 + r() * 0.4)), m, x, h / 2, z, S, { cast: false }); if (i % 4 === 0) add(box(w * 0.45, 5 + r() * 6, w * 0.4), colM('#9aa9ba'), x, h + 3, z, S, { cast: false }); if (i % 7 === 3) add(cyl(0.25, 0.4, 16, 6), colM('#c9ccd2'), x, h + 8, z, S, { cast: false }); }
  for (const s of [-1, 1]) { for (const z of [-7, -19, -33, -49, -67, -87]) treeRound(S, s * (8.4 + (z % 2 ? 0.5 : 0)), z, 4.6, 2.5, z % 3 ? M.leaf : M.leafL);
    for (const z of [-3.5, -12, -25]) { add(cyl(0.06, 0.08, 4.4, 8), colM('#4a5058'), s * 5.4, 2.2, z, S); add(box(0.9, 0.07, 0.1), colM('#4a5058'), s * 5.0, 4.36, z, S, { cast: false }); add(sph(0.16, 10, 8), flatM('#fff6d0'), s * 4.6, 4.26, z, S, { cast: false }); }
    for (let i = 0; i < 7; i++) bush(S, s * 6.3, -1.5 - i * 2.3, 0.62, i % 2 ? M.leafL : M.bush);
    treeRound(S, s * 15, -3, 5.2, 2.9); treeRound(S, s * 21, -14, 5.6, 3.1, M.leafL); treeRound(S, s * 13.5, 8.5, 4.8, 2.6, M.leafL); }
  reg('j_flag', (() => { const g = G(S, -3.6, 0, -5.6); add(cyl(0.05, 0.06, 7.4, 8), M.white, 0, 3.7, 0, g); add(sph(0.09, 8, 6), colM('#e2be55'), 0, 7.44, 0, g); add(tbox(0.8, 0.3, 0.8, 1), M.concrete, 0, 0.15, 0, g); mkFlag(g, 1.6, 1.07, 0.84, 6.75, 0, 0.09); return g; })());
  { const g = chair(S, 0, -1.3, 0, M.woodDark, 1.55); add(box(0.4, 0.045, 0.38), M.carpet, 0, 0.505, 0.01, g); add(box(0.36, 0.3, 0.03), M.carpet, 0, 0.79, -0.165, g, { cast: false }); add(box(0.5, 0.07, 0.06), colM('#e2be55'), 0, 0.985, -0.19, g, { cast: false }); reg('j_kursi', g); }
}

// =============== 9. gang (a narrow kampung alley in Jakarta, running along z; a small market at its near end) ===============
{ const S = mkSet('gang'), r = P.rng(909);
  floorT(S, M.dirtD, 260, 260, 0, -20, 0, 4);
  floorT(S, M.concrete, 2.8, 110, 0, -18, 0.012, 2.6);
  const walls = [M.wallY, M.wallG, M.wallP, M.wallW, M.plankWallB, M.wallY, M.wallP, M.wallG];
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const z = 6.4 - i * 4.75 - (s > 0 ? 1.4 : 0), h = 2.5 + r() * 0.7, d = 3.4 + r() * 0.8;
    house(S, s * (1.4 + d / 2), z, { w: 4.55, d, h, rise: 1.0 + r() * 0.4, wall: walls[(i + (s > 0 ? 3 : 0)) % 8], roofM: (i + (s > 0 ? 1 : 0)) % 3 ? M.roof : M.tin, ry: -s * Math.PI / 2, door: i % 2 ? 1 : -1 });
    const pz = z + (i % 2 ? -1.5 : 1.6); add(cyl(0.16, 0.12, 0.28, 8), colM('#b0714a'), s * 1.18, 0.14, pz, S); add(sph(0.24, 8, 6), i % 2 ? M.leafL : M.leaf, s * 1.18, 0.46, pz, S, { cast: false });
  }
  for (const [z, y] of [[-2.6, 2.78], [-11.8, 2.9], [-21, 2.84]]) { const ln = add(cyl(0.012, 0.012, 2.9, 5), colM('#3a3430'), 0, y, z, S, { cast: false }); ln.rotation.z = Math.PI / 2;
    [['#e9879b', -0.85], ['#f0e6c2', -0.3], ['#7b9ac0', 0.3], ['#8cc7a2', 0.9]].forEach(([c, x], i) => add(box(0.4, 0.44 + (i % 2) * 0.12, 0.03), colM(c), x, y - 0.25 - (i % 2) * 0.06, z, S, { cast: false })); }
  { const g = G(S, -1.2, 0, -6.4); add(cyl(0.07, 0.09, 6.2, 8), colM('#5a4a3c'), 0, 3.1, 0, g); add(box(1.5, 0.08, 0.08), colM('#5a4a3c'), 0.5, 5.7, 0, g, { cast: false }); }
  add(tbox(0.34, 0.42, 1.3, 1), M.woodMid, 1.1, 0.21, 0.4, S);
  for (let i = 0; i < 9; i++) { const sd = i % 2 ? 1 : -1, x = sd * (10 + r() * 70), z = -120 - r() * 70, h = 30 + r() * 55, w = 13 + r() * 9; add(box(w, h, w * 0.8), winM(['#8fa9c4', '#b9c4d0', '#7f95b0'][i % 3], '#dcecf7', '#fff3c9', 6, 14, 40 + i), x, h / 2, z, S, { cast: false }); }
  // market end (z 11 .. 24): gate with a board, bare ground, two houses and trees to the sides
  { const g = G(S, 0, 0, 10.6); for (const sx of [-1, 1]) add(cyl(0.06, 0.07, 4.0, 7), M.bambooG, sx * 1.9, 2.0, 0, g); board(g, 'PASAR', 3.0, 0.82, 0, 3.55, 0.02, { bg: '#fff3c9', fg: '#7a1f1f', border: '#c9302c' }); }
  house(S, -7.6, 15.5, { wall: M.wallG, w: 5, h: 2.7, ry: Math.PI / 2, roofM: M.tin }); house(S, 7.8, 17.5, { wall: M.wallP, w: 5, h: 2.7, ry: -Math.PI / 2 });
  treeRound(S, -5.6, 21.5, 4.4, 2.3); treeRound(S, 5.8, 12.4, 4.6, 2.4, M.leafL); treeRound(S, -6.4, 10.6, 4.2, 2.2, M.leafL);
}
// =============== 10. klinik (a neighbourhood health centre, puskesmas) ===============
{ const S = mkSet('klinik');
  floorT(S, M.grassT, 300, 300, 0, 0, 0, 5);
  floorT(S, M.concrete, 11, 8.5, 0, 1.2, 0.012, 2.6);
  const B = G(S, 0, 0, -5);
  add(tbox(8.4, 3.1, 4.2, 2), M.wallW, 0, 1.55, 0, B); add(box(8.44, 0.85, 4.24), colM('#3f9a6a'), 0, 0.425, 0, B, { cast: false });
  longRoof(B, 8.4, 4.2, 3.1, 1.3, M.tin, 0.6); for (const s of [-1, 1]) { const m = add(gableGeo(4.2, 1.3), M.wallW, s * 4.2, 3.1, 0, B, { cast: false }); m.rotation.y = s * Math.PI / 2; }
  add(box(1.3, 2.1, 0.08), M.door, 0, 1.05, 2.12, B, { cast: false }); add(box(1.6, 0.12, 0.5), M.concrete, 0, 0.06, 2.4, B);
  windowBox(B, -2.7, 1.8, 2.11, 1.2, 1.0); windowBox(B, 2.7, 1.8, 2.11, 1.2, 1.0);
  board(B, 'PUSKESMAS', 2.0, 0.44, 0.22, 2.62, 2.16, { bg: '#eaf6ee', fg: '#1f6b3f', border: '#2f9a5a', back: M.white });
  { const g = G(B, -1.12, 2.62, 2.14); add(box(0.5, 0.5, 0.04), M.white, 0, 0, 0, g, { cast: false }); add(box(0.36, 0.12, 0.05), flatM('#2f9a5a'), 0, 0, 0.01, g, { cast: false }); add(box(0.12, 0.36, 0.05), flatM('#2f9a5a'), 0, 0, 0.01, g, { cast: false }); }
  { const g = G(B, 2.7, 0, 2.75); add(tbox(1.5, 0.07, 0.4, 1), M.woodMid, 0, 0.46, 0, g); for (const sx of [-1, 1]) add(box(0.07, 0.46, 0.34), M.woodDark, sx * 0.62, 0.23, 0, g); }
  treeRound(S, -6.6, -4.5, 4.8, 2.6); treeRound(S, 6.9, -5.5, 5.2, 2.8, M.leafL); bush(S, -3.4, -2.5, 0.6); bush(S, 3.9, -2.4, 0.55); palm(S, -9.5, -9, 7);
  house(S, -12.5, -6.5, { wall: M.wallY, w: 5.2, h: 2.7 }); house(S, 12.8, -6, { wall: M.wallP, w: 5.2, h: 2.7, roofM: M.tin });
}
// =============== Part 5 sets ===============
// ---- 11. pitung (Rumah Si Pitung: a red stilt house by the sea in Marunda, North Jakarta) ----
{ const S = mkSet('pitung');
  floorT(S, M.grassT, 600, 300, 0, 60, 0, 5);
  floorT(S, M.dirtD, 15, 17, 0, -1, 0.012, 4);
  add(box(900, 0.06, 600), colM('#63aecb'), 0, -0.05, -390, S, { cast: false });               // the sea beyond z = -90
  const B = G(S, 0.2, 0, -14), red = colM('#8f3d2b'), dark = colM('#55241a'), cream = colM('#f3ead2');
  for (const x of [-4.2, -2.1, 0, 2.1, 4.2]) for (const z of [-2.2, 0.2, 2.6]) add(box(0.28, 1.7, 0.28), dark, x, 0.85, z, B);
  add(tbox(9.4, 0.24, 6.0, 2), dark, 0, 1.82, 0.2, B);
  add(tbox(8.4, 2.8, 3.6, 2), red, 0, 3.34, -1.0, B);
  for (const x of [-2.9, 2.9]) { add(box(1.5, 1.5, 0.06), cream, x, 3.4, 0.82, B, { cast: false }); add(box(1.2, 1.2, 0.07), M.window, x, 3.4, 0.83, B, { cast: false }); for (const s of [-1, 1]) add(box(0.46, 1.3, 0.05), dark, x + s * 0.93, 3.4, 0.84, B, { cast: false }); }
  add(box(1.5, 2.3, 0.06), cream, 0, 3.09, 0.82, B, { cast: false }); add(box(1.2, 2.1, 0.07), dark, 0, 3.0, 0.83, B, { cast: false });
  for (const x of [-4.5, -1.1, 1.1, 4.5]) add(box(0.18, 2.86, 0.18), cream, x, 3.37, 3.0, B);
  for (const s of [-1, 1]) { add(box(3.4, 0.09, 0.1), cream, s * 2.8, 2.78, 3.0, B, { cast: false }); add(box(3.4, 0.07, 0.08), cream, s * 2.8, 2.1, 3.0, B, { cast: false });
    for (let i = 0; i < 9; i++) add(box(0.07, 0.75, 0.07), cream, s * (1.3 + i * 0.4), 2.4, 3.0, B, { cast: false }); }
  add(tbox(10.6, 0.2, 7.2, 2), dark, 0, 4.86, 0.3, B, { cast: false });
  { const rf = add(hipGeo(2.3), toon({ color: '#a8492f' }), 0, 6.1, 0.3, B); rf.scale.set(7.5, 1, 5.1); }
  for (let i = 0; i < 7; i++) add(tbox(1.7, 0.12, 0.36, 1), dark, 0, 0.14 + i * 0.26, 5.05 - i * 0.3, B);
  for (const s of [-1, 1]) { const rl = add(box(0.08, 0.08, 2.5), cream, s * 0.9, 1.7, 4.15, B, { cast: false }); rl.rotation.x = Math.atan2(1.56, 1.8); }
  reg('pi_plang', signpost(S, ['RUMAH', 'SI PITUNG'], -2.05, -7.6, { H: 2.7, w: 2.2, h: 1.06, ch: 384, bg: '#f6f1de', fg: '#7a1f1f', border: '#7a1f1f' }));
  reg('pi_flag', (() => { const g = G(S, 0.95, 0, -0.06); add(cyl(0.02, 0.022, 2.07, 7), colM('#e4decb'), 0, 1.035, 0, g); add(sph(0.035, 8, 6), colM('#e2be55'), 0, 2.09, 0, g); add(cyl(0.12, 0.15, 0.06, 10), M.woodDark, 0, 0.03, 0, g); mkFlag(g, 0.75, 0.5, 0.395, 1.8, 0, 0.035); return g; })());
  for (const [x, z, h, l] of [[-6.5, -8, 7.5, 0.1], [7.2, -11, 8.5, 0.14], [-9.5, -19, 8, 0.08], [10.5, -4, 6.5, 0.16], [-5.2, -24, 9, 0.1], [12, -24, 8.5, 0.1], [-13, -6, 7, 0.12], [6, -27, 9, 0.06]]) palm(S, x, z, h, l);
  bush(S, -4.6, -8.6, 0.7); bush(S, 4.9, -8.9, 0.65, M.leafL); bush(S, -5.6, -3.2, 0.55, M.leafL); banana(S, 5.6, -4.4, 1.3); banana(S, -7.2, -12.5, 1.4);
  for (const [x, z] of [[-40, -130], [30, -160], [80, -120]]) { const b = add(box(5, 0.8, 1.6), colM('#7a5434'), x, 0.3, z, S, { cast: false }); add(box(0.15, 4, 0.15), colM('#5a3a24'), x, 2.4, z, S, { cast: false }); add(box(0.05, 3, 2.4), colM('#f4efe2'), x + 0.2, 2.6, z, S, { cast: false }); }
}
// ---- 12. tps (a neighbourhood polling station under a tent) ----
{ const S = mkSet('tps');
  floorT(S, M.grassT, 300, 300, 0, 0, 0, 5); floorT(S, M.dirtD, 13, 12, 0, -1.5, 0.012, 4);
  const T_ = G(S, 0, 0, -4.8), steel = colM('#c9ccd2'), blue = colM('#2f6fb0');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.05, 0.05, 3.0, 7), steel, sx * 3.3, 1.5, sz * 1.9, T_);
  { const rf = add(hipGeo(1.25), blue, 0, 3.62, 0, T_); rf.scale.set(5.3, 1, 3.3); }
  for (let i = 0; i < 11; i++) add(box(0.66, 0.42, 0.03), i % 2 ? M.white : blue, -3.3 + i * 0.66, 2.8, 2.1, T_, { cast: false });
  board(T_, 'TPS 01', 2.6, 0.66, 0, 3.62, 2.35, { bg: '#fffdf6', fg: '#c9302c', border: '#c9302c' });
  add(tbox(4.6, 0.07, 0.8, 1), M.woodMid, 0, 0.8, -1.0, T_); for (const sx of [-1, 1]) add(box(0.08, 0.8, 0.7), M.woodDark, sx * 2.1, 0.4, -1.0, T_);
  for (const x of [-1.5, 0, 1.5]) { add(box(1.2, 0.72, 0.04), M.white, x, 1.2, -1.36, T_); for (const s of [-1, 1]) add(box(0.04, 0.72, 0.66), M.white, x + s * 0.6, 1.2, -1.05, T_);
    board(T_, 'BILIK SUARA', 1.02, 0.22, x, 1.36, -1.33, { bg: '#fffdf6', fg: '#1f3a5f', border: '#1f3a5f', bw: 6, back: M.white }); }
  for (let i = 0; i < 16; i++) { const x = -4.5 + i * 0.6, y = 3.16 - 0.3 * Math.sin(Math.PI * i / 15); add(box(0.32, 0.2, 0.012), flatM('#d63b34'), x, y, 2.9, T_, { cast: false }); add(box(0.32, 0.2, 0.012), flatM('#fffdf6'), x, y - 0.2, 2.9, T_, { cast: false }); }
  for (const sx of [-1, 1]) add(cyl(0.04, 0.05, 3.5, 7), M.bambooG, sx * 4.6, 1.75, 2.9, T_);
  house(S, -8.6, -10, { wall: M.wallY, w: 5.2, h: 2.7 }); house(S, 8.8, -11, { wall: M.wallG, w: 5.2, h: 2.7, roofM: M.tin }); house(S, 0.6, -17, { wall: M.wallP, w: 6.4, h: 2.9 });
  treeRound(S, -5.6, -11.5, 4.8, 2.6); treeRound(S, 5.8, -12, 5.2, 2.8, M.leafL); treeRound(S, -12, -3, 5, 2.7, M.leafL); treeRound(S, 12.5, -2, 4.6, 2.5);
  banana(S, -6.4, -4.4, 1.3); bush(S, 5.4, -4.8, 0.6); bush(S, -4.9, -7.6, 0.55, M.leafL); palm(S, 11.5, -17, 7.5);
}
// ---- 13. senayan (the MPR/DPR building: white base with fins, twin green half-domes) ----
{ const S = mkSet('senayan');
  floorT(S, M.grassT, 600, 600, 0, -150, 0, 5);
  floorT(S, M.concrete, 22, 130, 0, -45, 0.012, 2.6); floorT(S, M.concrete, 80, 6, 0, 2.5, 0.013, 2.6);
  const B = G(S, 0, 0, -62), green = toon({ color: '#3f8f6a' });
  add(tbox(34, 1.0, 15, 3), colM('#dedacb'), 0, 0.5, 0, B);
  add(tbox(30, 5.4, 12, 3), M.wallW, 0, 3.7, 0, B);
  for (let i = -9; i <= 9; i++) add(box(0.46, 5.4, 0.7), M.white, i * 1.6, 3.7, 6.25, B);
  add(box(31.6, 0.7, 13.6), M.white, 0, 6.75, 0, B);
  for (const s of [-1, 1]) { const d = add(sph(1, 28, 14), green, s * 4.7, 6.9, 0, B); d.scale.set(7.9, 7.4, 5.5); }
  add(box(0.5, 7.0, 11.4), colM('#e9efe6'), 0, 10.2, 0, B, { cast: false });                    // the white ridge between the two halves
  board(B, 'GEDUNG MPR / DPR', 11.5, 1.35, 0, 4.3, 6.68, { bg: '#f6f1de', fg: '#1f4a2c', border: '#1f4a2c', back: M.white });
  for (let i = 0; i < 8; i++) add(tbox(16 + i * 0.6, 0.2, 0.55, 2), colM('#dedacb'), 0, 0.9 - i * 0.11, 7.9 + i * 0.5, B, { cast: false });
  for (const s of [-1, 1]) for (const z of [-10, -22, -34]) { const g = G(S, s * 7.2, 0, z); add(cyl(0.05, 0.06, 7.6, 8), M.white, 0, 3.8, 0, g); add(sph(0.09, 8, 6), colM('#e2be55'), 0, 7.64, 0, g); mkFlag(g, 1.7, 1.13, s > 0 ? 0.9 : 0.9, 6.9, 0, 0.09); }
  for (const s of [-1, 1]) { for (const z of [-4, -16, -28, -40]) treeRound(S, s * (13.5 + (z % 8 ? 0 : 1.5)), z, 5.4, 3.0, z % 3 ? M.leaf : M.leafL); treeRound(S, s * 24, -52, 7, 3.8); treeRound(S, s * 21, -8, 5.6, 3.1, M.leafL);
    for (let i = 0; i < 7; i++) bush(S, s * 11.4, -1.5 - i * 3.2, 0.7, i % 2 ? M.leafL : M.bush); }
  const TW = [winM('#8fa9c4', '#dcecf7', '#fff3c9', 6, 14, 31), winM('#b9c4d0', '#6f8cab', '#fff3c9', 5, 12, 32)];
  for (const [x, z, h, w] of [[-52, -110, 46, 15], [-34, -128, 62, 14], [44, -116, 54, 16], [62, -134, 70, 15], [-70, -140, 58, 16], [28, -150, 40, 14]]) add(box(w, h, w * 0.8), TW[(x > 0) ? 0 : 1], x, h / 2, z, S, { cast: false });
}
// ---- 14. thamrin (the Bundaran HI roundabout; the parade road runs along x in front of it) ----
{ const S = mkSet('thamrin'), r = P.rng(707);
  floorT(S, M.concrete, 700, 700, 0, -150, 0, 2.6);
  floorT(S, M.asphalt, 700, 9.2, 0, 0.5, 0.012, 4);
  for (let x = -90; x <= 90; x += 5) add(box(2.2, 0.012, 0.16), flatM('#f4f1e6'), x, 0.024, 3.0, S, { cast: false });
  for (const z of [-4.2, 5.2]) add(tbox(700, 0.18, 0.3, 2), colM('#d9d6cc'), 0, 0.09, z, S, { cast: false });
  const R = G(S, 0, 0, -18), stone = colM('#ece7d9');
  add(cyl(8.6, 8.8, 0.55, 44), colM('#e4dfd0'), 0, 0.275, 0, R); add(cyl(8.1, 8.1, 0.57, 44), colM('#5fb4d8'), 0, 0.285, 0, R, { cast: false });
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.2, hh = 2.2 + (i % 2) * 0.9; add(cyl(0.02, 0.15, hh, 6), flatM('#eaf7ff'), Math.cos(a) * 5.6, 0.55 + hh / 2, Math.sin(a) * 5.6, R, { cast: false }); }
  for (const s of [-1, 1]) add(tbox(1.0, 12, 1.5, 2), stone, s * 0.8, 6.5, 0, R);
  add(box(3.8, 0.5, 2.6), stone, 0, 12.75, 0, R);
  for (const s of [-1, 1]) { const g = G(R, s * 0.75, 13.0, 0.3); add(cyl(0.2, 0.32, 2.0, 8), M.bronze, 0, 1.0, 0, g); add(sph(0.32, 10, 8), M.bronze, 0, 2.3, 0, g);
    const arm = add(cyl(0.08, 0.1, 1.4, 6), M.bronze, s * 0.55, 2.25, 0, g); arm.rotation.z = -s * 0.7; if (s > 0) add(sph(0.24, 8, 6), M.bronze, 1.08, 2.9, 0, g); }
  const TW = [winM('#8fa9c4', '#dcecf7', '#fff3c9', 6, 14, 21), winM('#b9c4d0', '#6f8cab', '#fff3c9', 5, 12, 22), winM('#7f95b0', '#cfe2f2', '#ffe9a8', 7, 16, 23), winM('#cdbfa8', '#7c8fa6', '#fff3c9', 5, 11, 24)];
  for (let i = 0; i < 30; i++) { const x = -175 + i * 12 + r() * 5, z = -44 - r() * 60 - (Math.abs(x) < 24 ? 30 : 0), h = 30 + r() * 64, w = 12 + r() * 8; add(box(w, h, w * 0.8), TW[i % 4], x, h / 2, z, S, { cast: false }); }
  const UM = ['#d63b34', '#fffdf6', '#f4c531', '#d63b34', '#fffdf6'];
  for (let i = 0; i < 28; i++) { const x = -81 + i * 6; add(cyl(0.03, 0.035, 5.2, 6), colM('#d9d2c0'), x, 2.6, -4.7, S); add(box(0.62, 3.3, 0.02), flatM(UM[i % 5]), x + 0.34, 3.5, -4.7, S, { cast: false }); }
  for (let i = 0; i < 14; i++) { const x = -84 + i * 12; if (Math.abs(x) > 15) treeRound(S, x, -8.2, 4.6, 2.4, i % 2 ? M.leaf : M.leafL); if (i % 2) { add(cyl(0.06, 0.08, 5.0, 8), colM('#4a5058'), x + 6, 2.5, -4.9, S); add(box(0.9, 0.07, 0.1), colM('#4a5058'), x + 6, 4.96, -4.5, S, { cast: false }); } }
  { const K = G(S, 0, 0, 0.6); reg('h_kereta', K);
    const redM = colM('#b8282b'), gold = colM('#e2be55'), dk = colM('#3a2a24'), crm = colM('#fffdf6'), deep = colM('#7a1f1f');
    add(box(3.0, 0.1, 0.5), dk, 0.15, 0.62, 0, K);
    add(box(2.0, 0.12, 1.2), dk, -0.3, 0.76, 0, K);
    for (const sz of [-1, 1]) { add(box(2.0, 0.6, 0.06), redM, -0.3, 1.1, sz * 0.6, K); add(box(2.08, 0.07, 0.1), gold, -0.3, 1.42, sz * 0.6, K, { cast: false }); add(box(2.08, 0.06, 0.1), gold, -0.3, 0.82, sz * 0.6, K, { cast: false });
      for (let i = 0; i < 5; i++) add(box(0.36, 0.24, 0.02), i % 2 ? redM : crm, -1.1 + i * 0.4, 1.16, sz * 0.635, K, { cast: false }); }
    for (const sx of [-1.3, 0.7]) add(box(0.06, 0.6, 1.2), redM, sx, 1.1, 0, K);
    add(box(0.8, 0.5, 1.06), deep, 1.14, 1.0, 0, K); add(box(0.86, 0.06, 1.12), gold, 1.14, 1.27, 0, K, { cast: false });
    { const d = add(box(0.07, 0.8, 1.1), redM, 1.62, 1.1, 0, K); d.rotation.z = -0.22; }
    const wheel = (name, x, z, R_) => { const w = G(K, x, R_, z); reg(name, w); add(new THREE.TorusGeometry(R_ - 0.05, 0.05, 6, 24), dk, 0, 0, 0, w);
      for (let i = 0; i < 4; i++) { const sp = add(box(2 * R_ - 0.12, 0.05, 0.04), gold, 0, 0, 0, w, { cast: false }); sp.rotation.z = i * Math.PI / 4; }
      add(cyl(0.09, 0.09, 0.14, 10), gold, 0, 0, 0, w).rotation.x = Math.PI / 2; };
    wheel('h_w0', -0.85, 0.72, 0.62); wheel('h_w1', -0.85, -0.72, 0.62); wheel('h_w2', 1.0, 0.72, 0.46); wheel('h_w3', 1.0, -0.72, 0.46);
    for (const sz of [-1, 1]) { const sh = add(cyl(0.035, 0.035, 2.6, 6), dk, 2.9, 0.98, sz * 0.46, K); sh.rotation.z = Math.PI / 2; }
    for (const sx of [-1.3, 0.7]) for (const sz of [-1, 1]) add(sph(0.09, 8, 6), gold, sx, 1.5, sz * 0.6, K, { cast: false });
  }
}
// ---- 15. istana (Istana Merdeka: white palace, six columns, the flag on the lawn) ----
{ const S = mkSet('istana'), wh = M.white, base = colM('#e6e1d2');
  floorT(S, M.grassT, 700, 700, 0, -150, 0, 5);
  floorT(S, M.concrete, 6.5, 84, 0, -8, 0.012, 2.6); floorT(S, M.concrete, 70, 5, 0, 2.5, 0.013, 2.6);
  const B = G(S, 0, 0, -38);
  add(tbox(32, 1.3, 11, 3), base, 0, 0.65, 0, B);
  add(tbox(30, 7.6, 9, 3), M.wallW, 0, 5.1, 0, B);
  add(tbox(31.2, 1.1, 10.2, 3), wh, 0, 9.45, 0, B); add(box(31.8, 0.3, 10.8), wh, 0, 10.15, 0, B);
  for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; add(cyl(0.44, 0.5, 6.3, 16), wh, x, 4.45, 6.6, B); add(box(1.2, 0.28, 1.2), wh, x, 7.74, 6.6, B); add(box(1.2, 0.28, 1.2), wh, x, 1.44, 6.6, B); }
  add(tbox(17.4, 1.5, 3.4, 3), wh, 0, 8.63, 5.6, B); add(box(18, 0.3, 4.0), wh, 0, 9.5, 5.6, B);
  add(tbox(17.4, 1.3, 3.4, 3), base, 0, 0.65, 5.9, B);
  for (let i = 0; i < 6; i++) add(tbox(12 + i * 0.5, 0.22, 0.5, 2), colM('#dedacb'), 0, 1.19 - i * 0.22, 7.85 + i * 0.5, B, { cast: false });
  for (const x of [-6, -3, 0, 3, 6]) { add(box(1.5, 4.2, 0.08), wh, x, 3.4, 4.52, B, { cast: false }); add(box(1.2, 3.9, 0.09), x ? M.window : M.door, x, 3.3, 4.53, B, { cast: false }); }
  for (const x of [-13, -10.6, 10.6, 13]) windowBox(B, x, 5.2, 4.51, 1.3, 3.0);
  reg('i_papan', board(B, 'ISTANA MERDEKA', 8.4, 0.95, 0, 8.63, 7.34, { bg: '#f6f1de', fg: '#7a1f1f', border: '#c9a44a', back: wh }));
  reg('i_flag', (() => { const g = G(S, -3.6, 0, -9.5); add(cyl(0.06, 0.08, 10, 8), wh, 0, 5, 0, g); add(sph(0.11, 8, 6), colM('#e2be55'), 0, 10.05, 0, g); add(tbox(1, 0.4, 1, 1), M.concrete, 0, 0.2, 0, g); mkFlag(g, 2.2, 1.47, 1.16, 9.1, 0, 0.11); return g; })());
  for (const s of [-1, 1]) { for (const z of [-5, -14, -23]) palm(S, s * 5.4, z, 8.5, 0.05); treeRound(S, s * 11, -12, 6, 3.2); treeRound(S, s * 15.5, -26, 6.5, 3.4, M.leafL); treeRound(S, s * 20, -8, 5.6, 3); treeRound(S, s * 13, 7, 5, 2.7, M.leafL);
    for (let i = 0; i < 7; i++) bush(S, s * 3.9, -1.5 - i * 2.6, 0.6, i % 2 ? M.leafL : M.bush); }
}
for (const k in OBJ) { const o = OBJ[k]; o.userData.base = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone(), v: o.visible }; }

// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep || '#3f7f86'); waterU.shal.value.set(L.waterShal || '#7fc0b4'); waterU.glint.value.set(L.glint || '#f2fbf6');
  for (const m of UNLIT) m.color.set(L.unlit || '#ffffff');
  for (const c of clouds) { c.visible = L.cloud !== 'none'; c.material.color.set(L.cloud && L.cloud !== 'none' ? L.cloud : '#ffffff'); }
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  const on = S.sets || [];
  for (const k in SETS) SETS[k].visible = on.includes(k);
  const E = S.obj || {};
  for (const k in OBJ) {
    const o = OBJ[k], b = o.userData.base, e = E[k];
    o.position.copy(b.p); o.rotation.copy(b.r); o.scale.copy(b.s); o.visible = b.v;
    if (!e) continue;
    if (e.p) o.position.set(e.p[0], e.p[1], e.p[2]);
    if (e.dp) { o.position.x += e.dp[0]; o.position.y += e.dp[1]; o.position.z += e.dp[2]; }
    if (e.r) o.rotation.set(e.r[0], e.r[1], e.r[2]);
    if (e.dr) { o.rotation.x += e.dr[0]; o.rotation.y += e.dr[1]; o.rotation.z += e.dr[2]; }
    if (e.v !== undefined) o.visible = !!e.v;
    if (e.s !== undefined) { if (e.s < 0.02) o.visible = false; else o.scale.multiplyScalar(e.s); }
  }
  // the family home: wall variant, pop-in scale, demolition (gusur 0..1)
  { const R = RUMAH, k = Math.min(1, Math.max(0, S.gusur || 0)), e = k * k, sc = S.rumahS ?? 1;
    R.g.visible = sc > 0.02; R.g.scale.setScalar(Math.max(sc, 0.02));
    const mat = R.mats[(S.rumahV || 0) % R.mats.length]; for (const m of R.walls) m.material = mat;
    R.left.rotation.z = e * 1.45; R.right.rotation.z = -e * 1.45; R.back.rotation.x = -e * 1.4; R.front.rotation.x = -e * 1.32;
    R.roof.position.y = R.h - e * (R.h - 0.42); R.roof.rotation.set(e * 0.12, 0, e * 0.2);
    R.jemuran.visible = !(k > 0.5); }
  for (const fl of FLAGS) {
    const pa = fl.geometry.attributes.position, b = fl.userData.cloth, w = fl.userData.w, amp = fl.userData.amp;
    for (let i = 0; i < pa.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], t = (x + w / 2) / w; pa.setZ(i, Math.sin(f * 0.2 - x * 4.4 + y * 1.2) * amp * (0.25 + t)); }
    pa.needsUpdate = true;
  }
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
