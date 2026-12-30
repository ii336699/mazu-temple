// Run the actual quest steps and persistence with a controllable clock, player and dialogue.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=f=>fs.readFileSync(path.join(root,'three-maps',f+'.js'),'utf8');
const src=read('lake');
function cut(from,until,s=src){
 const a=s.indexOf(from),b=s.indexOf(until,a);
 assert.ok(a>=0&&b>a,from);
 return s.slice(a,b);
}
const code=[
 cut('const today=','/* ---------- interface'),cut('const ABORT=Symbol','\n'),
 cut('const stoneAt=','/* 洞府石門旁邊'),cut('const give=','const game='),
 cut('const MAIN=[','/* 播放《'),cut('const SIDE=[','/* ---------- running it'),
 cut('const TESTING=','\n'),cut('const kidBack=','/* ---------- 平常聊天'),
 cut("ui.addEventListener('click',async",'/* ---------- 測試站：'),
 cut('async function hop({','if(TESTING)window.LakeJump'),
 '({S,MAIN,SIDE,H,kid,todo,sideOpen,startMain,startSide,hop,enteredLake,waitingForMorning,reenter(){abort();scene=X.scene={};rest=null;enteredLake()},get busy(){return busy}})'
].join('\n');
const key='yunhu.story.v2',last='cl_s07',midnight=Date.parse('2026-12-31T00:00:00+08:00');
const day=86400000,yesterday=Math.floor((midnight-1+288e5)/day);
const noop=()=>{},turn=()=>new Promise(setImmediate);
function state(main=17,part={night:1},unplayed=last){
 const side={};
 for(let i=1;i<=11;i++){const id='cl_s'+String(i).padStart(2,'0');if(id!==unplayed)side[id]=1}
 return {v:5,main,part,side,got:[{name:'荷花盆栽'}]};
}
function load(initial,{now=midnight-500,testing=false}={}){
 const log=[],saved=[],timers=[],events={},db=new Map([[key,JSON.stringify(initial)]]);
 const localStorage={getItem:k=>db.get(k)||null,removeItem:k=>db.delete(k),
   setItem(k,v){db.set(k,v);if(k===key)saved.push(JSON.parse(v))}};
 const kid={x:40,z:40,G:{userData:{},visible:true,position:{set:noop},rotation:{}}};
 const elder={id:'yeye',x:59,z:-52,G:{userData:{},visible:true,position:{set:noop},rotation:{}}};
 const scene={},cast={byName:s=>s==='小盞'?kid:elder,list:[elder]};
 const X={scene,x:40,z:40,put:noop,zone:{spawn:[0,0],ground:()=>4},near:(x,z)=>[x,z]};
 const $=()=>({hidden:true,style:{},remove:noop}),spot=(x,z)=>[x,z];
 const hooks={};
 const talk=async(id,lines)=>{log.push(...lines.filter(x=>typeof x==='string'));await hooks.talk?.(lines);env.H.lock=false};
 const env={KEY:key,localStorage,Date:{now:()=>now},performance:{now:()=>now},console,
  location:{hostname:testing?'yunhu-live-test-mazu-temple.example':'mazu-temple.example'},
  $,ui:{classList:{contains:()=>false},addEventListener:(n,f)=>events[n]=f},document:{body:{classList:{remove:noop}}},
  setTimeout:noop,clearTimeout:noop,K:'小盞｜',H:{},zoneId:'cloudlake',scene,points:[],P:{茶:[58,-50],友:[-14.5,56.5],門:[0,0],渡:[-1.2,34]},GATE:{},
  YUNHU_EMBED:{playerName:()=>'阿松'},cast,kid,X,spot,snap:spot,talk,reach:async(id,at)=>hooks.reach?.(at),gaze:async(id,x,y,z,lines)=>talk(id,lines),
  wait:ms=>[400,700].includes(ms)?new Promise(r=>timers.push(r)):Promise.resolve(),
  SG:{bambooBreath:async()=>true},must:assert.ok,G:{good:noop,tone:noop},say:noop,fade:fn=>fn(),
  putYeye:()=>elder,noYeye:noop,remove:noop,runKid:noop,faceMe:noop,bringKid:noop,wearAntler:()=>true,
  drop:noop,clearExtras:noop,FLU:{stop:noop},L:{state:()=>({})},strike:noop,stage:noop,pos:v=>typeof v==='function'?v():v,
  LIFE:{enter:noop},guide:{},enterAt:0,closeBook:noop,WILD:()=>null
 };
 for(const k of ['floor','min','max','atan2','PI','sin','cos','abs','random','hypot'])env[k]=Math[k];
 env.window=env;
 const g=vm.runInNewContext(code,env);
 const flush=async()=>{await turn();assert.ifError(g.H.lastError)};
 const run=async()=>{g.startMain();await flush()};
 const tick=async time=>{now=time;for(const r of timers.splice(0))r();await flush()};
 const complete=async()=>{assert.ok(await g.startSide(g.SIDE.find(q=>q.id===last)));await flush()};
 const wake=()=>events.click({target:{closest:()=>({dataset:{a:'wake'}})}});
 return {g,log,hooks,saved,run,tick,complete,wake,flush,local:()=>JSON.parse(db.get(key))};
}
test('茶亭初見只約好不要玩太晚，接著開放小任務',async()=>{
 const r=load(state(16,{gate:1,bye:1})),{g}=r;
 assert.deepEqual(Array.from(g.MAIN.slice(16,20),m=>m.k),['gate','help','dawn','miss']);
 await r.run();
 assert.equal(r.local().main,17);
 assert.match(r.log.join(''),/我跟阿松.*太晚/);
 assert.doesNotMatch(r.log.join(''),/打勾勾|明天見/);
 assert.equal(g.S.part.eve,undefined);assert.equal(r.saved.some(s=>s.part.eve),false);
 assert.equal(r.local().part.night,1);assert.equal(r.local().part.sunsetAt,midnight-500);
 assert.equal(g.MAIN[16].sky,g.MAIN[17].sky());
 assert.ok(g.MAIN[16].sky>0&&g.MAIN[16].sky<.5);
 assert.equal(g.todo().length,1);
});
test('五分鐘由午後漸變入夜，換機和重新整理不中斷，支線未做完過幾天還是夜晚',async()=>{
 const start=midnight-10e3,r=load(state(16,{gate:1,bye:1}),{now:start});
 await r.run();
 const nick=r.local();
 assert.equal(nick.part.sunsetAt,start);
 let prev=r.g.MAIN[16].sky;
 for(let sec=0;sec<=300;sec+=10){
  await r.tick(start+sec*1e3);
  const v=r.g.MAIN[17].sky();
  assert.ok(v>=prev&&v-prev<.08&&v<=2);
  if(sec===150){
   assert.ok(v>1&&v<1.5);
   const h=load(nick,{now:start+sec*1e3});
   assert.equal(h.g.MAIN[17].sky(),v)
  }
  prev=v
 }
 assert.equal(prev,2);
 const h=load(nick,{now:start+day*3});
 await h.run();
 assert.equal(h.g.S.main,17);assert.equal(h.g.MAIN[17].sky(),2);assert.equal(h.g.S.part.eve,undefined);
});
test('提早幫完忙在回程前收成夜色，沒有先記下隔天的日期',async()=>{
 const start=midnight-80000,r=load(state(17,{night:1,sunsetAt:start,helped:1},null),{now:start+20000});
 let done;
 r.hooks.talk=()=>new Promise(ok=>done=ok);
 await r.run();
 assert.equal(r.local().part.homeAt,start+20000);
 const before=r.g.MAIN[17].sky();
 await r.tick(start+23000);const middle=r.g.MAIN[17].sky();
 assert.ok(before<middle&&middle<2);
 await r.tick(start+26000);assert.equal(r.g.MAIN[17].sky(),2);done();await r.flush();
 assert.equal(r.local().main,18);assert.equal(r.g.MAIN[18].sky(),2);assert.equal(r.local().part.eve,undefined)
});
test('解任務途中跨日，最後一件完成仍須回茶亭。勾勾對話說完才起算',async()=>{
 const r=load(state()),{g}=r;
 await r.run();await r.tick(midnight);
 assert.equal(g.S.main,17);assert.equal(g.S.part.eve,undefined);
 await r.complete();await r.run();
 assert.equal(g.todo().length,0);assert.equal(g.S.side.cl_s12,undefined);
 assert.equal(r.local().main,18);assert.equal(g.S.part.eve,undefined);
 let arrive,answer;
 r.hooks.reach=at=>{assert.deepEqual(at,[58,-50]);return new Promise(ok=>arrive=ok)};
 r.hooks.talk=lines=>{if(lines.join('').includes('打勾勾'))return new Promise(ok=>answer=ok)};
 await r.run();
 assert.equal(typeof arrive,'function');assert.equal(g.S.part.eve,undefined);
 await r.tick(midnight+day-1);arrive();await r.flush();
 assert.match(r.log.join(''),/爺爺.*睡覺/);
 assert.equal(typeof answer,'function');assert.equal(r.saved.some(s=>s.part.eve),false);
 await r.tick(midnight+day);answer();await r.flush();
 assert.equal(r.local().part.eve,yesterday+2);assert.ok(g.waitingForMorning());
 assert.equal(r.local().main,18);
});
test('先解完所有必要小任務的進度也能接回茶亭，不必重解或等待額外一天',async()=>{
 const r=load(state(17,{night:1},null));
 await r.run();assert.equal(r.g.S.main,18);assert.equal(r.g.S.part.eve,undefined);
 assert.match(r.log.join(''),/螢火蟲/);
 await r.run();
 assert.equal(r.local().main,18);assert.equal(r.local().part.eve,yesterday);
 assert.match(r.log.join(''),/打勾勾/);
});
test('晚安後仍在湖邊跨午夜要維持夜色，台灣隔天重進才接早安，不重複打勾勾',async()=>{
 const r=load(state(18,{night:1},null));
 await r.run();
 const h=load(r.local()),{g}=h;
 await h.run();await h.wake();await h.tick(midnight-1);
 assert.equal(g.S.main,18);assert.ok(g.waitingForMorning());
 assert.equal(h.log.length,0);assert.equal(h.local().part.eve,yesterday);
 assert.equal(g.kid.G.visible,false);assert.equal(g.sideOpen(),false);
 await g.startSide({id:'cl_s12',run:async()=>assert.fail('道晚安後不再接支線')});await h.flush();
 assert.equal(h.local().side.cl_s12,undefined);
 await h.tick(midnight);assert.equal(h.local().main,18);assert.ok(g.waitingForMorning());
 assert.equal(g.MAIN[18].sky(),2);assert.equal(g.kid.G.visible,false);
 g.enteredLake();assert.equal(g.MAIN[18].sky(),0);
 await h.tick(midnight+1);assert.equal(h.local().main,19);
 assert.equal(g.kid.G.visible,true);assert.equal(g.sideOpen(),true);
 await h.run();assert.match(h.log.join(''),/叫爺爺起床/);assert.doesNotMatch(h.log.join(''),/打勾勾/);
});
test('同一分頁往返小鎮，舊夜晚中斷的等待不會使重進後原地卡住',async()=>{
 const r=load(state(18,{night:1,eve:yesterday},null));
 await r.run();assert.equal(r.g.S.main,18);assert.ok(r.g.busy);
 // 還在「明天見」的計時器中，回小鎮後等到隔天再入場。
 await r.tick(midnight);assert.equal(r.g.S.main,18);
 r.g.reenter();await r.tick(midnight+500);
 assert.equal(r.g.MAIN[18].sky(),0);
 await r.run();assert.equal(r.g.S.main,19);
 await r.run();assert.match(r.log.join(''),/叫爺爺起床/)
});
test('舊版 17、18 的約定或測試跨日旗標不能略過晚安，後面章節不回退',async()=>{
 for(const main of [17,18]){
  for(const part of [{},{eve:yesterday-1},{eve:yesterday,wake:1}]){
   const s=state(main,part),r=load(s);
   await r.run();assert.equal(r.g.S.main,17);
   assert.equal(r.g.S.part.eve,undefined);assert.equal(r.g.todo().length,1);
   assert.deepEqual(r.local().side,s.side);assert.deepEqual(r.local().got,s.got);
   await r.complete();await r.run();assert.equal(r.g.S.main,18);
   await r.run();assert.ok(r.g.waitingForMorning());assert.equal(r.local().part.eve,yesterday);
  }
 }
 for(const main of [19,20,31,32]){
  const r=load(state(main,{note:1,cup:3}));
  assert.equal(r.g.S.main,main);assert.equal(r.g.S.part.cup,3);
 }
});
test('隔天才回雲湖直接接早晨，正式站載入測試 wake 也不能略過同日等待',async()=>{
 const record=state(18,{night:1,eve:yesterday,wake:1},null);
 const tonight=load(record),morning=load(record,{now:midnight+1});
 await tonight.run();assert.equal(tonight.g.S.main,18);assert.ok(tonight.g.waitingForMorning());
 await morning.run();assert.equal(morning.g.S.main,19);
 assert.equal(morning.g.kid.G.visible,true);assert.equal(morning.log.length,0);
});
test('測試站可跳至支線，僅在約定之後能選擇直接到隔天',async()=>{
 const r=load(state(16,{gate:1,bye:1}),{testing:true});
 await r.g.hop({side:last});await r.flush();await r.wake();
 assert.equal(r.g.S.main,17);assert.equal(r.g.S.part.eve,undefined);
 await r.run();assert.equal(r.g.S.main,18);
 await r.wake();assert.ok(!r.g.S.part.wake);
 await r.run();assert.ok(r.g.waitingForMorning());
 await r.wake();await r.tick(midnight-1);assert.equal(r.g.S.main,19);
});
test('測試重玩必要支線要再回茶亭，已進入後續章節的玩家不倒退',async()=>{
 for(const main of [18,19,20]){
  const r=load(state(main,{night:1,eve:yesterday,cup:3},null),{testing:true});
  await r.g.hop({side:last});await r.flush();
  if(main===18){
   assert.equal(r.g.S.main,17);assert.equal(r.local().part.eve,undefined);
   await r.run();assert.equal(r.g.S.main,18);assert.equal(r.local().part.eve,undefined);
   await r.run();assert.match(r.log.join(''),/打勾勾/);
  }else{
   assert.equal(r.local().main,main);assert.equal(r.local().part.cup,3);
  }
 }
});
function sync(local,remote){
 const db=new Map([[key,JSON.stringify(local)],['mz.yunhu.story.who','me']]);
 const bag={yst:JSON.stringify(remote)};
 const env={E:{LF:()=>bag,uid:()=>'me',save:noop,profSave:noop,noSave:()=>false},performance:{now:()=>1000},
  localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}};
 const h=vm.runInNewContext(cut("const SK='yunhu.story.v2'",'function catches()',read('host'))+';({storyIn,storyOut})',env);
 h.storyIn();h.storyOut(1);
 return [JSON.parse(db.get(key)),JSON.parse(bag.yst)];
}
test('回茶亭前後同為第 18 步，換機仍保留已打勾勾的日期',()=>{
 const agreed=state(18,{night:1,eve:yesterday},null);
 for(const other of [state(18,{night:1},null),state(18,{eve:yesterday-1,wake:1},null)]){
  for(const s of [...sync(other,agreed),...sync(agreed,other)]){
   assert.equal(s.part.night,1);assert.equal(s.part.eve,yesterday);
  }
 }
 const legacy=state(18,{eve:yesterday-1}),current=state(17,{night:1},null);
 for(const s of [...sync(current,legacy),...sync(legacy,current)])assert.equal(s.side[last],1);
});
