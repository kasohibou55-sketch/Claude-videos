# lists every shot start (same cue logic as index.tpl) and prints snapshot times (mid-shot) in batches of 7
import json, re, sys, unicodedata
W = json.load(open("vo/vo.words.json", encoding="utf8")); OFF = 0.15
def norm(s):
    s = unicodedata.normalize("NFD", s); s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9']", "", s.replace("’", "'").lower())
def c(word, n=1):
    k = 0
    for w in W:
        if norm(w["w"]) == word:
            k += 1
            if k == n: return w["s"] + OFF
    raise SystemExit(f"cue {word} {n}")
src = open("assets/ep.js", encoding="utf8").read()
starts = [0.0]
for m in re.finditer(r'^S\(c\("([^"]+)"(?:,\s*(\d+))?\)\s*-\s*([\d.]+)', src, re.M): starts.append(c(m.group(1), int(m.group(2) or 1)) - float(m.group(3)))
for m in re.finditer(r'^for \(const \[k, (?:w, )?n\] of (\[\[.*?\]\]\)) S\(c\(("[^"]+"|w), n\) - ([\d.]+)', src, re.M):
    for it in json.loads(m.group(1)[:-1].replace("'", '"')):
        word = m.group(2).strip('"') if m.group(2) != "w" else it[1]; n = it[-1]; starts.append(c(word, n) - float(m.group(3)))
for m in re.finditer(r'^for \(const \[n, cam\] of \[(.*?)\]\) S\(c\("(\w+)", n\) - ([\d.]+)', src, re.M):
    for n in re.findall(r'\[(\d+), \{', m.group(1)): starts.append(c(m.group(2), int(n)) - float(m.group(3)))
starts.sort(); DUR = json.load(open("tools/timing.json"))["DUR"]
mids = [round((a + b) / 2, 2) for a, b in zip(starts, starts[1:] + [DUR])]
print(len(starts), "shots"); 
for i in range(0, len(mids), 7): print(",".join(str(x) for x in mids[i:i + 7]))
