// 物品賣價表：從 public/index.html 讀魚、昆蟲、挖到的東西的價錢，寫進 src/prices.js（伺服器防竄改用來算「賣東西最多能拿多少」）。
//   node tools/test/prices.mjs          重新產生
//   node tools/test/prices.mjs --check  只檢查有沒有過期（tools/test/chk.sh 會跑）
import fs from "node:fs"; import vm from "node:vm";
const root = new URL("../../", import.meta.url), rd = f => fs.readFileSync(new URL(f, root), "utf8"), S = rd("public/index.html");
const cut = (from, to) => { const a = S.indexOf(from); if (a < 0) throw Error("找不到 " + from); const b = S.indexOf(to, a); if (b < 0) throw Error("找不到 " + to); return S.slice(a, b); };
const W = {}; W.window = W; vm.createContext(W);
vm.runInContext(rd("public/v35/moon67/shoal/fish.js"), W); vm.runInContext(rd("public/v35/moon67/dig/items.js"), W);
const FISH = vm.runInContext("(()=>{" + cut("const FISH=[\n", "const FBY={}") + ";return FISH})()", W);
const priceK = vm.runInContext("(()=>{" + cut("const priceK=", "\n") + ";return priceK})()", W);
const BUGS = vm.runInContext("(()=>{" + cut("const BUGS=[", "/* (11/22 晚 主委「昆蟲價格太高了") + ";return BUGS})()", W);
const DIGS = vm.runInContext("(()=>{" + cut("const DIGS=[ /* id, name, picture, kind", "const DIG_BY=") + ";return DIGS})()", W);
const hb = S.indexOf("const hillBugs50="), hr = vm.runInContext(/r=(\[[\d,]+\])\[i\]/.exec(S.slice(hb, hb + 1500))[1], W), hp = vm.runInContext(/k!=="flat",(\[[\d,]+\])\[r\]/.exec(S.slice(hb, hb + 2500))[1], W);
const f = {}, b = {}, d = {}, name = {};
const hill = W.MirrorFish55.list; for (const q of FISH.concat(hill)) { f[q.id] = Math.ceil(q.p * priceK(q) * 1.2); name[q.id] = q.n; }
for (const q of BUGS) { b[q[0]] = q[8]; name[q[0]] = q[1]; } const hl = vm.runInContext("(" + /const HILL_LEG=(\{[^}]*\})/.exec(S)[1] + ")", W); hr.forEach((r, i) => { b["mb50_" + i] = hl[i] || hp[r]; });
for (const q of DIGS.concat(W.HillDig57.all)) if (q[3] !== "special" && q[4] > 0) { d[q[0]] = q[4]; name[q[0]] = q[1]; }
const out = `/* 產生的檔案，不要手改：node tools/test/prices.mjs（賣價改了就重跑）。每樣東西一個最多能賣多少平安幣。 */\nexport const PRICE = ${JSON.stringify({ f, b, d })};\n`;
const F = new URL("src/prices.js", root);
if (process.argv.includes("--check")) { if (fs.readFileSync(F, "utf8") !== out) { console.log("src/prices.js 過期了，請跑 node tools/test/prices.mjs"); process.exit(1); } console.log("賣價表 OK"); }
else { fs.writeFileSync(F, out); const top = o => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, v]) => (name[k] || k) + " " + v).join("、"); console.log(Object.keys(f).length, Object.keys(b).length, Object.keys(d).length, "\n魚", top(f), "\n蟲", top(b), "\n挖", top(d)); }
