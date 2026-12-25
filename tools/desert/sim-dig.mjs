// 沉船要挖多久：用真的伺服器程式（src/desert.js）快轉。node tools/desert/sim-dig.mjs [人數…]
import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'des-'));for(const f of['desert.js','desert-sites.js'])fs.copyFileSync(new URL('../../src/'+f,import.meta.url),path.join(dir,f));fs.writeFileSync(path.join(dir,'package.json'),'{"type":"module"}');
const m=await import(pathToFileURL(path.join(dir,'desert.js')));let now=1.8e12;Date.now=()=>now;const st=globalThis.setTimeout;globalThis.setTimeout=(f,t)=>t>5000?0:st(f,t);
const mk=n=>{const store=new Map(),ws=[];const H={ctx:{storage:{get:async k=>store.get(k),put:async o=>{for(const k in o)store.set(k,o[k])}},getWebSockets:()=>ws}};for(let i=0;i<n;i++){let a={des:1,id:'p'+i,n:'人'+i,dbg:1};const w={out:[],send(s){this.out.push(s)},close(){},serializeAttachment(o){a=o},deserializeAttachment(){return a},a:()=>a};ws.push(w)}return {H,ws}};
const say=async(H,w,o)=>m.desertMsg(H,w,w.a(),o);
for(const n of (process.argv.slice(2).map(Number).length?process.argv.slice(2).map(Number):[1,2,5,10,20])){
 const {H,ws}=mk(n);await say(H,ws[0],{t:'dbg',k:'found'});const S=()=>H.des.S,P=ws.map(()=>({x:0,z:0,t:0}));const place=p=>{const a=Math.random()*6.28,r=Math.sqrt(Math.random());p.x=Math.cos(a)*r*14.3;p.z=Math.sin(a)*r*9.6;p.t=now};P.forEach(place);const t0=now;let g=0;const mile={};
 while(S().phase==='dig'&&now-t0<9*3600e3){now+=1300;for(let i=0;i<n;i++){const p=P[i];if(p.rest>now)continue;/* 真人：走來走去、休息、聊天，大約七成時間在挖 */if(Math.random()<.02){p.rest=now+1300*(4+Math.random()*24);continue}if(S().rock){p.x=S().rock.x+(Math.random()-.5)*2;p.z=S().rock.z+(Math.random()-.5)*2}else if(now-p.t>25000)place(p);await say(H,ws[i],{t:'g',x:p.x+(Math.random()-.5)*.6,z:p.z+(Math.random()-.5)*.6});g++;const l=ws[i].out;if(l.some(s=>s.includes('"deep"')))place(p);l.length=0;}for(const w of ws)w.out.length=0}
 console.log(n+' 個人　'+Math.round((now-t0)/60e3)+' 分鐘　一共 '+g+' 下　'+S().phase);}
process.exit(0)
