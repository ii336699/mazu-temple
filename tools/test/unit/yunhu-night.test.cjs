// node tools/test/unit/yunhu-night.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const read=f=>fs.readFileSync(path.join(root,'three-maps',f),'utf8');
const view=read('cloudlake.js'),clock=read('lakewild/clock.js'),src=read('lake.js');
function block(from,to){
 const a=view.indexOf(from),b=view.indexOf(to,a);
 assert.ok(a>=0&&b>a,from);
 return view.slice(a,b)
}
function stage(time=''){
 const noop=()=>{},el=()=>({children:[],style:{},setAttribute:noop,append(o){this.children.push(o)}});
 const label=el(),document={getElementById:()=>null,querySelector:()=>null,createElement:()=>label};
 const S={main:16,part:{}},H={};let now=1e6;
 const main=src.slice(src.indexOf('const MAIN=['),src.indexOf('/* 播放《'));
 const sky=src.slice(src.indexOf('const AFTERNOON='),src.indexOf('const asleep='));
 const MAIN=vm.runInNewContext(sky+main+';MAIN',{S,H,P:{},GATE:{},teaHint:'',min:Math.min,max:Math.max,
 Date:{now:()=>now},promised:()=>false});
 const X={scene:new T.Scene(),x:-17,z:81},ST={MAIN,S,H,cast:{byName:()=>null},busy:false};
 const Y={X,ST,H,parts:[],tod:.1,toast:noop},window={YunhuWild:Y};
 const skyTime={value:0},hour50={value:new T.Vector2()},flies={material:{uniforms:{brightness:{},pixelScale:{}}}};
 const env={window,document,T,location:{search:'?time='+time},URLSearchParams,skyTime,hour50,
   previewSun:null,previewAmbient:null,sunDir:new T.Vector3(),rim:{},paper:{},rice46:{},warm50:{color:new T.Color()},
   glow50:{uniforms:{power50:{}}},floorLight:{uniforms:{power50:{}}},lakeFireflies:flies,smallWater:false};
 vm.runInNewContext(clock,env);
 const render=()=>vm.runInNewContext([
   '(()=>{',block('const mix=(a,b,t)=>','let rs='),
   block('const chosen=','const skym='),block('function lightFireflies(','const landmarks='),
   'return {phases50,clock50,lightFireflies}})()'
 ].join('\n'),env);
 const ctrl=Y.parts[0];
 let g;
 function enter(){g=render();ctrl.enter()}
 function tick(n=1){
  for(let i=0;i<n;i++){skyTime.value+=.05;ctrl.frame(.05,true);g.clock50(.05);g.lightFireflies()}
 }
 function night(){
  assert.equal(window.LakePhase,2);assert.equal(Y.slot(),3);assert.equal(Y.night(),1);
  assert.equal(Y.isOut({t:'3'}),true);assert.equal(Y.isOut({t:'1'}),false);
  assert.equal(flies.visible,true);assert.equal(flies.material.uniforms.brightness.value,1);
 }
 return {window,Y,S,H,ST,X,flies,enter,label,at:t=>{now=1e6+t*1000},leave:ctrl.leave,tick,night,select:i=>g.phases50.children[i].onclick()}
}
test('首次入湖至四君子合唱都在上午，回塔重進和手動選夜也不能跳到晚上',()=>{
 const g=stage('night');g.Y.tod=.7;
 for(let i=0;i<15;i++){
  g.S.main=i;g.enter();g.tick();
  assert.equal(g.window.LakePhase,0);assert.equal(g.Y.slot(),1);assert.equal(g.flies.visible,false);
  assert.equal(g.label.textContent,'上午');g.leave()
 }
});
test('四姊妹同行、找爺爺都在午後，支線期間太陽才逐漸落下，重進不重置',()=>{
 const g=stage('night');g.S.main=15;g.enter();g.tick();const afternoon=g.window.LakePhase;
 assert.ok(afternoon>0&&afternoon<.5);assert.equal(g.label.textContent,'下午');
 g.S.main=16;g.S.part.outing=1;g.tick();assert.equal(g.window.LakePhase,afternoon);
 g.S.main=17;g.S.part={night:1,sunsetAt:1e6};g.tick();assert.equal(g.window.LakePhase,afternoon);
 g.at(120);g.tick();const dusk=g.window.LakePhase;
 assert.ok(dusk>afternoon&&dusk<=1.1);assert.equal(g.Y.slot(),2);assert.equal(g.label.textContent,'黃昏');
 g.leave();g.enter();g.tick();assert.equal(g.window.LakePhase,dusk);
 g.at(240);g.tick();assert.ok(g.window.LakePhase<2);assert.equal(g.flies.visible,true);
 g.at(300);g.tick();g.night();assert.equal(g.label.textContent,'夜晚');
 for(const p of [.62,.9,.1,.37,.97]){
  g.Y.tod=p;g.H.goal=[98,23];g.H.lock=p>.5;g.ST.busy=p>.6;
  g.H.cam=p>.3?{}:null;g.H.brush=p<.3?{}:null;
  g.tick(120);g.night();
 }
});
test('從塔中與小鎮重進，第一幀的生態、天空及湖上螢火蟲一致，手動白天不覆蓋故事夜色',()=>{
 const g=stage('day');
 for(const main of [17,18,18]){
  g.S.main=main;g.enter();assert.equal(g.Y.slot(),3,'第一批魚和蟲已按夜間生成');
  g.tick();g.night();
  for(const i of [2,1,3,0]){g.select(i);g.tick(25);g.night()}
  g.leave()
 }
});
test('隔天晨光優先於手動夜色，離開這段後恢復玩家選擇，片尾仍可指定時段',()=>{
 const g=stage('night');g.S.main=18;g.enter();g.tick();g.night();
 g.S.main=19;g.tick();assert.equal(g.window.LakePhase,0);assert.equal(g.Y.slot(),1);assert.equal(g.flies.visible,false);
 g.S.main=20;g.tick(100);assert.ok(g.window.LakePhase>1.99);assert.equal(g.flies.visible,true);
 g.select(3);g.tick(100);assert.ok(g.window.LakePhase<.01);
 g.window.LakeFilmSky=1;g.tick();assert.equal(g.window.LakePhase,1)
});
