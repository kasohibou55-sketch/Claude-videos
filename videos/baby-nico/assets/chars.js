// Cast of the kits (HUSS episodes + NICO style) — R6 avatars (char.js) + accessories (beanie, backwards cap, hoodie strings, pocket, cap, whistle, top hat, sash, headband).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { makeChar } from "./char.js";
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
const rb = (w, h, d, m, r = 0.06) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), m); x.castShadow = x.receiveShadow = true; return x; };
const cyl = (rt, rbm, h, m, s = 24) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(rt, rbm, h, s), m); x.castShadow = true; return x; };
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const hairOf = (ch) => ch.head.children[2];
const HH = 1.22; // head height (char.js)
// gold letters with dark outline + small stars
const huss = (g, w, h, size = 64, y = 170) => {
  g.fillStyle = "rgba(255,255,255,0.75)"; for (const [x, yy] of [[40, 40], [210, 60], [70, 230], [200, 220], [128, 32], [30, 140], [226, 150]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 2.5 : 6; g.lineTo(x + Math.cos(a) * r, yy + Math.sin(a) * r); } g.fill(); }
  g.font = `900 ${size}px Georgia, 'Times New Roman', serif`; g.textAlign = "center"; g.lineWidth = 8; g.strokeStyle = "#6b4a12"; g.strokeText("HUSS", w / 2, y); g.fillStyle = "#f5c542"; g.fillText("HUSS", w / 2, y);
};
function beanie(ch, col, letterCol = "#f5c542") {
  hairOf(ch).visible = false;
  const g = new THREE.Group(); ch.head.add(g);
  const knit = ctex(256, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { c.fillStyle = "rgba(0,0,0,0.10)"; c.fillRect(x, 0, 3, h); } });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.76, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M("#fff", { map: knit, roughness: 0.85 })); dome.scale.set(1, 0.82, 1); dome.position.y = 0.98; dome.castShadow = true; g.add(dome);
  const cuffT = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { c.fillStyle = "rgba(0,0,0,0.16)"; c.fillRect(x, 0, 4, h); } });
  cuffT.wrapS = THREE.RepeatWrapping; cuffT.repeat.set(4, 1);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.79, 0.36, 40, 1, true), M("#fff", { map: cuffT, roughness: 0.85, side: THREE.DoubleSide })); cuff.position.y = 1.08; cuff.castShadow = true; g.add(cuff);
  const rimTop = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.05, 8, 40), M(col, { roughness: 0.85 })); rimTop.rotation.x = Math.PI / 2; rimTop.position.y = 1.26; g.add(rimTop);
  const H = ctex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = "900 200px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 14; c.strokeStyle = "#6b4a12"; c.strokeText("H", w / 2, h / 2 + 8); c.fillStyle = letterCol; c.fillText("H", w / 2, h / 2 + 8); });
  const dec = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.42, 32, 1, true, -0.42, 0.84), new THREE.MeshStandardMaterial({ map: H, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  dec.position.y = 1.08; g.add(dec);
  return g;
}
function hoodieExtras(ch, col, pocket = false, strings = true) {
  const dark = new THREE.Color(col).offsetHSL(0, 0, -0.08).getStyle();
  const hood = rb(1.7, 0.55, 0.6, M(dark, { roughness: 0.8 }), 0.25); hood.position.set(0, 2.02, -0.42); ch.hips.add(hood);
  const sm = M("#f2f2f2", { roughness: 0.6 }), tip = M("#f5c542", { metalness: 0.6, roughness: 0.3 });
  if (strings) for (const s of [-1, 1]) { const st = cyl(0.035, 0.035, 0.75, sm, 8); st.position.set(s * 0.22, 1.62, 0.53); ch.hips.add(st); const tp = cyl(0.05, 0.05, 0.14, tip, 8); tp.position.set(s * 0.22, 1.2, 0.53); ch.hips.add(tp); }
  if (pocket) { const p = rb(1.35, 0.62, 0.14, M(dark, { roughness: 0.8 }), 0.06); p.position.set(0, 0.48, 0.53); ch.hips.add(p); ch.pocket = p; }
}
function whistle(ch) {
  const lan = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 6, 30, Math.PI), M("#d62d20")); lan.rotation.set(0, 0, Math.PI); lan.position.set(0, 1.98, 0.5); ch.hips.add(lan);
  const w = rb(0.3, 0.18, 0.22, M("#c9ced6", { metalness: 0.9, roughness: 0.2 }), 0.06); w.position.set(0, 1.42, 0.6); ch.hips.add(w);
}
function cap(ch, col) {
  hairOf(ch).visible = false;
  const g = new THREE.Group(); ch.head.add(g);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), M(col, { roughness: 0.6 })); dome.scale.set(1, 0.7, 1); dome.position.y = 1.02; dome.castShadow = true; g.add(dome);
  const band = cyl(0.76, 0.76, 0.18, M(col, { roughness: 0.6 }), 36); band.position.y = 1.08; g.add(band);
  const bill = rb(1.0, 0.07, 0.75, M(col, { roughness: 0.6 }), 0.03); bill.position.set(0, 1.0, 0.95); bill.rotation.x = 0.12; g.add(bill);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M(col)); btn.position.y = 1.55; g.add(btn);
}
function topHat(ch) {
  const g = new THREE.Group(); ch.head.add(g); const blk = M("#1b1b1f", { roughness: 0.35 });
  const brim = cyl(0.95, 0.95, 0.08, blk, 40); brim.position.y = 1.36; g.add(brim);
  const crown = cyl(0.6, 0.62, 1.05, blk, 40); crown.position.y = 1.9; g.add(crown);
  const band = cyl(0.63, 0.63, 0.2, M("#c62828", { roughness: 0.4 }), 40); band.position.y = 1.5; g.add(band);
}
function sash(ch) { const s = rb(0.35, 2.5, 0.06, M("#c62828", { roughness: 0.4 }), 0.03); s.position.set(0, 1.0, 0.53); s.rotation.z = -0.75; ch.hips.add(s); const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), M("#f5c542", { metalness: 0.7, roughness: 0.25 })); m.position.set(0.35, 1.4, 0.58); ch.hips.add(m); }
function headband(ch, col = "#ffffff") { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.665, 0.665, 0.2, 40, 1, true), M(col, { roughness: 0.6, side: THREE.DoubleSide })); b.position.y = 1.0; ch.head.add(b); }

// ---------- NICO: the narrator of the "kit-nico" style (orange backwards cap, teal hoodie "NICO" + little house) ----------
const nicoShirt = (g, w, h) => {
  // little yellow house logo (the town) above the name
  g.fillStyle = "#ffd23f"; g.strokeStyle = "#7a4a00"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(w / 2, 34); g.lineTo(w / 2 + 34, 64); g.lineTo(w / 2 + 24, 64); g.lineTo(w / 2 + 24, 92); g.lineTo(w / 2 - 24, 92); g.lineTo(w / 2 - 24, 64); g.lineTo(w / 2 - 34, 64); g.closePath(); g.stroke(); g.fill();
  g.fillStyle = "#ff7a1a"; g.fillRect(w / 2 - 7, 72, 14, 20);
  g.font = "900 70px Montserrat, 'Arial Black', sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
  g.lineWidth = 10; g.strokeStyle = "#0b5e55"; g.strokeText("NICO", w / 2, 165); g.fillStyle = "#ffffff"; g.fillText("NICO", w / 2, 165);
  g.fillStyle = "rgba(255,255,255,0.55)"; for (const [x, y] of [[36, 40], [220, 44], [30, 220], [226, 214]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
};
// backwards cap: dome + band, bill pointing to the back, small white button
function capBack(ch, col, bill = "#ffffff") {
  hairOf(ch).visible = false;
  const g = new THREE.Group(); ch.head.add(g);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), M(col, { roughness: 0.55 })); dome.scale.set(1, 0.72, 1); dome.position.y = 1.02; dome.castShadow = true; g.add(dome);
  const band = cyl(0.765, 0.765, 0.2, M(col, { roughness: 0.55 }), 36); band.position.y = 1.08; g.add(band);
  const b = rb(1.0, 0.07, 0.72, M(bill, { roughness: 0.5 }), 0.03); b.position.set(0, 1.12, -0.95); b.rotation.x = -0.1; g.add(b);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M(bill)); btn.position.y = 1.55; g.add(btn);
  // small white "N" patch on the front of the crown
  const N = ctex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.font = "900 84px Montserrat, 'Arial Black', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ff7a1a"; c.fillText("N", 64, 70); });
  const patch = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), new THREE.MeshStandardMaterial({ map: N, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); patch.position.set(0, 1.23, 0.705); patch.rotation.x = -0.3; g.add(patch);
  return g;
}
export function nico() {
  const ch = makeChar({ skin: "#eab48b", hair: "short", hairColor: "#4a2c17", shirtColor: "#1fb5a3", sleeves: "long", pants: "#3d4451", shoes: "#ff7a1a", seed: 3, shirt: nicoShirt });
  capBack(ch, "#ff7a1a"); hoodieExtras(ch, "#1fb5a3", true);
  ch.name = "nico"; return ch;
}
// ---------- cast ----------
export function hero() {
  const ch = makeChar({ skin: "#f2c8a0", hair: "short", hairColor: "#2b1a10", shirtColor: "#3557d6", sleeves: "long", pants: "#2f4bb8", shoes: "#ffffff", seed: 2, shirt: (g, w, h) => huss(g, w, h) });
  beanie(ch, "#2a3f9e"); hoodieExtras(ch, "#3557d6");
  ch.name = "hero"; return ch;
}
export function friend() {
  const ch = makeChar({ skin: "#8a5a3c", hair: "curly", hairColor: "#1b120c", shirtColor: "#2fae6a", sleeves: "long", pants: "#33363f", shoes: "#e53935", seed: 5,
    shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.font = "900 54px sans-serif"; g.textAlign = "center"; g.fillText("BRO", w / 2, 110); } });
  hoodieExtras(ch, "#2fae6a", true, false); ch.name = "friend"; return ch;
}
export function coach() {
  const ch = makeChar({ skin: "#d9a57c", hair: "short", hairColor: "#3a2a1a", shirtColor: "#c62828", sleeves: "short", pants: "#3c3f46", shoes: "#222", seed: 9,
    shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w / 2 - 40, 0); g.lineTo(w / 2, 50); g.lineTo(w / 2 + 40, 0); g.fill(); g.font = "900 44px sans-serif"; g.textAlign = "center"; g.fillText("COACH", w / 2, 150); } });
  cap(ch, "#c62828"); whistle(ch); ch.name = "coach"; return ch;
}
export function mom() {
  const ch = makeChar({ skin: "#f2c8a0", hair: "long", hairColor: "#6b3a22", lashes: true, shirtColor: "#f48fb1", pants: "#4a5a8a", shoes: "#7a4a3a", seed: 11,
    shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.25)"; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(30 + i * 50 + (j % 2) * 25, 40 + j * 46, 6, 0, 7); g.fill(); } } });
  ch.name = "mom"; return ch;
}
export function giant(num = "21") {
  const ch = makeChar({ skin: "#b97a50", hair: "short", hairColor: "#111", shirtColor: "#d62d20", sleeves: "short", pants: "#d62d20", shoes: "#111", seed: 13,
    shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.font = "900 120px sans-serif"; g.textAlign = "center"; g.fillText(num, w / 2, 190); g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(0, 0, w, 10); } });
  headband(ch, "#ffffff"); ch.name = "giant"; return ch;
}
export function referee() {
  const ch = makeChar({ skin: "#f2c8a0", hair: "short", hairColor: "#555", shirtColor: "#f4f4f4", sleeves: "short", pants: "#1b1b1f", shoes: "#111", seed: 17,
    shirt: (g, w, h) => { g.fillStyle = "#1b1b1f"; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 20, h); } });
  whistle(ch); ch.name = "ref"; return ch;
}
export function mayor() {
  const ch = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#b9b9c0", shirtColor: "#1e2433", pants: "#1e2433", shoes: "#111", seed: 19,
    shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 44, 0); g.lineTo(w / 2, 110); g.lineTo(w / 2 + 44, 0); g.fill(); g.fillStyle = "#c62828"; g.beginPath(); g.moveTo(w / 2 - 12, 16); g.lineTo(w / 2 + 12, 16); g.lineTo(w / 2 + 16, 140); g.lineTo(w / 2, 160); g.lineTo(w / 2 - 16, 140); g.fill(); } });
  topHat(ch); sash(ch); ch.name = "mayor"; return ch;
}
export function teacher() {
  const ch = makeChar({ skin: "#d9a57c", hair: "bun", hairColor: "#5b3421", lashes: true, glasses: true, shirtColor: "#4f8a55", pants: "#4a3f35", shoes: "#3a2a1a", seed: 23,
    shirt: (g, w, h) => { g.fillStyle = "#f5f0e0"; g.fillRect(w / 2 - 26, 0, 52, h); g.fillStyle = "#e6d98a"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2 + 38, 50 + i * 50, 6, 0, 7); g.fill(); } } });
  ch.name = "teacher"; return ch;
}
export function grandma() {
  const ch = makeChar({ skin: "#f6d5b5", hair: "bun", hairColor: "#d9d9de", lashes: true, glasses: true, shirtColor: "#c77dff", pants: "#6a4a8a", shoes: "#5a3a2a", seed: 29,
    shirt: (g, w, h) => { g.fillStyle = "#ffffff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w / 2 - 64 + i * 16, 30 + Math.sin((i / 8) * Math.PI) * 30, 6, 0, 7); g.fill(); } } });
  ch.name = "grandma"; return ch;
}
function chefHat(ch) {
  hairOf(ch).visible = false; const g = new THREE.Group(); ch.head.add(g); const wm = M("#ffffff", { roughness: 0.7 });
  const band = cyl(0.74, 0.74, 0.45, wm, 36); band.position.y = 1.12; g.add(band);
  for (const [x, z, r] of [[0, 0, 0.72], [-0.45, 0.2, 0.5], [0.45, 0.2, 0.5], [0, -0.4, 0.5], [0.3, -0.25, 0.45], [-0.3, -0.25, 0.45]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), wm); p.position.set(x, 1.75, z); p.castShadow = true; g.add(p); }
}
export function baker() {
  const ch = makeChar({ skin: "#efc39b", hair: "short", hairColor: "#3a2a1a", shirtColor: "#ffffff", sleeves: "short", pants: "#3c3f46", shoes: "#222", seed: 31,
    shirt: (g, w, h) => { g.fillStyle = "#f2f2f2"; g.fillRect(40, 30, w - 80, h - 30); g.fillStyle = "#c9a26b"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2, 70 + i * 50, 7, 0, 7); g.fill(); } } });
  chefHat(ch); ch.name = "baker"; return ch;
}
export const CAST = { hero, friend, coach, mom, giant, referee, mayor, teacher, grandma, baker };
// ---------- FLOAT NICO: named neighbours ----------
function mustache(ch, col = "#d9d9de") {
  const m = M(col, { roughness: 0.7 }); const g = new THREE.Group(); ch.head.add(g);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 6, 12), m); p.rotation.z = s * 1.2; p.position.set(s * 0.15, 0.52, 0.69); p.scale.z = 0.6; g.add(p); }
  return g;
}
function sunglasses(ch) {
  const g = new THREE.Group(); ch.head.add(g); const lens = M("#111318", { roughness: 0.15, metalness: 0.4 });
  for (const s of [-1, 1]) { const l = rb(0.4, 0.26, 0.05, lens, 0.08); l.position.set(s * 0.24, 0.74, 0.7); g.add(l); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.5), lens); arm.position.set(s * 0.43, 0.76, 0.46); g.add(arm); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.04), lens); br.position.set(0, 0.8, 0.71); g.add(br);
  return g;
}
export function peterson() {
  const ch = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#9a9aa2", shirtColor: "#6d4c41", sleeves: "long", pants: "#4a4f5a", shoes: "#3a2a1a", seed: 41,
    shirt: (g, w, h) => { g.fillStyle = "#e8e2d0"; g.beginPath(); g.moveTo(w / 2 - 40, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 40, 0); g.fill(); g.fillStyle = "#2a3f9e"; g.fillRect(w / 2 - 9, 8, 18, 70); g.fillStyle = "#c9a26b"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2 + 30, 110 + i * 34, 7, 0, 7); g.fill(); } } });
  mustache(ch); ch.name = "peterson"; return ch;
}
export function linda() {
  const ch = makeChar({ skin: "#f6d5b5", hair: "curly", hairColor: "#b9a6e8", lashes: true, glasses: true, shirtColor: "#ff8fb8", pants: "#6a5a8a", shoes: "#7a4a3a", seed: 43,
    shirt: (g, w, h) => { g.fillStyle = "#ffffff"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 40, 7, 0, 7); g.fill(); } g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 14, 0); g.lineTo(w / 2 - 14, h); g.moveTo(w / 2 + 14, 0); g.lineTo(w / 2 + 14, h); g.stroke(); } });
  ch.name = "linda"; return ch;
}
export function uncle() {
  const ch = makeChar({ skin: "#d9a57c", hair: "spiky", hairColor: "#3a2a1a", shirtColor: "#ff9f1c", sleeves: "short", pants: "#3c6e8f", shoes: "#ffffff", seed: 47,
    shirt: (g, w, h) => { const cols = ["#2ec4b6", "#e71d36", "#ffffff"]; for (let i = 0; i < 14; i++) { const x = (i * 71) % w, y = (i * 53) % h; g.fillStyle = cols[i % 3]; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 10, 5, a, 0, 7); g.fill(); } g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } } });
  sunglasses(ch); ch.name = "uncle"; return ch;
}
// ---------- QUIET NICO: officer, little brother, the man with the pot, cashier ----------
export function officer() {
  const ch = makeChar({ skin: "#d9a57c", hair: "short", hairColor: "#2b1a10", shirtColor: "#1d3f8a", sleeves: "short", pants: "#1b2a4a", shoes: "#111", seed: 51,
    shirt: (g, w, h) => { g.fillStyle = "#f5c542"; g.beginPath(); g.moveTo(w / 2 + 40, 40); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 12 : 26; g.lineTo(w / 2 + 52 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); g.fillStyle = "#ffffff"; g.font = "900 40px sans-serif"; g.textAlign = "center"; g.fillText("POLICE", w / 2, 170); } });
  cap(ch, "#1d3f8a"); const b = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), M("#f5c542", { metalness: 0.7, roughness: 0.3 })); b.position.set(0, 1.25, 0.69); b.rotation.x = -0.3; ch.head.add(b);
  ch.name = "officer"; return ch;
}
export function brother() {
  const ch = makeChar({ skin: "#eab48b", hair: "spiky", hairColor: "#4a2c17", shirtColor: "#ffc93c", sleeves: "long", pants: "#3c6e8f", shoes: "#1fb5a3", seed: 53,
    shirt: (g, w, h) => { g.fillStyle = "#ff7a1a"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 22 : 50; g.lineTo(w / 2 + Math.cos(a) * r, 110 + Math.sin(a) * r); } g.fill(); } });
  hoodieExtras(ch, "#ffc93c", true); ch.name = "brother"; return ch;
}
export function potMan() {
  const ch = makeChar({ skin: "#f2c8a0", hair: "short", hairColor: "#6b4a2a", shirtColor: "#7a5a3a", sleeves: "long", pants: "#3a3f4a", shoes: "#2a2a2e", seed: 57,
    shirt: (g, w, h) => { g.fillStyle = "#5c4129"; g.fillRect(w / 2 - 5, 0, 10, h); g.fillStyle = "#e8e2d0"; g.beginPath(); g.moveTo(w / 2 - 30, 0); g.lineTo(w / 2, 40); g.lineTo(w / 2 + 30, 0); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = "#d4b25a"; g.beginPath(); g.arc(w / 2 + 18, 70 + i * 45, 6, 0, 7); g.fill(); } } });
  cap(ch, "#3f6b3a"); mustache(ch, "#6b4a2a"); ch.name = "potman"; return ch;
}
export function cashier() {
  const ch = makeChar({ skin: "#b97a50", hair: "bun", hairColor: "#1b120c", lashes: true, shirtColor: "#3fa34d", sleeves: "short", pants: "#33363f", shoes: "#222", seed: 59,
    shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.font = "900 36px sans-serif"; g.textAlign = "center"; g.fillText("QUIET", w / 2, 120); g.fillText("MART", w / 2, 160); } });
  ch.name = "cashier"; return ch;
}
// ---------- BABY NICO: the giant baby (light-blue onesie with a duck, yellow curl, bib, pacifier) ----------
export function baby() {
  const ch = makeChar({ skin: "#f7d2b0", hair: "short", hairColor: "#f2c94c", shirtColor: "#8fd3ff", sleeves: "long", pants: "#8fd3ff", shoes: "#ffffff", seed: 61,
    shirt: (g, w, h) => { g.fillStyle = "#ffd23f"; g.beginPath(); g.ellipse(w / 2, 170, 46, 30, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2 + 34, 128, 22, 0, 7); g.fill(); g.fillStyle = "#ff8c1a"; g.beginPath(); g.moveTo(w / 2 + 52, 124); g.lineTo(w / 2 + 74, 132); g.lineTo(w / 2 + 52, 138); g.fill(); g.fillStyle = "#1b1b1f"; g.beginPath(); g.arc(w / 2 + 40, 122, 4, 0, 7); g.fill(); } });
  hairOf(ch).visible = false;
  const curl = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 24, Math.PI * 1.6), M("#f2c94c", { roughness: 0.6 })); curl.position.set(0, 1.32, 0.1); curl.rotation.set(0, Math.PI / 2, 0); ch.head.add(curl);
  const bib = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32, Math.PI, Math.PI), M("#ffffff", { roughness: 0.7, side: THREE.DoubleSide })); bib.position.set(0, 1.98, 0.52); ch.hips.add(bib);
  const bibR = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 8, 32, Math.PI), M("#ff8fb8")); bibR.rotation.z = Math.PI; bibR.position.set(0, 1.98, 0.53); ch.hips.add(bibR);
  const paci = new THREE.Group(); paci.position.set(0, 0.3, 0.64); ch.head.add(paci);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 24), M("#7cc6ff", { roughness: 0.35 })); shield.rotation.x = Math.PI / 2; shield.scale.set(1.25, 1, 0.8); paci.add(shield);
  const pr = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 20), M("#ff8fb8", { roughness: 0.4 })); pr.position.set(0, -0.12, 0.06); paci.add(pr);
  ch.paci = paci; ch.name = "baby"; return ch;
}
