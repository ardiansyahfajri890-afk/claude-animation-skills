// run every frame's logic (cameras, world, actors, effect cards) without drawing, to catch errors early
const st = await import('./web/story.js'); const T = await import('./web/toon.js');
let maxA = 0, maxX = 0; const keys = new Set();
for (let f = 0; f < st.TOTAL; f++) {
  try {
    const S = st.shotAt(f); st.lightFor(S, f); const c = st.camAt(f); st.dofAt(f); st.worldAt(f);
    for (const v of [...c.pos, ...c.look, c.fov]) if (!Number.isFinite(v)) throw new Error('camera NaN');
    const a = st.actorsAt(f, T), x = st.fxAt(f, T); maxA = Math.max(maxA, a.length); maxX = Math.max(maxX, x.length);
    for (const k of [...a, ...x]) { keys.add(k.key); for (const v of [k.x, k.y, k.z, k.s]) if (!Number.isFinite(v)) throw new Error('card NaN ' + k.key); }
  } catch (e) { console.log('frame', f, st.shotAt(f).id, e.message); process.exitCode = 1; break; }
}
console.log('TOTAL', st.TOTAL, 'shots', st.SHOTS.length, 'max actors', maxA, 'max fx', maxX, 'distinct textures', keys.size);
let prev = -1; for (const s of st.SHOTS) { if (s.a !== prev + 1) console.log('GAP at', s.id); prev = s.b; } console.log('last frame', prev);
if (st.MISSING && st.MISSING.length) console.log('WORDS NOT FOUND', st.MISSING.join(' '));
if (process.argv[2]) (await import('fs')).writeFileSync(process.argv[2], JSON.stringify(st.SFX));
console.log('sound cues', st.SFX.length);
