import json
cues = open('work/cues.json', encoding='utf-8').read()
src = ''.join(open(f, encoding='utf-8').read() + '\n' for f in ['head5.js', 'mid.js', 'cards3.js', 'cards4.js', 'cards5.js', 'body5.js', 'tail5.js'])
assert '/*CUES*/null' in src
open('web/story.js', 'w', encoding='utf-8').write(src.replace('/*CUES*/null', cues))
print('story.js assembled, TOTAL', json.loads(cues)['TOTAL'])
