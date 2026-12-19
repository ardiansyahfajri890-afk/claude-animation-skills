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
    ('K1', 'Petarung lain pilih-pilih', 'Petarung', 'whip', [('pilih-pilih', 'boing', 'NO stamps')]),
    ('K2', 'KAJ: semua sa layani [laugh]', 'KAJ,', 'whip', [('KAJ,', 'slam', 'KAJ reveal'), ('layani', 'pop', 'SEMUA SA LAYANI')]),
    ('K3', 'Menunggu orang datang', 'Bayangkan,', 'whip', [('menunggu', 'pop', 'waiting')]),
    ('K4', 'Inilah Jekson Karmela / KAJ', 'Inilah', 'whip', [('Karmela', 'slam', 'name'), ('KAJ.', 'pop', 'KAJ tag')]),
    ('K5', 'Asal Papua, bukan sembarangan', 'Pria', 'whip', [('Papua', 'pop', 'PAPUA'), ('sembarangan.', 'slam', 'combo')]),
    ('K6', 'Emas Muay Thai PON', 'Dia', 'whip', [('emas', 'ding', 'gold medal'), ('PON.', 'confetti', 'confetti')]),
    ('K7', 'Ramai karena netizen', 'Tapi', 'whip', [('ramai', 'pop', 'notifications'), ('netizen', 'pop', 'NETIZEN')]),
    ('K8', 'Dijodoh-jodohkan', 'hobi', 'whip', [('menjodoh-jodohkannya', 'ding', 'MATCH!')]),
    ('K9', 'Komentar iseng [laugh]', 'Awalnya,', 'whip', [('komentar', 'pop', 'typing')]),
    ('K10', 'Menyerbu live', 'Netizen@44', 'whip', [('menyerbu', 'whoosh', 'comment flood')]),
    ('K11', 'Lagi latihan, diserbu', 'Ada@49', 'whip', [('diserbu.', 'slam', 'flood')]),
    ('K12', 'Lagi makan, diserbu', 'Lagi', 'whip', [('diserbu.', 'slam', 'flood')]),
    ('K13', 'Ulang tahun tetap kena', 'Bahkan@53', 'whip', [('kena.', 'slam', 'cake')]),
    ('K14', 'Lawan KAJ!', 'Komentarnya', 'whip', [('KAJ!', 'slam', 'LAWAN KAJ wall')]),
    ('K15', 'Who is KAJ?', 'Sampai-sampai', 'whip', [('Who', 'boing', '??'), ('fight', 'pop', 'confused')]),
    ('K16', 'Ikut menantang', 'Lama-lama,', 'whip', [('menantang.', 'slam', 'call out')]),
    ('K17', 'Bendera + Indonesia!', 'Bahkan@72', 'whip', [('bendera', 'pop', 'flag'), ('Indonesia!', 'confetti', 'INDONESIA!')]),
    ('K18', 'Menyerah [laugh]', 'Mungkin', 'whip', [('menyerah', 'boing', 'white flag')]),
    ('K19', 'KAJ tidak keberatan', 'Nah,', 'whip', [('keberatan', 'pop', 'list unrolls')]),
    ('K20', 'Siapa saja boleh datang', 'KAJ,@89', 'whip', [('datang.', 'pop', 'beckon')]),
    ('K21', 'Layanan pendaftaran', 'Kalau@94', 'whip', [('pendaftaran', 'ding', 'PENDAFTARAN sign')]),
    ('K22', 'Kantor pelayanan', 'Bayangkan,@100', 'whip', [('kantor', 'ding', 'queue numbers')]),
    ('K23', 'Tofan', 'Salah', 'whip', [('Tofan.', 'slam', 'Tovan steps up')]),
    ('K24', 'Sabuk 57 kg', 'Keduanya', 'whip', [('sabuk', 'ding', 'belt'), ('57', 'slam', '57 KG')]),
    ('K25', 'Bukan tanpa kekalahan', 'Tapi@113', 'whip', [('kekalahan.', 'boing', 'sad')]),
    ('K26', 'Dua kali kalah vs Aziz Calim', 'Dia@118', 'whip', [('dua', 'slam', '2x'), ('Kalim.', 'pop', 'AZIZ CALIM')]),
    ('K27', 'Tidak berhenti', 'Meski', 'whip', [('berhenti', 'slam', 'stands up')]),
    ('K28', 'Mari sudah', 'KAJ,@126', 'whip', [('kalah,', 'pop', 'talk'), ('mari', 'slam', 'MARI SUDAH')]),
    ('K29', 'Menang kalah urusan belakangan', 'Karena', 'whip', [('menang', 'pop', 'cards'), ('belakangan.', 'whoosh', 'tossed')]),
    ('K30', 'Selalu siap', 'Yang@137', 'whip', [('siap.', 'slam', 'fire stance')]),
    ('K31', 'Siapa berani? Si bengis dari timur', 'Nah,@142', 'cut', [('siapa', 'boing', '?'), ('bengis', 'slam', 'title')]),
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
    plan.append({'id': sid, 'part': 'K', 'title': title, 'a': a, 'b': b, 'start': round(a / FPS, 3), 'end': round((b + 1) / FPS, 3), 'tr': tr, 'beats': bl})
    print(f'{sid:4} f{a:5}-{b:5}  {a/FPS:6.2f}s  {title}')

open('web/words_data.js', 'w').write('export const WORDS=' + json.dumps(words, ensure_ascii=False) + ';\n')
open('web/plan.js', 'w').write('// generated by tools/gib_plan.py from audio/voice_words.json — do not edit\n'
    f'export const FPS = {FPS}, TOTAL = {TOTAL};\nexport const PLAN = ' + json.dumps(plan, indent=1, ensure_ascii=False) + ';\n'
    'export const PLAN_BY_ID = Object.fromEntries(PLAN.map((s, i) => [s.id, { ...s, index: i }]));\n')
json.dump({'total': TOTAL, 'fps': FPS, 'duration': dur, 'shots': plan}, open('audio/plan.json', 'w'), indent=1, ensure_ascii=False)
print('TOTAL', TOTAL, 'frames', len(words), 'words')
