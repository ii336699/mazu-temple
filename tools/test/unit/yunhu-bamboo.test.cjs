// node tools/test/unit/yunhu-bamboo.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const src=fs.readFileSync(path.join(root,'three-maps/lakebamboo.js'),'utf8');
const noop=()=>{}, rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
async function stage(zh,tall=false,seed=1){
  const document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>noop}),remove:noop})};
  const window={},math=Object.create(Math);math.random=rng(seed);
  vm.runInNewContext(src,{document,window,performance,Math:math,Path2D:class{},setTimeout:noop});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera();
  const uniforms={lane:{value:new T.Vector4()},laneR:{value:new T.Vector2()},dusk:{value:0},shade:{value:0},lampP:{value:new T.Vector4()}};
  const H={},S={part:{zh}},X={camera,scene,zone:{ground:()=>0,uniforms}};
  const env={X,T,H,S,rng,G:new Proxy({},{get:()=>noop}),save:noop,cast:{list:[]},wait:async()=>{},put:()=>({G:new T.Group()}),remove:noop};
  const items=[],messages=[];
  let close;
  const c={over:new Promise(r=>close=r),begun:Promise.resolve(),el:{clientWidth:tall?390:1280,append:noop},t:0,span:tall?5.4:8,
    add(g,x,y,z){items.push(g);scene.add(g);g.position.set(x,y,z)},drop:g=>scene.remove(g),thump:noop,hint:noop,mid:m=>messages.push(m),
    finish:()=>{c.done=true;close()}};
  const PL={mk:(g,m)=>new T.Mesh(g,m),play:(_id,_opts,f)=>f(c),tall:()=>tall,oilLamp:()=>new T.Group(),ear:noop,hiss:noop,ringAt:noop};
  const B=window.LakeBamboo(env,PL);
  await B[zh<6?'tap':zh<12?'fan':'shadow'](1);
  const tick=frames=>{for(let i=0;i<frames;i++){c.t+=1/60;c.tick(1/60,c.t)}};
  const target=()=>items.find(g=>g.userData.sh?.k==='girl'||g.userData.dl===.55);
  const drag=(dx)=>{c.down({clientX:0,clientY:0});const e={clientX:dx*c.el.clientWidth/(c.span*.9),clientY:0};c.move(e);c.up(e)};
  return {c,S,H,messages,tick,target,drag,uniforms};
}
for(const tall of [true,false]){
 const view=tall?'portrait':'landscape';
 test(view+' — fan swaps once just after the delayed bend',async()=>{
  const {target,drag,tick}=await stage(10,tall),u=target().userData,first=u.i;
  drag(2);tick(52);assert.equal(u.i,first);assert.ok(u.u.lean.value.x>.1);
  tick(16);assert.equal(Math.abs(first-u.i),1);const moved=u.i;
  tick(100);assert.equal(u.i,moved);
 });
 for(const zh of [13,15])test(view+' — cloud in round '+(zh-11)+' moves the target exactly two slots on clearing',async()=>{
  const {c,tick,target,messages,uniforms}=await stage(zh,tall),u=target().userData;
  const start=u.i;
  tick(62);assert.ok(messages.includes('雲來了……'));assert.equal(u.i,start);
  tick(29);assert.ok(uniforms.shade.value>.95);assert.equal(u.i,start);
  tick(42);assert.equal(Math.abs(start-u.i),2);const after=u.i;
  tick(41);assert.equal(u.i,after);assert.ok(uniforms.shade.value<.02);
  c.finish();await Promise.resolve();assert.equal(uniforms.shade.value,0);
 });
 test(view+' — crossing the lamp triggers immediately, idling does not',async()=>{
  for(const seed of [1,7,27,55]){
   const {target,tick,drag,uniforms}=await stage(16,tall,seed),u=target().userData,first=u.i;
   tick(270);assert.equal(u.i,first);
   const diff=u.x-uniforms.lampP.value.x;
   drag(diff+Math.sign(diff)*.75);
   assert.equal(Math.abs(u.i-first),2);
   const next=u.i;tick(270);assert.equal(u.i,next);
   drag(-Math.sign(diff)*7);tick(90);
   const before=u.i;
   drag(u.x-uniforms.lampP.value.x);assert.equal(Math.abs(u.i-before),2);
  }
 });
}
test('all 18 rounds can finish and save in sequence',async()=>{
 for(const [start,end] of [[0,6],[6,12],[12,18]]){
  const {S,H,c}=await stage(start);
  await H.brush.auto();assert.ok(c.done);assert.equal(S.part.zh,end);
 }
});
