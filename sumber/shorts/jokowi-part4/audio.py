"""Synthesized music bed (gamelan-flavoured) + SFX for "Dari Solo ke Jakarta" (Part 4), mixed under voice.mp3.
Every cue time is a story.js frame number (F(frame)), so sounds land on the same frame as the picture."""
import numpy as np, os, subprocess, wave

SR = 48000
TOTAL = 2634
DUR = TOTAL / 30
N = int(round(DUR * SR))
rng = np.random.default_rng(11)
F = lambda f: f / 30

def load_voice():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "voice.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(N, np.float32); out[:min(N, len(v))] = v[:N]; return out

def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def bp(x, lo, hi): return hp_fast(lp_fast(x, hi), lo)

def place(buf, sig, t0, gain=1.0):
    i = int(round(t0 * SR))
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig))
    if i < N and j > i: buf[i:j] += sig[: j - i] * gain

def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- instruments ----------------
def saron(m, dur=1.3, bright=1.0):            # bronze bar: inharmonic partials, quick shimmer
    f = midi(m); t = tt(dur)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.4) + 0.32 * bright * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)
         + 0.16 * bright * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 17) + 0.07 * bright * np.sin(2 * np.pi * f * 8.93 * t) * np.exp(-t * 28))
    return (s * np.minimum(1, t / 0.004)).astype(np.float32)

def gender(m, dur=2.6):                       # soft tube-resonated bar with slow beating
    f = midi(m); t = tt(dur)
    s = (np.sin(2 * np.pi * f * t) + np.sin(2 * np.pi * f * 1.006 * t)) * 0.5 * np.exp(-t * 1.5) + 0.18 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 9)
    return (s * np.minimum(1, t / 0.012)).astype(np.float32)

def gong(f=65.4, dur=4.5):
    t = tt(dur)
    s = (np.sin(2 * np.pi * f * t) + 0.8 * np.sin(2 * np.pi * (f + 1.7) * t)) * np.exp(-t * 0.8) + 0.25 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 2) + 0.1 * np.sin(2 * np.pi * f * 3.2 * t) * np.exp(-t * 4)
    return (s * np.minimum(1, t / 0.03) * 0.6).astype(np.float32)

def kempul(m=55, dur=1.8):
    f = midi(m); t = tt(dur); fb = f * (1 + 0.02 * np.exp(-t * 14))
    ph = 2 * np.pi * np.cumsum(fb) / SR
    return ((np.sin(ph) + 0.28 * np.sin(2.4 * ph) * np.exp(-t * 6)) * np.exp(-t * 2.3) * np.minimum(1, t / 0.01)).astype(np.float32)

def kendang(kind):
    if kind == "dung":
        t = tt(0.32); f = 76 + 52 * np.exp(-t * 34)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) + bp(noise(0.32), 300, 1500) * np.exp(-t * 60) * 0.25).astype(np.float32)
    if kind == "tung":
        t = tt(0.22); f = 170 + 70 * np.exp(-t * 40)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 17)).astype(np.float32)
    if kind == "tak":
        t = tt(0.1)
        return (bp(noise(0.1), 900, 3600) * np.exp(-t * 55) + np.sin(2 * np.pi * 430 * t) * np.exp(-t * 42) * 0.4).astype(np.float32)
    t = tt(0.06)  # ket
    return (bp(noise(0.06), 1200, 4200) * np.exp(-t * 90) * 0.6).astype(np.float32)

def suling(m, dur):                           # bamboo flute: breathy, late vibrato
    f = midi(m); t = tt(dur)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.25) / 0.3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph) + bp(noise(dur), 1800, 6000)[: len(t)] * 0.05
    a = np.minimum(1, t / 0.09) * np.clip((dur - t) / 0.16, 0, 1)
    return (s * a).astype(np.float32)

def pad(ms, dur, att=0.7, rel=0.9):
    t = tt(dur); s = np.zeros(len(t))
    for m in ms:
        f = midi(m); ph = 2 * np.pi * f * t + 0.4 * np.sin(2 * np.pi * 0.31 * t + m)
        s += sum(np.sin((k + 1) * ph) / (k + 1) ** 2 for k in range(5))
    a = np.minimum(1, t / att) * np.clip((dur - t) / rel, 0, 1)
    return lp_fast((s * a / len(ms)).astype(np.float32), 1400)

def bass(m, dur=0.6):
    f = midi(m); t = tt(dur)
    return ((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 8)) * np.exp(-t * 4.5) * np.minimum(1, t / 0.006)).astype(np.float32)

# ---------------- music ----------------
music = np.zeros(N, np.float32)
BPM = 94; beat = 60 / BPM
MEL_A = [62, 65, 67, 65, 69, 67, 65, 62, 65, 67, 69, 72, 69, 67, 62, 60]      # slendro-like: C D F G A
MEL_B = [67, 69, 72, 69, 74, 72, 69, 67, 69, 72, 74, 77, 74, 72, 69, 67]      # the same shape a fifth up
KD = ["dung", None, "tak", "ket", "dung", "dung", "tak", None]               # kendang, in eighth notes over 4 beats
SECT = [("play", 0, F(172)), ("A", F(172), F(453)), ("A2", F(453), F(606)), ("thin", F(606), F(721)), ("C", F(721), F(1059)),
        ("tense", F(1059), F(1357)), ("B", F(1357), F(1435)), ("play2", F(1435), F(1547)), ("B2", F(1547), F(1627)), ("D", F(1627), F(1818)),
        ("C2", F(1818), F(2021)), ("D2", F(2021), F(2249)), ("A3", F(2249), F(2404)), ("thin2", F(2404), F(2541))]
KIND = {"play2": "play", "B2": "B", "C2": "C", "D2": "D", "A3": "A2", "thin2": "thin"}
MUSIC_END = F(2541)                                                            # the bed stops on "Kira-kira"
first = {}
k = 0
while k * beat < MUSIC_END:
    tb = k * beat
    name = next(n for n, a, b in SECT if a <= tb < b)
    first.setdefault(name, k); i = k - first[name]; kind = KIND.get(name, name)
    if kind in ("play", "A", "A2", "C", "B", "D"):
        mel = MEL_B if kind in ("B", "D") else MEL_A
        full = kind != "play"; rich = kind in ("A2", "C", "D")
        m = mel[i % 16]
        place(music, saron(m, 1.3), tb, 0.30)
        if full:
            place(music, saron(m + 12, 0.5, 0.6), tb, 0.07); place(music, saron(mel[(i + 1) % 16] + 12, 0.5, 0.6), tb + beat / 2, 0.06)
            place(music, gender(m - 12 + (7 if i % 2 else 0), 1.6), tb + beat / 2, 0.13)
            if i % 2 == 0: place(music, bass(m - 24), tb, 0.28)
        if i % 4 == 1: place(music, kempul(55 if (i // 4) % 2 else 57), tb, 0.16)
        if i % 4 == 3: place(music, saron(mel[i % 16] - 12, 1.6, 0.4), tb, 0.16)
        if i % 16 == 15: place(music, gong(65.4 if kind not in ("B", "D") else 49.0), tb, 0.42)
        for e in range(2):
            kd = KD[(i % 4) * 2 + e]
            if kd: place(music, kendang(kd), tb + e * beat / 2, {"dung": 0.34, "tak": 0.15, "ket": 0.08}[kd] * (1.0 if full else 0.7))
        if rich and i % 4 == 2: place(music, kendang("tung"), tb + beat * 0.75, 0.16)
        if kind == "D" and i % 4 == 0: place(music, pad([mel[i % 16] - 12, mel[i % 16] - 5, mel[i % 16]], beat * 4.2, 0.5, 0.8), tb, 0.10)
    elif kind == "tense":
        lvl = i // 4                                                             # the doubt grows every four beats
        place(music, gender(45 if i % 2 == 0 else 48, 1.4), tb, 0.30)
        place(music, kendang("dung"), tb, 0.30); place(music, kendang("dung"), tb + beat * 0.33, 0.16)   # heartbeat
        if lvl >= 1 and i % 2 == 0: place(music, saron([57, 60, 57, 55][(i // 2) % 4], 1.2, 0.5), tb + beat / 2, 0.14)
        if lvl >= 2: place(music, kendang("ket"), tb + beat * 0.66, 0.10)
        if lvl >= 3:
            place(music, kendang("tak"), tb + beat / 2, 0.12); place(music, gender([57, 60, 62, 65][i % 4], 0.9), tb, 0.12)
    elif kind == "thin":
        place(music, gender([60, 65, 67, 69, 72, 69][i % 6], 2.2), tb, 0.26)
        if i % 4 == 0: place(music, kempul(55), tb, 0.12)
    k += 1
place(music, gong(65.4, 3.5), 0.0, 0.3)
place(music, gong(65.4, 3.5), F(606), 0.22)                                    # a new chapter: Jakarta
# lead / win / inauguration flourishes
for f0, notes, gg in [(1412, [72, 74, 77, 79], 0.0), (1598, [72, 74, 77, 79, 81, 84], 0.3), (1754, [72, 74, 77, 79, 81, 84], 0.34)]:
    for j, m in enumerate(notes): place(music, saron(m, 0.9), F(f0) + j * 0.06, 0.22)
    if gg: place(music, gong(98.0, 3.0), F(f0), gg)
t0 = first["thin"] * beat
for m, b0, ln in [(76, 0.3, 1.5), (72, 2.0, 1.2), (74, 3.6, 2.0)]: place(music, suling(m, ln * beat * 0.98), t0 + b0 * beat, 0.12)
t0 = first["thin2"] * beat                                                     # the bigger news: the flute asks a question
for m, b0, ln in [(72, 0.5, 1.3), (74, 2.2, 1.2), (79, 3.8, 2.2)]: place(music, suling(m, ln * beat * 0.98), t0 + b0 * beat, 0.11)
# cut the bed, a low drone under the question, and a rising, open ending
i0 = int((MUSIC_END - 0.06) * SR); music[i0:] *= np.linspace(1, 0, N - i0) ** 10
td = tt(DUR - MUSIC_END)
drone = (np.sin(2 * np.pi * 55 * td) + 0.5 * np.sin(2 * np.pi * 82.4 * td) + 0.25 * np.sin(2 * np.pi * 110.4 * td)) * np.minimum(1, td / 0.9) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.4 * td))
place(music, lp_fast(drone.astype(np.float32), 500), MUSIC_END, 0.16)
place(music, pad([57, 64, 69], DUR - F(2556), 0.9, 0.3), F(2556), 0.10)
for m, f0 in [(69, 2592), (72, 2600), (76, 2608)]: place(music, gender(m, 1.6), F(f0), 0.30)

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)
def thunk(f0=90, d=0.3):
    t = tt(d)
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 14) + lp_fast(noise(d), 1200)[: len(t)] * np.exp(-t * 30) * 0.5).astype(np.float32)
def rumble(d):
    t = tt(d); return (lp_fast(noise(d), 160)[: len(t)] * 3 * np.minimum(1, t / 0.15) * np.exp(-t / (d * 0.45))).astype(np.float32)
def crash(d=1.1, hits=12):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for _ in range(hits):
        i = int(rng.uniform(0, d * 0.55) * SR); g = thunk(rng.uniform(70, 190), 0.3) * rng.uniform(0.3, 0.9); s[i:i + len(g)] += g[: n - i]
    return s + lp_fast(noise(d), 2500)[:n] * np.exp(-t * 3.5) * 0.22
def whoosh(d=0.5, cut=1500):
    t = tt(d); return (lp_fast(noise(d), cut)[: len(t)] * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)
def ting(f=2093):
    t = tt(1.0); return (sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, k in [(1, 5), (1.5, 7), (2, 9)]) * 0.3).astype(np.float32)
def creak(d=0.6, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    ph = np.cumsum(f0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * t / d))) / SR; pulses = (np.mod(ph, 1) < 0.08).astype(np.float32)
    return hp_fast(lp_fast(pulses * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d), 200) * 2.5
def snap():
    d = 0.4; t = tt(d); return (hp_fast(noise(d), 800)[: len(t)] * np.exp(-t * 20) * 1.3 + thunk(130, d)[: len(t)] * 0.6).astype(np.float32)
def water(d):
    t = tt(d); return (lp_fast(noise(d), 900)[: len(t)] * 0.5 + bp(noise(d), 1200, 3000)[: len(t)] * 0.15 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))).astype(np.float32)
def sting():
    d = 2.2; t = tt(d)
    low = np.sin(2 * np.pi * 41 * t) * np.exp(-t * 1.4) * 1.2; hit = lp_fast(noise(d), 900)[: len(t)] * np.exp(-t * 6) * 0.8
    stab = pad([45, 48, 51], 1.5, 0.02, 0.9); s = low + hit; s[: len(stab)] += stab * 2.4 * np.exp(-np.arange(len(stab)) / SR * 1.8)
    return s.astype(np.float32)
def pop(f0=420, d=0.09):
    t = tt(d); return (np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.2 * t / d)) / SR) * np.exp(-t * 14) * np.minimum(1, t / 0.003)).astype(np.float32)
def blip(m=76, d=0.16):
    t = tt(d); f = midi(m); return ((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 16) * np.minimum(1, t / 0.003)).astype(np.float32)
def ding(m=84):                               # "correct" chime: two bell notes going up
    out = np.zeros(int(1.1 * SR), np.float32)
    for j, mm in enumerate([m, m + 5]):
        t = tt(0.9); f = midi(mm); g = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 10)) * np.exp(-t * 5)
        i = int(j * 0.11 * SR); out[i:i + len(g)] += g[: len(out) - i]
    return out * 0.5
def buzz(d=0.16):                             # "wrong" buzzer: two low pulses
    out = np.zeros(int((2 * d + 0.07) * SR), np.float32)
    for j in range(2):
        t = tt(d); g = lp_fast(np.sign(np.sin(2 * np.pi * 112 * t)).astype(np.float32), 900) * np.minimum(1, t / 0.005) * np.clip((d - t) / 0.02, 0, 1)
        i = int(j * (d + 0.07) * SR); out[i:i + len(g)] += g
    return out * 0.5
def coin():
    out = np.zeros(int(0.6 * SR), np.float32)
    for j, f in enumerate([1975.5, 2637.0]):
        t = tt(0.5 - j * 0.07); g = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * np.minimum(1, t / 0.002)
        i = int(j * 0.07 * SR); out[i:i + len(g)] += g
    return out * 0.4
def sparkle(d=0.55, base=88):
    out = np.zeros(int(d * SR) + SR // 2, np.float32)
    for j, mm in enumerate([base, base + 4, base + 7, base + 12, base + 16, base + 19]):
        t = tt(0.4); g = np.sin(2 * np.pi * midi(mm) * t) * np.exp(-t * 11) * np.minimum(1, t / 0.002)
        i = int(j * d / 7 * SR); out[i:i + len(g)] += g
    return out * 0.3
def sawstroke(push=True, d=0.2):
    t = tt(d); rasp = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (62 if push else 48) * t))
    return (bp(noise(d), 1400 if push else 1000, 5200 if push else 3800)[: len(t)] * rasp * np.sin(np.pi * t / d) ** 0.8 * 0.7).astype(np.float32)
def hammer():
    t = tt(0.25)
    return (np.sin(2 * np.pi * 2350 * t) * np.exp(-t * 45) * 0.5 + np.sin(2 * np.pi * 3720 * t) * np.exp(-t * 60) * 0.3 + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 26) + bp(noise(0.25), 500, 3000)[: len(t)] * np.exp(-t * 70) * 0.6).astype(np.float32)
def knock():
    t = tt(0.14); return (np.sin(2 * np.pi * 330 * t) * np.exp(-t * 36) + np.sin(2 * np.pi * 820 * t) * np.exp(-t * 60) * 0.5 + bp(noise(0.14), 600, 2500)[: len(t)] * np.exp(-t * 80) * 0.4).astype(np.float32)
def bell():                                   # school bell, two strikes
    out = np.zeros(int(1.6 * SR), np.float32)
    for j in range(2):
        t = tt(1.1); g = sum(np.sin(2 * np.pi * 880 * r * t) * np.exp(-t * k) * a for r, k, a in [(1, 4, 1), (2.41, 6, 0.5), (3.9, 9, 0.3), (5.2, 13, 0.15)])
        i = int(j * 0.42 * SR); out[i:i + len(g)] += g[: len(out) - i]
    return out * 0.3
def flip():
    t = tt(0.07); return (bp(noise(0.07), 2500, 9000)[: len(t)] * np.exp(-t * 45) * 1.1).astype(np.float32)
def kaching():
    out = np.zeros(int(0.9 * SR), np.float32)
    g = hp_fast(noise(0.08), 3000) * np.exp(-tt(0.08) * 50) * 0.5; out[: len(g)] += g
    for j, f in enumerate([1568.0, 2093.0, 2637.0]):
        t = tt(0.6); gg = np.sin(2 * np.pi * f * t) * np.exp(-t * 8) * 0.4; i = int((0.05 + j * 0.05) * SR); out[i:i + len(gg)] += gg[: len(out) - i]
    return out
def flutter(d=0.9):
    t = tt(d); return (bp(noise(d), 500, 2600)[: len(t)] * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 21 * t))) * np.sin(np.pi * t / d) * 0.5).astype(np.float32)
def engine(d=2.8):                            # small truck pulling away
    t = tt(d); f = 46 + 60 * np.clip(t / 1.6, 0, 1) ** 1.3
    ph = np.cumsum(f) / SR; s = (np.mod(ph, 1) < 0.35).astype(np.float32) - 0.35 + 0.5 * np.sin(2 * np.pi * ph * 2)
    s = lp_fast(s.astype(np.float32), 420) + lp_fast(noise(d), 700)[: len(t)] * 0.25
    return (s * np.minimum(1, t / 0.15) * np.clip((d - t) / 1.5, 0, 1) ** 1.5).astype(np.float32)
def chirp(f0=3400):
    d = rng.uniform(0.07, 0.13); t = tt(d); f = f0 * (1 + 0.28 * np.sin(np.pi * t / d)) * (1 + 0.03 * np.sin(2 * np.pi * 34 * t))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2).astype(np.float32)
def birds(d, per_s=1.2):
    out = np.zeros(int(d * SR), np.float32)
    for _ in range(int(d * per_s)):
        t0 = rng.uniform(0, d - 0.8); f0 = rng.uniform(2600, 4600); g0 = rng.uniform(0.3, 1.0)
        for j in range(rng.integers(2, 5)):
            g = chirp(f0 * rng.uniform(0.95, 1.08)); i = int((t0 + j * rng.uniform(0.1, 0.16)) * SR)
            if i + len(g) < len(out): out[i:i + len(g)] += g * g0
    return out
def insects(d):
    t = tt(d); return (bp(noise(d), 5200, 8200)[: len(t)] * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * t)) * 0.5).astype(np.float32)
def crickets(d):
    t = tt(d); gate = (np.mod(t, 0.62) < 0.34) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 17 * t)))
    return (np.sin(2 * np.pi * 4250 * t) * gate * 0.5).astype(np.float32)
def faded(x, a=0.4, r=0.5):
    n = len(x); t = np.arange(n) / SR; return (x * np.minimum(1, t / a) * np.clip((n / SR - t) / r, 0, 1)).astype(np.float32)
def step():
    t = tt(0.07); return (lp_fast(noise(0.07), 500)[: len(t)] * np.exp(-t * 45) * 2).astype(np.float32)
def car_in(d=1.45):                           # a car rolling up: the engine note falls as it slows, tyres on the road
    t = tt(d); f = 104 - 52 * np.clip(t / d, 0, 1) ** 0.8
    ph = np.cumsum(f) / SR; s = (np.mod(ph, 1) < 0.35).astype(np.float32) - 0.35 + 0.5 * np.sin(2 * np.pi * ph * 2)
    s = lp_fast(s.astype(np.float32), 420) + lp_fast(noise(d), 900)[: len(t)] * 0.3
    return (s * np.minimum(1, t / 0.55) ** 1.5 * np.clip((d - t) / 0.14, 0, 1)).astype(np.float32)
def squeak(d=0.2, f0=1700):                   # short brake squeak
    t = tt(d); f = f0 * (1 + 0.04 * np.sin(2 * np.pi * 31 * t)) * (1 - 0.1 * t / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7 * 0.4 + bp(noise(d), 1400, 2600)[: len(t)] * np.sin(np.pi * t / d) * 0.3).astype(np.float32)
def shutter():                                # camera: two clicks
    out = np.zeros(int(0.16 * SR), np.float32)
    for j, g0 in enumerate([1.0, 0.7]):
        t = tt(0.03); g = (hp_fast(noise(0.03), 2500)[: len(t)] * np.exp(-t * 160) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 120) * 0.5) * g0
        i = int(j * 0.055 * SR); out[i:i + len(g)] += g
    return out
def applause(d=2.0, rate=45):                 # many hands: short band-passed bursts at random times
    n = int(d * SR); out = np.zeros(n + SR // 10, np.float32)
    for _ in range(int(d * rate)):
        ln = int(rng.uniform(0.008, 0.02) * SR); t = np.arange(ln) / SR; lo = rng.uniform(700, 1500)
        g = bp(rng.standard_normal(ln).astype(np.float32), lo, lo * 3.2) * np.exp(-t * rng.uniform(150, 320)) * rng.uniform(0.3, 1.0)
        i = int(rng.uniform(0, d) * SR); out[i:i + ln] += g
    t = np.arange(len(out)) / SR
    return (out * np.minimum(1, t / 0.2) * np.clip((len(out) / SR - t) / (d * 0.5), 0, 1)).astype(np.float32)

# --- ambience ---
for a, b, g in [(0, 342, 0.06), (606, 1058, 0.04), (1203, 1356, 0.035), (1633, 2152, 0.045), (2214, 2288, 0.05), (2326, 2538, 0.035)]:
    place(sfx, faded(birds(F(b) - F(a), 0.9)), F(a), g)
for a, b, g in [(497, 605, 0.035), (606, 1058, 0.03), (1203, 1356, 0.035), (1633, 1900, 0.04), (1901, 2020, 0.05), (2021, 2152, 0.03), (2404, 2538, 0.025)]:
    place(sfx, faded(lp_fast(noise(F(b) - F(a)), 900), 0.6, 0.6), F(a), g)      # city / crowd / market murmur
# --- cue table (story.js frames) ---
def saw_run(a, b, per, g):                                                   # one stroke per half period of the picture's saw
    j = 0
    while a + j * per / 2 < b: place(sfx, sawstroke(j % 2 == 0, per / 60 * 0.95), F(a + j * per / 2), g); j += 1
def steps(a, b, every, g):
    f = a
    while f < b: place(sfx, step(), F(f), g); f += every
C = lambda snd, f, g: place(sfx, snd, F(f), g)
FL = lambda f: (C(whoosh(0.4, 2600), f - 3, 0.5), C(ting(1568), f, 0.25))
# 1 the Esemka official car
C(pop(360), 5, 0.45); C(car_in(1.45), 57, 0.26); C(squeak(), 95, 0.3); C(pop(360), 98, 0.4)
C(thunk(85, 0.28), 100, 0.42); C(whoosh(0.35, 1800), 100, 0.3); C(sparkle(0.5), 106, 0.3); C(pop(420), 132, 0.45)
# 2 the students, 3 the news
for f in (188, 201, 214, 227, 240, 253): C(hammer(), f, 0.4)
C(sparkle(0.55, 91), 238, 0.3)
for f in (270, 283, 296, 309, 322, 335): C(shutter(), f, 0.35)
C(flip(), 294, 0.4); C(thunk(110, 0.25), 296, 0.39); C(pop(520, 0.08), 312, 0.3); C(pop(560, 0.08), 320, 0.3)
# 4 known everywhere, 5 the world's top three
C(whoosh(0.5, 2200), 341, 0.35); C(blip(76), 352, 0.35); C(ting(1568), 356, 0.14)
for i, f in enumerate([364, 378, 392, 406, 420]): C(pop(300 + 30 * i), f, 0.42)
C(pop(360), 457, 0.45); C(whoosh(0.4), 493, 0.3); C(thunk(90, 0.3), 497, 0.39); C(pop(300), 505, 0.4); C(pop(330), 511, 0.4)
C(thunk(110, 0.25), 524, 0.42); C(ding(84), 524, 0.45); C(sparkle(0.7, 91), 526, 0.4); C(applause(2.2), 528, 0.24); C(pop(360), 546, 0.4); C(blip(79), 550, 0.3)
# 6 Jakarta, 7 the invitation, 8 the running mate, 9 the plaid shirts
FL(606); C(thunk(90, 0.3), 644, 0.45); C(pop(), 645, 0.4); C(pop(300), 668, 0.42); C(pop(360), 689, 0.45); C(blip(69), 700, 0.32)
steps(721, 745, 8, 0.2); C(pop(360), 754, 0.45); C(thunk(100, 0.22), 772, 0.28); C(ding(84), 772, 0.42); steps(774, 792, 8, 0.2)
C(whoosh(0.4), 827, 0.3); C(thunk(90, 0.3), 833, 0.45); C(pop(), 834, 0.42); C(pop(360), 840, 0.42); C(sparkle(0.5), 874, 0.32); C(pop(420), 893, 0.42)
C(blip(69), 940, 0.32); C(whoosh(0.5), 1003, 0.3); C(thunk(110, 0.25), 1012, 0.42); C(sparkle(0.7, 91), 1012, 0.42); C(pop(360), 1018, 0.45)
# 10 the rival, 11 the incumbent, 12 the doubt, 13 "a small-town mayor?"
C(sting(), 1074, 0.3); C(thunk(70, 0.4), 1074, 0.32)
C(pop(300), 1120, 0.42); C(thunk(90, 0.3), 1168, 0.42); C(pop(250, 0.14), 1168, 0.5)
for i, f in enumerate([1209, 1217, 1225]): C(blip(72 - 2 * i), f, 0.35)
C(pop(360), 1262, 0.45); C(pop(300), 1284, 0.4); C(blip(69), 1312, 0.32); C(thunk(90, 0.3), 1326, 0.42); C(pop(), 1327, 0.4)
# 14 round one, 15 not enough yet, 16 round two
FL(1357)
for i, f in enumerate(range(1370, 1410, 4)): C(blip(64 + 2 * i, 0.07), f, 0.2)
C(thunk(110, 0.25), 1412, 0.42); C(ding(84), 1412, 0.45); C(sparkle(0.7, 91), 1413, 0.4)
C(whoosh(0.5, 2600), 1443, 0.3); C(buzz(0.12), 1456, 0.36); C(thunk(100, 0.22), 1456, 0.32); C(pop(360), 1480, 0.45); C(whoosh(0.4, 2600), 1504, 0.4); C(thunk(110, 0.25), 1508, 0.39)
for i, f in enumerate(range(1558, 1596, 4)): C(blip(64 + 2 * i, 0.07), f, 0.2)
C(thunk(110, 0.25), 1597, 0.45); C(ding(84), 1598, 0.5); C(sparkle(0.7, 91), 1599, 0.42); C(applause(1.3), 1600, 0.24)
# 17 the inauguration
FL(1633); C(pop(360), 1639, 0.45); C(thunk(90, 0.3), 1754, 0.45); C(ding(84), 1754, 0.45); C(sparkle(0.7, 91), 1755, 0.42); C(applause(2.3, 55), 1756, 0.27)
# 18-20 blusukan: the alley and the market
steps(1818, 1872, 8, 0.18); C(pop(360), 1858, 0.45); C(ding(), 1876, 0.42)
steps(1901, 1972, 8, 0.18); C(thunk(110, 0.25), 1925, 0.39); C(pop(), 1926, 0.4); steps(1986, 2020, 8, 0.18)
# 21 the two cards, 22 the clinic, 23 the school
C(whoosh(0.35, 2600), 2058, 0.35); C(thunk(110, 0.25), 2062, 0.39); C(sparkle(0.5), 2063, 0.36)
C(whoosh(0.35, 2600), 2106, 0.35); C(thunk(110, 0.25), 2110, 0.39); C(sparkle(0.5, 91), 2111, 0.36)
steps(2153, 2186, 8, 0.18); C(pop(360), 2160, 0.42); C(blip(81), 2194, 0.3); C(ding(), 2203, 0.42)
C(bell(), 2214, 0.3); C(pop(360), 2216, 0.4); C(ding(), 2226, 0.4)
# 24-26 recap: carpenter, mayor, governor
FL(2249); saw_run(2249, 2288, 7, 0.45); FL(2289); C(sparkle(0.5), 2294, 0.34); FL(2326); C(thunk(90, 0.3), 2351, 0.42); C(pop(), 2352, 0.42)
# 27 the bigger news, 28 where next?
C(pop(360), 2408, 0.42)
for f in (2424, 2427, 2440, 2443): C(flip(), f, 0.3)
C(whoosh(0.4, 2600), 2461, 0.42); C(thunk(90, 0.3), 2466, 0.45); C(sparkle(0.7, 91), 2467, 0.42); C(blip(69), 2474, 0.32); C(blip(67), 2484, 0.32)
C(whoosh(0.6), 2537, 0.3); C(pop(360), 2545, 0.45); C(thunk(100, 0.22), 2575, 0.28); C(blip(69), 2575, 0.35); C(pop(420), 2596, 0.36); C(sparkle(0.6, 84), 2602, 0.34)


voice = load_voice()
act = np.abs(voice) > 0.02
rv = float(np.sqrt(np.mean(voice[act] ** 2))); rm = float(np.sqrt(np.mean(music[: int(MUSIC_END * SR)] ** 2)))
gm = rv * 10 ** (-13.5 / 20) / rm                                             # bed 13.5 dB under the voice before ducking
gs = 0.42 * float(np.abs(voice).max()) / float(np.percentile(np.abs(sfx[np.abs(sfx) > 1e-4]), 99.9)) * 0.84   # 0.84: each cue as loud as in Part 3 (this cue table is denser, so its peaks sit lower)
def mavg(x, k):                                                                # centred moving average
    c = np.concatenate(([0.0], np.cumsum(x, dtype=np.float64))); i = np.arange(len(x))
    return ((c[np.clip(i + k - k // 2, 0, len(x))] - c[np.clip(i - k // 2, 0, len(x))]) / k).astype(np.float32)
# duck the bed under the voice (envelope follower)
ve = mavg(np.abs(voice), int(0.05 * SR)); duck = 1 - 0.45 * np.clip(ve / (ve.max() * 0.25), 0, 1)
# the narration always wins: while the voice speaks, the effects stay at least 7 dB under it
kw = int(0.3 * SR); vr = np.sqrt(mavg(voice ** 2, kw)); sr = np.sqrt(mavg((sfx * gs) ** 2, kw)); cap = vr * 10 ** (-7 / 20)
lim = np.minimum(1, mavg(np.where((vr > 0.02) & (sr > cap), cap / np.maximum(sr, 1e-9), 1.0).astype(np.float32), int(0.1 * SR)))
mix = voice + music * duck * gm + sfx * gs * lim
# master: about -17 LUFS mono (= -14 LUFS once both stereo channels carry it at unity), with a look-ahead limiter on the voice's tall peaks
MASTER_DB, CEIL_DB, DRIVE = float(os.environ.get("MASTER_DB", "1.9")), -2.5, 1.6
def limit(x, ceil, hop=24, look=4, rel_ms=60.0):                              # 0.5 ms control rate, 2 ms look-ahead ramp, 60 ms release
    nb = -(-len(x) // hop); a = np.zeros(nb * hop, np.float32); a[: len(x)] = np.abs(x)
    need = np.minimum(1.0, ceil / np.maximum(a.reshape(nb, hop).max(axis=1), 1e-9)).astype(np.float64)
    pad = np.concatenate((need[:1], need, np.ones(look)))
    m = np.min(np.stack([pad[k: k + nb] for k in range(look + 2)]), axis=0)   # lowest gain needed from one block back to `look` blocks ahead
    g = np.empty(nb); cur = 1.0; c = 1 - np.exp(-hop / SR * 1000 / rel_ms)
    for i in range(nb): cur = min(m[i], cur + (1 - cur) * c); g[i] = cur
    cs = np.cumsum(np.concatenate(([0.0], np.full(look, g[0]), g))); g = (cs[look + 1:] - cs[: -look - 1]) / (look + 1)   # ramp down over the look-ahead
    return x * np.interp(np.arange(len(x)), np.arange(nb) * hop, g).astype(np.float32), g
mix = lp_fast(mix, 15000)                                                      # nothing near Nyquist, so samples and true peaks agree
mix = np.tanh(mix * DRIVE) / np.tanh(DRIVE)                                     # soft knee: rounds the tallest voice peaks, +4.8 dB below them
mix, lg = limit(mix * 10 ** (MASTER_DB / 20), 10 ** (CEIL_DB / 20))
fade = int(0.2 * SR); mix[-fade:] *= np.linspace(1, 0, fade) ** 1.5
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open("mix_raw.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
db = lambda x: 20 * np.log10(max(x, 1e-9))
print("ok %.3f s | voice rms %.1f dB peak %.1f dB | bed %.1f dB | sfx peak %.1f dB (held back by up to %.1f dB under the voice) | mix peak %.1f dB" % (
    len(pcm) / SR, db(rv), db(float(np.abs(voice).max())), db(rm * gm), db(float(np.abs(sfx * lim).max()) * gs), -db(float(lim.min())), db(float(np.abs(mix).max()))))
print("master +%.1f dB | limiter: max %.1f dB, more than 1 dB during %.2f %% of the time, more than 3 dB during %.2f %%" % (
    MASTER_DB, -db(float(lg.min())), 100 * float(np.mean(lg < 10 ** (-1 / 20))), 100 * float(np.mean(lg < 10 ** (-3 / 20)))))
