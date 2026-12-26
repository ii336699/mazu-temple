// Ten garments. All dimensional parts are batched by skeleton joint and opacity.
// Uses the original wrist profiles of the game's Prism series.
(function(){
window.Looks=[];window.Hats=[];window.Backs=[];
const names=['Print','Silk','Velvet','Jewel','Metal','Gem','Mist','Lace','Glow','Down'];
const vs=motion=>`
attribute vec3 dye; attribute float drift,kind;
varying vec3 tint,nn,eye,localPos; varying vec2 st; varying float id;
uniform float time,pace;
${motion?'uniform float mantle;':''}
void main(){
 vec3 p=position;
 float f=time*1.83+p.y*7.4+p.x*4.7;
 p.x+=drift*(.030*sin(f)+.024*pace*cos(f*1.92));
 p.y+=drift*(.014*cos(f+p.z)+.01*pace);
 p.z+=drift*(.031*cos(f*.86)-pace*(.033+.035*sin(f*2.)));
 ${motion ? 'vec3 bentNormal=normal;'+motion : ''}
 vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
 eye=-v.xyz;nn=normalMatrix*${motion?'bentNormal':'normal'};tint=dye;st=uv;id=kind;localPos=p;
}`;
const fs=down=>`
varying vec3 tint,nn,eye,localPos; varying vec2 st; varying float id;
uniform sampler2D pattern;uniform float time;
void main(){
 vec3 N=normalize(nn+vec3(.00001)),E=normalize(eye);
 if(dot(N,E)<0.)N=-N;
 vec3 R=reflect(-E,N);float facing=clamp(dot(N,E),0.,1.);
 float rim=pow(1.-facing,2.6);
 vec3 pearl=.52+.48*cos(vec3(0.,2.094,4.188)+4.7*R.y+1.85*N.x+st.y*2.);
 float diff=.74+.28*max(0.,dot(normalize(vec3(-.45,.62,.69)),N))+.044*N.y;
 vec3 base=tint*diff;
 float shine=pow(max(0.,dot(R,normalize(vec3(-.43,.59,.66)))),12.);
 float stripe=pow(.5+.5*cos(8.5*R.y+2.*R.x+1.2),6.);
 float flash=pow(max(0.,sin(26.*localPos.x-7.*localPos.y+9.*localPos.z+time*2.1)),14.);
 float a=1.;vec3 c=base;
 ${down?`if(id>8.5){
   // Curled down. Keep the isolated barbs in the cutout instead of
   // blending whole cards, so the back layer always shows through gaps.
   vec4 f=texture2D(pattern,clamp(st,.002,.998));
   if(f.a<.155) discard;
   a=smoothstep(.1,.73,f.a);
   float strand=dot(f.rgb,vec3(.28,.58,.14));
   float dark=1.-smoothstep(.45,.74,tint.r);
   float sheen=clamp((strand-.88)*mix(1.22,3.7,dark)+.91,.32,1.17);
   float softEdge=.085*(1.-smoothstep(.25,.98,f.a));
   c=tint*(.61+.43*diff)*sheen+(.024*shine+rim*.031+softEdge)*mix(vec3(1.),vec3(.69,.73,.84),dark);
 }else ` : ''}if(id<.5){
   vec3 tx=texture2D(pattern,clamp(st,.002,.998)).rgb;
   c=base*tx+(.034*stripe+.052*rim+.095*shine)*(.36+.64*tx)+.075*flash*tx*smoothstep(.72,1.,tx.r);
 }else if(id<1.5){
   c+=.058*stripe*tint+.17*shine*(tint*.6+.4)+rim*(.09+.025*pearl);
 }else if(id<2.5){
   c=base*(.78+.21*facing)+.025*shine+pow(1.-facing,2.)*(.09+.25*tint);
 }else if(id<3.5){
   c+=.115*pearl+.42*shine+.075*stripe+rim*.18+.1*flash;
 }else if(id<4.5){
   float polished=.86+.18*sin(7.*R.y+1.8*R.x)+.12*R.y;
   c=tint*polished+(.22*stripe+.42*shine+rim*.2+.09*flash)*mix(tint,vec3(1.),.67);
 }else if(id<5.5){
   c=tint*(.8+stripe*.31)+.68*shine+.21*rim+.17*flash+.075*pearl;
 }else if(id<7.5){
   float edge=pow(abs(st.x*2.-1.),6.);
   float silk=pow(.5+.5*sin(st.x*26.+5.*st.y),5.);
   c=tint*(.83+.19*diff)+.09*pearl+.105*rim+.12*silk;
   a=(id<6.5?.36:.23)+.25*rim+.18*edge+.07*silk;
 }else c=tint*1.15+.12+.19*flash;
 gl_FragColor=vec4(c,a);
}`;
function create(T,av,index,tex,slot='cloth'){
const garment=slot==='cloth',head=slot==='hat';
const make=(garment?window.Looks:head?window.Hats:window.Backs)[index];
if(!make)throw Error('Missing '+slot+' '+index);
const {PI,sin,cos,pow}=Math,tau=2*PI,V=(...v)=>new T.Vector3(...v),timer={value:0},pace={value:0},uni={pattern:{value:tex},time:timer,pace};
const groups=[],hidden=[],batches=new Map(),joints=new Map(),materials=[],actions=[],config={spread:.22,forward:.216,swing:.33,stride:.324};
const pose=p=>Object.assign(config,p),update=fn=>actions.push(fn);
// An outfit can opt into its own vertex motion without changing other materials.
let motion='';
if(index===11)uni.mantle={value:1};
const clothMotion=body=>{motion=body};
function mat(i){return materials[i]||(materials[i]=new T.ShaderMaterial({uniforms:uni,vertexShader:vs(motion),fragmentShader:fs(index===11),alphaToCoverage:index===11&&i===0,side:T.DoubleSide,transparent:i>0,depthWrite:i===0}))}
function hide(m){if(m&&m.visible){hidden.push(m);m.visible=false}}
if(garment){
for(let o of av.torso.children)if(o.name.startsWith('outfit-'))hide(o)
for(let i=0;i<2;i++){
 const arm=av.arms[i];for(const o of arm.children)if(o!==av.hands[i])hide(o);
 for(const o of av.legs[i].children)hide(o)
}
// The wide water sleeves hide the ordinary arm and its outfit. Continue the
// existing palm up inside each cuff in one seamless surface. Keep the same
// hand nodes, pose, skin material and draw count when changing outfits.
}
const palms=garment?av.hands.filter(h=>h.isMesh).map(hand=>({hand,original:hand.geometry})):[];
function wristProfile(){
 // In hand space, +Y points from the centre of the palm to the elbow.
 const profile=[ [0,-.054],[.022,-.050],[.039,-.039],[.050,-.022],
                 [.054,-.002],[.052,.016],[.047,.034],[.041,.050],
                 [.043,.089],[.047,.153],[.046,.207] ];
 const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i), reach=1-T.MathUtils.smoothstep(y,0,.096);
  p.setZ(i,p.getZ(i)+.032*reach);
 }
 g.computeVertexNormals();
 // Smooth the duplicated UV meridian of the lathe.
 const n=g.attributes.normal, last=n.count-profile.length;
 for(let j=0;j<profile.length;j++){
  const v=V().fromBufferAttribute(n,j).add(V().fromBufferAttribute(n,last+j)).normalize();
  n.setXYZ(j,v.x,v.y,v.z);n.setXYZ(last+j,v.x,v.y,v.z)
 }
 return g
}
const wrist=palms.length?wristProfile():null;
function fitHands(on){
 for(const {hand,original} of palms){
  if(on)hand.geometry=wrist;
  else if(hand.geometry===wrist)hand.geometry=original
 }
}
fitHands(true);
let owner;
function joint(o,name){
 if(joints.has(o))return owner=joints.get(o);
 owner=new T.Group();owner.name=name;owner.userData.noBake=owner.userData.noMerge=true;
 o.add(owner);groups.push(owner);joints.set(o,owner);batches.set(owner,{});return owner
}
const rgb=hex=>[parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255];
const mix=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f),white=rgb('fffcff'),pink=rgb('f6b8de'),mauve=rgb('9471bd'),iris=rgb('a197ee'),blue=rgb('98ddfd'),gold=rgb('e5b37d'),snow=rgb('dbeaff'),lilac=rgb('d4c0ff');
// Drop collapsed pole triangles only when the vertices share position and
// motion. Retain the normal averaging across the seam of the remaining fan.
function coincides(a,i,j){
 const p=a.p, x=3*i, y=3*j;
 return a.weight[i]===a.weight[j] && Math.abs(p[x]-p[y])<1e-10 &&
        Math.abs(p[x+1]-p[y+1])<1e-10 && Math.abs(p[x+2]-p[y+2])<1e-10
}
function grid(key,n,m,fn,clipTip=0){
 const b=batches.get(owner),a=b[key]||(b[key]={p:[],uv:[],c:[],weight:[],i:[]}),base=a.weight.length;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,[p,col=white,s=u,t=v,w=0]=fn(u,v);
  a.p.push(p.x,p.y,p.z);a.uv.push(s,t);a.c.push(...col);a.weight.push(w);
  if(i&&j){
   const k=base+j*(n+1)+i,h=k-n-2;
   if(clipTip && j===m && i===1)a.i.push(h,h+1,k);
   else if(clipTip===2 && j===m && i===n)continue;
   else if(key==='Down')a.i.push(h,h+1,k,h,k,k-1);
   else if(!coincides(a,h,k)){
    if(!coincides(a,h,h+1)&&!coincides(a,h+1,k))a.i.push(h,h+1,k);
    if(!coincides(a,h,k-1)&&!coincides(a,k-1,k))a.i.push(h,k,k-1)
   }
  }
 }
}
function band(path,w,col,n=12,key='Jewel',normal=V(0,0,1),weight=()=>0){
 const curve=new T.CatmullRomCurve3(path);
 grid(key,1,n,(u,t)=>{
  const p=curve.getPoint(t),axis=curve.getTangent(t),N=typeof normal==='function'?normal(p,t):normal;
  const L=N.clone().cross(axis).normalize();
  return [p.addScaledVector(L,(u-.5)*(typeof w==='function'?w(t):w)),typeof col==='function'?col(t):col,u,t,weight(t)]
 })
}
function jewel(p,r,h,col=blue,z=r){
 grid('Jewel',6,2,(u,v)=>{let a=u*tau,w=sin(v*PI);
 return [p.clone().add(V(r*w*cos(a),h*(v*2-1),z*w*sin(a))),mix(col,white,v*.57)]})
}
function thread(pts,n,normal=V(0,0,1)){
 band(pts,.0026,gold,10,'Jewel',normal);
 const curve=new T.CatmullRomCurve3(pts);
 grid('Jewel',1,n*2,(u,t)=>{
  const p=curve.getPoint(t),off=normal.clone().cross(curve.getTangent(t)).normalize();
  return [p.addScaledVector(off,(u-.5)*(.001+.007*Math.round(1-cos(2*PI*n*t))*.5)),white]})
}
const at=(x,t)=>typeof x==='function'?x(t):x;
function tube(points,radius,col,key='Metal',n=12,m=5,drift=0){
 const c=new T.CatmullRomCurve3(points), frames=c.computeFrenetFrames(n,false);
 grid(key,m,n,(u,t)=>{
  const i=Math.round(t*n),a=u*tau,r=at(radius,t);
  return [c.getPointAt(t).addScaledVector(frames.normals[i],r*cos(a)).addScaledVector(frames.binormals[i],r*sin(a)),at(col,t),u,t,at(drift,t)]
 })
}
function oval(p,x,y,z,col,key='Jewel',rot=0,n=10,m=6,w=0){
 grid(key,n,m,(u,t)=>{
  const a=u*tau,b=t*PI,X=x*sin(a)*sin(b),Y=-y*cos(b);
  return [p.clone().add(V(X*cos(rot)-Y*sin(rot),X*sin(rot)+Y*cos(rot),z*cos(a)*sin(b))),at(col,t),u,t,at(w,t)]
 })
}
function limb(profile,col,key='Silk',n=18){
 const k=profile.length-1;
 grid(key,n,k,(u,t)=>{
   const [y,r,z=r,x0=0,z0=0]=profile[Math.round(t*k)],a=(u-.5)*tau;
   return [V(x0+sin(a)*r,y,z0+cos(a)*z),typeof col==='function'?col(t,a):col,u,t]
 })
}
function body(col,key='Silk',waist=.14,bust=.164,low=.01){
 const w=waist;
 limb([[low,w+.012,.89*w],[.16,w,.88*w],[.215,w+.004,.90*w],[.27,bust*.98,bust*.86],[.315,bust,bust*.89],[.361,bust+.021,bust*.83],[.39,bust+.018,.118],[.409,.145,.095],[.423,.105,.088],[.427,.047,.051]],col,key,30)
}
function boot(shoeColor,legColor,soleColor,height=-.16){
 limb([[-.263,.054],[-.195,.05],[-.109,.053],[-.046,.067],[.03,.069],[.043,.034]],legColor,'Velvet',14);
 limb([[-.275,.062,.089,0,.024],[-.257,.062,.085,0,.024],[-.234,.055,.055,0,.002],[height,.064,.063],[height+.003,.051,.051]],shoeColor,'Silk',14);
 oval(V(0,-.259,.034),.066,.045,.091,shoeColor,'Silk',0,14,6);
 limb([[-.302,.001,.001,0,.032],[-.3,.061,.088,0,.032],[-.29,.067,.093,0,.032],[-.28,.065,.09,0,.032],[-.277,.061,.088,0,.032]],soleColor,'Velvet',16)
}
joint(head?av.head:av.torso,head?'Atelier · Crown':garment?'Atelier · Garment':'Atelier · Back');
let triangles=0,calls=0;
const overlays=[];
function overlay(mesh,animate){
 mesh.frustumCulled=false;owner.add(mesh);
 overlays.push({mesh,animate});
 triangles+=mesh.geometry.index.count/3;calls++;
}
make({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose,overlay,clothMotion});
for(const [group,sets] of batches){
 for(let pass=0;pass<2;pass++){
  const pos=[],uv=[],dye=[],idx=[],kinds=[],drift=[];
  for(const [key,a] of Object.entries(sets)){
   const k=names.indexOf(key); if(k<0)throw Error('unrecognised fabric '+key);
   if(pass!==Number(k===6||k===7))continue;
   const base=drift.length;
   for(let i=0;i<a.weight.length;i++)kinds.push(k);
   for(let j of a.i)idx.push(j+base);
   for(let [target,arr] of [[pos,a.p],[uv,a.uv],[dye,a.c],[drift,a.weight]]) for(let q of arr)target.push(q)
  }
  if(!idx.length)continue;
  const g=new T.BufferGeometry();
  for(let [key,a,n] of [['position',pos,3],['uv',uv,2],['dye',dye,3],['drift',drift,1],['kind',kinds,1]]){
    if(!a.every(Number.isFinite))throw Error('nonfinite '+key+' in '+index+' '+group.name);
    g.setAttribute(key,new T.Float32BufferAttribute(a,n))
  }
  g.setIndex(idx);g.computeVertexNormals();
  const ns=g.attributes.normal,shared=new Map();
  for(let i=0;i<ns.count;i++){
    const key=kinds[i]+':'+Math.round(pos[i*3]*1e5)+'/'+Math.round(pos[i*3+1]*1e5)+'/'+Math.round(pos[i*3+2]*1e5);
    if(!shared.has(key))shared.set(key,[]);
    shared.get(key).push(i);
  }
  for(const ids of shared.values())if(ids.length>1){
    const avg=V();for(let i of ids)avg.add(V().fromBufferAttribute(ns,i));if(avg.length()<.2)continue;
    avg.normalize();for(let i of ids)ns.setXYZ(i,avg.x,avg.y,avg.z)
  }
  const mesh=new T.Mesh(g,mat(pass));mesh.renderOrder=pass?3:0;group.add(mesh);
  triangles+=idx.length/3;calls++;
 }
}
let prev=0,disposed=false;
function tick(t,step=0,moving=false,effects=true){
 const dt=Math.max(0,Math.min(.2,t-prev));prev=t;timer.value=t;pace.value+=((moving?1:0)-pace.value)*(1-Math.exp(-dt*4.4));
 if(garment){
 av.arms.forEach((arm,i)=>{
  const s=i?1:-1;
  arm.rotation.z=s*(config.spread+.026*sin(1.74*t+s*.68)+.032*pace.value);
  arm.rotation.x=-config.forward+.05*sin(1.67*t+s)+s*step*config.swing;
  av.legs[i].rotation.x=-s*step*config.stride
 });
 av.torso.rotation.z=.014*sin(t*1.72)+.018*step;
 }
 for(const cb of actions)cb(t,step,moving,pace.value);
 for(const layer of overlays){
  const reset=!layer.mesh.visible;
  layer.mesh.visible=effects;
  if(effects)layer.animate(t,pace.value,reset);
 }
}
tick(0);
return {update:tick,groups,triangles,calls,showMantle:on=>{if(uni.mantle)uni.mantle.value=on?1:0},dispose(){
 if(disposed)return;disposed=true;fitHands(false);wrist?.dispose();
 for(const g of groups){const p=g.parent;p?.remove(g);g.children.forEach(m=>m.geometry.dispose());if(p&&p!==av.head&&p!==av.torso&&!av.arms.includes(p)&&!av.legs.includes(p)&&!p.children.length)p.parent?.remove(p)}
 for(const layer of overlays)layer.mesh.material.dispose();
 for(const m of materials)if(m)m.dispose();if(garment)av.torso.rotation.z=0;hidden.forEach(m=>m.visible=true);
}}
}
window.TenLoom={create}
})();
