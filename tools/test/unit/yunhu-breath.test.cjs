// node tools/test/unit/yunhu-breath.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const src=name=>fs.readFileSync(path.join(root,'three-maps',name+'.js'),'utf8');
const noop=()=>{};
function events(){
  const by=new Map();
  return {addEventListener:(name,fn)=>by.set(name,fn),removeEventListener(name,fn){if(by.get(name)===fn)by.delete(name)},
    fire:(name,e={})=>by.get(name)?.({type:name,preventDefault:noop,stopPropagation:noop,...e}),count:()=>by.size};
}
function start(tall=false,how=false,story=false){
  const window=events(),el=events(),title={},tip={},warn={},dot={style:{}},zone={style:{}};
  const panel={classList:{toggle:noop},querySelector:q=>({strong:title,small:tip,i:dot,b:zone,span:warn}[q])};
  el.append=node=>assert.equal(node,panel);
  const document={...events(),createElement:()=>panel};
  vm.runInNewContext(src('lakeside'),{window,document,setTimeout});
  const H={},scene=new T.Scene(),zhu={x:10,z:-10,face:.3,G:new T.Group()};
  const tones=[],G={tone:f=>tones.push(f),buzz:noop,good:noop};
  let finish,go,options;
  const c={el,hold:how,hint:noop,mid:noop,add(g,...pos){g.position.set(...pos);scene.add(g)},
    over:new Promise(r=>finish=r),begun:new Promise(r=>go=r)};
  c.go=()=>{c.hold=false;go()};c.finish=finish;if(!how)c.go();
  const PL={M:(color,o)=>new T.MeshStandardMaterial({color,...o}),tall:()=>tall,
    mk:(geom,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geom,mat);m.position.set(x,y,z);return m},
    glow:()=>new T.Sprite(),hiss:noop,play:(_,o,body)=>{options=o;body(c);return c.over}};
  const kid={G:new T.Group(),follow:true},dizi={x:2,z:3,face:1};
  const cast={byName:n=>({'小盞':kid,'竹仙':zhu,'吹笛人':dizi}[n])};
  const X={zone:{ground:()=>3},put:noop},snap=(...p)=>p;
  const env={T,H,G,X,cast,snap,wait:async()=>{}};
  const SG=window.LakeSide(env,PL),dialogue=[];
  const runStory=()=>{
    const line=src('lake').split('\n').find(s=>s.startsWith("{id:'cl_s07'"));
    const quest=vm.runInNewContext('('+line.trim().replace(/,$/,'')+')',{
      X,SG,cast,kid,snap,spot:snap,atan2:Math.atan2,fade:fn=>fn(),K:'小盞｜',must:assert.ok,
      talk:async(_,lines)=>dialogue.push(lines)
    });
    return quest.run(7);
  };
  const result=story?runStory():SG.bambooBreath(7,{zhu});
  const key=(type,repeat=false)=>window.fire(type,{code:'Space',key:' ',repeat});
  let time=0;
  const tick=n=>{for(let i=0;i<n;i++)c.tick(1/60,time+=1/60)};
  return {G,H,c,window,document,key,tick,options,zhu,scene,result,tones,panel,tip,title,dot,zone,warn,dialogue,kid,dizi};
}
const down=c=>c.down({pointerId:1}),up=c=>c.up({pointerId:1});
function follow({H,c,tick},frames){
 // React to the moving area five times a second, using the same hold and release events as the player.
 for(let i=0;i<frames;i+=12){
  const s=H.brush.st;
  if(s.air<=s.target&&!s.held)down(c);
  else if(s.air>s.target&&s.held)up(c);
  tick(Math.min(12,frames-i));
  assert.notEqual(H.brush.st.phase,'failed');
 }
}
for(const tall of [false,true]){
 test('吹笛子，按住向右，放開向左，跟著移動的綠區吹 30 秒 '+(tall?'直式':'橫式'),async()=>{
  const g=start(tall);
  const {c,H,tick,panel,scene,zhu,options,window,document,result,dot,zone}=g;
  assert.match(options.how.join(''),/空白鍵/);assert.match(options.how.join(''),/綠色區域/);
  assert.equal(scene.children.length,4);
  tick(300);assert.equal(H.brush.st.elapsed,0,'第一次按下才開始計時');
  const left=zone.style.left;
  down(c);tick(12);const raised=H.brush.st.air;
  assert.ok(raised>.5);assert.notEqual(left,zone.style.left);
  assert.equal(dot.style.left,raised*100+'%');
  up(c);tick(12);assert.ok(H.brush.st.air<raised);
  follow(g,30*60-25);
  assert.equal(H.brush.st.done,false);
  assert.equal(H.brush.st.at,3);
  tick(1);
  if(!H.brush.st.done)follow(g,30);
  assert.equal(H.brush.st.elapsed,30);
  assert.ok(panel.hidden);assert.equal(await result,true);
  assert.deepEqual([zhu.x,zhu.z,zhu.face],[10,-10,.3]);
  assert.equal(window.count()+document.count()+c.el.count(),0);
 });
}
test('回到綠色區域重設容錯，連續離開三秒失敗，不誤判過關，按住可重試',async()=>{
 const g=start(),{c,H,tick,title,tip,warn}=g;
 down(c);tick(80);assert.ok(H.brush.st.outside>0);
 assert.match(title.textContent,/放開/);assert.match(warn.textContent,/秒內/);
 up(c);tick(25);assert.equal(H.brush.st.outside,0);
 tick(120);assert.ok(H.brush.st.outside>0);assert.match(title.textContent,/按住/);
 tick(179-Math.round(H.brush.st.outside*60));
 assert.equal(H.brush.st.phase,'play');tick(1);
 assert.equal(H.brush.st.phase,'failed');assert.equal(H.brush.st.outside,3);
 assert.match(tip.textContent,/再試/);tick(2000);assert.equal(H.brush.st.done,false);
 down(c);const r=H.brush.st;
 assert.deepEqual([r.phase,r.air,r.elapsed,r.outside,r.at],['play',.5,0,0,0]);
 follow(g,1800);assert.ok(H.brush.st.done);
});
test('最後一刻偏離綠區必須在剩餘容錯內追上，不能直接過關',()=>{
 for(const recover of [false,true]){
  const g=start(),{c,H,tick}=g;
  follow(g,28*60);down(c);tick(120);
  assert.equal(H.brush.st.elapsed,30);assert.equal(H.brush.st.phase,'play');
  if(recover)up(c);
  tick(120);assert.equal(H.brush.st.phase,recover?'done':'failed');
 }
});
test('空白鍵可從教學開始，按鍵重複和同時觸控不會打斷原本的操作',async()=>{
 const {H,c,key,tick,panel}=start(false,true);
 assert.ok(panel.hidden);key('keydown');await Promise.resolve();assert.ok(!panel.hidden);
 tick(20);key('keydown',true);down(c);up(c);
 assert.equal(H.brush.st.held,true);key('keyup');assert.equal(H.brush.st.held,false);
 down(c);key('keydown');key('keyup');assert.equal(H.brush.st.held,true);up(c);
});
test('手勢取消、切到背景暫停，離開任務移除事件',async()=>{
 const {window,document,H,c,tick,key,result}=start();
 c.down({pointerId:6});tick(80);c.up({pointerId:6,type:'pointercancel'});
 assert.equal(H.brush.st.phase,'paused');assert.equal(H.brush.st.held,false);
 c.down({pointerId:8});c.el.fire('lostpointercapture',{pointerId:8});assert.equal(H.brush.st.held,false);
 key('keydown');tick(20);window.fire('blur');key('keyup');assert.equal(H.brush.st.phase,'paused');
 key('keydown');document.fire('visibilitychange');assert.equal(H.brush.st.held,false);
 const t=H.brush.st.elapsed;tick(400);assert.equal(H.brush.st.elapsed,t);
 c.finish(false);assert.equal(await result,false);assert.equal(window.count()+document.count()+c.el.count(),0);
});
test('初次與重玩使用同一套移動綠區，自由吹奏仍走原介面',async()=>{
 const lake=src('lake');
 assert.match(lake,/must\(await SG\.bambooBreath\(id,/);assert.match(lake,/cl_s07:id=>SG\.bambooBreath\(id\)/);
 assert.match(lake,/吹青竹笛.+FLU\.play\(\)/);assert.doesNotMatch(lake,/一根吹一口氣/);
 const {H,tick,result}=start();H.brush.auto();tick(1800);assert.equal(await result,true);
});
test('實際支線過關播放原合奏，接回小盞對話與同行狀態',async()=>{
 const g=start(false,false,true),{H,dialogue,kid,dizi,result,tones}=g;
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(dialogue.length,1);assert.equal(kid.follow,false);
 follow(g,1800);assert.ok(H.brush.st.done);await result;
 assert.ok(tones.length>8);assert.equal(dialogue.length,2);assert.match(dialogue[1].join(''),/慢半拍/);
 assert.equal(kid.follow,true);assert.deepEqual(dizi,{x:2,z:3,face:1});
});

function listen(g){
 const ac={currentTime:1},out={},starts=[],releases=[],created=[],ends=[];
 let muted=false;
 g.G.ear=()=>muted?null:ac;
 g.G.output=a=>a===ac?out:null;
 g.window.MZFluteKit={voice(a,dest){
  created.push([a,dest]);
  return {on:false,set:noop,on_(n){starts.push(n);this.on=true},
   off(when){if(this.on)releases.push(when??ac.currentTime);this.on=false},
   end(){this.off();ends.push(ac.currentTime)}};
 }};
 return {ac,out,starts,releases,created,ends,mute:v=>muted=v,frames(n){ac.currentTime+=n/60;g.tick(n)}};
}
test('長按換音，放開停止，觸控連點仍有起音且只用一個音效聲部',async()=>{
 const g=start(),a=listen(g);
 a.frames(40);assert.equal(a.created.length,0);
 down(g.c);
 assert.deepEqual(a.starts,[4]);
 assert.equal(a.created[0][0],a.ac);assert.equal(a.created[0][1],a.out);
 a.frames(19);assert.equal(a.starts.length,1);
 a.frames(41);assert.deepEqual(a.starts,[4,5,6,8]);
 up(g.c);assert.equal(a.releases.at(-1),a.ac.currentTime);
 a.frames(36);assert.equal(a.starts.length,4);
 for(let i=0;i<3;i++){
  down(g.c);up(g.c);
  const release=a.releases.at(-1);
  assert.ok(release>a.ac.currentTime&&release<=a.ac.currentTime+.1);
  a.frames(3);
 }
 assert.equal(a.starts.length,7);
 assert.notEqual(a.starts[4],a.starts[5]);
 assert.equal(a.created.length,1);
 g.c.finish(false);await g.result;
 assert.equal(a.ends.length,1);
});
test('空白鍵、指標、失焦與失敗重試正確收氣，靜音不會跳過小鎮音效管線',async()=>{
 const g=start(false,true),a=listen(g);
 a.mute(true);g.key('keydown');a.frames(21);assert.equal(a.created.length,0);
 a.mute(false);a.frames(20);assert.equal(a.created.length,1);
 g.key('keydown',true);down(g.c);up(g.c);assert.equal(a.releases.length,0);
 g.window.fire('blur');assert.equal(a.releases.length,1);
 a.frames(120);assert.equal(a.starts.length,1);
 g.key('keyup');down(g.c);g.c.up({type:'pointercancel',pointerId:1});assert.equal(a.releases.length,2);
 down(g.c);a.frames(240);assert.equal(g.H.brush.st.phase,'failed');assert.equal(a.releases.length,3);
 const n=a.starts.length;a.frames(60);assert.equal(a.starts.length,n);
 down(g.c);assert.equal(a.starts.at(-1),4);assert.equal(a.created.length,1);
 g.c.finish(false);await g.result;assert.equal(a.ends.length,1);
});
test('過關收起吹奏的聲部，四根竹子的原合奏與對話接續，無音訊支援時仍可通關',async()=>{
 const g=start(false,false,true),a=listen(g);
 await new Promise(resolve=>setImmediate(resolve));
 follow(g,1800);
 assert.ok(g.H.brush.st.done);assert.equal(a.ends.length,1);
 assert.equal(g.tones.length,0);
 await g.result;
 assert.ok(g.tones.length>8);assert.match(g.dialogue[1].join(''),/慢半拍/);
 assert.equal(a.ends.length,1);
 const silent=start();listen(silent);silent.G.ear=()=>{throw Error('無法開啟音訊')};
 follow(silent,1800);assert.equal(await silent.result,true);
});
