# Gibran reel: synthesized music bed + SFX (from audio/plan.json beat cues) ducked under the ElevenLabs narration -> audio/mix.wav
# Run from reels/gibran3d with a python that has numpy, scipy, soundfile:   <venv>/bin/python audio.py
import numpy as np, soundfile as sf, json, os, subprocess
from scipy import signal

SR = 44100
PLAN = json.load(open('audio/plan.json'))
SHOTS = PLAN['shots']; DUR = PLAN['total'] / PLAN['fps']; N = int(DUR * SR)
rng = np.random.default_rng(7)
os.makedirs('audio/stems', exist_ok=True)

def T(n): return np.arange(n) / SR
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, min(f, SR * .49), btype='low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, btype='high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, min(hi, SR * .49)], btype='band', fs=SR, output='sos'), x)
def midi(m): return 440.0 * 2 ** ((np.asarray(m, dtype=float) - 69) / 12)
def noise(n): return rng.standard_normal(n)
def place(buf, x, at, g=1.0):
    i = int(round(at * SR)); j = i + len(x)
    if j <= 0 or i >= len(buf): return
    a = max(0, -i); b = len(x) - max(0, j - len(buf)); buf[i + a:i + b] += x[a:b] * g

# ---------------- narration ----------------
dec = 'audio/stems/vo44.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voice.mp3', '-ac', '1', '-ar', str(SR), dec], check=True)
vo, _ = sf.read(dec); vo = hp(vo, 80); vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
env = lp(np.abs(VO), 6); act = env[env > 0.02]; ref = np.sqrt(np.mean(act ** 2)) if len(act) else 0.1
DUCK = 1 - .45 * np.clip(env / (.6 * ref), 0, 1)

# ---------------- instruments ----------------
def kick():
    n = int(.32 * SR); t = T(n); f = 48 + 110 * np.exp(-t * 32); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def clap():
    n = int(.22 * SR); t = T(n); x = bp(noise(n), 900, 5000) * (np.exp(-t * 30) + .5 * np.exp(-((t - .012) * 400) ** 2)); return x * .7
def hat(open_=False):
    n = int((.18 if open_ else .05) * SR); t = T(n); return hp(noise(n), 7000) * np.exp(-t * (18 if open_ else 90)) * .45
def bass(f, d):
    n = int(d * SR); t = T(n); ph = np.cumsum(np.full(n, f)) / SR
    return lp(2 * (ph % 1) - 1, 600) * np.minimum(1, t / .005) * np.exp(-t * 3) * .55
def pluck(f, d=.25):
    n = int(d * SR); t = T(n); x = sum(np.sin(2 * np.pi * f * (k + 1) * t) * (.55 ** k) for k in range(5)); return x * np.exp(-t * 10) * np.minimum(1, t / .002) * .25
def chord(fs, d):
    n = int(d * SR); t = T(n); x = np.zeros(n)
    for f in fs:
        for dt in (-.003, .003): ph = np.cumsum(np.full(n, f * (1 + dt))) / SR; x += 2 * (ph % 1) - 1
    return lp(x / len(fs), 1800) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .05).clip(0) * .12
music = np.zeros(N)
BPM = 112; BEAT = 60 / BPM
PROG = [(0, [0, 4, 7]), (-3, [-3, 0, 4]), (5, [5, 9, 12]), (7, [7, 11, 14])]   # I vi IV V
HOOK = [12, 14, 16, 19, 16, 14, 12, 7]
def groove(t0, t1, key=0, lvl=1.0, drums=True, hook=True):
    t = t0; bar = 0
    while t < t1 - .05:
        root, ch = PROG[bar % 4]
        place(music, chord(midi(np.array(ch) + 60 + key), min(BEAT * 4, t1 - t)), t, lvl)
        for b in range(4):
            tb = t + b * BEAT
            if tb >= t1: break
            if drums:
                place(music, kick(), tb, .9 * lvl)
                if b % 2: place(music, clap(), tb, .6 * lvl)
                place(music, hat(), tb + BEAT / 2, lvl); place(music, hat(), tb + BEAT / 4, .5 * lvl); place(music, hat(), tb + 3 * BEAT / 4, .5 * lvl)
            place(music, bass(midi(root + 36 + key), BEAT * .9), tb, lvl); place(music, bass(midi(root + 48 + key), BEAT * .4), tb + BEAT / 2, .6 * lvl)
            if hook: place(music, pluck(midi(HOOK[(bar * 4 + b) % 8] + 60 + key)), tb + BEAT / 2, .9 * lvl)
        t += BEAT * 4; bar += 1
def drone(t0, t1, g, fs):
    n = int((t1 - t0) * SR); t = T(n); x = sum(np.sin(2 * np.pi * f * t) for f in fs) / len(fs)
    x = x * np.minimum(1, t / 1.2) * np.minimum(1, (t1 - t0 - t) / .6).clip(0) * (.7 + .3 * np.sin(2 * np.pi * .25 * t)); place(music, x, t0, g)
def sh(i): return SHOTS[i]['start']
# section map (part 2): pilpres recap -> debate promise -> polemic (tension) -> irony -> career montage -> game-city ending
groove(0, sh(2), 0, .9)                                  # H1-H2 intro + pilpres
groove(sh(2), sh(5), 2, 1.0)                             # H3-H5 debate: 19 juta, program ekonomi, chatter
drone(sh(5), sh(10), .30, [55, 82.4, 110])               # H6-H10 bumpy road, ijazah polemic, court, not proven
for k in range(int((sh(10) - sh(5)) / 1.3)): place(music, kick() * .7, sh(5) + .4 + k * 1.3, .45)
groove(sh(10), sh(14), 0, .8, drums=True, hook=False)    # H11-H14 public eye, irony, flashback, chair wobble
groove(sh(14), sh(16), 5, 1.0)                           # H15-H16 career montage + winding road
groove(sh(16), sh(17), 5, .8, drums=False)               # H17 relax
groove(sh(17), DUR, 7, 1.1)                              # H18-H20 sunset city / player 1
music = lp(music, 9000)

# ---------------- SFX ----------------
sfx = np.zeros(N)
def whoosh(d=.35):
    n = int(d * SR); t = T(n); x = noise(n); k = np.linspace(0, 1, n); return (bp(x, 300, 1500) * (1 - k) + bp(x, 1800, 7000) * k) * np.sin(np.pi * t / d) ** 1.5 * 1.3
def pop_():
    n = int(.13 * SR); t = T(n); f = 600 * (1 + 2.2 * t * 9); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 38)
def chime(f=1760, d=.8):
    n = int(d * SR); t = T(n); return (np.sin(2 * np.pi * f * t) + .45 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 6) * .5
def ding():
    out = np.zeros(int(.9 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def slam():
    n = int(.6 * SR); t = T(n); f = 62 * (1 + 1.6 * np.exp(-t * 30)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    return x + hp(noise(n), 1500) * np.exp(-t * 60) * .35 + lp(noise(n), 900) * np.exp(-t * 40) * .5
def boing():
    n = int(.5 * SR); t = T(n); f = 220 * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * .6
def riser(d=1.0):
    n = int(d * SR); t = T(n); f = 200 * 2 ** (t / d * 2.5); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(noise(n), 800, 7000) * .4 * t / d) * (t / d) ** 1.6
def confetti_():
    n = int(.8 * SR); t = T(n); x = hp(noise(n), 1500) * np.exp(-t * 10) * .5; out = x.copy(); place(out, ding() * .6, .02); return out
def splash():
    n = int(1.0 * SR); t = T(n); return lp(noise(n), 4000) * np.exp(-t * 4) * np.minimum(1, t / .01) + lp(noise(n), 400) * np.exp(-t * 7) * 1.5
def cheer(d=2.0):
    n = int(d * SR); t = T(n); x = bp(noise(n), 400, 3500) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 3.3 * t)))
    return x * np.minimum(1, t / .25) * np.minimum(1, (d - t) / .6).clip(0) * .5
def shutter():
    n = int(.12 * SR); t = T(n); return hp(noise(n), 2500) * (np.exp(-t * 90) + .6 * np.exp(-((t - .05) * 120) ** 2)) * .7
CUE = {'pop': (pop_, .55), 'boing': (boing, .6), 'whoosh': (whoosh, .55), 'slam': (slam, .9), 'ding': (ding, .5), 'confetti': (confetti_, .6), 'rise': (riser, .45), 'splash': (splash, .7), 'engine': (whoosh, .5)}
for s in SHOTS:
    for b in s['beats']:
        fn, g = CUE.get(b['cue'], (pop_, .4)); place(sfx, fn(), b['t'] - (.9 if b['cue'] == 'rise' else 0), g)
    if s['tr'] == 'whip' and s is not SHOTS[-1]: place(sfx, whoosh(.3), s['end'] - .2, .45)
s11 = SHOTS[10]   # public attention: camera shutters
for k in range(8): place(sfx, shutter(), s11['start'] + .3 + k * .55 + rng.random() * .2, .5)
place(sfx, cheer(2.0), SHOTS[-1]['beats'][-1]['t'] - .2, .4)   # ending cheer on "6!"

# ---------------- mix ----------------
mix = VO * 1.0 + music * DUCK * .09 + sfx * .26
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
f = int(.5 * SR); mix[-f:] *= np.linspace(1, 0, f)
sf.write('audio/stems/music.wav', music, SR); sf.write('audio/stems/sfx.wav', sfx, SR)
sf.write('audio/mix.wav', np.stack([mix, mix], 1).astype(np.float32), SR)
print('mix', len(mix) / SR, 's')
