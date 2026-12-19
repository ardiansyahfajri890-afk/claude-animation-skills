#!/usr/bin/env python3
"""ElevenLabs word timings -> web/words_data.js + web/plan.js (shot slots cut on sentence starts) + audio/plan.json.
   python3 tools/gib_plan.py        (run from reels/gibran3d)"""
import json, math, re, subprocess

FPS = 30
src = json.load(open('audio/voice_words.json'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'audio/voice.mp3'], capture_output=True, text=True).stdout)
TOTAL = math.ceil(dur * FPS)

# words: drop spaces and [non-speech] tags; line = sentence index (captions never span sentences)
words, line = [], 0
for seg in src['segments']:
    for w in seg['words']:
        t = w['text'].strip()
        if not t or re.fullmatch(r'\[.*\]', t): continue
        words.append({'w': t, 's': round(w['start_time'], 3), 'e': round(w['end_time'], 3), 'line': line})
        if re.search(r'[.?!]$', t): line += 1

# shots: (id, title, start word text, nth occurrence ≥ previous start, transition, beats as (word, cue, desc))
SHOTS = [
    ('G1', 'Hook: kalian tahu enggak', 'Kalian', 'whip', [('Kalian', 'pop', 'punk Gibran pops in'), ('enggak?', 'boing', '? burst')]),
    ('G2', 'Anak muda mirip anak punk', 'Dulu', 'whip', [('Dulu', 'whoosh', 'DULU tag'), ('punk.', 'slam', 'PUNK sticker')]),
    ('G3', 'Rambut mohawk', 'Rambutnya', 'whip', [('mohawk.', 'boing', 'mohawk springs up')]),
    ('G4', 'Kursi Wakil Presiden', 'Tapi', 'whip', [('sangka,', 'rise', 'big chair rises'), ('duduk', 'pop', 'he hops onto the chair'), ('Presiden', 'ding', 'WAKIL PRESIDEN plaque')]),
    ('G5', 'Gibran Rakabuming Raka', 'Orang', 'whip', [('Gibran', 'slam', 'reveal + name tag'), ('Raka.', 'confetti', 'confetti')]),
    ('G6', 'Lahir di Solo 1 Okt 1987', 'Gibran@16', 'whip', [('Solo', 'pop', 'SOLO tag'), ('Oktober', 'slam', 'calendar slams')]),
    ('G7', 'Anak pertama Joko Widodo', 'Dia', 'whip', [('pertama', 'pop', 'ANAK PERTAMA'), ('Widodo.', 'ding', 'Jokowi waves')]),
    ('G8', 'Penampilan nyentrik', 'Saat', 'whip', [('mencuri', 'boing', 'heads turn'), ('nyentrik.', 'pop', '!! bursts')]),
    ('G9', 'Perjalanan hidup menarik', 'Namun,', 'whip', [('perjalanan', 'whoosh', 'walks the road')]),
    ('G10', 'Pendidikan di luar negeri', 'Setelah', 'whip', [('pendidikan', 'ding', 'diploma'), ('negeri,', 'pop', 'LUAR NEGERI tag')]),
    ('G11', 'Pulang, merintis kuliner', 'dia', 'whip', [('kembali', 'whoosh', 'plane flies home'), ('kuliner.', 'pop', 'food icons pop')]),
    ('G12', 'Catering Chili Pari 2010', 'Pada', 'whip', [('2010,', 'slam', '2010 sticker'), ('Chili', 'ding', 'CHILI PARI sign')]),
    ('G13', 'Martabak Markobar', 'Tak', 'whip', [('martabak', 'pop', 'martabak stack'), ('Markobar.', 'ding', 'MARKOBAR sign')]),
    ('G14', 'Terjun ke politik 2020', 'Namun,', 'whip', [('2020,', 'slam', '2020 sticker'), ('terjun', 'whoosh', 'jump'), ('politik.', 'splash', 'lands: POLITIK')]),
    ('G15', 'Pilkada Solo + Teguh', 'Gibran', 'whip', [('Pilkada', 'pop', 'PILKADA SOLO'), ('Teguh', 'pop', 'Teguh joins')]),
    ('G16', 'Menang pilkada', 'Keduanya', 'whip', [('memenangkan', 'confetti', 'win confetti')]),
    ('G17', 'Wali Kota Solo Feb 2021', 'Februari', 'whip', [('Februari', 'slam', 'FEB 2021'), ('Wali', 'ding', 'WALI KOTA SOLO')]),
    ('G18', 'Belum berhenti', 'Tapi', 'whip', [('belum', 'boing', 'sign falls'), ('situ.', 'whoosh', 'keeps walking')]),
    ('G19', 'Pilpres 2024 + Prabowo', 'Pada', 'whip', [('2024,', 'slam', '2024'), ('Prabowo', 'pop', 'Prabowo joins')]),
    ('G20', 'Menang pilpres', 'Pasangan', 'whip', [('memenangkan', 'confetti', 'confetti')]),
    ('G21', 'Dilantik 20 Okt 2024', 'Hingga', 'whip', [('Oktober', 'slam', 'calendar'), ('dilantik', 'ding', 'sash'), ('Wakil', 'pop', 'WAKIL PRESIDEN RI')]),
    ('G22', 'Kembali jadi sorotan', 'Namun,', 'whip', [('sorotan.', 'slam', 'spotlights + flashes')]),
    ('G23', 'Pernyataan di debat', 'Bahkan,', 'whip', [('debat', 'pop', 'DEBAT PILPRES'), ('diingat', 'ding', 'crowd remembers')]),
    ('G24', 'Apa pernyataannya?', 'Lalu,', 'cut', [('tersebut?', 'slam', 'big ? stamp')]),
]

def find(word, after):
    for i, w in enumerate(words):
        if w['s'] >= after - 1e-3 and w['w'] == word: return i
    raise SystemExit(f'word not found: {word} after {after}')

starts, cursor = [], 0.0
for sid, title, w0, tr, beats in SHOTS:
    ww, _, mn = w0.partition('@'); i = find(ww, max(cursor, float(mn or 0))); starts.append(words[i]['s']); cursor = words[i]['s'] + 0.01
plan = []
for k, (sid, title, w0, tr, beats) in enumerate(SHOTS):
    a = 0 if k == 0 else round((starts[k] - 0.12) * FPS)
    b = TOTAL - 1 if k == len(SHOTS) - 1 else round((starts[k + 1] - 0.12) * FPS) - 1
    bl, cur = [], starts[k] - 0.01
    w0 = w0.split('@')[0]
    for bw, cue, desc in beats:
        i = find(bw, cur); bl.append({'t': words[i]['s'], 'cue': cue, 'desc': desc}); cur = words[i]['s']
    plan.append({'id': sid, 'part': 'G', 'title': title, 'a': a, 'b': b, 'start': round(a / FPS, 3), 'end': round((b + 1) / FPS, 3), 'tr': tr, 'beats': bl})
    print(f'{sid:4} f{a:5}-{b:5}  {a/FPS:6.2f}s  {title}')

open('web/words_data.js', 'w').write('export const WORDS=' + json.dumps(words, ensure_ascii=False) + ';\n')
open('web/plan.js', 'w').write('// generated by tools/gib_plan.py from audio/voice_words.json — do not edit\n'
    f'export const FPS = {FPS}, TOTAL = {TOTAL};\nexport const PLAN = ' + json.dumps(plan, indent=1, ensure_ascii=False) + ';\n'
    'export const PLAN_BY_ID = Object.fromEntries(PLAN.map((s, i) => [s.id, { ...s, index: i }]));\n')
json.dump({'total': TOTAL, 'fps': FPS, 'duration': dur, 'shots': plan}, open('audio/plan.json', 'w'), indent=1, ensure_ascii=False)
print('TOTAL', TOTAL, 'frames', len(words), 'words')
