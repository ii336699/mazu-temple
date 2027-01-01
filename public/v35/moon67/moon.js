(function(root){
'use strict';
const zones=root.TianhouZones=root.TianhouZones||{};
zones.moon=function(T,scene){
 const W=(x,n)=>[x,-n], TAU=Math.PI*2;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 const len=Math.hypot;
 function randMaker(seed){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
 const r=randMaker(1217);
 const spec=[['月見石階',0,-90,0],['月光茶亭',-22,-78,2],['祭典草原',0,-45,4],['花語坡',-55,-30,6],['鏡湖',55,-30,2],['枯櫻之丘',0,0,14],['風鈴林',-62,25,6],['觀星台',62,30,12],['狐狸小徑',-82,38,4.8],['螢火谷',-35,70,-3],['影之岩',40,68,8],['月崖',0,92,16]];
 const names=spec.map(([name,x,n,y])=>({name,x,z:-n,y}));
 names[4].access=[55,39.4];names[5].access=[0,3.25];names[10].access=[40,-63.4];
 const profiles=spec.map(([name,x,n,y],i)=>({x,n,y,inner:[2.3,5,12,3,7,4,4,5,3,6,4,5][i],outer:[13,16,28,19,23,38,20,21,13,24,21,23][i]}));
 const routes=[
 [[0,-97.5],[0,-90],[0,-81],[-2,-64],[0,-45],[4,-29],[7,-19],[3,-9],[0,-3.25]],
 [[0,-3.25],[-15,-6],[-34,-21],[-55,-30],[-70,-13],[-76,7],[-62,25],[-73,37],[-66,53],[-52,62],[-35,70],[-19,73],[-24,83],[-14,88],[0,92]],
 [[0,-3.25],[19,-7],[34,-19],[46,-37],[54,-40],[64,-37],[67,-26],[69,-7],[61,8],[62,30],[58,46],[53,59],[40,68],[26,74],[16,84],[0,92]],
 [[0,-81],[-7,-80],[-15,-78],[-22,-78]], [[54,-40],[55,-39.2]], [[-73,37],[-82,38],[-84,49],[-66,53]]
 ];
 const authoredSegments=routes.flatMap((p,k)=>p.slice(1).map((b,i)=>[p[i],b,k===0?1.7:k<3?1.15:.8]));
 function pathAt(x,n){let d=1e9;for(const [a,b,w] of authoredSegments){let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(n-a[1])*dz)/(dx*dx+dz*dz));d=Math.min(d,Math.sqrt((x-a[0]-dx*t)**2+(n-a[1]-dz*t)**2)-w)}return d}
 function baseH(x,z){
  const n=-z;
  let v=2.4+1.3*Math.cos(x*.072)+1.2*Math.sin(n*.075+x*.034)+.81*Math.sin((x-n)*.124)+6*Math.exp(-(x*x+n*n)/9100);
  v+=3.2*Math.exp(-((x-83)**2+(n-52)**2)/500)+2.8*Math.exp(-((x+84)**2+(n+36)**2)/490);
  for(const {x:a,n:b,y,inner,outer} of profiles){const q=len(x-a,n-b);if(q<outer)v=mix(y,v,smooth(inner,outer,q))}
  if(n>93){v=mix(v,-6,smooth(94.6+1.1*Math.sin(x*.15),98.4+1.2*Math.sin(x*.21),n));}
  else if(Math.abs(x)>92)v-=5*smooth(92,101,Math.abs(x));
  return v;
 }

 const grades=[
  [0,0,.46,2.1,4,6.8,9.1,12.3,14],
  [14,10.9,7.3,6,4.8,5.1,6,5,3.5,0,-3,1.5,6,10.5,16],
  [14,11,7.3,3.6,2.9,2.9,4.3,6,9,12,11.2,9.7,8,9,13,16],
  [.46,.88,1.51,2],[2.9,2.72],[5,4.8,4.4,3.5]
 ];
 const gradeSegments=routes.flatMap((p,k)=>p.slice(1).map((b,i)=>{
   const a=p[i],dx=b[0]-a[0],dz=b[1]-a[1];
   return [a[0],a[1],dx,dz,1/(dx*dx+dz*dz),grades[k][i],grades[k][i+1]];
 }));
 function trailH(x,z){
   const n=-z,base=baseH(x,z);
   // A soft trail corridor cuts and fills the same heightfield. Custom authored station
   // elevations keep walking grade reasonable without flattening the neighbouring slope.
   let d=1e9,sw=0,sy=0;
   for(const [a,b,dx,dn,f,ha,hb] of gradeSegments){
     const t=clamp(((x-a)*dx+(n-b)*dn)*f),q=Math.sqrt((x-a-dx*t)**2+(n-b-dn*t)**2);
     if(q<5.8){
       const w=(1-smooth(0,5.8,q))**3;d=Math.min(d,q);sw+=w;sy+=w*mix(ha,hb,t);
     }
   }
   if(!sw)return base;
   let v=mix(sy/sw,base,smooth(.85,5.8,d));
   for(const {x:a,n:b,y} of profiles){const q=len(x-a,n-b);if(q<1.75)v=mix(y,v,smooth(.18,1.75,q));}
   return v;
 }
 // Keep the authored elevations and trail anchors. The 8 m swimming boundary
 // sits just inside the visible, lobed shoreline.
 const lakeY=2.15;
 function shore(a){return 8.41+.28*Math.cos(a*3+.94)+.16*Math.cos(5*a-.4)+.086*Math.sin(8*a)}
 function lakeDistance(x,z){return len(x-55,z-30)-shore(Math.atan2(z-30,x-55))}
 // Spring lips feed two graded runs. Negative distance means wet bed.
 function axis49(x){const k=(x+57)/.82;return -72+2.85*Math.sin(k*.17)+.24*Math.sin(k*.64)}
 function throat49(z){return -37.25+.99*Math.sin((z+77)*.43)-.8*smooth(78,84,-z)}
 function brook(x,z){
   if(x< -63||x> -6||z< -94||z> -63)return 16;
   const k=(x+57)/.82,edge=Math.max(-57.5-x,x+11.5),
     W=1.01+.19*Math.sin(k*.41)+.12*Math.cos(k*.81)+.71*Math.exp(-((x+55.7)**2)/3)+.65*Math.exp(-((x+13.33)**2)/4);
   const runs=Math.max(edge,Math.abs(z-axis49(x))-W);
   const hollow=len((x+36.86)*.755,z+74.91)-3.37-.24*Math.cos(x+z*.4)-.16*Math.sin(z*1.9);
   const out=Math.max(Math.abs(x-throat49(z))-1.22-.17*Math.cos(z*1.74),z+75.1,-89.1-z);
   return Math.min(runs,hollow,out);
 }
 const stages49=[[-59,3.32],[-55.8,3.06],[-49,-.79],[-44,-2.76],[-41,-3.34],[-32.5,-3.34],[-27,-1.07],[-23,-.48],[-20,.78],[-15,4.74],[-13.3,5.43],[-10,5.72]];
 function level49(x,z){
   if(z< -76.5&&x> -42&&x< -32)return -3.34-.19*Math.max(0,-77.3-z);
   let i=1;while(i<stages49.length-1&&stages49[i][0]<x)i++;
   const [a,b]=stages49[i-1],[c,d]=stages49[i],u=clamp((x-a)/(c-a));
   return mix(b,d,u+.028*Math.sin(u*TAU));
 }
 function ford49(x,z){return x>-30&&x< -22&&Math.abs(z+70+(x+35)*.1875)<1.01}
 function h(x,z){
   let y=trailH(x,z);
   const bank=brook(x,z);
   if(bank<3.6){
     const H=level49(x,z);
     const bed=H+mix(-.55,.42,smooth(-.92,.88,bank));
     y=mix(bed,y,smooth(.81,3.6,bank));
   }
   y=mix(8,y,smooth(3.37,5.36,len(x-40,z+68)));
   // Bank the slope against the octagonal footings, leaving the south stair clear.
   const obsDist=Math.hypot((x-62)/4.4,(z+30)/3.5);
   if(obsDist<1.62)y=mix(12,y,smooth(.90,1.62,obsDist));
   const dist=Math.max(Math.abs(x),z);
   if(dist>81)y+=smooth(81,102,dist)*(3.1+2.53*Math.sin(x*.27+z*.18)+1.59*Math.cos(z*.46-x*.25)+1.42*Math.cos((x+z)*.37))*smooth(-.45,5.1,pathAt(x,-z));
   if(Math.abs(x-55)>12||Math.abs(z-30)>12)return y;
   const f=lakeDistance(x,z);
   const bed=mix(2,1.32,smooth(.12,1.55,8.35+f))+.83*smooth(-2.25,0,f)+.20*smooth(0,1.6,f);
   return mix(bed,y,smooth(.15,2.05,f));
 }
 const views=[
  ['steps',0,97,0,77,.275],['tea',-21.3,87.7,-22,78,.135],
  ['festival',1.2,55.5,0,39,.15],['flowers',-52,37,-55,30,.045],
  ['lake',55,39.45,49.1,16,.02],['cherry',-3.85,22,-.51,0,.623],
  ['chimes',-71.58,-12.68,-62,-25,.347],['stars',62.1,-24.8,62,-30,.159],
  ['fox',-78.5,-35,-80.8,-39,-.06],['fireflies',-32,-68.35,-36,-72,.013],
  ['rock',53.7,-58.1,40,-68,.228],['cliff',-.85,-84.8,-1.27,-92,.244]
 ];
 names.forEach((o,i)=>{const [spot,x,z,u,v,pitch]=views[i];Object.assign(o,{spot,access:[x,z],lookAt:[u,v],pitch})});
 const g=new T.Group();g.name='望月丘陵 / 月見石階至月崖';scene.add(g);
 scene.background=new T.Color(0x111a39);scene.fog=new T.FogExp2(0x222c50,.0077);
 const m=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.87,...extra});
 // Sample the sky, lunar disc and warm horizon analytically in reflection space.
 // This preserves a visible specular response on metal even without a cube map.
 function alloy66(color,metalness,roughness,extra={}){
   const mat=m(color,{metalness,roughness,...extra});
   mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
       vec3 eye66=normalize(vViewPosition);
       vec3 ray66=inverseTransformDirection(reflect(-eye66,normal),viewMatrix);
       float rim66=pow(1.-max(0.,dot(normal,eye66)),4.);
       float cosine66=max(0.,dot(ray66,normalize(vec3(-.536,.43,-1.))));
       float stripe66=ray66.x*.73+ray66.z*.68;
       vec3 sky66=mix(vec3(.056,.038,.064),vec3(.18,.22,.41),smoothstep(-.38,.26,ray66.y));
       sky66+=vec3(.38,.48,.79)*exp(-20.*pow(abs(ray66.y-.18),2.));
       sky66+=vec3(1.,.64,.29)*(.09+.77*pow(abs(stripe66),14.))*exp(-4.*abs(ray66.y+.14));
       sky66+=vec3(1.,.94,.83)*(2.6*pow(cosine66,78.)+.41*pow(cosine66,9.));
       vec3 glint66=mix(diffuseColor.rgb,vec3(.93,.92,1.),rim66*.42);
       gl_FragColor.rgb+=sky66*glint66*(.56+.48*metalnessFactor)+vec3(.06,.08,.14)*rim66;
       #include <tonemapping_fragment>`);
   };
   mat.customProgramCacheKey=()=>'moon-alloy-66';
   return mat;
 }
 const materials={stone:m(0x73738d),stoneSide:m(0x616480),ink:m(0x272c47),rock:m(0x6f7596),rockLight:m(0x9b9bb1),bark:m(0x54445b),wood:m(0x512533),woodLight:m(0x8d4433),teal:m(0x3d6f77),roof:m(0x12233a),tile:m(0x224654),white:m(0xcfc4b8),brass:alloy66(0xd17f32,.82,.295),gold:alloy66(0xffb334,.9,.22,{emissive:0xa66020,emissiveIntensity:.086}),warm:m(0xffd4a1,{emissive:0xff7621,emissiveIntensity:.77}),moon:m(0xffedd1,{emissive:0xffdbc3,emissiveIntensity:.65})};
 const V=(...q)=>new T.Vector3(...q);
 const angle=(n,x)=>Math.atan2(x,n);
 const obj=(geo,mat,x,y,z,parent=g)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o};
 const unitBox=new T.BoxGeometry(1,1,1),ball=new T.IcosahedronGeometry(1,1),lowball=new T.IcosahedronGeometry(1,0),unitSphere=new T.SphereGeometry(1,14,9), cylU=new T.CylinderGeometry(1,1,1,8),coneU=new T.CylinderGeometry(.62,1,1,8);
 const box=(m,x,y,z,w,b,d,Y=0,parent=g)=>{let o=obj(unitBox,m,x,y,z,parent);o.scale.set(w,b,d);o.rotation.y=Y;return o};
 const form=(mat,x,y,z,w,b,d,parent=g,geom=ball)=>{let o=obj(geom,mat,x,y,z,parent);o.scale.set(w,b,d);return o};
 const cylinder=(mat,x,y,z,w,b,d,parent=g,geo=cylU)=>form(mat,x,y,z,w,b,d,parent,geo);
 const rod=(mat,ap,bp,w=0.08,v=w,parent=g)=>{const a=V(...ap),b=V(...bp),d=b.clone().sub(a);let o=obj(new T.CylinderGeometry(v,w,d.length(),6),mat,...a.add(b).multiplyScalar(.5).toArray(),parent);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
 const raised=(x,z,dy=0)=>h(x,z)+dy;
 const rgb=new T.Color();
 // One continuous mesh: all dirt paths and grass variation are encoded on the same vertices.
 const gridN=204,terrain=new T.PlaneGeometry(204,204,gridN,gridN);terrain.rotateX(-Math.PI/2);
 const P=terrain.attributes.position,colors=[],surface=[];
 const layGrass=new T.Color(),layEarth=new T.Color(.315,.26,.273),layCliff=new T.Color(.241,.25,.34);
 const shadowSeeds=[[-3,0,4],[0,0,5],[60.45,22.12,3.7],[44.6,28.7,2.3],[51,18,2.4],[-62,-25,3.8],[-22,78,4.3],[-41,-74,3],[40,-68,6],[8,84,3],[-7,84,3],[-61,32,3],[-50,24,2],[11,40,3],[-13,43,3],[-85,-42,3],[69,-34,2],[-8,-88,3]];
 function moss45(x,z){
   const i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);
   const val=(a,b)=>{let n=Math.imul(a,384739)^Math.imul(b,104729);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>13))>>>0)/4294967296};
   return mix(mix(val(i,j),val(i+1,j),u),mix(val(i,j+1),val(i+1,j+1),u),v);
 }
 const lanternPools=[[0,90],[-22,78],[5.5,44],[-5.5,44],[0,-91],[-62,-24],[40,-68]];
 for(let i=0;i<P.count;i++){
   const x=P.getX(i),z=P.getZ(i),n=-z,y=h(x,z);P.setY(i,y);
   const edge=pathAt(x,n),dirt=1-smooth(-.48,.4,edge+.27*Math.sin(z*1.19+x*.38)*Math.cos(x*.28-z*.61));
   const a=clamp(.68*moss45(x*.077,n*.084)+.32*moss45(x*.19+n*.15,n*.19-x*.15));
   const facing=clamp(.48+.66*(h(x+.41,z+.72)-h(x-.41,z-.72)));
   let light=clamp(.18+.59*facing+.26*a+.108*(moss45(x*.36,z*.37)-.5));
   for(const [u,v,w] of shadowSeeds){
     const b=z-v,c=x-u;
     if(b>-w&&b<3.7*w&&Math.abs(c)<3*w)light*=1-.71*Math.exp(-((c-b*.46)**2+(b-w*.8)**2*.38)/(w*w));
   }
   const slopeGlow=Math.exp(-((x+6)**2*.008+(z-6)**2*.044));
   light=clamp(light+.21*slopeGlow);
   const cliff=smooth(91,98,n);
   layGrass.setRGB(.034+.226*light**2+.069*a,.158+.412*light**1.5+.12*a,.242+.198*light+.056*(1-a));
   layEarth.setRGB(.28+.34*light,.207+.285*light,.253+.24*light);
   rgb.copy(layGrass).lerp(layEarth,dirt*.96).lerp(layCliff,cliff*.77);
   for(const [u,v] of lanternPools){let k=(x-u)**2+(z-v)**2;if(k<39){let l=Math.exp(-k*.113);rgb.r+=.32*l;rgb.g+=.134*l;rgb.b-=.017*l}}
   colors.push(rgb.r,rgb.g,rgb.b);surface.push(dirt,y,smooth(-.25,.62,clearance(x,z,edge)));
 }

 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.setAttribute('zoneDirt',new T.Float32BufferAttribute(surface,3));terrain.computeVertexNormals();
 const mH=(x,z)=>{
   const u=clamp((x+102)*gridN/204,0,gridN-.00001),v=clamp((z+102)*gridN/204,0,gridN-.00001);
   const a=Math.floor(u),b=Math.floor(v),f=u-a,t=v-b,g=gridN+1,i=b*g+a;
   const A=P.getY(i),B=P.getY(i+g),C=P.getY(i+g+1),D=P.getY(i+1);
   return f+t<1?A+(D-A)*f+(B-A)*t:C+(B-C)*(1-f)+(D-C)*(1-t);
 };
 const skyClock={value:0},day={value:0},mirror={value:0};
 const haze31={value:1};
 const terrainMat=new T.ShaderMaterial({uniforms:{day,haze31,streamTime:skyClock},vertexShader:`uniform float day;
 attribute vec3 color,zoneDirt;varying vec3 tint,pt,lunarN;varying float trail;
 void main(){pt=position;tint=mix(color,vec3(.059,.138,.018)+color.g*vec3(.48,1.01,.51),day*(1.-zoneDirt.x)*.89);lunarN=normal;trail=zoneDirt.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float day;
uniform float haze31;

 uniform float streamTime;varying vec3 tint,pt,lunarN;varying float trail;
 float seed(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float clouds(vec2 p){
  vec2 u=floor(p),v=fract(p);v*=v*(3.-2.*v);
  return mix(mix(seed(u),seed(u+vec2(1,0)),v.x),mix(seed(u+vec2(0,1)),seed(u+1.),v.x),v.y);
 }
 void main(){
   vec2 p=pt.xz;
   float d=distance(pt,cameraPosition);
   float a=.49*clouds(p*1.7)+.31*clouds(p*5.8)+.2*clouds(p*18.);
   vec3 c=tint*(.81+.35*a+trail*.07);
   vec3 L=normalize(vec3(-.536,.43,-1.)),N=normalize(lunarN);
   vec3 E=normalize(cameraPosition-pt);
   float silver=smoothstep(.01,.67,dot(N,L));
   float veil=.42+.58*clouds(p*.088+a*.046);
   float sheen=pow(max(0.,dot(reflect(-E,N),L)),11.);
   c+=veil*silver*(.53+.47*trail)*vec3(.062,.082,.128)*(.58+1.8*sheen);
   c*=1.-.24*(1.-smoothstep(2.35,5.52,length(p-vec2(.39,.74))));
   c*=1.-.33*(1.-smoothstep(.28,.93,length(vec2(abs(p.x)-2.15,p.y+91.7))));
   if(p.x< -9.&&p.x> -60.&&p.y< -65.&&p.y> -91.)c*=.93+.09*a;
   c=mix(c,mix(vec3(.225,.264,.546),vec3(.59,.77,.82),day),1.-exp(-d*d*.000071*haze31));
   gl_FragColor=vec4(c,1.);
 }`});
 obj(terrain,terrainMat,0,0,0).name='月色原野';
 // Contiguous surface cut by the actual riverbed, including the outlet.
 const water49=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{haze31,seconds:skyClock},
 vertexShader:`attribute vec3 channel; varying vec3 wp,course;
 void main(){wp=position;course=channel;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float haze31;
uniform float seconds;varying vec3 wp,course;
 float rnd49(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.097));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float silk(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(rnd49(i),rnd49(i+vec2(1,0)),u.x),mix(rnd49(i+vec2(0,1)),rnd49(i+1.),u.x),u.y);
 }
 void main(){
   float deep=course.x,dist=length(wp-cameraPosition);
   float pool=1.-smoothstep(2.,5.1,length((wp.xz+vec2(36.86,74.91))*vec2(.84,1.)));
   float outlet=1.-smoothstep(-78.,-75.,wp.z);
   float flow=mix(abs(wp.x+37.),wp.z+76.,outlet);
   float across=mix(course.y,course.z,outlet);
   float t=seconds*.64;
   vec2 uv=vec2(flow+t,across);
   float n=silk(uv*vec2(.86,2.7)+.34*silk(uv*1.62));
   float g=silk(uv*vec2(1.63,4.81)+.45*n);
   float a=silk(wp.xz*vec2(.83,2.4)+vec2(.05,.18)*t);
   float swell=mix(.7*n+.3*g,a,pool);
   vec3 viewDir=normalize(cameraPosition-wp);
   vec3 normal49=normalize(vec3((n-.5)*.27,1.,(swell-.5)*.32));
   float fres=pow(1.-clamp(dot(viewDir,normal49),0.,1.),2.);
   vec3 c=mix(vec3(.15,.49,.48),vec3(.032,.182,.268),smoothstep(.01,.56,deep));
   c+=vec3(.11,.19,.21)*(swell-.39)+vec3(.11,.15,.26)*fres;
   vec2 sky=reflect(-viewDir,normal49).xz;
   c+=pool*vec3(.38,.25,.42)*smoothstep(.34,.89,silk(sky*4.+swell*.23))*.57;
   c+=vec3(.19,.29,.29)*smoothstep(.64,.85,swell)*(1.-pool*.77);
   c+=vec3(.26,.43,.4)*(1.-smoothstep(0.,.113,deep))*smoothstep(.22,.69,g);
   for(int i=0;i<2;i++){
    vec2 center=i==0?vec2(-56.56,-71.84):vec2(-12.46,-71.59);
    float r=length(wp.xz-center);float wave=sin(11.*r-3.5*seconds+a*.7);
    c+=vec3(.36,.41,.46)*exp(-r*1.68)*(.65+.32*wave+.7*n);
   }
   float swift49=1.-smoothstep(.15,.74,pool);
   float ripple49=silk(vec2(flow*7.+t*7.,across*2.71)+swell*3.);
   float eddy49=silk(wp.xz*vec2(1.95,7.13)+vec2(.083,.42)*t+2.8*swell);
   c+=vec3(.11,.165,.19)*(smoothstep(.69,.97,mix(eddy49,ripple49,swift49))-.074);
   vec3 glint66=reflect(normalize(wp-cameraPosition),normalize(vec3((swell-.5)*.32,1.,(ripple49-.5)*.36)));
   c+=vec3(.21,.23,.29)*pow(max(0.,dot(glint66,normalize(vec3(-.536,.43,-1.)))),57.);
   c*=1.-.86*smoothstep(83.8,87.5,-wp.z);
   gl_FragColor=vec4(mix(c,vec3(.225,.264,.546),1.-exp(-dist*dist*.000071*haze31)),1.);
 }`});
 {
  const geo=new T.BufferGeometry(),P49=[],data=[],ix=[],columns=300;
  for(let j=0;j<=156;j++)for(let i=0;i<=columns;i++){
    const x=-60+i/6,z=-91+j/6,y=level49(x,z),b=brook(x,z);
    const k=P49.length/3;P49.push(x,y,z);
    data.push(y-mH(x,z),z-axis49(x),x-throat49(z));
    if(i&&j&&b<1.12)ix.push(k-columns-2,k-1,k,k-columns-2,k,k-columns-1);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(P49,3));geo.setAttribute('channel',new T.Float32BufferAttribute(data,3));geo.setIndex(ix);
  obj(geo,water49,0,0,0).name='雙泉・流螢潭・石門暗河';
 }

 scene.fog.color.set(0x25326b);scene.fog.density=.0092;

 const hemi=new T.HemisphereLight(0x8ba8ff,0x3b2153,.18);g.add(hemi);
 const moonlight=new T.DirectionalLight(0xffeedb,.38);moonlight.position.set(-.536,.43,-1.).multiplyScalar(126);g.add(moonlight);
 const rim=new T.DirectionalLight(0xff9575,.19);rim.position.set(73,30,32);g.add(rim);
 const mainSun=scene.getObjectByName('Preview Sun');
 if(mainSun){mainSun.color.set(0x9cbdff);mainSun.intensity=1.52;mainSun.position.set(-53.6,43,-100);mainSun.shadow.normalBias=.036;}
 // Night remains permanent. Two ragged ribbons drift at different heights; these are
 // drawn into the sky dome, leaving the old sea-of-clouds effect behind the far hills.
 const skyGeo=new T.SphereGeometry(204,38,24);
 const moonLens48={value:1};
 // One atmospheric streak. Only the active hill clock advances the countdown.
 const streak67={value:new T.Vector4(0,0,0,0)},tangent67={value:V()};
 const gap67=()=>270+60*Math.random();
 let next67=gap67(),elapsed67=2;
 function drift67(dt){
   next67-=dt;
   if(next67<=0){
     next67=gap67();elapsed67=0;
     const a=TAU*Math.random(),h=.53+.45*Math.random(),side=Math.random()<.5?-1:1;
     const normal=V(Math.sin(a)*Math.cos(h),Math.sin(h),-Math.cos(a)*Math.cos(h));
     tangent67.value.set(side*Math.cos(a),0,side*Math.sin(a)).addScaledVector(up67,-.55).projectOnPlane(normal).normalize();
     streak67.value.set(normal.x,normal.y,normal.z,0);
   }
   if(elapsed67<1.35){
     elapsed67+=dt;
     streak67.value.w=elapsed67<1.35?elapsed67/1.35:0;
   }
 }
 const up67=V(0,1,0);
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{streak67,tangent67,moonSkyClock:skyClock,day,mirror,moonLens48},vertexShader:`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 dir;
 uniform float moonSkyClock,day,mirror,moonLens48;
 uniform vec4 streak67;uniform vec3 tangent67;
 float skHash(vec2 p){return fract(sin(dot(p,vec2(83.79,29.51)))*13758.346);}
 float skNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(skHash(i),skHash(i+vec2(1,0)),f.x),mix(skHash(i+vec2(0,1)),skHash(i+1.),f.x),f.y);
 }
 float brush(vec2 v,float center,float y,float span,float scale,float phase){
  vec2 p=vec2(v.x-center,v.y-y);
  float edge=1.-smoothstep(span*.44,span,abs(p.x));
  float gust=cos(p.x*8.+phase)*.028+sin(p.x*18.-phase*1.7)*.02;
  float shape=exp(-pow(abs(p.y-gust)*(scale+18.*abs(p.x)),2.))*edge;
  vec2 q=vec2(p.x*9.-phase*.78,p.y*53.+phase*.17);
  return shape*smoothstep(.19,.77,skNoise(q)*.68+skNoise(q*vec2(2.3,1.2)+4.)*.32);
 }
 float brightStar(vec2 d,vec2 p,float width,float wings,float tw){
  vec2 q=abs(d-p);
  float pin=1.-smoothstep(width*.29,width,length(q));
  float ray=max((1.-smoothstep(width*.07,width*.25,q.x))*(1.-smoothstep(width*.4,width*wings,q.y)),
                (1.-smoothstep(width*.07,width*.25,q.y))*(1.-smoothstep(width*.35,width*wings*.77,q.x)));
  return max(pin,ray*.68)*(.88+.12*sin(moonSkyClock*.66+tw));
 }
 void main(){
  vec3 d=normalize(dir);float y=clamp(d.y,0.,1.);
  float bearing=atan(d.x,-d.z);
  float moonSep=length(d-normalize(vec3(-.536,.43,-1.)));
  float nearMoon=exp(-7.8*moonSep*moonSep);
  vec3 c=mix(vec3(.461,.546,.919),vec3(.075,.128,.379),smoothstep(-.035,.54,y));
  c=mix(c,vec3(.015,.021,.109),smoothstep(.28,.88,y));
  c+=nearMoon*vec3(.097,.089,.165)*(1.-smoothstep(.50,.9,y));
  float horizon=exp(-8.7*abs(y-.059));
  c+=horizon*vec3(.103,.051,.071)*(.38+.62*cos(bearing*.5));
  vec2 uv=vec2(bearing/6.283185+.5,asin(clamp(d.y,-1.,1.))/3.141593+.5);
  vec2 id=floor(uv*vec2(392.,198.));float q=skHash(id);
  vec2 f=fract(uv*vec2(392.,198.))-vec2(.24+.52*skHash(id+17.7),.24+.52*skHash(id-10.6));
  float s=(1.-smoothstep(.055,.19,length(f)))*step(.940,q)*smoothstep(.025,.16,y)*(1.-nearMoon*.60);
  float stars=s*(.3+.7*q)*(.81+.19*sin(moonSkyClock*.56+q*81.));
  c+=stars*mix(vec3(.44,.56,.78),vec3(.83,.71,.66),skHash(id-4.86))*.72;
  vec2 skyCoord=vec2(bearing,y);
  float sp=brightStar(skyCoord,vec2(-.44,.453),.0062,2.8,.3)+brightStar(skyCoord,vec2(.438,.374),.0075,2.94,2.4)
   +brightStar(skyCoord,vec2(.163,.53),.0052,2.4,4.4)+brightStar(skyCoord,vec2(.631,.534),.0063,3.,2.2)
   +brightStar(skyCoord,vec2(-.718,.301),.0055,2.3,5.8)+brightStar(skyCoord,vec2(1.465,.454),.0068,3.15,3.2)
   +brightStar(skyCoord,vec2(-1.99,.654),.0074,2.82,4.6);
  c+=sp*vec3(.86,.76,.56);
  float highTime=mod(moonSkyClock,6283.185)*.052;
  float a=brush(skyCoord,-.61,.177,.51,17.,highTime*.82+.9);
  float b=brush(skyCoord,.57,.262,.50,29.,-highTime*.70+1.2);
  float whisper=brush(skyCoord,.43,.098,.76,39.,highTime*.48+2.2);
  float cloud=clamp(a*1.24+b*.94+whisper*.64,0.,.86);
  vec3 tint=mix(vec3(.55,.59,.77),vec3(.81,.81,.97),nearMoon*.47+max(0.,a)*.23);
  c=mix(c,tint,cloud)+max(0.,a-b*.3)*nearMoon*vec3(.056,.043,.065);
  // Angular disc and maria in the same pass as the sky, including the mirror.
  vec3 L=normalize(vec3(-.536,.43,-1.));
  vec3 U=normalize(cross(L,vec3(0,1,0))),B=cross(U,L);
  vec2 st=vec2(dot(d,U),dot(d,B))/(.149*moonLens48);
  float D=dot(d,L)>0.?length(st):50.;
  c+=vec3(.36,.27,.32)*exp(-4.3*max(0.,D-.97))+.11*vec3(.83,.67,1.)*exp(-1.7*max(0.,D-1.));
  if(D<1.04&&dot(d,L)>0.){
    vec2 uv=st+2.6;
    float rock=.49*skNoise(uv*4.8)+.24*skNoise(uv*11.)+.14*skNoise(uv*24.)+.09*skNoise(uv*52.)+.04*skNoise(uv*128.);
    float shade=smoothstep(.23,.76,rock)*(.85-.43*st.y);
    vec3 pearl=mix(vec3(1.,.96,.87),vec3(.825,.749,.812),shade)+.089*pow(D,5.);
    c=mix(c,pearl,1.-smoothstep(.989,1.005,D));
  }
  vec3 daylight=mix(vec3(.99,.897,.795),vec3(.235,.586,.943),smoothstep(-.06,.86,y));
 c=mix(c,daylight+.12*nearMoon,day);
 if(streak67.w>0. && dot(d,streak67.xyz)>.76){
   float u=streak67.w;
   float behind=(u-.5)*.86-atan(dot(d,tangent67),dot(d,streak67.xyz));
   float off=abs(dot(d,cross(streak67.xyz,tangent67)));
   float light=smoothstep(0.,.13,u)*(1.-smoothstep(.64,1.,u));
   float trail=step(0.,behind)*exp(-max(0.,behind)*14.)*(exp(-off*670.)+.19*exp(-off*130.));
   float head=length(vec2(behind,off));
   c+=light*(vec3(.56,.81,1.)*trail+vec3(1.,.94,.82)*(2.3*exp(-head*345.)+.32*exp(-head*70.)));
 }
 c=mix(c,c*vec3(.17,.25,.41),mirror);
 gl_FragColor=vec4(c,1.);
 }`});
 const sky=obj(skyGeo,skyMat,0,0,0);sky.name='月丘夜穹・月暈與流雲';sky.renderOrder=-20;sky.frustumCulled=false;
 sky.onBeforeRender=(_r,_s,cam)=>{sky.position.setFromMatrixPosition(cam.matrixWorld);sky.updateMatrixWorld(true)};
 // Haze ribbons, their clouds leave exit and routes clear.
 const cloudMat=new T.ShaderMaterial({uniforms:{uTime:{value:0},tint:{value:new T.Color(0x74749d)},fade:{value:.64}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uTime;uniform vec3 tint;uniform float fade;varying vec2 vUv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(137.2,19.1)))*5276.71);}
 float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
 void main(){vec2 p=vUv-.5;float e=max(0.,1.-dot(p*p,vec2(4.05,4.08)));vec2 uv=vUv*vec2(8.,2.7)+vec2(uTime*.035,0.);
 float f=noise(uv)*.57+noise(uv*2.2)*.26+noise(uv*4.5)*.17;float a=smoothstep(.27,.67,f)*e*e*fade;gl_FragColor=vec4(mix(tint,tint+vec3(.12,.09,.13),f),a);}`});
 for(let j=0;j<7;j++){let cloud=obj(new T.PlaneGeometry(205,11+j%3*4),cloudMat,(j-3)*12,-4+j*2.5,-107-j*4);cloud.rotation.x=-.16;cloud.renderOrder=2;}
 // Match the outermost vertices one by one. The skirt rolls into folds, then distant hills.
 const rimP=[],rimI=[],rimC=[],ringCount=gridN*4,layers=27;
 for(let k=0;k<ringCount;k++){
   const side=Math.floor(k/gridN),u=k%gridN;
   const ix=[u,204,204-u,0][side],iz=[0,u,204,204-u][side],index=iz*205+ix,x=ix-102,z=iz-102;
   const theta=Math.atan2(x,-z),edgeY=P.getY(index);
   for(let j=0;j<=layers;j++){
    const t=j/layers,d=j*2.12+.102*j*j,r=len(x,z),l=(r+d+(144-r)*smooth(0,20,j))/r;
    const a=theta+.045*Math.sin(theta*5.7+2.7*d/100)*smooth(0,8,j)*Math.sin(theta);
    const xx=Math.sin(a)*l*r,zz=-Math.cos(a)*l*r;
    const high=9.8+6*Math.cos(a*8+d*.132)+3*Math.cos(a*15-d*.094)+2*Math.sin(a*24+d*.18)+.105*d;
    const elev=mix(edgeY,high,smooth(0,9,j))+2.5*Math.sin(17*a)*Math.sin(t*13)+1.9*Math.sin(43*a+d*.264)*smooth(0,6,j)*(1-t);
    rimP.push(j?xx:x,elev,j?zz:z);
    const f=smooth(0,6+2*Math.sin(33*a),j),crest=.09*Math.sin(a*8+d*.132)+.11*t+.06*Math.cos(a*15-d*.094);
    for(let c=0;c<3;c++)rimC.push(mix(colors[index*3+c],[.076+.16*t+crest*.65,.18+.115*t+crest*.8,.31+.26*t+crest][c],f));
    if(j){
      const i=k*(layers+1)+j,b=((k+1)%ringCount)*(layers+1)+j;
      rimI.push(i-1,i,b,b,b-1,i-1);
    }
   }
 }
 const rimG=new T.BufferGeometry();rimG.setAttribute('position',new T.Float32BufferAttribute(rimP,3));rimG.setAttribute('color',new T.Float32BufferAttribute(rimC,3));rimG.setIndex(rimI);
 obj(rimG,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{haze31},vertexShader:`uniform float haze31;
attribute vec3 color;varying vec3 c,pos;void main(){pos=position;
 float d=distance(cameraPosition,position);c=mix(color,vec3(.304,.357,.647),.8*(1.-exp(-d*d*.000056*haze31)));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 c,pos;void main(){
   float t=sin(pos.x*1.3+sin(pos.z*1.6))*sin(pos.z*.87+sin(pos.x*1.4));
   float grain=fract(sin(dot(floor(pos.xz*8.),vec2(83.7,17.37)))*8417.13)-.5;
   float falloff=1.-smoothstep(9.,45.,distance(pos,cameraPosition));
   gl_FragColor=vec4(c*(1.+(.084*t+.14*grain)*falloff),1.);
 }`}),0,0,0).name='雲海・外環山脊';

 // River-worn stones: shared vertices across every meridian; softer,
 // flattened crowns, a buried foot and irregular shoulders.
 function wornStone(phase,n){
   const p=[0,-1,0],idx=[],rings=n/2;
   const ease=(x,q)=>Math.sign(x)*Math.pow(Math.abs(x),q);
   for(let j=1;j<rings;j++){
     let v=j*Math.PI/rings-Math.PI/2;
     for(let i=0;i<n;i++){
       const a=i*TAU/n,b=Math.sin(v),u=Math.cos(v);
       const x=u*Math.cos(a),z=u*Math.sin(a);
       const f=1+.096*Math.sin(3.3*x+2.6*b+phase)*Math.cos(3.2*z+phase)+.047*Math.cos(4.7*z-b*2.+phase)+.019*Math.sin(7*x+8*z+phase);
       p.push(ease(x,.81)*f+.13*b*Math.sin(phase),ease(b,.84)*(.934+.07*f)-.136*x+.045*z+.05*(f-1)*u,ease(z,.86)*f+.095*x);
       const k=1+(j-1)*n+i,l=1+(j-1)*n+(i+1)%n;
       if(j===1)idx.push(0,k,l);
       else idx.push(k-n,k,l,k-n,l,l-n);
     }
   }
   const cap=p.length/3;p.push(.13*Math.sin(phase),1,0);
   for(let i=0;i<n;i++)idx.push(cap,cap-n+(i+1)%n,cap-n+i);
   const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(p,3));gg.setIndex(idx);gg.computeVertexNormals();return gg;
 }
 const mineral45=new Map();
 const flecks45=`
 float h45(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.0973,.1047));v+=dot(v,v.zxy+33.33);return fract((v.x+v.z)*v.y);}
 float fleck45(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h45(i),h45(i+vec2(1.,0.)),f.x),mix(h45(i+vec2(0.,1.)),h45(i+1.),f.x),f.y);
 }`;

 function patina(base){
   if(mineral45.has(base))return mineral45.get(base);
   const mat=m(base.color,{roughness:.923});mat.userData.riverStone=true;
   mat.onBeforeCompile=q=>{
     q.vertexShader='varying vec3 grain45;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngrain45=(modelMatrix*vec4(position,1.)).xyz;');
     q.fragmentShader=flecks45+'varying vec3 grain45;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p45=grain45;
        vec2 stoneP=p45.xz+vec2(.43,-.9)*p45.y;
        float crag=fleck45(stoneP*2.6);
        float chips=fleck45(stoneP*12.+1.84*crag);
        float grit=fleck45(stoneP*47.);
        float vein=fleck45(vec2(stoneP.x*.86,p45.y*10.+stoneP.y*2.)+crag+.23*chips);
        float detail=1.-smoothstep(.015,.096,length(fwidth(stoneP)));
        if(p45.z< -63.&&p45.x< -7.){
           vec3 N49=inverseTransformDirection(normalize(vNormal),viewMatrix);
           float moss49=smoothstep(.60,.95,N49.y*.69+.47*crag+.21*chips);
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.043,.171,.119)*(.75+.5*chips),moss49);
        }
        diffuseColor.rgb*=.48+.29*crag+.19*chips+.17*(grit-.5)*detail+.083*smoothstep(.63,.76,vein);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.048,.137,.126),.69*smoothstep(.49,.79,.57*crag+.34*chips+.09*grit));
     `);
   };
   mineral45.set(base,mat);return mat;
 }
 // Sample short tracks on the original unbatched meshes only at spawn.
 const habitats66=[];
 function habitat66(mesh,x,z,type,y){
   mesh.updateMatrixWorld(true);
   habitats66.push({mesh,x,z,type,y});
   return mesh;
 }
 function crawl66(id,x,z,occupied){
   const rock=id==='mb50_9'||(['mb50_1','mb50_4'].includes(id)&&Math.random()<.55);
   const sites=habitats66.filter(h=>len(h.x-x,h.z-z)<17&&!occupied.some(o=>o.surf?.site===h))
     .sort((a,b)=>len(a.x-x,a.z-z)+(rock===(a.type==='rock')?0:10)-len(b.x-x,b.z-z)-(rock===(b.type==='rock')?0:10));
   const ray=new T.Raycaster(),up=V(0,1,0);
   for(const site of sites.slice(0,6)){
     const {mesh,type,y}=site,dx=x-site.x,dz=z-site.z,a=Math.atan2(dx,dz)+(Math.random()-.5)*.8;
     const n=V(Math.sin(a),0,Math.cos(a)),side=V(n.z,0,-n.x),stone=type==='rock';
     const start=V(site.x,y,site.z).addScaledVector(n,stone?.09:1.35);
     start.y+=stone?2.6:.95+Math.random()*.45;
     const dir=stone?V(0,-1,0):n.clone().negate(),path=[];
     for(let i=-5;i<=5;i++){
       ray.set(start.clone().addScaledVector(stone?side:up,i*.064),dir);
       const hit=ray.intersectObject(mesh,false)[0];if(!hit)break;
       const normal=hit.face.normal.clone().applyMatrix3(new T.Matrix3().getNormalMatrix(mesh.matrixWorld)).normalize();
       if(normal.dot(dir)>0)normal.negate();
       const p=hit.point.addScaledVector(normal,.022);
       if(p.y-mH(p.x,p.z)<.16||normal.dot(dir)>-.52||path.length&&p.distanceTo(path[path.length-1].p)>.14)break;
       const right=V().crossVectors(stone?n:up,normal).normalize();
       const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,V().crossVectors(normal,right),normal));
       path.push({p,q});
     }
     if(path.length<8)continue;
     const mid=path[4].p;
     if(![.55,1,1.52].some(d=>canWalk(mid.x+n.x*d,mid.z+n.z*d)))continue;
     let u=3.5,sign=1,turn=stone?Math.PI/2:0;
     return {site,type,move(o,dt,sp){
       o.st-=dt;if(o.st<=0){o.mv=!o.mv;o.st=.6+Math.random()*1.55}
       if(o.mv||o.flee>0)u+=sign*dt*sp/.064;
       if(u>=path.length-1||u<=0){u=clamp(u,0,path.length-1);sign*=-1}
       const i=Math.min(u|0,path.length-2),A=path[i],B=path[i+1];
       const p=o.m.position.copy(A.p).lerp(B.p,u-i);p.x+=3000;
       o.x=p.x;o.z=p.z;
       const delta=(stone?Math.PI/2:0)+(sign<0?Math.PI:0)-turn;
       turn+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*9);
       o.m.quaternion.copy(A.q).slerp(B.q,u-i);o.m.rotateZ(turn+(o.mv?.045*Math.sin(o.ph*24):0));
     }};
   }
 }
 function flight66(o,dt){
   const goal=Math.atan2(-o.vx,-o.vz);
   o.heading??=goal;
   const delta=goal-o.heading;
   if(Math.hypot(o.vx,o.vz)>.0003)o.heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*7);
   o.m.rotation.set(-1.37+.14*Math.sin(o.ph*3),o.heading,.12*Math.sin(o.ph*4),'YXZ');
   o.m.scale.set(1,1,1);
   if(o.kind!=='fly')return;
   const pos=o.m.geometry.attributes.position,flap=.47+.43*Math.sin(o.ph*15);
   const width=o.s*.5*Math.cos(flap),rise=o.s*.5*Math.sin(flap);
   for(let i=0;i<6;i++){
     const side=i%3-1;
     pos.setX(i,side*width);pos.setZ(i,Math.abs(side)*rise);
   }
   pos.needsUpdate=true;
 }
 /* 雲朵坐騎過水（1/2）：月湖和整條溪的水面高度，不是水就 null */
 function water72(x,z){
   if(lakeDistance(x,z)<-.05)return lakeY;
   return brook(x,z)<-.05?level49(x,z):null;
 }
 function fishing66(x,z){
   if(lakeDistance(x,z)<-.19)return lakeY;
   if(len((x+36.86)*.755,z+74.91)<3.25&&brook(x,z)<-.32)return level49(x,z);
   return null;
 }

 function riverRock(x,z,sx,sy,sz,mat=materials.rock,seed=0,dy=0){
   const gg=wornStone(seed,Math.max(sx,sy,sz)>1.12?26:16);
   const o=form(patina(mat),x,mH(x,z)+dy+sy*.22,z,sx,sy,sz,g,gg);o.rotation.y=seed*.618;
   if(Math.min(sx,sz)>.46&&sy>.37&&sy<1.5&&z>-92)habitat66(o,x,z,'rock',mH(x,z));
   return o;
 }
 const mats=materials;
 // Hero cherry. Major forks are deliberately asymmetric; the open lower profile preserves the fixed moon beyond.
 const tree=new T.Group();tree.name='枯櫻之丘・老櫻';tree.position.y=mH(0,0);tree.scale.setScalar(2);g.add(tree);
 const trR=randMaker(118209), tips=[];
 const dryBark=m(0x2d1a2a,{roughness:.94}),litRidge=m(0x624353),splitBark=m(0x393043);
 dryBark.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 moonBarkPos;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmoonBarkPos=position;');
   q.fragmentShader=flecks45+'varying vec3 moonBarkPos;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 bp=moonBarkPos;
     vec2 wood=bp.xz+vec2(.24,.31)*bp.y;
     float curl=fleck45(wood*1.95+bp.y*.54);
     float grain=fleck45(wood*6.4+curl*1.82);
     float fine=fleck45(wood*24.+grain*2.);
     float detail=1.-smoothstep(.02,.18,length(fwidth(bp)));
     diffuseColor.rgb*=.74+.27*curl+.21*grain+detail*(fine-.5)*.115;
   `);
 };
 function branchTube(pts,r0,r1,col,parent=tree,sides=9){
   const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a))),seg=Math.max(4,pts.length*(sides>=16?5:2));
   const gg=new T.TubeGeometry(curve,seg,1,sides,false),p=gg.attributes.position,a=V(),b=V();
   for(let i=0;i<=seg;i++){
     const u=i/seg;curve.getPointAt(u,a);let rr=mix(r0,r1,u**.64);
     for(let j=0;j<=sides;j++){
       const k=i*(sides+1)+j;const k1=j*TAU/sides;
       const bark=col===dryBark?(1+.10*Math.cos(k1*5.+u*4.)+.063*Math.sin(k1*3.-u*7.)):1;
       b.fromBufferAttribute(p,k).sub(a).multiplyScalar(rr*bark).add(a);p.setXYZ(k,b.x,b.y,b.z)
     }
   }
   gg.computeVertexNormals();return obj(gg,col,0,0,0,parent)
 }
 const spine=[[0,-.28,0],[-.53,.57,.26],[-1.02,2.02,.16],[-.68,3.67,-.16],[.49,5.33,-.54],[1.37,7.19,-.77],[1.24,8.72,-1.02],[1.72,10.33,-1.11],[1.06,11.51,-1.46]];
 // Grow the old cherry and its buttresses as one continuous skin. The old
 // tube began perpendicular to the leaning trunk, exposing its open end.
 function oldCherry66(){
   const curve=new T.CatmullRomCurve3(spine.map(p=>V(...p)));
   const N=128,K=32,M=74,verts=[],tones=[],fibres=[],indices=[];
   const start=.173,A=curve.getPointAt(start),dir=curve.getTangentAt(start);
   const fingers=[[.35,.81,.29],[1.14,1.13,.21],[1.96,.54,.34],[2.94,1.18,.285],
                  [3.62,.71,.27],[4.27,1.27,.24],[5.08,.58,.24],[5.71,1.02,.24]];
   const radius=u=>1.44-1.38*u**.64;
   let axis=V(1,0,0);
   for(let j=0;j<=K+M;j++){
     const t=Math.max(0,1-j/K),u=start+(1-start)*Math.max(0,(j-K)/M);
     const C=curve.getPointAt(u),Tg=curve.getTangentAt(u);
     if(j<=K){
       C.x=mix(A.x+.248,-.075,smooth(.016,.763,t));
       C.z=A.z*(1.-smooth(0.,.74,t));
       Tg.set(0,1,0);
     }else{
       C.x+=.248*(1.-smooth(start,start+.167,u));
       Tg.lerp(V(0,1,0),1-smooth(start,start+.15,u)).normalize();
     }
     axis.addScaledVector(Tg,-axis.dot(Tg)).normalize();
     const across=axis.clone().cross(Tg).normalize();
     for(let i=0;i<N;i++){
       const a=TAU*i/N;
       let crest=0;
       for(const [angle,reach,girth] of fingers){
         const delta=a-angle+.13*t*Math.sin(3*angle+2.1*t);
         crest+=reach*Math.exp((Math.cos(delta)-1)/(girth*girth*.51));
       }
       const grain=1+.059*Math.cos(5*a+u*4)+.04*Math.sin(3*a-u*7)+.017*Math.sin(9*a+u*12);
       const r=radius(u)*grain+.135*t+.16*t**3+crest*(.09*t+.15*t*t+1.38*t**4);
       const p=C.clone().addScaledVector(axis,r*Math.cos(a)).addScaledVector(across,r*Math.sin(a));
       if(j<=K){
         const H=A.y*(1-t)**1.76+.84*crest*t*(1-t)-.194*t**5;
         // The visitor can circle the trunk at 2.96 m. Keep ridges below eye
         // level on that circle and let the high fork lean freely above it.
         const R=len(p.x,p.z),limit=1.311+.94*smooth(.96,1.9,H)+1.92*(1-smooth(.06,.59,H));
         const scale=1-Math.log1p(Math.exp(12*(R-limit)))/(12*R);
         p.x*=scale;p.z*=scale;
         const bed=(mH(p.x*2,p.z*2)-tree.position.y)*.5;
         p.y=H+bed*(1-(1-t)**1.76);
       }
       const light=1-.52*smooth(.42,.94,t)+.28*crest*t+.039*Math.sin(15*a+3*u);
       tones.push(light,light,light);fibres.push(Math.cos(a),Math.sin(a),u*12-t*2.6);
       verts.push(p.x,p.y,p.z);
       if(j){const k=j*N+i,l=j*N+(i+1)%N;indices.push(k-N,k,l-N,l-N,k,l)}
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
   geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));geo.setAttribute('fibre66',new T.Float32BufferAttribute(fibres,3));
   const oak=dryBark.clone();oak.vertexColors=true;
   oak.onBeforeCompile=q=>{
     dryBark.onBeforeCompile(q);
     q.vertexShader='attribute vec3 fibre66; varying vec3 flutes66;\n'+q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nflutes66=fibre66;');
     q.fragmentShader='varying vec3 flutes66;\n'+q.fragmentShader.replace('#include <alphamap_fragment>',`
       vec2 ring66=flutes66.xy;
       float run66=flutes66.z;
       float bend66=fleck45(ring66*4.6+run66*.64);
       float bark66=fleck45(ring66*16.6+vec2(.29,.36)*run66+1.18*bend66);
       float line66=fleck45(ring66*42.+vec2(.16,-.29)*run66+2.2*bark66);
       float detail66=1.-smoothstep(.01,.084,length(fwidth(ring66)));
       diffuseColor.rgb*=.928+.107*bend66+.104*bark66-.214*smoothstep(.57,.85,bark66)+.103*(line66-.5)*detail66;
       #include <alphamap_fragment>`);
   };
   const trunk=obj(geo,oak,0,0,0,tree);
   trunk.name='老櫻・連根主幹';trunk.castShadow=true;
   trunk.userData.cherry66=N;
 }
 oldCherry66();
 // A fluted skirt joins the trunk to the actual triangulated hillside. The
 // last band is buried, so every root disappears naturally into the ground.
 function rootFlare(x,z,r,mat,angle,rim=false,sample=mH){
   const n=rim?14:32,rows=rim?4:7;
   const p=[],index=[],Y=sample(x,z),arms=5;
   for(let j=0;j<=rows;j++){
     const t=j/rows;
     for(let i=0;i<n;i++){
       const a=i*TAU/n,phase=angle+arms*a+.59*Math.sin(a*3.+angle)+.86*t+.24*Math.sin(a*2.-t*4.);
       const lobe=(.5+.5*Math.cos(phase))**2.7;
       const width=.76+.27*Math.cos(a*3.-angle)+.14*Math.sin(2*a);
       const length=.56+.5*t+.31*t*t+1.44*t*t*lobe*width;
       const u=r*length,shift=.08;
       const X=x+Math.cos(a)*u+shift*r*(1.-t)**2,Z=z+Math.sin(a)*u;
       const bed=sample(X,Z);
       const above=r*(1.5*(1.-t)**2.85+.73*lobe*t*(1.-t)**1.46-.19*t**4);
       p.push(X,bed+above+(Y-bed)*(1.-smooth(.04,.53,t)),Z);
       if(j){let k=j*n+i,b=j*n+(i+1)%n;index.push(k-n,b-n,k,b-n,b,k);}
     }
   }
   const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(p,3));gg.setIndex(index);gg.computeVertexNormals();
   obj(gg,mat,0,0,0);
 }
 // Advance the original twigs' independent generator, preserving the canopy.
 for(let j=0;j<45;j++)trR();
 for(let j=0;j<5;j++){
   const a=.25+j*1.19,co=V(Math.sin(a)*.44,0,Math.cos(a)*.41);
   const q=spine.slice(1,7).map(p=>[p[0]+co.x,p[1],p[2]+co.z]);
   branchTube(q,.086,.015,j%3?litRidge:splitBark,tree,5)
 }
 function fork(a,dir,L,rad,depth){
   let p=V(...a),dv=V(...dir).normalize(),ar=[a];
   for(let k=1;k<=4;k++){dv.add(V((trR()-.48)*.43,(trR()-.42)*.38,(trR()-.5)*.54)).normalize();p=p.clone().addScaledVector(dv,L/4);ar.push(p.toArray())}
   const branch=branchTube(ar,rad,Math.max(.008,rad*(depth===2?.21:.38)),depth===2&&trR()>.82?litRidge:dryBark,tree,depth===0?9:6);
   branch.castShadow=depth===0;
   if(depth===2){tips.push([p.toArray(),dv.toArray()]);return}
   obj(new T.SphereGeometry(rad*.39,8,6),dryBark,p.x,p.y,p.z,tree); /* 分岔的地方補圓，不會斷開 */
   const off=trR()*3.2;
   for(let j=0;j<(depth===0?3:2);j++){
     let az=off+j*2.4, nd=dv.clone().add(V(.73*Math.cos(az),.26+trR()*.29,.72*Math.sin(az))).normalize();fork(ar[j<1?3:4],nd.toArray(),L*(.42+trR()*.27),rad*.36,depth+1)
   }
 }
 for(const [a,d,L,R] of [[[-.81,3.45,-.15],[-1,.34,.28],5.72,.59],[[-.21,4.22,-.26],[1,.34,.33],6.35,.62],[[.3,5.07,-.52],[-.83,.36,-.56],5.16,.48],[[.9,6.23,-.66],[.72,.45,-.85],5.6,.39],[[1.37,7.18,-.77],[-.52,.54,.42],4.41,.32],[[1.56,9.14,-1.08],[.64,.72,.19],3.78,.26],[[1.49,10.62,-1.19],[-.57,.66,-.23],3.03,.21]])fork(a,d,L,R,0);
 // Worn break on the lower branch and a distinct broken limb, rather than a perfect Y profile.
 branchTube([[-.76,2.74,.35],[-1.52,3.23,1.15],[-2.34,3.86,1.62]],.42,.19,dryBark,tree,8).castShadow=true;
 const split=form(litRidge,-2.33,3.88,1.63,.219,.187,.199,tree,lowball);split.rotation.set(.14,.32,.49);
 // A low limb grows out of the existing fork. Perch in world units (-6.3,7.75,4.2).
 branchTube([[-1.46,3.24,1.12],[-2.13,3.52,1.58],[-2.78,3.70,1.91],[-3.15,3.71,2.1],[-3.60,3.74,2.34],[-4.25,3.94,2.58],[-4.85,4.32,2.59]],.29,.073,dryBark,tree,10).castShadow=true;
 branchTube([[-4.14,3.9,2.54],[-4.26,4.31,2.83],[-4.73,4.61,2.99]],.097,.012,dryBark,tree,7);
 const blossom=(n=5,r=.095)=>{
   const p=[],ix=[];for(let i=0;i<n;i++){
    const a=i*TAU/n,v=p.length/3;const ed=(u,w,y)=>[Math.cos(a)*u+Math.sin(a)*w,y,Math.sin(a)*u-Math.cos(a)*w];
    p.push(...ed(.016,0,.01),...ed(.058,-r*.34,.021),...ed(.12,-r*.26,.033),...ed(.134,0,.043),...ed(.12,r*.26,.033),...ed(.058,r*.34,.021),...ed(.083,0,.021));
    for(let j=0;j<6;j++)ix.push(v+6,v+j,v+(j+1)%6);
   }const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();return geo
 };
 const mx=new T.Matrix4(),Q=new T.Quaternion(),eul=new T.Euler(),C=new T.Color();
 const bloom=new T.InstancedMesh(blossom(),m(0xffffff,{side:T.DoubleSide,emissive:0x7e4969,emissiveIntensity:.22}),tips.length*3);
 const buds=new T.InstancedMesh(lowball,m(0xd9b9ce,{roughness:.86}),tips.length);
 for(let i=0;i<tips.length;i++){
   const [a,d]=tips[i],sz=.038+trR()*.03;mx.compose(V(...a),Q.setFromUnitVectors(V(0,1,0),V(...d)),V(sz*.5,sz*.95,sz*.5));buds.setMatrixAt(i,mx);
   for(let j=0;j<3;j++){
     let sc=1.17+trR()*.84,bb=V(a[0]+(trR()-.5)*.55,a[1]+trR()*.31,a[2]+(trR()-.5)*.55);
     mx.compose(bb,Q.setFromEuler(eul.set(trR()*1.5,trR()*TAU,trR()*1.3)),V(sc*.155,sc*.155,sc*.155));
     bloom.setMatrixAt(i*3+j,mx);bloom.setColorAt(i*3+j,C.setHex([0xf7aecb,0xf2b3c5,0xce8fb7,0xf7dae2][(i+j)%4]));
   }
 }
 // Each blossom cluster has a lobed silhouette and a lit upper edge.
 // All cherries share one batch; the hill tree remains switchable for quests.
 const seed36=randMaker(3658),S=seed36;
 const leaves36=[],hill36=[],wood36=[],petalOrigins=[];
 function crown36(buf,x,y,z,rx,ry,rz,count,shade=1){
  for(let i=0;i<count;i++){
   const az=i*2.39996,dy=S()*2-1,k=Math.sqrt(1-dy*dy)*(.5+.57*Math.sqrt(S())),dx=Math.cos(az)*k,dz=Math.sin(az)*k;
   const rad=(.25+S()*.22)*Math.min(1.12,rx)*(.87+.19*ry);
   const f=clamp(.52+.33*dy-.13*dx-.1*dz+.28*(S()-.5));
   const tint=buf===wood36?[.095+.27*f,.18+.40*f,.245+.32*f]:[.38+.81*f,.121+.73*f*f+.138*f,.41+.58*f];
   buf.push([x+rx*dx,y+ry*dy*(.6+.47*S()),z+rz*dz,rad,rad*(.69+.49*S()),S()*TAU,...tint.map(v=>v*shade)]);
  }
 }
 // Bake a small cluster once. Staggered centers and a separate petal scale
 // keep individual blossoms delicate without multiplying geometry or overdraw.
 const sakura67=(()=>{
   const N=256,rgba=new Uint8Array(N*N*4),rnd=randMaker(180672);
   for(let k=18;k>=0;k--){
     const a=k*2.39996+.13*rnd(),t=.171*Math.sqrt(k);
     const x=N*(.5+.5*t*Math.cos(a)),y=N*(.5+.5*t*Math.sin(a));
     const r=N*(.102+.036*rnd()),spin=rnd()*TAU,stretch=.74+.26*rnd(),hue=.82+.15*rnd();
     const c=Math.cos(spin),s=Math.sin(spin);
     for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(N-1,y+r);j++){
       for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(N-1,x+r);i++){
         const u=(i-x)/r,v=(j-y)/r;
         const l=u*c+v*s,b=(u*s-v*c)/stretch,d=Math.sqrt(l*l+b*b);
         if(d>1)continue;
         const theta=Math.atan2(b,l),p=Math.cos(theta*5+.19*Math.sin(theta*3));
         const rim=.814+.172*p-.094*smooth(.89,1,p)+.014*Math.sin(11*theta);
         if(d>rim)continue;
         const base=4*(j*N+i);
         rgba[base]=Math.round(213*(hue+.075*p+.09*d));
         rgba[base+1]=Math.round(255*Math.max(.83*(1-smooth(.07,.22,d)),
           d<.35&&d>.22&&Math.cos(10*theta)>.86?.44:0));
         rgba[base+2]=Math.round(255*smooth(.51,.98,d));
         rgba[base+3]=255;
       }
     }
   }
   const tex=new T.DataTexture(rgba,N,N,T.RGBAFormat);
   tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;
   tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
 })();
 // Fine, paired leaflets. One shared coverage texture keeps the distant
 // grove soft while preserving the little rims and midribs up close.
 const sprig67=(()=>{
   const N=256,rgba=new Uint8Array(N*N*4),rnd=randMaker(260760);
   function leaflet(x,y,angle,r,shade){
     const c=Math.cos(angle),s=Math.sin(angle),w=.42+.26*rnd(),bend=.35*(rnd()-.5);
     for(let j=Math.max(0,Math.floor(y-1.1*r));j<=Math.min(N-1,y+1.1*r);j++){
       for(let i=Math.max(0,Math.floor(x-1.1*r));i<=Math.min(N-1,x+1.1*r);i++){
         const u=((i-x)*c+(j-y)*s)/r;
         if(Math.abs(u)>1)continue;
         const v=((j-y)*c-(i-x)*s)/(r*w)+bend*u*u;
         const span=(1-u*u)**.69*(.91-.123*u);
         if(Math.abs(v)>span)continue;
         const ridge=1-smooth(.0,.08,Math.abs(v));
         const edge=smooth(.76,1,Math.abs(v)/span);
         const side=smooth(-.14,.12,v);
         const k=(j*N+i)*4;
         rgba[k]=clamp(164*(shade+.108*u+.112*side+.12*ridge),0,255);
         rgba[k+1]=clamp(226*(.23*ridge+.4*edge+.36*side*smooth(.17,.86,u)),0,255);
         rgba[k+2]=clamp(208*(1.-side)*(.65+.35*u),0,255);
         rgba[k+3]=255;
       }
     }
   }
   for(let i=0;i<41;i++){
     const a=i*2.39996,t=.364*Math.sqrt((41-i)/41),angle=a+(rnd()-.5)*1.56;
     const x=N*(.5+t*Math.cos(a)),y=N*(.5+t*Math.sin(a));
     const r=(.061+.031*rnd())*N,b=.66+.36*rnd()+.088*i/41;
     for(let j=-1;j<2;j++){
       const h=angle+j*(.75+.46*rnd());
       leaflet(x+r*Math.cos(h)*.63,y+r*Math.sin(h)*.63,h,(.73+.19*rnd())*r,b+rnd()*.097);
     }
   }
   const tex=new T.DataTexture(rgba,N,N,T.RGBAFormat);
   tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;
   tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
 })();
 const unfurl33={value:1};
 // Both the small solid blossoms and the much larger crown open from the same bough.
 bloom.material=bloom.material.clone();
 bloom.material.onBeforeCompile=sh=>{
   sh.uniforms.unfurl33=unfurl33;
   sh.vertexShader='uniform float unfurl33;\n'+sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vec3 tip33=instanceMatrix[3].xyz;float start33=min(.66,length(tip33-vec3(-3.15,3.71,2.1))*.041)+.20*fract(dot(tip33,vec3(19.7,7.6,11.37)));transformed*=smoothstep(start33,start33+.12,unfurl33);');
 };
 bloom.material.customProgramCacheKey=()=>'opening33';
 function petalBatch(data,name){
  let q=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2));q.instanceCount=data.length;
  for(const [j,k] of ['anchor','info','pigment'].entries())q.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(data.flatMap(a=>a.slice(3*j,3*j+3))),3));
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{haze31},vertexShader:`uniform float haze31;

   attribute vec3 anchor,info,pigment;varying vec2 v; varying vec3 colorB;
   void main(){
    vec4 p=modelViewMatrix*vec4(anchor,1.);float a=info.z;
    v=position.xy;vec2 u=mat2(cos(a),sin(a),-sin(a),cos(a))*v;
    p.xy+=u*info.xy;
    colorB=mix(pigment*(1.+u.y*.095),vec3(.36,.42,.63),1.-exp(-p.z*p.z*.000064*haze31));
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:`
   varying vec2 v;varying vec3 colorB;
   void main(){
     vec4 mask=texture2D(sakura67,v*.5+.5);
     if(mask.a<.45)discard;
     vec3 petal=mask.rgb/mask.a;
     gl_FragColor=vec4(colorB*vec3(1.26,1.23,1.19)*petal.x+
       vec3(.126,.097,.065)*petal.z+vec3(.32,.15,.05)*petal.y,1.);
   }`});
  if(name==='老櫻・層瓣花冠'||name==='丘陵・垂櫻'){
    mat.uniforms.sakura67={value:sakura67};
    mat.fragmentShader='uniform sampler2D sakura67;\n'+mat.fragmentShader;
    if(name==='老櫻・層瓣花冠')mat.addEventListener('dispose',()=>{sakura67.dispose();sprig67.dispose()});
  }else{
   mat.uniforms.sprig67={value:sprig67};
   mat.fragmentShader=`
     uniform sampler2D sprig67;
     varying vec2 v; varying vec3 colorB;
     void main(){
       vec4 ink67=texture2D(sprig67,v*.5+.5);
       if(ink67.a<.45)discard;
       vec3 leaf=ink67.rgb/ink67.a;
       vec3 col=colorB*(leaf.x*1.46+.072);
       col+=vec3(.075,.136,.112)*leaf.y+vec3(.002,.008,.027)*leaf.z;
       gl_FragColor=vec4(col,1.);
     }`;
  }
  const o=obj(q,mat,0,0,0);o.frustumCulled=false;o.name=name;return o;
 }
 for(const [p,d] of tips){
  const [x,y,z]=p;
  crown36(hill36,x+Math.max(0,-x-4)*.081,tree.position.y+y-.02,z,1.54+S()*.75,.92+S()*.84,1.44+S()*.54,156);
  petalOrigins.push([x,tree.position.y+y,z,1]);
 }
 for(const [x,y,z,w] of [[-3.9,5.5,1.4,2.6],[3.9,6.2,1.2,2.5],[-2.2,8.1,-1,2.9],[.6,9.6,.6,2.9],[1,11.3,-1.5,2.1],[5.6,6.9,-1,2.38],[-5.3,5.54,-1.3,1.75]]){
  crown36(hill36,x,tree.position.y+y,z,w,w*.52,w*.76,235);
 }
 // Preserve blossom radii and cover the larger outline without moving other seeded groves.
 const petalR45=randMaker(43185);
 for(const f of hill36.slice()){
   f[0]*=2; f[1]=tree.position.y+2*(f[1]-tree.position.y); f[2]*=2;
   for(let j=0;j<3;j++){
     const a=petalR45()*TAU,r=f[3]*(.68+petalR45()*.81),l=.96+.09*petalR45();
     hill36.push([f[0]+Math.cos(a)*r,f[1]+(petalR45()-.5)*r*1.91,f[2]+Math.sin(a)*r,f[3],f[4],a,f[6]*l,f[7]*l,f[8]*l]);
   }
 }
 for(const f of petalOrigins){f[0]*=2;f[1]=tree.position.y+2*(f[1]-tree.position.y);f[2]*=2;}
 const flowering=petalBatch(hill36,'老櫻・層瓣花冠');
 const crownMat33=flowering.material;
 crownMat33.uniforms.unfurl33=unfurl33;
 crownMat33.uniforms.origin33={value:V(-6.3,tree.position.y+7.75,4.2)};
 crownMat33.vertexShader='uniform float unfurl33;uniform vec3 origin33;\n'+crownMat33.vertexShader.replace('p.xy+=u*info.xy;',
  'float start33=min(.67,length(anchor-origin33)*.0205)+.209*fract(dot(anchor,vec3(13.73,7.13,3.49)));p.xy+=u*info.xy*smoothstep(start33,start33+.12,unfurl33);');
 function openTree33(f){
   bloom.visible=flowering.visible=f>0;
   unfurl33.value=f;bloomState.value=f*f;
 }
 function cherry36(x,z,s,yaw){
  const y=mH(x,z),co=Math.cos(yaw),si=Math.sin(yaw);
  const pt=(a,b,c)=>[x+s*(a*co+c*si),y+s*b,z+s*(c*co-a*si)];
  habitat66(branchTube([pt(0,-.54,0),pt(.15,.63,0),pt(-.18,1.43,.08),pt(.08,2.6,-.13),pt(.55,3.93,0)],.43*s,.095*s,dryBark,g,9),x,z,'trunk',y).castShadow=true;
  rootFlare(x,z,.426*s,dryBark,yaw);
  for(let i=0;i<6;i++){
    const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a);

    let d=1.45+S()*1.04,q=2.79+.25*i+S()*.62;
    const end=pt(d*dx,q,d*dz);
    branchTube([pt(-.07,1.67+.17*i,0),pt(dx,.53*q+.63,dz*.73),end],.17*s,.041*s,dryBark,g,7);
    crown36(leaves36,...end,1.56*s,.84*s,1.36*s,87);
    petalOrigins.push([...end,0]);
  }
  crown36(leaves36,...pt(.36,4.44,0),1.93*s,1.06*s,1.57*s,143);
 }
 for(const b of [[60.45,22.12,1.58,-.55],[44.6,28.7,.89,.5],[-29,75.7,1.14,-1.6],[-15.2,81.8,.86,0],[-12.7,43.3,1.08,1],[11.3,40.5,1.28,0],[-61,32.7,1.19,0],[-50,24.3,.92,1],[8.2,84.5,1.27,-1],[-7,84,.98,1],[-42.4,-75.71,.93,.45],[-48,-71.45,1.4,-.9],[-29,-76,1.2,-1],[-23,-67.74,.74,2],[67,30,.96,1],[51.1,18,.84,2],[-87,-43,1.15,.9],[69,-34,.95,.4],[55,-78,1.04,-.8],[-56,18,.93,.7],[-8.8,-87.9,.94,1.75]])cherry36(...b);
 function groveBatches(data,name){
  const cells=new Map();
  for(const p of data){const key=Math.round(p[0]/42)+','+Math.round(p[2]/42);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p);}
  for(const batch of cells.values()){
    const o=petalBatch(batch,name),bounds=new T.Box3();
    for(const p of batch)bounds.expandByPoint(V(...p));
    o.geometry.boundingSphere=bounds.expandByScalar(1.2).getBoundingSphere(new T.Sphere());
    o.frustumCulled=true;
  }
 }
 groveBatches(leaves36,'丘陵・垂櫻');
 const flake=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2)),seeds=[],keys=[];
 for(let i=0;i<410;i++){
  const [x,y,z,hero]=petalOrigins[i%petalOrigins.length];
  seeds.push(x+S()*3-1.5,y,z+S()*3-1.5);
  keys.push(S(),S(),mH(x,z),hero);
 }
 flake.instanceCount=keys.length/4;
 flake.setAttribute('startP',new T.InstancedBufferAttribute(new Float32Array(seeds),3));
 flake.setAttribute('params',new T.InstancedBufferAttribute(new Float32Array(keys),4));
 const bloomState={value:1};
 const drift=obj(flake,new T.ShaderMaterial({uniforms:{clock:skyClock,state:bloomState},side:T.DoubleSide,vertexShader:`
 attribute vec3 startP;attribute vec4 params; uniform float clock,state; varying vec2 v;
 void main(){
  float t=fract(clock*(.074+.064*params.x)+params.y),a=9.*t+65.*params.x;
  vec3 p=startP+vec3(2.7*t+.64*sin(a),-t*(startP.y-params.z+.38),.94*cos(a*.54));
  vec4 b=modelViewMatrix*vec4(p,1.);v=position.xy;
  b.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*v*vec2(1.,.53+.33*cos(a*1.54))*(.022+.035*params.x)*min(1.,8.*min(t,1.-t))*mix(1.,state,params.w);
  gl_Position=projectionMatrix*b;
 }`,fragmentShader:`varying vec2 v;void main(){if(length(v)>.9||v.y>.76+abs(v.x))discard;gl_FragColor=vec4(1.,.74+v.x*.13,.855,1.);}`}),0,0,0);
 drift.frustumCulled=false;drift.name='月風落櫻';
 bloom.name='櫻花實體花瓣（盛開狀態）';bloom.visible=true;buds.name='枯枝冬芽';tree.add(bloom,buds);
 riverRock(3.9,1.2,1.66,.89,1.01,mats.rockLight,2.7);
 // Entry stair restoration: worn central tread, two landings, inset repairs and hand-cut shoulders.
 const stoneAge=[m(0x75768d),m(0x6f7185),m(0x858397),m(0x797d90),m(0x656c84)];
 const steps=[[92.28,4.72,.66,.16],[91.66,4.20,.54,-.09],[91.11,4.11,.52,0],
 [90.57,4.05,.54,.06],[89.87,4.63,.90,-.03],[89.09,3.97,.58,.06],
 [88.45,4.18,.66,-.091],[87.82,3.94,.58,-.012],[87.20,4.05,.66,.06],
 [86.49,4.89,.82,.052],[85.45,4.62,1.16,-.012],[84.47,4.32,.80,-.068],
 [83.74,4.08,.68,-.13],[83.09,4.19,.60,-.085],[82.49,3.90,.56,.012],
 [81.84,3.86,.66,.063],[81.18,4.07,.61,-.012],[80.44,4.32,.78,.038]];
 function quarriedSlab(x,y,z,w,d,base,edge,split=0,yaw=0){
   const pts=[],tris=[],cols=[],c=new T.Color(),hw=w*.5,hd=d*.5,cut=Math.min(.16,d*.22);
   const corners=[[-hw+cut,-hd],[hw-cut*.69,-hd],[hw,-hd+cut*.92],[hw,hd-cut],
                  [hw-cut*.88,hd],[-hw+cut*.52,hd],[-hw,hd-cut],[-hw,-hd+cut*.74]];
   const co=Math.cos(yaw),si=Math.sin(yaw),bevel=.044;
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){
     const [u,v]=corners[i],xx=u*(j===2?.977:1),zz=v*(j===2?.934:1),a=x+xx*co+zz*si,b=z+zz*co-xx*si;
     const yy=j===0?Math.min(y-.17,mH(a,b)-.07):j===1?y-bevel:y-.006*Math.abs(u)/hw;
     pts.push(a,yy,b);c.copy(j===0?base.color:j===1?edge.color:base.color).multiplyScalar(j===0?.57:j===1?.81:1.0+(i%3-1)*.048);
     cols.push(c.r,c.g,c.b);
   }
   for(let j=0;j<2;j++)for(let i=0;i<8;i++){
     const n=(i+1)%8,a=j*8+i,b=j*8+n;tris.push(a,a+8,b,b,a+8,b+8);
   }
   for(let i=1;i<7;i++)tris.push(16,16+i+1,16+i);
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pts,3));q.setAttribute('color',new T.Float32BufferAttribute(cols,3));q.setIndex(tris);q.computeVertexNormals();
   const mesh=obj(q,slabSkin,0,0,0);mesh.name='手切石階';
 }
 const slabSkin=m(0xffffff,{vertexColors:true,side:T.DoubleSide});
 for(let i=0;i<steps.length;i++){
   const [z,w,d,offset]=steps[i],x=offset,a=mH(x,z)+.081,base=stoneAge[[1,0,0,2,3,1,0,1,3,0,2,1,4,0,0,1,2,1][i]];
   if([4,9,10,16].includes(i)){
     const seam=[.38,.69,-.67,.90][[4,9,10,16].indexOf(i)],lw=w*.5+seam,rw=w-lw;
     quarriedSlab(x-w*.5+lw*.5,a,z,lw-.028,d,base,stoneAge[4],0,.013);
     quarriedSlab(x+w*.5-rw*.5,a-.013,z+.014,rw-.024,d*.968,stoneAge[(i+3)%5],stoneAge[4],0,-.015);
   }else quarriedSlab(x,a,z,w,d,base,stoneAge[4],0,offset*.026);
 }
 // Repairs and hillside anchors stay outside the stone stair's clear center.
 for(const [x,z,w,b,d] of [[-3.6,90.21,.77,.29,.44],[3.19,88.76,.48,.23,.37],[-3.28,85.04,1.04,.43,.71],[2.81,82.75,.62,.21,.57],[-2.96,81.11,.88,.28,.59]])
   riverRock(x,z,w,b,d,mats.rock,2.4+z);
 function lantern(x,y,z,sz=1,parent=g){
   cylinder(mats.ink,x,y-.25*sz,z,.26*sz,.1*sz,.26*sz,parent);
   form(mats.warm,x,y,z,.19*sz,.248*sz,.19*sz,parent,unitSphere);
   for(let j=0;j<6;j++){let a=j*TAU/6;rod(mats.brass,[x+.19*sz*Math.cos(a),y-.21*sz,z+.19*sz*Math.sin(a)],[x+.19*sz*Math.cos(a),y+.2*sz,z+.19*sz*Math.sin(a)],.016*sz,.016*sz,parent);}
   cylinder(mats.ink,x,y+.24*sz,z,.24*sz,.1*sz,.24*sz,parent,coneU);
   form(mats.brass,x,y+.312*sz,z,.069*sz,.075*sz,.069*sz,parent,lowball);
 }
 function gateSign(str,x,y,z,w=3){
   const cv=document.createElement('canvas');cv.width=512;cv.height=128;const j=cv.getContext('2d');j.fillStyle='#203144';j.fillRect(0,0,512,128);j.strokeStyle='#d7a270';j.lineWidth=4;j.strokeRect(10,10,492,108);j.font='bold 70px "Noto Serif CJK TC",serif';j.fillStyle='#ffdc9b';j.textAlign='center';j.textBaseline='middle';j.fillText(str,256,67,451);
   const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;
   box(mats.wood,x,y,z-.084,w+.133,w/4+.122,.14);
   for(let j of [-1,1]){
     box(mats.brass,x,y+j*(w/8+.012),z-.011,w+.07,.029,.019);
     box(mats.brass,x+j*(w/2+.012),y,z-.011,.029,w/4+.046,.019);
   }
   const plane=obj(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}),x,y,z);return plane;
 }
 const entryZ=90,entryY=h(0,entryZ);
 for(let s of [-1,1]){
   box(mats.stone,s*2.8,entryY+.26,entryZ,1.1,.53,1.13);
   box(mats.stoneSide,s*2.8,entryY+2.13,entryZ,.62,3.72,.66);
   box(mats.stone,s*2.8,entryY+3.98,entryZ,.88,.26,1);
   lantern(s*2.23,entryY+2.92,entryZ+.24,.75);
 }
 box(mats.stone,0,entryY+4.13,entryZ,6.66,.44,1.14);
 const gateParts=[];
 for(let s of [-1,1]){const q=[];for(let i=0;i<=17;i++){const u=i/17;q.push([s*(u*3.6),entryY+4.65+.34*u**5,entryZ])}gateParts.push(q);branchTube(q,.19,.12,mats.teal,g,8)}
 gateSign('望月丘陵',0,entryY+3.7,entryZ+.62,3.2);
 const returnMat=m(0xcdafef,{emissive:0x9f81de,emissiveIntensity:.56,transparent:true,opacity:.62,depthWrite:false});
 const ret=obj(new T.TorusGeometry(1.07,.044,8,56),returnMat,3.7,raised(3.7,92,.084),92);ret.rotation.x=-Math.PI/2;ret.name='返回天后山';
 gateSign('回天后山',4.3,raised(4.3,93,1.08),93,1.55);
 // Terrace props: moonstone uprights, timber, roof profiles, tea kettles and ordered shelves.
 function pavilion(cx,z){
  const y=h(cx,z),p=new T.Group();p.name='月光茶亭';p.position.set(cx,y,z);g.add(p);
  box(mats.stone,0,.11,0,7.6,.27,5.75,0,p);box(mats.woodLight,0,.295,0,7.11,.12,5.32,0,p);
  for(let k=0;k<17;k++)box(mats.wood,.405*(k-8),.352,0,.014,.009,5.2,0,p);
  for(let x of [-3.07,3.07])for(let d of [-2.1,2.1]){
   box(mats.stone,x,.46,d,.58,.37,.59,0,p);box(mats.wood,x,2.65,d,.3,4.37,.3,0,p);box(mats.brass,x,3.89,d,.41,.1,.39,0,p);lantern(x*.82,3.48,d*.86,.75,p);
   for(let s of [-1,1])rod(mats.woodLight,[x,3.48,d],[x-.66*Math.sign(x),4.24,d+s*.14],.085,.08,p)
  }
  for(let s of [-1,1]){box(mats.woodLight,0,4.5,s*2.13,6.7,.22,.34,0,p);box(mats.wood,s*3.14,4.41,0,.27,.29,4.8,0,p);}
  const pos=[],idx=[];for(let iz=0;iz<=8;iz++)for(let ix=0;ix<=24;ix++){let x=ix/24*8.27-4.135,u=Math.abs(x)/4.135,d=(iz/8-.5)*5.92,v=Math.abs(d)/2.96;pos.push(x,5.81-1.30*v+.43*u**7+.14*v**4,d);let j=iz*25+ix;if(iz&&ix)idx.push(j-26,j-1,j,j-26,j,j-25)}
  let roofGeo=new T.BufferGeometry();roofGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));roofGeo.setIndex(idx);roofGeo.computeVertexNormals();
  obj(roofGeo,m(0x47697d,{side:T.DoubleSide}),0,0,0,p);
  for(let j=0;j<=22;j++){let x=j/22*8.15-4.07,u=Math.abs(x)/4.135;const points=[];for(let k=0;k<=8;k++){let d=(k/8-.5)*5.95,v=Math.abs(d)/2.96;points.push([x,5.86-1.30*v+.43*u**7+.14*v**4,d]);}branchTube(points,.054,.054,mats.tile,p,6);}
  const ridge49=Array.from({length:25},(_,i)=>[(i-12)*.347,5.903+.43*((i-12)/12)**6,0]);
  branchTube(ridge49,.158,.158,mats.teal,p,9);branchTube(ridge49.map(([x,y,z])=>[x,y+.142,z]),.044,.044,mats.brass,p,8);
  for(let s of [-1,1]){
    branchTube([[s*3.46,6.09,0],[s*4.09,6.38,0],[s*4.26,6.91,0]],.168,.028,mats.brass,p,8);
    for(let j=-11;j<=11;j++)rod(mats.brass,[j*.37,4.71+.43*(j/11)**6,s*2.927],[j*.37,4.71+.43*(j/11)**6,s*3.044],.073,.063,p)
  }
  for(let d of [-1.72,1.67]){const x=d<0?0:-1.36,w=d<0?3.78:2.93;
    box(mats.woodLight,x,.85,d,w,.17,.77,0,p);
    for(let s of [-1,1])box(mats.wood,x+s*(w/2-.29),.57,d,.19,.57,.62,0,p);}
  box(mats.woodLight,2.02,1.31,-.9,1.22,.19,2.15,0,p);box(mats.wood,2.02,.82,-.9,1.06,.89,1.99,0,p);
  const pot=form(mats.teal,2.02,1.68,-1.36,.37,.3,.36,p,unitSphere);
  const kettle=obj(new T.TorusGeometry(.21,.043,8,21),mats.brass,2.02,1.93,-1.36,p);kettle.rotation.y=Math.PI/2;
  rod(mats.teal,[2.12,1.66,-1.03],[2.33,1.8,-.91],.066,.042,p);
  for(let j=0;j<3;j++){cylinder(mats.white,2.01+(j%2?.29:-.29),1.48,-.42+j*.229,.114,.14,.114,p,coneU);}
  gateSign('月光茶亭',cx,y+4.19,z+2.4,1.88);
 }
 pavilion(-22,78);
 // Side route landmarks.
 let basin,reflectLake;
 function water(x,z){
  const yy=lakeY;
  const tex=new T.WebGLRenderTarget(480,384,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
  tex.texture.encoding=T.sRGBEncoding;
  const mirror=new T.PerspectiveCamera(),proj=new T.Matrix4(),sampled={value:0};
  const mat=new T.ShaderMaterial({uniforms:{vt:skyClock,reflection:{value:tex.texture},mirrorVP:{value:proj},ready:sampled},
   vertexShader:`
    uniform mat4 mirrorVP; varying vec3 wp;varying vec4 clipP;
    void main(){
     wp=(modelMatrix*vec4(position,1.)).xyz;
     clipP=mirrorVP*vec4(wp,1.);
     gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
   fragmentShader:`
    varying vec3 wp;varying vec4 clipP;uniform sampler2D reflection;uniform float vt,ready;
    vec2 cellFlow(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.0973,.1099));
      q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy)-.5;
    }
    vec2 drift(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(cellFlow(i),cellFlow(i+vec2(1.,0.)),f.x),
       mix(cellFlow(i+vec2(0.,1.)),cellFlow(i+1.),f.x),f.y);
    }
    vec2 drops(vec2 p,float t){
      float age=fract(t);
      vec2 v=p-8.8*cellFlow(vec2(floor(t),28.));
      float r=length(v),d=(r-age*.9)*17.;
      return v/max(.01,r)*d*exp(-d*d)*smoothstep(.05,.21,age)*(1.-smoothstep(.26,.83,age));
    }
    void main(){
     vec2 p=wp.xz-vec2(55.,30.);
     float a=atan(p.y,p.x);
     float depth=8.41+.28*cos(a*3.+.94)+.16*cos(5.*a-.4)+.086*sin(8.*a)-length(p);
     vec3 eye=normalize(cameraPosition-wp);
     vec2 breeze=drift(p*.48+vec2(-.1,.05)*vt);
     vec2 q=mat2(.91,.41,-.41,.91)*p;
     vec2 ripple=drops(p,vt*.24)+drops(-p,vt*.185+6.3);
     vec2 curl=drift(q*vec2(1.63,4.2)+breeze*2.8+vec2(.29,-.45)*vt);
     vec2 grain=drift(q*vec2(4.1,10.)+curl+vec2(-.35,.82)*vt);
     float dist=distance(cameraPosition,wp);
     vec2 swell=.45*breeze+(.54+.84*breeze.y)*(curl+.51*grain)+1.24*ripple;
     vec2 delta=swell*vec2(.0033,.0052)/(1.+dist*.043);
     vec2 uv=clipP.xy/max(.0001,clipP.w)*.5+.5+delta;
     vec3 reflectionC=texture2D(reflection,clamp(uv,.002,.998)).rgb;
     float deep=smoothstep(-.36,2.23,depth+.34*breeze.x+.11*curl.y);
     vec3 jade=mix(vec3(.21,.597,.622)*(.98+.16*curl.x+.14*breeze.y),vec3(.041,.152,.284),deep);
     float clear=ready*(1.-smoothstep(49.,59.,dist))*(.2+.69*deep)*(1.-.48*smoothstep(.6,1.,eye.y));
     vec3 lake=mix(jade,reflectionC*vec3(.965,.992,1.03),clear);
     vec3 N=normalize(vec3(swell.x*.096,1.,swell.y*.104));
     float moon=max(0.,dot(reflect(-eye,N),normalize(vec3(-.536,.43,-1.))));
     lake+=vec3(.95,.814,.79)*(.185*pow(moon,156.)+.28*pow(moon,1390.)*smoothstep(.05,.46,grain.y));
     lake+=vec3(.29,.45,.6)*(.22*length(ripple)+.108*exp(-abs(depth-.14+.1*curl.x+.09*breeze.y)*14.));
     gl_FragColor=vec4(lake,1.);
    }`});
  basin=obj(new T.PlaneGeometry(18.6,18.6).rotateX(-Math.PI/2),mat,x,yy,z);
  basin.name='鏡湖・月華與即時倒影';
  // Water never protrudes over a descending bank.
  mat.fragmentShader=mat.fragmentShader.replace('vec3 eye=', 'if(depth<-.54) discard; vec3 eye=');
  mat.addEventListener('dispose',()=>tex.dispose());
  const plane=new T.Plane(V(0,1,0),-yy+.018),cp=new T.Vector4(),q=new T.Vector4();
  const fr=new T.Frustum(),vp=new T.Matrix4(),area=new T.Sphere(V(x,yy,z),9.2);
  let last=-100;
  const pos=V(),rot=new T.Quaternion(),target=V();
  reflectLake=(t,camera,renderer)=>{
   if(!renderer?.setRenderTarget||camera.position.y<=yy||area.center.distanceTo(camera.position)>59||
      !fr.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsSphere(area)){
     sampled.value=0;return;
   }
   if(sampled.value&&t-last<.125&&pos.distanceToSquared(camera.position)<.013&&Math.abs(rot.dot(camera.quaternion))>.99994&&Math.abs(mirror.aspect-camera.aspect)<.0001)return;
   last=t;pos.copy(camera.position);rot.copy(camera.quaternion);
   mirror.position.copy(pos);mirror.position.y=2*yy-pos.y;
   camera.getWorldDirection(target);target.y*=-1;target.add(mirror.position);
   mirror.up.set(0,1,0).applyQuaternion(rot);mirror.up.y*=-1;
   mirror.lookAt(target);mirror.updateMatrixWorld(true);
   mirror.aspect=camera.aspect;mirror.projectionMatrix.copy(camera.projectionMatrix);
   // Oblique near plane clips submerged geometry in the mirrored pass.
   const pl=plane.clone().applyMatrix4(mirror.matrixWorldInverse),P=mirror.projectionMatrix.elements;
   cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);
   q.set((Math.sign(cp.x)+P[8])/P[0],(Math.sign(cp.y)+P[9])/P[5],-1,(1+P[10])/P[14]);
   cp.multiplyScalar(2/cp.dot(q));P[2]=cp.x;P[6]=cp.y;P[10]=cp.z+1;P[14]=cp.w;
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
   proj.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   const prev=renderer.getRenderTarget(),sh=renderer.shadowMap.needsUpdate;
   const hidden=[basin,meadow37,rimTufts,drift,fireflies,stems,cores,pollen67,...heads].filter(o=>o.visible);
   try{
    hidden.forEach(o=>o.visible=false);renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(tex);renderer.render(scene,mirror);sampled.value=1;
   }finally{renderer.setRenderTarget(prev);hidden.forEach(o=>o.visible=true);renderer.shadowMap.needsUpdate=sh}
  };
  reflectLake.reset=()=>sampled.value=0;
  const stones=[m(0x677287),m(0x87928f),m(0x707990),m(0x556676)];
  for(const [a,offset,w,b,d,t] of [[.04,.24,.79,.18,.38,0],[.19,.27,.42,.13,.33,2],[.27,.71,.27,.09,.42,1],
   [.96,.4,1.24,.38,.59,0],[1.12,.24,.63,.2,.58,2],[1.24,.46,.31,.13,.26,3],
   [1.84,.68,.36,.19,.25,2],[1.94,.51,.65,.25,.42,1],[2.91,.23,1.04,.31,.57,3],
   [3.06,.31,.48,.16,.49,0],[3.16,.61,.32,.09,.29,1],[3.74,.36,.87,.24,.56,0],
   [4.38,.65,1.48,.54,.79,3],[4.50,.92,.57,.31,.48,0],[4.61,.21,.31,.16,.22,1],
   [5.38,.24,.49,.21,.51,2],[5.55,.35,.94,.28,.51,3],[5.61,.77,.34,.14,.24,1]]){
    const k=shore(a)+offset,X=x+k*Math.cos(a),Z=z+k*Math.sin(a);
    const ob=riverRock(X,Z,w,b,d,stones[t],a*2.22);ob.rotation.y=-a+(offset-.4)*1.8;
  }
  for(const [a,b,w,d] of [[-2.9,9.17,1.12,.68],[-1.24,9.66,.69,.59],[2.7,9.55,1.24,.66]])riverRock(x+a,z+b,w,.19,d,mats.rockLight,a);
  return skyClock;
 }
  const waterTime=water(55,30);
 // Festival meadow: a proper host cluster and a quiet guest side, with clear space for gathering.
 function post(x,z,hgt,f,kind){
   const y=mH(x,z);
   if(kind==='stone'){
     riverRock(x,z,.38,.24,.32,mats.rockLight,x);
     cylinder(mats.stoneSide,x,y+hgt*.39,z,.18,hgt*.74,.18);
     box(mats.ink,x,y+hgt*.72,z,.38,.09,.37);
     box(mats.warm,x,y+hgt*.926,z,.256,hgt*.348,.256);
     for(let i of [-1,1])for(let j of [-1,1])box(mats.ink,x+i*.142,y+hgt*.93,z+j*.142,.053,hgt*.439,.053);
     box(mats.stoneSide,x,y+hgt*1.122,z,.49,.099,.49);
     for(let i=0;i<3;i++)box(mats.stone,x,y+hgt*1.122+.072+i*.061,z,.54-.124*i,.068,.54-.124*i);
     form(mats.brass,x,y+hgt*1.122+.267,z,.064,.091,.064);
   }else{
     box(mats.rockLight,x,y+.12,z,.49,.24,.44);
     rod(mats.wood,[x,y+.14,z],[x+.11,y+hgt,z+.07],.11,.071);
     rod(mats.brass,[x+.11,y+hgt,z+.07],[x+.43,y+hgt-.021,z+.07],.034,.029);
     lantern(x+.42,y+hgt-.27,z+.07,f);
   }
 }
 post(-9.1,48.9,1.98,.68,'timber');post(-9.7,46.8,1.46,.6,'stone');
 post(7.5,49.7,1.45,.68,'stone');post(9.2,42.1,2.16,.69,'timber');
 post(-3.2,36.8,1.34,.52,'stone');
 function meadowSettee(x,z,w,yaw){
   const y=mH(x,z),q=new T.Group();q.position.set(x,y,z);q.rotation.y=yaw;g.add(q);
   for(let j=0;j<3;j++)box(j===1?mats.wood:mats.woodLight,0,.46,(j-1)*.138,w-.022*j,.115,.131,.001*j,q);
   for(let k of [-1,1])box(mats.stoneSide,k*w*.33,.2,0,.35,.4,.43,.03*k,q);
   box(mats.wood,0,.69,-.23,w*.92,.13,.091,.02,q);
 }
 meadowSettee(-7.91,47,2.49,-.34);meadowSettee(7.46,48.5,3.12,.52);
 let campY=mH(-7.68,44.58);cylinder(mats.stone,-7.68,campY+.24,44.58,.26,.47,.27);
 cylinder(mats.woodLight,-7.68,campY+.535,44.58,.77,.112,.59);
 // Painted ground gives hills their large color masses; instanced silhouettes make the nearby slopes feel planted.
 const flora=[], pal=[0xcb90b1,0xe0becf,0xeac7b6,0xa3acd8,0xb4d4d1,0xd6caad];
 // The 16 color pockets stay where the route/quest expects them. Scalloped clusters
 // overlap visually in small pairs while occasional shoulder rocks pick out the slope.
 const slopeEdges=[
   [0,-.82,1.0,.23,.40,.42],[3,.90,-.75,.33,.30,.63],[5,-1.00,-.55,.66,.22,.38],
   [7,.91,.89,.36,.22,.61],[8,-.35,-1.17,.58,.20,.31],[12,.87,-.69,.47,.26,.34],
   [14,-1.21,.63,.65,.29,.50],[15,.98,1.09,.71,.25,.49]
 ];
 for(const [k,dx,dz,w,b,d] of slopeEdges){let x=-55+((k/4|0)-1.5)*2.73,z=30+(k%4-1.5)*2.72;riverRock(x+dx,z+dz,w,b,d,mats.rockLight,k*.798);}
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=-55+(i-1.5)*2.73,z=30+(j-1.5)*2.72,k=i*4+j;
   const n=[17,11,16,10,12,17,13,15,11,16,15,10,14,11,17,13][k],a=[.3,-.22,.5,1.05,-.8,-.31,.87,.19,.57,-.95,-.36,.39,.66,-.68,-.12,.98][k];
   for(let q=0;q<n;q++){
     const h=q*2.399+.38*k,rad=Math.sqrt((q+.4)/n),u=(1.13+.21*Math.sin(h*3.))*Math.cos(h)*rad,v=(.74+.19*Math.cos(h*2.))*Math.sin(h)*rad;
     const shape=[0,1,1,2,2,0,0,2,2,1,0,1,1,0,2,0][k];
     const bloomScale=.53+r()*.67+(q%6===0?.31:0);
     flora.push([x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),pal[(i*3+j*2)%pal.length],bloomScale,shape]);
   }
 }
 const spread=randMaker(912671);
 // Preserve negative space on paths. Offsets generate uneven drifts, not poster-like evenly spaced flower dots.
 for(let k=0;k<71;k++){
   const landmarks=[[0,86],[3,65],[0,47],[5,25],[2,14],[0,-4],[-14,6],[-40,25],[-61,-24],[55,30],[-35,-70],[44,-62]];
   const [cx,cz]=landmarks[k%landmarks.length];let nx=cx+(spread()-.5)*28,nz=cz+(spread()-.5)*17;
   for(let j=0;j<9;j++){
    const x=nx+(spread()-.5)*4.3,z=nz+(spread()-.5)*3.1,d=pathAt(x,-z),dv=len(x-55,z-30);
    if(d<.17||dv<8.9||len(x+22,z-78)<5.5||len(x,z)<2.65||len(x,z-90)<2.8||Math.abs(x)>94||z>95||z<-92)continue;
    flora.push([x,z,pal[(k+(j%3===0?1:0))%pal.length],.39+spread()*.91]);
   }
 }
 const headGeos=[blossom(5,.13),blossom(6,.105),blossom(4,.165)],leafGeo=new T.BufferGeometry();
 leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0, -.09,.13,0,.08,.12,0, -.047,.25,.061,.035,.27,.051, .019,.346,.125],3));
 // Each plant has two leaves. Run a thin central filament to the receptacle.
 const tip66=leafGeo.attributes.position.array;
 leafGeo.setAttribute('position',new T.Float32BufferAttribute([
   ...tip66,-.013,0,0,.013,0,0,-.009,.35,0,.009,.35,0
 ],3));
 leafGeo.setIndex([0,1,2,1,3,4,1,4,2,3,5,4,6,7,8,8,7,9]);leafGeo.computeVertexNormals();
 // Rotate the open cup around the stem tip, not the camera axis. The shortest
 // arc from up remains continuous even when looking straight down.
 const flowerSkin=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
   varying vec3 petal67; varying vec3 bud67;
   void main(){
     vec3 anchor=instanceMatrix[3].xyz;
     vec3 gaze=cameraPosition-anchor;
     float dist=max(length(gaze),.0001);
     vec3 face=normalize(gaze/dist+vec3(0.,.34,0.));
     face=normalize(vec3(face.x,max(.04,face.y),face.z));
     vec3 axis=vec3(face.z,0.,-face.x);
     vec3 p=mat3(instanceMatrix)*position;
     vec3 t=cross(axis,p);
     p+=t+cross(axis,t)/(1.+face.y);
     petal67=instanceColor;
     bud67=vec3(length(position.xz),position.y,1.-step(15.,length(anchor.xz-vec2(-55.,30.))));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(anchor+p,1.);
   }`,fragmentShader:`
   varying vec3 petal67;varying vec3 bud67;
   void main(){
     float r=bud67.x,heart=1.-smoothstep(.015,.084,r);
     vec3 petal=sqrt(petal67);
     vec3 edge=vec3(.145,.092,.16)*smoothstep(.016,.054,bud67.y);
     vec3 silk=mix(petal*petal*1.11+petal*.116+edge*.75,vec3(1.,.88,.60),heart*.88);
     vec3 unlit=petal*vec3(.83,.86,1.01)+vec3(.055,.041,.054)+edge*.5;
     gl_FragColor=vec4(mix(unlit,silk,bud67.z),1.);
   }`});

 const flowerR=randMaker(446);
 for(const [cx,cz,dx,dz,n] of [[-55,30,12,10,245],[-4.8,16,5,5,134],[-8,13,5,4,122],[-1,9,7,6,119],[-35,-70,10,6,97],[-25,82,3,4,43],[50,38,3,6,66],[60,38,4,5,63],[-5,47,4,5,61],[5,49,3,5,65],[-62,-22,8,7,64],[62,-27,7,5,51],[-81,-37,4,3,34],[2,-89,6,4,46]]){
   for(let j=0;j<n;j++){
    let a=j*2.4,t=Math.sqrt(flowerR()),x=cx+dx*t*Math.cos(a),z=cz+dz*t*Math.sin(a);
    if(clearance(x,z)<.26||z<-92.5)continue;
    flora.push([x,z,[0xffedf2,0xdac5ff,0xffb4cb,0xaaa6ff,0xffefc9][j%5],.63+flowerR()*.56,j%3]);
   }
 }

 const ridgeR0=randMaker(473);for(const [cx,cz,w,d,n] of [[-62,-25,5,5,76],[-67,-16,5,7,75],[48,-62,7,5,114],[34,-66,4,6,47],[8,-87,5,5,59],[-9,-88,5,4,58],[25,20,9,7,82],[82,61,8,6,58],[72,-54,13,8,64],[-90,21,8,10,49]]){
  for(let j=0;j<n;j++){
   const a=j*2.4,x=cx+w*Math.cos(a)*ridgeR0(),z=cz+d*Math.sin(a)*ridgeR0();
   if(clearance(x,z)>.17&&z>-92)flora.push([x,z,[0x9878ff,0xff7ab5,0xb6cbff,0x67baff,0xffdca4][j%5],.62+.66*ridgeR0(),j%3]);
  }
 }
 for(let i=flora.length-1;i>=0;i--)if(brook(flora[i][0],flora[i][1])<.5)flora.splice(i,1);
 // Independent seed so work on the hill never moves trees or the creek.
 const field66=randMaker(87261),bins66=new Set();
 function petalCup66(n,l,w,depth){
   const p=[],index=[];
   for(let j=0;j<n;j++){
     const k=p.length/3,a=j*TAU/n+.036*Math.sin(7*j);
     const draw=(x,y,h)=>p.push(l*x*Math.cos(a)+w*y*Math.sin(a),.006+h*depth,l*x*Math.sin(a)-w*y*Math.cos(a));
     const end=.85+.16*Math.cos(j*1.4);
     draw(.06,0,0);draw(.48,-.71,.34);draw(.78,-.83,.82);draw(.94,-.55,end+.07);draw(1,0,end);
     draw(.94,.55,end+.07);draw(.78,.83,.82);draw(.48,.71,.34);draw(.57,0,.09);
     for(let i=0;i<8;i++)index.push(k+8,k+i,k+(i+1)%8);
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index);geo.computeVertexNormals();return geo;
 }
 headGeos.push(petalCup66(5,.124,.065,.052),petalCup66(8,.138,.044,.032));
 for(let i=flora.length-1;i>=0;i--){
   const [x,z]=flora[i];
   if(len(x+55,z-30)<15&&pathAt(x,-z)<.15)flora.splice(i,1);
 }
 const paint66=[[0xffabc8,0xff719f,0xffdfeb],[0xb2a0ff,0xdacbff,0x9d85ec],
                [0xffe5b1,0xfff5e3,0xffd989],[0xb4e5ff,0x8eb8ff,0xd2d9ff]];
 const drifts66=[[-62.5,27,4.8,1.5,.42,0],[-57,25.1,5.2,2,.22,1],[-52.4,27.8,4.3,2.3,-.78,0],
   [-46.1,29,4,1.6,.63,3],[-59.5,31.7,4,2.4,-.72,3],[-56.3,34.6,4.5,1.7,.35,0],
   [-51.8,33,4.3,2.2,.32,2],[-48.1,35.9,4,1.9,-.31,1],[-63,36,5.2,2,-.86,2],
   [-56.1,29,3.2,1.65,.65,2],[-52,38,3.7,1.84,-.35,0]];
 for(const [cx,cz,w,d,angle,hue] of drifts66){
   for(let i=0;i<32;i++){
     const theta=TAU*field66(),r=Math.sqrt(field66()),u=w*r*Math.cos(theta),v=d*r*Math.sin(theta);
     const x0=cx+Math.cos(angle)*u-Math.sin(angle)*v,z0=cz+Math.cos(angle)*v+Math.sin(angle)*u;
     const size=.85+field66()*.53;
     for(let j=0;j<10;j++){
       let x=x0+1.31*(field66()-.5),z=z0+1.19*(field66()-.5);
       const key=Math.floor(x*3.6)*10000+Math.floor(z*3.6);
       if(bins66.has(key)||clearance(x,z)<.17+field66()*.34||len(x+61,z-32.7)<1||len(x+50,z-24.3)<.97)continue;
       bins66.add(key);
       const family=field66()<.87?hue:(hue+2)%4;
       const color=paint66[family][Math.floor(field66()*3)];
       flora.push([x,z,color,size*(.76+.41*field66()),field66()<.21?1:family%2?4:3]);
     }
   }
 }
 const flowerCounters=headGeos.map(()=>0);for(const f of flora) flowerCounters[f[4]??0]++;
 const heads=headGeos.map((geom,i)=>new T.InstancedMesh(geom,flowerSkin,flowerCounters[i]));flowerCounters.fill(0);
 const cores=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial(),flora.length);
 // Only the flower slope emits light. One depth-tested pass for all halos.
 const glowCount67=flora.filter(([x,z])=>len(x+55,z-30)<15).length;
 const pollen67=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     varying vec2 local67;varying vec4 light67;
     void main(){
       vec4 p=modelViewMatrix*instanceMatrix[3];
       float d=length(p.xyz);
       p.xy+=position.xy*instanceMatrix[0].x;
       local67=position.xy;
       light67=vec4(.079+instanceColor,(.71-.5*smoothstep(1.,12.,d))*(1.-smoothstep(21.,41.,d)));
       gl_Position=projectionMatrix*p;
     }`,fragmentShader:`
     varying vec2 local67;varying vec4 light67;
     void main(){
       float r=dot(local67,local67);
       gl_FragColor=vec4(light67.rgb,light67.a*(.53*exp(-6.4*r)+.46*exp(-33.*r)));
     }`
 }),glowCount67);
 pollen67.name='花語坡・花暈';let lightId67=0;
 const stems=new T.InstancedMesh(leafGeo,m(0xffffff,{side:T.DoubleSide}),flora.length*2);
 const leafPal=[0x153342,0x285242,0x244251,0x15303d];
 for(let i=0;i<flora.length;i++){
   const [x,z,col,ss,shape=0]=flora[i],y=mH(x,z)-.018,a=spread()*TAU,tilt=spread()*.15-.075;
   const lit=len(x+55,z-30)<15,sz=ss*(lit?.584:1),top=.27*ss+(lit?.047:0);
   const bud=V(x,y+top,z);
   mx.compose(bud,Q.setFromEuler(eul.set(tilt,a,-tilt)),V(sz,sz,sz));
   const id=flowerCounters[shape]++;
   heads[shape].setMatrixAt(id,mx);heads[shape].setColorAt(id,C.setHex(col).convertSRGBToLinear().multiplyScalar(.73));
   if(lit){
     const fall=.242*ss;
     mx.compose(bud,Q.identity(),V(fall,fall,fall));
     pollen67.setMatrixAt(lightId67,mx);pollen67.setColorAt(lightId67++,C.setHex(col).convertSRGBToLinear());
   }
   mx.compose(bud,Q.identity(),V(.034*sz,.034*sz,.034*sz));
   cores.setMatrixAt(i,mx);cores.setColorAt(i,C.setHex(lit?0xfff9bf:0xb98b62).convertSRGBToLinear());
   for(let j=0;j<2;j++){
     mx.compose(V(x,y,z),Q.setFromEuler(eul.set(0,a+j*2.3,0)),V(ss*.49,top/.35,ss*.66));
     stems.setMatrixAt(i*2+j,mx);stems.setColorAt(i*2+j,C.setHex(leafPal[(i+j)%4]));
   }
 }
 heads.forEach((m,i)=>m.name=['五瓣月花','窄瓣夜丁香','圓瓣坡花','粉盞花','星雛菊'][i]);cores.name='野花花蕊';stems.name='野花葉';
 g.add(...heads,cores,stems,pollen67);
 // Keep the original matrices to avoid regenerating distant flower patches.
 const patches=[...heads,cores,stems,pollen67].map(o=>{
   const {instanceMatrix:m,instanceColor:c}=o;
   o.frustumCulled=false;m.setUsage(T.DynamicDrawUsage);if(c)c.setUsage(T.DynamicDrawUsage);
   return [o,m.array.slice(),c?.array.slice()];
 });
 const focus=V(1000,1000,1000);
 function syncFlowers(camera){
   if(focus.distanceToSquared(camera.position)<2.25)return;
   focus.copy(camera.position);
   for(const [o,m,c] of patches){
     let count=0;
     for(let i=0;i<m.length;i+=16){
       const x=m[i+12]-focus.x,z=m[i+14]-focus.z;
       if(x*x+z*z>43*43)continue;
       for(let j=0;j<16;j++)o.instanceMatrix.array[count*16+j]=m[i+j];
       if(c)for(let j=0;j<3;j++)o.instanceColor.array[count*3+j]=c[(i/16)*3+j];
       count++;
     }
     o.count=count;o.instanceMatrix.needsUpdate=true;if(c)o.instanceColor.needsUpdate=true;
   }
 }
 const grassFrustum=new T.Frustum(), grassProjection=new T.Matrix4();
 // A shared root pattern samples the same triangles as the walkable meadow.
 // Keep a stable order at every distance; decorrelate each tile seed while preserving the ground anchors.
 const meadow37=new T.Group();meadow37.name='月草原・短絨';g.add(meadow37);
 function clearance(x,z,edge=pathAt(x,-z)){
   const stream=brook(x,z)-.09;
   return Math.min(stream,edge,lakeDistance(x,z)-.43,len(x+22,z-78)-5,len(x-62,z+30)-4.4,
     len(x,z)-1.62,len(x-3.7,z-92)-1.36,z+94,Math.abs(z-90)<3?Math.abs(x)-3:10,
     len(x-40,z+68)-3.42,Math.max(Math.abs(Math.abs(x)-5.55)-2,Math.abs(z-43.3)-1.3));
 }
 const mapN=gridN+1, canopyData=new Uint8Array(mapN*mapN*4),heights=new Uint8Array(canopyData.length);
 for(let i=0;i<P.count;i++){
   const b=Math.round((P.getY(i)+32)*1024);
   heights[4*i]=b>>8;heights[4*i+1]=b&255;
   for(let c=0;c<3;c++)canopyData[4*i+c]=Math.round(255*clamp(colors[i*3+c]));
   const apron47=smooth(.54,1.27,len(P.getX(i)+85.52,P.getZ(i)+39.83));
   canopyData[4*i+3]=Math.round(255*surface[i*3+2]*apron47);
 }
 function knotMap(data){
   const t=new T.DataTexture(data,mapN,mapN,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t;
 }
 const rootsTex=knotMap(canopyData),heightTex=knotMap(heights);
 // Two recent footfalls flex the existing turf. A single, reusable mesh carries the loose leaves.
 const footprint32=[new T.Vector4(0,0,-9,0),new T.Vector4(0,0,-9,0)];
 const leafPool32=Array.from({length:15},()=>({birth:-9}));
 const leafGeo32=new T.BufferGeometry(),leafPos32=new T.BufferAttribute(new Float32Array(leafPool32.length*5*3),3);
 leafGeo32.setDrawRange(0,0);leafPos32.setUsage(T.DynamicDrawUsage);
 const hues32=[],leafIdx32=[];
 for(let j=0;j<leafPool32.length;j++){
   const i=5*j,f=.82+.1*(j%3);
   leafIdx32.push(i,i+1,i+2,i,i+2,i+3,i+2,i+4,i+3);
   for(const k of [.54,.68,1,.88,1.25])hues32.push(.32*f*k,.86*f*k,.63*k);
 }
 leafGeo32.setIndex(leafIdx32);leafGeo32.setAttribute('position',leafPos32);
 leafGeo32.setAttribute('color',new T.Float32BufferAttribute(hues32,3));
 const leaves32=new T.Mesh(leafGeo32,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 leaves32.name='月草原・腳邊飛葉';leaves32.visible=false;leaves32.frustumCulled=false;g.add(leaves32);
 let footX32,footZ32,travel32=0,stepNo32=0,leafNo32=0,lastStep32=-9;
 const seed32=randMaker(25089);
 // Same diagonal and weights as the turf shader, including paths, water and stairs.
 function onGrass32(x,z){
   if(Math.abs(x)>=101||Math.abs(z)>=101)return false;
   const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,i=((b+102)*mapN+a+102)*4+3;
   const s=mapN*4,p=canopyData;
   const cover=u+v<1?p[i]*(1-u-v)+p[i+4]*u+p[i+s]*v:
     p[i+s+4]*(u+v-1)+p[i+s]*(1-u)+p[i+4]*(1-v);
   return cover>156&&Math.abs(ground31(x,z)-mH(x,z))<.09;
 }
 function stepGrass32(t,x,z,grounded){
   const dx=x-footX32,dz=z-footZ32,d=Math.hypot(dx,dz);
   footX32=x;footZ32=z;
   if(!grounded||!(d<1.7)){
     travel32=0;
     if(!grounded||d>=1.7){
       footprint32[0].z=footprint32[1].z=lastStep32=-9;
       leaves32.visible=false;leafGeo32.setDrawRange(0,0);for(const o of leafPool32)o.birth=-9;
     }
     return;
   }
   travel32+=d;
   if(d>.001&&travel32>.69&&t-lastStep32>.135){
     travel32=0;
     if(onGrass32(x,z)){
       const side=(stepNo32++%2?1:-1),ux=dx/d,uz=dz/d;
       const px=x+.135*side*uz,pz=z-.135*side*ux;
       footprint32[stepNo32%2].set(px,pz,t,side);
       lastStep32=t;
       const n=seed32()>.5?3:2;
       for(let i=0;i<n;i++){
         const o=leafPool32[leafNo32++%leafPool32.length],a=seed32()*6.283,s=.56+.78*seed32();
         o.birth=t;o.x=px+.09*Math.sin(a);o.z=pz+.09*Math.cos(a);o.y=mH(px,pz)+.15;
         o.vx=.48*side*uz-.27*ux+Math.sin(a)*s;o.vz=-.48*side*ux-.27*uz+Math.cos(a)*s;
         o.vy=1.94+seed32()*1.5;o.angle=a;o.spin=(6+seed32()*6)*side;o.size=.115+seed32()*.061;
       }
     }
   }
   if(t-lastStep32>.8){leaves32.visible=false;return;}
   let count=0;
   for(const o of leafPool32){
     const age=t-o.birth;
     if(age<0||age>.78)continue;
     const drag=age*(1-.44*age),px=o.x+o.vx*drag,pz=o.z+o.vz*drag,py=o.y+age*(o.vy-4.75*age);
     if(py<mH(px,pz)+.06)continue;
     const a=o.angle+age*o.spin,ca=Math.cos(a),sa=Math.sin(a),b=a*.78+age*3;
     const len=o.size*clamp((.76-age)*7),lx=len*ca*Math.sin(b),lz=len*sa*Math.sin(b),ly=len*Math.cos(b);
     const w=.16*len,wx=sa*w,wz=-ca*w,i=count++*5;
     leafPos32.setXYZ(i,px-lx*.5,py-ly*.5,pz-lz*.5);
     leafPos32.setXYZ(i+1,px-lx*.23+wx,py-ly*.23,pz-lz*.23+wz);
     leafPos32.setXYZ(i+2,px+lx*.13+wx,py+ly*.13+w,pz+lz*.13+wz);
     leafPos32.setXYZ(i+3,px-wx,py+w,pz-wz);
     leafPos32.setXYZ(i+4,px+lx*.67,py+ly*.67,pz+lz*.67);
   }
   leaves32.visible=count>0;
   leafGeo32.setDrawRange(0,count*9);
   if(count)leafPos32.needsUpdate=true;
 }
 const grassEye48={value:V()};
 const turfMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{day,haze31,pressA32:{value:footprint32[0]},pressB32:{value:footprint32[1]},eye48:grassEye48,rootMap:{value:rootsTex},heightMap:{value:heightTex},clock:skyClock},vertexShader:`uniform float day,haze31;

 attribute vec4 anchor;attribute vec3 tuft;attribute vec2 offset48;
 uniform sampler2D rootMap,heightMap;uniform vec3 eye48;uniform vec4 pressA32,pressB32;
 uniform float clock;
 varying vec3 tint;
 varying vec3 blade; varying float veil48; varying vec2 sheen67;
 float elev(vec2 u){return dot(texture2D(heightMap,u).rg,vec2(65280.,255.))/1024.-32.;}
 void main(){

    // Camera-relative submission only. Anchor and seed always use the same world grid.
    vec2 tile=offset48+(tuft.z>450.?vec2(0.):4.*floor((eye48.xz-2.)/4.)+2.);
    vec2 dist48=tile+2.-eye48.xz;
    if(any(greaterThan(abs(tile+2.),vec2(100.)))||length(dist48)>tuft.z+2.86){
      gl_Position=vec4(2.,2.,2.,1.);return;
    }
    vec3 jitter=fract(vec3(tile.xyx+anchor.xyx*53.)*vec3(.1031,.1047,.0973));
    jitter+=dot(jitter,jitter.yxz+33.33);
    jitter=fract((jitter.xxy+jitter.yxx)*jitter.zyx);
    // Jittered strata guarantee a complete far canopy. Shift each tier independently
    // on the torus so they do not form rows along tile boundaries.
    vec2 cell=vec2(mod(anchor.z,anchor.w),floor(anchor.z/anchor.w));
    vec2 shift=fract(tile.yx*vec2(.3231,.7413)+anchor.w*vec2(.621,.411));
    vec2 foot=tile+4.*fract((cell+.5+.86*(jitter.xy-.5))/anchor.w+shift);
    vec2 f=fract(foot),origin=floor(foot);
    float s=1.;
    if(f.x+f.y>1.){origin+=1.;f=1.-f;s=-1.;}
    vec2 uv0=(origin+102.5)/205.,uv1=uv0+vec2(s/205.,0),uv2=uv0+vec2(0,s/205.);
    vec4 col=texture2D(rootMap,uv0)*(1.-f.x-f.y)+texture2D(rootMap,uv1)*f.x+texture2D(rootMap,uv2)*f.y;
    float y0=elev(uv0);
    vec2 rise=vec2(elev(uv1),elev(uv2))-y0;
    float y=y0+dot(rise,f);
    vec3 root=vec3(foot.x,y,foot.y);
    float d=distance(root,eye48);
    float grow=smoothstep(.19,.76,col.a);
    // Full height at every range. Only supplemental clusters cross-fade.
    veil48=1.-smoothstep(.64*tuft.z,tuft.z,d);
    // Root remains barycentric. Roll the blades toward screen up at steep pitch.
    float seed=jitter.z;
    float overhead=smoothstep(.05,.97,viewMatrix[1].z);
    vec2 side=vec2(viewMatrix[0].x,viewMatrix[2].x);
    vec2 forward=vec2(side.y,-side.x);
    float grade49=smoothstep(.17,.94,length(rise));
    float yaw=(jitter.y-.5)*mix(1.54,.93,grade49);
    vec2 dir=side*cos(yaw)+forward*sin(yaw);
    float scale=mix(1.23,3.04,smoothstep(2.,31.,d))*(1.+.1*grade49);
    float crown=overhead*(1.-smoothstep(6.,30.,d));
    vec2 off=dir*position.x*tuft.x*scale*(.43+.57*grow)*(1.+.22*crown);
    float u=position.y;
    // A broken canopy at two scales. Stable clumps, independent leaf lengths.
    float nook65=sin(foot.x*2.6+sin(foot.y*2.3)+jitter.z)*cos(foot.y*1.33+foot.x*.68);
    float height=tuft.y*grow*(1.18+.38*grade49)*(.874+.256*jitter.x+.135*nook65);
    float down=overhead*(.879+.104*seed);
    vec2 lean=forward*(down+.09*jitter.x+.19*crown)+side*((fract(seed*41.13)-.5)*.49+.044*sin(clock*.74+foot.x+sin(foot.y)));
    if(u>.5&&grow>.01&&clock-max(pressA32.z,pressB32.z)<.64){
      for(int i=0;i<2;i++){
        vec4 stepAt=i==0?pressA32:pressB32;
        vec2 diff=foot-stepAt.xy;
        float r2=dot(diff,diff);
        float age=clock-stepAt.z;
        if(r2<.94&&age<.64){
          float wt=(1.-smoothstep(.04,.94,r2))*(1.-smoothstep(.04,.64,age));
          float wave=cos(age*19.-r2*1.9+seed*.52);
          lean+=wt*(diff*inversesqrt(.08+r2)*(.92*wave+.29)+side*(stepAt.w*.17*wave));
          height*=1.-wt*(.30+.17*wave);
        }
      }
    }
    vec2 delta=off+u*height*lean;
    float up=u*height*sqrt(max(.06,1.-down*down));
    float crossSlope=dot(rise*s,off);
    float hinge=dot(rise*s,lean)*u*height;
    float yshift=clamp(crossSlope,-.11,.11)+max(-up*.23,hinge);
    vec3 p=root+vec3(delta.x,up+yshift-mix(.007,.001,overhead),delta.y);
    vec3 base=col.rgb;
    float shimmer=.886+.193*jitter.x;
    vec3 lit=base*(.77+.51*u)*shimmer+u*u*vec3(.165,.214,.184);
    // Reflected light belongs to the terrain normal, independent of billboard tilt.
    vec3 groundN=normalize(vec3(-rise.x*s,1.,-rise.y*s)),L=normalize(vec3(-.536,.43,-1.));
    float silver=smoothstep(.015,.69,dot(groundN,L));
    vec3 E=normalize(eye48-root);
    float flash=pow(max(0.,dot(reflect(-E,groundN),L)),12.);
    vec3 dew=vec3(.04,.068,.108)*silver*(.29+u)*(.45+1.68*flash);
    lit+=dew;base+=dew*.54;
    // A rough silver lobe across the slope, narrow glints on individual wet tips.
    // The micro normals are seeded at the roots, independent of camera tilt.
    vec3 half67=normalize(E+L+vec3(0.,.001,0.));
    vec3 tip67=normalize(groundN+vec3(jitter.x-.5,0.,fract(seed*17.3)-.5)*.93);
    float facet67=max(0.,dot(tip67,half67));
    float facing67=clamp(dot(groundN,L)*1.15+.235,0.,1.);
    float rim67=1.-clamp(dot(E,groundN),0.,1.);
    sheen67=vec2(facing67*(.12+.31*rim67*rim67+.66*pow(facet67,8.)),
      (.63+.37*facing67)*(.149+1.37*pow(facet67,47.)+.32*smoothstep(.85,.99,cos(31.3*seed+6.2*dot(tip67,half67)))))*(1.-smoothstep(9.,44.,d));
    vec3 turf63=mix(lit,base,smoothstep(11.,83.,d)*.52);turf63=mix(turf63,vec3(.063,.145,.013)+turf63.g*vec3(.54,1.08,.55),day*.88);tint=mix(turf63,mix(vec3(.18,.235,.52),vec3(.59,.77,.82),day),1.-exp(-.00007*d*d*haze31));
    blade=vec3(position.xy,seed);
    gl_Position=grow<.015?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 varying vec3 tint;
 varying vec3 blade; varying float veil48; varying vec2 sheen67;
 void main(){
    float x=blade.x,y=blade.y,seed=blade.z;
    // Vary spacing, crest and curl separately. No straight comb across a card.
    float q=(x-y*y*.33*(seed-.5))*(2.49+2.068*fract(seed*18.7))+seed*25.;
    float k=floor(q);
    float a=fract((k+seed*3.71)*(k*.317+seed*12.834));
    float r=fract((a+.173)*(k+seed*53.2));
    float u=(fract(q)*2.-1.)+(a-.5)*.33*y*y;
    float cap=sqrt(max(0.,1.-u*u));
    float top=.397+.308*r+.197*cap-.232*x*x+.048*(a-.5);
    if(veil48<.005||y>top||abs(x)>.995-.09*y*y)discard;
    float h=clamp(y/max(.17,top),0.,1.);
    float roll=1.-smoothstep(.01,.46,abs(u+.49*(a-.5)));
    float spark=1.-smoothstep(.0,.16,abs(h-.71-.22*r));
    float film=sheen67.x*h*h*(.16+.56*roll)+sheen67.y*roll*spark*(.19+.81*a);
    vec3 grass=tint*(.877+.154*a+.095*cap);
    gl_FragColor=vec4(grass+(1.-grass)*vec3(.61,.78,1.)*film,veil48);
 }`});
 turfMat.addEventListener('dispose',()=>{
   rootsTex.dispose();heightTex.dispose();
 });
 // Carry the meadow through the first folds beyond the playable grid.
 // Share the blade profile but project roots directly on the nonuniform fan.
 const rimTufts=new T.Group(),rr45=randMaker(90563);
 rimTufts.name='遠丘・林下絨草';g.add(rimTufts);
 const rimMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{haze31},fragmentShader:turfMat.fragmentShader,vertexShader:`uniform float haze31;

    attribute vec3 bed,shade;
    attribute vec2 size45;
    varying vec3 tint,blade; varying float veil48; varying vec2 sheen67;
    void main(){
      float seed=size45.x, d=distance(cameraPosition,bed);
      vec2 side=vec2(viewMatrix[0].x,viewMatrix[2].x),fwd=vec2(side.y,-side.x);
      float down=.94*smoothstep(.05,.97,viewMatrix[1].z),u=position.y;
      float sz=size45.y; veil48=1.;
      vec3 L=normalize(vec3(-.536,.43,-1.));
      vec3 H=normalize(normalize(cameraPosition-bed)+L+vec3(0.,.001,0.));
      sheen67=vec2(.13+.4*pow(max(0.,H.y),10.),.084)*(1.-smoothstep(12.,51.,d));
      vec2 delta=(side+fwd*(seed-.5)*1.42)*position.x*sz+fwd*sz*u*down;
      vec3 p=bed+vec3(delta.x,sz*(u*sqrt(1.-down*down)-.16),delta.y);
      blade=vec3(position.xy,seed);
      tint=mix(shade*(.78+.55*u+.11*seed),vec3(.304,.357,.647),.8*(1.-exp(-d*d*.000056*haze31)));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`});
 for(let chunk=0;chunk<ringCount;chunk+=68){
    const pts=[],tint=[],sizes=[],bounds=new T.Box3();
    for(let k=chunk;k<chunk+68;k++)for(let j=0;j<10;j++){
      const step=(k*layers+j)*6;
      for(let m=step;m<step+6;m+=3){
        const a=3*rimI[m],b=3*rimI[m+1],c=3*rimI[m+2];
        if(rimP[a+2]<-92&&Math.abs(rimP[a])<66)continue;
        for(let i=0;i<(j<3?6:4);i++){
          let u=rr45(),v=rr45();if(u+v>1){u=1-u;v=1-v}
          for(let h=0;h<3;h++){
            pts.push(rimP[a+h]*(1-u-v)+rimP[b+h]*u+rimP[c+h]*v);
            tint.push(rimC[a+h]*(1-u-v)+rimC[b+h]*u+rimC[c+h]*v);
          }
          sizes.push(rr45(),(.529+.312*rr45())*(1.-.86*smooth(5,10,j+u)));
        }
      }
    }
    if(!pts.length)continue;
    const q=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,1).translate(0,.5,0));
    for(const [key,data,n] of [['bed',pts,3],['shade',tint,3],['size45',sizes,2]])q.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(data),n));
    q.instanceCount=pts.length/3;
    q.boundingSphere=bounds.setFromArray(pts).expandByScalar(1.42).getBoundingSphere(new T.Sphere());
    obj(q,rimMat,0,0,0,rimTufts);
 }
 const pattern=randMaker(19031);
 const fieldLevels=[[Infinity,81],[88,130],[52,230],[33,374],[22,630],[15,1071],[10.5,2095]];
 const detail48=turfMat.clone();detail48.uniforms=turfMat.uniforms;
 detail48.transparent=true;detail48.depthWrite=true;
 fieldLevels.forEach(([reach,count],k)=>{
   const q=new T.InstancedBufferGeometry(),a=[],b=[],pos=[],ix=[];
   const n=count-(k?fieldLevels[k-1][1]:0);
   for(let i=0;i<n;i++){
     const ang=TAU*pattern(),x=pattern(),y=pattern(),w=.101+.051*pattern(),ht=.166+.079*pattern();
     const limit=k?reach*(.856+.144*pattern()):1000;
     for(let j=0;j<4;j++){
       pos.push((j&1)*2-1,j>>1,0);
       a.push(x,y,i,Math.sqrt(n));b.push(w,ht,limit);
     }
     let p=i*4;ix.push(p,p+1,p+2,p+2,p+1,p+3);
   }
   const offsets=[];
   if(!k){for(let i=-102;i<102;i+=4)for(let j=-102;j<102;j+=4)offsets.push(i,j)}
   else{
     const count=Math.ceil((reach+4)/4);
     for(let i=-count;i<=count;i++)for(let j=-count;j<=count;j++){
        if(4*Math.hypot(i,j)<reach+5.78)offsets.push(i*4,j*4)
     }
   }
   const cells=new T.InstancedBufferAttribute(new Float32Array(offsets),2);
   q.setIndex(ix);q.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   q.setAttribute('anchor',new T.Float32BufferAttribute(a,4));q.setAttribute('tuft',new T.Float32BufferAttribute(b,3));
   q.setAttribute('offset48',cells);q.instanceCount=cells.count;
   const fan=obj(q,k?detail48:turfMat,0,0,0,meadow37);fan.renderOrder=3+k;fan.frustumCulled=false;
 });

  // Chime grove and fox path: irregular tree silhouettes rather than cloned upright cones.
 function canopy(x,z,s=1,variant=0){
  const y=h(x,z);
  rootFlare(x,z,.283*s,mats.bark,x);
  habitat66(branchTube([[x,y-.22,z],[x+.14*s,y+1.14*s,z],[x-.14*s,y+2.87*s,z+.12*s]],.28*s,.1*s,mats.bark,g,8),x,z,'trunk',y);
  for(let j=0;j<6;j++){
    const a=(j*2.4+variant),d=j===5?.27:(.61+r()*.56),cx=x+Math.cos(a)*d*s,cz=z+Math.sin(a)*d*s,cy=y+s*(2.38+r()*.65+(j===5?.78:0));
    branchTube([[x,y+1.41*s,z],[(x+cx)*.5,y+1.9*s,(z+cz)*.5],[cx,cy-.08,cz]],.13*s,.045*s,mats.bark,g,6);
    crown36(wood36,cx,cy,cz,1.09*s,.89*s,1.09*s,61);

  }
 }

 const trees=[[-58.5,-21.1,1.36],[-58,-16,1.07],[-72.6,-20.8,1.05],[-72,-26,1.14],[-64,-30,1.15],[-56,-29,.96],[-65,-37,1.05],[-74,-33,.93],[-78,-37,1.12],[-77,-48,.88],[-86,-46,1.04],[-82,-58,.9],[-72,-61,.86],[74,82,1.24],[83,72,1.02],[84,62,1.35],[76,57,.92],[77,37,1.14],[13,76,.93],[17,72,1.33],[26,79,1.1],[-36,75,.83],[-44,84,1.15],[-43,70,1.14],[-64,46,1.3],[-76,27,.94],[-86,15,1.17]];
 trees.forEach(([x,z,s],i)=>canopy(x,z,s,i));
 groveBatches(wood36,'風鈴林・月下枝葉');

 // Observatory, owl perch, fox, and trail signs.
 const yobs=12;
 cylinder(mats.stoneSide,62,yobs-.255,-30,4.4,.83,3.5);
 cylinder(mats.stone,62,yobs+.19,-30,4.34,.06,3.46);
 cylinder(mats.stoneSide,62,yobs+.26,-30,4.33,.10,3.43);
 cylinder(mats.stone,62,yobs+.37,-30,4.29,.12,3.4);
 // Consecutive south treads descend into the path. Same profile for the feet below.
 for(let j=0;j<5;j++){
   const top=yobs+.27-j*.17,Z=-26.58+j*.356;
   const back=j===0?.39:0;
   box(mats.stoneSide,62,(top+10.84)/2,Z-back/2,2.32+.12*j,top-10.84,.36+back);
   box(mats.stone,62,top-.03,Z-back/2,2.36+.12*j,.06,.37+back);
   box(mats.brass,62,top+.004,Z+.115,2.21+.12*j,.012,.028);
 }
 for(let j=0;j<6;j++){let a=j*TAU/6; if(j!==1)box(mats.stoneSide,62+Math.cos(a)*4.0,yobs+.67,-30+Math.sin(a)*3,.44,.75,.43);}
 for(let j=0;j<3;j++){let a=j*TAU/3;rod(mats.brass,[62+.73*Math.cos(a),yobs+.4,-30+.73*Math.sin(a)],[62,yobs+2.16,-30],.105,.083);}
 const scope66=obj(new T.CylinderGeometry(.31,.224,len(1.03,.89,1.6),36),mats.brass,62.025,yobs+2.425,-30.04);
 scope66.quaternion.setFromUnitVectors(V(0,1,0),V(1.03,.89,-1.6).normalize());
 rod(mats.ink,[62.51,yobs+2.84,-30.8],[62.64,yobs+2.97,-31.02],.316,.317);
 form(mats.teal,62.66,yobs+2.99,-31.052,.302,.256,.171,g,unitSphere);
 gateSign('觀星台',60.35,yobs+1.02,-26.55,1.57);
 const spirit=new T.Group();spirit.name='月芽';spirit.position.set(-16.65,mH(-16.65,78.03)+.45,78.03);g.add(spirit);
 // Broken groups of bank stones, irises and grass instead of a uniform border.
 const bankR=randMaker(8237),slates=[0x182436,0x303749,0x29394a,0x445063].map(c=>m(c));
 const rush=m(0x185645),lilac=m(0x9571c2,{emissive:0x421466,emissiveIntensity:.35});
 const ledges=slates.map((_,i)=>wornStone(i*1.36,16));
 const gravel=slates.map((_,i)=>wornStone(i*.87,10));
 const moss=m(0x1d4b3a);
 function pebble(x,z,s,height=.61){
   const idx=Math.floor(bankR()*4),y=mH(x,z)-s*.085;
   const t=form(patina(slates[idx]),x,y,z,s,s*height,s*(.56+.42*bankR()),g,s>.24?ledges[idx]:gravel[idx]);
   t.rotation.set((bankR()-.5)*.43,bankR()*TAU,(bankR()-.5)*.38);
 }
 for(let i=0;i<78;i++){
   const x=-56.7+44.6*bankR(),k=(x+57)/.82,sign=bankR()<.5?-1:1;
   const mid=-72+2.85*Math.sin(k*.17)+.24*Math.sin(k*.64);
   const z=mid+sign*(-brook(x,mid)+bankR()*.26-.09);
   if(pathAt(x,-z)<.39)continue;
   const size=.12+.45*bankR()**2;
   pebble(x,z,size);
   for(let j=0;j<3;j++)pebble(x+(bankR()-.5)*size*3,z+(bankR()-.5)*size*2,size*(.23+.52*bankR()));
   if(i%3===0)continue;
   const a=x+.15,b=z+sign*(size*.65+.16),y=mH(a,b)-.045;if(brook(a,b)<.14)continue;
   for(let j=0;j<7;j++){
     let r=.176+bankR()*.192,ang=bankR()*TAU;
     rod(rush,[a,y,b],[a+Math.cos(ang)*r*.65,y+r,b+Math.sin(ang)*r*.65],.046,.015);
   }
   if(i%4===1){
     rod(rush,[a,y,b],[a,y+.43,b],.014,.009);
     for(let j=0;j<5;j++)form(lilac,a+.061*Math.cos(j*1.257),y+.44,b+.061*Math.sin(j*1.257),.064,.044,.058,g,lowball);
   }
 }
 const fountain49=new T.ShaderMaterial({uniforms:{seconds:skyClock},side:T.DoubleSide,vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float seconds;void main(){
   float q=p.y*11.-seconds*4.9+.3*sin(p.x*15.);
   float l=.25+.26*sin(p.x*22.+.36*sin(q))+.14*sin(q+p.x*12.)+.31*smoothstep(.7,1.,p.y);
   gl_FragColor=vec4(mix(vec3(.19,.56,.66),vec3(.87,.99,1.),l),1.);
 }`});
 const shale49=patina(slates[1]),night49=m(0x061020),leaf49=m(0x185d51);
 const foam49=m(0x7bc3d3);
 for(const [x,z,s] of [[-57.28,-71.84,1],[-11.76,-71.59,-1]]){
   let y=level49(x,z);
   for(let i=-3;i<=3;i++){
     let k=x-s*(1.47-.17*Math.abs(i)+.4*bankR()),d=z+i*1.04,H=2.39+1.37*bankR()-.34*Math.abs(i);
     let R=form(shale49,k,y+.33,d,1.15,H,1.16,g,ledges[(i+4)%4]);R.rotation.y=i;
   }
   for(let side of [-1,1]){
     form(shale49,x+.18*s,y+.52,z+side*1.18,.92,1.54,.76,g,ledges[2+side]);
     for(let k=0;k<6;k++){
       let d=z+side*(1.43+.15*k),a=x-s*.87+.062*k;
       branchTube([[a,y+2.48,d],[a+.33*s,y+2.21,d],[a+.44*s,y+1.81-.67*bankR(),d+.11]],.046,.006,leaf49,g,5)
     }
   }
   form(night49,x-.14*s,y+1.69,z,.31,.784,.81,g,unitSphere);
   form(shale49,x-.26*s,y+2.44,z,1.07,.65,1.34,g,ledges[1]);
   form(shale49,x-.34*s,y+.58,z,.76,.85,1.23,g,ledges[0]);
   let sheet=new T.PlaneGeometry(1,1,26,22),p=sheet.attributes.position,u=sheet.attributes.uv;
   for(let i=0;i<p.count;i++){
     const v=u.getY(i),r=u.getX(i)-.5;
     p.setXYZ(i,x+s*(.09+v*.72+.04*Math.sin(r*21+v)),y+1.56-2.19*v*v,z+r*(.93+.35*v)+.063*Math.sin(v*5));
   }
   obj(sheet,fountain49,0,0,0);
   for(let i=0;i<14;i++)form(foam49,x+s*(.69+.38*bankR()),level49(x+.72*s,z)-.029,z+bankR()*1.36-.68,.13,.105,.163,g,unitSphere);
 }
 const archZ=-85.84,archX=throat49(archZ),bottom=level49(archX,archZ);
 for(let side of [-1,1]){
   for(let j=0;j<5;j++){
      let x=archX+side*(2.86+j*1.09),z=archZ+.84*Math.sin(j*2.9+side),k=3.65+1.63*bankR();
      const crest=form(shale49,x,bottom+1.56+(j===1&&side<0?1.4:.63*Math.cos(j*2.3+side)),z,
        1.82+.36*Math.sin(j+.64),k+.57*Math.sin(j*4.2+side),2.34+.34*Math.cos(j),g,ledges[j%4]);
      crest.rotation.set(.09*Math.sin(j),.27*j*side,.18*Math.cos(j*2.3+side));
   }
 }
 form(shale49,archX,bottom+4.96,archZ,3.21,1.63,2.34,g,ledges[1]);
 const vine49=randMaker(633);
 for(let j=0;j<28;j++){
    const k=vine49()*8-4,X=archX+k,Y=bottom+4.53+.43*Math.sin(k*.91)+vine49()*.68,Z=archZ+1.84+vine49()*.37;
    const L=.61+1.37*vine49();
    branchTube([[X,Y+.28,Z-.95],[X+.1,Y,Z],[X-.061,Y-L*.58,Z+.24],[X+.23,Y-L,Z+.37]],.039,.009,leaf49,g,5);
    for(let i=0;i<9;i++){
      const t=i/9,dx=i%2?-.077:.077;
      form(i%3?moss:leaf49,X+dx+.056+.09*Math.cos(t*6),Y-t*L,Z+.48*t,.104,.164,.075,g,lowball).rotation.z=dx*6;
    }
 }
 for(let j=0;j<17;j++){
   const a=j/16*Math.PI,x=archX+Math.cos(a)*2.27,y=bottom+.43+3.22*Math.sin(a),z=archZ+1.14;
   form(patina(slates[j%3]),x,y,z,.54+.48*vine49(),.71+.48*vine49(),.75+vine49(),g,ledges[j%4]).rotation.z=.68*Math.cos(a);
 }
 form(night49,archX,bottom+.4,archZ-1.47,2.86,3.83,.72,g,unitSphere);
 for(let j=0;j<21;j++){
   const z=-78-j*.31,sg=j%2?1:-1;
   pebble(throat49(z)+sg*(1.33+bankR()*.37),z,.34+bankR()*.62,.83)
 }
 // Stagger small outcrops to break up the fast water on the two steep reaches.
 for(const [x,side,radius] of [[-13.3,.36,.49],[-14.6,-.47,.37],[-15.1,.85,.51],[-16,.37,.32],[-17.55,-.31,.34],[-17.8,-.84,.49],[-18.52,.62,.35],[-19.24,-.6,.26],[-20.28,.35,.46],[-21.35,-.9,.45],[-50.5,-.45,.55],[-48.8,.4,.29],[-46.4,-.32,.38]]){
   const k=(x+57)/.82,z=-72+2.85*Math.sin(k*.17)+.24*Math.sin(k*.64)+side;
   pebble(x,z,radius,.81);
   for(let j=0;j<4;j++)pebble(x+radius*(bankR()-.54)*2,z+Math.sign(side)*radius*(.37+bankR()),radius*(.25+.6*bankR()));
 }
 for(const [x,z] of [[-18.2,-70.8],[-17.96,-70.95],[-17.82,-70.7],[-16.3,-68.35],[-16.4,-68.23],[-14.8,-71.7],[-15.3,-71.46],[-18.9,-70.3],[-19.04,-70.24]]){
   if(brook(x,z)<.16)continue;
   const y=mH(x,z)-.025,h=.28+bankR()*.2;
   rod(rush,[x,y,z],[x,y+h,z],.012,.006);
   for(let j=0;j<5;j++)form(lilac,x+.063*Math.cos(j*1.257),y+h,z+.063*Math.sin(j*1.257),.061,.044,.056,g,lowball);
   form(mats.gold,x,y+h+.025,z,.042,.038,.042,g,lowball);
 }
 // Ford follows the walking line from the valley towards the cliff.
 for(let j=0;j<6;j++){
   const x=-28.21+j*.77,z=-70-(x+35)*.1875;
   form(patina(mats.rock),x,Math.max(level49(x,z)-.09,mH(x,z)-.11),z,.56,.215,.66,g,ledges[j%4]);
 }
 // One additive pass, fixed anchors with independent orbits, colours and pulses.
 // Near-camera fade avoids an oversized flash when crossing a swarm.
 const flyR=randMaker(329),fp=[],motion66=[];
 function spark66(x,z,lo,span,k){
   const getY=(u,v)=>Math.max(mH(u,v),brook(u,v)<0?level49(u,v):-50);
   const orbit=(.11+.34*flyR())*(k===0?2:1),phase=TAU*flyR(),speed=.36+.73*flyR();
   let y=getY(x,z);
   for(let i=0;i<5;i++)y=Math.max(y,getY(x+orbit*Math.cos(TAU*i/5),z+orbit*Math.sin(TAU*i/5)));
   fp.push(x,y+lo+span*flyR()**1.55,z);
   motion66.push(phase,speed,orbit,k+.92*flyR());
 }
 for(const [cx,cz,wide,deep,count,base,range,type] of [
   [-36,-72,6.6,4.5,163,.47,2.3,0],[-39,-74.6,5,4,93,.44,3.1,0],
   [-44,-71,5.2,3.3,96,.4,1.7,0],[-30,-71,4,3,71,.41,1.55,0],
   [-52,-72,5.9,4,74,.46,2.18,0],[-23,-72,7,6,78,.45,1.75,0],
   [-35,-69.6,15,8,74,.75,3.14,0],
   [-53,31.6,5,4,67,.46,1.47,1],[-59,29,5,3,63,.48,1.57,1],
   [-51,26,5,3.2,46,.44,1.26,1],[-56,30,13,9,77,.39,1.48,1],
   [0,0,7.1,7,27,.73,2.39,2],[-62,-25,6.4,6,30,.57,2.11,2]
 ]){
   for(let j=0;j<count;j++){
     const a=flyR()*TAU,d=Math.sqrt(flyR());
     spark66(cx+wide*d*Math.cos(a),cz+deep*d*Math.sin(a),base,range,type);
   }
 }
 for(let j=0;j<29;j++){
   const a=flyR()*TAU,d=8.62+.86*flyR();
   spark66(55+d*Math.cos(a),30+d*Math.sin(a),.45,2.01,2);
 }
 const flyGeo=new T.BufferGeometry();
 flyGeo.setAttribute('position',new T.Float32BufferAttribute(fp,3));
 flyGeo.setAttribute('orbit66',new T.Float32BufferAttribute(motion66,4));
 const fireflies=new T.Points(flyGeo,new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},
   vertexShader:`
    uniform float t;
    attribute vec4 orbit66;
    varying vec3 hue66;
    varying float power66;
    void main(){
      float phase=orbit66.x,rate=orbit66.y,span=orbit66.z;
      float a=phase+t*rate;
      if(orbit66.w<1.)a+=.63*sin(.91*a+phase)+.29*cos(1.65*a+phase);
      vec3 drift=vec3(span*cos(a),.19*sin(a*1.36+phase)+.08*cos(a*.72),span*sin(a*.89+phase*.3));
      vec4 p=modelViewMatrix*vec4(position+drift,1.);
      float pulse=.5+.5*cos(phase*3.+t*(1.19+rate*1.65)+.8*sin(a));
      float b=fract(orbit66.w);
      float lit=.105+.865*pow(pulse,2.4);
      float dist=length(p.xyz);
      power66=lit*smoothstep(.45,1.89,dist)*(1.-smoothstep(16.,46.,dist));
      hue66=orbit66.w<1.?mix(vec3(.43,1.,.71),vec3(1.,.96,.35),b):
          (orbit66.w<2.?mix(vec3(1.,.66,.35),vec3(1.,.92,.76),b):vec3(.68,.96,1.));
      gl_PointSize=clamp((129.+118.*b)*(1.+.24*pulse)/max(1.,dist),2.,42.);
      gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`varying vec3 hue66;varying float power66;
    void main(){
      vec2 q=gl_PointCoord-.5;float d=dot(q,q);
      float bulb=1.-smoothstep(.001,.010,d);
      float halo=.35*exp(-22.*d)+.29*exp(-86.*d);
      gl_FragColor=vec4(mix(hue66,vec3(1.,1.,.83),bulb*.52),power66*(.91*bulb+halo));
    }`
 }));
 fireflies.name='螢火谷與花語坡・流螢';fireflies.frustumCulled=false;g.add(fireflies);

 const bx=0,bz=-91.7,by=mH(bx,bz);
 // Every foot, cap and rail endpoint follows the actual triangulated edge.
 const cliffRail=[];
 for(let i=-7;i<=7;i++){
   const x=i*1.55,z=-93.31+.094*Math.cos(i*.87)+.036*Math.sin(i*1.1),y=mH(x,z);
   let low=y;
   for(let a of [-.22,.22])for(let b of [-.2,.2])low=Math.min(low,mH(x+a,z+b));
   cliffRail.push([x,y,z,low-.15]);
   box(mats.stoneSide,x,(low+y+.2)*.5-.07,z,.47,y-low+.36,.43);
   box(mats.ink,x,y+.215,z,.5,.085,.47);
   box(mats.wood,x,y+.694,z,.164,.95,.164);
   box(mats.brass,x,y+1.042,z,.206,.062,.211);
   cylinder(mats.ink,x,y+1.16,z,.18,.127,.18,g,coneU);
   if(Math.abs(i)%3===1)lantern(x,y+1.423,z,.69);
   else form(mats.brass,x,y+1.262,z,.074,.09,.074);
   if(i===-7)continue;
   const [u,v,w]=cliffRail[cliffRail.length-2];
   for(let height of [.41,.95])rod(mats.woodLight,[u,v+height,w],[x,y+height,z],.065);
   for(let f of [.25,.5,.75]){
     const X=mix(u,x,f),Z=mix(w,z,f),Y=mix(v,y,f);
     rod(mats.wood,[X,Y+.41,Z],[X,Y+.95,Z],.032);
   }
 }

 // Dressed stone with chamfered corners, a sloped top arris and continuous grain.
 function ashlar66(mat,x,y,z,w,h,d){
   const pos=[],indices=[],a=w/2,b=d/2,cut=.073,lip=Math.min(.028,h*.25);
   for(const [Y,edge] of [[-h*.5,0],[h*.5-lip,0],[h*.5,lip]]){
     const u=a-edge,v=b-edge,c=cut-edge*.45;
     for(const [X,Z] of [[u,v-c],[u-c,v],[-u+c,v],[-u,v-c],[-u,c-v],[c-u,-v],[u-c,-v],[u,c-v]])pos.push(X,Y,Z);
   }
   for(let i=0;i<8;i++){
     const j=(i+1)%8;
     for(const k of [0,8])indices.push(k+i,k+i+8,k+j,k+j,k+i+8,k+j+8);
     if(i>0&&i<7)indices.push(16,16+j,16+i,0,i,j);
   }
   const stone=new T.BufferGeometry();
   stone.setAttribute('position',new T.Float32BufferAttribute(pos,3));stone.setIndex(indices);
   const carved=stone.toNonIndexed();carved.computeVertexNormals();stone.dispose();
   return obj(carved,patina(mat),x,y,z);
 }
 // Keep a level lintel, fit the masonry separately to each sloping shoulder.
 for(const s of [-1,1]){
   const x=s*2.15,z=bz;
   let lo=Infinity,hi=-Infinity;
   for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
      const bed=mH(x+.094*j,z+.10*k);
      lo=Math.min(lo,bed);hi=Math.max(hi,bed);
   }
   const top=Math.min(by+.17,hi+.081),bottom=lo-.24;
   const shoe=ashlar66(mats.stoneSide,x,(top+bottom)*.5,z,.947,top-bottom,1.006);
   shoe.userData.foot66=[x,z,top,bottom];
   shoe.name='月崖・嵌岩柱礎';shoe.castShadow=true;
   ashlar66(mats.ink,x,top+.025,z,.873,.082,.914);
   ashlar66(mats.stone,x,top+.119,z,.808,.153,.84);
   ashlar66(mats.stoneSide,x,top+.216,z,.634,.096,.69);
   const foot=top+.255;
   cylinder(mats.ink,x,foot+.037,z,.301,.103,.301,g,new T.CylinderGeometry(.86,1,1,16));
   cylinder(mats.brass,x,foot+.096,z,.258,.049,.258,g,new T.CylinderGeometry(1,1,1,16));
   box(mats.wood,x,(by+4.16+foot)*.5,z,.346,by+4.16-foot,.378).castShadow=true;
   lantern(s*2.14,by+2.7,bz+.23,.61);
 }
 box(mats.woodLight,0,by+4.05,bz,4.98,.39,.49);
 // Hollow bronze bell. Turn the inside lip, the waist and the shoulder in one go.
 const bronze66=alloy66(0xad5723,.79,.33,{side:T.DoubleSide});
 const iron66=alloy66(0x45242a,.72,.365);
 const profile66=[[.01,3.356],[.211,3.32],[.273,3.249],[.345,3.119],[.402,2.792],[.425,2.56],
   [.469,2.36],[.514,2.294],[.536,2.263],[.534,2.237],[.553,2.221],[.567,2.232],[.569,2.266],
   [.554,2.293],[.506,2.376],[.485,2.473],[.459,2.582],[.434,2.837],[.407,3.078],[.374,3.251],
   [.334,3.324],[.266,3.393],[.168,3.434],[.075,3.451],[.01,3.453]];
 const gong=obj(new T.LatheGeometry(profile66.map(q=>new T.Vector2(...q)),56),bronze66,0,by,bz);
 gong.name='月崖・銅鐘';gong.castShadow=true;
 for(const [y,r,w,skin] of [[2.251,.56,.021,mats.gold],[2.353,.515,.013,mats.brass],
   [2.426,.496,.021,iron66],[2.72,.449,.021,mats.gold],[2.79,.442,.011,mats.brass],
   [3.068,.406,.024,mats.brass],[3.133,.4,.013,iron66],[3.291,.349,.019,mats.gold]]){
   obj(new T.TorusGeometry(r,w,7,48),skin,0,by+y,bz).rotation.x=Math.PI/2;
 }
 obj(new T.TorusGeometry(.139,.042,9,26),mats.brass,0,by+3.508,bz);
 obj(new T.TorusGeometry(.159,.033,8,25),iron66,0,by+3.732,bz).rotation.y=Math.PI/2;
 form(iron66,0,by+2.322,bz,.134,.179,.134,g,unitSphere);
 box(mats.wood,3.44,(mH(3.44,-91)+by+1.38)/2-.1,-91.08,.138,by+1.58-mH(3.44,-91),.129);gateSign('月崖',3.44,by+1.39,-91,1.52);
 for(let i=0;i<27;i++){let x=-94+i*7.15,z=-95-r()*7;if(Math.abs(x)<16)continue;let k=.79;riverRock(x,z,k*(1.9+r()*2.5),1.7+r()*3.2,2.5+r()*2,mats.rock,i*.69,-.65);}
 for(let i=0;i<55;i++){let x=(r()-.5)*188,z=(r()-.5)*181;if(pathAt(x,-z)<1.8||len(x-55,z-30)<11||brook(x,z)<.55||len(x+22,z-78)<7||len(x,z)<4||len(x,z+92)<12||len(x-40,z+68)<13)continue;let k=.21+r()*1.15;riverRock(x,z,k,k*.63,k*.71,i%4===0?mats.rockLight:mats.rock,i*.71);}
 // Curved roof sections with upturned corners, timber fascia and a capped ridge.
 const verm=m(0x95232a),lacquer=m(0x351626),paper=m(0xd58750,{emissive:0xff6424,emissiveIntensity:.29}),jade=m(0x114950),aqua=m(0x5bdce7,{emissive:0x48bfd5,emissiveIntensity:.46});
 function cap36(x,y,z,w,d,H){
  const pt=(u,v)=>[x+w*u,y+H*(.77*(1-Math.abs(v))**1.6+.32*u**6+.075*Math.abs(v)**4),z+d*v];
  const p=[],ids=[],n=24;
  for(let j=0;j<=8;j++)for(let i=0;i<=n;i++){
    const k=p.length/3;p.push(...pt(i*2/n-1,j/4-1));
    if(i&&j)ids.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ids);geo.computeVertexNormals();
  obj(geo,mats.roof,0,0,0).castShadow=true;
  for(let j=0;j<=n;j+=w<2?2:1){
    const curve=Array.from({length:9},(_,i)=>pt(j*2/n-1,i/4-1));
    branchTube(curve,.048,.048,mats.tile,g,5);
  }
  for(let v of [-1,0,1]){
    const edge=Array.from({length:19},(_,i)=>pt(i/9-1,v));
    branchTube(edge,.096,.096,v?verm:mats.teal,g,7);
    branchTube(edge.map(([a,b,c])=>[a,b+.09,c]),.028,.028,mats.brass,g,5);
    for(const j of [0,18])form(mats.brass,...edge[j],.106,.14,.106);
  }
  box(lacquer,x,y-.06,z,1.78*w,.15,d*1.53);
  for(let s of [-1,1]){
    const n=Math.ceil(w/.35);
    for(let j=-n;j<=n;j++){
      const [a,b,c]=pt(.98*j/n,s);
      rod(mats.brass,[a,b+.02,c],[a,b+.02,c+s*.123],.053);
      rod(lacquer,[x+(a-x)*.86,y-.16,z+s*d*.72],[a,b-.047,c],.064);
    }
    const [X,Y,Z]=pt(s,0);
    branchTube([[X-s*.47,Y-.17,Z],[X,Y,Z],[X+s*.19,Y+.367,Z]],.134,.025,mats.tile,g,7);
    for(let v of [-1,1]){
      const [a,b,c]=pt(s*.955,v);
      rod(mats.brass,[a,b,c],[a,b-.246,c],.016);
      rod(mats.brass,[a,b-.31,c],[a,b-.182,c],.083,.039);
      form(mats.gold,a,b-.339,c,.026,.044,.026);
    }
  }
 }
 cap36(0,entryY+4.41,90,3.92,1.41,1.44);cap36(0,by+4.29,bz,3.02,1.63,1.28);
 for(let j of [-1,1]){
   for(let [x,y,z] of [[2.8,entryY,90],[2.15,by,bz]]){
    box(verm,x*j,y+3.77,z,1.03,.18,.98);box(mats.brass,x*j,y+3.62,z,.81,.11,.78);
    rod(verm,[x*j,y+3.05,z],[(x-1.03)*j,y+4.05,z],.113);
   }
   for(let z of [85,80,67,57,34])post((z===67?-1.8:z===57?-1:z===34?2.66:0)+j*2.71,z,1.32,.79,'stone');
   for(let z of [75.98,78.97])rod(mats.wood,[-22+j*3.1,3.26,z],[-22+j*3.1,3.26,z+1.04],.085);
   for(let k=0;k<9;k++)if(k<3||k>5)box(mats.wood,-22+j*3.1,2.76,76+.48*k,.075,1,.077);
 }
 const ty=h(-22,78);
 for(let s of [-1,1]){
   box(paper,-22+s*2.09,ty+2.48,75.86,1.69,3.42,.052);
   for(let i=-3;i<=3;i++)box(lacquer,-22+s*2.09+.272*i,ty+2.41,75.97,.046,3.68,.049);
   for(let i=0;i<9;i++)box(mats.wood,-22+s*2.09,ty+.62+.43*i,75.99,1.78,.053,.047);
   branchTube(Array.from({length:17},(_,i)=>[-22+(i-8)*.515,ty+4.65+.43*((i-8)/8)**6,78+s*2.96]),.09,.09,verm,g,6);
 }
 obj(new T.TorusGeometry(1.17,.085,7,48),mats.brass,-22,ty+2.49,75.86);
 branchTube([[0,by+2.292,bz],[.08,by+1.71,bz+.03],[-.16,by+.91,bz+.23]],.039,.022,mats.woodLight,g,9);
 cylinder(verm,-.16,by+.79,bz+.23,.106,.31,.106,g,coneU);
 // Night market. Keep the central procession route and both junctions free.
 for(let side of [-1,1]){
  const x=side*5.55,z=43.3,y=mH(x,z);
  cap36(x,y+3.2,z,2.39,1.68,1.07);
  for(let j of [-1,1])for(let k of [-1,1]){
    box(verm,x+j*1.91,y+1.48,z+k*1.08,.17,3.49,.16);
    if(k===1)lantern(x+j*1.91,y+2.53,z+1.43,1.06);
  }
  box(mats.wood,x,y+.44,z+.65,3.74,1.27,.81);
  box(lacquer,x,y+1.09,z+.65,4.06,.13,1.07);
  box(paper,x,y+1.62,z-1.16,3.71,2.88,.075);
  for(let i=-5;i<=5;i++)box(verm,x+i*.349,y+1.58,z-1.08,.046,2.96,.042);
  for(let i=-3;i<=3;i++){
    box(side<0?verm:jade,x+i*.49,y+2.79,z+1.23,.465,.57,.06);
    form(mats.brass,x+i*.49,y+2.68,z+1.28,.074,.074,.025);
  }
  for(let k=-1;k<=1;k++){
   const a=x+k*1.08;
   cylinder(mats.brass,a,y+1.19,z+.72,.45,.09,.45);
   if(side<0){
    for(let j=0;j<6;j++)cylinder(j===5?mats.gold:mats.woodLight,a+.25*Math.cos(j*1.257),y+1.31+.17*(j===5),z+.72+.25*Math.sin(j*1.257),.13,.15,.13);
   }else{
    cylinder(jade,a,y+1.36,z+.72,.2,.34,.2,g,coneU);
    for(let j=-1;j<=1;j++){
     rod(mats.brass,[a,y+1.41,z+.72],[a+j*.244,y+2.16,z+.72],.019);
     for(let k=0;k<3;k++)form([mats.teal,mats.white,paper][k],a+j*(.088+k*.063),y+1.69+.167*k,z+.72,.092,.09,.091);
    }
   }
  }
  gateSign(side<0?'月見餅':'花糰子',x,y+3.14,z+1.77,1.48);
 }
 for(let z of [40.5,48]){
  const line=[];
  for(let j=-5;j<=5;j++){
   const x=1.39*j,y=7.95+.051*j*j;
   line.push([x,y,z]);
   if(Math.abs(j)===5)rod(verm,[x,mH(x,z)-.14,z],[x,y+.19,z],.1,.073);
   else{rod(mats.brass,[x,y,z],[x,y-.17,z],.014);lantern(x,y-.45,z,j%2?.89:1.16);}
  }
  branchTube(line,.032,.032,lacquer,g,6);
 }
 // Lotus beds and small folded votive lights, deliberately leaving the moon's path open.
// Cupped lotus petals, midribs, stamens and a rippled, slit pad. Two indexed batches.
 function lotus47(leaf,bud,x,y,z,r,a,open){
  const C=h=>new T.Color(h).convertSRGBToLinear(),tau=Math.PI*2;
  function vertex(b,u,h,v,c){b.p.push(x+r*u,y+r*h,z+r*v);b.c.push(c.r,c.g,c.b)}
  function grid(b,n,m,fn){
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
    let p=b.p.length/3,q=p-m-1;fn(i/m,j/n,i,j);
    if(i*j)b.i.push(q-1,p-1,p,q-1,p,q);
   }
  }
  if(leaf)grid(leaf,3,28,(u,t,i)=>{
    let v=a+u*6.02,d=t*(.98+.037*Math.sin(5*v)+.022*Math.sin(v*11));
    vertex(leaf,d*Math.cos(v),.007+t*t*(.10+.05*Math.cos(4*v)+.041*Math.cos(v*7)),d*.89*Math.sin(v),C(0x155653).lerp(C(i%2?0x7fa671:0x9ec977),t*(.74+.18*Math.cos(v+a))));
  });
  if(!open)return;
  const closed=open<0,scale=closed?.62:open,base=closed?1.24:.34+.15*Math.sin(a);
  function stem(d,h,w,H,col){
    grid(bud,1,5,(u,t)=>vertex(bud,d+w*Math.cos(u*tau),h+t*H,w*Math.sin(u*tau),C(col)));
  }
  stem(0,-.12,.051,base+.15,0x59834e);
  for(let ring=0;ring<(closed?2:3);ring++){
    const count=[10,8,6][ring],reach=closed?.32:[1.12,.84,.54][ring],high=closed?1.39:[.46,.78,1.02][ring];
    for(let k=0;k<count;k++){
      let v=a+k*tau/count+ring*.39+.034*Math.sin(k*13),dx=Math.cos(v),dz=Math.sin(v);
      grid(bud,5,4,(u,t)=>{
        let q=2*u-1,sw=Math.pow(Math.max(0,Math.sin(Math.PI*t)),.67);
        let d=scale*(.073+reach*(closed?sw*.92+.04*t:t+.13*sw)+(ring*.031)*sw-.087*q*q*sw);
        let w=q*scale*sw*(closed?.15:[.36,.313,.231][ring]);
        let h=base+scale*(high*(t-.21*sw)+(.108*q*q+.06)*sw+.052*t*Math.sin(3*k+a));
        let color=C(0xec788c).lerp(C(ring===2?0xffdbb0:0xfff4ef),Math.min(1,t*2.55)).lerp(C(closed?0xdf386a:0xf5568a),t**3*.92+.068*q*q);
        vertex(bud,dx*d-dz*w,h,dz*d+dx*w,color);
      });
    }
  }
  if(closed)return;
  grid(bud,3,12,(u,t,i,j)=>{const d=scale*[.093,.151,.181,0][j];vertex(bud,d*Math.cos(tau*u),base+scale*[.18,.44,.51,.54][j],d*Math.sin(tau*u),C(j===3?0xc7a535:0xffce43))});
  for(let i=0;i<19;i++){
    let v=i*tau/19,dx=Math.cos(v)*scale,dz=Math.sin(v)*scale;
    grid(bud,2,3,(u,t,i,j)=>{let d=[.125,.237,.242][j],w=[.012,.033,.006][j];vertex(bud,dx*d+scale*w*Math.sin(u*tau),base+scale*(.17+t*(.38+.054*Math.cos(v*7))),dz*d+scale*w*Math.cos(u*tau),C(j?0xffdc42:0xef8926))});
  }
 }
 const leaf47={p:[],c:[],i:[]},bud47={p:[],c:[],i:[]};
 function bloom47(parent){
   for(const b of [leaf47,bud47]){
    const g=new T.BufferGeometry();for(const [k,arr] of [['position',b.p],['color',b.c]])g.setAttribute(k,new T.Float32BufferAttribute(arr,3));g.setIndex(b.i);g.computeVertexNormals();
    const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.74,emissive:b===bud47?0x361118:0x001308}));
    o.name=b===bud47?'重瓣粉蓮':'青荷葉';parent.add(o);
   }
 }
 for(let [x,z,k] of [[50.1,35.2,1],[52.78,36.66,.78],[55.74,36.73,.63],[49.2,33.2,.81],[58.1,36.8,.99],[60.1,34.6,1.16],[61.9,32,.74],[53.2,24,.86],[59.6,25.4,.79]]){
   for(let i=0;i<8;i++){
     const a=i*2.4,d=.33+.68*S(),r=.15+.24*S();
     lotus47(leaf47,bud47,x+d*Math.sin(a),lakeY+.016+.017*S(),z+d*Math.cos(a),r,a,i===3&&k>.89?-1:0);
   }
   lotus47(null,bud47,x,lakeY+.019,z,.43*k,x,1);
 }
 bloom47(g);const pad=m(0x236c62);
 for(const [x,z] of [[49.5,30],[51.1,31.5],[54.6,23.9],[59.5,28.95],[59,32.4],[56.57,34.37]]){
  box(verm,x,lakeY+.037,z,.46,.084,.46,.35);
  box(paper,x,lakeY+.22,z,.292,.35,.292,.35);box(mats.brass,x,lakeY+.4,z,.318,.022,.318,.35);
 }
 for(let j=0;j<22;j++){
  const a=.1+j*2.4,d=shore(a)+.19;
  if(Math.sin(a)>.87)continue;
  const x=55+Math.cos(a)*d,z=30+Math.sin(a)*d;
  for(let k=-3;k<=3;k++){
   const t=a+k*1.39;
   rod(pad,[x,lakeY-.12,z],[x+.3*Math.cos(t),lakeY+.27+S()*.58,z+.3*Math.sin(t)],.047,.004);
  }
 }
 // The star deck, shrine, valley and tied stone.
 for(let j=0;j<3;j++){
   const ring=obj(new T.TorusGeometry(1.04-j*.101,.036,6,48),j===1?aqua:mats.brass,64.3,yobs+1.75,-30.1);
   ring.rotation.set(.47+j*.66,.38,j*.34);
 }
 cylinder(mats.ink,64.3,yobs+.65,-30.1,.56,.43,.56,g,coneU);
 form(mats.moon,64.3,yobs+1.75,-30.1,.26,.26,.26);
 for(let j=0;j<24;j++){
   const a=j*TAU/24,k=j%3===0?.12:.049;
   form(mats.gold,62+3.62*Math.cos(a),yobs+.44,-30+2.85*Math.sin(a),k,.029,k,g,lowball);
 }
 // A wind corridor above the western footpath. The tags and cups move about their top knots.
 const chimes=[],windR=randMaker(7712);
 function framePoint(i,d){
   const t=i*1.78;
   return [-69.65+t*.61394+d*.78935,-15.164-t*.78935+d*.61394];
 }
 const windPosts=[];
 for(let j=0;j<8;j++){
   const [x,z]=framePoint(j,0),y=mH(x,z)+4.32+.13*Math.cos(j);
   const rail=(d,drop=0)=>{let [a,b]=framePoint(j,d);return [a,y+drop,b]};
   if(j%2===0||j===7)for(let s of [-1,1]){
     const d=s*2.63,[px,pz]=framePoint(j,d),low=mH(px,pz);
     if(s<0){
       rod(mats.teal,rail(-3.02,.187),rail(3.02,.187),.136);
       rod(mats.brass,rail(-3.09,.284),rail(3.09,.284),.047);
     }
     box(mats.wood,px,y-.137,pz,.508,.168,.52,-.662);
     cylinder(mats.ink,px,low+.68,pz,.205,.31,.205);
     cylinder(mats.brass,px,low+.851,pz,.214,.055,.214);
     form(mats.brass,...rail(s*3.023,.186),.145,.149,.144);
     windPosts.push([px,pz]);
     box(mats.stoneSide,px,low+.15,pz,.57,.62,.56,-.662);
     cylinder(mats.ink,px,low+.46,pz,.242,.12,.242);
     rod(verm,[px,low+.4,pz],[px,y+.18,pz],.158,.136);
     for(let Y of [low+.58,y-.42,y+.18])cylinder(mats.brass,px,Y,pz,.189,.087,.189);
     rod(mats.wood,rail(d,-.81),rail(d*.69),.081);
     const [lx,ly,lz]=rail(s*2.32,-.62);lantern(lx,ly,lz,.85);
     rod(mats.brass,rail(s*2.32),[lx,ly+.22,lz],.023);
   }
   rod(j%2===0?verm:mats.wood,rail(-2.89),rail(2.89),.094);
   for(let s of [-1,1]){
     if(j===7)continue;
     const [a,b]=framePoint(j+1,s*2.63);
     rod(mats.wood,rail(s*2.63,.115),[a,mH(...framePoint(j+1,0))+4.435+.13*Math.cos(j+1),b],.094);
   }
   for(let i=0;i<9;i++){
     const d=(i-4)*.479+(windR()-.5)*.13;
     const [x,y,z]=rail(d,-.02);
     chimes.push([x,y,z,.52+windR()*.65-.18*Math.abs(d),windR()*TAU,.81+.32*windR()]);
   }
 }
 const winds=[];
 const bellColors=[0x18bdc9,0xff5578,0xffbc54,0x6b91fc,0x48debb,0xd46cfa,0xff7936];
 function windBatch(geo,mat,dy,shade=false,roll=false){
   const o=new T.InstancedMesh(geo,mat,chimes.length);o.name='風鈴廊・'+winds.length;
   o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   if(shade)chimes.forEach((b,i)=>o.setColorAt(i,C.setHex(bellColors[(i*5+Math.floor(i/9))%7]).convertSRGBToLinear()));
   g.add(o);winds.push([o,dy,roll]);
 }
 const bellPaint=alloy66(0xffffff,.58,.315,{side:T.DoubleSide});
 const silkTag=m(0xffffff,{side:T.DoubleSide});
 windBatch(new T.CylinderGeometry(.012,.012,1,4),mats.brass,0);
 windBatch(new T.SphereGeometry(.185,12,7,0,TAU,0,1.98),bellPaint,0,true);
 windBatch(new T.TorusGeometry(.171,.018,5,14).rotateX(Math.PI/2),mats.gold,-.073);
 windBatch(new T.SphereGeometry(.044,7,4),mats.warm,-.153);
 windBatch(new T.CylinderGeometry(.009,.009,.252,4),mats.brass,-.242);
 windBatch(new T.BoxGeometry(.136,.49,.012),silkTag,-.578,true,true);
 windBatch(new T.BoxGeometry(.14,.041,.014),mats.gold,-.728,false,true);
 windBatch(new T.OctahedronGeometry(.051),mats.moon,-.49,false,true);
 windBatch(new T.TorusGeometry(.136,.012,4,12).rotateX(Math.PI/2),mats.brass,.117);
 const windV=V(),windRot=new T.Quaternion(),windSize=V(),windP=V();
 function sway(t){
   const near=!lastEye||len(lastEye.x+64,lastEye.z+21)<49;
   for(const [o] of winds)o.visible=near;
   if(!near)return;
   chimes.forEach(([x,y,z,drop,phase,k],i)=>{
     const gain=chimes[i][6]??1;
     const pitch=gain*.064*Math.cos(t*1.8+phase),bend=gain>2?.285*Math.sin(t*3.22+phase):gain*(.108*Math.sin(t*1.73+phase)+.107*Math.sin(x*.73+t*1.8+z*.3));
     windRot.setFromEuler(eul.set(pitch,-.662,bend));
     for(let j=0;j<winds.length;j++){
       const [o,dy,roll]=winds[j];
       windV.set(0,j===0?-drop*.5:-drop+dy*k,0).applyQuaternion(windRot);
       windP.set(x,y,z).add(windV);
       windSize.set(k,j===0?drop:k,k);
       if(roll)Q.setFromEuler(eul.set(pitch*.9,-.662+.58*Math.sin(t*1.5+phase),bend));
       if(i===36&&j>1)windSize.multiplyScalar(.0001);mx.compose(windP,roll?Q:windRot,windSize);o.setMatrixAt(i,mx);
     }
   });
   for(const [o] of winds)o.instanceMatrix.needsUpdate=true;
 }
 let lastEye=null;

 const sy=mH(-85.55,-41.9);
 cap36(-85.55,sy+2.47,-41.9,1.74,1.24,.92);
 box(mats.stone,-85.55,sy+.15,-41.9,3.01,.54,2.11);
 box(verm,-85.55,sy+1.36,-42.2,2.22,2,.9);
 box(lacquer,-85.55,sy+1.42,-41.64,1.84,1.71,.16);
 for(let j of [-1,1]){
   box(verm,-85.55+j*1.12,sy+1.43,-41.15,.15,2.18,.15);
   lantern(-85.55+j*.86,sy+1.93,-40.85,.71);
   post(-81.6+j*1.99,-38.8,1.14,.71,'stone');
 }
 obj(new T.TorusGeometry(.38,.065,6,32),mats.gold,-85.55,sy+1.49,-41.49);
 for(const [x,z] of [[-53,-68],[-45,-68.9],[-38,-70.82],[-31.4,-72.7],[-22.2,-71.1]])post(x,z,1.19,.71,'stone');
 // Fitted architectural joinery and site-specific furniture.
 {
   const {brass:B,wood:W,woodLight:L,ink:I,stone:S,stoneSide:D,gold:G,teal:Tl}=mats;
   for(const mat of [W,L,verm,lacquer]){
    mat.roughness=.834;
    mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 beam49;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbeam49=(modelMatrix*vec4(position,1.)).xyz;');
     s.fragmentShader=flecks45+'varying vec3 beam49;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 cut=vec2(beam49.x+.84*beam49.z,beam49.y);
      float knot=fleck45(cut*3.01);
      float fibre=fleck45(cut*vec2(46.,2.08)+knot*1.91);
      diffuseColor.rgb*=.92+.16*(knot-.5)+.26*(fibre-.5)*(1.-smoothstep(.012,.074,length(fwidth(cut))));
     `);
    };
   }
   function ring49(m,x,y,z,r,b,horiz=false){
     const f=obj(new T.TorusGeometry(r,b,6,48),m,x,y,z);if(horiz)f.rotation.x=-Math.PI/2;return f
   }
   function bracket(x,y,z,w){
     for(let j=0;j<3;j++){
       const a=w*(.51+.26*j),b=w*(.46+.115*j);
       box(j===1?B:W,x,y+.11*j,z,a,.105,b);
       box(j===1?verm:Tl,x,y+.05+.11*j,z,b,.092,a);
     }
   }
   for(let j of [-1,1]){
     for(let [x,y,z,r] of [[2.8,entryY,90,.685],[2.15,by,bz,.364]]){
       if(z===bz)box(I,j*x,y+.624,z,.39,.28,.401);
       for(let t of [.59,.73,3.45,3.61])box(t>.7&&t<3.5?B:Tl,j*x,y+t,z,r+.086,.076,r+.106);
       bracket(j*x,y+3.622,z,1.17);
       box(Tl,j*x,y+2.061,z+r*.5+.018,r*.64,2.51,.071);
       for(let s of [-1,1]){
         box(B,j*x+s*r*.289,y+2.061,z+r*.5+.061,.021,2.51,.02);
         box(B,j*x,y+2.061+s*.967,z+r*.5+.066,.145,.145,.038).rotation.z=.785;
       }
       ring49(B,j*x,y+2.061,z+r*.5+.069,r*.23,.023);
     }
     for(let s of [-1,1]){
       bracket(-22+j*3.07,ty+4.021,78+s*2.1,1.25);
       rod(B,[-22+j*2.517,ty+3.691,78+s*1.806],[-22+j*2.517,ty+4.52,78+s*1.806],.021);
       box(I,-22+j*3.07,ty+.73,78+s*2.1,.412,.247,.412);
       box(B,-22+j*3.07,ty+.86,78+s*2.1,.426,.047,.426);
     }
     for(let i=0;i<8;i++){
       const x=-22+j*(1.21+i*.205);
       box(B,x,ty+4.21,80.13,.042,.41,.068);
       if(i%2===0)box(Tl,x+.099*j,ty+4.20,80.131,.14,.14,.084).rotation.z=.785;
     }
     box(W,-22+2*j,ty+3.99,80.13,1.79,.086,.138);
     box(Tl,-22+2.1*j,ty+.537,75.86,1.796,.378,.132);
     for(let k of [-1,1])box(W,-22+j*1.186,ty+2.35+k*1.421,75.86,.113,2.16,.13);
     box(W,60.35+.571*j,yobs+.30,-26.63,.097,1.51,.103);
     box(W,4.3+.52*j,raised(4.3,93,.544),92.91,.082,1.19,.092);
   }
   box(D,-22,ty+.034,81.026,3.41,.203,.758);
   box(S,-22,ty+.145,80.83,3.19,.115,.49);
   box(lacquer,-23.05,ty+.97,79.658,1.92,.069,.569);
   for(let j=0;j<4;j++){
     let x=-23.4+j*.347;
     cylinder(B,x,ty+1.012,79.7,.149,.035,.149);
     rod(mats.white,[x,ty+1.026,79.7],[x,ty+1.147,79.7],.069,.112);
     cylinder(W,x,ty+1.148,79.7,.085,.007,.085);
   }
   form(jade,-23.77,ty+1.17,79.652,.217,.184,.206,g,unitSphere);
   ring49(B,-23.77,ty+1.315,79.652,.151,.022);
   cylinder(B,-23.77,ty+1.338,79.652,.116,.023,.116);
   rod(jade,[-23.665,ty+1.154,79.652],[-23.452,ty+1.317,79.652],.076,.039);
   for(let j=0;j<16;j++){
     let a=j*TAU/16;
     for(const [Y,R] of [[2.578,.457],[2.925,.423]])
       form(B,R*Math.cos(a),by+Y,bz+R*Math.sin(a),.039,.045,.039,g,unitSphere);
     const r=2.36;
     rod(B,[62+r*Math.sin(a),yobs+.448,-30+r*Math.cos(a)],[62+(r-.22-(j%4===0?.36:0))*Math.sin(a),yobs+.448,-30+(r-.22-(j%4===0?.36:0))*Math.cos(a)],.018);
   }
   ring49(B,62,yobs+.441,-30,2.396,.028,true);
   ring49(Tl,62,yobs+.446,-30,1.59,.033,true);
   for(let j of [0,2,3,4,5]){
     const a=TAU*j/6,X=62+4*Math.cos(a),Z=-30+3*Math.sin(a);
     box(I,X,yobs+1.022,Z,.53,.107,.53);
     box(B,X,yobs+1.085,Z,.49,.044,.49);
     form(Tl,X,yobs+1.194,Z,.126,.143,.126);
   }
   const lens=(t,o=0)=>[61.51+1.03*t,yobs+1.98+.89*t+o,-29.24-1.6*t+.53*o];
   for(let t of [.036,.217,.774,.933])rod(t>.8?B:I,lens(t),lens(t+.039),.247+.083*t);
   rod(I,lens(-.155),lens(.01),.098);rod(B,lens(-.179),lens(-.129),.121);
   rod(mats.teal,lens(-.18),lens(-.19),.082);
   rod(I,lens(.44,.325),lens(.878,.325),.072);
   for(let t of [.54,.73])rod(B,lens(t),lens(t,.33),.043);
   for(let j of [-1,1]){
     let x=-85.55+.721*j;
     box(verm,x,sy+1.45,-41.524,.372,1.64,.086);
     for(let k of [-1,0,1])box(B,x+.116*k,sy+1.52,-41.464,.021,1.307,.033);
     for(let Y of [.76,1.14,1.91,2.16])box(W,x,sy+Y,-41.438,.411,.064,.082);
     bracket(-85.55+1.12*j,sy+1.99,-41.15,.68);
     box(D,-85.55+1.12*j,sy+.486,-41.15,.302,.31,.302);
     rod(B,[-85.55+j*.86,sy+2.112,-40.85],[-85.55+j*.86,sy+2.49,-40.85],.014);
     cylinder(B,-85.55+j*.429,sy+.863,-41.041,.162,.094,.162);
     form(paper,-85.55+j*.429,sy+.995,-41.041,.129,.126,.129,g,unitSphere);
   }
   form(G,-85.55,sy+1.49,-41.503,.243,.245,.053,g,unitSphere);
   form(lacquer,-85.484,sy+1.548,-41.458,.201,.204,.042,g,unitSphere);
   box(W,-85.55,sy+.6,-41.148,1.59,.36,.393);
   box(verm,-85.55,sy+.769,-41.101,1.719,.098,.521);
   box(S,-85.55,sy+.091,-40.552,1.941,.224,.578);
   box(D,-85.55,sy+.221,-40.774,1.719,.157,.433);
   for(let side of [-1,1]){
     const x=side*5.55,z=43.3,y=mH(x,z),color=side<0?verm:jade;
     for(let j of [-1,1]){
       bracket(x+j*1.91,y+2.76,z+1.08,.884);
       rod(B,[x+j*1.91,y+2.85,z+1.43],[x+j*1.91,y+3.28,z+1.43],.021);
       box(I,x+j*1.91,y+.152,z+1.08,.381,.619,.369);
       box(B,x+j*1.91,y+.477,z+1.08,.276,.043,.255);
     }
     for(let t of [.316,.49,.97,1.41,2.18,2.72,2.91])box(W,x,y+t,z-1.049,3.74,.061,.094);
     for(let t of [.859,1.76])box(L,x,y+t,z-.822,3.72,.115,.529);
     for(let j=-3;j<=3;j++){
       const a=x+j*.471;
       box(L,a,y+.514,z+1.067,.433,.965,.041);
       box(B,a,y+.519,z+1.101,.168,.168,.023).rotation.z=.785;
       box(color,a,y+.519,z+1.119,.112,.112,.024).rotation.z=.785;
       const h=.267+.081*(j*j%3);
       if(j%2)form(jade,a,y+.896+h*.52,z-.779,.174,h*.717,.166);
       else cylinder(j<0?L:W,a,y+.921+h*.5,z-.77,.19,h,.191);
       cylinder(B,a,y+.931+h,z-.78,.181,.043,.173);
       if((j+side)%3){
         cylinder(color,a,y+1.989,z-.77,.149,.361,.149);
         cylinder(B,a,y+2.169,z-.77,.152,.052,.152);
       }
       box(B,x+j*.49,y+2.558,z+1.274,.42,.035,.017);
     }
     for(let k of [.19,.893])box(lacquer,x,y+k,z+1.124,3.737,.092,.085);
     for(let k=-1;k<=1;k++){
       let a=x+1.08*k;
       ring49(B,a,y+1.244,z+.72,.427,.026,true);
       if(side<0)for(let j=0;j<5;j++){
         const X=a+.25*Math.cos(j*1.257),Z=z+.72+.25*Math.sin(j*1.257);
         cylinder(B,X,y+1.371,Z,.128,.042,.128);
         for(let t=0;t<5;t++)form(L,X+.058*Math.sin(t*1.257),y+1.395,Z+.058*Math.cos(t*1.257),.035,.013,.038,g,lowball);
       }
     }
   }
 }
 // 影之岩. Keep the trail through the two halves clear, including the original trigger at 40,-68.
 const sealGroup=new T.Group();sealGroup.position.set(40,8,-68);sealGroup.rotation.y=.92;sealGroup.name='影之岩・蝕月';g.add(sealGroup);
 const inkRock=m(0x08091c),band=m(0x18203a),blueRim=m(0x253264),goldLine=m(0xf5a94a,{emissive:0xfb7522,emissiveIntensity:.42});
 const magic=m(0x53e0ff,{emissive:0x2cc5ff,emissiveIntensity:1.06});
 const basaltSeed=randMaker(4242);
 const rockMark=(a,b)=>[40+a*Math.cos(.92)+b*Math.sin(.92),-68-a*Math.sin(.92)+b*Math.cos(.92)];
 // Local coordinates keep the mineral body continuous around corners and
 // avoid texture seams. Two projections have different dominant axes.
 const basaltMat=new T.MeshStandardMaterial({roughness:.64,metalness:.077,vertexColors:true});
 basaltMat.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 stratum;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstratum=position;');
   q.fragmentShader=flecks45+'varying vec3 stratum;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p=stratum;
     vec2 a=vec2(.87*p.x-.53*p.z+.21*p.y,.49*p.y+.24*p.z+.096*p.x);
     vec2 b=vec2(.69*p.x+.95*p.z-.31*p.y,.45*p.y-.44*p.x+.084*p.z);
     float mass=fleck45(a*.85+fleck45(b*.4)*.68);
     float fold=abs(fleck45(b*1.83+mass*.64)-.48);
     float clast=fleck45(a*3.13+fold*1.32);
     float dust=fleck45(b*9.3+.75*clast+.93*fold);
     float fine=fleck45(vec2(a.x+.26*b.x,b.y)*31.+.47*dust);
     float scale67=length(fwidth(p));
     float near67=1.-smoothstep(.015,.095,scale67);
     float wall=.45*mass+.24*clast+.21*dust+.1*mix(.5,fine,near67);
     float flake=smoothstep(.48,.565,wall)*.5+smoothstep(.425,.448,wall)*.27+.23*wall;
     float bent=fleck45(a*vec2(.69,1.26)+mass*.64+clast*.108+.025*dust);
     float dike=abs(bent-.486);
     float line=(1.-smoothstep(.0008,.007+min(.015,.46*fwidth(bent)),dike))*(1.-smoothstep(.12,.4,scale67));
     float islands=smoothstep(.31,.75,clast*.7+.48*fold);
     float hair=(1.-smoothstep(.002,.015,abs(fold-.039*mass)))*smoothstep(.58,.83,dust)*near67;
     float glow=exp(-.68*abs(abs(p.x)-2.12)-.36*abs(p.y-6.64)-.26*abs(p.z));
     float fissure=1.-smoothstep(.002,.051,dike);
     float bright=smoothstep(.53,.75,wall);
     float grain67=(fine-.5)*near67;
     diffuseColor.rgb*=vec3(.78,.79,.9)*(.38+.68*flake+.55*wall+.34*grain67);
     diffuseColor.rgb+=vec3(.047,.035,.052)*(bright+.7*hair);
     diffuseColor.rgb*=1.-.67*fissure*islands;
     diffuseColor.rgb+=vec3(.009,.085,.28)*glow*(.38+.87*flake);
     float cut67=wall*.25+.042*grain67+.036*flake-.056*fissure;
     float silver67=(line*islands+.26*hair)*(.08+.68*smoothstep(.3,.72,dust));
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=clamp(.865-.38*flake-.18*silver67,.32,.91);
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 ex=dFdx(-vViewPosition),ey=dFdy(-vViewPosition);
      vec3 Sx=cross(ey,normal),Sy=cross(normal,ex);
      float area=dot(ex,Sx);
      vec3 grainNormal=dFdx(cut67)*Sx+dFdy(cut67)*Sy;
      normal=normalize(normal-.062*sign(area)*grainNormal/max(1e-7,abs(area)));
      float edge67=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      totalEmissiveRadiance+=vec3(.068,.155,.47)*edge67*(glow*3.7+.22)*(.54+.78*wall);
      totalEmissiveRadiance+=mix(vec3(.39,.217,.085),vec3(.11,.58,1.),
        smoothstep(.05,.27,glow))*silver67*(.35+glow*3.4);
    `);
 };
 const jointP=[],jointC=[],jointI=[];
 // Locate the cord ferrules on the actual carved faces in local coordinates.
 function pin67(side,outer){
   const ray=new T.Ray(V(),V(0,0,-1)),a=V(),b=V(),c=V(),hit=V();
   for(let step=0;step<12;step++){
     const x=side*(outer?8.05-step*.18:3.19+step*.16),y=outer?4.66-step*.094:7.82;
     ray.origin.set(x,y,12);let z=-Infinity;
     for(let i=0;i<jointI.length;i+=3){
       a.fromArray(jointP,3*jointI[i]);
       b.fromArray(jointP,3*jointI[i+1]);
       c.fromArray(jointP,3*jointI[i+2]);
       if(ray.intersectTriangle(a,b,c,false,hit))z=Math.max(z,hit.z);
     }
     if(z<-.95)continue;
     rod(band,[x,y,z-.52],[x,y,z+.114],.269,.23,sealGroup);
     rod(mats.brass,[x,y,z+.103],[x,y,z+.17],.21,.18,sealGroup);
     form(mats.gold,x,y,z+.17,.12,.12,.11,sealGroup,unitSphere);
     return [x,y,z+.20];
   }
   return null;
 }
 function spire(x,z,r,H,lean,yaw,n){
  const [wx,wz]=rockMark(x,z),Y=mH(wx,wz)-8;
  const p=[],c=[],base=[];
  for(let k=0;k<n;k++)base.push(1+basaltSeed()*.17);
  for(let [j,[t,s]] of [[-1.7/H,1.29],[.11,1.1],[.45,.93],[.75,.82],[.94,.73],[1,.43]].entries()){
   for(let k=0;k<n;k++){
     let a=k*TAU/n+yaw+.027*j,w=base[k]*s*r;
     const xx=x+w*Math.cos(a)+lean*t*t,zz=z+w*Math.sin(a)*.84,yy=Y+H*t+w*Math.cos(a+.64)*.27+basaltSeed()*.22;
     p.push(xx,yy,zz);
     const v=.39+.24*Math.sin(a*3+.4)+.28*t+.11*basaltSeed();
     c.push((.018+.055*v)*(j===5?2:1),.014+.067*v,.047+.183*v+(j===5?.115:0));

   }
  }

  // Break up the columns with sloping shoulders, scooped flanks and worn edges.
  // Retain the seeded layout. The inner edge never advances on the path.
  const start=jointP.length/3,steps=r>1.34?[.061,.17,.52,.93]:[.075,.46,.92];
  const rows=[0,.51,1,1.37,1.68,2,2.18,2.64,3,3.33,3.78,4,4.28,4.86,5];
  const ring=n*steps.length;
  const phase=1.74*x+z*.33,hand=Math.sign(x);
  for(const row of rows){
   const j=Math.min(4,Math.floor(row)),t=row-j;
   for(let k=0;k<n;k++)for(const h of steps){
     const i=3*(j*n+k),b=3*(j*n+(k+1)%n);
     const read=(m,d)=>mix(mix(m[i+d],m[b+d],h),mix(m[i+3*n+d],m[b+3*n+d],h),t);
     const a=(k+h)*TAU/n+yaw;
     const groove=Math.sin(a*2+phase+row*.69)*.59+Math.cos(a*5-row*.46+phase)*.41;
     const cut=.12*Math.sin(row*2.7+phase+1.5*groove)+.17*groove-.15*Math.max(0,Math.cos(3*a+phase+row*2.7))**3;
     const xx=read(p,0),yy=read(p,1),zz=read(p,2);
     const u=1+cut*(row>4?.74:.88);
     const tilt=Math.sin(a+phase)*.34+.28*groove;
     jointP.push(hand*Math.max(Math.min(Math.abs(xx),2.65),hand*(x+(xx-x)*u)),yy+r*tilt*Math.min(1,(row+.5)*.54),z+(zz-z)*u);
     const lit=(.86+.27*groove+.39*cut)*(.6+.4*smooth(-.18,1.37,yy-Y));
     jointC.push(read(c,0)*lit,read(c,1)*lit,read(c,2)*lit);
   }
  }
  for(let j=1;j<rows.length;j++)for(let k=0;k<ring;k++){
    const i=start+j*ring+k,b=start+j*ring+(k+1)%ring;
    jointI.push(i-ring,i,b,b,b-ring,i-ring);
  }
  const top=start+(rows.length-1)*ring,center=top+ring;
  jointP.push(x+lean,Y+H+.14*r,z);jointC.push(.15,.14,.34);
  for(let k=0;k<ring;k++)jointI.push(center,top+(k+1)%ring,top+k);
 }
 for(let s of [-1,1]){
   spire(s*5.05,-.66,2.25,s<0?13.7:11.65,-s*1.64,.27,8);
   spire(s*6.42,-2.14,1.79,s<0?9.9:12.3,s*.88,.52,7);
   spire(s*4.64,1.44,1.48,6.83+s,-s*.96,.86,6);
   for(let k=0;k<15;k++){
    let x=5.1+basaltSeed()*5.25,z=basaltSeed()*6.6-3.6;
    spire(s*x,z,.59+.79*basaltSeed(),1.6+(10.8-x)*(.49+basaltSeed()*.65),s*basaltSeed()*.95,k,6);
   }
   // Lacquered votive posts and paired braided cords.
   for(let j=0;j<3;j++){
     let x=s*(3.61+j*1.18),z=4.21-j*1.35;
     let floor=mH(...rockMark(x,z))-8,H=2.26+.67*j;
     cylinder(band,x,floor+.21,z,.52,.77,.52,sealGroup,coneU);
     box(inkRock,x,floor+H/2,z,.37,H,.37,0,sealGroup);
     for(let u of [.38,.58,H-.48,H-.16])box(mats.brass,x,floor+u,z,.44,.08,.44,0,sealGroup);
     box(blueRim,x,floor+H,z,.69,.19,.69,0,sealGroup);
     lantern(x,floor+H+.43,z,1.22,sealGroup);
   }
   const inner=pin67(s,false),outer=pin67(s,true);
   if(!inner||!outer)continue;
   const [x0,y0,z0]=inner,[x1,y1,z1]=outer;
   for(let d of [0,.096]){
     const pts=[];for(let k=0;k<=16;k++){const t=k/16;const bow=Math.sin(Math.PI*t);
       pts.push([mix(x0,x1,t),mix(y0,y1,t)-1.51*bow+d-.048,mix(z0,z1,t)+bow*2.8]);}
     branchTube(pts,.055,.045,mats.brass,sealGroup,6);
     if(!d)for(let k=2;k<16;k+=2){
       const [x,y,z]=pts[k],h=.42+basaltSeed()*.75;
       let q=box(k%4?verm:mats.white,x,y-h/2,z,.141,h,.032,0,sealGroup);q.rotation.z=s*.115;
       box(goldLine,x+s*.05,y-h+.057,z+.024,.149,.065,.042,0,sealGroup);
     }
   }
 }
 const basaltGeo=new T.BufferGeometry();
 basaltGeo.setAttribute('position',new T.Float32BufferAttribute(jointP,3));
 basaltGeo.setAttribute('color',new T.Float32BufferAttribute(jointC,3));
 basaltGeo.setIndex(jointI);basaltGeo.computeVertexNormals();
 const pillars67=obj(basaltGeo,basaltMat,0,0,0,sealGroup);
 pillars67.castShadow=true;pillars67.name='影之岩・月痕玄岩';
 function halo(r,w,mat,x,y,z,rot=0){
   const o=obj(new T.TorusGeometry(r,w,6,80),mat,x,y,z,sealGroup);o.rotation.x=rot;return o;
 }
 cylinder(inkRock,0,-.32,0,3.52,.82,3.52,sealGroup,new T.CylinderGeometry(1,1,1,48));
 cylinder(band,0,.114,0,3.22,.096,3.22,sealGroup,new T.CylinderGeometry(1,1,1,48));
 for(let R of [1.16,1.28,2.84,3.04])halo(R,.026,R===2.84?magic:mats.brass,0,.172,0,Math.PI/2);
 for(let k=0;k<32;k++){
   const a=k*TAU/32,w=k%4?.042:.123;
   box(k%4?mats.brass:magic,2.49*Math.sin(a),.174,2.49*Math.cos(a),w,.018,k%4?.28:.48,a,sealGroup);
 }
 for(let j=0;j<12;j++){
   const a=j*Math.PI/6;
   const x=2.08*Math.sin(a),z=2.08*Math.cos(a);
   const diamond=box(j%3?mats.brass:magic,x,.184,z,.32,.024,.32,a+.785,sealGroup);
   box(inkRock,x,.201,z,.21,.017,.21,a+.785,sealGroup);
 }
 const orbY=6.64,resonance={value:0};
 for(let r of [2.02,2.36,2.48])halo(r,r===2.02?.065:.041,r===2.02?magic:mats.brass,0,orbY,0);
 for(let j=0;j<48;j++){
   let a=j*TAU/48,r=j%6?2.58:2.83;
   let mesh=form(j%6?goldLine:magic,r*Math.cos(a),orbY+r*Math.sin(a),0,.055,j%6?.1:.32,.074,sealGroup,lowball);
   mesh.rotation.z=a-Math.PI/2;
 }
 // The occulting sphere and emissive crescent have real depth on approach.
 const core=obj(new T.SphereGeometry(1.91,48,28),new T.ShaderMaterial({uniforms:{time:skyClock,power:resonance},vertexShader:`
 varying vec3 n,eye,local;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;eye=-p.xyz;local=position;gl_Position=projectionMatrix*p;}`,fragmentShader:`
 varying vec3 n,eye,local;uniform float time,power;
 void main(){
   float d=abs(dot(normalize(n),normalize(eye)));
   vec3 p=normalize(local);p.z=abs(p.z);
   float c=smoothstep(-.075,.04,dot(p,normalize(vec3(-.66,.41,-.59+power*1.83))));
   vec2 st=local.xy/1.91;
   float cut=length(st-vec2(.36,-.17));
   c=mix(smoothstep(.94,.975,cut),c,smoothstep(.01,.94,power));
   float dust=.5+.5*sin(7.*p.x-2.*p.z+3.*sin(p.y*2.1+time*.27)+4.*p.y);
   vec3 shadow=vec3(.039,.024,.168)+vec3(.22,.045,.49)*(dust*.155+pow(1.-d,2.));
   vec3 moon=mix(vec3(.08,.33,.85),vec3(.96,.93,1.),c*.46+dust*.27);
   gl_FragColor=vec4(shadow+moon*c+vec3(.24,.72,1.)*pow(1.-d,5.),1.);
 }`}),0,orbY,0,sealGroup);
 core.name='影之岩・蝕月核心';
 const aura=obj(new T.PlaneGeometry(9,9),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:skyClock},vertexShader:`varying vec2 pt;void main(){pt=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec2 pt;uniform float time;void main(){float r=length(pt);float v=exp(-abs(r-2.09)*2.55);gl_FragColor=vec4(.175,.477,1.,v*(.85+.14*sin(time*1.6)));}`}),0,orbY,.1,sealGroup);
 const sparks=[];
 for(let i=0;i<72;i++){let a=basaltSeed()*TAU,r=.45+2.31*basaltSeed();sparks.push(r*Math.cos(a),basaltSeed()*5.6,r*Math.sin(a));}
 const starDust=new T.BufferGeometry();starDust.setAttribute('position',new T.Float32BufferAttribute(sparks,3));
 const specks=new T.Points(starDust,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:skyClock},vertexShader:`
 uniform float time;varying float a;void main(){vec3 p=position;p.y=mod(p.y+time*.46,5.6);p.x+=sin(time+p.y)*.13;a=sin(p.y*.56);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(114./max(1.,-v.z),2.,26.);}`,fragmentShader:`
 varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.34,.84,1.,a*(exp(-14.*d*d)*.45+exp(-135.*d*d)));}`}));sealGroup.add(specks);

 // Single batched soft halo pass.
 const emits=[];g.updateMatrixWorld(true);
 g.traverse(o=>{if(o.material===mats.warm||o.material===aqua||o.material===paper&&o.geometry===unitBox&&o.scale.x<.4)emits.push(...o.getWorldPosition(V()).toArray())});
 const halos=new T.BufferGeometry();halos.setAttribute('position',new T.Float32BufferAttribute(emits,3));
 g.add(new T.Points(halos,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.z+=.32;gl_Position=projectionMatrix*p;gl_PointSize=clamp(850./max(1.,-p.z),2.,194.);}`,fragmentShader:`
 void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);gl_FragColor=vec4(1.,.49,.16,.48*exp(-23.*d));}`})));
 // Distant wooded shoulders. Tie roots to exact outer ring vertices, with gaps for the northern view.
 const ridgeR=randMaker(2572),forestRim=[];
 for(let k=0;k<ringCount;k+=2){
   const j=1+Math.floor(ridgeR()*8),i=(k*(layers+1)+j)*3;
   const x=rimP[i],y=rimP[i+1],z=rimP[i+2];
   if(z<-92&&Math.abs(x)<57||Math.cos(k*.087)+Math.cos(k*.211)+ridgeR()*1.4<.36||Math.abs(x)<8&&z>90)continue;
   const w=.71+ridgeR()*.75;
   forestRim.push([x,y,z,w,k,j]);
 }
 for(let [x,z] of [[-97,80],[-93,74],[-87,70],[-94,37],[-94,36],[-97,19],[-95,13],[-98,-7],[-95,-64],[-88,-68],[-87,-74],[-80,-81],[-72,-84],[-69,-89],[-68,-93],[-55,-92],[-33,-90],[33,-86],[54,-90],[57,-85],[70,-87],[89,-76],[81,-69],[92,-32],[96,-25],[94,-24],[93,-10],[95,10],[92,19],[92,24],[98,41],[96,48],[93,48],[94,67],[96,69],[88,85],[63,94],[71,92],[56,91],[44,94],[4,97],[-17,96],[-19,93],[-42,95],[-51,94],[-79,91]]){
   if(pathAt(x,-z)>2.5)forestRim.push([x,mH(x,z),z,.85+ridgeR()*.62]);
 }
 const rimTrunk=new T.CylinderGeometry(.089,.316,3.81,10);
 const crowns=[],trunkInk=m(0x281b32),leafR45=randMaker(2198);
 for(const [x,y,z,w,k,j] of forestRim){
   // Interpolate adjacent outer-ring triangles, including the wraparound edge.
   const outerBed=(X,Z)=>{
     for(let u=k-2;u<=k+1;u++)for(let v=j-1;v<=j+1;v++){
       const start=6*(((u+ringCount)%ringCount)*layers+v-1);
       for(let m=start;m<start+6;m+=3){
         const a=rimI[m]*3,b=rimI[m+1]*3,c=rimI[m+2]*3;
         const dx=X-rimP[a],dz=Z-rimP[a+2],bx=rimP[b]-rimP[a],bz=rimP[b+2]-rimP[a+2],cx=rimP[c]-rimP[a],cz=rimP[c+2]-rimP[a+2],det=bx*cz-bz*cx;
         if(Math.abs(det)<1e-8)continue;
         const l=(dx*cz-dz*cx)/det,h=(dz*bx-dx*bz)/det;
         if(l>=-.0001&&h>=-.0001&&l+h<=1.0001)return (1-l-h)*rimP[a+1]+l*rimP[b+1]+h*rimP[c+1];
       }
     }
     return y-.08;
   };
   rootFlare(x,z,.31*w,trunkInk,z,true,k===undefined?mH:outerBed);
   form(trunkInk,x,y+1.19*w,z,w,w,w,g,rimTrunk);
   for(let j=0;j<5;j++){
     const a=j*2.4+x,t=(.99-j*.14)*w,u=1.25*w;
     const dx45=x+t*Math.cos(a),dz45=z+t*Math.sin(a),yy45=y+(2.6+j*.46)*w;
     for(let b=0;b<10;b++){
       const f=b*2.39996+j,alt=(b+.5)*.2-1,r=.62*Math.sqrt(1-alt*alt);
       const light=.094*j+.068*alt+.043*leafR45(),size=w*(.74+.29*leafR45());
       crowns.push([dx45+u*r*Math.sin(f),yy45+u*alt*.77,dz45+u*r*Math.cos(f),size,size*.89,f,
         .042+.12*light,.132+.55*light,.196+.45*light]);
     }
     for(let i=0;i<12;i++){
       const az=i*2.4+j,X=x+t*Math.cos(a)+Math.cos(az)*u*(1.1-j*.106),Z=z+t*Math.sin(a)+Math.sin(az)*u*(1.1-j*.106);
       const value=.08*j+.075*ridgeR();
       crowns.push([X,y+(2.7+j*.48)*w+.53*w*Math.sin(az*4.),Z,w*.74,w*.71,az,.041+.12*value,.175+.68*value,.244+.55*value]);
     }
   }
 }
 groveBatches(crowns,'雲海・山林');
 // Stone inscription and hand-cut landing at the start of the ascending trail.
 const markerX=3.65,markerZ=6.3,baseHeight=mH(...rockMark(markerX,markerZ))-8;
 box(inkRock,markerX,baseHeight+.24,markerZ,1.76,.79,.95,0,sealGroup);
 box(band,markerX,baseHeight+.57,markerZ,1.83,.14,1.03,0,sealGroup);
 box(inkRock,markerX,baseHeight+1.79,markerZ,1.16,2.48,.57,0,sealGroup);
 box(blueRim,markerX,baseHeight+3.03,markerZ,1.37,.17,.74,0,sealGroup);
 for(let side of [-1,1])box(mats.brass,markerX+side*.49,baseHeight+1.78,markerZ+.296,.027,2.11,.033,0,sealGroup);
 const glyphs=document.createElement('canvas');glyphs.width=192;glyphs.height=512;
 // Three original seal glyphs. Draw once so the carving never depends on installed fonts.
 const brush=glyphs.getContext('2d');
 const runes67=[
   'M-51 -39 Q-44 6 0 14 Q44 6 51 -39 Q32 -8 0 -9 Q-32 -8 -51 -39Z M0 -59 L11 -39 0 -24 -11 -39Z M-6 9 L-5 42 0 60 6 44 6 9Z M-37 16 L-12 29 -36 38 -26 29Z M37 16 L12 29 36 38 26 29Z',
   'M0 -64 L9 -43 0 -20 -9 -43Z M-60 -21 L-41 -18 -13 -38 -17 -26 -38 -7Z M60 -21 L41 -18 13 -38 17 -26 38 -7Z M-51 4 Q0 -49 51 4 Q0 57 -51 4Z M-36 4 Q0 37 36 4 Q0 -29 -36 4Z M0 -10 L11 4 0 18 -11 4Z M-34 26 L0 43 34 26 0 61Z',
   'M0 -63 L35 -25 24 -11 0 -47 -24 -11 -35 -25Z M0 -31 L11 -12 0 4 -11 -12Z M-57 -18 L-43 -8 -42 14 -16 -8 -13 4 -52 43Z M57 -18 L43 -8 42 14 16 -8 13 4 52 43Z M0 8 L34 44 14 41 0 25 -14 41 -34 44Z M0 38 L10 50 0 65 -10 50Z'
 ];
 runes67.forEach((shape,i)=>{
   brush.save();brush.translate(96,91+i*165);
   const gold=brush.createLinearGradient(0,-62,0,63);
   gold.addColorStop(0,'#ffedbc');gold.addColorStop(.55,'#ffda80');gold.addColorStop(1,'#e7a451');
   brush.fillStyle=gold;brush.shadowColor='#efac4977';brush.shadowBlur=7;
   brush.fill(new Path2D(shape),'evenodd');brush.restore();
 });
 const tablet=new T.CanvasTexture(glyphs);tablet.encoding=T.sRGBEncoding;
 obj(new T.PlaneGeometry(.84,2.19),new T.MeshBasicMaterial({map:tablet,transparent:true,depthWrite:false}),markerX,baseHeight+1.79,markerZ+.309,sealGroup);
 halo(.84,.031,magic,0,.203,0,Math.PI/2);
 const coreGlow=obj(new T.PlaneGeometry(5.68,5.68).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{t:skyClock,power:resonance},vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float t,power;void main(){float d=length(p),a=atan(p.y,p.x);
 float u=pow(.5+.5*cos(a*8.-t*.33),3.);
 float ring=exp(-16.*abs(d-.98-.55*u));
 gl_FragColor=vec4(.094,.64,1.,(.1+power*.89)*(ring+exp(-d*d*.67)*.67));
 }`}),0,.21,0,sealGroup);
 // Heights match the exposed faces of the stair, plinth and deck in pavilion().
 let enterLake31=false;
 function ground31(x,z){
   // Match the two raised rings at the shadow altar, including the lamp and rabbit.
   if(Math.abs(x-40)<3.53&&Math.abs(z+68)<3.53){
     const r2=(x-40)**2+(z+68)**2;
     if(r2<=3.52**2)return Math.max(mH(x,z),r2<=3.22**2?8.162:8.09);
   }
   if(Math.abs(x-62)<4.45&&Math.abs(z+30)<5.1){
     // Polygon support planes for the 8-sided deck and its two ledges.
     const a=Math.abs(x-62),b=Math.abs(z+30);
     const oct=(w,d)=>Math.max(a/w,b/d)+(Math.SQRT2-1)*Math.min(a/w,b/d)<=1;
     if(oct(4.29,3.4))return 12.43;
     const step=z>=-27.155?Math.max(0,Math.floor((z+26.765)/.356)):-1;
     if(step>=0&&step<5&&a<=1.18+.06*step)return Math.max(mH(x,z),12.27-step*.17);
     if(oct(4.34,3.46))return 12.22;
     if(oct(4.4,3.5))return 12.16;
   }
   if(enterLake31&&len(x-55,z-30)<8.8)return Math.max(lakeY-.18,mH(x,z));
   const dx=Math.abs(x+22),dz=Math.abs(z-78);
   if(dx<=3.555&&dz<=2.66)return ty+.355;
   if(dx<=3.8&&dz<=2.875)return ty+.245;
   if(dx<=1.595&&z>80.875&&z<=81.075)return ty+.2025;
   if(dx<=1.705&&z>80.875&&z<=81.405)return ty+.1355;
   return ford49(x,z)?Math.max(mH(x,z),level49(x,z)+.09):mH(x,z);
 }
 function teaBlocked31(x,z){
   const dx=Math.abs(x+22),dz=Math.abs(z-78);
   if(dx>4||dz>3.2)return false;
   return (Math.abs(dx-3.07)<.28&&dz>.8&&dz<2.1)
       || (Math.abs(dx-3.07)<.49&&Math.abs(dz-2.1)<.49)
       || (dx<3.2&&Math.abs(z-75.91)<.25)
       || (dx<2.09&&Math.abs(z-76.28)<.585)
       || (Math.abs(x+23.36)<1.665&&Math.abs(z-79.67)<.585)
       || (Math.abs(x+19.98)<.81&&Math.abs(z-77.1)<1.275)
       || len(x+23.05,z-78.54)<.52;
 }
 function canWalk(x,z){
   if(brook(x,z)<-.51&&!ford49(x,z))return false;
   if(windPosts.some(([a,b])=>len(x-a,z-b)<.27))return false;
   if(Math.abs(Math.abs(x)-5.55)<2.11&&Math.abs(z-43.3)<1.36)return false;
   if(Math.abs(x+85.55)<1.36&&Math.abs(z+41.9)<1.04)return false;
   if(Math.abs(Math.abs(x)-2.8)<.51&&Math.abs(z-90)<.54)return false;
   if(teaBlocked31(x,z))return false;
   const rx=(x-40)*Math.cos(.92)-(z+68)*Math.sin(.92),rz=(x-40)*Math.sin(.92)+(z+68)*Math.cos(.92);
   if(Math.abs(rx-markerX)<.96&&Math.abs(rz-markerZ)<.61)return false;
   if(Math.abs(rx)>2.66&&Math.abs(rx)<9.5&&Math.abs(rz)<3.05)return false;
   if(len(x-62,z+30)<.91||len(x-63.48,z+28.48)<.52||len(x-64.3,z+30.1)<.72)return false;
   if(Math.abs(x-60.35)<.82&&Math.abs(z+26.6)<.28)return false;
   return x>=-96&&x<=96&&z>=-92.85&&z<=97.5&&(enterLake31||len(x-55,z-30)>7.96)&&len(x,z)>2.96;}
 function update(t,_dt,camera,renderer){
   if(camera){
     camera.updateMatrixWorld(true);
     resonance.value=1-smooth(1.5,10,camera.position.distanceTo(V(40,9.55,-68)));
     grassFrustum.setFromProjectionMatrix(grassProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
     grassEye48.value.copy(camera.position);syncFlowers(camera);
   }
   drift67(Math.min(.25,Math.max(0,_dt||0)));skyClock.value=t;cloudMat.uniforms.uTime.value=t; waterTime.value=t;
   fireflies.material.uniforms.t.value=t;
   spirit.rotation.y=.58+Math.sin(t*.42)*.17;

   lastEye=camera?.position;sway(t);if(camera)reflectLake(t,camera,renderer);returnMat.opacity=.52+.13*Math.sin(t*1.9);
 }

 // Bake only the static, opaque, untextured props into per-material neighborhood batches.
 // Sky/water, walkable surface, blossoms and movable actors keep their own geometry/updates.
 g.updateMatrixWorld(true);
 const movers=new Set([spirit,gong]), bundles=new Map();
 const pv=V(),nv=V(),normalMatrix=new T.Matrix3();
 const mayBatch=o=>!o.userData.cherry66&&!o.userData.foot66&&o.isMesh&&!o.isInstancedMesh&&o.geometry!==terrain&&o.material?.isMeshStandardMaterial&&!o.material.map&&!o.material.transparent&&!o.material.onBeforeCompile?.name?.includes('temple')&&!o.geometry.attributes.color;
 g.traverse(o=>{
  if(!mayBatch(o))return;
  for(let par=o;par&&par!==g;par=par.parent)if(movers.has(par))return;
  const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;if(!p||!n)return;
  o.geometry.computeBoundingBox();o.geometry.boundingBox.getCenter(pv).applyMatrix4(o.matrixWorld);
  const mat=o.material;
  const mineral=mat.userData.riverStone;
  const tint=mineral||mat!==dryBark&&mat.side===T.FrontSide&&!mat.emissive.getHex()&&mat.roughness===.87&&!mat.metalness;
  const key=(o.castShadow?'cast:':'noCast:')+(mineral?'streamStone':tint?'pigment':mat.uuid)+':'+Math.floor(pv.x/36)+':'+Math.floor(pv.z/36);
  const b=bundles.get(key)||{m:o.material,c:tint?[]:null,castShadow:o.castShadow,meshes:[],p:[],n:[],i:[]};bundles.set(key,b);
  b.meshes.push(o);normalMatrix.getNormalMatrix(o.matrixWorld);
  const st=b.p.length/3;
  for(let i=0;i<p.count;i++){
    pv.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);nv.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize();
    if(b.c)b.c.push(mat.color.r,mat.color.g,mat.color.b);b.p.push(pv.x,pv.y,pv.z);b.n.push(nv.x,nv.y,nv.z);
  }
  if(o.geometry.index)for(let i=0;i<o.geometry.index.count;i++)b.i.push(st+o.geometry.index.getX(i));
  else for(let i=0;i<p.count;i++)b.i.push(st+i);
 });
 const stoneBatch=patina(m(0xffffff));stoneBatch.vertexColors=true;
 const tinted=m(0xffffff,{vertexColors:true});for(const b of bundles.values()){
  if(b.meshes.length<2)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setIndex(b.i);geo.computeBoundingSphere();geo.computeBoundingBox();
  if(b.c){geo.setAttribute("color",new T.Float32BufferAttribute(b.c,3));b.m=b.m.userData.riverStone?stoneBatch:tinted;}
  b.meshes.forEach(o=>o.removeFromParent?o.removeFromParent():o.parent.remove(o));const batch=obj(geo,b.m,0,0,0);batch.name='批次化景物';batch.castShadow=b.castShadow;
 }
 update(0);
 return {water72,flight66,fishing66,crawl66,stepGrass32,setLake31(b){enterLake31=b;},setFullView31(on){haze31.value=on?0:1;scene.fog.density=.0092*haze31.value;},story:{gong,day,mirror,chimes,winds,moonLens48},spawn:[-1.45,6.48],lookAt:[-1.48,3.27],pitch:-.078,ground:ground31,bounds:[-96,96,-92.85,97.5],landmarks:names.filter((v,i)=>i>0||v.spot===new URLSearchParams(location.search).get('spot')),
   canWalk,paths:routes.map(p=>p.map(([x,n])=>W(x,n))),returnPoint:{x:3.7,z:92,label:'回天后山',radius:1.45}, northAxis:'-Z', update,
   cliffRail,shadowResponse:resonance,chimeCount:chimes.length,onContextRestored:reflectLake.reset,branchSites42:flowering.geometry.getAttribute('anchor'),openTree33,setBloom:(on)=>{openTree33(on?1:0);reflectLake.reset()}};
};
})(typeof window==='undefined'?globalThis:window);
