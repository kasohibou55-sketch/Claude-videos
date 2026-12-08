// Props for ABUELA HUSS — every prop is built and checked alone (preview/) before being used in a set.
// Units: studs (adult R6 avatar = 5.3 tall). Props sit on y=0 unless noted. Everything animates from t only.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./lib.js";

// ---------- TELENOVELA picture (canvas texture, 16:9) — shared by the big screen and the TV ----------
let TELE = null;
export function telenovelaTex() {
  if (TELE) return TELE;
  TELE = tex(1024, 576, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ff7eb6"); g.addColorStop(1, "#7a2ea8"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // curtains
    c.fillStyle = "#b3123c"; for (const x of [0, w - 150]) { c.fillRect(x, 0, 150, h); c.fillStyle = "rgba(0,0,0,0.18)"; for (let i = 0; i < 5; i++) c.fillRect(x + 12 + i * 28, 0, 8, h); c.fillStyle = "#b3123c"; }
    // big heart
    const heart = (x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s * 0.35); c.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.35); c.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.8, x, y + s); c.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.35); c.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.35); c.fill(); };
    heart(w / 2, 120, 260, "rgba(255,255,255,0.35)");
    for (const [x, y, s] of [[230, 70, 60], [800, 90, 50], [520, 40, 40], [300, 300, 36], [740, 320, 44]]) heart(x, y, s, "#ff2d6f");
    // two blocky lovers (Roblox heads) looking at each other
    const head = (x, y, skin, hair, must, flip) => {
      c.fillStyle = "#1d2a6b"; c.fillRect(x - 110, y + 120, 220, 200); // torso
      c.fillStyle = skin; c.beginPath(); c.roundRect(x - 85, y - 60, 170, 170, 46); c.fill();
      c.fillStyle = hair; if (must) { c.beginPath(); c.roundRect(x - 92, y - 78, 184, 60, 26); c.fill(); } else { c.beginPath(); c.roundRect(x - 104, y - 84, 208, 90, 40); c.fill(); c.fillRect(x - 108, y - 40, 40, 200); c.fillRect(x + 68, y - 40, 40, 200); }
      c.fillStyle = "#111"; for (const ex of [-30, 30]) { c.beginPath(); c.ellipse(x + ex + flip * 8, y + 20, 11, 15, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#fff"; for (const ex of [-30, 30]) { c.beginPath(); c.arc(x + ex + flip * 8 + 3, y + 14, 4, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = "#111"; c.lineWidth = 6; c.beginPath(); c.arc(x + flip * 8, y + 62, 18, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      if (must) { c.fillStyle = "#3a2414"; c.beginPath(); c.ellipse(x + flip * 8 - 18, y + 52, 22, 8, -0.2, 0, Math.PI * 2); c.ellipse(x + flip * 8 + 18, y + 52, 22, 8, 0.2, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#7fd3ff"; c.beginPath(); c.ellipse(x + flip * 8 - 46, y + 50, 7, 13, 0, 0, Math.PI * 2); c.fill(); // tear
    };
    head(370, 250, "#f2c79b", "#2a1a10", true, 1);
    head(660, 250, "#e9b48a", "#6b2a16", false, -1);
    // title band
    c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(0, h - 120, w, 120);
    c.fillStyle = "#ffd400"; c.font = "900 64px M, Arial Black, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("AMOR ETERNO", w / 2, h - 72);
    c.fillStyle = "#ffffff"; c.font = "700 26px M, Arial, sans-serif"; c.fillText("CAPÍTULO 845", w / 2, h - 26);
  });
  return TELE;
}

// ---------- CANE — wooden walking stick, origin at the rubber tip, crook at y≈3.2 opening towards +z ----------
export function cane() {
  const g = new THREE.Group(), wood = M("#7a4a24", { roughness: 0.5 });
  const shaft = cy(0.085, 0.085, 3.0, wood, 14); at(shaft, 0, 1.6, 0); g.add(shaft);
  const crook = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 12, 24, Math.PI), wood); crook.castShadow = true; at(crook, 0, 3.1, 0.32, 0, Math.PI / 2, 0); g.add(crook);
  const tip = cy(0.1, 0.1, 0.16, M("#222222", { roughness: 0.9 }), 14); at(tip, 0, 0.08, 0); g.add(tip);
  const band = cy(0.095, 0.095, 0.08, M("#d9b14a", { metalness: 0.6, roughness: 0.3 }), 14); at(band, 0, 2.9, 0); g.add(band);
  return g;
}

// ---------- KNITTING — two crossed needles with a striped scarf hanging below; origin at the needles ----------
// userData.setLen(L) : scarf length (0.3 .. 3)
export function knitting(col = "#e63946", col2 = "#ffffff") {
  const g = new THREE.Group(), steel = M("#c9ced6", { metalness: 0.7, roughness: 0.3 });
  for (const s of [-1, 1]) { const n = cy(0.035, 0.035, 1.6, steel, 8); at(n, 0, 0, 0, 0, 0, s * 0.55 + Math.PI / 2); g.add(n); const k = sp(0.08, M(col)); k.position.set(s * 0.68, s * 0.42, 0); g.add(k); }
  const scarfT = tex(64, 512, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? col2 : col; c.fillRect(0, i * 32, w, 32); } c.fillStyle = "rgba(0,0,0,0.08)"; for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 ? 0 : 4; x < w; x += 8) c.fillRect(x, y, 4, 4); });
  const scarf = rb(0.8, 1, 0.12, M("#ffffff", { map: scarfT, roughness: 0.95 }), 0.05); g.add(scarf);
  const fr = new THREE.Group(); g.add(fr);
  for (let i = 0; i < 5; i++) { const f = cy(0.03, 0.03, 0.3, M(col, { roughness: 0.95 }), 6); f.position.set(-0.3 + i * 0.15, -0.15, 0); fr.add(f); }
  g.userData.setLen = (L) => { L = Math.max(0.3, L); scarf.scale.y = L; scarf.position.y = -0.05 - L / 2; scarfT.repeat.set(1, L / 3); scarfT.wrapT = THREE.RepeatWrapping; fr.position.y = -0.05 - L; };
  g.userData.setLen(1);
  return g;
}

// ---------- YARN BALL (r≈0.4) ----------
export function yarnBall(col = "#e63946") {
  const g = new THREE.Group();
  const t = tex(256, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3; for (let i = -20; i < 40; i++) { c.beginPath(); c.moveTo(i * 12, 0); c.lineTo(i * 12 + 60, h); c.stroke(); } });
  const b = sp(0.4, M("#ffffff", { map: t, roughness: 0.95 })); at(b, 0, 0.4, 0); g.add(b);
  return g;
}

// ---------- AUTOGRAPH BOOK — open notebook (≈1.4 x 1.0) with a pen; origin at the spine, pages face +z ----------
export function autographBook() {
  const g = new THREE.Group();
  const page = tex(256, 192, (c, w, h) => { c.fillStyle = "#fffdf4"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b8d4f0"; c.lineWidth = 2; for (let y = 30; y < h; y += 22) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); } c.strokeStyle = "#1a3fa0"; c.lineWidth = 5; c.beginPath(); c.moveTo(40, 120); c.bezierCurveTo(60, 40, 90, 160, 110, 90); c.bezierCurveTo(130, 40, 150, 150, 175, 100); c.bezierCurveTo(190, 80, 210, 110, 225, 95); c.stroke(); c.fillStyle = "#e63946"; c.font = "bold 26px sans-serif"; c.fillText("♥", 200, 160); });
  const cover = rb(1.5, 1.05, 0.06, M("#c0392b"), 0.02); at(cover, 0, 0, -0.04); g.add(cover);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.98), M("#ffffff", { map: page, roughness: 0.9 })); at(p, s * 0.36, 0, 0.0, 0, -s * 0.12, 0); g.add(p); }
  const pen = new THREE.Group(); const body = cy(0.04, 0.04, 0.7, M("#1a3fa0"), 8); pen.add(body); const nib = cy(0.0, 0.04, 0.1, M("#222"), 8); at(nib, 0, -0.4, 0); pen.add(nib);
  at(pen, 0.5, 0.15, 0.12, 0, 0, 0.7); g.add(pen); g.userData.pen = pen;
  return g;
}

// ---------- WALL CLOCK — round, radius 1.4, face towards +z, origin at the centre ----------
// userData.setTime(h, m)
export function wallClock() {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), M("#ffffff", { map: tex(512, 512, (c, w, h) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#222"; c.font = "bold 64px M, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), w / 2 + Math.sin(a) * 190, h / 2 - Math.cos(a) * 190); } for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r1 = i % 5 ? 236 : 226; c.fillRect(w / 2 + Math.sin(a) * r1 - 2, h / 2 - Math.cos(a) * r1 - 2, 4, 4); } }), roughness: 0.4 }));
  face.position.z = 0.08; g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 12, 48), M("#d62d20", { roughness: 0.4 })); rim.castShadow = true; rim.position.z = 0.1; g.add(rim);
  const back = cy(1.5, 1.5, 0.16, M("#d62d20"), 40); at(back, 0, 0, -0.06, Math.PI / 2, 0, 0); g.add(back);
  const hand = (L, wdt, col) => { const p = new THREE.Group(); const b = bx(wdt, L, 0.05, M(col)); b.position.y = L / 2 - 0.12; p.add(b); p.position.z = 0.16; g.add(p); return p; };
  const hh = hand(0.85, 0.12, "#111"), mh = hand(1.2, 0.08, "#111"); const pin = cy(0.09, 0.09, 0.1, M("#d62d20"), 12); at(pin, 0, 0, 0.22, Math.PI / 2, 0, 0); g.add(pin);
  g.userData.setTime = (h, m) => { mh.rotation.z = -(m / 60) * Math.PI * 2; hh.rotation.z = -((h % 12) / 12 + m / 720) * Math.PI * 2; };
  g.userData.setTime(7, 58);
  return g;
}

// ---------- BIG SCREEN (jumbotron) — frame 12 x 7, hangs on cables from y=+6 above its origin (screen centre) ----------
// userData.setMode("off" | "tele", t) ; screen faces +z
export function bigScreen() {
  const g = new THREE.Group(), frameM = M("#1d1f24", { roughness: 0.5 });
  const fr = rb(12.6, 8.4, 0.8, frameM, 0.2); fr.position.y = -0.4; g.add(fr);
  const offT = tex(512, 288, (c, w, h) => { const gg = c.createLinearGradient(0, 0, w, h); gg.addColorStop(0, "#151a28"); gg.addColorStop(1, "#2a3350"); c.fillStyle = gg; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,0.06)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.4, 0); c.lineTo(w * 0.15, h); c.lineTo(0, h); c.fill(); });
  const scrM = new THREE.MeshBasicMaterial({ map: offT, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.75), scrM); scr.position.z = 0.41; g.add(scr);
  const glow = new THREE.PointLight("#ff7eb6", 0, 20, 1.5); glow.position.set(0, 0, 3); g.add(glow);
  for (const s of [-1, 1]) { const cab = cy(0.05, 0.05, 6, M("#888", { metalness: 0.7 }), 6); at(cab, s * 5, 6.8, 0); g.add(cab); }
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.6), new THREE.MeshBasicMaterial({ map: tex(256, 45, (c, w, h) => { c.fillStyle = "#1d1f24"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffd400"; c.font = "900 30px M, Arial Black, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("HUSS ARENA", w / 2, h / 2 + 1); }), toneMapped: false }));
  logo.position.set(0, -4.0, 0.42); g.add(logo);
  g.userData.setMode = (mode, t = 0) => {
    const on = mode === "tele"; scrM.map = on ? telenovelaTex() : offT; scrM.needsUpdate = true;
    scrM.color.setScalar(on ? 0.92 + 0.08 * Math.sin(t * 9) : 1); glow.intensity = on ? 40 : 0;
  };
  g.userData.setMode("off");
  return g;
}

// ---------- TV PICTURE — 16:9 plane to lay over the Kenney televisionModern screen ----------
export function tvPicture(w = 3.2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 9 / 16), new THREE.MeshBasicMaterial({ map: telenovelaTex(), toneMapped: false }));
  return m;
}

// ---------- TROPHY — gold cup on a base, ≈2.4 tall ----------
export function trophy() {
  const g = new THREE.Group(), gold = M("#f2c230", { metalness: 0.85, roughness: 0.25 });
  const base = rb(1.2, 0.5, 1.2, M("#2b2b2b", { roughness: 0.4 }), 0.06); at(base, 0, 0.25, 0); g.add(base);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), M("#ffffff", { map: tex(128, 42, (c, w, h) => { c.fillStyle = "#d9b14a"; c.fillRect(0, 0, w, h); c.fillStyle = "#2b2b2b"; c.font = "900 24px M, Arial Black"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("#1", w / 2, h / 2 + 1); }) })); at(plate, 0, 0.25, 0.61); g.add(plate);
  const stem = cy(0.12, 0.2, 0.6, gold, 16); at(stem, 0, 0.8, 0); g.add(stem);
  const cup = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.15, 0), new THREE.Vector2(0.45, 0.15), new THREE.Vector2(0.62, 0.6), new THREE.Vector2(0.7, 1.2), new THREE.Vector2(0.66, 1.22)], 32), gold); cup.material.side = THREE.DoubleSide; cup.castShadow = true; at(cup, 0, 1.1, 0); g.add(cup);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 10, 20, Math.PI * 1.2), gold); at(h, s * 0.72, 1.75, 0, 0, 0, s > 0 ? -Math.PI * 0.6 : Math.PI * 0.4); g.add(h); }
  const ballT = sp(0.22, M("#e8772e")); at(ballT, 0, 2.45, 0); g.add(ballT);
  return g;
}

// ---------- FAN SIGN — handheld card on a stick; origin at the hand (bottom of the stick), card faces +z ----------
export function fanSign(text = "ABUELA", col = "#ffd400", ink = "#d62d20") {
  const g = new THREE.Group();
  const stick = cy(0.05, 0.05, 1.3, M("#c9a46a"), 8); at(stick, 0, 0.65, 0); g.add(stick);
  const card = rb(2.2, 1.1, 0.06, M("#ffffff"), 0.03); at(card, 0, 1.75, -0.02); g.add(card);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.0), M("#ffffff", { map: tex(420, 200, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.font = "900 " + (text.length > 7 ? 62 : 80) + "px M, Arial Black, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 4); }) })); at(face, 0, 1.75, 0.015); g.add(face);
  return g;
}

// preview helpers (states)
export function _screenOn() { const s = bigScreen(); s.userData.setMode("tele", 0); return s; }
export function _clock8() { const c = wallClock(); c.userData.setTime(8, 0); return c; }
export function _knitLong() { const k = knitting(); k.userData.setLen(2.4); return k; }
