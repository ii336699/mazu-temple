const fs=require('node:fs'),assert=require('node:assert/strict');
const h=fs.readFileSync('public/index.html','utf8');
const block=(a,b)=>{let start=h.indexOf(a),end=h.indexOf(b,start+1);assert(start>0&&end>start,a);return h.slice(start,end)}
const catalog=block('const CoutureGift=(()=>{','STYLES.push("霜蝶流霞");')
const fns=block('function giftXCats(){','const BGX=')
const index=block('function giftIndex(){','HANDLERS.giftHunt=')
const flow=block('let ny27Sending=false;', '/* ===== 🐈 送貓')
const batch=block('/* ny27:multi-v1 */', 'HANDLERS.giftList=()=>{')
const search=block('function giftSearch()', 'HANDLERS.giftSPick=')
const requests=[], scheduled=[], confirms=[], state={ok:true,sp:true,online:false}, ids=['hb_ny27','ny27noir','ny27red','ny27lamp'];
const elt=dataset=>({dataset,value:'',textContent:'',style:{},setAttribute(k,v){this[k]=v}})
let opt={},groups={},selector
const openSheet=(id,title,s)=>{
 assert(!s.includes('每人一份')&&!s.includes('共四件'))
 for(const [match,tag] of s.matchAll(/id="([^"]+)"/g))opt['#'+tag]=elt({})
 for(const a of ['piece','audience','pid'])groups['[data-'+a+']']=[...s.matchAll(new RegExp('data-'+a+'="([^"]+)"','g'))].map(x=>elt({[a]:x[1]}))
 assert.deepEqual(groups['[data-piece]'].map(o=>o.dataset.piece).sort(),[...ids].sort())
 assert(s.includes('火樹銀花煙火燈')&&s.includes('lamp.webp'))
 selector=Object.assign(opt['#ny27batch'],{querySelector:k=>opt[k],querySelectorAll:k=>groups[k]||[]})
}
const $=id=>opt[id]
const ui=new Function('me','GIFT_TO','GIFT_ONLINE','GSC','$','openSheet','fetch','confirm','gscAdd',`
 const GIFT_ITEMS=[],ACC_IDS=[],ROOMX={FURN:[{id:'ny27lamp',n:'火樹銀花煙火燈',c:'lamp'}],cozyCats:[],FCAT:[['lamp','燈具']]},MZ_DAN={list:[]},LIFE={RODS:[],BAITS:[],giftCats:()=>[],pkCats:()=>[]},SilkV2={names:[]},STYLEX=[],ACTS=[];
 const GIFT_IX0=[],remotes=new Map([['abcde1',{name:'A'}],['abcde2',{name:'B'}]]),window={},HANDLERS={},NET_ME=()=>true,mzHead=()=>({}),ck=()=>1,save=()=>{},toast=()=>{},forgetKey=()=>{},esc=String,giftFetch=()=>{};
 let sheetKind='gift',GIFT_S,GIFT_IX;
 ${catalog}
 ${fns}
 ${index}
 ${flow}
 ${search}
 ${batch}
 return {C:CoutureGift,cats:giftXCats,index:giftIndex,send:giftGo,batch:HANDLERS.ny27BatchOpen,search:giftSearch}
`)
const make=(target='all',sp=1,on=false,sch=false)=>ui({sp},[target,'示範'],on,{on:sch},$,openSheet,
 async (url,init)=>{assert.equal(url,'/gift');const b=JSON.parse(init.body);requests.push(b);return {json:async()=>({ok:true,sent:1,recipients:1})}},
 text=>{confirms.push(text);return state.ok},g=>scheduled.push(g))
;(async()=>{
 for(const target of ['aaaa11','all','online','me']){
  const a=make(target)
  assert.deepEqual(a.index().filter(x=>/ny27|furn0/.test(x.k)).map(x=>x.k),ids)
  assert.deepEqual(a.cats().find(cat=>cat[1].includes('燈具'))[2](),[['ny27lamp','火樹銀花煙火燈']])
  assert(!make(target,0).index().some(x=>/ny27|furn0/.test(x.k)))
  opt['#giftQ']=elt({});opt['#giftQR']=elt({})
  for(const q of ['煙火燈','火樹銀花桌燈','跨年禮包']){
   opt['#giftQ'].value=q;a.search()
   assert.equal((opt['#giftQR'].innerHTML.match(/火樹銀花煙火燈/g)||[]).length,1)
   assert(!opt['#giftQR'].innerHTML.includes('四件'))
  }
  for(const k of ids){
    await a.send({kind:'x',k,n:1})
    assert.deepEqual(requests.pop(),{to:target,online:target==='online',kind:'x',k,n:1})
    assert(confirms.at(-1).includes(a.C.name(k)))
  }
  await a.send({kind:'x',k:'ny27pack',n:1});assert.equal(requests.length,0)
 }
 console.log('PASS lamp both categories and exact search, 4 single items for individual, all, online, me. No bulk pack')
 const a=make()
 for(const k of ids)await make('all',1,true,true).send({kind:'x',k,n:1})
 assert.deepEqual(scheduled.map(g=>g.k),ids);assert(!requests.length)
 a.batch()
 const submit=$('#ny27Submit'), pieces=groups['[data-piece]']
 assert(submit.disabled);$('#ny27RoomAll').onclick();assert(submit.disabled)
 pieces[0].onclick();assert(!submit.disabled)
 state.ok=false;await submit.onclick();assert(!requests.length)
 state.ok=true
 $('#ny27Ids').value='abcde2, abcde3 abcde3';$('#ny27Add').onclick()
 for(const p of pieces){
   p.onclick();await submit.onclick()
   assert.deepEqual(requests.pop(),{kind:'x',k:p.dataset.piece,n:1,to:'selected',pids:['abcde1','abcde2','abcde3']})
   assert(submit.disabled)
 }
 for(const b of groups['[data-audience]'].slice(1)){
   b.onclick();assert($('#ny27List').hidden)
   for(const p of pieces){
     p.onclick();await submit.onclick()
     assert.deepEqual(requests.pop(),{kind:'x',k:p.dataset.piece,n:1,to:'all',online:b.dataset.audience==='online'})
     assert(submit.disabled)
   }
 }
 console.log('PASS single-piece scheduled send, user selection, cancellation, ID dedupe, repeated audiences, full server and online')
})().catch(err=>{console.error(err);process.exitCode=1})
