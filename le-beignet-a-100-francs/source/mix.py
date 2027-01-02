import json,wave,numpy as np
T=json.load(open('timeline.json'));SR=44100;N=int(T['dur']*SR)+SR;rng=np.random.default_rng(3)
def rd(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
voice=np.zeros(N);mus=np.zeros(N);fx=np.zeros(N)
def add(b,t,x,g=1.):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*g
S={s['id']:s for s in T['segs']}
for s in T['segs']: add(voice,s['s'],rd(f"v/{s['id']}.wav"))
tt=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def mar(m,d=.5):t=tt(d);return(np.sin(2*np.pi*f(m)*t)+.35*np.sin(2*np.pi*f(m)*4*t)*np.exp(-t*25))*np.exp(-t*8)
def bass(m,d=.35):t=tt(d);x=np.sin(2*np.pi*f(m)*t);return np.tanh(2*x)*np.exp(-t*5)
t=tt(.25);kick=np.sin(2*np.pi*(50*t+9*(1-np.exp(-t*30))))*np.exp(-t*14)
t=tt(.05);shk=rng.standard_normal(len(t))*np.exp(-t*80);shk=np.diff(shk,prepend=0)
t=tt(.15);clap=np.diff(rng.standard_normal(len(t)),prepend=0)*np.exp(-t*28)
bar=60/104*4;st=bar/16
A=[(57,60,64),(53,57,60),(48,52,55),(55,59,62)];B=[(50,53,57),(57,60,64),(52,55,59),(57,60,64)]
quiet=[(S['a8']['s'],S['a9']['e']+.3),(S['b4']['s'],S['c1']['s'])]
pat=[0,3,6,8,11,14];n=0
while n*st<T['dur']:
    x=n*st;k=n%16;b=n//16;low=any(a<=x<e for a,e in quiet)
    ch=(B if S['b1']['a']<=x<S['c1']['a'] else A)[b%4]
    if k in pat:
        i=pat.index(k);add(mus,x,mar(ch[(i+b)%3]+12+(12 if i==3 and b%2 else 0)),.16)
    if not low:
        if k in(0,8,10):add(mus,x,kick,.5)
        if k in(0,3,6,11):add(mus,x,bass(ch[0]-12),.17)
        if k in(4,12):add(mus,x,clap,.07)
        add(mus,x,shk,.05 if k%2 else .09)
    n+=1
def whoosh(d=.45):
    t=tt(d);z=np.cumsum(rng.standard_normal(len(t)));z-=np.convolve(z,np.ones(60)/60,'same');return z/abs(z).max()*np.sin(np.pi*t/d)**2
def ding(m=88):t=tt(1);return(np.sin(2*np.pi*f(m)*t)+.5*np.sin(2*np.pi*f(m)*2.76*t))*np.exp(-t*6)
def boom():t=tt(1.2);return np.tanh(2.5*np.sin(2*np.pi*(38*t+10*(1-np.exp(-t*12)))))*np.exp(-t*3.5)
def pop():t=tt(.1);return np.sin(2*np.pi*(300*t+2500*t*t))*np.exp(-t*30)
for c in T['cards']:add(fx,c['a']-.1,whoosh(),.5);add(fx,c['a']+.15,ding(84),.14)
add(fx,.02,boom(),.35);add(fx,.35,pop(),.2)
c=S['c1']['a'];r=tt(1.2);roll=rng.standard_normal(len(r))*(.5+.5*np.sign(np.sin(2*np.pi*17*r)))*(r/1.2)**1.5;roll=np.convolve(roll,np.ones(30)/30,'same')
add(fx,c,roll,.5);add(fx,c+.75,whoosh(.6),.5);add(fx,c+1.35,boom(),.6);add(fx,c+1.4,ding(81),.16)
add(fx,S['a9']['a'],boom(),.4);add(fx,S['c2']['a'],boom(),.35)
add(fx,S['a4']['s']+.5,ding(91),.13)
for i in range(14):add(fx,S['c5']['s']+.5+i*.12,pop(),.07)
for d in(2.7,3.25):add(fx,S['c5']['s']+d,pop(),.25)
for i,m in enumerate((72,76,79,84)):add(fx,S['c6']['s']+1.2+i*.09,ding(m),.13)
add(fx,S['c7']['s']+.3,ding(93),.1);add(fx,S['d3']['e']+.3,pop(),.25)
e=np.sqrt(np.convolve(voice**2,np.ones(6000)/6000,'same'));duck=1-.55*np.clip(e/.06,0,1);duck=np.convolve(duck,np.ones(4000)/4000,'same')
m=voice*.95+mus*.62*duck+fx*.7;L=int(T['dur']*SR);m=m[:L];m[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))
m=np.tanh(m*1.05)*.93
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes())
