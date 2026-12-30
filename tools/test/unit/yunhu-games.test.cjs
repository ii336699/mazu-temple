// node tools/test/unit/yunhu-games.test.cjs [path to public directory]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,'three-maps',file),'utf8');
function section(src,from,to){
 const a=src.indexOf(from),b=src.indexOf(to,a);
 assert.ok(a>=0&&b>a,from);
 return src.slice(a,b);
}
const lake=read('lake.js'),scrolls=read('scrolls.js');
function steer(){
 const env={sin:Math.sin,cos:Math.cos,hypot:Math.hypot,clamp:v=>Math.max(0,Math.min(1,v)),mix:(a,b,t)=>a+(b-a)*t};
 vm.runInNewContext('let effort=0;'+section(scrolls,'let rowX=','function update(t,dt,camera,renderer)'),env);
 return env.steerBoat;
}
test('Taiye boat and oars steer into actual travel, independent of camera yaw',()=>{
 const row=steer();
 let yaw=row(0,19,0,1/60);
 for(let i=1;i<=60;i++)yaw=row(i/30,19,0,1/60);
 assert.ok(Math.abs(yaw-Math.PI/2)<.001);
 for(let i=1;i<=60;i++)yaw=row(2,19,-2,1/60);
 assert.ok(Math.abs(yaw-Math.PI/2)<.001);
 for(let i=1;i<=60;i++)yaw=row(2-i/30,19,-2,1/60);
 assert.ok(Math.abs(Math.sin(yaw)+1)<.001);
 assert.equal(row(10,-19,.86,1/60),.86,'teleport resets heading');
});
test('Short turn across the ±π seam and consistent steering across frame rates',()=>{
 const all=[];
 for(const hz of [30,60,120]){
  const row=steer();row(0,0,Math.PI-.03,1/hz);
  let yaw;
  for(let i=1;i<=hz/10;i++){
   yaw=row(-.12*i/hz,4*i/hz,0,1/hz);
   assert.ok(Math.cos(yaw)<-.995);
  }
  all.push(Math.sin(yaw));
 }
 assert.ok(Math.max(...all)-Math.min(...all)<1e-6);
});
function game(abortAt){
 let at=0,digit='',progress=1,opacity=0;
 const digits=[],moves=[],mask={style:{get opacity(){return opacity},set opacity(v){opacity=v}},querySelector(){return {set textContent(n){digit=String(n);digits.push(digit)}}},replaceChildren(){digit=''}};
 const ui={classList:new Set()};ui.classList.remove=ui.classList.delete.bind(ui.classList);
 const kid={G:{userData:{},rotation:{},position:{set(...p){moves.push({p,digit,opacity,frame:at})}}}};
 const H={lock:false},S={part:{hide:progress}};
 const ctx={H,S,ui,run:2,DEN:Array(6),locked:false,quick:false,fading:0,atan2:Math.atan2,
   X:{x:-4,z:10,zone:{ground:()=>1}},$:()=>mask,G:{tone(){}},PL:{hiss(){}},
   wait:async()=>{if(digit===abortAt){ctx.run++;ctx.clearCount();H.lock=false}},
   requestAnimationFrame(fn){at++;fn()},alive(id){if(id!==ctx.run)throw Error('cancelled')}};
 vm.runInNewContext(section(lake,'function clearCount()','async function seek(id)'),ctx);
 return {ctx,digits,moves,kid,mask,run:()=>ctx.countToFive(2,1,kid,[6,8])};
}
test('Hide-and-seek moves Xiao Zhan only after 5…1 behind an opaque frame',async()=>{
 const {ctx,digits,moves,run,mask}=game();
 await run();
 assert.deepEqual(digits,['5','4','3','2','1']);
 assert.deepEqual(moves,[{p:[6,.79,8],digit:'1',opacity:1,frame:2}]);
 assert.equal(mask.style.opacity,0);assert.equal(ctx.H.lock,false);assert.equal(ctx.fading,0);
 assert.doesNotMatch(lake,/從十(?:開始)?倒數/);
});
test('Aborting the count cannot move the child, advance the round or keep the cover',async()=>{
 const {ctx,digits,moves,run,mask}=game('3');
 await assert.rejects(run,/cancelled/);
 assert.deepEqual(digits,['5','4','3']);assert.deepEqual(moves,[]);
 assert.equal(ctx.S.part.hide,1);assert.equal(mask.style.opacity,0);
 assert.equal(ctx.H.lock,false);assert.equal(ctx.fading,0);
});
