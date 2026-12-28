/* node tests/three-maps/dizi.cjs
 * 使用雲湖的 GLB、預設角色、動畫和原來的吹笛姿勢，無須啟用音訊。 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../../public/three-maps');
const bin=p=>{const b=fs.readFileSync(path.join(dir,p.replace(/^three-maps\//,'')));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const T=global.THREE=require(path.join(dir,'three.min.js'));
global.window=global.self=global;
global.Image=class{set src(x){queueMicrotask(()=>this.onload())}};
global.fetch=async url=>({ok:true,arrayBuffer:async()=>bin(url.split('?')[0])});
for(const name of ['load','../wild/flutekit','lakeme','lakedizi'])require(path.join(dir,name+'.js'));
const scene=new T.Scene(),flute={on:null},tick=()=>new Promise(setImmediate);
global.Lake={ctx:{scene}};
global.LakeStory={flute};
const calls=[];
let resolveAsset;
T.GLTFLoader.prototype.loadAsync=function(url){
  calls.push(url);
  return new Promise((ok,no)=>{resolveAsset=()=>this.parse(bin(url),'',ok,no)});
};
const D=LakeDizi,K=MZFluteKit,user=g=>g.userData.body.userData;
const grip=g=>user(g).J.armR.getObjectByName('青竹笛握點');
const prop=g=>g.getObjectByName('雲湖 · 青竹笛');
async function actor(layer=0) {
  const g=new T.Group(),tmp=new T.Group();
  tmp.layers.set(layer);g.add(tmp);scene.add(g);
  assert(await LakeMe.put(g,tmp));
  const u=user(g);u.ph=1;
  LakeMe.animate(g,u,0,.016);
  u.hold.push({visible:true},{visible:false});
  return g;
}
(async()=>{
  const hero=await actor(),mirror=await actor(2),shade=await actor(5),u=user(hero);
  const animate=(time=0)=>{LakeMe.animate(hero,u,time,.035)};
  assert(!calls.length);
  D.setActive(true);await tick();
  assert.deepEqual(calls,['models/treasures/10_BambooDizi.glb']);
  assert(!prop(hero));assert(u.hold[0].visible);
  D.setActive(false);
  resolveAsset();await tick();
  assert(!prop(hero));assert(!prop(mirror));assert(!prop(shade));
  D.setActive(true);
  const fluteMesh=prop(hero).getObjectByProperty('isMesh',true);
  assert(fluteMesh.material.vertexColors&&fluteMesh.geometry.attributes.color);
  for(const [g,mask] of [[hero,1],[mirror,4],[shade,32]]){
    assert.equal(grip(g).parent,user(g).J.armR);
    assert(!user(g).hold.some(m=>m.visible));
    prop(g).traverse(o=>{
      assert.equal(o.layers.mask,mask);
      if(o.isMesh)assert.equal(o.castShadow,mask===32);
    });
    assert.equal(prop(g).getObjectByProperty('isMesh',true).geometry,fluteMesh.geometry);
  }
  // 跑動的時候必須保持握住，笛穗不會掃到地面。
  hero.userData.moving=true;
  const b=new T.Box3(),v=new T.Vector3();
  for(let i=0;i<95;i++){
    hero.position.z+=.17;animate(i*.035);
    hero.updateMatrixWorld(true);
    assert(grip(hero).visible);
    v.set(.07,0,0).applyMatrix4(prop(hero).matrixWorld);
    u.J.armR.worldToLocal(v);
    assert(v.distanceTo(new T.Vector3(0,-.28,0))<.035);
    assert(b.setFromObject(prop(hero)).min.y>.04);
  }
  hero.userData.moving=false;
  // 流蘇：笛子轉到哪個方向，穗尾都要在繩結的正下方（最多斜 20 度）
  const plumb=(root,mover)=>{
    const tips=[];root.traverse(o=>{if(o.userData.hang)tips.push(o)});assert(tips.length);
    for(let i=0;i<60;i++){
      mover.rotation.set(i*.71,i*1.13,i*.37);mover.updateMatrixWorld(true);
      for(const o of tips){
        o.userData.hang();
        const a=new T.Vector3().applyMatrix4(o.matrixWorld),z=new T.Vector3(0,-.1,0).applyMatrix4(o.matrixWorld).sub(a).normalize();
        assert(z.y<-.93,'流蘇沒有向下 '+z.y);
        const w=new T.Matrix4().multiplyMatrices(o.parent.matrixWorld,o.matrix).elements;
        o.matrixWorld.elements.forEach((e,k)=>assert(Math.abs(e-w[k])<1e-5));
      }
    }
    mover.rotation.set(0,0,0);
  };
  {const g=new T.Group();g.add(K.model(T));plumb(g,g)}
  {const g=new T.Group(),f=K.model(T);g.add(f);
   await D.dress(f);plumb(prop(f),g);prop(f).traverse(o=>{if(o.isMesh&&!o.userData.hang)assert(!o.name.includes('流蘇'))});}
  for(const action of ['fish','fly','push','lift','cover']){
    hero.userData[action]=action==='fly'?{pit:.2,vy:0}:1;
    animate();assert(!grip(hero).visible);assert(!u.hold.some(m=>m.visible));
    delete hero.userData[action];animate();assert(grip(hero).visible);assert(!u.hold.some(m=>m.visible));
  }
  const fl=K.model(T);
  flute.on={};animate();assert(!grip(hero).visible);
  const ready=D.dress(fl);
  assert(fl.userData.f.visible);
  u.J.head.add(fl);K.lip(fl);await ready;
  assert(!fl.userData.f.visible);
  assert.equal(prop(fl).getObjectByProperty('isMesh',true).geometry,fluteMesh.geometry);
  K.arms(T,u.J.head,[u.J.armL,u.J.armR],1);
  hero.updateMatrixWorld(true);
  const anchor=x=>new T.Vector3(x,0,0).applyMatrix4(prop(fl).matrixWorld);
  const lip=new T.Vector3(0,-.135,.252);
  assert(u.J.head.worldToLocal(anchor(.203)).distanceTo(lip)<.002);
  for(const [arm,x] of [[u.J.armL,-.127],[u.J.armR,.098]]){
    const palm=arm.localToWorld(new T.Vector3(0,-.28,0));
    assert(palm.distanceTo(anchor(x))<.065);
  }
  u.J.head.remove(fl);flute.on=null;animate();assert(grip(hero).visible);
  D.setActive(false);assert(!grip(hero));assert.deepEqual(u.hold.map(m=>m.visible),[true,false]);
  assert.equal(calls.length,1);
  // 小鎮用同一個手持物在手和嘴邊切換，綁定原本的夜間材質。
  global.MZ_FLUX={};
  delete require.cache[require.resolve(path.join(dir,'lakedizi.js'))];
  require(path.join(dir,'lakedizi.js'));
  const town=K.model(T),glow=m=>{const c=m.clone();c.userData.avG=1;return c};
  scene.add(town);K.rest(town);
  const dressed=LakeDizi.dressTown(town,glow);
  await tick();
  assert.equal(calls[1],'three-maps/models/treasures/10_BambooDizi.glb');
  resolveAsset();await dressed;
  const wood=prop(town);
  assert.equal(wood.parent,town.userData.f);
  assert(town.userData.f.visible&&!town.userData.t.visible);
  wood.traverse(o=>{if(o.isMesh)assert(o.userData.noMerge&&o.userData.shared&&o.material.userData.avG)});
  town.updateMatrixWorld(true);
  const gripTown=wood.localToWorld(new T.Vector3(.033,0,0));
  assert(gripTown.distanceTo(town.position)<.020);
  K.lip(town);town.updateMatrixWorld(true);
  assert(wood.localToWorld(new T.Vector3(.203,0,0)).distanceTo(lip)<.002);
  K.rest(town);town.updateMatrixWorld(true);
  assert(wood.localToWorld(new T.Vector3(.033,0,0)).distanceTo(gripTown)<.0001);
  delete global.MZ_FLUX;
  // 無法載入模型時，原本的吹奏和手持造型仍須可用。
  delete require.cache[require.resolve(path.join(dir,'lakedizi.js'))];
  require(path.join(dir,'lakedizi.js'));
  T.GLTFLoader.prototype.loadAsync=async()=>{throw Error('offline')};
  const warn=console.warn,old=K.model(T);
  try{console.warn=()=>{};await LakeDizi.dress(old);LakeDizi.setActive(true);await tick()}
  finally{console.warn=warn}
  assert(old.userData.f.visible&&!prop(old));
  assert(!grip(hero)&&u.hold[0].visible);
  console.log('PASS 青竹笛 · lazy load, cancellation, grips, layers, stride, busy hands, kit, fallback');
})().catch(error=>{console.error(error);process.exitCode=1});
