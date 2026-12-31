"""Original soundtrack, synthesised in numpy and ducked under the voice. Writes assets/score.wav"""
import json,numpy as np,soundfile as sf
from pathlib import Path
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
T=Path(__file__).parent; SR=48000; J=json.loads((T/"timing.json").read_text("utf8"))
L={l["id"]:(l["start"],l["end"]) for l in J["lines"]}; D=J["duration"]; N=int(D*SR)
R=np.random.default_rng(7); dry=np.zeros((N,2)); wet=np.zeros((N,2)); t=np.arange(N)/SR
s=lambda k:L[k][0]
e=lambda k:L[k][1]
def filt(x,f,kind,o=2): return sosfilt(butter(o,f,kind,fs=SR,output="sos"),x)
def add(at,x,g=1,pan=0,w=.3):
    i=int(at*SR)
    if i<0: x=x[-i:];i=0
    x=x[:max(0,N-i)]; st=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*g*1.41
    dry[i:i+len(x)]+=st; wet[i:i+len(x)]+=st*w
def tt(d): return np.arange(int(d*SR))/SR
def env(pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
# drone bed, swelling by section
dr=sum(a*np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*r*t)) for f,a,r in [(36.7,.5,.05),(55,.35,.07),(73.6,.35,.04),(77.8,.16,.09),(110.4,.12,.11)])
wind=filt(R.normal(size=N),[180,700],"bp")*(.6+.4*np.sin(2*np.pi*.07*t))
E=env([(0,0),(2,.8),(e('h3'),1),(s('p1'),.45),(s('p5')-.3,.5),(e('p6'),1.3),(s('l2')-.4,1.1),(s('w1'),.7),(s('w4'),1.3),(e('s4'),1.1),(s('g1'),.6),(s('g2'),.25),(e('r3'),.3),(s('x2'),.9),(s('e1'),.9),(e('e2'),1.2),(e('e2')+.3,.05),(s('e3')-.05,.05),(s('e3')+.4,1.2),(D-.8,0),(D,0)])
for c,ph in ((0,0),(1,.4)): dry[:,c]+=.13*E*(dr*(1+.15*np.sin(2*np.pi*.13*t+ph)))+.05*E*wind
# pads for the calmer Galileo / rules section
pe=env([(0,0),(s('g2')-.6,0),(s('g2')+1.5,1),(e('g4'),1),(e('r3'),.7),(s('x1')+1,.25),(s('x2'),0),(D,0)])
for f,p in [(146.8,-.4),(220,.4),(293.7,-.2),(349.2,.3),(440,.0)]:
    x=pe*np.sin(2*np.pi*f*t+.8*np.sin(2*np.pi*.2*t+f))*.022*(1+.4*np.sin(2*np.pi*.1*t+f)); dry[:,0]+=x*(1-p);dry[:,1]+=x*(1+p); wet+=x[:,None]*.6
def thump(f0=52,d=.45,k=9): x=tt(d); return np.sin(2*np.pi*(f0*x+22*(1-np.exp(-x*28))/28))*np.exp(-x*k)*np.minimum(1,x*400)
def beats(a,b,p0,p1,g0,g1):
    x=a
    while x<b:
        u=(x-a)/(b-a); g=g0+(g1-g0)*u; add(x,thump(),g,w=.1); add(x+.17,thump(46),g*.65,w=.1); x+=p0+(p1-p0)*u
def hit(at,g=1,metal=0):
    x=tt(3.2); b=sum(np.sign(np.sin(2*np.pi*f*x))*a for f,a in [(36.7,.5),(55.2,.35),(73.1,.3),(110.9,.14)]); b=filt(b,520,"lp")*np.exp(-x*1.6)*np.minimum(1,x*60)
    add(at,b,.34*g,w=.5); add(at,thump(40,1.2,4),.8*g); add(at,filt(R.normal(size=len(x)),[60,900],"bp")*np.exp(-x*7),.5*g,w=.7)
def riser(a,b,g=.2):
    x=tt(b-a); u=x/x[-1]; n=filt(R.normal(size=len(x)),[700,5000],"bp"); f=110*2**(u*2)
    add(a,(n*.5+.4*np.sin(2*np.pi*np.cumsum(f)/SR))*u**3*np.minimum(1,(1-u)*60),g,w=.5)
def clang(at,g=.5):
    x=tt(3); add(at,sum(np.sin(2*np.pi*f*x+p)*np.exp(-x*k)/(1+i*.3) for i,(f,k,p) in enumerate([(187,2,0),(311,2.6,1),(523,3,2),(811,4,.5),(1290,5,1),(2110,8,2)]))*np.minimum(1,x*900),g*.33,w=.9); add(at,thump(60,.6,7),g*1.3)
def tick(at,g=.2,f=2400,pan=0): x=tt(.06); add(at,np.sin(2*np.pi*f*x)*np.exp(-x*110)+.4*R.normal(size=len(x))*np.exp(-x*300),g,pan,.5)
def pluck(f,d=1.1):
    x=tt(d); return sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*(2.6+h*.9))/h**.8 for h in range(1,9))*np.minimum(1,x*900)
def boom(at,g,pan):
    x=tt(1.4); add(at,filt(R.normal(size=len(x)),240,"lp")*np.exp(-x*4.5)*np.minimum(1,x*200),g*3,pan,.8)
    c=filt(R.normal(size=len(x))*(R.random(len(x))>.996),[1500,7000],"bp")*np.exp(-x*3); add(at+.12,c,g*6,pan,.6)
def screech(at,g,d=1.8):
    x=tt(d); add(at,sum(np.sin(2*np.pi*f*x+6*np.sin(2*np.pi*(6+i)*x)) for i,f in enumerate([1174,1244,1318,1480,1760]))*np.exp(-x*2.6)*np.minimum(1,x*150),g*.12,w=.8)
# --- hook
beats(.5,e('h3')+.6,1.15,.72,.28,.6); riser(s('h3')-.3,e('h3')+.75,.25); hit(e('h3')+.8,.75)
# --- the party: a harpsichord minuet that sours when the king turns
n=lambda m:440*2**((m-69)/12)
mel=[74,69,77,76,74,73, 74,77,81,79,77,76, 77,74,70,72,74,76, 73,76,69,74,69,65]; bass=[50,45,46,45]
a=s('p1')+.4; stop=e('p5')+.2; buf=np.zeros(int((stop-a+3)*SR)); q=.30; x=0;i=0
while x<stop-a:
    for m,g in [(mel[i%24],.5)]+([(bass[(i//6)%4],.6),(bass[(i//6)%4]+12,.3)] if i%6==0 else []):
        p=pluck(n(m)); j=int(x*SR); buf[j:j+len(p)]+=g*p[:len(buf)-j]
    x+=q;i+=1
bt=np.arange(len(buf))/SR; w0=s('p5')-a-.2; rate=np.where(bt<w0,1,np.maximum(.35,1-.28*(bt-w0))); buf=np.interp(np.cumsum(rate),np.arange(len(buf)),buf)
buf*=np.interp(bt,[0,2,w0,stop-a,stop-a+.8],[0,1,1,.8,0]); add(a,buf,.075,.15,.8)
f0=s('p3')+(e('p3')-s('p3'))*.66
for k,dt in enumerate([0,.55,1.0,1.7,2.3,3.0,3.8,4.6]): boom(f0+dt,.09,[-.5,.4,0,.6,-.3,.2,-.6,.3][k])
beats(s('p5'),e('p6')+.5,.95,.6,.4,.75); riser(s('p6')+.3,s('a1')-.05,.3)
# --- arrest
hit(s('a1'),.8)
for k in range(19): tick(s('a1')+.1+k*.09,.12)
clang(s('a3')+1.55,.75); hit(e('a3')-.55,.6); beats(s('a4'),s('l1')-.6,1.1,1.3,.5,.2)
# --- the law
riser(s('l1')+.6,s('l2')-.06,.36); hit(s('l2'),1.05); hit(e('l2')-.45,.5)
# --- threat
beats(s('w2'),s('w4')-.3,1.0,.5,.3,.75); riser(s('w3')+.8,s('w4')-.04,.3); hit(s('w4'),1); screech(s('w4')+.35,.5)
x=s('s1')
while x<e('s4')-.2: tick(x,.13,1900 if int((x-s('s1'))/.5+.5)%2 else 1500); x+=.5
hit(s('s2'),.28); hit(s('s3'),.35); hit(e('s4')-.35,.7)
# --- Galileo, rules
for k,m in enumerate([74,77,81,86]): add(s('g2')+2.0+k*.32,pluck(n(m+12),2),.05,[-.5,-.2,.2,.5][k],1)
for k in 'r1','r2','r3': add(s(k),thump(48,.8,5),.65); add(s(k),pluck(n(86),2),.05,0,1)
beats(s('x2')-.3,e('e2')-.2,1.05,.62,.4,.85); hit(s('x2'),.3)
# --- ending: silence, then the hit
riser(s('e2')+.4,e('e2')+.3,.3); hit(e('e3')+.12,1.15); screech(e('e3')+.12,.8,2.4)
# --- reverb, duck, master
n2=int(2.6*SR); ir=R.normal(size=(n2,2))*np.exp(-np.arange(n2)/SR*2.4)[:,None]; ir=np.stack([filt(ir[:,c],[150,4500],"bp") for c in (0,1)],1); ir/=np.sqrt((ir**2).sum(0))
mix=dry+.5*np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in (0,1)],1)
v,vs=sf.read(T.parent/"assets/voice.wav"); v=resample_poly(v,SR//vs,1); v=np.pad(v,(0,max(0,N-len(v))))[:N]
g=np.sqrt(filt(v**2,3,"lp",1).clip(0)); duck=1-.72*np.clip(g/.07,0,1); mix*=duck[:,None]
mix=np.stack([filt(mix[:,c],28,"hp") for c in (0,1)],1); mix=np.tanh(mix*1.1)*.72; mix[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]
sf.write(T.parent/"assets/score.wav",mix,SR,subtype="PCM_16")
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); sp=g>.04
print("score peak",abs(mix).max().round(3),"| during speech: voice %.1f dB, score %.1f dB"%(r(v[sp]),r(mix[sp].mean(1))))
for k in L: a,b=[int(q*SR) for q in L[k]]; print(k,"%.0f"%(r(v[a:b])-r(mix[a:b].mean(1))),end="  ")
