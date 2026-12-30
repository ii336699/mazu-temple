/* 女神泉連續水系。V24 依據：site_original/3.html water, cascade, bank, path9.
 * 座標取自 Claude 還原資料；主跌水依實際高度場憑空跨落，沒有貼地面畫色帶。
 */
(function(g){
'use strict';
const zone=g.TianhouZones=g.TianhouZones||{};
// Reuse only within the margin of an overscanned capture. Measure drift
// from the actual capture, so gradual zoom cannot accumulate indefinitely.
zone.mirrorView35=function(prev,cam){
 const a=prev.elements,b=cam.projectionMatrix.elements;
 return Math.abs(a[0]-b[0])<.03*Math.abs(a[0])&&Math.abs(a[5]-b[5])<.03*Math.abs(a[5])
  &&Math.abs(a[8]-b[8])<.025&&Math.abs(a[9]-b[9])<.025
  &&Math.abs(a[10]-b[10])<.001&&Math.abs(a[14]-b[14])<.01;
};
 // Bake the exact static transforms into indexed buffers. A separate mesh
 // per material and short section keeps the original frustum granularity.
 zone.packScenery35=function(T,parent,boards,cellSize,label){
  const sets=new Map();
  for(const o of boards){
   const k=o.material.id+':'+o.castShadow+':'+o.receiveShadow+':'+Math.floor(o.position.z/cellSize)+':'+Math.floor(o.position.x/cellSize);
   if(!sets.has(k))sets.set(k,[]);
   sets.get(k).push(o);
  }
  const v=new T.Vector3(),normal=new T.Matrix3();
  for(const list of sets.values()){
   if(list.length<2)continue;
   const pos=[],norm=[],uv=[],indices=[];
   for(const o of list){
    const geo=o.geometry,p=geo.attributes.position,n=geo.attributes.normal;
    o.updateMatrix();normal.getNormalMatrix(o.matrix);
    const offset=pos.length/3;
    for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);
     v.fromBufferAttribute(n,i).applyNormalMatrix(normal);norm.push(v.x,v.y,v.z);
    }
    uv.push(...geo.attributes.uv.array);
    for(const i of geo.index.array)indices.push(i+offset);
    parent.remove(o);
   }
   const geo=new T.BufferGeometry();
   for(const [name,data,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
   geo.setIndex(indices);
   const m=new T.Mesh(geo,list[0].material);m.receiveShadow=list[0].receiveShadow;m.castShadow=list[0].castShadow;m.name=label;parent.add(m);
  }
 };
zone.forestSpringBuild=function(T,scene,group,map,ground,clock,xs,zs,bedHeight,isPath=()=>false,withReflectView=(camera,render)=>render(),dressCrown=()=>{},snow={value:0},leafPhase=null){
 const spring=new T.Group();spring.name='女神泉｜V24 岸線、倒影與多階跌水';group.add(spring);
 const SA=map.springs.find(s=>s[3]==='g');if(!SA)throw Error('缺少女神泉錨點');
 const [cx,cz,r,_,waterY]=SA,z0=map.WF.z, splashX=map.WF.x+.90;
 const lerp=(a,b,t)=>a+(b-a)*t,clamp=(a,lo=0,hi=1)=>Math.max(lo,Math.min(hi,a));
 const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
 let state=7219457;
 const rng=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
 const between=(a,b)=>lerp(a,b,rng());
 function radius(a){return r*(1+.17*Math.sin(3*a+cx)+.09*Math.sin(5*a+.3*cz)+.05*Math.sin(7*a+1.3));}
 function geo(p,i,u,c){
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));
  if(i)o.setIndex(i);if(u)o.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(c)o.setAttribute('color',new T.Float32BufferAttribute(c,3));
  o.computeVertexNormals();return o;
 }
 function add(name,geom,mat,order=0){const o=new T.Mesh(geom,mat);o.name=name;o.renderOrder=order;spring.add(o);return o;}
 const mat=(col,extra={})=>new T.MeshStandardMaterial({color:col,roughness:.90,...extra});
 const H=`
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float smn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
 `;
 // Keep one surface per catchment. The water and bed use identical triangle
 // diagonals, so interpolated depth meets the actual shoreline at zero.
 function catchment(east){
  const points=[],indices=[],depths=[],ids=new Map();
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
   const x=xs[i],z=zs[j];
   // The eastern fork continues to the map boundary and joins the main river.
   // Partition at one grid column. Both banks evaluate identical seam vertices.
   const eastern=(x>=134&&z>=-240)||(x>=81&&z>=-264&&z<=-185);
   if(east!==eastern)continue;
   if(!east&&z< -149&&(x>19||x< -76))continue;
   if(!east&&(z> -129||(x< -39&&z< -201)))continue;
   const level=(X,Z)=>east?lerp(waterY,map.RIVER_Y,sm(0,1,Math.max((X-101)/33,(Z+233)/62))):map.RIVER_Y;
   const corners=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]];
   const depthsHere=corners.map(([a,b])=>level(xs[a],zs[b])-bedHeight(xs[a],zs[b]));
   if(Math.max(...depthsHere)<=0)continue;
   const [a,b,c,d]=corners.map(([u,v],k)=>{
    const key=v*xs.length+u;
    if(!ids.has(key)){ids.set(key,depths.length);points.push(xs[u],level(xs[u],zs[v]),zs[v]);depths.push(depthsHere[k]);}
    return ids.get(key);
   });
   indices.push(a,c,b,b,c,d);
  }
  const g=geo(points,indices);g.setAttribute('bedDepth',new T.Float32BufferAttribute(depths,1));return g;
 }
 // One texture for all inland receivers. No per-pond camera or full-screen pass.
 const compact35=Math.min(window.innerWidth,window.innerHeight)<=640||window.matchMedia?.('(pointer: coarse)')?.matches;
 const long35=compact35?256:352,short35=compact35?144:198;
 let oldRT,RT=new T.WebGLRenderTarget(long35,short35,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,stencilBuffer:false,generateMipmaps:false});
 // Match the screen encoding so r128 can reuse the same material programs.
 RT.texture.encoding=T.sRGBEncoding;
 RT.texture.name='內陸水面・共用倒影';
 const mirrorY={value:waterY},skyLight={value:V()},cloud={value:0},rain={value:0};
 const rings={value:[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()]},ringOn={value:0};
 let ringIx=0,ringsUntil=-Infinity;
 function ripple(x,z,s=1){
   const t=performance.now()*.001;
   rings.value[ringIx].set(x,z,t,Math.min(1.6,Math.max(0,s)));
   ringIx=(ringIx+1)%rings.value.length;ringsUntil=t+2.75;
 }
 const refCam=new T.PerspectiveCamera(),refProj=new T.Matrix4(),plane=new T.Plane(),cp=new T.Vector4(),clipVec=new T.Vector4();
 const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 const ready={value:0},night={value:0};
 let surfacePhase35=0,capturedPhase35=0;
 function setPhase(t){
   surfacePhase35=t;
   night.value=Math.max(0,t-1);
 }
 const poolShader=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{captureEye:{value:V()},previousEye:{value:V()},oldMirror:{value:RT.texture},oldPM:{value:new T.Matrix4()},blend35:{value:1},origin:{value:new T.Vector2(cx,cz)},phase:clock,snow28:snow,mirrorStep:{value:new T.Vector2()},mirrorY,skyLight,cloud,rain,rings,ringOn,dusk:leafPhase||night,loaded:ready,pm:{value:refProj},mirror:{value:RT.texture},night,impact:{value:new T.Vector2(splashX,z0)}},
  vertexShader:`attribute float bedDepth;varying float depth;varying vec3 w;void main(){depth=bedDepth;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec3 w;uniform vec2 origin,impact;varying float depth;uniform float phase,loaded,night,snow28;uniform sampler2D mirror,oldMirror;uniform mat4 oldPM;uniform float blend35;uniform vec2 mirrorStep;uniform mat4 pm;
  uniform float mirrorY,cloud,rain,dusk,ringOn;
  uniform vec3 captureEye,previousEye;
  // Match the filter in both frames so edges do not pop between sharp and soft.
  vec4 reflectSample35(sampler2D tex,vec2 uv,vec2 delta){
    vec2 q=clamp(uv,delta+.003,1.-delta-.003);
    return .5*texture2D(tex,q)+.25*(texture2D(tex,q+delta)+texture2D(tex,q-delta));
  }

  uniform vec4 rings[4];
  ${H}
  void main(){
    vec2 p=w.xz-origin;
    if(depth<=0.)discard;
    float pond=min(length(w.xz-vec2(29.,-167.)),length(w.xz-vec2(97.,-164.)));
    float t=phase*.39;
    vec3 eye=normalize(cameraPosition-w);
    float f=pow(1.-clamp(eye.y,0.,1.),3.);
    float bath=step(-60.,w.z)*step(40.,w.x);
    vec2 signal=p*.83;
    vec2 disturb=vec2(smn(signal+vec2(t,-t*.61)),smn(signal.yx*1.13+vec2(-t*.73,t)));
    vec2 rippleSlope=disturb-.5;
    // Small springs have a shallower bed. Share the palette across inland water.
    float grove35=1.-smoothstep(4.6,5.5,pond);
    float spring35=max(grove35,1.-smoothstep(11.8,14.2,length(p)));
    float bed35=depth*mix(1.,2.12,grove35);
    float waterPath35=bed35*inversesqrt(.44+.56*eye.y*eye.y);
    if(spring35>0.){
      vec2 current35=vec2(.79,.61);
      vec2 drift35=vec2(dot(p,current35),dot(p,vec2(-.61,.79)));
      vec2 wave35=sin(drift35*vec2(6.5,11.2)+disturb*3.2+vec2(-.96,1.25)*phase);
      vec2 fine35=sin((drift35.yx+drift35*.38)*vec2(18.,14.)+wave35+phase*1.6);
      rippleSlope=mix(rippleSlope,.51*rippleSlope+.115*wave35+.047*fine35,spring35);
    }
    float crest=0.;
    if(ringOn>.5){
      for(int i=0;i<4;i++){
        vec4 r=rings[i];float age=phase-r.z;
        if(r.w>0.&&age>=0.&&age<2.75){
          vec2 dv=w.xz-r.xy;float d=length(dv);
          float u=d-(.12+age*1.06);
          float edge=exp(-19.*u*u)*(1.-age/2.75)*r.w*sin(19.*u);
          rippleSlope+=dv*(edge*.48/(d+.001));crest+=max(0.,edge);
        }
      }
    }
    float twilight=smoothstep(.01,.26,dusk)*(1.-night);
    float overcast=clamp(cloud*.68+rain*.32,0.,1.);
    vec3 N=normalize(vec3(rippleSlope.x*(.12+.09*rain),1.,rippleSlope.y*(.12+.09*rain)));
    vec3 raySky=reflect(-eye,N);
    vec3 skyTint=mix(vec3(.57,.78,.89),vec3(.13,.43,.74),clamp(raySky.y,0.,1.));
    skyTint=mix(skyTint,vec3(.97,.48,.29),twilight*.72);
    skyTint=mix(skyTint,vec3(.51,.62,.70),overcast*.66);
    skyTint=mix(skyTint,vec3(.051,.092,.21),night);
    skyTint=mix(skyTint,vec3(.088,.17,.19),bath);
    // Project the same virtual point into both captures on every frame.
    // The estimated reflector height grows with distance from the shore.
    vec3 surface35=vec3(w.x,2.*mirrorY-w.y,w.z);
    float range35=distance(cameraPosition,w);
    float height35=clamp(.43*range35,.65,6.);
    float parallax35=height35/(height35+max(.15,cameraPosition.y-mirrorY));
    vec3 shift35=vec3(1.,-1.,1.)*parallax35;
    vec4 h=pm*vec4(surface35+(captureEye-cameraPosition)*shift35,1.);
    vec2 drift35=rippleSlope*(.009+.008*f+.006*rain);
    vec2 uv=h.xy/max(.001,h.w)+drift35;
    vec2 rim=min(uv,1.-uv);
    float on=smoothstep(.001,.038,min(rim.x,rim.y))*step(.001,h.w)*loaded;
    on*=1.-smoothstep(32.,46.,range35);
    vec3 image35=skyTint;
    if(on>0.){
      vec2 delta=mirrorStep*(.84+.28*f)*(1.-.51*spring35);
      vec4 soft35=reflectSample35(mirror,uv,delta);
      if(blend35<1.){
        vec4 prev=oldPM*vec4(surface35+(previousEye-cameraPosition)*shift35,1.);
        vec2 st=prev.xy/max(.001,prev.w)+drift35;
        vec2 edge=min(st,1.-st);
        float valid=smoothstep(.002,.045,min(edge.x,edge.y))*step(.001,prev.w);
        soft35=mix(soft35,reflectSample35(oldMirror,st,delta),(1.-blend35)*valid);
      }
      image35=mix(skyTint,sRGBToLinear(soft35).rgb,on);
    }
    // A single soft blue range, with a slightly lighter tint under the bath roof.
    float hazeDepth35=1.-exp(-1.54*waterPath35);
    vec3 col=mix(vec3(.069,.382,.589),vec3(.013,.144,.337),hazeDepth35);
    col+=vec3(.025,.058,.083)*bath;
    float c=smn(signal*2.7+vec2(t*.5,-t*.7));
    float mineral35=(c-.5)*.12;
    if(spring35>0.)mineral35=mix(mineral35,.25*(smn(w.xz*.69)+.28*smn(w.xz*2.53)-.64),spring35);
    col*=1.+mineral35-(.18*overcast+.10*twilight)*(1.-bath);
    float angle35=1.-clamp(dot(N,eye),0.,1.);
    float gloss=(.125+.66*angle35*angle35*angle35)*mix(.36,1.,on);
    vec2 q=w.xz-impact;
    q=(q.y<-.21?q+vec2(0.,3.15):q+vec2(.41,-3.06))*vec2(1.,.61);
    float bump=length(q)+.093*sin(9.*q.x+phase*1.7)+.054*sin(q.y*10.-phase);
    float ring=pow(.5+.5*cos(bump*10.4-phase*3.6),7.);
    float turbulence=1.-smoothstep(.32,2.58,bump);
    float foam=turbulence*(ring*.36+smoothstep(.29,.72,c)*.48);
    col=mix(col,vec3(.73,.97,.94),foam*.93);
    col*=mix(vec3(1.),vec3(.12,.29,.48),night*.83);
    // Reflections already carry the time-of-day lighting. Do not darken twice.
    col=mix(col,image35,gloss);
    col+=vec3(.29,.52,.49)*crest*(.34-.17*night);
    // Amber light from the shrine falls off into the jade shallows.
    vec2 lampDelta=w.xz-vec2(98.5,-246.9);
    float lamp=exp(-dot(lampDelta,lampDelta)*.22)*(.26+.74*c);
    col+=vec3(.68,.32,.083)*lamp*night*(1.-snow28)+vec3(.034,.28,.32)*exp(-.14*dot(q,q))*(.52+night*.64);
    float alpha=.855-.70*exp(-1.95*waterPath35)+.21*f+.18*foam;
    alpha=mix(min(.96,alpha),.71,bath)*smoothstep(0.,.087,depth);
    gl_FragColor=vec4(col,alpha);
    #include <encodings_fragment>
  }`
 });
 const poolG=catchment(true);
 const pool=add('女神泉｜薄荷淺石、深翡翠與即時倒影',poolG,poolShader,4);
 const west=add('西山溪與大河｜連續水面',catchment(false),poolShader,4);
 const poolBounds=new T.Sphere(V(cx,waterY,cz),13);
 // The three pools share an elevation, a depth shader and one planar reflection.
 // Small shores use the same triangle diagonals as the ground underneath.
 const smallPools=[];
 for(const [x,z,r,kind,y] of map.springs){
  if(kind==='g')continue;
  const P=[],D=[],I=[],ids=new Map();
  for(let j=0;j<zs.length-1;j++){
   if(Math.abs(zs[j]-z)>r*1.6+1)continue;
   for(let i=0;i<xs.length-1;i++){
    if(Math.abs(xs[i]-x)>r*1.6+1)continue;
    const corners=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]];
    const depths=corners.map(([a,b])=>y-bedHeight(xs[a],zs[b]));
    if(Math.max(...depths)<=0)continue;
    const [a,b,c,d]=corners.map(([u,v],k)=>{
     const key=v*xs.length+u;
     if(!ids.has(key)){ids.set(key,D.length);P.push(xs[u],y,zs[v]);D.push(depths[k]);}
     return ids.get(key);
    });
    I.push(a,c,b,b,c,d);
   }
  }
  const G=geo(P,I);G.setAttribute('bedDepth',new T.Float32BufferAttribute(D,1));
  smallPools.push(add('北岸小泉｜'+(x<60?'西池':'東池'),G,poolShader,4));
 }
 const poolDispose=poolShader.dispose.bind(poolShader);poolShader.dispose=()=>{RT.dispose();oldRT?.dispose();poolDispose();};
 // Continuous contour of the water intake, and three rock shelves, on unchanged terrain.
 function canyonX(y,z,from,to){
  let a=from,b=to;if(ground(a,z)>=y)return a;if(ground(b,z)<y)return b;
  for(let i=0;i<14;i++){const q=(a+b)*.5;if(ground(q,z)<y)a=q;else b=q;}return a;
 }
 const lipTopY=32.15,mainFootY=11.35,stepY=3.01;
 const lipTop=canyonX(lipTopY,z0,112,120);
 // Inclined upper veil, offset fan, then two unequal spillways over the apron.
 const faces=[
 [[lipTop-.49,-.2,1.58],[lipTop-4.8,-.82,1.69],[110,-.28,1.22],[109.32,.42,2.35],lipTopY,mainFootY,'月紗'],
 [[lipTop-.51,.98,.33],[lipTop-4.6,1.74,.22],[110.2,1.94,.14],[109.51,2.57,.49],lipTopY,mainFootY,'懸絲'],
 [[109.48,1.72,1.57],[107.62,2.72,1.91],[106.79,3.02,1.49],[106.37,3.18,2.07],mainFootY+.05,stepY,'折瀑'],
 [[109.68,-1.23,.87],[108.51,-2.87,.72],[107.76,-3.28,.52],[106.86,-3.59,.92],mainFootY,2.58,'岔流'],
 [[109.77,.11,.31],[108.37,.12,.2],[107.99,.88,.21],[106.24,1.15,.43],mainFootY,stepY,'玉滴'],
 [[107.04,-3.61,1.07],[105.88,-3.76,1.1],[105.02,-3.21,1.32],[splashX,-3.15,1.42],2.71,waterY-.18,'入池左'],
 [[106.57,3.15,2.01],[105.32,3.31,1.96],[104.66,3.04,1.78],[splashX-.41,3.06,2.42],stepY+.04,waterY-.16,'入池右']
 ];
 const fallsMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{tm:clock,night},
  vertexShader:`varying vec2 U;varying vec3 n;uniform float tm;void main(){U=uv;n=normal;vec3 p=position;
  float a=sin(U.y*24.-tm*5.5+U.x*5.);p.z+=.034*a*sin(3.14159*U.y);p.x-=.034*a*sin(3.14159*U.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 U;varying vec3 n;uniform float tm,night;${H}
  void main(){
   float t=U.y,w=U.x,f=tm*1.39;vec2 p=vec2(U.x*10.3,U.y*9.7-f);
   float stream=smn(p*vec2(1.81,.57)+vec2(smn(p*.37),0.));
   float silky=smn(vec2(w*23.6+2.1*stream,t*5.4-f*.83));
   float crease=smoothstep(.37,.81,stream*.58+silky*.42);
   float v=abs(normalize(n).x);
   vec3 col=mix(vec3(.034,.315,.41),vec3(.69,.94,.96),.016+.62*crease+.13*v+.13*sin(w*31.+t*2.));
   float froth=(smoothstep(.75,.99,t)+1.-smoothstep(.025,.19,t))*.65;
   col=mix(col,vec3(.91,1.,.963),clamp(froth+crease*.42+smoothstep(.69,.88,silky)*.32,0.,1.));
   col*=mix(vec3(1.),vec3(.53,.70,.83),night*.52);
   float edge=min(fract(w),1.-fract(w));
   float veil=smoothstep(.003,.12,edge+.13*(silky-.5));
   gl_FragColor=vec4(col,veil*clamp(.68+.22*crease+.3*froth-.42*(1.-smoothstep(.14,.45,stream)),.18,.97));
   #include <encodings_fragment>
  }`
 });
 // Small pools at the turns bridge the impact and the next lip.
 const shoal=[],shoalUV=[],shoalIdx=[];
 for(const [x,y,z,rx,rz] of [[109.49,11.47,-245.31,1.17,3.35],[106.65,3.12,-242.84,.99,2.17],[106.94,2.75,-249.39,.84,1.41],[104.2,waterY+.046,-242.94,1.24,2.66],[104.45,waterY+.044,-249.15,1.11,1.54]]){
  const start=shoal.length/3;
  for(let j=0;j<=5;j++)for(let i=0;i<=24;i++){
   const t=j/5,a=i/24*TAU,q=t*(1+.07*Math.sin(7*a)+.045*Math.sin(13*a));
   shoal.push(x+Math.cos(a)*rx*q,y+t*(1-t)*(.73+.28*Math.sin(8*a))-t*t*.12,z+Math.sin(a)*rz*q);
   shoalUV.push(.5+t*.5*Math.cos(a),.5+t*.5*Math.sin(a));
   const k=start+25*j+i;
   if(i&&j)shoalIdx.push(k-26,k-1,k,k-26,k,k-25);
  }
 }
 add('女神谷瀑布｜岩窪湧白',geo(shoal,shoalIdx,shoalUV),new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{tm:clock,night},
  vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 u;uniform float tm,night;${H}
  void main(){
   float a=length(u),n=smn(u*vec2(7.,19.)-vec2(tm*1.9,tm*.5)),f=sin(a*23.-tm*4.+n*4.);
   vec3 c=mix(vec3(.11,.57,.63),vec3(.91,1.,.98),smoothstep(.03,.72,n+.21*f+.54-a*.87));
   gl_FragColor=vec4(c*mix(vec3(1.),vec3(.49,.82,1.),night),.94*(1.-smoothstep(.58,1.,a+.15*n)));
   #include <encodings_fragment>
  }`
 }),5);
 // An upstream spring becomes a constricted runnel and curls over the same lip.
 const head=[],headUV=[],headIx=[];
 for(let j=0;j<=40;j++){
  const t=j/40,x=lerp(129.6,lipTop-.56,t),mid=z0-.20+1.31*Math.sin(t*5.7)*(1.-t);
  const w=(1.37+.23*Math.cos(t*12.)+.86*Math.exp(-((t-.20)**2)*53))*sm(0,.14,t);
  for(let i=0;i<=8;i++){
   const z=mid+w*(i*.25-1),k=j*9+i;
   head.push(x,Math.max(ground(x,z)+.045,lerp(32.88,32.09,sm(.86,1,t))),z);
   headUV.push(i/8,t);
   if(i&&j)headIx.push(k-10,k-1,k,k-10,k,k-9);
  }
 }
 add('女神谷瀑布｜上游湧泉與岩唇',geo(head,headIx,headUV),fallsMat);
 const fallMesh=[];
 function creak(a,b,c,d,t){const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;}
 // A folded sheet with two independent gauze edges. UV follows the accelerating
 // flow. Keep each lip tucked beneath the previous sheet.
 faces.forEach(([A,B,C,D,U,L,name],i)=>{
  const P=[],I=[],UV=[],rows=i<2?38:21;
  for(const side of [0,-1,1]){
   const cols=side?3:18,first=P.length/3;
   for(let k=0;k<=rows;k++){
    const t=k/rows,span=creak(A[2],B[2],C[2],D[2],t),y=lerp(U,L,t*t);
    const spine=creak(A[0],B[0],C[0],D[0],t),mid=z0+creak(A[1],B[1],C[1],D[1],t);
    for(let j=0;j<=cols;j++){
     const u=j/cols,q=side?side*(.88+.24*u+.16*Math.sin(4*t+i+side)):u*2-1;
     const z=mid+q*span+.091*Math.sin(q*8+t*6+i)+.14*q*Math.sin(q*6.5+t*5);
     const rip=.13*Math.cos(q*8.1+t*2+i)+.044*Math.cos(q*23.-t*3.3);
     const x=Math.min(spine+rip+(side?.08:0),canyonX(y,z,102,121)-.18);
     P.push(x,Math.max(ground(x,z)+.035,y+.11*q*Math.sin(t*5)),z);UV.push(u,t);
     if(k&&j){const a=first+k*(cols+1)+j;I.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1);}
    }
   }
  }
  fallMesh.push(add('女神谷瀑布｜'+name,geo(P,I,UV),fallsMat,3));
 });
 // Exposed headwall hugs the contour of the retained heightfield; it is
 // relief geology, not a second ground plane. Wedge tips settle back into the
 // source slope. Unequal joint spacing and staggered ledges break the smooth hill.
 const CL=[],CX=[],CC=[];
 const slateLow=new T.Color(0x34474b).convertSRGBToLinear(),slateHigh=new T.Color(0x718078).convertSRGBToLinear(),wetStone=new T.Color(0x334d48).convertSRGBToLinear(),rockMoss=new T.Color(0x6c814d).convertSRGBToLinear();
 const shelfRows=[.042,.055,.078,.112,.149,.177,.202,.240,.282,.319,.339,.368,.411,.445,.462,.497,.536,.558,.580,.609,.655,.693,.712,.743,.782,.814,.827,.860,.896,.919,.939,.962,.978,1.];
 const W=54;
 function bankRelief(x,y,z,h){return .5+.5*Math.sin(z*1.14+.71*Math.sin(y*.29)+.51*Math.cos(z*.85-y*.67));}
 function ridgeStamp(q,A,H){
    const broad=Math.sin(4.55*q+.61*Math.sin(A*1.67)+.44*Math.sin(A*.83+q*3.));
    const slit=Math.abs(Math.sin(13.77*q+2.1*Math.sin(q*6.8)+.39*Math.sin(A*.8)));
    const flank=Math.pow(Math.max(0,broad),.48),fracture=Math.pow(1.-slit,3.2);
    const shelf=.38*Math.sin(A*2.13+2.91*q)+.28*Math.sin(A*5.7+q*5.3);
    return .19+flank*.71+fracture*.61+shelf;
 }
 for(let j=0;j<shelfRows.length;j++)for(let i=0;i<=W;i++){
    const u=i/W,q=u*2-1, t=shelfRows[j],z=z0+q*15.6+(1.-q*q)*(.16*Math.sin(j*1.12+i*.38)+.37*Math.sin(t*3.4+q*2.));
    let crest=0;for(let x=112;x<=123;x+=.5)crest=Math.max(crest,ground(x,z));crest=Math.min(33.1,crest);
    const y=Math.max(.32,t*crest+(1.-t)*.34+.13*Math.sin(q*30.2+t*144.)*Math.sin(t*Math.PI));
    const actual=canyonX(y,z,104.72,124.);
    const edgeSin=sm(0,.28,1.-Math.abs(q))*sm(.038,.12,t)*(1.-sm(.92,1.0,t));
    const wetness=1.-sm(.3,2.6,Math.abs(z-z0+.2*Math.sin(y*.45)));
    const ridge=ridgeStamp(q,y,crest);
    const x=actual+lerp(.065,-Math.max(.16,(ridge+.11)*.89),edgeSin)*(1.-wetness*.79);
    CL.push(x,y,z);
    const facets=clamp(.45+ridge*.22+.16*Math.sin(x*1.91+z*2.28-y*.42));
    const co=slateLow.clone().lerp(slateHigh,facets).lerp(wetStone,wetness*.53);
    const moss=sm(.61,.95,bankRelief(x,y,z,crest))*(1.-wetness*.91)*.49;
    co.lerp(rockMoss,moss).multiplyScalar(lerp(.95,1.11,edgeSin));CC.push(co.r,co.g,co.b);
    if(i&&j){const n=j*(W+1)+i;CX.push(n-W-2,n-W-1,n-1,n-W-1,n,n-1);}
 }
 const cliffMat=mat(0xffffff,{vertexColors:true,side:T.DoubleSide});
 cliffMat.customProgramCacheKey=()=>'goddess-stone-fissure-v7';
 cliffMat.onBeforeCompile=h=>{
  h.vertexShader='varying vec3 springRock;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspringRock=(modelMatrix*vec4(position,1.0)).xyz;');
  h.fragmentShader='varying vec3 springRock;\n'+H+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 rockAxis=springRock.zy+springRock.x*vec2(.41,.12);
 float f=smn(rockAxis*.37+vec2(3.2,9.5));
 float grains=smn(vec2(rockAxis.x*4.6,rockAxis.y*2.91));
 vec2 cut=vec2(rockAxis.x*.80+f*.28,rockAxis.y*.44+f*.37);
 float fissure=1.-smoothstep(.015,.12,abs(fract(cut.y+smn(cut*2.3)*.58)-.5));
 float longChip=1.-smoothstep(.012,.073,abs(fract(cut.x+smn(cut.yx*2.7)*.38)-.5));
 diffuseColor.rgb*=.80+.20*f+.13*grains-.13*fissure*smn(cut*.94)-.09*longChip*smoothstep(.34,.72,f);
 `);
 };

 const cliff=add('女神谷瀑布｜等高線貼合、分節裂隙岩壁',geo(CL,CX,null,CC),cliffMat);cliff.receiveShadow=true;
 const stonesP=[],stonesI=[],stonesC=[];
 function rock(x,y,z,ax,ay,az,rot,kind=0){
  const g=new T.IcosahedronGeometry(1,ax<1.05?0:1),p=g.attributes.position,j=stonesP.length/3;
  const dark=new T.Color(kind===1?0x294642:0x3a514a),light=new T.Color(kind===2?0x887f68:0x627361),moss=new T.Color(0x65834c),c=Math.cos(rot),s=Math.sin(rot);
  for(let i=0;i<p.count;i++){
   const A=p.getX(i),B=p.getY(i),C=p.getZ(i);
   const f=1+.13*Math.sin(A*7.8+C*4.+rot)*Math.sin(B*4.2+.8)+.08*Math.cos(C*8.-B*2.);
   let px=A*f*ax,pz=C*f*az;
   stonesP.push(x+c*px+s*pz,y+Math.tanh(B*1.12)*ay*f,z-s*px+c*pz);
   const co=dark.clone().lerp(light,clamp(.25+.18*B+.15*Math.sin(A*8.3+C*3.2+rot)));
   if(kind!==2)co.lerp(moss,sm(.17,.85,B)*(.34+.33*Math.sin(A*2.6+rot)**2));
   stonesC.push(co.r,co.g,co.b);
  }
  for(let i=0;i<p.count;i++)stonesI.push(i+j);g.dispose();
 }
 // Fractured beds. The small recess under each cap gathers shadow and hanging leaves.
 const tint=h=>new T.Color(h).convertSRGBToLinear();
 const gardens=[];
 function bed(x,z,b,h,w,d,dip,lean,green=true){
  const start=stonesP.length/3,n=9,phase=between(-.32,.32);
  const ring=Array.from({length:n},(_,i)=>{
   const a=phase+TAU*(i+between(-.18,.18))/n;
   return [Math.cos(a)*between(.87,1.09),Math.sin(a)*between(.9,1.13),between(-1,1)];
  });
  const base=tint(0x263b48),light=tint(green?0x778586:0x396267),moss=tint(0x8eb35c);
  const levels=[[0,.93,.23],[.21,1.07,.36],[.56,1,.58],[.60,.93,.26],[.65,1.04,.68],[.948,.95,.85],[1,.74,1]];
  levels.forEach(([t,r,l],j)=>{
   for(let i=0;i<n;i++){
    const [a,c,u]=ring[i],s=r+.097*Math.cos(i*2+t*4),dx=w*a*s,dz=d*c*s;
    const X=x+dx+lean*t,Y=b+(h-b)*t+dip*dz+.066*dx+u*Math.min(.34,.072*(h-b)),Z=z+dz;
    stonesP.push(X,Y,Z);
    let col=base.clone().lerp(light,clamp(l+u*.135)).multiplyScalar(.88+.12*Math.sin(i*6.8+phase));
    if(green&&j>3)col.lerp(moss,j===6?.91:clamp((j-4)*.53+.41*u));
    stonesC.push(col.r,col.g,col.b);
    const k=start+j*n+i,m=start+j*n+(i+1)%n;
    if(j)stonesI.push(k-n,k,m,m,m-n,k-n);
    if(green&&j===5&&a<-.48&&u>-.52&&Math.abs(Z+246)>2.44&&Y>2.37)gardens.push([X,Y,Z,Math.min(1.41,w*.46)*(.82+.37*u)]);
   }
  });
  const end=start+6*n;
  for(let i=1;i<n-1;i++)stonesI.push(end,end+i+1,end+i,start,start+i,start+i+1);
 }
 // Columnar basalt. Split the normals between broad faces and keep a
 // continuous grain down the length of each shaft. One shared shore draw.
 const columns=[];
 function basalt(x,z,b,h,w,d,dip,lean,plant=false){
  const start=stonesP.length/3,phase=between(-.37,.37);
  const n=6,col=tint(0x738387).lerp(tint(0x566966),rng()*.57);
  const moss=tint(0x8eb35c).lerp(tint(0x689052),rng()*.55);
  const axis=between(-.065,.105),slant=between(-.47,.47);
  const corners=Array.from({length:n},(_,i)=>{
   const a=phase+(i+between(-.066,.066))*TAU/n;
   const X=w*Math.cos(a)*between(.94,1.10),Z=d*Math.sin(a)*between(.9,1.12);
   const top=h+dip*Z+axis*X+between(-.31,.32);
   const cap=between(.18,.78), shoulder=between(.25,.95),indent=between(.79,.985);
   const side=(t,r,y)=>[x+X*r+lean*t,y,z+Z*r+slant*t];
   return [side(0,1.07,b),side(.31,1.01,lerp(b,top,.31)),
           side(.78,.982+.04*Math.sin(a*2.7),top-2.7-cap),side(.98,.985,top-shoulder-cap),
           side(1,indent,top-cap*.32),side(1,indent*.91,top)];
  });
  function vertex(pt,color){stonesP.push(...pt);stonesC.push(color.r,color.g,color.b);}
  const rim=[];
  for(let i=0;i<n;i++){
   const left=corners[i],right=corners[(i+1)%n],light=between(.64,1.19);
   const side=col.clone().multiplyScalar(light);
   const green=between(.1,.72);
   for(let j=0;j<6;j++){
    const k=stonesP.length/3;
    for(const [t,shade] of [[0,.58],[.062,.9],[.926,1],[1,.75]]){
     const xyz=left[j].map((v,a)=>lerp(v,right[j][a],t));
     const co=side.clone().multiplyScalar([.32,.58,.96,1.05,1.12,1][j]*shade)
       .lerp(moss,j===5?.86:j===4?green:j===3?Math.max(0,green-.34)*(.6+.42*Math.sin(i+3*t)):0);
     vertex(xyz,co);
    }
    if(j)for(let l=k;l<k+3;l++)stonesI.push(l-4,l,l+1,l+1,l-3,l-4);
   }
   rim.push(stonesP.length/3);vertex(left[5],moss.clone().multiplyScalar(between(.61,1.03)));
   if(plant&&left[4][0]<x-.35*w&&Math.abs(left[4][2]+246)>2.95)
    gardens.push([...left[4],between(.81,1.35)]);
  }
  for(let i=1;i<n-1;i++)stonesI.push(rim[0],rim[i+1],rim[i]);
  columns.push({start,x,z,b,h,w,d});
 }
 // Upper shoulders flank the upper and lower falls. Use an independent
 // sequence for the joint shapes, retaining the original shore RNG stream.
 let front=0;
 function shoulder(...args){
  const id=front++;
  if(id>=16||[7,13,15].includes(id))return bed(...args);
  for(let j=0;j<1+9*4;j++)rng(); // bed phase and four samples per corner
  const saved=state;
  state=49227+id*811;
  args[2]=Math.min(args[2],ground(args[0],args[1])-2,-1.2);
  basalt(...args,true);
  state=saved;
 }

 // Basalt shoulders wrap around the source. The central throat stays open.
 for(const spec of [
 [122,-252,21,36.2,5,4,-.42,-1.3],[119,-256,11,30,5.6,4.6,.43,-1.4],
 [117,-252,14,27.8,4.2,3.6,-.51,-1.1],[115,-260,2,19.6,4.7,5.8,.41,1.5],
 [114.4,-255,-1,17,3.75,4.5,.27,-.6],[114.2,-252,-1,21.7,3.3,3.3,-.32,.3],
 [112,-251.2,6,15.7,3.5,2.5,.25,-1.2],[113.5,-252,-1,7.9,3,3.2,-.27,-.1],
 [117,-239,11,29.2,5.1,4.5,.38,.5],[121,-234,4,23,5.1,4.1,-.45,-1.4],
 [115,-236,-1,16.8,5.1,5.6,-.31,-1.1],[114,-240,3,21.7,4,3.9,-.36,.4],
 [112,-239,-1,12.8,4.5,3.9,.28,.7],[110,-239,-1,7.3,3.6,3.1,-.24,-.51],
 [112,-233,-1,8.1,4,4.3,.04,-.4],[114,-229,-1,4.1,3.3,4,-.24,.2],
 [112.7,-245.3,-2,11.37,3.73,4.61,.006,-.08,false],
 [108.9,-242.9,-1,3.07,3.05,2.83,-.02,.03,false],
 [109.1,-249.3,-1,2.63,2.55,1.29,-.013,.12,false],
 [108,-246.9,-1,4.55,1.61,1.37,.36,-.36],
 [106,-240.1,-1,2.1,2.57,2.03,-.26,.21],
 [104.1,-251.9,-1,.63,1.45,.96,-.22,-.1],
 [103.2,-257,-1,1.15,3.1,2.56,.13,.3],
 [106,-236.4,-1,1.04,3.1,2.34,-.14,-.13],
 [110.3,-247.21,-1,6.26,2.25,1.71,-.41,.41],
 [112.8,-252.19,-1,3.76,2.62,2.01,.15,.43]
 ])shoulder(...spec);
 // Bedrock peeks through the moss and physically supports the projecting clumps.
 for(const [x,y,z,w,h,d] of [
  [106.73,.78,-239.82,1.72,1.35,1.65],[105.28,.2,-251.51,1.25,.76,.76],
  [104.51,-.18,-255.36,1.06,1.09,.82],[102.97,-.17,-255.37,1.26,1.09,.82],
  [106.36,-.1,-237.76,1.28,1.19,.91],[106.8,-.08,-237.94,.99,.91,.98]]){
   rock(x,y,z,w,h,d,.4,1);
 }
 for(let j=0;j<20;j++){
  const t=.12+.043*j,x=lerp(129.6,lipTop-.56,t),mid=z0-.20+1.31*Math.sin(t*5.7)*(1.-t);
  for(const sign of [-1,1]){
   const z=mid+sign*(1.91+.84*Math.exp(-((t-.2)**2)*53)+between(-.25,.3));
   rock(x,ground(x,z),z,.85,between(.27,.94),.69,t,1);
  }
 }
 for(let j=0;j<10;j++){
  const a=j*2.4,x=99.51+1.35*Math.cos(a),z=-246.79+1.22*Math.sin(a);
  rock(x,-.39,z,.62+between(0,.52),.62,.78,a,1);
 }
 const shoreP=[],shoreI=[],shoreC=[];
 function blade(x,y,z,h,w,angle,col){
  const c=Math.cos(angle),s=Math.sin(angle),k=shoreP.length/3;
  for(let i=0;i<=4;i++){
   const f=i/4,d=f*f*h*.49, width=w*(1.-.95*f*f);
   shoreP.push(x+c*d-s*width,y+h*(.93*f-.20*f*f),z+s*d+c*width,x+c*d+s*width,y+h*(.93*f-.20*f*f),z+s*d-c*width);
   const v=col.clone().multiplyScalar(.71+.24*f);
   shoreC.push(v.r,v.g,v.b,v.r,v.g,v.b);
   if(i)shoreI.push(k+i*2-2,k+i*2,k+i*2-1,k+i*2-1,k+i*2,k+i*2+1);
  }
 }
 const greens=[new T.Color(0x517753),new T.Color(0x6c8c4f),new T.Color(0x8b9e59)];
 function edgeLength(a){
  let lo=.62*radius(a),hi=1.21*radius(a);const cos=Math.cos(a),sin=Math.sin(a);
  if(ground(cx+hi*cos,cz+hi*sin)<waterY)return radius(a);
  for(let j=0;j<10;j++){const m=(lo+hi)*.5;if(ground(cx+m*cos,cz+m*sin)>waterY+.11)hi=m;else lo=m;}
  return (lo+hi)*.5;
 }
 const shoreSectors=[[-2.91,-2.34],[-1.84,-1.48],[-.98,-.42],[.47,.94],[1.21,1.74],[2.10,2.79]];
 for(const [i,[a,b]] of shoreSectors.entries()){
  for(let j=0;j<14;j++){
   const A=lerp(a,b,(j+between(.12,.85))/14),L=edgeLength(A)+between(-.53,.47),x=cx+Math.cos(A)*L,z=cz+Math.sin(A)*L,y=ground(x,z);
   if((z>-236&&Math.abs(x-98)<2.4)||isPath(x,z)||Math.hypot(x-map.GSHRINE[0],z-map.GSHRINE[1])<3.1||x>103&&Math.abs(z-z0)<2.83)continue;
   const K=between(.19,j%3===0?.91:.55);
   rock(x,y+K*.11,z,K*1.28,K*.60,K*.91,A,j%5===0?1:0);
   if((j+i)%4!==2){
    const X=x+.47*Math.cos(A),Z=z+.49*Math.sin(A);
    for(let k=0;k<6;k++)blade(X+between(-.15,.15),ground(X,Z)-.025,Z+between(-.15,.15),between(.27,.82),between(.018,.058),A+k*2.38,greens[(k+i)%3]);
   }
  }
 }
 // Proper submerged pebbles, visible close to the rocky rim through the water shader.
 for(let i=0;i<150;i++){
  const a=between(-Math.PI,Math.PI),R=edgeLength(a)-between(.26,2.23),x=cx+R*Math.cos(a),z=cz+R*Math.sin(a),y=ground(x,z);
  if(y>waterY-.055||y<waterY-1.4||isPath(x,z))continue;
  const k=between(.065,.37);rock(x,y+k*.24,z,k*1.31,k*.61,k*.90,a,2);
 }
 // staggered groups follow the broad flanks rather than stacking rings.
 const savedState=state;
 state=745944;
 for(const spec of [
  [116.1,-251,31.9,3.12,2.43,-.29,-.78],
  [115.7,-240.5,30.8,3.09,2.25,.37,.5],
  [121.4,-239.1,35.7,3.81,3.26,-.26,-.42],
  [125.3,-251.8,36.8,4.43,3.59,.25,-.6],
  [129.1,-239.2,34.8,4.5,3.25,-.45,-.38],
  [133.5,-245.9,34.1,3.91,4.73,.19,.7],
  // north
  [124,-257,29.05,4.2,4.63,.32,-1.1],
  [116.6,-260.9,17.5,3.38,3.21,-.35,.68],
  [121,-262.3,22.1,3.15,3.36,.22,.74],
  [126.5,-262.5,14.3,4.32,3.55,.31,-.89],
  [131.7,-260.6,18.8,3.61,4.12,-.26,-.87],
  [130.2,-255.1,30.9,4.72,4.71,.38,-.55],
  [135.2,-253.6,26.1,3.78,4.32,-.37,-.28],
  [137.2,-258.6,12.7,4.03,3.37,.22,-.74],
  // east escarpment
  [141.4,-254.6,16.2,3.63,3.74,.33,-.77],
  [138.5,-248.4,24.7,4.24,4.1,.17,-.86],
  [143.1,-248.6,13.3,3.62,4.6,.35,-.85],
  [141.6,-242.2,19.1,4.41,3.33,-.31,-.31],
  [139.8,-236.6,15.3,4.29,3.43,.17,-.31],
  [135.4,-239.5,27.1,4.88,4.29,-.36,-.39],
  // southern spur
  [134.7,-232.1,19.6,4.18,4.04,-.27,-1.24],
  [131.2,-235.1,28.4,4.24,4.28,.16,-1.31],
  [129.5,-228.7,16.8,4.22,3.68,.34,-.91],
  [123.4,-228.5,11.1,4.56,3.94,-.41,-.61],
  [125,-233.2,26.2,4.07,4.61,-.37,-.44],
  [117.5,-229.4,15.1,3.61,4.56,-.39,.6]
 ]){
  const [x,z,h,...shape]=spec;
  basalt(x,z,-2,h,...shape);
 }
 state=savedState;

 const stone=add('女神泉｜分區侵蝕岩岸、水下卵石及岩台',geo(stonesP,stonesI,null,stonesC),cliffMat);stone.receiveShadow=true;stone.userData.columns=columns;
 add('女神泉｜六段水緣蘆葉',geo(shoreP,shoreI,null,shoreC),mat(0xffffff,{vertexColors:true,side:T.DoubleSide}));
 // A small grove specific to the spring. World-space batches share the water's mirror.
 const petalMode=[];
 const grove={p:[],c:[],i:[]},fringe={p:[],c:[],i:[]},bloom={p:[],c:[],i:[]};
 function put(batch,x,y,z,c){
  if(batch===grove)petalMode.push(-1);
  batch.p.push(x,y,z);batch.c.push(c.r,c.g,c.b);
 }
 function join(batch,k,l,n){batch.i.push(k-n,k,l,l,l-n,k-n);}
 function bough(path,n=5){
  const start=grove.p.length/3;
  const top=tint(0x855747),base=tint(0x332035);
  let e=V(1,0,0);
  path.forEach(([x,y,z,r],j)=>{
   const dir=V().fromArray(path[Math.min(path.length-1,j+1)]).sub(V().fromArray(path[Math.max(j-1,0)])).normalize();
   const f=e.clone().cross(dir).normalize();e=dir.clone().cross(f).normalize();
   for(let i=0;i<n;i++){
    const a=TAU*i/n,u=Math.cos(a),v=Math.sin(a),k=start+j*n+i;
    const d=e.clone().multiplyScalar(u).addScaledVector(f,v);
    put(grove,x+d.x*r,y+d.y*r,z+d.z*r,base.clone().lerp(top,clamp(.41+d.y*.51-d.x*.26+.1*Math.cos(a*3))));
    if(j)join(grove,k,start+j*n+(i+1)%n,n);
   }
  });
 }
 // Warm upper petals and cooler shaded foliage.
 const palettes=[[0x6f2921,0xdd5722,0xffc04a],[0x143f4b,0x4f996c,0xc8df7c],
 [0x193344,0x266153,0x89a953],[0x812816,0xdc4814,0xffb72e],[0x204448,0x578e50,0xd7db75],[0x8b2d15,0xe78121,0xffdf76],[0x862126,0xc63717,0xff8c28]].map(a=>a.map(tint));
 function tuft(x,y,z,w,h,d,p,n=7){
  const k0=grove.p.length/3,phase=between(0,TAU),[shadow,mid,tip]=palettes[p];
  put(grove,x,y-h*.77,z,shadow);
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const a=phase+TAU*i/n,r=between(.81,1.2)*(j?.69:1);
   const col=j?mid.clone().lerp(tip,between(.38,.83)):shadow.clone().lerp(mid,between(.41,.95));
   put(grove,x+w*r*Math.cos(a),y+h*((j?.57:-.16)+between(-.22,.19)),z+d*r*Math.sin(a),col);
   const k=k0+1+j*n+i,l=k0+1+j*n+(i+1)%n;
   if(!j)grove.i.push(k0,k,l);
   else{join(grove,k,l,n);grove.i.push(k0+1+2*n,l,k);}
  }
  put(grove,x+.13*w,y+h,z,tip);
  petalMode.fill(p===0||p===3||p>=5?2:0,k0);
 }
 // Petal clusters follow the actual branches. Each rosette is fixed in world space.
 const buds=[],budUV=[],budIx=[],budRGB=[];
 function cluster(x,y,z,s,col){
  const k=buds.length/3;
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   buds.push(x,y,z);budUV.push(u*s,v*s);budRGB.push(col.r,col.g,col.b);
  }
  budIx.push(k,k+1,k+2,k,k+2,k+3);
 }
 function crown(x,y,z,w,h,d,p,shade=1){
  const [lo,mid,hi]=palettes[p],pink=p===0||p===3||p>=5;
  const phase=between(0,TAU),count=Math.round(68+49*w);
  tuft(x,y,z,w*.91,h*.93,d*.91,p,9);
  for(let j=0;j<count;j++){
   const a=j*2.39996+phase,v=(j+.5)*2/count-1,r=Math.sqrt(1-v*v);
   const u=r*Math.cos(a),b=r*Math.sin(a);
   const bulge=.97+.082*Math.sin(5*a+v*4)+.057*Math.sin(9*a-v*7)+between(-.074,.069);
   const px=x+w*u*bulge,py=y+h*v*bulge,pz=z+d*b*bulge;
   const t=clamp(.51+.44*v-.132*u-.082*b+.087*Math.sin(6*a+v*3)+between(-.095,.095));
   const c=t<.5?lo.clone().lerp(mid,2*t):mid.clone().lerp(hi,(t-.5)*2);
   c.multiplyScalar(shade);
   const s=between(.121,.297)*Math.min(w,1.62);
   cluster(px,py,pz,s,c);
   if(j%3===0){
    const C=c.clone().lerp(hi,between(.24,.77)*t);
    cluster(px+s*.54*u,py+.46*s,pz+s*.8*b,s*(pink?.41:.59),C);
    if(pink&&j%9===0)cluster(px+.77*s*u,py+.78*s*v,pz+.77*s*b,s*.32,C.lerp(hi,.65));
   }
  }
 }
 // Tapered timber along a nonuniform spline. Each tree has its own fork pattern.
 function specimen(x,y,z,scale,sign,p,branches,clouds){
  for(const [i,path] of branches.entries()){
   const curve=new T.CatmullRomCurve3(path.map(([a,b,c])=>V(x+scale*a,y+scale*b,z+scale*sign*c)));
   const seg=(path.length-1)*(i===0?3:2);
   bough(Array.from({length:seg+1},(_,k)=>{
    const r=k*(path.length-1)/seg,j=Math.min(path.length-2,Math.floor(r));
    return [...curve.getPoint(k/seg).toArray(),scale*lerp(path[j][3],path[j+1][3],r-j)];
   }),i===0?8:5);
  }
  for(let a=0;a<6;a++){
   const u=Math.cos(a*1.05)*scale,v=Math.sin(a*1.05)*scale;
   bough([[x,y+.55*scale,z,.32*scale],[x+.45*u,y+.15*scale,z+.45*v,.22*scale],[x+u,y-.21*scale,z+v,.07*scale]]);
  }
  for(const [a,b,c,r,h,d,k] of clouds)crown(x+a*scale,y+b*scale,z+sign*c*scale,r*scale,h*scale,d*scale,p,k);
 }
 // Old flowering tree: the low limb reaches across the north bank.
 specimen(103.5,.98,-257,1.06,1,0,[
  [[0,-.46,0,.76],[-.2,.56,.1,.51],[-.3,1.56,.68,.42],[.02,2.37,1.42,.35],[.24,3.12,1.43,.29],[.25,4.09,.91,.234],[-.09,4.85,.99,.19],[-.53,5.84,1.92,.13],[-.45,7.18,2.14,.04]],
  [[-.16,2.03,1.14,.31],[-.51,2.63,2.02,.235],[-1.14,2.76,3,.18],[-1.45,3.26,3.84,.125],[-1.63,3.55,5.05,.064],[-1.66,4.02,5.59,.02]],
  [[-1.14,2.76,3,.145],[-1.56,3.16,3.12,.097],[-1.95,4.28,2.87,.042]],
  [[.25,3.15,1.31,.236],[.59,3.46,.3,.19],[.67,3.57,-.82,.14],[.43,4.29,-1.8,.11],[.54,5.31,-2.1,.045]],
  [[.67,3.57,-.82,.127],[-.24,3.99,-1.15,.085],[-1.24,4.49,-1.97,.031]],
  [[.2,4.23,.94,.16],[.8,5.19,.48,.121],[1.15,5.96,-.59,.079],[1.63,6.76,-.77,.042]],
  [[-.17,4.96,1.03,.15],[-.02,5.41,2.38,.1],[.57,5.42,3.56,.082],[.69,5.93,4.35,.04]]
 ],[
  [-1.65,4.16,5.28,.97,.72,1.29,.94],[-1.38,4.51,4.05,1.37,1.02,1.55,1.04],
  [-1.91,4.36,2.72,1.02,.89,1.24,.83],[.67,5.44,-2.07,1.49,1.33,1.74,.94],
  [-1.31,4.69,-1.59,1.34,1.04,1.69,.86],[-.65,5.49,.23,1.86,1.39,1.92,.88],
  [.41,5.99,3.84,1.41,1.34,1.81,1],[-.5,6.67,2.57,1.55,1.53,1.71,1.03],
  [1.35,6.76,-.49,1.62,1.45,1.78,1.06],[-.62,7.58,1.12,1.75,1.35,2.04,1.12]
 ]);
 // A taller green canopy, split from the foot and leaning inland.
 specimen(106,.89,-236.5,1.16,-1,5,[
  [[0,-.4,0,.62],[-.06,.75,.08,.42],[-.18,1.72,-.21,.35],[.17,3.45,-.55,.28],[.52,4.26,-.24,.25],[.65,5.08,.44,.21],[.45,6.68,1.14,.16],[.03,8.11,.83,.06]],
  [[-.12,1.17,-.09,.31],[-.6,1.94,.61,.24],[-.71,3.4,1.25,.2],[-1.21,4.05,2.21,.15],[-1.34,4.83,3.43,.12],[-1.53,5.91,3.58,.03]],
  [[-.8,3.67,1.48,.126],[-.46,4.81,1.66,.086],[.49,5.19,2.13,.05]],
  [[.26,3.69,-.52,.19],[.02,4.44,-1.18,.16],[-.47,5.01,-2.05,.09],[-.66,6.18,-2.31,.05]],
  [[.43,4.21,-.32,.15],[-.52,4.78,.1,.111],[-1.25,5.61,.3,.079],[-1.54,6.54,.82,.03]]
 ],[
  [-.52,5.66,-2.41,1.36,1.62,1.57,.86],[.69,6.67,-1.5,1.46,1.63,1.81,1],
  [-1.62,5.47,3.66,1.17,1.2,1.53,.88],[-.83,6.31,2.66,1.41,1.38,1.62,.92],
  [-1.28,6,.17,1.51,1.57,1.93,.86],[.72,7.56,2.16,1.72,1.43,1.58,1],
  [.06,8.08,.49,1.78,1.68,1.92,1.07]
 ]);
 // Small flowering plum and the broad crown at the path bend.
 function bankTree(x,z,s,dir,p){
  specimen(x,ground(x,z),z,s,dir,p,[
   [[0,-.43,0,.56],[-.1,.68,.13,.398],[-.35,1.8,.05,.296],[.14,3.01,.52,.221],[.63,4.09,.52,.186],[.62,4.87,.17,.13],[.44,6.1,.76,.034]],
   [[-.29,1.77,.07,.205],[-.61,2.44,-.46,.14],[-.87,2.92,-1.62,.096],[-1,4.1,-2.04,.048]],
   [[.04,2.9,.44,.16],[-.54,3.12,1.58,.124],[-.49,3.78,2.55,.078],[-.76,4.21,3.03,.035]],
   [[.66,4,.48,.153],[.93,4.33,-.55,.092],[1.28,5.38,-1.56,.04]]
  ],[[-.85,4.04,-1.87,1.38,1.14,1.68,.91],[-.76,4.37,2.81,1.53,1.28,1.66,1],
     [1.26,5.46,-1.32,1.58,1.57,1.79,1],[-.72,4.91,.4,1.58,1.26,1.91,.85],[.46,6.21,.71,1.79,1.51,2.19,1.07]]);
 }
 bankTree(91.2,-256.85,.73,-1,3);
 bankTree(91.5,-239.2,1,-1,6);
 for(const [x,y,z,r] of gardens){
  tuft(x,y+.05*r,z,r*.64,r*.37,r*.81,2,6);
  tuft(x+.09,y,z+r*.53,r*.48,r*.36,r*.61,4,5);
  for(let j=0;j<33;j++){
   const a=j*2.39996,t=between(.23,1);
   cluster(x+Math.cos(a)*r*.65*t,y+r*between(.08,.43),z+Math.sin(a)*r*t,r*between(.19,.46),palettes[4][1].clone().lerp(palettes[2][1],rng()));
  }
 }
 const budGeometry=new T.BufferGeometry();
 for(const [name,array,size] of [['position',buds,3],['petalTint',budRGB,3],['uv',budUV,2]])budGeometry.setAttribute(name,new T.Float32BufferAttribute(array,size));
 budGeometry.setIndex(budIx);
 const petals=add('女神泉｜重瓣花冠與細葉',budGeometry,new T.ShaderMaterial({
  uniforms:{night:leafPhase||night},vertexShader:`attribute vec3 petalTint;varying vec2 leaf;varying vec3 shade;varying float farMist;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   float phi=dot(position,vec3(8.71,19.34,16.8));
   float a=sin(phi),b=cos(phi);
   vec2 shape=uv*vec2(1.,.78+.19*sin(phi*.63));
   p.xy+=mat2(b,a,-a,b)*shape*(1.-smoothstep(43.,64.,length(cameraPosition-vec3(99.,-.22,-245.5))));leaf=sign(uv);
   farMist=smoothstep(42.,156.,-p.z);
   shade=petalTint;
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec2 leaf;varying vec3 shade;varying float farMist;uniform float night;
  void main(){
   vec2 q=leaf*vec2(1.,1.07);
   float d=dot(q,q);
   float r=min(dot(q-vec2(-.48,.09),q-vec2(-.48,.09)),dot(q-vec2(.46,.19),q-vec2(.46,.19)));
   float z=dot(q-vec2(-.38,-.4),q-vec2(-.38,-.4));
   float k=min(dot(q-vec2(.25,-.38),q-vec2(.25,-.38)),dot(q-vec2(-.08,.49),q-vec2(-.08,.49)));
   if(shade.r>shade.g*1.1){
    float theta=atan(q.x,q.y);
    float lobe=.37+.49*pow(max(0.,cos(theta*5.)),2.)+.06*cos(theta*10.);
    if(length(q)>lobe)discard;
   }else if(d>.095&&min(min(r,k),z+.045)>.188)discard;
   vec3 c=shade*(.86+.16*q.y+.11*(1.-d))*mix(vec3(1.),vec3(.25,.36,.59),night);
   gl_FragColor=vec4(mix(c,mix(vec3(.39,.64,.79),vec3(.032,.06,.18),night),farMist),1.);
   #include <encodings_fragment>
  }`
 }));
 // Flowering ground cover between the roots and the waterline.
 for(const [x,y,z,r,p] of [[102.75,.64,-255.6,1.62,4],[105.51,.72,-257.25,1.27,2],
 [105.13,.81,-236.8,1.94,4],[104.18,.38,-251.92,.9,2],[107.9,4.32,-246.84,1.07,2],
 [106.33,1.73,-240.38,1.46,4],[109.36,6.11,-247.19,1.07,2],[112.23,3.55,-252.3,1.34,2]]){
  for(let i=0;i<6;i++){
   const a=i*2.4,w=between(.25,.55)*r;
   tuft(x+Math.cos(a)*r*.54,y+between(-.18,.16)*r,z+Math.sin(a)*r*.67,w,w*.94,w*1.1,p,6);
  }
 }
 // Floating rosettes with notched pads. Skip rocks and the dry edge of the bath.
 function lotus(x,z,r,flower){
  const y=waterY+between(.019,.041),k=fringe.p.length/3,a=between(0,TAU);
  put(fringe,x,y,z,tint(0x1f6252));
  for(let j=0;j<10;j++){
   const t=a+j*.65;
   put(fringe,x+r*Math.cos(t),y+.014,z+r*Math.sin(t),tint(j%2?0x8fae56:0x70ab74));
   if(j)fringe.i.push(k,k+j+1,k+j);
  }
  if(!flower)return;
  for(let j=0;j<13;j++){
   const t=a+2.4*j,u=Math.cos(t),v=Math.sin(t),k=bloom.p.length/3;
   const h=j<7?.63:1.07,d=j<7?.88:.49;
   put(bloom,x,y,z,tint(0xeb7959));
   for(let s of [-1,1])put(bloom,x+r*(.55*d*u+s*.22*v),y+r*h*.5,z+r*(.55*d*v-s*.22*u),tint(0xffb7b3));
   put(bloom,x+r*d*u,y+r*h,z+r*d*v,tint(0xfff9df));
   bloom.i.push(k,k+1,k+3,k,k+3,k+2);
  }
 }
 for(const [x,z] of [[96,-254],[101,-253],[94,-241.5],[98,-239],[90.4,-249],[101.8,-241.2],[96.8,-248.8]]){
  for(let j=0;j<9;j++){
   const X=x+Math.cos(2.4*j)*Math.sqrt(j)*.59,Z=z+Math.sin(2.4*j)*Math.sqrt(j)*.51;
   if(ground(X,Z)<waterY-.08)lotus(X,Z,between(.21,.39),j===0||j===4);
  }
 }
 for(let j=0;j<144;j++){
  const x=between(89,104),z=between(-256,-249.8),r=between(.031,.084);
  if(ground(x,z)>waterY-.08)continue;
  const k=fringe.p.length/3;
  for(let a=0;a<4;a++)put(fringe,x+r*Math.cos(a*1.57),waterY+.018,z+.58*r*Math.sin(a*1.57),palettes[0][2]);
  fringe.i.push(k,k+1,k+2,k,k+2,k+3);
 }
 petals.userData.kind='flower';
 petals.renderOrder=1;
 const nearDetails=[petals];
 for(const [batch,name] of [[grove,'泉側花木、苔島與青樹'],[fringe,'蓮葉與水上花瓣'],[bloom,'月白蓮']]){
  const item=add('女神泉｜'+name,geo(batch.p,batch.i,null,batch.c),mat(0xffffff,{vertexColors:true,side:T.DoubleSide,emissive:batch===bloom?0x632538:0}));
  item.receiveShadow=true;
  if(batch===grove){
   item.geometry.setAttribute('petalMode',new T.Float32BufferAttribute(petalMode,1));
   dressCrown(item.material,true);
  }
  if(batch!==grove){item.userData.kind='flower';nearDetails.push(item);}
 }
 // Patches of sunlight between branches. Shafts run parallel to the forest sun.
 const P=[],I=[],U=[],L=[];
 for(const [x,z,h,r,intensity] of [[95.1,-250.8,9.4,1.32,.17],[93.5,-249.6,8.3,.36,.16],
  [94.8,-249.1,9.1,.68,.11],[99.2,-242.4,11.7,1.28,.11],[100.1,-241.8,10,.41,.15],
  [101.3,-240.9,10.7,.56,.10],[101,-251.3,11,.59,.12],[101.3,-250.9,10.8,.25,.10]]){
  const k=P.length/3;
  for(const t of [0,1])for(const side of [-1,1]){
   P.push(x-h*t*36/42,waterY+t*h,z-h*t*25/42);
   U.push(side,t);L.push(r,intensity,x);
  }
  I.push(k,k+1,k+2,k+2,k+1,k+3);
 }
 const shaftsGeo=geo(P,I,U);shaftsGeo.setAttribute('petalTint',new T.Float32BufferAttribute(L,3));
 const sunlight=add('女神泉｜林隙日光',shaftsGeo,new T.ShaderMaterial({
  uniforms:{tm:clock,night},side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`attribute vec3 petalTint;varying vec2 beam;varying vec2 warmth;
  void main(){
   vec3 axis=normalize(vec3(-36.,42.,-25.));
   vec3 right=cross(axis,cameraPosition-position);
   float len=length(right);
   vec3 v=position+right/max(.001,len)*uv.x*petalTint.x*(1.25-.65*uv.y);
   beam=uv;warmth=vec2(petalTint.y*smoothstep(.55,3.,len)*(1.-smoothstep(25.,46.,length(cameraPosition-vec3(99.,0.,-246.)))),petalTint.z);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }`,
  fragmentShader:`uniform float tm,night;varying vec2 beam;varying vec2 warmth;
  void main(){
   float x=beam.x, y=beam.y;
   float shaft=pow(max(0.,1.-x*x),2.)*smoothstep(.0,.26,y)*(1.-smoothstep(.64,1.,y));
   shaft*=.77+.13*sin(x*12.+tm*.7+warmth.y)+.1*cos(x*21.-tm*.33);
   gl_FragColor=vec4(1.,.876,.598,shaft*warmth.x*(1.-night));
   #include <encodings_fragment>
  }`
 }),6);
 shaftsGeo.boundingSphere=new T.Sphere(V(95,5,-247),16);
 // One draw for curled, notched petals. Each lands on its own sampled shore or waterline.
 const drift=(()=>{let seed=4367;return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);})();
 const pos=[],shade=[],flow=[],index=[];
 for(const [x,z,y,span,n] of [[91,-255,5,2.8,33],[103,-253,6.7,3.4,38],[104,-239,7,3.7,36],
  [91,-241,6.2,3.5,34],[86,-254,5.9,2.3,25],[95,-258,5.7,2.6,19],[98,-238,7,2.5,21]]){
  for(let j=0;j<n;j++){
   const X=x+(drift()-.5)*span*1.75+drift()*2.6,Z=z+(drift()-.5)*span*1.3+(z<-249?1:-1)*drift()*4.3;
   const Y=Math.max(waterY+.022,ground(X,Z)+.038),k=pos.length/3;
   const f=drift(),height=y+drift()*1.8;
   if(height-Y<1.4)continue;
   const r=.064+drift()*.063;
   for(const [u,v] of [[0,0],[0,-.85],[-.1,-.28],[-.83,-.44],[-.43,.05],[-.96,.43],[-.31,.34],[0,1.14],[.31,.34],[.96,.43],[.43,.05],[.83,-.44],[.1,-.28],[0,-.85]]){
    pos.push(r*u,r*v,r*(u*u*.41+v*.11));
    shade.push(X,Y,Z);flow.push(f,height);
   }
   for(let i=1;i<13;i++)index.push(k,k+i,k+i+1);
  }
 }
 const film=geo(pos,index,flow);
 film.setAttribute('petalTint',new T.Float32BufferAttribute(shade,3));film.boundingSphere=new T.Sphere(V(cx,4,cz),19);
 const shower=add('女神泉｜落楓',film,new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{tm:clock,night},transparent:true,depthWrite:false,
  vertexShader:`attribute vec3 petalTint;uniform float tm,night;varying vec4 tone;
  void main(){
   float f=uv.x,a=f*62.832,rate=.068+.075*fract(f*31.4),age=fract(f+tm*rate);
   float t=clamp(age*1.12,0.,1.),air=(1.-t);
   float flutter=sin(a+tm*2.3);
   vec3 p=petalTint;
   p.y=mix(uv.y,p.y,t)+.116*flutter*sin(3.14159*t);
   p.x+=air*(-1.38+sin(tm*.75+a)*.89)+.47*sin(t*6.283)*cos(a+tm*.66);
   p.z+=air*(sign(p.z+246.)*2.87+cos(a+tm*.71)*1.12)+sin(t*6.283)*.49;
   float spin=a+tm*(.57+f),tilt=mix(1.571,flutter*1.72,smoothstep(0.,.22,air));
   vec3 v=position;
   v.yz=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*v.yz;
   v.xz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*v.xz;
   float alpha=smoothstep(.0,.081,age)*(1.-smoothstep(.91,1.,age));
   alpha*=smoothstep(.48,1.63,length(cameraPosition-p))*(1.-smoothstep(29.,46.,length(cameraPosition-vec3(99.,0.,-246.))));
   tone=vec4(mix(vec3(.77,.042,.009),vec3(1.,.53,.038),clamp(.49+position.y*4.+.24*flutter,0.,1.))*mix(vec3(1.),vec3(.64,.57,.91),night),alpha);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p+v,1.);
  }`,
  fragmentShader:`varying vec4 tone;void main(){gl_FragColor=tone;
   #include <encodings_fragment>
  }`
 }),7);
 sunlight.userData.kind=shower.userData.kind='springFX';
 const mistAttr=[];
 for(let i=0;i<168;i++)mistAttr.push(rng(),rng(),rng());
 const mistG=new T.BufferGeometry();mistG.setAttribute('position',new T.Float32BufferAttribute(mistAttr,3));
 const mistM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{phase:clock,origin:{value:V(splashX,waterY,z0)},night},
  vertexShader:`uniform float phase;uniform vec3 origin;varying float alpha;
  void main(){float t=fract(position.x+phase*(.31+.43*position.z));
   vec3 source=origin;
   if(position.y>.74)source+=vec3(4.99,11.61,.48);
   else if(position.y>.55)source+=vec3(2.,3.22,3.1);
   else source+=position.y<.22?vec3(0.,0.,-3.15):vec3(-.41,0.,3.06);
   vec3 p=source+vec3(-1.75*t*position.z,.11+2.44*t*(1.-t)*(.31+position.x),(fract(position.y*5.3)-.5)*(3.02+t*1.48));
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(183.*(.52+t)/max(1.,-v.z),2.0,25.);
   alpha=sin(3.14159*t)*(.26+.22*position.z);
  }`,
  fragmentShader:`uniform float night;varying float alpha;void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(vec3(.91,1.,.98)*mix(1.,.72,night),alpha*pow(max(0.,1.-4.*dot(q,q)),2.));
#include <encodings_fragment>
}`
 });
 const haze=new T.Points(mistG,mistM);haze.name='女神泉｜三段落水接觸漂沫';haze.frustumCulled=false;haze.renderOrder=5;spring.add(haze);
 // A single bounding sphere around a long river also covers the dry hills.
 // Build tight bounds from the actual wet vertices once, in six-metre cells.
 const cells35=[],receivers=[pool,west,...smallPools],omissions=[[],[],[]];
 for(const o of receivers){
   const byCell=new Map(),P=o.geometry.attributes.position,D=o.geometry.attributes.bedDepth;
   for(let i=0;i<P.count;i++){
     if(D.getX(i)<=0)continue;
     const x=P.getX(i),z=P.getZ(i),k=Math.floor(x/6)*256+Math.floor(z/6);
     let box=byCell.get(k);
     if(!box){box=new T.Box3();byCell.set(k,box);}
     box.expandByPoint(V(x,P.getY(i),z));
   }
   for(const box of byCell.values()){
     box.expandByVector(V(.61,.025,.61));
     cells35.push({box,level:(box.min.y+box.max.y)*.5,kind:0,mesh:o});
   }
 }
 let bank35=[];
 function bindTown(canal,bath,omit,batches){
   bank35=batches;
   for(const [o,kind,depth] of [[canal,1,.84],[bath,2,1.08]]){
     if(!o)continue;
     o.updateWorldMatrix(true,false);
     const box=new T.Box3().setFromObject(o),level=(box.min.y+box.max.y)*.5;
     if(!o.geometry.attributes.bedDepth)o.geometry.setAttribute('bedDepth',new T.BufferAttribute(new Float32Array(o.geometry.attributes.position.count).fill(depth),1));
     o.material.dispose();o.material=poolShader;o.renderOrder=4;
     receivers.push(o);
     cells35.push({box:box.expandByScalar(.015),level,kind,mesh:o});
   }
   for(let k=0;k<3;k++)omissions[k]=omit[k].filter(Boolean);
 }
 const poolView=new T.Frustum(),poolVP=new T.Matrix4();
 const lastPos=V(),lastRotation=new T.Quaternion(),lastProjection=new T.Matrix4(),nearest=V(),eye35=V(),dir35=V(),up35=V(),target35=V();
 const hidden35=[];
 let reflecting=false,reflectedAt=-Infinity,lastKind=-1,fadeSeconds35=.06;
 // Avoid a mirror render through the mountain. A single blocked ray is
 // inconclusive near a bank, so only skip when both edges are behind a ridge.
 function ridge35(p,box,level){
   for(const t of [.25,.5,.75]){
     const y=p.y+(level-p.y)*t+1.45;
     const x0=p.x+(box.min.x-p.x)*t,x1=p.x+(box.max.x-p.x)*t;
     const z0=p.z+(box.min.z-p.z)*t,z1=p.z+(box.max.z-p.z)*t;
     if(ground(x0,z0)>y&&ground(x1,z0)>y&&ground(x1,z1)>y&&ground(x0,z1)>y&&ground((x0+x1)*.5,(z0+z1)*.5)>y)return true;
   }
   return false;
 }
 function pickSurface(cam){
   const p=cam.position;
   let best=null,score=Infinity;
   for(const cell of cells35){
     const {box,level,kind,mesh}=cell;
     if(p.y<level+.055||!mesh.visible)continue;
     if(kind===0){
       if(!group.visible||p.z> -82)continue;
     }else if(kind===1){
       if(p.x< -52||p.x> -22||p.z>4||p.z< -59||p.y>13)continue;
     }else if(p.x<46.7||p.x>61.2||p.z< -40.2||p.z> -27.25||p.y>5.7)continue;
     box.clampPoint(p,nearest);
     const d=p.distanceToSquared(nearest);
     if(d>46*46||d>=score||!poolView.intersectsBox(box))continue;
     if(!kind&&d>18*18&&p.z< -158&&ridge35(p,box,level))continue;
     if(kind){let a=mesh;while(a&&a.visible)a=a.parent;if(a)continue;}
     score=d;best=cell;
   }
   return best;
 }
 function reflect(cam,renderer){
   if(reflecting)return;
   const U=poolShader.uniforms;
   if(U.blend35.value<1)U.blend35.value=clamp((clock.value-reflectedAt)/fadeSeconds35);
   ringOn.value=clock.value<ringsUntil?1:0;
   if(window.MZ_SMOOTH){ready.value=0;return;} // (手機順暢: no mirror picture — it drew the whole scene a second time)
   if(!cam?.isPerspectiveCamera||!renderer?.setRenderTarget){ready.value=0;return;}
   const pos=cam.position;
   if(pos.z> -82&&(pos.z>4||pos.z< -59||pos.x< -52||pos.x>61.2||(pos.x> -22&&pos.x<46.7))){ready.value=0;return;}
   cam.updateMatrixWorld();
   poolView.setFromProjectionMatrix(poolVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   const cell=pickSurface(cam);
   if(!cell){ready.value=0;return;}
   const {level,kind}=cell;
   const travel=pos.distanceToSquared(lastPos),turn=1-Math.abs(cam.quaternion.dot(lastRotation));
   const sameView35=zone.mirrorView35(lastProjection,cam);
   const stable=travel<.0002&&turn<.000001;
   // Compare with the last rendered reflection, not the previous clock tick.
   // Reuse the walking cadence during visible sky changes, even at rest.
   const phaseDelta=Math.abs(surfacePhase35-capturedPhase35);
   const interval=stable&&phaseDelta<.045 ? .65 : (compact35 ? .083 : .055);
   // Don't schedule a catch-up capture every frame on slower hardware.
   const delta35=clock.value-reflectedAt;
   if(ready.value&&lastKind===kind&&Math.abs(mirrorY.value-level)<.065&&delta35>=0&&delta35<.035&&travel<.8&&turn<.005&&sameView35)return;
   if(ready.value&&phaseDelta<.4&&lastKind===kind&&Math.abs(mirrorY.value-level)<.065&&travel<2.25&&turn<.0076&&sameView35
      &&clock.value>=reflectedAt&&clock.value-reflectedAt<interval)return;
   const p=cam.getWorldPosition(eye35),d=cam.getWorldDirection(dir35),up=up35.set(0,1,0).transformDirection(cam.matrixWorld);
   refCam.position.set(p.x,2*level-p.y,p.z);refCam.up.set(up.x,-up.y,up.z);d.y*=-1;refCam.lookAt(target35.copy(refCam.position).add(d));
   refCam.near=cam.near;refCam.far=cam.far;refCam.updateMatrixWorld(true);refCam.projectionMatrix.copy(cam.projectionMatrix);
   // Overscan for slow turns without increasing texture size.
   refCam.projectionMatrix.elements[0]*=.925;refCam.projectionMatrix.elements[5]*=.925;
   plane.setFromNormalAndCoplanarPoint(up35.set(0,1,0),target35.set(0,level,0)).applyMatrix4(refCam.matrixWorldInverse);
   cp.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);const e=refCam.projectionMatrix.elements;
   clipVec.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
   const dot=cp.dot(clipVec);if(Math.abs(dot)<.000001){ready.value=0;return;}
   cp.multiplyScalar(2/dot);e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1-.0018;e[14]=cp.w;
   refCam.projectionMatrixInverse.copy(refCam.projectionMatrix).invert();
   const rt=renderer.getRenderTarget(),sm=renderer.shadowMap,shadow=sm.needsUpdate,auto=sm.autoUpdate;
   const portrait=cam.aspect<1;
   const blend=ready.value&&lastKind===kind&&Math.abs(mirrorY.value-level)<.065&&travel<1.2&&turn<.005&&phaseDelta<.25&&delta35>=0&&delta35<1.1&&sameView35;

   if(blend){
     oldRT??=RT.clone();[oldRT,RT]=[RT,oldRT];
     U.previousEye.value.copy(lastPos);
     U.oldPM.value.copy(refProj);U.oldMirror.value=oldRT.texture;U.mirror.value=RT.texture;
   }
   // Use measured capture spacing: 55 ms spans four frames at 60 Hz.
   // Bound the estimate when starting to move after an idle interval.
   fadeSeconds35=interval>.5 ? interval : clamp(delta35,interval,.125);
   U.blend35.value=blend?0:1;
   U.captureEye.value.copy(pos);
   RT.setSize(portrait?short35:long35,portrait?long35:short35);
   poolShader.uniforms.mirrorStep.value.set(.63/RT.width,.86/RT.height);
   reflecting=true;ready.value=0;
   try{
     const hide=o=>{if(o.visible){hidden35.push(o);o.visible=false;}};
     for(const o of receivers)hide(o);
     for(const o of omissions[kind])hide(o);
     // Only the bank-facing row of houses can appear in these small mirrors.
     // Avoid drawing several hundred far storefronts across the river or canal.
     if(kind!==2)for(const [o,b] of bank35){
       if(!o.visible)continue;
       if((kind===0?b.min.z> -102:b.max.z< -65)||b.distanceToPoint(pos)>(kind===0?46:34))hide(o);
     }
     hide(haze);
     sm.needsUpdate=sm.autoUpdate=false;
     renderer.setRenderTarget(RT);renderer.clear();
     if(kind)renderer.render(scene,refCam);
     else withReflectView(refCam,()=>renderer.render(scene,refCam));
     refProj.copy(bias).multiply(refCam.projectionMatrix).multiply(refCam.matrixWorldInverse);
     lastPos.copy(pos);lastRotation.copy(cam.quaternion);lastProjection.copy(cam.projectionMatrix);
     water35.captured=true;reflectedAt=clock.value;mirrorY.value=level;lastKind=kind;capturedPhase35=surfacePhase35;ready.value=1;
   }finally{
     sm.needsUpdate=shadow;sm.autoUpdate=auto;
     for(const o of hidden35)o.visible=true;
     hidden35.length=0;reflecting=false;renderer.setRenderTarget(rt);
   }
 }
 const water35={captured:false,bindTown,ripple,rain,omit(o){for(const list of omissions)list.push(o);},updateTown(t,cam,r){clock.value=t;reflect(cam,r);}};
 return {root:spring,pool,water35,leafFragment:petals.material.fragmentShader,falls:fallMesh,setPhase,setNight(value){setPhase(value?2:0);},onContextRestored(){ready.value=0;},update(t,cam,renderer){clock.value=t;
   const close=cam.position.distanceToSquared(poolBounds.center)<64*64;
   for(const o of nearDetails)o.visible=close;
   shower.visible=cam.position.distanceToSquared(poolBounds.center)<46*46;
   sunlight.visible=shower.visible&&night.value<1;
   reflect(cam,renderer);}};
};
})(window);
/* Tianhou forest art pass; the land shape, routes, landmark anchors and base
 * walkability are sampled from the original master (47a76a0), not V24 terrain. */
(function(global){
'use strict';
const assetBase=new URL('forest/',document.currentScript.src);
const zones=global.TianhouZones=global.TianhouZones||{};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const blend=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,t)=>{const q=clamp((t-a)/(b-a),0,1);return q*q*(3-2*q);};
const TAU=2*Math.PI;
function seeded(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);}
function closest(x,z,paths){let d2=Infinity;for(const P of paths)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1),0,1);
 d2=Math.min(d2,(x-a[0]-u*t)**2+(z-a[1]-v*t)**2);}return Math.sqrt(d2);}
// V24 foliage geometry recovered from site_original/3.html.
function barkV24(T,top,bottom,height,lean,phase){
 const g=new T.CylinderGeometry(top,bottom,height,9,5),v=g.attributes.position,C=[]
 for(let i=0;i<v.count;i++){
 let a=Math.atan2(v.getX(i),v.getZ(i)),t=.5+v.getY(i)/height
 let ridge=Math.cos(5*a+phase+1.12*t),root=Math.pow(1-t,6)
 let r=1+root*(.61+.47*ridge)+.048*ridge+.084*Math.sin(3*a-t*6)-.122*Math.sin(t*3.14)
 v.setXYZ(i,v.getX(i)*r+lean*t-.137*Math.sin(6.28*t),v.getY(i),v.getZ(i)*r+bottom*.172*Math.sin(t*6))
 let shade=.65+.38*Math.sin(t*3.9)+.093*ridge+.035*Math.cos(3*a+phase)
 C.push(shade*1.04,shade,shade*(1+.32*root))
 }
 g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g
}
const FOREST_NOISE=`
float ffRand(vec2 x){vec3 p=fract(vec3(x.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float ffNoise(vec2 v){vec2 f=fract(v),i=floor(v);f=f*f*(3.-2.*f);return mix(mix(ffRand(i),ffRand(i+vec2(1,0)),f.x),mix(ffRand(i+vec2(0,1)),ffRand(i+vec2(1,1)),f.x),f.y);}
float ffFleck(vec2 p){
 vec2 q=floor(p),f=fract(p);float r=ffRand(q+vec2(25.,12.));
 vec2 d=f-vec2(.50+.29*(r-.5),.50+.42*(ffRand(q+4.)-.5));
 d.x+=d.y*(.36-r*.72);
 float oval=length(d*vec2(1.25+r*.65,.83+r*.22));
 return (1.-smoothstep(.16,.33,oval))*r;
}
`;
const meadowGLSL=`float h10(vec2 v){vec3 h=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float noise10(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(h10(a),h10(a+vec2(1,0)),b.x),mix(h10(a+vec2(0,1)),h10(a+vec2(1)),b.x),b.y);
}
vec3 meadow(vec2 p){
 vec2 v=mat2(.8,.6,-.6,.8)*p;
 float blades=noise10(vec2(v.x*19.,v.y*8.));
 float m=noise10(v*.29)+.47*noise10(p*.79)+.19*noise10(v*3.71)+.065*blades+.0325;
 vec3 grass=mix(vec3(.033,.182,.062),vec3(.116,.367,.059),smoothstep(.36,.72,m));
 grass=mix(grass,vec3(.278,.54,.068),smoothstep(.72,.99,m));
 grass=mix(grass,vec3(.56,.707,.112),smoothstep(.99,1.25,m));
 float shade14=smoothstep(.18,.78,noise10(p*.148+vec2(81.,54.))+.113*noise10(v*.796));
 return grass*mix(vec3(.58,.72,.89),vec3(1.07,1.03,.89),shade14)*(.956+.049*blades+.09*noise10(v*1.55));
}
`;
const daylightGLSL=`
vec3 softMeadow(vec3 base){
 float l=dot(base,vec3(.24,.64,.12));
 vec3 g=mix(mix(base,vec3(.93,.96,.78)*l,.23),vec3(.124,.385,.128),.42);
 // Lift the dark half of the V24 range. Roll off only the sunlit tips.
 return (g*vec3(.92,.915,1.08)+vec3(.022,.038,.019)*(1.-smoothstep(.15,.52,l)))
       *(1.-.245*smoothstep(.36,.75,l));
}
`;
const TRI_GLSL=`
vec3 v24MeadowTri(vec3 p,vec3 n){
 vec3 w=pow(abs(normalize(n)),vec3(6.));w/=max(.0001,dot(w,vec3(1.)));
 // Preserve exact meadow on shallow ground; avoid 3× full noise sampling.
 if(w.y>.985)return meadow(p.xz);
 if(w.x>.985)return meadow(p.zy);
 if(w.z>.985)return meadow(p.xy);
 vec3 c=vec3(0.);
 if(w.x>.005)c+=meadow(p.zy)*w.x;
 if(w.y>.005)c+=meadow(p.xz)*w.y;
 if(w.z>.005)c+=meadow(p.xy)*w.z;
 return c;
}
`;
// One small world-space slope and path field. No additional triangles or
// displacement of the shared walk surface. Blur heights before derivatives.
function tianhouField28(T,ground,trail){
 const n=256,d=96/n,X=18+d*.5,Z=-260+d*.5;
 let h=new Float32Array(n*n),tmp=new Float32Array(n*n);
 const dist=new Float32Array(n*n).fill(6),pixels=new Uint8Array(4*n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=ground(X+d*i,Z+d*j);
 const idx=(x,z)=>Math.max(0,Math.min(n-1,z))*n+Math.max(0,Math.min(n-1,x));
 for(let pass=0;pass<8;pass++){
  const u=pass%2,v=1-u;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=j*n+i;
   tmp[k]=(6*h[k]+4*(h[idx(i-u,j-v)]+h[idx(i+u,j+v)])+h[idx(i-2*u,j-2*v)]+h[idx(i+2*u,j+2*v)])/16;
  }
  [h,tmp]=[tmp,h];
 }
 for(let k=1;k<trail.length;k++){
  const [x,z]=trail[k-1],[a,b]=trail[k],dx=a-x,dz=b-z,len=dx*dx+dz*dz||1;
  const l=Math.max(0,Math.floor((x-X-7)/d)),r=Math.min(n-1,Math.ceil((x-X+7)/d));
  for(let j=Math.max(0,Math.floor((z-Z-7)/d));j<=Math.min(n-1,Math.ceil((z-Z+7)/d));j++){
   for(let i=l;i<=r;i++){
    const u=X+i*d-x,v=Z+j*d-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/len));
    dist[j*n+i]=Math.min(dist[j*n+i],Math.hypot(u-dx*t,v-dz*t));
   }
  }
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=j*n+i,x=h[idx(i-1,j)]-h[idx(i+1,j)],z=h[idx(i,j-1)]-h[idx(i,j+1)];
  const scale=127/Math.hypot(x,2*d,z);
  pixels[4*k]=Math.round(128+x*scale);pixels[4*k+1]=Math.round(128+2*d*scale);
  pixels[4*k+2]=Math.round(128+z*scale);pixels[4*k+3]=Math.round(dist[k]*42);
 }
 const f=new T.DataTexture(pixels,n,n,T.RGBAFormat);
 f.minFilter=f.magFilter=T.LinearFilter;f.needsUpdate=true;return f;
}
function terrainMaterial(T,mask,box,afterDark,field28=null) {

 const mat=new T.MeshStandardMaterial({roughness:.98});
 // Bake irregular mineral facets once. R = sunlight and inner edge,
 // G = facet tint, B = weathered joints. The map wraps on both axes.
 const size=256,bytes=new Uint8Array(size*size*4),R=seeded(8901);
 const sites=Array.from({length:64},()=>[.06+.88*R(),.06+.88*R(),R()]);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const a=x/32,b=y/32;
  let f=10,g=10,u=0,v=0,t=0;
  for(let j=Math.floor(b)-1;j<=Math.floor(b)+1;j++)for(let i=Math.floor(a)-1;i<=Math.floor(a)+1;i++){
   const s=sites[(i&7)+(j&7)*8],dx=a-i-s[0],dy=b-j-s[1],d=dx*dx+dy*dy;
   if(d<f){g=f;f=d;u=dx;v=dy;t=s[2];}else if(d<g)g=d;
  }
  const edge=Math.sqrt(g)-Math.sqrt(f),k=(x+size*y)*4;
  const shade=(.65*v-.28*u)*Math.max(0,1-edge*4);
  bytes[k]=clamp(127+shade*168+23*(R()-.5),0,255);bytes[k+1]=t*255;bytes[k+2]=255*ss(.009,.075,edge);bytes[k+3]=255;
 }
 const relief=new T.DataTexture(bytes,size,size,T.RGBAFormat);
 relief.wrapS=relief.wrapT=T.RepeatWrapping;relief.generateMipmaps=true;
 relief.minFilter=T.LinearMipmapLinearFilter;relief.magFilter=T.LinearFilter;relief.needsUpdate=true;
 const dispose=mat.dispose.bind(mat);mat.dispose=()=>{relief.dispose();field28?.dispose();mask.dispose();dispose();};
 mat.customProgramCacheKey=()=>'forest-meadow-mineral-v26';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.ridge28={value:field28};shader.uniforms.relief26={value:relief};shader.uniforms.afterDark=afterDark;shader.uniforms.tianhouForestMask={value:mask};shader.uniforms.tianhouForestBox={value:new T.Vector4(...box)};
  shader.vertexShader='attribute float groundGlow; varying float glowFactor; varying vec3 ffWorld; varying vec3 ffGroundN;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nffGroundN=normal;glowFactor=groundGlow;').replace('#include <begin_vertex>','#include <begin_vertex>\nffWorld=(modelMatrix*vec4(position,1.0)).xyz;');
  shader.fragmentShader=`varying vec3 ffWorld; varying vec3 ffGroundN;
uniform sampler2D ridge28;uniform float afterDark;varying float glowFactor;uniform sampler2D relief26;uniform sampler2D tianhouForestMask;uniform vec4 tianhouForestBox;
`+meadowGLSL+daylightGLSL+TRI_GLSL+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec3 w=ffWorld, nn=normalize(ffGroundN), ww=pow(abs(nn),vec3(4.));ww/=max(.001,dot(ww,vec3(1.)));
vec2 u=w.xz;
vec2 ux=vec2((w.x-tianhouForestBox.x)/(tianhouForestBox.y-tianhouForestBox.x),1.-(w.z-tianhouForestBox.z)/(tianhouForestBox.w-tianhouForestBox.z));
vec3 tags=texture2D(tianhouForestMask,ux).rgb;
// Exact V24 procedural grass colours and fine blades. World-anchored blend
// for steep faces avoids planar stretch, without substituting flat gray.
// Geometric normals prevent stretched projections where smooth lighting crosses a lip.
vec3 faceN=normalize(cross(dFdx(w),dFdy(w)));
vec3 grass=v24MeadowTri(w,mix(faceN,nn,smoothstep(.40,.90,dot(faceN,nn))));
// Retain the V24 frequencies, compress sunlit yellow-green values.
grass=softMeadow(grass);
float mountain=(1.-smoothstep(41.4,43.0,length(u-vec2(66.,-212.))))*smoothstep(.6,1.1,w.y);
float inclination28=nn.y,drift28=0.;
vec3 smoothN28=nn;
float rc=noise10(u*8.)-.5;
// The coarse and fine patterns are both in world space. Filter by
// pixel footprint rather than drawing a ring around the player.
float footprint=max(length(dFdx(w)),length(dFdy(w)));
float velvetEdge=(1.-smoothstep(.06,.26,footprint))*rc;
float q9=tags.r+.052*rc+.21*velvetEdge;
vec2 tuftSpace=mat2(.8,.6,-.6,.8)*u+vec2(.29,-.61)*w.y;
float clusters=noise10(tuftSpace*vec2(3.9,3.2))-.5;
grass*=1.+.18*velvetEdge+(.188*clusters+.053*rc)*(1.-smoothstep(.14,.53,footprint));
float fleck9=noise10(u*.65)+.27*rc;
vec3 earth9=mix(vec3(.47,.251,.09),vec3(.799,.57,.27),smoothstep(.23,.84,q9))*(.94+.074*fleck9);
float rubble=noise10(u*.38+vec2(21.9,9.8))*.60+noise10(u*3.13)*.22+noise10(u*12.8)*.18;
vec3 pathSlate=mix(vec3(.310,.285,.235),vec3(.559,.512,.416),rubble);
pathSlate=mix(pathSlate,vec3(.659,.606,.508),smoothstep(.72,.92,rubble)*.31);
float closeEdge=1.-smoothstep(.04,.16,footprint);
#define FOREST_TRAIL_27
float trail=smoothstep(.27+.15*mountain+.145*closeEdge,.73+.16*mountain-.133*closeEdge,q9);
if(mountain>.0){
 vec4 slopeMap=texture2D(ridge28,(u-vec2(18.,-260.))/96.);
 float width28=clamp(.52*footprint,.05,.35);
 float gap28=slopeMap.a*(255./42.);
 float bench28=1.-smoothstep(1.35-width28,2.65+width28,gap28);
 float road28=1.-smoothstep(1.41-width28,1.79+width28,gap28);
 smoothN28=normalize(mix(nn,normalize(slopeMap.rgb*255.-128.),mountain));
 smoothN28=normalize(mix(smoothN28,vec3(0.,1.,0.),bench28*.86*mountain));
 inclination28=smoothN28.y;
 nn=smoothN28;
 // Vertical faces get warm, weathered mineral tones in world space.
 vec3 wgt=abs(nn);wgt*=wgt;wgt*=wgt;wgt/=max(.0001,wgt.x+wgt.y+wgt.z);
 vec3 chip=w*5.6;
 float grit=dot(wgt,vec3(noise10(chip.zy),noise10(chip.xz),noise10(chip.xy)));
 float slope=nn.y;
 // Object-space projection follows the face through steep switchbacks.
 vec2 rock26=vec2(.83*w.x+.51*w.z,.81*w.y-.11*w.z+.16*w.x);
 float grain26=noise10(rock26*3.1)+.23*grit;
 float veins26=noise10(rock26*.54+vec2(.12,grain26*.18));
 float bed26=noise10(vec2(.75*w.z-.55*w.x,w.y*.43)+.34*veins26);
 float bare=1.-smoothstep(.59,.79,slope+.058*(grit-.5)+.19*(veins26-.5));
 drift28=(.051*(veins26-.5)+.032*(bed26-.5))*smoothstep(2.3,4.,gap28);
 float tone26=smoothstep(.28,.69,.56*bed26+.44*veins26);
 vec3 stone=mix(vec3(.128,.153,.146),vec3(.34,.309,.24),tone26);
 stone*=.83+.23*grit+.095*grain26;
 vec3 field26=vec3(.045*w.x,.089*w.y+.012*w.x-.008*w.z,.047*w.z);
 vec2 warp26=vec2(.019*veins26,.01*bed26+.005*grain26);
 vec3 slab26=texture2D(relief26,field26.zy+warp26).rgb*wgt.x
            +texture2D(relief26,field26.xz+warp26).rgb*wgt.y
            +texture2D(relief26,field26.xy+warp26).rgb*wgt.z;
 float shade26=mix(.69,1.26,slab26.g)*(.5+slab26.r);
 stone*=shade26*mix(.69,1.,slab26.b);
 float moss=smoothstep(.19,.54,slope)*smoothstep(.52,.62,bed26+.25*(grain26-.5)+.21*(slab26.g-.5)+.19*(1.-slab26.b));
 stone=mix(stone,mix(vec3(.068,.116,.043),vec3(.195,.273,.091),grain26)*(.85+.31*slab26.r),moss);
 grass=mix(grass,stone,bare*mountain);
 trail=mix(trail,road28,mountain*smoothstep(1.,2.,w.y));
}

float field19=smoothstep(18.,23.,w.x)*(1.-smoothstep(77.,81.,w.x)*smoothstep(-265.,-262.,w.z))*(1.-smoothstep(-260.,-256.,w.z))*(1.-smoothstep(103.,106.,w.x));
float basin=max(1.-smoothstep(12.,15.,length(u-vec2(99.,-245.5))),1.-smoothstep(-.26,-.15,w.y));
grass=mix(grass,mix(vec3(.13,.23,.173),vec3(.68,.59,.355),rubble),basin*(1.-field19)*(1.-smoothstep(-.26,.04,w.y)));
vec3 col=mix(grass,mix(earth9,pathSlate,mountain*.42),trail);
vec3 shoreStone=mix(vec3(.216,.259,.191),vec3(.439,.459,.376),rubble);
col=mix(col,shoreStone,tags.g*(.14+.24*(1.-smoothstep(.26,.83,nn.y))));
col=mix(col,pathSlate,tags.b*.91*(1.-mountain));
float mt19=1.-smoothstep(.95,1.05,length((w.xz-vec2(124.,-245.))/vec2(22.,20.)));
col=mix(col,mix(vec3(.069,.103,.09),vec3(.213,.298,.103),smoothstep(.22,.9,nn.y+.27*(rubble-.5))),mt19*smoothstep(.52,2.,w.y));
// Wet gravel below the small pools, feathering into the grass at their rims.
if(w.y<-.17&&u.y< -158.&&u.y> -173.){
 float bank35=min(length(u-vec2(29.,-167.)),length(u-vec2(97.,-164.)));
 float wet35=(1.-smoothstep(4.2,5.,bank35))*(1.-smoothstep(-.33,-.17,w.y));
 vec3 gravel35=mix(vec3(.055,.096,.093),vec3(.58,.52,.35),smoothstep(.29,.73,rubble+.13*rc));
 col=mix(col,gravel35,wet35);
}
diffuseColor.rgb*=col;
totalEmissiveRadiance+=afterDark*glowFactor*vec3(.31,.117,.026)*mix(.45,1.,trail);
`).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 if(mountain>.0)normal=normalize(mat3(viewMatrix)*smoothN28);
`);
 };
 return mat;
}
zones.forestTerrainMaterial=terrainMaterial;
zones.forest=async function(T,scene,options={}) {
 const load=n=>fetch(new URL(n+(['layout.json','turf.bits'].includes(n)?'?v=17':''),assetBase)).then(r=>{if(!r.ok)throw new Error('森林素材無法載入: '+n);return r;});
 const L=new T.TextureLoader();
 const [map,buf,walkBuf,turfBuf,mask]=await Promise.all([load('layout.json').then(r=>r.json()),load('heights.f32').then(r=>r.arrayBuffer()),load('walk.bits').then(r=>r.arrayBuffer()),load('turf.bits').then(r=>r.arrayBuffer()),L.loadAsync(new URL('terrain-mask.png?v=17',assetBase).href)]);
 mask.generateMipmaps=false;mask.minFilter=T.LinearFilter;mask.magFilter=T.LinearFilter;
 const yunhu=window.MZ_YUNHU_TRAIL;
 const [x0,x1,z0,z1]=map.bounds, [hh,ww]=map.shape,[wh,wW]=map.walkShape,heights=new Float32Array(buf),walk=new Uint8Array(walkBuf);
 if(heights.length!==hh*ww||walk.length!==Math.ceil(wh*wW/8))throw new Error('森林地形資料長度不符');
 function originalRaw(x,z){return heights[Math.round((z-z0)*2)*ww+Math.round((x-x0)*2)];}
 // Main Street has a 5.36 m carriageway and two 1.32 m sidewalks.
 const streetBridge={x:29.12,z:-137.5,width:8,length:13,top:.06};
 function onDeck(x,z,pad=0){
  return Math.abs(z-streetBridge.z)<=streetBridge.length*.5+pad&&Math.abs(x-streetBridge.x)<=streetBridge.width*.5;
 }
 function canWalk(x,z){
  if(onDeck(x,z,.12))return Math.abs(x-streetBridge.x)<=streetBridge.width*.5-.36;
  if(x<x0+.5||z<z0+.5||x>x1-.5||z>z1-.5)return false;let i=Math.round((x-x0)*4),j=Math.round((z-z0)*4),p=j*wW+i;return !!(walk[p>>3]&(1<<(p&7)));}
// Sculpt only the non-walkable flanks around the original 2.35-turn trail.
// A single geometry and the original walk mask remain authoritative.
 function sculptTianhou(baseHeight){
  const l=21,r=110,n=-254,s=-170,P=2,N=(r-l)*P+1,M=(s-n)*P+1;
  const df=new Float32Array(N*M),hm=new Float32Array(N*M),D=Math.SQRT2*.5;
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){let x=l+i/P,z=n+j/P;df[j*N+i]=canWalk(x,z)?0:100;}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){
   let k=j*N+i,v=df[k];if(i)v=Math.min(v,df[k-1]+.5);if(j){v=Math.min(v,df[k-N]+.5);if(i)v=Math.min(v,df[k-N-1]+D);if(i<N-1)v=Math.min(v,df[k-N+1]+D);}df[k]=v;
  }
  for(let j=M-1;j>=0;j--)for(let i=N-1;i>=0;i--){
   let k=j*N+i,v=df[k];if(i<N-1)v=Math.min(v,df[k+1]+.5);if(j<M-1){v=Math.min(v,df[k+N]+.5);if(i)v=Math.min(v,df[k+N-1]+D);if(i<N-1)v=Math.min(v,df[k+N+1]+D);}df[k]=v;
  }
  const joints=[
   // Irregular buttresses with exposed sheet faces at specific bearings
   [-2.45,29,2.5,7.6,.108],[-1.70,31,3.8,7.5,.113],[-1.34,20,4.9,5.8,.132],
   [-.83,35,3.5,7.1,.093],[-.31,24,5.1,7.7,.105],[.37,32,3.8,8.4,.137],
   [.98,24,3.2,6.9,.121],[1.63,30,-2.8,7.9,.135],[2.25,22,4.5,6.0,.11],
   [2.77,31,2.9,7.5,.108],[3.06,16,2.9,6.6,.155]
  ];
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){
   const x=l+i/P,z=n+j/P,k=j*N+i,h=baseHeight(x,z),u=x-66,v=z+212,R=Math.hypot(u,v),a=Math.atan2(u,v);
   if(h<.65||R>42.5||R<8||df[k]<.72){hm[k]=h;continue;}
   let raised=0;
   for(const [bearing,rad,amplitude,length,width] of joints){
    const q=Math.atan2(Math.sin(a-bearing),Math.cos(a-bearing));
    const radius=R-rad-(.6*Math.sin(q*11+rad));
    const A=Math.abs(q/width),B=Math.abs(radius/length);
    if(A<2.9&&B<2.4) raised+=amplitude*Math.exp(-(A*A+B*B));
   }
   const floor=ss(.9,4.0,h)*ss(42.5,34,R)*ss(7.9,12.8,R);
   // A walkable quarter-cell may interpolate a vertex from a neighbouring coarse tile.
   // Restore v8 on every vertex supporting such a triangle, including the 1 m grid.
   let protectedCell=false;
   if(df[k]<2.5){
    const dx=x<=45?3:1,dz=z<=-250||z>=-181?3:1;
    for(let u=-dx;u<=dx&&!protectedCell;u++)for(let v=-dz;v<=dz;v++){
     if(canWalk(x+u*.25,z+v*.25)){protectedCell=true;break;}
    }
   }
   const keep=ss(.72,2.64,df[k]);
   const seam=ss(0,4,Math.min(x-l,r-x,z-n,s-z));
   const grain=.24*Math.sin(x*.97+z*.57)*Math.cos(z*.87-x*.43)+.33*Math.cos(a*19.+R*.84);
   if(protectedCell){hm[k]=h+floor*ss(.72,3.25,df[k])*seam*clamp(raised+grain,-2.8,4.9);continue;}
   // Broad convex shoulders blending into narrow hollows between the trails.
   const fold=.75*Math.sin(.19*x-.24*z)+.41*Math.cos(.25*z+.15*x);
   const flutes=Math.sin(a*11+.107*R+.29*Math.sin(a*7))*1.16;
   const hollow=Math.cos(6*a+.16*R)*.59;
   const dip=.31*x+.17*z+.82*Math.sin(z*.23)-.46*Math.sin(x*.34);
   const rib=1-Math.abs(Math.sin(dip));
   const spur=(rib*rib*3.9-1.01)*(.72+.33*Math.cos(a*7+R*.11));
   const original=clamp(raised+grain+spur+.96*Math.sin(.29*x-.36*z)+.52*Math.cos(.73*z-.11*x),-3.5,5.7);
   const shoulder=clamp(.49*raised+fold+flutes+hollow,-2.4,3.7);
   hm[k]=h+floor*keep*seam*blend(original,shoulder,.84);
  }
  return (x,z)=>x>=l&&x<=r&&z>=n&&z<=s?hm[Math.round((z-n)*P)*N+Math.round((x-l)*P)]:baseHeight(x,z);
 }
 const mountainRaw=sculptTianhou(originalRaw);
 // At the western fork the original height samples fill the last few metres
 // of the river. Cut only vertices whose entire interpolation support is closed.
 function raw(x,z){
  const base=mountainRaw(x,z);
  if(x< -71||x> -57||z< -146||z> -134)return base;
  const centre=-64-.68*(z+142);
  const branch=(1-ss(1.55,4.4,Math.abs(x-centre)))*ss(-146,-144,z)*ss(-134,-136,z);
  const mouth=ss(-144,-140,z)*ss(-134,-136,z)*ss(-69,-66,x)*ss(-57,-59,x);
  const blend=Math.max(branch,mouth);
  if(blend<=0)return base;
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(canWalk(x+i*.25,z+j*.25))return base;
  return Math.min(base,base+(-1.55-base)*blend);
 }
 const xs=[],zs=[];
 for(let x=x0;x<=x1;x+=x>=45&&x<116?.5:1)xs.push(x);
 for(let z=z0;z<=z1;z+=z>=-250&&z< -181?.5:1)zs.push(z);
 const at=(A,p)=>{let l=0,r=A.length-1;while(l+1<r){let m=(l+r)>>1;if(A[m]<=p)l=m;else r=m;}return l;};
 function oldGround(x,z){if(onDeck(x,z))return streetBridge.top;x=clamp(x,x0,x1);z=clamp(z,z0,z1);const i=at(xs,x),j=at(zs,z),u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j]);const a=raw(xs[i],zs[j]),b=raw(xs[i+1],zs[j]),c=raw(xs[i],zs[j+1]),d=raw(xs[i+1],zs[j+1]);return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);}
 const group=new T.Group();group.name='北岸森林・西山・女神泉';scene.add(group);
 // Keep deck heights for walking. Only the visible bed passes beneath the existing bridges.
 function bedHeight(x,z){
  // Remove the old narrow raised footprint without replacing the river with dry ground.
  if(x>=26&&x<=30&&z>=-143&&z<=-132)return raw(25,z)+(raw(31,z)-raw(25,z))*(x-25)/6;
  const y=raw(x,z);
  if(Math.abs(z+137.5)<3.35&&(Math.abs(x+23)<=3||Math.abs(x-61.5)<=1.5))return Math.min(y,-1.51);
  if(Math.abs(x+23)<=3.15&&Math.abs(z+194.25-.25*(x+23))<=1.49)return Math.min(y,-1.42);
  if(Math.abs(x-137)<=1.5&&Math.abs(z+193)<=1.35)return Math.min(y,-1.14);
  return y;
 }
 // Keep the walk/river grids unchanged. Extend only the visible forest to
 // the west, joining both sides with a single vertex at every old edge knot.
 const apron=yunhu?.upland?.(x0);
 const west=apron?.columns||0;
 const landX=west?Array.from({length:west},(_,k)=>x0-west+k).concat(xs):xs;
 const p=[],ix=[],stride=landX.length;
 const inPass=z=>apron&&z>=apron.first&&z<=apron.last;
 for(const z of zs)for(const x of landX){
  let y=bedHeight(Math.max(x0,x),z);
  if(x<x0&&!inPass(z))y-=6;
  else if(x< -99&&inPass(z))y=apron.vertex(x,z,y);
  p.push(x,y,z);
 }
 for(let j=0;j<zs.length-1;j++)for(let i=inPass(zs[j])&&inPass(zs[j+1])?0:west;i<stride-1;i++){
  const a=j*stride+i,b=a+1,c=a+stride;ix.push(a,c,b,b,c,c+1);
 }
 // Footsteps, lamp sockets, foliage and the stones use the drawn diagonals.
 function ground(x,z){
  if(x>=-99||!inPass(z))return oldGround(x,z);
  x=Math.max(landX[0],x);
  const i=at(landX,x),j=at(zs,z),u=x-landX[i],v=(z-zs[j])/(zs[j+1]-zs[j]);
  const a=3*(j*stride+i)+1,b=a+3,c=a+3*stride,d=c+3;
  return u+v<=1?p[a]+(p[b]-p[a])*u+(p[c]-p[a])*v:p[d]+(p[c]-p[d])*(1-u)+(p[b]-p[d])*(1-v);
 }
 function geo(p,ix,uv){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(ix)g.setIndex(ix);if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;}
 // The original topology is continuous. These submission batches share one
 // set of positions and normals; only their index ranges are separate.
 // Extend the existing road mask once. The ground, velvet lawn and grass
 // tips read the very same texels, including on either side of the fork.
 const landBox=apron?apron.paint(mask,map.bounds):map.bounds;
 const afterDark={value:0},surface=geo(p,ix), surfMat=terrainMaterial(T,mask,landBox,afterDark,tianhouField28(T,ground,map.SPI2));
 const terrainRoot=new T.Group();terrainRoot.name='原版連續地形｜草皮與步道共用一張網格';group.add(terrainRoot);
 terrainRoot.userData.surface=surface;
 const terrainBatches=[];
 for(let j=0;j<zs.length-1;j+=28)for(let i=0;i<stride-1;i+=28){
  if(i<west&&(zs[j]>=apron.last||zs[Math.min(j+28,zs.length-1)]<=apron.first))continue;
  const id=[],g=new T.BufferGeometry(),bb=new T.Box3(),v3=new T.Vector3(),j1=Math.min(j+28,zs.length-1),i1=Math.min(i+28,stride-1);
  for(let t=j;t<=j1;t++)for(let k=i;k<=i1;k++) {
   if(i<west&&!inPass(zs[t]))continue;
   const a=t*stride+k;bb.expandByPoint(v3.fromBufferAttribute(surface.attributes.position,a));
   if(t<j1&&k<i1&&(i>=west||zs[t]<apron.last)){const b=a+1,c=a+stride;id.push(a,c,b,b,c,c+1);}
  }
  for(const [name,attr] of Object.entries(surface.attributes))g.setAttribute(name,attr);
  g.setIndex(id);g.boundingBox=bb;g.boundingSphere=bb.getBoundingSphere(new T.Sphere());
  const tile=new T.Mesh(g,surfMat);tile.name='連續地形繪製區';tile.receiveShadow=true;tile.frustumCulled=true;
  terrainRoot.add(tile);terrainBatches.push(tile);
 }
 const releaseSurface=surfMat.dispose.bind(surfMat);surfMat.dispose=()=>{surface.dispose();releaseSurface();};

 const rng=seeded(51577);const paths=[map.FPATH,map.FPATH2,map.FPATH3,map.WP1,map.WP2,map.WP3,map.WP4,map.SPI2];
 const C=x=>new T.Color(x),flat=(c,r=.84)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const treeParts={trunk:[],root:[],bough:[],canopy:[],needles:[],spray:[],brush:[],boulder:[],fern:[],grass:[],reed:[],flower:[],crag:[]};
 const add=(bucket,x,y,z,sx,sy,sz,color,rx=0,ry=0,rz=0)=>treeParts[bucket].push([x,y,z,sx,sy,sz,color,rx,ry,rz]);
 // West river ridge, expressed in metres along and across its crest.
 function westWall(x,z){
  const dx=x+23.46,dz=z+234;
  return Math.abs(.485*dx-.8745*dz)<32.5&&Math.abs(.8745*dx+.485*dz)<10.15;
 }
 // Trace the actual triangular surface at fixed drops from the crest.
 // The shaded fold in each leaf and the stem are one opaque batch.
 const ivyFaces=[];
 // (12/24 主委「就拉一條藤蔓 用貼圖貼葉子」「請依照原本的排列擺 還有顏色」): on phones every leaf hangs exactly where, as big, as turned and
 // in the colour it always had, but it is one triangle with the leaf's six folded facets in a small picture instead of six faces.
 const ivyTex=window.MZ_PHONE?(()=>{
  const N=64,px=new Uint8Array(N*N*4),K=[.42,0],E=[[0,0],[.02,-.29],[.31,-.43],[1,0],[.38,.41],[.03,.29]],L=[.53,.89,.98,.94,.69,.72];
  const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const P=[(y+.5)/N*1.08-.04,((x+.5)/N-.5)*1.38];let k=.85,on=0;
   for(let e=0;e<6;e++){const A=E[e],B=E[(e+1)%6],D=X(K,A,B),wa=X(P,B,K)/D,wb=X(P,K,A)/D,wc=1-wa-wb;
    if(wa>=0&&wb>=0&&wc>=0){on=1;k=wa*L[e]+wb*L[(e+1)%6]+wc*1.17;break;}}
   const v=k/1.2,g=Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)),o=(y*N+x)*4;
   px[o]=px[o+1]=px[o+2]=g;px[o+3]=on?255:0;
  }
  const t=new T.DataTexture(px,N,N,T.RGBAFormat);t.encoding=T.sRGBEncoding;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
 })():null;
 for(const [side,name,seed] of [[0,'西山河岸・垂藤',71684],[1,'西山背坡・垂藤',71685],[2,'西山北端・垂藤',71686],[3,'西山南端・垂藤',71687]]){
  const r=seeded(seed),verts=[],colors=[],indices=[],farIndex=[],uvs=[];
  let angle=side===1?Math.PI:0;
  const point=(u,v)=>{
   const U=(side===2?25.5:side===3?-25.5:0)+Math.cos(angle)*u+Math.sin(angle)*v;
   const V=-Math.sin(angle)*u+Math.cos(angle)*v;
   return [-23.46+.485*U+.8745*V,-234-.8745*U+.485*V];
  };
  const height=(u,v)=>ground(...point(u,v));
  function pin(u,v,y,hue,k){
   const [x,z]=point(u,v);verts.push(x,y,z);colors.push(hue.r*k,hue.g*k,hue.b*k);
   return verts.length/3-1;
  }
  const stem=C(0x435433).convertSRGBToLinear();
  const tones=[0x437950,0x628f44,0x82a949,0x488047,0x356d46,0xa2be56].map(t=>C(t).convertSRGBToLinear());
  function leaf(u,v,y,size,dir,tone){
   const a=dir*(.28+r()*.98),dx=Math.sin(a),dy=Math.cos(a),tilt=.17+r()*.3;
   if(ivyTex){
    const lum=1.2*(.93+r()*.16);
    for(const [i,j] of [[-.04,-.69],[1.04,0],[-.04,.69]]){indices.push(pin(u+size*(dx*i+dy*j),v+size*(tilt*i+.08),y+size*(dx*j-dy*i),tone,lum));uvs.push(j/1.38+.5,(i+.04)/1.08);}
    return;
   }
   const make=(i,j,b,k)=>pin(u+size*(dx*i+dy*j),v+size*(tilt*i+b),y+size*(dx*j-dy*i),tone,k);
   const c=make(.42,0,.19,1.17),lum=.86+r()*.16;
   make(0,0,0,.53);make(.02,-.29,.05,.89);make(.31,-.43,.04,.98);
   make(1,0,.1,lum);make(.38,.41,.04,.69);make(.03,.29,.05,.72);
   for(let i=1;i<=6;i++)indices.push(c,c+i,c+i%6+1);
   farIndex.push(c+1,c+3,c+5,c+3,c+4,c+5);
  }
  const count=side<2?159:40;
  for(let i=0;i<count;i++){
   if(side>=2)angle=(side===2?1:-1)*Math.PI*(i+.5)/count;
   const start=side<2?-25.5+(i+r()*.7)*.321:0;
   const q=side<2?start:angle*3.6+side+(side===3?2.77:0);
   const phase=6.28*r(),run=.27+.73*r();
   const drop=run*(3.6+13*Math.pow(.5+.5*Math.cos(q*.73+1.21*Math.sin(.47*q)),1.42)+3.4*r());
   const top=height(start,0),shade=i%6,step=.22+.13*r();
   let prev=-1;
   for(let j=0;j<=Math.ceil(drop/step)+4;j++){
    const d=Math.max(0,(j-4)*step),u=start+(.15+.016*d)*Math.sin(.91*d+phase)+.14*Math.sin(1.46*d+.47*phase);
    let v=j*.23,y=height(u,v);
    if(j>=4){
     y=Math.min(top-.09-d,height(u,.92));
     if(y<height(u,8)+.15)break;
     let l=.92,h=8;
     for(let k=0;k<10;k++){const m=(l+h)*.5;if(height(u,m)>y)l=m;else h=m;}
     v=h+.095+.08*Math.sin(phase+d)*Math.sin(phase+d);
    }
    y+=.06;
    if(!ivyTex||j%2===0){
     const m=pin(u-.031,v,y,stem,1);pin(u+.031,v,y,stem,.74);if(ivyTex)uvs.push(.5,.42,.5,.42);
     if(prev!==-1)indices.push(prev,prev+1,m,m,m+1,prev+1);prev=m;
    }
    const sz=(.46+r()*.31)*(1-.44*d/drop);
    const hue=tones[r()<.32?(r()*6|0):shade];
    leaf(u,v+.04,y,sz,j%2?1:-1,hue);
    if(j<10||r()<.24)leaf(u,v+.05,y+.06,sz*.9,j%2?-1:1,tones[(shade+1)%6]);
   }
  }
  const g=geo(verts,indices);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  if(ivyTex)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  const ivy=new T.Mesh(g,new T.MeshLambertMaterial(ivyTex?{map:ivyTex,alphaTest:.45,vertexColors:true,side:T.DoubleSide}:{vertexColors:true,side:T.DoubleSide}));
  ivy.name=name;g.computeBoundingBox();ivyFaces.push(ivy);ivy.receiveShadow=true;group.add(ivy);
  // Same vertices and leaf tips from afar, skip the folded facets and stems.
  const far=new T.BufferGeometry();
  for(const key of ['position','normal','color'])far.setAttribute(key,g.attributes[key]);
  far.setIndex(farIndex);far.boundingBox=g.boundingBox;
  ivy.userData.near=g;ivy.userData.far=ivyTex?g:far;
  const dispose=ivy.material.dispose.bind(ivy.material);
  ivy.material.dispose=()=>{(ivy.geometry===g?far:g).dispose();if(ivyTex)ivyTex.dispose();dispose();};
 }
 const treePalette=[0x548b62,0x6e9b57,0x408464,0x88ac64,0x518767,0x7da45d];
 const groveTones=[treePalette,[0x448363,0x528f65,0x3c7260,0x71a872],[0x79a459,0x86af60,0x64985d,0xa6bd6b],[0x5c906c,0x709e69,0x4b8463,0x91b46c]];
 const petalPalette=[0xe48aaa,0xe88b98,0xd7829b,0xf4adad];
 const goldPalette=[0x91562a,0xb87930,0xd3983f,0xe9b955,0xeecc72];
 function tapered(k,from,to,r,color){
  const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2],h=Math.hypot(dx,dy,dz);
  const V=new T.Vector3(dx,dy,dz).normalize(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),V));
  add(k,(from[0]+to[0])*.5,(from[1]+to[1])*.5,(from[2]+to[2])*.5,r,h,r,color,e.x,e.y,e.z);
 }
 const maple=[[0xa33420,0xcc4921,0xe76724,0xffb042],[0x902511,0xb72e19,0xd14d22,0xf47c28],[0xbc4821,0xe56e19,0xf09427,0xffcc53]];
 const ledgeMaple=[0xc73917,0x9e2716,0xe76c18,0xffb63b,0xed5215];
 const mapleTints=new Set([...maple.flat(),...ledgeMaple]);
 function tree(x,z,s,isPine,gold=false,hero=false,rnd=rng,footY=ground(x,z)){
  // Consume the original seeded sequence even for excluded planting sites.
  if(yunhu?.clear(x,z,.94)||westWall(x,z)||(Math.hypot(x-66,z+212)<41&&gradeAt(x,z)>1.05)){
   const n=isPine?17:1+5*(gold?10:hero?8:6);
   for(let i=0;i<n;i++)rnd();
   return;
  }
  const y=footY-.12,a=rnd()*TAU,h=(isPine?5.48:5.87)*s*(.91+.20*rnd()),bark=gold?0x765039:0x795143;
  const type=Math.abs(Math.floor(x*711+z*149))%29;
  const sweep=gold?.28:hero?.42:[.11,.24,.44,.33,.13][type%5];
  const breadth=hero?1.16:[.95,1.14,1.03,1.22][type%4];
  const nearSpring=Math.hypot(x-99,z+245.5)<24||(x>38&&z< -248&&closest(x,z,[map.WP1])<13);
  const blossoms=[[0xe98ca1,0xef9aaa,0xd77895,0xffc8bd],[0xedacc0,0xf5c0c1,0xe29aaa,0xffe4d8],[0xd86986,0xe18597,0xc95e82,0xf5b7b9]];

  const tones=Math.hypot(x+71.51,z+245.17)<14?blossoms[type%3]:nearSpring||Math.hypot(x-110,z+246)<19?maple[type%3]:gold?goldPalette:!isPine&&type===0&&z< -132?petalPalette:groveTones[type%4];
  add('trunk',x,y+h*.36,z,s*(isPine?.69:.89),h*.72,s*(isPine?.69:.89),bark,0,a,0);
  if(hero||gold||(x>13&&x<54&&z>-180&&z<-141)){
   for(let j=0;j<(hero||gold?6:3);j++){
    const q=a+j*2.39996,L=s*(.75+.33*Math.cos(a+j*4)),X=x+Math.cos(q)*L,Z=z+Math.sin(q)*L;
    if(closest(X,Z,paths)<1.61)continue;
    const Y=ground(X,Z);tapered('root',[x,y+.51*s,z],[X,Y+.024,Z],(.25+.035*Math.cos(j))*s,bark);
   }
  }
  if(isPine) {
   for(let i=0;i<5;i++){
    const r=s*(1.39-i*.233)*(.89+.22*rnd()),j=i*1.25+a,yp=y+h*(.46+.126*i)+(rnd()-.5)*s*.24;
    add('needles',x+.20*s*Math.sin(j),yp,z+.17*s*Math.cos(j),r,h*(.135-.001*i),r*(.88+.21*rnd()),tones[[2,0,0,1,3][i]],0,j,0);
   }
   return;
  }
  const parts=gold?10:hero?8:6, pal=tones;
  for(let i=0;i<parts;i++){
   const ang=a+i*2.39996,r=s*(i===0?.17:(.87+.55*rnd())*breadth+(i===1?sweep:.0)),
    dx=Math.cos(ang)*r+s*sweep*Math.cos(a),dz=Math.sin(ang)*r-s*sweep*Math.sin(a),
    ht=h*(i===0?.96:.63+.21*rnd()+(i===2?.085:0)),q=s*(i===0?1.32:.83+.37*rnd());
   if(i&&i<5){
    // Start at the bent trunk's centre line, even on the wide low forks.
    const t=.36+.105*i,tx=(.11*t-.137*Math.sin(6.28*t))*.89*s,tz=.36*.172*Math.sin(6*t)*.89*s;
    tapered('bough',[x+tx*Math.cos(a)+tz*Math.sin(a),y+h*.72*t,z+tz*Math.cos(a)-tx*Math.sin(a)],
     [x+dx,y+ht-.17*s,dz+z],(.34-.023*i)*s,bark);
   }
   const val=i===0?3:i>3?2:i%2;
   add('canopy',x+dx,y+ht,z+dz,q*(1.13+rnd()*.24),q*(1.02+rnd()*.24),q*1.15,pal[val],0,ang,0);
  }
 }
 const specimen=[[25.9,-149.16,1.29,0],[33.1,-151.9,1.10,1],[29.1,-158.8,1.32,0],[48.6,-163.75,1.12,1]];
 for(const [x,z,s,type] of map.TREES) if(closest(x,z,paths)>1.63&&!specimen.some(([u,v])=>Math.hypot(x-u,z-v)<3.7))tree(x,z,s,type===1);
 for(const [x,z,s] of map.WWT) if(closest(x,z,paths)>1.78)tree(x,z,s*.82,rng()<.45);
 for(let i=0;i<specimen.length;i++){const [x,z,s,type]=specimen[i];if(closest(x,z,paths)>2.2)tree(x,z,s,type===1,i===2,true);}
 for(const [x,z,k] of [[89.6,-238.1,1.48],[91.4,-233.9,1.26],[97.5,-233.4,1.02],[90.75,-254.95,1.21],[101.6,-257.1,1.23],[107.9,-248.75,1.47],[105.2,-238.35,1.05]]){
  if(ground(x,z)>.10&&!canWalk(x,z)&&closest(x,z,paths)>2.0)tree(x,z,k,false,true,true);
 }
 tree(map.GTREE[0],map.GTREE[1],2.03,false,true);
 const [gx,gz]=map.GTREE;
 const cloth=new T.Mesh(new T.CylinderGeometry(.535,.59,.52,12,1,true),flat(0xb44e36));cloth.position.set(gx,ground(gx,gz)+1.23,gz);group.add(cloth);
 const plants=[0x76a346,0x78a44c,0xa7bd58,0x487944,0x8db34a];
 await new Promise(done=>setTimeout(done,0));
 const stones=[0x879289,0x899587,0x778578,0xa39e8c,0x7c8685];
 function rock(x,z,s){const y=ground(x,z),a=rng()*TAU;add('boulder',x,y+s*.20,z,s,s*(.42+rng()*.31),s*.81,stones[Math.floor(rng()*stones.length)],rng()*.15,a,.09);
  if(rng()>.38)add('fern',x+s*.68,y+.02,z+s*.23,s*.44,s*.57,s*.49,plants[2],0,a,0);}
 for(let i=0;i<1110;i++){
  const x=blend(x0+4,143,rng()),z=blend(-271,-141,rng()),y=ground(x,z),dist=closest(x,z,paths);
  if((x>60&&x<73&&z<-207&&z>-224)||dist<1.68||y<-.32||map.springs.some(([a,b,c])=>Math.hypot(x-a,z-b)<c+.65))continue;
  const s=.24+rng()*.66,a=rng()*TAU;
  if(i%7===0)rock(x,z,s*(1.35+rng()*1.25));
  else if(i%3===0)add('fern',x,y-.015,z,s,.87*s,s,plants[i%plants.length],0,a,.09);
  else {
   add('brush',x,y+s*.32,z,s,s*.62,s*.81,plants[i%plants.length],0,a,.14);
   if(i%3!==0)add('brush',x+.39*s,y+s*.34,z+.24*s,s*.58,s*.57,s*.71,plants[(i+2)%plants.length],0,-a,-.19);
  }
 }
 // Hand-tuned verges: irregular plant colonies separated by open, readable ground.
 // Coordinates derive from existing trails, not an overlay that could split on a slope.
 for(const path of paths.slice(0,7))for(let i=1;i<path.length;i++){
  const [ax,az]=path[i-1],[bx,bz]=path[i],d=Math.hypot(bx-ax,bz-az);if(d<.08)continue;
  const ux=(bx-ax)/d,uz=(bz-az)/d;
  for(let j=0;j<d;j+=2.15){
   const along=j+rng()*.75,S=rng()<.5?-1:1,xx=ax+ux*along,zz=az+uz*along;
   const x=xx+uz*S*(1.8+rng()*3),z=zz-ux*S*(1.8+rng()*3),q=ground(x,z);
   if(q<-.28||closest(x,z,paths)<1.66||map.springs.some(([a,b,c])=>Math.hypot(x-a,z-b)<c+.7))continue;
   let H=.39+.36*rng(), tint=plants[Math.floor(rng()*plants.length)];
   for(let k=0;k<3;k++){
    const u=x+(rng()-.5)*1.2,v=z+(rng()-.5)*1.2;if(closest(u,v,paths)<1.62)continue;
    add('grass',u,ground(u,v)-.03,v,H*(.58+rng()*.63),H*(.57+rng()*.48),H*.69,tint,0,rng()*TAU,0);
   }
   if(rng()<.31)add('fern',x,q-.018,z,H*1.06,H*.91,H*1.06,tint,0,rng()*TAU,.05);
   if(rng()<.23){const t=rng()<.64?0xffe0ab:0xd1bbe0;
    for(let f=0;f<4;f++){const u=x+.51*Math.sin(f*2.4),v=z+.57*Math.cos(f*2.4);if(closest(u,v,paths)>1.7)add('flower',u,ground(u,v)-.016,v,.65+H,H+.42,.57+H,t,0,rng()*TAU,0);}
   }
  }
 }
 for(const [x,z,r] of map.springs)for(let i=0;i<31;i++){
  const a=TAU*(i+rng()*.85)/31,s=blend(.24,.81,rng()),xx=x+Math.cos(a)*r*(.91+rng()*.23),zz=z+Math.sin(a)*r*(.94+rng()*.21);if((Math.cos(a*2+.7)+.63*Math.sin(a*5-.41))<-.35)continue;
  if(closest(xx,zz,paths)<1.55)continue;
  add('reed',xx,ground(xx,zz)-.06,zz,s*.63,s,s*.65,plants[(i+2)%plants.length],0,a,0);
  if(i%5===0)rock(xx,zz,.53+rng()*.66);
 }
 function colorize(g,f){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++)c.push(...f(p.getX(i),p.getY(i),p.getZ(i)));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g;}
 function bladePatch(kind,far=false){
  const p=[],n=[],ix=[];const count=far?5:kind==='fern'?9:kind==='reed'?9:7, rows=far?2:kind==='fern'?7:4;
  for(let j=0;j<count;j++){
   const a=j*2.399963,b=Math.sin(a),c=Math.cos(a),l=.29+.24*(.5+.5*Math.sin(j*8)),h=kind==='reed'?.68+.40*(j%3)/2:kind==='fern'?.26+.19*Math.cos(j*8):.28+.37*(.5+.5*Math.cos(j*5));
   for(let i=0;i<=rows;i++){
    const t=i/rows,d=l*t*(kind==='reed'?.42:1),Y=h*(1.59*t-(kind==='fern'?.71:.58)*t*t),
     width=(kind==='fern'?(.105*Math.sin(Math.PI*t)*(.66+.34*Math.cos(9*t*TAU))) : .046*(1-t)**.7)*((i===rows)?0:1);
    const base=p.length/3;
    for(let k=-1;k<=1;k++){
     const w=k*width;p.push(b*d+c*w,Y-.47*Math.abs(w),c*d-b*w);n.push(.40+.57*t,.45+.48*t,.35+.55*t);
    }
    if(i)ix.push(base-3,base,base-2,base-2,base,base+1,base-2,base+1,base-1,base-1,base+1,base+2);
   }
  }
  const g=geo(p,ix);g.setAttribute('color',new T.Float32BufferAttribute(n,3));return g;
 }
 function slateGeometry(){const g=new T.SphereGeometry(1,9,6),v=g.attributes.position;
  for(let k=0;k<v.count;k++){const x=v.getX(k),y=v.getY(k),z=v.getZ(k),ang=Math.atan2(z,x),d=1+.147*Math.sin(3*ang+1.1)+.058*Math.cos(5*ang-4*y);
   v.setXYZ(k,x*d+.15*y,Math.max(-.46,y)*(1+.15*x)+.06*Math.sin(3*ang)*Math.max(0,y),z*d-.11*y);}
  g.computeVertexNormals();return colorize(g,(x,y,z)=>{let base=.66+.28*Math.max(0,y)+.044*Math.sin(3*x+2*z),moss=ss(.38,.89,y+.20*Math.sin(6*x)*Math.sin(5*z));return [base*(1-.18*moss),base+.023+.075*moss,base*(.97-.29*moss)];});
 }
 // One opaque, closed crown per limb. The same silhouette stays in the shadow,
 // the mirror and distant views while flowers and leaf clusters fade independently.
 // A single, seamless relief map shared by all crowns. RG store overlapping
 // leaves and blossoms. BA mark lit tips. No extra billboards or alpha pass.
 // Use one palette for the solid leaf mass and the fine silhouette.
 const leafTone30=`
  vec3 leafTone30(vec3 pigment,float lum,float mapleKind,float frost,float height){
    vec3 low=pigment*vec3(.21,.31,.45)+vec3(.004,.009,.029);
    vec3 high=mix(pigment*1.41,vec3(1.,.89,.46),.28);
    if(pigment.r>pigment.g)high=mapleKind>.5?
      mix(pigment,vec3(1.,.51,.054),.47):mix(pigment,vec3(1.,.74,.78),.49);
    if(mapleKind>.5)low=pigment*vec3(.38,.25,.17)+vec3(.024,.003,.001);
    vec3 shade=lum<.5?mix(low,pigment,lum*2.):mix(pigment,high,2.*lum-1.);
    vec3 frostTip=mix(vec3(.39,.46,.61),vec3(.626,.713,.813),clamp(lum,0.,1.));
    return mix(shade,frostTip,frost*smoothstep(-.14,.72,height));
  }
 `;
 function canopyPrint(){
  const n=256,data=new Uint8Array(n*n*4),rnd=seeded(143201);
  function stroke(ch,x,y,len,width,angle,value,curl){
   const s=Math.sin(angle),c=Math.cos(angle),r=Math.ceil(Math.max(len,width)+2);
   for(let j=Math.floor(y)-r;j<=y+r;j++)for(let i=Math.floor(x)-r;i<=x+r;i++){
    const dx=i-x,dy=j-y,u=(c*dx+s*dy)/len;
    if(Math.abs(u)>1)continue;
    const v=(-s*dx+c*dy)/width+curl*(1-u*u);
    const edge=1-u*u-v*v*(ch?1.1-.43*u:1.+.48*u*u);
    if(edge<0)continue;
    const k=((j&255)*n+(i&255))*4+ch;
    const half=ch?.91+.14*u+.08*v:(v>0?1.1:.86)+.097*u;
    const rim=Math.min(1,edge*4);
    data[k]=Math.min(255,Math.round(value*half*(.73+.27*rim)));
    data[k+2]=Math.max(0,Math.min(255,(value-135)*2.4*(.68+.32*u)*rim));
   }
  }
  for(let k=0;k<n*n;k++)data[4*k]=data[4*k+1]=64;
  for(let pass=0;pass<3;pass++){
   for(let i=0;i<68;i++){
    const x=rnd()*n,y=rnd()*n,a=rnd()*Math.PI*2,r=17-pass*3+rnd()*5;
    const tone=73+pass*34+43*rnd();
    for(let j=0;j<5;j++){
     const b=a+(j-2)*.93+.3*rnd(),q=r*(.73+.31*rnd());
     stroke(0,x+Math.cos(b)*q*.8,y+Math.sin(b)*q*.8,q,q*(.44+.26*rnd()),b,tone+41*rnd()-17,rnd()*.39-.18);
    }
   }
   for(let i=0;i<112;i++){
    const x=n*rnd(),y=n*rnd(),a=rnd()*6.28,r=11-pass*2.4+rnd()*5,tone=65+36*pass+53*rnd();
    for(let j=0;j<5;j++){
     const b=a+j*1.25664+.22*rnd();
     stroke(1,x+Math.cos(b)*r*.77,y+Math.sin(b)*r*.77,r,r*(.69+.22*rnd()),b,tone+38*rnd()-16,.04);
    }
    stroke(1,x,y,r*.34,r*.31,a,tone*.65,0);
   }
  }
  // Repeat the same rounded five-lobe outline that breaks up the outer edge.
  // Let a few smaller leaves peek through between the larger clusters.
  for(let ch=0;ch<2;ch++)for(let i=0;i<104;i++){
   const x=rnd()*n,y=rnd()*n,a=rnd()*Math.PI*2,r=11+12*rnd();
   const value=86+110*rnd(),c=Math.cos(a),s=Math.sin(a);
   for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
    const u=(c*(k-x)+s*(j-y))/r,v=(c*(j-y)-s*(k-x))/r*1.16;
    const d=Math.min(u*u+v*v+.093,(u+.48)**2+(v-.09)**2,(u-.46)**2+(v-.19)**2,
      (u+.38)**2+(v+.4)**2+.045,(u-.25)**2+(v+.38)**2,(u+.08)**2+(v-.49)**2);
    if(d>.188)continue;
    const idx=4*((j&255)*n+(k&255))+ch;
    const col=value*(.96+.135*v+.056*u-.067*d);
    data[idx]=col;data[idx+2]=Math.max(0,(col-126)*1.83);
   }
  }
  // B stores a periodic field of five-lobed maple leaves. The old broadleaf
  // highlight is derived from R, freeing this channel without a second texture.
  for(let k=2;k<data.length;k+=4)data[k]=64;
  for(let i=0;i<162;i++){
   const x=rnd()*n,y=rnd()*n,r=14+11*rnd(),a=rnd()*Math.PI*2;
   const c=Math.cos(a),s=Math.sin(a),tone=89+120*rnd();
   for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
    const u=(c*(k-x)+s*(j-y))/r,v=1.07*(c*(j-y)-s*(k-x))/r;
    const t=Math.atan2(u,v),d=Math.hypot(u,v);
    if(d>.37+.49*Math.max(0,Math.cos(5*t))**2+.06*Math.cos(10*t))continue;
    data[4*((j&255)*n+(k&255))+2]=tone*(.97+.15*v-.07*d*d)+(u>0?7:-7);
   }
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
  tex.name='北岸｜葉叢、楓葉與櫻瓣';tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
 }
 const print=canopyPrint();
 function dressCrown(material,mixed=false,bush=false){
  const treeCore=!bush&&!mixed;
  material.customProgramCacheKey=()=>bush?'shrub30':mixed?'spring-petal30':'forest-leaf30';
  material.userData.crownPrint=true;
  material.onBeforeCompile=h=>{
   h.uniforms.leafPaint={value:print};h.uniforms.crownNight=afterDark;
   const coreVary=treeCore?'varying vec4 crown30;\n':'';
   const varying=coreVary+'varying vec4 printPoint;varying vec3 printWeight;\n';
   h.vertexShader=varying+(treeCore?'attribute float isMaple30;\n':'')+(mixed?'attribute float petalMode;\n':'')+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 pos18=position,n18=normal;
    float floral=0.;
    #ifdef USE_INSTANCING
     pos18=(instanceMatrix*vec4(position,1.)).xyz;
     n18=normalize(mat3(instanceMatrix)*normal);
    #endif
    #ifdef USE_INSTANCING_COLOR
     floral=step(instanceColor.g*1.15,instanceColor.r)*step(instanceColor.g*.87,instanceColor.b)*step(.32*instanceColor.r,instanceColor.b);
    #endif
    ${mixed?'floral=petalMode;':''}
    vec3 w18=n18*n18;w18*=w18;w18*=w18;
    printWeight=w18/max(.001,dot(w18,vec3(1.)));
    float freq=mix(.269,.205,step(.5,floral));
    #ifdef USE_INSTANCING
     if(length(instanceMatrix[0].xyz)<1.08)freq=max(freq,.79);
    #endif
    ${bush?'freq=1.47;':''}
    printPoint=vec4(pos18*freq,floral);
    ${treeCore?`
    crown30=vec4(instanceColor,position.y);
    if(isMaple30>.5){
     printPoint=vec4(position*.42+instanceMatrix[3].xyz*.24,2.);
     vec3 axis=normal*normal;axis*=axis;axis*=axis;
     printWeight=axis/max(.001,dot(axis,vec3(1.)));
    }`:''}
   `);
   h.fragmentShader=varying+'uniform sampler2D leafPaint;uniform float crownNight;\n'+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p18=printPoint.xyz;
    vec4 ink=texture2D(leafPaint,p18.zy+vec2(.25,.48))*printWeight.x
            +texture2D(leafPaint,p18.xz+vec2(.61,.17))*printWeight.y
            +texture2D(leafPaint,p18.xy)*printWeight.z;
    vec2 paint=mix(vec2(ink.r,max(0.,(ink.r-.494)*1.83)),ink.ga,step(.5,printPoint.w));
    paint.x=smoothstep(.14,.96,paint.x);
    float core=step(-.5,printPoint.w);
    vec3 leafLight=mix(vec3(.112,.108,.028),vec3(.24,.118,.11),step(.5,printPoint.w));
    // The solid centre already receives moonlight through the standard material.
    // Attenuate the baked leaf highlights too, leaving mixed trunk vertices alone.
    vec3 inner=diffuseColor.rgb*(.25+1.07*paint.x)+paint.y*leafLight*(1.-.78*crownNight);
    inner*=mix(vec3(1.),vec3(.52,.64,.80),crownNight);
    ${bush?'inner=mix(diffuseColor.rgb,inner,.46);':''}
    diffuseColor.rgb=mix(diffuseColor.rgb,inner,core);
   `);
   if(treeCore||mixed){
    h.uniforms.frost30=snow27;h.uniforms.haze31=haze31;
    h.fragmentShader=leafTone30+'uniform float haze31,frost30;\n'+h.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
     if(printPoint.w>1.5){
      ${mixed?`vec3 shade30=vColor.rgb*(.50+ink.b);`:`
      float light30=clamp(.48+.445*crown30.w+1.04*(ink.b-.51),0.,1.);
      vec3 shade30=leafTone30(crown30.rgb,light30,1.,frost30,crown30.w);`}
      shade30*=mix(vec3(1.),vec3(.25,.36,.59),crownNight)*.94;
      vec3 haze30=mix(vec3(.39,.64,.79),vec3(.032,.06,.18),crownNight);
      gl_FragColor=linearToOutputTexel(vec4(mix(shade30,haze30,haze31*smoothstep(42.,156.,vViewPosition.z)),1.));
     }`);
   }
  };
 }
 function crownBody(){
  const points=[],idx=[],n=8;
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
   const a=TAU*i/n+.18*j,r=[.55,.868,.64][j]*(1+.126*Math.sin(3*a+j)+.048*Math.cos(5*a-j));
   points.push(Math.cos(a)*r,[-.58,-.11,.46][j]+.105*Math.sin(5*a+2*j),Math.sin(a)*r);
   const k=j*n+i,l=j*n+(i+1)%n;
   if(j)idx.push(k-n,k,l,l,l-n,k-n);
   if(j===2)idx.push(k,3*n,l,i,(i+1)%n,3*n+1);
  }
  points.push(.16,.77,.03,-.18,-.76,.07);
  return colorize(geo(points,idx),(x,y,z)=>{
   const f=.78+.33*y+.103*Math.sin(x*6+y*4+z*5);
   return [f*(.98+.26*y),f,f*(1.07-.41*y)];
  });
 }
 function fork(){
  const g=new T.CylinderGeometry(.19,.66,1,6,3,true),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const t=p.getY(i)+.5;p.setX(i,p.getX(i)+.48*Math.sin(t*3.142));p.setZ(i,p.getZ(i)-.25*Math.sin(t*6.28));
  }
  g.computeVertexNormals();return colorize(g,(x,y)=>[.72+.13*y,.70+.16*y,.65+.17*y]);
 }
 function bloom(distant=false){
  const p=[],ix=[],cs=[];
  const tri=(A,B,C,ar)=>{let k=p.length/3;p.push(...A,...B,...C);ix.push(k,k+1,k+2);cs.push(...ar,...ar,...ar);};
  for(let j=0;j<5;j++){const a=j*TAU/5,bb=(r,b,h)=>[r*Math.sin(a+b),h,r*Math.cos(a+b)];
   if(distant){
    tri([0,.318,0],bb(.124,-.45,.35),bb(.124,.45,.35),[.96,.89,.81]);continue;
   }
   tri(bb(.034,-.42,.316),bb(.111,-.46,.347),bb(.139,0,.357),[.94,.89,.84]);
   tri(bb(.034,-.42,.316),bb(.139,0,.357),bb(.111,.46,.347),[.87,.78,.68]);
   tri(bb(.034,-.42,.316),bb(.111,.46,.347),bb(.034,.42,.316),[.93,.86,.77]);
   tri([0,.334,0],bb(.044,-.63,.326),bb(.044,.63,.326),[1,.64,.27]);
  }
  for(let j=0;j<3;j++){const a=j*TAU/3,A=[.017*Math.cos(a),0,.017*Math.sin(a)],B=[.014*Math.cos(a+TAU/3),0,.014*Math.sin(a+TAU/3)],C=[0,.334,0];
   tri(A,B,C,[.28,.49,.18]);if(distant)continue;
   tri([0,.115,0],[.065*Math.cos(a-.34),.181,.065*Math.sin(a-.34)],[.11*Math.cos(a),.195,.11*Math.sin(a)],[.36,.57,.22]);
   tri([0,.115,0],[.11*Math.cos(a),.195,.11*Math.sin(a)],[.065*Math.cos(a+.34),.17,.065*Math.sin(a+.34)],[.36,.57,.22]);
  }
  const g=geo(p,ix);g.setAttribute('color',new T.Float32BufferAttribute(cs,3));return g;
 }
 // Low, loose foreground plant colonies frame the first switch in the path;
 // the historic walk mask and elevations remain authoritative.
 for(const [x,z,s] of [[24.76,-145.94,1.05],[29.65,-147.74,.99],[26.18,-151.92,.89],[35.29,-151.98,1.02],[31.15,-157.79,1.1],[37.49,-157.56,1.20],[42.33,-153.14,.91],[43.2,-161.84,1.07]]){
  const q=ground(x,z);if(q<-.23||closest(x,z,paths)<1.85)continue;
  rock(x,z,.62*s);
  for(let j=0;j<22;j++){const a=j*2.399963,r=.38+.23*Math.sqrt(j),u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
   if(closest(u,v,paths)<1.64)continue;const y=ground(u,v)-.018,c=plants[j%plants.length];
   if(j%5===0)add('fern',u,y,v,s*(.59+.08*j/5),s*.79,s*.71,c,0,a,0);
   else if(j%4===2)add('flower',u,y,v,s*.63,s*.72,s*.65,j%2?0xffda93:0xffe5be,0,a,0);
   else add('grass',u,y,v,s*.57,s*.65,s*.65,c,0,a,0);
  }
 }

 // V24 places groups between the hairpins, not all on an empty hill shelf.
 const slopeRng=seeded(23819);
 const slopeGroups=[
 [54,-181,5,6,1],[46,-190,7,9,1],[40,-207,5,8,0],[43,-222,7,8,1],
 [48,-233,7,9,1],[57,-238,6,8,0],[67,-229,3.3,6,0],[77,-233,5,7,1],
 [87,-231,5,9,0],[93,-216,4.9,7,1],[97,-204,4.7,7,1],[89,-196,5,8,0],
 [79,-187,5.4,7,1],[78,-201,4.6,8,0],[51,-208,3.8,7,0],[63,-197,3.8,5,1],
 [67,-185,4,6,0],[58,-226,3.2,5,1],[101,-195,3.1,4,0]
 ];
 for(const [cx,cz,rad,amount,type] of slopeGroups)for(let j=0;j<amount;j++){
  const a=j*2.39996+slopeRng()*.36,r=rad*Math.sqrt((j+.42)/amount);
  const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=ground(x,z);
  const slope=Math.hypot(ground(x+.65,z)-ground(x-.65,z),ground(x,z+.65)-ground(x,z-.65))/1.3;
  if(y<1.5||closest(x,z,paths)<2.55||slope>1.16||Math.hypot(x-66,z+212)<8.7)continue;
  const k=.63+slopeRng()*.36;
  tree(x,z,k,type===1,j===0&&type===0&&!((cx+cz)%4),j===0&&type===0);
  for(let q=0;q<5;q++){const b=q*2.39996+a,d=.46+1.28*slopeRng(),X=x+d*Math.cos(b),Z=z+d*Math.sin(b),Y=ground(X,Z);
   if(closest(X,Z,paths)<1.67)continue;
   add(q===0?'fern':q===2?'brush':'grass',X,Y-.02,Z,.43+k*.29,.43+k*.23,.43+k*.23,plants[(j+q)%plants.length],0,b,0);
   if(q===3&&j%3===0)add('flower',X,Y-.01,Z,.62,.66,.64,[0xf1c481,0xd6b7ea,0xf4e1b0][Math.floor(slopeRng()*3)],0,b,0);
  }
 }
 // Broad strata with different silhouettes, buried roots, and gaps for moss.
 const exposures=[[56,-185,2.4,4],[50,-194,3.3,3],[41,-211,2.2,2],[48,-225,3.8,5],[57,-230,3.3,3],[75,-231,3.2,4],
 [87,-218,3.1,3],[91,-207,2.8,2],[86,-194,2.9,4],[76,-190,2.4,3],[71,-199,3,3],[54,-214,2.2,2],[59,-221,1.7,2]];
 for(const [cx,cz,r,n] of exposures)for(let j=0;j<n;j++){
  const a=Math.atan2(cx-66,cz+212),b=a+j*2.39996,X=cx+Math.cos(b)*r*.54,Z=cz+Math.sin(b)*r*.49,Y=ground(X,Z);
  if(Y<2.4||closest(X,Z,paths)<2.2||canWalk(X,Z))continue;
  const h=r*(.46+slopeRng()*.28),w=r*(.39+slopeRng()*.28),d=r*.65;
  add('crag',X,Y-h*.41,Z,w,h,d,[0x6a7565,0x929785,0x788677][(j+(r*10|0))%3],.14*Math.cos(b),a+.55,.24*Math.sin(b));
 }
 // Low rock-side colonies physically rooted to the contour, avoiding trail.
 for(const [cx,cz,r] of [[51,-187,5],[58,-188,4.5],[57,-203,4.8],[62,-193,4.0],[69,-199,3.5],[75,-189,4],[80,-195,5.7],[44,-205,4.4],[92,-212,4.5],[62,-224,3]]){
  for(let j=0;j<12;j++){const a=j*2.39996,r0=r*Math.sqrt(j/12),X=cx+Math.cos(a)*r0,Z=cz+Math.sin(a)*r0,Y=ground(X,Z);
   if(Y<3.2||canWalk(X,Z)||closest(X,Z,paths)<2.15)continue;
   const k=.35+slopeRng()*.61;
   add(j%4?'brush':'fern',X,Y-.04,Z,k,k*.69,k*.89,plants[(j+4)%plants.length],0,a,.12*Math.sin(a));
   if(j%5===0)add('flower',X+.221,Y+.019,Z-.093,.59,.69,.58,0xd6b7e6,0,a);
  }
 }
 // Split faces and colonies share a bedding direction. Keep the tread clear.
 const wild=seeded(7209);
 for(let i=0;i<180;i++){
  const a=TAU*wild(),r=11+wild()*28,x=66+r*Math.cos(a),z=-212+r*Math.sin(a);
  const y=ground(x,z),d=closest(x,z,paths);
  if(y<1||d<1.7||d>6.8||Math.hypot(x-99,z+245.5)<13)continue;
  const slope=Math.hypot(ground(x+.4,z)-ground(x-.4,z),ground(x,z+.4)-ground(x,z-.4))/.8;
  const turn=.45+.38*Math.sin(x*.19+z*.08),s=Math.min(d-1.51,.32+wild()*1.5);
  if(slope>1.05&&s>.5&&!canWalk(x,z)){
   for(let j=0;j<2;j++)add('crag',x,y+s*(.29*j-.21),z,s*(1-.22*j),s*(.52-.21*j),s*.64,
    [0x797654,0x7b8063,0x555c4c,0x9e906f][i%4],.08,turn,.11);
  }
  if(slope>2.1)continue;

  for(let j=0;j<6;j++){
   const t=turn+2.4*j,b=.35+.21*Math.sqrt(j),u=x+b*Math.cos(t),v=z+b*Math.sin(t);
   if(closest(u,v,paths)<1.54)continue;
   const g=ground(u,v),k=.47+wild()*.71;

   if(j<2&&i%8===0)add('flower',u,g-.014,v,k*.75,k,k*.75,[0xffcc67,0xffedd6,0xe3b9ee][i%3],0,t);
  }
 }
 // Broken verge on the first bend.
 for(let i=0;i<34;i++){
  const x=67+i*.51,z=-172-(x-66)*.08-(x-66)**2*.013-2.1-wild()*.91;
  const y=ground(x,z),k=.29+wild()*.65;
  if(closest(x,z,paths)<1.74)continue;
  if(i%7<3&&wild()>.24)add('crag',x,y-.13,z,k,k*.68,k*.62,0x8a8664,.14,.35,.12);
  for(let j=0;j<5;j++){
   const u=x+wild()-.5,v=z+wild()*.74;
   if(closest(u,v,paths)<1.46)continue;
   if(j===1&&i%3===0)add('flower',u,ground(u,v)-.025,v,.65,k,.65,0xffdb81,0,j);
  }
 }
 // Keep old tree sites, separately seed maple groves.
 const mapleSeed=seeded(278301);
 const mapleRows=[[86.1,-256.4,1.12],[89,-261.8,1.43],[94.3,-259.3,1.19],[98.7,-259.8,1.38],
  [102.6,-262.6,1.28],[95.8,-264.2,1.55],[82,-254.8,.87],[88.4,-242.3,.76],[95,-236.3,1.03],
  [102.6,-232.5,1.19],[106.7,-229.3,1.34],[93,-231.1,1.25],[109.3,-257.8,.86]];
 for(const [x,z,h] of mapleRows)tree(x,z,h,false,false,false,mapleSeed);
 // Stagger the rows across the last bend, keeping the lamp line open.
 await new Promise(done=>setTimeout(done,0));
 const trailSeed=seeded(270451);
 for(const [x,z,h] of [
  [30,-254,.94],[35,-258,1.29],[39,-255,.89],[43,-247,1.14],[45,-261,1.37],
  [47,-257.8,1.06],[51,-249,1.21],[52,-263,1.08],[55,-259.4,1.33],
  [58,-251,.97],[59.7,-265.1,1.42],[62,-260.7,.96],[65,-251.5,1.22],
  [66.5,-263.9,1.17],[68.9,-258.9,1.22],[71,-250.9,.91],[73,-263,1.29],
  [75.8,-259,1.1],[77,-249.8,1.07],[79.8,-261.8,1.37],[80,-256.5,.84],
  [82.8,-247.6,1.16],[84.6,-264.9,1.08],[87.3,-246,.92]]){
   if(closest(x,z,paths)<3.15||treeParts.trunk.some(t=>Math.hypot(t[0]-x,t[2]-z)<3.1))continue;
   const y=ground(x,z);
   if(y<-.05||Math.abs(ground(x,z+.6)-ground(x,z-.6))>1.1)continue;
   tree(x,z,h,false,false,false,trailSeed);
 }
 // Root the ridge trees in the exposed caps instead of the buried heightfield.
 for(const [x,z,h,footY] of [[119,-251,.63,35.35],[121,-252,.74,36.5],[123,-250,.42,37.3],[118,-241,.71],[120,-239,.61,35.8],[114,-233,.76,15.43],[116.6,-260.9,.48,19.18],[114,-260,.67,19.31],[106,-261,.63],[117.5,-229.4,.56,14.8],[107,-231,.72]]){
  if(closest(x,z,paths)>1.9){
   if(ground(x,z)<15){for(let i=0;i<17;i++)rng();tree(x,z,h,false,false,false,mapleSeed,footY);}
   else tree(x,z,h,true,false,false,rng,footY);
  }
 }
 const foxSeed=seeded(17183);
 for(const [x,z,h] of [[-76,-243.5,1.3],[-77.9,-248.5,1.43],[-73,-250,1.31],[-68,-249.5,1.6],[-65,-245.7,1.32],[-65.9,-241,1.08],[-74.8,-237.7,1.03],[-63.2,-236.3,1.24]])
   tree(x,z,h,false,false,false,foxSeed);
 const shadePine=seeded(178415);
 /* 崖邊的松：整根連續的枝幹（12/25 21:08 主委「樹斷很多塊 沒接合上」） */
 const cliffP=[],cliffC=[],cliffI=[];
 function cliffLimb(P,color,n=7,sub=4){
  const N=(P.length-1)*sub,cv=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p[0],p[1],p[2]))),k0=cliffP.length/3,tone=new T.Color(color).convertSRGBToLinear();let e=new T.Vector3(1,0,0);
  for(let j=0;j<=N+1;j++){
   const t=Math.min(1,j/N),g=Math.min(P.length-2,Math.floor(t*(P.length-1))),d=cv.getTangent(t).normalize(),o=cv.getPoint(t);let r=P[g][3]+(P[g+1][3]-P[g][3])*(t*(P.length-1)-g);
   if(!j&&Math.abs(d.x)>.9)e.set(0,0,1);
   const f=d.clone().cross(e).normalize();e=f.clone().cross(d).normalize();if(j>N){o.addScaledVector(d,r*.6);r*=.05;}
   for(let i=0;i<n;i++){const a=TAU*i/n,k=k0+j*n+i,l=k0+j*n+(i+1)%n,b=.66+.14*t;
    cliffP.push(...o.clone().addScaledVector(e,r*Math.cos(a)).addScaledVector(f,r*Math.sin(a)).toArray());cliffC.push(tone.r*b,tone.g*b,tone.b*b);
    if(j)cliffI.push(k-n,l-n,k,l-n,l,k);}
  }
 }
 for(const [x,y,z,s,dir] of [[112,9,-252,1.18,-1],[111,4,-241,.91,1],[116,23,-251.9,.92,-1],[116,17,-240,1.07,1],[114,14,-257,1.31,-1],[109,2,-240.8,.79,1],[114,6,-236,1.24,1],[119,32,-251,.72,-1]]){
  const foot=[x+2.2,y-.81,z],elbow=[x-1.7*s,y+.16,z+dir*.59],tip=[x-2.45*s,y+1.52*s,z+dir*1.25];
  cliffLimb([[...foot,.36*s],[...elbow,.24*s],[...tip,.08*s]],0x514430);
  for(let j=0;j<5;j++){
   const a=2.4*j,X=tip[0]+Math.cos(a)*s*1.29,Y=tip[1]+s*(j===0?.8:shadePine()*.59),Z=tip[2]+Math.sin(a)*s*1.62;
   cliffLimb([[...elbow,.13*s],[elbow[0]+(X-elbow[0])*.5,elbow[1]+(Y-elbow[1])*.62,elbow[2]+(Z-elbow[2])*.5,.08*s],[X,Y,Z,.03*s]],0x473b31,5,3);
   add('spray',X,Y,Z,1.65*s,(.61+.41*shadePine())*s,1.22*s,(y<18?ledgeMaple:[0x58704a,0x2e5341,0x49663e,0x648054,0x445b37])[j],.04,a,.09);
  }
 }
 paths.push(...map.springTrail);
 for(const k of ['brush','boulder','fern','flower','reed'])treeParts[k]=treeParts[k].filter(([x,,z])=>closest(x,z,[map.WP1,...map.springTrail])>1.57);
 // Rounded leaf cushions. Both distances share the lobes and silhouette.
 function shrub(fine){
  const P=[],I=[],C=[],R=seeded(43199);
  function pt(x,y,z,l){
   P.push(x,y,z);C.push(l*(.84+.21*y),l,l*(1.14-.38*y));
   return P.length/3-1;
  }
  for(const [x,z,rx,rz,h] of [[-.09,-.12,.58,.5,.75],[-.46,.14,.38,.33,.43],[.394,.08,.43,.411,.51],[.032,.326,.33,.31,.32]]){
   const n=9,b=P.length/3;
   for(let j=0;j<4;j++)for(let i=0;i<n;i++){
    const a=i*TAU/n+.17*j+x,r=[.71,1,.76,.38][j]*(1+.064*Math.cos(3*a+z));
    pt(x+rx*r*Math.cos(a),[-.32,.26*h,.71*h,.948*h][j]+.019*Math.sin(4*a),z+rz*r*Math.sin(a),[.23,.49,.85,1.06][j]+.06*R());
    const q=b+j*n+i,l=b+j*n+(i+1)%n;
    if(j)I.push(q-n,q,l,l,l-n,q-n);
    if(j===3)I.push(q,b+4*n,l);
   }
   pt(x,h,z,1.14);
  }
  // Short rounded tips following the surface, with no exposed twig cards.
  if(fine)for(const [x,z,rx,rz,h] of [[-.09,-.12,.58,.5,.75],[-.46,.14,.38,.33,.43],[.394,.08,.43,.411,.51],[.032,.326,.33,.31,.32]]){
   for(let j=0;j<Math.round(54*h);j++){
    const a=j*2.4+x,t=.14+.83*R(),rad=Math.sqrt(1-t*t),s=.073+.039*R(),dx=Math.cos(a),dz=Math.sin(a);
    const u=x+rx*rad*dx,v=z+rz*rad*dz,y=h*(.23+.74*t);
    const l=.41+.72*t+R()*.14,b=pt(u-.03*dx,y-.038,v-.03*dz,l*.67);
    for(const [f,w,r] of [[.32,-.55,.8],[.81,-.44,1],[1,0,1.1],[.82,.42,1],[.31,.54,.88]])
     pt(u+s*(dx*f-w*dz),y+s*(.74*f+.19*w),v+s*(dz*f+w*dx),l*r);
    I.push(b,b+1,b+2,b,b+2,b+3,b,b+3,b+4,b,b+4,b+5);
   }
  }
  const g=geo(P,I);g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  const N=g.attributes.normal;
  for(let i=0;i<N.count;i++){
   const k=i*3,v=new T.Vector3(P[k],.14+P[k+1],P[k+2]).normalize();
   N.setXYZ(i,v.x,v.y,v.z);
  }
  return g;
 }
 // The low field is dry ground, outside the river mesh and spring shore.
 const field=seeded(21713);
 for(const [x,z,s] of [[42,-276,.96],[47,-281,1.23],[52,-278,.83],[59,-288,1.41],[64,-285,1.08],
 [70,-278,.85],[72,-282,1.27],[77,-279,.98],[84,-272,1.08],[87,-270,.81],[92,-277,1.23],
 [96,-274,.79],[101,-278,.86],[70,-267,.85],[79,-265,.96],[84,-265,.82]]){
  tree(x,z,s,field()>.54,false,false,field);
 }
 const undergrowth=[0x477f57,0x628945,0x77984f,0x578961,0x8da656,0x427453];
 for(const [x,z,r] of [[51,-262,3.7],[60,-269,5.1],[64,-261,2.3],[70,-263,2.2],[76,-266,3.3],[81,-262,2.5],[89,-267,3.9],[96,-269,4.3],[64,-277,3.6],[55,-275,5.3],[78,-276,4.2],[86,-278,3.7]]){
  for(let j=0;j<15;j++){
   const a=j*2.4+.41*field(),u=x+Math.cos(a)*Math.sqrt(j/20)*r,v=z+Math.sin(a)*r*.65*Math.sqrt(j/20);
   const h=ground(u,v),s=.36+.61*field(),c=undergrowth[Math.floor(6*field())];
   if(closest(u,v,paths)<1.97)continue;
   if(j<5)add('brush',u,h,v,s,s*.9,s*.89,c,0,a,0);
   else if(j<8)add('fern',u,h-.026,v,s,s*.9,s,c,0,a);
   else add('flower',u,h-.018,v,.53,s*.78+.22,.53,[0xffefc0,0xfff3d5,0xe1bbdd,0xcfc0fa][j%4],0,a);
  }
 }
 function gradeAt(x,z){return Math.hypot(ground(x+.3,z)-ground(x-.3,z),ground(x,z+.3)-ground(x,z-.3))/.6;}
 for(const key of ['boulder','crag','brush','fern','grass','flower']){
  treeParts[key]=treeParts[key].filter(([x,,z])=>!westWall(x,z)&&
    (Math.hypot(x-66,z+212)>42||gradeAt(x,z)<(key==='crag'||key==='boulder'?.81:1.37)));
 }
 treeParts.boulder=treeParts.boulder.filter(([x,,z,s])=>Math.abs(x+23)>8||Math.abs(z+194.25-.25*(x+23))>1.41+s);
 const shrubs26=[];
 for(const b of treeParts.brush){
  const [x,,z,s]=b;
  if(gradeAt(x,z)>.66||s<.42||closest(x,z,paths)<1.87||ground(x,z)<-.025)continue;
  if(shrubs26.some(([u,,v,t])=>Math.hypot(x-u,z-v)<.82*(s+t)))continue;
  if(field()<.39)continue;
  const col=undergrowth[Math.floor(field()*undergrowth.length)];
  const size=.34+.78*s,a=TAU*field();
  shrubs26.push([x,ground(x,z),z,size,size*(.74+.34*field()),size*.89,col,0,a,0]);
  if(field()<.48)continue;
  const u=x+Math.cos(a)*size*.91,v=z-Math.sin(a)*size*.91;
  if(gradeAt(u,v)<.53&&ground(u,v)>-.02&&closest(u,v,paths)>1.9&&!westWall(u,v))
   shrubs26.push([u,ground(u,v),v,size*.69,size*.51,size*.62,col,0,a+1.36,0]);
 }
 treeParts.brush=shrubs26;
 // Town: use the same tapered branches, printed crowns and leaf batches.
 const townTrees=[];
 if(options.combined){
  const rnd=seeded(27102);
  for(const x of [57.8,66.2])for(const z of [-71.4,-68.6,-65.8])townTrees.push([x,z,.68+.058*rnd()]);
  for(const x of [23,35])for(const z of [-49,-54,-59])townTrees.push([x,z,.79+.11*rnd()]);
  for(const [x,z] of [[19,-56],[20,-66],[38,-55],[43,-61],[37,-62],[3.6,-84.2],[3.6,-89.8],
    [6,-122],[20,-122],[-4,-122],[65,-118.6],[33.6,-118.6],[59.7,-93.9]]){
    townTrees.push([x,z,.79+.23*rnd()]);
  }
  for(const [x,z,h] of townTrees)tree(x,z,h,false,false,false,rnd,0);
  // The food court's centre: one big tree of the forest's own kind while the Christmas tree is away (XMASON in index.html).
  if(window.MZ_XMASOFF){townTrees.push([47.2,-93.4,1.7]);tree(47.2,-93.4,1.7,false,false,true,seeded(4793),0);}
  const bankRng28=seeded(2871);
  for(const [x,z,h] of [[137.4,-51,.83],[145,-54,.93],[144,-66,1.11],[154,-61,.84],[160,-68,.97],[156,-82,.91],[156,-86,.68],[149,-92,.87],[138,-84,.76],[137.2,-91,.74],[151,-97,.89],[142,-107,.95],[144,-109,.68],[159,-108,.85],[177,-93,1.04],[176,-105,.94],[152,-119,1],[177,-121,.82],[144,-121,.77]]){
   tree(x,z,h,false,false,false,bankRng28,0);
  }
 }
 // Submerged slate in pockets, using the existing forest boulder instances.
 // A local seed leaves the tree layout and every other water body untouched.
 for(const [x,z,r,kind,y] of map.springs){
  if(kind==='g')continue;
  let seed=19831+x;
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const colours=[0x485958,0x637369,0x938c79,0x697577,0xa49882];
  for(const [a,scale] of [[.46,.88],[1.93,.59],[2.66,1.06],[4.29,.79],[5.49,.67]]){
   const angle=a+(x>60?.82:0);
   for(let i=0;i<13;i++){
    const u=angle+(next()-.5)*.54,d=r*(.52+.42*next());
    const px=x+d*Math.cos(u),pz=z+d*Math.sin(u),floor=ground(px,pz);
    if(y-floor<.105)continue;
    const size=scale*(i<2?.24+.12*next():.044+.124*next());
    const h=Math.min(size*.56,(y-floor)*.66);
    add('boulder',px,floor+.05*h,pz,size,h,size*(.55+.32*next()),colours[Math.floor(next()*5)],0,next()*6.28,0);
   }
  }
 }
 // Remove props after placement, preserving the seeded layout elsewhere.
 if(yunhu)for(const k of ['brush','boulder','flower','fern','reed','crag'])
  treeParts[k]=treeParts[k].filter(([x,,z,s])=>!yunhu.clear(x,z,Math.min(1.25,s*.8)));
 // The west pass reuses this forest's crowns, seasonal materials and LOD.

 if(apron){
  const slopeRand=seeded(17946);
  apron.plant((x,z,s,y)=>tree(x,z,s,false,false,false,slopeRand,y),
   (x,z,s,y,i)=>add('brush',x,y,z,s,s*.85,s*.92,undergrowth[i%undergrowth.length],0,i*2.4),ground);
 }
 const crown=crownBody();
 const shapes={trunk:barkV24(T,.15,.36,1,.11,.6),bough:fork(),root:colorize(new T.CylinderGeometry(.12,1.04,1,8,3),(_,y)=>[.69-.17*y,.64-.17*y,.57-.15*y]),canopy:crown,needles:crown,brush:shrub(true),
  boulder:slateGeometry(),fern:bladePatch('fern'),grass:bladePatch('grass'),reed:bladePatch('reed'),
  flower:bloom(),crag:colorize(new T.DodecahedronGeometry(1,0),(x,y,z)=>{const a=.68+.21*y+.063*Math.sin(4*x-1.8*z);return [a*.95,a*(1.01+.079*Math.max(0,y)),a*.91];})};
 shapes.spray=crown;
 const lowParts={grass:bladePatch('grass',true),reed:bladePatch('reed',true),fern:bladePatch('fern',true),brush:shrub(false)};
 const forestTiles=new Map(),temp=new T.Object3D(),crownViews=[];
 // Share vertices and indices. Only the species byte is local to each batch.
 function crownView(chunk){
  const g=new T.BufferGeometry();
  g.setIndex(crown.index);
  for(const [name,attr] of Object.entries(crown.attributes))g.setAttribute(name,attr);
  g.setAttribute('isMaple30',new T.InstancedBufferAttribute(Uint8Array.from(chunk,p=>mapleTints.has(p[6])?1:0),1));
  crownViews.push(g);return g;
 }
 for(const [k,v] of Object.entries(treeParts)){
  if(!v.length||k==='grass')continue;
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,vertexColors:true,side:['grass','fern','reed','canopy','brush','needles','flower','turfTips'].includes(k)?T.DoubleSide:T.FrontSide}),buckets=new Map();
  if(['canopy','needles','spray','brush'].includes(k))dressCrown(mat,false,k==='brush');
  for(const p of v){const gx=Math.floor(p[0]/28),gz=Math.floor(p[2]/28),key=gx+':'+gz;
   if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(p);
   if(!forestTiles.has(key)){const root=new T.Group();root.name='森林植被視距區';group.add(root);forestTiles.set(key,{root,x:gx*28+14,z:gz*28+14});}
  }
  for(const [key,chunk] of buckets) {
   const shape=shapes[k]===crown?crownView(chunk):shapes[k];
   const inst=new T.InstancedMesh(shape,mat,chunk.length);inst.name='森林植被・'+k;inst.userData.kind=k;inst.userData.near=shape;inst.userData.degraded=false;
   const b=new T.Box3();
   for(let i=0;i<chunk.length;i++){const [x,y,z,sx,sy,sz,c,rx,ry,rz]=chunk[i];temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(sx,sy,sz);temp.updateMatrix();inst.setMatrixAt(i,temp.matrix);inst.setColorAt(i,C(c).convertSRGBToLinear());const r=Math.max(sx,sy,sz)+.5;b.expandByPoint(new T.Vector3(x-r,y-r,z-r));b.expandByPoint(new T.Vector3(x+r,y+r,z+r));}
   inst.userData.bounds=b;inst.userData.sphere=b.getBoundingSphere(new T.Sphere());inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;
   inst.frustumCulled=false;inst.receiveShadow=true;inst.castShadow=k==='trunk'||k==='canopy'||k==='needles'||k==='crag';forestTiles.get(key).root.add(inst);
  }
 }
 {const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cliffP,3));cg.setAttribute('color',new T.Float32BufferAttribute(cliffC,3));cg.setIndex(cliffI);cg.computeVertexNormals();
  const cm=new T.Mesh(cg,new T.MeshStandardMaterial({color:0xffffff,roughness:.94,vertexColors:true}));cm.name='崖松・枝幹';cm.receiveShadow=true;group.add(cm);}
 const usedPlantGeom=new Set([...Object.values(shapes),...Object.values(lowParts),...crownViews]);
 const rootRelease=surfMat.dispose.bind(surfMat);
 surfMat.dispose=()=>{print.dispose();for(const g of usedPlantGeom)g.dispose();rootRelease();};
 const vegView=new T.Frustum(),vp=new T.Matrix4();
 const sun=scene.children.find(o=>o.isDirectionalLight);
 const key=new T.Vector3(-36,42,-25),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),key).normalize();
 const up=new T.Vector3().crossVectors(key,right).normalize();
 const fill=scene.children.find(o=>o.isHemisphereLight);
 if(fill){fill.color.set(0xe2f3ff).convertSRGBToLinear();fill.groundColor.set(0xffdec0).convertSRGBToLinear();fill.intensity=.83;}
 if(sun){sun.color.set(0xffedbf).convertSRGBToLinear();sun.intensity=1.33;Object.assign(sun.shadow.camera,{left:-39,right:39,bottom:-39,top:39,near:1,far:125});sun.shadow.camera.updateProjectionMatrix();}

 const wood=flat(0x926747),cedar=flat(0x684b38),grain=flat(0xb58757),mica=flat(0x9d9e87),jade=flat(0x647d65),varnish=flat(0x9e5b42),warm=flat(0xd6bf8e),dark=flat(0x433e39);
 const cube=new T.BoxGeometry(1,1,1);
 function box(par,m,w,h,d,x,y,z,a=0){const o=new T.Mesh(cube,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.y=a;o.receiveShadow=true;par.add(o);return o;}
 function bridge(x,z,w,length,rotation=0){
  const g=new T.Group();g.name='既有過河點';g.position.set(x,ground(x,z),z);g.rotation.y=rotation;group.add(g);
  // Follow the existing arched walking surface on the east town bridge.
  const deckY=d=>x===61.5?ground(x,z+d)-g.position.y:0;
  const deckRandom=seeded((x*27011+z*2131)|0);
  if(x===streetBridge.x){
   // Full boards and straight edges across the whole span. Recessed supports cover the gaps.
   const n=32,d=length/n;
   box(g,cedar,w-.08,.14,length,0,-.17,0);
   for(let i=0;i<n;i++)box(g,[wood,grain,cedar,wood,wood][Math.floor(deckRandom()*5)],w,.116,d-.009,0,-.058,(i+.5)*d-length*.5);
   for(const offset of [-3.65,0,3.65])box(g,cedar,.27,.32,length,offset,-.38,0);
  }else for(let t=0;t<length-.002;){const board=Math.min(length-t,.32+deckRandom()*.21),a=(deckRandom()-.5)*.013;
   if(board<.095)break;
   box(g,[wood,grain,cedar,wood,wood][Math.floor(deckRandom()*5)],w-(deckRandom()*.035),.116,board-.012,(deckRandom()-.5)*.026,-.026+(deckRandom()-.5)*.016,t+board*.5-length*.5,a);
   const plank=g.children[g.children.length-1],mid=plank.position.z;
   plank.position.y+=deckY(mid);plank.rotation.x=-Math.atan2(deckY(mid+board*.5)-deckY(mid-board*.5),board);
   t+=board;
  }
  for(const s of [-1,1]){
   if(x===map.FOOTB.x&&z===map.FOOTB.z){
    box(g,cedar,.19,.21,length,s*.928,-.169,0);
    for(const d of [-4.84,-2.9,2.9,4.84])box(g,wood,.223,1.86,.23,s*.928,-1.05,d);
   }
   const spans=x===61.5?5:1;
   for(let j=0;j<spans;j++){
    const a=(j/spans-.5)*length,b=a+length/spans,dy=deckY(b)-deckY(a);
    for(const [material,width,h,y] of [[cedar,.13,.18,.978],[grain,.095,.075,.52]]){
     const rail=box(g,material,width,h,Math.hypot(b-a,dy),s*(w*.5-.095),y+(deckY(a)+deckY(b))*.5,(a+b)*.5);
     rail.rotation.x=-Math.atan2(dy,b-a);
    }
   }
   for(let j=0;j<6;j++){const d=(j/5-.5)*(length-.2);box(g,cedar,.14,1.12,.15,s*(w*.5-.095),.52+deckY(d),d);}
  }
  zones.packScenery35(T,g,g.children,12,'橋板與護欄');
 }
 bridge(-23,-137.5,6.35,12.0);bridge(streetBridge.x,streetBridge.z,streetBridge.width,streetBridge.length);bridge(61.5,-137.5,2.91,12.7);
 // WP2 runs twelve metres west for three metres north. Match its
 // walking strip at both banks, including the short approach over dry ground.
 bridge(map.FOOTB.x,map.FOOTB.z,2.39,10.56,Math.atan2(12,3));
 bridge((map.MOUTHB[0]+map.MOUTHB[1])*.5,(map.MOUTHB[2]+map.MOUTHB[3])*.5,2.36,6.4);

 const trailWood=flat(0x8a6547),trailLight=flat(0x9b754d);
 const hairpin=map.SPI2;
 for(let i=4;i<hairpin.length-6;i++){
  // Authored safety segments only at brows, with gaps at viewpoints and summit.
  if(!((i>=18&&i<=57)||(i>=78&&i<=107)||(i>=141&&i<=163)||(i>=192&&i<=228)||(i>=255&&i<=275)))continue;
  if(i%3!==0)continue;
  const pts=[];
  for(const k of [i,i+3]){const [u,v]=hairpin[k],aa=Math.atan2(u-66,v+212),d=2.06;
   const x=u+Math.sin(aa)*d,z=v+Math.cos(aa)*d;pts.push([x,ground(x,z),z]);}
  for(const [x,y,z] of pts.slice(0,1)){
   if(!canWalk(x,z)&&Math.abs(y-ground(hairpin[i][0],hairpin[i][1]))>.55)continue;
   box(group,trailWood,.135,.85,.137,x,y+.39,z,.19);
   box(group,trailLight,.19,.072,.19,x,y+.82,z,.19);
   const [X,Y,Z]=pts[1],A=new T.Vector3(x,y+.66,z),B=new T.Vector3(X,Y+.66,Z);
   if(Math.abs(Y-y)>1.1)continue;
   const rail=new T.Mesh(cube,trailLight);rail.position.copy(A).lerp(B,.5);rail.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());rail.scale.set(.099,A.distanceTo(B)+.09,.11);group.add(rail);
  }
 }
 for(const mat of [trailLight,trailWood])for(const receive of [true,false])
  zones.packScenery35(T,group,group.children.filter(o=>o.geometry===cube&&o.material===mat&&o.receiveShadow===receive),12,'步道護欄');
 const time={value:0};
 // Preview visual uses original V24 sanctuary dimensions and island position,
 // while the Claude GSHRINE and movement coordinates are left intact.
 const shX=99.51,shZ=-246.79,sh=new T.Group();sh.name='V24 女神泉島心神社';sh.position.set(shX,.154,shZ);sh.rotation.y=4.595;group.add(sh);
 const shrinePhase={value:0},shrineRng=seeded(32145);
 // One point batch with anchored, slowly drifting motes. No lights or JS particle loop.
 const motes35=(()=>{
  const rand=seeded(7123),points=[],seeds=[];
  function mote(x,y,z,spring){
   points.push(x,y,z);seeds.push(rand()*6.28,.45+rand()*.62,spring);
  }
  for(let i=0;i<540;i++){
   const x=rand()*189-80,z=-145-rand()*119,h=ground(x,z);
   if(Number.isFinite(h)&&h>-.15&&h<26)mote(x,h+.55+rand()*2.2,z,0);
  }
  for(let i=0;i<50;i++){
   const a=rand()*6.28,r=3+rand()*8;
   mote(shX+Math.cos(a)*r,.44+rand()*1.85,shZ+Math.sin(a)*r*.72,1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{seconds:{value:0},phase:shrinePhase,screen:{value:540}},
   vertexShader:`attribute vec3 seed; uniform float seconds,phase,screen; varying float alpha,kind;
    void main(){
     float t=seconds*seed.y+seed.x;
     vec3 p=position+vec3(.40*sin(t*.61),.23*sin(t),.34*cos(t*.69));
     vec4 mv=modelViewMatrix*vec4(p,1.);
     float d=length(mv.xyz);
     kind=seed.z;
     alpha=(.24+.76*smoothstep(.08,.85,phase))*(.32+.68*pow(.5+.5*sin(t*1.6),2.))*(1.-smoothstep(16.,37.,d))*smoothstep(.5,1.7,d);
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp(screen*.16/max(1.,-mv.z),3.,23.);
    }`,fragmentShader:`varying float alpha,kind;
    void main(){
     float d=length(gl_PointCoord-.5)*2.;
     float light=(1.-smoothstep(.06,.29,d))+.36*(1.-smoothstep(0.,1.,d));
     gl_FragColor=vec4(mix(vec3(1.,.81,.32),vec3(.55,1.,.94),kind),light*alpha);
    }`});
  const o=new T.Points(geo,mat);o.name='林間與女神泉・微光';o.renderOrder=3;
  group.add(o);return o;
 })();
 function buildV24Sanctuary(sh,fox){
 const pi=Math.PI,post=fox?0xb6351c:0xb45031,roof=fox?0x283443:0x234e46,edge=fox?0x4e2530:0x67776a,stone=fox?0x7f796e:0xb5ad96,gold=0xd8ae67,milk=0xf6e5a9;
 const sharedM=new Map(), cyl=new T.CylinderGeometry(1,1,1,12),orb=new T.DodecahedronGeometry(1,1),rbox=new T.BoxGeometry(1,1,1);
 function mat(color){
  if(!sharedM.has(color)){
   const m=new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.86});
   m.customProgramCacheKey=()=>'V24 sanctuary wall bounce';
   m.onBeforeCompile=h=>{
    h.uniforms.shrineNight=shrinePhase;
    h.vertexShader='varying vec3 shrineLocal;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 sp=vec4(position,1.);\n#ifdef USE_INSTANCING\nsp=instanceMatrix*sp;\n#endif\nshrineLocal=sp.xyz;');
    h.fragmentShader='varying vec3 shrineLocal;uniform float shrineNight;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec3 nearLamp=vec3(abs(shrineLocal.x),shrineLocal.yz)-vec3(1.062,1.353,1.042);
 vec3 nearDoor=shrineLocal-vec3(0.,1.1,.55);
 totalEmissiveRadiance+=(.84/(1.+5.*dot(nearLamp,nearLamp))+.63/(1.+4.*dot(nearDoor,nearDoor)))*shrineNight*(diffuseColor.rgb+vec3(.13))*vec3(2.12,.8,.16);`);
   };sharedM.set(color,m);
  }return sharedM.get(color);
 }
 const batches=new Map(),tmp=new T.Object3D();
 function stamp(geom,color,x,y,z,wx,wy,wz,rx=0,ry=0,rz=0,qua=null){
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);if(qua)tmp.quaternion.copy(qua);tmp.scale.set(wx,wy,wz);tmp.updateMatrix();
  const key=geom.id+'|'+color;if(!batches.has(key))batches.set(key,{geom,color,a:[]});batches.get(key).a.push(tmp.matrix.clone());
 }
 const B=(c,x,y,z,w,h,d,s=0,rx=0,ry=0,rz=0)=>stamp(rbox,c,x,y,z,w,h,d,rx,ry,rz+s);
 const D=(c,x,y,z,r,d,h,rx=0)=>stamp(cyl,c,x,y,z,r,h,d,rx);
 const S=(c,x,y,z,a,b,d,r=0)=>stamp(orb,c,x,y,z,a,b,d,0,r,0);
 function bar(c,x,y,z,X,Y,Z,w,d=w){const va=new T.Vector3(x,y,z),vb=new T.Vector3(X,Y,Z),d0=va.distanceTo(vb);
  if(d0<.00001)return;const Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vb.clone().sub(va).normalize()),m=va.lerp(vb,.5);
  stamp(rbox,c,m.x,m.y,m.z,w,d0+.008,d,0,0,0,Q);
 }
 B(stone,0,.203,0,2.35,.32,1.96,.072)
 B(0x746859,0,.398,0,2.46,.115,2.07,.038)
 for(let i=0;i<3;i++)B(stone,0,.114+i*.118,1.34-i*.14,1.19,.15,.31,.04)
 B(edge,0,1.11,-.21,1.69,1.34,1.22,.04)
 B(0x472922,0,1.11,.417,1.53,1.19,.064)
 for(let s of [-1,1]){
 B(post,s*.62,1.12,.464,.328,1.14,.081)
 for(let j=-1;j<2;j++)B(gold,s*.62+.081*j,1.127,.514,.017,.85,.026)
 for(let z of [-.74,.734]){
 D(stone,s*.945,.539,z,.133,.15,.19)
 D(post,s*.945,1.2,z,.084,.092,1.23)
 for(let y of [.695,1.646])D(gold,s*.945,y,z,.103,.103,.049)
 B(post,s*.945,1.827,z,.25,.145,.389,.023)
 }
 B(post,s*.945,.814,0,.077,.091,1.55,.02)
 for(let j=-2;j<=2;j++)D(post,s*.945,.63,j*.235,.023,.023,.36)
 }

 for(let j=-3;j<=3;j++)B(0x713d23,.108*j,1.133,.509,.015,.851,.023)
 for(let y of [.91,1.34])B(0x623522,0,y,.517,.669,.025,.02)
 B(post,0,1.904,0,2.42,.169,1.926,.027)
 B(gold,0,1.971,0,2.51,.05,1.99,.01)
 B(edge,0,1.814,.979,.483,.36,.054,.021)
 D(gold,0,1.813,1.023,.114,.114,.052,pi/2)
 function eave(s,t,z,layer){return [s*1.56*t,2.842-1.275*t+.459*t*t+.122*Math.pow(Math.abs(z)/1.28,4)*t+layer,z]}
 for(let s of [-1,1]){
 for(let j=0;j<12;j++){
 let t=j/12,u=(j+1)/12,a=eave(s,t,0,0),b=eave(s,u,0,0)
 B(post,a[0],(a[1]+1.94)*.5,0,.147,a[1]-1.94,1.76)
 for(let i=0;i<14;i++){
 let z=-1.24+i*.181
 let p=eave(s,t,z,0),q=eave(s,u,z,0)
 bar(roof,...p,...q,.123,.123)
 if(i===0||i===13){bar(edge,...p,...q,.142,.142);bar(fox?gold:0xabac82,...eave(s,t,z+.13,-.032),...eave(s,u,z+.13,-.032),.029)}
 }
 }
 if(fox){for(let j=0;j<3;j++){let x=s*(.26+j*.29);B(0xbd351e,x,2.33-j*.16,.903,.078,.64-j*.16,.072)}B(gold,s*.54,2.057,.919,1.07,.056,.084)}
 if(!fox)for(let j=0;j<42;j++){
 let t=.17+shrineRng()*.78,z=Math.sin(t*5+s)*.55+(shrineRng()-.5)*.99
 S(j%3?0x618334:0x91ac40,...eave(s,t,z,.101),.091+shrineRng()*.084,.075,.154,-s*(.7-.46*t),7)
 }
 for(let z of [-.83,.83])bar(gold,s*.37,3.296,z,-s*.365,2.55,z,.043)
 }
 bar(roof,0,2.897,-1.433,0,2.897,1.433,.134)
 for(let z of [-.62,0,.62])bar(fox?gold:0xac9971,-.22,3.04,z,.22,3.04,z,.061)
 for(let j=-8;j<=8;j++){
 let x=j*.102,y=1.58+.19*x*x
 S(0xbf9045,x,y,1.016,.072,.052,.062,j*.26,6)
 if(j%3===0){B(milk,x,y-.114,1.027,.065,.14,.018,0,0,0,-.39);B(milk,x+.019,y-.199,1.029,.066,.1,.018,0,0,0,.36)}
 }
 for(let s of [-1,1]){
 let x=1.062*s,z=1.042
 D(edge,x,1.608,z,.021,.021,.461)
 for(let y of [1.24,1.35,1.46])D(0xb56c33,x,y,z,.136,.136,.011)
 for(let y of [1.179,1.519])D(edge,x,y,z,.149,.149,.053)
 D(gold,x,1.097,z,.024,.046,.129)
 }

 for(const data of batches.values()){
  const inst=new T.InstancedMesh(data.geom,mat(data.color),data.a.length);
  data.a.forEach((m,i)=>inst.setMatrixAt(i,m));inst.instanceMatrix.needsUpdate=true;inst.frustumCulled=false;inst.castShadow=true;inst.receiveShadow=true;sh.add(inst);
 }
 const lamp=new T.MeshStandardMaterial({color:0xe9bf63,emissive:0xff8c22,emissiveIntensity:.25,roughness:.80});
 lamp.name=fox?'狐狸神社燈籠':'神社暖燈';if(fox)shrinePhase.foxLamp=lamp;else shrinePhase.lamp=lamp;
 for(let j=-1;j<=1;j++){const o=new T.Mesh(new T.BoxGeometry(.189,.84,.034),lamp);o.position.set(j*.215,1.133,.463);sh.add(o);}
 for(const a of [-1,1]){const o=new T.Mesh(new T.CylinderGeometry(.115,.132,.31,16),lamp);o.position.set(a*1.062,1.353,1.042);sh.add(o);}
 if(fox)return;
 const islandMat=flat(0x364a39);
 const island=new T.Mesh(new T.CylinderGeometry(1.72,2.19,2.55,17),islandMat);island.position.set(shX,-1.135,shZ);island.receiveShadow=true;group.add(island);
 const ringMat=[flat(0x718174),flat(0x6d803e),flat(0x58763b)];
 for(let i=0;i<24;i++){if(i%5===0)continue;const a=i*TAU/24,d=1.67+.08*shrineRng(),o=new T.Mesh(orb,ringMat[i%3]);o.scale.set(.22+.07*shrineRng(),.10+.06*shrineRng(),.22+.06*shrineRng());o.position.set(shX+Math.cos(a)*d,.015+.12*shrineRng(),shZ+Math.sin(a)*d);o.rotation.y=a;group.add(o);}
 }
 buildV24Sanctuary(sh,false);
 const foxHouse=new T.Group();foxHouse.name='V24 狐狸神社';
 foxHouse.position.set(-71.51,.045,-245.17);foxHouse.rotation.y=6.53;foxHouse.scale.setScalar(1.78);
 group.add(foxHouse);buildV24Sanctuary(foxHouse,true);
 // A few dim, asynchronous points over the reeds. No extra light or bloom passes.
 const motesG=new T.BufferGeometry();
 motesG.setAttribute('position',new T.Float32BufferAttribute([
  94,.54,-253.8,95,.81,-254.2,91,.36,-252.7,88,.54,-248,
  97,.38,-246,98,.62,-248.2,101,.58,-244.7,103,.73,-253.5
 ],3));
 const fireflyLight35={value:0};
 const motes=new T.Points(motesG,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{tick:time,fireflyLight35},
  vertexShader:`uniform float tick,fireflyLight35;varying float strength;
  void main(){float k=position.x*3.7+position.z*.61,t=tick*.67+k;
   vec3 p=position+.15*vec3(sin(t),cos(t*1.3),cos(t*.78));
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(31./max(1.,-v.z),1.,4.);
   strength=fireflyLight35*(.16+.48*pow(.5+.5*sin(t*1.43),3.))*(1.-smoothstep(11.,25.,-v.z));
  }`,
  fragmentShader:`varying float strength;void main(){
   gl_FragColor=vec4(1.,.85,.37,strength*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));
   #include <encodings_fragment>
  }`
 }));
 motes.name='女神泉岸螢';motes.visible=false;group.add(motes);
 // V24 fox model on its original art reference position. Claude baseline marks no
 // fox in the formal map: deliberately a decorative V24 carryover, not collision.
 const foxX=-70.3,foxZ=-240.48;
 if(T.GLTFLoader&&!global.TianhouTesting){
  try {const loaded=await new T.GLTFLoader().loadAsync(new URL('v24-fox.glb',assetBase).href);
   const o=loaded.scene, bb=new T.Box3().setFromObject(o),s=1.95/Math.max(.01,bb.max.y-bb.min.y);o.scale.setScalar(s);
   o.position.set(foxX-s*(bb.min.x+bb.max.x)*.5,ground(foxX,foxZ)-bb.min.y*s,foxZ-s*(bb.min.z+bb.max.z)*.5);o.rotation.y=.015;
   o.name='V24 原件：狐狸石像';group.add(o);
  } catch(err) { console.warn('V24 狐狸模型載入失敗',err); }
 }
 const snow27={value:0};
 const springWork=zones.forestSpringBuild(T,scene,group,map,ground,time,xs,zs,bedHeight,(x,z)=>closest(x,z,paths)<1.60,reflectForest,dressCrown,snow27,afterDark);
 const hearth=new T.Group();hearth.name='天后山頂既有營火';const [mx,mz]=map.CAMPB[0];hearth.position.set(mx,ground(mx,mz),mz);group.add(hearth);
 for(let i=0;i<11;i++){const a=i/11*TAU,o=new T.Mesh(shapes.boulder,mica);o.position.set(Math.cos(a)*.73,.14,Math.sin(a)*.73);o.scale.set(.31,.22,.25);o.rotation.y=a;hearth.add(o);}
 for(let i=0;i<4;i++){const a=i*.9,woodlog=new T.Mesh(new T.CylinderGeometry(.075,.12,.9,7),cedar);woodlog.rotation.set(Math.PI*.5,a,0);woodlog.position.set(0,.15,0);hearth.add(woodlog);}
 // One camera-facing particle batch. Keep the seeded forest layout stable.
 for(let k=0;k<14;k++)rng();
 {
  const random=seeded(26071),pos=[],uv=[],seeds=[],indices=[];
  for(let i=0;i<78;i++){
   const kind=i<2?2:i<54?0:1;
   const u=random(),v=random(),w=random();
   for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    pos.push(0,0,0);uv.push(x,y);seeds.push(u,v,w,kind);
   }
   const j=i*4;indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('aSeed',new T.Float32BufferAttribute(seeds,4));
  g.setIndex(indices);g.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),2.4);
  const mat=new T.ShaderMaterial({
   uniforms:{clock26:time,night26:afterDark},transparent:true,depthWrite:false,
   vertexShader:`
    uniform float clock26,night26;
    attribute vec4 aSeed;
    varying vec2 vUv26;varying float k26,t26,alpha26;
    void main(){
     float k=aSeed.w,s=aSeed.x,a=6.28318*aSeed.z,c=clock26;
     float t=fract(aSeed.y+c*(k>.5?.38+.34*s:.88+.63*s));
     float wind=sin(3.7*c+2.3*t)*.074+sin(c*1.3)*.052;
     float angle=a+t*1.75;
     float radius=(.11+.28*s)*(1.-t*.89);
     vec3 pt=vec3(cos(angle)*radius+t*wind,.18+t*(1.45-s*.64),sin(angle)*radius);
     float size=(.19+.082*aSeed.y)*(1.-.77*t);
     vec2 wh=vec2(size,size*(1.25+.47*t));
     float opacity=smoothstep(.0,.12,t)*(1.-smoothstep(.55,1.,t));
     if(k>1.5){
      pt=vec3(0.,.62,.0);wh=vec2(1.2,1.43)*(.94+.06*sin(c*5.+a));
      opacity=(.12+.14*night26)*(.94+.06*sin(c*8.+a));
     }else if(k>.5){
      pt.y=.38+t*(1.52+.97*s);
      pt.xz=vec2(cos(angle),sin(angle))*(.12+.48*t)+vec2(wind*t*2.6,.09*sin(a+c*2.));
      wh=vec2(.013,.032)*(.75+.65*s);opacity*=.86+.14*sin(21.*c+a);
     }
     vec4 mv=modelViewMatrix*vec4(pt,1.);
     mv.xy+=uv*wh;
     vUv26=uv;k26=k;t26=t;alpha26=opacity;
     gl_Position=projectionMatrix*mv;
    }`,fragmentShader:`
    varying vec2 vUv26;varying float k26,t26,alpha26;
    void main(){
     vec2 p=vUv26;
     if(k26<.5)p.x*=1.+.33*p.y;
     float d=dot(p,p);
     if(d>=1.)discard;
     float f=1.-smoothstep(.0,1.,d);
     vec3 col=mix(vec3(1.,.97,.54),vec3(1.,.54,.065),smoothstep(.12,.60,t26+.11*p.y));
     col=mix(col,vec3(1.,.24,.025),smoothstep(.51,1.,t26));
     if(k26>1.5){col=vec3(1.,.43,.05);f=f*f;}
     else if(k26>.5){col=vec3(1.,.92,.44);f=sqrt(f);}
     gl_FragColor=vec4(col,f*alpha26);
    }`
  });
  mat.userData.noSnow=1;
  const fx=new T.Mesh(g,mat);fx.name='山頂營火・火焰與飛火';fx.raycast=()=>{};fx.renderOrder=4;
  fx.userData.noMerge=true;hearth.add(fx);
 }
 // Site reference 47a76a0, public/index.html 17696–17713. Use the original
 // models, anchor positions, sizes and directions. No per-lamp dynamic lights.
 const summit=new T.Group();summit.name='天后山｜原版營地';group.add(summit);
 if(T.GLTFLoader&&!global.TianhouTesting){
  const loader=new T.GLTFLoader();
  const tent=await loader.loadAsync(new URL('tent.glb',assetBase).href);
  function placeModel(src,x,z,size,yaw,name,blue=false){
   const obj=src.clone(),bb=new T.Box3().setFromObject(obj),scale=size/(bb.max.y-bb.min.y);
   obj.scale.setScalar(scale);obj.position.set(-(bb.min.x+bb.max.x)*.5*scale,-bb.min.y*scale,-(bb.min.z+bb.max.z)*.5*scale);
   const pivot=new T.Group();pivot.name=name;pivot.position.set(x,ground(x,z),z);pivot.rotation.y=yaw;
   obj.traverse(part=>{
    if(!part.isMesh)return;
    part.castShadow=part.receiveShadow=true;
    if(blue&&/Canvas|Canopy/i.test(part.material.name)){
     part.material=part.material.clone();part.material.color.set(0x7fb4e0).convertSRGBToLinear();
    }
   });
   pivot.add(obj);summit.add(pivot);
  }
  for(const i of [1,2]){
   const [x,z]=map.CAMPB[i];
   placeModel(tent.scene,x,z,2.15,Math.atan2(mx-x,mz-z),'山頂帳篷'+i,i===2);
  }
 }
 // Bake static joinery by material group, including the cut ends of the seats.
 const posts=[],V3=(x,y,z)=>new T.Vector3(x,y,z);
 function batch(name,parent,draw){
  const P=[],N=[],I=[],colors=[],unit=new T.BoxGeometry(),v=V3(0,0,0),up=V3(0,1,0);
  function part(g,x,y,z,rot,paint,scale){
   const c=C(paint).convertSRGBToLinear(),k=P.length/3,p=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);if(scale)v.multiply(scale);v.applyQuaternion(rot);P.push(v.x+x,v.y+y,v.z+z);
    v.fromBufferAttribute(n,i).applyQuaternion(rot);N.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);
   }
   for(let i=0;i<g.index.count;i++)I.push(k+g.index.getX(i));
   if(g!==unit)g.dispose();
  }
  function plank(x,y,z,w,h,d,color,yaw=0){
   part(unit,x,y,z,new T.Quaternion().setFromAxisAngle(up,yaw),color,V3(w,h,d));
  }
  function pole(a,b,r,color,end=r,n=8){
   const dir=V3(...b).sub(V3(...a)),mid=V3(...a).addScaledVector(dir,.5);
   part(new T.CylinderGeometry(end,r,dir.length(),n),mid.x,mid.y,mid.z,new T.Quaternion().setFromUnitVectors(up,dir.normalize()),color);
  }
  draw(plank,pole);unit.dispose();
  const g=new T.BufferGeometry();g.setIndex(I);
  for(const [k,a] of [['color',colors],['position',P],['normal',N]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}));o.name=name;o.receiveShadow=o.castShadow=true;parent.add(o);return o;
 }
 batch('營火原木椅與野餐桌椅',summit,(beam,post)=>{
  for(const a of [.6,2.3,4]){
   const x=mx+1.9*Math.cos(a),z=mz+1.9*Math.sin(a),y=ground(x,z)+.24;
   const at=(f,h=y)=>[x-Math.sin(a)*f,h,z+Math.cos(a)*f];
   post(at(-.69),at(.69),.19,0x805336,.19,11);
   for(const side of [-1,1]){
    post(at(.685*side),at(.70*side),.155,0xd6a572);
    post(at(.42*side,y-.32),at(.42*side,y-.08),.12,0x543b30);
   }
  }
  const [x,z]=map.CAMPB[3],y=ground(x,z);
  for(let i=0;i<5;i++)beam(x,y+.773,z+(i-2)*.164,1.67,.082,.154,i%2?0xad7650:0xb9875d);
  for(const s of [-1,1]){
   beam(x,y+.435,z+s*.74,1.75,.084,.32,0xb07c54);
   beam(x+s*.58,y+.34,z,.096,.12,1.78,0x774d37);
   for(const q of [-1,1])post([x+s*.58,y-.045,z+q*.61],[x+s*.58,y+.74,z+q*.21],.076,0x895a3e,.076,5);
  }
 });
 batch('山頂滑翔傘跳台與風向袋',summit,(beam,post)=>{
  const x=mx,z=mz+6.6,y=ground(x,z);
  for(let j=-5;j<=5;j++)beam(x,y+.064,z+j*.165,2.6,.116,.157,[0xc09465,0xa37750,0xb4875c][(j+6)%3]);
  for(const s of [-1,1]){
   beam(x+1.2*s,y+.38,z+.85,.095,1.11,.095,0x805338);
   beam(x+.91*s,y-.084,z,.11,.22,1.89,0x714732);
   beam(x+.91*s,y-.21,z+.72,.16,.56,.14,0x65442f);
   beam(x+.165*s,y+.128,z+.17,.047,.012,.47,0xf8deb1,-s*.79);
  }
  beam(x,y+.93,z+.85,2.49,.077,.079,0x886043);
  post([x+1.49,y-.15,z-.61],[x+1.49,y+2.75,z-.61],.044,0x53605f,.032);
  for(let j=0;j<5;j++){
   const pt=k=>[x+1.49+.183*k,y+2.53-.009*k*k,z-.61-.039*k];
   post(pt(j),pt(j+1),.16-.019*j,j%2?0xffebc6:0xf46336,.141-.019*j,10);
  }
 });
 // Walk beside the lanterns from the entrance to both spring viewpoints.
 const [link,shore]=map.springTrail;
 const walkToPool=[...map.FPATH.slice(0,2),...map.FPATH2.slice(1),...link.slice(1),...map.WP1.slice(7,11),...shore.slice(1)];
 function lineRoad(path,interval,offset){
  let rest=offset,side=1;
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
   for(;rest<len;rest+=interval){
    for(const s of [side,-side]){
     const X=x+dx*rest-dz*s*1.88,Z=z+dz*rest+dx*s*1.88,Y=ground(X,Z);
     if(Y<-.06||Math.abs(Y-ground(x+dx*rest,z+dz*rest))>.48||closest(X,Z,paths)<1.43||
        treeParts.trunk.some(([a,,b])=>Math.hypot(X-a,Z-b)<1.28)||posts.some(([a,,b])=>Math.hypot(X-a,Z-b)<4))continue;
     posts.push([X,Y,Z]);break;
    }
    side*=-1;
   }
   rest-=len;
  }
 }
 lineRoad(walkToPool,9.4,3.2);lineRoad(map.WP1.slice(0,8),11.8,5);
 lineRoad(map.FPATH.slice(1),12,7);lineRoad(map.SPI2,14,6);
 const roadCount=posts.length;
 for(const a of [1.2,3.,4.9]){
  const x=mx+Math.cos(a)*5.6,z=mz+Math.sin(a)*5.6;posts.push([x,ground(x,z),z]);
 }
 // Bake one smooth light footprint per post into the shared ground vertices.
 const warmth=new Uint8Array(p.length/3);
 for(const [x,y,z] of posts){
  for(let j=at(zs,z-3.8);j<zs.length&&zs[j]<z+3.8;j++)
   for(let i=at(xs,x-3.8);i<xs.length&&xs[i]<x+3.8;i++){
    const k=i+west+j*stride,d2=(x-xs[i])**2+(z-zs[j])**2+2*(p[k*3+1]-y)**2;
    warmth[k]=Math.max(warmth[k],Math.round(255*Math.max(0,1-d2/14)**2));
   }
 }
 const glowAttr=new T.Uint8BufferAttribute(warmth,1,true);
 for(const tile of terrainBatches)tile.geometry.setAttribute('groundGlow',glowAttr);
 const lampTiles=[];
 for(let start=0;start<posts.length;start+=7){
  const tile=batch('櫻徑路燈',group,(beam,post)=>{
   for(const [x,y,z] of posts.slice(start,start+7)){
    beam(x,y+.06,z,.35,.34,.35,0x76756b);
    beam(x,y+.87,z,.123,1.44,.123,0x633d2d);
    beam(x,y+1.5,z,.43,.089,.43,0x6b4533);
    beam(x,y+1.43,z,.21,.075,.21,0xb48246);
    for(const q of [-1,1])for(const t of [-1,1])beam(x+q*.146,y+1.75,z+t*.146,.028,.46,.028,0x613830);
    beam(x,y+1.998,z,.55,.055,.55,0x334845);
    post([x,y+2,z],[x,y+2.18,z],.378,0x305750,.068,4);
    post([x,y+2.17,z],[x,y+2.27,z],.056,0xba8944,.021,6);
   }
  });
  tile.castShadow=false;tile.geometry.computeBoundingSphere();lampTiles.push(tile);
 }
 const lampMat=flat(0xf5d799);lampMat.emissive.setRGB(1,.44,.099);lampMat.emissiveIntensity=.14;
 const lanterns=new T.InstancedMesh(new T.BoxGeometry(.282,.44,.282),lampMat,posts.length);
 lanterns.name='林道路燈與營地暖光';lanterns.userData.roadCount=roadCount;lanterns.frustumCulled=false;
 posts.forEach(([x,y,z],i)=>lanterns.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y+1.754,z)));group.add(lanterns);
 const haloPos=[],haloUV=[],haloIx=[];
 for(const [x,y,z] of posts){
  const k=haloPos.length/3;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){haloPos.push(x,y+1.76,z);haloUV.push(a,b);}
  haloIx.push(k,k+1,k+2,k,k+2,k+3);
 }
 const lampAlpha35={value:0};
 const lampGlow=new T.Mesh(geo(haloPos,haloIx,haloUV),new T.ShaderMaterial({
  uniforms:{lampAlpha35},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 q;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=.95*q;p.z+=.28;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float lampAlpha35;varying vec2 q;void main(){float a=max(0.,1.-length(q));gl_FragColor=vec4(1.,.65,.23,a*a*a*.52*lampAlpha35);}`
 }));
 lampGlow.name='林道路燈光暈';lampGlow.renderOrder=8;lampGlow.visible=false;group.add(lampGlow);
 const portal={enabled:false,name:'望月丘陵入口',x:66,z:-220,target:'moon'};
 const portalMats35=[];
 let portalRoot;
 // Follow the inner contour of the original 1.05 m arch.
 function portalVeil69(){
  const shape=new T.Shape();
  shape.moveTo(-1.05,.018);shape.lineTo(1.05,.018);
  shape.absarc(0,1.96,1.05,0,Math.PI,false);shape.closePath();
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{seconds:{value:0},opening:{value:0}},
   vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;uniform float seconds,opening;
    void main(){
     vec2 v=(p-vec2(0.,1.43))*vec2(.94,.66);
     float t=seconds,r=length(v),a=atan(v.y,v.x+.00001);
     float edge=max(0.,min(p.y,1.05-length(vec2(p.x,max(0.,p.y-1.96)))));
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
     gl_FragColor=vec4(col,(.12+.88*opening)*(.84+.15*exp(-edge*5.))*smoothstep(0.,.12,p.y));
    }`
  });
  const veil=new T.Mesh(new T.ShapeGeometry(shape,32),mat);
  veil.name='月門・流光';veil.frustumCulled=true;return veil;
 }

 function buildMoonArch68(x,z,ground,materials=[]){
  const g=new T.Group();g.position.set(x,ground(x,z),z);g.name='望月丘陵入口・月拱石';
  const stone=flat(0x92978e),grey=flat(0x838c82),rim=flat(0xaaa996),moss=flat(0x556d55),weathered=flat(0x8d9688);
  const moon=new T.MeshBasicMaterial({color:0xf7dfa7,side:T.DoubleSide}),stars=new T.MeshBasicMaterial({color:0xdfe1c5,side:T.DoubleSide});
  materials.push(stone,grey,rim,moss,weathered,moon,stars);
  // Keep the original location and walk mask. Two dressed stone pillars and
  // a true arch frame the opening; individual chamfered blocks catch moonlight.
  function laid(shape,d,mat,x=0,y=0,z=0,angle=0){
   const piece=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:d,steps:1,curveSegments:5,bevelEnabled:true,bevelThickness:.019,bevelSize:.021,bevelSegments:1}),mat);
   piece.position.set(x,y,z-d*.5);piece.rotation.y=angle;piece.castShadow=true;piece.receiveShadow=true;g.add(piece);return piece;
  }
  function tile(w,h,cut){
   const s=new T.Shape(),a=w/2,b=h/2;
   s.moveTo(-a+cut,-b);s.lineTo(a-cut,-b);s.lineTo(a,-b+cut);s.lineTo(a,b-cut);s.lineTo(a-cut,b);s.lineTo(-a+cut,b);s.lineTo(-a,b-cut);s.lineTo(-a,-b+cut);s.closePath();return s;
  }
  const archY=1.96,inner=1.05,outer=1.42;
  for(const sign of [-1,1]){
   const a=1.237*sign,l=ground(x+a,z)-g.position.y;
   laid(tile(.76,.25,.10),.75,grey,a,l+.104);
   laid(tile(.65,.19,.07),.65,stone,a,l+.306);
   for(let j=0;j<4;j++)laid(tile(.376+(j%2)*.026,.385,.046),.525,j===1?grey:stone,a+(j===1?.012*sign:0),archY-.212-j*.378);
   laid(tile(.52,.119,.045),.613,rim,a,archY-.04);
   for(let j=0;j<5;j++){
    const p=new T.Mesh(shapes.boulder,moss);p.position.set(a+sign*(.17+(j%3)*.115),l+.065+(j%3)*.039,(j>=3?-.22:.26)-j*.045);p.scale.set(.19+.023*(j%3),.075,.14);p.rotation.y=j*1.33;p.receiveShadow=true;g.add(p);
   }
  }
  for(let i=0;i<11;i++){
   const a=i*Math.PI/11+.014,b=(i+1)*Math.PI/11-.014;
   const s=new T.Shape();
   for(let j=0;j<=3;j++){const q=a+(b-a)*j/3,X=Math.cos(q)*outer,Y=Math.sin(q)*outer;j?s.lineTo(X,Y):s.moveTo(X,Y);}
   for(let j=3;j>=0;j--){const q=a+(b-a)*j/3;s.lineTo(Math.cos(q)*inner,Math.sin(q)*inner);}
   s.closePath();
   const o=laid(s,i===5?.67:.55,i===5?rim:i%3===0?weathered:stone,0,archY);o.name='月拱石・'+(i+1);
  }
  for(const sign of [-1,1]){
   const crescent=new T.Shape();
   crescent.absarc(0,0,.116,.73,5.55,false);
   crescent.bezierCurveTo(-.033,-.074,-.026,.073,Math.cos(.73)*.116,Math.sin(.73)*.116);
   const o=new T.Mesh(new T.ShapeGeometry(crescent,16),moon);o.position.set(0,archY+1.22,sign*.367);g.add(o);
   for(const [a,b,s] of [[-.36,1.16,.022],[.38,1.15,.018],[-.19,1.23,.013],[.20,1.24,.013]]){
    const dot=new T.Mesh(new T.CircleGeometry(s,6),stars);dot.position.set(a,archY+b,sign*.307);g.add(dot);
   }
  }
  for(const [dx,dz,w,h,y] of [[-.34,1.88,.87,.59,.009],[.30,1.31,.87,.57,.008],[-.30,.73,.79,.50,.010],[.27,.23,.94,.48,.008],[0,-.48,1.12,.56,.010]]){
   const path=new T.Mesh(new T.ShapeGeometry(tile(w,h,.12)),rim);path.rotation.x=-Math.PI/2;path.position.set(dx,0,dz);
   // Drape the actual polygon vertices on the continuous floor, not a flat plane.
   const pp=path.geometry.attributes.position,bb=pp.clone();const draped=new T.BufferGeometry();
   for(let i=0;i<pp.count;i++)bb.setXYZ(i,pp.getX(i)+dx,ground(x+dx+pp.getX(i),z+dz-pp.getY(i))-g.position.y+y+.016,dz-pp.getY(i));
   draped.setAttribute('position',bb);draped.setIndex(path.geometry.index.clone());draped.computeVertexNormals();
   path.geometry.dispose();path.geometry=draped;path.rotation.x=0;path.position.set(0,0,0);path.receiveShadow=true;g.add(path);
  }
  return g;
 }
 if(portal.enabled&&canWalk(portal.x,portal.z)){
  portalRoot=buildMoonArch68(portal.x,portal.z,ground,portalMats35);portalRoot.visible=false;group.add(portalRoot);
 }
 // Reuse the game's single sky. An independent preview owns its own scene.
 const skyDome=options.sky35||window.TianhouSky35(T);
 const horizon7=skyDome.material.uniforms.orb;
 const wu35=springWork.pool.material.uniforms;
 wu35.skyLight=horizon7;wu35.glare35=skyDome.material.uniforms.glare35;
 if(skyDome.material.uniforms.cloudCover35)wu35.cloud=skyDome.material.uniforms.cloudCover35;
 if(!options.sky35)group.add(skyDome);
 // Forest and town share the exact same connected nap, rooted leaf fans,
 // distance bands and world-space colour function. Separate visibility grids
 // allow the town to stay active even when the forest itself is culled.
 function makeLawn(field){
 // Connected nap. Each original land quad keeps its own diagonal. The four
 // possible widths/heights use four intervals per half metre on every side.
 const lawn=[];
 const turfBits=new Uint8Array(turfBuf);
 const {xs,zs,group,mask,vegView}=field;
 const edge=field.south?field.bounds[0]:map.bounds[0]; // source mask, independent of the added columns
 const passTurf=(x,z)=>inPass(z)&&z< -146&&z> -267&&x>edge-49;
 const x0=xs[0],x1=xs[xs.length-1],z0=zs[0],z1=zs[zs.length-1];
 const town=field.south;
 const label=town?'小鎮':'北岸';
 if(turfBits.length!==Math.ceil(hh*ww/8))throw Error('草皮遮罩尺寸錯誤');
 const pileMat=new T.MeshStandardMaterial({roughness:1});
 pileMat.customProgramCacheKey=()=>'forest-pile12';
 pileMat.onBeforeCompile=(h,renderer)=>{
  const trim=renderer?.capabilities?.vertexTextures?'#define PILE_VERTEX_MASK\n':'';
  h.uniforms.lawnSnow35=snow27;
  h.uniforms.pileMask={value:mask};
  h.uniforms.pileBounds={value:new T.Vector4(...field.bounds)};
  const vary='varying vec3 pileTone;varying vec3 pilePoint;\n';
  h.vertexShader=trim+meadowGLSL+daylightGLSL+TRI_GLSL+vary+`
uniform float lawnSnow35;
attribute vec4 knotA,knotB,knotC,knotD;
attribute vec2 originXZ;
#ifdef PILE_VERTEX_MASK
uniform sampler2D pileMask;
uniform vec4 pileBounds;
#endif
`+h.vertexShader.replace('#include <beginnormal_vertex>',`
   vec2 st=uv;
   vec2 sampleXZ=originXZ+position.xz;
   float bud=h10(sampleXZ*43.77+12.);
   float bend=h10(sampleXZ*71.03-9.);
   // Interior knots are staggered. All boundary and diagonal knots stay aligned.
   if(min(min(st.x,st.y),min(1.-st.x,1.-st.y))>.001 && abs(st.x+st.y-1.)>.001){
    vec2 stepUV=vec2(.125)/normal.xz;
    vec2 delta=(vec2(bud,bend)-.5)*.53*stepUV;
    st+=delta*min(1.,.80*abs(st.x+st.y-1.)/max(.0001,abs(delta.x+delta.y)));
   }
   vec2 worldXZ=originXZ+st*normal.xz;
   vec4 knot=st.x+st.y<=1.?knotA*(1.-st.x-st.y)+knotB*st.x+knotC*st.y:
      knotD*(st.x+st.y-1.)+knotB*(1.-st.y)+knotC*(1.-st.x);
   vec3 foot=vec3(worldXZ.x,knot.y,worldXZ.y);
   vec3 slope=normalize(vec3(knot.x,1.,knot.z));

   float coverage=smoothstep(.11,.77,knot.w+.15*(bend-.5));
   // Sample the path at each knot. Older devices without vertex
   // samplers use the interpolated coarse mask and a fragment trim.
   float lip=0.;
   #ifdef PILE_VERTEX_MASK
    vec2 boundary=(worldXZ-pileBounds.xz)/(pileBounds.yw-pileBounds.xz);
    vec3 tag=texture2D(pileMask,vec2(boundary.x,1.-boundary.y)).rgb;
    float road=max(tag.r,tag.b);
    lip=smoothstep(.07,.29,road)*(1.-smoothstep(.29,.52,road));
    coverage=mix(coverage,1.-smoothstep(.30,.50,road+.095*(bend-.5)),smoothstep(.015,.32,knot.w));
   #endif
   float cushion=.5+.25*sin(21.*worldXZ.x+11.*worldXZ.y)+.25*sin(28.*worldXZ.y-14.*worldXZ.x);
   float dome=.59*bud+.41*cushion;
   float lift=mix(-.012,.014+.045*dome+.018*lip,coverage);
   vec3 objectNormal=normalize(slope+vec3((bend-.5)*.065,0.,(bud-.5)*.06));
   pilePoint=foot;
   pileTone=softMeadow(v24MeadowTri(foot,slope))*(.917+.166*dome+.034*lip)*mix(1.-.16*lip,1.,smoothstep(.0,.028,lift));
  `).replace('#include <begin_vertex>',`
   vec3 transformed=foot+slope*(lift-.12*smoothstep(.07,.68,lawnSnow35));
  `).replace('#include <shadowmap_vertex>',`
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    worldPosition.xz+=(vec2(bud,bend)-.5)*.108;
   #endif
   #include <shadowmap_vertex>
  `);
  h.fragmentShader=trim+vary+`
   #ifndef PILE_VERTEX_MASK
    uniform sampler2D pileMask;
    uniform vec4 pileBounds;
   #endif
   float fleece(vec2 p){
    vec2 ij=floor(p),f=fract(p);
    vec3 h=fract(ij.xyx*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    vec2 r=fract((h.xx+h.yz)*h.zy);
    vec2 d=(f-.5)+(r-.5)*.44;
    d.x+=d.y*(r.y-.5)*.83;
    return (1.-smoothstep(.03,.235,dot(d,d)))*(.65+.35*r.x);
   }
  `+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   #ifndef PILE_VERTEX_MASK
   vec2 meadowUV=(pilePoint.xz-pileBounds.xz)/(pileBounds.yw-pileBounds.xz);
   vec3 pathTag=texture2D(pileMask,vec2(meadowUV.x,1.-meadowUV.y)).rgb;
   #endif
   vec2 fibre=mat2(.83,.56,-.56,.83)*pilePoint.xz*22.;
   fibre+=.34*sin(fibre.yx*1.81+.42*fibre);
   float curl=max(fleece(fibre),fleece(mat2(.91,.74,-.74,.91)*fibre+vec2(4.7,1.9)));

   float grazing=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
   float fine=1.-smoothstep(.44,1.42,length(fwidth(fibre)));
   // Keep the surface stationary. Feather only the tiny folds at the
   // outside of the high-resolution mesh using a world-space threshold.
   float pileRange=length(vViewPosition);
   if(pileRange>3.6+2.6*curl)discard;
   #ifndef PILE_VERTEX_MASK
   if(max(pathTag.r,pathTag.b)>.38+.168*curl)discard;
   #endif
   float rim=.4*smoothstep(.66,.965,grazing);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.08,1.11,1.035),rim);
   diffuseColor.rgb*=pileTone*(1.+(.063+.067*grazing)*(curl-.38)*fine);
  `);
 };
 const patchAttrs=['originXZ','knotA','knotB','knotC','knotD'];
 for(let type=0;type<4;type++){
  const X=type&1?4:8,Z=type&2?4:8;
  const g=new T.InstancedBufferGeometry(),p=[],n=[],uv=[],ix=[];
  for(let j=0;j<=Z;j++)for(let i=0;i<=X;i++){
   p.push(i/8,0,j/8);n.push(X/8,1,Z/8);uv.push(i/X,j/Z);
   if(i<X&&j<Z){const k=j*(X+1)+i;ix.push(k,k+X+1,k+1,k+1,k+X+1,k+X+2);}
  }
  g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  for(const name of patchAttrs){
   const size=name==='originXZ'?2:4;
   g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(1156*size),size).setUsage(T.DynamicDrawUsage));
  }
  g.instanceCount=0;
  const mesh=new T.Mesh(g,pileMat);
  mesh.name=label+'連續絨草 '+type;mesh.userData.kind='shortGrass';
  mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;
  mesh.renderOrder=-1;mesh.visible=false;group.add(mesh);lawn.push(mesh);
 }
 // Only the dry basin north of the approach dips below the spring level.
 function dryMeadow(x,z){return x>19&&x<105&&z< -256&&(x<81||z< -264);}
 // Clip the two grass systems against the real decks and south-bank streets.
 function clearDeck(x,z){
  if(!town&&yunhu?.clear(x,z,.02))return true;
  if(!town&&apron&&x<edge&&(!passTurf(x,z)||apron.road(x,z)>.41))return true;
  if(town||z< -145||z> -122.9)return false;
  if(z> -144.05&&z< -131.03&&(Math.abs(x-streetBridge.x)<streetBridge.width*.5+.2||Math.abs(x+23)<3.28||Math.abs(x-61.5)<1.56))return true;
  // The town field owns the entire paved bank, including the western lots.
  return !!options.combined&&z>=-131&&x<146;
 }
 const knotGrid=new Float32Array(xs.length*zs.length*4);
 for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
  const x=xs[i],z=zs[j],a=i+j*xs.length;
  if(town){
   knotGrid[4*a+1]=town.height(x,z);
   knotGrid[4*a+3]=town.grass(x,z)?1:0;
   continue;
  }
  const y=p[a*3+1];
  const n=surface.attributes.normal.array,ny=n[a*3+1],k=(z-z0)*2*ww+(x-edge)*2;
  const allowed=(x<edge?passTurf(x,z):(turfBits[k>>3]&(1<<(k&7))))&&(y>-.075||dryMeadow(x,z))&&
    !(x>116&&x<131&&Math.abs(z+246)<3.2)&&Math.hypot(x-66,z+212)>6.7;
  knotGrid[4*a]=n[a*3]/Math.max(.45,ny);knotGrid[4*a+1]=y;
  knotGrid[4*a+2]=n[a*3+2]/Math.max(.45,ny);
  knotGrid[4*a+3]=allowed&&!clearDeck(x,z)?ss(.66,.86,ny):0;
 }
 // Separate individual stems and loose flower drifts. Use the same eligible
 // grass vertices as the lawn. The flowers never enter the reflection pass.
 const flowers26=[],random26=seeded(town?911:626),fields26=new Map();
 const petals26=[0xfff7e3,0xffefcb,0xffd36c,0xffacba,0xd3bcff,0xfffaf3];
 const flowerShape=bloom(),smallShape=bloom(true),flowerMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 flowerMat.onBeforeCompile=h=>{
  h.uniforms.lawnSnow35=snow27;
  h.vertexShader="uniform float lawnSnow35;\n"+h.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n transformed.y*=1.-smoothstep(.1,.8,lawnSnow35);");
 };
 for(let i=0;i<(town?2900:3700);i++){
  const X=edge+2+random26()*(x1-edge-4),Z=z0+2+random26()*(z1-z0-4),patch=i%5===0;
  const n=patch?9+Math.floor(25*random26()):1,angle=TAU*random26(),swatch=Math.floor(6*random26());
  for(let j=0;j<n;j++){
   const q=j*2.39996+random26()*.74,r=Math.sqrt(j)*(.26+random26()*.48);
   const x=X+Math.cos(q)*r,z=Z+Math.sin(q)*r*.53+.41*r*Math.cos(q+angle);
   if(x<edge||x>=x1||z<z0||z>=z1||(!town&&westWall(x,z)))continue;
   const a=at(xs,x)+at(zs,z)*xs.length;
   if(Math.min(knotGrid[a*4+3],knotGrid[(a+1)*4+3],knotGrid[(a+xs.length)*4+3],knotGrid[(a+xs.length+1)*4+3])<.64)continue;
   if(town?z< -121||!town.grass(x,z):closest(x,z,paths)<1.65||gradeAt(x,z)>.64)continue;
   const y=town?town.height(x,z):ground(x,z);
   const k=Math.floor(x/23)+':'+Math.floor(z/23);
   if(!fields26.has(k))fields26.set(k,[]);
   fields26.get(k).push([x,y-.014,z,.38+.254*random26(),.57+.48*random26(),petals26[random26()<.85?swatch:0],random26()*TAU]);
  }
 }
 for(const list of fields26.values()){
  const m=new T.InstancedMesh(flowerShape,flowerMat,list.length),bounds=new T.Box3();
  m.frustumCulled=false;m.name=label+'・草間小花';m.userData.kind='flower';
  list.forEach(([x,y,z,r,h,c,a],i)=>{
   temp.position.set(x,y,z);temp.rotation.set(.09*Math.cos(a),a,.16*Math.sin(a));temp.scale.set(r,h,r);temp.updateMatrix();
   m.setMatrixAt(i,temp.matrix);m.setColorAt(i,C(c).convertSRGBToLinear());bounds.expandByPoint(temp.position);
  });
  m.userData.bounds=bounds.expandByScalar(.5);flowers26.push(m);group.add(m);
 }
 // Release both detail levels even when all visible clumps use just one.
 flowerMat.addEventListener('dispose',()=>{flowerShape.dispose();smallShape.dispose();});
 if(!flowers26.length)flowerMat.dispose();
 const eye=new T.Vector3(1e4,1e4,1e4),direction=new T.Quaternion(),projection=new T.Matrix4(),centre=new T.Vector3();
 function updateLawn(cam){
  if(snow27.value>.84){
   if(eye.x!==1e5){for(const o of [...flowers26,...lawn,blades])o.visible=false;eye.set(1e5,1e5,1e5);}
   return;
  }
  for(const m of flowers26){
   const b=m.userData.bounds;
   const dist=b.distanceToPoint(cam.position);
   m.visible=dist<(m.visible?32:30)&&vegView.intersectsBox(b);
   if(m.visible)m.geometry=dist>(m.geometry===smallShape?9:12)?smallShape:flowerShape;
  }
  if(eye.distanceToSquared(cam.position)<.16&&Math.abs(direction.dot(cam.quaternion))>.999&&projection.equals(cam.projectionMatrix))return;
  eye.copy(cam.position);direction.copy(cam.quaternion);projection.copy(cam.projectionMatrix);updateTips();
  for(const o of lawn)o.geometry.instanceCount=0;
  const I=at(xs,eye.x+7.1),J=at(zs,eye.z+7.1);
  for(let j=at(zs,eye.z-7.1);j<=J;j++)for(let i=at(xs,eye.x-7.1);i<=I;i++){
   const x=xs[i],z=zs[j],dx=xs[i+1]-x,dz=zs[j+1]-z;
   const a=4*(i+j*xs.length),b=a+4,c=a+4*xs.length,d=c+4,u=knotGrid;
   if(!(u[a+3]||u[b+3]||u[c+3]||u[d+3]))continue;
   const lo=Math.min(u[a+1],u[b+1],u[c+1],u[d+1]),hi=Math.max(u[a+1],u[b+1],u[c+1],u[d+1]);
   centre.set(x+dx*.5,(lo+hi)*.5,z+dz*.5);
   const radius=.5*Math.hypot(dx,dz,hi-lo),dist=centre.distanceTo(eye);
   if(dist>6.71+radius||vegView.planes.some(pl=>pl.distanceToPoint(centre)<-radius-.5-dist*.10))continue;
   const g=lawn[(dx<1?1:0)+(dz<1?2:0)].geometry,t=g.attributes,k=g.instanceCount++;
   t.originXZ.setXY(k,x,z);
   t.knotA.setXYZW(k,u[a],u[a+1],u[a+2],u[a+3]);t.knotB.setXYZW(k,u[b],u[b+1],u[b+2],u[b+3]);
   t.knotC.setXYZW(k,u[c],u[c+1],u[c+2],u[c+3]);t.knotD.setXYZW(k,u[d],u[d+1],u[d+2],u[d+3]);
  }
  for(const o of lawn){
   const g=o.geometry;o.visible=g.instanceCount>0;
   if(o.visible)for(const name of patchAttrs){
    const attr=g.attributes[name];attr.updateRange.offset=0;attr.updateRange.count=g.instanceCount*attr.itemSize;attr.needsUpdate=true;
   }
  }
 }
 // A continuous nap and a separate silhouette. Each rooted fan holds several
 // rounded leaves. Only the upper edge tips over. The buried edge stays fixed.
 const tips=new T.InstancedBufferGeometry();
 tips.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));
 tips.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));
 tips.setIndex([0,1,2,2,1,3]);
 for(const k of ['tuftRoot','tuftSlope'])tips.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(36000*4),4).setUsage(T.DynamicDrawUsage));
 const tipMat=new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide});
 tipMat.customProgramCacheKey=()=>'anchored-tips-15';
 tipMat.onBeforeCompile=(h,renderer)=>{
  const trim=renderer?.capabilities?.vertexTextures?'#define PILE_VERTEX_MASK\n':'';
  h.uniforms.lawnSnow35=snow27;
  h.uniforms.pileMask={value:mask};h.uniforms.pileBounds={value:new T.Vector4(...field.bounds)};
  const vary='varying vec3 tuftTint;varying vec3 leafCoord;varying float keepLeaves;\n';
  h.vertexShader=trim+meadowGLSL+daylightGLSL+TRI_GLSL+vary+`
uniform float lawnSnow35;
attribute vec4 tuftRoot,tuftSlope;
#ifdef PILE_VERTEX_MASK
uniform vec4 pileBounds;
uniform sampler2D pileMask;
#endif
`+h.vertexShader.replace('#include <beginnormal_vertex>',`
   vec3 objectNormal=normalize(vec3(-tuftSlope.x,1.,-tuftSlope.y));
  `).replace('#include <begin_vertex>',`
   vec3 foot=tuftRoot.xyz;
   float seed=abs(tuftRoot.w);
   float yaw=6.2831853*fract(seed*11.791+tuftSlope.z*5.643);
   vec2 right=vec2(cos(yaw),sin(yaw));
   float reach=tuftSlope.w;
   float farBand=smoothstep(11.,42.,reach);
   keepLeaves=smoothstep(.0,max(2.6,.31*reach),reach-distance(foot,cameraPosition));
   float growth=1.-smoothstep(.08,.77,lawnSnow35);
   #ifdef PILE_VERTEX_MASK
    vec2 coord=(foot.xz-pileBounds.xz)/(pileBounds.yw-pileBounds.xz);
    vec3 zoneTag=texture2D(pileMask,vec2(coord.x,1.-coord.y)).rgb;
    growth*=1.-smoothstep(.34,.54,max(zoneTag.r,zoneTag.b));
   #else
    if(tuftRoot.w<0.)growth=0.;
   #endif
   float width=mix(.159,.239,farBand)*(.81+.25*tuftSlope.z);
   float grade=dot(right,tuftSlope.xy);
   width*=inversesqrt(1.+.90*grade*grade);
   vec2 across=right*position.x*width;
   float height=(.119+.049*seed+.034*farBand)*growth;
   // Downward pitch is the camera backward axis projected onto world up.
   // Root vertices have y=0, so neither pitch nor yaw can dislodge them.
   float fold=smoothstep(.25,.985,viewMatrix[1][2]);
   float lean=mix(.13+.13*tuftSlope.z,.86+.055*tuftSlope.z,fold);
   float rise=height*position.y*sqrt(1.-lean*lean);
   vec2 sweep=vec2(-right.y,right.x)*(height*position.y*lean);
   vec3 transformed=foot+vec3(across.x+sweep.x,rise+dot(across+sweep,tuftSlope.xy),across.y+sweep.y);
   transformed.xz+=objectNormal.xz*rise*.52;
   if(growth<.025)transformed=foot;
   leafCoord=vec3(position.xy,seed);
   tuftTint=softMeadow(v24MeadowTri(foot+vec3(across.x,dot(across,tuftSlope.xy),across.y),objectNormal))*(.91+.128*tuftSlope.z);
  `);
  h.fragmentShader=vary+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float y=leafCoord.y,seed=leafCoord.z;
   float x=leafCoord.x-.19*(seed-.5)*y*y;
   float u=x*5.3+seed*31.;
   float arch=sqrt(max(0.,1.-x*x*x*x));
   float crown=-1.,shade=0.;
   for(int i=-1;i<=1;i++){
    float id=floor(u)+float(i);
    float a=fract((id+seed)*.75488+seed*11.);
    float b=fract(id*.38196+seed*83.);
    // Dissolve whole leaves in a stable shuffled order, never shrink a row.
    if(fract(id*.56984+seed*97.1)>=keepLeaves)continue;
    float side=(u-id-.5)+(a-.5)*.88*y*y;
    float r=side/(.385+.205*a+.14*(1.-y));
    float top=(.43+.405*b)*arch+.122*sqrt(max(0.,1.-r*r));
    if(abs(r)<1.&&top>crown){crown=top;shade=a;}
   }
   // Resolve a grazing leaf to its base colour as it becomes subpixel.
   vec2 span=fwidth(leafCoord.xy);
   float clarity=1.-smoothstep(.095,.49,max(span.x,span.y));
   if(abs(x)>.997||y>crown||y<.05*abs(x))discard;
   float tip=smoothstep(.14,1.,y/max(.04,crown));
   float depth=smoothstep(.17,.52,y);
   vec3 blade=mix(vec3(.73,.76,.74),vec3(1.23,1.19,1.105),tip)*(.915+.17*shade);
   diffuseColor.rgb*=tuftTint*mix(vec3(1.),blade,depth*clarity);
  `).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;');
 };
 const blades=new T.Mesh(tips,tipMat);blades.name=label+'圓頭短草';blades.userData.kind='roundTips';
 blades.frustumCulled=false;blades.receiveShadow=true;blades.castShadow=false;group.add(blades);
 const bladeCache=new Map(),tipPoint=new T.Vector3(),tipBounds=new Map();
 // Bound a 4 m tile by the actual terrain vertices, not just its centre.
 // The frustum margin includes the player translation and turn thresholds.
 function visibleTips(i,j,x,z){
  const id=i*1024+j;
  let box=tipBounds.get(id);
  if(!box){
   let lo=Infinity,hi=-Infinity;
   const I=at(xs,x+2)+1,J=at(zs,z+2)+1;
   for(let v=at(zs,z-2);v<=J;v++)for(let u=at(xs,x-2);u<=I;u++){
    const y=knotGrid[4*(u+v*xs.length)+1];lo=Math.min(lo,y);hi=Math.max(hi,y);
   }
   box=new T.Sphere(new T.Vector3(x,(lo+hi)*.5,z),Math.hypot(2,2,(hi-lo)*.5));
   tipBounds.set(id,box);
  }
  const guard=box.radius+1.25+.10*(box.center.distanceTo(eye)+box.radius);
  for(const plane of vegView.planes)if(plane.distanceToPoint(box.center)<-guard)return false;
  return true;
 }
 let tipEpoch=0;
 const onGrass=n=>turfBits[n>>3]&(1<<(n&7));
 function tipCell(i,j,band){
  const key=i*4096+j*4+band;
  let cell=bladeCache.get(key);if(cell)return cell;
  const rnd=seeded(Math.imul(i,233331)^Math.imul(j,47827)^band*1711^12131),N=[27,10,4][band],data=[];
  for(let v=0;v<N;v++)for(let u=0;u<N;u++){
   const x=4*(i+(u+.10+.8*rnd())/N),z=4*(j+(v+.10+.8*rnd())/N);
   const a=rnd(),b=rnd();
   if(x<x0||x>x1||z<z0||z>z1||clearDeck(x,z))continue;
   const k=Math.min(hh-1,Math.floor((z-z0)*hh/(z1-z0)))*ww+Math.min(ww-1,Math.floor((x-edge)*ww/(x1-edge)));

   if(town){if(!town.grass(x,z))continue;}
   else if(!(x<edge||onGrass(k)||onGrass(k-1)||onGrass(k+1)||onGrass(k-ww)||onGrass(k+ww))||Math.hypot(x-66,z+212)<6.7||(x>116&&x<131&&Math.abs(z+246)<3.2))continue;
   const I=at(xs,x),J=at(zs,z),dx=xs[I+1]-xs[I],dz=zs[J+1]-zs[J];
   const upper=(x-xs[I])/dx+(z-zs[J])/dz>1;
   const q=(I+J*xs.length+(upper?1+xs.length:0))*4,sign=upper?-1:1;
   const y=knotGrid[q+1],gx=(knotGrid[q+4*sign+1]-y)/(sign*dx),gz=(knotGrid[q+4*sign*xs.length+1]-y)/(sign*dz);
   const Y=y+gx*(x-xs[I+Number(upper)])+gz*(z-zs[J+Number(upper)]);
   if((!town&&Y<-.035&&!dryMeadow(x,z))||gx*gx+gz*gz>1.28)continue;
   // Interleaved populations; the coarse set is present up close as well.
   const rank=(a*79.7+b*41.5)%1;
   const reach=band===0?9.4+5.2*rank:band===1?14.1+15.6*rank:26+31*rank;
   data.push(x,Y-.006,z,town||x<edge||onGrass(k)?a:-a,gx,gz,b,reach);
  }
  cell={data:new Float32Array(data),epoch:0};bladeCache.set(key,cell);return cell;
 }
 function updateTips(){
  tipEpoch++;
  const t=tips.attributes;let count=0;
  const ci=Math.floor(eye.x/4),cj=Math.floor(eye.z/4);
  for(let band=0;band<3;band++){
   const R=[15.1,30.2,57.5][band],D=Math.ceil(R/4)+1;
   for(let i=ci-D;i<=ci+D;i++)for(let j=cj-D;j<=cj+D;j++){
    const x=i*4+2,z=j*4+2;
    if((x-eye.x)**2+(z-eye.z)**2>(R+3)**2)continue;
    if(x+2<x0||x-2>x1||z+2<z0||z-2>z1||!visibleTips(i,j,x,z))continue;
    const cell=tipCell(i,j,band),d=cell.data;cell.epoch=tipEpoch;
    for(let k=0;k<d.length;k+=8){
     tipPoint.set(d[k],d[k+1],d[k+2]);
     const ds=tipPoint.distanceToSquared(eye);
     const maxDist=d[k+7]+.48;
     if(ds>maxDist*maxDist)continue;
     const limit=-1.25-.10*Math.sqrt(ds);let inside=true;
     for(const pl of vegView.planes)if(pl.distanceToPoint(tipPoint)<limit){inside=false;break;}
     if(!inside||count>=t.tuftRoot.count)continue;
     t.tuftRoot.setXYZW(count,d[k],d[k+1],d[k+2],d[k+3]);
     t.tuftSlope.setXYZW(count,d[k+4],d[k+5],d[k+6],d[k+7]);count++;
    }
   }
  }
  tips.instanceCount=count;blades.visible=count>0;
  for(const a of [t.tuftRoot,t.tuftSlope])if(count){a.updateRange.offset=0;a.updateRange.count=count*4;a.needsUpdate=true;}
  for(const [key,cell] of bladeCache)if(cell.epoch<tipEpoch-3)bladeCache.delete(key);
 }

 return {lawn,blades,updateLawn,flowers26};
 }
 const {lawn,blades,updateLawn,flowers26}=makeLawn({xs:landX,zs,mask,group,vegView,bounds:landBox});
 function townLawn(parent,mask,grass,view){
  const local=new T.Group();local.name='小鎮・連續絨草';parent.add(local);
  const X=Array.from({length:513},(_,i)=>i*.5-110);
  const Z=Array.from({length:379},(_,j)=>j*.5-131);
  const height=(x,z)=>z<=-123?ground(x,z):z>=-121?-.014:ground(x,-123)*(-121-z)*.5-.014*(z+123)*.5;
  const layer=makeLawn({xs:X,zs:Z,mask,group:local,vegView:view,bounds:[-110,146,-132,60],south:{height,grass}});
  mirrorOmissions.push(local);
  return {root:local,update(cam,indoors){
   local.visible=!indoors&&cam.position.y<58&&cam.position.z> -190&&cam.position.z<116;
   if(local.visible)layer.updateLawn(cam);
  }};
 }
 // Every species uses the spring's petal outline and colour falloff. Two instanced
 // passes share the static tree transforms. Neither adds per-tree draw calls.
 const clusters=[],leafBall=new T.Sphere();
 for(const kind of ['canopy','needles','spray'])for(const [x,y,z,w,h,d,c,,a] of treeParts[kind]){
  const col=C(c).convertSRGBToLinear();
  clusters.push({x,y,z,r:Math.max(w,h,d)*1.47,record:[x,y,z,a,w,h,d,col.r,col.g,col.b,mapleTints.has(c)?1:0]});
 }
 function leafPass(count,inner,outer,seed){
  const rand=seeded(seed),p=[],u=[],tint=[],ix=[];
  for(let j=0;j<count;j++){
   const a=j*2.399963+seed,v=(j+.5)*2/count-1,r=Math.sqrt(1-v*v);
   const bump=.974+.08*Math.sin(5*a+v*4)+.055*Math.sin(9*a-v*7)+.105*(rand()-.5);
   const x=Math.cos(a)*r*bump,y=v*bump*.89,z=Math.sin(a)*r*bump;
   const size=(.143+.166*rand())*(inner>55?1.24:.92);
   const k=p.length/3;
   const lum=.17*Math.sin(a*6+v*3)+.09*(j%3-1);
   for(const [du,dv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    p.push(x,y,z);u.push(du*size,dv*size);
    tint.push(lum,.5+.5*Math.cos(a*9),0);
   }
   ix.push(k,k+1,k+2,k,k+2,k+3);
  }
  const geometry=new T.InstancedBufferGeometry();
  const data=new T.InstancedInterleavedBuffer(new Float32Array(11*clusters.length),11,1);
  data.setUsage(T.DynamicDrawUsage);
  for(const [name,size,offset] of [['twig',4,0],['spread',3,4],['pigment',3,7],['mapleKind',1,10]])
   geometry.setAttribute(name,new T.InterleavedBufferAttribute(data,size,offset));
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  geometry.setAttribute('petalTint',new T.Float32BufferAttribute(tint,3));
  geometry.setIndex(ix);geometry.instanceCount=0;
  const material=new T.ShaderMaterial({
   uniforms:{night:afterDark,snow27,band:{value:new T.Vector2(inner,outer)}},
   vertexShader:leafTone30+`attribute float mapleKind;attribute vec4 twig;attribute vec3 spread,pigment,petalTint;
   uniform float snow27;uniform vec2 band;varying float mapleLeaf;varying vec2 leaf;varying vec3 shade;varying float farMist;
   void main(){
    float c=cos(twig.w),s=sin(twig.w);
    vec3 q=position*spread;
    q.xz=mat2(c,-s,s,c)*q.xz;
    vec3 root=twig.xyz;mapleLeaf=mapleKind;
    vec4 p=modelViewMatrix*vec4(root+q,1.);
    float phi=dot(q+root,vec3(8.71,19.34,16.8));
    float a=sin(phi),b=cos(phi);
    vec2 shape=uv*vec2(1.,.78+.19*sin(phi*.63));
    float dist=length(root-cameraPosition);
    float fade=1.-smoothstep(band.x+petalTint.y*6.,band.y,dist);
    p.xy+=mat2(b,a,-a,b)*shape*min(spread.x,spread.z)*fade;
    float lum=clamp(.49+.49*position.y-.125*cos(twig.w+position.z)*position.x+petalTint.x*.61,0.,1.);
    shade=leafTone30(pigment,lum,mapleKind,snow27,position.y);
    farMist=smoothstep(42.,156.,-p.z);leaf=sign(uv);
    gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:springWork.leafFragment.replace(/if\(shade.r>[^)]+\)/,'if(mapleLeaf>.5)').replace('varying vec2 leaf;', 'varying float mapleLeaf;varying vec2 leaf;')
  });
  const mesh=new T.Mesh(geometry,material);mesh.name='北岸樹冠｜'+(inner>90?'遠景葉緣':inner>55?'中景葉簇':'近景花葉');
  mesh.userData.kind='leafClusters';mesh.frustumCulled=false;mesh.visible=false;group.add(mesh);
  return {mesh,geometry,data,r2:outer*outer,last:[],n:0,changed:false};
 }
 const layers=[leafPass(13,96,132,881),leafPass(21,64,94,117),leafPass(70,40,63,287)];
 function updateLeaves(camera){
  const pos=camera.position;
  for(const layer of layers){layer.n=0;layer.changed=false;}
  for(const o of clusters){
   const d2=(o.x-pos.x)**2+(o.y-pos.y)**2+(o.z-pos.z)**2;
   if(d2>=132*132)continue;
   leafBall.center.set(o.x,o.y,o.z);leafBall.radius=o.r;
   if(!vegView.intersectsSphere(leafBall))continue;
   for(const layer of layers)if(d2<layer.r2){
    const i=layer.n++;
    if(layer.last[i]===o)continue;
    layer.last[i]=o;layer.data.array.set(o.record,i*11);layer.changed=true;
   }
  }
  for(const {mesh,geometry,data,n,changed} of layers){
   geometry.instanceCount=n;mesh.visible=n>0;
   if(changed){data.updateRange.offset=0;data.updateRange.count=n*11;data.needsUpdate=true;}
  }
 }
 const mirrorOmissions=[...ivyFaces,lampGlow,motes,blades,...flowers26,...layers.map(layer=>layer.mesh),...lawn,...springWork.root.children.filter(o=>['flower','springFX'].includes(o.userData.kind))],hiddenForMirror=[];
 for(const cell of forestTiles.values())for(const o of cell.root.children)
  if(['grass','flower','fern','reed','brush'].includes(o.userData.kind))mirrorOmissions.push(o);
 // Use the reflected camera for bank trees. Looking down can put their
 // crowns outside the main view even though the reflection is still visible.
 const treeViews35=[];
 for(const cell of forestTiles.values())for(const o of cell.root.children){
   const {kind,bounds}=o.userData;
   if(!['grass','flower','fern','reed','brush'].includes(kind))
    treeViews35.push({o,bounds,range:kind==='root'||kind==='bough'?30:53,was:false});
 }
 const mirrorsSaved35=new Uint8Array(terrainBatches.length),originalSky35=new T.Vector3();
 function reflectForest(cam,render){
  originalSky35.copy(skyDome.position);
  const p=cam.position;
  function omit(o){if(o.visible){hiddenForMirror.push(o);o.visible=false;}}
  if(p.distanceToSquared(sh.position)>59*59){omit(sh);omit(springWork.root);}
  if(p.distanceToSquared(foxHouse.position)>54*54)omit(foxHouse);
  vegView.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(let i=0;i<terrainBatches.length;i++){
   const tile=terrainBatches[i],b=tile.geometry.boundingBox;
   mirrorsSaved35[i]=+tile.visible;
   tile.visible=b.distanceToPoint(p)<69&&vegView.intersectsBox(b);
  }
  for(const item of treeViews35){
   const {o,bounds,range}=item;
   item.was=o.visible;
   o.visible=o.parent.visible&&bounds.distanceToPoint(p)<range&&vegView.intersectsBox(bounds);
  }
  skyDome.position.copy(cam.position);
  for(const o of mirrorOmissions)omit(o);
  try{return render();}finally{
   for(const o of hiddenForMirror)o.visible=true;
   hiddenForMirror.length=0;
   for(const item of treeViews35)item.o.visible=item.was;
   for(let i=0;i<terrainBatches.length;i++)terrainBatches[i].visible=!!mirrorsSaved35[i];
   skyDome.position.copy(originalSky35);
  }
 }
 // Keep town vegetation independent of the terrain frustum on the north bank.
 const townCanopy=new T.Group();
 if(options.combined){
  townCanopy.name='小鎮・林蔭';scene.add(townCanopy);
  for(const cell of forestTiles.values())if(cell.z>=-126)townCanopy.add(cell.root);
  for(const layer of layers)townCanopy.add(layer.mesh);
 }
 const haze31={value:1};
 function updateCells(camera,full=false){
  const {x,z}=camera.position;
    for(const cell of forestTiles.values()){
     const d=(cell.x-x)**2+(cell.z-z)**2;
     cell.root.visible=full||d<(cell.root.visible?145**2:137**2);
     if(cell.root.visible)for(const o of cell.root.children){
      const {kind,sphere}=o.userData;
      if(lowParts[kind]){
       const useLow=d>(kind==='brush'?(o.userData.degraded?24**2:29**2):(o.userData.degraded?32**2:38**2));
       if(useLow!==o.userData.degraded){o.geometry=useLow?lowParts[kind]:o.userData.near;o.userData.degraded=useLow;}
      }
      const far=['grass','reed','flower','fern'].includes(kind)?68:full?760:154;
      o.visible=d<far**2&&vegView.intersectsSphere(sphere)&&vegView.intersectsBox(o.userData.bounds);
      o.castShadow=['trunk','canopy','needles','crag'].includes(kind)&&d<34**2;
     }
    }
 }
 function updateTownTrees(cam){
  vegView.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  updateCells(cam);updateLeaves(cam);
 }
 const landmarks=[{name:'北岸森林入口',x:28,z:-145.5},{name:'北岸林道',x:45,z:-158},{spot:'foot',name:'西山木橋',x:map.FOOTB.x,z:map.FOOTB.z,lookAt:[-35,-197.25],pitch:-.16},{spot:'mount',name:'天后山螺旋步道',x:66,z:-172,lookAt:[80,-179]},{name:'天后山頂營火',x:70.5,z:-207.3,lookAt:[66,-212],pitch:-.09},{name:'女神泉神社',x:93.5,z:-254,lookAt:[shX,shZ]},{name:'女神谷瀑布',x:109,z:-254.5,lookAt:[105.1,-246.4],pitch:.28}, {name:'女神泉・對岸觀瀑',x:84.5,z:-250.5,lookAt:[103.5,-246.7],pitch:.28},{name:'狐狸石像',x:-69.5,z:-236.5,lookAt:[foxX,foxZ]},...(portalRoot?[portal]:[]),
  {name:'楓林道・往女神泉',x:21.5,z:-183,lookAt:[22.4,-192]},
  {name:'北岸西泉池',x:29,z:-161.5,lookAt:[29,-167],pitch:-.23},
  {name:'北岸東泉池',x:97,z:-158.5,lookAt:[97,-164],pitch:-.23},
  {name:'滑翔傘跳台',x:66,z:-207.9,lookAt:[66,-204],pitch:-.24},
  {name:'金葉樹下',x:26.5,z:-155.5,lookAt:[28.2,-157.4],pitch:.88},
  {name:'女神泉北草甸',x:68,z:-258,lookAt:[92,-268],pitch:-.17},
  {spot:'ivy',name:'西山垂藤飛覽',x:7,z:-217,lookAt:[-23,-234],pitch:-.165},
  {spot:'wall',name:'天后山岩壁',x:80.141,z:-175.448,lookAt:[68,-182],pitch:.36},
  {name:'東側河口木橋',x:137,z:-193,lookAt:[156,-195],pitch:-.16},
  {spot:'fox',name:'狐狸神社・櫻花林',x:-68.25,z:-233.5,lookAt:[-71.51,-245.17],pitch:.19},
  {spot:'footpath',name:'西山木橋・東岸',x:-14.8,z:-192.2,lookAt:[-23,-194.25],pitch:-.16},
  {spot:'ivyback',name:'西山垂藤・背坡',x:-53,z:-250,lookAt:[-23,-234],pitch:-.16,flight:16},
  {spot:'ivyn',name:'西山垂藤・北端',x:-6,z:-273,lookAt:[-11,-257],pitch:-.09,flight:17},
  {spot:'ivys',name:'西山垂藤・南端',x:-48,z:-195,lookAt:[-36,-211],pitch:-.16,flight:15},
  {spot:'snowhill',name:'天后山・環山飛覽',x:12,z:-226,lookAt:[66,-212],flight:36,pitch:-.455},
  {spot:'maples',name:'女神泉・楓葉步道',x:57,z:-255.5,lookAt:[76,-254.4],pitch:.12}];
 // The clock eases the shared phase. Keep all lighting on that same curve.
 await new Promise(done=>setTimeout(done,0));
 const worldUp35=new T.Vector3(0,1,0);
 const linear35=hex=>new T.Color(hex).convertSRGBToLinear();
 const skyFill35=[0xe2f3ff,0xffe2e5,0x94b3ef].map(linear35);
 const groundFill35=[0xffdec0,0xb394ae,0x4e5581].map(linear35);
 const sunlight35=[0xffedbf,0xffae5b,0xe6d8b4].map(linear35); /* (12/20 主委「光線太硬 光也要再黃一點」: moonlight a soft pale yellow, not blue-white) */
 const fog35=[0xb7e0ee,0xeeab91,0x293e6b].map(C);
 function tone35(t,day,dusk,night){
  return t<1?blend(day,dusk,t):t<2?blend(dusk,night,t-1):night;
 }
 // Track the orbit even when the palette is constant at noon or midnight.
 function snapTarget35(x,z,y=ground(x,z)){
  const target=sun.target.position.set(x,y,z),texel=78/sun.shadow.mapSize.x;
     for(const axis of [right,up]){const v=target.dot(axis);target.addScaledVector(axis,Math.round(v/texel)*texel-v);}
     sun.position.copy(target).add(key);
 }
 function updateOrbit35(clock){
  skyDome.setOrbit35(clock);
  const t=skyDome.material.uniforms.phase.value;
  const beam=skyDome.beam35;
  const weather=skyDome.material.uniforms,cover=weather.cloudCover35.value,flash=weather.lightning35.value;
  key.copy(horizon7.value);key.y=Math.max(.17,key.y);key.setLength(44);
  right.crossVectors(worldUp35,key).normalize();up.crossVectors(key,right).normalize();
  if(fill)fill.intensity=(tone35(t,1.05,.91,.82)+.19*(1-beam))*(1-.29*cover)+flash;
  if(sun){
   if(skyDome.lunar35)sun.color.copy(sunlight35[2]);
   else sun.color.copy(sunlight35[0]).lerp(sunlight35[1],Math.min(1,t));
   sun.intensity=(skyDome.lunar35?.4: tone35(t,1.05,1.34,.3))*beam*(1-.87*cover);
   sun.position.copy(sun.target.position).add(key);
  }
 }
 function setPhase(t,clock){
  t=clamp(t,0,2);
  const i=Math.floor(t),j=Math.min(i+1,2),u=t-i;
  skyDome.setSkyPhase35(t,clock);
  afterDark.value=tone35(t,0,.29,1);
  updateOrbit35(skyDome.orbit35);
  if(fill){
   fill.color.copy(skyFill35[i]).lerp(skyFill35[j],u);
   fill.groundColor.copy(groundFill35[i]).lerp(groundFill35[j],u);
  }
  if(scene.fog?.isFog){
   scene.fog.near=32;
   scene.fog.far=147;
   scene.fog.color.copy(fog35[i]).lerp(fog35[j],u);
  }
  if(portalRoot){
   // Once the arch has moved to the northern path it is an all-day entrance.
   const alpha=portalRoot.userData.moved?1:ss(1.5,1.75,t);
   portalRoot.visible=alpha>0;
   for(const m of portalMats35){
    m.opacity=alpha;
    m.transparent=alpha>0&&alpha<1;
   }
  }
  springWork.setPhase(t);
  lampMat.emissiveIntensity=tone35(t,.14,.89,1.58);
  lampAlpha35.value=Math.min(t,1);lampGlow.visible=t>0;
  shrinePhase.value=tone35(t,0,.51,1);
  shrinePhase.foxLamp.emissiveIntensity=shrinePhase.lamp.emissiveIntensity=tone35(t,.22,.76,1.35);
  fireflyLight35.value=Math.max(0,t-1);motes.visible=t>1;
 }
 setPhase(skyDome.material.uniforms.phase?.value??0,skyDome.orbit35);
 // The local extension shares its height function with ray and foot placement.
 const spur=yunhu?.build(T,group,ground,x0,apron);
 if(spur){paths.push(yunhu.path);landmarks.push({name:'雲湖山徑',x:-115,z:yunhu.center(-115),lookAt:[yunhu.x,yunhu.z]});}
 return {portalVeil69,buildMoonArch68,spawn:[28,-145.5],lookAt:[33,-154],ground:spur?spur.ground:ground,bounds:map.bounds,landmarks,paths,walkToPool,canWalk:spur?(x,z)=>spur.walk(x,z)||canWalk(x,z):canWalk,portal:portalRoot?portal:undefined,
  townLawn,townTrees,townCanopy,updateTownTrees,water35:springWork.water35,meadowShader:meadowGLSL+daylightGLSL,
  title:'北岸森林',sky:0x89c9e9,fog:[0xa6d5e8,42,186],root:group,skyDome,snow27,setPhase,updateOrbit35,snapTarget35,lightOffset:key,setNight(flag){setPhase(flag?2:0);},onContextRestored(){springWork.onContextRestored();},update(t,dt,camera,renderer){
   if(camera&&camera.position){
    // Spatial batches are visual-plant-only. No terrain, water or walk cells
    // switch here. Hysteresis keeps cells from popping at a single boundary.
    const x=camera.position.x,z=camera.position.z;
    motes35.visible=z< -110&&camera.position.y<30;
    if(motes35.visible){
     motes35.material.uniforms.seconds.value=t;
     motes35.material.uniforms.screen.value=renderer?.domElement?.height||540;
    }
    if(sun){
     snapTarget35(x,z);
    }
    camera.updateMatrixWorld();vegView.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    foxHouse.visible=this.fullView31||(x+71.51)**2+(z+245.17)**2<144**2;
    const peakRange=camera.position.y<12?56:87;
    summit.visible=hearth.visible=this.fullView31||(x-mx)**2+(z-mz)**2+(camera.position.y-34)**2<peakRange**2;
    for(const tile of lampTiles){
     const b=tile.geometry.boundingSphere;
     tile.visible=camera.position.distanceToSquared(b.center)<(b.radius+186)**2&&vegView.intersectsSphere(b);
    }
    const along=.485*(x+23.46)-.8745*(z+234),across=.8745*(x+23.46)+.485*(z+234);
    for(let i=0;i<ivyFaces.length;i++){
     const o=ivyFaces[i],{near,far}=o.userData,b=near.boundingBox;
     const hidden=camera.position.y<20&&(i===0?across< -7:i===1?across>7:i===2?along< -28:along>28);
     o.visible=!hidden&&vegView.intersectsBox(b);
     if(o.visible)o.geometry=b.distanceToPoint(camera.position)>(o.geometry===near?66:59)?far:near;
    }
    updateLawn(camera);updateLeaves(camera);

    for(const tile of terrainBatches)tile.visible=vegView.intersectsBox(tile.geometry.boundingBox);
    haze31.value=this.fullView31?0:1;
    updateCells(camera,this.fullView31);
   }
   if(camera)skyDome.position.copy(camera.position);
   time.value=t;springWork.update(t,camera,renderer);
  }};
};
})(window);
