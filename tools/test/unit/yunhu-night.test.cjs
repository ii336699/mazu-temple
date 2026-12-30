// node tools/test/unit/yunhu-night.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const read=f=>fs.readFileSync(path.join(root,'three-maps',f),'utf8');
const view=read('cloudlake.js'),clock=read('lakewild/clock.js');
function block(from,to){
 const a=view.indexOf(from),b=view.indexOf(to,a);
 assert.ok(a>=0&&b>a,from);
 return view.slice(a,b)
}
function stage(time=''){
 const noop=()=>{},el=()=>({children:[],style:{},setAttribute:noop,append(o){this.children.push(o)}});
 const document={getElementById:()=>null,querySelector:()=>null,createElement:el};
 const S={main:16,part:{}},H={},MAIN=[];
 const step=(sky,lockSky)=>({zone:'cloudlake',at:()=>[59,-66],sky,lockSky});
 MAIN[16]=step(()=>S.part.outing?2:1,()=>!!S.part.outing);
 MAIN[17]=step(2,true);MAIN[18]=step(2,true);MAIN[19]=step(0,true);MAIN[20]=step();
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
 return {window,Y,S,H,ST,X,flies,enter,leave:ctrl.leave,tick,night,select:i=>g.phases50.children[i].onclick()}
}
test('茶亭告假才入夜，遠離主線或切換小任務都不讓天色跟著小鎮走',()=>{
 const g=stage();g.enter();g.tick(80);
 assert.ok(g.window.LakePhase<.01);
 g.S.part.outing=1;g.tick();g.night();
 g.S.main=17;g.S.part={};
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
