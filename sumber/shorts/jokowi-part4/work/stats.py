import numpy as np, io, contextlib
ns = {}
with contextlib.redirect_stdout(io.StringIO()):
    src = open('audio.py').read().replace('wave.open("mix_raw.wav", "wb")', 'wave.open("work/_discard.wav", "wb")'); assert '_discard' in src
    exec(src, ns)
SR = ns['SR']; v = ns['voice']; m = ns['music'] * ns['duck'] * ns['gm']; s = ns['sfx'] * ns['gs'] * ns['lim']; s0 = ns['sfx'] * ns['gs']
db = lambda x: 20 * np.log10(max(float(x), 1e-9)); rms = lambda x: np.sqrt(np.mean(x.astype(np.float64) ** 2))
print("gm %.3f gs %.3f | voice %.1f | bed %.1f | sfx %.1f (raw %.1f) | sfx p99.9 raw %.4f" % (ns['gm'], ns['gs'], db(rms(v)), db(rms(m)), db(rms(s)), db(rms(s0)), float(np.percentile(np.abs(ns['sfx'][np.abs(ns['sfx']) > 1e-4]), 99.9))))
n = len(v) // (10 * SR)
print("per 10 s sfx rms:", [round(float(db(rms(s[i * 10 * SR:(i + 1) * 10 * SR]))), 1) for i in range(n)])
print("lim < -1 dB during %.1f %% | < -3 dB during %.1f %%" % (100 * np.mean(ns['lim'] < 10 ** (-1 / 20)), 100 * np.mean(ns['lim'] < 10 ** (-3 / 20))))
k = int(0.3 * SR); L = ns['lim']
worst = sorted([(float(db(L[i:i + k].min())), int(i / SR * 30)) for i in range(0, len(L) - k, k)])[:16]
print("deepest hold-backs (dB, frame):", [(round(a, 1), f) for a, f in worst])
