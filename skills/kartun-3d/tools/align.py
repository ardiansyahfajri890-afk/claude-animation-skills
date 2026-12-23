#!/usr/bin/env python3
"""Word timings for a voiceover -> web/timing.js, audio/vo.wav. The recording itself is never changed.

    align.py <voiceover> <script.txt | script.json | words.json> [--tail 0.8] [--lang id|en]

script.txt   one spoken sentence per line (one long paragraph is split into sentences). Lines become l1, l2, ...
             write shown|spoken when a word is pronounced unlike it is spelled (roller_coaster|rolerkoster; _ = space)
script.json  a list of sentences, or {"lines":[{"id":"hook","text":"..."}]}
words.json   ready-made timings: a list of {w|word|text, s|start, e|end, line?} or an ElevenLabs alignment
             ({"characters":[...],"character_start_times_seconds":[...],"character_end_times_seconds":[...]}); used as they are

How it works: the script is spoken by a synthetic voice whose word times are known exactly, and that is stretched
onto the recording (MFCC + dynamic time warping). No speech recognition, so names and slang are fine, but the script
must be what is actually said. Always run transcribe.py --check afterwards: that is what catches a script that differs."""
import argparse,json,os,pathlib,re,subprocess,sys,warnings
import numpy as np
warnings.filterwarnings("ignore")
HOME=pathlib.Path(os.environ.get("KARTUN_HOME",pathlib.Path.home()/".cache/kartun-3d"));SR=16000;HOP=240
def load(p,sr=SR):return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",str(p),"-f","f32le","-ac","1","-ar",str(sr),"-"],capture_output=True,check=True).stdout,np.float32).copy()
def sentences(t):return[s.strip()for s in re.findall(r"[^.!?…]+[.!?…]*[\"”']*",t)if re.search(r"\w",s)]
def read(p):
    p=pathlib.Path(p)
    if p.suffix!=".json":
        ls=[l.strip()for l in p.read_text(encoding="utf-8-sig").splitlines()if l.strip()and not l.startswith("#")]
        if len(ls)==1:ls=sentences(ls[0])
        return[(f"l{i+1}",l)for i,l in enumerate(ls)],None
    d=json.loads(p.read_text(encoding="utf-8-sig"))
    if isinstance(d,dict):
        for k in("alignment","words"):
            if k in d:d=d[k];break
    if isinstance(d,dict)and"characters"in d:
        ws=[];cur=None
        for c,s,e in zip(d["characters"],d["character_start_times_seconds"],d["character_end_times_seconds"]):
            if c.isspace():cur=None;continue
            if cur is None:cur={"w":"","s":s,"e":e};ws.append(cur)
            cur["w"]+=c;cur["e"]=e
        d=ws
    if isinstance(d,dict)and"lines"in d:d=d["lines"]
    if not isinstance(d,list)or not d:sys.exit(f"{p}: not a script or word list I know, see align.py --help")
    if isinstance(d[0],str):return[(f"l{i+1}",x)for i,x in enumerate(d)],None
    if"text"in d[0]and not any(k in d[0]for k in("s","start","start_time")):return[(x.get("id")or f"l{i+1}",x["text"])for i,x in enumerate(d)],None
    get=lambda x,*k:next((x[q]for q in k if q in x),None);out=[];n=1;prev=None
    for x in d:
        w=str(get(x,"w","word","text")).strip();s,e=get(x,"s","start","start_time"),get(x,"e","end","end_time")
        if not w or s is None or e is None:continue
        ln=x.get("line")
        if out and((ln is not None and ln!=prev)or(ln is None and re.search(r"[.!?…]$",out[-1][2]))):n+=1
        prev=ln;out.append([round(float(s),3),round(float(e),3),w,ln if isinstance(ln,str)else f"l{n}"])
    return None,out
def mel(warp=1.):
    n=512;f=np.arange(n//2+1)*SR/n*warp;m=lambda h:2595*np.log10(1+h/700);c=700*(10**(np.linspace(m(90),m(6800),30)/2595)-1);return np.maximum(0,np.minimum((f[None]-c[:-2,None])/(c[1:-1]-c[:-2])[:,None],(c[2:,None]-f[None])/(c[2:]-c[1:-1])[:,None]))
def feat(x,warp=1.):
    x=np.append(x[0],x[1:]-.97*x[:-1]);n=1+max(0,(len(x)-400)//HOP);i=np.arange(400)[None]+HOP*np.arange(n)[:,None];P=np.abs(np.fft.rfft(x[i]*np.hamming(400),512))**2;E=np.log(P@mel(warp).T+1e-7*P.mean()*512)
    k=np.arange(28);C=E@np.cos(np.pi*np.arange(14)[:,None]*(k+.5)/28).T/14;C=(C-C.mean(0))/(C.std(0)+1e-6);D=np.gradient(C,axis=0);D=D/(D.std(0)+1e-6);return np.concatenate([C*1.,D*.6],1).astype(np.float32)
def dtw(A,B,pen=.35):
    """path that lays reference frames A on recording frames B"""
    n,m=len(A),len(B);C=np.sqrt(np.maximum(0,(A**2).sum(1)[:,None]+(B**2).sum(1)[None]-2*A@B.T))/np.sqrt(A.shape[1]);INF=1e9;back=np.zeros((n,m),np.uint8);p1=np.full(n+1,INF);p2=np.full(n+1,INF)
    for d in range(n+m-1): # index i+1; p1 = previous diagonal, p2 = the one before
        lo,hi=max(0,d-m+1),min(n-1,d);i=np.arange(lo,hi+1);c=C[i,d-i];cur=np.full(n+1,INF)
        if d==0:cur[1]=c[0]
        else:
            o=np.stack([p2[i]+c*1.35,p1[i]+c+pen*.5,p1[i+1]+c+pen*.5]);k=o.argmin(0);cur[i+1]=o[k,np.arange(len(i))];back[i,d-i]=k
        p2,p1=p1,cur
    i,j=n-1,m-1;path=[(i,j)]
    while i or j:
        k=back[i,j]
        if i==0:j-=1
        elif j==0:i-=1
        elif k==0:i-=1;j-=1
        elif k==1:i-=1
        else:j-=1
        path.append((i,j))
    P=np.array(path[::-1]);return P,C[P[:,0],P[:,1]],p1[n]
def speech(x):
    n=len(x)//HOP;e=np.sqrt((x[:n*HOP].reshape(n,HOP)**2).mean(1)+1e-12);db=20*np.log10(e);fl,pk=np.percentile(db,5),np.percentile(db,95);return db>max(fl+8,pk-32)
def reference(lines,lang):
    from piper_tts import PiperVoice,SynthesisConfig
    from scipy.signal import resample_poly
    m=HOME/f"voice-{lang}.onnx"
    if not m.exists():sys.exit(f"missing {m}: run tools/setup.sh{' en' if lang=='en' else ''} first")
    v=PiperVoice.load(str(m));sr=v.config.sample_rate
    def make(ls):
        cfg=SynthesisConfig(length_scale=ls,noise_scale=.3,noise_w_scale=.3);out=[np.zeros(int(.2*sr))];t=.2;W=[]
        for lid,tx in lines:
            tk=[w.split("|")for w in tx.split()];tk=[w for w in tk if re.search(r"\w",w[-1])];show=[w[0].replace("_"," ")for w in tk];say=[re.sub(r"[\"“”‘’()\[\]*]","",w[-1].replace("_",""))for w in tk]
            # each word is spoken in context; spaces in the phoneme stream mark the borders
            bounds=[];t0=t
            for c in v.synthesize(" ".join(say),syn_config=cfg,include_alignments=True):
                pos=0;st=None
                for p in c.phoneme_alignments:
                    if p.phoneme not in" ^$_,.!?;:"and st is None:st=pos
                    pos+=p.num_samples
                    if p.phoneme in" $"and st is not None:bounds.append((t+st/sr,t+pos/sr));st=None
                if st is not None:bounds.append((t+st/sr,t+pos/sr))
                a=c.audio_float_array;out.append(a);t+=len(a)/sr
            if len(bounds)!=len(show): # numbers, hyphens: share the line out by letters
                L=np.cumsum([0]+[len(s)+1 for s in say]);a,b=(bounds[0][0],bounds[-1][1])if bounds else(t0,t);bounds=[(a+(b-a)*L[i]/L[-1],a+(b-a)*(L[i+1]-.5)/L[-1])for i in range(len(say))]
            W+=[(a,b,s,lid)for(a,b),s in zip(bounds,show)];out.append(np.zeros(int(.22*sr)));t+=.22
        return resample_poly(np.concatenate(out),320,sr//50).astype(np.float32),W
    return make
def align(x,lines,lang,quiet=False):
    x=x/(np.abs(x).max()+1e-9);make=reference(lines,lang);r,W=make(1.);sp=speech(x);scale=float(np.clip(sp.sum()/max(1,speech(r).sum()),.55,1.8));r,W=make(scale)
    k=max(len(r),len(x))/HOP
    if k>14000:sys.exit("recordings over 3.5 minutes: split the audio and the script in two")
    B=feat(x);best=None
    for w in(1.,.86,1.16,.93,1.08): # voices differ in vocal tract length
        P,c,tot=dtw(feat(r,w),B)
        if best is None or tot<best[2]:best=(P,c,tot,w)
    P,c,_,w=best;fr=np.arange(P[:,0].max()+1);lo=np.searchsorted(P[:,0],fr,"left");hi=np.searchsorted(P[:,0],fr,"right")-1;s2=HOP/SR
    def at(t,side):f=int(np.clip(round(t/s2),0,fr[-1]));return P[hi[f]if side else lo[f],1]*s2
    n=len(sp);on=[i for i in range(1,n)if sp[i]and not sp[max(0,i-8):i].any()];out=[]
    for i,(a,b,s,l)in enumerate(W):
        A,Z=at(a,1),at(b,0)
        first=i==0 or a-W[i-1][1]>.12
        if first and on: # after a pause: sit on the real onset
            q=min(on,key=lambda o:abs(o*s2-A))*s2
            if abs(q-A)<.3:A=q
        out.append([float(A),float(max(Z,A+.06)),s,l])
    for i in range(1,len(out)):
        out[i][0]=max(out[i][0],out[i-1][0]+.05);out[i-1][1]=min(max(out[i-1][1],out[i-1][0]+.05),out[i][0]);out[i][1]=max(out[i][1],out[i][0]+.05)
    # confidence per line: warp cost where there is speech, and speed against the whole
    rep=[]
    for lid,_t in lines:
        q=[i for i,w in enumerate(W)if w[3]==lid]
        if not q:continue
        a,b=W[q[0]][0]/s2,W[q[-1]][1]/s2;m=(P[:,0]>=a)&(P[:,0]<=b);rep.append((lid,float(c[m].mean()),(out[q[-1]][1]-out[q[0]][0])/max(.1,W[q[-1]][1]-W[q[0]][0])))
    md=np.median([z[1]for z in rep]);sus=[z[0]for z in rep if z[1]>md*1.15 or not .55<z[2]<1.7]
    return[[round(a,3),round(b,3),s,l]for a,b,s,l in out],sus,rep
def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);ap.add_argument("voice");ap.add_argument("script");ap.add_argument("--tail",type=float,default=.8);ap.add_argument("--lang",default="id",choices=["id","en"]);ap.add_argument("--project",default=".");a=ap.parse_args();R=pathlib.Path(a.project)
    x=load(a.voice);lines,W=read(a.script);sus=[]
    if W is None:W,sus,rep=align(x,lines,a.lang)
    elif W[-1][1]>len(x)/SR+.5:sys.exit(f"the word list ends at {W[-1][1]} s but the recording lasts {len(x)/SR:.1f} s: they do not belong together")
    ids=list(dict.fromkeys(w[3]for w in W));L=[{"id":i,"t0":min(w[0]for w in W if w[3]==i),"t1":max(w[1]for w in W if w[3]==i)}for i in ids];dur=round(len(x)/SR+a.tail,3)
    (R/"audio").mkdir(exist_ok=True);(R/"web").mkdir(exist_ok=True);subprocess.run(["ffmpeg","-v","error","-y","-i",a.voice,"-ar","48000",str(R/"audio/vo.wav")],check=True)
    (R/"web/timing.js").write_text("export const DUR=%.3f;\nexport const LINES=%s;\nexport const WORDS=%s;\n"%(dur,json.dumps(L),json.dumps(W,ensure_ascii=False)))
    print(f"voice {len(x)/SR:.2f} s, video {dur:.2f} s, {len(W)} words, {len(L)} lines")
    for l in L:print(f"{l['id']:>5} {l['t0']:6.2f}-{l['t1']:6.2f} {'SUSPECT ' if l['id']in sus else ''}"+" ".join(f"{w[2]}@{w[0]:.2f}"for w in W if w[3]==l["id"]))
    if sus:print("SUSPECT lines do not fit the recording well. Check that the script says exactly what is spoken there.")
if __name__=="__main__":main()
