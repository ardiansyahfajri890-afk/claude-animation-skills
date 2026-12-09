"""Transcribe a voiceover with faster-whisper, word timestamps -> JSON. The audio is decoded with ffmpeg (not PyAV).
usage: python3 asr_np.py voice.mp3 out.json [model] [lang]"""
import json, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
path, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "small"
lang = sys.argv[4] if len(sys.argv) > 4 else "id"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
audio = np.frombuffer(raw, np.float32)
m = WhisperModel(model, device="cpu", compute_type="int8")
segs, info = m.transcribe(audio, language=lang, word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=True)
words = []; text = []
for s in segs:
    text.append(s.text.strip())
    for w in s.words: words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
json.dump({"duration": len(audio) / 16000, "text": " ".join(text), "words": words}, open(out, "w"), ensure_ascii=False, indent=1)
print(" ".join(text))
