/* 這些東西自己決定畫不畫，遊戲的分區、合併、雪都不要動它 */
const tagM=o=>{Object.assign(o.userData,{mzReg:'g',noMerge:1,noSnow:1,noPick:1});o.raycast=()=>{};return o;};
/* ===== 樹：全部是森林地圖的樹。樹幹、枝條、樹冠、葉片的做法照搬 v35/forest.js ===== */
const FOREST=(()=>{ const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/*FORESTCOPY*/
 const farCrown=(()=>{const p=[],ix=[],n=6;for(let j=0;j<2;j++)for(let i=0;i<n;i++){const a=TAU*i/n+.4*j,r=[.76,.8][j]*(1+.1*Math.sin(3*a+j));p.push(Math.cos(a)*r,[-.34,.3][j],Math.sin(a)*r);const k=j*n+i,l=j*n+(i+1)%n;if(j)ix.push(k-n,k,l,l,l-n,k-n,k,2*n,l,i,(i+1)%n,2*n+1);}p.push(.05,.77,.03,0,-.7,0);return colorize(geo(p,ix),(x,y,z)=>{const f=.78+.33*y;return[f*(.98+.26*y),f,f*(1.07-.41*y)];});})();
 const crown=crownBody();
 const geos={trunk:barkV24(T,.15,.36,1,.11,.6),bough:fork(),root:colorize(new T.CylinderGeometry(.12,1.04,1,8,3),(_,y)=>[.69-.17*y,.64-.17*y,.57-.15*y]),crown,far:farCrown,farTrunk:colorize(new T.CylinderGeometry(.15,.4,1,5,1),(_,y)=>[.8,.76,.72]),brush:shrub(false),fern:bladePatch('fern'),reed:bladePatch('reed'),flower:bloom()};
 const blossom=[[0xe98ca1,0xef9aaa,0xd77895,0xffc8bd],[0xedacc0,0xf5c0c1,0xe29aaa,0xffe4d8],[0xd86986,0xe18597,0xc95e82,0xf5b7b9]];
 const cliff=[0xe76c18,0xc73917,0x9e2716,0xffb63b];
 return {geos,print:canopyPrint(),leafTone30,seeded,TAU,groveTones,petalPalette,goldPalette,maple,blossom,cliff}; })();
/* 葉色也只用森林裡有的配色 */
const LEAF=[['青綠',FOREST.groveTones[0]],['墨綠',FOREST.groveTones[1]],['嫩綠',FOREST.groveTones[2]],['灰綠',FOREST.groveTones[3]],['粉櫻',FOREST.blossom[0]],['淡櫻',FOREST.blossom[1]],['緋櫻',FOREST.blossom[2]],['桃花',FOREST.petalPalette],['金葉',FOREST.goldPalette],['赤楓',FOREST.maple[0]],['深紅楓',FOREST.maple[1]],['橙楓',FOREST.maple[2]],['岩邊楓',FOREST.cliff]];
/* sweep、breadth 是森林程式裡樹形的兩個數字：歪多少、展多開 */
const tk=(n,leaf,o={},c=[5,0])=>({n,leaf,c,...o});
const TREE=[
 tk('森林闊葉樹',0,{sw:.11,br:.95}),tk('寬冠綠樹',1,{sw:.13,br:1.22}),tk('嫩葉樹',2,{sw:.24,br:1.03}),tk('歪脖子綠樹',3,{sw:.44,br:1.14}),tk('高瘦綠樹',0,{sw:.11,br:.95,s:1.12}),
 tk('森林松樹',0,{pine:1}),tk('墨綠松',1,{pine:1}),tk('嫩綠松',2,{pine:1}),tk('山頂小松',3,{pine:1,s:.72}),
 tk('老綠樹',0,{hero:1,s:1.22},[10,0]),tk('老墨綠樹',1,{hero:1,s:1.22},[10,0]),
 tk('泉邊粉櫻',4,{sw:.24,br:1.14},[6,0]),tk('淡櫻',5,{sw:.33,br:1.03},[6,0]),tk('緋櫻',6,{sw:.24,br:.95},[6,0]),tk('桃花樹',7,{sw:.44,br:1.14},[6,0]),tk('老櫻花樹',4,{hero:1,s:1.22},[12,0]),
 tk('赤楓',9,{sw:.24,br:1.14},[6,0]),tk('深紅楓',10,{sw:.33,br:1.03},[6,0]),tk('橙楓',11,{sw:.13,br:1.22},[6,0]),tk('岩邊楓',12,{sw:.44,br:.95},[6,0]),tk('老楓樹',9,{hero:1,s:1.22},[12,0]),
 tk('金葉樹',8,{gold:1,s:1.2},[14,0]),tk('小金葉樹',8,{sw:.28,br:1.03},[7,0]),
 tk('森林灌木',0,{pl:'brush'},[2,0]),tk('蕨叢',2,{pl:'fern'},[1,0]),tk('蘆葦',2,{pl:'reed'},[1,0]),tk('森林小黃花',8,{pl:'flower'},[1,0]),tk('森林小粉花',4,{pl:'flower'},[1,0])
];
const NT=TREE.length; /* 東西的編號：0～NT-1 是樹，後面是擺設 */
/* 一棵樹 → 一串零件 [種類,x,y,z,寬,高,深,顏色,rx,ry,rz,楓]。邏輯照森林的 tree() */
function growTree(k,leaf,scale,seed){ const K=TREE[k],out=[],TAU=FOREST.TAU,rn=FOREST.seeded(seed*7919+k*131+17),pal=LEAF[leaf][1],mp=leaf>=9?1:0;
  const add=(b,x,y,z,a,h,e,c,rx=0,ry=0,rz=0)=>out.push([b,x,y,z,a,h,e,c,rx,ry,rz,mp]);
  if(K.pl){ const s=scale*1.05;rn();if(K.pl==='brush')for(const [x,z,q] of [[0,0,.62],[.3,.2,.42],[-.28,.18,.4]])add('brush',x*s*1.5,q*s*.3,z*s*1.5,q*s*1.3,q*s*1.2,q*s*1.2,pal[(q*10|0)%pal.length],0,rn()*TAU,0);
    else for(let i=0;i<(K.pl==='flower'?7:4);i++){const a=i*2.4,r=.13*Math.sqrt(i)*1.4,q=K.pl==='flower'?.95+.3*rn():.75+.25*rn();add(K.pl,r*Math.cos(a)*s,0,r*Math.sin(a)*s,q*s,q*s*1.1,q*s,K.pl==='flower'?(leaf===8?0xffda93:pal[3]):K.pl==='fern'?0x78a44c:0x8db34a,0,rn()*TAU,0);}
    return out; }
  const s=scale*(K.s||1)*.5,y=-.05,a=rn()*TAU,h=(K.pine?5.48:5.87)*s*(.91+.2*rn()),bark=K.gold?0x765039:0x795143,sweep=K.gold?.28:K.hero?.42:K.sw,breadth=K.hero||K.gold?1.0:K.br;
  const tapered=(b,f,t,r,c)=>{const v=new T.Vector3(t[0]-f[0],t[1]-f[1],t[2]-f[2]),L=v.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));add(b,(f[0]+t[0])/2,(f[1]+t[1])/2,(f[2]+t[2])/2,r,L,r,c,e.x,e.y,e.z);};
  const tw=s*(K.pine?.69:.89);add('trunk',0,y+h*.36,0,tw,h*.72,tw,bark,0,a,0);
  if(K.hero||K.gold)for(let j=0;j<6;j++){const q=a+j*2.39996,L=s*(.75+.33*Math.cos(a+j*4));tapered('root',[0,y+.51*s,0],[Math.cos(q)*L,.024,Math.sin(q)*L],(.25+.035*Math.cos(j))*s,bark);}
  if(K.pine){for(let i=0;i<5;i++){const r=s*(1.39-i*.233)*(.89+.22*rn()),j=i*1.25+a,yp=y+h*(.46+.126*i)+(rn()-.5)*s*.24;add('crown',.2*s*Math.sin(j),yp,.17*s*Math.cos(j),r,h*(.135-.001*i),r*(.88+.21*rn()),pal[[2,0,0,1,3][i]],0,j,0);}return out;}
  const n=K.gold?10:K.hero?8:6;
  for(let i=0;i<n;i++){const g=a+i*2.39996,r=s*(i===0?.17:(.87+.55*rn())*breadth+(i===1?sweep:0)),dx=Math.cos(g)*r+s*sweep*Math.cos(a),dz=Math.sin(g)*r-s*sweep*Math.sin(a),ht=h*(i===0?.96:.63+.21*rn()+(i===2?.085:0)),q=s*(i===0?1.32:.83+.37*rn());
    if(i&&i<5){const t=.36+.105*i,tx=(.11*t-.137*Math.sin(6.28*t))*.89*s,tz=.36*.172*Math.sin(6*t)*.89*s;tapered('bough',[tx*Math.cos(a)+tz*Math.sin(a),y+h*.72*t,tz*Math.cos(a)-tx*Math.sin(a)],[dx,y+ht-.17*s,dz],(.34-.023*i)*s,bark);}
    add('crown',dx,y+ht,dz,q*(1.13+rn()*.24),q*(1.02+rn()*.24),q*1.15,pal[Math.min(pal.length-1,i===0?3:i>3?2:i%2)],0,g,0);}
  return out; }

/* env：白天晚上的明暗、下雪；小鎮和改造畫面各有一份 */
const DITHER='float hmNoise(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}\n';
const CUTV=`uniform vec3 hmEye;uniform vec4 hmAt;varying float hmF;
  float hmCut(vec3 p){if(hmAt.w<.5)return 1.;vec3 b=hmAt.xyz-hmEye;float l=max(.01,length(b)),u=clamp(dot(p-hmEye,b)/(l*l),0.,max(0.,1.-.9/l));return smoothstep(.6,1.35,distance(p,hmEye+b*u));}
`,CUTF='varying float hmF;\n'+DITHER,CUTD='if(hmF<.995&&hmF<=hmNoise())discard;\n';
const cutMat=(o,env,k)=>{const m=new T.MeshLambertMaterial(o);m.onBeforeCompile=h=>{h.uniforms.hmEye=env.eye;h.uniforms.hmAt=env.at;h.vertexShader=CUTV+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhmF=hmCut((instanceMatrix*vec4(position,1.)).xyz);');h.fragmentShader=CUTF+h.fragmentShader.replace('#include <color_fragment>',CUTD+'#include <color_fragment>');};m.customProgramCacheKey=()=>'mzh-'+k;return m;};
const CROWNMAT=(bush,env)=>{ const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=h=>{h.uniforms.leafPaint={value:FOREST.print};h.uniforms.hmDay=env.day;h.uniforms.hmSnow=env.snow;h.uniforms.hmEye=env.eye;h.uniforms.hmAt=env.at;
  h.vertexShader=CUTV+'varying vec4 crown30;varying vec4 printPoint;varying vec3 printWeight;attribute float maple;\n'+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 pos18=(instanceMatrix*vec4(position,1.)).xyz,n18=normalize(mat3(instanceMatrix)*normal);hmF=hmCut(pos18);
   float floral=step(instanceColor.g*1.15,instanceColor.r)*step(instanceColor.g*.87,instanceColor.b)*step(.32*instanceColor.r,instanceColor.b);
   vec3 w18=n18*n18;w18*=w18;w18*=w18;printWeight=w18/max(.001,dot(w18,vec3(1.)));
   printPoint=vec4(pos18*${bush?'1.47':'.79'},floral);crown30=vec4(instanceColor,position.y);
   if(maple>.5){printPoint=vec4(position*.42+instanceMatrix[3].xyz*.24,2.);vec3 ax=normal*normal;ax*=ax;ax*=ax;printWeight=ax/max(.001,dot(ax,vec3(1.)));}`);
  h.fragmentShader=CUTF+'varying vec4 crown30;varying vec4 printPoint;varying vec3 printWeight;uniform sampler2D leafPaint;uniform vec3 hmDay;uniform float hmSnow;\n'+FOREST.leafTone30+h.fragmentShader.replace('#include <color_fragment>',CUTD+`#include <color_fragment>
   vec3 p18=printPoint.xyz;vec4 ink=texture2D(leafPaint,p18.zy+vec2(.25,.48))*printWeight.x+texture2D(leafPaint,p18.xz+vec2(.61,.17))*printWeight.y+texture2D(leafPaint,p18.xy)*printWeight.z;
   vec2 paint=mix(vec2(ink.r,max(0.,(ink.r-.494)*1.83)),ink.ga,step(.5,printPoint.w));paint.x=smoothstep(.14,.96,paint.x);
   vec3 leafLight=mix(vec3(.112,.108,.028),vec3(.24,.118,.11),step(.5,printPoint.w));vec3 inner=diffuseColor.rgb*(.25+1.07*paint.x)+paint.y*leafLight;
   ${bush?'inner=mix(diffuseColor.rgb,inner,.46);':''}diffuseColor.rgb=inner;`).replace('#include <fog_fragment>',`if(printPoint.w>1.5){float l30=clamp(.48+.445*crown30.w+1.04*(ink.b-.51),0.,1.);gl_FragColor=linearToOutputTexel(vec4(leafTone30(crown30.rgb,l30,1.,hmSnow,crown30.w)*.94*hmDay,1.));}
   #include <fog_fragment>`);};
  m.customProgramCacheKey=()=>bush?'mzh-bush':'mzh-crown';return m; };
const TMATS=env=>({crown:CROWNMAT(false,env),brush:CROWNMAT(true,env),wood:cutMat({vertexColors:true},env,'wood'),blade:cutMat({vertexColors:true,side:T.DoubleSide},env,'blade')});
const TM=(q,k)=>k==='crown'||k==='far'?q.crown:k==='brush'?q.brush:k==='fern'||k==='reed'||k==='flower'?q.blade:q.wood;
/* 葉片：森林的面向鏡頭小葉，一團一次畫 */
function leafLayer(env,count,seed,inner,outer){ const rand=FOREST.seeded(seed),p=[],u=[],tint=[],ix=[];
  for(let j=0;j<count;j++){const a=j*2.399963+seed,v=(j+.5)*2/count-1,r=Math.sqrt(1-v*v),b=.974+.08*Math.sin(5*a+v*4)+.055*Math.sin(9*a-v*7)+.105*(rand()-.5),x=Math.cos(a)*r*b,y=v*b*.89,z=Math.sin(a)*r*b,sz=(.143+.166*rand())*(inner>20?1.24:.92),k=p.length/3,lum=.17*Math.sin(a*6+v*3)+.09*(j%3-1);
    for(const [du,dv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x,y,z);u.push(du*sz,dv*sz);tint.push(lum,.5+.5*Math.cos(a*9),0);}ix.push(k,k+1,k+2,k,k+2,k+3);}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('petalTint',new T.Float32BufferAttribute(tint,3));g.setIndex(ix);
  const mat=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),hmDay:env.day,hmSnow:env.snow,hmEye:env.eye,hmAt:env.at,band:{value:new T.Vector2(inner,outer)}},vertexShader:FOREST.leafTone30+CUTV+`attribute float mapleKind;attribute vec4 twig;attribute vec3 spread,pigment,petalTint;uniform vec2 band;uniform vec3 hmDay;uniform float hmSnow;varying float mapleLeaf;varying vec2 leaf;varying vec3 shade;
   #include <fog_pars_vertex>
   void main(){float c=cos(twig.w),s=sin(twig.w);vec3 q=position*spread;q.xz=mat2(c,-s,s,c)*q.xz;vec3 root=twig.xyz;mapleLeaf=mapleKind;vec4 p=modelViewMatrix*vec4(root+q,1.);float phi=dot(q+root,vec3(8.71,19.34,16.8));float a=sin(phi),b=cos(phi);vec2 shape=uv*vec2(1.,.78+.19*sin(phi*.63));
   float fade=1.-smoothstep(band.x+petalTint.y*3.,band.y,length(root-cameraPosition))*hmCut(root+q);hmF=1.;p.xy+=mat2(b,a,-a,b)*shape*min(spread.x,spread.z)*fade;float lum=clamp(.49+.49*position.y-.125*cos(twig.w+position.z)*position.x+petalTint.x*.61,0.,1.);shade=leafTone30(pigment,lum,mapleKind,hmSnow,position.y)*hmDay;leaf=sign(uv);gl_Position=projectionMatrix*p;vec4 mvPosition=p;
   #include <fog_vertex>
   }`,
   fragmentShader:`varying float mapleLeaf;varying vec2 leaf;varying vec3 shade;
   #include <fog_pars_fragment>
   void main(){vec2 q=leaf*vec2(1.,1.07);float d=dot(q,q);float r=min(dot(q-vec2(-.48,.09),q-vec2(-.48,.09)),dot(q-vec2(.46,.19),q-vec2(.46,.19)));float z=dot(q-vec2(-.38,-.4),q-vec2(-.38,-.4));float k=min(dot(q-vec2(.25,-.38),q-vec2(.25,-.38)),dot(q-vec2(-.08,.49),q-vec2(-.08,.49)));
   if(mapleLeaf>.5){float th=atan(q.x,q.y);float lobe=.37+.49*pow(max(0.,cos(th*5.)),2.)+.06*cos(th*10.);if(length(q)>lobe)discard;}else if(d>.095&&min(min(r,k),z+.045)>.188)discard;
   gl_FragColor=vec4(shade*(.86+.16*q.y+.11*(1.-d)),1.);
   #include <encodings_fragment>
   #include <fog_fragment>
   }`});
  return{g,mat,outer}; }
const LEAVES=[[13,881,30,42],[21,117,22,32],[70,287,14,21]],TREEFAR=45; /* 葉子在 42 公尺前就慢慢縮到沒有，之後才換成遠看的樹，所以看不出來 */
/* 樹的桶子：不管幾棵，每種零件只畫一次 */
function TreeSet(sc,shadow,env){ const mats=TMATS(env),map=new Map(),leaves=LEAVES.map(a=>{const l=leafLayer(env,...a);l.mesh=new T.Mesh(l.g,l.mat);tagM(l.mesh);l.mesh.frustumCulled=false;sc.add(l.mesh);l.cap=0;l.n=0;return l;});
  const grow=(b,k)=>{const cap=b.cap?b.cap*2:64,src=FOREST.geos[k],g=new T.BufferGeometry();g.setIndex(src.index);for(const n in src.attributes)g.setAttribute(n,src.attributes[n]);const mp=new T.InstancedBufferAttribute(new Float32Array(cap),1);g.setAttribute('maple',mp);const ms=tagM(new T.InstancedMesh(g,TM(mats,k),cap));ms.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);if(b.mesh){ms.instanceMatrix.array.set(b.mesh.instanceMatrix.array);ms.instanceColor.array.set(b.mesh.instanceColor.array);mp.array.set(b.mp.array);sc.remove(b.mesh);b.mesh.dispose();}ms.instanceMatrix.usage=ms.instanceColor.usage=mp.usage=T.DynamicDrawUsage;ms.frustumCulled=false;ms.castShadow=shadow&&['trunk','crown','far','brush','farTrunk'].includes(k);ms.receiveShadow=shadow;sc.add(ms);b.mesh=ms;b.mp=mp;b.cap=cap;b.tri=src.index.count/3;};
  return{map,leaves,mats,begin(){for(const b of map.values())b.n=0;for(const l of leaves)l.n=0;},
   add(r,l,dist){ const far=l>0;for(const q of r){let k=q.k;if(far){if(k==='bough'||k==='root')continue;if(k==='crown')k='far';if(k==='trunk')k='farTrunk';}let b=map.get(k);if(!b){b={n:0,cap:0};map.set(k,b);}if(b.n>=b.cap)grow(b,k);b.mesh.instanceMatrix.array.set(q.m,b.n*16);b.mesh.instanceColor.array.set(q.c,b.n*3);b.mp.array[b.n]=q.p;b.n++;
     if(q.r)for(const L of leaves)if(dist<L.outer){if(L.n>=L.cap){const cap=L.cap?L.cap*2:64,a=new Float32Array(cap*11);if(L.a)a.set(L.a);L.a=a;L.cap=cap;L.ib=new T.InstancedInterleavedBuffer(a,11,1);L.ib.usage=T.DynamicDrawUsage;for(const [n,s,o] of [['twig',4,0],['spread',3,4],['pigment',3,7],['mapleKind',1,10]])L.g.setAttribute(n,new T.InterleavedBufferAttribute(L.ib,s,o));}L.a.set(q.r,L.n*11);L.n++;}} },
   end(){for(const b of map.values()){b.mesh.count=b.n;b.mesh.visible=b.n>0;if(b.n)for(const [a,s] of [[b.mesh.instanceMatrix,16],[b.mesh.instanceColor,3],[b.mp,1]]){a.updateRange.count=b.n*s;a.needsUpdate=true;}}for(const l of leaves){l.g.instanceCount=l.n;l.mesh.visible=l.n>0;if(l.n){l.ib.updateRange.count=l.n*11;l.ib.needsUpdate=true;}}} }; }
const _tm=new T.Matrix4(),_tq=new T.Quaternion(),_te=new T.Euler();
function treeRecs(list,X0,Y,Z0,rot){ const c=Math.cos(rot),s=Math.sin(rot);return list.map(q=>{const x=X0+q[1]*c+q[3]*s,z=Z0+q[3]*c-q[1]*s;_te.set(q[8],q[9],q[10]);_tq.setFromEuler(_te);_tq.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot));_tm.compose(new T.Vector3(x,Y+q[2],z),_tq,new T.Vector3(q[4],q[5],q[6]));const k=lin(q[7]);
  return{k:q[0],m:Float32Array.from(_tm.elements),c:Float32Array.of(k.r,k.g,k.b),p:q[11],r:q[0]==='crown'?Float32Array.of(x,Y+q[2],z,q[9]+rot,q[4],q[5],q[6],k.r,k.g,k.b,q[11]):null};}); }
