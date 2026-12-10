// Props for QUIET NICO — every prop is built and checked alone (preview/) before being used in a set.
// The monster is an ORIGINAL design: round purple fur-ball, ONE big eye, two giant round ears (it hears everything), tiny horns.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./lib.js";

// ---------- MONSTER — ≈10.5 tall at scale 1, feet at y=0, faces +z ----------
// userData: setEye(open 0..1), setMouth(open 0..1), setT(t) (breathing + ear twitch), parts {ears, armL, armR, head}
export function monster(o = {}) {
  const baby = !!o.baby, g = new THREE.Group();
  const furC = baby ? "#b08cf2" : "#6f45c9", bellyC = baby ? "#ecdcff" : "#b9a0f2";
  const fur = M(furC, { roughness: 0.95, flatShading: true }), furS = M(furC, { roughness: 0.95 });
  const belly = M(bellyC, { roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(3, 4), fur); body.scale.set(1, 1.05, 0.9); body.position.y = 4.6; body.castShadow = true; g.add(body);
  // fur tufts: little cones along the surface (deterministic fibonacci sphere)
  const tuftG = new THREE.ConeGeometry(0.32, 0.9, 6);
  for (let i = 0; i < 90; i++) {
    const y = 1 - (i / 89) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; const n = V3(Math.cos(a) * r, y, Math.sin(a) * r);
    if (n.y < -0.55 || (n.z > 0.35 && n.y > -0.5 && n.y < 0.62 && Math.abs(n.x) < 0.6)) continue; // keep face + belly clean
    const t = new THREE.Mesh(tuftG, fur); const p = V3(n.x * 3 * 0.97, n.y * 3.15 * 0.97, n.z * 2.7 * 0.97); t.position.set(p.x, p.y + 4.6, p.z);
    t.quaternion.setFromUnitVectors(V3(0, 1, 0), n); t.castShadow = true; g.add(t);
  }
  const bel = sp(1.9, belly, 28, 20); bel.scale.set(1, 1.05, 0.4); at(bel, 0, 3.4, 2.0); g.add(bel);
  // legs + feet
  for (const s of [-1, 1]) { const l = cy(0.75, 0.85, 1.6, furS, 16); at(l, s * 1.3, 1.0, 0.2); l.castShadow = true; g.add(l); const f = sp(1.0, furS, 20, 14); f.scale.set(1, 0.5, 1.3); at(f, s * 1.35, 0.45, 0.7); f.castShadow = true; g.add(f);
    for (let k = -1; k <= 1; k++) { const c = sp(0.2, M("#f3ecd6", { roughness: 0.5 }), 10, 8); c.scale.set(1, 0.8, 1.2); at(c, s * 1.35 + k * 0.42, 0.35, 1.95); g.add(c); } }
  // arms (pivot at the shoulder)
  const arms = [];
  for (const s of [-1, 1]) { const pv = new THREE.Group(); at(pv, s * 2.7, 5.0, 0.3); g.add(pv); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 2.2, 8, 16), furS); at(a, 0, -1.5, 0); a.castShadow = true; pv.add(a); const h = sp(0.8, furS, 16, 12); at(h, 0, -2.9, 0.1); pv.add(h); pv.rotation.z = s * 0.35; arms.push(pv); }
  // ONE big eye + lid
  const eye = new THREE.Group(); at(eye, 0, 5.75, 2.05); g.add(eye);
  const ew = sp(1.25, M("#ffffff", { roughness: 0.25 }), 32, 24); ew.scale.z = 0.85; eye.add(ew);
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), M(baby ? "#4cc9f0" : "#ffcf3a", { roughness: 0.3, emissive: baby ? "#000" : "#5a3d00", emissiveIntensity: 0.4 })); at(iris, 0, 0, 1.065); eye.add(iris);
  const pup = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), M("#111", { roughness: 0.2 })); at(pup, 0, 0, 1.07); eye.add(pup);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), new THREE.MeshBasicMaterial({ color: "#ffffff" })); at(hl, 0.2, 0.22, 1.075); eye.add(hl);
  // lid: a fur half-shell that rotates down over the eye
  const lid = new THREE.Mesh(new THREE.SphereGeometry(1.36, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), furS); lid.scale.z = 0.9; eye.add(lid);
  const lash = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 8, 24, Math.PI), M("#2a1550", { roughness: 0.6 })); at(lash, 0, -0.1, 1.33, 0, 0, Math.PI); eye.add(lash);
  const brow = rb(1.9, 0.35, 0.5, M(baby ? "#7d5bc4" : "#3f2585", { roughness: 0.9 }), 0.15); at(brow, 0, 1.45, 0.75); eye.add(brow);
  // giant round ears (dish facing forward/outward)
  const ears = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group(); at(pv, s * 2.35, 7.0, -0.2); g.add(pv);
    const e = new THREE.Group(); at(e, s * 1.25, 1.2, 0); e.rotation.set(0, -s * 0.35, s * -0.25); pv.add(e);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.42, 16, 40), furS); rim.castShadow = true; e.add(rim);
    const back = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), furS); back.position.z = -0.25; back.rotation.y = Math.PI; e.add(back);
    const backF = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), furS); backF.position.z = -0.26; e.add(backF);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), M(baby ? "#ffc4dc" : "#ff8fbf", { roughness: 0.8 })); inner.position.z = -0.05; e.add(inner);
    const st = cy(0.55, 0.7, 1.4, furS, 14); at(st, s * 0.4, 0.1, -0.1, 0, 0, s * 0.9); pv.add(st);
    ears.push(pv);
  }
  // tiny curled horns
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 12), M("#f3ecd6", { roughness: 0.5 })); at(h, s * 0.9, 7.85, 0.6, 0.25, 0, -s * 0.35); h.castShadow = true; g.add(h); }
  // mouth: dark cavity + tongue + two flat teeth, opens with scale
  const mouth = new THREE.Group(); at(mouth, 0, 3.65, 2.42); g.add(mouth);
  const cav = sp(1.0, M("#3a0f2a", { roughness: 0.8 }), 28, 16); cav.scale.set(1.25, 0.5, 0.35); mouth.add(cav);
  const tg = sp(0.55, M("#ff6f9a", { roughness: 0.6 }), 20, 12); tg.scale.set(1.2, 0.4, 0.5); at(tg, 0, -0.25, 0.12); mouth.add(tg);
  const teeth = []; for (const s of [-1, 1]) { const t = rb(0.42, 0.45, 0.2, M("#ffffff", { roughness: 0.3 }), 0.08); at(t, s * 0.26, 0.28, 0.28); mouth.add(t); teeth.push(t); }
  // baby: pacifier over the mouth, eye closed
  let paci = null;
  if (baby) { paci = new THREE.Group(); at(paci, 0, 4.0, 2.7); g.add(paci); const sh = rb(1.3, 0.75, 0.2, M("#ffd23f", { roughness: 0.4 }), 0.3); paci.add(sh); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 10, 24), M("#ff5fa2", { roughness: 0.4 })); at(rg, 0, 0, 0.3); paci.add(rg); mouth.visible = false; }
  const st0 = { eye: baby ? 0 : 1, mouth: 0 };
  const apply = () => {
    lid.rotation.x = lerp(-1.65, 1.57, 1 - st0.eye); lash.visible = st0.eye < 0.12; // -PI/2: dome behind (open), +PI/2: dome over the eye (closed)
    mouth.scale.set(1 + st0.mouth * 0.15, 0.35 + st0.mouth * 1.6, 1); teeth.forEach((t) => (t.position.y = 0.28 + st0.mouth * 0.05));
  };
  g.userData = {
    setEye: (k) => { st0.eye = k; apply(); }, setMouth: (k) => { st0.mouth = k; apply(); },
    setT: (t, k = 1) => { const b = 1 + Math.sin(t * 2.0) * 0.018 * k; body.scale.set(b, 1.05 * (2 - b), 0.9 * b); ears.forEach((e, i) => (e.rotation.z = Math.sin(t * 3 + i * 2) * 0.06 * k)); },
    parts: { ears, arms, eye, mouth, paci }, baby,
  };
  apply(); return g;
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- METAL TRAY with bread rolls (≈3.2 x 2.2) — origin at its centre, bottom at y=0 ----------
export function metalTray(rolls = 5) {
  const g = new THREE.Group(); const met = M("#c9ced6", { metalness: 0.9, roughness: 0.22 });
  const base = rb(3.2, 0.08, 2.2, met, 0.03); at(base, 0, 0.04, 0); base.castShadow = true; g.add(base);
  for (const [x, z, w, d] of [[0, 1.08, 3.2, 0.06], [0, -1.08, 3.2, 0.06], [1.58, 0, 0.06, 2.2], [-1.58, 0, 0.06, 2.2]]) { const r = rb(w, 0.22, d, met, 0.02); at(r, x, 0.15, z); g.add(r); }
  const R = []; for (let i = 0; i < rolls; i++) { const b = roll(); at(b, -1.05 + (i % 3) * 1.05, 0.08, i < 3 ? -0.45 : 0.5); g.add(b); R.push(b); }
  g.userData.rolls = R; return g;
}
export function roll() {
  const g = new THREE.Group(); const m = M("#cf8a38", { roughness: 0.55 });
  const b = sp(0.42, m, 18, 12); b.scale.set(1.15, 0.7, 0.85); b.position.y = 0.28; b.castShadow = true; g.add(b);
  for (let k = -1; k <= 1; k++) { const c = sp(0.1, M("#f1d6a4", { roughness: 0.8 }), 10, 6); c.scale.set(0.45, 0.25, 2.2); at(c, k * 0.18, 0.555, 0, 0, 0.3, 0); g.add(c); }
  return g;
}
// ---------- BREAD LOAF (long, ≈2.2) ----------
export function loaf(col = "#c98a3a") {
  const g = new THREE.Group(); const b = sp(0.5, M(col, { roughness: 0.55 }), 20, 14); b.scale.set(2.2, 0.85, 0.95); b.position.y = 0.42; b.castShadow = true; g.add(b);
  for (let k = -2; k <= 2; k++) { const c = sp(0.1, M("#f1d6a4", { roughness: 0.8 }), 10, 6); c.scale.set(0.5, 0.3, 2.6 * Math.sqrt(1 - (k * 0.36 / 1.1) ** 2)); at(c, k * 0.36, 0.42 + 0.425 * Math.sqrt(1 - (k * 0.36 / 1.1) ** 2) - 0.01, 0, 0, 0.5, 0); g.add(c); }
  return g;
}

// ---------- SLAM DOOR — hinged house door 2.2 x 4.0 (hinge on its left edge, origin at the hinge bottom) ----------
export function slamDoor(col = "#c0392b") {
  const g = new THREE.Group(); const leaf = new THREE.Group(); g.add(leaf);
  const d = rb(2.2, 4.0, 0.22, M(col, { roughness: 0.45 }), 0.06); at(d, 1.1, 2.0, 0); d.castShadow = true; leaf.add(d);
  for (const [y, hh] of [[3.0, 1.2], [1.3, 1.6]]) for (const z of [0.12, -0.12]) { const p = rb(1.6, hh, 0.06, M(col, { roughness: 0.35 }), 0.03); at(p, 1.1, y, z); leaf.add(p); }
  for (const z of [0.2, -0.2]) { const k = sp(0.12, M("#d4b25a", { metalness: 0.9, roughness: 0.2 }), 12, 8); at(k, 1.9, 1.9, z); leaf.add(k); }
  g.userData.setOpen = (a) => (leaf.rotation.y = -a); return g;
}
// ---------- TUMBLEWEED (≈1.6) ----------
export function tumbleweed() {
  const g = new THREE.Group(); const m = M("#a8814f", { roughness: 0.9 });
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 6, 24), m); t.rotation.set(i * 0.9, i * 1.7, i * 0.4); t.castShadow = true; g.add(t); }
  g.position.y = 0.8; const o = new THREE.Group(); o.add(g); o.userData.ball = g; return o;
}

// ---------- BUNNY SLIPPER — covers a character shoe (shoe is 1.0 x 0.42 x 1.08); origin = shoe centre ----------
export function slipper(col = "#ff9fc8") {
  const g = new THREE.Group(); const m = M(col, { roughness: 1 }), w = M("#ffffff", { roughness: 1 });
  const b = rb(1.22, 0.62, 1.38, m, 0.28); at(b, 0, 0.06, 0.06); b.castShadow = true; g.add(b);
  const toe = sp(0.5, m, 16, 12); toe.scale.set(1.15, 0.75, 0.9); at(toe, 0, 0.18, 0.5); g.add(toe);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.55, 6, 10), m); at(e, s * 0.22, 0.75, 0.25, -0.3, 0, s * 0.25); e.castShadow = true; g.add(e); const ei = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.4, 4, 8), w); at(ei, s * 0.22, 0.76, 0.33, -0.3, 0, s * 0.25); g.add(ei);
    const eye = sp(0.06, M("#111"), 8, 6); at(eye, s * 0.17, 0.42, 0.95); g.add(eye); }
  const nose = sp(0.07, M("#ff5f8f"), 8, 6); at(nose, 0, 0.32, 1.0); g.add(nose);
  return g;
}

// ---------- PILLOW BIKE — police bicycle whose wheels are two round pillows; ≈7 long, front at +z, ground y=0 ----------
// seat top ≈ (0, 3.5, -0.6); handlebar grips ≈ (±0.9, 4.2, 1.9)
export function pillowBike() {
  const g = new THREE.Group(); const frame = M("#1d4fa8", { metalness: 0.5, roughness: 0.35 }), dark = M("#2b2f36", { metalness: 0.5, roughness: 0.4 });
  const pill = M("#ffffff", { roughness: 1, map: tex(128, 64, (c, w, h) => { c.fillStyle = "#fbfbff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#9ec5ff"; c.lineWidth = 4; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, [6, 1]) });
  const wheels = [];
  for (const z of [-2.4, 2.4]) { const wg = new THREE.Group(); at(wg, 0, 1.45, z); g.add(wg); const t = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.42, 16, 32), pill); t.rotation.y = Math.PI / 2; t.scale.set(1, 1, 1.25); t.castShadow = true; wg.add(t); const hub = cy(0.18, 0.18, 0.5, dark, 12); hub.rotation.z = Math.PI / 2; wg.add(hub); for (let k = 0; k < 6; k++) { const s = cy(0.03, 0.03, 1.3, dark, 6); s.rotation.x = (k / 6) * Math.PI; s.position.set(0, 0, 0); s.geometry.translate(0, 0, 0); wg.add(s); } wheels.push(wg); }
  const tube = (a, b, r = 0.09) => { const d = b.clone().sub(a); const m = cy(r, r, d.length(), frame, 10); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };
  const rear = V3(0, 1.45, -2.4), front = V3(0, 1.45, 2.4), bb = V3(0, 1.2, -0.2), seatP = V3(0, 3.2, -0.7), head = V3(0, 3.4, 1.6);
  tube(rear, bb); tube(bb, seatP); tube(seatP, rear); tube(bb, head, 0.11); tube(seatP.clone().add(V3(0, -0.2, 0.1)), head, 0.11); tube(head, front);
  const bar = cy(0.07, 0.07, 1.9, dark, 10); at(bar, 0, 4.1, 1.85, 0, 0, Math.PI / 2); g.add(bar); tube(head, V3(0, 4.1, 1.85), 0.08);
  for (const s of [-1, 1]) { const gr = cy(0.11, 0.11, 0.4, M("#111"), 10); at(gr, s * 0.9, 4.1, 1.85, 0, 0, Math.PI / 2); g.add(gr); }
  const seat = rb(0.7, 0.2, 1.1, M("#111", { roughness: 0.6 }), 0.08); at(seat, 0, 3.35, -0.75); g.add(seat);
  // POLICE plate + light
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), M("#fff", { map: tex(256, 100, (c, w, h) => { c.fillStyle = "#1d4fa8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 64px Montserrat, Arial, sans-serif"; c.textAlign = "center"; c.fillText("POLICE", w / 2, 74); }) })); at(pl, 0, 3.0, 2.05); g.add(pl);
  const lt = sp(0.18, M("#3a7bff", { emissive: "#3a7bff", emissiveIntensity: 1.5 }), 12, 8); at(lt, 0, 4.4, 1.85); g.add(lt);
  g.userData.setT = (t) => wheels.forEach((w) => (w.rotation.x = t * 3));
  return g;
}

// ---------- RUBBER TABLEWARE ----------
export function rubberPlate(col = "#ff5fa2") {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.55 });
  const p = cy(1.25, 0.95, 0.16, m, 32); p.position.y = 0.08; p.castShadow = true; g.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 8, 32), m); rim.rotation.x = Math.PI / 2; rim.position.y = 0.17; g.add(rim);
  g.userData.setWob = (t, k) => { g.scale.set(1 + Math.sin(t * 30) * 0.12 * k, 1, 1 - Math.sin(t * 30) * 0.12 * k); };
  return g;
}
export function rubberFork(col = "#4cc9f0") {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.55 });
  const h = rb(0.28, 0.12, 1.5, m, 0.05); at(h, 0, 0.06, -0.6); g.add(h);
  const neck = rb(0.44, 0.12, 0.35, m, 0.05); at(neck, 0, 0.06, 0.25); g.add(neck);
  for (const x of [-0.15, 0, 0.15]) { const t = rb(0.09, 0.1, 0.55, m, 0.04); at(t, x, 0.06, 0.65); g.add(t); }
  return g;
}
export function rubberCup(col = "#ffd23f") { const g = new THREE.Group(); const c = cy(0.5, 0.4, 1.0, M(col, { roughness: 0.55 }), 20); c.position.y = 0.5; c.castShadow = true; g.add(c); return g; }

// ---------- METAL POT (≈1.6 wide incl. handles, 1.1 tall) — origin at the bottom centre ----------
export function metalPot() {
  const g = new THREE.Group(); const met = M("#d5d9e0", { metalness: 0.95, roughness: 0.18 });
  const body = cy(0.62, 0.58, 0.9, met, 32); body.position.y = 0.45; body.castShadow = true; g.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 32), met); rim.rotation.x = Math.PI / 2; rim.position.y = 0.9; g.add(rim);
  const inside = new THREE.Mesh(new THREE.CircleGeometry(0.58, 32), M("#7d838c", { metalness: 0.8, roughness: 0.3 })); inside.rotation.x = -Math.PI / 2; inside.position.y = 0.6; g.add(inside);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 16, Math.PI), M("#2b2f36", { roughness: 0.5 })); at(h, s * 0.7, 0.72, 0, 0, 0, s * -Math.PI / 2); g.add(h); }
  return g;
}
// ---------- SHOPPING BAG (green cloth, ≈1.6 x 1.8) — setRip(k): the bottom tears open (0..1) ----------
export function shopBag() {
  const g = new THREE.Group(); const m = M("#3fa34d", { roughness: 0.9, side: THREE.DoubleSide }), m2 = M("#2f8a3c", { roughness: 0.9, side: THREE.DoubleSide });
  const halves = [];
  for (const s of [-1, 1]) { const h = new THREE.Group(); at(h, s * 0.8, 1.8, 0); g.add(h); const f = rb(0.8, 1.8, 0.7, m, 0.05); at(f, -s * 0.4, -0.9, 0); f.castShadow = true; h.add(f); halves.push(h);
    const tear = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.25), M("#fff", { map: tex(64, 32, (c, w, hh) => { c.fillStyle = "#3fa34d"; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 8) c.lineTo(x, (x / 8) % 2 ? hh : 8); c.lineTo(w, 0); c.fill(); }), transparent: true, side: THREE.DoubleSide })); at(tear, -s * 0.4, -1.9, 0.36); h.add(tear); tear.visible = false; h.userData.tear = tear; }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 20, Math.PI), m2); at(handle, 0, 1.8, 0); g.add(handle);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), M("#fff", { map: tex(128, 64, (c, w, h) => { c.fillStyle = "#3fa34d"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 26px Montserrat, Arial"; c.textAlign = "center"; c.fillText("QUIET", w / 2, 28); c.fillText("MART", w / 2, 56); }), transparent: true })); at(lbl, 0, 1.1, 0.37); g.add(lbl);
  g.userData.setRip = (k) => { halves.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.z = -s * k * 0.45; h.userData.tear.visible = k > 0.02; }); lbl.visible = k < 0.05; };
  return g;
}

// ---------- SUPERMARKET SHELF — double-sided gondola L x 6 x 2.6, products on 4 levels (seed) ----------
export function shelf(L = 10, seed = 1) {
  const g = new THREE.Group(); const metal = M("#e9edf2", { roughness: 0.5, metalness: 0.2 });
  const back = bx(L, 6, 0.2, metal); at(back, 0, 3.4, 0); g.add(back);
  const base = rb(L, 0.5, 2.6, M("#3a4a5a", { roughness: 0.6 }), 0.05); at(base, 0, 0.25, 0); g.add(base);
  const cap = rb(L + 0.2, 0.25, 2.7, M("#3fa34d", { roughness: 0.6 }), 0.05); at(cap, 0, 6.5, 0); g.add(cap);
  for (const x of [-L / 2, L / 2]) { const e = bx(0.2, 6.3, 2.6, metal); at(e, x, 3.2, 0); g.add(e); }
  let s = seed * 97 + 13; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const cols = ["#e53935", "#fdd835", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa", "#ec407a", "#00acc1", "#ffffff"];
  for (const side of [-1, 1]) for (let lv = 0; lv < 4; lv++) {
    const y = 0.5 + lv * 1.5; const sh = rb(L - 0.1, 0.1, 1.1, metal, 0.02); at(sh, 0, y, side * 0.7); g.add(sh);
    const tag = bx(L - 0.1, 0.18, 0.04, M("#ffffff")); at(tag, 0, y - 0.05, side * 1.27); g.add(tag);
    let x = -L / 2 + 0.35;
    while (x < L / 2 - 0.6) {
      const kind = r(), col = cols[Math.floor(r() * cols.length)], m = M(col, { roughness: 0.5 });
      let w, o;
      if (kind < 0.45) { w = 0.6 + r() * 0.3; const h = 0.8 + r() * 0.45; o = rb(w, h, 0.7, m, 0.04); o.position.y = y + 0.05 + h / 2; const st = bx(w * 0.8, h * 0.3, 0.02, M("#ffffff", { roughness: 0.6 })); st.position.set(0, 0, 0.36 * side); o.add(st); }
      else if (kind < 0.8) { w = 0.5; const h = 0.6 + r() * 0.3; o = cy(0.24, 0.24, h, m, 16); o.position.y = y + 0.05 + h / 2; const lb = cy(0.245, 0.245, h * 0.45, M("#ffffff", { roughness: 0.6 }), 16); o.add(lb); }
      else { w = 0.55; const h = 1.0 + r() * 0.2; o = cy(0.2, 0.25, h, m, 16); o.position.y = y + 0.05 + h / 2; const nk = cy(0.08, 0.12, 0.3, m, 10); nk.position.y = h / 2 + 0.15; o.add(nk); }
      o.position.x = x + w / 2; o.position.z = side * 0.75; o.castShadow = true; g.add(o); x += w + 0.08;
    }
  }
  return g;
}
// ---------- CHECKOUT — counter with belt + register, ≈7 long, cashier side at -z ----------
export function checkout() {
  const g = new THREE.Group();
  const c = rb(7, 2.6, 2.2, M("#2f8a3c", { roughness: 0.55 }), 0.08); at(c, 0, 1.3, 0); c.castShadow = true; g.add(c);
  const top = rb(7.2, 0.15, 2.4, M("#e9edf2", { roughness: 0.4 }), 0.04); at(top, 0, 2.67, 0); g.add(top);
  const belt = bx(4.2, 0.06, 1.4, M("#222", { roughness: 0.7 })); at(belt, -1.2, 2.78, 0.2); g.add(belt);
  const reg = rb(1.4, 0.9, 1.2, M("#3a3f47", { roughness: 0.5 }), 0.08); at(reg, 2.4, 3.2, -0.3); g.add(reg);
  const scr = rb(1.0, 0.7, 0.12, M("#1b1f26"), 0.04); at(scr, 2.4, 4.05, -0.4, -0.25, 0, 0); g.add(scr);
  const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.55), M("#7fe0ff", { emissive: "#3fb8e0", emissiveIntensity: 0.8 })); at(s2, 2.4, 4.06, -0.33, -0.25, 0, 0); g.add(s2);
  return g;
}
// ---------- SIGN — rectangular store sign / prohibition sign ----------
export function storeSign(text = "QUIET MART", bg = "#3fa34d", ink = "#ffffff", w = 12, h = 2.2) {
  const g = new THREE.Group(); const b = rb(w, h, 0.3, M(bg, { roughness: 0.5 }), 0.1); g.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, h - 0.3), M("#fff", { map: tex(1024, Math.round(1024 * (h - 0.3) / (w - 0.3)), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = ink; c.font = `900 ${Math.round(H * 0.62)}px Montserrat, Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, W / 2, H / 2 + 4); }), roughness: 0.5 })); f.position.z = 0.16; g.add(f);
  return g;
}
export function noMetalSign() {
  const g = new THREE.Group(); const post = cy(0.08, 0.08, 5, M("#7d858f", { metalness: 0.6, roughness: 0.4 }), 10); at(post, 0, 2.5, 0); g.add(post);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), M("#fff", { map: tex(256, 256, (c, w, h) => {
    c.fillStyle = "#fff"; c.fillRect(0, 0, w, h);
    // pot icon
    c.fillStyle = "#555"; c.fillRect(78, 104, 100, 70); c.fillRect(64, 98, 128, 12); c.fillRect(44, 112, 34, 10); c.fillRect(178, 112, 34, 10);
    c.font = "900 30px Montserrat, Arial"; c.textAlign = "center"; c.fillStyle = "#111"; c.fillText("NO METAL", 128, 214);
    c.strokeStyle = "#e53935"; c.lineWidth = 22; c.beginPath(); c.arc(128, 128, 114, 0, 7); c.stroke(); c.beginPath(); c.moveTo(48, 48); c.lineTo(208, 208); c.stroke();
  }) })); at(face, 0, 5.2, 0.1); g.add(face); const rear = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), M("#c9ced6")); at(rear, 0, 5.2, 0.02, 0, Math.PI, 0); g.add(rear);
  return g;
}
// ---------- CEILING LIGHT PANEL (on/off) ----------
export function lightPanel() {
  const m = M("#ffffff", { emissive: "#fff8e8", emissiveIntensity: 1.0, roughness: 0.4 });
  const p = rb(6, 0.2, 1.2, m, 0.05); p.userData.setOn = (on) => { m.emissiveIntensity = on ? 1.0 : 0.0; m.color.set(on ? "#ffffff" : "#8a8f99"); }; return p;
}
// ---------- MUSIC NOTE (♪, flat, glowing) ----------
export function note(col = "#fff4b0") {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, side: THREE.DoubleSide });
  const head = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), m); head.scale.set(1.25, 0.9, 1); g.add(head);
  const stem = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 1.3), m); stem.position.set(0.33, 0.62, 0); g.add(stem);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.16), m); flag.position.set(0.52, 1.18, 0); flag.rotation.z = -0.5; g.add(flag);
  return g;
}
// ---------- GIANT BABY BOTTLE (≈2.6 tall) ----------
export function babyBottle() {
  const g = new THREE.Group(); const b = cy(0.55, 0.55, 1.8, M("#f4fbff", { roughness: 0.15, transparent: true, opacity: 0.85 }), 24); b.position.y = 0.9; g.add(b);
  const milk = cy(0.5, 0.5, 1.3, M("#ffffff", { roughness: 0.5 }), 24); milk.position.y = 0.7; g.add(milk);
  const ring = cy(0.6, 0.6, 0.3, M("#ff9fc8", { roughness: 0.4 }), 24); ring.position.y = 1.9; g.add(ring);
  const tt = sp(0.2, M("#ffd9a8", { roughness: 0.5 }), 16, 12); tt.scale.y = 1.6; tt.position.y = 2.25; g.add(tt);
  return g;
}
// ---------- BLANKET (quilt) for the baby monster, w x d ----------
export function blanket(w = 18, d = 14) {
  const m = M("#fff", { map: tex(256, 256, (c, W, H) => { const cols = ["#ffd1e8", "#cfe9ff", "#fff4b0", "#d8f5d0"]; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = cols[(i + j) % 4]; c.fillRect(i * 32, j * 32, 32, 32); } c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); } }), roughness: 0.95 });
  const b = rb(w, 0.25, d, m, 0.1); b.position.y = 0.12; b.receiveShadow = true; return b;
}
// ---------- HILL (rolling green mound) ----------
export function hill(r = 20, h = 6, col = "#5fb240") { const m = sp(1, M(col, { roughness: 0.95 }), 40, 20); m.scale.set(r, h, r * 0.8); m.receiveShadow = true; return m; }

// preview helpers
export function _monsterMouth() { const m = monster(); m.userData.setMouth(1); return m; }
export function _monsterBlink() { const m = monster(); m.userData.setEye(0.3); return m; }
export function _baby() { return monster({ baby: true }); }
export function _bagRip() { const b = shopBag(); b.userData.setRip(1); return b; }
export function _doorOpen() { const d = slamDoor(); d.userData.setOpen(1.3); return d; }
