# tools/parts.py — splits the render into 3 projects parts/p1..p3 (each < 2 h to render). usage: python tools/parts.py
import json, os, re, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = json.load(open(os.path.join(R, "tools/timing.json")))["DUR"]
src = open(os.path.join(R, "index.html"), encoding="utf8").read()
cuts = [0, 21.5, 43.0, DUR]
for k in range(3):
    d = os.path.join(R, "parts", f"p{k+1}"); os.makedirs(d, exist_ok=True)
    L = round(cuts[k + 1] - cuts[k], 4)
    s = re.sub(r'\s*<audio id="mix"[^>]*></audio>', "", src)
    s = re.sub(r'data-duration="[0-9.]+"', f'data-duration="{L:.4f}"', s)
    s = s.replace("<script>\n      window.EP", f"<script>\n      window.T0 = {cuts[k]:.6f};\n      window.EP", 1)
    s = s.replace("tl.set({}, {}, window.EP.DUR);", f"tl.set({{}}, {{}}, {L:.4f});")
    assert "window.T0" in s and f"tl.set({{}}, {{}}, {L:.4f})" in s
    open(os.path.join(d, "index.html"), "w", encoding="utf8").write(s)
    for f in ["hyperframes.json", "meta.json", "package.json"]: shutil.copy(os.path.join(R, f), d)
    if not os.path.islink(os.path.join(d, "assets")): os.symlink("../../assets", os.path.join(d, "assets"))
    print(d, cuts[k], L)
