// KIT NICO — "In this town…" daily-life style (@larpniverse-like storytelling). Copy this folder for each new episode.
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
import { buildSets, lightRig, setDry, indexNight, SETS, REF, X } from "./sets.js";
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

// ======================= KIT NICO helpers =======================
const nico = C.nico(); CH.push(nico); scene.add(nico.root);
// slow push-in (the reference channel moves the camera ~8-12 % closer during most shots)
function Push(set, p, l, k = 0.1, dy = 0) { const p1 = [p[0] + (l[0] - p[0]) * k, p[1] + (l[1] - p[1]) * k + dy, p[2] + (l[2] - p[2]) * k]; return Cm(set, p, l, p1, l); }
// low-angle hero shot on a character (contre-plongée): camera near the ground, looking up at the head
function Low(ch, d = 6, yaw = 0.3, h = 0.6) { return (u) => { const hc = headC(ch); const a = ch.root.rotation.y + yaw; const dd = d * ch.scale * (1 - 0.08 * u); const base = ch.root.position; return { pos: V(base.x + Math.sin(a) * dd, base.y + h, base.z + Math.cos(a) * dd), look: hc.clone().add(V(0, -0.9 * ch.scale, 0)) }; }; }
// sparkles: little 4-point stars that twinkle around a point (magic / "glowing" / "found it" moments)
const starShape = (() => { const s = new THREE.Shape(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.12 : 0.5; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ShapeGeometry(s); })();
const SPARK = Array.from({ length: 28 }, () => { const m = new THREE.Mesh(starShape, new THREE.MeshBasicMaterial({ color: "#fff4b0", toneMapped: false, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
let sparkIdx = 0;
function sparkle(p, lt, r = 1.6, n = 12, s = 0.5) {
  for (let i = 0; i < n; i++) { const m = SPARK[sparkIdx++ % SPARK.length]; m.visible = true; const a = i * 2.39996 + lt * 0.6, rr = r * (0.45 + ((i * 37) % 10) / 18), y = Math.sin(i * 1.7 + lt * 1.3) * r * 0.55;
    m.position.set(p.x + Math.cos(a) * rr, p.y + y, p.z + Math.sin(a) * rr); const tw = 0.35 + 0.65 * Math.abs(Math.sin(lt * 5 + i * 1.9)); m.scale.setScalar(s * tw); m.material.opacity = 0.5 + 0.5 * tw; m.quaternion.copy(camera.quaternion); }
}
// soft glow halo behind an object (sprite, additive)
const haloTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,244,190,0.95)"); gr.addColorStop(0.35, "rgba(255,220,120,0.45)"); gr.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const HALO = Array.from({ length: 3 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true })); sp.visible = false; scene.add(sp); return sp; });
let haloIdx = 0;
function halo(p, s = 3, lt = 0) { const h = HALO[haloIdx++ % HALO.length]; h.visible = true; h.position.copy(p); h.scale.setScalar(s * (1 + 0.06 * Math.sin(lt * 6))); return h; }
// handwritten note (insert shot): setText(["See you", "next time.", "- Grandma"])
const noteP = (() => {
  const g = new THREE.Group(); const c = document.createElement("canvas"); c.width = 512; c.height = 640; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); paper.castShadow = true; g.add(paper);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: "#d62d20", roughness: 0.4 })); pin.position.set(0, 1.3, 0.05); g.add(pin);
  g.userData.setText = (lines, ink = "#1b2a6b") => { const x = c.getContext("2d"); x.fillStyle = "#fbf8ef"; x.fillRect(0, 0, 512, 640); x.strokeStyle = "rgba(80,120,200,0.25)"; x.lineWidth = 2; for (let y = 120; y < 640; y += 70) { x.beginPath(); x.moveTo(30, y); x.lineTo(482, y); x.stroke(); }
    x.fillStyle = ink; x.textAlign = "center"; x.font = "italic 700 64px Montserrat, sans-serif"; lines.forEach((l, i) => { x.save(); x.translate(256, 200 + i * 105); x.rotate(-0.03 + i * 0.012); x.fillText(l, 0, 0); x.restore(); }); t.needsUpdate = true; };
  g.visible = false; scene.add(g); return g;
})();
// night street-lamp pool: 4 point lights moved to the lamps nearest to what the camera looks at
const NL = Array.from({ length: 4 }, () => { const l = new THREE.PointLight("#ffd58a", 0, 26, 1.4); scene.add(l); return l; });
function nightLamps(on, set, look) {
  const near = on ? (REF.lampPos || []).filter((q) => q.set === set).sort((a, b) => a.p.distanceTo(look) - b.p.distanceTo(look)).slice(0, NL.length) : [];
  NL.forEach((l, i) => { if (near[i]) { l.position.copy(near[i].p).add(V(0, -0.4, 0)); l.intensity = 90; } else l.intensity = 0; });
}
const SAD = { eyes: "sad", mouth: "wobble", tears: 1 }, WORRY = { eyes: "wide", mouth: "flat", brows: "sad" };
// ======================= DEMO SHOTS (replace with the episode) =======================
// 1 — NICO waves, portrait, town day, push-in
S(0, "town", "day", 40, F(nico, { d: 8.5, d1: 7.6, yaw: 0.25, dy: -0.2, ly: -1.6 }), (lt) => {
  put(nico, "town", 0, 0.03, 0, 0.2); idle(nico, lt); nico.arms[1].rotation.set(-2.7 + Math.sin(lt * 10) * 0.25, 0, 0.3); talk(nico, lt, { eyes: "happy", mouth: "grin" });
});
// 2 — aerial town, NICO walks, neighbours
S(1, "town", "day", 50, Push("town", [6, 20, 16], [0, 0, 0], 0.12), (lt) => {
  put(nico, "town", -2 + lt * 1.6, 0.03, 0, Math.PI / 2); walk(nico, lt);
  townies.forEach((p, i) => { if (i > 3) return; put(p, "town", [-8, -3, 6, 9][i], 0.38, [-5.8, 5.8, 6.2, -5.8][i], i % 2 ? Math.PI : 0); idle(p, lt + i); });
});
// 3 — night town wide: stars, moon, lit windows, glowing lamps
S(2, "town", "night", 50, Push("town", [-14, 3.4, 2.4], [6, 4.2, -1], 0.08), (lt) => {
  put(nico, "town", 4 - lt * 1.2, 0.03, 0.6, -Math.PI / 2); walk(nico, lt, 0.8); nico.face(WORRY);
});
// 4 — night close-up worried
S(3, "town", "night", 38, F(nico, { d: 5.2, d1: 4.6, yaw: -0.3, dy: 0.15, ly: -1.0 }), (lt) => {
  put(nico, "town", -12, 0.03, -3.2, 0.4); idle(nico, lt); nico.face(WORRY);
});
// 5 — sparkles + halo: NICO finds something glowing (trophy)
S(4, "court", "day", 40, F(nico, { d: 7.2, d1: 6.4, yaw: 0.2, dy: 0.3, ly: -1.9 }), (lt) => {
  put(nico, "court", 0, 0.03, 4, 0); nico.face({ eyes: "wide", mouth: "o", brows: "up" }); nico.arms[0].rotation.set(-0.7, 0, 0.3); nico.arms[1].rotation.set(-0.7, 0, -0.3);
  POST = () => { const a = hand(nico, 0), b = hand(nico, 1); trophyP.visible = true; trophyP.scale.setScalar(0.55); trophyP.position.copy(a).add(b).multiplyScalar(0.5); trophyP.rotation.set(0, 0, 0); const top = trophyP.position.clone().add(V(0, 1.2, 0)); sparkle(top, lt, 1.8, 14, 0.45); };
});
// 6 — note insert: a note stuck on the fridge (kitchen), camera in front, slow push-in
const fridgeNote = () => { const b = new THREE.Box3().setFromObject(REF.fridge), c0 = b.getCenter(new THREE.Vector3()); return V(c0.x, c0.y + 0.6, b.max.z + 0.03); };
S(5, "kitchen", "day", 40, (u) => { const p = fridgeNote(); return { pos: p.clone().add(V(0.4, 0.2, 6.2 - u * 0.7)), look: p }; }, (lt) => {
  noteP.visible = true; noteP.userData.setText(["See you", "tomorrow.", "- Grandma"]); noteP.position.copy(fridgeNote()); noteP.scale.setScalar(0.8); noteP.rotation.set(0, 0, 0.04);
});
// 7 — low angle on a giant (contre-plongée)
S(6, "town", "day", 55, Low(grandma, 4.6, 0.15, 1.4), (lt) => {
  put(grandma, "town", 4, 0.03, 0, -1.45, 3.2); idle(grandma, lt); grandma.face({ eyes: "happy", mouth: "grin" }); caneIn(grandma, 0);
});
// 8 — night, sad face with tears (portrait)
S(7, "town", "night", 38, F(nico, { d: 4.8, yaw: 0.2, dy: 0.1, ly: -0.9 }), (lt) => {
  put(nico, "town", 26, 0.03, -2.6, -0.3); idle(nico, lt); nico.face(SAD);
});

SH.sort((a, b) => a.t - b.t);
// ---------------- captions: one word at a time; onomatopoeia (Bonk!, Poof!…) = BIG CAPS ----------------
const ONO = /^(bonk|poof|splash|boom|bam|ding|dong|pop|zap|whoosh|crash|knock|bzz|beep|honk|meow|woof|oops|tada|boing|splat|crack|snap|ring|tung|pum|zas|plaf)$/i;
const capEl = document.getElementById("cap");
const W2 = []; for (const w of W) { const raw = w.w.trim(); if (/^,\d/.test(raw) && W2.length) { W2[W2.length - 1] = { ...W2[W2.length - 1], w: W2[W2.length - 1].w + raw, e: w.e }; } else W2.push(w); }
const words = W2.map((w) => { const raw = w.w.trim(); let t = raw.replace(/[.!?;:"¿¡]/g, "").replace(/,$/, ""); if (ONO.test(t)) t = t.toUpperCase() + "!"; else if (/^bro,?$/i.test(raw)) t = "bro,"; return { s: w.s, e: w.e, t }; });
function caption(t) { let g = null; for (const x of words) { if (x.s - 0.03 <= t) g = x; else break; } capEl.textContent = g && t < g.e + 0.6 ? g.t : g ? g.t : ""; capEl.style.fontSize = g && /!$/.test(g.t) && g.t === g.t.toUpperCase() ? "74px" : "58px"; }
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
  POST = null; for (const m of SPARK) m.visible = false; sparkIdx = 0; for (const h of HALO) h.visible = false; haloIdx = 0; noteP.visible = false; noteP.scale.setScalar(1);
  const res0 = sh.fn; const res = res0(lt, d) || [];
  const vis = CH.filter((c2) => c2.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  const solids = SETS[sh.set].userData.solids || [];
  for (const ch of vis) if (ch.scale >= 0.5) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch && o.scale >= 0.5).flatMap((o) => [new THREE.Box3().setFromObject(o.torso), new THREE.Box3().setFromObject(o.head.children[0])])]);
  if (POST) POST();
  const u = eio(clamp(lt / d, 0, 1)), cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos); camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.7 + 1) * 0.012;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); key.target.updateMatrixWorld();
  nightLamps(sh.mode === "night", sh.set, cm.look); for (const m of SPARK) if (m.visible) m.quaternion.copy(camera.quaternion);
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
(async () => { await buildSets(scene); indexNight(); await document.fonts.ready; ready = true; renderAt(window.__hfThreeTime || 0); window.__sceneReady && window.__sceneReady(); })();
