# fixes whisper spellings so captions match the script (onomatopoeia etc.)
import json
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
FIX = {"drop.": "drop!", "Knock,": "Knock!", "knock.": "Knock!", "pop": "Pop!", "sunshine.": "Sunshine!", "park.": "park!", "boat.": "boat!"}
for i, w in enumerate(W):
    x = w["w"].strip(); x = FIX.get(x, x)
    if x == "he" and 44.5 < w["s"] < 45.5: x = "we"
    if x == "So" and 44 < w["s"] < 45.5: x = "So"
    w["w"] = x
json.dump(W, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"] for w in W))
