// 防竄改規則的測試：node tools/test/guard.mjs
import { guardSave, giftSum } from "../../src/guard.js";
let bad = 0; const ok = (n, c, x) => { if (!c) { bad++; console.log("✗", n, JSON.stringify(x)); } else console.log("✓", n); };
const T0 = Date.UTC(2026, 11, 24, 4), M = 60e3, cp = o => JSON.parse(JSON.stringify(o));
function player(bag) { const P = {}, me = { P, F: null, t: T0 }; me.save = (ch, min = 1, on) => { me.t += min * M; const b = cp(me.F ? me.F.full.bag : bag); ch(b); const full = { bag: b, me: {} }; const r = guardSave(P, me.F, full, me.t, 5000, on);
    const up = Math.max(0, full.bag.coins - (me.F ? me.F.full.bag.coins : full.bag.coins)), d = Math.floor((me.t + 8 * 3600e3) / 864e5); if (!P.w || P.w.d !== d) P.w = { d, c: 0, s: 0 }; P.w.c += up; P.w.s += Math.min(up, r.sold); me.F = { full, at: me.t }; return { ...r, coins: full.bag.coins }; }; me.save(() => {}); return me; }
const bag = x => ({ coins: 5000, gacha: 0, lf: { inv: [], gi: {}, frz: { lv: 1, it: [] }, ...x } });
{ const p = player(bag({ frz: { lv: 1, it: Array.from({ length: 10 }, () => ["icekoi", 90, 0, 0, 0]) } })); const r = p.save(b => { b.lf.frz.it = []; b.coins += 108000; }); ok("冰箱存的 10 條冰之錦鯉一次賣掉 108,000：放行", !r.fix && r.coins === 113000, r); }
{ const p = player(bag({ gi: { "dig:ruby": 200, "dig:sapphire": 100, "bug:xmasfly": 30 } })); const r = p.save(b => { b.lf.gi = {}; b.coins += 600000; }); ok("存了 300 顆寶石一次賣掉 60 萬：放行", !r.fix && r.coins === 605000, r); const q = p.save(b => { b.coins += 20000; }, 5); ok("  同一天再賺一般的錢：放行", !q.fix, q); }
{ const p = player(bag({ inv: [["carp", 50]] })); const r = p.save(b => { b.lf.inv = []; b.coins += 108000; }); ok("只少一條鯉魚卻多 108,000：扣住", r.fix && r.coins === 5000 && p.P.hold.c === 108000, r); }
{ const p = player(bag({})); let r = p.save(b => { b.lf.gi["dig:ruby"] = 900; }); ok("背包憑空多 900 顆紅寶石：東西不動，記下來", !r.fix && p.P.xi > 0 && p.P.gn.at(-1)[1] === "i", p.P); r = p.save(b => { b.lf.gi = {}; b.coins += 1800000; }); ok("  拿去賣：扣住", r.fix && r.coins === 5000, r); }
{ const p = player(bag({})); let tot = 0, held = 0; for (let i = 0; i < 40; i++) { p.save(b => { b.lf.gi["dig:ruby"] = 25; }); const r = p.save(b => { b.lf.gi = {}; b.coins += 50000; }); tot = r.coins; if (r.fix) held++; } ok("一分鐘 25 顆慢慢變出來賣（一天 200 萬）：一天的量到頂就扣住", held > 5 && tot < 1000000, [tot, held]); }
{ const p = player(bag({})); p.P.gx = { at: p.t, ...giftSum([{ kind: "pk", it: Array.from({ length: 10 }, () => ["d", "ruby", 20]) }, { kind: "coins", n: 100000 }]) }; let r = p.save(b => { b.lf.gi["dig:ruby"] = 200; b.coins += 100000; }); ok("主委送 200 顆紅寶石＋10 萬：放行", !r.fix && !p.P.xi, [r, p.P]); r = p.save(b => { b.lf.gi = {}; b.coins += 400000; }); ok("  賣掉主委送的：放行", !r.fix, r); }
{ const p = player(bag({})); const r = p.save(b => { b.coins += 100000; }, 1, { ...giftSum([{ kind: "coins", n: 100000 }]), a: [] }); ok("主委送在線上的人 10 萬：放行", !r.fix, r); }
{ const p = player(bag({ gi: { "dig:new_thing": 10 } })); const r = p.save(b => { b.lf.gi = {}; b.coins += 70000; }); ok("價錢表沒有的新東西用最貴的算：不誤扣", !r.fix && r.coins === 75000, r); }
{ const p = player(bag({ inv: [["kingcrab", 60], ["icekoi", 90]] })); const r = p.save(b => { b.lf.frz.it = b.lf.inv.map(q => [q[0], q[1], 0, 0, 0]); b.lf.inv = []; }); ok("魚從背包放進冰箱：不算賣也不算多", !r.fix && !p.P.xi && r.sold === 0, r); }
console.log(bad ? `${bad} 個沒過` : "全部通過"); process.exit(bad ? 1 : 0);
