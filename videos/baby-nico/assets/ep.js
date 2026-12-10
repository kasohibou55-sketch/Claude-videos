// BUS NICO — "In this town, everyone got on the mystery bus… except me" (kit-nico style)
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
import * as QT from "./props/quiet.js";
import * as LI from "./props/liar.js";
import * as BU from "./props/bus.js";
import * as BA from "./props/baby.js";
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
{ const _r = gtao.render.bind(gtao); gtao.render = (...a) => { const hid = []; scene.traverse((o) => { if (o.userData.glow && o.visible) { o.visible = false; hid.push(o); } }); _r(...a); hid.forEach((o) => (o.visible = true)); }; }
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
const stopP = BO.busStop();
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
// ======================= QUIET NICO: cast, props, helpers =======================
const officer = C.officer(), bro = C.brother(), potMan = C.potMan(), cashier = C.cashier();
for (const x of [officer, bro, potMan, cashier]) { CH.push(x); scene.add(x.root); }
const MON = QT.monster(); scene.add(MON); const BABY = QT.monster({ baby: true }); scene.add(BABY);
const trayP = QT.metalTray(5); scene.add(trayP);
const ROLLS = Array.from({ length: 5 }, () => { const r = QT.roll(); scene.add(r); return r; });
const potP = QT.metalPot(); scene.add(potP); const bagP = QT.shopBag(); scene.add(bagP);
const doorP = QT.slamDoor("#2f5e8a"); scene.add(doorP);
const weed = QT.tumbleweed(); scene.add(weed);
const bike = QT.pillowBike(); scene.add(bike);
const PLATES = ["#ff5fa2", "#4cc9f0", "#ffd23f", "#7bd389"].map((col) => { const o = QT.rubberPlate(col); scene.add(o); return o; });
const FORKS = ["#4cc9f0", "#ff7a1a", "#9b5de5", "#ff5fa2"].map((col) => { const o = QT.rubberFork(col); scene.add(o); return o; });
const CUPS = ["#ffd23f", "#7bd389"].map((col) => { const o = QT.rubberCup(col); scene.add(o); return o; });
const NOTES = Array.from({ length: 8 }, (_, i) => { const n = QT.note(["#fff4b0", "#ffd1e8", "#cfe9ff"][i % 3]); scene.add(n); return n; }); let noteIdx = 0;
const bottle = QT.babyBottle(); scene.add(bottle);
const blanketP = QT.blanket(26, 20);
const SLIP = ["#ff9fc8", "#9fd8ff", "#fff1a8", "#ffffff", "#c9b6ff", "#ffc59f", "#ff9fc8", "#9fd8ff"].map((col) => [QT.slipper(col), QT.slipper(col)]);
let slipIdx = 0;
function slip(ch) { const pr = SLIP[slipIdx++ % SLIP.length]; pr.forEach((sl, k) => { ch.legs[k].add(sl); sl.position.set(0, -1.79, 0.04); sl.visible = true; }); }
const SHUSH = { eyes: "wide", mouth: "o", brows: "up" }, FROZEN = { eyes: "wide", mouth: "flat", brows: "up" }, SING = { eyes: "closed", mouth: "o" };
function quietOff() {
  for (const o of [MON, BABY, trayP, potP, bagP, doorP, weed, bike, bottle, ...ROLLS, ...PLATES, ...FORKS, ...CUPS, ...NOTES]) o.visible = false; noteIdx = 0;
  for (const pr of SLIP) for (const sl of pr) sl.visible = false; slipIdx = 0; blanketP.visible = false;
  for (const m of [MON, BABY]) { m.scale.setScalar(1); m.rotation.set(0, 0, 0); m.userData.setEye(m.userData.baby ? 0 : 1); m.userData.setMouth(0); m.userData.parts.arms.forEach((a, i) => { a.quaternion.identity(); a.rotation.set(0, 0, i ? 0.35 : -0.35); }); }
  trayP.rotation.set(0, 0, 0); trayP.scale.setScalar(1); trayP.userData.rolls.forEach((r) => (r.visible = true)); bagP.userData.setRip(0); bagP.rotation.set(0, 0, 0); potP.rotation.set(0, 0, 0); potP.scale.setScalar(1); doorP.userData.setOpen(0);
  for (const p of PLATES) { p.scale.setScalar(1); p.rotation.set(0, 0, 0); }
  if (REF.panels) for (const p of REF.panels) p.userData.setOn(true);
  if (REF.shelves) for (const sh of REF.shelves) { sh.position.y = 0; sh.rotation.z = 0; }
  if (REF.podium) REF.podium.visible = false; if (REF.ban) REF.ban.visible = false; stopP.visible = false;
}
function mon(m, set, x, y, z, ry, s, lt, o = {}) { m.visible = true; m.position.set(X[set] + x, y, z); m.rotation.set(o.rx || 0, ry, o.rz || 0); m.scale.setScalar(s); m.userData.setT(lt, o.k ?? 1); if (o.eye != null) m.userData.setEye(o.eye); if (o.mouth != null) m.userData.setMouth(o.mouth); return m; }
function stomp(m, lt, k = 1) { const s = m.scale.x; m.position.y += Math.abs(Math.sin(lt * 3.2)) * 0.25 * s * k; m.rotation.z = Math.sin(lt * 3.2) * 0.05 * k; }
// aim a monster arm (side 0/1) at a world point
function monArm(m, side, target) { m.updateMatrixWorld(true); const pv = m.userData.parts.arms[side]; const p = pv.getWorldPosition(new THREE.Vector3()); const q = new THREE.Quaternion(); m.getWorldQuaternion(q); const dir = target.clone().sub(p).applyQuaternion(q.invert()).normalize(); pv.quaternion.setFromUnitVectors(V(0, -1, 0), dir); }
function monShush(m, side = 0) { m.updateMatrixWorld(true); const t = m.userData.parts.mouth.localToWorld(V(0, 0.3, 2.2)); monArm(m, side, t); }
// aim a character arm at a world point
function armTo(ch, side, target) { ch.root.updateMatrixWorld(true); const pv = ch.arms[side]; const p = pv.getWorldPosition(new THREE.Vector3()); const q = new THREE.Quaternion(); pv.parent.getWorldQuaternion(q); const dir = target.clone().sub(p).applyQuaternion(q.invert()).normalize(); pv.quaternion.setFromUnitVectors(V(0, -1, 0), dir); }
function shush(ch, side = 1) { ch.root.updateMatrixWorld(true); armTo(ch, side, ch.head.localToWorld(V(0.1, 0.25, 1.9))); }
function bothMouth(ch) { ch.root.updateMatrixWorld(true); armTo(ch, 0, ch.head.localToWorld(V(-0.2, 0.45, 1.7))); armTo(ch, 1, ch.head.localToWorld(V(0.2, 0.45, 1.7))); }
function signHands(ch, lt, i = 0) { const a = Math.sin(lt * 9 + i), b = Math.cos(lt * 7 + i); ch.arms[0].rotation.set(-1.5 + a * 0.35, 0, 0.45 + b * 0.2); ch.arms[1].rotation.set(-1.7 - b * 0.35, 0, -0.45 - a * 0.2); }
function shrug(ch, lt) { const k = 0.5 + 0.5 * Math.sin(lt * 4); ch.arms[0].rotation.set(-0.6, 0, -0.9 - k * 0.2); ch.arms[1].rotation.set(-0.6, 0, 0.9 + k * 0.2); ch.hips.position.y = 2 + k * 0.05; }
function freeze(ch, i = 0) { ch.arms[0].rotation.set(-0.4 - (i % 2) * 0.5, 0, -0.6); ch.arms[1].rotation.set(-0.9 + (i % 2) * 0.4, 0, 0.5); ch.legs[0].rotation.x = 0.35; ch.legs[1].rotation.x = -0.3; ch.face(FROZEN); }
function tiptoe(ch, lt) { walk(ch, lt, 0.5); ch.hips.position.y = 2.12; ch.arms[0].rotation.set(-0.5, 0, -0.5); ch.arms[1].rotation.set(-0.5, 0, 0.5); }
function ride(ch, lt) { ch.legs[0].rotation.x = -1.05 + Math.sin(lt * 6) * 0.35; ch.legs[1].rotation.x = -1.05 - Math.sin(lt * 6) * 0.35; }
function trayIn(ch) { ch.arms[0].rotation.set(-1.15, 0, 0.18); ch.arms[1].rotation.set(-1.15, 0, -0.18); POST = () => { const a = hand(ch, 0), b = hand(ch, 1); trayP.visible = true; trayP.scale.setScalar(ch.scale); trayP.position.copy(a).add(b).multiplyScalar(0.5); trayP.position.y += 0.05; trayP.rotation.set(0, ch.root.rotation.y, 0); }; }
function noteAt(p, lt, i = 0) { const n = NOTES[noteIdx++ % NOTES.length]; n.visible = true; const k = (lt * 0.6 + i * 0.37) % 1; n.position.set(p.x + Math.sin(k * 6 + i) * 0.8, p.y - 0.6 + k * 2.2, p.z); n.scale.setScalar(0.9 * Math.sin(Math.PI * k) + 0.05); return n; }
function rollsAt(set, pts, y) { pts.forEach(([x, z, r], i) => { const o = ROLLS[i]; o.visible = true; o.position.set(X[set] + x, y, z); o.rotation.set(0, r, 0); }); }
const MKT = (x, y, z) => V(X.market + x, y, z), HL = (x, y, z) => V(X.hills + x, y, z);
const LINDA_HOUSE = { x: -8, z: -18 }; // house N5: door centre x -10.6, front face z -13.3, porch top y 1.1
const BAK = { x: 24.5, z: -6 };
// baby monster asleep on its back on the blanket (head toward -z), lift = 2.7 * s
function babySleep(lt, s = 1.6, z = -0.5) { blanketP.visible = true; mon(BABY, "hills", 0, 2.95 * s, z, 0, s, lt, { rx: -Math.PI / 2, eye: 0, k: 0.6 }); BABY.position.y += Math.sin(lt * 1.6) * 0.05 * s; }

// ======================= LIAR NICO: cast, props, helpers =======================
const wife = townies[5]; // Mrs. Peterson (pink top, bun)
const NOSES = new Map();
// glowing nose on a character: k 0 (plain) .. 1 (red bulb) .. 3 (blinding)
function nose(ch, k, col = "#ff3b2f", dy = 0) {
  let n = NOSES.get(ch); if (!n) { n = LI.noseBulb(ch.o.skin || "#eab48b", col); n.position.set(0, 0.56, 0.64); n.scale.setScalar(0.75); ch.head.add(n); NOSES.set(ch, n); }
  n.visible = true; n.position.y = 0.56 + dy; n.userData.col(col); n.userData.setGlow(k); return n;
}
const NOSEL = new THREE.PointLight("#ff4a3a", 0, 30, 1.6); scene.add(NOSEL);
// the nose also lights what is around it (power ~ 20 face, 400 whole street)
function noseLight(ch, power, col = "#ff4a3a", fwdK = 0.9) { ch.root.updateMatrixWorld(true); const p = ch.head.localToWorld(V(0, 0.56, 0.64 + fwdK)); NOSEL.position.copy(p); NOSEL.color.set(col); NOSEL.intensity = power; NOSEL.distance = power > 150 ? 60 : 30; }
const DING = (lt, t0 = 0, rise = 0.12) => clamp((lt - t0) / rise, 0, 1); // 0 -> 1 quickly on the "Ding!"
const pulse = (lt, f = 6) => 0.85 + 0.15 * Math.sin(lt * f);
const soupP = LI.soupBowl(); scene.add(soupP);
const SOUPS = Array.from({ length: 3 }, () => { const b = LI.soupBowl(); scene.add(b); return b; });
const cakeP = LI.greenCake(); scene.add(cakeP); const cakeB = LI.greenCake({ bite: true }); scene.add(cakeB);
const SLICES = Array.from({ length: 7 }, () => { const s = LI.cakeSlice(); scene.add(s); return s; }); let sliceIdx = 0;
const planeP = LI.plane(); scene.add(planeP);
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
const GR = { x: 6.2, z: -3.6 }; // where Grandma stands (behind the table, beside the north chair)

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
  for (const o of [busP, phoneP, pizzaP, padP, closedP, winW, gameScr, ...SUITS]) { o.visible = false; o.scale.setScalar(1); o.rotation.set(0, 0, 0); } suitIdx = 0; ALERTL.intensity = 0; winW.userData.glass.visible = true;
  busP.userData.setLights(0); busP.userData.setDoor(0); phoneP.userData.setScreen("off");
}
// bus on the road of a set (x = centre, faces +x when ry = 0, door on the +z side at x + 5.7)
function dimLiving(k, kk = 1) { for (const L2 of SETS.living.userData.lamps) L2.l.intensity *= k; key.intensity *= kk; hemi.intensity *= kk; }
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

// ======================= BABY NICO: cast, props, helpers =======================
const baby = C.baby(); CH.push(baby); scene.add(baby.root);
const strollerP = BA.stroller(); scene.add(strollerP);
const APPLES = [0, 1, 2].map(() => { const a = BA.apple(); scene.add(a); return a; });
const teethP = BA.falseTeeth(); scene.add(teethP);
const notesP = BA.notes(); scene.add(notesP);
const micP = BA.mic(); scene.add(micP);
const JETS = [-1, 1].map((s) => { const j = BA.tearJet(s); scene.add(j); return j; });
const puffP = BA.puff(); scene.add(puffP);
const shoesP = BA.shoePair(); scene.add(shoesP);
const showSign = BU.standSign(["THE DOG", "SHOW"], "#7b3fe4"); scene.add(showSign);
const stageP = L.rb(4.2, 1.4, 3.2, L.M("#7b3fe4", { roughness: 0.5 }), 0.15); scene.add(stageP);
const bowTie = (() => { const g = new THREE.Group(); const m = L.M("#d62d20", { roughness: 0.4 }); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 4), m); c.rotation.z = s * Math.PI / 2; c.position.x = s * 0.27; g.add(c); } const k = L.sp(0.14, m); g.add(k); return g; })(); dog.add(bowTie); bowTie.position.set(0, 2.45, 1.75); bowTie.visible = false;
// the dog show on TV
const dogTV = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 288; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5625), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.visible = false; scene.add(m);
  m.userData.draw = (tt) => { const x = c.getContext("2d"); const gr = x.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#5b2bb5"); gr.addColorStop(1, "#2a1460"); x.fillStyle = gr; x.fillRect(0, 0, 512, 288);
    x.fillStyle = "rgba(255,240,160,0.18)"; x.beginPath(); x.moveTo(200, 0); x.lineTo(312, 0); x.lineTo(380, 288); x.lineTo(132, 288); x.fill();
    for (let i = 0; i < 9; i++) { const a = tt * 2 + i; x.fillStyle = "#ffd23f"; x.beginPath(); x.arc(40 + i * 55, 30 + Math.sin(a) * 8, 5, 0, 7); x.fill(); }
    x.fillStyle = "#ffd23f"; x.font = "900 40px Montserrat, Arial"; x.textAlign = "center"; x.fillText("THE DOG SHOW", 256, 62);
    const by = 170 + Math.sin(tt * 5) * 6; x.fillStyle = "#7a4a22"; x.beginPath(); x.ellipse(206, by - 10, 22, 40, -0.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(306, by - 10, 22, 40, 0.4, 0, 7); x.fill();
    x.fillStyle = "#c98a4b"; x.beginPath(); x.arc(256, by, 58, 0, 7); x.fill(); x.fillStyle = "#f6efe4"; x.beginPath(); x.ellipse(256, by + 24, 34, 24, 0, 0, 7); x.fill();
    x.fillStyle = "#111"; x.beginPath(); x.arc(234, by - 14, 8, 0, 7); x.arc(278, by - 14, 8, 0, 7); x.fill(); x.beginPath(); x.ellipse(256, by + 12, 12, 8, 0, 0, 7); x.fill();
    x.fillStyle = "#ff7a8a"; x.beginPath(); x.ellipse(256, by + 38, 9, 12, 0, 0, 7); x.fill();
    x.fillStyle = "#d62d20"; x.beginPath(); x.moveTo(256, by + 66); x.lineTo(222, by + 52); x.lineTo(222, by + 80); x.fill(); x.beginPath(); x.moveTo(256, by + 66); x.lineTo(290, by + 52); x.lineTo(290, by + 80); x.fill();
    x.fillStyle = "#fff"; x.font = "900 22px Montserrat, Arial"; x.fillText("STARRING: THE DOG", 256, 272); t.needsUpdate = true; };
  return m; })();
const BX = 0, BS = 2.2; // the stroller in the middle of the street, facing -x; scale of the baby
const CX = -17; // where the contestants stand (facing +x, toward the baby)
const BNEUT = { eyes: "open", mouth: "flat" };
for (const o of [teethP, notesP, micP, puffP, shoesP, showSign, stageP, dogTV, ...APPLES, ...JETS]) o.visible = false;
function babyOff() {
  for (const o of [strollerP, teethP, notesP, micP, puffP, shoesP, showSign, stageP, dogTV, ...APPLES, ...JETS]) { o.visible = false; o.scale.setScalar(1); o.rotation.set(0, 0, 0); }
  bowTie.visible = false; baby.paci.visible = true; dog.userData.head.rotation.set(0, 0, 0); dog.userData.tail.rotation.set(0, 0, 0); streetWater.scale.set(1, 1, 1); streetWater.position.y = STREET_Y; teethP.userData.setOpen(0);
}
// stroller + seated baby (y = height of the wheels above the street, e.g. flying)
function babyAt(lt, o = {}) {
  const y = (o.y ?? 0) + STREET_Y; strollerP.visible = true; strollerP.position.set(X.town + BX, y, 0); strollerP.rotation.set(o.tilt ?? 0, -Math.PI / 2, 0); strollerP.scale.setScalar(BS); strollerP.userData.spin(lt);
  put(baby, "town", BX - 0.3 * BS, y + (strollerP.userData.SEAT - 2) * BS, 0, -Math.PI / 2, BS); baby.legs[0].rotation.x = baby.legs[1].rotation.x = -Math.PI / 2;
  baby.arms[0].rotation.set(-0.45, 0, -0.15); baby.arms[1].rotation.set(-0.45, 0, 0.15); baby.face(o.face ?? BNEUT); baby.paci.visible = o.paci ?? true;
  return baby;
}
// fountain tears from the baby's eyes
function tears(k, lt) { baby.root.updateMatrixWorld(true); JETS.forEach((j, i) => { const s = i ? 1 : -1; j.visible = k > 0.01; j.position.copy(baby.head.localToWorld(V(s * 0.28, 0.62, 0.66))); j.rotation.set(0, baby.root.rotation.y, 0); j.userData.set(k * BS * (1 + 0.04 * Math.sin(lt * 20 + i)), lt); }); }
// townspeople on both sidewalks, looking at the baby
function crowd(lt, o = {}) {
  townies.forEach((p, i) => { const side = i % 2 ? 1 : -1, x = -11 - Math.floor(i / 2) * 3.6; put(p, "town", x, (o.wet ? STREET_Y : 0.38), side * 7.0, Math.PI / 2 - side * 0.5, i % 3 === 1 ? 0.8 : 1);
    if (o.run) { p.root.rotation.y = -Math.PI / 2 + side * 0.3; run(p, lt + i); p.face(PANIC); } else if (o.cheer) { cheer(p, lt, i); p.face(HAPPY); } else { idle(p, lt + i); p.neck.rotation.x = -0.35; p.face(o.face ?? { eyes: "open", mouth: "o" }); } });
}
function water(level, wide = 4.4, lt = 0) { streetWater.visible = true; streetWater.scale.set(1, 1, wide); streetWater.position.y = STREET_Y + level; streetWater.userData.setT(lt); }
function dogAt(set, x, y, z, ry, s = 0.75) { dog.visible = true; dog.position.set(X[set] + x, y, z); dog.rotation.set(0, ry, 0); dog.scale.setScalar(s); return dog; }
function micIn(ch, side = 1, up = 0) { ch.arms[side].rotation.set(-1.75 - up, 0, side ? 0.35 : -0.35); POST2.push(() => { const h = hand(ch, side); micP.visible = true; micP.scale.setScalar(ch.scale * 1.1); micP.position.copy(h).add(V(0, -0.35 * ch.scale, 0)); micP.rotation.set(0, ch.root.rotation.y, 0); micP.rotateX(0.35); }); }

// ======================= P1 =======================
// 1 — In this town: aerial, the flying stroller comes down over the street
S(0, "town", "day", 54, Cm("town", [-44, 21, 7], [0, 17, 0], [-38, 19, 6], [0, 13, 0]), (lt) => {
  babyAt(lt, { y: 14 - lt * 4, face: { eyes: "happy", mouth: "smile" } }); crowd(lt);
});
// 2 — a giant baby: low angle on the baby in the sky
S(c("giant") - 0.06, "town", "day", 46, (u) => { const hc = headC(baby); return { pos: V(X.town - 24, 9 + u, 6), look: hc.clone().add(V(0, -2.5, 0)) }; }, (lt) => {
  babyAt(lt, { y: 7 - lt * 1.5, face: { eyes: "happy", mouth: "smile" } }); baby.arms[0].rotation.set(-2.4 + Math.sin(lt * 8) * 0.3, 0, -0.3);
});
// 3 — visits once a year: the crowd looks up, pointing
S(c("visits") - 0.06, "town", "day", 48, Push("town", [-6, 4.5, -1.5], [-18, 5.2, -7], 0.08), (lt) => {
  crowd(lt); point(townies[1], 1); point(townies[3], 1); townies[1].arms[1].rotation.x = -2.3; townies[3].arms[1].rotation.x = -2.3;
});
// 4 — His flying stroller: side view, rotors spinning in the sky
S(c("flying") - 0.06, "town", "day", 50, Push("town", [-28, 4, -1], [0, 11, 0], 0.08), (lt) => {
  babyAt(lt, { y: 8.5 - lt * 2, tilt: Math.sin(lt * 3) * 0.04, face: { eyes: "happy", mouth: "smile" } });
});
// 5 — lands right in the middle of our street
S(c("lands") - 0.06, "town", "day", 54, Push("town", [-36, 3.4, 1.5], [0, 6, 0], 0.08), (lt) => {
  const y = Math.max(0, 3.5 - lt * 5); babyAt(lt, { y, face: { eyes: "happy", mouth: "smile" } }); crowd(lt); if (y === 0) strollerP.position.y += Math.sin((lt - 0.7) * 40) * 0.1 * Math.max(0, 1 - (lt - 0.7) * 3);
});
// 6 — If nobody makes him laugh: the baby's face, serious, pacifier
S(c("if") - 0.06, "town", "day", 40, F(baby, { d: 4.6, d1: 4.0, yaw: 0.15, dy: 0.1, ly: -0.6 }), (lt) => {
  babyAt(lt, { face: BNEUT });
});
// 7 — he cries so hard: flash-forward, fountain tears
S(c("cries") - 0.06, "town", "storm", 44, F(baby, { d: 6.0, d1: 5.4, yaw: 0.35, dy: 0.2, ly: -1.2 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "closed", mouth: "o", brows: "sad", tears: 1 } }); tears(Math.min(1, lt * 3), lt);
});
// 8 — the whole town floods: NICO floats by on a swim ring
S(c("whole", 1) - 0.06, "town", "storm", 50, Push("town", [-34, 7.5, 4], [-18, 2, 0], 0.08), (lt) => {
  water(1.6, 4.4, lt); rainAround(X.town - 20, 0, lt, 0.8);
  put(nico, "town", -18 - lt * 1.2, STREET_Y + 1.6 - 2.3 + Math.sin(lt * 3) * 0.1, 0.5, -1.3, 0.8); nico.face(SAD); nico.arms[0].rotation.set(-0.3, 0, -1.1); nico.arms[1].rotation.set(-0.3, 0, 1.1);
  ring.visible = true; ring.scale.setScalar(1.15); ring.position.set(X.town - 18 - lt * 1.2, STREET_Y + 1.65 + Math.sin(lt * 3) * 0.1, 0.5);
});
// 9 — First, Mr. Peterson
S(c("first") - 0.06, "town", "day", 44, F(peterson, { d: 7.0, d1: 6.2, yaw: 0.35, dy: 0.5, ly: -1.6 }), (lt) => {
  babyAt(lt); put(peterson, "town", CX, STREET_Y, 0, Math.PI / 2, 1); idle(peterson, lt); peterson.face({ eyes: "happy", mouth: "smirk" }); micIn(peterson, 1);
});
// 10 — told his best joke: laughing at his own joke
S(c("told", 1) - 0.06, "town", "day", 40, F(peterson, { d: 5.0, d1: 4.4, yaw: -0.3, dy: 0.2, ly: -0.8 }), (lt) => {
  babyAt(lt); put(peterson, "town", CX, STREET_Y, 0, Math.PI / 2, 1); talk(peterson, lt, { eyes: "happy", mouth: "laugh" }, "open"); micIn(peterson, 1); peterson.arms[0].rotation.set(-0.4 - Math.abs(Math.sin(lt * 8)) * 0.5, 0, -0.3);
});
// 11 — The baby's lip started shaking
S(c("baby's") - 0.06, "town", "day", 34, F(baby, { d: 3.4, d1: 3.0, yaw: 0.1, dy: 0.05, ly: -0.35 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "sad", mouth: "wobble", brows: "sad" } }); baby.head.rotation.z = Math.sin(lt * 30) * 0.03;
});
// 12 — Next, Old Linda steps up
S(c("next") - 0.06, "town", "day", 50, Push("town", [CX - 15, 5, 3.5], [CX + 2, 5, 0], 0.1), (lt) => {
  babyAt(lt); put(linda, "town", CX - 3.5 + Math.min(lt, 1) * 3.2, STREET_Y, 0, Math.PI / 2, 1); if (lt < 1) walk(linda, lt, 0.5); else idle(linda, lt); linda.face({ eyes: "happy", mouth: "smile" });
});
// 13 — took out her false teeth
S(c("took", 1) - 0.06, "town", "day", 38, F(linda, { d: 5.6, d1: 5.0, yaw: 0.45, dy: 0.15, ly: -0.7 }), (lt) => {
  babyAt(lt); put(linda, "town", CX, STREET_Y, 0, Math.PI / 2, 1); linda.face({ eyes: "happy", mouth: "o" });
  linda.arms[1].rotation.set(-1.55, 0, 0.1); POST2.push(() => { const h = hand(linda, 1); teethP.visible = true; teethP.scale.setScalar(0.7); teethP.position.copy(h).add(V(0.45, 0.45, 0)); teethP.rotation.set(0, linda.root.rotation.y, 0); teethP.userData.setOpen(0.3); });
});
// 14 — and made them sing: insert, chattering teeth + notes
S(c("made") - 0.06, "town", "day", 30, (u) => { const p = teethP.position.clone(); return { pos: p.clone().add(V(4.2 - u * 0.5, 0.5, 1.6)), look: p.clone().add(V(0, 0.5, 0)) }; }, (lt) => {
  babyAt(lt); put(linda, "town", CX, STREET_Y, 0, Math.PI / 2, 1); linda.face({ eyes: "happy", mouth: "o" }); linda.arms[1].rotation.set(-1.55, 0, 0.1);
  linda.root.updateMatrixWorld(true); const h = hand(linda, 1); teethP.visible = true; teethP.scale.setScalar(0.7); teethP.position.copy(h).add(V(0.45, 0.45, 0)); teethP.rotation.set(0, linda.root.rotation.y, 0); teethP.userData.setOpen(0.5 + 0.5 * Math.sin(lt * 18));
  notesP.visible = true; notesP.position.copy(h).add(V(0.6, 1.0, 0.2)); notesP.rotation.set(0, Math.PI / 2, 0); notesP.scale.setScalar(0.55); notesP.userData.set(lt);
});
// 15 — Almost! Almost!: the baby nearly smiles
S(c("almost", 1) - 0.06, "town", "day", 36, F(baby, { d: 3.8, d1: 3.3, yaw: -0.15, dy: 0.05, ly: -0.4 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: Math.sin(lt * 7) > 0 ? "happy" : "open", mouth: "smirk" } });
});
// 16 — The baby just yawned
S(c("just") - 0.06, "town", "day", 44, F(baby, { d: 5.2, d1: 4.8, yaw: 0.25, dy: 0.1, ly: -1.0 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "closed", mouth: "o" } }); const k = clamp(lt / 0.5, 0, 1); baby.arms[0].rotation.set(-0.45 - k * 2.3, 0, -0.3); baby.arms[1].rotation.set(-0.45 - k * 2.3, 0, 0.3); baby.head.rotation.x = -0.15 * k;
});
// 17 — Then my teacher juggled three apples
S(c("teacher") - 0.06, "town", "day", 42, F(teacher, { d: 6.6, d1: 5.9, yaw: 0.35, dy: 0.6, ly: -0.6 }), (lt) => {
  babyAt(lt); put(teacher, "town", CX, STREET_Y, 0, Math.PI / 2, 1); teacher.face({ eyes: "happy", mouth: "grin" });
  const w = Math.sin(lt * 9); teacher.arms[0].rotation.set(-1.3 - w * 0.35, 0, -0.2); teacher.arms[1].rotation.set(-1.3 + w * 0.35, 0, 0.2);
  POST2.push(() => { const hc = headC(teacher), f = fwd(teacher); APPLES.forEach((a, i) => { const u = (lt * 1.5 + i / 3) % 1, side = Math.floor(lt * 1.5 + i / 3) % 2 ? 1 : -1; a.visible = true; a.scale.setScalar(0.85); a.position.copy(hc).add(f.clone().multiplyScalar(1.3)).add(V(0, 0.2 + Math.sin(u * Math.PI) * 2.4, 0)).add(V(-f.z, 0, f.x).multiplyScalar(side * (1 - 2 * u) * 1.1)); }); });
});
// 18 — and dropped one on her head
S(c("dropped") - 0.06, "town", "day", 42, F(teacher, { d: 5.4, d1: 4.9, yaw: -0.3, dy: 0.4, ly: 0.2 }), (lt) => {
  babyAt(lt); put(teacher, "town", CX, STREET_Y, 0, Math.PI / 2, 1); teacher.face({ eyes: "wide", mouth: "o", brows: "up" }); teacher.neck.rotation.x = -0.4;
  teacher.arms[0].rotation.set(-1.6, 0, -0.3); teacher.arms[1].rotation.set(-1.6, 0, 0.3);
  POST2.push(() => { const hc = headC(teacher); const top = hc.y + 0.75; APPLES.forEach((a, i) => { a.visible = true; a.scale.setScalar(0.85); }); APPLES[0].position.set(hc.x, Math.max(top, top + 4.2 - lt * lt * 6), hc.z); APPLES[1].position.copy(hc).add(V(1.3, -2.9, 1.4)); APPLES[2].position.copy(hc).add(V(1.0, -2.9, -1.5)); });
});
// 19 — Bonk!: apple bounces off, dizzy teacher
S(c("bonk") - 0.06, "town", "day", 38, F(teacher, { d: 4.6, d1: 4.2, yaw: 0.25, dy: 0.25, ly: -0.2 }), (lt) => {
  babyAt(lt); put(teacher, "town", CX, STREET_Y, 0, Math.PI / 2, 1); teacher.face({ eyes: "squint", mouth: "wobble" }); teacher.head.rotation.z = Math.sin(lt * 9) * 0.12; teacher.arms[0].rotation.set(-0.3, 0, -0.5); teacher.arms[1].rotation.set(-0.3, 0, 0.5);
  POST2.push(() => { const hc = headC(teacher); APPLES[0].visible = true; APPLES[0].scale.setScalar(0.85); APPLES[0].position.copy(hc).add(V(-0.4 - lt * 1.6, 0.8 + Math.max(0, 1.6 * lt - 3.5 * lt * lt), 0.6 + lt * 0.8)); sparkle(hc.clone().add(V(0, 1.0, 0)), lt, 0.9, 6, 0.3); });
});
// 20 — The baby started sniffing
S(c("baby", 3) - 0.06, "town", "day", 36, F(baby, { d: 3.6, d1: 3.1, yaw: 0.2, dy: 0.05, ly: -0.4 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "sad", mouth: Math.sin(lt * 12) > 0 ? "wobble" : "frown", brows: "sad" } }); baby.head.rotation.x = Math.sin(lt * 14) * 0.04;
});
// ======================= P2 =======================
// 21 — Then the baby pointed at me: low angle from NICO
S(c("pointed") - 0.06, "town", "day", 46, (u) => { const hc = headC(baby); return { pos: V(X.town + CX + 5, 9.5 - u * 0.4, 2.2), look: hc.clone().add(V(0, -1.2, 0.6)) }; }, (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "open", mouth: "flat", brows: "angry" } }); baby.arms[1].rotation.set(-1.55, 0, 0.1);
});
// 22 — I practiced my comedy show every night: bedroom, night, NICO with a mic
S(c("practiced", 1) - 0.06, "bed", "night", 42, F(nico, { d: 6.0, d1: 5.3, yaw: 0.3, dy: 0.4, ly: -0.9 }), (lt) => {
  put(nico, "bed", 1.5, 0, 3, 0.25, 0.8); talk(nico, lt, { eyes: "happy", mouth: "grin" }, "open"); micIn(nico, 1); nico.arms[0].rotation.set(-0.6 - Math.abs(Math.sin(lt * 5)) * 1.2, 0, -0.3);
});
// 23 — for a whole year: calendar full of crosses
S(c("for", 1) - 0.06, "kitchen", "day", 36, Push("kitchen", [10.8, 6.8, 6.6], [14.6, 6.6, 6], 0.12), (lt) => { REF.calendar.userData.setDays(Math.min(30, 8 + Math.floor(lt * 30))); });
// 24 — I took a deep breath: NICO on the street, mic, eyes closed
S(c("took", 2) - 0.06, "town", "day", 38, F(nico, { d: 5.2, d1: 4.5, yaw: 0.3, dy: 0.2, ly: -0.8 }), (lt) => {
  babyAt(lt, { paci: false }); put(nico, "town", CX, STREET_Y, 0, Math.PI / 2, 0.8); nico.face({ eyes: "closed", mouth: "o" }); micIn(nico, 1); nico.hips.position.y = 2 + Math.sin(Math.min(lt, 1) * Math.PI) * 0.12;
});
// 25 — and told my best joke
S(c("told", 2) - 0.06, "town", "day", 40, F(nico, { d: 5.6, d1: 5.0, yaw: -0.3, dy: 0.3, ly: -0.9 }), (lt) => {
  babyAt(lt, { paci: false }); put(nico, "town", CX, STREET_Y, 0, Math.PI / 2, 0.8); talk(nico, lt, { eyes: "happy", mouth: "grin" }, "open"); micIn(nico, 1); nico.arms[0].rotation.set(-1.4, 0, -0.9 - Math.sin(lt * 6) * 0.3);
});
// 26 — Silence. wide from behind NICO, nobody moves
S(c("silence") - 0.06, "town", "day", 52, Push("town", [CX - 12, 4.0, 3.5], [0, 8, 0], 0.05), (lt) => {
  babyAt(lt, { paci: false, face: BNEUT }); crowd(lt, { face: { eyes: "open", mouth: "flat" } }); put(nico, "town", CX, STREET_Y, 0, Math.PI / 2, 0.8); nico.face({ eyes: "wide", mouth: "flat" }); micIn(nico, 1);
});
// 27 — Then his face turned red
S(c("his", 3) - 0.06, "town", "day", 36, F(baby, { d: 3.8, d1: 3.3, yaw: 0.1, dy: 0.05, ly: -0.4 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "squint", mouth: "wobble", brows: "angry" } }); baby.red(clamp(lt / 0.7, 0, 1)); baby.head.rotation.z = Math.sin(lt * 40) * 0.02 * clamp(lt, 0, 1);
});
// 28 — He cried so hard it started raining
S(c("he", 2) - 0.06, "town", "storm", 46, F(baby, { d: 11, d1: 10, yaw: 0, dy: 1.2, ly: -1.6 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "closed", mouth: "o", brows: "sad", tears: 1 } }); tears(Math.min(1, lt * 2.5), lt); baby.red(0.5); rainAround(X.town - 6, 0, lt, clamp(lt / 1.2, 0, 1));
  baby.arms[0].rotation.set(-0.9 + Math.sin(lt * 9) * 0.4, 0, -0.5); baby.arms[1].rotation.set(-0.9 - Math.sin(lt * 9) * 0.4, 0, 0.5);
});
// 29 — Splash!: NICO gets soaked
S(c("splash") - 0.06, "town", "storm", 40, F(nico, { d: 5.6, d1: 5.0, yaw: 0.35, dy: 0.3, ly: -0.9 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "closed", mouth: "o", brows: "sad", tears: 1 } }); tears(1, lt); water(0.6 + lt * 0.3, 4.4, lt); rainAround(X.town + CX, 0, lt, 1);
  put(nico, "town", CX, STREET_Y, 0, Math.PI / 2, 0.8); nico.face(SAD); nico.arms[0].rotation.set(-0.2, 0, -1.2); nico.arms[1].rotation.set(-0.2, 0, 1.2); flash(lt, 0.03);
});
// 30 — My shoes floated away
S(c("my", 4) - 0.06, "town", "storm", 40, F(nico, { d: 8, d1: 7.2, yaw: 0.7, dy: -0.6, ly: -2.2 }), (lt) => {
  water(1.0, 4.4, lt); rainAround(X.town + CX, 0, lt, 1);
  put(nico, "town", CX, STREET_Y, 0, Math.PI / 2, 0.8); nico.face(SAD);
  shoesP.visible = true; shoesP.scale.setScalar(0.55); shoesP.position.set(X.town + CX + 2.0 + lt * 0.9, STREET_Y + 1.12 + Math.sin(lt * 4) * 0.05, -1.3 - lt * 0.4); shoesP.rotation.set(0, lt * 0.8, Math.sin(lt * 3) * 0.1);
});
// 31 — The whole town was screaming: people run in the flood
S(c("whole", 3) - 0.06, "town", "storm", 52, Push("town", [-40, 6, 3], [-14, 3, 0], 0.1), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "closed", mouth: "o", brows: "sad", tears: 1 } }); tears(1, lt); water(1.0, 4.4, lt); rainAround(X.town - 22, 0, lt, 1); crowd(lt, { run: true, wet: true });
});
// ======================= P3 =======================
// 32 — But then the baby stopped crying
S(c("but") - 0.06, "town", "rain", 38, F(baby, { d: 4.2, d1: 3.7, yaw: -0.2, dy: 0.1, ly: -0.6 }), (lt) => {
  babyAt(lt, { paci: false, face: { eyes: "open", mouth: "o", brows: "up" } }); tears(Math.max(0, 1 - lt * 2), lt); water(1.0, 4.4, lt);
});
// 33 — He was staring at my dog: the dog sits in the water, looking up
S(c("he", 3) - 0.06, "town", "rain", 44, Push("town", [CX + 5, 2.4, 4.5], [CX - 1, 2.2, 1.2], 0.08), (lt) => {
  water(0.8, 4.4, lt); dogAt("town", CX - 1, STREET_Y, 1.5, Math.PI / 2 + 0.4, 0.75); dog.userData.head.rotation.x = -0.35; dog.userData.tail.rotation.y = Math.sin(lt * 10) * 0.4;
  put(nico, "town", CX - 2.5, STREET_Y, -1.2, Math.PI / 2, 0.8); nico.face({ eyes: "wide", mouth: "flat" });
});
// 34 — My dog sneezed: wind-up, head tips back
S(c("my", 6) - 0.06, "town", "rain", 34, (u) => { const h = dog.userData.head.getWorldPosition(V()); return { pos: h.clone().add(V(3.6 - u * 0.5, 0.4, 1.8)), look: h.clone().add(V(0, -0.3, 0)) }; }, (lt, d) => {
  water(0.8, 4.4, lt); dogAt("town", CX - 1, STREET_Y, 1.5, Math.PI / 2, 0.75); dog.userData.head.rotation.x = -0.15 - clamp(lt / d, 0, 1) * 0.45;
});
// 35 — Achoo!
S(c("achoo") - 0.06, "town", "rain", 40, (u) => { const h = dog.userData.head.getWorldPosition(V()); return { pos: h.clone().add(V(4.4, 0.6, 2.6)), look: h.clone().add(V(0.9, -0.2, 0)) }; }, (lt) => {
  water(0.8, 4.4, lt); dogAt("town", CX - 1, STREET_Y, 1.5, Math.PI / 2, 0.75); dog.userData.head.rotation.x = lt < 0.08 ? -0.6 : 0.35 * Math.exp(-(lt - 0.08) * 4);
  dog.updateMatrixWorld(true); const n = dog.userData.head.localToWorld(V(0, -0.1, 1.9)); puffP.visible = true; puffP.position.copy(n).add(V(lt * 2.2, 0, 0)); puffP.userData.set(clamp((lt - 0.05) * 2.2, 0, 1));
});
// 36 — The baby laughed so hard
S(c("baby", 6) - 0.06, "town", "day", 44, F(baby, { d: 5.0, d1: 4.4, yaw: 0.25, dy: 0.15, ly: -0.9 }), (lt) => {
  babyAt(lt, { paci: false, face: LAUGH }); water(0.8, 4.4, lt); baby.hips.position.y = 2 + Math.abs(Math.sin(lt * 9)) * 0.12; baby.arms[0].rotation.set(-2.2 + Math.sin(lt * 12) * 0.4, 0, -0.4); baby.arms[1].rotation.set(-2.2 - Math.sin(lt * 12) * 0.4, 0, 0.4);
});
// 37 — the clouds went away: sun back, water going down, everyone cheers
S(c("clouds") - 0.25, "town", "day", 52, Push("town", [-27, 8.5, 0], [0, 9, 0], 0.08), (lt) => {
  babyAt(lt, { paci: false, face: LAUGH }); water(Math.max(0, 0.8 - lt * 0.6), 4.4, lt); crowd(lt, { cheer: true }); sun(X.town + 30, 34, -40, 3.2, lt);
});
// 38 — I practiced for a whole year: NICO deadpan
S(c("i", 3) - 0.06, "town", "day", 36, F(nico, { d: 4.6, d1: 4.0, yaw: 0.15, dy: 0.1, ly: -0.6 }), (lt) => {
  put(nico, "town", CX, STREET_Y, 0, Math.PI / 2 + 0.2, 0.8); nico.face({ eyes: "sad", mouth: "flat", brows: "sad" }); micIn(nico, 1, -0.6);
});
// 39 — My dog did it with one sneeze: proud dog, sparkles
S(c("my", 7) - 0.06, "town", "day", 40, (u) => { const h = dog.userData.head.getWorldPosition(V()); return { pos: h.clone().add(V(4.6 - u * 0.5, 0.3, 0.8)), look: h.clone().add(V(0, -0.8, 0)) }; }, (lt) => {
  dogAt("town", CX - 1, STREET_Y, 1.5, Math.PI / 2, 0.75); dog.userData.tail.rotation.y = Math.sin(lt * 14) * 0.5; dog.userData.tongue.visible = true; dog.updateMatrixWorld(true); sparkle(dog.userData.head.localToWorld(V(0, 0.6, 0)), lt, 1.6, 8, 0.3);
});
// 40 — Now he has his own TV show
S(c("now") - 0.06, "living", "day", 44, (u) => { const tb = REF.tvBox; const cx = (tb.min.x + tb.max.x) / 2; return { pos: V(cx + 1.2, 4.6, 7.5 - u * 1.2), look: V(cx, 4.1, tb.max.z) }; }, (lt) => {
  dimLiving(0.4); const tb = REF.tvBox, tw = tb.max.x - tb.min.x, th = tb.max.y - tb.min.y; dogTV.visible = true; dogTV.scale.setScalar(tw * 0.84); dogTV.position.set((tb.min.x + tb.max.x) / 2, tb.min.y + th * 0.55, tb.max.z + 0.06); dogTV.userData.draw(lt);
});
// 41 — And I'm his assistant: the dog on stage, NICO holds the mic for him
S(c("and", 4) - 0.06, "town", "day", 46, Push("town", [CX - 9, 4.2, -2.4], [CX + 0.5, 2.6, 1.4], 0.1), (lt) => {
  babyAt(lt, { paci: false, face: LAUGH }); stageP.visible = true; stageP.position.set(X.town + CX + 0.5, STREET_Y + 0.7, 0.8);
  dogAt("town", CX + 0.5, STREET_Y + 1.4, 0.8, -Math.PI / 2 + 0.6, 0.6); bowTie.visible = true; dog.userData.tail.rotation.y = Math.sin(lt * 12) * 0.4;
  showSign.visible = true; showSign.position.set(X.town + CX + 0.5, STREET_Y, -2.8); showSign.rotation.set(0, -Math.PI / 2 + 0.5, 0); showSign.scale.setScalar(0.9);
  put(nico, "town", CX - 0.5, STREET_Y, 3.6, -Math.PI / 2 - 0.3 + Math.PI, 0.8); nico.root.rotation.y = 2.8; nico.face({ eyes: "sad", mouth: "flat" }); micIn(nico, 1, 0.1);
});
// 42 — What's your best joke?
S(c("what's") - 0.06, "town", "day", 38, F(nico, { d: 4.6, d1: 4.0, yaw: 0, dy: 0.15, ly: -0.5 }), (lt) => {
  put(nico, "town", CX, STREET_Y, 0, -Math.PI / 2, 0.8); talk(nico, lt, { eyes: "happy", mouth: "grin" }, "open"); micIn(nico, 1);
});
// 43 — Tell me in the comments
S(c("tell") - 0.06, "town", "day", 40, F(nico, { d: 5.2, d1: 4.4, yaw: 0.1, dy: 0.2, ly: -0.7 }), (lt) => {
  put(nico, "town", CX, STREET_Y, 0, -Math.PI / 2, 0.8); talk(nico, lt, { eyes: "happy", mouth: "grin" }, "open"); point(nico, 0);
  return [{ fixed: [540, 470], text: "What's YOUR best joke?", at: 0.1, size: 50 }];
});

function at0(o, x, y, z) { o.position.set(x, y, z); }
function nicoInBed(lt) {
  const bb = new THREE.Box3().setFromObject(REF.bed); const top = topAt(REF.bed, (bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2) ?? 2.2; const cz = (bb.min.z + bb.max.z) / 2;
  put(nico, "bed", (bb.min.x + bb.max.x) / 2 - X.bed, top + 0.45, cz + 1.7, 0, 0.8); nico.root.rotation.x = -Math.PI / 2; nico.face(SLEEP); nico.hips.position.y = 2 + Math.sin(lt * 2) * 0.02;
}
SH.sort((a, b) => a.t - b.t);
// ---------------- captions: one word at a time; onomatopoeia (Bonk!, Poof!…) = BIG CAPS ----------------
const ONO = /^(bonk|poof|splash|boom|bam|ding|dong|pop|zap|whoosh|crash|knock|bzz|beep|honk|meow|woof|oops|tada|boing|splat|crack|snap|ring|tung|pum|zas|plaf|clang|shhh|achoo)$/i;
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
  lightRig(renderer, scene, hemi, key, sh.set, sh.mode); shadowBox(sh.set === "gym" ? 45 : sh.set === "town" || sh.set === "court" || sh.set === "hills" ? 40 : sh.set === "market" ? 32 : 22);
  POST = null; for (const m of SPARK) m.visible = false; sparkIdx = 0; for (const p of PANC) p.visible = false; pancIdx = 0; bitP.visible = false; for (const o of [stackP, toastP, mugP, bowlP]) o.visible = false; for (const m of STR) m.visible = false; strIdx = 0; REF.alarm.userData.ring(0, 0); for (const b of BOATS) b.visible = false; boatIdx = 0; bolt.visible = false; for (const p of PUD) p.visible = false; pudIdx = 0; livingWater.visible = false; streetWater.visible = false; for (const h of HALO) h.visible = false; haloIdx = 0; noteP.visible = false; noteP.scale.setScalar(1); quietOff(); liarOff(); busOff(); babyOff(); POST2 = [];
  const res0 = sh.fn; const res = res0(lt, d) || [];
  const vis = CH.filter((c2) => c2.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  const solids = SETS[sh.set].userData.solids || [];
  for (const ch of vis) if (ch.scale >= 0.5) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch && o.scale >= 0.5).flatMap((o) => [new THREE.Box3().setFromObject(o.torso), new THREE.Box3().setFromObject(o.head.children[0])])]);
  if (POST) POST(); runPost2();
  const u = eio(clamp(lt / d, 0, 1)), cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos); camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.7 + 1) * 0.012;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); key.target.updateMatrixWorld();
  nightLamps(sh.mode === "night", sh.set, cm.look); for (const m of SPARK) if (m.visible) m.quaternion.copy(camera.quaternion); for (const n of NOTES) if (n.visible) n.quaternion.copy(camera.quaternion);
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
const T0 = window.T0 || 0;
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time + T0));
(async () => { await buildSets(scene); indexNight(); SETS.town.children.forEach((o) => { if (Math.abs(Math.abs(o.position.z) - 4.9) < 0.05 && Math.abs(o.position.x) < 14) o.visible = false; }); at0(stopP, -24, 0.38, -7.6); SETS.town.add(stopP); FLOW.forEach((f, i) => { const P = [[-11, -7.5], [-9.5, -3.5], [1, -7], [2.5, -3], [-12.5, -1], [3.5, 0.5]][i]; at0(f, P[0], 0, P[1]); SETS.yard.add(f); }); at0(livingWater, 0, 1.1, 0); SETS.living.add(livingWater); at0(streetWater, 0, STREET_Y, 0); SETS.town.add(streetWater); at0(blanketP, 0, 0, -9); SETS.hills.add(blanketP); { const nb = new THREE.Box3().setFromObject(REF.night); REF.alarm.position.set((nb.min.x + nb.max.x) / 2 - X.bed, nb.max.y, (nb.min.z + nb.max.z) / 2); REF.alarm.rotation.y = -0.35; } await document.fonts.ready; ready = true; renderAt((window.__hfThreeTime || 0) + T0); window.__sceneReady && window.__sceneReady(); })();
