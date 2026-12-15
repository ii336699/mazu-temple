/* 台灣十六張麻將的規則核心（大概版）：牌、胡牌判定、聽哪些牌、算台數的一部分、電腦玩家打哪張。之後牌桌放在伺服器，這裡的函式兩邊共用。
   牌種 0–33：0–8 一到九萬、9–17 一到九筒、18–26 一到九條、27–30 東南西北、31–33 中發白；34–41 花牌（春夏秋冬梅蘭竹菊），每種花一張、其他每種四張，共 144 張。
   手牌 16 張，胡的時候 17 張 = 5 組（順子或刻子）+ 1 對；吃、碰、槓出去的組不用再判斷。 */
const NAME = [..."一二三四五六七八九"].map(n => n + "萬").concat([..."一二三四五六七八九"].map(n => n + "筒"), [..."一二三四五六七八九"].map(n => n + "條"), ["東", "南", "西", "北", "中", "發", "白"], ["春", "夏", "秋", "冬", "梅", "蘭", "竹", "菊"]);
const suit = t => t < 27 ? Math.floor(t / 9) : t < 34 ? 3 : 4; /* 0 萬 1 筒 2 條 3 字 4 花 */
function wall(seed) { const w = []; for (let t = 0; t < 34; t++) for (let k = 0; k < 4; k++) w.push(t); for (let f = 34; f < 42; f++) w.push(f); let s = seed >>> 0 || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; } return w; }
const counts = tiles => { const c = Array(34).fill(0); tiles.forEach(t => { if (t < 34) c[t]++; }); return c; };
/* can these counts be cut into n melds (no pair)? */
function melds(c, n) { let i = c.findIndex(x => x > 0); if (i < 0) return n === 0; if (n <= 0) return false;
  if (c[i] >= 3) { c[i] -= 3; const ok = melds(c, n - 1); c[i] += 3; if (ok) return true; }
  if (i < 27 && i % 9 <= 6 && c[i + 1] > 0 && c[i + 2] > 0) { c[i]--; c[i + 1]--; c[i + 2]--; const ok = melds(c, n - 1); c[i]++; c[i + 1]++; c[i + 2]++; if (ok) return true; }
  return false; }
/* hidden: the tiles still in the hand (17 − 3 per open meld); open: how many melds are already out */
function canWin(hidden, open) { const c = counts(hidden), need = 5 - (open || 0); if (hidden.filter(t => t < 34).length !== need * 3 + 2) return false;
  for (let p = 0; p < 34; p++) if (c[p] >= 2) { c[p] -= 2; const ok = melds(c, need); c[p] += 2; if (ok) return true; } return false; }
const waits = (hidden, open) => [...Array(34).keys()].filter(t => counts(hidden)[t] < 4 && canWin(hidden.concat([t]), open));
/* a few of the usual 台 (enough to play; the full list is in the design doc) */
function tai(o) { /* o: {hidden, open:[{t:"chi"|"pon"|"kan",tiles}], win, self (自摸), dealer, streak, flowers:[], seatWind 0–3, roundWind 0–3, last (海底) } */
  const all = o.hidden.concat(...o.open.map(m => m.tiles)), T = []; const add = (n, k) => T.push([n, k]);
  if (o.dealer) add("莊家", 1 + 2 * (o.streak || 0)); if (!o.open.length) add(o.self ? "門清自摸" : "門清", o.self ? 3 : 1); else if (o.self) add("自摸", 1);
  const su = new Set(all.filter(t => t < 27).map(suit)), hon = all.some(t => t >= 27 && t < 34);
  if (su.size === 1 && !hon) add("清一色", 8); else if (su.size === 1 && hon) add("混一色", 4); else if (su.size === 0) add("字一色", 16);
  const c = counts(all); for (const d of [31, 32, 33]) if (c[d] >= 3) add(NAME[d], 1); if (c[27 + (o.seatWind || 0)] >= 3) add("門風", 1); if (c[27 + (o.roundWind || 0)] >= 3) add("圈風", 1);
  const fl = (o.flowers || []).length; if (fl) add("花牌", fl >= 8 ? 8 : fl);
  if (o.last) add(o.self ? "海底撈月" : "河底撈魚", 1);
  { const h = counts(o.hidden); let pairOnly = true; for (let p = 0; p < 34; p++) if (h[p] >= 2) { h[p] -= 2; const allPon = h.every(x => x % 3 === 0); h[p] += 2; if (allPon && o.open.every(m => m.t !== "chi")) { add("碰碰胡", 4); break; } } }
  return { list: T, total: T.reduce((a, b) => a + b[1], 0) }; }
/* a simple computer player: throw the tile that helps least (lonely honours first, then edge tiles far from neighbours) */
function botDiscard(hidden) { const c = counts(hidden); let best = hidden[0], bs = 1e9;
  for (const t of new Set(hidden)) { if (t >= 34) return t; let s = c[t] * 4; if (t < 27) { const r = t % 9; for (const d of [-2, -1, 1, 2]) { const q = t + d; if (r + d >= 0 && r + d <= 8) s += c[q] * (Math.abs(d) === 1 ? 3 : 1.5); } s += r === 0 || r === 8 ? 0 : 1; } else s -= 1;
    const rest = hidden.slice(); rest.splice(rest.indexOf(t), 1); if (waits(rest, 0).length) s -= 6; if (s < bs) { bs = s; best = t; } }
  return best; }
if (typeof module !== "undefined") module.exports = { NAME, suit, wall, counts, canWin, waits, tai, botDiscard };
