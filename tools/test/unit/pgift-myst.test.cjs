// node tools/test/unit/pgift-myst.test.cjs   玩家互送神秘昆蟲（伺服器）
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
 assert.equal((await send([['m','0',1],['m','19',2]])).ok,true)
 assert.equal((await send([['b','firefly',1]])).ok,true)
 // 還開著舊網頁的人：神秘昆蟲先留著，其他照收
 let g=(await call(B,'/gifts')).gifts;assert.deepEqual(g.map(q=>q.it),[[['b','firefly',1]]])
 g=(await call(B,'/gifts?my=1')).gifts;assert.deepEqual(g.map(q=>q.it),[[['m','0',1],['m','19',2]]]);assert('fid' in g[0])
 assert.deepEqual((await call(B,'/gifts?my=1')).gifts,[])
 assert.equal((await send([['m','abc',1]])).ok,false);assert.equal((await send([['b','mb50_1',1]])).bound,true)
 console.log('pgift myst ok')
})().catch(e=>{console.error(e);process.exit(1)})
