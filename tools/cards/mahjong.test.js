const M = require("./mahjong.js"); const a = require("assert");
const h = s => s.split(" ").map(x => M.NAME.indexOf(x));
a.ok(M.canWin(h("一萬 二萬 三萬 四萬 五萬 六萬 七萬 八萬 九萬 一筒 一筒 一筒 東 東 東 中 中"), 0), "basic win");
a.ok(!M.canWin(h("一萬 二萬 三萬 四萬 五萬 六萬 七萬 八萬 九萬 一筒 一筒 二筒 東 東 東 中 中"), 0), "not win");
a.deepStrictEqual(M.waits(h("一萬 二萬 三萬 四萬 五萬 六萬 七萬 八萬 九萬 一筒 一筒 一筒 東 東 東 中"), 0).map(t => M.NAME[t]), ["中"], "single wait");
const w = M.waits(h("二萬 三萬 四萬 五萬 六萬 七萬 八萬 九萬 九萬 一筒 一筒 一筒 東 東 東 中"), 0).map(t => M.NAME[t]); console.log("waits", w.join(""));
const t = M.tai({ hidden: h("一萬 一萬 一萬 二萬 二萬 二萬 三萬 三萬 三萬 五萬 五萬 五萬 九萬 九萬 九萬 七萬 七萬"), open: [], self: true, dealer: false, flowers: [34] });
console.log("tai", JSON.stringify(t));
// bots self-draw only: how often does someone win within the wall
let wins = 0; for (let s = 1; s <= 200; s++) { const W = M.wall(s); let i = 0; const H = [0, 1, 2, 3].map(() => []); const fl = [[], [], [], []];
  const draw = p => { while (i < W.length - 16) { const x = W[i++]; if (x >= 34) { fl[p].push(x); continue; } return x; } return null; };
  for (let k = 0; k < 16; k++) for (let p = 0; p < 4; p++) H[p].push(draw(p));
  let done = false; for (let turn = 0; !done; turn = (turn + 1) % 4) { const x = draw(turn); if (x == null) break; H[turn].push(x); if (M.canWin(H[turn], 0)) { wins++; done = true; break; } const d = M.botDiscard(H[turn]); H[turn].splice(H[turn].indexOf(d), 1); } }
console.log("200 walls, self-draw-only wins:", wins);
