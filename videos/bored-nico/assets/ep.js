// BORED NICO — "In this town, every time you say I'm bored, it rains on you" (kit-nico style)
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { resolveLimbs, topAt } from "./world.js";
import * as FL from "./props/float.js";
import * as BO from "./props/bored.js";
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
// ======================= FLOAT NICO: cast, props, helpers =======================
const peterson = C.peterson(), linda = C.linda(), uncle = C.uncle();
for (const x of [peterson, linda, uncle]) { CH.push(x); scene.add(x.root); }
const kevin = friend;
const PANC = Array.from({ length: 6 }, () => { const p = FL.bigPancake(1.6, false); p.visible = false; scene.add(p); return p; });
const bitP = FL.bigPancake(1.6, true); bitP.visible = false; scene.add(bitP);
const stackP = FL.pancakeStack(5, 1.0), toastP = FL.toast(), mugP = FL.mug("#d62d20"), bowlP = FL.cerealBowl();
for (const o of [stackP, toastP, mugP, bowlP]) { o.visible = false; scene.add(o); }
let pancIdx = 0; const panc = () => { const p = PANC[pancIdx++ % PANC.length]; p.visible = true; p.scale.setScalar(1); p.rotation.set(0, 0, 0); return p; };
const STR = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), L.M("#f4f4f4", { roughness: 0.6 })); m.visible = false; m.castShadow = true; scene.add(m); return m; });
let strIdx = 0;
function rope(a, b) { const m = STR[strIdx++ % STR.length]; m.visible = true; const d = b.clone().sub(a); m.scale.set(1, d.length(), 1); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
// floating pose: arms out, legs dangling, gentle bob
function floatPose(ch, lt, i = 0, k = 1) { const w = Math.sin(lt * 2.2 + i); ch.arms[0].rotation.set(-0.2 + w * 0.1, 0, -1.1 * k); ch.arms[1].rotation.set(-0.2 - w * 0.1, 0, 1.1 * k); ch.legs[0].rotation.x = 0.25 + w * 0.15; ch.legs[1].rotation.x = -0.15 - w * 0.15; }
function flt(ch, set, x, y, z, ry, lt, s = 1, i = 0) { put(ch, set, x, y + Math.sin(lt * 1.8 + i) * 0.15 * s, z, ry, s); floatPose(ch, lt, i); return ch; }
function onTable(o, x, z, s = 1, ry = 0) { const y = topAt(REF.table, X.kitchen + x, z) ?? 3.4; o.visible = true; o.scale.setScalar(s); o.position.set(X.kitchen + x, y, z); o.rotation.set(0, ry, 0); return o; }
const BAKERY = { x: 24, z: -18, roof: 9.95 }; // town bakery: roof top
const SCARED = { eyes: "wide", mouth: "o", brows: "up" }, SLEEP = { eyes: "closed", mouth: "smile" }, COOL = { eyes: "happy", mouth: "smirk" };
const cueT = (w, n = 1) => c(w, n);
// ======================= BORED NICO: props + helpers =======================
const BORED = { eyes: "squint", mouth: "flat", brows: "sad" }, SOAK = { eyes: "sad", mouth: "frown", brows: "sad" }, LAUGH = { eyes: "happy", mouth: "laugh" };
const busP = BO.busStop();
const FLOW = ["#ff5fa2", "#ffd23f", "#9b5de5", "#ff7a1a", "#4cc9f0", "#ff5fa2"].map((col, i) => BO.bigFlower(col, 5 + (i % 3) * 1.6));
const livingWater = BO.floodWater(30, 24); const streetWater = BO.floodWater(260, 7.4);
const BOATS = Array.from({ length: 8 }, (_, i) => { const b = BO.paperBoat(["#ffffff", "#fff4b0", "#ffd1e8", "#cfe9ff"][i % 4]); b.visible = false; scene.add(b); return b; });
let boatIdx = 0; const pboat = () => { const b = BOATS[boatIdx++ % BOATS.length]; b.visible = true; b.scale.setScalar(1); b.rotation.set(0, 0, 0); return b; };
const bolt = BO.lightning(); bolt.visible = false; scene.add(bolt);
const PUD = Array.from({ length: 3 }, () => { const p = BO.puddle(1.6); p.visible = false; scene.add(p); return p; });
let pudIdx = 0; const pud = (x, y, z, s = 1) => { const p = PUD[pudIdx++ % PUD.length]; p.visible = true; p.position.set(x, y, z); p.scale.setScalar(s); return p; };
boatP.children.filter((m) => m.geometry && m.geometry.type === "PlaneGeometry").forEach((m) => (m.visible = false));
const HOUSE = { x: 8, z: -18 }; // NICO's house (north side)
const STREET_Y = 0.3;
function sun(x, y, z, s, lt) { sunP.visible = true; sunP.position.set(x, y, z); sunP.scale.setScalar(s); sunP.userData.setT(lt); sunP.rotation.set(0, 0, 0); }
function boatOn(b, x, z, lt, ry = 0, s = 1, y = STREET_Y) { b.visible = true; b.position.set(X.town + x, y, z); b.rotation.y = ry; b.scale.setScalar(s); b.userData.setT(lt + x); return b; }
function boatIn(ch, side = 1, s = 0.55) { const h = hand(ch, side); const b = pboat(); b.scale.setScalar(s * ch.scale); b.position.set(h.x, h.y + 0.1, h.z + 0.15 * ch.scale); b.rotation.set(0, ch.root.rotation.y, 0); return b; }
function crouch(ch, lt) { ch.hips.position.y = 1.35; ch.legs[0].rotation.x = ch.legs[1].rotation.x = -1.2; ch.arms[0].rotation.set(-0.9, 0, 0); ch.arms[1].rotation.set(-0.9, 0, 0); }
// ======================= P1 =======================
// 1 — In this town: aerial, one neighbour has his own rain cloud
S(0, "town", "day", 54, Push("town", [-1, 18, 14.5], [0, 1, -4], 0.12), (lt) => {
  put(townies[3], "town", 0, 0.38, -5.8, 0.2); idle(townies[3], lt); townies[3].face(BORED); cloudOn(townies[3], lt, { rain: 0.9 });
  put(townies[0], "town", 6, 0.38, -6.2, Math.PI / 2); walk(townies[0], lt); put(townies[1], "town", -5, 0.38, 5.8, -Math.PI / 2); walk(townies[1], lt + 0.4);
  put(nico, "town", -2.5, 0.38, 5.6, Math.PI, 0.8); idle(nico, lt);
});
// 2 — every time you say "I'm bored": the neighbour says it
S(c("every") - 0.06, "town", "day", 40, F(townies[3], { d: 5.6, d1: 5.0, yaw: 0.25, dy: 0.1, ly: -0.8 }), (lt) => {
  put(townies[3], "town", 0, 0.38, -5.8, 0.2); idle(townies[3], lt); townies[3].arms[0].rotation.z = -0.02; talk(townies[3], lt, BORED, "open");
});
// 3 — a rain cloud pops over your head
S(c("rain") - 0.06, "town", "day", 48, F(townies[3], { d: 7.2, d1: 6.6, yaw: -0.3, dy: 1.0, ly: 0.8 }), (lt) => {
  put(townies[3], "town", 0, 0.38, -5.8, 0.2); idle(townies[3], lt); townies[3].face(SCARED); townies[3].neck.rotation.x = -0.4;
  cloudOn(townies[3], lt, { pop: eout(clamp(lt / 0.35, 0, 1)), rain: lt > 0.6 ? 0.5 : 0 });
});
// 4 — Pop!: under the cloud, soaked
S(c("pop") - 0.06, "town", "day", 50, F(townies[3], { d: 6.2, d1: 5.6, yaw: 0.2, dy: -0.4, ly: 1.4 }), (lt) => {
  put(townies[3], "town", 0, 0.38, -5.8, 0.2); idle(townies[3], lt); townies[3].face(SOAK); cloudOn(townies[3], lt, { rain: 1 });
});
// 5 — the cloud follows you everywhere: tracking along the sidewalk
S(c("follows") - 0.06, "town", "day", 58, (u) => { const x = X.town - 10 + u * 2.2; return { pos: V(x + 7, 5, 0.5), look: V(x, 5.4, -5.8) }; }, (lt, d) => {
  const x = -10 + (lt / d) * 2.2; put(townies[3], "town", x, 0.38, -5.8, Math.PI / 2 - 0.2); walk(townies[3], lt); townies[3].face(SOAK); cloudOn(townies[3], lt, { rain: 1 });
});
// 6 — until you find something fun to do: plays with the dog, the cloud smiles and stops
S(c("until") - 0.06, "town", "day", 46, F(townies[3], { d: 6.4, d1: 5.8, yaw: 0.5, dy: 0.6, ly: -0.6 }), (lt) => {
  put(townies[3], "town", -6, 0.38, -5.8, 0.4); idle(townies[3], lt); townies[3].face(LAUGH); townies[3].arms[0].rotation.set(-2.6, 0, -0.3);
  POST = () => dribble(townies[3], ball(), lt, 2.4, 1);
  cloudOn(townies[3], lt, { rain: 0, mood: "happy", s: 1 - 0.3 * clamp(lt, 0, 1) });
});
// 7 — Mr. Peterson said it at the bus stop
S(c("mr") - 0.06, "town", "day", 44, F(peterson, { d: 6.4, d1: 5.8, yaw: 0.75, dy: 0.7, ly: -1.3 }), (lt) => {
  sit(peterson, "town", -22.1, 1.68, -6.95, 0); peterson.arms[0].rotation.set(-0.5, 0, 0); peterson.arms[1].rotation.set(-0.5, 0, 0); talk(peterson, lt, BORED, "open");
});
// 8 — Splash!: the cloud dumps on him
S(c("splash") - 0.06, "town", "day", 52, F(peterson, { d: 7.2, d1: 6.6, yaw: -0.3, dy: 0.5, ly: 0.6 }), (lt) => {
  sit(peterson, "town", -22.1, 1.68, -6.95, 0); peterson.face(SOAK); peterson.arms[0].rotation.set(-0.3, 0, -0.5); peterson.arms[1].rotation.set(-0.3, 0, 0.5);
  cloudOn(peterson, lt, { rain: 1, dark: 0.3, pop: eout(clamp(lt / 0.2, 0, 1)), up: 2.2 }); pud(X.town - 22.1, 0.4, -5.6, 1);
});
// 9 — Now he carries three umbrellas
S(c("now") - 0.06, "town", "day", 50, F(peterson, { d: 7.6, d1: 6.9, yaw: 0.3, dy: 1.2, ly: 0.4 }), (lt) => {
  put(peterson, "town", -21 + lt * 1.2, 0.38, -5.8, Math.PI / 2 - 0.5); walk(peterson, lt, 0.6); peterson.face(COOL);
  const u1 = umbOn(peterson, 0); peterson.arms[0].rotation.set(-1.05, 0, -0.25);
  POST = () => { const h = hand(peterson, 0); const u2 = UMB[(umbIdx++ + 1) % UMB.length]; u2.visible = true; u2.position.set(h.x, h.y - 0.15, h.z); u2.rotation.set(0, 0, 0.12); const hc = headC(peterson); const u3 = UMB[(umbIdx++ + 2) % UMB.length]; u3.visible = true; u3.scale.setScalar(0.55); u3.position.set(hc.x, hc.y + 0.2, hc.z); };
  cloudOn(peterson, lt, { rain: 1, up: 5.2 });
});
// 10 — Old Linda says it every morning
S(c("old") - 0.06, "yard", "morning", 44, F(linda, { d: 6.8, d1: 6.2, yaw: 0.3, dy: 1.2, ly: 0.2 }), (lt) => {
  put(linda, "yard", -4, 0, -5.5, 0.15); idle(linda, lt); talk(linda, lt, BORED, "open"); linda.arms[1].rotation.set(-1.3, 0, 0.1);
  POST = () => { const h = hand(linda, 1); mugP.visible = true; mugP.scale.setScalar(0.8); mugP.position.set(h.x, h.y - 0.1, h.z + 0.25); mugP.rotation.set(0, 0, 0); mugP.userData.setT && mugP.userData.setT(lt); };
  cloudOn(linda, lt, { rain: 0.8 });
});
// 11 — Her garden has never been greener: giant flowers in the rain
S(c("her") - 0.06, "yard", "morning", 54, Push("yard", [-14, 6.5, 8], [-4, 4.4, -7], 0.1), (lt) => {
  put(linda, "yard", -4, 0, -5.5, 0.4); cheer(linda, lt); linda.face(HAPPY); cloudOn(linda, lt, { rain: 1, s: 1.6, up: 4 });
});
// 12 — My uncle says it every weekend: on the sofa, indoor cloud
S(c("my") - 0.06, "living", "day", 46, F(uncle, { d: 7.6, d1: 7.0, yaw: 0.35, dy: 1.6, ly: 0.4 }), (lt) => {
  sit(uncle, "living", 0, SOFA_Y, 6.2, Math.PI); talk(uncle, lt, BORED, "open"); cloudOn(uncle, lt, { rain: 0.9, up: 2.2 });
});
// 13 — Honestly, he needs a boat to watch TV: flooded living room
S(c("honestly") - 0.06, "living", "day", 56, Push("living", [9, 6.5, -5], [0, 2.6, 2], 0.08), (lt) => {
  livingWater.visible = true; livingWater.userData.setT(lt); boatP.visible = true; boatP.position.set(X.living, 0.35, 2); boatP.rotation.set(0, 0, 0); boatP.userData.setT(0.4);
  sit(uncle, "living", 0, 0.35 + 0.94 + 0.12, 2.2, Math.PI); uncle.face(COOL); uncle.arms[1].rotation.set(-1.3, 0, 0);
  POST = () => { const h = hand(uncle, 1); remote.visible = true; remote.position.set(h.x, h.y + 0.1, h.z - 0.2); remote.rotation.set(-1.2, 0, 0); };
  cloudOn(uncle, lt, { rain: 0.9, up: 2.2 });
});
// 14 — Even my best friend Kevin said it in math class
S(c("even") - 0.06, "class", "day", 46, F(kevin, { d: 7.0, d1: 6.4, yaw: 0.2, dy: 3.6, ly: 0.4 }), (lt) => {
  put(kevin, "class", -1.5, 0, 6.6, Math.PI, 0.8); idle(kevin, lt); talk(kevin, lt, BORED, "open"); cloudOn(kevin, lt, { pop: eout(clamp((lt - 0.5) / 0.3, 0, 1)), rain: 0 });
});
// 15 — Drip, drip, drop!: Kevin soaked in class
S(c("drip") - 0.06, "class", "day", 52, Cm("class", [5.5, 6.5, 1.5], [-1.5, 4.2, 6.4], [5, 6.4, 2], [-1.5, 4.2, 6.4]), (lt) => {
  put(kevin, "class", -1.5, 0, 6.6, Math.PI, 0.8); kevin.face(SOAK); cloudOn(kevin, lt, { rain: 1, dark: 0.2 });
  put(townies[6], "class", -8, 0, 6.2, Math.PI - 0.5, 0.8); townies[6].face(LAUGH); put(townies[7], "class", 5, 0, 6.2, Math.PI + 0.5, 0.8); townies[7].face(LAUGH);
});
// 16 — And the biggest rule of all is this: NICO serious
S(c("and") - 0.06, "town", "day", 40, F(nico, { d: 5.4, d1: 4.6, yaw: 0.2, dy: 0.2, ly: -1.1 }), (lt) => {
  put(nico, "town", -36, 0.38, -5.8, 0, 0.8); idle(nico, lt); nico.face({ eyes: "squint", mouth: "flat", brows: "angry" });
});
// 17 — never say I'm bored on a sunny day: the sun over the town
S(c("never", 2) - 0.06, "town", "day", 52, Push("town", [2, 3.5, 6], [0, 20, -36], 0.08), (lt) => {
  sun(X.town, 24, -42, 0.9, lt); put(nico, "town", -3.4, 0.38, -3.6, Math.PI, 0.8); nico.neck.rotation.x = -0.5; nico.face(WORRY);
});
// ======================= P2 =======================
// 18 — Until one sunny Saturday, I had nothing to do: NICO on his bed, staring at the ceiling
S(c("until", 2) - 0.06, "bed", "day", 50, Push("bed", [2.6, 9.5, -0.5], [9.4, 2.4, -2.6], 0.1), (lt) => { nicoInBed(lt); nico.face(BORED); });
// 19 — No games, no friends, no TV: slumped on the sofa, TV off
S(c("no") - 0.06, "living", "day", 46, F(nico, { d: 6.6, d1: 5.8, yaw: 0.3, dy: 0.9, ly: -1.2 }), (lt) => {
  sit(nico, "living", 0, SOFA_Y, 6.2, Math.PI, 0.8); nico.face(BORED); nico.neck.rotation.z = 0.35; nico.arms[0].rotation.z = -0.5; nico.arms[1].rotation.z = 0.5; REF.tvPic.material.color.setScalar(0.06);
});
// 20 — And I said it.
S(c("and", 2) - 0.06, "town", "day", 42, F(nico, { d: 5.0, d1: 4.2, yaw: -0.25, dy: 0.3, ly: -0.9 }), (lt) => {
  put(nico, "town", HOUSE.x, 0.38, -6.2, 0.1, 0.8); idle(nico, lt); nico.face({ eyes: "closed", mouth: "flat" }); nico.hips.position.y = 2 + lt * 0.08;
});
// 21 — "I'm so bored.": extreme close
S(c("i'm", 3) - 0.06, "town", "day", 36, F(nico, { d: 3.6, d1: 3.1, yaw: -0.1, dy: 0.1, ly: -0.2 }), (lt) => {
  put(nico, "town", HOUSE.x, 0.38, -6.2, 0.1, 0.8); talk(nico, lt, BORED, "open");
});
// 22 — Boom!: storm cloud over NICO's house, lightning
S(c("boom") - 0.06, "town", "storm", 62, Push("town", [HOUSE.x + 1, 3, 4], [HOUSE.x, 13, -16], 0.06), (lt) => {
  cloudAt(TP("town", HOUSE.x, 21, -15), lt, { s: 4.5, dark: 0.85, rain: 1, mood: "storm" }); flash(lt, 0.05);
  bolt.visible = true; bolt.position.set(X.town + HOUSE.x + 4, 17, -12); bolt.scale.setScalar(1.4); bolt.userData.flash(lt);
  put(nico, "town", HOUSE.x, 0.38, -6.2, Math.PI, 0.8); nico.neck.rotation.x = -0.5; nico.face(SCARED);
});
// 23 — The biggest cloud in town appeared over my house: aerial, sunny town + one storm
S(c("the", 4) - 0.06, "town", "day", 52, Push("town", [-22, 30, 26], [HOUSE.x, 6, -14], 0.08), (lt) => {
  cloudAt(TP("town", HOUSE.x, 21, -15), lt, { s: 4.5, dark: 0.85, rain: 1, mood: "storm" }); sun(X.town - 50, 34, -60, 0.9, lt);
});
// 24 — A whole storm, just for me
S(c("a", 4) - 0.06, "town", "day", 52, F(nico, { d: 7.4, d1: 6.6, yaw: 0.3, dy: 1.6, ly: 0.2 }), (lt) => {
  put(nico, "town", HOUSE.x, 0.38, -6.2, 0.1, 0.8); idle(nico, lt); nico.face(SOAK); cloudAt(TP("town", HOUSE.x, 14, -6.2), lt, { s: 3, dark: 0.85, rain: 1, mood: "storm", ground: 0.38 });
  put(townies[0], "town", HOUSE.x - 12, 0.38, -6.0, 0.6); idle(townies[0], lt); townies[0].face(HAPPY);
});
// 25 — Drip, drip, drop!: NICO crying in the rain
S(c("drip", 3) - 0.06, "town", "day", 38, F(nico, { d: 4.0, d1: 3.5, yaw: -0.2, dy: 0.2, ly: -0.3 }), (lt) => {
  put(nico, "town", HOUSE.x, 0.38, -6.2, 0.1, 0.8); nico.face({ eyes: "sad", mouth: "wobble", tears: 1 }); rainAround(X.town + HOUSE.x, -6.2, lt, 0.7);
});
// 26 — Then someone knocked at my door: NICO in the kitchen turns to the door
S(c("then") - 0.06, "kitchen", "storm", 54, Cm("kitchen", [-6.2, 4.6, 11.2], [-9, 3.0, 2], [-6.6, 4.4, 10.6], [-9, 3.0, 2]), (lt) => {
  put(nico, "kitchen", -9, 0, 2, -Math.PI / 2 + 1.2, 0.8); idle(nico, lt); nico.neck.rotation.y = -0.7; nico.face(SCARED);
});
// 27 — Knock! Knock!: the door
S(c("knock") - 0.06, "kitchen", "storm", 46, Cm("kitchen", [-8.5, 4.4, 9.2], [-15, 4, 6], [-9.2, 4.4, 8.6], [-15, 4, 6]), (lt) => {
  put(nico, "kitchen", -10.5, 0, 3.6, -Math.PI / 2 + 0.3, 0.8); nico.face(SCARED);
});
// 28 — It was Kevin, Linda and Mr. Peterson: at the door, in the storm, with paper boats
S(c("it", 6) - 0.06, "town", "storm", 70, Push("town", [HOUSE.x + 1, 7.8, -12.8], [HOUSE.x + 0.4, 2.6, -5.2], 0.06), (lt) => {
  const who = [[kevin, HOUSE.x - 1.8, 0.8], [linda, HOUSE.x + 0.4, 1], [peterson, HOUSE.x + 2.8, 1]];
  who.forEach(([ch, x, s], i) => { put(ch, "town", x, 0.38, -5.6, Math.PI + (i - 1) * -0.25, s); idle(ch, lt + i); ch.face(HAPPY); ch.arms[1].rotation.set(-1.4, 0, 0.1); });
  POST = () => who.forEach(([ch]) => boatIn(ch, 1, 0.7)); rainAround(X.town + HOUSE.x, -8, lt, 0.5);
});
// 29 — with paper boats: Kevin holds his paper boat up high
S(c("paper") - 0.06, "town", "storm", 46, F(kevin, { d: 4.4, d1: 4.0, yaw: 0.3, dy: 0.6, ly: 0.2 }), (lt) => {
  put(kevin, "town", HOUSE.x - 1.8, 0.38, -5.6, Math.PI + 0.25, 0.8); kevin.face(LAUGH); kevin.arms[0].rotation.set(-2.7, 0, -0.35); kevin.arms[1].rotation.set(-2.7, 0, 0.35);
  POST = () => { const a = hand(kevin, 0), b = hand(kevin, 1); const p = pboat(); p.scale.setScalar(1.1); p.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, 0.05, 0)); p.rotation.set(0, kevin.root.rotation.y + Math.PI / 2, 0); sparkle(p.position.clone().add(V(0, 0.8, 0)), lt, 1.4, 6, 0.3); };
  rainAround(X.town + HOUSE.x, -8, lt, 0.4);
});
// 30 — Kevin smiled and said
S(c("kevin", 3) - 0.06, "town", "storm", 40, F(kevin, { d: 4.8, d1: 4.2, yaw: -0.25, dy: 0.2, ly: -1.0 }), (lt) => {
  put(kevin, "town", HOUSE.x - 1.8, 0.38, -5.6, Math.PI + 0.25, 0.8); talk(kevin, lt, { eyes: "happy", mouth: "grin" }); rainAround(X.town + HOUSE.x, -8, lt, 0.5);
});
// 31 — "A storm is just a giant water park!": Kevin jumps in a puddle
S(c("storm", 2) - 0.06, "town", "storm", 50, F(kevin, { d: 7.0, d1: 6.4, yaw: 0.4, dy: 0.8, ly: -0.8 }), (lt) => {
  const j = Math.max(0, Math.sin(clamp(lt / 0.8, 0, 1) * Math.PI)) * 1.6; put(kevin, "town", HOUSE.x - 2, 0.38 + j, -6.0, 0.3, 0.8); cheer(kevin, lt); kevin.face(LAUGH);
  pud(X.town + HOUSE.x - 2, 0.4, -6.0, 1.3); if (lt > 0.8) rip(X.town + HOUSE.x - 2, 0.4, -6.0, lt - 0.8, 1); rainAround(X.town + HOUSE.x, -6, lt, 0.5);
});
// ======================= P3 =======================
// 32 — So we raced boats down the street: wide, paper boats on the flooded road
S(c("so", 2) - 0.06, "town", "rain", 56, Push("town", [12, 5, 1.2], [-2, 1.2, -3], 0.1), (lt) => {
  streetWater.visible = true; streetWater.userData.setT(lt);
  [[-1, -1.8], [1.5, 0.6], [3.6, -0.6], [6, 1.6]].forEach(([x, z], i) => boatOn(pboat(), x - lt * 2.2, z, lt + i, -Math.PI / 2, 1.1));
  [[nico, 1, 0.8], [kevin, 4, 0.8], [linda, 7, 1], [peterson, -2.5, 1]].forEach(([ch, x, s], i) => { put(ch, "town", x - lt * 2.0, 0.38, -5.4, -Math.PI / 2 + 0.6, s); run(ch, lt + i * 0.3); ch.face(LAUGH); });
  cloudOn(nico, lt, { rain: 0.8, s: 2.2, up: 3, dark: 0.5 });
});
// 33 — down the street all afternoon: low on the boats
S(c("street") - 0.06, "town", "rain", 46, (u) => { const x = X.town - 4 - u * 2.4; return { pos: V(x + 4.5, 1.3, 3.0), look: V(x, 0.7, -0.4) }; }, (lt, d) => {
  streetWater.visible = true; streetWater.userData.setT(lt); const x = -4 - (lt / d) * 2.4;
  boatOn(pboat(), x, -0.8, lt, -Math.PI / 2, 1.3); boatOn(pboat(), x + 1.8, 0.9, lt + 1, -Math.PI / 2, 1.1); boatOn(pboat(), x + 3.6, -1.6, lt + 2, -Math.PI / 2, 1.0);
  put(nico, "town", x - 1, 0.38, -5.0, Math.PI / 2 + 0.6, 0.8); crouch(nico, lt); nico.face(LAUGH);
});
// 34 — And my cloud got smaller and smaller
S(c("and", 5) - 0.06, "town", "rain", 50, F(nico, { d: 7.0, d1: 6.4, yaw: 0.3, dy: 1.4, ly: 0.6 }), (lt) => {
  streetWater.visible = true; put(nico, "town", -18, 0.38, -5.4, 0.2, 0.8); cheer(nico, lt); nico.face(LAUGH); cloudOn(nico, lt, { rain: 0.5, s: lerp(2.0, 1.2, clamp(lt, 0, 1)), up: 3, mood: "happy" });
});
// 35 — smaller...
S(c("smaller", 2) - 0.06, "town", "day", 46, F(nico, { d: 6.0, d1: 5.4, yaw: -0.3, dy: 1.0, ly: 0.8 }), (lt) => {
  streetWater.visible = true; put(nico, "town", -18, 0.38, -5.4, 0.2, 0.8); idle(nico, lt); nico.neck.rotation.x = -0.4; nico.face(HAPPY); cloudOn(nico, lt, { rain: 0.2, s: lerp(1.0, 0.6, clamp(lt / 0.6, 0, 1)), up: 2.2, mood: "happy" });
});
// 36 — Pop!: the cloud vanishes in sparkles
S(c("pop", 2) - 0.06, "town", "day", 46, F(nico, { d: 6.0, d1: 5.6, yaw: -0.3, dy: 1.0, ly: 0.8 }), (lt) => {
  streetWater.visible = true; put(nico, "town", -18, 0.38, -5.4, 0.2, 0.8); nico.neck.rotation.x = -0.4; nico.face(SCARED);
  const k = clamp(1 - lt / 0.18, 0, 1); if (k > 0) cloudOn(nico, lt, { rain: 0, s: 0.6 * k, up: 2.2, mood: "happy" }); const hc = headC(nico); sparkle(hc.clone().add(V(0, 2.2 * 0.8, 0)), lt, 1.6, 12, 0.4);
});
// 37 — Sunshine!: the sun, everyone cheers on the wet street
S(c("sunshine") - 0.06, "town", "day", 58, Push("town", [-19, 2.6, 4.2], [-19, 9, -24], 0.08), (lt) => {
  streetWater.visible = true; streetWater.userData.setT(lt); sun(X.town - 19, 22, -48, 0.9, lt);
  [[nico, -19.5, 0.8], [kevin, -22.5, 0.8], [linda, -16.6, 1], [peterson, -25.2, 1]].forEach(([ch, x, s], i) => { put(ch, "town", x, 0.38, -5.6, 0.1 * (i - 1.5), s); cheer(ch, lt, i); ch.face(LAUGH); });
});
// 38 — Now when someone says "I'm bored"
S(c("now", 2) - 0.06, "town", "day", 42, F(townies[1], { d: 5.6, d1: 5.0, yaw: 0.3, dy: 0.8, ly: -0.6 }), (lt) => {
  put(townies[1], "town", -33, 0.38, -5.8, 0.1); idle(townies[1], lt); talk(townies[1], lt, BORED, "open"); cloudOn(townies[1], lt, { pop: eout(clamp((lt - 0.7) / 0.3, 0, 1)), rain: 0.7 });
});
// 39 — the whole town runs outside with boats
S(c("the", 6) - 0.06, "town", "rain", 56, Push("town", [-26, 7, 4], [-37, 1.5, -7], 0.1), (lt) => {
  streetWater.visible = true; streetWater.userData.setT(lt); cloudOn(townies[1], lt, { rain: 0.8, s: 1.6 });
  townies.forEach((p, i) => { if (i > 4) return; put(p, "town", -42 + i * 2.8 + lt * 0.6, 0.38, -5.2 - (i % 2) * 1.6, Math.PI / 2 - 0.6, i % 3 === 1 ? 0.8 : 1); run(p, lt + i * 0.2); p.face(LAUGH); });
  POST = () => townies.forEach((p, i) => { if (i < 5) { p.arms[1].rotation.set(-1.4, 0, 0.1); boatIn(p, 1, 0.7); } });
});
// 40 — And my uncle? He finally uses his boat
S(c("and", 7) - 0.06, "town", "rain", 58, Push("town", [-34, 5.2, 4.2], [-44, 2.2, -1], 0.08), (lt) => {
  streetWater.visible = true; streetWater.userData.setT(lt);
  boatP.visible = true; boatP.position.set(X.town - 44 + lt * 1.2, STREET_Y - 0.25, 0); boatP.rotation.set(0, -Math.PI / 2, 0); boatP.userData.setT(lt);
  sit(uncle, "town", -44 + lt * 1.2, STREET_Y - 0.25 + 0.94 + 0.12, 0, Math.PI / 2); uncle.face(COOL); uncle.arms[0].rotation.set(-1.2, 0, 0); uncle.arms[1].rotation.set(-1.2, 0, 0);
  cloudOn(uncle, lt, { rain: 0.8, up: 2.4 }); boatOn(pboat(), -40 + lt, -1.6, lt, -Math.PI / 2, 1.1);
  [[nico, -41, 0.8], [kevin, -38.5, 0.8]].forEach(([ch, x, s], i) => { put(ch, "town", x, 0.38, -5.4, 0.5, s); cheer(ch, lt, i); ch.face(LAUGH); });
});
function at0(o, x, y, z) { o.position.set(x, y, z); }
// NICO lying asleep in his bed (head toward -z)
function nicoInBed(lt) {
  const bb = new THREE.Box3().setFromObject(REF.bed); const top = topAt(REF.bed, (bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2) ?? 2.2; const cz = (bb.min.z + bb.max.z) / 2;
  put(nico, "bed", (bb.min.x + bb.max.x) / 2 - X.bed, top + 0.45, cz + 1.7, 0, 0.8); nico.root.rotation.x = -Math.PI / 2; nico.face(SLEEP); nico.hips.position.y = 2 + Math.sin(lt * 2) * 0.02;
}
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
  POST = null; for (const m of SPARK) m.visible = false; sparkIdx = 0; for (const p of PANC) p.visible = false; pancIdx = 0; bitP.visible = false; for (const o of [stackP, toastP, mugP, bowlP]) o.visible = false; for (const m of STR) m.visible = false; strIdx = 0; REF.alarm.userData.ring(0, 0); for (const b of BOATS) b.visible = false; boatIdx = 0; bolt.visible = false; for (const p of PUD) p.visible = false; pudIdx = 0; livingWater.visible = false; streetWater.visible = false; for (const h of HALO) h.visible = false; haloIdx = 0; noteP.visible = false; noteP.scale.setScalar(1);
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
(async () => { await buildSets(scene); indexNight(); at0(busP, -24, 0.38, -7.6); SETS.town.add(busP); FLOW.forEach((f, i) => { const P = [[-11, -7.5], [-9.5, -3.5], [1, -7], [2.5, -3], [-12.5, -1], [3.5, 0.5]][i]; at0(f, P[0], 0, P[1]); SETS.yard.add(f); }); at0(livingWater, 0, 1.1, 0); SETS.living.add(livingWater); at0(streetWater, 0, STREET_Y, 0); SETS.town.add(streetWater); { const nb = new THREE.Box3().setFromObject(REF.night); REF.alarm.position.set((nb.min.x + nb.max.x) / 2 - X.bed, nb.max.y, (nb.min.z + nb.max.z) / 2); REF.alarm.rotation.y = -0.35; } await document.fonts.ready; ready = true; renderAt(window.__hfThreeTime || 0); window.__sceneReady && window.__sceneReady(); })();
