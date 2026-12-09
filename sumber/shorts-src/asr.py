"""Transcribe a voiceover with faster-whisper (multilingual), word timestamps -> JSON.
usage: python asr.py voice.mp3 out.json [model] [lang]"""
import json, sys
from faster_whisper import WhisperModel
path, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "small"
lang = sys.argv[4] if len(sys.argv) > 4 else "id"
m = WhisperModel(model, device="cpu", compute_type="int8")
segs, info = m.transcribe(path, language=lang, word_timestamps=True, beam_size=5, vad_filter=False,
                          condition_on_previous_text=True)
words = []; text = []
for s in segs:
    text.append(s.text.strip())
    for w in s.words: words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)})
json.dump({"duration": info.duration, "text": " ".join(text), "words": words}, open(out, "w"), ensure_ascii=False, indent=1)
print(" ".join(text))
