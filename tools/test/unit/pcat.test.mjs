// 主委「送貓」伺服器測試：node tools/test/unit/pcat.test.mjs
// 把 src/worker.js 的 import 換成假的，放到暫存檔再載入，用假的存檔庫跑 /lookup/pcats 和 /gift kind:"cat"
import fs from "fs"; import os from "os"; import path from "path"; import { fileURLToPath, pathToFileURL } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
let src = fs.readFileSync(path.join(here, "../../../src/worker.js"), "utf8");
src = src.replace('import { DurableObject } from "cloudflare:workers";', "class DurableObject { constructor(ctx, env){ this.ctx=ctx; this.env=env; } }").replace('import { buildPaper } from "../public/paper-gen.js";', "const buildPaper=()=>({});").replace('import NPCN from "../public/npc-names.json";', "const NPCN={patterns:[],pools:{}};");
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "mzw-")), "worker.mjs"); fs.writeFileSync(tmp, src);
const { Lobby } = await import(pathToFileURL(tmp).href); import assert from "assert";
const M=new Map(); const st={get:async k=>M.has(k)?structuredClone(M.get(k)):undefined, put:async(k,v)=>{ if(typeof k==="object"){ for(const [a,b] of Object.entries(k)) M.set(a,structuredClone(b)); } else M.set(k,structuredClone(v)); }, delete:async k=>M.delete(k), list:async()=>new Map(), getAlarm:async()=>null, setAlarm:async()=>{}};
const env={ADMIN_KEY:"secret-key-for-test", HALL:{idFromName:()=>1,get:()=>({fetch:async()=>new Response("{}")})}};
const L=new Lobby({storage:st, waitUntil(){}, blockConcurrencyWhile:f=>f()}, env);
const post=async(path,body,key="secret-key-for-test")=>{ const r=await L.fetch(new Request("https://lobby"+path,{method:"POST",headers:{"content-type":"application/json","x-key":key,"x-uid":"c0ffee00c0ffee00c0ffee00"},body:JSON.stringify(body)})); return r.json(); };
M.set("I:abcdefghij","aa11"); M.set("P:aa11",{code:"ABC1234",fh:[{at:1000,c:5,k:0},{at:2000,c:6,k:1}],f0:{at:500,c:1}});
M.set("F:aa11",{full:{bag:{cat:{s:[],pets:[{sd:22,nm:"小黑",t:3,away:true}]}}}});
M.set("FH:aa11:0",{full:{bag:{cat:{pets:[{sd:11,nm:"五花肉",t:2,tr:{sit:1}},{sd:22,nm:"小黑",t:3}]}}}});
M.set("FH:aa11:1",{full:{bag:{cat:{pets:[{sd:22,nm:"小黑",t:3}]}}}});
M.set("F0:aa11",{full:{bag:{cat:{s:[],pet:{sd:9,nm:"舊貓",t:1}}}}});
let j=await post("/lookup/pcats",{to:"abcdefghij"}); console.log("pcats",JSON.stringify(j));
if(j.unset||j.locked||j.ok===false&&!j.now) { console.log("key check result",j); }
assert.ok(j.ok); assert.deepEqual(j.now.map(p=>[p.nm,p.away]),[["小黑",true]]); assert.deepEqual(j.old.map(p=>p.nm),["五花肉","舊貓"]);
j=await post("/gift",{to:"abcdefghij",kind:"cat",sd:11,n:1,from:"主委"}); assert.ok(j.ok,JSON.stringify(j));
j=await post("/gift",{to:"abcdefghij",kind:"cat",sd:22,n:1,from:"主委"}); assert.ok(j.ok);
j=await post("/gift",{to:"abcdefghij",kind:"cat",sd:9,n:1,from:"主委"}); assert.ok(j.ok);
j=await post("/gift",{to:"abcdefghij",kind:"cat",t:4,nm:"阿福<b>很長很長的名字",n:1,from:"主委"}); assert.ok(j.ok);
const G=M.get("G:aa11"); console.log("stored",JSON.stringify(G.map(g=>[g.kind,g.n,g.cat])));
assert.equal(G.length,4); assert.deepEqual(G[0].cat,{sd:11,nm:"五花肉",t:2,tr:{sit:1}}); assert.equal(G[1].cat.away,true); assert.equal(G[2].cat.nm,"舊貓"); assert.equal(G[3].cat.nw,1); assert.equal(G[3].cat.t,4); assert.ok(!/</.test(G[3].cat.nm)&&G[3].cat.nm.length<=8);
assert.equal((await post("/gift",{to:"abcdefghij",kind:"cat",sd:999,n:1})).why,"no cat");
assert.equal((await post("/gift",{to:"all",kind:"cat",t:1,n:1})).ok,false);
assert.equal((await post("/gift",{to:"zzzzzzzzzz",kind:"cat",t:1,n:1})).nouser,true);
assert.equal((await post("/gift",{to:"abcdefghij",kind:"cat",t:99,n:1})).ok,false);
assert.notEqual((await post("/lookup/pcats",{to:"abcdefghij"},"wrong")).ok,true);
assert.equal((await post("/lookup/pcats",{to:"nobody"})).nouser,true);
// the player picks his gifts up
const r=await L.fetch(new Request("https://lobby/gifts",{headers:{"x-uid":"aa11"}})); const gj=await r.json(); console.log("gifts for player", (gj.gifts||[]).length, (gj.gifts||[]).map(g=>g.cat&&g.cat.nm).join(","));
// coins gift still works the same
assert.ok((await post("/gift",{to:"abcdefghij",kind:"coins",n:50,from:"主委"})).ok);
console.log("ALL SERVER TESTS PASSED");
