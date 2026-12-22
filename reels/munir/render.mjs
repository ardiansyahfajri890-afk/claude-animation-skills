// usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality]   env: SCALE=0.5 (3D render scale), RESUME=1, WEB=dir
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, outdir, spec, step = '1', qual = '0.95'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
let frames = [];
for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f += +step) frames.push(f); } else frames.push(+part); }
const root = process.env.WEB || path.resolve('web');
const MT = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MT[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('PAGE', t); }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html#s=${process.env.SCALE || 1}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.log('page error:', await pg.evaluate(() => window.err)); process.exit(1); }
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const fn = path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`);
  if (process.env.RESUME && fs.existsSync(fn)) continue;
  const d = await pg.evaluate(([f, q]) => { window.renderFrame(f); return window.grab(q); }, [f, +qual]);
  fs.writeFileSync(fn, Buffer.from(d.split(',')[1], 'base64')); n++;
}
console.log(`done ${n} frames, ${((Date.now() - t0) / Math.max(1, n) / 1000).toFixed(2)} s/frame`);
await b.close(); srv.close();
