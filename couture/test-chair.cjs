'use strict'
// node couture/test-chair.cjs src/worker.js   (after the four builds)
// Who has and who gives, the way the live site has always known the chair: the chair password
// or a trusted device. Made-up accounts and a random password only. Real local fetch handlers.
const fs=require('node:fs'),assert=require('node:assert/strict')
const patch=require('./worker.cjs'),items=require('./items.json')
const out=patch(fs.readFileSync(process.argv[2]||'src/worker.js','utf8'))
assert(!/COUTURE_CHAIR/.test(out),'no extra setting is needed')
const flat=out.replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class')
const {worker,Hall,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Hall,Lobby}')(class{constructor(ctx,env){this.ctx=ctx;this.env=env}})
const ids=items.flatMap(({h,c,b})=>[h,c,b]),sorted=a=>[...a].sort()
const pc='1'.repeat(32),phone='2'.repeat(32),player='b'.repeat(32),other='c'.repeat(32),pid='player123',pid2='second007',key=crypto.randomUUID()
const db=new Map([['I:'+pid,player],['P:'+player,{pid,code:'DEMO123',snap:'MZ-0123456789'}],['C:DEMO123',player],['I:'+pid2,other],['P:'+other,{pid:pid2,snap:'MZ-0123456789'}]])
let writes=0
class Store{
 async get(k){return structuredClone(db.get(k))}
 async put(k,v){if(String(k).startsWith('couture'))writes++;db.set(k,structuredClone(v))}
 async delete(k){return db.delete(k)}
 async list({prefix}){return new Map([...db].filter(([k])=>k.startsWith(prefix)))}
 async transaction(fn){return fn(this)}
}
const ctx={storage:new Store(),getWebSockets:()=>[]},env={ADMIN_KEY:{get:async()=>key},HALL:{idFromName:x=>x,get:()=>({fetch:async()=>new Response('ok')})}}
const lobby=new Lobby(ctx,env);lobby.schedSeed=async()=>{}
env.LOBBY={idFromName:s=>s,get:()=>({fetch:(i,o)=>lobby.fetch(new Request(i,o))})}
const hall=new Hall(ctx,env);hall.swept=Date.now();hall.report=()=>{}
let ip=0
async function call(uid,path,body,auth=''){
 const res=await worker.fetch(new Request('https://test.invalid'+path,{method:body?'POST':'GET',headers:{cookie:'mzu='+uid,'x-key':auth,'cf-connecting-ip':'10.0.0.'+(++ip%250)},body:body?JSON.stringify(body):undefined}),env)
 return res.json()
}
const door=(uid,auth,extra={})=>call(uid,'/gift',{to:'me',kind:'x',k:'couture',n:1,own:1,...extra},auth)
const first36=l=>l.filter(k=>/^couture[bch]\d\d$/.test(k)) // pieces added later (聚寶盆金冠 …) are not counted here
const has=async uid=>first36((await call(uid,'/gifts')).couture)
const give=(uid,k,extra={},auth=key)=>call(uid,'/gift',{to:pid,n:1,kind:'x',k,...extra},auth)
function wear(uid){
 let saved={silkUid:uid,prismUid:uid,id:pid,at:Date.now()}
 const ws={deserializeAttachment:()=>saved,serializeAttachment:a=>saved=a}
 return async({style,h,b})=>{await hall.webSocketMessage(ws,JSON.stringify({t:'st',p:{q:1,n:'天后宮主委',l:[0,0,0,style],eq:[h,0,0,0,b]}}));return saved.p}
}
const naked=p=>p.l[3]===3&&p.eq[0]===0&&p.eq[4]===0
;(async()=>{
 assert.equal(new Set(ids).size,36)
 // Nobody without the password: none, wrong, made-up device, chair name or flag.
 for(const auth of ['','not the password','dev:'+'a'.repeat(48)])assert.equal((await door(player,auth)).ok,false)
 assert.equal((await door(player,'',{sp:1,name:'天后宮主委',auth:{ok:true}})).ok,false)
 assert.deepEqual(await has(player),[]);assert(naked(await wear(player)(items[11])));assert.equal(writes,0)
 // Each of the chair's own devices, by password or as a trusted device, with no pile of letters.
 assert.equal((await door(pc,key)).ok,true)
 const tok=(await call(phone,'/devtrust',{name:'phone'},key)).tok;assert(tok)
 assert.equal((await door(phone,'dev:'+tok)).ok,true)
 for(const uid of [pc,phone]){
  const box=await call(uid,'/gifts');assert.deepEqual(sorted(first36(box.couture)),sorted(ids));assert.deepEqual(box.gifts,[])
  for(const it of items){const p=await wear(uid)(it);assert.equal(p.l[3],it.style);assert.equal(p.eq[0],it.h);assert.equal(p.eq[4],it.b)}
 }
 assert.equal(writes,2);for(let i=0;i<5;i++)await door(pc,key);assert.equal(writes,2,'nothing is written again')
 assert(!db.has('couture:'+pc)&&!db.has('couture:'+phone),'the role is never written as gifts')
 // The shortcut is only ever for the one who asks.
 for(const bad of [{to:pid},{to:'all'},{to:'online'},{to:'all',online:true},{own:0},{own:true},{own:undefined},{kind:'acc'},{kind:'pk'},{k:'Couture'}])await door(pc,key,bad)
 for(const to of [pid,'all','me'])assert.equal((await give(pc,'couture',{to})).ok,false)
 for(const id of [player,other]){const g=await call(id,'/gifts');assert.deepEqual(g.couture,[]);assert.deepEqual(g.gifts,[])}
 // Only the chair gives, one piece to one person.
 for(const auth of ['','wrong','dev:'+'b'.repeat(48)])assert.equal((await give(player,'coutureh11',{to:pid2},auth)).ok,false)
 for(const bad of [{to:'all'},{to:'online'},{to:'all',online:true},{n:2},{kind:'acc'},{kind:'pk',it:[['b','coutureh11',1]]},{k:'clo88'},{to:'nobody00'}])assert.equal((await give(pc,'coutureh11',bad)).ok,false,JSON.stringify(bad))
 let j=await give(pc,'coutureh11');assert.equal(j.ok,true);assert.equal(j.duplicate,false)
 j=await give(phone,'coutureh11',{},'dev:'+tok);assert.equal(j.ok,true);assert.equal(j.duplicate,true)
 j=await give(pc,'coutureb03',{to:'me'});assert.equal(j.ok,true);assert.equal(j.duplicate,true)
 const box=await call(player,'/gifts');assert.deepEqual(box.couture,['coutureh11']);assert.equal(box.gifts.length,1)
 const p=await wear(player)(items[11]);assert.equal(p.l[3],3);assert.equal(p.eq[0],'coutureh11');assert.equal(p.eq[4],0)
 for(const k of [...ids,'couture']){assert.equal((await call(player,'/pgift',{to:pid2,k})).ok,false);assert.equal((await call(player,'/pgift',{to:pid2,it:[['b',k,1]],own:1})).ok,false)}
 assert.deepEqual(await has(other),[])
 // The server itself handing one winner one prize (一番賞) uses the same road and gives just that.
 const won=await (await lobby.fetch(new Request('https://lobby/gift',{method:'POST',headers:{'x-uid':other,'x-key':key,'content-type':'application/json'},body:JSON.stringify({to:'me',kind:'x',k:'couturec05',n:1})}))).json()
 assert.equal(won.ok,true);assert.deepEqual(await has(other),['couturec05'])
 // The same browser coming in as an ordinary character has none of it, and gets it back as the chair.
 let save=await call(pc,'/save?s=1');assert.deepEqual(save.couture,[]);assert.deepEqual(await has(pc),[]);assert(naked(await wear(pc)(items[7])))
 assert.equal((await door(pc,key)).ok,true);assert.equal((await has(pc)).length,36);assert.equal((await wear(pc)(items[7])).l[3],84)
 assert.equal((await has(phone)).length,36)
 // A piece the chair once gave to that browser is a real gift and stays.
 await call(pc,'/save?s=1');j=await give(pc,'coutureh02',{to:'me'});assert.equal(j.duplicate,false);assert.deepEqual(await has(pc),['coutureh02'])
 await door(pc,key);assert.equal((await has(pc)).length,36);save=await call(pc,'/save?s=1');assert.deepEqual(save.couture,['coutureh02'])
 // Pieces received before stay, whatever a save claims.
 const init=await call(player,'/save');await call(player,'/save',{sid:init.sid,full:{couture:ids,me:{look:[0,0,0,88],name:'x'},bag:{coins:1,items:{coutureb11:1},acc:{head:'coutureh11',back:'coutureb11',owned:{coutureh11:1,coutureb11:1}}}}})
 const back=await call(player,'/save');assert.deepEqual(back.couture,['coutureh11']);assert.equal(back.full.me.look[3],3);assert.equal(back.full.bag.acc.back,0);assert.deepEqual(back.full.bag.acc.owned,{coutureh11:1})
 console.log('PASS chair by password as before: every chair device has 36, nobody else any, not even the same browser as an ordinary character; one piece to one person; prizes give one piece; earlier gifts stay')
})().catch(e=>{console.error(e);process.exitCode=1})
