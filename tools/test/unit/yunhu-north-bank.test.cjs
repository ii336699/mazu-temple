// node tools/test/unit/yunhu-north-bank.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const map=read('three-maps/cloudlake.js'),nav=read('three-maps/lakenav.js');
const host=read('three-maps/host.js'),town=read('index.html'),walker=read('three-maps/walker.js');
function part(src,from,to){
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return src.slice(a,b);
}
// Build the authored triangle grid and run its height and footprint tests.
// Decorative objects and GLTFs are unused. The real scene has 811 trees.
const T=require(path.join(root,'lib/three128a.js')),window={Lake:{ctx:{x:0,z:0}}};
const zone=new Function('T',[
  part(map,'const V=(','let rs='),part(map,'const cx=-4,','const sunDir='),
  part(map,'const anchors=','function mesh(g,m,'),
  part(map,'const g=new T.PlaneGeometry(259','const grassA='),
  'for(let i=0;i<pp.count;i++)pp.setY(i,h(pp.getX(i),pp.getZ(i)));',
  part(map,'function surface(x,z)','const stand='),
  part(map,'const dockLine=','const rope='),
  part(map,'function way46(','for(let j=0;j<2;j++)'),
  'const blossomTrees=[],pavilion=new T.Group();pavilion.position.set(59,14.85,-66);pavilion.updateMatrixWorld();',
  part(map,'function onBridge46(','const sights='),
  'return {navAreas,onCliff:northCliff.contains,ground,walkable,grade,way46,stand:{length:811},bounds:[-78,116,-85,88]};'
].join('\n'))(T);
const LakeNav=new Function('window',nav+'\nconst LakeNav=window.LakeNav;return LakeNav')(window);
assert.ok(LakeNav.use(zone),'navigation terrain signature mismatch');

// Run the actual keyboard target calculation, including sliding along a bank
// and the rule allowing escape if already standing on blocked ground.
const {pos,walkable,ground,target,bankPath28}=new Function('window','zone',[
  'const {hypot,abs,cos,sin}=Math,ox=6000,id="cloudlake",pos={x:0,y:0},meAv={pos},me=()=>meAv;',
  part(walker,'function inBounds(','function allowed('),
  'const EM={walk:walkSurface};',
  part(host,'const ground=(x,z)=>','const open=(x,z)=>'),
  'const walkable=walk,cloudOver=()=>false,meWalk=walkable,TOWNX={on:true,ground},myFly=false,isIn=()=>false;',
  part(town,'function offWalkTo(','function colBlocked('),
  part(town,'function bankPath28','function walkTo'),
  'function target(mx,mz){',
  part(town,'let nx=meAv.pos.x+mx*.5','meAv.path=[]; MVL.step'),
  'return [nx,nz]}',
  'return {pos,walkable,ground,target,bankPath28}'
].join('\n'))(window,zone);
function set(x,z){
  pos.x=x;pos.y=z;
  window.Lake.ctx.x=x-6000;window.Lake.ctx.z=z;
}
function step(angle,stride){
  const [x,z]=target(Math.cos(angle),Math.sin(angle));
  const d=Math.hypot(x-pos.x,z-pos.y);
  assert.ok(d>.001,'keyboard stuck at '+pos.x+','+pos.y);
  const s=Math.min(1,stride/d);
  set(pos.x+(x-pos.x)*s,pos.y+(z-pos.y)*s);
}
test('north bank permits both directions across (6010.1, -68.4) at different speeds',()=>{
  for(const stride of [.048,.12,.22,.37])for(const dir of [1,-1])for(const bearing of [0,.42,.60,Math.PI/4]){
    set(6010.1,-68.4);
    const finish=dir>0?6018:6003;
    assert.ok(walkable(pos.x,pos.y));
    for(let i=0;i<400&&dir*(finish-pos.x)>0;i++){
      step(bearing+(dir<0?Math.PI:0),stride);
      assert.ok(walkable(pos.x,pos.y));
      const y=ground(pos.x,pos.y);
      assert.ok(y>=.97&&y<3.2,'left the bank');
    }
    assert.ok(dir*(finish-pos.x)<=0);
  }
});
test('tea pavilion cliff blocks ascent but a player already on the slope can descend',()=>{
  set(6059,-66);
  assert.ok(zone.grade(34.1,-74)>2);
  assert.equal(walkable(6034.1,-74),false);
  assert.equal(LakeNav.free(34.1,-74),false);
  for(const bearing of [0,.45,Math.PI/4,1,Math.PI/2]){
    set(6034.1,-74);
    for(let i=0;i<100&&zone.onCliff(pos.x-6000,pos.y);i++){
      const y=ground(pos.x,pos.y);
      step(bearing,.2);
      assert.ok(ground(pos.x,pos.y)<=y+.00001);
    }
    assert.ok(!zone.onCliff(pos.x-6000,pos.y));
    assert.ok(walkable(pos.x,pos.y));
    assert.equal(walkable(pos.x-.2*Math.cos(bearing),pos.y-.2*Math.sin(bearing)),false);
  }
});
test('a short diagonal keyboard stride glides past the uphill edge of the bank',()=>{
  set(6010.7,-68.074);
  for(let i=0;i<220&&pos.x>6004;i++){
    step(Math.PI+.88,.06);
    assert.ok(walkable(pos.x,pos.y));
  }
  assert.ok(pos.x<=6004);
});
test('shore stays dry, trees and trails still use their original occupancy, taps and NPC paths work',()=>{
  set(6010.1,-68.4);
  assert.ok(!walkable(6010.1,-65.5));
  assert.ok(!walkable(6006.89,-71.95));
  assert.ok(!walkable(6011.03,-71.06));
  assert.ok(LakeNav.free(10.1,-68.4));
  assert.ok(LakeNav.route([0,-73],[20,-60])?.length>15);
  assert.ok(LakeNav.route([60,-55],[59,-66])?.length>6);
  assert.ok(bankPath28([6002,-72],[6018,-62],5997,6024,-80,-57,walkable)?.length);
  for(let x=9;x<=39;x+=.5)assert.ok(walkable(6000+x,zone.way46(x)));
  for(const [x,z] of [[59,-62.6],[60,-55],[55,-39],[61,-58],[47,-19]])assert.ok(walkable(6000+x,z));
});
