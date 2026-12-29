// Each capture keeps its own projection and eye. A reused image gets a new
// lookup every frame, even when the renderer skips the reflection pass.
function mirrorInputs35(T){
 return {priorMap35:{value:null},priorVP35:{value:new T.Matrix4()},eyeNow35:{value:new T.Vector3()},eyeThen35:{value:new T.Vector3()},fadeMirror35:{value:1}};
}
function mirrorPair35(){
 let spare=null,start=0,span=0;
 return {
  capture(u,rt,vp,eye,now,elapsed,continuous){
   if(spare&&(spare.width!==rt.width||spare.height!==rt.height)){spare.dispose();spare=null;}
   if(continuous&&elapsed>0&&elapsed<.5){
    spare??=rt.clone();
    [rt,spare]=[spare,rt];
    u.priorMap35.value=spare.texture;u.priorVP35.value.copy(vp);
    u.eyeThen35.value.copy(u.eyeNow35.value);
    start=now;span=Math.min(.18,Math.max(.035,elapsed));
   }else{
    span=0;u.priorMap35.value=rt.texture;
   }
   u.eyeNow35.value.copy(eye);
   return rt;
  },
  tick(u,t){u.fadeMirror35.value=span?Math.min(1,Math.max(0,(t-start)/span)):1;},
  dispose(){spare?.dispose();spare=null;span=0;}
 };
}
const mirrorLookup35=`
 uniform sampler2D priorMap35;
 uniform mat4 priorVP35;
 uniform vec3 eyeNow35,eyeThen35;
 uniform float fadeMirror35;
 vec3 mirrorUV35(mat4 vp,vec3 pos,vec3 eye,vec3 shift,vec2 drift){
  vec4 clip=vp*vec4(pos+(eye-cameraPosition)*shift,1.);
  vec2 uv=.5+.5*clip.xy/max(.0001,clip.w)+drift;
  vec2 rim=min(uv,1.-uv);
  return vec3(clamp(uv,.002,.998),step(.001,clip.w)*smoothstep(.0,.035,min(rim.x,rim.y)));
 }
 vec3 mirrorShift35(vec3 pos,float level){
  float h=clamp(.43*distance(cameraPosition,pos),.65,6.);
  return vec3(1.,-1.,1.)*(h/(h+max(.15,cameraPosition.y-level)));
 }
`;
const stoneMirror35=mirrorLookup35+`
 vec3 stoneSample35(sampler2D tex,vec2 uv,vec2 blur){
  return .4*texture2D(tex,uv).rgb+.3*(texture2D(tex,uv+blur).rgb+texture2D(tex,uv-blur).rgb);
 }
 vec3 stoneImage35(sampler2D tex,mat4 vp,vec3 pos,float level,vec2 drift,vec2 blur){
  vec3 shift=mirrorShift35(pos,level);
  vec3 cur=mirrorUV35(vp,pos,eyeNow35,shift,drift);
  vec3 col=stoneSample35(tex,cur.xy,blur)*cur.z;
  if(fadeMirror35<1.){
   vec3 old=mirrorUV35(priorVP35,pos,eyeThen35,shift,drift);
   col=mix(col,stoneSample35(priorMap35,old.xy,blur),(1.-fadeMirror35)*old.z);
  }
  return col;
 }
`;
// Classification and the nap use one world grid, including the shared north bank.
function townTurf24(T,data,meadow){
 const W=1024,H=768,bytes=new Uint8Array(data),pixels=new Uint8Array(W*H*4);
 let cursor=0;
 for(let i=0;i<bytes.length;i+=3){
  const end=cursor+bytes[i]+256*bytes[i+1],tag=bytes[i+2];
  if(!(end>cursor&&end<=W*H&&tag<=3))throw Error('小鎮草地資料錯誤');
  while(cursor<end){
   const k=((H-1-(cursor>>10))*W+(cursor&1023))*4;
   pixels[k]=tag===1?0:255;pixels[k+1]=tag===1||tag===2?255:0;
   pixels[k+3]=tag===3?255:0;
   cursor++;
  }
 }
 if(cursor!==W*H)throw Error('小鎮草地資料不足');
 // V24 plaza footprint. Keep only the far planter.
 for(let j=124;j<176;j++)for(let i=572;i<676;i++){
  const x=(i+.5)/4-110,z=(j+.5)/4-132;
  if(Math.hypot(x-59.7,z+93.9)<1.18)continue;
  const k=((H-1-j)*W+i)*4;
  pixels[k]=pixels[k+2]=255;pixels[k+1]=pixels[k+3]=0;
 }
 // The original salon street extends from the west junction to the flower shop.
 for(let j=168;j<192;j++)for(let i=348;i<556;i++){
  const k=((H-1-j)*W+i)*4;
  pixels[k]=255;pixels[k+1]=pixels[k+2]=pixels[k+3]=0;
 }
 // Keep the original main street width all the way to the bridge.
 for(let j=0;j<82;j++)for(let i=539;i<573;i++){
  const x=(i+.5)/4-110,k=((H-1-j)*W+i)*4;
  pixels[k]=Math.abs(x-29.12)<=4.1?255:0;
  pixels[k+1]=255;pixels[k+2]=pixels[k+3]=0;
 }
 // West Park promenade and the path to the covered bench. The same mask
 // suppresses grass under the deck and paints the paving on both terrain pieces.
 for(let j=25;j<53;j++)for(let i=408;i<540;i++){
  const x=(i+.5)/4-110,z=(j+.5)/4-132;
  if(Math.abs(z+119.5)>.75&&Math.abs(x-12)>(z< -122.25?1.75:.75))continue;
  const k=((H-1-j)*W+i)*4;
  pixels[k]=pixels[k+2]=255;pixels[k+1]=pixels[k+3]=0;
 }
 // Original east park promenade, inter-house paths and planted thresholds.
 for(let j=11;j<53;j++)for(let i=568;i<748;i++){
  const x=(i+.5)/4-110,z=(j+.5)/4-132,d=Math.abs((x-33)%11-5.5);
  if(Math.abs(z+119.5)>.75 && !(z<=-119.5 && d<(z< -122.5?3.96:1.02)))continue;
  const k=((H-1-j)*W+i)*4;
  pixels[k]=pixels[k+2]=255;pixels[k+1]=pixels[k+3]=0;
 }
 const mask=new T.DataTexture(pixels,W,H,T.RGBAFormat);
 mask.flipY=false;mask.minFilter=mask.magFilter=T.LinearFilter;mask.generateMipmaps=false;mask.needsUpdate=true;
 function grass(x,z){
  const i=Math.floor((x+110)*4),j=Math.floor((z+132)*4);
  return i>=0&&i<W&&j>=0&&j<H&&!pixels[((H-1-j)*W+i)*4];
 }
 const glsl=`
 uniform sampler2D townTurf;
 vec3 townGrass24(vec3 base,vec2 pos){
  vec4 land=texture2D(townTurf,vec2((pos.x+110.)/256.,1.-(pos.y+132.)/192.));
  float cover=land.g+land.a;
  float footprint=max(length(dFdx(pos)),length(dFdy(pos)));
  if(land.b>.01){
   vec2 courses=pos*vec2(1.52,2.25);
   courses.x+=.5*mod(floor(courses.y),2.);
   vec2 edge=min(fract(courses),1.-fract(courses));
   float joint=smoothstep(.007,.035+footprint,min(edge.x,edge.y));
   float tile=noise10(floor(courses)*5.24)-.5;
   vec3 sandstone=vec3(.534,.402,.276)*(1.+tile*.146+.087*(noise10(pos*8.)-.5));
   base=mix(base,sandstone*mix(.68,1.,mix(joint,.96,smoothstep(.02,.15,footprint))),land.b);
  }
  if(cover<.01||pos.y>58.25)return base;
  vec3 grassTone=softMeadow(meadow(pos));
  float rc=noise10(pos*8.)-.5;
  vec2 cluster=mat2(.8,.6,-.6,.8)*pos;
  grassTone*=1.+.18*(1.-smoothstep(.06,.26,footprint))*rc+
    (.188*(noise10(cluster*vec2(3.9,3.2))-.5)+.053*rc)*(1.-smoothstep(.14,.53,footprint));
  vec3 porch=vec3(.53,.417,.286)*(1.+.08*rc);
  return mix(base,mix(grassTone,porch,land.a/cover),smoothstep(.08,.65,cover));
 }
 `;
 return {uniform:{value:mask},mask,grass,glsl,meadow};
}
// Filter the two axes separately before folding the coordinates at a joint.
// This keeps foreshortened rows from turning into a second, moving grid.
const stoneCourse25=`
 float stoneHash(vec2 p){vec3 t=fract(p.xyx*vec3(.1031,.103,.0973));t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
 float stoneNoise(vec2 p){
  vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(stoneHash(k),stoneHash(k+vec2(1.,0.)),f.x),mix(stoneHash(k+vec2(0.,1.)),stoneHash(k+1.),f.x),f.y);
 }
 vec3 joints25(vec2 t,vec2 width,float gap){
  vec2 span=max(width,vec2(.0001)),f=fract(t),d=min(f,1.-f);
  vec2 line=clamp((gap+.5*span-d)/span,0.,1.)-clamp((.5*span-gap-d)/span,0.,1.);
  vec2 visible=1.-smoothstep(vec2(.08),vec2(.50),span);
  line=mix(vec2(2.*gap),line,visible);
  vec2 edge=(1.-smoothstep(vec2(gap),vec2(gap+.014)+.4*span,d))*visible*(1.-line);
  return vec3((1.-line.x)*(1.-line.y),edge*sign(.5-f));
 }
 float stoneGrain25(vec2 p,float footprint){
  return .065*(stoneNoise(p*1.85)-.5)
       + .048*(stoneNoise(p*11.3)-.5)*(1.-smoothstep(.03,.13,footprint))
       + .053*(stoneNoise(p*79.)-.5)*(1.-smoothstep(.004,.022,footprint));
 }
`;
// R9 packed surface, including its mipmapped matte joint mask.
function paving9(T){
// RG = normal XZ, B = roughness, A = polished face coverage. Mipmaps smooth distant joints.
const res=256,buf=new Uint8Array(res*res*4);
let seed=8732;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
for(let j=0;j<res;j++)for(let i=0;i<res;i++){
 const x=i+.5,z=j+.5,dx=Math.min(x,res-x),dz=Math.min(z,res-z),d=Math.min(dx,dz);
 const face=Math.min(1,Math.max(0,(d-1.9)/2.6)),rim=face*Math.max(0,1-d/8.7);
 const k=4*(j*res+i);
 buf[k]=Math.round(127.5+rim*Math.sign(x-128)*(dx<=dz?80:0)+rnd()*12*face);
 buf[k+1]=Math.round(127.5+rim*Math.sign(z-128)*(dz<=dx?80:0)+rnd()*12*face);
 buf[k+2]=Math.round(249*(1-face)+face*(122+52*rnd()));
 buf[k+3]=Math.round(255*face);
}
const relief=new T.DataTexture(buf,res,res,T.RGBAFormat);
relief.wrapS=relief.wrapT=T.RepeatWrapping;relief.generateMipmaps=true;
relief.minFilter=T.LinearMipmapLinearFilter;relief.magFilter=T.LinearFilter;relief.anisotropy=4;relief.needsUpdate=true;
return relief
}
// Shared by the forest bridge approaches and the town, in world metres.
const streetSurface30=`
 #ifdef SHORE_GROUND_28
 // Asphalt coverage, fine aggregate and stone variation. The same street
 // function paints the forest bank, but only the town uses this finish.
 vec3 tar35=vec3(0.);
 #endif
 // Signed distances to the union of V24 road beds. Join them before painting
 // the kerb so a white edge never cuts across a junction.
 void link29(inout vec3 bands,vec2 q,float end,float width){
  vec2 d=abs(q);
  bands.x=max(bands.x,min(end-d.x,width-d.y));
  bands.y=max(bands.y,min(end-1.32-d.x,width-1.32-d.y));
  bands.z=max(bands.z,min(width-3.5,min(end-1.65-d.x,.067-d.y)));
 }
 // A paved lane without asphalt: it joins the pavements it meets.
 void walk29(inout vec3 bands,vec2 q,vec2 size){vec2 d=size-abs(q);bands.x=max(bands.x,min(d.x,d.y));}
 vec3 street29(vec3 base,vec2 p,float px){
  vec3 b=vec3(-500.);
  if(p.y< -52.){
   link29(b,p-vec2(-59.5,-64.),37.5,3.);
   link29(b,p-vec2(-59.5,-84.),37.5,3.);
   link29(b,p-vec2(-59.5,-104.),37.5,3.);
   link29(b,p-vec2(56.,-108.),79.,3.);
   link29(b,p-vec2(3.,-87.),27.,3.);
   link29(b,p-vec2(81.5,-77.),53.5,4.);
   link29(b,p-vec2(110.,-58.),23.,3.);
   link29(b,p.yx-vec2(-93.75,-23.),40.25,3.);
   link29(b,p.yx-vec2(-90.55,113.),33.05,3.);
   walk29(b,p-vec2(-60.75,-121.9),vec2(36.25,2.3));
   walk29(b,p-vec2(94.85,-96.65),vec2(36.1,2.05));
   walk29(b,p-vec2(105.2,-125.9),vec2(25.7,2.3));
   walk29(b,p-vec2(79.,-57.2),vec2(8.5,2.2));
  }
  link29(b,p.yx-vec2(-35.75,29.12),98.25,4.);
  link29(b,p-vec2(18.,60.65),128.,3.25);
  if(b.x<-.3)return base;
  float aa=clamp(px*.38,.003,.22);
  float grit=(stoneNoise(p*48.)-.5)*(1.-smoothstep(.02,.085,px));
  float grit2=stoneNoise(p*9.)-.5;
  vec3 asphalt=vec3(.127,.143,.179)*(1.+.31*grit+.134*grit2+.064*(stoneNoise(p*.68)-.5));
  float edge=smoothstep(.235-aa,.235+aa,b.y)-smoothstep(.353-aa,.353+aa,b.y);
  float stripe=smoothstep(-aa,aa,b.z);
  float cross29=min(min(abs(p.y+108.),abs(p.y+87.)),min(abs(p.y+77.),abs(p.y-60.65)));
  if(abs(p.x-29.12)<1.5)stripe*=smoothstep(2.82,3.,cross29)*smoothstep(-130.05,-129.95,p.y);
  else if(abs(p.y+77.)<.5)stripe*=smoothstep(2.75,3.,min(abs(p.x-29.12),abs(p.x-113.)));
  #ifdef SHORE_GROUND_28
  float tarMask35=smoothstep(.05,.20,b.y)*(1.-max(edge,stripe))*smoothstep(-123.,-121.,p.y);
  tar35=vec3(tarMask35,grit,grit2*(1.-smoothstep(.04,.16,px)));
  #endif
  asphalt=mix(asphalt,vec3(.82,.81,.73),edge*.92);
  asphalt=mix(asphalt,vec3(.816,.492,.075),stripe);
  vec2 t=p/1.2;
  float seam=joints25(t,vec2(px*.56),.008).x;
  vec3 paving=vec3(.617,.476,.351)*(.99+.122*(stoneHash(floor(t))-.5)+.09*grit2+.097*grit)*mix(.67,1.,seam);
  paving*=1.-.13*exp(-abs(b.y)*9.);
  return mix(base,mix(paving,asphalt,smoothstep(-aa,aa,b.y)),smoothstep(-aa,aa,b.x));
 }
`;
// The original East Village stream, with both banks connected to the forest seam.
function eastBank28(T,parent,forest){
 const smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp;
 const edge=z=>146+36*smooth(-z,35,46);
 const north=z=>16*smooth(z,-139,-132);
 const limit=(x,z)=>z< -123?z>=-139&&x>=166&&x<=166+north(z):x>=134.5&&z<=-35&&x<=edge(z);
 const rx=z=>163+4*Math.sin(z*.045)+2*Math.sin(z*.11+1)+Math.max(0,z+75)*1.3;
 const rw=z=>4+1.1*Math.sin(z*.07+2)+.4*Math.sin(z*.19);
 const end=rx(-101.5)-rw(-101.5)+.8;
 const vb=new T.CatmullRomCurve3([[140.2,-47.2],[139.5,-53],[140.7,-61],[139.6,-69],[140.6,-77],[139.4,-85],[140.3,-92.5],[142.6,-98.6],[147.5,-101.4],[153.5,-101.6],[end,-101.8]].map(([x,z])=>new T.Vector3(x,0,z))).getSpacedPoints(80);
 const bridges=[-58,-77].map(z=>{
  const i=vb.findIndex(v=>v.z<=z),a=vb[i-1],b=vb[i];
  return {x:a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z),z,h:3.3};
 });
 // Continue both towpaths across the north end of the labelled area.
 bridges.push({x:rx(-114),z:-114,h:rw(-114)+2.8});
 function bridge(x,z){for(const b of bridges)if(Math.abs(z-b.z)<1.21&&Math.abs(x-b.x)<=b.h)return b;}
 const deck=(b,x)=>.095+.25*Math.cos(Math.min(1,Math.abs(x-b.x)/b.h)*Math.PI/2);
 const rows=new Map();
 for(let i=1;i<vb.length;i++){
  const a=vb[i-1],b=vb[i],dx=b.x-a.x,dz=b.z-a.z;
  for(let k=Math.floor(Math.min(a.z,b.z)-4);k<=Math.ceil(Math.max(a.z,b.z)+4);k++){
   if(!rows.has(k))rows.set(k,[]);
   rows.get(k).push([a.x,a.z,dx,dz,1/(dx*dx+dz*dz)]);
  }
 }
 function dist(x,z){
  let d=16;
  const row=rows.get(Math.floor(z));
  if(row)for(const [ax,az,dx,dz,inv] of row){
   const u=x-ax,v=z-az,t=clamp((u*dx+v*dz)*inv,0,1);
   d=Math.min(d,(u-t*dx)**2+(v-t*dz)**2);
  }
  return Math.sqrt(d);
 }
 function land(x,z){
  const creek=dist(x,z),r=Math.abs(x-rx(z))-rw(z);
  const undulate=.043*Math.sin(.76*x+.22*z)+.038*Math.cos(.92*z-.14*x);
  const meadow=-.014+undulate*smooth(x,134.5,139)*smooth(-z,35,45);
  let y=meadow-(.84+.27*smooth(x,154,end))*(1-smooth(creek,.85,2.22));
  y=Math.min(y,meadow-1.32*(1-smooth(r,-1.12,1.25)));
  if(z< -120)y+=(forest.ground(Math.min(x,166),-123)-y)*smooth(-z,120,123)*(1-smooth(x,166,170));
  return y;
 }
 function height(x,z){const b=bridge(x,z);return b?deck(b,x):land(x,z);}
 function walk(x,z){
  if(x>edge(z)-.7||z> -39&&x>=137)return false;
  if(bridge(x,z))return true;
  return !water(x,z);
 }
 const level=x=>-.32-.23*smooth(x,154,end);
 function water(x,z){
  if(bridge(x,z))return null;
  const y=land(x,z);
  if(dist(x,z)<1.4&&y<level(x))return {k:'b',y:level(x)};
  if(y<-.55)return {k:'r',y:-.55};
  return null;
 }
 const group=new T.Group();group.name='東村小溪・河岸步道';parent.add(group);
 // One indexed ribbon for both currents. The carved bank clips the edges.
 const xyz=[],uv=[],index=[];
 function pair(x,z,X,Z,y,t,j){
  const k=xyz.length/3;xyz.push(x,y,z,X,y,Z);uv.push(0,t,1,t);
  if(j)index.push(k-2,k-1,k,k,k-1,k+1);
 }
 vb.forEach(({x,z},j)=>{
  const a=vb[Math.max(0,j-1)],b=vb[Math.min(80,j+1)],l=Math.hypot(b.x-a.x,b.z-a.z),u=(b.z-a.z)/l*1.95,v=(a.x-b.x)/l*1.95;
  pair(x-u,z-v,x+u,z+v,level(x),j*.84,j);
 });
 for(let j=0;j<=167;j++){
  const z=-139+.5*j,w=rw(z)+1.15;
  const left=z< -123?166:Math.min(182,rx(z)-w);
  pair(left,z,clamp(rx(z)+w,left,z< -123?166+north(z):182),z,-.55,j*.5,!!j);
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(index);
 const tm={value:0},night={value:0};
 const wm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tm,night},
 vertexShader:'varying vec2 flow;varying vec3 pt;void main(){flow=uv;pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float tm,night;varying vec2 flow;varying vec3 pt;void main(){float u=flow.x,v=flow.y-.64*tm;float r=sin(v*3.+3.*sin(u*5.+v*.41))+sin(v*1.3-u*11.+tm*.8);float fres=pow(1.-clamp(normalize(cameraPosition-pt).y,0.,1.),3.);vec3 c=mix(vec3(.16,.50,.64),vec3(.36,.72,.74),smoothstep(.08,.50,abs(u-.5))+.054*r);c=mix(c,vec3(.69,.87,.98),.55*fres)+.14*smoothstep(1.8,2.,r);gl_FragColor=vec4(c*mix(vec3(1.),vec3(.25,.35,.55),night),1.);}'});
 const river=new T.Mesh(geom,wm);river.name='東村小溪・流向大河';group.add(river);

 // Batch planks, rails, stones, reeds and flowering shrubs by primitive.
 const boxes=[],stones=[],tufts=[];
 for(const b of bridges){
  const n=Math.ceil(2*b.h/.305),step=2*b.h/n;
  for(let j=0;j<n;j++){
   const x=b.x-b.h+step*(j+.5);
   boxes.push([x,deck(b,x)-.055,b.z,step-.009,.11,2.38,[0xc48a56,0xb87849,0xcf955f,0xb87d4d][j%4]]);
  }
  for(const sign of [-1,1]){
   const m=Math.ceil(b.h*1.45);
   for(let j=0;j<=m;j++){
    const x=b.x-b.h+2*b.h*j/m,y=deck(b,x),u=b.z+1.12*sign;
    boxes.push([x,y+.16,u,.115,1.32,.115,0x764635],[x,y+.84,u,.143,.065,.143,0xd5ad71]);
    if(j){
     const p=x-2*b.h/m,h=deck(b,p);
     for(const r of [.33,.71,-.16])boxes.push([(x+p)*.5,(y+h)*.5+r,u,Math.hypot(x-p,y-h)+.024,r<0?.23:.08,r<0?.14:.084,r<0?0x623c32:0x965c38,Math.atan2(y-h,x-p)]);
    }
   }
  }
 }
 let seed=48821;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<110;i++){
  const k=Math.floor(rand()*76),a=vb[k],b=vb[k+1],s=(rand()>.5?1:-1)*(1.3+rand()*.64),d=Math.hypot(b.z-a.z,b.x-a.x);
  const x=a.x+s*(b.z-a.z)/d,z=a.z-s*(b.x-a.x)/d,y=land(x,z);
  if(bridge(x,z)||y<-.58)continue;
  const r=.09+.27*rand();
  stones.push([x,y,z,r*1.4,r*.76,r,[0xa5a598,0x7b918d,0xb2aa94,0x799580][i%4]]);
  if(i%3===0)for(let j=0;j<6;j++){
   const u=x+rand()*.5-.25,v=z+rand()*.5-.25,h=.24+.44*rand();
   tufts.push([u,land(u,v)+h*.34,v,.062,h,.078,j%2?0x779644:0xa9bd53,(rand()-.5)*.84]);
  }
 }
 for(const [x,z] of [[138,-46],[143,-51],[149,-72],[145,-84],[139,-94],[155,-105],[173,-98],[155,-60],[176,-89],[149,-115],[160,-74],[151,-90],[175,-110]]){
  const y=land(x,z);
  for(let j=0;j<8;j++){
   const a=j*2.4,r=.6+.65*rand(),u=x+1.13*Math.cos(a),v=z+1.08*Math.sin(a);
   stones.push([u,y+.19,v,r,r*.70,r*.86,[0x5d9e52,0x82aa45,0x497e53,0xabc759][j%4]]);
   if(j%2===0)for(let k=0;k<4;k++)stones.push([u+rand()*.6-.3,y+r*.65+.2,v+rand()*.7-.35,.138,.155,.168,k%2?0xffebcb:0xffbc98]);
  }
 }
 function batch(shape,items){
  const m=new T.InstancedMesh(shape,new T.MeshLambertMaterial({flatShading:true}),items.length),obj=new T.Object3D();
  items.forEach(([x,y,z,w,h,d,c,a=0],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=a;obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(c));});
  m.frustumCulled=false;m.receiveShadow=true;m.userData.noMerge=true;group.add(m);
 }
 batch(new T.BoxGeometry(),boxes);batch(new T.DodecahedronGeometry(1,0),stones);batch(new T.ConeGeometry(1,1,5),tufts);
 return {limit,land,height,walk,edge,north,water,bridges,update(t,cam,dark,full=false){
   group.visible=full||cam.position.x>40&&cam.position.z<52&&cam.position.z> -211;
   tm.value=t;night.value=dark;
 }};
}


function landscape(T,scene,tex,sand,bank,field,east){
 const xs=[],zs=[],p=[],uv=[],idx=[]
 for(let i=-110;i<=146;i+=.5)xs.push(i)
 xs.push(-2.31,-2.3,2.3,2.31);xs.sort((a,b)=>a-b)
 zs.push(-123,-121);for(let i=-119;i<63;i+=7)zs.push(i);zs.push(63)
 zs.push(63.8,63.815)
 for(let j=1;j<=6;j++)zs.push(63.8+j*3.8/6-.015,63.8+j*3.8/6)
 for(let z=68;z<=132;z+=.5)zs.push(z)
 const n=xs.length
 for(let j=0;j<zs.length;j++)for(let i=0;i<n;i++){
 let x=xs[i],z=zs[j],h=-.014
 if(z===-123)h=bank(x,z);
 if(z>63.8&&z<=67.6)h=Math.abs(x)<=2.3?-.014-.2*Math.min(6,1+Math.floor((z-63.8)*6/3.8+.0001)):-1.21
 if(z>67.6)h=sand(x,z)-.01
 p.push(x,h,z);uv.push((x+110)/256,Math.max(.0002,1-(z+140)/256))
 let k=j*n+i;if(i&&j&&!(x>134.5&&z<=-35))idx.push(k-n-1,k-1,k-n,k-1,k,k-n)
 }
 // joinTown separates the sea by triangle order. Keep inland faces ahead of that cut.
 const coastAt28=idx.length;
 // Refine just the stream corridor. Both edges reuse the surrounding terrain height.
 for(let j=0;j<=176;j++){
  const z=-123+.5*j;
  for(let i=0;i<=95;i++){
   const x=134.5+(east.edge(z)-134.5)*i/95,k=p.length/3;
   p.push(x,east.land(x,z),z);uv.push((x+110)/256,1-(z+140)/256);
   if(i&&j)idx.push(k-97,k-1,k-96,k-1,k,k-96);
  }
 }
 // Fill the northeast seam above the village label, up to the river.
 for(let j=0;j<=32;j++){
  const z=-139+.5*j;
  for(let i=0;i<=32;i++){
   const x=166+east.north(z)*i/32,k=p.length/3;
   p.push(x,east.land(x,z),z);uv.push((x+110)/256,1-(z+140)/256);
   if(i&&j)idx.push(k-34,k-1,k-33,k-1,k,k-33);
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx.slice(coastAt28).concat(idx.slice(0,coastAt28)));g.computeVertexNormals()
 let m=new T.MeshStandardMaterial({map:tex,roughness:.82})
 // One continuous terrain. Render V24 stone courses directly on it, not on a second slab.
 const relief=paving9(T);
 const wet={value:0},yardMap8={value:null},yardProj8={value:new T.Matrix4()};
 m.userData.court8={...mirrorInputs35(T),edgeTone35:{value:new T.Vector3(.4,.63,.53)},clearSky35:{value:1},rainFilm35:{value:0},yardWet8:wet,yardMap8,yardProj8,heat23:{value:0}};
 m.addEventListener('dispose',()=>relief.dispose());
 m.onBeforeCompile=h=>{
 Object.assign(h.uniforms,m.userData.court8,{relief9:{value:relief}});
 if(field)h.uniforms.townTurf=field.uniform;
 h.vertexShader='varying vec3 surfaceP;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfaceP=position;')
 h.fragmentShader=(field?field.meadow+field.glsl:"")+`varying vec3 surfaceP;
 #define SHORE_GROUND_28
 uniform sampler2D relief9,yardMap8;
 uniform float heat23,yardWet8,rainFilm35,clearSky35;
 uniform vec3 edgeTone35,coastTone35;
 uniform mat4 yardProj8;
 ${stoneMirror35}
${stoneCourse25}
${streetSurface30}
 float rock22(vec2 p){return stoneNoise(p)-.5;}
 `+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 pos=surfaceP.xz;
 ${field?'diffuseColor.rgb=townGrass24(diffuseColor.rgb,pos);':''}
 if(pos.x>134.5&&pos.y< -35.){
  float grain28=noise10(pos*6.)-.5;
  vec3 bank28=mix(vec3(.22,.225,.168)*(1.+grain28*.4),softMeadow(meadow(pos)),smoothstep(-.38,.0,surfaceP.y));
  float paths28=min(abs(pos.y+58.),abs(pos.y+77.));
  float walk28=min(paths28+.6*smoothstep(142.,150.,pos.x),abs(pos.x-146.2-.87*sin(pos.y*.31)));
  float trail28=(1.-smoothstep(.46,1.12,walk28+grain28*.18))*smoothstep(-.11,.0,surfaceP.y)*smoothstep(43.,51.,-pos.y)*(1.-smoothstep(153.,155.,pos.x));
  bank28=mix(bank28,vec3(.55,.41,.23)*(1.+.22*grain28),trail28*.78);
  diffuseColor.rgb=mix(diffuseColor.rgb,bank28,smoothstep(134.5,136.,pos.x)*smoothstep(35.,39.,-pos.y));
 }
 // One continuous warm stone course through the gate and around all halls.
 bool court=(abs(pos.x)<=25.61&&pos.y>=-50.55&&pos.y<=53.75)||
            (abs(pos.x)<=10.25&&pos.y>=53.7&&pos.y<57.5);
 // Preserve this map's wall and street limits. Anchor the front grid at the sill.
 vec2 tile9=vec2(pos.x*39./50.82+.5,(pos.y-15.185)*40./51.215);
 // All outdoor tile joints share a single datum, even behind the rear halls.
 vec3 slabPos=surfaceP;
 vec2 pt22=pos;
 vec4 surf9=texture2D(relief9,tile9);
 float face8=surf9.a,grain22=0.,cloudy22=0.;
 float pixel22=length(fwidth(pt22));
 if(!court&&pos.y<63.8)diffuseColor.rgb=street29(diffuseColor.rgb,pos,pixel22);
 if(court){
  float tint9=stoneHash(floor(tile9));
  vec3 clay9=mix(vec3(.407,.302,.237),vec3(.49,.383,.302),tint9);
  diffuseColor.rgb=mix(vec3(.102,.076,.059),clay9,face8);
  grain22=rock22(pt22*87.)*(1.-smoothstep(.005,.035,pixel22));
  cloudy22=rock22(pt22*2.2)+.51*rock22(pt22*6.8)+.4*rock22(pt22*26.)*(1.-smoothstep(.022,.085,pixel22));
  diffuseColor.rgb*=(1.+.207*cloudy22+.28*grain22)*(1.-.28*rainFilm35);
 }
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 diffuseColor.rgb*=1.-.26*rainFilm35*tar35.x;
 if(tar35.x>0.)roughnessFactor=mix(roughnessFactor,.665-.17*rainFilm35+.072*tar35.y+.066*tar35.z,tar35.x);
 if(court)roughnessFactor=mix(.99,clamp(surf9.b+.14*cloudy22+.25*grain22+.15-.34*rainFilm35,.30,.91),face8);`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 if(court||tar35.x>0.)reflectedLight.directSpecular*=(.018+.982*clearSky35)*(court?mix(.22,.55,rainFilm35):1.);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(tar35.x>0.){
  // Reuse street29's filtered grain and existing daylight. No reflection pass.
  vec2 fleck35=mat2(.061,-.038,.032,.051)*tar35.yz;
  normal=normalize(normal+mat3(viewMatrix)*vec3(fleck35.x,0.,fleck35.y)*tar35.x);
  float rim35=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float sheen35=tar35.x*rim35*rim35*(.90+.60*rainFilm35+.62*tar35.y+.34*tar35.z);
  #ifdef V24_FROST_28
  // Swept lanes retain a muted finish. Opaque snow stays diffuse.
  sheen35*=1.-winter11*(.24+.76*smoothstep(.18,.32,diffuseColor.r));
  #endif
  #ifdef USE_FOG
  totalEmissiveRadiance+=.063*(.35+.65*clearSky35)*fogColor*fogColor*sheen35;
  #endif
 }
 if(court){
 vec3 micro22=vec3(.085*cloudy22+.19*grain22,0.,.062*rock22(pt22*8.)-.136*grain22);
 micro22=micro22*face8+vec3(surf9.r-.5,0.,surf9.g-.5)*2.;
 normal=normalize(normal+mat3(viewMatrix)*micro22);
 vec3 v22=normalize(cameraPosition-slabPos);
 vec2 t23=vec2(abs(slabPos.x),slabPos.z+30.25);
 float e23=min(abs(t23.x-3.2),min(abs(t23.x-7.4),min(abs(t23.x-12.5),abs(t23.x-20.76))));
 float soft23=exp(-.149*e23*e23-.086*t23.y*t23.y);
 float yard23=exp(-.16*(t23.x-7.3)*(t23.x-7.3)-.018*(t23.y-7.)*(t23.y-7.));
 totalEmissiveRadiance+=vec3(1.,.41,.12)*heat23*face8*(.75*soft23+.29*yard23)*(.85+.26*cloudy22+.16*grain22);


 if(yardWet8>.002&&face8>0.){
   vec3 ref8=stoneImage35(yardMap8,yardProj8,slabPos,-.014,micro22.xz*.036,vec2(.0024,.0042)*(1.1+.6*cloudy22));
   float fres8=.115+.11*pow(1.-clamp(v22.y,0.,1.),1.6);
   float reflected35=face8*yardWet8*fres8;
   totalEmissiveRadiance+=min(ref8,vec3(1.25))*reflected35;
 }
 float sky22=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 float warm22=pow(max(0.,dot(reflect(-v22,normalize(vec3(0.,1.,0.)+micro22)),normalize(vec3(-.42,.48,-.78)))),7.);
 float unfrosted35=1.;
 #ifdef V24_FROST_28
 unfrosted35-=winter11;
 #endif
 totalEmissiveRadiance+=unfrosted35*(vec3(.115,.132,.15)*sky22*(.35+.65*clearSky35)+vec3(.068,.062,.047)*warm22*clearSky35*(1.-smoothstep(.0,.45,rainFilm35)))*(1.-roughnessFactor)*face8;
 }
 `).replace('#include <fog_fragment>',`#include <fog_fragment>
 #ifdef USE_FOG
 // Blend both sides into the outlying hills without changing roads or the shoreline.
 float outside35=min(surfaceP.x+110.,146.+36.*smoothstep(35.,46.,-surfaceP.z)-surfaceP.x);
 if(outside35<20.&&surfaceP.z<64.){
  float wash35=1.-smoothstep(0.,13.+5.*sin(.19*surfaceP.z),outside35);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,edgeTone35,wash35);
 }
 if(cameraPosition.y>15.&&cameraPosition.z< -110.){
  float peak35=smoothstep(15.,32.,cameraPosition.y)*(1.-smoothstep(-150.,-110.,cameraPosition.z));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,coastTone35,peak35*smoothstep(3.,64.,surfaceP.z));
 }
 #endif
 `)
 }
 let o=new T.Mesh(g,m);o.name='continuous_ground';o.receiveShadow=true;scene.add(o);return o
}

// One shared low-resolution reflection. Give the approaching hall priority over the courtyard.
// The dry court uses only a faint sheen. Never render the receivers into themselves.
function templeMirror25(T,scene,r,inside,road,omit){
 const floor=inside.getObjectByName('殿內青石磚');
 const glass=floor.material.userData.floor8,court=road.material.userData.court8;
 const rooms=[[-11.76,-14.9,11.76,14.9,.018],[-10.08,-47.895,10.08,-31.505,.0305],
  [-23,-11.6,-12,10.4,.0285],[12,-11.6,23,10.4,.0285],
  [-23.2,-41.5,-10.2,-31.5,.0285],[10.2,-41.5,23.2,-31.5,.0285]];
 const yard=[-25.6,-50.6,25.6,57.5,-.014];
 const history35=mirrorPair35();
 let target,lastRoom,lastTime=-Infinity,lastPhase=0;
 const lastOrb35=new T.Vector3();
 const last=new T.Vector3(),rot=new T.Quaternion(),projection=new T.Matrix4(),dir=new T.Vector3();
 const receivers=[road,floor,...omit];
 // Skip exterior ornaments behind the room walls. Retain the shell for its columns and door surrounds.
 const roomOmissions=[...new Set([...receivers,...inside.parent.children.filter(o=>o!==inside&&o.name!=='V24 temple exterior shell'&&o.name!=='天后宮・連續外牆')])];
 // Camera boom length varies with zoom and door occlusion. Use the walker
 // for the threshold, but keep the real camera for the mirror projection.
 function floorDistance35(cam,box){
  const game=window.__mz, feet=game?.camera===cam&&game.meAv?.pos;
  const px=feet?feet.x:cam.position.x, pz=feet?feet.y:cam.position.z;
  return Math.max(box[0]-px,box[1]-pz,px-box[2],pz-box[3],0);
 }
 function roomAt(cam){
  const {x,y,z}=cam.position;
  if(!inside.visible||y>=12)return null;
  let best=null,dist=8;
  for(const r of rooms){
   if(y<=r[4])continue;
   const d=floorDistance35(cam,r);
   if(!d)return r;
   if(d<dist){best=r;dist=d;}
  }
  return best;
 }
 function surfaceAt(cam,room,wet){
  const {x,y,z}=cam.position;
  if(!room&&wet<.002&&window.innerWidth<700)return null;
  return room||(y>0&&y<16&&Math.abs(x)<38&&z> -62&&z<72?yard:null);
 }
 function reflectedCamera(cam,h){
  const y=cam.position.y;
   const mirror=cam.clone(false);
   mirror.projectionMatrix.elements[0]*=.91;mirror.projectionMatrix.elements[5]*=.91;
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
   cam.getWorldDirection(dir);dir.y*=-1;mirror.position.y=2*h-y;
   mirror.up.set(0,-1,0);mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld();
  return mirror;
 }
 function preview35(cam,collect,snow,wet){
  if(snow)return;
  const room=roomAt(cam),surface=surfaceAt(cam,room,wet);
  if(!surface)return;
  const h=surface[4];
  collect(scene,reflectedCamera(cam,h),new T.Plane(new T.Vector3(0,1,0),-h-.002),new Set(room?roomOmissions:receivers));
 }
 function update(t,cam,snow=false,phase=0,orb=lastOrb35,wet=0){
  const {x,y,z}=cam.position;
  court.rainFilm35.value=wet*(1-snow);
  const room=roomAt(cam),active=surfaceAt(cam,room,wet);
  glass.strength8.value=0;court.yardWet8.value=0;
  if(!active){lastRoom=null;return;}
  const [a,b,c,d,h]=active;
  if(!target)target=new T.WebGLRenderTarget(512,288,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
  const map=room?glass.env8:court.yardMap8,proj=room?glass.proj8:court.yardProj8;
  const ds=last.distanceToSquared(cam.position),turn=1-Math.abs(rot.dot(cam.quaternion));
  const interval=(room ? .08 : .13)*(window.innerWidth<700?1.75:1);
  // A changing sky does not invalidate a still camera every frame.
  const lightDelta=Math.max(Math.abs(phase-lastPhase),orb.distanceTo(lastOrb35));
  const relight=lightDelta>0&&t-lastTime>(lightDelta>.02 ? .16 : .55);
  const u=room?glass:court;
  const same=lastRoom===active&&projection.equals(cam.projectionMatrix)&&t>=lastTime;
  const moving=ds>.000001||turn>1e-8;
  const due=!same||relight||ds>.36||turn>.00045||
     (moving&&t-lastTime>interval);
  if(due){
   target=history35.capture(u,target,proj.value,cam.position,t,t-lastTime,same&&ds<1.44&&turn<.006&&lightDelta<.35);
   const mirror=reflectedCamera(cam,h);
   const clipping=r.clippingPlanes,rt=r.getRenderTarget(),shadow=r.shadowMap.needsUpdate,auto=r.shadowMap.autoUpdate;
   const hidden=room?roomOmissions:receivers,states=hidden.map(o=>o.visible);
   try{
    hidden.forEach(o=>o.visible=false);
    r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;
    r.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-h-.002)];
    r.setRenderTarget(target);r.clear();r.render(scene,mirror);
    proj.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    last.copy(cam.position);rot.copy(cam.quaternion);projection.copy(cam.projectionMatrix);
    lastTime=t;lastRoom=active;lastPhase=phase;lastOrb35.copy(orb);
   }finally{
    r.setRenderTarget(rt);r.clippingPlanes=clipping;r.shadowMap.autoUpdate=auto;r.shadowMap.needsUpdate=shadow;
    hidden.forEach((o,i)=>o.visible=states[i]);
   }
  }
  history35.tick(u,t);
  map.value=target.texture;
  if(room){
   glass.bounds8.value.set(a,b,c,d);glass.plane8.value=h;
   const distance=floorDistance35(cam,room);
   glass.strength8.value=(1-T.MathUtils.smoothstep(distance,0,8))*(1-T.MathUtils.smoothstep(y,7,12));
  }else court.yardWet8.value=(.085+.49*Math.min(1,wet))*(1-.94*snow);
  return due;
 }
 floor.material.addEventListener('dispose',()=>{target?.dispose();history35.dispose();});
 return {update,preview35,invalidate(){lastRoom=null;}};
}
