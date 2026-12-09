"""Where could the SFX or the bed mask the narration? Run from the project folder."""
import runpy, numpy as np
g = runpy.run_path('audio.py')
SR, voice, sfx, music = g['SR'], g['voice'], g['sfx'] * g['gs'] * g['lim'], g['music'] * g['duck'] * g['gm']
db = lambda x: 20 * np.log10(max(float(x), 1e-9))
w = int(0.25 * SR)
rows = []
for i in range(0, len(voice) - w, w):
    v = np.sqrt(np.mean(voice[i:i + w] ** 2)); s = np.sqrt(np.mean(sfx[i:i + w] ** 2)); m = np.sqrt(np.mean(music[i:i + w] ** 2))
    rows.append((i / SR, db(v), db(s), db(m)))
loud = [(t, v, s, m) for t, v, s, m in rows if v > -32 and s > v - 6.5]
print('windows (0.25 s) where SFX is within 6.5 dB of the voice while it speaks: %d of %d voiced' % (len(loud), sum(1 for r in rows if r[1] > -32)))
for t, v, s, m in loud: print('  t=%6.2f s  f=%4d  voice %5.1f  sfx %5.1f  bed %5.1f' % (t, round(t * 30), v, s, m))
act = np.array([r[1] > -32 for r in rows])
print('bed under voice (voiced windows): median %.1f dB below' % np.median([r[1] - r[3] for r in rows if r[1] > -32 and r[3] > -80]))
print('sfx overall rms %.1f dB | bed overall rms %.1f dB | voice rms(active) %.1f dB' % (db(np.sqrt(np.mean(sfx ** 2))), db(np.sqrt(np.mean(music ** 2))), db(g['rv'])))
