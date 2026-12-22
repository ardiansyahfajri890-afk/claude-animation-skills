// node tools/snap.mjs page.html out.jpg W H            -> screenshot of a test page
// node tools/snap.mjs t:1.2,3.4,... out.jpg [scale]    -> contact sheet of video times (s)
import { chromium } from 'playwright'; import path from 'path'; import fs from 'fs';
const [,, what, out, a, b] = process.argv; const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', e => { console.log('ERR', e.message, (e.stack || '').split('\n')[1]); process.exitCode = 1; }); pg.on('console', m => console.log(m.text()));
const ts = what.startsWith('t:') ? what.slice(2).split(',').map(Number) : null; await pg.goto('file://' + path.resolve('web', ts ? 'index.html' : what));
try { await pg.waitForFunction(() => window.ready, null, { timeout: 15000 }); } catch { console.log('not ready'); process.exit(1); }
let d; if (ts) d = await pg.evaluate(([ts, sc]) => { const w = 1080 * sc, h = 1920 * sc, cols = Math.min(6, ts.length), c = document.createElement('canvas'); c.width = w * cols; c.height = h * Math.ceil(ts.length / cols); const g = c.getContext('2d'); ts.forEach((t, i) => { window.renderFrame(Math.round(t * 30)); const x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(document.getElementById('c'), x, y, w, h); g.fillStyle = '#ff0'; g.font = '16px sans-serif'; g.fillText(t.toFixed(1), x + 6, y + 18); }); return c.toDataURL('image/jpeg', .9); }, [ts, +(a || .33)]);
else d = await pg.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .9));
fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await br.close();
