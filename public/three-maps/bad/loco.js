/* 赤砂號 07：主委的火車模型（12/25 23:16，原名枕木號；12/26 00:37 主委說還是叫赤砂號，車頭的牌子也改了）。1～4 是修復的四個階段，5 是修好會跑的整列車（輪子、連桿、活塞、白煙都會動）。
   檔案在 models/train/，做法見 tools/train/pack.py。模型車頭朝 −X、鋼軌頂面 Y=0；放進遊戲一律等比例縮成 K 倍，
   中心線以車頭正中間為 0（跟以前的火車同一套座標，其他程式的位置才對得上）。 */
(()=>{'use strict';
const B=window.BD,{T,V}=B,{abs,min,max,atan2,hypot}=Math;
const K=.88,YO=.105,BASE=()=>(window.BD_BASE||'')+'models/train/',VER='?v=2';
/* 每一節：在模型裡的起點、長度、前後轉向架到中心的距離 */
const CARS=[[0,10,2.9],[10,9,2.29],[19,9,2.29],[28,9,2.29]],OFF=CARS.map(([x,l])=>-(x+l/2-5)*K);
const TR=B.TRAIN={K,YO,OFF,CARS,SPD:3.45*K,stack:V((2-5)*K,4.5*K+YO,0)};
const buf={},get=f=>buf[f]||(buf[f]=fetch(BASE()+f+VER).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r.arrayBuffer()}).catch(e=>{delete buf[f];throw e}));
const parse=async f=>{const b=await get(f);return new Promise((ok,no)=>new T.GLTFLoader().parse(b.slice(0),'',ok,no))};
const tx={},tex=(f,srgb)=>tx[f]||(tx[f]=new Promise((ok,no)=>new T.TextureLoader().load(BASE()+f+VER,t=>{t.flipY=false;if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=4;ok(t)},undefined,()=>{delete tx[f];no(Error(f))})));
/* 場景裡沒有環境反射，金屬全開會變黑，所以金屬感只留三成，顏色照原圖 */
const ms={},skin=async(k,sk)=>{const id=k+(sk?'s':'');if(ms[id])return ms[id];const [m,r]=await Promise.all([tex('skin_'+k+'.webp',1),tex('mr_'+k+'.webp')]);return ms[id]||(ms[id]=new T.MeshStandardMaterial({map:m,roughnessMap:r,metalnessMap:r,metalness:.3,roughness:1,vertexColors:true,side:T.DoubleSide,shadowSide:T.BackSide,skinning:!!sk}))};
const hold=(g,i)=>{const h=new T.Group();h.name='赤砂號';h.scale.setScalar(K);h.position.set(-CARS[i][1]/2*K,YO,0);h.userData.keep=1;g.add(h);return h};
const dress=(o,m)=>{o.material=m;o.castShadow=o.receiveShadow=true;o.userData.keep=1;return o};
/* 修復中的車（1～4）：車頭放進 a、車廂放進 b。回傳 {off()} */
TR.fixing=async(n,a,b)=>{const [e,c,m]=await Promise.all([parse('e'+n+'.glb'),parse('c'+n+'.glb'),skin('fix')]);const L=[];for(const [g,i,p] of[[e,0,a],[c,1,b]]){const h=hold(p,i);g.scene.traverse(o=>{if(o.isMesh)dress(o,m)});h.add(g.scene);L.push(h)}return {n,L,roll(){},off(){for(const h of L){h.parent?.remove(h);h.traverse(o=>o.geometry&&o.geometry.dispose())}}}};
/* 修好的整列車（5）：gs 是四節各自的群組，轉彎的時候每一節自己轉 */
TR.running=async gs=>{const [g,m]=await Promise.all([parse('run.glb'),skin('run',1)]),S=g.scene,F=n=>S.getObjectByName(n),mx=new T.AnimationMixer(S),clip=T.AnimationClip.findByName(g.animations,'RunInPlace'),ac=mx.clipAction(clip).play();mx.update(0);const L=[],NM=['Engine07','Coach1','Coach2','Coach3'];let steam=null;
 gs.forEach((p,i)=>{const o=F(NM[i]+'_origin'),q=F(NM[i]+'_mesh'),h=hold(p,i);o.position.set(0,0,0);h.add(o,q);q.traverse(k=>{if(k.isMesh){dress(k,m);k.frustumCulled=false}});L.push(h);if(!i){const w=F('WhiteSteam'),z=F('Steam_mesh');h.add(w,z);z.traverse(k=>{if(k.isMesh){k.frustumCulled=false;k.castShadow=k.receiveShadow=false;k.material.skinning=true;k.material.transparent=true;k.material.depthWrite=false;k.userData.keep=1;steam=k}});steam.visible=false}});
 for(let i=gs.length;i<4;i++)F(NM[i]+'_mesh')?.traverse(k=>k.geometry&&k.geometry.dispose());
 return {n:5,L,steam,roll(d){mx.update(d/TR.SPD);ac.paused=false},puff(on){steam.visible=on},off(){mx.stopAllAction();for(const h of L){h.parent?.remove(h);h.traverse(o=>o.geometry&&o.geometry.dispose())}}}};
TR.warm=n=>{(n>4?['run.glb']:['e'+n+'.glb','c'+n+'.glb']).forEach(f=>get(f).catch(()=>{}));const k=n>4?'run':'fix';tex('skin_'+k+'.webp',1).catch(()=>{});tex('mr_'+k+'.webp').catch(()=>{})};
/* 別張地圖用的整列車，車頭朝 +x。模型還沒讀完以前，先用看不見的盒子佔位置（別的程式要量大小） */
B.trainSet=(n=4)=>{const G=new T.Group(),gs=[];for(let i=0;i<n;i++){const g=new T.Group();g.position.x=OFF[i];g.rotation.y=Math.PI;const b=new T.Mesh(new T.BoxGeometry(CARS[i][1]*K,3.4,2.7),B.mat('#000000'));b.position.y=1.8;b.visible=false;b.userData.keep=1;g.add(b);G.add(g);gs.push(g)}G.name='赤砂號整列';G.userData={loco:gs[0],stack:V(-TR.stack.x,TR.stack.y,0),roll(){},puff(){},ready:TR.running(gs).then(r=>{G.userData.roll=r.roll;G.userData.puff=r.puff;return r}).catch(e=>console.warn('火車模型讀不到',e))};return G};
})();
