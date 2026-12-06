// ======================= LIAR NICO: cast, props, helpers =======================
const wife = townies[5]; // Mrs. Peterson (pink top, bun)
const NOSES = new Map();
// glowing nose on a character: k 0 (plain) .. 1 (red bulb) .. 3 (blinding)
function nose(ch, k, col = "#ff3b2f") {
  let n = NOSES.get(ch); if (!n) { n = LI.noseBulb(ch.o.skin || "#eab48b", col); n.position.set(0, 0.5, 0.66); ch.head.add(n); NOSES.set(ch, n); }
  n.visible = true; n.userData.col(col); n.userData.setGlow(k); return n;
}
const NOSEL = new THREE.PointLight("#ff4a3a", 0, 30, 1.6); scene.add(NOSEL);
// the nose also lights what is around it (power ~ 20 face, 400 whole street)
function noseLight(ch, power, col = "#ff4a3a", fwdK = 0.9) { ch.root.updateMatrixWorld(true); const p = ch.head.localToWorld(V(0, 0.5, 0.66 + fwdK)); NOSEL.position.copy(p); NOSEL.color.set(col); NOSEL.intensity = power; NOSEL.distance = power > 150 ? 60 : 30; }
const DING = (lt, t0 = 0, rise = 0.12) => clamp((lt - t0) / rise, 0, 1); // 0 -> 1 quickly on the "Ding!"
const pulse = (lt, f = 6) => 0.85 + 0.15 * Math.sin(lt * f);
const soupP = LI.soupBowl(); scene.add(soupP);
const SOUPS = Array.from({ length: 3 }, () => { const b = LI.soupBowl(); scene.add(b); return b; });
const cakeP = LI.greenCake(); scene.add(cakeP); const cakeB = LI.greenCake({ bite: true }); scene.add(cakeB);
const SLICES = Array.from({ length: 7 }, () => { const s = LI.cakeSlice(); scene.add(s); return s; }); let sliceIdx = 0;
const planeP = LI.plane(); scene.add(planeP);
const testP = (() => { const g = noteP.clone(); return null; })();
for (const h of HALO) h.userData.glow = true;
const GROSS = { eyes: "squint", mouth: "frown", brows: "sad" }, PROUD = { eyes: "happy", mouth: "smirk" }, LIE = { eyes: "happy", mouth: "grin" }, STERN = { eyes: "squint", mouth: "flat", brows: "angry" };
function liarOff() {
  for (const n of NOSES.values()) n.visible = false; NOSEL.intensity = 0;
  for (const o of [soupP, ...SOUPS, cakeP, cakeB, planeP, ...SLICES]) { o.visible = false; o.scale.setScalar(1); o.rotation.set(0, 0, 0); } sliceIdx = 0;
}
const KT = (x, z) => { const y = topAt(REF.table, X.kitchen + x, z) ?? 3.4; return V(X.kitchen + x, y, z); };
function onTbl(o, x, z, s = 1, ry = 0) { const p = KT(x, z); o.visible = true; o.scale.setScalar(s); o.position.copy(p); o.rotation.set(0, ry, 0); return o; }
// a slice held on the palm of a hand
function sliceIn(ch, side = 1, s = 0.7) { const sl = SLICES[sliceIdx++ % SLICES.length]; ch.arms[side].rotation.set(-1.3, 0, side ? -0.15 : 0.15); POST2.push(() => { const h = hand(ch, side); sl.visible = true; sl.scale.setScalar(s * ch.scale); sl.position.set(h.x, h.y + 0.05, h.z); sl.rotation.set(0, ch.root.rotation.y + Math.PI / 2, 0); }); return sl; }
let POST2 = [];
function runPost2() { for (const f of POST2) f(); }
// pinch the nose (stink)
function pinch(ch) { ch.root.updateMatrixWorld(true); armTo(ch, 1, ch.head.localToWorld(V(0.12, 0.5, 1.25))); }
function point(ch, side = 1) { ch.arms[side].rotation.set(-1.55, 0, side ? -0.12 : 0.12); }
// Kitchen layout: table centre (2, 2); chairs (2,-1.7) ry0 · (2,5.7) ry π · (-3.6,2) ry π/2 · (7.6,2) ry -π/2
const SEAT = 2.3;
const GR = { x: 5.2, z: -3.4 }; // where Grandma stands (behind the table, beside the north chair)

// ======================= P1 =======================
// 1 — In this town: aerial
S(0, "town", "day", 54, Push("town", [6, 26, 16], [0, 0, -6], 0.12), (lt) => {
  put(nico, "town", -2, 0.38, 5.8, Math.PI * 0.85, 0.8); idle(nico, lt);
  put(townies[0], "town", 8 - lt * 2, 0.38, -6.2, -Math.PI / 2); walk(townies[0], lt); put(townies[3], "town", -10 + lt * 2, 0.38, 6.4, Math.PI / 2); walk(townies[3], lt);
});
// 2 — every time you lie: NICO tells us
S(c("every", 1) - 0.06, "town", "day", 40, F(nico, { d: 5.6, d1: 5.0, yaw: 0.25, dy: 0.2, ly: -1.2 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); idle(nico, lt); talk(nico, lt, LIE, "open");
});
// 3 — your nose lights up like a light bulb
S(c("your", 1) - 0.06, "town", "day", 34, F(nico, { d: 3.4, d1: 2.9, yaw: -0.15, dy: 0.05, ly: -0.25 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); idle(nico, lt, 0.4); const k = DING(lt, 0.25, 0.2); nose(nico, k * pulse(lt)); noseLight(nico, 14 * k);
  nico.face(k > 0.5 ? { eyes: "wide", mouth: "o", brows: "up" } : LIE); if (k > 0.3) sparkle(headC(nico).add(V(0, -0.1, 0.6)), lt, 0.9, 8, 0.22);
});
// 4 — You see, nobody can hide it: one neighbour covers his nose, still glowing
S(c("you", 1) - 0.06, "town", "day", 44, Push("town", [1, 4.6, 7.5], [-1, 3.6, -6.2], 0.1), (lt) => {
  put(townies[6], "town", -3.8, 0.38, -6.2, 0.15); bothMouth(townies[6]); townies[6].face(WORRY); nose(townies[6], 1.2 * pulse(lt)); noseLight(townies[6], 16);
  put(townies[2], "town", 1.6, 0.38, -6.0, -0.35); townies[2].face({ eyes: "happy", mouth: "laugh" }); townies[2].arms[1].rotation.set(-1.5, 0, 0.5);
});
// 5 — not even in the dark: night street full of little red noses
S(c("not") - 0.06, "town", "night", 46, Push("town", [-24, 4.2, 0.6], [6, 3.0, -1], 0.1), (lt) => {
  townies.slice(0, 5).forEach((p, i) => { put(p, "town", -12 + i * 5.2, 0.38, i % 2 ? -5.6 : 5.6, i % 2 ? Math.PI / 2 + 0.6 : -Math.PI / 2 - 0.6, 1); walk(p, lt + i, 0.6); p.face(WORRY); nose(p, 1.3 * pulse(lt + i)); });
  noseLight(townies[0], 40);
});
// 6 — Mr. Peterson told his wife: soup at the table
S(c("mr") - 0.06, "kitchen", "day", 50, Push("kitchen", [2, 7.2, 13.5], [2, 3.2, 1.5], 0.1), (lt) => {
  sit(peterson, "kitchen", -3.6, SEAT, 2, Math.PI / 2); peterson.arms[0].rotation.set(-1.2, 0, 0.1); peterson.face(HAPPY);
  sit(wife, "kitchen", 7.6, SEAT, 2, -Math.PI / 2); wife.face({ eyes: "open", mouth: "smile", brows: "up" }); wife.arms[0].rotation.set(-0.9, 0, 0); wife.arms[1].rotation.set(-0.9, 0, 0);
  onTbl(soupP, -1.4, 2, 0.8, Math.PI); onTbl(SOUPS[0], 5.4, 2, 0.8);
});
// 7 — "I love your soup": forced grin
S(c("i", 2) - 0.06, "kitchen", "day", 38, F(peterson, { d: 4.6, d1: 4.1, yaw: 0.45, dy: 0.3, ly: -1.0 }), (lt) => {
  sit(peterson, "kitchen", -3.6, SEAT, 2, Math.PI / 2); talk(peterson, lt, LIE, "open"); peterson.arms[0].rotation.set(-1.25, 0, 0.1); peterson.arms[1].rotation.set(-0.9, 0, -0.15);
  onTbl(soupP, -1.4, 2, 0.8, Math.PI);
});
// 8 — Ding! Red nose.
S(c("ding", 1) - 0.06, "kitchen", "day", 34, F(peterson, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.1, ly: -0.3 }), (lt) => {
  sit(peterson, "kitchen", -3.6, SEAT, 2, Math.PI / 2); const k = DING(lt, 0.04); nose(peterson, 1.4 * k * pulse(lt)); noseLight(peterson, 22 * k);
  peterson.face(k > 0.5 ? { eyes: "wide", mouth: "grin", brows: "up" } : LIE); sparkle(headC(peterson).add(V(0.5, -0.1, 0)), lt, 1.0, 7, 0.22); flash(lt, 0.04);
});
// 9 — Now he has to eat it every single night
S(c("now", 1) - 0.06, "kitchen", "night", 44, Push("kitchen", [-1.0, 6.2, 9.5], [-3.2, 3.4, 2], 0.1), (lt) => {
  sit(peterson, "kitchen", -3.6, SEAT, 2, Math.PI / 2); peterson.face(SOAK); peterson.arms[0].rotation.set(-1.2 + Math.sin(lt * 7) * 0.15, 0, 0.1);
  onTbl(soupP, -1.4, 2, 0.8, Math.PI); onTbl(SOUPS[0], -1.2, -0.2, 0.7, 1); onTbl(SOUPS[1], -1.0, 4.0, 0.7, 2); onTbl(SOUPS[2], 0.6, 1.0, 0.7, 3);
});
// 10 — Old Linda said
S(c("old") - 0.06, "town", "dusk", 44, Push("town", [LINDA_HOUSE.x - 3, 4.4, 2.0], [LINDA_HOUSE.x, 3.4, -6.4], 0.1), (lt) => {
  put(linda, "town", LINDA_HOUSE.x, 0.38, -6.4, 0.25); idle(linda, lt); linda.face({ eyes: "happy", mouth: "smile" }); linda.arms[1].rotation.set(-0.3, 0, 0.9); linda.arms[0].rotation.set(-0.3, 0, -0.9);
});
// 11 — "I'm only twenty-nine"
S(c("i'm") - 0.06, "town", "dusk", 36, F(linda, { d: 4.2, d1: 3.8, yaw: 0.3, dy: 0.15, ly: -0.8 }), (lt) => {
  put(linda, "town", LINDA_HOUSE.x, 0.38, -6.4, 0.25); talk(linda, lt, LIE, "open"); linda.arms[1].rotation.set(-2.0, 0, 0.4);
});
// 12 — Ding! her nose lit up the whole street
S(c("ding", 2) - 0.06, "town", "night", 50, Push("town", [LINDA_HOUSE.x + 14, 5.0, 1.0], [LINDA_HOUSE.x, 3.0, -5.6], 0.1), (lt) => {
  put(linda, "town", LINDA_HOUSE.x, 0.38, -6.0, 0.55); const k = DING(lt, 0.04, 0.25); nose(linda, (0.4 + 2.2 * k) * pulse(lt, 4), "#ffb02e"); noseLight(linda, 30 + 900 * k, "#ffc35a", 1.6);
  linda.face(k > 0.5 ? HAPPY : LIE); halo(headC(linda).add(V(0.7, -0.15, 0.7)), 2 + 5 * k, lt);
  put(townies[1], "town", LINDA_HOUSE.x + 7, 0.38, -6.2, -0.8); townies[1].face(SCARED); bothMouth(townies[1]);
});
// 13 — My teacher said: class, test on the board
S(c("my", 1) - 0.06, "class", "day", 52, Push("class", [-1.5, 6.4, 10.5], [0, 3.6, -8], 0.1), (lt) => {
  put(teacher, "class", 2.5, 0, -9.0, 0); idle(teacher, lt); teacher.face(LIE); teacher.arms[1].rotation.set(-1.4, 0, -0.1);
  [[kevin, -8, -1], [nico, -1.5, -1], [townies[7], 5, -1]].forEach(([ch, x, z], i) => { put(ch, "class", x, 0, z + 1.5, Math.PI, 0.8); idle(ch, lt + i); ch.face(WORRY); });
});
// 14 — "This test will be easy"
S(c("this", 2) - 0.06, "class", "day", 38, F(teacher, { d: 4.6, d1: 4.1, yaw: -0.3, dy: 0.2, ly: -0.9 }), (lt) => {
  put(teacher, "class", 2.5, 0, -9.0, 0); talk(teacher, lt, LIE, "open"); teacher.arms[1].rotation.set(-1.4, 0, -0.1);
});
// 15 — Ding!
S(c("ding", 3) - 0.06, "class", "day", 36, F(teacher, { d: 3.8, d1: 3.5, yaw: -0.2, dy: 0.1, ly: -0.4 }), (lt) => {
  put(teacher, "class", 2.5, 0, -9.0, 0); teacher.face(LIE); const k = DING(lt, 0.04); nose(teacher, 1.2 * k); noseLight(teacher, 25 * k);
});
// 16 — Ding! brighter: the kids squint
S(c("ding", 4) - 0.06, "class", "day", 50, Push("class", [-1.5, 4.6, 5.5], [1.5, 3.6, -9], 0.06), (lt) => {
  put(teacher, "class", 2.5, 0, -9.0, 0); teacher.face(LIE); nose(teacher, 2.0 * pulse(lt)); noseLight(teacher, 140); halo(headC(teacher).add(V(0, -0.1, 0.8)), 3.2, lt);
  [[kevin, -5, -2.6], [townies[7], 4.2, -2.6]].forEach(([ch, x, z], i) => { put(ch, "class", x, 0, z, Math.PI + (x < 0 ? 0.3 : -0.3), 0.8); ch.face({ eyes: "squint", mouth: "frown", brows: "sad" }); bothMouth(ch); });
});
// 17 — Ding! blinding
S(c("ding", 5) - 0.06, "class", "day", 46, Push("class", [-1, 4.2, 2.5], [2.5, 4.0, -9], 0.06), (lt) => {
  put(teacher, "class", 2.5, 0, -9.0, 0); teacher.face(HAPPY); nose(teacher, 3.2); noseLight(teacher, 700, "#fff1c0"); halo(headC(teacher).add(V(0, -0.1, 0.9)), 7 + lt * 4, lt); flash(lt, 0.04);
});
// 18 — And my best friend Kevin said
S(c("and", 1) - 0.06, "town", "day", 46, Push("town", [6, 4.2, 14], [2, 3.0, 5.8], 0.1), (lt) => {
  put(kevin, "town", 3.2, 0.38, 5.8, 0.3, 0.8); idle(kevin, lt); kevin.face(COOL); put(nico, "town", 0, 0.38, 5.8, 0.2, 0.8); idle(nico, lt + 1); nico.face(HAPPY);
  nico.arms[1].rotation.set(-0.3, 0, 0.9);
});
// 19 — "I did my homework"
S(c("i", 4) - 0.06, "town", "day", 38, F(kevin, { d: 4.8, d1: 4.3, yaw: 0.3, dy: 0.25, ly: -1.0 }), (lt) => {
  put(kevin, "town", 3.2, 0.38, 5.8, 0.3, 0.8); talk(kevin, lt, COOL, "open"); kevin.arms[0].rotation.set(-0.5, 0, -0.9); kevin.arms[1].rotation.set(-0.5, 0, 0.9);
});
// 20 — His nose got so bright: night, blinding
S(c("his") - 0.06, "town", "night", 42, F(kevin, { d: 6.5, d1: 5.6, yaw: 0.5, dy: 0.6, ly: -1.2 }), (lt) => {
  put(kevin, "town", 3.2, 0.38, 2.0, 0.3, 0.8); kevin.face(SCARED); const k = 1.5 + lt * 0.9; nose(kevin, k, "#ffd23f"); noseLight(kevin, 200 + lt * 250, "#ffe08a", 1.4); halo(headC(kevin).add(V(0.4, -0.1, 0.6)), 2.5 + lt * 2, lt);
});
// 21 — a plane tried to land on him
S(c("a", 3) - 0.06, "town", "night", 54, Push("town", [22, 4.0, 10], [3, 5.5, 1.5], 0.06), (lt, d) => {
  put(kevin, "town", 3.2, 0.38, 2.0, 1.0, 0.8); kevin.face(PANIC); kevin.arms[0].rotation.set(-2.8, 0, -0.4); kevin.arms[1].rotation.set(-2.8, 0, 0.4);
  nose(kevin, 2.8, "#ffd23f"); noseLight(kevin, 450, "#ffe08a", 1.4); halo(headC(kevin).add(V(0.5, -0.1, 0.3)), 4.5, lt);
  const k = clamp(lt / 1.4, 0, 1); planeP.visible = true; planeP.scale.setScalar(0.9); planeP.position.set(X.town + 34 - k * 24, 15 - k * 8.5, 2.0); planeP.rotation.set(0.28, -Math.PI / 2, 0); planeP.userData.setT(lt);
});
// 22 — And the biggest rule of all is this
S(c("and", 2) - 0.06, "town", "dusk", 38, F(nico, { d: 5.0, d1: 4.3, yaw: -0.2, dy: 0.15, ly: -1.1 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); idle(nico, lt, 0.4); talk(nico, lt, { eyes: "squint", mouth: "flat", brows: "angry" }, "open"); nico.arms[1].rotation.set(-2.5, 0, 0.1);
});
// 23 — Never, ever lie to Grandma: low angle
S(c("never", 1) - 0.06, "town", "dusk", 52, Low(grandma, 5.6, 0.25, 0.5), (lt) => {
  put(grandma, "town", 8, 0.38, 6.0, 0, 1); grandma.face(STERN); grandma.arms[0].rotation.set(-1.0, 0, 0.75); grandma.arms[1].rotation.set(-1.0, 0, -0.75);
});
// 24 — ...Grandma: face close-up, one eyebrow
S(c("to", 2) - 0.06, "town", "dusk", 34, F(grandma, { d: 3.8, d1: 3.3, yaw: 0.15, dy: 0.05, ly: -0.6 }), (lt) => {
  put(grandma, "town", 8, 0.38, 6.0, 0, 1); grandma.face(STERN);
});
// ======================= P2 — the green cake =======================
// 25 — Until one night: NICO's house at night
S(c("until") - 0.06, "town", "night", 50, Push("town", [HOUSE.x + 9, 6, 10], [HOUSE.x, 5, -18], 0.1), (lt) => {});
// 26 — Grandma made her famous cake
S(c("grandma", 2) - 0.06, "kitchen", "night", 46, Push("kitchen", [10.5, 6.6, 11], [3.2, 3.6, 0.5], 0.08), (lt) => {
  put(grandma, "kitchen", GR.x, 0, GR.z, -0.2); grandma.face(HAPPY); grandma.arms[0].rotation.set(-0.6, 0, -0.7); grandma.arms[1].rotation.set(-0.6, 0, 0.7);
  onTbl(cakeP, 2, 2, 0.9); cakeP.userData.setStink(0, lt); sparkle(KT(2, 2).add(V(0, 1.5, 0)), lt, 2.2, 10, 0.35);
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face(WORRY);
});
// 27 — It was green: insert
S(c("it", 2) - 0.06, "kitchen", "night", 36, (u) => { const p = KT(2, 2); return { pos: p.clone().add(V(2.4, 2.6 - u * 0.3, 4.4 - u * 0.5)), look: p.clone().add(V(0, 1.0, 0)) }; }, (lt) => {
  onTbl(cakeP, 2, 2, 0.9); cakeP.userData.setStink(0, lt);
});
// 28 — It smelled like old socks: stink lines + NICO pinches his nose
S(c("it", 3) - 0.06, "kitchen", "night", 40, (u) => { const p = KT(2, 2); return { pos: p.clone().add(V(-2.6, 3.4 - u * 0.2, -5.2 + u * 0.5)), look: p.clone().add(V(0, 1.6, 2.2)) }; }, (lt) => {
  onTbl(cakeP, 2, 2, 0.9); cakeP.userData.setStink(clamp(lt * 3, 0, 1), lt);
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face(GROSS); pinch(nico);
});
// 29 — She looked at me and asked
S(c("she", 1) - 0.06, "kitchen", "night", 40, F(grandma, { d: 5.2, d1: 4.6, yaw: 0.35, dy: 0.25, ly: -1.2 }), (lt) => {
  put(grandma, "kitchen", GR.x, 0, GR.z, -0.2); grandma.face({ eyes: "happy", mouth: "smile" }); grandma.arms[0].rotation.set(-0.6, 0, -0.7); grandma.arms[1].rotation.set(-0.6, 0, 0.7);
  onTbl(cakeP, 2, 2, 0.9); cakeP.userData.setStink(1, lt);
});
// 30 — "Do you like it?"
S(c("do") - 0.06, "kitchen", "night", 34, F(grandma, { d: 3.9, d1: 3.5, yaw: 0.2, dy: 0.05, ly: -0.6 }), (lt) => {
  put(grandma, "kitchen", GR.x, 0, GR.z, -0.2); talk(grandma, lt, { eyes: "open", mouth: "smile", brows: "up" }, "open"); grandma.neck.rotation.z = 0.15;
});
// 31 — I froze.
S(c("i", 6) - 0.06, "kitchen", "night", 36, F(nico, { d: 4.6, d1: 3.6, yaw: 0.0, dy: 0.1, ly: -0.6 }), (lt) => {
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face(FROZEN);
});
// 32 — If I lied, my nose would glow (imagined: blinking nose)
S(c("if", 1) - 0.06, "kitchen", "night", 34, F(nico, { d: 3.4, d1: 3.0, yaw: -0.3, dy: 0.05, ly: -0.3 }), (lt) => {
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face(WORRY); const on = Math.floor(lt * 5) % 2 === 0 && lt > 0.7; nose(nico, on ? 1.3 : 0.15); noseLight(nico, on ? 20 : 0);
});
// 33 — If I told the truth, she would cry (imagined)
S(c("if", 2) - 0.06, "kitchen", "night", 36, F(grandma, { d: 4.2, d1: 3.7, yaw: -0.2, dy: 0.1, ly: -0.7 }), (lt) => {
  put(grandma, "kitchen", GR.x, 0, GR.z, -0.2); grandma.face(lt > 0.6 ? SAD : { eyes: "sad", mouth: "frown", brows: "sad" }); bothMouth(grandma);
});
// 34 — So I took a giant bite
S(c("so") - 0.06, "kitchen", "night", 40, (u) => { const p = KT(2, 2); return { pos: p.clone().add(V(4.6, 2.6, 7.4 - u * 0.6)), look: p.clone().add(V(0, 1.6, 2.4)) }; }, (lt) => {
  const bit = lt > 0.75; (bit ? cakeB : cakeP).visible = true; onTbl(bit ? cakeB : cakeP, 2, 2, 0.9, 0); (bit ? cakeB : cakeP).userData.setStink(0.7, lt);
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face(bit ? { eyes: "closed", mouth: "frown" } : { eyes: "squint", mouth: "open" }); nico.neck.rotation.x = bit ? 0 : 0.35;
});
// 35 — and said, Grandma, it's the best cake ever
S(c("and", 4) - 0.06, "kitchen", "night", 36, F(nico, { d: 4.4, d1: 3.9, yaw: 0.25, dy: 0.15, ly: -0.7 }), (lt) => {
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); talk(nico, lt, { eyes: "squint", mouth: "grin", brows: "sad" }, "open"); nico.arms[1].rotation.set(-1.6, 0, -0.2);
});
// 36 — I closed my eyes
S(c("i", 10) - 0.06, "kitchen", "night", 34, F(nico, { d: 3.5, d1: 3.1, yaw: -0.1, dy: 0.05, ly: -0.5 }), (lt) => {
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face({ eyes: "closed", mouth: "flat", brows: "sad" });
});
// 37 — Nothing. No light.: extreme close-up of the nose, still dark
S(c("nothing") - 0.06, "kitchen", "night", 30, F(nico, { d: 2.4, d1: 2.0, yaw: 0.15, dy: -0.05, ly: -0.25 }), (lt) => {
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nose(nico, 0); nico.face(lt > 0.9 ? { eyes: "wide", mouth: "flat", brows: "up" } : { eyes: "closed", mouth: "flat", brows: "sad" });
});
// 38 — Because guess what?
S(c("because") - 0.06, "kitchen", "night", 38, F(nico, { d: 4.6, d1: 4.1, yaw: -0.3, dy: 0.2, ly: -0.8 }), (lt) => {
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face({ eyes: "wide", mouth: "o", brows: "up" });
});
// 39 — It was actually delicious!
S(c("it", 6) - 0.06, "kitchen", "night", 44, (u) => { const p = KT(2, 2); return { pos: p.clone().add(V(-3.8, 3.0, 8.0 - u * 0.6)), look: p.clone().add(V(0, 1.7, 2.6)) }; }, (lt) => {
  onTbl(cakeB, 2, 2, 0.9); cakeB.userData.setStink(0, lt); sparkle(KT(2, 2).add(V(0, 1.4, 0)), lt, 2.0, 12, 0.35);
  sit(nico, "kitchen", 2, SEAT, 5.7, Math.PI, 0.8); nico.face({ eyes: "happy", mouth: "laugh" }); cheer(nico, lt);
});
// 40 — Grandma smiled and said
S(c("grandma", 4) - 0.06, "kitchen", "night", 40, F(grandma, { d: 5.0, d1: 4.4, yaw: 0.3, dy: 0.25, ly: -1.1 }), (lt) => {
  put(grandma, "kitchen", GR.x, 0, GR.z, -0.2); grandma.face(HAPPY); grandma.arms[0].rotation.set(-0.6, 0, -0.7); grandma.arms[1].rotation.set(-0.6, 0, 0.7);
  onTbl(cakeB, 2, 2, 0.9); cakeB.userData.setStink(1, lt);
});
// 41 — "Never judge a cake by its smell."
S(c("never", 2) - 0.06, "kitchen", "night", 36, F(grandma, { d: 3.9, d1: 3.4, yaw: -0.15, dy: 0.1, ly: -0.7 }), (lt) => {
  put(grandma, "kitchen", GR.x, 0, GR.z, -0.2); talk(grandma, lt, PROUD, "open"); grandma.arms[1].rotation.set(-2.3, 0, 0.1);
});
// ======================= P3 =======================
// 42 — Now the whole town eats green cake
S(c("now", 2) - 0.06, "town", "day", 48, Push("town", [0, 6.5, 15], [0, 3.0, 0], 0.1), (lt) => {
  townies.slice(0, 6).forEach((p, i) => { put(p, "town", -10 + i * 4, 0.38, i % 2 ? -5.8 : 5.8, i % 2 ? 0.25 : -0.25 + Math.PI * 0.0, 1); p.face(HAPPY); sliceIn(p, 1, 0.75); p.arms[0].rotation.set(-1.6 + Math.sin(lt * 6 + i) * 0.3, 0, 0.3); });
});
// 43 — And me? I have never told a lie in my life.
S(c("and", 6) - 0.06, "town", "day", 38, F(nico, { d: 5.2, d1: 4.6, yaw: 0.25, dy: 0.2, ly: -1.1 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); idle(nico, lt, 0.4); talk(nico, lt, PROUD, "open"); nico.arms[0].rotation.set(-1.0, 0, 0.75); nico.arms[1].rotation.set(-1.0, 0, -0.75);
});
// 44 — Ding!
S(c("ding", 6) - 0.06, "town", "day", 34, F(nico, { d: 3.4, d1: 2.9, yaw: 0.1, dy: 0.05, ly: -0.3 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); const k = DING(lt, 0.04); nose(nico, 1.6 * k * pulse(lt)); noseLight(nico, 30 * k);
  nico.face(k > 0.5 ? { eyes: "wide", mouth: "grin", brows: "sad" } : PROUD); sparkle(headC(nico).add(V(0, -0.1, 0.6)), lt, 0.9, 8, 0.22); flash(lt, 0.04);
});
// 45 — okay, okay... your turn: point at the viewer
S(c("okay", 1) - 0.06, "town", "day", 38, F(nico, { d: 5.4, d1: 4.6, yaw: 0, dy: 0.2, ly: -1.0 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); nose(nico, 1.2 * pulse(lt)); noseLight(nico, 20);
  if (lt < 0.9) { shrug(nico, lt); nico.face({ eyes: "happy", mouth: "grin", brows: "sad" }); } else { point(nico, 1); nico.face(COOL); }
});
// 46 — What's the last lie you told? Tell me in the comments.
S(c("what's") - 0.06, "town", "day", 36, F(nico, { d: 4.6, d1: 3.8, yaw: 0, dy: 0.15, ly: -0.9 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); point(nico, 1); talk(nico, lt, COOL, "open"); nose(nico, 1.0 * pulse(lt)); noseLight(nico, 16);
  return [{ fixed: [540, 470], text: "What's YOUR last lie?", at: 0.25, size: 52 }];
});
// 47 — My nose is watching.
S(c("my", 7) - 0.06, "town", "day", 30, F(nico, { d: 3.0, d1: 2.4, yaw: 0, dy: 0.05, ly: -0.25 }), (lt) => {
  put(nico, "town", -12, 0.38, 6.2, 0, 0.8); nico.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); nose(nico, 1.4 * (0.6 + 0.4 * Math.sin(lt * 5))); noseLight(nico, 24);
  return [{ fixed: [540, 470], text: "What's YOUR last lie?", at: -1, size: 52 }];
});
