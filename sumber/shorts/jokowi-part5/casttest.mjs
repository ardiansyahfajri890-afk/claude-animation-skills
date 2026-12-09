// usage: node casttest.mjs out.jpg  (draws the list in casttest.json)
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const out = process.argv[2], list = JSON.parse(fs.readFileSync(process.argv[3] || 'casttest.json', 'utf8')), cols = +(process.argv[4] || 6), cw = +(process.argv[5] || 300);
const root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage();
pg.on('console', m => console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/casttest.html`); await pg.waitForFunction(() => window.ready || window.err);
const d = await pg.evaluate(([l, c, w]) => window.drawSheet(l, c, w), [list, cols, cw]);
fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await b.close(); srv.close(); console.log('wrote', out);
