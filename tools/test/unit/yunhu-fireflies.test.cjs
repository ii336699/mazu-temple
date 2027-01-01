// node tools/test/unit/yunhu-fireflies.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const base=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(base,'lib/three128a.js'));
const read=f=>fs.readFileSync(path.join(base,'three-maps',f),'utf8');
const src=read('cloudlake.js');
function part(start,end,text=src){
  const a=text.indexOf(start),b=text.indexOf(end,a);
  assert.ok(a>=0&&b>a,start);
  return text.slice(a,b);
}
function lake(phone=false){
  const root=new T.Group(),fineLayer=[],skyTime={value:0},hour50={value:new T.Vector2(1,0)};
  const window={MZ_PHONE:phone,navigator:{},LakeClock:()=>0};
  const surface=(x,z)=>Math.hypot(x+12,z+24)<7?3:-2;
  const env={T,root,fineLayer,skyTime,hour50,window,surface,previewSun:null,previewAmbient:null,
    rim:{},paper:{},rice46:{},warm50:{color:new T.Color()},glow50:{uniforms:{power50:{}}},
    floorLight:{uniforms:{power50:{}}},sunDir:new T.Vector3(),attached:true,lastTick50:-1,
    phase50:0,mode50:1,elapsed50:0,picked50:false};
  const api=vm.runInNewContext([
    part('const mix=(a,b,t)=>','let rs='),
    part('const cx=-4,cz=','const sunDir='),
    part('function lakeR(','const walks47='),
    part('const shoreX=','const mountainData='),
    part('const dockLine=','const rope='),
    part('function way46(','function deck46('),
    part('function onBridge46(','function dockDeck('),
    part('const ua=window.navigator','const windTex='),
    part('function clock50(','const skym='),
    part('const lakeFireflies=','const landmarks='),
    part('function release(target)','function setSpawn()',read('walker.js')),
    '({lakeR,waterY,way46,dockInfo,clock50,lightFireflies,release})'
  ].join('\n'),env);
  return {...api,root,skyTime,window,fineLayer,surface,points:root.children[0]};
}
test('天色從白晝經黃昏入夜，湖面流螢隨主時鐘和劇情亮滅',()=>{
  const {points,skyTime,clock50,lightFireflies,window}=lake();
  const tick=()=>{skyTime.value+=.1;clock50(.1);lightFireflies();return points.visible};
  assert.equal(tick(),false);
  window.LakeClock=()=>1;
  for(let i=0;i<60;i++)assert.equal(tick(),false);
  window.LakeClock=()=>2;
  let partial=false;
  for(let i=0;i<60;i++){
    tick();const a=points.material.uniforms.brightness.value;
    if(a>0&&a<1)partial=true;
  }
  assert.ok(partial&&points.visible);
  assert.equal(points.material.uniforms.time,skyTime);
  window.LakeFilmSky=0;assert.equal(tick(),false);
  window.LakeFilmSky=2;assert.equal(tick(),true);
  window.LakeFilmSky=1;assert.equal(tick(),false);
});
test('光點分布在水上，留出渡口、塔與曲橋的位置，岸邊也看得到',()=>{
  const {points,lakeR,dockInfo,waterY,way46,surface}=lake();
  const pos=points.geometry.attributes.position,seed=points.geometry.attributes.flutter;
  const quarters=[0,0,0,0],phases=new Set();
  let rim=0,nearDock=0;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=lakeR(x,z);
    assert.ok(r<1&&y>waterY+.2&&y<waterY+1.5&&surface(x,z)<waterY);
    assert.ok(Math.hypot(x-2,z+9)>8&&dockInfo(x,z)[0]>2);
    if(x>9&&x<39)assert.ok(Math.abs(z-way46(x))>2);
    if(r>.75)rim++;
    if(Math.hypot(x+1.82,z-32.4)<12)nearDock++;
    phases.add(seed.getX(i));quarters[Number(x>-4)+2*Number(z>-13)]++;
  }
  assert.ok(nearDock>10&&rim>pos.count*.25&&quarters.every(n=>n>20));
  assert.ok(phases.size>pos.count*.9);
});
test('單批繪製、手機減量、不重畫倒影，離開地圖時釋放材質與幾何',()=>{
  const big=lake(),small=lake(true);
  assert.ok(small.points.geometry.attributes.position.count<=big.points.geometry.attributes.position.count/2);
  for(const {root,points,fineLayer,release,lightFireflies,window,clock50} of [big,small]){
    assert.equal(root.children.length,1);assert.ok(points.isPoints&&fineLayer.includes(points));
    assert.equal(points.material.depthWrite,false);assert.equal(points.material.depthTest,true);
    const pos=points.geometry.attributes.position,version=pos.version;
    window.LakeFilmSky=2;clock50(.016);
    for(let i=0;i<90;i++)lightFireflies({getPixelRatio:()=>3});
    assert.equal(pos.version,version);
    assert.ok(points.material.uniforms.pixelScale.value<=(window.MZ_PHONE?1.5:2));
    let disposed=0;
    for(const item of [points.geometry,points.material])item.addEventListener('dispose',()=>disposed++);
    release(root);assert.equal(disposed,2);
  }
});
test('夜間有獨飛的流螢，也有同方向聚散、各自明滅的螢群，直式畫面在渡口看得到',()=>{
  for(const mobile of [false,true]){
    const {points}=lake(mobile),{swarm,position,flutter}=points.geometry.attributes;
    const groups=new Map();let solo=0,close=0;
    for(let i=0;i<position.count;i++){
      const phase=swarm.getZ(i);
      if(phase<0){solo++;continue}
      const x=position.getX(i)-swarm.getX(i),z=position.getZ(i)-swarm.getY(i);
      const g=groups.get(phase)||{x,z,pulse:new Set()};
      assert.ok(Math.hypot(g.x-x,g.z-z)<.001);
      g.pulse.add(flutter.getX(i));groups.set(phase,g);
      if(Math.abs(x+1.82)<3&&z>18&&z<28)close++;
    }
    assert.ok(solo>position.count*.18&&solo<position.count*.5);
    assert.ok([...groups.values()].filter(g=>g.pulse.size>=5).length>=12);
    assert.ok(close>8);
  }
});
