import soundfile as sf,numpy as np,json,re,difflib
from kokoro_onnx import Kokoro
k=Kokoro("../tts/k.onnx","../tts/v.bin")
L=[("Four runners.",.18),("One takes a car.",.12),("One takes rat poison.",.12),("One takes a nap.",.12),("And one meets a dog. Place your bet.",.45),
("It's the Olympic marathon, in Saint Louis, nineteen oh four. It's ninety degrees, and the road is pure dust.",.25),
("There's barely any water, because the organizer wants to see what thirst does to people.",.4),
("At mile nine, Fred Lorz gets cramps. So he climbs into a car, and waves at everyone he passes.",.4),
("Felix Carvajal is a mailman from Cuba, running in cut-off trousers. He's hungry, so he grabs some apples.",.2),
("They're rotten.",.3),("He lies down, and falls asleep.",.55),
("Len Taunyane is running well, until a dog decides to race him. Some say it chased him a mile off the road.",.4),
("Meanwhile, the car breaks down. So Lorz jogs into the stadium first, and the crowd goes crazy.",.3),
("He's about to get his prize, when somebody mentions the car.",.55),
("That leaves Thomas Hicks. His trainers give him egg whites, brandy, and strychnine. That's rat poison.",.25),
("He starts seeing things. They hold him up, and his legs just keep going.",.6),
("Okay, check your ticket.",.3),("The car? Disqualified.",.25),("The dog? Ninth.",.25),("The rat poison? Gold medal.",.45),
("And the nap? Fourth. He slept in the middle of the Olympics, and still beat almost everybody.",.45),
("Now, the car and the poison are well documented. The apples and the dog might be legends.",.35),
("I've decided to believe in the apples.",.6)]
sr=24000;out=[np.zeros(int(.1*sr))];t=.1;cues=[]
for l,g in L:
    a,_=k.create(l.replace("Taunyane","Taw-nyah-neh").replace("Lorz","Lorts").replace("Carvajal","Carva-hall"),voice="am_puck",speed=1.14,lang="en-us")
    nz=np.where(abs(a)>.01)[0];a=a[max(0,nz[0]-500):nz[-1]+1300];cues.append([round(t,2),round(t+len(a)/sr,2),l]);out+=[a,np.zeros(int(g*sr))];t+=(len(a)+int(g*sr))/sr
w=np.concatenate(out);w=w/abs(w).max()*.9;sf.write("vo.wav",w.astype(np.float32),sr)
b=np.interp(np.arange(0,len(w),1.5),np.arange(len(w)),w).astype(np.float32)
from faster_whisper import WhisperModel
hy=[]
for s in WhisperModel("small.en",device="cpu",compute_type="int8").transcribe(b,word_timestamps=True)[0]:
    for x in s.words: hy.append([x.word.strip(),float(x.start),float(x.end)])
print(' '.join(h[0] for h in hy))
n=lambda x:re.sub(r"[^a-z0-9]","",x.lower());res=[]
for a,z,l in cues:
    toks=l.split();H=[h for h in hy if a-.25<=(h[1]+h[2])/2<=z+.25];sm=difflib.SequenceMatcher(None,[n(x) for x in toks],[n(h[0]) for h in H],False);st=[None]*len(toks)
    for i,j,c in sm.get_matching_blocks():
        for q in range(c):st[i+q]=H[j+q][1]
    st[0]=a;ln=[len(x)+1 for x in toks];i=0
    while i<len(toks):
        if st[i] is None:
            j=i
            while j<len(toks) and st[j] is None:j+=1
            s0=st[i-1];s1=st[j] if j<len(toks) else z;tot=sum(ln[i-1:j]);acc=ln[i-1]
            for q in range(i,j):st[q]=s0+(s1-s0)*acc/tot;acc+=ln[q]
            i=j
        i+=1
    for i,x in enumerate(toks):res.append([x,round(max(st[i],a),2),round(st[i+1] if i+1<len(toks) else z,2)])
json.dump(res,open("words.json","w"));json.dump(cues,open("cues.json","w"))
for c in cues:print(*c)
print(t)
