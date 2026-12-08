# fixes whisper spellings so captions match the script (onomatopoeia etc.)
import json
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
FIX = {"says,": "says:", "sunny": "Sunny", "island.": "Island.", "island": "Island", "day.": "Day.", "beat.": "beeped.", "alert.": "alert:", "Last": "last", "Knock,": "Knock!", "knock.": "Knock!", "knock,": "Knock!"}
out = []
for i, w in enumerate(W):
    x = w["w"].strip()
    if x == "he" and i + 1 < len(W) and W[i + 1]["w"].strip() == "go,": w["w"] = "NICO,"; w["e"] = W[i + 1]["e"]; out.append(w); continue
    if x == "go," and out and out[-1]["w"] == "NICO,": continue
    x = FIX.get(x, x); w["w"] = x; out.append(w)
# "There is no island." keeps lowercase island
for i, w in enumerate(out):
    if w["w"] in ("Island.",) and i > 0 and out[i - 1]["w"] == "no": w["w"] = "island."
json.dump(out, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"] for w in out))
