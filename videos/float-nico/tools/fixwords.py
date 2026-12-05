# fixes whisper spellings so captions match the script (onomatopoeia etc.)
import json, re
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
FIX = {"Wush,": "Whoosh!", "Boying,": "Boing!", "Ding,": "Ding!", "away.": "away!"}
for w in W:
    x = w["w"].strip()
    x = FIX.get(x, x)
    w["w"] = x
json.dump(W, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"].strip() for w in W))
