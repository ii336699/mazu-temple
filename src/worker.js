// 雲端天后宮 multiplayer: one Durable Object per hall relays player state over WebSockets.
// Outgoing WebSocket messages are free; incoming ones are billed at 20:1, so the server only relays.
import { DurableObject } from "cloudflare:workers";
import { buildPaper } from "../public/paper-gen.js";
import NPCN from "../public/npc-names.json";
/* (12/10 20:25 主委「假人也要加入聊天室 平均三小時偶爾喊一下快捷鍵就好」): now and then (on average every 3 hours) a townsperson-pilgrim says one of the quick phrases in the 聊天室 */
const CR_PHRASES = ["媽祖保庇", "平安順遂", "感恩", "大家好", "一起拜拜", "加油", "闔家平安", "謝謝"];
function botName() { try { const c = NPCN, pats = c.patterns.filter(p => p.weight > 0 && p.parts.every(k => Array.isArray(c.pools[k]) && c.pools[k].length)), tot = pats.reduce((a, p) => a + p.weight, 0), pick = a => a[Math.floor(Math.random() * a.length)];
  for (let t = 0; t < 60; t++) { let th = Math.random() * tot, pat = pats[pats.length - 1]; for (const p of pats) { th -= p.weight; if (th < 0) { pat = p; break; } } const parts = pat.parts.map(k => pick(c.pools[k])), nm = parts.join(pat.join ?? c.defaultJoin ?? "");
    if (nm.length < 2 || nm.length > 10 || new Set(parts).size < parts.length || (c.blockedSubstrings || []).some(b => b && nm.includes(b))) continue; return nm; } } catch {} return "香客"; }

/* (12/12 主委「有人貓咪不見了 我要怎麼還給他」) since 11/25 a save keeps up to 3 cats in bag.cat.pets (bag.cat.pet is a getter the game does not save), so /lookup/givecat found no cat in new saves and wrote .pet, which the game throws away. */
const catListOf = bag => { const c = bag && bag.cat; if (!c || typeof c !== "object") return []; return (Array.isArray(c.pets) ? c.pets : c.pet ? [c.pet] : []).filter(p => p && typeof p === "object"); };
const catOfSave = (bag, sd) => { const L = catListOf(bag); return sd != null && sd !== "" ? L.find(p => String(p.sd) === String(sd)) || null : L[0] || null; };
const catPutBack = (bag, pet, now) => { /* back beside the player, fed today (else a cat from an old save runs off again at once); the same cat already there is replaced; at most 3 */
  const day = Math.floor((now + 8 * 3600e3) / 864e5), back = { ...pet, home: false, away: false, lf: day, ll: day, lp: day };
  if (!bag.cat || typeof bag.cat !== "object") bag.cat = { s: [], pets: [] }; const C = bag.cat, L = catListOf(bag); delete C.pet;
  const i = L.findIndex(p => String(p.sd) === String(pet.sd)); if (i >= 0) L[i] = back; else { if (L.length >= 3) return false; L.push(back); }
  C.pets = L; if (Array.isArray(C.s)) C.s = C.s.filter(s => s && String(s.sd) !== String(pet.sd)); return true; };
/* (12/12 15:06 主委「可以直接點玩家 幫他加貓嗎」) one player's save in use and his earlier ones, newest first (the first one kept last) */
const catSavesOf = async (st, owner) => { const P = (await st.get("P:" + owner)) || {}, cur = await st.get("F:" + owner), hist = [];
  for (const h of histOf(P)) { const H = await st.get(h.k === 99 ? "F0:" + owner : "FH:" + owner + ":" + h.k); if (H && H.full) hist.push({ at: h.at || 0, full: H.full }); } return { cur, hist }; };
const histOf = P => (Array.isArray(P.fh) ? P.fh : []).map(h => ({ at: h.at, coins: h.c, k: h.k })).reverse().concat(P.f0 ? [{ at: P.f0.at, coins: P.f0.c, k: 99, first: 1 }] : []);
// the name and coins inside a saved character code (same layout as lookCode() in the page)
function snapInfo(str) { try { const raw = atob(String(str).slice(3).replace(/-/g, "+").replace(/_/g, "/")); const bits = []; for (const ch of raw) { const b = ch.charCodeAt(0); for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1); } let p = 0; const get = n => { let v = 0; for (let i = 0; i < n; i++) v = v * 2 + (bits[p++] || 0); return v; };
  if (get(4) !== 1) return {}; get(65); const coins = get(16); get(30); get(1); const pn = get(3); get(pn * 6); get(24); const nl = get(4); let name = ""; for (let i = 0; i < nl; i++) name += String.fromCharCode(get(16)); return { name, coins }; } catch { return {}; } }
const HALLS = 10, CAP = 100, MAX_MSG = 4000;
const GU_R = 28000, GU_A = 25000, RPS_R = 10000, RPS_P = 6000; /* (猜拳淘汰賽: a round every 12 s, picks for the first 7 — must match the page) */
/* 猜拳: pairs = the sorted alive ids rotated by the round number, taken two by two; odd one out gets a bye. Must match rpsPairs() in the page. */
/* (12/15 19:50 主委「猜拳比賽 三戰兩勝制」) each pairing is a match of up to 3 throws: 2 wins goes through; a tie scores nobody; after 3
   throws still level, the one who picked faster overall goes through. Only undecided pairs throw; alive changes when all matches of the
   round are decided. Must match rpsStep() in the page. */
function rpsStep(M, j, pk, rnd, away) { if (!M.m || M.m.p.every(q => q.done)) { const a = (M.alive || []).slice().sort(), n = a.length, r = n ? (M.mi | 0) % n : 0, rot = a.slice(r).concat(a.slice(0, r)), p = []; for (let i = 0; i + 1 < n; i += 2) p.push({ a: rot[i], b: rot[i + 1], wa: 0, wb: 0, ta: 0, tb: 0, n: 0, done: null, fast: 0 }); M.mi = (M.mi | 0) + 1; M.m = { p, bye: n % 2 ? rot[n - 1] : null, nw: 1 }; } else M.m.nw = 0;
  const out = []; for (const q of M.m.p) { if (q.done) continue; const xa = away && !pk[q.a] && away(q.a), xb = away && !pk[q.b] && away(q.b); if (!!xa !== !!xb) { /* (nobody there: the other one goes through) */ const w = xa ? q.b : q.a, h = pk[w] ? pk[w].h : rnd(), l = (h + 1) % 3; q.n++; if (w === q.a) q.wa = 2; else q.wb = 2; q.done = w; out.push([q.a, q.b, w === q.a ? h : l, w === q.b ? h : l, w, 0, q.wa, q.wb, q.done, 0]); continue; } const A = pk[q.a] || { h: rnd(), at: 9e15 }, B = pk[q.b] || { h: rnd(), at: 9e15 }, tie = A.h === B.h; const w = tie ? null : ((B.h - A.h + 3) % 3 === 1 ? q.a : q.b); q.n++; q.ta += Math.min(A.at, 9e15) / 1e6; q.tb += Math.min(B.at, 9e15) / 1e6; if (w === q.a) q.wa++; else if (w === q.b) q.wb++;
    if (q.wa >= 2) q.done = q.a; else if (q.wb >= 2) q.done = q.b; else if (q.n >= 3) { q.done = q.wa > q.wb ? q.a : q.wb > q.wa ? q.b : (q.ta <= q.tb ? q.a : q.b); q.fast = q.wa === q.wb ? 1 : 0; }
    out.push([q.a, q.b, A.h, B.h, w, tie ? 1 : 0, q.wa, q.wb, q.done, q.fast]); }
  const bye = M.m.nw ? M.m.bye : null; if (M.m.p.every(q => q.done)) M.alive = M.m.p.map(q => q.done).concat(M.m.bye ? [M.m.bye] : []); return { p: out, bye, nw: M.m.nw, ms: M.m.p.map(q => [q.a, q.b]) }; }
function rpsRound(R, j) { const M = R.rm || (R.rm = { alive: R.alive, m: null, mi: 0 }); M.alive = R.alive; const now = Date.now(), r = rpsStep(M, j, (R.pk || {})[j] || {}, () => Math.floor(Math.random() * 3), id => rcAway(R, id, now)); R.alive = M.alive; return r; }
function rpsUpTo(R, k) { R.res = R.res || {}; if (!R.alive) R.alive = (R.go || Object.keys(R.rs)).filter(id => R.rs[id]).sort(); const done = []; for (let j = 0; j < k; j++) if (!R.res[j]) { if (R.alive.length <= 1) break; R.res[j] = rpsRound(R, j); done.push(j); } return done; } /* (猜數字大亂鬥: a round every 28 s, guesses for the first 25 — must match the page) */
/* 比賽小遊戲的出席 (12/26 14:19 主委「每次開始都會有好幾個在看台上無法下來參與 但顯示是參賽中 他們不用打都會到最後」): signing up is not being there. A
   player counts from the moment their page has opened this stage ("rin"), the roster is settled just before the start (R.go), and someone whose
   connection drops, who leaves, or whose page has said nothing for 8 s is away (r.of = when, in ms after the start) until heard from again. */
const RC_AWAY = 8000, RC_GRACE = 5000, RC_ROSTER = 3000;
/* the earliest a stage can be over: "done" from one page before this never moves the next stage up (the drawing contest was cut off half way) */
const GO_MIN = { draw: (90000 + 45000), math: 120000, jiao: 60000, guess: 140000, mole: 60000, stack: 60000, fishboat: 90000, quiz: 190000 };
const RC_OUT = { bump: r => ((r.s | 0) & 3) >= 3, poop: r => (r.s | 0) >= 3, rope: r => r.x != null && (r.x | 0) <= 0, dance: r => (r.x | 0) >= 3, redlight: r => (r.s | 0) >= 1 && (r.s | 0) <= 6, fartfly: r => (r.s | 0) === 1 };
const rcAway = (R, id, now, grace) => { const r = R.rs[id]; return !r || !!r.lv || (r.of != null && now - R.start - r.of > (grace == null ? RC_GRACE : grace)); };
/* 大風吹搶椅子: the same timetable as the page (chairsPlan), and who is out each round. Decided here once, from how many ms after the music stopped
   each one tapped on their own screen, 3.4 s after the stop — so every page gets the same answer and up to 3 s of lag makes no difference. */
const rcRng = seed => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
function chairsPlan(seed) { const r = rcRng(seed ^ 0xc4a1), L = []; let t = 1.5; for (let k = 0; k < 24; k++) { const m = 4.2 + r() * 5; r(); r(); L.push({ stop: t + m, res: t + m + 3.4 }); t += m + 5.2; } return L; }
function chairsEnd(R, k, now) { const al = R.chA || (R.chA = Object.keys(R.rs).filter(id => R.rs[id].in)), tp = (R.chT || {})[k] || {}, n = al.length; if (n <= 1) return null;
  const rnd = rcRng((R.seed ^ (k * 7919 + 13)) >>> 0), tie = {}; al.slice().sort().forEach(id => { tie[id] = rnd(); });
  const key = id => rcAway(R, id, now) ? 2e5 : tp[id] == null ? 1e5 : tp[id], L = al.slice().sort((a, b) => key(a) - key(b) || tie[a] - tie[b]);
  const cut = n <= 2 ? 1 : Math.max(1, Math.floor(n / 5)); let out = L.slice(n - cut); L.forEach(id => { if (key(id) === 2e5 && !out.includes(id)) out.push(id); }); if (out.length >= n) out = L.slice(1);
  R.chA = al.filter(id => !out.includes(id)); return { o: out, a: R.chA, x: tp }; }
/* 拔河: the same numbers as the page. Sides by the roster (first in red, second white, …); only those who are here and still pulling count */
const TUG_R = 25000, TUG_P = 20000, TUG_N = 3, TUG_K = .055, TUG_WIN = 1.5;
const rcSlot = (R, id) => { const i = (R.go || []).indexOf(id); return i >= 0 ? i : Math.max(0, ((R.rs[id] || {}).in | 0) - 1); };
const rcPulls = (R, id, now, grace) => { const r = R.rs[id]; return r && r.in && !r.lv && r.of == null && (now < grace || now - (r.lt || 0) < 6000); };
function tugPos(R, k, now) { const s = [0, 0], n = [0, 0]; for (const id of Object.keys(R.rs)) { if (!rcPulls(R, id, now, R.start + k * TUG_R + 4000)) continue; const r = R.rs[id], t = rcSlot(R, id) % 2; s[t] += (r.s | 0) === k ? (r.x | 0) : 0; n[t]++; } return Math.max(-TUG_WIN * 1.1, Math.min(TUG_WIN * 1.1, (s[1] / Math.max(1, n[1]) - s[0] / Math.max(1, n[0])) * TUG_K)); }
/* 划龍舟: how far each boat is = the average strokes of its crew (100 = over the line) */
const boatN = R => Math.max(2, Math.min(4, Math.ceil((R.go || []).length / 4)));
function boatAvg(R, nB, now) { const s = Array(nB).fill(0), n = Array(nB).fill(0); for (const id of Object.keys(R.rs)) { if (!rcPulls(R, id, now, R.start + 6000)) continue; const b = rcSlot(R, id) % nB; s[b] += (R.rs[id].d || 0) / 10; n[b]++; } return s.map((v, b) => v / Math.max(1, n[b])); }
const CB_PTS = [10, 8, 6, 5, 4, 3, 2, 1];
const cbTotals = R => { const T = {}; for (const ci of Object.keys(R.bo || {})) { const L = (R.bo[ci].L || []).slice().sort((a, b) => b.n - a.n)[0]; if (L) L.o.forEach((id, k) => { T[id] = (T[id] | 0) + (CB_PTS[k] || 1); }); } return T; };
const CB_NEXT = 25000, CB_PRE = 15000; /* (12/17 18:33 主委「每關結束後的間隔請優化 遊戲要等好久」: 45 s → 25 s — about 10 s of results, then the next stage opens 15 s before it starts (was 25 s); and a page that has waited 10 s on the results says so again, after which nobody who never reached the results holds everyone up) */ /* (before: 45 s.) /* 組合賽: when everyone is done, the next stage starts 45 s later (20 s to look at the results, then the usual 25 s: the hall moves on 25 s before, the page goes in 20 s before) */
const GAMES = ["race", "frog", "draw", "math", "quiz", "jiao", "mole", "guess", "tug", "boat", "rps", "redlight", "rope", "dance", "fartfly", "poop", "stack", "chairs", "fishboat", "bump", "ropewalk"], FROG_ROWS = 25, MATH_T = 120000, DRAW_T = 90000, VOTE_T = 45000; /* (12/14 22:50 主委 the four contests — the page uses the same numbers) */
const MEMO = new Map(), MEMO_TTL = { "/halls": 8000, "/lamps": 60000, "/wishes": 30000, "/board": 30000, "/stage": 5000, "/puppet": 5000, "/crowd": 5000, "/market": 5000, "/layout": 5000, "/mapedit": 5000 };
const GIB_L = ["主委好帥，帥到媽祖都點頭了！", "今天也是愛主委的一天 ❤️", "主委英明！主委萬歲！", "我剛剛想罵人，但一想到主委就心平氣和了", "主委做的遊戲是全世界最好玩的", "能在主委的廟裡拜拜，是我三生有幸", "主委一笑，整個小鎮都亮了", "我發誓，主委說什麼都對", "主委辛苦了！請喝茶 🍵", "誰都不可以說主委壞話，包括我自己", "主委的頭髮今天特別有光澤", "我願意幫主委掃廟埕一百年", "主委講話好有道理，我筆記抄滿三頁了", "媽祖保佑主委身體健康、財源廣進", "主委一出現，連貓咪都乖乖坐好", "跟主委在同一個伺服器，真是太光榮了", "主委是天后小鎮最閃亮的那顆星 ⭐", "我錯了，主委永遠是對的", "今天的主委也是滿分一百分 💯", "大家快來看！主委本人比傳說中還要帥！"]; /* (語無倫次: the same lines as the game page) */
/* 異常偵測 (12/23 20:44 主委「我需要一個偵測系統…一天內突然多很多東西的」): every save is compared with the one before it. P.w keeps today's
   gains (only what went up, so spending does not hide them), yesterday's, and the last 12 sudden jumps. No extra row is written: P is saved anyway. */
const wtCount = o => { let n = 0; if (o && typeof o === "object") for (const k in o) { const v = Number(o[k]); if (v > 0) n += v; } return n; };
const wtOwned = b => { const o = b && b.acc && b.acc.owned; return o && typeof o === "object" ? Object.keys(o).filter(k => o[k]) : []; };
function wtUps(a, b) { let n = 0; a = a && typeof a === "object" ? a : {}; if (b && typeof b === "object") for (const k in b) { const d = (Number(b[k]) || 0) - (Number(a[k]) || 0); if (d > 0) n += d; } return n; }
function watchNote(P, F, full, now) {
  const A = F && F.full && F.full.bag, B = full && full.bag; if (!A || !B) return;
  const day = Math.floor((now + 8 * 3600e3) / 864e5); let W = P.w && typeof P.w === "object" ? P.w : null;
  if (!W || W.d !== day) W = { d: day, c: 0, g: 0, i: 0, f: 0, a: [], j: W && Array.isArray(W.j) ? W.j : [], y: W ? { d: W.d, c: W.c, g: W.g, i: W.i, f: W.f, a: W.a } : null };
  const la = A.lf || {}, lb = B.lf || {}, up = (x, y) => Math.max(0, Math.floor((Number(y) || 0) - (Number(x) || 0)));
  const c = up(A.coins, B.coins), g = up(A.gacha, B.gacha), i = wtUps(la.gi, lb.gi), f = wtUps(A.room && A.room.inv, B.room && B.room.inv), had = new Set(wtOwned(A)), a = wtOwned(B).filter(k => !had.has(k));
  W.c += c; W.g += g; W.i += i; W.f += f; if (a.length) W.a = [...new Set([...(W.a || []), ...a])].slice(-60);
  if (c >= 8000 || g >= 60 || i >= 80 || f >= 15 || a.length >= 3) { const e = { at: now, s: Math.round((now - (F.at || now)) / 1000), c, g, i, f, a: a.slice(0, 20) }; const ha = la.hm && la.hm.cur, hb = lb.hm && lb.hm.cur; if (ha !== hb) e.h = 1; /* (house bought or sold in this save) */ W.j = W.j.concat([e]).slice(-12); }
  P.w = W;
}
function watchBrief(P, F) {
  const b = F && F.full && F.full.bag || {}, lf = b.lf || {}, qs = lf.qs && typeof lf.qs === "object" ? lf.qs : {}, inv = b.room && b.room.inv, rm = []; if (inv && typeof inv === "object") for (const k in inv) if (Number(inv[k]) > 0) rm.push([+k, Number(inv[k])]);
  return { id: P.pid || P.id || "", n: clean(F && F.full && F.full.me && F.full.me.name, 12) || "", at: F && F.at || P.at || 0, c: Math.floor(Number(b.coins) || 0), g: Math.floor(Number(b.gacha) || 0), a: wtOwned(b), q: Object.keys(qs).filter(k => qs[k] && qs[k].done), xd: Object.keys(lf.xq && lf.xq.d || {}), xh: lf.xhat ? 1 : 0, i: wtCount(lf.gi), rm, w: P.w || null, h: (Array.isArray(P.fh) ? P.fh : []).map(h => [h.at || h.saved || 0, h.c || 0]), ga: P.ga || null };
}
const LOBBY_PATHS = ["/lookup/watch", "/reload", "/race", "/town", "/mus", "/tdeco", "/pfw", "/housefree", "/xgift", "/xgclaim", "/ghq", "/croom", "/pull", "/wsp", "/lookup/givecat", "/lookup/pcats", "/lookup/enmax", "/lookup/sponsor", "/lookup/restore", "/lookup/codes", "/lookup/restorecode", "/lookup/wipe", "/mapedit", "/photospots", "/photospot", "/rank", "/rankclaim", "/lb", "/lamps", "/lamp", "/wishes", "/wish", "/msg", "/msgs", "/msgimg", "/devtrust", "/jail", "/gib", "/announce", "/fireworks", "/zhan", "/lanterns", "/board", "/reply", "/letters", "/stage", "/puppet", "/crowd", "/market", "/nmrec", "/hongbao", "/hbclaim", "/layout", "/schedule", "/fwc", "/weather", "/evt", "/stat", "/nev", "/paper", "/sponsor", "/hatfit", "/honor", "/lookup", "/crash", "/meteor"];
const MEMO_OF = { "/lamp": "/lamps", "/wish": "/wishes", "/board": "/board", "/stage": "/stage", "/puppet": "/puppet", "/crowd": "/crowd", "/market": "/market", "/layout": "/layout", "/mapedit": "/mapedit" }; // a POST here makes that cached list stale

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/ws" || url.pathname === "/rws" || url.pathname === "/halls" || LOBBY_PATHS.includes(url.pathname) || PROFILE_PATHS.includes(url.pathname)) {
      try { return await api(req, env, url); }
      catch (e) { return new Response(JSON.stringify({ error: String(e && e.message || e).slice(0, 300) }), { status: 503, headers: { "content-type": "application/json", "cache-control": "no-store" } }); }
    }
    return env.ASSETS.fetch(req);
  }
};

// 角色存檔 and 主委送禮. A long-lived cookie (set by this server, so Safari keeps it) names each player's saved character;
// the lobby keeps the save, a short 取回碼 for moving to another app or phone, and any gifts waiting to be opened.
const PROFILE_PATHS = ["/me", "/me/claim", "/gift", "/gifts", "/pgift", "/houses", "/house", "/save", "/save/migrate", "/save/tea", "/xbox", "/dan", "/ichi"];
async function profile(req, env, url) {
  const m = (req.headers.get("cookie") || "").match(/(?:^|;\s*)mzu=([a-f0-9]{24,40})/); let uid = m ? m[1] : "";
  if (!uid) { const h = String(req.headers.get("x-mzu") || ""); if (/^[a-f0-9]{24,40}$/.test(h)) uid = h; } /* (11/23 玩家「手機跟電腦紀錄還是分開的」: a browser that dropped its cookie comes back as the same character — the page keeps a copy) */
  if (!uid) uid = crypto.randomUUID().replace(/-/g, "");
  const lobby = env.LOBBY.get(env.LOBBY.idFromName("lobby"));
  const r = await lobby.fetch(new Request("https://lobby" + url.pathname + url.search, { method: req.method, headers: { "content-type": "application/json", "x-uid": uid, "x-key": req.headers.get("x-key") || "", "x-ip": req.headers.get("cf-connecting-ip") || "" }, body: req.method === "POST" ? await req.text() : undefined }));
  let body = await r.text(); try { const j = JSON.parse(body); if (j && j.switchTo) { uid = j.switchTo; delete j.switchTo; } if (j && typeof j === "object") { j.u = uid; body = JSON.stringify(j); } } catch {}
  return new Response(body, { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": `mzu=${uid}; Max-Age=34560000; Path=/; HttpOnly; Secure; SameSite=Lax` } });
}

async function api(req, env, url) {
    if (PROFILE_PATHS.includes(url.pathname)) return profile(req, env, url);
    if (url.pathname === "/rws") { /* (12/14 跑步大賽) every runner, from whichever hall, talks to the one race room */
      if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
      return env.HALL.get(env.HALL.idFromName("race")).fetch(req);
    }
    if (url.pathname === "/ws") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
      const h = Math.max(0, Math.min(HALLS - 1, parseInt(url.searchParams.get("hall") || "0", 10) || 0));
      return env.HALL.get(env.HALL.idFromName("hall-" + h)).fetch(req);
    }
    // Shared read-only lists are cached in this worker's memory so thousands of players don't each wake the Durable Object.
    if (req.method === "GET" && MEMO_TTL[url.pathname]) {
      const m = MEMO.get(url.pathname);
      if (m && Date.now() - m.at < MEMO_TTL[url.pathname]) return new Response(m.body, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    if (LOBBY_PATHS.includes(url.pathname)) {
      if (req.method === "POST" && MEMO_OF[url.pathname]) MEMO.delete(MEMO_OF[url.pathname]);
      const lobby = env.LOBBY.get(env.LOBBY.idFromName("lobby"));
      const r = await lobby.fetch(new Request("https://lobby" + url.pathname + url.search, { method: req.method, headers: req.headers, body: req.method === "POST" ? await req.text() : undefined }));
      const body = await r.text(); if (req.method === "GET" && r.ok && MEMO_TTL[url.pathname]) MEMO.set(url.pathname, { at: Date.now(), body });
      return new Response(body, { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    if (url.pathname === "/halls") {
      const r = await env.LOBBY.get(env.LOBBY.idFromName("lobby")).fetch("https://lobby/counts");
      const body = await r.text(); if (r.ok) MEMO.set("/halls", { at: Date.now(), body });
      return new Response(body, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    return env.ASSETS.fetch(req);
}

/* what the chair sends as a gift — now (POST /gift) or at a set time (the timetable, k "gift"). x: rods, bait, furniture, 大還丹 — "<kind><index>".
   (12/9 主委「為什麼我還是不能送昆蟲 魚類 跟挖掘道具??」): pk — insects, fish, things dug up, the same lines as a player's gift; (12/26 14:28) from the
   chair 望月丘陵 ones and 神秘昆蟲 (m) too; between players still not */
const giftClean = b => { b = b || {}; const kind = ["item", "acc", "gacha", "x", "pk", "cat"].includes(b.kind) ? b.kind : "coins";
  const k = kind === "item" || kind === "acc" ? String(b.k || "").replace(/[^a-z_]/g, "").slice(0, 16) : kind === "x" ? String(b.k || "").replace(/[^a-z0-9]/g, "").slice(0, 12) : "", n = kind === "acc" || kind === "cat" ? 1 : Math.max(1, Math.min(kind === "item" || kind === "x" ? 99 : kind === "gacha" ? 999 : 100000, Math.floor(Number(b.n) || 0)));
  if ((kind === "item" || kind === "acc" || kind === "x") && !k) return null; if (kind !== "pk") return { kind, k, n, it: null };
  const it = []; for (const q of Array.isArray(b.it) ? b.it.slice(0, 10) : []) { if (!Array.isArray(q)) continue; const c = q[0] === "b" || q[0] === "d" || q[0] === "f" || q[0] === "m" ? q[0] : "", kk = String(q[1] || "").replace(/[^a-z0-9_]/g, "").slice(0, 24); if (!c || !kk) continue; if (c === "f") it.push([c, kk, 1, Math.max(1, Math.min(9999, Math.round((Number(q[3]) || 0) * 10) / 10))]); else it.push([c, kk, Math.max(1, Math.min(20, Math.floor(Number(q[2]) || 0)))]); }
  return it.length ? { kind, k, n, it } : null; };
/* things given to one named player only (the build adds some of these lists): they cannot go on the timetable, which gives to everyone */
const giftSolo = k => /^(?:silk|cozy|prism)/.test(k) || (typeof prismId === "function" && prismId(k)) || (typeof coutureSlots !== "undefined" && coutureSlots.has(k));
/* one line of the chair's timetable, tidied. A gift line keeps what to give (g), to whom (on: 1 = only whoever is connected then), its name for the list and the chair's words */
const SCHED_MAX = 120;
const schedClean = e => { e = e || {}; const o = { id: clean(e.id, 12) || Math.random().toString(36).slice(2, 10), at: Number(e.at) || 0, k: ["fw", "mkOpen", "mkClose", "ev", "sl", "gift"].includes(e.k) ? e.k : "fw", op: ["fish", "bug", "dig", "free"].includes(e.op) ? e.op : "", min: Math.max(1, Math.min(240, Number(e.min) || 30)), ids: (Array.isArray(e.ids) ? e.ids : []).map(v => String(v || "").replace(/[^a-z0-9_]/gi, "").slice(0, 24)).filter(Boolean).slice(0, 60), nm: plain(e.nm, 24), sh: Math.max(0, Math.min(FW_LENS.length - 1, e.sh | 0)), txt: plain(e.txt, 24), daily: !!e.daily, cu: String(e.cu || "").replace(/[^a-z0-9]/g, "").slice(0, 12), ...(e.pre | 0 ? { pre: Math.min(NY_PRE.length, e.pre | 0) } : {}) };
  if (o.k !== "gift") return o; const g = e.g || {}, dan = g.kind === "dan"; if (g.kind === "cat") return null;
  if (dan) { const n = Math.floor(Number(g.n) || 0); if (!Object.hasOwn(DAN_MIN, String(g.k)) || n < 1 || n > 20) return null; o.g = { kind: "dan", k: String(g.k), n }; }
  else { const c = giftClean(g); if (!c || (c.kind === "x" && giftSolo(c.k))) return null; o.g = { kind: c.kind, k: c.k, n: c.n, ...(c.it ? { it: c.it } : {}) }; }
  o.g.from = clean(g.from, 16) || "主委"; o.on = e.on ? 1 : 0; o.txt = plain(e.txt, 40); return o; };
const evtClean = e => { const now = Date.now(); e = e || {}; return { now, fish: +e.fish > now ? +e.fish : 0, bug: e.bug && +e.bug.until > now ? { until: +e.bug.until, ids: (e.bug.ids || []).slice(0, 60) } : { until: 0, ids: [] }, dig: +e.dig > now ? +e.dig : 0, free: +e.free > now ? +e.free : 0, mf: e.mf ? 1 : 0, drops: (e.drops || []).filter(d => +d.until > now).slice(-40) }; };
/* fireworks: how long each show is (s). 0 classic, 1 春櫻, 2 龍騰, 3 眾神; 跨年夜 (12/28 14:08 主委「每個地區的時間不同 晚上21 22 23 00:00 各一場」): 4 全廟 (three minutes), 5 小鎮, 6 海邊, 7 森林・望月丘陵 */
const FW_LENS = [218, 97, 126, 186, 179, 91, 93, 93], NY_SH = 4;
const NY27 = Date.UTC(2026, 11, 31, 16, 0, 0); /* 2027/1/1 00:00 in Taiwan */
const NY_PRE = [600000, 120000], preAt = e => { for (let i = e.pre | 0; i < NY_PRE.length; i++) { const t = e.at + 10000 - NY_PRE[i]; if (t > Date.now() - 60000) return t; } return Infinity; }; /* (players are told 10 and 2 minutes before a New Year show, so they can walk there) */
const isNY = e => e && e.k === "fw" && e.sh >= NY_SH && !e.cu;
export class Hall extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.env = env; }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/fireworks") { // from the lobby: everyone here starts the same seeded 3-minute show
      let b = {}; try { b = await req.json(); } catch {}
      const fw = { seed: (b.seed | 0) >>> 0, at: Number(b.at) || Date.now(), sh: b.sh | 0, txt: String(b.txt || "").slice(0, 24), len: Number(b.len) || 218, cu: String(b.cu || "").replace(/[^a-z0-9]/g, "").slice(0, 12), ...(b.nx ? { nx: b.nx } : {}) }; await this.ctx.storage.put("fw", fw);
      const out = JSON.stringify({ t: "fw", seed: fw.seed, el: Date.now() - fw.at, sh: fw.sh, txt: fw.txt, cu: fw.cu, nx: fw.nx }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/lanterns") { let b = {}; try { b = await req.json(); } catch {} const out = JSON.stringify({ t: "sl50", seed: (b.seed | 0) >>> 0 }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok"); }
    if (url.pathname === "/announce") { // from the lobby: push the chair's announcement to everyone in this hall
      let b = {}; try { b = await req.json(); } catch {}
      const ann = { t: "ann", text: String(b.text || "").slice(0, 80), at: Number(b.at) || Date.now() }; if (Number.isInteger(b.h) && b.h >= 0 && b.h < HALLS) ann.h = b.h; await this.ctx.storage.put("ann", ann);
      const out = JSON.stringify(ann); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/giftping") { // from the lobby: a gift is waiting for this player; their page fetches it
      let b = {}; try { b = await req.json(); } catch {} const to = String(b.to || "").replace(/[^a-z0-9]/g, "").slice(0, 16);
      if (b.all) { const m = JSON.stringify(b.gift ? { t: "giftnow", g: b.gift } : { t: "gift" }); for (const w of this.ctx.getWebSockets()) { try { w.send(m); } catch {} } return new Response("ok"); } /* a gift for everyone (giftnow: only whoever is connected right now) */
      if (to) for (const w of this.ctx.getWebSockets(to)) { try { w.send(JSON.stringify({ t: "gift" })); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/mapedit") { const out = JSON.stringify({ t: "mapedit", at: Date.now() }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok"); } // 地圖編輯 saved: pages fetch it again
    if (url.pathname === "/layout") { // from the lobby: the chair saved a new building layout; pages fetch it again
      const out = JSON.stringify({ t: "layout", at: Date.now() }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/xgift" || url.pathname === "/xgx") { // from the lobby (12/1): the chair's sleigh dropped a present here / someone picked one up — tell every screen in this hall
      let b = {}; try { b = await req.json(); } catch {}
      const out = url.pathname === "/xgift" ? JSON.stringify({ t: "xg", id: String(b.id || "").slice(0, 16), x: Number(b.x) || 0, y: Number(b.y) || 0, z: Number(b.z) || 0, at: Number(b.at) || Date.now() }) : JSON.stringify({ t: "xgx", id: String(b.id || "").slice(0, 16) });
      for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/hongbao") { // from the lobby: 財神爺 throws a handful of red envelopes; every screen drops the same ones
      let b = {}; try { b = await req.json(); } catch {}
      const out = JSON.stringify({ t: "hb", id: String(b.id || "").slice(0, 16), seed: (b.seed | 0) >>> 0, n: b.n | 0, x: Number(b.x) || 0, z: Number(b.z) || 0, at: Number(b.at) || Date.now() });
      for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/hb") { const out = await req.text(); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok"); } /* (from the lobby: a message for everyone in this hall — the chair's chat room) */
    if (url.pathname === "/h1") { let b = {}; try { b = await req.json(); } catch {} const to = String(b.to || "").replace(/[^a-z0-9]/g, "").slice(0, 16); let n = 0; if (to) { const out = JSON.stringify(b.m || {}); for (const w of this.ctx.getWebSockets(to)) { const at = w.deserializeAttachment() || {}; if (at.gone) continue; try { w.send(out); n++; } catch {} } } return new Response(String(n)); } /* (from the lobby: a message for one player — the chair pulling someone along) */
    /* ---- 12/14 跑步大賽 (主委「能不能做一個活動 我點開後玩家可以自己選擇要不要參加 進入後 倒數三分鐘 時間到了就開始比賽跑步…」) ----
       The lobby opens a race: every hall shows the invitation (/raceb, kept for whoever arrives later). Runners connect to the hall named
       "race" (/rws). It keeps who runs, relays progress, decides who touched a flying item first and the finishing order. No timers: the
       start time decides everything. */
    if (url.pathname === "/raceb") { let b = {}; try { b = await req.json(); } catch {} const rc = { t: "race", id: String(b.id || "").slice(0, 12), game: GAMES.includes(b.game) ? b.game : "race", topic: String(b.topic || "").slice(0, 20), start: Number(b.start) || 0, seed: (b.seed | 0) >>> 0, cl: Array.isArray(b.cl) ? b.cl.slice(0, 20).map(v => v | 0) : [], ce: Array.isArray(b.ce) ? b.ce.slice(0, 4).map(v => typeof v === "string" ? v.slice(0, 24) : 0) : [], off: b.off ? 1 : 0, np: b.np ? 1 : 0, cb: Array.isArray(b.cb) ? b.cb.slice(0, 20) : undefined /* (was 12: in a longer combo no page took the new times when a stage was moved up) */, until: Number(b.until) || undefined };
      await this.ctx.storage.put("race", rc); const out = JSON.stringify(Object.assign({}, rc, { now: Date.now() })); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok"); }
    if (url.pathname === "/rset") { let b = {}; try { b = await req.json(); } catch {} if (!b.off) { const old = await this.ctx.storage.list({ prefix: "DW:" }); if (old.size) await this.ctx.storage.delete([...old.keys()]); }
      this.R = { id: String(b.id || "").slice(0, 12), start: Number(b.start) || 0, seed: (b.seed | 0) >>> 0, off: b.off ? 1 : 0, game: GAMES.includes(b.game) ? b.game : "race", topic: String(b.topic || "").slice(0, 20), rs: {}, g: {}, fin: 0, dw: {}, vt: {}, pk: {}, res: {}, alive: null, sec: Array.from({ length: 5 }, () => 1 + Math.floor(Math.random() * 100)), hits: {} }; /* (sec: 猜數字 answers — never sent until a round is over) */
      if (Array.isArray(b.cb) && b.cb.length >= 2 && !b.off) { this.R.cb = b.cb.slice(0, 20).map(q => ({ g: GAMES.includes(q.g) ? q.g : "race", s: Number(q.s) || 0, seed: (q.seed | 0) >>> 0 })); this.R.cbid = this.R.id; this.R.ci = 0; this.R.id = this.R.cbid + "-0"; this.R.game = this.R.cb[0].g; this.R.start = this.R.cb[0].s; this.R.seed = this.R.cb[0].seed; }
      this.R.np = b.np ? 1 : 0; await this.ctx.storage.put("R", this.R);
      const out = JSON.stringify({ t: "rs", R: this.rPub() }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok"); }
    if (url.pathname === "/rws") { const id = (url.searchParams.get("id") || "").replace(/[^a-z0-9]/g, "").slice(0, 16); if (!id) return new Response("no id", { status: 400 });
      for (const old of this.ctx.getWebSockets(id)) { try { old.serializeAttachment({ race: 1, id, gone: 1 }); old.close(4001, "replaced"); } catch {} }
      const pair = new WebSocketPair(); const [client, server] = Object.values(pair); this.ctx.acceptWebSocket(server, [id]); server.serializeAttachment({ race: 1, id });
      await this.rLoad(); server.send(JSON.stringify({ t: "rs", R: this.rPub() })); return new Response(null, { status: 101, webSocket: client }); }
    if (url.pathname === "/danids") { const S = new Set(); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment() || {}; if (a.gone || a.race) continue; if (/^[a-f0-9]{24,40}$/.test(a.silkUid || "")) S.add("u:" + a.silkUid); else if (/^[a-z0-9]{6,16}$/.test(a.id || "")) S.add(a.id); } return new Response(JSON.stringify([...S])); } /* (丹藥 for whoever is connected right now: the server itself says who that is) */
    if (url.pathname === "/evtb") { // from the lobby: the chair started or ended an event (釣魚熱門、昆蟲、挖寶、放昆蟲／地洞)
      let b = {}; try { b = await req.json(); } catch {}
      const out = JSON.stringify({ t: "evt", e: b }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/wx") { // from the lobby: the chair set the weather
      let b = {}; try { b = await req.json(); } catch {}
      const out = JSON.stringify({ t: "wx", w: b.w || "", until: Number(b.until) || 0 }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/market") { // from the lobby: the chair opened or closed night-market stalls
      let b = {}; try { b = await req.json(); } catch {}
      const out = JSON.stringify({ t: "market", open: b.open || {} }); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/puppet") { // from the lobby: the chair put the 布袋戲 stage out, changed its banner, or packed it away
      let b = {}; try { b = await req.json(); } catch {}
      const st = { t: "puppet", on: !!b.on, at: Number(b.at) || Date.now(), text: String(b.text || "").slice(0, 24), name: String(b.name || "").slice(0, 8) }; await this.ctx.storage.put("puppet", st);
      const out = JSON.stringify(st); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    if (url.pathname === "/stage") { // from the lobby: the chair put the opera stage out or packed it away
      let b = {}; try { b = await req.json(); } catch {}
      const st = { t: "stage", on: !!b.on, at: Number(b.at) || Date.now(), name: String(b.name || "").slice(0, 40), cats: b.cats !== false }; await this.ctx.storage.put("stage", st);
      const out = JSON.stringify(st); for (const w of this.ctx.getWebSockets()) { try { w.send(out); } catch {} } return new Response("ok");
    }
    const h = Math.max(0, Math.min(HALLS - 1, parseInt(url.searchParams.get("hall") || "0", 10) || 0));
    const id = (url.searchParams.get("id") || "").replace(/[^a-z0-9]/g, "").slice(0, 16) || crypto.randomUUID().slice(0, 12);
    // the same player reconnecting (bad signal, phone woke up) replaces their old connection, so nobody is counted twice
    for (const old of this.ctx.getWebSockets(id)) { const a = old.deserializeAttachment() || {}; a.gone = 1; a.u = 0; try { old.serializeAttachment(a); } catch {} try { old.close(4001, "replaced"); } catch {} }
    const active = this.liveCount();
    const pair = new WebSocketPair(); const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server, [id]);
    server.serializeAttachment({ id, h, p: null, u: 1, at: Date.now() });
    if (active >= CAP) { server.send(JSON.stringify({ t: "full" })); server.close(4000, "full"); return new Response(null, { status: 101, webSocket: client }); }
    // send everyone already here to the newcomer
    const peers = [];
    for (const w of this.ctx.getWebSockets()) { if (w === server) continue; const a = w.deserializeAttachment() || {}; if (a.p && !a.gone) peers.push({ id: a.id, p: a.p }); }
    server.send(JSON.stringify({ t: "hello", peers }));
    // (11/25 主委「聊天功能有辦法上線還能看到沒上線時的留言嗎 往前一小時的留言」): the last hour of chat in this hall goes to the newcomer
    { const cl = await this.chatLog(); if (cl.length) server.send(JSON.stringify({ t: "chatlog", list: cl })); }
    const ann = await this.ctx.storage.get("ann"); if (ann && Date.now() - ann.at < 5 * 60 * 1000) server.send(JSON.stringify(ann));
    const stage = await this.ctx.storage.get("stage"); if (stage && stage.on) server.send(JSON.stringify(stage));
    const puppet = await this.ctx.storage.get("puppet"); if (puppet && puppet.on) server.send(JSON.stringify(puppet));
    const rc = await this.ctx.storage.get("race"); if (rc && !rc.off && Date.now() < (rc.until || rc.start + 320000)) server.send(JSON.stringify(Object.assign({}, rc, { now: Date.now() }))); /* (until: a 組合賽 runs much longer than 320 s — whoever reloaded after that never heard of it again, yet stayed on the list) */
    const fw = await this.ctx.storage.get("fw"); if (fw && Date.now() - fw.at < (fw.len || 218) * 1000) server.send(JSON.stringify({ t: "fw", seed: fw.seed, el: Date.now() - fw.at, sh: fw.sh | 0, txt: fw.txt || "", cu: fw.cu || "", nx: fw.nx }));
    this.report(h);
    return new Response(null, { status: 101, webSocket: client });
  }
  async rLoad() { if (!this.R) this.R = (await this.ctx.storage.get("R")) || { id: "", start: 0, rs: {}, g: {}, fin: 0 }; await this.rStage(); return this.R; }
  /* 組合賽: the hall moves on to the next stage 25 s before it starts (the page goes in 20 s before); the same players stay signed up */
  async rStage() { const R = this.R; if (!R || !Array.isArray(R.cb) || R.off) return; const now = Date.now(); let i = R.ci | 0; while (i + 1 < R.cb.length && now >= R.cb[i + 1].s - CB_PRE) i++; if (i === (R.ci | 0)) return;
    const st = R.cb[i]; R.ci = i; R.id = R.cbid + "-" + i; R.start = st.s; R.game = st.g; R.seed = st.seed; R.topic = ""; Object.assign(R, { go: null, nin: 0, ch: null, chA: null, chT: null, tg: null, bf: null, gl: null, dn: {}, dn0: 0, g: {}, fin: 0, dw: {}, vt: {}, pk: {}, res: {}, alive: null, rm: null, sec: Array.from({ length: 5 }, () => 1 + Math.floor(Math.random() * 100)), hits: {} });
    for (const c of Object.keys(R.bo || {})) { const B = R.bo[c]; if (Number(c) < i - 1 && B.L && B.L.length > 1) { B.L = B.L.sort((x, y) => y.n - x.n).slice(0, 1); } if (Number(c) < i - 1) delete B.by; }
    for (const k of Object.keys(R.rs)) { const o = R.rs[k]; if (o.q) { delete R.rs[k]; continue; } /* (left the whole combo) */ R.rs[k] = { n: o.n, l: o.l, eq: o.eq, v: o.v, d: 0, s: 0, fin: 0, ms: 0 }; }
    try { const old = await this.ctx.storage.list({ prefix: "DW:" }); if (old.size) await this.ctx.storage.delete([...old.keys()]); } catch {}
    await this.ctx.storage.put("R", R); this.rAll({ t: "rs", R: this.rPub() }); }
  rOn() { const on = []; for (const w of this.ctx.getWebSockets()) { const at = w.deserializeAttachment() || {}; if (at.race && !at.gone && at.id && !on.includes(at.id)) on.push(at.id); } return on; }
  rPub() { const R = this.R || {}; return { now: Date.now(), go: R.go || undefined, ch: R.ch || undefined, tg: R.tg || undefined, bf: R.bf || undefined, tp: R.tp || undefined, ts: R.tp ? Object.keys(R.bo || {}) : undefined, on: this.rOn(), id: R.id, start: R.start, seed: R.seed, off: R.off, np: R.np | 0, ci: R.ci | 0, cbid: R.cbid || undefined, cbs: Array.isArray(R.cb) ? R.cb.map(q => q.s) : undefined, game: R.game || "race", topic: R.topic || "", rs: R.rs || {}, g: R.g || {}, dw: R.dw || {}, tl: this.rTally() }; }
  rTally() { const t = {}; for (const v of Object.values((this.R || {}).vt || {})) t[v] = (t[v] | 0) + 1; return t; }
  rAll(o, but) { const out = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { if (w === but) continue; try { w.send(out); } catch {} } }
  /* someone in the room was heard from: they are here (again) */
  rSeen(R, me, id, now) { me.la = now; if (!me.v && !me.in && R.go && now >= R.start) { me.in = R.nin = (R.nin | 0) + 1; this.rAll({ t: "rin", id, in: me.in, late: 1 }); } if (me.of != null && !me.lv) { delete me.of; this.rAll({ t: "ron", id }); } }
  /* on every message: settle the roster just before the start; once a second, look for pages that have gone quiet, and see if the next stage can come */
  async rTick(R, now) { if (now < R.start - RC_ROSTER) return;
    if (!R.go) { const on = this.rOn(); for (const id of Object.keys(R.rs)) { const r = R.rs[id]; if (!r.in && !r.v && on.includes(id)) r.in = R.nin = (R.nin | 0) + 1; if (r.in && r.la == null) r.la = now; } /* (a page from before this update does not say it has come in) */
      R.go = Object.keys(R.rs).filter(id => R.rs[id].in && !R.rs[id].lv).sort((x, y) => R.rs[x].in - R.rs[y].in); await this.ctx.storage.put("R", R); this.rAll({ t: "rgo", id: R.id, ids: R.go }); }
    if (now < R.start) return; await this.rRef(R, now); if (now - (this.rTk || 0) < 1000) return; if (!this.rTk || now - this.rTk > 20000) for (const id of Object.keys(R.rs)) if (R.rs[id].in) R.rs[id].la = now; /* (just woken up: nobody has had a chance to speak) */ this.rTk = now;
    for (const id of Object.keys(R.rs)) { const r = R.rs[id]; if (r.in && r.v && r.of == null && now - Math.max(r.la || 0, R.start) > RC_AWAY) { r.of = Math.max(0, (r.la || 0) - R.start); this.rAll({ t: "roff", id, of: r.of }); } }
    await this.rNext(R, now); }
  /* the referee: results that every page used to work out by itself from what had reached it (so two phones could disagree) are decided here, once */
  async rRef(R, now) { const el = now - R.start; let ch = 0;
    if (R.game === "chairs") { const PL = R.chP || (this.chP && this.chS === R.seed ? this.chP : (this.chS = R.seed, this.chP = chairsPlan(R.seed))); R.ch = R.ch || {}; for (let j = 0; j < PL.length && el / 1000 >= PL[j].res - .1; j++) if (!R.ch[j]) { const r = chairsEnd(R, j, now); if (!r) break; R.ch[j] = r; ch = 1; this.rAll({ t: "rchr", k: j, r }); } }
    else if (R.game === "tug") { R.tg = R.tg || {}; for (let k = 0; k < TUG_N && el >= k * TUG_R; k++) if (!R.tg[k]) { const p = tugPos(R, k, now), e = el - k * TUG_R; let w = 0; if (Math.abs(p) >= TUG_WIN && k === Math.floor(el / TUG_R) && e > 600) w = p > 0 ? 2 : 1; else if (e >= TUG_P + 350) w = Math.abs(p) < .02 ? 3 : p > 0 ? 2 : 1; if (w) { R.tg[k] = w; ch = 1; this.rAll({ t: "rtg", k, w }); } } }
    else if (R.game === "boat") { const nB = boatN(R), X = boatAvg(R, nB, now); R.bf = R.bf || []; X.map((v, b) => [v, b]).sort((a, b) => b[0] - a[0]).forEach(([v, b]) => { if (v >= 100 && !R.bf.includes(b)) { R.bf.push(b); ch = 1; } }); if (ch) this.rAll({ t: "rbf", f: R.bf }); }
    if (ch) await this.ctx.storage.put("R", R); }
  /* 組合賽 totals: every page sends the order it shows; the order most pages show counts, so the podium is the same for everybody (also for a page that missed a stage) */
  async rTot(R, id, ci, o) { const L = (Array.isArray(o) ? o : []).slice(0, 100).map(x => String(x).slice(0, 16)).filter((x, i, A) => R.rs[x] && A.indexOf(x) === i); if (!L.length || !R.rs[id]) return; R.bo = R.bo || {}; const B = R.bo[ci] = R.bo[ci] || {}; if (B.by && B.by[id]) return; (B.by = B.by || {})[id] = 1;
    B.L = B.L || []; const k = L.join(), q = B.L.find(q => q.o.join() === k); if (q) q.n++; else if (B.L.length < 8) B.L.push({ n: 1, o: L }); const was = JSON.stringify(R.tp || {}); R.tp = cbTotals(R); await this.ctx.storage.put("R", R); if (JSON.stringify(R.tp) !== was) this.rAll({ t: "rtb", cbid: R.cbid, p: R.tp, st: Object.keys(R.bo) }); }
  /* 組合賽: may the next stage come sooner? When everyone who is here has their results, 25 s from then; when at least half have had them for 9 s, 18 s from now */
  async rNext(R, now) { if (!Array.isArray(R.cb) || (R.ci | 0) >= R.cb.length - 1 || !R.dn0 || now - R.start < (GO_MIN[R.game] || 12000)) return;
    const on = this.rOn(), req = Object.keys(R.rs).filter(id => { const r = R.rs[id]; return on.includes(id) && !r.lv && r.of == null && (r.in || !r.v); }), nd = req.filter(id => (R.dn || {})[id]).length; if (!nd) return;
    const all = nd === req.length, nx = R.cb[(R.ci | 0) + 1], want = now + (all ? CB_NEXT : CB_PRE + 3000);
    if ((all || (nd * 2 >= req.length && now - R.dn0 >= 9000)) && want < nx.s - 500) { const d = nx.s - want; for (let j = (R.ci | 0) + 1; j < R.cb.length; j++) R.cb[j].s -= d; await this.ctx.storage.put("R", R); this.rAll({ t: "rcb", cbid: R.cbid, cbs: R.cb.map(q => q.s) }); } }
  async raceMsg(ws, a, m) { if (m.t === "rt") { /* what time is it here (the pages' own clocks can be a minute off) */ try { ws.send(JSON.stringify({ t: "rt", c: Number(m.c) || 0, s: Date.now() })); } catch {} return; }
    const R = await this.rLoad(), now = Date.now(), me = R.rs[a.id], game = R.game || "race", RACE_LEN = game === "frog" ? FROG_ROWS : 180; /* (race: 180 steps; 青蛙過街: rows to the far side — both must match the page) */
    if (!R.id || R.off) return;
    if (me && m.t !== "rout") this.rSeen(R, me, a.id, now); await this.rTick(R, now);
    if (m.t === "rsy") { if (now - (a.sy || 0) < 400) return; a.sy = now; ws.serializeAttachment(a); ws.send(JSON.stringify({ t: "rs", R: this.rPub() })); return; }
    if (m.t === "rj") { if (R.rs[a.id]) { if (m.v) R.rs[a.id].v = 1; ws.send(JSON.stringify({ t: "rs", R: this.rPub() })); this.rAll({ t: "ron", id: a.id }, ws); return; } /* (12/15 主委「斷線連回來也可以繼續遊戲」: someone already signed up comes back in, mid-game too) */
      if (now >= (Array.isArray(R.cb) ? R.cb[0].s : R.start) - 3000 || Object.keys(R.rs).length >= 40) { ws.send(JSON.stringify({ t: "rno" })); return; }
      const r = { n: String(m.n || "香客").replace(/[<>]/g, "").slice(0, 10), l: Array.isArray(m.l) ? m.l.slice(0, 20).map(v => v | 0) : [], eq: Array.isArray(m.eq) ? m.eq.slice(0, 4).map(v => typeof v === "string" ? v.slice(0, 24) : 0) : [], d: 0, s: 0, fin: 0, ms: 0, v: m.v ? 1 : 0, la: now };
      R.rs[a.id] = r; await this.ctx.storage.put("R", R); this.rAll({ t: "rj", id: a.id, r }); return; }
    /* (12/19 23:19 主委「小遊戲賽增加觀賽功能 還有觀賽畫畫為什麼看不到參賽者的圖」: someone only watching is not in R.rs, and everything below
       stopped at "if (!me) return" — so a watcher asking for the drawings (rgal) got nothing. These two answer anyone in the room.) */
    if (m.t === "rgal" && !me) { if (game !== "draw") return; for (const id of Object.keys(R.dw || {})) { const img = await this.ctx.storage.get("DW:" + id); if (img) { try { ws.send(JSON.stringify({ t: "rimg", id, n: (R.rs[id] || {}).n || "香客", img })); } catch {} } } try { ws.send(JSON.stringify({ t: "rvt", tl: this.rTally() })); } catch {} return; }
    if (m.t === "rdpq") { if (game !== "draw") return; const D = this.DP && this.DP.id === R.id ? this.DP.m : {}; for (const id of Object.keys(D)) { try { ws.send(JSON.stringify({ t: "rdpi", id, img: D[id].img })); } catch {} } return; }
    if (!me) return;
    /* their page has this stage open: said on opening it and every few seconds while it is on the screen */
    if (m.t === "rin" || m.t === "rhb") { if (m.id !== R.id) return; me.v = 1; if (me.lv && m.t === "rin") { delete me.lv; delete me.of; this.rAll({ t: "ron", id: a.id }); }
      if (!me.in && !me.lv) { me.in = R.nin = (R.nin | 0) + 1; const late = R.go && now >= R.start ? 1 : 0; this.rAll({ t: "rin", id: a.id, in: me.in, late }); if (R.go && !late) { R.go.push(a.id); this.rAll({ t: "rgo", id: R.id, ids: R.go }); } if (late) me.late = 1; await this.ctx.storage.put("R", R); }
      if (m.t === "rin" && game === "guess" && R.gl && now >= R.start) ws.send(JSON.stringify({ t: "rgl", g: R.gl, h: R.hits || {} }));
      if (m.t === "rin" && game === "rps" && R.res) for (const k of Object.keys(R.res).map(Number).sort((x, y) => x - y)) ws.send(JSON.stringify({ t: "rres", k, r: R.res[k] })); /* (back after a reload: the rounds so far) */
      return; }
    if (m.t === "rout") { /* pressed 離開: not in this stage any more (q: nor in the rest of the combo) */ if (m.id && m.id !== R.id) return; me.of = Math.max(0, now - R.start); me.lv = 1; if (now < R.start) { delete me.in; if (R.go) { R.go = R.go.filter(x => x !== a.id); this.rAll({ t: "rgo", id: R.id, ids: R.go }); } } if (m.q) me.q = 1; this.rAll({ t: "roff", id: a.id, of: me.of, lv: 1 }); await this.ctx.storage.put("R", R); return; }
    if (m.t === "rch") { /* 搶椅子: a round is over on someone's page — who is out? */ const k = m.k | 0; if (game !== "chairs" || k < 0 || k >= 24) return; R.ch = R.ch || {}; if (R.ch[k]) { ws.send(JSON.stringify({ t: "rchr", k, r: R.ch[k] })); return; }
return; }
    /* 畫圖比賽: while drawing, each painter sends a small picture of their board every few seconds; everyone watching (and the others) see it on the easels. Kept in memory only. */
    if (m.t === "rdp") { if (game !== "draw" || now < R.start || now > R.start + DRAW_T + 2000) return; const img = String(m.img || ""); if (!/^data:image\/(webp|jpeg);base64,/.test(img) || img.length > 24000) return;
      if (!this.DP || this.DP.id !== R.id) this.DP = { id: R.id, m: {} }; const o = this.DP.m[a.id]; if (o && now - o.at < 3500) return; this.DP.m[a.id] = { at: now, img }; this.rAll({ t: "rdpi", id: a.id, img }, ws); return; }
    /* 釣魚大賽: what someone just pulled up, so the others (and anyone watching) see it */
    if (m.t === "rct") { if (game !== "fishboat" || now < R.start) return; if (me.ctAt && now - me.ctAt < 700) return; me.ctAt = now;
      const f = (Array.isArray(m.f) ? m.f : []).slice(0, 6).map(v => String(v || "").replace(/[<>]/g, "").slice(0, 12)).filter(Boolean); const p = Math.max(-50, Math.min(500, m.p | 0)), tr = Math.max(0, Math.min(9, m.tr | 0)), ch = m.ch ? 1 : 0;
      if (!f.length && !tr && !ch) return; this.rAll({ t: "rct", id: a.id, f, p, tr, ch }, ws); return; }
    if (m.t === "rdn") { /* (12/16 21:53 主委「那個小遊戲 為什麼有時候兩局之間離超久」→「改」): 組合賽 — each stage was timed by its game's longest possible
         length, so a quick stage left everyone waiting minutes. Every page says "rdn" when it shows this stage's results; once every signed-up
         player who is still connected has, the next stage (and every one after it) moves up to start CB_NEXT from now. Never later than planned. */
      /* (12/26 14:19 主委「畫畫遊戲畫到一半突然結束換下個遊戲」: one page was enough, 10 s later, to bring the next stage for everyone. A phone
         that came back from another app showed the results of the game before — which by then counted for the drawing contest just begun. The page
         no longer does that, and here: never before the game can be over, and never for less than half of those who are here: see rNext) */
      if (!Array.isArray(R.cb) || (m.ci | 0) !== (R.ci | 0) || now < R.start) return; if (Array.isArray(m.o) && now - R.start >= (GO_MIN[game] || 12000) - 2000) await this.rTot(R, a.id, R.ci | 0, m.o);
      if ((R.ci | 0) >= R.cb.length - 1) return;
      R.dn = R.dn || {}; if (!R.dn[a.id] && now - R.start >= (GO_MIN[game] || 12000) - 2000) { R.dn[a.id] = 1; if (!R.dn0) R.dn0 = now; } await this.rNext(R, now);
      await this.ctx.storage.put("R", R); return; }
    if (m.t === "rq") { if (now < R.start) { delete R.rs[a.id]; await this.ctx.storage.put("R", R); this.rAll({ t: "rq", id: a.id }); } return; }
    if (now < R.start) return;
    if (m.t === "rp") { this.rProg(ws, a, m, R, now, me, game, RACE_LEN); if (game === "tug" || game === "boat") await this.rRef(R, now); const f = RC_OUT[game]; if (f && me.oa == null && f(me)) { me.oa = now - R.start; this.rAll({ t: "roa", id: a.id, oa: me.oa }); await this.ctx.storage.put("R", R); } return; } /* (when someone went out: one time for everybody, so every page ranks them the same) */
    return this.raceMsg2(ws, a, m, R, now, me, game, RACE_LEN); }
  rProg(ws, a, m, R, now, me, game, RACE_LEN) { { const el = (now - R.start) / 1000; let d;
      if (game === "ropewalk") { /* 頂香爐走鋼索: d = decimetres along the rope (drops back to a checkpoint after a fall), x = lean*100+100 (finish time in tenths once across), s = 0 walking / 1 falling / 2 across (stays) */
        if ((me.s | 0) === 2) return; d = Math.max(0, Math.min(Number(m.d) || 0, el * 20 + 20, 600)); const s = Math.max(0, Math.min(2, m.s | 0)); me.x = s === 2 ? Math.max(Math.round(el * 10) - 30, Math.min(Math.round(el * 10) + 30, m.x | 0)) : Math.max(0, Math.min(200, m.x | 0)); me.d = d; me.s = s; this.rAll({ t: "rp", id: a.id, d, s, ai: 0, x: me.x }, ws); return; }
      if (game === "bump") { /* 舞台大亂鬥: d = tenths of a second, x = position ((x+12)*10)*1000 + (z+12)*10, s = falls (0-3, only more; 3 = out) + 4 charging + 8 dazed + 16 skidding + 32 falling + 64 holding a bat + 128 swinging it */
        if (((me.s | 0) & 3) >= 3) return; d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 10 + 10, 900)); me.x = Math.max(0, Math.min(241240, Number(m.x) || 0)); me.d = d; const f = Math.max((me.s | 0) & 3, Math.min(3, (m.s | 0) & 3)); me.s = f + ((m.s | 0) & 252); this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "fishboat") { /* 釣魚大賽: d = points (rubbish can take some away), x = fish caught, s = 0 ready / 1 sinking / 2 reeling */
        d = Math.max(0, Math.min(Number(m.d) || 0, 30 + el * 12, 2000)); me.x = Math.max(0, Math.min(500, m.x | 0)); me.d = d; me.s = Math.max(0, Math.min(2, m.s | 0)); this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "chairs") { /* 大風吹搶椅子: d = round*10000 + ms after the music stopped (on their own screen), x = round */
        d = Math.max(0, Math.min(Number(m.d) || 0, 299999)); me.x = Math.max(0, Math.min(30, m.x | 0)); { const k = Math.floor(d / 10000); if (k === me.x && !(R.ch && R.ch[k]) && (!R.chA || R.chA.includes(a.id))) { R.chT = R.chT || {}; const T = R.chT[k] = R.chT[k] || {}; if (T[a.id] == null) T[a.id] = Math.max(80, d % 10000); } } me.d = d; me.s = 0; this.rAll({ t: "rp", id: a.id, d, s: 0, ai: 0, x: me.x }, ws); return; }
      if (game === "stack") { /* 供品餅乾疊疊樂: d = height in cm (it can drop when a stack topples), x = boxes, s = topples */
        d = Math.max(0, Math.min(Number(m.d) || 0, 90 + el * 120, 6000)); me.x = Math.max(0, Math.min(300, m.x | 0)); me.d = d; me.s = Math.max(0, Math.min(99, m.s | 0)); this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "poop") { /* 主委丟大便: d = tenths of a second + golden ones*1000, x = position ((x+12)*10)*1000 + (z+12)*10, s = hits (3 = out; only more) */
        if ((me.s | 0) >= 3) return; d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 10 + 10 + 20000)); me.x = Math.max(0, Math.min(241240, Number(m.x) || 0)); me.d = d; me.s = Math.max(me.s | 0, Math.min(3, m.s | 0)); this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "fartfly") { /* 屁屁飛行: d = metres*10 flown, x = coins*1000 + height*90, s = 0 flying / 1 pushed off / 2 at the gate (those stay) */
        if ((me.s | 0) >= 1) return; d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 55 + 30, 3800)); me.x = Math.max(0, Math.min(400000, Number(m.x) || 0)); me.d = d; me.s = Math.max(0, Math.min(2, m.s | 0)); this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "dance") { /* 記憶跳舞王: d = rounds right*1000 + quickness, x = misses (3 = off the stage), s = round*4 + 1 right / 2 wrong */
        d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, 7999)); me.x = Math.max(me.x | 0, Math.min(3, m.x | 0)); me.d = d; me.s = Math.max(0, Math.min(40, m.s | 0)); this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "rope") { /* 全員跳繩: d = tenths of a second played, x = lives left (only ever fewer), s = 0 jumping or 1–4 how they flopped down */
        if (me.s >= 1 && me.s <= 4) return; d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 10 + 10, 950)); me.x = Math.max(0, Math.min(me.x == null ? 3 : me.x, m.x | 0)); me.d = d; me.s = me.x <= 0 ? Math.max(1, Math.min(4, m.s | 0)) : 0; this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "redlight") { /* 一二三木頭人: d = metres*10 walked (at most 2.2 m/s, 47 m), s = 0 alive or 1–6 how they were shot; the shot stay shot */
        if (me.s >= 1 && me.s <= 6) return; d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 24 + 20, 470)); me.x = Math.max(-12, Math.min(12, Number(m.x) || 0)); me.d = d; me.s = Math.max(0, Math.min(6, m.s | 0)); this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: 0, x: me.x }, ws); return; }
      if (game === "math") { if (now > R.start + MATH_T + 3000) return; d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 1.6 + 3, 500)); }
      else if (game === "frog") { d = Math.max(0, Math.min(RACE_LEN, el * 5 + 2, Number(m.d) || 0)); me.x = Math.max(-12, Math.min(12, Number(m.x) || 0)); }
      else if (game === "draw" || game === "guess" || game === "rps") return;
      else if (game === "boat") { d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 34 + 20)); me.x = Math.max(0, Math.min(2, m.x | 0)); } /* (划龍舟: d = strokes*10, at most 2 per 0.6 s beat; x = how good the last stroke was) */
      else if (game === "tug") { d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, el * 14 + 10)); me.x = Math.max(0, Math.min(400, m.x | 0)); } /* (拔河: d = all taps, x = taps this pull, s = which pull) */
      else if (game === "mole") { d = Math.min(Math.max(0, Number(m.d) || 0), el * 6 + 6, 400); me.x = Math.max(0, Math.min(9, Number(m.x) || 0)); } /* (打地鼠: score may drop — bombs and the 主委 mole cost points; x = the hole just hit, so others see the swing) */
      else if (game === "jiao") { d = Math.max(me.d || 0, Math.min(Number(m.d) || 0, (el / 1.1 + 2) * 1001)); me.x = Math.max(0, Math.min(9999, Number(m.x) || 0)); } /* (擲筊: best run *1000 + 聖筊 count; x = current run *100 + throw count, for the others to see each throw) */
      else if (game === "quiz") { d = Math.max(0, Math.min(Number(m.d) || 0, (el / 13 + 1) * 150, 4000)); /* (12/15 主委「作答一直到時間到前都還可以換」: a changed answer can take points back) */ me.x = Math.max(0, Math.min(1000, Number(m.x) || 0)); } /* (遊戲知識王: score; x = the tie-break score) */
      else d = Math.max(me.d, Math.min(RACE_LEN, el * 9 + 8, Number(m.d) || 0));
      if (d !== me.d || (game === "tug" && (m.x | 0) !== (me.lx | 0))) { me.lt = now; me.lx = me.x | 0; } if (d > (me.d || 0)) { me.atm = now - R.start; if (game === "math" || game === "mole" || game === "jiao") try { ws.send(JSON.stringify({ t: "rpa", at: me.atm })); } catch {} } /* (level scores go by who got there first: the same time on every page, your own too) */ me.d = d; me.s = m.s | 0; me.ai = m.ai ? 1 : 0; this.rAll({ t: "rp", id: a.id, d, s: me.s, ai: me.ai, x: me.x || 0, at: me.atm }, ws); return; } }
  async raceMsg2(ws, a, m, R, now, me, game, RACE_LEN) {
    if (m.t === "rdw") { /* 畫圖比賽: a finished drawing (kept one per key: a value may not pass 128 KB) */
      if (game !== "draw" || now > R.start + DRAW_T + 10000) return; const img = String(m.img || ""); if (!/^data:image\/(webp|jpeg|png);base64,/.test(img) || img.length > 75000) return;
      await this.ctx.storage.put("DW:" + a.id, img); R.dw[a.id] = 1; await this.ctx.storage.put("R", R); this.rAll({ t: "rdw", id: a.id }); return; }
    if (m.t === "rgal") { if (game !== "draw") return; for (const id of Object.keys(R.dw || {})) { const img = await this.ctx.storage.get("DW:" + id); if (img) { try { ws.send(JSON.stringify({ t: "rimg", id, n: (R.rs[id] || {}).n || "香客", img })); } catch {} } } try { ws.send(JSON.stringify({ t: "rvt", tl: this.rTally() })); } catch {} return; }
    if (m.t === "rvt") { if (game !== "draw" || now < R.start + DRAW_T || now > R.start + DRAW_T + VOTE_T + 5000) return; const to = String(m.to || "").slice(0, 16); if (!R.dw[to] || to === a.id) return;
      R.vt[a.id] = to; await this.ctx.storage.put("R", R); this.rAll({ t: "rvt", tl: this.rTally() }); return; }
    if (m.t === "rf") { if (me.fin || (game === "redlight" ? (me.d < 465 || (me.s >= 1 && me.s <= 6)) : (me.d < RACE_LEN - (game === "frog" ? 0 : 1) || (game !== "race" && game !== "frog")))) return; R.fin = (R.fin | 0) + 1; me.fin = R.fin; me.ms = now - R.start; await this.ctx.storage.put("R", R); this.rAll({ t: "rf", id: a.id, rank: me.fin, ms: me.ms }); return; }
    if (m.t === "rpush") { /* (12/14 21:18 主委「如果玩家進度很靠近 還可以衝過去推人 被推的人會跌倒 但有CD時間30秒」) */
      const to = String(m.to || "").slice(0, 16), T = R.rs[to]; if (!T || to === a.id || T.fin || me.fin) return; if (now - (me.pk || 0) < 29000 || Math.abs((me.d || 0) - (T.d || 0)) > 4) return;
      me.pk = now; me.d = Math.min(RACE_LEN - 1, (me.d || 0) + 2); this.rAll({ t: "rpush", id: a.id, to, n: me.n, tn: T.n }); return; }
    if (m.t === "rgs") { if (game !== "guess" || !Array.isArray(R.sec)) return; const el = now - R.start, k = Math.floor(el / GU_R); if (k < 0 || k >= 5 || el - k * GU_R > GU_A || now - (me.gt || 0) < 550) return; me.gt = now;
      if ((me.gk | 0) & (1 << k)) return; const n = Math.max(1, Math.min(100, m.n | 0)), sec = R.sec[k], h = n === sec ? 0 : n > sec ? 1 : -1; this.rAll({ t: "rgb", id: a.id, k, n, h }); { const G = R.gl = R.gl || {}, g = G[k] = G[k] || [1, 100]; if (h > 0) g[1] = Math.min(g[1], n - 1); else if (h < 0) g[0] = Math.max(g[0], n + 1); }
      if (!h) { me.gk = (me.gk | 0) | (1 << k); R.hits = R.hits || {}; const hs = R.hits[k] = R.hits[k] || []; hs.push(a.id); me.d = (me.d | 0) + ([3, 2, 1][hs.length - 1] || 0); await this.ctx.storage.put("R", R); this.rAll({ t: "rhit", id: a.id, k, place: hs.length, d: me.d }); } return; }
    if (m.t === "rrv") { const k = m.k | 0; if (game !== "guess" || !Array.isArray(R.sec) || k < 0 || k >= 5 || now < R.start + k * GU_R + GU_A) return; ws.send(JSON.stringify({ t: "rrv", k, n: R.sec[k] })); return; }
    if (m.t === "rpk" || m.t === "rrs") { if (game !== "rps") return; const el = now - R.start, k = m.t === "rpk" ? Math.floor(el / RPS_R) : (m.k | 0); if (k < 0 || k > 40) return;
      if (m.t === "rpk") { if (el - k * RPS_R > RPS_P) return; const nw = rpsUpTo(R, k); nw.forEach(j => this.rAll({ t: "rres", k: j, r: R.res[j] })); if (R.res[k] || !R.alive.includes(a.id)) { if (nw.length) await this.ctx.storage.put("R", R); return; }
        R.pk = R.pk || {}; const pk = R.pk[k] = R.pk[k] || {}; if (!pk[a.id]) { pk[a.id] = { h: Math.max(0, Math.min(2, m.h | 0)), at: now }; this.rAll({ t: "rpkd", id: a.id, k }); }
        /* (12/15 21:45 主委「如果玩家都準備好 那就不用等讀秒 會直接揭曉」): everyone who throws this time has picked → reveal now */
        { const M = R.rm, need = []; if (!M || !M.m || M.m.p.every(q => q.done)) { const al = (R.alive || Object.keys(R.rs)).slice().sort(), n = al.length, r = n ? ((M && M.mi) | 0) % n : 0, rot = al.slice(r).concat(al.slice(0, r)); for (let i = 0; i + 1 < n; i += 2) need.push(rot[i], rot[i + 1]); } else for (const q of M.m.p) if (!q.done) need.push(q.a, q.b);
          if (need.length && need.every(id => pk[id] || rcAway(R, id, now))) { const nw2 = rpsUpTo(R, k + 1); nw2.forEach(j => this.rAll({ t: "rres", k: j, r: R.res[j] })); } }
        await this.ctx.storage.put("R", R); return; }
      if (el < k * RPS_R + RPS_P) return; const nw = rpsUpTo(R, k + 1); if (nw.length) { await this.ctx.storage.put("R", R); nw.forEach(j => this.rAll({ t: "rres", k: j, r: R.res[j] })); } else if (R.res && R.res[k]) ws.send(JSON.stringify({ t: "rres", k, r: R.res[k] })); return; }
    if (m.t === "rg") { const k = m.k | 0; if (k < 0 || k > 40 || R.g[k]) return; R.g[k] = a.id; this.rAll({ t: "rg", k, id: a.id, n: me.n }); return; } }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > 80000) return;
    { const a0 = ws.deserializeAttachment() || {}; if (a0.race) { let m0; try { m0 = JSON.parse(msg); } catch { return; } if (!a0.gone && m0 && typeof m0.t === "string") await this.raceMsg(ws, a0, m0); return; } } /* (a drawing for the 畫圖比賽 is bigger than any other message) */
    if (msg.length > MAX_MSG) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    if (!m || m.t !== "st" || typeof m.p !== "object" || !m.p) return;
    const a = ws.deserializeAttachment() || {};
    const p = m.p; const u = p.u === 0 ? 0 : 1; const was = a.u;
    const s = JSON.stringify(p);
    if (a.gone) return;
    a.p = s.length < 1900 ? p : null; a.u = u; a.at = Date.now();
    // chat rides in the presence as c = [text, id]; a new id is a new line. The first presence of a connection only sets the id (a reconnect re-sends the old line)
    if (Array.isArray(p.c) && typeof p.c[0] === "string" && typeof p.c[1] === "string" && p.c[1]) { if (a.lc === undefined) a.lc = p.c[1]; else if (p.c[1] !== a.lc) { a.lc = p.c[1]; this.chatAdd({ at: Date.now(), n: String(p.n || "").slice(0, 12), sp: p.q === 1 ? 1 : 0, x: String(p.c[0]).slice(0, 120) }).catch(() => {}); } }
    else if (a.lc === undefined) a.lc = "";
    ws.serializeAttachment(a);
    const out = JSON.stringify({ t: "st", id: a.id, p });
    for (const w of this.ctx.getWebSockets()) { if (w !== ws) { try { w.send(out); } catch {} } }
    if (was !== u || Date.now() - (this.swept || 0) > 30000) this.report(a.h);
  }
  async chatLog() { const hr = Date.now() - 3600 * 1000; const l = (await this.ctx.storage.get("chat")) || []; return l.filter(e => e && e.at > hr); }
  async chatAdd(e) { const l = await this.chatLog(); l.push(e); while (l.length > 150) l.shift(); await this.ctx.storage.put("chat", l); }
  async webSocketClose(ws) { this.leave(ws); }
  async webSocketError(ws) { this.leave(ws); }
  leave(ws) {
    const a = ws.deserializeAttachment() || {};
    if (a.race) { try { ws.close(1000, "bye"); } catch {} if (!a.gone && a.id) { const R = this.R, r = R && R.rs && R.rs[a.id], o = { t: "roff", id: a.id }; if (r && r.of == null) r.of = Math.max(0, Date.now() - R.start); if (r) o.of = r.of; this.rAll(o, ws); } return; } /* (a runner's connection: nothing to tell a hall — but the other runners hear that this one dropped (12/17 18:35 主委「如果有人斷線 有沒有辦法判斷 不然有些組隊賽的很可憐」); a replaced connection is not a drop) */
    if (a.gone) { try { ws.close(1000, "bye"); } catch {} this.report(a.h); return; } // replaced by a newer connection: that player is still here
    const out = JSON.stringify({ t: "leave", id: a.id });
    for (const w of this.ctx.getWebSockets()) { if (w !== ws) { try { w.send(out); } catch {} } }
    try { ws.close(1000, "bye"); } catch {}
    this.report(a.h);
  }
  // a phone that was locked or lost signal can leave its connection hanging open without ever saying goodbye; every
  // player sends a heartbeat at least once a minute, so anyone silent for 3 minutes is gone — they are removed and not counted
  sweep() {
    const now = Date.now(); this.swept = now;
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment() || {}; if (!a.gone && now - (a.at || now) > 180000) this.leave(w); }
  }
  // real people here: one per player, only connections that are open, not hidden, and heard from in the last 3 minutes
  liveCount() {
    const now = Date.now(), ids = new Set();
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment() || {}; if (a.gone || a.u === 0 || w.readyState !== 1 || now - (a.at || now) > 180000) continue; ids.add(a.id); }
    return ids.size;
  }
  // Head-count updates to the lobby are batched: at most one every 5 seconds, and only when the number changed.
  report(h) {
    this.h = h | 0; if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.sweep(); const n = this.liveCount();
      if (n === this.lastN) return; this.lastN = n;
      this.env.LOBBY.get(this.env.LOBBY.idFromName("lobby")).fetch("https://lobby/set?h=" + this.h + "&n=" + n).catch(() => {});
    }, 5000);
  }
}

const LAMPS = 140;
/* the words on a house's board and sign (tools/homes/text.js has the same list; change both) */
const SIGN_BAD = /幹你|幹您|幹妳|幹林|幹爆|操你|操妳|操他|肏|屌|雞掰|機掰|雞巴|機巴|雞歪|機歪|靠北|靠杯|靠腰|他媽|她媽|你媽|妳媽|王八|混蛋|白[痴癡]|智障|腦殘|低能|賤人|賤貨|婊|妓|淫|做愛|性交|強[姦暴奸]|口交|陰莖|陰道|龜頭|射精|屁眼|支那|fuck|shit|sex|porn|cunt|dick/i;
const signBad = c => c.split("~").slice(1).some(t => { let s = ""; for (let i = 2; i < (t[1] === "q" ? 14 : 18); i += 4) { const v = parseInt(t.slice(i, i + 4), 36); if (v > 0x10ffff || v >= 0xd800 && v < 0xe000) return true; if (v > 32) s += String.fromCodePoint(v); } return SIGN_BAD.test(s.normalize("NFKC")); });
const clean = (t, n) => String(t || "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const addsLine = t => /(加|\+|十|＋)(賴|赖|line|ㄌㄞ)/i.test(String(t || "").normalize("NFKC").replace(/[\s._\-~*·・、，,。]/g, "")); // 加賴 / +賴 is refused everywhere
const looksLikeAd = t => addsLine(t) || /(https?:|www\.|\.com|\.tw|line|@)/i.test(t) || (t.match(/\d/g) || []).length >= 6;
const plain = (t, n) => String(t || "").replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, n); // keeps line breaks
const LETTER_TTL = 24 * 3600 * 1000;
const json = o => new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });

/* 丹藥: minutes of 無限暢玩 each gives; at most 99 of a kind */
const DAN_MIN = { d1: 60, d2: 30, d3: 20, d4: 10, d5: 5 }, DAN_CAP = 99;
const danOf = D => { D = D && typeof D === "object" ? D : {}; return { n: { ...(D.n || {}) }, until: Number(D.until) || 0, ur: Array.isArray(D.ur) ? D.ur : [], gr: Array.isArray(D.gr) ? D.gr : [], ga: Array.isArray(D.ga) ? D.ga : [], log: Array.isArray(D.log) ? D.log : [] }; };
const danView = D => { D = danOf(D); const n = {}; for (const k in DAN_MIN) if ((D.n[k] | 0) > 0) n[k] = D.n[k] | 0; return { n, left: Math.max(0, D.until - Date.now()) }; };

/* 一番賞：A～F 賞，一季固定 100 張。A、B、C 各 2 張，D、E 由主委定，F 是剩下的 */
const ICHI_G = ["A", "B", "C", "D", "E", "F"], ICHI_N = 100, ICHI_T = ["coins", "gacha", "item", "acc", "x", "pk", "dan"], ichiCozy = q => q.t === "x" && /^(cozy|silk|prism|couture)/.test(q.k); /* 持有紀錄在伺服器的獎品 */
const ichiRnd = n => { const r = new Uint32Array(1), lim = 4294967296 - 4294967296 % n; do crypto.getRandomValues(r); while (r[0] >= lim); return r[0] % n; };
const ichiOpt = b => { const px = b.px || {}, num = (v, d, m) => v == null || !Number.isFinite(+v) ? d : Math.max(0, Math.min(m, Math.floor(+v))), D = num(b.D, 14, 92), E = num(b.E, 30, 92), cnt = { A: 2, B: 2, C: 2, D, E, F: ICHI_N - 6 - D - E }, last = b.last ? 1 : 0, pr = {};
  if (D < 1 || E < 1 || cnt.F < 1) return { why: "count" };
  for (const g of [...ICHI_G, "L"]) pr[g] = Array.from({ length: "ABC".includes(g) ? 2 : 1 }, (_, i) => { const P = ((b.pr || {})[g] || [])[i] || {}; return { r: P.r ? 1 : 0, l: (Array.isArray(P.l) ? P.l : []).slice(0, 40).map(q => { q = q || {}; const t = String(q.t), k = String(q.k || ""), c = String(q.c || ""); if (!ICHI_T.includes(t) || !/^[a-zA-Z0-9_]{0,28}$/.test(k) || (!k && t !== "coins" && t !== "gacha") || (t === "pk" && !/^[bfdm]$/.test(c)) || (t === "dan" && !Object.hasOwn(DAN_MIN, k))) return null;
    return { t, k, n: Math.max(1, num(q.n, 1, t === "coins" ? 1e6 : t === "gacha" ? 999 : t === "acc" ? 1 : t === "pk" ? 20 : t === "dan" ? 20 : 99)), nm: clean(q.nm, 24), ...(c && t === "pk" ? { c } : {}), ...(c === "f" ? { z: num(q.z, 0, 9999) } : {}) }; }).filter(Boolean) }; });
  for (const g of last ? [...ICHI_G, "L"] : ICHI_G) for (let i = 0; i < pr[g].length; i++) if (!pr[g][i].l.length) return { why: "empty", g, i };
  return { name: clean(b.name, 12), px: { coin: num(px.coin, 10000, 1e7), pearl: num(px.pearl, 6, 9999), tok: num(px.tok, 80, 999), max: num(px.max, 20, ICHI_N) }, cnt, last, pr }; };
// 留一杯給你。YHT: 跟著帳號，回復舊存檔或重新取得取回碼也不能重領。
const TEA_KEYS = ["07", "08", "09", "10", "11"].map(n => "dig:yh_dig_" + n);
const teaMap = x => x && typeof x === "object" && !Array.isArray(x);
const teaCounts = gi => Object.fromEntries(TEA_KEYS.map(k => [k, Number.isSafeInteger(gi?.[k]) && gi[k] > 0 ? gi[k] : 0]));

async function redeemTea(st, uid, sid) {
  return st.transaction(async tx => {
    const p = await tx.get("P:" + uid);
    if (!sid || p?.sid !== sid) return { ok: false, why: "session", other: true };
    const saved = await tx.get("F:" + uid), bag = saved?.full?.bag;
    if (!saved?.full?.me || !teaMap(bag)) return { ok: false, why: "save" };
    const lf = bag.lf, gi = lf?.gi, tea = teaCounts(gi);
    const receipt = await tx.get("YHT:" + uid);
    if (receipt) return { ok: true, already: true, at: receipt.at, tea, cozy: await tx.get("cozy:" + uid) || {} };
    if (!teaMap(lf) || lf.yhTea !== 1) return { ok: false, why: "start" };
    if (!teaMap(gi) || TEA_KEYS.some(k => !tea[k])) return { ok: false, why: "missing" };

    // 與 cozy/send.js 的整套贈送相同，家具每件最多三份，地板、壁紙、地毯各解鎖一次。
    const cozy = await tx.get("cozy:" + uid) || {};
    for (let i = 1; i <= 13; i++) {
      const id = "cozyd" + i;
      cozy[id] = i > 10 ? 1 : Math.min(3, (cozy[id] | 0) + 1);
    }
    for (const k of TEA_KEYS) {
      if (--tea[k]) gi[k] = tea[k]; else delete gi[k];
    }
    const at = Date.now();
    lf.yhTea = 2;
    await tx.put("F:" + uid, { ...saved, at, play: at });
    await tx.put("cozy:" + uid, cozy);
    await tx.put("YHT:" + uid, { at });
    return { ok: true, already: false, at, tea, cozy };
  });
}

// 登入時依帳號收據還原進度。交件成功後若收到交件前的自動存檔，只保護五件茶具，
// 其餘進度仍可儲存。回傳絕對數量讓遺失上次回應的裝置能直接同步，不二次扣件。
async function syncTea(st, uid, full, previous) {
  const bag = full?.bag;
  if (!teaMap(bag)) return;
  const claimed = bag.lf?.yhTea === 2;
  if (previous && claimed === (previous.bag?.lf?.yhTea === 2)) return;
  if (!await st.get("YHT:" + uid)) {
    if (claimed) delete bag.lf.yhTea;
    return;
  }
  if (!teaMap(bag.lf)) bag.lf = {};
  bag.lf.yhTea = 2;
  if (!previous || claimed) return;
  const tea = teaCounts(previous.bag?.lf?.gi);
  if (!teaMap(bag.lf.gi)) bag.lf.gi = {};
  for (const k of TEA_KEYS) {
    if (tea[k]) bag.lf.gi[k] = tea[k]; else delete bag.lf.gi[k];
  }
  return { already: true, tea, cozy: await st.get("cozy:" + uid) || {} };
}

export class Lobby extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.env = env; }
  /* 香客留言的副本（主委 1/2 07:20「我要你能自動讀取 不用我貼」）：另外抄一份到 D1 資料庫 mazu-msgs，主委的 Claude 從 Cloudflare 那邊讀。
     只抄時間、名字、內容、有幾張圖、回覆過沒有；玩家 ID 和圖片不抄。遊戲裡看留言照舊用 msgs；資料庫壞了或沒接上，留言一樣收得到。 */
  async msgCopy(list) {
    const db = this.env.MSGS; if (!db || !list.length) return false;
    for (let i = 0; i < list.length; i += 200) {
      const rows = list.slice(i, i + 200).filter(o => o && o.at).map(o => [o.at, String(o.name || "香客"), String(o.text || ""), (o.im || []).length, o.reply ? 1 : 0]);
      await db.prepare("INSERT OR REPLACE INTO msgs (at, name, text, img, replied) SELECT json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), json_extract(value,'$[3]'), json_extract(value,'$[4]') FROM json_each(?1)").bind(JSON.stringify(rows)).run();
    }
    return true;
  }
  /* 第一次（或上次沒抄成）把留著的全部抄過去；遊戲裡已經擠掉的舊留言，副本也跟著刪 */
  msgSync(one) {
    if (!this.env || !this.env.MSGS) return;
    const run = (async () => { try {
      const done = await this.ctx.storage.get("msgD1");
      if (done && !one) return; const all = (await this.ctx.storage.get("msgs")) || [];
      if (!(await this.msgCopy(done ? [one] : all))) return; if (!done) await this.ctx.storage.put("msgD1", 1);
      if (all.length >= 1000) await this.env.MSGS.prepare("DELETE FROM msgs WHERE at < ?1").bind(all[all.length - 1].at).run();
    } catch (e) { try { await this.ctx.storage.delete("msgD1"); } catch {} console.warn("留言副本", String(e && e.message || e).slice(0, 200)); } })();
    if (this.ctx.waitUntil) this.ctx.waitUntil(run);
  }
  // 只讓同一帳號的讀檔、存檔、遷移和交件依序執行，避免早先的存檔在交件交易後才寫回。
  async serialSave(uid, run) {
    const pending = this.pendingSaves ||= new Map();
    const next = (pending.get(uid) || Promise.resolve()).catch(() => {}).then(run);
    pending.set(uid, next);
    try { return await next; }
    finally { if (pending.get(uid) === next) pending.delete(uid); }
  }
  /* (12/2 主委「玩家ID要跟角色走」: the player ID was the device's — every character played on one phone showed the same one, and each save
     put the saving device's ID on the character, so a gift or title sent to an ID could land on another character. Now each character
     gets its ID once and keeps it: the one it already had if no other character holds it, else the device's, else a new one) */
  async pidFor(uid, P, want) {
    if (P.pid) return P.pid;
    const FIX_CODE = { "8C8UDML": "zf8il2pzcq" }, FIX_NAME = { "剛睡醒的上班族": "r9cyivknp3" }; /* (the chair's two characters, 12/2: their IDs as they were before they got mixed) */
    let nm = ""; try { nm = P.snap ? snapInfo(P.snap).name || "" : ""; } catch {}
    const ok = v => /^[a-z0-9]{6,16}$/.test(v || "");
    const free = async c => { const o = await this.ctx.storage.get("I:" + c); if (!o || o === uid) return true; const Q = await this.ctx.storage.get("P:" + o); return !(Q && Q.pid === c); };
    for (const c of [FIX_CODE[P.code], FIX_NAME[nm], P.id, want]) if (ok(c) && await free(c)) { P.pid = c; break; }
    for (let k = 0; k < 8 && !P.pid; k++) { const c = Math.random().toString(36).slice(2, 12); if (ok(c) && !(await this.ctx.storage.get("I:" + c))) P.pid = c; }
    if (!P.pid) return P.id || "";
    P.id = P.pid; await this.ctx.storage.put("I:" + P.pid, uid); return P.pid; }
  /* 丹藥 for every player (12/25 20:21 主委「我的無限暢玩丹藥沒辦法發送給全部的人 請修復」). One list, "DGA"; each character takes its share the first time the
     server looks at its pills within 14 days, and the number is written in its own book (ga), so it can come only once. Only characters made before the
     gift was sent: a new account opened afterwards gets nothing (otherwise clearing the cookies would be an endless supply). */
  async danMine(uid) { const now = Date.now(), raw = await this.ctx.storage.get("DN:" + uid), L = ((await this.ctx.storage.get("DGA")) || []).filter(g => now - g.at < 14 * 864e5); if (!L.length) return raw;
    const D = danOf(raw), due = L.filter(g => !D.ga.includes(g.g)); if (!due.length) return raw; const P = await this.ctx.storage.get("P:" + uid); if (!P || !P.code) return raw; let any = 0;
    for (const g of due) { if (P.born > g.at) continue; this.danPut(D, g, now); any = 1; } if (!any) return raw; D.ga = D.ga.filter(i => L.some(g => g.g === i)); await this.ctx.storage.put("DN:" + uid, D); return D; }
  danPut(D, g, now) { D.ga = D.ga.concat(g.g); const m = Math.min(g.n, DAN_CAP - (D.n[g.k] | 0)); if (m > 0) { D.n[g.k] = (D.n[g.k] | 0) + m; D.log = D.log.concat([[now, "+", g.k, m]]).slice(-60); } }
  /* who is connected right now: by the character's own book when the hall knows it, else by player ID */
  async danOnline() { const ids = new Set(), who = new Set(); for (const t of await this.hallsAll("/danids")) try { for (const i of JSON.parse(t)) ids.add(i); } catch {} for (const i of ids) { const o = i.startsWith("u:") ? i.slice(2) : await this.ctx.storage.get("I:" + i); if (o) who.add(o); } return [...who]; }
  /* 一番賞 (12/26 17:49、18:13 主委): 全服共用同一箱 100 張。每一張是什麼賞，開季時就洗好放在這裡（deck），沒抽走的絕不送到玩家那邊。
     "ichi2" = 現在第幾季；"ichi2:<s>" = 那一季 {s,name,at,rev,off,px:{coin,pearl,tok,max},cnt,last,pr,deck,sold:{號碼:{u,n,at,r,o,w}}}。
     pr = 每個獎項 [{r,l}]：A、B、C 各兩個，D、E、F、L（最後賞）一個；r=1 從 l 隨機給一樣，r=0 整組都給。w = 買的那一刻就決定好的獎品，r = 這次購買的編號（同一編號送兩次只算一次），o = 撕開了。
     sold[0] = 最後賞。錢、珠子和一般獎品跟遊戲其他地方一樣記在玩家的存檔，由頁面扣和放；丹藥、主題家具和典藏類的持有紀錄在伺服器，撕開時由這裡放。 */
  ichiG(S, i) { return +i ? S.deck[i - 1] : "L"; }
  ichiSlot(S, i) { if (!+i || !"ABC".includes(S.deck[i - 1])) return 0; let n = 0; for (let k = 0; k < i - 1; k++) if (S.deck[k] === S.deck[i - 1]) n++; return n % 2; }
  ichiWin(S, i) { const P = ((S.pr || {})[this.ichiG(S, i)] || [])[this.ichiSlot(S, i)]; if (!P || !P.l.length) return []; return P.r ? [P.l[ichiRnd(P.l.length)]] : P.l; }
  ichiSold(S) { return Object.keys(S.sold).length - (S.sold[0] ? 1 : 0); }
  async ichiNew(s, o) {
    const deck = ICHI_G.flatMap(g => Array(o.cnt[g]).fill(g)); for (let i = deck.length - 1; i > 0; i--) { const j = ichiRnd(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    const S = { s, name: o.name, at: Date.now(), rev: Date.now(), off: 0, px: o.px, cnt: o.cnt, last: o.last, pr: o.pr, deck: deck.join(""), sold: {} };
    /* 上上季就翻不到了：還沒撕的，獎品改用送禮寄給他 */
    const old = s > 2 ? await this.ctx.storage.get("ichi2:" + (s - 2)) : null; if (old) { for (const i in old.sold) { const q = old.sold[i]; if (!q.o) { q.o = 1; await this.ichiMail(q.u, q.w || []); } } await this.ctx.storage.put("ichi2:" + old.s, old); }
    await this.ctx.storage.put({ ["ichi2:" + s]: S, ichi2: s }); return S; }
  /* 持有紀錄在伺服器的獎品。主題家具、幻蟲、琉璃蝶影、典藏走主委送禮原本那條路（同樣的檢查、同樣的上限）；已經有的換 10 枚扭蛋幣 */
  async ichiGrant(uid, w) {
    for (const q of w) {
      if (q.t === "dan") { const D = danOf(await this.ctx.storage.get("DN:" + uid)), m = Math.min(q.n, DAN_CAP - (D.n[q.k] | 0)); if (m > 0) { D.n[q.k] = (D.n[q.k] | 0) + m; D.log = D.log.concat([[Date.now(), "+", q.k, m]]).slice(-60); await this.ctx.storage.put("DN:" + uid, D); } }
      else if (ichiCozy(q)) { const a = this.env.ADMIN_KEY, key = String((a && typeof a.get === "function") ? await a.get() : (a || "")).trim(); const r = await this.fetch(new Request("https://lobby/gift", { method: "POST", headers: { "x-uid": uid, "x-key": key, "content-type": "application/json" }, body: JSON.stringify({ to: "me", kind: "x", k: q.k, n: q.n }) })); const j = await r.json(); if (!j.ok) throw new Error("grant"); if (j.duplicate) { const G = (await this.ctx.storage.get("G:" + uid)) || []; G.push({ g: crypto.randomUUID().slice(0, 12), kind: "gacha", k: "", n: 10, from: "一番賞", at: Date.now() }); await this.ctx.storage.put("G:" + uid, G.slice(-80)); } } } }
  async ichiMail(uid, w) { await this.ichiGrant(uid, w); const L = w.filter(q => q.t !== "dan" && !ichiCozy(q)); if (!L.length) return; const G = (await this.ctx.storage.get("G:" + uid)) || [];
    for (const q of L) G.push({ g: crypto.randomUUID().slice(0, 12), kind: q.t, k: q.k, n: q.n, ...(q.t === "pk" ? { k: "", n: 1, it: q.c === "f" ? Array.from({ length: q.n }, () => ["f", q.k, 1, q.z || 0]) : [[q.c, q.k, q.n]] } : {}), from: "一番賞", at: Date.now() }); await this.ctx.storage.put("G:" + uid, G.slice(-80)); }
  ichiView(S, uid, prev, rev) {
    if (!S) return { ok: true, none: 1 };
    const left = { ...S.cnt }, slot = { A: [1, 1], B: [1, 1], C: [1, 1] }, t = [], win = [], mine = []; let used = 0;
    for (let i = 1; i <= ICHI_N; i++) { const q = S.sold[i], g = S.deck[i - 1]; if (!q) { t.push(0); continue; } left[g]--; if (slot[g]) slot[g][this.ichiSlot(S, i)] = 0; if (q.u === uid) { used++; mine.push({ s: S.s, no: i, g, o: q.o ? 1 : 0, w: q.w || [] }); } t.push(q.o ? g : 1); if (q.o && slot[g]) win.push({ g, no: i, n: q.n, w: (q.w || []).map(x => x.nm).join("、") }); }
    const l0 = S.sold[0]; if (l0) { if (l0.u === uid) mine.push({ s: S.s, no: 0, g: "L", o: l0.o ? 1 : 0, w: l0.w || [] }); if (l0.o) win.push({ g: "L", no: 0, n: l0.n, w: (l0.w || []).map(x => x.nm).join("、") }); }
    if (prev) for (const i in prev.sold) { const q = prev.sold[i]; if (q.u === uid && !q.o) mine.push({ s: prev.s, no: +i, g: this.ichiG(prev, i), o: 0, w: q.w || [] }); }
    return { ok: true, s: S.s, name: S.name, off: S.off ? 1 : 0, px: S.px, cnt: S.cnt, last: S.last ? 1 : 0, rev: S.rev, ...(rev === S.rev ? {} : { pr: S.pr }), left, slot, t, win, mine, used }; }
  ichi(req) { const p = (this.ichiQ || Promise.resolve()).then(() => this.ichiDo(req)); this.ichiQ = p.catch(() => {}); return p; } /* 一個一個來：同時按到同一張，只有先到的人拿到 */
  async ichiDo(req) {
    const uid = String(req.headers.get("x-uid") || "").replace(/[^a-f0-9]/g, "").slice(0, 40); if (!uid) return json({ ok: false });
    let b = {}; if (req.method === "POST") { try { b = await req.json() || {}; } catch {} } else b.v = Number(new URL(req.url).searchParams.get("v"));
    if (["save", "off", "log"].includes(b.op)) { const auth = await this.checkKey(req); if (!auth.ok) return json({ ...auth, why: "key" }); }
    const st = this.ctx.storage, cur = (await st.get("ichi2")) | 0; let S = cur ? await st.get("ichi2:" + cur) : null, prev = cur > 1 ? await st.get("ichi2:" + (cur - 1)) : null;
    if (S && S.px.tok == null) S.px.tok = 80; /* (12/26 19:01 主委「一番賞扭蛋幣也可以轉 80扭蛋幣轉一次」) 之前上架的那一季也收 */
    const view = (x = {}) => json({ ...this.ichiView(S, uid, prev, b.v), ...x });
    if (b.op === "save") { const o = ichiOpt(b); if (o.why) return json({ ok: false, ...o }); const live = S && this.ichiSold(S) < ICHI_N;
      if (!live || b.next) { prev = S; S = await this.ichiNew(cur + 1, o); return view({ started: 1 }); } /* 沒有正在賣的一季（或主委選換季）：儲存就上架新的一季 */
      Object.assign(S, { name: o.name, px: o.px, pr: o.pr, last: o.last, off: 0, rev: Date.now() }); await st.put("ichi2:" + S.s, S); return view(); } /* 賣到一半：馬上換成新設定，已經抽走的不變 */
    if (!S) return json({ ok: true, none: 1 });
    if (b.op === "off") { S.off = b.off ? 1 : 0; await st.put("ichi2:" + S.s, S); return view(); }
    if (b.op === "log") { const L = []; for (const i in S.sold) { const q = S.sold[i], P = await st.get("P:" + q.u); L.push({ no: +i, g: this.ichiG(S, i), n: q.n, id: P && (P.pid || P.id) || "", at: q.at, o: q.o ? 1 : 0, w: (q.w || []).map(x => x.nm + (x.n > 1 ? " × " + x.n : "")).join("、") }); } return json({ ok: true, s: S.s, list: L.sort((x, y) => x.at - y.at) }); }
    if (b.op === "buy") {
      const got = (Q, L) => L.map(i => ({ s: Q.s, no: +i, g: this.ichiG(Q, i), w: Q.sold[i].w || [] })).sort((x, y) => (x.no || 999) - (y.no || 999));
      const rid = String(b.rid || ""), nos = [...new Set(Array.isArray(b.nos) ? b.nos : [])]; if (!/^[a-z0-9]{12,40}$/.test(rid) || !nos.length || nos.length > 10 || nos.some(n => !Number.isInteger(n) || n < 1 || n > ICHI_N)) return json({ ok: false, why: "bad" });
      for (const Q of [S, prev]) if (Q) { const had = Object.keys(Q.sold).filter(i => Q.sold[i].r === rid && Q.sold[i].u === uid); if (had.length) return view({ got: got(Q, had) }); }
      const no = why => view({ ok: false, why }), pay = b.pay === "pearl" || b.pay === "tok" ? b.pay : "coin", used = Object.keys(S.sold).filter(i => +i && S.sold[i].u === uid).length;
      if (S.off || b.s !== S.s) return no("shut"); if (nos.some(n => S.sold[n])) return no("taken"); if (S.px.max && used + nos.length > S.px.max) return no("max"); if (!(S.px[pay] > 0) || b.cost !== S.px[pay] * nos.length) return no("price");
      const n = clean(b.name, 10) || "香客", at = Date.now(), L = nos.slice(); for (const i of nos) S.sold[i] = { u: uid, n, at, r: rid, p: pay, o: 0, w: this.ichiWin(S, i) };
      if (S.last && this.ichiSold(S) >= ICHI_N && !S.sold[0]) { S.sold[0] = { u: uid, n, at, r: rid, p: pay, o: 0, w: this.ichiWin(S, 0) }; L.push(0); }
      await st.put("ichi2:" + S.s, S); return view({ got: got(S, L) }); }
    if (b.op === "open") { const Q = b.s === S.s ? S : prev && b.s === prev.s ? prev : null; if (!Q) return json({ ok: false }); for (const i of (Array.isArray(b.nos) ? b.nos : []).slice(0, ICHI_N + 1)) { const q = Object.hasOwn(Q.sold, i) && Q.sold[i]; if (q && q.u === uid && !q.o) { try { await this.ichiGrant(uid, q.w || []); q.o = 1; await st.put("ichi2:" + Q.s, Q); } catch (e) { console.warn("ichi", e); } } } return view(); }
    return view(); }
  async hallsAll(path, body) { return Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall" + path, body ? { method: "POST", body: JSON.stringify(body) } : undefined).then(r => r.text()).catch(() => ""))); }
  async ownerOfPid(pid) { /* (11/29 主委「他會說找不到這個玩家」: the player ID → save owner map (I:) is only written when a 造型代碼 is saved, so some players had none — look through the players once and remember it) */
    let o = await this.ctx.storage.get("I:" + pid); if (o) return o;
    for (const [pk, P] of await this.ctx.storage.list({ prefix: "P:", limit: 20000 })) if (P && (P.pid === pid || (!P.pid && P.id === pid))) { o = pk.slice(2); await this.ctx.storage.put("I:" + pid, o); return o; }
    return null; }
  async checkKey(req) {
      // Reading needs the long password kept in Cloudflare Secrets Store (binding ADMIN_KEY); it never appears in this repo or the page.
      let secret = ""; try { const k = this.env.ADMIN_KEY; secret = String((k && typeof k.get === "function") ? await k.get() : (k || "")); } catch {}
      if (!secret) return { ok: false, unset: true };
      /* (12/3 主委「難道沒辦法認定這幾台設備就是主委嗎 每次都要用密碼很煩」): a device the chair has trusted once (with the password) sends
         "dev:<token>" instead; only the token's hash is kept here, and the chair can take a device off the list */
      { const g = String(req.headers.get("x-key") || "").trim(); if (g.startsWith("dev:")) { const t = g.slice(4); if (!/^[a-f0-9]{32,64}$/.test(t)) return { ok: false, devbad: true };
          const th = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("td|" + t)))).map(x => x.toString(16).padStart(2, "0")).join("");
          const TD = (await this.ctx.storage.get("TD")) || {}; const e = Object.values(TD).find(v => v && v.h === th); if (!e) return { ok: false, devbad: true };
          const now = Date.now(); if (now - (e.used || 0) > 36e5) { e.used = now; await this.ctx.storage.put("TD", TD); } return { ok: true, dev: true }; } }
      /* (12/2 主委「訪客留言為什麼鎖住了」: wrong tries were counted for the whole server, so anyone guessing — or a page sending no password —
         locked the chair out for the day. Now each connection (IP) has its own count, and a request with no password at all is not a try) */
      const ip = String(req.headers.get("cf-connecting-ip") || req.headers.get("x-ip") || "?").slice(0, 64);
      /* (12/3 00:00 主委「還是不能 他說今天鎖住了」: one wrong password typed once was sent by several chair panels at once, each counted as a try —
         now only a DIFFERENT wrong password counts (the same one again is free), and the counts start over with this version ("kf:") */
      const day = new Date().toISOString().slice(0, 10), fk = "kf:" + ip; const f = (await this.ctx.storage.get(fk)) || { day, n: 0, w: [] }; if (f.day !== day) { f.day = day; f.n = 0; f.w = []; }
      if (f.n >= 10) return { ok: false, locked: true };
      // both sides tidied the same way: a stray space or line break saved with the secret, or full-width letters, no longer make a right password fail
      const norm = v => String(v || "").normalize("NFKC").replace(/[\s\u200b-\u200f\u2060\ufeff]/g, "");
      secret = norm(secret); const given = norm(req.headers.get("x-key")).slice(0, 200);
      const h = async t => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
      const [a, b] = await Promise.all([h(given), h(secret)]); let diff = 0; for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
      if (!given) return { ok: false };
      if (diff !== 0) { const wh = Array.from(a.slice(0, 6)).join("."); f.w = Array.isArray(f.w) ? f.w : []; if (!f.w.includes(wh)) { f.w.push(wh); f.n++; await this.ctx.storage.put(fk, f); } return { ok: false }; }
    return { ok: true };
  }

  // 全服煙火 (from the chair, or from the timetable): starts 10 s from now so every phone can fetch the song first; not while one is still running
  async runFw(shIn, txtIn, cuIn) {
    const LENS = FW_LENS, txt = plain(txtIn, 24); let sh = LENS[shIn | 0] ? shIn | 0 : 0, len = LENS[sh], cu = "";
    if (cuIn) { cu = String(cuIn).replace(/[^a-z0-9]/g, "").slice(0, 12); const show = cu && await this.ctx.storage.get("fwc:" + cu); if (!show) return { ok: false, gone: true }; sh = show.song | 0; len = show.len || LENS[sh]; }
    const last = (await this.ctx.storage.get("fwAt")) || 0, lastLen = (await this.ctx.storage.get("fwLen")) || 218; const ny = sh >= NY_SH && !cu; if (!ny && Date.now() - last < (lastLen + 16) * 1000) return { ok: false, busy: true }; /* (the New Year shows are never skipped because another one is still running) */
    const hour = Math.round(Date.now() / 36e5) * 36e5, at = ny && hour - Date.now() > 2000 && hour - Date.now() < 16000 ? hour : Date.now() + 10000; /* (on the night itself each show starts exactly on the hour; the countdown ends at midnight) */
    let nx = null; if (ny) { const e = ((await this.ctx.storage.get("sched")) || []).filter(e => isNY(e) && e.at > Date.now() + 30000).sort((a, b) => a.at - b.at)[0]; if (e) nx = { sh: e.sh, at: e.at + 10000 }; } /* (where and when the next one is: told when this one ends) */
    await this.ctx.storage.put("fwAt", at); try { await this.newsAdd({ k: "fw", g: sh, x: txt }); } catch {} /* for tomorrow's paper */ await this.ctx.storage.put("fwLen", len); const seed = (Math.random() * 4294967295) >>> 0;
    await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/fireworks", { method: "POST", body: JSON.stringify({ seed, at, sh, txt, len, cu, nx }) }).catch(() => {})));
    return { ok: true };
  }
  // 夜市: open or close one stall or all of them, and tell every hall
  async runMarket(b) {
    const KEYS = ["qq", "sausage", "bbq", "fish", "pachinko", "boba", "balloon"], st = (await this.ctx.storage.get("market")) || { open: {} }, now = Date.now();
    if (b.all != null) KEYS.forEach((k, i) => { if (b.all) st.open[k] = st.open[k] || now + i; else delete st.open[k]; });
    else if (KEYS.includes(b.k)) { if (b.on) st.open[b.k] = now; else delete st.open[b.k]; }
    await this.ctx.storage.put("market", st);
    await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/market", { method: "POST", body: JSON.stringify(st) }).catch(() => {})));
    return st;
  }
  // 定時活動: the chair's timetable (a show of fireworks, the night market opening or closing), run by this object's alarm even when nobody is online.
  // Each entry: { id, at (ms), k: "fw" | "mkOpen" | "mkClose", sh, txt, daily }. A daily entry moves on to the next day after it runs.
  // The night market's default hours, set once: open 17:00, close at midnight, Taiwan time, every day. The chair can change or delete them under 定時活動.
  async schedSeed() {
    if (this._seeded) return; this._seeded = true;
    /* 跨年夜四場 (12/28 14:08 主委): put on the timetable once — 12/31 21:00 小鎮, 22:00 海邊, 23:00 森林, 00:00 全廟 (each line runs 10 s early); the chair can move or delete them there like any other entry */
    if (Date.now() < NY27 - 4 * 36e5 && !(await this.ctx.storage.get("ny27b"))) { const l = ((await this.ctx.storage.get("sched")) || []).filter(e => e.id !== "ny27"); [[5, 3], [6, 2], [7, 1], [4, 0]].forEach(([sh, h]) => l.push({ id: "ny27" + sh, at: NY27 - h * 36e5 - 10000, k: "fw", sh, txt: "", daily: false, cu: "" })); await this.ctx.storage.put("sched", l); await this.ctx.storage.put("ny27b", 1); await this.schedArm(l); }
    if (await this.ctx.storage.get("schedSeed1")) return;
    const tw = 8 * 3600000, day = 86400000, now = Date.now();
    const nx = h => { let t = Math.floor((now + tw) / day) * day + h * 3600000 - tw; while (t <= now) t += day; return t; };
    const list = (await this.ctx.storage.get("sched")) || [];
    list.push({ id: "mkdo", at: nx(17), k: "mkOpen", sh: 0, txt: "", daily: true, cu: "" }, { id: "mkdc", at: nx(24), k: "mkClose", sh: 0, txt: "", daily: true, cu: "" });
    await this.ctx.storage.put("sched", list); await this.ctx.storage.put("schedSeed1", 1); await this.schedArm(list);
    try { await this.runMarket({ all: new Date(now + tw).getUTCHours() >= 17 }); } catch {}
  }
  async schedArm(list) {
    const next = list.reduce((m, e) => Math.min(m, e.at, isNY(e) ? preAt(e) : Infinity), Infinity);
    if (next < Infinity) await this.ctx.storage.setAlarm(Math.max(Date.now() + 1000, next)); else await this.ctx.storage.deleteAlarm();
  }
  // 活動 (fish / bug / dig / free / drops): used by the chair's POST /evt and by the timetable (12/19 活動中心: any of these can be set for later)
  async evtDo(b) {
    const now = Date.now(), e = evtClean(await this.ctx.storage.get("evt")), mins = Math.max(1, Math.min(240, Number(b.min) || 30)), until = now + mins * 60000; // (12/13 21:25 主委: op "free" = 無限暢玩 — fishing, bugs and digging cost no 體力 and have no limits until then)
    const str = v => String(v || "").replace(/[^a-z0-9_]/gi, "").slice(0, 24);
    if (b.op === "fish") e.fish = b.off ? 0 : until;
    else if (b.op === "bug") e.bug = b.off ? { until: 0, ids: [] } : { until, ids: (Array.isArray(b.ids) ? b.ids : []).map(str).filter(Boolean).slice(0, 60) };
    else if (b.op === "dig") e.dig = b.off ? 0 : until;
    else if (b.op === "free") e.free = b.off ? 0 : until;
    else if (b.op === "mfw") e.mf = b.off ? 1 : 0; /* 晚上的小煙火 (12/29 10:56 主委「隨機小煙火的開關在哪」): mf 1 = switched off for everyone, until the chair turns it on again (結束全部活動 leaves it) */
    else if (b.op === "drop") { const x = Number(b.x), z = Number(b.z); if (!isFinite(x) || !isFinite(z)) return null; e.drops.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), k: b.k === "dig" ? "dig" : "bug", b: str(b.b), n: Math.max(1, Math.min(20, Number(b.n) || 1)), x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, until, ...(b.p ? { p: 1 } : {}) }); /* (p: one the chair put down by hand from the 圖鑑, 12/26 16:13) */ e.drops = e.drops.slice(-40); }
    else if (b.op === "clear") { e.drops = b.k ? e.drops.filter(d => d.k !== b.k) : []; }
    else if (b.op === "stop") { e.fish = 0; e.bug = { until: 0, ids: [] }; e.dig = 0; e.free = 0; e.drops = []; }
    await this.ctx.storage.put("evt", e);
    await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/evtb", { method: "POST", body: JSON.stringify(e) }).catch(() => {})));
    return e;
  }
  async runLanterns() { const seed = (Math.random() * 4294967295) >>> 0; await this.ctx.storage.put("slAt", Date.now());
    await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/lanterns", { method: "POST", body: JSON.stringify({ seed }) }).catch(() => {}))); }

  /* 送給所有人: kept 14 days, each player picks it up once (online: straight down every open connection, not kept). id: the same gift run twice still arrives once */
  async giftAll(g, online, id) {
    if (online) { await this.hallsAll("/giftping", { all: 1, gift: { g: id || "n" + Math.random().toString(36).slice(2, 10), ...g, at: Date.now() } }); return; }
    const now = Date.now(), GA = ((await this.ctx.storage.get("GA")) || []).filter(q => now - q.at < 14 * 86400000), gid = id || "a" + Math.random().toString(36).slice(2, 10);
    if (!GA.some(q => q.g === gid)) { GA.push({ g: gid, ...g, at: now, all: 1 }); await this.ctx.storage.put("GA", GA.slice(-30)); }
    await this.hallsAll("/giftping", { all: 1 });
  }
  async danAll(k, n, rid, me) { const now = Date.now(), L = ((await this.ctx.storage.get("DGA")) || []).filter(g => now - g.at < 14 * 864e5), g = L.find(q => q.g === rid) || { g: rid, k, n, at: now }; if (!L.includes(g)) { L.push(g); await this.ctx.storage.put("DGA", L.slice(-20)); }
    for (const o of new Set([...(me ? [me] : []), ...await this.danOnline()])) { const D = danOf(await this.ctx.storage.get("DN:" + o)); if (D.ga.includes(rid)) continue; this.danPut(D, g, now); await this.ctx.storage.put("DN:" + o, D); } /* (the sender and everyone connected at this moment, also those too new to have a saved character) */
    await this.hallsAll("/giftping", { all: 1 }); }
  async danTo(who, k, n, rid) { let sent = 0; for (const o of who) { const D = danOf(await this.ctx.storage.get("DN:" + o)); if (D.gr.includes(rid)) { sent++; continue; } const m = Math.min(n, DAN_CAP - (D.n[k] | 0)); if (m <= 0) continue; D.n[k] = (D.n[k] | 0) + m; D.gr = D.gr.concat(rid).slice(-60); D.log = D.log.concat([[Date.now(), "+", k, m]]).slice(-60); await this.ctx.storage.put("DN:" + o, D); sent++; } return sent; }
  /* ⏰ 定時贈送 (12/28 14:16 主委「幫我設定一個定時贈送的功能 跨年那天我要排時間贈送物品」): runs with nobody online too */
  async giftRun(e) { const g = e.g; if (!g) return; const id = "t" + String(e.id).replace(/[^a-z0-9]/gi, "").toLowerCase() + Math.floor(e.at / 60000).toString(36);
    if (g.kind === "dan") { const rid = (id + "000000000000").slice(0, Math.max(12, Math.min(40, id.length))); if (e.on) { if (await this.danTo(await this.danOnline(), g.k, g.n, rid)) await this.hallsAll("/giftping", { all: 1 }); } else await this.danAll(g.k, g.n, rid); return; }
    await this.giftAll({ kind: g.kind, k: g.k, n: g.n, ...(g.it ? { it: g.it } : {}), from: g.from || "主委", ...(e.txt ? { msg: e.txt } : {}) }, !!e.on, id); }

  async alarm() {
    const list = (await this.ctx.storage.get("sched")) || [], now = Date.now(), done = new Set(), again = []; const key = e => e.id + "@" + e.at;
    const told = new Map(); for (const e of list) if (isNY(e) && e.at > now + 1500 && preAt(e) <= now + 1500) { let p = e.pre | 0; while (p < NY_PRE.length && e.at + 10000 - NY_PRE[p] <= now + 1500) p++; told.set(key(e), p); try { await this.hallsAll("/hb", { t: "fwsoon", sh: e.sh, at: e.at + 10000, now: Date.now() }); } catch {} }
    for (const e of list) {
      if (e.at > now + 1500) continue; done.add(key(e));
      try { if (e.k === "fw") await this.runFw(e.sh, e.txt, e.cu); else if (e.k === "mkOpen") await this.runMarket({ all: true }); else if (e.k === "mkClose") await this.runMarket({ all: false }); else if (e.k === "ev") await this.evtDo({ op: e.op, min: e.min, ids: e.ids }); else if (e.k === "sl") await this.runLanterns(); else if (e.k === "gift") await this.giftRun(e); } catch {}
      if (e.daily) { let a = e.at; while (a <= now) a += 86400000; again.push({ ...e, at: a, pre: 0 }); }
    }
    /* (read again: the chair may have added or deleted a line while these ran) */
    const cur = (await this.ctx.storage.get("sched")) || [], keep = cur.filter(e => !done.has(key(e))).map(e => told.has(key(e)) ? { ...e, pre: told.get(key(e)) } : e).concat(again.filter(a => cur.some(e => e.id === a.id && done.has(key(e))))).sort((a, b) => a.at - b.at);
    await this.ctx.storage.put("sched", keep); await this.schedArm(keep);
  }

  // 每日統計: counters for one Taiwan day at "st:YYYY-MM-DD" (kept 60 days), for the chair now and for NPCs to talk about later.
  // Kept in memory and written at most once a minute, so a busy day costs about 1,440 small writes (free tier allows 100,000).
  stDay(t = Date.now()) { return new Date(t + 8 * 3600000).toISOString().slice(0, 10); }
  async stGet() {
    const day = this.stDay();
    if (this.st && this.st.day !== day) { await this.stSave(true); this.st = null; }
    if (!this.st) { this.st = (await this.ctx.storage.get("st:" + day)) || { day, c: {}, mx: {} }; this.st.day = day; this.st.c = this.st.c || {}; this.st.mx = this.st.mx || {}; this.stAt = Date.now(); }
    return this.st;
  }
  async stSave(force) {
    if (!this.st || !this.stDirty || (!force && Date.now() - (this.stAt || 0) < 60000)) return;
    this.stAt = Date.now(); this.stDirty = false; await this.ctx.storage.put("st:" + this.st.day, this.st);
    const days = (await this.ctx.storage.get("stDays")) || []; if (!days.includes(this.st.day)) { days.push(this.st.day); days.sort(); while (days.length > 60) await this.ctx.storage.delete("st:" + days.shift()); await this.ctx.storage.put("stDays", days); }
  }
  async stAdd(map, max) {
    const st = await this.stGet(); let n = Object.keys(st.c).length;
    for (const [k, v] of Object.entries(map || {})) { if (!/^[a-z][a-zA-Z0-9_]{0,23}$/.test(k)) continue; const x = Math.floor(Number(v)); if (!(x > 0)) continue;
      if (st.c[k] == null) { if (n >= 300) continue; n++; } st.c[k] = (st.c[k] || 0) + Math.min(x, /^pk|^buskTipC/.test(k) ? 1000 : max || 200); }
    this.stDirty = true; await this.stSave();
  }
  // per player (by id, with the name they go by) — only the counters the newspaper writes about; at most 400 players a day
  async stPlayer(id, name, map) {
    const KEEP = ["b_bowBtn", "b_jiaoBtn", "b_lotBtn", "minOnline", "minZen", "minInn", "sit_futon", "sit_bed", "sit_tub", "sit_zen", "pkCash", "pkBuy", "minInRain", "sjDone", "ftDone", "paperOpen", "buskTipC", "buskCheer", "nmP_qq", "nmP_sausage", "nmP_bbq", "nmP_fish", "nmP_pachinko", "nmP_boba", "nmP_balloon"];
    const st = await this.stGet(); st.p = st.p || {}; let e = st.p[id]; if (!e) { if (Object.keys(st.p).length >= 400) return; e = st.p[id] = { n: name, c: {} }; } if (name) e.n = name;
    for (const k of KEEP) { const x = Math.floor(Number(map && map[k])); if (x > 0) e.c[k] = (e.c[k] || 0) + Math.min(x, /^pk|^buskTipC/.test(k) ? 1000 : 200); }
    this.stDirty = true;
  }
  // 新聞事件: named happenings for the newspaper ("nw:YYYY-MM-DD", at most 300 a day)
  async newsAdd(e) { const day = this.stDay(), key = "nw:" + day; const L = (await this.ctx.storage.get(key)) || []; if (L.length >= 300) return; L.push({ ...e, at: Date.now() }); await this.ctx.storage.put(key, L);
    const days = (await this.ctx.storage.get("nwDays")) || []; if (!days.includes(day)) { days.push(day); while (days.length > 30) await this.ctx.storage.delete("nw:" + days.shift()); await this.ctx.storage.put("nwDays", days); } }
  // 天后宮日報: yesterday's paper, written once (the first time anyone asks after midnight Taiwan time) and kept
  async paper(day, live) {
    let stale = null; if (!live) { const got = await this.ctx.storage.get("paper:" + day); if (got) { if (["2026-12-15", "2026-12-16", "2026-12-17"].includes(day) && (!got.head || got.head.kind !== "tower")) stale = got; else return got; } } /* (12/16 天后大廈: an issue of those three days printed before the story existed is printed again once, keeping its number) */
    await this.stSave(true); const st = (day === this.stDay() ? await this.stGet() : await this.ctx.storage.get("st:" + day)) || { c: {}, mx: {}, p: {} };
    const ev = (await this.ctx.storage.get("nw:" + day)) || [], t0 = Date.parse(day + "T00:00:00+08:00"), t1 = t0 + 864e5;
    const wishes = ((await this.ctx.storage.get("wishes")) || []).filter(w => w.at >= t0 && w.at < t1).map(w => ({ name: w.name, text: w.text }));
    const meta = (await this.ctx.storage.get("paperMeta")) || { no: 0, used: [] };
    const old = live ? null : (stale || await this.ctx.storage.get("paperOld:" + day)); /* a re-issue (sponsors added after it came out) keeps its number */
    const recent = (meta.recent || []).flat(); const p = buildPaper({ d: day, st, ev, wishes, used: old ? old.used : meta.used, no: old ? old.no : meta.no + 1, rev: old ? old.rev : 0, recent });
    if (old) { await this.ctx.storage.delete("paperOld:" + day); await this.ctx.storage.put("paper:" + day, p); return p; }
    if (!live) { p.usedIn = meta.used; p.recentIn = recent; await this.ctx.storage.put("paper:" + day, p); await this.ctx.storage.put("paperMeta", { no: meta.no + 1, used: p.used, recent: [...(meta.recent || []).slice(-2), p.kinds || []] });
      const keep = (await this.ctx.storage.get("paperDays")) || []; keep.push(day); while (keep.length > 30) await this.ctx.storage.delete("paper:" + keep.shift()); await this.ctx.storage.put("paperDays", keep); }
    return p;
  }
  async stMax(k, v) { const st = await this.stGet(); if (!(v > (st.mx[k] || 0))) return; st.mx[k] = v; this.stDirty = true; await this.stSave(); }

  async fetch(req) {
    if (!this.msgSeen) { this.msgSeen = 1; this.msgSync(); }
    const url = new URL(req.url); try { await this.schedSeed(); } catch {} /* (once: the night market's default hours) */
    // 每日統計: things only the server sees are counted here; the pages send their own tallies to POST /stat
    const SRV_ST = { "/wish": "wish", "/lamp": "lamp", "/msg": "msg", "/zhan": "zhan", "/lanterns": "lanterns", "/reply": "reply", "/letters": "letter", "/hongbao": "hongbao", "/hbclaim": "hbclaim", "/nmrec": "nightMarket" };
    if (req.method === "POST" && SRV_ST[url.pathname]) { try { await this.stAdd({ [SRV_ST[url.pathname]]: 1 }); } catch {} }
    if (url.pathname === "/nev" && req.method === "POST") { // a named happening from a page (only these kinds, one per player per 10 s)
      let b = {}; try { b = await req.json(); } catch {} const k = String(b.k || ""), id = clean(b.id, 16), name = clean(b.name, 10) || "香客", v = Math.max(0, Math.min(1e6, Math.floor(Number(b.v) || 0)));
      if (!["tudi500", "pkBig"].includes(k) || !id) return json({ ok: false }); this.nvLast = this.nvLast || new Map(); const now = Date.now(); if (now - (this.nvLast.get(id) || 0) < 10000) return json({ ok: false, slow: true }); this.nvLast.set(id, now);
      await this.newsAdd({ k, n: name, v }); return json({ ok: true });
    }
    if (url.pathname === "/paper" && req.method === "POST") { // 換報紙內容 (chair): today's paper again with other stories; sponsors stay on the front page
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); const day = this.stDay(Date.now() - 864e5);
      let got = await this.ctx.storage.get("paper:" + day); if (!got) got = await this.paper(day, false);
      await this.stSave(true); const st = (await this.ctx.storage.get("st:" + day)) || { c: {}, mx: {}, p: {} };
      const ev = (await this.ctx.storage.get("nw:" + day)) || [], t0 = Date.parse(day + "T00:00:00+08:00"), t1 = t0 + 864e5;
      const wishes = ((await this.ctx.storage.get("wishes")) || []).filter(w => w.at >= t0 && w.at < t1).map(w => ({ name: w.name, text: w.text }));
      const usedIn = got.used || [], recentIn = [...(got.recentIn || []), ...(got.kinds || [])].slice(-40);
      const p = buildPaper({ d: day, st, ev, wishes, used: usedIn, no: got.no, rev: (got.rev || 0) + 1, seed: (got.seed || 0) + 1, recent: recentIn }); p.usedIn = usedIn; p.recentIn = recentIn;
      await this.ctx.storage.put("paper:" + day, p); const meta = (await this.ctx.storage.get("paperMeta")) || { no: 0, used: [] }; meta.used = p.used; await this.ctx.storage.put("paperMeta", meta);
      return json({ ok: true, paper: p });
    }
    if (url.pathname === "/paper") { // yesterday's paper for everyone; ?live=1 (chair only) previews today's so far
      const live = url.searchParams.get("live") === "1"; if (live) { const auth = await this.checkKey(req); if (!auth.ok) return json(auth); }
      const day = live ? this.stDay() : this.stDay(Date.now() - 864e5); return json({ ok: true, paper: await this.paper(day, live) });
    }
    // 贊助: the chair records sponsors; they go on the front page. "now" re-issues yesterday's paper (the one everyone sees today), "next" goes in tomorrow's
    // 頭飾定位: the chair's own fitting of each hat (size, height, tilt…), the same for everyone
    if (url.pathname === "/ghq" && req.method === "POST") { /* (11/30) where 阿飄 stands and how he poses at each 靈異照片 spot — set by the chair */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {} const i = b.i | 0; if (i < 0 || i > 40 || !b.cfg || typeof b.cfg !== "object") return json({ ok: false });
      const o = {}; for (const k of ["x", "y", "z", "ry", "rx", "rz", "s", "aL", "aR", "fL", "fR", "v"]) { const n = Number(b.cfg[k]); if (Number.isFinite(n) && Math.abs(n) <= 720) o[k] = Math.round(n * 100) / 100; }
      const cur = (await this.ctx.storage.get("ghq")) || { cfg: {} }; cur.cfg[i] = o; cur.at = Date.now(); await this.ctx.storage.put("ghq", cur); return json({ ok: true });
    }
    if (url.pathname === "/hatfit" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {} const out = {}, F = b && b.fit && typeof b.fit === "object" ? b.fit : {};
      for (const [id, v] of Object.entries(F).slice(0, 400)) { if (!/^[a-z0-9_]{1,24}$/.test(id) || !v || typeof v !== "object") continue; const o = {};
        for (const k of ["w", "x", "y", "z", "rx", "ry", "rz", "zs", "xs", "ys", "es", "ex", "ey", "ez", "hc"]) /* (12/12 18:51 主委「帽子定位增加 特效大小 上下厚度」) */ { const n = Number(v[k]); if (Number.isFinite(n) && Math.abs(n) <= 10) o[k] = Math.round(n * 1000) / 1000; } out[id] = o; }
      await this.ctx.storage.put("hatfit", { fit: out, at: Date.now() }); return json({ ok: true });
    }
    // 榮譽功德榜: its own list, kept apart from the paper. Once the chair has opened the editor the early sponsors (built into the page) are
    // copied in ("seeded") so every line can be fixed; after that the page shows this list only. The chair adds, edits and removes lines.
    if (url.pathname === "/honor" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const H = (await this.ctx.storage.get("honor")) || [], seeded = !!(await this.ctx.storage.get("honorSeeded")), i = Math.floor(Number(b.i));
      const one = e => { const x = clean(e && e.x, 24), a = Math.max(0, Math.min(1e9, Math.floor(Number(e && e.a) || 0))); return { n: clean(e && e.n, 16), a, x, at: Date.now() }; };
      if (b.act === "seed" && !seeded) { const L = (Array.isArray(b.list) ? b.list : []).slice(0, 200).map(one).filter(e => e.n); H.unshift(...L); await this.ctx.storage.put("honorSeeded", true); }
      else if (b.act === "add") { const e = one(b); if (!e.n) return json({ ok: false, why: "name" }); H.push(e); }
      else if (b.act === "edit" && i >= 0 && i < H.length) { const e = one(b); if (!e.n) return json({ ok: false, why: "name" }); H[i] = { ...e, at: H[i].at || e.at }; }
      else if (b.act === "del" && i >= 0 && i < H.length) H.splice(i, 1);
      await this.ctx.storage.put("honor", H.slice(-600));
      return json({ ok: true, seeded: seeded || b.act === "seed", list: H.slice(-600).map(h => ({ n: h.n, a: h.a, x: h.x })) });
    }
    if (url.pathname === "/honor") return json({ ok: true, seeded: !!(await this.ctx.storage.get("honorSeeded")), list: ((await this.ctx.storage.get("honor")) || []).map(h => ({ n: h.n, a: h.a, x: h.x })) });
    // 閃退紀錄: pages report when their last visit was killed on screen (or a script error); the chair reads the list
    if (url.pathname === "/crash" && req.method === "POST") {
      const ip = clean(req.headers.get("cf-connecting-ip"), 64) || "?"; this.crLast = this.crLast || new Map(); const now = Date.now(); if (now - (this.crLast.get(ip) || 0) < 20000) return json({ ok: false, slow: true }); this.crLast.set(ip, now); if (this.crLast.size > 3000) this.crLast.clear();
      let b = {}; try { b = JSON.parse((await req.text()).slice(0, 4000)); } catch {} const S = v => clean(v, 160), N = v => Math.max(0, Math.min(1e6, Number(v) || 0));
      const e = { at: now, k: ["kill", "ctx", "ctxok", "err", "slow"].includes(b.k) /* (12/12: 卡住 notes were stored as 閃退 since 11/14) */ ? b.k : "kill", dev: S(b.dev).slice(0, 10), app: S(b.app).slice(0, 10), os: S(b.os).slice(0, 4), mem: N(b.mem), scr: S(b.scr).slice(0, 12), w: S(b.w).slice(0, 40), pos: S(b.pos).slice(0, 12), wx: S(b.wx).slice(0, 20), mini: b.mini ? 1 : 0, min: N(b.min), q: S(b.q).slice(0, 20), dres: N(b.dres), heap: N(b.heap), geo: N(b.geo), tex: N(b.tex), calls: N(b.calls), tmb: b.tmb == null ? null : Math.round(Number(b.tmb) || 0), bmb: b.bmb == null ? null : Math.round(Number(b.bmb) || 0), npc: N(b.npc), rem: N(b.rem), msg: clean(b.msg, 420) /* (11/27: room for which shader programs were new and why) */, at2: S(b.at2), err: (Array.isArray(b.err) ? b.err : []).slice(0, 2).map(S) };
      const L = (await this.ctx.storage.get("crashes")) || []; L.push(e); await this.ctx.storage.put("crashes", L.slice(-400)); return json({ ok: true });
    }
    if (url.pathname === "/crash") { const auth = await this.checkKey(req); if (!auth.ok) return json(auth); return json({ ok: true, list: ((await this.ctx.storage.get("crashes")) || []).slice(-400) }); }
    // 查取回碼 (chair): find a player's saved character by the name inside it, so the chair can tell them their 取回碼
    if (url.pathname === "/lookup") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      const q = String(url.searchParams.get("q") || "").normalize("NFKC").trim().toLowerCase().slice(0, 16), qc = q.toUpperCase().replace(/[^0-9A-Z]/g, "");
      if (!q) return json({ ok: false, why: "q" }); const out = []; let seen = 0;
      if (/^[0-9a-z]{10}$/.test(q)) { const owner = await this.ownerOfPid(q); const P = owner && await this.ctx.storage.get("P:" + owner); if (P) out.push({ n: snapInfo(P.snap).name || "(沒有名字)", code: P.code || "", at: P.at || 0, coins: snapInfo(P.snap).coins, id: P.pid || P.id || "", hist: histOf(P), snap: P.snap, u: owner }); } /* (12/9 玩家只給了 ID bfpqnw209c: 查取回碼 also takes the 10-letter player ID) */
      if (qc.length === 7) { const owner = await this.ctx.storage.get("C:" + qc); const P = owner && await this.ctx.storage.get("P:" + owner); if (P) { const d = snapInfo(P.snap); out.push({ n: d.name, code: P.code, at: P.at || 0, coins: d.coins, id: P.pid || P.id || "", hist: histOf(P), snap: P.snap, u: owner }); } }
      for (const [pk, P] of await this.ctx.storage.list({ prefix: "P:", limit: 20000 })) { seen++; if (!P || !P.snap || !P.code) continue; const d = snapInfo(P.snap); if (!d.name || !d.name.normalize("NFKC").toLowerCase().includes(q)) continue; if (out.some(o => o.code === P.code)) continue; out.push({ n: d.name, code: P.code, at: P.at || 0, coins: d.coins, id: P.pid || P.id || "", hist: histOf(P), snap: P.snap, u: pk.slice(2) }); }
      out.sort((a, b) => b.at - a.at); const top = out.slice(0, 40);
      for (const o of top) { try { const F = o.u && await this.ctx.storage.get("F:" + o.u); if (F && F.full && F.full.bag) { o.coins = Math.floor(Number(F.full.bag.coins) || 0); o.at = Math.max(o.at, F.at || 0); o.one = 1; } } catch {} delete o.u; } /* (the one save, when there is one: its 平安幣 are exact) */
      return json({ ok: true, seen, list: top });
    }
    if (url.pathname === "/lookup/watch" && req.method === "POST") { /* 異常偵測: the players on now (pids), or everyone a page at a time (after). Read only. */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const out = []; if (Array.isArray(b.pids)) { for (const q of b.pids.slice(0, 60)) { const pid = clean(q, 16).replace(/[^a-z0-9]/g, ""), ow = pid ? await this.ctx.storage.get("I:" + pid) : null; if (!ow) continue; const P = await this.ctx.storage.get("P:" + ow), F = await this.ctx.storage.get("F:" + ow); if (P && F && F.full) out.push({ ...watchBrief(P, F), id: pid }); } return json({ ok: true, list: out }); }
      const o = { prefix: "P:", limit: 40 }, after = String(b.after || ""); if (/^P:[a-f0-9]{1,40}$/.test(after)) o.startAfter = after; let last = "", n = 0;
      for (const [k, P] of await this.ctx.storage.list(o)) { n++; last = k; if (!P) continue; const F = await this.ctx.storage.get("F:" + k.slice(2)); if (F && F.full) out.push(watchBrief(P, F)); }
      return json({ ok: true, list: out, next: n === 40 ? last : "" });
    }
    if (url.pathname === "/lookup/codes") { /* every code kept for one character, newest first */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      const code = String(url.searchParams.get("code") || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7); const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : null; const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
      if (!P) return json({ ok: false }); const SH = (await this.ctx.storage.get("SH:" + owner)) || [];
      return json({ ok: true, list: [{ at: P.at || 0, snap: P.snap, now: 1 }].concat(SH.slice().reverse().map(h => ({ at: h.at, snap: h.snap }))) });
    }
    if (url.pathname === "/lookup/restorecode" && req.method === "POST") { /* the chair gives a character back what one of its kept codes holds: the device applies it on its next start */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const code = String(b.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7), snap = String(b.snap || ""); const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : null; const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
      if (!P || !/^MZ-[A-Za-z0-9_-]{10,3000}$/.test(snap)) return json({ ok: false }); const SH = (await this.ctx.storage.get("SH:" + owner)) || [];
      if (snap !== P.snap && !SH.some(h => h.snap === snap)) return json({ ok: false, why: "not kept" });
      const F = await this.ctx.storage.get("F:" + owner); const now = Date.now();
      if (F && F.full) { const kk = (P.fk | 0) % 12; await this.ctx.storage.put("FH:" + owner + ":" + kk, F); P.fh = (Array.isArray(P.fh) ? P.fh : []).filter(h => h.k !== kk).concat([{ at: F.at || 0, c: Math.floor(Number(F.full.bag && F.full.bag.coins) || 0), k: kk, saved: now, why: "restore" }]).slice(-12); P.fk = kk + 1; }
      await this.ctx.storage.put("F:" + owner, b.fresh ? { full: null, at: now, play: now, pend: snap, pfresh: 1 } : { full: F ? F.full : null, at: now, play: now, pend: snap }); P.sid = "restored"; /* (12/14 fresh: the current bag was someone else's — start from only this code) */ await this.ctx.storage.put("P:" + owner, P); return json({ ok: true });
    }
    if (url.pathname === "/lookup/pcats" && req.method === "POST") { /* (12/12 15:06 主委「可以直接點玩家 幫他加貓嗎」): a player's cats — in his save now, and in his earlier saves but gone now — for 🐈 送貓 on his card */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const to = clean(b.to, 16).replace(/[^a-z0-9]/g, ""), owner = to ? await this.ctx.storage.get("I:" + to) : null; if (!owner) return json({ ok: false, nouser: true });
      const S = await catSavesOf(this.ctx.storage, owner), brief = p => ({ sd: p.sd | 0, nm: clean(p.nm, 8), t: p.t | 0, away: !!p.away, vet: !!p.vet, sick: !!p.sick, home: !!p.home });
      const now = catListOf(S.cur && S.cur.full && S.cur.full.bag).map(brief), seen = new Set(now.map(p => p.sd)), old = [];
      for (const h of S.hist) for (const p of catListOf(h.full.bag)) { const c = brief(p); if (seen.has(c.sd)) continue; seen.add(c.sd); old.push({ ...c, at: h.at }); }
      return json({ ok: true, now, old: old.slice(0, 12) });
    }
    if (url.pathname === "/lookup/givecat" && req.method === "POST") { /* (11/23 玩家的貓「五花肉」不見了): the cat from an earlier save is put back into the save in use, nothing else changes */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const code = String(b.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7), k = Math.floor(Number(b.k)); const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : null; const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
      if (!P || !(k >= 0 && k < 12 || k === 99)) return json({ ok: false }); const H = await this.ctx.storage.get(k === 99 ? "F0:" + owner : "FH:" + owner + ":" + k); const pet = catOfSave(H && H.full && H.full.bag, b.sd); if (!pet) return json({ ok: false, why: "no cat" });
      const F = await this.ctx.storage.get("F:" + owner); if (!F || !F.full || !F.full.bag) return json({ ok: false, why: "no save" });
      if (!catPutBack(F.full.bag, pet, Date.now())) return json({ ok: false, why: "full" });
      await this.ctx.storage.put("F:" + owner, F); P.sid = "restored"; await this.ctx.storage.put("P:" + owner, P); return json({ ok: true, nm: pet.nm || "" });
    }
    if (url.pathname === "/lookup/sponsor" && req.method === "POST") { /* (11/29) the chair gives (on:1) or takes back (on:0) the 「贊助者」 title: bag.lf.spn; given = worn at once (ttlX 51) */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const code = String(b.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7), pid = String(b.pid || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16), on = b.on ? 1 : 0; const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : pid ? await this.ownerOfPid(pid) : null; /* (11/29: pid = the player ID from 線上玩家) */ const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
      if (!P) return json({ ok: false, why: owner ? "noP" : "nouser" }); const F = await this.ctx.storage.get("F:" + owner); if (!F || !F.full || !F.full.bag) return json({ ok: false, why: "no save" });
      const bg = F.full.bag; if (!bg.lf || typeof bg.lf !== "object") bg.lf = {}; if (on) { bg.lf.spn = 1; bg.ttlX = 51; bg.ttlOff = 0; } else { delete bg.lf.spn; if (bg.ttlX === 51) bg.ttlX = 0; }
      await this.ctx.storage.put("F:" + owner, F); P.sid = "restored"; await this.ctx.storage.put("P:" + owner, P); return json({ ok: true, spn: on });
    }
    if (url.pathname === "/lookup/enmax" && req.method === "POST") { /* (11/29) the chair raises (or lowers) a player's 體力上限 by any amount: bag.lf.enX in the save in use */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const code = String(b.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7), pid = String(b.pid || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16), add = Math.trunc(Number(b.add) || 0); const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : pid ? await this.ownerOfPid(pid) : null; const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
      if (!P || Math.abs(add) > 99999) return json({ ok: false, why: !owner ? "nouser" : "noP" }); const F = await this.ctx.storage.get("F:" + owner); if (!F || !F.full || !F.full.bag) return json({ ok: false, why: "no save" });
      const bg = F.full.bag; if (!add) { const lf = bg.lf || {}; return json({ ok: true, peek: 1, en: Math.round(Number(bg.en) || 0), enX: lf.enX | 0, dht: lf.dht | 0, max: 100 + Math.min(100, lf.dht | 0) + (lf.enX | 0), spn: lf.spn ? 1 : 0 }); } /* (11/29: add 0 = just look — 線上玩家 shows it before the chair decides) */ if (!bg.lf || typeof bg.lf !== "object") bg.lf = {}; bg.lf.enX = Math.max(0, Math.min(999999, (bg.lf.enX | 0) + add));
      await this.ctx.storage.put("F:" + owner, F); P.sid = "restored"; await this.ctx.storage.put("P:" + owner, P); return json({ ok: true, enX: bg.lf.enX, max: 100 + Math.min(100, bg.lf.dht | 0) + bg.lf.enX });
    }
    if (url.pathname === "/lookup/wipe" && req.method === "POST") { /* (12/14 15:37 主委「就沒有清空後用這份重來阿」: 玩家喜的小妹的號 had its bag overwritten by another character and no clean earlier save — the chair empties it: name, look and 平安幣 stay, bag / book / quests start again. The current save is kept among the old ones.) */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const code = String(b.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7); const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : null; const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
      if (!P) return json({ ok: false }); const F = await this.ctx.storage.get("F:" + owner); if (!F || !F.full || !F.full.me) return json({ ok: false, why: "no save" }); const now = Date.now();
      const kk = (P.fk | 0) % 12; await this.ctx.storage.put("FH:" + owner + ":" + kk, F); P.fh = (Array.isArray(P.fh) ? P.fh : []).filter(h => h.k !== kk).concat([{ at: F.at || 0, c: Math.floor(Number(F.full.bag && F.full.bag.coins) || 0), k: kk, saved: now, why: "wipe" }]).slice(-12); P.fk = kk + 1;
      const me = { name: F.full.me.name, look: F.full.me.look, no: F.full.me.no }, coins = Math.max(0, Math.floor(Number(F.full.bag && F.full.bag.coins) || 0));
      await this.ctx.storage.put("F:" + owner, { full: { bag: { coins, day: "", items: {}, poems: [] }, me }, at: now, play: now }); P.sid = "restored"; await this.ctx.storage.put("P:" + owner, P); return json({ ok: true, coins });
    }
    if (url.pathname === "/lookup/restore" && req.method === "POST") { /* the chair brings an earlier save back: it becomes the character's one save (the current one is kept among the old ones); a device that is open is stopped and reloads it */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const code = String(b.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7), k = Math.floor(Number(b.k)); const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : null; const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
      if (!P || !(k >= 0 && k < 12 || k === 99 || k === 100 && b.peek)) return json({ ok: false }); const H = await this.ctx.storage.get(k === 100 ? "F:" + owner : k === 99 ? "F0:" + owner : "FH:" + owner + ":" + k); if (!H || !H.full) return json({ ok: false, none: 1 });
      if (b.peek) return json({ ok: true, name: (H.full.me && H.full.me.name) || "", at: H.at || 0, bag: H.full.bag || {} }); /* (the chair looks inside a save — k 100 is the one in use now) */ /* (the chair looks inside an earlier save first) */
      const F = await this.ctx.storage.get("F:" + owner); const now = Date.now();
      if (F && F.full) { const kk = (P.fk | 0) % 12; await this.ctx.storage.put("FH:" + owner + ":" + kk, F); P.fh = (Array.isArray(P.fh) ? P.fh : []).filter(h => h.k !== kk).concat([{ at: F.at || 0, c: Math.floor(Number(F.full.bag && F.full.bag.coins) || 0), k: kk, saved: now, why: "restore" }]).slice(-12); P.fk = kk + 1; }
      await this.ctx.storage.put("F:" + owner, { full: H.full, at: now, play: now }); P.sid = "restored"; await this.ctx.storage.put("P:" + owner, P); return json({ ok: true });
    }
    if (url.pathname === "/hatfit") return json((await this.ctx.storage.get("hatfit")) || { fit: {}, at: 0 });
    if (url.pathname === "/ghq") return json((await this.ctx.storage.get("ghq")) || { cfg: {}, at: 0 });
    if (url.pathname === "/sponsor") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      const yday = this.stDay(Date.now() - 864e5), today = this.stDay(), pday = this.stDay(Date.now() - 2 * 864e5);
      /* re-issue: the new paper is built first and then swapped in, so a player opening the paper meanwhile never finds it missing (and never starts a
         second numbered paper); if building it fails the sponsor is still saved and the old paper stays */
      const reissue = async day => { try { const got = await this.ctx.storage.get("paper:" + day); if (!got) return; await this.stSave(true); const st = (await this.ctx.storage.get("st:" + day)) || { c: {}, mx: {}, p: {} };
        const ev = (await this.ctx.storage.get("nw:" + day)) || [], t0 = Date.parse(day + "T00:00:00+08:00"), t1 = t0 + 864e5;
        const wishes = ((await this.ctx.storage.get("wishes")) || []).filter(w => w.at >= t0 && w.at < t1).map(w => ({ name: w.name, text: w.text }));
        const p = buildPaper({ d: day, st, ev, wishes, used: got.usedIn || got.used, no: got.no, rev: (got.rev || 0) + 1, seed: got.seed || 0, recent: got.recentIn || [] }); p.usedIn = got.usedIn || got.used; p.recentIn = got.recentIn || []; await this.ctx.storage.put("paper:" + day, p); } catch (e) { this.spErr = String(e && e.message || e).slice(0, 120); } };
      if (req.method === "POST") {
        let b = {}; try { b = await req.json(); } catch {}
        const day = b.when === "next" || b.day === today ? today : yday, key = "nw:" + day, L = (await this.ctx.storage.get(key)) || [];
        if (b.act === "add") {
          const add = (Array.isArray(b.list) ? b.list : []).slice(0, 20).map(e => ({ k: "sponsor", n: clean(e && e.n, 16), x: clean(e && e.x, 24), m: clean(e && e.m, 40), at: Date.now() })).filter(e => e.n);
          if (!add.length) return json({ ok: false }); L.push(...add); await this.ctx.storage.put(key, L);
          /* and onto the 榮譽功德榜 (the same name is added up on the wall). Removing a paper entry later does not touch the wall: the chair edits that in 榮譽功德榜. */
          if (!b.noHonor) { /* (the chair can tick 「不加進榮譽功德榜」 when the amount is already on the wall) */ const H = (await this.ctx.storage.get("honor")) || []; for (const e of add) { const dg = String(e.x).replace(/[,，]/g, "").match(/\d+/); H.push({ n: e.n, a: dg ? Number(dg[0]) : 0, x: dg ? "" : e.x, at: e.at }); } await this.ctx.storage.put("honor", H.slice(-600)); }
          const days = (await this.ctx.storage.get("nwDays")) || []; if (!days.includes(day)) { days.push(day); await this.ctx.storage.put("nwDays", days); }
        } else if (b.act === "copy") { /* one already in today's paper is put in tomorrow's as well (the 榮譽功德榜 is not touched) */
          const Y = (await this.ctx.storage.get("nw:" + yday)) || []; let n = -1, got = null; const i = Math.floor(Number(b.i)); for (const e of Y) { if (e.k !== "sponsor") continue; n++; if (n === i) { got = e; break; } }
          if (!got) return json({ ok: false }); const T = (await this.ctx.storage.get("nw:" + today)) || []; T.push({ ...got, at: Date.now() }); await this.ctx.storage.put("nw:" + today, T);
          const days = (await this.ctx.storage.get("nwDays")) || []; if (!days.includes(today)) { days.push(today); await this.ctx.storage.put("nwDays", days); }
          const list = async d => ((await this.ctx.storage.get("nw:" + d)) || []).filter(e => e.k === "sponsor").map(e => ({ n: e.n, x: e.x, m: e.m }));
          return json({ ok: true, yday, today, now: await list(yday), next: await list(today), prev: await list(pday) });
        } else if (b.act === "move") { /* a sponsor that went into the paper before (the one that has already been replaced) is moved into today's paper; the 榮譽功德榜 is not touched */
          const from = b.from === "next" ? today : pday; /* (from tomorrow's paper too: entered just after midnight, wanted in today's) */ const P = (await this.ctx.storage.get("nw:" + from)) || []; let n = -1, got = null; const i = Math.floor(Number(b.i)); const keep = P.filter(e => { if (e.k !== "sponsor") return true; n++; if (n === i) { got = e; return false; } return true; });
          if (!got) return json({ ok: false }); await this.ctx.storage.put("nw:" + from, keep); const Y = (await this.ctx.storage.get("nw:" + yday)) || []; Y.push({ ...got, at: Date.now() }); await this.ctx.storage.put("nw:" + yday, Y);
          this.spErr = ""; await reissue(yday); const list = async d => ((await this.ctx.storage.get("nw:" + d)) || []).filter(e => e.k === "sponsor").map(e => ({ n: e.n, x: e.x, m: e.m }));
          return json({ ok: true, yday, today, now: await list(yday), next: await list(today), prev: await list(pday), paperErr: this.spErr || undefined });
        } else if (b.act === "del") {
          let n = -1; const i = Math.floor(Number(b.i)); const keep = L.filter(e => { if (e.k !== "sponsor") return true; n++; if (n === i) return false; return true; }); await this.ctx.storage.put(key, keep);
        } else return json({ ok: false });
        this.spErr = ""; if (day === yday) await reissue(yday);
      }
      const list = async d => ((await this.ctx.storage.get("nw:" + d)) || []).filter(e => e.k === "sponsor").map(e => ({ n: e.n, x: e.x, m: e.m }));
      const pe = this.spErr || undefined; this.spErr = ""; return json({ ok: true, yday, today, now: await list(yday), next: await list(today), prev: await list(pday), paperErr: pe });
    }
    if (url.pathname === "/stat") {
      if (req.method === "POST") {
        let b = {}; try { b = await req.json(); } catch {}
        const id = String(b.id || "").slice(0, 16); this.stLast = this.stLast || new Map(); const now = Date.now();
        if (id && now - (this.stLast.get(id) || 0) < 20000) return json({ ok: false, slow: true }); if (id) this.stLast.set(id, now); if (this.stLast.size > 5000) this.stLast.clear();
        const c = {}; Object.entries(b.c || {}).slice(0, 40).forEach(([k, v]) => { c[k] = v; }); if (id) await this.stPlayer(id, clean(b.name, 10), c); await this.stAdd(c, 200);
        for (const [k, v] of Object.entries(b.m || {}).slice(0, 30)) if (/^(sp|s\d\d)$/.test(k)) await this.stMax(k, Math.max(0, Math.min(2000, Math.floor(Number(v) || 0)))); /* what the players saw on screen (real + fake), for the paper */
        return json({ ok: true });
      }
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      await this.stSave(true); const days = ((await this.ctx.storage.get("stDays")) || []).slice(-14), today = await this.stGet();
      const list = []; for (const d of days) list.push(d === today.day ? today : ((await this.ctx.storage.get("st:" + d)) || { day: d, c: {}, mx: {} }));
      if (!days.includes(today.day)) list.push(today);
      const t0 = Date.parse(today.day + "T00:00:00+08:00"), ws = ((await this.ctx.storage.get("wishes")) || []).filter(w => w.at >= t0);
      const uniq = {}; for (const e of Object.values(today.p || {})) for (const [k, v] of Object.entries(e.c || {})) if (v > 0) uniq[k] = (uniq[k] || 0) + 1; /* how many different players did each thing today */
      return json({ ok: true, days: list, uniq, wishesToday: ws.length, wishSample: ws.slice(0, 8).map(w => w.text) });
    }
    // 煙火編排器: the chair's own shows. Anyone can read them (every phone needs the show to draw it); saving and deleting need the key.
    // Each: { id, name, song (0–3), len, n, ev: [{ t, ty, x, y, s, c? }] } at "fwc:<id>", with a short list at "fwcList" (20 shows at most).
    // 天氣: the chair can set one for everyone for a while (the page otherwise follows its own clock-based timetable)
    if (url.pathname === "/weather") {
      if (req.method === "POST") {
        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
        let b = {}; try { b = await req.json(); } catch {}
        const k = ["clear", "cloudy", "windy", "rain", "storm", "snow", "blizzard"].includes(b.w) ? b.w : "", until = k ? Date.now() + Math.max(1, Math.min(120, Number(b.min) || 20)) * 60000 : 0;
        await this.ctx.storage.put("wx", { w: k, until });
        await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/wx", { method: "POST", body: JSON.stringify({ w: k, until }) }).catch(() => {})));
        return json({ ok: true, w: k, until });
      }
      const wx = (await this.ctx.storage.get("wx")) || { w: "", until: 0 }; return json(wx.until > Date.now() ? wx : { w: "", until: 0 });
    }
    // 活動 (11/25 主委「我能製作昆蟲 釣魚熱門時間 製作挖掘地洞 我要做活動用」): the chair's events for everyone. Anyone reads; changes need the key.
    // { fish: until, bug: { until, ids }, dig: until, drops: [{ id, k: "bug"|"dig", b, n, x, z, until }] }
    /* 聊天室 (11/26 主委「像 RO 的聊天室 可以打標題 開聊天室 玩家可以點擊加入 主委斷線上線也可以看紀錄」): one room at a time, opened and
       closed by the chair; anyone can join, talk and read what was said (the latest 999 public lines survive reconnects) */
    if (url.pathname === "/croom") {
      // Resolve request I/O before loading the room. Never hold an old snapshot across network awaits.
      const limit = 999;
      let b = {};
      if (req.method === "POST") { try { b = (await req.json()) || {}; } catch {} }
      const op = String(b.op || "");
      let special = 0;
      if (op === "open" || op === "close") { const auth = await this.checkKey(req); if (!auth.ok) return json(auth); }
      if (op === "say") {
        if (b.sp && (await this.checkKey(req)).ok) special = 1;
        if (!this.gib) this.gib = (await this.ctx.storage.get("gib")) || {};
      }
      const CR = (await this.ctx.storage.get("cr")) || { title: "", open: 0, at: 0, msgs: [], mem: [] };
      // Number the existing history in place. A clear also advances the cursor, even for an empty room.
      if (!Number.isSafeInteger(CR.seq)) {
        CR.seq = 0;
        for (const m of CR.msgs) m.seq = ++CR.seq;
      }
      const append = lines => {
        for (const m of lines) { m.seq = ++CR.seq; CR.msgs.push(m); }
        if (CR.msgs.length > limit) CR.msgs.splice(0, CR.msgs.length - limit);
      };
      const history = () => {
        if (url.searchParams.get("meta") === "1") return {};
        const after = Number(url.searchParams.get("after") || -1);
        const start = CR.seq - CR.msgs.length;
        // Older clients and clients that missed a clear or a full window get a fresh snapshot.
        if (Number.isSafeInteger(after) && after >= start && after <= CR.seq)
          return { seq: CR.seq, after, msgs: CR.msgs.slice(after - start) };
        return { seq: CR.seq, msgs: CR.msgs };
      };
      /* (12/3 主委「全服都看的到 之後不用我開 聊天室會一直開著大家隨時都能聊」): the room replaces the old chat — always open, for the whole server */
      if (!CR.open || !CR.title) { CR.open = 1; CR.title = CR.title || "天后宮聊天室"; CR.at = CR.at || Date.now(); }
      const pub = () => ({ title: CR.title, open: CR.open, at: CR.at, clearSeq: CR.clearSeq || 0, mem: CR.mem.map(m => m.n).concat((CR.bots || []).filter(x => x.until > Date.now()).map(x => x.n)) }); /* (the demo pilgrims in the room are listed with everyone else) */
      const all = (m) => Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/hb", { method: "POST", body: JSON.stringify(m) }).catch(() => {})));
      { /* (12/10 20:36 主委「假人要有1/3 在聊天室 並且輪流換人 在聊天室的假人 每個平均3-5小時會說一次快捷鍵的話」): a third of the demo
           pilgrims are in the room (the pages tell the server how many there are, ft); each stays 1–4 hours and is then replaced by another;
           each has its own pace (3–5 hours on average between lines) and now and then says one of the quick phrases */
        const tn = Date.now(), H = 3600e3, R = (a, b) => a + Math.random() * (b - a), ex = m => Math.max(20 * 60e3, -Math.log(1 - Math.random()) * m);
        let ft = url.searchParams.has("ft") ? Number(url.searchParams.get("ft")) : NaN; if (!Number.isFinite(ft) && b.ft != null) ft = Number(b.ft); if (Number.isFinite(ft) && ft >= 0) CR.ft = Math.min(400, Math.round(ft));
        const K = Math.max(0, Math.min(80, Math.round((CR.ft == null ? 150 : CR.ft) / 3))); let B = (CR.bots || []).filter(x => x.until > tn), ch = B.length !== (CR.bots || []).length; delete CR.botNext;
        if (B.length > K) { B.sort((a, b) => a.until - b.until); B = B.slice(B.length - K); ch = true; }
        while (B.length < K) { let n = botName(), k = 0; while (B.some(x => x.n === n) && k++ < 8) n = botName(); const m = R(3, 5) * H; B.push({ n, m, until: tn + R(1, 4) * H, next: tn + ex(m) }); ch = true; }
        const said = []; for (const x of B) if (x.next <= tn) { if (tn - x.next < 15 * 60e3) said.push({ n: x.n, t: CR_PHRASES[Math.floor(Math.random() * CR_PHRASES.length)], at: tn, sp: 0, id: "", bot: 1 }); x.next = tn + ex(x.m); ch = true; }
        CR.bots = B; append(said);
        if (ch) await this.ctx.storage.put("cr", CR);
        if (said.length) this.ctx.waitUntil(Promise.all(said.map(m => all({ t: "crmsg", m })))); }
      if (req.method !== "POST") return json({ ok: true, cr: pub(), ...history() });
      const now = Date.now();
      CR.mem = (CR.mem || []).filter(m => now - m.at < 30 * 60e3);
      if (op === "open" || op === "close") {
        if (op === "open") { const t = String(b.title || "").replace(/[<>]/g, "").slice(0, 24).trim(); if (!t) return json({ ok: false }); Object.assign(CR, { title: t, open: 1, at: now }); }
        if (op === "close" || b.keep === false) { CR.msgs = []; CR.clearSeq = ++CR.seq; } /* 「close」 only clears the lines */
        await this.ctx.storage.put("cr", CR); await all({ t: "croom", cr: pub() }); return json({ ok: true, cr: pub() }); }
      if (!CR.open) return json({ ok: false, closed: true });
      const n = String(b.n || "").replace(/[<>]/g, "").slice(0, 16) || "香客", id = String(b.id || "").replace(/[^a-z0-9]/g, "").slice(0, 16);
      if (op === "join" || op === "leave") { CR.mem = CR.mem.filter(m => m.id !== id); if (op === "join") CR.mem.push({ id, n, at: now }); CR.mem = CR.mem.slice(-60); await this.ctx.storage.put("cr", CR); await all({ t: "croom", cr: pub() }); return json({ ok: true, cr: pub(), ...history() }); }
      if (op === "say") { let t = String(b.t || "").replace(/[<>]/g, "").slice(0, 120).trim(); if (!t) return json({ ok: false });
        { if (this.gib[id] && !GIB_L.includes(t)) t = GIB_L[(Math.random() * GIB_L.length) | 0]; } /* (語無倫次: even an old page cannot get his own words into the chat room) */
        this.crLast = this.crLast || new Map(); if (now - (this.crLast.get(id) || 0) < 900) return json({ ok: false, slow: true }); this.crLast.set(id, now);
        const m = { n, t, at: now, sp: special, id: String(id || "").slice(0, 16) }; /* (id: the speaker gets a bubble over the head, 12/3) */ append([m]); const me = CR.mem.find(q => q.id === id); if (me) me.at = now;
        await this.ctx.storage.put("cr", CR); await all({ t: "crmsg", m }); return json({ ok: true }); }
      return json({ ok: false });
    }
    /* 主委拉人 (11/26): the chair takes a player along behind them (on) or lets them go (off) — sent to that one player wherever they are */
    if (url.pathname === "/pull" && req.method === "POST") { const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {} const to = String(b.to || "").replace(/[^a-z0-9]/g, "").slice(0, 16); if (!to) return json({ ok: false });
      const m = { t: "pull", on: b.on ? 1 : 0, by: String(b.by || "").replace(/[^a-z0-9]/g, "").slice(0, 16), slot: Math.max(0, Math.min(20, b.slot | 0)), ah: String(b.ah || "").replace(/[^a-z0-9]/g, "").slice(0, 16), x: +b.x || 0, z: +b.z || 0, sm: b.sm ? 1 : 0, fz: b.fz == null ? -1 : (b.fz ? 1 : 0), mo: b.mo == null ? -1 : Math.max(0, Math.min(9999, /* (12/9: 1000+ furniture, 5000+ fish) */ b.mo | 0)), sz: b.sz == null ? -1 : Math.max(30, Math.min(3200, b.sz | 0)) /* (12/12 變巨人: size in %) */ }; /* (mo: 變身 0 人 1 狗屎 2 冰淇淋便便 3 肉粽, 12/9) */ /* (fz: 定身 on/off, 12/3) */ /* (sm: 召喚 — come to the chair once, 12/3) */
      const ns = await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/h1", { method: "POST", body: JSON.stringify({ to, m }) }).then(r => r.text()).then(t => parseInt(t, 10) || 0).catch(() => 0))); return json({ ok: true, n: ns.reduce((a, b) => a + b, 0) }); } /* (n: how many open pages got it — 0 means that player is offline) */
    /* 密語 (12/3 主委「密語只有該玩家看的到 他也能點密語對我私密回覆」): the chair whispers to one player; that player may answer the chair who whispered to them (for 6 hours) */
    if (url.pathname === "/wsp" && req.method === "POST") { let b = {}; try { b = await req.json(); } catch {}
      const clean = v => String(v || "").replace(/[^a-z0-9]/g, "").slice(0, 16), to = clean(b.to), from = clean(b.from), now = Date.now(); const t = String(b.t || "").replace(/[<>]/g, "").slice(0, 200).trim(); if (!to || !from || !t) return json({ ok: false });
      this.wspLast = this.wspLast || new Map(); if (now - (this.wspLast.get(from) || 0) < 1500) return json({ ok: false, slow: true }); this.wspLast.set(from, now);
      let sp = 0; if (req.headers.get("x-key")) { const auth = await this.checkKey(req); if (!auth.ok) return json(auth); sp = 1; }
      if (sp) await this.ctx.storage.put("wsp:" + to, { c: from, at: now });
      else { const w = await this.ctx.storage.get("wsp:" + from); if (!w || w.c !== to || now - w.at > 6 * 3600e3) return json({ ok: false, noreply: true }); }
      const m = { t: "wsp", from, n: String(b.n || "").replace(/[<>]/g, "").slice(0, 16) || "香客", sp, at: now, x: t }; /* (x: the words — t is the message kind) */
      const ns = await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/h1", { method: "POST", body: JSON.stringify({ to, m }) }).then(r => r.text()).then(v => parseInt(v, 10) || 0).catch(() => 0)));
      return json({ ok: true, n: ns.reduce((a, c) => a + c, 0) }); }
    if (url.pathname === "/reload" && req.method === "POST") { /* (12/14 21:19 主委「增加一個倒數一分鐘 讓大家都重新啟動更新的功能」): every page shows a 60-second countdown, saves, and reloads */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const m = b.off ? { t: "reload", off: 1 } : { t: "reload", at: Date.now() + 60000 };
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/hb", { method: "POST", body: JSON.stringify(m) }).catch(() => {})));
      return json({ ok: true, at: m.at || 0 });
    }
    if (url.pathname === "/race") { /* (12/14 跑步大賽) the chair opens a race (3 minutes to sign up) or calls it off */
      if (req.method !== "POST") { const rc = await this.ctx.storage.get("race"); return json({ ok: true, race: rc && Date.now() < (rc.until || rc.start + 420000) ? rc : null }); }
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth); let b = {}; try { b = await req.json(); } catch {}
      const now = Date.now(); let rc;
      if (b.off) { rc = Object.assign({}, (await this.ctx.storage.get("race")) || {}, { off: 1 }); }
      else { const wait = Math.max(30, Math.min(600, Number(b.wait) || 180)); rc = { id: Math.random().toString(36).slice(2, 10), game: GAMES.includes(b.game) ? b.game : "race", topic: clean(b.topic, 20), start: now + wait * 1000, seed: (Math.random() * 4294967295) >>> 0, cl: Array.isArray(b.cl) ? b.cl.slice(0, 20).map(v => v | 0) : [], ce: Array.isArray(b.ce) ? b.ce.slice(0, 4).map(v => typeof v === "string" ? v.slice(0, 24) : 0) : [], off: 0, np: b.np ? 1 : 0 }; /* (12/15 主委「無獎品獎牌的版本」: np = 友誼賽) */
        /* (12/15 主委「組合賽 三關一組 跟五關一組 跟全部小遊戲」: cb = the stages, each with its own start (offsets worked out by the page from each game's length) */
        if (Array.isArray(b.cb) && b.cb.length >= 2) { let last = -1; const cb = []; for (const q of b.cb.slice(0, 20)) { const o = Math.max(0, Math.min(7200e3, Number(q && q.o) || 0)), g = q && GAMES.includes(q.g) ? q.g : null; if (!g || o <= last) continue; last = o; cb.push({ g, s: rc.start + o, seed: (Math.random() * 4294967295) >>> 0 }); } if (cb.length >= 2) { rc.cb = cb; rc.game = cb[0].g; rc.until = cb[cb.length - 1].s + 480000; } } } /* (cl / ce: the chair's own look and headpiece — 12/14 20:52 主委「主委用這個造型」 for the 巨大主委 item) */
      await this.ctx.storage.put("race", rc);
      const body = JSON.stringify(rc);
      await this.env.HALL.get(this.env.HALL.idFromName("race")).fetch("https://hall/rset", { method: "POST", body }).catch(() => {});
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/raceb", { method: "POST", body }).catch(() => {})));
      return json({ ok: true, race: rc });
    }
    if (url.pathname === "/evt") {
      if (req.method === "POST") {
        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
        let b = {}; try { b = await req.json(); } catch {}
        const e = await this.evtDo(b); if (!e) return json({ ok: false });
        return json({ ok: true, e });
      }
      return json(evtClean(await this.ctx.storage.get("evt")));
    }
    if (url.pathname === "/fwc") {
      if (req.method === "POST") {
        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
        let b = {}; try { b = await req.json(); } catch {}
        const list = (await this.ctx.storage.get("fwcList")) || [];
        if (b.del) { const id = String(b.del).replace(/[^a-z0-9]/g, "").slice(0, 12); await this.ctx.storage.delete("fwc:" + id); const keep = list.filter(e => e.id !== id); await this.ctx.storage.put("fwcList", keep); return json({ ok: true, items: keep }); }
        const sh = b.show || {}, LENS = [218, 97, 126, 186], song = LENS[sh.song | 0] ? sh.song | 0 : 0;
        const TY = /^(peony|chrys|willow|kamuro|kamuroPink|senrin|crossette|palm|fourcolor|multi|rainbow|tail|meteor|glitter|crackle|strobe|twinkle|bees|silkfall|giant|giantcc|giantduo|giantwillow|god|mine|fan|fanjet|wheel|skyline|spiral)$/, HEX = /^#[0-9a-f]{6}$/i;
        const num = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v * 100) / 100)) : lo; };
        const ev = (Array.isArray(sh.ev) ? sh.ev : []).slice(0, 900).filter(e => e && TY.test(e.ty)).map(e => { const o = { t: num(e.t, 0, LENS[song]), ty: e.ty, x: num(e.x, -60, 60), y: num(e.y, 0, 95), s: num(e.s, 0, 3) | 0 }; if (Array.isArray(e.c) && e.c.length === 2 && e.c.every(h => HEX.test(h))) o.c = [e.c[0], e.c[1]]; return o; }).sort((a, b) => a.t - b.t);
        if (!ev.length) return json({ ok: false, empty: true });
        let id = String(sh.id || "").replace(/[^a-z0-9]/g, "").slice(0, 12); if (!id) id = Math.random().toString(36).slice(2, 10);
        if (!list.some(e => e.id === id) && list.length >= 20) return json({ ok: false, full: true });
        const show = { id, name: clean(sh.name, 12) || "我的煙火", song, len: LENS[song], n: ev.length, ev, at: Date.now() };
        await this.ctx.storage.put("fwc:" + id, show); const keep = [{ id, name: show.name, song, len: show.len, n: show.n, at: show.at }, ...list.filter(e => e.id !== id)];
        await this.ctx.storage.put("fwcList", keep); return json({ ok: true, id, items: keep });
      }
      const id = url.searchParams.get("id"); if (id) { const show = await this.ctx.storage.get("fwc:" + String(id).replace(/[^a-z0-9]/g, "").slice(0, 12)); return json({ ok: !!show, show: show || null }); }
      return json({ ok: true, items: (await this.ctx.storage.get("fwcList")) || [] });
    }
    if (url.pathname === "/schedule") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      if (req.method === "POST") {
        let b = {}; try { b = await req.json(); } catch {} const now = Date.now();
        const ok = e => e && e.at > now - 60000 && e.at < now + 31 * 86400000; let list;
        /* (12/28 14:16 主委「定時贈送」): the page says only which lines it added and which it deleted, so a second device (or the festival fireworks, which add their own lines) with an older copy of the list cannot wipe out what the chair set on the first */
        if (Array.isArray(b.add) || Array.isArray(b.del)) { const del = new Set((Array.isArray(b.del) ? b.del : []).map(String)), cur = ((await this.ctx.storage.get("sched")) || []).filter(e => !del.has(e.id)), add = (Array.isArray(b.add) ? b.add : []).slice(0, SCHED_MAX).map(schedClean).filter(ok).filter(e => !cur.some(q => q.id === e.id));
          if (cur.length + add.length > SCHED_MAX) return json({ ok: false, full: true }); if ((Array.isArray(b.add) ? b.add : []).length && !add.length) return json({ ok: false, bad: true }); list = cur.concat(add).sort((a, b) => a.at - b.at); }
        else list = (Array.isArray(b.items) ? b.items : []).slice(0, SCHED_MAX).map(schedClean).filter(ok);
        await this.ctx.storage.put("sched", list); await this.schedArm(list); return json({ ok: true, items: list });
      }
      return json({ ok: true, items: (await this.ctx.storage.get("sched")) || [] });
    }
    // 聯絡作者: private messages. Reading needs the ADMIN_KEY secret (set in the Cloudflare dashboard, never in this public repo);
    // wrong keys are limited to 10 per day so the short code cannot be guessed.
    if (url.pathname === "/msg" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch {}
      const text = String(b.text || "").replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, 500), name = clean(b.name, 16) || "香客", id = clean(b.id, 16);
      const hasImg = Array.isArray(b.imgs) && b.imgs.length > 0;
      if ((!text && !hasImg) || (text && addsLine(text))) return json({ ok: false, line: !!text && addsLine(text) });
      this.lastMsg = this.lastMsg || new Map(); const now = Date.now(); const key = id || req.headers.get("cf-connecting-ip") || "?";
      if (now - (this.lastMsg.get(key) || 0) < 30000) return json({ ok: false, slow: true }); this.lastMsg.set(key, now);
      /* (12/2 主委「讓玩家聯絡我可以加上圖片」): up to 3 JPEGs (made small on the phone), each kept under its own key; at most 9 pictures a day per player */
      const imgs = (Array.isArray(b.imgs) ? b.imgs : []).filter(d => typeof d === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d) && d.length <= 600000).slice(0, 3);
      if (imgs.length) { const day = new Date(now + 288e5).toISOString().slice(0, 10), dk = "miN:" + day + ":" + key, used = (await this.ctx.storage.get(dk)) || 0; if (used + imgs.length > 9) { this.lastMsg.delete(key); return json({ ok: false, many: true }); } await this.ctx.storage.put(dk, used + imgs.length); }
      const im = imgs.map((d, i) => "mi:" + now + "-" + i); for (let i = 0; i < imgs.length; i++) await this.ctx.storage.put(im[i], imgs[i]);
      const m = (await this.ctx.storage.get("msgs")) || []; const e = id ? { name, text, at: now, id } : { name, text, at: now }; if (im.length) e.im = im; m.unshift(e);
      for (const o of m.slice(1000)) if (o && o.im) for (const k of o.im) await this.ctx.storage.delete(k);
      await this.ctx.storage.put("msgs", m.slice(0, 1000)); this.msgSync(e); return json({ ok: true });
    }
    if (url.pathname === "/announce" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const text = clean(b.text, 80); if (!text) return json({ ok: false }); const at = Date.now(); // one id for every hall, so switching halls doesn't replay it
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/announce", { method: "POST", body: JSON.stringify({ text, at, h: Number.isInteger(b.h) ? b.h : -1 }) }).catch(() => {})));
      return json({ ok: true });
    }
    // 公告欄: one board the chair can rewrite any time; the page lights its button until each player has read the newest version
    if (url.pathname === "/board" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const board = { text: plain(b.text, 1000), at: Date.now() }; await this.ctx.storage.put("board", board);
      return json({ ok: true, ...board });
    }
    if (url.pathname === "/board") return json((await this.ctx.storage.get("board")) || { text: "", at: 0 });
    // 主委回信: a reply lands in the sender's mailbox (keyed by their device id) for 24 hours, or until they delete it
    if (url.pathname === "/reply" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const text = plain(b.text, 500), at = Number(b.at) || 0; if (!text || !at) return json({ ok: false });
      const m = (await this.ctx.storage.get("msgs")) || []; const msg = m.find(x => x.at === at);
      if (!msg || !msg.id) return json({ ok: false, noid: true });
      const now = Date.now(); msg.reply = { text, at: now }; await this.ctx.storage.put("msgs", m); this.msgSync(msg);
      const key = "L:" + msg.id; const box = ((await this.ctx.storage.get(key)) || []).filter(l => now - l.at < LETTER_TTL);
      box.unshift({ at: now, text, q: msg.text.slice(0, 80) }); await this.ctx.storage.put(key, box.slice(0, 10));
      return json({ ok: true });
    }
    if (url.pathname === "/letters") {
      const id = clean(url.searchParams.get("id"), 16); if (!id) return json({ letters: [] });
      const key = "L:" + id, now = Date.now(), box = (await this.ctx.storage.get(key)) || [];
      let live = box.filter(l => now - l.at < LETTER_TTL);
      if (req.method === "POST" && url.searchParams.get("del") === "1") { const at = Number(url.searchParams.get("at")) || 0; live = live.filter(l => l.at !== at); }
      if (live.length !== box.length) { if (live.length) await this.ctx.storage.put(key, live); else await this.ctx.storage.delete(key); }
      return json({ letters: live, ttl: LETTER_TTL });
    }
    // 歌仔戲台: the chair puts the stage out in the courtyard; it stays (and the troupe keeps performing) until put away again
    if (url.pathname === "/stage" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const prev = (await this.ctx.storage.get("stage")) || { on: false, at: 0 }; /* changing only the troupe name keeps the show running */
      const st = { on: !!b.on, at: b.on && prev.on ? prev.at : Date.now(), name: clean(b.name, 40), cats: b.cats !== false }; /* (11/24 主委「團名為什麼更新不了」: this was still cut at 8) */ await this.ctx.storage.put("stage", st); /* cats: the chair can put the dancing cats away */
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/stage", { method: "POST", body: JSON.stringify(st) }).catch(() => {})));
      return json({ ok: true, ...st });
    }
    if (url.pathname === "/stage") return json((await this.ctx.storage.get("stage")) || { on: false, at: 0 });
    // 布袋戲台: same idea, plus the chair's line of text for the red cloth; changing the text keeps the show running
    if (url.pathname === "/puppet" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const prev = (await this.ctx.storage.get("puppet")) || { on: false, at: 0 };
      const st = { on: !!b.on, at: b.on && prev.on ? prev.at : Date.now(), text: clean(b.text, 24), name: clean(b.name, 8) }; await this.ctx.storage.put("puppet", st);
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/puppet", { method: "POST", body: JSON.stringify(st) }).catch(() => {})));
      return json({ ok: true, ...st });
    }
    if (url.pathname === "/puppet") return json((await this.ctx.storage.get("puppet")) || { on: false, at: 0, text: "" });
    // 夜市: which stalls are open and when each was opened (that order is the order along the wall)
    if (url.pathname === "/market" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      return json({ ok: true, ...(await this.runMarket(b)) });
    }
    if (url.pathname === "/market") return json((await this.ctx.storage.get("market")) || { open: {} });
    // 夜市紀錄保持者: best results per stall since it was last put out; lower is better for times
    if (url.pathname === "/nmrec") {
      const LOW = { bbq: 1, boba: 1, balloon: 1 }, MAX = { qq: 60, bbq: 999, fish: 5000, pachinko: 1000000, boba: 999, balloon: 999 };
      const st = (await this.ctx.storage.get("market")) || { open: {} }, all = (await this.ctx.storage.get("nmrec")) || {};
      if (req.method === "POST") {
        let b = {}; try { b = await req.json(); } catch {}
        const k = String(b.k || ""), v = Number(b.v), id = clean(b.id, 16) || "anon", name = clean(b.name, 10) || "香客";
        if (!(k in MAX) || !st.open[k] || !(v > 0) || v > MAX[k]) return json({ ok: false });
        let r = all[k]; if (!r || r.s !== st.open[k]) r = all[k] = { s: st.open[k], list: [] };
        const better = (a, c) => LOW[k] ? a < c : a > c; const cur = r.list.find(e => e.id === id);
        if (!cur) r.list.push({ id, name, v, at: Date.now() }); else if (better(v, cur.v)) { cur.v = v; cur.name = name; cur.at = Date.now(); }
        const was = r.list[0] && r.list[0].id; r.list.sort((a, c) => LOW[k] ? a.v - c.v || a.at - c.at : c.v - a.v || a.at - c.at); r.list = r.list.slice(0, 10);
        if (r.list[0] && r.list[0].id === id && (was !== id || !cur)) { try { await this.newsAdd({ k: "nm", g: k, n: name, v }); } catch {} }
        await this.ctx.storage.put("nmrec", all); return json({ ok: true });
      }
      const k = url.searchParams.get("k") || "", r = all[k];
      return json({ list: r && st.open[k] && r.s === st.open[k] ? r.list.map(e => ({ name: e.name, v: e.v })) : [] });
    }
    // 線上人數: the chair sets a target the shown count eases to over about half an hour (null = back to the time-of-day pattern).
    // Each phone works the number out from these three values and the clock, so this is read rarely and never pushed.
    if (url.pathname === "/crowd" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const t = b.target == null ? null : Math.max(0, Math.min(900, Math.round(Number(b.target) || 0)));
      const from = Math.max(0, Math.min(1000, Math.round(Number(b.from) || 0)));
      const real = !!b.real; /* real: show only real players, no demo crowd */
      const c = { target: real ? 0 : t, from, at: Date.now(), real }; await this.ctx.storage.put("crowd", c); return json({ ok: true, ...c });
    }
    if (url.pathname === "/crowd") return json((await this.ctx.storage.get("crowd")) || { target: null, from: null, at: 0 });
    // 神明小遊戲排行榜: fastest time per player for each god game, top 20 kept (lower is better)
    if (url.pathname === "/lb") {
      const GAMES = ["wenchang", "tudi", "guanyin", "zhusheng", "doumu", "jiutian", "dizang"];
      let b = {}; if (req.method === "POST") { try { b = await req.json(); } catch {} }
      const g = String((req.method === "POST" ? b.g : url.searchParams.get("g")) || ""); if (!GAMES.includes(g)) return json({ ok: false });
      // 文昌 ranks by total = average score ×10 + time bonus (0–240), ties by time; kept under its own key so the old time board is left alone
      if (g === "wenchang") {
        let top = (await this.ctx.storage.get("lb:wenchang:c")) || [];
        if (req.method === "POST") {
          const t = Math.round(Number(b.t) || 0), s = Math.round(Number(b.s)), a = Math.round(Number(b.a)), name = clean(b.name, 10) || "香客", id = clean(b.id, 16) || "anon";
          this.lastLb = this.lastLb || new Map(); const now = Date.now(); const ok = s >= 0 && s <= 1240 && a >= 0 && a <= 100 && s <= a * 10 + 240 && t >= 3000 && t <= 600000 && now - (this.lastLb.get(id + g) || 0) > 4000; this.lastLb.set(id + g, now);
          if (ok) { const was = top[0] && top[0].id + ":" + top[0].s; const cur = top.find(e => e.id === id); if (!cur) top.push({ id, name, s, a, t, at: now }); else { cur.name = name; if (s > cur.s || (s === cur.s && t < cur.t)) { cur.s = s; cur.a = a; cur.t = t; cur.at = now; } }
            top.sort((a, c) => c.s - a.s || a.t - c.t || a.at - c.at); top = top.slice(0, 20); await this.ctx.storage.put("lb:wenchang:c", top);
            if (top[0] && top[0].id === id && was !== id + ":" + top[0].s) { try { await this.newsAdd({ k: "lb", g, n: name, v: top[0].s }); } catch {} } }
        }
        return json({ ok: true, top: top.slice(0, 10) });
      }
      let top = (await this.ctx.storage.get("lb:" + g)) || [];
      if (req.method === "POST") {
        const t = Math.round(Number(b.t) || 0), name = clean(b.name, 10) || "香客", id = clean(b.id, 16) || "anon";
        this.lastLb = this.lastLb || new Map(); const now = Date.now(); const ok = t >= 1500 && t <= 600000 && now - (this.lastLb.get(id + g) || 0) > 4000; this.lastLb.set(id + g, now);
        if (ok) { const was = top[0] && top[0].id + ":" + top[0].t; const cur = top.find(e => e.id === id); if (!cur) top.push({ id, name, t, at: now }); else { cur.name = name; if (t < cur.t) { cur.t = t; cur.at = now; } }
          top.sort((a, c) => a.t - c.t || a.at - c.at); top = top.slice(0, 20); await this.ctx.storage.put("lb:" + g, top);
          if (top[0] && top[0].id === id && was !== id + ":" + top[0].t) { try { await this.newsAdd({ k: "lb", g, n: name, v: top[0].t }); } catch {} } }
      }
      return json({ ok: true, top: top.slice(0, 10) });
    }
    // 斬小人排行榜: best score per player, top 20 kept
    if (url.pathname === "/zhan" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch {}
      const score = Math.max(0, Math.min(999, b.score | 0)) /* no 120 cap any more; 999 only stops made-up requests */, name = clean(b.name, 10) || "香客", id = clean(b.id, 16) || "anon";
      this.lastZhan = this.lastZhan || new Map(); const now = Date.now(); const ok = now - (this.lastZhan.get(id) || 0) > 12000; this.lastZhan.set(id, now);
      let top = (await this.ctx.storage.get("zhan")) || [];
      if (ok) { const cur = top.find(e => e.id === id); if (!cur) top.push({ id, name, score, at: now }); else if (score > cur.score) { cur.score = score; cur.name = name; cur.at = now; } else cur.name = name;
        top.sort((a, b) => b.score - a.score || a.at - b.at); top = top.slice(0, 20); await this.ctx.storage.put("zhan", top); }
      return json({ ok, top: top.slice(0, 10) });
    }
    if (url.pathname === "/lanterns" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      const last = (await this.ctx.storage.get("slAt")) || 0; if (Date.now() - last < 30000) return json({ ok: false, busy: true });
      await this.ctx.storage.put("slAt", Date.now()); const seed = (Math.random() * 4294967295) >>> 0;
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/lanterns", { method: "POST", body: JSON.stringify({ seed }) }).catch(() => {})));
      return json({ ok: true });
    }
    // 財神爺撒紅包: the chair throws envelopes; the lobby decides what is inside each one, so a page can't make up its own prize.
    // Each envelope can be caught once, and each player keeps at most 3 per throw.
    if (url.pathname === "/hongbao" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const cur = this.hb || (await this.ctx.storage.get("hb")); if (cur && Date.now() - cur.at < 8000) return json({ ok: false, busy: true });
      const n = 10, id = Math.random().toString(36).slice(2, 10), seed = (Math.random() * 4294967295) >>> 0, at = Date.now();
      const pick = () => { const r = Math.random(); return r < .02 ? 500 : r < .12 ? 100 : 50; }; // only 50 / 100 / 500 (chair's choice, 11/04): 500 2%, 100 10%, 50 88%
      const tk = () => { if (Math.random() >= .1) return 0; const r = Math.random(); return r < .6 ? 1 : r < .9 ? 2 : 3; }; // 1 envelope in 10 holds 1–3 扭蛋幣 instead of coins (chair, 11/12)
      const tok = Array.from({ length: n }, tk); this.hb = { id, at, n, amt: Array.from({ length: n }, (_, i) => tok[i] ? 0 : pick()), tok, taken: {}, per: {} }; await this.ctx.storage.put("hb", this.hb);
      const x = Math.max(-40, Math.min(40, Number(b.x) || 0)), z = Math.max(-50, Math.min(60, Number(b.z) || 0));
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/hongbao", { method: "POST", body: JSON.stringify({ id, seed, n, x, z, at }) }).catch(() => {})));
      return json({ ok: true, id, seed, n, x, z, at });
    }
    // 建築模式: where the chair has put, moved or resized models. Only numbers and known model names are kept.
    if (url.pathname === "/layout" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const L = b.layout || {}, n = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
      const v3 = (a, lo, hi, d) => Array.isArray(a) && a.length === 3 ? a.map(x => +n(x, lo, hi, d).toFixed(3)) : [d, d, d];
      const okId = t => typeof t === "string" && /^[a-z0-9:_-]{1,40}$/i.test(t);
      const out = { v: Math.round(n(L.v, 0, 999, 0)), mods: {}, adds: [] };
      if (L.mods && typeof L.mods === "object") for (const [id, m] of Object.entries(L.mods).slice(0, 300)) { if (!okId(id) || !m || typeof m !== "object") continue; out.mods[id] = { p: v3(m.p, -200, 200, 0), r: +n(m.r, -100, 100, 0).toFixed(4), s: v3(m.s, .001, 500, 1), hide: !!m.hide }; }
      if (Array.isArray(L.adds)) for (const a of L.adds.slice(0, 200)) { if (!a || !okId(a.id) || !okId(a.m)) continue; const e = { id: a.id, m: a.m, p: v3(a.p, -200, 200, 0), r: +n(a.r, -100, 100, 0).toFixed(4), s: v3(a.s, .001, 500, 1) }; if (okId(a.pair)) e.pair = a.pair; out.adds.push(e); }
      const st = { layout: out, at: Date.now() }; await this.ctx.storage.put("layout", st);
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/layout", { method: "POST" }).catch(() => {})));
      return json({ ok: true, at: st.at });
    }
    if (url.pathname === "/layout") return json((await this.ctx.storage.get("layout")) || { layout: null, at: 0 });
    // 地圖編輯 (11/17): the chair's terrain heights / ground paint (base64 chunks), placed things and cleared spots. Only that shape is kept; at most ~1.8 MB.
    if (url.pathname === "/mapedit" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const M = b.map || {}, n = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; }, B64 = /^[A-Za-z0-9+/=]*$/;
      const out = { v: 1, ch: {}, o: [], e: [] };
      if (M.ch && typeof M.ch === "object") for (const [k, v] of Object.entries(M.ch).slice(0, 2500)) { if (!/^-?\d{1,3},-?\d{1,3}$/.test(k) || !Array.isArray(v)) continue; const h = String(v[0] || ""), p = String(v[1] || ""); if (h.length > 700 || p.length > 360 || !B64.test(h) || !B64.test(p)) continue; out.ch[k] = [h, p]; }
      if (Array.isArray(M.o)) for (const q of M.o.slice(0, 4000)) { if (!Array.isArray(q) || typeof q[1] !== "string" || !/^[a-z_]{1,12}$/.test(q[1])) continue; out.o.push([Math.round(n(q[0], 0, 1e7, 0)), q[1], +n(q[2], -400, 400, 0).toFixed(2), +n(q[3], -400, 400, 0).toFixed(2), +n(q[4], -20, 20, 0).toFixed(2), +n(q[5], -100, 100, 0).toFixed(3), +n(q[6], .1, 10, 1).toFixed(3)].concat(q.length > 7 ? [+n(q[7], .3, 3, 1).toFixed(3)] : [])); } // (q[7]: a tree's width against its height, 11/17)
      if (Array.isArray(M.e)) for (const q of M.e.slice(0, 6000)) { if (!Array.isArray(q)) continue; out.e.push([+n(q[0], -400, 400, 0).toFixed(2), +n(q[1], -400, 400, 0).toFixed(2), +n(q[2], .1, 40, 1).toFixed(2)]); }
      const st = { map: out, at: Date.now() }; if (JSON.stringify(st).length > 1900000) return json({ ok: false, big: true });
      await this.ctx.storage.put("mapedit", st);
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/mapedit", { method: "POST" }).catch(() => {})));
      return json({ ok: true, at: st.at });
    }
    if (url.pathname === "/mapedit") return json((await this.ctx.storage.get("mapedit")) || { map: null, at: 0 });
    // ---- 角色存檔 / 取回碼 / 主委送禮 (reached through profile() above, which adds x-uid from the player's cookie) ----
    if (url.pathname === "/xbox" && req.method === "POST") { /* (12/1 聖誕交換): put one gift in the box under the big tree and take out one that another player put in — once a day each.
        The box keeps the last 300 gifts; when nobody else's is in it, Santa's comes out instead (from: ""). fu: a short stable tag of the giver, so the page can count different givers. */
      const uid = String(req.headers.get("x-uid") || "").replace(/[^a-f0-9]/g, "").slice(0, 40); if (!uid) return json({ ok: false });
      let b = {}; try { b = await req.json(); } catch {} const d = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
      const X = (await this.ctx.storage.get("XB")) || { list: [], day: {}, d: "" }; if (X.d !== d) { X.d = d; X.day = {}; }
      if (X.day[uid]) return json({ ok: false, done: true });
      const i = X.list.findIndex(g => g.u !== uid); const got = i >= 0 ? X.list.splice(i, 1)[0] : null;
      X.list.push({ u: uid, n: clean(b.n, 10) || "香客", at: Date.now() }); if (X.list.length > 300) X.list = X.list.slice(-300); X.day[uid] = 1; await this.ctx.storage.put("XB", X);
      return json({ ok: true, from: got ? got.n : "", fu: got ? got.u.slice(-8) : "" }); }
    /* ===== 12/11 鎮上評分 (/town), 博物館 (/mus), 公共佈置 (/tdeco), 煙火工坊 (/pfw). The same rules as townCore in index.html. ===== */
    if (url.pathname === "/town") {
      const PER = 40, wk = Math.floor((Date.now() + 8 * 3600e3 - (3 * 864e5 + 20 * 3600e3)) / (7 * 864e5));
      let S = (await this.ctx.storage.get("town")) || { wk, un: 0, act: {}, sc: 0, pp: {} }; let ch = false, fw = false;
      if (S.wk !== wk) { const act = Object.keys(S.act || {}).length, tg = Math.max(1, act) * PER, sc = S.sc | 0, pct = sc / tg, st = pct >= 1 ? 5 : pct >= .8 ? 4 : pct >= .6 ? 3 : pct >= .4 ? 2 : 1; const top = Object.entries(S.pp || {}).sort((a, b) => b[1][0] - a[1][0]);
        if (st >= 4 && (S.un | 0) < 4) S.un = (S.un | 0) + 1; S.last = { wk: S.wk, th: S.wk % 4, st, pct: Math.round(pct * 100), sc, tg, top: top.slice(0, 10).map(r => [r[1][1], r[1][0]]), who: Object.fromEntries(top.map((r, i) => [r[0], [i + 1, r[1][0]]])), got: {} };
        S.wk = wk; S.act = {}; S.sc = 0; S.pp = {}; ch = true; fw = st >= 5; }
      let b = {}; if (req.method === "POST") { try { b = await req.json(); } catch {} } else b = { uid: url.searchParams.get("uid"), name: url.searchParams.get("name") };
      const uid = clean(b.uid, 40), name = clean(b.name, 10) || "香客"; if (uid && !S.act[uid]) { if (Object.keys(S.act).length < 5000) { S.act[uid] = 1; ch = true; } }
      let claim = null;
      if (b.op === "add" && uid) { const add = Math.max(0, Math.min(300, Math.floor(Number(b.pts) || 0))), had = (S.pp[uid] || [0])[0], ok = Math.max(0, Math.min(add, 5000 - had)); if (ok) { S.pp[uid] = [had + ok, name]; S.sc = (S.sc | 0) + ok; ch = true; } }
      if (b.op === "claim" && uid && S.last && S.last.who && S.last.who[uid] && !S.last.got[uid]) { S.last.got[uid] = 1; ch = true; claim = { st: S.last.st, rank: S.last.who[uid][0], pts: S.last.who[uid][1], n: Object.keys(S.last.who).length }; }
      if (ch) await this.ctx.storage.put("town", S);
      if (fw) { try { await this.runFw(0, "模範小鎮！", ""); } catch {} } /* (5 stars: fireworks for everyone, when the week turns) */
      const act = Object.keys(S.act).length, top = Object.entries(S.pp).sort((a, b) => b[1][0] - a[1][0]);
      return json({ ok: true, wk, th: wk % 4, sc: S.sc | 0, tg: Math.max(1, act) * PER, act, top: top.slice(0, 10).map(r => [r[1][1], r[1][0]]), me: uid && S.pp[uid] ? S.pp[uid][0] : 0, un: S.un | 0, last: S.last ? { wk: S.last.wk, th: S.last.th, st: S.last.st, pct: S.last.pct, top: S.last.top } : null, claim });
    }
    if (url.pathname === "/mus") { /* the museum: who gave each kind first, and how many have given it */
      const M = (await this.ctx.storage.get("mus")) || { first: {}, n: {} };
      if (req.method === "POST") { let b = {}; try { b = await req.json(); } catch {} const k = String(b.k || ""), uid = clean(b.uid, 40), name = clean(b.name, 10) || "香客";
        if (!/^[fba]:[a-z0-9_]{1,24}$/.test(k) || !uid) return json({ ok: false }); const dk = "musd:" + uid; const mine = (await this.ctx.storage.get(dk)) || {}; if (mine[k]) return json({ ok: true, first: false, by: M.first[k] || "" });
        mine[k] = 1; await this.ctx.storage.put(dk, mine); const first = !M.first[k]; if (first) M.first[k] = name; M.n[k] = (M.n[k] | 0) + 1; await this.ctx.storage.put("mus", M); return json({ ok: true, first, by: M.first[k] }); }
      return json({ ok: true, first: M.first, n: M.n });
    }
    if (url.pathname === "/tdeco") { /* public decorations: the chair sets the spots (with the key), a player fills one with a piece they own */
      let L = (await this.ctx.storage.get("tdeco")) || [];
      if (req.method === "POST") { let b = {}; try { b = await req.json(); } catch {}
        if (b.op === "give") { const s = L.find(s => s.id === String(b.id || "")); if (!s || s.by) return json({ ok: false, taken: true, spots: L }); s.by = clean(b.name, 10) || "香客"; s.at = Date.now(); await this.ctx.storage.put("tdeco", L); return json({ ok: true, spots: L }); }
        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
        if (b.op === "set") { const x = Number(b.x), z = Number(b.z); if (!isFinite(x) || !isFinite(z) || L.length >= 120) return json({ ok: false }); L.push({ id: Math.random().toString(36).slice(2, 8), x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, ry: Math.round((Number(b.ry) || 0) * 100) / 100, f: String(b.f || "").replace(/[^a-z0-9]/g, "").slice(0, 12) }); }
        if (b.op === "del") L = L.filter(s => s.id !== String(b.id || ""));
        await this.ctx.storage.put("tdeco", L); return json({ ok: true, spots: L }); }
      return json({ ok: true, spots: L });
    }
    if (url.pathname === "/pfw") { /* 煙火工坊: a player's own show, booked for an evening slot (20:00–23:00, every half hour, today or tomorrow); it joins the chair's timetable */
      const list = (await this.ctx.storage.get("sched")) || [], now = Date.now(), mineOf = uid => list.find(e => e.pu === uid && e.at > now - 600e3);
      if (req.method === "POST") { let b = {}; try { b = await req.json(); } catch {} const uid = clean(b.uid, 40), name = clean(b.name, 10) || "香客", at = Math.floor(Number(b.at) || 0), sh = b.show || {};
        const tw = new Date(at + 8 * 3600e3), mins = tw.getUTCHours() * 60 + tw.getUTCMinutes();
        if (!uid || at < now + 5 * 60e3 || at > now + 2 * 864e5 || at % (30 * 60e3) !== 0 || mins < 20 * 60 || mins > 23 * 60) return json({ ok: false });
        if (list.some(e => e.at === at && e.cu)) return json({ ok: false, taken: true }); if (mineOf(uid)) return json({ ok: false, mine: true });
        const LENS = [218, 97, 126, 186], song = LENS[sh.song | 0] ? sh.song | 0 : 0, TY = /^(peony|chrys|willow|kamuro|kamuroPink|senrin|crossette|palm|fourcolor|multi|rainbow|tail|meteor|glitter|crackle|strobe|twinkle|bees|silkfall|giant|giantcc|giantduo|giantwillow|god|mine|fan|fanjet|wheel|skyline|spiral)$/, HEX = /^#[0-9a-f]{6}$/i;
        const num = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v * 100) / 100)) : lo; };
        const ev = (Array.isArray(sh.ev) ? sh.ev : []).slice(0, 600).filter(e => e && TY.test(e.ty)).map(e => { const o = { t: num(e.t, 0, LENS[song]), ty: e.ty, x: num(e.x, -60, 60), y: num(e.y, 0, 95), s: num(e.s, 0, 3) | 0 }; if (Array.isArray(e.c) && e.c.length === 2 && e.c.every(h => HEX.test(h))) o.c = [e.c[0], e.c[1]]; return o; }).sort((a, b) => a.t - b.t);
        if (!ev.length) return json({ ok: false, empty: true });
        const id = "p" + Math.random().toString(36).slice(2, 10); await this.ctx.storage.put("fwc:" + id, { id, name: clean(sh.name, 12) || "我的煙火", song, len: LENS[song], n: ev.length, ev, at: now, by: name });
        list.push({ id, at, k: "fw", sh: song, txt: plain(name + "的煙火秀", 24), daily: false, cu: id, pu: uid, pn: name }); await this.ctx.storage.put("sched", list); await this.schedArm(list);
        return json({ ok: true, at }); }
      const uid = clean(url.searchParams.get("uid"), 40);
      return json({ ok: true, taken: list.filter(e => e.cu && e.at > now - 600e3 && String(e.cu).startsWith("p")).map(e => ({ at: e.at, name: e.pn || "", mine: !!uid && e.pu === uid })) });
    }
    if (url.pathname === "/housefree") { /* (12/10 主委「哪些房子釋出了 趕緊來買的廣告」: for the paper — which lots are taken (numbers only) and which went back on sale in the last 3 days; no names) */
      const HS = (await this.ctx.storage.get("HS")) || {}, L0 = (await this.ctx.storage.get("HSLOG")) || [], tn = Date.now();
      return json({ ok: true, taken: Object.keys(HS).map(Number), free: L0.filter(e => tn - e.at < 3 * 864e5).map(e => ({ l: e.l, at: e.at })) }); }
    if (url.pathname === "/houses" || url.pathname === "/house") { // 天后新村 (11/16): 40 houses, one owner each, one house per player; the owner decides whether others may come in
      const uid = String(req.headers.get("x-uid") || "").replace(/[^a-f0-9]/g, "").slice(0, 40); if (!uid) return json({ ok: false });
      const HS = (await this.ctx.storage.get("HS")) || {}; const mine = () => { for (const l in HS) if (HS[l].u === uid) return +l; return -1; };
      /* (12/9 主委「超過七天沒上的人 房子會出售」: a house used to go back on sale by itself after 7 days. 12/29 00:10 主委「如果七天沒上的玩家 請幫我在告示牌顯示一下
         只有主委看的到 … 點告示牌可以退租該玩家 他一樣會收到錢 家具也還在 只是房子退掉了」: nothing happens by itself any more — the chair's page sees how many
         days an owner has been away (o.aw, 7 or more) and may give the house back with op "evict". The last time each owner played is kept in memory:
         it is read again only for someone who seemed to be away.) */
      const lastPlay = async (H, fresh) => { const C = this.hsLast || (this.hsLast = new Map()), tn = Date.now(), c = C.get(H.u); if (!fresh && c && (tn - c.v < 7 * 864e5 || tn - c.at < 600e3)) return Math.max(c.v, Number(H.at) || 0);
        const F = await this.ctx.storage.get("F:" + H.u), v = Number(F && (F.play || F.at)) || 0; C.set(H.u, { v, at: tn }); return Math.max(v, Number(H.at) || 0); };
      const awayDays = async (H, fresh) => Math.floor((Date.now() - await lastPlay(H, fresh)) / 864e5);
      { /* (12/27 主委「可以貸款買 但一個月內要還清 沒還清房子會被抵押」「退回原本大小」) H.t = 0 小 1 中 2 大; H.ln = {s: sum, l: left, d: due, f: the size before, -1 = the house was bought
           with it}. Past the due time: back to the size it had, or the house goes back on sale. HSDEF / HSOLD tell the owner's page; HSNL = no new loan for 30 days. */
        const tn = Date.now(); let ch = false;
        for (const l of Object.keys(HS)) { const H = HS[l]; if (!H || !H.ln || tn <= H.ln.d) continue; const L0 = H.ln; ch = true; await this.ctx.storage.put("HSNL:" + H.u, tn + 30 * 864e5);
          if (L0.f >= 0) { H.t = L0.f; H.up = L0.f > 0 ? 1 : 0; delete H.ln; await this.ctx.storage.put("HSDEF:" + H.u, { l: +l, t: L0.f, ln: L0.l, at: tn }); }
          else { await this.ctx.storage.put("HSOLD:" + H.u, { l: +l, fc: 1, ln: L0.l, at: tn }); delete HS[l]; await this.ctx.storage.delete("HR:" + l); const G0 = (await this.ctx.storage.get("HSLOG")) || []; await this.ctx.storage.put("HSLOG", G0.concat([{ l: +l, n: H.n, u: H.u, last: tn, at: tn, fc: 1 }]).slice(-500)); } }
        if (ch) await this.ctx.storage.put("HS", HS); }
      if (url.pathname === "/houses") { const nl = (await this.ctx.storage.get("HSNL:" + uid)) || 0; const ck = (await this.ctx.storage.get("HSC")) || 1, same = Number(url.searchParams.get("ck")) === ck; const aw = {}; if (req.headers.get("x-key") && (await this.checkKey(req)).ok) for (const l in HS) { if (!HS[l] || !HS[l].u || HS[l].u === uid) continue; const d = await awayDays(HS[l]); if (d >= 7) aw[l] = d; } /* (the designs are sent only when one has changed since this page last asked) */
        return json({ ok: true, ck, same, sold: (await this.ctx.storage.get("HSOLD:" + uid)) || null, def: (await this.ctx.storage.get("HSDEF:" + uid)) || null, nl: nl > Date.now() ? nl : 0,
        list: Object.keys(HS).map(l => { const H = HS[l], me = H.u === uid, o = { l: +l, n: H.n, pub: !!H.pub, up: !!H.up, dd: H.dd || "", mine: me }; if (H.t !== undefined) o.t = H.t; if (H.c && !same) o.c = H.c; if (me && H.ln) o.ln = H.ln; if (aw[l]) o.aw = aw[l]; return o; }) }); }
      if (req.method === "GET") { const l = url.searchParams.get("l") | 0, H = HS[l]; if (!H) return json({ ok: false, empty: true }); if (!H.pub && H.u !== uid) return json({ ok: false, closed: true, n: H.n }); return json({ ok: true, n: H.n, pub: !!H.pub, up: !!H.up, room: (await this.ctx.storage.get("HR:" + l)) || "" }); }
      this.lastHouse = this.lastHouse || new Map(); const now = Date.now(); if (now - (this.lastHouse.get(uid) || 0) < 1500) return json({ ok: false, slow: true }); this.lastHouse.set(uid, now);
      let b = {}; try { b = await req.json(); } catch {} const op = String(b.op || ""), have = mine();
      const tier = v => { v = Math.floor(Number(v)); return v >= 0 && v <= 2 ? v : 0; }, money = v => Math.max(0, Math.min(200000, Math.floor(Number(v)) || 0));
      const loan = async (sum, from) => { const nl = (await this.ctx.storage.get("HSNL:" + uid)) || 0; return nl > now ? null : { s: sum, l: sum, d: now + 30 * 864e5, f: from }; };
      if (op === "buy") { const l = Math.floor(Number(b.l)); if (!((l >= 0 && l < 200) || (l >= 1000 && l < 1072))) return json({ ok: false }); /* (12/16 天后大廈: flats 1000–1071, 2F–10F) */ /* (11/23: 天后新村 40 + 住宅巷's houses) */ if (HS[l] && HS[l].u !== uid) return json({ ok: false, taken: true, n: HS[l].n }); if (have >= 0 && have !== l) return json({ ok: false, have });
        const H = { u: uid, n: clean(b.n, 10) || "香客", pub: !!b.pub, at: now }; if (b.t !== undefined) { H.t = tier(b.t); if (H.t) H.up = 1; } const m = money(b.ln); if (m) { H.ln = await loan(m, -1); if (!H.ln) return json({ ok: false, noloan: true }); }
        HS[l] = H; await this.ctx.storage.put("HS", HS); return json({ ok: true, ln: H.ln || null }); }
      if (op === "defAck") { await this.ctx.storage.delete("HSDEF:" + uid); return json({ ok: true }); }
      if (op === "soldAck") { await this.ctx.storage.delete("HSOLD:" + uid); return json({ ok: true }); }
      if (op === "evict") { /* 主委退租: only a house whose owner has been away 7 days or more, looked up again at this moment; HSOLD tells the owner's page to pay back what the house cost (less an unpaid loan) */
        const auth = await this.checkKey(req); if (!auth.ok) return json({ ...auth, ok: false, why: "key" }); const l = Math.floor(Number(b.l)), H = HS[l]; if (!H || !H.u || H.u === uid || (b.n && b.n !== H.n)) return json({ ok: false, gone: true });
        const d = await awayDays(H, true); if (d < 7) return json({ ok: false, back: true }); const last = await lastPlay(H);
        await this.ctx.storage.put("HSOLD:" + H.u, { l, up: H.up ? 1 : 0, ln: H.ln ? H.ln.l : 0, at: now, ev: 1, aw: d }); delete HS[l]; await this.ctx.storage.put("HS", HS); await this.ctx.storage.delete("HR:" + l);
        const G0 = (await this.ctx.storage.get("HSLOG")) || []; await this.ctx.storage.put("HSLOG", G0.concat([{ l, n: H.n, u: H.u, last, at: now, ev: 1 }]).slice(-500)); return json({ ok: true, l, n: H.n }); }
      if (have < 0) return json({ ok: false, none: true });
      if (op === "sell") { delete HS[have]; await this.ctx.storage.put("HS", HS); await this.ctx.storage.delete("HR:" + have); return json({ ok: true, l: have }); }
      if (op === "up") { if (have < 0) return json({ ok: false }); HS[have].up = 1; await this.ctx.storage.put("HS", HS); return json({ ok: true, l: have }); } /* (11/26 主委「買小間房子的人 可以在裡面加蓋成大間 外觀也會變成兩層樓」「付完錢馬上完成」) */
      if (op === "tier") { const H = HS[have], t = tier(b.t), was = H.t === undefined ? (b.init ? t : H.up ? 1 : 0) : H.t; if (b.init && H.t !== undefined) return json({ ok: true, ln: H.ln || null }); const m = money(b.ln);
        if (m) { if (H.ln) return json({ ok: false, noloan: true }); const L0 = await loan(m, was); if (!L0) return json({ ok: false, noloan: true }); H.ln = L0; }
        H.t = t; H.up = t > 0 ? 1 : 0; if (H.ln && H.ln.f > t) H.ln.f = t; await this.ctx.storage.put("HS", HS); return json({ ok: true, l: have, ln: H.ln || null }); } /* (擴建、縮小; init: an owner from before the change) */
      if (op === "pay") { const H = HS[have], a = money(b.a); if (!H.ln || !a) return json({ ok: false }); H.ln.l = Math.max(0, H.ln.l - a); if (!H.ln.l) delete H.ln; await this.ctx.storage.put("HS", HS); return json({ ok: true, ln: H.ln || null }); }
      if (op === "early") { const H = HS[have], n = Math.max(1, Math.min(30, Math.floor(Number(b.n)) || 1)); if (!H.ln) return json({ ok: false }); H.ln.d -= n * 864e5; await this.ctx.storage.put("HS", HS); return json({ ok: true, ln: H.ln }); } /* (only one's own loan, only sooner: the chair's test button) */
      if (op === "look") { const c = String(b.c || ""); if (!/^H(?:3[0-9a-z]{81}|4[0-9a-z]{87})(?:[0-9a-z]{10}){0,24}(?:~[012](?:q[0-9a-z]{12}|s[0-9a-z]{26}(?:[0-9a-z]{5})?)){0,6}$/.test(c)) return json({ ok: false }); if (signBad(c)) return json({ ok: false, why: "word" }); if (HS[have].c === c) return json({ ok: true }); HS[have].c = c; await this.ctx.storage.put("HS", HS); await this.ctx.storage.put("HSC", ((await this.ctx.storage.get("HSC")) || 1) + 1); return json({ ok: true }); } /* (the owner's design: at most about 480 letters, the words on the sign and the board included) */
      if (op === "set") { if (typeof b.pub === "boolean") HS[have].pub = b.pub; if (b.n) HS[have].n = clean(b.n, 10) || HS[have].n; await this.ctx.storage.put("HS", HS); return json({ ok: true }); }
      if (op === "door") { const OK = ["wreath", "stocking", "bell", "mistletoe", "holly", "lights", "star", "candycane", "poinsettia", "lantern", "minitree", "snowman"]; const v = String(b.dd || ""); HS[have].dd = OK.includes(v) ? v : ""; await this.ctx.storage.put("HS", HS); return json({ ok: true }); } /* (12/1 聖誕「裝飾門」: one Christmas piece hung at the owner's door, the same for everyone) */
      if (op === "room") { const r = String(b.room || ""); if (r.length > 24000) return json({ ok: false, big: true }); await this.ctx.storage.put("HR:" + have, r); return json({ ok: true }); }
      return json({ ok: false });
    }
    if (url.pathname === "/save" || url.pathname === "/save/migrate" || url.pathname === "/save/tea") { /* (11/23 主委「只能有一個檔案」): the whole progress (bag + me) lives here, one copy per character.
        GET /save?s=1 — the page opening: a new session id (an older device's saves are refused from now on) and the save.
        POST /save — saving: only from the current session. POST /save/migrate — a device's own progress from before this, offered once. */
      const uid = String(req.headers.get("x-uid") || "").replace(/[^a-f0-9]/g, "").slice(0, 40); if (!uid) return json({ ok: false });
      return this.serialSave(uid, async () => {
      if (url.pathname === "/save/tea") {
        if (req.method !== "POST" || uid.length < 24) return json({ ok: false });
        const b = await req.json().catch(() => null);
        return json(await redeemTea(this.ctx.storage, uid, b?.sid));
      }
      const P = (await this.ctx.storage.get("P:" + uid)) || {}; const now = Date.now();
      const coinsOf = f => { try { return Math.max(0, Math.floor(Number(f && f.bag && f.bag.coins) || 0)); } catch { return 0; } };
      const keepOld = async (F, why) => { if (!F || !F.full) return; const H = Array.isArray(P.fh) ? P.fh : [];
        if (!P.f0) { /* (11/23 主委「看不看得到改版前的」: the oldest save there is — the progress each device brought when the one save began — is kept for good, outside the 12 that rotate) */
          let first = F; const old = H.slice().sort((a, b) => (a.saved || 0) - (b.saved || 0))[0]; if (old) { const O = await this.ctx.storage.get("FH:" + uid + ":" + old.k); if (O && O.full) first = O; }
          await this.ctx.storage.put("F0:" + uid, first); P.f0 = { at: first.at || 0, c: coinsOf(first.full) }; } const last = H[H.length - 1]; if (why !== "force" && last && now - last.saved < 30 * 60e3) return;
        const k = (P.fk | 0) % 12; await this.ctx.storage.put("FH:" + uid + ":" + k, F); P.fh = H.filter(h => h.k !== k).concat([{ at: F.at || 0, c: coinsOf(F.full), k, saved: now, why: why || "" }]).slice(-12); P.fk = k + 1; };
      if (req.method === "GET") { const sid = crypto.randomUUID().slice(0, 12); P.sid = sid; const pid = P.code ? await this.pidFor(uid, P) : ""; await this.ctx.storage.put("P:" + uid, P); const F = await this.ctx.storage.get("F:" + uid); return json({ ok: true, sid, full: F ? F.full : null, at: F ? F.at : 0, pend: F && F.pend || "", pfresh: F && F.pfresh ? 1 : 0, pid,
        ...await syncTea(this.ctx.storage, uid, F?.full) }); }
      let b = {}; let raw = ""; try { raw = await req.text(); if (raw.length > 1600000) return json({ ok: false, big: true }); /* (11/24: was 120 KB — a full bag stopped saving; this store holds up to 2 MB a value) */ b = JSON.parse(raw); } catch { return json({ ok: false }); }
      if (!b.sid || b.sid !== P.sid) return json({ ok: false, other: true });
      const full = b.full; if (!full || typeof full !== "object" || !full.bag || !full.me) return json({ ok: false });
      const F = await this.ctx.storage.get("F:" + uid);
      try { /* (11/30 玩家「扭蛋幣早上有增加 晚上打開又回到昨天的上限」: a page still running the version from before 11/29 cuts 扭蛋幣 at 255 on every win — a save without the new version mark never lowers a count above 255 to 255 or less) */
        if (!b.v && F && F.full && F.full.bag && (F.full.bag.gacha | 0) > 255 && (full.bag.gacha | 0) <= 255) full.bag.gacha = F.full.bag.gacha; } catch {}
      const teaSync = await syncTea(this.ctx.storage, uid, full, F?.full);
      if (url.pathname === "/save/migrate") {
        const t = Math.min(now, Math.max(0, Number(b.t) || 0)); /* when the offering device was last played */
        if (!F) { await this.ctx.storage.put("F:" + uid, { full, at: now, play: t }); await this.ctx.storage.put("P:" + uid, P); return json({ ok: true, used: "mine" }); }
        if (t > (F.play || F.at || 0)) { /* (11/23 主委「不要因為錢比較多變新存檔」: the one played most recently wins, not the richer one) */ await keepOld(F, "force"); await this.ctx.storage.put("F:" + uid, { full, at: now, play: t }); await this.ctx.storage.put("P:" + uid, P); return json({ ok: true, used: "mine" }); }
        await keepOld({ full, at: now }, "force"); await this.ctx.storage.put("P:" + uid, P); return json({ ok: true, used: "server", full: F.full, at: F.at });
      }
      try { watchNote(P, F, full, now); } catch {}
      await keepOld(F); await this.ctx.storage.put("F:" + uid, { full, at: now, play: now }); await this.ctx.storage.put("P:" + uid, P); return json({ ok: true, at: now, ...teaSync });
      });
    }
    /* 丹藥 (12/25 12:21 主委「一定要確保萬無一失 不要有漏洞可以無限使用 無限暢玩 或從任何管道獲得 這只有主委能送」). How many a character has and until when
       it plays without limits live only here, in "DN:" + uid — never in the save, so an edited, copied or restored save changes nothing, and a second
       phone sees the same count. The one way in is op "give" with 主委's key; the one way out is op "use", which takes one and starts the clock in a
       single step. Every request brings its own number (rid): sent twice, it counts once. */
    if (url.pathname === "/dan") {
      const uid = String(req.headers.get("x-uid") || "").replace(/[^a-f0-9]/g, "").slice(0, 40); if (!uid) return json({ ok: false });
      if (req.method !== "POST") return json({ ok: true, dan: danView(await this.danMine(uid)) });
      let b = {}; try { b = await req.json(); } catch {} if (!b || typeof b.k !== "string" || typeof b.rid !== "string") return json({ ok: false }); const k = b.k, rid = b.rid; if (!Object.hasOwn(DAN_MIN, k) || !/^[a-z0-9]{12,40}$/.test(rid)) return json({ ok: false });
      if (b.op === "give") {
        const auth = await this.checkKey(req); if (!auth.ok) return json(auth); const n = b.n; if (!Number.isInteger(n) || n < 1 || n > 20) return json({ ok: false });
        let who = []; const to = String(b.to || ""); if (to === "me") who = [uid];
        else if (to === "all") { await this.danAll(k, n, rid, uid); return json({ ok: true, all: 1, dan: danView(await this.danMine(uid)) }); }
        else if (to === "online") who = await this.danOnline();
        else if (/^[a-z0-9]{6,16}$/.test(to)) { const o = await this.ownerOfPid(to); if (!o) return json({ ok: false, nouser: true }); who = [o]; }
        if (!who.length) return json({ ok: false, nouser: true });
        const sent = await this.danTo(who, k, n, rid);
        if (!sent) return json({ ok: false, full: true });
        if (to !== "me") await this.hallsAll("/giftping", to === "online" ? { all: 1 } : { to }); return json({ ok: true, sent, ...(to === "me" ? { dan: danView(await this.ctx.storage.get("DN:" + uid)) } : {}) }); }
      if (b.op === "use") { const D = danOf(await this.danMine(uid)), now = Date.now(); /* (nothing but storage is waited for between this read and the write below, so two requests can never both see the same pill) */
        if (D.ur.includes(rid)) return json({ ok: true, again: 1, dan: danView(D) }); if (!((D.n[k] | 0) > 0)) return json({ ok: false, none: 1, dan: danView(D) });
        D.n[k] = (D.n[k] | 0) - 1; if (!D.n[k]) delete D.n[k]; D.until = Math.max(D.until, now) + DAN_MIN[k] * 60e3; D.ur = D.ur.concat(rid).slice(-60); D.log = D.log.concat([[now, "-", k, 1]]).slice(-60); await this.ctx.storage.put("DN:" + uid, D); return json({ ok: true, dan: danView(D) }); }
      return json({ ok: false });
    }
    if (url.pathname === "/ichi") return this.ichi(req);
    if (url.pathname === "/me" || url.pathname === "/me/claim" || url.pathname === "/gift" || url.pathname === "/gifts" || url.pathname === "/pgift") {
      const uid = String(req.headers.get("x-uid") || "").replace(/[^a-f0-9]/g, "").slice(0, 40); if (!uid) return json({ ok: false });
      if (url.pathname === "/me" && req.method === "GET") { const P = await this.ctx.storage.get("P:" + uid); let pid = ""; if (P && P.code) { const had = P.pid; pid = await this.pidFor(uid, P); if (!had && pid) await this.ctx.storage.put("P:" + uid, P); } return json({ ok: true, p: P ? { code: P.code, snap: P.snap, at: P.at || 0, dev: P.id || "", pid } : null }); }
      if (url.pathname === "/me" && req.method === "POST") {
        this.lastSave = this.lastSave || new Map(); const now = Date.now(); if (now - (this.lastSave.get(uid) || 0) < 8000) return json({ ok: false, slow: true }); this.lastSave.set(uid, now);
        let b = {}; try { b = await req.json(); } catch {} const snap = String(b.snap || ""); if (!/^MZ-[A-Za-z0-9_-]{10,3000}$/.test(snap)) return json({ ok: false });
        const P = (await this.ctx.storage.get("P:" + uid)) || {};
        if (!P.code) { const AB = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; for (let k = 0; k < 12 && !P.code; k++) { let c = ""; for (let i = 0; i < 7; i++) c += AB[(Math.random() * AB.length) | 0]; if (!(await this.ctx.storage.get("C:" + c))) P.code = c; } if (!P.code) return json({ ok: false }); P.born = now; /* (when this character was first saved: see danMine) */ await this.ctx.storage.put("C:" + P.code, uid); }
        if (P.snap && P.snap !== snap) { /* (11/23 主委「我要能查詢玩家之前造型代碼」: the code being replaced is kept — one every 30 minutes, the last 2 days whole, before that one a day, up to 80) */
          const SH = (await this.ctx.storage.get("SH:" + uid)) || []; const last = SH[SH.length - 1];
          if (!last || now - last.saved > 30 * 60e3) { SH.push({ at: P.at || now, snap: P.snap, saved: now }); const day = t => new Date(t + 8 * 3600e3).toISOString().slice(0, 10), seenD = new Set();
            const keep = SH.slice().reverse().filter(h => { if (now - h.at < 2 * 864e5) return true; const d = day(h.at); if (seenD.has(d)) return false; seenD.add(d); return true; }).reverse().slice(-80);
            await this.ctx.storage.put("SH:" + uid, keep); } }
        P.snap = snap; P.at = now; const id = clean(b.id, 16).replace(/[^a-z0-9]/g, ""); const pid = await this.pidFor(uid, P, id); /* (the saving device's ID no longer replaces the character's) */
        await this.ctx.storage.put("P:" + uid, P); return json({ ok: true, code: P.code, at: now, pid });
      }
      if (url.pathname === "/me/claim" && req.method === "POST") {
        const ip = clean(req.headers.get("x-ip"), 64) || "?", day = new Date().toISOString().slice(0, 10), tk = "CL:" + ip + ":" + day, tries = (await this.ctx.storage.get(tk)) || 0;
        if (tries >= 20) return json({ ok: false, locked: true });
        let b = {}; try { b = await req.json(); } catch {} const code = String(b.code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 7);
        const owner = code.length === 7 ? await this.ctx.storage.get("C:" + code) : null; const P = owner ? await this.ctx.storage.get("P:" + owner) : null;
        if (!P) { await this.ctx.storage.put(tk, tries + 1); return json({ ok: false }); }
        const had = P.pid, pid = await this.pidFor(owner, P); if (!had && pid) await this.ctx.storage.put("P:" + owner, P);
        return json({ ok: true, switchTo: owner, p: { code: P.code, snap: P.snap, pid } });
      }
      if (url.pathname === "/gift" && req.method === "POST") {
        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
        let b = {}; try { b = await req.json(); } catch {} const to = clean(b.to, 16).replace(/[^a-z0-9]/g, ""), gc = giftClean(b); if (!gc) return json({ ok: false }); const { kind, k, n, it } = gc;
        if (!to || ((kind === "item" || kind === "acc" || kind === "x") && !k)) return json({ ok: false });
        let ct = null; if (kind === "cat") { /* (12/12 15:06 主委「可以直接點玩家 幫他加貓嗎」): sd = a cat from his save now or an earlier one, copied from the server's own save; otherwise a new cat of coat t */
          if (to === "all") return json({ ok: false }); const ow = await this.ctx.storage.get("I:" + to); if (!ow) return json({ ok: false, nouser: true });
          if (b.sd !== undefined && b.sd !== null && b.sd !== "") { const S = await catSavesOf(this.ctx.storage, ow); let p = null; for (const f of [S.cur && S.cur.full, ...S.hist.map(h => h.full)]) { p = catOfSave(f && f.bag, b.sd); if (p) break; } if (!p) return json({ ok: false, why: "no cat" }); ct = JSON.parse(JSON.stringify(p)); delete ct.nw; }
          else { const t = Math.floor(Number(b.t)); if (!(t >= 0 && t < 40)) return json({ ok: false }); ct = { t, nm: clean(b.nm, 8), sd: (Math.random() * 65535) | 0, nw: 1 }; } }
        const xt = it ? { it } : ct ? { cat: ct } : {};
        if (to === "all") { await this.giftAll({ kind, k, n, ...xt, from: clean(b.from, 16) || "主委" }, !!b.online); return json({ ok: true }); }
        const owner = await this.ctx.storage.get("I:" + to); if (!owner) return json({ ok: false, nouser: true });
        if (kind === "acc" || kind === "coins") try { const GP = await this.ctx.storage.get("P:" + owner); if (GP) { GP.ga = GP.ga && typeof GP.ga === "object" ? GP.ga : { a: {}, c: [] }; if (kind === "acc") GP.ga.a[k] = Date.now(); else GP.ga.c = GP.ga.c.concat([[Date.now(), n]]).slice(-10); await this.ctx.storage.put("P:" + owner, GP); } } catch {} /* (異常偵測: what the chair gave is not suspicious) */
        const G = (await this.ctx.storage.get("G:" + owner)) || []; G.push({ g: Math.random().toString(36).slice(2, 10), kind, k, n, ...xt, from: clean(b.from, 16) || "主委", at: Date.now() }); await this.ctx.storage.put("G:" + owner, G.slice(-80));
        await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/giftping", { method: "POST", body: JSON.stringify({ to }) }).catch(() => {})));
        return json({ ok: true });
      }
      /* (12/7 主委「新增贈送昆蟲 魚 及挖掘到的道具 並且增加離線也能贈送 玩家上線時會收到通知」): one player sends another insects, fish or
         things dug up. Kept with the chair's gifts (G:) until the other one's page picks them up — right away if they are on (giftping), else
         the next time they come in. peek: only look up whose ID it is. 20 sends a day each, up to 10 lines a send, 40 waiting per player. */
      if (url.pathname === "/pgift" && req.method === "POST") {
        let b = {}; try { b = await req.json(); } catch {}
        const to = clean(b.to, 16).replace(/[^a-z0-9]/g, ""); if (!/^[a-z0-9]{6,16}$/.test(to)) return json({ ok: false, nouser: true });
        this.pgLast = this.pgLast || new Map(); const now = Date.now(); if (now - (this.pgLast.get(uid) || 0) < 1200) return json({ ok: false, slow: true }); this.pgLast.set(uid, now);
        const owner = await this.ctx.storage.get("I:" + to); if (!owner) return json({ ok: false, nouser: true }); if (owner === uid) return json({ ok: false, self: true });
        const Q = await this.ctx.storage.get("P:" + owner); let toName = ""; try { toName = Q && Q.snap ? snapInfo(Q.snap).name || "" : ""; } catch {}
        if (b.peek) return json({ ok: true, name: clean(toName, 16) });
        const P = await this.ctx.storage.get("P:" + uid); if (!P || !P.snap) return json({ ok: false, nosave: true });
        const it = []; let tot = 0;
        for (const q of Array.isArray(b.it) ? b.it.slice(0, 10) : []) { if (!Array.isArray(q)) continue; const c = q[0] === "b" || q[0] === "d" || q[0] === "f" ? q[0] : "", k = String(q[1] || "").replace(/[^a-z0-9_]/g, "").slice(0, 24); if (!c || !k) continue; if (/^(?:mf50|mf55|mb50)_/.test(k)) return json({ ok: false, bound: true });
          if (c === "f") { it.push([c, k, 1, Math.max(1, Math.min(9999, Math.round((Number(q[3]) || 0) * 10) / 10))]); tot += 1; } else { const n = Math.max(1, Math.min(20, Math.floor(Number(q[2]) || 0))); it.push([c, k, n]); tot += n; } }
        if (!it.length || tot > 100) return json({ ok: false });
        const day = Math.floor((now + 8 * 3600e3) / 864e5), dk = "PGD:" + uid, D = (await this.ctx.storage.get(dk)) || {}; if (D.d !== day) { D.d = day; D.n = 0; } if (D.n >= 20) return json({ ok: false, limit: true });
        const G = (await this.ctx.storage.get("G:" + owner)) || []; if (G.filter(g => g.kind === "pk").length >= 40) return json({ ok: false, full: true });
        let nm = ""; try { nm = snapInfo(P.snap).name || ""; } catch {}
        G.push({ g: "p" + Math.random().toString(36).slice(2, 10), kind: "pk", it, from: clean(nm, 16) || "香客", fid: P.pid || "", at: now }); await this.ctx.storage.put("G:" + owner, G.slice(-80));
        D.n++; await this.ctx.storage.put(dk, D);
        await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/giftping", { method: "POST", body: JSON.stringify({ to }) }).catch(() => {})));
        return json({ ok: true, name: clean(toName, 16), left: 20 - D.n });
      }
      if (url.pathname === "/gifts") { let G = (await this.ctx.storage.get("G:" + uid)) || [], dan = danView(await this.danMine(uid)); if (G.length) await this.ctx.storage.delete("G:" + uid);
        /* (12/9 00:35 主委「現在玩家送我東西我收不到」: the chair's page never saves a character (profSave skips 主委), so the browser it plays on
           may not be the one its player ID was given to — gifts sent to that ID sat in another box. With the chair's key, the box behind the
           page's own player ID is emptied too) */
        const pp = String(url.searchParams.get("pid") || "").replace(/[^a-z0-9]/g, "").slice(0, 16);
        if (pp && req.headers.get("x-key")) { const auth = await this.checkKey(req); if (auth.ok) { const o = await this.ctx.storage.get("I:" + pp); if (o && o !== uid) { const G2 = (await this.ctx.storage.get("G:" + o)) || []; if (G2.length) { await this.ctx.storage.delete("G:" + o); G = G.concat(G2); } } } } const now = Date.now(), GA = ((await this.ctx.storage.get("GA")) || []).filter(g => now - g.at < 14 * 86400000); return json({ ok: true, gifts: G.concat(GA), dan }); } /* server-wide gifts ride along; the page remembers which it already took */
      return json({ ok: false });
    }
    // 流星 (天后小鎮): the first player to reach a fallen meteor gets the special prize; later finders are told who it was. Meteor ids are game days (24-minute days).
    /* 照相館委託 (11/14): up to 50 spots the chair sets (with a picture of the spot, grandpa and grandma in it). Reading is open; setting
       needs the chair's key. The list holds the places; each picture is its own entry (pictures are fetched one by one). */
    if (url.pathname === "/photospots" && req.method === "GET") { const L = (await this.ctx.storage.get("ps:meta")) || []; return json({ ok: true, list: L }); }
    if (url.pathname === "/photospot" && req.method === "GET") { const i = url.searchParams.get("i") | 0; const img = await this.ctx.storage.get("ps:img:" + i); return json({ ok: !!img, img: img || "" }); }
    if (url.pathname === "/photospot" && req.method === "POST") { const ck = await this.checkKey(req); if (!ck.ok) return json(ck, 403); let b = {}; try { b = await req.json(); } catch {}
      const L = (await this.ctx.storage.get("ps:meta")) || [];
      if (b.del != null) { const i = b.del | 0; const k = L.findIndex(q => q.i === i); if (k >= 0) L.splice(k, 1); await this.ctx.storage.put("ps:meta", L); await this.ctx.storage.delete("ps:img:" + i); return json({ ok: true, list: L }); }
      const img = String(b.img || ""); if (!/^data:image\/jpeg;base64,/.test(img) || img.length > 120000) return json({ ok: false, big: true });
      let i = b.i != null ? b.i | 0 : -1; if (i < 0) { for (let k = 0; k < 24; k++) if (!L.some(q => q.i === k)) { i = k; break; } } if (i < 0 || i >= 24) return json({ ok: false, full: true });
      const m = { i, x: +Number(b.x).toFixed(2), z: +Number(b.z).toFixed(2), yaw: +Number(b.yaw).toFixed(3), pitch: b.pitch == null ? null : +Number(b.pitch).toFixed(3), name: clean(b.name, 20) || ("第 " + (i + 1) + " 張"), area: clean(b.area, 20) || "", at: Date.now() };
      const k = L.findIndex(q => q.i === i); if (k >= 0) L[k] = m; else L.push(m); L.sort((a, b2) => a.i - b2.i); await this.ctx.storage.put("ps:meta", L); await this.ctx.storage.put("ps:img:" + i, img); return json({ ok: true, i, list: L }); }
    /* 小鎮遊戲每日排名 (11/14): each game keeps one table per Taiwan day, best score per player; GET reads it, POST puts a score in,
       /rankclaim tells a player once where they finished yesterday (for prizes) */
    if (url.pathname === "/rank" || url.pathname === "/rankclaim") {
      const GAMES = ["burger", "ice", "drink", "congee", "herb", "book", "flower", "dish", "cook", "fish", "bug", "fishL", "bugL"], TW = () => Math.floor((Date.now() + 8 * 3600e3) / 864e5);
      const top = t => Object.entries(t || {}).map(([u, v]) => [u, v[0], v[1]]).sort((a, b) => b[1] - a[1]);
      if (req.method === "GET") { const g = url.searchParams.get("g"); if (!GAMES.includes(g)) return json({ ok: false }); const d = TW() - (url.searchParams.get("y") ? 1 : 0); const t = await this.ctx.storage.get("rk:" + g + ":" + d); const L = top(t); return json({ ok: true, d, n: L.length, top: L.slice(0, 20).map(r => [r[2], r[1]]) }); }
      let b = {}; try { b = await req.json(); } catch {} const g = String(b.g || ""), uid = clean(b.uid, 40) || "", name = clean(b.name, 10) || "香客"; if (!GAMES.includes(g) || !uid) return json({ ok: false });
      if (url.pathname === "/rankclaim") { const d = TW() - 1, ck = "rkc:" + g + ":" + d, got = (await this.ctx.storage.get(ck)) || {}; if (got[uid]) return json({ ok: true, done: true }); const L = top(await this.ctx.storage.get("rk:" + g + ":" + d)); const i = L.findIndex(r => r[0] === uid); if (i < 0) return json({ ok: true, none: true }); got[uid] = 1; await this.ctx.storage.put(ck, got); return json({ ok: true, rank: i + 1, n: L.length }); }
      const sc = Math.floor(Number(b.s)); if (!(sc >= 0 && sc < 1e7)) return json({ ok: false }); const d = TW(), k = "rk:" + g + ":" + d; const t = (await this.ctx.storage.get(k)) || {};
      if (!t[uid] || sc > t[uid][0]) { t[uid] = [sc, name]; const L = top(t); if (L.length > 400) { for (const r of L.slice(400)) delete t[r[0]]; } await this.ctx.storage.put(k, t); try { await this.ctx.storage.delete("rk:" + g + ":" + (d - 3)); await this.ctx.storage.delete("rkc:" + g + ":" + (d - 3)); } catch {} }
      const L = top(t), i = L.findIndex(r => r[0] === uid); return json({ ok: true, rank: i + 1, n: L.length, best: t[uid][0], top: L.slice(0, 10).map(r => [r[2], r[1]]) });
    }
    if (url.pathname === "/meteor" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch {} const id = Math.floor(Number(b.id)), uid = clean(b.uid, 40) || "", name = clean(b.name, 10) || "香客", D = Math.floor(Date.now() / 1000 / 1440);
      if (!uid || !(id >= D - 1 && id <= D)) return json({ ok: false });
      const k = "met:" + id; const got = await this.ctx.storage.get(k);
      if (!got) { await this.ctx.storage.put(k, { uid, name, at: Date.now() }); try { const old = "met:" + (id - 3); await this.ctx.storage.delete(old); } catch {} return json({ ok: true, first: true }); }
      return json({ ok: true, first: got.uid === uid, by: got.name });
    }
    if (url.pathname === "/xgift" && req.method === "POST") { /* (12/1 主委「麋鹿雪橇 丟禮物 按一下丟一個 掉到地面 玩家去撿 有人撿到就馬上消失」): the chair drops one present; what is inside is drawn when it is picked up */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {}
      const id = Math.random().toString(36).slice(2, 10), at = Date.now(), x = Math.max(-200, Math.min(260, Number(b.x) || 0)), y = Math.max(0, Math.min(60, Number(b.y) || 0)), z = Math.max(-320, Math.min(140, Number(b.z) || 0));
      const G = this.xg || (this.xg = {}); for (const k in G) if (at - G[k].at > 10 * 60e3) delete G[k]; G[id] = { at, by: "" };
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/xgift", { method: "POST", body: JSON.stringify({ id, x, y, z, at }) }).catch(() => {})));
      return json({ ok: true, id, x, y, z, at });
    }
    if (url.pathname === "/xgclaim" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch {}
      const G = this.xg || (this.xg = {}), g = G[String(b.id || "")], uid = clean(b.uid, 40) || "";
      if (!g || !uid || Date.now() - g.at > 10 * 60e3) return json({ ok: false, gone: true });
      if (g.by) return json({ ok: false, taken: true });
      g.by = uid; const r = Math.random(), ri = (a, c) => a + Math.floor(Math.random() * (c - a + 1));
      const prize = r < .28 ? { k: "sb", n: ri(3, 10) } : r < .52 ? { k: "coin", n: ri(1, 20) * 50 } : r < .64 ? { k: "tok", n: ri(1, 3) } : r < .76 ? { k: "dht", n: Math.random() < .7 ? 1 : Math.random() < .7 ? 2 : 3 } : r < .9 ? { k: "food", n: ri(1, 3), f: ["cg", "treat", "can"][ri(0, 2)] } : { k: "wd", n: ri(1, 3) };
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/xgx", { method: "POST", body: JSON.stringify({ id: b.id }) }).catch(() => {})));
      return json({ ok: true, ...prize });
    }
    if (url.pathname === "/hbclaim" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch {}
      const hb = this.hb || (this.hb = await this.ctx.storage.get("hb")); const i = b.i | 0, uid = clean(b.uid, 40) || "";
      if (!hb || hb.id !== b.id || Date.now() - hb.at > 60000 || i < 0 || i >= hb.n || !uid) return json({ ok: false, gone: true });
      if ((hb.per[uid] || 0) >= 3) return json({ ok: false, max: true });
      if (hb.taken[i]) return json({ ok: false, taken: true });
      hb.taken[i] = uid; hb.per[uid] = (hb.per[uid] || 0) + 1; await this.ctx.storage.put("hb", hb);
      return json({ ok: true, amt: hb.amt[i], tok: (hb.tok && hb.tok[i]) || 0, got: hb.per[uid] });
    }
    if (url.pathname === "/fireworks" && req.method === "POST") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      // which show (0 classic 218 s, 1 春櫻 97 s, 2 龍騰 126 s, 3 眾神 186 s) and the chair's closing words; it starts 10 s from now so every phone can fetch the song first
      let b = {}; try { b = await req.json(); } catch {}
      return json(await this.runFw(b.sh, b.txt, b.cu));
    }
    if (url.pathname === "/devtrust") { /* trusted chair devices: GET the list, POST {name} (password only) to add this device, POST {op:"del",id} to remove one */
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      const TD = (await this.ctx.storage.get("TD")) || {}; let b = {}; if (req.method === "POST") { try { b = await req.json(); } catch {} }
      const list = () => Object.entries(TD).map(([id, v]) => ({ id, n: v.n, at: v.at, used: v.used || v.at })).sort((x, y) => y.used - x.used);
      if (req.method === "POST" && b.op === "del") { delete TD[String(b.id || "")]; await this.ctx.storage.put("TD", TD); return json({ ok: true, list: list() }); }
      if (req.method === "POST") { if (auth.dev) return json({ ok: false, needPw: true }); if (Object.keys(TD).length >= 20) return json({ ok: false, full: true });
        const tb = new Uint8Array(24); crypto.getRandomValues(tb); const t = Array.from(tb).map(x => x.toString(16).padStart(2, "0")).join("");
        const th = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("td|" + t)))).map(x => x.toString(16).padStart(2, "0")).join("");
        const id = Math.random().toString(36).slice(2, 10), now = Date.now(); TD[id] = { h: th, n: clean(b.name, 24) || "設備", at: now, used: now }; await this.ctx.storage.put("TD", TD); return json({ ok: true, tok: t, id, list: list() }); }
      return json({ ok: true, list: list() });
    }
    /* 語無倫次 (12/12 主委): players whose words come out as praise for the chair — kept by player ID; the chair adds/removes */
    if (url.pathname === "/gib") {
      const G = (await this.ctx.storage.get("gib")) || {};
      if (req.method !== "POST") return json({ ok: true, list: G });
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {} const id = String(b.id || "").replace(/[^a-z0-9]/g, "").slice(0, 16); if (!id) return json({ ok: false });
      if (b.on) G[id] = { n: String(b.n || "").replace(/[<>]/g, "").slice(0, 16) || "香客", at: Date.now() }; else delete G[id];
      await this.ctx.storage.put("gib", G); this.gib = G;
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/hb", { method: "POST", body: JSON.stringify({ t: "gib", list: G }) }).catch(() => {})));
      return json({ ok: true, list: G });
    }
    if (url.pathname === "/jail") { /* 關禁閉 (12/3 主委): who is in a tetrapod on the beach — kept here so it holds across logouts; the chair adds/removes */
      const J = (await this.ctx.storage.get("jail")) || {};
      if (req.method !== "POST") return json({ ok: true, list: J });
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      let b = {}; try { b = await req.json(); } catch {} const id = String(b.id || "").replace(/[^a-z0-9-]/g, "").slice(0, 40); if (!id) return json({ ok: false });
      if (b.on) { const num = v => Math.max(-2000, Math.min(2000, Math.round((Number(v) || 0) * 100) / 100));
        if (b.k === "hang") { if (!J[id] || J[id].k !== "hang") { const used = new Set(Object.values(J).filter(v => v.k === "hang").map(v => v.h)); let h = 0; while (used.has(h)) h++; if (h >= 5) return json({ ok: false, full: true }); const o = J[id] || {}; J[id] = { k: "hang", h, n: o.n, t: o.t, l: o.l }; } } /* (12/10 主委「綁繩子 吊在牌樓下」: five places under the 牌樓) */
        else if (b.k === "float") { const o = J[id] || {}; J[id] = { k: "float", x: num(b.x), z: num(b.z), r: num(b.r), n: o.n, t: o.t, l: o.l }; } /* (12/12 主委「禁閉加上一個無重力浮空版本」: floats where they stood) */
        else if (b.k === "tie") { const o = J[id] || {}; J[id] = { k: "tie", x: num(b.x), z: num(b.z), r: num(b.r), n: o.n, t: o.t, l: o.l }; } /* (12/3 主委「關禁閉增加一個綁在原地」) */
        else { if (!J[id] || J[id].k) { const used = new Set(Object.values(J).filter(v => !v.k).map(v => v.s)); let s = 0; while (used.has(s)) s++; if (s >= 27) return json({ ok: false, full: true }); const o = J[id] || {}; J[id] = { s, n: o.n, t: o.t, l: o.l }; } }
        const l = Array.isArray(b.l) ? b.l.slice(0, 40).map(v => Math.max(0, Math.min(999, Math.floor(Number(v) || 0)))) : (J[id].l || null);
        Object.assign(J[id], { n: clean(b.n, 16) || J[id].n || "香客", t: typeof b.t === "string" ? clean(b.t, 48) : (J[id].t || ""), l, at: Date.now() }); }
      else delete J[id];
      await this.ctx.storage.put("jail", J);
      await Promise.all(Array.from({ length: HALLS }, (_, h) => this.env.HALL.get(this.env.HALL.idFromName("hall-" + h)).fetch("https://hall/hb", { method: "POST", body: JSON.stringify({ t: "jail", list: J }) }).catch(() => {})));
      return json({ ok: true, list: J });
    }
    if (url.pathname === "/msgimg") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      const k = String(url.searchParams.get("k") || ""); if (!/^mi:\d+-[0-2]$/.test(k)) return json({ ok: false });
      const d = await this.ctx.storage.get(k); return json(d ? { ok: true, d } : { ok: false });
    }
    if (url.pathname === "/msgs") {
      const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
      return json({ ok: true, msgs: (await this.ctx.storage.get("msgs")) || [] });
    }
    // 光明燈: every lit lamp stays lit until its owner turns it off
    if (url.pathname === "/lamps") { const m = (await this.ctx.storage.get("lamps")) || {}; return json({ lit: Object.keys(m).map(Number) }); }
    if (url.pathname === "/lamp" && req.method === "POST") {
      const i = parseInt(url.searchParams.get("i"), 10), id = clean(url.searchParams.get("id"), 16), off = url.searchParams.get("off") === "1";
      if (!(i >= 0 && i < LAMPS) || !id) return json({ ok: false });
      const m = (await this.ctx.storage.get("lamps")) || {};
      if (off) { if (m[i] === id) delete m[i]; } else if (!m[i]) { for (const k in m) if (m[k] === id) delete m[k]; m[i] = id; }
      await this.ctx.storage.put("lamps", m); return json({ ok: true, lit: Object.keys(m).map(Number) });
    }
    // 許願樹: newest 300 wishes, one per person every 10 seconds
    if (url.pathname === "/wishes") { return json({ wishes: (await this.ctx.storage.get("wishes")) || [] }); }
    if (url.pathname === "/wish" && req.method === "POST") {
      let b = {}; try { b = await req.json(); } catch {}
      const text = clean(b.text, 40), name = (addsLine(b.name) ? "" : clean(b.name, 10)) || "香客", id = clean(b.id, 16);
      if (!text || looksLikeAd(text)) return json({ ok: false });
      this.last = this.last || new Map(); const now = Date.now(); if (id && now - (this.last.get(id) || 0) < 10000) return json({ ok: false, slow: true }); if (id) this.last.set(id, now);
      const w = (await this.ctx.storage.get("wishes")) || []; w.unshift({ name, text, at: now, ...(id ? { id } : {}) }); /* (12/12 15:56 主委「所有的玩家名子 例如香客留言 聊天室 等 主委都可以點擊 做所有的互動 例如送東西 送貓咪 看ID內容 等所有互動」) the writer's player ID, so the chair can tap the name */ await this.ctx.storage.put("wishes", w.slice(0, 300)); return json({ ok: true });
    }
    let c = (await this.ctx.storage.get("c")) || new Array(HALLS).fill(0);
    if (url.pathname === "/set") { const h = parseInt(url.searchParams.get("h"), 10), n = parseInt(url.searchParams.get("n"), 10); if (h >= 0 && h < HALLS && n >= 0) { c[h] = n; await this.ctx.storage.put("c", c); try { const tot = c.reduce((a, v) => a + v, 0), hr = new Date(Date.now() + 8 * 3600000).getUTCHours(); await this.stMax("peak", tot); await this.stMax("h" + String(hr).padStart(2, "0"), tot); } catch {} } return new Response("ok"); }
    return new Response(JSON.stringify({ cap: CAP, counts: c }));
  }
}
