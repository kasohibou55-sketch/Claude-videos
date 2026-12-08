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

// ======================= P1 =======================
// 1 — In this town: aerial, everyone queues for the bus
S(0, "town", "morning", 54, Push("town", [16, 26, -4], [7, 0, 5], 0.12), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  townies.forEach((p, i) => { put(p, "town", DOOR.x + 1.6 + i * 1.7, 0.38, DOOR.z + 0.4, -Math.PI / 2, i % 3 === 1 ? 0.8 : 1); walk(p, lt + i, 0.4); });
  put(nico, "town", -12, 0.38, 6.4, 0.3, 0.8); idle(nico, lt);
});
// 2 — everyone got on the mystery bus: boarding at the door
S(c("everyone") - 0.06, "town", "morning", 46, Push("town", [DOOR.x - 8, 3.8, 8.2], [DOOR.x + 2.5, 3.0, 5.2], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  townies.slice(0, 5).forEach((p, i) => { put(p, "town", DOOR.x + 1.8 + i * 1.8 - lt * 0.8, 0.38, DOOR.z + 0.2, -Math.PI / 2 - 0.1, 1); walk(p, lt + i, 0.5); p.face(HAPPY); if (i % 2 === 0) suitWith(p); });
});
// 3 — except me: NICO alone on the sidewalk
S(c("except") - 0.06, "town", "morning", 40, F(nico, { d: 6.0, d1: 5.2, yaw: 0.35, dy: 0.3, ly: -1.0 }), (lt) => {
  put(nico, "town", -12, 0.3, 2.2, -Math.PI / 2, 0.8); shrug(nico, lt); nico.face({ eyes: "open", mouth: "flat", brows: "sad" });
});
// 4 — Every morning, a giant purple bus: arriving down the street
S(c("every", 1) - 0.06, "town", "morning", 50, Push("town", [30, 3.2, -1.5], [0, 4.0, 2.3], 0.06), (lt) => {
  bus("town", -14 + lt * 7, BUS_Z, 0, { lights: 0.4 });
});
// 5 — stops on my street: low angle front
S(c("stops") - 0.06, "town", "morning", 50, Cm("town", [BUS_X + 13, 1.0, 5.0], [BUS_X + 7, 4.4, 2.3], [BUS_X + 12.2, 1.0, 4.6], [BUS_X + 7, 4.4, 2.3]), (lt) => {
  bus("town", BUS_X - 1.2 + Math.min(lt, 0.8) * 1.5, BUS_Z, 0, { lights: 0.6 });
});
// 6 — The sign says: Sunny Island
S(c("the", 2) - 0.06, "town", "morning", 40, Push("town", [BUS_X + 15, 5.4, 3.6], [BUS_X + 7.6, 5.4, 2.3], 0.08), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { lights: 1 }); sparkle(TP("town", BUS_X + 7.6, 5.8, 2.3), lt, 1.6, 8, 0.25);
});
// 7 — And somehow
S(c("and", 1) - 0.06, "town", "morning", 40, F(nico, { d: 5.0, d1: 4.4, yaw: -0.2, dy: 0.15, ly: -0.9 }), (lt) => {
  put(nico, "town", -12, 0.3, 2.2, -Math.PI / 2, 0.8); idle(nico, lt); talk(nico, lt, WORRY, "open");
});
// 8 — I'm the only one who never gets a ticket: everyone waves tickets, NICO empty-handed
S(c("i'm") - 0.06, "town", "morning", 46, Push("town", [DOOR.x - 9, 4.0, 8.4], [DOOR.x, 3.0, 5.8], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  [[townies[0], 1.4], [townies[2], 3.2]].forEach(([p, dx], i) => { put(p, "town", DOOR.x + dx, 0.38, DOOR.z + 0.4, -Math.PI / 2 + 0.4, 1); p.face(HAPPY); p.arms[1].rotation.set(-2.6 + Math.sin(lt * 9 + i) * 0.15, 0, 0.15); });
  put(nico, "town", DOOR.x - 2.2, 0.38, DOOR.z + 1.0, -1.05, 0.8); shrug(nico, lt); nico.face({ eyes: "sad", mouth: "frown", brows: "sad" });
});
// 9 — At first, I thought it was just a vacation: suitcases + sunglasses vibe
S(c("at") - 0.06, "town", "morning", 50, Push("town", [DOOR.x - 8, 4.2, 8.4], [DOOR.x + 3, 3.0, 5.6], 0.1), (lt) => {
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
S(c("even", 1) - 0.06, "town", "morning", 50, Push("town", [DOOR.x - 6.5, 4.2, 8.4], [DOOR.x, 3.6, DOOR.z - 0.6], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  put(teacher, "town", DOOR.x, 0.38, DOOR.z - 0.4, -1.0); teacher.face(HAPPY); teacher.arms[1].rotation.set(-2.7, 0, 0.3 + Math.sin(lt * 10) * 0.25); suitWith(teacher, 0);
});
// 13 — and the school was closed: empty classroom + sign
S(c("and", 2) - 0.06, "class", "day", 50, Push("class", [1.75, 5.4, 9.5], [0, 3.6, -8], 0.1), (lt) => {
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
S(c("it's") - 0.06, "town", "morning", 34, F(kevin, { d: 4.6, d1: 4.0, yaw: 0.1, dy: 0.1, ly: -0.6 }), (lt) => {
  put(kevin, "town", -12.4, 0.3, -0.5, -Math.PI / 2, 0.8); talk(kevin, lt, { eyes: "happy", mouth: "smirk" }, "open");
});
// 18 — "You wouldn't understand." Kevin climbs into the bus
S(c("you") - 0.06, "town", "morning", 44, Push("town", [DOOR.x - 7, 4.0, 8.4], [DOOR.x + 0.3, 3.0, DOOR.z - 0.6], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { door: 1 });
  put(kevin, "town", DOOR.x + 0.3, 0.38, DOOR.z - 0.2 - Math.min(lt, 1.2) * 0.4, -1.16, 0.8); idle(kevin, lt); kevin.arms[1].rotation.set(-2.5 + Math.sin(lt * 9) * 0.2, 0, 0.2); kevin.face({ eyes: "happy", mouth: "smirk" });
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
S(c("i", 4) - 0.06, "living", "morning", 50, (u) => { const tb = REF.tvBox; const cx = (tb.min.x + tb.max.x) / 2; return { pos: V(cx + 1.6, 7.4 - u * 0.3, 11.0 - u * 0.6), look: V(cx - 0.6, 3.6, -6) }; }, (lt) => {
  const tb = REF.tvBox, tw = tb.max.x - tb.min.x, th = tb.max.y - tb.min.y; gameScr.visible = true; gameScr.scale.setScalar(tw * 0.84); gameScr.position.set((tb.min.x + tb.max.x) / 2, tb.min.y + th * 0.55, tb.max.z + 0.06); gameScr.userData.draw(lt + 3);
  dimLiving(0.3); sit(nico, "living", 0, SOFA_Y, 6.0, Math.PI, 0.8); nico.face({ eyes: "happy", mouth: "grin" }); nico.arms[0].rotation.set(-1.25, 0, 0.35); nico.arms[1].rotation.set(-1.25, 0, -0.35);
  POST2.push(() => { const a = hand(nico, 0), b = hand(nico, 1); padP.visible = true; padP.scale.setScalar(0.9); padP.position.copy(a).add(b).multiplyScalar(0.5); padP.position.y += 0.1; padP.rotation.set(0.5, nico.root.rotation.y, Math.sin(lt * 8) * 0.12); });
});
// 22 — and ate pizza for breakfast
S(c("and", 4) - 0.06, "living", "morning", 44, F(nico, { d: 6.2, d1: 5.6, yaw: 0.45, dy: 0.6, ly: -1.6 }), (lt) => {
  dimLiving(0.25, 0.45); sit(nico, "living", 0, SOFA_Y, 6.0, Math.PI, 0.8); nico.face({ eyes: "happy", mouth: Math.sin(lt * 9) > 0 ? "open" : "grin" }); nico.arms[1].rotation.set(-1.9 + Math.sin(lt * 4) * 0.2, 0, -0.3);
  pizzaP.visible = true; pizzaP.scale.setScalar(0.9); pizzaP.scale.setScalar(0.7); POST2.push(() => { const h = hand(nico, 0); pizzaP.position.set(X.living + 0.2, h.y + 0.25, 4.5); pizzaP.rotation.set(0.35, 0.6, 0); });
});
// 23 — But after three days: calendar
S(c("but") - 0.06, "kitchen", "day", 36, Push("kitchen", [10.8, 6.8, 6.6], [14.6, 6.6, 6], 0.12), (lt) => { REF.calendar.userData.setDays(3); });
// 24 — I noticed something weird
S(c("i", 5) - 0.06, "town", "dusk", 38, F(nico, { d: 4.8, d1: 4.1, yaw: 0.2, dy: 0.15, ly: -0.8 }), (lt) => {
  put(nico, "town", -12, 0.3, 2.2, -Math.PI / 2, 0.8); nico.face({ eyes: "squint", mouth: "flat", brows: "angry" }); nico.neck.rotation.y = Math.sin(lt * 2) * 0.3;
});
// 25 — The bus kept coming back
S(c("the", 8) - 0.06, "town", "dusk", 50, Push("town", [-26, 3.4, -1.5], [0, 4.0, 2.3], 0.06), (lt) => {
  bus("town", 8 - lt * 6, BUS_Z, Math.PI, { lights: 1 });
});
// 26 — even though nobody was left: door opens on an empty, dark bus
S(c("even", 2) - 0.06, "town", "dusk", 54, Push("town", [DOOR.x - 7, 4.2, 8.4], [DOOR.x + 0.5, 3.2, 3.7], 0.1), (lt) => {
  bus("town", BUS_X, BUS_Z, 0, { lights: 1, door: clamp(lt / 0.6, 0, 1) });
});
// 27 — Then one night: dark town
S(c("then", 2) - 0.06, "town", "night", 52, Push("town", [16, 20, 8], [0, 2, -8], 0.1), (lt) => {});
// 28 — every phone in town beeped: NICO's phone lights up red in his dark room
S(c("every", 2) - 0.06, "bed", "night", 46, Push("bed", [2.6, 9.5, -0.5], [9.4, 2.4, -2.6], 0.1), (lt) => {
  nicoInBed(lt); nico.face(lt > 0.6 ? EYES : SLEEP);
  const nb = new THREE.Box3().setFromObject(REF.night); phoneP.visible = true; phoneP.scale.setScalar(1.1); phoneP.position.set((nb.min.x + nb.max.x) / 2 + 0.7, nb.max.y + 0.05, (nb.min.z + nb.max.z) / 2 + 0.5); phoneP.rotation.set(-Math.PI / 2, 0, 0.3); phoneP.userData.setScreen("alert", lt);
  const on = Math.floor(lt * 3) % 2 === 0; ALERTL.position.copy(phoneP.position).add(V(0, 1.2, 0)); ALERTL.intensity = on ? 60 : 25;
});
// 29 — Emergency alert: last bus tomorrow (insert)
S(c("emergency") - 0.06, "bed", "night", 30, (u) => { const nb = new THREE.Box3().setFromObject(REF.night); const p = V((nb.min.x + nb.max.x) / 2 + 0.7, nb.max.y + 0.05, (nb.min.z + nb.max.z) / 2 + 0.5); return { pos: p.clone().add(V(0.25, 2.9 - u * 0.5, 0.9 - u * 0.15)), look: p }; }, (lt) => {
  const nb = new THREE.Box3().setFromObject(REF.night); phoneP.visible = true; phoneP.scale.setScalar(1.1); phoneP.position.set((nb.min.x + nb.max.x) / 2 + 0.7, nb.max.y + 0.05, (nb.min.z + nb.max.z) / 2 + 0.5); phoneP.rotation.set(-Math.PI / 2, 0, 0.3); phoneP.userData.setScreen("alert", lt);
  ALERTL.position.copy(phoneP.position).add(V(-1.6, 1.2, -1.2)); ALERTL.intensity = Math.floor(lt * 3) % 2 === 0 ? 30 : 12;
});
// 30 — One passenger is still missing: NICO's face lit red
S(c("one", 3) - 0.06, "bed", "night", 36, F(nico, { d: 4.4, d1: 3.6, yaw: 0.25, dy: 0.1, ly: -0.6 }), (lt) => {
  put(nico, "bed", 6.2, 0, -3.0, -0.6, 0.8); nico.face(SCARED); phoneIn(nico, "alert", lt);
  ALERTL.position.copy(headC(nico)).add(V(-0.6, -0.6, 1.4)); ALERTL.intensity = Math.floor(lt * 3) % 2 === 0 ? 30 : 14;
});
// ======================= P3 =======================
// 31 — I looked outside: through the window, the bus on the street
S(c("i", 6) - 0.06, "town", "night", 44, Push("town", [HW.x + 0.6, 4.6, HW.z - 4.2], [HW.x, 4.0, 4], 0.08), (lt) => {
  winW.visible = true; winW.position.set(X.town + HW.x, 0.38, HW.z); bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
  put(nico, "town", HW.x - 1.0, 0.38, HW.z - 1.4, 0.15, 0.8); nico.face(EYES);
});
// 32 — The purple bus was parked in front of my house: low angle, night
S(c("the", 9) - 0.06, "town", "night", 52, Cm("town", [HW.x + 6, 1.0, 7.6], [HW.x - 3, 5.0, 2.3], [HW.x + 5.4, 1.0, 7.2], [HW.x - 3, 5.0, 2.3]), (lt) => {
  bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
});
// 33 — Then my phone rang
S(c("then", 3) - 0.06, "living", "night", 36, F(nico, { d: 4.6, d1: 4.0, yaw: -0.3, dy: 0.15, ly: -0.8 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(SCARED); phoneIn(nico, "call", lt);
});
// 34 — It was Kevin: phone insert
S(c("it", 2) - 0.06, "living", "night", 30, (u) => { const h = phoneP.position.clone(); return { pos: h.clone().add(V(0.25, 0.15, 1.7 - u * 0.25)), look: h }; }, (lt) => {
  phoneP.visible = true; phoneP.scale.setScalar(0.8); phoneP.position.set(X.living + 2, 3.8, 2.0); phoneP.rotation.set(-0.12, 0, 0.08 + Math.sin(lt * 30) * 0.02); phoneP.userData.setScreen("call", lt);
});
// 35 — He whispered: phone at the ear
S(c("he", 2) - 0.06, "living", "night", 36, F(nico, { d: 4.4, d1: 3.8, yaw: 0.35, dy: 0.15, ly: -0.7 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(WORRY); phoneIn(nico, "call", lt, true);
});
// 36 — "NICO, whatever you do..."
S(c("whatever") - 0.06, "living", "night", 32, F(nico, { d: 4.3, d1: 3.7, yaw: 0.15, dy: 0.1, ly: -0.6 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(FROZEN); phoneIn(nico, "call", lt, true);
});
// 37 — "don't get on that bus": the bus front, lights on
S(c("don't") - 0.06, "town", "night", 50, Push("town", [HW.x + 12, 2.6, 4.0], [HW.x + 1.3, 3.8, 2.3], 0.1), (lt) => {
  bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
});
// 38 — "There is no island."
S(c("there") - 0.06, "living", "night", 32, F(nico, { d: 4.2, d1: 3.5, yaw: -0.1, dy: 0.1, ly: -0.55 }), (lt) => {
  put(nico, "living", 2, 0, 2, 0.2, 0.8); nico.face(SCARED); phoneIn(nico, "call", lt, true);
});
// 39 — Knock! Knock!: the front door (east wall)
S(c("knock", 1) - 0.06, "living", "night", 46, Push("living", [5, 4.6, 6], [15, 4.0, 6], 0.12), (lt) => { flash(lt, 0.04); });
// 40 — Someone was at my door: NICO jumps
S(c("someone") - 0.06, "living", "night", 44, Push("living", [8.6, 4.4, 0.2], [2, 3.4, 2.3], 0.1), (lt) => {
  put(nico, "living", 2, 0, 2, Math.PI / 2 - 0.3, 0.8); nico.face(PANIC); nico.arms[0].rotation.set(-2.6, 0, -0.4); nico.arms[1].rotation.set(-2.6, 0, 0.4); nico.hips.position.y = 2 + Math.max(0, Math.sin(Math.min(lt, 0.5) * Math.PI * 2)) * 0.4;
});
// 41 — I looked through the window: NICO peeks behind the curtain
S(c("i", 7) - 0.06, "town", "night", 42, Push("town", [HW.x - 0.4, 4.4, HW.z + 3.6], [HW.x - 0.9, 4.0, HW.z - 0.9], 0.08), (lt) => {
  winW.visible = true; winW.position.set(X.town + HW.x, 0.38, HW.z); bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
  winW.userData.glass.visible = false; put(nico, "town", HW.x - 1.1, 0.38, HW.z - 0.9, 0.0, 0.8); nico.face(EYES); nico.neck.rotation.y = 0.15;
});
// 42 — and the driver was wearing Kevin's hoodie
S(c("and", 5) - 0.06, "town", "night", 36, Push("town", [HW.x + 0.9, 4.2, HW.z - 4.2], [HW.x + 0.9, 4.7, HW.z + 2], 0.08), (lt) => {
  winW.visible = true; winW.position.set(X.town + HW.x, 0.38, HW.z); bus("town", HW.x - 5.7, BUS_Z, 0, { lights: 1 });
  put(driver, "town", HW.x + 0.9, 0.38, HW.z + 4.4, Math.PI, 1.0); driver.face({ eyes: "closed", mouth: "flat" }); driver.arms[1].rotation.set(-0.2, 0, 0.1);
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

function at0(o, x, y, z) { o.position.set(x, y, z); }
// NICO lying asleep in his bed (head toward -z)
function nicoInBed(lt) {
  const bb = new THREE.Box3().setFromObject(REF.bed); const top = topAt(REF.bed, (bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2) ?? 2.2; const cz = (bb.min.z + bb.max.z) / 2;
  put(nico, "bed", (bb.min.x + bb.max.x) / 2 - X.bed, top + 0.45, cz + 1.7, 0, 0.8); nico.root.rotation.x = -Math.PI / 2; nico.face(SLEEP); nico.hips.position.y = 2 + Math.sin(lt * 2) * 0.02;
}
SH.sort((a, b) => a.t - b.t);
// ---------------- captions: one word at a time; onomatopoeia (Bonk!, Poof!…) = BIG CAPS ----------------
const ONO = /^(bonk|poof|splash|boom|bam|ding|dong|pop|zap|whoosh|crash|knock|bzz|beep|honk|meow|woof|oops|tada|boing|splat|crack|snap|ring|tung|pum|zas|plaf|clang|shhh)$/i;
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
  POST = null; for (const m of SPARK) m.visible = false; sparkIdx = 0; for (const p of PANC) p.visible = false; pancIdx = 0; bitP.visible = false; for (const o of [stackP, toastP, mugP, bowlP]) o.visible = false; for (const m of STR) m.visible = false; strIdx = 0; REF.alarm.userData.ring(0, 0); for (const b of BOATS) b.visible = false; boatIdx = 0; bolt.visible = false; for (const p of PUD) p.visible = false; pudIdx = 0; livingWater.visible = false; streetWater.visible = false; for (const h of HALO) h.visible = false; haloIdx = 0; noteP.visible = false; noteP.scale.setScalar(1); quietOff(); liarOff(); busOff(); POST2 = [];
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
(async () => { await buildSets(scene); indexNight(); at0(stopP, -24, 0.38, -7.6); SETS.town.add(stopP); FLOW.forEach((f, i) => { const P = [[-11, -7.5], [-9.5, -3.5], [1, -7], [2.5, -3], [-12.5, -1], [3.5, 0.5]][i]; at0(f, P[0], 0, P[1]); SETS.yard.add(f); }); at0(livingWater, 0, 1.1, 0); SETS.living.add(livingWater); at0(streetWater, 0, STREET_Y, 0); SETS.town.add(streetWater); at0(blanketP, 0, 0, -9); SETS.hills.add(blanketP); { const nb = new THREE.Box3().setFromObject(REF.night); REF.alarm.position.set((nb.min.x + nb.max.x) / 2 - X.bed, nb.max.y, (nb.min.z + nb.max.z) / 2); REF.alarm.rotation.y = -0.35; } await document.fonts.ready; ready = true; renderAt((window.__hfThreeTime || 0) + T0); window.__sceneReady && window.__sceneReady(); })();
