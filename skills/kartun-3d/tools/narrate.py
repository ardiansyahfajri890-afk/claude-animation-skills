#!/usr/bin/env python3
"""Stand-in narration from a script (robotic; only when the user has no recording and agrees to it).

    narrate.py script.txt [--pace 0.9] [--lang id]   -> audio/suara.wav + audio/suara.json (exact word times)
    align.py audio/suara.wav audio/suara.json"""
import argparse,json,pathlib,sys
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent));import align as A,soundfile as sf
ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);ap.add_argument("script");ap.add_argument("--pace",type=float,default=.9);ap.add_argument("--lang",default="id");a=ap.parse_args()
lines,W=A.read(a.script)
if W:sys.exit("that is a list of word times, not a script")
x,W=A.reference(lines,a.lang)(a.pace);pathlib.Path("audio").mkdir(exist_ok=True);sf.write("audio/suara.wav",x/abs(x).max()*.9,A.SR)
json.dump([{"w":s,"s":round(p,3),"e":round(q,3),"line":l}for p,q,s,l in W],open("audio/suara.json","w"),ensure_ascii=False);print(f"audio/suara.wav {len(x)/A.SR:.1f} s")
