'use strict'
// Small independent check with a synthetic Prism source. Run the repository's
// test-worker.cjs and test-client.cjs separately against the full game build.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const patch=require('./worker.cjs'),items=require('./items.json')
const ids=items.flatMap(({h,c,b})=>[h,c,b])
const fixture=`
const PRISM_GIFTS = Object.freeze([]);
const prismStyle = l => Array.isArray(l) && (l[3]|0)>=76;
async function prismPresence(hall,a,p) {}
const json=j=>j;
class Lobby {
  async handle(req,url,uid) {
    if(url.pathname==="/prism-check"){return null;}
    if (url.pathname === "/gift" && req.method === "POST") {
        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);
        const b=req.payload,{to,k,kind}=b;
        if (prismId(k)||prismId(b.k))return prismGive(this,uid,b,k,to);
    }
    if(url.pathname==="/pgift"){
      const b=req.payload;
      if(prismId(b.k)||prismInPacket(b.it))return json({ok:false});
    }
    throw Error("Unknown route");
  }
  async login(uid){return json({prism:await prismMask(this.ctx.storage,uid)});}
  async gifts(uid){return json({prism:await prismMask(this.ctx.storage,uid)});}
  async claim(owner){return json({prism:await prismMask(this.ctx.storage,owner),});}
  async read(uid,F){const prism=await prismMask(this.ctx.storage,uid);prismSave(F?.full,prism);return {at: F ? F.at : 0, prism,};}
  async write(uid,F,full){const prism=await prismMask(this.ctx.storage,uid);prismSave(F?.full,prism);prismSave(full,prism);}
}
`
const source=patch(fixture)
assert.equal(patch(source),source)
const Lobby=new Function('prismMask','prismSave',source+'\nreturn Lobby')(async()=>0,()=>{})
const client=new Function(fs.readFileSync(path.join(__dirname,'grants.js'),'utf8')
    .replace('/* COUTURE_ITEMS */[]',()=>JSON.stringify(items))+'\nreturn CoutureGift')()
const admin='a'.repeat(32),user='b'.repeat(32),other='c'.repeat(32)
const db=new Map(),storage={get:async k=>structuredClone(db.get(k)),put:async(k,v)=>db.set(k,structuredClone(v)),transaction:fn=>fn(storage)}
const lobby=new Lobby()
lobby.ctx={storage}
lobby.env={}
lobby.checkKey=async req=>({ok:req.auth===true})
lobby.ownerOfPid=async pid=>pid==='friend1'?user:pid==='friend2'?other:null
lobby.hallsAll=async()=>{}
const req=(uid,path,payload,auth=true)=>lobby.handle({method:'POST',auth,payload,headers:{get:n=>n==='x-uid'?uid:null}},{pathname:path},uid)
const send=(uid,override={},auth=true)=>req(uid,'/gift',{to:'friend1',kind:'x',n:1,k:'coutureb11',...override},auth)
const list=async uid=>(await lobby.login(uid)).couture
;(async()=>{
 assert.equal(new Set(ids).size,36)
 for(const id of [undefined,null,'','ADMIN','a'.repeat(23),'a'.repeat(41),'invalid']){
  lobby.env.COUTURE_CHAIR_UID=id
  assert.deepEqual(await list(admin),[])
  assert.equal((await send(admin)).ok,false)
 }
 lobby.env.COUTURE_CHAIR_UID=admin
 assert.deepEqual(await list(admin),ids)
 assert.deepEqual((await lobby.read(admin,null)).couture,ids)
 assert.deepEqual((await req(admin,'/couture-check')).couture,ids)
 assert.deepEqual((await lobby.gifts(admin)).couture,ids)
 assert.deepEqual((await lobby.claim(admin)).couture,ids)
 assert.deepEqual(await list(user),[])
 assert.equal((await send(admin,{},false)).ok,false)
 assert.equal((await send(other,{uid:admin,sp:1,auth:{ok:true}})).ok,false)
 for(const bad of [{k:'clo88'},{k:'clo088'},{kind:'acc'},{kind:'pk'},{n:2},{to:'all'},{to:'online'},{online:true},{to:'unknown'}])
   assert.equal((await send(admin,bad)).ok,false)
 assert.equal((await send(admin,{to:'me'})).duplicate,true)
 assert.equal(db.size,0)
 const spoof={couture:ids,bag:{acc:{head:'coutureh11',back:'coutureb11',owned:{coutureh11:1}}},me:{look:[0,0,0,88]}}
 await lobby.write(user,null,spoof)
 assert.equal(spoof.me.look[3],3)
 assert.equal(spoof.bag.acc.back,0)
 assert.deepEqual(spoof.bag.acc.owned,{})
 for(const k of ids){
   assert.equal((await req(user,'/pgift',{k})).ok,false)
   assert.equal((await req(user,'/pgift',{it:[['b',k,1]]})).ok,false)
   assert.equal((await req(admin,'/gift',{kind:'pk',it:[['d',k,1]]})).ok,false)
 }
 db.set('couture:'+user,['coutureh00'])
 assert.deepEqual(await list(user),['coutureh00'])
 assert.equal((await send(admin)).duplicate,false)
 assert.equal((await send(admin)).duplicate,true)
 assert.deepEqual(await list(user),['coutureh00','coutureb11'])
 assert.equal(db.get('G:'+user).length,1)
 assert.equal((await send(user,{to:'friend2'})).ok,false)
 assert.deepEqual(await list(other),[])
 client.receive(await list(admin),true)
 assert(ids.every(client.has));assert(client.ownsStyle(88))
 client.receive(await list(user),true)
 assert(client.has('coutureb11')&&!client.has('coutureh11')&&!client.ownsStyle(88))
 client.receive([],true)
 assert(!ids.some(client.has))
 delete lobby.env.COUTURE_CHAIR_UID
 assert.deepEqual(await list(admin),[])
 assert.deepEqual(await list(user),['coutureh00','coutureb11'])
 console.log('PASS 36 slots, default denied, chair binding + auth, scoped single grants, saves, switches, duplicate & transfer rejection')
})().catch(e=>{console.error(e);process.exitCode=1})
