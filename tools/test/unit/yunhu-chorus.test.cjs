// node tools/test/unit/yunhu-chorus.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const source=name=>fs.readFileSync(path.join(root,'three-maps',name+'.js'),'utf8');
const beat=source('lakebeat'),bamboo=source('lakebamboo');
const names=['梅花仙','蘭花仙','竹仙','菊花仙'],letters='DFJK',arrows=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
const noop=()=>{},turn=()=>new Promise(setImmediate);
// 只讀正式譜面來安排輸入。遊戲本身在另一個 VM 用未修改的原始碼執行。
const chart=vm.runInNewContext(beat.replace('window.LakeBeat=game;','window.chart=flowerChart();')+'\nwindow.chart',{window:{}});
const notes=chart.notes;

function events(){
  const sets=new Map();
  return {
    addEventListener(type,fn){if(!sets.has(type))sets.set(type,new Set());sets.get(type).add(fn)},
    removeEventListener(type,fn){sets.get(type)?.delete(fn)},
    emit(type,e={}){for(const f of sets.get(type)||[])f({type,preventDefault:noop,stopImmediatePropagation:noop,...e})},
    count(){return [...sets.values()].reduce((n,s)=>n+s.size,0)}
  };
}
function element(){
  const classes=new Set();
  return {
    style:{setProperty(k,v){this[k]=v}},children:[],textContent:'',hidden:false,
    set className(s){classes.clear();for(const k of s.split(/\s+/))if(k)classes.add(k)},
    classList:{add:(...xs)=>xs.forEach(x=>classes.add(x)),remove:(...xs)=>xs.forEach(x=>classes.delete(x)),
      toggle:(x,on)=>on?classes.add(x):classes.delete(x),contains:x=>classes.has(x)},
    append(...xs){for(const x of xs){this.children.push(x);x.parent=this}},
    remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)},
    setAttribute(k,v){this[k]=v},setPointerCapture:noop,
    findAll(cls){return this.children.flatMap(x=>[...(x.classList.contains(cls)?[x]:[]),...x.findAll(cls)])}
  };
}

async function stage(w=1280,h=720){
  const window=events(),document={...events(),createElement:element,hidden:false};
  const calls={good:0,bad:0,mix:0,free:0,close:0,frames:0,rings:0};
  let audio;
  class Audio {
    constructor(url){audio=this;this.src=url;this.currentTime=0;this.paused=true;this.ended=false;this.loads=0;this.plays=0}
    play(){this.plays++;this.paused=false;this.ended=false;return this.nextPlay?.()||Promise.resolve()}
    pause(){this.paused=true}
    removeAttribute(name){delete this[name]}
    load(){this.loads++;this.error=null}
    end(){this.currentTime=88;this.paused=this.ended=true;this.onended()}
  }
  window.LakeSound={accompany(a){assert.equal(a,audio);calls.mix++;return ()=>calls.free++}};
  window.LakeDance=(people,three)=>{
    assert.equal(three,T);assert.deepEqual(Array.from(people,p=>p.name),names);
    return {frame(pos){assert.ok(Number.isFinite(pos));calls.frames++},close(){calls.close++}};
  };
  const context=vm.createContext({window,document,Audio,performance});
  vm.runInContext(beat,context);vm.runInContext(bamboo,context);
  const uniforms={lane:{value:new T.Vector4(1,2,3,4)},laneR:{value:new T.Vector2(4,0)}};
  const H={},cam=new T.PerspectiveCamera(63,w/h,.15,900),X={camera:cam,scene:new T.Scene(),zone:{ground:()=>0,uniforms}};
  const list=names.map((name,i)=>({name,G:new T.Group(),x:i-1.5,z:0}));
  const cast={list,byName:name=>list.find(n=>n.name===name)},el=element();
  Object.assign(el,{clientWidth:w,clientHeight:h});
  let finish;
  const over=new Promise(r=>finish=r),c={el,cam,over,finish,ready:true};
  const PL={tall:()=>w<h,ringAt:()=>calls.rings++,play:async(id,o,run)=>{await run(c);return over}};
  const G={buzz:noop,good:()=>calls.good++,bad:()=>calls.bad++};
  const result=window.LakeBamboo({T,H,X,G,cast},PL).song(1,names,[0,0],[0,4.6]);
  await turn();
  assert.equal(uniforms.laneR.value.y,1);
  assert.match(audio.src,/flower-dance/);assert.equal(audio.plays,0);
  const find=cls=>el.findAll(cls)[0],lanes=el.findAll('beatLane');
  assert.equal(lanes.length,4);
  const go=find('beatGo'),words=find('beatWords'),judge=find('beatJudge'),chain=find('beatChain');
  assert.match(words.textContent,/80%/);
  const key=(key,type='keydown',repeat=false)=>window.emit(type,{key,repeat});
  const start=async()=>{go.onclick();await turn()};
  const at=t=>{audio.currentTime=t;c.tick()};
  const play=(n,k=letters[n.i])=>{
    at(n.t);key(k);
    if(n.h)at(n.t+n.h);
    key(k,'keyup');
  };
  const exit=async(pass=false)=>{
    if(pass)go.onclick();else c.finish(false);
    assert.equal(await result,pass);
    assert.equal(window.count()+document.count(),0);
    assert.equal(c.tick,null);assert.equal(audio.onended,null);assert.equal(audio.onerror,null);
    assert.ok(audio.paused&&!audio.src&&audio.loads>0);assert.equal(calls.free,calls.mix);assert.equal(calls.close,1);
    assert.deepEqual(uniforms.lane.value.toArray(),[1,2,3,4]);
    assert.deepEqual(uniforms.laneR.value.toArray(),[4,0]);
    assert.equal(el.findAll('beatNote').length,0);
    assert.ok(lanes.every(l=>!l.classList.contains('pressed')&&!l.classList.contains('sustain')));
  };
  return {document,window,c,audio,calls,find,lanes,key,at,start,play,exit,go,words,judge,chain};
}

test('竹林踏歌：四軌可單指操作，完整演奏 178 拍後回竹林',async()=>{
  assert.equal(notes.length,178);assert.equal(notes.filter(n=>n.h>0).length,7);
  assert.ok(notes[0].t>=2&&notes.at(-1).t+notes.at(-1).h<88);
  const g=await stage();
  g.key('Enter');await turn();
  assert.equal(g.audio.currentTime,0);assert.equal(g.audio.paused,false);assert.equal(g.calls.mix,1);
  for(const [j,n] of notes.entries()){
    assert.ok(Number.isInteger(n.i)&&n.i>=0&&n.i<4&&n.h>=0);
    const prev=notes[j-1];
    if(prev)assert.ok(n.t-prev.t-prev.h>=(prev.h ? .25 : .22),'相鄰箭頭有換鍵時間');
    g.play(n,[letters[n.i],arrows[n.i],String(n.i+1)][j%3]);
  }
  assert.equal(g.chain.textContent,'178 連擊');assert.equal(g.calls.good,0);
  g.audio.end();
  assert.match(g.words.textContent,/命中 178 \/ 178/);
  assert.equal(g.calls.good,1);assert.equal(g.calls.bad,0);assert.ok(g.calls.rings>=178);
  await g.exit(true);
});

for(const count of [143,142]){
  test('80% 門檻：命中 '+count+' / 178 '+(count===143?'通關':'只補最差段'),async()=>{
    const g=await stage(390,844);await g.start();
    for(const n of notes.slice(0,count))g.play(n);
    g.audio.end();
    assert.ok(g.words.textContent.includes('命中 '+count+' / 178'));
    assert.equal(g.calls.good,Number(count===143));assert.equal(g.calls.bad,Number(count===142));
    if(count===142){
      assert.match(g.go.textContent,/補唱第 7 段/);
      await g.start();
      assert.ok(g.audio.currentTime>73&&g.audio.currentTime<75.57);
      assert.equal(g.calls.mix,1);
    }
    await g.exit(count===143);
  });
}

test('補唱依命中率挑最弱段，反覆挑戰只採最高成績，不重加舊分數',async()=>{
  const g=await stage(844,390);await g.start();
  const third=notes.filter(n=>n.t>=31.55&&n.t<42.55);
  assert.equal(third.length,20);
  // 第一段 15/24，第二段 17/33，第三段 5/20，後四段全對。
  // 第二段漏拍最多，第三段命中率最低。
  for(const n of [...notes.slice(0,15),...notes.slice(24,41),...third.slice(0,5),...notes.slice(77)])g.play(n);
  g.audio.end();assert.match(g.words.textContent,/命中 138 \/ 178/);
  for(const [made,total] of [[9,142],[2,142],[9,142],[10,143]]){
    assert.match(g.go.textContent,/補唱第 3 段/);
    await g.start();assert.ok(g.audio.currentTime>29&&g.audio.currentTime<third[0].t);
    for(const n of third.slice(0,made))g.play(n);
    g.at(42.9);assert.equal(g.audio.paused,true,'一段唱完就結算');
    assert.ok(g.words.textContent.includes('命中 '+total+' / 178'));
    assert.equal(g.calls.good,Number(total===143));
  }
  assert.equal(g.calls.mix,1);await g.exit(true);
});

test('觸控長音放太早會漏拍，按到尾端才算命中，取消事件不重複計分',async()=>{
  const g=await stage(390,844);await g.start();
  const pointer={pointerId:7,button:0,preventDefault:noop,stopPropagation:noop};
  const [a,b]=notes.filter(n=>n.h);
  const first=g.lanes[a.i],next=g.lanes[b.i];
  g.at(a.t);first.onpointerdown(pointer);assert.ok(first.classList.contains('sustain'));
  g.at(a.t+.06);first.onpointerup(pointer);first.onlostpointercapture(pointer);
  assert.match(g.judge.textContent,/放太早/);assert.equal(g.chain.textContent,'0 連擊');
  g.at(b.t);next.onpointerdown(pointer);g.at(b.t+b.h);
  next.onpointerup(pointer);next.onpointercancel(pointer);
  assert.equal(g.chain.textContent,'1 連擊');
  g.audio.end();assert.match(g.words.textContent,/命中 1 \/ 178/);
  await g.exit();
});

test('隱藏頁面中斷長音，回來可重新按住，失焦和轉向時保留已得分數',async()=>{
  const g=await stage();await g.start();
  const [a,b]=notes;
  g.at(a.t);g.key(letters[a.i]);g.at(a.t+.16);
  g.document.hidden=true;g.document.emit('visibilitychange');
  assert.ok(g.audio.paused);assert.equal(g.find('beatNote'),undefined);
  assert.ok(!g.lanes[a.i].classList.contains('sustain'));
  g.document.hidden=false;g.document.emit('visibilitychange');assert.ok(g.audio.paused);
  await g.start();assert.ok(g.audio.currentTime<a.t);
  g.play(a);g.window.emit('blur');assert.ok(g.audio.paused);
  await g.start();g.play(a);g.play(b);assert.equal(g.chain.textContent,'2 連擊');
  g.c.ready=false;g.c.tick();assert.ok(g.audio.paused);
  g.c.ready=true;await g.start();g.audio.end();
  assert.match(g.words.textContent,/命中 2 \/ 178/);assert.equal(g.calls.mix,1);
  await g.exit();
});

test('音樂時間停止時箭頭不漂移，方向錯誤與鍵盤長按重複事件不多計分',async()=>{
  const g=await stage();await g.start();
  const [a,b]=notes;
  g.at(a.t-.7);const arrow=g.find('beatNote'),pos=arrow.style.bottom;
  for(let i=0;i<50;i++)g.c.tick(.25);
  assert.equal(arrow.style.bottom,pos);
  const wrong=letters[(a.i+1)%4];
  g.at(a.t);g.key(letters[a.i],'keydown',true);g.key(wrong);
  assert.match(g.judge.textContent,/方向錯了/);
  g.key(wrong,'keyup');
  g.play(b);assert.equal(g.chain.textContent,'1 連擊');
  await g.exit();
});

test('舞曲載入失敗可重試，退出後遲到的播放回應不能重開關卡',async()=>{
  const g=await stage();
  g.audio.nextPlay=()=>Promise.reject(new Error('blocked'));
  await g.start();assert.match(g.go.textContent,/重新載入/);assert.ok(g.audio.paused);
  let resolve;g.audio.nextPlay=()=>new Promise(r=>resolve=r);
  await g.start();assert.equal(g.audio.plays,2);assert.equal(g.calls.mix,1);
  await g.exit();const frames=g.calls.frames;resolve();await turn();
  assert.equal(g.calls.frames,frames);assert.ok(g.audio.paused);assert.equal(g.c.tick,null);
});
