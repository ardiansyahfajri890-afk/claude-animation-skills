// usage: node mark.mjs <web dir with toon.js> <out.png> '<options json>'
// Draws mark.html's drawMark(options) in headless Chromium. mark.html is taken from the web dir if it is there, else from this folder.
// A JSON array of jobs [{"name": "x", ...}] writes <out>_<name>.png for each job.
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const [,, web, out, opts = '{}'] = process.argv;
if (!web || !out) { console.log("usage: node mark.mjs <web dir with toon.js> <out.png> '<options json>'"); process.exit(1); }
const roots = [path.resolve(web), path.dirname(fileURLToPath(import.meta.url))];
const srv = http.createServer((q, s) => {
  const rel = path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const p = roots.map((r) => path.join(r, rel)).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!p) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s);
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 900, height: 900 } });
pg.on('console', (m) => console.log('PAGE', m.text())); pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/mark.html`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 60000 });
const jobs = JSON.parse(opts);
for (const [name, o] of Object.entries(Array.isArray(jobs) ? Object.fromEntries(jobs.map((j, i) => [j.name || i, j])) : { '': jobs })) {
  const d = await pg.evaluate((o) => window.drawMark(o), o);
  const f = name ? out.replace(/\.png$/, `_${name}.png`) : out;
  fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', f);
}
await b.close(); srv.close();
