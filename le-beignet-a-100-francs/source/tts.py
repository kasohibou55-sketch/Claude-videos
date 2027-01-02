import json,wave,subprocess
from piper_tts import PiperVoice,SynthesisConfig
V={k:PiperVoice.load(f"../voices/fr_FR-{k}-medium.onnx") for k in("siwis","tom","upmc")}
C={"Nadia":("siwis",None,1.0,1.0),"Steeve":("upmc",1,.92,1.06),"Basile":("tom",None,1.08,.86)}
for l in json.load(open("lines.json")):
    k,s,ls,p=C[l["who"]]
    with wave.open("v/r.wav","wb") as w: V[k].synthesize_wav(l["t"],w,syn_config=SynthesisConfig(speaker_id=s,length_scale=ls))
    subprocess.run(["ffmpeg","-v","error","-y","-i","v/r.wav","-af",f"aresample=44100,rubberband=pitch={p},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-2,aresample=44100","-ac","1",f"v/{l['id']}.wav"],check=True)
