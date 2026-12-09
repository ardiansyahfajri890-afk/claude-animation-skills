"""Synthesized music bed (gamelan-flavoured) + SFX for "Jalan Menuju Istana" (Part 5), mixed under voice.mp3.
Shot ranges come from work/cues.json and the sound cues from work/sfx.json (written by check5.mjs from story.js),
so every sound lands on the same frame as the picture and follows a re-timing automatically."""
import numpy as np, os, subprocess, wave

import json
SR = 48000
CUES = json.load(open("work/cues.json")); SFXC = json.load(open("work/sfx.json"))
TOTAL = CUES["TOTAL"]; SHOT = {x["id"]: x for x in CUES["shots"]}
DUR = TOTAL / 30
N = int(round(DUR * SR))
rng = np.random.default_rng(11)
F = lambda f: f / 30
HAVE_VOICE = os.path.exists("voice.mp3")

def load_voice():
    if not HAVE_VOICE: return np.zeros(N, np.float32)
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
PLAN = [("hook", "play"), ("capres", "A"), ("pitung", "A2"), ("cium", "thin"), ("jk", "C"), ("lawan", "tense"), ("nomor", "B"), ("pilih", "A"),
        ("suara", "play"), ("ketat", "tense"), ("menang", "D"), ("senayan", "C"), ("lantik", "D"), ("kirab", "B"), ("ahok", "A2"), ("r_kayu", "A"),
        ("pertama", "C"), ("belum", "thin"), ("juta", "tense")]              # the bed changes character at the start of these shots
PLAN = [(i, k) for i, k in PLAN if i in SHOT]
MUSIC_END = F(SHOT["kirakira"]["a"])                                           # the bed stops on "Kira-kira"
SECT, KIND = [], {}
for j, (sid, kind) in enumerate(PLAN):
    a0 = 0.0 if j == 0 else F(SHOT[sid]["a"]); b0 = F(SHOT[PLAN[j + 1][0]]["a"]) if j + 1 < len(PLAN) else MUSIC_END
    SECT.append(("%s#%d" % (kind, j), a0, b0)); KIND["%s#%d" % (kind, j)] = kind
first = {}
k = 0
while k * beat < MUSIC_END:
    tb = k * beat
    name = next((n for n, a, b in SECT if a <= tb < b), SECT[-1][0])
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
# every celebration in the picture (an "applause" cue) gets a rising saron run; the big ones also a gong
BIG = [c for c in SFXC if c[0] == "applause"]
for j, c in enumerate(BIG):
    big = c[3] >= 2.3 if len(c) > 3 else False
    for i, m in enumerate([72, 74, 77, 79, 81, 84] if big else [72, 74, 77, 79]): place(music, saron(m, 0.9), F(c[1]) - 0.07 + i * 0.06, 0.22)
    if big: place(music, gong(98.0, 3.0), F(c[1]) - 0.07, 0.3)
for name, a0, b0 in SECT:                                                       # the flute answers at the start of each quiet section
    if KIND[name] == "thin":
        t0 = first.get(name, 0) * beat
        for m, bb, ln in [(76, 0.3, 1.5), (72, 2.0, 1.2), (74, 3.6, 2.0)]:
            if t0 + (bb + ln) * beat < b0: place(music, suling(m, ln * beat * 0.98), t0 + bb * beat, 0.12)
# cut the bed, a low drone under the question, and a rising, open ending
i0 = int((MUSIC_END - 0.06) * SR); music[i0:] *= np.linspace(1, 0, N - i0) ** 10
td = tt(DUR - MUSIC_END)
drone = (np.sin(2 * np.pi * 55 * td) + 0.5 * np.sin(2 * np.pi * 82.4 * td) + 0.25 * np.sin(2 * np.pi * 110.4 * td)) * np.minimum(1, td / 0.9) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.4 * td))
place(music, lp_fast(drone.astype(np.float32), 500), MUSIC_END, 0.16)
PADF = min(SHOT["kirakira"]["a"] + 15, TOTAL - 60)
place(music, pad([57, 64, 69], DUR - F(PADF), 0.9, 0.3), F(PADF), 0.10)
for m, f0 in [(69, TOTAL - 42), (72, TOTAL - 34), (76, TOTAL - 26)]: place(music, gender(m, 1.6), F(f0), 0.30)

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

def cheer(d=2.0):                             # a happy crowd: vowel-coloured noise that swells, a few whistles, clapping underneath
    n = int(d * SR); t = np.arange(n) / SR
    v = bp(noise(d)[:n], 500, 1300) * 0.9 + bp(noise(d)[:n], 1900, 3100) * 0.5
    sw = 0.6 + 0.4 * np.sin(2 * np.pi * (0.9 * t + 0.3 * np.sin(2 * np.pi * 0.37 * t)))
    out = v * sw
    for _ in range(max(1, int(d * 0.8))):
        dd = rng.uniform(0.25, 0.5); tw = tt(dd); f = rng.uniform(1700, 2500) * (1 + 0.35 * tw / dd)
        g = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tw / dd) ** 2 * 0.12
        i = int(rng.uniform(0, max(0.01, d - dd)) * SR); out[i:i + len(g)] += g[: n - i]
    ap = applause(d, 30)[:n]; out[: len(ap)] += ap * 0.8
    return (out * np.minimum(1, t / 0.25) * np.clip((d - t) / (d * 0.45), 0, 1) * 0.5).astype(np.float32)
def sea(d):                                   # slow waves on a beach
    t = tt(d); sw = 0.5 + 0.5 * np.sin(2 * np.pi * t / 4.3 - 1.2)
    return (lp_fast(noise(d), 700)[: len(t)] * (0.25 + 0.75 * sw ** 2) + bp(noise(d), 1500, 4000)[: len(t)] * 0.18 * sw ** 4).astype(np.float32)
def hoof(f0=620):                             # a hoof on asphalt
    t = tt(0.09); return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 70) + np.sin(2 * np.pi * f0 * 2.3 * t) * np.exp(-t * 95) * 0.5 + bp(noise(0.09), 700, 3200)[: len(t)] * np.exp(-t * 85) * 0.7).astype(np.float32)
def tick():
    t = tt(0.035); return (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) + hp_fast(noise(0.035), 3000)[: len(t)] * np.exp(-t * 200) * 0.4).astype(np.float32)
def wobble(d=0.7):                            # a worried, sinking note
    t = tt(d); f = 520 * (1 - 0.45 * t / d) * (1 + 0.05 * np.sin(2 * np.pi * 11 * t))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.6 * 0.5).astype(np.float32)

# --- ambience that belongs to a place (shot ids; skipped when a shot is not in this cut) ---
def span(ids):
    xs = [SHOT[i] for i in ids if i in SHOT]; return (min(x["a"] for x in xs), max(x["b"] for x in xs)) if xs else None
for ids, g in [(("hook", "tugas", "capres"), 0.05), (("jk", "lawan"), 0.04), (("senayan",), 0.05), (("ahok",), 0.04), (("r_gub", "r_pres", "pertama", "belum"), 0.045), (("kirakira",), 0.03)]:
    sp = span(ids)
    if sp: place(sfx, faded(birds(F(sp[1] + 1) - F(sp[0]), 0.9)), F(sp[0]), g)
for ids, g in [(("jari",), 0.05), (("prabowo", "nomor"), 0.03), (("pilih",), 0.03), (("suara", "ketat", "menang"), 0.03), (("lantik",), 0.04), (("ahok",), 0.025)]:
    sp = span(ids)
    if sp: place(sfx, faded(lp_fast(noise(F(sp[1] + 1) - F(sp[0])), 900), 0.6, 0.6), F(sp[0]), g)   # city / crowd murmur
# --- cue table: work/sfx.json, written from story.js ---
def saw_run(a, b, per, g):                                                   # one stroke per half period of the picture's saw
    j = 0
    while a + j * per / 2 < b: place(sfx, sawstroke(j % 2 == 0, per / 60 * 0.95), F(a + j * per / 2), g); j += 1
def steps(a, b, every, g):
    f = a
    while f < b: place(sfx, step(), F(f), g); f += every
C = lambda snd, f, g: place(sfx, snd, F(f), g)
unknown = set()
for c in SFXC:
    kind, f, g = c[0], c[1], c[2]; x = c[3] if len(c) > 3 else None
    if kind == "pop": C(pop(x or 420), f, g)
    elif kind == "blip": C(blip(x or 76), f, g)
    elif kind == "flip": C(flip(), f, g)
    elif kind == "thunk": C(thunk(x or 90, 0.3), f, g)
    elif kind == "whoosh": C(whoosh(0.45, x or 1500), f, g)
    elif kind == "sparkle": C(sparkle(0.6, x or 88), f, g)
    elif kind == "flash": C(whoosh(0.4, 2600), f - 3, 0.5 * g); C(ting(1568), f, 0.25 * g)
    elif kind == "stamp": C(thunk(110, 0.25), f, g); C(pop(300), f + 1, g * 0.9)
    elif kind == "ding": C(ding(x or 84), f, g)
    elif kind == "applause": C(applause(x or 2.0, 50), f, g)
    elif kind == "cheer": C(cheer(x or 2.0), f, g)
    elif kind == "shutter": C(shutter(), f, g)
    elif kind == "sting": C(sting(), f, g); C(thunk(70, 0.4), f, g * 1.05)
    elif kind == "flutter": C(flutter(), f, g)
    elif kind == "tick": C(tick(), f, g)
    elif kind == "gong": C(gong(98.0, 3.0), f, g)
    elif kind == "buzz": C(buzz(0.12), f, g); C(thunk(100, 0.22), f, g * 0.9)
    elif kind == "wobble": C(wobble(), f, g)
    elif kind == "steps": steps(f, x[0], x[1], g)
    elif kind == "saw": saw_run(f, x[0], x[1], g)
    elif kind == "hooves":                                                      # two horses trotting, a little out of step
        end, per = x; k2 = 0
        while f + k2 * per / 2 < end:
            tb = f + k2 * per / 2
            C(hoof(640 if k2 % 2 == 0 else 560), tb, g); C(hoof(600), tb + per * 0.14, g * 0.6); k2 += 1
    elif kind == "amb":
        what, end = x; d = F(end + 1) - F(f)
        if what == "sea": C(faded(sea(d), 0.6, 0.6), f, g * 0.16); C(faded(birds(d, 0.5)), f, g * 0.07)
        elif what == "birds": C(faded(birds(d, 0.9)), f, g * 0.1)
        else: C(faded(lp_fast(noise(d), 900), 0.6, 0.6), f, g * 0.09)
    else: unknown.add(kind)
if unknown: print("UNKNOWN SOUND KINDS", sorted(unknown))

voice = load_voice()
act = np.abs(voice) > 0.02
rv = float(np.sqrt(np.mean(voice[act] ** 2))) if HAVE_VOICE else 0.09; rm = float(np.sqrt(np.mean(music[: int(MUSIC_END * SR)] ** 2)))
gm = rv * 10 ** (-13.5 / 20) / rm                                             # bed 13.5 dB under the voice before ducking
gs = 0.42 * (float(np.abs(voice).max()) if HAVE_VOICE else 0.6) / float(np.percentile(np.abs(sfx[np.abs(sfx) > 1e-4]), 99.9)) * 0.84   # 0.84: each cue as loud as in Part 3 (this cue table is denser, so its peaks sit lower)
def mavg(x, k):                                                                # centred moving average
    c = np.concatenate(([0.0], np.cumsum(x, dtype=np.float64))); i = np.arange(len(x))
    return ((c[np.clip(i + k - k // 2, 0, len(x))] - c[np.clip(i - k // 2, 0, len(x))]) / k).astype(np.float32)
# duck the bed under the voice (envelope follower)
ve = mavg(np.abs(voice), int(0.05 * SR)); duck = 1 - 0.45 * np.clip(ve / (max(float(ve.max()), 1e-9) * 0.25), 0, 1)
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
