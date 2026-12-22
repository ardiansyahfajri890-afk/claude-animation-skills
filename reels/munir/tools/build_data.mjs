// voice_words.json -> web/words.js ; world-atlas land -> web/land.js   (node tools/build_data.mjs [npm dir])
import fs from 'fs'; import { createRequire } from 'module';
const src = JSON.parse(fs.readFileSync('audio/voice_words.json')); const W = []; let line = 0;
for (const s of src.segments) for (const w of s.words) { const t = w.text.trim(); if (!t || /^\[/.test(t) || !/\w/.test(t)) { if (t === '.') line++; continue; } W.push({ w: t, s: +w.start_time.toFixed(3), e: +w.end_time.toFixed(3), line }); if (/[.?!]$/.test(t)) line++; }
fs.writeFileSync('web/words.js', 'const WORDS=' + JSON.stringify(W) + ';\n');
const X = process.argv[2]; if (X) { const req = createRequire(import.meta.url); const topo = req(X + '/topojson-client-3.1.0/package/dist/topojson-client.js'); const land = JSON.parse(fs.readFileSync(X + '/world-atlas-2.0.2/package/land-50m.json'));
  const f = topo.feature(land, land.objects.land); const polys = []; const geos = f.features ? f.features.map(a => a.geometry) : [f.geometry];
  for (const g of geos) for (const p of (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)) { const r = p[0]; const lon = r.map(a => a[0]), lat = r.map(a => a[1]); if (Math.max(...lon) < -25 || Math.min(...lon) > 160 || Math.max(...lat) < -20 || Math.min(...lat) > 78) continue; if (r.length < 8) continue;
    const o = []; let lx = 1e9, ly = 1e9; for (const [a, b] of r) { if (Math.hypot(a - lx, b - ly) > 0.16) { o.push([+a.toFixed(2), +b.toFixed(2)]); lx = a; ly = b; } } if (o.length > 5) polys.push(o); }
  fs.writeFileSync('web/land.js', 'const LAND=' + JSON.stringify(polys) + ';\n'); }
console.log(W.length, 'words', line);
