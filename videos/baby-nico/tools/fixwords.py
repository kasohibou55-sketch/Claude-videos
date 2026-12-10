# fixes whisper spellings so captions match the script (onomatopoeia etc.)
import json
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
FIX = {"lips": "lip", "Bunk!": "Bonk!", "bunk!": "Bonk!", "Achoo,": "Achoo!", "achoo!": "Achoo!"}
out = []
for w in W:
    x = w["w"].strip(); w["w"] = FIX.get(x, x); out.append(w)
json.dump(out, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"] for w in out))
