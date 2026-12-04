// RAIN HUSS — "In this town, every huss makes it rain" (@synelite1 format)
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

// 1 — aerial town, HUSS dribbling, his own little rain cloud following him
S(0, "town", "day", 50, Cm("town", [8, 21, 15], [5, 0, -2], [11, 19, 14], [8, 0, -2]), (lt) => {
  townies.forEach((p, i) => { const [x, z] = [[-14, -5.6], [-8, 5.8], [16, 6.2], [22, -5.8]][i] || [0, 0]; if (i > 3) return; put(p, "town", x + lt * 1.4, 0.38, z, Math.PI / 2); walk(p, lt + i * 0.3, 0.7); p.face({ eyes: "open", mouth: "smile" }); });
  put(hero, "town", 4 + lt * 2.2, 0.03, 0, Math.PI / 2, 0.8); walk(hero, lt, 0.8); dribble(hero, ball(), lt, 2.4); hero.face({ eyes: "happy", mouth: "grin" });
  cloudOn(hero, lt, { s: 1.1, rain: 0.8 });
});
// 2 — every huss: ball hits the asphalt, the cloud pops above him
S(c("every") - 0.08, "town", "day", 42, (u) => { const q = hero.root.position; return { pos: q.clone().add(V(4.8, 3.0, 7.6)), look: q.clone().add(V(0.4, 3.4, 0.2)) }; }, (lt) => {
  put(hero, "town", 0, 0.03, 0, 0.3, 0.8); dribble(hero, ball(), lt, 2.6); hero.face({ eyes: "squint", mouth: "smirk" });
  cloudOn(hero, lt, { s: 1.0, rain: 0.6, pop: eout(seg(lt, 0.05, 0.25)) });
});
// 3 — makes it rain: low angle, rain pouring on him
S(c("makes") - 0.06, "town", "rain", 50, F(hero, { d: 6.0, yaw: 0.45, dy: -1.6, ly: 1.4 }), (lt) => {
  put(hero, "town", 2, 0.03, 0, 0.2, 0.8); idle(hero, lt); hero.neck.rotation.x = -0.35; hero.face({ eyes: "wide", mouth: "o", brows: "up", look: [0, -1] }); hero.arms[0].rotation.set(-0.4, 0, -0.5); hero.arms[1].rotation.set(-0.4, 0, 0.5);
  cloudOn(hero, lt, { s: 1.2, rain: 1, dark: 0.35 }); rainAround(X.town + 2, 0, lt, 0.25);
});
// 4-6 — HUSS x3 on the court: the cloud grows darker each time
for (const [k, n] of [[0, 2], [1, 3], [2, 4]]) S(c("huss", n) - 0.06, "court", ["day", "rain", "storm"][k], 46, F(hero, { d: [7.2, 7.8, 8.4][k], yaw: [0.5, -0.6, 0.15][k], dy: [-0.4, 0.6, 1.2][k], ly: 0.9 }), (lt) => {
  put(hero, "court", 0, 0, 4, [0.3, -0.4, 0][k], 0.8); dribble(hero, ball(), lt + k * 0.2, 3.0, k === 1 ? -1 : 1); hero.face({ eyes: "squint", mouth: "grin" }); hero.hips.position.y = 2 - 0.12;
  cloudOn(hero, lt, { s: 1.0 + k * 0.2, rain: 0.6 + k * 0.2, dark: k * 0.35, mood: k === 2 ? "storm" : "grumpy" });
  if (k === 2) flash(lt, 0.04);
});
// 7 — best hooper in town: dunk on the sunny court
S(c("you") - 0.05, "court", "day", 46, Cm("court", [7.5, 6, -9], [0, 8, -20.5], [6.5, 6.8, -10.5], [0, 8.6, -20.5]), (lt, d) => {
  const j = Math.sin(Math.min(1, lt / d) * Math.PI); put(hero, "court", 0, j * 4.6, -18.3, Math.PI, 0.8); hero.arms[1].rotation.set(-3.0, 0, 0.1); hero.arms[0].rotation.set(-0.6, 0, -0.4); hero.legs[0].rotation.x = 0.4; hero.legs[1].rotation.x = -0.3; hero.face({ eyes: "happy", mouth: "grin" });
  hero.root.updateMatrixWorld(true); const b = ball(); const h = hero.arms[1].localToWorld(tmp.set(0, -2.3, 0)); b.position.set(h.x, h.y - 0.62, h.z);
});
// 8 — but every time I dribble (sunny, clean)
S(c("but") - 0.06, "court", "day", 42, F(hero, { d: 6.4, yaw: 0.7, yaw1: 0.45, dy: -0.8, ly: -1.7 }), (lt) => {
  put(hero, "court", 0, 0, 2, -0.3, 0.8); dribble(hero, ball(), lt, 2.8); hero.face({ eyes: "happy", mouth: "smile" });
});
// 9 — a little cloud pops up over my head
S(c("little") - 0.08, "court", "day", 44, F(hero, { d: 5.8, yaw: 0.35, dy: 0.2, ly: 1.4 }), (lt) => {
  put(hero, "court", 0, 0, 2, -0.3, 0.8); dribble(hero, ball(), lt, 2.4); hero.neck.rotation.x = -0.45; hero.face({ eyes: "wide", mouth: "o", brows: "up", look: [0, -1] });
  cloudOn(hero, lt, { s: 1.0, rain: 0, pop: eout(seg(lt, 0.25, 0.3)) * (1 + 0.15 * Math.sin(seg(lt, 0.25, 0.5) * Math.PI)) });
});
// 10 — one huss, it drizzles (palm out)
S(c("one") - 0.08, "town", "day", 42, F(hero, { d: 7.0, yaw: -0.35, dy: 0.2, ly: 0.9 }), (lt) => {
  put(hero, "town", 4, 0.03, 0, 0.2, 0.8); idle(hero, lt); hero.arms[1].rotation.set(-0.25, 0, 1.25); hero.neck.rotation.x = -0.3; hero.face({ eyes: "squint", mouth: "flat", brows: "sad", look: [0, -1] });
  const b = ball(); b.position.copy(hero.root.position).add(V(0.9, 0, 0.9));
  cloudOn(hero, lt, { s: 1.0, rain: 0.18, dark: 0.1 });
});
// 11 — ten husses, it pours (soaked, crying, splashes)
S(c("ten") - 0.06, "town", "rain", 44, F(hero, { d: 5.6, yaw: -0.5, yaw1: -0.35, dy: 0.4, ly: 1.3 }), (lt) => {
  put(hero, "town", 4, 0.03, 0, 0.3, 0.8); hero.face({ eyes: "sad", mouth: "wobble", tears: 0.6, brows: "sad" }); dribble(hero, ball(), lt, 3.2); hero.hips.position.y = 2 - 0.1;
  cloudOn(hero, lt, { s: 1.6, rain: 1, dark: 0.6 }); const p = hero.root.position; rip(p.x + 0.8, 0.03, p.z + 0.8, lt, 1.2); rip(p.x - 0.9, 0.03, p.z - 0.3, lt + 0.4, 0.9);
});
// 12 — mom dries me with a hair dryer (bedroom, a drizzle cloud still on him)
S(c("my", 2) - 0.06, "bed", "day", 64, Cm("bed", [-0.6, 5.6, 10.2], [-1.5, 4.3, 1.6], [-0.9, 5.5, 9.6], [-1.5, 4.3, 1.6]), (lt) => {
  put(hero, "bed", 0.4, 0.05, 2.4, 0.15, 0.8); idle(hero, lt); hero.face({ eyes: "closed", mouth: "wobble" }); hero.root.rotation.z = Math.sin(lt * 20) * 0.02;
  put(mom, "bed", -3.6, 0.05, 0.6, 0.85); mom.face({ eyes: "squint", mouth: "flat", brows: "angry" }); mom.arms[1].rotation.set(-1.75, 0, 0.0); mom.arms[0].rotation.set(-0.5, 0, -0.2);
  const h = hand(mom, 1), hc = headC(hero); dryer.visible = true; dryer.position.set(h.x, h.y - 0.45, h.z); dryer.rotation.set(0, Math.atan2(hc.x - h.x, hc.z - h.z), 0); dryer.userData.setT(lt);
  cloudOn(hero, lt, { s: 0.75, rain: 0.25, dark: 0.1, up: 2.3 });
});
// 13 — the dog wears a raincoat now (rainy street)
S(c("the", 2) - 0.06, "town", "rain", 44, (u) => { const p = dogC.position; return { pos: V(p.x + 8.5, 3.2, p.z + 3.2).lerp(V(p.x + 7.6, 3.1, p.z + 2.8), u), look: V(p.x, 2.4, p.z) }; }, (lt) => {
  dogC.visible = true; dogC.position.set(X.town - 26 + lt * 1.2, 0.03, 0.2); dogC.rotation.y = Math.PI / 2 - 0.3; dogC.userData.tail.rotation.z = Math.sin(lt * 18) * 0.6; dogC.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(lt * 9 + i * Math.PI) * 0.4));
  rainAround(X.town - 22, 0, lt, 0.4); rip(dogC.position.x + 1.5, 0.03, 0.6, lt, 0.9);
});
// 14 — my teacher works under an umbrella (rain inside the classroom)
S(c("my", 3) - 0.06, "class", "day", 46, Cm("class", [-6.5, 7.0, 11.5], [0.2, 4.4, -6.5], [-5.6, 6.8, 10.5], [0.2, 4.4, -6.5]), (lt) => {
  put(teacher, "class", -3.2, 0, -8.8, 0.25); teacher.face({ eyes: "squint", mouth: "flat", brows: "angry" }); umbOn(teacher, 0); teacher.arms[0].rotation.set(-1.9 + Math.sin(lt * 4) * 0.1, 0, -0.2);
  cloudAt(TP("class", -3.2, 10.6, -8.8), lt, { s: 1.2, rain: 0.9, dark: 0.2 });
  put(hero, "class", 8.6, 0, 1.6, Math.PI + 0.5, 0.8); hero.face({ eyes: "wide", mouth: "o" }); idle(hero, lt);
  cloudOn(hero, lt, { s: 0.9, rain: 0.7, dark: 0.1, up: 2.2 });
});
// 15 — coach begged me to stop (flooded court)
S(c("coach") - 0.08, "court", "rain", 44, F(coach, { d: 5.0, yaw: 1.05, dy: -0.2, ly: -0.8 }), (lt) => {
  REF.courtFlood.visible = true; REF.courtFlood.userData.setT(lt);
  put(coach, "court", -1, 0, 6, 0.2); coach.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.7 }); coach.arms[0].rotation.set(-1.5, 0, 0.45); coach.arms[1].rotation.set(-1.5, 0, -0.45); coach.neck.rotation.x = -0.2;
  coach.hips.position.y = 2 + Math.sin(lt * 10) * 0.05; rainAround(X.court, 6, lt, 0.5); rip(X.court - 1, 0.6, 7.2, lt, 1);
  return [{ who: coach, text: "Please stop!", at: 0.15, size: 46 }];
});
// 16 — Bro, the court is a swimming pool (friend floating on a ring)
S(c("bro") - 0.06, "court", "rain", 50, Cm("court", [6.5, 6.5, -2], [-0.5, 3.6, -16], [5.5, 6.0, -3], [-0.5, 3.6, -16]), (lt) => {
  REF.courtFlood.visible = true; REF.courtFlood.position.y = 2.4; REF.courtFlood.userData.setT(lt);
  put(friend, "court", -0.5, 0.2 + Math.sin(lt * 3) * 0.12, -14, 0.5); friend.face({ eyes: "happy", mouth: "laugh" }); friend.arms[0].rotation.set(0, 0, -1.2); friend.arms[1].rotation.set(0, 0, 1.2);
  ring.visible = true; ring.position.set(X.court - 0.5, 2.0 + Math.sin(lt * 3) * 0.12, -14); rip(X.court - 0.5, 2.4, -14, lt, 2);
  rainAround(X.court, -12, lt, 0.5, 0);
  return [{ who: friend, text: "Bro, it's a pool!", at: 0.1, size: 46 }];
});
// 17 — but I couldn't stop (determined, in the pouring rain)
S(c("but", 2) - 0.06, "court", "rain", 44, F(hero, { d: 9.0, yaw: -0.4, dy: 0.4, ly: 1.4 }), (lt) => {
  REF.courtFlood.visible = true; REF.courtFlood.position.y = 0.35; REF.courtFlood.userData.setT(lt);
  put(hero, "court", 0, 0, 4, -0.2, 0.8); dribble(hero, ball(), lt, 3.0); hero.face({ eyes: "squint", mouth: "grin", brows: "angry" });
  cloudOn(hero, lt, { s: 1.6, rain: 1, dark: 0.55 }); rip(X.court + 0.6, 0.35, 4.6, lt, 0.8);
});
// 18-19 — HUSS HUSS (storm, lightning on the second)
for (const [k, n] of [[0, 6], [1, 7]]) S(c("huss", n) - 0.06, "court", "storm", 46, F(hero, { d: k ? 11 : 9.5, yaw: k ? 0.9 : -0.9, dy: k ? 2.2 : 0.2, ly: 1.6 }), (lt) => {
  REF.courtFlood.visible = true; REF.courtFlood.position.y = 0.35; REF.courtFlood.userData.setT(lt);
  put(hero, "court", 0, 0, 4, k ? 0.4 : -0.4, 0.8); dribble(hero, ball(), lt + k * 0.3, 3.4); hero.face({ eyes: "squint", mouth: "grin", brows: "angry" }); hero.hips.position.y = 2 - 0.12;
  cloudOn(hero, lt, { s: 1.9 + k * 0.4, rain: 1, dark: 0.75, mood: "storm" }); rainAround(X.court, 4, lt, 0.3);
  if (k) flash(lt, 0.03);
});
// 20 — then the mayor banned basketball (podium + sign)
S(c("then") - 0.06, "town", "day", 46, Cm("town", [-42.0, 5.6, 6.5], [-38.8, 4.4, -7], [-41.4, 5.2, 5.2], [-38.8, 4.6, -7]), (lt) => {
  put(mayor, "town", -40, 0.35, -8.1, 0.05); mayor.face({ eyes: "squint", mouth: "talk", brows: "angry" }); talk(mayor, lt, { eyes: "squint", brows: "angry" }); mayor.arms[1].rotation.set(0, 0, 1.45); mayor.arms[0].rotation.set(-0.4, 0, -0.1);
  return [{ who: mayor, text: "BANNED!", at: 0.2, size: 52 }];
});
// 21 — no ball: the mayor takes it away
S(c("no") - 0.06, "town", "day", 44, Cm("town", [-28.5, 5.0, 9.5], [-35.2, 3.4, -1.6], [-29.2, 4.8, 8.8], [-35.2, 3.4, -1.6]), (lt) => {
  put(mayor, "town", -36.5, 0.03, -2.6, 0.7); mayor.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); mayor.arms[1].rotation.set(-2.7, 0, 0.15);
  const h = hand(mayor, 1); const b = ball(); b.position.set(h.x, h.y + 0.5, h.z);
  put(hero, "town", -32.4, 0.03, 0.4, -2.2, 0.8); hero.face({ eyes: "sad", mouth: "frown", brows: "sad" }); hero.arms[0].rotation.set(-2.2, 0, -0.2); hero.arms[1].rotation.set(-2.2, 0, 0.2);
});
// 22 — no huss: HUSS sitting on the curb, sad
S(c("no", 2) - 0.06, "town", "day", 42, F(hero, { d: 6.2, yaw: 0.5, dy: 0.8, ly: -0.8 }), (lt) => {
  put(hero, "town", -32, 0.35 - 1.6 + 0.45, -4.9, 0, 0.8); hero.legs[0].rotation.x = hero.legs[1].rotation.x = -1.35; hero.arms[0].rotation.set(-0.6, 0, 0.3); hero.arms[1].rotation.set(-0.6, 0, -0.3); hero.neck.rotation.x = 0.3;
  hero.face({ eyes: "sad", mouth: "frown", brows: "sad", tears: 0.4 });
});
// 23 — no rain: clear blue sky over the whole town
S(c("no", 3) - 0.06, "town", "day", 52, Cm("town", [-10, 26, 24], [5, 4, -14], [-6, 27, 23], [9, 4, -14]), (lt) => {
  crowdLine(lt, "town", [-12, -4, 6, 14], -5.6, Math.PI / 2, (p, i) => { walk(p, lt + i * 0.3, 0.7); p.face({ eyes: "open", mouth: "smile" }); p.root.position.y = 0.38; });
});
// 24 — and the sun never left (smug sun with sunglasses)
S(c("and") - 0.06, "town", "hot", 40, Cm("town", [-6, 1.8, 6], [6, 40, -60], [-6, 1.8, 6], [6.5, 38.5, -60]), (lt) => {
  sunP.visible = true; sunP.position.set(X.town + 6, 40, -60); sunP.scale.setScalar(1.6); sunP.lookAt(V(X.town - 6, 1.8, 6)); sunP.userData.setT(lt);
});
// 25 — 30 days without a single drop (calendar crossed out)
S(c("30") - 0.06, "kitchen", "day", 40, Cm("kitchen", [6.6, 6.4, 6.4], [14.6, 6.4, 6.0], [7.4, 6.4, 6.2], [14.6, 6.4, 6.0]), (lt, d) => {
  REF.calendar.userData.setDays(lerp(14, 30, clamp(lt / (d * 0.85), 0, 1)));
});
// 26 — the grass turned yellow (aerial, hot)
S(c("the", 6) - 0.06, "town", "hot", 50, Cm("town", [-30, 20, 20], [-30, 2, -14], [-26, 19, 19], [-26, 2, -14]), (lt) => {
  put(hero, "town", -30 + lt * 1.2, 0.03, 0, Math.PI / 2, 0.8); walk(hero, lt, 0.5); hero.face({ eyes: "squint", mouth: "o" });
});
// 27 — the pool was empty (the dog lies inside, panting)
S(c("the", 7) - 0.06, "yard", "hot", 46, Cm("yard", [-1, 13, 18], [6.5, 0, 4], [0, 12.5, 17], [6.5, 0, 4]), (lt) => {
  REF.pool.userData.setWater(0, lt); dog.visible = true; dog.position.set(X.yard + 7, 0.05, 4.2); dog.rotation.y = -0.6; dog.userData.head.rotation.x = 0.25; dog.userData.tongue.scale.set(1, 1, 1.8 + Math.sin(lt * 14) * 0.3);
  dog.userData.legs.forEach((l, i) => (l.rotation.x = i < 2 ? -1.3 : 1.3)); dog.position.y = -0.7;
});
// 28 — grandma's flowers were crying
S(c("grandma's") - 0.06, "yard", "hot", 40, Cm("yard", [-6.0, 6.6, -0.6], [-7.0, 4.4, -11.0], [-6.2, 6.4, -1.6], [-7.0, 4.4, -11.0]), (lt) => {
  REF.flowers.userData.set(lt, { wilt: 0.8, cry: 0.6 + 0.4 * Math.abs(Math.sin(lt * 3)) }); REF.flowers2.userData.set(lt, { wilt: 0.7, cry: 0.8 });
  put(grandma, "yard", -6.9, 1.1, -11.0, 0); grandma.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.5 }); grandma.arms[0].rotation.set(-2.5, 0, 0.5); grandma.arms[1].rotation.set(-0.3, 0, -0.1);
});
// 29 — then came the big fire at the bakery
S(c("then", 2) - 0.06, "town", "hot", 50, Cm("town", [31, 6.5, 8], [24, 7.5, -17], [30, 6.0, 6.5], [24, 7.5, -17]), (lt) => {
  const bp = REF.bakery.position; REF.bakery.userData.fireSpots.forEach((f, i) => { const F2 = FIRES[i]; F2.visible = true; F2.position.set(bp.x + f[0], f[1], bp.z + f[2]); F2.scale.setScalar(i === 2 ? 1.0 : 1.7); F2.userData.set(lt + i, 1, 1); });
  put(baker, "town", 22 + lt * 2.5, 0.35, -5.8, Math.PI / 2 + 0.3); run(baker, lt, 1.4); baker.face(PANIC); baker.arms[0].rotation.set(-3.0, 0, -0.3); baker.arms[1].rotation.set(-3.0, 0, 0.3);
  return [{ who: baker, text: "HELP!", at: 0.2, size: 54 }];
});
// 30 — the whole town looked at me (everybody staring at the camera = HUSS)
S(c("the", 10) - 0.06, "town", "hot", 52, Cm("town", [-12, 3.8, 11.5], [-12, 3.4, -3], [-12, 3.7, 10.5], [-12, 3.4, -3]), (lt) => {
  const xs = [-16, -13.5, -11, -8.5, -14.8, -12.2, -9.6, -7.4];
  townies.forEach((p, i) => { put(p, "town", xs[i] - (i < 4 ? 0 : 0.4), 0.03, i < 4 ? -1.2 : -3.4, 0, i % 3 === 1 ? 0.8 : 1); p.face({ eyes: "squint", mouth: "flat", brows: "up" }); p.neck.rotation.x = 0.1; });
  put(mayor, "town", -18.0, 0.03, -2.4, 0.3); mayor.face({ eyes: "squint", mouth: "flat" }); put(baker, "town", -5.8, 0.03, -2.2, -0.3); baker.face({ eyes: "squint", mouth: "flat" });
});
// 31 — "Bro, do something!"
S(c("bro", 2) - 0.06, "town", "hot", 42, F(friend, { d: 3.6, yaw: 0.25, dy: -0.2, ly: -0.5 }), (lt) => {
  put(friend, "town", 8, 0.03, 1, 0.1); friend.face({ eyes: "wide", mouth: "open", brows: "up" }); talk(friend, lt, { eyes: "wide", brows: "up" }, "open"); friend.arms[0].rotation.set(-1.6 + Math.sin(lt * 16) * 0.15, 0, 0.2); friend.arms[1].rotation.set(-1.6 - Math.sin(lt * 16) * 0.15, 0, -0.2);
  const bp = REF.bakery.position; FIRES[0].visible = true; FIRES[0].position.set(bp.x - 3.2, 9.9, bp.z + 1); FIRES[0].scale.setScalar(1.7); FIRES[0].userData.set(lt, 1, 1);
  return [{ who: friend, text: "Bro, do something!", at: 0.1, size: 46 }];
});
// 32 — that's when I got it (smirk, sparkle)
S(c("that's") - 0.06, "town", "hot", 40, F(hero, { d: 3.8, d1: 3.3, yaw: -0.3, dy: 0.1, ly: -0.4 }), (lt) => {
  put(hero, "town", 6, 0.03, 4, 0.2, 0.8); idle(hero, lt); hero.face({ eyes: "sparkle", mouth: "smirk", brows: "up" }); hero.arms[1].rotation.set(-2.0, 0, 0.6);
});
// 33 — a drought can't beat a hooper (walks towards us, bakery burning behind)
S(c("a", 6) - 0.06, "town", "hot", 50, Cm("town", [31.4, 1.4, 8.6], [29.0, 4.8, -8], [31.2, 1.4, 8.0], [29.0, 4.8, -8]), (lt) => {
  put(hero, "town", 30, 0.03, -2.2 + lt * 1.4, 0.05, 0.8); walk(hero, lt, 0.7); hero.face({ eyes: "squint", mouth: "smirk", brows: "angry" });
  const bp = REF.bakery.position; REF.bakery.userData.fireSpots.forEach((f, i) => { const F2 = FIRES[i]; F2.visible = true; F2.position.set(bp.x + f[0], f[1], bp.z + f[2]); F2.scale.setScalar(i === 2 ? 1.0 : 1.7); F2.userData.set(lt + i, 1, 1); });
});
// 34 — I grabbed my ball (from the mayor's podium)
S(c("i", 4) - 0.06, "town", "hot", 44, Cm("town", [-33.6, 5.0, 4.2], [-39.2, 4.0, -5.4], [-34.2, 4.9, 3.6], [-39.2, 4.0, -5.4]), (lt) => {
  put(hero, "town", -38.4, 0.35, -4.0, 0.55, 0.8); hero.face({ eyes: "squint", mouth: "grin", brows: "angry" });
  const up = eout(seg(lt, 0.15, 0.3)); hero.arms[1].rotation.set(-1.4 - up * 1.4, 0, 0.1); const h = hand(hero, 1); const b = ball();
  b.position.copy(lt < 0.15 ? V(X.town - 40, 3.75 + 0.62, -6.6) : V(h.x, h.y + 0.55, h.z));
});
// 35-37 — HUSS HUSS HUSS: the cloud grows into a storm above the burning bakery
for (const [k, n] of [[0, 9], [1, 10], [2, 11]]) S(c("huss", n) - 0.06, "town", ["hot", "rain", "storm"][k], [46, 52, 56][k], F(hero, { d: [6, 8, 10][k], yaw: [0.4, 0.5, 0.15][k], dy: [0.4, 1.4, 2.6][k], ly: [1.6, 2.6, 4.0][k] }), (lt) => {
  put(hero, "town", 30, 0.03, -0.5, 0.2, 0.8); dribble(hero, ball(), lt + k * 0.3, 3.4); hero.face({ eyes: "squint", mouth: "grin", brows: "angry" }); hero.hips.position.y = 2 - 0.12;
  cloudOn(hero, lt, { s: [1.4, 2.4, 3.6][k], rain: 0.5 + k * 0.25, dark: 0.3 + k * 0.3, mood: "storm", up: [2.6, 3.4, 4.4][k] });
  const bp = REF.bakery.position; [0, 1].forEach((i) => { const f = REF.bakery.userData.fireSpots[i]; FIRES[i].visible = true; FIRES[i].position.set(bp.x + f[0], f[1], bp.z + f[2]); FIRES[i].scale.setScalar(1.7); FIRES[i].userData.set(lt + i, 1, 1); });
  if (k === 2) flash(lt, 0.03);
});
// 38 — the biggest storm ever (aerial, giant cloud over the whole town)
S(c("the", 11) - 0.06, "town", "storm", 54, Cm("town", [34, 44, 34], [24, 16, -8], [31, 43, 32], [24, 16, -8]), (lt) => {
  cloudAt(TP("town", 20, 34, -6), lt, { s: 9, rain: 1, dark: 0.85, mood: "storm" }); rainAround(X.town + 20, 0, lt, 1);
  const bp = REF.bakery.position; [0, 1].forEach((i) => { const f = REF.bakery.userData.fireSpots[i]; FIRES[i].visible = true; FIRES[i].position.set(bp.x + f[0], f[1], bp.z + f[2]); FIRES[i].scale.setScalar(1.7); FIRES[i].userData.set(lt + i, 1 - seg(lt, 0.4, 0.8), 1); });
  put(hero, "town", 30, 0.03, -0.5, 0.2, 0.8); dribble(hero, ball(), lt, 3.4);
  flash(lt, 0.25);
});
// 39 — the fire went out (steam, rain)
S(c("the", 12) - 0.06, "town", "rain", 50, Cm("town", [31, 6.5, 8], [24, 7.5, -17], [30, 6.0, 6.5], [24, 7.5, -17]), (lt) => {
  const bp = REF.bakery.position; REF.bakery.userData.fireSpots.forEach((f, i) => { const F2 = FIRES[i]; F2.visible = true; F2.position.set(bp.x + f[0], f[1], bp.z + f[2]); F2.scale.setScalar(i === 2 ? 1.0 : 1.7); F2.userData.set(lt + i, Math.max(0, 0.5 - lt * 1.5), 1, true); });
  rainAround(X.town + 24, -8, lt, 0.8);
  put(baker, "town", 26, 0.35, -6.0, 0.2); baker.face({ eyes: "happy", mouth: "laugh" }); baker.arms[0].rotation.set(-2.9, 0, -0.3); baker.arms[1].rotation.set(-2.9, 0, 0.3);
});
// 40 — and the whole town cheered (jumping in the rain)
S(c("and", 2) - 0.06, "town", "rain", 58, Cm("town", [-12, 5.4, 8.6], [-12, 3.6, -2], [-12, 5.8, 8.0], [-12, 3.6, -2]), (lt) => {
  const xs = [-18, -15.5, -13, -10.5, -8, -5.5, -16.8, -6.6];
  townies.forEach((p, i) => { const j = Math.abs(Math.sin(lt * 7 + i)); put(p, "town", xs[i], 0.03 + j * 1.2, i < 6 ? -1.5 : -3.6, 0, i % 3 === 1 ? 0.8 : 1); p.face({ eyes: "happy", mouth: "laugh" }); p.arms[0].rotation.set(-2.9, 0, -0.3); p.arms[1].rotation.set(-2.9, 0, 0.3); });
  put(hero, "town", -12, 0.03 + Math.abs(Math.sin(lt * 6)) * 1.0, -0.2, 0, 0.8); hero.face({ eyes: "happy", mouth: "grin" }); hero.arms[1].rotation.set(-2.9, 0, 0.3); hero.arms[0].rotation.set(-2.9, 0, -0.3);
  put(mayor, "town", -20.0, 0.03, -2, 0.3); mayor.face({ eyes: "happy", mouth: "laugh" }); mayor.arms[1].rotation.set(-2.9, 0, 0.3);
  put(baker, "town", -3.8, 0.03, -2, -0.3); baker.face({ eyes: "happy", mouth: "laugh" }); baker.arms[0].rotation.set(-2.9, 0, -0.3);
  rainAround(X.town - 12, -2, lt, 0.6);
});
// 41 — the next morning, the whole town started hussing (everyone has a cloud)
S(c("the", 14) - 0.06, "town", "morning", 50, Cm("town", [-16, 27, 17], [-15, 2, -1], [-14, 26, 16], [-13, 2, -1]), (lt) => {
  const lanes = [[-30, -2.2], [-25, 1.8], [-20, -1.4], [-15, 2.4], [-10, -2.6], [-5, 1.2], [0, -1.0]];
  townies.forEach((p, i) => { if (i >= lanes.length) return; const [x, z] = lanes[i]; put(p, "town", x + lt * 1.6, 0.03, z, Math.PI / 2, i % 3 === 1 ? 0.8 : 1); walk(p, lt + i * 0.3, 0.7); dribble(p, ball(), lt + i * 0.17, 2.4); p.face({ eyes: "happy", mouth: "grin" }); if (i < 6) cloudOn(p, lt, { s: 0.9, rain: 0.5, dark: 0.15 }); });
});
// 42-44 — the mayor / the teacher / even grandma (each dribbling under a cloud)
const hussers = [[mayor, "town", -38, -2], [teacher, "class", -2, -4], [grandma, "yard", -6.6, -6.2]];
for (const [k, w, n] of [[0, "the", 16], [1, "the", 17], [2, "even", 1]]) S(c(w, n) - 0.06, hussers[k][1], k === 1 ? "day" : "morning", 46, F(hussers[k][0], { d: 6.0, yaw: [0.4, -0.4, 0.3][k], dy: 0.6, ly: 1.4 }), (lt) => {
  const [ch, set, x, z] = hussers[k]; put(ch, set, x, 0.03, z, [0.2, -0.2, 0.15][k]); dribble(ch, ball(), lt, 2.6); ch.face({ eyes: "happy", mouth: "grin" });
  cloudOn(ch, lt, { s: 1.0, rain: 0.6, dark: 0.15, mood: "happy" });
  if (k === 2) { REF.flowers.userData.set(lt, { wilt: 0, cry: 0 }); REF.flowers2.userData.set(lt, { wilt: 0, cry: 0 }); }
});
// 45-47 — HUSS x3: their clouds turn into storms
for (const [k, n] of [[0, 12], [1, 13], [2, 14]]) S(c("huss", n) - 0.06, hussers[k][1], "rain", 50, F(hussers[k][0], { d: 7.4, yaw: [-0.3, 0.4, -0.2][k], dy: 1.2, ly: 2.0 }), (lt) => {
  const [ch, set, x, z] = hussers[k]; put(ch, set, x, 0.03, z, [0.2, -0.2, 0.15][k]); dribble(ch, ball(), lt + 0.2, 3.2); ch.face({ eyes: "squint", mouth: "grin" });
  cloudOn(ch, lt, { s: 1.8, rain: 1, dark: 0.7, mood: "storm", up: 3 });
  if (k === 2) flash(lt, 0.02);
});
// 48 — now it rains all day, every day (flooded town, umbrellas)
S(c("now", 2) - 0.06, "town", "storm", 52, Cm("town", [-22, 36, 13], [-17, 1, -4], [-20, 35, 12], [-15, 1, -4]), (lt) => {
  REF.flood.visible = true; REF.flood.userData.setT(lt);
  townies.forEach((p, i) => { if (i > 5) return; put(p, "town", -26 + i * 3.4, 0.03, (i % 2 ? 2 : -2.4), 0.2, i % 3 === 1 ? 0.8 : 1); p.face({ eyes: "open", mouth: "flat" }); umbOn(p, i); rip(X.town - 26 + i * 3.4, 1.7, i % 2 ? 2 : -2.4, lt + i * 0.2, 1.2); });
  rainAround(X.town - 18, -2, lt, 1);
});
// 49 — we go to school by boat
S(c("we") - 0.06, "town", "rain", 46, (u) => { const p = boatP.position; return { pos: V(p.x + 1.0, 12.0, p.z + 11.5), look: V(p.x - 0.5, 2.6, p.z) }; }, (lt) => {
  REF.flood.visible = true; REF.flood.userData.setT(lt);
  boatP.visible = true; boatP.position.set(X.town - 34 + lt * 1.8, 1.15 + Math.sin(lt * 2.4) * 0.06, 0.5); boatP.rotation.set(0, -Math.PI / 2, Math.sin(lt * 2) * 0.03); boatP.userData.setT(lt); boatP.updateMatrixWorld(true);
  const seats = boatP.userData.seats.map((s) => boatP.localToWorld(s.clone()));
  [[teacher, 1, 0], [hero, 0.8, 1], [friend, 1, 2]].forEach(([ch, s, i]) => { const p = seats[i]; put(ch, "town", 0, 0, 0, 0, s); ch.root.position.set(p.x, p.y - 2 * s + 0.45 * s, p.z - 0.1); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -1.45; ch.face({ eyes: "happy", mouth: "grin" }); });
  teacher.arms[0].rotation.set(-1.2 + Math.sin(lt * 3) * 0.5, 0, 0); teacher.arms[1].rotation.set(-1.2 + Math.sin(lt * 3) * 0.5, 0, 0);
  hero.arms[1].rotation.set(-2.8, 0, 0.3); friend.arms[0].rotation.set(-2.8, 0, -0.3);
  rainAround(boatP.position.x, 0, lt, 0.6, 0); rip(boatP.position.x - 4.5, 1.7, 0.5, lt, 2.4);
});
// 50 — and the dog finally learned how to swim
S(c("and", 3) - 0.06, "town", "rain", 44, (u) => { const p = dogC.position; return { pos: V(p.x + 4.0, 4.2, p.z + 9.5).lerp(V(p.x + 3.4, 4.0, p.z + 8.8), u), look: V(p.x + 0.8, 2.0, p.z) }; }, (lt) => {
  REF.flood.visible = true; REF.flood.userData.setT(lt);
  dogC.visible = true; dogC.position.set(X.town - 2 + lt * 1.0, -0.75 + Math.sin(lt * 5) * 0.06, 1.0); dogC.rotation.y = Math.PI / 2 - 0.4; dogC.userData.tail.rotation.z = Math.sin(lt * 16) * 0.6; dogC.userData.head.rotation.x = -0.25;
  dogC.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(lt * 12 + i * 1.6) * 0.8)); dogC.userData.tongue.scale.set(1, 1, 1.6);
  rip(dogC.position.x + 0.6, 1.7, 1.2, lt, 2.2); rip(dogC.position.x - 1.6, 1.7, 0.6, lt + 0.5, 1.4); rainAround(dogC.position.x, 0, lt, 0.5);
});
// 51 — HUSS! (the dog bounces the ball off the water with its nose)
S(c("huss", 15) - 0.06, "town", "rain", 44, (u) => { const p = dogC.position; return { pos: V(p.x - 0.6, 5.2, p.z + 11.5), look: V(p.x - 1.0, 3.4, p.z + 1.0) }; }, (lt) => {
  REF.flood.visible = true; REF.flood.userData.setT(lt);
  dogC.visible = true; dogC.position.set(X.town, -0.75, 1.0); dogC.rotation.y = -0.4; dogC.userData.tail.rotation.z = Math.sin(lt * 18) * 0.7; const ph = Math.abs(Math.sin(lt * 6)); dogC.userData.head.rotation.x = -0.3 * ph;
  dogC.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(lt * 12 + i * 1.6) * 0.8));
  dogC.updateMatrixWorld(true); const nz = dogC.userData.head.localToWorld(tmp.set(0, 0, 1.6)).clone(); const b = ball(); b.position.set(nz.x, nz.y + 0.75 + ph * 1.6, nz.z);
  rip(nz.x, 1.7, nz.z, lt, 1.6); rainAround(dogC.position.x, 0, lt, 0.5);
});
SH.sort((a, b) => a.t - b.t);
// ---------------- captions: one word at a time; "Huss" at sentence start = "HUSS!" ----------------
const capEl = document.getElementById("cap");
const W2 = []; for (const w of W) { const raw = w.w.trim(); if (/^,\d/.test(raw) && W2.length) { W2[W2.length - 1] = { ...W2[W2.length - 1], w: W2[W2.length - 1].w + raw, e: w.e }; } else W2.push(w); }
const words = W2.map((w) => { const raw = w.w.trim(); let t = raw.replace(/[.!?;:"]/g, "").replace(/,$/, ""); if (/^Huss[.!]?$/.test(raw)) t = "HUSS!"; else if (/^bro,?$/i.test(raw)) t = "bro,"; return { s: w.s, e: w.e, t }; });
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
  REF.crowdW.visible = REF.crowdE.visible = false; REF.scoreboard.userData.set(0, 0, 1, "8:00");
  lightRig(renderer, scene, hemi, key, sh.set, sh.mode); shadowBox(sh.set === "gym" ? 45 : sh.set === "town" || sh.set === "court" ? 40 : 22);
  const res = sh.fn(lt, d) || [];
  const vis = CH.filter((c2) => c2.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  const solids = SETS[sh.set].userData.solids || [];
  for (const ch of vis) if (ch.scale >= 0.5) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch && o.scale >= 0.5).flatMap((o) => [new THREE.Box3().setFromObject(o.torso), new THREE.Box3().setFromObject(o.head.children[0])])]);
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
