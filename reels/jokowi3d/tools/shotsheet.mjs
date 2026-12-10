// usage: node tools_shotsheet.mjs <webdir> <outdir> <ids comma list | "A1-A5"> [perShot=8] [scale=0.5] [cols]
// Renders evenly spaced frames of each shot (via the engine in <webdir>) and writes one contact sheet per shot: <outdir>/<ID>.jpg (+ frames in <outdir>/<ID>/).
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url'; import { execFileSync } from 'child_process';
const [,, webdir, outdir, idspec, per = '8', scale = '0.5', cols0] = process.argv;
const root = path.resolve(webdir); fs.mkdirSync(outdir, { recursive: true });
const { PLAN } = await import(pathToFileURL(path.join(root, 'plan.js')).href);
let ids = []; for (const part of idspec.split(',')) { if (/^[A-C]\d+-[A-C]?\d+$/.test(part)) { const [a, b] = part.split('-'); const L = a[0]; const na = +a.slice(1), nb = +b.replace(/^[A-C]/, ''); for (let i = na; i <= nb; i++) ids.push(L + i); } else ids.push(part); }
const MT = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MT[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('PAGE', t); }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html#s=${scale}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.log('page error:', await pg.evaluate(() => window.err)); process.exit(1); }
for (const id of ids) {
  const sh = PLAN.find(s => s.id === id); if (!sh) { console.log('unknown shot', id); continue; }
  const d = path.join(outdir, id); fs.mkdirSync(d, { recursive: true });
  const n = +per, frames = []; for (let i = 0; i < n; i++) frames.push(Math.round(sh.a + (sh.b - sh.a) * (n === 1 ? 0.5 : i / (n - 1))));
  for (const f of frames) { const data = await pg.evaluate(([f]) => { window.renderFrame(f); return window.grab(0.88); }, [f]); fs.writeFileSync(path.join(d, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64')); }
  const cols = cols0 ? +cols0 : Math.min(n, 8);
  execFileSync('python3', ['-c', `
import sys,glob
from PIL import Image, ImageDraw
d,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3])
fs=sorted(glob.glob(d+'/f*.jpg')); W,H=270,480
rows=(len(fs)+cols-1)//cols; sh=Image.new('RGB',(W*min(cols,len(fs)),H*rows))
for i,f in enumerate(fs):
    im=Image.open(f).resize((W,H)); ImageDraw.Draw(im).text((6,6),f.split('/f')[-1][:4],fill=(255,255,0)); sh.paste(im,((i%cols)*W,(i//cols)*H))
sh.save(out,quality=86)`, d, path.join(outdir, id + '.jpg'), String(cols)]);
  console.log('sheet', path.join(outdir, id + '.jpg'), `(${sh.title}, frames ${sh.a}-${sh.b})`);
}
await b.close(); srv.close();
