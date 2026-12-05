# fixes whisper spellings so captions match the script (¡Hus! -> Huss! etc.)
import json, re
p = "vo/vo.words.json"; W = json.load(open(p, encoding="utf8"))
FIX = {"Dríbla": "Dribla", "buffanda": "bufanda", "triple": "triples", "mire": "miré", "ves": "ve", "vela": "ve la", "donde": "¿dónde", "10": "diez", "50": "cincuenta"}
for w in W:
    x = w["w"].strip()
    if re.fullmatch(r"¡?[Hh]u[sz]+[!.,]?", x): x = "Huss!"
    x = FIX.get(x, x)
    w["w"] = x
json.dump(W, open(p, "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(w["w"].strip() for w in W))
