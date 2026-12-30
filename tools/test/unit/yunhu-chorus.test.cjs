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
  assert.match(words.textContent,/80%/);assert.match(words.textContent,/兩拍/);assert.doesNotMatch(words.textContent,/長按|按住/);
  const key=(key,type='keydown',repeat=false)=>window.emit(type,{key,repeat});
  const start=async()=>{go.onclick();await turn()};
  const at=t=>{audio.currentTime=t;c.tick()};
  const play=(n,k=letters[n.i])=>{
    at(n.t);key(k);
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
    assert.ok(lanes.every(l=>!l.classList.contains('pressed')&&!l.classList.contains('onBeat')));
  };
  return {document,window,c,audio,calls,find,lanes,key,at,start,play,exit,go,words,judge,chain};
}

test('竹林踏歌：四軌可單指操作，完整演奏 92 拍後回竹林',async()=>{
  assert.equal(notes.length,92);assert.equal(notes.filter(n=>n.h>0).length,0);
  assert.ok(notes[0].t>=2&&notes.at(-1).t<88);
  const g=await stage();
  g.key('Enter');await turn();
  assert.equal(g.audio.currentTime,0);assert.equal(g.audio.paused,false);assert.equal(g.calls.mix,1);
  for(const [j,n] of notes.entries()){
    assert.ok(Number.isInteger(n.i)&&n.i>=0&&n.i<4&&n.h===undefined);
    const prev=notes[j-1];
    if(prev){
      assert.ok(n.t-prev.t>.90&&n.t-prev.t<.94,'固定兩拍點一次');
      assert.ok(Math.abs(n.i-prev.i)<=1,'每次最多移動一軌');
    }
    const pos=chart.position(n.t);
    assert.ok(Math.abs(pos-4-j*2)<1e-6,'只在每小節的第一、三拍出現');
    g.play(n,[letters[n.i],arrows[n.i],String(n.i+1)][j%3]);
  }
  assert.equal(g.chain.textContent,'92 連擊');assert.equal(g.calls.good,0);
  g.audio.end();
  assert.match(g.words.textContent,/命中 92 \/ 92/);
  assert.equal(g.calls.good,1);assert.equal(g.calls.bad,0);assert.ok(g.calls.rings>=92);
  await g.exit(true);
});

for(const count of [74,73]){
  test('80% 門檻：命中 '+count+' / 92 '+(count===74?'通關':'只補最差段'),async()=>{
    const g=await stage(390,844);await g.start();
    for(const n of notes.slice(0,count))g.play(n);
    g.audio.end();
    assert.ok(g.words.textContent.includes('命中 '+count+' / 92'));
    assert.equal(g.calls.good,Number(count===74));assert.equal(g.calls.bad,Number(count===73));
    if(count===73){
      assert.match(g.go.textContent,/補唱第 7 段/);
      await g.start();
      assert.ok(g.audio.currentTime>73&&g.audio.currentTime<75.57);
      assert.equal(g.calls.mix,1);
    }
    await g.exit(count===74);
  });
}

test('補唱依命中率挑最弱段，反覆挑戰只採最高成績，不重加舊分數',async()=>{
  const g=await stage(844,390);await g.start();
  const third=notes.filter(n=>n.t>=31.55&&n.t<42.55);
  assert.equal(third.length,12);
  // 前兩段各 16 拍，第三段 12 拍，後四段 48 拍。第二段漏 9 拍，第三段只漏 8 拍但命中率最低。
  for(const n of [...notes.slice(0,13),...notes.slice(16,23),...third.slice(0,4),...notes.slice(44)])g.play(n);
  g.audio.end();assert.match(g.words.textContent,/命中 72 \/ 92/);
  for(const [made,total] of [[5,73],[2,73],[5,73],[6,74]]){
    assert.match(g.go.textContent,/補唱第 3 段/);
    await g.start();assert.ok(g.audio.currentTime>29&&g.audio.currentTime<third[0].t);
    for(const n of third.slice(0,made))g.play(n);
    g.at(42.9);assert.equal(g.audio.paused,true,'一段唱完就結算');
    assert.ok(g.words.textContent.includes('命中 '+total+' / 92'));
    assert.equal(g.calls.good,Number(total===74));
  }
  assert.equal(g.calls.mix,1);await g.exit(true);
});

test('整首單指輕點，提早或慢 300 毫秒都算命中，放開不會重複計分',async()=>{
  const g=await stage(390,844);await g.start();
  const pointer={pointerId:7,button:0,preventDefault:noop,stopPropagation:noop};
  for(const [j,n] of notes.entries()){
    const lane=g.lanes[n.i];
    g.at(n.t+(j%2?.30:-.30));
    assert.ok(lane.classList.contains('onBeat'));
    lane.onpointerdown(pointer);lane.onpointerup(pointer);lane.onlostpointercapture(pointer);
    assert.equal(g.chain.textContent,(j+1)+' 連擊');
  }
  g.audio.end();assert.match(g.words.textContent,/命中 92 \/ 92/);await g.exit(true);
});
test('過早點擊不消耗下一拍，晚超過 320 毫秒就算漏拍',async()=>{
  const g=await stage();await g.start();
  const [a,b,c]=notes;
  g.at(a.t-.4);g.key(letters[a.i]);g.key(letters[a.i],'keyup');
  assert.equal(g.chain.textContent,'0 連擊');
  g.play(a);g.at(b.t+.35);assert.equal(g.chain.textContent,'0 連擊');
  g.play(c);assert.equal(g.chain.textContent,'1 連擊');
  g.audio.end();assert.match(g.words.textContent,/命中 2 \/ 92/);await g.exit();
});
test('隱藏頁面會暫停，失焦和轉向時保留已得分數',async()=>{
  const g=await stage();await g.start();
  const [a,b]=notes;
  g.at(a.t-.6);
  g.document.hidden=true;g.document.emit('visibilitychange');
  assert.ok(g.audio.paused);assert.equal(g.find('beatNote'),undefined);
  assert.ok(!g.lanes[a.i].classList.contains('onBeat'));
  g.document.hidden=false;g.document.emit('visibilitychange');assert.ok(g.audio.paused);
  await g.start();assert.ok(g.audio.currentTime<a.t);
  g.play(a);g.window.emit('blur');assert.ok(g.audio.paused);
  await g.start();g.play(a);g.play(b);assert.equal(g.chain.textContent,'2 連擊');
  g.c.ready=false;g.c.tick();assert.ok(g.audio.paused);
  g.c.ready=true;await g.start();g.audio.end();
  assert.match(g.words.textContent,/命中 2 \/ 92/);assert.equal(g.calls.mix,1);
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

test('四君子結束自動收下流雲琴案，小盞說要回去找爺爺',()=>{
  const story=source('lake');
  const end=story.slice(story.indexOf('if(!await BB.song'),story.indexOf("{q:3,k:'four'"));
  assert.match(end,/give\('流雲琴案','大任務二',1\)/);
  assert.doesNotMatch(end,/await prize|我也要去/);
  assert.equal(end.match(/await talk\(/g)?.length,1);
  assert.match(end,/await talk\(id,\[K\+'出來這麼久/);
  assert.match(end,/出來這麼久，先回去找爺爺一下吧，不然爺爺會擔心我。/);
  assert.match(story,/m.k!=='last'&&x.q!==m.q/);
});
