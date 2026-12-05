// Rain props for RAIN HUSS — every prop is built and checked alone (preview/) before being used in a set.
// Units: studs (adult R6 avatar = 5.3 tall). Props sit on y=0 unless noted. Everything animates from t only.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex, dog } from "./lib.js";
import { faceTex } from "../sb.js";
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const shade = (hex, k) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return "#" + c.getHexString(); };
const dummy = new THREE.Object3D();

// ---------- RAIN STREAKS (instanced) — a box of falling drops: w x h x d, origin at the bottom centre ----------
export function rainBox(w = 6, h = 10, d = 6, n = 400, seed = 1) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.025, 0.025, 0.7, 4); geo.translate(0, 0.35, 0);
  const mat = new THREE.MeshBasicMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.7, depthWrite: false });
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; g.add(im);
  const R = rnd(seed); const P = Array.from({ length: n }, () => [R() - 0.5, R(), R() - 0.5, 0.8 + R() * 0.4]);
  g.userData.setRain = (t, k = 1, speed = 22) => {
    const cnt = Math.max(0, Math.min(n, Math.round(n * k))); im.count = cnt;
    for (let i = 0; i < cnt; i++) {
      const [x, y0, z, sv] = P[i]; const y = (((y0 - (t * speed * sv) / h) % 1) + 1) % 1;
      dummy.position.set(x * w, y * h, z * d); dummy.rotation.set(0.06, 0, 0.04); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true; g.visible = cnt > 0;
  };
  g.userData.setRain(0.3, 1);
  return g;
}

// ---------- CLOUD — puffy cartoon cloud (≈4.4 wide at s=1) with a face and its own rain under it ----------
// opts: { dark: 0..1, face: true, rainH: 6 } ; userData.set(t, {dark, rain, mood, s})
export function cloud(opts = {}) {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const mat = M("#ffffff", { roughness: 0.95, emissive: "#ffffff", emissiveIntensity: 0.12 });
  const lumps = [[0, 0, 0, 1.1], [-1.1, -0.25, 0.1, 0.8], [1.15, -0.2, 0.05, 0.85], [-0.55, 0.55, -0.1, 0.75], [0.6, 0.6, -0.15, 0.8], [-1.8, -0.45, 0, 0.55], [1.85, -0.45, 0, 0.55], [0, -0.4, 0.3, 0.75]];
  for (const [x, y, z, r] of lumps) { const s = sp(r, mat, 24, 16); at(s, x, y, z); s.castShadow = false; body.add(s); }
  const base = rb(3.8, 0.6, 1.6, mat, 0.3); at(base, 0, -0.65, 0); base.castShadow = false; body.add(base);
  let faceM = null;
  if (opts.face !== false) {
    faceM = new THREE.MeshBasicMaterial({ map: faceTex({ eyes: "squint", mouth: "frown", brows: "angry" }), transparent: true, depthWrite: false });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.6), faceM); f.renderOrder = 2; at(f, 0, -0.1, 1.2); body.add(f);
  }
  const rain = rainBox(3.4, opts.rainH || 6, 1.4, 220, 3); rain.position.y = -(opts.rainH || 6) - 0.7; g.add(rain);
  let lastMood = "";
  g.userData.set = (t, o = {}) => {
    const dk = o.dark ?? opts.dark ?? 0; mat.color.set("#ffffff").lerp(new THREE.Color("#5b6472"), dk); mat.emissiveIntensity = 0.12 * (1 - dk);
    body.scale.setScalar(o.s ?? 1); body.position.y = Math.sin(t * 2.4) * 0.08; body.rotation.z = Math.sin(t * 1.7) * 0.03;
    rain.userData.setRain(t, o.rain ?? 0);
    const mood = o.mood || "grumpy";
    if (faceM && mood !== lastMood) { lastMood = mood; faceM.map = faceTex(mood === "happy" ? { eyes: "happy", mouth: "grin" } : mood === "storm" ? { eyes: "squint", mouth: "grin", brows: "angry" } : { eyes: "squint", mouth: "frown", brows: "angry" }); faceM.needsUpdate = true; }
  };
  g.userData.setRainH = (h) => { rain.scale.y = h / (opts.rainH || 6); rain.position.y = -h - 0.7; };
  g.userData.set(0.5, { rain: 0.6 });
  return g;
}

// ---------- UMBRELLA — canopy r=2.2, held by the handle at y=0 (top of canopy ≈ 3.6) ----------
export function umbrella(col = "#e53935", col2 = "#ffffff") {
  const g = new THREE.Group(); const n = 8;
  const t = tex(512, 64, (c, w, h) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? col2 : col; c.fillRect((i * w) / n, 0, w / n + 1, h); } });
  const prof = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2) * 0.82; prof.push(new THREE.Vector2(Math.sin(a) * 2.2, Math.cos(a) * 1.0)); }
  const can = new THREE.Mesh(new THREE.LatheGeometry(prof.reverse(), n), M("#ffffff", { map: t, side: THREE.DoubleSide, roughness: 0.6 })); can.position.y = 2.6; can.castShadow = true; g.add(can);
  const shaft = cy(0.05, 0.05, 3.6, M("#2a2a2a", { metalness: 0.6, roughness: 0.3 }), 8); at(shaft, 0, 1.8, 0); g.add(shaft);
  const tip = cy(0.02, 0.07, 0.4, M("#2a2a2a"), 8); at(tip, 0, 3.75, 0); g.add(tip);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16, Math.PI), M("#6b3f22", { roughness: 0.5 })); at(hook, 0.22, 0, 0, 0, 0, Math.PI); hook.castShadow = true; g.add(hook);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const r = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M("#2a2a2a")); r.position.set(Math.cos(a) * 1.95, 2.6 + 0.48, Math.sin(a) * 1.95); g.add(r); }
  return g;
}

// ---------- HAIR DRYER — held by the handle at y=0, blows along +z (≈1.6 long) ----------
export function hairDryer(col = "#ff6fa8") {
  const g = new THREE.Group(), m = M(col, { roughness: 0.35 }), dk = M("#2a2a2a", { roughness: 0.4 });
  const handle = rb(0.32, 1.0, 0.36, m, 0.12); at(handle, 0, 0.5, 0, 0.25); g.add(handle);
  const body = cy(0.38, 0.38, 1.2, m, 24); at(body, 0, 1.15, 0.15, Math.PI / 2); g.add(body);
  const back = cy(0.4, 0.4, 0.12, dk, 24); at(back, 0, 1.15, -0.5, Math.PI / 2); g.add(back);
  const nozzle = cy(0.24, 0.34, 0.6, dk, 24); at(nozzle, 0, 1.15, 1.0, Math.PI / 2); g.add(nozzle);
  const btn = rb(0.12, 0.22, 0.08, M("#ffffff"), 0.03); at(btn, 0, 0.75, 0.2); g.add(btn);
  // warm air puffs
  const air = new THREE.Group(); air.position.set(0, 1.15, 1.35); g.add(air); g.userData.air = air;
  const am = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false });
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.TorusGeometry(0.25 + i * 0.07, 0.03, 6, 20), am); p.position.z = i * 0.35; air.add(p); }
  g.userData.setT = (t) => { air.children.forEach((p, i) => { const k = ((t * 2 + i / 6) % 1); p.position.z = k * 2.2; p.scale.setScalar(1 + k * 1.2); }); };
  return g;
}

// ---------- DOG RAINCOAT — yellow coat + hood on the lib dog ----------
export function dogRaincoat(d) {
  const y = M("#ffd400", { roughness: 0.25, metalness: 0.05 });
  const coat = rb(2.0, 1.1, 3.0, y, 0.4); at(coat, 0, 2.45, -0.1); d.add(coat);
  for (const z of [-1.2, 0, 1.2]) { const bt = sp(0.09, M("#1a1a1a"), 8, 6); at(bt, 0, 3.02, z); d.add(bt); }
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), y); hood.scale.set(1, 0.75, 1); at(hood, 0, 0.35, -0.15); hood.castShadow = true; d.userData.head.add(hood);
  const brim = rb(1.7, 0.08, 0.5, y, 0.04); at(brim, 0, 0.4, 0.75, 0.2); d.userData.head.add(brim);
  d.userData.coat = coat; return d;
}
export function dogInCoat() { return dogRaincoat(dog()); }

// ---------- POOL — above-ground tiled pool, w x d (outer), rim 1.3 high; userData.setWater(k 0..1, t) ----------
export function pool(w = 14, d = 9) {
  const g = new THREE.Group();
  const tile = M("#ffffff", { map: tex(256, 256, (c, W, H) => { c.fillStyle = "#5fc3e8"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); } }, [w / 3, 1]), roughness: 0.35 });
  const floorT = M("#ffffff", { map: tex(256, 256, (c, W, H) => { c.fillStyle = "#7fd3ef"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); } c.fillStyle = "rgba(20,60,120,0.5)"; c.fillRect(W / 2 - 6, 0, 12, H); }, [w / 4, d / 4]), roughness: 0.4 });
  const H = 1.3, T = 0.5, cop = M("#f1ede4", { roughness: 0.8 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * T, d - 2 * T), floorT); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.05; fl.receiveShadow = true; g.add(fl);
  for (const [x, z, ww, dd, ry] of [[0, -d / 2 + T / 2, w, T, 0], [0, d / 2 - T / 2, w, T, 0], [-w / 2 + T / 2, 0, d - 2 * T, T, Math.PI / 2], [w / 2 - T / 2, 0, d - 2 * T, T, Math.PI / 2]]) {
    const wall = bx(ww, H, dd, [tile, tile, cop, cop, tile, tile]); at(wall, x, H / 2, z, 0, ry); g.add(wall);
    const c = rb(ww + 0.3, 0.2, dd + 0.3, cop, 0.06); at(c, x, H + 0.1, z, 0, ry); g.add(c);
  }
  // ladder
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 16, Math.PI), M("#d0d6de", { metalness: 0.9, roughness: 0.2 })); at(r, w / 2 - 1.6 + s * 0.4, H + 0.2, -d / 2 + T + 0.3, 0, Math.PI / 2); g.add(r); }
  const wm = new THREE.MeshStandardMaterial({ color: "#3aa7e0", transparent: true, opacity: 0.72, roughness: 0.08, metalness: 0.1, map: tex(256, 256, (c, W, H2) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H2); c.strokeStyle = "rgba(255,255,255,0.0)"; c.fillStyle = "rgba(170,220,255,0.6)"; const R = rnd(4); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(R() * W, R() * H2, 18 + R() * 20, 4, 0, 0, 7); c.fill(); } }, [3, 2]) });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * T, d - 2 * T), wm); water.rotation.x = -Math.PI / 2; g.add(water);
  g.userData.setWater = (k, t = 0) => { water.visible = k > 0.01; water.position.y = 0.06 + k * (H - 0.25); wm.map.offset.set(t * 0.05, t * 0.03); };
  g.userData.setWater(0.85);
  return g;
}

// ---------- FLOWER POT — 5 flowers with cartoon faces; userData.set(t, {wilt 0..1, cry 0..1}) ----------
export function flowerPot(seed = 1) {
  const g = new THREE.Group();
  const potM = M("#c96a3d", { roughness: 0.8 });
  const prof = [[0, 0], [0.8, 0], [1.05, 1.2], [1.15, 1.2], [1.15, 1.4], [0, 1.4]].map(([r, y]) => new THREE.Vector2(r, y));
  const pot = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), potM); pot.castShadow = true; g.add(pot);
  const soil = cy(1.05, 1.05, 0.05, M("#4a2f1f", { roughness: 1 }), 24); at(soil, 0, 1.36, 0); g.add(soil);
  const cols = ["#ff6f91", "#ffd23f", "#c77dff", "#ff8a3d", "#ffffff"], R = rnd(seed);
  const stems = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3, r = i === 0 ? 0 : 0.55;
    const piv = new THREE.Group(); at(piv, Math.cos(a) * r, 1.38, Math.sin(a) * r); g.add(piv);
    const L = 1.6 + R() * 0.7;
    const st = cy(0.05, 0.06, L, M("#3f9a3a"), 8); st.position.y = L / 2; piv.add(st);
    const leaf = sp(0.22, M("#4caf50", { roughness: 0.7 }), 10, 8); leaf.scale.set(1.6, 0.35, 0.8); at(leaf, 0.2, L * 0.4, 0, 0, 0, 0.4); piv.add(leaf);
    const head = new THREE.Group(); head.position.y = L; piv.add(head);
    const petM = M(cols[i], { roughness: 0.6 });
    for (let k = 0; k < 8; k++) { const p = sp(0.22, petM, 12, 8); p.scale.set(1, 0.45, 0.6); const b = (k / 8) * Math.PI * 2; p.position.set(Math.cos(b) * 0.36, Math.sin(b) * 0.36, 0); p.rotation.z = b; head.add(p); }
    const ctr = cy(0.3, 0.3, 0.12, M("#ffd54a", { roughness: 0.6 }), 24); ctr.rotation.x = Math.PI / 2; head.add(ctr);
    const centerM = new THREE.MeshBasicMaterial({ map: faceTex({ eyes: "happy", mouth: "smile" }), transparent: true, depthWrite: false });
    const fc = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.29), centerM); fc.position.z = 0.07; head.add(fc);
    head.rotation.y = (a - Math.PI / 2) * 0.15;
    stems.push({ piv, head, petM, base: new THREE.Color(cols[i]), centerM, a, key: "" });
  }
  g.userData.set = (t, o = {}) => {
    const wilt = o.wilt ?? 0, cry = o.cry ?? 0;
    for (const s of stems) {
      const dir = s === stems[0] ? 0 : 1;
      s.piv.rotation.set(Math.sin(s.a) * 0.25 * dir + wilt * 0.2, 0, -Math.cos(s.a) * 0.25 * dir + 0.04 * Math.sin(t * 2 + s.a));
      s.head.rotation.x = wilt * 0.9;
      s.petM.color.copy(s.base).lerp(new THREE.Color("#9a7a4a"), wilt * 0.55);
      const key = cry > 0.05 ? "cry" + Math.round(cry * 4) : "happy";
      if (key !== s.key) { s.key = key; s.centerM.map = faceTex(cry > 0.05 ? { eyes: "sad", mouth: "wobble", tears: cry, brows: "sad" } : { eyes: "happy", mouth: "smile" }); s.centerM.needsUpdate = true; }
    }
  };
  g.userData.set(0);
  return g;
}

// ---------- SUN — r=6 cartoon sun with sunglasses; rays turn; placed in the sky ----------
export function sun() {
  const g = new THREE.Group();
  const face = tex(512, 512, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); gr.addColorStop(0, "#fff3a0"); gr.addColorStop(1, "#ffc21a"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    // sunglasses + smug smile (front of the sphere = u 0.25..0.75 band, centred at 0.5)
    c.fillStyle = "#111"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * 46, h / 2 - 20, 38, 26, 0, 0, 7); c.fill(); }
    c.fillRect(w / 2 - 12, h / 2 - 30, 24, 8); c.fillStyle = "rgba(255,255,255,0.7)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * 46 - 12, h / 2 - 30, 9, 5, -0.4, 0, 7); c.fill(); }
    c.strokeStyle = "#7a3a00"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(w / 2 - 40, h / 2 + 40); c.quadraticCurveTo(w / 2 + 6, h / 2 + 72, w / 2 + 50, h / 2 + 28); c.stroke();
    c.fillStyle = "rgba(255,120,60,0.45)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * 82, h / 2 + 30, 22, 12, 0, 0, 7); c.fill(); }
  });
  face.offset.x = 0.25;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(6, 48, 32), new THREE.MeshBasicMaterial({ map: face, toneMapped: false })); g.add(ball);
  const rays = new THREE.Group(); g.add(rays); const rm = new THREE.MeshBasicMaterial({ color: "#ffb300", toneMapped: false });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const r = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.4, 4), rm); r.position.set(Math.cos(a) * 8.0, Math.sin(a) * 8.0, -0.5); r.rotation.z = a - Math.PI / 2; rays.add(r); }
  const halo = new THREE.Mesh(new THREE.CircleGeometry(11, 48), new THREE.MeshBasicMaterial({ color: "#fff2a8", transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false })); halo.position.z = -1; g.add(halo);
  g.userData.setT = (t) => { rays.rotation.z = t * 0.4; const s = 1 + Math.sin(t * 3) * 0.04; rays.scale.setScalar(s); };
  g.position.y = 9; // so that the preview floor does not cut it (sets place it in the sky)
  return g;
}

// ---------- BAKERY — shop 12 x 9 footprint, front +z, striped awning + sign; REF points: userData.fireSpots ----------
export function bakery() {
  const g = new THREE.Group(), W = 12, D = 9, H = 9;
  const brick = M("#ffffff", { map: tex(256, 256, (c, w, h) => { c.fillStyle = "#e9c9a0"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(0,0,0,0.08)"; for (let y = 0; y < 16; y++) { c.fillRect(0, y * 16, w, 2); for (let x = 0; x < 8; x++) c.fillRect(x * 32 + (y % 2) * 16, y * 16, 2, 16); } }, [3, 2]), roughness: 0.85 });
  const body = bx(W, H, D, brick); at(body, 0, H / 2 + 0.3, 0); g.add(body);
  const roofE = rb(W + 0.6, 0.7, D + 0.6, M("#8a4a2f", { roughness: 0.7 }), 0.08); at(roofE, 0, H + 0.6, 0); g.add(roofE);
  const found = rb(W + 0.3, 0.6, D + 0.3, M("#9a9a94", { roughness: 0.9 }), 0.05); at(found, 0, 0.3, 0); g.add(found);
  const trim = M("#ffffff", { roughness: 0.4 });
  // big shop window with bread inside + door
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.6), M("#ffe9b8", { roughness: 0.1, emissive: "#ffcf80", emissiveIntensity: 0.25 })); at(glass, 2.4, 3.3, D / 2 + 0.02); g.add(glass);
  for (const [x, y, ww, hh] of [[2.4, 5.2, 6.0, 0.25], [2.4, 1.4, 6.0, 0.25], [-0.6, 3.3, 0.25, 4.0], [5.4, 3.3, 0.25, 4.0], [2.4, 3.3, 0.15, 3.6]]) { const b = rb(ww, hh, 0.2, trim, 0.04); at(b, x, y, D / 2 + 0.1); g.add(b); }
  const breadM = M("#c98a3a", { roughness: 0.6 });
  for (let i = 0; i < 4; i++) { const b = sp(0.42, breadM, 16, 10); b.scale.set(1.7, 0.75, 0.8); at(b, 0.6 + i * 1.25, 2.0, D / 2 - 0.3); g.add(b); }
  const shelf = rb(5.4, 0.12, 0.8, M("#8a5a30"), 0.03); at(shelf, 2.4, 1.6, D / 2 - 0.35); g.add(shelf);
  const door = rb(2.2, 4.2, 0.25, M("#2f7a4a", { roughness: 0.45 }), 0.06); at(door, -3.4, 2.4, D / 2 + 0.1); g.add(door);
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), M("#ffe9b8", { roughness: 0.1 })); at(dg, -3.4, 3.3, D / 2 + 0.24); g.add(dg);
  const knob = sp(0.12, M("#d4b25a", { metalness: 0.9, roughness: 0.2 }), 12, 8); at(knob, -2.6, 2.4, D / 2 + 0.3); g.add(knob);
  // awning
  const aw = tex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#e53935"; c.fillRect(i * 32, 0, 32, h); } });
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 2.2), M("#ffffff", { map: aw, side: THREE.DoubleSide, roughness: 0.7 })); at(awn, 0, 5.9, D / 2 + 1.0, -0.95); awn.castShadow = true; g.add(awn);
  const val = tex(256, 32, (c, w, h) => { c.fillStyle = "#e53935"; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(i * 32 + 16, 0, 16, 0, Math.PI); c.fill(); } });
  const valance = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 0.5), M("#ffffff", { map: val, transparent: true, side: THREE.DoubleSide })); at(valance, 0, 5.0, D / 2 + 1.75); g.add(valance);
  // sign
  const sign = rb(8.0, 1.6, 0.3, M("#fff7e6", { roughness: 0.6 }), 0.1); at(sign, 0, 7.6, D / 2 + 0.2); g.add(sign);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.3), M("#ffffff", { map: tex(512, 88, (c, w, h) => { c.fillStyle = "#fff7e6"; c.fillRect(0, 0, w, h); c.font = "900 66px Georgia, serif"; c.textAlign = "center"; c.fillStyle = "#8a3a1a"; c.fillText("BAKERY", w / 2, 68); }), roughness: 0.6 })); at(st, 0, 7.6, D / 2 + 0.36); g.add(st);
  // big bread icon on the roof
  const loaf = sp(1.0, breadM, 24, 16); loaf.scale.set(1.9, 0.8, 0.9); at(loaf, 0, H + 1.6, 0.5); g.add(loaf);
  for (let i = 0; i < 3; i++) { const cut = bx(0.1, 0.05, 1.2, M("#f0d090")); at(cut, -0.8 + i * 0.8, H + 2.38, 0.5, 0, 0.5); g.add(cut); }
  g.userData.fireSpots = [[-3.2, H + 0.9, 1], [2.2, H + 0.9, -1], [3.6, 3.6, D / 2 + 0.6], [-1, H + 0.9, 2.5]];
  return g;
}

// ---------- FIRE — flickering flames (≈3 tall at s=1) + rising smoke; userData.set(t, k 0..1, smoke 0..1) ----------
export function fire(seed = 1) {
  const g = new THREE.Group(), R = rnd(seed);
  const cols = ["#ff3d00", "#ff8a00", "#ffd000"];
  const fl = [];
  for (let i = 0; i < 9; i++) {
    const layer = i % 3, m = new THREE.MeshBasicMaterial({ color: cols[layer], toneMapped: false, transparent: true, opacity: 0.95 });
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.7 - layer * 0.18, 2.6 - layer * 0.6, 10), m); const x = (R() - 0.5) * 1.6, z = (R() - 0.5) * 1.0 + layer * 0.2;
    c.position.set(x, (2.6 - layer * 0.6) / 2, z); g.add(c); fl.push({ c, x, z, ph: R() * 6, h: 2.6 - layer * 0.6 });
  }
  const glow = new THREE.PointLight("#ff7a1a", 0, 18, 1.5); glow.position.y = 1.5; g.add(glow);
  const smokeM = new THREE.MeshStandardMaterial({ color: "#6b6b70", roughness: 1, transparent: true, opacity: 0.8, depthWrite: false });
  const puffs = []; for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), smokeM); g.add(p); puffs.push({ p, ph: i / 7, dx: (R() - 0.5) * 1.5 }); }
  g.userData.set = (t, k = 1, smoke = 1, steam = false) => {
    for (const f of fl) { const s = k * (0.85 + 0.25 * Math.sin(t * 14 + f.ph)); f.c.visible = k > 0.02; f.c.scale.set(k * (0.9 + 0.1 * Math.sin(t * 11 + f.ph)), Math.max(0.01, s), k); f.c.position.set(f.x + Math.sin(t * 9 + f.ph) * 0.06, (f.h * s) / 2, f.z); }
    glow.intensity = k * 60;
    smokeM.color.set(steam ? "#e8edf2" : "#5f5f66");
    for (const q of puffs) { const u = (t * 0.35 + q.ph) % 1; q.p.visible = smoke > 0.02; q.p.position.set(q.dx + Math.sin(u * 6 + q.ph * 9) * 0.5, 2.2 + u * 9, -0.3 - u * 1.5); q.p.scale.setScalar((0.4 + u * 1.3) * smoke); }
    smokeM.opacity = 0.75 * smoke;
  };
  g.userData.set(0.4, 1, 1);
  return g;
}

// ---------- FLOOD WATER — big transparent water sheet (w x d) with moving ripples; set y yourself ----------
export function floodWater(w = 120, d = 60) {
  const t = tex(256, 256, (c, W, H) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); const R = rnd(8); c.fillStyle = "rgba(160,210,240,0.9)"; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(R() * W, R() * H, 10 + R() * 26, 3, 0, 0, 7); c.fill(); } c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = R() * W, y = R() * H; c.beginPath(); c.ellipse(x, y, 8 + R() * 10, 2.5, 0, 0, 7); c.stroke(); } }, [w / 10, d / 10]);
  const m = new THREE.MeshStandardMaterial({ color: "#4a9fd0", map: t, transparent: true, opacity: 0.82, roughness: 0.12, metalness: 0.1 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); mesh.rotation.x = -Math.PI / 2; mesh.receiveShadow = true;
  const g = new THREE.Group(); g.add(mesh);
  g.userData.setT = (tt) => { t.offset.set(tt * 0.04, tt * 0.06); };
  return g;
}

// ---------- RIPPLE RINGS — expanding rings on water (drop / ball / swimming dog); userData.setT(t) ----------
export function ripples(n = 3, r = 1.5) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7, depthWrite: false });
  const rs = []; for (let i = 0; i < n; i++) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40), m.clone()); ring.rotation.x = -Math.PI / 2; g.add(ring); rs.push(ring); }
  g.userData.setT = (t) => rs.forEach((ring, i) => { const u = (t * 0.8 + i / n) % 1; ring.scale.setScalar(0.2 + u * r); ring.material.opacity = 0.7 * (1 - u); });
  g.userData.setT(0.3);
  return g;
}

// ---------- ROWBOAT — 9 long, 3.6 wide, hull 1.4 deep, pointed bow towards -z; seats at userData.seats (local) ----------
export function boat(col = "#e8473a") {
  const g = new THREE.Group();
  const L = 9, Wd = 3.6, Hh = 1.4;
  const shape = new THREE.Shape(); shape.moveTo(-Wd / 2, -L / 2 + 0.6); shape.quadraticCurveTo(-Wd / 2, -L / 2, -Wd / 2 + 0.6, -L / 2); shape.lineTo(Wd / 2 - 0.6, -L / 2); shape.quadraticCurveTo(Wd / 2, -L / 2, Wd / 2, -L / 2 + 0.6); shape.lineTo(Wd / 2, L / 2 - 2.6); shape.quadraticCurveTo(Wd / 2, L / 2 - 0.4, 0, L / 2); shape.quadraticCurveTo(-Wd / 2, L / 2 - 0.4, -Wd / 2, L / 2 - 2.6); shape.lineTo(-Wd / 2, -L / 2 + 0.6);
  const hole = new THREE.Path(); const k = 0.25; hole.moveTo(-Wd / 2 + k, -L / 2 + 0.6); hole.quadraticCurveTo(-Wd / 2 + k, -L / 2 + k, -Wd / 2 + 0.6, -L / 2 + k); hole.lineTo(Wd / 2 - 0.6, -L / 2 + k); hole.quadraticCurveTo(Wd / 2 - k, -L / 2 + k, Wd / 2 - k, -L / 2 + 0.6); hole.lineTo(Wd / 2 - k, L / 2 - 2.7); hole.quadraticCurveTo(Wd / 2 - k, L / 2 - 0.7, 0, L / 2 - k * 1.6); hole.quadraticCurveTo(-Wd / 2 + k, L / 2 - 0.7, -Wd / 2 + k, L / 2 - 2.7); hole.lineTo(-Wd / 2 + k, -L / 2 + 0.6);
  shape.holes.push(hole);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: Hh, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), [M("#ffffff", { roughness: 0.5 }), M(col, { roughness: 0.45 })]);
  hull.rotation.x = -Math.PI / 2; hull.position.y = 0; hull.castShadow = true; g.add(hull);
  const bottom = new THREE.Mesh(new THREE.ShapeGeometry(shape), M("#8a5a30", { roughness: 0.8 })); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.12; g.add(bottom);
  const wood = M("#b07a45", { roughness: 0.7 });
  g.userData.seats = [];
  for (const z of [-2.6, 0.2, 2.4]) { const w = z > 2 ? Wd - 1.4 : Wd - 0.4; const s = rb(w, 0.18, 0.9, wood, 0.04); at(s, 0, 0.85, z); g.add(s); g.userData.seats.push(new THREE.Vector3(0, 0.94, z)); }
  // oars
  for (const s of [-1, 1]) { const oar = new THREE.Group(); at(oar, s * (Wd / 2 + 0.05), Hh, 0.2); g.add(oar); const sh = cy(0.06, 0.06, 5, wood, 8); at(sh, s * 1.6, -0.5, 0, 0, 0, s * 1.2); oar.add(sh); const bl = rb(0.12, 1.4, 0.55, wood, 0.05); at(bl, s * 3.6, -1.5, 0, 0, 0, s * 1.2); oar.add(bl); const lock = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 12), M("#9aa0a8", { metalness: 0.8 })); oar.add(lock); (g.userData.oars ||= []).push(oar); }
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.6), M("#ffffff", { map: tex(256, 72, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 44px Georgia, serif"; c.textAlign = "center"; c.fillText("SCHOOL", w / 2, 52); }), transparent: true }));
  at(nm, Wd / 2 + 0.09, 0.75, -1.6, 0, Math.PI / 2); g.add(nm); const nm2 = nm.clone(); at(nm2, -Wd / 2 - 0.09, 0.75, -1.6, 0, -Math.PI / 2); g.add(nm2);
  g.userData.setT = (t) => { (g.userData.oars || []).forEach((o, i) => { o.rotation.y = Math.sin(t * 3) * 0.5 * (i ? 1 : -1); o.rotation.z = Math.cos(t * 3) * 0.2 * (i ? -1 : 1); }); };
  return g;
}

// ---------- CHALKBOARD on a stand (≈6.5 tall, 7 wide) ----------
export function chalkboard(lines = ["2 + 2 = 4", "RAIN = HUSS?"]) {
  const g = new THREE.Group(), wood = M("#8a5a30", { roughness: 0.7 });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.8), M("#ffffff", { map: tex(512, 296, (c, w, h) => { c.fillStyle = "#2f5a3f"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,0.08)"; for (let i = 0; i < 30; i++) c.fillRect((i * 97) % w, (i * 53) % h, 60, 3); c.fillStyle = "#f4f4ec"; c.font = "bold 52px 'Comic Sans MS', cursive, sans-serif"; c.textAlign = "left"; lines.forEach((l, i) => c.fillText(l, 36, 90 + i * 80)); c.strokeStyle = "#f4f4ec"; c.lineWidth = 4; c.beginPath(); c.arc(430, 230, 30, 0, 7); c.stroke(); }), roughness: 0.9 }));
  at(board, 0, 4.4, 0.08); g.add(board);
  for (const [x, y, w, h] of [[0, 6.4, 7.0, 0.25], [0, 2.4, 7.0, 0.25], [-3.4, 4.4, 0.25, 4.2], [3.4, 4.4, 0.25, 4.2]]) { const b = rb(w, h, 0.3, wood, 0.05); at(b, x, y, 0); g.add(b); }
  const tray = rb(6.6, 0.12, 0.5, wood, 0.03); at(tray, 0, 2.5, 0.3); g.add(tray);
  const chalk = cy(0.05, 0.05, 0.45, M("#ffffff"), 8); at(chalk, 1.5, 2.62, 0.35, 0, 0, Math.PI / 2); g.add(chalk);
  for (const s of [-1, 1]) { const leg = rb(0.25, 2.5, 0.25, wood, 0.05); at(leg, s * 3.0, 1.2, 0); g.add(leg); const foot = rb(0.3, 0.2, 2.2, wood, 0.05); at(foot, s * 3.0, 0.1, 0); g.add(foot); }
  return g;
}

// ---------- BAN SIGN — round "no basketball" sign on a post (≈7 tall) + text plate ----------
export function banSign() {
  const g = new THREE.Group();
  const post = cy(0.14, 0.14, 7, M("#9aa0a8", { metalness: 0.7, roughness: 0.3 }), 12); at(post, 0, 3.5, 0); g.add(post);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 40), [M("#e53935"), M("#ffffff", { map: tex(256, 256, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8792b"; c.beginPath(); c.arc(w / 2, h / 2, 70, 0, 7); c.fill(); c.strokeStyle = "#222"; c.lineWidth = 7; c.beginPath(); c.arc(w / 2, h / 2, 70, 0, 7); c.moveTo(w / 2 - 70, h / 2); c.lineTo(w / 2 + 70, h / 2); c.moveTo(w / 2, h / 2 - 70); c.lineTo(w / 2, h / 2 + 70); c.stroke(); c.strokeStyle = "#e53935"; c.lineWidth = 26; c.beginPath(); c.arc(w / 2, h / 2, 112, 0, 7); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 80, h / 2 - 80); c.lineTo(w / 2 + 80, h / 2 + 80); c.stroke(); }), roughness: 0.5 }), M("#d0d0d0")]);
  disc.rotation.x = Math.PI / 2; disc.rotation.y = Math.PI; at(disc, 0, 6.1, 0.18, Math.PI / 2); g.add(disc);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 0.08), [M("#fff"), M("#fff"), M("#fff"), M("#fff"), M("#ffffff", { map: tex(512, 150, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e53935"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#c62828"; c.font = "900 64px Montserrat, sans-serif"; c.textAlign = "center"; c.fillText("NO HUSS!", w / 2, 100); }) }), M("#fff")]);
  at(plate, 0, 4.1, 0.15); g.add(plate);
  return g;
}

// ---------- CALENDAR — wall calendar (3 wide x 3.6 tall, faces +z); userData.setDays(n crossed) ----------
export function calendar() {
  const g = new THREE.Group(); let last = -1;
  const draw = (n) => tex(384, 460, (c, w, h) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#e53935"; c.fillRect(0, 0, w, 86); c.fillStyle = "#fff"; c.font = "900 50px Montserrat, sans-serif"; c.textAlign = "center"; c.fillText("NO RAIN", w / 2, 62);
    for (let i = 0; i < 30; i++) { const x = 14 + (i % 6) * 60, y = 100 + Math.floor(i / 6) * 70; c.strokeStyle = "#ccc"; c.lineWidth = 2; c.strokeRect(x, y, 56, 64); c.fillStyle = "#555"; c.font = "bold 20px sans-serif"; c.textAlign = "left"; c.fillText(String(i + 1), x + 5, y + 22);
      c.fillStyle = "#ffb300"; c.beginPath(); c.arc(x + 36, y + 42, 10, 0, 7); c.fill();
      if (i < n) { c.strokeStyle = "#d62d20"; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 6, y + 8); c.lineTo(x + 50, y + 58); c.moveTo(x + 50, y + 8); c.lineTo(x + 6, y + 58); c.stroke(); } }
  });
  const mat = M("#ffffff", { map: draw(0), roughness: 0.8 });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.6), mat); at(page, 0, 0, 0.03); g.add(page);
  const back = rb(3.1, 3.7, 0.05, M("#dddddd"), 0.02); g.add(back);
  for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 12), M("#888", { metalness: 0.8 })); at(r, -1.2 + i * 0.4, 1.8, 0.05); g.add(r); }
  const nail = sp(0.06, M("#555"), 8, 6); at(nail, 0, 2.05, 0.05); g.add(nail);
  g.userData.setDays = (n) => { n = Math.max(0, Math.min(30, Math.floor(n))); if (n !== last) { last = n; mat.map = draw(n); mat.needsUpdate = true; } };
  g.position.y = 3; // preview: lift off the floor (sets place it on a wall)
  return g;
}

// ---------- PODIUM — mayor's lectern with town seal (≈3.6 tall) ----------
export function podium() {
  const g = new THREE.Group();
  const body = rb(2.6, 3.4, 1.6, M("#6b3f22", { roughness: 0.5 }), 0.1); at(body, 0, 1.7, 0); g.add(body);
  const top = rb(3.0, 0.25, 2.0, M("#4e2c16", { roughness: 0.5 }), 0.06); at(top, 0, 3.5, -0.1, -0.18); g.add(top);
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), M("#ffffff", { map: tex(256, 256, (c, w, h) => { c.fillStyle = "#f5c542"; c.beginPath(); c.arc(w / 2, h / 2, 126, 0, 7); c.fill(); c.fillStyle = "#2a3f9e"; c.beginPath(); c.arc(w / 2, h / 2, 100, 0, 7); c.fill(); c.fillStyle = "#f5c542"; c.font = "900 120px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("H", w / 2, h / 2 + 6); }), transparent: true, metalness: 0.3, roughness: 0.4 }));
  at(seal, 0, 2.2, 0.81); g.add(seal);
  const mic = cy(0.04, 0.04, 1.0, M("#222"), 8); at(mic, 0.6, 4.0, 0.2, 0.5); g.add(mic); const mh = sp(0.14, M("#333", { roughness: 0.3 }), 12, 8); at(mh, 0.6, 4.45, 0.45); g.add(mh);
  return g;
}

// ---------- SWIM RING — striped float (outer r 1.6), lies flat at y=0 ----------
export function swimRing() {
  const t = tex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#ff7a1a"; c.fillRect(i * 32, 0, 32, h); } });
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.45, 18, 40), M("#ffffff", { map: t, roughness: 0.35 })); r.rotation.x = -Math.PI / 2; r.position.y = 0.45; r.castShadow = true;
  const g = new THREE.Group(); g.add(r); return g;
}
