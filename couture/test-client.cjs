'use strict'
// node couture/test-client.cjs public/index.html
// Exercise the built UI and its actual owner checks. No account or live requests.
const fs=require('node:fs'),assert=require('node:assert/strict'),patch=require('./client.cjs')
const rows=require('./items.json'),ids=rows.flatMap(x=>[x.h,x.c,x.b])
const h=patch(fs.readFileSync(process.argv[2]||'public/index.html','utf8'))
assert.equal(h,patch(h))
const range=(start,end)=>{
  const a=h.indexOf(start),b=h.indexOf(end,a+start.length)
  assert(a>=0&&b>a,start)
  return h.slice(a,b)
}
const line=start=>range(start,'\n')
const code=[
  'const STYLES=Array(76).fill("default");',
  range('/* couture:gift-client-v1 */','STYLES.push(...CoutureGift.names);')+'STYLES.push(...CoutureGift.names);',
  line('const ACC_IDS=Object.keys(ACC);'),line('PrismGift.register(ACC);'),
  ...['const listAcc61=','const capAllowed61=','function accState(){','function myEq(){',
      'function threadOn(){','function giveAcc(id){','HANDLERS.accWear=id=>','function styleOwned(v){',
      'function chipRow(label,idx,names){','const bic=(k,cls=','const BAG_CAT=e=>'].map(line),
  range('function giftXCats(){','const BGX='),
  range('function giftXName(k){','const GIFTQ='),
  range('async function giftGo(g){','/* ===== 🐈'),
  'return {PrismGift,CoutureGift,STYLES,ACC_IDS,giftGo,giftXCats,styleOwned,chipRow,listAcc61,myEq,giveAcc,giftXApply,giftXName,bic,BAG_CAT}'
].join('\n')
const sent=[]
const noop=()=>{}
const deps={
  me:{sp:0,look:[0,0,0,3]},draftLook:[0,0,0,3],customizing:false,meAv:{setAcc:noop,setLook:noop,setThread:noop},
  bag:{acc:{owned:{}}},ACC:{legacy:{name:'legacy',slot:'head'}},chairCaps61:[],capFree72:()=>false,
  SilkV2:{has:v=>v>=51&&v<76,owned:()=>false},isStyleX:()=>false,premOwned:()=>true,
  STYLEX:Array(33).fill({n:'legacy'}),HANDLERS:{},openBag:noop,saveBag:noop,toast:noop,markDirty:noop,GIFT_TO:['player123','Player'],
  NET_ME:()=>true,ck:()=> 'test',forgetKey:noop,save:noop,giftFetch:noop,window:{},
  fetch:async(url,opts)=>{sent.push([url,JSON.parse(opts.body)]);return {json:async()=>({ok:true})}}
}
const ui=new Function(...Object.keys(deps),code)(...Object.values(deps))
const {me,bag,GIFT_TO,HANDLERS}=deps
const {PrismGift:gr,CoutureGift:cg}=ui
const categories=()=>ui.giftXCats().filter(([key])=>key.startsWith('couture')).flatMap(q=>q[2]())
const visible=()=>ui.chipRow('款式',3,ui.STYLES)
const equip=(...pieces)=>pieces.forEach(k=>HANDLERS.accWear(k))
const send=(k,kind='x')=>ui.giftGo({kind,k,n:5})
async function main(){
  assert.equal(new Set(ids).size,36)
  assert.equal(ui.STYLES.length,89)
  assert.deepEqual(Object.keys(deps.ACC),['legacy'])
  assert.deepEqual(ui.ACC_IDS,['legacy'])
  assert.equal(categories().length,0)
  for(const k of ids){
    assert.equal(ui.giveAcc(k),false)
    assert(!ui.listAcc61().includes(k))
    assert.equal(ui.giftXApply(k,1),false)
    await send(k)
  }
  assert.equal(sent.length,0)
  // A forged mirror, character code or chair flag alone confers no ownership.
  me.sp=1
  for(const k of ids)bag.acc.owned[k]=1
  const first=rows[0],last=rows.at(-1)
  Object.assign(bag.acc,{head:first.h,back:first.b,hand:first.c})
  me.look[3]=first.style
  gr.start()
  assert.deepEqual(ui.myEq(),[0,0,0,0,0])
  assert.equal(me.look[3],3)
  bag.acc.head=[first.h]
  assert.equal(ui.myEq()[0],0)
  for(const r of rows){
    assert(!visible().includes('data-v="3:'+r.style+'"'))
    assert.equal(gr.outfit([0,0,0,r.style])[3],3)
  }
  // The real gift search and picker both use this list.
  const list=categories()
  assert.equal(list.length,36)
  for(const row of rows)for(const k of [row.h,row.b,row.c]){
    assert(list.some(([id,name])=>id===k&&name.includes(row.name)&&name.includes(ui.giftXName(k))))
    assert(ui.bic(k).includes('/couture-v1/icons/'+k+'.webp'))
  }
  for(const target of ['all','online']){
    GIFT_TO[0]=target
    assert.equal(categories().length,0)
    await send(first.h)
  }
  assert.equal(sent.length,0)
  GIFT_TO[0]='me'
  await send(first.h,'acc')
  assert.equal(sent.length,0)
  await send(first.h)
  assert.deepEqual(sent[0],['/gift',{to:'me',kind:'x',k:first.h,n:1,online:false}])
  GIFT_TO[0]='player123'
  for(const k of ids)await send(k)
  assert.equal(sent.length,37)
  assert(sent.slice(1).every(([url,g])=>url==='/gift'&&g.to==='player123'&&g.n===1&&g.kind==='x'))
  assert(!cg.has(first.h))
  gr.sync(0,false,[first.h,first.c])
  assert.equal(ui.myEq()[0],first.h)
  assert.equal(ui.myEq()[4],0)
  assert.equal(me.look[3],first.style)
  assert(visible().includes('data-v="3:77"'))
  assert(!visible().includes('data-v="3:88"'))
  equip(first.b)
  assert.equal(ui.myEq()[4],0)
  me.sp=0
  gr.sync(7,true,ids)
  assert(gr.has('prismhat')&&gr.has('prismgown')&&gr.has('prismpibo'))
  assert.deepEqual(ui.myEq(),[0,0,0,0,0])
  for(const r of rows){
    assert.deepEqual(ids.filter(k=>bag.acc.owned[k]&&k.includes('couturec')),[])
    assert(ui.styleOwned(r.style))
    assert.equal(ui.STYLES[r.style],r.name)
    assert.equal(ui.BAG_CAT({id:'a:'+r.h}),'hat')
    assert.equal(ui.BAG_CAT({id:'a:'+r.b}),'back')
    assert(visible().includes('data-v="3:'+r.style+'"'))
    equip(r.h,r.b)
    assert.deepEqual(ui.myEq(),[r.h,0,0,0,r.b])
    equip(r.h)
    assert.deepEqual(ui.myEq(),[0,0,0,0,r.b])
    equip(r.b)
  }
  equip(first.h,last.b)
  assert.deepEqual(ui.myEq(),[first.h,0,0,0,last.b])
  gr.sync(0,true,[])
  assert.deepEqual(ui.myEq(),[0,0,0,0,0])
  assert.equal(ui.listAcc61().some(cg.known),false)
  assert(!ui.styleOwned(last.style)&&!ui.styleOwned(76))
  assert.equal(ui.giftXApply('clo77',1),false)
  await door()
  console.log('Couture client ok. 36 independent grants, accessories, styles, gift requests, account change, prior Prism rights, and the chair is never left without the newest set.')
}
// Live, 12/26 20:18: the request at the door shared a ten second limit with the password check, was
// dropped while the page was still downloading, and the chair was left without the newest set.
async function door(){
  const own=range('async function coutureOwn(key){','async function verifyChair(){')
  assert(!/signal|abort/i.test(own),'no time limit on the request')
  assert(h.includes('if(passed)coutureOwn(key);return passed;'),'the door does not wait for it')
  assert(h.includes('addEventListener("mz-couture",()=>giftFetch());'))
  const run=async answers=>{
    const calls=[],waits=[],events=[]
    await new Function('fetch','localStorage','window','Event','setTimeout',own+';return coutureOwn')(
      async(url,o)=>{calls.push([url,o]);const a=answers[Math.min(calls.length,answers.length)-1];if(a instanceof Error)throw a;return {ok:a.status<400,json:async()=>a.body}},
      {getItem:()=>'f'.repeat(32)},{dispatchEvent:e=>events.push(e.type)},class{constructor(t){this.type=t}},(fn,ms)=>{waits.push(ms);fn()})('the key')
    return {calls,waits,events}
  }
  const yes={status:200,body:{ok:true}}
  let r=await run([yes]);assert.equal(r.calls.length,1);assert.deepEqual(r.events,['mz-couture'])
  const [url,o]=r.calls[0];assert.equal(url,'/gift');assert.equal(o.headers['x-key'],'the key');assert.deepEqual(JSON.parse(o.body),{to:'me',kind:'x',k:'couture',n:1,own:1});assert(!o.signal)
  r=await run([Error('offline'),{status:503,body:{}},{status:200,body:{ok:false,unset:true}},yes]);assert.equal(r.calls.length,4);assert.deepEqual(r.events,['mz-couture']);assert(r.waits.every(ms=>ms>=3000))
  r=await run([{status:200,body:{ok:false}}]);assert.equal(r.calls.length,1,'a refusal is final');assert.deepEqual(r.events,[])
  r=await run([Error('offline')]);assert.equal(r.calls.length,12);assert.deepEqual(r.events,[])
}
main().catch(e=>{console.error(e);process.exitCode=1})
