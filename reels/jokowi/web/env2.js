// ---------- shared helpers for the Jokowi reel (sky, ground, palace, flag, podium, crowd, calendar, stickers, FX) ----------
// All times are in seconds. `lt` is time inside the shot (from the shot's start), `t` is absolute time.
const MERAH = '#e8262d', PUTIH = '#ffffff';
const SKINS = ['#eba56b', '#d98b52', '#f1c08f', '#b8703f', '#8a5230'];

// pulse that is 1 at `at` and decays to 0 over `dur` (use for zoom punches / squash on a beat)
const punch = (lt, at, dur = .35) => lt < at ? 0 : Math.pow(1 - clamp((lt - at) / dur), 2);
// 0 -> 1 pop-in with overshoot starting at `at`
const popIn = (lt, at, dur = .35) => lt < at ? 0 : backOut(clamp((lt - at) / dur));
// standard camera: slow push-in, handheld drift, optional zoom punches [times]
function camStd(lt, t, o = {}) {
  const hh = shake(t * .35, o.sh == null ? 4 : o.sh, 1, o.seed || 2);
  let z = lerp(o.z0 || 1, o.z1 || 1.08, clamp(lt / (o.dur || 3)));
  for (const p of (o.punches || [])) z += (o.pz || .06) * punch(lt, p, .3);
  return { x: (o.x == null ? 540 : o.x) + hh[0] + (o.dx || 0) * lt, y: (o.y == null ? 960 : o.y) + hh[1] + (o.dy || 0) * lt, z, r: (o.r || 0) + (o.rw || 0) * Math.sin(t * 1.3) };
}
const idleArms = (t, a = .06) => ({ L: [.3 + Math.sin(t * 2.2) * a, -.15], R: [.3 - Math.sin(t * 2.2) * a, -.15] });
const cheerArms = (t, sp = 9) => ({ L: [2.5 + Math.sin(t * sp) * .35, .3], R: [2.5 - Math.sin(t * sp) * .35, .3] });
const bobY = (t, sp = 9, amp = 16) => -Math.abs(Math.sin(t * sp)) * amp;

// ---------- scenery ----------
// sky + sun + clouds (parallax layers) — call before applyCam(ctx, cam, 1) things
function sky(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .08); drawSky(ctx, o.top || '#3ea6ee', o.bot || '#cdeefc', -500, o.to || 1100);
  if (o.sun) { applyCam(ctx, cam, .1); drawSun(ctx, o.sun[0], o.sun[1], o.sun[2], t, o.sunPow || 1); }
  if (o.clouds !== false) {
    applyCam(ctx, cam, .14);
    drawCloud(ctx, 160 + t * 6, 300, 120, 1); drawCloud(ctx, 780 + t * 4, 190, 95, 2); drawCloud(ctx, 1080 + t * 5, 460, 75, 3, .9); drawCloud(ctx, -100 + t * 5, 560, 80, 4, .9);
  }
}
// paved plaza / ground in perspective from y0 down; vanishing point at (vx, y0 - 900)
function plaza(ctx, y0, o = {}) {
  const vx = o.vx == null ? 540 : o.vx, vy = y0 - (o.depth || 900), bot = o.bottom || 2600, x0 = -900, x1 = 1980;
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 900); g.addColorStop(0, o.far || '#d9d2c0'); g.addColorStop(1, o.near || '#b9b09a');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, bot - y0);
  ctx.strokeStyle = o.line || 'rgba(90,70,50,.22)'; ctx.lineWidth = 3;
  for (let i = -16; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 12, y0); ctx.lineTo(vx + i * 480, bot); ctx.stroke(); }
  for (let k = 0; k < 14; k++) { const yy = y0 + Math.pow(k / 13, 2.1) * (bot - y0); ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); }
  if (o.grass) { ctx.fillStyle = o.grass; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 700, y0); ctx.lineTo(x0 + 100, bot); ctx.lineTo(x0, bot); ctx.fill(); ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(x1 - 700, y0); ctx.lineTo(x1 - 100, bot); ctx.lineTo(x1, bot); ctx.fill(); }
}
// flat grassy ground band (side view)
function grass(ctx, y0, bot = 2600, c1 = '#7fd45a', c2 = '#4fae45') {
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 500); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-900, y0, 2880, bot - y0);
  ctx.beginPath(); ctx.moveTo(-900, y0); ctx.lineTo(1980, y0); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(40,110,40,.55)'; ctx.stroke();
}
function tree(ctx, x, y, s, seed = 1, col = '#3fa35b') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -16, -230, 32, 230, 8); fillStroke(ctx, '#8a5a34', 7);
  const R = rng(seed); ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, rr = 70 + R() * 26; ctx.moveTo(Math.cos(a) * 70 + rr * .55, -300 + Math.sin(a) * 52); ctx.arc(Math.cos(a) * 70, -300 + Math.sin(a) * 52, rr * .55, 0, TAU); }
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(-24, -330, 48, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
  ctx.restore();
}
// Istana-style facade: cream columns, pediment, dark doorway, steps. (x,baseY) bottom centre, s = scale (1 => ~1000px wide)
function palace(ctx, x, baseY, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
  const wall = o.wall || '#efe4c8', wallDark = o.wallDark || '#b9b2a2';
  // side wings
  for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd, 1); rrect(ctx, 330, -330, 330, 330, 6); fillStroke(ctx, wall, 8);
    for (let i = 0; i < 3; i++) { rrect(ctx, 370 + i * 95, -250, 62, 130, 8); fillStroke(ctx, '#3b4a63', 6); line(ctx, 401 + i * 95, -250, 401 + i * 95, -120, 4, '#c9d6ea'); }
    rrect(ctx, 320, -350, 350, 36, 6); fillStroke(ctx, '#d6c9a6', 7); ctx.restore(); }
  // main block
  rrect(ctx, -340, -420, 680, 420, 6); fillStroke(ctx, wallDark, 8);
  // doorway
  rrect(ctx, -80, -250, 160, 250, [70, 70, 0, 0]); fillStroke(ctx, '#2a1a12', 7);
  // steps
  for (let i = 0; i < 4; i++) { rrect(ctx, -420 + i * 20, -i * 16 - 16, 840 - i * 40, 18, 3); fillStroke(ctx, i % 2 ? '#d8cfb6' : '#cfc5aa', 5); }
  // columns
  const cols = o.cols || 6;
  for (let i = 0; i < cols; i++) {
    const cx = -330 + i * (660 / (cols - 1));
    rrect(ctx, cx - 30, -380, 60, 18, 3); fillStroke(ctx, '#e7dcc0', 5);
    rrect(ctx, cx - 23, -362, 46, 330, 4); fillStroke(ctx, '#ecdfba', 6);
    ctx.save(); rrect(ctx, cx - 23, -362, 46, 330, 4); ctx.clip(); ctx.fillStyle = 'rgba(120,90,50,.22)'; ctx.fillRect(cx + 4, -362, 30, 340);
    ctx.strokeStyle = 'rgba(120,90,50,.35)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - 14 + k * 9, -360); ctx.lineTo(cx - 10 + k * 9 + (k % 2) * 6, -200); ctx.lineTo(cx - 16 + k * 9, -40); ctx.stroke(); } ctx.restore();
    rrect(ctx, cx - 32, -34, 64, 20, 3); fillStroke(ctx, '#e7dcc0', 5);
  }
  // entablature + pediment
  rrect(ctx, -380, -430, 760, 56, 6); fillStroke(ctx, '#e9dec1', 8);
  path(ctx, [[-400, -430], [0, -600], [400, -430]]); fillStroke(ctx, '#efe4c8', 8);
  path(ctx, [[-330, -444], [0, -566], [330, -444]]); fillStroke(ctx, '#e0d4b2', 4);
  circle(ctx, 0, -490, 34); fillStroke(ctx, '#f2c230', 6); star5(ctx, 0, -490, 22, 0, '#e8262d');
  if (o.sign) { rrect(ctx, -170, -705, 340, 90, 10); fillStroke(ctx, '#fff', 8, '#a4262c'); text(ctx, o.sign, 0, -660, 58, '#222', INK, 0, 'Poppins', 700); }
  ctx.restore();
}
// Indonesian flag (red over white) waving; (x,y) = top-left of the cloth
function flagMP(ctx, x, y, w, t, o = {}) {
  const h = w * (o.ratio || .66), n = 14, amp = (o.amp || .07) * h, ph = o.phase || 0;
  const top = [], bot = [];
  for (let i = 0; i <= n; i++) { const k = i / n, dy = Math.sin(t * (o.sp || 6) - k * 5 + ph) * amp * k; top.push([x + k * w, y + dy]); bot.push([x + k * w, y + h + dy]); }
  const strip = (a, b, ya, yb) => { ctx.beginPath(); a.forEach((p, i) => { const py = lerp(p[1], bot[i][1], ya); i ? ctx.lineTo(p[0], py) : ctx.moveTo(p[0], py); }); for (let i = n; i >= 0; i--) ctx.lineTo(a[i][0], lerp(a[i][1], bot[i][1], yb)); ctx.closePath(); };
  strip(top, bot, 0, .5); ctx.fillStyle = MERAH; ctx.fill();
  strip(top, bot, .5, 1); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.save(); strip(top, bot, 0, 1); ctx.clip(); for (let i = 0; i < n; i += 2) { ctx.fillStyle = 'rgba(0,0,40,.07)'; ctx.fillRect(top[i][0], y - amp * 2, w / n, h + amp * 4); } ctx.restore();
  strip(top, bot, 0, 1); ctx.lineWidth = Math.max(4, w * .03); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
}
function flagpole(ctx, x, yTop, yBot, w, t, o = {}) {
  line(ctx, x, yTop, x, yBot, 12, INK); line(ctx, x, yTop, x, yBot, 6, '#d9d9e0'); circle(ctx, x, yTop - 8, 12); fillStroke(ctx, '#f2c230', 5);
  flagMP(ctx, x + 6, yTop + 14, w, t, o);
}
function podium(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // mic stalk + mic
  line(ctx, 0, -330, 20, -430, 8, '#3a3a44'); rrect(ctx, 6, -470, 34, 56, 14); fillStroke(ctx, '#2c2c36', 6);
  rrect(ctx, -140, -330, 280, 330, 12); fillStroke(ctx, o.col || '#8a5a34', 9);
  ctx.save(); rrect(ctx, -140, -330, 280, 330, 12); ctx.clip(); ctx.fillStyle = 'rgba(30,10,0,.22)'; ctx.fillRect(40, -340, 120, 360); ctx.restore();
  rrect(ctx, -165, -352, 330, 40, 10); fillStroke(ctx, o.top || '#a86b3d', 8);
  circle(ctx, 0, -170, 58); fillStroke(ctx, '#f2c230', 7); star5(ctx, 0, -170, 36, 0, MERAH);
  ctx.restore();
}
// rows of cheering little stick people (silhouette-ish, flat colours). y = front row baseline
function crowd(ctx, y, t, o = {}) {
  const x0 = o.x0 == null ? -100 : o.x0, x1 = o.x1 == null ? 1180 : o.x1, rows = o.rows || 3, r0 = o.r || 46, ch = o.cheer == null ? .5 : o.cheer;
  const pal = o.pal || ['#e8262d', '#ffffff', '#ffffff', '#2f63c9', '#f2b52a', '#3fa35b'];
  for (let row = rows - 1; row >= 0; row--) {
    const sc = 1 - row * .17, r = r0 * sc, step = r * 2.15, yy = y - row * r * 1.35;
    const R = rng(77 + row * 13), off = (row % 2) * step * .5;
    for (let x = x0 - step + off; x < x1 + step; x += step) {
      const ph = R() * TAU, sp = 7 + R() * 4, jump = Math.abs(Math.sin(t * sp + ph)) * r * .5 * ch, col = pal[Math.floor(R() * pal.length)], skin = SKINS[Math.floor(R() * SKINS.length)];
      const hy = yy - r * 1.9 - jump, up = ch > .4 && R() < .55 + ch * .3;
      // body
      ctx.beginPath(); ctx.roundRect(x - r * .8, hy + r * .85, r * 1.6, r * 2.4, r * .6); fillStroke(ctx, col, r * .12);
      if (up) { const wv = Math.sin(t * sp * 1.3 + ph) * .25; for (const sd of [-1, 1]) line(ctx, x + sd * r * .7, hy + r * 1.3, x + sd * r * (1.0 + wv), hy - r * .9, r * .2, INK); }
      circle(ctx, x, hy, r); fillStroke(ctx, skin, r * .12);
      if (o.faces !== false) { circle(ctx, x - r * .32, hy - r * .1, r * .09); ctx.fillStyle = INK; ctx.fill(); circle(ctx, x + r * .32, hy - r * .1, r * .09); ctx.fill(); ctx.beginPath(); ctx.arc(x, hy + r * .12, r * .38, .2, Math.PI - .2); ctx.lineWidth = r * .08; ctx.strokeStyle = INK; ctx.stroke(); }
      if (R() < (o.peci == null ? .25 : o.peci)) { rrect(ctx, x - r * .78, hy - r * 1.12, r * 1.56, r * .6, r * .1); fillStroke(ctx, '#1d1a2e', r * .1); }
    }
  }
}
function bubble(ctx, x, y, w, h, tx, ty, fill = '#fff', lw = 8) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(h / 2, 50));
  fillStroke(ctx, fill, lw);
  const bx = clamp(tx, x - w / 2 + 50, x + w / 2 - 50), by = y + (ty > y ? h / 2 : -h / 2), dir = ty > y ? 1 : -1;
  ctx.beginPath(); ctx.moveTo(bx - 26, by - dir * 4); ctx.lineTo(tx, ty); ctx.lineTo(bx + 26, by - dir * 4); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 22, by - dir * 6); ctx.lineTo(bx + 22, by - dir * 6); ctx.lineWidth = lw + 3; ctx.strokeStyle = fill; ctx.stroke();
}
function nameTag(ctx, str, x, y, size = 44, col, a = 1) {
  // cream pill with a red border (label style of the series); `col` is ignored on purpose so every label matches
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; str = String(str).toUpperCase(); ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + size * 1.2, h = size * 1.45;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h * .32); ctx.fillStyle = '#fff3cf'; ctx.fill(); ctx.lineWidth = size * .2; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - w / 2 + size * .08, y - h / 2 + size * .08, w - size * .16, h - size * .16, h * .28); ctx.lineWidth = size * .09; ctx.strokeStyle = '#b3242b'; ctx.stroke();
  text(ctx, str, x, y + size * .04, size, '#7a1d1d', INK, 0, 'Poppins', 700); ctx.restore();
}

// ---------- text stickers & calendar ----------
// pop-in text: elastic scale from `at`, optional wobble. o: {fill, stroke, sw, rot, wob, shadow, font}
function sticker(ctx, str, x, y, size, lt, at, o = {}) {
  if (lt < at) return; const k = clamp((lt - at) / (o.dur || .42)), sc = k < 1 ? elastic(k) : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) + Math.sin(lt * 7) * (o.wob || 0)); ctx.scale(sc * (o.sx || 1), sc);
  const sw = o.sw == null ? size * .2 : o.sw;
  if (o.shadow !== false) { ctx.save(); ctx.translate(size * .05, size * .07); text(ctx, str, 0, 0, size, 'rgba(20,10,30,.35)', 'rgba(20,10,30,.35)', sw, o.font || 'Poppins', 700); ctx.restore(); }
  text(ctx, str, 0, 0, size, o.fill || '#fff', o.stroke || INK, sw, o.font || 'Poppins', 700);
  ctx.restore();
}
// big counter that eases from a to b between at..at+dur (formats with Indonesian thousands dots)
const fmtID = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function counter(lt, at, dur, a, b) { return lerp(a, b, easeOut(clamp((lt - at) / dur))); }
// tear-off calendar that slams in. o: {month, big, small, at, col}
function calendar(ctx, x, y, s, lt, o = {}) {
  const at = o.at || 0, k = clamp((lt - at) / .38); if (lt < at) return;
  const slam = k < 1 ? 1 + (1 - easeOut(k)) * 1.5 : 1, drop = (1 - easeOut(k)) * -700, hit = punch(lt, at + .34, .35);
  const sh = shake(lt, 14 * hit, 3, 5);
  ctx.save(); ctx.translate(x + sh[0], y + drop + sh[1]); ctx.rotate((o.rot == null ? -.04 : o.rot) * (1 - (1 - k) * 0)); ctx.scale(s * slam, s * slam);
  const W2 = 520, H2 = 560;
  ctx.save(); ctx.translate(14, 22); rrect(ctx, -W2 / 2, -H2 / 2, W2, H2, 34); ctx.fillStyle = 'rgba(20,10,40,.28)'; ctx.fill(); ctx.restore();
  rrect(ctx, -W2 / 2, -H2 / 2, W2, H2, 34); fillStroke(ctx, '#fffdf6', 12);
  ctx.save(); rrect(ctx, -W2 / 2, -H2 / 2, W2, H2, 34); ctx.clip();
  ctx.fillStyle = o.col || '#e8262d'; ctx.fillRect(-W2 / 2, -H2 / 2, W2, 170); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(-W2 / 2, -H2 / 2, W2, 60);
  ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(W2 / 2 - 140, -H2 / 2 + 170, 140, H2); ctx.restore();
  rrect(ctx, -W2 / 2, -H2 / 2, W2, H2, 34); fillStroke(ctx, null, 12);
  for (const bx of [-150, 150]) { rrect(ctx, bx - 20, -H2 / 2 - 44, 40, 86, 16); fillStroke(ctx, '#cfd3dc', 9); circle(ctx, bx, -H2 / 2 + 10, 12); ctx.fillStyle = INK; ctx.fill(); }
  const mfs = (o.month || '').length > 8 ? 76 : 92; text(ctx, o.month || '', 0, -H2 / 2 + 98, mfs, '#fff', INK, 0, 'Poppins', 700);
  const big = String(o.big == null ? '' : o.big), bfs = big.length <= 2 ? 300 : 230; text(ctx, big, 0, 30, bfs, '#2a2540', INK, 0, 'Poppins', 700);
  if (o.small) text(ctx, o.small, 0, H2 / 2 - 62, 96, '#e8262d', INK, 0, 'Poppins', 700);
  ctx.restore();
  // stamp shockwave
  if (lt > at + .34 && lt < at + .75) { const p = (lt - at - .34) / .41; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = (1 - p) * .8; circle(ctx, 0, 0, 320 * s * (.6 + p * 1.1)); ctx.lineWidth = 16 * (1 - p) + 2; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
}

// ---------- FX ----------
// radial speed lines around (cx,cy); r0..r1 ring; a = alpha
function speedLines(ctx, cx, cy, t, o = {}) {
  const n = o.n || 40, r0 = o.r0 || 420, r1 = o.r1 || 1700, R = rng(Math.floor(t * (o.fps || 12)) + 7); ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = o.a == null ? .55 : o.a; ctx.fillStyle = o.col || '#fff';
  for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .08, w = .018 + R() * .03, a0 = r0 + R() * 250, a1 = r1 * (.6 + R() * .5); ctx.beginPath(); ctx.moveTo(Math.cos(a - w) * a1, Math.sin(a - w) * a1); ctx.lineTo(Math.cos(a) * a0, Math.sin(a) * a0); ctx.lineTo(Math.cos(a + w) * a1, Math.sin(a + w) * a1); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// horizontal motion streaks, dir = +1 (things move right) / -1
function streaks(ctx, y0, y1, t, o = {}) {
  const n = o.n || 14, R = rng(Math.floor(t * 20) + 3); ctx.save(); ctx.globalAlpha = o.a == null ? .5 : o.a; ctx.fillStyle = o.col || '#fff';
  for (let i = 0; i < n; i++) { const yy = lerp(y0, y1, R()), len = 200 + R() * 500, xx = R() * (W + len) - len * .3; ctx.fillRect(o.dir < 0 ? xx : xx - len, yy, len, 3 + R() * 6); }
  ctx.restore();
}
// confetti burst from (x,y) starting at `at`; n pieces
function confetti(ctx, x, y, lt, at, n = 60, o = {}) {
  if (lt < at) return; const tt = lt - at, R = rng(o.seed || 21), cols = o.cols || ['#e8262d', '#ffd23a', '#fff', '#2f9bf0', '#3fc06b', '#ff7fb0'];
  ctx.save();
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (R() - .5) * (o.spread || 2.6), v = (o.v || 900) * (.35 + R() * .65), life = 1.5 + R() * 1.2; if (tt > life) continue;
    const px = x + Math.cos(a) * v * tt * (1 - tt * .25), py = y + Math.sin(a) * v * tt + 900 * tt * tt * .5, rot = R() * 6 + tt * (4 + R() * 8), w = 14 + R() * 14;
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(1, Math.abs(Math.cos(tt * (5 + R() * 5) + i))); ctx.globalAlpha = clamp((life - tt) * 3); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-w / 2, -w / 4, w, w / 2); ctx.restore();
  }
  ctx.restore();
}
// falling confetti from the top for a stretch of time
function confettiRain(ctx, t, o = {}) {
  const R = rng(31), n = o.n || 70, cols = o.cols || ['#e8262d', '#ffd23a', '#fff', '#2f9bf0', '#3fc06b', '#ff7fb0'];
  for (let i = 0; i < n; i++) { const sp = 260 + R() * 260, x0 = R() * W, ph = R() * 2000, y = ((t * sp + ph) % 2300) - 200, x = x0 + Math.sin(t * 2 + i) * 40, w = 14 + R() * 12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * (2 + R() * 4) + i); ctx.scale(1, Math.abs(Math.cos(t * 4 + i))); ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = o.a == null ? 1 : o.a; ctx.fillRect(-w / 2, -w / 4, w, w / 2); ctx.restore(); }
}
// quick white flash overlay (call last in the shot, a = 0..1)
function flash(ctx, a, col = '255,255,255') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// dust puffs along the ground
function dust(ctx, x, y, lt, at, o = {}) { if (lt < at) return; const p = clamp((lt - at) / (o.dur || .6)); puff(ctx, x, y - p * 40, (o.r || 70) * (.6 + p), lt, o.col || '#efe3cf', o.seed || 3, 1 - p); }
// "hype" ring pulse
function ring(ctx, x, y, lt, at, r = 300, col = '#fff') { if (lt < at || lt > at + .6) return; const p = (lt - at) / .6; ctx.save(); ctx.globalAlpha = 1 - p; circle(ctx, x, y, r * (.3 + p)); ctx.lineWidth = 24 * (1 - p) + 3; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
