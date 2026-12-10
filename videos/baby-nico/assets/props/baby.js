// Props for BABY NICO — "In this town, if the giant baby cries… we all get wet". Every prop is checked alone (preview/) first.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./lib.js";

// ---------- FLYING STROLLER — built around a scale-1 seated character (hips at y 2.3, facing +z, legs forward).
// Scale the group with the baby. Tub x ±2.4, z -1.1..3.0, walls up to y 3.6; wheels on y=0; two rotors on the hood.
// userData.SEAT = hips height; userData.spin(t) turns the rotors.
export function stroller(col = "#7cc6ff") {
  const g = new THREE.Group();
  const body = M(col, { roughness: 0.45 }), trim = M("#ffffff", { roughness: 0.4 }), dark = M("#2a2f3a", { roughness: 0.5 }), chrome = M("#d8dde6", { metalness: 0.8, roughness: 0.25 });
  const dots = tex(256, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 6, 0, 7); c.fill(); } });
  const wallM = M("#ffffff", { map: dots, roughness: 0.45 });
  const y0 = 1.7, y1 = 3.6, x0 = 2.4, z0 = -1.1, z1 = 3.0, t = 0.25;
  const floor = rb(2 * x0, 0.3, z1 - z0, body, 0.12); at(floor, 0, y0, (z0 + z1) / 2); g.add(floor);
  for (const s of [-1, 1]) { const w = rb(t, y1 - y0, z1 - z0, wallM, 0.1); at(w, s * (x0 - t / 2), (y0 + y1) / 2, (z0 + z1) / 2); g.add(w); }
  const back = rb(2 * x0, y1 - y0, t, wallM, 0.1); at(back, 0, (y0 + y1) / 2, z0 + t / 2); g.add(back);
  const front = rb(2 * x0, y1 - y0, t, wallM, 0.1); at(front, 0, (y0 + y1) / 2, z1 - t / 2); g.add(front);
  // white rim on top of the walls
  for (const s of [-1, 1]) { const r = rb(t + 0.12, 0.18, z1 - z0 + 0.12, trim, 0.08); at(r, s * (x0 - t / 2), y1 + 0.05, (z0 + z1) / 2); g.add(r); }
  for (const z of [z0 + t / 2, z1 - t / 2]) { const r = rb(2 * x0 + 0.12, 0.18, t + 0.12, trim, 0.08); at(r, 0, y1 + 0.05, z); g.add(r); }
  // hood behind the head (half dome over the back)
  const hood = new THREE.Mesh(new THREE.SphereGeometry(2.45, 36, 16, Math.PI, Math.PI, 0, Math.PI / 2), M(col, { roughness: 0.5, side: THREE.DoubleSide })); hood.scale.set(1, 1.05, 0.75); at(hood, 0, y1, z0 + 0.4); hood.castShadow = true; g.add(hood);
  const hr = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.1, 8, 40, Math.PI), trim); hr.scale.set(1, 1.05, 1); at(hr, 0, y1, z0 + 0.4); g.add(hr);
  // wheels + axles
  for (const s of [-1, 1]) for (const z of [-0.4, 2.3]) {
    const wh = new THREE.Group(); at(wh, s * (x0 + 0.35), 0.85, z); g.add(wh);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.2, 12, 28), dark); tire.rotation.y = Math.PI / 2; wh.add(tire);
    const hub = cy(0.32, 0.32, 0.3, chrome, 20); hub.rotation.z = Math.PI / 2; wh.add(hub);
    for (let k = 0; k < 6; k++) { const sp_ = bx(0.06, 1.2, 0.06, chrome); sp_.rotation.x = (k / 6) * Math.PI; wh.add(sp_); }
  }
  for (const z of [-0.4, 2.3]) { const ax = cy(0.07, 0.07, 2 * x0 + 0.7, chrome, 10); at(ax, 0, 0.85, z, 0, 0, Math.PI / 2); g.add(ax); }
  for (const s of [-1, 1]) { const leg = cy(0.07, 0.07, 1.0, chrome, 10); at(leg, s * 1.6, 1.25, 0.95); g.add(leg); }
  // handle bar at the back
  for (const s of [-1, 1]) { const h = cy(0.08, 0.08, 2.6, chrome, 10); at(h, s * 1.8, y1 + 0.6, z0 - 0.8, -0.75, 0, 0); g.add(h); }
  const grip = cy(0.14, 0.14, 3.9, M("#2a2f3a", { roughness: 0.7 }), 14); at(grip, 0, y1 + 1.55, z0 - 1.65, 0, 0, Math.PI / 2); g.add(grip);
  // two rotors on top of the hood (it flies!)
  const rotors = [];
  for (const s of [-1, 1]) {
    const pole = cy(0.08, 0.08, 1.3, chrome, 10); at(pole, s * 1.3, y1 + 2.7, z0 - 0.1); g.add(pole);
    const rot = new THREE.Group(); at(rot, s * 1.3, y1 + 3.35, z0 - 0.1); g.add(rot); rotors.push(rot);
    const hubR = sp(0.2, M("#ff7a1a")); rot.add(hubR);
    for (let k = 0; k < 3; k++) { const bl = rb(1.9, 0.06, 0.34, M("#ffd23f", { roughness: 0.4 }), 0.03); bl.position.set(Math.cos((k * 2 * Math.PI) / 3) * 0.95, 0, Math.sin((k * 2 * Math.PI) / 3) * 0.95); bl.rotation.y = -(k * 2 * Math.PI) / 3; rot.add(bl); }
  }
  g.userData.SEAT = 2.9;
  g.userData.spin = (tt) => { rotors.forEach((r, i) => (r.rotation.y = tt * 18 * (i ? -1 : 1))); };
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- RED APPLE — ≈0.7 wide; base at y=0 ----------
export function apple() {
  const g = new THREE.Group();
  const a = sp(0.36, M("#d62d20", { roughness: 0.35 }), 24, 18); a.scale.set(1, 0.92, 1); at(a, 0, 0.34, 0); g.add(a);
  const st = cy(0.03, 0.04, 0.22, M("#5a3a1a"), 8); at(st, 0.02, 0.72, 0, 0, 0, -0.2); g.add(st);
  const lf = sp(0.12, M("#3fa34d"), 12, 8); lf.scale.set(1.4, 0.3, 0.7); at(lf, 0.14, 0.74, 0, 0, 0, 0.5); g.add(lf);
  return g;
}

// ---------- FALSE TEETH — ≈0.9 wide (x), hinge at the back (−z); userData.setOpen(0..1) ----------
export function falseTeeth() {
  const g = new THREE.Group(); const gum = M("#ff7a9a", { roughness: 0.4 }), tooth = M("#ffffff", { roughness: 0.25 });
  const mk = (sgn) => { const j = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.11, 10, 24, Math.PI), gum); arc.rotation.x = Math.PI / 2; arc.scale.set(1.05, 1, 1); j.add(arc);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI; const tt = rb(0.13, 0.17, 0.09, tooth, 0.03); tt.position.set(Math.cos(a) * 0.42, sgn * -0.12, Math.sin(a) * 0.42); tt.rotation.y = -a + Math.PI / 2; j.add(tt); }
    return j; };
  const up = mk(1); up.position.y = 0.34; g.add(up);
  const lowH = new THREE.Group(); lowH.position.set(0, 0.12, -0.05); g.add(lowH); const low = mk(-1); low.position.set(0, 0, 0.05); lowH.add(low);
  g.userData.setOpen = (k) => { lowH.rotation.x = 0.55 * k; };
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- MICROPHONE — ≈1.1 long along +y; grip at y 0..0.7 ----------
export function mic() {
  const g = new THREE.Group();
  const h = cy(0.1, 0.07, 0.8, M("#1e2230", { roughness: 0.4 }), 16); at(h, 0, 0.4, 0); g.add(h);
  const ring = cy(0.13, 0.13, 0.08, M("#ffd23f", { metalness: 0.6, roughness: 0.3 }), 16); at(ring, 0, 0.82, 0); g.add(ring);
  const head = sp(0.2, M("#c9ced6", { metalness: 0.7, roughness: 0.35 }), 20, 14); at(head, 0, 1.0, 0); g.add(head);
  return g;
}

// ---------- TEAR JET — a water arc from the eye: starts at origin, shoots toward +z and down. userData.set(k 0..1, t) ----------
export function tearJet(side = 1) {
  const g = new THREE.Group();
  const P = (u) => new THREE.Vector3(side * 2.4 * u, 1.0 * u - 4.2 * u * u, 3.0 * u);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => P(i / 11)));
  const wm = new THREE.MeshStandardMaterial({ color: "#5ec8ff", roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.85, emissive: "#2a8ac0", emissiveIntensity: 0.25 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.2, 10), wm); g.add(tube);
  const drops = Array.from({ length: 6 }, () => { const d = sp(0.17, wm, 10, 8); g.add(d); return d; });
  g.userData.set = (k, tt) => { const s = Math.max(0.001, k); g.scale.setScalar(s); drops.forEach((d, i) => { const u = 1 + ((tt * 1.6 + i / 6) % 1) * 0.35; d.position.copy(P(u)); }); };
  return g;
}

// ---------- SNEEZE PUFF — a white cloud burst; userData.set(k 0..1): grows and fades ----------
export function puff() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, transparent: true, opacity: 1 });
  const P = [[0, 0, 0, 0.5], [0.5, 0.15, 0.2, 0.38], [-0.45, 0.1, 0.15, 0.36], [0.2, 0.45, -0.1, 0.34], [-0.2, -0.3, 0.25, 0.3], [0.65, -0.2, -0.1, 0.28], [-0.65, -0.15, -0.2, 0.26]];
  const S = P.map(([x, y, z, r]) => { const s = sp(r, m, 16, 12); s.position.set(x, y, z); s.castShadow = false; g.add(s); return [s, x, y, z]; });
  g.userData.set = (k) => { const e = Math.max(0.001, k); S.forEach(([s, x, y, z]) => s.position.set(x * (0.6 + e), y * (0.6 + e), z * (0.6 + e))); g.scale.setScalar(0.3 + e * 1.1); m.opacity = Math.max(0, 1 - Math.max(0, e - 0.55) * 2.2); };
  return g;
}

// ---------- A PAIR OF ORANGE SNEAKERS (floating) — ≈1.2 long each ----------
export function shoePair() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const sh = new THREE.Group(); at(sh, s * 0.7, 0, s * 0.25, 0, s * 0.3, 0); g.add(sh);
    const top = rb(0.75, 0.45, 1.15, M("#ff7a1a", { roughness: 0.5 }), 0.15); at(top, 0, 0.35, 0); sh.add(top);
    const sole = rb(0.82, 0.18, 1.25, M("#ffffff", { roughness: 0.5 }), 0.07); at(sole, 0, 0.09, 0.02); sh.add(sole);
    const lace = bx(0.5, 0.04, 0.4, M("#ffffff")); at(lace, 0, 0.59, 0.12); sh.add(lace); }
  return g;
}

// ---------- MUSIC NOTES — three black notes; userData.set(t) floats them up in a loop ----------
export function notes() {
  const g = new THREE.Group(); const m = M("#1b1b1f", { roughness: 0.4 }); const N = [];
  for (let i = 0; i < 3; i++) { const n = new THREE.Group(); const hd = sp(0.16, m, 12, 8); hd.scale.set(1.25, 0.9, 0.6); n.add(hd); const st = bx(0.05, 0.6, 0.05, m); at(st, 0.17, 0.3, 0); n.add(st); const fl = bx(0.22, 0.06, 0.05, m); at(fl, 0.27, 0.57, 0, 0, 0, -0.5); n.add(fl); g.add(n); N.push(n); }
  g.userData.set = (tt) => { N.forEach((n, i) => { const u = (tt * 0.6 + i / 3) % 1; n.position.set(Math.sin(u * 6 + i) * 0.4 + (i - 1) * 0.5, u * 1.6, 0); n.scale.setScalar(Math.sin(u * Math.PI) + 0.001); }); };
  return g;
}

// ---------- preview helpers ----------
export function _jets() { const g = new THREE.Group(); const a = tearJet(-1), b = tearJet(1); a.position.x = -0.5; b.position.x = 0.5; a.userData.set(1, 0.3); b.userData.set(1, 0.3); g.add(a, b); g.position.y = 3; return g; }
export function _puff() { const p = puff(); p.userData.set(0.45); p.position.y = 1.2; return p; }
export function _teeth() { const t = falseTeeth(); t.userData.setOpen(1); t.scale.setScalar(2); return t; }
export function _notes() { const n = notes(); n.userData.set(0.3); n.scale.setScalar(1.5); return n; }
import { baby as _babyChar } from "../chars.js";
export function _babyIn() {
  const g = new THREE.Group(); const s = stroller(); g.add(s); const b = _babyChar(); g.add(b.root);
  b.root.position.set(0, s.userData.SEAT - 2, 0.3); for (const l of b.legs) l.rotation.x = -Math.PI / 2; b.arms[0].rotation.set(-0.5, 0, -0.2); b.arms[1].rotation.set(-0.5, 0, 0.2);
  b.face({ eyes: "happy", mouth: "grin" }); g.scale.setScalar(0.55); return g;
}
export function _babyCry() {
  const g = new THREE.Group(); const b = _babyChar(); g.add(b.root); b.paci.visible = false; b.face({ eyes: "closed", mouth: "o", brows: "sad", tears: 1 }); b.root.updateMatrixWorld(true);
  for (const s of [-1, 1]) { const j = tearJet(s); j.position.set(s * 0.28, 4.75, 0.66); j.userData.set(0.8, 0.2); g.add(j); }
  g.scale.setScalar(0.7); return g;
}
