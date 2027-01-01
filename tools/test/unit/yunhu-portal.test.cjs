// Exercise both ends of the arch with the shipped Three build and GLB vertices.
// Only network, image decoding and the GLTFLoader callback are simulated.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const T=require(path.join(root,'lib/three128a.js'));
const gate=read('v35/yunhu-gate.js'),home=read('three-maps/lakehome.js'),trail=read('v35/yunhu-trail.js');
const glb=fs.readFileSync(path.join(root,'v35/yunhu.glb'));
const jsonEnd=20+glb.readUInt32LE(12),model=JSON.parse(glb.toString('utf8',20,jsonEnd));
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function section(src,start,end){
  const a=src.indexOf(start),b=src.indexOf(end,a);
  assert.ok(a>=0&&b>a,start);
  return src.slice(a,b);
}
const release=vm.runInNewContext('('+section(read('three-maps/walker.js'),'function release(target)','function setSpawn()')+')');
function parse(bytes){
  const scene=new T.Group();
  const mats=model.materials.map(({name,doubleSided,pbrMetallicRoughness:p})=>
    new T.MeshStandardMaterial({name,side:doubleSided?T.DoubleSide:T.FrontSide,map:p.baseColorTexture?new T.Texture():null}));
  function attr(i){
    const a=model.accessors[i],v=model.bufferViews[a.bufferView];
    const offset=jsonEnd+8+(v.byteOffset||0)+(a.byteOffset||0);
    const ArrayType={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    const width=a.type==='VEC3'?3:1;
    return new T.BufferAttribute(new ArrayType(bytes,offset,a.count*width),width);
  }
  for(const {name,mesh} of model.nodes){
    const group=new T.Group();group.name=name;scene.add(group);
    for(const p of model.meshes[mesh].primitives){
      const geo=new T.BufferGeometry().setAttribute('position',attr(p.attributes.POSITION)).setIndex(attr(p.indices));
      group.add(new T.Mesh(geo,mats[p.material]));
    }
  }
  return {scene};
}
function boot(standalone=false){
  const town=new T.Scene(),X={x:-17,z:81,camera:new T.PerspectiveCamera()};
  const state={now:1000,reduce:{matches:false},requests:[],scripts:[],parses:0,delay:false,pending:[],failed:false};
  class FileLoader {
    setResponseType(type){assert.equal(type,'arraybuffer');return this}
    async loadAsync(url){
      state.requests.push(url);
      if(state.failed)throw Error('offline');
      return glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.length);
    }
  }
  class GLTFLoader {
    parse(bytes,base,ok){
      assert.equal(base,'/v35/');
      state.parses++;
      const done=()=>ok(parse(bytes));
      if(state.delay)state.pending.push(done);else done();
    }
  }
  const THREE={...T,FileLoader,GLTFLoader};
  const g={THREE,performance:{now:()=>state.now},matchMedia:()=>state.reduce,
    console:{warn:(_,err)=>{if(!state.failed)throw err}},
    document:{createElement:()=>({}),head:{append:s=>state.scripts.push(s)}},
    YUNHU_EMBED:{home:leave},Lake:{ctx:X},LakeStory:{zone:null},LakeHook:{frame(){}}};
  g.window=g;
  vm.createContext(g);
  vm.runInContext(trail,g);
  const tr=g.MZ_YUNHU_TRAIL,me={pos:new T.Vector2()};
  tr.me=()=>me;
  if(!standalone){
    vm.runInContext(gate,g);
    g.MZ_YUNHU_GATE(THREE,town,()=>tr.y);
  }
  vm.runInContext(home,g);
  const frame=()=>g.LakeHook.frame(state.now/1000,.016);
  function enter(){
    g.LakeStory.zone='cloudlake';
    X.scene=new T.Scene();
    const sky=new T.Mesh();
    X.scene.add(sky);
    X.zone={ground:(x,z)=>1+.02*z,onLakeDispose:fn=>sky.material.addEventListener('dispose',fn)};
    X.camera.position.set(-17,4,78);
    frame();
    return X.scene;
  }
  function leave(){
    release(X.scene);
    X.scene=X.zone=g.LakeStory.zone=null;
  }
  function approach(){me.pos.set(tr.x+2,tr.z);tr.update()}
  return {state,g,tr,me,town,X,frame,enter,leave,approach};
}
const meshOf=(root,name)=>root.getObjectByName('Yunhu').children.find(m=>m.material.name===name);
const veil=root=>root.getObjectByName('Yunhu').children.find(m=>m.material.isShaderMaterial);

test('月洞門 GLB 已移除 Vista，僅門框保留貼圖，門心 Lake 使用無貼圖幾何',()=>{
  assert.equal(glb.toString('ascii',0,4),'glTF');
  assert.equal(glb.readUInt32LE(8),glb.length);
  assert.doesNotMatch(JSON.stringify(model),/vista/i);
  const lake=model.materials.findIndex(m=>m.name==='Lake');
  assert.ok(lake>=0);
  assert.ok(model.meshes.find(m=>m.name==='Yunhu').primitives.some(p=>p.material===lake));
  assert.doesNotMatch(JSON.stringify(model.materials[lake]),/texture/i);
  assert.deepEqual(model.images.map(i=>i.name),['moon']);
  assert.equal(model.textures.length,1);
  assert.equal(model.materials.find(m=>m.name==='Painted').pbrMetallicRoughness.baseColorTexture.index,0);
});

test('西山靠近才下載，月門正面可點擊走近，燈組隨距離顯隱',async()=>{
  const {state,town,me,tr,approach}=boot();
  tr.update();
  assert.equal(state.requests.length,0);
  approach();tr.update();await settle();
  assert.equal(state.requests.length,1);
  assert.match(state.requests[0],/^\/v35\/yunhu\.glb\?v=/);
  assert.equal(tr.door,veil(town));
  assert.equal(town.getObjectByName('Yunhu').rotation.y,Math.PI/2);
  const ray=new T.Raycaster(new T.Vector3(tr.x+6,tr.y+1.4,tr.z),new T.Vector3(-1,0,0));
  assert.ok(ray.intersectObject(tr.door,false).length,'點門心應走向門檻');
  const lights=town.getObjectByName('山徑石燈');
  assert.ok(lights.children.length&&lights.children.every(m=>m.isInstancedMesh&&m.count===4));
  me.pos.set(0,0);tr.update();assert.equal(lights.visible,false);
  approach();assert.equal(lights.visible,true);
  assert.equal(state.parses,1);
});

test('雙向門沿用望月丘陵旋紋、星芒，流光隨時間更新，減少動態時靜止',async()=>{
  const {state,tr,me,town,enter}=boot();
  const forest=read('v35/forest.js');
  const moon=vm.runInNewContext('('+section(forest,'function portalVeil69()','function buildMoonArch68(')+')()',{T});
  const effect=mat=>section(mat.fragmentShader,'float ripple=','gl_FragColor').replace(/\s/g,'');
  me.pos.set(tr.x+2,tr.z);tr.update();
  const lake=enter();await settle();
  for(const scene of [town,lake]){
    const door=veil(scene),m=door.material;
    assert.ok(m.transparent&&!m.depthWrite&&m.side===T.DoubleSide);
    assert.equal(effect(m),effect(moon.material));
    state.reduce.matches=false;state.now=4500;
    door.onBeforeRender();assert.equal(m.uniforms.seconds.value,4.5);
    state.reduce.matches=true;state.now=8500;door.onBeforeRender();
    const still=m.uniforms.seconds.value;
    state.now=10000;door.onBeforeRender();assert.equal(m.uniforms.seconds.value,still);
  }
  const painted=meshOf(town,'Painted'),shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader};
  painted.material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/totalEmissiveRadiance\s*\+=\s*gilt/);
  painted.onBeforeRender();assert.equal(shader.uniforms.uLakeNear.value,1);
  me.pos.set(0,0);painted.onBeforeRender();assert.equal(shader.uniforms.uLakeNear.value,0);
});

test('雲湖回程門保留通道，牆及兩盞石燈有碰撞，鏡頭穿牆時隱藏再恢復',async()=>{
  const {enter,X,frame,g}=boot();
  const lake=enter();frame();await settle();
  const root=lake.getObjectByName('回小鎮'),arch=root.getObjectByName('Yunhu');
  assert.equal(arch.rotation.y,Math.PI);
  assert.equal(arch.position.x,-17);assert.equal(arch.position.z,86);
  assert.equal(arch.position.y,X.zone.ground(-17,86)-.01);
  assert.ok(root.getObjectByName('山徑石燈').children.every(o=>o.count===2));
  assert.equal(X.zone.dyn.length,1);
  const blocked=X.zone.dyn[0];
  for(const x of [-17.5,-17,-16.5])assert.equal(blocked(x,86),false);
  for(const dx of [-1,1]){
    assert.equal(blocked(-17+dx,86),true);
    assert.equal(blocked(-17+2.25*dx,83.75),true);
  }
  assert.equal(blocked(-17,86.3),true);
  assert.equal(g.LakeHome.near(),false);
  X.z=85;frame();assert.equal(g.LakeHome.near(),true);
  assert.equal(root.visible,true);
  X.camera.position.set(-17,4,89);frame();
  assert.equal(root.visible,false);assert.equal(X.camera.position.z,89);
  X.camera.position.set(-17,4,82);frame();assert.equal(root.visible,true);
  X.x=-10;X.camera.position.set(-10,4,89);frame();assert.equal(root.visible,true);
});

test('跳任務重建碰撞後玩家、小盞仍繞行，保留其他任務的碰撞且不重複登記',async()=>{
  const {enter,g,X,frame,leave,state}=boot();
  const scene=enter();await settle();
  const zone=X.zone,block=zone.dyn[0],other=x=>x===-13;
  zone.walkable=()=>true;
  // The synthetic ground won't match the map signature. This also exercises
  // the player's fallback collision check alongside the companion's baked grid.
  vm.runInContext(read('three-maps/lakenav.js'),g);
  const warn=g.console.warn;
  g.console.warn=msg=>assert.match(msg,/地形改過/);
  g.LakeNav.use(zone);
  g.console.warn=warn;
  for(let i=0;i<3;i++){
    zone.dyn.length=0; // lake.js strike()
    zone.dyn.push(other); // stage()
    assert.equal(g.LakeNav.free(-16,86),true);
    frame();frame();
    assert.deepEqual([...zone.dyn],[other,block]);
    assert.equal(zone.walkable(-13,81),false);
    assert.equal(zone.walkable(-16,86),false);
    assert.equal(g.LakeNav.free(-16,86),false);
    assert.equal(zone.walkable(-17,85),true);
    assert.equal(g.LakeNav.free(-17,85),true);
  }
  assert.equal(state.parses,1);
  assert.equal(scene.children.filter(o=>o.name==='回小鎮').length,1);
  leave();
  assert.deepEqual([...zone.dyn],[other]);
});

test('回小鎮會釋放雲湖材質與幾何，西山仍可用，重進只重新解析模型',async()=>{
  const {town,approach,enter,state,g}=boot();
  approach();const first=enter();await settle();
  assert.equal(state.requests.length,1);assert.equal(state.parses,2);
  const disposed=[];
  for(const scene of [town,first]){
    const door=veil(scene),frame=meshOf(scene,'Painted');
    for(const res of [door.geometry,door.material,frame.material.map])res.addEventListener('dispose',()=>disposed.push(scene));
  }
  g.LakeHome.go();
  assert.equal(disposed.length,3);
  assert.ok(disposed.every(s=>s===first));
  assert.equal(g.LakeHome.near(),false);
  const next=enter();await settle();
  assert.notEqual(veil(next).material,veil(first).material);
  assert.equal(state.requests.length,1);assert.equal(state.parses,3);
});

test('離開時尚未解析的回程門不能加回舊地圖或重複掛到新地圖',async()=>{
  const {state,enter,leave,frame}=boot();
  state.delay=true;
  const old=enter();frame();await settle();
  leave();
  const next=enter();frame();await settle();
  assert.equal(state.pending.length,2);
  state.pending.pop()();state.pending.pop()();await settle();frame();
  assert.equal(old.getObjectByName('Yunhu'),undefined);
  assert.equal(next.getObjectByName('回小鎮').children.filter(o=>o.name==='Yunhu').length,1);
  assert.equal(state.parses,2);
});

test('獨立雲湖補載程式，模型下載失敗後不擋路，稍後可重試',async()=>{
  const {state,enter,X,frame,g}=boot(true);
  const lake=enter();frame();
  assert.equal(state.scripts.length,1);
  assert.match(state.scripts[0].src,/^\/v35\/yunhu-gate\.js\?v=/);
  state.failed=true;
  vm.runInContext(gate,g);state.scripts[0].onload();await settle();
  assert.equal(X.zone.dyn[0](-16,86),false);
  frame();assert.equal(state.requests.length,1);
  state.failed=false;state.now+=6100;frame();await settle();
  assert.equal(state.requests.length,2);assert.ok(veil(lake));
  assert.equal(X.zone.dyn[0](-16,86),true);
});
