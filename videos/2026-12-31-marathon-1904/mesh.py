import numpy as np,json
from skimage.measure import marching_cubes
J=dict(hips=(0,.92,0),chest=(0,1.16,0),head=(0,1.47,0))
for s,n in((1,'L'),(-1,'R')):
    J.update({'uarm'+n:(s*.19,1.37,0),'farm'+n:(s*.33,1.12,0),'hand'+n:(s*.45,.89,0),'thigh'+n:(s*.1,.88,0),'shin'+n:(s*.115,.48,0),'foot'+n:(s*.12,.09,0)})
B=list(J)
seg=dict(hips=((0,.86,0),(0,1.02,0)),chest=((0,1.16,0),(0,1.4,0)),head=((0,1.5,0),(0,1.75,0)))
for n in'LR':
    s=1 if n=='L' else -1
    seg.update({'uarm'+n:(J['uarm'+n],J['farm'+n]),'farm'+n:(J['farm'+n],J['hand'+n]),'hand'+n:(J['hand'+n],(s*.51,.78,0)),'thigh'+n:(J['thigh'+n],J['shin'+n]),'shin'+n:(J['shin'+n],J['foot'+n]),'foot'+n:(J['foot'+n],(s*.13,.05,.14))})
def dseg(P,a,b):
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1),t
def cap(a,b,r1,r2,sc=(1,1,1)):
    s=np.array(sc,float)
    def f(P):
        d,t=dseg(P/s,np.array(a)/s,np.array(b)/s);return (d-(r1+(r2-r1)*t))*s.min()
    return f
def ell(c,r):
    r=np.array(r,float)
    def f(P):
        q=(P-np.array(c))/r;k=np.linalg.norm(q,axis=-1);return (k-1)*r.min()*1.0
    return f
def su(fs,k):
    def f(P):
        d=fs[0](P)
        for g in fs[1:]:
            e=g(P);h=np.clip(.5+.5*(e-d)/k,0,1);d=e*(1-h)+d*h-k*h*(1-h)
        return d
    return f
def cut(f,*pl):
    def g(P):
        d=f(P)
        for n,o in pl: d=np.maximum(d,(P-np.array(o,float))@np.array(n,float))
        return d
    return g
out={}
def mesh(name,f,lo,hi,h,skin=None):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    v,fc,_,_=marching_cubes(f(P).astype(np.float32),0,spacing=(h,)*3);v=v+np.array(lo)
    e=h*.5;N=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    a,b,c=v[fc[:,0]],v[fc[:,1]],v[fc[:,2]]
    if (np.cross(b-a,c-a)*N[fc[:,0]]).sum()<0: fc=fc[:,::-1]
    o=dict(p=np.round(v,4).ravel().tolist(),n=np.round(N,3).ravel().tolist(),i=fc.ravel().tolist())
    if skin:
        W=np.stack([1/(np.maximum(dseg(v,*seg[b])[0]-dict(ches=.125,hips=.12,head=.1).get(b[:4],.045),0)+.03)**4 for b in skin],1);k=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,k,1);w/=w.sum(1)[:,None]
        ids=np.array([B.index(b) for b in skin])[k]
        if k.shape[1]<4: q=4-k.shape[1];ids=np.pad(ids,((0,0),(0,q)));w=np.pad(w,((0,0),(0,q)))
        o['si']=ids.ravel().tolist();o['sw']=np.round(w,3).ravel().tolist()
    out[name]=o;print(name,len(v))
both=lambda g:[g(1),g(-1)]
top=su([cap((0,1.0,0),(0,1.3,0),.15,.165,(1.12,1,.8)),cap((-.13,1.36,0),(.13,1.36,0),.085,.085),cap((0,1.38,0),(0,1.46,0),.085,.07)],.09)
arms=lambda s:su([cap((s*.18,1.37,0),(s*.33,1.12,0),.075,.062),cap((s*.33,1.12,0),(s*.44,.91,0),.062,.055)],.03)
sw=su([top]+both(arms),.05)
mesh('sweater',cut(sw,((0,-1,0),(0,.9,0)),((.42,-.9,0),(.44,.905,0)),((-.42,-.9,0),(-.44,.905,0))),(-.6,.82,-.25),(.6,1.6,.25),.016,['hips','chest']+[a+n for a in('uarm','farm') for n in'LR'])
mesh('collar',su([cap((0,1.45,0),(0,1.47,0),.082,.08)],.01),(-.15,1.3,-.15),(.15,1.62,.15),.011,['chest','head'])
leg=lambda s:su([cap((s*.09,.9,0),(s*.115,.48,0),.105,.075),cap((s*.115,.48,0),(s*.12,.12,0),.075,.06)],.04)
mesh('pants',cut(su([cap((-.06,.95,0),(.06,.95,0),.13,.13,(1,1,.9))]+both(leg),.05),((0,-1,0),(0,.13,0))),(-.3,.08,-.22),(.3,1.12,.22),.015,['hips','thighL','thighR','shinL','shinR'])
hand=lambda s:su([cap((s*.45,.9,0),(s*.475,.85,0),.036,.042,(1,1,1)),cap((s*.48,.83,.01),(s*.5,.765,.015),.036,.026),cap((s*.465,.85,.03),(s*.46,.8,.065),.018,.015)],.022)
mesh('hands',lambda P:np.minimum(hand(1)(P),hand(-1)(P)),(-.6,.7,-.1),(.6,.96,.12),.0085,['farmL','farmR','handL','handR'])
foot=lambda s:cut(su([cap((s*.12,.15,0),(s*.12,.09,0),.052,.055),cap((s*.12,.06,-.03),(s*.13,.05,.13),.055,.05)],.04),((0,-1,0),(0,.005,0)))
mesh('feet',lambda P:np.minimum(foot(1)(P),foot(-1)(P)),(-.25,-.02,-.14),(.25,.22,.24),.011,['shinL','shinR','footL','footR'])
hd=su([ell((0,1.66,0),(.15,.17,.155)),ell((0,1.585,.03),(.105,.085,.1))],.05)
hd=su([hd,ell((.152,1.64,-.005),(.022,.038,.028)),ell((-.152,1.64,-.005),(.022,.038,.028)),ell((0,1.635,.16),(.022,.022,.026)),cap((0,1.44,0),(0,1.55,0),.058,.06)],.02)
mesh('head',hd,(-.22,1.4,-.22),(.22,1.88,.22),.011,['head'])
hr=su([ell((0,1.695,-.02),(.165,.165,.165)),ell((.05,1.81,.09),(.08,.045,.07)),ell((-.06,1.82,.07),(.09,.045,.08))],.04)
def hair(P):
    d=hr(P);d=np.maximum(d,-(ell((0,1.60,.13),(.142,.135,.13))(P)));return np.maximum(d,-(P@np.array([0,1,-.75])-1.60))
mesh('hair',hair,(-.24,1.4,-.25),(.24,1.95,.24),.011,['head'])
mesh('stache',su([cap((0,1.604,.15),(.05,1.588,.137),.014,.01),cap((0,1.604,.15),(-.05,1.588,.137),.014,.01)],.01),(-.1,1.55,.1),(.1,1.65,.2),.005,['head'])
sl=lambda s:cap((s*.18,1.37,0),(s*.33,1.12,0),.07,.056)
def mcut(f,s_):
    def g(P): return f(P)
    return g
vest=su([top]+both(lambda s:cap((s*.17,1.375,0),(s*.235,1.27,0),.082,.08)),.05)
mesh('vest',cut(vest,((0,-1,0),(0,.93,0))),(-.4,.85,-.25),(.4,1.6,.25),.015,['hips','chest','uarmL','uarmR'])
skarm=lambda s:cut(su([cap((s*.19,1.36,0),(s*.33,1.12,0),.066,.053),cap((s*.33,1.12,0),(s*.45,.9,0),.053,.04)],.03))
mesh('armsk',lambda P:np.minimum(skarm(1)(P),skarm(-1)(P)),(-.6,.82,-.12),(.6,1.46,.12),.013,['chest']+[a+n for a in('uarm','farm','hand') for n in'LR'])
sleg=lambda s:cap((s*.09,.9,0),(s*.115,.46,0),.115,.1)
mesh('shorts',cut(su([cap((-.06,.96,0),(.06,.96,0),.137,.135,(1,1,.9))]+both(sleg),.05),((0,-1,0),(0,.54,0))),(-.32,.48,-.24),(.32,1.14,.24),.014,['hips','thighL','thighR'])
skleg=lambda s:su([cap((s*.112,.6,0),(s*.115,.48,0),.07,.066),cap((s*.115,.48,0),(s*.12,.12,0),.066,.045)],.03)
mesh('legsk',lambda P:np.minimum(skleg(1)(P),skleg(-1)(P)),(-.24,.04,-.13),(.24,.92,.13),.013,['thighL','thighR','shinL','shinR'])
# fish: nose +x, length ~1
bd=su([ell((0,0,0),(.42,.2,.13)),ell((.2,-.02,0),(.24,.17,.13)),cap((-.3,0,0),(-.45,0,0),.09,.045)],.08)
bd=su([bd,cap((.42,-.03,-.05),(.42,-.03,.05),.022,.022),cap((.41,-.075,-.045),(.41,-.075,.045),.025,.025)],.02)
mesh('fishbody',bd,(-.58,-.3,-.2),(.52,.3,.2),.016)
tail=su([cap((-.42,0,0),(-.6,.15,0),.05,.02,(1,1,.3)),cap((-.42,0,0),(-.6,-.15,0),.05,.02,(1,1,.3)),cap((-.45,0,0),(-.57,0,0),.06,.05,(1,1,.3))],.05)
fin=su([cap((.12,.17,0),(-.05,.27,0),.03,.03,(1,1,.4)),cap((-.05,.25,0),(-.25,.15,0),.04,.03,(1,1,.4)),cap((.05,-.15,0),(-.08,-.24,0),.04,.02,(1,1,.4))],.05)
mesh('fishtail',tail,(-.7,-.25,-.06),(-.3,.25,.06),.009);mesh('fishfins',fin,(-.35,-.32,-.06),(.25,.34,.06),.009)
json.dump(dict(bones=B,J=J,m=out),open('mesh.json','w'))
