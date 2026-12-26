/* 無盡沙漠：建築（12/25 20:31 主委「讓地圖多一點建築 埃及風格物 金字塔要大一點 外觀要有石質反光 不要只是平面貼圖」）。
   desert.js 蓋地形以前先叫 plan()：哪裡要蓋東西、哪裡要整平、路怎麼走；地形好了再叫 raise() 把東西蓋上去。
   石頭是一塊一塊真的疊起來的，全部共用一種會反光的石頭材質（skin）：每個頂點帶「光滑、金屬」兩個數字，一個地方合成一個模型。
   方向：S＝綠洲和市集那一邊，E＝金字塔那一邊（每次地形可能左右相反，所以座標一律乘 S 或 E）。 */
(()=>{'use strict';
const {sin,cos,PI,hypot,min,max,abs,floor,sqrt,tan,atan2}=Math,TAU=PI*2;
const sat=x=>max(0,min(1,x)),sm=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const W=window.DesertBuild={HALF:29,TOP:38};
/* ================= 放在哪裡 ================= */
W.plan=(xSide,rnd,oasis)=>{const S=xSide,E=-xSide,P={S,E};
 P.pyramid=[E*rnd(60,65),rnd(-45,-38)];const [px,pz]=P.pyramid,H=W.HALF;
 P.tomb=[E*rnd(9,15),pz+rnd(-10,0)];
 P.mini=[[E*116.5,-68,6.4,8.4],[E*117,-47.5,5.5,7.2],[E*116,-30,4.6,6]];
 P.quay={x:E*82,z0:33,z1:75,w:3.6,top:2.42};P.light=[E*105,64];P.harbor=[E*106,50,23,25];
 P.quarry=[E*101,-130];P.colossi=[[E*47,-149],[E*60,-149]];P.avenue={x:E*9,z0:-181,z1:-133};P.fallen=[E*37,-103];
 P.village=[S*80,93];P.kiosk=[oasis[0]+S*21,oasis[1]-34.5];
 /* 路 */
 P.roads=[[[E*12,85],[E*26,72],[E*54,66],[E*74,56],[E*74,24],[px,pz+H+13]],
  [[px,pz+H+7],[E*98,pz+H+6],[E*101.5,-22],[E*101.5,-88],[E*92,-112],[E*54,-133],[E*9,-128],[E*9,-187]],
  [[E*9,-128],[S*8,-108],[S*24,-100]],[[E*37,-94],[E*46,-122],[E*54,-133]],
  [[S*7,99],[S*30,94],[S*58,92],[S*80,92]],[[oasis[0]-15*S,oasis[1]-12],[P.kiosk[0]-S*9,P.kiosk[1]-3.4],[P.kiosk[0],P.kiosk[1]-4]]];
 const seg=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],t=sat(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1));return hypot(x-a[0]-t*u,z-a[1]-t*v)};
 P.road=(x,z)=>{let d=1e9;for(const r of P.roads)for(let i=1;i<r.length;i++)d=min(d,seg(r[i-1],r[i],x,z));return d};
 /* 要整平的地方：[x,z,半徑x,半徑z] */
 const q=P.quay;P.flats=[[px,pz,H*1.27,H*1.27],[px,pz+H+12,18,14],...P.mini.map(m=>[m[0],m[1],m[2]*1.7,m[2]*1.7]),[q.x,(q.z0+q.z1)/2,13,27],[P.light[0],P.light[1],15,14],[P.harbor[0],P.harbor[1],P.harbor[2]*1.06,P.harbor[3]*1.06],[P.quarry[0],P.quarry[1],21,19],[(P.colossi[0][0]+P.colossi[1][0])/2,-147,17,12],[P.avenue.x,-157,10,31],[P.fallen[0],P.fallen[1],11,8],[P.village[0],P.village[1],27,15],[S*24,-196,13,12],[P.kiosk[0],P.kiosk[1],8,6]];
 const ell=(f,x,z)=>hypot((x-f[0])/f[2],(z-f[1])/f[3]);
 P.flat=(x,z)=>{let v=1-sm(2.6,11,P.road(x,z));for(const f of P.flats){const e=ell(f,x,z);if(e<1.5)v=max(v,1-sm(1,1.45,e))}return v};
 /* 碼頭高起來、港口的地比較低 */
 P.shape=(x,z,y)=>{const h=P.harbor,e=ell(h,x,z);if(e<1.25){const side=sm(-1.5,2.5,(x-q.x)*E-q.w);y-=.62*(1-sm(.72,1.2,e))*side}
  const L=P.light,dl=max(abs(x-L[0]),abs(z-L[1]));if(dl<14)y=mix(y,1.62,1-sm(8.2,11.5,dl));
  const dx=abs(x-q.x)-q.w,dz=max(q.z0-z,z-q.z1);if(dx<2.2&&dz<9){const k=(1-sm(-.35,.95,dx))*(1-sm(.4,7.6,dz));y=mix(y,q.top,k)}return y};
 P.busy=(x,z,r=0)=>{if(P.road(x,z)<r+3)return true;for(const f of P.flats)if(hypot(max(0,abs(x-f[0])-f[2]),max(0,abs(z-f[1])-f[3]))<r)return true;return false};
 return P};
/* ================= 會反光的石頭 ================= */
/* 天空、沙子、太陽畫成一顆小球，石頭和金子照的就是它 */
W.env=(T,R)=>{if(W.envT&&W.envR===R)return W.envT;const s=new T.Scene(),m=new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(1.02,.86,.66),vec3(.56,.74,.92),smoothstep(-.01,.2,n.y));c=mix(c,vec3(.2,.42,.78),smoothstep(.16,.8,n.y));c=mix(c,vec3(.74,.44,.22),smoothstep(.02,-.1,n.y));c=mix(c,vec3(.42,.22,.12),smoothstep(-.1,-.9,n.y));vec3 L=normalize(vec3(-.70,.63,.33));float t=max(0.,dot(n,L));c+=vec3(3.2,2.6,1.7)*pow(t,48.)+vec3(.5,.36,.2)*pow(t,6.);gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`});s.add(new T.Mesh(new T.SphereGeometry(10,32,20),m));const p=new T.PMREMGenerator(R),t=p.fromScene(s,0,.1,50).texture;p.dispose();m.dispose();W.envR=R;return W.envT=t};
W.lit=[];W.glow=k=>{for(const m of W.lit)m.envMapIntensity=(m.userData.env0||.5)*k};
const NOISE=`
float sh1(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float sn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(sh1(i),sh1(i+vec3(1,0,0)),f.x),mix(sh1(i+vec3(0,1,0)),sh1(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh1(i+vec3(0,0,1)),sh1(i+vec3(1,0,1)),f.x),mix(sh1(i+vec3(0,1,1)),sh1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 dent(vec3 V,vec3 N,float h){vec3 a=dFdx(V),b=dFdy(V),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
`;
W.NOISE=NOISE;
/* 這一段也給沙漠原本的石頭用（cutStone）：表面有凹凸、有的地方磨得比較亮 */
W.gloss=(sh,pos,o={})=>{sh.fragmentShader=NOISE+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 vec3 gp=${pos};float gpx=length(fwidth(gp));float g1=sn3(gp*vec3(1.6,2.7,1.6)),g2=sn3(gp*7.3+3.1);float gh=(g1-.5)*${(o.a??.075).toFixed(3)}+(g2-.5)*${(o.b??.03).toFixed(3)}*(1.-smoothstep(.03,.2,gpx));
 roughnessFactor=clamp(roughnessFactor*${(o.r??.70).toFixed(2)}*(.62+.74*g1)+.10*(g2-.5),.2,1.);`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=dent(-vViewPosition,normal,gh*(1.-smoothstep(.10,.7,gpx)));')};
/* 遠遠的高塔和金字塔不要被霧蓋掉太多 */
const FAR=k=>'#ifdef USE_FOG\n float ff=(1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth))*'+k.toFixed(2)+';gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);\n#endif';
const skins=new Map();W.skin=(T,env,o={})=>{const key=(o.far||1)+':'+(o.cut||'')+':'+(env?1:0)+':'+(o.side||0);if(skins.has(key)&&skins.get(key).envMap===env)return skins.get(key);const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMap:env||null,envMapIntensity:.62,side:o.side||T.FrontSide});m.userData.env0=.62;
 m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec2 fin;varying vec2 vF;varying vec3 vW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vF=fin;\n#ifdef USE_INSTANCING\n vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#else\n vW=(modelMatrix*vec4(position,1.)).xyz;\n#endif');
  sh.fragmentShader='varying vec2 vF;varying vec3 vW;\n'+NOISE+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float wx=length(fwidth(vW)),near1=1.-smoothstep(.02,.16,wx),near2=1.-smoothstep(.12,.9,wx);float stone=(1.-vF.y)*(1.-.75*vF.x);
 float n1=sn3(vW*vec3(.9,1.7,.9)),n2=sn3(vW*vec3(4.1,6.3,4.1)+7.),n3=near1>0.?sn3(vW*23.):.5;
 diffuseColor.rgb*=1.+stone*((n1-.5)*.30+(n2-.5)*.26*near2+(n3-.5)*.30*near1);
 diffuseColor.rgb*=1.-(1.-vF.y)*vF.x*.16*smoothstep(.52,.74,n2)*near2; /* 磨光的石頭裡有深色斑點 */`)
  /* 很斜的角度反光收一點，不然整塊會反射成天空的灰白色 */.replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(mix(.96,.17,vF.x)*(.80+.42*n1)+.12*(n2-.5),.12,1.);{float gz=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.92),smoothstep(.66,.94,gz));}')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=vF.y*.80;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vF.y*vec3(.20,.17,.10);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 float hh=((n1-.5)*.10+(n2-.5)*.062*near2+(n3-.5)*.012*near1)*mix(1.,.10,max(vF.x,vF.y));normal=dent(-vViewPosition,normal,hh);`);
  if(o.far)sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',FAR(o.far))};
 m.customProgramCacheKey=()=>'desertSkin3'+key;skins.set(key,m);W.lit.push(m);return m};
/* 模型裡薄薄一片、只有正面的布（大石像的頭巾）補上背面：開口的邊很多的那幾塊，反過來再放一次 */
W.lined=(T,g)=>{const p=g.attributes.position,n=g.attributes.normal,ix=g.index,ids=new Map(),id=[];for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*3e3)+','+Math.round(p.getY(i)*3e3)+','+Math.round(p.getZ(i)*3e3);let q=ids.get(k);if(q===undefined)ids.set(k,q=ids.size);id.push(q)}
 const par=[...Array(ids.size).keys()],f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a},E=new Map(),N=ids.size,tri=[];for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)],q=t.map(a=>id[a]);if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue;tri.push(t);par[f(q[0])]=f(q[1]);par[f(q[1])]=f(q[2]);for(let k=0;k<3;k++){const a=q[k],b=q[(k+1)%3],e=a<b?a*N+b:b*N+a;E.set(e,(E.get(e)||0)+1)}}
 const open=new Map();for(const [e,c] of E)if(c===1){const r=f(Math.floor(e/N));open.set(r,(open.get(r)||0)+1)}
 const P=[],Q=[],I=[],back=new Map();for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Q.push(n.getX(i),n.getY(i),n.getZ(i))}const flip=i=>{let q=back.get(i);if(q===undefined){back.set(i,q=P.length/3);P.push(p.getX(i),p.getY(i),p.getZ(i));Q.push(-n.getX(i),-n.getY(i),-n.getZ(i))}return q};
 for(const t of tri){I.push(...t);if((open.get(f(id[t[0]]))||0)>30)I.push(flip(t[2]),flip(t[1]),flip(t[0]))}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(Q,3));G.setIndex(I);return G};
/* ================= 石匠：把很多塊石頭收成一個模型 ================= */
W.mason=(T,env)=>{const P=[],N=[],C=[],F=[],I=[],q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),n3=new T.Matrix3(),cs=new Map();
 const rgb=c=>{if(Array.isArray(c))return c;let r=cs.get(c);if(!r){const k=new T.Color(c).convertSRGBToLinear();cs.set(c,r=[k.r,k.g,k.b])}return r};
 let seed=1;const rn=()=>((seed=(seed*48271)%2147483647)/2147483647);
 const M={P,N,C,F,I,rn,rgb,seed:s=>{seed=(s*7919+13)%2147483646+1},fin:[.18,0],base:new T.Matrix4(),dark:0};
 const G=new T.Matrix4(),L=new T.Matrix4();
 /* 底下比較暗：y 離地面多近 */
 const push=(x,y,z,nx,ny,nz,c,f,k=1)=>{P.push(x,y,z);N.push(nx,ny,nz);C.push(c[0]*k,c[1]*k,c[2]*k);F.push(f[0],f[1])};
 M.tone=(c,a=.12)=>{const r=rgb(c),k=1+(rn()-.5)*2*a,w=1+(rn()-.5)*.06;return [r[0]*k*w,r[1]*k,r[2]*k/w]};
 M.quad=(a,b,c,d,col,f=M.fin,k=null)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const o=P.length/3,cc=rgb(col);[a,b,c,d].forEach((p,i)=>push(p[0],p[1],p[2],nx,ny,nz,cc,f,k?k[i]:1));I.push(o,o+1,o+2,o,o+2,o+3)};
 M.tri=(a,b,c,col,f=M.fin)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const o=P.length/3,cc=rgb(col);for(const p of [a,b,c])push(p[0],p[1],p[2],nx,ny,nz,cc,f);I.push(o,o+1,o+2)};
 M.put=(geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,f=M.fin)=>{L.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),new T.Vector3(sx,sy,sz));G.multiplyMatrices(M.base,L);n3.getNormalMatrix(G);const p=geo.attributes.position,nn=geo.attributes.normal,o=P.length/3,cc=rgb(c);const a=new T.Vector3();for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(G);const X=a.x,Y=a.y,Z=a.z;a.fromBufferAttribute(nn,i).applyMatrix3(n3).normalize();push(X,Y,Z,a.x,a.y,a.z,cc,f)}const ix=geo.index;for(let i=0,k=ix?ix.count:p.count;i<k;i++)I.push(o+(ix?ix.getX(i):i));return M};
 /* 有倒角的石塊。b 是倒角寬度（公尺），尺寸不同倒角也一樣寬，才像真的切出來的。
    底面一定要做（屋簷、門廊的天花板、疊起來的石塊，從下面看才不會看穿）；確定壓在地上看不到的才寫 bottom:0 */
 M.block=(c,x,y,z,w,h,d,o={})=>{const b=min(o.b??.07,w*.3,h*.3,d*.3),X=w/2,Y=h/2,Z=d/2;L.compose(v.set(x,y,z),q.setFromEuler(e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new T.Vector3(1,1,1));G.multiplyMatrices(M.base,L);const f=o.f||M.fin,col=rgb(c),bot=o.bottom!==0,a=new T.Vector3(),tr=(p)=>{a.set(p[0],p[1],p[2]).applyMatrix4(G);return [a.x,a.y,a.z]};const Q=(p0,p1,p2,p3)=>M.quad(tr(p0),tr(p1),tr(p2),tr(p3),col,f);
  const i=X-b,j=Y-b,k=Z-b;Q([-i,-j,Z],[i,-j,Z],[i,j,Z],[-i,j,Z]);Q([i,-j,-Z],[-i,-j,-Z],[-i,j,-Z],[i,j,-Z]);Q([X,-j,k],[X,-j,-k],[X,j,-k],[X,j,k]);Q([-X,-j,-k],[-X,-j,k],[-X,j,k],[-X,j,-k]);Q([-i,Y,k],[i,Y,k],[i,Y,-k],[-i,Y,-k]);if(bot)Q([-i,-Y,-k],[i,-Y,-k],[i,-Y,k],[-i,-Y,k]);
  /* 邊 */Q([-i,j,Z],[i,j,Z],[i,Y,k],[-i,Y,k]);Q([i,j,-Z],[-i,j,-Z],[-i,Y,-k],[i,Y,-k]);Q([X,j,k],[X,j,-k],[i,Y,-k],[i,Y,k]);Q([-X,j,-k],[-X,j,k],[-i,Y,k],[-i,Y,-k]);Q([i,-j,Z],[X,-j,k],[X,j,k],[i,j,Z]);Q([-X,-j,k],[-i,-j,Z],[-i,j,Z],[-X,j,k]);Q([X,-j,-k],[i,-j,-Z],[i,j,-Z],[X,j,-k]);Q([-i,-j,-Z],[-X,-j,-k],[-X,j,-k],[-i,j,-Z]);
  if(bot){Q([-i,-Y,k],[i,-Y,k],[i,-j,Z],[-i,-j,Z]);Q([i,-Y,-k],[-i,-Y,-k],[-i,-j,-Z],[i,-j,-Z]);Q([X,-j,-k],[X,-j,k],[i,-Y,k],[i,-Y,-k]);Q([-X,-j,k],[-X,-j,-k],[-i,-Y,-k],[-i,-Y,k])}
  /* 上面、下面各四個角 */for(const [s,t] of [[1,1],[1,-1],[-1,-1],[-1,1]])for(const g of bot?[1,-1]:[1]){const p=tr([s*i,g*j,t*Z]),r=tr([s*X,g*j,t*k]),u=tr([s*i,g*Y,t*k]);s*t*g>0?M.tri(p,r,u,col,f):M.tri(r,p,u,col,f)}return M};
 const g={};M.G=g;const geo=(k,f)=>g[k]||(g[k]=f());
 /* 彎管的兩頭封起來（羊角、貓尾巴、船的肋骨，從前面看才不是空心的）。loops：頭、尾兩圈的頂點編號 */
 const plug=(G2,A,B,A1,B1)=>{const p=[...G2.attributes.position.array],n=[...G2.attributes.normal.array],ix=[...G2.index.array],mid=L=>{const m=[0,0,0];for(const i of L)for(let k=0;k<3;k++)m[k]+=p[i*3+k]/L.length;return m};for(const [L,L1] of [[A,A1],[B,B1]]){const c=mid(L),d=mid(L1),t=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],l=hypot(...t)||1,o=p.length/3;p.push(...c);n.push(t[0]/l,t[1]/l,t[2]/l);for(const i of L){p.push(p[i*3],p[i*3+1],p[i*3+2]);n.push(t[0]/l,t[1]/l,t[2]/l)}for(let i=1;i<=L.length;i++){const a=o+i,b=o+1+i%L.length,u=[0,1,2].map(k=>p[a*3+k]-c[k]),w=[0,1,2].map(k=>p[b*3+k]-c[k]),s=(u[1]*w[2]-u[2]*w[1])*t[0]+(u[2]*w[0]-u[0]*w[2])*t[1]+(u[0]*w[1]-u[1]*w[0])*t[2];s>0?ix.push(o,a,b):ix.push(o,b,a)}}const G3=new T.BufferGeometry();G3.setAttribute('position',new T.Float32BufferAttribute(p,3));G3.setAttribute('normal',new T.Float32BufferAttribute(n,3));G3.setIndex(ix);G2.dispose();return G3};
 M.box=(c,x,y,z,w,h,d,o={})=>M.put(geo('box',()=>new T.BoxGeometry(1,1,1)),c,x,y,z,o.rx||0,o.ry||0,o.rz||0,w,h,d,o.f);
 M.cyl=(c,x,y,z,r0,r1,h,o={})=>{const n=o.n||14,k=(r1/r0).toFixed(3);return M.put(geo('cyl'+k+'_'+n+(o.open?'o':''),()=>new T.CylinderGeometry(r1/r0,1,1,n,1,!!o.open)),c,x,y,z,o.rx||0,o.ry||0,o.rz||0,r0,h,r0*(o.sz||1),o.f)};
 M.ball=(c,x,y,z,a,b=a,d=a,o={})=>M.put(geo('ball'+(o.n||14),()=>new T.SphereGeometry(1,o.n||14,max(6,(o.n||14)*.7|0))),c,x,y,z,o.rx||0,o.ry||0,o.rz||0,a,b,d,o.f);
 M.ring=(c,x,y,z,r,t,o={})=>M.put(geo('ring'+(t/r).toFixed(3)+(o.arc||'')+'_'+(o.m||8)+'_'+(o.n||32),()=>{const m=o.m||8,n=o.n||32,G2=new T.TorusGeometry(1,t/r,m,n,o.arc||TAU);if(!o.arc)return G2;const at=i=>[...Array(m).keys()].map(j=>(n+1)*j+i);return plug(G2,at(0),at(n),at(1),at(n-1))}),c,x,y,z,o.rx||0,o.ry||0,o.rz||0,r,r*(o.sy||1),r,o.f);
 M.lathe=(c,pts,x,y,z,o={})=>{const G2=new T.LatheGeometry(pts.map(p=>new T.Vector2(max(.0001,p[0]),p[1])),o.n||20);M.put(G2,c,x,y,z,o.rx||0,o.ry||0,o.rz||0,o.s||1,o.s||1,(o.s||1)*(o.sz||1),o.f);G2.dispose();return M};
 M.rod=(c,a,b,r,r2=r,o={})=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length(),G2=new T.CylinderGeometry(r2,r,l,o.n||8);G2.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())));A.lerp(B,.5);M.put(G2,c,A.x,A.y,A.z,0,0,0,1,1,1,o.f);G2.dispose();return M};
 M.tube=(c,pts,r,o={})=>{const sg=o.seg||pts.length*4,m=o.n||7,at=i=>[...Array(m).keys()].map(j=>i*(m+1)+j),G2=plug(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),sg,r,m),at(0),at(sg),at(1),at(sg-1));M.put(G2,c,0,0,0,0,0,0,1,1,1,o.f);G2.dispose();return M};
 M.at=(x,y,z,ry=0,s=1)=>{M.base.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(s,s,s));return M};
 M.home=()=>{M.base.identity();return M};
 M.mesh=(name,o={})=>{const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('normal',new T.Float32BufferAttribute(N,3));ge.setAttribute('color',new T.Float32BufferAttribute(C,3));ge.setAttribute('fin',new T.Float32BufferAttribute(F,2));ge.setIndex(I);ge.computeBoundingSphere();const m=new T.Mesh(ge,W.skin(T,env,o));m.name=name;m.castShadow=o.cast!==false;m.receiveShadow=true;return m};
 /* 一圈一圈疊起來的石塊：n 個面，r(y) 是那個高度從中心到牆面的距離 */
 /* 一層一層的石牆。o.r(y)＝外皮在高度 y 的半徑（離中心多遠）。
    石塊躲在外皮裡面（前面＝這一層上緣的半徑），磨光的外牆蓋在石塊外面，跟真的金字塔一樣。
    12/26 主委「金字塔破圖有點怪」：以前石塊比外牆還凸，墊底的暗色石板又比轉角寬，交界的地方就戳出一片一片的三角形。
    現在轉角、缺口、外牆和石塊交界都有側面；墊底是一個封起來的盒子，石塊之間是 V 形的凹槽，兩塊的邊剛好碰在一起，從哪個角度看都不會看穿。
    pick 回傳：{} 石塊、{in} 往裡縮、{slope} 磨光的外牆（gap:0＝密接沒有縫，遠遠的地方用，才不會一點一點地閃）、{skip:1} 缺一塊（凹洞）、{skip:2} 真的門洞。 */
 M.courses=o=>{const n=o.n||4,tn=tan(PI/n),X=o.x||0,Y=o.y||0,Z=o.z||0,bk=o.back||'#6d4a33',deep=o.deep??.5,rows=[],cl=(u,d)=>max(-d*tn,min(d*tn,u));let yy=o.y0;while(yy<o.y1-.05){let h=o.h(yy);if(yy+h>o.y1-.25)h=o.y1-yy;rows.push([yy,yy+h]);yy+=h}
  rows.forEach(([y,yt],j)=>{const r0=o.r(y),r1=o.r(yt),top=j===rows.length-1,rf=r1,q0=max(.02,r1-deep),up=top?.27:o.r(rows[j+1][1]),q1=top?.02:max(.02,up-deep),din=max(.02,up-.25),ya=y,yb=yt,h=yt-y;
   for(let k=0;k<n;k++){const a=(o.rot||0)+k*TAU/n,sn=sin(a),cn=cos(a),W3=(u,d,v)=>[X+u*cn+d*sn,Y+v,Z-u*sn+d*cn];
    /* 墊底的盒子 */if(!o.nob)for(const [a0,a1] of (o.hole&&o.hole(k,y,yt,q0*tn)||[[-q0*tn,q0*tn]])){M.quad(W3(a0,q0,y),W3(a1,q0,y),W3(a1,q0,yt),W3(a0,q0,yt),bk,[.05,0]);if(q1<q0)M.quad(W3(a0,q0,yt),W3(a1,q0,yt),W3(cl(a1,q1),q1,yt),W3(cl(a0,q1),q1,yt),bk,[.05,0])}
    /* 先把這一排切好，才知道隔壁是什麼 */const L=rf*tn,R=[];let u=-L,i=0;while(u<L-.02){let w=o.w(y)*(.72+.56*rn());if(i===0&&j%2)w*=.6;if(u+w>L-o.w(y)*.45)w=L-u;const u1=u+w,F1=i===0,E1=u1>L-.02,edge=F1||E1,st=o.pick?o.pick(k,(u+u1)/2,y,yt,L,edge)||{}:{},t=st.skip===2?3:st.skip?2:st.slope?1:0;
     R.push({u,u1,F1,E1,st,t,d:t===0?(edge?rf:rf+(rn()-.5)*(o.j??.09)-(st.in||0)+(st.out||0)):t===1?1e3:t===2?q0:rf-1.2});u=u1;i++}
    for(let i=0;i<R.length;i++)if(R[i].t===1&&(R[i].st.gap??1)&&(!i||R[i-1].t!==1)){let j2=i;while(R[j2+1]&&R[j2+1].t===1)j2++;const s0=R[i].st.slope-.035,e0=r0+s0,e1=r1+s0,a=R[i],b=R[j2];M.quad(W3(a.F1?-e0*tn:a.u,e0,y),W3(b.E1?e0*tn:b.u1,e0,y),W3(b.E1?e1*tn:b.u1,e1,yt),W3(a.F1?-e1*tn:a.u,e1,yt),a.st.c||bk,[.06,0],[.36,.36,.36,.36])}
    R.forEach((p,i)=>{if(p.t===3)return;const {u,u1,F1,E1,st,d}=p,pl=R[i-1],pr=R[i+1];
     if(p.t===2){/* 缺一塊：看得到凹洞的地板和頂 */const A=F1?-rf*tn:u,B=E1?rf*tn:u1,c=M.tone(bk,.1);M.quad(W3(A,rf+.02,y+.004),W3(B,rf+.02,y+.004),W3(cl(B,q0),q0,y+.004),W3(cl(A,q0),q0,y+.004),c,[.08,0]);/* 頂只到上一層蓋得到的地方（最上面一排沒有頂） */const qe=top?0:min(rf,up+.06);if(qe>q0){const v=yt-.004,a0=cl(A,q0),b0=cl(B,q0),a1=cl(A,qe),b1=cl(B,qe);M.quad(W3(a0,q0,v),W3(b0,q0,v),W3(b1,qe,v),W3(a1,qe,v),c,[.05,0],[.6,.6,.6,.6]);M.quad(W3(a1,qe,v),W3(b1,qe,v),W3(b0,q0,v),W3(a0,q0,v),c,[.08,0])}return}
     const c=M.tone(st.c||o.c,st.a??o.a??.12),f=st.f||o.f||M.fin,ao=st.ao??1,S=[.74*ao,.74*ao,.86,.86];
     if(p.t===1){const s0=st.slope,e0=r0+s0,e1=r1+s0,ri=q0,gs=(st.gap??1)*.0095,yc=y+(st.gap??1)*.008,A0=F1?-e0*tn:u+gs,A1=F1?-e1*tn:u+gs,B0=E1?e0*tn:u1-gs,B1=E1?e1*tn:u1-gs,/* 只有朝外的那一面磨光；上緣、底、側面是粗的，不然斜斜看過去會反射成一條死白，像破圖 */fr=[.06,0];
      M.quad(W3(A0,e0,yc),W3(B0,e0,yc),W3(B1,e1,yb),W3(A1,e1,yb),c,f);M.quad(W3(A1,e1,yb),W3(B1,e1,yb),W3(cl(B1,din),din,yb),W3(cl(A1,din),din,yb),c,fr,[.92,.92,.7,.7]);M.quad(W3(cl(A0,ri),ri,ya),W3(cl(B0,ri),ri,ya),W3(B0,e0,ya),W3(A0,e0,ya),c,fr,[.5,.5,.5,.5]);
      if(F1||pl&&pl.t!==1){const x=F1?-ri*tn:A0;M.quad(W3(x,ri,ya),W3(A0,e0,ya),W3(A1,e1,yb),W3(x,ri,yb),c,fr,S)}if(E1||pr&&pr.t!==1){const x=E1?ri*tn:B0;M.quad(W3(B0,e0,ya),W3(x,ri,ya),W3(x,ri,yb),W3(B1,e1,yb),c,fr,S)}return}
     const b=min(o.b??.06,h*.22,(u1-u)*.2),A=F1?-d*tn:u,B=E1?d*tn:u1,Af=F1?A:A+b,Bf=E1?B:B-b,db=d-b,At=F1?-db*tn:A,Bt=E1?db*tn:B,kb=[.72*ao,.72*ao,1,1],gv=.5*ao;
     M.quad(W3(Af,d,ya),W3(Bf,d,ya),W3(Bf,d,yb-b),W3(Af,d,yb-b),c,f,kb);/* 上面那塊幾乎切齊的牆（塔門、燈塔）：縫的底下多一條深色的細線，石縫才俐落。像金字塔那樣退一階的不用 */const e=!top&&d-up<.22?min(.02,b*.45):0,dk=[.05,0];
     if(e){const Ae=F1?-(db+e)*tn:A+e,Be=E1?(db+e)*tn:B-e;M.quad(W3(Af,d,yb-b),W3(Bf,d,yb-b),W3(Be,db+e,yb-e),W3(Ae,db+e,yb-e),c,f,[1,1,.8*ao,.8*ao]);M.quad(W3(Ae,db+e,yb-e),W3(Be,db+e,yb-e),W3(Bt,db,yb),W3(At,db,yb),bk,dk,[.8,.8,.5,.5]);
      if(!F1){M.quad(W3(A,db,ya),W3(Ae,db+e,ya),W3(Ae,db+e,yb-e),W3(A,db,yb),bk,dk,[.5,.8,.8,.5]);M.quad(W3(Ae,db+e,ya),W3(Af,d,ya),W3(Af,d,yb-b),W3(Ae,db+e,yb-e),c,f,[.6*ao,.72*ao,1,.8*ao])}if(!E1){M.quad(W3(Be,db+e,ya),W3(B,db,ya),W3(B,db,yb),W3(Be,db+e,yb-e),bk,dk,[.8,.5,.5,.8]);M.quad(W3(Bf,d,ya),W3(Be,db+e,ya),W3(Be,db+e,yb-e),W3(Bf,d,yb-b),c,f,[.72*ao,.6*ao,.8*ao,1])}}
     else{M.quad(W3(Af,d,yb-b),W3(Bf,d,yb-b),W3(Bt,db,yb),W3(At,db,yb),c,f);/* 凹槽底下比較暗 */if(!F1)M.quad(W3(A,db,ya),W3(Af,d,ya),W3(Af,d,yb-b),W3(A,db,yb),c,f,[gv*.8,.72*ao,1,gv]);if(!E1)M.quad(W3(Bf,d,ya),W3(B,db,ya),W3(B,db,yb),W3(Bf,d,yb-b),c,f,[.72*ao,gv*.8,gv,1])}
     if(db>din)M.quad(W3(At,db,yb),W3(Bt,db,yb),W3(cl(Bt,din),din,yb),W3(cl(At,din),din,yb),c,f,[1,1,.74,.74]);
     /* 比隔壁凸出來的時候，看得到的側面；轉角也封起來 */const low=q=>q.t===0?q.d-min(o.b??.06,h*.22,(q.u1-q.u)*.2):q.t===1?1e3:q0;if(!F1&&low(pl)<db-1e-4)M.quad(W3(A,low(pl),ya),W3(A,db,ya),W3(A,db,yb),W3(A,low(pl),yb),c,f,S);if(!E1&&low(pr)<db-1e-4)M.quad(W3(B,db,ya),W3(B,low(pr),ya),W3(B,low(pr),yb),W3(B,db,yb),c,f,S);
     if(F1){M.quad(W3(-q0*tn,q0,ya),W3(A,d,ya),W3(A,d,yb-b),W3(-q0*tn,q0,yb-b),c,f,S);M.quad(W3(-q0*tn,q0,yb-b),W3(A,d,yb-b),W3(At,db,yb),W3(-q0*tn,q0,yb),c,f,S)}if(E1){M.quad(W3(B,d,ya),W3(q0*tn,q0,ya),W3(q0*tn,q0,yb-b),W3(B,d,yb-b),c,f,S);M.quad(W3(B,d,yb-b),W3(q0*tn,q0,yb-b),W3(q0*tn,q0,yb),W3(Bt,db,yb),c,f,S)}})}});return M};
 return M};
})();
