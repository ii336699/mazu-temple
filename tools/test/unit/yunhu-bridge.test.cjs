// node tools/test/unit/yunhu-bridge.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const src=fs.readFileSync(path.join(root,'three-maps/cloudlake.js'),'utf8');
function part(from,to){
  const a=src.indexOf(from),b=src.indexOf(to,a);
  assert.ok(a>=0&&b>a,from);
  return src.slice(a,b);
}

// Keep the real bridge, dock and shoreline profiles. A shallow lake bed and an
// otherwise open path make a missing rail check observable even near the bank.
const zone=vm.runInNewContext([
  part('const mix=(a,b,t)=>','let rs='),
  part('const lipX=','const mountainData='),
  part('const dockLine=','const rope='),
  part('function way46(','for(let j=0;j<2;j++)'),
  'function surface(x,z){let y=-.71;',
  part('if(x>31&&x<51){','function mesh(g,m,'),
  'const h=surface;',
  part('function onBridge46(','const sights='),
  '({shoreX,shoreZ,way46,deck46,onBridge46,ground,walkable,surface,dockAxis})'
].join('\n'),{
  field:()=>.5,blossomTrees:[],pathInfo:()=>[0],
  V:(x,y,z)=>({x,y,z}),pavilion:{position:{y:15},worldToLocal:()=>({x:100,z:100})}
});
const {shoreX,shoreZ,way46,deck46,onBridge46,ground,walkable,surface,dockAxis}=zone;
function checkHeight(x,z,y){
  assert.equal(ground(x,z),y,'地面高度 '+x+','+z);
  assert.equal(ground(x,z,true),y,'人物腳下高度 '+x+','+z);
}
for(const side of [-1,1]){
  test('青蓮曲橋沿兩側行走不掉落，欄杆外不接上湖底小徑 '+side,()=>{
    const steps=Math.ceil((shoreX-8.75)/.025);
    for(let i=0;i<=steps;i++){
      const x=Math.min(shoreX,8.75+i*.025),center=way46(x),y=deck46(x);
      for(const d of [0,.45,.9,1.24,1.27,1.31,1.395,1.46,1.60,1.63]){
        const z=center+side*d;
        checkHeight(x,z,y);
        if(d<=1.24){
          assert.ok(onBridge46(x,z)&&walkable(x,z),'橋面被擋 '+x+','+z);
        }else if(x>9.17){
          assert.ok(!onBridge46(x,z)&&!walkable(x,z),'穿出欄杆 '+x+','+z);
        }
      }
    }
  });
}
test('曲橋西端接塔前平台，東端平順接回岸上',()=>{
  for(const d of [-1.24,0,1.24]){
    for(const x of [8.65,8.7,8.75,9]){
      const z=way46(x)+d;
      assert.ok(walkable(x,z));checkHeight(x,z,1.75);
    }
    for(const x of [shoreX-.01,shoreX,shoreX+.01,shoreX+.1]){
      const z=way46(x)+d;
      assert.ok(walkable(x,z));checkHeight(x,z,x<=shoreX?deck46(x):surface(x,z));
      assert.ok(Math.abs(ground(x,z)-2.19)<.03);
    }
  }
});
test('渡口木棧道兩側、加寬平台與岸邊交界都有支撐',()=>{
  for(const side of [-1,1]){
    for(let z=32.4;z<shoreZ;z+=.025){
      const x=dockAxis(z);
      for(const d of [0,1.51,1.6,1.72]){
        checkHeight(x+side*d,z,1.612);
        assert.equal(walkable(x+side*d,z),d<1.53);
      }
    }
    for(const z of [28.95,30.6,32.25]){
      const x=-2.35+side*2.8;
      assert.ok(walkable(x,z));checkHeight(x,z,1.612);
      checkHeight(-2.35+side*2.9,z,1.612);
      assert.equal(walkable(-2.35+side*2.9,z),false);
    }
    for(const z of [shoreZ-.01,shoreZ,shoreZ+.01]){
      const x=dockAxis(z)+side*1.5;
      assert.ok(walkable(x,z));checkHeight(x,z,z<=shoreZ?1.612:surface(x,z));
      assert.ok(Math.abs(ground(x,z)-1.612)<.03);
    }
  }
});
