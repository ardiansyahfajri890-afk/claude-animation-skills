// Build context handed to every set's build(ctx): materials + helpers + prop kit (ctx.k).
import * as P2 from './paint2.js';
import { makeKit } from './kit.js';
export const makeCtx = ({ THREE, scene, P, T, NOINK }) => {
  const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
  const texM = (c, rx = 1, ry = 1, color = '#ffffff') => toon({ map: P.tex(c, rx, ry), color });
  const cache = {};
  /** cached flat toon colour material */
  const mat = (color, opts = {}) => { const k = color + JSON.stringify(opts); return cache[k] || (cache[k] = toon({ color, ...opts })); };
  const M = {
    grass: texM(P.grass(6)), dirt: texM(P.dirt(7)), plaster: texM(P.plaster(8)), plaster2: texM(P.plaster(18, 28)),
    roof: texM(P.roof(9)), marble: texM(P.marble(10)), marbleTop: toon({ color: '#ece2cf' }), stone: texM(P.stone(4)), plank: texM(P.planks(1)),
    beam: texM(P.beam(2)), wood: toon({ color: '#7a5434' }), trunk: toon({ color: '#6a4a32' }), iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }),
    asphalt: texM(P2.asphalt()), concrete: texM(P2.concrete()), brick: texM(P2.brick()), woodFloor: texM(P2.woodFloor()), tiles: texM(P2.tiles()), sand: texM(P2.sand()),
    white: toon({ color: '#f4f1e8' }), red: toon({ color: '#d62f33' }), glass: toon({ color: '#79b1d4' }), steel: toon({ color: '#9aa3ae' }), black: toon({ color: '#26262c' }),
  };
  let cur = scene;
  const add = (geo, m, x = 0, y = 0, z = 0, parent = cur, opts = {}) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = opts.cast ?? true; o.receiveShadow = opts.receive ?? true; parent.add(o); return o; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
  /** box with world-scaled UVs (one texture tile per `t` metres) */
  const tbox = (w, h, d, t = 2) => {
    const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
    return g;
  };
  /** static canvas texture: draw(g, w, h) */
  const panelTex = (draw, w = 512, h = 512) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const ctx = { cur: () => cur, holder: (g) => { cur = g; }, THREE, scene, P, P2, T, toon, texM, mat, M, add, box, tbox, uvScale, grad, panelTex, rng: P.rng, rx: (d) => d * Math.PI / 180, NOINK };
  ctx.k = makeKit(ctx);
  return ctx;
};
