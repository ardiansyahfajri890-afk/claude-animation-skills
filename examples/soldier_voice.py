"""Kokoro narration for the soldier example, each phrase placed at the time story.js expects."""
import os, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
PHRASES = [  # (start s, end s, text) from the comment at the top of story.js
    (0.00, 2.61, "A Roman soldier stood guard at a bridge for thirty years,"),
    (2.95, 4.22, "refusing to leave his post."),
    (5.01, 7.03, "Even when the empire collapsed, he stayed."),
    (7.50, 8.91, "People called him crazy."),
    (9.29, 11.40, "But when workers finally removed his helmet,"),
    (11.79, 13.62, "they discovered a message carved inside:"),
    (14.22, 15.53, "The bridge is not safe."),
    (16.10, 16.54, "Beneath it,"),
    (16.74, 19.39, "the wooden supports had been slowly rotting for centuries."),
]
DUR = 592 / 30
k = Kokoro(f"{HERE}/models/kokoro-v1.0.onnx", f"{HERE}/models/voices-v1.0.bin")
SR = 24000
track = np.zeros(int(DUR * SR) + SR, np.float32)
for s, e, text in PHRASES:
    slot = e - s
    speed = 1.05
    for _ in range(6):  # speed up until the phrase fits its slot
        a, sr = k.create(text, voice="am_michael", speed=speed, lang="en-us")
        idx = np.where(np.abs(a) > 0.01)[0]
        a = a[max(0, idx[0] - int(0.01 * sr)): idx[-1] + int(0.04 * sr)]
        if len(a) / sr <= slot + 0.15 or speed > 1.6:
            break
        speed *= min(1.25, (len(a) / sr) / slot * 1.02)
    i = int(s * SR)
    track[i:i + len(a)] += a[: len(track) - i]
    print(f"{s:5.2f} slot {slot:.2f}s got {len(a)/sr:.2f}s speed {speed:.2f}  {text}")
track = track[: int(DUR * SR)]
sf.write(OUT, track / max(1e-6, np.abs(track).max()) * 0.9, SR)
