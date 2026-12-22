// ms per frame for each shot (3 frames sampled mid-shot): node tools/prof.mjs [1-12]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('web'); const srv = http.createServer((q, s) => { const p = path.join(root, q.url.split('?')[0]); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(p)] || 'application/octet-stream' }); s.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch(); const pg = await b.newPage(); await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready);
const n = await pg.evaluate(() => SHOTS.length);
const [A, B] = (process.argv[2] || `1-${n}`).split('-').map(Number); for (let i = A - 1; i < B; i++) console.log(i + 1, await pg.evaluate((i) => { const s = SHOTS[i], f = Math.round((s.a + s.d * .6) * 30), o = []; for (let k = 0; k < 4; k++) { const t = performance.now(); window.renderFrame(f + k); window.grab(.9); o.push(Math.round(performance.now() - t)); } return (s.a.toFixed(1) + 's ' + o.join(' ')); }, i));
await b.close(); srv.close();
