"""Sound for "Pencuri Kelapa": $PY audio.py -> audio/mix.wav"""
import sys,pathlib;sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent/"tools"))
from sound import *
two,three,four,five=W('l2')-.06,W('l3')-.06,W('l4')-.06,W('l5')-.06
music([(0,two,'day'),(two,four,'night'),(four,five,'tense'),(W('l5','Darso'),DUR-.45,'night')],bpm=112,key=-2)
for t in(two,three,four,five):whip(t)
p=W('l1','satu');put(fx,pop(),p,.2);put(fx,spark([84,88,91]),p,.1)
p=W('l2','mencuri');put(fx,slide(900,380,.5),p,.07);put(fx,whoosh(.5),p,.3);put(fx,pop(300),p,.2)
put(fx,clang(700,.6),W('l3','cangkul'),.13)
f=W('l4','jatuh');put(fx,slide(950,240,.42),f,.09);put(fx,thud(),f+.42,.7);put(fx,thud(.25,90),f+.86,.3)
p=W('l5','Darso');put(fx,ding(),p,.2);put(fx,thud(.6,50),p,.4)
put(fx,steps(7,.31),W('l5','tidur'),.25);put(fx,fail(),W('l5','berjalan')+.35,.07)
finish()
