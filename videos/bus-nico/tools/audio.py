# tools/audio.py (kit-nico) — synthesises a light bouncy beat + cartoon SFX, then mixes with the VO.
# SFX are placed automatically on onomatopoeia words of the VO (Bonk!, Poof!, Splash!...) and by hand with SFX_AT.
# usage: python tools/audio.py   -> assets/audio/mix_raw.wav
# then: ffmpeg -y -i assets/audio/mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100" -ac 2 -t <DUR> assets/audio/mix.wav
import json, re, wave, numpy as np
SR = 44100
OFF = json.load(open("tools/timing.json"))["OFF"]; DUR = json.load(open("tools/timing.json"))["DUR"]
N = int(SR * (DUR + 0.5))
rng = np.random.default_rng(7)
def read_wav(p):
    with wave.open(p) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        ch = w.getnchannels(); sr = w.getframerate()
    a = a.reshape(-1, ch).mean(1)
    if sr != SR: a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)
    return a
def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR; return (1 - np.exp(-t / a)) * np.exp(-t / d)
# ---------- one-shots ----------
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.16) * 0.9
def clap():
    n = int(0.3 * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(6) / 6, "same")
    e = env(n, 0.001, 0.07); e[: int(0.012 * SR)] *= 1 + 0.6 * np.sin(np.linspace(0, 12, int(0.012 * SR)))
    return x * e * 0.35
def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); x = rng.normal(0, 1, n); x = x - np.convolve(x, np.ones(3) / 3, "same")
    return x * env(n, 0.0005, 0.06 if open_ else 0.015) * 0.16
def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.005, dur * 0.6) * 0.35
def pluck(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in [(1, 1), (2, 0.5), (3, 0.25), (4, 0.12)])
    return s * env(n, 0.003, 0.25) * 0.11
def bounce():   # basketball on hardwood: low thump + rubbery ring + tiny click
    n = int(0.35 * SR); t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 18) + 70) / SR) * env(n, 0.0008, 0.06)
    ring = np.sin(2 * np.pi * 410 * t) * env(n, 0.001, 0.035) * 0.35
    click = rng.normal(0, 1, n) * env(n, 0.0002, 0.004) * 0.4
    return (thump + ring + click) * 0.9
def swish():
    n = int(0.6 * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(18) / 18, "same")
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return x * e * 0.5
# ---------- cartoon SFX (all synthesised: no rights issues) ----------
def bonk():     # hollow wooden knock
    n = int(0.4 * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(310, 1), (640, 0.45), (1150, 0.2)]) * env(n, 0.0008, 0.07)
    return (s + rng.normal(0, 1, n) * env(n, 0.0002, 0.006) * 0.5) * 0.7
def poof():     # soft burst of air, falling pitch
    n = int(0.55 * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(30) / 30, "same") * 6
    return x * env(n, 0.004, 0.16) * 0.55
def splash():
    n = int(0.9 * SR); x = rng.normal(0, 1, n); x = x - np.convolve(x, np.ones(4) / 4, "same")
    d = np.zeros(n); t = np.arange(n) / SR
    for k in range(14): i0 = int(rng.uniform(0, 0.5) * SR); m = min(n - i0, int(0.05 * SR)); f = rng.uniform(600, 1800); d[i0:i0 + m] += np.sin(2 * np.pi * f * t[:m]) * np.exp(-t[:m] * 60) * 0.4
    return (x * env(n, 0.002, 0.25) * 0.6 + d) * 0.6
def ding():     # bell
    n = int(1.2 * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * dcy) for f, a, dcy in [(1320, 1, 3), (2640, 0.35, 5), (3960, 0.15, 8)]) * 0.3
def whoosh():
    n = int(0.6 * SR); x = rng.normal(0, 1, n); k = np.sin(np.linspace(0, np.pi, n)) ** 2
    lo = np.convolve(x, np.ones(12) / 12, "same"); return lo * k * 0.9
def chime():    # sparkle: quick rising arpeggio
    out = np.zeros(int(0.9 * SR))
    for j, m in enumerate([84, 88, 91, 96]):
        n = int(0.6 * SR); t = np.arange(n) / SR; s = np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * t) * np.exp(-t * 7) * 0.18; i0 = int(j * 0.07 * SR); out[i0:i0 + n] += s[: len(out) - i0]
    return out
def pop():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 40) + 200) / SR) * env(n, 0.0005, 0.03) * 0.6
def boing():
    n = int(0.7 * SR); t = np.arange(n) / SR; f = 180 + 120 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 3)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.3) * 0.5
def boom():
    n = int(1.0 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 4) + 30) / SR) * env(n, 0.002, 0.35) + rng.normal(0, 1, n) * env(n, 0.001, 0.12) * 0.3) * 0.8
def knock():
    out = np.zeros(int(0.5 * SR)); b = bonk() * 0.8
    for j in range(3): i0 = int(j * 0.14 * SR); out[i0:i0 + len(b)] += b[: len(out) - i0]
    return out
SFX = {"bonk": bonk, "tung": bonk, "pum": bonk, "poof": poof, "splash": splash, "plaf": splash, "splat": splash, "ding": ding, "dong": ding, "ring": ding, "whoosh": whoosh, "zas": whoosh,
       "sparkle": chime, "tada": chime, "pop": pop, "boing": boing, "boom": boom, "bam": boom, "crash": boom, "knock": knock, "bounce": bounce, "swish": swish}
def clang():    # metal pot on tiles: inharmonic ringing partials + hit
    n = int(1.6 * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(523, 1, 2.2), (1187, 0.7, 3), (1834, 0.5, 4), (2711, 0.35, 5), (3920, 0.2, 7)])
    return (s * 0.35 + rng.normal(0, 1, n) * env(n, 0.0002, 0.01) * 0.6) * 0.8
SFX["clang"] = clang
def place(buf, s, t, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(s))
    if 0 <= i < len(buf): buf[i:j] += s[: j - i] * g
# ---------- beat: 96 BPM, i-VI-III-VII in A minor ----------
music = np.zeros(N); bpm = 96; beat = 60 / bpm
chords = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
K, C, H, HO = kick(), clap(), hat(), hat(True)
t, bar = 0.0, 0
while t < DUR + 0.5:
    root, ch = chords[bar % 4]
    for b in range(4):
        tb = t + b * beat
        if b in (0, 2): place(music, K, tb)
        if b == 2 and bar % 2 == 1: place(music, K, tb + beat * 0.5, 0.7)
        if b in (1, 3): place(music, C, tb)
        for h in range(2): place(music, HO if (h == 1 and b == 3) else H, tb + h * beat / 2)
        place(music, bass(hz(root - 12), beat * 0.9), tb, 1.0 if b != 3 else 0.7)
        for k, m in enumerate(ch): place(music, pluck(hz(m + 12), beat), tb + k * 0.06 + (beat / 2 if b % 2 else 0), 0.9)
    t += 4 * beat; bar += 1
fade = int(1.2 * SR); music[-fade:] *= np.linspace(1, 0, fade)
# ---------- voice + sidechain-style duck ----------
vo = read_wav("vo/vo.wav"); voice = np.zeros(N); i0 = int(OFF * SR); voice[i0:i0 + len(vo)] = vo[: N - i0]
envv = np.convolve(np.abs(voice), np.ones(2205) / 2205, "same"); duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.25 + 1e-9), 0, 1)
mix = voice * 1.0 + music * 0.2 * duck
# ---------- SFX ----------
# 1) automatic: every onomatopoeia word of the VO gets its sound (Bonk! -> bonk, Poof! -> poof ...)
W = json.load(open("vo/vo.words.json", encoding="utf8"))
for w in W:
    key0 = re.sub(r"[^a-z]", "", w["w"].lower())
    if key0 in SFX: place(mix, SFX[key0](), w["s"] + OFF + 0.02, 0.6)
# 2) by hand: (timeline seconds, sfx name, gain) — e.g. a chime when something starts glowing, a whoosh on a fast move
SFX_AT = [(3.4, "whoosh", 0.6), (4.85, "pop", 0.4), (6.0, "sparkle", 0.45), (16.9, "ding", 0.35), (22.7, "sparkle", 0.35), (24.9, "whoosh", 0.4), (33.9, "whoosh", 0.5), (35.3, "pop", 0.4), (37.65, "ding", 0.45), (37.95, "ding", 0.45), (38.25, "ding", 0.45), (39.4, "ding", 0.5), (44.5, "boom", 0.4), (46.45, "ding", 0.4), (46.85, "ding", 0.4), (51.8, "boom", 0.35), (56.1, "boom", 0.6), (59.3, "pop", 0.4)]
for t0, name, gn in SFX_AT: place(mix, SFX[name](), t0, gn)
mix = mix / (np.abs(mix).max() + 1e-9) * 0.89
with wave.open("assets/audio/mix_raw.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix_raw.wav", round(len(mix) / SR, 2), "s")
