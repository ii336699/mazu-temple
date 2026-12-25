function shadeShiming31(o,shine){
 const variants=new Map();
 o.traverse(n=>{
  if(!n.isMesh)return;
  const src=n.material;
  // The actor carries several UV islands across each iris. Close the eyelid on
  // the original albedo using bind-space coordinates across those seams.
  const bi=n.morphTargetDictionary?.Blink,blink63={value:0};
  if(bi!=null){
   const attr=n.geometry.morphAttributes.position[bi];
   if(n.geometry.morphTargetsRelative)attr.array.fill(0);
   else attr.array.set(n.geometry.attributes.position.array);
   attr.needsUpdate=true;
   n.onBeforeRender=()=>{blink63.value=n.morphTargetInfluences[bi]};
  }
  let m=variants.get(src);
  if(!m){
   m=src.clone();m.userData.noSnow=1; m.normalMap=m.metalnessMap=m.roughnessMap=null;m.metalness=0;m.roughness=1;
   m.customProgramCacheKey=()=>bi==null?'moonInkRobe31':'moonInkFace63';
   m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 inkNormal31;varying float inkY31;\n'+sh.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ninkNormal31=normalize(transformedNormal);inkY31=position.y;');
    sh.uniforms.shine33=shine;
    if(bi!=null){
     sh.uniforms.blink63=blink63;
     sh.vertexShader='varying vec3 rest63;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest63=position;');
     sh.fragmentShader='uniform float blink63; varying vec3 rest63;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       if(blink63>.002 && rest63.z>.106 && rest63.y>.599 && rest63.y<.687){
        float x=(abs(rest63.x)-.070)/.041;
        float y=rest63.y-.644-.004*x;
        float r=length(vec2(x,y/.031));
        float lid=.030-.044*blink63+.008*x*x;
        float cover=(1.-smoothstep(.88,1.16,r))*smoothstep(lid-.005,lid+.004,y)*smoothstep(.01,.37,blink63);
        cover=max(cover,smoothstep(.7,.99,blink63)*(1.-smoothstep(.81,1.15,r)));
        vec3 skin=vec3(.78,.53,.403)*(1.-.087*x);
        diffuseColor.rgb=mix(diffuseColor.rgb,skin,cover);
        float lash=(1.-smoothstep(.001,.0039,abs(y-lid)))*(1.-smoothstep(.66,.96,abs(x)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.033,.022),lash*smoothstep(.35,.84,blink63));
       }`);
    }
    sh.fragmentShader='uniform float shine33;varying vec3 inkNormal31;varying float inkY31;\n'+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
      vec3 nn=normalize(inkNormal31);
      vec3 albedo=diffuseColor.rgb;
      float cloth=(1.-smoothstep(.23,.30,inkY31))*smoothstep(.028,.09,inkY31);
      float pale=smoothstep(.24,.65,albedo.r)*smoothstep(.31,.60,albedo.g);
      albedo=mix(albedo,albedo*vec3(.10,.57,.53),cloth*pale);
      albedo=pow(max(albedo,vec3(0.)),vec3(.87));
      float key=dot(nn,normalize(vec3(-.44,.76,.67)));
      float lit=smoothstep(-.055,.065,key),top=smoothstep(.69,.88,key);
      vec3 fill=mix(vec3(.72,.72,.87),vec3(.96,.97,1.),lit)+vec3(.075,.066,.045)*top;
      float edge=pow(clamp(1.-abs(nn.z),0.,1.),3.);
      outgoingLight=albedo*mix(fill,vec3(1.),.46)+edge*vec3(.045,.044,.077)*max(0.,nn.y);
      outgoingLight=mix(outgoingLight,vec3(1.,.88,.68)+edge*vec3(.1,.13,.22),shine33);
      gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
   };
   variants.set(src,m);
  }
  n.material=m;
 });
}
async function mountMoon(T,scene,zone,progress=()=>{}){
 const loader=new T.GLTFLoader(),group=new T.Group();scene.add(group);
 const models={},D=zone.story;
 const specs=[
 ['Hulu',-60.39,-23.77,1.24],['Xiaoli',-80.8,-39,1.54],['Yueya',0,0,.98],
 ['Shiming-II',-3.04,2.3,1.64],['Astronomer',63.48,-28.48,1.47],['Mochi',40,-66.2,1.3],['Feather',-71,-13.8,1.8],['Trail',-77.9,-36.2,3.3],['SproutLight',-78.8,-37.2,1.5],['TunedChime',-70,-14,1.4],['FireflyLamp',-33,-69,1.25],['RiceBall',-79,-36,1.5],['Clipping',-31.36,-69,1.25],['Antlers',-22,81.2,1.3],['FoxTail',-80,-37.3,1.15],['Shard1',0,0,1.5],['Shard2',0,0,1.5],['Shard3',0,0,1.5],['Altar',0,45,1.3],['Dango',0,45,1.25],['Susuki',-.61,45,1.25],['FestivalLight',.63,45,1.28],['Lunchbox',-32,-68.8,1.5],['MirrorGate',55,38.45,1],['MoonFish',54,36,1.2],['HaruChime',0,0,1],['LostMoon',55,30,1.6],['MoonLantern',41,-66.5,1.5]];
 let done=0;const queue=specs.slice();await Promise.all(Array.from({length:4},async()=>{while(queue.length){const [key,x,z,s]=queue.shift();
 const gltf=await loader.loadAsync('models/'+key+'.glb'),o=gltf.scene;group.add(o);o.position.set(x,zone.ground(x,z),z);o.scale.setScalar(s);models[key]=o;o.userData.clips=gltf.animations;progress(++done,specs.length)}
 }));
 const actors=(await loader.loadAsync('/v35/moon67/hosts59.glb?v=66')).scene;
 for(const [key,name,x,z] of [['Bear','熊熊大人',-5.55,45.24],['Cat','貓三妹',5.55,45.24],['Rabbit','兔掌櫃',-23.05,78.54]]){
   const a=actors.getObjectByName(key),root=new T.Group();a.material=a.material.clone();
   a.material.metalness=0;a.material.emissiveMap=a.material.map;a.material.emissive.setScalar(.24);
   root.name=name;a.scale.setScalar(key==='Rabbit'?3.75:4.3);root.add(a);group.add(root);
   root.position.set(x,zone.ground(x,z),z);models[key]=root;
 }

 // Shared by the journal and collection views, without an extra scene light.
 models.Antlers.traverse(n=>{
   if(!n.isMesh||!n.material.emissive)return;
   const m=n.material=n.material.clone();
   if(m.map)m.emissiveMap=m.map;
   m.emissive.setRGB(.34,.20,.042);
 });
 const heroine=models['Shiming-II'],mix=new T.AnimationMixer(heroine),mo=models.Mochi,fish=models.MoonFish;
 for(const n of ['Dango','Susuki','FestivalLight'])models[n].position.y=models.Altar.position.y+.667*1.3;
 const shine={value:0};shadeShiming31(heroine,shine);
 const fox=models.Xiaoli,owl=models.Hulu,spirit=models.Yueya;
 fox.name='小銀';owl.name='呼嚕';mo.name='小影';
 fox.rotation.y=.79;owl.rotation.y=-.62;
 owl.position.y=zone.ground(-69.65+12.46*.61394,-15.164-12.46*.78935)+4.32+.13*Math.cos(7)+.331;
 const wisps=scene.getObjectByName('月芽');
 wisps.add(spirit);spirit.position.set(0,0,0);
 // A single transparent sprite follows the sprite's parent even in hide-and-seek.
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'#fff6bafa');grad.addColorStop(.28,'#ffdc89bc');grad.addColorStop(.53,'#ffd59a40');grad.addColorStop(.78,'#ffd59a0b');grad.addColorStop(1,'#ffdabc00');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true}));
 halo.material.userData.noSnow=1;halo.position.set(0,.51,0);wisps.add(halo);
 spirit.traverse(n=>{
  if(!n.isMesh)return;
  const eyes=n.name==='Blink'||n.name==='Smile';
  n.material=new T.MeshBasicMaterial({vertexColors:true,color:eyes?0xffffff:0xfff2db});
  n.material.userData.noSnow=1;
 });
 // A red knot on the actual fifth-row chime gives the paper a visible home.
 const knot47=new T.Group(),cord47=new T.MeshLambertMaterial({color:0xc72431,emissive:0x5a080c});
 const silk47=new T.TorusGeometry(.073,.016,5,16);
 for(const side of [-1,1]){
   const bow=new T.Mesh(silk47,cord47);bow.position.x=side*.062;bow.scale.y=.58;bow.rotation.z=side*.46;knot47.add(bow);
   const end=new T.Mesh(new T.BoxGeometry(.034,.155,.018),cord47);end.position.set(side*.035,-.077,0);end.rotation.z=side*.36;knot47.add(end);
 }
 models.HaruChime.add(knot47);knot47.position.set(0,.11,.14);
 const blink=spirit.getObjectByName('Blink');
 const companions=[fox,owl].map(o=>{
  o.traverse(n=>{
   if(!n.isSkinnedMesh)return;
   n.frustumCulled=false;
   const src=n.material;
  // The actor carries several UV islands across each iris. Close the eyelid on
  // the original albedo using bind-space coordinates across those seams.
  const bi=n.morphTargetDictionary?.Blink,blink63={value:0};
  if(bi!=null){
   const attr=n.geometry.morphAttributes.position[bi];
   if(n.geometry.morphTargetsRelative)attr.array.fill(0);
   else attr.array.set(n.geometry.attributes.position.array);
   attr.needsUpdate=true;
   n.onBeforeRender=()=>{blink63.value=n.morphTargetInfluences[bi]};
  }
   const m=n.material=new T.MeshLambertMaterial({map:src.map,skinning:true,side:src.side,color:0xb6b1be,emissive:0x978f9e,emissiveMap:src.map});
   m.userData.noSnow=1;
  });
  const mixer=new T.AnimationMixer(o);
  const idle=mixer.clipAction(o.userData.clips[0]).play();
  const curious=mixer.clipAction(o.userData.clips[1]).setEffectiveWeight(0).play();
  return {o,mixer,idle,curious,weight:0};
 });
 // Bake two upper-body poses once in actor space, including separate face and clothing meshes.
 // Only the two weights change while the character is nearby.
 function breathingPose70(root,period,phase,amplitude){
  root.updateMatrixWorld(true);
  const inv=root.matrixWorld.clone().invert(),parts=[],bounds=new T.Box3(),v=new T.Vector3();
  root.traverse(n=>{
   if(!n.isMesh)return;
   const mat=new T.Matrix4().multiplyMatrices(inv,n.matrixWorld),pos=n.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)bounds.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(mat));
   parts.push({n,mat,pos});
  });
  const height=bounds.max.y-bounds.min.y,center=bounds.getCenter(new T.Vector3()),weights=[];
  for(const {n,mat,pos} of parts){
   const local=new T.Matrix3().setFromMatrix4(mat.clone().invert());
   const lift=new T.BufferAttribute(new Float32Array(pos.count*3),3),nod=lift.clone();
   let active=false;
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(mat);
    const y=(v.y-bounds.min.y)/height,x=v.x-center.x,z=v.z-center.z;
    const rise=T.MathUtils.smoothstep(y,.20,.54),head=T.MathUtils.smoothstep(y,.43,.59);
    if(!rise)continue;
    active=true;
    const chest=rise*(1-head);
    v.set(.036*x*chest,.016*height*rise,.054*z*chest+.003*height*rise).applyMatrix3(local);
    lift.setXYZ(i,v.x,v.y,v.z);
    v.set(0,z*.034*head,-(y-.51)*height*.034*head).applyMatrix3(local);
    nod.setXYZ(i,v.x,v.y,v.z);
   }
   if(!active)continue;
   n.geometry=n.geometry.clone();
   n.geometry.morphTargetsRelative=true;
   n.geometry.morphAttributes.position=[lift,nod];
   n.updateMorphTargets();
   n.material=n.material.clone();n.material.morphTargets=true;
   weights.push(n.morphTargetInfluences);
  }
  return {root,period,phase,amplitude,weights};
 }
 const breathing70=[breathingPose70(models.Bear,4.2,.4,1),breathingPose70(models.Cat,3.55,2.6,.96),
  breathingPose70(models.Rabbit,3.24,4.2,1.06),breathingPose70(models.Astronomer,4.7,1.6,.87)];
 const bones70=[[fox,'Xiaoli_Spine',3.62,1.3,.006],[owl,'Hulu_Spine',3.06,3.5,.009],[heroine,'Chest',4.25,.2,.006]].map(([root,name,period,phase,amp])=>{
  const bone=root.getObjectByName(name);
  return {root,bone,period,phase,amp,y:bone?.position.y};
 });
 function breath70(t,period,phase){
  const a=t*6.2831853/period+phase+.11*Math.sin(.63*t+phase);
  return .5-.48*Math.cos(a)+.066*Math.sin(2*a);
 }
 function breathe70(t,cam){
  for(const a of breathing70){
   if(!a.root.visible||a.root.position.distanceToSquared(cam.position)>1600)continue;
   const chest=breath70(t,a.period,a.phase)*a.amplitude,head=breath70(t-.21,a.period,a.phase)*a.amplitude;
   for(const w of a.weights){w[0]=chest;w[1]=head}
  }
  for(const a of bones70){
   if(!a.bone)continue;
   const idle=a.root!==heroine||(!D.cinema33&&(lastAction?.getClip().name==='TreeWait'||lastAction?.paused));
   a.bone.position.y=a.y+(idle&&a.root.visible&&a.root.position.distanceToSquared(cam.position)<1600?a.amp*breath70(t,a.period,a.phase):0);
  }
 }
 function tickAnimals31(t,dt,cam){
  if(!cam)return;
  breathe70(t,cam);
  for(const a of companions){
   const d=a.o.position.distanceToSquared(cam.position);
   a.o.visible=d<90*90||!scene.fog.density;
   if(d>40*40)continue;
   a.weight+=((d<50?1:0)-a.weight)*(1-Math.exp(-dt*3));
   a.idle.setEffectiveWeight(1-a.weight);a.curious.setEffectiveWeight(a.weight);a.mixer.update(dt);
  }
  halo.scale.setScalar(2.24+.13*Math.sin(t*2.6));halo.material.opacity=.39+.084*Math.cos(2.6*t);
  if(blink)blink.scale.y=.1+.9*Math.min(1,Math.abs(t%4.1-2)*10);
 }
 const swim=new T.AnimationMixer(fish);
 swim.clipAction(fish.userData.clips[0]).play();
 for(const k of ['RiceBall','Clipping','Lunchbox','Feather','Trail','TunedChime','SproutLight','FoxTail','FireflyLamp','Antlers','MirrorGate','LostMoon','MoonLantern','MoonFish','Shard1','Shard2','Shard3'])models[k].visible=false;
 // Fragments are shown only at the moment of recovery by the chapter.
 for(const key of ['Astronomer','Mochi','Trail','RiceBall','Clipping','FireflyLamp','Lunchbox','Altar','MirrorGate','MoonLantern']){
 const o=models[key],box=new T.Box3().setFromObject(o);
 o.position.y+=zone.ground(o.position.x,o.position.z)-box.min.y+.008;
 }
 const moBase47=mo.position.y-zone.ground(mo.position.x,mo.position.z);
 models.Astronomer.rotation.y=-.44;
 const personal={complete:false,mirror:false,festival:true},lamp=new T.PointLight(0xffde8c,1,4);scene.add(lamp);
 // Always one lamp in the count of lights, dark while the lantern is not shown. A lamp that
 // came and went with the lantern had every paint of the hills made again (12/25).
 lamp.updateMatrixWorld=()=>{const L=models.MoonLantern;L.updateWorldMatrix(true,false);lamp.matrixWorld.copy(L.matrixWorld)};
 Object.defineProperty(lamp,'intensity',{get(){for(let o=models.MoonLantern;o;o=o.parent){if(!o.visible)return 0;if(o===scene)return 1}return 0},set(){}});
 const sun=new T.DirectionalLight(0xffead1,0);sun.position.set(-40,70,22);scene.add(sun);
 let lastAction;function play(name){
 let clip=heroine.userData.clips.find(o=>o.name===name);if(!clip)return;
 mix.stopAllAction();heroine.visible=true;
 for(const o of [heroine])o.traverse(node=>{if(node.isSkinnedMesh)node.frustumCulled=false});
 if(['TreeWait','MoonDuet','Farewell'].includes(name))heroine.position.set(-3.04,zone.ground(0,0)+6.58,2.3);
 else heroine.position.set(-1.48,zone.ground(-1.48,3.27),3.27);
 const action=mix.clipAction(clip).reset();if(!['TreeWait','MoonDuet'].includes(name)){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}lastAction=action;action.play()
 }
 function setComplete(b){personal.complete=b;zone.setBloom(b);heroine.visible=!b}
 function setMirror(b){personal.mirror=b;models.LostMoon.visible=b;D.mirror.value=b?1:0}
 function festival(b){for(const n of ['Dango','Susuki','FestivalLight'])models[n].visible=b;personal.festival=b}
 mix.addEventListener('finished',e=>{if(e.action.getClip().name==='Farewell')setComplete(true)});
 setComplete(false);setMirror(false);festival(false);play('TreeWait');
 models.LostMoon.position.y=3.1;const original=zone.update;
 zone.update=(t,dt,cam,r)=>{
 tickAnimals31(t,dt||0,cam);if(!D.cinema33)mix.update(dt||0);swim.update(dt||0);
 // No passive roadside quest pickups.
 const f=D.cinema33?D.cinema33.fade:lastAction?.getClip().name==='Farewell'? Math.min(1,Math.max(0,(lastAction.time-2.76)/.89)):0;
 heroine.traverse(obj=>{if(obj.isSkinnedMesh&&!obj.userData.depthOnly42){
 for(const m of [].concat(obj.material)){
 const base=m.userData.initial??={opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite};
 const blend=base.transparent||f>0;
 if(m.transparent!==blend){m.transparent=blend;m.needsUpdate=true}
 m.depthWrite=f>0?false:base.depthWrite;m.opacity=base.opacity*(1-f*f*(3-2*f))}
 }});
 const p=typeof window.MZ_TOD==='number'?window.MZ_TOD:(Date.now()%1440000)/1440000;
 const smooth63=(a,b)=>{const u=Math.max(0,Math.min(1,(p-a)/(b-a)));return u*u*(3-2*u)};
 const light63=1-smooth63(.32,.54)+smooth63(.86,1);
 let day=personal.complete?light63:0;
 if(personal.complete&&D.after63){
   day=light63+(D.day.value-light63)*Math.exp(-Math.min(.25,dt||0)*.6);
   if(Math.abs(day-light63)<.002)D.after63=false;
 }
 if(personal.mirror)day=0;
 if(D.cinema33){day=D.cinema33.dawn;D.after63=day>0}
 D.day.value=day;sun.intensity=day*1.1;scene.fog.color.set(0x222c50).lerp(new T.Color(0xa8c8e0),day);
 let x=39.83+.54*Math.sin(t*1.39),z=-66.44+.32*Math.cos(t*1.9);mo.position.set(x,zone.ground(x,z)+moBase47+.18*Math.abs(Math.sin(t*5)),z);mo.rotation.y=.62+.65*Math.cos(t*1.39);
 fish.position.set(54+1.16*Math.sin(t),2.16+.075*Math.sin(t*4),36+.45*Math.cos(t));fish.rotation.y=t;
 original(t,dt,cam,r);
 const bell=models.HaruChime;bell.visible=D.winds[1][0].visible;
 if(bell.visible){D.winds[1][0].getMatrixAt(36,bell.matrix);bell.matrix.decompose(bell.position,bell.quaternion,bell.scale);bell.translateY(-.52*bell.scale.y);bell.scale.multiplyScalar(1.57)}
 };
 return zone.quest={play,setComplete,setMirror,festival,models,personal,mix,shine}
}
