# fixes whisper spellings so captions match the script (onomatopoeia etc.)
import json
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
FIX = {"Ding,": "Ding!", "ding,": "Ding!", "ding.": "Ding!", "Ding.": "Ding!", "29.": "twenty-nine.", "this.": "this:", "grandma": "Grandma", "grandma.": "Grandma.", "grandma,": "Grandma,", "delicious.": "delicious!"}
out = []
for i, w in enumerate(W):
    x = w["w"].strip(); x = FIX.get(x, x)
    w["w"] = x; out.append(w)
json.dump(out, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"] for w in out))
