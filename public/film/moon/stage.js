/* 電視裡播《櫻花樹下的約定》用的小舞台：丘陵照正式版的 moon.js 蓋，人物只放片尾會出現的蒔明和便當盒。
   shadeShiming31 是從正式版的 quest.js 拿來的，一個字都沒改 */
window.__moonFilmStage=(()=>{'use strict';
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

return async(T,scene,zone,B)=>{
 const loader=new T.GLTFLoader(),group=new T.Group(),D=zone.story,models={};scene.add(group);
 await Promise.all([['Shiming-II',-3.04,2.3,1.64],['Lunchbox',0,0,1]].map(async([key,x,z,s])=>{
  const gltf=await loader.loadAsync(B+'models/'+key+'.glb'),o=gltf.scene;
  o.position.set(x,zone.ground(x,z),z);o.scale.setScalar(s);o.userData.clips=gltf.animations;models[key]=o;
  if(key!=='Lunchbox')group.add(o);
 }));
 const heroine=models['Shiming-II'],mix=new T.AnimationMixer(heroine),shine={value:0};shadeShiming31(heroine,shine);
 heroine.traverse(n=>{if(n.isMesh)n.frustumCulled=false});
 const sun=scene.getObjectByName('Preview Sun'),original=zone.update,night=new T.Color(0x222c50),dawn=new T.Color(0xa8c8e0);
 zone.update=(t,dt,cam,r)=>{
  const c=D.cinema33,f=c?c.fade:0,day=c?c.dawn:0;
  heroine.traverse(obj=>{if(obj.isSkinnedMesh&&!obj.userData.depthOnly42)for(const m of [].concat(obj.material)){
   const base=m.userData.initial??={opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite},blend=base.transparent||f>0;
   if(m.transparent!==blend){m.transparent=blend;m.needsUpdate=true}
   m.depthWrite=f>0?false:base.depthWrite;m.opacity=base.opacity*(1-f*f*(3-2*f));
  }});
  D.day.value=day;sun.intensity=day*1.1;scene.fog.color.copy(night).lerp(dawn,day);
  original(t,dt,cam,r);
 };
 return {models,mix,shine,play(){},setComplete(){}};
}})();
