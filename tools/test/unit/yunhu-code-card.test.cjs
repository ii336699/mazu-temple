// Run the town's actual profile code and Yunhu story save against a local /me stub.
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const town=read('index.html'),host=read('three-maps/host.js');
function part(src,start,end){
  const a=src.indexOf(start),b=src.indexOf(end,a);
  assert.ok(a>=0&&b>a,start);
  return src.slice(a,b);
}
const code=[
  part(town,'const PROF={','setTimeout(function pendGo'),
  part(town,'// the 取回碼 card','HANDLERS.claimRc='),
  part(town,'const YHE={','document.addEventListener("visibilitychange"'),
  'const E=YHE;',
  part(host,"const SK='yunhu.story.v2'",'function catches()')
].join('\n');
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function boot(initial={}){
  const data={'mz.id':'player1',...initial},lf={},timers=new Map(),cards=[],posts=[];
  let id=0,now=0;
  const noop=()=>{},game={
    load:(key,d)=>data[key]??d,save:(key,v)=>data[key]=v,
    localStorage:{getItem:key=>data[key]??null,setItem:(key,v)=>data[key]=v},
    performance:{now:()=>now},setTimeout(fn,ms){timers.set(++id,{fn,at:now+ms});return id},
    clearTimeout:i=>timers.delete(i),console,me:{name:'test'},lookCode:()=>lf.yst||'town',
    sheetKind:'',customizing:false,esc:String,HANDLERS:{},toast:noop,
    T:{},renderer:{},scene:{},camera:{},RGX:{},camFocus:{},
    document:{hidden:false,createElement:()=>({querySelector:()=>({})}),
      head:{append:s=>game.script=s},body:{appendChild:d=>cards.push(d)}},
    navigator:{clipboard:{writeText:v=>game.copied=v}},
    MZ_LIFEX:{LF:()=>lf},saveBag:()=>data.bag=lf.yst,
    YunhuHost:()=>({on:false,async go(){game.storyIn();this.on=true;return true}}),
    async fetch(url,opts){
      posts.push({url,...JSON.parse(opts.body)});
      return {json:async()=>({ok:true,pid:'player1',code:'ABC123',at:42})};
    }
  };
  game.window=game;
  vm.runInNewContext(code,game,{filename:'town-and-yunhu.js'});
  function tick(ms){
    const until=now+ms;
    for(;;){
      const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];
      if(!next||next[1].at>until)break;
      timers.delete(next[0]);now=next[1].at;next[1].fn();
    }
    now=until;
  }
  async function enter(){
    const result=game.MZ_YHGO();
    if(!game.MZ_YH)game.script.onload();
    assert.equal(await result,true);
  }
  return {game,data,cards,posts,tick,enter};
}

test('Yunhu story autosave persists progress and code silently. Manual copy still works',async()=>{
  const {game,data,cards,posts,tick,enter}=boot();
  await enter();
  const story=data['yunhu.story.v2']=JSON.stringify({main:1});
  game.storyOut();await settle();tick(60000);
  assert.equal(data.bag,story);
  assert.deepEqual(posts,[{url:'/me',snap:story,id:'player1'}]);
  assert.equal(data['mz.profLast'],story);
  assert.equal(data['mz.rc'],'ABC123');
  assert.equal(cards.length,0);
  assert.ok(!data['mz.rcShown']);
  await game.HANDLERS.copyRc();
  assert.equal(game.copied,'ABC-123');
});
test('a reminder queued before entering cannot fire during the initial script download',async()=>{
  const {game,cards,tick}=boot();
  await game.profSave(false);
  const result=game.MZ_YHGO();
  tick(6000);
  assert.equal(cards.length,0);
  game.script.onload();await result;
  tick(10000);assert.equal(cards.length,0);
});
test('a town save response arriving after a quick round trip cannot reopen the card',async()=>{
  const {game,cards,data,tick,enter}=boot();
  const fetch=game.fetch;
  let release;
  game.fetch=(...args)=>new Promise(resolve=>{release=()=>resolve(fetch(...args))});
  const save=game.profSave(false);
  await enter();game.MZ_YH.on=false;
  release();await save;tick(15000);
  assert.equal(cards.length,0);assert.equal(data['mz.rc'],'ABC123');
});
test('a retry deferred by a sheet cannot follow a quick round trip',async()=>{
  const {game,cards,tick,enter}=boot();
  await game.profSave(false);game.sheetKind='look';tick(1500);game.sheetKind='';
  await enter();game.MZ_YH.on=false;
  tick(15000);assert.equal(cards.length,0);
});
test('exit flush and delayed rewards stay quiet until the next routine town save',async()=>{
  const {game,data,cards,posts,tick,enter}=boot({'mz.rc':'ABC123'});
  await enter();
  data['yunhu.story.v2']=JSON.stringify({main:7});
  game.storyOut(1);game.MZ_YH.on=false; // host leaves before the POST returns
  await settle();tick(5000);assert.equal(cards.length,0);
  await game.profSave(true);tick(10000);
  assert.equal(cards.length,0);assert.ok(!data['mz.rcShown']);
  await game.profSave(false);tick(1500);
  assert.equal(posts.length,2,'same snapshot needs no extra POST');
  assert.equal(cards.length,1);assert.equal(data['mz.rcShown'],true);
});
test('a regular save in Yunhu cannot interrupt play or mark the reminder read',async()=>{
  const {game,data,cards,tick,enter}=boot();
  await enter();await game.profSave(false);tick(180000);
  assert.equal(cards.length,0);assert.ok(!data['mz.rcShown']);
});
test('a new town character still sees one reminder after customization and sheets close',async()=>{
  const {game,data,cards,tick}=boot();
  game.customizing=true;
  await game.profSave(false);await game.profSave(true);tick(1500);
  assert.equal(cards.length,0);
  game.customizing=false;game.sheetKind='look';tick(4000);
  assert.equal(cards.length,0);
  game.sheetKind='';tick(4000);
  assert.equal(cards.length,1);assert.match(cards[0].innerHTML,/請截圖存下你的取回碼/);
  assert.match(cards[0].innerHTML,/ABC-123/);assert.equal(data['mz.rcShown'],true);
  await game.profSave(true);tick(15000);assert.equal(cards.length,1);
});
test('a previously seen reminder stays closed, including after returning to town',async()=>{
  const {game,cards,tick,enter}=boot({'mz.rc':'ABC123','mz.rcShown':true});
  await enter();await game.profSave(true);game.MZ_YH.on=false;
  await game.profSave(false);tick(60000);assert.equal(cards.length,0);
});
test('an unsuccessful entry releases the pause and a hidden page does not mark the code seen',async()=>{
  const {game,data,cards,tick}=boot();
  game.MZ_YH={on:false,go:async()=>false};
  assert.equal(await game.MZ_YHGO(),false);
  game.document.hidden=true;await game.profSave(false);tick(6000);
  assert.equal(cards.length,0);assert.ok(!data['mz.rcShown']);
  game.document.hidden=false;tick(4000);assert.equal(cards.length,1);
});
