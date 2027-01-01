// Run both sides of the embedded trail camera without a GPU or a character save.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const test=require('node:test'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const text=file=>fs.readFileSync(path.join(root,file),'utf8');
function part(file,begin,end){
  const s=text(file),a=s.indexOf(begin),b=s.indexOf(end,a);
  assert.ok(a>=0&&b>a,file);return s.slice(a,b);
}
const host=part('three-maps/host.js','const ground=(x,z)=>','/* ---------- 人的燈');
const town='const CAMHIT={b:false,soft:false};'+part('index.html','function camLimit(from,to,out){','/* 跟著人走的鏡頭');
const {Vector3}=require(path.join(root,'lib/three128a.js'));
function init(floor){
  const me={pos:{x:6000,y:0},root:{position:new Vector3()}};
  const zone={ground:floor},ctx={zone,me:()=>me,id:'cloudlake',ox:6000,EM:{walk:()=>true}};
  ctx.window=ctx;
  vm.runInNewContext('const {abs,min,max,hypot}=Math;'+host+town+
    'window.MZ_YH={id,on:true,ground,walk,open,slopeCamera};window.MZ_REGX={k:id,inR:()=>true,ground}',ctx);
  return {...ctx.MZ_YH,cam:ctx.camLimit,me};
}
test('a trail junction uses the visible terrain for player height and collision',()=>{
  const h=init((x,z,mesh)=>mesh?x*.48:(x<0?0:1.1));
  assert.ok(Math.abs(h.ground(6000.1,0)-.048)<1e-6);
  h.me.pos.x=5999.95;
  assert.ok(h.walk(6000.05,0));
  assert.ok(!init(x=>x>0?2:0).walk(6000.1,0),'a real drop is still blocked');
});
test('uphill and downhill camera paths keep their orbit and clear the terrain',()=>{
  const hill=(x,z)=>Math.max(0,z)*1.25;
  const {cam,me}=init(hill),dist=4.6,pitch=.22;
  for(const sign of [-1,1]){
    let last=null;
    for(let j=-100;j<=100;j++){
      const z=sign*j*.06,from=new Vector3(6022,hill(0,z)+1,z);
      me.pos.x=6022;me.pos.y=z+sign*.55;me.root.position.y=hill(0,me.pos.y);
      const to=from.clone().add(new Vector3(0,dist*Math.sin(pitch),dist*Math.cos(pitch)));
      const out=cam(from,to,new Vector3());
      assert.ok(Math.abs(out.distanceTo(from)-dist)<1e-6,'no step zoom');
      assert.ok(out.y>=hill(0,out.z)+.35,'terrain clearance');
      if(last)assert.ok(out.distanceTo(last)<.2,'continuous target');
      last=out;
    }
  }
});
test('flat ground keeps the original view and the tower wall still shortens it',()=>{
  const {cam,open}=init(()=>1.75);
  const from=new Vector3(6002,2.75,-2),to=new Vector3(6002,3.85,-6.5);
  const wall=cam(from,to,new Vector3());
  assert.ok(open(wall.x,wall.z)&&wall.distanceTo(from)<to.distanceTo(from));
  from.x=to.x=6025;
  assert.ok(cam(from,to,new Vector3()).distanceTo(to)<1e-6);
});
test('the story pressure plates keep the mesh selector outside their area',()=>{
  const window={},T=require(path.join(root,'lib/three128a.js'));
  vm.runInNewContext(text('three-maps/laketread.js'),{window});
  const X={zone:{ground:(x,z,mesh)=>mesh?4:5},scene:new T.Scene()};
  const tread=window.LakeTread({X,T}),plates=tread.enter();
  assert.equal(X.zone.ground(2,52.5,true),4);
  assert.equal(X.zone.ground(2,52.5),5);
  for(const plate of plates){
    const before=X.zone.ground(plate.x,plate.z,true);
    plate.press(1);
    assert.ok(Math.abs(before-X.zone.ground(plate.x,plate.z,true)-.07)<1e-6);
  }
});
