// 無盡沙漠：大家在同一片沙漠（12/25 主委）。一個名字叫 "desert" 的 Hall 物件管全部的人。
// 找沉船 hunt → 一起挖 dig → 把桅杆拉起來 rig → 完成 done。
// 12/25 20:26 主委「挖掘過程要真的船是在沙下面 像考古化石挖出來 不是挖進度滿了突然跑出來」：船從頭到尾都在同一個位置沒有動過，
// 這裡只記「每一格挖掉了幾公尺沙」；挖掉哪裡，頁面上那裡就露出來。桅杆倒在船的北邊，也埋在沙裡，最後大家拉繩子把它立起來。
// 船在哪裡只有這裡知道，要有人真的敲到才告訴頁面。頁面送來的訊息要錢，所以走路最多 0.7 秒一次、挖一下一次。
import { SITES, HUNT_SEED, LM } from "./desert-sites.js";

/* ---------- 船和坑的形狀：跟 public/three-maps/des/pit.js 一模一樣，改一邊就要改另一邊（tools/desert/same.mjs 會比對） ---------- */
export const PIT = { nx: 53, nz: 50, x0: -26, z0: -32, unit: .055, keel: 6.4, sz: -.75 }; // 一公尺一格；船底在原本地面下 6.4 公尺
const HULL = [[-14, .9, 1.9], [-13, 0, 3.1], [-12, -.4, 3.1], [-11, -1.3, 3.5], [-10, -2, 4.1], [-9, -2.6, 4.5], [-8, -3.1, 4.8], [-7, -3.3, 5.2], [-6, -3.6, 5.4], [-5, -3.9, 5.6], [-4, -4.2, 5.8], [-3, -4.3, 5.9], [-2, -4.35, 6], [0, -4.35, 6.1], [2, -4.4, 6.1], [5, -4.3, 6.1], [7, -4, 6.1], [9, -3.7, 5.8], [11, -3.2, 5.3], [12, -2.4, 4.8], [13, -2, 4.5], [14, -.5, 3.2], [15, .6, 2.4]];
export const shell = (x, z) => { z -= PIT.sz; const c = Math.max(-14, Math.min(15, x)); let i = 1; while (HULL[i][0] < c) i++; const a = HULL[i - 1], b = HULL[i], k = (c - a[0]) / (b[0] - a[0]), q = Math.max(a[1] + (b[1] - a[1]) * k - z, z - a[2] - (b[2] - a[2]) * k), p = Math.abs(x - c); return p > 0 ? Math.hypot(p, Math.max(0, q)) : q; }; // 離船身多遠，負的是在船裡面
const deck = (x, z) => 5.08652 + .0951 * x - .23179 * (z - PIT.sz) + .00953 * x * x;
export const floorAt = (x, z) => { const d = shell(x, z); if (d < -.2 && Math.abs(x) < 12) return deck(x, z) - .06; /* 船頭船尾是翹起來的，底下的沙也要清掉 */ let v = 1.2 + .62 * Math.max(0, d); const e = Math.hypot((x - 4.6) / 11.4, (z + 20.6) / 8.8); v = Math.min(v, 4.3 + .55 * 9 * Math.max(0, e - 1)); return Math.min(v, PIT.keel) + .5 * Math.max(0, Math.min(d - 10.5, 9 * (e - 1) - 3.5, 8)); }; // 挖完以後沙面離船底多高
const RIM = 7.6; // 船舷的高度：沙子比船舷低就不會自己流過去

const HOUR = 3600e3, PERIOD = 2 * HOUR, HOLE_MS = 9 * 60e3, HOLE_MAX = 300, DIG_MS = 1900, PIT_MS = 1250, AFTER_MS = 12 * 60e3, V = 3;
const mixSeed = n => { let h = (n ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x21f0aaad); h = Math.imul(h ^ (h >>> 15), 0x735a2d97); return ((h ^ (h >>> 15)) >>> 0) || 7; };
const b64 = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode(...u8.subarray(i, i + 4096)); return btoa(s); };
const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const R = Math.random, pick = a => a[Math.floor(R() * a.length)];

/* 每個地點要挖掉多少沙（烘焙好的，tools/desert/bake-sites.py） */
const caps = new Map();
const capOf = k => { let c = caps.get(k); if (!c) { const u = unb64(SITES[k].cap), a = new Float32Array(PIT.nx * PIT.nz); let s = 0; for (let i = 0; i < a.length; i++) s += a[i] = (u[i] || 0) * PIT.unit; const f = new Float32Array(a.length); for (let j = 0; j < PIT.nz; j++) for (let i = 0; i < PIT.nx; i++) f[j * PIT.nx + i] = floorAt(i + PIT.x0, j + PIT.z0); caps.set(k, c = { a, f, s }); } return c; };
const at = (x, z) => (Math.max(0, Math.min(PIT.nz - 1, Math.round(z - PIT.z0)))) * PIT.nx + Math.max(0, Math.min(PIT.nx - 1, Math.round(x - PIT.x0)));

// 挖到的東西：數字是份數。值多少錢寫在 des/dig.js（賣給阿薩爺爺）
const LOOT = [["none", 520], ["shell", 70], ["sock", 45], ["bottle", 50], ["rope", 45], ["oar", 35], ["coin", 60], ["tile", 45], ["glass", 40], ["bell", 24], ["spice", 18], ["fossil", 14], ["scarab", 5], ["watch", 3], ["moon", 2], ["map", 24]];
const CHEST = [["bell", 10], ["spice", 12], ["fossil", 20], ["scarab", 22], ["watch", 16], ["moon", 12], ["stars", 6], ["boat", 2]]; // 藏寶圖的寶箱
const roll = T => { let n = R() * T.reduce((p, c) => p + c[1], 0); for (const [k, w] of T) if ((n -= w) < 0) return k; return T[0][0]; };
const MAPSPOT = ["gate", "falcon", "oasis", "pyramid", "sundial", "scarab", "orrery", "bazaar", "sphinx", "pylons", "light", "village", "quarry", "colossi", "fallen"];
/* 埋在船旁邊的東西：[代號, x, z, 離船底多高]。沙子挖到那麼低就會露出來，誰去刷乾淨就記誰的名字 */
export const ARTS = [["anchor", -15.2, 5.4, 3.0], ["net", -8.4, 8.6, 3.4], ["jars", 3.6, 8.7, 3.2], ["bell", 11.2, 8.6, 3.6], ["glass", -4.6, .9, 5.3], ["helm", 3.2, 1.4, 5.5], ["pot", 17.6, 1.8, 3.3], ["boots", -11.8, -6.4, 3.2], ["toy", 1.4, -7.6, 3.1], ["chart", 4.4, -2.6, 5.4], ["lamp", 9.6, -8.2, 3.3], ["seeds", -2.6, 3.6, 5.2]];
const ROCKS = [[-10.5, 9.6], [6.6, 10.4], [15.6, -7.4], [-14.6, -4.8]];

const test = url => !/^mazu-temple\.harper88888\.workers\.dev$/.test(url.hostname);
const nearLM = (x, z) => { let b = "", d = 1e9; for (const k in LM) { const e = Math.hypot(LM[k][0] - x, LM[k][1] - z); if (e < d) { d = e; b = k; } } return b; };

/* 每個月 1 號晚上 8 點（台灣時間）聖甲大掃除，把全部的沙推一遍，船也被推到別的沙丘埋起來，大家再找一次、再挖一次（12/26 18:25 主委「一個月一次」）。
   還在找、還在挖的時候不會動到；挖出來還不到七天的，等下個月 1 號，才不會剛挖好就不見。 */
const TW = 8 * HOUR, KEEP = 7 * 24 * HOUR, SWEEP_H = 20;
export const sweepAt = done => { const from = done + KEEP, d = new Date(from + TW), on = m => Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, 1, SWEEP_H) - TW; return on(0) >= from ? on(0) : on(1); };
const sweep = S => S.phase === "done" ? S.sweep || sweepAt(S.done) : 0; // S.sweep 只有測試站的按鈕會寫
const fresh = () => ({ v: V, phase: "hunt", site: Math.floor(R() * SITES.length), pieces: [], order: [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => R() - .5), lastP: 0, hits: 0, hitBy: {}, wood: [], digs: 0, start: Date.now(), found: 0, foundBy: "", done: 0, who: {}, rocks: [], arts: {}, rig: 0, speed: 1 });
async function ensure(H) {
  if (H.des) return H.des;
  let S = await H.ctx.storage.get("des"), c = await H.ctx.storage.get("desc"); if (!S || S.v !== V || !SITES[S.site]) { S = fresh(); c = null; } const cells = new Float32Array(PIT.nx * PIT.nz);
  if (c) { const u = unb64(c); for (let i = 0; i < cells.length; i++) cells[i] = (u[i] || 0) * PIT.unit; }
  return H.des = { S, cells, holes: [], recent: new Map(), pull: new Map() };
}
const save = (H, now) => { const D = H.des; const go = () => { D.timer = null; H.ctx.storage.put({ des: D.S, desc: b64(pack(D.cells)) }); }; if (now) { clearTimeout(D.timer); go(); } else if (!D.timer) D.timer = setTimeout(go, 12000); };
const pack = c => { const u = new Uint8Array(c.length); for (let i = 0; i < c.length; i++) u[i] = Math.min(255, Math.round(c[i] / PIT.unit)); return u; };
const pct = D => { const C = capOf(D.S.site); let s = 0; for (let i = 0; i < C.a.length; i++) s += Math.min(C.a[i], D.cells[i]); return Math.min(1, s / C.s / .97); };
/* 現在那一格的沙面離船底多高 */
const surf = (D, k) => { const C = capOf(D.S.site); return C.f[k] + C.a[k] - D.cells[k]; };
const seedOf = D => { const S = D.S, now = Date.now(); if (S.phase !== "done" || now < S.done + AFTER_MS) return { seed: HUNT_SEED, next: S.phase === "done" ? Math.min(S.done + AFTER_MS, sweep(S)) : 0, pit: S.phase !== "hunt" }; const k = Math.floor(now / PERIOD); return { seed: mixSeed(k), next: Math.min((k + 1) * PERIOD, sweep(S)), pit: false }; };
const top = S => Object.values(S.who).sort((a, b) => b.c - a.c).slice(0, 40).map(w => [w.n, w.c]);
const clues = S => { const t = SITES[S.site].clues, n = S.pieces.length, late = n >= 9 ? Math.floor((Date.now() - S.lastP) / (25 * 60e3)) : 0; return t.slice(0, Math.min(t.length, (n >= 3) + (n >= 6) + (n >= 9) + late)); };
function pub(D) { // 每個頁面都可以知道的
  const S = D.S, w = seedOf(D), o = { t: "s", phase: S.phase, seed: w.seed, next: w.next, now: Date.now(), pieces: S.pieces.map(k => [k, SITES[S.site].img[k]]), clues: clues(S), wood: S.wood.slice(-12), hits: S.hits, pct: S.phase === "hunt" ? 0 : pct(D), rig: S.rig, round: S.round || 1 };
  if (w.pit) { o.site = SITES[S.site].ship; o.cells = b64(pack(D.cells)); o.rocks = S.rocks; o.foundBy = S.foundBy; }
  if (S.phase !== "hunt") { o.top = top(S); o.done = S.done; o.arts = S.arts; }
  if (S.phase === "done") o.sweep = sweep(S);
  if (S.past) o.past = S.past;
  return o;
}
/* 哪一片沙漠（種子的後 16 位）。沙丘換位置的時候，還在講話、解謎的人會晚一點才換，所以走路和挖洞都要帶著這個號碼，頁面只看跟自己同一片的 */
const tag = m => (m.s >>> 0) & 65535;
const all = (H, o, but) => { const m = JSON.stringify(o); for (const w of H.ctx.getWebSockets()) { if (w === but) continue; try { w.send(m); } catch {} } };
const to = (w, o) => { try { w.send(JSON.stringify(o)); } catch {} };
const sweepHoles = D => { const lim = Date.now() - HOLE_MS; D.holes = D.holes.filter(h => h[2] > lim).slice(-HOLE_MAX); };

/* 大掃除的時間到了沒：有人進來、有人送訊息的時候看一次（在線上的頁面自己會在那個時間來問，沒有人在線上就等下一個人進來） */
function turn(H) {
  const D = H.des, S = D.S; if (S.phase !== "done" || Date.now() < sweep(S)) return;
  const r = S.round || 1, used = [...(S.used || []), S.site].slice(-6), left = SITES.map((_, i) => i).filter(i => !used.includes(i)), who = {}; for (const id in S.who) who[id] = S.who[id].c;
  D.S = { ...fresh(), site: pick(left), used, round: r + 1, past: [...(S.past || []), { r, at: S.done, by: S.foundBy, top: top(S).slice(0, 12).map(w => w[0]) }].slice(-12), owed: { r, who } }; // owed：上一次有挖、還沒進來領謝禮的人
  D.cells.fill(0); D.holes = []; D.recent.clear(); D.pull.clear(); save(H, true); all(H, pub(D));
}
export async function desertFetch(H, req, url) {
  const D = await ensure(H); turn(H);
  if (url.pathname === "/des/state") { const o = pub(D); o.n = H.ctx.getWebSockets().length; return new Response(JSON.stringify(o), { headers: { "content-type": "application/json", "cache-control": "no-store" } }); }
  if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
  const id = String(url.searchParams.get("id") || "").replace(/[^a-z0-9]/g, "").slice(0, 16), n = String(url.searchParams.get("n") || "香客").replace(/[<>&"'\n\r]/g, "").slice(0, 10) || "香客"; if (id.length < 6) return new Response("bad id", { status: 400 });
  for (const w of H.ctx.getWebSockets(id)) { try { const a = w.deserializeAttachment() || {}; a.gone = 1; w.serializeAttachment(a); w.close(4001, "replaced"); } catch {} }
  const pair = new WebSocketPair(), [client, server] = Object.values(pair); H.ctx.acceptWebSocket(server, [id]); server.serializeAttachment({ des: 1, id, n, dbg: test(url) ? 1 : 0, at: Date.now() });
  sweepHoles(D); const o = pub(D); o.me = id; o.mine = (D.S.who[id] || {}).c || 0; o.owed = D.S.owed && D.S.owed.who[id] ? D.S.owed.r : 0; o.dbg = test(url) ? 1 : 0; o.holes = D.holes; o.peers = [];
  for (const w of H.ctx.getWebSockets()) { const a = w.deserializeAttachment() || {}; if (w !== server && a.des && !a.gone) o.peers.push([a.id, a.n, a.p || null]); }
  server.send(JSON.stringify(o)); all(H, { t: "j", i: id, n }, server);
  return new Response(null, { status: 101, webSocket: client });
}
export function desertLeave(H, ws, a) { if (H.des && H.des.at && !a.gone) H.des.at.delete(a.id); try { ws.close(1000, "bye"); } catch {} if (!a.gone && a.id) all(H, { t: "l", i: a.id }, ws); }

const diggers = D => { const lim = Date.now() - 5 * 60e3; let n = 0; for (const t of D.recent.values()) if (t.at > lim) n++; return Math.max(1, n); };
// 沙子不會站成牆：比旁邊高太多就滑下來（隔著船舷的不會）
function slide(D, set) { const nx = PIT.nx, nz = PIT.nz, LIM = .82, C = capOf(D.S.site), c = D.cells; for (let r = 0; r < 4; r++) for (const k of [...set]) { const i = k % nx, j = (k / nx) | 0, hk = C.f[k] + C.a[k] - c[k], ik = shell(i + PIT.x0, j + PIT.z0) < 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= nx || q >= nz) continue; const m = q * nx + p, left = C.a[m] - c[m]; if (left < .01) continue; const hm = C.f[m] + left, d = hm - hk - LIM; if (d <= 0 || (hm < RIM && ik !== shell(p + PIT.x0, q + PIT.z0) < 0)) continue; const v = Math.min(d * .5, left, Math.max(.05, c[k])); c[m] += v; c[k] = Math.max(0, c[k] - v * .6); set.add(m); } } }
function scoop(D, x, z, r, vol) { const C = capOf(D.S.site), c = D.cells, set = new Set(); let W = 0; const L = []; for (let j = Math.max(0, Math.ceil(z - PIT.z0 - r)); j <= Math.min(PIT.nz - 1, z - PIT.z0 + r); j++) for (let i = Math.max(0, Math.ceil(x - PIT.x0 - r)); i <= Math.min(PIT.nx - 1, x - PIT.x0 + r); i++) { const d2 = (i + PIT.x0 - x) ** 2 + (j + PIT.z0 - z) ** 2; if (d2 >= r * r) continue; const k = j * PIT.nx + i, left = C.a[k] - c[k]; if (left <= .01) continue; const w = 1 - d2 / (r * r); W += w; L.push([k, w, left]); } if (!L.length) return set; for (const [k, w, left] of L) { c[k] += Math.min(left, vol * w / W); set.add(k); } slide(D, set); return set; }
const bare = (D, q) => surf(D, at(q.x, q.z)) < q.y + q.r * .5; // 石頭露出來了沒

export async function desertMsg(H, ws, a, m) {
  const D = await ensure(H); turn(H); const S = D.S, now = Date.now(); if (a.gone) return;
  if (m.t === "p") { if (now - (a.pt || 0) < 350) return; const x = +m.x, z = +m.z, f = +m.f; if (![x, z, f].every(Number.isFinite)) return; a.pt = a.at = now; a.p = [Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(f * 100) / 100, m.a | 0, tag(m)]; const far = !a.q || Math.hypot(a.q[0] - x, a.q[1] - z) > 40; if (far) a.q = [Math.round(x), Math.round(z)]; ws.serializeAttachment(a); /* 太遠的人看不到，走了 40 步才讓所有人知道一次 */ const W = D.at || (D.at = new Map()); W.set(a.id, a.p); const s = JSON.stringify({ t: "p", i: a.id, p: a.p }); for (const w of H.ctx.getWebSockets()) { if (w === ws) continue; const q = W.get(H.ctx.getTags(w)[0]); if (far || !q || Math.abs(q[0] - x) + Math.abs(q[1] - z) < 130) try { w.send(s); } catch {} } return; }
  if (m.t === "d") { // 隨便挖一個洞
    const x = Math.round(+m.x * 10) / 10, z = Math.round(+m.z * 10) / 10; if (!Number.isFinite(x) || !Number.isFinite(z)) return; if (now - (a.dt || 0) < DIG_MS) { to(ws, { t: "r", k: "slow" }); return; } a.dt = a.at = now; ws.serializeAttachment(a); sweepHoles(D);
    const g = tag(m); if (D.holes.some(h => h[3] === g && Math.hypot(h[0] - x, h[1] - z) < 1.3)) { to(ws, { t: "r", k: "again" }); return; }
    D.holes.push([x, z, now, g]); all(H, { t: "h", i: a.id, x, z, at: now, s: g }); S.digs++;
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
  if (m.t === "g") { // 在船旁邊挖一下
    if (S.phase !== "dig" || now - (a.gt || 0) < PIT_MS) return; const x = +m.x, z = +m.z; if (!Number.isFinite(x) || !Number.isFinite(z) || x < PIT.x0 || z < PIT.z0 || x > PIT.x0 + PIT.nx - 1 || z > PIT.z0 + PIT.nz - 1) return; a.gt = a.at = now; ws.serializeAttachment(a);
    let mate = false; for (const [id, r] of D.recent) if (id !== a.id && now - r.at < 4500 && Math.hypot(r.x - x, r.z - z) < 7) mate = true; D.recent.set(a.id, { x, z, at: now });
    const w = S.who[a.id] = S.who[a.id] || { n: a.n, c: 0 }; w.n = a.n; w.c++; { const ids = Object.keys(S.who); if (ids.length > 400) { let lo = ids[0]; for (const i of ids) if (S.who[i].c < S.who[lo].c) lo = i; delete S.who[lo]; } }
    const o = { t: "c", i: a.id, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, m: mate ? 1 : 0 };
    const q = S.rocks.find(q => q.hp > 0 && Math.hypot(q.x - x, q.z - z) < q.r + 1.5 && bare(D, q));
    if (q) { q.hp = Math.max(0, q.hp - (mate ? 2 : 1) * S.speed); o.rock = [S.rocks.indexOf(q), q.hp]; if (!q.hp) { const set = scoop(D, q.x, q.z, 3.2, capOf(S.site).s * .006); o.c = cellsOut(D, set); o.p = pct(D); } all(H, o); save(H); return; }
    const n = diggers(D), C = capOf(S.site), eff = C.s * .97 / 11600 * Math.pow(5 / n, .5) * (mate ? 1.3 : 1) * S.speed, before = pct(D), set = scoop(D, x, z, 1.75, eff), p = pct(D);
    if (!set.size) { to(ws, { t: "r", k: "deep" }); return; }
    o.c = cellsOut(D, set); o.p = p; all(H, o); if (R() < .012) to(ws, { t: "r", k: roll(LOOT.slice(6, 14)), pit: 1 });
    if (p >= 1) { S.phase = "rig"; S.rig = 0; S.rocks = []; for (let i = 0; i < C.a.length; i++) D.cells[i] = C.a[i]; const r = pub(D); r.t = "rigging"; all(H, r); save(H, true); return; }
    if (Math.floor(before * 20) !== Math.floor(p * 20)) save(H, true); else save(H); return; }
  if (m.t === "b") { /* 敲船鐘：同一片沙漠的人都聽得到，一個人十五秒一次 */ if (S.phase !== "done" || now - (a.bt || 0) < 15000) return; a.bt = a.at = now; ws.serializeAttachment(a); all(H, { t: "b", i: a.id, n: a.n }, ws); return; }
  if (m.t === "a") { // 把露出來的東西刷乾淨
    const k = String(m.k || ""), A = ARTS.find(q => q[0] === k); if (!A || S.phase === "hunt" || S.arts[k] || (S.phase === "dig" && surf(D, at(A[1], A[2])) > A[3] + .55)) return; S.arts[k] = a.n; const w = S.who[a.id] = S.who[a.id] || { n: a.n, c: 0 }; w.c += 15; all(H, { t: "art", k, n: a.n, i: a.id }); save(H, true); return; }
  if (m.t === "h") { // 拉繩子，把桅杆立起來
    if (S.phase !== "rig" || now - (a.ht || 0) < 700) return; a.ht = now; ws.serializeAttachment(a); D.pull.set(a.id, now); let n = 0; for (const [id, t] of D.pull) if (now - t < 9000) n++; else D.pull.delete(id); const w = S.who[a.id] = S.who[a.id] || { n: a.n, c: 0 }; w.c += 3;
    S.rig = Math.min(1, S.rig + (m.q ? 1 : .45) * Math.max(1, S.speed / 4) / (46 * Math.pow(n, .55))); all(H, { t: "rig", i: a.id, p: Math.round(S.rig * 1e4) / 1e4, q: m.q ? 1 : 0, n }); if (S.rig >= 1) { finish(H); } else save(H); return; }
  if (m.t === "dbg" && a.dbg) { // 只有測試站有
    const C = capOf(S.site); if (m.k === "speed") S.speed = Math.max(1, Math.min(200, +m.v || 1)); else if (m.k === "piece") { piece(H, "測試", ws); return; } else if (m.k === "found") { if (S.phase === "hunt") { found(H, a.n); return; } } else if (m.k === "reset") { const sp = S.speed; D.S = { ...fresh(), round: S.round || 1, past: S.past, used: S.used, owed: S.owed }; if (Number.isInteger(m.v) && m.v > 0 && SITES[m.v - 1]) D.S.site = m.v - 1; D.S.speed = sp; D.cells.fill(0); D.holes = []; D.recent.clear(); }
    else if (m.k === "pct") { /* 直接挖到百分之多少：從上面往下、一層一層 */ if (S.phase === "hunt") found(H, a.n); const T = Math.max(0, Math.min(.99, (+m.v || 0) / 100)); D.cells.fill(0); for (let lv = 16; lv > 0 && pct(D) < T; lv -= .25) for (let i = 0; i < C.a.length; i++) { const h = C.f[i] + C.a[i]; if (h > lv) D.cells[i] = Math.min(C.a[i], h - lv); } S.rocks.forEach(q => { if (pct(D) > .8) q.hp = 0; }); S.phase = "dig"; }
    else if (m.k === "rig") { if (S.phase === "hunt") found(H, a.n); for (let i = 0; i < C.a.length; i++) D.cells[i] = C.a[i]; S.rocks = []; S.phase = "rig"; S.rig = 0; } else if (m.k === "done") { if (S.phase === "hunt") found(H, a.n); for (let i = 0; i < C.a.length; i++) D.cells[i] = C.a[i]; S.rocks = []; finish(H); return; } else if (m.k === "after") { S.phase = "done"; S.done = now - AFTER_MS - 1; for (const [k] of ARTS) S.arts[k] = S.arts[k] || "小砂"; } else if (m.k === "sweep") { if (S.phase !== "done") return; S.sweep = now + 70e3; } else if (m.k === "where") { to(ws, { t: "where", at: SITES[S.site].at }); return; }
    save(H, true); all(H, { ...pub(D), dbg: 1 }); }
}
const cellsOut = (D, set) => { const o = []; for (const k of set) o.push(k, Math.min(255, Math.round(D.cells[k] / PIT.unit))); return o; };
function finish(H) { const D = H.des, S = D.S; S.phase = "done"; S.rig = 1; S.done = Date.now(); for (const [k] of ARTS) S.arts[k] = S.arts[k] || "小砂"; const r = pub(D); r.t = "done"; all(H, r); save(H, true); }
function piece(H, n, ws) { const D = H.des, S = D.S; if (S.phase !== "hunt" || S.pieces.length >= 9) return; const k = S.order[S.pieces.length]; S.pieces.push(k); S.lastP = Date.now(); save(H, true); const p = pub(D); all(H, { t: "say", k: "piece", n, piece: k, pieces: p.pieces, clues: p.clues }, ws); to(ws, { t: "r", k: "pic", piece: k, pieces: p.pieces, clues: p.clues }); }
function found(H, n) { const D = H.des, S = D.S, C = capOf(S.site), q = SITES[S.site]; S.phase = "dig"; S.found = Date.now(); S.foundBy = n; D.cells.fill(0);
  S.rocks = ROCKS.map(([x, z], i) => { const X = x + (R() - .5) * 2.4, Z = z + (R() - .5) * 2, k = at(X, Z); return { x: Math.round(X * 10) / 10, z: Math.round(Z * 10) / 10, y: Math.round((C.f[k] + Math.min(C.a[k] * .55, 4.5)) * 10) / 10, r: 1.35 + (i % 3) * .2, hp: 26 + i * 6, max: 26 + i * 6 }; });
  scoop(D, q.at[0] - q.ship[0], q.at[1] - q.ship[1], 3.2, 9); /* 敲到的地方：屋頂露出來一小塊 */ const o = pub(D); o.t = "found"; o.n = n; all(H, o); save(H, true); }
