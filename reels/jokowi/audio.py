# Jokowi reel: music + SFX + the user's speech/crowd recording + the narration -> audio/mix.wav (stereo, 44.1 kHz, 109.8 s)
# Run from the reel folder:  <venv>/bin/python audio.py
#
# Inputs : audio/vo.wav (ElevenLabs narration, only high-passed at 80 Hz and peak-normalised), audio/plan.json (shots + beat cues),
#          src/pidato_ramai.mp3 (user's speech + crowd, 39.13 s, effectively mono)
# Outputs: audio/mix.wav and stems in audio/stems/ (vo, music, sfx, crowd)
#
# ---- excerpt choices from src/pidato_ramai.mp3 (found by 20-40 ms RMS + spectral-flatness analysis) ----
#   MURMUR   13.25-16.55 s  quiet crowd room tone between phrases (flatness .6-.7, ~-40 dBFS)  -> looped bed under A9 and C2
#   SPEECH_1 17.05-21.05 s  male speech phrase (unused; kept for reference)
#   SPEECH_2 22.38-25.68 s  male speech phrase ending in a shouted line (starts abruptly at 22.42, shout peaks 25.3-25.6)
#                           -> A9 "distant rally PA" (band-limited, reverb), placed so the shouted end lands on the 24.48 crowd peak
#   ROAR_A   26.45-29.95 s  steady applause/crowd roar (flatness .64-.71, -23..-21 dB)  -> A9 swells, C10 victory roar
#   ROAR_B   36.50-39.05 s  second roar (-26..-23 dB, ramps up at the start)               -> C2 stadium swell, C10 layer
import numpy as np, soundfile as sf, json, os, subprocess
from scipy import signal

SR = 44100
DUR = 109.8
N = int(DUR * SR)
rng = np.random.default_rng(11)
PLAN = json.load(open('audio/plan.json'))
SHOTS = PLAN['shots']
os.makedirs('audio/stems', exist_ok=True)

# ---------------- helpers ----------------
def T(n): return np.arange(n) / SR
def _sos(kind, f, order): return signal.butter(order, f, btype=kind, fs=SR, output='sos')
def lp(x, f, o=2): return signal.sosfilt(_sos('low', min(f, SR * .49), o), x)
def hp(x, f, o=2): return signal.sosfilt(_sos('high', f, o), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, min(hi, SR * .49)], btype='band', fs=SR, output='sos'), x)
def midi(m): return 440.0 * 2 ** ((np.asarray(m, dtype=float) - 69) / 12)
def db(x): return 10 ** (x / 20)
def rmsdb(x): return 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-12)
def noise(n): return rng.standard_normal(n)
def place(buf, x, at, g=1.0):
    i = int(round(at * SR)); j = i + len(x)
    if j <= 0 or i >= len(buf): return
    a = max(0, -i); b = len(x) - max(0, j - len(buf))
    buf[i + a:i + b] += x[a:b] * g
def fade(x, a=.01, b=.01):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def reverb_ir(dur=.9, tau=.25, hi=5000):
    n = int(dur * SR); t = T(n); ir = lp(noise(n), hi) * np.exp(-t / tau); ir[0] = 0; return ir / np.sqrt(np.sum(ir ** 2))
def reverb(x, wet=.3, dur=.9, tau=.25):
    y = signal.fftconvolve(x, reverb_ir(dur, tau))[:len(x) + int(dur * SR)]
    out = np.zeros(len(y)); out[:len(x)] += x * (1 - wet); out += y * wet * 1.4; return out

# ---------------- narration ----------------
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
if vsr != SR: vo = signal.resample_poly(vo, SR, vsr)
vo = hp(vo, 80)
vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
FR = int(.05 * SR)
fr_rms = np.array([np.sqrt(np.mean(VO[i:i + FR] ** 2)) for i in range(0, N - FR, FR)])
active = fr_rms > .3 * np.percentile(fr_rms, 90)
VO_RMS = np.sqrt(np.mean(fr_rms[active] ** 2)); VO_PEAK = np.max(np.abs(VO))
venv = lp(np.abs(VO), 6)
vt = np.clip(venv / (.6 * VO_RMS), 0, 1)          # 0 silence .. 1 speaking
DUCK = 1 - .42 * vt                                  # music duck: ~-4.7 dB while speaking, full level in gaps

# ---------------- plan / cue list ----------------
cues = []   # (t, name, shot id)
for s in SHOTS:
    for b in s['beats']:
        # riser / count / drumroll length = until next beat in the shot (or shot end)
        later = [x['t'] for x in s['beats'] if x['t'] > b['t']]
        cues.append((b['t'], b['cue'], s['id'], (later[0] if later else s['end']) - b['t']))
whips = [s['end'] - .22 for s in SHOTS if s['tr'] == 'whip' and s['id'] != SHOTS[-1]['id']]
LAUGH = (68.84, 69.96); SIGH = (102.46, 103.88)
def in_clean(t): return any(a - .02 <= t <= b for a, b in (LAUGH, SIGH))

# ======================= SFX synth =======================
def whoosh(dur=.4, up=True, g=1.0):
    n = int(dur * SR); x = noise(n); t = T(n)
    lo, hi = bp(x, 250, 1400), bp(x, 1800, 7000); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6
    return (lo * (1 - k) + hi * k) * e * 1.5 * g
def thud(f0=70, dur=.35, g=1.0):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.6 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
    x += lp(noise(n), 900) * np.exp(-t * 45) * .6
    return x * g
def slam(f0=62, deep=False, g=1.0):
    d = 1.4 if deep else .6
    x = thud(f0, d, 1.0) + hp(noise(int(d * SR)), 1500) * np.exp(-T(int(d * SR)) * 60) * .35
    if deep: x += lp(noise(int(d * SR)), 120) * np.exp(-T(int(d * SR)) * 3) * .6
    return x * g
def pop(f=640):
    n = int(.13 * SR); t = T(n); fr = f * (1 + 2.2 * t * 9); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 38) * np.minimum(1, t / .001)
def chime(f=1760, dur=.9):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .45 * np.sin(2 * np.pi * f * 2.01 * t) + .25 * np.sin(2 * np.pi * f * 3.02 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle_sfx():
    out = np.zeros(int(.8 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186, 3520]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(f=2400):
    n = int(.04 * SR); t = T(n); return hp(noise(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * f * t) * np.exp(-t * 150) * .4
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def jump_up(dur=.45):
    n = int(dur * SR); t = T(n); fr = 260 * (2 ** (t / dur * 2)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / dur) ** .6 * .6
def riser(dur=1.6):
    dur = max(.4, min(dur, 3.0)); n = int(dur * SR); t = T(n); f = 200 * (2 ** (t / dur * 2.8))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(noise(n), 800, 7000) * .45 * (t / dur)
    return x * (t / dur) ** 1.7 * np.minimum(1, (dur - t) / .02 + 0)
def burst_sfx():
    n = int(.7 * SR); t = T(n); x = hp(noise(n), 1200) * np.exp(-t * 14) * .6
    fr = 1400 * np.exp(-t * 5) + 200; x += np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 9) * .5
    out = x.copy(); place(out, chime(2637, .4) * .4, .05); return out
def flame(dur=.9):
    n = int(dur * SR); t = T(n); x = bp(noise(n), 300, 3500) * (.5 + .5 * np.abs(noise(n)) * .6)
    x = lp(x, 2500) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** .6
    return x * 1.2 + lp(noise(n), 200) * np.exp(-t * 2) * .5
def engine_rev(dur=.9, f0=85, f1=250):
    n = int(dur * SR); t = T(n); f = f0 + (f1 - f0) * (t / dur) ** 1.4; ph = np.cumsum(f) / SR
    x = lp(2 * (ph % 1) - 1, 1100) * .7 + np.sign(np.sin(2 * np.pi * ph * .5)) * .15 + lp(noise(n), 700) * .25
    return x * (1 + .25 * np.sin(2 * np.pi * f * .5 * t)) * np.minimum(1, t / .04) * np.minimum(1, (dur - t) / .15)
def rocket(dur=1.3):
    n = int(dur * SR); t = T(n); x = bp(noise(n), 200, 5000) * (t / dur) ** .5 * np.exp(-t * .8) + lp(noise(n), 160) * .8
    return x * np.minimum(1, t / .03) * np.minimum(1, (dur - t) / .25) * 1.2
def passby(dur=1.2):
    n = int(dur * SR); t = T(n); f = 260 * (1.6 - 1.0 * ease_s(t / dur)); ph = np.cumsum(f) / SR
    x = lp(2 * (ph % 1) - 1, 1300) * .6 + lp(noise(n), 900) * .3
    return x * np.sin(np.pi * t / dur) ** 1.3
def ease_s(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def plane(dur=2.0):
    n = int(dur * SR); t = T(n); c = 500 + 1800 * (t / dur) ** 1.2
    x = bp(noise(n), 250, 2500) * .6 + signal.sosfilt(signal.butter(2, [400, 1400], btype='band', fs=SR, output='sos'), noise(n)) * (t / dur) * .6
    return x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** .7 + lp(noise(n), 180) * .5 * np.sin(np.pi * t / dur)
def honk():
    n = int(.45 * SR); t = T(n); x = (np.sign(np.sin(2 * np.pi * 190 * t)) + np.sign(np.sin(2 * np.pi * 238 * t))) * .22
    return lp(x, 2200) * np.minimum(1, t / .01) * np.minimum(1, (.45 - t) / .05)
def water(dur=1.3):
    n = int(dur * SR); t = T(n); x = bp(noise(n), 600, 6500) * (.55 + .45 * lp(noise(n), 12) * 4).clip(0, 1.4)
    return x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** .5 * .8
def ping(f=1500):
    n = int(.9 * SR); t = T(n); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) * np.minimum(1, t / .002); out = x.copy(); place(out, x * .35, .17); place(out, x * .15, .34); return out * .8
def bell():
    n = int(.7 * SR); t = T(n); out = np.zeros(n)
    for k, (r, a) in enumerate([(1, 1), (2.76, .5), (4.1, .3)]): out += a * np.sin(2 * np.pi * 2900 * r * t + k) * np.exp(-t * (7 + 6 * k))
    out *= (1 + .5 * np.sin(2 * np.pi * 38 * t)); r2 = out.copy(); place(out, r2, .11, .8); return out * .5
def snip():
    n = int(.25 * SR); t = T(n); c = hp(noise(n), 3500) * np.exp(-t * 220) + np.sin(2 * np.pi * 4200 * t) * np.exp(-t * 60) * .3
    out = np.zeros(n); place(out, c, 0); place(out, c * .8, .07); return out * .9
def train(dur=1.6):
    n = int(dur * SR); t = T(n); x = lp(noise(n), 500) * (t / dur) ** 1.2 + bp(noise(n), 900, 3500) * .35 * (t / dur) ** 2
    x *= (1 + .4 * np.sign(np.sin(2 * np.pi * 9 * t)) * .5)
    out = x * np.minimum(1, (dur - t) / .4)
    h = np.zeros(int(.5 * SR)); th = T(len(h)); h = (np.sin(2 * np.pi * 392 * th) + np.sin(2 * np.pi * 523 * th)) * .22 * np.minimum(1, th / .01) * np.minimum(1, (.5 - th) / .06)
    place(out, h, .15); return out
def thunder(dur=3.2):
    n = int(dur * SR); t = T(n); crack = hp(noise(n), 1500) * np.exp(-t * 28) * .9
    r = lp(noise(n), 260, 3); lumps = np.exp(-t * 1.5) * (1 + .6 * np.sin(2 * np.pi * 1.7 * t + 1) ** 2)
    return crack + r * lumps * 2.2 * np.minimum(1, t / .05) * np.minimum(1, (dur - t) / .8)
def sub_drop(dur=1.8, g=1.0):
    n = int(dur * SR); t = T(n); f = 75 * np.exp(-t * .45) + 28; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * np.minimum(1, t / .01) * g
def snare(g=1.0):
    n = int(.3 * SR); t = T(n); return (np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .6 + hp(noise(n), 1400) * np.exp(-t * 20) * .8) * g
def crash(dur=1.9, g=1.0):
    n = int(dur * SR); t = T(n); return (hp(noise(n), 3500) * np.exp(-t * 2.4) + bp(noise(n), 1500, 4000) * np.exp(-t * 5) * .4) * .5 * g
def drumroll(dur):
    out = np.zeros(int((dur + .4) * SR)); t = 0.; k = 0; iv0, iv1 = .15, .028
    while t < dur - .02:
        p = t / dur; iv = iv0 * (iv1 / iv0) ** p; place(out, snare(.12 + .88 * p ** 1.2), t); t += iv; k += 1
    place(out, hp(noise(int(dur * SR)), 3000) * (T(int(dur * SR)) / dur) ** 2 * .35, 0)
    return out

# ======================= build SFX stem =======================
sfx = np.zeros(N)
DING = [1568, 1318, 1760, 1175, 2093]; POPF = [640, 780, 560, 900, 700]
cnt = {'ding': 0, 'pop': 0, 'slam': 0}
for t in whips: place(sfx, whoosh(.38), t, .5)
for (t, c, sid, span) in sorted(cues):
    if c in ('laugh', 'sigh'): continue                    # the narration contains these
    if in_clean(t) and c not in ('low',): continue
    if c == 'whoosh':
        if any(abs(t - w) < .45 for w in whips): continue
        place(sfx, whoosh(.45, up=(sid not in ('B6',))), t - .08, .5)
    elif c == 'pop':
        place(sfx, pop(POPF[cnt['pop'] % 5]), t, .55); cnt['pop'] += 1
    elif c == 'slam':
        deep = sid in ('C12', 'C7'); place(sfx, slam(55 + 8 * (cnt['slam'] % 3), deep), t, 1.0 if deep else .85); cnt['slam'] += 1
        if sid == 'C7': place(sfx, thunder(2.0), t, .5)
    elif c == 'ding':
        place(sfx, chime(DING[cnt['ding'] % 5], .9), t, .6); cnt['ding'] += 1
    elif c == 'sparkle': place(sfx, sparkle_sfx(), t, .55)
    elif c == 'tick':
        place(sfx, tick(2200 + 300 * (cnt.setdefault('tk', 0) % 3)), t, .6); cnt['tk'] += 1
    elif c == 'burst':
        place(sfx, burst_sfx(), t, .7)
        if sid == 'C2': place(sfx, hp(noise(int(1.2 * SR)), 2500) * np.exp(-T(int(1.2 * SR)) * 3) * (.5 + .5 * np.abs(noise(int(1.2 * SR)))) * .4, t + .02, .6)
    elif c == 'flame': place(sfx, flame(.9), t, .8)
    elif c == 'engine':
        if sid == 'A11': place(sfx, rocket(1.3), t - .05, .8)
        elif sid == 'B7': place(sfx, passby(1.2), t - .1, .8)
        elif sid == 'A2': place(sfx, engine_rev(.8, 90, 280), t - .05, .75); place(sfx, slam(50, False), t, .8)
        else: place(sfx, engine_rev(1.0, 80, 240), t - .05, .75)
    elif c == 'plane': place(sfx, plane(2.0 if t < 42 else 1.8), t, .7)
    elif c == 'honk': place(sfx, honk(), t, .5)
    elif c == 'water': place(sfx, water(1.3), t, .7)
    elif c == 'ping': place(sfx, ping(1400 + 250 * (cnt.setdefault('pg', 0) % 3)), t, .6); cnt['pg'] += 1
    elif c == 'rise': place(sfx, riser(span), t, .7)
    elif c == 'count':
        n_t = max(.4, span); k = int(n_t * 26)
        for i in range(k): place(sfx, tick(1800 + 1800 * i / k), t + n_t * (i / k) ** 1.0, .5)
    elif c == 'bell': place(sfx, bell(), t, .7)
    elif c == 'snip': place(sfx, snip(), t, .8)
    elif c == 'train': place(sfx, train(1.6), t - .1, .75)
    elif c == 'jump': place(sfx, jump_up(.45), t, .6); place(sfx, whoosh(.4, True), t - .05, .35)
    elif c == 'thunder': place(sfx, thunder(3.2), t, .9)
    elif c == 'drumroll': place(sfx, drumroll(span), t, .75)
    elif c == 'boing': place(sfx, boing(260, .45), t, .6)
    elif c == 'cheer': pass                                  # handled by the crowd bus (user's recording)
    elif c == 'low':
        tt = max(t, SIGH[1] - .05) if SIGH[0] - .8 < t < SIGH[1] else t
        place(sfx, sub_drop(2.4, .8), tt, .7)
    else: print('unhandled cue', c)
# mute SFX inside the laugh and sigh windows (soft edges)
mask = np.ones(N)
for a, b in (LAUGH, SIGH):
    i, j = int((a - .03) * SR), int((b + .03) * SR); mask[i:j] = 0
    k = int(.03 * SR); mask[i - k:i] = np.linspace(1, 0, k); mask[j:j + k] = np.linspace(0, 1, k)
sfx *= mask

# ======================= music =======================
BPM = 126; BEAT = 60 / BPM; E8 = BEAT / 2
_cache = {}
def cached(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]
def kick():
    n = int(.34 * SR); t = T(n); f = 46 + 130 * np.exp(-t * 30); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * np.minimum(1, t / .002)
    return x + lp(noise(n), 3500) * np.exp(-t * 130) * .35
def clap():
    n = int(.3 * SR); t = T(n); nz = bp(noise(n), 900, 3800); x = np.zeros(n)
    for off, g in [(0, 1), (.011, .8), (.023, .7)]:
        i = int(off * SR); x[i:] += nz[:n - i] * np.exp(-T(n - i) * 140) * g
    return (x + nz * np.exp(-t * 20) * .45) * .85
def hat(open_=False):
    n = int((.22 if open_ else .05) * SR); return hp(noise(n), 7000) * np.exp(-T(n) * (16 if open_ else 70)) * .5
def bassn(m, dur=.28):
    n = int(dur * SR); t = T(n); ph = midi(m) * t
    x = lp(2 * (ph % 1) - 1, 450) * .7 + np.sin(2 * np.pi * ph) * .95
    return x * np.minimum(1, t / .004) * np.exp(-t * 4.5) * np.minimum(1, (dur - t) / .02)
def stab(ms, dur=.2, bright=3000):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, .004): x += 2 * ((midi(m) * (1 + d) * t) % 1) - 1
    return lp(x / (len(ms) * 2), bright) * np.exp(-t * 13) * np.minimum(1, t / .002) * np.minimum(1, (dur - t) / .02) * 1.5
def lead(m, dur=.34):
    n = int(dur * SR); t = T(n); f = midi(m); x = np.zeros(n)
    for k in range(1, 7): x += np.sin(2 * np.pi * f * k * t) / k ** 1.25 * np.exp(-t * (3 + 2.2 * k))
    return x * np.minimum(1, t / .002) * .9
def glock(m, dur=.9):
    n = int(dur * SR); t = T(n); f = midi(m)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)) * np.exp(-t * 4) * np.minimum(1, t / .002) * .55
def padn(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.005, 0, .006): x += 2 * ((midi(m) * (1 + d) * t + d * 7) % 1) - 1
    x = lp(x / (len(ms) * 3), 1500); return x * np.minimum(1, t / .08) * np.minimum(1, (dur - t) / .15) * g

# progression tables: (bass root offset, chord tones rel. tonic)   tonic C4 = 60 + shift
PROG = {
    'maj': [(0, (0, 4, 7)), (-5, (-1, 2, 7)), (-3, (0, 4, 9)), (-7, (0, 5, 9))],          # I  V  vi IV
    'min': [(0, (0, 3, 7)), (-4, (-4, 0, 3)), (-9, (3, 7, 10)), (-2, (-2, 2, 5))],        # i  VI III VII
}
MOTIF = {0: 76, 1: 79, 2: 81, 3: 79, 4: 76, 6: 72, 7: 74, 8: 76, 9: 79, 10: 84, 12: 81, 13: 79, 14: 77}   # eighth idx in a 2-bar phrase -> midi (C major)
music = np.zeros(N)
def mplace(x, t, g): place(music, x, t, g)
def groove(t0, t1, shift=0, prog='maj', kick_=1, four=False, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.0, pad=False, lead_inst='lead', hat16=False, base=60):
    k0 = int(np.ceil(t0 / E8 - 1e-6)); k = k0
    while k * E8 < t1 - 1e-6:
        t = k * E8; bar = k // 8; pos = k % 8; root, ch = PROG[prog][bar % 4]; tn = base + shift
        if kick_ and (pos in (0, 4) or (four and pos in (2, 6)) or (pos == 7 and bar % 2 == 1 and kick_ > 1)):
            mplace(cached('kick', kick), t, .95 * lvl)
        if clap_ and pos in (2, 6): mplace(cached('clap', clap), t, .6 * lvl)
        if hat_:
            if pos == 7: mplace(cached('hato', lambda: hat(True)), t, .5 * lvl * hat_)
            else: mplace(cached('hat', hat), t, (.38 if pos % 2 else .28) * lvl * hat_)
            if hat16: mplace(cached('hat', hat), t + E8 / 2, .18 * lvl * hat_)
        if bass_:
            r = tn - 24 + root
            if pos == 0: mplace(cached(('b', r, .4), lambda: bassn(r, .4)), t, .9 * lvl * bass_)
            elif pos == 3: mplace(cached(('b', r, .16), lambda: bassn(r, .16)), t, .6 * lvl * bass_)
            elif pos == 4: mplace(cached(('b', r + 12, .2), lambda: bassn(r + 12, .2)), t, .5 * lvl * bass_)
            elif pos == 6: mplace(cached(('b', r + 7, .2), lambda: bassn(r + 7, .2)), t, .5 * lvl * bass_)
        if stab_ and pos in (3, 7):
            notes = tuple(tn + c for c in ch); mplace(cached(('s', notes), lambda: stab(notes, .17)), t, .34 * lvl * stab_)
        if pad and pos == 0:
            notes = tuple(tn - 12 + c for c in ch) + (tn + ch[0] + 12,); mplace(cached(('p', notes), lambda: padn(notes, 8 * E8, 1.0)), t, .32 * lvl)
        if motif:
            idx = (bar % 2) * 8 + pos
            if idx in MOTIF:
                m = MOTIF[idx] + shift
                if lead_inst == 'lead': mplace(cached(('l', m), lambda: lead(m)), t, .55 * lvl * motif)
                else: mplace(cached(('g', m), lambda: glock(m)), t, .6 * lvl * motif)
        k += 1
def fill(t_end, g=1.0, n=8):
    for i in range(n):
        tt = t_end - BEAT + i * BEAT / n; mplace(cached('sn', snare), tt, (.25 + .6 * i / n) * g)
    mplace(cached('cr', lambda: crash(1.9)), t_end, .55 * g)
def tension(t0, t1, g=1.0):
    k = int(np.ceil(t0 / BEAT - 1e-6))
    while k * BEAT < t1 - 1e-6:
        t = k * BEAT; bar = k // 4; pos = k % 4; root, ch = PROG['min'][bar % 4]; tn = 55
        if pos in (0, 2): mplace(cached('kick', kick), t, .7 * g)
        mplace(cached('hat', hat), t + E8, .22 * g)
        if pos == 0:
            mplace(cached(('b', tn - 24 + root, .9), lambda: bassn(tn - 24 + root, .9)), t, .95 * g)
            notes = tuple(tn + c for c in ch); mplace(cached(('pp', notes), lambda: padn(notes, 4 * BEAT, .8)), t, .3 * g)
        if pos in (1, 3): mplace(cached(('b', tn - 12 + root, .1), lambda: bassn(tn - 12 + root, .12)), t + E8, .35 * g)
        k += 1
def pulse_bass(t0, t1, root=31):    # C9: 16th-note ostinato rising in level
    k = 0; step = E8 / 2
    while t0 + k * step < t1:
        p = (t0 + k * step - t0) / (t1 - t0); m = cached(('b', root, .1), lambda: bassn(root, .1)); mplace(m, t0 + k * step, .35 + .6 * p); k += 1
def drone(t0, t1, g=1.0, f=[32.7, 49.0, 65.4]):
    n = int((t1 - t0) * SR); t = T(n); x = np.zeros(n)
    for i, ff in enumerate(f): x += np.sin(2 * np.pi * ff * t + i) * (.8 if i == 0 else .4) + np.sin(2 * np.pi * ff * 1.003 * t) * .25
    saw = lp(sum(2 * ((ff * 2 * t * (1 + d)) % 1) - 1 for ff in f[:2] for d in (-.004, .004)), 420) * .22 * (.6 + .4 * np.sin(2 * np.pi * .08 * t) ** 2)
    x = (x + saw) * (.75 + .25 * np.sin(2 * np.pi * .21 * t)) * np.minimum(1, t / 1.0) * np.minimum(1, (t1 - t0 - t) / .5)
    mplace(x, t0, g)
def heartbeat(t0, t1, period=1.25, g=1.0):
    t = t0
    while t < t1: mplace(thud(52, .3, .8), t, g); mplace(thud(46, .3, .6), t + .22, g * .85); t += period

# ---- section map (times in seconds, from the plan) ----
# A1-A2 punchy intro
groove(0.0, 5.06, 0, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.05)
mplace(cached('cr', lambda: crash(1.9)), 0.0, .6)
# A3 chapter card: stripped, glock arpeggio
groove(5.06, 6.76, 0, kick_=0, clap_=0, hat_=.6, bass_=1, stab_=0, motif=1, lvl=.8, lead_inst='glock')
# A4-A8 building groove
groove(6.76, 21.0, 0, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.0)
# A9 speech scene: music dips, a soft pulse only; crowd + speech take over
groove(21.0, 25.02, 0, kick_=1, clap_=0, hat_=0, bass_=.8, stab_=0, motif=0, lvl=.45)
# A10-A13 lift (+2 semitones)
groove(25.02, 36.56, 2, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.05, hat16=True)
# B1-B5 drive
groove(36.56, 44.6, 2, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.0, hat16=True)
# B6-B11 (+4)
groove(44.6, 58.74, 4, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.0, hat16=True, pad=True)
# B12 Papua: sparse, mysterious/funny, staccato
groove(58.74, 62.36, 4, kick_=0, clap_=0, hat_=.5, bass_=1, stab_=.9, motif=0, lvl=.6)
# B13-B15 shock + equalise
groove(62.36, 68.84, 4, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.0, hat16=True)
# B16 laugh: nearly nothing
groove(68.84, 70.04, 4, kick_=0, clap_=0, hat_=0, bass_=.5, stab_=0, motif=0, lvl=.3)
# B17-B19 playful bounce (bells)
groove(70.04, 76.6, 4, kick_=1, clap_=1, hat_=.8, bass_=1, stab_=1.2, motif=1, lvl=.85, lead_inst='glock')
# C1-C6 energetic stadium vibe (+5), C2 lower so the crowd shows
groove(76.6, 78.22, 5, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.05, hat16=True)
groove(78.22, 81.0, 5, kick_=1, four=True, clap_=1, hat_=.8, bass_=1, stab_=.8, motif=1, lvl=.7)
groove(81.0, 93.4, 5, kick_=1, four=True, clap_=1, hat_=1, bass_=1, stab_=1, motif=1, lvl=1.1, hat16=True, pad=True)
# C7-C8 tension (minor, sparse)
tension(93.4, 97.82, .85)
# C9 build: 16th bass ostinato + (drumroll SFX)
pulse_bass(97.82, 100.0, 31); mplace(cached('kick', kick), 97.82, .8)
# C10 triumph (+7): everything, big pad
groove(100.0, 100.94, 7, kick_=1, four=True, clap_=0, hat_=1, bass_=1, stab_=0, motif=0, lvl=.9, hat16=True)
groove(100.94, 102.46, 7, kick_=1, four=True, clap_=1, hat_=1.2, bass_=1, stab_=1.2, motif=1.2, lvl=1.25, hat16=True, pad=True)
mplace(cached('cr', lambda: crash(2.2)), 100.94, .9); mplace(cached('cr2', lambda: fade(crash(.45), .002, .2)), 102.04, 1.0)
# C11 sigh: music drops out (a faint low pad swells in only at the very end)
drone(103.75, 104.4, .1, [32.7, 49.0])
# C12 dark drone + slow pulse
drone(103.98, 109.8, .36, [32.7, 49.0, 65.4]); heartbeat(104.7, 109.0, 1.25, .3)
# fills + crash on every calendar slam (impact beats from the plan)
for ts in (10.18, 25.38, 45.14, 53.50, 65.36, 77.02, 88.54): fill(ts, .85)
# C11 sigh: cut every music tail between the end of the C10 groove and the faint drone (the sigh is the only sound)
_m = np.ones(N); _i, _j = int(102.50 * SR), int(103.75 * SR); _k = int(.06 * SR); _m[_i:_j] = 0; _m[_i - _k:_i] = np.linspace(1, 0, _k); _m[_j:_j + _k] = np.linspace(0, 1, _k)
music *= _m
music = lp(music, 9000)

# ======================= crowd / speech bus (the user's recording) =======================
dec = 'audio/stems/pidato44.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'src/pidato_ramai.mp3', '-ac', '1', '-ar', str(SR), dec], check=True)
src, _ = sf.read(dec)
def exc(a, b, f=.04): return fade(src[int(a * SR):int(b * SR)], f, f)
def norm(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
MURMUR = norm(exc(13.25, 16.55)); SPEECH_2 = norm(exc(22.38, 25.68, .06)); ROAR_A = norm(exc(26.45, 29.95, .06)); ROAR_B = norm(exc(36.50, 39.05, .06))
def loop_xf(x, length, xf=.12):
    L = len(x); k = int(xf * SR); out = np.zeros(length + L + 10); pos = 0; first = True
    wi = np.sin(np.linspace(0, np.pi / 2, k)); wo = np.cos(np.linspace(0, np.pi / 2, k))
    while pos < length:
        seg = x.copy()
        if not first: seg[:k] *= wi
        seg[-k:] *= wo; out[pos:pos + L] += seg; pos += L - k; first = False
    return out[:length]
def wide(x, d=.011):
    """mono -> stereo with a Haas offset so the crowd has some width"""
    k = int(d * SR); R = np.concatenate([np.zeros(k), x])[:len(x)]; return np.stack([x * .9 + R * .1, R * .9 + x * .1], 1)
crowd = np.zeros((N, 2))
def cplace(x2, at, g=1.0):
    i = int(round(at * SR)); j = i + len(x2)
    if i < 0 or j > N: return
    crowd[i:j] += x2 * g
def bed(t0, t1, db_re_vo, fin=.5, fout=.6, shift=0):
    n = int((t1 - t0) * SR); x = loop_xf(MURMUR, n); e = np.ones(n); a, b = int(fin * SR), int(fout * SR)
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)); e[-b:] = np.cos(np.linspace(0, np.pi / 2, b)); cplace(wide(x * e), t0, VO_RMS * db(db_re_vo))
def swell(src_x, t0, dur, peak_db, att=.12, rel=.45, off=0.):
    n = int(dur * SR); s0 = int(off * SR); x = src_x[s0:s0 + n]
    if len(x) < n: x = np.concatenate([x, loop_xf(src_x, n - len(x))[:n - len(x)]])
    e = np.ones(n); a, b = int(att * SR), int(rel * SR); e[:a] = np.linspace(0, 1, a) ** 1.5; e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 1.5
    x = hp(x, 150); cplace(wide(x * e), t0, VO_RMS * db(peak_db))
# ---- A9 speech scene (21.06 - 25.02) ----
bed(20.7, 25.9, -23, .5, .7)
# distant PA: the user's speech phrase #2, band-limited + reverb, placed so its shouted end (source 25.3-25.6) lands on the 24.48 peak
pa = bp(SPEECH_2, 320, 3500, 2); pa = reverb(pa, .38, .9, .3); pa = fade(pa, .15, .3)
cplace(wide(pa[:int(3.9 * SR)]), 21.2, VO_RMS * db(-17.5))
# swells of the roar on the three BEKERJA beats, biggest at the 24.48 peak
swell(ROAR_A, 22.10 - .05, 1.0, -11.5, .10, .5, 0.0)
swell(ROAR_A, 22.92 - .05, 1.0, -9.5, .10, .5, 1.0)
swell(ROAR_A, 24.00 - .05, 2.0, -7, .12, 1.0, .4)
swell(ROAR_B, 24.40, 1.8, -5.5, .06, .9, .3)
# ---- C2 Asian Games stadium: lighter murmur bed + two swells (crowd, fireworks) ----
bed(78.0, 81.3, -22, .3, .6)
swell(ROAR_B, 78.22 - .05, 1.5, -12.5, .15, .6, .0)
swell(ROAR_A, 80.24 - .05, 1.2, -13.5, .05, .6, .5)
# ---- C10 victory roar: builds from 100.0, peaks at 102.04-102.10, gone by 102.46 (the sigh must stay clean) ----
n10 = int(2.5 * SR); t10 = np.arange(n10) / SR
env10 = np.interp(t10, [0, .5, .94, 2.04, 2.10, 2.30, 2.46, 2.5], [.0, .08, .35, .85, 1.0, .35, 0.0, 0.0]) ** 1.2
r = hp(ROAR_A[:n10] if len(ROAR_A) >= n10 else loop_xf(ROAR_A, n10), 150) * env10
r2 = hp(ROAR_B[:n10], 150) * env10 * .7
cplace(wide(r) + wide(r2, .017), 100.0, VO_RMS * db(-3.5))
crowd *= (1 - .3 * vt)[:, None]                          # crowd also ducks lightly under the narration
mask2 = mask[:, None]; crowd *= mask2

# ======================= mixing =======================
# music: calibrate so that in the full-groove section A4-A8 (6.76-21.0, VO speaking) it sits at -16 dB re VO RMS
md = music * DUCK
i0, i1 = int(6.76 * SR), int(21.0 * SR); sel = vt[i0:i1] > .5
mg = VO_RMS * db(-16) / np.sqrt(np.mean(md[i0:i1][sel] ** 2))
music_f = music * mg
# SFX: average RMS over active SFX frames = -9 dB re VO RMS, then soft-limit peaks to 0.8 x VO peak
sf_rms = np.array([np.sqrt(np.mean(sfx[i:i + FR] ** 2)) for i in range(0, N - FR, FR)]); act = sf_rms > .02 * sf_rms.max()
sg = VO_RMS * db(-9) / np.sqrt(np.mean(sf_rms[act] ** 2))
sfx_f = sfx * sg
lim = .8 * VO_PEAK
def softclip(x, lim):
    a = np.abs(x); k = .5 * lim; y = np.where(a < k, a, k + (lim - k) * np.tanh((a - k) / (lim - k))); return np.sign(x) * y
sfx_f = softclip(sfx_f, lim)

L = VO + music_f * DUCK + sfx_f + crowd[:, 0]
R = VO + music_f * DUCK + sfx_f + crowd[:, 1]
tail = int(.7 * SR); fadeo = np.ones(N); fadeo[-tail:] = np.linspace(1, 0, tail) ** 1.5
out = np.stack([L * fadeo, R * fadeo], 1)
pk = np.max(np.abs(out)); scale = min(1.0, .89 / pk); out *= scale
sf.write('audio/mix.wav', out.astype(np.float32), SR, subtype='PCM_16')
for nm, x in (('vo', VO), ('music', music_f * DUCK), ('sfx', sfx_f), ('crowd', crowd.mean(1))): sf.write(f'audio/stems/{nm}.wav', (x * fadeo * scale).astype(np.float32), SR)

# ======================= report =======================
def seg(x, a, b): return x[int(a * SR):int(b * SR)]
print(f'mix {out.shape} = {out.shape[0] / SR:.2f}s  peak {np.max(np.abs(out)):.3f}  scale {scale:.3f}')
print(f'VO active RMS {20 * np.log10(VO_RMS):.1f} dBFS  peak {VO_PEAK:.2f}')
print(f'music gain {mg:.3f}  sfx gain {sg:.3f}')
mus = music_f * DUCK * scale; sfs = sfx_f * scale; cr = crowd.mean(1) * scale; vv = VO * scale
print('section        VO     music  sfx    crowd  music-VO(dB)')
for nm, a, b in [('A1-2 intro', 0, 5.06), ('A4-8 groove', 6.76, 21.0), ('A9 speech', 21.06, 25.02), ('B1 build', 36.56, 39.44), ('B12 papua', 58.74, 62.36),
                 ('B16 laugh', 68.84, 69.96), ('C2 stadium', 78.22, 81.0), ('C7-8 tension', 93.4, 97.82), ('C9 build', 97.82, 100.0), ('C10 victory', 100.0, 102.46),
                 ('C11 sigh', 102.46, 103.88), ('C12 drone', 103.98, 109.2)]:
    r_ = [rmsdb(seg(x, a, b)) for x in (vv, mus, sfs, cr)]
    print(f'{nm:14s}' + ''.join(f'{v:7.1f}' for v in r_) + f'{r_[1] - r_[0]:9.1f}')
print('SFX/crowd inside laugh window (should be silent): sfx', f'{rmsdb(seg(sfs, *LAUGH)):.1f}', 'crowd', f'{rmsdb(seg(cr, *LAUGH)):.1f}')
print('SFX/crowd inside sigh window  (should be silent): sfx', f'{rmsdb(seg(sfs, *SIGH)):.1f}', 'crowd', f'{rmsdb(seg(cr, *SIGH)):.1f}')
print('crowd 0.25 s envelope (dBFS)')
for nm, a, b in [('A9', 20.5, 26.0), ('C10', 99.8, 103.0)]:
    print(nm, ' '.join(f'{a + i * .25:.2f}:{rmsdb(seg(cr, a + i * .25, a + (i + 1) * .25)):.0f}' for i in range(int((b - a) / .25))))
