// Engine: 3D toon world (three.js, headless SwiftShader) + painted 2D cards + 2D overlay compositor.
// Shots come from story.js (parts/story_*.js); 3D sets (sets/*.js) are built lazily and only the active one is visible.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt } from './story.js';
import { lightFor } from './lights.js';
import { SETS } from './sets/index.js';
import { makeCtx } from './sets/ctx.js';
import { WORDS } from './words_data.js';

const OW = 1080, OH = 1920;                       // output size (always)
const Q = new URLSearchParams(location.hash.slice(1));
const SC = +(Q.get('s') || 1);                    // 3D render scale (dev stills: #s=0.5)
const W = Math.round(OW * SC), H = Math.round(OH * SC);
const out = document.getElementById('c'); out.width = OW; out.height = OH; const og = out.getContext('2d');
const buf = document.createElement('canvas'); buf.width = OW; buf.height = OH; const bg_ = buf.getContext('2d');
const glc = document.createElement('canvas');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// ---------- ink / normal-depth contract ----------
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

// ---------- sky + lights ----------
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
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- sets (lazy) ----------
const ctx3 = makeCtx({ THREE, scene, P, T, renderer, NOINK: 'noink' });
const built = {};
const ensureSet = (name) => {
  if (built[name]) return built[name];
  const mod = SETS[name] || SETS.blank, holder = new THREE.Group(); ctx3.holder(holder);   // everything a set adds lands in its own holder
  const s = mod.build(ctx3) || {}; ctx3.holder(scene);
  if (s.group && s.group !== holder) holder.add(s.group);
  s.group = holder; holder.visible = false; scene.add(holder); built[name] = s; return s;
};

// ---------- cards & panels: cached textures + pooled meshes ----------
const CW = 1200, CH = 2000, CM = 2.25;           // card canvas px at res 1 (design 600x1000), card height in metres
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const panelGeo = new THREE.PlaneGeometry(1, 1);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
const texCache = new Map(); let texPx = 0; const TEX_BUDGET = 140e6; let frameNo = 0;
const getTex = (a) => {
  const isPanel = a.kind === 'panel', res = a.res ?? 1;
  const kk = (isPanel ? 'P' + (a.px || 512) : 'C' + res) + '|' + a.key;
  let e = texCache.get(kk);
  if (!e) {
    const cw = isPanel ? (a.px || 512) : Math.round(CW * res), ch = isPanel ? Math.round((a.px || 512) * a.h / a.w) : Math.round(CH * res);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
    if (isPanel) a.draw(g, cw, ch);
    else { g.setTransform(cw / 600, 0, 0, ch / 1000, 0, 0); a.draw(new T.Pen(g)); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    e = { c, t, px: cw * ch, nd: null, depth: null }; texCache.set(kk, e); texPx += e.px;
  }
  e.last = frameNo; return e;
};
const evict = () => {
  if (texPx <= TEX_BUDGET) return;
  const arr = [...texCache.entries()].filter(([, e]) => e.last < frameNo).sort((a, b) => a[1].last - b[1].last);
  for (const [k, e] of arr) { if (texPx <= TEX_BUDGET * 0.8) break; e.t.dispose(); texCache.delete(k); texPx -= e.px; }
};
class Sprite {
  constructor() {
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.castShadow = true;
    this.mesh.userData.nd = cardNd(null); this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.mesh.visible = this.blob.visible = false;
  }
}
const sprites = []; const getSprite = (i) => sprites[i] || (sprites[i] = new Sprite());
const GROUND_DEFAULT = 0;
function drawActors(list, cam, S) {
  sprites.forEach((s) => { s.mesh.visible = s.blob.visible = false; });
  list.forEach((a, i) => {
    if (!a) return;
    const sp = getSprite(i), e = getTex(a), isPanel = a.kind === 'panel';
    sp.mesh.geometry = isPanel ? panelGeo : cardGeo;
    sp.mat.map = e.t; sp.mesh.userData.nd.uniforms.map.value = e.t; sp.mesh.customDepthMaterial.map = e.t;
    sp.mesh.visible = true; sp.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1, fl = a.flip ? -1 : 1;
    if (isPanel) {
      sp.mesh.scale.set(a.w * s * fl, a.h * s, 1);
      if (a.bb !== false) sp.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
      else sp.mesh.rotation.set(a.rx || 0, a.ry || 0, a.rz || 0, 'YXZ');
    } else {
      sp.mesh.scale.set(s * fl * (a.sx || 1), s * (a.sy || 1), s);
      sp.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    }
    sp.mat.color.set(a.tint || '#ffffff'); sp.mat.opacity = a.alpha ?? 1;
    sp.mesh.castShadow = a.shadow !== false && !isPanel ? true : !!a.shadow;
    sp.mesh.renderOrder = a.order || 2;
    const gy = a.ground ?? GROUND_DEFAULT;
    if (!isPanel && a.blob !== false && a.y - gy < 0.6) { sp.blob.visible = true; sp.blob.position.set(a.x, gy + 0.02, a.z); sp.blob.scale.set(0.95 * s * (a.sx || 1), 0.6 * s, 1); }
  });
}

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 0, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtDof = new THREE.WebGLRenderTarget(Math.ceil(W / 2), Math.ceil(H / 2), { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: VS,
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
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
// depth of field in two cheap passes: (1) gather at HALF resolution, (2) full-res mix of sharp and blurred by circle of confusion
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, blur: { value: rtDof.texture } };
const COC = `float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }`;
const dofGather = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv; ${COC}
  void main(){
    float c0 = coc(vUv);
    if (c0 < .6) { gl_FragColor = vec4(texture2D(src, vUv).rgb, 1.); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<28;i++){ float fi = float(i); float r = sqrt((fi+.5)/28.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = vec4(acc/max(wsum,1e-3), 1.); }` }));
const dofMix = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: VS,
  fragmentShader: `uniform sampler2D src, nd, blur; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv; ${COC}
  void main(){
    vec3 sharp = texture2D(src, vUv).rgb;
    if (cinf < .5) { gl_FragColor = linearToOutputTexel(vec4(sharp, 1.)); return; }
    float c0 = coc(vUv); float k = smoothstep(.5, 3.0, c0);
    gl_FragColor = linearToOutputTexel(vec4(mix(sharp, texture2D(blur, vUv).rgb, k), 1.)); }` }));
dofMix.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  renderer.setClearColor(L.fog, 1);
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (!o.visible) return;
      o.material = o.userData.nd || ndMat;
    } else {
      if (o.userData.mat0) o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};
const shakeAt = (f, k) => [Math.sin(f * 2.3 + 1) * 0.6 + Math.sin(f * 5.1) * 0.4, Math.sin(f * 2.9 + 2) * 0.6 + Math.sin(f * 4.3 + 1) * 0.4, Math.sin(f * 3.7) * 0.5 + Math.sin(f * 6.1 + 3) * 0.5].map((v) => v * k);

/** render the 3D part of frame f into glc (returns false when the shot is a pure-2D one) */
function render3D(S, f, lf) {
  const L = lightFor(S, lf, f);
  applyLight(L);
  const C = S.cam ? S.cam(lf, f, S) : { pos: [0, 2, 10], look: [0, 1.5, 0], fov: 40 };
  const sh = C.shake ? shakeAt(f, C.shake) : [0, 0, 0];
  camera.position.set(C.pos[0] + sh[0] * 0.12, C.pos[1] + sh[1] * 0.12, C.pos[2] + sh[2] * 0.12); camera.up.set(0, 1, 0); camera.lookAt(C.look[0], C.look[1], C.look[2]);
  camera.rotateZ(rx((C.roll || 0) + sh[2] * 0.6));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  for (const k in built) built[k].group.visible = false;
  const set = ensureSet(S.set || 'blank'); set.group.visible = true;
  const Wst = S.world ? S.world(lf, f, S) : {};
  if (set.update) set.update(Wst || {}, lf, f, S);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...(S.actors ? S.actors(lf, f, S) : []), ...(S.fx ? S.fx(lf, f, S) : [])], camera, S);
  sky.visible = S.sky !== false; sky.position.copy(camera.position);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(L.fog, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  // ink + grade
  const D = S.dof ? S.dof(lf, f, S, C) : { focus: 10, cinf: 0 };
  inkU.px.value = Math.max(1.3, 2.5 * SC); inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = (D.cinf || 0) * SC; dofU.near.value = D.near ?? 1;
  if (dofU.cinf.value >= 0.5) { renderer.setRenderTarget(rtDof); renderer.render(dofGather, fsCam); }
  renderer.setRenderTarget(null); renderer.render(dofMix, fsCam);
}

// ---------- captions (UPPERCASE, 2-3 word chunks, like the series) ----------
const CHUNKS = (() => {
  const ch = []; let cur = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 3 || (cur.text + ' ' + w.w).length > 22 || /[.,?!]["”]?$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line);
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .5 ? n.s : c.e + .25; });
  return ch;
})();
const capText = (s) => s.toUpperCase().replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
function drawCaption(g, t) {
  const c = CHUNKS.find((c) => t >= c.s && t < c.e); if (!c) return;
  const k = clamp((t - c.s) / .1); const sc = .82 + .18 * backOut(k);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(540, 1472); g.scale(sc, sc);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 5;
  const cs = capText(c.text); g.font = '700 70px Poppins'; const fz = Math.min(70, 70 * 960 / Math.max(1, g.measureText(cs).width)); text(g, cs, 0, 0, fz, '#fff', '#111', 11, 'Poppins', 700);
  g.shadowColor = 'transparent'; text(g, cs, 0, 0, fz, '#fff', '#111', 0, 'Poppins', 700);
  g.restore();
}

// ---------- compositor: 3D (or flat bg) + overlay, whip transitions, captions, fade ----------
function blit(src, dx, blur) {
  const n = blur > 2 ? 15 : 1;
  og.save(); og.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; og.globalAlpha = 1 / (k + 1); const x = dx + off; og.drawImage(src, x, 0); if (x > 0) og.drawImage(src, x - OW, 0); if (x < 0) og.drawImage(src, x + OW, 0); }
  og.restore();
}
window.renderFrame = (f) => {
  f = Math.max(0, Math.min(TOTAL - 1, f | 0)); frameNo++;
  const S = shotAt(f), lf = f - S.a, t = f / 30;
  bg_.setTransform(1, 0, 0, 1, 0, 0); bg_.globalAlpha = 1; bg_.globalCompositeOperation = 'source-over'; bg_.filter = 'none';
  if (S.skip3d) { bg_.fillStyle = '#000'; bg_.fillRect(0, 0, OW, OH); bg_.save(); if (S.bg) S.bg(bg_, lf, f, S); bg_.restore(); }
  else {
    render3D(S, f, lf);
    bg_.imageSmoothingEnabled = true; bg_.imageSmoothingQuality = 'high'; bg_.drawImage(glc, 0, 0, OW, OH);
  }
  if (S.ov) { bg_.save(); bg_.setTransform(1, 0, 0, 1, 0, 0); S.ov(bg_, lf, f, S); bg_.restore(); }
  // whip transitions (6 frames each side)
  const WT = 6; let dx = 0, blur = 0;
  const next = SHOTS[S.index + 1], prev = SHOTS[S.index - 1];
  if (S.tr === 'whip' && next && f > S.b - WT) { const p = easeIn((f - (S.b - WT)) / WT); dx = -p * 420; blur = p * 260; }
  if (prev && prev.tr === 'whip' && f < S.a + WT) { const p = 1 - easeOut((f - S.a) / WT); dx = p * 420; blur = p * 260; }
  og.setTransform(1, 0, 0, 1, 0, 0); og.globalAlpha = 1; og.fillStyle = '#000'; og.fillRect(0, 0, OW, OH);
  blit(buf, dx, blur);
  if (!S.noCaption) drawCaption(og, t);
  if (f > TOTAL - 16) { og.save(); og.setTransform(1, 0, 0, 1, 0, 0); og.fillStyle = `rgba(0,0,0,${clamp((f - (TOTAL - 16)) / 14)})`; og.fillRect(0, 0, OW, OH); og.restore(); }
  return true;
};
window.grab = (q = .93) => out.toDataURL('image/jpeg', q);
window.TOTAL = TOTAL; window.SHOTS_INFO = SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set }));
await document.fonts.load('700 40px Poppins');
window.ready = true;
