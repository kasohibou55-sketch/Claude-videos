// Props for BORED NICO — every prop is built and checked alone (preview/) before being used in a set.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./lib.js";
export { cloud, umbrella, boat, floodWater, ripples, rainBox } from "./rain.js";

// ---------- PAPER BOAT — folded paper boat ≈1.6 long, 1.1 tall, floats with y=0 at the waterline ----------
export function paperBoat(col = "#ffffff", line = "#2b59c3") {
  const g = new THREE.Group();
  const t = tex(256, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = line; c.globalAlpha = 0.35; c.lineWidth = 3; for (let y = 20; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
  const m = M("#ffffff", { map: t, roughness: 0.8, side: THREE.DoubleSide });
  // hull: trapezoid prism (wide top, narrow bottom)
  const s = new THREE.Shape(); s.moveTo(-0.8, 0.35); s.lineTo(-0.45, -0.12); s.lineTo(0.45, -0.12); s.lineTo(0.8, 0.35); s.lineTo(-0.8, 0.35);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }), m); hull.position.z = -0.25; hull.castShadow = true; g.add(hull);
  // sail: triangle prism in the middle
  const tr = new THREE.Shape(); tr.moveTo(-0.5, 0.35); tr.lineTo(0, 1.15); tr.lineTo(0.5, 0.35); tr.lineTo(-0.5, 0.35);
  const sail = new THREE.Mesh(new THREE.ExtrudeGeometry(tr, { depth: 0.16, bevelEnabled: false }), m); sail.position.z = -0.08; sail.castShadow = true; g.add(sail);
  g.userData.setT = (tt, k = 1) => { g.rotation.z = Math.sin(tt * 3.1) * 0.08 * k; g.rotation.x = Math.sin(tt * 2.3) * 0.06 * k; };
  return g;
}

// ---------- BUS STOP — post with round BUS sign + small bench (≈5.6 tall) ----------
export function busStop() {
  const g = new THREE.Group();
  const post = cy(0.09, 0.09, 5.2, M("#7d858f", { metalness: 0.6, roughness: 0.4 }), 10); at(post, 0, 2.6, 0); g.add(post);
  const sign = cy(0.75, 0.75, 0.08, M("#1d6fd8"), 32); at(sign, 0, 5.0, 0.12, Math.PI / 2, 0, 0); g.add(sign);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), M("#ffffff", { map: tex(256, 256, (c, w, h) => { c.fillStyle = "#1d6fd8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = "#1d6fd8"; c.font = "900 84px Montserrat, Arial, sans-serif"; c.textAlign = "center"; c.fillText("BUS", 128, 158); }) }));
  at(face, 0, 5.0, 0.17); g.add(face); const rear = face.clone(); at(rear, 0, 5.0, 0.07, 0, Math.PI, 0); g.add(rear);
  const wood = M("#2b59c3", { roughness: 0.6 }), leg = M("#4b5058", { metalness: 0.5 });
  const seat = rb(3.2, 0.18, 0.9, wood, 0.05); at(seat, 1.9, 1.2, 0.5); g.add(seat);
  const back = rb(3.2, 0.7, 0.14, wood, 0.05); at(back, 1.9, 1.85, 0.05); g.add(back);
  for (const x of [0.6, 3.2]) { const l = bx(0.12, 1.2, 0.8, leg); at(l, x, 0.6, 0.5); g.add(l); }
  return g;
}

// ---------- LIGHTNING BOLT — zigzag, ≈5 tall, glowing yellow; origin at the top ----------
export function lightning() {
  const s = new THREE.Shape();
  const P = [[0.2, 0], [0.9, 0], [0.35, -2.0], [1.0, -2.0], [-0.4, -5.0], [0.05, -2.6], [-0.6, -2.6], [0.2, 0]];
  s.moveTo(P[0][0], P[0][1]); for (const p of P.slice(1)) s.lineTo(p[0], p[1]);
  const m = new THREE.MeshBasicMaterial({ color: "#ffe600", toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 1 }), m);
  const g = new THREE.Group(); g.add(mesh); mesh.position.z = -0.09;
  g.userData.flash = (t) => { const on = (Math.floor(t * 9) % 3) !== 2; g.visible = on; };
  return g;
}

// ---------- PUDDLE — flat blue disc (r) at y=0.02 ----------
export function puddle(r = 1.4) {
  const m = new THREE.MeshStandardMaterial({ color: "#6fb4e0", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85 });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(r, 32), m); mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.03; mesh.scale.set(1, 0.7, 1); mesh.receiveShadow = true;
  const g = new THREE.Group(); g.add(mesh); return g;
}

// ---------- GIANT FLOWER — stem + leaves + petals + centre (≈ h tall) ----------
export function bigFlower(col = "#ff5fa2", h = 4.5) {
  const g = new THREE.Group(); const green = M("#3fa34d", { roughness: 0.7 });
  const st = cy(0.12, 0.16, h, green, 10); at(st, 0, h / 2, 0); g.add(st);
  for (const [y, s] of [[h * 0.35, 1], [h * 0.6, -1]]) { const lf = sp(0.5, green, 16, 10); lf.scale.set(1.4, 0.25, 0.6); at(lf, s * 0.55, y, 0, 0, 0, s * 0.5); g.add(lf); }
  const head = new THREE.Group(); at(head, 0, h, 0.05); g.add(head);
  const pm = M(col, { roughness: 0.6 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const p = sp(0.42, pm, 16, 10); p.scale.set(1, 0.55, 0.35); at(p, Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0, 0, 0, a); head.add(p); }
  const c = sp(0.38, M("#ffd23f", { roughness: 0.6 }), 16, 12); c.scale.z = 0.6; at(c, 0, 0, 0.12); head.add(c);
  return g;
}

// preview helpers
export function _cloudStorm() { const c = cloud({ dark: 0.8 }); c.userData.set(0.5, { dark: 0.8, rain: 1, mood: "storm" }); return c; }
export function _cloudSmall() { const c = cloud(); c.scale.setScalar(0.45); c.userData.set(0.5, { rain: 0.8 }); return c; }
import { cloud } from "./rain.js";
