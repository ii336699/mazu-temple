// node tools/test/unit/ny-sched.test.cjs   跨年夜四場：21 小鎮、22 海邊、23 森林、00 全廟，準時、先通知、刪掉不會再長回來
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const flat=fs.readFileSync(path.join(__dirname,'../../../src/worker.js'),'utf8').replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class')
const {worker,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Lobby}')(class{constructor(c,e){this.ctx=c;this.env=e}})
const db=new Map(),real=Date.now;let T=Date.UTC(2026,11,31,4,0,0),alarm=0;Date.now=()=>T;const sent=[]
const st={get:async k=>structuredClone(db.get(k)),put:async(k,v)=>{db.set(k,structuredClone(v))},delete:async k=>db.delete(k),list:async()=>new Map(),transaction:f=>f(st),setAlarm:async t=>{alarm=t},deleteAlarm:async()=>{alarm=0}}
const env={ADMIN_KEY:{get:async()=>'k'},HALL:{idFromName:x=>x,get:h=>({fetch:async(u,o)=>{if(h==='hall-0'&&/\/(fireworks|hb)$/.test(String(u)))sent.push([T,String(u).split('/').pop(),JSON.parse(o.body)]);return new Response('ok')}})}}
const mk=()=>new Lobby({storage:st,getWebSockets:()=>[]},env);let lobby=mk();env.LOBBY={idFromName:s=>s,get:()=>({fetch:(i,o)=>lobby.fetch(new Request(i,o))})}
let ip=0;const call=async(p,b)=>(await worker.fetch(new Request('https://t.invalid'+p,{method:b?'POST':'GET',headers:{'x-key':'k','cf-connecting-ip':'10.0.0.'+ ++ip},body:b?JSON.stringify(b):undefined}),env)).json()
const tw=t=>new Date(t+8*36e5).toISOString().slice(5,19)
;(async()=>{
 let r=await call('/schedule');const ny=()=>r.items.filter(e=>/^ny27/.test(e.id)).sort((a,b)=>a.at-b.at)
 assert.deepEqual(ny().map(e=>[e.sh,tw(e.at)]),[[5,'12-31T20:59:50'],[6,'12-31T21:59:50'],[7,'12-31T22:59:50'],[4,'12-31T23:59:50']])
 // 主委打開排程再存一次，不會少也不會變
 r=await call('/schedule',{items:r.items});assert.equal(ny().length,4)
 // 玩家自己排的煙火：跨年場的時段排不進去，別的時段照常
 {const S={song:0,name:'x',ev:[{t:1,ty:'peony',x:0,y:30,s:1}]},bk=(h,m,u)=>call('/pfw',{uid:u,name:'香客',at:Date.UTC(2026,11,31,h-8,m),show:S})
  for(const h of [21,22,23]){const q=await bk(h,0,'aa'+h);assert.equal(q.ok,false);assert.equal(q.taken,true)}
  const q=await bk(20,30,'bb');assert.equal(q.ok,true);const g=await call('/pfw?uid=bb');assert.deepEqual(g.taken.map(e=>[tw(e.at).slice(6,11),e.mine]).sort(),[['00:00',false],['20:30',true],['21:00',false],['22:00',false],['23:00',false]])
  r=await call('/schedule');await call('/schedule',{add:[],del:r.items.filter(e=>e.pu).map(e=>e.id)})}
 await call('/schedule',{add:[{id:'mid',at:Date.UTC(2026,11,31,15,59,40),k:'fw',sh:1}],del:[]}) // 午夜前剛好有別場在放
 while(alarm&&alarm<Date.UTC(2026,11,31,16,10,0)){T=Math.max(T,alarm)+700;await lobby.alarm()} // 鬧鐘晚 0.7 秒才響
 const soon=sent.filter(q=>q[1]==='hb').map(q=>[tw(q[0]),q[2].sh,tw(q[2].at)])
 assert.deepEqual(soon.map(q=>q[1]),[5,5,6,6,7,7,4,4]);assert(soon[0][0].startsWith('12-31T20:50:0'));assert(soon[1][0].startsWith('12-31T20:58:0'));assert.equal(soon[0][2],'12-31T21:00:00')
 const fw=sent.filter(q=>q[1]==='fireworks').map(q=>q[2])
 assert.deepEqual(fw.map(f=>[f.sh,tw(f.at),f.len,f.nx?f.nx.sh:undefined]),[[5,'12-31T21:00:00',91,6],[6,'12-31T22:00:00',92,7],[7,'12-31T23:00:00',91,4],[1,tw(fw[3].at),97,undefined],[4,'01-01T00:00:00',184,undefined]])
 r=await call('/schedule');assert.equal(ny().length,0);lobby=mk();T=Date.UTC(2026,11,31,5,0,0);r=await call('/schedule');assert.equal(ny().length,0) // 重開不會再長回來
 // 主委自己臨時加一場：五分鐘後放，還是會有兩分鐘前的通知
 sent.length=0;await call('/schedule',{add:[{id:'x',at:T+3e5,k:'fw',sh:6}],del:[]});const t0=T;while(alarm&&alarm<t0+36e4){T=Math.max(T,alarm)+100;await lobby.alarm()}
 assert.equal(sent.filter(q=>q[1]==='hb').length,1);assert.equal(sent.filter(q=>q[1]==='fireworks').length,1)
 console.log('ny sched ok')
})().catch(e=>{console.error(e);process.exit(1)})
