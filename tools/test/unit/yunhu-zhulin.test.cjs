// Run the actual geometry generators without a WebGL device or remote assets.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const THREE=require(path.join(root,'lib/three128a.js'));
const read=file=>fs.readFileSync(path.join(root,'three-maps',file),'utf8');
const requests=[];
const T={...THREE,TextureLoader:class{async loadAsync(url){requests.push(url);return new THREE.Texture()}}};
const ctx=vm.createContext({window:{},atob,console,fetch:async url=>{
  requests.push(url);return {json:async()=>JSON.parse(read('zhulin.json'))};
}});
const run=file=>vm.runInContext(read(file),ctx,{filename:file});
const scene=new T.Scene(),camera=new T.PerspectiveCamera();
let zone,people,beams;
test.before(async()=>{
  // Observe the hall just before batching removes the individual meshes.
  const update=scene.updateMatrixWorld.bind(scene);
  scene.updateMatrixWorld=force=>{
    update(force);
    const hall=scene.getObjectByName('竹裡館');
    if(hall&&!beams)beams=hall.children.filter(o=>o.geometry?.type==='BoxGeometry');
  };
  run('scrolls.js');run('zhulin.js');
  zone=await ctx.window.TianhouZones.zhulin(T,scene);
  people=scene.children.filter(o=>o.name.startsWith('雅聚'));
});
test('bamboo uses Bian portraits without loading the market, animals or other scrolls',()=>{
  assert.equal(people.length,7);
  for(const person of people){
    const face=person.children.find(o=>o.geometry?.attributes.lids61);
    assert.ok(face?.geometry.attributes.mouth61);
    assert.ok(face.material.fragmentShader.includes('dot(c,vec3(.299,.587,.114))'));
    for(const o of person.children)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  }
  assert.equal(requests.length,2);
  assert.ok(requests.every(url=>url.startsWith('/three-maps/zhulin.')));
});
test('hall eaves stay level when their parent is raised to terrace height',()=>{
  const lintels=beams.filter(o=>o.geometry.parameters.depth>10&&Math.abs(o.position.y-3.12)<1e-6);
  assert.equal(lintels.length,2);
  for(const o of lintels){
    const axis=new T.Vector3(0,0,1).applyQuaternion(o.quaternion);
    assert.ok(Math.abs(axis.x)>0.99999);
  }
  const ridge=beams.find(o=>o.position.y>6.34&&o.geometry.parameters.depth>7);
  assert.ok(ridge);
  assert.ok(Math.abs(new T.Vector3(0,0,1).applyQuaternion(ridge.quaternion).z)>0.99999);
});
test('five seated guests keep their feet above the actual walking surface',()=>{
  const guests=people.filter(p=>p.position.x>0&&p.position.x!==8.4);
  assert.equal(guests.length,5);
  for(const p of guests){
    const {x,z}=p.position,floor=zone.ground(x,z);
    const box=new T.Box3().setFromObject(p);
    assert.ok(box.min.y>=floor-.001&&box.min.y<floor+.012,p.name);
    assert.ok(box.max.y-floor>1.3&&box.max.y-floor<1.6,p.name);
  }
  assert.equal(zone.ground(3.48,-45.48),zone.ground(4.98,-45.38));
});
test('portraits disappear under the original scroll and inside the camera, then return',()=>{
  zone.bookView(camera,0,0);
  zone.update(0,.016,camera);
  assert.ok(people.every(p=>!p.visible));
  delete camera.userData.scroll58;
  camera.position.copy(people[1].position);camera.position.y+=1;
  zone.update(1,.016,camera);
  assert.equal(people[1].visible,false);
  assert.equal(people[2].visible,true);
  camera.position.set(12,3,-14);zone.update(2,.016,camera);
  assert.ok(people.every(p=>p.visible));
});
