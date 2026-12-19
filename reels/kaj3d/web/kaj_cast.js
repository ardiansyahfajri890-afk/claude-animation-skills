// ============ KAJ (Jekson Karmela) additions — appended after gib_cast.js -> toon.js ============
// Stylised stencil face drawn in the same scheme as gibFace (coordinates in a 320x320 stencil space, centre x=160):
// thick straight brows, hooded half-lidded eyes, broad nose, full mouth line; plus a backwards cap, stubble, chain, earring.
const KF_RAW = {
  Lb: [54,96, 64,80, 92,70, 120,68, 146,74, 154,86, 150,99, 124,92, 98,92, 74,100, 58,108],
  Rb: [266,96, 256,80, 228,70, 200,68, 174,74, 166,86, 170,99, 196,92, 222,92, 246,100, 262,108],
  Le: [66,128, 82,113, 106,108, 128,112, 146,126, 132,124, 127,124, 127,137, 118,147, 102,147, 94,137, 94,125, 82,129],
  Re: [254,128, 238,113, 214,108, 192,112, 174,126, 188,124, 193,124, 193,137, 202,147, 218,147, 226,137, 226,125, 238,129],
  Ns: [128,212, 134,198, 146,204, 160,210, 174,204, 186,198, 192,212, 186,224, 174,226, 166,219, 160,222, 154,219, 146,226, 134,224],
  Mu: [114,276, 130,270, 146,269, 160,273, 174,269, 190,270, 206,276, 206,282, 190,277, 174,278, 160,281, 146,278, 130,277, 114,282],
  Ml: [134,293, 160,297, 186,293, 182,300, 160,305, 138,300],
};
const KF = (() => {
  const sub = (a) => { const o = []; for (let i = 0; i < a.length; i++) { const P = a[i], Q = a[(i + 1) % a.length]; o.push([0.75 * P[0] + 0.25 * Q[0], 0.75 * P[1] + 0.25 * Q[1]], [0.25 * P[0] + 0.75 * Q[0], 0.25 * P[1] + 0.75 * Q[1]]); } return o; };
  const R = {};
  for (const k in KF_RAW) {
    const f = KF_RAW[k]; let pts = []; for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i + 1]]);
    pts = sub(pts);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    R[k] = { pts, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hw: (x1 - x0) / 2, top: y0, bot: y1 };
  }
  return R;
})();
const KF_TOP = 72, KF_BOT = 305, KF_X0 = 160, KF_MX = 160, KF_MHW = 46, KF_SEAM = 279;
const KF_LAY = { std: { top: -32, bot: 94, kx: 0.7 }, cap: { top: -24, bot: 94, kx: 0.68 } };
const kajFace = (p, cx, hc, W, expr, facing, look, lid, lay, skin) => {
  const F = FACE[expr] || FACE.neutral, u = W / 100, kx = lay.kx, ky = (lay.bot - lay.top) / (KF_BOT - KF_TOP), mir = facing < 0, lv = Math.min(1, lid);
  const fcx = cx + 7 * u * facing, c = (u * 0.62) / ky;
  const M = (x, y) => [fcx + ((mir ? 2 * KF_X0 - x : x) - KF_X0) * kx, hc + lay.top + (y - KF_TOP) * ky];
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
    const E = KF[key]; let kind = F.eye[(facing ? scr(s) === facing : scr(s) > 0) ? 1 : 0];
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
  draw(KF.Lb.pts, browFn(KF.Lb, 1));
  draw(KF.Rb.pts, browFn(KF.Rb, -1));
  draw(KF.Ns.pts);
  // mouth: both lips bend with the preset's smile curve; open mouths part the lips
  const mk = F.mouth;
  const lift = { frown: -18, smirk: 16, smile: 18, smileWide: 28, grin: 16, laugh: 18, teeth: 8, lick: 16 }[mk] ?? 0;
  const open = { grin: 14, laugh: 30, teeth: 18, lick: 10 }[mk] || 0, sxm = mk === "smileWide" ? 1.08 : 1;
  const bend = (x, y, low) => {
    const a = (x - KF_MX) / KF_MHW;
    let yy = y - (mk === "smirk" ? lift * (a > 0 ? a * a : -0.3 * a * a) : lift * a * a);
    if (mk === "wave") yy += 6 * Math.sin(a * 5.5);
    if (open) yy += low ? open * 0.65 : -open * 0.35;
    return [KF_MX + (x - KF_MX) * sxm, yy];
  };
  if (mk === "o" || mk === "O") {
    const big = mk === "O", rx = big ? 30 : 18, ry = big ? 36 : 20, mx = KF_MX - 2, my = KF_SEAM - 6 + (big ? 6 : 0);
    p.poly(MP(ellPts(mx, my, rx, ry, 0, 360, 0, 28)), INK, 0);
    p.poly(MP(ellPts(mx, my, rx * 0.55, ry * 0.62, 0, 360, 0, 28)), MOUTH, 0);
    return;
  }
  if (open) {
    const ip = [];
    for (let x = 116; x <= 204; x += 11) ip.push(bend(x, KF_SEAM - 2 - 4 * Math.cos((x - KF_MX) / 50), false));
    for (let x = 196; x >= 124; x -= 11) ip.push(bend(x, KF_SEAM + 7 + 3 * Math.cos((x - KF_MX) / 40), true));
    const ipp = MP(ip);
    p.poly(ipp, MOUTH, 2 * u);
    p.clip(ipp, () => {
      if (mk !== "lick") { const top0 = KF_SEAM - 1 - open * 0.35; p.poly(MP([[100, top0 - 10], [220, top0 - 10], [220, top0 + (mk === "teeth" ? 20 : 8)], [100, top0 + (mk === "teeth" ? 20 : 8)]]), WHITE, 0); }
      if (mk === "laugh" || mk === "lick") p.poly(MP(ellPts(KF_MX, KF_SEAM + 12 + open * 0.6, 30, 12, 0, 360, 0, 24)), TONGUE, 0);
    });
  }
  draw(KF.Mu.pts, (x, y) => bend(x, y, false));
  draw(KF.Ml.pts, (x, y) => bend(x, y, true));
};


/** cap worn backwards: dome over the top of the head, adjuster strap + metal buckle on the forehead, brim sticking out behind */
const capBackOn = (p, H, cx, hc, light, ow, u, col = "#1d1d22", facing = 0) => {
  const brim = [[cx - H.a * 0.55 - facing * 10 * u, hc - H.b * 0.86], [cx + H.a * 0.55 - facing * 10 * u, hc - H.b * 0.86], [cx + H.a * 0.4, hc - H.b * 1.18], [cx - H.a * 0.4, hc - H.b * 1.18]];
  const dome = ellPts(cx, hc - H.b * 0.12, H.a * 1.06, H.b * 1.02, 186, 354, 0, 40);
  dome.push([cx + H.a * 0.98, hc - H.b * 0.28], [cx + H.a * 0.6, hc - H.b * 0.52], [cx, hc - H.b * 0.58], [cx - H.a * 0.6, hc - H.b * 0.52], [cx - H.a * 1.02, hc - H.b * 0.3]);
  p.shadedFill(dome, col, mul(col, [0.6, 0.6, 0.7]), light, H.a, 0.3);
  p.clip(dome, () => { p.stroke([[cx - H.a * 1.1, hc - H.b * 0.34], [cx - H.a * 0.6, hc - H.b * 0.58], [cx, hc - H.b * 0.64], [cx + H.a * 0.6, hc - H.b * 0.58], [cx + H.a * 1.1, hc - H.b * 0.34]], 7 * u, mul(col, [1.5, 1.5, 1.5])); p.stroke(ellPts(cx - 0.25 * H.a, hc - 0.9 * H.b, 0.35 * H.a, 0.12 * H.b, 200, 320, 0, 10), 3 * u, "#ffffff28"); });
  // adjuster gap with strap + buckle at the front
  const gw = H.a * 0.3, gy = hc - H.b * 0.6;
  p.poly([[cx - gw, gy + 4 * u], [cx + gw, gy + 4 * u], [cx + gw * 0.7, gy - 0.3 * H.b], [cx - gw * 0.7, gy - 0.3 * H.b]], "#0e0e12", 0);
  p.poly(rrect(cx - gw * 1.05, gy - 7 * u, cx + gw * 1.05, gy + 3 * u, 2 * u), mul(col, [1.3, 1.3, 1.3]), 1.4 * u);
  p.poly(rrect(cx - 7 * u, gy - 10 * u, cx + 7 * u, gy + 6 * u, 2 * u), "#cfd3da", 1.6 * u);
  p.inkRing(dome, ow * 0.85, thickAngle(light));
};
/** stubble on chin + moustache shadow; silver chain on the chest; small ring earring */
const stubbleOn = (p, cx, hc, W, H, facing) => {
  const u = W / 100;
  for (let i = 0; i < 30; i++) { const a = Math.PI * (0.15 + 0.7 * ((i * 0.618) % 1)), r = 0.78 + 0.16 * ((i * 0.41) % 1); p.dot(cx + 6 * u * facing + Math.cos(a) * H.a * r * 0.8, hc + H.b * 0.42 + Math.sin(a) * H.b * r * 0.55, 1.0 * u, "#2a1c1666"); }
  for (let i = 0; i < 14; i++) p.dot(cx + 6 * u * facing - 22 * u + i * 3.4 * u, hc + H.b * 0.5 + Math.sin(i * 1.7) * 1.2 * u, 1.0 * u, "#2a1c1677");
};
const GIB_SKIN_KAJ = "#b9794e";
