"""ElevenLabs word-timing JSON -> work/words.json + work/phrases.json (the kit's timing.py formats) + script.txt.
usage: python3 -I el2timing.py <elevenlabs.json> <voice file> <project dir>"""
import json, subprocess, sys, os, re

src, voice, proj = sys.argv[1:4]
d = json.load(open(src, encoding='utf-8'))
words = []
for seg in d['segments']:
    for w in seg['words']:
        t = w['text']
        if not t.strip():
            continue
        words.append({'w': t.strip(), 's': round(float(w['start_time']), 3), 'e': round(float(w['end_time']), 3)})
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice], capture_output=True, text=True).stdout.strip())
# phrases: split after a word that ends in , . ? !
phrases, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r'[,.?!]$', w['w']):
        phrases.append({'text': ' '.join(x['w'] for x in cur), 's': cur[0]['s'], 'e': cur[-1]['e']}); cur = []
if cur:
    phrases.append({'text': ' '.join(x['w'] for x in cur), 's': cur[0]['s'], 'e': cur[-1]['e']})
os.makedirs(os.path.join(proj, 'work'), exist_ok=True)
json.dump(words, open(os.path.join(proj, 'work', 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump({'duration': dur, 'frames30': round(dur * 30), 'source': 'elevenlabs word timings', 'segments': len(d['segments']), 'phrases': phrases},
          open(os.path.join(proj, 'work', 'phrases.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(proj, 'script.txt'), 'w', encoding='utf-8').write(' '.join(s['text'].strip() for s in d['segments']) + '\n')
print('duration %.3f s  frames30 %d  words %d  phrases %d' % (dur, round(dur * 30), len(words), len(phrases)))
for p in phrases:
    print('%7.2f-%7.2f  f%4d-%4d  %s' % (p['s'], p['e'], round(p['s'] * 30), round(p['e'] * 30), p['text']))
print('--- words (frame: word)')
print('  '.join('%d:%s' % (round(w['s'] * 30), w['w']) for w in words))
