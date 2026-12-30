// node tools/test/unit/annie-hair.test.cjs
'use strict'
const fs=require('node:fs'), path=require('node:path'), os=require('node:os')
const {execFileSync}=require('node:child_process'), assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../../..'), T=require(path.join(root,'public/lib/three128a.js'))
const {client,worker,styles}=require(path.join(root,'hair-c6/annie.cjs'))
const retired=[49,56,86,87], ids=styles.map((s,i)=>s&&i+64).filter(Boolean)
const fit=[1.12,.017,-.031,.04,1.17,1.09,-.13,.11,-.21]
const eq=assert.deepEqual
function look(id,hd=1){return [2,id,9,3,5,2,0,62,2,65,1,1,1,2,16+0xab1234,72,20,40,hd]}
function full(c){return structuredClone({bag:c.bag,me:c.me})}
function assemble(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'annie-hair-')),env={...process.env}
  delete env.CF_WORKERS_BRANCH
  try{
    for(const item of ['atelier-v2','cozy','prism','couture','hair-c6','hearth','src','public/index.html','public/hair3-tianhou6.glb','public/v35/town/homes.js']){
      fs.cpSync(path.join(root,item),path.join(dir,item),{recursive:true})
    }
    // Capture the pre-Annie client by intercepting only the final build step.
    const mod=path.join(dir,'hair-c6/annie.cjs')
    fs.appendFileSync(mod,"\nmodule.exports.client=h=>{require('node:fs').writeFileSync('before.html',h);return client(h)}\n")
    for(const name of ['atelier-v2','cozy','prism','couture','hair-c6'])execFileSync(process.execPath,[name+'/build.cjs'],{cwd:dir,env})
    const read=f=>fs.readFileSync(path.join(dir,f),'utf8')
    return [read('before.html'),read('public/index.html'),read('src/worker.js')]
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
// Run code extracted from the real assembled client. Stub scenery, UI and
// unrelated data tables only. Both codecs, LIFE, GXL, fitting & presence are live.
function runtime(h){
  const all=h.split('\n')
  function line(s,n=1){
    const i=all.findIndex(x=>x.startsWith(s))
    if(i<0)throw Error('Missing '+s)
    return all.slice(i,i+n).join('\n')
  }
  function through(a,b){
    const i=h.indexOf(a),j=h.indexOf(b,i+a.length)
    if(i<0||j<i)throw Error(a+' .. '+b)
    return h.slice(i,h.indexOf('\n',j))
  }
  return `
const noop=()=>{}, save=noop, saveBag=noop,markDirty=noop, cleanName=x=>x, myLabel=noop, SP_NAME='x', SP_OLD='y', PrismGift={outfit:x=>x},
  me={name:'小盞',no:315,look:Array(19).fill(0)}, empty=()=>Array(12).fill(null),
  bag={coins:88123,items:{fu:2},poems:[12,30],snk:{drink:5},lf:{own:{},inv:[],fish:{},bait:Array(20).fill(0)},pfit:{r:{}}},
  L={},LIFE=L,LF=()=>bag.lf,GD2=()=>({seed:{},crop:{},beds:empty(),beds2:empty(),beds3:empty()}),
  SEEDS=[['p']],NPCS=[{id:'n'}], FISH=[{id:"fish",sz:[10,20]}],ACC_IDS=Array.from({length:79},(_,i)=>'a'+i),
  accState=()=>({owned:{a78:1}}),ROOMX=null,DQ={pack:()=>[[1,1]],unpack:get=>({ok:get(1)}),title:noop},TRICKS=[],Dye55={custom:n=>Number.isInteger(n)&&n>=16&&n<=16777231},
  SilkV2={shopStyle:()=>true,has:()=>false},EYE_DROP=()=>false,CoutureGift={fixed:()=>false},
  SKIN=Array(8),STYLES=Array(89),OUTFIT=Array(9),HATS=Array(20),EYES=Array(90),MOUTHS=Array(90),EXTRA=Array(8),GEAR=Array(8),NOSES=Array(12),
  sheetKind='',myEq=()=>[],HANDLERS={},kindOf=()=>'h',SLOT={h:[1,25]},priceOf=()=>10,OWN=()=>bag.lf.own,
  owned2=()=>false,fuWorn=noop,threadOn=noop,meAv={rotY:0,headGoal:0,setLook:noop,setName:noop,setAmulet:noop,setThread:noop},
  presenceGoal=()=>[0,0],MZ_VER=1,SPH=()=>false,customizing=false,chairHidden=false,ISL={on:false},umbMine=noop,
  myBow=0,myJiao=0,myBurn=0,myOffers=0,myWhip=0,myMsg=0,myChat=0,myPlant=0,myGF=0,myFx=0,myWish=0,mySj=0,mySparkler=0,
  myShow=0,myFwShow=0,myEmo=0,myAct=0,mySL=0,myMassSL=0,myFly=0,myCs=0,INN={},MO={},SIZE={},HAIR2_WAIT=new Set(),CUR_AV=null;
let draftLook=null,PV=null;
${through('const HAIRS=','const HAIR_PRESET_COLOR=')}
${line('const HEADS=')}
${line('const LOOK_RANGE=')}
${line('function sanitizeLook(')}
${line('const ownHas=(b,')}
${line('const ownKey=')}
${line('const OWN_N=')}
${through('L.pack=put=>','g[K]=o[K]')}
const GXL=[${line('  ["hst",')}];
${through('L.giftCats=','L.giftApply=')}
${through('const SNACK_KEYS=','return {look,coins:')}
${line('function applySnap(',3)}
${line('HANDLERS.lfBuy=')}
${h.includes('L.annieWear=')?line('L.annieWear='):''}
${line('function wearNow(')}
${line('function presencePayload(')}
${line('const PF_R=')}
${line('const PF2_R=')}
${line('function pfClean(')}
${line('function pf2Clean(')}
${line('function pfWorn(',4)}
${line('function pfHair(',2)}
${line('function pfSet(')}
${line('const PF_HAT_ROWS=')}
${line('const FIT2=')}
${line('const FIT2_KEYS=',3)}
${line('const hairDyed=')}
return {api:typeof AnnieHair==="object"?AnnieHair:null,me,bag,L,meAv,HAIRS,HAIR3_AVG,FIT2,lookCode,readCode,applySnap,sanitizeLook,canWearHairC,localHairC,premOwned,isHairCGift,
  hairWire:typeof hairWire==='function'?hairWire:l=>l,HAIR3_AT,
  HANDLERS,presencePayload,pfHair,myPf2,pfSet,pf2Clean,PF2_R,PF_HAIR_ROWS,dyeGain,dyeSteps,hairOwn}
`
}
const [before,modern,server]=assemble()
assert.equal(client(modern),modern)
assert.equal(worker(server),server)
const make=html=>new Function('window','T',runtime(html))({},T)
const x=make(modern), base=make(before), remote=make(modern)
eq(x.api.ids,ids)
assert.equal(ids.length,24)
assert.equal(x.HAIRS.length,90)
eq(x.HAIRS.slice(0,64),base.HAIRS.map((name,i)=>retired.includes(i)?null:name))
for(let k=3;k<=7;k++){
  const b=fs.readFileSync(path.join(root,'public/hair3-'+k+'.glb'))
  assert.equal(b.readUInt32LE(8),b.length)
  const d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  const nodes=d.nodes.map(n=>'h'+(46+k*6+Number(n.name.slice(1))))
  eq(nodes,ids.filter(id=>Math.floor((id-46)/6)===k).map(id=>'h'+id))
  for(const n of d.nodes){
    const p=d.meshes[n.mesh].primitives[0]
    assert(d.accessors[p.indices].count>300)
    for(const attr of ['COLOR_0','NORMAL'])assert.equal(d.accessors[p.attributes[attr]].count,d.accessors[p.attributes.POSITION].count)
  }
}
for(const id of [...retired,90,255,-1,77.5,'64',NaN]){
  assert(!x.FIT2['hr'+id]||id==='64')
  assert(!x.api.grant(id)&&!x.api.wear(id))
  assert(!x.canWearHairC(id))
  assert.equal(x.sanitizeLook(look(id))[1],1)
}
for(const id of [...retired,...ids]){
  assert(!x.L.giftName('hst'+(id-25)))
  assert(!x.L.giftApply('hst'+(id-25),1))
  x.HANDLERS.lfBuy('1:'+id)
}
assert.equal(x.bag.coins,88123);eq(x.bag.lf.own,{})
for(let i=25;i<64;i++)if(!retired.includes(i)){
  assert(x.L.giftApply('hst'+(i-25),1))
  assert(x.premOwned(1,i))
}
for(const id of ids){
  assert(!x.api.wear(id))
  assert(!x.canWearHairC(id))
  assert(x.api.grant(id))
  assert(!x.api.grant(id))
  assert(x.api.owned(id)&&x.canWearHairC(id)&&x.premOwned(1,id))
  x.me.look=look(1)
  assert(x.api.wear(id))
  eq(x.me.look,look(id))
  assert(x.FIT2['hr'+id])
  for(const c of [x.dyeGain(look(id)),x.dyeGain([0,id,1])])if(c)assert([c.r,c.g,c.b].every(Number.isFinite))
}
base.bag.lf.own=structuredClone(x.bag.lf.own)
const spare=make(modern)
for(let id=0;id<90;id++)for(const hd of [0,1])for(const dye of [0,1])for(const eyes of [0,1])for(const custom of [0,1]){
  const l=look(id,hd)
  if(!dye)l[15]=l[16]=l[17]=0
  if(!custom)l[14]=5
  x.me.look=l
  x.bag.lf.own.e1=base.bag.lf.own.e1=eyes?3<<28:0
  x.bag.lf.own.e2=base.bag.lf.own.e2=eyes?32767:0
  const code=x.lookCode(),d=x.readCode(code)
  assert(d,'read '+[id,hd,dye,eyes,custom])
  const restored=l.slice()
  if(retired.includes(id))restored[1]=1
  eq(x.sanitizeLook(d.look),restored)
  assert.equal(d.coins,x.bag.coins)
  assert.equal(d.life.v,9)
  const old=base.readCode(code), legacy=restored.slice()
  if(id>=64)legacy[1]=1
  eq(base.sanitizeLook(old.look),legacy)
  eq({...d,look:null},{...old,look:null})
  if(id<64){
    base.me.look=l
    if(!retired.includes(id))assert.equal(code,base.lookCode())
    eq(x.sanitizeLook(x.readCode(base.lookCode()).look),restored)
  }
  if(ids.includes(id)){
    assert(spare.applySnap(d));assert.equal(spare.me.look[1],1)
    assert(!spare.api.owned(id))
    assert(x.applySnap(d));eq(x.me.look,restored)
  }
  const packet=x.presencePayload()
  eq(remote.sanitizeLook(packet.l),restored)
  eq(base.sanitizeLook(packet.l),legacy)
}
console.log('PASS 24 models, own/wear/retired/gift guards, 1,440 avatar, dye, head, LIFE, MZ and presence combinations')
async function integration(){
  class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}
  const body=server.replace(/^import .*$/gm,'').replace('export default {','const apiEntry={').replaceAll('export class ','class ')
  const {Hall,Lobby,apiEntry}=new Function('DurableObject','NPCN','buildPaper',body+'\nreturn {Hall,Lobby,apiEntry}')(DurableObject,{},()=>{})
  const map=new Map(),storage={get:async k=>structuredClone(map.get(k)),put:async(k,v)=>map.set(k,structuredClone(v)),delete:async k=>map.delete(k),transaction:fn=>fn(storage)}
  const uid='1'.repeat(32),mate='2'.repeat(32)
  const env={HALL:{get:()=>({fetch:async()=>new Response('[]')}),idFromName:t=>t}}
  const lobby=new Lobby({storage},env);lobby.schedSeed=async()=>{}
  env.LOBBY={get:()=>({fetch:(url,init)=>lobby.fetch(new Request(url,init))}),idFromName:t=>t}
  async function request(uri,data,who=uid){
    const headers={'x-mzu':who,'content-type':'application/json'}
    const res=await apiEntry.fetch(new Request('https://offline.invalid'+uri,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined}),env)
    const v=await res.json();assert.equal(res.status,200,JSON.stringify(v));return v
  }
  x.me.look=look(89);x.bag.pfit.r[89]=fit
  const profile=await request('/me',{snap:x.lookCode(),id:'testplayer'})
  assert(profile.ok&&profile.code.length===7)
  const get=()=>request('/save?s=1&hair=256')
  let {sid}=await get()
  const put=(f,modern=true)=>request('/save',{sid,v:2,full:f,...modern?{hair256:1}:{}})
  const fake=full(x);fake.bag.lf.own={}
  assert((await put(fake)).ok)
  let j=await get();sid=j.sid
  assert.equal(j.full.me.look[1],1)
  assert((await put(full(x))).ok)
  const claimed=await request('/me/claim',{code:profile.code},mate)
  assert(claimed.ok&&claimed.u===uid&&claimed.p.pid===profile.pid)
  assert.equal(x.readCode(claimed.p.snap).look[1],89)
  j=await get()
  eq(j.full.me.look,x.me.look)
  eq(j.full.bag.pfit.r[89],fit)
  eq(j.full.bag.lf.own,x.bag.lf.own)
  assert((await put(full(x))).other)
  j=await request('/save?s=1');sid=j.sid
  assert.equal(j.full.me.look[1],1)
  delete j.full.bag.pfit.r[89];delete j.full.bag.lf.own.h2
  j.full.bag.coins++
  assert((await put(j.full,false)).ok)
  j=await get();sid=j.sid
  eq(j.full.me.look,x.me.look);eq(j.full.bag.pfit.r[89],fit)
  eq(j.full.bag.lf.own,x.bag.lf.own);assert.equal(j.full.bag.coins,88124)
  let delivered,attachment={u:1,id:'one',silkUid:uid}
  const sender={deserializeAttachment:()=>attachment,serializeAttachment:a=>attachment=a}
  const receiver={send:s=>{delivered=JSON.parse(s).p}}
  const hall=new Hall({storage,getWebSockets:()=>[sender,receiver]},env);hall.report=()=>{}
  for(const id of [58,63,...ids])for(const hd of [0,1]){
    x.me.look=look(id,hd);x.bag.pfit.r[id]=fit
    x.meAv.pf2=x.myPf2(null,id)
    await hall.webSocketMessage(sender,JSON.stringify({t:'st',p:x.presencePayload()}))
    eq(attachment.p,delivered)
    const peer={look:remote.sanitizeLook(delivered.l),setLook(){}}
    eq(peer.look,x.me.look)
    remote.pfSet(peer,delivered.pf,delivered.p2)
    eq(peer.pf2.slice(5),fit)
    eq(base.sanitizeLook(delivered.l),look(id>=64?1:id,hd))
  }
  console.log('PASS /me/claim, /save, legacy session, 52 real Hall packets with nine per-cut fit values')
}
integration().catch(e=>{console.error(e);process.exitCode=1})
