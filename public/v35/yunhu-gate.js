/* 西山月洞門 • r128 / Blender. Local +Z points back down the trail.
   The four stone lights share one model and two instanced draws. */
(()=>{
'use strict';
// Keep the real Cloudlake view on the original mesh. The waterline is at
// row 302 of the 512px texture. The gold follows the circle AND the jambs.
const rimGLSL=`
uniform float uLakeT, uLakeNear;
vec3 gilt(vec2 q) {
  q.x=abs(q.x);
  float edge=abs(q.y>.402 ? q.x-.264 : length(q)-.481);
  float pulse=.88+.12*sin(1.8*uLakeT+q.y*6.);
  return vec3(1.,.56,.135)*uLakeNear*pulse*
    (.62*exp2(-edge*140.)+.22*exp2(-edge*29.));
}
`;
const viewGLSL=`
float lakeHash(vec2 v){
  vec3 h=fract(v.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float lakeNoise(vec2 p) {
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(lakeHash(a),lakeHash(a+vec2(1.,0.)),b.x),
             mix(lakeHash(a+vec2(0.,1.)),lakeHash(a+1.),b.x),b.y);
}
// Window-space eye in units of one opening. The tower is on the middle
// plane, the distant bank is farther back and the ripples run up to the sill.
uniform vec3 uLakeEye;
vec3 vista(vec2 p) {
  return texture2D(map,vec2(p.x*.5+.26953125,p.y)).rgb;
}
float roof(vec2 p,vec3 rgb){
  // Use the painted edges of the five eaves, keeping each storey rigid.
  float w=abs(p.x-.5)*512., h=p.y*512.;
  float tier=floor((h-80.)/40.5),pitch=h-80.-40.5*tier;
  float overhang=34.+5.6*tier-10.*smoothstep(22.,34.,pitch);
  float body=19.+3.75*tier;
  if(h<80.){ overhang=10.;body=0.; }
  float band=1.-smoothstep(overhang,overhang+2.,w);
  float ink=1.-smoothstep(.20,.43,max(rgb.g,rgb.b));
  float paint=smoothstep(.028,.16,rgb.r-rgb.b);
  float core=(1.-smoothstep(body,body+2.,w))*smoothstep(83.,89.,h);
  return smoothstep(48.,50.,h)*band*max(core,max(ink,paint));
}
vec3 distantBank(vec2 farUV){
  float h=farUV.y,x=farUV.x;
  // Keep the summit in the visible sky at the outer limit of a side view.
  float cap=max(0.,.071-h);
  float peak=smoothstep(.776,.853,x);
  farUV.x+=clamp((x-.883)*128.,-1.,1.)*cap*.73*peak;
  vec3 back=vista(farUV);
  back=mix(back,vec3(.89,.84,.77),smoothstep(.032,.058,cap)*peak);
  // Extend the exposed slopes into the small strip hidden by the pagoda.
  float w=.062+.117*h;
  if(abs(x-.5)<w+.033){
    vec3 sky=mix(vec3(.797,.777,.754),vec3(.953,.913,.836),smoothstep(.027,.38,h));
    vec3 west=vista(vec2(.47-w,h));
    sky=mix(west,sky,smoothstep(.5-w-.028,.501,x));
    float apex=.606;
    float flank=apex-max(0.,h-.117)*.463;
    float border=.5+w;
    vec3 hill=vista(vec2(border+abs(x-border)*.60,h));
    hill=mix(hill,vec3(.889,.885,.856),(1.-smoothstep(.47,.61,x))*.54);
    float foot=smoothstep(.20,.49,h);
    float ridge=smoothstep(flank-.011-.061*foot,flank+.012+.023*foot,x);
    vec3 behind=mix(sky,hill,ridge);
    back=mix(behind,back,smoothstep(w,w+.031,abs(x-.5)));
  }
  return back;
}
vec3 lakeView(vec2 uv) {
  float t=uLakeT;
  float inv=inversesqrt(dot(uLakeEye,uLakeEye)+1.36);
  vec2 direction=uLakeEye.xy*inv;
  // Limit the lateral view at grazing angles; the rest of the actual panorama
  // is stored to the left and right of the original, square portal crop.
  vec2 p=(uv-.5)*clamp(.961+.118*inv,.97,1.015)+.5;
  p-=vec2(.175*direction.x,.012*direction.y);
  float x=p.x, y=p.y;
  float depth=max(0.,y-.59),water=smoothstep(.59,.675,y);
  vec2 st=p;
  float sparkle=0.;
  if(y>.59){
    float wave=sin(222.*depth-2.15*t+sin(19.*x+.79*t));
    float swell=sin(109.*depth-1.44*t+sin(8.*x-.63*t));
    float fine=sin(406.*depth+3.17*t+1.7*sin(28.*x+.6*t));
    st+=water*(.65+depth)*vec2(.010*swell+.006*wave,.003*wave+.0016*fine);
    float sun=1.-smoothstep(.01,.095+.14*depth,abs(x-.30+.024*swell+.092*direction.x));
    sparkle=water*(.08+.49*sun)*smoothstep(.9,1.68,wave+.49*swell+.36*fine);
  }
  // The pines and lotus beds are closer than the pagoda. Reflection and
  // architecture use the same lateral coordinates on both sides of the shore.
  float side=smoothstep(.115,.24,abs(st.x-.5));
  float shore=1.-smoothstep(.092,.17,abs(st.y-.54));
  st.x+=direction.x*(.042*side*shore+.034*water*side);
  float height=min(st.y,1.15-st.y);
  float right=smoothstep(.65,.79,st.x);
  float distanceMix=1.-smoothstep(.334-.11*right,.444-.09*right,height);
  vec2 farUV=st+distanceMix*((st-.5)*(.03*inv-.009)-direction*vec2(.104,.009));
  vec3 base=vista(st);
  vec3 color=base;
  if(st.y<.482){
    color=mix(distantBank(farUV),base,max(roof(st,base),smoothstep(.439,.48,st.y)));
  }else if(st.y>.668){
    color=mix(base,vista(farUV),smoothstep(.105,.172,abs(st.x-.5)));
  }
  vec3 c=mapTexelToLinear(vec4(color,1.)).rgb;
  if(y>.24 && y<.715){
    // Two winds carry soft veils around the foothills and over the lake.
    vec2 p=vec2(x*3.9-.33*t,y*22.+.49*sin(6.*x-.8*t));
    float wisps=.68*lakeNoise(p)+.32*lakeNoise(p*vec2(2.4,2.)+vec2(.46*t,3.));
    float bank=smoothstep(.24,.5,y)*(1.-smoothstep(.58,.715,y));
    float veil=bank*smoothstep(.28,.87,wisps)*(.24+.19*smoothstep(.05,.22,abs(x-.5)));
    c=mix(c,vec3(.92,.965,1.),veil);
  }
  return c+vec3(1.,.86,.56)*sparkle+gilt(uv-.5);
}
`;
function lakeLight(tr){
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const time={value:0},near={value:0},eye={value:new Float32Array([0,0,3])};
  let last=0;
  function step(renderer,scene,camera){
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001);
    last=now;
    if(!still?.matches)time.value+=dt;
    // Local +Z points along world +X; atlas V increases downwards.
    const m=camera.matrixWorld.elements;
    const e=eye.value;
    e[0]=(tr.z-m[14]+.0298)/2.86;
    e[1]=(tr.y+1.41-m[13])/2.86;
    e[2]=(m[12]-tr.x)/2.86;
    const p=(tr.me?.()||window.MZ_LIFEX?.meAv?.())?.pos;
    const d=p?Math.hypot(p.x-tr.x,p.y-tr.z):Math.hypot(camera.position.x-tr.x,camera.position.z-tr.z);
    const k=Math.min(1,Math.max(0,(10-d)/6));
    near.value+=(k*k*(3-2*k)-near.value)*(1-Math.exp(-7*dt));
  }
  return function(mesh,mat){
    // Retain r128's sRGB conversion, scene fog and the painted tiles' lighting.
    const lake=mat.name==='Lake';
    // An offline service worker may still supply the older square view.
    if(lake && mat.map.image.width!==1024)return;
    mesh.onBeforeRender=step;
    mat.customProgramCacheKey=()=>lake?'yunhu-lake-2':'yunhu-rim-1';
    mat.onBeforeCompile=shader=>{
      if(lake)shader.uniforms.uLakeEye=eye;
      shader.uniforms.uLakeT=time;shader.uniforms.uLakeNear=near;
      const f=shader.fragmentShader;
      const head=rimGLSL+(lake?viewGLSL:'');
      // Insert below the sampler declarations provided by the built-in material.
      shader.fragmentShader=f.replace('void main() {',head+'\nvoid main() {')
        .replace(lake?'#include <map_fragment>':'#include <emissivemap_fragment>',lake?
          'diffuseColor.rgb *= lakeView(vec2(2.*vUv.x-.5390625,vUv.y));':
          `#include <emissivemap_fragment>
           if(uLakeNear>.001) totalEmissiveRadiance+=gilt((vUv*vec2(1774.,887.)-vec2(880.,577.))/576.);`);
    };
  };
}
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
  const shared=new Map(),light=lakeLight(tr);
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
    if(mat.name==='Lake'||mat.name==='Painted')light(m,mat);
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
    const av=tr.me?.()||window.MZ_LIFEX?.meAv?.(), pos=av?.pos;
    // Only pay for the GLB on the west side. Standalone map previews have no avatar.
    const near=!pos||Math.hypot(pos.x-tr.x,pos.y-tr.z)<78;
    if(lighting){lighting.visible=near;return;}
    if(loading||!near||performance.now()<next||!T.GLTFLoader)return;
    loading=true;
    new T.GLTFLoader().loadAsync('/v35/yunhu.glb?v=3').then(doc=>{
      lighting=install(T,root,ground,doc);
    }).catch(err=>{
      next=performance.now()+Math.min(60000,3000*2**attempt++);
      console.warn('西山月洞門載入失敗，稍後重試',err);
    }).finally(()=>{loading=false});
  }
  tr.update=step;
  if(!tr.me&&!window.MZ_LIFEX&&!window.document?.getElementById?.('loading'))step();
};
})();
