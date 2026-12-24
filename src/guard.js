/* 防竄改 (12/24 主委「想辦法做出能避免人家修改遊戲的功能」). The game runs on the player's own phone, so a page can always be told to say
   anything; what counts is what the server agrees to keep. Every save is compared here with the one before it. An amount that cannot come from
   playing is taken out of the save, kept aside (P.hold) and shown to 主委 under 異常偵測, who can hand it back with one tap or drop it. */
import { PRICE } from "./prices.js";
const DAY = 864e5;
/* ornaments no player can get in the game. When one is opened, take it out here and in wtAcc() (public/index.html). A piece 主委 gave (P.ga.a) is always fine. */
const LOCKED_ACC = new Set(("h_mecha h_hero h_racer h_spaceman h_diver h_luckycat h_jackolant h_liondance h_alien h_mimic h_angler h_bigshark " +
  "hb_gold hb_cake hb_fair hb_peacock hb_shell hb_candy hb_tiger hb_crown hb_duck hb_btiger hb_bfly hb_mech hb_phoenix hb_twinravens hb_lunaria hb_hanami").split(" "));
export const lockedAcc = k => LOCKED_ACC.has(k) || (/^cap61_/.test(k) && k !== "cap61_antler" && k !== "cap61_owl");
/* furniture of things that are not open yet: 夢見島 274–275, 鎮民・古董・老家具・畫像・紀念 277–337 (positions in FURN never move) */
export const closedFurn = i => (i >= 274 && i <= 275) || (i >= 277 && i <= 337);
const num = v => { v = Number(v); return Number.isFinite(v) ? v : 0; };

/* 賣東西不是作弊 (12/24 15:13 主委「暴增更多可能是存了很多貴的昆蟲或魚一次賣掉啊」): fish, insects and dug-up things that left the bag (or the
   fridge) in this save explain that much money — the dearest each could be sold for, and what an errand pays for it (×1.3 + 15). A kind that is not in
   the table counts as the dearest of its sort, so something new is never held against a player. */
const TOP = { f: Math.max(...Object.values(PRICE.f)), b: Math.max(...Object.values(PRICE.b)), d: Math.max(...Object.values(PRICE.d)) };
const worth = k => { const t = PRICE[k[0]], v = t[k.slice(2)]; return v === undefined ? TOP[k[0]] : v; };
function stock(bag) { const o = {}, lf = bag && bag.lf || {}, add = (k, n) => { if (n > 0) o[k] = (o[k] || 0) + Math.min(1e6, n); };
  for (const L of [lf.inv, lf.frz && lf.frz.it]) if (Array.isArray(L)) for (const q of L) if (Array.isArray(q)) add("f:" + q[0], 1);
  if (bag && bag.isl && Array.isArray(bag.isl.bk)) for (const q of bag.isl.bk) if (Array.isArray(q)) add((q[0] === "b" ? "b:" : "f:") + q[1], 1); /* (夢見島: caught, still in the basket on the island) */
  if (lf.gi && typeof lf.gi === "object") for (const k in lf.gi) if (k.startsWith("bug:")) add("b:" + k.slice(4), num(lf.gi[k])); else if (k.startsWith("dig:")) add("d:" + k.slice(4), num(lf.gi[k])); return o; }
function moved(a, b) { const A = stock(a), B = stock(b); let out = 0, got = 0; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const d = (B[k] || 0) - (A[k] || 0); if (d < 0) out += -d * (worth(k) * 1.3 + 15); else if (d > 0) got += d * worth(k); } return { out: Math.ceil(out), got: Math.ceil(got) }; }

/* what the gifts waiting for this player add up to (they are handed over by /gifts, so that much may appear in the next saves); v: what the things in them are worth */
export function giftSum(list) { let c = 0, g = 0, v = 0; for (const x of list || []) { if (!x) continue; if (x.kind === "coins") c += num(x.n); if (x.kind === "gacha") g += num(x.n); if (x.kind === "pk") for (const q of Array.isArray(x.it) ? x.it : []) if (Array.isArray(q) && PRICE[q[0]]) v += Math.max(1, num(q[2])) * worth(q[0] + ":" + q[1]); } return { c, g, v: Math.ceil(v) }; }

/* prev: the save in use (or null), full: the one coming in (changed in place), base: coins known some other way when there is no save yet */
export function guardSave(P, F, full, now, base, on) { /* on: sent to everyone online just now */
  const bag = full.bag, old = F && F.full && F.full.bag || null, fix = {}, note = [];
  if (full.me && full.me.sp) full.me.sp = 0; // nobody becomes 主委 through a save
  const free = !!(F && F.pend); // 主委 just gave an earlier code back: its numbers are right by definition
  const g1 = P.gx && now - P.gx.at < 15 * 60e3 ? P.gx : { c: 0, g: 0, v: 0 }, gx = on ? { c: num(g1.c) + num(on.c), g: num(g1.g) + num(on.g), v: num(g1.v) + num(on.v) } : g1, house = P.hx && now - P.hx < 15 * 60e3 ? 90000 : 0;
  const mins = Math.max(0, Math.min(10, (now - (F && F.at || now)) / 60000));
  // things sold: what left the bag pays for that much. Things that could not have been caught (too much at once, or in a day) do not count when they are sold (P.xi).
  const day = Math.floor((now + 8 * 3600e3) / DAY), mv = old ? moved(old, bag) : { out: 0, got: 0 }, X = P.xd && P.xd.d === day ? P.xd : { d: day, v: 0 }; let sold = Math.max(0, mv.out - num(P.xi)); if (mv.out > 0 && P.xi) { P.xi = Math.max(0, num(P.xi) - mv.out); if (!P.xi) delete P.xi; }
  if (old && !free && mv.got > 0) { const lim = Math.min(60000 + mins * 10000, Math.max(0, 300000 - X.v)) + num(gx.v), over = Math.floor(mv.got - lim); if (over > 0) { P.xi = Math.min(2e9, num(P.xi) + over); note.push(["i", mv.got, "jump"]); } if (mv.got > 5000 || P.xd && X.v) P.xd = { d: day, v: Math.min(2e9, X.v + mv.got) }; }
  // coins
  const had = old ? Math.max(0, Math.floor(num(old.coins))) : Math.max(0, Math.floor(num(base)));
  let c = Number(bag.coins); if (!Number.isFinite(c) || c < 0 || c > 1e9) { c = had; fix.coins = had; note.push(["c", 0, "bad"]); } c = Math.floor(c);
  const W = P.w && typeof P.w === "object" ? P.w : null, today = W && W.d === day ? Math.max(0, num(W.c) - num(W.s)) : 0;
  const up = c - had, may = (!old && had <= 300 ? 8000 : 60000 + mins * 10000) + gx.c + house + sold; /* (a brand new character: 300 to start with, plus what its first minutes bring) */
  if (!free && up > 0 && (up > may || (up > 5000 && today + up > 400000 + gx.c + house + sold))) { fix.coins = had; note.push(["c", up, up > may ? "jump" : "day", sold]); hold(P, "c", up, now); c = had; }
  bag.coins = c; sold = Math.min(sold, Math.max(0, c - had));
  // gacha tokens
  const g0 = old ? Math.max(0, Math.floor(num(old.gacha))) : 0; let g = Number(bag.gacha || 0); if (!Number.isFinite(g) || g < 0 || g > 999) g = Math.max(0, Math.min(999, num(g)));
  if (!free && old && g - g0 > 300 + gx.g) { note.push(["g", g - g0, "jump"]); hold(P, "g", g - g0, now); g = g0; fix.gacha = g0; } if (bag.gacha !== undefined || g) bag.gacha = Math.floor(g);
  // ornaments nobody can have
  const own = bag.acc && bag.acc.owned; if (own && typeof own === "object") { const was = old && old.acc && old.acc.owned || {}, gone = []; if (on) for (const k of on.a || []) if (own[k]) { P.ga = P.ga && typeof P.ga === "object" ? P.ga : { a: {}, c: [] }; P.ga.a[k] = P.ga.a[k] || now; } const given = P.ga && P.ga.a || {};
    for (const k of Object.keys(own)) if (own[k] && lockedAcc(k) && !was[k] && !given[k]) { delete own[k]; gone.push(k); for (const s in bag.acc) if (bag.acc[s] === k) bag.acc[s] = 0; }
    if (gone.length) { fix.acc = gone.slice(0, 40); note.push(["a", gone.length, gone.slice(0, 8).join(",")]); } }
  // furniture of things that are not open
  const inv = bag.room && bag.room.inv; if (inv && typeof inv === "object") { const was = old && old.room && old.room.inv || {}; let n = 0; for (const k of Object.keys(inv)) if (closedFurn(+k) && num(inv[k]) > num(was[k])) { n++; if (num(was[k]) > 0) inv[k] = was[k]; else delete inv[k]; } if (n) note.push(["f", n, "closed"]); }
  if (note.length) P.gn = (Array.isArray(P.gn) ? P.gn : []).concat(note.map(x => [now, ...x])).slice(-12);
  return { fix: Object.keys(fix).length ? fix : null, sold };
}
function hold(P, k, n, now) { const H = P.hold && typeof P.hold === "object" ? P.hold : { c: 0, g: 0, at: now, n: 0 }; H[k] = Math.min(2e9, num(H[k]) + n); H.at = now; H.n = (H.n | 0) + 1; P.hold = H; }
