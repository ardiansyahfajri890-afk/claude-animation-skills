export const lightFor = (S, f) => { const D = DEF[S.id], L = { ...LIGHTS[S.light], shadowExt: D.ext || 14 }; if (D.light) D.light(f, L); return L; };

// ---------- cameras ----------
// impact kicks (flip-shake, 7 frames) and white flashes for the time jumps
const KICKS = [{ f: 100, a: 0.03 }, { f: 296, a: 0.02 }, { f: 524, a: 0.025 }, { f: 644, a: 0.02 }, { f: 772, a: 0.02 }, { f: 833, a: 0.025 }, { f: 1012, a: 0.04 }, { f: 1074, a: 0.04 }, { f: 1168, a: 0.025 }, { f: 1326, a: 0.03 }, { f: 1412, a: 0.03 }, { f: 1456, a: 0.03 }, { f: 1508, a: 0.025 }, { f: 1597, a: 0.05 }, { f: 1754, a: 0.04 }, { f: 1925, a: 0.02 }, { f: 2062, a: 0.02 }, { f: 2110, a: 0.02 }, { f: 2351, a: 0.03 }, { f: 2466, a: 0.05 }, { f: 2575, a: 0.02 }];
const FLASH = [606, 1357, 1633, 2249, 2289, 2326];
export const camAt = (f) => {
  const S = shotAt(f), D = DEF[S.id];
  const c = typeof D.cam === 'function' ? { roll: 0, ...D.cam(f) } : camFromKeys(D.cam, f);
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  c.flash = 0; for (const f0 of FLASH) if (f >= f0 && f < f0 + 6) c.flash = (1 - (f - f0) / 6) * 0.85;
  return c;
};
export const dofAt = (f) => { const D = DEF[shotAt(f).id]; return D.dof ? D.dof(f, camAt(f)) : { focus: 10, cinf: 0 }; };

// ---------- world state ----------
export const worldAt = (f) => {
  const D = DEF[shotAt(f).id], W = { sets: D.sets, obj: {}, gusur: 0, rumahV: 0, rumahS: 1 };
  for (const k of HIDE) if (!(D.show || []).includes(k)) W.obj[k] = { v: false };
  if (D.world) D.world(f, W);
  return W;
};

// ---------- actors and effect cards ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), D = DEF[S.id], out = [], tint = D.tint ? D.tint(f) : TINT[S.light];
  const A = (who, pos, o = {}, extra = {}, O = null) => {
    const P0 = T.PEOPLE[who], seed = P0.seed ?? 3, oo = { blink: blinkAt(f, seed), headTilt: q(1.6 * Math.sin((f + seed * 5) * 0.045), 0) };
    for (const k in o) if (o[k] !== undefined && o[k] !== null) oo[k] = o[k];
    out.push({ key: who + (O ? JSON.stringify(O) : '') + JSON.stringify(oo), draw: (p) => T.personFront(p, O ? { ...P0, ...O } : who, oo), x: pos[0], y: pos[1] || 0, z: pos[2],
      s: SC[who] || 1, roll: 0.012 * Math.sin((f + seed * 9) * 0.07), tint, ...extra });
  };
  if (D.act) D.act(f, A, T);
  return out;
};
export const fxAt = (f, T) => {
  const D = DEF[shotAt(f).id], out = []; TT = T;
  const X = (key, draw0, c, s, extra = {}) => { const draw = (p) => { p.g.save(); try { draw0(p); } finally { p.g.restore(); } }; if (s > 0.004) out.push({ key, draw, x: c[0], y: c[1] - 1.069 * s, z: c[2], s, blob: false, shadow: false, order: 5, ...extra }); };
  if (D.fx) D.fx(f, X, T);
  return out;
};
