# Munir reel: synthesized noir score + SFX keyed to word times, ducked under the narration -> audio/mix.wav (stereo)
# Run with a python that has numpy, scipy, soundfile:  <venv>/bin/python audio.py
import numpy as np, soundfile as sf, json, os, subprocess, re
from scipy import signal
SR = 44100; DUR = 2613 / 30; N = int(DUR * SR); rng = np.random.default_rng(11); os.makedirs('audio/stems', exist_ok=True)
WORDS = json.loads(re.search(r'WORDS\s*=\s*(\[.*?\])\s*;', open('web/words.js').read(), re.S).group(1))
def wt(w, after=0):
    w = w.lower()
    for x in WORDS:
        if x['s'] >= after - .01 and re.sub(r'[^\w-]', '', x['w'].lower()) == w: return x['s']
    raise KeyError((w, after))
T = lambda n: np.arange(n) / SR
def flt(x, f, bt, o=2): return signal.sosfilt(signal.butter(o, f, btype=bt, fs=SR, output='sos'), x)
lp = lambda x, f, o=2: flt(x, f, 'low', o); hp = lambda x, f, o=2: flt(x, f, 'high', o); bp = lambda x, a, b, o=2: flt(x, [a, b], 'band', o)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); noise = lambda n: rng.standard_normal(n)
def put(buf, x, at, g=1., pan=0.):
    i = int(round(at * SR)); a = max(0, -i); b = min(len(x), N - i)
    if b <= a: return
    th = (pan + 1) * np.pi / 4; buf[0, i + a:i + b] += x[a:b] * g * np.cos(th) * 1.414; buf[1, i + a:i + b] += x[a:b] * g * np.sin(th) * 1.414
def fade(x, a, r):
    n = len(x); t = T(n); return x * np.minimum(1, t / a) * np.clip((n / SR - t) / r, 0, 1)
def reverb(st, d, dark, wet):
    n = int(d * SR); out = np.zeros_like(st)
    for c in range(2): ir = lp(noise(n), dark) * np.exp(-T(n) * 6.9 / d); ir /= np.sqrt(np.sum(ir ** 2)); out[c] = signal.fftconvolve(st[c], ir)[:N]
    return st + out * wet
# ---- voice
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voice.mp3', '-ac', '1', '-ar', str(SR), 'audio/stems/vo.wav'], check=True)
v, _ = sf.read('audio/stems/vo.wav'); v = hp(v, 75); v /= np.max(np.abs(v)); VO = np.zeros(N); VO[:min(N, len(v))] = v[:N] * .9
env = lp(np.abs(VO), 5); ref = np.sqrt(np.mean(env[env > .02] ** 2)); DUCK = 1 - .5 * np.clip(env / (.6 * ref), 0, 1)
# ---- instruments
def pad(ms, d, cut=700, a=1.6, r=1.8):
    n = int(d * SR); t = T(n); out = np.zeros(n)
    for m in ms:
        for dt in (-.0035, 0, .004): out += 2 * ((hz(m) * (1 + dt) * t + rng.random()) % 1) - 1
    return fade(lp(lp(out / len(ms) / 3, cut), cut * 1.5) * (.85 + .15 * np.sin(2 * np.pi * .21 * t)), a, r)
def piano(m, d=3.2):
    n = int(d * SR); t = T(n); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t) * .62 ** k * np.exp(-t * (1.1 + .75 * k)) for k in range(1, 9)); return fade(x + lp(noise(n), 1200) * np.exp(-t * 90) * .06, .003, .3)
def cello(m, d):
    n = int(d * SR); t = T(n); f = hz(m) * (1 + .004 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t)); ph = np.cumsum(f) / SR; return fade(lp(2 * (ph % 1) - 1, 1100) + .3 * lp(noise(n), 900) * .1, .35, .6)
def sub(f0=95, f1=34, d=1.6, k=3.2):
    n = int(d * SR); t = T(n); f = f1 + (f0 - f1) * np.exp(-t * 14); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * k)
def boom(b=1.): n = int(1.6 * SR); t = T(n); return np.tanh(1.6 * sub()) + b * (lp(noise(n), 700) * np.exp(-t * 14) * .8 + hp(noise(n), 1800) * np.exp(-t * 45) * .25)
def heart(): x = np.zeros(int(.7 * SR)); a = sub(80, 46, .3, 13); x[:len(a)] += a; i = int(.24 * SR); x[i:i + len(a)] += a * .7; return x
def tick(f=2600): n = int(.06 * SR); t = T(n); return (np.sin(2 * np.pi * f * t) * .5 + hp(noise(n), 3000) * .5) * np.exp(-t * 110)
def whoosh(d=.7, lo=250, hi=4500):
    n = int(d * SR); k = np.linspace(0, 1, n); x = noise(n); return (bp(x, lo, lo * 4) * (1 - k) + bp(x, hi / 3, hi) * k) * np.sin(np.pi * k ** 1.6) ** 2
def riser(d): n = int(d * SR); k = np.linspace(0, 1, n); return (bp(noise(n), 500, 5000) * .5 + np.sin(2 * np.pi * np.cumsum(110 + 330 * k ** 2) / SR) * .3) * k ** 2.6
def stamp(): n = int(.5 * SR); t = T(n); return np.tanh(sub(150, 58, .5, 11) * 1.5) + lp(noise(n), 2600) * np.exp(-t * 60) * .9
def paper(d=.35): n = int(d * SR); t = T(n); return hp(noise(n), 1500) * np.abs(lp(noise(n), 28)) * 9 * np.sin(np.pi * t / d)
def flap(): n = int(.035 * SR); t = T(n); return bp(noise(n), 900, 5200) * np.exp(-t * 130)
def beep(f, d): n = int(d * SR); return fade(np.sin(2 * np.pi * f * T(n)), .004, .03)
def glass(): n = int(1.4 * SR); t = T(n); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(1870, 5), (3120, 7), (4410, 9)]) / 3
mus = np.zeros((2, N)); fx = np.zeros((2, N)); amb = np.zeros((2, N))
# ---- score, D minor. (time, chord, root)
kuasa = wt('kuasa', 27); munir2 = wt('munir', 14.5); lawan = wt('lawannya'); six = wt('6', 28); fly = wt('munir', 30.5); tak = wt('tak', 36); sick = wt('mulai', 39); ia = wt('ia', 41); dok = wt('seorang', 44); tapi = wt('tapi', 47); mati = wt('meninggal', 51); sakit = wt('sakit', 52.5); bukan = wt('bukan', 54); hasil = wt('hasil', 55); ars = wt('arsenik', 57); bunuh = wt('dibunuh', 59); pilot = wt('seorang', 61); mantan = wt('mantan', 65); pem = wt('pemerintah', 70); resmi = wt('resmi', 75); lebih = wt('lebih', 77); satu = wt('satu', 79.5); siapa = wt('siapa', 82)
CH = {'Dm': (38, [50, 57, 62, 65]), 'Bb': (34, [50, 53, 58, 65]), 'Gm': (31, [50, 55, 58, 62]), 'A': (33, [49, 52, 57, 64]), 'Asus': (33, [50, 52, 57, 64]), 'F': (41, [48, 53, 57, 65]), 'C': (36, [48, 52, 55, 64])}
SC = [(0, 'Dm'), (3.9, 'Bb'), (6.9, 'Gm'), (10.2, 'A'), (munir2 - .2, 'F'), (17.2, 'C'), (18.9, 'Dm'), (21.5, 'Bb'), (lawan, 'Gm'), (26.2, 'A'), (six, 'Dm'), (fly, 'Dm'), (33, 'Bb'), (35, 'F'), (tak, 'Gm'), (sick, 'Dm'), (ia, 'Asus'), (dok, 'Bb'), (tapi, 'Gm'), (mati - .1, 'Dm'), (sakit, 'A'), (hasil, 'Dm'), (ars, 'A'), (bunuh, 'Dm'), (pilot, 'Dm'), (mantan, 'Bb'), (68.4, 'Gm'), (pem, 'Dm'), (72.8, 'Gm'), (74.8, 'A'), (lebih, 'Bb'), (satu, 'F'), (siapa, 'Dm'), (84.6, 'Bb')]
for i, (t0, c) in enumerate(SC):
    t1 = SC[i + 1][0] if i + 1 < len(SC) else DUR; r, ms = CH[c]; d = t1 - t0 + 1.2; bright = 1500 if munir2 - .5 < t0 < lawan else 1100 if t0 > lebih - .5 else 620
    put(mus, pad(ms, d, bright, .7, 1.2), t0 - .1, .30, -.25); put(mus, pad([m + 12 for m in ms[1:]], d, bright * .8, .9, 1.2), t0 - .1, .13, .35)
    n = int(d * SR); put(mus, fade(np.sin(2 * np.pi * hz(r) * T(n)) + .35 * np.sin(2 * np.pi * hz(r + 12) * T(n)), .5, 1.1), t0 - .1, .20)
MOT = [74, 69, 70, 65, 67, 64, 65, 62]
def motif(t0, step, n=8, tr=0, g=.2):
    for k in range(n): put(mus, piano(MOT[k % 8] + tr), t0 + k * step, g, -.2 + .4 * (k % 2))
motif(.1, .85, 8); motif(wt('namanya'), .8, 5, 0, .22); motif(lebih, .75, 6, 0, .24); motif(siapa + .1, .8, 3, 0, .2)
for k, m in enumerate([74, 77, 81, 86]): put(mus, piano(m, 4), 84.9 + k * .42, .17)
def pulse(t0, t1, st, m, g=.2):   # low string ostinato
    t = t0; k = 0
    while t < t1 - .05: put(mus, cello(m + [0, 0, 3, 0, 5, 3, 0, -2][k % 8], st * .9) * np.linspace(1, .35, int(st * .9 * SR)), t, g, .15 * (-1) ** k); t += st; k += 1
pulse(munir2 - .1, 18.9, .3, 41, .18); pulse(26.2, six, .25, 33, .2); pulse(fly, 36.6, .3, 38, .15); pulse(ia, dok, .22, 45, .13); pulse(hasil, bunuh - .6, .25, 38, .17); pulse(pilot, pem, .32, 38, .17); pulse(82.9, 84.5, .2, 38, .18)
for a, b, st in [(6.9, 10.1, .5), (47.3, 50.9, 1.), (55.4, 59.4, .5), (61.2, 69.8, .64), (70.2, 77.2, 1.)]:
    for k, t in enumerate(np.arange(a, b, st)): put(fx, tick(2600 if k % 2 else 2050), t, .12, .3 * (-1) ** k)
# ---- ambience
def bed(t0, t1, lo, hi, g): n = int((t1 - t0) * SR); [amb.__setitem__((c, slice(int(t0 * SR), int(t0 * SR) + n)), amb[c, int(t0 * SR):int(t0 * SR) + n] + fade(bp(noise(n), lo, hi), .5, .5)[:N - int(t0 * SR)] * g) for c in (0, 1)]
bed(0, 3.9, 900, 7000, .018); bed(tak - .1, sick - .3, 60, 420, .5); bed(sick - .3, mati + .4, 70, 300, .33); bed(mati + .4, sakit - .1, 70, 220, .14); bed(lebih - .2, siapa, 1000, 9000, .035); bed(lebih - .2, siapa, 200, 700, .05)
n = int(4.2 * SR); cr = sum(bp(noise(n), 400 + 60 * k, 700 + 130 * k) * (.6 + .4 * np.sin(2 * np.pi * (1.9 + .1 * k) * T(n) + k)) for k in range(5)); put(amb, fade(cr, .5, .6), munir2 - .2, .06)   # crowd
for t in np.arange(munir2, 18.8, .6): put(fx, sub(120, 55, .4, 12), t, .3)
# ---- sfx
for b in (.0,): put(fx, beep(880, .5) * np.exp(-T(int(.5 * SR)) * 5) + beep(660, .5) * np.exp(-T(int(.5 * SR)) * 5), b + .05, .10)
put(fx, whoosh(.8), 3.6, .4); put(fx, boom(), wt('tiba') , .55); put(fx, whoosh(.5), 6.6, .4)
for t in (7.1, 7.9): put(fx, beep(1400, .09), t, .10)
put(fx, riser(1.3), wt('arsenik') - 1.3, .15); put(fx, boom(), wt('arsenik'), .7); put(fx, riser(.8), wt('munir', 10.5) - .8, .15); put(fx, boom(), wt('munir', 10.5), .75); put(fx, stamp(), wt('38'), .4); put(fx, whoosh(.5), munir2 - .3, .4)
put(fx, whoosh(.9, 150, 2500), 18.8, .3); put(fx, boom(.4), lawan, .5); put(fx, riser(1.4), kuasa - 1.4, .16); put(fx, boom(1.3), kuasa, .95)
for t in np.arange(six - .1, wt('2004') + .4, .04): put(fx, flap(), t + rng.random() * .02, .28 * (.6 + .4 * rng.random()), rng.random() - .5)
put(fx, whoosh(1.2, 180, 3000), wt('amsterdam', 33) - .7, .38, -.3); put(fx, whoosh(.9, 180, 3000), wt('transit') - .9, .3, .3); put(fx, stamp(), wt('singapura') - .1, .5); put(fx, whoosh(1.8, 90, 900), tak + .1, .55, -.2)
t = sick + .2; st = .85
while t < mati - .1: put(fx, heart(), t, .75 if t < tapi else .5); st = max(.55, st - .02) if t < dok else 1.05; t += st
put(fx, whoosh(.4), ia - .1, .4); put(fx, whoosh(.6, 200, 1500), wt('bolak-balik'), .25, -.6); put(fx, whoosh(.6, 200, 1500), wt('toilet') - .1, .25, .6)
for k in range(5): put(fx, beep(940, .09), dok + .35 + k * .5, .07)
put(fx, beep(1180, .12), tapi + .2, .1); put(fx, beep(1180, .12), wt('dua', 49), .13); put(fx, boom(.2), wt('dua', 49), .35)
put(fx, beep(940, .09), mati - .35, .08); put(fx, fade(beep(940, 1.35), .01, .8), mati + .28, .05); put(fx, tick(1500), mati + .25, .7); put(fx, sub(70, 30, 2.2, 1.6), mati + .28, .5)
put(fx, glass(), sakit, .10); put(fx, whoosh(.3, 400, 5000), wt('ternyata') + .05, .3); put(fx, beep(620, .1), wt('ternyata'), .2); put(fx, boom(1.1), bukan, .8)
put(fx, paper(), hasil - .05, .35); put(fx, riser(1.4), ars - 1.4, .15); put(fx, boom(.6), ars, .55); put(fx, stamp(), wt('mematikan'), .75)
put(fx, riser(.75), bunuh - .75, .22); put(fx, boom(1.6), bunuh, 1.15); put(fx, sub(60, 28, 2.4, 1.5), bunuh, .6)
put(fx, paper(), pilot, .3, -.2); put(fx, stamp(), wt('dihukum'), .8); put(fx, whoosh(.9), mantan - .4, .42, .3); put(fx, stamp(), wt('diadili'), .55); put(fx, stamp(), wt('bebas'), .8)
n = int(.7 * SR); put(fx, fade(bp(noise(n), 120, 700), .1, .2), pem, .25); put(fx, paper(.4), wt('tim', 71) - .25, .45); put(fx, sub(110, 55, .4, 11), wt('tim', 71) + .1, .35); put(fx, fade(bp(noise(n), 110, 600), .3, .05), resmi - .1, .4); put(fx, boom(.8), resmi + .45, .75); put(fx, tick(900), resmi + .75, .8); put(fx, tick(1300), resmi + .83, .6)
for k in range(22): put(fx, flap(), lebih + .05 + 1.55 * (.5 - np.arccos(np.clip(2 * k / 21 - 1, -1, 1)) / np.pi + .5), .22)
put(fx, boom(.4), wt('20', 78) , .4); put(fx, sub(90, 40, 1.4, 3), satu, .5); put(fx, riser(1.2), siapa - 1.2, .14); put(fx, boom(.7), siapa, .7); put(fx, boom(1), wt('memerintahkan'), .75); put(fx, sub(70, 32, 2.2, 1.8), 84.95, .55)
# ---- mix
mus = reverb(mus, 3.0, 3200, .45); fx = reverb(fx, 1.8, 4200, .22); vs = reverb(np.stack([VO, VO]), .7, 5000, .05)
hush = np.ones(N); a, b, c = [int(x * SR) for x in (mati + .2, mati + .7, sakit)]; hush[a:b] = np.linspace(1, .45, b - a); hush[b:c] = .45; e = int(.4 * SR); hush[c:c + e] = np.linspace(.45, 1, e)
rms = lambda x: np.sqrt(np.mean(x ** 2)); mg = .30 * ref / rms(mus) * 1.25; L = hush * DUCK; FD = 1 - .8 * (1 - DUCK)
mix = vs * .95 + mus * mg * L + fx * .42 * FD + amb * .8 * DUCK
out = np.ones(N); k = int(1.0 * SR); out[-k:] = np.linspace(1, 0, k) ** 1.5; mix *= out; mix = np.tanh(mix / np.max(np.abs(mix)) * 1.5) * .72
print('voice', round(20 * np.log10(rms(VO)), 1), 'music', round(20 * np.log10(rms(mus * mg * L)), 1), 'fx', round(20 * np.log10(rms(fx * .42)), 1)); assert np.isfinite(mix).all(); sf.write('audio/mix.wav', mix.T, SR)
if os.environ.get('CHECK'):   # speech-band (300-4000 Hz) voice minus bed, per word: low values = word at risk of being masked
    bv = bp(VO * .95, 300, 4000); bb = bp((mus * mg * L + fx * .42 * FD + amb * .8 * DUCK).mean(0), 300, 4000)
    r = sorted((round(20 * np.log10(rms(bv[int(w['s'] * SR):int(w['e'] * SR) + 1]) / (rms(bb[int(w['s'] * SR):int(w['e'] * SR) + 1]) + 1e-9)), 1), w['w'], w['s']) for w in WORDS); print('least clear words:', r[:10], 'median', r[len(r) // 2][0])
