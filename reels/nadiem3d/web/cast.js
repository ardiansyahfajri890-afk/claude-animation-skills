// ============ Jokowi-series cast (appended to toonbase.js + roman.js -> toon.js) ============
// Same bean-head / egg-torso / stilt-leg look as the kit, but modern clothes: shirts, batik, peci, hard hats, sashes, props.
FACE.beam = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };
FACE.joy = { eye: ["happy", "happy"], brow: [-4, -4], mouth: "laugh" };
FACE.wink = { eye: ["happy", "dot"], brow: [-3, -1], mouth: "smirk" };
FACE.worry = { eye: ["small", "small"], brow: [-6, 3], mouth: "wave" };
FACE.determined = { eye: ["lid", "lid"], brow: [4, -2], mouth: "smirk" };
FACE.proud = { eye: ["happy", "happy"], brow: [0, -3], mouth: "smile" };
FACE.think = { eye: ["dot", "dot"], brow: [-2, -5], mouth: "dash" };
FACE.shout = { eye: ["lid", "lid"], brow: [3, -3], mouth: "laugh" };
FACE.smug = { eye: ["lid", "lid"], brow: [1, -2], mouth: "smirk" };
FACE.sad = { eye: ["small", "small"], brow: [-5, 3], mouth: "frown" };
FACE.talk = { eye: ["dot", "dot"], brow: [-1, -2], mouth: "smileWide" };
FACE.talkO = { eye: ["dot", "dot"], brow: [-1, -3], mouth: "O" };

const PECI = "#1b1a21", SKN = ["#f0a868", "#e39a5c", "#f5b987", "#c98550", "#a86a3c"], HAIR_K = "#1c1618";
const SHOE = "#2a1a14", TROUSER = "#272a3b", WHITE_SH = "#fbfbfe", GOLD = "#e8b83a", MERAH_ = "#d62f33";
/** named cast (outfit objects). Build more on the fly with mkPerson()/mkCrowd(). */
export const CAST = {
  // Pak Jokowi: black peci, white shirt (collar+buttons), dark trousers
  jkw: { skin: "#e9a76d", face: "jkw", shirt: WHITE_SH, collar: true, buttons: true, pants: TROUSER, peci: true, shoes: SHOE },
  jkwBatik: { skin: "#e9a76d", face: "jkw", shirt: "#8a5a2c", batik: true, pants: TROUSER, peci: true, shoes: SHOE },
  jkwSash: { skin: "#e9a76d", face: "jkw", shirt: WHITE_SH, collar: true, buttons: true, sash: true, pants: TROUSER, peci: true, shoes: SHOE },
  jkwHard: { skin: "#e9a76d", face: "jkw", shirt: WHITE_SH, collar: true, pants: TROUSER, hardhat: "#f6c21a", shoes: "#5a3b22", vest: "#f58a1f" },
  jkwHelmet: { skin: "#e9a76d", face: "jkw", shirt: "#26262e", collar: true, pants: "#1d1d24", helmet: "#2b6fd1", shoes: "#111", jacket: true },
  jkwYoung: { skin: "#e9a76d", face: "jkw", shirt: "#8a5a2c", batik: true, pants: TROUSER, hair: HAIR_K, shoes: SHOE },
  // the other candidates
  maruf: { skin: "#dfa06a", shirt: "#f3f1ea", collar: true, buttons: true, pants: "#3a3a44", peci: true, peciCol: "#f4f1ea", beard: "#f1efe9", brows: "#f1efe9", shoes: SHOE, stout: true },
  marufBlack: { skin: "#dfa06a", shirt: "#f3f1ea", collar: true, buttons: true, pants: "#3a3a44", peci: true, beard: "#f1efe9", brows: "#f1efe9", shoes: SHOE, stout: true },
  prabowo: { skin: "#e6a272", shirt: "#d9c8a0", collar: true, buttons: true, pants: "#3b3a33", hair: "#a7a7ae", shoes: SHOE, stout: true, brows: "#8d8d94" },
  sandi: { skin: "#efb585", shirt: "#e9eef7", collar: true, buttons: true, pants: "#222a44", hair: HAIR_K, shoes: SHOE },
  // ministers: white shirts
  mnA: { skin: SKN[1], shirt: WHITE_SH, collar: true, buttons: true, pants: TROUSER, hair: HAIR_K, shoes: SHOE },
  mnB: { skin: SKN[0], shirt: WHITE_SH, collar: true, buttons: true, pants: TROUSER, peci: true, shoes: SHOE },
  mnC: { skin: SKN[3], shirt: WHITE_SH, collar: true, buttons: true, pants: "#3a3a44", hair: "#8c8c94", shoes: SHOE, stout: true },
  mnD: { skin: SKN[2], shirt: WHITE_SH, collar: true, pants: "#222a44", hijab: "#b9356a", shoes: SHOE },
  mnE: { skin: SKN[1], shirt: WHITE_SH, collar: true, buttons: true, pants: TROUSER, hair: "#2e2a2a", shoes: SHOE, glasses: true },
  mnF: { skin: SKN[4], shirt: WHITE_SH, collar: true, buttons: true, pants: TROUSER, hair: HAIR_K, shoes: SHOE, stout: true },
  mnG: { skin: SKN[0], shirt: WHITE_SH, collar: true, pants: "#222a44", hijab: "#2f6f9a", shoes: SHOE },
  mnH: { skin: SKN[2], shirt: WHITE_SH, collar: true, buttons: true, pants: TROUSER, hair: HAIR_K, bun: false, shoes: SHOE },
  // workers / extras
  worker: { skin: SKN[1], shirt: "#f58a1f", stripes: "#e9e9e9", pants: "#31496b", hardhat: "#f6c21a", shoes: "#5a3b22" },
  workerB: { skin: SKN[3], shirt: "#fbd93a", stripes: "#e9e9e9", pants: "#394b3a", hardhat: "#ffffff", shoes: "#5a3b22", moustache: "#2a1a14" },
  kid: { skin: SKN[0], shirt: "#d6382f", pants: "#2c3b6e", hair: HAIR_K, shoes: "#222", brows: HAIR_K },
  kidGirl: { skin: SKN[2], shirt: "#e8689a", pants: "#6b3c8f", hair: HAIR_K, bun: true, shoes: "#222" },
  stunt: { skin: "#e9a76d", shirt: "#1f1f24", vest: "#e8b82a", vestText: "STUNT", collar: false, pants: "#1d1d24", helmet: "#d8392b", shoes: "#111", jacket: true },
  popcorn: { skin: "#e9a76d", face: "jkw", shirt: WHITE_SH, collar: true, buttons: true, pants: TROUSER, peci: true, shoes: SHOE },
};
/** generic crowd member from a seed (deterministic) */
export const mkCrowd = (seed, o = {}) => {
  const r = (k) => { const x = Math.sin(seed * 91.7 + k * 17.3) * 43758.5453; return x - Math.floor(x); };
  const SH = o.shirts || ["#d62f33", "#ffffff", "#2f6fb5", "#2e8b57", "#f2b632", "#e86a1f", "#7a4a8f", "#8a5a2c", "#d9d4c4", "#36a2a0"];
  const hair = ["#1c1618", "#1c1618", "#3a2a22", "#8c8c94", "#2b211c"][Math.floor(r(1) * 5)];
  const o2 = { skin: SKN[Math.floor(r(2) * SKN.length)], shirt: SH[Math.floor(r(3) * SH.length)], pants: ["#272a3b", "#31496b", "#3b3a33", "#4a3a2a"][Math.floor(r(4) * 4)], shoes: SHOE, stout: r(5) > 0.78 };
  const kind = r(6);
  if (kind < 0.18) o2.peci = true; else if (kind < 0.3) o2.hijab = ["#b9356a", "#2f6f9a", "#e8e0d0", "#3b7d4f", "#7a4a8f"][Math.floor(r(7) * 5)]; else if (kind < 0.4) o2.cap = ["#c2733a", "#2f6fb5", "#d62f33"][Math.floor(r(8) * 3)]; else if (kind < 0.46) { o2.bun = true; o2.hair = hair; } else o2.hair = hair;
  if (r(9) > 0.9) o2.batik = true;
  if (o.shirt) o2.shirt = o.shirt;
  return { ...o2, ...(o.extra || {}) };
};

/** rounded black peci (kopiah): sits on the crown, flat-ish top. col = fabric */
const peciOn = (p, H, cx, hc, light, ow, u, col = PECI, a = 0) => {
  const HH = 2 * H.b, crown = hc - H.b, yb = crown + 0.31 * HH, ht = 0.42 * HH, wb = H.a * 0.97, wt = H.a * 0.86;
  const R = (pts) => rotPts(pts, a, cx, hc);
  const base = []; for (let i = 0; i <= 14; i++) { const t = i / 14; base.push([cx + wb * (2 * t - 1), yb + 5 * u * (1 - (2 * t - 1) ** 2)]); }
  const top = []; for (let i = 14; i >= 0; i--) { const t = i / 14; top.push([cx + wt * (2 * t - 1), yb - ht - 1.5 * u * Math.sin(Math.PI * t)]); }
  const body = R([...base, ...top]);
  p.shadedFill(body, col, mul(col, [0.5, 0.5, 0.58]), light, wt, 0.4);
  p.clip(body, () => p.stroke(R([[cx - wt * 0.7, yb - ht * 0.55], [cx + wt * 0.5, yb - ht * 0.62]]), 2.2 * u, "#ffffff22"));
  p.poly(body, null, ow);
  if (col !== PECI) p.stroke(R(base), 2 * u, mul(col, [0.8, 0.8, 0.8]));
};
const hardhatOn = (p, H, cx, hc, light, ow, u, col = "#f6c21a") => {
  const HH = 2 * H.b, crown = hc - H.b, yb = crown + 0.36 * HH;
  const dome = ellPts(cx, yb, H.a * 1.04, H.b * 0.78, 180, 360, 0, 40);
  p.shadedFill(dome, col, mul(col, [0.72, 0.62, 0.45]), light, H.a, 0.4);
  p.clip(dome, () => { p.stroke([[cx, yb - H.b * 0.78], [cx, yb]], 7 * u, mul(col, [0.88, 0.85, 0.7])); p.stroke(ellPts(cx - 24 * u, yb - 0.3 * H.b, 0.28 * H.a, 0.22 * H.b, 200, 300, 0, 14), 4 * u, "#ffffff77"); });
  p.poly(dome, null, ow);
  const brim = rrect(cx - H.a * 1.16, yb - 4 * u, cx + H.a * 1.16, yb + 7 * u, 5 * u);
  p.poly(brim, mul(col, [0.9, 0.82, 0.55]), ow * 0.9);
};
const helmetOn = (p, H, cx, hc, light, ow, u, col = "#2b6fd1", open = false) => {
  const HH = 2 * H.b, crown = hc - H.b, yb = crown + 0.52 * HH, dome = ellPts(cx, yb, H.a * 1.12, yb - crown + 4 * u, 180, 360, 0, 40);
  // open = face opening cut out (used with the stencil face so the brows/eyes sit on skin, not on the shell)
  const shell = open
    ? [...dome, [cx + H.a * 1.12, yb + 0.02 * HH], [cx + H.a * 1.0, yb + 0.16 * HH], [cx + H.a * 0.84, yb + 0.16 * HH], ...ellPts(cx, hc - 2 * u, H.a * 0.8, 15 * u, 360, 180, 0, 22), [cx - H.a * 0.84, yb + 0.16 * HH], [cx - H.a * 1.0, yb + 0.16 * HH], [cx - H.a * 1.12, yb + 0.02 * HH]]
    : [...dome, [cx + H.a * 1.12, yb + 0.02 * HH], [cx + H.a * 1.0, yb + 0.16 * HH], [cx - H.a * 1.0, yb + 0.16 * HH], [cx - H.a * 1.12, yb + 0.02 * HH]];
  const sy = open ? hc - 28 * u : yb + 0.03 * HH;
  p.shadedFill(shell, col, mul(col, [0.55, 0.55, 0.7]), light, H.a, 0.4);
  p.clip(shell, () => { p.stroke(ellPts(cx - 28 * u, yb - 0.62 * H.b, 0.3 * H.a, 0.22 * H.b, 200, 300, 0, 14), 5 * u, "#ffffff88"); p.stroke([[cx - H.a * 1.2, sy], [cx + H.a * 1.2, sy]], 5 * u, "#ffffff"); });
  p.poly(shell, null, ow);
  // chin strap hint
  for (const s of [-1, 1]) p.stroke([[cx + s * H.a * 0.98, yb + 0.14 * HH], [cx + s * H.a * 0.9, yb + 0.62 * HH]], 2.6 * u, "#1a1a22");
};
const hijabBehind = (p, H, cx, hc, light, ow, col) => {
  const bb = blobPts(cx, hc + 0.05 * 2 * H.b, { ...H, a: H.a * 1.16, b: H.b * 1.2, asym: 0, egg: 0.14, seed: H.seed + 5 });
  p.shadedFill(bb, col, mul(col, SH_CLOTH), light, H.a * 1.16); p.inkRing(bb, ow * 0.85, thickAngle(light));
};
const bunOn = (p, H, cx, hc, light, ow, u, col) => {
  p.ell(cx, hc - H.b * 1.03, 0.3 * H.a, 0.24 * H.b, col, ow * 0.7);
};

/** held props drawn at the hand. spec = "name:arg1:arg2" */
const heldProp = (p, spec, hx, hy, u, side, HH) => {
  if (!spec) return;
  const [name, a1, a2] = spec.split(":");
  const g = p.g;
  switch (name) {
    case "sign": { // sign on a stick: text a1, colour a2
      const w = 120 * u, h = 84 * u, tx = hx, ty = hy - 150 * u;
      p.stroke([[hx, hy + 10 * u], [tx, ty + h / 2]], 5 * u, "#6b4a2a");
      const rr = rrect(tx - w / 2, ty - h / 2, tx + w / 2, ty + h / 2, 10 * u); p.poly(rr, a2 || "#e8262d", 5 * u);
      g.save(); g.font = `900 ${58 * u}px Poppins, Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 8 * u; g.strokeStyle = INK; g.strokeText(a1 || "", tx, ty + 3 * u); g.fillStyle = "#fff"; g.fillText(a1 || "", tx, ty + 3 * u); g.restore();
      p.dot(hx, hy, 6 * u); break; }
    case "mic": p.ell(hx + side * 5 * u, hy - 18 * u, 11 * u, 14 * u, "#4a4a55", 3 * u); p.stroke([[hx, hy], [hx + side * 5 * u, hy - 12 * u]], 5 * u, "#222"); break;
    case "flag": { const tx = hx, ty = hy - 190 * u; p.stroke([[hx, hy + 16 * u], [tx, ty]], 5 * u, "#7a5a3a"); const fl = [[tx, ty], [tx + 110 * u, ty + 4 * u], [tx + 104 * u, ty + 34 * u], [tx + 110 * u, ty + 64 * u], [tx, ty + 60 * u]]; p.poly(fl, "#e8262d", 4 * u); p.poly([[tx, ty + 30 * u], [tx + 107 * u, ty + 34 * u], [tx + 110 * u, ty + 64 * u], [tx, ty + 60 * u]], "#ffffff", 0); p.poly(fl, null, 4 * u); break; }
    case "clip": { const w = 74 * u, h = 98 * u; p.poly(rrect(hx - w / 2, hy - h * 0.8, hx + w / 2, hy + h * 0.2, 6 * u), "#e9d7a8", 4 * u); p.poly(rrect(hx - 16 * u, hy - h * 0.86, hx + 16 * u, hy - h * 0.72, 4 * u), "#777", 3 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 24 * u, hy - h * 0.55 + i * 14 * u], [hx + 22 * u, hy - h * 0.55 + i * 14 * u]], 2.4 * u, "#8a7a5a"); p.dot(hx, hy, 6 * u); break; }
    case "scissors": { const L = 120 * u; p.stroke([[hx, hy], [hx + side * L * 0.9, hy - L * 0.5]], 6 * u, "#c8ccd4"); p.stroke([[hx, hy], [hx + side * L * 0.95, hy - L * 0.1]], 6 * u, "#aeb4bf"); p.ell(hx - side * 6 * u, hy + 10 * u, 14 * u, 14 * u, null, 5 * u); p.ell(hx + side * 12 * u, hy + 16 * u, 14 * u, 14 * u, null, 5 * u); break; }
    case "hammer": { const L = 130 * u; p.stroke([[hx, hy + 8 * u], [hx + side * 18 * u, hy - L]], 7 * u, "#8a5a2c"); p.poly(rrect(hx + side * 18 * u - 40 * u, hy - L - 22 * u, hx + side * 18 * u + 40 * u, hy - L + 14 * u, 5 * u), "#8d939e", 4 * u); break; }
    case "pointer": { const L = 190 * u; p.stroke([[hx, hy + 10 * u], [hx + side * L, hy - L * 0.55]], 5 * u, "#6b4a2a"); p.dot(hx + side * L, hy - L * 0.55, 6 * u, "#e8262d"); break; }
    case "popcorn": { p.poly([[hx - 30 * u, hy - 40 * u], [hx + 30 * u, hy - 40 * u], [hx + 22 * u, hy + 26 * u], [hx - 22 * u, hy + 26 * u]], "#e8262d", 4 * u); for (let i = -2; i <= 2; i++) p.stroke([[hx + i * 11 * u, hy - 38 * u], [hx + i * 8 * u, hy + 24 * u]], 3 * u, "#ffffff"); for (let i = 0; i < 6; i++) p.ell(hx + (i - 2.5) * 11 * u, hy - 48 * u - (i % 2) * 9 * u, 11 * u, 10 * u, "#fff3c4", 3 * u); break; }
    case "card": { const w = 70 * u, h = 98 * u; p.poly(rrect(hx - w / 2, hy - h * 0.9, hx + w / 2, hy + h * 0.1, 8 * u), a1 || "#2aa87a", 4 * u); p.dot(hx, hy, 6 * u); break; }
    case "bag": p.poly(rrect(hx - 34 * u, hy - 10 * u, hx + 34 * u, hy + 64 * u, 8 * u), a1 || "#8a5a2c", 4 * u); p.arc(hx, hy - 8 * u, 18 * u, 22 * u, 180, 360, 4 * u); break;
    case "phone": p.poly(rrect(hx - 14 * u, hy - 40 * u, hx + 14 * u, hy + 8 * u, 5 * u), "#222", 3 * u); break;
    case "wrench": { const L = 120 * u; p.stroke([[hx, hy + 8 * u], [hx + side * 14 * u, hy - L]], 9 * u, "#9aa3b0"); p.ell(hx + side * 14 * u, hy - L - 10 * u, 20 * u, 20 * u, "#9aa3b0", 4 * u); break; }
    case "spatula": { const L = 110 * u; p.stroke([[hx, hy + 8 * u], [hx + side * 10 * u, hy - L]], 6 * u, "#6b4a2a"); p.poly(rrect(hx + side * 10 * u - 22 * u, hy - L - 46 * u, hx + side * 10 * u + 22 * u, hy - L + 4 * u, 6 * u), "#b9c0ca", 4 * u); break; }
    case "pad": { p.poly([[hx - 46 * u, hy - 16 * u], [hx + 46 * u, hy - 16 * u], [hx + 56 * u, hy + 22 * u], [hx + 30 * u, hy + 26 * u], [hx, hy + 10 * u], [hx - 30 * u, hy + 26 * u], [hx - 56 * u, hy + 22 * u]], "#2b2b36", 4 * u); for (const [dx, c] of [[24, "#e8262d"], [36, "#3fa35b"]]) p.ell(hx + dx * u, hy - 2 * u + (dx === 36 ? 6 : 0) * u, 6 * u, 6 * u, c, 2 * u); p.stroke([[hx - 34 * u, hy], [hx - 18 * u, hy]], 5 * u, "#9aa3b0"); p.stroke([[hx - 26 * u, hy - 8 * u], [hx - 26 * u, hy + 8 * u]], 5 * u, "#9aa3b0"); break; }
    case "paper": { p.poly(rrect(hx - 40 * u, hy - 70 * u, hx + 40 * u, hy + 20 * u, 4 * u), "#fbfbf6", 4 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 26 * u, hy - 50 * u + i * 18 * u], [hx + 26 * u, hy - 50 * u + i * 18 * u]], 3 * u, "#9aa3b0"); break; }
    case "glove": { p.ell(hx + side * 4 * u, hy - 6 * u, 26 * u, 22 * u, a1 || "#d62f33", 4 * u); p.ell(hx + side * 4 * u - 8 * u, hy - 14 * u, 8 * u, 5 * u, "#ffffff55", 0); p.poly(rrect(hx - 16 * u, hy + 10 * u, hx + 20 * u, hy + 24 * u, 3 * u), "#f4f4f4", 3 * u); break; }
    case "ticket": { p.poly(rrect(hx - 34 * u, hy - 60 * u, hx + 34 * u, hy + 10 * u, 6 * u), "#fff3cf", 4 * u); p.stroke([[hx - 20 * u, hy - 40 * u], [hx + 20 * u, hy - 40 * u]], 4 * u, "#d62f33"); p.stroke([[hx - 20 * u, hy - 22 * u], [hx + 12 * u, hy - 22 * u]], 3 * u, "#9aa3b0"); break; }
    case "diploma": { p.poly(rrect(hx - 60 * u, hy - 20 * u, hx + 60 * u, hy + 12 * u, 14 * u), "#f6efd9", 4 * u); p.band([[hx - 10 * u, hy - 22 * u], [hx - 10 * u, hy + 14 * u]], "#d62f33", 10 * u, 2 * u); break; }
    default: break;
  }
};

// ============ Jokowi stencil face ============
// Traced (contour following + Douglas-Peucker) from the black-on-white stencil the user supplied; coordinates are px of that 480x480 image.
// Lb/Le = left brow/eye, Rn = right brow + the long nose stroke, Re = right eye, Ns = nostril dash, Mo = mouth.
// Flat INK shapes, warped per expression (blink, smile curve, brow tilt, parted lips ...), so every FACE preset / blink / look / facing keeps working.
const JF_RAW = {
  Rn: [310,48,329,48,356,55,372,55,384,51,394,51,405,56,409,62,413,80,415,107,408,105,394,93,368,78,348,72,337,73,315,84,306,92,302,93,301,96,296,95,296,116,293,114,290,115,295,151,303,176,331,240,320,235,320,233,304,221,295,210,268,160,252,116,252,96,264,77,280,66,280,64,292,58,296,53],
  Lb: [128,52,158,54,176,62,176,64,186,69,202,83,203,88,200,105,168,105,177,104,177,102,173,96,163,88,147,82,125,80,100,83,91,86,87,91,87,107,75,113,67,112,67,110,62,107,59,88,59,73,64,65,70,61,85,57],
  Le: [128,102,200,104,200,108,196,123,192,127,179,128,172,125,165,125,152,138,136,136,128,127,120,127,107,131,98,142,89,145,82,141,87,120,104,108],
  Re: [296,95,320,100,371,102,394,113,400,118,407,128,409,135,370,123,366,123,363,128,356,133,343,135,334,131,326,120,304,122,296,118],
  Ns: [300,249,320,251,330,256,333,260,336,260,348,275,348,280,344,282,320,282,278,272,248,270,237,270,235,273,229,275,226,269,226,260,233,256],
  Mo: [256,322,268,322,282,328,293,328,315,322,331,323,344,332,350,339,377,355,379,364,376,373,374,373,371,381,365,386,360,394,350,402,341,406,330,408,304,407,272,400,263,394,264,388,325,393,336,388,347,373,335,365,312,360,272,361,208,372,201,352,201,342,207,339,225,340,231,338]
};
const JF = (() => {
  const sub = (a) => { const o = []; for (let i = 0; i < a.length; i++) { const P = a[i], Q = a[(i + 1) % a.length]; o.push([0.75 * P[0] + 0.25 * Q[0], 0.75 * P[1] + 0.25 * Q[1]], [0.25 * P[0] + 0.75 * Q[0], 0.25 * P[1] + 0.75 * Q[1]]); } return o; };
  const R = {};
  for (const k in JF_RAW) {
    const f = JF_RAW[k]; let pts = []; for (let i = 0; i < f.length; i += 2) pts.push([f[i], f[i + 1]]);
    pts = sub(sub(pts));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    R[k] = { pts, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hw: (x1 - x0) / 2, top: y0, bot: y1 };
  }
  return R;
})();
/** where the stencil sits on the head (px relative to head centre hc): top = top of the brows, bot = bottom of the mouth, kx = px per stencil px sideways */
const JF_LAY = { std: { top: -19, bot: 92, kx: 0.37 }, brim: { top: -4, bot: 90, kx: 0.33 }, hair: { top: -13, bot: 92, kx: 0.36 } };
const JF_X0 = 252, jfSm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const jkwFace = (p, cx, hc, W, expr, facing, look, lid, lay, skin) => {
  const F = FACE[expr] || FACE.neutral, u = W / 100, kx = lay.kx, ky = (lay.bot - lay.top) / 360, mir = facing < 0, lv = Math.min(1, lid);
  const fcx = cx + 7 * u * facing, c = (u * 0.62) / ky;
  const M = (x, y) => [fcx + ((mir ? 2 * JF_X0 - x : x) - JF_X0) * kx, hc + lay.top + (y - 47) * ky];
  const MP = (a) => a.map(([x, y]) => M(x, y));
  const draw = (pts, fn, fill = INK) => p.poly(pts.map(([x, y]) => { const q = fn ? fn(x, y) : [x, y]; return M(q[0], q[1]); }), fill, 0);
  const scr = (s) => (mir ? -s : s);
  // ---- eyes ----
  const eyeFn = (E, kind) => {
    const happy = kind === "happy" || kind === "squeeze";
    let o = { dot: 1.4, small: 1.15, lid: 1, slit: 0.55, dash: 0.2, happy: 0.6, squeeze: 0.5 }[kind] ?? 1;
    if (!happy) o += (0.2 - o) * lv;
    const arch = kind === "happy" ? 18 : kind === "squeeze" ? 26 : 0;
    const piv = happy ? E.cy + 8 : E.top + (E.cy - E.top) * Math.max(0, 1 - o);
    return (x, y) => { const a = (x - E.cx) / E.hw; return [x + look * 12, piv + (y - piv) * o - arch * (1 - a * a)]; };
  };
  for (const [key, s] of [["Le", -1], ["Re", 1]]) {
    const E = JF[key]; let kind = F.eye[(facing ? scr(s) === facing : scr(s) > 0) ? 1 : 0];
    if (kind === "shock" || kind === "spiral") {
      const k2 = eyeKind(kind, lid);
      if (k2 === "dash") kind = "dash";
      else { const [ex, ey] = M(E.cx, E.cy); eye(p, k2, ex, ey + 3 * u, u * 0.78, scr(s), look, skin); continue; }
    }
    draw(E.pts, eyeFn(E, kind));
  }
  // ---- brows (inner/outer tilt from the preset; the nose stroke hangs from the right brow's inner end) ----
  const [dI, dO] = F.brow;
  const browFn = (B, inner, wy) => (x, y) => { const a = (x - B.cx) / B.hw, t = (a * inner + 1) / 2; return [x, y + (dO + (dI - dO) * t) * c * (wy ? wy(y) : 1)]; };
  draw(JF.Lb.pts, browFn(JF.Lb, 1));
  draw(JF.Rn.pts, browFn(JF.Rn, -1, (y) => 1 - jfSm((y - 105) / 80)));
  draw(JF.Ns.pts);
  // ---- mouth ----
  const mk = F.mouth, Mo = JF.Mo;
  const lift = { frown: -26, smirk: 22, smile: 26, smileWide: 40, grin: 22, laugh: 26, teeth: 10, lick: 24 }[mk] ?? 0;
  const open = { grin: 16, laugh: 34, teeth: 22, lick: 12 }[mk] || 0, sxm = mk === "smileWide" ? 1.08 : 1;
  const mfn = (x, y) => {
    const a = (x - Mo.cx) / Mo.hw;
    let yy = y - (mk === "smirk" ? lift * (a > 0 ? a * a : -0.3 * a * a) : lift * a * a);
    if (mk === "wave") yy += 8 * Math.sin(a * 5.5);
    yy += open * (jfSm((y - 362) / 30) - 0.4);
    return [Mo.cx + (x - Mo.cx) * sxm, yy];
  };
  if (mk === "o" || mk === "O") {
    const big = mk === "O", rx = big ? 40 : 24, ry = big ? 50 : 28, mx = Mo.cx - 4, my = 368 + (big ? 8 : 0);
    p.poly(MP(ellPts(mx, my, rx, ry, 0, 360, 0, 28)), INK, 0);
    p.poly(MP(ellPts(mx, my, rx * 0.55, ry * 0.62, 0, 360, 0, 28)), MOUTH, 0);
  } else {
    if (open) {
      const q = []; for (let x = 222; x <= 350; x += 16) q.push([x, 358]); for (let y = 358; y <= 396; y += 6) q.push([350, y]); for (let x = 350; x >= 262; x -= 16) q.push([x, 396]);
      q.push([252, 394], [238, 386], [226, 374], [220, 364]);
      const ip = q.map(([x, y]) => { const r = mfn(x, y); return M(r[0], r[1]); });
      p.poly(ip, MOUTH, 2.4 * u);
      const bot = 396 + open * 0.6, top0 = 358 - open * 0.4;
      p.clip(ip, () => {
        if (mk !== "lick") { const tb = top0 + (bot - top0) * (mk === "teeth" ? 0.9 : mk === "laugh" ? 0.38 : 0.5); p.poly(MP([[210, top0 - 8], [360, top0 - 8], [360, tb], [210, tb]]), WHITE, 0); }
        if (mk === "laugh" || mk === "lick") p.poly(MP(ellPts(Mo.cx + 4, bot - 6, 36, mk === "lick" ? 22 : 16, 0, 360, 0, 24)), TONGUE, 0);
      });
    }
    draw(Mo.pts, mfn);
  }
};

/** front-facing modern character. O = outfit key | object. opts: expr, blink, look, facing, seed, L/R arm poses (+ heldL/heldR "name:arg"), tilt, headTilt, bob, step, wv, lift, swirl */
export const jkwFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? CAST[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0, light = rad(-120), step = 0, heldL = null, heldR = null, sweat = false } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN, shirt = O.shirt ?? WHITE_SH;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = O.pants ?? TROUSER, armCol = O.arms ?? (O.jacket ? shirt : "#c4c6d0");
  p.rot = null;
  // ---- legs ----
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 8 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 8 * u, O.shoes ?? SHOE);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "fist": return { pts: [s, [X(18), s[1] - 0.22 * HH], [X(26), s[1] - 0.66 * HH]], front: false, fist: true };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      case "spread": return { pts: [s, [X(34), s[1] + 0.12 * HH], [X(70), s[1] + 0.3 * HH]], front: false };
      case "hold": return { pts: [s, [X(14), s[1] + 0.34 * HH], [tcx + side * 0.55 * T.a, s[1] + 0.3 * HH]], front: true };
      case "mic": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (0.6 * H.a), hc + 0.78 * H.b]], front: true };
      case "out": return { pts: [s, [X(26), s[1] + 0.2 * HH], [X(54), s[1] + 0.16 * HH]], front: false };
      case "salute": return { pts: [s, [X(20), s[1] - 0.05 * HH], [cx + side * (H.a * 0.85), hc - 0.62 * H.b]], front: false };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)]; const heldSpec = [heldL, heldR];
  const drawArm = (a, i) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, (a.fist ? 7.5 : 5.5) * u, skin);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u, skin); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u, skin);
    heldProp(p, heldSpec[i], hx, hy, u, i === 0 ? -1 : 1, HH);
  };
  // hijab hair/scarf behind the head is drawn with the head below; arms behind torso first
  arms.forEach((a, i) => { if (!a.front) drawArm(a, i); });
  // shorts / hem under the torso (dark trousers top or shirt tail)
  { const hemC = O.hem ?? (O.shorts ? legCol : shirt);
    const sk = [[tcx - 0.9 * T.a, torsoBot - 0.2 * HH], [tcx + 0.9 * T.a, torsoBot - 0.2 * HH], [tcx + 0.88 * T.a, torsoBot + 0.26 * HH], [tcx - 0.88 * T.a, torsoBot + 0.26 * HH]];
    p.gradFill(sk, legCol, mul(legCol, SH_CLOTH), light); p.poly(sk, null, ow * 0.8); }
  // torso
  p.gradFill(tp, shirt, mul(shirt, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.batik) { const bd = "#e8b83a"; for (let r = 0; r < 9; r++) for (let c = -4; c <= 4; c++) { const x = tcx + (c + (r % 2) * 0.5) * 0.3 * T.a, y = chin + (r + 0.5) * (torsoBot - chin) / 9; p.ell(x, y, 5.2 * u, 5.2 * u, bd, 0); p.ell(x, y, 2.6 * u, 2.6 * u, mul(shirt, [0.55, 0.45, 0.4]), 0); } }
    if (O.stripes) for (const k of [0.34, 0.62]) p.band([[tcx - 1.4 * T.a, chin + k * (torsoBot - chin)], [tcx + 1.4 * T.a, chin + k * (torsoBot - chin)]], O.stripes, 0.07 * HH, 0);
    if (O.vest && !O.vestText) { p.poly([[tcx - 1.4 * T.a, chin + 0.1 * HH], [tcx - 0.18 * T.a, chin + 0.1 * HH], [tcx, chin + 0.42 * HH], [tcx + 0.18 * T.a, chin + 0.1 * HH], [tcx + 1.4 * T.a, chin + 0.1 * HH], [tcx + 1.4 * T.a, torsoBot], [tcx - 1.4 * T.a, torsoBot]], O.vest, 0); for (const k of [0.45, 0.7]) p.band([[tcx - 1.4 * T.a, chin + k * (torsoBot - chin)], [tcx + 1.4 * T.a, chin + k * (torsoBot - chin)]], "#e9e9e9", 0.05 * HH, 0); }
    if (O.vest && O.vestText) { p.poly([[tcx - 1.4 * T.a, chin + 0.12 * HH], [tcx + 1.4 * T.a, chin + 0.12 * HH], [tcx + 1.4 * T.a, torsoBot], [tcx - 1.4 * T.a, torsoBot]], O.vest, 0); const g = p.g; g.save(); g.font = `900 ${23 * u}px Poppins, Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1b1b20"; g.fillText(O.vestText, tcx, chin + 0.55 * (torsoBot - chin)); g.restore(); }
    if (O.sash) { p.band([[tcx - 1.0 * T.a, chin + 0.02 * HH], [tcx + 0.9 * T.a, torsoBot - 0.1 * HH]], "#d62f33", 0.15 * HH, 0); p.band([[tcx - 0.96 * T.a, chin + 0.0 * HH], [tcx + 0.94 * T.a, torsoBot - 0.14 * HH]], "#ffffff", 0.045 * HH, 0); }
    if (O.collar || O.tie) { const cy = chin + 0.02 * HH; p.poly([[tcx - 0.3 * T.a, cy - 0.02 * HH], [tcx, cy + 0.2 * HH], [tcx + 0.3 * T.a, cy - 0.02 * HH]], mul(skin, [0.97, 0.9, 0.86]), 0); }
    if (O.buttons) for (let i = 0; i < 4; i++) p.dot(tcx + 2 * u * facing, chin + (0.34 + i * 0.17) * (torsoBot - chin), 2.4 * u, shirt === WHITE_SH || shirt === "#f3f1ea" ? "#c8cbd8" : "#ffffffaa");
    if (O.buttons || O.collar) p.stroke([[tcx, chin + 0.2 * HH], [tcx + 1 * u * facing, torsoBot - 0.05 * HH]], 1.6 * u, mul(shirt, [0.7, 0.72, 0.8]));
    if (O.jacket && O.tie) { const cy = chin + 0.02 * HH; p.poly([[tcx - 0.34 * T.a, cy], [tcx, cy + 0.62 * HH], [tcx + 0.34 * T.a, cy]], "#fbfbfe", 0); p.poly([[tcx - 0.06 * T.a, cy + 0.08 * HH], [tcx + 0.06 * T.a, cy + 0.08 * HH], [tcx + 0.1 * T.a, cy + 0.5 * HH], [tcx, cy + 0.6 * HH], [tcx - 0.1 * T.a, cy + 0.5 * HH]], O.tieCol || "#b3242a", 1.2 * u); p.stroke([[tcx - 0.36 * T.a, cy], [tcx - 0.08 * T.a, cy + 0.66 * HH]], 2 * u); p.stroke([[tcx + 0.36 * T.a, cy], [tcx + 0.08 * T.a, cy + 0.66 * HH]], 2 * u); }
    if (O.apron) { p.poly([[tcx - 0.62 * T.a, chin + 0.28 * HH], [tcx + 0.62 * T.a, chin + 0.28 * HH], [tcx + 0.72 * T.a, torsoBot + 0.2 * HH], [tcx - 0.72 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.8 * u); p.stroke([[tcx - 0.5 * T.a, chin + 0.28 * HH], [tcx - 0.3 * T.a, chin]], 2 * u, O.apron); p.stroke([[tcx + 0.5 * T.a, chin + 0.28 * HH], [tcx + 0.3 * T.a, chin]], 2 * u, O.apron); }
    if (O.chain) for (const [k, dd] of [[0.22, 0], [0.34, 0.6]]) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = tcx + (t - 0.5) * 0.9 * T.a * (1 + dd * 0.15), y = chin - 0.01 * HH + Math.sin(Math.PI * t) * k * HH; pts.push([x, y]); } p.stroke(pts, 3.6 * u, INK); p.stroke(pts, 2.2 * u, "#dfe3ea"); }
    if (O.collar && !O.tie) { p.stroke([[tcx - 0.3 * T.a, chin + 0.0 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.3 * T.a, chin + 0.0 * HH]], 2.2 * u); }
  });
  p.inkRing(tp, ow, thick);
  arms.forEach((a, i) => { if (a.front) drawArm(a, i); });
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (O.hijab) hijabBehind(p, H, cx, hc, light, ow, O.hijab);
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  // hair / hats on top of the face outline
  const a0 = H.rot;
  if (O.hair && !O.peci && !O.hardhat && !O.helmet) hatOn(p, { hat: "hair", hair: O.hair, jacket: shirt }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: shirt }, hp, H, cx, hc, light, seed, facing, false);
  if (O.bun) bunOn(p, H, cx, hc, light, ow, u, O.hair || HAIR_K);
  if (O.peci) peciOn(p, H, cx, hc, light, ow, u, O.peciCol || PECI, a0);
  if (O.hardhat) hardhatOn(p, H, cx, hc, light, ow, u, O.hardhat);
  if (O.helmet) helmetOn(p, H, cx, hc, light, ow, u, O.helmet, O.face === "jkw");
  if (O.hijab) { const fp = ellPts(cx, hc - H.b * 0.12, H.a * 1.0, H.b * 0.98, 180, 360, 0, 40); p.stroke(fp, 3.4 * u, O.hijab); }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.62 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (O.capBack) capBackOn(p, H, cx, hc, light, ow, u, O.capBack, facing);
  if (O.stubble) stubbleOn(p, cx, hc, W, H, facing);
  if (O.mohawk) mohawkOn(p, H, cx, hc, light, ow, u, O.mohawk, O.mohawkTip);
  if (O.neat && !O.peci) neatHairOn(p, H, cx, hc, light, ow, u, O.neat, facing);
  if (O.apron) { /* apron drawn on the torso below */ }
  if (O.face === "ndm") ndmFace(p, cx, hc, W, expr, facing, look, lid, O.peci ? NF_LAY.peci : O.neat || O.hair ? NF_LAY.hair : NF_LAY.std, skin);
  else if (O.face === "kaj") kajFace(p, cx, hc, W, expr, facing, look, lid, O.capBack ? KF_LAY.cap : KF_LAY.std, skin);
  else if (O.face === "gib") gibFace(p, cx, hc, W, expr, facing, look, lid, O.peci ? GF_LAY.peci : O.neat || O.mohawk ? GF_LAY.hair : GF_LAY.std, skin);
  else if (O.face === "jkw") jkwFace(p, cx, hc, W, expr, facing, look, lid, O.hardhat ? JF_LAY.brim : (O.hair || O.cap) && !O.peci && !O.helmet ? JF_LAY.hair : JF_LAY.std, skin);
  else {
    faceFront(p, cx, hc, W, expr, facing, look, lid, !!(O.hardhat || O.helmet), skin, O.moustache, !!O.stout);
    if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  }
  if (O.glasses) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 13 * u, hc, 13 * u, 11 * u, null, 2.6 * u);
  if (O.glasses) p.stroke([[cx + 7 * u * facing - 1 * u, hc - 1 * u], [cx + 7 * u * facing + 1 * u, hc - 1 * u]], 2.4 * u);
  if (O.earring) { const ex = cx - H.a * 0.97, ey = hc + H.b * 0.18; p.arc(ex, ey, 5 * u, 6 * u, 20, 340, 2.2 * u, "#dfe3ea"); }
  if (O.shades) { for (const s of [-1, 1]) p.poly([[cx + 7 * u * facing + s * 3 * u, hc - 8 * u], [cx + 7 * u * facing + s * 30 * u, hc - 10 * u], [cx + 7 * u * facing + s * 27 * u, hc + 10 * u], [cx + 7 * u * facing + s * 8 * u, hc + 11 * u]], "#15151c", 2.6 * u);
    p.stroke([[cx + 7 * u * facing - 4 * u, hc - 7 * u], [cx + 7 * u * facing + 4 * u, hc - 7 * u]], 3 * u); for (const s of [-1, 1]) p.stroke([[cx + 7 * u * facing + s * 22 * u, hc - 6 * u], [cx + 7 * u * facing + s * 14 * u, hc + 2 * u]], 2.2 * u, "#ffffff"); }
  if (sweat) p.ell(cx + 40 * u * (facing || 1), hc - 22 * u, 3.4 * u, 6 * u, "#9fd4ff", 2 * u);
  p.rot = null;
  if (arms.some((a) => a.swirl)) {
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose peci on its own card (for the C12 "peci blown off" gag): rotate/scale the card */
export const peciCard = (p) => { const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), ow = 5 * u; peciOn(p, H, 300, hc, light, ow, u, PECI, 0); };
/** loose hard hat / helmet cards */
export const hardhatCard = (p, col = "#f6c21a") => { const H = headBlob(3, 118, 0), u = 2 * H.a / 100; hardhatOn(p, H, 300, 560, rad(-120), 5 * u, u, col); };
/** head height (design px) helpers for placing speech/labels above the head */
export const jkwHeadTop = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - HH; };
