'use strict'
// node couture/test-seat.cjs src/worker.js   (after the four builds)
// COUTURE_CHAIR_BY_KEY: the chair is whoever passes the chair password or a trusted device.
// Made-up accounts and a random password only. Runs the real local fetch handlers.
const fs=require('node:fs'),assert=require('node:assert/strict')
const patch=require('./worker.cjs'),items=require('./items.json')
const out=patch(fs.readFileSync(process.argv[2]||'src/worker.js','utf8'))
const flat=out.replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class')
const {worker,Hall,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Hall,Lobby}')(class{constructor(ctx,env){this.ctx=ctx;this.env=env}})
const ids=items.flatMap(({h,c,b})=>[h,c,b]),sorted=a=>[...a].sort()
const pc='1'.repeat(32),phone='2'.repeat(32),tablet='3'.repeat(32),player='b'.repeat(32),other='c'.repeat(32),pid='player123',pid2='second007',key=crypto.randomUUID()
const db=new Map([['I:'+pid,player],['P:'+player,{pid,code:'DEMO123',snap:'MZ-0123456789'}],['C:DEMO123',player],['I:'+pid2,other],['P:'+other,{pid:pid2,snap:'MZ-0123456789'}]])
class Store{
 async get(k){return structuredClone(db.get(k))}
 async put(k,v){db.set(k,structuredClone(v))}
 async delete(k){return db.delete(k)}
 async list({prefix}){return new Map([...db].filter(([k])=>k.startsWith(prefix)))}
 async transaction(fn){return fn(this)}
}
let secret=async()=>key
const ctx={storage:new Store(),getWebSockets:()=>[]},env={ADMIN_KEY:{get:()=>secret()},HALL:{idFromName:x=>x,get:()=>({fetch:async()=>new Response('ok')})}}
const lobby=new Lobby(ctx,env);lobby.schedSeed=async()=>{}
env.LOBBY={idFromName:s=>s,get:()=>({fetch:(i,o)=>lobby.fetch(new Request(i,o))})}
const hall=new Hall(ctx,env);hall.swept=Date.now();hall.report=()=>{}
let ip=0
async function call(uid,path,body,auth=''){
 const res=await worker.fetch(new Request('https://test.invalid'+path,{method:body?'POST':'GET',headers:{cookie:'mzu='+uid,'x-key':auth,'cf-connecting-ip':'10.0.0.'+(++ip%250)},body:body?JSON.stringify(body):undefined}),env)
 return res.json()
}
const own=async(uid,auth)=>(await call(uid,'/gifts?pid=chairpage1',null,auth)).couture
const give=(uid,k,extra={},auth=key)=>call(uid,'/gift',{to:pid,n:1,kind:'x',k,...extra},auth)
function wear(uid){
 let saved={silkUid:uid,prismUid:uid,id:pid,at:Date.now()}
 const ws={deserializeAttachment:()=>saved,serializeAttachment:a=>saved=a}
 return async({style,h,b})=>{await hall.webSocketMessage(ws,JSON.stringify({t:'st',p:{q:1,n:'天后宮主委',l:[0,0,0,style],eq:[h,0,0,0,b]}}));return saved.p}
}
const naked=p=>p.l[3]===3&&p.eq[0]===0&&p.eq[4]===0
;(async()=>{
 // Off by default, and only the exact string turns it on.
 for(const v of [undefined,null,'','0','true',true,1,'1 ']){
  env.COUTURE_CHAIR_BY_KEY=v
  assert.deepEqual(await own(pc,key),[],'off: '+v)
  const j=await give(pc,'coutureb11');assert.equal(j.ok,false);assert.equal(j.chair,false)
  assert(!db.has('coutureSeats'))
 }
 env.COUTURE_CHAIR_BY_KEY='1'
 // Nobody without the password: no key, wrong key, made-up device, chair name or flag.
 assert.deepEqual(await own(player,''),[])
 assert.deepEqual(await own(player,'not the password'),[])
 assert.deepEqual(await own(player,'dev:'+'a'.repeat(48)),[])
 assert(naked(await wear(player)(items[11])))
 assert(!db.has('coutureSeats'))
 // Each of the chair's own devices, by password or as a trusted device.
 assert.deepEqual(sorted(await own(pc,key)),sorted(ids))
 const tok=(await call(phone,'/devtrust',{name:'phone'},key)).tok;assert(tok)
 assert.deepEqual(sorted(await own(phone,'dev:'+tok)),sorted(ids))
 for(const uid of [pc,phone])for(const it of items){const p=await wear(uid)(it);assert.equal(p.l[3],it.style);assert.equal(p.eq[0],it.h);assert.equal(p.eq[4],it.b)}
 assert.deepEqual((await call(pc,'/me')).couture.length,36)
 assert(!db.has('couture:'+pc)&&!db.has('couture:'+phone),'the role is never written as gifts')
 // The password typed at the door goes to /me once and is not kept: later requests carry none.
 assert.deepEqual((await call(tablet,'/me',null,'')).couture,[]);assert.deepEqual((await call(tablet,'/me',null,'wrong')).couture,[])
 assert.equal((await call(tablet,'/me',null,key)).couture.length,36);assert.equal((await own(tablet,'')).length,36)
 assert.equal((await wear(tablet)(items[11])).eq[0],'coutureh11')
 // Only the chair gives, one piece to one person.
 assert.deepEqual(await own(player,''),[])
 for(const auth of ['','wrong','dev:'+'b'.repeat(48)])assert.equal((await give(player,'coutureh11',{to:pid2},auth)).ok,false)
 for(const bad of [{to:'all'},{to:'online'},{to:'all',online:true},{n:2},{kind:'acc'},{kind:'pk',it:[['b','coutureh11',1]]},{k:'clo88'},{to:'nobody00'}])assert.equal((await give(pc,'coutureh11',bad)).ok,false,JSON.stringify(bad))
 {const j=await give(pc,'coutureh11');assert.equal(j.ok,true);assert.equal(j.duplicate,false)}
 {const j=await give(phone,'coutureh11',{},'dev:'+tok);assert.equal(j.ok,true);assert.equal(j.duplicate,true)}
 {const j=await give(pc,'coutureb03',{to:'me'});assert.equal(j.ok,true);assert.equal(j.duplicate,true)}
 const box=await call(player,'/gifts');assert.deepEqual(box.couture,['coutureh11']);assert.equal(box.gifts.length,1)
 const p=await wear(player)(items[11]);assert.equal(p.l[3],3);assert.equal(p.eq[0],'coutureh11');assert.equal(p.eq[4],0)
 for(const k of ids){assert.equal((await call(player,'/pgift',{to:pid2,k})).ok,false);assert.equal((await call(player,'/pgift',{to:pid2,it:[['b',k,1]]})).ok,false)}
 assert.deepEqual(await own(other,''),[])
 // The server failing to read its password must not strip the chair.
 secret=async()=>{throw Error('store offline')}
 assert.equal((await own(pc,key)).length,36);secret=async()=>key
 // A removed device, a wrong key and an ordinary character lose the seat at once.
 const id=Object.keys(db.get('TD'))[0];await call(pc,'/devtrust',{op:'del',id},key)
 assert.deepEqual(await own(phone,'dev:'+tok),[]);assert(naked(await wear(phone)(items[4])))
 assert.equal((await own(pc,'')).length,36);assert.deepEqual(await own(pc,'old password'),[]);assert.deepEqual(await own(pc,''),[]);assert.equal((await own(pc,key)).length,36)
 const save=await call(pc,'/save?s=1');assert.deepEqual(save.couture,[]);assert(naked(await wear(pc)(items[7])));assert.deepEqual(await own(pc,''),[])
 // Thirty days without a check.
 assert.equal((await own(pc,key)).length,36);const now=Date.now
 Date.now=()=>now()+31*864e5;assert(naked(await wear(pc)(items[0])));Date.now=now
 assert.equal((await wear(pc)(items[0])).l[3],77)
 // Turned off again: nothing stays except real gifts.
 delete env.COUTURE_CHAIR_BY_KEY
 assert.deepEqual(await own(pc,key),[]);assert.deepEqual(await own(player,''),['coutureh11'])
 console.log('PASS chair by password: off by default, every chair device, one piece to one person, removed device, ordinary character, outage, expiry')
})().catch(e=>{console.error(e);process.exitCode=1})
