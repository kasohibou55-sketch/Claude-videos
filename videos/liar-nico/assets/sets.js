// Sets for ABUELA HUSS (adds gym big screen + clock, living room)
// (from RAIN HUSS: (kit sets of TINY HUSS + yard + class + rain/flood/dry states) — each set is a group at its own x offset, built only from checked props.
import * as THREE from "three";
import { M, rb, bx, cy, sp, at, tex } from "./props/lib.js";
import * as L from "./props/lib.js";
import * as T from "./props/town.js";
import * as G from "./props/gym.js";
import * as RN from "./props/rain.js";
import * as AB from "./props/abuela.js";
import * as FL from "./props/float.js";
import * as QT from "./props/quiet.js";
import { loadModels, model, room, picture, planks, tiles, paint, topAt } from "./world.js";
export const X = { town: 0, court: 200, kitchen: 300, gym: 400, bed: 500, yard: 600, class: 700, living: 800, market: 900, hills: 1000 };
export const SETS = {}, REF = { grassMats: [], skies: [] };
function addSet(scene, name) { const g = new THREE.Group(); g.position.x = X[name]; scene.add(g); g.updateMatrixWorld(true); g.userData = { x: X[name], solids: [], lamps: [], name }; SETS[name] = g; return g; }
function lamp(S, x, y, z, color, power, dist, modes) { const l = new THREE.PointLight(color, 0, dist, 1.5); l.position.set(x, y, z); S.add(l); S.userData.lamps.push({ l, power, modes }); return l; }
function sky(top, bottom) { const m = skyMesh(top, bottom); REF.skies.push(m); return m; }
function skyMesh(top, bottom) { return new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: tex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, bottom); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) })); }
function clouds(S, n, seed) { let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); const m = M("#ffffff", { roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 }); for (let i = 0; i < n; i++) { const c = new THREE.Group(); for (let k = 0; k < 5; k++) { const b = sp(3 + r() * 2.5, m, 16, 12); b.position.set(k * 3.2 - 6, r() * 1.5, r() * 2); b.scale.y = 0.65; b.castShadow = false; c.add(b); } c.position.set(-150 + r() * 300, 60 + r() * 25, -120 - r() * 80); S.add(c); (REF.clouds ||= []).push(c); } }
function grassTex(w, d, c0, c1, c2) { return tex(256, 256, (g, W, H) => { g.fillStyle = c0; g.fillRect(0, 0, W, H); let s = 2; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1800; i++) { g.fillStyle = r() > 0.5 ? c1 : c2; g.fillRect(r() * W, r() * H, 3, 6); } }, [w / 8, d / 8]); }
function grass(S, w, d, z = 0) { const gm = M("#fff", { map: grassTex(w, d, "#6bbf4a", "#5fb240", "#79cd58"), roughness: 0.95 }); gm.userData = { green: gm.map, dry: grassTex(w, d, "#d8b95a", "#c9a548", "#e6cb74") }; REF.grassMats.push(gm); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), gm); m.rotation.x = -Math.PI / 2; m.position.z = z; m.receiveShadow = true; S.add(m); }
export async function buildSets(scene) {
  await loadModels(["sideTableDrawers", "loungeSofa", "televisionModern", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster", "tableCloth", "chairCushion", "pottedPlant", "rugRectangle", "rugRound", "bedSingle", "sideTableDrawers", "lampSquareTable", "bookcaseOpen", "bear", "plantSmall1", "desk", "chairDesk", "trashcan"]);
  // ===== TOWN: road along x, houses both sides =====
  {
    const S = addSet(scene, "town");
    S.add(sky("#4a9be8", "#cfeaff")); clouds(S, 10, 4); grass(S, 420, 260);
    const rd = T.road(240); S.add(rd);
    const V = [0, 1, 2, 3, 4];
    for (let i = 0; i < 12; i++) { if (i === 7) { const bk = RN.bakery(); at(bk, -88 + i * 16, 0, -18); S.add(bk); REF.bakery = bk; continue; } const h = T.house(V[i % 5], false); at(h, -88 + i * 16, 0, -18); S.add(h); REF["houseN" + i] = h; }
    for (let i = 0; i < 12; i++) { const h = T.house(V[(i + 2) % 5], false); at(h, -80 + i * 16, 0, 18, 0, Math.PI); S.add(h); }
    for (let i = 0; i < 12; i++) { const t = T.tree(i + 2); at(t, -82 + i * 16, 0, -9.5); S.add(t); const t2 = T.tree(i + 30); at(t2, -74 + i * 16, 0, 9.5); S.add(t2); }
    for (let i = 0; i < 10; i++) { const l = T.streetLamp(false); at(l, -76 + i * 16, 0, -4.9); S.add(l); const l2 = T.streetLamp(false); at(l2, -68 + i * 16, 0, 4.9, 0, Math.PI); S.add(l2); }
    for (let i = 0; i < 12; i++) { const m = T.mailbox(["#2b6cb0", "#c0392b", "#444", "#2f7a4a"][i % 4]); at(m, -84 + i * 16, 0, -7.6); S.add(m); }
    for (let i = 0; i < 12; i++) { const f = T.fence(9, "#ffffff"); at(f, -92 + i * 16, 0, -10.6); S.add(f); }
    const c1 = T.car("#e8473a"); at(c1, 14, 0, 2.2); S.add(c1); const c2 = T.car("#3b82f6"); at(c2, -50, 0, -2.2, 0, Math.PI); S.add(c2); const c3 = T.car("#f5c542"); at(c3, 46, 0, 2.2); S.add(c3);
    // height chart painted on house N5 side for the "one inch shorter" gag (wall x)
    const chart = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6), M("#fff", { map: tex(128, 480, (g, w, h) => { g.fillStyle = "#fffdf4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#333"; g.fillStyle = "#333"; g.font = "bold 22px sans-serif"; for (let i = 0; i <= 24; i++) { const y = h - (i / 24) * h; g.lineWidth = i % 4 ? 2 : 4; g.beginPath(); g.moveTo(i % 4 ? 70 : 50, y); g.lineTo(w, y); g.stroke(); if (i % 4 === 0 && i) g.fillText(String(i / 4) + "'", 6, y + 8); } }), roughness: 0.8 }));
    // RAIN HUSS: mayor podium + ban sign on the north sidewalk, flood sheet over the whole street
    const pod = RN.podium(); at(pod, -40, 0.35, -6.4); S.add(pod); REF.podium = pod;
    const ban = RN.banSign(); at(ban, -36.2, 0.35, -6.6, 0, -0.25); S.add(ban); REF.ban = ban;
    const fl = RN.floodWater(260, 70); fl.position.y = 1.7; fl.visible = false; S.add(fl); REF.flood = fl;
    at(chart, -24.5, 3.6, -7.55); S.add(chart); const board = rb(1.9, 6.4, 0.18, M("#8a5a30", { roughness: 0.7 }), 0.05); at(board, -24.5, 3.6, -7.7); S.add(board); const stake = rb(0.3, 1.2, 0.3, M("#6b4a2f"), 0.05); at(stake, -24.5, 0.4, -7.75); S.add(stake); REF.chartPos = new THREE.Vector3(-23.3, 0, -7.0);
  }
  // ===== OUTDOOR COURT =====
  {
    const S = addSet(scene, "court");
    S.add(sky("#4a9be8", "#cfeaff")); clouds(S, 8, 9); grass(S, 300, 300);
    const c = L.court(30, 50, false); S.add(c);
    const h1 = L.hoop(); at(h1, 0, 0, -21.5); S.add(h1); REF.courtRim = new THREE.Vector3(0, 10, -21);
    const h2 = L.hoop(); at(h2, 0, 0, 21.5, 0, Math.PI); S.add(h2);
    for (const x of [-16, 16]) { const f = new THREE.Group(); for (let z = -26; z <= 26; z += 2) { const p = cy(0.08, 0.08, 7, M("#4a5560", { metalness: 0.6 }), 8); at(p, x, 3.5, z); f.add(p); } const mesh = new THREE.Mesh(new THREE.PlaneGeometry(52, 7), M("#7d8893", { transparent: true, opacity: 0.35, side: THREE.DoubleSide, roughness: 0.6 })); at(mesh, x, 3.5, 0, 0, Math.PI / 2); f.add(mesh); S.add(f); }
    const b = L.bench(8, "#2b59c3"); at(b, -13.5, 0, 6, 0, Math.PI / 2); S.add(b);
    for (let i = 0; i < 5; i++) { const h = T.house(i, false); at(h, -40 + i * 18, 0, -46); S.add(h); }
    for (let i = 0; i < 8; i++) { const t = T.tree(i + 50); at(t, -30 + i * 9, 0, -33 + (i % 2) * 3); S.add(t); }
    for (let i = 0; i < 6; i++) { const t = T.tree(i + 70); at(t, i % 2 ? 24 : -24, 0, -18 + i * 8); S.add(t); }
    const lp = T.streetLamp(false); at(lp, 15, 0, -10); S.add(lp);
    const cf = RN.floodWater(31, 51); cf.position.y = 0.6; cf.visible = false; S.add(cf); REF.courtFlood = cf;
  }
  // ===== KITCHEN (Kenney + room) =====
  {
    const S = addSet(scene, "kitchen");
    room(S, { cx: 0, cz: 0, w: 30, d: 24, h: 12, floor: new THREE.MeshStandardMaterial({ map: planks("#c08a52", "#a8743f", [5, 4]), roughness: 0.45 }), wall: new THREE.MeshStandardMaterial({ map: paint("#fdf0dc", [1, 1], "stripes"), roughness: 0.85 }), low: new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 }), lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "N", at: -4.66, w: 5.2, h: 4.2, y0: 5.0, kind: "window" }, { wall: "E", at: -4, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#ffd6a5" }, { wall: "W", at: 6, w: 3.8, h: 8, kind: "door" }] });
    const kz = -12 + 1.96;
    REF.fridge = model(S, "kitchenFridge", { s: 8.7, x: -12.2, z: -12 + 1.3, solid: true });
    model(S, "kitchenCabinet", { s: 8.7, x: -8.4, z: kz, solid: true }); model(S, "kitchenSink", { s: 8.7, x: -4.66, z: kz, solid: true }); model(S, "kitchenStove", { s: 8.7, x: -0.92, z: kz, solid: true }); model(S, "kitchenCabinet", { s: 8.7, x: 2.82, z: kz, solid: true });
    model(S, "kitchenCabinetUpper", { s: 8.7, x: -8.4, y: 7.2, z: -12 + 0.96 }); model(S, "kitchenCabinetUpper", { s: 8.7, x: 2.82, y: 7.2, z: -12 + 0.96 }); model(S, "hoodModern", { s: 8.7, x: -0.92, y: 6.9, z: -12 + 1.25 });
    model(S, "kitchenMicrowave", { s: 8.7, x: -8.4, y: 3.92, z: kz - 0.2 }); model(S, "kitchenCoffeeMachine", { s: 8.7, x: 3.3, y: 3.92, z: kz - 0.4 }); model(S, "toaster", { s: 8.7, x: 1.4, y: 3.92, z: kz });
    const bs = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 3.2), new THREE.MeshStandardMaterial({ map: tiles("#e7f1f4", null, 6, "#c3cfd5", [6, 1]), roughness: 0.3 })); bs.position.set(-4.7, 5.5, -11.98); S.add(bs);
    REF.table = model(S, "tableCloth", { w: 8.6, x: 2, z: 2, solid: true, colors: { carpet: "#ffffff" } });
    for (const [x, z, r] of [[2, -1.7, 0], [2, 5.7, Math.PI], [-3.6, 2, Math.PI / 2], [7.6, 2, -Math.PI / 2]]) model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x, z, ry: r });
    model(S, "rugRound", { w: 7, x: -6, z: 5, colors: { carpet: "#9fc5e8", carpetDarker: "#7fb0dd" } });
    model(S, "pottedPlant", { h: 5.5, x: 13.3, z: -9.8 }); model(S, "pottedPlant", { h: 5.5, x: -13.2, z: 10.5 });
    const bowl = cy(0.9, 0.6, 0.6, M("#d6573a"), 20); at(bowl, -9.5, 0.3, 4.5); S.add(bowl); const food = cy(0.75, 0.75, 0.1, M("#8a5a30"), 20); at(food, -9.5, 0.56, 4.5); S.add(food);
    const name = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.4), M("#fff", { map: tex(256, 72, (g, w, h) => { g.fillStyle = "#d6573a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 48px sans-serif"; g.textAlign = "center"; g.fillText("BUDDY", w / 2, 54); }) })); at(name, -9.5, 0.35, 5.42); S.add(name);
    picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.2, 2.4, (g, w, h) => { g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e0701f"; g.beginPath(); g.arc(w / 2, h / 2 + 10, 50, 0, 7); g.fill(); g.strokeStyle = "#1c1410"; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2 + 10, 50, 0, 7); g.moveTo(w / 2 - 50, h / 2 + 10); g.lineTo(w / 2 + 50, h / 2 + 10); g.stroke(); });
    const ceil = cy(1.0, 1.1, 0.3, M("#ffffff", { emissive: "#fff6e0", emissiveIntensity: 1.0 }), 32); at(ceil, 0, 11.85, 0); S.add(ceil);
    const cal = RN.calendar(); at(cal, 14.6, 6.6, 6, 0, -Math.PI / 2); S.add(cal); REF.calendar = cal;
  }
  // ===== YARD: back garden with pool, grandma's porch with flowers =====
  {
    const S = addSet(scene, "yard");
    S.add(sky("#4a9be8", "#cfeaff")); clouds(S, 8, 13); grass(S, 300, 300);
    const h = T.house(2, false); at(h, -4, 0, -16); S.add(h); REF.yardHouse = h;
    for (let i = 0; i < 4; i++) { const h2 = T.house((i + 3) % 5, false); at(h2, -60 + i * 40 + (i > 1 ? 30 : 0), 0, -40); S.add(h2); }
    const pl = RN.pool(16, 10); at(pl, 6, 0, 4); S.add(pl); REF.pool = pl; S.userData.solids.push(new THREE.Box3().setFromObject(pl));
    for (const [x, z, ry, L] of [[-18, 4, Math.PI / 2, 30], [24, 4, Math.PI / 2, 30], [3, 19, 0, 42]]) { for (let k = 0; k < Math.round(L / 9); k++) { const f = T.fence(9, "#ffffff"); const off = -L / 2 + 4.5 + k * 9; at(f, ry ? x : x + off, 0, ry ? z + off : z, 0, ry); S.add(f); } }
    for (let i = 0; i < 6; i++) { const t = T.tree(i + 90); at(t, i % 2 ? 20 : -15, 0, -6 + i * 4.5); S.add(t); }
    const fp = RN.flowerPot(3); at(fp, -5.6, 1.1, -9.7); fp.scale.setScalar(0.95); S.add(fp); REF.flowers = fp;
    const fp2 = RN.flowerPot(7); at(fp2, -8.2, 1.1, -9.7, 0, 0.4); fp2.scale.setScalar(0.85); S.add(fp2); REF.flowers2 = fp2;
    const chair = rb(2.2, 0.3, 2.0, M("#ffffff", { roughness: 0.5 }), 0.08); at(chair, 12, 1.0, -7); S.add(chair);
    for (const [x, z] of [[-0.9, -0.8], [0.9, -0.8], [-0.9, 0.8], [0.9, 0.8]]) { const lg = cy(0.08, 0.08, 1.0, M("#ffffff"), 8); at(lg, 12 + x, 0.5, -7 + z); S.add(lg); }
    const um = RN.umbrella("#ffb300", "#ffffff"); um.scale.setScalar(1.4); at(um, 15, 0, -6); S.add(um);
  }
  // ===== CLASSROOM =====
  {
    const S = addSet(scene, "class");
    room(S, { cx: 0, cz: 0, w: 30, d: 26, h: 12, floor: new THREE.MeshStandardMaterial({ map: planks("#c9a46a", "#b08850", [5, 4]), roughness: 0.5 }), wall: new THREE.MeshStandardMaterial({ map: paint("#fff3c4", [1, 1]), roughness: 0.85 }), low: new THREE.MeshStandardMaterial({ map: paint("#7fb3d5", [1, 1]), roughness: 0.7 }), lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "E", at: -4, w: 5, h: 4.6, y0: 4, kind: "window" }, { wall: "E", at: 6, w: 5, h: 4.6, y0: 4, kind: "window" }, { wall: "W", at: 7, w: 3.8, h: 8, kind: "door" }] });
    const cb = RN.chalkboard(["2 + 2 = 4", "MATH TEST"]); cb.scale.setScalar(1.3); at(cb, -2, 0, -12.2); S.add(cb);
    model(S, "desk", { w: 6.5, x: 6, z: -7, ry: Math.PI, solid: true }); REF.teacherDesk = new THREE.Vector3(6, 0, -7);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const x = -8 + k * 6.5, z = -1 + r * 6.5; model(S, "desk", { w: 4.2, x, z, ry: Math.PI, solid: true }); model(S, "chairDesk", { h: 4.0, x, z: z + 2.6, ry: Math.PI }); }
    REF.heroDesk = new THREE.Vector3(-1.5, 0, 5.5);
    picture(S, -14.6, 7, -2, Math.PI / 2, 4, 3, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a3f9e"; g.font = "900 46px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("ABC", w / 2, 80); g.fillStyle = "#e53935"; g.fillText("123", w / 2, 150); });
    model(S, "bookcaseOpen", { h: 7.2, x: -13, z: 8, ry: Math.PI / 2 });
    model(S, "trashcan", { h: 2, x: 11, z: -10.5 });
    const ceil = cy(1.0, 1.1, 0.3, M("#ffffff", { emissive: "#fff6e0", emissiveIntensity: 1.0 }), 32); at(ceil, 0, 11.85, 0); S.add(ceil);
  }
  // ===== GYM =====
  {
    const S = addSet(scene, "gym");
    const W = 76, D = 76, H = 30;
    room(S, { cx: 0, cz: 0, w: W, d: D, h: H, floor: new THREE.MeshStandardMaterial({ color: "#8a6a45", roughness: 0.6 }), wall: new THREE.MeshStandardMaterial({ map: paint("#d9dee8", [1, 1]), roughness: 0.85 }), low: new THREE.MeshStandardMaterial({ map: paint("#2a4fa8", [1, 1]), roughness: 0.8 }), lowH: 8, ceil: "#e9edf3", trim: "#ffffff" });
    const c = L.court(30, 52, true); S.add(c);
    const h1 = L.hoop({ rimY: 10 }); at(h1, 0, 0, -24); S.add(h1); REF.gymRim = new THREE.Vector3(0, 10, -23.5);
    const h2 = L.hoop({ rimY: 10 }); at(h2, 0, 0, 24, 0, Math.PI); S.add(h2);
    const bN = G.bleachers(56, 6, 3, 0.9); at(bN, 0, 0, -0, 0, 0); bN.position.set(-20.5, 0, 0); bN.rotation.y = Math.PI / 2; S.add(bN); REF.crowdW = bN;
    const bS = G.bleachers(56, 6, 7, 0.9); bS.position.set(20.5, 0, 0); bS.rotation.y = -Math.PI / 2; S.add(bS); REF.crowdE = bS;
    const sb = G.scoreboard(); at(sb, 0, 22, 0); S.add(sb); REF.scoreboard = sb;
    const sb2 = sb.clone(); // second face is part of the same board (two sided)
    const benchH = L.bench(10, "#2b59c3"); at(benchH, -14.2, 0, 8, 0, Math.PI / 2); S.add(benchH); REF.benchHome = benchH; S.userData.solids.push(new THREE.Box3().setFromObject(benchH));
    const benchA = L.bench(10, "#d62d20"); at(benchA, -14.2, 0, -8, 0, Math.PI / 2); S.add(benchA);
    for (const [x, z, t, col] of [[-37.6, -20, "CHAMPIONS", "#d62d20"], [-37.6, 0, "HUSS CITY", "#2a3f9e"], [-37.6, 20, "GO HUSS!", "#f5a623"], [37.6, -20, "2026", "#2a3f9e"], [37.6, 0, "FINALS", "#d62d20"], [37.6, 20, "STATE", "#2f7a4a"]]) { const bnr = G.banner(t, col, 7, 3.4); at(bnr, x, 21, z, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2); S.add(bnr); }
    for (const x of [-12, 0, 12]) for (const z of [-24, -8, 8, 24]) { const gl = G.gymLight(); at(gl, x, H - 0.4, z); S.add(gl); }
    for (const z of [-24, 0, 24]) lamp(S, 0, H - 3, z, "#fff6e6", 900, 90, ["day", "night", "morning"]);
    const mic = L.microscope(); at(mic, -12.3, 0, 13.2, 0, Math.PI / 2); mic.scale.setScalar(1); S.add(mic); REF.microscope = mic;
    const tbl = rb(3, 1.2, 2.4, M("#3b4450", { roughness: 0.5 }), 0.08); at(tbl, -12.3, 0.6, 13.2); S.add(tbl); mic.position.y = 1.2; mic.visible = tbl.visible = false;
    const scr = AB.bigScreen(); scr.scale.setScalar(1.3); at(scr, 0, 19.5, -36.8); scr.scale.setScalar(1.3); S.add(scr); REF.bigScreen = scr;
    const clk = AB.wallClock(); at(clk, -17, 17, -37.7); clk.scale.setScalar(1.8); S.add(clk); REF.clock = clk;
  }
  // ===== LIVING ROOM (TV + sofa) =====
  {
    const S = addSet(scene, "living");
    room(S, { cx: 0, cz: 0, w: 30, d: 24, h: 12, floor: new THREE.MeshStandardMaterial({ map: planks("#c9a27a", "#b88f66", [6, 5]), roughness: 0.5 }), wall: new THREE.MeshStandardMaterial({ map: paint("#f3d9c4", [1, 1]), roughness: 0.85 }), low: new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 }), lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "W", at: -4, w: 5, h: 4.4, y0: 4, kind: "window", curtains: "#c0392b" }, { wall: "E", at: 6, w: 3.8, h: 8, kind: "door" }] });
    model(S, "rugRectangle", { w: 14, x: 0, z: 1, colors: { carpet: "#c0392b", carpetDarker: "#a93226" } });
    const cab = rb(9, 2.2, 2.2, M("#7a5232", { roughness: 0.6 }), 0.1); at(cab, 0, 1.1, -10.4); S.add(cab);
    const tv = model(S, "televisionModern", { w: 8, x: 0, y: 2.2, z: -10.4, ry: 0 }); REF.tv = tv;
    S.updateMatrixWorld(true); const tb = new THREE.Box3().setFromObject(tv); const tw = tb.max.x - tb.min.x, th = tb.max.y - tb.min.y; REF.tvBox = tb; const pic = AB.tvPicture(tw * 0.86); pic.scale.y = Math.min(1, (th * 0.8) / (tw * 0.86 * 9 / 16)); at(pic, (tb.min.x + tb.max.x) / 2 - X.living, tb.min.y + th * 0.55, tb.max.z + 0.03); S.add(pic); REF.tvPic = pic;
    const sofa = model(S, "loungeSofa", { w: 11, x: 0, z: 6.5, ry: Math.PI, colors: {} }); REF.sofa = sofa;
    model(S, "pottedPlant", { h: 4.5, x: -12.5, z: -9.5 }); model(S, "lampSquareTable", { h: 3.0, x: 9.5, z: 7, ry: 0 });
    picture(S, 0, 8.6, -11.95, 0, 5, 3, (g, w, h) => { g.fillStyle = "#2a3f9e"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5c542"; g.font = "900 60px Georgia, serif"; g.textAlign = "center"; g.fillText("ABUELA", w / 2, h / 2 + 20); });
    const yb = AB.yarnBall(); at(yb, 7.5, 0, 9); S.add(yb);
    const ceil = cy(1.0, 1.1, 0.3, M("#ffffff", { emissive: "#fff6e0", emissiveIntensity: 1.0 }), 32); at(ceil, 0, 11.85, 0); S.add(ceil);
    lamp(S, 0, 9, 0, "#fff2dc", 300, 40, ["day", "night", "morning"]);
  }
  // ===== BEDROOM with dollhouse =====
  {
    const S = addSet(scene, "bed");
    room(S, { cx: 0, cz: 0, w: 26, d: 22, h: 12, floor: new THREE.MeshStandardMaterial({ map: planks("#d9b892", "#c9a47a", [5, 4]), roughness: 0.5 }), wall: new THREE.MeshStandardMaterial({ map: paint("#cfe6ff", [1, 1], "stars"), roughness: 0.85 }), low: new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 }), lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "N", at: 6, w: 5, h: 4.4, y0: 4, kind: "window", curtains: "#ffd166" }, { wall: "W", at: 5, w: 3.8, h: 8, kind: "door" }] });
    const dh = G.dollhouse(); at(dh, -2, 0.25, -5.6); S.add(dh); REF.dollhouse = dh;
    REF.bed = model(S, "bedSingle", { w: 5.8, sy: 1.6, x: 9.5, z: -2, ry: 0, colors: { carpet: "#1fb5a3", carpetWhite: "#ffffff" } });
    REF.night = model(S, "sideTableDrawers", { h: 2.8, x: 5.0, z: -7.4, ry: 0 }); { const ac = FL.alarmClock(); ac.scale.setScalar(0.75); S.add(ac); REF.alarm = ac; }
    model(S, "rugRound", { w: 9, x: -1, z: 1, colors: { carpet: "#f6c26b", carpetDarker: "#eab052" } });
    model(S, "bookcaseOpen", { h: 7.2, x: -12, z: -6, ry: Math.PI / 2 });
    model(S, "bear", { h: 2.2, x: -10.5, z: 4, ry: 0.7 });
    const ball = L.basketball(); at(ball, 4, 0, 4); S.add(ball);
    picture(S, 12.95, 6.5, 5, -Math.PI / 2, 3, 4, (g, w, h) => { g.fillStyle = "#ff7a1a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = "900 64px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("NICO", w / 2, h / 2 + 22); });
    const ceil = cy(1.0, 1.1, 0.3, M("#ffffff", { emissive: "#fff6e0", emissiveIntensity: 1.0 }), 32); at(ceil, 0, 11.85, 0); S.add(ceil);
  }
  // ===== QUIET MART (supermarket): storefront glass on the south wall, real street outside =====
  {
    const S = addSet(scene, "market");
    S.add(sky("#4a9be8", "#cfeaff")); grass(S, 300, 140, 88);
    const rd = T.road(120); rd.position.z = 34; S.add(rd);
    const walk = bx(120, 0.3, 10, M("#cfcac0", { roughness: 0.9 })); at(walk, 0, 0.15, 23); S.add(walk);
    for (let i = 0; i < 6; i++) { const h = T.house(i, false); at(h, -45 + i * 18, 0, 50, 0, Math.PI); S.add(h); }
    for (let i = 0; i < 6; i++) { const t = T.tree(i + 80); at(t, -50 + i * 18, 0, 40); S.add(t); }
    room(S, { cx: 0, cz: 0, w: 44, d: 34, h: 13, floor: new THREE.MeshStandardMaterial({ map: tiles("#f2f2ee", "#dcdcd6", 2, "#c9c9c2", [10, 8]), roughness: 0.35 }), wall: new THREE.MeshStandardMaterial({ map: paint("#f4f7f2", [1, 1]), roughness: 0.85 }), low: new THREE.MeshStandardMaterial({ map: paint("#3fa34d", [1, 1]), roughness: 0.7 }), lowH: 2.2, ceil: "#f2f4f6", trim: "#ffffff",
      openings: [{ wall: "S", at: -4, w: 30, h: 8.6, y0: 1.0, kind: "gap" }, { wall: "S", at: 16, w: 5, h: 8, y0: 0, kind: "gap" }] });
    // glass storefront (my own pane so a monster can stand right outside)
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(30, 8.6), new THREE.MeshStandardMaterial({ color: "#cfeeff", transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false })); at(gl, -4, 5.3, 17.3); S.add(gl); REF.marketGlass = gl;
    for (const x of [-19, -11.5, -4, 3.5, 11]) { const m = bx(0.3, 8.6, 0.3, M("#3a3f47", { roughness: 0.4 })); at(m, x, 5.3, 17.3); S.add(m); }
    const sill = bx(30.4, 0.3, 0.5, M("#3a3f47")); at(sill, -4, 1.0, 17.3); S.add(sill); const lint = bx(30.4, 0.3, 0.5, M("#3a3f47")); at(lint, -4, 9.6, 17.3); S.add(lint);
    const out = QT.storeSign("QUIET MART", "#3fa34d", "#ffffff", 16, 2.4); at(out, -4, 11.3, 17.75); S.add(out);
    // aisles
    REF.shelves = [];
    for (const [x, z, sd] of [[-10, -9, 1], [8, -9, 2], [-10, -2, 3], [8, -2, 4], [-10, 5, 5], [8, 5, 6]]) { const sh = QT.shelf(14, sd); at(sh, x, 0, z); S.add(sh); REF.shelves.push(sh); S.userData.solids.push(new THREE.Box3().setFromObject(sh)); }
    const ck = QT.checkout(); at(ck, 12, 0, 11.5); S.add(ck); REF.checkout = ck;
    // bakery corner (north-west): counter with bread
    const bc = rb(10, 3.0, 2.4, M("#8a5a30", { roughness: 0.6 }), 0.08); at(bc, -14, 1.5, -14.2); S.add(bc); REF.breadCounter = new THREE.Vector3(-14, 3.0, -14.2);
    const bt = rb(10.2, 0.15, 2.6, M("#f2efe6", { roughness: 0.5 }), 0.04); at(bt, -14, 3.07, -14.2); S.add(bt);
    for (let i = 0; i < 4; i++) { const l = QT.loaf(i % 2 ? "#b9772e" : "#d0923f"); at(l, -17.6 + i * 2.4, 3.15, -14.4, 0, 0.2 * (i % 2 ? 1 : -1), 0); S.add(l); }
    const bs = QT.storeSign("FRESH BREAD", "#8a3a1a", "#fff2d6", 9, 1.6); at(bs, -14, 9, -16.6); S.add(bs);
    const ms = QT.storeSign("QUIET MART", "#3fa34d", "#ffffff", 12, 2.2); at(ms, 8, 9.5, -16.6); S.add(ms);
    const nm = QT.noMetalSign(); nm.scale.setScalar(0.9); at(nm, 18.5, 0, 13.5, 0, -0.5, 0); S.add(nm);
    REF.panels = [];
    for (const x of [-12, 0, 12]) for (const z of [-10, -2, 6, 13]) { const p = QT.lightPanel(); at(p, x, 12.85, z); S.add(p); REF.panels.push(p); }
    for (const [x, z] of [[-10, -6], [8, -6], [-10, 8], [8, 8]]) lamp(S, x, 11.5, z, "#fff8ec", 160, 40, ["day", "morning"]);
  }
  // ===== HILLS (where the monster lives): rolling hills, trees, rocks =====
  {
    const S = addSet(scene, "hills");
    S.add(sky("#4a9be8", "#cfeaff")); clouds(S, 8, 21); grass(S, 500, 400);
    for (const [x, z, r, h] of [[-40, -70, 45, 18], [30, -80, 50, 24], [0, -120, 70, 30], [-90, -40, 40, 14], [80, -40, 40, 16], [-60, 30, 30, 8], [70, 40, 35, 9]]) { const hl = QT.hill(r, h, "#5fb240"); at(hl, x, -h * 0.25, z); S.add(hl); }
    for (let i = 0; i < 14; i++) { const t = T.tree(i + 90); const a = i * 2.4; at(t, Math.cos(a) * (34 + (i % 3) * 8), 0, Math.sin(a) * (30 + (i % 4) * 6) - 10); S.add(t); }
    for (const [x, z] of [[-14, 2], [15, 4]]) { const post = cy(0.12, 0.12, 6, M("#5a4632", { roughness: 0.8 }), 10); at(post, x, 3, z); S.add(post); const gl = sp(0.45, M("#fff4d0", { emissive: "#ffd88a", emissiveIntensity: 2.2 }), 16, 12); at(gl, x, 6.3, z); S.add(gl); lamp(S, x, 6.0, z, "#ffd58a", 160, 40, ["night", "dusk"]); }
    for (const [x, z, s] of [[-9, 6, 1.4], [10, 7, 1.2], [14, -3, 1.6]]) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), M("#9a9a94", { roughness: 0.9, flatShading: true })); r.scale.set(s * 1.4, s * 0.8, s); at(r, x, s * 0.5, z); r.castShadow = true; S.add(r); }
  }
}

// ---- NIGHT (kit-nico): stars, lit windows, glowing street lamps; collected once after the sets are built ----
function starField(seed = 3) {
  let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); const n = 700, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, y = 0.12 + r() * 0.88, k = Math.sqrt(1 - y * y); p[i * 3] = Math.cos(a) * k * 370; p[i * 3 + 1] = y * 370; p[i * 3 + 2] = Math.sin(a) * k * 370; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, toneMapped: false, transparent: true, opacity: 0.9 });
  const pts = new THREE.Points(g, m); pts.visible = false; return pts;
}
function moonMesh() { const m = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: "#fff6d8", toneMapped: false })); m.visible = false; return m; }
export function indexNight() {
  REF.stars = []; REF.moons = []; REF.glass = []; REF.lampGlow = []; REF.lampPos = [];
  for (const k of ["town", "court", "yard", "hills", "market"]) {
    const S = SETS[k]; if (!S) continue;
    const st = starField(k.length); S.add(st); REF.stars.push(st);
    const mo = moonMesh(); mo.position.set(-90, 150, -330); mo.lookAt(0, 0, 0); S.add(mo); REF.moons.push(mo);
    S.updateMatrixWorld(true);
    S.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.color) return;
      const hex = o.material.color.getHexString();
      if (hex === "9fcbe8" && !REF.glass.includes(o.material)) REF.glass.push(o.material);
      if (o.material.emissive && o.material.emissive.getHexString() === "ffe7a0") { if (!REF.lampGlow.includes(o.material)) REF.lampGlow.push(o.material); REF.lampPos.push({ set: k, p: o.getWorldPosition(new THREE.Vector3()) }); }
    });
  }
}
function setNight(on) {
  for (const st of REF.stars || []) st.visible = on; for (const m of REF.moons || []) m.visible = on;
  for (const c of REF.clouds || []) c.visible = !on;
  for (const m of REF.glass || []) { m.emissive.set(on ? "#ffcf6a" : "#000000"); m.emissiveIntensity = on ? 0.75 : 0; m.color.set(on ? "#ffd98a" : "#9fcbe8"); }
  for (const m of REF.lampGlow || []) m.emissiveIntensity = on ? 2.4 : 0.35;
}
// lighting per set/mode — crisp, never blown (exposure <= 1.0)
export function lightRig(renderer, scene, hemi, key, setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  for (const k in SETS) for (const L2 of SETS[k].userData.lamps) L2.l.intensity = k === setName && L2.modes.includes(mode) ? L2.power : 0;
  const outdoor = setName === "town" || setName === "court" || setName === "yard" || setName === "hills";
  renderer.toneMappingExposure = 0.95;
  // sky tint: rain / storm = grey overcast, hot = warm haze
  setNight(outdoor && mode === "night");
  const tint = mode === "night" ? "#2a3470" : mode === "dusk" ? "#7a62b8" : mode === "storm" || mode === "dark" ? "#59606c" : mode === "rain" ? "#9aa3ae" : mode === "hot" ? "#ffe2b0" : "#ffffff";
  for (const sk of REF.skies) sk.material.color.set(tint);
  if (outdoor) {
    scene.background = new THREE.Color(mode === "night" ? "#0d1640" : "#9fd4ff");
    if (mode === "morning") { hemi.color.set("#ffe8cc"); hemi.groundColor.set("#7a8a5a"); hemi.intensity = 1.05; key.color.set("#ffd9a8"); key.intensity = 2.0; key.position.set(x - 40, 30, 40); }
    else if (mode === "rain") { hemi.color.set("#dfe6ee"); hemi.groundColor.set("#5f6a70"); hemi.intensity = 1.15; key.color.set("#e8eef5"); key.intensity = 1.0; key.position.set(x + 20, 50, 30); }
    else if (mode === "storm") { hemi.color.set("#c3ccd8"); hemi.groundColor.set("#4a525a"); hemi.intensity = 1.05; key.color.set("#cfd8e6"); key.intensity = 0.7; key.position.set(x + 20, 50, 30); }
    else if (mode === "night") { hemi.color.set("#8ea2ff"); hemi.groundColor.set("#232838"); hemi.intensity = 0.5; key.color.set("#b9c8ff"); key.intensity = 0.55; key.position.set(x - 30, 60, 25); }
    else if (mode === "dusk") { hemi.color.set("#c9bcff"); hemi.groundColor.set("#4a4a6a"); hemi.intensity = 0.8; key.color.set("#ff9f5a"); key.intensity = 1.5; key.position.set(x - 50, 22, 30); }
    else if (mode === "hot") { hemi.color.set("#fff1d6"); hemi.groundColor.set("#a08a50"); hemi.intensity = 1.0; key.color.set("#ffe3b0"); key.intensity = 2.4; key.position.set(x + 30, 55, 35); }
    else { hemi.color.set("#e6f2ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = 1.0; key.color.set("#fff4e2"); key.intensity = 2.2; key.position.set(x + 30, 50, 40); }
    key.target.position.set(x, 0, 0); scene.environmentIntensity = mode === "night" ? 0.2 : 0.35;
  } else {
    scene.background = new THREE.Color("#000");
    hemi.color.set("#fff8ee"); hemi.groundColor.set("#9a8670"); hemi.intensity = setName === "gym" ? 0.95 : 1.1; key.color.set("#fff2dc"); key.intensity = setName === "gym" ? 1.4 : 1.6;
    key.position.set(x + 10, 34, 24); key.target.position.set(x, 0, -2); scene.environmentIntensity = 0.32;
    if (mode === "night") { scene.background = new THREE.Color("#0d1640"); hemi.color.set("#ffe6c8"); hemi.intensity = 0.8; key.color.set("#ffd9a8"); key.intensity = 1.15; }
    if (setName === "market") { scene.background = new THREE.Color(mode === "dark" ? "#4a5060" : "#9fd4ff"); key.position.set(x + 10, 40, 60); key.target.position.set(x, 0, 0); key.intensity = 1.8; hemi.intensity = 1.15;
      if (mode === "dark") { hemi.color.set("#9aa6d8"); hemi.groundColor.set("#2a2c38"); hemi.intensity = 0.32; key.color.set("#b9c8ff"); key.intensity = 0.6; scene.environmentIntensity = 0.1; } }
  }
}

// dry grass (0 = green, 1 = yellow straw)
export function setDry(dry) { for (const m of REF.grassMats) { const t = dry ? m.userData.dry : m.userData.green; if (m.map !== t) { m.map = t; m.needsUpdate = true; } } }
