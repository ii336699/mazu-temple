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
 const spec=[['月見石階',0,-90,0],['月光茶亭',-22,-78,2],['祭典草原',0,-45,4],['花語坡',-55,-30,6],['鏡池',55,-30,2],['枯櫻之丘',0,0,14],['風鈴林',-62,25,6],['觀星台',62,30,12],['狐狸小徑',-82,38,4.8],['螢火谷',-35,70,-3],['影之岩',40,68,8],['月崖',0,92,16]];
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
 function pathAt(x,n){let d=1e9;for(const [a,b,w] of authoredSegments){let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(n-a[1])*dz)/(dx*dx+dz*dz));d=Math.min(d,len(x-a[0]-dx*t,n-a[1]-dz*t)-w)}return d}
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
 function h(x,z){
   const n=-z,base=baseH(x,z);
   // A soft trail corridor cuts and fills the same heightfield. Custom authored station
   // elevations keep walking grade reasonable without flattening the neighbouring slope.
   let d=1e9,sw=0,sy=0;
   for(const [a,b,dx,dn,f,ha,hb] of gradeSegments){
     const t=clamp(((x-a)*dx+(n-b)*dn)*f),q=len(x-a-dx*t,n-b-dn*t);
     if(q<5.8){
       const w=(1-smooth(0,5.8,q))**3;d=Math.min(d,q);sw+=w;sy+=w*mix(ha,hb,t);
     }
   }
   if(!sw)return base;
   let v=mix(sy/sw,base,smooth(.85,5.8,d));
   for(const {x:a,n:b,y} of profiles){const q=len(x-a,n-b);if(q<1.75)v=mix(y,v,smooth(.18,1.75,q));}
   return v;
 }
 const g=new T.Group();g.name='望月丘陵 / 月見石階至月崖';scene.add(g);
 scene.background=new T.Color(0x111a39);scene.fog=new T.FogExp2(0x222c50,.0077);
 const m=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.87,...extra});
 const materials={stone:m(0x73738d),stoneSide:m(0x616480),ink:m(0x272c47),rock:m(0x6f7596),rockLight:m(0x9b9bb1),bark:m(0x54445b),wood:m(0x705264),woodLight:m(0xa47771),teal:m(0x3d6f77),roof:m(0x3a4c69),tile:m(0x587a8a),white:m(0xcfc4b8),brass:m(0xd7a56b,{roughness:.58,metalness:.12}),gold:m(0xffbe78,{emissive:0xff9d45,emissiveIntensity:.64}),warm:m(0xffd4a1,{emissive:0xffb261,emissiveIntensity:.95}),moon:m(0xffedd1,{emissive:0xffdbc3,emissiveIntensity:.65})};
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
 const gridN=112,terrain=new T.PlaneGeometry(204,204,gridN,gridN);terrain.rotateX(-Math.PI/2);
 const P=terrain.attributes.position,colors=[],surface=[];
 const layGrass=new T.Color(),layEarth=new T.Color(.192,.165,.184),layCliff=new T.Color(.241,.25,.34);
 for(let i=0;i<P.count;i++){
   const x=P.getX(i),z=P.getZ(i),n=-z,y=h(x,z);P.setY(i,y);
   const edge=pathAt(x,n),dirt=1-smooth(-.48,1.48,edge+.36*Math.sin(z*1.19+x*.38)*Math.cos(x*.28-z*.61));
   const a=clamp(.5+.24*Math.sin(.12*x+.09*n)+.19*Math.cos(.27*n-.20*x)+.08*Math.sin(1.83*x-.88*n));
   const cliff=smooth(92.4,97.3,n);
   const wind=(.5+.5*Math.sin(x*.21-z*.15))*smooth(5,18,y);
   layGrass.setRGB(mix(.024,.079,a)+.035*wind,mix(.073,.157,a)+.019*wind,mix(.072,.159,a)+.054*wind);
   rgb.copy(layGrass).lerp(layEarth,dirt*.93).lerp(layCliff,cliff*.77);
   if(len(x-55,n+30)<11)rgb.lerp(new T.Color(.131,.201,.209),.4);
   const rootShade=Math.exp(-(x*x+z*z)*.09);rgb.multiplyScalar(1-.47*rootShade);
   colors.push(rgb.r,rgb.g,rgb.b);surface.push(dirt,y,0);
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.setAttribute('zoneDirt',new T.Float32BufferAttribute(surface,3));terrain.computeVertexNormals();
 const mH=(x,z)=>{
   const u=clamp((x+102)*gridN/204,0,gridN-.00001),v=clamp((z+102)*gridN/204,0,gridN-.00001);
   const a=Math.floor(u),b=Math.floor(v),f=u-a,t=v-b,g=gridN+1,i=b*g+a;
   const A=P.getY(i),B=P.getY(i+g),C=P.getY(i+g+1),D=P.getY(i+1);
   return f+t<1?A+(D-A)*f+(B-A)*t:C+(B-C)*(1-f)+(D-C)*(1-t);
 };
 let terrainMat=m(0xffffff,{vertexColors:true});terrainMat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 zoneDirt; varying vec3 vSurface; varying float vTrail;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSurface=position;vTrail=zoneDirt.x;');
   s.fragmentShader=`varying vec3 vSurface; varying float vTrail;
   float moonHash(vec2 p){return fract(sin(dot(p,vec2(41.12,71.83)))*2845.23);}
   float moonNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(moonHash(i),moonHash(i+vec2(1,0)),f.x),mix(moonHash(i+vec2(0,1)),moonHash(i+1.),f.x),f.y);}
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p=vSurface.xz;
     float detail=moonNoise(p*1.7)*.61+moonNoise(p*5.9)*.27+moonNoise(p*18.)*.12;
     float fade=1.-smoothstep(.08,.49,length(fwidth(p)));
     float clump=smoothstep(.22,.79,moonNoise(p*vec2(1.11,1.63)));
     float speck=smoothstep(.72,.92,moonNoise(p*23.))*fade;
     float tiny=smoothstep(.65,.83,moonNoise(p*8.))*(1.-smoothstep(.19,.48,length(fwidth(p))));
     diffuseColor.rgb *= .76+.45*detail+mix(clump*.16,tiny*.12,vTrail);
     diffuseColor.rgb += mix(vec3(.056,.095,.083)*speck,vec3(.104,.089,.089)*speck,vTrail);
     float tea=exp(-.020*dot(p-vec2(-22.,78.),p-vec2(-22.,78.)));
     float gate=exp(-.055*dot(p-vec2(0.,90.),p-vec2(0.,90.)));
     float clearing=exp(-.005*dot(p-vec2(0.,45.),p-vec2(0.,45.)));
     diffuseColor.rgb+=vec3(.092,.041,.015)*(tea*.84+gate*.46+clearing*.46);
   `);
 };
 obj(terrain,terrainMat,0,0,0).name='單一連續丘陵地形';
 scene.fog.color.set(0x283a58);scene.fog.density=.0087;
 const hemi=new T.HemisphereLight(0xb5ccff,0x4f3c63,.37);g.add(hemi);
 const moonlight=new T.DirectionalLight(0xa6c7ff,.45);moonlight.position.set(-24,66,-155);g.add(moonlight);
 const rim=new T.DirectionalLight(0xdeaaa3,.13);rim.position.set(73,30,32);g.add(rim);
 const mainSun=scene.getObjectByName('Preview Sun');
 if(mainSun){mainSun.color.set(0xa7c8ff);mainSun.intensity=1.13;mainSun.position.set(-23,61,-88);mainSun.shadow.normalBias=.036;}
 // Night remains permanent. Two ragged ribbons drift at different heights; these are
 // drawn into the sky dome, leaving the old sea-of-clouds effect behind the far hills.
 const skyGeo=new T.SphereGeometry(204,38,24),skyClock={value:0};
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{moonSkyClock:skyClock},vertexShader:`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 dir;
 uniform float moonSkyClock;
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
  float moonSep=length(d-normalize(vec3(-17.,46.,-176.)));
  float nearMoon=exp(-7.8*moonSep*moonSep);
  vec3 c=mix(vec3(.355,.408,.562),vec3(.075,.126,.300),smoothstep(-.035,.54,y));
  c=mix(c,vec3(.025,.043,.146),smoothstep(.28,.88,y));
  c+=nearMoon*vec3(.066,.069,.095)*(1.-smoothstep(.50,.9,y));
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
  float cloud=clamp(a*.92+b*.74+whisper*.31,0.,.86);
  vec3 tint=mix(vec3(.40,.42,.56),vec3(.71,.67,.79),nearMoon*.47+max(0.,a)*.23);
  c=mix(c,tint,cloud)+max(0.,a-b*.3)*nearMoon*vec3(.056,.043,.065);
  gl_FragColor=vec4(c,1.);
 }`});
 const sky=obj(skyGeo,skyMat,0,0,0);sky.name='月丘夜穹・月暈與流雲';sky.renderOrder=-20;sky.frustumCulled=false;
 // The celestial sphere follows the view origin but not its orientation. This fixes
 // stars and the moon to a single world heading and removes walking parallax.
 const skyOrigin=V();
 const pinCelestial=(object,offset)=>{object.onBeforeRender=(_r,_s,camera)=>{
   skyOrigin.setFromMatrixPosition(camera.matrixWorld);object.position.copy(skyOrigin).add(offset);
   object.updateMatrixWorld(true);
 };};
 pinCelestial(sky,V(0,0,0));
 const lunaMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
 varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 vUv; float crater(vec2 p,vec2 c,float r){return exp(-3.1*dot(p-c,p-c)/(r*r));}
 float ell(vec2 p,vec2 c,vec2 s){return 1.-smoothstep(.57,1.,length((p-c)/s));}
 void main(){
  vec2 p=(vUv-.5)*2.;float d=length(p);float disk=1.-smoothstep(.573,.590,d);float glow=exp(-9.*max(d-.56,0.))*.28*(1.-smoothstep(.8,1.,d));
  float q=crater(p,vec2(-.259,.26),.21)+crater(p,vec2(.20,-.24),.34)*.76+crater(p,vec2(.30,.25),.18)*.61+crater(p,vec2(-.33,-.209),.24)*.44;
  float rabbit=ell(p,vec2(.007,-.12),vec2(.196,.143))+.68*ell(p,vec2(.075,.018),vec2(.109,.112));
  vec2 pp=mat2(.96,.28,-.28,.96)*(p-vec2(.07,.19)); rabbit+=.69*ell(pp,vec2(-.001,.024),vec2(.047,.152))+.66*ell(pp,vec2(.081,.032),vec2(.041,.137));
  rabbit+=.83*ell(p,vec2(-.15,-.119),vec2(.066,.066));
  float mare=0.;
  for(int i=0;i<8;i++){float f=float(i);vec2 v=vec2(sin(f*13.993),cos(f*17.164))*.47;
   float r=.035+fract(sin(f*2.21+1.)*231.4)*.123;float dist=length(p-v);
   mare+=.33*crater(p,v,r)+.12*exp(-pow(abs((dist-r*.52)/(r*.18)),2.));
  }
  float freckles=.065*sin(p.x*103.+p.y*11.)*sin(p.y*124.-p.x*7.)+.032*sin(p.x*286.+p.y*107.)*sin(p.y*176.);
  vec3 gold=mix(vec3(1.,.963,.861),vec3(.74,.687,.747),clamp(.26*q+.25*rabbit+.19*mare+freckles,0.,.77));
  gold=mix(vec3(1.,.72,.58),gold,.71+.29*max(0.,1.-d*d));
  gl_FragColor=vec4(mix(vec3(.73,.66,.93),gold,disk),max(glow,disk));
 }`});
 const luna=obj(new T.PlaneGeometry(91,91),lunaMat,-17,46,-176);luna.renderOrder=-4;luna.frustumCulled=false;pinCelestial(luna,V(-17,46,-176));
 // Haze ribbons, their clouds leave exit and routes clear.
 const cloudMat=new T.ShaderMaterial({uniforms:{uTime:{value:0},tint:{value:new T.Color(0x74749d)},fade:{value:.64}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uTime;uniform vec3 tint;uniform float fade;varying vec2 vUv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(137.2,19.1)))*5276.71);}
 float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
 void main(){vec2 p=vUv-.5;float e=max(0.,1.-dot(p*p,vec2(4.05,4.08)));vec2 uv=vUv*vec2(8.,2.7)+vec2(uTime*.035,0.);
 float f=noise(uv)*.57+noise(uv*2.2)*.26+noise(uv*4.5)*.17;float a=smoothstep(.27,.67,f)*e*e*fade;gl_FragColor=vec4(mix(tint,tint+vec3(.12,.09,.13),f),a);}`});
 for(let j=0;j<7;j++){let cloud=obj(new T.PlaneGeometry(205,11+j%3*4),cloudMat,(j-3)*12,-4+j*2.5,-107-j*4);cloud.rotation.x=-.16;cloud.renderOrder=2;}
 // Silhouette comes from real distant hills, never a wall at the map edge. Bands are far enough off-map not to distort traversal.
 for(let k=0;k<3;k++){
   const p=[],ix=[],col=[0x344665,0x455373,0x5a6383][k],hill=m(col,{emissive:col,emissiveIntensity:.29,side:T.DoubleSide});
   for(let i=0;i<=72;i++){const x=(i-36)*6.1,z=-118-k*39+Math.sin(i*.16+k)*5;
     const y=4+k*4.2+7.5*Math.sin(i*.128+k*1.3)**2+6*Math.sin(i*.207-k)**2;
     p.push(x,-14,z,x,y,z);if(i){const j=i*2;ix.push(j-2,j,j-1,j,j+1,j-1);}
   }
   const d=new T.BufferGeometry();d.setAttribute('position',new T.Float32BufferAttribute(p,3));d.setIndex(ix);d.computeVertexNormals();obj(d,hill,0,0,0).name='遠方層丘 '+(k+1);
 }
 function polyRock(x,z,sx,sy,sz,mat=materials.rock,seed=0,dy=0){
   const gg=new T.IcosahedronGeometry(1,Math.max(sx,sy,sz)>1.12?1:0);
   const p=gg.attributes.position;for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),c=p.getZ(i),f=1+.105*Math.sin(a*6.7+b*9.4+seed)*Math.cos(c*7.2);p.setXYZ(i,a*f,b*f,c*f)}gg.computeVertexNormals();
   const o=form(mat,x,raised(x,z,dy+sy*.29),z,sx,sy,sz,g,gg);o.rotation.y=seed*.618;return o;
 }
 const mats=materials;
 // Hero cherry. Major forks are deliberately asymmetric; the open lower profile preserves the fixed moon beyond.
 const tree=new T.Group();tree.name='枯櫻之丘・老櫻';tree.position.y=mH(0,0);g.add(tree);
 const trR=randMaker(118209), tips=[];
 const dryBark=m(0x65536d,{roughness:.94}),litRidge=m(0x877284),splitBark=m(0x393043);
 dryBark.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 moonBarkPos;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmoonBarkPos=position;');
   q.fragmentShader='varying vec3 moonBarkPos;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 bp=moonBarkPos;float grain=(sin(bp.x*40.+bp.z*36.+bp.y*.8+sin(bp.y*1.31+bp.x*8.)*.52)*.5+.5);
     float finer=sin(bp.x*92.+bp.z*79.+bp.y*.82)*.5+.5;float aa=1.-smoothstep(.04,.18,length(fwidth(bp)));
     diffuseColor.rgb *= mix(.77,1.19,smoothstep(.22,.7,grain*.83+.17*finer)*aa+.47*(1.-aa));
   `);
 };
 function branchTube(pts,r0,r1,col,parent=tree,sides=9){
   const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a))),seg=Math.max(4,pts.length*2);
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
 branchTube(spine,1.44,.06,dryBark,tree,16).castShadow=true;
 for(let j=0;j<9;j++){
   let a=j*TAU/9+.3*trR(),d=1.52+.56*trR(),L=2.83+1.31*trR();
   const x=Math.sin(a)*L,z=Math.cos(a)*L,yy=mH(x,z)-tree.position.y;
   branchTube([[-.14,.52+trR()*.66,.11],[d*Math.sin(a),.32,d*Math.cos(a)],[x*.8,yy+.16,z*.8],[x,yy-.045,z]],.29+trR()*.105,.006,j%4===0?litRidge:dryBark,tree,7);
 }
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
   const [a,d]=tips[i],sz=.038+trR()*.03;mx.compose(V(...a),Q.setFromUnitVectors(V(0,1,0),V(...d)),V(sz,sz*1.9,sz));buds.setMatrixAt(i,mx);
   for(let j=0;j<3;j++){
     let sc=1.17+trR()*.84,bb=V(a[0]+(trR()-.5)*.55,a[1]+trR()*.31,a[2]+(trR()-.5)*.55);
     mx.compose(bb,Q.setFromEuler(eul.set(trR()*1.5,trR()*TAU,trR()*1.3)),V(sc,sc,sc));
     bloom.setMatrixAt(i*3+j,mx);bloom.setColorAt(i*3+j,C.setHex([0xf7aecb,0xf2b3c5,0xce8fb7,0xf7dae2][(i+j)%4]));
   }
 }
 bloom.name='櫻花實體花瓣（盛開狀態）';bloom.visible=false;buds.name='枯枝冬芽';tree.add(bloom,buds);
 polyRock(3.9,1.2,1.66,.89,1.01,mats.rockLight,2.7);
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
   const [z,w,d,offset]=steps[i],x=-.74*smooth(86,91,z)+offset,a=mH(x,z)+.081,base=stoneAge[[1,0,0,2,3,1,0,1,3,0,2,1,4,0,0,1,2,1][i]];
   if([4,9,10,16].includes(i)){
     const seam=[.38,.69,-.67,.90][[4,9,10,16].indexOf(i)],lw=w*.5+seam,rw=w-lw;
     quarriedSlab(x-w*.5+lw*.5,a,z,lw-.028,d,base,stoneAge[4],0,.013);
     quarriedSlab(x+w*.5-rw*.5,a-.013,z+.014,rw-.024,d*.968,stoneAge[(i+3)%5],stoneAge[4],0,-.015);
   }else quarriedSlab(x,a,z,w,d,base,stoneAge[4],0,offset*.026);
 }
 // Repairs and hillside anchors stay outside the stone stair's clear center.
 for(const [x,z,w,b,d] of [[-3.6,90.21,.77,.29,.44],[3.19,88.76,.48,.23,.37],[-3.28,85.04,1.04,.43,.71],[2.81,82.75,.62,.21,.57],[-2.96,81.11,.88,.28,.59]])
   polyRock(x,z,w,b,d,mats.rock,2.4+z);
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
  rod(mats.brass,[-4.0,6.19,0],[4.0,6.19,0],.09,.09,p);
  for(let d of [-1.72,1.67]){let x=d<0?0:-1.1;box(mats.woodLight,x,.85,d,3.78,.17,.77,0,p);for(let a of [-1.5,1.5])box(mats.wood,x+a,.57,d,.19,.57,.62,0,p);}
  box(mats.woodLight,2.02,1.31,-.9,1.22,.19,2.15,0,p);box(mats.wood,2.02,.82,-.9,1.06,.89,1.99,0,p);
  const pot=form(mats.teal,2.02,1.68,-1.36,.37,.3,.36,p,unitSphere);
  const kettle=obj(new T.TorusGeometry(.21,.043,8,21),mats.brass,2.02,1.93,-1.36,p);kettle.rotation.y=Math.PI/2;
  rod(mats.teal,[2.12,1.66,-1.03],[2.33,1.8,-.91],.066,.042,p);
  for(let j=0;j<3;j++){cylinder(mats.white,2.01+(j%2?.29:-.29),1.48,-.42+j*.229,.114,.14,.114,p,coneU);}
  gateSign('月光茶亭',cx,y+4.19,z+2.4,1.88);
 }
 pavilion(-22,78);
 // Side route landmarks.
 function water(x,z){
  const yy=h(x,z)+.16, shore=(a)=>8.55+.27*Math.cos(a*2-.24)+.12*Math.cos(a*3+.94)+.07*Math.sin(a*5);
  const fan=[0,0,0],uv=[.5,.5],faces=[];
  for(let j=0;j<=72;j++){const a=j*TAU/72,d=shore(a),v=Math.cos(a)*d,w=Math.sin(a)*d;
    fan.push(v,0,w);uv.push(.5+v/18,.5+w/18);if(j)faces.push(0,j+1,j);
  }
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(fan,3));gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gg.setIndex(faces);gg.computeVertexNormals();
  const basin=obj(gg,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{vt:{value:0}},vertexShader:`
    varying vec2 vUv;varying vec3 wp;void main(){vUv=uv;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
   varying vec2 vUv;varying vec3 wp;uniform float vt;
   void main(){
    vec2 p=(vUv-.5)*2.;float d=length(p);vec3 eye=normalize(cameraPosition-wp);
    float fresnel=pow(1.-max(0.,eye.y),2.2);
    vec3 col=mix(vec3(.052,.083,.154),vec3(.137,.254,.291),smoothstep(.49,.97,d));
    col=mix(col,vec3(.16,.206,.334),fresnel*.66);
    float a=sin(p.y*105.+p.x*4.+vt*1.12+3.*sin(p.x*5.));
    float b=sin(p.y*56.-vt*.89+p.x*7.+sin(p.x*12.)*1.13);
    float q=(a+b*.43)*.5+.5;
    float exposure=exp(-7.*pow(p.x+.12+p.y*.11,2.))*(1.-smoothstep(-.44,.92,p.y));
    col+=exposure*pow(max(0.,q),2.9)*vec3(.26,.22,.27);
    float gentle=sin((d+.07*sin(p.x*11.)) * 151. - vt*1.25);
    col+=.022*gentle*smoothstep(.75,.96,d);
    gl_FragColor=vec4(col,1.);
   }`}),x,yy,z);basin.name='鏡池柔波 ＋ 月色倒光';
  // Open shore shelves and varied rock clusters, not beads all around the rim.
  const edgeG=new T.BufferGeometry(),rp=[],ri=[],rc=[],shade=new T.Color();
  for(let j=0;j<=64;j++){
    const a=j*TAU/64,k=.5+.5*Math.sin(a*3+.31),r0=shore(a);
    for(let v=0;v<3;v++){
      const d=r0+[-.105,.24+k*.39,.92+k*.68][v],X=x+d*Math.cos(a),Z=z+d*Math.sin(a);
      rp.push(X,v===0?yy-.018:v===1?Math.max(yy-.012,mH(X,Z)+.014):mH(X,Z)+.011,Z);
      shade.setRGB(.094+.018*k+.009*v,.121+.024*k+.010*v,.135+.031*k+.012*v);rc.push(shade.r,shade.g,shade.b);
    }
    if(j)for(let v=0;v<2;v++){const i=j*3+v;ri.push(i-3,i,i+1,i-3,i+1,i-2);}
  }
  edgeG.setAttribute('position',new T.Float32BufferAttribute(rp,3));edgeG.setAttribute('color',new T.Float32BufferAttribute(rc,3));edgeG.setIndex(ri);edgeG.computeVertexNormals();
  obj(edgeG,m(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.98}),0,0,0).name='鏡池岸棚';
  const stones=[m(0x677287),m(0x87928f),m(0x707990),m(0x556676)];
  for(const [a,offset,w,b,d,t] of [[.04,.24,.79,.18,.38,0],[.19,.27,.42,.13,.33,2],[.27,.71,.27,.09,.42,1],
   [.96,.4,1.24,.38,.59,0],[1.12,.24,.63,.2,.58,2],[1.24,.46,.31,.13,.26,3],
   [1.84,.68,.36,.19,.25,2],[1.94,.51,.65,.25,.42,1],[2.91,.23,1.04,.31,.57,3],
   [3.06,.31,.48,.16,.49,0],[3.16,.61,.32,.09,.29,1],[3.74,.36,.87,.24,.56,0],
   [4.38,.65,1.48,.54,.79,3],[4.50,.92,.57,.31,.48,0],[4.61,.21,.31,.16,.22,1],
   [5.38,.24,.49,.21,.51,2],[5.55,.35,.94,.28,.51,3],[5.61,.77,.34,.14,.24,1]]){
    const k=shore(a)+offset,X=x+k*Math.cos(a),Z=z+k*Math.sin(a);
    const ob=polyRock(X,Z,w,b,d,stones[t],a*2.22);ob.rotation.y=-a+(offset-.4)*1.8;
  }
  for(const [a,b,w,d] of [[-2.9,9.17,1.12,.68],[-1.24,9.66,.69,.59],[2.7,9.55,1.24,.66]])polyRock(x+a,z+b,w,.19,d,mats.rockLight,a);
  return basin.material.uniforms.vt;
 }
  const waterTime=water(55,30);
 // Festival meadow: a proper host cluster and a quiet guest side, with clear space for gathering.
 function post(x,z,hgt,f,kind){
   const y=mH(x,z);
   if(kind==='stone'){
     polyRock(x,z,.38,.24,.32,mats.rockLight,x);
     cylinder(mats.stoneSide,x,y+hgt*.39,z,.18,hgt*.74,.18);
     box(mats.ink,x,y+hgt*.72,z,.38,.09,.37);
     form(mats.warm,x,y+hgt*.93,z,f*.21,f*.25,f*.21,g,lowball);
     box(mats.stone,x,y+hgt*1.15,z,.52,.105,.5,.23).rotation.z=.033;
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
 for(const [k,dx,dz,w,b,d] of slopeEdges){let x=-55+((k/4|0)-1.5)*2.73,z=30+(k%4-1.5)*2.72;polyRock(x+dx,z+dz,w,b,d,mats.rockLight,k*.798);}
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
 leafGeo.setIndex([0,1,2,1,3,4,1,4,2,3,5,4]);leafGeo.computeVertexNormals();
 const flowerSkin=m(0xffffff,{side:T.DoubleSide,emissive:0x6b3768,emissiveIntensity:.19});
 const flowerCounters=[0,0,0];for(const f of flora) flowerCounters[f[4]??0]++;
 const heads=headGeos.map((geom,i)=>new T.InstancedMesh(geom,flowerSkin,flowerCounters[i]));flowerCounters.fill(0);
 const cores=new T.InstancedMesh(new T.CircleGeometry(1,7).rotateX(-Math.PI/2),m(0xe6c9a1,{emissive:0x73573f,emissiveIntensity:.1}),flora.length);
 const stems=new T.InstancedMesh(leafGeo,m(0xffffff,{side:T.DoubleSide}),flora.length*2);
 const leafPal=[0x477471,0x648e87,0x6d8d85,0x4b636c];
 for(let i=0;i<flora.length;i++){
   const [x,z,col,ss,shape=0]=flora[i],y=mH(x,z)-.018,a=spread()*TAU,tilt=spread()*.39-.18,top=.27*ss;
   mx.compose(V(x,y+top,z),Q.setFromEuler(eul.set(.28+tilt,a,-.15+tilt)),V(ss,ss,ss));const id=flowerCounters[shape]++;heads[shape].setMatrixAt(id,mx);heads[shape].setColorAt(id,C.setHex(col));
   mx.compose(V(x,y+top+.021*ss,z),Q.setFromEuler(eul.set(0,a,tilt)),V(.031*ss,.018*ss,.031*ss));cores.setMatrixAt(i,mx);
   for(let j=0;j<2;j++){
     mx.compose(V(x,y,z),Q.setFromEuler(eul.set(-.29+j*.47,a+j*2.3,.14)),V(ss*.8,ss*.91,ss));
     stems.setMatrixAt(i*2+j,mx);stems.setColorAt(i*2+j,C.setHex(leafPal[(i+j)%4]));
   }
 }
 heads.forEach((m,i)=>m.name=['五瓣月花','窄瓣夜丁香','圓瓣坡花'][i]);cores.name='野花花蕊';stems.name='野花葉';
 g.add(...heads,cores,stems);
 const turf=m(0xffffff,{side:T.DoubleSide,vertexColors:true,roughness:.99}),turfTime={value:0};
 turf.onBeforeCompile=q=>{
   q.uniforms.moonGrassWind=turfTime;
   q.vertexShader='uniform float moonGrassWind;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
     vec3 o=instanceMatrix[3].xyz;
     transformed.x+=position.y*position.y*(.24*sin(moonGrassWind*1.15+o.x*.28+o.z*.22)+.09*cos(moonGrassWind*.72+o.z*.39));
   #endif
   `);
 };
 const tuftGeo=new T.BufferGeometry();
 tuftGeo.setAttribute('position',new T.Float32BufferAttribute([-.055,0,0,.055,0,0,-.043,.39,.02,.039,.38,.048,.047,.78,.163],3));
 tuftGeo.setIndex([0,1,2,2,1,3,2,3,4]);tuftGeo.setAttribute('color',new T.Float32BufferAttribute([.35,.52,.52,.37,.51,.52,.71,.86,.83,.70,.85,.82,1,1,1],3));tuftGeo.computeVertexNormals();
 // Chunked drifts let frustum culling drop whole patches. Real mesh triangle budget remains near the prototype.
 const turfTiles=new Map(), grassViews=[]; const grassFrustum=new T.Frustum(), grassProjection=new T.Matrix4();
 const track=(x,z,sz,ar,detail)=>{
   if(len(x-55,z-30)<8.9||len(x+22,z-78)<5.4||len(x,z)<2.19||len(x,z-90)<3.2||Math.abs(x)>96||z>97||z<-92.4)return;
   const pd=pathAt(x,-z);if(pd<.22||pd>4.9&&!detail&&spread()<.57)return;
   const key=Math.floor(x/27)+'_'+Math.floor(z/27),tile=turfTiles.get(key)||[];turfTiles.set(key,tile);tile.push([x,z,sz,ar]);
 };
 for(let k=0;k<1450;k++){
    const a=authoredSegments[k%authoredSegments.length],t=spread(),dx=a[1][0]-a[0][0],dz=a[1][1]-a[0][1],sn=(spread()<.5?-1:1)*(1.95+spread()**2*8.7),l=len(dx,dz);
    track(a[0][0]+dx*t-dz/l*sn,-(a[0][1]+dz*t+dx/l*sn),.31+spread()*.72,spread()*TAU,false);
 }
 for(let k=0;k<730;k++){
    const x=(spread()-.5)*188,z=(spread()-.5)*186;
    if(Math.sin(x*.19+z*.14)+Math.cos(z*.27-x*.19)>-.13)track(x,z,.32+spread()*.48,spread()*TAU,true);
 }
 // Ring the hero approach with hand-placed drifts, with more density at eye-level path shoulders
 // rather than raising the whole zone's foliage budget.
 for(const [cx,cz,wx,wz,n] of [[-5.5,10,4.2,8,89],[7.8,12,3.4,6,94],[-7.8,21,5.8,7,85],[11.6,25,6,8,89],[-1.5,-4,5.3,2.9,44],[10.3,5,4,4,55]]){
   for(let j=0;j<n;j++){
     const a=spread()*TAU,d=Math.sqrt(spread()),x=cx+Math.cos(a)*d*wx,z=cz+Math.sin(a)*d*wz;
     track(x,z,.25+spread()**1.6*.77,spread()*TAU,true);
   }
 }
 for(const [key,patch] of turfTiles){
   const inst=new T.InstancedMesh(tuftGeo,turf,patch.length*2);
   for(let i=0;i<patch.length;i++){
     const [x,z,sc,a]=patch[i],pY=mH(x,z)-.035;
     for(let j=0;j<2;j++){
       const u=a+j*TAU/3,sz=sc*(.74+spread()*.44);mx.compose(V(x+Math.sin(u)*.12,pY,z+Math.cos(u)*.12),Q.setFromEuler(eul.set(Math.cos(u)*.17,u,Math.sin(u)*.17)),V(.62+sz*.72,sz,sz));
       inst.setMatrixAt(i*2+j,mx);inst.setColorAt(i*2+j,C.setHex([0x6e9b86,0x5e8a82,0x738c9a,0x5d8276,0x8aa98e][(i+j)%5]));
     }
   }
   inst.name='草脊 '+key;g.add(inst);
   const [x,z]=key.split('_').map(Number);const sx=(x+.5)*27,sz=(z+.5)*27;
   grassViews.push([inst,new T.Sphere(V(sx,mH(sx,sz)+2,sz),22)]);
 }
  // Chime grove and fox path: irregular tree silhouettes rather than cloned upright cones.
 function canopy(x,z,s=1,variant=0){
  const y=h(x,z),buds=MTreePalette(variant);
  branchTube([[x,y-.08,z],[x+.14*s,y+1.14*s,z],[x-.14*s,y+2.87*s,z+.12*s]],.28*s,.1*s,mats.bark,g,8);
  for(let j=0;j<6;j++){
    const a=(j*2.4+variant),d=j===5?.27:(.61+r()*.56),cx=x+Math.cos(a)*d*s,cz=z+Math.sin(a)*d*s,cy=y+s*(2.38+r()*.65+(j===5?.78:0));
    branchTube([[x,y+1.41*s,z],[(x+cx)*.5,y+1.9*s,(z+cz)*.5],[cx,cy-.08,cz]],.13*s,.045*s,mats.bark,g,6);
    const ob=form(buds[j%3],cx,cy,cz,.91*s,.64*s,.89*s,g,ball);ob.rotation.y=a;
    if(j%2===1)form(buds[(j+1)%3],cx-.40*s,cy+.34*s,cz+.08*s,.71*s,.53*s,.61*s,g,lowball);
  }
 }
 const greens=[m(0x4b7378),m(0x52787b),m(0x53727f),m(0x466771),m(0x64798b)];
 const MTreePalette=i=>[greens[i%5],greens[(i+2)%5],greens[(i+4)%5]];
 const trees=[[-61,-23,1.27],[-58,-16,1.07],[-67,-18,.91],[-72,-26,1.14],[-64,-30,1.15],[-56,-29,.96],[-65,-37,1.05],[-74,-33,.93],[-78,-37,1.12],[-77,-48,.88],[-86,-46,1.04],[-82,-58,.9],[-72,-61,.86],[74,82,1.24],[83,72,1.02],[84,62,1.35],[76,57,.92],[77,37,1.14],[13,76,.93],[17,72,1.33],[26,79,1.1],[-36,75,.83],[-44,84,1.15],[-43,70,1.14],[-64,46,1.3],[-76,27,.94],[-86,15,1.17]];
 trees.forEach(([x,z,s],i)=>canopy(x,z,s,i));
 const chimes=[];
 for(let j=0;j<7;j++){let x=-62+(j%3-1)*2.19,z=-25+Math.floor(j/3)*1.89,y=h(x,z)+2.85;
   let ch=new T.Group();ch.position.set(x,y,z);g.add(ch);chimes.push(ch);
   if(j%3===0){
    const ax=x-.69,az=z-.36;
    branchTube([[ax,mH(ax,az)-.043,az],[ax-.075,y+.17,az],[ax+.08,y+.83,az]],.09,.058,mats.wood,g,6);
    rod(mats.woodLight,[ax-.08,y+.78,az],[x+3.98,y+.76,z],.057,.043,g);
   }
   rod(mats.brass,[0,.62,0],[0,-.31,0],.025,.024,ch);
   const bell=cylinder(mats.brass,0,-.39,0,.17,.17,.17,ch,coneU);
   form(mats.warm,0,-.52,0,.084,.092,.084,ch,lowball);
   box(mats.white,0,-.78,.007,.12,.25,.022,0,ch);
 }
 // Observatory, owl perch, fox, and trail signs.
 const yobs=h(62,-30);cylinder(mats.stoneSide,62,yobs+.15,-30,4.4,.32,3.5);cylinder(mats.stone,62,yobs+.37,-30,4.29,.12,3.4);
 for(let j=0;j<6;j++){let a=j*TAU/6; if(j!==1)box(mats.stoneSide,62+Math.cos(a)*4.0,yobs+.67,-30+Math.sin(a)*3,.44,.75,.43);}
 for(let j=0;j<3;j++){let a=j*TAU/3;rod(mats.brass,[62+.73*Math.cos(a),yobs+.4,-30+.73*Math.sin(a)],[62,yobs+2.16,-30],.105,.083);}
 rod(mats.brass,[61.51,yobs+1.98,-29.24],[62.54,yobs+2.87,-30.84],.224,.31);
 rod(mats.ink,[62.51,yobs+2.84,-30.8],[62.64,yobs+2.97,-31.02],.316,.317);
 form(mats.teal,62.66,yobs+2.99,-31.052,.302,.256,.171,g,unitSphere);
 gateSign('觀星台',60.35,yobs+1.02,-26.55,1.57);
 const fox=new T.Group();fox.name='小栗';fox.position.set(-80.8,raised(-80.8,-39,.21),-39);fox.rotation.y=.93;g.add(fox);
 const foxCoat=m(0xc17a58),foxCream=m(0xf5d8c4),foxDark=m(0x302b43);
 form(foxCoat,0,.53,0,.47,.51,.64,fox);form(foxCoat,0,1.01,.36,.41,.40,.37,fox,unitSphere);
 form(foxCream,0,.90,.64,.28,.18,.19,fox,unitSphere);
 form(foxDark,0,.982,.79,.078,.06,.065,fox,unitSphere);
 for(let s of [-1,1]){let ee=form(foxCoat,s*.27,1.37,.36,.145,.32,.125,fox,new T.ConeGeometry(1,2,7));ee.rotation.z=-s*.18;form(foxDark,s*.169,1.05,.651,.058,.07,.044,fox,unitSphere);}
 const tail=form(foxCoat,.47,.45,-.42,.29,.27,.65,fox,unitSphere);tail.rotation.y=-.87;
 const tip=form(foxCream,.86,.49,-.71,.25,.23,.27,fox,unitSphere);tip.rotation.y=-.83;
 const owl=new T.Group();owl.name='呼嚕';owl.position.set(-61,raised(-61,-23,3.78),-23);owl.rotation.y=-.16;g.add(owl);
 form(m(0xb89787),0,.42,0,.47,.57,.38,owl,unitSphere);form(mats.white,0,.34,.25,.32,.36,.19,owl,unitSphere);
 for(let s of [-1,1]){form(mats.bark,s*.19,.77,.23,.26,.23,.2,owl,unitSphere);form(mats.white,s*.16,.77,.34,.19,.166,.14,owl,unitSphere);form(mats.ink,s*.16,.773,.448,.08,.085,.058,owl,unitSphere);}
 form(mats.brass,0,.63,.43,.082,.095,.077,owl,lowball);
 const spirit=new T.Group();spirit.name='月芽';g.add(spirit);
 const pearl=m(0xffe8d9,{emissive:0xe8bad3,emissiveIntensity:.46}), wisp=(x,y,z,a,b,c)=>form(pearl,x,y,z,a,b,c,spirit,unitSphere);
 wisp(0,.3,0,.32,.42,.29);wisp(.08,.8,.02,.42,.42,.38);wisp(-.23,1.02,-.055,.20,.28,.17);
 for(let s of [-1,1])form(mats.ink,s*.119+.07,.8,.35,.037,.056,.02,spirit,unitSphere);
 wisp(-.30,.4,0,.16,.29,.09);wisp(.34,.48,0,.13,.27,.08);
 // Lightly animated firefly vale. Stream and reed silhouettes provide a readably lower basin.
 let reedMat=m(0x75958b),tipMat=m(0x846e75);
 for(let j=0;j<37;j++){let x=-47+j*.64,z=-69+3.1*Math.sin(j*.13)+r()*1.4,y=h(x,z); 
   rod(reedMat,[x,y,z],[x+.14,y+.6+r()*.44,z+.11],.024,.017);form(tipMat,x+.15,y+.87,z+.11,.041,.115,.037,g,lowball);
 }
 let creekG=new T.BufferGeometry(),wp=[],wi=[];
 for(let i=0;i<=55;i++){let x=-57+i*.82,c=-72+2.85*Math.sin(i*.17),wid=.57+.59*Math.sin(i*.23)**2;
   for(let s of [-1,1]){let z=c+s*wid;wp.push(x,h(x,z)+.043,z)}
   let k=i*2;if(i)wi.push(k-2,k,k+1,k-2,k+1,k-1)
 }
 creekG.setAttribute('position',new T.Float32BufferAttribute(wp,3));creekG.setIndex(wi);creekG.computeVertexNormals();obj(creekG,m(0x466f8d,{side:T.DoubleSide,roughness:.43,emissive:0x2d416e,emissiveIntensity:.31}),0,0,0);
 const flyR=randMaker(329),flies=[],fp=[];
 for(let j=0;j<112;j++){let bx=-35+(flyR()-.5)*45,bz=-70+(flyR()-.5)*24;if(j>=72){bx=(flyR()-.5)*193;bz=(flyR()-.5)*174;}flies.push([bx,h(bx,bz)+.43+flyR()*2.1,bz,flyR()*TAU,flyR()]);fp.push(bx,h(bx,bz)+.9,bz);}
 const flyGeo=new T.BufferGeometry();flyGeo.setAttribute('position',new T.Float32BufferAttribute(fp,3));const fireflies=new T.Points(flyGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:`
 uniform float t;varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);a=.5+.5*sin(t*1.5+position.x*1.29+position.z);gl_PointSize=clamp(119./max(1.,-p.z),1.,10.);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.91,.52,(1.-smoothstep(.08,.51,d))*(.23+.72*a));}`}));fireflies.frustumCulled=false;g.add(fireflies);
 // Northern silhouette: pale shadow monolith and bell rail on rocky edge.
 // Shadow rock is a cleft landmark with a large leaning slab and fallen layers, rather than a two-row boulder pattern.
 for(const [x,z,w,b,d,roll,seed] of [[40.1,-68.2,4.01,6.14,2.71,-.15,1.9],
 [37.65,-68.85,2.7,4.44,2.91,.085,5.1],[43.16,-69.06,2.1,3.84,1.74,.44,8.3],
 [42.98,-65.06,2.8,1.79,1.65,.32,3.2],[33.55,-71.14,2.59,1.47,1.78,.21,2.44],
 [36.88,-64.27,1.59,1.14,1.27,.04,4.8],[46.11,-66.01,1.21,1.12,.93,.61,6.07],
 [45.21,-71.84,1.67,2.11,1.62,-.34,6.03]]){
   const o=polyRock(x,z,w,b,d,seed>5?mats.rock:mats.rockLight,seed,.13);o.rotation.z=roll;
 }
 const bx=0,bz=-91.7,by=h(bx,bz);
 // A repaired guard just behind the overlook: tapered timber, two stone abutments, and a woven rope span.
 const cliffRail=[[-10.42,-93.64,.98],[-8.37,-93.91,1.12],[-6.54,-94.14,1.03],[-4.39,-94.21,.94],
 [ -2.24,-94.15,1.04],[.12,-94.16,1.13],[2.37,-94.20,.97],[4.73,-94.11,1.03],[6.62,-93.95,1.15],[8.97,-93.66,.99]];
 for(let j=0;j<cliffRail.length;j++){
   const [x,z,f]=cliffRail[j];
   if(j===0||j===9)polyRock(x,z,.62,.51,.43,mats.rockLight,x,.6);
   else rod(mats.wood,[x,by-.035,z],[x+.027*(j%3-1),by+f,z],.097,.074);
   if(j+1>=cliffRail.length)continue;
   const [a,c,b]=cliffRail[j+1];
   if(j===5||j===6){for(const l of [.48,.88])branchTube([[x,by+l,z],[(x+a)*.5,by+l-.16,(z+c)*.5],[a,by+l,c]],.027,.023,mats.brass,g,5);}
   else for(const l of [.55,.91])rod(j%2===0?mats.woodLight:mats.wood,[x,by+f*l,z],[a,by+b*l,c],.052,.049);
 }
 for(let s of [-1,1]){box(mats.stone,s*2.15,by+.18,bz,.73,.38,.81);box(mats.wood,s*2.15,by+2.15,bz,.28,4.02,.32);lantern(s*2.14,by+2.7,bz+.23,.61);}
 box(mats.woodLight,0,by+4.05,bz,4.98,.39,.49);
 cylinder(mats.brass,0,by+2.9,bz,.44,1.13,.44,g,coneU);cylinder(mats.brass,0,by+2.33,bz,.54,.18,.54,g,coneU);
 rod(mats.ink,[0,by+3.98,bz],[0,by+3.45,bz],.076);
 gateSign('月崖',3.44,by+1.39,-91,1.52);
 for(let i=0;i<27;i++){let x=-94+i*7.15,z=-95-r()*7;let k=Math.abs(x)<10?.6:1;polyRock(x,z,k*(1.9+r()*2.5),1.7+r()*3.2,2.5+r()*2,mats.rock,i*.69,-.65);}
 for(let i=0;i<55;i++){let x=(r()-.5)*188,z=(r()-.5)*181;if(pathAt(x,-z)<1.8||len(x-55,z-30)<11||len(x+22,z-78)<7||len(x,z)<4)continue;let k=.21+r()*1.15;polyRock(x,z,k,k*.63,k*.71,i%4===0?mats.rockLight:mats.rock,i*.71);}
 // Foot-walk: no physics ticket in this art module. Limit north boundary safely and expose walk samples for verifier/renderer.
 function canWalk(x,z){return x>=-96&&x<=96&&z>=-92.85&&z<=97.5&&len(x-55,z-30)>7.96&&len(x,z)>1.33;}
 function update(t,_dt,camera){
   if(camera){
     camera.updateMatrixWorld(true);
     grassFrustum.setFromProjectionMatrix(grassProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
     for(const [mesh,region] of grassViews)mesh.visible=grassFrustum.intersectsSphere(region);
   }
   skyClock.value=t;cloudMat.uniforms.uTime.value=t; waterTime.value=t;turfTime.value=t;
   fireflies.material.uniforms.t.value=t;
   const pa=flyGeo.attributes.position;for(let j=0;j<flies.length;j++){const [x,y,z,a,s]=flies[j];pa.setXYZ(j,x+.85*Math.cos(t*(.36+s*.35)+a),y+.47*Math.sin(t*.71+a),z+1.09*Math.sin(t*(.38+s*.4)+a));}pa.needsUpdate=true;
   spirit.position.set(-2.7+.42*Math.sin(t*.49),h(0,0)+.65+.24*Math.sin(t*1.18),-2.3);spirit.rotation.y=.34+Math.sin(t*.42)*.17;
   chimes.forEach((q,i)=>q.rotation.z=.14*Math.sin(t*1.38+i*.91));returnMat.opacity=.52+.13*Math.sin(t*1.9);
 }

 // Bake only the static, opaque, untextured props into per-material neighborhood batches.
 // Sky/water, walkable surface, blossoms and movable actors keep their own geometry/updates.
 g.updateMatrixWorld(true);
 const movers=new Set([spirit,fox,owl,...chimes]), bundles=new Map();
 const pv=V(),nv=V(),normalMatrix=new T.Matrix3();
 const mayBatch=o=>o.isMesh&&!o.isInstancedMesh&&o.geometry!==terrain&&o.material?.isMeshStandardMaterial&&!o.material.map&&!o.material.transparent&&!o.material.onBeforeCompile?.name?.includes('temple')&&!o.geometry.attributes.color;
 g.traverse(o=>{
  if(!mayBatch(o))return;
  for(let par=o;par&&par!==g;par=par.parent)if(movers.has(par))return;
  const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;if(!p||!n)return;
  o.geometry.computeBoundingBox();o.geometry.boundingBox.getCenter(pv).applyMatrix4(o.matrixWorld);
  const key=(o.castShadow?'cast:':'noCast:')+o.material.uuid+':'+Math.floor(pv.x/36)+':'+Math.floor(pv.z/36);
  const b=bundles.get(key)||{m:o.material,castShadow:o.castShadow,meshes:[],p:[],n:[],i:[]};bundles.set(key,b);
  b.meshes.push(o);normalMatrix.getNormalMatrix(o.matrixWorld);
  const st=b.p.length/3;
  for(let i=0;i<p.count;i++){
    pv.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);nv.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize();
    b.p.push(pv.x,pv.y,pv.z);b.n.push(nv.x,nv.y,nv.z);
  }
  if(o.geometry.index)for(let i=0;i<o.geometry.index.count;i++)b.i.push(st+o.geometry.index.getX(i));
  else for(let i=0;i<p.count;i++)b.i.push(st+i);
 });
 for(const b of bundles.values()){
  if(b.meshes.length<3)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setIndex(b.i);geo.computeBoundingSphere();geo.computeBoundingBox();
  b.meshes.forEach(o=>o.removeFromParent?o.removeFromParent():o.parent.remove(o));const batch=obj(geo,b.m,0,0,0);batch.name='批次化景物';batch.castShadow=b.castShadow;
 }
 update(0);
 return {spawn:[0,95],lookAt:[0,0],pitch:-.025,ground:h,bounds:[-96,96,-92.85,97.5],landmarks:names,
   canWalk,paths:routes.map(p=>p.map(([x,n])=>W(x,n))),returnPoint:{x:3.7,z:92,label:'回天后山',radius:1.45}, northAxis:'-Z', update,
   setBloom:(on)=>{bloom.visible=Boolean(on)}};
};
})(typeof window==='undefined'?globalThis:window);
