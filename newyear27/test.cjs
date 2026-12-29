'use strict'
// After the normal builds: node newyear27/test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const flat=fs.readFileSync(path.join(__dirname,'../src/worker.js'),'utf8')
  .replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class')
class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}
// The clock is injected into the worker alone. No calls leave this test.
const HOUR=3600000,DAY=24*HOUR,BASE=Date.UTC(2026,11,30)
let now=BASE,online=[]
class Clock extends Date{static now(){return now}}
const {worker,Lobby,ichiOpt}=new Function('DurableObject','fetch','Date',flat+'\nreturn {worker,Lobby,ichiOpt}')(DurableObject,()=>assert.fail('Unexpected network access'),Clock)
const A='a'.repeat(32),B='b'.repeat(32),C='c'.repeat(32),D='d'.repeat(32),E='e'.repeat(32),db=new Map()
function player(uid,pid,born=now){
  db.set('I:'+pid,uid)
  db.set('P:'+uid,{pid,code:uid.slice(0,7).toUpperCase(),born,snap:'MZ-0123456789'})
}
const st={
  get:async k=>structuredClone(db.get(k)),
  put:async(k,v)=>{db.set(k,structuredClone(v))},delete:async k=>db.delete(k),
  list:async({prefix})=>new Map([...db].filter(([k])=>k.startsWith(prefix))),
  transaction:f=>f(st),setAlarm:async()=>{},deleteAlarm:async()=>{}
}
const pings=[],hall={fetch:async(u,o)=>{
  if(String(u).endsWith('/danids'))return new Response(JSON.stringify(online))
  if(String(u).endsWith('/giftping'))pings.push(JSON.parse(o.body))
  return new Response('ok')
}}
const key=crypto.randomUUID(),env={ADMIN_KEY:{get:async()=>key},HALL:{idFromName:x=>x,get:()=>hall}}
let lobby
function reset(){
  now=BASE;online=[];pings.length=0;db.clear()
  player(A,'aaaa1111',1);player(B,'bbbb2222',1);player(C,'cccc3333',1)
  lobby=new Lobby({storage:st,getWebSockets:()=>[]},env)
  lobby.schedSeed=async()=>{}
}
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
  const res=await gifts(u)
  same(db.get('couture:'+u),rights)
  same(res.couture,rights)
  assert.deepEqual(res.gifts.map(g=>[g.kind,g.k,g.n]),[['x',bundle,1]])
  assert.deepEqual((await gifts(u)).gifts,[])
}
async function quiet(u,rights=[]){
  const box=await gifts(u)
  same(box.couture,rights)
  assert.deepEqual(box.gifts,[])
}
const all={to:'all',online:false},current={to:'all',online:true},chosen={to:'selected',pids:['bbbb2222','cccc3333']}
const timer=(on,k=bundle,n=1)=>({add:[{id:'ny27',at:now+HOUR,k:'gift',on,g:{kind:'x',k,n}}],del:[]})
async function sent(opts,n){
  const result=await give(opts)
  assert.equal(result.ok,true,JSON.stringify(opts))
  assert.equal(result.sent,n,JSON.stringify(opts))
}
async function direct(){
  reset()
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
    for(const bad of [{online:true},{n:2},{kind:'acc'},...(k===bundle?[]:[all,current,{to:'online'},chosen])])
      assert.equal((await give({...bad,k})).ok,false,JSON.stringify({k,...bad}))
    assert.equal((await call(B,'/pgift',{...pack,k,to:'cccc3333'})).ok,false,'Player transfer '+k)
    assert(raffle(k).why,'Unexpected raffle prize '+k)
    if(k!==bundle)for(const on of [0,1])
      assert.equal((await call(A,'/schedule',timer(on,k),true)).ok,false,'Scheduled single '+k)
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
  // Individual items can still be sent directly to one account.
  reset()
  for(const k of parts)assert.equal((await give({k})).ok,true,k)
  const one=await gifts(B)
  same(one.couture,parts)
  same(one.gifts.map(g=>g.k),parts)
  await quiet(C)
}
async function denied(){
  reset()
  online=['bbbb2222']
  for(const opts of [all,current,{to:'online'},chosen]){
    assert.equal((await call(A,'/gift',{...pack,...opts})).ok,false)
    assert.equal((await give({...opts,n:2})).ok,false)
    assert.equal((await give({...opts,kind:'acc'})).ok,false)
  }
  for(const on of [0,1]){
    assert.equal((await call(A,'/schedule',timer(on))).ok,false)
    assert.equal((await call(A,'/schedule',timer(on,bundle,2),true)).ok,false)
  }
  assert.equal((await give({to:'selected',pids:[]})).ok,false)
  assert.equal((await give({to:'selected',pids:['bbbb2222','cccc3333','dddd4444']})).ok,false)
  assert.deepEqual(db.get('sched')||[],[])
  await quiet(B);await quiet(C)
}
async function selected(){
  reset()
  player(D,'dddd4444')
  await st.put('couture:'+B,['fortunecrown',parts[0]])
  await sent({...chosen,pids:[...chosen.pids,'bbbb2222']},2)
  await delivered(B,['fortunecrown',...parts]);await delivered(C,parts)
  await quiet(D);await quiet(A)
  await sent(chosen,0)
  online=['bbbb2222','dddd4444']
  await sent(current,1)
  await quiet(B,['fortunecrown',...parts]);await quiet(C,parts);await delivered(D,parts)
  const directAgain=await give()
  assert.equal(directAgain.duplicate,true);assert.equal(directAgain.added,0)
  await quiet(B,['fortunecrown',...parts])
}
async function snapshots(){
  for(const opts of [current,{to:'online'}]){
    reset()
    // Same player seen through both the device UID and player ID.
    online=['bbbb2222','u:'+B]
    await sent(opts,1)
    online=['cccc3333']
    await quiet(C);await delivered(B,parts)
    await sent(opts,1);await sent(opts,0)
    await delivered(C,parts);await quiet(B,parts)
    player(D,'dddd4444')
    online=['dddd4444']
    await quiet(D)
  }
}
async function broadcast(){
  reset()
  // No players connected. Direct recipients do not get a second notice.
  await give()
  assert.equal((await give(all)).ok,true)
  await delivered(B,parts);await delivered(C,parts)
  await quiet(C,parts)
  assert.equal((await give(all)).ok,true)
  await quiet(B,parts);await quiet(C,parts)
  await sent(chosen,0)
  now+=14*DAY-1000
  player(D,'dddd4444');await delivered(D,parts)
  now+=2000
  player(E,'eeee5555');await quiet(E)
  await quiet(D,parts);await quiet(C,parts)
}
async function scheduled(){
  for(const on of [0,1]){
    reset()
    // Snapshot membership at alarm time, not when the chair creates the event.
    online=['bbbb2222']
    const r=await call(A,'/schedule',timer(on),true)
    assert.equal(r.ok,true);assert.equal(r.items.length,1)
    await quiet(B);await quiet(C)
    online=['cccc3333'];now+=HOUR+1000
    await lobby.alarm()
    online=['bbbb2222']
    assert.deepEqual(db.get('sched'),[])
    await delivered(C,parts)
    if(on)await quiet(B);else await delivered(B,parts)
    await lobby.alarm();await quiet(C,parts)
    now+=DAY
    player(D,'dddd4444')
    if(on)await quiet(D);else await delivered(D,parts)
  }
}
;(async()=>{
  for(const test of [direct,denied,selected,snapshots,broadcast,scheduled]){
    await test()
    console.log('NY27 gifts passed:',test.name)
  }
})().catch(e=>{console.error(e);process.exitCode=1})
