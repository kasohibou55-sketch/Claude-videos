import soundfile as sf,numpy as np,json
from kokoro_onnx import Kokoro
k=Kokoro("k.onnx","v.bin")
L=["There's a hole in the floor of this hotel room. And the room is at the bottom of a lagoon.",
"No door. No lid. So why isn't everybody wet?",
"Try this in your kitchen. Take a glass, turn it upside down, and push it into the sink.",
"The inside stays dry. The air was there first, and it has nowhere to go.",
"This room is that glass, with a bed in it. It's called Jules' Undersea Lodge, in Florida.",
"In the seventies, it was a lab. Scientists lived in it, on the seafloor near Puerto Rico.",
"But the glass trick has a flaw. Push it deeper, and the water climbs. The sea is squeezing your air. Ten meters down, it's half the size.",
"So pumps keep sending air down, until the air pushes exactly as hard as the sea.",
"It's a tie. And the tie happens right here, at the hole.",
"That's the door. It's made of air. You swim up through it, and you're in the lobby, dripping on the floor.",
"The price is hidden in your body. All night, you breathe squeezed air, and extra nitrogen soaks into you.",
"So after a night down here, wait a full day before you fly. Go up too fast, and that gas can fizz, like a soda you just opened.",
"You'd think the hole is the scary part. I think it's the best thing in the room.",
"It's a gauge. If the water sits still, the tie is holding.",
"So don't watch the fish. Watch the hole. Flat water means good night."]
out=[];cues=[];t=0.15;out.append(np.zeros(int(.15*24000)))
for i,l in enumerate(L):
    a,sr=k.create(l,voice="am_michael",speed=1.12,lang="en-us")
    nz=np.where(abs(a)>.01)[0];a=a[max(0,nz[0]-600):nz[-1]+1500]
    g=.32 if i not in(1,3,8) else .5
    cues.append(dict(i=i,start=round(t,3),end=round(t+len(a)/sr,3),text=l));out+= [a,np.zeros(int(g*sr))];t+=len(a)/sr+int(g*sr)/sr
w=np.concatenate(out);w=w/abs(w).max()*.9;sf.write("vo.wav",w.astype(np.float32),24000);json.dump(cues,open("cues.json","w"),indent=0)
for c in cues: print(c['start'],c['end'],c['text'][:50])
print(t)
from faster_whisper import WhisperModel
b=np.interp(np.arange(0,len(w),1.5),np.arange(len(w)),w).astype(np.float32)
ws=[]
for s in WhisperModel("small.en",device="cpu",compute_type="int8").transcribe(b,word_timestamps=True)[0]:
    for x in s.words: ws.append([x.word.strip(),round(float(x.start),2),round(float(x.end),2)])
json.dump(ws,open("words.json","w"));print(' '.join(x[0] for x in ws))
