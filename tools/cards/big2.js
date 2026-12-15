/* 大老二（台灣規則）的規則引擎：給之後的牌桌（伺服器發牌、判斷出牌）和電腦玩家用。不碰畫面。
   牌 0–51：點數 = Math.floor(id/4)（0 是 3 … 11 是 A、12 是 2），花色 = id%4（0 梅花 ♣ < 1 方塊 ♦ < 2 紅心 ♥ < 3 黑桃 ♠），id 越大越大。
   牌型：單張、對子、五張（順子 < 同花 < 葫蘆 < 鐵支 < 同花順）。同一種牌型才能比，五張可以壓五張的比較小的牌型。
   順子不繞回（J Q K A 2 可以，Q K A 2 3 不行）；A 2 3 4 5 和 2 3 4 5 6 算最小的順子（台灣常見規則，之後可以改 RULES）。 */
const RULES = { triple: false, smallStraights: true };
const SUIT = ["♣", "♦", "♥", "♠"], RANK = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
const rk = c => Math.floor(c / 4), st = c => c % 4, name = c => SUIT[st(c)] + RANK[rk(c)];
function deal(seed) { const d = [...Array(52).keys()]; let s = seed >>> 0 || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return [0, 1, 2, 3].map(p => d.slice(p * 13, p * 13 + 13).sort((a, b) => a - b)); }
/* what a set of cards is: {t:"single"|"pair"|"triple"|"five", k: category 1–5 for five, v: a number to compare within the same type} or null */
function kind(cards) { const c = [...cards].sort((a, b) => a - b), n = c.length; if (!n) return null; const R = c.map(rk);
  if (n === 1) return { t: "single", v: c[0] };
  if (n === 2) return R[0] === R[1] ? { t: "pair", v: c[1] } : null;
  if (n === 3) return RULES.triple && R[0] === R[2] ? { t: "triple", v: R[0] } : null;
  if (n !== 5) return null;
  const cnt = {}; R.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const groups = Object.entries(cnt).map(([r, k]) => [+r, k]).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const flush = c.every(x => st(x) === st(c[0])); let straight = false, sv = -1;
  const u = [...new Set(R)].sort((a, b) => a - b);
  if (u.length === 5) { if (u[4] - u[0] === 4) { straight = true; sv = c[4]; } /* (the highest card decides) */
    else if (RULES.smallStraights && u.join() === "0,1,2,11,12") { straight = true; sv = -100 + c.find(x => rk(x) === 2); } /* A2345: the lowest, by its 5 */
    else if (RULES.smallStraights && u.join() === "0,1,2,3,12") { straight = true; sv = -50 + c.find(x => rk(x) === 3); } } /* 23456: just above */
  if (straight && flush) return { t: "five", k: 5, v: sv };
  if (groups[0][1] === 4) return { t: "five", k: 4, v: groups[0][0] };
  if (groups[0][1] === 3 && groups[1][1] === 2) return { t: "five", k: 3, v: groups[0][0] };
  if (flush) return { t: "five", k: 2, v: st(c[0]) * 100 + c[4] }; /* (台灣常見：同花先比花色，再比最大張) */
  if (straight) return { t: "five", k: 1, v: sv };
  return null; }
const beats = (a, b) => { const A = kind(a); if (!A) return false; if (!b || !b.length) return true; const B = kind(b); if (!B || A.t !== B.t) return false; if (A.t === "five" && A.k !== B.k) return A.k > B.k; return A.v > B.v; };
/* every legal play from a hand that beats `last` (or any, when leading); `first` = the opening play must hold ♣3 */
function moves(hand, last, first) { const out = [], h = [...hand].sort((a, b) => a - b); const ok = m => (!first || m.includes(0)) && beats(m, last);
  for (const c of h) if (ok([c])) out.push([c]);
  for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) if (rk(h[i]) === rk(h[j]) && ok([h[i], h[j]])) out.push([h[i], h[j]]);
  if (RULES.triple) for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) for (let k = j + 1; k < h.length; k++) if (rk(h[i]) === rk(h[k]) && ok([h[i], h[j], h[k]])) out.push([h[i], h[j], h[k]]);
  if (h.length >= 5) { const n = h.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) { const m = [h[a], h[b], h[c], h[d], h[e]]; if (kind(m) && ok(m)) out.push(m); } }
  return out; }
/* a simple computer player: lead with the smallest thing it can get rid of; follow with the smallest that beats; keep 2s for last */
function botPlay(hand, last, first, othersLeft) { const M = moves(hand, last, first); if (!M.length) return null;
  const score = m => { const K = kind(m); const big = m.filter(c => rk(c) === 12).length; return (K.t === "five" ? -30 + K.k : 0) + (last && last.length ? (K.v / 60) : 0) + big * 20 + Math.max(...m) / 52; };
  if (last && last.length && othersLeft > 3 && Math.min(...M.map(score)) > 18) return null; /* (do not throw a 2 early just to follow) */
  return M.sort((a, b) => score(a) - score(b))[0]; }
/* one table, start to end; the server would keep this and only send each player their own hand */
function game(seed, bots) { const H = deal(seed); let turn = H.findIndex(h => h.includes(0)), last = null, lastBy = -1, passes = 0, first = true; const log = [];
  for (let step = 0; step < 400; step++) { const lead = !last; const m = (bots && bots[turn] || botPlay)(H[turn], lead ? null : last, first, Math.min(...H.filter((h, i) => i !== turn).map(h => h.length)));
    if (!m) { if (lead) throw new Error("leader must play"); passes++; log.push([turn, "pass"]); if (passes >= 3) { last = null; passes = 0; turn = lastBy; continue; } }
    else { if (!beats(m, lead ? null : last) || (first && !m.includes(0))) throw new Error("illegal " + m.map(name)); H[turn] = H[turn].filter(c => !m.includes(c)); last = m; lastBy = turn; passes = 0; first = false; log.push([turn, m.map(name).join(" ")]); if (!H[turn].length) return { win: turn, left: H.map(h => h.length), log, score: H.map(h => -(h.length * (h.length >= 10 ? 3 : h.length >= 8 ? 2 : 1)) * (h.some(c => rk(c) === 12) ? 2 : 1)) }; }
    turn = (turn + 1) % 4; }
  throw new Error("too long"); }
if (typeof module !== "undefined") module.exports = { RULES, deal, kind, beats, moves, botPlay, game, name, rk, st };
