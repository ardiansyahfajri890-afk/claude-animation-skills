// Shot plan for "Jalan Menuju Istana" (Part 5). Cut points and word frames are not typed in here: they come from work/cues.json
// (mkcues.py, from the timed narration) and asm5.py puts them where the CUES marker is, so a new recording retimes every shot.
import { clamp, lerp, lerp3, ramp, M, camFromKeys, blinkAt, q } from './motion.js';
const CUES = {"TOTAL": 2754, "shots": [{"id": "hook", "a": 0, "light": "pagi", "b": 100}, {"id": "tugas", "a": 101, "light": "pagi", "b": 243}, {"id": "capres", "a": 244, "light": "siang", "b": 395}, {"id": "pitung", "a": 396, "light": "pagi", "b": 533}, {"id": "cium", "a": 534, "light": "pagi", "b": 639}, {"id": "jk", "a": 640, "light": "siang", "b": 777}, {"id": "lawan", "a": 778, "light": "siang", "b": 842}, {"id": "prabowo", "a": 843, "light": "stage", "b": 939}, {"id": "nomor", "a": 940, "light": "stage", "b": 1033}, {"id": "jari", "a": 1034, "light": "siang", "b": 1152}, {"id": "pilih", "a": 1153, "light": "pagi", "b": 1284}, {"id": "suara", "a": 1285, "light": "stage", "b": 1377}, {"id": "ketat", "a": 1378, "light": "stage", "b": 1417}, {"id": "menang", "a": 1418, "light": "stage", "b": 1548}, {"id": "senayan", "a": 1549, "light": "pagi", "b": 1624}, {"id": "lantik", "a": 1625, "light": "stage", "b": 1746}, {"id": "kirab", "a": 1747, "light": "siang", "b": 1910}, {"id": "warga", "a": 1911, "light": "siang", "b": 1996}, {"id": "ahok", "a": 1997, "light": "siang", "b": 2111}, {"id": "r_kayu", "a": 2112, "light": "shop", "b": 2149}, {"id": "r_wali", "a": 2150, "light": "stage", "b": 2186}, {"id": "r_gub", "a": 2187, "light": "siang", "b": 2217}, {"id": "r_pres", "a": 2218, "light": "pagi", "b": 2274}, {"id": "pertama", "a": 2275, "light": "pagi", "b": 2443}, {"id": "belum", "a": 2444, "light": "sore", "b": 2513}, {"id": "juta", "a": 2514, "light": "stage", "b": 2642}, {"id": "kirakira", "a": 2643, "light": "senja", "b": 2753}], "words": {"hook": [["kalian", 0, 10], ["tahu", 10, 17], ["enggak", 17, 23], ["belum", 40, 46], ["genap", 46, 53], ["dua", 53, 58], ["tahun", 58, 71], ["jadi", 71, 78], ["gubernur", 78, 96]], "tugas": [["pak", 106, 109], ["jokowi", 109, 122], ["dapat", 122, 131], ["tugas", 131, 141], ["yang", 141, 146], ["jauh", 146, 163], ["lebih", 163, 168], ["besar", 168, 180], ["kita", 201, 205], ["lanjut", 205, 212], ["ceritanya", 212, 228]], "capres": [["tanggal", 249, 256], ["empat", 256, 263], ["belas", 263, 270], ["maret", 270, 278], ["2014", 278, 314], ["beliau", 321, 330], ["ditunjuk", 330, 346], ["jadi", 346, 354], ["calon", 354, 367], ["presiden", 367, 383]], "pitung": [["kabar", 401, 408], ["itu", 408, 416], ["beliau", 416, 424], ["sampaikan", 424, 440], ["waktu", 440, 448], ["blusukan", 448, 464], ["di", 464, 470], ["rumah", 470, 475], ["si", 475, 481], ["pitung", 481, 493], ["jakarta", 502, 510], ["utara", 510, 525]], "cium": [["di", 539, 544], ["sana", 544, 559], ["beliau", 569, 578], ["mencium", 578, 596], ["bendera", 596, 607], ["merah", 607, 615], ["putih", 615, 627]], "jk": [["pasangannya", 645, 660], ["adalah", 660, 670], ["pak", 670, 678], ["jusuf", 678, 688], ["kalla", 688, 702], ["yang", 710, 713], ["biasa", 713, 723], ["dipanggil", 723, 737], ["pak", 737, 748], ["jk", 748, 765]], "lawan": [["lawannya", 783, 795], ["cuma", 795, 804], ["satu", 804, 817], ["pasangan", 817, 832]], "prabowo": [["pak", 848, 850], ["prabowo", 850, 862], ["subianto", 862, 883], ["dan", 883, 892], ["pak", 892, 900], ["hatta", 900, 911], ["rajasa", 911, 927]], "nomor": [["pak", 945, 948], ["jokowi", 948, 960], ["dan", 960, 965], ["pak", 965, 972], ["jk", 972, 982], ["dapat", 982, 991], ["nomor", 991, 1004], ["urut", 1004, 1013], ["dua", 1013, 1024]], "jari": [["makanya", 1039, 1050], ["para", 1064, 1069], ["pendukungnya", 1069, 1086], ["kompak", 1086, 1103], ["mengacungkan", 1103, 1121], ["dua", 1121, 1126], ["jari", 1126, 1137]], "pilih": [["tanggal", 1158, 1166], ["sembilan", 1166, 1179], ["juli", 1179, 1188], ["2014", 1188, 1219], ["rakyat", 1227, 1238], ["indonesia", 1238, 1252], ["memilih", 1252, 1272]], "suara": [["lebih", 1290, 1300], ["dari", 1300, 1306], ["seratus", 1306, 1320], ["tiga", 1320, 1329], ["puluh", 1329, 1338], ["juta", 1338, 1348], ["suara", 1348, 1357], ["masuk", 1357, 1367]], "ketat": [["hasilnya", 1383, 1396], ["ketat", 1396, 1405]], "menang": [["pak", 1423, 1427], ["jokowi", 1427, 1439], ["dan", 1439, 1445], ["pak", 1445, 1451], ["jk", 1451, 1460], ["menang", 1460, 1473], ["dengan", 1480, 1485], ["lima", 1485, 1494], ["puluh", 1494, 1504], ["tiga", 1504, 1513], ["persen", 1513, 1523], ["suara", 1523, 1535]], "senayan": [["tanggal", 1554, 1562], ["dua", 1562, 1566], ["puluh", 1566, 1574], ["oktober", 1574, 1586], ["2014", 1586, 1620]], "lantik": [["pak", 1630, 1633], ["jokowi", 1633, 1646], ["resmi", 1646, 1660], ["dilantik", 1660, 1675], ["jadi", 1675, 1681], ["presiden", 1681, 1694], ["indonesia", 1694, 1709], ["yang", 1709, 1717], ["ketujuh", 1717, 1734]], "kirab": [["sesudah", 1752, 1763], ["itu", 1763, 1776], ["beliau", 1785, 1795], ["diarak", 1795, 1807], ["naik", 1807, 1814], ["kereta", 1814, 1822], ["kuda", 1822, 1834], ["dari", 1834, 1841], ["bundaran", 1841, 1853], ["hi", 1853, 1868], ["menuju", 1874, 1881], ["istana", 1881, 1897]], "warga": [["ribuan", 1916, 1925], ["warga", 1925, 1938], ["menyambut", 1938, 1957], ["di", 1957, 1962], ["sepanjang", 1962, 1972], ["jalan", 1972, 1982]], "ahok": [["kursi", 2002, 2010], ["gubernur", 2010, 2021], ["jakarta", 2021, 2036], ["diteruskan", 2036, 2057], ["oleh", 2057, 2062], ["wakilnya", 2062, 2081], ["pak", 2088, 2091], ["ahok", 2091, 2099]], "r_kayu": [["dari", 2117, 2122], ["tukang", 2122, 2130], ["kayu", 2130, 2149]], "r_wali": [["jadi", 2155, 2159], ["wali", 2159, 2166], ["kota", 2166, 2184]], "r_gub": [["jadi", 2192, 2196], ["gubernur", 2196, 2214]], "r_pres": [["sekarang", 2223, 2234], ["jadi", 2234, 2240], ["presiden", 2240, 2262]], "pertama": [["banyak", 2280, 2288], ["yang", 2288, 2294], ["menyebut", 2294, 2305], ["beliau", 2305, 2316], ["presiden", 2316, 2328], ["pertama", 2328, 2342], ["yang", 2342, 2351], ["bukan", 2351, 2363], ["dari", 2363, 2372], ["kalangan", 2372, 2381], ["elite", 2381, 2392], ["politik", 2392, 2409], ["atau", 2409, 2414], ["militer", 2414, 2431]], "belum": [["tapi", 2449, 2458], ["ceritanya", 2458, 2480], ["belum", 2480, 2485], ["selesai", 2485, 2501]], "juta": [["memimpin", 2519, 2532], ["lebih", 2532, 2540], ["dari", 2540, 2549], ["dua", 2549, 2553], ["ratus", 2553, 2563], ["lima", 2563, 2572], ["puluh", 2572, 2581], ["juta", 2581, 2591], ["orang", 2591, 2596], ["itu", 2596, 2605], ["enggak", 2605, 2609], ["gampang", 2609, 2630]], "kirakira": [["kirakira", 2648, 2661], ["apa", 2672, 2678], ["yang", 2678, 2683], ["pertama", 2683, 2690], ["kali", 2690, 2698], ["beliau", 2698, 2707], ["kerjakan", 2707, 2721], ["sebagai", 2721, 2729], ["presiden", 2729, 2747]]}, "source": "voice.mp3 (Whisper word times on the script words)"};
export const FPS = 30, TOTAL = CUES.TOTAL, DECK = 0;
export const SHOTS = CUES.shots;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
export const MISSING = [];                                        // words a shot looked for and the recording did not have (check5.mjs prints them)
/** frame where the n-th `word` of a shot starts (+d); a shot that is not in the recording gets an empty range far before frame 0 */
const R = (id) => SH[id] || { a: -99999, b: -99990 };
const wf = (id, word, n = 0, d = 0) => { const S = SH[id]; if (!S) return -99999; const hit = (CUES.words[id] || []).filter((w) => w[0] === word)[n]; if (!hit) { MISSING.push(id + ':' + word); return S.a; } return Math.max(S.a, Math.min(S.b, hit[1] + d)); };
/** sound cues for audio.py: SFX.push via snd(kind, frame, gain) while the shots are defined */
export const SFX = [];
const snd = (kind, f, g = 1, x = null) => { if (f >= 0 && f < TOTAL) SFX.push(x === null ? [kind, Math.round(f), g] : [kind, Math.round(f), g, x]); return f; };

// ---------- small helpers ----------
const sm = (f, a, b) => M.smooth(ramp(f, a, b));
const pop = (f, f0, d = 9) => (f < f0 ? 0 : M.back(ramp(f, f0, f0 + d)));                      // 0 -> overshoot -> 1
const bump = (f, f0, d = 10) => (f < f0 || f > f0 + d ? 0 : Math.sin(Math.PI * (f - f0) / d));  // 0 -> 1 -> 0
const osc = (f, per, ph = 0) => Math.sin((f + ph) / per * Math.PI * 2);
const stp = (f, f0, per = 18, ph = 0) => q(((((f - f0) / per + ph) % 1) + 1) % 1, 2);          // walk-cycle phase
const hop = (ph) => 0.02 * Math.abs(Math.sin(ph * Math.PI * 2));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hexMix = (a, b, t) => '#' + [16, 8, 0].map((s) => Math.round(lerp((parseInt(a.slice(1), 16) >> s) & 255, (parseInt(b.slice(1), 16) >> s) & 255, t)).toString(16).padStart(2, '0')).join('');
const mixL = (A, B, t) => { const o = { ...A }; for (const k in B) { const a = A[k], b = B[k]; o[k] = typeof a === 'number' && typeof b === 'number' ? lerp(a, b, t) : typeof a === 'string' && typeof b === 'string' && a[0] === '#' && b[0] === '#' ? hexMix(a, b, t) : t < 0.5 ? a : b; } return o; };
const strikeK = (f, ST) => { for (const ts of ST) { if (f >= ts - 3 && f <= ts) return (f - (ts - 3)) / 3; if (f > ts && f <= ts + 5) return 1 - (f - ts) / 10; if (f > ts + 5 && f < ts + 9) return 0.5 * (1 - (f - ts - 5) / 4); } return 0; };
const tr = (dx, dy, fn) => (p) => { p.g.translate(dx, dy); fn(p); };
const spin = (a, fn) => (p) => { p.g.translate(300, 500); p.g.rotate(a); p.g.translate(-300, -500); fn(p); };
// recurring effect cards (X places a card so that design point (300,500) sits on the given world point); TT = toon module, set in fxAt
let TT = null;
const heart = (X, f, f0, c, s, d = 30, dy = 0.6) => { if (f >= f0 && f < f0 + d) { const t = (f - f0) / d; X('heart', (p) => TT.fxHeart(p), [c[0] + 0.05 * Math.sin(t * 6 + f0), c[1] + dy * t, c[2]], s * pop(f, f0, 7) * (1 - 0.7 * sm(f, f0 + d * 0.65, f0 + d))); } };
const spark = (X, f, f0, c, s, d = 16) => { if (f >= f0 && f < f0 + d) X('spark', (p) => TT.fxSpark(p), c, s * bump(f, f0, d)); };
const puff = (X, f, f0, c, s, d = 12) => { if (f >= f0 && f < f0 + d) { const t = q((f - f0) / d, 1); X('puff' + t, tr(150, 320, (p) => TT.fxPuff(p, t)), c, s); } };
const burst = (X, f, f0, c, s, col = '#fff3b0', d = 6) => { if (f >= f0 && f < f0 + d) { const t = q((f - f0) / d, 1); X('burst' + t + col, tr(50, 250, (p) => TT.fxBurst(p, t, col)), c, s); } };

// ---------- lights ----------
const base = { az: 125, el: 44, sky: '#cfe2f6', ground: '#8f8a62', hemi: 1.15, sun: '#fff0d4', sunI: 2.4, fog: '#d6e6f2', fogNear: 70, fogFar: 1100, skyTop: '#4a90dc', skyHor: '#d2e6f4', sat: 1.12, vig: 0.2, shadowExt: 14, unlit: '#ffffff', cloud: '#ffffff' };
export const LIGHTS = {
  stage: { ...base, az: 118, el: 52, sky: '#dfe6ff', ground: '#9a8a80', hemi: 1.25, sun: '#fff4e2', sunI: 2.0, fog: '#1c2440', fogNear: 60, fogFar: 400, skyTop: '#141a33', skyHor: '#1c2440', vig: 0.3, cloud: 'none' },
  shop: { ...base, az: 120, el: 50, sky: '#fff1dc', ground: '#a08468', hemi: 1.25, sun: '#ffe9c8', sunI: 2.1, fog: '#f1e2c8', fogNear: 40, fogFar: 300, skyHor: '#f3e3c3', vig: 0.26 },
  pagi: { ...base },
  siang: { ...base, az: 135, el: 58, sunI: 2.6, skyTop: '#3f84d8' },
  sore: { ...base, az: 160, el: 16, sky: '#b0a0d0', ground: '#7a5844', hemi: 1.05, sun: '#ffbe7c', sunI: 2.7, fog: '#f2c29a', fogNear: 50, fogFar: 800, skyTop: '#7478b8', skyHor: '#ffc88a', gain: '#fff2e2', vig: 0.26, unlit: '#ffe6cc', cloud: '#ffd9c0' },
  mendung: { ...base, el: 48, sky: '#c9ced6', ground: '#7e7c74', hemi: 1.3, sun: '#dfe3ea', sunI: 1.0, fog: '#b9c0c8', fogNear: 40, fogFar: 460, skyTop: '#8d98a6', skyHor: '#c4cbd2', sat: 0.8, vig: 0.3, unlit: '#d8dce2', cloud: '#c9ced6' },
  hutan: { ...base, az: 120, el: 55, sky: '#bfe0c4', ground: '#4f6a48', hemi: 1.0, sun: '#f4ffd8', sunI: 1.9, fog: '#a9c9b0', fogNear: 14, fogFar: 130, skyTop: '#6fa8c8', skyHor: '#bcd9c4', sat: 1.05, vig: 0.3, unlit: '#e4eede' },
  senja: { ...base, az: 170, el: 9, sky: '#8f86c0', ground: '#5a4250', hemi: 0.95, sun: '#ff9c5c', sunI: 2.2, fog: '#c98f8a', fogNear: 40, fogFar: 560, skyTop: '#4a4a8c', skyHor: '#ff9f6a', sat: 1.1, gain: '#ffe9dc', vig: 0.3, unlit: '#edc2ac', cloud: '#f0a890' },
  malam: { ...base, az: 140, el: 40, sky: '#6f84c8', ground: '#2a3050', hemi: 0.8, sun: '#9fb4ff', sunI: 1.15, fog: '#1c2444', fogNear: 30, fogFar: 300, skyTop: '#0e1430', skyHor: '#27325e', sat: 0.9, gain: '#e6ecff', vig: 0.36, cloud: 'none', unlit: '#8f9cc8' },
  fajar: { ...base, az: 140, el: 40, sky: '#a9a4d4', ground: '#4a4458', hemi: 0.9, sun: '#ffd0a8', sunI: 1.5, fog: '#5a5478', fogNear: 30, fogFar: 320, skyTop: '#2a2f5c', skyHor: '#c98a7a', sat: 1.0, gain: '#fff0e6', vig: 0.32, cloud: 'none', unlit: '#c9bcd4' },
};
const TINT = { stage: '#ffffff', shop: '#fff4e6', pagi: '#ffffff', siang: '#ffffff', sore: '#ffe4c8', mendung: '#dcdfe4', hutan: '#e4eede', senja: '#f0c4ae', malam: '#a9b3dc', fajar: '#d2c4d6' };


// ---------- 2D cards drawn here (600x1000 design units, centred on 300,500) ----------
const INK = '#241726';
const FONT = (px, w = 900) => `${w} ${px}px Inter, 'DejaVu Sans', sans-serif`;
const txt = (g, s, x, y, px, fill, stroke = 0, sc = INK) => { g.font = FONT(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = stroke; g.strokeStyle = sc; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
const rr = (g, x0, y0, x1, y1, r) => { g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, r); };
const fitPx = (g, s, px, maxW) => { g.font = FONT(px); const w = g.measureText(s).width; return w > maxW ? px * maxW / w : px; };
/** name board: text on a framed plate */
const signC = (s, bg = '#f6f1de', fg = '#5a2f1a', bd = '#5a2f1a') => (p) => {
  const g = p.g, px = fitPx(g, s, 112, 470); g.font = FONT(px); const W = g.measureText(s).width / 2 + 42, H = px * 0.78;
  g.fillStyle = '#00000030'; rr(g, 300 - W + 12, 500 - H + 14, 300 + W + 12, 500 + H + 14, 24); g.fill();
  g.fillStyle = bg; rr(g, 300 - W, 500 - H, 300 + W, 500 + H, 24); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 7; g.strokeStyle = bd; rr(g, 300 - W + 17, 500 - H + 17, 300 + W - 17, 500 + H - 17, 12); g.stroke();
  txt(g, s, 300, 506, px, fg);
};
/** French flag on a short pole */
const flagFR = (p) => {
  const g = p.g; g.fillStyle = '#6b4f38'; g.fillRect(112, 300, 20, 520); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(112, 300, 20, 520);
  const x0 = 132, y0 = 310, w = 330, h = 220;
  [['#2f4fa0', 0], ['#f7f6f1', 1], ['#d63b34', 2]].forEach(([c, i]) => { g.fillStyle = c; g.fillRect(x0 + i * w / 3, y0, w / 3 + 1, h); });
  g.lineWidth = 14; g.strokeRect(x0, y0, w, h); g.beginPath(); g.arc(122, 296, 18, 0, Math.PI * 2); g.fillStyle = '#e2be55'; g.fill(); g.lineWidth = 8; g.stroke();
};
/** map: Solo (Java) to Europe, the route drawn up to t (0-1) */
const mapC = (t) => (p) => {
  const g = p.g;
  g.fillStyle = '#00000030'; rr(g, 52, 262, 562, 762, 30); g.fill();
  g.fillStyle = '#a9dcef'; rr(g, 40, 250, 550, 750, 30); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.save(); rr(g, 40, 250, 550, 750, 30); g.clip();
  const land = (pts, c = '#9fcf7f') => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
  land([[40, 270], [270, 262], [300, 330], [262, 380], [300, 430], [220, 470], [130, 455], [70, 420], [40, 400]]);   // Europe
  land([[330, 250], [550, 250], [550, 420], [470, 400], [400, 360], [330, 330]], '#c9d98f');                          // Asia
  land([[300, 640], [420, 652], [452, 672], [330, 676]]); land([[458, 600], [520, 598], [512, 640], [470, 646]]); land([[372, 560], [430, 556], [440, 600], [380, 610]]); // Java, Borneo-ish, Sumatra-ish
  g.restore();
  txt(g, 'EROPA', 165, 365, 54, '#ffffff', 14); txt(g, 'SOLO', 380, 715, 46, '#ffffff', 12);
  const P0 = [395, 660], C = [520, 470], P1 = [200, 420], B = (u) => [0, 1].map((k) => (1 - u) * (1 - u) * P0[k] + 2 * u * (1 - u) * C[k] + u * u * P1[k]);
  g.setLineDash([22, 16]); g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = '#d63b34'; g.beginPath();
  for (let i = 0; i <= 40; i++) { const u = (i / 40) * t, [x, y] = B(u); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(P0[0], P0[1], 15, 0, Math.PI * 2); g.fillStyle = '#d63b34'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  const [sx, sy] = B(t);   // little crate riding the route
  g.fillStyle = '#c99a5b'; rr(g, sx - 26, sy - 22, sx + 26, sy + 22, 6); g.fill(); g.lineWidth = 7; g.stroke(); g.beginPath(); g.moveTo(sx - 26, sy); g.lineTo(sx + 26, sy); g.stroke();
  if (t > 0.97) { g.beginPath(); g.arc(P1[0], P1[1], 22, 0, Math.PI * 2); g.fillStyle = '#ffd84a'; g.fill(); g.lineWidth = 8; g.stroke(); }
};
/** envelope of money */
const amplopC = (p) => {
  const g = p.g;
  g.fillStyle = '#00000030'; rr(g, 92, 352, 522, 662, 18); g.fill();
  g.fillStyle = '#f3e2b8'; rr(g, 80, 340, 510, 650, 18); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(84, 346); g.lineTo(295, 490); g.lineTo(506, 346); g.lineWidth = 10; g.stroke();
  g.fillStyle = '#8fbf7a'; rr(g, 150, 300, 440, 380, 10); g.fill(); g.lineWidth = 8; g.stroke();
  txt(g, 'Rp 30 JUTA', 295, 575, 70, '#2f6b3a', 0);
};
/** shout bubble */
const bubbleC = (s, col = '#c9302c') => (p) => {
  const g = p.g; g.beginPath(); g.ellipse(300, 450, 270, 160, 0, 0, Math.PI * 2); g.moveTo(170, 570); g.lineTo(130, 690); g.lineTo(250, 600);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(300, 450, 262, 152, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  txt(g, s, 300, 458, fitPx(g, s, 104, 430), col);
};
/** signpost arrow with a big question mark */
const arahC = (p) => {
  const g = p.g; g.fillStyle = '#6b4f38'; g.fillRect(286, 420, 28, 420); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(286, 420, 28, 420);
  g.beginPath(); g.moveTo(110, 330); g.lineTo(420, 330); g.lineTo(500, 410); g.lineTo(420, 490); g.lineTo(110, 490); g.closePath();
  g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 14; g.stroke(); txt(g, '? ? ?', 290, 414, 92, INK);
};
const iconC = (kind) => (p) => { // round badge with a small symbol, for the recap
  const g = p.g; g.beginPath(); g.arc(300, 500, 170, 0, Math.PI * 2); g.fillStyle = kind === 'tipu' ? '#d63b34' : kind === 'naik' ? '#3f9a5a' : '#f4c531'; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  if (kind === 'naik') { g.beginPath(); g.moveTo(300, 380); g.lineTo(400, 500); g.lineTo(340, 500); g.lineTo(340, 610); g.lineTo(260, 610); g.lineTo(260, 500); g.lineTo(200, 500); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 10; g.stroke(); }
  if (kind === 'tipu') txt(g, '!', 300, 510, 230, '#ffffff', 16);
};


/** market stall: striped awning, table, goods (feet on y = 975) */
const stallC = (c1 = '#d63b34', seed = 0) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  for (const x of [110, 490]) { g.fillStyle = '#8a6a4a'; g.fillRect(x - 9, 470, 18, 505); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(x - 9, 470, 18, 505); }
  g.fillStyle = '#b98a54'; rr(g, 80, 720, 520, 780, 8); g.fill(); g.lineWidth = 12; g.stroke(); g.fillStyle = '#9a6f40'; g.fillRect(96, 780, 408, 150); g.strokeRect(96, 780, 408, 150);
  const cols = ['#e9a13b', '#6aa84f', '#3f8fbf', '#e8475f', '#c9b48a'];
  for (let i = 0; i < 6; i++) { g.fillStyle = cols[(i + seed) % 5]; rr(g, 104 + i * 68, 664 + ((i + seed) % 2) * 14, 160 + i * 68, 722, 8); g.fill(); g.lineWidth = 7; g.stroke(); }
  g.save(); g.beginPath(); g.moveTo(60, 500); g.lineTo(110, 410); g.lineTo(490, 410); g.lineTo(540, 500); g.closePath(); g.clip();
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fffdf6' : c1; g.fillRect(50 + i * 62, 400, 62, 110); } g.restore();
  g.beginPath(); g.moveTo(60, 500); g.lineTo(110, 410); g.lineTo(490, 410); g.lineTo(540, 500); g.closePath(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
};
/** big counter: number + label */
const numC = (n, label) => (p) => {
  const g = p.g; g.fillStyle = '#00000030'; rr(g, 92, 322, 532, 702, 36); g.fill();
  g.fillStyle = '#fff3c9'; rr(g, 80, 310, 520, 690, 36); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, String(n), 300, 455, fitPx(g, String(n), 210, 390), '#c9302c'); txt(g, label, 300, 622, fitPx(g, label, 62, 390), INK);
};
/** ballot box with a paper dropping in (t 0-1) */
const kotakC = (t) => (p) => {
  const g = p.g, y = 330 + 190 * t;
  g.fillStyle = '#fffdf6'; g.save(); g.translate(300, y); g.rotate(0.15 * (1 - t)); g.fillRect(-60, -80, 120, 160); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(-60, -80, 120, 160); g.restore();
  g.fillStyle = '#c9ccd2'; rr(g, 130, 500, 470, 800, 16); g.fill(); g.lineWidth = 14; g.stroke(); g.fillStyle = '#8d929c'; rr(g, 110, 470, 490, 540, 12); g.fill(); g.stroke();
  g.fillStyle = INK; g.fillRect(220, 494, 160, 16); txt(g, 'PILKADA', 300, 670, 62, '#3a3f4a');
};
/** vote bar filling to 90 % (t 0-1) */
const pctC = (t) => (p) => {
  const g = p.g, n = Math.round(90 * t);
  g.fillStyle = '#00000030'; rr(g, 62, 312, 562, 712, 36); g.fill(); g.fillStyle = '#fffdf6'; rr(g, 50, 300, 550, 700, 36); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, n + '%', 300, 440, 200, '#2f7a43'); g.fillStyle = '#dfe3ea'; rr(g, 90, 570, 510, 640, 18); g.fill(); g.lineWidth = 9; g.stroke();
  if (t > 0.02) { g.fillStyle = '#3f9a5a'; rr(g, 90, 570, 90 + 420 * 0.9 * t, 640, 18); g.fill(); g.stroke(); }
};
/** direction sign with text */
const panahC = (s) => (p) => {
  const g = p.g; g.fillStyle = '#6b4f38'; g.fillRect(286, 470, 28, 505); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(286, 470, 28, 505);
  g.beginPath(); g.moveTo(60, 330); g.lineTo(450, 330); g.lineTo(550, 420); g.lineTo(450, 510); g.lineTo(60, 510); g.closePath(); g.fillStyle = '#2f6fb0'; g.fill(); g.lineWidth = 14; g.stroke(); txt(g, s, 270, 426, fitPx(g, s, 92, 350), '#ffffff');
};
/** speech dots */
const dotsC = (p) => { const g = p.g; g.beginPath(); g.ellipse(300, 470, 210, 130, 0, 0, Math.PI * 2); g.moveTo(200, 570); g.lineTo(170, 670); g.lineTo(270, 590); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(300, 470, 202, 122, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); for (const x of [220, 300, 380]) { g.beginPath(); g.arc(x, 470, 24, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); } };

// ---------- Part 4 cards ----------
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
const starPts = (cx, cy, n, r0, r1, sy = 1, a0 = -Math.PI / 2) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, r = i % 2 ? r1 : r0; o.push([cx + r * Math.cos(a), cy + r * sy * Math.sin(a)]); } return o; };
/** plate with stacked lines [{t, px, fg}] */
const plateC = (lines, bg = '#ffe9a8', fg = '#7a1f1f', bd = '#d63b34') => (p) => {
  const g = p.g; let W = 0, H = 0;
  const L = lines.map((l) => { const px = fitPx(g, l.t, l.px, 470); g.font = FONT(px); W = Math.max(W, g.measureText(l.t).width); H += px * 1.14; return { ...l, px }; });
  const hw = W / 2 + 46, hh = H / 2 + 26;
  g.fillStyle = '#00000030'; rr(g, 300 - hw + 12, 500 - hh + 14, 300 + hw + 12, 500 + hh + 14, 26); g.fill();
  g.fillStyle = bg; rr(g, 300 - hw, 500 - hh, 300 + hw, 500 + hh, 26); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 7; g.strokeStyle = bd; rr(g, 300 - hw + 17, 500 - hh + 17, 300 + hw - 17, 500 + hh - 17, 13); g.stroke();
  let y = 500 - H / 2; for (const l of L) { txt(g, l.t, 300, y + l.px * 0.6, l.px, l.fg || fg); y += l.px * 1.14; }
};
/** map of Indonesia (lon/lat -> design units) */
const MAPX = (lon) => 40 + (lon - 94.5) * 11.06, MAPY = (lat) => 372 + (7.6 - lat) * 13.8;
const ISLES = [
  [[95.3, 5.6], [97.5, 5.2], [98.7, 3.7], [100.3, 2.2], [101.8, 1.7], [103.4, 0.5], [104.5, -1.0], [106.0, -2.9], [105.9, -5.8], [104.6, -5.9], [103.0, -4.9], [101.4, -3.2], [100.3, -1.6], [99.1, 0.2], [97.9, 1.7], [96.5, 3.5], [95.3, 4.9]],
  [[105.2, -6.2], [106.2, -5.9], [107.0, -5.9], [108.6, -6.7], [110.4, -6.9], [110.9, -6.4], [112.6, -6.9], [114.4, -7.7], [114.5, -8.7], [112.7, -8.4], [111.0, -8.2], [109.4, -7.8], [108.0, -7.8], [106.5, -7.4], [105.3, -6.9]],
  [[109.0, 1.5], [109.6, 2.0], [111.2, 1.6], [113.0, 3.2], [115.0, 5.0], [116.8, 6.9], [117.7, 6.3], [119.0, 5.2], [118.2, 4.3], [117.6, 3.1], [118.9, 1.0], [117.6, 0.4], [117.5, -0.9], [116.4, -2.2], [116.2, -3.9], [114.7, -4.1], [113.6, -3.4], [111.8, -3.5], [110.2, -2.9], [110.0, -1.4], [109.1, -0.3], [109.0, 0.9]],
  [[119.6, -0.1], [120.1, 0.8], [121.0, 1.3], [123.3, 0.9], [125.0, 1.6], [124.9, 0.9], [123.4, 0.3], [121.5, 0.5], [120.4, 0.4], [120.0, -0.6], [121.2, -0.9], [122.9, -0.9], [123.4, -0.6], [123.3, -1.1], [121.8, -1.7], [121.6, -2.6], [122.6, -3.4], [123.2, -4.4], [122.6, -4.9], [122.0, -4.6], [121.5, -3.6], [120.9, -3.2], [120.8, -4.3], [120.4, -5.6], [119.5, -5.5], [119.6, -3.9], [118.9, -2.8], [119.2, -1.5]],
  [[130.9, -0.9], [132.3, -0.4], [134.1, -0.8], [134.3, -2.5], [135.3, -3.3], [136.4, -2.2], [137.9, -1.5], [139.5, -2.1], [141.0, -2.6], [141.0, -9.1], [139.9, -8.2], [138.9, -8.3], [138.0, -7.4], [137.6, -5.4], [136.0, -4.6], [134.5, -3.9], [133.5, -4.0], [132.8, -2.9], [133.6, -2.4], [132.0, -2.2], [131.0, -1.4]],
];
const ISLETS = [[115.2, -8.4, 7, 5, 0], [116.3, -8.6, 6, 5, 0], [118.0, -8.6, 12, 5, -8], [121.3, -8.6, 17, 4.5, -4], [119.9, -9.7, 10, 5, 10], [124.7, -9.5, 20, 6, 28], [127.9, 0.9, 7, 16, 10], [129.5, -3.1, 16, 5, 0], [126.7, -3.4, 7, 5, 0], [106.1, -2.2, 6, 9, -30], [107.9, -2.9, 5.5, 5, 0], [113.4, -7.05, 9, 3.5, 0], [97.6, 1.1, 4, 9, 35], [131.5, -7.8, 5, 8, -30], [134.5, -6.2, 5, 9, 0]];
const petaC = (title = 'INDONESIA') => (p) => {
  const g = p.g; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 32, 284, 592, 674, 28); g.fill();
  g.fillStyle = '#bfe4f2'; rr(g, 20, 270, 580, 660, 28); g.fill();
  g.save(); rr(g, 20, 270, 580, 660, 28); g.clip();
  g.fillStyle = '#2f6fb0'; g.fillRect(20, 270, 560, 72);
  for (const P_ of ISLES) { poly(g, P_.map(([lo, la]) => [MAPX(lo), MAPY(la)])); g.fillStyle = '#9fcf7f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  for (const [lo, la, a, b, r] of ISLETS) { g.beginPath(); g.ellipse(MAPX(lo), MAPY(la), a, b, r * Math.PI / 180, 0, Math.PI * 2); g.fillStyle = '#9fcf7f'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.restore();
  rr(g, 20, 270, 580, 660, 28); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(20, 342); g.lineTo(580, 342); g.lineWidth = 8; g.stroke();
  txt(g, title, 300, 309, 50, '#ffffff');
};
/** globe; rot 0..1 turns it once */
const globeC = (rot = 0) => (p) => {
  const g = p.g, R = 190; g.lineJoin = 'round';
  g.beginPath(); g.arc(300, 500, R, 0, Math.PI * 2); g.fillStyle = '#4f9fe0'; g.fill();
  g.save(); g.beginPath(); g.arc(300, 500, R, 0, Math.PI * 2); g.clip();
  const lands = [[[-150, -90], [-60, -130], [10, -100], [30, -30], [-30, 30], [-100, 10], [-160, -30]], [[60, 10], [140, 0], [170, 70], [120, 140], [70, 110]], [[-60, 80], [-10, 70], [10, 130], [-40, 170]], [[200, -110], [290, -120], [300, -50], [240, -20], [190, -60]], [[250, 60], [320, 50], [330, 120], [280, 140]]];
  for (const off of [-1040, -520, 0, 520]) for (const L of lands) { poly(g, L.map(([x, y]) => [300 + x + off + rot * 520, 500 + y])); g.fillStyle = '#8fcf6f'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = '#ffffff38'; g.beginPath(); g.ellipse(235, 425, 60, 100, -0.6, 0, Math.PI * 2); g.fill();
  g.restore();
  g.beginPath(); g.arc(300, 500, R, 0, Math.PI * 2); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
};
const ringC = (col = '#d63b34') => (p) => { const g = p.g; g.beginPath(); g.arc(300, 500, 240, 0, Math.PI * 2); g.lineWidth = 26; g.strokeStyle = col; g.stroke(); };
const dotC = (col = '#d63b34') => (p) => { const g = p.g; g.beginPath(); g.arc(300, 500, 150, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(255, 455, 40, 0, Math.PI * 2); g.fillStyle = '#ffffffa0'; g.fill(); };
/** winners' podium: blocks stand on y = 975; JUARA[k] = [centre x, height] */
const JUARA = { 1: [300, 250], 2: [120, 200], 3: [480, 150] };
const juaraC = (p) => {
  const g = p.g; g.lineJoin = 'round';
  for (const k of [2, 3, 1]) { const [cx, h] = JUARA[k];
    g.fillStyle = k === 1 ? '#f4c531' : k === 2 ? '#c9ccd2' : '#d08f4e'; rr(g, cx - 90, 975 - h, cx + 90, 975, 8); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff50'; g.fillRect(cx - 82, 975 - h + 8, 164, 14);
    txt(g, String(k), cx, 975 - h / 2 + 10, 96, '#ffffff', 12); }
};
/** vote chart: bars [{v, col, lab: [lines]}], t 0-1 grows them, line 0-1 draws the 50 % mark, win puts a star on bar 0 */
const chartC = ({ title, bars, t = 1, line = 0, win = 0, num = 1 }) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 42, 244, 582, 784, 30); g.fill();
  g.fillStyle = '#fffdf6'; rr(g, 30, 230, 570, 770, 30); g.fill();
  g.save(); rr(g, 30, 230, 570, 770, 30); g.clip(); g.fillStyle = '#2f4fa0'; g.fillRect(30, 230, 540, 78); g.restore();
  rr(g, 30, 230, 570, 770, 30); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(30, 308); g.lineTo(570, 308); g.lineWidth = 8; g.stroke();
  txt(g, title, 300, 271, 52, '#ffffff');
  const n = bars.length, xs = n === 3 ? [122, 300, 478] : [165, 435], hw = n === 3 ? 74 : 88, Y0 = 668, K = 4.6;
  bars.forEach((b, i) => { const h = b.v * K * t, x = xs[i];
    if (h > 3) { g.fillStyle = b.col; rr(g, x - hw, Y0 - h, x + hw, Y0, 8); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); }
    if (num && h > 62) { const s = (b.v * t).toFixed(2).replace('.', ',') + '%'; txt(g, s, x, Y0 - h + 34, fitPx(g, s, n === 3 ? 36 : 46, hw * 2 - 18), '#ffffff'); }
    b.lab.forEach((s, k) => txt(g, s, x, 698 + k * 30, fitPx(g, s, 28, hw * 2 + 14), INK)); });
  g.beginPath(); g.moveTo(46, Y0); g.lineTo(554, Y0); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  if (line > 0) { const y = Y0 - 50 * K; g.setLineDash([20, 14]); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#c9302c'; g.beginPath(); g.moveTo(48, y); g.lineTo(48 + 504 * line, y); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
    if (line > 0.9) txt(g, '50%', 300, y - 26, 34, '#c9302c', 9, '#fffdf6'); }
  if (win) { const h = bars[0].v * K * t; poly(g, starPts(xs[0], Y0 - h - 46, 5, 40, 17)); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
};
/** Kartu Jakarta Sehat / Pintar */
const kartuC = (kind) => (p) => {
  const g = p.g, c1 = kind === 'sehat' ? '#2f9a5a' : '#2f6fb0', c2 = kind === 'sehat' ? '#e9f7ee' : '#e6f0fb', nm = kind === 'sehat' ? 'SEHAT' : 'PINTAR'; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 72, 364, 552, 664, 30); g.fill();
  g.fillStyle = c2; rr(g, 60, 350, 540, 650, 30); g.fill();
  g.save(); rr(g, 60, 350, 540, 650, 30); g.clip(); g.fillStyle = c1; g.fillRect(60, 350, 480, 96); g.restore();
  rr(g, 60, 350, 540, 650, 30); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, 'KARTU JAKARTA', 300, 401, 46, '#ffffff');
  txt(g, nm, 372, 522, fitPx(g, nm, 88, 286), c1);
  g.strokeStyle = INK;
  if (kind === 'sehat') { g.fillStyle = c1; rr(g, 96, 476, 204, 584, 22); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(138, 496, 24, 68); g.fillRect(116, 518, 68, 24); }
  else { poly(g, [[112, 536], [112, 572], [150, 592], [188, 572], [188, 536], [150, 556]]); g.fillStyle = c1; g.fill(); g.lineWidth = 8; g.stroke();
    poly(g, [[150, 480], [222, 514], [150, 548], [78, 514]]); g.fillStyle = c1; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(222, 514); g.lineTo(222, 562); g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(222, 568, 9, 0, Math.PI * 2); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = c1 + '66'; rr(g, 236, 584, 512, 602, 9); g.fill(); rr(g, 236, 612, 430, 628, 8); g.fill();
};
/** newspaper front page with a car photo */
const koranC = (h1, h2) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  g.fillStyle = '#00000030'; rr(g, 82, 254, 542, 774, 10); g.fill();
  g.fillStyle = '#f4efe2'; rr(g, 70, 240, 530, 760, 10); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  txt(g, 'KORAN HARI INI', 300, 286, 38, INK); g.fillStyle = INK; g.fillRect(94, 314, 412, 7);
  txt(g, h1, 300, 364, fitPx(g, h1, 62, 404), '#c9302c'); txt(g, h2, 300, 424, fitPx(g, h2, 46, 404), INK);
  g.fillStyle = '#bfe0f2'; rr(g, 100, 462, 500, 652, 6); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#9fcf7f'; g.fillRect(104, 606, 392, 42);
  poly(g, [[150, 612], [150, 562], [192, 552], [222, 506], [372, 506], [404, 552], [450, 562], [450, 612]]); g.fillStyle = '#2f3644'; g.fill(); g.lineWidth = 7; g.stroke();
  g.fillStyle = '#bfe3f2'; poly(g, [[232, 517], [292, 517], [292, 550], [211, 550]]); g.fill(); g.lineWidth = 5; g.stroke(); g.beginPath(); g.rect(302, 517, 60, 33); g.fill(); g.stroke();
  for (const x of [212, 392]) { g.beginPath(); g.arc(x, 614, 28, 0, Math.PI * 2); g.fillStyle = '#232227'; g.fill(); g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(x, 614, 11, 0, Math.PI * 2); g.fillStyle = '#c9ccd2'; g.fill(); }
  g.fillStyle = '#8a8478'; for (let i = 0; i < 4; i++) g.fillRect(100, 676 + i * 20, i === 3 ? 250 : 400, 8);
};
const vsC = (p) => { const g = p.g; g.lineJoin = 'round'; poly(g, starPts(300, 500, 12, 215, 150)); g.fillStyle = '#c9302c'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); txt(g, 'VS', 300, 510, 170, '#ffffff', 14); };
const kabarC = (p) => { const g = p.g; g.lineJoin = 'round'; poly(g, starPts(300, 500, 14, 285, 212, 0.86)); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  txt(g, 'KABAR', 300, 452, 98, '#c9302c'); txt(g, 'BESAR!', 300, 552, 92, '#c9302c'); };
/** small town: three little houses and a name plate */
const kotaC = (name) => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.strokeStyle = INK;
  g.beginPath(); g.ellipse(300, 598, 250, 46, 0, 0, Math.PI * 2); g.fillStyle = '#9fcf7f'; g.fill(); g.lineWidth = 10; g.stroke();
  [[120, 590, 120, 88, '#f3e2b8', '#b5533a'], [404, 588, 110, 80, '#e9d3c0', '#b5533a'], [240, 606, 150, 118, '#f6f1de', '#8a5a3a']].forEach(([x, yb, w, h, c, rc]) => {
    g.fillStyle = c; g.fillRect(x, yb - h, w, h); g.lineWidth = 9; g.strokeRect(x, yb - h, w, h);
    poly(g, [[x - 16, yb - h], [x + w / 2, yb - h - 0.5 * w], [x + w + 16, yb - h]]); g.fillStyle = rc; g.fill(); g.stroke();
    g.fillStyle = '#6b4f38'; g.fillRect(x + w / 2 - 14, yb - 0.52 * h, 28, 0.52 * h); g.lineWidth = 6; g.strokeRect(x + w / 2 - 14, yb - 0.52 * h, 28, 0.52 * h); });
  const px = fitPx(g, name, 62, 380); g.font = FONT(px); const W = g.measureText(name).width / 2 + 30;
  g.fillStyle = '#fffdf6'; rr(g, 300 - W, 652, 300 + W, 652 + px * 1.5, 16); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); txt(g, name, 300, 652 + px * 0.8, px, '#5a2f1a');
};
/** shout bubble; right = tail on the right */
const teriakC = (s, col = '#c9302c', right = false) => (p) => {
  const g = p.g, X_ = (x) => (right ? 600 - x : x);
  g.beginPath(); g.ellipse(300, 450, 270, 160, 0, 0, Math.PI * 2); g.moveTo(X_(170), 570); g.lineTo(X_(130), 690); g.lineTo(X_(250), 600);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(300, 450, 262, 152, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  txt(g, s, 300, 458, fitPx(g, s, 104, 430), col);
};
/** tall signpost (foot on y = 975) with an arrow board */
const tiangC = (s) => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.fillStyle = '#6b4f38'; g.fillRect(286, 330, 28, 645); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(286, 330, 28, 645);
  poly(g, [[90, 180], [420, 180], [510, 260], [420, 340], [90, 340]]); g.fillStyle = '#f4c531'; g.fill(); g.lineWidth = 14; g.stroke(); txt(g, s, 268, 266, fitPx(g, s, 96, 300), INK);
};

// ---------- Part 5 cards ----------
/** horse, side view facing right (hooves on y = 975); ph 0-1 is one trot cycle */
const kudaC = (ph = 0, col = '#8a5a34', dark = '#3a2418') => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.lineCap = 'round';
  const far = hexMix(col, INK, 0.28), bob = 7 * Math.sin(Math.PI * 4 * ph);
  const limb = (pts, w, c) => { for (const [ww, cc] of [[w + 13, INK], [w, c]]) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = ww; g.strokeStyle = cc; g.stroke(); } };
  const leg = (x0, y0, pp, c) => { const a = Math.PI * 2 * pp, sw = Math.sin(a), up = Math.max(0, Math.cos(a)), hx = x0 + 52 * sw, hy = 962 - 64 * up, kx = (x0 + hx) / 2 + 26 * up + 8, ky = (y0 + hy) / 2 - 12 * up;
    limb([[x0, y0 + bob], [kx, ky], [hx, hy]], 25, c); limb([[hx - 3, hy], [hx + 15, hy + 3]], 19, '#2a2024'); };
  leg(392, 700, ph + 0.5, far); leg(206, 700, ph, far);
  limb([[150, 610 + bob], [104, 660 + bob], [96, 770 + bob + 16 * Math.sin(Math.PI * 2 * ph)]], 30, dark);
  g.save(); g.translate(0, bob);
  poly(g, [[392, 588], [462, 462], [520, 486], [462, 700]]); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(296, 650, 162, 84, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.stroke();
  g.beginPath(); g.ellipse(420, 640, 60, 70, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill();
  poly(g, [[474, 452], [468, 398], [498, 436]]); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.stroke();
  g.save(); g.translate(500, 478); g.rotate(0.62); g.beginPath(); g.ellipse(38, 0, 80, 41, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 12; g.stroke();
  g.beginPath(); g.ellipse(96, 4, 26, 30, 0, 0, Math.PI * 2); g.fillStyle = hexMix(col, '#ffffff', 0.25); g.fill(); g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(102, -6, 5, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(22, -12, 9, 0, Math.PI * 2); g.fill();
  g.lineWidth = 9; g.strokeStyle = '#c9302c'; g.beginPath(); g.moveTo(62, -40); g.lineTo(66, 40); g.stroke(); g.restore();
  limb([[466, 430], [428, 500], [396, 580]], 22, dark);
  rr(g, 238, 566, 352, 668, 12); g.fillStyle = '#c9302c'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); rr(g, 250, 578, 340, 656, 8); g.lineWidth = 6; g.strokeStyle = '#f4c531'; g.stroke();
  g.lineWidth = 8; g.strokeStyle = '#3a2a24'; g.beginPath(); g.moveTo(402, 600); g.lineTo(418, 700); g.stroke();
  g.restore();
  leg(412, 706, ph, col); leg(186, 706, ph + 0.5, col);
};
/** a knot of onlookers with little flags: three behind, two in front (feet on y = 975); wv -1..1 swings the flags */
const CROWD_SK = ['#e2ad7e', '#cf9565', '#ecc097'], CROWD_SH = ['#e9a13b', '#5f9f8f', '#4f6f9f', '#e79ab0', '#f6f5f0', '#c9685a', '#7ea4c7', '#6f9b70'], CROWD_HJ = ['#7a4f86', '#2f6b6b', '#c9685a', '#2f4a7a'];
const crowdC = (seed = 0, wv = 0, flags = true) => (p) => {
  const g = p.g; g.lineJoin = 'round'; g.lineCap = 'round';
  const one = (x, yb, k, i) => { const sk = CROWD_SK[(i + seed) % 3], sh = CROWD_SH[(i * 3 + seed * 5) % 8], hij = (i + seed * 2) % 3 === 1, hc = yb - 250 * k, R = 62 * k;
    const side = (i + seed) % 2 ? 1 : -1, ax = x + side * 56 * k, ay = yb - 165 * k, hx = ax + side * 30 * k, hy = hc - 66 * k;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(hx, hy); g.lineWidth = 22 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12 * k; g.strokeStyle = hexMix(sh, INK, 0.3); g.stroke();
    if (flags) { g.save(); g.translate(hx, hy); g.rotate(side * 0.1 + 0.16 * wv * (i % 2 ? 1 : -1)); g.fillStyle = '#d9c9a2'; g.fillRect(-4 * k, -128 * k, 8 * k, 134 * k); g.lineWidth = 3 * k; g.strokeStyle = INK; g.strokeRect(-4 * k, -128 * k, 8 * k, 134 * k);
      const x0 = side > 0 ? 4 * k : -76 * k; g.fillStyle = '#d63b34'; g.fillRect(x0, -128 * k, 72 * k, 26 * k); g.fillStyle = '#fffdf6'; g.fillRect(x0, -102 * k, 72 * k, 26 * k); g.lineWidth = 5 * k; g.strokeRect(x0, -128 * k, 72 * k, 52 * k); g.restore(); }
    rr(g, x - 64 * k, yb - 205 * k, x + 64 * k, yb + 30, 40 * k); g.fillStyle = sh; g.fill(); g.lineWidth = 9 * k; g.strokeStyle = INK; g.stroke();
    if (hij) { g.beginPath(); g.ellipse(x, hc + 10 * k, R * 1.18, R * 1.26, 0, 0, Math.PI * 2); g.fillStyle = CROWD_HJ[(i + seed) % 4]; g.fill(); g.lineWidth = 8 * k; g.stroke(); }
    g.beginPath(); g.ellipse(x, hc, R * (hij ? 0.86 : 1), R * (hij ? 0.9 : 1.04), 0, 0, Math.PI * 2); g.fillStyle = sk; g.fill(); g.lineWidth = 8 * k; g.stroke();
    if (!hij) { g.beginPath(); g.arc(x, hc - 2 * k, R * 1.03, Math.PI * 1.06, Math.PI * 1.94); g.closePath(); g.fillStyle = (i + seed) % 5 === 4 ? '#b9b6b2' : '#211c20'; g.fill(); g.lineWidth = 8 * k; g.stroke(); }
    for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 22 * k, hc + 6 * k, 6.5 * k, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); }
    g.beginPath(); g.arc(x, hc + 18 * k, 21 * k, 0.12 * Math.PI, 0.88 * Math.PI); g.lineWidth = 6 * k; g.strokeStyle = INK; g.stroke();
  };
  [[100, 905, 1.22, 0], [300, 895, 1.22, 1], [500, 905, 1.22, 2]].forEach((a) => one(...a));
  [[196, 975, 1.42, 3], [408, 975, 1.42, 4]].forEach((a) => one(...a));
};
/** state emblem, simplified: golden bird, shield, ribbon */
const garudaC = (p) => {
  const g = p.g, GOLD_ = '#e9b93a', GD = '#b9861f'; g.lineJoin = 'round';
  for (const s of [-1, 1]) for (let i = 5; i >= 0; i--) { const a = (-0.95 + i * 0.3) , x1 = 300 + s * (200 + 46 * Math.cos(a) ) , y1 = 470 + 190 * Math.sin(a);
    poly(g, [[300 + s * 40, 430], [300 + s * 60, 540], [x1, y1 + 34], [x1 + s * 14, y1 - 10]]); g.fillStyle = i % 2 ? GOLD_ : '#f2cd5a'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); }
  for (let i = -3; i <= 3; i++) { poly(g, [[300 + i * 12, 590], [300 + i * 30 - 14, 716 - Math.abs(i) * 14], [300 + i * 30 + 14, 716 - Math.abs(i) * 14]]); g.fillStyle = i % 2 ? GOLD_ : '#f2cd5a'; g.fill(); g.lineWidth = 8; g.stroke(); }
  g.beginPath(); g.ellipse(300, 500, 74, 112, 0, 0, Math.PI * 2); g.fillStyle = GOLD_; g.fill(); g.lineWidth = 10; g.stroke();
  g.beginPath(); g.ellipse(292, 372, 40, 42, 0, 0, Math.PI * 2); g.fillStyle = GOLD_; g.fill(); g.lineWidth = 10; g.stroke();
  poly(g, [[262, 362], [214, 380], [262, 392]]); g.fillStyle = GD; g.fill(); g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(280, 364, 6, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
  poly(g, [[246, 446], [354, 446], [354, 520], [300, 580], [246, 520]]); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); poly(g, [[246, 446], [354, 446], [354, 520], [300, 580], [246, 520]]); g.clip(); g.fillStyle = '#c9302c'; g.fillRect(246, 446, 54, 56); g.fillRect(300, 502, 54, 80); g.restore();
  poly(g, [[246, 446], [354, 446], [354, 520], [300, 580], [246, 520]]); g.lineWidth = 9; g.stroke();
  g.fillStyle = INK; rr(g, 282, 484, 318, 528, 6); g.fill(); poly(g, starPts(300, 506, 5, 14, 6)); g.fillStyle = '#f4c531'; g.fill();
  g.beginPath(); g.moveTo(170, 742); g.quadraticCurveTo(300, 800, 430, 742); g.lineTo(424, 786); g.quadraticCurveTo(300, 846, 176, 786); g.closePath(); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
};
/** ballot box on a small table (legs on y = 975); a folded ballot drops in as t goes 0-1 */
const kotak5C = (t = 0) => (p) => {
  const g = p.g; g.lineJoin = 'round';
  for (const x of [150, 450]) { g.fillStyle = '#8a6a4a'; g.fillRect(x - 13, 772, 26, 203); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(x - 13, 772, 26, 203); }
  g.fillStyle = '#b98a54'; rr(g, 84, 724, 516, 778, 9); g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
  if (t > 0 && t < 1) { g.save(); g.beginPath(); g.rect(0, 0, 600, 452); g.clip(); g.translate(300, 150 + 330 * t); g.rotate(0.2 * (1 - t)); g.fillStyle = '#fffdf6'; g.fillRect(-58, -76, 116, 152); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(-58, -76, 116, 152);
    g.fillStyle = '#a9a7b4'; for (let i = 0; i < 3; i++) g.fillRect(-38, -44 + i * 34, 76, 10); g.restore(); }
  g.fillStyle = '#cfd3da'; rr(g, 150, 462, 450, 724, 14); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#9499a3'; rr(g, 130, 430, 470, 498, 12); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(222, 455, 156, 16);
  txt(g, 'KOTAK', 300, 572, 62, '#3a3f4a'); txt(g, 'SUARA', 300, 644, 62, '#3a3f4a');
};
/** number rosette (ballot number) */
const nomorC = (n, col = '#c9302c') => (p) => { const g = p.g; g.lineJoin = 'round'; poly(g, starPts(300, 500, 16, 250, 214)); g.fillStyle = col; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(300, 500, 176, 0, Math.PI * 2); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 10; g.stroke(); txt(g, String(n), 300, 514, 250, col); };
/** a folded ballot (drawn large; used small) */
const suratC = (p) => { const g = p.g; g.lineJoin = 'round'; g.fillStyle = '#fffdf6'; rr(g, 170, 320, 430, 680, 16); g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#a9a7b4'; for (let i = 0; i < 4; i++) g.fillRect(215, 395 + i * 62, 170, 24); };
/** the map with the first n places of pts marked */
const petaN = (title, pts, n, cols = ['#f4c531']) => (p) => { petaC(title)(p); const g = p.g;
  for (let i = 0; i < Math.min(n, pts.length); i++) { g.beginPath(); g.arc(MAPX(pts[i][0]), MAPY(pts[i][1]), 9.5, 0, Math.PI * 2); g.fillStyle = cols[i % cols.length]; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(); } };

// ---------- shots ----------
const HIDE = ['m_solo', 'm_papan', 'm_potong', 'm_rangka', 'm_kursi', 'k_solo', 'k_p1', 'k_p2', 'k_p3', 'k_bagus', 'k_jelek', 'u_plang', 'a_plang', 's_karung',
  'r_sewa', 'r_plang', 'r_bangku', 'r_k1', 'r_k2', 'r_k3', 'r_meja', 'r_kursiMiring', 'r_gerobak', 'r_kursiJatuh', 'r_truk', 'u_balai', 'u_flag', 's_pasar',
  'u_mobil', 'r_mobil', 'r_smk', 's_pusk', 's_plus', 'j_kursi', 'p_flag'];
const SC = { adik1: 0.72, adik2: 0.66 };
const NOMIMBAR = (W) => { W.obj.p_mimbar = { v: false }; };
const U = 0.00225;                                              // metres per design unit at scale 1
const PL = (lines, bg, fg, bd) => plateC(lines.map(([t, px]) => ({ t, px })), bg, fg, bd);
const GOLD = ['#ffe9a8', '#7a1f1f', '#d63b34'], BLUE = ['#eef3fb', '#1f3a5f', '#2f4fa0'], CREAM = ['#f6f1de', '#5a2f1a', '#5a2f1a'], GREEN = ['#e9f3dc', '#2f6b3a', '#2f6b3a'], RED = ['#fffdf6', '#c9302c', '#c9302c'];
const conf = (X, f, f0, c, s) => { if (f >= f0) { const t = q(((f - f0) / 90) % 1, 2); X('conf' + t, (p) => TT.fxConfetti(p, t), c, s); } };
const K = (f, pos, look, fov) => ({ f, pos, look, fov });
const mapAt = (C, S_) => (lon, lat, dz = 0.03) => [C[0] + (MAPX(lon) - 300) * U * S_, C[1] + (500 - MAPY(lat)) * U * S_, C[2] + dz];
const KICKS = [], FLASH = [];
const kick = (f, a = 0.03) => { KICKS.push({ f, a }); return f; };
const DEF = {};

// "Kalian tahu enggak? Belum genap dua tahun jadi gubernur,"
{ const s = R('hook'), tTahu = wf('hook', 'tahu'), tBelum = wf('hook', 'belum'), tDua = wf('hook', 'dua'), tTahun = wf('hook', 'tahun'), tJadi = wf('hook', 'jadi');
  snd('pop', tTahu, 0.42); snd('blip', tTahu + 2, 0.3, 72); snd('pop', tBelum, 0.45); snd('flip', tDua, 0.32); snd('flip', tTahun, 0.32); snd('thunk', kick(tJadi, 0.02), 0.4); snd('pop', tJadi + 1, 0.4);
  DEF.hook = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.1, 0.65, 6.0], [0.08, 1.32, 0], 33), K(s.b, [0.1, 0.65, 5.7], [0.08, 1.33, 0], 33.4)],
    act: (f, A) => A('gubernur', [-0.34, 0, 0], { expr: f < tBelum ? 'grin' : 'smile', R: f < tBelum - 4 ? 'wave' : 'show', wv: q(osc(f, 13) * 1.3, 1), look: f >= tBelum ? 0.5 : 0 }),
    fx: (f, X) => {
      if (f >= tTahu && f < tBelum) X('q', (p) => TT.fxQ(p), [0.3, 2.14 + 0.03 * osc(f, 24), 0.3], 0.44 * pop(f, tTahu, 8) * (1 - sm(f, tBelum - 8, tBelum)));
      if (f >= tBelum) { const y = f < tDua ? 2012 : f < tTahun ? 2013 : 2014; X('cal' + y, (p) => TT.fxCalendar(p, y), [0.46, 2.02, 0.3], 0.46 * pop(f, tBelum, 9) * (1 + 0.1 * (bump(f, tDua, 7) + bump(f, tTahun, 7)))); }
      if (f >= tJadi) X('sGUBJ', signC('GUBERNUR', ...GOLD), [-0.34, 2.1, 0.3], 0.6 * pop(f, tJadi, 8));
    } };
}
// "Pak Jokowi dapat tugas yang jauh lebih besar. Kita lanjut ceritanya."
{ const s = R('tugas'), tDapat = wf('tugas', 'dapat'), tTugas = wf('tugas', 'tugas'), tLebih = wf('tugas', 'lebih'), tKita = wf('tugas', 'kita'), tLanjut = wf('tugas', 'lanjut');
  snd('whoosh', tDapat - 2, 0.35, 2200); snd('thunk', tTugas, 0.3, 110); snd('pop', tTugas, 0.4); snd('whoosh', tLebih - 3, 0.4, 2600); snd('thunk', kick(tLebih + 2, 0.04), 0.45); snd('sparkle', tLebih + 3, 0.42, 91); snd('pop', tLanjut, 0.45);
  DEF.tugas = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.05, 0.65, 5.9], [0.05, 1.3, 0], 33), K(tLebih - 4, [0.05, 0.65, 5.75], [0.05, 1.3, 0], 33), K(tLebih + 12, [0.08, 0.65, 6.3], [0.08, 1.36, 0], 34), K(s.b, [0.08, 0.65, 6.1], [0.08, 1.37, 0], 34.5)],
    act: (f, A) => { const sh = f >= tTugas, go = f >= tKita;
      A('gubernur', [-0.32, sh ? 0.05 * bump(f, tTugas, 9) : 0, 0], { expr: go ? 'grin' : sh ? (f < tLebih ? 'ooh' : 'amazed') : 'smile', L: sh && !go ? 'cheek' : 'hang', R: go ? 'pointUp' : 'hang', look: sh && !go ? 0.5 : 0.2 }); },
    fx: (f, X) => {
      if (f >= tDapat && f < tLebih + 6) { const k = M.easeOut(ramp(f, tDapat, tDapat + 12)), st = f >= tTugas; X('paperT' + (st ? 1 : 0), (p) => TT.fxPaper(p, st ? 'TUGAS|BARU' : ''), [0.44, lerp(3.3, 2.02, k), 0.3], 0.5 * (1 + 0.12 * bump(f, tTugas, 8)) * (1 - sm(f, tLebih - 2, tLebih + 6)), { roll: 0.1 * (1 - k) - 0.04 }); }
      burst(X, f, tLebih + 1, [0.1, 2.3, 0.5], 1.0, '#fff3b0', 7);
      if (f >= tLebih + 2 && f < tKita + 6) X('pTUGAS', PL([['TUGAS', 76], ['LEBIH BESAR', 96]], ...GOLD), [0.12, 2.32, 0.5], 0.84 * pop(f, tLebih + 2, 9) * (1 - sm(f, tKita - 2, tKita + 6)));
      if (f >= tLanjut) X('bLANJUT', bubbleC('LANJUT!', '#2f6fb0'), [0.3, 2.2, 0.5], 0.62 * pop(f, tLanjut, 8));
      [[tLebih + 8, -0.7, 2.0], [tLebih + 16, 0.84, 1.95]].forEach(([f0, x, y]) => spark(X, f, f0, [x, y, 0.5], 0.22, 18));
    } };
}
// "Tanggal empat belas Maret 2014, beliau ditunjuk jadi calon presiden."
{ const s = R('capres'), tEmpat = wf('capres', 'empat'), tMaret = wf('capres', 'maret'), t2014 = wf('capres', '2014'), tBeliau = wf('capres', 'beliau'), tDit = wf('capres', 'ditunjuk'), tCalon = wf('capres', 'calon'), tPres = wf('capres', 'presiden');
  FLASH.push(s.a); snd('flash', s.a, 1); snd('pop', s.a + 6, 0.45); snd('blip', tEmpat, 0.3, 72); snd('blip', tMaret, 0.3, 74); snd('blip', t2014, 0.3, 77); snd('pop', tDit - 2, 0.42); snd('stamp', tDit + 8, 0.42); snd('thunk', kick(tCalon, 0.04), 0.45); snd('ding', tCalon, 0.45); snd('sparkle', tCalon + 1, 0.42, 91); snd('applause', tCalon + 2, 0.24, 2.0);
  DEF.capres = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [-0.5, 0.7, 5.3], [-0.5, 1.33, 0.2], 32), K(tBeliau - 8, [-0.5, 0.7, 4.8], [-0.5, 1.34, 0.2], 32.3), K(tBeliau + 22, [0.1, 0.65, 6.4], [0.08, 1.3, 0.2], 34), K(s.b, [0.1, 0.65, 6.2], [0.08, 1.31, 0.2], 34.5)],
    act: (f, A) => { const got = f >= tDit + 8, ok = f >= tCalon;
      A('gubKerja', [-0.38, ok ? 0.05 * bump(f, tCalon, 9) : 0, 0.2], { expr: ok ? 'grin' : got ? 'ooh' : 'smile', R: ok && f >= tPres ? 'wave' : got && !ok ? 'show' : 'hang', L: f >= tEmpat && f < tBeliau - 6 ? 'pointUp' : 'hang', wv: q(osc(f, 13) * 1.3, 1), look: f >= tEmpat && f < tBeliau - 6 ? -0.5 : got && !ok ? 0.5 : 0 }); },
    fx: (f, X) => {
      if (f < tBeliau + 14) X('cal14', (p) => TT.fxCalendar(p, 14, 'MAR 2014'), [-0.67, 2.16, 0.4], 0.5 * pop(f, s.a + 6, 10) * (1 + 0.09 * (bump(f, tEmpat, 8) + bump(f, tMaret, 8) + bump(f, t2014, 8))) * (1 - sm(f, tBeliau + 2, tBeliau + 14)));
      if (f >= tDit - 2 && f < tCalon + 4) { const st = f >= tDit + 8; X('mandat' + (st ? 1 : 0), (p) => TT.fxPaper(p, st ? 'MANDAT' : ''), [0.5, 2.04, 0.5], 0.52 * pop(f, tDit - 2, 9) * (1 + 0.12 * bump(f, tDit + 8, 8)) * (1 - sm(f, tCalon - 4, tCalon + 4)), { roll: -0.05 }); }
      burst(X, f, tCalon - 1, [0.08, 2.45, 0.5], 0.9, '#fff3b0', 7);
      if (f >= tCalon) X('pCAPRES', PL([['CALON', 84], ['PRESIDEN', 104]], ...GOLD), [0.08, 2.46, 0.6], 0.84 * pop(f, tCalon, 9) * (1 + 0.05 * bump(f, tPres, 9)));
      conf(X, f, tCalon + 2, [0.08, 2.2, 1.2], 1.6);
    } };
}
// "Kabar itu beliau sampaikan waktu blusukan di Rumah Si Pitung, Jakarta Utara."
{ const s = R('pitung'), tDi = wf('pitung', 'di'), tRumah = wf('pitung', 'rumah'), tJkt = wf('pitung', 'jakarta');
  for (let f0 = s.a + 8; f0 < tDi - 6; f0 += 15) snd('shutter', f0, 0.34);
  snd('whoosh', tDi - 8, 0.3, 1500); snd('thunk', kick(tRumah, 0.02), 0.42); snd('pop', tRumah + 1, 0.42); snd('pop', tJkt, 0.45); snd('amb', s.a, 0.5, ['sea', R('cium').b]);
  DEF.pitung = { sets: ['pitung'], ext: 26,
    cam: [K(s.a, [0.0, 1.45, 6.8], [0, 1.32, 0.2], 36), K(tDi - 10, [0.0, 1.45, 6.6], [0, 1.33, 0.2], 36), K(tRumah + 8, [0.3, 1.7, 8.8], [0.15, 2.7, -8], 41), K(s.b, [0.3, 1.7, 8.6], [0.15, 2.73, -8], 41)],
    act: (f, A) => {
      A('gubKerja', [-0.05, 0, 0], { expr: Math.floor(f / 11) % 2 ? 'grin' : 'smile', R: 'show', L: 'hip', look: Math.floor(f / 40) % 2 ? 0.4 : -0.4 });
      A('wartawan1', [-0.7, 0, 0.8], { facing: 1, expr: 'ooh', R: 'point', propR: 'mic', look: 0.7 });
      A('wartawan2', [0.64, 0, 0.9], { facing: -1, expr: 'smile', L: 'holdUp', propL: 'camera', look: -0.7 });
    },
    fx: (f, X) => {
      for (let f0 = s.a + 8; f0 < tDi - 6; f0 += 15) burst(X, f, f0, [0.5, 1.3, 1.0], 0.4, '#ffffff', 5);
      if (f >= tRumah) X('sPITUNG', signC('RUMAH SI PITUNG', ...CREAM), [0.55, 9.6, -13], 4.6 * pop(f, tRumah, 9));
      if (f >= tJkt) X('sJAKUT', signC('JAKARTA UTARA', ...BLUE), [0.55, 8.2, -12.9], 4.0 * pop(f, tJkt, 9));
    } };
}
// "Di sana, beliau mencium bendera Merah Putih."
{ const s = R('cium'), tBeliau = wf('cium', 'beliau'), tCium = wf('cium', 'mencium'), tMerah = wf('cium', 'merah'), kF = tCium + 2;
  snd('steps', s.a, 0.18, [s.a + 22, 8]); snd('sparkle', kF + 2, 0.34, 84); snd('pop', tMerah, 0.42); for (let i = 0; i < 4; i++) snd('blip', kF + 6 + i * 13, 0.2, 81 + (i % 2) * 3);
  DEF.cium = { sets: ['pitung'], ext: 14,
    cam: [K(s.a, [0.78, 1.35, 5.5], [0.72, 1.45, 0], 31), K(kF - 4, [0.74, 1.35, 5.2], [0.68, 1.46, 0], 31), K(kF + 16, [0.62, 1.35, 4.5], [0.56, 1.47, 0], 31), K(s.b, [0.6, 1.35, 4.3], [0.55, 1.48, 0], 31)],
    world: (f, W) => { W.obj.pi_plang = { v: false }; if (f >= kF) W.obj.pi_flag = { v: false }; },
    act: (f, A) => { const w = f < s.a + 22, st = w ? stp(f, s.a, 13) : 0, ks = f >= kF;
      A('gubKerja', [lerp(-0.1, 0.4, sm(f, s.a, s.a + 22)), hop(st), 0], ks ? { expr: 'smile_closed', L: 'lick', R: 'lick', kiss: 1, headTilt: 0, blink: 0 } : { facing: w ? 1 : 0, step: st, expr: 'smile', R: f >= tBeliau - 4 ? 'show' : 'hang', look: 0.6 }); },
    fx: (f, X) => {
      for (let i = 0; i < 4; i++) heart(X, f, kF + 6 + i * 13, [0.42 + 0.14 * (i % 2 ? 1 : -1), 2.02, 0.3], 0.17, 26, 0.3);
      if (f >= tMerah) X('sMP', signC('MERAH PUTIH', ...RED), [0.55, 2.37, 0.3], 0.54 * pop(f, tMerah, 9));
    } };
}
// "Pasangannya adalah Pak Jusuf Kalla, yang biasa dipanggil Pak JK."
{ const s = R('jk'), tPak = wf('jk', 'pak', 0), tJusuf = wf('jk', 'jusuf'), tYang = wf('jk', 'yang'), tPak2 = wf('jk', 'pak', 1), tJK = wf('jk', 'jk');
  const in0 = tPak - 6, sh0 = tYang - 2, sh1 = tPak2 - 4;
  FLASH.push(s.a); snd('flash', s.a, 1); snd('whoosh', in0 - 6, 0.3); snd('thunk', kick(in0, 0.025), 0.45); snd('pop', in0 + 1, 0.42); snd('pop', tJusuf, 0.42); snd('sparkle', sh0 + 10, 0.32); snd('pop', tPak2, 0.42, 420);
  DEF.jk = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.05, 0.65, 5.9], [0.02, 1.3, 0], 33), K(s.b, [0.05, 0.65, 5.7], [0.02, 1.31, 0], 33.3)],
    act: (f, A) => { const sh = f >= sh0 && f < sh1, by = sh ? 0.012 * osc(f, 6) : 0, k = sm(f, sh0 - 10, sh0);
      A('gubKerja', [lerp(-0.6, -0.38, k), by, 0], { expr: sh ? 'laugh' : f >= in0 + 4 ? 'grin' : 'smile', R: sh ? 'shake' : f >= s.a + 8 && f < in0 + 2 ? 'show' : 'hang', L: f >= sh1 + 2 ? 'thumb' : 'hang', look: f >= s.a + 8 ? 0.6 : 0 });
      if (f >= in0) A('jk', [lerp(0.62, 0.42, k), by, 0], { expr: sh ? 'laugh' : 'grin', L: sh ? 'shake' : 'hang', R: f >= sh1 + 2 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), look: f < sh1 ? -0.6 : 0 }, { s: Math.max(0.02, pop(f, in0, 9)) }); },
    fx: (f, X) => {
      puff(X, f, in0 - 3, [0.62, 0.9, 0.2], 1.5, 14);
      if (f >= tJusuf && f < tPak2) X('sJKL', signC('PAK JUSUF KALLA', ...BLUE), [0.3, 2.17, 0.3], 0.84 * pop(f, tJusuf, 8));
      if (f >= tPak2) X('sJK', signC('PAK JK', ...GOLD), [0.42, 2.17, 0.3], 0.7 * pop(f, tPak2, 8) * (1 + 0.08 * bump(f, tJK, 8)));
      heart(X, f, sh0 + 10, [0.02, 1.9, 0.3], 0.2, 22, 0.35); spark(X, f, tPak2 + 3, [0.86, 2.48, 0.3], 0.2);
    } };
}
// "Lawannya cuma satu pasangan."
{ const s = R('lawan'), tCuma = wf('lawan', 'cuma'), tSatu = wf('lawan', 'satu');
  snd('sting', kick(tCuma, 0.04), 0.3); snd('thunk', tCuma, 0.32, 70); snd('pop', tSatu, 0.42, 300); snd('blip', tSatu, 0.32, 69);
  DEF.lawan = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.5, 0.7, 5.6], [0.02, 1.3, 0], 33), K(s.b, [0.44, 0.7, 5.45], [0.02, 1.31, 0], 33)],
    act: (f, A) => { const w = f >= tCuma;
      A('gubKerja', [-0.38, 0, 0], { expr: w ? 'firm' : 'smile', L: w ? 'hip' : 'hang', look: 0.6 });
      A('jk', [0.42, 0, 0], { expr: w ? 'think' : 'smile', R: w ? 'hip' : 'hang', look: 0.7 }); },
    fx: (f, X) => { if (f >= tCuma) X('vs', vsC, [0.02, 2.56, 0.3], 0.5 * pop(f, tCuma, 8) * (1 + 0.06 * bump(f, tSatu, 8)));
      if (f >= tSatu) X('s1P', signC('1 PASANGAN', ...BLUE), [0.02, 2.13, 0.35], 0.66 * pop(f, tSatu, 7)); },
  };
}
// "Pak Prabowo Subianto dan Pak Hatta Rajasa."
{ const s = R('prabowo'), tPra = wf('prabowo', 'prabowo'), tDan = wf('prabowo', 'dan'), tHat = wf('prabowo', 'hatta'), tRaj = wf('prabowo', 'rajasa'), in1 = s.a + 2, in2 = tDan - 2;
  snd('thunk', in1, 0.42); snd('pop', in1 + 1, 0.4, 250); snd('pop', tPra, 0.42, 300); snd('thunk', in2, 0.42); snd('pop', in2 + 1, 0.4, 250); snd('pop', tHat, 0.42, 330); snd('blip', tRaj + 6, 0.3, 74);
  DEF.prabowo = { sets: ['podium'], ext: 9,
    cam: [K(s.a, [0.2, 1.35, 5.6], [0.04, 1.42, 0], 33), K(s.b, [0.14, 1.35, 5.4], [0.04, 1.43, 0], 33.3)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => {
      A('prabowo', [-0.42, 0, 0], { expr: f >= tPra ? 'grin' : 'smile', L: f >= tPra + 6 ? 'wave' : 'hang', wv: q(osc(f, 13), 1) }, { s: Math.max(0.02, pop(f, in1, 9)) });
      if (f >= in2) A('hatta', [0.46, 0, 0], { expr: f >= tHat ? 'grin' : 'smile', R: f >= tHat + 6 ? 'wave' : 'hang', wv: q(osc(f, 12, 4), 1) }, { s: Math.max(0.02, pop(f, in2, 9)) }); },
    fx: (f, X) => {
      puff(X, f, in2 - 3, [0.46, 0.9, 0.2], 1.5, 14);
      if (f >= tPra) X('sPRA', signC('PAK PRABOWO', ...CREAM), [-0.42, 2.14, 0.15], 0.64 * pop(f, tPra, 8));
      if (f >= tHat) X('sHAT', signC('PAK HATTA', ...CREAM), [0.5, 2.14, 0.15], 0.56 * pop(f, tHat, 8));
      if (f >= tRaj + 6) X('no1', nomorC(1, '#2f6fb0'), [0.02, 2.66, 0.2], 0.36 * pop(f, tRaj + 6, 8));
    } };
}
// "Pak Jokowi dan Pak JK dapat nomor urut dua."
{ const s = R('nomor'), tJok = wf('nomor', 'jokowi'), tJK = wf('nomor', 'jk'), tNomor = wf('nomor', 'nomor'), tDua = wf('nomor', 'dua');
  snd('pop', tJok, 0.4, 330); snd('pop', tJK, 0.4, 380); snd('pop', tNomor, 0.42); snd('whoosh', tDua - 4, 0.36, 2600); snd('thunk', kick(tDua, 0.04), 0.45); snd('ding', tDua, 0.45); snd('sparkle', tDua + 1, 0.4, 91);
  DEF.nomor = { sets: ['podium'], ext: 9,
    cam: [K(s.a, [-0.2, 1.35, 5.6], [0.02, 1.42, 0], 33), K(tDua - 2, [-0.16, 1.35, 5.5], [0.02, 1.42, 0], 33), K(tDua + 9, [-0.1, 1.4, 6.3], [0.02, 1.62, 0], 34.5), K(s.b, [-0.08, 1.4, 6.15], [0.02, 1.63, 0], 34.5)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const up = f >= tDua, j = up ? 0.05 * Math.abs(osc(f, 10)) : 0;
      A('gubKerja', [-0.38, j + 0.04 * bump(f, tJok, 9), 0], { expr: up || (f >= tJok && f < tNomor) ? 'grin' : 'smile', L: up ? 'dua' : f >= tJok && f < tNomor - 4 ? 'wave' : 'hang', wv: q(osc(f, 12) * 1.2, 1), look: up ? 0 : 0.3 });
      A('jk', [0.42, j + 0.04 * bump(f, tJK, 9), 0], { expr: up ? 'laugh' : f >= tJK && f < tNomor ? 'grin' : 'smile', R: up ? 'dua' : f >= tJK && f < tNomor - 4 ? 'wave' : 'hang', wv: q(osc(f, 11, 3) * 1.2, 1), look: up ? 0 : -0.3 }); },
    fx: (f, X) => {
      if (f >= tJok && f < tNomor) X('sJOK', signC('PAK JOKOWI', ...GOLD), [-0.42, 2.14, 0.2], 0.56 * pop(f, tJok, 8) * (1 - sm(f, tNomor - 7, tNomor)));
      if (f >= tJK && f < tNomor) X('sJK2', signC('PAK JK', ...GOLD), [0.46, 2.14, 0.2], 0.5 * pop(f, tJK, 8) * (1 - sm(f, tNomor - 7, tNomor)));
      if (f >= tNomor) X('sNU', signC('NOMOR URUT', ...BLUE), [0.02, 2.16, 0.2], 0.7 * pop(f, tNomor, 8));
      burst(X, f, tDua - 1, [0.02, 2.75, 0.25], 0.9, '#fff3b0', 7);
      if (f >= tDua) X('no2', nomorC(2), [0.02, 2.78, 0.25], 0.6 * pop(f, tDua, 9) * (1 + 0.06 * bump(f, tDua + 14, 9)));
      [[tDua + 4, -0.62, 2.7], [tDua + 10, 0.68, 2.85], [tDua + 18, 0.5, 2.4]].forEach(([f0, x, y]) => spark(X, f, f0, [x, y, 0.3], 0.22, 18));
    } };
}
// "Makanya, para pendukungnya kompak mengacungkan dua jari."
{ const s = R('jari'), tAcung = wf('jari', 'mengacungkan'), tDua = wf('jari', 'dua');
  const FOLK = [['tukang2', -1.2, -0.7, 'L'], ['warga2', -0.36, -0.75, 'R'], ['mhs2', 0.46, -0.7, 'L'], ['warga3', 1.2, -0.75, 'R'], ['warga5', -0.72, 0.45, 'R'], ['warga4', 0.04, 0.55, 'R'], ['mhs1', 0.74, 0.45, 'R']];
  snd('whoosh', tAcung - 3, 0.3); for (let i = 0; i < 4; i++) snd('pop', tAcung + i * 2, 0.3, 300 + 40 * i); snd('pop', tDua, 0.45); snd('cheer', tAcung + 4, 0.26, (s.b - tAcung) / 30 + 0.3);
  DEF.jari = { sets: ['jakarta'], ext: 16,
    cam: [K(s.a, [-0.14, 1.3, 7.3], [-0.04, 1.6, 0], 35), K(s.b, [0.14, 1.3, 6.9], [0.04, 1.62, 0], 35)],
    act: (f, A) => FOLK.forEach(([who, x, z, arm], i) => { const up = f >= tAcung + (i % 4) * 2;
      A(who, [x, up ? 0.05 * Math.abs(osc(f, 10, i * 3)) : 0, z], { expr: up ? (i % 2 ? 'laugh' : 'grin') : 'smile', [arm]: up ? 'duaUp' : 'hang', look: up ? 0 : (x < 0 ? 0.3 : -0.3) }); }),
    fx: (f, X) => {
      for (let k = 0; k < 3; k++) X('crowdN' + k, crowdC(k + 3, 0, false), [-2.3 + k * 2.3, 1.069 * 1.8, -2.3], 1.8, { order: 1 });
      if (f >= tDua) X('bSALAM', teriakC('SALAM 2 JARI!', '#c9302c'), [0.05, 3.0, 0.6], 0.72 * pop(f, tDua, 8) * (1 + 0.05 * bump(f, tDua + 14, 8)));
      heart(X, f, tAcung + 20, [-0.95, 2.5, 0.6], 0.2, 22, 0.4); heart(X, f, tAcung + 34, [0.95, 2.5, 0.6], 0.2, 22, 0.4);
    } };
}
// "Tanggal sembilan Juli 2014, rakyat Indonesia memilih."
{ const s = R('pilih'), tRakyat = wf('pilih', 'rakyat'), tMem = wf('pilih', 'memilih'), drop0 = tMem + 2, ink0 = drop0 + 18, BOX = [0.42, 0, 0.3], BS = 0.9;
  FLASH.push(s.a); snd('flash', s.a, 1); snd('pop', s.a + 6, 0.45); snd('steps', s.a + 10, 0.18, [tRakyat + 6, 8]); snd('flutter', drop0, 0.3); snd('thunk', drop0 + 13, 0.3, 140); snd('ding', drop0 + 14, 0.42); snd('pop', ink0, 0.4, 420); snd('sparkle', ink0 + 1, 0.34);
  snd('amb', s.a, 0.5, ['birds', s.b]);
  DEF.pilih = { sets: ['tps'], ext: 16,
    cam: [K(s.a, [0.1, 1.6, 7.8], [0.05, 1.95, -4], 40), K(tRakyat - 10, [0.1, 1.6, 7.6], [0.05, 1.95, -4], 40), K(tRakyat + 14, [0.32, 1.5, 6.4], [0.26, 1.36, 0.3], 34), K(s.b, [0.32, 1.5, 6.2], [0.26, 1.37, 0.3], 34)],
    act: (f, A) => { const w = f >= s.a + 10 && f < tRakyat + 6, x = lerp(-1.6, -0.44, ramp(f, s.a + 10, tRakyat + 6)), done = f >= ink0;
      const ph = (d) => (w ? stp(f, s.a, 15, d) : 0);
      A('warga1', [x, hop(ph(0)), 0.3], { facing: w ? 1 : 0, step: ph(0), expr: done ? 'grin' : 'smile', R: done ? 'pointUp' : f >= drop0 ? 'point' : 'holdUp', propR: f < drop0 ? 'paper' : null, tinta: done ? 1 : 0, look: done ? 0 : 0.5 });
      A('warga5', [x - 0.8, hop(ph(0.4)), 0.05], { facing: w ? 1 : 0, step: ph(0.4), expr: 'smile', L: 'holdUp', propL: 'paper', look: 0.5 });
      A('warga3', [x - 1.6, hop(ph(0.7)), -0.2], { facing: w ? 1 : 0, step: ph(0.7), expr: 'smile', look: 0.5 });
      A('kpps', [1.0, 0, -0.5], { expr: done ? 'grin' : 'smile', L: f >= tRakyat && !done ? 'show' : 'hang', R: done ? 'thumb' : 'hang', look: -0.5 });
    },
    fx: (f, X) => {
      if (f < tRakyat + 4) X('cal9', (p) => TT.fxCalendar(p, 9, 'JUL 2014'), [0.66, 3.4, 1.6], 0.55 * pop(f, s.a + 6, 10) * (1 + 0.1 * bump(f, s.a + 24, 8)) * (1 - sm(f, tRakyat - 8, tRakyat + 4)));
      const t = q(ramp(f, drop0, drop0 + 14), 2); X('kotak' + t, kotak5C(t), [BOX[0], 1.069 * BS, BOX[2]], BS, { order: 4 });
      if (f >= drop0 + 14) X('check', (p) => TT.fxCheck(p), [BOX[0], 1.82, BOX[2] + 0.15], 0.26 * pop(f, drop0 + 14, 8));
      spark(X, f, ink0 + 1, [-0.1, 2.25, 0.4], 0.22, 16);
    } };
}
// "Lebih dari seratus tiga puluh juta suara masuk."
{ const s = R('suara'), tLebih = wf('suara', 'lebih'), tJuta = wf('suara', 'juta'), tMasuk = wf('suara', 'masuk');
  const MC = [0.14, 2.45, 0.9], MS = 0.98, mp = mapAt(MC, MS), BX = [0.1, 0, 1.7], BXS = 0.95, SLOT = [0.1, 1.17, 1.75];
  const SRC = [[97, 4.5], [101, 0.5], [104, -3], [107, -6.6], [110.5, -7.4], [113, -7.8], [111, 0], [114.5, -1], [116.5, 2], [120, -2], [121.5, 0.8], [124, 1.2], [119.8, -4.5], [128, -3.3], [133, -2], [138, -4.5], [140, -7], [116.3, -8.6], [124.5, -9.4], [106.2, -6.2]];
  const N = SRC.length, per = Math.max(3, Math.floor((tMasuk + 12 - (s.a + 10)) / N)), f0of = (i) => s.a + 10 + i * per;
  for (let i = 0; i < N; i++) { snd('blip', f0of(i), 0.16, 64 + (i % 8) * 2); snd('tick', f0of(i) + 17, 0.2); }
  snd('pop', tLebih - 2, 0.42); snd('thunk', kick(tJuta, 0.03), 0.42); snd('ding', tJuta, 0.45); snd('sparkle', tJuta + 1, 0.4, 91);
  DEF.suara = { sets: ['podium'], ext: 10,
    cam: [K(s.a, [0.1, 1.75, 6.7], [0.1, 1.22, 0.9], 36), K(s.b, [0.1, 1.75, 6.45], [0.1, 1.23, 0.9], 36)],
    world: (f, W) => NOMIMBAR(W),
    fx: (f, X) => {
      const nd = SRC.filter((_, i) => f >= f0of(i) - 4).length;
      X('petaS' + nd, petaN('INDONESIA', SRC, nd), MC, MS * pop(f, s.a - 6, 9), { order: 4 });
      X('kotakS', kotak5C(0), [BX[0], 1.069 * BXS, BX[2]], BXS, { order: 4 });
      SRC.forEach(([lon, lat], i) => { const f0 = f0of(i), c = mp(lon, lat);
        if (f >= f0 && f < f0 + 18) { const u = M.smooth((f - f0) / 18); X('surat', suratC, [lerp(c[0], SLOT[0], u), lerp(c[1], SLOT[1], u) + 0.3 * Math.sin(Math.PI * u), lerp(c[2] + 0.1, SLOT[2], u)], lerp(0.17, 0.1, u), { roll: 0.6 * Math.sin(u * 5 + i), order: 7 }); } });
      const n = Math.round(130 * M.easeOut(ramp(f, tLebih, tJuta)));
      X('cnt' + n, PL([['LEBIH DARI', 44], [n + ' JUTA', 124], ['SUARA', 66]], ...GOLD), [0.1, 1.62, 1.3], 0.6 * pop(f, tLebih - 2, 9) * (1 + 0.07 * bump(f, tJuta, 9)), { order: 6 });
    } };
}
// "Hasilnya ketat." / "Pak Jokowi dan Pak JK menang, dengan lima puluh tiga persen suara."
const CH5 = [0.18, 2.72, 1.2], CS5 = 1.31;
const bar5 = (v) => [{ v, col: '#d63b34', lab: ['JOKOWI', '& JK'] }, { v: 100 - v, col: '#3f7fc4', lab: ['PRABOWO', '& HATTA'] }];
const barTop5 = (i, v) => [CH5[0] + ([165, 435][i] - 300) * U * CS5, CH5[1] + (500 - (668 - v * 4.6)) * U * CS5];
const pair5 = (A, e1, e2, o1 = {}, o2 = {}, j = 0) => { A('gubKerja', [-0.42, j, 2.1], { expr: e1, ...o1 }); A('jk', [0.62, j, 2.1], { expr: e2, ...o2 }); };
{ const s = R('ketat'), s2 = R('menang'), tKetat = wf('ketat', 'ketat'), tMenang = wf('menang', 'menang'), tLima = wf('menang', 'lima'), tPersen = wf('menang', 'persen');
  const wob = (f) => 2.4 * Math.sin((f - s.a) / 4.2) + 1.1 * Math.sin((f - s.a) / 2.3 + 1);
  const settle = (f) => sm(f, s2.a + 4, tMenang - 3), val = (f) => lerp(50 + wob(f), 53.15, settle(f));
  snd('whoosh', s.a - 2, 0.3, 2200); for (let f0 = s.a + 4; f0 < tMenang - 6; f0 += 5) snd('blip', f0, 0.16, 66 + ((f0 - s.a) / 5 % 2) * 3, 0.07); snd('thunk', tKetat, 0.3, 80);
  snd('thunk', kick(tMenang, 0.05), 0.45, 110); snd('ding', tMenang, 0.5); snd('sparkle', tMenang + 1, 0.42, 91); snd('applause', tMenang + 2, 0.26, 2.4); snd('cheer', tMenang + 2, 0.22, 2.2); snd('pop', tLima, 0.36, 420);
  DEF.ketat = { sets: ['podium'], ext: 10,
    cam: [K(s.a, [0.3, 1.9, 8.5], [0.1, 1.67, 1.5], 35), K(s.b, [0.28, 1.9, 8.4], [0.1, 1.67, 1.5], 35)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => pair5(A, 'worry', 'nervous', { sweat: f >= tKetat ? 1 : 0, L: 'temple' }, { R: 'cheek' }),
    fx: (f, X) => { const v = q(val(f), 1), t = q(M.easeOut(ramp(f, s.a, s.a + 12)), 2);
      X('hs_' + v + '_' + t, chartC({ title: 'PILPRES 2014', bars: bar5(v), t, line: 1, num: 0 }), CH5, CS5 * pop(f, s.a - 6, 9), { order: 4 }); },
  };
  DEF.menang = { sets: ['podium'], ext: 10,
    cam: [K(s2.a, [0.28, 1.9, 8.4], [0.1, 1.67, 1.5], 35), K(tMenang - 6, [0.3, 1.9, 8.3], [0.1, 1.67, 1.5], 35), K(tMenang + 8, [0.28, 1.9, 9.3], [0.1, 1.95, 1.5], 35.4), K(s2.b, [0.26, 1.9, 9.1], [0.1, 1.95, 1.5], 35.4)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const win = f >= tMenang, o = { L: win ? 'up' : 'hang', R: win ? 'up' : 'hang' }; pair5(A, win ? 'laugh' : 'ooh', win ? 'laugh' : 'ooh', win ? o : { sweat: 1 }, o, win ? 0.07 * Math.abs(osc(f, 9)) : 0); },
    fx: (f, X) => { const done = settle(f) >= 1, win = f >= tMenang, v = done ? 53.15 : q(val(f), 1), [bx, by] = barTop5(0, 53.15);
      X('hm_' + v + (done ? 'n' : '') + (win ? 'w' : ''), chartC({ title: 'PILPRES 2014', bars: bar5(v), t: 1, line: 1, win: win ? 1 : 0, num: done ? 1 : 0 }), CH5, CS5 * (1 + 0.05 * bump(f, tMenang - 1, 8) + 0.03 * bump(f, tLima, 9)), { order: 4 });
      burst(X, f, tMenang - 1, [bx, by, CH5[2] + 0.2], 0.8, '#fff3b0', 7);
      if (win) X('sMENANG', signC('MENANG!', '#e9f3dc', '#2f7a43', '#2f7a43'), [0.1, 4.0, 1.45], 1.0 * pop(f, tMenang, 8));
      spark(X, f, tLima + 1, [bx - 0.3, by + 0.05, CH5[2] + 0.25], 0.26, 18); spark(X, f, tPersen, [bx + 0.3, by - 0.1, CH5[2] + 0.25], 0.22, 18);
      conf(X, f, tMenang, [0.1, 2.4, 2.6], 1.7);
    } };
}
// "Tanggal dua puluh Oktober 2014,"
{ const s = R('senayan'), n = s.b - s.a, t1 = s.a + Math.round(n * 0.42), t2 = s.a + Math.round(n * 0.78);
  FLASH.push(s.a); snd('flash', s.a, 1); snd('pop', s.a + 5, 0.45); snd('whoosh', t1, 0.3, 1500);
  DEF.senayan = { sets: ['senayan'], ext: 20,
    cam: [K(s.a, [0.3, 1.6, 9], [0.2, 7.4, -60], 40), K(t1, [0.3, 1.6, 8.9], [0.2, 7.0, -60], 39.6), K(t2, [0.05, 1.0, 6.7], [0.05, 1.5, 0], 35), K(s.b, [0.05, 1.0, 6.55], [0.05, 1.51, 0], 35)],
    act: (f, A) => { A('presJas', [-0.4, 0, 0], { expr: 'smile', look: 0.2 }); A('jkJas', [0.46, 0, 0], { expr: 'smile', look: -0.2 }); },
    fx: (f, X) => { X('cal20', (p) => TT.fxCalendar(p, 20, 'OKT 2014'), [0.25, 3.45, 2.0], 0.9 * pop(f, s.a + 5, 10) * (1 + 0.1 * bump(f, s.a + 22, 8)) * (1 - sm(f, t1 + 4, t1 + 16))); },
  };
}
// "Pak Jokowi resmi dilantik jadi Presiden Indonesia yang ketujuh."
{ const s = R('lantik'), tPres = wf('lantik', 'presiden'), tKe7 = wf('lantik', 'ketujuh');
  snd('gong', s.a + 2, 0.3); snd('whoosh', tPres - 4, 0.36, 2600); snd('thunk', kick(tPres, 0.05), 0.45); snd('ding', tPres, 0.5); snd('sparkle', tPres + 1, 0.42, 91); snd('applause', tPres + 2, 0.28, (s.b - tPres) / 30 + 0.4); snd('pop', tKe7, 0.45, 420);
  DEF.lantik = { sets: ['podium'], show: ['p_flag'], ext: 10,
    world: (f, W) => { W.obj.p_flag = { dp: [0, -0.4 * (1 - sm(f, tPres - 6, tPres + 10)), 0] }; },   // keeps the flag below the corner stamp in the close view
    cam: [K(s.a, [0.2, 1.7, 5.7], [0.1, 1.86, 0.6], 34), K(tPres - 6, [0.2, 1.7, 5.5], [0.1, 1.87, 0.6], 34), K(tPres + 10, [0.16, 1.8, 6.7], [0.12, 2.02, 0.6], 36), K(s.b, [0.16, 1.8, 6.5], [0.12, 2.03, 0.6], 36)],
    act: (f, A) => { const ok = f >= tPres;
      A('presJas', [0.05, 0, 0], { expr: ok ? 'grin' : 'firm', R: ok && f >= tPres + 8 ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) });
      A('jkJas', [0.82, 0, -0.5], { expr: ok ? 'grin' : 'smile', look: -0.3 }); },
    fx: (f, X) => {
      X('garuda', garudaC, [0.62, 3.95, -2.9], 1.15, { order: 1 });
      burst(X, f, tPres - 1, [0.1, 2.2, 0.9], 0.9, '#fff3b0', 7);
      if (f >= tPres) X('pPRES', PL([['PRESIDEN', 86], ['INDONESIA', 86]], ...GOLD), [0.1, 2.2, 0.9], 0.7 * pop(f, tPres, 9));
      if (f >= tKe7) X('sKE7', signC('KE-7', ...RED), [0.76, 2.52, 1.0], 0.5 * pop(f, tKe7, 8) * (1 + 0.08 * bump(f, tKe7 + 12, 8)), { roll: -0.1 });
      conf(X, f, tPres + 2, [0.1, 2.3, 1.6], 1.6);
    } };
}
// "Sesudah itu, beliau diarak naik kereta kuda dari Bundaran HI menuju Istana." / "Ribuan warga menyambut di sepanjang jalan."
const KX0 = -4.4, KV = 0.036;                                    // the carriage: start x and speed (metres per frame), a slow parade walk
{ const s = R('kirab'), s2 = R('warga'), tDari = wf('kirab', 'dari'), tBund = wf('kirab', 'bundaran'), tMenuju = wf('kirab', 'menuju'), tSambut = wf('warga', 'menyambut');
  const kx = (f) => KX0 + KV * (f - s.a), SX = KX0 + KV * (tMenuju - s.a) + 5.0;
  const ride = (f, A, x) => { const b = 0.012 * Math.sin(f * 0.5);
    A('presJas', [x - 0.55, 0.8 + b, 0.6], { expr: Math.floor(f / 26) % 2 ? 'laugh' : 'grin', L: 'wave', wv: q(osc(f, 12) * 1.2, 1), look: Math.floor(f / 44) % 2 ? 0.3 : -0.3 });
    A('jkJas', [x + 0.2, 0.8 + b, 0.55], { expr: 'grin', R: 'wave', wv: q(osc(f, 11, 4), 1) });
    A('kusir', [x + 1.15, 0.6 + b, 0.6], { expr: 'smile', L: 'hold', R: 'hold', look: 0.5 }); };
  const team = (f, X, x) => { const d = x - KX0, ph = Math.floor(((d / 1.7) % 1) * 12) / 12;
    X('kudaB' + ph, kudaC((ph + 0.5) % 1, '#ece7db', '#a8a296'), [x + 3.75, 1.069 * 1.75, 0.28], 1.75, { order: 3 });
    X('kudaA' + ph, kudaC(ph, '#8a5a34', '#3a2418'), [x + 3.25, 1.069 * 1.75, 0.9], 1.75, { order: 3 }); };
  const wheels = (W, x) => { const d = x - KX0; W.obj.h_kereta = { p: [x, 0, 0.6] }; for (const [k, r] of [['h_w0', 0.62], ['h_w1', 0.62], ['h_w2', 0.46], ['h_w3', 0.46]]) W.obj[k] = { dr: [0, 0, -d / r] }; };
  const crowd = (f, X, cx, z, half, off = 0) => { for (let k = -14; k <= 14; k++) { const x = k * 2.45 + off; if (Math.abs(x - cx) > half) continue; const sd = (k + 28 + (off ? 2 : 0)) % 5, lv = Math.round(Math.sin(f / 5 + k * 1.7)); X('crowd' + sd + lv, crowdC(sd, lv), [x, 1.069 * 1.85, z], 1.85, { order: 1 }); } };
  snd('amb', s.a, 0.5, ['street', s2.b]); snd('hooves', s.a, 0.3, [s.b, 1.7 / KV / 2]); snd('cheer', s.a, 0.2, (s2.b - s.a) / 30); snd('whoosh', tDari - 8, 0.3, 1500); snd('thunk', kick(tBund, 0.02), 0.4); snd('pop', tBund + 1, 0.42); snd('pop', tMenuju, 0.45);
  snd('pop', tSambut, 0.42); snd('applause', s2.a, 0.22, (s2.b - s2.a) / 30);
  DEF.kirab = { sets: ['thamrin'], ext: 30,
    cam: (f) => { const x = kx(f), k = sm(f, tDari - 10, tBund + 6), c = lerp(x - 0.15, x + 1.75, k); return { pos: [c, lerp(2.1, 1.5, k), lerp(8.3, 13.2, k)], look: [c, lerp(2.2, 2.55, k), 0.6], fov: lerp(34, 44, k) }; },
    world: (f, W) => wheels(W, kx(f)),
    act: (f, A) => ride(f, A, kx(f)),
    fx: (f, X) => { const x = kx(f); team(f, X, x); crowd(f, X, x + 1.5, -5.3, 7);
      if (f >= tBund) X('sBHI', signC('BUNDARAN HI', ...GOLD), [0, 9.4, -14], 3.2 * pop(f, tBund, 9));
      if (f >= tMenuju) { const sc = 1.55 * pop(f, tMenuju, 9); X('pISTANA', panahC('ISTANA'), [SX, 1.069 * sc, -3.6], sc, { order: 2 }); }
      conf(X, f, s.a + 4, [x - 0.2, 3.2, 1.6], 2.2);
    } };
  const FOLK = [['warga1', -1.95, 'R'], ['warga5', -1.3, 'L'], ['anakSD', -0.68, 'R'], ['warga4', -0.05, 'R'], ['ibuPasar', 0.62, 'L'], ['adik1', 1.2, 'R'], ['mhs1', 1.78, 'L'], ['warga3', 2.45, 'R']];
  DEF.warga = { sets: ['thamrin'], ext: 20,
    cam: [K(s2.a, [-0.9, 1.5, 4.7], [-0.7, 1.5, -3], 40), K(s2.b, [1.1, 1.5, 4.5], [0.9, 1.52, -3], 40)],
    world: (f, W) => { W.obj.h_kereta = { v: false }; },
    act: (f, A) => FOLK.forEach(([who, x, arm], i) => A(who, [x, 0.05 * Math.abs(osc(f, 10, i * 4)), -3.0 - (i % 2) * 0.35], { expr: i % 3 ? 'laugh' : 'grin', [arm]: 'up', ['prop' + arm]: 'bendera', px: { ang: q(10 + 14 * osc(f, 12, i * 5), -1) / 1 }, look: -0.3 })),
    fx: (f, X) => { const cx = lerp(-0.8, 1.0, ramp(f, s2.a, s2.b)); crowd(f, X, cx, -4.4, 4.6); crowd(f, X, cx, -5.6, 5.2, 1.2);
      if (f >= tSambut) X('bSEL', teriakC('SELAMAT!', '#c9302c'), [cx + 0.3 - 0.3 * ramp(f, tSambut, s2.b), 3.02, -2.6], 0.95 * pop(f, tSambut, 8) * (1 + 0.05 * bump(f, tSambut + 14, 8)));
      conf(X, f, s2.a, [cx, 2.6, -2.0], 2.0);
      heart(X, f, s2.a + 18, [-0.7, 2.0, -2.6], 0.22, 24, 0.5); heart(X, f, s2.a + 44, [0.9, 2.0, -2.6], 0.22, 24, 0.5);
    } };
}
// "Kursi gubernur Jakarta diteruskan oleh wakilnya, Pak Ahok."
{ const s = R('ahok'), tKursi = wf('ahok', 'kursi'), tOleh = wf('ahok', 'oleh'), tPak = wf('ahok', 'pak'), tAhok = wf('ahok', 'ahok'), tDit = wf('ahok', 'diteruskan'), tWakil = wf('ahok', 'wakilnya'), in0 = tDit - 2, in1 = Math.max(in0 + 20, tWakil + 4);
  snd('pop', tKursi + 2, 0.42); snd('steps', in0, 0.2, [in1, 8]); snd('thunk', kick(tAhok, 0.025), 0.42); snd('pop', tAhok + 1, 0.42, 420); snd('pop', tAhok + 6, 0.4); snd('sparkle', tAhok + 4, 0.3);
  DEF.ahok = { sets: ['jakarta'], show: ['j_kursi'], ext: 14,
    cam: [K(s.a, [0.02, 0.65, 6.7], [0.02, 1.3, 0.3], 34), K(s.b, [0.02, 0.65, 6.4], [0.02, 1.31, 0.3], 34)],
    world: (f, W) => { W.obj.j_kursi = { p: [0.02, 0, -0.5], s: 1 + 0.06 * bump(f, tKursi + 2, 10) }; },
    act: (f, A) => { const w = f >= in0 && f < in1, st = w ? stp(f, in0, 13) : 0, here = f >= in1;
      A('presJas', [lerp(-0.58, -0.78, sm(f, in0 - 4, in0 + 12)), 0.04 * bump(f, tKursi + 2, 9), 0.3], { expr: here ? 'grin' : 'smile', R: f >= tKursi && f < in1 ? 'show' : here && f >= tAhok ? 'thumb' : 'hang', look: 0.5 });
      if (f >= in0) A('ahokWagub', [lerp(1.9, 0.66, sm(f, in0, in1)), hop(st), 0.3], { facing: w ? -1 : 0, step: st, expr: here ? 'grin' : 'smile', R: f >= tAhok + 4 ? 'wave' : 'hang', wv: q(osc(f, 12), 1), look: -0.4 }); },
    fx: (f, X) => {
      if (f >= tKursi + 2 && f < tAhok + 2) X('sKG', signC('KURSI GUBERNUR', ...CREAM), [0.08, 2.24, -0.2], 0.9 * pop(f, tKursi + 2, 9) * (1 - sm(f, tAhok - 6, tAhok + 2)));
      if (f >= tAhok) X('sAHOK5', signC('PAK AHOK', ...GOLD), [0.6, 2.17, 0.5], 0.58 * pop(f, tAhok, 8));
      if (f >= tAhok + 6) X('pGJ', PL([['GUBERNUR', 70], ['JAKARTA', 86]], ...BLUE), [0.02, 2.75, 0.3], 0.62 * pop(f, tAhok + 6, 9));
      spark(X, f, tAhok + 4, [0.98, 2.48, 0.5], 0.2); spark(X, f, tKursi + 10, [0.5, 1.7, 0.2], 0.2); spark(X, f, tKursi + 22, [-0.3, 1.35, 0.2], 0.18);
    } };
}
// "Dari tukang kayu, jadi wali kota, jadi gubernur, sekarang jadi presiden."
{ const s = R('r_kayu'); FLASH.push(s.a); snd('flash', s.a, 1); snd('saw', s.a, 0.45, [s.b, 7]);
  DEF.r_kayu = { sets: ['mebel'], show: ['m_papan', 'm_potong'], ext: 10,
    cam: [K(s.a, [1.2, 1.5, 2.9], [0, 1.1, -1.4], 30), K(s.b, [0.95, 1.46, 2.4], [0, 1.12, -1.4], 29)],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.48, -1.5]), cinf: 7 }),
    act: (f, A) => A('tukang', [0, 0, -1.5], { expr: 'firm', R: 'saw', propR: 'saw', L: 'hold', sawT: q(osc(f, 7), 1), tilt: q(1.5 * osc(f, 7), 0) }),
    fx: (f, X) => { const t = q((((f - s.a) % 7) + 7) % 7 / 7, 1); X('sd' + t, (p) => TT.fxSawdust(p, t), [0.12, 0.96, -1.3], 0.3); },
  }; }
{ const s = R('r_wali'); FLASH.push(s.a); snd('flash', s.a, 1); snd('sparkle', s.a + 5, 0.34);
  DEF.r_wali = { sets: ['podium'], ext: 9,
    cam: [K(s.a, [0.2, 1.55, 3.6], [0.1, 1.48, 0], 30), K(s.b, [0.2, 1.55, 3.4], [0.1, 1.5, 0], 29.7)],
    act: (f, A) => A('walikota', [0, 0, 0], { expr: 'grin', R: 'wave', wv: q(osc(f, 14) * 1.5, 1), L: 'belly' }),
    fx: (f, X) => { [[3, -0.3], [11, 0.32], [19, -0.14], [27, 0.26]].forEach(([d, x]) => heart(X, f, s.a + d, [x, 1.95, 0.9], 0.16, 24, 0.45)); },
  }; }
{ const s = R('r_gub'); FLASH.push(s.a); snd('flash', s.a, 1); snd('sparkle', s.a + 4, 0.3, 91);
  DEF.r_gub = { sets: ['jakarta'], ext: 14,
    cam: [K(s.a, [0.05, 0.7, 4.3], [0.02, 1.38, 0], 30), K(s.b, [0.05, 0.7, 4.1], [0.02, 1.38, 0], 30)],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.45, 0]), cinf: 6 }),
    act: (f, A) => A('gubernur', [0.02, 0, 0], { expr: 'grin', R: 'wave', wv: q(osc(f, 13) * 1.3, 1) }),
    fx: (f, X) => { [[4, -0.5, 2.0], [14, 0.55, 2.15]].forEach(([d, x, y]) => spark(X, f, s.a + d, [x, y, 0.4], 0.2, 16)); },
  }; }
{ const s = R('r_pres'), tPres = wf('r_pres', 'presiden'); FLASH.push(s.a); snd('flash', s.a, 1); snd('thunk', kick(tPres, 0.04), 0.45); snd('ding', tPres, 0.45); snd('sparkle', tPres + 1, 0.42, 91);
  DEF.r_pres = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.05, 0.7, 4.1], [0.02, 1.38, 0], 30), K(tPres - 6, [0.05, 0.7, 4.0], [0.02, 1.38, 0], 30), K(tPres + 14, [0.05, 0.65, 5.9], [0.02, 1.32, 0], 34), K(s.b, [0.05, 0.65, 5.75], [0.02, 1.33, 0], 34.3)],
    dof: (f, C) => ({ focus: dist(C.pos, [0, 1.45, 0]), cinf: lerp(6, 0, sm(f, tPres - 6, tPres + 12)) }),
    act: (f, A) => A('presJas', [0.02, 0, 0], { expr: f < tPres ? 'smile' : 'grin', R: f >= tPres + 5 ? 'wave' : 'hang', wv: q(osc(f, 13) * 1.3, 1) }),
    fx: (f, X) => { if (f >= tPres) X('pPRES2', PL([['PRESIDEN', 86], ['INDONESIA', 86]], ...GOLD), [0.02, 2.44, 0.4], 0.86 * pop(f, tPres, 9));
      [[3, -0.75, 2.2], [9, 0.8, 2.45], [17, 0.5, 2.8], [27, -0.6, 2.8]].forEach(([d, x, y]) => spark(X, f, tPres + d, [x, y, 0.4], 0.24, 18)); },
  }; }
// "Banyak yang menyebut beliau presiden pertama yang bukan dari kalangan elite politik atau militer."
{ const s = R('pertama'), tBanyak = wf('pertama', 'banyak'), tMeny = wf('pertama', 'menyebut'), tPert = wf('pertama', 'pertama'), tBukan = wf('pertama', 'bukan'), tElite = wf('pertama', 'elite'), tPol = wf('pertama', 'politik'), tAtau = wf('pertama', 'atau'), tMil = wf('pertama', 'militer');
  const x1 = tPol + 8, in2 = tAtau - 2, x2 = Math.min(s.b - 22, tMil + 12), end = x2 + 14;
  snd('pop', tBanyak + 2, 0.36, 360); snd('pop', tMeny, 0.36, 420); snd('thunk', tPert, 0.36, 110); snd('pop', tPert, 0.4, 420); snd('sparkle', tPert + 2, 0.34, 88); snd('whoosh', tBukan - 6, 0.3, 1500); snd('thunk', tElite - 4, 0.4); snd('pop', tElite, 0.4, 300); snd('buzz', x1, 0.34); snd('thunk', in2, 0.4); snd('pop', tMil, 0.4, 300); snd('buzz', x2, 0.34); snd('ding', end, 0.42);
  DEF.pertama = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.05, 0.65, 5.9], [0.02, 1.3, 0], 33), K(tBukan - 8, [0.05, 0.65, 5.75], [0.02, 1.3, 0], 33), K(tBukan + 12, [0.05, 0.8, 7.3], [0.02, 1.44, 0], 35.5), K(s.b, [0.05, 0.8, 7.1], [0.02, 1.45, 0], 35.5)],
    act: (f, A) => {
      A('presJas', [0.02, 0, 0], { expr: f >= end || (f >= tPert && f < tBukan) ? 'grin' : 'smile', R: f >= tPert && f < tBukan - 4 ? 'pointUp' : f >= end ? 'thumb' : 'hang', look: f < tMeny ? -0.5 : f < tPert ? 0.5 : f >= tElite && f < in2 ? -0.5 : f >= in2 && f < end ? 0.5 : 0 });
      if (f >= tElite - 4) A('politisi', [-0.88, 0, -0.2], { expr: f >= x1 ? 'ooh' : 'smile', L: 'cross', R: 'cross', look: 0.4 }, { s: Math.max(0.02, pop(f, tElite - 4, 9)) });
      if (f >= in2) A('jenderal', [0.92, 0, -0.2], { expr: f >= x2 ? 'ooh' : 'firm', L: 'hip', R: 'hip', look: -0.4 }, { s: Math.max(0.02, pop(f, in2, 9)) }); },
    fx: (f, X) => {
      const out = 1 - sm(f, tBukan - 8, tBukan);
      if (f >= tBanyak + 2 && f < tBukan) X('bKiri', teriakC('KATANYA...', '#2f6fb0', true), [-0.62, 2.0, 0.3], 0.4 * pop(f, tBanyak + 2, 8) * (1 - sm(f, tPert - 6, tPert)));
      if (f >= tMeny && f < tBukan) X('bKanan', teriakC('WAH!', '#c9302c'), [0.66, 2.06, 0.3], 0.38 * pop(f, tMeny, 8) * (1 - sm(f, tPert - 6, tPert)));
      if (f >= tPert && f < tBukan) { X('sPP', PL([['PRESIDEN', 80], ['PERTAMA', 100]], ...GOLD), [0.02, 2.5, 0.3], 0.66 * pop(f, tPert, 9) * out); X('n1p', nomorC(1, '#c9302c'), [0.66, 2.02, 0.35], 0.3 * pop(f, tPert + 3, 8) * out); }
      puff(X, f, tElite - 7, [-0.88, 0.9, 0], 1.5, 14); puff(X, f, in2 - 3, [0.92, 0.9, 0], 1.5, 14);
      if (f >= tElite) X('sELITE', signC('ELITE POLITIK', ...BLUE), [-0.8, 2.16, 0.0], 0.62 * pop(f, tElite, 8));
      if (f >= tMil) X('sMIL', signC('MILITER', ...GREEN), [0.88, 2.16, 0.0], 0.6 * pop(f, tMil, 8));
      if (f >= x1) X('crossA', (p) => TT.fxCross(p), [-0.88, 1.18, 0.1], 0.36 * pop(f, x1, 8));
      if (f >= x2) X('crossB', (p) => TT.fxCross(p), [0.92, 1.18, 0.1], 0.36 * pop(f, x2, 8));
      if (f >= end) X('checkP', (p) => TT.fxCheck(p), [0.02, 1.18, 0.1], 0.36 * pop(f, end, 8));
    } };
}
// "Tapi ceritanya belum selesai."
{ const s = R('belum'), tBelum = wf('belum', 'belum');
  snd('pop', tBelum, 0.45);
  DEF.belum = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.3, 0.7, 5.7], [0.02, 1.32, 0], 33), K(s.b, [0.24, 0.7, 5.5], [0.02, 1.33, 0], 33)],
    act: (f, A) => A('presJas', [-0.3, 0, 0], { expr: f >= tBelum ? 'firm' : 'smile', R: f >= tBelum ? 'pointUp' : 'hang', L: 'hip' }),
    fx: (f, X) => { if (f >= tBelum) X('sBS', signC('BELUM SELESAI', ...BLUE), [0.28, 2.32, 0.3], 0.8 * pop(f, tBelum, 9)); },
  }; }
// "Memimpin lebih dari dua ratus lima puluh juta orang itu enggak gampang."
{ const s = R('juta'), tLebih = wf('juta', 'lebih'), tJuta = wf('juta', 'juta'), tOrang = wf('juta', 'orang'), tEng = wf('juta', 'enggak'), firm0 = s.b - 16;
  const MC = [0.16, 3.05, 0.9], MS = 1.03;
  const PPL = [[96.5, 4.8], [98.7, 3.0], [100.8, 0.6], [102.5, -1.5], [104.3, -3.6], [105.3, -5.2], [106.8, -6.3], [108.2, -7.0], [109.8, -7.3], [111.3, -7.6], [112.8, -7.6], [110.2, 0.6], [111.8, -1.6], [113.8, -0.4], [115.5, 1.8], [116.6, -1.4], [114.6, -3.0], [120.0, -3.2], [121.4, -1.2], [122.6, 0.7], [120.4, -5.0], [115.3, -8.4], [118.3, -8.6], [121.6, -8.6], [124.6, -9.4], [127.8, 0.9], [128.9, -3.3], [133.2, -1.2], [136.6, -3.2], [139.2, -5.2], [140.2, -7.6]];
  const NP = PPL.length, per = Math.max(1, (tOrang - tLebih) / NP);
  snd('pop', s.a + 1, 0.4); for (let i = 0; i < NP; i += 2) snd('blip', tLebih + i * per, 0.15, 64 + (i % 10), 0.07); snd('thunk', kick(tJuta, 0.03), 0.42); snd('ding', tJuta, 0.42); snd('wobble', tEng, 0.3); snd('pop', firm0, 0.4, 420);
  DEF.juta = { sets: ['podium'], ext: 10,
    cam: [K(s.a, [0.2, 1.7, 7.0], [0.1, 1.8, 0.9], 36), K(s.b, [0.2, 1.7, 6.75], [0.1, 1.81, 0.9], 36)],
    world: (f, W) => NOMIMBAR(W),
    act: (f, A) => { const hard = f >= tEng && f < firm0;
      A('presJas', [0.05, 0, 1.9], { expr: f >= firm0 ? 'firm' : hard ? 'worry' : f >= tJuta ? 'ooh' : 'smile', L: hard ? 'temple' : 'hang', R: f >= firm0 ? 'pointUp' : 'hang', sweat: hard ? 1 : 0 }); },
    fx: (f, X) => {
      const nd = Math.max(0, Math.min(NP, Math.floor((f - tLebih) / per) + 1));
      X('petaP' + nd, petaN('INDONESIA', PPL, f >= tLebih ? nd : 0, ['#d63b34', '#f4c531', '#2f6fb0']), MC, MS * pop(f, s.a - 6, 9), { order: 4 });
      const n = Math.round(250 * M.easeOut(ramp(f, tLebih, tJuta)));
      X('cntP' + n, PL([['LEBIH DARI', 40], [n + ' JUTA', 112], ['ORANG', 60]], ...GOLD), [0.1, 2.25, 1.3], 0.56 * pop(f, tLebih - 2, 9) * (1 + 0.07 * bump(f, tJuta, 9)), { order: 6 });
    } };
}
// "Kira-kira, apa yang pertama kali beliau kerjakan sebagai presiden?"
{ const s = R('kirakira'), tApa = wf('kirakira', 'apa'), tPert = wf('kirakira', 'pertama'), tKerja = wf('kirakira', 'kerjakan'), tSeb = wf('kirakira', 'sebagai');
  snd('whoosh', s.a - 2, 0.3); snd('pop', s.a + 6, 0.45); snd('thunk', tApa, 0.28, 100); snd('blip', tApa, 0.35, 69); snd('pop', tSeb, 0.36, 420); snd('sparkle', tSeb + 6, 0.34, 84);
  DEF.kirakira = { sets: ['istana'], ext: 14,
    cam: [K(s.a, [0.1, 0.65, 6.4], [0.08, 1.3, 0], 34), K(s.b, [0.1, 0.65, 5.9], [0.08, 1.3, 0], 34.3)],
    act: (f, A) => A('presJas', [-0.4, 0, 0], { expr: f < tPert ? 'think' : f < tSeb ? 'ooh' : 'firm', L: f < tKerja ? 'chin' : 'hang', R: f >= tSeb ? 'point' : 'hang', look: 0.6, headTilt: q(f < tKerja ? 4 : 0, 0) }),
    fx: (f, X) => { const sc = 1.0 * pop(f, s.a + 6, 10); if (f >= s.a + 6) X('tiang', tiangC('? ? ?'), [0.44, 1.069 * sc, -0.1], sc, { order: 4 });
      if (f >= tApa) X('q', (p) => TT.fxQ(p), [-0.36, 2.2 + 0.03 * osc(f, 26), 0.2], 0.36 * pop(f, tApa, 8)); },
  }; }
for (const s of SHOTS) if (!DEF[s.id]) throw new Error('no definition for shot ' + s.id);

export const lightFor = (S, f) => { const D = DEF[S.id], L = { ...LIGHTS[S.light], shadowExt: D.ext || 14 }; if (D.light) D.light(f, L); return L; };

// ---------- cameras ----------
// impact kicks (flip-shake, 7 frames) and white flashes for the time jumps: KICKS and FLASH are filled in next to the shots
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

