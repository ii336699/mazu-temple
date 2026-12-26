'use strict';
// node couture/test-worker.cjs src/worker.js   (after prism/build.cjs)
// No real requests, accounts or keys. Exercise the actual local fetch handlers.
const fs=require('node:fs'),assert=require('node:assert/strict');
const patch=require('./worker.cjs'),items=require('./items.json');
const src=fs.readFileSync(process.argv[2]||'src/worker.js','utf8');
const out=patch(src);
assert.equal(patch(out),out,'building twice must not duplicate handlers');
const flat=out.replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class');
const {worker,Hall,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Hall,Lobby}')(class {
 constructor(ctx,env){this.ctx=ctx;this.env=env}
});
const chair='a'.repeat(32),player='b'.repeat(32),other='c'.repeat(32);
const pid='player123',pid2='second007',key=crypto.randomUUID();
const db=new Map([
 ['I:'+pid,player],['P:'+player,{pid,code:'DEMO123',snap:'MZ-0123456789'}],['C:DEMO123',player],
 ['I:'+pid2,other],['P:'+other,{pid:pid2,snap:'MZ-0123456789'}]
]);
class Store{
 async get(k){return structuredClone(db.get(k))}
 async put(k,v){db.set(k,structuredClone(v))}
 async delete(k){return db.delete(k)}
 async list({prefix}){return new Map([...db].filter(([k])=>k.startsWith(prefix)))}
 async transaction(fn){return fn(this)}
}
const ctx={storage:new Store(),getWebSockets:()=>[]};
const env={COUTURE_CHAIR_UID:chair,ADMIN_KEY:{get:async()=>key},HALL:{idFromName:x=>x,get:()=>({fetch:async()=>new Response('ok')})}};
const lobby=new Lobby(ctx,env);lobby.schedSeed=async()=>{};
let probes=0,unavailable=false;
env.LOBBY={idFromName:s=>s,get:()=>({fetch:(input,options)=>{
 const req=new Request(input,options);
 if(req.url.endsWith('/couture-check')){
   probes++;
   if(unavailable)throw Error('offline');
 }
 return lobby.fetch(req);
}})};
const hall=new Hall(ctx,env);hall.swept=Date.now();hall.report=()=>{};
async function call(id,path,body,auth=''){
 const req=new Request('https://test.invalid'+path,{method:body?'POST':'GET',
  headers:{cookie:'mzu='+id,'x-key':auth},body:body?JSON.stringify(body):undefined});
 const res=await worker.fetch(req,env);
 assert.equal(res.status,200,path);
 return res.json();
}
const give=(k,extra={},auth=key)=>call(chair,'/gift',{to:pid,n:1,kind:'x',k,...extra},auth);
const all=items.flatMap(({h,c,b})=>[h,c,b]);
const desired=({style,h,b})=>({l:[0,0,0,style],eq:[h,'sausage',0,0,b]});
const none=desired({style:3,h:0,b:0});
const full=({h,c,b,style})=>({
  couture:all,me:{look:[0,0,0,style],name:'demo'},bag:{coins:360000,couture:all,items:{[h]:99,[b]:5,[c]:1,fu:9},
    acc:{head:h,back:b,hand:'sausage',owned:{oldhat:1,[h]:8,[b]:8,[c]:88}}}
});
function connection(id){
 let saved={silkUid:id,prismUid:id,id:pid,at:Date.now()};
 const ws={deserializeAttachment:()=>saved,serializeAttachment:a=>saved=a};
 return async p=>{await hall.webSocketMessage(ws,JSON.stringify({t:'st',p}));return saved.p};
}
async function race(id,p){
 hall.R={id:'a',rs:{},start:Date.now()+120000};hall.rLoad=async()=>hall.R;
 await hall.raceMsg({send:()=>{}},{id:pid,silkUid:id,prismUid:id},{t:'rj',...structuredClone(p)});
 const {l,eq}=hall.R.rs[pid];return {l,eq};
}
(async()=>{
 assert.equal(all.length,36);assert.equal(new Set(all).size,36);
 const get=(id=player)=>call(id,'/save');
 const check=async(id,p,expect)=>{
   assert.deepEqual(await connection(id)(p),expect);
   assert.deepEqual(await race(id,p),expect);
 };
 const first=items[0],last=items.at(-1);
 const init=await get();
 assert.deepEqual(init.couture,[]);
 assert.equal(init.prism,0);assert.equal(init.full,null);
 for(const k of all){
   for(const auth of ['','bad-key'])assert.equal((await give(k,{},auth)).ok,false);
   for(const bad of [{kind:'acc'},{kind:'coins'},{kind:'item'},{kind:'pk'},{n:2},{n:0},{n:'1'},
    {k:k+'!'},{to:'all'},{to:'online'},{online:1},{to:pid+'!'},{to:'nobody000'}])
     assert.equal((await give(k,bad)).ok,false,'invalid gift '+k+JSON.stringify(bad));
   assert.equal((await call(other,'/pgift',{to:pid,k})).ok,false);
   assert.equal((await call(other,'/pgift',{to:pid,it:[['d',k,1]]})).ok,false);
   assert.equal((await give('',{kind:'pk',it:[['d',k,1]]})).ok,false);
 }
 for(const row of items){
   await check(other,desired(row),none);
   assert.equal((await give('clo'+row.style)).ok,false);
 }
 await check('',desired(last),none);
 assert.equal((await call(player,'/save/migrate',{sid:init.sid,t:1,full:full(last)})).ok,true);
 const raw=db.get('F:'+player).full;
 assert.equal(raw.me.look[3],3);assert.equal(raw.bag.acc.head,0);assert.equal(raw.bag.acc.back,0);
 assert.deepEqual(raw.bag.items,{fu:9});assert.deepEqual(raw.bag.acc.owned,{oldhat:1});
 assert(!('couture' in raw));assert(!('couture' in raw.bag));
 for(const row of items){
   assert.equal((await call(player,'/save',{sid:init.sid,silkBuy:row.style,expected:360000})).ok,false);
 }
 assert.deepEqual((await call(player,'/gifts')).gifts,[]);
 for(const id of [player,other])assert.deepEqual((await get(id)).couture,[]);
 assert.deepEqual((await get(chair)).couture,all);
 assert.equal((await call(other,'/gift',{to:pid,n:1,kind:'x',k:last.h},key)).ok,false);
 assert.deepEqual((await get(player)).couture,[]);
 delete env.COUTURE_CHAIR_UID;
 assert.equal((await give(first.c)).ok,false);
 assert.deepEqual((await get(chair)).couture,[]);
 env.COUTURE_CHAIR_UID=chair;
 await check(chair,desired(last),desired(last));
 // Exercise the highest bits first, before any other grant.
 const ordered=[last,...items.slice(0,-1)],owned=[];
 for(const row of ordered){
   const {h,c,b,style}=row;
   for(const id of [b,c,h]){
     assert.equal((await give(id)).duplicate,false);
     assert.equal((await give(id)).duplicate,true);
     owned.push(id);
     const gifts=await call(player,'/gifts');
     assert.deepEqual(gifts.couture,owned);
     assert.deepEqual(gifts.gifts.map(g=>[g.k,g.n,g.kind]),[[id,1,'x']]);
     assert.deepEqual((await call(player,'/gifts')).gifts,[]);
     const allowed={style:owned.includes(c)?style:3,h:owned.includes(h)?h:0,b};
     await check(player,desired(row),desired(allowed));
     await check(other,desired(row),none);
     const snap=await get();
     assert.deepEqual(snap.couture,owned);
     assert((await call(player,'/save',{sid:snap.sid,full:full(row)})).ok);
     const saved=(await get()).full;
     assert.equal(saved.me.look[3],allowed.style);
     assert.equal(saved.bag.acc.head,allowed.h);assert.equal(saved.bag.acc.back,b);
     assert.equal(saved.bag.acc.owned[c],undefined);
     assert.equal(saved.bag.acc.owned.oldhat,1);
     assert.deepEqual(saved.bag.items,{fu:9});
   }
 }
 const allGranted=await get();
 assert.equal(allGranted.couture.length,36);
 assert.equal(Object.keys(allGranted.full.bag.acc.owned).length,25);
 assert.deepEqual((await call(player,'/me')).couture,owned);
 assert.deepEqual((await call(other,'/me')).couture,[]);
 const claim=await call(other,'/me/claim',{code:'DEMO123'});
 assert.equal(claim.u,player);assert.deepEqual(claim.couture,owned);
 // A rebound socket must verify rights again. A live socket reuses a compact
 // grant snapshot across outfit changes. A failed fetch can never grant.
 const previous=probes,client=connection(player);
 for(const row of items)assert.deepEqual(await client(desired(row)),desired(row));
 assert.equal(probes,previous+1);
 unavailable=true;await check(player,desired(last),none);unavailable=false;
 const mixed=desired({style:items[3].style,h:last.h,b:first.b});
 await check(player,mixed,mixed);
 await check(player,desired({h:last.b,b:last.c,style:9999}),none);
 await check(player,desired({h:last.c,b:first.h,style:'77'}),none);
 const invalid=full(first);invalid.bag.acc.head=first.b;invalid.bag.acc.back=first.h;
 invalid.bag.acc.hand=first.c;
 const current=await get();
 assert((await call(player,'/save',{sid:current.sid,full:invalid})).ok);
 const clean=(await get()).full.bag.acc;
 assert.equal(clean.head,0);assert.equal(clean.back,0);assert.equal(clean.hand,0);
 // Generic inventory, Silk, Cozy and Prism retain independent authority.
 for(const k of ['silk1','cozya2','prismhat','prismgown','prismpibo','clo0','furn88'])assert((await give(k)).ok);
 const old=await call(player,'/gifts');
 assert.equal(old.prism,7);assert.equal(old.silk,2);assert.equal(old.cozy.cozya2,1);
 assert.deepEqual(old.couture,owned);
 const legacy=desired({style:76,h:'prismhat',b:'prismpibo'});
 await check(player,legacy,legacy);
 const mixed2=desired({style:last.style,h:'prismhat',b:first.b});
 await check(player,mixed2,mixed2);
 assert.equal((await give(first.b,{to:'me'},'')).ok,false);
 assert.equal((await give(first.b,{to:'me'})).ok,true);
 assert.deepEqual((await call(chair,'/gifts')).couture,all);
 assert.deepEqual((await call(other,'/gifts')).couture,[]);
 console.log('OK: 36 independent chair grants, duplicates, transfer rejection, saves, claims, Hall, races, mixed slots, legacy gifts.');
})().catch(err=>{console.error(err);process.exitCode=1});
