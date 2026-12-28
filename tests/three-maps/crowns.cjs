/* node tests/three-maps/crowns.cjs
 * 使用遊戲附的 Three.js、GLTFLoader、雲湖基本角色和真正的六個 GLB。
 * Node 下無 DOM，略過角色臉部圖片的解碼和 WebGL 顯示。 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../../public/three-maps');
const file=p=>fs.readFileSync(path.join(dir,p)),bin=p=>{const b=file(p);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const T=global.THREE=require(path.join(dir,'three.min.js'));
global.window=global.self=global;
global.Image=class{set src(x){queueMicrotask(()=>this.onload())}};
global.fetch=async url=>({ok:true,arrayBuffer:async()=>bin(url.split('?')[0])});
require(path.join(dir,'load.js'));
const calls=[],pending=[];
let block=false;
T.GLTFLoader.prototype.loadAsync=function(url){
 calls.push(url);return new Promise((ok,no)=>{
  const run=()=>this.parse(bin(url),'',ok,no);
  if(block)pending.push(run);else run();
 });
};
require(path.join(dir,'lakecrowns.js'));require(path.join(dir,'lakeme.js'));
const C=LakeCrowns,cam=new T.PerspectiveCamera();global.Lake={ctx:{camera:cam}};
const frame=async (hero,dt=.3)=>{
 LakeMe.animate(hero,hero.userData.body.userData,.1,dt);
 await new Promise(setImmediate);
};
const user=g=>g.userData.body.userData;
const crown=g=>user(g).J.head.children.find(o=>o.name.startsWith('雲湖 · '));
async function character(layer=0){
 const hero=new T.Group(),tmp=new T.Group();
 tmp.layers.set(layer); hero.add(tmp);new T.Scene().add(hero);
 assert(await LakeMe.put(hero,tmp));
 user(hero).hat.push({visible:true},{visible:false});
 return hero;
}
(async()=>{
 const url=file('index.html').toString(),main=file('lake.js').toString();
 for(const name of ['lakecrowns.js','lake.js','lakeme.js'])assert(url.includes('src="'+name+'?v='));
 assert(url.indexOf('lakecrowns.js')>url.indexOf('src="lake.js?'));
 assert(main.includes("gift:'梅花髮飾'")&&main.includes("gift:'雛菊花環'")&&main.includes("prize(id,'青山玉簪','頭飾'"));
 const all=['青山玉簪','梅花髮飾','雛菊花環'],ids=['Jade','Plum','Daisy'];
 const old={main:7,got:[{name:'虹橋屏風'}],side:{},lakeCrown:'Jade'};
 const hero=await character(),shade=await character(5),mirror=await character(2);
 let writes=0;
 const save=()=>writes++;
 C.connect(old,save);
 assert(!C.book()&&!C.toggle('Jade')&&!C.toggle('unknown'));
 await frame(hero);assert(!crown(hero));assert.equal(calls.length,0);assert.equal(writes,0);
 const s={main:32,got:all.map(name=>({name})),side:{cl_s04:1,cl_s06:1}};
 const before=JSON.stringify(s);
 C.connect(s,save);
 for(const [idx,id] of ids.entries()){
  assert(C.book().includes(all[idx]));assert(C.toggle(id));
  assert.equal(s.lakeCrown,id);
  assert(C.book().includes('卸下'));
  C.connect(JSON.parse(JSON.stringify(s)),save);
  cam.position.z=2;
  await frame(hero);await frame(shade);await frame(mirror);
  const front=crown(hero),low=crown(shade);
  assert.equal(front.name,'雲湖 · '+all[idx]);
  assert.equal(front.parent,user(hero).J.head);
  assert(user(hero).hat.every(o=>!o.visible));
  assert(front.geometry.index.count/3<=12000&&front.geometry.index.count/3>5000);
  assert(low.geometry.index.count/3<=3500);
  assert.equal(low.geometry,crown(mirror).geometry);
  assert.equal(low.layers.mask,32);assert.equal(crown(mirror).layers.mask,4);
  assert(low.castShadow&&!front.castShadow);
  for(const ob of [front,low]){
   assert(ob.material.vertexColors&&ob.material.side===T.DoubleSide&&!ob.material.transparent);
   assert(ob.geometry.attributes.color&&ob.geometry.attributes.normal);
   assert(ob.position.y>.14&&ob.position.y<.2);
   assert(ob.scale.x>.28&&ob.scale.x<.37);
   assert.equal(ob.geometry.groups.length,0);
  }
  cam.position.z=9;await frame(hero);assert.equal(crown(hero).geometry,low.geometry);
  cam.position.z=7;await frame(hero);assert.equal(crown(hero).geometry,low.geometry);
  cam.position.z=4;await frame(hero);assert.equal(crown(hero).geometry,front.geometry);
  const antler=new T.Group(),cap=user(hero).skin.head;
  cap.add(antler);await frame(hero);assert(!crown(hero));
  cap.remove(antler);await frame(hero);assert(crown(hero));
  C.connect(s,save);assert(C.toggle(id));await frame(hero);
  assert(!crown(hero));assert.deepEqual(user(hero).hat.map(o=>o.visible),[true,false]);
  assert(s.lakeCrownAt>0);assert.equal(JSON.stringify({...s,lakeCrownAt:undefined}),before);
 }
 assert.equal(new Set(calls).size,6);assert.equal(calls.length,6);
 // 換上另一款後，上一個已開始的載入不可蓋回去。
 delete require.cache[require.resolve(path.join(dir,'lakecrowns.js'))];
 require(path.join(dir,'lakecrowns.js'));
 // 小鎮已經戴著梅花髮飾：雲湖不再畫一次；拿下來就藏起來；換另一頂就換過去
 {const me=Object.getOwnPropertyDescriptors(LakeMe),fake=(h,at)=>Object.defineProperties(LakeMe,{head:{configurable:true,get:()=>h},at:{configurable:true,get:()=>at}});
  const q={got:all.map(name=>({name})),side:{}},T0=Date.now()+5e6;block=false;fake('hl_plum',T0);
  const K=LakeCrowns;K.connect(q,save);assert(/梅花髮飾<small>佩戴中/.test(K.book()));await frame(hero);assert(!crown(hero));assert(user(hero).hat[0].visible);
  K.toggle('Plum');assert(q.lakeCrownAt>T0&&!q.lakeCrown);await frame(hero);assert(!crown(hero)&&!user(hero).hat[0].visible);
  K.toggle('Jade');await frame(hero);assert.equal(crown(hero).name,'雲湖 · 青山玉簪');assert(!user(hero).hat[0].visible);
  K.toggle('Plum');await frame(hero);assert(!crown(hero));assert(user(hero).hat[0].visible);
  fake('h_xsanta',q.lakeCrownAt+9);K.connect(q,save);assert(!K.book().includes('佩戴中'));await frame(hero);assert(!crown(hero)&&user(hero).hat[0].visible);
  Object.defineProperties(LakeMe,{head:me.head,at:me.at});user(hero).hat[0].visible=true;user(hero).hat[1].visible=false;user(hero).lakeBare=false}
 delete require.cache[require.resolve(path.join(dir,'lakecrowns.js'))];
 require(path.join(dir,'lakecrowns.js'));
 const c=LakeCrowns;c.connect(s,save);block=true;
 c.toggle('Plum');await frame(hero);c.toggle('Daisy');await frame(hero);
 assert.equal(pending.length,2);
 pending[1]();await new Promise(setImmediate);pending[0]();await new Promise(setImmediate);
 assert.equal(crown(hero).name,'雲湖 · 雛菊花環');
 c.toggle('Daisy');await frame(hero);assert(!crown(hero));
 // 舊版收藏顯示、重新開簿、發獎圖、切換與收回。
 const ui={},listeners=new Map(),section={setAttribute(){}};
 let page=null,click,ns=0;
 const panel={querySelector:q=>q==='article'?page:null,addEventListener:(k,f)=>{click=f}};
 global.LakeStory={S:{got:[{name:'青山玉簪'}]},save:()=>ns++};
 global.document={getElementById:k=>k==='lk'?ui:panel,createElement:()=>section};
 global.MutationObserver=class{constructor(f){this.f=f}observe(target){listeners.set(target,this.f)}};
 delete require.cache[require.resolve(path.join(dir,'lakecrowns.js'))];
 require(path.join(dir,'lakecrowns.js'));
 page={querySelector:q=>page.section,insertBefore:n=>{page.section=n}};
 listeners.get(panel)();
 assert(section.innerHTML.includes('青山玉簪')&&!section.innerHTML.includes('梅花髮飾'));
 const press=id=>click({target:{closest:()=>({dataset:{crown:id}})},stopPropagation(){}});
 press('Plum');assert.equal(ns,0);
 press('Jade');assert.equal(ns,1);assert.equal(LakeStory.S.lakeCrown,'Jade');
 assert(section.innerHTML.includes('卸下'));press('Jade');assert.equal(ns,2);assert(!LakeStory.S.lakeCrown);
 let picture='';
 listeners.get(ui)([{addedNodes:[{id:'lkPic',classList:{contains:()=>true},querySelector:()=>({textContent:'青山玉簪',insertAdjacentHTML:(where,x)=>picture=x})}]}]);
 assert(picture.includes('Jade.webp'));
 console.log('PASS Three r'+T.REVISION+' · 3 paired models, quest ownership, reload, equip, restore, layers, antlers, cache and late loads');
})().catch(e=>{console.error(e);process.exitCode=1});
