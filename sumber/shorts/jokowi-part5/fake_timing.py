#!/usr/bin/env python3
"""Provisional narration timing from the script alone (used until the real recording arrives).
Writes work/words.json + work/phrases.json in the same format as timing.py. usage: python3 fake_timing.py script_rec.txt"""
import json, re, sys
RATE = 5.8            # syllables per second (measured on Part 4)
NUM = {'2014': 7, '2012': 6}
def syl(w):
    k = re.sub(r'[^a-z0-9]', '', w.lower())
    if k in NUM: return NUM[k]
    return max(1, len(re.findall(r'[aeiou]+', k)))
text = open(sys.argv[1], encoding='utf-8').read()
words, phrases, t = [], [], 0.0
for para in [p for p in text.split('\n') if p.strip()]:
    toks = para.split(); cur = []
    for i, w in enumerate(toks):
        d = syl(w) / RATE; words.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3)}); cur.append(words[-1]); t += d
        if re.search(r'[,.;:!?]$', w):
            phrases.append({'text': ' '.join(x['w'] for x in cur), 's': cur[0]['s'], 'e': cur[-1]['e']}); cur = []
            t += 0.22 if w.endswith(',') else 0.56
    t += 0.06
D = round(t - 0.3, 3)
json.dump(words, open('work/words.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'duration': D, 'frames30': round(D * 30), 'source': 'PROVISIONAL (script only)', 'phrases': phrases}, open('work/phrases.json', 'w'), ensure_ascii=False, indent=1)
print('provisional duration %.2f s, %d frames, %d words, %d phrases' % (D, round(D * 30), len(words), len(phrases)))
