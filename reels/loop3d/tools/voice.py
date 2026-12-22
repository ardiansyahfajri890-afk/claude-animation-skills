"""Narration: script.json -> audio/vo.wav + web/timing.js (word times straight from the voice model).
usage: python tools/voice.py <piper voice .onnx, patched with piper_tts.patch_voice_with_alignment>"""
import json, sys, pathlib, warnings
import numpy as np, soundfile as sf
warnings.filterwarnings("ignore")
from piper_tts import PiperVoice, SynthesisConfig
ROOT = pathlib.Path(__file__).resolve().parent.parent
S = json.loads((ROOT / "script.json").read_text())
voice = PiperVoice.load(sys.argv[1]); SR = voice.config.sample_rate; HOP = 256
cfg = SynthesisConfig(length_scale=S.get("length", 0.9), noise_scale=0.6, noise_w_scale=0.6)
out, words, lines, t = [np.zeros(int(S["lead"] * SR))], [], [], S["lead"]
rng = np.random.default_rng(1)
for ln in S["lines"]:
    toks = [w.split("|") for w in ln["text"].split()]            # shown|spoken
    show = [w[0].replace("_", " ") for w in toks]; say = [(w[-1]).replace("_", "") for w in toks]
    chunks = list(voice.synthesize(" ".join(say), syn_config=cfg, include_alignments=True))
    t0 = t; wi = 0
    for c in chunks:
        a = c.audio_float_array; al = c.phoneme_alignments
        assert al, "voice has no alignments: patch it first"
        pos = 0; start = None
        for p in al:
            sep = p.phoneme in (" ", "^", "$", "_") 
            if not sep and start is None and p.phoneme not in ",.!?;:": start = pos
            pos += p.num_samples
            if (p.phoneme in " $") and start is not None:
                words.append([round(t + start / SR, 3), round(t + pos / SR, 3), show[wi], ln["id"]]); wi += 1; start = None
        if start is not None: words.append([round(t + start / SR, 3), round(t + pos / SR, 3), show[wi], ln["id"]]); wi += 1
        out.append(a); t += len(a) / SR
        assert abs(pos - len(a)) < 0.1 * SR, (pos, len(a))
    assert wi == len(show), (wi, show)
    g = ln.get("gap", 0.15); out.append(np.zeros(int(g * SR))); lines.append({"id": ln["id"], "t0": round(t0, 3), "t1": round(t, 3)}); t += g
a = np.concatenate(out + [np.zeros(int(S["tail"] * SR))]); sf.write(ROOT / "audio/vo.wav", a / np.abs(a).max() * 0.9, SR)
dur = len(a) / SR
(ROOT / "web/timing.js").write_text("export const DUR=%.3f;\nexport const LINES=%s;\nexport const WORDS=%s;\n" % (dur, json.dumps(lines), json.dumps(words, ensure_ascii=False)))
print("dur", dur); [print(l) for l in lines]; print(" ".join(f"{w[2]}@{w[0]:.2f}" for w in words))
