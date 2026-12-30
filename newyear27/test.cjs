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
const item={to:'bbbb2222',kind:'x',n:1}
const own={kind:'x',k:'couture',to:'me',n:1,own:1}
const gifts=u=>call(u,'/gifts'),give=(k,opts={})=>call(A,'/gift',{...item,k,...opts},true)
function same(a,b){assert.deepEqual([...a].sort(),[...b].sort())}
function raffle(k){
  const pr={}
  for(const g of 'ABCDEF')pr[g]=Array.from({length:'ABC'.includes(g)?2:1},()=>({l:[{t:'coins',n:1}]}))
  pr.A[0].l=[{t:'x',k,n:1}]
  return ichiOpt({pr})
}
async function delivered(u,rights,notices=rights){
  const res=await gifts(u)
  same(db.get('couture:'+u)||[],rights);same(res.couture,rights)
  same(res.gifts.map(g=>g.k),notices)
  for(const g of res.gifts)assert.deepEqual([g.kind,g.n,g.from],['x',1,'主委'])
  assert.deepEqual((await gifts(u)).gifts,[])
  return res.gifts
}
const quiet=(u,rights=[])=>delivered(u,rights,[])
const all={to:'all',online:false},current={to:'all',online:true},chosen={to:'selected',pids:['bbbb2222','cccc3333']}
const timer=(on,k,n=1)=>({add:[{id:'nysend',at:now+HOUR,k:'gift',on,txt:'新年快樂',g:{kind:'x',k,n}}],del:[]})
async function sent(k,opts,n){
  const result=await give(k,opts)
  assert.equal(result.ok,true,JSON.stringify({k,opts}))
  assert.equal(result.sent,n,JSON.stringify({k,opts}))
  return result
}
async function chair(){
  reset()
  assert.equal((await call(A,'/gift',own)).ok,false)
  await quiet(A)
  const chair=await call(A,'/gift',own,true)
  assert.equal(chair.ok,true)
  for(const res of [chair,await call(A,'/me'),await gifts(A)]){
    for(const id of parts)assert(res.couture.includes(id),'Missing chair entitlement '+id)
    assert(!res.couture.includes(bundle))
  }
  assert.deepEqual((await gifts(A)).gifts,[])
  await quiet(B)
}
async function denied(){
  reset()
  online=['bbbb2222']
  assert(!raffle('prismhat').why,'Control raffle fixture must be valid')
  for(const k of [bundle,...parts]){
    assert.equal((await call(B,'/pgift',{...item,k,to:'cccc3333'})).ok,false,'Player transfer '+k)
    assert(raffle(k).why,'Unexpected raffle prize '+k)
    for(const opt of [{},{to:'me'},all,current,{to:'online'},chosen]){
      assert.equal((await call(A,'/gift',{...item,k,...opt})).ok,false)
      for(const bad of [{n:2},{n:'1'},{kind:'acc'},...(k===bundle?[{}]:[])])
        assert.equal((await give(k,{...opt,...bad})).ok,false,JSON.stringify({k,...opt,...bad}))
    }
    for(const on of [0,1]){
      assert.equal((await call(A,'/schedule',timer(on,k))).ok,false)
      assert.equal((await call(A,'/schedule',timer(on,k,2),true)).ok,false)
      if(k===bundle)assert.equal((await call(A,'/schedule',timer(on,k),true)).ok,false)
    }
  }
  for(const k of ['clo89','clo90','furn506','ny27pack!']){
    assert.equal((await give(k,all)).ok,false)
    assert.equal((await call(A,'/schedule',timer(0,k),true)).ok,false)
  }
  for(const opt of [{online:true},{...current,online:'1'},{to:'selected',pids:[]},
      {to:'selected',pids:[...chosen.pids,'dddd4444']},{...all,pids:chosen.pids},{to:'dddd4444'}])
    assert.equal((await give('ny27lamp',opt)).ok,false,JSON.stringify(opt))
  assert.deepEqual(db.get('sched')||[],[])
  await quiet(A);await quiet(B);await quiet(C)
}
async function direct(){
  for(const k of parts){
    reset()
    const first=await give(k)
    assert.deepEqual(first,{ok:true,added:1,duplicate:false,u:A})
    assert.deepEqual(await give(k),{ok:true,added:0,duplicate:true,u:A})
    assert(pings.length>0&&pings.every(p=>p.to===item.to&&!p.all))
    await delivered(B,[k]);await quiet(C)
    assert.equal(db.get('P:'+B).ga?.a.hb_ny27,k==='hb_ny27'?now:undefined)
    assert.equal((await give(k,{to:'me'})).added,1)
    await delivered(A,[k])
  }
  reset()
  await st.put('couture:'+B,['fortunecrown'])
  for(const k of parts)assert.equal((await give(k)).added,1)
  await delivered(B,['fortunecrown',...parts],parts)
}
async function selected(){
  for(const k of parts){
    reset();player(D,'dddd4444')
    const prior=parts.filter(p=>p!==k)
    await st.put('couture:'+B,['fortunecrown',...prior])
    const group=await sent(k,{...chosen,pids:[...chosen.pids,'bbbb2222']},2)
    assert.equal(group.recipients,2)
    assert(pings.length>0&&pings.every(p=>JSON.stringify(p.ny27To)===JSON.stringify(chosen.pids)))
    await delivered(B,['fortunecrown',...parts],[k]);await delivered(C,[k])
    await quiet(D);await quiet(A)
    await sent(k,chosen,0)
    online=['bbbb2222','dddd4444']
    await sent(k,current,1)
    await quiet(B,['fortunecrown',...parts]);await quiet(C,[k]);await delivered(D,[k])
    assert.equal((await give(k)).duplicate,true)
  }
}
async function snapshots(){
  for(const k of parts)for(const opts of [current,{to:'online'}]){
    reset()
    online=['bbbb2222','u:'+B]
    await sent(k,opts,1)
    online=['cccc3333']
    await quiet(C);await delivered(B,[k])
    await sent(k,opts,1);await sent(k,opts,0)
    await delivered(C,[k]);await quiet(B,[k])
    player(D,'dddd4444');online=['dddd4444'];await quiet(D)
  }
}
async function broadcast(){
  reset()
  // Each offer expires 14 days after that piece was last offered.
  for(const [i,k] of parts.entries()){
    now=BASE+i*DAY
    assert.equal((await give(k,all)).ok,true)
    await delivered(B,parts.slice(0,i+1),[k])
  }
  await delivered(C,parts)
  assert.equal((await give(parts[1],all)).ok,true)
  await quiet(B,parts);await quiet(C,parts)
  await sent(parts[0],chosen,0)
  now=BASE+14*DAY
  player(D,'dddd4444');await delivered(D,parts.slice(1))
  now=BASE+16*DAY
  player(E,'eeee5555');await delivered(E,[parts[1],parts[3]])
  now=BASE+17*DAY
  await quiet(A);await quiet(B,parts);await quiet(C,parts)
}
async function scheduled(){
  for(const k of parts)for(const on of [0,1]){
    reset()
    online=['bbbb2222']
    const r=await call(A,'/schedule',timer(on,k),true)
    assert.equal(r.ok,true);assert.equal(r.items.length,1)
    assert.equal(r.items[0].g.k,k)
    await quiet(B);await quiet(C)
    online=['cccc3333'];now+=HOUR+1000
    await lobby.alarm()
    online=['bbbb2222']
    assert.deepEqual(db.get('sched'),[])
    const [mail]=await delivered(C,[k])
    assert.equal(mail.msg,'新年快樂')
    if(on)await quiet(B);else await delivered(B,[k])
    await lobby.alarm();await quiet(C,[k])
    now+=DAY
    player(D,'dddd4444')
    if(on)await quiet(D);else await delivered(D,[k])
  }
}
async function legacy(){
  reset()
  const old={g:'old',kind:'x',k:bundle,n:1,from:'主委',at:now}
  await st.put('ny27:all',old)
  await st.put('couture:'+B,['ny27lamp'])
  await st.put('couture:'+C,parts)
  await st.put('G:'+C,[old])
  now+=2*DAY
  await give('ny27lamp',all)
  // Old grants fill missing pieces and still allow previously queued mail.
  await delivered(B,parts,[bundle]);await delivered(C,parts,[bundle])
  now=BASE+14*DAY
  await delivered(A,['ny27lamp'])
  for(const on of [0,1]){
    reset()
    const previous=timer(on,bundle).add[0]
    previous.id='alreadybooked'
    await st.put('sched',[previous])
    const next=timer(on,'ny27lamp')
    next.add[0].at+=DAY
    const r=await call(A,'/schedule',next,true)
    assert.equal(r.items.length,2)
    online=['cccc3333'];now+=HOUR+1000
    await lobby.alarm()
    await delivered(C,parts,[bundle])
    if(on)await quiet(B);else await delivered(B,parts,[bundle])
    now+=DAY;await lobby.alarm()
    await quiet(C,parts)
  }
}
;(async()=>{
  for(const test of [chair,denied,direct,selected,snapshots,broadcast,scheduled,legacy]){
    await test()
    console.log('NY27 gifts passed:',test.name)
  }
})().catch(e=>{console.error(e);process.exitCode=1})
