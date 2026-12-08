// Props for LIAR NICO — "In this town, every time you lie, your nose lights up". Every prop is checked alone (preview/) before use.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./lib.js";

// soft radial glow texture (shared)
const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();

// ---------- NOSE BULB — a little round nose that lights up (attach to ch.head at (0, 0.56, 0.66)) ----------
// userData.setGlow(k): 0 = plain skin-coloured nose, 1 = bright, 2+ = blinding; col = light colour
export function noseBulb(skin = "#eab48b", col = "#ff3b2f") {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.45, emissive: col, emissiveIntensity: 0 });
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), mat); n.scale.set(1, 0.9, 0.85); g.add(n);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); hl.position.set(0.05, 0.06, 0.11); g.add(hl);
  const coreM = new THREE.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.152, 24, 16), coreM); core.scale.copy(n.scale); g.add(core);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); spr.position.z = 0.12; spr.userData.glow = true; g.add(spr);
  const skinC = new THREE.Color(skin), hot = new THREE.Color(col), white = new THREE.Color("#fff6e8");
  g.userData.setGlow = (k) => {
    const a = Math.min(1, k);
    mat.color.copy(skinC).lerp(hot, a); mat.emissive.copy(hot).lerp(white, Math.max(0, Math.min(1, k - 1)) * 0.6); mat.emissiveIntensity = a * 0.9 + Math.max(0, k - 1) * 1.2;
    core.visible = k > 0.02; coreM.opacity = a; const wk = Math.max(0, Math.min(1, (k - 1.8) / 1.2)); coreM.color.copy(hot).multiplyScalar(0.55 + 0.45 * wk).lerp(white, wk * 0.5);
    spr.visible = k > 0.02; spr.scale.setScalar(0.4 + a * 1.0 + Math.max(0, k - 1) * 1.6); spr.material.opacity = Math.min(1, a * 0.55 + Math.max(0, k - 1) * 0.35);
  };
  g.userData.col = (c) => { hot.set(c); spr.material.color.set(c); };
  g.userData.coreM = coreM;
  g.userData.setGlow(0); return g;
}

// ---------- SOUP BOWL — wide bowl with grey-green lumpy soup + spoon (≈2.2 wide, 1.0 tall) ----------
export function soupBowl() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; prof.push(new THREE.Vector2(0.55 + Math.sin(a) * 0.55, 0.9 - Math.cos(a) * 0.9)); }
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), M("#ffffff", { roughness: 0.3, side: THREE.DoubleSide })); bowl.castShadow = true; g.add(bowl);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.04, 8, 40), M("#2b59c3")); band.rotation.x = Math.PI / 2; band.position.y = 0.72; g.add(band);
  const soup = cy(1.02, 1.02, 0.05, M("#8a9a4a", { roughness: 0.35 }), 40); at(soup, 0, 0.78, 0); g.add(soup);
  const lm = M("#6e5a30", { roughness: 0.8 });
  for (const [x, z, r] of [[0.3, 0.2, 0.14], [-0.35, -0.1, 0.12], [0.05, -0.45, 0.1], [-0.15, 0.45, 0.11], [0.55, -0.3, 0.09]]) { const l = sp(r, lm, 10, 8); l.scale.y = 0.6; at(l, x, 0.81, z); g.add(l); }
  const spoon = new THREE.Group(); const sm = M("#c9ced6", { metalness: 0.8, roughness: 0.25 });
  const hdl = cy(0.05, 0.05, 1.6, sm, 8); at(hdl, 0, 0.8, 0); spoon.add(hdl); const sc = sp(0.2, sm, 12, 8); sc.scale.set(1, 0.35, 1.3); at(sc, 0, 0, 0); spoon.add(sc);
  at(spoon, 0.55, 0.85, 0.2, 0.2, 0, -0.75); g.add(spoon);
  return g;
}

// ---------- GREEN CAKE — 2-layer round cake, green frosting, drips, cherry, stink lines ----------
// ≈3.2 wide, 2.6 tall (with cherry); opts.bite = a wedge missing; userData.setStink(k, t)
export function greenCake(o = {}) {
  const g = new THREE.Group();
  const frost = M("#5fd35a", { roughness: 0.45 }), sponge = M("#f1d9a6", { roughness: 0.8 }), cream = M("#fff8e8", { roughness: 0.6 });
  const plate = cy(1.95, 1.75, 0.12, M("#ffffff", { roughness: 0.3 }), 40); at(plate, 0, 0.06, 0); g.add(plate);
  const cut = o.bite ? 0.9 : 0; const th0 = Math.PI / 2 + cut / 2, thL = Math.PI * 2 - cut; // wedge removed toward +z
  const layer = (r, h, y) => {
    const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true, th0, thL), frost); side.position.y = y; side.castShadow = true; g.add(side);
    const top = new THREE.Mesh(new THREE.CircleGeometry(r, 48, th0 - Math.PI / 2, thL), frost); top.rotation.x = -Math.PI / 2; top.position.y = y + h / 2; g.add(top);
    if (cut) for (const a of [th0, th0 + thL]) { // cut faces: sponge with a cream stripe
      const f = new THREE.Mesh(new THREE.PlaneGeometry(r, h), sponge); f.position.set(Math.sin(a) * r / 2, y, Math.cos(a) * r / 2); f.rotation.y = a + Math.PI / 2; f.material = sponge.clone(); f.material.side = THREE.DoubleSide; g.add(f);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(r, h * 0.12), cream); s.position.copy(f.position).add(new THREE.Vector3(Math.sin(a + Math.PI / 2), 0, Math.cos(a + Math.PI / 2)).multiplyScalar(0.005)); s.rotation.y = f.rotation.y; s.material = cream.clone(); s.material.side = THREE.DoubleSide; g.add(s);
    }
  };
  layer(1.5, 0.75, 0.5); layer(1.1, 0.65, 1.2);
  // drips around the top layer edge
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; if (cut && Math.abs(((a - Math.PI / 2 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) > Math.PI - cut / 2 - 0.15) continue;
    const d = sp(0.12, frost, 10, 8); d.scale.set(1, 1.6 + (i % 3) * 0.5, 0.7); at(d, Math.sin(a) * 1.5, 0.75 - (i % 3) * 0.08, Math.cos(a) * 1.5, 0, a, 0); g.add(d); }
  // cream dots + cherry
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; const s = sp(0.13, cream, 10, 8); at(s, Math.sin(a) * 0.85, 1.55, Math.cos(a) * 0.85); g.add(s); }
  const ch = sp(0.24, M("#d61f2b", { roughness: 0.25 }), 16, 12); at(ch, 0, 1.75, 0); g.add(ch);
  const st = cy(0.025, 0.025, 0.45, M("#3a6b2a"), 6); at(st, 0.08, 2.05, 0, 0, 0, -0.35); g.add(st);
  // stink lines: wavy green tubes rising
  const stink = new THREE.Group(); g.add(stink); const sm = new THREE.MeshBasicMaterial({ color: "#7bd16a", transparent: true, opacity: 0.8, depthWrite: false });
  for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(Math.sin(k * 0.9 + i) * 0.18, k * 0.13, 0)); const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.045, 6), sm); tube.position.set((i - 1) * 0.65, 2.0, (i % 2) * 0.2); stink.add(tube); }
  g.userData.setStink = (k, t = 0) => { stink.visible = k > 0.02; sm.opacity = 0.8 * Math.min(1, k); stink.children.forEach((s, i) => { s.position.y = 2.0 + ((t * 0.6 + i * 0.33) % 1) * 0.5; s.rotation.y = Math.sin(t * 2 + i) * 0.4; }); };
  g.userData.setStink(o.stink ?? 1, 0);
  return g;
}

// ---------- CAKE SLICE — green slice on a small plate (≈1.3 long) ----------
export function cakeSlice() {
  const g = new THREE.Group();
  const plate = cy(0.85, 0.75, 0.08, M("#ffffff", { roughness: 0.3 }), 32); at(plate, 0, 0.04, 0); g.add(plate);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.2, -0.4); s.lineTo(1.2, 0.4); s.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false });
  const mats = [M("#5fd35a", { roughness: 0.45 }), M("#f1d9a6", { roughness: 0.8 })]; // caps green, sides sponge
  const m = new THREE.Mesh(geo, [mats[0], mats[1]]); m.rotation.x = -Math.PI / 2; m.position.set(-0.6, 0.08, 0); m.castShadow = true; g.add(m);
  const top = new THREE.Mesh(new THREE.ShapeGeometry(s), mats[0]); top.rotation.x = -Math.PI / 2; top.position.set(-0.6, 0.79, 0); g.add(top);
  const cr = sp(0.1, M("#fff8e8"), 8, 6); at(cr, 0.3, 0.85, 0); g.add(cr);
  return g;
}

// ---------- SMALL PLANE — single-prop light aircraft, ≈7 long, nose toward +z ----------
// userData.setT(t) spins the propeller
export function plane(col = "#ffffff", stripe = "#e53935") {
  const g = new THREE.Group(); const body = M(col, { roughness: 0.4 }), red = M(stripe, { roughness: 0.4 }), dark = M("#2a2f38", { roughness: 0.5 });
  const fus = cy(0.55, 0.32, 6, body, 20); fus.rotation.x = Math.PI / 2; g.add(fus);
  const nose = sp(0.55, body, 20, 12); nose.scale.z = 0.8; at(nose, 0, 0, 3.0); g.add(nose);
  const cone = cy(0.0, 0.22, 0.4, red, 12); at(cone, 0, 0, 3.55, Math.PI / 2, 0, 0); g.add(cone);
  const st = cy(0.56, 0.5, 0.6, red, 20); at(st, 0, 0, 0.5, Math.PI / 2, 0, 0); g.add(st);
  const wing = rb(7.2, 0.14, 1.3, body, 0.06); at(wing, 0, 0.35, 1.0); g.add(wing);
  for (const s of [-1, 1]) { const tip = rb(0.6, 0.16, 1.32, red, 0.06); at(tip, s * 3.35, 0.35, 1.0); g.add(tip); }
  const tw = rb(2.6, 0.1, 0.8, body, 0.04); at(tw, 0, 0.15, -2.7); g.add(tw);
  const fin = rb(0.1, 1.1, 0.9, red, 0.04); at(fin, 0, 0.7, -2.75); g.add(fin);
  const cab = sp(0.42, M("#7fc4ff", { roughness: 0.1, metalness: 0.3 }), 16, 10); cab.scale.set(0.9, 0.7, 1.4); at(cab, 0, 0.5, 1.6); g.add(cab);
  const prop = new THREE.Group(); at(prop, 0, 0, 3.75); g.add(prop); for (const r of [0, Math.PI / 2]) { const b = rb(0.14, 1.9, 0.05, dark, 0.03); b.rotation.z = r; prop.add(b); }
  for (const x of [-0.9, 0.9]) { const leg = cy(0.04, 0.04, 0.7, dark, 6); at(leg, x * 0.8, -0.65, 1.4); g.add(leg); const wh = cy(0.22, 0.22, 0.14, dark, 14); at(wh, x * 0.8, -1.0, 1.4, 0, 0, Math.PI / 2); g.add(wh); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.userData.setT = (t) => { prop.rotation.z = t * 40; };
  return g;
}

// ---------- preview helpers ----------
export function _noseOn() { const g = new THREE.Group(); const head = sp(0.64, M("#eab48b"), 24, 16); head.scale.y = 0.95; g.add(head); const n = noseBulb(); n.position.set(0, 0, 0.66); n.userData.setGlow(1); g.add(n); g.position.y = 1.2; return g; }
export function _noseRed() { const g = new THREE.Group(); const head = sp(0.64, M("#eab48b"), 24, 16); g.add(head); const n = noseBulb(); n.position.set(0, 0, 0.66); n.userData.setGlow(1); g.add(n); g.position.y = 1.2; g.rotation.y = -0.6; return g; }
export function _noseYel() { const g = new THREE.Group(); const head = sp(0.64, M("#d9a57c"), 24, 16); g.add(head); const n = noseBulb("#d9a57c", "#ffb02e"); n.position.set(0, 0, 0.66); n.userData.setGlow(1.6); g.add(n); g.position.y = 1.2; g.rotation.y = -0.6; return g; }
export function _noseMax() { const g = new THREE.Group(); const n = noseBulb("#d9a57c", "#ffd23f"); n.userData.setGlow(2.5); n.scale.setScalar(3); g.add(n); g.position.y = 1.2; return g; }
export function _cakeBite() { return greenCake({ bite: true, stink: 0 }); }
