// node tools/test/unit/pgift-myst.test.cjs   神秘昆蟲只有主委能送，玩家不能互送（伺服器）
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const flat=fs.readFileSync(path.join(__dirname,'../../../src/worker.js'),'utf8').replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class')
const {worker,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Lobby}')(class{constructor(c,e){this.ctx=c;this.env=e}})
const A='a'.repeat(32),B='b'.repeat(32),db=new Map([['I:aaaa1111',A],['P:'+A,{pid:'aaaa1111',snap:'MZ-0123456789'}],['I:bbbb2222',B],['P:'+B,{pid:'bbbb2222',snap:'MZ-0123456789'}]])
const st={get:async k=>structuredClone(db.get(k)),put:async(k,v)=>{db.set(k,structuredClone(v))},delete:async k=>db.delete(k),list:async({prefix})=>new Map([...db].filter(([k])=>k.startsWith(prefix))),transaction:f=>f(st)}
const env={ADMIN_KEY:{get:async()=>'k'},HALL:{idFromName:x=>x,get:()=>({fetch:async()=>new Response('ok')})}},lobby=new Lobby({storage:st,getWebSockets:()=>[]},env);lobby.schedSeed=async()=>{}
env.LOBBY={idFromName:s=>s,get:()=>({fetch:(i,o)=>lobby.fetch(new Request(i,o))})}
let ip=0;const call=async(u,p,b)=>(await worker.fetch(new Request('https://t.invalid'+p,{method:b?'POST':'GET',headers:{cookie:'mzu='+u,'cf-connecting-ip':'10.0.0.'+ ++ip},body:b?JSON.stringify(b):undefined}),env)).json()
const send=it=>{lobby.pgLast&&lobby.pgLast.clear();return call(A,'/pgift',{to:'bbbb2222',it})}
;(async()=>{
 assert.equal((await send([['m','3',1]])).ok,false);assert.equal((await send([['mb50_1','x',1]])).ok,false)
 assert.equal((await send([['b','firefly',1],['m','3',1]])).ok,true) // 夾帶的那一樣會被拿掉
 let g=(await call(B,'/gifts')).gifts;assert.deepEqual(g.map(q=>q.it),[[['b','firefly',1]]])
 const chair=await (await worker.fetch(new Request('https://t.invalid/gift',{method:'POST',headers:{cookie:'mzu='+A,'x-key':'k','cf-connecting-ip':'10.0.1.1'},body:JSON.stringify({to:'bbbb2222',kind:'pk',n:1,it:[['m','3',2]]})}),env)).json();assert.equal(chair.ok,true)
 g=(await call(B,'/gifts')).gifts;assert.deepEqual(g[0].it,[['m','3',2]]);assert(!('fid' in g[0]))
 assert.equal((await send([['b','mb50_1',1]])).bound,true)
 console.log('pgift myst ok')
})().catch(e=>{console.error(e);process.exit(1)})
