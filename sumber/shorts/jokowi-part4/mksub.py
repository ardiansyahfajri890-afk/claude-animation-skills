import json
d=json.load(open('work/phrases.json')); P=d['phrases']
def chunks(t):
    out=[]; cur=''
    for w in t.split():
        if cur and len(cur)+1+len(w)>17: out.append(cur); cur=w
        else: cur=(cur+' '+w).strip()
    if cur: out.append(cur)
    if len(out)>1 and ' ' not in out[-1] and len(out[-2])+1+len(out[-1])<=20:
        last=out.pop(); out[-1]+=' '+last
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
ev=[]
for i,p in enumerate(P):
    cs=chunks(p['text']); tot=sum(len(c) for c in cs); t=p['s']
    nxt=P[i+1]['s'] if i+1<len(P) else d['duration']
    for j,c in enumerate(cs):
        e=t+(p['e']-p['s'])*len(c)/tot
        end=e if j<len(cs)-1 else min(e+0.35,nxt)
        ev.append('Dialogue: 0,%s,%s,S,,0,0,0,,{\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}%s'%(ts(t),ts(end),c.upper())); t=e
open('work/sub_caps.ass','w').write(head+'\n'.join(ev)+'\n'); print(len(ev)); print('\n'.join(ev[:4]))
