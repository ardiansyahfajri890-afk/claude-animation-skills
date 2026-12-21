#!/usr/bin/env python3
"""ElevenLabs word timings -> web/words_data.js + web/plan.js (shot slots cut on sentence starts) + audio/plan.json.
   python3 tools/gib_plan.py        (run from reels/gibran3d)"""
import json, math, re, subprocess

FPS = 30
src = json.load(open('audio/voice_words.json'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'audio/voice.mp3'], capture_output=True, text=True).stdout)
TOTAL = math.ceil((dur + 1.3) * FPS)   # +1.3 s tail for the end card

# words: drop spaces and [non-speech] tags; line = sentence index (captions never span sentences)
words, line = [], 0
for seg in src['segments']:
    for w in seg['words']:
        t = w['text'].strip()
        if not t or re.fullmatch(r'\[.*\]', t) or not re.search(r'\w', t): continue
        words.append({'w': t, 's': round(w['start_time'], 3), 'e': round(w['end_time'], 3), 'line': line})
        if re.search(r'[.?!]"?$', t): line += 1

# shots: (id, title, start word text, nth occurrence ≥ previous start, transition, beats as (word, cue, desc))
SHOTS = [
    ('N1', 'Pendiri perusahaan teknologi terbesar', 'Bayangkan,', 'whip', [('teknologi', 'pop', 'tech'), ('Indonesia,', 'ding', 'TERBESAR')]),
    ('N2', 'Justru hadapi kasus korupsi', 'justru', 'whip', [('korupsi', 'slam', 'KASUS'), ('Menteri', 'pop', 'MENTERI')]),
    ('N3', 'Lebih dulu lewat Gojek', 'Sebelum', 'whip', [('Nadim', 'pop', 'name'), ('Gojek.', 'ding', 'GOJEK')]),
    ('N4', 'Susah cari ojek, 2010', 'Berawal', 'whip', [('ojek,', 'boing', 'waiting'), ('2010,', 'slam', 'calendar'), ('mendirikan', 'pop', 'founders')]),
    ('N5', 'Pesan lewat telepon', 'Awalnya,', 'whip', [('telepon.', 'ding', 'phone')]),
    ('N6', '2015 aplikasi', 'Namun,', 'whip', [('2015,', 'slam', 'calendar'), ('aplikasi', 'ding', 'app')]),
    ('N7', 'Terus tumbuh', 'Perusahaan', 'whip', [('tumbuh.', 'rise', 'chart')]),
    ('N8', 'Layanan bertambah', 'Dari', 'whip', [('makanan,', 'pop', 'food'), ('barang,', 'pop', 'box'), ('sehari-hari.', 'pop', 'more')]),
    ('N9', 'Masuk pemerintahan', 'Kesuksesannya', 'whip', [('pemerintahan.', 'whoosh', 'walk')]),
    ('N10', 'Oktober 2019 Mendikbudristek', 'Pada', 'whip', [('Oktober', 'slam', 'calendar'), ('Widodo', 'pop', 'jkw'), ('Pendidikan,', 'ding', 'title')]),
    ('N11', 'Jutaan anak', 'Seorang@60', 'whip', [('jutaan', 'pop', 'kids')]),
    ('N12', 'Chromebook', 'Salah', 'whip', [('digitalisasi', 'pop', 'digital'), ('Chromebook', 'ding', 'laptops')]),
    ('N13', 'Menyeret ke kasus hukum', 'Namun,@73', 'cut', [('menyeret', 'boing', 'storm'), ('hukum.', 'slam', 'KASUS HUKUM')]),
    ('N14', 'Kejagung: tersangka', 'Pada@80', 'whip', [('September', 'slam', 'calendar'), ('tersangka', 'slam', 'TERSANGKA')]),
    ('N15', 'Dugaan korupsi 2019-2022', 'dalam@85', 'whip', [('Chromebook', 'pop', 'laptop'), ('2019', 'pop', '2019'), ('2022.', 'pop', '2022')]),
    ('N16', 'Kerugian negara', 'Jaksa', 'whip', [('penyalahgunaan', 'pop', 'scales'), ('kerugian', 'slam', 'KERUGIAN')]),
    ('N17', 'Nadiem membantah', 'Nadim@101', 'whip', [('membantah', 'slam', 'MEMBANTAH'), ('aliran', 'pop', 'no money')]),
    ('N18', 'Perhatian publik', 'Kasus@107.5', 'whip', [('perhatian', 'pop', 'flashes')]),
    ('N19', 'Duduk sebagai terdakwa', 'Bagaimana', 'whip', [('terdakwa', 'slam', 'TERDAKWA')]),
    ('N20', 'Vonis 10 tahun', 'Pada@120', 'cut', [('Juni', 'slam', 'calendar'), ('10', 'slam', '10 TAHUN')]),
    ('N21', 'Belum selesai', 'Namun,@127', 'whip', [('selesai.', 'pop', 'BELUM SELESAI')]),
    ('N22', 'Banding: 9 tahun', 'Pada@131', 'whip', [('September', 'slam', 'calendar'), ('9', 'slam', '9 TAHUN')]),
    ('N23', 'Kasasi ke MA', 'Nadim@137', 'whip', [('bersalah', 'pop', 'TIDAK BERSALAH'), ('kasasi', 'slam', 'KASASI')]),
    ('N24', 'Pendiri, menteri, perkara', 'Dari@142', 'whip', [('pendiri', 'pop', 'p1'), ('menteri', 'pop', 'p2'), ('perkara', 'slam', 'p3')]),
    ('N25', 'Jabatan besar, tanggung jawab besar', 'Perjalanan', 'cut', [('jabatan', 'pop', 'scale'), ('tanggung', 'slam', 'title')]),
]

def find(word, after):
    for i, w in enumerate(words):
        if w['s'] >= after - 1e-3 and w['w'].strip('"') == word: return i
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
    plan.append({'id': sid, 'part': 'N', 'title': title, 'a': a, 'b': b, 'start': round(a / FPS, 3), 'end': round((b + 1) / FPS, 3), 'tr': tr, 'beats': bl})
    print(f'{sid:4} f{a:5}-{b:5}  {a/FPS:6.2f}s  {title}')

open('web/words_data.js', 'w').write('export const WORDS=' + json.dumps(words, ensure_ascii=False) + ';\n')
open('web/plan.js', 'w').write('// generated by tools/gib_plan.py from audio/voice_words.json — do not edit\n'
    f'export const FPS = {FPS}, TOTAL = {TOTAL};\nexport const PLAN = ' + json.dumps(plan, indent=1, ensure_ascii=False) + ';\n'
    'export const PLAN_BY_ID = Object.fromEntries(PLAN.map((s, i) => [s.id, { ...s, index: i }]));\n')
json.dump({'total': TOTAL, 'fps': FPS, 'duration': dur, 'shots': plan}, open('audio/plan.json', 'w'), indent=1, ensure_ascii=False)
print('TOTAL', TOTAL, 'frames', len(words), 'words')
