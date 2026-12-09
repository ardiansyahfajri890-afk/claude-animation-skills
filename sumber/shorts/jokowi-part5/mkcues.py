#!/usr/bin/env python3
"""Shot boundaries + word frames from work/words.json -> work/cues.json (read by asm5.py and audio.py).
Each shot starts on the first word of its text span; a shot whose opening words are not in the recording is left out."""
import json, re
LEAD = 5                                   # frames a cut leads the first word of its shot
SHOTS = [  # id, light, opening words
    ('hook', 'pagi', 'Kalian tahu'), ('tugas', 'pagi', 'Pak Jokowi dapat tugas'),
    ('capres', 'siang', 'Tanggal empat belas'), ('pitung', 'pagi', 'Kabar itu'), ('cium', 'pagi', 'Di sana'),
    ('jk', 'siang', 'Pasangannya adalah'), ('lawan', 'siang', 'Lawannya cuma'), ('prabowo', 'stage', 'Pak Prabowo'),
    ('nomor', 'stage', 'Pak Jokowi dan Pak JK dapat'), ('jari', 'siang', 'Makanya'),
    ('pilih', 'pagi', 'Tanggal sembilan'), ('suara', 'stage', 'Lebih dari seratus'),
    ('ketat', 'stage', 'Hasilnya ketat'), ('menang', 'stage', 'Pak Jokowi dan Pak JK menang'),
    ('senayan', 'pagi', 'Tanggal dua puluh'), ('lantik', 'stage', 'Pak Jokowi resmi'),
    ('kirab', 'siang', 'Sesudah itu'), ('warga', 'siang', 'Ribuan warga'), ('ahok', 'siang', 'Kursi gubernur'),
    ('r_kayu', 'shop', 'Dari tukang'), ('r_wali', 'stage', 'jadi wali'), ('r_gub', 'siang', 'jadi gubernur'), ('r_pres', 'pagi', 'sekarang jadi'),
    ('pertama', 'pagi', 'Banyak yang'), ('belum', 'sore', 'Tapi ceritanya'), ('juta', 'stage', 'Memimpin lebih'), ('kirakira', 'senja', 'Kira-kira'),
]
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
W = json.load(open('work/words.json', encoding='utf-8')); P = json.load(open('work/phrases.json', encoding='utf-8'))
TOTAL = int(P['frames30']); toks = [norm(w['w']) for w in W]
starts, pos = [], 0
for sid, light, opening in SHOTS:
    key = [norm(x) for x in opening.split()]
    i = next((k for k in range(pos, len(toks) - len(key) + 1) if toks[k:k + len(key)] == key), None)
    if i is None: print('not in the recording, left out:', sid); continue
    starts.append((sid, light, i)); pos = i + 1
if starts[0][2] != 0: raise SystemExit('the recording starts with words no shot covers: ' + ' '.join(toks[:starts[0][2]]))
shots, words = [], {}
for n, (sid, light, i) in enumerate(starts):
    j = starts[n + 1][2] if n + 1 < len(starts) else len(W)
    a = 0 if n == 0 else max(round(W[i - 1]['e'] * 30) + 1, round(W[i]['s'] * 30) - LEAD)
    shots.append({'id': sid, 'a': a, 'light': light})
    words[sid] = [[toks[k], round(W[k]['s'] * 30), round(W[k]['e'] * 30)] for k in range(i, j)]
for n, s in enumerate(shots): s['b'] = (shots[n + 1]['a'] - 1) if n + 1 < len(shots) else TOTAL - 1
json.dump({'TOTAL': TOTAL, 'shots': shots, 'words': words, 'source': P.get('source', '')}, open('work/cues.json', 'w'), ensure_ascii=False)
print('TOTAL', TOTAL, '| shots', len(shots), '| source:', P.get('source', ''))
for s in shots: print('%-9s %4d-%4d (%3d f)  %s' % (s['id'], s['a'], s['b'], s['b'] - s['a'] + 1, ' '.join(w[0] for w in words[s['id']])))
