// node tools/test/unit/annie-hair.test.cjs
// 照正式站的順序組裝一次，再檢查主委送的髮型、Annie 剪的髮型、存檔、取回碼和其他玩家看到的樣子。
'use strict'
const fs=require('node:fs'), path=require('node:path'), os=require('node:os')
const {execFileSync}=require('node:child_process'), assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../../..'), T=require(path.join(root,'public/lib/three128a.js'))
const eq=assert.deepEqual, names=require(path.join(root,'hair-extra/names.json'))
const retired=[49,56,...names.map((n,i)=>n?0:64+i).filter(Boolean)], chairOnly=Array.from({length:12},(_,i)=>88+i)
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'annie-hair-')), env={...process.env}
delete env.CF_WORKERS_BRANCH
let old, modern, server
try{
  for(const f of fs.readdirSync(root))if(f!=='.git')fs.cpSync(path.join(root,f),path.join(dir,f),{recursive:true,filter:p=>!/\.(mp3|mp4|ktx2|m4a)$/.test(p)})
  const cmd=fs.readFileSync(path.join(root,'wrangler.jsonc'),'utf8').match(/"command": "([^"]+)"/)[1].split(' && ')
  assert.equal(cmd.at(-1),'node hair-annie/build.cjs');assert.equal(cmd.at(-2),'node hair-extra/build.cjs')
  for(const c of cmd){
    if(c.includes('hair-extra'))old=fs.readFileSync(path.join(dir,'public/index.html'),'utf8')
    execFileSync(process.execPath,[c.replace('node ','')],{cwd:dir,env})
  }
  const files=['old.html','new.html','new.js'].map(f=>path.join(dir,f))
  modern=fs.readFileSync(path.join(dir,'public/index.html'),'utf8');server=fs.readFileSync(path.join(dir,'src/worker.js'),'utf8')
  ;[old,modern,server].forEach((s,i)=>fs.writeFileSync(files[i],s))
  process.stdout.write(execFileSync(process.execPath,[path.join(root,'hair-extra/check.cjs'),...files],{env}))
}finally{fs.rmSync(dir,{recursive:true,force:true})}

const {client,worker,ids}=require(path.join(root,'hair-annie/build.cjs'))
assert.equal(client(modern),modern);assert.equal(worker(server),server);assert.equal(ids.length,24)
const base=require(path.join(root,'hair-extra/runtime.cjs'))
const line=s=>modern.split('\n').find(x=>x.startsWith(s))
const wear=modern.slice(modern.indexOf('L.annieWear=id=>{'),modern.indexOf('\n',modern.indexOf('function wearNow(')))
const code=base(modern).replace('return {hairReceive:','let PV=null;const document={getElementById:()=>null},localStorage={setItem(){}},profSave=noop,tone=noop;\n'+wear+'\nreturn {api:AnnieHair,wearNow,hairAnnieTone,dyePaint,hairReceive:')
const make=()=>new Function('window','T','loadRaw0',code)({},T,()=>{})
const x=make(), other=make()
// 空號不能用，24 款各有自己的號碼和模型。編號記在玩家存檔，發出去就不能改
eq(ids,[...Array.from({length:22},(_,i)=>64+i),112,113]);assert.equal(x.HAIRS[112],'山茶雙髻');assert.equal(x.HAIRS[113],'晴子的小髮捲')
assert.equal(x.HAIRS[88],'M25 元氣少年碎髮');assert.equal(x.HAIRS[89],'M26 清冷劍客狼尾')
for(const s of ['[76,77,78,79,80,81,82,83,84,85,112,113]','a.comb=1;anGrant(113)',"'anStyle','試試女款',113",'anOwned(113)?anStyling(1,113)'])assert(modern.includes(s),s)
eq(x.HAIRS.map((n,i)=>n==null?i:-1).filter(i=>i>=0),retired);eq(x.api.ids,ids);assert.equal(x.HAIRS[65],'M02 焰尖飛機頭')
for(const k of [3,4,5,6,11]){
  const b=fs.readFileSync(path.join(root,'public/hair3-'+k+'.glb')),d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  eq(d.nodes.map(n=>46+k*6+Number(n.name.slice(1))),ids.filter(id=>Math.floor((id-46)/6)===k))
}
for(const id of ids){
  x.hairReceive([]);x.bag.lf.own={};x.bag.lf.anDye='';x.me.look=Array(19).fill(0);x.me.look[1]=5
  assert(!x.canWearHairC(id)&&!x.api.wear(id))
  assert(x.api.grant(id)&&!x.api.grant(id)&&x.canWearHairC(id)&&x.premOwned(1,id))
  eq(ids.filter(x.canWearHairC),[id])
  // 沒染過的人剪完是自然髮色，換回平常的髮型就恢復
  assert(x.api.wear(id));const l=x.me.look.slice()
  if(id<86){const c=x.dyePaint(l[15]-1,l[16],l[17]),t=new T.Color(require(path.join(root,'hair-annie/build.cjs')).natural[id-64]);for(const k of ['r','g','b'])assert(Math.abs(c[k]-t[k])<.045,id+' '+k+' '+c[k]+' '+t[k])}
  else assert.equal(l[15],0)
  x.wearNow(1,3);eq(x.me.look.slice(15,18),[0,0,0])
  // 自己染的顏色不會被動到
  x.me.look[15]=40;x.me.look[16]=18;x.me.look[17]=22;assert(x.api.wear(id));eq(x.me.look.slice(15,18),[40,18,22]);x.wearNow(1,3);eq(x.me.look.slice(15,18),[40,18,22])
  // 取回碼帶造型，不帶擁有權；這支手機原本有的不會不見
  x.api.wear(id);const d=x.readCode(x.lookCode());assert.equal(d.look[1],id);assert(x.applySnap(d));assert.equal(x.me.look[1],id);assert(x.api.owned(id))
  other.hairReceive([]);other.bag.lf.own={};other.applySnap(d);assert.equal(other.me.look[1],1)
  eq(other.sanitizeLook(x.presencePayload().l),x.me.look)
  // 主委送過的，Annie 那邊算已擁有，不用再買
  other.hairReceive(['hst'+(id-25)]);assert(other.api.owned(id)&&!other.api.grant(id))
}
x.hairReceive([]);x.bag.lf.own={an:-1} // 就算每一格都打開，也不會多出主委送的那 12 款
for(const id of chairOnly)assert(!x.api.owned(id)&&!x.canWearHairC(id))
x.bag.lf.own={};for(const id of chairOnly){x.hairReceive(['hst'+(id-25)]);assert(x.api.owned(id)&&x.canWearHairC(id))}
x.hairReceive([])
for(const id of [...retired,...chairOnly,114,63,-1,64.5,NaN])assert(!x.api.grant(id)&&!x.api.owned(id))
console.log('PASS Annie 24 款：購買、自然髮色、取回碼、主委贈送互通')
;(async()=>{
  class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}
  const body=server.replace(/^import .*$/gm,'').replace('export default {','const apiEntry={').replaceAll('export class ','class ')
  const {Hall,Lobby,apiEntry}=new Function('DurableObject','NPCN','buildPaper',body+'\nreturn {Hall,Lobby,apiEntry}')(DurableObject,{},()=>{})
  const map=new Map(),storage={get:async k=>structuredClone(map.get(k)),put:async(k,v)=>map.set(k,structuredClone(v)),delete:async k=>map.delete(k),transaction:fn=>fn(storage)}
  const env={HALL:{get:()=>({fetch:async()=>new Response('[]')}),idFromName:t=>t}},lobby=new Lobby({storage,waitUntil(p){Promise.resolve(p).catch(()=>{})}},env);lobby.schedSeed=async()=>{}
  env.LOBBY={get:()=>({fetch:(u,i)=>lobby.fetch(new Request(u,i))}),idFromName:t=>t}
  const uid='1'.repeat(32)
  const req=async(uri,data)=>(await apiEntry.fetch(new Request('https://offline.invalid'+uri,{method:data?'POST':'GET',headers:{'x-mzu':uid,'content-type':'application/json'},body:data?JSON.stringify(data):undefined}),env)).json()
  x.bag.lf.own={};x.me.look[1]=3;assert((await req('/me',{snap:x.lookCode(),id:'testplayer'})).ok)
  let {sid}=await req('/save?s=1&hair=256')
  const put=()=>req('/save',{sid,v:2,hair256:1,full:structuredClone({bag:x.bag,me:x.me})})
  const sender={a:{u:1,id:'one',silkUid:uid},deserializeAttachment(){return this.a},serializeAttachment(a){this.a=a}};let seen
  const hall=new Hall({storage,getWebSockets:()=>[sender,{send:s=>{seen=JSON.parse(s).p}}]},env);hall.report=()=>{}
  const show=async id=>{sender.a.coutureAt=0;const p=x.presencePayload();p.l=x.hairWire(Object.assign(x.me.look.slice(),{1:id}));await hall.webSocketMessage(sender,JSON.stringify({t:'st',p}));return other.sanitizeLook(seen.l)[1]}
  for(const id of ids){
    x.bag.lf.own={};x.me.look[1]=id;assert((await put()).ok)
    let j=await req('/save?s=1&hair=256');sid=j.sid;assert.equal(j.full.me.look[1],1)
    assert.equal(await show(id),1)
    x.api.grant(id);assert((await put()).ok)
    j=await req('/save?s=1&hair=256');sid=j.sid;assert.equal(j.full.me.look[1],id);eq(j.full.bag.lf.own.an,x.bag.lf.own.an)
    assert.equal(await show(id),id)
  }
  x.bag.lf.own={an:-1}
  for(const id of chairOnly){x.me.look[1]=id;assert((await put()).ok);const j=await req('/save?s=1&hair=256');sid=j.sid;assert.equal(j.full.me.look[1],1);assert.equal(await show(id),1)}
  console.log('PASS 伺服器：沒買過的會被擋下，買過的存檔和其他玩家畫面都正確')
})().catch(e=>{console.error(e);process.exitCode=1})
