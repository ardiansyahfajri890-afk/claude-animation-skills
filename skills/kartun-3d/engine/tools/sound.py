"""Music and effects made in code. audio.py imports this: music([...]) then fx cues with put(fx, sound, second, gain, pan), then finish()."""
import json,re,pathlib,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
R=pathlib.Path(__file__).resolve().parent.parent;SR=48000;src=(R/"web/timing.js").read_text()
DUR=float(re.search(r"DUR\s*=\s*([\d.]+)",src)[1]);WORDS=json.loads(re.search(r"WORDS\s*=\s*(.*);",src)[1])
def W(l,i=0):
    """second at which word i (number, or part of the word) of line l starts"""
    ws=[w for w in WORDS if w[3]==l];ask=i
    if not ws:raise SystemExit(f"W('{l}'): there is no line {l}; there are: {' '.join(dict.fromkeys(w[3]for w in WORDS))}")
    if isinstance(i,str):ws=[w for w in ws if i.lower()in w[2].lower()];i=0
    if not ws or i>=len(ws):raise SystemExit(f"W('{l}',{ask!r}): no such word in line {l}. Its words, from 0: {' '.join(w[2]for w in WORDS if w[3]==l)}")
    return ws[i][0]
N=int(DUR*SR);rg=np.random.default_rng(3);mus=np.zeros((N,2));fx=np.zeros((N,2))
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=None,hi=None):
    if lo:x=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(2,hi,'low',fs=SR,output='sos'),x)
    return x
def put(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    j=min(N,i+len(x))
    if j>i:b[i:j,0]+=x[:j-i]*g*min(1,1-pan);b[i:j,1]+=x[:j-i]*g*min(1,1+pan)
hz=lambda m:440*2**((m-69)/12)
# --- instruments
def mallet(m,d=.5):t=T(d);f=hz(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*7)+.5*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.18*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*50))*np.minimum(1,t/.002)
def bell(m,d=1.4):t=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*k*t+i)*np.exp(-t*q)for i,(k,a,q)in enumerate([(1,.8,3),(2.01,.5,4),(2.76,.35,6),(5.4,.2,11)]))*np.minimum(1,t/.002)
def bass(m,d=.32):t=T(d);f=hz(m);x=np.tanh(1.8*np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t));return x*np.exp(-t*4)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)
def pad(ms,d):
    t=T(d);x=0
    for m in ms:
        for dt in(-.06,.05):f=hz(m+dt);x=x+sum(np.sin(2*np.pi*f*k*t+k)/k**1.7 for k in range(1,7))
    return filt(x*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.25),hi=1700)/len(ms)
def kick():t=T(.3);return np.sin(2*np.pi*(48*t+10*(1-np.exp(-t*32))*1.4))*np.exp(-t*11)
def dhum(p=1.):t=T(.26);return np.sin(2*np.pi*p*(105*t+3.2*(1-np.exp(-t*25))))*np.exp(-t*15)
def tak():t=T(.09);return(filt(rg.standard_normal(len(t)),1400,6000)*.7+np.sin(2*np.pi*620*t))*np.exp(-t*60)
def shk():t=T(.07);return filt(rg.standard_normal(len(t)),6000)*np.exp(-t*55)
def clap():t=T(.16);return filt(rg.standard_normal(len(t)),900,5000)*(np.exp(-t*30)+.5*np.exp(-np.abs(t-.012)*200))
def music(sec,bpm=126,key=0):
    """sec: [(start, end, mood)]. moods: day (cheerful) soft (tender) night (mysterious) tense work (busy) run (chase). Vary bpm 96-140 and key -4..5 per video"""
    B=60/bpm
    CH=[(48,[60,64,67]),(45,[57,60,64]),(53,[60,65,69]),(55,[59,62,67])]; MN=[(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])]
    MEL=[[72,None,76,79,None,76,74,72],[69,None,72,76,None,74,72,69],[77,None,76,74,None,72,69,72],[74,None,71,74,79,None,77,74]]
    MM=[[69,None,None,72,None,71,69,None],[65,None,None,69,None,72,71,None],[74,None,None,72,None,69,65,None],[68,None,71,None,76,None,74,71]]
    for a,b,k in sec:
        if k not in('day','soft','night','tense','work','run'):print(f"note: there is no mood called '{k}', so {a:.1f}-{b:.1f} s has a melody without rhythm. There are: day soft night tense work run")
        n=int((b-a)/(B/2))+1
        for i in range(n):
            t=a+i*B/2
            if t>=b-.04:break
            bar=(i//8)%4;st=i%8;minor=k in('night','tense','run','work');root,tri=(MN if minor else CH)[bar]
            if st==0 and k!='run':put(mus,pad([q+key for q in tri],min(4*B,b-t)),t,.05 if k!='soft' else .09)
            if k in('day','soft'):
                m=MEL[bar][st]
                if m:put(mus,mallet(m+key),t,.16,.25);put(mus,mallet(m-12+key),t,.09,-.25);
                if k=='day' and m and st in(0,4):put(mus,bell(m+12+key),t,.035,-.4)
            else:
                m=MM[bar][st]
                if m:put(mus,mallet(m+key,.35),t,.13,.2)
            if k=='day':
                if st%2==0:put(mus,bass(key+root-12 if st in(0,4)else root-5),t,.22)
                if st in(0,4):put(mus,kick(),t,.42)
                if st in(2,6):put(mus,clap(),t,.12)
                put(mus,shk(),t,.05 if st%2 else .03,.3);[put(mus,dhum(p),t+o,.16,-.2)for s,o,p in((3,0,1.),(5,B/4,1.25),(6,B/4,1.),(7,0,.85))if s==st]
            elif k=='night':
                if st in(0,3):put(mus,bass(key+root-12),t,.2)
                if st in(2,6):put(mus,tak(),t,.05,.3)
            elif k=='run':
                put(mus,dhum(1+.05*(i%4)),t,.24);put(mus,dhum(1.2),t+B/4,.16,.2);put(mus,bass(33+i//2),t,.2)
            elif k=='tense':
                put(mus,bass(33+i//3),t,.2);put(mus,tak(),t,.05)
            elif k=='work':
                if st%2==0:put(mus,bass(key+root-12 if st%4==0 else root),t,.2)
                put(mus,dhum([1,1.25,.9,1.1][st%4]),t,.13,-.15)
                if st%4==2:put(mus,tak(),t,.09,.2)
            elif k=='soft':
                if st in(0,3,6):put(mus,bass(key+root-12),t,.16)
                if st%2:put(mus,shk(),t,.03,.3)
# --- effects
def noise(d):return rg.standard_normal(int(d*SR))
def whoosh(d=.45,lo=300,hi=5000):
    t=T(d);x=noise(d)[:len(t)];e=np.sin(np.pi*t/d)**2.2;k=np.clip((t/d)*1.1,0,1);return(filt(x,lo,hi*.4)*(1-k)+filt(x,lo*2,hi)*k)*e
def clang(f=900,d=.9):t=T(d);return sum(a*np.sin(2*np.pi*f*k*t+i*2)*np.exp(-t*q)for i,(k,a,q)in enumerate([(1,1,9),(2.32,.7,12),(3.9,.5,17),(5.7,.35,24),(8.1,.2,35)]))*np.minimum(1,t/.001)+filt(noise(d)[:len(t)],2500)*np.exp(-t*90)
def thud(d=.5,f=62):t=T(d);return np.tanh(2*np.sin(2*np.pi*(f*t+2.6*(1-np.exp(-t*26))))*np.exp(-t*8))+.4*filt(noise(d)[:len(t)],None,700)*np.exp(-t*22)
def rattle(d,r0,r1,v=1):
    t=T(d);x=filt(noise(d)[:len(t)],80,520)*.8;ph=np.cumsum(np.linspace(r0,r1,len(t)))/SR;c=(ph%1);return(x+filt(noise(d)[:len(t)],700,3500)*np.exp(-c*9)*.9+.35*np.sin(2*np.pi*150*t)*np.exp(-c*7))*v
def boing(d=.55,f=190):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+1.5*t/d)+55*np.sin(2*np.pi*15*t)*np.exp(-t*5))/SR)*np.exp(-t*4.5)*np.minimum(1,t/.005)
def crunch():
    x=np.zeros(int(.5*SR))
    for i in range(26):
        g=filt(noise(.03),1200,7500)*np.exp(-T(.03)*190);o=int(rg.random()**1.7*.4*SR);x[o:o+len(g)]+=g[:len(x)-o]*(.4+rg.random())
    return x
def spark(ms,gap=.055):
    x=np.zeros(int((gap*len(ms)+1.4)*SR))
    for i,m in enumerate(ms):b=bell(m,1.2);o=int(i*gap*SR);x[o:o+len(b)]+=b*.6
    return x
def slide(f0,f1,d,vib=0):t=T(d);f=f0*(f1/f0)**(t/d)*(1+vib*np.sin(2*np.pi*7*t));return(np.sin(2*np.pi*np.cumsum(f)/SR)+.25*np.sin(4*np.pi*np.cumsum(f)/SR))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05)
def cheer(d):
    t=T(d);x=0
    for i in range(24):
        f=rg.uniform(190,520);v=1+.03*np.sin(2*np.pi*rg.uniform(4,7)*t+i);p=np.cumsum(f*v*(1+.12*np.sin(2*np.pi*rg.uniform(.3,.9)*t+i*2)))/SR;s=2*(p%1)-1;fo=rg.choice([700,900,1100]);x=x+filt(s,fo*.6,fo*1.9)*(.5+.5*np.sin(2*np.pi*rg.uniform(.4,1.3)*t+i))
    return(x/10+filt(noise(d)[:len(t)],900,4500)*.25)*np.minimum(1,t/.18)*np.minimum(1,(d-t)/.4)
def coin():return spark([88,95],.07)
def pop(f=420):t=T(.12);return np.sin(2*np.pi*np.cumsum(f*(1+2.2*t/.12))/SR)*np.exp(-t*24)
def steps(n,gap=.24):
    x=np.zeros(int((n*gap+.3)*SR))
    for i in range(n):h=thud(.16,120+12*(i%2));o=int(i*gap*SR);x[o:o+len(h)]+=h*.6
    return x
def splash(d=.9):t=T(d);return filt(noise(d)[:len(t)],350,5200)*np.exp(-t*5)*np.minimum(1,t/.012)+.5*slide(260,90,d)*np.exp(-t*12)
def water(d):t=T(d);return filt(noise(d)[:len(t)],250,1500)*(.7+.3*np.sin(2*np.pi*.7*t))*np.minimum(1,t/.3)*np.minimum(1,(d-t)/.3)
def drum(n=10,gap=.09):
    x=np.zeros(int((n*gap+.4)*SR))
    for i in range(n):h=dhum(1+.02*i);o=int(i*gap*SR);x[o:o+len(h)]+=h*(.4+.6*i/n)
    return x
def ding():return bell(84,1.2)
def fail():return np.concatenate([slide(f,f*.94,.24,.02)for f in(330,311,294)]+[slide(277,235,.7,.04)])
def whip(t):put(fx,whoosh(.36),t-.2,.42,rg.uniform(-.3,.3))
def ending():put(mus,sum(mallet(m,.9)for m in(60,64,67,72)),DUR-.45,.12)
def finish(voice_eq=False,music_gain=.88,fx_gain=.72):
    """mix under the voice, which only ever gets louder or quieter as a whole -> audio/mix.wav at -14 LUFS, peaks under -1.5 dB"""
    import subprocess
    # light room on effects and music
    ir=noise(.5)*np.exp(-T(.5)*11);ir/=np.sqrt((ir**2).sum());wet=lambda b,g:b+g*np.stack([fftconvolve(b[:,0],ir)[:N],fftconvolve(b[:,1],np.roll(ir,300))[:N]],1)
    f=wet(fx,.16);m=wet(mus,.12)
    v,sr=sf.read(R/"audio/vo.wav");v=v if v.ndim==1 else v.mean(1);v=resample_poly(v,SR,sr)[:N]if sr!=SR else v[:N];v=np.pad(v,(0,N-len(v)))
    if voice_eq:v=filt(v,85);v=v+.35*filt(v,2800)
    e=np.abs(v);v=v*.2/np.sqrt((v[e>max(.004,np.percentile(e,99)*.12)]**2).mean());env=sosfilt(butter(1,9,'low',fs=SR,output='sos'),np.abs(v))
    duck=1-.45*np.clip(env/.05,0,1);duck=sosfilt(butter(1,5,'low',fs=SR,output='sos'),duck)[:,None];m=m*music_gain*duck;f=f*fx_gain*(1-.25*(1-duck)/.45)
    fade=np.minimum(1,(DUR-np.arange(N)/SR)/.18)[:,None];mix=(v[:,None]+m+f)*fade;raw=R/"audio/raw.wav";sf.write(raw,mix/np.abs(mix).max()*.9,SR,subtype="FLOAT")
    o=subprocess.run(["ffmpeg","-hide_banner","-i",str(raw),"-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr;g=-14-float(re.findall(r"I:\s+(-?[\d.]+) LUFS",o)[-1])
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af",f"volume={g:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=0","-ar","48000",str(R/"audio/mix.wav")],check=True);raw.unlink()
    (R/"audio/timing_used.js").write_text(src)   # build.sh compares: after a new timing the sound has to be made again
    r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print("voice %.1f  music %.1f  effects %.1f dB, gain %.1f dB -> audio/mix.wav"%(r(v),r(m),r(f),g))
