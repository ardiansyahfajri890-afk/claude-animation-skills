// ============ Gibran series additions (appended after cast.js -> toon.js) ============
// Gibran's stencil face (traced with OpenCV contours + approxPolyDP from ref/gibran_face_stencil_ref.jpg, 329x343 px):
// Lb/Rb = brows, Le/Re = eyes (lid + pupil), Ns = nose/nostrils, Mu = upper lip, Ml = lower lip.
const GF_RAW = {
  Lb: [155,64,149,59,128,53,112,46,104,46,89,51,55,67,50,72,41,91,39,113,42,115,50,104,61,96,99,82,121,79,147,79,154,81,156,71],
  Rb: [263,54,253,46,236,39,227,37,212,39,199,48,178,69,180,93,183,96,201,80,222,70,247,68,264,72,265,64],
  Le: [136,110,128,102,109,100,68,117,59,122,55,128,61,132,91,135,101,133,86,128,84,123,91,118,110,119,119,111,134,122,136,120],
  Re: [202,104,207,105,214,100,219,104,228,105,237,96,239,96,245,100,245,103,238,109,230,112,243,114,250,111,261,100,245,88,229,84,220,84,205,91],
  Ns: [221,204,204,199,193,209,190,209,173,203,148,215,144,221,150,228,155,230,164,229,183,221,195,224,205,224,210,222,216,216,221,208],
  Mu: [249,276,245,262,238,252,235,251,229,259,208,252,194,262,184,262,176,258,169,258,149,273,140,277,133,277,130,282,137,286,150,286,168,276,191,279,210,273,222,276,233,276,239,271,241,271,247,278],
  Ml: [228,287,194,290,180,296,164,299,161,303,167,305,185,305,202,299,213,299,223,295],
};
const GF = (() => {
  const sub = (a) => { const o = []; for (let i = 0; i < a.length; i++) { const P = a[i], Q = a[(i + 1) % a.length]; o.push([0.75 * P[0] + 0.25 * Q[0], 0.75 * P[1] + 0.25 * Q[1]], [0.25 * P[0] + 0.75 * Q[0], 0.25 * P[1] + 0.75 * Q[1]]); } return o; };
  const R = {};
  for (const k in GF_RAW) {
    const f = GF_RAW[k]; let pts = []; for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i + 1]]);
    pts = sub(sub(pts));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    R[k] = { pts, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hw: (x1 - x0) / 2, top: y0, bot: y1 };
  }
  return R;
})();
const GF_TOP = 37, GF_BOT = 306, GF_X0 = 156, GF_MX = 190, GF_MHW = 60, GF_SEAM = 288;
/** where the stencil sits on the head (px from head centre): top of brows, bottom of lower lip, px per stencil px sideways */
const GF_LAY = { std: { top: -30, bot: 90, kx: 0.6 }, hair: { top: -24, bot: 92, kx: 0.58 }, peci: { top: -16, bot: 92, kx: 0.55 } };
const gibFace = (p, cx, hc, W, expr, facing, look, lid, lay, skin) => {
  const F = FACE[expr] || FACE.neutral, u = W / 100, kx = lay.kx, ky = (lay.bot - lay.top) / (GF_BOT - GF_TOP), mir = facing < 0, lv = Math.min(1, lid);
  const fcx = cx + 7 * u * facing, c = (u * 0.62) / ky;
  const M = (x, y) => [fcx + ((mir ? 2 * GF_X0 - x : x) - GF_X0) * kx, hc + lay.top + (y - GF_TOP) * ky];
  const MP = (a) => a.map(([x, y]) => M(x, y));
  const draw = (pts, fn, fill = INK) => p.poly(pts.map(([x, y]) => { const q = fn ? fn(x, y) : [x, y]; return M(q[0], q[1]); }), fill, 0);
  const scr = (s) => (mir ? -s : s);
  // eyes
  const eyeFn = (E, kind) => {
    const happy = kind === "happy" || kind === "squeeze";
    let o = { dot: 1.25, small: 1.1, lid: 0.9, slit: 0.55, dash: 0.2, happy: 0.6, squeeze: 0.5 }[kind] ?? 1;
    if (!happy) o += (0.2 - o) * lv;
    const arch = kind === "happy" ? 10 : kind === "squeeze" ? 14 : 0;
    const piv = happy ? E.cy + 5 : E.top + (E.cy - E.top) * Math.max(0, 1 - o);
    return (x, y) => { const a = (x - E.cx) / E.hw; return [x + look * 8, piv + (y - piv) * o - arch * (1 - a * a)]; };
  };
  for (const [key, s] of [["Le", -1], ["Re", 1]]) {
    const E = GF[key]; let kind = F.eye[(facing ? scr(s) === facing : scr(s) > 0) ? 1 : 0];
    if (kind === "shock" || kind === "spiral") {
      const k2 = eyeKind(kind, lid);
      if (k2 === "dash") kind = "dash";
      else { const [ex, ey] = M(E.cx, E.cy); eye(p, k2, ex, ey + 2 * u, u * 0.78, scr(s), look, skin); continue; }
    }
    draw(E.pts, eyeFn(E, kind));
  }
  // brows: inner/outer tilt from the preset
  const [dI, dO] = F.brow;
  const browFn = (B, inner) => (x, y) => { const a = (x - B.cx) / B.hw, t = (a * inner + 1) / 2; return [x, y + (dO + (dI - dO) * t) * c]; };
  draw(GF.Lb.pts, browFn(GF.Lb, 1));
  draw(GF.Rb.pts, browFn(GF.Rb, -1));
  draw(GF.Ns.pts);
  // mouth: both lips bend with the preset's smile curve; open mouths part the lips
  const mk = F.mouth;
  const lift = { frown: -18, smirk: 16, smile: 18, smileWide: 28, grin: 16, laugh: 18, teeth: 8, lick: 16 }[mk] ?? 0;
  const open = { grin: 14, laugh: 30, teeth: 18, lick: 10 }[mk] || 0, sxm = mk === "smileWide" ? 1.08 : 1;
  const bend = (x, y, low) => {
    const a = (x - GF_MX) / GF_MHW;
    let yy = y - (mk === "smirk" ? lift * (a > 0 ? a * a : -0.3 * a * a) : lift * a * a);
    if (mk === "wave") yy += 6 * Math.sin(a * 5.5);
    if (open) yy += low ? open * 0.65 : -open * 0.35;
    return [GF_MX + (x - GF_MX) * sxm, yy];
  };
  if (mk === "o" || mk === "O") {
    const big = mk === "O", rx = big ? 30 : 18, ry = big ? 36 : 20, mx = GF_MX - 2, my = GF_SEAM - 6 + (big ? 6 : 0);
    p.poly(MP(ellPts(mx, my, rx, ry, 0, 360, 0, 28)), INK, 0);
    p.poly(MP(ellPts(mx, my, rx * 0.55, ry * 0.62, 0, 360, 0, 28)), MOUTH, 0);
    return;
  }
  if (open) {
    const ip = [];
    for (let x = 136; x <= 244; x += 12) ip.push(bend(x, 283 - 4 * Math.cos((x - GF_MX) / 60), false));
    for (let x = 236; x >= 144; x -= 12) ip.push(bend(x, 292 + 3 * Math.cos((x - GF_MX) / 50), true));
    const ipp = MP(ip);
    p.poly(ipp, MOUTH, 2 * u);
    p.clip(ipp, () => {
      if (mk !== "lick") { const top0 = 282 - open * 0.35; p.poly(MP([[120, top0 - 10], [260, top0 - 10], [260, top0 + (mk === "teeth" ? 20 : 8)], [120, top0 + (mk === "teeth" ? 20 : 8)]]), WHITE, 0); }
      if (mk === "laugh" || mk === "lick") p.poly(MP(ellPts(GF_MX + 2, 296 + open * 0.6, 30, 12, 0, 360, 0, 24)), TONGUE, 0);
    });
  }
  draw(GF.Mu.pts, (x, y) => bend(x, y, false));
  draw(GF.Ml.pts, (x, y) => bend(x, y, true));
};

/** mohawk: shaved (stubble) sides + a tall spiky crest along the middle of the head */
const mohawkOn = (p, H, cx, hc, light, ow, u, col = "#1c1618", tip = null) => {
  // short stubble dots on the shaved sides
  for (let i = 0; i < 26; i++) { const ang = Math.PI * (1.12 + 0.76 * ((i * 0.618) % 1)), rr = 0.82 + 0.12 * ((i * 0.37) % 1); p.dot(cx + Math.cos(ang) * H.a * rr, hc - H.b * 0.1 + Math.sin(ang) * H.b * rr, 1.3 * u, "#4a3a36"); }
  const n = 7, a0 = 1.38 * Math.PI, a1 = 1.62 * Math.PI, base = [], pts = [];
  for (let i = 0; i <= n; i++) { const ang = a0 + (a1 - a0) * i / n; base.push([cx + Math.cos(ang) * H.a * 1.0, hc + Math.sin(ang) * H.b * 1.0]); }
  for (let i = 0; i <= n; i++) {
    pts.push(base[i]);
    if (i < n) { const m = [(base[i][0] + base[i + 1][0]) / 2, (base[i][1] + base[i + 1][1]) / 2], t = (i + 0.5) / n, h = (0.6 + 0.5 * Math.sin(Math.PI * t)) * H.b, lean = (t - 0.5) * 0.5 * H.a; pts.push([m[0] + lean + 3 * u, m[1] - h]); }
  }
  for (let i = n; i >= 0; i--) { const ang = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(ang) * H.a * 0.9, hc + Math.sin(ang) * H.b * 0.88]); }
  p.shadedFill(pts, col, mul(col, [0.6, 0.6, 0.7]), light, 0.3 * H.a, 0.3);
  if (tip) p.clip(pts, () => p.poly([[cx - H.a, hc - 3 * H.b], [cx + H.a, hc - 3 * H.b], [cx + H.a, hc - 1.75 * H.b], [cx - H.a, hc - 1.75 * H.b]], tip, 0));
  p.inkRing(pts, ow * 0.85, thickAngle(light));
};
/** neat short side-parted hair (Gibran today): a smooth dark cap with a parting line */
const neatHairOn = (p, H, cx, hc, light, ow, u, col = "#1c1618", facing = 0) => {
  const cap = ellPts(cx, hc - H.b * 0.05, H.a * 1.03, H.b * 1.04, 190, 350, 0, 40);
  cap.push([cx + H.a * 0.96, hc - H.b * 0.34], [cx + H.a * 0.5, hc - H.b * 0.62], [cx - H.a * 0.2, hc - H.b * 0.56], [cx - H.a * 0.8, hc - H.b * 0.42], [cx - H.a * 1.0, hc - H.b * 0.24]);
  p.shadedFill(cap, col, mul(col, [0.6, 0.6, 0.7]), light, H.a, 0.3);
  p.clip(cap, () => { p.stroke([[cx - 0.34 * H.a, hc - 1.04 * H.b], [cx - 0.46 * H.a, hc - 0.6 * H.b]], 1.6 * u, "#ffffff55"); p.stroke(ellPts(cx + 0.2 * H.a, hc - 0.8 * H.b, 0.4 * H.a, 0.16 * H.b, 200, 330, 0, 12), 3 * u, "#ffffff30"); });
  p.inkRing(cap, ow * 0.85, thickAngle(light));
};

const GIB_SKIN = "#efb07c";
Object.assign(CAST, {
  gib: { skin: GIB_SKIN, face: "gib", shirt: "#fbfbfe", collar: true, buttons: true, pants: "#272a3b", neat: "#1c1618", shoes: "#2a1a14" },
  gibPunk: { skin: GIB_SKIN, face: "gib", shirt: "#1f1f26", pants: "#33415f", mohawk: "#1c1618", mohawkTip: "#e0383a", shoes: "#111", vest: false, stripes: "#e0383a" },
  gibStudent: { skin: GIB_SKIN, face: "gib", shirt: "#2f5aa8", collar: true, pants: "#2a2f40", neat: "#1c1618", shoes: "#2a1a14" },
  gibChef: { skin: GIB_SKIN, face: "gib", shirt: "#fbfbfe", collar: true, buttons: true, pants: "#272a3b", neat: "#1c1618", shoes: "#2a1a14", apron: "#d62f33" },
  gibBatik: { skin: GIB_SKIN, face: "gib", shirt: "#7b4a24", batik: true, pants: "#272a3b", neat: "#1c1618", shoes: "#2a1a14" },
  gibSash: { skin: GIB_SKIN, face: "gib", shirt: "#fbfbfe", collar: true, buttons: true, sash: true, pants: "#272a3b", neat: "#1c1618", shoes: "#2a1a14" },
  gibSuit: { skin: GIB_SKIN, face: "gib", shirt: "#1d1f2b", jacket: true, collar: true, tie: true, pants: "#1d1f2b", peci: true, shoes: "#111" },
  gibSuitBare: { skin: GIB_SKIN, face: "gib", shirt: "#1d1f2b", jacket: true, collar: true, tie: true, pants: "#1d1f2b", neat: "#1c1618", shoes: "#111" },
  gibBaby: { skin: GIB_SKIN, face: "gib", shirt: "#f6d36b", pants: "#f6d36b", shoes: "#f0c040" },
  gibCasual: { skin: GIB_SKIN, face: "gib", shirt: "#ff7a3a", batik: true, pants: "#3a6fb8", neat: "#1c1618", shoes: "#f4f4f4", shades: true },
  gibRelax: { skin: GIB_SKIN, face: "gib", shirt: "#3a3f58", pants: "#55617f", neat: "#1c1618", shoes: "#d8d8d8" },
  kaj: { skin: "#b9794e", face: "kaj", shirt: "#26262c", pants: "#2c2f3a", capBack: "#1d1d22", stubble: true, chain: true, earring: true, shoes: "#f2f2f2" },
  kajFight: { skin: "#b9794e", face: "kaj", shirt: "#b9794e", pants: "#d62f33", shorts: true, hem: "#d62f33", capBack: null, neat: "#141014", stubble: true, chain: false, shoes: "#b9794e" },
  kajCap: { skin: "#b9794e", face: "kaj", shirt: "#f4f4f4", pants: "#2c2f3a", capBack: "#1d1d22", stubble: true, chain: true, earring: true, shoes: "#222" },
  tovan: { skin: "#d9a070", shirt: "#2f63c9", pants: "#272a3b", hair: "#1c1618", shoes: "#222", stout: false },
  azizC: { skin: "#e0a679", shirt: "#1f1f26", pants: "#272a3b", hair: "#1c1618", shoes: "#222", moustache: "#2a1a14" },
  fighterA: { skin: "#f2c6a0", shirt: "#3a7a4a", pants: "#222a44", hair: "#d8b45a", shoes: "#222" },
  fighterB: { skin: "#f0c09a", shirt: "#e8a32a", pants: "#2c3b6e", hair: "#8a4a2a", shoes: "#222", beard: "#8a4a2a" },
  fighterC: { skin: "#8a5a3a", shirt: "#7a3aa8", pants: "#222", hair: "#141014", shoes: "#222" },
  teguh: { skin: "#d9965f", shirt: "#fbfbfe", collar: true, buttons: true, pants: "#272a3b", hair: "#3a3a40", shoes: "#2a1a14", glasses: true, stout: true },
});
