"""Sound for this story: run with $PY audio.py -> audio/mix.wav. Times come from the spoken words: W('l2',3) or W('l2','kapal')."""
import sys,pathlib;sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent/"tools"))
from sound import *
music([(0,DUR-.45,'day')],bpm=126,key=0)   # one mood per part of the story
# whip(t) on every whip cut ; put(fx, sound, second, gain, pan)
put(fx,spark([84,88,91]),.1,.1)
ending();finish()
