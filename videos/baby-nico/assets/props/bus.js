// Props for BUS NICO — "In this town, everyone got on the mystery bus… except me". Every prop is checked alone (preview/) first.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./lib.js";

// ---------- BIG PURPLE BUS — ≈15 long (x), 6.2 tall, 4.4 wide; front toward +x, door on the +z side; wheels on y=0 ----------
// userData.setLights(k) headlights + destination sign glow, setDoor(0..1)
export function bigBus(col = "#7b3fe4", sign = "SUNNY ISLAND") {
  const g = new THREE.Group();
  const L = 15, W = 4.4, H = 5.2, y0 = 1.0;
  const body = M(col, { roughness: 0.35, metalness: 0.1 }), stripe = M("#ffd23f", { roughness: 0.4 }), dark = M("#1e2230", { roughness: 0.6 });
  const glass = new THREE.MeshStandardMaterial({ color: "#1b2a44", roughness: 0.08, metalness: 0.4 });
  const b = rb(L, H, W, body, 0.45); at(b, 0, y0 + H / 2, 0); g.add(b);
  const roof = rb(L - 1.4, 0.35, W - 0.8, M("#e9e6f5", { roughness: 0.5 }), 0.12); at(roof, -0.3, y0 + H + 0.15, 0); g.add(roof);
  // side windows (both sides) + yellow stripe
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const w = rb(1.75, 1.7, 0.08, glass, 0.12); at(w, -5.6 + i * 2.05, y0 + 3.55, s * (W / 2 + 0.01)); g.add(w); }
    const st = bx(L - 0.9, 0.38, 0.06, stripe); at(st, 0, y0 + 2.2, s * (W / 2 + 0.02)); g.add(st);
  }
  // windscreen + rear window
  const ws = rb(0.1, 2.4, W - 0.7, glass, 0.15); at(ws, L / 2 + 0.01, y0 + 3.35, 0); g.add(ws);
  const rw = rb(0.1, 1.6, W - 1.2, glass, 0.15); at(rw, -L / 2 - 0.01, y0 + 3.7, 0); g.add(rw);
  // destination sign (front, above windscreen + side)
  const signT = tex(512, 96, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffb627"; c.font = "900 60px Montserrat, Arial, sans-serif"; c.textAlign = "center"; c.fillText(sign, w / 2, 70); });
  const signM = new THREE.MeshStandardMaterial({ map: signT, emissive: "#ffffff", emissiveMap: signT, emissiveIntensity: 0.6, roughness: 0.4 });
  const fs = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.9, 0.62), signM); at(fs, L / 2 + 0.07, y0 + H - 0.45, 0, 0, Math.PI / 2, 0); g.add(fs);
  const ss = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.62), signM); at(ss, 3.2, y0 + H - 0.38, W / 2 + 0.03); g.add(ss);
  // door (+z side, near the front)
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.9), new THREE.MeshBasicMaterial({ color: "#07080c" })); at(hole, 5.7, y0 + 2.0, W / 2 + 0.015); g.add(hole);
  const door = new THREE.Group(); at(door, 5.7, y0 + 0.05, W / 2 + 0.03); g.add(door);
  const dp = rb(1.7, 3.9, 0.1, glass, 0.08); at(dp, 0, 1.95, 0); door.add(dp);
  const df = rb(1.8, 4.0, 0.06, M("#d9d4ef", { roughness: 0.4 }), 0.06); at(df, 0, 1.95, -0.03); door.add(df);
  // bumpers, wheels, lights
  for (const x of [L / 2 + 0.05, -L / 2 - 0.05]) { const bp = rb(0.4, 0.55, W - 0.2, dark, 0.15); at(bp, x, y0 + 0.3, 0); g.add(bp); }
  const wm = M("#15161c", { roughness: 0.8 }), hub = M("#c9ced6", { metalness: 0.7, roughness: 0.3 });
  for (const x of [4.6, -4.6]) for (const s of [-1, 1]) { const w = cy(0.95, 0.95, 0.7, wm, 20); at(w, x, 0.95, s * (W / 2 - 0.25), Math.PI / 2, 0, 0); g.add(w); const h2 = cy(0.45, 0.45, 0.72, hub, 14); at(h2, x, 0.95, s * (W / 2 - 0.24), Math.PI / 2, 0, 0); g.add(h2); }
  const hlM = new THREE.MeshStandardMaterial({ color: "#fff8de", emissive: "#fff2c0", emissiveIntensity: 0.4 });
  for (const s of [-1, 1]) { const hl = cy(0.32, 0.32, 0.1, hlM, 16); at(hl, L / 2 + 0.06, y0 + 0.95, s * 1.5, 0, 0, Math.PI / 2); g.add(hl); }
  const tlM = new THREE.MeshStandardMaterial({ color: "#d61f2b", emissive: "#ff2a2a", emissiveIntensity: 0.3 });
  for (const s of [-1, 1]) { const tl = rb(0.1, 0.6, 0.45, tlM, 0.05); at(tl, -L / 2 - 0.06, y0 + 1.1, s * 1.7); g.add(tl); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.userData.setLights = (k) => { hlM.emissiveIntensity = 0.4 + 2.6 * k; signM.emissiveIntensity = 0.6 + 1.4 * k; tlM.emissiveIntensity = 0.3 + 1.5 * k; };
  g.userData.setDoor = (k) => { door.position.x = 5.7 - k * 1.85; door.position.z = W / 2 + 0.03 + k * 0.12; };
  return g;
}

// ---------- SUITCASE — rolling suitcase ≈1.5 tall (body 1.15) with handle; origin at its bottom ----------
export function suitcase(col = "#ff7a1a") {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.45 }), d = M("#2a2f38", { roughness: 0.5 });
  const b = rb(0.85, 1.15, 0.45, m, 0.1); at(b, 0, 0.68, 0); g.add(b);
  for (const y of [0.4, 0.95]) { const r = bx(0.87, 0.05, 0.47, d); at(r, 0, y, 0); g.add(r); }
  for (const x of [-0.3, 0.3]) { const p = cy(0.025, 0.025, 0.55, d, 6); at(p, x, 1.5, -0.12); g.add(p); }
  const hd = rb(0.68, 0.06, 0.08, d, 0.03); at(hd, 0, 1.78, -0.12); g.add(hd);
  for (const x of [-0.3, 0.3]) { const w = cy(0.07, 0.07, 0.05, d, 10); at(w, x, 0.07, -0.18, 0, 0, Math.PI / 2); g.add(w); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- SMARTPHONE — 1.0 tall, screen faces +z; userData.setScreen(mode, t): "off" | "alert" | "call" | "home" ----------
export function phone() {
  const g = new THREE.Group();
  const c = document.createElement("canvas"); c.width = 300; c.height = 600; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const bod = rb(0.52, 1.0, 0.06, M("#20232b", { roughness: 0.3, metalness: 0.4 }), 0.06); g.add(bod);
  const scrM = new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 1.0, roughness: 0.2 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.92), scrM); scr.position.z = 0.032; g.add(scr);
  let last = "";
  g.userData.setScreen = (mode, tt = 0) => {
    const key = mode + (mode === "alert" ? Math.floor(tt * 3) % 2 : "");
    if (key === last) return; last = key; const x = c.getContext("2d"); x.textAlign = "center";
    if (mode === "off") { x.fillStyle = "#05060a"; x.fillRect(0, 0, 300, 600); }
    else if (mode === "alert") {
      x.fillStyle = "#14070a"; x.fillRect(0, 0, 300, 600); const on = Math.floor(tt * 3) % 2 === 0;
      x.fillStyle = on ? "#e3172b" : "#a10f1e"; x.fillRect(0, 70, 300, 90); x.fillStyle = "#fff"; x.font = "900 30px Montserrat, Arial, sans-serif"; x.fillText("EMERGENCY", 150, 110); x.fillText("ALERT", 150, 145);
      x.fillStyle = "#ffd23f"; x.beginPath(); x.moveTo(150, 190); x.lineTo(205, 285); x.lineTo(95, 285); x.closePath(); x.fill(); x.fillStyle = "#111"; x.font = "900 60px Arial"; x.fillText("!", 150, 278);
      x.fillStyle = "#fff"; x.font = "800 27px Montserrat, Arial, sans-serif"; ["LAST BUS", "TOMORROW."].forEach((l, i) => x.fillText(l, 150, 345 + i * 36));
      x.fillStyle = "#ff5a5a"; ["ONE PASSENGER", "IS STILL", "MISSING."].forEach((l, i) => x.fillText(l, 150, 440 + i * 36));
    } else if (mode === "call") {
      const gr = x.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "#1d3b2a"); gr.addColorStop(1, "#0b1510"); x.fillStyle = gr; x.fillRect(0, 0, 300, 600);
      x.fillStyle = "#2fae6a"; x.beginPath(); x.arc(150, 190, 62, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "900 70px Montserrat, Arial"; x.fillText("K", 150, 215);
      x.font = "800 40px Montserrat, Arial, sans-serif"; x.fillText("Kevin", 150, 310); x.font = "500 24px Montserrat, Arial"; x.fillStyle = "#b9e8cc"; x.fillText("incoming call…", 150, 345);
      x.fillStyle = "#e3172b"; x.beginPath(); x.arc(80, 500, 38, 0, 7); x.fill(); x.fillStyle = "#2fbf5a"; x.beginPath(); x.arc(220, 500, 38, 0, 7); x.fill();
    } else { x.fillStyle = "#3a6fd8"; x.fillRect(0, 0, 300, 600); for (let i = 0; i < 12; i++) { x.fillStyle = ["#ffd23f", "#ff5fa2", "#7bd389", "#fff"][i % 4]; x.fillRect(40 + (i % 3) * 80, 120 + Math.floor(i / 3) * 90, 56, 56); } }
    t.needsUpdate = true;
  };
  g.userData.setScreen("off"); g.userData.scrM = scrM;
  return g;
}

// ---------- PIZZA — 2.0 wide pizza on a board, one slice missing ----------
export function pizza() {
  const g = new THREE.Group();
  const board = cy(1.15, 1.15, 0.08, M("#b9874f", { roughness: 0.7 }), 32); at(board, 0, 0.04, 0); g.add(board);
  const th0 = 0.7, thL = Math.PI * 2 - 0.7;
  const crust = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.14, 40, 1, false, th0, thL), M("#e0a75a", { roughness: 0.8 })); crust.position.y = 0.15; g.add(crust);
  const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.02, 40, 1, false, th0, thL), M("#f2c14e", { roughness: 0.6 })); sauce.position.y = 0.23; g.add(sauce);
  const pm = M("#c0392b", { roughness: 0.5 });
  for (const [r, a] of [[0.5, 1.2], [0.55, 2.4], [0.3, 3.3], [0.62, 3.9], [0.45, 4.8], [0.65, 5.6], [0.2, 5.0], [0.35, 2.0]]) { const p = cy(0.13, 0.13, 0.03, pm, 14); at(p, Math.sin(a) * r, 0.25, Math.cos(a) * r); g.add(p); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- GAME CONTROLLER — ≈0.9 wide; buttons on top (+y) ----------
export function controller(col = "#2a2f38") {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.4 });
  const b = rb(0.62, 0.14, 0.38, m, 0.07); g.add(b);
  for (const s of [-1, 1]) { const h = sp(0.2, m, 14, 10); h.scale.set(1, 0.5, 1.2); at(h, s * 0.3, -0.02, 0.1); g.add(h); }
  const bc = ["#ffd23f", "#4cc9f0", "#ff5fa2", "#7bd389"]; [[0.18, -0.06], [0.26, 0.02], [0.18, 0.1], [0.1, 0.02]].forEach(([x, z], i) => { const k = cy(0.035, 0.035, 0.04, M(bc[i]), 10); at(k, x, 0.08, z); g.add(k); });
  for (const s of [-1, 1]) { const st = cy(0.05, 0.05, 0.06, M("#111"), 10); at(st, s * -0.14 + (s > 0 ? 0 : 0), 0.09, 0.04 + (s > 0 ? 0.06 : 0)); g.add(st); }
  return g;
}

// ---------- SIGN ON A STAND — "SCHOOL / CLOSED" board on two legs (≈3.2 tall); text faces +z ----------
export function standSign(lines = ["SCHOOL", "CLOSED"], col = "#d62d20") {
  const g = new THREE.Group(); const wood = M("#8a5a30", { roughness: 0.7 });
  for (const x of [-1.0, 1.0]) { const l = bx(0.14, 3.2, 0.14, wood); at(l, x, 1.6, -0.05); g.add(l); }
  const t = tex(512, 320, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.strokeStyle = col; c.lineWidth = 22; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = col; c.textAlign = "center"; c.font = "900 96px Montserrat, Arial, sans-serif"; lines.forEach((l, i) => c.fillText(l, w / 2, 135 + i * 115)); });
  const b = rb(2.6, 1.6, 0.12, M("#ffffff", { map: t, roughness: 0.6 }), 0.05); at(b, 0, 2.35, 0.05); g.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.5), M("#ffffff", { map: t, roughness: 0.6 })); at(f, 0, 2.35, 0.115); g.add(f);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- WALL WITH A WINDOW — inside view (camera behind it, looking toward +z through the hole) ----------
// w x h wall, hole hw x hh centred at y = hy; curtains; origin at the floor centre
export function windowWall(w = 12, h = 9, hw = 3.4, hh = 3.6, hy = 4.4, col = "#e9d8c4") {
  const g = new THREE.Group(); const m = M(col, { roughness: 0.85, side: THREE.DoubleSide }), tr = M("#ffffff", { roughness: 0.5 });
  const sideW = (w - hw) / 2;
  for (const s of [-1, 1]) { const p = bx(sideW, h, 0.3, m); at(p, s * (hw / 2 + sideW / 2), h / 2, 0); g.add(p); }
  const bot = bx(hw, hy - hh / 2, 0.3, m); at(bot, 0, (hy - hh / 2) / 2, 0); g.add(bot);
  const topH = h - (hy + hh / 2); const top = bx(hw, topH, 0.3, m); at(top, 0, hy + hh / 2 + topH / 2, 0); g.add(top);
  for (const [x, y, ww, hh2] of [[0, hy - hh / 2, hw + 0.4, 0.22], [0, hy + hh / 2, hw + 0.4, 0.22], [-hw / 2, hy, 0.22, hh + 0.2], [hw / 2, hy, 0.22, hh + 0.2], [0, hy, 0.1, hh], [0, hy, hw, 0.1]]) { const f = bx(ww, hh2, 0.36, tr); at(f, x, y, 0); g.add(f); }
  const sill = bx(hw + 0.8, 0.16, 0.7, tr); at(sill, 0, hy - hh / 2 - 0.1, -0.3); g.add(sill);
  const cm = M("#7a4fb0", { roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const cu = new THREE.Mesh(new THREE.BoxGeometry(0.9, hh + 1.2, 0.12), cm); at(cu, s * (hw / 2 + 0.25), hy + 0.2, -0.35); cu.castShadow = true; g.add(cu); }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(hw, hh), new THREE.MeshStandardMaterial({ color: "#9fc4e8", transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); at(glass, 0, hy, 0.02); g.add(glass);
  g.userData.glass = glass;
  return g;
}

// ---------- preview helpers ----------
export function _busFront() { const b = bigBus(); b.userData.setLights(1); b.scale.setScalar(0.3); return b; }
export function _phoneAlert() { const p = phone(); p.userData.setScreen("alert", 0); p.scale.setScalar(2.4); p.position.y = 1.3; return p; }
export function _phoneCall() { const p = phone(); p.userData.setScreen("call", 0); p.scale.setScalar(2.4); p.position.y = 1.3; return p; }
export function _ctrl() { const c = controller(); c.scale.setScalar(2.2); c.position.y = 0.5; return c; }
export function _win() { const w = windowWall(); w.scale.setScalar(0.3); w.rotation.y = Math.PI; return w; }
