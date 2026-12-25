// 丹藥的伺服器測試（扮演想鑽漏洞的玩家）。先在別的資料夾裝：npm i miniflare@4.20250924.0 esbuild，把這個檔複製過去，再跑 REPO=<專案路徑> node dan.mjs
import { Miniflare } from "miniflare"; import { build } from "esbuild"; import fs from "fs";
const R=(process.env.REPO||".")+"/", W=process.cwd();
await build({entryPoints:[R+"src/worker.js"],bundle:true,format:"esm",outfile:W+"/w.mjs",external:["cloudflare:*"],loader:{".json":"json"},logLevel:"error"});
fs.rmSync(W+"/do",{recursive:true,force:true});
const opt={modules:true,scriptPath:W+"/w.mjs",compatibilityDate:"2025-09-24",durableObjects:{HALL:{className:"Hall",useSQLite:true},LOBBY:{className:"Lobby",useSQLite:true}},durableObjectsPersist:W+"/do",bindings:{ADMIN_KEY:"boss-secret"},serviceBindings:{ASSETS:()=>new Response("asset",{status:404})}};
let mf=new Miniflare(opt); let bad=0; const ok=(n,c,x)=>{ console.log(c?"✓":"✗",n,c?"":JSON.stringify(x)); if(!c) bad++; };
const hx=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join(""), rid=()=>hx();
const call=async(u,path,body,h={})=>{ const r=await mf.dispatchFetch("https://x"+path,{method:body?"POST":"GET",headers:{"content-type":"application/json",cookie:"mzu="+u,"cf-connecting-ip":h.ip||"1.1.1.1",...h},body:body?JSON.stringify(body):undefined}); const t=await r.text(); try{ return JSON.parse(t); }catch{ return {raw:t,s:r.status}; } };
const K={"x-key":"boss-secret"}, A=hx(), B=hx(), C=hx(); const D=async u=>(await call(u,"/dan")).dan;
// characters
const {snap}={snap:"MZ-"+"A".repeat(60)}; const pid={}; for(const [u,n] of [[A,"aaaaaaaa1"],[B,"bbbbbbbb1"]]){ const j=await call(u,"/me",{snap,id:n}); pid[u]=j.pid; ok("建立角色 "+n,j.ok&&j.pid,j); }
let j=await call(A,"/dan",{op:"give",to:pid[A],k:"d1",n:5,rid:rid()}); ok("玩家沒有密碼想送自己：拒絕",!j.ok&&!(await D(A)).n.d1,j);
j=await call(A,"/dan",{op:"give",to:"me",k:"d1",n:5,rid:rid()},{"x-key":"guess",ip:"9.9.9.9"}); ok("亂猜密碼：拒絕",!j.ok&&!(await D(A)).n.d1,j);
j=await call(A,"/dan",{op:"give",to:"me",k:"d1",n:5,rid:rid()},{"x-key":"dev:"+hx(),ip:"9.9.9.8"}); ok("假的信任設備：拒絕",!j.ok,j);
j=await call(A,"/dan",{op:"use",k:"d1",rid:rid()}); ok("沒有丹藥硬要使用：拒絕",!j.ok&&j.none&&j.dan.left===0,j);
j=await call(C,"/dan",{op:"give",to:pid[A],k:"d5",n:1,rid:rid()},K); ok("主委送 1 顆健康丹：收到",j.ok&&(await D(A)).n.d5===1,j);
{ const r=await Promise.all(Array.from({length:60},()=>call(A,"/dan",{op:"use",k:"d5",rid:rid()}))); const d=await D(A); ok("1 顆同時按 60 次：只成功 1 次、只有 5 分鐘",r.filter(q=>q.ok).length===1&&!d.n.d5&&d.left<=300000&&d.left>290000,[r.filter(q=>q.ok).length,d]); }
{ const g=rid(); await Promise.all(Array.from({length:20},()=>call(C,"/dan",{op:"give",to:pid[B],k:"d1",n:2,rid:g},K))); ok("主委同一次送出重送 20 次：只多 2 顆",(await D(B)).n.d1===2,await D(B)); }
{ const g=rid(); const r=await Promise.all(Array.from({length:20},()=>call(B,"/dan",{op:"use",k:"d1",rid:g}))); const d=await D(B); ok("同一次使用重送 20 次：只扣 1 顆、只加 1 小時",d.n.d1===1&&d.left<=3600000&&r.every(q=>q.ok),d); }
for(const k of ["__proto__","constructor","toString","d6","D1","",null,["d1"]]){ j=await call(B,"/dan",{op:"use",k,rid:rid()}); if(j.ok&&JSON.stringify(k)!=='["d1"]') ok("怪種類 "+k,false,j); } { const d=await D(B); console.log("  (after odd kinds)",JSON.stringify(d.n)); }
await call(C,"/dan",{op:"give",to:pid[B],k:"d2",n:1,rid:rid()},K);
for(const n of [0,-1,1.5,21,1e9,"5",null,NaN]){ j=await call(C,"/dan",{op:"give",to:pid[B],k:"d3",n,rid:rid()},K); if(j.ok) ok("怪數量 "+n,false,j); } ok("怪種類、怪數量全部擋掉",!(await D(B)).n.d3,await D(B));
for(const q of ["","abc","x".repeat(50),undefined]){ j=await call(B,"/dan",{op:"use",k:"d2",rid:q}); if(j.ok) ok("沒有編號 "+q,false,j); } ok("沒有編號不能用",(await D(B)).n.d2===1);
// saves
let s=await call(A,"/save?s=1"); const full={bag:{coins:300,items:{},poems:[],dan:{d1:99},n:{d1:99},DN:{d1:99},lf:{dan:{n:{d1:99},until:9e15}}},me:{name:"測試",dan:{d1:99}}};
j=await call(A,"/save",{sid:s.sid,full,q:1,dan:{n:{d1:99}}}); ok("把 99 顆寫進存檔：存檔照收，丹藥還是 0",j.ok&&!(await D(A)).n.d1,[j,await D(A)]);
j=await call(A,"/save",{sid:s.sid,set:{"b.dan":{d1:9},"l.dan":{d1:9}},q:2}); ok("只存一部分也一樣",!(await D(A)).n.d1);
// restore an old save after using
{ await call(C,"/dan",{op:"give",to:pid[A],k:"d4",n:1,rid:rid()},K); await call(A,"/save",{sid:s.sid,full,q:3}); const me=await call(A,"/me"); j=await call(A,"/dan",{op:"use",k:"d4",rid:rid()}); const lk=await call(C,"/lookup/restore",{code:me.p.code,k:99},K); ok("用掉以後還原舊存檔：不會變回來（還原 "+(lk.ok?"成功":"沒有舊檔")+"）",j.ok&&!(await D(A)).n.d4,[lk,await D(A)]);
  const cl=await call(hx(),"/me/claim",{code:me.p.code}); const d=(await call(A,"/dan")).dan; ok("用取回碼換手機：同一本帳，不會多一份",cl.ok&&cl.u===A&&!d.n.d4&&d.left>0,cl); }
j=await call(A,"/pgift",{to:pid[B],it:[["dan","d1",1],["x","d1",1]]}); ok("玩家互送丹藥：不行",!j.ok&&(await D(B)).n.d1===1,j);
j=await call(A,"/xbox",{it:["dan","d1",1]}); ok("聖誕交換放丹藥：沒有用",(await D(A)).n.d1===undefined,j);
j=await call(A,"/gift",{to:pid[A],kind:"dan",k:"d1",n:9}); ok("玩家打主委送禮的門：拒絕",!j.ok,j);
j=await call(B,"/dan",{op:"use",k:"d1",rid:rid()},{"x-uid":A}); ok("假冒別人的編號標頭：只會用到自己的",j.ok&&!(await D(B)).n.d1,j);
{ const d=await D(B); ok("兩顆 1 小時接在一起：約 2 小時",d.left>7190000&&d.left<=7200000,d); }
j=await call(C,"/dan",{op:"give",to:"zzzzzzzz9",k:"d1",n:1,rid:rid()},K); ok("送給不存在的玩家：說找不到",!j.ok&&j.nouser,j);
// everyone (12/25 20:21): each character once, also those who are not connected; nobody without the key; no new account afterwards
{ const E=hx(), F=hx(), N=hx(), n=async u=>((await D(u)).n.d2)|0, a0=await n(A), b0=await n(B), c0=await n(C); await call(E,"/me",{snap,id:"eeeeeeee1"});
  j=await call(A,"/dan",{op:"give",to:"all",k:"d2",n:3,rid:rid()}); ok("玩家沒有密碼想送全部：拒絕",!j.ok&&await n(A)===a0&&await n(E)===0,j);
  const g=rid(); const R=await Promise.all(Array.from({length:12},()=>call(C,"/dan",{op:"give",to:"all",k:"d2",n:3,rid:g},K))); ok("主委送全部玩家：成功（重送 12 次）",R.every(q=>q.ok&&q.all),R[0]);
  await Promise.all(Array.from({length:15},()=>call(E,"/gifts"))); await Promise.all(Array.from({length:15},()=>call(E,"/dan")));
  ok("每個人剛好多 3 顆，不在線上的進來也有，主委自己也有",await n(A)===a0+3&&await n(B)===b0+3&&await n(E)===3&&await n(C)===c0+3,[await n(A),await n(B),await n(E),await n(C)]);
  await call(N,"/me",{snap,id:"nnnnnnnn1"}); await call(N,"/gifts"); ok("送完才開的新角色：沒有",await n(N)===0,await D(N)); ok("從來沒存過角色的人來問：沒有",await n(F)===0);
  for(let i=0;i<3;i++) await call(E,"/dan",{op:"use",k:"d2",rid:rid()}); await call(E,"/gifts"); ok("用完再進來：不會再領一次",await n(E)===0,await D(E));
  const me=await call(E,"/me"), cl=await call(hx(),"/me/claim",{code:me.p.code}); await call(E,"/dan"); ok("用取回碼換手機再領：不行",cl.ok&&await n(E)===0,cl);
  await call(C,"/dan",{op:"give",to:"all",k:"d2",n:1,rid:rid()},K); ok("第二次送全部：新角色這次也有，每人多 1 顆",await n(N)===1&&await n(E)===1&&await n(A)===a0+4,[await n(N),await n(E),await n(A)]);
  await call(E,"/dan",{op:"use",k:"d2",rid:rid()}); for(const [u,k] of [[B,b0+4],[A,a0+4]]) for(let i=0;i<k;i++) await call(u,"/dan",{op:"use",k:"d2",rid:rid()}); }
// online
{ const r=await mf.dispatchFetch("https://x/ws?hall=0&id="+pid[B],{headers:{Upgrade:"websocket",cookie:"mzu="+B}}); const ws=r.webSocket; let got=0; if(ws){ ws.accept(); ws.addEventListener("message",m=>{ if(String(m.data).includes('"gift"')) got++; }); await new Promise(f=>setTimeout(f,400)); }
  j=await call(C,"/dan",{op:"give",to:"online",k:"d3",n:1,rid:rid()},K); await new Promise(f=>setTimeout(f,300)); ok("送現在在線上的人：在線的收到、不在線的沒有",j.ok&&j.sent===1&&(await D(B)).n.d3===1&&!(await D(A)).n.d3&&got>0,[j,got,await D(B)]); }
j=await call(B,"/gifts"); ok("一般收禮時會一起帶數量",j.dan&&j.dan.n.d3===1,j); j=await call(B,"/evt"); ok("活動時間附伺服器現在時間",Math.abs(j.now-Date.now())<5000,j);
for(let i=0;i<7;i++) await call(C,"/dan",{op:"give",to:pid[B],k:"d5",n:20,rid:rid()},K); ok("一種最多 99 顆",(await D(B)).n.d5===99);
const b4=await D(B); await mf.dispose(); mf=new Miniflare(opt); const af=await D(B); ok("伺服器重開：數量和時間都還在",JSON.stringify(af.n)===JSON.stringify(b4.n)&&af.left>0&&af.left<=b4.left,[b4,af]);
await mf.dispose(); console.log(bad?bad+" 個沒過":"全部通過"); process.exit(bad?1:0);
