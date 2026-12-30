// node tools/test/unit/yunhu-cups.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const source=fs.readFileSync(path.join(root,'three-maps/lakeplay.js'),'utf8');
const noop=()=>{},turn=()=>new Promise(setImmediate);

async function game(width,height,part){
  const classList={add:noop,remove:noop},hint={classList},exit={},keys=new Set();
  const el={classList,clientWidth:width,clientHeight:height,setPointerCapture:noop,
    getBoundingClientRect:()=>({left:0,top:0,width,height}),
    querySelector:selector=>selector==='button'?exit:hint};
  const ctx=new Proxy({},{get:()=>()=>({addColorStop:noop})});
  const document={body:{classList},getElementById:()=>el,createElement:()=>({getContext:()=>ctx})};
  const window={},localStorage={getItem:()=>'{"五盞歸位":1}'};
  vm.runInNewContext(source,{window,document,localStorage,performance,Path2D:class{},requestAnimationFrame:noop,
    addEventListener:(type,fn)=>keys.add(fn),removeEventListener:(type,fn)=>keys.delete(fn)});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,width/height,.15,900),H={},saves=[];
  const play=window.LakePlay({T,H,X:{camera:cam},S:{part},G:{ear:noop,buzz:noop,tok:noop},
    cast:{list:[]},save:()=>saves.push(JSON.parse(JSON.stringify(part))),alive:noop,isRun:()=>true,
    addPoint:noop,drop:noop,wait:turn,fade:async f=>f(),extra(o,...p){o.position.set(...p);scene.add(o)}});
  const done=play.cups(1);
  await turn();
  const frame=n=>{for(let i=0;i<n;i++)H.cam.apply(1/60);cam.updateMatrixWorld()};
  frame(1);
  const {cu,goal}=H.brush;
  const pads=scene.children.filter(o=>o.children[0]?.geometry?.type==='CylinderGeometry'&&o.children[1]?.geometry?.type==='CircleGeometry');
  assert.equal(cu.length,5);assert.equal(pads.length,5);
  const state=()=>H.brush.st;
  const tap=(i,list=cu)=>{
    const o=list[i],v=o.getWorldPosition(new T.Vector3());
    v.y+=o.userData.top||0;v.project(cam);
    assert.ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.95&&Math.abs(v.z)<1,'杯子及杯墊在畫面內');
    const e={pointerId:1,target:el,clientX:width*(1+v.x)/2,clientY:height*(1-v.y)/2};
    el.onpointerdown(e);el.onpointerup(e);
  };
  const key=i=>keys.forEach(fn=>fn({key:String(i+1),preventDefault:noop,stopImmediatePropagation:noop}));
  const check=()=>{
    const map=o=>o.children.find(m=>m.material?.map)?.material.map;
    assert.equal(new Set(pads.map(map)).size,5);
    const {order}=state();
    for(let i=0;i<5;i++){
      assert.equal(map(cu[i]),map(pads[order[i]]),'杯蓋圖案跟著杯子移動');
      assert.equal(cu[i].position.x,pads[i].position.x,'杯子對齊正下方的杯墊');
    }
  };
  const finish=async expected=>{
    if(!expected)exit.onclick();else frame(130);
    await turn();
    assert.equal(H.brush,null);assert.equal(keys.size,0);assert.equal(scene.children.length,0);
    assert.equal(await done,expected);
  };
  return {goal,frame,state,tap,key,check,pads,finish,saves};
}

for(const [w,h,ph] of [[1280,720,0],[390,844,1],[844,390,2]]){
  test('五盞歸位：舊進度 '+ph+'，點杯蓋和杯墊配對 '+w+'×'+h,async()=>{
    const g=await game(w,h,{cup:ph}),wrong=()=>g.state().order.filter((v,i)=>v!==g.goal[i]).length;
    assert.equal(wrong(),5-ph);g.check();
    if(ph){g.tap(0);assert.equal(g.state().selected,-1,'已配好的位置不能再換')}
    while(wrong()){
      const before=wrong(),{order}=g.state(),i=order.findIndex((v,j)=>v!==g.goal[j]),j=order.indexOf(g.goal[i]);
      g.tap(i);assert.equal(g.state().selected,i);
      g.tap(j,g.pads);assert.ok(g.state().busy);
      g.key(0);g.frame(27);g.check();
      assert.ok(wrong()<before);
      if(wrong())assert.deepEqual(g.saves.at(-1).cupOrder,[...g.state().order]);
    }
    assert.equal(g.saves.at(-1).cupOrder,undefined);
    await g.finish(true);
  });
}

test('五盞歸位：任意交換可續玩，中途退出只保留換好的位置',async()=>{
  const g=await game(390,844,{cup:0,cupOrder:[0,0,0,1,2]});
  const expected=[...g.state().order];
  assert.equal(new Set(expected).size,5,'錯誤存檔會回到可解開的排列');
  g.key(0);g.key(0);assert.equal(g.state().selected,-1);
  g.key(0);g.key(1);g.frame(27);
  [expected[0],expected[1]]=[expected[1],expected[0]];
  assert.deepEqual(g.saves.at(-1).cupOrder,expected);
  g.key(1);g.key(2);g.frame(8);await g.finish(false);
  assert.equal(g.saves.length,1);
  const resumed=await game(390,844,g.saves[0]);
  assert.deepEqual([...resumed.state().order],expected);resumed.check();await resumed.finish(false);
});
