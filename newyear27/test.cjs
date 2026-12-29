'use strict'
// After the normal builds: node newyear27/test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const flat=fs.readFileSync(path.join(__dirname,'../src/worker.js'),'utf8')
  .replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class')
class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}
const {worker,Lobby,ichiOpt}=new Function('DurableObject','fetch',flat+'\nreturn {worker,Lobby,ichiOpt}')(DurableObject,()=>assert.fail('Unexpected network access'))
const A='a'.repeat(32),B='b'.repeat(32),C='c'.repeat(32),db=new Map()
for(const [uid,pid] of [[A,'aaaa1111'],[B,'bbbb2222'],[C,'cccc3333']]){
  db.set('I:'+pid,uid)
  db.set('P:'+uid,{pid,code:uid.slice(0,7).toUpperCase(),born:1,snap:'MZ-0123456789'})
}
const st={
  get:async k=>structuredClone(db.get(k)),
  put:async(k,v)=>{db.set(k,structuredClone(v))},delete:async k=>db.delete(k),
  list:async({prefix})=>new Map([...db].filter(([k])=>k.startsWith(prefix))),
  transaction:f=>f(st),setAlarm:async()=>{},deleteAlarm:async()=>{}
}
const pings=[],hall={fetch:async(u,o)=>{
  if(String(u).endsWith('/giftping'))pings.push(JSON.parse(o.body))
  return new Response('ok')
}}
const key=crypto.randomUUID(),env={ADMIN_KEY:{get:async()=>key},HALL:{idFromName:x=>x,get:()=>hall}}
const lobby=new Lobby({storage:st,getWebSockets:()=>[]},env)
lobby.schedSeed=async()=>{}
env.LOBBY={idFromName:s=>s,get:()=>({fetch:(i,o)=>lobby.fetch(new Request(i,o))})}
let ip=0
async function call(uid,p,b,sign=false){
  const headers={cookie:'mzu='+uid,'cf-connecting-ip':'10.0.0.'+ ++ip,'content-type':'application/json'}
  if(sign)headers['x-key']=key
  const req=new Request('https://t.invalid'+p,{method:b?'POST':'GET',headers,body:b?JSON.stringify(b):undefined})
  return (await worker.fetch(req,env)).json()
}
const parts=['hb_ny27','ny27lamp','ny27noir','ny27red'],bundle='ny27pack'
const pack={to:'bbbb2222',kind:'x',k:bundle,n:1}
const own={kind:'x',k:'couture',to:'me',n:1,own:1}
const gifts=u=>call(u,'/gifts'),give=opts=>call(A,'/gift',{...pack,...opts},true)
function same(a,b){assert.deepEqual([...a].sort(),[...b].sort())}
function raffle(k){
  const pr={}
  for(const g of 'ABCDEF')pr[g]=Array.from({length:'ABC'.includes(g)?2:1},()=>({l:[{t:'coins',n:1}]}))
  pr.A[0].l=[{t:'x',k,n:1}]
  return ichiOpt({pr})
}
async function delivered(u,rights){
  same(db.get('couture:'+u),rights)
  const res=await gifts(u)
  same(res.couture,rights)
  assert.deepEqual(res.gifts.map(g=>[g.kind,g.k,g.n]),[['x',bundle,1]])
  assert.deepEqual((await gifts(u)).gifts,[])
}
;(async()=>{
  assert.equal((await call(A,'/gift',own)).ok,false)
  assert.equal((await call(A,'/gift',pack)).ok,false)
  assert.deepEqual((await gifts(A)).couture,[])
  assert.equal((await call(A,'/gift',own,true)).ok,true)
  const chair=await gifts(A)
  assert.deepEqual(chair.gifts,[])
  for(const id of parts)assert(chair.couture.includes(id),'Missing chair grant '+id)
  assert(!chair.couture.includes(bundle))
  assert(!raffle('prismhat').why,'Control raffle fixture must be valid')
  for(const k of [bundle,...parts]){
    for(const bad of [{to:'all'},{to:'online'},{online:true},{n:2},{kind:'acc'}])
      assert.equal((await give({...bad,k})).ok,false,JSON.stringify({k,...bad}))
    assert.equal((await call(B,'/pgift',{...pack,k,to:'cccc3333'})).ok,false,'Player transfer '+k)
    assert(raffle(k).why,'Unexpected raffle prize '+k)
    const e={id:'ny27',at:Date.now()+3600000,k:'gift',g:{kind:'x',k,n:1}}
    assert.equal((await call(A,'/schedule',{add:[e],del:[]},true)).ok,false,'Scheduled gift '+k)
  }
  assert.equal((await give({to:'dddd4444'})).ok,false)
  for(const uid of [B,C]){
    const r=await gifts(uid)
    assert.deepEqual(r.couture,[]);assert.deepEqual(r.gifts,[])
  }
  const r=await give()
  assert.equal(r.ok,true);assert.equal(r.duplicate,false);assert.equal(r.added,4)
  await delivered(B,parts)
  assert(pings.length>0&&pings.every(p=>p.to===pack.to&&!p.all))
  assert.deepEqual((await gifts(C)).gifts,[])
  const retry=await give()
  assert.equal(retry.ok,true);assert.equal(retry.duplicate,true);assert.equal(retry.added,0)
  assert.deepEqual((await gifts(B)).gifts,[]);same(db.get('couture:'+B),parts)
  // Existing ownership must survive a partial delivery, without duplicate notifications.
  await st.put('couture:'+C,['fortunecrown','ny27noir','hb_ny27'])
  const partial=await give({to:'cccc3333'})
  assert.equal(partial.ok,true);assert.equal(partial.duplicate,false);assert.equal(partial.added,2)
  await delivered(C,['fortunecrown',...parts])
  assert.deepEqual((await gifts(A)).gifts,[])
  console.log('NY27 gift tests passed: chair, signature, one recipient, single notification, retry, partial grant, no broadcast/schedule/raffle')
})().catch(e=>{console.error(e);process.exitCode=1})
