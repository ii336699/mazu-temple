// Regression for Yunhu rewards when switching accounts. No network, no dependencies.
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const town=read('index.html'),host=read('three-maps/host.js');
const line=name=>town.split('\n').find(x=>x.startsWith(name));
const helper=town.slice(town.indexOf('\n',town.indexOf('window.MZ_FLUX={')),town.indexOf('/* 任務送的家具')).trim();
const furn=town.slice(town.indexOf('/* 任務送的家具'),town.indexOf('for(const f of ["wild/lake"'));
const furnList=JSON.parse(line('FURN.push(...[{"id":"yunhu01"').slice('FURN.push(...'.length,-2));
const NOOP=()=>{},local=new Map(),storage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const load=(k,v)=>{try{return JSON.parse(local.get(k))}catch{return v}},save=(k,v)=>storage.setItem(k,JSON.stringify(v));
const copy=o=>JSON.parse(JSON.stringify(o)),storyKey='yunhu.story.v2',owner='mz.yunhu.story.who';
const gifts=(...names)=>({main:20,v:5,got:names.map(name=>({name})),side:{}});
const aStory={...gifts('梅花髮飾','青竹笛','稱號「心靜」'),lakeCrown:'Plum',lakeCrownAt:22};
const bStory={...gifts('雛菊花環','石佛平安符','稱號「水上飄」'),side:{cl_s07:1},lakeCrown:'Daisy',lakeCrownAt:56};
function boot(id,bag={},useHelper=true) {
 save('mz.id',id);save('mz.bag',bag);
 const timers=[],messages=[],meAv={setAcc:NOOP,root:{visible:true}};
 const c={console,performance,load,save,bag,me:{sp:false},localStorage:storage,ACC:{},meAv,saveCount:0,SAVE:{dead:false},
    ROOMX:{FURN:furnList,ownId:id=>!!bag.furn?.[id],giveF:(i,n)=>{const inv=bag.furn??={},id=furnList[i].id;inv[id]=(inv[id]||0)+n;return true}},
    document:{createElement:()=>({style:{}}),body:{append:NOOP},head:{append:NOOP},hidden:false,addEventListener:NOOP},
    markDirty:NOOP,myEq:()=>[],renderWallet:NOOP,setTimeout:NOOP,addEventListener:NOOP,
    setInterval:(fn,ms)=>timers.push([fn,ms]),requestAnimationFrame:NOOP,
    MZFluteKit:{songs:{all:()=>[],merge:a=>a}},MZ_LIFEX:{toast:msg=>messages.push(msg),HANDLERS:{},meAv:()=>meAv,profSave:()=>c.saveCount++,busy:()=>false},
    MZ_FLUX:{ACC_BUILD_HAND:{},HAT_FIT:{},HAT_FIT0:{},remotes:new Map(),title:()=>0}};
 c.window=c;c.toast=c.MZ_LIFEX.toast;
 const ctx=vm.createContext(c),run=(src,file)=>vm.runInContext(src,ctx,{filename:file});
 run([line('function accState()'),line('function saveBag()'),line('function giveAcc('),line('const LF=()=>'),
 'Object.assign(MZ_FLUX,{ACC,accState,saveBag,giveAcc,myEq,markDirty});MZ_LIFEX.LF=LF;',
 'const E={LF,uid:()=>load("mz.id",""),save:saveBag,profSave:MZ_LIFEX.profSave,noSave:()=>!!window.MZ_NOBAGSAVE};',
 useHelper?helper:'',host.slice(host.indexOf("const SK='yunhu.story.v2'"),host.indexOf('function catches()'))].join('\n'),'town-rewards-and-host.js');
 run(read('wild/flute.js'),'flute.js');
 run(read('wild/lakegear.js'),'lakegear.js');
 if(useHelper)run(furn,'town-furniture.js');
 const tick=()=>timers.filter(([,ms])=>ms===5000||ms===6000||ms===3000).forEach(([fn])=>fn());
 const enter=()=>run('storyIn()'),finish=s=>{save(storyKey,s);run('storyOut(true)');tick()};
 const own=()=>Object.keys(bag.acc?.owned||{}).sort();
 return {enter,tick,bag,messages,c,own,finish};
}
for (const useHelper of helper?[false,true]:[false]){
 local.clear();
 const A=boot('playerA',{},useHelper);
 A.enter(); A.finish(aStory); assert.deepEqual(A.own(),['bamboo_flute','hl_plum']); assert.equal(A.bag.acc.head,'hl_plum');
 assert.equal(A.bag.acc.hand,'bamboo_flute'); assert.deepEqual(copy(A.bag.lf.yht),{'58':1});
 // Leave all previous-version ownership flags on the device, including wild.
 save('yunhu.wild.v1',{who:'playerA'});
 for(const key of ['mz.yunhu.gear.who','mz.flute.who','mz.yunhu.furniture.who'])storage.setItem(key,'playerA');
 const B=boot('playerB',{},useHelper);
 B.tick(); assert.deepEqual(B.own(),[],'flute/gear leaked into B before entry');
 B.enter(); B.tick(); assert.equal(storage.getItem(owner),'playerB');assert.equal(storage.getItem(storyKey),null);
 B.finish(bStory);assert.deepEqual(B.own(),['bamboo_flute','fofu','hl_daisy'],'B blocked by A old claim markers');
 assert.equal(B.bag.acc.head,'hl_daisy');assert.equal(B.bag.acc.charm,'fofu');assert.equal(B.c.MZ_GEAR.dig(),5);
 assert.deepEqual(copy(B.bag.lf.yht),{'59':1});assert.equal(B.messages.length,2);assert.equal(B.c.saveCount,3);
 const after=copy(B.bag);Object.assign(after.acc,{head:'different_hat',hand:'different_tool',charm:'different_charm'});
 const B2=boot('playerB',copy(after),useHelper); B2.tick();B2.tick();B2.enter(); B2.tick();
 assert.equal(B2.messages.length,0); assert.equal(B2.c.saveCount,0); assert.deepEqual(copy(B2.bag),after);
 const A2=boot('playerA',copy(A.bag),useHelper);A2.tick();A2.enter(); A2.tick();
 assert.deepEqual(load(storyKey,null),aStory);assert.deepEqual(A2.own(),['bamboo_flute','hl_plum']);
 assert.equal(A2.messages.length,0);
 const B3=boot('playerB',{lf:{yst:JSON.stringify(bStory)}},useHelper);B3.tick();
 if(useHelper)assert.deepEqual(B3.own(),['bamboo_flute','fofu','hl_daisy']);else assert.deepEqual(B3.own(),[]);
 B3.enter();B3.tick();assert.deepEqual(B3.own(),['bamboo_flute','fofu','hl_daisy']);assert.equal(B3.messages.length,2);
 const C=boot('playerC',{},useHelper);C.tick();assert.deepEqual(C.own(),[]);C.enter();
 C.c.MZ_NOBAGSAVE=true; C.finish(aStory);assert.deepEqual(C.own(),[]);
 C.c.MZ_NOBAGSAVE=false; C.c.document.hidden=true; C.tick();assert.deepEqual(C.own(),[]);
 C.c.document.hidden=false; C.tick();assert.deepEqual(C.own(),['bamboo_flute','hl_plum']);
 save(storyKey,{...aStory,got:[...aStory.got,{name:'青山玉簪'}],lakeCrown:'Jade',lakeCrownAt:40});
 C.tick();assert.equal(C.bag.acc.head,'hl_jade');assert.equal(C.messages.length,3);
 if(useHelper){
  const D=boot('playerD',{lf:{yst:JSON.stringify({...gifts(...furnList.map(f=>f.n),'梅花髮飾','青竹笛')})}},true);
  D.tick(); D.tick(); assert.deepEqual(D.own(),['bamboo_flute','hl_plum']);
  assert.equal(D.bag.lf.yhf,127);assert.deepEqual(Object.values(D.bag.furn),Array(7).fill(1));assert.equal(D.messages.length,3);
  const D2=boot('playerD',copy(D.bag),true); D2.tick(); D2.enter(); D2.tick();
  assert.equal(D2.messages.length,0);assert.deepEqual(copy(D2.bag),copy(D.bag));
  const E=boot('playerE',{},true); E.tick();assert.deepEqual(E.own(),[]);assert.equal(E.bag.furn,undefined);
  E.enter(); save(storyKey, aStory); E.c.SAVE.dead=true; E.tick(); assert.deepEqual(E.own(),[]);
  E.c.SAVE.dead=false; E.tick(); assert.deepEqual(E.own(),['bamboo_flute','hl_plum']);
  // Legacy owner before story.who existed, no wild ledger.
  local.clear(); storage.setItem('mz.yunhu.gear.who','legacy'); save(storyKey,aStory);
  const F=boot('newPlayer',{},true); F.tick(); F.enter(); F.tick();
  assert.deepEqual(F.own(),[]); assert.deepEqual(load(storyKey+':legacy',null),aStory);
  const G=boot('legacy',{},true); G.tick(); assert.deepEqual(G.own(),['bamboo_flute','hl_plum']);
  assert.deepEqual(copy(G.c.MZ_LIFEX.yunhuStory()),aStory);
  // Saved character copy ahead of old local record.
  const H=boot('legacy',{lf:{yst:JSON.stringify({...bStory,main:21})}},true);
  H.tick();assert.deepEqual(H.own(),['bamboo_flute','fofu','hl_daisy']);
  H.enter();H.tick();assert.equal(H.messages.length,2);
 }
 console.log('PASS',useHelper?'town helper':'fallback','A → B → A, ownership, prior claims, restore, manual wear, inactive guard, crown change');
}
/* Keep the town preview in sync with the real steps and side rewards. */
const lake=read('three-maps/lake.js');
const block=town.slice(town.indexOf('HANDLERS.yunhuBook=()=>'),town.indexOf('function questList()'));
const preview=JSON.parse(block.match(/const side=(\[[\s\S]*?\]);/)[1]);
assert.deepEqual(preview,[...lake.matchAll(/id:'(cl_s\d+)',name:'([^']+)',who:'([^']+)',gift:'([^']+)'/g)].map(m=>m.slice(1)));
const chapters=JSON.parse(block.match(/const chapters=(\[.*\]);/)[1]);
const counts=[1,2,3,4].map(q=>[...lake.matchAll(/\{q:([1-4]),(?:k|zone):/g)].filter(m=>+m[1]===q).length);
assert.deepEqual(chapters.map(c=>c[2]),counts);
assert.equal(preview.length,12);
assert.equal(counts.reduce((s,n)=>s+n),32);
const state={me:{sp:false},bag:{lf:{fd:{d:7,n:5}}},today:()=>7,jtgBonus:()=>0};
state.window=state;
const left=vm.runInNewContext([line('const LF=()=>'),line('const FISH_DAY='),'fishLeft'].join('\n'),state);
assert.equal(left(),25);
state.bag.lf.fish.lake_jiangshan=[1,125,0];
state.bag.lf.fd.n++;
assert.equal(left(),29);
state.bag.lf.fish.lake_jiangshan[0]++;
assert.equal(left(),29);
state.jtgBonus=()=>20;state.MZ_TECH=()=>2;
assert.equal(left(),59);
state.today=()=>8;assert.equal(left(),65);
state.me.sp=true;assert.equal(left(),99);
assert.equal(fs.readFileSync(path.join(root,'rods/r13.webp')).toString('ascii',8,12),'WEBP');
console.log('PASS town quest catalogue, daily fishing limit and Jiangshan rod');
