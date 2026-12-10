const B = require("./big2.js"); const a = require("assert");
const c = (r, s) => r * 4 + s; // r: 0=3..12=2
a.ok(B.beats([c(12, 0)], [c(11, 3)]), "2 beats A");
a.ok(B.beats([c(5, 3)], [c(5, 2)]), "♠ beats ♥ same rank");
a.ok(!B.beats([c(5, 1), c(5, 2)], [c(4, 0)]), "pair can't beat single");
a.strictEqual(B.kind([c(0, 0), c(1, 1), c(2, 2), c(3, 3), c(4, 0)]).k, 1, "straight");
a.strictEqual(B.kind([c(0, 2), c(3, 2), c(5, 2), c(7, 2), c(9, 2)]).k, 2, "flush");
a.strictEqual(B.kind([c(4, 0), c(4, 1), c(4, 2), c(9, 0), c(9, 1)]).k, 3, "full house");
a.strictEqual(B.kind([c(4, 0), c(4, 1), c(4, 2), c(4, 3), c(9, 1)]).k, 4, "four of a kind");
a.strictEqual(B.kind([c(2, 1), c(3, 1), c(4, 1), c(5, 1), c(6, 1)]).k, 5, "straight flush");
a.ok(B.beats([c(4, 0), c(4, 1), c(4, 2), c(4, 3), c(9, 1)], [c(0, 0), c(1, 1), c(2, 2), c(3, 3), c(4, 0)]), "四條 beats 順子");
a.strictEqual(B.kind([c(10, 0), c(11, 1), c(12, 2), c(0, 3), c(1, 0)]), null, "no wrap Q K A 2 3? (K A 2 3 4)");
a.ok(B.kind([c(11, 0), c(12, 1), c(0, 2), c(1, 3), c(2, 0)]), "A2345 ok");
let wins = [0, 0, 0, 0]; for (let s = 1; s <= 300; s++) { const g = B.game(s); wins[g.win]++; }
console.log("300 bot games ok, wins by seat", wins);
