// 沉船要挖多久：用真的伺服器程式（src/desert.js）快轉。node tools/desert/sim-dig.mjis [人數…]
// 12/25 晚上改版：按一次就會自己挖，會自己挑高的、靠近船的地方，所以這裡也照那個規則挑。
import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'des-'));for(const f of['desert.js','desert-sites.js'])fs.copyFileSync(new URL('../../src/'+f,import.meta.url),path.join(dir,f));fs.writeFileSync(path.join(dir,'package.json'),'{"type":"module"}');
const m=await import(pathToFileURL(path.join(dir,'desert.js'))),{SITES}=await import(pathToFileURL(path.join(dir,'desert-sites.js')));let now=1.8e12;Date.now=()=>now;const st=globalThis.setTimeout;globalThis.setTimeout=(f,t)=>t>5000?0:st(f,t);
const mk=n=>{const store=new Map(),ws=[];const H={ctx:{storage:{get:async k=>store.get(k),put:async o=>{for(const k in o)store.set(k,o[k])}},getWebSockets:()=>ws,getTags:w=>[w.a().id]}};for(let i=0;i<n;i++){let a={des:1,id:'p'+i,n:'人'+i,dbg:1};const w={out:[],send(s){this.out.push(s)},close(){},serializeAttachment(o){a=o},deserializeAttachment(){return a},a:()=>a};ws.push(w)}return {H,ws}};
const say=async(H,w,o)=>m.desertMsg(H,w,w.a(),o),P=m.PIT,NX=P.nx;const un=t=>Float32Array.from(atob(t),c=>c.charCodeAt(0)*P.unit);
const F=new Float32Array(NX*P.nz),SH=new Float32Array(NX*P.nz);for(let j=0;j<P.nz;j++)for(let i=0;i<NX;i++){F[j*NX+i]=m.floorAt(i+P.x0,j+P.z0);SH[j*NX+i]=m.shell(i+P.x0,j+P.z0)}
const pick=(cap,cells,p,others)=>{let b=-1,bs=-1e9;for(let k=0;k<cap.length;k++){const r=cap[k]-cells[k];if(r<.12)continue;const x=k%NX+P.x0,z=((k/NX)|0)+P.z0,d=SH[k],h=F[k]+r;let s=(d<0?2.9:2.6-Math.min(3.6,d*.25))+h*.42+Math.min(1.2,r)*.5-Math.hypot(x-p.x,z-p.z)*.16+Math.random()*.6;for(const o of others)if(o!==p&&Math.hypot(o.x-x,o.z-z)<3)s-=1.6;if(s>bs){bs=s;b=k}}return b};
const arg=process.argv.slice(2).map(Number),site=process.env.SITE!=null?+process.env.SITE:null;
for(const n of (arg.length?arg:[1,2,5,10,20])){
 const {H,ws}=mk(n);await say(H,ws[0],{t:'dbg',k:'reset',v:(site??5)+1});await say(H,ws[0],{t:'dbg',k:'found'});const S=()=>H.des.S,cap=un(SITES[S().site].cap),W=ws.map((_,i)=>({x:i-3,z:16,k:-1,n:0,walk:0,rest:0}));const t0=now;let g=0;const mile=[];
 while(S().phase==='dig'&&now-t0<14*3600e3){now+=1300;for(let i=0;i<n;i++){const p=W[i];if(p.rest>now)continue;/* 看風景、刷東西、聊天 */if(Math.random()<.006){p.rest=now+1300*(8+Math.random()*30);continue}if(p.walk>0){p.walk--;continue}
   const rk=S().rocks.find(q=>q.hp>0&&H.des.cells[(Math.round(q.z-P.z0))*NX+Math.round(q.x-P.x0)]>=0&&F[(Math.round(q.z-P.z0))*NX+Math.round(q.x-P.x0)]+cap[(Math.round(q.z-P.z0))*NX+Math.round(q.x-P.x0)]-H.des.cells[(Math.round(q.z-P.z0))*NX+Math.round(q.x-P.x0)]<q.y+q.r*.5);
   if(rk){p.x=rk.x;p.z=rk.z;p.k=-1;await say(H,ws[i],{t:'g',x:p.x,z:p.z});g++;continue}
   if(p.k<0||p.n<=0||cap[p.k]-H.des.cells[p.k]<.12){p.k=pick(cap,H.des.cells,p,W);if(p.k<0)continue;p.n=4+(Math.random()*4|0);const x=p.k%NX+P.x0,z=((p.k/NX)|0)+P.z0;p.walk=Math.round(Math.hypot(x-p.x,z-p.z)/4.2/1.3);p.x=x;p.z=z;continue}
   p.n--;await say(H,ws[i],{t:'g',x:p.x+(Math.random()-.5)*.7,z:p.z+(Math.random()-.5)*.7});g++;const l=ws[i].out;for(const s of l)if(s.startsWith('{"t":"c"')){const o=JSON.parse(s);if(o.p>=(mile.length+1)*.25)mile.push(Math.round((now-t0)/60e3))}if(l.some(s=>s.includes('"deep"')))p.k=-1;l.length=0}for(const w of ws){for(const s of w.out)if(s.startsWith('{"t":"c"')){const o=JSON.parse(s);if(o.p>=(mile.length+1)*.25)mile.push(Math.round((now-t0)/60e3))}w.out.length=0}}
 const td=now-t0,r0=now;let beats=0;while(S().phase==='rig'&&now-r0<3600e3){now+=1600;for(const w of ws){await say(H,w,{t:'h',q:Math.random()<.6?1:0});w.out.length=0}beats++}
 console.log(n+' 個人　挖 '+Math.round(td/60e3)+' 分鐘（四分之一、一半、四分之三：'+mile.slice(0,3).join('、')+'）　一共 '+g+' 下　拉桅杆 '+beats+' 拍　'+S().phase);}
process.exit(0)
