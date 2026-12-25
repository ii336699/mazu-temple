'use strict';
// node prism/test-prism-worker.cjs [path to the effective worker, after earlier build steps]
const fs=require('node:fs'),assert=require('node:assert/strict');
const patch=require('./prism-worker.cjs');
const src=fs.readFileSync(process.argv[2]||'src/worker.js','utf8');
const output=patch(src);
assert.equal(output,patch(output));
const offline=output.replace(/^import .*;$/mg,"").replace("export default {","const worker={").replace(/export class/g,"class");
const {Hall,Lobby,worker}=new Function("DurableObject",offline+"\nreturn {Hall,Lobby,worker};")(class {constructor(ctx,env){this.ctx=ctx;this.env=env}});
const uid="a".repeat(32),rcpt="b".repeat(32),guest="c".repeat(32),pid='player123';
const db=new Map([['I:'+pid,rcpt],['P:'+rcpt,{pid,code:"TEST123",snap:"MZ-0123456789"}],["C:TEST123",rcpt]]);
class Storage{
 async get(k){return structuredClone(db.get(k))}
 async put(k,v){db.set(k,structuredClone(v))}
 async delete(k){return db.delete(k)}
 async list({prefix}){return new Map([...db].filter(([k])=>k.startsWith(prefix)))}
 async transaction(cb){return cb(this)}
}
const storage=new Storage(),key=crypto.randomUUID(),ctx={storage,getWebSockets:()=>[]};
const env={ADMIN_KEY:{get:async()=>key},HALL:{idFromName:k=>k,get:()=>({fetch:async()=>new Response('ok')})}};
const lobby=new Lobby(ctx,env);lobby.schedSeed=async()=>{};
env.LOBBY={idFromName:k=>k,get:()=>({fetch:(href,init)=>lobby.fetch(new Request(href,init))})};
const hall=new Hall(ctx,env);hall.swept=Date.now();hall.report=()=>{};
const call=async (id,path,b,chair='')=>{
 const req=new Request('https://example.test'+path,{method:b?'POST':'GET',headers:{cookie:'mzu='+id,'x-key':chair},body:b?JSON.stringify(b):undefined});
 const r=await worker.fetch(req,env);return await r.json();
};
const give=(k,extra={},auth=key)=>call(uid,"/gift",{to:pid,n:1,kind:'x',k,...extra},auth);
const classic=['oldhat','sausage',0,0,'silver59'];
const desired=['prismhat','sausage',0,0,'prismpibo'];
const full=()=>({prism:7,me:{name:'test',look:[0,0,0,76]},bag:{prism:7,coins:456,acc:{owned:{oldhat:1,prismhat:1,prismgown:1,prismpibo:1},head:"prismhat",back:"prismpibo"}}});
const presence=async(id,eq=desired,style=76)=>{
 let att={id:pid,at:Date.now(),silkUid:id,prismUid:id};
 const ws={deserializeAttachment:()=>att,serializeAttachment:a=>att=a};
 await hall.webSocketMessage(ws,JSON.stringify({t:'st',p:{eq,l:[0,0,0,style]}}));
 return att.p;
};
const race=async id=>{
 hall.R={id:'a',rs:{},start:Date.now()+120000};
 hall.rLoad=async()=>hall.R;
 await hall.raceMsg({send:()=>{}},{id:pid,silkUid:id,prismUid:id},{t:'rj',l:[0,0,0,76],eq:desired.slice()});
 return hall.R.rs[pid];
};
(async()=>{
 const get=async(id)=>call(id,'/save');
 const initial=await get(rcpt);
 assert.equal(initial.prism,0);assert.equal(initial.full,null);
 for(const k of ['prismhat','prismgown','prismpibo']){
   for(const auth of ['',crypto.randomUUID()])assert.equal((await give(k,{},auth)).ok,false);
   for(const bad of [{kind:'acc'},{kind:'item'},{to:'online'},{to:'all'},{n:2},{n:0},{k:k+'!'}])assert.equal((await give(k,bad)).ok,false);
   assert.equal((await call(uid,'/pgift',{to:pid,it:[['d',k,1]]})).ok,false);
 }
 assert.equal((await call(rcpt,'/gifts')).prism,0);
 assert.equal((await call(rcpt,'/save/migrate',{sid:initial.sid,t:1,full:full()})).ok,true);
 let raw=db.get('F:'+rcpt).full;
 assert.deepEqual(raw.bag.acc.owned,{oldhat:1});assert.equal(raw.me.look[3],3);assert.equal(raw.bag.acc.head,0);assert.equal(raw.bag.acc.back,0);
 // Reserved names must not block existing or future lookalike IDs.
 for(const [kind,k] of [["x","clo0"],["x","clo32"],["x","furn76"],["acc","silver"],["item","fu"],["acc","prismfox"],["x","prismfish76"]]){
  const j=await give(k,{kind});assert(j.ok,"unrelated gift blocked: "+kind+"/"+k);
 }
 await storage.put('P:'+guest,{pid:"guest001",snap:"MZ-0123456789"});
 const pg=await call(guest,"/pgift",{to:pid,it:[["f","prismfish76",1,12],["d","dig76",1]]});
 assert(pg.ok,"unrelated collection transfer blocked");
 const ordinary=await call(rcpt,"/gifts");
 assert.equal(ordinary.prism,0);assert.equal(ordinary.gifts.length,8);
 assert.equal(ordinary.gifts.at(-1).kind,"pk");
 assert.deepEqual(ordinary.gifts.at(-1).it,[["f","prismfish76",1,12],["d","dig76",1]]);
 for(const k of ["prismhat","prismgown","prismpibo"]){
  assert.equal((await give("",{kind:'pk',it:[['b',k,1]]})).ok,false);
 }
 const nobody=[0,'sausage',0,0,0];
 for(const id of [guest,'']){
   assert.deepEqual(await presence(id),{eq:nobody,l:[0,0,0,3]});
   assert.deepEqual(await presence(id,desired,9999),{eq:nobody,l:[0,0,0,3]});
   assert.deepEqual((await race(id)).eq,nobody);
 }
 assert.deepEqual(await presence(rcpt,classic,2),{eq:classic,l:[0,0,0,2]});
 if(src.includes("silkUid:silkUser(req)")){
   const session=await get(rcpt);
   for(const v of [76,77,108,127,2048]){
      const purchase=await call(rcpt,"/save",{sid:session.sid,silkBuy:v,expected:456});
      assert.equal(purchase.ok,false);assert.equal((await get(guest)).prism,0);
   }
   assert.equal((await get(rcpt)).prism,0);
   assert.equal((await give("silk25")).ok,false);
   assert.equal((await give("silk76")).ok,false);
   const rich=await get(guest);assert((await call(guest,"/save",{sid:rich.sid,full:{me:{look:[0,0,0,3]},bag:{coins:200000}}})).ok);
   const purchase=await call(guest,"/save",{sid:rich.sid,silkBuy:75,expected:200000});
   assert.equal(purchase.ok,true);assert.equal(purchase.silk,1<<24);
   const saved=await get(guest);assert.equal(saved.prism,0);assert.equal(saved.silk,1<<24);
   assert.deepEqual(await presence(guest,classic,75),{eq:classic,l:[0,0,0,75]});
 }
 let granted=0;
 for(const [i,k] of ['prismhat','prismgown','prismpibo'].entries()){
   assert.equal((await give(k)).duplicate,false);
   assert.equal((await give(k)).duplicate,true);
   granted|=1<<i;
   const j=await call(rcpt,'/gifts');assert.equal(j.prism,granted);assert.equal(j.gifts.length,1);assert.equal(j.gifts[0].k,k);
   assert.equal((await call(rcpt,'/gifts')).gifts.length,0);
   const save=await get(rcpt);assert.equal(save.prism,granted);
   assert.equal((await call(rcpt,'/save',{sid:save.sid,full:full()})).ok,true);
   const expected=full();if(!(granted&2))expected.me.look[3]=3;
   const loaded=await get(rcpt);assert.equal(loaded.full.me.look[3],expected.me.look[3]);assert.equal(loaded.full.bag.acc.head,'prismhat');
   assert.equal(loaded.full.bag.acc.back,(granted&4)?'prismpibo':0);assert.equal(loaded.full.bag.coins,456);
   const eq=desired.slice();if(!(granted&4))eq[4]=0;
   assert.deepEqual(await presence(rcpt),{eq,l:expected.me.look});
   const runner=await race(rcpt);assert.deepEqual(runner.eq,eq);assert.equal(runner.l[3],expected.me.look[3]);
   assert.equal((await call(guest,'/gifts')).prism,0);
 }
 const claimed=await call(guest,'/me/claim',{code:'TEST123'});assert.equal(claimed.u,rcpt);assert.equal(claimed.prism,7);
 assert.equal((await call(guest,"/me")).prism,0);assert.equal((await call(rcpt,"/me")).prism,7);
 assert.equal((await give('prismhat',{to:'me'})).ok,true);assert.equal((await call(uid,'/gifts')).prism,1);
 assert.equal((await give('coins',{kind:'coins',n:7})).ok,true);
 if(src.includes("silkUid:silkUser(req)")){
   assert.equal((await give('silk1')).ok,true);assert.equal((await give('cozya2')).ok,true);
   const j=await call(rcpt,'/gifts');assert.equal(j.silk,2);assert.equal(j.cozy.cozya2,1);assert.equal(j.prism,7);
 }
 const wearer=await race(rcpt);assert.equal(wearer.eq[4],'prismpibo');
 for(const id of [0,1,16,18,27,28,50]){
  const nonprism=await presence(guest,classic,id);assert.equal(nonprism.l[3],id);assert.deepEqual(nonprism.eq,classic);
 }
 assert.equal((await presence(rcpt,classic,77)).l[3],3);
 console.log('OK: grants, dedupe, player transfer denial, save, migration, empty profile, claim, equipment, hall, race, other gifts.');
})().catch(e=>{console.error(e);process.exitCode=1});
