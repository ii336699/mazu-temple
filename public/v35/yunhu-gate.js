/* 小鎮西山、雲湖山口共用月洞門。模型 +Z 為正面，門心沿原本的圓拱和門檻。 */
(()=>{
'use strict';
if(window.MZ_YUNHU_GATE?.returnGate)return;
// 兩端共用下載的模型資料。各自解析出獨立材質與幾何，離開雲湖時可以安全釋放。
let data;
async function model(T){
  if(!data)data=new T.FileLoader().setResponseType('arraybuffer').loadAsync('/v35/yunhu.glb?v=4').catch(e=>{data=null;throw e});
  const bytes=await data;
  return new Promise((ok,no)=>new T.GLTFLoader().parse(bytes,'/v35/',ok,no));
}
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
// 跟望月丘陵 portalVeil69 使用同一組流光、旋紋與星芒；邊緣依月洞門內徑計算。
function moonVeil(T,time){
  return new T.ShaderMaterial({
    name:'雲湖・月門流光',transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
    uniforms:{seconds:time},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float seconds;
    void main(){
     vec2 q=p-vec2(-.0298,1.420),v=q/1.38;
     float t=seconds,r=length(v),a=atan(v.y,v.x+.00001);
     float edge=max(0.,min(p.y,max(1.38-length(q),min(.756-abs(q.x),-q.y))));
     float ripple=sin(a*3.-t*1.35+r*5.)*.51+sin(a*5.+t*.79-r*6.)*.29;
     float wave=sin(20.*r+2.*t+ripple*2.6+2.*a);
     float wisp=pow(max(0.,wave),6.)*smoothstep(.09,.46,r);
     float swirl=.5+.5*sin(3.*a+9.*r+t*1.23+wave*.42);
     vec3 col=mix(vec3(.096,.092,.36),vec3(.24,.57,.89),swirl*.62+.24*r);
     col+=vec3(.22,.68,.82)*(wisp*.46+exp(-edge*6.)*.85);
     col+=vec3(.89,.81,.57)*exp(-edge*38.)*(.84+.16*sin(a*6.-t*2.));
     col+=vec3(.62,.84,1.)*exp(-r*r*8.)*(.79+.09*sin(t*2.));
     vec2 uv=vec2(a*5.092958,r*8.+t*.55);
     vec2 cell=floor(uv);
     float seed=fract(sin(dot(cell,vec2(37.1,17.3)))*437.23);
     vec2 pin=abs(fract(uv)-.5);
     float spark=exp(-min(pin.x*88.+pin.y*13.,pin.x*14.+pin.y*75.));
     col+=vec3(1.,.9,.65)*spark*step(.47,seed)*smoothstep(.2,.4,r)*(2.+sin(seed*25.+t*3.));
     gl_FragColor=vec4(col,(.853+.147*exp(-edge*5.))*smoothstep(0.,.08,p.y));
    }`
  });
}
function lakeLight(T,tr){
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const time={value:3},near={value:0};
  function step(renderer,scene,camera){
    time.value=still?.matches?3:performance.now()*.001;
    const p=tr.me?.()?.pos;
    const d=p?Math.hypot(p.x-tr.x,p.y-tr.z):Math.hypot(camera.position.x-tr.x,camera.position.z-tr.z);
    const k=Math.min(1,Math.max(0,(10-d)/6));
    near.value=k*k*(3-2*k);
  }
  function rim(mat){
    mat.customProgramCacheKey=()=>'yunhu-rim-1';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.uLakeT=time;shader.uniforms.uLakeNear=near;
      shader.fragmentShader=shader.fragmentShader.replace('void main() {',rimGLSL+'\nvoid main() {')
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          if(uLakeNear>.001)totalEmissiveRadiance+=gilt((vUv*vec2(1774.,887.)-vec2(880.,577.))/576.);`);
    };
  }
  return {step,rim,veil:moonVeil(T,time)};
}
function install(T,root,ground,doc,tr,yaw,sockets){
  const gate=doc.scene.getObjectByName('Yunhu'),lamp=doc.scene.getObjectByName('Guide');
  if(!gate||!lamp)throw Error('找不到月洞門或石燈');
  const shared=new Map(),light=lakeLight(T,tr);
  doc.scene.traverse(m=>{
    if(!m.isMesh)return;
    const old=m.material,key=old.name;
    let mat=shared.get(old);
    if(!mat){
      if(key==='Lake')mat=light.veil;
      else if(key==='Silk')mat=new T.MeshBasicMaterial({name:key,vertexColors:true,side:T.DoubleSide,toneMapped:false});
      else{
        mat=old;mat.roughness=.85;mat.metalness=0;
        if(key==='Painted'){
          mat.emissiveMap=mat.map;mat.emissive.setRGB(.17,.15,.13);
          light.rim(mat);
        }
      }
      shared.set(old,mat);
      if(old!==mat)old.dispose();
    }
    if(key==='Lake'){tr.door=m;m.renderOrder=2}
    if(key==='Lake'||key==='Painted')m.onBeforeRender=light.step;
    m.material=mat;m.castShadow=key!=='Lake'&&key!=='Silk';
    m.receiveShadow=m.castShadow;m.userData.noMerge=1;
  });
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
  gate.rotation.y=yaw;
  gate.position.set(tr.x,tr.y-.01,tr.z);gate.userData.noMerge=1;gate.visible=!tr.hide;tr.gate=gate;
  root.add(gate);root.updateMatrixWorld(true);return lighting;
}
window.MZ_YUNHU_GATE=function(T,root,ground){
  const tr=window.MZ_YUNHU_TRAIL;
  let loading=false,lighting=null,next=0,attempt=0;
  function step(){
    const av=tr.me?.()||window.MZ_LIFEX?.meAv?.(), pos=av?.pos;
    // Only pay for the GLB on the west side. Standalone map previews have no avatar.
    const near=!pos||Math.hypot(pos.x-tr.x,pos.y-tr.z)<78;
    if(lighting){lighting.visible=near&&!tr.hide;tr.gate.visible=!tr.hide;return;}
    if(loading||!near||performance.now()<next||!T.GLTFLoader)return;
    loading=true;
    model(T).then(doc=>{
      const pair=tr.center(-110.5);
      lighting=install(T,root,ground,doc,tr,Math.PI/2,[
        [-118.8,-182.35,1],[-119.7,-177.65,1],[-110.5,pair-2.05,.83],[-110.5,pair+2.05,.83]
      ]);
    }).catch(err=>{
      next=performance.now()+Math.min(60000,3000*2**attempt++);
      console.warn('西山月洞門載入失敗，稍後重試',err);
    }).finally(()=>{loading=false});
  }
  tr.update=step;
  if(!tr.me&&!window.MZ_LIFEX&&!window.document?.getElementById?.('loading'))step();
};
// 雲湖的引路石燈放在路邊，入口方向朝向抵達點。
window.MZ_YUNHU_GATE.returnGate=async(T,root,ground,tr,active)=>{
  const doc=await model(T);
  if(!active())return;
  install(T,root,ground,doc,tr,Math.PI,tr.lamps);
};
})();
