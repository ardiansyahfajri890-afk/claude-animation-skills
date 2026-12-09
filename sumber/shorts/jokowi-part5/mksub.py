import json, re
d=json.load(open('work/phrases.json')); P=d['phrases']; W=json.load(open('work/words.json'))
def chunks(ws):                                   # ws: the words of one phrase -> short caption chunks (lists of words)
    out=[]; cur=[]
    for w in ws:
        t=' '.join(x['w'] for x in cur)
        if cur and len(t)+1+len(w['w'])>17: out.append(cur); cur=[w]
        else: cur.append(w)
    if cur: out.append(cur)
    if len(out)>1 and len(out[-1])==1 and len(' '.join(x['w'] for x in out[-2]))+1+len(out[-1][0]['w'])<=20:
        last=out.pop(); out[-1]+=last
    return out
def ts(t): h=int(t//3600); m=int(t%3600//60); s=t%60; return '%d:%02d:%05.2f'%(h,m,s)
head='''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,Inter,92,&H00FFFFFF,&H00FFFFFF,&H00261724,&H80000000,-1,0,0,0,100,100,0,0,1,10,3,2,60,60,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
ev=[]; groups=[]; cur=[]
for w in W:                                       # phrases end at punctuation, as in phrases.json
    cur.append(w)
    if re.search(r'[,.;:!?]$', w['w']): groups.append(cur); cur=[]
if cur: groups.append(cur)
for i,g in enumerate(groups):                     # every chunk starts on its own first word (real word times), so long words such as a year do not pull the next chunk early
    cs=chunks(g); nxt=groups[i+1][0]['s'] if i+1<len(groups) else d['duration']
    for j,c in enumerate(cs):
        t=c[0]['s']; end=cs[j+1][0]['s'] if j<len(cs)-1 else min(c[-1]['e']+0.35,nxt)
        ev.append('Dialogue: 0,%s,%s,S,,0,0,0,,{\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}%s'%(ts(t),ts(max(end,t+0.2)),' '.join(x['w'] for x in c).upper()))
open('work/sub_caps.ass','w').write(head+'\n'.join(ev)+'\n'); print(len(ev)); print('\n'.join(ev[:4]))
