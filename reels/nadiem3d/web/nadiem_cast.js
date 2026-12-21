// ============ Nadiem additions: stylised stencil face (same scheme as gibFace/kajFace) ============
const NF_RAW = {
  Lb: [56,102, 66,84, 94,72, 124,70, 150,78, 152,90, 126,86, 98,88, 74,98, 60,110],
  Rb: [264,102, 254,84, 226,72, 196,70, 170,78, 168,90, 194,86, 222,88, 246,98, 260,110],
  Le: [70,130, 86,116, 110,111, 132,117, 146,128, 131,126, 127,126, 126,135, 117,143, 104,143, 97,135, 97,128, 85,132],
  Re: [250,130, 234,116, 210,111, 188,117, 174,128, 189,126, 193,126, 194,135, 203,143, 216,143, 223,135, 223,128, 235,132],
  Ns: [157,134, 162,134, 158,198, 168,203, 180,200, 190,210, 184,222, 170,224, 160,219, 150,224, 136,222, 130,210, 140,200, 152,203],
  Mu: [100,270, 124,266, 160,270, 196,266, 220,270, 220,277, 196,274, 160,278, 124,274, 100,277],
  Ml: [128,292, 160,298, 192,292, 188,299, 160,305, 132,299],
};
const NF = (() => {
  const sub = (a) => { const o = []; for (let i = 0; i < a.length; i++) { const P = a[i], Q = a[(i + 1) % a.length]; o.push([0.75 * P[0] + 0.25 * Q[0], 0.75 * P[1] + 0.25 * Q[1]], [0.25 * P[0] + 0.75 * Q[0], 0.25 * P[1] + 0.75 * Q[1]]); } return o; };
  const R = {};
  for (const k in NF_RAW) {
    const f = NF_RAW[k]; let pts = []; for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i + 1]]);
    pts = sub(pts);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    R[k] = { pts, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hw: (x1 - x0) / 2, top: y0, bot: y1 };
  }
  return R;
})();
const NF_TOP = 70, NF_BOT = 305, NF_X0 = 160, NF_MX = 160, NF_MHW = 58, NF_SEAM = 275;
const NF_LAY = { std: { top: -32, bot: 94, kx: 0.66 }, hair: { top: -26, bot: 94, kx: 0.64 }, peci: { top: -18, bot: 94, kx: 0.62 } };
const ndmFace = (p, cx, hc, W, expr, facing, look, lid, lay, skin) => {
  const F = FACE[expr] || FACE.neutral, u = W / 100, kx = lay.kx, ky = (lay.bot - lay.top) / (NF_BOT - NF_TOP), mir = facing < 0, lv = Math.min(1, lid);
  const fcx = cx + 7 * u * facing, c = (u * 0.62) / ky;
  const M = (x, y) => [fcx + ((mir ? 2 * NF_X0 - x : x) - NF_X0) * kx, hc + lay.top + (y - NF_TOP) * ky];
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
    const E = NF[key]; let kind = F.eye[(facing ? scr(s) === facing : scr(s) > 0) ? 1 : 0];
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
  draw(NF.Lb.pts, browFn(NF.Lb, 1));
  draw(NF.Rb.pts, browFn(NF.Rb, -1));
  draw(NF.Ns.pts);
  // mouth: both lips bend with the preset's smile curve; open mouths part the lips
  const mk = F.mouth;
  const lift = { frown: -18, smirk: 16, smile: 18, smileWide: 28, grin: 16, laugh: 18, teeth: 8, lick: 16 }[mk] ?? 0;
  const open = { grin: 14, laugh: 30, teeth: 18, lick: 10 }[mk] || 0, sxm = mk === "smileWide" ? 1.08 : 1;
  const bend = (x, y, low) => {
    const a = (x - NF_MX) / NF_MHW;
    let yy = y - (mk === "smirk" ? lift * (a > 0 ? a * a : -0.3 * a * a) : lift * a * a);
    if (mk === "wave") yy += 6 * Math.sin(a * 5.5);
    if (open) yy += low ? open * 0.65 : -open * 0.35;
    return [NF_MX + (x - NF_MX) * sxm, yy];
  };
  if (mk === "o" || mk === "O") {
    const big = mk === "O", rx = big ? 30 : 18, ry = big ? 36 : 20, mx = NF_MX - 2, my = NF_SEAM - 6 + (big ? 6 : 0);
    p.poly(MP(ellPts(mx, my, rx, ry, 0, 360, 0, 28)), INK, 0);
    p.poly(MP(ellPts(mx, my, rx * 0.55, ry * 0.62, 0, 360, 0, 28)), MOUTH, 0);
    return;
  }
  if (open) {
    const ip = [];
    for (let x = 106; x <= 214; x += 12) ip.push(bend(x, NF_SEAM - 2 - 4 * Math.cos((x - NF_MX) / 50), false));
    for (let x = 204; x >= 116; x -= 12) ip.push(bend(x, NF_SEAM + 7 + 3 * Math.cos((x - NF_MX) / 40), true));
    const ipp = MP(ip);
    p.poly(ipp, MOUTH, 2 * u);
    p.clip(ipp, () => {
      if (mk !== "lick") { const top0 = NF_SEAM - 1 - open * 0.35; p.poly(MP([[100, top0 - 10], [220, top0 - 10], [220, top0 + (mk === "teeth" ? 20 : 8)], [100, top0 + (mk === "teeth" ? 20 : 8)]]), WHITE, 0); }
      if (mk === "laugh" || mk === "lick") p.poly(MP(ellPts(NF_MX, NF_SEAM + 12 + open * 0.6, 30, 12, 0, 360, 0, 24)), TONGUE, 0);
    });
  }
  draw(NF.Mu.pts, (x, y) => bend(x, y, false));
  draw(NF.Ml.pts, (x, y) => bend(x, y, true));
};



Object.assign(CAST, {
  ndmSuit: { skin: "#c98e64", face: "ndm", shirt: "#1d1f2b", jacket: true, collar: true, tie: true, pants: "#1d1f2b", peci: true, shoes: "#111" },
  ndmSuitBare: { skin: "#c98e64", face: "ndm", shirt: "#1d1f2b", jacket: true, collar: true, tie: true, pants: "#1d1f2b", neat: "#141014", shoes: "#111" },
  ndmGreen: { skin: "#c98e64", face: "ndm", shirt: "#1fa54a", collar: true, pants: "#2c2f3a", neat: "#141014", shoes: "#f2f2f2" },
  ndmWhite: { skin: "#c98e64", face: "ndm", shirt: "#fbfbfe", collar: true, buttons: true, pants: "#2c2f3a", neat: "#141014", shoes: "#2a1a14" },
  hakim: { skin: "#d9a070", shirt: "#141418", collar: true, pants: "#141418", hair: "#8c8c94", shoes: "#111", glasses: true, stout: true },
  jaksa: { skin: "#e0a679", shirt: "#7a2a2a", collar: true, pants: "#272a3b", hair: "#1c1618", shoes: "#111" },
  driver: { skin: "#d9a070", shirt: "#1fa54a", collar: true, pants: "#2c2f3a", helmet: "#1fa54a", shoes: "#222" },
});
