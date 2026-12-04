# fixes whisper spellings so captions match the script (huzz -> Huss etc.)
import json, re
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
for w in W:
    x = w["w"]
    x = re.sub(r"(?i)^huzz", lambda m: "Huss" if m.group(0)[0].isupper() or True else "huss", x)
    x = re.sub(r"(?i)^hussez", "husses", x)
    if x.lower().startswith("huss") and x.lower().startswith("husses") is False and x.lower().rstrip(",.!?") == "huss": x = "Huss" + ("!" if not x.endswith((",", ".")) else "!")
    if x.startswith("Huss") and x.rstrip("!,.") == "Hussing": x = "hussing" + x[7:]
    if x == "tops": x = "pops"
    if x == "beg": x = "begged"
    w["w"] = x
json.dump(W, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"] for w in W))
