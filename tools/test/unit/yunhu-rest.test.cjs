// Exercise the live dawn step across side trips and local save reloads.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const src=fs.readFileSync(path.join(root,'three-maps/lake.js'),'utf8');
function cut(from,until){
 const a=src.indexOf(from),b=src.indexOf(until,a);
 assert.ok(a>=0&&b>a,from);
 return src.slice(a,b);
}
const MAIN=Array.from(src.matchAll(/\{q:\d,k:'(\w+)',(?:sky:\d,)?zone:/g),m=>({k:m[1]}));
const dawn=MAIN.findIndex(m=>m.k==='dawn'),midnight=Date.parse('2026-12-31T00:00:00+08:00');
function load(S){
 const log=[],clock={now:midnight-5000},noop=()=>{},pending=[];
 const env={S,MAIN,K:'小盞｜',Date:{now:()=>clock.now},floor:Math.floor,cast:{byName:()=>true},
  H:{},X:{x:10,z:10},kid:{G:{userData:{}}},quick:false,$:()=>({}),spot:()=>null,
  todo:()=>S.side.last?[]:[1],fade:async f=>f(),alive:noop,talk:async(id,lines)=>log.push(lines[0]),
  wait:()=>new Promise(resolve=>pending.push(resolve))};
 const js=cut('const today=','let S=')+cut('const teaHint=','async function callFromPath')+
   'const step='+cut("{q:3,k:'dawn',","/* 第二天先把小任務").trim().replace(/,$/,'')+
   ';({jump:sideCheckpoint,run:step.run,rest:waitingForMorning,hint:restHint,today})';
 return {...vm.runInNewContext(js,env),clock,pending,log};
}
test('跳到小任務仍保留明天見，舊進度與已解鎖的章節不被洗掉',()=>{
 assert.equal(dawn,17);
 assert.match(src,/if\(q\)\{keep=sideCheckpoint\(\)/);
 for(const main of [0,dawn-1,dawn,dawn+1,dawn+3,32]){
  const S={main,part:{wow:[1],tea:.5},side:{}},g=load(S);
  if(main>=dawn)S.part.eve=g.today()-(main>dawn?1:0);
  const before=JSON.stringify(S.part);S.part=g.jump();
  assert.equal(S.main,Math.max(main,dawn));
  if(main>=dawn)assert.equal(JSON.stringify(S.part),before);
  assert.equal(g.rest(),main<=dawn);
 }
});
test('最後一件完成後重登仍休息，台灣零點後才出現隔天對話',async()=>{
 const S={main:dawn,part:{},side:{}},g=load(S);
 S.part.eve=g.today();
 assert.match(g.hint(),/看看別人/);
 S.side.last=1;
 const h=load(JSON.parse(JSON.stringify(S)));
 assert.match(h.hint(),/明天再來/);
 const done=h.run(1);
 for(const t of [midnight-2000,midnight-1]){
  h.clock.now=t;h.pending.shift()();await new Promise(setImmediate);
  assert.equal(h.pending.length,1);assert.equal(h.log.length,0);
 }
 h.clock.now=midnight;h.pending.shift()();await done;
 assert.deepEqual(h.log,['（隔天。）']);assert.equal(h.rest(),false);
});
test('測試站明確選擇跨日仍可繼續',async()=>{
 const S={main:dawn,part:{wake:1},side:{}},g=load(S);S.part.eve=g.today();
 await g.run(1);assert.equal(g.pending.length,0);assert.deepEqual(g.log,['（隔天。）']);
});
