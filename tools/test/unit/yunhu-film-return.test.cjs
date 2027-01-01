// node tools/test/unit/yunhu-film-return.test.cjs [public directory]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=f=>fs.readFileSync(path.join(root,'three-maps',f),'utf8');
const src=read('lake.js'),player=read('film/xiangban/player.js');
function part(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i);
 assert.ok(i>=0&&j>i,a);
 return s.slice(i,j);
}
// Exercise the quest and the actual player close path. The film itself is silent
// and simulated. A stale sled pose becomes visible if the dialog closes early.
function stage(reason,home=false){
 const trace=[],ABORT=Symbol(),H={},S={part:{home}},pose={},kid={
  G:{userData:pose,rotation:{},position:{set(){}}},x:0,z:0
 };
 const c=vm.createContext({
  ABORT,H,S,kid,window:{},document:{hidden:false},X:{x:0,z:0,zone:{ground:()=>1}},
  autoStart:true,quick:false,zoneId:'cloudlake',run:1,hypot:Math.hypot,GATE:{kid:[0,0]},
  SLED:{load(){}},filmReady(){},save(){},wait(){},say(){},reach(){},noYeye(){},putYeye(){},
  alive(id){if(id!==c.run)throw ABORT},faceMe(){kid.face=2},kidBack(){kid.follow=true;kid.G.visible=true},
  console,comeHome(){
   H.cam={};pose.sit=1;kid.gone=false;
   return ()=>{if(pose.sit){trace.push('off');pose.sit=0;H.cam=null}};
  },
  prize(){trace.push('prize')},
  requestAnimationFrame(fn){
   assert.ok(!H.film&&!H.cam&&!pose.sit&&kid.follow&&kid.G.visible);
   trace.push('draw');vm.runInContext("homeFrames++",c);fn();
  },
  clearTimeout,clearInterval,matchMedia:()=>({matches:true}),valid:()=>c.run===1,
  guarded:fn=>fn(),closed:false,poll:null,timer:null,observer:null,signal:null,abort(){},late:null,
  share:null,child:null,previous:true,sound:null,story:null,focused:null,current:{},frame:{},
  host:{style:{},open:true,close(){trace.push('closed')},remove(){}},
  finish:result=>{c.result=result}
 });
 c.window.removeEventListener=()=>{};
 c.play=async options=>{
  c.options=options;trace.push('play');
  if(reason==='aborted')c.run++;
  await c.close(reason);await c.close(reason);
  return c.result;
 };
 const step=part(src,"{q:4,k:'film'",'];\n/* 播放《如影隨行》');
 const show=part(src,'let homeFrames=','/* 一群人').replace(/await import\([^)]+\)/,'({play:globalThis.play})');
 vm.runInContext(part(player,'async function close(reason)','const abort =')+show+
   '\nthis.step=('+step+');',c);
 return {c,trace,ABORT};
}
for(const reason of ['ended','skipped']){
 test(reason+'：首播在播放器關閉前卸下雪橇、更新站姿和鏡頭，獎勵只領一次',async()=>{
  const {c,trace}=stage(reason);
  await c.step.run(1);
  assert.deepEqual(trace,['play','off','draw','draw','closed','prize']);
  assert.equal(c.S.part.home,1);
 });
}
test('已有回家進度可接續，任務簿重播不改角色、不發獎',async()=>{
 const {c,trace}=stage('ended',true);
 await c.step.run(1);
 assert.deepEqual(trace,['play','draw','draw','closed','prize']);
 const replay=stage('ended');
 assert.ok(await replay.c.showFilm(1));
 assert.deepEqual(replay.trace,['play','closed']);
});
test('取消、載入失敗或切換地圖不領獎、不留下坐姿',async()=>{
 for(const reason of ['deferred','error','aborted']){
  const {c,trace,ABORT}=stage(reason);
  await assert.rejects(c.step.run(1),e=>e===ABORT);
  assert.ok(!c.H.cam&&!c.H.film&&!c.kid.G.userData.sit);
  assert.ok(!trace.includes('prize'));
  if(reason==='aborted')assert.ok(!trace.includes('draw'));
 }
});
