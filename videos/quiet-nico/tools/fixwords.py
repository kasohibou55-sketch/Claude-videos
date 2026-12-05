# fixes whisper spellings so captions match the script (onomatopoeia etc.)
import json
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
FIX = {"Shhh.": "Shhh!", "Shhh,": "Shhh!", "pot.": "pot!", "this.": "this:", "today,": "today.", "tonight?": "tonight."}
out = []
for i, w in enumerate(W):
    x = w["w"].strip(); x = FIX.get(x, x)
    if x.lower().startswith("ooh"): continue
    w["w"] = x; out.append(w)
json.dump(out, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"] for w in out))
