#!/usr/bin/env python3
"""Real narration timing: put the Whisper word times (work/asr5.json, from asr_np.py) onto the script's own words.
Writes work/words.json + work/phrases.json in the format of timing.py. usage: python3 asr2timing.py voice.mp3 script_rec.txt work/asr5.json
Script words that Whisper wrote differently (numbers as digits, a split or misheard word) share the time span of the
words they stand for, by syllable count. Phrase starts and ends snap to the nearest pause found in the audio."""
import json, re, sys, subprocess, difflib
voice, script, asr = sys.argv[1], sys.argv[2], sys.argv[3]
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
NUM = {'2014': 7, '2012': 6}
def syl(w):
    k = norm(w)
    if k in NUM: return NUM[k]
    return max(1, len(re.findall(r'[aeiou]+', k)))
A = [w for w in json.load(open(asr, encoding='utf-8'))['words'] if norm(w['w'])]
S = open(script, encoding='utf-8').read().split()
a = [norm(w['w']) for w in A]; s = [norm(w) for w in S]
out = [None] * len(S); notes = []; digits = []
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, s, a, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): out[i1 + k] = [A[j1 + k]['s'], A[j1 + k]['e']]
    elif tag in ('replace', 'delete'):
        if j2 > j1: t0, t1 = A[j1]['s'], A[j2 - 1]['e']
        else: t0 = A[j1 - 1]['e'] if j1 else 0.0; t1 = A[j1]['s'] if j1 < len(A) else t0 + 0.3 * (i2 - i1)
        tot = sum(syl(S[k]) for k in range(i1, i2)); t = t0
        for k in range(i1, i2): d = (t1 - t0) * syl(S[k]) / tot; out[k] = [t, t + d]; t += d
        notes.append('%s -> %s  (%.2f-%.2f)' % (' '.join(S[i1:i2]), ' '.join(w['w'] for w in A[j1:j2]) or '(nothing)', t0, t1))
        if any(re.search(r'\d', w['w']) for w in A[j1:j2]): digits.append((i1, i2))
    else: notes.append('extra in the recording: ' + ' '.join(w['w'] for w in A[j1:j2]))
# Whisper squeezes a number written in digits and lets the next word take the rest of its time: share both by syllables
for i1, i2 in digits:
    if i2 < len(S) and not re.search(r'[,.;:!?]$', S[i2 - 1]):
        t0, t1 = out[i1][0], out[i2][1]; tot = sum(syl(S[k]) for k in range(i1, i2 + 1)); t = t0
        for k in range(i1, i2 + 1): d = (t1 - t0) * syl(S[k]) / tot; out[k] = [t, t + d]; t += d
        notes.append('  re-shared by syllables: %s  (%.2f-%.2f)' % (' '.join(S[i1:i2 + 1]), t0, t1))
# pauses in the audio
err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', voice, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
D = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice], capture_output=True, text=True).stdout)
snaps = 0
raw = [list(x) for x in out]                                  # Whisper's own spans, before snapping
for k, w in enumerate(S):
    first = k == 0 or re.search(r'[,.;:!?]$', S[k - 1]); last = re.search(r'[,.;:!?]$', w)
    if first:                                                 # the phrase starts where the pause before it ends
        lo = raw[k - 1][1] - 0.08 if k else -1.0
        c = [x for x in se if lo <= x < raw[k][1] - 0.05]
        if c: out[k][0] = c[-1]; snaps += 1
    if last:                                                  # the phrase ends where the pause after it starts (Whisper cuts spoken years short)
        hi = raw[k + 1][0] + 0.08 if k + 1 < len(S) else D + 1
        c = [x for x in ss if raw[k][0] + 0.05 < x <= hi]
        if c: out[k][1] = c[0]; snaps += 1
for k in range(1, len(S)):                                    # keep the words in order and non-overlapping
    if out[k][0] < out[k - 1][1]: m = (out[k][0] + out[k - 1][1]) / 2; out[k - 1][1] = max(out[k - 1][0] + 0.03, min(m, out[k - 1][1])); out[k][0] = out[k - 1][1]
    if out[k][1] < out[k][0] + 0.03: out[k][1] = out[k][0] + 0.03
words = [{'w': w, 's': round(out[k][0], 3), 'e': round(out[k][1], 3)} for k, w in enumerate(S)]
phrases, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r'[,.;:!?]$', w['w']): phrases.append({'text': ' '.join(x['w'] for x in cur), 's': cur[0]['s'], 'e': cur[-1]['e']}); cur = []
if cur: phrases.append({'text': ' '.join(x['w'] for x in cur), 's': cur[0]['s'], 'e': cur[-1]['e']})
json.dump(words, open('work/words.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'duration': round(D, 3), 'frames30': round(D * 30), 'source': 'voice.mp3 (Whisper word times on the script words)', 'phrases': phrases}, open('work/phrases.json', 'w'), ensure_ascii=False, indent=1)
print('duration %.3f s, %d frames, %d words, %d phrases, %d snapped to pauses' % (D, round(D * 30), len(words), len(phrases), snaps))
print('\n'.join('  ' + n for n in notes))
for p in phrases: print('%6.2f %6.2f  %s' % (p['s'], p['e'], p['text']))
