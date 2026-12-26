// Silver Raven · black mist and red lightning (主委 12/26 20:29「幫銀鴉上一個黑霧+紅閃電粒子特效」).
// Hangs on the coat like the particles of the other eleven outfits and leaves with it.
// Two draw calls. The mist and the embers move in the vertex shader, and a bolt only touches
// its own few points when it strikes. Every strike is one soft swell, never a flicker, and
// no light of the scene is changed.
(function(){
const {sin,cos,min,max,hypot,floor,sqrt,PI}=Math,TAU=PI*2;
const smooth=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const blend=T=>({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,
  blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});

// Thins out with the fog of the map, and is gone before a far figure is only a few pixels high.
const FAR=`
#ifdef USE_FOG
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear,fogFar;
#endif
#endif
float seenAt(float z){
 float k=1.-smoothstep(26.,40.,z);
#ifdef USE_FOG
#ifdef FOG_EXP2
 k*=exp(-fogDensity*fogDensity*z*z);
#else
 k*=1.-smoothstep(fogNear,fogFar,z);
#endif
#endif
 return k;
}
`;

function create(T,av,atlas){
 const phone=!!window.MZ_PHONE,PUFFS=phone?20:36,MOTES=phone?24:46,BOLTS=phone?3:5;
 const space=new T.Group();space.name='WardrobeFX';av.root.add(space);
 // The mist belongs to the ground, not to the hips: it stays on the floor when the figure sits
 // down or hops, and lies under the middle of the body when the figure lies down.
 const pose={value:new T.Vector3(1,0,1)},mid=new T.Vector3(),up=new T.Vector3();
 function settle(){
  const b=av.parts,q=b.quaternion;
  mid.set(0,.45,0).multiply(b.scale).applyQuaternion(q).add(b.position);
  up.set(0,1,0).applyQuaternion(q);
  const stand=smooth(.55,.95,up.y),e=space.matrixWorld.elements;
  space.position.set(mid.x,0,mid.z);space.scale.copy(b.scale);space.rotation.y=stand>.5?b.rotation.y:0;
  // x: upright 1, lying 0. y: how far the body is raised. z: the ground under it is level.
  pose.value.set(stand,b.position.y,smooth(.75,.97,e[5]/(hypot(e[4],e[5],e[6])||1)))
 }
 settle();
 // A small generator of its own, so two ravens side by side don't strike in step.
 let seed=(Math.random()*4294967296)>>>0;
 const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let x=Math.imul(seed^seed>>>15,1|seed);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
 const haze=()=>T.UniformsUtils.clone(T.UniformsLib.fog);
 const time={value:0},pace={value:0},bolts={value:Array.from({length:BOLTS},()=>new T.Vector4(0,0,0,0))};

 // ---- mist and embers ----
 const pos=[],info=[],kind=[],index=[];
 const quad=(k,tile)=>{
  const base=pos.length/3,s=[rnd(),rnd(),rnd(),rnd()];
  for(let j=0;j<4;j++){pos.push((j&1)-.5,(j>>1)-.5,0);info.push(...s);kind.push(k,tile)}
  index.push(base,base+1,base+3,base,base+3,base+2)
 };
 // The carpet on the floor: a low disc, so nothing is cut off by the ground.
 const R=.80,SPOKES=20,RINGS=4;
 for(let i=0;i<=RINGS;i++)for(let j=0;j<=SPOKES;j++){
  const r=R*i/RINGS,a=TAU*j/SPOKES;pos.push(r*sin(a),.017,r*cos(a));info.push(i/RINGS,0,0,0);kind.push(2,1);
  if(i&&j){const k=i*(SPOKES+1)+j,h=k-SPOKES-2;index.push(h,h+1,k,h,k,k-1)}
 }
 for(let i=0;i<PUFFS;i++)quad(0,i%4);
 for(let i=0;i<MOTES;i++)quad(1,0);
 const fog=new T.BufferGeometry();
 fog.setIndex(index);
 fog.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 fog.setAttribute('info',new T.Float32BufferAttribute(info,4));
 fog.setAttribute('kind',new T.Float32BufferAttribute(kind,2));
 const mist=new T.ShaderMaterial({...blend(T),fog:true,uniforms:{...haze(),map:{value:atlas},time,pace,pose,bolts},
 vertexShader:`#define TAU 6.2831853
 attribute vec4 info;attribute vec2 kind;uniform float time,pace;uniform vec3 pose;uniform vec4 bolts[${BOLTS}];
 varying vec2 near,far,disc;varying vec4 look;varying float high,old;${FAR}
 vec2 tile(vec2 p,float k){return (vec2(mod(k,2.),floor(mod(k,4.)*.5))+.02+.96*(p+.5))*.5;}
 vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
 void main(){
  vec3 c=position;vec2 q=position.xy;float a=1.,size=0.,spin=0.,life=0.;old=0.;
  if(kind.x>1.5){
   // Two layers of the carpet drift past each other.
   vec2 p=position.xz/${(2*R).toFixed(2)};
   a=.95*(1.-smoothstep(.30,1.,info.x))*pose.z;
   near=tile(turn(p*.92,time*.15),1.);far=tile(turn(p*.80,2.-time*.10),2.);disc=p*2.;old=2.3;
   c.z-=pace*info.x*info.x*.10;
  }else if(kind.x<.5){
   life=fract(info.x+time*(.092+.055*info.y));
   float up=info.w*info.w*info.w*pose.x,way=info.y>.5?1.:-1.;
   float ang=TAU*info.z+way*(time*(.27+.2*info.y)+1.2*life);
   float rad=(.21+.27*info.y)*(.78+.52*life);
   c=vec3(rad*sin(ang),.075+life*(.17+.86*up),rad*cos(ang)*.92-.055-.10*up);
   c.z-=pace*life*(.30+.46*info.y);c.y-=pace*life*up*.24;
   size=(.42+.26*info.y)*(.62+.80*life)*(1.-.24*up);old=.7+2.2*life+.8*up;
   a=smoothstep(0.,.24,life)*(1.-smoothstep(.40,1.,life))*(.94-.52*up)*(.55+.45*pose.x);
   spin=TAU*info.w+way*time*(.15+.17*info.z);
   near=tile(turn(q,spin),kind.y);far=tile(turn(q,1.7-spin*1.6),kind.y+1.+floor(info.z*3.));disc=q*2.;
  }else{
   life=fract(info.x+time*(.15+.15*info.y));
   float ang=TAU*info.z+(info.y-.5)*time*.9+1.7*life,rad=.25+.31*info.y+.045*sin(time*1.6+info.w*40.);
   c=vec3(rad*sin(ang),.05+life*(.50+.62*info.w),rad*cos(ang));
   c.z-=pace*life*(.45+.6*info.y);
   size=mix(.020,.052,info.w*info.w);
   float w=.5+.5*sin(time*(1.3+1.7*info.y)+info.z*31.);
   a=smoothstep(0.,.14,life)*(1.-smoothstep(.58,1.,life))*(.30+.70*w);
   disc=q*2.;near=far=vec2(0.);
  }
  vec4 v=modelViewMatrix*vec4(c,1.);
  float unit=length(modelViewMatrix[0].xyz);
  high=1.;
  if(kind.x<1.5){
   vec2 d=q*size;v.xy+=d*unit;
   // Thin out towards the floor instead of ending in a straight line on it.
   if(kind.x<.5)high=smoothstep(.0,.13,c.y+d.x*viewMatrix[1][0]+d.y*viewMatrix[1][1]);
   // Never in front of the face, and only a veil in front of the coat.
   vec3 axis=(modelViewMatrix*vec4(0.,c.y,0.,1.)).xyz;
   float front=smoothstep(-.02,.14,(v.z-axis.z)/unit),mid=1.-smoothstep(.13,.36,abs(v.x-axis.x-d.x*unit)/unit);
   a*=1.-front*mid*(kind.x<.5?mix(.52,1.,smoothstep(.26,.50,c.y-pose.y)):.85*smoothstep(.45,.62,c.y-pose.y));
  }
  float glow=0.;
  for(int i=0;i<${BOLTS};i++){vec3 k=c-bolts[i].xyz;glow+=bolts[i].w*exp(-dot(k,k)*16.);}
  look=vec4(kind.x,a*seenAt(-v.z)*smoothstep(.35,1.2,-v.z),min(glow,.95),info.w);
  gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:`uniform sampler2D map;varying vec2 near,far,disc;varying vec4 look;varying float high,old;
 void main(){
  float r=length(disc);if(r>1.)discard;
  if(look.x>.5&&look.x<1.5){
   float core=exp(-11.*r*r),e=(core+.50*(1.-r)*(1.-r))*look.y;
   gl_FragColor=vec4(mix(vec3(.93,.025,.05),vec3(1.,.74,.66),core*(.35+.6*look.w))*e,e*.42);return;
  }
  float d=texture2D(map,near,old).r,f=texture2D(map,far,old+.6).r;
  float body=look.x>1.5?.50*d+.50*f+.20*d*f:d*(.62+.80*f)+.10*f;
  float m=smoothstep(.05,.74,body)*(1.-smoothstep(.55,1.,r))*look.y*high;
  if(m<.004)discard;
  // Black where it is thick, a breath of violet grey where it thins, lit red from inside by a strike.
  vec3 ink=mix(vec3(.092,.074,.106),vec3(.014,.010,.018),smoothstep(.03,.40,m));
  ink+=vec3(.92,.018,.040)*look.z*(.16+.90*d*d);
  m=min(1.,m*(1.+.95*look.z));
  gl_FragColor=vec4(ink*m,m);
 }`});
 const cloud=new T.Mesh(fog,mist);cloud.frustumCulled=false;cloud.renderOrder=6;space.add(cloud);

 // ---- lightning ----
 const MAIN=17,TWIG=5,SPAN=MAIN+2*TWIG,V=BOLTS*SPAN*2;
 const at=new Float32Array(V*3),from=new Float32Array(V*3),to=new Float32Array(V*3),meta=new Float32Array(V*4),wires=[];
 for(let b=0;b<BOLTS;b++){
  let base=b*SPAN*2;
  for(const n of [MAIN,TWIG,TWIG]){for(let i=0;i<n-1;i++){const k=base+i*2;wires.push(k,k+1,k+3,k,k+3,k+2)}base+=n*2}
 }
 const arc=new T.BufferGeometry();arc.setIndex(wires);
 const live=[['position',at,3],['from',from,3],['to',to,3],['meta',meta,4]].map(([name,array,n])=>{const a=new T.BufferAttribute(array,n);a.setUsage(T.DynamicDrawUsage);arc.setAttribute(name,a);return a});
 const pulse={value:Array.from({length:BOLTS},()=>new T.Vector2(0,0))};
 const flash=new T.ShaderMaterial({...blend(T),fog:true,uniforms:{...haze(),pulse},
 vertexShader:`attribute vec3 from,to;attribute vec4 meta;uniform vec2 pulse[${BOLTS}];varying vec2 beam;${FAR}
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.),a=modelViewMatrix*vec4(from,1.),b=modelViewMatrix*vec4(to,1.);
  vec2 d=b.xy*a.z-a.xy*b.z;d=dot(d,d)>1e-12?normalize(d):vec2(0.,1.);
  vec2 now=pulse[int(meta.w+.5)];
  p.xy+=vec2(-d.y,d.x)*meta.x*meta.z*length(modelViewMatrix[0].xyz);
  // It runs from root to tip, then the whole line dies away together.
  beam=vec2(meta.x,now.y*(1.-smoothstep(now.x-.05,now.x+.03,meta.y))*seenAt(-p.z));
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec2 beam;
 void main(){
  float v=beam.x*beam.x,core=exp(-v*62.),body=exp(-v*17.),halo=exp(-v*3.4)*(1.-smoothstep(.40,1.,v));
  float e=beam.y;if(e<.004)discard;
  vec3 c=vec3(1.,.020,.050)*(.46*halo+1.05*body)+vec3(.55,.74,.66)*core;
  gl_FragColor=vec4(c*e,min(1.,.50*halo+.85*body)*e);
 }`});
 const lines=new T.Mesh(arc,flash);lines.frustumCulled=false;lines.renderOrder=7;space.add(lines);

 const put=(slot,first,pts,offset,scale,width)=>{
  const n=pts.length;
  for(let i=0;i<n;i++){
   const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],w=width*sqrt(max(0,sin(PI*min(1,(i+.55)/(n-.1)))));
   for(let s=0;s<2;s++){
    const k=(slot*SPAN+first+i)*2+s;
    at.set(pts[i],k*3);from.set(a,k*3);to.set(b,k*3);meta.set([s*2-1,offset+scale*i/(n-1),w,slot],k*4)
   }
  }
 };
 // Halve every span and push the middle aside: a jagged line that never looks the same twice.
 const jag=(a,b,steps,rough)=>{
  let pts=[a,b];
  for(let n=0;n<steps;n++){
   const out=[pts[0]];
   for(let i=1;i<pts.length;i++){
    const p=pts[i-1],q=pts[i],len=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])*rough;
    out.push([0,1,2].map(j=>(p[j]+q[j])/2+(rnd()-.5)*len),q)
   }
   pts=out
  }
  return pts
 };
 // Keep the line outside the coat, and above the floor.
 const outside=p=>{const r=hypot(p[0],p[2])||1e-3,h=p[1]-pose.value.y,need=h<.36?.335:h<.72?.27:.17;if(r<need){p[0]*=need/r;p[2]*=need/r}p[1]=max(.03,p[1]);return p};
 const ring=(a,r,y)=>[r*sin(a),y,r*cos(a)];
 const slots=Array.from({length:BOLTS},(_,i)=>({start:.35+i*.62,life:.8,ready:false,mid:[0,0,0]}));
 // Strikes favour the side that is being looked at.
 const eye=new T.Vector3();let flank=1;
 function strike(slot,s,cam){
  let seen=rnd()*TAU;
  if(cam){cam.getWorldPosition(eye);space.worldToLocal(eye);seen=Math.atan2(eye.x,eye.z)}
  // Left and right take turns, so two bolts seldom tangle.
  const way=flank=-flank,behind=cos(seen)<.1,pick=rnd();let pts;
  if(pick<(behind?.34:.62)){
   // Starts at the hem and climbs up one side, against the mist, so the coat itself stays clear.
   // Now and then one crosses low in front of it.
   const low=rnd()<.24,turn=low?way*(1.5+.5*rnd()):way*(1.05+.50*rnd()),a=low?seen-turn*.5:seen+way*(.42+.30*rnd()),top=low?.16+.16*rnd():.50+.30*rnd(),knots=[0,1,2].map(i=>ring(a+turn*i/2,.45-.05*i/2+.05*rnd(),.07+(top-.07)*i/2));
   pts=[...jag(knots[0],knots[1],3,.62),...jag(knots[1],knots[2],3,.62).slice(1)]
  }else if(pick<(behind?.52:.86)){
   // Crawls over the floor.
   const a=seen+(rnd()-.5)*3.2;
   pts=jag(ring(a,.24,.045),ring(a+way*(.35+.75*rnd()),.60+.15*rnd(),.04),4,.52);for(const p of pts)p[1]=min(p[1],.11)
  }else{
   // Falls down behind, along the cape.
   const x=(rnd()-.5)*.5;pts=jag([x*.7,.62+.08*rnd()+min(0,pose.value.y),-.27],[x+way*.14*rnd(),.10,-.50-.12*rnd()],4,.42)
  }
  pts=pts.map(outside);
  const width=.058+.020*rnd();put(slot,0,pts,0,1,width);
  for(let t=0;t<2;t++){
   const i=4+floor(rnd()*4)+t*4,p=pts[i],q=pts[i+1],d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=hypot(...d)||1,r=hypot(p[0],p[2])||1,reach=.12+.13*rnd();
   // A twig leaves its bolt at about fifty degrees, on the side away from the body.
   const away=[p[0]/r+(rnd()-.5)*.9,(rnd()-.4)*.9,p[2]/r+(rnd()-.5)*.9],along=(away[0]*d[0]+away[1]*d[1]+away[2]*d[2])/(l*l),side=away.map((x,j)=>x-d[j]*along),m=hypot(...side)||1;
   const tip=p.map((x,j)=>x+reach*(.60*d[j]/l+.80*side[j]/m));
   put(slot,MAIN+t*TWIG,jag(p,outside(tip),2,.55).map(outside),i/(MAIN-1),.34,width*.56)
  }
  s.mid=pts[8];s.life=.80+.35*rnd();s.ready=true;
  for(const q of live)q.needsUpdate=true
 }
 let prev=null;
 function update(t,_step,moving,cam){
  if(!space.visible)return;
  const dt=prev===null?0:max(0,min(.2,t-prev));
  // The clock of a returning character can jump. Never replay a storm to catch up.
  if(prev!==null&&(t<prev||t-prev>1.5))for(const s of slots){s.start=t+.2+rnd()*1.6;s.ready=false}
  if(prev===null)for(const s of slots)s.start+=t;
  prev=t;time.value=t;
  settle();pace.value+=((moving?1:0)-pace.value)*(1-Math.exp(-dt*4));
  for(let i=0;i<BOLTS;i++){
   const s=slots[i];
   if(t>=s.start&&!s.ready)strike(i,s,cam);
   const x=s.ready?(t-s.start)/s.life:-1;
   if(x>=1){s.ready=false;s.start=t+.6+2.1*rnd()}
   const power=x>0&&x<1?smooth(0,.16,x)*(1-smooth(.34,1,x)):0;
   pulse.value[i].set(x>0?x*3.1:0,power);
   bolts.value[i].set(s.mid[0],s.mid[1],s.mid[2],power)
  }
 }
 return {group:space,update,dispose(){space.parent?.remove(space);fog.dispose();mist.dispose();arc.dispose();flash.dispose()}}
}
window.RavenStorm={create};
})();
