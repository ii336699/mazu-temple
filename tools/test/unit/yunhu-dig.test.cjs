// node tools/test/unit/yunhu-dig.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8'),html=read('index.html');
function section(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>-1&&j>i,'找不到 '+a);
  return html.slice(i,j);
}
const src=section('const DIGS=[ /* id, name','const DIG_BY=')+
 section('const DIG_DAY=','/* ===== 🎉 活動')+section('function evDigDrops()','/* 主委：活動控制台');
const T0=require(path.join(root,'lib/three128a.js'));
const T={...T0,TextureLoader:class{load(){return new T.Texture()}}};
const noop=()=>{};
function stage(){
  const draws=[],timers=[],state={energy:10,inv:{},stats:[],sh:{u:5},dgD:21,dgN:2};
  const document={getElementById:()=>null,createElement:()=>({style:{},classList:{add:noop},remove:noop}),body:{appendChild:c=>draws.push(c)}};
  const scene=new T.Scene(),meAv={root:new T.Group(),pos:new T.Vector2(6005,50),target:new T.Vector2()};
  const MZ_YH={on:true,id:'cloudlake',ox:6000,walk:(x,z)=>x>5800,ground:(x,z)=>x>5800?4:NaN};
  const c={console,T,scene,document,meAv,MZ_YH,MZ_REGX:{k:'cloudlake'},YUNHU_EMBED:{},L:{},UI_FONT:'sans-serif',
    Math:Object.create(Math),me:{},ISL:{},TOWNX:{on:true},busy:()=>false,F:null,EVT:{drops:[]},WINTER:{on:false},
    save:noop,profSave:noop,toast:noop,bugPuff:noop,rodDispose:noop,tone:noop,navigator:{},
    FXTX:()=>new T.Texture(),cvs0:()=>({}),today:()=>21,LF:()=>state,enHas:n=>state.energy>=n,enPay:n=>(state.energy-=n,true),
    giAdd:(id,n)=>state.inv[id]=(state.inv[id]||0)+n,statInc:key=>state.stats.push(key),HillDig57:{parts:[],lures:[]},
    field39:()=>({active:()=>true}),bugWalk:x=>x<5000,bugGround:()=>2,setTimeout:(fn,t)=>timers.push([fn,t])};
  c.window=c;c.Math.random=()=>.24;
  vm.runInNewContext(read('three-maps/lakewild/data.js'),c);
  Object.assign(c.YunhuWild,{parts:[],free:()=>true,water:()=>null,W:{q:{d:[],sh:0}}});
  const {DG,tick,start}=vm.runInNewContext(src+'\n;({DG,tick:digTick,start:digStart})',c);
  tick(0);
  function approach(){
    tick(20.01);const o=DG.list[0];assert.ok(o,'雲湖等待 20 秒後應生成小鎮裂縫');
    meAv.pos.set(o.x,o.z-1);tick(.01);assert.equal(DG.chip.hidden,false);return o;
  }
  return {c,DG,tick,start,state,draws,timers,approach};
}
test('雲湖使用小鎮的時鐘、世界座標及裂縫，水邊、陡坡和不可通行的地面不生洞',()=>{
  const {c,DG,tick}=stage();
  assert.equal(DG.area57,'cloudlake');tick(19);assert.equal(DG.list.length,0);tick(1.01);
  const o=DG.list[0];assert.ok(o.lake);assert.equal(o.gy,4);assert.ok(o.x>6000&&o.z>0);
  assert.equal(o.m.parent,c.scene);assert.equal(o.gl.parent,c.scene);
  for(const setup of [c=>c.YunhuWild.water=x=>x<100?.5:null,c=>c.MZ_YH.ground=x=>x,c=>c.MZ_YH.digSoil=()=>false,c=>c.MZ_YH.walk=()=>false]){
    const s=stage();setup(s.c);s.tick(21);assert.equal(s.DG.list.length,0);
  }
});
test('連點只挖一次，三鏟後體力、鏟次、每日次數、背包及雲湖圖鑑各自只結算一次',()=>{
  const {c,DG,tick,state,approach,draws,timers}=stage(),o=approach();
  o.force='bi';DG.chip.onclick();DG.chip.onclick();tick(1.12);
  assert.equal(DG.act.hits,2);assert.equal(state.energy,7);assert.equal(state.inv['dig:bi'],undefined);
  tick(.55);assert.equal(DG.act,null);assert.equal(state.sh.u,4);assert.equal(state.dgN,3);
  assert.equal(state.inv['dig:bi'],1);assert.deepEqual(state.stats,['digN']);assert.equal(state.yd.bi[0],1);
  assert.deepEqual(c.YunhuWild.W.q,{d:[],sh:0});assert.equal(DG.list.length,0);assert.equal(o.m.parent,null);
  timers.find(([,t])=>t===900)[0]();assert.match(draws.at(-1).innerHTML,/玉璧/);
  tick(1.2);assert.equal(DG.pop,null);
});
test('沿用完整小鎮獎池，非雲湖收藏不寫入雲湖圖鑑',()=>{
  const {DG,tick,state,approach}=stage();
  approach().force='sock';DG.chip.onclick();tick(1.67);
  assert.equal(state.inv['dig:sock'],1);assert.equal(state.yd?.sock,undefined);
});
test('對話、地圖、釣魚、離開範圍、缺鏟、缺體力與用完次數皆不可挖',()=>{
  for(const block of [s=>s.c.MZ_YHBUSY=true,s=>s.c.MZ_YHTALK=true,s=>s.c.YunhuWild.free=()=>false,
    s=>s.c.YunhuWild.fishing=()=>true,s=>s.c.document.getElementById=()=>({}),s=>s.c.meAv.pos.x+=5,
    s=>s.state.sh.u=0,s=>s.state.energy=2,s=>s.state.dgN=15]){
    const s=stage();s.approach();block(s);const before=s.state.energy;s.start();
    assert.equal(s.DG.act,null);assert.equal(s.state.energy,before);
  }
});
test('離開雲湖清除裂縫、工具與按鈕，切入小鎮、丘陵仍按原地形生成',()=>{
  const {c,DG,tick,start,approach}=stage(),o=approach();start();tick(.2);
  const sv=DG.act.sv;c.MZ_YH.id='shuge';tick(.02);
  assert.equal(DG.act,null);assert.equal(sv.parent,null);assert.equal(DG.list.length,0);
  assert.equal(o.gl.parent,null);assert.equal(DG.chip.hidden,true);
  c.MZ_YH.on=false;c.MZ_REGX.k=null;c.meAv.pos.set(0,-100);tick(21);
  assert.equal(DG.area57,'town');assert.equal(DG.list[0].gy,2);assert.ok(!DG.list[0].lake);
  c.MZ_REGX.k='moon';c.meAv.pos.set(3000,80);tick(.1);
  assert.equal(DG.area57,'moon');assert.ok(DG.list[0].hill57);
});
test('雲湖保留村民提示，沒有第二個裂縫按鈕或獨立計數流程',()=>{
  const {c}=stage();
  vm.runInNewContext(read('three-maps/lakewild/dig.js'),c);
  assert.equal(c.YunhuWild.parts.length,0);assert.match(c.YunhuWild.news('行腳僧').join(''),/裂縫/);
});
test('湖邊找不到平地時三秒後重試，找到後回到小鎮正常排程',()=>{
  const {c,DG,tick}=stage();
  c.YunhuWild.water=()=>.5;tick(20.01);
  assert.equal(DG.list.length,0);assert.equal(DG.t,3);
  c.YunhuWild.water=()=>null;tick(2.9);assert.equal(DG.list.length,0);
  tick(.11);assert.equal(DG.list.length,1);assert.ok(DG.t>=90&&DG.t<=150);
});
test('活動地洞的固定座標不合法時只試一次，合法位置依舊能挖',()=>{
  const {c,DG,tick}=stage();
  c.EVT.drops=[{id:'lake',k:'dig',until:Date.now()+120000,x:6005,z:50}];
  let calls=0;c.MZ_YH.walk=()=>{calls++;return false};tick(.01);
  assert.equal(calls,1);assert.equal(DG.list.length,0);
  c.MZ_YH.walk=()=>true;tick(.01);assert.equal(DG.list.length,1);
  assert.equal(DG.list[0].ev,'lake');assert.equal(DG.chip.hidden,false);
});
test('獎勵入袋後換地圖，延遲卡片不跳到下一張地圖',()=>{
  const {c,DG,tick,approach,draws,state,timers}=stage();
  approach().force='bi';DG.chip.onclick();tick(1.67);
  c.MZ_YH.id='shuge';tick(.02);
  timers.find(([,t])=>t===900)[0]();assert.equal(draws.some(d=>d.className==='bug-card'),false);
  assert.equal(state.inv['dig:bi'],1);assert.equal(DG.pop,null);
});
test('附近可挖時優先從鏡頭前方選點，裂縫順著雲湖的緩坡貼地',()=>{
  const {c,DG,tick}=stage();
  c.camera=new T.PerspectiveCamera(55,1,.15,100);
  c.MZ_YH.ground=(x,z)=>4+.52*(x-6005)+.08*(z-50);
  tick(20.1);
  const o=DG.list[0];
  assert.ok(o&&o.z<50&&Math.abs(o.x-6005)<2);
  assert.ok(Math.hypot(o.x-6005,o.z-50)<11);
  const points=o.m.geometry.getAttribute('position');
  assert.ok(points.count>4);
  for(let i=0;i<points.count;i++){
    const h=c.MZ_YH.ground(o.x+points.getX(i),o.z+points.getZ(i));
    assert.ok(Math.abs(o.m.position.y+points.getY(i)-h-.04)<.00001);
  }
  assert.ok(DG.t>=90&&DG.t<=150);
});
test('雲湖附近只有水面、斷層或斜向陡坡時不放裂縫',()=>{
  for(const ground of [(x,z)=>x*.5+z*.5,(x,z)=>Math.floor(x*2)]){
    const {c,DG,tick}=stage();
    c.MZ_YH.ground=ground;tick(20.1);
    assert.equal(DG.list.length,0);assert.equal(DG.t,3);
  }
});
test('同一片岸草只在地洞出現時壓低，重疊時等兩洞移除才完全恢復',()=>{
  const src=read('three-maps/cloudlake.js');
  const foot=new T.InstancedBufferAttribute(new Float32Array([2,1,3,1, 5,1,3,1]),4);
  const land=new T.InstancedBufferAttribute(new Float32Array([0,0,1,1, 0,0,1,1]),4);
  const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
  const {digMeadow,partGrass}=vm.runInNewContext(src.slice(src.indexOf('const digMeadow='),src.indexOf('// Ink meadow.'))+';({digMeadow,partGrass})',{smooth});
  const cover=new Map(),scene=new T.Scene(),a=new T.Mesh(),b=new T.Mesh();
  scene.add(a,b);digMeadow.push({X:0,Z:0,foot,land,cover});
  partGrass(2,3,a);partGrass(2.3,3,b);
  assert.equal(land.getZ(0),0);assert.equal(land.getZ(1),1);
  scene.remove(b);assert.equal(land.getZ(0),0);
  scene.remove(a);assert.equal(land.getZ(0),1);assert.equal(cover.size,0);
});
