'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=__dirname
const old=fs.readFileSync(process.argv[2],'utf8'),modern=fs.readFileSync(process.argv[3],'utf8')
const worker=fs.readFileSync(process.argv[4],'utf8')
const make=h=>new Function('window','T','loadRaw0',require(dir+'/runtime.cjs')(h))
const create=make(modern),base=make(old)({}),x=create({}),other=create({})
const fit=[1.12,.017,-.031,.04,1.17,1.09,-.13,.11,-.21]
function look(id,hd=1){return [2,id,9,3,5,2,0,62,2,65,1,1,1,2,16+0xab1234,72,20,40,hd]}
function full(c){return structuredClone({bag:c.bag,me:c.me})}
const has=(o,id)=>!!((o['h'+(Math.floor((id-25)/30)||'')]|0)&(1<<((id-25)%30)))
const eq=assert.deepEqual
const names=require('./names.json'),last=63+names.length
// 49、56、86、87 永遠不用；names.json 裡其他的 null 是留給下一批的號碼，還沒填之前也不能穿
const retired=id=>id===49||id===56||id>=64&&id<=last&&!names[id-64]
const total=62+names.filter(Boolean).length
assert.equal(x.HAIRS.length,last+1);assert.equal(x.HAIRS.filter(Boolean).length,total)
eq(x.HAIRS.slice(0,64),base.HAIRS.map((n,i)=>retired(i)?null:n))
for(const id of [49,56,86,87]){
  const key='hst'+(id-25)
  assert(!x.FIT2['hr'+id]);assert(x.isHairCGift(key))
  for(const sp of [false,true]){
    x.me.sp=sp;x.hairReceive([key]);x.bag.lf.own={h:1073741823,h1:1073741823,h2:7}
    assert(!x.premOwned(1,id));assert(!x.canWearHairC(id));assert(!x.L.giftName(key))
    assert(!x.L.giftApply(key,1));eq(x.hairWire(look(id)),look(1))
    x.me.look=look(id);const code=x.readCode(x.lookCode())
    assert(!has(code.life.own,49)&&!has(code.life.own,56))
    assert.equal(code.look[1],1)
  }
  if(id<64&&retired(id)){
    base.me.look=look(id);base.bag.lf.own={h:1073741823,h1:7}
    const restored=x.readCode(base.lookCode())
    eq(restored.look,look(1));eq(restored.life.own,{h:1056964607,h1:5})
    assert.equal(restored.coins,base.bag.coins)
  }
}
x.bag.lf.own={}
console.log('PASS | A4 / B5 / F11 / F12 unavailable even to chair; retired MZ saves load safely')
eq(x.HAIR3_AVG.slice(0,18),base.HAIR3_AVG);assert.equal(x.HAIR3_AVG.length,18+names.length)
for(const id of [-1,49,56,86,87,100,111,last+1,129,256,257,319,1.5,NaN,Infinity,'64',2**32+63]){
  assert.equal(x.canWearHairC(id),false);assert.equal(x.sanitizeLook(look(id))[1],1)
  x.me.sp=true;assert.equal(x.canWearHairC(id),false);x.me.sp=false
  x.me.look=look(id);assert.equal(x.readCode(x.lookCode()).look[1],1)
}
for(const k of ['hst039','hst-1','hst75','hst86','hst'+(last-24),'hst65535','hst39x'])assert.equal(x.L.giftApply(k,1),false)
assert.equal(x.L.giftCats()[0][2]().length,total-25)
for(let id=25;id<=last;id++){
  if(retired(id))continue
  const k='hst'+(id-25)
  x.hairReceive([]);x.bag.lf.own={}
  if(id>=58){
    assert(!x.canWearHairC(id));assert(x.isHairCGift(k))
    x.me.sp=true;assert(x.canWearHairC(id));x.me.sp=false
    x.HANDLERS.lfBuy('1:'+id);assert.equal(x.bag.coins,88123);eq(x.bag.lf.own,{})
  }
  assert(x.L.giftName(k).includes(x.HAIRS[id].replace(/^✂️ /,'')))
  if(id>=64)assert(!x.L.giftApply(k,1));x.hairReceive([k]);assert(x.L.giftApply(k,1));assert(x.L.giftApply(k,1))
  for(let j=25;j<=last;j++){
    if(retired(j))continue
    assert.equal(has(x.bag.lf.own,j),id===j)
    assert.equal(x.premOwned(1,j),id===j)
    if(j>=58)assert.equal(x.canWearHairC(j),id===j)
  }
}
console.log('PASS | '+(total-25)+' gift keys, every one checked against all others, invalid IDs and salon guards')
x.hairReceive(Array.from({length:names.length},(_,i)=>'hst'+(39+i)));x.bag.lf.own={e1:3<<28,e2:32767}
for(let id=25;id<=last;id++)x.L.giftApply('hst'+(id-25),1)
base.bag.lf.own=structuredClone(x.bag.lf.own)
for(let id=0;id<=last;id++)for(const hd of [0,1]){
  if(retired(id))continue
  x.me.look=look(id,hd)
  const code=x.lookCode(),d=x.readCode(code),b=base.readCode(code)
  assert(d&&b);eq(x.sanitizeLook(d.look),x.me.look)
  eq(base.sanitizeLook(b.look),look(id>=64?1:id,hd))
  eq(d.life.own,{h:1056964607,h1:5,e1:3<<28,e2:32767})
  assert.equal(d.life.v,9);assert.equal(d.coins,x.bag.coins);eq(d.items,x.bag.items)
  assert.equal(d.name,x.me.name);assert.equal(d.no,315);eq(d.acc,['a78'])
  eq({...d,look:0},{...b,look:0})
  if(id<64){
    base.me.look=x.me.look.slice()
    assert.equal(code,base.lookCode());eq(x.readCode(base.lookCode()),b)
  }
  if(id>=58){
    other.hairReceive([]);other.bag.lf.own={};other.applySnap(d);assert.equal(other.me.look[1],1)
    assert(!has(other.bag.lf.own,id))
    other.hairReceive(['hst'+(id-25)]);other.L.giftApply('hst'+(id-25),1);other.applySnap(d);assert.equal(other.me.look[1],id)
  }
  const l=x.presencePayload().l
  eq(x.sanitizeLook(l),x.me.look);eq(base.sanitizeLook(l),look(id>=64?1:id,hd))
  if(id>=64)assert.equal(l.length,20)
}
// Simulate the earlier 21-bit inventory using the retained v8 layout.
const v8=make(old.replace('put(0,3); put(9,5);','put(0,3); put(8,5);').replace('OWN_N.forEach(([k,c])','OWN_N8.forEach(([k,c])'))({})
v8.me.look=look(45);v8.bag.lf.own={h:1<<20,e1:111,m2:13,n:7}
const pre=v8.lookCode(),read8=x.readCode(pre)
assert.equal(read8.life.v,8);eq(read8.life.own,v8.bag.lf.own);eq(read8,base.readCode(pre))
const bad=Buffer.from(x.lookCode().slice(3),'base64url')
bad[bad.length-3]^=64
assert.equal(x.readCode('MZ-'+bad.toString('base64url')),null)
bad[bad.length-1]=bad.subarray(0,-1).reduce((n,b)=>(n+b)&255,90)
assert.equal(x.readCode('MZ-'+bad.toString('base64url')),null)
console.log('PASS | '+total+' IDs × 2 heads, exact legacy MZ, LIFE v9, local import vs remote, damaged extension')
async function integration(){
  // Use the complete built worker. Only the Cloudflare platform and unrelated
  // newspaper imports are replaced. Calls never reach a live endpoint.
  class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}
  const body=worker.replace(/^import .*$/gm,'').replace('export default {','const apiEntry={').replaceAll('export class ','class ')
  const {Hall,Lobby,apiEntry}=new Function('DurableObject','NPCN','buildPaper',body+'\nreturn {Hall,Lobby,apiEntry}')(DurableObject,{},()=>{})
  const map=new Map(),storage={get:async k=>structuredClone(map.get(k)),put:async(k,v)=>map.set(k,structuredClone(v)),delete:async k=>map.delete(k),transaction:fn=>fn(storage)}
  const key=crypto.randomUUID(),uid=crypto.randomUUID().replaceAll('-',''),mate='a'.repeat(32)
  const env={ADMIN_KEY:key,HALL:{get:()=>({fetch:async()=>new Response('[]')}),idFromName:t=>t}}
  const lobby=new Lobby({storage,waitUntil(p){Promise.resolve(p).catch(()=>{})}},env);lobby.schedSeed=async()=>{}
  env.LOBBY={get:()=>({fetch:(url,init)=>lobby.fetch(new Request(url,init))}),idFromName:t=>t}
  async function request(uri,data,chair=false,who=uid){
    const headers={'x-mzu':who,'content-type':'application/json'}
    if(chair)headers['x-key']=key
    const res=await apiEntry.fetch(new Request('https://offline.invalid'+uri,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined}),env)
    const v=await res.json();assert.equal(res.status,200,JSON.stringify(v));return v
  }
  const c=create({});c.me.look=look(99);c.bag.pfit.r[99]=fit
  const profile=await request('/me',{snap:c.lookCode(),id:'testplayer'})
  assert(profile.ok&&profile.code.length===7)
  const gift={kind:'x',to:profile.pid,k:'hst74',n:1}
  assert.equal((await request('/gift',gift)).ok,false)
  assert.equal((await request('/pgift',{...gift,it:[['b','hst74',1]]},false,mate)).ok,false)
  for(const k of ['hst24','hst31','hst61','hst62','hst75','hst86','hst'+(last-24),'hst062','hst-1'])assert.equal((await request('/gift',{...gift,k},true)).ok,false)
  const get=()=>request('/save?s=1&hair=256')
  let {sid}=await get()
  const put=(full,modern=true)=>request('/save',{sid,v:2,full,...modern?{hair256:1}:{}})
  for(const id of [49,56,86,87]){
    const q=full(c);q.me.look=look(id);q.bag.lf.own={h:1073741823,h1:1073741823,h2:7}
    assert((await put(q)).ok)
    const r=await get();sid=r.sid;eq(r.full.me.look,look(1))
    eq(r.full.bag.lf.own,{h:1056964607,h1:509})
  }
  const fake=full(c);fake.bag.lf.own.h2=7
  assert((await put(fake)).ok)
  let j=await get();sid=j.sid;assert.equal(j.full.me.look[1],1);assert(!has(j.full.bag.lf.own,99))
  for(const k of ['hst33','hst38','hst39','hst59','hst60','hst63','hst68','hst69','hst70','hst72','hst73','hst74']){
    assert((await request('/gift',{...gift,k},true)).ok)
  }
  const delivered=await request('/gifts');assert.equal(delivered.gifts.length,12)
  c.hairReceive(delivered.couture);for(const g of delivered.gifts)assert(c.L.giftApply(g.k,g.n))
  assert((await put(full(c))).ok)
  assert.equal((await request('/me/claim',{code:'ZZ'},false,mate)).ok,false)
  // This account owns #64 but not #96. They share the same bit when
  // incorrectly using 32-bit shifts; check the saved ledger independently.
  const granted=(await get()); sid=granted.sid
  assert(has(granted.full.bag.lf.own,64)&&!has(granted.full.bag.lf.own,96))
  const claimed=await request('/me/claim',{code:profile.code},false,mate)
  assert(claimed.ok&&claimed.u===uid&&claimed.p.pid===profile.pid)
  assert.equal(c.readCode(claimed.p.snap).look[1],99)
  j=await request('/save?s=1&hair=256',null,false,claimed.u)
  eq(j.full.me.look,c.me.look);eq(j.full.bag.pfit.r[99],fit)
  for(const id of [58,63,64,84,85,88,93,94,95,97,98,99])assert(has(j.full.bag.lf.own,id))
  assert.equal((await put(full(c))).other,true)
  j=await request('/save?s=1');sid=j.sid
  assert.equal(j.full.me.look[1],1)
  delete j.full.bag.pfit.r[99];delete j.full.bag.lf.own.h2
  j.full.bag.coins++
  assert((await put(j.full,false)).ok)
  j=await get();sid=j.sid;eq(j.full.me.look,c.me.look);eq(j.full.bag.pfit.r[99],fit)
  assert.equal(j.full.bag.coins,88124);assert(has(j.full.bag.lf.own,99))
  const migrate=await request('/save/migrate',{sid,t:1,full:full(base)})
  assert.equal(migrate.used,'server');assert.equal(migrate.full.me.look[1],1)
  const all={...gift,to:'all',k:'hst40'}
  assert((await request('/gift',all,true)).ok)
  assert((await request('/gifts')).gifts.some(g=>g.k==='hst40'))
  lobby.danOnline=async()=>[uid]
  assert((await request('/gift',{...all,k:'hst41',online:1},true)).ok)
  j=await get()
  assert(has(j.full.bag.lf.own,65)&&has(j.full.bag.lf.own,66))
  console.log('PASS | Worker /me, /me/claim, /gift, /pgift, /gifts, /save, /save/migrate, stale session, old resave')
  let deliveredState,attachment={u:1,id:'one',silkUid:uid}
  const sender={deserializeAttachment:()=>attachment,serializeAttachment:a=>attachment=a}
  const receiver={send:s=>{deliveredState=JSON.parse(s).p}}
  const hall=new Hall({storage,getWebSockets:()=>[sender,receiver]},env);hall.report=()=>{}
  for(const id of [58,63,64,65,66,84,85,88,93,94,95,97,98,99])for(const hd of [0,1]){
    c.me.look=look(id,hd);c.bag.pfit.r[id]=fit
    c.meAv.pf2=c.myPf2(null,id)
    const p=c.presencePayload()
    await hall.webSocketMessage(sender,JSON.stringify({t:'st',p}))
    eq(attachment.p,deliveredState)
    const remote={look:other.sanitizeLook(deliveredState.l),setLook(){}}
    eq(remote.look,c.me.look)
    other.pfSet(remote,deliveredState.pf,deliveredState.p2)
    eq(remote.pf2.slice(5),fit)
    eq(base.sanitizeLook(deliveredState.l),look(id>=64?1:id,hd))
  }
  for(const id of [49,56,86,87]){
    const p=c.presencePayload();p.l=look(id)
    await hall.webSocketMessage(sender,JSON.stringify({t:'st',p}))
    assert.equal(deliveredState.l[1],1)
  }
  // #64 must never grant #96 via a wrapped 32-bit shift.
  c.me.look=look(96)
  await hall.webSocketMessage(sender,JSON.stringify({t:'st',p:c.presencePayload()}))
  assert.equal(other.sanitizeLook(deliveredState.l)[1],1)
  c.me.look=look(78);
  await hall.webSocketMessage(sender,JSON.stringify({t:'st',p:c.presencePayload()}))
  assert.equal(other.sanitizeLook(deliveredState.l)[1],1)
  assert((await request('/gift',{...gift,k:'hst60'},true)).duplicate)
  assert((await request('/gift',{...gift,k:'hst74'},true)).duplicate)
  const asChair=await request('/gift',{own:1,kind:'x',to:'me',k:'couture'},true,mate);
  assert(asChair.ok&&asChair.couture.filter(x=>/^hst/.test(x)).length===names.filter(Boolean).length)
  const leave=await request('/save?s=1&hair=256',null,false,mate)
  assert(!leave.couture.some(x=>/^hst/.test(x)))
  console.log('PASS | Hall.webSocketMessage, reconnect state, 9 independent fit values, old peer fallback')
}
integration().catch(e=>{console.error(e);process.exitCode=1})
