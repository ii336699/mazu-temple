/* 1/2 主委「手機一定要能順跑且無鋸齒」：解析度只在真的有幫助時才降；開場的卡頓不算；手機每一檔都不低於 0.85 */
const fs=require('fs'),path=require('path'),assert=require('assert');const P=path.join(__dirname,'../../../public/'),s=fs.readFileSync(P+'index.html','utf8');
const cut=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>0&&j>i,a);return s.slice(i,j)};
const src=cut('const DRES={','\n')+'\n'+cut('function dprLadder()','\n')+'\n'+cut('function dresTick()','const dresFloor=()=>');
function run(mode,ms,sec=90,o={}){let t=1e6;const store={};const env={performance:{now:()=>t},document:{hidden:false},window:{devicePixelRatio:3,MZ_MAPX:{firstView35:true},MZ_MEM35:{skip:0}},Q:{phone:true,mode,lite:mode==='smooth'||mode==='lite'},MAPON:true,LQ:{ready:true},SHOPX:null,MINI3D:{n:0},slowCheck(){},frameCap:()=>o.cap||60,save:(k,v)=>{store[k]=v},MZ_YH:{}};
 const names=Object.keys(env),f=new Function(...names,'hook',src.replace(/applyDPR\(\)/g,'hook(DRES)')+';return {DRES,dprLadder,dresTick}');const log=[];const g=f(...names.map(k=>env[k]),D=>log.push(g.dprLadder()[D.lvl]));
 const now=()=>g.dprLadder()[g.DRES.lvl],t0=t;while(t-t0<sec*1000){const T=(t-t0)/1000;if(o.up)env.window.MZ_MAPX.firstView35=T>o.up;t+=ms(now(),T);g.dresTick()}return {end:now(),log,top:g.dprLadder()[0],low:Math.min(...log,now()),store}}
let r=run('auto',()=>16.7);assert(r.end===1.5&&!r.log.length,'順的手機不動');
r=run('auto',()=>33.3);assert(r.end===1.5,'省電模式鎖 30 格：降了沒用，要回到最清楚');
r=run('auto',()=>27);assert(r.end===1.5,'慢在準備而不是像素：要回到最清楚');
r=run('auto',(d,t)=>t<20?(Math.floor(t*40)%10?40:400):16.7,60,{up:20});assert(r.end===1.5&&!r.log.length,'開場的卡頓不算');
r=run('high',(d,t)=>Math.floor(t)%3===0&&t%1<.02?500:16.7);assert(!r.log.length,'偶爾頓一下不算');
r=run('auto',d=>16*d*d);assert(r.end<1.5&&r.end>=1.05,'真的慢在像素才降：'+r.end);assert(r.store['mz.dres'],'記住適合的檔位');
r=run('smooth',d=>Math.ceil(11.5*d*d/16.7)*16.7);assert(r.end===1.15,'找到又順又清楚的那一檔：'+r.end);assert(r.log.length<=6,'不會一直換來換去');
for(const m of ['auto','low','high','smooth','lite']){const q=run(m,()=>16.7,1);assert(q.top>=1.3,'手機每一檔一開始都夠清楚：'+m);assert(run(m,d=>60*d*d).low>=.85,m)}
/* 毛筆字的格點夠大 */const b=fs.readFileSync(P+'three-maps/lakebrush.js','utf8'),GW=+b.match(/const GW=(\d+)/)[1];for(let S=96;S<=512;S++)assert(Math.floor((S-1+99)*(22/S)*5)+1<GW,'毛筆字 '+S);
/* 蓋地圖時會讓畫面動 */for(const f of ['cloudlake','scrolls']){const q=fs.readFileSync(P+'three-maps/'+f+'.js','utf8');assert((q.match(/due\(\)\)await breath\(\)/g)||[]).length>=12,f)}
assert(/finally\{window\.MZ_HUSH=0\}/.test(fs.readFileSync(P+'three-maps/walker.js','utf8')));
console.log('手機順暢 OK');
