// 無盡沙漠（12/25 11:46 主委「全部的人一起挖 我想要有難度 大家可能憑藉線索要找半天 然後一起挖個一小時 地形真的會慢慢挖出一個洞 裡面真的有沈船
// … 挖出來後大家之後進來就不用再挖了 但地形還是會隨機改變 … 到處都可以挖 但好東西機率很小 也有空的 挖了會有一個洞 過一陣子才復原」）
// One Hall object named "desert" holds the shared desert: who is there, the holes, the hunt for the buried ship and the big pit.
// Where the ship lies is known only here; a page is told once somebody has really struck it. Pages send little (incoming messages are the billed ones):
// a position at most every 0.7 s while walking, one message per dig.
import { SITES, HUNT_SEED, LM } from "./desert-sites.js";

export const PIT = { nx: 37, nz: 27, hw: 18, hd: 13, rx: 17.2, rz: 12.4, max: 5.4, unit: .022, keel: 5.2 }; // grid points one metre apart, centred on the ship（曜砂號，船底最後離地面 5.2 公尺；頁面 des/hunt.js 有同一組數字）
const HOUR = 3600e3, PERIOD = 2 * HOUR, HOLE_MS = 9 * 60e3, HOLE_MAX = 300, DIG_MS = 1900, PIT_MS = 1250, AFTER_MS = 12 * 60e3;
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* 船身的外框和甲板高度：跟 public/three-maps/des/sunscarab.js 的 OUT、deck 一樣（z 已經移到坑的中間） */
const HULL = [[-14, .9, 1.9], [-12, -.4, 3.1], [-10, -2, 4.1], [-8, -3.1, 4.8], [-6, -3.6, 5.4], [-4, -4.2, 5.8], [-2, -4.35, 6], [5, -4.3, 6.1], [7, -4, 6.1], [9, -3.7, 5.8], [11, -3.2, 5.3], [13, -2, 4.5], [15, .6, 2.4]];
const inside = (x, z) => { z += .75; if (x <= -14 || x >= 15) return -9; let i = 1; while (HULL[i][0] < x) i++; const a = HULL[i - 1], b = HULL[i], k = (x - a[0]) / (b[0] - a[0]); return Math.min(z - a[1] - (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k - z); };
const deckDown = (x, z) => PIT.keel - (5.08652 + .0951 * x - .23179 * (z + .75) + .00953 * x * x);
export const CAP = (() => { const a = new Float32Array(PIT.nx * PIT.nz); for (let j = 0; j < PIT.nz; j++) for (let i = 0; i < PIT.nx; i++) { const x = i - PIT.hw, z = j - PIT.hd, e = Math.hypot(x / PIT.rx, z / PIT.rz); let c = PIT.max * (1 - sm(.42, 1, e)); /* 船身裡面只要挖到甲板；靠船邊的兩公尺要挖深，沙子才不會從船身跑出來 */ const q = inside(x, z); if (q > .2 && Math.abs(x) < 12) { const d = Math.max(.25, Math.min(1.6, deckDown(x, z) + .3)); if (d < c) c += (d - c) * sm(.2, 2.6, q); } a[j * PIT.nx + i] = c; } return a; })();
const CAPSUM = CAP.reduce((p, c) => p + c, 0);
const mixSeed = n => { let h = (n ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x21f0aaad); h = Math.imul(h ^ (h >>> 15), 0x735a2d97); return ((h ^ (h >>> 15)) >>> 0) || 7; };
const b64 = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode(...u8.subarray(i, i + 4096)); return btoa(s); };
const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const R = Math.random, pick = a => a[Math.floor(R() * a.length)];

// 挖到的東西：數字是份數。值多少錢寫在 des/dig.js（賣給阿薩爺爺）
const LOOT = [["none", 520], ["shell", 70], ["sock", 45], ["bottle", 50], ["rope", 45], ["oar", 35], ["coin", 60], ["tile", 45], ["glass", 40], ["bell", 24], ["spice", 18], ["fossil", 14], ["scarab", 5], ["watch", 3], ["moon", 2], ["map", 24]];
const LOOTSUM = LOOT.reduce((p, c) => p + c[1], 0);
const CHEST = [["bell", 10], ["spice", 12], ["fossil", 20], ["scarab", 22], ["watch", 16], ["moon", 12], ["stars", 6], ["boat", 2]]; // 藏寶圖的寶箱
const roll = T => { let n = R() * T.reduce((p, c) => p + c[1], 0); for (const [k, w] of T) if ((n -= w) < 0) return k; return T[0][0]; };
const MAPSPOT = ["gate", "falcon", "oasis", "pyramid", "sundial", "scarab", "orrery", "bazaar", "sphinx", "pylons"];

const test = url => !/^mazu-temple\.harper88888\.workers\.dev$/.test(url.hostname);
const nearLM = (x, z) => { let b = "", d = 1e9; for (const k in LM) { const e = Math.hypot(LM[k][0] - x, LM[k][1] - z); if (e < d) { d = e; b = k; } } return b; };

const fresh = () => ({ v: 2, phase: "hunt", site: Math.floor(R() * SITES.length), pieces: [], order: [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => R() - .5), lastP: 0, hits: 0, hitBy: {}, wood: [], digs: 0, start: Date.now(), found: 0, foundBy: "", done: 0, who: {}, rock: null, rocks: 0, speed: 1 });
async function ensure(H) {
  if (H.des) return H.des;
  let S = await H.ctx.storage.get("des"), c = await H.ctx.storage.get("desc"); if (!S || S.v !== 2) { S = fresh(); c = null; } const cells = new Float32Array(PIT.nx * PIT.nz);
  if (c) { const u = unb64(c); for (let i = 0; i < cells.length; i++) cells[i] = (u[i] || 0) * PIT.unit; }
  return H.des = { S, cells, holes: [], recent: new Map(), seen: new Map() };
}
const save = (H, now) => { const D = H.des; const go = () => { D.timer = null; H.ctx.storage.put({ des: D.S, desc: b64(pack(D.cells)) }); }; if (now) { clearTimeout(D.timer); go(); } else if (!D.timer) D.timer = setTimeout(go, 12000); };
const pack = c => { const u = new Uint8Array(c.length); for (let i = 0; i < c.length; i++) u[i] = Math.min(255, Math.round(c[i] / PIT.unit)); return u; };
const pct = D => { let s = 0; for (let i = 0; i < CAP.length; i++) s += Math.min(CAP[i], D.cells[i]); return Math.min(1, s / CAPSUM / .965); };
const seedOf = D => { const S = D.S, now = Date.now(); if (S.phase !== "done" || now < S.done + AFTER_MS) return { seed: HUNT_SEED, next: S.phase === "done" ? S.done + AFTER_MS : 0, pit: S.phase !== "hunt" }; const k = Math.floor(now / PERIOD); return { seed: mixSeed(k), next: (k + 1) * PERIOD, pit: false }; };
const top = S => Object.values(S.who).sort((a, b) => b.c - a.c).slice(0, 40).map(w => [w.n, w.c]);
const clues = S => { const t = SITES[S.site].clues, n = S.pieces.length, late = n >= 9 ? Math.floor((Date.now() - S.lastP) / (25 * 60e3)) : 0; return t.slice(0, Math.min(t.length, (n >= 3) + (n >= 6) + (n >= 9) + late)); };
function pub(D) { // what every page may know
  const S = D.S, w = seedOf(D), o = { t: "s", phase: S.phase, seed: w.seed, next: w.next, now: Date.now(), pieces: S.pieces.map(k => [k, SITES[S.site].img[k]]), clues: clues(S), wood: S.wood.slice(-12), hits: S.hits, pct: S.phase === "hunt" ? 0 : pct(D) };
  if (w.pit) { o.site = SITES[S.site].at; o.cells = b64(pack(D.cells)); o.rock = S.rock; o.foundBy = S.foundBy; }
  if (S.phase !== "hunt") { o.top = top(S); o.done = S.done; }
  return o;
}
const all = (H, o, but) => { const m = JSON.stringify(o); for (const w of H.ctx.getWebSockets()) { if (w === but) continue; try { w.send(m); } catch {} } };
const to = (w, o) => { try { w.send(JSON.stringify(o)); } catch {} };
const sweepHoles = D => { const lim = Date.now() - HOLE_MS; D.holes = D.holes.filter(h => h[2] > lim).slice(-HOLE_MAX); };

export async function desertFetch(H, req, url) {
  const D = await ensure(H);
  if (url.pathname === "/des/state") { const o = pub(D); o.n = H.ctx.getWebSockets().length; return new Response(JSON.stringify(o), { headers: { "content-type": "application/json", "cache-control": "no-store" } }); }
  if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
  const id = String(url.searchParams.get("id") || "").replace(/[^a-z0-9]/g, "").slice(0, 16), n = String(url.searchParams.get("n") || "香客").replace(/[<>&"'\n\r]/g, "").slice(0, 10) || "香客"; if (id.length < 6) return new Response("bad id", { status: 400 });
  for (const w of H.ctx.getWebSockets(id)) { try { const a = w.deserializeAttachment() || {}; a.gone = 1; w.serializeAttachment(a); w.close(4001, "replaced"); } catch {} }
  const pair = new WebSocketPair(), [client, server] = Object.values(pair); H.ctx.acceptWebSocket(server, [id]); server.serializeAttachment({ des: 1, id, n, dbg: test(url) ? 1 : 0, at: Date.now() });
  sweepHoles(D); const o = pub(D); o.me = id; o.mine = (D.S.who[id] || {}).c || 0; o.dbg = test(url) ? 1 : 0; o.holes = D.holes; o.peers = [];
  for (const w of H.ctx.getWebSockets()) { const a = w.deserializeAttachment() || {}; if (w !== server && a.des && !a.gone) o.peers.push([a.id, a.n, a.p || null]); }
  server.send(JSON.stringify(o)); all(H, { t: "j", i: id, n }, server);
  return new Response(null, { status: 101, webSocket: client });
}
export function desertLeave(H, ws, a) { if (H.des && H.des.at && !a.gone) H.des.at.delete(a.id); try { ws.close(1000, "bye"); } catch {} if (!a.gone && a.id) all(H, { t: "l", i: a.id }, ws); }

const diggers = D => { const lim = Date.now() - 5 * 60e3; let n = 0; for (const t of D.recent.values()) if (t.at > lim) n++; return Math.max(1, n); };
// 沙子不會站成牆：比旁邊高太多就滑下來
function slide(cells, set) { const nx = PIT.nx, nz = PIT.nz, LIM = 1.15; for (let r = 0; r < 3; r++) for (const k of [...set]) { const i = k % nx, j = (k / nx) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= nx || q >= nz) continue; const m = q * nx + p, d = cells[k] - cells[m] - LIM; if (d > 0 && cells[m] < CAP[m]) { const v = Math.min(d * .5, CAP[m] - cells[m]); cells[m] += v; cells[k] -= v; set.add(m); } } } }
function scoop(cells, x, z, r, vol) { const set = new Set(); let W = 0; const L = []; for (let j = Math.max(0, Math.ceil(z + PIT.hd - r)); j <= Math.min(PIT.nz - 1, z + PIT.hd + r); j++) for (let i = Math.max(0, Math.ceil(x + PIT.hw - r)); i <= Math.min(PIT.nx - 1, x + PIT.hw + r); i++) { const d2 = (i - PIT.hw - x) ** 2 + (j - PIT.hd - z) ** 2; if (d2 >= r * r) continue; const k = j * PIT.nx + i, left = CAP[k] - cells[k]; if (left <= .004) continue; const w = 1 - d2 / (r * r); W += w; L.push([k, w, left]); } if (!L.length) return set; for (const [k, w, left] of L) { cells[k] += Math.min(left, vol * w / W); set.add(k); } slide(cells, set); return set; }

export async function desertMsg(H, ws, a, m) {
  const D = await ensure(H), S = D.S, now = Date.now(); if (a.gone) return;
  if (m.t === "p") { if (now - (a.pt || 0) < 350) return; const x = +m.x, z = +m.z, f = +m.f; if (![x, z, f].every(Number.isFinite)) return; a.pt = a.at = now; a.p = [Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(f * 100) / 100, m.a | 0]; const far = !a.q || Math.hypot(a.q[0] - x, a.q[1] - z) > 40; if (far) a.q = [Math.round(x), Math.round(z)]; ws.serializeAttachment(a); /* 太遠的人看不到，走了 40 步才讓所有人知道一次 */ const W = D.at || (D.at = new Map()); W.set(a.id, a.p); const s = JSON.stringify({ t: "p", i: a.id, p: a.p }); for (const w of H.ctx.getWebSockets()) { if (w === ws) continue; const q = W.get(H.ctx.getTags(w)[0]); if (far || !q || Math.abs(q[0] - x) + Math.abs(q[1] - z) < 130) try { w.send(s); } catch {} } return; }
  if (m.t === "d") { // 隨便挖一個洞
    const x = Math.round(+m.x * 10) / 10, z = Math.round(+m.z * 10) / 10; if (!Number.isFinite(x) || !Number.isFinite(z)) return; if (now - (a.dt || 0) < DIG_MS) { to(ws, { t: "r", k: "slow" }); return; } a.dt = a.at = now; ws.serializeAttachment(a); sweepHoles(D);
    if (D.holes.some(h => Math.hypot(h[0] - x, h[1] - z) < 1.3)) { to(ws, { t: "r", k: "again" }); return; }
    D.holes.push([x, z, now]); all(H, { t: "h", i: a.id, x, z, at: now }); S.digs++;
    if (m.map) { const M = a.maps && a.maps[m.map]; /* 照藏寶圖挖到了：頁面自己對位置，這裡只認這張圖是真的、沒用過 */ if (M && now - M > 25000) { delete a.maps[m.map]; ws.serializeAttachment(a); to(ws, { t: "r", k: "chest", it: [roll(CHEST), roll(CHEST), R() < .45 ? roll(CHEST) : "coin"] }); return; } to(ws, { t: "r", k: "none", c: 1 }); return; }
    if (S.phase === "hunt" && (m.s >>> 0) === HUNT_SEED) {
      const q = SITES[S.site].at, d = Math.hypot(q[0] - x, q[1] - z), only = H.ctx.getWebSockets().length < 2;
      if (d < 5.5) { const mine = S.hitBy[a.id] | 0; if (mine < 2 || only || S.hits >= 2) { S.hits++; S.hitBy[a.id] = mine + 1; } const L = nearLM(x, z); to(ws, { t: "r", k: "wood", lv: 3, hits: S.hits }); all(H, { t: "say", k: "hit", n: a.n, hits: S.hits, lm: L }, ws); if (S.hits >= 3) found(H, a.n); save(H, S.hits >= 3); return; }
      if (d < 13 || (d < 27 && R() < .4)) { const lv = d < 13 ? 2 : 1; S.wood.push([a.n, nearLM(x, z), lv, now]); if (S.wood.length > 30) S.wood.shift(); to(ws, { t: "r", k: "wood", lv }); all(H, { t: "say", k: "wood", n: a.n, lv, lm: nearLM(x, z) }, ws); save(H); return; }
      const wait = S.pieces.length < 2 ? 2 * 60e3 : 7 * 60e3; if (S.pieces.length < 9 && now - S.lastP > wait / S.speed && R() < .045 * Math.min(8, S.speed)) { piece(H, a.n, ws); return; }
    }
    const k = roll(LOOT); if (k === "map") { const id = Math.floor(R() * 1e9).toString(36), M = { id, a: pick(MAPSPOT), g: Math.round(R() * 628) / 100, d: 9 + Math.round(R() * 20) }; a.maps = a.maps || {}; const ks = Object.keys(a.maps); if (ks.length > 5) delete a.maps[ks[0]]; a.maps[id] = now; ws.serializeAttachment(a); to(ws, { t: "r", k: "map", m: M }); } else to(ws, { t: "r", k });
    return; }
  if (m.t === "km") { /* 重新連線：把手上還沒用的藏寶圖報一次（最多 6 張） */ const o = {}; for (const id of (Array.isArray(m.ids) ? m.ids : []).slice(0, 6)) { const s = String(id).replace(/[^a-z0-9]/g, "").slice(0, 8); if (s) o[s] = now; } a.maps = o; ws.serializeAttachment(a); return; }
  if (m.t === "g") { // 大坑裡挖一下
    if (S.phase !== "dig" || now - (a.gt || 0) < PIT_MS) return; const x = +m.x, z = +m.z; if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > PIT.hw || Math.abs(z) > PIT.hd) return; a.gt = a.at = now; ws.serializeAttachment(a);
    let mate = false; for (const [id, r] of D.recent) if (id !== a.id && now - r.at < 4500 && Math.hypot(r.x - x, r.z - z) < 5.5) mate = true; D.recent.set(a.id, { x, z, at: now });
    const w = S.who[a.id] = S.who[a.id] || { n: a.n, c: 0 }; w.n = a.n; w.c++; { const ids = Object.keys(S.who); if (ids.length > 400) { let lo = ids[0]; for (const i of ids) if (S.who[i].c < S.who[lo].c) lo = i; delete S.who[lo]; } }
    if (S.rock && Math.hypot(S.rock.x - x, S.rock.z - z) < 3.4) { S.rock.hp -= (mate ? 2 : 1) * S.speed; if (S.rock.hp <= 0) { const q = S.rock; S.rock = null; const set = scoop(D.cells, q.x, q.z, 3.6, CAPSUM * .012); all(H, { t: "c", i: a.id, x, z, c: cellsOut(D, set), p: pct(D), rock: null, boom: [q.x, q.z] }); } else all(H, { t: "c", i: a.id, x, z, rock: S.rock, m: mate ? 1 : 0 }); save(H); return; }
    const n = diggers(D), eff = CAPSUM * .965 / 11250 * Math.pow(5 / n, .4) * (mate ? 1.35 : 1) * S.speed, before = pct(D), set = scoop(D.cells, x, z, 1.6, eff), p = pct(D);
    if (!set.size) { to(ws, { t: "r", k: "deep" }); return; }
    const o = { t: "c", i: a.id, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, c: cellsOut(D, set), p, m: mate ? 1 : 0 };
    const RK = [.2, .45, .7]; if (!S.rock && S.rocks < 3 && p >= RK[S.rocks]) { S.rocks++; for (let k = 0; k < 40; k++) { const rx = (R() - .5) * 22, rz = (R() < .3 ? -1 : 1) * (5.8 + R() * 2.4), c = (Math.round(rz) + PIT.hd) * PIT.nx + Math.round(rx) + PIT.hw; if (CAP[c] > 2 && inside(rx, rz) < -.9 || k === 39) { S.rock = { x: Math.round(rx * 10) / 10, z: Math.round(rz * 10) / 10, hp: 24 + 14 * Math.min(12, n), max: 24 + 14 * Math.min(12, n) }; break; } } o.rock = S.rock; }
    all(H, o); if (R() < .012) to(ws, { t: "r", k: roll(LOOT.slice(6, 14)), pit: 1 });
    if (p >= 1) { S.phase = "done"; S.done = now; S.rock = null; const r = pub(D); r.t = "done"; r.top = top(S); all(H, r); save(H, true); return; }
    if (Math.floor(before * 20) !== Math.floor(p * 20)) save(H, true); else save(H); return; }
  if (m.t === "dbg" && a.dbg) { // 只有測試站有
    if (m.k === "speed") S.speed = Math.max(1, Math.min(200, +m.v || 1)); else if (m.k === "piece") { piece(H, "測試", ws); return; } else if (m.k === "found") { if (S.phase === "hunt") { found(H, a.n); save(H, true); return; } } else if (m.k === "reset") { const sp = S.speed; D.S = fresh(); D.S.speed = sp; D.cells.fill(0); D.holes = []; D.recent.clear(); } else if (m.k === "done") { for (let i = 0; i < CAP.length; i++) D.cells[i] = CAP[i]; D.S.phase = "done"; D.S.done = now; D.S.found = D.S.found || now; } else if (m.k === "after") { D.S.phase = "done"; D.S.done = now - AFTER_MS - 1; } else if (m.k === "where") { to(ws, { t: "where", at: SITES[S.site].at }); return; }
    save(H, true); all(H, { ...pub(D), dbg: 1 }); }
}
const cellsOut = (D, set) => { const o = []; for (const k of set) o.push(k, Math.min(255, Math.round(D.cells[k] / PIT.unit))); return o; };
function piece(H, n, ws) { const D = H.des, S = D.S; if (S.phase !== "hunt" || S.pieces.length >= 9) return; const k = S.order[S.pieces.length]; S.pieces.push(k); S.lastP = Date.now(); save(H, true); const p = pub(D); all(H, { t: "say", k: "piece", n, piece: k, pieces: p.pieces, clues: p.clues }, ws); to(ws, { t: "r", k: "pic", piece: k, pieces: p.pieces, clues: p.clues }); }
function found(H, n) { const D = H.des, S = D.S; S.phase = "dig"; S.found = Date.now(); S.foundBy = n; const o = pub(D); o.t = "found"; o.n = n; all(H, o); }
