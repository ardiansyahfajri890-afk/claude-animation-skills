#!/usr/bin/env python3
"""Listen to a voiceover with a small speech recogniser (whisper-small, offline).

    transcribe.py <voiceover> [--lang id]        no script? prints a draft, one phrase per line. It mishears: correct it before use
    transcribe.py --check [--project .]          after align.py: compares every line of web/timing.js with what is heard in its time window"""
import argparse,difflib,json,os,pathlib,re,sys
import numpy as np
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent));from align import load,speech,HOP,SR,HOME
def rec(lang):
    import sherpa_onnx;W=HOME/"whisper"
    if not(W/"small-tokens.txt").exists():sys.exit("run setup.sh first")
    r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(W/"small-encoder.int8.onnx"),decoder=str(W/"small-decoder.int8.onnx"),tokens=str(W/"small-tokens.txt"),language=lang,num_threads=os.cpu_count()or 4)
    def f(x):s=r.create_stream();s.accept_waveform(SR,x);r.decode_stream(s);return s.result.text.strip()
    return f
norm=lambda s:re.sub(r"[^\w]","",s.lower())
def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);ap.add_argument("voice",nargs="?");ap.add_argument("--lang",default="id");ap.add_argument("--check",action="store_true");ap.add_argument("--project",default=".");a=ap.parse_args();f=rec(a.lang)
    if a.check:
        P=pathlib.Path(a.project);src=(P/"web/timing.js").read_text();L=json.loads(re.search(r"LINES=(.*);",src)[1]);W=json.loads(re.search(r"WORDS=(.*);",src)[1]);x=load(P/"audio/vo.wav");bad=[]
        for l in L:
            tx=" ".join(w[2]for w in W if w[3]==l["id"]);h=f(np.pad(x[max(0,int((l["t0"]-.12)*SR)):int((l["t1"]+.12)*SR)],SR//4));q=difflib.SequenceMatcher(None,norm(tx),norm(h)).ratio()
            if q<.7:bad.append(l["id"])
            print(f"{'CHECK' if q<.7 else 'ok   '} {q:.2f} {l['id']}: {tx}\n                 heard: {h}")
        print("listen to: "+", ".join(bad)+" (script and recording may differ there, or the timing slipped; digits and names are often misheard)"if bad else"every line is where the script says");return
    if not a.voice:ap.error("give a voiceover, or --check")
    x=load(a.voice);sp=speech(x);seg=[];i=0;n=len(sp);gap=int(.28*SR/HOP) # cut at pauses, pieces of at most 20 s
    while i<n:
        if not sp[i]:i+=1;continue
        j=i;last=i
        while j<n and j-last<gap and j-i<20*SR//HOP:
            if sp[j]:last=j
            j+=1
        seg.append((i,last+1));i=last+1
    out=[]
    for s in seg:
        if out and s[1]-out[-1][0]<5*SR//HOP:out[-1]=(out[-1][0],s[1])
        else:out.append(s)
    for s,e in out:print(f(np.pad(x[max(0,(s-8)*HOP):(e+8)*HOP],SR//4)))
if __name__=="__main__":main()
