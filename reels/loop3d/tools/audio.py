"""Music + sound effects made in code, mixed under audio/vo.wav -> audio/mix.wav (48 kHz stereo). Times come from web/timing.js."""
import json,re,pathlib,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
R=pathlib.Path(__file__).resolve().parent.parent;SR=48000;src=(R/"web/timing.js").read_text()
DUR=float(re.search(r"DUR=([\d.]+)",src)[1]);WORDS=json.loads(re.search(r"WORDS=(.*);",src)[1])
W=lambda l,i:[w for w in WORDS if w[3]==l][i][0]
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
BPM=126;B=60/BPM
CH=[(48,[60,64,67]),(45,[57,60,64]),(53,[60,65,69]),(55,[59,62,67])]; MN=[(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])]
MEL=[[72,None,76,79,None,76,74,72],[69,None,72,76,None,74,72,69],[77,None,76,74,None,72,69,72],[74,None,71,74,79,None,77,74]]
MM=[[69,None,None,72,None,71,69,None],[65,None,None,69,None,72,71,None],[74,None,None,72,None,69,65,None],[68,None,71,None,76,None,74,71]]
sec=[(0,W('test',0)-.1,'day'),(W('test',0)-.1,9.9,'night'),(9.9,W('flat',1)-.05,'run'),(W('flat',2),W('why',5),'night'),(W('why',5)+.4,W('fix',0)-.1,'tense'),(W('fix',0),W('fix',8),'work'),(W('fix',8)+.2,W('open',0)-.1,'soft'),(W('open',0)-.1,W('end',1)-.1,'day'),(W('end',2)-.1,DUR-.45,'day')]
for a,b,k in sec:
    n=int((b-a)/(B/2))+1
    for i in range(n):
        t=a+i*B/2
        if t>=b-.04:break
        bar=(i//8)%4;st=i%8;minor=k in('night','tense','run','work');root,tri=(MN if minor else CH)[bar]
        if st==0 and k!='run':put(mus,pad(tri,min(4*B,b-t)),t,.05 if k!='soft' else .09)
        if k in('day','soft'):
            m=MEL[bar][st]
            if m:put(mus,mallet(m),t,.16,.25);put(mus,mallet(m-12),t,.09,-.25);
            if k=='day' and m and st in(0,4):put(mus,bell(m+12),t,.035,-.4)
        else:
            m=MM[bar][st]
            if m:put(mus,mallet(m,.35),t,.13,.2)
        if k=='day':
            if st%2==0:put(mus,bass(root-12 if st in(0,4)else root-5),t,.22)
            if st in(0,4):put(mus,kick(),t,.42)
            if st in(2,6):put(mus,clap(),t,.12)
            put(mus,shk(),t,.05 if st%2 else .03,.3);[put(mus,dhum(p),t+o,.16,-.2)for s,o,p in((3,0,1.),(5,B/4,1.25),(6,B/4,1.),(7,0,.85))if s==st]
        elif k=='night':
            if st in(0,3):put(mus,bass(root-12),t,.2)
            if st in(2,6):put(mus,tak(),t,.05,.3)
        elif k=='run':
            put(mus,dhum(1+.05*(i%4)),t,.24);put(mus,dhum(1.2),t+B/4,.16,.2);put(mus,bass(33+i//2),t,.2)
        elif k=='tense':
            put(mus,bass(33+i//3),t,.2);put(mus,tak(),t,.05)
        elif k=='work':
            if st%2==0:put(mus,bass(root-12 if st%4==0 else root),t,.2)
            put(mus,dhum([1,1.25,.9,1.1][st%4]),t,.13,-.15)
            if st%4==2:put(mus,tak(),t,.09,.2)
        elif k=='soft':
            if st in(0,3,6):put(mus,bass(root-12),t,.16)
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
for h in(.36,1.0):put(fx,clang(880),h,.26,.2);put(fx,thud(.25,90),h,.3)
lock=W('hook',5)+.33;put(fx,whoosh(1.5,200,1800),1.1,.2);put(fx,thud(),lock,.6);put(fx,clang(520,1.3),lock,.24);put(fx,spark([84,88,91,96]),lock+.05,.12)
put(fx,slide(620,300,.42,.03),W('proud',3)-.02,.07)
cuts=[W('proud',0)-.05,W('test',0)-.08,W('flat',0)-.1,W('why',0)-.12,W('fix',0)-.12,W('fix',2)-.12,W('smooth',0)-.1,W('open',0)-.12,W('end',0)-.1,33.55]
for c in cuts:put(fx,whoosh(.36),c-.2,.42,rg.uniform(-.3,.3))
pull=W('test',4);put(fx,clang(340,.4),pull+.12,.2);put(fx,thud(.3,80),pull+.12,.42);put(fx,rattle(1.25,6,22),pull+.38,.24)
put(fx,rattle(1.45,26,34),9.95,.34);put(fx,whoosh(.8,150,3800),10.05,.75,-.4);put(fx,whoosh(.8,150,4500),10.65,.8,.4);put(fx,thud(),10.25,.5)
a=W('flat',0)-.1;put(fx,rattle(.75,20,5),a,.26);put(fx,filt(slide(2300,1500,.4,.02),900),a+.4,.035);put(fx,crunch(),W('flat',1)-.16,.3);put(fx,boing(.6,120),W('flat',1)+.02,.16);put(fx,crunch(),W('flat',3)+.02,.5)
b=W('why',5);put(fx,rattle(2.2,9,12),W('why',0),.12);put(fx,thud(),b,.6);put(fx,clang(300,.7),b,.16);p=W('why',6);pk=W('why',9)+.28;put(fx,slide(90,380,pk-p,.01),p,.11);put(fx,filt(slide(180,760,pk-p,.012),300),p,.06)
for i in range(14):
    q=p+(pk-p)*(i/14)**.8;put(fx,tak(),q,.12+.012*i)
put(fx,thud(.7,48),pk,.7);put(fx,clang(240,.8),pk,.14)
q=W('fix',0);put(fx,slide(700,1100,.3,.05),q-.05,.05);r0=W('fix',2)-.05;r1=W('fix',8)+.1;x=r0
while x<r1:put(fx,tak(),x,.17,-.3);x+=.105
put(fx,filt(slide(120,210,1.0,.05),80,900),W('fix',4)-.3,.16);put(fx,filt(slide(210,150,.8,.05),80,900),W('fix',6),.14);put(fx,thud(),W('fix',6),.4);put(fx,thud(),W('fix',8),.55);put(fx,clang(430,.9),W('fix',8),.16)
d=W('fix',10);put(fx,spark([76,81,84,88,93,96,100],.07),d-.2,.17);put(fx,slide(480,1500,.12),d+.02,.14)
s=W('smooth',0);put(fx,whoosh(1.7,120,1600),s,.45,-.3);put(fx,whoosh(1.7,120,1900),s+1.4,.45,.3);put(fx,rattle(3.3,14,14),s,.07);put(fx,slide(900,420,.8),W('smooth',3),.05);put(fx,spark([84,91,96]),W('smooth',5),.12)
o=W('open',0);put(fx,cheer(2.0),o-.1,.30);put(fx,cheer(1.55),33.5,.30);[put(fx,thud(.2,110),o+.1+i*.45,.22)for i in range(3)]
e=W('end',2)-.12;put(fx,boing(.5,230),e-.02,.22);put(fx,thud(.35,75),e+.42,.45);put(fx,spark([84,88,91]),e+.45,.1);put(fx,slide(500,1250,.35,.04),e+.1,.07)
put(fx,rattle(1.45,18,32),33.55,.26);put(fx,whoosh(.9,150,4500),33.9,.7);put(fx,thud(.6,50),DUR-.42,.4);put(mus,sum(np.pad(mallet(m,.9),(0,0))for m in(60,64,67,72)),DUR-.42,.14)
# light room on effects and music
ir=noise(.5)*np.exp(-T(.5)*11);ir/=np.sqrt((ir**2).sum());wet=lambda b,g:b+g*np.stack([fftconvolve(b[:,0],ir)[:N],fftconvolve(b[:,1],np.roll(ir,300))[:N]],1)
fx=wet(fx,.16);mus=wet(mus,.12)
v,sr=sf.read(R/"audio/vo.wav");v=resample_poly(v,SR,sr)[:N];v=np.pad(v,(0,N-len(v)));v=filt(v,85);v=v+.35*filt(v,2800);env=np.abs(v);env=sosfilt(butter(1,9,'low',fs=SR,output='sos'),env);comp=1/(1+np.maximum(0,env/.11-1)*.45);v=v*comp;v*=.2/np.sqrt((v[np.abs(v)>.02]**2).mean())
duck=1-.45*np.clip(env/.05,0,1);duck=sosfilt(butter(1,5,'low',fs=SR,output='sos'),duck)[:,None]
mix=v[:,None]+mus*.88*duck+fx*.72*(1-.25*(1-duck)/.45)
fade=np.minimum(1,(DUR-np.arange(N)/SR)/.18)[:,None];mix=np.tanh(mix*.8)*fade
sf.write(R/"audio/mix.wav",mix/np.abs(mix).max()*.92,SR);r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print("voice %.1f  music %.1f  fx %.1f dB"%(r(v),r(mus*duck),r(fx*.8)))
