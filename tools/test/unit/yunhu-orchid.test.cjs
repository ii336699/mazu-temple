// node tools/test/unit/yunhu-orchid.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const lake=fs.readFileSync(path.join(root,'three-maps/lake.js'),'utf8');
const start=lake.indexOf('async function lanFly('),end=lake.indexOf('\n/*',start);
assert.ok(start>=0&&end>start);
const source=lake.slice(start,end);
const {PI,sin,cos,max,min,abs,floor,hypot,atan2}=Math;

// 雲湖的實例花叢用整批植物在地圖上的包圍球，不能移動或覆寫這顆球。
function orchid(X,document){
  const window={},scene=new T.Scene(),geometry=new T.BoxGeometry(1.4,1.17,1.5);
  const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial(),1);
  batch.name='幽澗・蘭';scene.add(batch);
  const bounds=new T.Sphere(new T.Vector3(51.6,7,-27),4);
  geometry.boundingSphere=bounds.clone();
  const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})});
  document.createElement=()=>({getContext:()=>ctx});
  vm.runInNewContext(fs.readFileSync(path.join(root,'three-maps/lakeclue.js'),'utf8'),{document,window});
  const m=window.LakeClue({T,X,G:{}}).babyLan(scene);
  assert.ok(geometry.boundingSphere.equals(bounds));
  assert.ok(m.userData.plant.material.depthTest);
  return m;
}

for(const [width,height,yaw,slope,tree] of [[390,844,0,0],[960,540,PI,0],[360,800,PI,.16],[412,915,0,.08,true]]){
  test('聞香結尾小蘭花和小盞保持入鏡，繞滿兩圈再落地 '+width+'×'+height,async()=>{
    const camera=new T.PerspectiveCamera(63,width/height,.15,900),ground=(x,z)=>slope*(x+.4*z);
    camera.position.set(4.8*sin(yaw),1.8,4.8*cos(yaw));camera.lookAt(0,.75,0);
    const X={x:0,z:2.4,camera,zone:{ground}},H={},kid={x:0,z:0,G:new T.Group(),follow:true};
    const noop=()=>{},document={body:{classList:{add:noop,remove:noop}}};
    const m=orchid(X,document),mesh=m.userData.plant,frustum=new T.Frustum();
    m.position.set(.6,ground(.6,.4),.4);
    const spotOK=(x,z)=>!tree||hypot(x+.7,z-1)>.43;
    let turn=0,last,behind=0;
    const tween=async(id,seconds,step)=>{
      const frames=Math.round(seconds*60);
      for(let i=0;i<=frames;i++){
        step(i/frames,1/60);H.cam.apply(1/60);camera.updateMatrixWorld(true);
        const {x,y,z}=m.position,angle=atan2(x-kid.x,z-kid.z),eye=camera.position;
        const h=ground(kid.x,kid.z);
        m.userData.every(1/60);m.updateMatrixWorld(true);
        frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        assert.ok(!mesh.frustumCulled||frustum.intersectsObject(mesh),'第 '+i+' 格只剩星光，蘭花被錯誤剔除');
        if(i)turn+=atan2(sin(angle-last),cos(angle-last));
        last=angle;
        assert.ok(hypot(eye.x-kid.x,eye.z-kid.z)>.74,'鏡頭穿過小盞，觸發角色隱藏');
        assert.ok(spotOK(x,z),'繞行時碰到松樹');
        assert.ok(m.visible&&y>=ground(x,z)-1e-6,'花沒入地底');
        const plant=m.position.clone().project(camera),head=new T.Vector3(kid.x,h+1.16,kid.z).project(camera);
        if(plant.z>head.z&&abs(plant.x-head.x)<.035){behind++;assert.ok(plant.y>head.y,'從頭頂掠過')}
        // 小蘭花本體寬約 0.64、高 0.47，加上葉尖搖動的餘裕。
        for(const [u,v,w] of [[kid.x,h,kid.z],[kid.x,h+1.16,kid.z],[x-.34,y,z],[x+.34,y,z],[x,y+.52,z]]){
          const p=new T.Vector3(u,v,w).project(camera);
          assert.ok(max(abs(p.x),abs(p.y),abs(p.z))<=1,'第 '+i+' 格出畫');
        }
      }
    };
    const env={T,X,kid,H,m,document,PI,sin,cos,max,min,abs,floor,hypot,atan2,tween,quick:false,
      G:{tone:noop},wait:noop,alive:noop,petals_:noop,spotOK,fade:async fn=>fn()};
    await vm.runInNewContext(source+';lanFly(1,m)',env);
    assert.ok(behind>=2&&abs(turn-4*PI)<1e-6,'完整繞兩圈');
    assert.ok(abs(m.position.y-ground(m.position.x,m.position.z))<1e-6);
    assert.ok(abs(hypot(m.position.x-kid.x,m.position.z-kid.z)-.62)<1e-6);
    assert.equal(H.cam,null);
  });
}
