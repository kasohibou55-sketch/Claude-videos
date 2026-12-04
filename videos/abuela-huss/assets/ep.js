// ABUELA HUSS — "En este pueblo la abuela es la mejor jugadora" (@synelite1 format)
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { resolveLimbs } from "./world.js";
import * as C from "./chars.js";
import * as L from "./props/lib.js";
import * as T from "./props/town.js";
import * as RN from "./props/rain.js";
import * as AB from "./props/abuela.js";
import { buildSets, lightRig, setDry, SETS, REF, X } from "./sets.js";
const { W, cue, DUR } = window.EP;
// ---------------- renderer (crisp: exposure 0.95, GTAO) ----------------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 900);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920); gtao.blendIntensity = 0.7;
gtao.updateGtaoMaterial({ radius: 0.8, distanceExponent: 1.5, thickness: 1.4, scale: 1, samples: 12 });
composer.addPass(gtao); composer.addPass(new OutputPass());
const hemi = new THREE.HemisphereLight("#eef6ff", "#a08a70", 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff4e0", 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04;
scene.add(key); scene.add(key.target);
function shadowBox(r) { Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 260 }); key.shadow.camera.updateProjectionMatrix(); }
// ---------------- cast ----------------
const hero = C.hero(), friend = C.friend(), coach = C.coach(), mom = C.mom(), mayor = C.mayor(), teacher = C.teacher(), grandma = C.grandma(), baker = C.baker();
const TOWNIE = [["#e53935", "#2f4b7a", "short", "#2b1a10"], ["#fdd835", "#3a3a3a", "long", "#e0b04a"], ["#8e24aa", "#2c2c35", "curly", "#111"], ["#00897b", "#4a3f35", "spiky", "#5b3421"], ["#fb8c00", "#2f4b7a", "pigtails", "#8a3a1a"], ["#ec407a", "#33363f", "bun", "#2b1a10"], ["#1e88e5", "#2c2c35", "short", "#9a9aa2"], ["#43a047", "#4a5a8a", "long", "#111"]];
const SKINS = ["#f2c8a0", "#d9a57c", "#8a5a3c", "#f6d5b5", "#b97a50", "#efc39b", "#a86a45", "#f2c8a0"];
const townies = TOWNIE.map(([sh, pa, hr, hc], i) => makeChar({ skin: SKINS[i], hair: hr, hairColor: hc, shirtColor: sh, pants: pa, shoes: ["#fff", "#222", "#d23b3b"][i % 3], lashes: hr === "long" || hr === "pigtails" || hr === "bun", seed: 40 + i }));
const CH = [hero, friend, coach, mom, mayor, teacher, grandma, baker, ...townies];
for (const c of CH) scene.add(c.root);
const dog = L.dog(); scene.add(dog);
const BALLS = Array.from({ length: 14 }, () => { const b = L.basketball(); scene.add(b); return b; });
const dogC = RN.dogInCoat(); scene.add(dogC);
const CLOUDS = Array.from({ length: 10 }, () => { const k = RN.cloud(); scene.add(k); return k; });
let cloudIdx = 0;
const UMB = ["#e53935", "#1e88e5", "#ffb300", "#8e24aa", "#43a047", "#ec407a", "#00897b", "#fb8c00"].map((c) => { const u = RN.umbrella(c); scene.add(u); return u; });
let umbIdx = 0;
const RAIN = RN.rainBox(70, 36, 70, 3200, 11); scene.add(RAIN);
const dryer = RN.hairDryer(); scene.add(dryer);
const boatP = RN.boat("#e8473a"); scene.add(boatP);
const ring = RN.swimRing(); scene.add(ring);
const FIRES = Array.from({ length: 4 }, (_, i) => { const f = RN.fire(i + 1); scene.add(f); return f; });
const sunP = RN.sun(); scene.add(sunP);
const RIP = Array.from({ length: 4 }, () => { const r = RN.ripples(3, 2.2); scene.add(r); return r; });
let ripIdx = 0; let FLASH = 0;
let ballIdx = 0; const ball = () => { const b = BALLS[ballIdx++]; b.visible = true; return b; };
// ---------------- pose helpers ----------------
const tmp = new THREE.Vector3();
function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; }
function walk(ch, t, sp = 1) { const p = t * 7 * sp, a = Math.sin(p) * 0.6; ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.8; ch.arms[1].rotation.x = a * 0.8; ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.07; }
function run(ch, t, sp = 1.6) { walk(ch, t, sp); ch.legs[0].rotation.x *= 1.4; ch.legs[1].rotation.x *= 1.4; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }const fwd = (ch) => new THREE.Vector3(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y));
// dribble: ball bounces between the hand and the floor, f bounces per second
function dribble(ch, b, t, f = 2.4, side = 1, floorY = null) {
  const arm = ch.arms[side > 0 ? 1 : 0], ph = Math.abs(Math.cos(Math.PI * t * f));
  arm.rotation.set(-0.55 - 0.25 * ph, 0, side * 0.15);
  ch.root.updateMatrixWorld(true);
  const hand = arm.localToWorld(tmp.set(0, -2.1, 0.15)).clone();
  const s = b.scale.x, r = 0.62 * s, fy = floorY ?? ch.root.position.y;
  const top = hand.y - 2 * r;
  b.position.set(hand.x, fy + Math.max(0, top - fy) * ph, hand.z);
  b.userData.ball.rotation.x = t * 9;
  return b;
}
// tiny dribble: the ball is bigger than the kid; he slaps it from below with both arms up
function tinyDribble(ch, b, t, f = 2.2) {
  const ph = Math.abs(Math.sin(Math.PI * t * f));
  ch.arms[0].rotation.set(-2.6 + ph * 0.3, 0, -0.25); ch.arms[1].rotation.set(-2.6 + ph * 0.3, 0, 0.25);
  const p = ch.root.position.clone().addScaledVector(fwd(ch), 1.05);
  b.position.set(p.x, ch.root.position.y + ph * 0.9, p.z); b.userData.ball.rotation.x = t * 7;
  ch.hips.position.y = 2 + ph * 0.25;
  return b;
}
const shrink = (lt, a, b, t0, d) => lerp(a, b, eio(seg(lt, t0, d)));
// ---------------- cameras ----------------
function F(ch, o) { return (u) => { const hc = headC(ch); const k = o.k ?? 1.45; const d = k * lerp(o.d, o.d1 ?? o.d, u) * (o.abs ? 1 : Math.max(ch.scale, o.min ?? 0.15)); const yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; return { pos: hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.02, Math.cos(a) * d)), look: hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)) }; }; }
function Cm(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
// ---------------- SHOTS ----------------
const SH = []; const S = (t, set, mode, fov, cam, fn) => SH.push({ t, set, mode, fov, cam, fn });
const c = cue;
// ---- rain helpers ----
function hand(ch, side = 1) { ch.root.updateMatrixWorld(true); return ch.arms[side > 0 ? 1 : 0].localToWorld(new THREE.Vector3(0, -2.05, 0.1)); }
// a cloud floating above a character's head (o: s size, dark, rain, mood, pop 0..1, up, ground)
function cloudOn(ch, lt, o = {}) {
  ch.root.updateMatrixWorld(true); const hc = headC(ch);
  return cloudAt(V(hc.x, hc.y + (o.up ?? 2.6) * ch.scale, hc.z), lt, { ...o, s: (o.s ?? 1) * ch.scale, ground: o.ground ?? ch.root.position.y });
}
function cloudAt(p, lt, o = {}) {
  const k = CLOUDS[cloudIdx++]; k.visible = true; const s = Math.max(0.001, (o.s ?? 1) * (o.pop ?? 1));
  k.position.copy(p); k.rotation.set(0, o.ry ?? 0, 0); k.scale.setScalar(s);
  k.userData.set(lt, { dark: o.dark ?? 0, rain: o.rain ?? 0.7, mood: o.mood });
  k.userData.setRainH(Math.max(0.3, (p.y - (o.ground ?? 0)) / s - 0.7));
  return k;
}
// heavy rain all around a point (k 0..1)
function rainAround(x, z, lt, k = 1, y = 0) { RAIN.visible = true; RAIN.position.set(x, y, z); RAIN.userData.setRain(lt + 3, k, 26); }
// umbrella held over the head (right hand)
function umbOn(ch, i = 0) {
  ch.arms[1].rotation.set(-1.05, 0, 0.25); const h = hand(ch, 1); const u = UMB[(umbIdx++ + i) % UMB.length]; u.visible = true; u.scale.setScalar(ch.scale);
  u.position.set(h.x, h.y - 0.15 * ch.scale, h.z); u.rotation.set(0, 0, -0.08); return u;
}
function rip(x, y, z, lt, s = 1) { const r = RIP[ripIdx++ % RIP.length]; r.visible = true; r.position.set(x, y + 0.03, z); r.scale.setScalar(s); r.userData.setT(lt); return r; }
const flash = (lt, at = 0.05) => { const k = lt - at; FLASH = k < 0 ? 0 : k < 0.06 ? 0.85 : Math.max(0, 0.85 - (k - 0.06) * 4); };
const TP = (set, x, y, z) => V(X[set] + x, y, z);
// townspeople spread along the road (dir: 1 walk +x), each optional cloud / umbrella
function crowdLine(lt, set, xs, z, ry, fn) { townies.forEach((p, i) => { if (i >= xs.length) return; put(p, set, xs[i], 0.03, z + (i % 2) * 1.4, ry, i % 3 === 1 ? 0.8 : 1); fn && fn(p, i); }); }
const PANIC = { eyes: "wide", mouth: "o", brows: "up" };

// ---- ABUELA HUSS props + helpers ----
const caneP = AB.cane(); scene.add(caneP);
const knit = AB.knitting(); scene.add(knit);
const book = AB.autographBook(); scene.add(book);
const trophyP = AB.trophy(); scene.add(trophyP);
const SIGNS = [["ABUELA", "#ffd400", "#d62d20"], ["#1 ABUELA", "#2a3f9e", "#ffffff"], ["TE AMO ABUELA", "#ff7eb6", "#ffffff"], ["ABUELA", "#d62d20", "#ffffff"], ["GO ABUELA!", "#2f7a4a", "#ffffff"], ["ABUELA", "#ffd400", "#2a3f9e"]].map(([t, c1, c2]) => { const s = AB.fanSign(t, c1, c2); scene.add(s); return s; });
const remote = new THREE.Group(); { const b = L.rb(0.3, 0.8, 0.12, L.M("#222"), 0.05); remote.add(b); const r = L.cy(0.07, 0.07, 0.06, L.M("#e53935", { emissive: "#e53935", emissiveIntensity: 0.6 }), 12); L.at(r, 0, 0.22, 0.07, Math.PI / 2, 0, 0); remote.add(r); } scene.add(remote);
let signIdx = 0; let POST = null;
const SB = () => { REF.scoreboard.userData.labels = ["ABUELA", "HUSS"]; return REF.scoreboard.userData; };
// cane held in a hand (crook at the hand), tip on the floor
function caneIn(ch, side = 0, lean = 0.12) {
  ch.arms[side > 0 ? 1 : 0].rotation.set(-0.35, 0, side > 0 ? 0.12 : -0.12); const h = hand(ch, side);
  caneP.visible = true; const fy = ch.root.position.y; const s = Math.max(0.3, (h.y - fy) / 3.2); caneP.scale.setScalar(s);
  caneP.position.set(h.x, fy, h.z); caneP.rotation.set(lean, ch.root.rotation.y, 0); caneP.position.y = fy; return caneP;
}
// knitting held in front of the chest with both hands
function knitIn(ch, lt, L2 = 1) {
  ch.arms[0].rotation.set(-1.25 + Math.sin(lt * 14) * 0.08, 0, 0.35); ch.arms[1].rotation.set(-1.25 - Math.sin(lt * 14) * 0.08, 0, -0.35);
  const a = hand(ch, 0), b = hand(ch, 1); knit.visible = true; knit.scale.setScalar(ch.scale);
  knit.position.copy(a).add(b).multiplyScalar(0.5); knit.position.y += 0.35 * ch.scale; knit.rotation.set(0, ch.root.rotation.y, 0); knit.userData.setLen(L2); return knit;
}
function signIn(ch, lt, side = 1) {
  const s = SIGNS[signIdx++ % SIGNS.length]; s.visible = true; s.scale.setScalar(ch.scale);
  ch.arms[side > 0 ? 1 : 0].rotation.set(-2.7 + Math.sin(lt * 9 + signIdx) * 0.12, 0, side > 0 ? 0.1 : -0.1); const h = hand(ch, side);
  s.position.set(h.x, h.y - 0.2 * ch.scale, h.z); s.rotation.set(0, ch.root.rotation.y, Math.sin(lt * 9 + signIdx) * 0.08); return s;
}
// sitting pose on a seat whose top is at seatY
function sit(ch, set, x, seatY, z, ry = 0, s = 1) { put(ch, set, x, seatY - 1.55 * s, z, ry, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -1.45; return ch; }
// ball flying on a parabola from p0 to p1 (k 0..1), apex h above the straight line
function arcBall(b, p0, p1, k, h = 5) { k = clamp(k, 0, 1); b.position.lerpVectors(p0, p1, k); b.position.y += Math.sin(Math.PI * k) * h; b.userData.ball.rotation.x = k * 14; return b; }
// ball through the net: from above the rim down to below it
function swishBall(b, rim, k) { k = clamp(k, 0, 1); b.position.set(rim.x, rim.y + 1.6 - k * 4.2, rim.z); b.userData.ball.rotation.x = k * 6; return b; }
// both arms up (cheer)
function cheer(ch, lt, i = 0) { const w = Math.sin(lt * 10 + i) * 0.2; ch.arms[0].rotation.set(-2.8 + w, 0, -0.25); ch.arms[1].rotation.set(-2.8 - w, 0, 0.25); ch.hips.position.y = 2 + Math.abs(Math.sin(lt * 8 + i)) * 0.15; }
const RIMC = () => TP("court", 0, 10, -21), RIMG = () => TP("gym", 0, 10, -23.5);
const HAPPY = { eyes: "happy", mouth: "grin" };
// full gym: both bleachers crowded and cheering
function fullGym(lt, k = 0.8) { REF.crowdW.visible = REF.crowdE.visible = true; REF.crowdW.userData.setPose(lt, k); REF.crowdE.userData.setPose(lt + 0.4, k); }
const referee = C.referee(); CH.push(referee); scene.add(referee.root);
let SOFA_Y = 2.5;
// ======================= P1 =======================
// 1 — En este pueblo: aerial town, grandma dribbling down the road with her cane, neighbours stare
S(0, "town", "day", 50, Cm("town", [4, 22, 9], [3, 0, -1.5], [6, 21, 8.5], [5, 0, -1.5]), (lt) => {
  townies.forEach((p, i) => { if (i > 3) return; const [x, z] = [[-10, -5.6], [-4, 5.8], [12, 6.2], [16, -5.8]][i]; put(p, "town", x, 0.38, z, x < 4 ? Math.PI / 2 : -Math.PI / 2); idle(p, lt + i); p.face({ eyes: "wide", mouth: "o" }); });
  put(grandma, "town", 2 + lt * 2.0, 0.03, 0, Math.PI / 2); walk(grandma, lt, 0.8); dribble(grandma, ball(), lt, 2.6); caneIn(grandma, 0); grandma.face(HAPPY);
});
// 2 — la abuela: close on grandma, cane + dribble
S(c("abuela", 1) - 0.06, "town", "day", 42, F(grandma, { d: 7.0, yaw: -0.35, dy: 0.2, ly: -1.2 }), (lt) => {
  put(grandma, "town", 6, 0.03, 0, 0.3); dribble(grandma, ball(), lt, 2.6); caneIn(grandma, 0); grandma.face(HAPPY);
});
// 3 — la mejor jugadora: grandma dunks and hangs on the rim (outdoor court)
S(c("mejor", 1) - 0.06, "court", "day", 50, Cm("court", [2.4, 7.6, -8], [0, 8.2, -21], [2.0, 7.6, -8.6], [0, 8.2, -21]), (lt) => {
  put(grandma, "court", 0, 4.0 + Math.sin(lt * 6) * 0.08, -20.1, 0); grandma.arms[0].rotation.set(-3.05, 0, -0.15); grandma.arms[1].rotation.set(-3.05, 0, 0.15); grandma.legs[0].rotation.x = 0.3; grandma.legs[1].rotation.x = -0.2; grandma.face({ eyes: "happy", mouth: "laugh" });
  swishBall(ball(), RIMC(), lt / 0.6);
});
// 4-6 — HUSS! x3 : HUSS dribbling hard on the court
for (const [n, cam] of [[1, { d: 6.5, yaw: 0.5, dy: -1.6, ly: -1.2 }], [2, { d: 6.0, yaw: -0.6, dy: 0.4, ly: -1.4 }], [3, { d: 5.2, yaw: 0.1, dy: -1.6, ly: -1.3 }]]) S(c("huss", n) - 0.06, "court", "day", 48, F(hero, cam), (lt) => {
  put(hero, "court", 0, 0.03, 2, 0.2, 0.8); dribble(hero, ball(), lt + n * 0.2, 3.2); hero.face({ eyes: "squint", mouth: "grin" });
});
// 7 — Mira: HUSS talks to the camera, ball in hand
S(c("mira") - 0.06, "court", "day", 44, F(hero, { d: 4.2, yaw: 0.25, dy: 0.1, ly: -0.5 }), (lt) => {
  put(hero, "court", 0, 0.03, 2, 0.2, 0.8); idle(hero, lt); talk(hero, lt, HAPPY); hero.arms[1].rotation.set(-1.2, 0, 0.3); const h = hand(hero, 1); const b = ball(); b.position.set(h.x, h.y + 0.55, h.z);
});
// 8 — el mejor jugador del barrio: ball spinning on his finger, his trophy on the bench
S(c("mejor", 2) - 0.06, "court", "day", 46, F(hero, { d: 6.8, yaw: -0.45, dy: 0.6, ly: 0.4 }), (lt) => {
  put(hero, "court", -10, 0.03, 6, 1.2, 0.8); hero.face({ eyes: "happy", mouth: "smirk" }); hero.arms[1].rotation.set(-3.0, 0, 0.1); const h = hand(hero, 1); const b = ball(); b.position.set(h.x, h.y + 0.75, h.z); b.userData.ball.rotation.y = lt * 20;
  trophyP.visible = true; trophyP.position.set(X.court - 13.5, 1.75, 4.6); trophyP.rotation.set(0, 1.2, 0);
});
// 9 — O eso creía: his smile drops
S(c("o") - 0.06, "court", "day", 40, F(hero, { d: 4.4, d1: 3.6, yaw: 0.15, dy: 0.1, ly: -0.3 }), (lt) => {
  put(hero, "court", -10, 0.03, 6, 1.2, 0.8); idle(hero, lt); hero.face({ eyes: "wide", mouth: lt < 0.3 ? "smirk" : "o", brows: "up" });
});
// 10 — Porque mi abuela juega todos los días en la cancha: wide court, grandma plays, HUSS watches
S(c("porque") - 0.06, "court", "day", 44, Cm("court", [8, 8, 15], [0, 2.5, -4], [7, 7.5, 14], [0, 2.5, -5]), (lt) => {
  put(grandma, "court", -2 + Math.sin(lt * 1.5) * 3, 0.03, -6, Math.PI + 0.3); run(grandma, lt, 1.2); dribble(grandma, ball(), lt, 3); grandma.face(HAPPY);
  put(hero, "court", 6, 0.03, 8, Math.PI - 0.3, 0.8); hero.face({ eyes: "wide", mouth: "o" }); idle(hero, lt);
});
// 11 — todos los días: low, close crossover dribble
S(c("todos", 1) - 0.06, "court", "day", 46, F(grandma, { d: 7.0, yaw: -0.4, dy: -0.8, ly: -1.2 }), (lt) => {
  put(grandma, "court", 0, 0.03, -4, 0.4); dribble(grandma, ball(), lt, 3.4, lt % 0.6 < 0.3 ? 1 : -1); grandma.face({ eyes: "squint", mouth: "grin" });
});
// 12 — Mete triples con su bastón: side view, grandma swings the cane like a golf club, the ball flies to the hoop
S(c("mete") - 0.06, "court", "day", 46, Cm("court", [13, 5.2, 1.6], [0, 3.4, 0.6], [12.4, 5.4, 1.2], [0, 3.6, 0.2]), (lt) => {
  put(grandma, "court", 0, 0.03, 2, Math.PI); grandma.face({ eyes: "squint", mouth: "grin", brows: "angry" });
  const sw = eio(clamp(lt / 0.3, 0, 1)), a = 0.9 - 2.6 * sw; grandma.arms[0].rotation.set(a, 0, -0.15); grandma.arms[1].rotation.set(a, 0, 0.15);
  const h = hand(grandma, 1); caneP.visible = true; caneP.scale.setScalar(0.85); caneP.position.copy(h); caneP.rotation.set(a + Math.PI, Math.PI, 0, "YXZ");
  const b = ball(); if (lt < 0.22) b.position.set(X.court, 0.62, 0.6); else arcBall(b, V(X.court, 0.8, 0.4), V(X.court, 11.2, -21), (lt - 0.22) / 1.0, 5);
});
// 13 — bastón: from the side of the hoop, the ball drops through the net (swish)
const T13 = () => (c("baston") - 0.06) - (c("mete") - 0.06);
S(c("baston") - 0.06, "court", "day", 42, Cm("court", [4, 8.4, -11], [0, 10.6, -21], [3.4, 8.4, -11.6], [0, 10.4, -21]), (lt) => {
  const k = (lt + T13() - 0.22) / 1.0; const b = ball(); if (k < 1) arcBall(b, V(X.court, 0.8, 0.2), V(X.court, 11.2, -21), k, 5); else swishBall(b, RIMC(), 0.095 + (k - 1) * 2);
});
// 14 — Dribla mientras teje una bufanda: hands knitting, the ball keeps bouncing in front of her
S(c("dribla") - 0.06, "court", "day", 44, F(grandma, { d: 5.4, yaw: 0.45, dy: -0.6, ly: -1.2 }), (lt) => {
  put(grandma, "court", 0, 0.03, -4, 0.2); knitIn(grandma, lt, 0.8 + lt * 0.8); grandma.face({ eyes: "closed", mouth: "smile" });
  const b = ball(); const p = grandma.root.position.clone().addScaledVector(fwd(grandma), 1.4); const ph = Math.abs(Math.cos(Math.PI * lt * 2.6)); b.position.set(p.x + 1.7, 0.62 + ph * 1.6, p.z - 0.4); b.userData.ball.rotation.x = lt * 9;
});
// 15 — bufanda: close on the knitting, the scarf grows fast
S(c("bufanda") - 0.06, "court", "day", 36, (u) => { const k = knit.position; return { pos: V(k.x + 1.4, k.y + 0.4, k.z + 4.6), look: V(k.x, k.y - 0.9, k.z) }; }, (lt) => {
  put(grandma, "court", 0, 0.03, -4, 0.2); knitIn(grandma, lt * 2, 1.2 + lt * 1.6); grandma.face({ eyes: "happy", mouth: "smile" });
});
// 16 — Le robó el balón al entrenador: the coach dribbles, grandma snatches it
S(c("le", 1) - 0.06, "court", "day", 46, Cm("court", [9, 6, 8], [0, 3, -2], [8, 5.8, 7], [0, 3, -2]), (lt) => {
  put(coach, "court", 1.6, 0.03, -2, -Math.PI / 2 + 0.3); coach.face({ eyes: "wide", mouth: "o", brows: "up" });
  put(grandma, "court", -1.8 + Math.min(lt, 0.4) * 0.8, 0.03, -2, Math.PI / 2 - 0.2); grandma.face({ eyes: "squint", mouth: "smirk" });
  const b = ball(); if (lt < 0.35) { dribble(coach, b, lt, 2.4); grandma.arms[1].rotation.set(-1.4, 0, 0.2); } else dribble(grandma, b, lt, 3);
});
// 17 — y el entrenador lloró
S(c("y", 1) - 0.06, "court", "day", 42, F(coach, { d: 4.8, yaw: 0.3, dy: 0.2 }), (lt) => {
  put(coach, "court", 1.6, 0.03, -2, 0.3); coach.face({ eyes: "sad", mouth: "wobble", tears: 1 }); coach.arms[1].rotation.set(-0.2, 0, 0.25); coach.arms[0].rotation.set(-0.2, 0, -0.25); coach.neck.rotation.x = -0.25; coach.root.rotation.z = Math.sin(lt * 18) * 0.03;
});
// 18 — El perro le trae el balón: the dog runs to grandma with the ball in its mouth
S(c("perro", 1) - 0.06, "court", "day", 46, Cm("court", [10, 4.5, 10], [0, 2, -1], [9, 4.3, 9], [-1, 2, -1]), (lt) => {
  put(grandma, "court", -4, 0.03, -2, Math.PI / 2 - 0.3); caneIn(grandma, 0); grandma.face(HAPPY);
  dog.visible = true; dog.position.set(X.court + 6 - lt * 4.5, 0, -1); dog.rotation.y = -Math.PI / 2; dog.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(lt * 16 + i * 1.6) * 0.7)); dog.userData.tail.rotation.z = Math.sin(lt * 20) * 0.6;
  dog.updateMatrixWorld(true); const m = dog.userData.head.localToWorld(tmp.set(0, -0.2, 1.3)).clone(); const b = ball(); b.scale.setScalar(0.7); b.position.copy(m);
});
// 19 — como si fuera su jefa: the dog sits and presents the ball, grandma pats it
S(c("como") - 0.06, "court", "day", 42, Cm("court", [2.5, 5.0, 10], [-2.0, 2.6, -1.5], [2.0, 5.0, 9.4], [-2.0, 2.6, -1.5]), (lt) => {
  put(grandma, "court", -4, 0.03, -2, Math.PI / 2 - 0.3); grandma.face({ eyes: "happy", mouth: "smile" }); grandma.arms[1].rotation.set(-1.1, 0, 0.2); caneIn(grandma, 0);
  dog.visible = true; dog.position.set(X.court + 0.4, 0, -1.4); dog.rotation.y = -Math.PI / 2 - 0.2; dog.userData.tail.rotation.z = Math.sin(lt * 22) * 0.7; dog.userData.head.rotation.x = -0.3;
  dog.updateMatrixWorld(true); const m = dog.userData.head.localToWorld(tmp.set(0, -0.2, 1.3)).clone(); const b = ball(); b.scale.setScalar(0.7); b.position.copy(m);
});
// 20 — Hasta el alcalde le pide autógrafos (town)
function mayorBook() {
  put(mayor, "town", -6.2, 0.03, 0.2, -Math.PI / 2 + 0.2); mayor.face({ eyes: "sparkle", mouth: "grin" }); mayor.arms[0].rotation.set(-1.4, 0, 0.3); mayor.arms[1].rotation.set(-1.4, 0, -0.3);
  const a = hand(mayor, 0), b2 = hand(mayor, 1); book.visible = true; book.position.copy(a).add(b2).multiplyScalar(0.5); book.position.y += 0.3; book.rotation.set(-0.5, mayor.root.rotation.y, 0, "YXZ");
}
S(c("hasta") - 0.06, "town", "day", 46, Cm("town", [-8.6, 5.0, 8.6], [-8.1, 3.6, 0], [-8.4, 5.0, 8.0], [-8.1, 3.6, 0]), (lt) => {
  put(grandma, "town", -10, 0.03, 0, Math.PI / 2 - 0.2); caneIn(grandma, 0); grandma.face({ eyes: "happy", mouth: "smirk" }); mayorBook();
  return [{ who: mayor, text: "¡Un autógrafo, por favor!", at: 0.15, size: 40 }];
});
// 21 — autógrafos: grandma signs the book (close)
S(c("autografos") - 0.06, "town", "day", 38, Cm("town", [-8.2, 7.6, 3.8], [-8.0, 3.4, 0.2], [-8.2, 7.4, 3.4], [-8.0, 3.4, 0.2]), (lt) => {
  put(grandma, "town", -10, 0.03, 0, Math.PI / 2 - 0.2); caneIn(grandma, 0); grandma.face({ eyes: "happy", mouth: "smile" }); grandma.arms[1].rotation.set(-1.2, 0, -0.1); mayorBook();
  book.userData.pen.position.set(0.3 + Math.sin(lt * 14) * 0.25, 0.1 + Math.sin(lt * 7) * 0.1, 0.15);
});
// 22 — Y mis amigos ya no quieren jugar conmigo: friends walk away, HUSS alone with the ball
S(c("y", 2) - 0.06, "court", "day", 46, Cm("court", [4, 6, 14], [0, 2.5, 2], [3.4, 5.8, 13], [0, 2.5, 1]), (lt) => {
  put(hero, "court", 0, 0.03, 4, 0.1, 0.8); hero.face({ eyes: "sad", mouth: "frown" }); hero.arms[1].rotation.set(-0.9, 0, 0.2); const h2 = hand(hero, 1); const b = ball(); b.position.set(h2.x, h2.y + 0.5, h2.z);
  [friend, townies[0], townies[3]].forEach((p, i) => { put(p, "court", -2.4 + i * 2.4, 0.03, -2 - lt * 2.4, Math.PI, 0.8); walk(p, lt + i * 0.3, 0.9); });
});
// 23 — jugar conmigo: HUSS sits alone on the bench
S(c("jugar", 1) - 0.06, "court", "day", 44, F(hero, { d: 5.0, yaw: 0.25, dy: 0.6 }), (lt) => {
  sit(hero, "court", -13.0, 1.75, 6, Math.PI / 2, 0.8); hero.face({ eyes: "sad", mouth: "frown" }); hero.arms[0].rotation.set(-0.5, 0, 0); hero.arms[1].rotation.set(-0.5, 0, 0);
  const b = ball(); b.position.set(X.court - 10.6, 0.62, 6.8);
});
// 24 — Bro, ¿dónde está tu abuela?
S(c("bro") - 0.06, "court", "day", 44, Cm("court", [5, 5.5, 12], [0.5, 3.4, 4], [4.4, 5.4, 11.4], [0.5, 3.4, 4]), (lt) => {
  put(hero, "court", -1.2, 0.03, 4, 0.9, 0.8); hero.face({ eyes: "open", mouth: "flat" }); idle(hero, lt);
  put(friend, "court", 2.2, 0.03, 4.4, -1.1, 0.8); talk(friend, lt, { eyes: "sparkle", mouth: "grin" }); friend.arms[1].rotation.set(-0.9, 0, -0.5);
  return [{ who: friend, text: "Bro, ¿dónde está tu abuela?", at: 0.1, size: 40 }];
});
// ======================= P2 =======================
// 25-26 — HUSS! HUSS!: determined, he trains alone in the gym
for (const [n, cam] of [[4, { d: 5.8, yaw: 0.5, dy: -1.6, ly: -1.2 }], [5, { d: 5.4, yaw: -0.4, dy: -1.2, ly: -1.0 }]]) S(c("huss", n) - 0.06, "gym", "day", 48, F(hero, cam), (lt) => {
  put(hero, "gym", 0, 0.03, 6, 0.2, 0.8); dribble(hero, ball(), lt + n * 0.3, 3.4); hero.face({ eyes: "squint", mouth: "grin", brows: "angry" });
});
// 27 — Entonces llegó la gran final: aerial full gym
S(c("entonces", 1) - 0.06, "gym", "day", 56, Cm("gym", [16, 24, 30], [0, 4, 0], [12, 23, 28], [0, 4, -2]), (lt) => {
  fullGym(lt, 0.9); SB().set(0, 0, 4, "10:00");
  put(hero, "gym", 0, 0.03, 2.4, Math.PI, 0.8); idle(hero, lt); put(grandma, "gym", 0, 0.03, -2.4, 0); caneIn(grandma, 0); idle(grandma, lt);
});
// 28 — gran final: low angle up to the scoreboard, crowd roaring
S(c("gran") - 0.06, "gym", "day", 60, Cm("gym", [14, 12, 8], [-20, 6, -4], [13, 11.6, 6], [-20, 6.4, -6]), (lt) => { fullGym(lt, 1); SB().set(0, 0, 4, "10:00"); });
// 29 — Yo contra mi abuela: face-off at centre court, referee holds the ball up
S(c("yo", 2) - 0.06, "gym", "day", 46, Cm("gym", [15, 6, 0.3], [0, 3.2, 0], [14.2, 5.8, 0.3], [0, 3.2, 0]), (lt) => {
  fullGym(lt, 0.7); put(hero, "gym", 0, 0.03, 2.4, Math.PI, 0.8); hero.face({ eyes: "squint", mouth: "flat", brows: "angry" });
  put(grandma, "gym", 0, 0.03, -2.4, 0); grandma.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); caneIn(grandma, 0);
  put(referee, "gym", -3.2, 0.03, 0, Math.PI / 2); referee.face({ eyes: "open", mouth: "flat" }); referee.arms[1].rotation.set(-2.8, 0, 0); const h = hand(referee, 1); const b = ball(); b.position.set(h.x, h.y + 0.6, h.z);
});
// 30 — abuela: close on her squinting eyes
S(c("abuela", 4) - 0.06, "gym", "day", 34, F(grandma, { d: 3.6, yaw: 0.2, dy: 0.05 }), (lt) => {
  fullGym(lt, 0.7); put(grandma, "gym", 0, 0.03, -2.4, 0.2); grandma.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); caneIn(grandma, 0);
});
// 31 — El gimnasio estaba lleno: the crowd, close
S(c("gimnasio") - 0.06, "gym", "day", 50, Cm("gym", [-6, 5, 8], [-20, 7, -2], [-6, 5.2, 6], [-20, 7, -4]), (lt) => { fullGym(lt, 1); });
// 32 — Todo el pueblo gritaba su nombre: front-row fans with ABUELA signs
S(c("todo", 1) - 0.06, "gym", "day", 48, Cm("gym", [-7.5, 6.6, 7], [-17.5, 4.8, 2], [-8, 6.6, 6], [-17.5, 4.8, 1.5]), (lt) => {
  fullGym(lt, 1); [mayor, mom, friend, coach, baker].forEach((p, i) => { put(p, "gym", -17.5, 0.03, -1.6 + i * 1.9, Math.PI / 2, p === friend ? 0.8 : 1); signIn(p, lt + i, i % 2 ? -1 : 1); p.face({ eyes: "happy", mouth: "laugh" }); });
  return [{ who: friend, text: "¡ABUELA! ¡ABUELA!", at: 0.6, size: 44 }];
});
// 33 — Ella metió diez triples seguidos sin mirar: grandma shoots from deep, eyes closed
S(c("ella", 1) - 0.06, "gym", "day", 50, Cm("gym", [1.6, 4.6, 3], [0.5, 7, -16], [1.4, 4.8, 2.2], [0.5, 7.2, -16]), (lt) => {
  fullGym(lt, 1); put(grandma, "gym", 0, 0.03, -6, 0.1); grandma.face({ eyes: "closed", mouth: "smirk" }); grandma.arms[0].rotation.set(-2.9, 0, -0.1); grandma.arms[1].rotation.set(-2.9, 0, 0.1);
  const P0 = V(X.gym, 6.2, -6.6), R = RIMG(); for (let j = 0; j < 3; j++) { const k = (lt - j * 0.3) / 0.8; if (k > 0 && k < 1.3) { const b = ball(); if (k < 1) arcBall(b, P0, V(R.x, R.y + 1.2, R.z), k, 4); else swishBall(b, R, 0.1 + (k - 1) * 2); } }
});
// 34 — diez: the scoreboard counts up
S(c("diez") - 0.06, "gym", "day", 40, Cm("gym", [0, 17, 24], [0, 21.5, 0], [0, 17.2, 22.5], [0, 21.5, 0]), (lt, d) => { fullGym(lt, 1); SB().set(Math.min(30, Math.floor((lt / d) * 27) + 3), 0, 4, "6:12"); });
// 35 — sin mirar: grandma knits, the ball flies backwards over her head into the hoop
S(c("sin") - 0.06, "gym", "day", 44, F(grandma, { d: 5.4, yaw: 0.5, dy: -0.4, ly: -0.6 }), (lt) => {
  fullGym(lt, 1); put(grandma, "gym", 0, 0.03, -6, 0.3); knitIn(grandma, lt, 1.6); grandma.face({ eyes: "closed", mouth: "smile" });
  const R = RIMG(); const k = lt / 0.6; const b = ball(); if (k < 1) arcBall(b, V(X.gym + 0.3, 5.6, -6.4), V(R.x, R.y + 1.2, R.z), k, 4); else swishBall(b, R, 0.1 + (k - 1) * 2);
});
// 36 — Yo perdía por cincuenta puntos: scoreboard 52 - 2
S(c("yo", 3) - 0.06, "gym", "day", 40, Cm("gym", [0, 17, 24], [0, 21.5, 0], [0, 17.2, 22.5], [0, 21.5, 0]), (lt) => { fullGym(lt, 1); SB().set(52, 2, 4, "1:00"); });
// 37 — cincuenta: HUSS in despair
S(c("cincuenta") - 0.06, "gym", "day", 40, F(hero, { d: 3.4, yaw: 0.2, dy: 0.1 }), (lt) => {
  fullGym(lt, 0.5); put(hero, "gym", 4, 0.03, 4, -0.4, 0.8); hero.face({ eyes: "sad", mouth: "wobble", tears: 1 }); hero.arms[0].rotation.set(-0.2, 0, 0.2); hero.arms[1].rotation.set(-0.2, 0, -0.2);
});
// 38 — Pero entonces miré el reloj: HUSS looks up
S(c("pero", 1) - 0.06, "gym", "day", 44, F(hero, { d: 4.0, yaw: -0.3, dy: -1.2, ly: 0.4 }), (lt) => {
  fullGym(lt, 0.5); put(hero, "gym", 4, 0.03, 4, Math.PI - 0.4, 0.8); hero.neck.rotation.x = -0.45; hero.face({ eyes: "open", mouth: "flat" });
});
// 39 — el reloj: the clock ticks to 8:00
S(c("reloj") - 0.06, "gym", "day", 34, Cm("gym", [-12, 13, -21], [-17, 17, -37.7], [-12.6, 13.4, -22.5], [-17, 17, -37.7]), (lt) => { REF.clock.userData.setTime(7, 59 + clamp(lt / 0.4, 0, 1)); });
// 40 — Eran las ocho de la noche: HUSS gets the idea
S(c("eran") - 0.06, "gym", "day", 40, F(hero, { d: 3.2, yaw: 0.3, dy: 0.1 }), (lt) => {
  fullGym(lt, 0.5); put(hero, "gym", 4, 0.03, 4, -0.4, 0.8); hero.face({ eyes: "sparkle", mouth: "smirk" }); hero.arms[1].rotation.set(-2.4, 0, 0.3); REF.clock.userData.setTime(8, 0);
});
// 41 — Y a las ocho, mi abuela siempre ve su telenovela: living room, grandma crying at the TV
function livingGrandma(lt) { sit(grandma, "living", 0, SOFA_Y, 6.4, Math.PI); grandma.face({ eyes: "sad", mouth: "wobble", tears: 1 }); knitIn(grandma, lt, 1.4); }
S(c("y", 3) - 0.06, "living", "night", 46, Cm("living", [-4, 4.6, -2], [0.5, 3.4, 6], [-3.6, 4.6, -1.4], [0.5, 3.4, 6]), (lt) => { livingGrandma(lt); });
// 42 — telenovela: the TV
S(c("telenovela", 1) - 0.06, "living", "night", 40, Cm("living", [1.5, 4.6, -1], [0, 4.4, -10], [1.0, 4.6, -2], [0, 4.4, -10]), (lt) => { REF.tvPic.material.color.setScalar(0.95 + 0.05 * Math.sin(lt * 9)); });
// 43 — Puse la telenovela en la pantalla gigante: HUSS presses the remote
S(c("puse") - 0.06, "gym", "day", 42, F(hero, { d: 4.2, yaw: 0.6, dy: 0.2, ly: -0.6 }), (lt) => {
  fullGym(lt, 0.5); put(hero, "gym", 4, 0.03, 4, Math.PI - 0.3, 0.8); hero.face({ eyes: "squint", mouth: "smirk" }); hero.arms[1].rotation.set(-1.9, 0, 0.1); const h = hand(hero, 1);
  remote.visible = true; remote.position.copy(h); remote.rotation.set(-1.9 + Math.PI / 2, hero.root.rotation.y, 0, "YXZ"); remote.scale.setScalar(0.8);
});
// 44 — pantalla gigante: the jumbotron switches to the telenovela
S(c("pantalla") - 0.06, "gym", "day", 52, Cm("gym", [8, 9, -16], [0, 19.5, -36.8], [7.4, 9.2, -16.8], [0, 19.5, -36.8]), (lt) => { fullGym(lt, 0.2); REF.bigScreen.userData.setMode(lt > 0.15 ? "tele" : "off", lt); });
// 45 — Ella se sentó en el banco: grandma sits on the bench, staring up at the screen
S(c("ella", 2) - 0.06, "gym", "day", 46, Cm("gym", [-7.6, 4.6, 9.4], [-13.6, 3.4, 8], [-8.2, 4.6, 9.2], [-13.6, 3.4, 8]), (lt) => {
  fullGym(lt, 0.2); REF.bigScreen.userData.setMode("tele", lt); sit(grandma, "gym", -13.6, 1.75, 8, Math.PI / 2); grandma.neck.rotation.set(-0.35, 0, 0); grandma.face({ eyes: "sparkle", mouth: "o" });
});
// 46 — no se movió más: close on grandma, frozen, teary
S(c("no", 2) - 0.06, "gym", "day", 40, F(grandma, { d: 3.4, yaw: -0.5, dy: 0.3 }), (lt) => {
  fullGym(lt, 0.1); REF.bigScreen.userData.setMode("tele", lt); sit(grandma, "gym", -13.6, 1.75, 8, Math.PI / 2 + 0.7); grandma.neck.rotation.x = -0.3; grandma.face({ eyes: "sparkle", mouth: "smile", tears: 1 }); knitIn(grandma, 0, 1.6);
});
// 47 — Y yo metí todos los puntos: HUSS drives to the empty hoop
S(c("y", 5) - 0.06, "gym", "day", 50, Cm("gym", [4, 5, -4], [0, 4, -18], [3.6, 5.4, -5], [0, 5, -19]), (lt) => {
  fullGym(lt, 1); REF.bigScreen.userData.setMode("tele", lt); put(hero, "gym", 1 - lt * 0.5, 0.03, -12 - lt * 3, Math.PI, 0.8); run(hero, lt, 1.4); dribble(hero, ball(), lt, 3.2); hero.face({ eyes: "squint", mouth: "grin" });
});
// 48 — todos los puntos: the HUSS score climbs
S(c("todos", 2) - 0.06, "gym", "day", 40, Cm("gym", [0, 17, 24], [0, 21.5, 0], [0, 17.2, 22.5], [0, 21.5, 0]), (lt, d) => { fullGym(lt, 1); SB().set(52, Math.min(51, 2 + Math.floor((lt / d) * 50)), 4, "0:0" + Math.max(1, 9 - Math.floor(lt * 8))); });
// 49 — HUSS!: HUSS dunks and hangs on the rim
S(c("huss", 6) - 0.06, "gym", "day", 50, Cm("gym", [6, 8, -12], [0, 8.6, -23.5], [5.4, 8.4, -13], [0, 8.6, -23.5]), (lt) => {
  fullGym(lt, 1); REF.bigScreen.userData.setMode("tele", lt);
  put(hero, "gym", 0, 10 - 4.8 + Math.sin(lt * 6) * 0.06, -22.5, 0, 0.8); hero.arms[0].rotation.set(-3.05, 0, -0.15); hero.arms[1].rotation.set(-3.05, 0, 0.15); hero.legs[0].rotation.x = 0.3; hero.legs[1].rotation.x = -0.2; hero.face({ eyes: "happy", mouth: "laugh" });
  swishBall(ball(), RIMG(), lt / 0.5);
});
// ======================= P3 =======================
// 50 — Gané la final por un punto: 52 - 53
S(c("gane") - 0.06, "gym", "day", 44, Cm("gym", [0, 17, 24], [0, 21.5, 0], [0, 17.4, 21], [0, 21.5, 0]), (lt) => { fullGym(lt, 1); SB().set(52, 53, 4, "0:00"); });
// 51 — Todo el pueblo me levantó en hombros: the crowd lifts HUSS with the trophy
S(c("todo", 2) - 0.06, "gym", "day", 46, Cm("gym", [5, 7.5, 12], [0, 6, 0], [4.4, 7.8, 11], [0, 6.2, 0]), (lt) => {
  fullGym(lt, 1);
  const ring = [[-1.4, 0.4], [1.4, 0.4], [0, -1.1], [-2.8, -1.4], [2.8, -1.4], [-1.6, -2.8], [1.6, -2.9]];
  [townies[0], townies[1], townies[2], mayor, coach, mom, friend].forEach((p, i) => { const [x, z] = ring[i]; put(p, "gym", x, 0.03, z, Math.atan2(-x, -z), i === 6 ? 0.8 : 1); cheer(p, lt, i); p.face({ eyes: "happy", mouth: "laugh" }); });
  sit(hero, "gym", 0, 4.6 + Math.abs(Math.sin(lt * 6)) * 0.4, 0.2, 0, 0.8); hero.face({ eyes: "happy", mouth: "laugh" }); hero.arms[1].rotation.set(-3.0, 0, 0.1); hero.arms[0].rotation.set(-2.6, 0, -0.3);
  POST = () => { const h = hand(hero, 1); trophyP.visible = true; trophyP.scale.setScalar(0.7); trophyP.position.set(h.x, h.y - 0.1, h.z); };
});
// 52 — Pero ahora, cada noche a las ocho: aerial town at dusk
S(c("pero", 2) - 0.06, "town", "dusk", 50, Cm("town", [6, 8, 3], [-40, 6, -1], [4, 8.2, 3], [-42, 6.4, -1]), (lt) => {});
// 53-54 — todo el pueblo ve la telenovela con la abuela: packed living room
function livingCrowd(lt) {
  livingGrandma(lt);
  sit(mayor, "living", -3.4, SOFA_Y, 6.4, Math.PI); mayor.face({ eyes: "sad", mouth: "o", tears: 1 });
  sit(coach, "living", 3.4, SOFA_Y, 6.4, Math.PI); coach.face({ eyes: "sad", mouth: "wobble", tears: 1 });
  const spots = [[-5, 2.2], [-2.5, 1.6], [0, 2.0], [2.5, 1.6], [5, 2.2], [-3.8, -0.8], [-1.2, -1.2], [1.4, -1.0]];
  [mom, baker, teacher, friend, townies[0], townies[1], townies[2], townies[4]].forEach((p, i) => { const [x, z] = spots[i]; sit(p, "living", x, 0.5, z, Math.PI, p === friend ? 0.8 : 0.85); p.face({ eyes: i % 2 ? "sparkle" : "sad", mouth: i % 3 ? "o" : "wobble", tears: i % 2 ? 0 : 1 }); });
  REF.tvPic.material.color.setScalar(0.95 + 0.05 * Math.sin(lt * 9));
}
S(c("todo", 3) - 0.06, "living", "night", 54, Cm("living", [-2, 7.5, -7], [0, 2.4, 4], [-1.4, 7.5, -6.6], [0, 2.4, 4]), (lt) => { livingCrowd(lt); });
S(c("abuela", 6) - 0.06, "living", "night", 52, Cm("living", [1.7, 7.8, 11], [0, 3.8, -10], [1.7, 7.6, 10.6], [0, 3.8, -10]), (lt) => { livingCrowd(lt); });
// 55 — Y yo juego solo en la cancha: dusk court, HUSS alone
S(c("y", 6) - 0.06, "court", "dusk", 50, Cm("court", [10, 9, 16], [0, 2, 0], [8.5, 8.5, 15], [0, 2, 0]), (lt) => {
  put(hero, "court", 0, 0.03, 2, 0.3, 0.8); dribble(hero, ball(), lt, 2.2); hero.face({ eyes: "sad", mouth: "flat" });
});
// 56 — Bueno, solo no.: HUSS turns, surprised
S(c("bueno") - 0.06, "court", "dusk", 42, F(hero, { d: 5.0, yaw: 0.3, dy: 0.1, ly: -0.4 }), (lt) => {
  put(hero, "court", 0, 0.03, 2, 0.3 + Math.min(lt, 0.3) * 2, 0.8); hero.face({ eyes: "wide", mouth: "o", brows: "up" }); const b = ball(); b.position.set(X.court + 0.8, 0.62, 3.2);
});
// 57 — El perro también se quedó: the dog bounces the ball on its nose
function dogNose(lt, x, z, ry) {
  dog.visible = true; dog.position.set(X.court + x, 0, z); dog.rotation.y = ry; dog.userData.tail.rotation.z = Math.sin(lt * 20) * 0.6; const ph = Math.abs(Math.sin(lt * 6)); dog.userData.head.rotation.x = -0.3 * ph;
  dog.updateMatrixWorld(true); const nz = dog.userData.head.localToWorld(tmp.set(0, 0, 1.4)).clone(); const b = ball(); b.position.set(nz.x, nz.y + 0.7 + ph * 1.4, nz.z);
}
S(c("perro", 2) - 0.06, "court", "dusk", 44, Cm("court", [6, 4.5, 12], [0, 3.0, 2], [5.4, 4.5, 11.4], [0, 3.0, 2]), (lt) => { dogNose(lt, 0, 2, 0.5); });
// 58 — Y es mejor que yo.: the dog dunks and hangs on the rim
S(c("y", 7) - 0.06, "court", "dusk", 50, Cm("court", [7, 6.5, -6], [0, 8.4, -19], [6.4, 6.8, -7], [0, 8.6, -19]), (lt) => {
  dog.visible = true; dog.position.set(X.court, 6.6 + Math.sin(Math.min(lt, 0.8) * 2) * 0.6, -16.4); dog.rotation.set(0.35, Math.PI, 0, "YXZ"); dog.userData.tail.rotation.z = Math.sin(lt * 20) * 0.6; dog.userData.legs.forEach((l, i) => (l.rotation.x = i < 2 ? -1.1 : 0.9)); dog.userData.head.rotation.x = 0.3;
  swishBall(ball(), RIMC(), lt / 0.5);
});
// 59 — HUSS!: the dog bounces the ball, HUSS in shock
S(c("huss", 7) - 0.06, "court", "dusk", 46, Cm("court", [3.2, 5.6, 15], [0.4, 4.0, 2], [3.0, 5.6, 14.2], [0.4, 4.0, 2]), (lt) => {
  dogNose(lt, 1.2, 2, 0.1);
  put(hero, "court", -1.8, 0.03, 1.4, 0.5, 0.8); hero.face({ eyes: "wide", mouth: "o", brows: "up" }); hero.arms[0].rotation.set(-2.6, 0, -0.3); hero.arms[1].rotation.set(-2.6, 0, 0.3);
});

SH.sort((a, b) => a.t - b.t);
// ---------------- captions: one word at a time; "Huss" at sentence start = "HUSS!" ----------------
const capEl = document.getElementById("cap");
const W2 = []; for (const w of W) { const raw = w.w.trim(); if (/^,\d/.test(raw) && W2.length) { W2[W2.length - 1] = { ...W2[W2.length - 1], w: W2[W2.length - 1].w + raw, e: w.e }; } else W2.push(w); }
const words = W2.map((w) => { const raw = w.w.trim(); let t = raw.replace(/[.!?;:"¿¡]/g, "").replace(/,$/, ""); if (/^Huss[.!]?$/.test(raw)) t = "HUSS!"; else if (/^bro,?$/i.test(raw)) t = "bro,"; return { s: w.s, e: w.e, t }; });
function caption(t) { let g = null; for (const x of words) { if (x.s - 0.03 <= t) g = x; else break; } capEl.textContent = g && t < g.e + 0.6 ? g.t : g ? g.t : ""; capEl.style.fontSize = g && g.t === "HUSS!" ? "70px" : "58px"; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
function project(p) { const v = p.clone().project(camera); return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920]; }
// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const k in SETS) SETS[k].visible = k === sh.set;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; ch.root.rotation.set(0, 0, 0); }
  for (const b of BALLS) { b.visible = false; b.scale.setScalar(1); } ballIdx = 0;
  dog.visible = false; dog.scale.setScalar(1); dog.position.y = 0; dog.rotation.set(0, 0, 0); dogC.visible = false; dogC.scale.setScalar(1); dogC.position.y = 0; dogC.rotation.set(0, 0, 0);
  for (const k of CLOUDS) { k.visible = false; k.scale.setScalar(1); } cloudIdx = 0; for (const u of UMB) { u.visible = false; u.scale.setScalar(1); u.rotation.set(0, 0, 0); } umbIdx = 0;
  RAIN.visible = false; dryer.visible = false; boatP.visible = false; ring.visible = false; sunP.visible = false; for (const f of FIRES) { f.visible = false; f.scale.setScalar(1); } for (const r of RIP) r.visible = false; ripIdx = 0; FLASH = 0;
  REF.flood.visible = false; REF.courtFlood.visible = false; REF.courtFlood.position.y = 0.6; REF.pool.userData.setWater(0.85, t); REF.flowers.userData.set(t, {}); REF.flowers2.userData.set(t, {}); REF.calendar.userData.setDays(0);
  setDry(sh.mode === "hot");
  REF.crowdW.visible = REF.crowdE.visible = false; caneP.visible = knit.visible = book.visible = trophyP.visible = remote.visible = false; trophyP.scale.setScalar(1); for (const s of SIGNS) s.visible = false; signIdx = 0; REF.bigScreen.userData.setMode("off"); REF.clock.userData.setTime(7, 58); REF.scoreboard.userData.labels = ["ABUELA", "HUSS"]; REF.tvPic.material.color.setScalar(1); book.userData.pen.position.set(0.5, 0.15, 0.12); REF.scoreboard.userData.set(0, 0, 1, "8:00");
  lightRig(renderer, scene, hemi, key, sh.set, sh.mode); shadowBox(sh.set === "gym" ? 45 : sh.set === "town" || sh.set === "court" ? 40 : 22);
  POST = null; const res = sh.fn(lt, d) || [];
  const vis = CH.filter((c2) => c2.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  const solids = SETS[sh.set].userData.solids || [];
  for (const ch of vis) if (ch.scale >= 0.5) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch && o.scale >= 0.5).flatMap((o) => [new THREE.Box3().setFromObject(o.torso), new THREE.Box3().setFromObject(o.head.children[0])])]);
  if (POST) POST();
  const u = eio(clamp(lt / d, 0, 1)), cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos); camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.7 + 1) * 0.012;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); key.target.updateMatrixWorld();
  for (const k of CLOUDS) if (k.visible) k.rotation.y = Math.atan2(camera.position.x - k.position.x, camera.position.z - k.position.z); // cloud faces always look at the camera
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = b.fixed ? b.fixed : project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 300, 980);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  caption(t);
  document.getElementById("flash").style.opacity = FLASH;
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
(async () => { await buildSets(scene); await document.fonts.ready; ready = true; renderAt(window.__hfThreeTime || 0); window.__sceneReady && window.__sceneReady(); })();
