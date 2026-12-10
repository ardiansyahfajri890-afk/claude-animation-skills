// node tools/check.js  : loads web/index.html and compares SHOT_SPANS / transitions with audio/plan.json
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const plan = JSON.parse(fs.readFileSync('audio/plan.json')).shots;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto('file://' + process.cwd() + '/web/index.html');
  const r = await p.evaluate(() => ({ spans: window.SHOT_SPANS, tr: SHOTS.map(s => s.tr), total: window.TOTAL_FRAMES }));
  console.log('shots', r.spans.length, 'plan', plan.length, 'frames', r.total);
  let bad = 0;
  plan.forEach((s, i) => { const sp = r.spans[i]; if (!sp || Math.abs(sp[0] - s.start) > 1e-6 || Math.abs(sp[1] - s.end) > 1e-6 || r.tr[i] !== s.tr) { bad++; console.log('MISMATCH', s.id, s.start, s.end, s.tr, '->', sp, r.tr[i]); } });
  console.log(bad ? bad + ' mismatches' : 'all shots match the plan');
  await b.close();
})();
