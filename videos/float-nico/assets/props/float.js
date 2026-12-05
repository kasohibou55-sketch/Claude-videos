// FLOAT NICO props — breakfast things (all sit on y = 0, units = studs; an adult R6 is 5.3 tall)
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./lib.js";

const pancakeTop = (bite) => tex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "#d9903c"); gr.addColorStop(0.7, "#c97a2a"); gr.addColorStop(0.92, "#e8b265"); gr.addColorStop(1, "#f0c47c");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = "rgba(110,55,10,0.25)"; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(30 + r() * 196, 30 + r() * 196, 1 + r() * 3, 0, 7); g.fill(); }
});
// one pancake disc; bite = a round bite taken out of the rim (Shape + extrude)
function pancakeDisc(R, H, bite = false) {
  const sh = new THREE.Shape();
  if (!bite) sh.absarc(0, 0, R, 0, Math.PI * 2, false);
  else {
    const br = R * 0.32, bx0 = R * 0.95, a0 = Math.asin(br / (R * 1.02)) * 1.2;
    sh.absarc(0, 0, R, a0, Math.PI * 2 - a0, false);
    sh.absarc(bx0, 0, br, Math.PI + 0.9, Math.PI - 0.9, true);
  }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelThickness: H * 0.35, bevelSize: H * 0.4, bevelSegments: 4, curveSegments: 40 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, H * 0.35, 0);
  // UVs from x/z so the top texture maps as a disc
  const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * R), 0.5 - p.getZ(i) / (2 * R));
  const m = new THREE.Mesh(geo, M("#ffffff", { map: pancakeTop(bite), roughness: 0.75 })); m.castShadow = m.receiveShadow = true; return m;
}
function butter(s = 1) { const b = rb(0.5 * s, 0.22 * s, 0.5 * s, M("#ffe27a", { roughness: 0.35 }), 0.05 * s); b.rotation.y = 0.5; return b; }
function syrupDrips(g, R, y, n = 6, s = 1) {
  const sm = M("#8a3e0c", { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 });
  const pool = cy(R * 0.62, R * 0.62, 0.04 * s, sm, 32); at(pool, 0, y + 0.02, 0); g.add(pool);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3, len = (0.35 + (i % 3) * 0.2) * s; const d = cy(0.07 * s, 0.05 * s, len, sm, 8); at(d, Math.cos(a) * R * 1.01, y - len / 2 + 0.02, Math.sin(a) * R * 1.01); g.add(d); const tip = sp(0.075 * s, sm, 10, 8); at(tip, Math.cos(a) * R * 1.01, y - len + 0.02, Math.sin(a) * R * 1.01); g.add(tip); }
}
export function plate(R = 1.4, col = "#ffffff") {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.25 });
  const base = cy(R * 0.75, R * 0.6, 0.08, m, 40); at(base, 0, 0.04, 0); g.add(base);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.75, 0.14, 40, 1, true), M(col, { roughness: 0.25, side: THREE.DoubleSide })); at(rim, 0, 0.13, 0); g.add(rim);
  const band = new THREE.Mesh(new THREE.TorusGeometry(R * 0.93, 0.025, 6, 48), M("#4a90d9", { roughness: 0.3 })); band.rotation.x = Math.PI / 2; band.position.y = 0.19; g.add(band);
  return g;
}
// stack of pancakes on a plate with butter + syrup
export function pancakeStack(n = 5, R = 1.0) {
  const g = new THREE.Group(); const pl = plate(R * 1.45); g.add(pl);
  const H = 0.16; let y = 0.12;
  for (let i = 0; i < n; i++) { const d = pancakeDisc(R * (1 - (i % 2) * 0.03), H); d.position.y = y; d.rotation.y = i * 0.7; g.add(d); y += H * 1.62; }
  syrupDrips(g, R * 0.98, y, 7, 1); const b = butter(1); at(b, 0, y + 0.13, 0, 0, 0.5); g.add(b);
  g.userData.top = y; return g;
}
// one BIG pancake (frisbee), centre at y = 0; bite: true shows a bite taken
export function bigPancake(R = 1.6, bite = false) {
  const g = new THREE.Group(); const d = pancakeDisc(R, 0.22, bite); d.position.y = -0.18; g.add(d);
  const b = butter(1.2); at(b, -R * 0.2, 0.25, -R * 0.1, 0, 0.5); g.add(b);
  const sm = M("#8a3e0c", { roughness: 0.15, transparent: true, opacity: 0.9 }); const pool = cy(R * 0.45, R * 0.45, 0.03, sm, 32); at(pool, -R * 0.15, 0.15, 0); g.add(pool);
  return g;
}
export function toast() {
  const g = new THREE.Group(); const pl = plate(1.2); g.add(pl);
  const sh = new THREE.Shape(); sh.moveTo(-0.7, -0.75); sh.lineTo(0.7, -0.75); sh.lineTo(0.7, 0.35); sh.absarc(0.38, 0.4, 0.34, 0, Math.PI * 0.95); sh.absarc(-0.38, 0.4, 0.34, Math.PI * 0.05, Math.PI); sh.lineTo(-0.7, -0.75);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 3 });
  const crust = M("#a8632a", { roughness: 0.8 }); const face = M("#f0c27a", { roughness: 0.85, map: tex(128, 128, (c, w, h) => { c.fillStyle = "#f0c27a"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(160,90,30,0.25)"; for (let i = 0; i < 90; i++) c.fillRect((i * 37) % w, (i * 53) % h, 3, 3); }) });
  const t = new THREE.Mesh(geo, [face, crust]); t.castShadow = true; t.rotation.x = -Math.PI / 2 + 0.0; t.position.set(0, 0.2, 0.1); t.scale.setScalar(0.95); g.add(t);
  const bt = butter(0.8); at(bt, 0.1, 0.55, 0, 0, 0.3); g.add(bt);
  return g;
}
export function mug(col = "#d62d20") {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 1.0, 32, 1, true), M(col, { roughness: 0.3, side: THREE.DoubleSide })); at(body, 0, 0.5, 0); body.castShadow = true; g.add(body);
  const bot = cy(0.4, 0.4, 0.06, m, 32); at(bot, 0, 0.03, 0); g.add(bot);
  const coffee = cy(0.42, 0.42, 0.04, M("#3b2112", { roughness: 0.2 }), 32); at(coffee, 0, 0.86, 0); g.add(coffee);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 20, Math.PI * 1.3), m); at(h, 0.48, 0.52, 0, 0, 0, -Math.PI * 0.65); g.add(h);
  // steam
  const st = M("#ffffff", { transparent: true, opacity: 0.35, roughness: 1, depthWrite: false }); g.userData.steam = [];
  for (let i = 0; i < 3; i++) { const p = sp(0.08 + i * 0.02, st, 12, 8); p.castShadow = false; at(p, Math.sin(i * 2) * 0.12, 1.15 + i * 0.32, 0); g.add(p); g.userData.steam.push(p); }
  g.userData.setT = (t) => g.userData.steam.forEach((p, i) => { p.position.y = 1.1 + ((t * 0.6 + i / 3) % 1) * 1.0; p.position.x = Math.sin(t * 3 + i * 2) * 0.12; p.material.opacity = 0.35 * (1 - ((t * 0.6 + i / 3) % 1)); });
  return g;
}
export function cerealBowl() {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M("#3b82f6", { roughness: 0.3, side: THREE.DoubleSide })); bowl.scale.y = 0.75; at(bowl, 0, 0.7, 0); bowl.castShadow = true; g.add(bowl);
  const foot = cy(0.4, 0.45, 0.08, M("#3b82f6", { roughness: 0.3 }), 24); at(foot, 0, 0.04, 0); g.add(foot);
  const milk = cy(0.84, 0.84, 0.04, M("#f8f6ee", { roughness: 0.3 }), 32); at(milk, 0, 0.6, 0); g.add(milk);
  const cols = ["#ff7a1a", "#ffd23f", "#e63946", "#43a047", "#8e24aa"];
  for (let i = 0; i < 22; i++) { const a = i * 2.399, r = 0.15 + ((i * 7) % 10) / 15; const o = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 8, 14), M(cols[i % 5], { roughness: 0.6 })); at(o, Math.cos(a) * r * 0.8, 0.65, Math.sin(a) * r * 0.8, Math.PI / 2 + (i % 3) * 0.3, 0, i); g.add(o); }
  const spoon = rb(0.14, 0.05, 1.5, M("#c9ced6", { metalness: 0.9, roughness: 0.2 }), 0.02); at(spoon, 0.35, 0.95, 0.1, -0.5, 0.4, 0); g.add(spoon);
  return g;
}
// twin-bell alarm clock; setTime(h, m); ring(t) shakes it
export function alarmClock(col = "#e63946") {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); const m = M(col, { roughness: 0.3, metalness: 0.2 });
  const drum = cy(0.75, 0.75, 0.5, m, 40); drum.rotation.x = Math.PI / 2; drum.position.y = 1.0; body.add(drum);
  const c = document.createElement("canvas"); c.width = c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.66, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 })); face.position.set(0, 1.0, 0.26); body.add(face);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 10, 40), M("#c9ced6", { metalness: 0.8, roughness: 0.25 })); ring.position.set(0, 1.0, 0.27); body.add(ring);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M("#c9ced6", { metalness: 0.85, roughness: 0.2 })); at(b, s * 0.48, 1.68, 0, 0, 0, -s * 0.5); body.add(b); const leg = cy(0.06, 0.09, 0.4, M("#c9ced6", { metalness: 0.8, roughness: 0.3 }), 10); at(leg, s * 0.45, 0.2, 0, 0, 0, s * 0.35); body.add(leg); }
  const hammer = cy(0.03, 0.03, 0.4, M("#c9ced6", { metalness: 0.8 }), 8); at(hammer, 0, 1.85, 0); body.add(hammer);
  g.userData.setTime = (h, mn) => { const x = c.getContext("2d"); x.fillStyle = "#fffdf5"; x.fillRect(0, 0, 256, 256); x.fillStyle = "#222"; x.font = "bold 34px Montserrat, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
    x.lineCap = "round"; const ha = ((h % 12) + mn / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = mn / 60 * Math.PI * 2 - Math.PI / 2;
    x.strokeStyle = "#222"; x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(ha) * 52, 128 + Math.sin(ha) * 52); x.stroke();
    x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(ma) * 78, 128 + Math.sin(ma) * 78); x.stroke(); x.fillStyle = "#e63946"; x.beginPath(); x.arc(128, 128, 9, 0, 7); x.fill(); t.needsUpdate = true; };
  g.userData.setTime(8, 50);
  g.userData.ring = (t, k = 1) => { body.rotation.z = Math.sin(t * 60) * 0.08 * k; body.position.y = Math.abs(Math.sin(t * 30)) * 0.05 * k; };
  return g;
}
// preview helpers
export function _pancakeBite() { return bigPancake(1.6, true); }
export function _bigPancake() { return bigPancake(1.6, false); }
