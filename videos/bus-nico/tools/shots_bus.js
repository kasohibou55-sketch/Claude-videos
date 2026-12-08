// ======================= BUS NICO: cast, props, helpers =======================
const busP = BU.bigBus(); scene.add(busP);
const SUITS = ["#ff7a1a", "#4cc9f0", "#ff5fa2", "#7bd389", "#ffd23f", "#9b5de5"].map((col) => { const s = BU.suitcase(col); scene.add(s); return s; }); let suitIdx = 0;
const phoneP = BU.phone(); scene.add(phoneP);
const pizzaP = BU.pizza(); scene.add(pizzaP);
const padP = BU.controller(); scene.add(padP);
const closedP = BU.standSign(["SCHOOL", "CLOSED"]); scene.add(closedP);
const winW = BU.windowWall(14, 10, 3.6, 3.8, 4.4, "#e9d8c4"); scene.add(winW);
const ALERTL = new THREE.PointLight("#ff2a2a", 0, 18, 1.6); scene.add(ALERTL);
// game on the TV
const gameScr = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 288; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5625), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.visible = false; scene.add(m);
  m.userData.draw = (tt) => { const x = c.getContext("2d"); x.fillStyle = "#5ec8ff"; x.fillRect(0, 0, 512, 288); x.fillStyle = "#4caf50"; x.fillRect(0, 230, 512, 58);
    for (let i = 0; i < 6; i++) { const px = ((i * 140 - tt * 160) % 700 + 700) % 700 - 80; x.fillStyle = "#c97b3a"; x.fillRect(px, 200 - (i % 3) * 40, 70, 18); x.fillStyle = "#ffd23f"; x.beginPath(); x.arc(px + 35, 180 - (i % 3) * 40, 9, 0, 7); x.fill(); }
    const jy = 215 - Math.abs(Math.sin(tt * 4)) * 70; x.fillStyle = "#ff7a1a"; x.fillRect(120, jy - 28, 26, 26); x.fillStyle = "#1fb5a3"; x.fillRect(118, jy - 2, 30, 30); x.fillStyle = "#fff"; x.font = "900 26px Montserrat, Arial"; x.fillText("SCORE " + (1200 + Math.floor(tt * 50) * 10), 16, 36); t.needsUpdate = true; };
  return m; })();
// the bus driver: a big guy in Kevin's green hoodie + a dark driver cap
const driver = C.friend(); CH.push(driver); scene.add(driver.root);
{ const cg = new THREE.Group(); const cm = L.M("#1b1e27", { roughness: 0.6 }); const top = L.cy(0.72, 0.72, 0.42, cm, 28); top.position.y = 1.32; cg.add(top); const brim = L.cy(0.72, 0.72, 0.06, cm, 28); brim.scale.set(1, 1, 0.6); brim.position.set(0, 1.12, 0.5); cg.add(brim); driver.head.add(cg); driver.extras.cap = cg; }
function busOff() {
  for (const o of [busP, phoneP, pizzaP, padP, closedP, winW, gameScr, ...SUITS]) { o.visible = false; o.scale.setScalar(1); o.rotation.set(0, 0, 0); } suitIdx = 0; ALERTL.intensity = 0;
  busP.userData.setLights(0); busP.userData.setDoor(0); phoneP.userData.setScreen("off");
}
// bus on the road of a set (x = centre, faces +x when ry = 0, door on the +z side at x + 5.7)
function bus(set, x, z, ry = 0, o = {}) { busP.visible = true; busP.position.set(X[set] + x, o.y ?? 0.3, z); busP.rotation.set(0, ry, 0); busP.userData.setLights(o.lights ?? 0); busP.userData.setDoor(o.door ?? 0); return busP; }
// suitcase rolled behind a character (right hand on the handle)
function suitWith(ch, side = 1) { const s = SUITS[suitIdx++ % SUITS.length]; ch.arms[side].rotation.set(0.35, 0, side ? 0.12 : -0.12); POST2.push(() => { const h = hand(ch, side); s.visible = true; s.scale.setScalar(ch.scale * 1.05); const f = fwd(ch); s.position.set(h.x - f.x * 0.5 * ch.scale, ch.root.position.y, h.z - f.z * 0.5 * ch.scale); s.position.y = Math.max(ch.root.position.y, h.y - 1.95 * ch.scale * 1.05); s.rotation.set(0, ch.root.rotation.y, -0.25 * (side ? 1 : -1)); }); return s; }
// phone held in front of the face (screen to the viewer) or at the ear
function phoneIn(ch, mode, lt, atEar = false) { const side = 1; if (atEar) { ch.root.updateMatrixWorld(true); armTo(ch, side, ch.head.localToWorld(V(0.95, 0.75, 0.15))); } else ch.arms[side].rotation.set(-1.35, 0, -0.35);
  POST2.push(() => { const h = hand(ch, side); phoneP.visible = true; phoneP.scale.setScalar(ch.scale * 0.95); phoneP.position.copy(h); phoneP.position.y += 0.3 * ch.scale; phoneP.rotation.set(0, ch.root.rotation.y + (atEar ? Math.PI / 2 : Math.PI), 0); phoneP.userData.setScreen(mode, lt); }); }
const BUS_X = -2, BUS_Z = 2.3; // bus stop: door at x 3.7, z 4.5 (south sidewalk)
const DOOR = { x: BUS_X + 5.7, z: 5.6 };
const HW = { x: HOUSE.x, z: -8.8 }; // inside-the-house window wall (looks south to the street)
const EYES = { eyes: "wide", mouth: "flat", brows: "up" };

// ======================= P1 =======================
// 1 — In this town: aerial, everyone queues for the bus
S(0, "town", "morning", 54, Push("town", [14, 24, 20], [1, 0, 2], 0.12), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  townies.forEach((p, i) => { put(p, "town", DOOR.x + 1.6 + i * 1.7, 0.38, DOOR.z + 0.4, -Math.PI / 2, i % 3 === 1 ? 0.8 : 1); walk(p, lt + i, 0.4); });
  put(nico, "town", -12, 0.38, 6.4, 0.3, 0.8); idle(nico, lt);
});
// 2 — everyone got on the mystery bus: boarding at the door
S(c("everyone") - 0.06, "town", "morning", 46, Push("town", [DOOR.x + 6, 4.6, 13], [DOOR.x, 3.4, DOOR.z - 0.8], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  townies.slice(0, 5).forEach((p, i) => { put(p, "town", DOOR.x + 0.4 + i * 1.8 - lt * 0.8, 0.38, DOOR.z + 0.2, -Math.PI / 2 - 0.1, 1); walk(p, lt + i, 0.5); p.face(HAPPY); if (i % 2 === 0) suitWith(p); });
});
// 3 — except me: NICO alone on the sidewalk
S(c("except") - 0.06, "town", "morning", 40, F(nico, { d: 6.0, d1: 5.2, yaw: 0.35, dy: 0.3, ly: -1.0 }), (lt) => {
  put(nico, "town", -12, 0.3, 2.2, -Math.PI / 2, 0.8); shrug(nico, lt); nico.face({ eyes: "open", mouth: "flat", brows: "sad" });
});
// 4 — Every morning, a giant purple bus: arriving down the street
S(c("every", 1) - 0.06, "town", "morning", 50, Push("town", [34, 3.2, 6.5], [0, 4.0, 2.3], 0.06), (lt) => {
  bus("town", -14 + lt * 7, BUS_Z, 0, { lights: 0.4 });
});
// 5 — stops on my street: low angle front
S(c("stops") - 0.06, "town", "morning", 50, Cm("town", [BUS_X + 13, 1.0, 5.0], [BUS_X + 7, 4.4, 2.3], [BUS_X + 12.2, 1.0, 4.6], [BUS_X + 7, 4.4, 2.3]), (lt) => {
  bus("town", BUS_X - 1.2 + Math.min(lt, 0.8) * 1.5, BUS_Z, 0, { lights: 0.6 });
});
// 6 — The sign says: Sunny Island
S(c("the", 2) - 0.06, "town", "morning", 30, Push("town", [BUS_X + 9.5, 5.9, 5.6], [BUS_X + 7.6, 5.75, 2.3], 0.08), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { lights: 1 }); sparkle(TP("town", BUS_X + 7.6, 5.8, 2.3), lt, 1.6, 8, 0.25);
});
// 7 — And somehow
S(c("and", 1) - 0.06, "town", "morning", 40, F(nico, { d: 5.0, d1: 4.4, yaw: -0.2, dy: 0.15, ly: -0.9 }), (lt) => {
  put(nico, "town", -12, 0.3, 2.2, -Math.PI / 2, 0.8); idle(nico, lt); talk(nico, lt, WORRY, "open");
});
// 8 — I'm the only one who never gets a ticket: everyone waves tickets, NICO empty-handed
S(c("i'm") - 0.06, "town", "morning", 46, Push("town", [DOOR.x - 5.5, 4.4, 14], [DOOR.x - 1.2, 3.2, DOOR.z], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  [[townies[0], 1.4], [townies[2], 3.2]].forEach(([p, dx], i) => { put(p, "town", DOOR.x + dx, 0.38, DOOR.z + 0.4, -Math.PI / 2 + 0.4, 1); p.face(HAPPY); p.arms[1].rotation.set(-2.6 + Math.sin(lt * 9 + i) * 0.15, 0, 0.15); });
  put(nico, "town", DOOR.x - 2.6, 0.38, DOOR.z + 0.8, 0.6, 0.8); shrug(nico, lt); nico.face({ eyes: "sad", mouth: "frown", brows: "sad" });
});
// 9 — At first, I thought it was just a vacation: suitcases + sunglasses vibe
S(c("at") - 0.06, "town", "morning", 50, Push("town", [DOOR.x + 9, 5.0, 15], [DOOR.x + 2, 3.0, DOOR.z], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  townies.slice(3, 7).forEach((p, i) => { put(p, "town", DOOR.x + 1.6 + i * 2.0 - lt * 0.6, 0.38, DOOR.z + 0.4, -Math.PI / 2, 1); walk(p, lt + i, 0.4); p.face(HAPPY); suitWith(p); });
});
// 10 — Mr. Peterson left with his soup
S(c("mr") - 0.06, "town", "morning", 42, F(peterson, { d: 6.2, d1: 5.4, yaw: 0.45, dy: 0.4, ly: -1.4 }), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  put(peterson, "town", DOOR.x + 0.8 - lt * 0.5, 0.38, DOOR.z, -Math.PI / 2 - 0.5, 1); walk(peterson, lt, 0.4); peterson.face(HAPPY);
  peterson.arms[0].rotation.set(-1.2, 0, 0.3); peterson.arms[1].rotation.set(-1.2, 0, -0.3);
  POST2.push(() => { const a = hand(peterson, 0), b = hand(peterson, 1); soupP.visible = true; soupP.scale.setScalar(0.85); soupP.position.copy(a).add(b).multiplyScalar(0.5); soupP.position.y += 0.05; soupP.rotation.set(0, peterson.root.rotation.y, 0); });
});
// 11 — Old Linda left with her knitting
S(c("old") - 0.06, "town", "morning", 42, F(linda, { d: 6.0, d1: 5.3, yaw: 0.5, dy: 0.4, ly: -1.3 }), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  put(linda, "town", DOOR.x + 1.0 - lt * 0.5, 0.38, DOOR.z, -Math.PI / 2 - 0.5, 1); walk(linda, lt, 0.35); linda.face(HAPPY); knitIn(linda, lt, 1.6);
});
// 12 — Even my teacher left: waving from the bus door
S(c("even", 1) - 0.06, "town", "morning", 44, Push("town", [DOOR.x + 2.5, 4.4, 13], [DOOR.x, 3.6, DOOR.z - 0.6], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  put(teacher, "town", DOOR.x, 0.38, DOOR.z - 0.4, 0.3); teacher.face(HAPPY); teacher.arms[1].rotation.set(-2.7, 0, 0.3 + Math.sin(lt * 10) * 0.25); suitWith(teacher, 0);
});
// 13 — and the school was closed: empty classroom + sign
S(c("and", 3) - 0.06, "class", "day", 50, Push("class", [1.75, 5.4, 9.5], [0, 3.6, -8], 0.1), (lt) => {
  closedP.visible = true; closedP.position.set(X.class + 1.75, 0, -4.0); closedP.rotation.set(0, 0, 0); closedP.scale.setScalar(1.1);
});
// 14 — Then my best friend Kevin packed his bags
S(c("then", 1) - 0.06, "town", "morning", 42, F(kevin, { d: 6.4, d1: 5.6, yaw: 0.35, dy: 0.4, ly: -1.2 }), (lt) => {
  put(kevin, "town", -12.4, 0.3, -0.5, -Math.PI / 2, 0.8); idle(kevin, lt); kevin.face(HAPPY); suitWith(kevin, 1);
  const s2 = SUITS[suitIdx++ % SUITS.length]; s2.visible = true; s2.position.set(X.town - 13.6, 0.3, -1.6); s2.rotation.set(0, 0.5, 0); s2.scale.setScalar(0.85);
});
// 15 — I asked him why.
S(c("i", 2) - 0.06, "town", "morning", 40, F(nico, { d: 5.2, d1: 4.6, yaw: -0.25, dy: 0.15, ly: -0.9 }), (lt) => {
  put(nico, "town", -12, 0.3, 2.2, -Math.PI / 2, 0.8); talk(nico, lt, WORRY, "open"); nico.arms[1].rotation.set(-0.6, 0, 0.8);
});
// 16 — He just smiled and said
S(c("he", 1) - 0.06, "town", "morning", 38, F(kevin, { d: 4.6, d1: 4.0, yaw: 0.3, dy: 0.2, ly: -0.7 }), (lt) => {
  put(kevin, "town", -12.4, 0.3, -0.5, -Math.PI / 2, 0.8); kevin.face({ eyes: "happy", mouth: "smile" });
});
// 17 — "It's Island Day."
S(c("it's") - 0.06, "town", "morning", 34, F(kevin, { d: 3.6, d1: 3.1, yaw: 0.1, dy: 0.05, ly: -0.4 }), (lt) => {
  put(kevin, "town", -12.4, 0.3, -0.5, -Math.PI / 2, 0.8); talk(kevin, lt, { eyes: "happy", mouth: "smirk" }, "open");
});
// 18 — "You wouldn't understand." Kevin climbs into the bus
S(c("you") - 0.06, "town", "morning", 44, Push("town", [DOOR.x + 4.5, 4.0, 12.5], [DOOR.x - 0.3, 3.2, DOOR.z - 0.6], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  put(kevin, "town", DOOR.x + 0.3, 0.38, DOOR.z - 0.2 - Math.min(lt, 1.2) * 0.4, Math.PI - 0.6, 0.8); walk(kevin, lt, 0.4); kevin.neck.rotation.y = -1.0; kevin.face({ eyes: "happy", mouth: "smirk" });
});
// ======================= P2 =======================
// 19 — The next morning, the streets were empty
S(c("the", 5) - 0.06, "town", "morning", 54, Push("town", [-30, 16, 12], [4, 0, -2], 0.1), (lt) => {
  put(nico, "town", -2, 0.3, 0.8, -Math.PI / 2 + 0.6, 0.8); idle(nico, lt); nico.face(EYES);
});
// 20 — I had the whole town to myself: arms wide in the middle of the road
S(c("i", 3) - 0.06, "town", "morning", 48, Push("town", [-14, 3.2, 1.2], [-2, 3.6, 0.8], 0.08), (lt) => {
  put(nico, "town", -2, 0.3, 0.8, -Math.PI / 2, 0.8); cheer(nico, lt); nico.face({ eyes: "happy", mouth: "laugh" });
});
// 21 — I played video games all day
S(c("i", 4) - 0.06, "living", "day", 50, (u) => { const tb = REF.tvBox; const cx = (tb.min.x + tb.max.x) / 2; return { pos: V(cx + 4.5, 6.8 - u * 0.3, 13.5 - u * 0.8), look: V(cx - 0.5, 3.6, 0) }; }, (lt) => {
  const tb = REF.tvBox, tw = tb.max.x - tb.min.x, th = tb.max.y - tb.min.y; gameScr.visible = true; gameScr.scale.setScalar(tw * 0.84); gameScr.position.set((tb.min.x + tb.max.x) / 2, tb.min.y + th * 0.55, tb.max.z + 0.06); gameScr.userData.draw(lt + 3);
  sit(nico, "living", 0, SOFA_Y, 6.0, Math.PI, 0.8); nico.face({ eyes: "happy", mouth: "grin" }); nico.arms[0].rotation.set(-1.25, 0, 0.35); nico.arms[1].rotation.set(-1.25, 0, -0.35);
  POST2.push(() => { const a = hand(nico, 0), b = hand(nico, 1); padP.visible = true; padP.scale.setScalar(0.9); padP.position.copy(a).add(b).multiplyScalar(0.5); padP.position.y += 0.1; padP.rotation.set(0.5, nico.root.rotation.y, Math.sin(lt * 8) * 0.12); });
});
// 22 — and ate pizza for breakfast
S(c("and", 5) - 0.06, "living", "day", 40, F(nico, { d: 5.4, d1: 4.8, yaw: 0.3, dy: 0.4, ly: -1.3 }), (lt) => {
  sit(nico, "living", 0, SOFA_Y, 6.0, Math.PI, 0.8); nico.face({ eyes: "happy", mouth: Math.sin(lt * 9) > 0 ? "open" : "grin" }); nico.arms[1].rotation.set(-1.9 + Math.sin(lt * 4) * 0.2, 0, -0.3);
  pizzaP.visible = true; pizzaP.scale.setScalar(0.9); const p = TP("living", 0.8, SOFA_Y + 0.05, 4.9); pizzaP.position.copy(p); pizzaP.rotation.set(0, 0.6, 0);
});
// 23 — But after three days: calendar
S(c("but") - 0.06, "kitchen", "day", 36, Push("kitchen", [10.8, 6.8, 6.6], [14.6, 6.6, 6], 0.12), (lt) => { REF.calendar.userData.setDays(3); });
// 24 — I noticed something weird
S(c("i", 5) - 0.06, "town", "dusk", 38, F(nico, { d: 4.8, d1: 4.1, yaw: 0.2, dy: 0.15, ly: -0.8 }), (lt) => {
  put(nico, "town", -12, 0.3, 2.2, -Math.PI / 2, 0.8); nico.face({ eyes: "squint", mouth: "flat", brows: "angry" }); nico.neck.rotation.y = Math.sin(lt * 2) * 0.3;
});
// 25 — The bus kept coming back
S(c("the", 6) - 0.06, "town", "dusk", 50, Push("town", [-26, 3.4, -1.5], [0, 4.0, 2.3], 0.06), (lt) => {
  bus("town", 8 - lt * 6, BUS_Z, Math.PI, { lights: 1 });
});
// 26 — even though nobody was left: door opens on an empty, dark bus
S(c("even", 2) - 0.06, "town", "dusk", 44, Push("town", [DOOR.x + 1.2, 3.6, 12], [DOOR.x, 3.2, DOOR.z - 1.2], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { lights: 1, door: clamp(lt / 0.6, 0, 1) });
});
// 27 — Then one night: dark town
S(c("then", 2) - 0.06, "town", "night", 52, Push("town", [16, 18, 18], [0, 2, -6], 0.1), (lt) => {});
// 28 — every phone in town beeped: NICO's phone lights up red in his dark room
S(c("every", 2) - 0.06, "bed", "night", 46, Push("bed", [-1.5, 6.2, 6.5], [6, 2.8, -6], 0.1), (lt) => {
  nicoInBed(lt); nico.face(lt > 0.6 ? EYES : SLEEP);
  const nb = new THREE.Box3().setFromObject(REF.night); phoneP.visible = true; phoneP.scale.setScalar(1.1); phoneP.position.set((nb.min.x + nb.max.x) / 2 + 0.7, nb.max.y + 0.05, (nb.min.z + nb.max.z) / 2 + 0.5); phoneP.rotation.set(-Math.PI / 2, 0, 0.3); phoneP.userData.setScreen("alert", lt);
  const on = Math.floor(lt * 3) % 2 === 0; ALERTL.position.copy(phoneP.position).add(V(0, 1.2, 0)); ALERTL.intensity = on ? 60 : 25;
});
// 29 — Emergency alert: last bus tomorrow (insert)
S(c("emergency") - 0.06, "bed", "night", 30, (u) => { const nb = new THREE.Box3().setFromObject(REF.night); const p = V((nb.min.x + nb.max.x) / 2 + 0.7, nb.max.y + 0.05, (nb.min.z + nb.max.z) / 2 + 0.5); return { pos: p.clone().add(V(0.25, 2.9 - u * 0.5, 0.9 - u * 0.15)), look: p }; }, (lt) => {
  const nb = new THREE.Box3().setFromObject(REF.night); phoneP.visible = true; phoneP.scale.setScalar(1.1); phoneP.position.set((nb.min.x + nb.max.x) / 2 + 0.7, nb.max.y + 0.05, (nb.min.z + nb.max.z) / 2 + 0.5); phoneP.rotation.set(-Math.PI / 2, 0, 0.3); phoneP.userData.setScreen("alert", lt);
  ALERTL.position.copy(phoneP.position).add(V(0, 1.2, 0)); ALERTL.intensity = Math.floor(lt * 3) % 2 === 0 ? 60 : 25;
});
// 30 — One passenger is still missing: NICO's face lit red
S(c("one", 3) - 0.06, "bed", "night", 36, F(nico, { d: 4.4, d1: 3.6, yaw: 0.25, dy: 0.1, ly: -0.6 }), (lt) => {
  put(nico, "bed", 6.2, 0, -3.0, -0.6, 0.8); nico.face(SCARED); phoneIn(nico, "alert", lt);
  ALERTL.position.copy(headC(nico)).add(V(-0.6, -0.6, 1.4)); ALERTL.intensity = Math.floor(lt * 3) % 2 === 0 ? 30 : 14;
});
// ======================= P3 =======================
// 31 — I looked outside: through the window, the bus on the street
S(c("i", 6) - 0.06, "town", "night", 44, Push("town", [HW.x + 0.6, 4.6, HW.z - 4.6], [HW.x, 4.0, 4], 0.08), (lt) => {
  winW.visible = true; winW.position.set(X.town + HW.x, 0.38, HW.z); bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
  put(nico, "town", HW.x - 1.0, 0.38, HW.z - 1.4, 0.15, 0.8); nico.face(EYES);
});
// 32 — The purple bus was parked in front of my house: low angle, night
S(c("the", 8) - 0.06, "town", "night", 52, Cm("town", [HW.x + 6, 1.0, 7.6], [HW.x - 3, 5.0, 2.3], [HW.x + 5.4, 1.0, 7.2], [HW.x - 3, 5.0, 2.3]), (lt) => {
  bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
});
// 33 — Then my phone rang
S(c("then", 3) - 0.06, "living", "night", 36, F(nico, { d: 4.6, d1: 4.0, yaw: -0.3, dy: 0.15, ly: -0.8 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(SCARED); phoneIn(nico, "call", lt);
});
// 34 — It was Kevin: phone insert
S(c("it", 3) - 0.06, "living", "night", 30, (u) => { const h = phoneP.position.clone(); return { pos: h.clone().add(V(0.25, 0.1, 1.6 - u * 0.25)), look: h }; }, (lt) => {
  put(nico, "living", 2, 0, 2, 0, 0.8); nico.face(SCARED); phoneIn(nico, "call", lt);
  nico.root.updateMatrixWorld(true); const h = hand(nico, 1); phoneP.position.copy(h); phoneP.position.y += 0.24; // camera reads it this frame
});
// 35 — He whispered: phone at the ear
S(c("he", 2) - 0.06, "living", "night", 36, F(nico, { d: 4.4, d1: 3.8, yaw: 0.35, dy: 0.15, ly: -0.7 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(WORRY); phoneIn(nico, "call", lt, true);
});
// 36 — "NICO, whatever you do..."
S(c("whatever") - 0.06, "living", "night", 32, F(nico, { d: 3.4, d1: 2.9, yaw: 0.15, dy: 0.05, ly: -0.4 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(FROZEN); phoneIn(nico, "call", lt, true);
});
// 37 — "don't get on that bus": the bus front, lights on
S(c("don't") - 0.06, "town", "night", 40, Push("town", [HW.x + 8.5, 2.2, 3.4], [HW.x + 1.3, 3.8, 2.3], 0.1), (lt) => {
  bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
});
// 38 — "There is no island."
S(c("there") - 0.06, "living", "night", 32, F(nico, { d: 3.2, d1: 2.6, yaw: -0.1, dy: 0.05, ly: -0.35 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(SCARED); phoneIn(nico, "call", lt, true);
});
// 39 — Knock! Knock!: the front door (east wall)
S(c("knock", 1) - 0.06, "living", "night", 46, Push("living", [5, 4.6, 6], [15, 4.0, 6], 0.12), (lt) => { flash(lt, 0.04); });
// 40 — Someone was at my door: NICO jumps
S(c("someone") - 0.06, "living", "night", 40, F(nico, { d: 5.4, d1: 4.8, yaw: -0.4, dy: 0.2, ly: -1.0 }), (lt) => {
  put(nico, "living", 2, 0, 2, Math.PI / 2 - 0.3, 0.8); nico.face(PANIC); nico.arms[0].rotation.set(-2.6, 0, -0.4); nico.arms[1].rotation.set(-2.6, 0, 0.4); nico.hips.position.y = 2 + Math.max(0, Math.sin(Math.min(lt, 0.5) * Math.PI * 2)) * 0.4;
});
// 41 — I looked through the window: NICO peeks behind the curtain
S(c("i", 8) - 0.06, "town", "night", 42, Push("town", [HW.x - 3.2, 4.4, HW.z - 4.8], [HW.x - 0.4, 3.8, HW.z + 2], 0.08), (lt) => {
  winW.visible = true; winW.position.set(X.town + HW.x, 0.38, HW.z); bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
  put(nico, "town", HW.x - 1.1, 0.38, HW.z - 0.9, 0.0, 0.8); nico.face(EYES); nico.neck.rotation.y = 0.3;
});
// 42 — and the driver was wearing Kevin's hoodie
S(c("and", 7) - 0.06, "town", "night", 36, Push("town", [HW.x + 0.1, 3.8, HW.z - 5.2], [HW.x + 0.1, 4.0, HW.z + 2], 0.14), (lt) => {
  winW.visible = true; winW.position.set(X.town + HW.x, 0.38, HW.z); bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
  put(driver, "town", HW.x + 0.3, 0.38, HW.z + 1.7, Math.PI, 1.15); driver.face({ eyes: "closed", mouth: "flat" }); driver.arms[1].rotation.set(-0.2, 0, 0.1);
});
// 43 — Should I open the door?
S(c("should") - 0.06, "living", "night", 34, F(nico, { d: 3.8, d1: 3.2, yaw: 0.2, dy: 0.1, ly: -0.6 }), (lt) => {
  put(nico, "living", 2, 0, 2, Math.PI / 2 - 0.3, 0.8); nico.face(SCARED); nico.neck.rotation.y = -0.4 + Math.sin(lt * 3) * 0.2;
});
// 44 — Tell me in the comments: NICO asks the viewer
S(c("tell") - 0.06, "living", "night", 38, F(nico, { d: 4.6, d1: 4.0, yaw: 0, dy: 0.15, ly: 0.4 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); talk(nico, lt, WORRY, "open"); shrug(nico, lt);
  return [{ fixed: [540, 470], text: "Open the door? YES or NO", at: 0.1, size: 50 }];
});
