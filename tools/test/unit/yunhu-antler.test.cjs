// node tools/test/unit/yunhu-antler.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file));
const T=require(path.join(root,'lib/three128a.js'));
const fit=JSON.parse(read('v35/moon67/fit61.json')).antler;
function bounds(file){
  const b=read(file),model=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
  return model.accessors[model.meshes[0].primitives[0].attributes.POSITION];
}
const ant=bounds('three-maps/models/antler.glb'),face=bounds('head-v2.glb');
const wide=fit.w/(ant.max[0]-ant.min[0]);
async function stage(){
  const window={},noop=()=>{},ctx=new Proxy({},{get:()=>()=>({addColorStop:noop})});
  const document={createElement:()=>({getContext:()=>ctx})};
  const buf=read('three-maps/models/me0.bin');
  const fetch=async()=>({ok:true,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length)});
  class Image{set src(_){this.onload()}}
  class GLTFLoader{load(_,done){
    const scene=new T.Group(),mesh=new T.Mesh(undefined,new T.MeshStandardMaterial());
    mesh.name='antler';scene.add(mesh);done({scene});
  }}
  const THREE={...T,GLTFLoader};
  for(const file of ['lakeme','lakefly']){
    vm.runInNewContext(read('three-maps/'+file+'.js').toString(),{window,THREE,console,fetch,document,TextDecoder,URL,Blob,Image});
  }
  await window.LakeMe.ready;
  return {me:window.LakeMe,fly:window.LakeFly({T:THREE},{})};
}
for(const h2 of [false,true]){
  test('水上飄鹿角沿用小鎮的頭骨座標，起跳、轉向、落地都貼合 '+(h2?'立體臉':'基本臉'),async()=>{
    const {me,fly}=await stage(),hero=new T.Group(),sub=new T.Group();
    if(h2)me.data.skull=[face.min[1],face.max[1],face.max[2]];
    hero.add(sub);await me.put(hero,sub,false);
    const u=hero.userData.body.userData,oldHat=new T.Group();
    u.hat.push(oldHat);
    const cap=fly.wear(hero);
    await new Promise(resolve=>setImmediate(resolve));
    assert.ok(cap.userData.pulse);assert.equal(oldHat.visible,false);
    const base=cap.getObjectByName('antler'),town=new T.Group(),m=new T.Group();
    if(h2){town.scale.set(1,1.0515,1.087);town.position.z=.002}
    m.position.set(fit.x,fit.y,fit.z);m.rotation.set(fit.rx,fit.ry,fit.rz);
    m.scale.set(wide*fit.xs,wide*fit.ys,wide*fit.zs);town.add(m);town.updateMatrixWorld(true);
    for(let i=0;i<=90;i++){
      const pit=i*.85/90;
      hero.position.set(i*.05,Math.sin(i*.03),-i*.12);
      hero.rotation.set(pit,i*.08,Math.sin(i*.07)*.5,'YXZ');
      hero.userData.fly=i&&i<90?{pit,vy:6-i*.13}:null;
      me.animate(hero,u,i/60,1/60);hero.updateMatrixWorld(true);
      const local=u.J.head.matrixWorld.clone().invert().multiply(base.matrixWorld);
      const err=Math.max(...local.elements.map((v,k)=>Math.abs(v-m.matrixWorld.elements[k])));
      assert.ok(err<1e-5,'frame '+i+' head-local matrix error '+err);
    }
  });
}
test('舊角色保留原本的鹿角定位',async()=>{
  const {fly}=await stage(),hero=new T.Group(),h=new T.Group();
  hero.userData.body={userData:{skin:{head:h}}};
  const cap=fly.wear(hero);
  assert.equal(cap.parent,h);assert.deepEqual(cap.position.toArray(),[0,.19,.10]);
  assert.deepEqual(cap.scale.toArray(),[1.13,1.02,1.13]);
});
