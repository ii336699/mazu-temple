/* 西山月洞門 • r128 / Blender. Local +Z points back down the trail.
   The four stone lights share one model and two instanced draws. */
(()=>{
'use strict';
function shimmer(T,parent) {
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  const n=33,p=new Float32Array(n*3),phase=new Float32Array(n);
  for(let i=0;i<n;i++){
    const angle=i*2.399963, r=1.16*Math.sqrt((i+.5)/n);
    p[3*i]=r*Math.cos(angle);p[3*i+1]=1.35+r*Math.sin(angle);p[3*i+2]=.10+.65*(i%9)/9;
    phase[i]=i*5.21;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(p,3));
  geo.setAttribute('phase',new T.BufferAttribute(phase,1));
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{t:{value:0},px:{value:1}},
    vertexShader:`uniform float t, px; attribute float phase; varying float strength;
      void main(){
        float k=t*(.74+.17*cos(phase))+phase;
        vec3 a=position+vec3(.065*sin(k),.155*cos(k),.07*cos(.6*k));
        vec4 v=modelViewMatrix*vec4(a,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(px*(.052+.023*sin(phase))/max(1.,-v.z),2.,18.);
        strength=(.52+.46*sin(1.7*k))*(1.-smoothstep(18.,32.,-v.z));
      }`,
    fragmentShader:`varying float strength;void main(){
      vec2 d=gl_PointCoord-.5;float l=dot(d,d);
      gl_FragColor=vec4(1.,.82,.45,strength*(exp(-l*19.)*.54+exp(-l*128.)));
    }`
  });
  const stars=new T.Points(geo,mat);
  stars.name='微光';stars.renderOrder=3;stars.raycast=()=>{};
  stars.onBeforeRender=renderer=>{
    mat.uniforms.t.value=performance.now()*.001;
    mat.uniforms.px.value=renderer.domElement.height;
  };
  parent.add(stars);
}
function install(T,root,ground,doc){
  const tr=window.MZ_YUNHU_TRAIL, gate=doc.scene.getObjectByName('Yunhu'), lamp=doc.scene.getObjectByName('Guide');
  if(!gate||!lamp)throw Error('找不到月洞門或石燈');
  const shared=new Map();
  doc.scene.traverse(m=>{
    if(!m.isMesh)return;
    const old=m.material;
    let mat=shared.get(old);
    if(!mat){
      const key=old.name;
      if(key==='Lake'||key==='Silk'){
        mat=new T.MeshBasicMaterial({name:key,vertexColors:key==='Silk',map:old.map||null,side:T.DoubleSide,toneMapped:false});
      }else{
        mat=old;mat.roughness=.85;mat.metalness=0;
        // A little diffuse fill in the shadows under the eaves.
        if(key==='Painted'){mat.emissiveMap=mat.map;mat.emissive.setRGB(.17,.15,.13);}
      }
      shared.set(old,mat);
    }
    if(mat.name==='Lake')tr.door=m;
    m.material=mat;m.castShadow=mat.name!=='Lake'&&mat.name!=='Silk';
    m.receiveShadow=m.castShadow;m.userData.noMerge=1;
  });
  const pair=tr.center(-110.5);
  const sockets=[[-118.8,-182.35,1],[-119.7,-177.65,1],[-110.5,pair-2.05,.83],[-110.5,pair+2.05,.83]];
  const lighting=new T.Group();lighting.name='山徑石燈';root.add(lighting);
  lamp.traverse(o=>{
    if(!o.isMesh)return;
    const stones=new T.InstancedMesh(o.geometry,o.material,sockets.length);
    stones.name='西山・石燈';stones.position.set(tr.x,tr.y,tr.z);
    const m=new T.Matrix4();
    sockets.forEach(([x,z,size],i)=>{
      m.makeScale(size,size,size).setPosition(x-tr.x,ground(x,z)-tr.y-.02,z-tr.z);
      stones.setMatrixAt(i,m);
    });
    stones.castShadow=o.castShadow;stones.receiveShadow=o.receiveShadow;
    stones.userData.noMerge=1;stones.instanceMatrix.needsUpdate=true;stones.frustumCulled=false;
    lighting.add(stones);
  });
  gate.rotation.y=Math.PI/2;
  gate.position.set(tr.x,tr.y-.01,tr.z);gate.userData.noMerge=1;
  shimmer(T,gate);root.add(gate);root.updateMatrixWorld(true);return lighting;
}
window.MZ_YUNHU_GATE=function(T,root,ground){
  const tr=window.MZ_YUNHU_TRAIL;
  let loading=false,lighting=null,next=0,attempt=0;
  function step(){
    const av=window.MZ_LIFEX?.meAv?.(), pos=av?.pos;
    // Only pay for the GLB on the west side. Standalone map previews have no avatar.
    const near=!pos||Math.hypot(pos.x-tr.x,pos.y-tr.z)<78;
    if(lighting){lighting.visible=near;return;}
    if(loading||!near||performance.now()<next||!T.GLTFLoader)return;
    loading=true;
    new T.GLTFLoader().loadAsync('/v35/yunhu.glb?v=1').then(doc=>{
      lighting=install(T,root,ground,doc);
    }).catch(err=>{
      next=performance.now()+Math.min(60000,3000*2**attempt++);
      console.warn('西山月洞門載入失敗，稍後重試',err);
    }).finally(()=>{loading=false});
  }
  tr.update=step;
  if(!window.MZ_LIFEX&&!window.document?.getElementById?.('loading'))step();
};
})();
