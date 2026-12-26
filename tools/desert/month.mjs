// 每個月 1 號晚上 8 點大掃除（把船再埋起來）對不對：用真的伺服器程式（src/desert.js）快轉一年多。node tools/desert/month.mjs
import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'des-'));for(const f of['desert.js','desert-sites.js'])fs.copyFileSync(new URL('../../src/'+f,import.meta.url),path.join(dir,f));fs.writeFileSync(path.join(dir,'package.json'),'{"type":"module"}');
let now=0;Date.now=()=>now;const st=globalThis.setTimeout;globalThis.setTimeout=(f,t)=>t>5000?0:st(f,t);
globalThis.Response=class{constructor(b,o={}){this.b=b;this.status=o.status||200;this.webSocket=o.webSocket}};globalThis.WebSocketPair=function(){const mk=()=>{let a={};return {out:[],send(s){this.out.push(s)},close(){this.shut=1},serializeAttachment(o){a=o},deserializeAttachment(){return a}}};this[0]=mk();this[1]=mk()};
const m=await import(pathToFileURL(path.join(dir,'desert.js')));
const TW=(y,mo,d,h=0,mi=0,s=0)=>Date.UTC(y,mo-1,d,h,mi,s)-8*3600e3,show=t=>new Date(t+8*3600e3).toISOString().slice(0,16).replace('T',' ');
let ok=0,bad=0;const is=(n,a,b)=>{if(JSON.stringify(a)===JSON.stringify(b))ok++;else{bad++;console.log('不對',n,'　得到',a,'　應該是',b)}};
const store=new Map(),W=[];const mkH=()=>({ctx:{storage:{get:async k=>structuredClone(store.get(k)),put:async o=>{for(const k in o)store.set(k,structuredClone(o[k]))}},getWebSockets:id=>id?W.filter(w=>w.id===id):W.filter(w=>!w.shut),getTags:w=>[w.id],acceptWebSocket(w,t){w.id=t[0];W.push(w)}}});let H=mkH();
const state=async()=>JSON.parse((await m.desertFetch(H,{headers:{get:()=>null}},new URL('https://x-test.dev/des/state'))).b);
const come=async(id,n)=>{await m.desertFetch(H,{headers:{get:()=>'websocket'}},new URL('https://x-test.dev/des/ws?id='+id+'&n='+encodeURIComponent(n)));const w=W[W.length-1];return {w,hi:JSON.parse(w.out[0]),say:o=>m.desertMsg(H,w,w.deserializeAttachment(),o),bye:()=>{W.splice(W.indexOf(w),1)}}};
/* 哪一天 */
for(const [a,b] of[[[2026,12,26,15,3],[2027,2,1,20]],[[2026,12,25,19,59],[2027,1,1,20]],[[2026,12,25,20,1],[2027,2,1,20]],[[2027,1,2,9],[2027,2,1,20]],[[2027,2,22,10],[2027,3,1,20]],[[2027,2,23,10],[2027,4,1,20]],[[2028,2,23,10],[2028,3,1,20]],[[2027,11,30,23],[2028,1,1,20]],[[2027,6,1,0,30],[2027,7,1,20]]])is('挖好 '+a.join('/'),show(m.sweepAt(TW(...a))),show(TW(...b)));
/* 一整個過程 */
now=TW(2026,12,20,21);let s=await state();is('一開始在找船',[s.phase,s.seed,s.round],['hunt',42,1]);
const A=await come('aaaaaaaa','阿明'),B=await come('bbbbbbbb','小華');now=TW(2026,12,26,14);await A.say({t:'dbg',k:'found'});now+=2000;await A.say({t:'g',x:0,z:2});now+=2000;await A.say({t:'g',x:1,z:2});const site1=JSON.stringify((await state()).site);
now=TW(2026,12,26,15,3);await A.say({t:'dbg',k:'done'});s=await state();is('挖好了',[s.phase,s.seed,show(s.sweep),s.top.map(t=>t[0])],['done',42,'2027-02-01 20:00',['阿明']]);
now=TW(2026,12,26,17);s=await state();is('船挖好以後每兩小時換',[s.phase,s.seed!==42,show(s.next)],['done',true,'2026-12-26 18:00']);
now=TW(2027,1,1,20,0,5);s=await state();is('挖好不到七天的 1 號不埋',[s.phase,s.round],['done',1]);
now=TW(2027,2,1,19,59,58);s=await state();is('前兩秒還在',[s.phase,show(s.next)],['done','2027-02-01 20:00']);B.w.out.length=0;
now=TW(2027,2,1,20,0,1);s=await state();is('時間到，埋起來',[s.phase,s.seed,s.next,s.round,s.pct,s.pieces,s.site],['hunt',42,0,2,0,[],undefined]);is('留下上一次的船員',s.past.map(p=>[p.r,show(p.at),p.by,p.top]),[[1,'2026-12-26 15:03','阿明',['阿明']]]);is('在線上的人馬上收到',B.w.out.map(t=>JSON.parse(t)).filter(o=>o.t==='s').map(o=>[o.phase,o.round]),[['hunt',2]]);is('換了一個地方',H.des.S.site!==H.des.S.used[0],true);
/* 沒進來領的人 */const A2=await come('aaaaaaaa','阿明'),C=await come('cccccccc','路人');is('上一次有挖的人還能領謝禮',[A2.hi.owed,A2.hi.mine,C.hi.owed],[1,0,0]);
now=TW(2027,3,1,20,0,1);s=await state();is('還在找的時候，1 號不動它',[s.phase,s.round],['hunt',2]);
await A2.say({t:'dbg',k:'found'});now=TW(2027,4,1,20,0,1);s=await state();is('還在挖的時候，1 號不動它',[s.phase,s.round],['dig',2]);const c0=s.cells;
/* 伺服器重開 */await new Promise(r=>st(r,5));store.set('des',structuredClone(H.des.S));H=mkH();s=await state();is('伺服器重開以後都還在',[s.phase,s.round,s.past.length],['dig',2,1]);
/* 連續埋很多次，六次以內不會重複 */const seen=[];let y=2027,mo=4;for(let i=0;i<14;i++){now=TW(y,mo,3,20);const w=(await come('dddddddd','工人'));await w.say({t:'dbg',k:'done'});seen.push(H.des.S.site);mo++;if(mo>12){mo=1;y++}now=TW(y,mo,1,20,0,1);s=await state();is('第 '+(i+3)+' 次',[s.phase,s.round],['hunt',i+3]);w.bye()}
is('六次以內不重複',seen.every((q,i)=>!seen.slice(Math.max(0,i-6),i).includes(q)),true);is('船員名單最多留十二次',[s.past.length,s.past[11].r],[12,15]);is('存檔大小（KB）小於 60',JSON.stringify(H.des.S).length/1024<60,true);
/* 測試站的按鈕 */const w=await come('dddddddd','工人');await w.say({t:'dbg',k:'done'});await w.say({t:'dbg',k:'sweep'});s=await state();is('按了以後七十秒',Math.round((s.sweep-now)/1000),70);is('剛挖好也會排進下一次',s.next,s.sweep);now+=70500;s=await state();is('時間到',[s.phase,s.round],['hunt',17]);
console.log(bad?'有 '+bad+' 個不對':'全部對（'+ok+' 項）','　去過的地點',seen.join('、'));process.exit(bad?1:0);
