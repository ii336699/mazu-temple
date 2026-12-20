function ocean(T,scene,cam,r,shore,omit,snow={value:0},beach){
const V=(...p)=>new T.Vector3(...p),horizon7={value:V(-.7,.14,.7)},focus=V(),sweep15=beach.sweep
const waves=[],flat=[],regions=[]
let mirror,last=''
const compactSea=Math.min(window.innerWidth,window.innerHeight)<=640||window.matchMedia?.('(pointer: coarse)')?.matches;
const lastOrb35=V(),lastPos35=V(),lastRot35=new T.Quaternion(),lastProj35=new T.Matrix4();
let reflectTime35=-Infinity,reflectPhase35=0;
const history35=mirrorPair35();
function reflectWater(t,defer){
 const b=flat[0];if(!b)return;
 const small=compactSea&&snow.value;
 const w=small?320:640,hgt=small?192:384;
 if(!mirror){
  mirror=new T.WebGLRenderTarget(w,hgt,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
  waves[0].uniforms.reflection.value=mirror.texture;
 }else if(mirror.width!==w){mirror.setSize(w,hgt);last='';}
 const ds=cam.position.distanceToSquared(lastPos35),turn=1-Math.abs(cam.quaternion.dot(lastRot35));
 const phase=waves[0].uniforms.phase.value;
 // Cache the image and its projection together. The wave shader still runs
 // every frame. Fast turns and jumps always get a fresh shoreline.
 if(last&&lastProj35.equals(cam.projectionMatrix)&&t>=reflectTime35){
  if(defer&&t-reflectTime35<120&&ds<1&&turn<.003)return;
  const lightDelta=Math.max(Math.abs(phase-reflectPhase35),waves[0].uniforms.solar14.value.distanceTo(lastOrb35));
  if(ds<.000004&&turn<1e-8&&(!lightDelta||t-reflectTime35<(lightDelta>.02?160:550)))return;
  // Reuse the projected image between mobile winter captures, except on jumps.
  if(small&&ds<1&&turn<.004&&t-reflectTime35<83)return;
  if(ds<.16&&turn<.00024&&t-reflectTime35<79)return;
 }
 const u=waves[0].uniforms;
 mirror=history35.capture(u,mirror,u.proj.value,cam.position,t*.001,(t-reflectTime35)*.001,
   last&&lastProj35.equals(cam.projectionMatrix)&&ds<1.44&&turn<.006&&Math.abs(phase-reflectPhase35)<.35);
 u.reflection.value=mirror.texture;
 const h=b.position.y,c=cam.clone(false),p=focus.clone();
 c.projectionMatrix.elements[0]*=.91;c.projectionMatrix.elements[5]*=.91;
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
 c.position.y=2*h-cam.position.y;p.y=2*h-p.y;c.up.set(0,-1,0);c.lookAt(p);c.updateMatrixWorld();
 const prior=flat.map(o=>o.visible),show=sweep15.visible;
 const flag=r.shadowMap.needsUpdate,auto=r.shadowMap.autoUpdate,visible=omit.map(o=>o.visible),target=r.getRenderTarget(),clips=r.clippingPlanes;
 try{
  omit.forEach(o=>o.visible=false);r.shadowMap.needsUpdate=false;r.shadowMap.autoUpdate=false;
  flat.forEach(o=>o.visible=false);sweep15.visible=false;
  r.clippingPlanes=[new T.Plane(V(0,1,0),-h-.01)];
  r.setRenderTarget(mirror);r.render(scene,c);
  for(const o of flat)o.material.uniforms.proj.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  lastPos35.copy(cam.position);lastRot35.copy(cam.quaternion);lastProj35.copy(cam.projectionMatrix);
  lastOrb35.copy(waves[0].uniforms.solar14.value);last='ok';reflectTime35=t;reflectPhase35=phase;
 }finally{
  sweep15.visible=show;flat.forEach((o,i)=>{o.visible=prior[i];});
  omit.forEach((o,i)=>o.visible=visible[i]);r.shadowMap.needsUpdate=flag;r.shadowMap.autoUpdate=auto;
  r.clippingPlanes=clips;r.setRenderTarget(target);
 }
}
function water(x,y,z,k){
 let geo=new T.PlaneGeometry(1,1,384,52)
 let pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
 let u=i%385,t=Math.floor(i/385),d=t<47?-5.+t*.38:13+(t-46)**2*7.4
 let x=(u/384-.5)*(284+Math.max(0,d-13)*1.48)
 pos.setXYZ(i,x,z-shore(x)-d,0)
 }
 geo.computeBoundingSphere()
 let mat=new T.ShaderMaterial({transparent:true,uniforms:{...mirrorInputs35(T),beam22:{value:new T.Vector4()},lamp22:{value:new T.Vector3()},snow28:snow,solar14:horizon7,phase:{value:0},proj:{value:new T.Matrix4()},reflection:{value:null},tm:{value:0},K:{value:k},O:{value:new T.Vector2(x,z)}},

 vertexShader:`
 uniform float tm;varying vec3 v;
 void main(){
  v=(modelMatrix*vec4(position,1.)).xyz;
  float d=v.z-100.-4.*sin(v.x*.045+1.)-2.*sin(v.x*.11+.3)-max(0.,abs(v.x)-70.)*.12;
  float tide=.5+.5*cos(.91*tm+.18*v.x+.33*sin(.64*v.x)+.67*d);
  float W=1.-smoothstep(5.,13.,d);
  v.y+=W*(.126*tide+.07*pow(.5+.5*cos(.97*d+tm*.96+.19*v.x),6.)-.021)+.04*sin(v.z*1.18+tm)*sin(v.x*.61+tm*.23)*(1.-W);
  // Follow the intertidal shelf, just above the triangulated sand.
  float shelf=-1.453-.95*smoothstep(-2.,7.,d);
  v.y=mix(shelf,v.y,smoothstep(.15,1.3,d));
  gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`,
 fragmentShader:`
 uniform vec4 beam22;uniform vec3 lamp22;varying vec3 v;uniform vec3 solar14,seaHaze35;uniform float glare35;uniform float tm,phase,snow28;uniform mat4 proj;uniform sampler2D reflection;
 ${mirrorLookup35}
 float hash(vec2 a){vec3 p=fract(a.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 a){
 vec2 i=floor(a),b=fract(a);b=b*b*(3.-2.*b);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),b.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),b.x),b.y);
 }
 void main(){
 vec2 p=v.xz;vec3 eye=normalize(cameraPosition-v);
 float d=p.y-100.-4.*sin(p.x*.045+1.)-2.*sin(p.x*.11+.3)-max(0.,abs(p.x)-70.)*.12;
 float e=smoothstep(0.,1.,phase),n=smoothstep(1.,2.,phase);
 float tide=.91*tm+.18*p.x+.33*sin(.64*p.x);
 float edge=-.49-1.16*cos(tide)+.14*sin(p.x*1.53+tm*.35)+.27*sin(.74*p.x-.53*tm);
 float b=d-edge;
 if(d< -4.8)discard;
 float f=pow(1.-clamp(eye.y,0.,1.),3.);
 vec3 deep=mix(mix(vec3(.027,.433,.593),vec3(.148,.228,.405),e),vec3(.018,.084,.183),n);
 vec3 shallow=mix(mix(vec3(.14,.805,.732),vec3(.131,.484,.548),e),vec3(.045,.25,.338),n);
 vec3 col=mix(shallow,deep,smoothstep(1.2,21.,d));
 vec3 sunshade=mix(mix(vec3(.76,.919,.99),vec3(1.,.674,.467),e),vec3(.209,.35,.507),n);
 // Both seasons share the mirror. Keep extra glitter and wet sand seasonal.
 col=mix(col,sunshade,smoothstep(.65,.997,f)*.66);
 vec3 ref;
 vec3 shift=mirrorShift35(v,-1.62);
 vec2 drift=vec2(sin(p.y*1.7+tm*.93+p.x*.44),sin(p.x*.97+tm*.53+p.y*1.13));
 drift+=.5*vec2(sin(p.y*5.2-tm),cos(p.y*4.9+tm));
 vec3 cur=mirrorUV35(proj,v,eyeNow35,shift,drift*.004);
 ref=mix(col,pow(max(texture2D(reflection,cur.xy).rgb,vec3(0.)),vec3(.4545)),cur.z);
 if(fadeMirror35<1.){
  vec3 old=mirrorUV35(priorVP35,v,eyeThen35,shift,drift*.004);
  ref=mix(ref,pow(max(texture2D(priorMap35,old.xy).rgb,vec3(0.)),vec3(.4545)),(1.-fadeMirror35)*old.z);
 }
 col=mix(col,ref,(.156+.406*f)*smoothstep(-.2,1.4,b));
 if(snow28<.5){
 float glitter9=noise(p*vec2(1.04,3.5)+vec2(tm*.22,tm*.3));
 col+=vec3(.092,.117,.11)*smoothstep(.67,.93,glitter9)*(1.-n*.8)*smoothstep(.12,2.,b)*(1.-smoothstep(3.,12.,d));
 }
 float rise=0.;float foam=0.;float swash=1.;
 if(d<15.){
 float s=noise(vec2(p.x*1.22,d*2.4+tm*.45));
 float r=noise(vec2(p.x*3.85,d*5.3+tm*.86));
 float rough=.22*(s-.5)+.107*(r-.5);
 float j=b+rough;
 // Advance as a scalloped lip, then break up into fading patches.
 float recede=smoothstep(-.62,.79,sin(tide));
 float width=.17+.085*cos(tide+.65)+.105*s;
 float lace=smoothstep(.23,.66,r*.55+s*.45);
 swash=smoothstep(-.12,.42,j);
 foam=(1.-smoothstep(.018,width,abs(j-.08)))*mix(.96,.18+.72*lace,recede);
 float veil=(1.-smoothstep(.01,.85,j))*smoothstep(-.09,.15,j);
 foam+=.55*veil*smoothstep(.46,.79,r*.49+s*.51);
 if(j<.01){
   float frail=smoothstep(.54,.79,noise(vec2(p.x*6.75,d*9.7))*.45+s*.55);
   foam+=.57*frail*recede*(1.-smoothstep(.0,.88,-j));
 }
 col=mix(col,mix(vec3(.78,.963,.87),sunshade,.59*e),.67*(1.-smoothstep(.05,2.5,j)));
 float angle=6.2831853*fract((tide+d*.88+.29*sin(.65*p.x+.56*tm))*.159155);
 float l=abs(angle-3.45+rough*1.12);
 float wave=smoothstep(.5,2.9,d)*(1.-smoothstep(5.,11.5,d));
 rise=(1.-smoothstep(.03,.31,l))*wave*smoothstep(.16,.94,.56+.39*cos(.39*p.x-.51*tm)+.2*s);
 foam=max(foam,rise*.68);
 col=mix(col,sunshade,.25*wave*(1.-smoothstep(.01,.81,l)));
 }
 vec2 trail=normalize(-eye.xz+vec2(.00001)),source=normalize(solar14.xz);
 float axis=dot(trail,source);
 float slope=trail.x*source.y-trail.y*source.x;
 float cloud14=noise(p*vec2(.56,2.12)+tm*.24);
 float w14=.019+.097*eye.y;
 float sun14=exp(-pow(abs(slope+.038*(cloud14-.5))/w14,2.))*max(0.,axis);
 float track14=smoothstep(.26,.9,axis)*exp(-abs(slope)*4.4);
 float glitter=smoothstep(.47,.76,noise(vec2(dot(p,vec2(source.y,-source.x))*1.4,dot(p,source)*6.8+.66*tm))+.28*(cloud14-.5));
 vec3 gleam=glare35*mix(vec3(1.,.75,.405),vec3(.52,.79,1.),n);
 col=mix(col,mix(vec3(.757,.83,.854),vec3(.19,.28,.49),n),smoothstep(38.,128.,d)*.55);
 {
 // Project the lamp and its rotating cone onto the water from the current
 // viewpoint. Existing wave noise breaks the track into warm, uneven bands.
 vec2 off22=p-lamp22.xz;
 if(beam22.z>.001&&dot(off22,off22)<2601.&&b>0.){
  float h22=max(.25,cameraPosition.y-beam22.w);
  // At a low angle the ideal mirror point is on dry sand. Keep the
  // broadened reflection on the waves just off the lighthouse rocks.
  float factor22=max(h22/(h22+lamp22.y-beam22.w),1.-7.6/max(7.6,length(cameraPosition.xz-lamp22.xz)));
  vec2 delta22=p-mix(cameraPosition.xz,lamp22.xz,factor22);
  vec2 side22=vec2(-beam22.y,beam22.x);
  float along22=dot(delta22,beam22.xy);
  float rip22=(cloud14-.5)*.96+(glitter-.45)*.26;
  float width22=.52+.075*max(0.,along22);
  float cross22=(dot(delta22,side22)+rip22)/width22;
  float span22=clamp(46.*factor22,7.,30.);
  float fan22=exp(-cross22*cross22)*smoothstep(-.85,.68,along22)*(1.-smoothstep(.0,span22,along22));
  vec2 view22=normalize(cameraPosition.xz-lamp22.xz+vec2(.0001));
  float lateral22=dot(delta22,vec2(-view22.y,view22.x))+rip22;
  float lampTrack22=exp(-lateral22*lateral22*1.04-.32*abs(dot(delta22,view22)));
  float wave22=.12+.4*cloud14+.83*glitter;
  col+=vec3(1.,.708,.32)*wave22*(.79*lampTrack22+.82*fan22)*beam22.z*(.28+.72*e)*smoothstep(0.,1.6,b);
 }
 col+=gleam*(.098*track14+sun14*(.096+glitter*.54))*(.32+.68*e-.48*n)*smoothstep(.12,2.,b)*(1.-smoothstep(.32,.85,eye.y));
 }
 vec3 white=mix(mix(vec3(.985,1.,.97),vec3(1.,.912,.788),e),vec3(.55,.83,.923),n);
 // A thin film over the existing sand. Reuse the mirrored scene without another draw.
 float alpha=1.;
 if(swash<1.){
   float wet=smoothstep(-4.56,-1.03,d+.28*sin(.75*p.x)+.21*(cloud14-.5));
   float film=(1.-snow28)*wet*(.14+.49*f+.08*cloud14);
   vec3 reflected=mix(sunshade,ref,.74);
   reflected+=gleam*(.09*track14+.27*sun14)*(.38+.55*e-.54*n);
   float surf=swash*.94+.06*swash*swash;
   alpha=surf+film*(1.-surf);
   col=mix(reflected,col,surf/max(.001,alpha));
 }
 float haze35=smoothstep(88.,139.,distance(cameraPosition.xz,p))*smoothstep(.15,6.,d);
 col=mix(col,seaHaze35,haze35*.98);
 float froth=clamp(foam,0.,.97);
 alpha+=froth*(1.-alpha);
 if(alpha<.002)discard;
 gl_FragColor=vec4(mix(col,white,froth/alpha),alpha);
 }`})
 let o=new T.Mesh(geo,mat);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);scene.add(o);waves.push(mat);flat.push(o)
}

water(0,-1.62,157,0)
flat[0].visible=false;flat[0].material.addEventListener("dispose",()=>{mirror?.dispose();history35.dispose();});
const seaFrustum=new T.Frustum(),vp=new T.Matrix4();
const seaBox=new T.Box3(V(-190,-7,89),V(190,-.9,295));
const step=(t,defer=false)=>{
 waves[0].uniforms.tm.value=t*.001;
 flat[0].visible=cam.position.z>6&&seaFrustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(seaBox);
 if(flat[0].visible){
  // Same yaw as the real beam, independent of the throttled scene mirror.
  const beam=waves[0].uniforms,angle=sweep15.rotation.y;
  beam.lamp22.value.copy(sweep15.position);
  beam.beam22.value.set(Math.cos(angle),-Math.sin(angle),sweep15.visible?sweep15.children[0].material.uniforms.strength.value/.28:0,flat[0].position.y);
  cam.getWorldDirection(focus);focus.multiplyScalar(6).add(cam.position);
  reflectWater(t,defer);history35.tick(waves[0].uniforms,t*.001);
 }
}
// Describe the same reflected view for the loading queue without allocating
// or updating the live reflection texture.
step.preview35=(probe,collect)=>{
 if(probe.position.z<=6||!seaFrustum.setFromProjectionMatrix(vp.multiplyMatrices(probe.projectionMatrix,probe.matrixWorldInverse)).intersectsBox(seaBox))return;
 const h=flat[0].position.y,c=probe.clone(false),p=probe.getWorldDirection(V()).multiplyScalar(6).add(probe.position);
 c.projectionMatrix.elements[0]*=.91;c.projectionMatrix.elements[5]*=.91;
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
 c.position.y=2*h-probe.position.y;p.y=2*h-p.y;c.up.set(0,-1,0);c.lookAt(p);c.updateMatrixWorld();
 collect(scene,c,new T.Plane(V(0,1,0),-h-.01),new Set([...omit,...flat,sweep15]));
};
step.surface=flat[0];step.setPhase=t=>{waves[0].uniforms.phase.value=t;beach.phase(t)};
step.setNight=n=>step.setPhase(n?2:0);step.invalidate=()=>{
 last='';

};return step
}
