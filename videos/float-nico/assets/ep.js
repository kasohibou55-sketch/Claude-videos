// FLOAT NICO — "In this town, if you skip breakfast, you float away" (kit-nico style)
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
// ======================= P1 =======================
// 1 — In this town: aerial town, neighbours floating above the roofs, NICO looks up
S(0, "town", "day", 58, Push("town", [-2, 5, 9.5], [2, 11, -8], 0.1), (lt) => {
  flt(townies[0], "town", -5, 12, -6, 0.4, lt, 1, 0); townies[0].face(SCARED); flt(townies[1], "town", 5, 15, -4, -0.5, lt, 1, 2); townies[1].face(HAPPY); flt(townies[4], "town", 11, 10, -9, 0.2, lt, 0.8, 4);
  put(nico, "town", 1, 0.38, 2, Math.PI, 0.8); nico.neck.rotation.x = -0.6; nico.face(SCARED);
});
// 2 — if you skip breakfast: pancakes on the kitchen table, a hand pushes the plate away (insert)
S(c("skip") - 0.06, "kitchen", "day", 40, (u) => { const p = V(X.kitchen + 2, topAt(REF.table, X.kitchen + 2, 3) ?? 3.4, 3); return { pos: p.clone().add(V(1.2, 2.6 - u * 0.3, 5.6 - u * 0.6)), look: p.clone().add(V(0, 0.8, 0)) }; }, (lt) => {
  onTable(stackP, 2, 3 - Math.min(lt, 0.5) * 0.6, 1, 0.3);
});
// 3 — you float away: a neighbour rises off the sidewalk
S(c("float") - 0.06, "town", "day", 46, Cm("town", [-1, 1.6, -3.5], [-8, 4.5, 6], [-1.3, 1.7, -3], [-8, 5.4, 6]), (lt) => {
  flt(townies[2], "town", -8, 0.38 + lt * 2.2, 6, 2.5, lt, 1, 1); townies[2].face(SCARED);
  put(townies[3], "town", -11.5, 0.38, 6.4, 0.9); idle(townies[3], lt); townies[3].face(SCARED); townies[3].neck.rotation.x = -0.4;
});
// 4 — You see, an empty belly: NICO talks, hand on belly
S(c("you", 3) - 0.06, "town", "day", 40, F(nico, { d: 7.6, d1: 6.8, yaw: 0.25, dy: -0.1, ly: -1.5 }), (lt) => {
  put(nico, "town", -20, 0.38, -5.8, 0.25, 0.8); idle(nico, lt); nico.arms[0].rotation.set(-0.8, 0, 0.55); talk(nico, lt, { eyes: "open", mouth: "smile" });
});
// 5 — is lighter than air: low angle, a kid floats up between the lamp posts
S(c("lighter") - 0.06, "town", "day", 55, Cm("town", [-36, 1.2, 1.5], [-42, 7, 2], [-36.4, 1.2, 1.4], [-42, 8, 2]), (lt) => {
  flt(townies[5], "town", -42, 5.5 + lt * 1.4, 2, 1.2, lt, 0.8, 3); townies[5].face(HAPPY);
});
// 6 — Mr. Peterson skipped his toast once: kitchen, he refuses the toast
S(c("mr") - 0.06, "kitchen", "day", 40, F(peterson, { d: 6.0, d1: 5.4, yaw: 0.3, dy: 0.1, ly: -1.7 }), (lt) => {
  put(peterson, "kitchen", -2, 0, -6.5, 0.2); peterson.arms[1].rotation.set(-1.45, 0, 0.15); peterson.arms[0].rotation.set(-0.3, 0, -0.2); peterson.face({ eyes: "squint", mouth: "flat", brows: "angry" });
  POST = () => { const h = hand(peterson, 1); toastP.visible = true; toastP.scale.setScalar(0.8); toastP.position.set(h.x, h.y + 0.05, h.z + 0.4); toastP.rotation.set(0, 0.2, 0); };
});
// 7 — Now he lives on top of a street lamp
S(c("now") - 0.06, "town", "day", 44, Push("town", [9, 3.2, 10], [4, 7.6, -4.0], 0.1), (lt) => {
  sit(peterson, "town", 4, 8.02, -3.65, 0.15); peterson.arms[1].rotation.set(-2.6 + Math.sin(lt * 9) * 0.25, 0, 0.3); peterson.face({ eyes: "open", mouth: "wobble", brows: "sad" });
});
// 8 — Old Linda only had coffee
S(c("old") - 0.06, "town", "day", 40, F(linda, { d: 6.6, d1: 5.9, yaw: 0.3, dy: -0.2, ly: -1.4 }), (lt) => {
  put(linda, "town", -2, 0.38, -5.8, -0.3); idle(linda, lt); linda.arms[1].rotation.set(-1.75, 0, -0.25); linda.face({ eyes: "closed", mouth: "smile" });
  POST = () => { const h = hand(linda, 1); mugP.visible = true; mugP.scale.setScalar(0.8); mugP.position.set(h.x, h.y - 0.2, h.z); mugP.rotation.set(0, -0.4, 0); mugP.userData.setT(lt); };
});
// 9 — She floated over the bakery
S(c("she") - 0.06, "town", "day", 46, Push("town", [30, 5, 5], [24, 11.5, -16], 0.08), (lt) => {
  flt(linda, "town", 24, BAKERY.roof + 1.6, -16.5, 0.3, lt, 1, 2); linda.face(HAPPY);
  POST = () => { const h = hand(linda, 1); mugP.visible = true; mugP.scale.setScalar(0.8); mugP.position.set(h.x, h.y - 0.2, h.z); mugP.rotation.set(0, 0, 0); mugP.userData.setT(lt); };
});
// 10 — for three days: same place, night, Linda asleep in the air
S(c("three") - 0.06, "town", "night", 46, Push("town", [20, 6, 6], [24, 12, -16], 0.08), (lt) => {
  flt(linda, "town", 24, BAKERY.roof + 1.8, -16.5, -0.3, lt * 0.5, 1, 2); linda.face(SLEEP); linda.arms[0].rotation.set(-0.3, 0, -0.5); linda.arms[1].rotation.set(-0.3, 0, 0.5);
});
// 11 — My uncle never eats breakfast: arms crossed, cereal bowl ignored
S(c("my") - 0.06, "kitchen", "day", 54, Cm("kitchen", [-7.6, 4.6, 11.2], [-9.6, 3.0, 0.6], [-7.8, 4.4, 10.6], [-9.6, 3.0, 0.6]), (lt) => {
  put(uncle, "kitchen", -7.8, 0, 0.2, 0.35); uncle.arms[0].rotation.set(-0.95, 0, 0.75); uncle.arms[1].rotation.set(-0.95, 0, -0.75); uncle.neck.rotation.y = 0.35; uncle.face(COOL);
  put(mom, "kitchen", -12.6, 0, 1.4, 1.1); mom.arms[1].rotation.set(-1.4, 0, 0); mom.arms[0].rotation.set(-1.4, 0, 0); mom.face({ eyes: "open", mouth: "smile", brows: "up" });
  POST = () => { const a = hand(mom, 0), b = hand(mom, 1); bowlP.visible = true; bowlP.scale.setScalar(0.8); bowlP.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, 0.1, 0)); bowlP.rotation.set(0, 0, 0); };
});
// 12 — So we walk him like a balloon: NICO holds a string, uncle floats above
S(c("so") - 0.06, "town", "day", 66, (u) => { const x = X.town - 12 + u * 2.2; return { pos: V(x + 1, 4.2, -3.2), look: V(x - 0.6, 6.4, 5.6) }; }, (lt, d) => {
  const x = -14 + lt * 1.6; put(nico, "town", x, 0.38, 5.6, Math.PI / 2, 0.8); walk(nico, lt); nico.arms[1].rotation.set(-2.2, 0, 0.1); nico.face(HAPPY);
  put(mom, "town", x - 2.6, 0.38, 6.4, Math.PI / 2); walk(mom, lt + 0.3);
  flt(uncle, "town", x - 1.2, 7.4, 6.2, Math.PI / 2 + 0.4, lt, 1, 1); uncle.face(COOL);
  POST = () => { rope(hand(nico, 1), hand(uncle, 0)); };
});
// 13 — Honestly, he's never been happier: close on uncle in the air
S(c("honestly") - 0.06, "town", "day", 40, F(uncle, { d: 5.4, d1: 4.9, yaw: -0.35, dy: 0.1, ly: -1.0 }), (lt) => {
  flt(uncle, "town", -40, 8.4, 5.2, Math.PI - 0.2, lt, 1, 1); uncle.arms[1].rotation.set(-2.6 + Math.sin(lt * 9) * 0.25, 0, -0.3); uncle.face({ eyes: "happy", mouth: "grin" });
});
// 14 — Even my best friend Kevin forgot his cereal
S(c("even") - 0.06, "kitchen", "day", 56, Cm("kitchen", [-13.2, 4.4, 10.4], [-4, 2.4, 4.2], [-12.8, 4.2, 10.0], [-4, 2.4, 4.2]), (lt) => {
  put(kevin, "kitchen", -2.8 - lt * 2.6, 0, 6.6, -Math.PI / 2 + 0.25, 0.8); run(kevin, lt); kevin.face({ eyes: "happy", mouth: "grin" });
  onTable(bowlP, -1.6, 3.6, 1.0, 0);
});
// 15 — Up, up and away!: Kevin rises above his desk in class
S(c("up") - 0.06, "class", "day", 52, Cm("class", [-1.5, 2.2, -5.5], [-1.5, 6.2, 5.5], [-1.5, 2.2, -6.2], [-1.5, 7.0, 5.5]), (lt) => {
  flt(kevin, "class", -1.5, 4.0 + lt * 1.4, 5.5, Math.PI, lt, 0.8, 0); kevin.face({ eyes: "happy", mouth: "laugh" });
  put(townies[6], "class", -8, 0, 5.0, Math.PI - 0.4, 0.8); townies[6].face(SCARED); townies[6].neck.rotation.x = -0.5;
  put(townies[7], "class", 5, 0, 5.0, Math.PI + 0.4, 0.8); townies[7].face(SCARED); townies[7].neck.rotation.x = -0.5;
});
// 16 — Right out of math class: Kevin drifts toward the window, teacher shocked
S(c("right") - 0.06, "class", "day", 56, Cm("class", [-9, 5.0, 0.5], [6, 5.6, 3.6], [-8.2, 5.0, 0.6], [7, 5.8, 3.8]), (lt) => {
  flt(kevin, "class", 4 + lt * 1.8, 6.2, 5.8, -Math.PI / 2, lt, 0.8, 1); kevin.face({ eyes: "happy", mouth: "grin" });
  put(teacher, "class", 2.5, 0, -2.2, -1.2); teacher.arms[1].rotation.set(-1.6, 0, 0); teacher.face(SCARED);
});
// 17 — And the biggest rule of all is this: NICO, serious
S(c("biggest") - 0.06, "town", "day", 38, F(nico, { d: 6.6, d1: 5.6, yaw: -0.2, dy: 0, ly: -1.2 }), (lt) => {
  put(nico, "town", -36, 0.38, -5.8, -0.2, 0.8); idle(nico, lt); nico.face({ eyes: "open", mouth: "flat", brows: "angry" });
});
// 18 — Never wake up late: the alarm clock (insert)
S(c("never", 3) - 0.06, "bed", "morning", 38, (u) => { const a = REF.alarm.getWorldPosition(new THREE.Vector3()).add(V(0, 1.0, 0)); return { pos: a.clone().add(V(0.6, 0.4, 4.4 - u * 0.6)), look: a }; }, (lt) => {
  REF.alarm.userData.setTime(8, 50); REF.alarm.userData.ring(lt, 1);
});
// ======================= P2 =======================
// 19 — Until one morning: NICO asleep in bed
S(c("until") - 0.06, "bed", "morning", 48, Push("bed", [3, 9, 7], [8.5, 2.6, -3], 0.08), (lt) => { nicoInBed(lt); });
// 20 — my alarm didn't ring: the clock, silent, 8:50
S(c("alarm") - 0.06, "bed", "morning", 44, (u) => { const a = REF.alarm.getWorldPosition(new THREE.Vector3()).add(V(0, 0.8, 0)); return { pos: a.clone().add(V(0.5, 0.7, 5.8 - u * 0.6)), look: a.clone().add(V(0, 0.2, 0)) }; }, (lt) => { nicoInBed(lt); });
// 21 — No time for breakfast: NICO sprints down the sidewalk toward camera
S(c("no") - 0.06, "town", "morning", 50, Cm("town", [-12, 3.2, -1.6], [-21, 2.2, -5.8], [-12.6, 3.1, -1.8], [-20, 2.2, -5.8]), (lt) => {
  put(nico, "town", -27 + lt * 5.5, 0.38, -5.8, Math.PI / 2 - 0.25, 0.8); run(nico, lt); nico.face(SCARED);
});
// 22 — Then my feet left the ground: low close on the shoes
S(c("then") - 0.06, "town", "morning", 44, Cm("town", [4.5, 0.9, 10.5], [2, 1.2, 5.6], [4.4, 1.2, 10.2], [2, 1.6, 5.6]), (lt) => {
  put(nico, "town", 2, 0.38 + lt * 0.7, 5.6, 0.3, 0.8); floatPose(nico, lt); nico.face(SCARED);
});
// 23 — Whoosh!: NICO shoots up, low angle
S(c("whoosh") - 0.06, "town", "morning", 56, (u) => ({ pos: V(X.town + 1.5, 1.2, 12.4), look: V(X.town + 2, 4 + u * 6, 5.6) }), (lt) => {
  flt(nico, "town", 2, 2 + lt * lt * 4, 5.6, 0.4, lt, 0.8, 0); nico.face(SCARED); nico.arms[0].rotation.set(-2.9, 0, 0.3); nico.arms[1].rotation.set(-2.9, 0, -0.3);
});
// 24 — I floated over the houses
S(c("i") - 0.06, "town", "morning", 50, (u) => { const x = X.town - 8 + u * 3; return { pos: V(x - 7, 21, -2.5), look: V(x + 1.5, 16, -15) }; }, (lt) => {
  flt(nico, "town", -6 + lt * 3, 17, -15, Math.PI / 2, lt, 0.8, 1); nico.face(SCARED);
});
// 25 — over the trees
S(c("trees") - 0.06, "town", "morning", 48, Push("town", [8, 15, 2], [-2, 13.2, -9.5], 0.1), (lt) => {
  flt(nico, "town", -2 + lt * 2, 13.5, -9.5, Math.PI / 2, lt, 0.8, 2); nico.face(SCARED);
});
// 26 — higher and higher: top-down, the town far below
S(c("higher") - 0.06, "town", "morning", 50, (u) => ({ pos: V(X.town + 1, 46 + u * 4, 3), look: V(X.town, 0, -1) }), (lt) => {
  flt(nico, "town", 0, 36 + lt * 2, 0, 0.6, lt, 0.8, 3); nico.face(SCARED); nico.arms[0].rotation.set(-2.6 + Math.sin(lt * 14) * 0.4, 0, -0.4); nico.arms[1].rotation.set(-2.6 - Math.sin(lt * 14) * 0.4, 0, 0.4);
});
// 27 — Up, up and away!: NICO's face in the sky
S(c("up", 4) - 0.06, "town", "morning", 40, F(nico, { d: 6.4, d1: 5.6, yaw: 0.3, dy: 0.2, ly: -1.2 }), (lt) => {
  flt(nico, "town", 0, 30, 2, 0.2, lt, 0.8, 0); nico.face({ eyes: "sad", mouth: "wobble", tears: 1 });
});
// 28 — Then I heard someone shout below me: NICO looks down
S(c("then", 2) - 0.06, "town", "morning", 46, F(nico, { d: 6.2, yaw: -0.5, dy: 2.2, ly: -1.8 }), (lt) => {
  flt(nico, "town", 22, 24, -12, 0.2, lt, 0.8, 1); nico.neck.rotation.x = 0.5; nico.face(SCARED);
});
// 29 — It was the baker standing on his roof
S(c("it") - 0.06, "town", "morning", 50, Push("town", [28, 2.2, 3], [24, 11.5, -17], 0.08), (lt) => {
  put(baker, "town", 24, BAKERY.roof, -16.5, 0.25); baker.arms[1].rotation.set(-2.8 + Math.sin(lt * 10) * 0.3, 0, 0.3); talk(baker, lt, { eyes: "open", mouth: "open", brows: "up" });
  POST = () => { const h = hand(baker, 0); stackP.visible = true; stackP.scale.setScalar(0.7); stackP.position.set(h.x, h.y - 0.1, h.z + 0.3); stackP.rotation.set(0, 0, 0); };
  baker.arms[0].rotation.set(-1.3, 0, 0.2);
});
// 30 — He threw the biggest pancake in town: the throw
S(c("threw") - 0.06, "town", "morning", 48, F(baker, { d: 6.4, d1: 5.8, yaw: 0.7, dy: -0.6, ly: -1.2 }), (lt) => {
  put(baker, "town", 24, BAKERY.roof, -16.5, 0.25); const k = clamp(lt / 0.5, 0, 1); baker.arms[1].rotation.set(-0.6 - k * 2.4, 0, 0.6 - k * 0.5); baker.face({ eyes: "squint", mouth: "grin", brows: "angry" });
  POST = () => { const h = hand(baker, 1); const p = panc(); if (lt < 0.5) { p.position.set(h.x, h.y, h.z + 0.4); p.rotation.set(0.2, lt * 6, 0); } else { const q = lt - 0.5; p.position.set(h.x + q * 2, h.y + q * 9, h.z + q * 3); p.rotation.set(0.2, lt * 14, 0); } };
});
// 31 — like a frisbee: the pancake spins through the sky toward NICO
S(c("frisbee") - 0.06, "town", "morning", 50, (u) => ({ pos: V(X.town + 14, 15 + u * 4, 6), look: V(X.town + 22 - u * 1, 19 + u * 3, -12) }), (lt) => {
  const p = panc(); p.position.set(X.town + 24 - lt * 1.2, 15 + lt * 6, -14 + lt * 1.5); p.rotation.set(0.25, lt * 16, 0); p.scale.setScalar(1.2);
  flt(nico, "town", 22, 24, -12, 0.6, lt, 0.8, 1); nico.arms[0].rotation.set(-2.4, 0, 0.2); nico.arms[1].rotation.set(-2.4, 0, -0.2); nico.face(SCARED); nico.neck.rotation.x = 0.4;
  sparkle(p.position, lt, 2.2, 8, 0.4);
});
// 32 — I caught it and took one bite
const BITE = () => c("bite") - 0.1;
S(c("caught") - 0.06, "town", "morning", 40, F(nico, { d: 6.8, d1: 6.0, yaw: 0.2, dy: 0.7, ly: -1.5 }), (lt) => {
  flt(nico, "town", 22, 22, -12, 0.2, lt, 0.8, 1); nico.arms[0].rotation.set(-1.0, 0, 0.3); nico.arms[1].rotation.set(-1.0, 0, -0.3);
  const bitten = c("caught") - 0.06 + lt >= BITE(); nico.face(bitten ? { eyes: "happy", mouth: "grin" } : { eyes: "sparkle", mouth: "o" });
  POST = () => { const a = hand(nico, 0), b = hand(nico, 1); const p = bitten ? bitP : panc(); p.visible = true; p.scale.setScalar(0.6); p.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, -0.1, 0.35)); p.rotation.set(1.0, 0, -Math.PI / 2); sparkle(p.position.clone().add(V(0, 0.8, 0)), lt, 1.6, 8, 0.32); };
});
// 33 — Boing!: NICO bounces onto the bakery roof
S(c("boing") - 0.06, "town", "morning", 46, Push("town", [33, 13, -4], [24, 11, -17], 0.08), (lt) => {
  const b = Math.abs(Math.sin(Math.min(lt, 0.9) * Math.PI * 2.2)) * 2.2 * Math.max(0, 1 - lt / 0.9); put(nico, "town", 25.5, BAKERY.roof + b, -16.2, -0.4, 0.8); floatPose(nico, lt); nico.face({ eyes: "happy", mouth: "laugh" });
  put(baker, "town", 22.4, BAKERY.roof, -16.8, 0.4); baker.face(SCARED);
});
// 34 — I landed right next to him
S(c("landed") - 0.06, "town", "morning", 44, Push("town", [27, 13.5, -3], [23.8, 12.2, -16.5], 0.1), (lt) => {
  put(nico, "town", 25.2, BAKERY.roof, -16.2, -0.3, 0.8); idle(nico, lt); nico.face(HAPPY);
  put(baker, "town", 22.6, BAKERY.roof, -16.6, 0.4); idle(baker, lt); baker.face(HAPPY);
  POST = () => { const h = hand(nico, 1); bitP.visible = true; bitP.scale.setScalar(0.6); bitP.position.set(h.x, h.y + 0.1, h.z + 0.4); bitP.rotation.set(1.2, 0, -Math.PI / 2); };
});
// 35 — He smiled and said: the baker, low angle
S(c("smiled") - 0.06, "town", "morning", 42, F(baker, { d: 6.0, d1: 5.3, yaw: 0.25, dy: -1.2, ly: -0.8 }), (lt) => {
  put(baker, "town", 22.6, BAKERY.roof, -16.6, 0.3); idle(baker, lt); talk(baker, lt, { eyes: "happy", mouth: "smile" });
});
// 36 — nobody floats away on my watch: the baker wags his finger, NICO eats
S(c("nobody") - 0.06, "town", "morning", 44, Push("town", [21, 13.2, -6], [24, 12.6, -16.4], 0.1), (lt) => {
  put(baker, "town", 22.6, BAKERY.roof, -16.6, 0.5); baker.arms[1].rotation.set(-2.3, 0, 0.15 + Math.sin(lt * 12) * 0.12); talk(baker, lt, { eyes: "open", mouth: "smile", brows: "up" });
  put(nico, "town", 25.2, BAKERY.roof, -16.2, -0.6, 0.8); idle(nico, lt); nico.arms[1].rotation.set(-1.7, 0, -0.1); nico.face({ eyes: "happy", mouth: "grin" });
  POST = () => { const h = hand(nico, 1); bitP.visible = true; bitP.scale.setScalar(0.55); bitP.position.set(h.x, h.y + 0.5, h.z + 0.3); bitP.rotation.set(1.3, 0, -Math.PI / 2); };
});
// ======================= P3 =======================
// 37 — Now every morning the baker throws pancakes all over town: aerial, pancakes flying
S(c("now", 2) - 0.06, "town", "morning", 54, Push("town", [6, 24, 22], [14, 6, -6], 0.1), (lt) => {
  put(baker, "town", 24, BAKERY.roof, -16.5, 0.6); baker.arms[1].rotation.set(-2.6 + Math.sin(lt * 8) * 0.6, 0, 0.3); baker.face(HAPPY);
  const T = [[[24, 12, -16], [8, 4, 5.6]], [[24, 12, -16], [16, 4, 6]], [[24, 12, -16], [2, 4, -5.6]], [[24, 12, -16], [-6, 4, 5.8]]];
  T.forEach(([a, b], i) => { const k = ((lt * 0.7 + i * 0.25) % 1); const p = panc(); const pa = V(X.town + a[0], a[1], a[2]), pb = V(X.town + b[0], b[1], b[2]); p.position.lerpVectors(pa, pb, k); p.position.y += Math.sin(Math.PI * k) * 6; p.rotation.set(0.2, lt * 12 + i, 0); });
  [[8, 5.6], [16, 6], [2, -5.6], [-6, 5.8]].forEach(([x, z], i) => { const ch = townies[i]; put(ch, "town", x, 0.38, z, z > 0 ? Math.PI * 0.85 : 0.2); cheer(ch, lt, i); ch.face(HAPPY); });
});
// 38 — Ding! Breakfast is served: neighbours eat on the sidewalk
S(c("ding") - 0.06, "town", "morning", 58, Push("town", [-9, 4.6, -3.4], [-9, 3.8, 6], 0.08), (lt) => {
  const who = [[peterson, -12, 6.2, 0.5], [linda, -9, 6.6, 0.0], [townies[2], -6, 6.2, -0.5]];
  who.forEach(([ch, x, z, ry], i) => { put(ch, "town", x, 0.38, z, Math.PI + ry); cheer(ch, lt, i); ch.face({ eyes: "happy", mouth: "laugh" }); });
  POST = () => { who.forEach(([ch], i) => { const a = hand(ch, 0), b = hand(ch, 1); const p = panc(); p.scale.setScalar(0.6); p.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, 0.5, 0)); p.rotation.set(0, i, 0); sparkle(p.position.clone().add(V(0, 0.6, 0)), lt + i, 1.2, 5, 0.25); }); };
});
// 39 — And my uncle? He still skips breakfast: he waves a pancake away
S(c("and", 7) - 0.06, "town", "morning", 42, F(uncle, { d: 6.0, d1: 5.4, yaw: 0.4, dy: 0, ly: -1.1 }), (lt) => {
  flt(uncle, "town", -14, 9, 4, Math.PI + 0.3, lt, 1, 1); uncle.face(COOL); uncle.arms[1].rotation.set(-0.3, 0, -1.7 + Math.sin(lt * 10) * 0.3);
  const p = panc(); p.position.set(X.town - 14 - 3.6 - lt * 0.8, 11.8 + lt * 1.4, 3.4); p.rotation.set(0.3, lt * 12, 0); p.scale.setScalar(0.8);
});
// 40 — He says the view is better up there: over the shoulder, the town below
S(c("says") - 0.06, "town", "morning", 52, (u) => ({ pos: V(X.town - 11.5, 18.5, 13 - u * 0.8), look: V(X.town + 6, 0, -12) }), (lt) => {
  flt(uncle, "town", -8, 10.5, 6.5, Math.PI - 0.6, lt, 1, 2); uncle.arms[0].rotation.set(-2.9, 0, 0.6); uncle.arms[1].rotation.set(-2.9, 0, -0.6); uncle.face(COOL);
});
// 41 — Up, up and away!: everybody who skipped breakfast floats above the town
S(c("up", 7) - 0.06, "town", "morning", 76, Push("town", [-31.4, 2.2, 2.6], [-32, 10.5, -5], 0.06), (lt) => {
  flt(uncle, "town", -32, 12, -4, 0.1, lt, 1, 0); uncle.face(COOL); uncle.arms[1].rotation.set(-2.8 + Math.sin(lt * 9) * 0.3, 0, 0.3);
  flt(kevin, "town", -37.5, 10, -6, 0.4, lt, 0.8, 1); kevin.face({ eyes: "happy", mouth: "laugh" });
  flt(peterson, "town", -26.5, 10.5, -6, -0.4, lt, 1, 2); peterson.face(HAPPY);
  flt(linda, "town", -30, 15.5, -9, -0.2, lt, 1, 3); linda.face(HAPPY);
  put(nico, "town", -32, 0.38, -3.6, 0, 0.8); nico.arms[1].rotation.set(-2.7 + Math.sin(lt * 10) * 0.3, 0, 0.3); nico.face(HAPPY);
});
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
  POST = null; for (const m of SPARK) m.visible = false; sparkIdx = 0; for (const p of PANC) p.visible = false; pancIdx = 0; bitP.visible = false; for (const o of [stackP, toastP, mugP, bowlP]) o.visible = false; for (const m of STR) m.visible = false; strIdx = 0; REF.alarm.userData.ring(0, 0); for (const h of HALO) h.visible = false; haloIdx = 0; noteP.visible = false; noteP.scale.setScalar(1);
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
(async () => { await buildSets(scene); indexNight(); { const nb = new THREE.Box3().setFromObject(REF.night); REF.alarm.position.set((nb.min.x + nb.max.x) / 2 - X.bed, nb.max.y, (nb.min.z + nb.max.z) / 2); REF.alarm.rotation.y = -0.35; } await document.fonts.ready; ready = true; renderAt(window.__hfThreeTime || 0); window.__sceneReady && window.__sceneReady(); })();
