import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
sr=48000;D=81.35;N=int(D*sr);rng=np.random.default_rng(3)
f=lambda x,lo=None,hi=None:sosfilt(butter(2,[lo,hi] if lo and hi else (lo or hi),'band' if lo and hi else('high' if lo else 'low'),fs=sr,output='sos'),x)
mus=np.zeros((N+sr*4,2));fx=np.zeros((N+sr*4,2))
def put(b,t,x,g=1,p=0):
    i=int(t*sr)
    if i<0 or i>=len(b):return
    x=x[:len(b)-i];b[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2);b[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)
T=lambda d:np.arange(int(d*sr))/sr
hz=lambda m:440*2**((m-69)/12)
def mar(m,d=.7):
    t=T(d);w=hz(m);return (np.sin(6.283*w*t)*np.exp(-t*6)+.35*np.sin(6.283*w*3.93*t)*np.exp(-t*22)+.1*np.sin(6.283*w*9.2*t)*np.exp(-t*50))*np.minimum(1,t/.003)
def bass(m,d):
    t=T(d);w=hz(m);return np.tanh(1.6*np.sin(6.283*w*t)+.3*np.sin(12.566*w*t))*np.minimum(1,t/.01)*np.exp(-t*2.2)*np.clip((d-t)/.04,0,1)
def pad(ms,d):
    t=T(d);x=0
    for m in ms:
        for c in(-.06,.05):x=x+np.sin(6.283*hz(m+c)*t+rng.random()*6)+.25*np.sin(12.566*hz(m+c)*t)
    return x/len(ms)*np.clip(t/.9,0,1)*np.clip((d-t)/.9,0,1)
bpm=100;b=60/bpm;bar=4*b
# Lam9 – Fa – Do – Sol/Si, motif de marimba curieux ; variation par section
P=[(45,[57,60,64,71]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
P2=[(38,[57,60,62,65]),(45,[57,60,64,67]),(40,[55,59,62,64]),(45,[57,60,64,71])]
pat=[0,2,1,3,2,1,3,2];pat2=[0,None,2,None,3,None,1,2]
for k in range(int(D/bar)+1):
    t0=k*bar;night=53<t0<60;old=24.5<t0<30.5;deep=30.5<t0<39;end=t0>76
    r,ch=(P2 if deep or night else P)[k%4]
    put(mus,t0,pad(ch,bar+.8),.10)
    if not end and k>0:
        for q,d in((0,1.4),(1.5,.5),(2.5,1.2)):put(mus,t0+q*b,bass(r,d*b),.20 if not night else .1)
    for i,s in enumerate(pat2 if (old or night or end or k%8==7) else pat):
        if s is None or(k<1 and i%2):continue
        put(mus,t0+i*b/2+(.018 if i%2 else 0),mar(ch[s]+12),.12*(1 if i%4==0 else .7),-.3+.6*(i%3)/2)
    if k>=4 and not(night or end or old):
        for q in range(8):
            n=rng.standard_normal(int(.05*sr))*np.exp(-T(.05)*90);put(mus,t0+q*b/2,f(n,6000),.05 if q%2 else .025,.25)
        for q in(0,2):
            t=T(.25);put(mus,t0+q*b,np.sin(6.283*(48*t+18*(1-np.exp(-t*30))/3))*np.exp(-t*14),.32)
        for q in(1,3):put(mus,t0+q*b,f(rng.standard_normal(int(.12*sr))*np.exp(-T(.12)*38),1200,5000),.07,-.1)
ir=rng.standard_normal((int(1.6*sr),2))*np.exp(-T(1.6)*3.6)[:,None]
wet=np.stack([fftconvolve(f(mus[:,c],250),ir[:,c])[:len(mus)] for c in(0,1)],1);mus+=wet*.012
# bruitages
def whoosh(d=.5,a=300,c=2600):
    t=T(d);n=rng.standard_normal(len(t));e=np.sin(np.pi*np.clip(t/d,0,1))**2;return (f(n,a,c))*e
def splash(d=.9):
    t=T(d);return f(rng.standard_normal(len(t)),500,7000)*np.exp(-t*6)*np.minimum(1,t/.01)
def blub(w=400,d=.09):
    t=T(d);return np.sin(6.283*(w*t+w*2.2*t*t/d*.5))*np.sin(np.pi*t/d)**1.5
def drip():
    t=T(.14);return np.sin(6.283*(900*t+2600*t*t))*np.exp(-t*32)
def pop():
    t=T(.12);return np.sin(6.283*(210*t+500*np.exp(-t*60)/60))*np.exp(-t*32)+.6*rng.standard_normal(len(t))*np.exp(-t*160)
def ding(w=1320):
    t=T(1.1);return (np.sin(6.283*w*t)+.4*np.sin(6.283*w*2.76*t)*np.exp(-t*6))*np.exp(-t*4.5)
def bubs(t0,t1,n,g,lo=350,hi=1100):
    for x in rng.uniform(t0,t1,n):put(fx,x,blub(rng.uniform(lo,hi),rng.uniform(.04,.1)),g*rng.uniform(.4,1),rng.uniform(-.6,.6))
def amb(t0,t1,g):
    t=T(t1-t0);x=f(rng.standard_normal(len(t)),60,320)*(1+.35*np.sin(t*1.1));put(fx,t0,x*np.clip(t/.25,0,1)*np.clip((t1-t0-t)/.25,0,1),g)
for a,c in((0,8.95),(21.6,24.9),(30.65,39),(41,59.85),(68.25,81.3)):amb(a,c,.10)
put(fx,.05,splash(.7),.10);bubs(0,1,6,.10);put(fx,1.6,whoosh(1.4,200,1500),.12);put(fx,3.2,whoosh(1.2,150,900),.10)
put(fx,6.25,splash(.8),.24);bubs(6.2,7,8,.16);put(fx,8.3,splash(.5),.12)
put(fx,10.9,whoosh(.4),.12);put(fx,12.9,splash(.6),.16);bubs(12.8,14,14,.15);put(fx,14.75,ding(1568),.05)
put(fx,19.35,pop(),.22);put(fx,19.9,whoosh(1.7,300,2000),.14);put(fx,21.6,splash(.4),.08)
t=T(5.6);cl=np.zeros(len(t))
for k in range(0,int(5.6*9)):i=int(k/9*sr);n=int(.012*sr);cl[i:i+n]+=rng.standard_normal(len(cl[i:i+n]))*np.exp(-T(.012)[:len(cl[i:i+n])]*400)
put(fx,24.95,f(cl,800,5000),.10);put(fx,24.95,f(rng.standard_normal(len(t)),2500,6000),.008);put(fx,24.9,pop(),.10)
put(fx,30.65,splash(.8),.16);bubs(31,38.8,46,.11,220,700)
t=T(5);put(fx,32.4,np.sin(6.283*np.cumsum(np.linspace(130,62,len(t)))/sr)*np.clip(t/.8,0,1)*np.clip((5-t)/.8,0,1),.12)
for k in range(9):
    if k<5:put(fx,39.05+k*.45,f(rng.standard_normal(int(.2*sr)),200,1400)*np.exp(-T(.2)*16),.17);put(fx,39.05+k*.45,pop(),.10)
put(fx,40.7,splash(1.0),.22);bubs(40.8,42,16,.14);bubs(42,44,10,.08)
put(fx,44.3,whoosh(.4),.10);put(fx,45.65,ding(988),.07);put(fx,45.75,ding(1480),.05)
bubs(47.8,50.2,26,.14);put(fx,50.4,splash(1.1),.30)
for x in np.arange(50.9,53.2,.21):put(fx,x+rng.uniform(-.05,.05),drip(),.08,rng.uniform(-.4,.2))
for i,x in enumerate(np.arange(56,59.7,.16)):put(fx,x,ding(1200+rng.integers(0,5)*180)[:int(.25*sr)]*np.exp(-T(.25)*12),.022,rng.uniform(-.6,.6))
t=T(4.55);put(fx,59.85,f(rng.standard_normal(len(t)),250,1100)*(.55+.45*np.sin(6.283*.22*t-1))*np.clip(t/.3,0,1)*np.clip((4.55-t)/.2,0,1),.05)
e=np.exp(-((t-2.3)/1.3)**2);put(fx,59.85,(f(rng.standard_normal(len(t)),90,600)+.25*np.sin(6.283*(190*t-6*t*t)))*e,.13)
for x in np.arange(64.8,65.8,.09):put(fx,x,drip(),.03)
put(fx,65.88,pop(),.42);t=T(2.1);put(fx,65.9,f(rng.standard_normal(len(t)),3500,14000)*np.exp(-t*1.5),.13)
for x in np.arange(69,72.4,1.3):put(fx,x,splash(.25),.05)
put(fx,72.75,drip(),.12);put(fx,73.3,drip(),.07);put(fx,77.85,whoosh(.35),.08);put(fx,79.75,pop(),.10)
v,vs=sf.read('vo.wav');v=resample_poly(v,2,1);v=f(v,75);v=v+.22*f(v,2800,9000);v=np.concatenate([v,np.zeros(max(0,N-len(v)))])[:N]
env=np.sqrt(np.convolve(v**2,np.ones(2400)/2400,'same'));v=v/np.maximum(1,(env/.11))**.35;v/=abs(v).max()
duck=1-.55*np.clip(f(np.clip(env*14,0,1),None,3),0,1)
mus,fx=mus[:N],fx[:N];fade=np.clip((D-np.arange(N)/sr)/.35,0,1)[:,None]
m=v[:,None]*.80+(mus*.62*duck[:,None]+fx*1.0*(.45+.55*duck[:,None]))*fade
m=np.tanh(m*1.05);sf.write('mix.wav',(m/abs(m).max()*.93).astype(np.float32),sr)
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print('voix',r(v*.8),'mus',r(mus*.62*duck[:,None]),'fx',r(fx))
