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
  const window=events(),el=events(),title={},tip={},dot={style:{}};
  const panel={classList:{toggle:noop},querySelector:q=>({strong:title,small:tip,i:dot}[q])};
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
  return {H,c,window,document,key,tick,options,zhu,scene,result,tones,panel,tip,title,dot,dialogue,kid,dizi};
}
for(const tall of [false,true]){
 test('吹笛人支線，短按續吹、長按放開，畫面任一處都能操作 '+(tall?'直式':'橫式'),async()=>{
  const {c,H,tick,title,panel,scene,zhu,options,window,document,result}=start(tall);
  assert.match(options.how.join(''),/空白鍵/);assert.match(options.how.join(''),/綠色區域/);
  assert.equal(scene.children.length,4);
  for(let at=0;at<4;at++){
   c.down({pointerId:1});tick(15);c.up({pointerId:1});const partial=H.brush.st.air;
   assert.ok(partial>0);assert.equal(H.brush.st.at,at);tick(45);assert.equal(H.brush.st.air,partial);
   c.down({pointerId:1});tick(140);assert.equal(title.textContent,'現在放開');
   assert.equal(H.brush.st.at,at);c.up({pointerId:1});assert.equal(H.brush.st.at,at+1);
  }
  assert.ok(panel.hidden);assert.equal(await result,true);
  assert.deepEqual([zhu.x,zhu.z,zhu.face],[10,-10,.3]);
  assert.equal(window.count()+document.count()+c.el.count(),0);
 });
}
test('空白鍵開始教學，持續按鍵及同時觸控不會重複計分',async()=>{
 const {H,c,key,tick,panel,result}=start(false,true);
 assert.ok(panel.hidden);key('keydown');await Promise.resolve();assert.ok(!panel.hidden);
 for(let n=1;n<=4;n++){
  tick(90);key('keydown',true);c.down({pointerId:3});c.up({pointerId:3});
  assert.equal(H.brush.st.at,n-1);key('keyup');assert.equal(H.brush.st.at,n);
  if(n<4)key('keydown');
 }
 assert.equal(await result,true);
});
test('手勢取消、切到背景、離開支線都不誤判，不留下鍵盤事件',async()=>{
 const {window,document,H,c,tick,key,result}=start();
 c.down({pointerId:6});tick(80);c.up({pointerId:6,type:'pointercancel'});
 assert.equal(H.brush.st.at,0);assert.equal(H.brush.st.held,false);
 c.down({pointerId:8});c.el.fire('lostpointercapture',{pointerId:8});assert.equal(H.brush.st.held,false);
 key('keydown');tick(80);window.fire('blur');key('keyup');assert.equal(H.brush.st.at,0);
 key('keydown');document.fire('visibilitychange');assert.equal(H.brush.st.held,false);
 c.finish(false);assert.equal(await result,false);assert.equal(window.count()+document.count()+c.el.count(),0);
});
test('初次與重玩使用同一套氣息引導，自由吹奏仍走原介面',async()=>{
 const lake=src('lake');
 assert.match(lake,/must\(await SG\.bambooBreath\(id,/);assert.match(lake,/cl_s07:id=>SG\.bambooBreath\(id\)/);
 assert.match(lake,/吹青竹笛.+FLU\.play\(\)/);
 const {H,tick,result}=start();H.brush.auto();tick(330);assert.equal(await result,true);
});
test('實際支線吹四口氣後播放原合奏，接回小盞對話與同行狀態',async()=>{
 const {H,c,tick,dialogue,kid,dizi,result,tones}=start(false,false,true);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(dialogue.length,1);assert.equal(kid.follow,false);
 for(let i=0;i<4;i++){c.down({pointerId:1});tick(70);c.up({pointerId:1})}
 assert.ok(H.brush.st.done);await result;
 assert.ok(tones.length>8);assert.equal(dialogue.length,2);assert.match(dialogue[1].join(''),/慢半拍/);
 assert.equal(kid.follow,true);assert.deepEqual(dizi,{x:2,z:3,face:1});
});
