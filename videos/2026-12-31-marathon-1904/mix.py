import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
sr=48000;D=74.4;N=int(D*sr);rng=np.random.default_rng(8)
f=lambda x,lo=None,hi=None:sosfilt(butter(2,[lo,hi] if lo and hi else (lo or hi),'band' if lo and hi else('high' if lo else 'low'),fs=sr,output='sos'),x)
mus=np.zeros((N+sr*4,2));fx=np.zeros((N+sr*4,2))
def put(b,t,x,g=1,p=0):
    i=int(t*sr)
    if i<0 or i>=len(b):return
    x=x[:len(b)-i];b[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2);b[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)
T=lambda d:np.arange(int(d*sr))/sr
hz=lambda m:440*2**((m-69)/12)
nz=lambda d:rng.standard_normal(int(d*sr))
C={}
def pno(m,d=.6):
    if (m,d) in C:return C[m,d]
    t=T(d);x=0
    for det in(-.07,.06):
        w=hz(m+det)
        for n in range(1,9):
            fr=w*n*np.sqrt(1+.0005*n*n)
            if fr<15000:x=x+np.sin(6.283*fr*t+n*1.3)*np.exp(-t*(3+n*1.4))/n**1.25
    x=x*np.minimum(1,t/.002)*np.clip((d-t)/.05,0,1);x[:700]+=f(nz(.05),500,3000)[:700]*np.exp(-np.arange(700)/120)*.25
    C[m,d]=x;return x
def tuba(m,d=.32):
    t=T(d);w=hz(m);return np.tanh(1.8*(np.sin(6.283*w*t)+.4*np.sin(12.566*w*t)))*np.minimum(1,t/.02)*np.clip((d-t)/.08,0,1)
bpm=104;b=60/bpm;bar=2*b;s16=b/4
# stride original : 16 mesures, syncopes 3-3-2
CH=[(48,[60,64,67]),(48,[60,64,67]),(45,[57,61,64,67]),(45,[57,61,64,67]),(50,[57,60,62,66]),(43,[59,62,65]),(48,[60,64,67]),(43,[59,62,65]),
    (41,[60,65,69]),(42,[60,63,66,69]),(43,[60,64,67]),(45,[57,61,64,67]),(50,[57,60,62,66]),(43,[59,62,65,67]),(48,[60,64,67]),(48,[60,64,67])]
MO=[[(0,76),(1,79),(3,84),(4,79),(6,76),(7,79)],[(0,81),(1,79),(3,76),(5,74),(6,72)],[(0,73),(1,76),(3,81),(4,79),(6,76),(7,73)],[(1,76),(3,79),(4,81),(6,79)],
[(0,78),(1,81),(3,84),(4,81),(6,78),(7,74)],[(0,77),(2,74),(3,71),(5,74),(6,77)],[(0,76),(1,72),(3,67),(4,72),(6,76)],[(0,74),(2,79),(4,83),(6,79)],
[(0,81),(1,84),(3,81),(4,77),(6,81)],[(0,81),(1,84),(3,87),(4,84),(6,81)],[(0,79),(1,84),(3,88),(4,84),(6,79)],[(0,85),(1,81),(3,79),(5,76)],
[(0,78),(1,81),(3,84),(5,81),(6,78)],[(0,77),(1,79),(3,83),(5,79),(6,77)],[(0,76),(1,79),(3,84),(6,79)],[(0,84),(4,72)]]
stop=[(29.4,31.5),(45.75,47.0)];slow=(46.9,55.8)
for k in range(int(D/bar)+1):
    t0=k*bar;r,ch=CH[k%16];q=any(a<=t0<z for a,z in stop)
    if q or t0>71.4:continue
    dz=slow[0]<t0<slow[1];drum=(6.2<t0<29.4) or (31.5<t0<45.7) or t0>57
    for h in(0,1):
        put(mus,t0+h*b,pno(r-12 if h==0 else (r-5 if r>43 else r-12+7),.5),.16);put(mus,t0+h*b,tuba(r-12 if r>40 else r),.11)
        for m in ch:put(mus,t0+(h+.5)*b,pno(m,.22),.055,-.25)
    if t0>4.9 or t0<1:
        for j,(s,m) in enumerate(MO[k%16]):
            m2=m-(12 if 57<t0<62 else 0)+(int(6*np.sin(j+k)>4) if dz else 0)
            tt=t0+s*s16+(.02*np.sin(t0*3+j) if dz else 0)
            put(mus,tt,pno(m2,.5),.12,.2)
            if k%16>=8 or t0>62:put(mus,tt,pno(m2-12,.4),.05,.2)
    if drum:
        for h in range(8):
            put(mus,t0+h*s16,f(nz(.05)*np.exp(-T(.05)*110),4500),[.05,.012,.03,.02,.05,.012,.035,.02][h],.35)
        for h in(.5,1.5):put(mus,t0+h*b,f(nz(.09)*np.exp(-T(.09)*45),900,4500),.09,.1)
t=T(1.2)
for m in(48,60,64,67,72,84):put(mus,71.45,pno(m,2.6),.09)
ir=nz(1.0)[:,None]*np.exp(-T(1.0)*6)[:,None];ir=np.concatenate([ir,nz(1.0)[:,None]*np.exp(-T(1.0)*6)[:,None]],1)
mus+=np.stack([fftconvolve(f(mus[:,c],250),ir[:,c])[:len(mus)] for c in(0,1)],1)*.010
# bruitages
def whoosh(d=.35,a=300,c=2600):
    t=T(d);return f(nz(d),a,c)[:len(t)]*np.sin(np.pi*t/d)**2
def pop():
    t=T(.12);return np.sin(6.283*(260*t+500*np.exp(-t*60)/60))*np.exp(-t*32)+.4*nz(.12)*np.exp(-t*160)
def ding(w=1320):
    t=T(1.1);return (np.sin(6.283*w*t)+.4*np.sin(6.283*w*2.76*t)*np.exp(-t*6))*np.exp(-t*4.5)
def stampx():
    t=T(.25);return np.sin(6.283*(70*t+20*np.exp(-t*40)/6))*np.exp(-t*18)+.5*f(nz(.25),300,3000)*np.exp(-t*50)
def horn(d=.3):
    t=T(d);w=300-30*t/d;x=np.sign(np.sin(6.283*w*t))*.4+np.sin(6.283*w*2*t)*.5;return f(x*np.minimum(1,t/.02)*np.clip((d-t)/.06,0,1),350,2600)
def bark(w=420):
    t=T(.17);p=6.283*np.cumsum(w*(1+.7*np.sin(np.pi*t/.17)))/sr;x=sum(np.sin(n*p)/n for n in range(1,7))+.7*f(nz(.17),600,3000);return np.tanh(1.5*x)*np.sin(np.pi*np.clip(t/.17,0,1))**.7
def step():
    return f(nz(.07),150,1300)*np.exp(-T(.07)*55)
def steps(a,z,fq,g,n=1):
    for i in range(n):
        for x in np.arange(a+rng.random()*.1,z,1/(2*fq)*(1+.03*i)):put(fx,x+rng.uniform(-.01,.01),step(),g*rng.uniform(.6,1),rng.uniform(-.5,.5))
def engine(a,z,g):
    t=T(z-a);x=np.zeros(len(t))
    for q in np.arange(0,z-a,1/13):
        i=int((q+rng.uniform(0,.008))*sr);p=np.exp(-T(.06)*60)*np.sin(6.283*75*T(.06))+.3*nz(.06)*np.exp(-T(.06)*90);p=p[:max(0,len(x)-i)];x[i:i+len(p)]+=p
    put(fx,a,f(x,50,1800)*np.clip(t/.4,0,1)*np.clip((z-a-t)/.3,0,1),g)
def crowd(a,z,g,rise=.5):
    t=T(z-a);x=0
    for lo,hi in((300,700),(700,1500),(1500,3000)):x=x+f(nz(z-a),lo,hi)*(1+.4*np.sin(t*rng.uniform(3,7)+rng.random()*6))
    e=np.clip(t/rise,0,1)*np.clip((z-a-t)/.12,0,1);put(fx,a,x*e,g,-.2)
    for q in np.arange(a+rise,z-.3,.22):
        w=rng.uniform(500,1100);tt=T(.35);put(fx,q,np.sin(6.283*np.cumsum(w*(1+.25*np.sin(np.pi*tt/.35)))/sr)*np.sin(np.pi*tt/.35),g*.16,rng.uniform(-.7,.7))
def boing(up=0):
    t=T(.4);w=np.linspace(180,620,len(t)) if up else np.linspace(620,150,len(t));return np.sin(6.283*np.cumsum(w*(1+.06*np.sin(t*70)))/sr)*np.exp(-t*4)*np.clip((.4-t)/.05,0,1)
for x in(1.3,2.15,3.4):put(fx,x,pop(),.20)
for x in(.95,1.95,3.15,4.25,5.15):put(fx,x-.03,whoosh(.28),.09)
put(fx,1.45,horn(.18),.10);put(fx,4.72,bark(),.13);put(fx,4.95,bark(460),.12)
t=T(.25);put(fx,6.12,(nz(.25)*np.exp(-t*30)+np.sin(6.283*90*t)*np.exp(-t*22)),.22)
steps(6.3,12,2.6,.05,4);steps(12.3,16.3,2.1,.05,2);steps(16.5,18,2.2,.07);engine(17.3,22.15,.20);put(fx,18.75,horn(),.14);put(fx,19.1,horn(),.12);steps(19,22.1,2.4,.03,3)
steps(22.3,26.1,2.5,.09);put(fx,26.65,pop(),.12);put(fx,27.65,f(nz(.16),1200,6000)*np.exp(-T(.16)*26),.18);put(fx,28.6,boing(),.14)
t=T(3);bz=np.sin(6.283*np.cumsum(215+14*np.sin(t*9)+9*np.sin(t*23))/sr);put(fx,27.3,f(np.tanh(bz*4),200,2500)*(.6+.4*np.sin(t*5))*np.sin(np.pi*t/3),.022,.3)
put(fx,29.95,stampx(),.16)
for a in(30.3,31.0):t=T(.55);put(fx,a,f(nz(.55),120,700)*np.sin(np.pi*t/.55)**2*(1+.6*np.sin(6.283*28*t)),.10)
steps(31.5,33,2.5,.09);steps(33,38,3.3,.09);steps(33,38,6.2,.035)
for x in(33.3,33.55,34.3,34.5,35.4,35.9,36.1,37.0,37.25):put(fx,x,bark(rng.uniform(390,470)),.12,-.3)
engine(38.05,38.5,.2);put(fx,38.45,stampx(),.25);t=T(1.2);put(fx,38.5,f(nz(1.2),2500,9000)*np.exp(-t*2),.07)
steps(39.7,43.4,2.6,.05);crowd(39.7,43.5,.16,1.1);crowd(43.5,45.75,.09,.1)
put(fx,45.75,boing(),.16);put(fx,45.95,stampx(),.26)
steps(46.9,52.1,1.5,.05,3)
for x in(49.15,49.95,50.75):put(fx,x,pop(),.2)
crowd(52.2,56.1,.06);t=T(3.6);put(fx,52.3,np.sin(6.283*np.cumsum(330+90*np.sin(t*3))/sr)*np.sin(np.pi*t/3.6),.05)
steps(52.3,56,2,.04)
for x in(58.2,59.6,61.0,62.55,63.9,68.55,70.9):put(fx,x+.1,stampx(),.24)
put(fx,61.05,ding(1568),.07);put(fx,61.15,ding(1976),.05);crowd(62.6,66.4,.10,.5)
for x in(66.65,67.45,69.25,69.95):put(fx,x,pop(),.14)
put(fx,72.95,ding(2093),.05)
v,_=sf.read('vo.wav');v=resample_poly(v,2,1);v=f(v,80);v=v+.2*f(v,2800,9000);v=np.concatenate([v,np.zeros(max(0,N-len(v)))])[:N]
env=np.sqrt(np.convolve(v**2,np.ones(2400)/2400,'same'));v=v/np.maximum(1,(env/.11))**.35;v/=abs(v).max()
duck=1-.6*np.clip(f(np.clip(env*14,0,1),None,3),0,1)
mus,fx=mus[:N],fx[:N];fade=np.clip((D-np.arange(N)/sr)/.4,0,1)[:,None]
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
gm=10**((-27.5-rms(mus*duck[:,None]))/20)
m=v[:,None]*.80+(mus*gm*duck[:,None]+fx*.9*(.45+.55*duck[:,None]))*fade
m=np.tanh(m*1.05);sf.write('mix.wav',(m/abs(m).max()*.93).astype(np.float32),sr)
print('voix',rms(v*.8),'mus',rms(mus*gm*duck[:,None]),'fx',rms(fx))
