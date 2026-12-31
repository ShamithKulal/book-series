"""Narration: python voice.py <kokoro model dir> [voice] [speed]. Writes assets/voice.wav and tools/timing.json"""
import json,sys,hashlib,numpy as np,soundfile as sf
from pathlib import Path
from kokoro_onnx import Kokoro
from scipy.signal import fftconvolve,butter,sosfilt
T=Path(__file__).parent; M=Path(sys.argv[1]); SR=24000
VOICE=sys.argv[2] if len(sys.argv)>2 else "bm_george"; SPEED=float(sys.argv[3]) if len(sys.argv)>3 else 0.92
LANG="en-gb" if VOICE[0]=="b" else "en-us"
k=Kokoro(str(M/"kokoro-v1.0.onnx"),str(M/"voices-v1.0.bin"))
FIX=json.loads((T/"phonemes.json").read_text("utf8")) if (T/"phonemes.json").exists() else {}
lines=json.loads((T/"script.json").read_text("utf8")); out=[];t=0;tim=[]
for l in lines:
    ph=k.tokenizer.phonemize(l.get("say",l["text"]),LANG)
    for a,b in FIX.items(): ph=ph.replace(a,b)
    print(l["id"],ph)
    c=M/("line-"+hashlib.md5(f"{VOICE}{SPEED}{ph}".encode()).hexdigest()+".npy")
    if c.exists(): a=np.load(c)
    else: a,_=k.create(ph,voice=VOICE,speed=SPEED,is_phonemes=True); np.save(c,a)
    a=np.asarray(a,float).ravel(); on=np.where(abs(a)>0.012)[0]; a=a[max(0,on[0]-480):on[-1]+1900]
    a[:120]*=np.linspace(0,1,120); a[-1200:]*=np.linspace(1,0,1200)
    lead=l.get("lead",0); t+=lead; out+=[np.zeros(int(lead*SR)),a,np.zeros(int(l["gap"]*SR))]
    d=len(a)/SR; tim.append(dict(id=l["id"],text=l["text"],start=round(t,3),end=round(t+d,3))); t+=d+int(l["gap"]*SR)/SR
v=np.concatenate(out)
sos=butter(2,75,"hp",fs=SR,output="sos"); v=sosfilt(sos,v)
rng=np.random.default_rng(1); n=int(1.3*SR); ir=rng.normal(size=n)*np.exp(-np.arange(n)/SR*5)
ir=sosfilt(butter(2,[250,3500],"bp",fs=SR,output="sos"),ir); ir/=np.sqrt((ir**2).sum())
v=v+0.10*fftconvolve(v,ir)[:len(v)]; v*=0.8/abs(v).max()
sf.write(T.parent/"assets/voice.wav",v,SR)
(T/"timing.json").write_text(json.dumps(dict(duration=round(t,2),lines=tim),indent=1,ensure_ascii=False),"utf8"); print("DURATION",t)
