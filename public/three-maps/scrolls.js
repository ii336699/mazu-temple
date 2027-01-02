/* 雲湖 · 畫中行旅. Positions in metres. The same solids are used for
 * the scroll camera and walking. Pigment is projected in world space;
 * turn the scroll and its local material is revealed under the brushwork. */
(()=>{
'use strict';
const Z=window.TianhouZones=window.TianhouZones||{};
for(const id of ['shuge','taiye','qianli','bian'])Z[id]=(T,scene)=>build(T,scene,id);
// Reuse the Song figures without constructing the river, the city or its animation atlas.
Z.bian.figures=(T,options)=>build(T,new T.Scene(),'bian',options);
async function build(T,scene,id,figures){const breath=window.LakeBreath||(()=>{}),due=breath.due||(()=>false);
const lotus=id==='taiye',blue=id==='qianli',town=id==='bian',room=id==='shuge';
const V=(...a)=>new T.Vector3(...a),{sin,cos,PI,abs,max,min,pow,hypot,sqrt}=Math,tau=PI*2;
let seed=7715;function r(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const pick=a=>a[Math.floor(r(0,a.length))],clamp=x=>min(1,max(0,x)),sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},mix=(a,b,t)=>a+(b-a)*t;
const color=h=>Array.isArray(h)?h:[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],shade=(h,s)=>color(h).map(q=>q*s),tint=(h,k,t)=>color(h).map((q,i)=>mix(q,color(k)[i],clamp(t)));
const W=blue?204.8:town?110:42,H=blue?78.4:town?41.31:39.34,S=blue?.19:town?.43:.38,C=sqrt(1-S*S),A=blue?.74:town?.355:.74;
/* 牛、驢、豬：tools/yunhu/beasts.py 捏好的，一邊蓋城一邊下載 */
const herd64=town&&!figures?(async()=>{for(let i=0;i<2;i++)try{const r=await fetch('/three-maps/models/beasts.bin?v=1');if(r.ok)return await r.arrayBuffer()}catch(e){}console.warn('上河圖的牲口沒有載入');return null})():null;
const loader=new T.TextureLoader(),art=async file=>{let t=await loader.loadAsync('/three-maps/'+file+'.jpg');t.anisotropy=4;return t};
const painting=room||figures?null:await art(id);
scene.fog=null;scene.background=new T.Color(0x30271f);scene.children.forEach(o=>{if(o.isLight)o.castShadow=false});
let now={value:0},match={value:0},painter={value:painting},mir={value:null},mvp={value:new T.Matrix4()},axis={value:new T.Vector3()},out=[];
const uniform={moment:now,match,pigment:painter,reflection58:mir,mirrorMatrix:mvp,bow:axis};
const common=`
varying vec3 P,N,tone;
uniform float moment,match;
uniform sampler2D pigment,reflection58;
uniform mat4 mirrorMatrix;
uniform vec3 bow;
float seed(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(seed(a),seed(a+vec2(1.,0.)),f.x),mix(seed(a+vec2(0.,1.)),seed(a+1.),f.x),f.y);}
void finish(vec3 c){
 vec2 uv=vec2(.5+P.x/${W.toFixed(3)},1.-${A}-(P.z*${S}-P.y*${C})/${H});
 float d=length(cameraPosition-P);
 vec3 haze=${/* 千里江山圖：天空、遠山、水都用原畫那塊絹布的顏色 */blue?'vec3(.80,.655,.42)':town?'vec3(.79,.64,.43)':'vec3(.79,.739,.519)'};
 if(${!room})c=mix(c,haze,smoothstep(${blue?'24.,221.':lotus?'11.,67.':town?'30.,170.':'19.,94.'},d)*${town?'.66':'.72'}*(1.-smoothstep(310.,340.,d))*(1.-smoothstep(.001,.30,match)));
 if(match>0.){
  ${blue?'float mist=smoothstep(57.,155.,-P.z)+.15*smoothstep(98.,146.,abs(P.x)); c=mix(c,vec3(.776,.636,.377),clamp(mist*.966,0.,1.));':town?'c=mix(c,vec3(.772,.598,.4),smoothstep(23.,79.,-P.z)*.84);':'c=mix(c,vec3(.54,.421,.239),smoothstep(17.,47.,-P.z)*.965);'}
 }
 ${town?'if(match<1.){float l=dot(c,vec3(.299,.587,.114)),l2=mix(.17+.70*l,.26+.56*l,smoothstep(6.,45.,d));vec3 g=mix(c*(l2/max(.03,l)),vec3(1.20,.96,.65)*l2,.55);c=mix(c,g,(1.-match)*mix(.50,.95,smoothstep(4.,40.,d)));}':''}
 vec2 px=gl_FragCoord.xy;
 if(match>.001){
  vec3 dye=texture2D(pigment,uv).rgb;
  ${town?'dye*=vec3(.738,.719,.755);':lotus?'dye*=1.096;':'dye*=1.045;'}
  c=mix(c,dye,match*${blue?'.905':town?'.914':'mix(.935,1.,smoothstep(.446,.48,length(uv-.5)))'});
 }
 float grain=seed(px)-.5;
 c+=grain*.038+${town?'.018':'.009'}*sin(px.y*2.21)+${town?'.012':'.006'}*sin(px.x*1.95);
 gl_FragColor=vec4(c,1.);
}`;
const vert=`varying vec3 P,N,tone; attribute vec3 color; void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;tone=color;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
const shader=body=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:uniform,vertexShader:vert,fragmentShader:common+body});
const paint=shader(`void main(){
 vec3 n=normalize(N+vec3(.00001)),eye=normalize(cameraPosition-P);
 float edge=abs(dot(n,eye)), light=dot(n,normalize(vec3(-.52,.81,.31)));
 vec2 st=vec2(P.x+.433*P.z,P.y+.76*P.z);
 float grain=noise(st*2.3);float brush=noise(st*vec2(18.,5.)+grain*1.4);
 vec3 c=tone*(.905+.184*light+.074*(grain-.5)+.109*(brush-.5));
 ${town?'c=mix(vec3(.38,.27,.17),c,smoothstep(.07,.26+.10*noise(st*6.),edge));':'c*=.76+.24*smoothstep(.004,.168,edge);'}
 ${room?'c*=.85+.24*smoothstep(-1.,3.,P.y)+.11*cos(length(P.xz)*1.28);if(P.y<.035)c*=.85+.12*noise(vec2(P.x*2.,P.z*25.))+.14*smoothstep(.1,1.,abs(n.y));':''}
 finish(c);}`);
const ink=shader('void main(){finish(tone);}');
let pos=[],col=[],idx=[],lp=[],lc=[],frame=[0,0,0,1,0];
let unit59=1;
const world=([x,y,z])=>[frame[0]+unit59*(x*frame[3]-z*frame[4]),y*unit59+frame[1],frame[2]+unit59*(x*frame[4]+z*frame[3])];
function local(x,y,z,a,f){let old=frame;frame=[...world([x,y,z]),old[3]*cos(a)-old[4]*sin(a),old[4]*cos(a)+old[3]*sin(a)];f();frame=old}
function point(p,c){const x=p[0],z=p[2],k=color(c);pos.push(frame[0]+unit59*(x*frame[3]-z*frame[4]),p[1]*unit59+frame[1],frame[2]+unit59*(x*frame[4]+z*frame[3]));col.push(k[0],k[1],k[2]);return pos.length/3-1}
function stroke(points,c=0x45362a){
 let p=world(points[0]);const k=color(c),r=k[0],g=k[1],b=k[2];for(let i=1;i<points.length;i++){const q=world(points[i]);lp.push(p[0],p[1],p[2],q[0],q[1],q[2]);lc.push(r,g,b,r,g,b);p=q}}
/* 跟 three 的 computeVertexNormals 一樣的算法，直接算陣列，開地圖快一點 */
function normals64(g){const P=g.attributes.position.array,I=g.index.array,N=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=P[c]-P[b],y=P[c+1]-P[b+1],z=P[c+2]-P[b+2],u=P[a]-P[b],v=P[a+1]-P[b+1],w=P[a+2]-P[b+2],p=y*w-z*v,q=z*u-x*w,r=x*v-y*u;N[a]+=p;N[a+1]+=q;N[a+2]+=r;N[b]+=p;N[b+1]+=q;N[b+2]+=r;N[c]+=p;N[c+1]+=q;N[c+2]+=r}for(let i=0;i<N.length;i+=3){const l=Math.sqrt(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}g.setAttribute('normal',new T.BufferAttribute(N,3))}
let coarse64=1;/* 遠的牲口背的貨：同一個畫法，點少一點 */
function surface(n,m,f,c){
 if(coarse64>1){n=max(3,Math.round(n/coarse64));m=m>1?max(2,Math.round(m/coarse64)):1}
 const b0=pos.length/3,i0=idx.length;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 const u=i/n,v=j/m,q=f(u,v),a=point(q,typeof c==='function'?c(u,v,q):c);
 if(i&&j)idx.push(a-n-2,a-1,a,a-n-2,a,a-n-1)
 }if(grids64)grid64(b0,n,m,i0)}
/* 畫人的時候把每一片的格子記下來（grids64 是陣列才記）：
   1. 面有沒有朝外，畫反的自動翻正，不然那一片會比旁邊暗；2. 遠的人照格子抽掉幾排，不會像以前把點黏在一起、領子袖子破掉 */
let grids64=null;
function grid64(b,n,m,i0){
 const W=n+1,B=b*3,D=(i,j)=>{const x=pos[i]-pos[j],y=pos[i+1]-pos[j+1],z=pos[i+2]-pos[j+2];return Math.sqrt(x*x+y*y+z*z)},rows=m<3?[0,m]:[0,Math.floor(m/2),m];let gap=0,Lu=0,Lv=0,score=0;
 for(const j of rows){const r=B+j*W*3;gap=max(gap,D(r,r+n*3));let l=0;for(let i=0;i<n;i++)l+=D(r+i*3,r+i*3+3);Lu=max(Lu,l)}
 const closed=n>2&&gap<.002;for(const i of [0,Math.floor(n/3),Math.floor(n*2/3)]){let l=0;for(let j=0;j<m;j++){const r=B+(j*W+i)*3;l+=D(r,r+W*3)}Lv=max(Lv,l)}
 const sj=max(1,Math.floor(m/3)),si=max(1,Math.floor(n/6));
 for(let j=0;j<m;j+=sj){let ox=0,oy=0,oz=0;if(closed)for(let i=0;i<n;i++){const r=B+(j*W+i)*3,q=r+W*3;ox+=pos[r]+pos[q];oy+=pos[r+1]+pos[q+1];oz+=pos[r+2]+pos[q+2]}ox/=n;oy/=n;oz/=n;
 for(let i=0;i<n;i+=si){const a=B+(j*W+i)*3,e=a+W*3+3,c=a+3,d=a+W*3,ex=pos[e]-pos[a],ey=pos[e+1]-pos[a+1],ez=pos[e+2]-pos[a+2],dx=pos[d]-pos[c],dy=pos[d+1]-pos[c+1],dz=pos[d+2]-pos[c+2],x=pos[a]+pos[e]-ox,y=closed?pos[a+1]+pos[e+1]-oy:0,z=pos[a+2]+pos[e+2]-oz;score+=(dy*ez-dz*ey)*x+(dz*ex-dx*ez)*y+(dx*ey-dy*ex)*z}}
 const flip=score<-2e-7;if(flip)for(let k=i0;k<idx.length;k+=3){const t=idx[k+1];idx[k+1]=idx[k+2];idx[k+2]=t}
 grids64.push({b,n,m,i0,i1:idx.length,closed,flip,Lu,Lv})}
/* 照格子抽點：每一格大約 e 公尺；整片小於 drop 就不畫 */
function thin64(g,e,drop,out){
 const {b,n,m,flip,closed,Lu,Lv}=g;if(max(closed?Lu/3:Lu,Lv)<drop)return;const a=min(n,max(closed?4:1,Math.ceil(Lu/e))),c=min(m,max(1,Math.ceil(Lv/e))),W=n+1,X=i=>Math.round(i*n/a),Y=j=>Math.round(j*m/c)*W+b;
 for(let j=0;j<c;j++)for(let i=0;i<a;i++){const A=Y(j)+X(i),B=Y(j)+X(i+1),D=Y(j+1)+X(i),E=Y(j+1)+X(i+1);if(flip)out.push(A,E,D,A,B,E);else out.push(A,D,E,A,E,B)}}
function flush(name){
 const group=new T.Group();scene.add(group);group.name=name;
 function buffers(p,c){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
 if(idx.length){let g=buffers(pos,col);g.setIndex(idx);normals64(g);group.add(new T.Mesh(g,paint))}
 if(lp.length){let g=buffers(lp,lc);g.setAttribute('normal',g.attributes.color);group.add(new T.LineSegments(g,ink))}
 pos=[];col=[];idx=[];lp=[];lc=[];return group}
function box(x,y,z,w,h,d,c){
 let b=pos.length/3;for(let i=0;i<8;i++)point([x+w*((i&1)-.5),y+h*((i>>1&1)-.5),z+d*((i>>2)-.5)],shade(c,i&2?1:.85));
 for(let k of [0,2,3,0,3,1,4,5,7,4,7,6,0,1,5,0,5,4,2,6,7,2,7,3,0,4,6,0,6,2,1,3,7,1,7,5])idx.push(b+k)}
function beam(a,b,h,c,end=h,n=6){
 const o=V(...a),d=V(...b).sub(o),s=V(0,1,0);if(abs(d.y)>.97*d.length())s.set(1,0,0);
 let q=s.cross(d).normalize(),k=d.clone().cross(q).normalize();
 surface(n,1,(u,v)=>o.clone().addScaledVector(d,v).addScaledVector(q,mix(h,end,v)*cos(u*tau)).addScaledVector(k,mix(h,end,v)*sin(u*tau)).toArray(),c)}
/* 樹幹、樹枝：一整根連續的（12/25 21:08 主委「樹很多都這樣斷很多塊 沒接合上」）。P＝[x,y,z,半徑]…，每一圈共用同一組點，彎的地方不會裂開，末端收圓。直筒 beam 一節一節接會裂，樹不要用。 */
function limb(P,c,n=8,sub=3,knot=0){
 const K=P.length-1,N=K*sub,C=new T.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2]))),rows=[];let e=V(1,0,0);
 for(let i=0;i<=N;i++){
 const t=i/N,g=min(K-1,Math.floor(t*K)),w=t*K-g,d=C.getTangent(t).normalize();
 if(!i&&abs(d.x)>.9)e.set(0,0,1);
 const k=d.clone().cross(e).normalize();e=k.clone().cross(d).normalize();
 rows.push([C.getPoint(t),e.clone(),k.negate(),mix(P[g][3],P[g+1][3],w),d])}
 const [o,a,b,R,d]=rows[N];for(const [q,z] of [[.72,.5],[.02,.72]])rows.push([o.clone().addScaledVector(d,R*z),a,b,R*q,d]);
 const M=rows.length-1;
 surface(n,M,(u,v)=>{const j=Math.round(v*M),[o,a,b,R]=rows[j],t=u*tau,q=R*(1+knot*(.6*sin(3*t+j*.55)+.4*sin(5*t-j*.9)));
 return o.clone().addScaledVector(a,q*cos(t)).addScaledVector(b,q*sin(t)).toArray()},c)}
function ball(x,y,z,w,h,d,c,n=9,m=6){surface(n,m,(u,v)=>[x+w*cos(u*tau)*sin(PI*v),y-h*cos(PI*v),z+d*sin(tau*u)*sin(PI*v)],c)}
function line(n,f,c){stroke(Array.from({length:n+1},(_,i)=>f(i/n)),c)}
const wood=0x855036,deep=0x4d3327,warm=0xb5804b,brass=0xd7a555,wall=0xecd099,slate=blue?0x374e51:0x535154;
let bounds,spawn,lookAt,pitch=-.06,ground=()=>0,walkable=()=>true,landmarks=[],motion=[],obstacles=[];
function stop(x,z,w,d,a){obstacles.push(a?[x,z,w,d,a]:[x,z,w,d])}/* a＝轉的角度，玩家照轉過的方塊擋；路人照舊 */
const free=(x,z)=>!obstacles.some(([a,b,w,d,q])=>{if(!q)return abs(a-x)<w&&abs(b-z)<d;const c=cos(q),s=sin(q),i=x-a,j=z-b;return abs(i*c+j*s)<w&&abs(j*c-i*s)<d});
function spot(name,x,z,a,b,t=-.056){landmarks.push({name,x,z,lookAt:[a,b],pitch:t})}
function tileRoof(x,y,z,w,d,h,glaze=slate){
 for(let side of [-1,1]){
 let f=(u,v)=>[x+(u-.5)*w*(.84+.16*v),y+h*(1-v)**2+.118*h*v+(town?.10:.32)*h*pow(abs(2*u-1),5)*(.31+v),z+side*v*d/2];
 surface(22,8,f,(u,v)=>shade(glaze,.84+.18*v+.1*cos(u*37)));
 let n=Math.ceil(w/.17);
 for(let i=0;i<=n;i++)line(7,v=>f(i/n,v),shade(glaze,town?(i%4?.66:.52):i%4?1.38:1.12));
 for(let i=1,m=town?17:7;i<=m;i++)line(14,u=>f(u,i/m),shade(glaze,town?.70:.63));
 for(let i=0;i<16;i++){let a=f(i/16,1),b=f((i+1)/16,1);beam(a,b,.085,deep);beam([a[0],a[1]-.14,a[2]],[b[0],b[1]-.14,b[2]],.054,warm)}
 for(let i of [0,1])for(let j=0;j<7;j++)beam(f(i,j/7),f(i,(j+1)/7),.085,shade(glaze,1.42))
 }
 beam([x-w*.447,y+h+.08,z],[x+w*.447,y+h+.08,z],.124,glaze);
 for(let s of [-1,1])beam([x+s*w*.388,y+h+.085,z],[x+s*w*.462,y+h+.41,z],.131,glaze,.043)}
/* 方的東西沒有弧面，墨線要自己描 */
function inkBox(x,y,z,w,h,d,c=0x61462c){const a=w/2,b=h/2,e=d/2;for(const i of [-1,1]){for(const k of [-1,1])stroke([[x+i*a,y-b,z+k*e],[x+i*a,y+b,z+k*e]],c);stroke([[x-a,y+i*b,z-e],[x+a,y+i*b,z-e],[x+a,y+i*b,z+e],[x-a,y+i*b,z+e],[x-a,y+i*b,z-e]],c)}}
function house(x,y,z,w=5,d=4,h=3,open=false,rot=0){
 if(!open)rot?stop(x,z,w*.5+.25,d*.45+.25,rot):stop(x,z,w*.48,d*.5);
 local(x,y,z,rot,()=>{
 box(0,.13,0,w+.2,.34,d+.33,0x807460);
 if(!open)box(0,h*.5,0,w*.94,h,d*.83,town?0xc9a573:wall);
 for(let s of [-1,1]){
 for(let i=0;i<5;i++){
 const xx=w*(i*.25-.5);box(xx,h/2,s*d*.49,.145,h,.145,town?0x7a5a3c:deep);
 box(xx,h-.22,s*d*.49,.35,.27,.37,wood);
 if(!open&&i<4){let mid=xx+w*.125,zz=s*d*.426;
 box(mid,h*.51,zz,w*.205,h*.66,.08,town?0x6e5238:deep);
 box(mid,h*.6,zz+.05*s,w*.178,h*.394,.053,i===1?0x553627:0xd7a86b);
 for(let k=-2;k<=2;k++)box(mid+k*w*.033,h*.6,zz+s*.081,.031,h*.41,.038,wood);
 for(let k of [.47,.71])box(mid,h*k,zz+s*.081,w*.182,.047,.046,wood);
 }}
 box(0,h-.07,s*d*.49,w+.4,.19,.19,wood)
 }
 if(town){
 let v=Math.floor(abs(x*37+z*51))%5;
 for(let s of [-1,1]){
  // gable beneath each sweep of roof, and projecting bracket sets
  for(let k of [-1,1]){
   let t=(u,q)=>[s*w*.418,h-.28+(h*.498*(1-u)**2+h*.123*u+.306)*q,k*d*.526*u];
   surface(10,1,t,[0xd0b592,0xba9470,0xdebc8c,0xe3b774,0xceaa79][v]);
   line(10,u=>t(u,.957),deep)
  }
  box(s*w*.436,h-.052,0,.155,.239,d+.21,deep);
  box(s*w*.44,h+.47*h*.5,0,.13,.51*h,.16,wood);
  for(let j=-2;j<3;j++)beam([j*w*.241,h-.793,s*d*.481],[j*w*.241,h+.078,s*(d*.5+.585)],.082,wood,.052,4);
  if((v===2||v===4)&&w<11)for(let j of [-1,1])silk59(j*w*.376,h-.41,s*(d*.5+.33),.658,v===2?0xc65e31:0xf6ca75)
 }
 tileRoof(0,h,0,w+1.4,d+1.45,h*.495,[0x9a7a58,0xa08060,0x94754f,0xa68863,0x8f7252][v]);inkBox(0,h*.5,0,w*.945,h,d*.835);inkBox(0,.13,0,w+.21,.35,d+.34)
 }else tileRoof(0,h,0,w+1.4,d+1.45,h*.495)
 })}
function tree(x,y,z,h,bare=false){
 const trunk=bare?0x594231:0x4b4230;
 const P=[[x,y-.19,z,h*.0535],[x,y+.03*h,z,h*.0425]];const sign=r(-.22,.22);
 for(let i=1;i<=5;i++){
 let a=[x+sign*i*h/5+.056*h*sin(i*1.2),y+h*i/5,z+.04*h*sin(i)];P.push([...a,h*(5.4-i)*.008]);
 if(i===1)continue;
 for(let j=0;j<(bare?4:2);j++){
 let angle=r(0,tau),w=h*r(.16,.34)*(1.4-.15*i),q=[a[0]+w*cos(angle),a[1]+w*r(.4,.92),a[2]+w*sin(angle)];
 beam(a,q,h*.013,trunk,h*.005,4);
 for(let k=-1;k<=1;k++){
 let p=[q[0]+.52*w*cos(angle+k),q[1]+w*r(.11,.55),q[2]+.52*w*sin(angle+k)];
 if(bare){for(let t=0;t<4;t++)stroke([a,q,p,[p[0]+r(-.6,.6),p[1]+r(.4,1.75),p[2]+r(-.5,.5)]],0x654c36)}
 else{stroke([q,p],trunk);ball(...p,w*.54,w*.32,w*.53,pick([0x485e39,0x526840,0x839052,0x364f3b]),6,4)}
 }
 }}
 limb(P,trunk,7,2)}

function silk59(x,y,z,h=1,c=0xffbc58){
 local(x,y,z,0,()=>{
 beam([0,.37*h,0],[0,.83*h,0],.019*h,brass);
 let f=(a,t)=>[.257*h*cos(a*tau)*(.65+.35*sin(t*PI)),h*(t-.5)*.69,.257*h*sin(a*tau)*(.65+.35*sin(t*PI))];
 surface(24,12,f,(u,v)=>shade(c,.85+.37*sin(v*PI)));
 for(let i=0;i<12;i++)line(9,t=>f(i/12,t),0xaa5526);
 for(let j of [-1,1]){beam([0,j*.326*h,0],[0,j*.407*h,0],h*.182,deep,h*.166,12);beam([0,j*.356*h,0],[0,j*.372*h,0],.19*h,brass,.19*h,12)}
 beam([0,-.4*h,0],[0,-.77*h,0],.021*h,0xab341d,.058*h,10);
 ball(0,-.515*h,0,.056*h,.076*h,.056*h,brass,7,5)
 })
}
function vessel(x,y,z,L,B,angle,awning=true){
 local(x,y,z,angle,()=>{
 const hull=(u,v)=>[B*.5*(.66+.34*v)*(.22+.78*pow(sin(PI*u),.55)),B*(.28*v+.21*pow(abs(2*u-1),4)-.091),(u-.5)*L];
 for(let s of [-1,1]){
 let f=(u,v)=>{let p=hull(u,v);p[0]*=s;return p};
 surface(20,4,f,(u,v)=>shade(wood,.64+.55*v));
 for(let k=1;k<=4;k++)line(20,u=>f(u,k/4),deep);
 for(let k=0;k<20;k++)beam(f(k/20,1),f((k+1)/20,1),.024*B,warm);
 }
 surface(20,1,(u,v)=>{let p=hull(u,.76);p[0]*=v*2-1;return p},0xb88854);
 for(let i=1;i<20;i++)stroke([[-hull(i/20,.76)[0],hull(i/20,.76)[1]+.009,(i/20-.5)*L],hull(i/20,.76)],deep);
 if(awning){
 let f=(u,v)=>[B*.416*cos(u*PI),B*(.229+.431*sin(u*PI)),L*(v*.48-.18)];
 surface(18,6,f,0x9c7950);for(let i=0;i<=8;i++)line(20,t=>f(t,i/8),deep);
 for(let i=0;i<18;i++)line(4,t=>f(i/18,t),0xc59d61);
 }
 })}
let water,rt,craft,blade,dome,seer=null;
if(!room&&!figures){
 const sky=shader(`void main(){
 vec3 v=normalize(P-cameraPosition);if(match>0.)v.y+=.22;
 float cloud=noise(v.xz*4.+moment*.002+v.y*4.)*.58+noise(v.xz*7.+v.y*16.)*.3+noise(v.xz*14.+v.y*37.)*.12;
 vec3 c=mix(${blue?'vec3(.865,.705,.455)':town?'vec3(.80,.65,.43)':'vec3(.94,.82,.604)'},${blue?'vec3(.60,.525,.325)':lotus?'vec3(.387,.53,.446)':'vec3(.74,.59,.39)'},smoothstep(-.035,.68,v.y+.36*(cloud-.5)));
 c+=${town||blue?'.03*smoothstep(.41,.79,cloud)':'.115*smoothstep(.41,.79,cloud)+.18*smoothstep(.996,.999,dot(v,normalize(vec3(-.44,.32,-1.))))'};
 finish(c);}`);
 sky.side=T.BackSide;dome=new T.Mesh(new T.SphereGeometry(353,40,32),sky);scene.add(dome);dome.renderOrder=-3;dome.frustumCulled=false;
 const liquid=shader(`void main(){
 vec2 q=P.xz;
 float t=moment;
 float d=length(q-cameraPosition.xz);
 float wave=noise(q*vec2(.66,2.3)+vec2(.12*t,.36*t))-.5;
 float f=noise(q*vec2(2.,9.)+wave*.83+vec2(t*.28,t*.5))-.5;
 vec4 ref=mirrorMatrix*vec4(P,1.);
 vec2 st=ref.xy/ref.w*.5+.5;
 st+=vec2(.008*wave,.026*wave+.014*f);
 vec3 mirror=texture2D(reflection58,clamp(st,.002,.998)).rgb;
 if(match>0.)mirror=mix(vec3(.32,.43,.367),vec3(.89,.79,.51),.3);
 float edge=pow(1.-abs(normalize(cameraPosition-P).y),3.);
 vec3 base=${lotus?'vec3(.139,.346,.304)':blue?'vec3(.47,.475,.30)':'vec3(.75,.60,.40)'};
 ${town?'mirror=vec3(.80,.65,.43);':''}vec3 c=mix(base,mirror,${town?'.06+.16*edge':blue?'.17+.33*edge':'.26+.42*edge'})+(.048*wave+.073*f)${town?'*.45':''};
 c+=vec3(.29,.219,.14)*smoothstep(.32,.49,.78*f+.34*wave)*(1.-smoothstep(8.,36.,d))${town?'*.25':blue?'*.5':''};
 if(bow.z>.04)c+=vec3(.18,.27,.236)*pow(max(0.,sin(14.*d-t*6.+wave*4.)),6.)*smoothstep(.78,1.18,d)*(1.-smoothstep(1.,3.,d))*bow.z;
 ${town?"float rq=q.y*1.7+1.9*noise(q*vec2(.21,.5)+vec2(t*.045,0.))+.42*noise(q*vec2(.9,1.6)+7.);float rl=abs(fract(rq)-.5)*2.;float rm=smoothstep(.22,.45,noise(q*vec2(.33,1.3)+vec2(19.+t*.03,3.)));float rfar=max(match,smoothstep(190.,250.,d));float rw=mix(.055+.0016*min(d,95.),.17,rfar);c=mix(c,vec3(.38,.27,.17),mix(.60,.46,rfar)*(1.-smoothstep(rw*.45,rw,rl))*rm*max(rfar,1.-smoothstep(70.,140.,d)));if(match==0.) c=mix(c,vec3(.909,.763,.556),smoothstep(82.,225.,d));":""}
 finish(c);}`);
 rt=new T.WebGLRenderTarget(480,300,{depthBuffer:true});mir.value=rt.texture;
 let floor=new T.PlaneGeometry(1080,1080);floor.rotateX(-PI/2);
 water=new T.Mesh(floor,liquid);scene.add(water);water.name='水上微波';liquid.addEventListener('dispose',()=>{rt.dispose();painting.dispose()});
}
const mirrorCam=new T.PerspectiveCamera();
let wasBook=false,effort=0,last=-5;
// Row in the direction of travel, including sidesteps and turns across ±π.
// Looking around at rest must not swivel the hull under the player.
let rowX=NaN,rowZ=NaN,course=0,bearing=0,steered=false;
function steerBoat(x,z,face,dt){
 const dx=x-rowX,dz=z-rowZ,d=hypot(dx,dz);
 if(!Number.isFinite(d)||d>3){course=bearing=face;effort=0}
 else{
  if(d>.0004)course=Math.atan2(dx,-dz);
  const turn=Math.atan2(sin(course-bearing),cos(course-bearing));
  bearing+=turn*(1-Math.exp(-dt*11));
  effort=mix(effort,dt>0?clamp(d/(7.5*dt)):0,1-Math.exp(-dt*12));
 }
 rowX=x;rowZ=z;steered=true;
 return bearing
}
function update(t,dt,camera,renderer){
 now.value=t;
 let x=camera.position.x,z=camera.position.z;
 const book=camera.userData.scroll58;scene.userData.me58=book?null:[x,z];
 match.value=book?book.strength:0;
 seer=camera;for(let cb of motion)cb(t,dt);
 if(room)return;
 if(book)dome.position.set(0,0,0);else dome.position.copy(camera.position);
 if(craft){
 craft.visible=!book&&camera.position.y<2.52;
 if(craft.visible){
 if(!steered)steerBoat(x,z,-camera.rotation.y,dt);
 const yaw=-bearing;
 craft.position.set(rowX,.032+.029*sin(1.35*t),rowZ);craft.rotation.y=yaw;craft.rotation.z=.014*sin(t*1.8);
 blade.position.copy(craft.position);blade.rotation.set(.28*effort*cos(4*t),yaw+.55*effort*sin(4*t),.06,'YXZ');
 }else rowX=rowZ=NaN;
 steered=false;blade.visible=craft.visible;axis.value.set(x,z,craft.visible?effort:0)
 }
 if(!town&&!book&&renderer.getRenderTarget&&(!wasBook||t-last>.047)){/* 清明上河圖的水幾乎不照影子，不用把整個城再畫一次 */
 last=t;
 let cam=mirrorCam;cam.position.set(x,-camera.position.y,z);
 let dir=camera.getWorldDirection(V());dir.y*=-1;
 cam.up.set(0,-1,0);cam.lookAt(dir.add(cam.position));cam.projectionMatrix.copy(camera.projectionMatrix);cam.updateMatrixWorld(true);
 mvp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 let saved=renderer.getRenderTarget(),auto=renderer.shadowMap.needsUpdate;
 water.visible=false;if(town&&scene.userData.foam60)scene.userData.foam60.visible=false;renderer.shadowMap.needsUpdate=false;
 const m35=window.MZ_MEM35,u35=m35?.upd;if(m35)m35.upd=1;try{renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam)}finally{if(m35)m35.upd=u35;renderer.setRenderTarget(saved);water.visible=true;if(town&&scene.userData.foam60)scene.userData.foam60.visible=true;renderer.shadowMap.needsUpdate=auto}
 wasBook=true;
 }else if(book)wasBook=false;
}
function bookView(cam,angle,lift){
 const aspect=cam.aspect,tw=max(W,H*aspect),th=tw/aspect;
 cam.projectionMatrix.makeOrthographic(-tw/2,tw/2,th/2,-th/2,.01,970);
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 const tilt=Math.asin(S)+lift;
 cam.position.set(480*cos(tilt)*sin(angle),480*sin(tilt)+(A-.5)*H/cos(tilt),480*cos(tilt)*cos(angle));
 cam.rotation.set(-tilt,angle,0,'YXZ');
 cam.userData.scroll58={strength:max(.0001,1-sm(.002,.173,hypot(angle,lift)))};
}

if(room){
 const R=7.25,k=Math.tan(PI/8),W=2*R*k;
 const oct=(x,z)=>max(abs(x),abs(z),(abs(x)+abs(z))*Math.SQRT1_2);
 bounds=[-R,R,-R,R];spawn=[0,3.96];lookAt=[0,-6];pitch=.101;
 walkable=(x,z)=>oct(x,z)<R-.73&&free(x,z);
 const umber=0x49201a,copper=0xd59742,viridian=0x29524c,red=0x8b3320;
 function band(y,a,b,c){surface(1,1,(u,v)=>[(u-.5)*k*2*mix(a,b,v),y,-mix(a,b,v)],c)}
 for(let i=-1;i<7;i++)local(0,0,0,i*PI/4,()=>{
 // all segments share mitred seams, from the inlaid floor to the lantern well
 for(let j=0;j<29;j++)band(0,j*R/29,(j+1)*R/29,shade(0x924e2b,r(.83,1.17)));
 for(let j=1;j<29;j++)stroke([[-j*R/29*k,.004,-j*R/29],[j*R/29*k,.004,-j*R/29]],0x50261e);
 for(let s of [1.88,2,5.83,6.14])band(.012,s,s+.031,copper);
 band(.008,0,1.87,0x582819);
 surface(16,14,(u,v)=>[.346*(2*u-1)*sin(PI*v),.014,-.2-1.42*v],(u,v)=>tint(0x813d22,0xc88d44,sin(PI*v)*(.3+.68*abs(2*u-1))));
 for(let s of [-1,1])line(21,t=>[s*.349*sin(PI*t),.017,-.2-1.42*t],brass);
 box(0,2.92,-R,W+.02,6,.15,i<=1?0x5c261e:0xf5cc91);
 for(let m=-11;m<=11;m++){
 let x=m*W/24;box(x,2.89,-R+.1,.049,5.84,.064,deep);
 if(i>1)for(let j=0;j<4;j++){let y=1.66+j*.71;box(x,y,-R+.14,.121,.121,.052,red);box(x,y,-R+.18,.058,.058,.028,copper)}
 }
 for(let j=0;j<13;j++)box(0,.23+.359*j,-R+.116,W,.045,.053,umber);
 box(0,.47,-R+.18,W,.83,.1,red);
 for(let j=-3;j<=3;j++){box(j*.765,.53,-R+.257,.689,.473,.081,umber);box(j*.765,.53,-R+.302,.598,.36,.029,0x81412b)}
 for(let y of [.1,.96,4.39,4.75,5.2]){
 box(0,y,-R+.24,W,.221,.26,umber);box(0,y+.091,-R+.38,W,.036,.044,copper)}
 box(0,4.58,-R+.181,W,.198,.24,viridian);
 let x=(R-.39)*k,z=-R+.39;
 beam([x,.03,z],[x,5.11,z],.211,red,.185,20);
 for(let [y,b,w] of [[.14,.24,.348],[.31,.091,.303],[.4,.072,.24],[.77,.032,.221],[3.99,.078,.211],[4.14,.091,.24]]){
 beam([x,y-b/2,z],[x,y+b/2,z],w,y<.3?0x50413a:brass,w,16)}
 stop(...[world([x,0,z])[0],world([x,0,z])[2],.49,.49]);
 for(let h=0;h<5;h++){
 box(x,4.29+h*.153,z,.52+h*.245,.147,.48+h*.056,h%2?red:viridian);
 box(x,4.30+h*.153,z,.36,.143,.56+.245*h,h%2?viridian:deep)}
 surface(6,2,(u,v)=>[(2*u-1)*k*R*v,7.33-2.35*v,-R*v],0x523226);
 for(let j=-4;j<=4;j++)beam([0,7.28,0],[j*W/8,4.87,-R],j===4?.11:.058,j===4?brass:0xa25233);
 for(let j=0;j<7;j++){let t=1.16+.45*j;box(0,7.15-t*.324,-t,2*t*k,.176,.18,j%2?red:viridian);box(0,7.03-t*.324,-t,2*t*k,.036,.21,copper)}
 silk59((R-1.09)*k,3.799,-R+1.09,.921);
 });
 for(let [i,key,title] of [[-1,'taiye','太液荷風'],[0,'qianli','千里江山圖'],[1,'bian','清明上河圖'],[2,'zhulin','竹林雅聚']]){
 const angle=i*PI/4,w=i<0?2.88:i>1?2.02:4.85,h=i<0?2.7:i>1?2.7:1.84;
 const mat=new T.MeshBasicMaterial({map:await art(key)});mat.map.encoding=T.sRGBEncoding;
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat);panel.rotation.y=-angle;panel.position.set((R-.52)*sin(angle),2.58,-(R-.52)*cos(angle));scene.add(panel);panel.name=title;
 local(0,0,0,angle,()=>{
 for(let [width,height,z,c] of [[5.32,3.246,.28,umber],[5.215,3.18,.34,brass],[5.153,3.11,.387,0xb08249],[5.085,3.032,.43,0xd8ba84],[w+.051,h+.05,.469,deep]])box(0,2.58,-R+z,width,height,.048,c);
 for(let s of [-1,1]){beam([-2.75,2.58+s*1.59,-R+.413],[2.75,2.58+s*1.59,-R+.413],.064,deep);
 for(let a of [-1,1])beam([a*2.649,2.58+s*1.59,-R+.413],[a*2.77,2.58+s*1.59,-R+.413],.079,copper)}
 });
 spot(title,3.77*sin(angle),-3.77*cos(angle),7*sin(angle),-7*cos(angle),.236)
 }
 silk59(0,5.05,0,2.22,0xf8c069);flush('八角畫閣 · 藻井與金線攢花地心')
}
if(lotus){
 bounds=[-24,24,-27,31];spawn=[0,23];lookAt=[-1,-3];pitch=-.052;ground=()=>-.34;
 let stems=[];
 function stem(x,y,z,w,lean){
 let f=t=>[x+lean*(1-t*t),y*t-.025,z+.29*sin(t*PI)];
 /* 荷梗：一整根，顏色從水面往上慢慢變淡，不分節（分節看起來像竹子） */const P=[];for(let i=0;i<=7;i++)P.push([...f(i/7),w*(1.08-.18*i/7)]);limb(P,(u,v)=>tint(0x66733c,0x8d9a57,.18+.62*v+.10*sin(u*tau*2+v*5)),9,2);
 stems.push([x+lean,z,.91]);return f}
 function leaf(x,y,z,w,a,tilt,salt){
 stem(x,y,z,.066+.009*w,sin(salt)*.86);
 const dark=pick([0x264f3f,0x376242,0x3c6647,0x426444]),light=pick([0x84a456,0x739357,0x98ae71]);
 local(x,y,z,a,()=>{
 function f(u,v){
 const b=u*tau+.025,uplift=w*v*(.14+.12*v+.061*sin(7*b+salt)+.083*cos(4*b)+.044*sin(13*b)*v+.019*sin(22*b)*v);
 let d=w*v*(.96+.071*sin(b*6+salt)+.047*cos(b*11)+.023*sin(24*b)-.18*pow(max(0,cos(b)),14));
 return [d*cos(b),uplift*cos(tilt)-d*sin(b)*sin(tilt),d*sin(b)*cos(tilt)+uplift*sin(tilt)]}
 surface(76,10,f,(u,v)=>tint(light,dark,.22+.61*pow(sin(v*2.16),2)+.13*sin(u*16+salt)));
 line(84,u=>f(u,1),shade(dark,.76));
 for(let i=0;i<24;i++){
 const b=(i+.4)/24;
 line(10,v=>f(b,v*.97),shade(light,.93));
 for(let k of [-1,1])line(6,t=>f(b+.016*t*k,.46+.477*t),shade(light,.75))
 }
 ball(0,.045,0,w*.054,.09,w*.054,light,8,4);
 if(w>3.5)for(let i=0;i<9;i++){let p=f(r(),r(.18,.82));ball(...p,.063,.052,.063,0xd3e4bb,6,4)}
 })}
 // Folded petals, overlapping whorls, filaments around a raised seed receptacle.
 function flower(x,y,z,w,white=false,bud=false){
 stem(x,y,z,.087,.52);
 local(x,y,z,r(0,6),()=>{
 for(let k=0;k<(bud?2:3);k++)for(let i=0;i<10-k*2;i++)local(0,0,0,(i/(10-k*2)+k*.146)*tau,()=>{
 const len=w*r(.92,1.17),lift=bud?1.07:.29+.217*k+r(0,.15),wide=bud?.25:.398-.052*k;
 let f=(u,t)=>{
 let q=2*u-1,l=pow(max(0,sin(PI*t)),.72);
 return [len*(bud?.08+.217*l:.075+t*(.99-.34*k)+.118*l),len*(lift*t+.162*t**3+.11*l*q*q),len*q*wide*l]};
 surface(9,11,f,(u,v)=>tint(white?0xffefbc:0xffdeca,white?0xfffff6:0xd44872,clamp(pow(v,2.6)+.2*abs(2*u-1)+.032*sin(25*u))));
 for(let j of [0,1])line(11,t=>f(j,t),white?0xc4b686:0xb15460);
 for(let j=1;j<4;j++)line(8,t=>f(j/4,.26+t*.718),white?0xf3e9b5:0xee9b9a)
 });
 if(!bud){ball(0,.31*w,0,.19*w,.15*w,.19*w,0xeac35b,15);
 for(let i=0;i<38;i++){let a=tau*i/38,p=[w*.24*sin(a),r(.36,.51)*w,.24*w*cos(a)];
 beam([0,.1*w,0],p,.013,0xd29442);ball(...p,.039,.059,.039,0xffce50,5,3)}}
 })}
 /* 第六片本來長在 (1,-6)，剛好是鴨寮的位置，移到鴨寮後面（12/29） */const main=[[3,8,-20,5],[-15,8,-16,5.8],[-6,11,-16,4.8],[-11,5.3,-10,6.7],[-4,7,-8,6.3],[1,5.6,-10.8,4],[11,8,-15,7.4],[15,7,-5,4.3],[14,5,1,4.1],[8,6,-7,4.8],[-18,4,1,4],[1,3.75,4,2.8],[-8,7,3,6.9],[-4,4,9,4.65],[9,4,8,4.6],[14,6,12,4.2]];
 main.forEach(([x,y,z,w],i)=>leaf(x,y,z,w,r(-.48,.48),r(.14,.82),i));
 for(let i=0;i<47;i++){
 let a=tau*i/47,x=27*cos(a)+r(-4,4),z=32*sin(a)+r(-3,3),h=i%2?r(3,11):r(1.5,4.6);/* 一半長得矮，葉子一片疊一片，遮住遠遠的水平線 */
 leaf(x,h,z,r(3,6),a,i%2?r(.18,.92):r(.62,1.05),i);if(i%3===0)flower(x-2,h+1,z+1,r(.94,2.16),i%2)}
 for(let [x,y,z,w,a,b] of [[-9.26,10,0,2.04],[-14,10,-8,1.39,0,1],[-17,8.5,-6,1.47,1],[-4.9,14,-14,1.26],[3.2,10.7,-12,1.85,1],[15.2,9,4,2],[11.6,6,8,.88,0,1],[.2,11,-16,.95,0,1],[-13,13,-18,1,0,1],[-3,7,8,.91,0,1],[17,5,16,1.56,1],[-14,7,22,1.8]])flower(x,y,z,w,a,b);
 for(let i=0;i<185;i++){
 let x=r(-25,25),z=r(-24,26),w=r(.26,1.7);
 if(abs(x)<3.8||abs(x)<8&&z>10)continue;
 surface(28,3,(u,v)=>[x+w*v*cos(6.05*u),.035+.04*v*v*sin(31*u),z+w*v*sin(6.05*u)],pick([0x366452,0x538051,0x658d58]));
 for(let j=0;j<11;j++){let a=r(0,6.28),k=r(.04,.16);
 ball(x+cos(a)*(w+.2),.022,z+sin(a)*(w+.2),k,.025,k,0x93a945,5,2)}
 }
 // 原畫水面撒滿帶黑邊的小浮萍，還有幾片掉下來的花瓣
 for(let g=0;g<64;g++){const gx=r(-13,13),gz=r(-9,22);for(let i=0,n=Math.floor(r(6,20));i<n;i++){const a=i*2.4,d=.13*sqrt(i)+r(0,.05),x=gx+d*cos(a)*1.5,z=gz+d*sin(a),w=r(.05,.13);surface(7,1,(u,v)=>[x+w*(.25+.75*v)*cos(u*tau),.030+.002*(i%3),z+w*(.25+.75*v)*sin(u*tau)],(u,v)=>v?0x3a4a2c:0x7d9a52)}}
 for(let i=0;i<22;i++){const x=r(-7,7),z=r(0,21),a=r(0,6),w=r(.13,.24);local(x,0,z,a,()=>surface(5,5,(u,v)=>{const q=2*u-1,l=sin(PI*(.08+.84*v));return [w*q*l*.62,.045+.09*w*(q*q+v*v*3),w*(v-.5)*1.9]},(u,v)=>tint(0xffe3da,0xe0638a,clamp(v*1.1-.1))))}
 flower(-4.35,3.31,14,1.75,0,0);flower(4.8,3.76,12.2,1.48,1,0);flower(3.71,2.67,13.3,.87,0,1);
 for(let [x,z,w] of [[-4,15,1.8],[5,13,1.45],[-3.6,12,1.21],[3.24,15,.94],[-5,16.9,.85]])leaf(x,.19,z,w,r(-2,2),.06,6);
 flush('太液池 · 風荷與浮萍');
 for(let i=0;i<7;i++){
 const w=i===0?1.24:.72;
 ball(0,.19*w,0,.36*w,.28*w,.59*w,0x805637);
 ball(0,.242*w,.02,.312*w,.24*w,.49*w,0xb69762);
 ball(0,.53*w,-.334*w,.209*w,.218*w,.21*w,i?0x845632:0x29534b);
 ball(0,.49*w,-.559*w,.12*w,.058*w,.178*w,0xe2a13c);
 for(let s of [-1,1]){ball(s*.168*w,.576*w,-.424*w,.033,.037,.033,0x241707,6);
 ball(.213*w*s,.24*w,.15*w,.159*w,.195*w,.354*w,0x624639)}
 let duck=flush('鳧雛');motion.push(t=>{let a=t*.165-i*.48;duck.position.set(-11.5+4.5*cos(a)+i*.31,.02*sin(t*2+i),2.2+2.4*sin(a)+i*.58);duck.rotation.y=Math.atan2(4.5*sin(a),-2.4*cos(a))})
 }
 ball(0,0,0,.18,.155,.58,0x253438);
 for(let s of [-1,1]){
 surface(12,3,(u,v)=>[s*u*1.35,.43*sin(PI*u)-.24*u,.5*u-.21+(v-.5)*(.57-.54*u)],0x233644);
 beam([0,0,.31],[.271*s,.19,1.35],.106,0x233644,.009)}
 let bird=flush('燕子');motion.push(t=>{let a=.25*t;bird.position.set(6+10*sin(a),19+.56*sin(a*7),-20+4*cos(a));bird.rotation.y=a-PI/2;bird.rotation.z=.34*sin(4*a)});
 vessel(0,0,0,4.12,1.37,0,false);box(0,.29,.3,1.28,.094,.32,warm);craft=flush('一葉輕舟');
 for(let s of [-1,1]){beam([.34*s,.917,-.78],[1.55*s,-.06,-1.58],.037,wood);beam([1.41*s,.053,-1.49],[1.89*s,-.16,-1.78],.108,warm,.064)}
 blade=flush('木槳');
 walkable=(x,z)=>!stems.some(([a,b,w])=>hypot(x-a,z-b)<w);
 spot('穿荷水道',0,22,0,0,.092);spot('白蓮仰望',1,19,4.8,12.2,.364);spot('鳧雛淺灘',-8,12,-11,4,-.06);spot('紅蓮花下',-1,20,-4.35,14,.37);spot('燕影回舟',-1,-21,0,14,.27);
}

if(blue){
 // Crest positions taken from the supplied section (2048 by 784).
 bounds=[-110,109,-88,86];spawn=[32,48];lookAt=[52,48];pitch=.076;
 const peaks=[[125,230,-71,15],[164,281,-52,13],[166,316,-38,9],[126,474,17,11],[363,499,28,11],[240,561,38,11],[465,141,-65,15],[528,151,-54,13],[469,199,-42,13],[508,246,-21,10],[427,266,-20,13],[487,327,1,10],[491,383,12,10],[662,404,7,11],[722,474,20,14],[830,341,-16,15],[875,310,-25,12],[893,400,-5,12],[863,456,15,11],[720,582,65,8],[1081,516,32,13],[996,596,57,10],[1114,473,15,12],[1191,540,17,9],[1692,369,-79,18],[1552,392,-78,13],[1469,391,-82,11],[2004,323,-57,15],[2051,316,-26,17],[2130,302,3,19],[2040,507,22,12],[-185,328,70,24],[2190,430,79,23]];
 const P=peaks.map(([i,j,z,w])=>[i*.1-102.4,(58-j*.1+S*z)/C,z,w]);
 const noise=(x,z)=>sin(x*.427+sin(.34*z))*.44+cos(z*.44-x*.31)*.29+.2*sin(1.32*x+z*.42)+.14*cos(z*1.43+x);
 const bank=(x,z)=>max(1-hypot((x-19)/16,(z-40)/16),1-hypot((x-85)/19,(z-42)/23),1-hypot((x-93)/22,(z+13)/34),1-hypot((x+43)/20,(z+8)/21),1-hypot((x+61)/21,(z-59)/15),1-hypot((x+90)/24,(z-75)/15));
// Cart tracks and courtyard thresholds. Z is positive to the south.
 const lanes=[
 [1.22,[[31,48],[26,48],[22,47.6],[18,46],[14,46]]],
 [.79,[[24,48],[24,44],[23,40],[22,35.5],[19,33],[15,33]]],
 [.69,[[14,46],[14.5,41],[17,39.5],[23,40],[29,39.4]]],
 [.61,[[18,46],[17.4,42],[17,39.5],[16.94,36.16],[16.86,34.8],[15,33]]],
 [1.19,[[73,48],[78,48],[83,48],[88,47],[93,47],[96,45.5]]],
 [.92,[[82,48],[81.5,44],[80.5,39],[81.5,35.2],[86,34],[91,35.3],[94,39],[93,47]]],
 [.75,[[80.5,39],[86,39.6],[89,40],[94,39]]],
 [.82,[[77.7,48],[77.7,52.3],[81,55],[87.5,54.5],[92,52.7],[93,47]]],
 [.6,[[87,54.6],[86.3,51],[87,47.2]]]
 ];
 // x,z, span, angle (positive z facade at zero), door to alley, storeys and finish
 const plots=[
 [27.2,44.1,3.12,0,27,48,1,0],[20.8,43.6,3.23,.072,20.6,47.1,1,1],[13.6,49.3,3.44,PI,14,46,1,2],
 [14.08,36.8,3.21,-.12,15,40.5,1,1],[19.4,36.7,3.28,.042,19,39.8,1,0],[26,36.3,3.69,-.04,26,39.6,2,2],
 [19,30.4,3.46,.085,19,33,1,0],[10.64,43.9,2.91,-PI/2,14.1,44.2,1,2],
 [78.3,43.5,3.53,-.126,78.6,48,1,2],[84.5,43.8,3.66,.084,84.3,47.8,1,0],[89.7,43.7,3.61,-.065,90,47,2,1],
 [84.3,36.9,3.38,.027,84.2,39.4,1,1],[89.5,37.35,3.01,.02,89.4,40,1,0],
 [78,36.4,3.26,-PI/2+.08,81,36.4,1,1],[86,31.05,3.45,.18,86,34,1,2],[96.52,40.3,3.2,PI/2,93.84,40.3,1,2],
 [81.8,51.78,3.07,PI,81.8,48,1,1],[89.94,50.13,3.49,PI+.04,90.3,47,1,0],
 [82,57.77,3.65,PI-.09,82,55,1,2],[77.5,56.86,2.93,PI,78.4,53,1,0]];
 for(let [x,z,w,a,u,v] of plots)lanes.push([.485,[[x,z],[x-sin(a)*1.43,z+cos(a)*1.43],[u,v]]]);
 const roads=lanes.flatMap(([w,pts])=>pts.slice(1).map(([p,q],i)=>{let [x,z]=pts[i],u=p-x,v=q-z;return [x,z,u,v,u*u+v*v,w]}));
 const road=(x,z)=>{let t=99;for(let [a,b,u,v,l,w] of roads){let f=clamp(((x-a)*u+(z-b)*v)/l);t=min(t,hypot(x-a-f*u,z-b-f*v)-w)}return t};
 const village=(x,z,h)=>{
 if(z<24||z>63||x<5||x>103||x>31&&x<73)return h;
 let d=road(x,z);
 for(let [a,b,w] of plots)d=min(d,hypot(x-a,z-b)-2.61);
 let t=1-sm(.55,2.29,d);
 if(x===31||x===73)t*=1-sm(1.65,2.57,abs(z-48));
 return mix(h,1.39+sm(1.9,5,min(abs(x-31),abs(x-73)))*(.091*sin(.287*x+.13*z)+.04*sin(.77*z)),t)
 };
 function hill(x,z){
 let v=-1.8+.6*noise(x,z);
 for(let [px,h,pz,w] of P){
 let a=(x-px)/w,b=(z-pz)/(w*1.22);
 if(abs(a)>2||abs(b)>2)continue;
 let k=hypot(a+.21*b+.13*sin(.147*px)*b*b,b+.17*a);
 let q=(1.0-pow(k,1.51)*.94)*(h+2)-2+.29*noise(x,z)+2.22*sin(.34*x-.079*z+sin(x*.57+z*.21))*min(k,.75)+min(1,h*.088)*min(k*3,.93)*(.48*sin(1.1*x+sin(z*.61)+.55*sin(.33*z-.21*x))+sin(2.16*Math.atan2(b,a)+.46*x));
 v=max(v,q)}
 const k=bank(x,z);
 v=max(v,min(1.35,k*7.5+.44*noise(x,z))+.58*noise(.43*x,z*.66));
 let trail=min(hypot((x-25)/11,(z-48)/4),hypot((x-79)/12,(z-48)/5));
 v=mix(v,1.39,1-sm(.85,1.34,trail));
 // Irregular estuary and two staggered hazy chains beyond the playable islands.
 if(z< -89||abs(x)>107||z>86){
 const shore=max(-z-94+4*sin(.096*x),abs(x)-113+4*sin(.08*z),z-91+sin(.21*x)*4);
 const k=noise(x*.13,z*.16);
 const first=1-hypot((shore-17+7*sin(.143*x+.094*z))/15,.46*k+.14*sin(.85*x));
 const far=1-abs(shore-48+5*k)/18;
 v=max(v,(4.33+4*k+1.93*sin(.25*x+.14*z))*first-2.74,(12+6*sin(.108*x-.069*z)+4*k)*far-2.93);
 if(z>85)v=mix(v,-2.1,sm(86,101,z));
 }
 return village(x,z,v)}
 let n=306,m=306,grid=new Float32Array((n+1)*(m+1));
 for(let j=0;j<=m;j++){if(due())await breath();for(let i=0;i<=n;i++)grid[j*(n+1)+i]=hill(i-153,j-164);}
 function land(x,z){
 let i=Math.floor(x+153),j=Math.floor(z+164),a=x+153-i,b=z+164-j,k=j*(n+1)+i;
 if(i<0||j<0||i>=n||j>=m)return -1;
 let y=grid[k],l=grid[k+1],p=grid[k+n+1],q=grid[k+n+2];
 return a>b?y+(l-y)*a+(q-l)*b:y+(p-y)*b+(q-p)*a}
 if(due())await breath();surface(n,m,(u,v)=>{let i=Math.round(u*n),j=Math.round(v*m);return [i-153,grid[j*(n+1)+i],j-164]},(u,v,[x,y,z])=>{
 let height=0;for(let [a,b,c,w] of P)if(abs(a-x)<1.42*w&&abs(c-z)<1.65*w)height=max(height,b);
 let str=sin(1.32*x+.44*z+sin(z*.3)+.124*y),h=y/max(height,6);
 let c=tint(0xbd9354,0x829e66,sm(.2,2.8,y));
 {/* 山腳赭黃、中間石綠、山頂石青，跟原畫一樣三層 */const g=h+.10*noise(x*.31,z*.24);c=tint(c,0xb0854a,sm(.6,3.2,y));c=tint(c,0x74ab84,sm(.26,.46,g));c=tint(c,0x2a6cbb,sm(.50,.74,h+.12*sin(x*.28)+str*.06))}
 return tint(shade(c,1+.074*str+.078*noise(x,z)),0xa08d62,sm(92,164,max(abs(x),abs(z)))*.87)});
 // A terrain-space road mask, baked once, with soft skirts and contact shading.
 const wash=flush('青綠山河 · 披麻皴').children[0],mw=1008,mh=384,pixels=new Uint8Array(mw*mh*4);
 for(let j=0;j<mh;j++){if(due())await breath();for(let i=0;i<mw;i++){
 let x=2+(i+.5)*.1,z=25+(j+.5)*.1,k=4*(j*mw+i);
 if(x>32&&x<72)continue;
 let d=road(x,z),shade=0;
 for(let [a,b,w,yaw] of plots){
 if(abs(x-a)>5||abs(z-b)>5)continue;
 let xx=x-a-.34,zz=z-b+.13;
 let g=max(abs(xx*cos(yaw)+zz*sin(yaw))-w*.54,abs(zz*cos(yaw)-xx*sin(yaw))-1.27);
 shade=max(shade,1-sm(-.03,.89,g))}
 pixels[k]=255*clamp(.52-d*.59);pixels[k+1]=shade*255;pixels[k+3]=255;
 }}
 const track=new T.DataTexture(pixels,mw,mh,T.RGBAFormat);track.minFilter=track.magFilter=T.LinearFilter;track.needsUpdate=true;
 const landscape=shader(`uniform sampler2D trace59;
 void main(){
 vec3 n=normalize(N+vec3(.0001)),eye=normalize(cameraPosition-P);vec2 q=P.xz;float y=P.y;
 vec2 u=vec2(q.x*.78-q.y*.63,y*.42+q.x*.18+q.y*.09);
 float broad=noise(q*.164); float fibre=noise(q*3.1+.7*noise(q*.58));
 vec2 flow=vec2(u.x+.68*noise(u*.385)+.38*noise(q*.65)+.1*y,u.y);
 float broken=noise(flow*vec2(2.9,.65)+.36*fibre);
 float ridge=noise(flow*vec2(.72,.23)+.7*broken);
 float strand=noise(flow*vec2(12.4,1.48)+.36*broken);
 float h=sm59;
 float edge=abs(dot(n,eye));
 vec3 c=tone*(.91+.17*dot(n,normalize(vec3(-.51,.8,.31)))+.155*(broad-.5)+.078*(fibre-.5));
 float wash=clamp((.16+.43*ridge+.28*broken)*smoothstep(.42,.88,ridge*.69+broken*.31)+.48*(1.-smoothstep(.01,.145,edge))+.23*smoothstep(.7,.94,strand)*broken,0.,.86);
 c=mix(c,vec3(.044,.147,.175),h*wash);
 c+=h*vec3(.146,.117,.068)*smoothstep(.62,.947,1.-broken)*strand;
 vec2 st=(q-vec2(2.,25.))/vec2(100.8,38.4);
 vec2 lane=texture2D(trace59,clamp(st,0.,1.)).rg;
 lane*=step(.0,min(st.x,st.y))*step(max(st.x,st.y),1.);
 float nearWater=1.-smoothstep(.15,1.25,y);
 float bank=smoothstep(.18,1.05,y)*(1.-smoothstep(1.73,3.28,y));
 vec3 green=mix(vec3(.325,.394,.215),vec3(.615,.665,.349),.61*broad+.39*fibre);
 c=mix(c,green,bank*(.59+.34*fibre));
 float path=smoothstep(.255,.67,lane.x+.23*(fibre-.5)+.16*(noise(q*.64)-.5));
 vec3 sand=mix(vec3(.615,.432,.264),vec3(.891,.758,.517),.33+.44*fibre+.18*noise(q*15.)+.078*noise(q*36.));
 c=mix(c,sand,path*(1.-nearWater));
 c*=1.-.402*lane.y;
 finish(c);}`.replace('sm59','smoothstep(1.6,5.7,y)'));
 landscape.uniforms={...uniform,trace59:{value:track}};landscape.addEventListener('dispose',()=>track.dispose());wash.material=landscape;
 // Tapered, broken contour and dry-brush marks swept down the flanks, never across the water
 for(let [x,h,z,w] of P){
 if(h<4)continue;
 for(let i=0;i<38;i++){
 let a=r(0,tau),t0=r(.026,.51),len=r(.08,.48),width=r(.025,.139),tilt=r(-.23,.23);
 const col=pick([0x205976,0x28666a,0x22505d,0x40898a,0x284e5f]);
 function tip(t,b){
 let d=w*(t0+t*len),v=a+tilt*t+.046*sin(t*6+a);let l=(.07+sin(PI*t)**.7)*b*width;
 let xx=x+cos(v)*d-sin(v)*l,zz=z+sin(v)*d+cos(v)*l;
 return [xx,land(xx,zz)+.058,zz]}
 if(tip(0,0)[1]<4||tip(1,0)[1]<2.86)continue;
 surface(1,16,(u,v)=>tip(v,u-.5),(u,v)=>shade(col,1+.14*sin(v*27)));
 if(i%3===0)line(15,t=>tip(t*.68,1.81),0x518478)
 }}
 for(let i=0;i<430;i++){
 const x=r(-99,98),z=r(-58,80),y=land(x,z);
 if(y<.09||y>3.1||abs(z-48)<5||road(x,z)<1.22)continue;
 let w=r(.23,1.14);
 ball(x,y-.12,z,w,w*r(.58,1.64),w*1.17,(u,v)=>tint(0x896a3a,0x337ea2,v),10,7)}
 flush('石青石綠 · 千里群峰');
 const bridgeY=x=>1.39+3.4*sin(PI*clamp((x-31)/42))**2;
 function post(x,j){return [x,bridgeY(x),48+j*1.64]}
 for(let i=0;i<84;i++){
 let x=31+.5*i;
 surface(1,1,(u,v)=>[x+.5*u,bridgeY(x+.5*u),46.31+3.38*v],shade(0xa17442,r(.9,1.11)*(.72+.28*sm(3.66,5.34,abs(x-51.6)))));
 stroke([[x,bridgeY(x)+.012,46.31],[x,bridgeY(x)+.012,49.69]],deep);
 for(let j of [-1,1]){
 let a=post(x,j),b=post(x+.5,j);
 beam(a,b,.132,deep);
 for(let h of [.45,.9])beam([x,a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.044,wood);
 if(!(i%3))beam([x,a[1]-.1,a[2]],[x,a[1]+1.12,a[2]],.075,wood);
 if(!(i%6)){
 beam([x,-1,a[2]],[x,a[1],a[2]],.133,deep);
 beam([x,-.17,a[2]],[x+3,b[1]-.1,a[2]],.069,wood);
 box(x,a[1]-.19,48,.22,.21,4.1,deep)
 }}}
 box(52,4.37,48,9.5,.44,7.4,deep);
 for(let i=-2;i<=2;i++)for(let s of [-1,1])beam([52+i*2,-.7,48+3*s],[52+i*2,4.6,48+3*s],.181,deep);
 house(52,4.54,48,8.3,6.52,3.19,true);tileRoof(52,8.5,48,6.43,4.71,1.55);
 // Joined bents, collar ties, braces, ridge posts and translucent silk lanterns
 for(let k=-2;k<=2;k++){
 const x=52+k*2.075;
 box(x,7.46,48,.24,.27,6.95,deep);box(x,7.64,48,.174,.09,7.13,brass);
 box(x,7.78,48,.22,.18,6.43,wood);
 box(x,8.43,48,.225,1.33,.228,wood);
 for(let j of [-1,1]){
 box(x,8.24,48+j*1.04,.168,.98,.17,wood);
 beam([x,7.57,48+3.2*j],[x,8.91,48],.076,wood);
 beam([x,6.81,48+3.16*j],[x,7.34,48+2.47*j],.082,wood);
 for(let h=0;h<3;h++)box(x,7.08+h*.13,48+3.18*j,.33+.26*h,.135,.41+.19*h,h===1?0x33635d:wood);
 box(x,4.93,48+3.2*j,.326,.47,.326,deep);
 if(abs(k)===2){
 let z=48+2.43*j;
 beam([x,7.54,z],[x,6.83,z],.02,wood);
 ball(x,6.83,z,.212,.346,.212,0xd87233,16,9);
 for(let m of [-1,1])beam([x,6.83+.277*m,z],[x,6.83+.34*m,z],.123,deep);
 beam([x,6.54,z],[x,6.26,z],.017,0xb0361e,.056);
 for(let b=0;b<10;b++)line(7,u=>[x+.217*cos(.628*b)*sin(u*PI),6.83+.346*cos(PI*u),z+.217*sin(.628*b)*sin(u*PI)],0x924a2b)
 }
 }}
 for(let j of [-1,1]){
 box(52,8.44,48+j*1.13,6.27,.55,.12,deep);box(52,8.33,48+j*1.21,6.34,.067,.12,brass);
 for(let k=0;k<26;k++)box(49.01+k*.24,8.54,48+j*1.22,.043,.42,.06,wood);
 }
 box(52,9,48,8.66,.18,.25,deep);

 // The houses flank connected lanes; build foundations and rear gables as well as the visible shopfront.
 function cottage(x,z,w,a,u,v,floors,kind){
 let y=land(x,z);if(y<.08)return;let d=w*.61,h=1.9+kind*.106,H=h+(floors-1)*1.68,inkwood=pick([0x573325,0x5a3c29,0x55382a]),tile=pick([0x324d52,0x364748,0x304b53,0x50514e]);
 let plaster=pick([0xe6c88f,0xd5bd8c,0xf7dba2,0xdbc7a0]),stone=0x817665;
 stop(x,z,abs(cos(a))*w*.519+abs(sin(a))*d*.526+.12,abs(sin(a))*w*.52+abs(cos(a))*d*.517+.139);
 local(x,y,z,a,()=>{
 box(0,-.36,0,w+.18,1.03,d+.157,stone);
 box(0,.158,.075,w+.27,.095,d+.356,0xa19375);
 box(0,.071,d*.5+.34,1.22,.152,.435,stone);
 box(0,.18,d*.5+.218,1.01,.099,.255,warm);
 box(0,H/2+.14,0,w,H-.09,d,plaster);
 for(let s of [-1,1]){
 let X=s*w/2;
 // infilled gable, end tie, triangular lattice vents
 let roofH=.78+kind*.067;
 surface(16,1,(p,q)=>{let l=abs(2*p-1);return [X,H+.117+q*roofH*((1-.72*l)**2+.095+.101*l),d*(p-.5)]},plaster);
 box(X,H+.12,0,.105,.121,d+.27,inkwood);box(X,H+.347,0,.08,.48,.46,inkwood);
 for(let m=-2;m<=2;m++)box(X+s*.049,H+.347,.078*m,.04,.409,.034,warm);
 for(let j of [-1,1])beam([X,H+.866,0],[X,H+.19,j*d*.54],.061,inkwood);
 for(let j of [-1,0,1])box(X,H*.51+.099,j*d*.498,.106,H,.104,inkwood);
 for(let j=0;j<floors;j++){
 const y0=j*h+.192,hh=j?1.67:h;
 for(let b=0;b<3;b++){
 let mid=w*(b-1)/3,zz=s*(d/2+.017),door=s>0&&b===1&&j===0;
 box(mid,y0+.45*hh,zz,w*.298,hh*.908,.064,inkwood);
 for(let k of [-1,1]){
 let xx=mid+k*w*.069;
 box(xx,y0+.205*hh,zz+s*.037,w*.114,hh*.297,.043,wood);
 box(xx,y0+.568*hh,zz+s*.043,w*.116,hh*.38,.042,door?0x875433:kind===1?0xf4ba63:0xc29961);
 for(let n of [-1,0,1])box(xx+n*w*.033,y0+.562*hh,zz+s*.078,.018,hh*.43,.025,inkwood);
 for(let n of [.418,.668,.737])box(xx,y0+n*hh,zz+s*.074,w*.12,.023,.023,inkwood);
 if(door)ball(mid+k*.055,y0+.42*hh,zz+.112,.03,.03,.03,brass,6,4)
 }}
 box(0,y0+hh-.147,s*(d/2+.051),w+.182,.124,.14,inkwood);
 for(let k=0;k<=3;k++){
 let xx=w*(k/3-.5);
 box(xx,y0+.47*hh,s*(d/2+.089),.094,.962*hh,.105,inkwood);
 box(xx,y0+hh-.291,s*(d/2+.13),.217,.138,.173,wood)}
 if(j){box(0,y0,s*(d/2+.13),w+.36,.08,.495,inkwood);
 for(let k=0;k<=12;k++)box(w*(k/12-.5),y0+.23,s*(d/2+.361),.04,.44,.051,wood);
 box(0,y0+.44,s*(d/2+.361),w+.19,.068,.067,inkwood)}
 }}
 if(kind>0){
 let yy=h+.046;
 for(let k=0;k<=14;k++)box((k/14-.5)*w,.238,d/2+.329,w*.062,.062,.613,warm);
 for(let s of [-1,1]){
 let xx=s*w*.437,zz=d/2+.526;
 beam([xx,.113,zz],[xx,yy-.114,zz],.054,inkwood);
 beam([xx,yy-.57,zz],[xx-s*.36,yy-.22,zz],.044,inkwood);
 box(xx,.157,zz,.193,.26,.192,stone)}
 box(0,yy-.198,d/2+.53,w,.12,.091,inkwood);
 surface(24,4,(p,t)=>[w*1.04*(p-.5),yy-.176*t+.017*cos(63*p),d/2+.679*t],(p,t)=>shade(kind===2?tile:0x977146,1+.144*cos(p*51)));
 if(kind===1)silk59(w*.298,yy-.518,d/2+.44,.438,0xec773c)
 }
 tileRoof(0,H+.164,0,w+.692,d+.827,.78+kind*.067,tile);
 for(let k=-7;k<=7;k++)for(let j of [-1,1]){
 let xx=w*k/14,yy=H+.206+.155*pow(abs(k)/7,5);
 beam([xx,yy+.083,j*d*.41],[xx,yy,j*(d+.757)/2],.035,inkwood,.029)}
 })}
 for(let p of plots)cottage(...p);
 for(let [x,z] of [[92,-13],[88,-17],[-57,53],[-50,56],[-41,-9],[-38,-14]])if(land(x,z)<3)cottage(x,z,3.23,.11,0,0,1,0);
 for(let [x,z,a] of [[61,57,1.78],[68,62,1.55],[95,69,1.13],[42,9,.6],[-44,73,1.28],[-36,58,2],[59,-47,1.64]])vessel(x,0,z,5.32,1.25,a);
 flush('江村 · 梁架瓦舍和挑簷小樓');
  function tree59(x,z,h,willow,autumn,street=false){
 const y=land(x,z),bark=0x51412d;
 if(y<.31||y>4.2||road(x,z)<(street?.238:.805)||plots.some(([a,b,w])=>hypot(x-a,z-b)<(street?w*.47+.33:w*.57+.84))||!free(x,z))return;
 // Blend trunk and dappled canopy shade into the path atlas.
 let cx=(x-2)*10,cz=(z-25)*10;
 if(cx>=0&&cx<mw&&cz>=0&&cz<mh)
 for(let i=max(0,Math.floor(cx)-16);i<=min(mw-1,cx+21);i++)
 for(let j=max(0,Math.floor(cz)-16);j<=min(mh-1,cz+16);j++){
 let a=(i+.5-cx)*.1,b=(j+.5-cz)*.1,k=(j*mw+i)*4+1;
 let fall=1-sm(.08,.71,hypot(a,b));
 let leaf=(1-sm(.43,1.47,hypot(a-.38,b+.07)))*(.72+.17*sin(a*14+b*7)+.11*cos(b*11-a));
 pixels[k]=max(pixels[k],Math.floor(253*clamp(.75*fall+.51*leaf)))
 }
  let drift=r(-.36,.36),P=[[x,y-.27,z,.047*h]];stop(x,z,.169,.169);
 for(let s=0;s<5;s++){
 let a=tau*s/5,xx=x+.43*cos(a),zz=z+.43*sin(a);
 beam([x,y+.3,z],[xx,land(xx,zz)-.097,zz],.106,bark,.02)}
 for(let j=1;j<=6;j++){
 let p=[x+drift*j/6+.155*sin(j*1.56),y+h*j*.144,z+.101*cos(j)];
 P.push([...p,.039*h*(1.12-j*.141)]);
 if(j<3)continue;
 for(let s=0;s<2;s++){
 let a=2.413*(j*2+s)+x,L=h*r(.285,.426)*(1.48-.153*j);
 let q=[p[0]+.57*L*cos(a),p[1]+L*.163,p[2]+.57*L*sin(a)];
 for(let t of [-1,1]){
 let dx=cos(a+.61*t),dz=sin(a+.61*t),end=[q[0]+L*.54*dx,q[1]+L*r(.2,.47),q[2]+L*.54*dz];limb([t<0?[...p,.049]:[mix(p[0],q[0],.6),mix(p[1],q[1],.6),mix(p[2],q[2],.6),.036],[...q,.036],[...end,.012]],bark,6,2);
 let shade0=autumn?pick([0x88552e,0x975d2c,0x99843a]):willow?pick([0x62793a,0x758644,0x547940]):pick([0x345342,0x486143,0x315847,0x476341]);
 if(willow){
 for(let m=0;m<4;m++){
 let [x,y,z]=end,w=r(.245,.477),dx=r(-.36,.36),dz=r(-.36,.36);
 surface(9,6,(u,v)=>{let t=w*sin(PI*v)*(1+.17*sin(5*tau*u+m)+.09*cos(3*tau*u+v*12));return [x+dx+t*cos(tau*u),y+w*.68*cos(v*PI)+.076*sin(tau*u*3),z+dz+t*sin(tau*u)]},(u,v)=>shade(shade0,.9+.23*cos(PI*v)+.138*sin(7*u*tau)))}
 for(let u=-2;u<=2;u++){
 let dx=r(-.35,.35),dz=r(-.28,.28),len=r(.63,1.72);
 let f=v=>[end[0]+dx*v+.112*sin(3.6*v),end[1]+.192*sin(v*PI)-len*v,end[2]+dz*v+.251*sin(3.34*v)];
 line(9,f,bark);
 for(let b=0;b<15;b++) {let [a,c,e]=f(b/15),w=(b%2?1:-1)*(.059+.027*sin(b));
 surface(1,3,(u,v)=>[a+w*1.6*v+(u-.5)*.061*sin(PI*v),c-.274*v-.03*sin(PI*v),e+w*v+(u-.5)*.042*sin(PI*v)],shade(shade0,.74+.022*b+.091*sin(3*b)))}
 }}else{
 for(let k=0;k<4;k++){let w=h*r(.077,.149),u=end[0]+.27*cos(2*k),v=end[2]+.22*sin(k*2),m=end[1]+.22*(k%2);
 surface(13,6,(a,t)=>{let r=w*sin(PI*t)*(1+.16*sin(31.4159*a+k)+.138*sin(12*t+4*PI*a));return [u+r*cos(tau*a),m-w*(autumn?.62:.415)*cos(PI*t)+.033*sin(18*a),v+r*.79*sin(tau*a)]},(a,t)=>shade(shade0,.61+.54*t+.165*sin(19*a)))}
 }}
 }}
 limb(P,bark,8,2)}
 for(let [x,z,h,k] of [[80.39,45.27,4.61,1],[87.16,45.18,4.3,1],[92.37,45.36,3.33,0],[84.88,50.39,4.45,0],[87.89,49.71,3.64,1],[94.57,44.65,4.58,0],[94.65,48.83,4.46,1],[90.45,54.9,3.81,0],[23.74,45.52,4.33,1],[16.1,44,4,0],[27.27,50.55,4.52,1],[29.87,46.08,4.38,0],[25,38,3.73,0],[91.63,40.68,4.42,0],[78.91,41,4.78,1]])tree59(x,z,h,k,false,true);
 for(let [x,z,h,f] of [[30.1,45.17,4.25,1],[28.2,51.2,4.84,0],[21,50.2,3.33,1],[16.2,48.89,3.84,0],[15.31,42.57,3.5,0],[29.04,41.65,4.17,0],[17,33.16,3.3,0],[75.41,45.81,4.68,1],[75.4,51.25,4.32,0],[80.35,50.03,3.62,0],[87.11,45.53,3.63,0],[91,45.8,3.77,0],[87.72,41.52,3.13,0],[93.22,50.04,4.43,1],[85.14,52.14,4.38,0],[80.12,41.13,4.01,0],[88.15,32.45,4.8,0],[92.6,36.67,4.94,0],[78.7,54.81,3.5,0]])tree59(x,z,h,f,r()<.19);
 for(let i=0;i<68;i++){let [x,z]=pick([[19,40],[84,39],[87,53],[-58,56],[93,-11],[-44,-3],[-81,71]]);tree59(x+r(-12,12),z+r(-9,11),r(2,4),false,r()<.24)}
 for(let i=0;i<5870;i++){
 let x=pick([22,86])+r(-15,15),z=r(31,58),y=land(x,z),d=road(x,z);
 if(!free(x,z)||d<.08||d>1.45||y<.32||y>1.78)continue;
 let c=pick([0x819045,0x4c6a38,0x7e8535,0xb39d55]);
 for(let k=0;k<6;k++){let w=r(.06,.22),xx=x+r(-.1,.1),zz=z+r(-.1,.1);
 surface(1,1,(u,t)=>[xx+.08*sin(k)*t+u*.045*(1-t),y-.028+w*t,zz+.088*cos(k)*t],c)}
 }
  // Small secondary rocks and groups of pines in the folds of the headlands
 for(let j=0;j<190;j++){
 let [xx,zz]=pick([[-45,14],[-43,-15],[-70,58],[-17,22],[-10,14],[8,30],[103,-18],[-20,63],[-87,16]]),x=xx+r(-11,11),z=zz+r(-7,7),y=land(x,z);
 if(y<-.26||y>11.2||abs(land(x+.5,z)-y)>.73)continue;
 if(y>1.36&&j%3){
 /* 小松：一根連續的彎樹幹，上面疊幾層扁扁的松葉，跟原畫山上的小樹一樣 */
 let h=r(1.1,2.5),bend=r(-.22,.22),dir=r(0,6.28),bx=bend*cos(dir),bz=bend*sin(dir),layers=3+(j%2);
 limb([[x,y-.3,z,.075],[x+bx*.9,y+h*.45,z+bz*.9,.056],[x+bx*.4,y+h*.98,z+bz*.4,.02]],deep,5,2);
 for(let i=0;i<layers;i++){const f=i/(layers-1),a=dir+i*2.3,s=(1-.52*f)*r(.42,.60),q=.30*(1-f);
 ball(x+bx*(.9-.5*f)+q*cos(a),y+h*(.52+.50*f),z+bz*(.9-.5*f)+q*sin(a),s,.105+.03*(1-f),s*.86,(u,v)=>tint(0x1f3f38,0x4c7d5a,.15+.8*v+.12*sin(u*31+j)),9,4)}
 }else if(y<2.1){
 /* 水邊的石頭：有稜角、腳赭黃、頭石青（圓球放在山頂看起來像皮球，拿掉） */
 let w=r(.34,1.0),t=w*r(.62,1.05),a0=r(0,6.28),k=j*1.7;
 surface(9,5,(u,v)=>{const a=a0+u*tau,p=1-v,e=.80+.24*sin(a*3+k)+.13*sin(a*5+k*2),q=w*e*(1-pow(v,2.4))*(1+.10*sin(v*9+a*4+k));return[x+q*cos(a),y-.26+t*(v*1.06+.09*sin(a*2+k)*v*p*4),z+q*sin(a)*1.15]},(u,v)=>tint(tint(0x9a6a3a,0x6d9f7e,sm(.12,.46,v+.08*sin(u*23+k))),0x2d6cae,sm(.46,.82,v+.07*sin(u*17+k))))
 }}
 for(const x of [33.4,69.3])for(const z of [46.3,49.7])stop(x,z,1.3,.25);
 flush('雙坡長橋 · 江亭水村');
 scene.userData.lanes=lanes;scene.userData.plots=plots;
 const span=(x,z)=>x>=31&&x<=73&&abs(z-48)<1.47;
 ground=(x,z)=>span(x,z)?bridgeY(x):max(.01,land(x,z));
 walkable=(x,z)=>span(x,z)||land(x,z)>.13&&free(x,z)&&abs(land(x+1,z)-land(x,z))<1.1&&abs(land(x,z+1)-land(x,z))<1.1;
 spot('西岸橋頭',30,48,54,48,.12);spot('江心亭',52,48,47,-3,-.093);spot('東岸漁村',78,48,86,40,.02);spot('溪西瓦巷',23,40,29,37,.06);spot('東岸長街',83,48,94,45,.04);spot('石青群嶺',46,48,-36,-16,.132);spot('遠浦歸帆',61,48,66,59,-.32);
 landmarks.push({name:'長橋俯瞰',x:76,z:51,lookAt:[25,20],flight:14,pitch:-.26})
}

if(town){
 if(figures){
   const {cast,pose,materials,rig}=figures;
   const {portrait,finishFaces,portraitSkin65}=makePortraits(faceAtlas());
   // 單幅畫的人物也沿用汴京服飾各段的關節編號，衣褶和墨線跟著同一節手臂動。
   let meshIds,lineIds;
   function bindPart(id){
     if(!rig)return;
     while(meshIds.length<pos.length/3)meshIds.push(id);
     while(lineIds.length<lp.length/3)lineIds.push(id);
   }
   const {dress,millinery}=costumes(portraitSkin65,new Float32Array(17*16),bindPart);
   return cast.map((spec,id)=>{
     const actor={id,woman:false,age:false,trim:0xcacaca,base:0,job:{kind:'watch'},hands:[],skin:0xe8b78f,skirt:spec.robe,...spec};
     grids64=[];meshIds=[];lineIds=[];dress(actor);bindPart(1);
     local(0,0,0,actor.turn||0,()=>{
       portrait(actor);millinery(actor,actor.age?0x605f5e:0x242227);
     });
     bindPart(2);
     const group=flush('汴京人物');
     const face=finishFaces();
     group.add(face);
     for(const o of group.children){
       const geometry=o.geometry;
       if(actor.seat)pose(geometry.attributes.position);
       if(o!==face)o.material=o.isMesh?materials.robe:materials.ink;
       if(o.isMesh)normals64(geometry);
     }
     if(rig)rig(group,actor,face,meshIds,lineIds);
     scene.remove(group);
     return group;
   });
 }
 bounds=[-66,66,-49,58];spawn=[-23,54.4];lookAt=[-15.5,14];pitch=.06;
 // Parallel river banks, arch in a diagonal street. No centre pier in the channel.
 let bank=x=>1.2*sin(x*.095)+.52*cos(x*.32);
 function shore(x,z){return max(z-21-bank(x),-13-z+bank(x)*.45)}
 const rise=(x,z)=>1.27*sm(-1,1.2,shore(x,z))-.69*(1-sm(-1,.2,shore(x,z)));
 for(let s of [-1,1]){let edge=x=>s>0?21+bank(x):-13+.45*bank(x);
 surface(360,40,(u,v)=>{let x=(u-.5)*240,z=edge(x)+s*(v<.15?20*v-1.3:1.7+(v-.15)*112);return [x,rise(x,z),z]},(u,v)=>shade(0xb58d5a,.88+.13*sin(u*61+v*32)+.051*cos(u*147)));
 for(let i=-68;i<=68;i++)box(i,.14,edge(i),1.03,1.7,.28,shade(0x947049,r(.8,1.2)))}
 // Riverbank ruts, swept edges and contact shadows share the same sand surface.
 const streetMat=shader(`void main(){
 vec2 p=P.xz;
 if(p.y<22.41 || P.y<1.254){finish(tone);return;}
 float n=noise(p*1.24)*.5+noise(p*.41)*.33+noise(p*3.3)*.17;
 float x=p.x+23.-3.65*(1.-smoothstep(25.,30.,p.y))+.23*sin(p.y*.5);
 float rut=abs(abs(x+.09*n)-.74);
 float k=smoothstep(.042,.158,rut+smoothstep(49.,59.,p.y));
 float foot=smoothstep(3.,5.3,abs(x)+.96*n);
 float l=noise(p*vec2(29.,4.7));
 float m=smoothstep(2.9,4.7,abs(x)+n-.42);
 float roof=(1.-smoothstep(3.6,5.45,abs(p.y-32.)))*smoothstep(5.,8.,abs(x));
 float d=min(abs(p.y-25.),abs(x));
 float shade=1.-.132*foot-.157*roof-.072*(1.-k)*(.2+1.2*l);
 vec3 c=mix(vec3(.796,.628,.416),vec3(.706,.521,.334),smoothstep(1.65,4.27,d+.94*n));
 c*=shade*(.91+.153*n+.056*(l-.5)+.066*noise(15.*p));
 finish(mix(tone,c,smoothstep(22.41,24.33,P.z)));}`);
 flush('虹橋南市 · 車轍與土路').children[0].material=streetMat;
 // Worn steps with paired timber piles and tied bundles.
 for(let [x,s] of [[-38,1],[-9,1],[33,1],[24,-1],[-46,-1],[-26,-1]]){
 let z=s>0?21+bank(x):-13+.45*bank(x);
 for(let j=0;j<5;j++)box(x,1.03-.186*j,z-s*(.41+j*.352),4.9,.305,.4,shade(0x937450,1-.036*j));
 for(let a of [-1,1]){
 let p=x+a*2.34;
 beam([p,-.28,z-s*2],[p,1.277,z-s*2],.123,wood,.122);
 for(let i of [-1,0,1])beam([p,1.003+.055*i,z-s*2],[p,1.05+.055*i,z-s*2],.152,0xbd9465,.152)
 }
 }
  const x0=-19.4,z0=25,x1=14,z1=-16.3,dx=x1-x0,dz=z1-z0,L=hypot(dx,dz),angle=Math.atan2(dz,dx);
 const arch=t=>1.27+7.16*pow(max(0,sin(PI*t)),1.22);
 const path=(t,w=0)=>[x0+dx*t-w*dz/L,arch(t),z0+dz*t+w*dx/L];
 const foot=(x,z)=>[((x-x0)*dx+(z-z0)*dz)/L**2,((z-z0)*dx-(x-x0)*dz)/L];
 function cross(t,w,h){let p=path(t,w);p[1]+=h;return p}
 for(let i=0;i<118;i++){
 let a=i/118,b=(i+1)/118;
 surface(1,1,(u,v)=>path(mix(a,b,u),9.4*v-4.7),shade(0xc9a26c,r(.94,1.05)));
 stroke([cross(a,-4.7,.012),cross(a,4.7,.012)],0xa27c50);
 for(let j of [-1,1]){
 for(let k of [0,-.36,-.75])beam(cross(a,j*4.62,k),cross(b,j*4.62,k),.216,k===0?warm:wood);
 for(let h of [.44,1.04])beam(cross(a,j*4.49,h),cross(b,j*4.49,h),.065,deep);
 if(!(i%3)){
 beam(cross(a,j*4.49,0),cross(a,j*4.49,1.15),.08,wood);
 ball(...cross(a,j*4.49,1.16),.115,.104,.115,warm,7,4);
 }
 }
 }
 for(let i=0;i<=16;i++){
 let a=i/16,b=min(1,a+.125);
 beam(cross(a,-4.85,-.88),cross(a,4.85,-.88),.186,deep);
 for(let j=-4;j<=4&&i<16;j++){
 beam(cross(a,j,-.23),cross(b,j,-1.24),.177,wood);
 beam(cross(a,j,-1.24),cross(b,j,-.23),.163,warm)
 }}
 function crane58(x,y,z,a){local(x,y,z,a,()=>{const W=0xf1e8d2,K=0x37312e,leg=0x4a4138;
 /* 丹頂鶴：一腳站、一腳收起來，脖子彎成一個 S，尾巴垂著黑羽毛 */
 limb([[.03,0,0,.011],[.028,.21,-.018,.011],[.032,.245,-.022,.016],[.028,.28,-.015,.011],[.026,.47,0,.018]],leg,6,2);limb([[-.03,.47,0,.017],[-.036,.33,.075,.011],[-.038,.31,.085,.015],[-.036,.345,.03,.010],[-.034,.375,-.05,.008]],leg,6,2);for(const q of [-.5,0,.5])beam([.03,.012,0],[.03+.085*sin(q),.006,.085*cos(q)],.009,leg,.005,5);beam([.03,.012,0],[.03,.006,-.04],.008,leg,.004,5);
 limb([[0,.515,.20,.022],[0,.545,.12,.092],[0,.565,-.01,.122],[0,.555,-.14,.098],[0,.525,-.25,.050],[0,.50,-.31,.015]],(u,v)=>shade(W,.86+.14*sin(u*tau)+.05*sin(v*30)),14,3);
 for(let i=0;i<9;i++){const q=(i-4)*.19,l=1-.10*abs(i-4)*.6;limb([[.05*sin(q*2),.575-.012*abs(i-4),-.14,.016],[.10*sin(q)*1.3,.555-.02*abs(i-4),-.25,.020],[.13*sin(q)*1.3,.47-.012*abs(i-4),-.34*l-.03,.013],[.14*sin(q)*1.3,.40,-.38*l-.02,.003]],shade(K,.92+.12*(i%2)),5,2)}
 limb([[0,.575,.12,.062],[0,.66,.205,.046],[0,.775,.205,.034],[0,.885,.160,.029],[0,.975,.165,.028],[0,1.02,.195,.030]],(u,v)=>{const nape=cos(u*tau-PI);return v>.22&&v<.90&&nape<.55?K:W},12,4);
 ball(0,1.032,.208,.036,.036,.052,W,10,7);ball(0,1.060,.205,.022,.013,.030,0xc4402b,8,5);for(const i of [-1,1])ball(i*.031,1.036,.228,.007,.008,.007,0x1c1410,5,3);limb([[0,1.025,.245,.018],[0,1.012,.33,.011],[0,.992,.425,.003]],0x8a7a4a,7,2);
 for(const i of [-1,1])for(let j=0;j<4;j++)stroke([[i*.105,.60-.03*j,.06-.02*j],[i*.122,.565-.03*j,-.06-.02*j],[i*.095,.545-.028*j,-.18-.015*j]],0xb5a888)})}
 for(let i of [.027,.964])for(let s of [-1,1]){
 let [x,y,z]=path(i,s*4.62);
 beam([x,y,z],[x,y+9.2,z],.135,wood,.07,8);
 for(let a of [0,1.57])beam([x-.83*sin(a),y+4.56,z-.83*cos(a)],[x+.83*sin(a),y+4.56,z+.83*cos(a)],.056,warm);
 // 原畫的華表：頂端斜斜的十字木，上面站一隻鶴
 for(let k of [-1,1])beam([x-.62,y+7.75-k*.36,z],[x+.62,y+7.75+k*.36,z],.055,warm);
 beam([x,y+9.2,z],[x,y+9.28,z],.24,deep,.24,12);crane58(x,y+9.28,z,i<.5?.4:2.7)}
 // 原畫橋的側面：一條寬寬的淺色弧，下面一條深一點的木頭
 for(let j of [-1,1]){const e=j*4.79;surface(90,1,(u,v)=>cross(u,e,.12-.30*v),0xd0a878);surface(90,1,(u,v)=>cross(u,e-j*.03,-.18-.78*v),(u,v)=>shade(0xaa855e,.93+.1*sin(u*230)));for(let h of [.125,-.18,-.96])line(90,u=>cross(u,e+j*.012,h),0x61462c);for(let i=1;i<46;i++)stroke([cross(i/46,e+j*.012,-.18),cross(i/46,e+j*.012,-.96)],0x7a5a3c)}
 flush('汴河 · 貫木虹橋');
 // Warehouses and old shopfronts
 for(let s of [-1,1])for(let j=0;j<3;j++){
 let rowZ=s>0?32+j*11:-24-j*11;
 for(let x=-78;x<82;){
 let w=r(5.4,10.7),z=rowZ+(j>0?r(-1.22,1.22):0);x+=w*.5;
 const market=s>0&&(x-w*.5<-29.4&&x>-62||j>0&&x+w*.5>-12&&x-w*.5<60||j===0&&x+w*.5>-14&&x-w*.5<62);
 if(!market&&abs(x-(x0+(z-z0)*dx/dz))>w*.5+5.9&&abs(x-(s>0?-23:18))>w*.5+4.7){
 let h=r(2.96,4.96);house(x,1.28,z,w,j===0?6.2:r(4.3,6.3),h,false,r(-.103,.103));
 if(j>0&&w>7.6&&r()<.29){house(x,1.28+h+.42,z,w*.65,3.94,2.9,false)}
 if(j>0&&r()<.37)tree(x+w*.3,1.23,z+4,r(4.52,9.28),true);
 if(j===0){
 box(x,h+.67,z-s*3.65,w*.88,.16,1.8,shade(0x98724d,r(.79,1.21)));
 for(let j of [-1,1])beam([x+w*.4*j,1.26,z-s*4.32],[x+w*.4*j,h+.68,z-s*4.32],.066,wood);
 box(x,h+.98,z-s*3.64,2.38,.57,.13,deep);
 for(let k=-2;k<3;k++)box(x+k*.38,h+1,z-s*3.73,.14,.31,.06,brass)
 }}
 x+=w*.5+r(.54,2.82)+(j&&r()<.22?r(4,8):0)
 }}
 for(let [x,z,h] of [[23,29,10],[-47,-19,9],[-41,-17,11],[35,-20,13],[-9,-19,9],[-27,-21,12]]){
 tree(x,1.22,z,h,true);stop(x,z,.36,.41)}
 // 畫面前景的大瓦房，一間朝一個方向，不排成一列
 for(let [x,z,w,d,h,a] of [[-2.5,45.5,15.5,10.5,4.9,.40],[20.5,46,18.5,11,4.8,-.07],[45,47,16.5,11,5.1,.27],[9.5,58.5,12.5,8,3.8,-.24],[33.5,59.5,14,8.4,4,.13],[58,60,12,8,3.9,-.2]])house(x,1.28,z,w,d,h,false,a);
 // 右下角的老柳樹：樹幹粗、長滿瘤，細枝往上撒開
 function willow58(x,z,h,lean,k=1){const y=1.1,bark=0x5d4836;let p=[x,y-.3,z],R=.62*k;const P=[[...p,R*1.34],[x+.02*k,y+.12,z+.06*k,R*1.06]];
 for(let i=1;i<=7;i++){p=[x+lean*h*.06*i+.2*k*sin(i*2.2),y+h*.082*i,z+.22*k*cos(i*1.7)];R*=1-.07*i;P.push([...p,R*(1+.12*sin(i*2.6))])}
 limb(P,(u,v)=>shade(bark,.9+.12*sin(u*tau*3+v*17)),14,5,.13);
 for(let i=0;i<9;i++){const a=i*.7+.3,t=.35+.65*((i*5)%9)/9,L=h*(.20+.10*((i*3)%4)/4),q=[p[0]+L*.62*cos(a),p[1]+L*t,p[2]+L*.62*sin(a)];limb([[...p,R*.62],[p[0]+L*.27*cos(a),p[1]+L*t*.55,p[2]+L*.27*sin(a),R*.4],[...q,R*.15]],bark,7,3);for(let j=0;j<6;j++){const b=a+(j-2.5)*.33,m=[q[0]+L*.34*cos(b),q[1]+L*(.24+.1*(j%3)),q[2]+L*.34*sin(b)];beam(q,m,R*.11,bark,R*.035,4);for(let n=0;n<13;n++){const c=b+(n-6)*.17,g=L*(.55+.35*r()),u=[];for(let v=0;v<=5;v++){const w=v/5;u.push([m[0]+g*.62*w*cos(c)+.03*sin(v*3+n),m[1]+g*(.92*w-.30*w*w),m[2]+g*.62*w*sin(c)])}stroke(u,0x6e5a44)}}}stop(x,z,.8*k,.8*k)}
 willow58(37.5,28.2,8.6,-.9);willow58(52.5,27.6,7.6,.5,.85);willow58(-55,29.5,7.4,.6,.8);
 flush('兩岸 · 瓦舍茶肆與枯柳');
 /* ===== 攤子上賣的東西（主委 12/27「精緻化一下清明上河圖裡的模組」）：碗盤、罈子、竹籃裝滿的果菜、蒸籠、茶爐、布匹…… =====
    每一攤有兩份，走近用細的，遠遠看用省的（wares64In 每幾格換一次）。不用 r()，才不會動到後面整座城的隨機排列 */
 function apart64(f,k=1,at=[0,0,0,1,0]){const o=[pos,col,idx,lp,lc,frame];coarse64=k;pos=[];col=[];idx=[];lp=[];lc=[];frame=at;f();const g={pos,col,idx,lp,lc};[pos,col,idx,lp,lc,frame]=o;coarse64=1;return g}
 const knot64=(P,c,r=.011,n=10)=>limb(P.map(p=>[...p,p[3]||r]),c,5,max(2,Math.round(n/(P.length-1))));
 /* 棚子、大傘、車子底下的陰影 */
 const shades64=[];function shadow64(w,d,x=0,z=0){const p=world([x,0,z]);shades64.push({x:p[0],y:p[1],z:p[2],a:Math.atan2(frame[4],frame[3]),lean:0,span:[w,d]})}
 const wares64=[];function wares(f){wares64.push({at:frame.slice(),f})}
 const lathe=(x,y,z,P,c,n=14,k=1)=>surface(n,P.length-1,(u,v)=>{const j=Math.round(v*(P.length-1)),[r,h]=P[j];return [x+r*k*cos(u*tau),y+h*k,z+r*k*sin(u*tau)]},c);
 const ring=(x,y,z,R,r,c,n=16)=>limb(Array.from({length:n+1},(_,j)=>[x+R*cos(j/n*tau),y,z+R*sin(j/n*tau),r]),c,5,1),hoop=(x,y,z,R,c,n=16)=>line(n,u=>[x+R*cos(u*tau),y,z+R*sin(u*tau)],c);
 function bowls(x,y,z,R,k,c){for(let i=0;i<k;i++){const h=y+i*R*.20,e=.01*sin(i*5+x*9);lathe(x+e,h,z-e,i===k-1?[[.0,.05],[.42,.05],[.46,0],[.50,.07],[.86,.34],[1,.62],[.95,.62],[.80,.36],[.40,.15],[0,.13]]:[[.42,.05],[.46,0],[.50,.07],[.86,.34],[1,.62],[.95,.62]],(u,v)=>shade(c,.80+.22*v+.06*sin(u*tau)),16,R);hoop(x+e,h+R*.62,z-e,R,shade(c,.42))}}
 function plates(x,y,z,R,k,c){for(let i=0;i<k;i++)lathe(x,y+i*.018,z,[[.55,0],[.60,.02],[1,.13],[.97,.15],[.55,.06],[0,.05]],(u,v)=>shade(c,.82+.2*v),18,R);hoop(x,y+(k-1)*.018+R*.14,z,R*.99,shade(c,.45))}
 function jar(x,y,z,s,c,lid){lathe(x,y,z,[[0,0],[.27,0],[.30,.04],[.40,.28],[.43,.50],[.37,.72],[.24,.84],[.20,.90],[.235,.955],[.20,.96]],(u,v)=>shade(c,(v>.62&&v<.72?.72:.84)+.20*pow(max(0,cos(u*tau-1)),6)+.12*v),16,s);for(const h of [.62,.66])hoop(x,y+h*s,z,(h<.64?.405:.392)*s,shade(c,.45));
 if(lid){surface(14,5,(u,v)=>{const q=u*tau,r=(v<.7?.245*v/.7:.245+.09*(v-.7)/.3*(1+.16*sin(q*7)))*s;return [x+r*cos(q),y+s*(1.02-.10*v*v-(v>.7?.12*(v-.7)/.3:0)),z+r*sin(q)]},(u,v)=>shade(lid,.92+.14*sin(u*tau*7)*v));ring(x,y+s*.93,z,.248*s,.010,0xb08d57,12)}else lathe(x,y+s*.93,z,[[.19,0],[0,.002]],0x2c1e16,12,s)}
 /* 竹籃：編紋、籃口一圈粗邊 */
 function basket(x,y,z,R,h,c=0xc39a5a){const f=(u,v)=>{const q=u*tau,r=R*(.72+.28*pow(v,.7))+.004*sin(q*12+(Math.floor(v*8)%2)*PI);return [x+r*cos(q),y+h*v,z+r*sin(q)]};surface(30,8,f,(u,v)=>shade(c,.72+.22*((Math.floor(u*15+.01)+Math.floor(v*8+.01))%2)+.08*v));for(let j=1;j<5;j++)line(20,u=>f(u,j/5),shade(c,.45));ring(x,y+h,z,R*1.005,.013,shade(c,1.06),18);surface(14,1,(u,v)=>[x+R*.93*v*cos(u*tau),y+h*.80,z+R*.93*v*sin(u*tau)],0x4a3420)}
 function fruit(x,y,z,r,c,i=0,leaf=0){surface(9,6,(u,v)=>{const q=PI*v,w=1-.16*Math.exp(-pow(v/.13,2))-.10*Math.exp(-pow((1-v)/.10,2));return [x+r*sin(q)*cos(u*tau),y+r*.94*w*cos(q),z+r*sin(q)*sin(u*tau)]},(u,v)=>shade(c,.80+.26*(1-v)+.10*sin(u*tau+i)));if(coarse64<2){beam([x,y+r*.76,z],[x+r*.12*sin(i),y+r*1.22,z+r*.12*cos(i)],r*.07,0x5a4326,r*.05,4);if(leaf)surface(3,3,(u,v)=>{const a=i*2.1,l=r*1.1*v,w=(u-.5)*r*.7*sin(PI*min(1,v*.92+.08));return [x+l*cos(a)-w*sin(a),y+r*(1.02+.12*sin(v*PI)),z+l*sin(a)+w*cos(a)]},(u,v)=>shade(0x6d7a3c,.85+.25*abs(u-.5)))}}
 /* 堆成小山 */
 function heap(x,y,z,R,r,c,n,leaf){if(coarse64>1){n=Math.ceil(n*.6);r*=1.2}for(let i=0;i<n;i++){const d=(R-r*.6)*sqrt((i+.5)/n),a=i*2.4;fruit(x+d*cos(a),y+r*.55+(R*.62)*(1-(d/R)**2)*.62,z+d*sin(a),r*(.93+.09*sin(i*7)),shade(Array.isArray(c)?c[i%c.length]:c,.93+.09*sin(i*3)),i,leaf&&i%3===0)}}
 function melon(x,y,z,r,a,c=0x8a9a4a){local(x,y+r*.86,z,a,()=>{surface(20,9,(u,v)=>{const q=u*tau,s=pow(sin(PI*v),.8)*(1+.045*cos(q*9)),l=-1.28*cos(PI*v);return [r*s*cos(q),r*.86*s*sin(q),r*l]},(u,v)=>shade(c,.88+.08*cos(u*tau*9)+.10*sin(u*tau)));limb([[0,0,r*1.22,.012],[.01,.02,r*1.42,.010],[.03,.035,r*1.55,.012]],0x6b5a30,5,2)})}
 function gourd(x,y,z,s,a){local(x,y,z,a,()=>{lathe(0,0,0,[[0,0],[.20,.02],[.31,.14],[.32,.28],[.24,.42],[.145,.50],[.17,.60],[.195,.68],[.15,.79],[.06,.86],[.03,.92],[0,.93]],(u,v)=>shade(0xc7a55c,.84+.2*pow(max(0,cos(u*tau-1)),4)+.05*sin(v*9)),14,s);limb([[0,.90*s,0,.010],[.02,1.0*s,0,.008],[.06,1.05*s,.01,.006]],0x6b5a30,5,2);ring(0,.505*s,0,.150*s,.008,0xa33f2c,10)})}
 /* 青菜：一把葉子綁起來 */
 function greens(x,y,z,s,a,c=0x7f9450){local(x,y,z,a,()=>{for(let i=0;i<9;i++){const b=(i-4)*.26,l=.85+.15*sin(i*4),up=.10+.05*(i%3);surface(4,6,(u,v)=>{const w=(u-.5)*s*(.10+.52*pow(v,1.5))*(1-.55*pow(v,7)),d=s*l*v;return [d*sin(b)+w*cos(b),s*(up*sin(v*PI*.8)+.05*(i%2))+.022*s*sin(u*13+v*9)*v+.05*s*(1-abs(2*u-1))*v,d*cos(b)-w*sin(b)]},(u,v)=>tint(0xe8e2c0,shade(c,.86+.10*(i%3)+.16*abs(2*u-1)),sm(.10,.55,v)));if(coarse64<2)line(5,v=>[s*l*v*sin(b),s*(up*sin(v*PI*.8)+.05*(i%2)+.05*v)+.006,s*l*v*cos(b)],0xd8d3a6)}ring(0,.05*s,.10*s,.075*s,.012*s+.004,0xb08d57,8)})}
 function radish(x,y,z,s,a){local(x,y,z,a,()=>{limb([[0,.075*s,0,.055*s],[0,.085*s,.10*s,.085*s],[0,.075*s,.32*s,.070*s],[.01,.045*s,.52*s,.035*s],[.03*s,.02*s,.70*s,.006]],(u,v)=>tint(0xb6c07a,0xf0e8d2,sm(.0,.25,v)),9,3);for(let i=0;i<5;i++){const b=(i-2)*.3;surface(2,4,(u,v)=>{const w=(u-.5)*s*.16*sin(PI*min(1,v*.85+.12)),d=-.42*s*v;return [d*sin(b)+w,s*(.09+.14*sin(v*2.2)),d*cos(b)]},(u,v)=>shade(0x74894a,.85+.2*v))}})}
 /* 米袋打開：袋口往外捲，裡面尖尖一堆，插一支木杓 */
 function openSack(x,z,k,i,grain){const c=[0x8f6f45,0x7d603c,0x9a7b50][i%3],f=(u,v)=>{const q=u*tau,R=[.19,.255,.27,.262,.268,.300,.292][Math.min(6,Math.round(v*6))],H=[0,.03,.15,.28,.36,.375,.315][Math.min(6,Math.round(v*6))],e=R*(1+.05*sin(q*3+i)+.03*sin(q*7+v*5))*k;return [x+e*cos(q),H*k+.012*sin(q*5+i),z+e*.92*sin(q)]};surface(18,6,f,(u,v)=>shade(c,.74+.32*v+.06*sin(u*tau*6)));for(const v of [5/6,1])line(18,u=>f(u,v),0x4a3420);surface(16,4,(u,v)=>[x+.262*k*v*cos(u*tau),.345*k+.115*k*(1-v)*(1+.3*v),z+.24*k*v*sin(u*tau)],(u,v)=>shade(grain,.86+.10*sin(u*31+v*23)+.10*(1-v)));
 limb([[x+.03,.40*k,z,.022],[x+.12,.50*k,z+.05,.015],[x+.24,.62*k,z+.10,.013]],0x9c6b40,6,2);ball(x+.02,.41*k,z-.01,.05,.026,.045,0x8a5a36,8,5)}
 function steamer(x,y,z,R,k,open){for(let j=0;j<k;j++){const h=y+j*.095;lathe(x,h,z,[[.94,0],[1,.0],[1,.082/R],[.93,.082/R]],(u,v)=>shade(0xc79b5a,.80+.10*sin(u*tau*14)+.12*v),22,R);for(const e of [.004,.080])hoop(x,h+e,z,R*1.005,0x6b4a2a,20);beam([x+R*.99,h+.045,z-.03],[x+R*.99,h+.045,z+.03],.012,0x8a5a36)}
 const t=y+k*.095-.013;surface(18,1,(u,v)=>[x+R*.93*v*cos(u*tau),t-.03,z+R*.93*v*sin(u*tau)],(u,v)=>shade(0xb58a50,.7+.2*sin(u*60)));if(open)for(let i=0;i<7;i++){const d=i?R*.60:0,a=i*tau/6;bun(x+d*cos(a),t-.03,z+d*sin(a),R*.27)}else{lathe(x,t,z,[[1.02,.0],[1.02,.05],[.80,.22],[.40,.33],[.10,.36],[0,.36]],(u,v)=>shade(0xb8894c,.80+.10*sin(u*tau*16)+.12*v),20,R);ring(x,t+R*.37,z,.03,.010,0x8a5a36,8)}}
 function bun(x,y,z,r){surface(12,6,(u,v)=>{const q=PI*.5*v,k=v<.18?1:1+.05*sin(u*tau*9)*(1-v);return [x+r*sin(q+.02)*k*cos(u*tau),y+r*.80*(cos(q))*(v<.12?.93:1),z+r*sin(q+.02)*k*sin(u*tau)]},(u,v)=>shade(0xfff6e2,.94+.14*(1-v)));if(coarse64<2)for(let i=0;i<6;i++)stroke([[x,y+r*.78,z],[x+r*.38*cos(i*tau/6+.3),y+r*.74,z+r*.38*sin(i*tau/6+.3)]],0xb9a27c)}
 /* 茶爐：泥爐子、紅炭、銅壺 */
 function stove(x,y,z,s){lathe(x,y,z,[[0,0],[.78,0],[.82,.05],[.70,.45],[.78,.95],[.84,1.05],[.74,1.05],[.62,.90]],(u,v)=>shade(0xa9714a,.80+.16*v+.06*sin(u*tau*3)),16,s*.24);for(const h of [.05,1.05])hoop(x,y+h*s*.24,z,s*.24*.84,0x5a3726);surface(6,4,(u,v)=>{const q=(u-.5)*.95;return [x+s*.182*sin(q),y+s*(.05+.10*v),z+s*.186*cos(q)]},0x2a1a13);for(let i=0;i<6;i++)ball(x+s*.05*(i-2.5),y+s*.068,z+s*.178,.02*s,.016*s,.018*s,i%2?0xe07a35:0xb5432a,6,4);
 const Y=y+s*.26;lathe(x,Y,z,[[0,0],[.60,0],[.84,.20],[.88,.45],[.66,.78],[.36,.90],[.34,.96],[0,1.02]],(u,v)=>shade(0xb07a3c,.76+.34*pow(max(0,cos(u*tau-1)),5)+.10*v),18,s*.20);ball(x,Y+s*.22,z,.026*s,.024*s,.026*s,0x7a4d24,8,5);limb([[x+s*.14,Y+s*.06,z,.040*s],[x+s*.22,Y+s*.10,z,.030*s],[x+s*.27,Y+s*.19,z,.020*s],[x+s*.32,Y+s*.215,z,.017*s]],0xb07a3c,8,3);limb([[x+s*.10,Y+s*.16,z,.012*s],[x+s*.08,Y+s*.31,z,.013*s],[x-s*.03,Y+s*.36,z,.014*s],[x-s*.12,Y+s*.29,z,.013*s],[x-s*.12,Y+s*.16,z,.012*s]],0x6b4526,6,3)}
 function cup(x,y,z,r,c,tea){bowls(x,y,z,r,1,c);if(tea)lathe(x,y+r*.44,z,[[.84,0],[0,.004]],tea,12,r)}
 /* 摺好的布：一疊一疊，布邊看得到一層層 */
 function folded(x,y,z,w,h,d,c,a=0){local(x,y,z,a,()=>{const f=(u,v)=>{const q=u*tau,X=Math.sign(cos(q))*pow(abs(cos(q)),.30),Y=Math.sign(sin(q))*pow(abs(sin(q)),.42);return [w/2*X*(1+.02*sin(v*9)),h/2+h/2*Y,(v-.5)*d]};surface(22,3,f,(u,v)=>shade(c,.86+.12*sin(u*tau)));for(const e of [0,1])surface(22,1,(u,v)=>{const p=f(u,e);return [p[0]*v,h/2+(p[1]-h/2)*v,p[2]]},shade(c,.80));for(let j=1;j<5;j++){const y=h*j/5;for(const e of [-1,1])stroke([[-w*.47,y,e*d*.503],[w*.47,y,e*d*.503]],shade(c,.52));stroke([[w*.503,y,-d/2],[w*.503,y,d/2]],shade(c,.52))}
 stroke([[-w*.2,h*1.004,-d/2],[-w*.2,h*1.004,d/2]],shade(c,.6))})}
 function bolt(x,y,z,r,l,a,c,trim=0xe1c58f){local(x,y,z,a,()=>{surface(16,1,(u,v)=>[(v-.5)*l,r+r*cos(u*tau),r*sin(u*tau)],(u,v)=>shade(c,.86+.14*cos(u*tau)));surface(4,1,(u,v)=>[(v-.5)*l,r+r*1.03*cos(-.9-u*.8),r*1.05*sin(-.9-u*.8)-.012*u],shade(c,1.08));for(const e of [-1,1]){surface(16,1,(u,v)=>[e*l*.5,r+r*v*cos(u*tau),r*v*sin(u*tau)],shade(c,.66));line(26,u=>{const q=u*tau*3,k=r*(.15+.80*u);return [e*(l*.5+.002),r+k*cos(q),k*sin(q)]},trim)}for(const q of [-.36,.36])line(14,u=>[q*l,r+r*1.012*cos(u*tau),r*1.012*sin(u*tau)],trim)})}
 /* 團扇：竹圈、絹面、一枝花 */
 function fan(x,y,z,s,a,c,up=1.2){local(x,y,z,a,()=>{const P=(u,v)=>{const h=s*(1.25+.62*v*cos(u));return [s*.62*v*sin(u),h*sin(up),h*cos(up)]},g=t=>[0,t*sin(up),t*cos(up)];surface(20,3,(u,v)=>P(u*tau,v),(u,v)=>shade(c,.96+.06*v));line(24,u=>P(u*tau,1),0x6b4526);line(24,u=>P(u*tau,.95),0x9c6b40);limb([[...g(.0),.010],[...g(s*.55),.011],[...g(s*.8),.008],[...g(s*1.8),.004]],0x7a4d24,6,2);const Q=(X,Y)=>{const h=s*(1.25+Y*.62);return [s*.62*X,h*sin(up)+.004*cos(up),h*cos(up)-.004*sin(up)]};stroke([Q(-.5,-.55),Q(-.15,-.1),Q(.2,.12),Q(.5,.5)],0x5a4326);stroke([Q(-.15,-.1),Q(-.25,.3)],0x5a4326);for(const [X,Y] of [[.2,.14],[.48,.48],[-.25,.32],[.02,.02]])for(let i=0;i<5;i++){const b=i*tau/5;stroke([Q(X,Y),Q(X+.10*cos(b),Y+.10*sin(b)),Q(X+.08*cos(b+.6),Y+.08*sin(b+.6)),Q(X,Y)],0xb5432a)}})}
 function fish(x,y,z,s,a,c){local(x,y,z,a,()=>{surface(10,9,(u,v)=>{const r=s*.13*pow(sin(PI*min(1,.06+v*.90)),.75)*(1-.45*v);return [r*.55*cos(u*tau)*1.1,s*.075+r*sin(u*tau)*.62,s*(v-.5)*.92+.0]},(u,v)=>tint(c,0xe6d6b2,sm(.45,.95,.5-.5*sin(u*tau))));surface(4,3,(u,v)=>[.03*s*sin(v*2),s*.075+(u-.5)*s*.22*v,s*(.40+.17*v-.05*(1-abs(2*u-1))*v)],shade(c,.8));for(const i of [-1,1])ball(i*s*.040,s*.095,-s*.385,.010*s,.012*s,.012*s,0x1c1410,5,3)})}
 /* 桌子：三塊板、斜腳、橫木 */
 function table(w,d,y,c=wood){for(let i=0;i<3;i++){const z=(i-1)*d*.335;box(0,y,z,w,.055,d*.325,shade(c,[1,.93,1.05][i]));stroke([[-w/2,y+.029,z+d*.163],[w/2,y+.029,z+d*.163]],0x4a2c1e)}inkBox(0,y,0,w,.055,d,0x4a2c1e);
 for(const i of [-1,1])for(const k of [-1,1])beam([i*w*.42,y,k*d*.36],[i*w*.455,0,k*d*.44],.036,deep,.030,6);for(const k of [-1,1])beam([-w*.435,y*.42,k*d*.395],[w*.435,y*.42,k*d*.395],.020,shade(c,.8));for(const i of [-1,1])beam([i*w*.43,y*.55,-d*.38],[i*w*.43,y*.55,d*.38],.020,shade(c,.8))}
 function stool(x,z,a){local(x,0,z,a,()=>{box(0,.30,0,.42,.045,.22,0x8a5a36);inkBox(0,.30,0,.42,.045,.22,0x4a2c1e);for(const i of [-1,1])for(const k of [-1,1])beam([i*.15,.29,k*.07],[i*.19,0,k*.10],.018,deep)})}
 const CEL=0x7f9c86,WHT=0xe4d9c0,TEA=0x7a4a30,BLU=0x5c7f86;
 /* 蓆棚裡的大攤：0 陶瓷、1 果菜、2 布匹 */
 function goodsMat(kind,w,d,q){const T=.455,W=w*.62,D=d*.36,X=t=>W*(t-.5),F=D*.22,B=-D*.22;table(W,D,.42);
 if(kind===0){bowls(X(.09),T,F,.125,5,CEL);bowls(X(.17),T,B,.13,4,WHT);bowls(X(.245),T,F,.115,6,TEA);plates(X(.35),T,B*.8,.17,5,WHT);plates(X(.36),T,F,.14,4,CEL);jar(X(.49),T,B*.5,.42,CEL,q%2?0xb5563a:0);vase(X(.585),T,F*.7,.30,0xd2c5ab,1);vase(X(.655),T,B,.38,[0x528577,0x8a5236][q%2],2);
 for(let i=0;i<6;i++)cup(X(.745)+(i%3)*.115,T,B*.9+Math.floor(i/3)*.13,.048,[WHT,CEL][i%2]);jar(X(.93),T,B*.4,.34,TEA,0x8c3b2c);vase(X(.80),T,F*1.2,.21,0xc0b99b,0);
 jar(-W*.44,0,D*.86,.62,0x6b4632,0xb5563a);jar(-W*.30,0,D*.98,.50,0x8a5a3c,0);jar(W*.42,0,D*.92,.58,0x54685e,0xc9a06a);for(let i=0;i<3;i++)jar((i-1)*W*.24,0,-d*.31,.56-.06*(i%2),[0x7a4a30,0x5f7363,0x8a6244][i],i%2?0:0xa8895a)}
 else if(kind===1){const S=[[0xe09a52,.062,17,1],[0xb23c2a,.045,26,0],[0xb9a83e,.060,17,1],[0x9c4a5a,.042,26,0],[0xd8a83a,.058,17,1]];for(let i=0;i<4;i++){const [c,r,n,l]=S[(i+q)%5],x=X(.13+.247*i);basket(x,T,B*.35,.225,.13);heap(x,T+.115,B*.35,.225,r,c,n,l)}
 for(let i=0;i<5;i++)melon(X(.10+.20*i)+.03*sin(i*3+q),T,D*.36,.085+.008*(i%2),1.2+.9*sin(i*2+q),[0x93a052,0xb8a04a,0x7d8f56][(i+q)%3]);
 surface(10,3,(u,v)=>[-W*.60+W*1.24*u,.012+.006*sin(u*40),D*(.66+.62*v)],(u,v)=>shade(0xb8975a,.80+.13*(Math.round(u*10)%2)+.06*(Math.round(v*3)%2)));for(const v of [0,1])line(8,u=>[-W*.60+W*1.24*u,.020,D*(.66+.62*v)],0x6b4a2a);
 for(let i=0;i<3;i++)greens(-W*.45+i*.24,.02,D*.95+.05*(i%2),.46,.25*sin(i*3+q));for(let i=0;i<5;i++)radish(W*.16+i*.13,.02+(i>3?.09:0),D*.82,.55,.15*sin(i*5));gourd(W*.46,0,D*.85,.42,q);gourd(W*.53,0,D*.98,.36,q+1);
 openSack(-W*.30,-d*.31,1.05,q,0xe8d9b0);openSack(0,-d*.33,1.1,q+1,0xc98f4a);openSack(W*.28,-d*.31,1.0,q+2,0x8a4a38)}
 else{const C=[0x9c4a34,0x3f5a78,0x7f9c86,0xd2a65a,0x7a4f63,0xd8cdb0,0x54685e];for(let i=0;i<4;i++)for(let j=0;j<3-(i%2);j++)folded(X(.09+.135*i),T+j*.095,B*.4+.01*sin(j*4),.33,.092,.46,C[(i*3+j*2+q)%7],.05*sin(i*4+j*3));
 for(let i=0;i<5;i++)bolt(X(.80),T+(i>2?.135:0),B*.8+(i%3)*.165+(i>2?.08:0),.078,.95,.02*sin(i*3),C[(i*2+q)%7]);vase(X(.605),T,F*.9,.20,0x54685e,2);for(let i=0;i<3;i++)fan(X(.605)+.03*(i-1),T+.12,F*.9,.15,.55*(i-1)+PI*(q%2),[0xe9dcbc,0xd9b58a,0xc9d0b4][i],1.28);
 surface(20,7,(u,v)=>[X(.05+.52*u),T-.44*v+.004,D*.5+.02+.020*sin(u*26)*v],(u,v)=>shade(v>.86?0xe1c58f:C[(q+1)%7],.86+.13*sin(u*26)));
 basket(-W*.40,0,D*.98,.24,.30);for(let i=0;i<5;i++)bolt(-W*.40+.03*(i-2),.20+.04*(i%2),D*.98+.06*(i-2),.045,.42,1.3+.25*i,C[(i+3)%7]);for(let i=0;i<3;i++)sack58((i-1)*W*.30,-d*.31,i+q);folded(W*.40,0,D*.95,.5,.24,.42,0xa58756,.1);folded(W*.40,.24,D*.95,.46,.16,.40,C[q%7],-.06)}}
 /* 大傘下的小攤：0 茶水、1 饅頭、2 果子、3 葫蘆團扇、4 魚 */
 function goodsUmbrella(kind,w,q){const T=.395,W=w*.8;table(W,.72,.36);
 if(kind===0){stove(-W*.34,T,-.02,.95);for(let i=0;i<5;i++)cup(W*(-.06+.105*i),T,.20,.060,i%2?CEL:WHT,0xa8743a);bowls(W*.14,T,-.16,.085,5,CEL);jar(W*.30,T,-.14,.33,TEA,0xb5563a);jar(W*.42,T,.02,.25,0x54685e,0xc9a06a);stool(-W*.18,.72,.1);stool(W*.24,.74,-.15);jar(W*.62,0,-.18,.58,0x6b4632,0xa8895a);openSack(W*.70,.32,.8,q,0x6d6a3a)}
 else if(kind===1){steamer(-W*.30,T,-.04,.225,3,0);steamer(W*.02+.10,T,-.03,.215,2,1);basket(W*.36,T,-.02,.19,.10);for(let i=0;i<9;i++){const d=i<6?.115:.045,a=i*tau/6+(i>5?1:0);bun(W*.36+d*cos(a)*(i<6?1:1.2),T+.085+(i>5?.055:0),-.02+d*sin(a)*(i<6?1:1.2),.058)}bowls(-W*.02,T,.24,.075,4,WHT);sack58(W*.60,-.2,q);openSack(W*.72,.22,.9,q,0xefe6cf)}
 else if(kind===2){const S=[[0xd98a4a,.056],[0xb23c2a,.044],[0xc9b545,.055],[0x8e9a48,.052]];for(let i=0;i<3;i++){const [c,r]=S[(i+q)%4],x=W*(-.32+.32*i)+(i===1?.0:0);basket(x,T,i===1?.13:-.03,.185,.10);heap(x,T+.085,i===1?.13:-.03,.185,r,c,r<.05?26:19,1)}for(let i=0;i<3;i++)melon(W*(-.42+.14*i),0,.56+.03*(i%2),.105,1.3+.6*sin(i*4+q),i%2?0xb8a04a:0x93a052);sack58(W*.60,-.2,q);basket(W*.70,0,.22,.22,.20);heap(W*.70,.185,.22,.22,.058,0xd8a83a,20,1)}
 else if(kind===3){for(let i=0;i<4;i++)gourd(W*(-.42+.12*i),T,-.16+.05*(i%2),.30-.03*(i%2),i);for(let i=0;i<3;i++){const x=W*(-.33+.17*i);box(x,T+.02,.13,.10,.04,.07,0x6b4526);fan(x,T+.03,.13,.15,.18*(i-1),[0xe9dcbc,0xd9b58a,0xc9d0b4][i],1.36)}for(let i=0;i<4;i++)jar(W*(.18+.09*i),T,-.17,.20,[TEA,CEL,WHT,0x54685e][i],i%2?0xb5563a:0);plates(W*.30,T,.15,.11,4,WHT);basket(W*.62,0,-.12,.22,.24);for(let i=0;i<4;i++)gourd(W*.62+.09*cos(i*1.6),.19,-.12+.09*sin(i*1.6),.26,i*2);sack58(W*.72,.30,q)}
 else{for(const i of [-1,1]){const x=i*W*.27;lathe(x,T,0,[[0,.10],[.86,.10],[.94,.0],[1,.0],[1.04,.46],[.97,.46],[.93,.14]],(u,v)=>shade(0x9c6b40,.80+.14*sin(u*tau*11)+.08*v),22,.25);for(const h of [.10,.38])hoop(x,T+h*.25,0,.262,0x4a3420,18);surface(16,1,(u,v)=>[x+.236*v*cos(u*tau),T+.052,.236*v*sin(u*tau)],0x6f8a84);for(let j=0;j<4;j++)fish(x+.055*(j-1.5),T+.045+.012*(j%2),.02*sin(j*3),.36,.25*sin(j*4+i),[0x6d7468,0x8a7a56,0x59655e,0xa8643c][j])}
 jar(W*.60,0,-.15,.55,0x54685e,0);basket(W*.70,0,.28,.22,.18);for(let j=0;j<4;j++)fish(W*.70+.05*(j-1.5),.17+.014*j,.28,.36,.3*sin(j*3)+.4,[0x8a7a56,0x6d7468][j%2])}}
 function wares64In(){const g0=new T.Group();g0.name='攤子上的貨';scene.add(g0);const L=[],mk=(g)=>{const o=new T.Group(),b=(p,c)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));return q};const m=b(g.pos,g.col);m.setIndex(g.idx);m.computeVertexNormals();o.add(new T.Mesh(m,paint));if(g.lp.length){const l=b(g.lp,g.lc);l.setAttribute('normal',l.attributes.color);o.add(new T.LineSegments(l,ink))}g0.add(o);return o};
 /* 省的那份先畫好；細的等人第一次走近才畫（每次只畫一攤，不會卡），進場才不會等太久 */
 const make=(q,k)=>{const g=apart64(q.f,k,q.lean===undefined?q.at:[0,0,0,1,0]);if(k>1)g.lp=[];const o=mk(g);if(q.lean!==undefined){o.position.set(q.at[0],q.at[1],q.at[2]);o.rotation.set(-q.lean,-q.yaw,0,'YXZ')}return o};
 for(const q of wares64)L.push({q,x:q.at[0],y:q.at[1],z:q.at[2],n:null,f:make(q,3.1)});
 let tick=3;const sort=(all)=>{const e=seer&&seer.position;if(!e)return;let made=0;for(const q of L){const d=hypot(q.x-e.x,q.y-e.y,q.z-e.z);let on=d<(q.n&&q.n.visible?14:12.5);if(on&&!q.n){if(made&&!all)on=false;else{q.n=make(q.q,1);made++}}if(q.n)q.n.visible=on;q.f.visible=!on}};motion.push(()=>{if(tick++%8===0)sort()});scene.userData.wares64={list:L,sort}}
 function parasol(x,y,z,w){
 beam([x,y,z],[x,y+2.8,z],.041,wood);
 let f=(u,v)=>[x+w*v*cos(tau*u),y+2.74-.48*v**1.51,z+w*v*sin(tau*u)];
 surface(40,5,f,pick([0xc09155,0xcaac74,0xb57847,0xd7b574]));
 for(let i=0;i<25;i++)line(5,v=>f(i/25,v),deep);line(40,u=>f(u,1),deep);ball(x,y+2.76,z,.081,.14,.081,deep)}
 // Cloth placards on curved bamboo battens. One shared texture and draw.
 const markPos=[],markUV=[],markIx=[],marks=['茶','酒','綢','香','果','藥','米','餅','紙','瓷','魚','醬'];
 const linen=typeof document==='undefined'?null:document.createElement('canvas');
 if(linen){
 linen.width=1024;linen.height=768;
 let g=linen.getContext('2d');
 marks.forEach((s,i)=>{
 let x=i%4*256,y=Math.floor(i/4)*256;
 g.save();g.translate(x,y);
 let dark=i%4===1||i===4||i===7,ink=dark?'#f3d096':'#3c271e',ground=dark?(i%2?'#7e3022':'#274d48'):'#f3d296';
 g.fillStyle=ground;g.fillRect(0,0,256,256);
 for(let k=0;k<3;k++){
 g.strokeStyle=k===1?'#b48346':ink;g.lineWidth=k===1?4:2;let n=[9,15,25][k];g.strokeRect(n,n,256-2*n,256-2*n)}
 g.fillStyle=ink;g.font='bold 176px "Noto Serif CJK TC","Songti TC","PMingLiU",serif';
 g.textAlign='center';g.textBaseline='middle';g.translate(128,128);g.transform(1,.02,-.056,1,0,0);g.fillText(s,0,0);
 g.restore()})}
 function flag(x,y,z,turn,i,w){
 local(x,y,z,turn,()=>{
 let k=markPos.length/3;
 beam([-.61*w,0,0],[.61*w,0,0],.032,wood,.025,8);
 for(let s of [-1,1]){beam([s*.56*w,0,0],[s*.56*w,-w*.31,0],.021,brass,.038);ball(s*.561*w,.002,0,.052,.052,.052,0x976a36)}
 let f=(u,v)=>[(u-.5)*w+.087*w*v*v,-.037-w*1.32*v+.027*sin(u*5.7)*v,.071*sin(6*u+v*1.75)*v+.12*v*v];
 for(let j=0;j<=7;j++)for(let l=0;l<=8;l++){
 let u=l/8,v=j/7;markPos.push(...world(f(u,v)));markUV.push((i%4+.015+.97*u)/4,1-(Math.floor(i/4)+.015+.97*v)/3,(i%4+.5)/4);
 if(j*l){let a=k+j*9+l;markIx.push(a-10,a-9,a,a,a-1,a-10)}
 }
 for(let l of [0,1,2,3,4,5,6]){
 let u=(l+.5)/7;
 let [a,b,c]=f(u,1);
 beam([a,b,c],[a+.01,b-w*(.111+.052*cos(6*u)),c],.027*w,i%2?0xcf9e56:0x8c3221,.037*w)
 }
 })}
 function finishSigns(){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(markPos,3));g.setAttribute('color',new T.Float32BufferAttribute(markUV,3));g.setIndex(markIx);g.computeVertexNormals();
 const tex=linen?new T.CanvasTexture(linen):new T.Texture();
 tex.anisotropy=4;const m=shader(`uniform sampler2D linen;
 void main(){vec3 dye=texture2D(linen,vec2(gl_FrontFacing?2.*tone.z-tone.x:tone.x,tone.y)).rgb;
 float d=noise(P.xz*4.+P.y*.44);finish(dye*(.88+d*.14+.043*sin(P.y*139.)));}`);
 m.uniforms={...uniform,linen:{value:tex}};m.addEventListener('dispose',()=>tex.dispose());
 let obj=new T.Mesh(g,m);obj.name='市招 · 十二行幌';scene.add(obj)
 }
 function vase(x,y,z,s,glaze,style){
 let rad=[[.58,.67,.84,.94,.86,.48,.36,.46],[.49,.7,.98,.89,.6,.43,.71,.75],[.59,.83,.955,.965,.87,.78,.71,.83]][style];
 let shape=(u,t)=>{let k=6.999*t,h=Math.floor(k),d=mix(rad[h],rad[h+1],k-h)*s*.49;return [x+sin(u*tau)*d,y+t*s,z+cos(u*tau)*d]};
 surface(14,14,shape,(u,t)=>shade(glaze,.93+.18*t+.133*pow(max(0,cos(u*tau-1)),9)));
 for(let t of [.39,.657,.702,.974])line(16,u=>shape(u,t),t>.9?brass:deep);
 beam([x,y+s*.974,z],[x,y+s*.995,z],s*rad[7]*.425,0x442c20,s*rad[7]*.425,12)
 }
 let nStalls=0;const far58=[9,10,15,16];/* 原畫的人都擠在橋上，對岸只留四個攤 */
 function provision(style){
 const woven=[0x946038,0xbe9052,0xb68a55],silk=[0xbc5639,0x677d6a,0xe9bd83,0x92504c,0x526065];
 if(style===0||style===3){
 for(let i=-2;i<=2;i++)vase(i*.421,.91,.012,r(.289,.398),pick(style===0?[0x528577,0x9fa483,0xd2c5ab]:[0x77442e,0x563829,0x9f6843]),style===0?1:2);
 for(let i=-1;i<=1;i++)vase(i*.52,.91,-.307,.292,0xc0b99b,0)
 }else if(style===1){
 for(let j=0;j<3;j++)for(let k=0;k<6-j;k++){
 let x=(k-2.5+j*.5)*.337,y=1.039+j*.208,c=pick(silk);
 beam([x,y,-.324],[x,y,.355],.134,c,.134,12);
 for(let t of [-.182,.209])beam([x,y,t],[x,y,t+.029],.137,brass,.137,12);
 for(let e of [.042,.087,.128])line(17,u=>[x+e*cos(u*tau),y+e*sin(u*tau),.356],shade(c,.546))
 }}else{
 for(let i=-1;i<=1;i++){
 let x=i*.709,c=pick([0xc77931,0xb14226,0xa4a443,0xcf9f39,0x879344,0xdcb07a]);
 beam([x,.9,0],[x,1.064,0],.261,woven[style%3],.34,16);
 for(let j=0;j<4;j++)line(20,u=>[x+(.287+.017*j)*cos(tau*u),.947+j*.04,(.287+j*.017)*sin(tau*u)],j===3?0xe3af6f:wood);
 for(let j=0;j<15;j++){
 let a=j*2.4,d=.248*sqrt(j/15);
 ball(x+cos(a)*d,1.091+.142*(1-d*4),sin(a)*d,.079,.07,.077,shade(c,r(.87,1.14)),11,7);if(coarse64<2){const X=x+cos(a)*d,Y=1.091+.142*(1-d*4),Z=sin(a)*d;beam([X,Y+.058,Z],[X+.008*sin(j),Y+.088,Z+.008*cos(j)],.006,0x5a4326,.004,4)}
 }}
 }}
 function stall(x,y,z,a,awning){
 let serial=nStalls++,style=[0,2,1,3,4,0,1][serial%7],sign=[0,4,2,1,7,9,3][serial%7];
 local(x,y,z,a,()=>{
 let orig=seed;
 const slope=x1=>{if(y<1.4)return 0;let [u,,v]=world([x1,0,0]);return arch(clamp(foot(u,v)[0]))-y};

 for(let j of [-1,1])for(let k of [-1,1]){
 let b=slope(j*.92);box(j*.92,.4+.5*b,k*.39,.089,.85-b,.089,wood);
 beam([j*.918,.32,k*.38],[j*.59,.812,k*.38],.04,deep)}
 box(0,.84,0,2.26,.125,.96,wood);
 beam([-.92,.186+slope(-.92),.379],[.92,.186+slope(.92),.379],.041,deep);
 for(let m=0;m<9;m++){
 let c=[0x5a6055,0x8a4133,0x5e4442,0xa17b54][style%4],x=(m-4)*.229;
 box(x,.66,.485,.227,.472,.033,shade(c,1+.047*sin(m*3)));
 box(x,.468,.51,.227,.019,.013,brass)
 }
 if(!awning)parasol(0,0,-.42,1.38);
 else{
 const c=[0x795543,0x5f6b5b,0x955139,0x8c6546,0xa07b59][style];
 for(let s of [-1,1]){
 beam([s*1.14,slope(s*1.14),-.53],[s*1.14,2.67,-.53],.05,wood);
 beam([s*1.136,1.92,-.53],[s*1.136,2.261,.956],.04,wood);
 beam([s*1.14,2.615,-.75],[s*1.14,2.203,1.171],.04,warm)}
 beam([-1.387,2.18,1.13],[1.387,2.18,1.13],.04,deep);
 let f=(u,v)=>[(u-.5)*2.83,2.657-.437*v-.052*sin(v*PI)+.031*cos(u*tau*9),1.96*v-.8];
 surface(54,9,f,(u,v)=>shade(c,.92+.094*cos(u*56)));
 for(let j=0;j<9;j++){
 surface(6,2,(u,v)=>{let p=f((u+j)/9,1);p[1]-=v*(.164+.05*sin(PI*u));return p},j%3===0?0xe4bd87:c);
 line(6,u=>f((u+j)/9,1),0xe7b677)
 }
 }
 // Leave the middle of the counter open to show the seller's hands.
 if(y<1.4)box(0,.062,-.924,1.94,.133,.747,0x765336);
 const sd=seed;wares(()=>{const o=seed;seed=sd;provision(style);seed=o});
 if(y<1.4){
 if(serial%3!==1)vase(.71,.008,.007,.61,0x89472a,2);
 if(serial%4===1||serial%4===0){
 beam([1.14,0,.41],[1.14,3.47,.41],.039,wood,.036,8);
 beam([1.14,3.39,.41],[1.14,3.39,1.71],.027,deep);
 flag(1.14,3.39,1.244,-a,sign,.757);
 silk59(1.14,2.757,.542,.48,0xdc6332)}
 }
 seed=orig;
 })}
 // Four high standards at the bridge landings carry cloth hung above the visitors.
 for(let t of [.027,.964])for(let side of [-1,1]){
 let [x,y,z]=path(t,side*4.62);
 beam([x,y+4.561,z],[x+side*1.4,y+4.561,z],.038,wood);
 flag(x+side*.769,y+4.56,z,.13,side===1?(t<.5?1:0):(t<.5?0:7),.979);
 silk59(x,y+3.85,z+.54,.75,0xe18a3e)
 }
 for(let [x,z,a,i] of [[-27.59,26.21,-.17,4],[-18.15,31.97,.23,3],[-27.21,39,-.1,9],[-18.68,44,.31,6],[-32,25,.22,8],[24,-17,0,10],[-11,-17,-.15,5]]){
 beam([x,1.26,z],[x,5.476,z],.064,wood,.048);
 beam([x-.13,5.3,z],[x+1.277,5.3,z],.048,deep);
 flag(x+.66,5.3,z,0,i,.96);
 beam([x,1.27,z],[x,1.63,z],.213,0x634432,.153)
 }
  // ===== 橋南集市：照原畫補上草蓆棚、大傘、牛車、驢子、豬、轎子、藍白酒旗 =====
 const G0=1.27;
 // 草蓆棚：竹竿撐著一張斜斜的蓆子，下面是貨和矮桌
 let n64=0;function mat58(x,z,w,d,h,a,tilt=.5,kind=0){local(x,G0,z,a,()=>{for(let i of [-1,1])for(let k of [-1,1])beam([i*w*.44,0,k*d*.42],[i*w*.44,h+(k>0?tilt:-tilt)*.5,k*d*.42],.055,wood,.045);const f=(u,v)=>[(u-.5)*w,h+tilt*(v-.5)+.06-.10*sin(PI*u)*sin(PI*v),(v-.5)*d],c=[0xa67c4c,0x916a40,0xb48d5a][kind%3];surface(16,8,f,(u,v)=>shade(c,.84+.12*sin(u*60)+.10*sin(v*44)));for(let i=0;i<=Math.round(w/.42);i++)line(6,v=>{const p=f(i/Math.round(w/.42),v);p[1]+=.02;return p},shade(c,.52));for(let i=0;i<=Math.round(d/.42);i++)line(8,u=>{const p=f(u,i/Math.round(d/.42));p[1]+=.02;return p},shade(c,.6));for(let k of [0,1])beam(f(0,k),f(1,k),.045,warm);const q=n64++;shadow64(w*1.02,d*1.05);wares(()=>goodsMat(kind,w,d,q))});stop(x,z,w*.33,d*.22,a||.001);for(const i of [-1,1])for(const k of [-1,1])stop(x+i*w*.44*cos(a)-k*d*.42*sin(a),z+i*w*.44*sin(a)+k*d*.42*cos(a),.24,.24)}
 function sack58(x,z,i=0){bag58(x,0,z,1,i)}
 // 布袋：底下寬、肩膀斜、袋口綁一圈草繩
 function bag58(x,y,z,k,i){const R=[.17,.25,.265,.245,.19,.075,.065,.115],H=[0,.03,.13,.27,.40,.47,.50,.60],c=[0x8f6f45,0x7d603c,0x9a7b50][abs(i)%3];surface(11,14,(u,v)=>{const q=v*6.999,j=Math.floor(q),f=q-j,e=(mix(R[j],R[j+1],f)*(1+.06*sin(u*tau*3+i*2)+.05*sin(v*9+i)))*k;return [x+e*cos(u*tau),y+mix(H[j],H[j+1],f)*k,z+e*.86*sin(u*tau)]},(u,v)=>shade(c,.72+.34*v+.08*sin(u*tau*5+i)));for(let q of [.475,.495])line(12,u=>[x+.078*k*cos(u*tau),y+q*k,z+.07*k*sin(u*tau)],0x3f2f1c)}
 // 大傘
 function brolly58(x,z,w){parasol(x,G0,z,w);const q=i58++;local(x,G0,z,.35*sin(x*1.7),()=>{shadow64(w*1.5,w*1.35);wares(()=>goodsUmbrella(q%5,w,q))});stop(x,z,w*.5,w*.42)}
 let i58=0;
 // 牲口：這裡只記下誰站在哪裡、頭低多少、毛色，模型等城蓋好再一起放（herd64）。k：ox 牛、calf 小牛、ass 驢、pig 豬；load：1 布包、2 炭筐、3 糧袋
 const cattle64=[];
 function beast58(x,z,a,k,load=0,G0=1.27,o={}){const c=cos(a),s=sin(a),h=G0===1.27?null:(d=>{const t=foot(x-s*d,z+c*d)[0];return arch(clamp(t))}),lean=h?Math.atan((h(.5)-h(-.5))):0;
 cattle64.push({x,y:h?h(0):G0,z,a,k,load,lean,nod:o.nod||0,turn:o.turn||0,dye:o.dye||0xffffff,size:o.size||1,id:cattle64.length});
 if(!o.yoked)stop(x,z,...{pig:[.30,.60],calf:[.32,.78],ass:[load?.60:.42,1.0],ox:[.5,1.3]}[k],a||.001)}
 // 車輪：方方的輪圈、一根根輪輻、中間凸出來的車轂，包一圈鐵、釘一圈釘子
 function wheel58(x,y,z,R){const at=(q,r,w)=>[x+w,y+r*sin(q),z+r*cos(q)],S=[[-.045,.055],[.045,.055],[.045,-.055],[-.045,-.055],[-.045,.055]];
 for(let e=0;e<4;e++)surface(30,1,(u,v)=>{const p=S[e+Math.round(v)];return at(u*tau,R+p[1],p[0])},e===0?0x4a4038:(u)=>shade(wood,.92+.10*sin(u*tau*8)));
 for(const w of [-.047,.047]){line(36,u=>at(u*tau,R+.055,w),0x3b2619);line(36,u=>at(u*tau,R-.055,w),0x4d3327);for(let i=0;i<8;i++)stroke([at(i/8*tau+.1,R-.055,w),at(i/8*tau+.1,R+.055,w)],0x4d3327)}
 for(let i=0;i<16;i++){const q=i/16*tau;beam(at(q,.10,0),at(q,R-.05,0),.026,warm,.019,5);ball(...at(q+.2,R+.055,0),.016,.012,.016,0x2f2a26,5,3)}
 surface(14,8,(u,v)=>{const w=(v-.5)*.36,r=.075+.045*(1-(2*v-1)**2);return at(u*tau,r,w)},(u,v)=>shade(deep,.9+.35*abs(2*v-1)));for(const w of [-.12,.12])beam([x+w-.012,y,z],[x+w+.012,y,z],.093,0x4a4038,.093,14);for(const w of [-.18,.18])ball(x+w,y,z,.02,.045,.045,0x2f2a26,8,5)}
 /* 背上的東西畫在驢子自己的座標裡（背高 1.02、身體半寬 .21），跟著驢子一起斜、一起呼吸 */
 function pack64(kind){
 const cloth=[0,0x3f5a78,0x7a5136,0x8c3b2c][kind],trim=[0,0xe1c58f,0xc9a06a,0xe1c58f][kind],rope=0xb08d57;
 // 褥子：蓋在背上，兩邊垂下來，滾一圈邊
 const pad=(u,v)=>{const q=(u-.5)*2.7,z=-.30+.50*v,w=.226+.012*sin(v*PI);return [(w+.012*abs(sin(q))*sin(v*19+q*3))*sin(q),.785+(.232+.012*sin(v*PI))*cos(q)*(cos(q)<0?.75:1),z]};
 surface(18,10,pad,(u,v)=>{const e=min(u,1-u,v*1.4,(1-v)*1.4);return e<.05?trim:e<.09?shade(cloth,.75):shade(cloth,.92+.10*sin(u*40)*sin(v*30))});for(const v of [0,1])line(16,u=>pad(u,v),0x3b2619);for(const u of [0,1])line(8,v=>pad(u,v),0x3b2619);
 // 鞍架：前後兩個彎木，中間兩根橫木
 for(const z of [-.21,.11])limb([[-.275,.80,z,.020],[-.245,.95,z,.024],[-.13,1.075,z,.027],[0,1.125,z,.029],[.13,1.075,z,.027],[.245,.95,z,.024],[.275,.80,z,.020]],0x8a5a36,7,3);
 for(const i of [-1,1])for(const y of [.86,1.03])beam([i*(y<.9?.268:.185),y,-.27],[i*(y<.9?.268:.185),y,.17],.016,0x9c6b40,.016,6);
 // 肚帶、胸前的攀胸、屁股後面的鞦
 for(const z of [-.08,-.02])knot64(Array.from({length:9},(_,i)=>{const q=PI*(i/8)-PI/2;return [.232*sin(q+PI/2-PI/2)*1.0,.765-.222*cos(q),z]}),rope,.0095,16);
 knot64([[-.25,.88,.12],[-.205,.84,.30],[-.11,.82,.475],[0,.815,.525],[.11,.82,.475],[.205,.84,.30],[.25,.88,.12]],0x6a2e22,.012,18);for(let i=-2;i<=2;i++){const x=i*.052,z=.527-.35*x*x*6;knot64([[x,.812,z+.008],[x,.775,z+.012],[x,.742,z+.008,.004]],0xb8442f,.012,6)}
 knot64([[-.25,.90,-.22],[-.205,.88,-.38],[-.145,.845,-.545],[0,.82,-.655],[.145,.845,-.545],[.205,.88,-.38],[.25,.90,-.22]],0x6a2e22,.011,18);
 if(kind===1)for(const i of [-1,1]){ // 布包：四個角收到上面打一個結
 const c=i>0?0x9c4a34:0x5f7363,X=i*.375,Y=.80;const f=(u,v)=>{const a=u*tau,y=2*v-1,q=pow(abs(cos(a)),.62)*Math.sign(cos(a)),k=pow(abs(sin(a)),.62)*Math.sign(sin(a)),r=pow(max(0,1-pow(abs(y),3.2)),.42)*(1+.035*sin(a*7+y*4)*(1-abs(y)));return [X+.150*r*q*(1-.12*max(0,y)),Y+.225*y+.05*pow(max(0,y),3),-.05+.265*r*k*(1-.15*max(0,y))]};
 surface(26,16,f,(u,v)=>shade(c,.80+.22*v+.10*sin(u*tau*7+v*8)));
 for(const h of [.30,.68])knot64(Array.from({length:17},(_,j)=>{const p=f(j/16,h);return [X+(p[0]-X)*1.04,p[1],-.05+(p[2]+.05)*1.03]}),rope,.010,32);for(const u of [.0,.25,.5,.75])knot64(Array.from({length:8},(_,j)=>{const p=f(u+.02,.04+j/7*.92);return [X+(p[0]-X)*1.05,p[1]+.004,-.05+(p[2]+.05)*1.03]}),rope,.0095,14);
 for(let k=0;k<4;k++){const a=k*PI/2+.6;limb([[X,Y+.255,-.05,.030],[X+.045*cos(a),Y+.315,-.05+.045*sin(a),.026],[X+.10*cos(a),Y+.30,-.05+.10*sin(a),.007]],shade(c,1.1),7,3)}ball(X,Y+.275,-.05,.045,.035,.045,shade(c,1.05),9,6);
 knot64([[X-i*.02,Y+.18,.10],[i*.20,1.06,.11],[i*.10,1.115,.11]],rope,.010,8);knot64([[X-i*.02,Y+.18,-.20],[i*.20,1.06,-.21],[i*.10,1.115,-.21]],rope,.010,8)}
 if(kind===2)for(const i of [-1,1]){ // 竹筐：一橫一直編起來，裝滿木炭
 const X=i*.395,Y=.56,R=v=>.118+.055*sin(min(1,v*1.15)*PI*.55),f=(u,v)=>{const a=u*tau,w=.0055*sin(a*15+(Math.floor(v*15)%2)*PI);return [X+(R(v)+w)*cos(a),Y+.40*v,-.05+(R(v)+w)*1.32*sin(a)]};
 surface(44,15,f,(u,v)=>shade(0xb58a50,.74+.20*((Math.floor(u*22+.01)+Math.floor(v*15))%2)+.10*v));for(let j=0;j<8;j++)line(28,u=>f(u,j/7.5),0x6b4a2a);
 knot64(Array.from({length:17},(_,j)=>f(j/16,1)),0xc49a5c,.019,32);knot64(Array.from({length:17},(_,j)=>f(j/16,.52)),0x9c7440,.013,24);
 surface(16,4,(u,v)=>[X+R(1)*.94*v*cos(u*tau),Y+.39+.055*(1-v*v),-.05+R(1)*1.24*v*sin(u*tau)],0x2a2522);
 for(let j=0;j<19;j++){const a=j*2.4,d=.145*sqrt((j+.5)/19),x=X+d*cos(a),z=-.05+1.25*d*sin(a),y=Y+.425+.035*(1-d*6),b=j*1.7;beam([x-.045*cos(b),y+.012*sin(j*3),z-.055*sin(b)],[x+.045*cos(b),y+.016*sin(j*5),z+.055*sin(b)],.017+.004*(j%3),j%4?0x38312c:0x4a413a,.015+.004*(j%2),6)}
 for(const z of [-.21,.11])knot64([[X-i*.06,Y+.38,z],[i*.29,.99,z],[i*.20,1.06,z],[i*.08,1.115,z]],rope,.011,10)}
 if(kind===3){for(const i of [-1,1])for(let q=0;q<2;q++){ // 糧袋：長長的橫著綁，中間被繩子勒出腰
 const X=i*(.330+.045*(1-q)),Y=.72+.205*q,c=[0xb59a6a,0xa58756,0xc0a676,0x9d8152][q+(i>0?2:0)],f=(u,v)=>{const a=u*tau,z=2*v-1,r=pow(max(0,1-pow(abs(z),4)),.5)*(1-.05*(Math.exp(-(((abs(z)-.42)/.07)**2)))+.02*sin(a*5+z*9));return [X+.105*r*cos(a),Y+.112*r*sin(a)-.012*(1-z*z),-.05+.335*z]};
 surface(18,20,f,(u,v)=>shade(c,.80+.18*sin(u*tau)+.03*sin(v*47+u*9)));for(const v of [.29,.71])knot64(Array.from({length:13},(_,j)=>{const p=f(j/12,v);return [X+(p[0]-X)*1.05,Y+(p[1]-Y)*1.05,p[2]]}),rope,.0095,24);for(const v of [.03,.97])for(let j=0;j<5;j++){const a=j/5*tau,p=f(j/5,v);stroke([p,[X+.03*cos(a),Y+.03*sin(a),p[2]+(v>.5?.03:-.03)]],0x6b5230)}
 }for(const z of [-.19,.09])knot64([[-.44,.80,z],[-.38,1.02,z],[-.17,1.14,z],[0,1.16,z],[.17,1.14,z],[.38,1.02,z],[.44,.80,z]],rope,.011,18);
 limb([[-.16,1.175,-.10,.055],[0,1.195,-.08,.062],[.17,1.175,-.03,.055]],(u,v)=>shade(0xc9ad74,.8+.15*sin(v*40)),10,4)}}
 /* 把牲口放進城裡。一種動物一份模型，站在哪裡、頭低多少寫在每一隻自己的格子裡；遠的用省面的那份。
    活動：呼吸、頭慢慢轉、耳朵偶爾抖、尾巴甩、牛會嚼。 */
 function herd64In(bin){if(!bin)return;
 const n=new Uint32Array(bin,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,n))),O=4+n;
 const vertex=`varying vec3 P,N,tone,Q;attribute vec3 color;attribute vec4 limbs,place,look,dye;uniform float moment;uniform vec3 neck,tailAt,earAt;
 vec2 turn(vec2 p,float a){float s=sin(a),c=cos(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
 void main(){vec3 p=position,n=normal;Q=p;float t=moment,h=look.x*6.283,side=p.x<0.?-1.:1.;
 float puff=smoothstep(.0,.25,.55-abs(p.z+.05));p.x*=1.+.010*sin(t*1.5+h)*puff*(1.-limbs.x)*(1.-limbs.y);
 p.x+=limbs.w*.0065*sin(t*4.4+h)*smoothstep(-.1,.35,sin(t*.31+h*2.));
 if(limbs.z>0.){float f=pow(max(0.,sin(t*.83+h*3.+side*1.3)),24.)*sin(t*19.)*.34+.07*sin(t*.5+h+side);vec3 e=vec3(earAt.x*side,earAt.yz);p.yz=e.yz+turn(p.yz-e.yz,f*limbs.z);p.xy=e.xy+turn(p.xy-e.xy,side*f*.4*limbs.z);}
 if(limbs.x>0.){float a=(look.y+.045*sin(t*.62+h)+.03*sin(t*1.7+h*2.)*step(.3,look.y))*limbs.x,b=(look.z+.20*sin(t*.21+h*2.)*sin(t*.13+h))*limbs.x;p.yz=neck.yz+turn(p.yz-neck.yz,a);n.yz=turn(n.yz,a);p.xz=neck.xz+turn(p.xz-neck.xz,b);n.xz=turn(n.xz,b);}
 if(limbs.y>0.){float w=.13*sin(t*.9+h)+.62*sin(t*4.6)*pow(max(0.,sin(t*.37+h*2.)),8.);p.xy=tailAt.xy+turn(p.xy-tailAt.xy,w*limbs.y);p.z-=abs(w)*limbs.y*.06;}
 p*=dye.w;p.yz=turn(p.yz,-look.w);n.yz=turn(n.yz,-look.w);
 float s=sin(place.w),c=cos(place.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
 P=p+place.xyz;N=n;tone=color*dye.rgb;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
 const hide=`varying vec3 Q;uniform float coat;
 void main(){vec3 n=normalize(N+vec3(.00001)),eye=normalize(cameraPosition-P);
 float edge=abs(dot(n,eye)),light=dot(n,normalize(vec3(-.52,.81,.31))),d=length(cameraPosition-P);
 vec2 st=vec2(Q.x*.6+.433*Q.z,Q.y+.76*Q.z)+17.;float grain=noise(st*2.3),brush=noise(st*vec2(18.,5.)+grain*1.4);
 vec3 dyed=tone;
 if(coat>1.5){float x=abs(Q.x);float cross=smoothstep(.034,.014,abs(Q.z-.24-.02*sin(Q.y*9.)+.006*(brush-.5)))*smoothstep(.66,.84,Q.y)*step(Q.z,.40)*step(Q.y,1.06),back=smoothstep(.024,.012,x+.006*(brush-.5))*smoothstep(.93,.96,Q.y)*step(Q.z,.42);dyed*=1.-.52*max(cross,back);}
 vec3 c=dyed*(.905+.184*light+.074*(grain-.5)+.109*(brush-.5));
 if(coat>.5){float s=Q.y*.92-Q.z*.38,l=Q.z*.92+Q.y*.38,fade=1.-smoothstep(4.,13.,d);float fur=noise(vec2(l*17.,s*150.+Q.x*60.))-.5;c*=1.+fade*.125*fur;}
 c=mix(vec3(.38,.27,.17),c,smoothstep(.07,.26+.10*noise(st*6.),edge));finish(c);}`;
 const mats=(k,coat)=>{const u={...uniform,neck:{value:V(...(k?k.neck:[0,0,0]))},tailAt:{value:V(...(k?k.tail:[0,0,0]))},earAt:{value:V(...(k?k.ear:[0,0,0]))},coat:{value:coat}};return [hide,'void main(){finish(tone);}'].map(f=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:vertex,fragmentShader:common+f}))};
 const group=new T.Group();group.name='橋南集市 · 牛、驢、豬';scene.add(group);const sets=[];
 function add(at,name,all,geo,mat,Kind,level,shadow){const m=all.length,g=new T.InstancedBufferGeometry();for(const k in geo.a)g.setAttribute(k,geo.a[k]);if(geo.i)g.setIndex(geo.i);const A=['place','look','dye'].map(k=>{const q=new T.InstancedBufferAttribute(new Float32Array(m*4),4);g.setAttribute(k,q);return q}),o=new Kind(g,mat);o.name=name;g.boundingSphere=new T.Sphere(V(),1);g.instanceCount=0;o.visible=false;group.add(o);sets.push({o,g,A,all,level})}
 const read=(o,nv,i,ni)=>{const P=new Float32Array(nv*3),d=new DataView(bin,O+o,nv*20);for(let k=0;k<nv;k++)for(let j=0;j<3;j++)P[k*3+j]=d.getInt16(k*20+j*2,true)*J.scale;const s=new Int8Array(bin,O+o,nv*20),N=new Int8Array(nv*4);for(let k=0;k<nv;k++)for(let j=0;j<3;j++)N[k*4+j]=s[k*20+8+j];const b=new T.InterleavedBuffer(new Uint8Array(bin,O+o,nv*20),20);return {a:{position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(N,4,true),color:new T.InterleavedBufferAttribute(b,4,12,true),limbs:new T.InterleavedBufferAttribute(b,4,16,true)},i:ni?new T.BufferAttribute(new Uint16Array(bin,O+i,ni),1):null}};
 for(const k in J.kinds){const all=cattle64.filter(q=>q.k===k),D=J.kinds[k];if(!all.length)continue;const [fur,pen]=mats(D,k==='ass'?2:1);
 D.lod.forEach((l,i)=>add(k,k+i,all,read(l.v,l.nv,l.i,l.ni),fur,T.Mesh,i));add(k,k+'墨線',all,read(D.line.v,D.line.nv),pen,T.LineSegments,0)}
 for(const l of [1,2,3]){const all=cattle64.filter(q=>q.load===l);if(!all.length)continue;const [fur,pen]=mats(null,0),geo=(p,c,i)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));if(i){b.setIndex(i);b.computeVertexNormals()}const m=p.length/3;return {a:{position:b.attributes.position,normal:i?b.attributes.normal:new T.BufferAttribute(new Float32Array(m*3),3),color:new T.Float32BufferAttribute(c,3),limbs:new T.BufferAttribute(new Uint8Array(m*4),4,true)},i:i?b.index:null}};
 [1.25,2.7].forEach((k,i)=>{const g=apart64(()=>pack64(l),k);add('ass','貨'+l+i,all,geo(g.pos,g.col,g.idx),fur,T.Mesh,i);if(!i)add('ass','貨'+l+'墨線',all,geo(g.lp,g.lc),pen,T.LineSegments,0)})}
 // 腳下的影子
 {const g=new T.PlaneGeometry(1,1).rotateX(-PI/2),m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:uniform,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:'attribute vec4 place,look,dye;varying vec2 q;void main(){q=position.xz*2.;vec3 p=vec3(position.x*dye.x,.018,position.z*dye.y);float l=-look.w;p.yz=vec2(p.y*cos(l)-p.z*sin(l),p.y*sin(l)+p.z*cos(l));float s=sin(place.w),c=cos(place.w);gl_Position=projectionMatrix*viewMatrix*vec4(vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+place.xyz,1.);}',fragmentShader:'varying vec2 q;uniform float match;void main(){float a=1.-smoothstep(.25,1.,length(q));gl_FragColor=vec4(.17,.105,.055,a*.40*(1.-match));}'});
 const span={ox:[1.05,2.1],calf:[.8,1.8],ass:[.95,1.75],pig:[.62,1.25]};add('','影子',cattle64.concat(shades64),{a:{position:g.attributes.position},i:g.index},m,T.Mesh,'影');sets[sets.length-1].span=span}
 for(const q of cattle64){q.far=null}
 function sort64(){const e=seer&&seer.position;if(!e)return;let same=true;for(const q of cattle64){const d=hypot(q.x-e.x,q.y-e.y,q.z-e.z),f=q.far===null?d>11:q.far?d>10:d>12;if(f!==q.far){q.far=f;same=false}}if(same)return;
 for(const s of sets){let m=0;const box=new T.Box3();for(const q of s.all){if(s.level===0&&q.far||s.level===1&&!q.far)continue;const c=color(q.dye||0);s.A[0].array.set([q.x,q.y,q.z,q.a],m*4);s.A[1].array.set([((q.id||0)*.618)%1,q.nod||0,q.turn||0,q.lean],m*4);s.A[2].array.set(s.level==='影'?(q.span?[...q.span,0,1]:[s.span[q.k][0]*q.size*(q.load?1.25:1),s.span[q.k][1]*q.size,0,1]):s.o.name[0]==='貨'?[1,1,1,q.size]:[...c,q.size],m*4);box.expandByPoint(V(q.x,q.y+.6,q.z));m++}
 for(const a of s.A)a.needsUpdate=true;s.g.instanceCount=m;s.o.visible=m>0;if(m){box.getBoundingSphere(s.g.boundingSphere);s.g.boundingSphere.radius+=1.8}}}
 let tick=0;motion.push(()=>{if(tick++%8===0)sort64()});scene.userData.herd64={all:cattle64,sets,sort:sort64}}
 // 牛車：兩個大輪子、拱形的蓆篷，前面一頭牛拉
 function cart58(x,z,a,kind,o={}){local(x,G0,z,a,()=>{shadow64(1.9,2.5);for(let i of [-1,1])wheel58(i*.78,.74,0,.74);beam([-.86,.74,0],[.86,.74,0],.06,deep);box(0,.98,0,1.18,.12,2.05,wood);for(let i of [-1,1]){limb([[i*.50,.99,.5,.050],[i*.47,.965,1.2,.047],[i*.43,.94,2.1,.042],[i*.36,1.01,2.78,.036],[i*.325,1.07,3.02,.030]],warm,8,3);for(let q=0;q<4;q++)line(9,u=>[i*.345+.045*cos(u*tau),1.035+q*.012+.045*sin(u*tau),2.90+q*.018],0xb08d57);for(let k=0;k<6;k++)beam([i*.58,1.02,-.95+k*.38],[i*.58,1.45,-.95+k*.38],.025,deep);beam([i*.58,1.45,-1.0],[i*.58,1.45,1.0],.035,wood)}limb([[-.37,1.02,2.93,.030],[-.27,1.14,2.93,.036],[-.13,1.265,2.93,.042],[0,1.292,2.93,.044],[.13,1.265,2.93,.042],[.27,1.14,2.93,.036],[.37,1.02,2.93,.030]],0x7a5236,9,3);for(let i of [-1,1])for(let q=0;q<5;q++)line(9,u=>[i*(.335+q*.009)+.040*cos(u*tau),1.055+.040*sin(u*tau)-q*.012,2.93+.045*sin(u*tau+1)],0xb08d57);surface(8,4,(u,v)=>{const q=(u-.5)*1.5;return [.255*sin(q),1.035+.225*cos(q),2.86+.14*v]},(u,v)=>shade(0x7c3b2c,.85+.2*sin(v*PI)));if(kind){const f=(u,v)=>[.62*cos(u*PI),1.4+.78*sin(u*PI),2.1*(v-.5)];surface(18,8,f,(u,v)=>shade(0xa98c5c,.85+.12*sin(v*50)));for(let i=0;i<=8;i++)line(16,u=>f(u,i/8),0x6b5230);for(let i=0;i<=9;i++)line(6,v=>f(i/9,v),0x7a5f39)}else for(let i=0;i<11;i++)sackAt(((i%3)-1)*.36,1.26+.33*Math.floor(i/6),-.7+.36*(i%5),i)});const c=cos(a),s=sin(a),wx=(u,v)=>[x+u*c-v*s,z+u*s+v*c];const[a1,b1]=wx(0,2.35);beast58(a1,b1,a,'ox',0,1.27,{yoked:1,...o});const[a2,b2]=wx(0,1.3);stop(a2,b2,1.05,2.75,a)}
 function sackAt(x,y,z,i){bag58(x,y-.2,z,.78,i)}
 // 轎子：烏木小屋，兩根長槓
 /* 轎子：烏漆小屋，竹簾半捲、紅布簾拉開一邊，四角翹起來的頂，兩根長槓前後綁橫木 */
 function sedan58(x,y,z,a,lean=0){const at=[x,y,z,cos(a),sin(a)];wares64.push({at,lean,yaw:a,f:()=>{const L=0x3d2c26,P=0x6a3a2a,G=0xc9a05a;
 for(const i of [-1,1])limb([[i*.42,.035,-.56,.022],[i*.42,.03,-.40,.030],[i*.42,.03,.40,.030],[i*.42,.035,.56,.022]],L,7,2);box(0,.12,0,.92,.08,.98,L);inkBox(0,.12,0,.92,.08,.98,0x241813);box(0,.175,0,.96,.03,1.02,P);
 for(const i of [-1,1])for(const k of [-1,1]){beam([i*.42,.05,k*.45],[i*.42,1.50,k*.45],.034,L,.034,8);ball(i*.42,1.44,k*.45,.045,.02,.045,G,8,4)}
 for(const y of [.72,1.46]){for(const i of [-1,1])beam([i*.42,y,-.45],[i*.42,y,.45],.026,L);beam([-.42,y,-.45],[.42,y,-.45],.026,L)}beam([-.42,1.46,.45],[.42,1.46,.45],.026,L);
 // 下半截的板子，中間浮起一塊海棠花
 const board=(f)=>{const Q=(u,v,o=0)=>f((u-.5)*.80,.20+.50*v,o);surface(1,1,(u,v)=>Q(u,v),P);for(const m of [.08,.14])stroke([[m,m*1.5],[1-m,m*1.5],[1-m,1-m*1.5],[m,1-m*1.5],[m,m*1.5]].map(([u,v])=>Q(u,v,.006)),m<.1?0x2b1a14:G);surface(20,2,(u,v)=>{const q=u*tau,r=.20*(1+.16*cos(4*q))*v;return Q(.5+r*cos(q)*.95,.5+r*sin(q)*1.45,.004+.014*(1-v))},(u,v)=>shade(0xa8472f,.9+.16*(1-v)));line(28,u=>{const q=u*tau,r=.20*(1+.16*cos(4*q));return Q(.5+r*cos(q)*.95,.5+r*sin(q)*1.45,.007)},G)};
 for(const i of [-1,1])board((u,y,o)=>[i*(.425+o),y,u*1.06]);board((u,y,o)=>[u,y,-.455-o]);
 // 窗：直格子，外面掛一張捲起一半的竹簾
 for(const i of [-1,1]){for(let k=-4;k<=4;k++)beam([i*.42,.73,k*.092],[i*.42,1.45,k*.092],.0085,warm,.0085,4);for(const y of [.90,1.08])beam([i*.42,y,-.43],[i*.42,y,.43],.0085,warm,.0085,4);
 surface(1,16,(u,v)=>[i*(.448+.012*v),1.45-.30*v,(u-.5)*.84],(u,v)=>shade(0xb8944f,.80+.24*(Math.round(v*16)%2)));for(const q of [-.3,.3])stroke([[i*.456,1.45,q],[i*.466,1.15,q]],0x7a2f22);limb([[i*.468,1.135,-.43,.026],[i*.468,1.13,0,.028],[i*.468,1.135,.43,.026]],(u,v)=>shade(0xa9843f,.85+.15*sin(u*tau*3)),8,2)}
 surface(8,4,(u,v)=>[(u-.5)*.80,.74+.70*v,-.448],(u,v)=>shade(P,.86+.08*sin(u*50)));
 // 門口的紅布簾：左邊垂著，右邊用帶子拉開；裡面看得到坐墊
 surface(14,8,(u,v)=>[-.40+.46*u,1.44-1.22*v,.452+.020*sin(u*22)*(.4+.6*v)],(u,v)=>shade(v>.93?G:0xa23a2a,.88+.16*sin(u*22)));surface(10,8,(u,v)=>{const w=.34*(1-.66*sin(PI*min(1,v*1.05)*.92)*(v<.62?1:.72));return [.40-w*(1-u),1.44-1.22*v,.452+.024*sin(u*17+v*2)*(.5+.5*v)]},(u,v)=>shade(v>.93?G:0xa23a2a,.88+.16*sin(u*17+v*2)));knot64([[.40,.80,.46],[.31,.775,.490],[.25,.80,.47]],G,.011,8);
 box(0,.40,-.10,.76,.10,.62,0x54685e);inkBox(0,.40,-.10,.76,.10,.62,0x2b1a14);box(0,.29,-.10,.78,.14,.64,L);
 // 頂：四片微微凹下去的坡，角往上翹，滾一圈紅布邊
 const roof=(k,u,v)=>{const s=pow(v,.86),h=.055+.60*s,q=(2*u-1),y=1.52+.40*pow(1-v,1.75)+.10*pow(abs(q),4)*v*v,a=[h*q,h*1.06];return [[a[0],y,a[1]],[a[1]/1.06,y,-a[0]*1.06],[-a[0],y,-a[1]],[-a[1]/1.06,y,a[0]*1.06]][k]};
 for(let k=0;k<4;k++){surface(12,8,(u,v)=>roof(k,u,v),(u,v)=>shade(0x4d4743,.86+.22*(1-v)+.05*sin(u*46)));for(let j=1;j<6;j++)line(12,u=>roof(k,u,j/6),0x2f2a27);for(let j=1;j<9;j++)line(7,v=>roof(k,j/9,.10+.90*v),0x38322e);
 surface(24,2,(u,v)=>{const p=roof(k,u,1);return [p[0]*(1-.012*v),p[1]-.085*v-.018*v*abs(sin(u*tau*4)),p[2]*(1-.012*v)]},(u,v)=>v>.4?G:shade(0xa23a2a,1));line(24,u=>{const p=roof(k,u,1);return [p[0]*1.004,p[1],p[2]*1.004]},G);
 limb(Array.from({length:7},(_,j)=>{const p=roof(k,0,.04+.96*j/6);return [p[0],p[1]+.012,p[2],.021-.006*(j/6)]}),0x3b2d27,6,2);const e=roof(k,0,1);knot64([[e[0],e[1],e[2]],[e[0]*1.02,e[1]-.07,e[2]*1.02]],G,.008,4);ball(e[0]*1.02,e[1]-.085,e[2]*1.02,.017,.017,.017,G,7,4);limb([[e[0]*1.02,e[1]-.10,e[2]*1.02,.014],[e[0]*1.02,e[1]-.17,e[2]*1.02,.020],[e[0]*1.02,e[1]-.225,e[2]*1.02,.012]],0xa23a2a,7,2)}
 lathe(0,1.905,0,[[.09,0],[.095,.03],[.05,.05],[.045,.07],[.080,.10],[.085,.13],[.055,.17],[.022,.20],[.030,.225],[.020,.25],[0,.262]],(u,v)=>shade(G,.80+.35*pow(max(0,cos(u*tau-1)),4)),14);
 // 長槓：兩端微微翹，包銅頭；前後各綁一根橫木
 for(const i of [-1,1]){limb([[i*.505,.86,-1.86,.026],[i*.505,.825,-1.2,.033],[i*.505,.80,0,.036],[i*.505,.825,1.2,.033],[i*.505,.86,1.86,.026]],0x8a5a36,9,4);for(const k of [-1,1]){beam([i*.505,.852,k*1.74],[i*.505,.862,k*1.89],.031,G,.031,9);for(let q=0;q<4;q++)line(9,u=>[i*.505+.044*cos(u*tau),.803+.044*sin(u*tau),k*(.40+q*.018)],0xb08d57)}}
 for(const k of [-1,1]){limb([[-.60,.90,k*1.52,.020],[0,.935,k*1.52,.027],[.60,.90,k*1.52,.020]],0x7a4d2c,7,3);for(const i of [-1,1])for(let q=0;q<4;q++)line(9,u=>[i*(.492+q*.012),.868+.055*sin(u*tau),k*1.52+.042*cos(u*tau)],0xb08d57)}}})}
 // 藍白直條的大酒旗，掛在高竿上（原畫左邊那一面）
 function banner58(x,z,h){beam([x,G0,z],[x,G0+h,z],.10,wood,.06,8);beam([x-.15,G0+h-.3,z],[x+2.5,G0+h-.3,z],.05,deep);for(let i=0;i<5;i++){const c=i%2?0xe9dcbc:0x3f5a78;surface(3,14,(u,v)=>{const q=(i+u)/5;return [x+.12+q*2.2+.10*v*sin(v*4),G0+h-.36-v*4.3,z+.20*v*sin(q*4+v*5)]},(u,v)=>shade(c,.92+.1*sin(v*17)))}beam([x-.3,G0,z],[x+.3,G0,z],.24,0x634432,.2,8);stop(x,z,.28,.28)}
 for(let q of [[-35.4,31.6,5.6,3.4,2.75,.16,.75,0],[-43.6,30.6,6.2,3.6,2.9,-.22,-.8,1],[-51.4,32.5,5.4,3.6,2.7,.3,.7,2],[-39.2,38.6,6.4,3.8,3.0,-.12,.8,2],[-48.6,40.6,5.8,3.6,2.8,.36,-.7,0],[-32.6,41.4,4.6,3.2,2.6,.1,.6,1]])mat58(...q);
 for(let q of [[-31.2,35.6,2.1],[-46.2,35.4,2.3],[-37.4,45.2,2.4],[-55.4,37,2.2],[-43.2,48.4,2.1],[-31.6,52.6,2.4],[-38.8,55,2.3],[-8.6,30.6,2.7],[7.7,35.2,2.6],[3.6,29.6,2.2],[22.6,29.0,2.3],[33.4,30.6,2.4]])brolly58(...q);
 cart58(-34.2,48.6,1.15,1,{nod:.10,turn:.12});cart58(-50.4,50.6,1.35,0,{dye:0xd2b49a,nod:-.02,turn:-.15});cart58(-44.6,55.4,-1.9,1,{dye:0xf4dcae,nod:.2});
 for(let q of [[-41.6,34.8,.8,'ass',1,1.27,{nod:.12,turn:.2}],[-33.6,37.9,2.2,'ass',2,1.27,{dye:0xc9ab90,nod:.34,turn:-.1}],[-52.8,45,-.6,'ass',3,1.27,{dye:0xe8dccb,turn:.3}],[-38.6,50.6,.5,'calf',0,1.27,{turn:-.25,size:.74}]])beast58(...q);
 /* 一群豬：有的拱地、有的抬頭看人，大大小小擠在一起 */for(let q of [[-47.7,44.2,1.22,.42,.05,1.05],[-46.2,44.0,1.62,.02,-.2,.96],[-44.7,44.6,1.05,.36,.15,1.0],[-47.4,45.7,1.5,-.02,.25,.9],[-45.9,45.6,1.16,.46,-.1,1.08],[-44.5,46.2,2.35,.12,.1,.78]])beast58(q[0],q[1],q[2],'pig',0,1.27,{nod:q[3],turn:q[4],size:q[5],dye:q[5]<.8?0xffe2cf:q[5]>1.04?0xffffff:0xe6ddd6});
 banner58(-52.6,42.6,8.2);
 // 轎子和馱貨的驢子也在橋上，靠左邊走，中間留給人
 {const g=(t,w)=>path(t,w);/* 以前正負號寫反，轎子和驢子是橫在橋上的（12/27 改）：順著橋往北走，跟著橋面斜 */const N=angle-PI/2;let p=g(.34,-2.95);sedan58(p[0],p[1]+.01,p[2],N,Math.atan((arch(.35)-arch(.33))/(.02*L)));for(const [t,l] of [[.45,1],[.60,3]]){p=g(t,-2.8);beast58(p[0],p[2],N+(l===1?.05:-.06),'ass',l,p[1],l===1?{dye:0xb79c86,nod:.06}:{nod:.16,turn:-.12})}}
 // 原畫裡，兩邊橋頭也擠著棚子
 for(let q of [[-31,27.9,4.6,2.8,2.6,.06,.55,1],[-.6,34.6,6.4,4.2,3.0,.04,.5,0],[9.8,39.6,4.8,3.4,2.7,-.12,.7,2],[17.5,30.2,5.2,3.2,2.7,.10,.6,1],[27.5,31.4,4.8,3.0,2.6,-.16,.6,0]])mat58(...q);
 vessel(32,.02,18.0,16,3.3,PI/2-.05);vessel(-3.5,.02,18.6,9,2.3,PI/2+.10);
 // 城南的矮房子和枯樹：擋住後面的空地，很省的模型
 const hut58=(x,z,w,d,h,a)=>local(x,1.2,z,a,()=>{box(0,h/2,0,w*.92,h,d*.86,0xc4a06f);inkBox(0,h/2,0,w*.925,h,d*.865);for(let i=-1;i<=1;i++){box(i*w*.27,h*.45,-d*.44,w*.17,h*.74,.06,0x7a5a3c);box(i*w*.27,h*.45,d*.44,w*.17,h*.74,.06,0x7a5a3c)}for(let q of [-1,1]){const f=(u,v)=>[(u-.5)*w*1.12,h+h*.62*(1-v)**1.6,q*v*d*.62];surface(12,5,f,(u,v)=>shade(0x967652,.86+.16*v+.05*sin(u*40)));for(let i=0;i<=30;i++)line(4,v=>f(i/30,v),0x5f4931);for(let i=1;i<9;i++)line(8,u=>f(u,i/9),0x6f573b)}beam([-w*.56,h*1.63,0],[w*.56,h*1.63,0],.13,0x6b5136)});
 for(let i=0;i<11;i++){const x=-68+i*13.4+2*sin(i*3);hut58(x,70+2.4*sin(i*2.3),9+2.6*sin(i*1.7),6.2,2.9+.5*sin(i*4),.10*sin(i*5))}
 for(let i=0;i<5;i++)hut58(-71-1.5*sin(i*3),27+i*8.6,6.4,8.5,2.8+.4*sin(i*2),.08*sin(i*4));
 for(let i=0;i<15;i++){const x=-62+i*8.9+2*sin(i*4);if(abs(x+23)<5)continue;tree(x,1.2,63.2+1.8*sin(i*2.7),6.5+2.2*sin(i*3.1),true)}
 for(let i=0;i<6;i++)tree(-64.2+1.3*sin(i*3),1.2,25+i*6.6,7+2*sin(i*2),true);
 flush('橋南集市 · 草蓆棚、大傘、牛車');
  for(let i=0;i<12;i++)for(let s of [-1,1]){
 if((s===1&&[2,3,8].includes(i))||(s<0&&[5,10].includes(i)))continue;
 if(i===0&&s>0){nStalls++;continue}let x=-23+s*(5.62+1.05*sin(i*5.4)),z=25+i*2.83;stall(x,1.27,z,PI*s/2+.32*sin(i*2.3),i%3===1||s>0&&i%4===0);stop(x,z,1.06,1.29)}
 for(let i=0;i<22;i++){
 let x=-52+i*5.1;if(!far58.includes(i)){nStalls++;continue}stall(x,1.27,-16.49,0,i%2);stop(x,-16.49,1.25,.67)}
 const stallOffset=-3.62,bridgeStalls=[.106,.161,.741,.815,.889];
 for(let t of bridgeStalls)stall(...path(t,stallOffset),angle,t<.2);
 function faceAtlas(){
 // Six Blender profiles re-sculpted as a ring cage in millimetres.
 // The first and last rings close underneath the chin and the hair.
 // y, half width, front, temple depth, back, vertical UV (at 128px)
 const portraitRows=[
 [-146, 0, 66,66,66,62],[-143,23,91,47,3,59],
 [-135,47,102,33,-36,55],[-121,70,107,14,-71,49],
 [-103,85,108,7,-91,42],[-89,94,118,2,-101,36],
 [-79,100,117,0,-107,32],[-67,107,116,-3,-112,27],
 [-58,110,117,-4,-116,23],[-49,112,118,-6,-118,19],
 [-38,113,119,-6,-120,14],[-22,113,119,-6,-122,7.5],
 [-5,114,123,-6,-123,0],[16,115,126,-7,-126,-9],
 [42,114,125,-8,-127,-19],[72,110,119,-9,-121,-31],
 [105,96,105,-10,-106,-43],[136,65,68,-11,-83,-54],[159,0,-11,-11,-11,-62]];
 const portraitCols=[-180,-140,-108,-85,-66,-51,-38,-27,-17,-10,-5,0,5,10,17,27,38,51,66,85,108,140];
 const faceStride=2+portraitCols.length*(portraitRows.length-2);
 // Keep the bridge, nose tip, eyes, and chin on the same centre line at all distances.
 const faceLevels=[
 [[0,1,2,3,4,5,6,7,8,9,10,11],portraitRows.map((_,i)=>i)],
 [[0,1,2,3,4,6,8,10,11],[0,1,3,5,7,8,9,11,13,15,17,18]],
 [[0,1,3,5,7,9,11],[0,2,4,6,8,11,14,16,18]],
 [[0,2,4,6,11],[0,3,5,8,12,15,18]]
 ].map(([cols,rows])=>{
 const U=cols.concat(cols.slice(1,-1).reverse().map(k=>22-k)),out=[];
 const ix=(x,y)=>y===0?0:y===18?faceStride-1:1+(y-1)*22+x;
 for(let k=1;k<rows.length;k++)for(let i=0;i<U.length;i++){
 const u=U[i],v=U[(i+1)%U.length],a=rows[k-1],b=rows[k];
 if(a!==0)out.push(ix(u,a),ix(v,a),ix(u,b));
 if(b!==18)out.push(ix(u,b),ix(v,a),ix(v,b));
 }
 return new Uint16Array(out)
 });
 function faceLod(B,k){let a=faceLevels[k],q=new Uint32Array(a.length);for(let i=0;i<a.length;i++)q[i]=B+a[i];return q}
 const nasalForms=[[19,10,1,1],[14,9,0,.8],[21,9,3,1.04],[17,13,1,.78],[16,10,2,.82],[14,12,-1,.66],[17,8,-3,.73],[19,13,3,.87],[22,10,0,1.19],[16,11,-2,.77]];
 const canvas=typeof document!=='undefined'?document.createElement('canvas'):null;
 if(canvas)canvas.width=canvas.height=figures?128:2048;
 const ctx=canvas?.getContext('2d'),facePos=[],faceUV=[],faceIx=[];
 const names59={
 role:['小販','行商','士子','舟工','茶娘','遊春仕女','挑夫','掌櫃','繡娘','老者'],
 coat:['短褐','長衫','對襟褙子','襴衫','交領袍','半臂裙','衫襦','褲褶','圓領袍','曲領大袖','比甲','窄袖布裙'],
 hat:['短簷竹笠','展腳幞頭','垂腳幞頭','東坡巾','簪導高冠','折角巾','闊簷斗笠','六合小帽','青布包巾','蓑衣雨笠','簪花髻','雙鬟','垂紗帷帽','高椎髻','金釵髻','圓髻','鳳釵','垂髻'],
 eye:['柳葉','丹鳳','杏眼','細長','圓眼','含笑','垂眸','上挑','平眼','深目'],
 nose:['直','小巧','長尖','圓闊','低直','扁','翹','寬翼','高脊','圓短'],
 lip:['抿嘴','含笑','桃唇','下彎','啟唇','薄唇','豐唇','大笑','弓唇','偏笑']};
 // eye half-width / aperture / canthal slope / arc, then lip width / volume / corners / opening
 const eyes=[[10.8,6.58,-1.46,1.2],[11.05,6.69,-2.29,1.67],[10.12,8.43,-.68,2.28],[11.15,5.86,.35,1.08],[9.67,8.96,-.43,2.12],[10.43,5.5,-.69,2.49],[10.24,6.07,1.21,1.82],[10.17,7.32,-1.98,1.27],[10.47,6.91,-.31,1.34],[10.02,7.9,.44,2.29]];
 const lips=[[10.43,1.61,.54,0],[11.31,2.1,2.19,.04],[9.1,2.25,1.18,0],[10.43,1.86,-.18,0],[9.62,2.19,.53,.65],[11.7,1.48,.26,0],[10.55,2.61,.86,.04],[11.62,2.19,2.46,1.22],[9.94,2.2,.73,.26],[11,1.92,1.56,-.12]];
 const details=[];
 return {portraitRows,portraitCols,faceStride,faceLevels,faceLod,nasalForms,canvas,ctx,facePos,faceUV,faceIx,names59,eyes,lips,details};
 }
 const atlas=faceAtlas(),{names59,faceLod,faceStride,facePos}=atlas;

 // Separate draw batches share one palette. Vertex positions are authored in
 // actor space. Use full precision for world translation, also in the reflection.
 flush('橋市 · 固定攤架');
 const palette=new Float32Array(256*64*4),rigTex=new T.DataTexture(palette,256,64,T.RGBAFormat,T.FloatType);
 rigTex.minFilter=rigTex.magFilter=T.NearestFilter;rigTex.generateMipmaps=false;
 const rigVert=`
 attribute float head65;
 varying float polished65;
 #ifdef PORTRAIT61
 attribute vec4 lids61,mouth61;
 varying vec4 eyelid,lip,move61;
 #endif
 attribute float bone60;attribute vec3 color;
 varying vec3 P,N,tone;
 uniform highp sampler2D poses60;
 #ifndef PORTRAIT61
 /* 袍子跟著腿走：膝蓋頂到哪裡，布就撐到哪裡，腿不會穿出來（主委 12/26）。
    腿的位置放在兩條腿那幾根骨頭用不到的格子，pose() 每一格寫一次 */
 vec4 spare(float n){float i=bone60+n;return texture2D(poses60,(vec2(mod(i,64.)*4.+3.,floor(i/64.))+.5)/vec2(256.,64.));}
 vec2 limb(vec4 a,vec4 b,float y){
 float c,k,r,t,q,lo,hi;
 if(y>a.z){t=clamp((b.w-y)/(b.w-a.z),0.,1.);c=a.y*t;k=a.y/(b.w-a.z);q=mix(b.z,.07,t);lo=min(0.,a.y);hi=max(0.,a.y);}
 else{t=clamp((a.z-y)/(a.z-b.y),0.,1.);c=mix(a.y,a.w,t);k=(a.w-a.y)/(a.z-b.y);q=mix(.07,.055,t);lo=min(a.w,a.y);hi=max(a.w,a.y);}
 r=q*sqrt(1.+k*k);
 float bump=.03+.032*exp(-pow((y-a.z)*9.,2.)),shoe=1.-smoothstep(b.y+.07,b.y+.15,y);
 float ahead=max(min(c+r,hi+q)+.15*shoe,a.y+.07-.3*max(0.,a.z-y)-9.*max(0.,y-a.z));
 return vec2(ahead+bump,max(c-r,lo-q)-bump-.10*shoe);
 }
 vec4 drape(vec4 p,vec3 o,vec3 fold,float hem){
 vec4 la=spare(1.),lb=spare(2.),cut=spare(3.),ra=spare(4.),rb=spare(5.),more=spare(6.);
 float v=clamp((o.y-cut.y)/(cut.z-cut.y),0.,1.),w=mix(cut.w,more.y,v),y=p.y+lb.w-.766;
 float side=clamp(o.z/(.722*w),-1.,1.);
 float go=smoothstep(.01,.2,fold.x),ref=.722*w*side*(1.+(.52+.42*fold.x)*hem*go)+hem*go*(.072-.067*fold.y*clamp(o.x*6.,-1.,1.));
 vec2 l=limb(la,lb,y),r=limb(ra,rb,y);
 float x=o.x,gl=1.3*max(0.,x+.02),gr=1.3*max(0.,.02-x),full=smoothstep(0.,.72,abs(side));
 float reach=side>0.?max(l.x-gl,r.x-gr):min(l.y+gl,r.y+gr);
 float push=reach*full-ref;
 p.z+=(side>0.?max(0.,push):min(0.,push))*smoothstep(0.,.25,abs(side))*(1.-smoothstep(.93,1.,v));
 float need=.086+mix(.07,lb.z,smoothstep(.42,.72,y))+.028;
 p.x*=mix(max(1.,need/w),1.,smoothstep(.8,1.,v));
 return p;
 }
 #endif
 void main(){
 vec2 uv=(vec2(mod(bone60,64.)*4.,floor(bone60/64.))+.5)/vec2(256.,64.);
 vec4 a=texture2D(poses60,uv),b=texture2D(poses60,uv+vec2(.00390625,0.)),c=texture2D(poses60,uv+vec2(.0078125,0.));
 vec4 p=vec4(position,1.);
 vec4 extra=texture2D(poses60,uv+vec2(.01171875,0.));
 #ifdef PORTRAIT61
 eyelid=lids61*.0625-3.;lip=mouth61*.0625-3.;move61=extra;move61.x=-extra.x;
 float next=bone60+1.;
 float warmth=texture2D(poses60,(vec2(mod(next,64.)*4.+3.,floor(next/64.))+.5)/vec2(256.,64.)).w;
 lip.z+=1.48*warmth;
 eyelid.y-=.79*warmth;
 // Nudge the lower jaw and lift the cheeks with a smile.
 float chin=(1.-smoothstep(1.393,1.472,p.y))*smoothstep(.0,.056,p.z);
 p.y-=.0051*move61.w*chin;
 p.y+=.0021*warmth*(1.-smoothstep(.015,.045,abs(p.y-1.487)))*smoothstep(.022,.069,abs(p.x));

 #else
 vec3 fold=extra.xyz;
 if(fold.x>0.){
 float hem=1.-smoothstep(.22,.83,p.y);
 float lift=1.-smoothstep(.09,.31,p.y);
 /* 站著的人 fold.x 只有 .001：袍子不張開，只負責讓膝蓋不要戳破（12/27） */float go=smoothstep(.01,.2,fold.x);
 p.z*=1.+(.52+.42*fold.x)*hem*go;
 p.z+=hem*go*(.072-.067*fold.y*clamp(p.x*6.,-1.,1.));
 p.y+=lift*go*(.037+fold.z*.253);
 p=drape(p,position,fold,hem);
 }
 #endif
 P=vec3(dot(a,p),dot(b,p),dot(c,p));N=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));tone=color;polished65=head65;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`;
 function rigMaterial(m){
 m.vertexShader=rigVert;
 m.uniforms={...uniform,...m.uniforms,poses60:{value:rigTex}};
 // Preserve the moving silhouettes against the nearly aligned still pigment.
 m.fragmentShader='varying float polished65;\n'+m.fragmentShader.replace('match*.914','match*.63')
 .replace('mix(.50,.95,smoothstep(4.,40.,d))','mix(mix(.50,.95,smoothstep(4.,40.,d)),mix(.075,.95,smoothstep(1.5,35.,d)),polished65)')
 .replace('c+=grain*.038+.018*sin(px.y*2.21)+.012*sin(px.x*1.95);','c+=dot(vec3(grain,sin(px.y*2.21),sin(px.x*1.95)),mix(vec3(.038,.018,.012),vec3(.022,.004,.003),polished65));');
 return m
 }
 const robes=rigMaterial(shader(paint.fragmentShader.slice(common.length))),hatching=rigMaterial(shader(ink.fragmentShader.slice(common.length)));
 robes.addEventListener('dispose',()=>rigTex.dispose());
 let boneI=[],lineI=[],headI=[],jointId=0;
 function bind(id){while(boneI.length<pos.length/3)boneI.push(id);while(lineI.length<lp.length/3)lineI.push(id)}
 function moving(o,ids,m){
 if(o.geometry.attributes.position.count!==ids.length)throw Error('actor indexes');
 o.geometry.setAttribute('bone60',new T.Uint16BufferAttribute(ids,1));
 // Static mask for the animated head. All original body vertices keep their shader.
 const faces65=new Uint8Array(4096),mask=new Uint8Array(ids.length);
 for(const m of census)faces65[m.base+2]=1;
 for(let i=0;i<ids.length;i++)mask[i]=faces65[ids[i]];
 o.geometry.setAttribute('head65',new T.BufferAttribute(mask,1));
 o.frustumCulled=false;o.userData.rig=true;o.material=m
 }
 // Geometry stays immutable. Only the few bounds for the moving groups and
 // the pose atlas change each frame. Crop in each camera, including reflections.
 const living=[];
 /* 誰跟誰一起畫：同一條船一組，站著的人照位置每 12 公尺一組，走路的人 6 個一組 */
 let team60=null;
 function teams60(){
 if(team60&&team60.n===census.length)return team60;skull60=null;
 const of=new Int16Array(4096).fill(-1),keys=new Map(),list=[];let w=0;
 census.forEach((m,i)=>{
 const j=m.job,k=j.route?'w'+(w++/6|0):j.ship?'s'+hulls.indexOf(j.ship):'g'+Math.floor(j.x/12)+','+Math.floor(j.z/12);
 let n=keys.get(k);if(n===undefined){n=list.length;keys.set(k,n);list.push([])}
 list[n].push(m);for(let b=0;b<17;b++)of[m.base+b]=i
 });
 return team60={of,list,n:census.length}
 }
 /* 遠的人用簡單的清單：靠在一起的點當成同一點，壓扁的三角形丟掉。點還是原本那些。
    頭（頭髮、帽子、鬍子、臉）用比較細的格子，而且一片一片分開算：以前頭髮和帽子黏在一起、陷進頭皮，遠看變光頭，走近才長出頭髮（主委 12/26） */
 const skull64=b=>{if(!skull60){skull60=new Uint8Array(4096);for(let m of census)skull60[m.base+2]=1}return skull60[b]};
 let skull60=null;const HC=[.038,.066];
 function lean60(g,ids,cell,rep,fine){
 const p=g.attributes.position.array,b=g.attributes.bone60.array,at=new Map(),out=[];
 if(!skull60){skull60=new Uint8Array(4096);for(let m of census)skull60[m.base+2]=1}
 /* 頭上每一片（一頂帽子、一撮頭髮）各自一個號碼 */const own=g.userData.part60||(g.userData.part60=new Int32Array(b.length).fill(-1));
 const top=i=>{while(own[i]!==i){own[i]=own[own[i]];i=own[i]}return i};
 for(let i=0;i<ids.length;i+=3){if(!skull60[b[ids[i]]])continue;for(let k=0;k<3;k++)if(own[ids[i+k]]<0)own[ids[i+k]]=ids[i+k];const a=top(ids[i]);own[top(ids[i+1])]=a;own[top(ids[i+2])]=a}
 const one=i=>{let j=rep[i];if(j<0){const s=skull60[b[i]],c=s?fine:cell,k=(((s?4096+top(i):b[i])*512+Math.round(p[i*3]/c)+256)*512+Math.round(p[i*3+1]/c)+256)*512+Math.round(p[i*3+2]/c)+256;j=at.get(k);if(j===undefined){j=i;at.set(k,i)}rep[i]=j}return j};
 for(let i=0;i<ids.length;i+=3){const x=one(ids[i]),y=one(ids[i+1]),z=one(ids[i+2]);if(x!==y&&y!==z&&x!==z)out.push(x,y,z)}
 return Uint32Array.from(out)
 }
 // Trim coincident poles of lathed and spherical surfaces. LODs have no per-frame allocations.
 function trim65(A,P,mask){
 let n=0;
 for(let i=0;i<A.length;i+=3){
 if(!mask[A[i]]){A[n++]=A[i];A[n++]=A[i+1];A[n++]=A[i+2];continue}
 const a=3*A[i],b=3*A[i+1],c=3*A[i+2];
 const x=P[a]-P[b],y=P[a+1]-P[b+1],z=P[a+2]-P[b+2],u=P[c]-P[b],v=P[c+1]-P[b+1],w=P[c+2]-P[b+2];
 const l=y*w-z*v,h=z*u-x*w,r=x*v-y*u;
 if(l*l+h*h+r*r>1e-19){A[n++]=A[i];A[n++]=A[i+1];A[n++]=A[i+2]}
 }
 return A.subarray(0,n)
 }
 function divide(o,G=[]){
 const g=o.geometry,index=g.index.array,bones=g.attributes.bone60.array,{of,list}=teams60(),own=census.map(()=>[]),loose=census.map(()=>[]),thin=census.map(()=>[[],[],[]]),rest=[],face=o.name.startsWith('汴京百相'),N=bones.length,known=new Uint8Array(index.length/3);
 for(const q of G){const n=of[bones[q.b]];if(n<0)continue;known.fill(1,q.i0/3,q.i1/3);const h=skull64(bones[q.b])?.62:1;(h<1?[[.069,.033],[.124,.072],[.245,.142]]:[[.046,.02],[.080,.05],[.145,.09]]).forEach(([e,d],k)=>thin64(q,e*h,d*h,thin[n][k]))}
 for(let i=0;i<index.length;i+=3){const n=of[bones[index[i]]],q=n<0?rest:own[n];q.push(index[i],index[i+1],index[i+2]);if(n>=0&&!known[i/3])loose[n].push(index[i],index[i+1],index[i+2])}
 const r1=new Int32Array(N).fill(-1),r2=new Int32Array(N).fill(-1),put=(ids,who,lists)=>{
 const piece=new T.BufferGeometry();
 for(let k in g.attributes)piece.setAttribute(k,g.attributes[k]);
 piece.setIndex(new T.BufferAttribute(ids,1).setUsage(T.DynamicDrawUsage));piece.setDrawRange(0,ids.length);
 const mesh=new T.Mesh(piece,o.material);mesh.userData.rig=true;mesh.name=o.name;
 piece.boundingSphere=new T.Sphere(V(0,1,0),150);
 living.push({who,lists,now:who&&who.map(()=>0),sphere:piece.boundingSphere,geo:piece});
 o.parent.add(mesh)
 };
 for(let who of list){
 const lists=who.map(m=>{const n=census.indexOf(m),ids=Uint32Array.from(own[n]),L=Uint32Array.from(loose[n]),join=(a,b)=>{const o=new Uint32Array(a.length+b.length);o.set(a);o.set(b,a.length);return o};if(face){const B=n*faceStride;return [ids,faceLod(B,1),faceLod(B,2),faceLod(B,3)]}const [a,b,c]=thin[n];return [ids,join(a,L),join(b,lean60(g,L,.05,r1,HC[0])),join(c,lean60(g,L,.085,r2,HC[1]))].map(A=>trim65(A,g.attributes.position.array,g.attributes.head65.array))});
 const all=new Uint32Array(lists.reduce((n,l)=>n+l[0].length,0));let n=0;for(let l of lists){all.set(l[0],n);n+=l[0].length}
 if(n)put(all,who,lists)
 }
 if(rest.length)put(Uint32Array.from(rest),null,null);
 o.parent.remove(o)
 }
 function divideLines(o){
 const g=o.geometry,bones=g.attributes.bone60.array,{of,list}=teams60(),own=census.map(()=>[]),rest=[];
 for(let i=0;i<bones.length;i+=2){const n=of[bones[i]];(n<0?rest:own[n]).push(i,i+1)}
 const put=(ids,who,lists)=>{const piece=new T.BufferGeometry();for(let k in g.attributes)piece.setAttribute(k,g.attributes[k]);piece.setIndex(new T.BufferAttribute(ids,1).setUsage(T.DynamicDrawUsage));piece.setDrawRange(0,ids.length);const mesh=new T.LineSegments(piece,o.material);mesh.userData.rig=true;mesh.name=o.name;piece.boundingSphere=new T.Sphere(V(0,1,0),150);living.push({who,lists,now:who&&who.map(()=>0),sphere:piece.boundingSphere,geo:piece});o.parent.add(mesh)};
 for(let who of list){const lists=who.map(m=>{const all=own[census.indexOf(m)],some=[];for(let i=0;i<all.length;i+=2)if(bones[all[i]]!==m.base+2)some.push(all[i],all[i+1]);const S=Uint32Array.from(some);return [Uint32Array.from(all),S,S,new Uint32Array(0)]}),n=lists.reduce((n,l)=>n+l[0].length,0),all=new Uint32Array(n);let k=0;for(const l of lists){all.set(l[0],k);k+=l[0].length}if(n)put(all,who,lists)}
 if(rest.length)put(Uint32Array.from(rest),null,null);o.parent.remove(o)
 }
 const anchor=V(),box60=new T.Box3();
 function track60(){
 for(let rec of living){
 if(!rec.who)continue;
 box60.makeEmpty();
 for(let m of rec.who)box60.expandByPoint(anchor.set(m.x,m.y+.86,m.z));
 box60.getBoundingSphere(rec.sphere);rec.sphere.radius+=2.48
 }
 crowd60()
 }
 /* 每個人照離鏡頭多遠決定細不細：10 公尺內原樣，21、40 公尺各再省一次。有人換了才重排那一組的清單 */
 let sharp60=null,level60=null;/* level60：測試用，強迫全部的人用第幾種細緻度 */
 function crowd60(){
 const e=seer&&seer.position;if(!e)return;
 for(let rec of living){
 if(!rec.who)continue;
 let turned=false;
 rec.who.forEach((m,i)=>{
 const d=hypot(m.x-e.x,m.y+1-e.y,m.z-e.z),was=rec.now[i],k=level60!=null?level60:sharp60&&hypot(m.x-sharp60.x,m.z-sharp60.z)<7?0:[10,21,40].reduce((n,q,j)=>n+(d>q-(was>j?1.2:0)?1:0),0);
 if(k!==was){rec.now[i]=k;turned=true}
 });
 if(!turned)continue;
 const I=rec.geo.index;let n=0;
 rec.lists.forEach((l,i)=>{const q=l[rec.now[i]];I.array.set(q,n);n+=q.length});
 if(n){I.updateRange.offset=0;I.updateRange.count=n;I.needsUpdate=true}rec.geo.setDrawRange(0,n)
 }}

 function batch(name){
 let group=flush(name);const G=grids64||[];if(grids64)grids64=[];
 /* 管子接縫那一排的法線接起來，不會有一條直直的痕跡 */{const N=group.children[0].geometry.attributes.normal.array;for(const g of G)if(g.closed)for(let j=0;j<=g.m;j++){const a=(g.b+j*(g.n+1))*3,b=a+g.n*3,x=N[a]+N[b],y=N[a+1]+N[b+1],z=N[a+2]+N[b+2],l=Math.sqrt(x*x+y*y+z*z)||1;N[a]=N[b]=x/l;N[a+1]=N[b+1]=y/l;N[a+2]=N[b+2]=z/l}}
 for(let o of group.children)moving(o,o.isMesh?boneI:lineI,o.isMesh?robes:hatching);
 /* 線：近的全畫，中等距離不畫頭髮，再遠不畫。船上的人以前永遠用最細的（分組那時候他們還沒出生），12/27 一起分 */
 for(const o of [...group.children])o.isMesh?divide(o,G):divideLines(o);
 boneI=[];lineI=[];
 }
 const matrix=()=>new T.Matrix4(),J=Array.from({length:20},matrix),temp=matrix(),angles=new T.Euler();
 function write(i,M){
 const e=M.elements;let j=i*16;
 for(let k=0;k<3;k++){palette[j++]=e[k];palette[j++]=e[k+4];palette[j++]=e[k+8];palette[j++]=e[k+12]}
 }
 function hinge(M,B,x,y,z,a=0,b=0,c=0,dy=0,dz=0){
 temp.makeRotationFromEuler(angles.set(a,b,c,'YXZ'));
 let e=temp.elements;temp.setPosition(x-e[0]*x-e[4]*y-e[8]*z,y-e[1]*x-e[5]*y-e[9]*z+dy,z-e[2]*x-e[6]*y-e[10]*z+dz);
 M.multiplyMatrices(B,temp);return M
 }
 const hulls=[],jobs=[],trajectories=[],scaleVec=V();
 // Horizontal elliptical footprint in the local tangent plane of the bridge.
 function footprint(m){
 surface(16,3,(u,v)=>[v*.31*cos(u*tau),.016,v*.207*sin(u*tau)],(u,v)=>tint(0x60402d,m.job.route?.bridge||m.job.bridge?0xb48552:0xb68d57,v*v));
 bind(m.base)
 }
 function loadYoke(m){
 const pole=t=>[.188,1.321-.108*t*t,.917*t];
 for(let j=-8;j<8;j++)beam(pole(j/8),pole((j+1)/8),.023,0xb87c3a,.023,8);
 for(let s of [-1,1])for(let j=0;j<4;j++)beam(pole((.844+.024*j)*s),pole((.86+.024*j)*s),.027,deep);
 bind(m.base+14);
 for(let s of [-1,1]){
 const z=s*.825,p=pole(s*.9),straw=m.id%2?0xbc7944:0xd09a52;
 for(let j of [-1,1])for(let k of [-1,1])beam(p,[.188+j*.188,.582,z+k*.135],.008,wood,.009,4);
 let basket=(u,v)=>[.188+(.152+.085*v)*sin(tau*u),.317+v*.276,z+(.148+.079*v)*cos(tau*u)];
 surface(20,7,basket,(u,v)=>shade(straw,.75+.19*v+.129*sin(55*u+v*12)));
 for(let k=0;k<8;k++)line(20,u=>basket(u,k/7),k%2?wood:0xe4b871);
 for(let k=0;k<14;k++)line(3,v=>basket(k/14,v),0x89603a);
 beam([.188,.318,z],[.188,.533,z],.15,0x7c4626,.201,16);
 for(let j=0;j<16;j++){
 let d=.159*sqrt(j/16),f=j*2.4;
 ball(.188+sin(f)*d,.652-.59*d,z+cos(f)*d,.057,.054,.059,shade((s>0)!==(m.id%2===0)?0xd7922d:0x879342,.90+.14*cos(j*3)),10,6);if(j<9)beam([.188+sin(f)*d,.698-.59*d,z+cos(f)*d],[.188+sin(f)*d+.008*sin(j),.726-.59*d,z+cos(f)*d+.006],.0045,0x5a4326,.003,4)}
 bind(m.base+(s>0?16:15))
 }}
 const census=[],seen=new Set();
 scene.userData.census=census;scene.userData.wardrobe=names59;
 const hue59=[0x6f6a58,0x5f7375,0x8a6147,0xaa683c,0x7e6860,0x856048,0x746c60,0x73694a,0x996d5f,0x555153,0x846649,0x9a6a4c,0x646953,0x9b8769];
 function makePortraits({portraitRows,portraitCols,faceStride,faceLevels,nasalForms,canvas,ctx,facePos,faceUV,faceIx,eyes,lips,details}){
 // Common head atlas contains only the soft colour and brow washes.
 // Lids, irises and expressive lips are resolved after the animated pose.
 // Keep the original body pigments. Only the portrait and ears use the new tones.
 const portraitSkin65=new Map([[0xf0c19e,0xffcfad],[0xe7af89,0xf4bb9b],[0xeeb697,0xfbc8a8],[0xf1c8a8,0xffdabb],
 [0xc08a65,0xdba07b],[0xd8a17d,0xe8b18a],[0xc8926c,0xd59a77],[0xe8b78f,0xf6c49f]]);
 function portrait(m){
 const {face,nose,eye,lip,woman,age,id}=m;const skin=portraitSkin65.get(m.skin)??m.skin;
 const x0=figures?0:id%16*128,y0=figures?0:(id>>4)*128;
 if(ctx){
 const c=ctx;
 c.save();c.translate(x0,y0);c.fillStyle='#'+skin.toString(16).padStart(6,'0');c.fillRect(0,0,128,128);
 c.beginPath();c.rect(0,0,128,128);c.clip();c.translate(64,64);
 function wash(x,y,w,h,ink,a){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,ink);g.addColorStop(.48,ink+'82');g.addColorStop(1,ink+'00');
 c.globalAlpha=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function pen(d,ink,w,alpha){
 let p=new Path2D(d);c.globalAlpha=alpha;
 if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)}
 else{c.fillStyle=ink;c.fill(p)}c.globalAlpha=1
 }
 // Soft pigments in the shared atlas. Keep lashes and lip edges in the expression pass.
 wash(0,-33,65,27,'#6e3a37',.30);wash(0,-8,30,26,'#fff3d5',.28);
 wash(0,57,60,12,'#974731',.15);wash(0,45,18,9,'#ffefd9',.41);
 const ny=22.6+nasalForms[nose][2]*.36,nw=nasalForms[nose][1]*.42;
 wash(0,ny+2.4,7.5,2.4,'#ac4934',.34);
 wash(0,ny-.62,6.5,4.1,'#f77e6e',.29);wash(-.62,ny-1.1,2.8,1.9,'#fff8df',.74);
 wash(-.8,11,2.7,9,'#fff8df',.42);wash(0,39.3,9.1,2.1,'#b35841',.285);
 for(let s of [-1,1]){
 c.save();c.scale(s,1);
 wash(51,3,17,48,'#9e4231',.20);
 wash(31,20,22,12,'#f45b5c',age?.14:woman?.29:.155);
 wash(23,17,15,9,'#ff9576',.16);wash(23,16,9,3,'#fff2d0',.38);
 wash(23,4,17,13,'#ba5a48',woman?.33:.245);wash(11,3,7,8,'#a75c40',.22);
 wash(17,14,14,2.5,'#b2573a',.19);wash(26,11,11,4,'#b95342',.23);
 wash(nw-.3,ny+1.1,1.8,1.04,'#9b4a39',.45);
 wash(5.6,10.9,3.8,8.5,'#b45438',.151);
 if(age){
 pen('M10 14 Q21 19 29 12 M29 9 Q33 8 36 6 M29 10 Q33 10 35 12 M10 25 Q15 28 16 36','#954d38',.87,.37);
 wash(30,23,19,8,'#9c6650',.19);
 pen('M2 -15 Q11 -17 20 -14 M24 16 Q28 15 32 11 M11 27 Q15 32 15 39','#90523c',.76,.35)
 }
 wash(19.4,-7,17,4.1,'#7d3829',age?.12:.094);
  c.restore()
 }
 c.restore()
 }
 const B=facePos.length/3,hw=[1,.96,1.047,.96,.993,.948][face],ht=[1,1.041,.989,1,.961,1.023][face];
 const jaw=[1,.943,1.07,.875,1.013,.925][face],deep=[1,.993,1.006,.984,1,.986][face];
 const [height,radius,shift,ridge]=nasalForms[nose];
 const gauss=x=>Math.exp(-x*x);
 details.push([...eyes[eye],...lips[lip]].map(v=>Math.round((v+3)*16)));
 for(const [Y,W,F,K,D,uv] of portraitRows)for(const theta of portraitCols){
 if(!W&&theta!==0)continue;
 const a=theta*PI/180,f=cos(a),q=sm(.03,.76,f),lower=sm(39,138,-Y);
 const w=W*hw*mix(1,jaw,lower),x=w*sin(a);
 const y=Y*ht*(1-(woman?.042:.008)*lower)+lower*(1-q)*sm(64,132,-Y)*min(12,W*.22);
 const dx=abs(x),t=-Y-shift;
 // Narrow bridge, rounded alae and a softly curved mouth plane.
 const peak=height*(woman?.89:1),root=gauss((t-33)/25);
 const tip=gauss((t-56)/11)*gauss(x/radius)*peak+ridge*root*gauss(x/11)*8.4;
 const wing=gauss((t-61)/6)*gauss((dx-radius*1.04)/6.1)*5.8;
 const cheek=gauss((dx-54)/28)*gauss((Y+49)/26)*5.4;
 const orbit=gauss((dx-45)/24)*gauss((Y+23)/15)*3.9;
 const z=K+(f<0?(K-D):(F*deep-K))*f+q*(tip+wing+cheek-orbit);
 facePos.push(...world([x*.001,1.519+y*.001,.019+z*.001]));
 const u=clamp(.5+theta/156),v=.5+uv/126;
 faceUV.push((x0+1+126*u)/2048,1-(y0+1+126*v)/2048,+(woman)+2*Number(age));
 }
 for(let i of faceLevels[0])faceIx.push(B+i);
 }
 function finishFaces(){
 const faces=new T.BufferGeometry();
 faces.setAttribute('position',new T.Float32BufferAttribute(facePos,3));
 faces.setAttribute('color',new T.Float32BufferAttribute(faceUV,3));
 // Eight unsigned bytes per vertex. Shared static attributes avoid allocating
 // a second atlas or an extra material for each permutation of features.
 const count=faceStride;
 const data=new Uint8Array(details.length*count*8);
 for(let i=0;i<details.length;i++)for(let n=0;n<count;n++)data.set(details[i],(i*count+n)*8);
 const params=new T.InterleavedBuffer(data,8);
 faces.setAttribute('lids61',new T.InterleavedBufferAttribute(params,4,0));
 faces.setAttribute('mouth61',new T.InterleavedBufferAttribute(params,4,4));
 faces.setIndex(faceIx);normals64(faces);
 const tx=canvas?new T.CanvasTexture(figures?canvas.cloneNode():canvas):new T.Texture();tx.anisotropy=2;
 if(figures&&canvas)tx.image.getContext('2d').drawImage(canvas,0,0);
 const mat=(figures?figures.materials.portrait:shader)(`uniform sampler2D portraits;
 varying vec4 eyelid,lip,move61;
 float feather(float d,float radius,float aa){return 1.-smoothstep(radius-aa,radius+aa,d);}
 float soft(float t){return exp2(-1.45*t*t);}
 void main(){
 vec2 coord=fract(vec2(tone.x,1.-tone.y)*16.)*128.-64.;
 float browMotion=1.2*move61.w-.54*move61.x;
 vec3 c=texture2D(portraits,${figures?"vec2(tone.x*16.,1.-(1.-tone.y)*16.)":"tone.xy"}).rgb;
 vec3 n=normalize(N+vec3(.0001)),V=normalize(cameraPosition-P),L=normalize(vec3(-.51,.64,.65));
 float nl=dot(n,L),edge=abs(dot(n,V));
 float woman=mod(floor(tone.z+.5),2.),elder=step(1.5,tone.z);
 vec2 p=coord;
 float footprint=max(fwidth(p.y),fwidth(p.x)*.78);
 float aa=clamp(.55*footprint,.23,2.5);
 float detail=1.-smoothstep(3.5,12.,footprint);
 float blink=move61.x;
 vec3 base=c;
 float ax=abs(p.x);
 if(ax>5.&&ax<39.&&p.y<-.75&&p.y>-19.){
 float u=(ax-8.0)/27.3, t=clamp(u,0.,1.);
 float slope=.51*eyelid.z+.42+1.45*elder;
 float y0=-4.31-eyelid.y*.33+(t-.5)*slope-.89*browMotion;
 float curve=y0-(1.72+.58*eyelid.w+.22*woman)*(4.*t*(1.-t))+.84*smoothstep(.71,1.,t);
 float brush=(1.60-.56*woman+.25*elder)*(.52+.53*smoothstep(0.,.17,t))*(1.-.31*t)*(1.-smoothstep(.61,1.,t));
 float d=max(abs(p.y-curve)-brush,max(-u,u-1.)*27.3);
 vec3 ink=mix(vec3(.178,.086,.106),vec3(.354,.277,.252),elder);
 c=mix(c,ink,feather(d,0.,aa+.26)*(.72+.22*smoothstep(0.,.21,t)));
 }

 if(ax<37. && abs(p.y-7.)<13.){
 float side=sign(p.x);
 float w=eyelid.x*1.068+.28*woman,x=ax-19.87;
 float u=x/w,q=clamp(u,-1.,1.),cap=max(0.,1.-q*q);
 float arch=pow(cap,.72)*(1.+q*.11);
 float y=p.y-8.38-q*(eyelid.z*.52-.31);
 float ap=(eyelid.y*1.11+.39+2.09*woman-2.58*elder-.24*move61.w-.38*move61.z)*(1.-blink);
 float mid=(1.29-eyelid.w*.89-elder*.64)*cap+blink*(.51+1.16*cap);
 float top=mid-ap*.62*arch,bottom=mid+ap*.38*arch;
 float dx=abs(x)-w;
 float liner=max(dx,max(top-y,y-bottom));
 float sclera=feather(liner,0.,aa)*(1.-smoothstep(.83,.99,blink));
 vec3 whites=mix(vec3(.835,.683,.638),vec3(1.,.977,.935),.35+.65*cap);
 whites*=.735+.265*smoothstep(0.,3.54,y-top);
 vec2 off=vec2(x+.73-side*move61.y,y+1.15-move61.z);
 float rad=5.55+1.11*woman+.219*(eyelid.y-6.4)-.46*elder;
 float r=length(off);
 float ly=off.y/rad;
 vec3 iris=mix(vec3(.112,.065,.092),mix(vec3(.72,.35,.13),vec3(.76,.39,.17),woman),smoothstep(-.51,.86,ly));
 iris+=vec3(.207,.161,.046)*soft((r/rad-.69)*7.)*max(0.,ly)*detail;
 iris=mix(iris,vec3(.127,.065,.082),smoothstep(rad-1.81,rad-.45,r));
 iris=mix(iris,vec3(.076,.043,.075),feather(length(off+vec2(0.,.38)),rad*.575,aa));
 iris+=vec3(.135,.114,.147)*soft((ly+.48)*6.)*detail;
 iris=mix(iris,vec3(1.,1.,.976),feather(length(off-vec2(-2.14*side,-1.73)),1.19+.19*woman,aa)*detail);
 iris+=vec3(.87,.71,.46)*feather(length(off-vec2(2.19*side,1.94)),.67,aa)*detail;
 c=mix(c,mix(whites,iris,feather(r,rad,aa)),sclera);
 float ext=max(0.,dx);
 float taper=(.45+.55*smoothstep(-1.,-.35,q))*(1.-smoothstep(.89,1.28,u));
 float outer=feather(max(-x-w,x-w-1.69-1.97*woman),0.,aa);
 float lash=feather(abs(y-top+.42+ext*.72),(.61+.42*woman)*(.95+q*.26+.11*cap),aa+.07)*outer*taper;
 float lower=feather(abs(y-bottom-.11),.33+.11*woman,aa)*smoothstep(-.62,.76,q)*outer*(1.-blink);
 float crease=soft((y-top+2.54+.25*woman)*1.60)*cap*detail*(1.-blink);
 float tail=feather(abs(y+(u-.92)*9.4+2.2),.44,aa)*smoothstep(.88,.99,u)*(1.-smoothstep(1.,1.21,u))*woman*(1.-blink);
 c=mix(c,vec3(.508,.176,.138),.47*crease);
 c=mix(c,vec3(.364,.128,.143),.67*lower*taper);
 c=mix(c,vec3(.118,.057,.079),max(tail,lash)*(.92+.08*woman));
 c=mix(base,c,.62+.38*detail);
 }else if(abs(p.y-35.)<10. && ax<17.){
 float w=lip.x*(1.05-.14*woman),u=p.x/w,k=abs(u),cap=max(0.,1.-u*u);
 float smile=min(2.66,lip.z*.74+.70+move61.w*.21);
 float line=35.12-smile*u*u+.29*soft((k-.34)*4.55)-max(0.,-lip.w)*u*5.;
 float mouth=max(lip.w,0.)+move61.w*3.16;
 float y=p.y-line;
 float height=lip.y*(.80+.30*woman);
 float upper=-height*cap*(.81+.28*soft((k-.26)*6.7));
 float gap=mouth*cap;
 float lower=cap*(height*1.17+mouth);
 float border=(k-1.)*w;
 vec3 colour=mix(base*vec3(.91,.589,.58),vec3(.818,.196,.224),.08+.685*woman);
 colour+=vec3(.135,.093,.088)*smoothstep(-.2,1.45,y);
 colour+=vec3(.16,.197,.151)*soft((y-gap-1.46)/.44)*soft((u+.1)*2.84)*detail;
 c=mix(c,colour,feather(max(border,max(upper-y,y-lower)),.08,aa+.65)*.95);
 vec3 seam=vec3(.445,.1,.098);
 seam=mix(seam,vec3(1.,.936,.843),smoothstep(.88,1.81,mouth)*.91*cap*feather(abs(y-.47),.55,aa));
 c=mix(c,seam,feather(max(border,max(-y,y-gap)),.39,aa+.17)*(.76+.21*cap));
 c=mix(c,vec3(.48,.139,.10),.63*soft(length(vec2(border,y))*.99));
 }
 vec3 light=mix(vec3(.83,.689,.657),vec3(1.055,1.046,1.048),smoothstep(-.72,.91,nl));
 float shine=pow(max(0.,dot(n,normalize(V+L))),19.);
 float rim=pow(1.-clamp(edge,0.,1.),3.);
 c=c*light+vec3(.054,.047,.041)*shine*base+vec3(.136,.072,.027)*rim;
 c*=.944+.056*smoothstep(.04,.34,edge);
 finish(c);
 }`);
 mat.extensions.derivatives=true;mat.uniforms={...mat.uniforms,portraits:{value:tx}};mat.addEventListener('dispose',()=>tx.dispose());
 if(figures){
   facePos.length=faceUV.length=faceIx.length=details.length=0;
   return new T.Mesh(faces,mat);
 }
 const o=new T.Mesh(faces,mat);moving(o,headI,rigMaterial(mat));
 mat.defines={PORTRAIT61:1};
 o.name='汴京百相 · 臉型與五官';scene.add(o);divide(o);track60();facePos.length=faceUV.length=faceIx.length=headI.length=details.length=0
 }
 return {portrait,finishFaces,portraitSkin65};
 }
 const {portrait,finishFaces,portraitSkin65}=makePortraits(atlas);
 // Each head's last palette row is free. Keep the eyes, lips and jaw on the
 // same clock as the body, including mirror renders. No atlas uploads per frame.
 function expression(m,t){
 const {job:{kind},id,phase}=m;
 const clock=t+phase*2.08+id*.34,period=3.14+.16*(id%9)+m.phase*.143;
 const tick=clock%period;
 const blink=sm(.0,.082,tick)*(1.-sm(.104,.231,tick));
 const glance=clock*(.74+.037*(id%6));
 const gaze=1.04*Math.tanh(3.4*sin(glance+.61*sin(.81*clock)));
 const lookDown=kind==='browse'?.74:kind==='vendor'?.37:kind==='porter'?.34:0;
 const talking=kind==='vendor'||kind==='talk'||kind==='browse';
 const syllable=.5+.25*sin(t*14+phase)+.25*sin(t*20+phase);
 let voice=talking?sm(-.09,.58,sin(1.62*t+(m.job.clock??phase)+(kind==='browse'?PI:0)))*syllable:0;
 const j=(m.base+2)*16+12;
 const a=m.walk62||m.listener;
 const focus=a?.partner?a.energy:0;
 const speak=focus?(m.walk62?a.answer:a.energy-a.answer):0;
 voice=voice*(1.-focus)+speak*syllable;
 /* 存成負的：正的會被袍子的算法當成裙襬，眨眼時頭髮和帽子整個被拉走，變成光頭（主委 12/26 19:37） */palette[j]=-blink;
 palette[j+1]=mix(gaze,.21*sin(glance*1.71),focus);
 palette[j+2]=mix(lookDown+.331*sin(clock*1.64),.122+.124*sin(clock*2.7),focus);
 palette[j+3]=voice;
 // Fourth component of the robe control texel carries a slower expression:
 // it stays on the face between syllables and while listening.
 palette[j+19]=focus*(.76+.24*sin(2.19*t+phase))+
 (1-focus)*(talking?.22+.17*sin(t*1.25+phase):.08+.075*sin(clock))
 }

 function costumes(portraitSkin65,palette,bind){
 // Blender meshes retain their woven bindings and folds as vertex colours.
 // Decode once per market, then reuse the existing skinning and ink passes.
 const caps63=(()=>{
 const bytes=atob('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HACMVTQAAO0AAACGUjEAAO0AAACTWjYAAO0AAACNVjQBAO0A//+DUDABAO0A//+UWjYBAO0A//99TC4BAO0A//+GUjEBAO0A//+JVDMAAO0A/v+ATi8AAO0A/v9/Ti4AAO0A/v+QWDUAAO0A/v95Si0AAO0A/v+HUzL//+0A//+JVDL//+0A//9/Ti///+0A//+OVzT//+0A//+NVjT//+0A//+EUTAAAO0AAACTWjYAAO0AAACQWDX//+sAGgDewHwCAOsAGgCslGD//+QANwDewHwCAOQANwCslGAAAM4AbwDewHwDAM4AbwCslGACALMApQDewHwFALMApACslGAEAJQA2ADewHwHAJQA2ACslGAGAHkAAAHewHwJAHkAAAGslGAHAG0AEAHewHwKAG0AEAGslGAKAOsAGADewHwNAOsAFwCslGAXAOQAMgDewHwaAOQAMACslGAwAM4AZADewHwzAM4AYwCslGBHALMAkwDewHxKALIAkgCslGBeAJMAwQDewHxhAJMAvwCslGBxAHcA5ADewHxzAHcA4wCslGB4AGwA8gDewHx7AGsA8QCslGAUAOsAEQDewHwWAOsADwCslGArAOMAIwDewHwtAOMAIACslGBWAMwARQDewHxYAMwAQwCslGB/AK4AZQDewHyBAK4AYgCslGCmAIsAgwDewHyoAIsAgQCslGDFAG0AmwDewHzHAGwAmACslGDRAGAApADewHzTAF8AoQCslGAaAOsABgDewHwbAOsAAwCslGA2AOMADQDewHw2AOMACgCslGBsAMsAGADewHxsAMsAFQCslGCeAK0AIgDewHyeAK0AHwCslGDNAIkAKwDewHzOAIkAKACslGDzAGoAMgDewHzzAGkALwCslGABAVwANQDewHwCAVwAMgCslGAbAOsA+v/ewHwaAOsA9/+slGA2AOMA9P/ewHw2AOMA8f+slGBsAMoA5v/ewHxrAMoA4/+slGCdAKsA2f/ewHycAKoA1f+slGDMAIYAy//ewHzLAIUAyP+slGDwAGUAwP/ewHzvAGQAvf+slGD+AFcAu//ewHz9AFYAuP+slGAWAOsA7//ewHwUAOsA7f+slGAsAOMA3f/ewHwqAOMA2/+slGBWAMkAuf/ewHxUAMkAt/+slGB9AKkAlv/ewHx7AKkAlP+slGCiAIMAdf/ewHygAIMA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YgCDUDADAFn/ZACMVjMEAFz/aACSWTYJAFz/ZACIUzIHAFz/XwCATi8BAFz/XwCEUTH//1z/ZACMVTQEAGH/aQCPVzUKAGH/ZQCJVDIIAGH/XgCATjAAAGH/XgCDUDD+/2H/ZQCOVzQEAGb/ZwCPVzUIAGb/ZACHUjIHAGb/YACCUDABAGb/YACDUDAAAGb/ZACMVjMEAGn/ZACRWTUFAGn/ZACHUzEFAGn/YgCBTi8DAGn/YgCFUTEDAGn/ZACMVTQLAAAADAALAAwAFwAAAAEADQAAAA0ADAABAAIADgABAA4ADQACAAMADwACAA8ADgADAAQAEAADABAADwAEAAUAEQAEABEAEAAFAAYAEgAFABIAEQAGAAcAEwAGABMAEgAHAAgAFAAHABQAEwAIAAkAFQAIABUAFAAJAAoAFgAJABYAFQAKAAsAFwAKABcAFgAXAAwAGAAXABgAIwAMAA0AGQAMABkAGAANAA4AGgANABoAGQAOAA8AGwAOABsAGgAPABAAHAAPABwAGwAQABEAHQAQAB0AHAARABIAHgARAB4AHQASABMAHwASAB8AHgATABQAIAATACAAHwAUABUAIQAUACEAIAAVABYAIgAVACIAIQAWABcAIwAWACMAIgAjABgAJAAjACQALwAYABkAJQAYACUAJAAZABoAJgAZACYAJQAaABsAJwAaACcAJgAbABwAKAAbACgAJwAcAB0AKQAcACkAKAAdAB4AKgAdACoAKQAeAB8AKwAeACsAKgAfACAALAAfACwAKwAgACEALQAgAC0ALAAhACIALgAhAC4ALQAiACMALwAiAC8ALgAvACQAMAAvADAAOwAkACUAMQAkADEAMAAlACYAMgAlADIAMQAmACcAMwAmADMAMgAnACgANAAnADQAMwAoACkANQAoADUANAApACoANgApADYANQAqACsANwAqADcANgArACwAOAArADgANwAsAC0AOQAsADkAOAAtAC4AOgAtADoAOQAuAC8AOwAuADsAOgBPADwAUABPAFAAYwA8AD0AUQA8AFEAUAA9AD4AUgA9AFIAUQA+AD8AUwA+AFMAUgA/AEAAVAA/AFQAUwBAAEEAVQBAAFUAVABBAEIAVgBBAFYAVQBCAEMAVwBCAFcAVgBDAEQAWABDAFgAVwBEAEUAWQBEAFkAWABFAEYAWgBFAFoAWQBGAEcAWwBGAFsAWgBHAEgAXABHAFwAWwBIAEkAXQBIAF0AXABJAEoAXgBJAF4AXQBKAEsAXwBKAF8AXgBLAEwAYABLAGAAXwBMAE0AYQBMAGEAYABNAE4AYgBNAGIAYQBOAE8AYwBOAGMAYgBjAFAAZABjAGQAdwBQAFEAZQBQAGUAZABRAFIAZgBRAGYAZQBSAFMAZwBSAGcAZgBTAFQAaABTAGgAZwBUAFUAaQBUAGkAaABVAFYAagBVAGoAaQBWAFcAawBWAGsAagBXAFgAbABXAGwAawBYAFkAbQBYAG0AbABZAFoAbgBZAG4AbQBaAFsAbwBaAG8AbgBbAFwAcABbAHAAbwBcAF0AcQBcAHEAcABdAF4AcgBdAHIAcQBeAF8AcwBeAHMAcgBfAGAAdABfAHQAcwBgAGEAdQBgAHUAdABhAGIAdgBhAHYAdQBiAGMAdwBiAHcAdgB3AGQAeAB3AHgAiwBkAGUAeQBkAHkAeABlAGYAegBlAHoAeQBmAGcAewBmAHsAegBnAGgAfABnAHwAewBoAGkAfQBoAH0AfABpAGoAfgBpAH4AfQBqAGsAfwBqAH8AfgBrAGwAgABrAIAAfwBsAG0AgQBsAIEAgABtAG4AggBtAIIAgQBuAG8AgwBuAIMAggBvAHAAhABvAIQAgwBwAHEAhQBwAIUAhABxAHIAhgBxAIYAhQByAHMAhwByAIcAhgBzAHQAiABzAIgAhwB0AHUAiQB0AIkAiAB1AHYAigB1AIoAiQB2AHcAiwB2AIsAigCLAHgAjACLAIwAnwB4AHkAjQB4AI0AjAB5AHoAjgB5AI4AjQB6AHsAjwB6AI8AjgB7AHwAkAB7AJAAjwB8AH0AkQB8AJEAkAB9AH4AkgB9AJIAkQB+AH8AkwB+AJMAkgB/AIAAlAB/AJQAkwCAAIEAlQCAAJUAlACBAIIAlgCBAJYAlQCCAIMAlwCCAJcAlgCDAIQAmACDAJgAlwCEAIUAmQCEAJkAmACFAIYAmgCFAJoAmQCGAIcAmwCGAJsAmgCHAIgAnACHAJwAmwCIAIkAnQCIAJ0AnACJAIoAngCJAJ4AnQCKAIsAnwCKAJ8AngCfAIwAoACfAKAAswCMAI0AoQCMAKEAoACNAI4AogCNAKIAoQCOAI8AowCOAKMAogCPAJAApACPAKQAowCQAJEApQCQAKUApACRAJIApgCRAKYApQCSAJMApwCSAKcApgCTAJQAqACTAKgApwCUAJUAqQCUAKkAqACVAJYAqgCVAKoAqQCWAJcAqwCWAKsAqgCXAJgArACXAKwAqwCYAJkArQCYAK0ArACZAJoArgCZAK4ArQCaAJsArwCaAK8ArgCbAJwAsACbALAArwCcAJ0AsQCcALEAsACdAJ4AsgCdALIAsQCeAJ8AswCeALMAsgCzAKAAtACzALQAxwCgAKEAtQCgALUAtAChAKIAtgChALYAtQCiAKMAtwCiALcAtgCjAKQAuACjALgAtwCkAKUAuQCkALkAuAClAKYAugClALoAuQCmAKcAuwCmALsAugCnAKgAvACnALwAuwCoAKkAvQCoAL0AvACpAKoAvgCpAL4AvQCqAKsAvwCqAL8AvgCrAKwAwACrAMAAvwCsAK0AwQCsAMEAwACtAK4AwgCtAMIAwQCuAK8AwwCuAMMAwgCvALAAxACvAMQAwwCwALEAxQCwAMUAxACxALIAxgCxAMYAxQCyALMAxwCyAMcAxgDHALQAyADHAMgA2wC0ALUAyQC0AMkAyAC1ALYAygC1AMoAyQC2ALcAywC2AMsAygC3ALgAzAC3AMwAywC4ALkAzQC4AM0AzAC5ALoAzgC5AM4AzQC6ALsAzwC6AM8AzgC7ALwA0AC7ANAAzwC8AL0A0QC8ANEA0AC9AL4A0gC9ANIA0QC+AL8A0wC+ANMA0gC/AMAA1AC/ANQA0wDAAMEA1QDAANUA1ADBAMIA1gDBANYA1QDCAMMA1wDCANcA1gDDAMQA2ADDANgA1wDEAMUA2QDEANkA2ADFAMYA2gDFANoA2QDGAMcA2wDGANsA2gDbAMgA3ADbANwA7wDIAMkA3QDIAN0A3ADJAMoA3gDJAN4A3QDKAMsA3wDKAN8A3gDLAMwA4ADLAOAA3wDMAM0A4QDMAOEA4ADNAM4A4gDNAOIA4QDOAM8A4wDOAOMA4gDPANAA5ADPAOQA4wDQANEA5QDQAOUA5ADRANIA5gDRAOYA5QDSANMA5wDSAOcA5gDTANQA6ADTAOgA5wDUANUA6QDUAOkA6ADVANYA6gDVAOoA6QDWANcA6wDWAOsA6gDXANgA7ADXAOwA6wDYANkA7QDYAO0A7ADZANoA7gDZAO4A7QDaANsA7wDaAO8A7gDvANwA8ADvAPAAAwHcAN0A8QDcAPEA8ADdAN4A8gDdAPIA8QDeAN8A8wDeAPMA8gDfAOAA9ADfAPQA8wDgAOEA9QDgAPUA9ADhAOIA9gDhAPYA9QDiAOMA9wDiAPcA9gDjAOQA+ADjAPgA9wDkAOUA+QDkAPkA+ADlAOYA+gDlAPoA+QDmAOcA+wDmAPsA+gDnAOgA/ADnAPwA+wDoAOkA/QDoAP0A/ADpAOoA/gDpAP4A/QDqAOsA/wDqAP8A/gDrAOwAAAHrAAAB/wDsAO0AAQHsAAEBAAHtAO4AAgHtAAIBAQHuAO8AAwHuAAMBAgEDAfAABAEDAQQBFwHwAPEABQHwAAUBBAHxAPIABgHxAAYBBQHyAPMABwHyAAcBBgHzAPQACAHzAAgBBwH0APUACQH0AAkBCAH1APYACgH1AAoBCQH2APcACwH2AAsBCgH3APgADAH3AAwBCwH4APkADQH4AA0BDAH5APoADgH5AA4BDQH6APsADwH6AA8BDgH7APwAEAH7ABABDwH8AP0AEQH8ABEBEAH9AP4AEgH9ABIBEQH+AP8AEwH+ABMBEgH/AAABFAH/ABQBEwEAAQEBFQEAARUBFAEBAQIBFgEBARYBFQECAQMBFwECARcBFgEXAQQBGAEXARgBKwEEAQUBGQEEARkBGAEFAQYBGgEFARoBGQEGAQcBGwEGARsBGgEHAQgBHAEHARwBGwEIAQkBHQEIAR0BHAEJAQoBHgEJAR4BHQEKAQsBHwEKAR8BHgELAQwBIAELASABHwEMAQ0BIQEMASEBIAENAQ4BIgENASIBIQEOAQ8BIwEOASMBIgEPARABJAEPASQBIwEQAREBJQEQASUBJAERARIBJgERASYBJQESARMBJwESAScBJgETARQBKAETASgBJwEUARUBKQEUASkBKAEVARYBKgEVASoBKQEWARcBKwEWASsBKgErARgBLAErASwBPwEYARkBLQEYAS0BLAEZARoBLgEZAS4BLQEaARsBLwEaAS8BLgEbARwBMAEbATABLwEcAR0BMQEcATEBMAEdAR4BMgEdATIBMQEeAR8BMwEeATMBMgEfASABNAEfATQBMwEgASEBNQEgATUBNAEhASIBNgEhATYBNQEiASMBNwEiATcBNgEjASQBOAEjATgBNwEkASUBOQEkATkBOAElASYBOgElAToBOQEmAScBOwEmATsBOgEnASgBPAEnATwBOwEoASkBPQEoAT0BPAEpASoBPgEpAT4BPQEqASsBPwEqAT8BPgE/ASwBQAE/AUABUwEsAS0BQQEsAUEBQAEtAS4BQgEtAUIBQQEuAS8BQwEuAUMBQgEvATABRAEvAUQBQwEwATEBRQEwAUUBRAExATIBRgExAUYBRQEyATMBRwEyAUcBRgEzATQBSAEzAUgBRwE0ATUBSQE0AUkBSAE1ATYBSgE1AUoBSQE2ATcBSwE2AUsBSgE3ATgBTAE3AUwBSwE4ATkBTQE4AU0BTAE5AToBTgE5AU4BTQE6ATsBTwE6AU8BTgE7ATwBUAE7AVABTwE8AT0BUQE8AVEBUAE9AT4BUgE9AVIBUQE+AT8BUwE+AVMBUgFTAUABVAFTAVQBZwFAAUEBVQFAAVUBVAFBAUIBVgFBAVYBVQFCAUMBVwFCAVcBVgFDAUQBWAFDAVgBVwFEAUUBWQFEAVkBWAFFAUYBWgFFAVoBWQFGAUcBWwFGAVsBWgFHAUgBXAFHAVwBWwFIAUkBXQFIAV0BXAFJAUoBXgFJAV4BXQFKAUsBXwFKAV8BXgFLAUwBYAFLAWABXwFMAU0BYQFMAWEBYAFNAU4BYgFNAWIBYQFOAU8BYwFOAWMBYgFPAVABZAFPAWQBYwFQAVEBZQFQAWUBZAFRAVIBZgFRAWYBZQFSAVMBZwFSAWcBZgFnAVQBaAFnAWgBewFUAVUBaQFUAWkBaAFVAVYBagFVAWoBaQFWAVcBawFWAWsBagFXAVgBbAFXAWwBawFYAVkBbQFYAW0BbAFZAVoBbgFZAW4BbQFaAVsBbwFaAW8BbgFbAVwBcAFbAXABbwFcAV0BcQFcAXEBcAFdAV4BcgFdAXIBcQFeAV8BcwFeAXMBcgFfAWABdAFfAXQBcwFgAWEBdQFgAXUBdAFhAWIBdgFhAXYBdQFiAWMBdwFiAXcBdgFjAWQBeAFjAXgBdwFkAWUBeQFkAXkBeAFlAWYBegFlAXoBeQFmAWcBewFmAXsBegF7AWgBfAF7AXwBjwFoAWkBfQFoAX0BfAFpAWoBfgFpAX4BfQFqAWsBfwFqAX8BfgFrAWwBgAFrAYABfwFsAW0BgQFsAYEBgAFtAW4BggFtAYIBgQFuAW8BgwFuAYMBggFvAXABhAFvAYQBgwFwAXEBhQFwAYUBhAFxAXIBhgFxAYYBhQFyAXMBhwFyAYcBhgFzAXQBiAFzAYgBhwF0AXUBiQF0AYkBiAF1AXYBigF1AYoBiQF2AXcBiwF2AYsBigF3AXgBjAF3AYwBiwF4AXkBjQF4AY0BjAF5AXoBjgF5AY4BjQF6AXsBjwF6AY8BjgGPAXwBkAGPAZABowF8AX0BkQF8AZEBkAF9AX4BkgF9AZIBkQF+AX8BkwF+AZMBkgF/AYABlAF/AZQBkwGAAYEBlQGAAZUBlAGBAYIBlgGBAZYBlQGCAYMBlwGCAZcBlgGDAYQBmAGDAZgBlwGEAYUBmQGEAZkBmAGFAYYBmgGFAZoBmQGGAYcBmwGGAZsBmgGHAYgBnAGHAZwBmwGIAYkBnQGIAZ0BnAGJAYoBngGJAZ4BnQGKAYsBnwGKAZ8BngGLAYwBoAGLAaABnwGMAY0BoQGMAaEBoAGNAY4BogGNAaIBoQGOAY8BowGOAaMBogGkAaUBpwGkAacBpgGmAacBqQGmAakBqAGoAakBqwGoAasBqgGqAasBrQGqAa0BrAGsAa0BrwGsAa8BrgGuAa8BsQGuAbEBsAGyAbMBtQGyAbUBtAG0AbUBtwG0AbcBtgG2AbcBuQG2AbkBuAG4AbkBuwG4AbsBugG6AbsBvQG6Ab0BvAG8Ab0BvwG8Ab8BvgHAAcEBwwHAAcMBwgHCAcMBxQHCAcUBxAHEAcUBxwHEAccBxgHGAccByQHGAckByAHIAckBywHIAcsBygHKAcsBzQHKAc0BzAHOAc8B0QHOAdEB0AHQAdEB0wHQAdMB0gHSAdMB1QHSAdUB1AHUAdUB1wHUAdcB1gHWAdcB2QHWAdkB2AHYAdkB2wHYAdsB2gHcAd0B3wHcAd8B3gHeAd8B4QHeAeEB4AHgAeEB4wHgAeMB4gHiAeMB5QHiAeUB5AHkAeUB5wHkAecB5gHmAecB6QHmAekB6AHqAesB7QHqAe0B7AHsAe0B7wHsAe8B7gHuAe8B8QHuAfEB8AHwAfEB8wHwAfMB8gHyAfMB9QHyAfUB9AH0AfUB9wH0AfcB9gH4AfkB+wH4AfsB+gH6AfsB/QH6Af0B/AH8Af0B/wH8Af8B/gH+Af8BAQL+AQECAAIAAgECAwIAAgMCAgICAgMCBQICAgUCBAIGAgcCCQIGAgkCCAIIAgkCCwIIAgsCCgIKAgsCDQIKAg0CDAIMAg0CDwIMAg8CDgIOAg8CEQIOAhECEAIQAhECEwIQAhMCEgIUAhUCFwIUAhcCFgIWAhcCGQIWAhkCGAIYAhkCGwIYAhsCGgIaAhsCHQIaAh0CHAIcAh0CHwIcAh8CHgIeAh8CIQIeAiECIAIiAiMCJQIiAiUCJAIkAiUCJwIkAicCJgImAicCKQImAikCKAIoAikCKwIoAisCKgIqAisCLQIqAi0CLAIsAi0CLwIsAi8CLgIwAjECMwIwAjMCMgIyAjMCNQIyAjUCNAI0AjUCNwI0AjcCNgI2AjcCOQI2AjkCOAI4AjkCOwI4AjsCOgI6AjsCPQI6Aj0CPAI+Aj8CQQI+AkECQAJAAkECQwJAAkMCQgJCAkMCRQJCAkUCRAJEAkUCRwJEAkcCRgJGAkcCSQJGAkkCSAJIAkkCSwJIAksCSgJMAk0CTwJMAk8CTgJOAk8CUQJOAlECUAJQAlECUwJQAlMCUgJSAlMCVQJSAlUCVAJUAlUCVwJUAlcCVgJWAlcCWQJWAlkCWAJaAlsCXQJaAl0CXAJcAl0CXwJcAl8CXgJeAl8CYQJeAmECYAJgAmECYwJgAmMCYgJiAmMCZQJiAmUCZAJkAmUCZwJkAmcCZgJxAmgCcgJxAnICewJoAmkCcwJoAnMCcgJpAmoCdAJpAnQCcwJqAmsCdQJqAnUCdAJrAmwCdgJrAnYCdQJsAm0CdwJsAncCdgJtAm4CeAJtAngCdwJuAm8CeQJuAnkCeAJvAnACegJvAnoCeQJwAnECewJwAnsCegJ7AnICfAJ7AnwChQJyAnMCfQJyAn0CfAJzAnQCfgJzAn4CfQJ0AnUCfwJ0An8CfgJ1AnYCgAJ1AoACfwJ2AncCgQJ2AoECgAJ3AngCggJ3AoICgQJ4AnkCgwJ4AoMCggJ5AnoChAJ5AoQCgwJ6AnsChQJ6AoUChAKFAnwChgKFAoYCjwJ8An0ChwJ8AocChgJ9An4CiAJ9AogChwJ+An8CiQJ+AokCiAJ/AoACigJ/AooCiQKAAoECiwKAAosCigKBAoICjAKBAowCiwKCAoMCjQKCAo0CjAKDAoQCjgKDAo4CjQKEAoUCjwKEAo8CjgKTApAClAKTApQClwKQApEClQKQApUClAKRApIClgKRApYClQKSApMClwKSApcClgKXApQCmAKXApgCmwKUApUCmQKUApkCmAKVApYCmgKVApoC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ACwALQA9ACwAPQA8AC0ALgA+AC0APgA9AC4ALwA/AC4APwA+AD8AMABAAD8AQABPADAAMQBBADAAQQBAADEAMgBCADEAQgBBADIAMwBDADIAQwBCADMANABEADMARABDADQANQBFADQARQBEADUANgBGADUARgBFADYANwBHADYARwBGADcAOABIADcASABHADgAOQBJADgASQBIADkAOgBKADkASgBJADoAOwBLADoASwBKADsAPABMADsATABLADwAPQBNADwATQBMAD0APgBOAD0ATgBNAD4APwBPAD4ATwBOAE8AQABQAE8AUABfAEAAQQBRAEAAUQBQAEEAQgBSAEEAUgBRAEIAQwBTAEIAUwBSAEMARABUAEMAVABTAEQARQBVAEQAVQBUAEUARgBWAEUAVgBVAEYARwBXAEYAVwBWAEcASABYAEcAWABXAEgASQBZAEgAWQBYAEkASgBaAEkAWgBZAEoASwBbAEoAWwBaAEsATABcAEsAXABbAEwATQBdAEwAXQBcAE0ATgBeAE0AXgBdAE4ATwBfAE4AXwBeAG8AYABwAG8AcAB/AGAAYQBxAGAAcQBwAGEAYgByAGEAcgBxAGIAYwBzAGIAcwByAGMAZAB0AGMAdABzAGQAZQB1AGQAdQB0AGUAZgB2AGUAdgB1AGYAZwB3AGYAdwB2AGcAaAB4AGcAeAB3AGgAaQB5AGgAeQB4AGkAagB6AGkAegB5AGoAawB7AGoAewB6AGsAbAB8AGsAfAB7AGwAbQB9AGwAfQB8AG0AbgB+AG0AfgB9AG4AbwB/AG4AfwB+AH8AcACAAH8AgACPAHAAcQCBAHAAgQCAAHEAcgCCAHEAggCBAHIAcwCDAHIAgwCCAHMAdACEAHMAhACDAHQAdQCFAHQAhQCEAHUAdgCGAHUAhgCFAHYAdwCHAHYAhwCGAHcAeACIAHcAiACHAHgAeQCJAHgAiQCIAHkAegCKAHkAigCJAHoAewCLAHoAiwCKAHsAfACMAHsAjACLAHwAfQCNAHwAjQCMAH0AfgCOAH0AjgCNAH4AfwCPAH4AjwCOAI8AgACQAI8AkACfAIAAgQCRAIAAkQCQAIEAggCSAIEAkgCRAIIAgwCTAIIAkwCSAIMAhACUAIMAlACTAIQAhQCVAIQAlQCUAIUAhgCWAIUAlgCVAIYAhwCXAIYAlwCWAIcAiACYAIcAmACXAIgAiQCZAIgAmQCYAIkAigCaAIkAmgCZAIoAiwCbAIoAmwCaAIsAjACcAIsAnACbAIwAjQCdAIwAnQCcAI0AjgCeAI0AngCdAI4AjwCfAI4AnwCeAJ8AkACgAJ8AoACvAJAAkQChAJAAoQCgAJEAkgCiAJEAogChAJIAkwCjAJIAowCiAJMAlACkAJMApACjAJQAlQClAJQApQCkAJUAlgCmAJUApgClAJYAlwCnAJYApwCmAJcAmACoAJcAqACnAJgAmQCpAJgAqQCoAJkAmgCqAJkAqgCpAJoAmwCrAJoAqwCqAJsAnACsAJsArACrAJwAnQCtAJwArQCsAJ0AngCuAJ0ArgCtAJ4AnwCvAJ4ArwCuAK8AoACwAK8AsAC/AKAAoQCxAKAAsQCwAKEAogCyAKEAsgCxAKIAowCzAKIAswCyAKMApAC0AKMAtACzAKQApQC1AKQAtQC0AKUApgC2AKUAtgC1AKYApwC3AKYAtwC2AKcAqAC4AKcAuAC3AKgAqQC5AKgAuQC4AKkAqgC6AKkAugC5AKoAqwC7AKoAuwC6AKsArAC8AKsAvAC7AKwArQC9AKwAvQC8AK0ArgC+AK0AvgC9AK4ArwC/AK4AvwC+AL8AsADAAL8AwADPALAAsQDBALAAwQDAALEAsgDCALEAwgDBALIAswDDALIAwwDCALMAtADEALMAxADDALQAtQDFALQAxQDEALUAtgDGALUAxgDFALYAtwDHALYAxwDGALcAuADIALcAyADHALgAuQDJALgAyQDIALkAugDKALkAygDJALoAuwDLALoAywDKALsAvADMALsAzADLALwAvQDNALwAzQDMAL0AvgDOAL0AzgDNAL4AvwDPAL4AzwDOAM8AwADQAM8A0ADfAMAAwQDRAMAA0QDQAMEAwgDSAMEA0gDRAMIAwwDTAMIA0wDSAMMAxADUAMMA1ADTAMQAxQDVAMQA1QDUAMUAxgDWAMUA1gDVAMYAxwDXAMYA1wDWAMcAyADYAMcA2ADXAMgAyQDZAMgA2QDYAMkAygDaAMkA2gDZAMoAywDbAMoA2wDaAMsAzADcAMsA3ADbAMwAzQDdAMwA3QDcAM0AzgDeAM0A3gDdAM4AzwDfAM4A3wDeAOcA4ADoAOcA6ADvAOAA4QDpAOAA6QDoAOEA4gDqAOEA6gDpAOIA4wDrAOIA6wDqAOMA5ADsAOMA7ADrAOQA5QDtAOQA7QDsAOUA5gDuAOUA7gDtAOYA5wDvAOYA7wDuAO8A6ADwAO8A8AD3AOgA6QDxAOgA8QDwAOkA6gDyAOkA8gDxAOoA6wDzAOoA8wDyAOsA7AD0AOsA9ADzAOwA7QD1AOwA9QD0AO0A7gD2AO0A9gD1AO4A7wD3AO4A9wD2APcA8AD4APcA+AD/APAA8QD5APAA+QD4APEA8gD6APEA+gD5APIA8wD7APIA+wD6APMA9AD8APMA/AD7APQA9QD9APQA/QD8APUA9gD+APUA/gD9APYA9wD/APYA/wD+AP8A+AAAAf8AAAEHAfgA+QABAfgAAQEAAfkA+gACAfkAAgEBAfoA+wADAfoAAwECAfsA/AAEAfsABAEDAfwA/QAFAfwABQEEAf0A/gAGAf0ABgEFAf4A/wAHAf4ABwEGAQ0BCAEOAQ0BDgETAQgBCQEPAQgBDwEOAQkBCgEQAQkBEAEPAQoBCwERAQoBEQEQAQsBDAESAQsBEgERAQwBDQETAQwBEwESARMBDgEUARMBFAEZAQ4BDwEVAQ4BFQEUAQ8BEAEWAQ8BFgEVARABEQEXARABFwEWAREBEgEYAREBGAEXARIBEwEZARIBGQEYARkBFAEaARkBGgEfARQBFQEbARQBGwEaARUBFgEcARUBHAEbARYBFwEdARYBHQEcARcBGAEeARcBHgEdARgBGQEfARgBHwEeAR8BGgEgAR8BIAElARoBGwEhARoBIQEgARsBHAEiARsBIgEhARwBHQEjARwBIwEiAR0BHgEkAR0BJAEjAR4BHwElAR4BJQEkASUBIAEmASUBJgErASABIQEnASABJwEmASEBIgEoASEBKAEnASIBIwEpASIBKQEoASMBJAEqASMBKgEpASQBJQErASQBKwEqASsBJgEsASsBLAExASYBJwEtASYBLQEsAScBKAEuAScBLgEtASgBKQEvASgBLwEuASkBKgEwASkBMAEvASoBKwExASoBMQEwAQgBCQEKASwBLgEtAQgBCgELASwBLwEuAQgBCwEMASwBMAEvAQgBDAENASwBMQEwATUBMgE2ATUBNgE5ATIBMwE3ATIBNwE2ATMBNAE4ATMBOAE3ATQBNQE5ATQBOQE4ATkBNgE6ATkBOgE9ATYBNwE7ATYBOwE6ATcBOAE8ATcBPAE7ATgBOQE9ATgBPQE8AT0BOgE+AT0BPgFBAToBOwE/AToBPwE+ATsBPAFAATsBQAE/ATwBPQFBATwBQQFAAUEBPgFCAUEBQgFFAT4BPwFDAT4BQwFCAT8BQAFEAT8BRAFDAUABQQFFAUABRQFEAUUBQgFGAUUBRgFJAUIBQwFHAUIBRwFGAUMBRAFIAUMBSAFHAUQBRQFJAUQBSQFIAUkBRgFKAUkBSgFNAUYBRwFLAUYBSwFKAUcBSAFMAUcBTAFLAUgBSQFNAUgBTQFMATIBMwE0ATIBNAE1AU0BTAFLAU0BSwFKAVUBTgFWAVUBVgFdAU4BTwFXAU4BVwFWAU8BUAFYAU8BWAFXAVABUQFZAVABWQFYAVEBUgFaAVEBWgFZAVIBUwFbAVIBWwFaAVMBVAFcAVMBXAFbAVQBVQFdAVQBXQFcAV0BVgFeAV0BXgFlAVYBVwFfAVYBXwFeAVcBWAFgAVcBYAFfAVgBWQFhAVgBYQFgAVkBWgFiAVkBYgFhAVoBWwFjAVoBYwFiAVsBXAFkAVsBZAFjAVwBXQFlAVwBZQFkAWUBXgFmAWUBZgFtAV4BXwFnAV4BZwFmAV8BYAFoAV8BaAFnAWABYQFpAWABaQFoAWEBYgFqAWEBagFpAWIBYwFrAWIBawFqAWMBZAFsAWMBbAFrAWQBZQFtAWQBbQFsAW0BZgFuAW0BbgF1AWYBZwFvAWYBbwFuAWcBaAFwAWcBcAFvAWgBaQFxAWgBcQFwAWkBagFyAWkBcgFxAWoBawFzAWoBcwFyAWsBbAF0AWsBdAFzAWwBbQF1AWwBdQF0AXsBdgF8AXsBfAGBAXYBdwF9AXYBfQF8AXcBeAF+AXcBfgF9AXgBeQF/AXgBfwF+AXkBegGAAXkBgAF/AXoBewGBAXoBgQGAAYEBfAGCAYEBggGHAXwBfQGDAXwBgwGCAX0BfgGEAX0BhAGDAX4BfwGFAX4BhQGEAX8BgAGGAX8BhgGFAYABgQGHAYABhwGGAYcBggGIAYcBiAGNAYIBgwGJAYIBiQGIAYMBhAGKAYMBigGJAYQBhQGLAYQBiwGKAYUBhgGMAYUBjAGLAYYBhwGNAYYBjQGMAY0BiAGOAY0BjgGTAYgBiQGPAYgBjwGOAYkBigGQAYkBkAGPAYoBiwGRAYoBkQGQAYsBjAGSAYsBkgGRAYwBjQGTAYwBkwGSAZMBjgGUAZMBlAGZAY4BjwGVAY4BlQGUAY8BkAGWAY8BlgGVAZABkQGXAZABlwGWAZEBkgGYAZEBmAGXAZIBkwGZAZIBmQGYAZkBlAGaAZkBmgGfAZQBlQGbAZQBmwGaAZUBlgGcAZUBnAGbAZYBlwGdAZYBnQGcAZcBmAGeAZcBngGdAZgBmQGfAZgBnwGeAXYBdwF4AZoBnAGbAXYBeAF5AZoBnQGcAXYBeQF6AZoBngGdAXYBegF7AZoBnwGeAaMBoAGkAaMBpAGnAaABoQGlAaABpQGkAaEBogGmAaEBpgGlAaIBowGnAaIBpwGmAacBpAGoAacBqAGrAaQBpQGpAaQBqQGoAaUBpgGqAaUBqgGpAaYBpwGrAaYBqwGqAasBqAGsAasBrAGvAagBqQGtAagBrQGsAakBqgGuAakBrgGtAaoBqwGvAaoBrwGuAa8BrAGwAa8BsAGzAawBrQGxAawBsQGwAa0BrgGyAa0BsgGxAa4BrwGzAa4BswGyAbMBsAG0AbMBtAG3AbABsQG1AbABtQG0AbEBsgG2AbEBtgG1AbIBswG3AbIBtwG2AbcBtAG4AbcBuAG7AbQBtQG5AbQBuQG4AbUBtgG6AbUBugG5AbYBtwG7AbYBuwG6AaABoQGiAaABogGjAbsBugG5AbsBuQG4AcEBvAHCAcEBwgHHAbwBvQHDAbwBwwHCAb0BvgHEAb0BxAHDAb4BvwHFAb4BxQHEAb8BwAHGAb8BxgHFAcABwQHHAcABxwHGAccBwgHIAccByAHNAcIBwwHJAcIByQHIAcMBxAHKAcMBygHJAcQBxQHLAcQBywHKAcUBxgHMAcUBzAHLAcYBxwHNAcYBzQHMAc0ByAHOAc0BzgHTAcgByQHPAcgBzwHOAckBygHQAckB0AHPAcoBywHRAcoB0QHQAcsBzAHSAcsB0gHRAcwBzQHTAcwB0wHSAdMBzgHUAdMB1AHZAc4BzwHVAc4B1QHUAc8B0AHWAc8B1gHVAdAB0QHXAdAB1wHWAdEB0gHYAdEB2AHXAdIB0wHZAdIB2QHYAQLuAWADAAA+AJsAIiApNAA9AI4AIR4oXgA7AHIAIR8oeAA4AEMAIR8ogQA0AAcAIB4neQAwAMr/IB4nXAAtAJ7/HhwlNQArAH3/IB4mAAAqAHX/Hhwky/8rAH3/IB4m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CwAMABwACwAcABsADAANAB0ADAAdABwADQAOAB4ADQAeAB0ADgAPAB8ADgAfAB4AHwAQACAAHwAgAC8AEAARACEAEAAhACAAEQASACIAEQAiACEAEgATACMAEgAjACIAEwAUACQAEwAkACMAFAAVACUAFAAlACQAFQAWACYAFQAmACUAFgAXACcAFgAnACYAFwAYACgAFwAoACcAGAAZACkAGAApACgAGQAaACoAGQAqACkAGgAbACsAGgArACoAGwAcACwAGwAsACsAHAAdAC0AHAAtACwAHQAeAC4AHQAuAC0AHgAfAC8AHgAvAC4ALwAgADAALwAwAD8AIAAhADEAIAAxADAAIQAiADIAIQAyADEAIgAjADMAIgAzADIAIwAkADQAIwA0ADMAJAAlADUAJAA1ADQAJQAmADYAJQA2ADUAJgAnADcAJgA3ADYAJwAoADgAJwA4ADcAKAApADkAKAA5ADgAKQAqADoAKQA6ADkAKgArADsAKgA7ADoAKwAsADwAKwA8ADsALAAtAD0ALAA9ADwALQAuAD4ALQA+AD0ALgAvAD8ALgA/AD4APwAwAEAAPwBAAE8AMAAxAEEAMABBAEAAMQAyAEIAMQBCAEEAMgAzAEMAMgBDAEIAMwA0AEQAMwBEAEMANAA1AEUANABFAEQANQA2AEYANQBGAEUANgA3AEcANgBHAEYANwA4AEgANwBIAEcAOAA5AEkAOABJAEgAOQA6AEoAOQBKAEkAOgA7AEsAOgBLAEoAOwA8AEwAOwBMAEsAPAA9AE0APABNAEwAPQA+AE4APQBOAE0APgA/AE8APgBPAE4ATwBAAFAATwBQAF8AQABBAFEAQABRAFAAQQBCAFIAQQBSAFEAQgBDAFMAQgBTAFIAQwBEAFQAQwBUAFMARABFAFUARABVAFQARQBGAFYARQBWAFUARgBHAFcARgBXAFYARwBIAFgARwBYAFcASABJAFkASABZAFgASQBKAFoASQBaAFkASgBLAFsASgBbAFoASwBMAFwASwBcAFsATABNAF0ATABdAFwATQBOAF4ATQBeAF0ATgBPAF8ATgBfAF4AbwBgAHAAbwBwAH8AYABhAHEAYABxAHAAYQBiAHIAYQByAHEAYgBjAHMAYgBzAHIAYwBkAHQAYwB0AHMAZABlAHUAZAB1AHQAZQBmAHYAZQB2AHUAZgBnAHcAZgB3AHYAZwBoAHgAZwB4AHcAaABpAHkAaAB5AHgAaQBqAHoAaQB6AHkAagBrAHsAagB7AHoAawBsAHwAawB8AHsAbABtAH0AbAB9AHwAbQBuAH4AbQB+AH0AbgBvAH8AbgB/AH4AfwBwAIAAfwCAAI8AcABxAIEAcACBAIAAcQByAIIAcQCCAIEAcgBzAIMAcgCDAIIAcwB0AIQAcwCEAIMAdAB1AIUAdACFAIQAdQB2AIYAdQCGAIUAdgB3AIcAdgCHAIYAdwB4AIgAdwCIAIcAeAB5AIkAeACJAIgAeQB6AIoAeQCKAIkAegB7AIsAegCLAIoAewB8AIwAewCMAIsAfAB9AI0AfACNAIwAfQB+AI4AfQCOAI0AfgB/AI8AfgCPAI4AjwCAAJAAjwCQAJ8AgACBAJEAgACRAJAAgQCCAJIAgQCSAJEAggCDAJMAggCTAJIAgwCEAJQAgwCUAJMAhACFAJUAhACVAJQAhQCGAJYAhQCWAJUAhgCHAJcAhgCXAJYAhwCIAJgAhwCYAJcAiACJAJkAiACZAJgAiQCKAJoAiQCaAJkAigCLAJsAigCbAJoAiwCMAJwAiwCcAJsAjACNAJ0AjACdAJwAjQCOAJ4AjQCeAJ0AjgCPAJ8AjgCfAJ4AnwCQAKAAnwCgAK8AkACRAKEAkAChAKAAkQCSAKIAkQCiAKEAkgCTAKMAkgCjAKIAkwCUAKQAkwCkAKMAlACVAKUAlAClAKQAlQCWAKYAlQCmAKUAlgCXAKcAlgCnAKYAlwCYAKgAlwCoAKcAmACZAKkAmACpAKgAmQCaAKoAmQCqAKkAmgCbAKsAmgCrAKoAmwCcAKwAmwCsAKsAnACdAK0AnACtAKwAnQCeAK4AnQCuAK0AngCfAK8AngCvAK4ArwCgALAArwCwAL8AoAChALEAoACxALAAoQCiALIAoQCyALEAogCjALMAogCzALIAowCkALQAowC0ALMApAClALUApAC1ALQApQCmALYApQC2ALUApgCnALcApgC3ALYApwCoALgApwC4ALcAqACpALkAqAC5ALgAqQCqALoAqQC6ALkAqgCrALsAqgC7ALoAqwCsALwAqwC8ALsArACtAL0ArAC9ALwArQCuAL4ArQC+AL0ArgCvAL8ArgC/AL4AvwCwAMAAvwDAAM8AsACxAMEAsADBAMAAsQCyAMIAsQDCAMEAsgCzAMMAsgDDAMIAswC0AMQAswDEAMMAtAC1AMUAtADFAMQAtQC2AMYAtQDGAMUAtgC3AMcAtgDHAMYAtwC4AMgAtwDIAMcAuAC5AMkAuADJAMgAuQC6AMoAuQDKAMkAugC7AMsAugDLAMoAuwC8AMwAuwDMAMsAvAC9AM0AvADNAMwAvQC+AM4AvQDOAM0AvgC/AM8AvgDPAM4AzwDAANAAzwDQAN8AwADBANEAwADRANAAwQDCANIAwQDSANEAwgDDANMAwgDTANIAwwDEANQAwwDUANMAxADFANUAxADVANQAxQDGANYAxQDWANUAxgDHANcAxgDXANYAxwDIANgAxwDYANcAyADJANkAyADZANgAyQDKANoAyQDaANkAygDLANsAygDbANoAywDMANwAywDcANsAzADNAN0AzADdANwAzQDOAN4AzQDeAN0AzgDPAN8AzgDfAN4A5wDgAOgA5wDoAO8A4ADhAOkA4ADpAOgA4QDiAOoA4QDqAOkA4gDjAOsA4gDrAOoA4wDkAOwA4wDsAOsA5ADlAO0A5ADtAOwA5QDmAO4A5QDuAO0A5gDnAO8A5gDvAO4A7wDoAPAA7wDwAPcA6ADpAPEA6ADxAPAA6QDqAPIA6QDyAPEA6gDrAPMA6gDzAPIA6wDsAPQA6wD0APMA7ADtAPUA7AD1APQA7QDuAPYA7QD2APUA7gDvAPcA7gD3APYA9wDwAPgA9wD4AP8A8ADxAPkA8AD5APgA8QDyAPoA8QD6APkA8gDzAPsA8gD7APoA8wD0APwA8wD8APsA9AD1AP0A9AD9APwA9QD2AP4A9QD+AP0A9gD3AP8A9gD/AP4A/wD4AAAB/wAAAQcB+AD5AAEB+AABAQAB+QD6AAIB+QACAQEB+gD7AAMB+gADAQIB+wD8AAQB+wAEAQMB/AD9AAUB/AAFAQQB/QD+AAYB/QAGAQUB/gD/AAcB/gAHAQYBDQEIAQ4BDQEOARMBCAEJAQ8BCAEPAQ4BCQEKARABCQEQAQ8BCgELAREBCgERARABCwEMARIBCwESAREBDAENARMBDAETARIBEwEOARQBEwEUARkBDgEPARUBDgEVARQBDwEQARYBDwEWARUBEAERARcBEAEXARYBEQESARgBEQEYARcBEgETARkBEgEZARgBGQEUARoBGQEaAR8BFAEVARsBFAEbARoBFQEWARwBFQEcARsBFgEXAR0BFgEdARwBFwEYAR4BFwEeAR0BGAEZAR8BGAEfAR4BHwEaASABHwEgASUBGgEbASEBGgEhASABGwEcASIBGwEiASEBHAEdASMBHAEjASIBHQEeASQBHQEkASMBHgEfASUBHgElASQBJQEgASYBJQEmASsBIAEhAScBIAEnASYBIQEiASgBIQEoAScBIgEjASkBIgEpASgBIwEkASoBIwEqASkBJAElASsBJAErASoBKwEmASwBKwEsATEBJgEnAS0BJgEtASwBJwEoAS4BJwEuAS0BKAEpAS8BKAEvAS4BKQEqATABKQEwAS8BKgErATEBKgExATABMQEsATIBMQEyATcBLAEtATMBLAEzATIBLQEuATQBLQE0ATMBLgEvATUBLgE1ATQBLwEwATYBLwE2ATUBMAExATcBMAE3ATYBCAEJAQoBMgE0ATMBCAEKAQsBMgE1ATQBCAELAQwBMgE2ATUBCAEMAQ0BMgE3ATYBOwE4ATwBOwE8AT8BOAE5AT0BOAE9ATwBOQE6AT4BOQE+AT0BOgE7AT8BOgE/AT4BPwE8AUABPwFAAUMBPAE9AUEBPAFBAUABPQE+AUIBPQFCAUEBPgE/AUMBPgFDAUIBQwFAAUQBQwFEAUcBQAFBAUUBQAFFAUQBQQFCAUYBQQFGAUUBQgFDAUcBQgFHAUYBRwFEAUgBRwFIAUsBRAFFAUkBRAFJAUgBRQFGAUoBRQFKAUkBRgFHAUsBRgFLAUoBSwFIAUwBSwFMAU8BSAFJAU0BSAFNAUwBSQFKAU4BSQFOAU0BSgFLAU8BSgFPAU4BTwFMAVABTwFQAVMBTAFNAVEBTAFRAVABTQFOAVIBTQFSAVEBTgFPAVMBTgFTAVIBUwFQAVQBUwFUAVcBUAFRAVUBUAFVAVQBUQFSAVYBUQFWAVUBUgFTAVcBUgFXAVYBOAE5AToBOAE6ATsBVwFWAVUBVwFVAVQBXwFYAWABXwFgAWcBWAFZAWEBWAFhAWABWQFaAWIBWQFiAWEBWgFbAWMBWgFjAWIBWwFcAWQBWwFkAWMBXAFdAWUBXAFlAWQBXQFeAWYBXQFmAWUBXgFfAWcBXgFnAWYBZwFgAWgBZwFoAW8BYAFhAWkBYAFpAWgBYQFiAWoBYQFqAWkBYgFjAWsBYgFrAWoBYwFkAWwBYwFsAWsBZAFlAW0BZAFtAWwBZQFmAW4BZQFuAW0BZgFnAW8BZgFvAW4BbwFoAXABbwFwAXcBaAFpAXEBaAFxAXABaQFqAXIBaQFyAXEBagFrAXMBagFzAXIBawFsAXQBawF0AXMBbAFtAXUBbAF1AXQBbQFuAXYBbQF2AXUBbgFvAXcBbgF3AXYBdwFwAXgBdwF4AX8BcAFxAXkBcAF5AXgBcQFyAXoBcQF6AXkBcgFzAXsBcgF7AXoBcwF0AXwBcwF8AXsBdAF1AX0BdAF9AXwBdQF2AX4BdQF+AX0BdgF3AX8BdgF/AX4BhQGAAYYBhQGGAYsBgAGBAYcBgAGHAYYBgQGCAYgBgQGIAYcBggGDAYkBggGJAYgBgwGEAYoBgwGKAYkBhAGFAYsBhAGLAYoBiwGGAYwBiwGMAZEBhgGHAY0BhgGNAYwBhwGIAY4BhwGOAY0BiAGJAY8BiAGPAY4BiQGKAZABiQGQAY8BigGLAZEBigGRAZABkQGMAZIBkQGSAZcBjAGNAZMBjAGTAZIBjQGOAZQBjQGUAZMBjgGPAZUBjgGVAZQBjwGQAZYBjwGWAZUBkAGRAZcBkAGXAZYBlwGSAZgBlwGYAZ0BkgGTAZkBkgGZAZgBkwGUAZoBkwGaAZkBlAGVAZsBlAGbAZoBlQGWAZwBlQGcAZsBlgGXAZ0BlgGdAZwBnQGYAZ4BnQGeAaMBmAGZAZ8BmAGfAZ4BmQGaAaABmQGgAZ8BmgGbAaEBmgGhAaABmwGcAaIBmwGiAaEBnAGdAaMBnAGjAaIBowGeAaQBowGkAakBngGfAaUBngGlAaQBnwGgAaYBnwGmAaUBoAGhAacBoAGnAaYBoQGiAagBoQGoAacBogGjAakBogGpAagBqQGkAaoBqQGqAa8BpAGlAasBpAGrAaoBpQGmAawBpQGsAasBpgGnAa0BpgGtAawBpwGoAa4BpwGuAa0BqAGpAa8BqAGvAa4BgAGBAYIBqgGsAasBgAGCAYMBqgGtAawBgAGDAYQBqgGuAa0BgAGEAYUBqgGvAa4BswGwAbQBswG0AbcBsAGxAbUBsAG1AbQBsQGyAbYBsQG2AbUBsgGzAbcBsgG3AbYBtwG0AbgBtwG4AbsBtAG1AbkBtAG5AbgBtQG2AboBtQG6AbkBtgG3AbsBtgG7AboBuwG4AbwBuwG8Ab8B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W/8xPk0AAEEApwC/sY8BAEEApgC2qIgBAEEApgCxpYUAAEEApQCuooL//0EApgCvo4P//0EApgC2qYgAAEUAqADAs5AHAEUApwC2qIgHAEUApQCxpIQAAEUApACvooT5/0UApQCtoIL5/0UApwC4qooAAEwAqQC9r44IAEwAqAC4qooJAEwApACtoYIAAEwAowCwpIT3/0wApACtoIL4/0wAqAC3qooAAFMAqAC+sI4GAFMApwC3qokGAFMApQCwo4QAAFMApACuooP6/1MApQCxpIX6/1MApwC0qIgAAFcApwDAspABAFcApgC2qYkBAFcApgCwo4QAAFcApQCuooP//1cApgCvooP//1cApgC2qokPAAAAEAAPABAAHwAAAAEAEQAAABEAEAABAAIAEgABABIAEQACAAMAEwACABMAEgADAAQAFAADABQAEwAEAAUAFQAEABUAFAAFAAYAFgAFABYAFQAGAAcAFwAGABcAFgAHAAgAGAAHABgAFwAIAAkAGQAIABkAGAAJAAoAGgAJABoAGQAKAAsAGwAKABsAGgALAAwAHAALABwAGwAMAA0AHQAMAB0AHAANAA4AHgANAB4AHQAOAA8AHwAOAB8AHgAfABAAIAAfACAALwAQABEAIQAQACEAIAARABIAIgARACIAIQASABMAIwASACMAIgATABQAJAATACQAIwAUABUAJQAUACUAJAAVABYAJgAVACYAJQAWABcAJwAWACcAJgAXABgAKAAXACgAJwAYABkAKQAYACkAKAAZABoAKgAZACoAKQAaABsAKwAaACsAKgAbABwALAAbACwAKwAcAB0ALQAcAC0ALAAdAB4ALgAdAC4ALQAeAB8ALwAeAC8ALgAvACAAMAAvADAAPwAgACEAMQAgADEAMAAhACIAMgAhADIAMQAiACMAMwAiADMAMgAjACQANAAjADQAMwAkACUANQAkADUANAAlACYANgAlADYANQAmACcANwAmADcANgAnACgAOAAnADgANwAoACkAOQAoADkAOAApACoAOgApADoAOQAqACsAOwAqADsAOgArACwAPAArADwAOwAsAC0APQAsAD0APAAtAC4APgAtAD4APQAuAC8APwAuAD8APgA/ADAAQAA/AEAATwAwADEAQQAwAEEAQAAxADIAQgAxAEIAQQAyADMAQwAyAEMAQgAzADQARAAzAEQAQwA0ADUARQA0AEUARAA1ADYARgA1AEYARQA2ADcARwA2AEcARgA3ADgASAA3AEgARwA4ADkASQA4AEkASAA5ADoASgA5AEoASQA6ADsASwA6AEsASgA7ADwATAA7AEwASwA8AD0ATQA8AE0ATAA9AD4ATgA9AE4ATQA+AD8ATwA+AE8ATgBPAEAAUABPAFAAXwBAAEEAUQBAAFEAUABBAEIAUgBBAFIAUQBCAEMAUwBCAFMAUgBDAEQAVABDAFQAUwBEAEUAVQBEAFUAVABFAEYAVgBFAFYAVQBGAEcAVwBGAFcAVgBHAEgAWABHAFgAVwBIAEkAWQBIAFkAWABJAEoAWgBJAFoAWQBKAEsAWwBKAFsAWgBLAEwAXABLAFwAWwBMAE0AXQBMAF0AXABNAE4AXgBNAF4AXQBOAE8AXwBOAF8AXgBfAFAAYABfAGAAbwBQAFEAYQBQAGEAYABRAFIAYgBRAGIAYQBSAFMAYwBSAGMAYgBTAFQAZABTAGQAYwBUAFUAZQBUAGUAZABVAFYAZgBVAGYAZQBWAFcAZwBWAGcAZgBXAFgAaABXAGgAZwBYAFkAaQBYAGkAaABZAFoAagBZAGoAaQBaAFsAawBaAGsAagBbAFwAbABbAGwAawBcAF0AbQBcAG0AbABdAF4AbgBdAG4AbQBeAF8AbwBeAG8AbgB5AHAAegB5AHoAgwBwAHEAewBwAHsAegBxAHIAfABxAHwAewByAHMAfQByAH0AfABzAHQAfgBzAH4AfQB0AHUAfwB0AH8AfgB1AHYAgAB1AIAAfwB2AHcAgQB2AIEAgAB3AHgAggB3AIIAgQB4AHkAgwB4AIMAggCDAHoAhACDAIQAjQB6AHsAhQB6AIUAhAB7AHwAhgB7AIYAhQB8AH0AhwB8AIcAhgB9AH4AiAB9AIgAhwB+AH8AiQB+AIkAiAB/AIAAigB/AIoAiQCAAIEAiwCAAIsAigCBAIIAjACBAIwAiwCCAIMAjQCCAI0AjACNAIQAjgCNAI4AlwCEAIUAjwCEAI8AjgCFAIYAkACFAJAAjwCGAIcAkQCGAJEAkACHAIgAkgCHAJIAkQCIAIkAkwCIAJMAkgCJAIoAlACJAJQAkwCKAIsAlQCKAJUAlACLAIwAlgCLAJYAlQCMAI0AlwCMAJcAlgCXAI4AmACXAJgAoQCOAI8AmQCOAJkAmACPAJAAmgCPAJoAmQCQAJEAmwCQAJsAmgCRAJIAnACRAJwAmwCSAJMAnQCSAJ0AnACTAJQAngCTAJ4AnQCUAJUAnwCUAJ8AngCVAJYAoACVAKAAnwCWAJcAoQCWAKEAoACrAKIArACrAKwAtQCiAKMArQCiAK0ArACjAKQArgCjAK4ArQCkAKUArwCkAK8ArgClAKYAsAClALAArwCmAKcAsQCmALEAsACnAKgAsgCnALIAsQCoAKkAswCoALMAsgCpAKoAtACpALQAswCqAKsAtQCqALUAtAC1AKwAtgC1ALYAvwCsAK0AtwCsALcAtgCtAK4AuACtALgAtwCuAK8AuQCuALkAuACvALAAugCvALoAuQCwALEAuwCwALsAugCxALIAvACxALwAuwCyALMAvQCyAL0AvACzALQAvgCzAL4AvQC0ALUAvwC0AL8AvgC/ALYAwAC/AMAAyQC2ALcAwQC2AMEAwAC3ALgAwgC3AMIAwQC4ALkAwwC4AMMAwgC5ALoAxAC5AMQAwwC6ALsAxQC6AMUAxAC7ALwAxgC7AMYAxQC8AL0AxwC8AMcAxgC9AL4AyAC9AMgAxwC+AL8AyQC+AMkAyADJAMAAygDJAMoA0wDAAMEAywDAAMsAygDBAMIAzADBAMwAywDCAMMAzQDCAM0AzADDAMQAzgDDAM4AzQDEAMUAzwDEAM8AzgDFAMYA0ADFANAAzwDGAMcA0QDGANEA0ADHAMgA0gDHANIA0QDIAMkA0wDIANMA0gDjANQA5ADjAOQA8wDUANUA5QDUAOUA5ADVANYA5gDVAOYA5QDWANcA5wDWAOcA5gDXANgA6ADXAOgA5wDYANkA6QDYAOkA6ADZANoA6gDZAOoA6QDaANsA6wDaAOsA6gDbANwA7ADbAOwA6wDcAN0A7QDcAO0A7ADdAN4A7gDdAO4A7QDeAN8A7wDeAO8A7gDfAOAA8ADfAPAA7wDgAOEA8QDgAPEA8ADhAOIA8gDhAPIA8QDiAOMA8wDiAPMA8gDzAOQA9ADzAPQAAwHkAOUA9QDkAPUA9ADlAOYA9gDlAPYA9QDmAOcA9wDmAPcA9gDnAOgA+ADnAPgA9wDoAOkA+QDoAPkA+ADpAOoA+gDpAPoA+QDqAOsA+wDqAPsA+gDrAOwA/ADrAPwA+wDsAO0A/QDsAP0A/ADtAO4A/gDtAP4A/QDuAO8A/wDuAP8A/gDvAPAAAAHvAAAB/wDwAPEAAQHwAAEBAAHxAPIAAgHxAAIBAQHyAPMAAwHyAAMBAgEDAfQABAEDAQQBEwH0APUABQH0AAUBBAH1APYABgH1AAYBBQH2APcABwH2AAcBBgH3APgACAH3AAgBBwH4APkACQH4AAkBCAH5APoACgH5AAoBCQH6APsACwH6AAsBCgH7APwADAH7AAwBCwH8AP0ADQH8AA0BDAH9AP4ADgH9AA4BDQH+AP8ADwH+AA8BDgH/AAABEAH/ABABDwEAAQEBEQEAAREBEAEBAQIBEgEBARIBEQECAQMBEwECARMBEgETAQQBFAETARQBIwEEAQUBFQEEARUBFAEFAQYBFgEFARYBFQEGAQcBFwEGARcBFgEHAQgBGAEHARgBFwEIAQkBGQEIARkBGAEJAQoBGgEJARoBGQEKAQsBGwEKARsBGgELAQwBHAELARwBGwEMAQ0BHQEMAR0BHAENAQ4BHgENAR4BHQEOAQ8BHwEOAR8BHgEPARABIAEPASABHwEQAREBIQEQASEBIAERARIBIgERASIBIQESARMBIwESASMBIgEjARQBJAEjASQBMwEUARUBJQEUASUBJAEVARYBJgEVASYBJQEWARcBJwEWAScBJgEXARgBKAEXASgBJwEYARkBKQEYASkBKAEZARoBKgEZASoBKQEaARsBKwEaASsBKgEbARwBLAEbASwBKwEcAR0BLQEcAS0BLAEdAR4BLgEdAS4BLQEeAR8BLwEeAS8BLgEfASABMAEfATABLwEgASEBMQEgATEBMAEhASIBMgEhATIBMQEiASMBMwEiATMBMgEzASQBNAEzATQBQwEkASUBNQEkATUBNAElASYBNgElATYBNQEmAScBNwEmATcBNgEnASgBOAEnATgBNwEoASkBOQEoATkBOAEpASoBOgEpAToBOQEqASsBOwEqATsBOgErASwBPAErATwBOwEsAS0BPQEsAT0BPAEtAS4BPgEtAT4BPQEuAS8BPwEuAT8BPgEvATABQAEvAUABPwEwATEBQQEwAUEBQAExATIBQgExAUIBQQEyATMBQwEyAUMBQgFDATQBRAFDAUQBUwE0ATUBRQE0AUUBRAE1ATYBRgE1AUYBRQE2ATcBRwE2AUcBRgE3ATgBSAE3AUgBRwE4ATkBSQE4AUkBSAE5AToBSgE5AUoBSQE6ATsBSwE6AUsBSgE7ATwBTAE7AUwBSwE8AT0BTQE8AU0BTAE9AT4BTgE9AU4BTQE+AT8BTwE+AU8BTgE/AUABUAE/AVABTwFAAUEBUQFAAVEBUAFBAUIBUgFBAVIBUQFCAUMBUwFCAVMBUgFYAVQBWQFYAVkBXQFUAVUBWgFUAVoBWQFVAVYBWwFVAVsBWgFWAVcBXAFWAVwBWwFXAVgBXQFXAV0BXAFdAVkBXgFdAV4BYgFZAVoBXwFZAV8BXgFaAVsBYAFaAWABXwFbAVwBYQFbAWEBYAFcAV0BYgFcAWIBYQFiAV4BYwFiAWMBZwFeAV8BZAFeAWQBYwFfAWABZQFfAWUBZAFgAWEBZgFgAWYBZQFhAWIBZwFhAWcBZgFnAWMBaAFnAWgBbAFjAWQBaQFjAWkBaAFkAWUBagFkAWoBaQFlAWYBawFlAWsBagFmAWcBbAFmAWwBawFYAVQBVQFVAVYBVwFVAVcBWAFoAWwBawFrAWoBaQFrAWkBaAFxAW0BcgFxAXIBdgFtAW4BcwFtAXMBcgFuAW8BdAFuAXQBcwFvAXABdQFvAXUBdAFwAXEBdgFwAXYBdQF2AXIBdwF2AXcBewFyAXMBeAFyAXgBdwFzAXQBeQFzAXkBeAF0AXUBegF0AXoBeQF1AXYBewF1AXsBegF7AXcBfAF7AXwBgAF3AXgBfQF3AX0BfAF4AXkBfgF4AX4BfQF5AXoBfwF5AX8BfgF6AXsBgAF6AYABfwGAAXwBgQGAAYEBhQF8AX0BggF8AYIBgQF9AX4BgwF9AYMBggF+AX8BhAF+AYQBgwF/AYABhQF/AYUBhAFtAW4BbwGBAYMBggFtAW8BcAGBAYQBgwFtAXABcQGBAYUBhAGKAYYBiwGKAYsBjwGGAYcBjAGGAYwBiwGHAYgBjQGHAY0BjAGIAYkBjgGIAY4BjQGJAYoBjwGJAY8BjgGPAYsBkAGPAZABlAGLAYwBkQGLAZEBkAGMAY0BkgGMAZIBkQGNAY4BkwGNAZMBkgGOAY8BlAGOAZQBkwGUAZABlQGUAZUBmQGQAZEBlgGQAZYBlQGRAZIBlwGRAZcBlgGSAZMBmAGSAZgBlwGTAZQBmQGTAZkBmAGZAZUBmgGZAZoBngGVAZYBmwGVAZsBmgGWAZcBnAGWAZwBmwGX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uwDu/7uQTJkAuwDw/7uQTJoAvwD1/76STaIAvwDy/76STqIAvwDs/7aMSpoAvwDq/6+GRpIAvwDs/7mOS5IAvwDy/76STZoAxAD2/7uPTKQAxADy/8CUTqQAxADr/7SKSZoAxADo/7CHSJAAxADr/7iNSpAAxADy/76STZoAygD0/7yQTKEAygDy/7+STaEAygDs/7eMSpoAygDq/66FRpMAygDs/7uPTJMAygDy/7yQTJoAzQDw/76STZsAzQDw/76STZsAzQDu/7eNSpoAzQDu/66GRpkAzQDu/7mOS5kAzQDw/76STQ8AAAAQAA8AEAAfAAAAAQARAAAAEQAQAAEAAgASAAEAEgARAAIAAwATAAIAEwASAAMABAAUAAMAFAATAAQABQAVAAQAFQAUAAUABgAWAAUAFgAVAAYABwAXAAYAFwAWAAcACAAYAAcAGAAXAAgACQAZAAgAGQAYAAkACgAaAAkAGgAZAAoACwAbAAoAGwAaAAsADAAcAAsAHAAbAAwADQAdAAwAHQAcAA0ADgAeAA0AHgAdAA4ADwAfAA4AHwAeAB8AEAAgAB8AIAAvABAAEQAhABAAIQAgABEAEgAiABEAIgAhABIAEwAjABIAIwAiABMAFAAkABMAJAAjABQAFQAlABQAJQAkABUAFgAmABUAJgAlABYAFwAnABYAJwAmABcAGAAoABcAKAAnABgAGQApABgAKQAoABkAGgAqABkAKgApABoAGwArABoAKwAqABsAHAAsABsALAArABwAHQAtABwALQAsAB0AHgAuAB0ALgAtAB4AHwAvAB4ALwAuAC8AIAAwAC8AMAA/ACAAIQAxACAAMQAwACEAIgAyACEAMgAxACIAIwAzACIAMwAyACMAJAA0ACMANAAzACQAJQA1ACQANQA0ACUAJgA2ACUANgA1ACYAJwA3ACYANwA2ACcAKAA4ACcAOAA3ACgAKQA5ACgAOQA4ACkAKgA6ACkAOgA5ACoAKwA7ACoAOwA6ACsALAA8ACsAPAA7ACwALQA9ACwAPQA8AC0ALgA+AC0APgA9AC4ALwA/AC4APwA+AD8AMABAAD8AQABPADAAMQBBADAAQQBAADEAMgBCADEAQgBBADIAMwBDADIAQwBCADMANABEADMARABDADQANQBFADQARQBEADUANgBGADUARgBFADYANwBHADYARwBGADcAOABIADcASABHADgAOQBJADgASQBIADkAOgBKADkASgBJADoAOwBLADoASwBKADsAPABMADsATABLADwAPQBNADwATQBMAD0APgBOAD0ATgBNAD4APwBPAD4ATwBOAE8AQABQAE8AUABfAEAAQQBRAEAAUQBQAEEAQgBSAEEAUgBRAEIAQwBTAEIAUwBSAEMARABUAEMAVABTAEQARQBVAEQAVQBUAEUARgBWAEUAVgBVAEYARwBXAEYAVwBWAEcASABYAEcAWABXAEgASQBZAEgAWQBYAEkASgBaAEkAWgBZAEoASwBbAEoAWwBaAEsATABcAEsAXABbAEwATQBdAEwAXQBcAE0ATgBeAE0AXgBdAE4ATwBfAE4AXwBeAF8AUABgAF8AYABvAFAAUQBhAFAAYQBgAFEAUgBiAFEAYgBhAFIAUwBjAFIAYwBiAFMAVABkAFMAZABjAFQAVQBlAFQAZQBkAFUAVgBmAFUAZgBlAFYAVwBnAFYAZwBmAFcAWABoAFcAaABnAFgAWQBpAFgAaQBoAFkAWgBqAFkAagBpAFoAWwBrAFoAawBqAFsAXABsAFsAbABrAFwAXQBtAFwAbQBsAF0AXgBuAF0AbgBtAF4AXwBvAF4AbwBuAG8AYABwAG8AcAB/AGAAYQBxAGAAcQBwAGEAYgByAGEAcgBxAGIAYwBzAGIAcwByAGMAZAB0AGMAdABzAGQAZQB1AGQAdQB0AGUAZgB2AGUAdgB1AGYAZwB3AGYAdwB2AGcAaAB4AGcAeAB3AGgAaQB5AGgAeQB4AGkAagB6AGkAegB5AGoAawB7AGoAewB6AGsAbAB8AGsAfAB7AGwAbQB9AGwAfQB8AG0AbgB+AG0AfgB9AG4AbwB/AG4AfwB+AI8AgACQAI8AkACfAIAAgQCRAIAAkQCQAIEAggCSAIEAkgCRAIIAgwCTAIIAkwCSAIMAhACUAIMAlACTAIQAhQCVAIQAlQCUAIUAhgCWAIUAlgCVAIYAhwCXAIYAlwCWAIcAiACYAIcAmACXAIgAiQCZAIgAmQCYAIkAigCaAIkAmgCZAIoAiwCbAIoAmwCaAIsAjACcAIsAnACbAIwAjQCdAIwAnQCcAI0AjgCeAI0AngCdAI4AjwCfAI4AnwCeAJ8AkACgAJ8AoACvAJAAkQChAJAAoQCgAJEAkgCiAJEAogChAJIAkwCjAJIAowCiAJMAlACkAJMApACjAJQAlQClAJQApQCkAJUAlgCmAJUApgClAJYAlwCnAJYApwCmAJcAmACoAJcAqACnAJgAmQCpAJgAqQCoAJkAmgCqAJkAqgCpAJoAmwCrAJoAqwCqAJsAnACsAJsArACrAJwAnQCtAJwArQCsAJ0AngCuAJ0ArgCtAJ4AnwCvAJ4ArwCuAK8AoACwAK8AsAC/AKAAoQCxAKAAsQCwAKEAogCyAKEAsgCxAKIAowCzAKIAswCyAKMApAC0AKMAtACzAKQApQC1AKQAtQC0AKUApgC2AKUAtgC1AKYApwC3AKYAtwC2AKcAqAC4AKcAuAC3AKgAqQC5AKgAuQC4AKkAqgC6AKkAugC5AKoAqwC7AKoAuwC6AKsArAC8AKsAvAC7AKwArQC9AKwAvQC8AK0ArgC+AK0AvgC9AK4ArwC/AK4AvwC+AL8AsADAAL8AwADPALAAsQDBALAAwQDAALEAsgDCALEAwgDBALIAswDDALIAwwDCALMAtADEALMAxADDALQAtQDFALQAxQDEALUAtgDGALUAxgDFALYAtwDHALYAxwDGALcAuADIALcAyADHALgAuQDJALgAyQDIALkAugDKALkAygDJALoAuwDLALoAywDKALsAvADMALsAzADLALwAvQDNALwAzQDMAL0AvgDOAL0AzgDNAL4AvwDPAL4AzwDOAM8AwADQAM8A0ADfAMAAwQDRAMAA0QDQAMEAwgDSAMEA0gDRAMIAwwDTAMIA0wDSAMMAxADUAMMA1ADTAMQAxQDVAMQA1QDUAMUAxgDWAMUA1gDVAMYAxwDXAMYA1wDWAMcAyADYAMcA2ADXAMgAyQDZAMgA2QDYAMkAygDaAMkA2gDZAMoAywDbAMoA2wDaAMsAzADcAMsA3ADbAMwAzQDdAMwA3QDcAM0AzgDeAM0A3gDdAM4AzwDfAM4A3wDeAN8A0ADgAN8A4ADvANAA0QDhANAA4QDgANEA0gDiANEA4gDhANIA0wDjANIA4wDiANMA1ADkANMA5ADjANQA1QDlANQA5QDkANUA1gDmANUA5gDlANYA1wDnANYA5wDmANcA2ADoANcA6ADnANgA2QDpANgA6QDoANkA2gDqANkA6gDpANoA2wDrANoA6wDqANsA3ADsANsA7ADrANwA3QDtANwA7QDsAN0A3gDuAN0A7gDtAN4A3wDvAN4A7wDuAO8A4ADwAO8A8AD/AOAA4QDxAOAA8QDwAOEA4gDyAOEA8gDxAOIA4wDzAOIA8wDyAOMA5AD0AOMA9ADzAOQA5QD1AOQA9QD0AOUA5gD2AOUA9gD1AOYA5wD3AOYA9wD2AOcA6AD4AOcA+AD3AOgA6QD5AOgA+QD4AOkA6gD6AOkA+gD5AOoA6wD7AOoA+wD6AOsA7AD8AOsA/AD7AOwA7QD9AOwA/QD8AO0A7gD+AO0A/gD9AO4A7wD/AO4A/wD+AAQBAAEFAQQBBQEJAQABAQEGAQABBgEFAQEBAgEHAQEBBwEGAQIBAwEIAQIBCAEHAQMBBAEJAQMBCQEIAQkBBQEKAQkBCgEOAQUBBgELAQUBCwEKAQYBBwEMAQYBDAELAQcBCAENAQcBDQEMAQgBCQEOAQgBDgENAQ4BCgEPAQ4BDwETAQoBCwEQAQoBEAEPAQsBDAERAQsBEQEQAQwBDQESAQwBEgERAQ0BDgETAQ0BEwESARMBDwEUARMBFAEYAQ8BEAEVAQ8BFQEUARABEQEWARABFgEVAREBEgEXAREBFwEWARIBEwEYARIBGAEXAQQBAAEBAQEBAgEDAQEBAwEEARQBGAEXARcBFgEVARcBFQEUAR0BGQEeAR0BHgEiARkBGgEfARkBHwEeARoBGwEgARoBIAEfARsBHAEhARsBIQEgARwBHQEiARwBIgEhASIBHgEjASIBIwEnAR4BHwEkAR4BJAEjAR8BIAElAR8BJQEkASABIQEmASABJgElASEBIgEnASEBJwEmAScBIwEoAScBKAEsASMBJAEpASMBKQEoASQBJQEqASQBKgEpASUBJgErASUBKwEqASYBJwEsASYBLAErASwBKAEtASwBLQExASgBKQEuASgBLgEtASkBKgEvASkBLwEuASoBKwEwASoBMAEvASsBLAExASsBMQEwAR0BGQEaARoBGwEcARoBHAEdAS0BMQEwATABLwEuATABLgEtATYBMgE3ATYBNwE7ATIBMwE4ATIBOAE3ATMBNAE5ATMBOQE4ATQBNQE6ATQBOgE5ATUBNgE7ATUBOwE6ATsBNwE8ATsBPAFAATcBOAE9ATcBPQE8ATgBOQE+ATgBPgE9ATkBOgE/ATkBPwE+AToBOwFAAToBQAE/AUABPAFBAUABQQFFATwBPQFCATwBQgFBAT0BPgFDAT0BQwFCAT4BPwFEAT4BRAFDAT8BQAFFAT8BRQFEAUUBQQFGAUUBRgFKAUEBQgFHAUEBRwFGAUIBQwFIAUIBSAFHAUMBRAFJAUMBSQFIAUQBRQFKAUQBSgFJATYBMgEzATMBNAE1ATMBNQE2AUYBSgFJAUkBSAFHAUkBRwFGAU8BSwFQAU8BUAFUAUsBTAFRAUsBUQFQAUwBTQFSAUwBUgFRAU0BTgFTAU0BUwFSAU4BTwFUAU4BVAFTAVQBUAFVAVQBVQFZAVABUQFWAVABVgFVAVEBUgFXAVEBVwFWAVIBUwFYAVIBWAFXAVMBVAFZAVMBWQFYAVkBVQFaAVkBWgFeAVUBVgFbAVUBWwFaAVYBVwFcAVYBXAFbAVcBWAFdAVcBXQFcAVgBWQFeAVgBXgFdAV4BWgFfAV4BXwFjAVoBWwFgAVoBYAFfAVsBXAFhAVsBYQFgAVwBXQFiAVwBYgFhAV0BXgFjAV0BYwFiAU8BSwFMAUwBTQFOAUwBTgFPAV8BYwFiAWIBYQFgAWIBYAFfAWkBZAFqAWkBagFvAWQBZQFrAWQBawFqAWUBZgFsAWUBbAFrAWYBZwFtAWYBbQFsAWcBaAFuAWcBbgFtAWgBaQFvAWgBbwFuAW8BagFwAW8BcAF1AWoBawFxAWoBcQFwAWsBbAFyAWsBcgFxAWwBbQFzAWwBcwFyAW0BbgF0AW0BdAFzAW4BbwF1AW4BdQF0AXUBcAF2AXUBdgF7AXABcQF3AXABdwF2AXEBcgF4AXEBeAF3AXIBcwF5AXIBeQF4AXMBdAF6AXMBegF5AXQBdQF7AXQBewF6AXsBdgF8AXsBfAGBAXYBdwF9AXYBfQF8AXcBeAF+AXcBfgF9AXgBeQF/AXgBfwF+AXkBegGAAXkBgAF/AXoBewGBAXoBgQGAAYcBggGIAYcBiAGNAYIBgwGJAYIBiQGIAYMBhAGKAYMBigGJAYQBhQGLAYQBiwGKAYUBhgGMAYUBjAGLAYYBhwGNAYYBjQGMAY0BiAGOAY0BjgGTAYgBiQGPAYgBjwGOAYkBigGQAYkBkAGPAYoBiwGRAYoBkQGQAYsBjAGSAYsBkgGRAYwBjQGTAYwBkwGSAZMBjgGUAZMBlAGZAY4BjwGVAY4BlQGUAY8BkAGWAY8BlgGVAZABkQGXAZAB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ACYAFQAmACUAFgAXACcAFgAnACYAFwAYACgAFwAoACcAGAAZACkAGAApACgAGQAaACoAGQAqACkAGgAbACsAGgArACoAGwAcACwAGwAsACsAHAAdAC0AHAAtACwAHQAeAC4AHQAuAC0AHgAfAC8AHgAvAC4ALwAgADAALwAwAD8AIAAhADEAIAAxADAAIQAiADIAIQAyADEAIgAjADMAIgAzADIAIwAkADQAIwA0ADMAJAAlADUAJAA1ADQAJQAmADYAJQA2ADUAJgAnADcAJgA3ADYAJwAoADgAJwA4ADcAKAApADkAKAA5ADgAKQAqADoAKQA6ADkAKgArADsAKgA7ADoAKwAsADwAKwA8ADsALAAtAD0ALAA9ADwALQAuAD4ALQA+AD0ALgAvAD8ALgA/AD4APwAwAEAAPwBAAE8AMAAxAEEAMABBAEAAMQAyAEIAMQBCAEEAMgAzAEMAMgBDAEIAMwA0AEQAMwBEAEMANAA1AEUANABFAEQANQA2AEYANQBGAEUANgA3AEcANgBHAEYANwA4AEgANwBIAEcAOAA5AEkAOABJAEgAOQA6AEoAOQBKAEkAOgA7AEsAOgBLAEoAOwA8AEwAOwBMAEsAPAA9AE0APABNAEwAPQA+AE4APQBOAE0APgA/AE8APgBPAE4ATwBAAFAATwBQAF8AQABBAFEAQABRAFAAQQBCAFIAQQBSAFEAQgBDAFMAQgBTAFIAQwBEAFQAQwBUAFMARABFAFUARABVAFQARQBGAFYARQBWAFUARgBHAFcARgBXAFYARwBIAFgARwBYAFcASABJAFkASABZAFgASQBKAFoASQBaAFkASgBLAFsASgBbAFoASwBMAFwASwBcAFsATABNAF0ATABdAFwATQBOAF4ATQBeAF0ATgBPAF8ATgBfAF4AXwBQAGAAXwBgAG8AUABRAGEAUABhAGAAUQBSAGIAUQBiAGEAUgBTAGMAUgBjAGIAUwBUAGQAUwBkAGMAVABVAGUAVABlAGQAVQBWAGYAVQBmAGUAVgBXAGcAVgBnAGYAVwBYAGgAVwBoAGcAWABZAGkAWABpAGgAWQBaAGoAWQBqAGkAWgBbAGsAWgBrAGoAWwBcAGwAWwBsAGsAXABdAG0AXABtAGwAXQBeAG4AXQBuAG0AXgBfAG8AXgBvAG4AbwBgAHAAbwBwAH8AYABhAHEAYABxAHAAYQBiAHIAYQByAHEAYgBjAHMAYgBzAHIAYwBkAHQAYwB0AHMAZABlAHUAZAB1AHQAZQBmAHYAZQB2AHUAZgBnAHcAZgB3AHYAZwBoAHgAZwB4AHcAaABpAHkAaAB5AHgAaQBqAHoAaQB6AHkAagBrAHsAagB7AHoAawBsAHwAawB8AHsAbABtAH0AbAB9AHwAbQBuAH4AbQB+AH0AbgBvAH8AbgB/AH4AjwCAAJAAjwCQAJ8AgACBAJEAgACRAJAAgQCCAJIAgQCSAJEAggCDAJMAggCTAJIAgwCEAJQAgwCUAJMAhACFAJUAhACVAJQAhQCGAJYAhQCWAJUAhgCHAJcAhgCXAJYAhwCIAJgAhwCYAJcAiACJAJkAiACZAJgAiQCKAJoAiQCaAJkAigCLAJsAigCbAJoAiwCMAJwAiwCcAJsAjACNAJ0AjACdAJwAjQCOAJ4AjQCeAJ0AjgCPAJ8AjgCfAJ4AnwCQAKAAnwCgAK8AkACRAKEAkAChAKAAkQCSAKIAkQCiAKEAkgCTAKMAkgCjAKIAkwCUAKQAkwCkAKMAlACVAKUAlAClAKQAlQCWAKYAlQCmAKUAlgCXAKcAlgCnAKYAlwCYAKgAlwCoAKcAmACZAKkAmACpAKgAmQCaAKoAmQCqAKkAmgCbAKsAmgCrAKoAmwCcAKwAmwCsAKsAnACdAK0AnACtAKwAnQCeAK4AnQCuAK0AngCfAK8AngCvAK4ArwCgALAArwCwAL8AoAChALEAoACxALAAoQCiALIAoQCyALEAogCjALMAogCzALIAowCkALQAowC0ALMApAClALUApAC1ALQApQCmALYApQC2ALUApgCnALcApgC3ALYApwCoALgApwC4ALcAqACpALkAqAC5ALgAqQCqALoAqQC6ALkAqgCrALsAqgC7ALoAqwCsALwAqwC8ALsArACtAL0ArAC9ALwArQCuAL4ArQC+AL0ArgCvAL8ArgC/AL4AvwCwAMAAvwDAAM8AsACxAMEAsADBAMAAsQCyAMIAsQDCAMEAsgCzAMMAsgDDAMIAswC0AMQAswDEAMMAtAC1AMUAtADFAMQAtQC2AMYAtQDGAMUAtgC3AMcAtgDHAMYAtwC4AMgAtwDIAMcAuAC5AMkAuADJAMgAuQC6AMoAuQDKAMkAugC7AMsAugDLAMoAuwC8AMwAuwDMAMsAvAC9AM0AvADNAMwAvQC+AM4AvQDOAM0AvgC/AM8AvgDPAM4AzwDAANAAzwDQAN8AwADBANEAwADRANAAwQDCANIAwQDSANEAwgDDANMAwgDTANIAwwDEANQAwwDUANMAxADFANUAxADVANQAxQDGANYAxQDWANUAxgDHANcAxgDXANYAxwDIANgAxwDYANcAyADJANkAyADZANgAyQDKANoAyQDaANkAygDLANsAygDbANoAywDMANwAywDcANsAzADNAN0AzADdANwAzQDOAN4AzQDeAN0AzgDPAN8AzgDfAN4A3wDQAOAA3wDgAO8A0ADRAOEA0ADhAOAA0QDSAOIA0QDiAOEA0gDTAOMA0gDjAOIA0wDUAOQA0wDkAOMA1ADVAOUA1ADlAOQA1QDWAOYA1QDmAOUA1gDXAOcA1gDnAOYA1wDYAOgA1wDoAOcA2ADZAOkA2ADpAOgA2QDaAOoA2QDqAOkA2gDbAOsA2gDrAOoA2wDcAOwA2wDsAOsA3ADdAO0A3ADtAOwA3QDeAO4A3QDuAO0A3gDfAO8A3gDvAO4A7wDgAPAA7wDwAP8A4ADhAPEA4ADxAPAA4QDiAPIA4QDyAPEA4gDjAPMA4gDzAPIA4wDkAPQA4wD0APMA5ADlAPUA5AD1APQA5QDmAPYA5QD2APUA5gDnAPcA5gD3APYA5wDoAPgA5wD4APcA6ADpAPkA6AD5APgA6QDqAPoA6QD6APkA6gDrAPsA6gD7APoA6wDsAPwA6wD8APsA7ADtAP0A7AD9APwA7QDuAP4A7QD+AP0A7gDvAP8A7gD/AP4ABAEAAQUBBAEFAQkBAAEBAQYBAAEGAQUBAQECAQcBAQEHAQYBAgEDAQgBAgEIAQcBAwEEAQkBAwEJAQgBCQEFAQoBCQEKAQ4BBQEGAQsBBQELAQoBBgEHAQwBBgEMAQsBBwEIAQ0BBwENAQwBCAEJAQ4BCAEOAQ0BDgEKAQ8BDgEPARMBCgELARABCgEQAQ8BCwEMAREBCwERARABDAENARIBDAESAREBDQEOARMBDQETARIBEwEPARQBEwEUARgBDwEQARUBDwEVARQBEAERARYBEAEWARUBEQESARcBEQEXARYBEgETARgBEgEYARcBGAEUARkBGAEZAR0BFAEVARoBFAEaARkBFQEWARsBFQEbARoBFgEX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ejp+/8AAKgDCgz+R/8IAUAC1ezqw/8QAcAC7fzzW/8UAgwDKiUEAAOYARwDdtWQWAOYARADyx20qAOYAOQDmvWg6AOUAKQDZsmJEAOQAFgDuw2tIAOQA///btGNEAOQA6P/Url86AOQA1f/tw2sqAOUAxf/KplsWAOUAuv/ZsmIAAOUAt//guGXq/+UAuv/QrF7W/+QAxf/Url/G/+QA1f/swmq8/+QA6P/NqF24/+QA///uxGu8/+UAFgDmvmjG/+UAKQDas2PW/+UAOQDuxGvq/+YARADtw2sAAPcAJQBhNiULAPcAIwByQCwWAPcAHQBkOCYeAPcAFQBnOigkAPcACgBrPCkmAPcA//9iNyYkAPcA9P9iNyUeAPcA6f9qOykWAPcA4f9cMyMLAPcA2/9jNyYAAPcA2f9oOij1//cA2/9cMyPq//cA4f9nOiji//cA6f9mOSfc//cA9P9hNiXa//cA//9pOyjc//cACgBqPCji//cAFQBgNSXq//cAHQBzQCz1//cAIwBnOigAAAcBAABnOicAAAcBAABwPioBAAcBAABnOSgBAAcBAABlOScBAAcB//9vPioBAAcB//9bMyMBAAcB//9nOigBAAcB/v9mOCcBAAcB/v9fNCQAAAcB/v9iNyUAAAcB/v9pOygAAAcB/v9aMiP//wcB/v9pOij//wcB/v9kOCb//wcB//9gNSX//wcB//9tPSr//wcB//9nOij//wcBAABlOCb//wcBAABwPyoAAAcBAABpOij///sAIADQq14CAPsAIAChhEn//+oARADQq14CAOoARAChhEkAAMgAigDQq14DAMgAigChhEkCAKkAzADQq14GAKkAzAChhEkFAI4ACwHQq14IAI4ACwGhhEkIAIAAPQHQq14LAIAAPQGhhEkJAH4AUQHQq14MAH8AUQGhhEkNAPsAHgDQq14QAPsAHAChhEkdAOoAPgDQq14gAOoAPAChhEk7AMgAfADQq14+AMgAewChhElZAKgAtwDQq15cAKgAtQChhEl1AIsA7wDQq154AIsA7QChhEmMAHwAGgHQq16PAHwAGQGhhEmVAHoALAHQq16YAHoAKgGhhEkZAPsAFQDQq14bAPoAEwChhEk1AOkAKwDQq143AOkAKQChhElrAMQAVQDQq15tAMQAUwChhEmeAKAAfQDQq16gAKAAegCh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ABoAJgAZACYAJQAaABsAJwAaACcAJgAbABwAKAAbACgAJwAcAB0AKQAcACkAKAAdAB4AKgAdACoAKQAeAB8AKwAeACsAKgAfACAALAAfACwAKwAgACEALQAgAC0ALAAhACIALgAhAC4ALQAiACMALwAiAC8ALgAvACQAMAAvADAAOwAkACUAMQAkADEAMAAlACYAMgAlADIAMQAmACcAMwAmADMAMgAnACgANAAnADQAMwAoACkANQAoADUANAApACoANgApADYANQAqACsANwAqADcANgArACwAOAArADgANwAsAC0AOQAsADkAOAAtAC4AOgAtADoAOQAuAC8AOwAuADsAOgBPADwAUABPAFAAYwA8AD0AUQA8AFEAUAA9AD4AUgA9AFIAUQA+AD8AUwA+AFMAUgA/AEAAVAA/AFQAUwBAAEEAVQBAAFUAVABBAEIAVgBBAFYAVQBCAEMAVwBCAFcAVgBDAEQAWABDAFgAVwBEAEUAWQBEAFkAWABFAEYAWgBFAFoAWQBGAEcAWwBGAFsAWgBHAEgAXABHAFwAWwBIAEkAXQBIAF0AXABJAEoAXgBJAF4AXQBKAEsAXwBKAF8AXgBLAEwAYABLAGAAXwBMAE0AYQBMAGEAYABNAE4AYgBNAGIAYQBOAE8AYwBOAGMAYgBjAFAAZABjAGQAdwBQAFEAZQBQAGUAZABRAFIAZgBRAGYAZQBSAFMAZwBSAGcAZgBTAFQAaABTAGgAZwBUAFUAaQBUAGkAaABVAFYAagBVAGoAaQBWAFcAawBWAGsAagBXAFgAbABXAGwAawBYAFkAbQBYAG0AbABZAFoAbgBZAG4AbQBaAFsAbwBaAG8AbgBbAFwAcABbAHAAbwBcAF0AcQBcAHEAcABdAF4AcgBdAHIAcQBeAF8AcwBeAHMAcgBfAGAAdABfAHQAcwBgAGEAdQBgAHUAdABhAGIAdgBhAHYAdQBiAGMAdwBiAHcAdgB3AGQAeAB3AHgAiwBkAGUAeQBkAHkAeABlAGYAegBlAHoAeQBmAGcAewBmAHsAegBnAGgAfABnAHwAewBoAGkAfQBoAH0AfABpAGoAfgBpAH4AfQBqAGsAfwBqAH8AfgBrAGwAgABrAIAAfwBsAG0AgQBsAIEAgABtAG4AggBtAIIAgQBuAG8AgwBuAIMAggBvAHAAhABvAIQAgwBwAHEAhQBwAIUAhABxAHIAhgBxAIYAhQByAHMAhwByAIcAhgBzAHQAiABzAIgAhwB0AHUAiQB0AIkAiAB1AHYAigB1AIoAiQB2AHcAiwB2AIsAigCLAHgAjACLAIwAnwB4AHkAjQB4AI0AjAB5AHoAjgB5AI4AjQB6AHsAjwB6AI8AjgB7AHwAkAB7AJAAjwB8AH0AkQB8AJEAkAB9AH4AkgB9AJIAkQB+AH8AkwB+AJMAkgB/AIAAlAB/AJQAkwCAAIEAlQCAAJUAlACBAIIAlgCBAJYAlQCCAIMAlwCCAJcAlgCDAIQAmACDAJgAlwCEAIUAmQCEAJkAmACFAIYAmgCFAJoAmQCGAIcAmwCGAJsAmgCHAIgAnACHAJwAmwCIAIkAnQCIAJ0AnACJAIoAngCJAJ4AnQCKAIsAnwCKAJ8AngCfAIwAoACfAKAAswCMAI0AoQCMAKEAoACNAI4AogCNAKIAoQCOAI8AowCOAKMAogCPAJAApACPAKQAowCQAJEApQCQAKUApACRAJIApgCRAKYApQCSAJMApwCSAKcApgCTAJQAqACTAKgApwCUAJUAqQCUAKkAqACVAJYAqgCVAKoAqQCWAJcAqwCWAKsAqgCXAJgArACXAKwAqwCYAJkArQCYAK0ArACZAJoArgCZAK4ArQCaAJsArwCaAK8ArgCbAJwAsACbALAArwCcAJ0AsQCcALEAsACdAJ4AsgCdALIAsQCeAJ8AswCeALMAsgCzAKAAtACzALQAxwCgAKEAtQCgALUAtAChAKIAtgChALYAtQCiAKMAtwCiALcAtgCjAKQAuACjALgAtwCkAKUAuQCkALkAuAClAKYAugClALoAuQCmAKcAuwCmALsAugCnAKgAvACnALwAuwCoAKkAvQCoAL0AvACpAKoAvgCpAL4AvQCqAKsAvwCqAL8AvgCrAKwAwACrAMAAvwCsAK0AwQCsAMEAwACtAK4AwgCtAMIAwQCuAK8AwwCuAMMAwgCvALAAxACvAMQAwwCwALEAxQCwAMUAxACxALIAxgCxAMYAxQCyALMAxwCyAMcAxgDHALQAyADHAMgA2wC0ALUAyQC0AMkAyAC1ALYAygC1AMoAyQC2ALcAywC2AMsAygC3ALgAzAC3AMwAywC4ALkAzQC4AM0AzAC5ALoAzgC5AM4AzQC6ALsAzwC6AM8AzgC7ALwA0AC7ANAAzwC8AL0A0QC8ANEA0AC9AL4A0gC9ANIA0QC+AL8A0wC+ANMA0gC/AMAA1AC/ANQA0wDAAMEA1QDAANUA1ADBAMIA1gDBANYA1QDCAMMA1wDCANcA1gDDAMQA2ADDANgA1wDEAMUA2QDEANkA2ADFAMYA2gDFANoA2QDGAMcA2wDGANsA2gDbAMgA3ADbANwA7wDIAMkA3QDIAN0A3ADJAMoA3gDJAN4A3QDKAMsA3wDKAN8A3gDLAMwA4ADLAOAA3wDMAM0A4QDMAOEA4ADNAM4A4gDNAOIA4QDOAM8A4wDOAOMA4gDPANAA5ADPAOQA4wDQANEA5QDQAOUA5ADRANIA5gDRAOYA5QDSANMA5wDSAOcA5gDTANQA6ADTAOgA5wDUANUA6QDUAOkA6ADVANYA6gDVAOoA6QDWANcA6wDWAOsA6gDXANgA7ADXAOwA6wDYANkA7QDYAO0A7ADZANoA7gDZAO4A7QDaANsA7wDaAO8A7gDvANwA8ADvAPAAAwHcAN0A8QDcAPEA8ADdAN4A8gDdAPIA8QDeAN8A8wDeAPMA8gDfAOAA9ADfAPQA8wDgAOEA9QDgAPUA9ADhAOIA9gDhAPYA9QDiAOMA9wDiAPcA9gDjAOQA+ADjAPgA9wDkAOUA+QDkAPkA+ADlAOYA+gDlAPoA+QDmAOcA+wDmAPsA+gDnAOgA/ADnAPwA+wDoAOkA/QDoAP0A/ADpAOoA/gDpAP4A/QDqAOsA/wDqAP8A/gDrAOwAAAHrAAAB/wDsAO0AAQHsAAEBAAHtAO4AAgHtAAIBAQHuAO8AAwHuAAMBAgEDAfAABAEDAQQBFwHwAPEABQHwAAUBBAHxAPIABgHxAAYBBQHyAPMABwHyAAcBBgHzAPQACAHzAAgBBwH0APUACQH0AAkBCAH1APYACgH1AAoBCQH2APcACwH2AAsBCgH3APgADAH3AAwBCwH4APkADQH4AA0BDAH5APoADgH5AA4BDQH6APsADwH6AA8BDgH7APwAEAH7ABABDwH8AP0AEQH8ABEBEAH9AP4AEgH9ABIBEQH+AP8AEwH+ABMBEgH/AAABFAH/ABQBEwEAAQEBFQEAARUBFAEBAQIBFgEBARYBFQECAQMBFwECARcBFgEXAQQBGAEXARgBKwEEAQUBGQEEARkBGAEFAQYBGgEFARoBGQEGAQcBGwEGARsBGgEHAQgBHAEHARwBGwEIAQkBHQEIAR0BHAEJAQoBHgEJAR4BHQEKAQsBHwEKAR8BHgELAQwBIAELASABHwEMAQ0BIQEMASEBIAENAQ4BIgENASIBIQEOAQ8BIwEOASMBIgEPARABJAEPASQBIwEQAREBJQEQASUBJAERARIBJgERASYBJQESARMBJwESAScBJgETARQBKAETASgBJwEUARUBKQEUASkBKAEVARYBKgEVASoBKQEWARcBKwEWASsBKgErARgBLAErASwBPwEYARkBLQEYAS0BLAEZARoBLgEZAS4BLQEaARsBLwEaAS8BLgEbARwBMAEbATABLwEcAR0BMQEcATEBMAEdAR4BMgEdATIBMQEeAR8BMwEeATMBMgEfASABNAEfATQBMwEgASEBNQEgATUBNAEhASIBNgEhATYBNQEiASMBNwEiATcBNgEjASQBOAEjATgBNwEkASUBOQEkATkBOAElASYBOgElAToBOQEmAScBOwEmATsBOgEnASgBPAEnATwBOwEoASkBPQEoAT0BPAEpASoBPgEpAT4BPQEqASsBPwEqAT8BPgE/ASwBQAE/AUABUwEsAS0BQQEsAUEBQAEtAS4BQgEtAUIBQQEuAS8BQwEuAUMBQgEvATABRAEvAUQBQwEwATEBRQEwAUUBRAExATIBRgExAUYBRQEyATMBRwEyAUcBRgEzATQBSAEzAUgBRwE0ATUBSQE0AUkBSAE1ATYBSgE1AUoBSQE2ATcBSwE2AUsBSgE3ATgBTAE3AUwBSwE4ATkBTQE4AU0BTAE5AToBTgE5AU4BTQE6ATsBTwE6AU8BTgE7ATwBUAE7AVABTwE8AT0BUQE8AVEBUAE9AT4BUgE9AVIBUQE+AT8BUwE+AVMBUgFTAUABVAFTAVQBZwFAAUEBVQFAAVUBVAFBAUIBVgFBAVYBVQFCAUMBVwFCAVcBVgFDAUQBWAFDAVgBVwFEAUUBWQFEAVkBWAFFAUYBWgFFAVoBWQFGAUcBWwFGAVsBWgFHAUgBXAFHAVwBWwFIAUkBXQFIAV0BXAFJAUoBXgFJAV4BXQFKAUsBXwFKAV8BXgFLAUwBYAFLAWABXwFMAU0BYQFMAWEBYAFNAU4BYgFNAWIBYQFOAU8BYwFOAWMBYgFPAVABZAFPAWQBYwFQAVEBZQFQAWUBZAFRAVIBZgFRAWYBZQFSAVMBZwFSAWcBZgFnAVQBaAFnAWgBewFUAVUBaQFUAWkBaAFVAVYBagFVAWoBaQFWAVcBawFWAWsBagFXAVgBbAFXAWwBawFYAVkBbQFYAW0BbAFZAVoBbgFZAW4BbQFaAVsBbwFaAW8BbgFbAVwBcAFbAXABbwFcAV0BcQFcAXEBcAFdAV4BcgFdAXIBcQFeAV8BcwFeAXMBcgFfAWABdAFfAXQBcwFgAWEBdQFgAXUBdAFhAWIBdgFhAXYBdQFiAWMBdwFiAXcBdgFjAWQBeAFjAXgBdwFkAWUBeQFkAXkBeAFlAWYBegFlAXoBeQFmAWcBewFmAXsBegF7AWgBfAF7AXwBjwFoAWkBfQFoAX0BfAFpAWoBfgFpAX4BfQFqAWsBfwFqAX8BfgFrAWwBgAFrAYABfwFsAW0BgQFsAYEBgAFtAW4BggFtAYIBgQFuAW8BgwFuAYMBggFvAXABhAFvAYQBgwFwAXEBhQFwAYUBhAFxAXIBhgFxAYYBhQFyAXMBhwFyAYcBhgFzAXQBiAFzAYgBhwF0AXUBiQF0AYkBiAF1AXYBigF1AYoBiQF2AXcBiwF2AYsBigF3AXgBjAF3AYwBiwF4AXkBjQF4AY0BjAF5AXoBjgF5AY4BjQF6AXsBjwF6AY8BjgGPAXwBkAGPAZABowF8AX0BkQF8AZEBkAF9AX4BkgF9AZIBkQF+AX8BkwF+AZMBkgF/AYABlAF/AZQBkwGAAYEBlQGAAZUBlAGBAYIBlgGBAZYBlQGCAYMBlwGCAZcBlgGDAYQBmAGDAZgBlwGEAYUBmQGEAZkBmAGFAYYBmgGFAZoBmQGGAYcBmwGGAZsBmgGHAYgBnAGHAZwBmwGIAYkBnQGIAZ0BnAGJAYoBngGJAZ4BnQGKAYsBnwGKAZ8BngGLAYwBoAGLAaABnwGMAY0BoQGMAaEBoAGNAY4BogGNAaIBoQGOAY8BowGOAaMBogGkAaUBpwGkAacBpgGmAacBqQGmAakBqAGoAakBqwGoAasBqgGqAasBrQGqAa0BrAGsAa0BrwGsAa8BrgGuAa8BsQGuAbEBsAGyAbMBtQGyAbUBtAG0AbUBtwG0AbcBtgG2AbcBuQG2AbkBuAG4AbkBuwG4AbsBugG6AbsBvQG6Ab0BvAG8Ab0BvwG8Ab8BvgHAAcEBwwHAAcMBwgHCAcMBxQHCAcUBxAHEAcUBxwHEAccBxgHGAccByQHGAckByAHIAckBywHIAcsBygHKAcsBzQHKAc0BzAHOAc8B0QHOAdEB0AHQAdEB0wHQAdMB0gHSAdMB1QHSAdUB1AHUAdUB1wHUAdcB1gHWAdcB2QHWAdkB2AHYAdkB2wHYAdsB2gHcAd0B3wHcAd8B3gHeAd8B4QHeAeEB4AHgAeEB4wHgAeMB4gHiAeMB5QHiAeUB5AHkAeUB5wHkAecB5gHmAecB6QHmAekB6AHqAesB7QHqAe0B7AHsAe0B7wHsAe8B7gHuAe8B8QHuAfEB8AHwAfEB8wHwAfMB8gHyAfMB9QHyAfUB9AH0AfUB9wH0AfcB9gH4AfkB+wH4AfsB+gH6AfsB/QH6Af0B/AH8Af0B/wH8Af8B/gH+Af8BAQL+AQECAAIAAgECAwIAAgMCAgICAgMCBQICAgUCBAIGAgcCCQIGAgkCCAIIAgkCCwIIAgsCCgIKAgsCDQIKAg0CDAIMAg0CDwIMAg8CDgIOAg8CEQIOAhECEAIQAhECEwIQAhMCEgIUAhUCFwIUAhcCFgIWAhcCGQIWAhkCGAIYAhkCGwIYAhsCGgIaAhsCHQIaAh0CHAIcAh0CHwIcAh8CHgIeAh8CIQIeAiECIAIiAiMCJQIiAiUCJAIkAiUCJwIkAicCJgImAicCKQImAikCKAIoAikCKwIoAisCKgIqAisCLQIqAi0CLAIsAi0CLwIsAi8CLgIwAjECMwIwAjMCMgIyAjMCNQIyAjUCNAI0AjUCNwI0AjcCNgI2AjcCOQI2AjkCOAI4AjkCOwI4AjsCOgI6AjsCPQI6Aj0CPAI+Aj8CQQI+AkECQAJAAkECQwJAAkMCQgJCAkMCRQJCAkUCRAJEAkUCRwJEAkcCRgJGAkcCSQJGAkkCSAJIAkkCSwJIAksCSgJMAk0CTwJMAk8CTgJOAk8CUQJOAlECUAJQAlECUwJQAlMCUgJSAlMCVQJSAlUCVAJUAlUCVwJUAlcCVgJWAlcCWQJWAlkCWAJaAlsCXQJaAl0CXAJcAl0CXwJcAl8CXgJeAl8CYQJeAmECYAJgAmECYwJgAmMCYgJiAmMCZQJiAmUCZAJkAmUCZwJkAmcCZgJxAmgCcgJxAnICewJoAmkCcwJoAnMCcgJpAmoCdAJpAnQCcwJqAmsCdQJqAnUCdAJrAmwCdgJrAnYCdQJsAm0CdwJsAncCdgJtAm4CeAJtAngCdwJuAm8CeQJuAnkCeAJvAnACegJvAnoCeQJwAnECewJwAnsCegJ7AnICfAJ7AnwChQJyAnMCfQJyAn0CfAJzAnQCfgJzAn4CfQJ0AnUCfwJ0An8CfgJ1AnYCgAJ1AoACfwJ2AncCgQJ2AoECgAJ3AngCggJ3AoICgQJ4AnkCgwJ4AoMCggJ5AnoChAJ5AoQCgwJ6AnsChQJ6AoUChAKFAnwChgKFAoYCjwJ8An0ChwJ8AocChgJ9An4CiAJ9AogChwJ+An8CiQJ+AokCiAJ/AoACigJ/AooCiQKAAoECiwKAAosCigKBAoICjAKBAowCiwKCAoMCjQKCAo0CjAKDAoQCjgKDAo4CjQKEAoUCjwKEAo8CjgKTApAClAKTApQClwKQApEClQKQApUClAKRApIClgKRApYClQKSApMClwKSApcClgKXApQCmAKXApgCmwKUApUCmQKUApkCmAKVApYCmgKVApoCmQKWApcCmwKWApsCmgKbApgCnAKbApwCnwKYApkCnQKYAp0CnAKZApoCngKZAp4CnQKaApsCnwKaAp8CngKfApwCoAKfAqACowKcAp0CoQKcAqECoAKdAp4CogKdAqICoQKeAp8CowKeAqMCogKQApECkgKQApICkwKjAqICoQKjAqECoAKnAqQCqAKnAqgCqwKkAqUCqQKkAqkCqAKlAqYCqgKlAqoCqQKmAqcCqwKmAqsCqgKrAqgCrAKrAqwCrwKoAqkCrQKoAq0CrAKpAqoCrgKpAq4CrQKqAqsCrwKqAq8CrgKvAqwCsAKvArACswKsAq0CsQKsArECsAKtAq4CsgKtArICsQKuAq8CswKuArMCsgKzArACtAKzArQCtwKwArECtQKwArUCtAKxArICtgKxArYCtQKyArMCtwKyArcCtgKkAqUCpgKkAqYCpwK3ArYCtQK3ArUCtAK8ArgCvQK8Ar0CwQK4ArkCvgK4Ar4CvQK5AroCvwK5Ar8CvgK6ArsCwAK6AsACvwK7ArwCwQK7AsECwALBAr0CwgLBAsICxgK9Ar4CwwK9AsMCwgK+Ar8CxAK+AsQCwwK/AsACxQK/AsUCxALAAsECxgLAAsYCxQLGAsICxwLGAscCywLCAsMCyALCAsgCxwLDAsQCyQLDAskCyALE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IwAiABMAFAAkABMAJAAjABQAFQAlABQAJQAkABUAFgAmABUAJgAlABYAFwAnABYAJwAmABcAGAAoABcAKAAnABgAGQApABgAKQAoABkAGgAqABkAKgApABoAGwArABoAKwAqABsAHAAsABsALAArABwAHQAtABwALQAsAB0AHgAuAB0ALgAtAB4AHwAvAB4ALwAuAC8AIAAwAC8AMAA/ACAAIQAxACAAMQAwACEAIgAyACEAMgAxACIAIwAzACIAMwAyACMAJAA0ACMANAAzACQAJQA1ACQANQA0ACUAJgA2ACUANgA1ACYAJwA3ACYANwA2ACcAKAA4ACcAOAA3ACgAKQA5ACgAOQA4ACkAKgA6ACkAOgA5ACoAKwA7ACoAOwA6ACsALAA8ACsAPAA7ACwALQA9ACwAPQA8AC0ALgA+AC0APgA9AC4ALwA/AC4APwA+AD8AMABAAD8AQABPADAAMQBBADAAQQBAADEAMgBCADEAQgBBADIAMwBDADIAQwBCADMANABEADMARABDADQANQBFADQARQBEADUANgBGADUARgBFADYANwBHADYARwBGADcAOABIADcASABHADgAOQBJADgASQBIADkAOgBKADkASgBJADoAOwBLADoASwBKADsAPABMADsATABLADwAPQBNADwATQBMAD0APgBOAD0ATgBNAD4APwBPAD4ATwBOAE8AQABQAE8AUABfAEAAQQBRAEAAUQBQAEEAQgBSAEEAUgBRAEIAQwBTAEIAUwBSAEMARABUAEMAVABTAEQARQBVAEQAVQBUAEUARgBWAEUAVgBVAEYARwBXAEYAVwBWAEcASABYAEcAWABXAEgASQBZAEgAWQBYAEkASgBaAEkAWgBZAEoASwBbAEoAWwBaAEsATABcAEsAXABbAEwATQBdAEwAXQBcAE0ATgBeAE0AXgBdAE4ATwBfAE4AXwBeAG8AYABwAG8AcAB/AGAAYQBxAGAAcQBwAGEAYgByAGEAcgBxAGIAYwBzAGIAcwByAGMAZAB0AGMAdABzAGQAZQB1AGQAdQB0AGUAZgB2AGUAdgB1AGYAZwB3AGYAdwB2AGcAaAB4AGcAeAB3AGgAaQB5AGgAeQB4AGkAagB6AGkAegB5AGoAawB7AGoAewB6AGsAbAB8AGsAfAB7AGwAbQB9AGwAfQB8AG0AbgB+AG0AfgB9AG4AbwB/AG4AfwB+AH8AcACAAH8AgACPAHAAcQCBAHAAgQCAAHEAcgCCAHEAggCBAHIAcwCDAHIAgwCCAHMAdACEAHMAhACDAHQAdQCFAHQAhQCEAHUAdgCGAHUAhgCFAHYAdwCHAHYAhwCGAHcAeACIAHcAiACHAHgAeQCJAHgAiQCIAHkAegCKAHkAigCJAHoAewCLAHoAiwCKAHsAfACMAHsAjACLAHwAfQCNAHwAjQCMAH0AfgCOAH0AjgCNAH4AfwCPAH4AjwCOAI8AgACQAI8AkACfAIAAgQCRAIAAkQCQAIEAggCSAIEAkgCRAIIAgwCTAIIAkwCSAIMAhACUAIMAlACTAIQAhQCVAIQAlQCUAIUAhgCWAIUAlgCVAIYAhwCXAIYAlwCWAIcAiACYAIcAmACXAIgAiQCZAIgAmQCYAIkAigCaAIkAmgCZAIoAiwCbAIoAmwCaAIsAjACcAIsAnACbAIwAjQCdAIwAnQCcAI0AjgCeAI0AngCdAI4AjwCfAI4AnwCeAJ8AkACgAJ8AoACvAJAAkQChAJAAoQCgAJEAkgCiAJEAogChAJIAkwCjAJIAowCiAJMAlACkAJMApACjAJQAlQClAJQApQCkAJUAlgCmAJUApgClAJYAlwCnAJYApwCmAJcAmACoAJcAqACnAJgAmQCpAJgAqQCoAJkAmgCqAJkAqgCpAJoAmwCrAJoAqwCqAJsAnACsAJsArACrAJwAnQCtAJwArQCsAJ0AngCuAJ0ArgCtAJ4AnwCvAJ4ArwCuAK8AoACwAK8AsAC/AKAAoQCxAKAAsQCwAKEAogCyAKEAsgCxAKIAowCzAKIAswCyAKMApAC0AKMAtACzAKQApQC1AKQAtQC0AKUApgC2AKUAtgC1AKYApwC3AKYAtwC2AKcAqAC4AKcAuAC3AKgAqQC5AKgAuQC4AKkAqgC6AKkAugC5AKoAqwC7AKoAuwC6AKsArAC8AKsAvAC7AKwArQC9AKwAvQC8AK0ArgC+AK0AvgC9AK4ArwC/AK4AvwC+AL8AsADAAL8AwADPALAAsQDBALAAwQDAALEAsgDCALEAwgDBALIAswDDALIAwwDCALMAtADEALMAxADDALQAtQDFALQAxQDEALUAtgDGALUAxgDFALYAtwDHALYAxwDGALcAuADIALcAyADHALgAuQDJALgAyQDIALkAugDKALkAygDJALoAuwDLALoAywDKALsAvADMALsAzADLALwAvQDNALwAzQDMAL0AvgDOAL0AzgDNAL4AvwDPAL4AzwDOAM8AwADQAM8A0ADfAMAAwQDRAMAA0QDQAMEAwgDSAMEA0gDRAMIAwwDTAMIA0wDSAMMAxADUAMMA1ADTAMQAxQDVAMQA1QDUAMUAxgDWAMUA1gDVAMYAxwDXAMYA1wDWAMcAyADYAMcA2ADXAMgAyQDZAMgA2QDYAMkAygDaAMkA2gDZAMoAywDbAMoA2wDaAMsAzADcAMsA3ADbAMwAzQDdAMwA3QDcAM0AzgDeAM0A3gDdAM4AzwDfAM4A3wDeAOQA4ADlAOQA5QDpAOAA4QDmAOAA5gDlAOEA4gDnAOEA5wDmAOIA4wDoAOIA6ADnAOMA5ADpAOMA6QDoAOkA5QDuAOUA6gDuAOUA5gDrAOUA6wDqAOYA5wDsAOYA7ADrAOcA6ADsAOgA7QDsAOgA6QDtAOkA7gDtAO4A6gDvAO4A7wDzAOoA6wDwAOoA8ADvAOsA7ADxAOsA8QDwAOwA7QDyAOwA8gDxAO0A7gDzAO0A8wDyAPMA7wD0APMA9AD4AO8A8AD1AO8A9QD0APAA8QD2APAA9gD1APEA8gD3APEA9wD2APIA8wD4APIA+AD3APgA9AD5APgA+QD9APQA9QD6APQA+gD5APUA9gD7APUA+wD6APYA9wD8APYA/AD7APcA+AD9APcA/QD8AOQA4ADhAOEA4gDjAOEA4wDkAPkA/QD8APwA+wD6APwA+gD5AAIB/gADAQIBAwEHAf4A/wAEAf4ABAEDAf8AAAEFAf8ABQEEAQABAQEGAQABBgEFAQEBAgEHAQEBBwEGAQcBAwEIAQcBCAEMAQMBBAEJAQMBCQEIAQQBBQEKAQQBCgEJAQUBBgELAQUBCwEKAQYBBwEMAQYBDAELAQwBCAENAQwBDQERAQgBCQEOAQgBDgENAQkBCgEPAQkBDwEOAQoBCwEQAQoBEAEPAQsBDAERAQsBEQEQAREBDQESAREBEgEWAQ0BDgETAQ0BEwESAQ4BDwEUAQ4BFAETAQ8BEAEVAQ8BFQEUARABEQEWARABFgEVARYBEgEXARYBFwEbARIBEwEYARIBGAEXARMBFAEZARMBGQEYARQBFQEaARQBGgEZARUBFgEbARUBGwEaAQIB/gD/AP8AAAEBAf8AAQECARcBGwEaARoBGQEYARoBGAEXASABHAEhASABIQElARwBHQEiARwBIgEhAR0BHgEjAR0BIwEiAR4BHwEkAR4BJAEjAR8BIAElAR8BJQEkASUBIQEmASUBJgEqASEBIgEnASEBJwEmASIBIwEoASIBKAEnASMBJAEpASMBKQEoASQBJQEqASQBKgEpASoBJgErASoBKwEvASYBJwEsASYBLAErAScBKAEtAScBLQEsASgBKQEuASgBLgEtASkBKgEvASkBLwEuAS8BKwEwAS8BMAE0ASsBLAExASsBMQEwASwBLQEyASwBMgExAS0BLgEzAS0BMwEyAS4BLwE0AS4BNAEzATQBMAE1ATQBNQE5ATABMQE2ATABNgE1ATEBMgE3ATEBNwE2ATIBMwE4ATIBOAE3ATMBNAE5ATMBOQE4ASABHAEdAR0BHgEfAR0BHwEgATUBOQE4ATgBNwE2ATgBNgE1AT4BOgE/AT4BPwFDAToBOwFAAToBQAE/ATsBPAFBATsBQQFAATwBPQFCATwBQgFBAT0BPgFDAT0BQwFCAUMBPwFEAUMBRAFIAT8BQAFEAUABRQFEAUABQQFGAUABRgFFAUEBQgFGAUIBRwFGAUIBQwFHAUMBSAFHAUgBRAFJAUgBSQFNAUQBRQFKAUQBSgFJAUUBRgFLAUUBSwFKAUYBRwFMAUYBTAFLAUcBSAFNAUcBTQFMAU0BSQFOAU0BTgFSAUkBSgFPAUkBTwFOAUoBSwFQAUoBUAFPAUsBTAFRAUsBUQFQAUwBTQFSAUwBUgFRAVIBTgFTAVIBUwFXAU4BTwFUAU4BVAFTAU8BUAFVAU8BVQFUAVABUQFWAVABVgFVAVEBUgFXAVEBVwFWAT4BOgE7ATsBPAE9ATsBPQE+AVMBVwFWAVYBVQFUAVYBVAFTAVwBWAFdAVwBXQFhAVgBWQFeAVgBXgFdAVkBWgFfAVkBXwFeAVoBWwFgAVoBYAFfAVsBXAFhAVsBYQFgAWEBXQFmAV0BYgFmAV0BXgFiAV4BYwFiAV4BXwFjAV8BZAFjAV8BYAFkAWABZQFkAWABYQFlAWEBZgFlAWYBYgFnAWYBZwFrAWIBYwFoAWIBaAFnAWMBZAFpAWMBaQFoAWQBZQFqAWQBagFpAWUBZgFrAWUBawFqAWsBZwFsAWsBbAFwAWcBaAFtAWcBbQFsAWgBaQFuAWgBbgFtAWkBagFvAWkBbwFuAWoBawFwAWoBcAFvAXABbAFxAXABcQF1AWwBbQFyAWwBcgFxAW0BbgFzAW0BcwFyAW4BbwF0AW4BdAFzAW8BcAF1AW8BdQF0AVwBWAFZAVkBWgFbAVkBWwFcAXEBdQF0AXQBcwFyAXQBcgFxAXoBdgF7AXoBewF/AXYBdwF8AXYBfAF7AXcBeAF9AXcBfQF8AXgBeQF+AXgBfgF9AXkBegF/AXkBfwF+AX8BewGEAXsBgAGEAXsBfAGAAXwBgQGAAXwBfQGBAX0BggGBAX0BfgGCAX4BgwGCAX4BfwGDAX8BhAGDAYQBgAGFAYQBhQGJAYABgQGGAYABhgGFAYEBggGHAYEBhwGGAYIBgwGIAYIBiAGHAYMBhAGJAYMBiQGIAYkBhQGKAYkBigGOAYUBhgGLAYUBiwGKAYYBhwGMAYYBjAGLAYcBiAGNAYcBjQGMAYgBiQGOAYgBjgGNAY4BigGPAY4BjwGTAYoBiwGQAYoBkAGPAYsBjAGRAYsBkQGQAYwBjQGSAYwBkgGRAY0BjgGTAY0BkwGSAXoBdgF3AXcBeAF5AXcBeQF6AY8BkwGSAZIBkQGQAZIBkAGPAZkBlAGaAZkBmgGfAZQBlQGbAZQBmwGaAZUBlgGcAZUBnAGbAZYBlwGdAZYBnQGcAZcBmAGeAZcBngGdAZgBmQGfAZgBnwGeAZ8BmgGgAZ8BoAGlAZoBmwGhAZoBoQGgAZsBnAGiAZsBogGhAZwBnQGjAZwBowGiAZ0BngGkAZ0BpAGjAZ4BnwGlAZ4BpQGkAaUBoAGmAaUBpgGrAaABoQGnAaABpwGmAaEBogGoAaEBqAGnAaIBowGpAaIBqQGoAaMBpAGqAaMBqgGpAaQBpQGrAaQBqwGqAasBpgGsAasBrAGxAaYBpwGtAaYBrQGsAacBqAGuAacBrgGtAagBqQGvAagBrwGuAakBqgGwAakBsAGvAaoBqwGxAaoBsQGwAbcBsgG4AbcBuAG9AbIBswG5AbIBuQG4AbMBtAG6AbMBugG5AbQBtQG7AbQBuwG6AbUBtgG8AbUBvAG7AbYBtwG9AbYBvQG8Ab0BuAG+Ab0BvgHDAbgBuQG/AbgBvwG+AbkBugHAAbkBwAG/AboBuwHBAboBwQHAAbsBvAHCAbsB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SlVPbQBcALL/WWdflQA0ALH/ZHNqswBBAKn/WWdfpgBBAJv/SlVPgAA1AJv/SlVPdgAtAKn/WWdfmgANAJP/ZHNqtQANAI7/WWdfqwAQAIf/SlVPigARAIf/SlVPfwAQAI7/WWdfkADf/5P/ZHNqpADc/43/WWdfnQDe/4P/SlVPhADj/4P/SlVPfADk/43/WWdfgACL/4H/ZHNqkwCL/3z/WWdfjACO/3X/SlVPdACP/3X/SlVPbQCO/3z/WWdfiQBz/3X/ZHNqogB9/3L/WWdfmAB6/27/SlVPeQBw/27/SlVPcQBr/3L/WWdffwBjALn/SFhUjwBtALL/QE9MiABrAKX/NUE/cwBiAKX/NUE/bQBcALL/QE9MlQA0ALH/SFhUswBBAKn/QE9MpgBBAJv/NUE/gAA1AJv/NUE/dgAtAKn/QE9MmgANAJP/SFhUtQASAI7/QE9MqgATAIf/NUE/iQAOAIf/NUE/fwAKAI7/QE9MogDe/5P/SFhUtgDk/4z/QE9MrgDl/4P/NUE/lQDe/4P/NUE/jgDb/4z/QE9MrwC3/4H/SFhUvwDD/3z/QE9MuADB/3X/NUE/owC0/3X/NUE/ngCu/3z/QE9MzgCd/3X/SFhU3wCy/3L/QE9M1wCr/23/NUE/wgCS/23/NUE/vACK/3L/QE9MDwAAABAADwAQAB8AAAABABEAAAARABAAAQACABIAAQASABEAAgADABMAAgATABIAAwAEABQAAwAUABMABAAFABUABAAVABQABQAGABYABQAWABUABgAHABcABgAXABYABwAIABgABwAYABcACAAJABkACAAZABgACQAKABoACQAaABkACgALABsACgAbABoACwAMABwACwAcABsADAANAB0ADAAdABwADQAOAB4ADQAeAB0ADgAPAB8ADgAfAB4AHwAQACAAHwAgAC8AEAARACEAEAAhACAAEQASACIAEQAiACEAEgATACMAEgAjACIAEwAUACQAEwAkACMAFAAVACUAFAAlACQAFQAWACYAFQAmACUAFgAXACcAFgAnACYAFwAYACgAFwAoACcAGAAZACkAGAApACgAGQAaACoAGQAqACkAGgAbACsAGgArACoAGwAcACwAGwAsACsAHAAdAC0AHAAtACwAHQAeAC4AHQAuAC0AHgAfAC8AHgAvAC4ALwAgADAALwAwAD8AIAAhADEAIAAxADAAIQAiADIAIQAyADEAIgAjADMAIgAzADIAIwAkADQAIwA0ADMAJAAlADUAJAA1ADQAJQAmADYAJQA2ADUAJgAnADcAJgA3ADYAJwAoADgAJwA4ADcAKAApADkAKAA5ADgAKQAqADoAKQA6ADkAKgArADsAKgA7ADoAKwAsADwAKwA8ADsALAAtAD0ALAA9ADwALQAuAD4ALQA+AD0ALgAvAD8ALgA/AD4APwAwAEAAPwBAAE8AMAAxAEEAMABBAEAAMQAyAEIAMQBCAEEAMgAzAEMAMgBDAEIAMwA0AEQAMwBEAEMANAA1AEUANABFAEQANQA2AEYANQBGAEUANgA3AEcANgBHAEYANwA4AEgANwBIAEcAOAA5AEkAOABJAEgAOQA6AEoAOQBKAEkAOgA7AEsAOgBLAEoAOwA8AEwAOwBMAEsAPAA9AE0APABNAEwAPQA+AE4APQBOAE0APgA/AE8APgBPAE4AXwBQAGAAXwBgAG8AUABRAGEAUABhAGAAUQBSAGIAUQBiAGEAUgBTAGMAUgBjAGIAUwBUAGQAUwBkAGMAVABVAGUAVABlAGQAVQBWAGYAVQBmAGUAVgBXAGcAVgBnAGYAVwBYAGgAVwBoAGcAWABZAGkAWABpAGgAWQBaAGoAWQBqAGkAWgBbAGsAWgBrAGoAWwBcAGwAWwBsAGsAXABdAG0AXABtAGwAXQBeAG4AXQBuAG0AXgBfAG8AXgBvAG4AbwBgAHAAbwBwAH8AYABhAHEAYABxAHAAYQBiAHIAYQByAHEAYgBjAHMAYgBzAHIAYwBkAHQAYwB0AHMAZABlAHUAZAB1AHQAZQBmAHYAZQB2AHUAZgBnAHcAZgB3AHYAZwBoAHgAZwB4AHcAaABpAHkAaAB5AHgAaQBqAHoAaQB6AHkAagBrAHsAagB7AHoAawBsAHwAawB8AHsAbABtAH0AbAB9AHwAbQBuAH4AbQB+AH0AbgBvAH8AbgB/AH4AfwBwAIAAfwCAAI8AcABxAIEAcACBAIAAcQByAIIAcQCCAIEAcgBzAIMAcgCDAIIAcwB0AIQAcwCEAIMAdAB1AIUAdACFAIQAdQB2AIYAdQCGAIUAdgB3AIcAdgCHAIYAdwB4AIgAdwCIAIcAeAB5AIkAeACJAIgAeQB6AIoAeQCKAIkAegB7AIsAegCLAIoAewB8AIwAewCMAIsAfAB9AI0AfACNAIwAfQB+AI4AfQCOAI0AfgB/AI8AfgCPAI4AjwCAAJAAjwCQAJ8AgACBAJEAgACRAJAAgQCCAJIAgQCSAJEAggCDAJMAggCTAJIAgwCEAJQAgwCUAJMAhACFAJUAhACVAJQAhQCGAJYAhQCWAJUAhgCHAJcAhgCXAJYAhwCIAJgAhwCYAJcAiACJAJkAiACZAJgAiQCKAJoAiQCaAJkAigCLAJsAigCbAJoAiwCMAJwAiwCcAJsAjACNAJ0AjACdAJwAjQCOAJ4AjQCeAJ0AjgCPAJ8AjgCfAJ4AnwCQAKAAnwCgAK8AkACRAKEAkAChAKAAkQCSAKIAkQCiAKEAkgCTAKMAkgCjAKIAkwCUAKQAkwCkAKMAlACVAKUAlAClAKQAlQCWAKYAlQCmAKUAlgCXAKcAlgCnAKYAlwCYAKgAlwCoAKcAmACZAKkAmACpAKgAmQCaAKoAmQCqAKkAmgCbAKsAmgCrAKoAmwCcAKwAmwCsAKsAnACdAK0AnACtAKwAnQCeAK4AnQCuAK0AngCfAK8AngCvAK4ArwCgALAArwCwAL8AoAChALEAoACxALAAoQCiALIAoQCyALEAogCjALMAogCzALIAowCkALQAowC0ALMApAClALUApAC1ALQApQCmALYApQC2ALUApgCnALcApgC3ALYApwCoALgApwC4ALcAqACpALkAqAC5ALgAqQCqALoAqQC6ALkAqgCrALsAqgC7ALoAqwCsALwAqwC8ALsArACtAL0ArAC9ALwArQCuAL4ArQC+AL0ArgCvAL8ArgC/AL4AvwCwAMAAvwDAAM8AsACxAMEAsADBAMAAsQCyAMIAsQDCAMEAsgCzAMMAsgDDAMIAswC0AMQAswDEAMMAtAC1AMUAtADFAMQAtQC2AMYAtQDGAMUAtgC3AMcAtgDHAMYAtwC4AMgAtwDIAMcAuAC5AMkAuADJAMgAuQC6AMoAuQDKAMkAugC7AMsAugDLAMoAuwC8AMwAuwDMAMsAvAC9AM0AvADNAMwAvQC+AM4AvQDOAM0AvgC/AM8AvgDPAM4A3wDQAOAA3wDgAO8A0ADRAOEA0ADhAOAA0QDSAOIA0QDiAOEA0gDTAOMA0gDjAOIA0wDUAOQA0wDkAOMA1ADVAOUA1ADlAOQA1QDWAOYA1QDmAOUA1gDXAOcA1gDnAOYA1wDYAOgA1wDoAOcA2ADZAOkA2ADpAOgA2QDaAOoA2QDqAOkA2gDbAOsA2gDrAOoA2wDcAOwA2wDsAOsA3ADdAO0A3ADtAOwA3QDeAO4A3QDuAO0A3gDfAO8A3gDvAO4A7wDgAPAA7wDwAP8A4ADhAPEA4ADxAPAA4QDiAPIA4QDyAPEA4gDjAPMA4gDzAPIA4wDkAPQA4wD0APMA5ADlAPUA5AD1APQA5QDmAPYA5QD2APUA5gDnAPcA5gD3APYA5wDoAPgA5wD4APcA6ADpAPkA6AD5APgA6QDqAPoA6QD6APkA6gDrAPsA6gD7APoA6wDsAPwA6wD8APsA7ADtAP0A7AD9APwA7QDuAP4A7QD+AP0A7gDvAP8A7gD/AP4A/wDwAAAB/wAAAQ8B8ADxAAEB8AABAQAB8QDyAAIB8QACAQEB8gDzAAMB8gADAQIB8wD0AAQB8wAEAQMB9AD1AAUB9AAFAQQB9QD2AAYB9QAGAQUB9gD3AAcB9gAHAQYB9wD4AAgB9wAIAQcB+AD5AAkB+AAJAQgB+QD6AAoB+QAKAQkB+gD7AAsB+gALAQoB+wD8AAwB+wAMAQsB/AD9AA0B/AANAQwB/QD+AA4B/QAOAQ0B/gD/AA8B/gAPAQ4BDwEAARABDwEQAR8BAAEBAREBAAERARABAQECARIBAQESAREBAgEDARMBAgETARIBAwEEARQBAwEUARMBBAEFARUBBAEVARQBBQEGARYBBQEWARUBBgEHARcBBgEXARYBBwEIARgBBwEYARcBCAEJARkBCAEZARgBCQEKARoBCQEaARkBCgELARsBCgEbARoBCwEMARwBCwEcARsBDAENAR0BDAEdARwBDQEOAR4BDQEeAR0BDgEPAR8BDgEfAR4BLwEgATABLwEwAT8BIAEhATEBIAExATABIQEiATIBIQEyATEBIgEjATMBIgEzATIBIwEkATQBIwE0ATMBJAElATUBJAE1ATQBJQEmATYBJQE2ATUBJgEnATcBJgE3ATYBJwEoATgBJwE4ATcBKAEpATkBKAE5ATgBKQEqAToBKQE6ATkBKgErATsBKgE7AToBKwEsATwBKwE8ATsBLAEtAT0BLAE9ATwBLQEuAT4BLQE+AT0BLgEvAT8BLgE/AT4BPwEwAUABPwFAAU8BMAExAUEBMAFBAUABMQEyAUIBMQFCAUEBMgEzAUMBMgFDAUIBMwE0AUQBMwFEAUMBNAE1AUUBNAFFAUQBNQE2AUYBNQFGAUUBNgE3AUcBNgFHAUYBNwE4AUgBNwFIAUcBOAE5AUkBOAFJAUgBOQE6AUoBOQFKAUkBOgE7AUsBOgFLAUoBOwE8AUwBOwFMAUsBPAE9AU0BPAFNAUwBPQE+AU4BPQFOAU0BPgE/AU8BPgFPAU4BTwFAAVABTwFQAV8BQAFBAVEBQAFRAVABQQFCAVIBQQFSAVEBQgFDAVMBQgFTAVIBQwFEAVQBQwFUAVMBRAFFAVUBRAFVAVQBRQFGAVYBRQFWAVUBRgFHAVcBRgFXAVYBRwFIAVgBRwFYAVcBSAFJAVkBSAFZAVgBSQFKAVoBSQFaAVkBSgFLAVsBSgFbAVoBSwFMAVwBSwFcAVsBTAFNAV0BTAFdAVwBTQFOAV4BTQFeAV0BTgFPAV8BTgFfAV4BXwFQAWABXwFgAW8BUAFRAWEBUAFhAWABUQFSAWIBUQFiAWEBUgFTAWMBUgFjAWIBUwFUAWQBUwFkAWMBVAFVAWUBVAFlAWQBVQFWAWYBVQFmAWUBVgFXAWcBVgFnAWYBVwFYAWgBVwFoAWcBWAFZAWkBWAFpAWgBWQFaAWoBWQFqAWkBWgFbAWsBWgFrAWoBWwFcAWwBWwFsAWsBXAFdAW0BXAFtAWwBXQFeAW4BXQFuAW0BXgFfAW8BXgFvAW4BfwFwAYABfwGAAY8BcAFxAYEBcAGBAYABcQFyAYIBcQGCAYEBcgFzAYMBcgGDAYIBcwF0AYQBcwGEAYMBdAF1AYUBdAGFAYQBdQF2AYYBdQGGAYUBdgF3AYcBdgGHAYYBdwF4AYgBdwGIAYcBeAF5AYkBeAGJAYgBeQF6AYoBeQGKAYkBegF7AYsBegGLAYoBewF8AYwBewGMAYsBfAF9AY0BfAGNAYwBfQF+AY4BfQGOAY0BfgF/AY8BfgGPAY4BjwGAAZABjwGQAZ8BgAGBAZEBgAGRAZABgQGCAZIBgQGSAZEBggGDAZMBggGTAZIBgwGEAZQBgwGUAZMBhAGFAZUBhAGVAZQBhQGGAZYBhQGWAZUBhgGHAZcBhgGXAZYBhwGIAZgBhwGYAZcBiAGJAZkBiAGZAZgBiQGKAZoBiQGaAZkBigGLAZsBigGbAZoBiwGMAZwBiwGcAZsBjAGNAZ0BjAGdAZwBjQGOAZ4BjQGeAZ0BjgGPAZ8BjgGfAZ4BnwGQAaABnwGgAa8BkAGRAaEBkAGhAaABkQGSAaIBkQGiAaEBkgGTAaMBkgGjAaIBkwGUAaQBkwGkAaMBlAGVAaUBlAGlAaQBlQGWAaYBlQGmAaUBlgGXAacBlgGnAaYBlwGYAagBlwGoAacBmAGZAakBmAGpAagBmQGaAaoBmQGqAakBmgGbAasBmgGrAaoBmwGcAawBmwGsAasBnAGdAa0BnAGtAawBnQGeAa4BnQGuAa0BngGfAa8BngGvAa4BrwGgAbABrwGwAb8BoAGhAbEBoAGxAbABoQGiAbIBoQGyAbEBogGjAbMBogGzAbIBowGkAbQBowG0AbMBpAGlAbUBpAG1AbQBpQGmAbYBpQG2AbUBpgGnAbcBpgG3AbYBpwGoAbgBpwG4AbcBqAGpAbkBqAG5AbgBqQGqAboBqQG6AbkBqgGrAbsBqgG7AboBqwGsAbwBqwG8AbsBrAGtAb0BrAG9AbwBrQGuAb4BrQG+Ab0BrgGvAb8BrgG/Ab4BxQHAAcYBxQHGAcsBwAHBAccBwAHHAcYBwQHCAcgBwQHIAccBwgHDAckBwgHJAcgBwwHEAcoBwwHKAckBxAHFAcsBxAHLAcoBywHGAcwBywHMAdEBxgHHAc0BxgHNAcwBxwHIAc4BxwHOAc0ByAHJAc8ByAHPAc4ByQHKAdAByQHQAc8BygHLAdEBygHRAdAB0QHMAdIB0QHSAdcBzAHNAdMBzAHTAdIBzQHOAdQBzQHUAdMBzgHPAdUBzgHVAdQBzwHQAdYBzwHWAdUB0AHRAdcB0AHXAdYB1wHSAdgB1wHYAd0B0gHTAdkB0gHZAdgB0wHUAdoB0wHaAdkB1AHVAdsB1AHbAdoB1QHWAdwB1QHcAdsB1gHXAd0B1gHdAdwB4gHeAeMB4gHjAecB3gHfAeQB3gHkAeMB3wHgAeUB3wHlAeQB4AHhAeYB4AHmAeUB4QHiAecB4QHnAeYB5wHjAegB5wHoAewB4wHkAekB4wHpAegB5AHlAeoB5AHqAekB5QHmAesB5QHrAeoB5gHnAewB5gHsAesB7AHoAe0B7AHtAfEB6AHpAe4B6AHuAe0B6QHqAe8B6QHvAe4B6gHrAfAB6gHwAe8B6wHsAfEB6wHxAfAB8QHtAfIB8QHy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AB4AHQASABMAHwASAB8AHgATABQAIAATACAAHwAUABUAIQAUACEAIAAVABYAIgAVACIAIQAWABcAIwAWACMAIgAjABgAJAAjACQALwAYABkAJQAYACUAJAAZABoAJgAZACYAJQAaABsAJwAaACcAJgAbABwAKAAbACgAJwAcAB0AKQAcACkAKAAdAB4AKgAdACoAKQAeAB8AKwAeACsAKgAfACAALAAfACwAKwAgACEALQAgAC0ALAAhACIALgAhAC4ALQAiACMALwAiAC8ALgAvACQAMAAvADAAOwAkACUAMQAkADEAMAAlACYAMgAlADIAMQAmACcAMwAmADMAMgAnACgANAAnADQAMwAoACkANQAoADUANAApACoANgApADYANQAqACsANwAqADcANgArACwAOAArADgANwAsAC0AOQAsADkAOAAtAC4AOgAtADoAOQAuAC8AOwAuADsAOgBPADwAUABPAFAAYwA8AD0AUQA8AFEAUAA9AD4AUgA9AFIAUQA+AD8AUwA+AFMAUgA/AEAAVAA/AFQAUwBAAEEAVQBAAFUAVABBAEIAVgBBAFYAVQBCAEMAVwBCAFcAVgBDAEQAWABDAFgAVwBEAEUAWQBEAFkAWABFAEYAWgBFAFoAWQBGAEcAWwBGAFsAWgBHAEgAXABHAFwAWwBIAEkAXQBIAF0AXABJAEoAXgBJAF4AXQBKAEsAXwBKAF8AXgBLAEwAYABLAGAAXwBMAE0AYQBMAGEAYABNAE4AYgBNAGIAYQBOAE8AYwBOAGMAYgBjAFAAZABjAGQAdwBQAFEAZQBQAGUAZABRAFIAZgBRAGYAZQBSAFMAZwBSAGcAZgBTAFQAaABTAGgAZwBUAFUAaQBUAGkAaABVAFYAagBVAGoAaQBWAFcAawBWAGsAagBXAFgAbABXAGwAawBYAFkAbQBYAG0AbABZAFoAbgBZAG4AbQBaAFsAbwBaAG8AbgBbAFwAcABbAHAAbwBcAF0AcQBcAHEAcABdAF4AcgBdAHIAcQBeAF8AcwBeAHMAcgBfAGAAdABfAHQAcwBgAGEAdQBgAHUAdABhAGIAdgBhAHYAdQBiAGMAdwBiAHcAdgB3AGQAeAB3AHgAiwBkAGUAeQBkAHkAeABlAGYAegBlAHoAeQBmAGcAewBmAHsAegBnAGgAfABnAHwAewBoAGkAfQBoAH0AfABpAGoAfgBpAH4AfQBqAGsAfwBqAH8AfgBrAGwAgABrAIAAfwBsAG0AgQBsAIEAgABtAG4AggBtAIIAgQBuAG8AgwBuAIMAggBvAHAAhABvAIQAgwBwAHEAhQBwAIUAhABxAHIAhgBxAIYAhQByAHMAhwByAIcAhgBzAHQAiABzAIgAhwB0AHUAiQB0AIkAiAB1AHYAigB1AIoAiQB2AHcAiwB2AIsAigCLAHgAjACLAIwAnwB4AHkAjQB4AI0AjAB5AHoAjgB5AI4AjQB6AHsAjwB6AI8AjgB7AHwAkAB7AJAAjwB8AH0AkQB8AJEAkAB9AH4AkgB9AJIAkQB+AH8AkwB+AJMAkgB/AIAAlAB/AJQAkwCAAIEAlQCAAJUAlACBAIIAlgCBAJYAlQCCAIMAlwCCAJcAlgCDAIQAmACDAJgAlwCEAIUAmQCEAJkAmACFAIYAmgCFAJoAmQCGAIcAmwCGAJsAmgCHAIgAnACHAJwAmwCIAIkAnQCIAJ0AnACJAIoAngCJAJ4AnQCKAIsAnwCKAJ8AngCfAIwAoACfAKAAswCMAI0AoQCMAKEAoACNAI4AogCNAKIAoQCOAI8AowCOAKMAogCPAJAApACPAKQAowCQAJEApQCQAKUApACRAJIApgCRAKYApQCSAJMApwCSAKcApgCTAJQAqACTAKgApwCUAJUAqQCUAKkAqACVAJYAqgCVAKoAqQCWAJcAqwCWAKsAqgCXAJgArACXAKwAqwCYAJkArQCYAK0ArACZAJoArgCZAK4ArQCaAJsArwCaAK8ArgCbAJwAsACbALAArwCcAJ0AsQCcALEAsACdAJ4AsgCdALIAsQCeAJ8AswCeALMAsgCzAKAAtACzALQAxwCgAKEAtQCgALUAtAChAKIAtgChALYAtQCiAKMAtwCiALcAtgCjAKQAuACjALgAtwCkAKUAuQCkALkAuAClAKYAugClALoAuQCmAKcAuwCmALsAugCnAKgAvACnALwAuwCoAKkAvQCoAL0AvACpAKoAvgCpAL4AvQCqAKsAvwCqAL8AvgCrAKwAwACrAMAAvwCsAK0AwQCsAMEAwACtAK4AwgCtAMIAwQCuAK8AwwCuAMMAwgCvALAAxACvAMQAwwCwALEAxQCwAMUAxACxALIAxgCxAMYAxQCyALMAxwCyAMcAxgDHALQAyADHAMgA2wC0ALUAyQC0AMkAyAC1ALYAygC1AMoAyQC2ALcAywC2AMsAygC3ALgAzAC3AMwAywC4ALkAzQC4AM0AzAC5ALoAzgC5AM4AzQC6ALsAzwC6AM8AzgC7ALwA0AC7ANAAzwC8AL0A0QC8ANEA0AC9AL4A0gC9ANIA0QC+AL8A0wC+ANMA0gC/AMAA1AC/ANQA0wDAAMEA1QDAANUA1ADBAMIA1gDBANYA1QDCAMMA1wDCANcA1gDDAMQA2ADDANgA1wDEAMUA2QDEANkA2ADFAMYA2gDFANoA2QDGAMcA2wDGANsA2gDbAMgA3ADbANwA7wDIAMkA3QDIAN0A3ADJAMoA3gDJAN4A3QDKAMsA3wDKAN8A3gDLAMwA4ADLAOAA3wDMAM0A4QDMAOEA4ADNAM4A4gDNAOIA4QDOAM8A4wDOAOMA4gDPANAA5ADPAOQA4wDQANEA5QDQAOUA5ADRANIA5gDRAOYA5QDSANMA5wDSAOcA5gDTANQA6ADTAOgA5wDUANUA6QDUAOkA6ADVANYA6gDVAOoA6QDWANcA6wDWAOsA6gDXANgA7ADXAOwA6wDYANkA7QDYAO0A7ADZANoA7gDZAO4A7QDaANsA7wDaAO8A7gDvANwA8ADvAPAAAwHcAN0A8QDcAPEA8ADdAN4A8gDdAPIA8QDeAN8A8wDeAPMA8gDfAOAA9ADfAPQA8wDgAOEA9QDgAPUA9ADhAOIA9gDhAPYA9QDiAOMA9wDiAPcA9gDjAOQA+ADjAPgA9wDkAOUA+QDkAPkA+ADlAOYA+gDlAPoA+QDmAOcA+wDmAPsA+gDnAOgA/ADnAPwA+wDoAOkA/QDoAP0A/ADpAOoA/gDpAP4A/QDqAOsA/wDqAP8A/gDrAOwAAAHrAAAB/wDsAO0AAQHsAAEBAAHtAO4AAgHtAAIBAQHuAO8AAwHuAAMBAgEDAfAABAEDAQQBFwHwAPEABQHwAAUBBAHxAPIABgHxAAYBBQHyAPMABwHyAAcBBgHzAPQACAHzAAgBBwH0APUACQH0AAkBCAH1APYACgH1AAoBCQH2APcACwH2AAsBCgH3APgADAH3AAwBCwH4APkADQH4AA0BDAH5APoADgH5AA4BDQH6APsADwH6AA8BDgH7APwAEAH7ABABDwH8AP0AEQH8ABEBEAH9AP4AEgH9ABIBEQH+AP8AEwH+ABMBEgH/AAABFAH/ABQBEwEAAQEBFQEAARUBFAEBAQIBFgEBARYBFQECAQMBFwECARcBFgEXAQQBGAEXARgBKwEEAQUBGQEEARkBGAEFAQYBGgEFARoBGQEGAQcBGwEGARsBGgEHAQgBHAEHARwBGwEIAQkBHQEIAR0BHAEJAQoBHgEJAR4BHQEKAQsBHwEKAR8BHgELAQwBIAELASABHwEMAQ0BIQEMASEBIAENAQ4BIgENASIBIQEOAQ8BIwEOASMBIgEPARABJAEPASQBIwEQAREBJQEQASUBJAERARIBJgERASYBJQESARMBJwESAScBJgETARQBKAETASgBJwEUARUBKQEUASkBKAEVARYBKgEVASoBKQEWARcBKwEWASsBKgErARgBLAErASwBPwEYARkBLQEYAS0BLAEZARoBLgEZAS4BLQEaARsBLwEaAS8BLgEbARwBMAEbATABLwEcAR0BMQEcATEBMAEdAR4BMgEdATIBMQEeAR8BMwEeATMBMgEfASABNAEfATQBMwEgASEBNQEgATUBNAEhASIBNgEhATYBNQEiASMBNwEiATcBNgEjASQBOAEjATgBNwEkASUBOQEkATkBOAElASYBOgElAToBOQEmAScBOwEmATsBOgEnASgBPAEnATwBOwEoASkBPQEoAT0BPAEpASoBPgEpAT4BPQEqASsBPwEqAT8BPgE/ASwBQAE/AUABUwEsAS0BQQEsAUEBQAEtAS4BQgEtAUIBQQEuAS8BQwEuAUMBQgEvATABRAEvAUQBQwEwATEBRQEwAUUBRAExATIBRgExAUYBRQEyATMBRwEyAUcBRgEzATQBSAEzAUgBRwE0ATUBSQE0AUkBSAE1ATYBSgE1AUoBSQE2ATcBSwE2AUsBSgE3ATgBTAE3AUwBSwE4ATkBTQE4AU0BTAE5AToBTgE5AU4BTQE6ATsBTwE6AU8BTgE7ATwBUAE7AVABTwE8AT0BUQE8AVEBUAE9AT4BUgE9AVIBUQE+AT8BUwE+AVMBUgFTAUABVAFTAVQBZwFAAUEBVQFAAVUBVAFBAUIBVgFBAVYBVQFCAUMBVwFCAVcBVgFDAUQBWAFDAVgBVwFEAUUBWQFEAVkBWAFFAUYBWgFFAVoBWQFGAUcBWwFGAVsBWgFHAUgBXAFHAVwBWwFIAUkBXQFIAV0BXAFJAUoBXgFJAV4BXQFKAUsBXwFKAV8BXgFLAUwBYAFLAWABXwFMAU0BYQFMAWEBYAFNAU4BYgFNAWIBYQFOAU8BYwFOAWMBYgFPAVABZAFPAWQBYwFQAVEBZQFQAWUBZAFRAVIBZgFRAWYBZQFSAVMBZwFSAWcBZgFnAVQBaAFnAWgBewFUAVUBaQFUAWkBaAFVAVYBagFVAWoBaQFWAVcBawFWAWsBagFXAVgBbAFXAWwBawFYAVkBbQFYAW0BbAFZAVoBbgFZAW4BbQFaAVsBbwFaAW8BbgFbAVwBcAFbAXABbwFcAV0BcQFcAXEBcAFdAV4BcgFdAXIBcQFeAV8BcwFeAXMBcgFfAWABdAFfAXQBcwFgAWEBdQFgAXUBdAFhAWIBdgFhAXYBdQFiAWMBdwFiAXcBdgFjAWQBeAFjAXgBdwFkAWUBeQFkAXkBeAFlAWYBegFlAXoBeQFmAWcBewFmAXsBegF7AWgBfAF7AXwBjwFoAWkBfQFoAX0BfAFpAWoBfgFpAX4BfQFqAWsBfwFqAX8BfgFrAWwBgAFrAYABfwFsAW0BgQFsAYEBgAFtAW4BggFtAYIBgQFuAW8BgwFuAYMBggFvAXABhAFvAYQBgwFwAXEBhQFwAYUBhAFxAXIBhgFxAYYBhQFyAXMBhwFyAYcBhgFzAXQBiAFzAYgBhwF0AXUBiQF0AYkBiAF1AXYBigF1AYoBiQF2AXcBiwF2AYsBigF3AXgBjAF3AYwBiwF4AXkBjQF4AY0BjAF5AXoBjgF5AY4BjQF6AXsBjwF6AY8BjgGPAXwBkAGPAZABowF8AX0BkQF8AZEBkAF9AX4BkgF9AZIBkQF+AX8BkwF+AZMBkgF/AYABlAF/AZQBkwGAAYEBlQGAAZUBlAGBAYIBlgGBAZYBlQGCAYMBlwGCAZcBlgGDAYQBmAGDAZgBlwGEAYUBmQGEAZkBmAGFAYYBmgGFAZoBmQGGAYcBmwGGAZsBmgGHAYgBnAGHAZwBmwGIAYkBnQGIAZ0BnAGJAYoBngGJAZ4BnQGKAYsBnwGKAZ8BngGLAYwBoAGLAaABnwGMAY0BoQGMAaEBoAGNAY4BogGNAaIBoQGOAY8BowGOAaMBogGkAaUBpwGkAacBpgGmAacBqQGmAakBqAGoAakBqwGoAasBqgGqAasBrQGqAa0BrAGsAa0BrwGsAa8BrgGuAa8BsQGuAbEBsAGyAbMBtQGyAbUBtAG0AbUBtwG0AbcBtgG2AbcBuQG2AbkBuAG4AbkBuwG4AbsBugG6AbsBvQG6Ab0BvAG8Ab0BvwG8Ab8BvgHAAcEBwwHAAcMBwgHCAcMBxQHCAcUBxAHEAcUBxwHEAccBxgHGAccByQHGAckByAHIAckBywHIAcsBygHKAcsBzQHKAc0BzAHOAc8B0QHOAdEB0AHQAdEB0wHQAdMB0gHSAdMB1QHSAdUB1AHUAdUB1wHUAdcB1gHWAdcB2QHWAdkB2AHYAdkB2wHYAdsB2gHcAd0B3wHcAd8B3gHeAd8B4QHeAeEB4AHgAeEB4wHgAeMB4gHiAeMB5QHiAeUB5AHkAeUB5wHkAecB5gHmAecB6QHmAekB6AHqAesB7QHqAe0B7AHsAe0B7wHsAe8B7gHuAe8B8QHuAfEB8AHwAfEB8wHwAfMB8gHyAfMB9QHyAfUB9AH0AfUB9wH0AfcB9gH4AfkB+wH4AfsB+gH6AfsB/QH6Af0B/AH8Af0B/wH8Af8B/gH+Af8BAQL+AQECAAIAAgECAwIAAgMCAgICAgMCBQICAgUCBAIGAgcCCQIGAgkCCAIIAgkCCwIIAgsCCgIKAgsCDQIKAg0CDAIMAg0CDwIMAg8CDgIOAg8CEQIOAhECEAIQAhECEwIQAhMCEgIUAhUCFwIUAhcCFgIWAhcCGQIWAhkCGAIYAhkCGwIYAhsCGgIaAhsCHQIaAh0CHAIcAh0CHwIcAh8CHgIeAh8CIQIeAiECIAIiAiMCJQIiAiUCJAIkAiUCJwIkAicCJgImAicCKQImAikCKAIoAikCKwIoAisCKgIqAisCLQIqAi0CLAIsAi0CLwIsAi8CLgIwAjECMwIwAjMCMgIyAjMCNQIyAjUCNAI0AjUCNwI0AjcCNgI2AjcCOQI2AjkCOAI4AjkCOwI4AjsCOgI6AjsCPQI6Aj0CPAI+Aj8CQQI+AkECQAJAAkECQwJAAkMCQgJCAkMCRQJCAkUCRAJEAkUCRwJEAkcCRgJGAkcCSQJGAkkCSAJIAkkCSwJIAksCSgJMAk0CTwJMAk8CTgJOAk8CUQJOAlECUAJQAlECUwJQAlMCUgJSAlMCVQJSAlUCVAJUAlUCVwJUAlcCVgJWAlcCWQJWAlkCWAJaAlsCXQJaAl0CXAJcAl0CXwJcAl8CXgJeAl8CYQJeAmECYAJgAmECYwJgAmMCYgJiAmMCZQJiAmUCZAJkAmUCZwJkAmcCZgJxAmgCcgJxAnICewJoAmkCcwJoAnMCcgJpAmoCdAJpAnQCcwJqAmsCdQJqAnUCdAJrAmwCdgJrAnYCdQJsAm0CdwJsAncCdgJtAm4CeAJtAngCdwJuAm8CeQJuAnkCeAJvAnACegJvAnoCeQJwAnECewJwAnsCegJ7AnICfAJ7AnwChQJyAnMCfQJyAn0CfAJzAnQCfgJzAn4CfQJ0AnUCfwJ0An8CfgJ1AnYCgAJ1AoACfwJ2AncCgQJ2AoECgAJ3AngCggJ3AoICgQJ4AnkCgwJ4AoMCggJ5AnoChAJ5AoQCgwJ6AnsChQJ6AoUChAKFAnwChgKFAoYCjwJ8An0ChwJ8AocChgJ9An4CiAJ9AogChwJ+An8CiQJ+AokCiAJ/AoACigJ/AooCiQKAAoECiwKAAosCigKBAoICjAKBAowCiwKCAoMCjQKCAo0CjAKDAoQCjgKDAo4CjQKEAoUCjwKEAo8CjgKTApAClAKTApQClwKQApEClQKQApUClAKRApIClgKRApYClQKSApMClwKSApcClgKXApQCmAKXApgCmwKUApUCmQKUApkCmAKVApYCmgKVApoCmQKWApcCmwKWApsCmgKbApgCnAKbApwCnwKYApkCnQKYAp0CnAKZApoCngKZAp4CnQKaApsCnwKaAp8CngKfApwCoAKfAqACowKcAp0CoQKcAqECoAKdAp4CogKdAqICoQKeAp8CowKeAqMCogKQApECkgKQApICkwKjAqICoQKjAqECoAKnAqQCqAKnAqgCqwKkAqUCqQKkAqkCqAKlAqYCqgKlAqoCqQKmAqcCqwKmAqsCqgKrAqgCrAKrAqwCrwKoAqkCrQKoAq0CrAKpAqoCrgKpAq4CrQKqAqsCrwKqAq8CrgKvAqwCsAKvArACswKsAq0CsQKsArECsAKtAq4CsgKtArICsQKuAq8CswKuArMCsgKzArACtAKzArQCtwKwArECtQKwArUCtAKxArICtgKxArYCtQKyArMCtwKyArcCtgKkAqUCpgKkAqYCpwK3ArYCtQK3ArUCtAK8ArgCvQK8Ar0CwQK4ArkCvgK4Ar4CvQK5AroCvwK5Ar8CvgK6ArsCwAK6AsACvwK7ArwCwQK7AsECwALBAr0CwgLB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MP8MAJo7K+4A//4RAKtCL/oA//4MAJo7K/YA//4FAH8xI+cA//4FAH8xI+IA//4MAJo7KwsAAAAMAAsADAAXAAAAAQANAAAADQAMAAEAAgAOAAEADgANAAIAAwAPAAIADwAOAAMABAAQAAMAEAAPAAQABQARAAQAEQAQAAUABgASAAUAEgARAAYABwATAAYAEwASAAcACAAUAAcAFAATAAgACQAVAAgAFQAUAAkACgAWAAkAFgAVAAoACwAXAAoAFwAWABcADAAYABcAGAAjAAwADQAZAAwAGQAYAA0ADgAaAA0AGgAZAA4ADwAbAA4AGwAaAA8AEAAcAA8AHAAbABAAEQAdABAAHQAcABEAEgAeABEAHgAdABIAEwAfABIAHwAeABMAFAAgABMAIAAfABQAFQAhABQAIQAgABUAFgAiABUAIgAhABYAFwAjABYAIwAiACMAGAAkACMAJAAvABgAGQAlABgAJQAkABkAGgAmABkAJgAlABoAGwAnABoAJwAmABsAHAAoABsAKAAnABwAHQApABwAKQAoAB0AHgAqAB0AKgApAB4AHwArAB4AKwAqAB8AIAAsAB8ALAArACAAIQAtACAALQAsACEAIgAuACEALgAtACIAIwAvACIALwAuAC8AJAAwAC8AMAA7ACQAJQAxACQAMQAwACUAJgAyACUAMgAxACYAJwAzACYAMwAyACcAKAA0ACcANAAzACgAKQA1ACgANQA0ACkAKgA2ACkANgA1ACoAKwA3ACoANwA2ACsALAA4ACsAOAA3ACwALQA5ACwAOQA4AC0ALgA6AC0AOgA5AC4ALwA7AC4AOwA6AE8APABQAE8AUABjADwAPQBRADwAUQBQAD0APgBSAD0AUgBRAD4APwBTAD4AUwBSAD8AQABUAD8AVABTAEAAQQBVAEAAVQBUAEEAQgBWAEEAVgBVAEIAQwBXAEIAVwBWAEMARABYAEMAWABXAEQARQBZAEQAWQBYAEUARgBaAEUAWgBZAEYARwBbAEYAWwBaAEcASABcAEcAXABbAEgASQBdAEgAXQBcAEkASgBeAEkAXgBdAEoASwBfAEoAXwBeAEsATABgAEsAYABfAEwATQBhAEwAYQBgAE0ATgBiAE0AYgBhAE4ATwBjAE4AYwBiAGMAUABkAGMAZAB3AFAAUQBlAFAAZQBkAFEAUgBmAFEAZgBlAFIAUwBnAFIAZwBmAFMAVABoAFMAaABnAFQAVQBpAFQAaQBoAFUAVgBqAFUAagBpAFYAVwBrAFYAawBqAFcAWABsAFcAbABrAFgAWQBtAFgAbQBsAFkAWgBuAFkAbgBtAFoAWwBvAFoAbwBuAFsAXABwAFsAcABvAFwAXQBxAFwAcQBwAF0AXgByAF0AcgBxAF4AXwBzAF4AcwByAF8AYAB0AF8AdABzAGAAYQB1AGAAdQB0AGEAYgB2AGEAdgB1AGIAYwB3AGIAdwB2AHcAZAB4AHcAeACLAGQAZQB5AGQAeQB4AGUAZgB6AGUAegB5AGYAZwB7AGYAewB6AGcAaAB8AGcAfAB7AGgAaQB9AGgAfQB8AGkAagB+AGkAfgB9AGoAawB/AGoAfwB+AGsAbACAAGsAgAB/AGwAbQCBAGwAgQCAAG0AbgCCAG0AggCBAG4AbwCDAG4AgwCCAG8AcACEAG8AhACDAHAAcQCFAHAAhQCEAHEAcgCGAHEAhgCFAHIAcwCHAHIAhwCGAHMAdACIAHMAiACHAHQAdQCJAHQAiQCIAHUAdgCKAHUAigCJAHYAdwCLAHYAiwCKAIsAeACMAIsAjACfAHgAeQCNAHgAjQCMAHkAegCOAHkAjgCNAHoAewCPAHoAjwCOAHsAfACQAHsAkACPAHwAfQCRAHwAkQCQAH0AfgCSAH0AkgCRAH4AfwCTAH4AkwCSAH8AgACUAH8AlACTAIAAgQCVAIAAlQCUAIEAggCWAIEAlgCVAIIAgwCXAIIAlwCWAIMAhACYAIMAmACXAIQAhQCZAIQAmQCYAIUAhgCaAIUAmgCZAIYAhwCbAIYAmwCaAIcAiACcAIcAnACbAIgAiQCdAIgAnQCcAIkAigCeAIkAngCdAIoAiwCfAIoAnwCeAJ8AjACgAJ8AoACzAIwAjQChAIwAoQCgAI0AjgCiAI0AogChAI4AjwCjAI4AowCiAI8AkACkAI8ApACjAJAAkQClAJAApQCkAJEAkgCmAJEApgClAJIAkwCnAJIApwCmAJMAlACoAJMAqACnAJQAlQCpAJQAqQCoAJUAlgCqAJUAqgCpAJYAlwCrAJYAqwCqAJcAmACsAJcArACrAJgAmQCtAJgArQCsAJkAmgCuAJkArgCtAJoAmwCvAJoArwCuAJsAnACwAJsAsACvAJwAnQCxAJwAsQCwAJ0AngCyAJ0AsgCxAJ4AnwCzAJ4AswCyALMAoAC0ALMAtADHAKAAoQC1AKAAtQC0AKEAogC2AKEAtgC1AKIAowC3AKIAtwC2AKMApAC4AKMAuAC3AKQApQC5AKQAuQC4AKUApgC6AKUAugC5AKYApwC7AKYAuwC6AKcAqAC8AKcAvAC7AKgAqQC9AKgAvQC8AKkAqgC+AKkAvgC9AKoAqwC/AKoAvwC+AKsArADAAKsAwAC/AKwArQDBAKwAwQDAAK0ArgDCAK0AwgDBAK4ArwDDAK4AwwDCAK8AsADEAK8AxADDALAAsQDFALAAxQDEALEAsgDGALEAxgDFALIAswDHALIAxwDGAMcAtADIAMcAyADbALQAtQDJALQAyQDIALUAtgDKALUAygDJALYAtwDLALYAywDKALcAuADMALcAzADLALgAuQDNALgAzQDMALkAugDOALkAzgDNALoAuwDPALoAzwDOALsAvADQALsA0ADPALwAvQDRALwA0QDQAL0AvgDSAL0A0gDRAL4AvwDTAL4A0wDSAL8AwADUAL8A1ADTAMAAwQDVAMAA1QDUAMEAwgDWAMEA1gDVAMIAwwDXAMIA1wDWAMMAxADYAMMA2ADXAMQAxQDZAMQA2QDYAMUAxgDaAMUA2gDZAMYAxwDbAMYA2wDaANsAyADcANsA3ADvAMgAyQDdAMgA3QDcAMkAygDeAMkA3gDdAMoAywDfAMoA3wDeAMsAzADgAMsA4ADfAMwAzQDhAMwA4QDgAM0AzgDiAM0A4gDhAM4AzwDjAM4A4wDiAM8A0ADkAM8A5ADjANAA0QDlANAA5QDkANEA0gDmANEA5gDlANIA0wDnANIA5wDmANMA1ADoANMA6ADnANQA1QDpANQA6QDoANUA1gDqANUA6gDpANYA1wDrANYA6wDqANcA2ADsANcA7ADrANgA2QDtANgA7QDsANkA2gDuANkA7gDtANoA2wDvANoA7wDuAO8A3ADwAO8A8AADAdwA3QDxANwA8QDwAN0A3gDyAN0A8gDxAN4A3wDzAN4A8wDyAN8A4AD0AN8A9ADzAOAA4QD1AOAA9QD0AOEA4gD2AOEA9gD1AOIA4wD3AOIA9wD2AOMA5AD4AOMA+AD3AOQA5QD5AOQA+QD4AOUA5gD6AOUA+gD5AOYA5wD7AOYA+wD6AOcA6AD8AOcA/AD7AOgA6QD9AOgA/QD8AOkA6gD+AOkA/gD9AOoA6wD/AOoA/wD+AOsA7AAAAesAAAH/AOwA7QABAewAAQEAAe0A7gACAe0AAgEBAe4A7wADAe4AAwECAQMB8AAEAQMBBAEXAfAA8QAFAfAABQEEAfEA8gAGAfEABgEFAfIA8wAHAfIABwEGAfMA9AAIAfMACAEHAfQA9QAJAfQACQEIAfUA9gAKAfUACgEJAfYA9wALAfYACwEKAfcA+AAMAfcADAELAfgA+QANAfgADQEMAfkA+gAOAfkADgENAfoA+wAPAfoADwEOAfsA/AAQAfsAEAEPAfwA/QARAfwAEQEQAf0A/gASAf0AEgERAf4A/wATAf4AEwESAf8AAAEUAf8AFAETAQABAQEVAQABFQEUAQEBAgEWAQEBFgEVAQIBAwEXAQIBFwEWARcBBAEYARcBGAErAQQBBQEZAQQBGQEYAQUBBgEaAQUBGgEZAQYBBwEbAQYBGwEaAQcBCAEcAQcBHAEbAQgBCQEdAQgBHQEcAQkBCgEeAQkBHgEdAQoBCwEfAQoBHwEeAQsBDAEgAQsBIAEfAQwBDQEhAQwBIQEgAQ0BDgEiAQ0BIgEhAQ4BDwEjAQ4BIwEiAQ8BEAEkAQ8BJAEjARABEQElARABJQEkAREBEgEmAREBJgElARIBEwEnARIBJwEmARMBFAEoARMBKAEnARQBFQEpARQBKQEoARUBFgEqARUBKgEpARYBFwErARYBKwEqASsBGAEsASsBLAE/ARgBGQEtARgBLQEsARkBGgEuARkBLgEtARoBGwEvARoBLwEuARsBHAEwARsBMAEvARwBHQExARwBMQEwAR0BHgEyAR0BMgExAR4BHwEzAR4BMwEyAR8BIAE0AR8BNAEzASABIQE1ASABNQE0ASEBIgE2ASEBNgE1ASIBIwE3ASIBNwE2ASMBJAE4ASMBOAE3ASQBJQE5ASQBOQE4ASUBJgE6ASUBOgE5ASYBJwE7ASYBOwE6AScBKAE8AScBPAE7ASgBKQE9ASgBPQE8ASkBKgE+ASkBPgE9ASoBKwE/ASoBPwE+AT8BLAFAAT8BQAFTASwBLQFBASwBQQFAAS0BLgFCAS0BQgFBAS4BLwFDAS4BQwFCAS8BMAFEAS8BRAFDATABMQFFATABRQFEATEBMgFGATEBRgFFATIBMwFHATIBRwFGATMBNAFIATMBSAFHATQBNQFJATQBSQFIATUBNgFKATUBSgFJATYBNwFLATYBSwFKATcBOAFMATcBTAFLATgBOQFNATgBTQFMATkBOgFOATkBTgFNAToBOwFPAToBTwFOATsBPAFQATsBUAFPATwBPQFRATwBUQFQAT0BPgFSAT0BUgFRAT4BPwFTAT4BUwFSAVMBQAFUAVMBVAFnAUABQQFVAUABVQFUAUEBQgFWAUEBVgFVAUIBQwFXAUIBVwFWAUMBRAFYAUMBWAFXAUQBRQFZAUQBWQFYAUUBRgFaAUUBWgFZAUYBRwFbAUYBWwFaAUcBSAFcAUcBXAFbAUgBSQFdAUgBXQFcAUkBSgFeAUkBXgFdAUoBSwFfAUoBXwFeAUsBTAFgAUsBYAFfAUwBTQFhAUwBYQFgAU0BTgFiAU0BYgFhAU4BTwFjAU4BYwFiAU8BUAFkAU8BZAFjAVABUQFlAVABZQFkAVEBUgFmAVEBZgFlAVIBUwFnAVIBZwFmAWcBVAFoAWcBaAF7AVQBVQFpAVQBaQFoAVUBVgFqAVUBagFpAVYBVwFrAVYBawFqAVcBWAFsAVcBbAFrAVgBWQFtAVgBbQFsAVkBWgFuAVkBbgFtAVoBWwFvAVoBbwFuAVsBXAFwAVsBcAFvAVwBXQFxAVwBcQFwAV0BXgFyAV0BcgFxAV4BXwFzAV4BcwFyAV8BYAF0AV8BdAFzAWABYQF1AWABdQF0AWEBYgF2AWEBdgF1AWIBYwF3AWIBdwF2AWMBZAF4AWMBeAF3AWQBZQF5AWQBeQF4AWUBZgF6AWUBegF5AWYBZwF7AWYBewF6AXsBaAF8AXsBfAGPAWgBaQF9AWgBfQF8AWkBagF+AWkBfgF9AWoBawF/AWoBfwF+AWsBbAGAAWsBgAF/AWwBbQGBAWwBgQGAAW0BbgGCAW0BggGBAW4BbwGDAW4BgwGCAW8BcAGEAW8BhAGDAXABcQGFAXABhQGEAXEBcgGGAXEBhgGFAXIBcwGHAXIBhwGGAXMBdAGIAXMBiAGHAXQBdQGJAXQBiQGIAXUBdgGKAXUBigGJAXYBdwGLAXYBiwGKAXcBeAGMAXcBjAGLAXgBeQGNAXgBjQGMAXkBegGOAXkBjgGNAXoBewGPAXoBjwGOAY8BfAGQAY8BkAGjAXwBfQGRAXwBkQGQAX0BfgGSAX0BkgGRAX4BfwGTAX4BkwGSAX8BgAGUAX8BlAGTAYABgQGVAYABlQGUAYEBggGWAYEBlgGVAYIBgwGXAYIBlwGWAYMBhAGYAYMBmAGXAYQBhQGZAYQBmQGYAYUBhgGaAYUBmgGZAYYBhwGbAYYBmwGaAYcBiAGcAYcBnAGbAYgBiQGdAYgBnQGcAYkBigGeAYkBngGdAYoBiwGfAYoBnwGeAYsBjAGgAYsBoAGfAYwBjQGhAYwBoQGgAY0BjgGiAY0BogGhAY4BjwGjAY4BowGiAaQBpQGnAaQBpwGmAaYBpwGpAaYBqQGoAagBqQGrAagBqwGqAaoBqwGtAaoBrQGsAawBrQGvAawBrwGuAa4BrwGxAa4BsQGwAbIBswG1AbIBtQG0AbQBtQG3AbQBtwG2AbYBtwG5AbYBuQG4AbgBuQG7AbgBuwG6AboBuwG9AboBvQG8AbwBvQG/AbwBvwG+AcABwQHDAcABwwHCAcIBwwHFAcIBxQHEAcQBxQHHAcQBxwHGAcYBxwHJAcYByQHIAcgByQHLAcgBywHKAcoBywHNAcoBzQHMAc4BzwHRAc4B0QHQAdAB0QHTAdAB0wHSAdIB0wHVAdIB1QHUAdQB1QHXAdQB1wHWAdYB1wHZAdYB2QHYAdgB2QHbAdgB2wHaAdwB3QHfAdwB3wHeAd4B3wHhAd4B4QHgAeAB4QHjAeAB4wHiAeIB4wHlAeIB5QHkAeQB5QHnAeQB5wHmAeYB5wHpAeYB6QHoAeoB6wHtAeoB7QHsAewB7QHvAewB7wHuAe4B7wHxAe4B8QHwAfAB8QHzAfAB8wHyAfIB8wH1AfIB9QH0AfQB9QH3AfQB9wH2AfgB+QH7AfgB+wH6AfoB+wH9AfoB/QH8AfwB/QH/AfwB/wH+Af4B/wEBAv4BAQIAAgACAQIDAgACAwICAgICAwIFAgICBQIEAgYCBwIJAgYCCQIIAggCCQILAggCCwIKAgoCCwINAgoCDQIMAgwCDQIPAgwCDwIOAg4CDwIRAg4CEQIQAhACEQITAhACEwISAhQCFQIXAhQCFwIWAhYCFwIZAhYCGQIYAhgCGQIbAhgCGwIaAhoCGwIdAhoCHQIcAhwCHQIfAhwCHwIeAh4CHwIhAh4CIQIgAiICIwIlAiICJQIkAiQCJQInAiQCJwImAiYCJwIpAiYCKQIoAigCKQIrAigCKwIqAioCKwItAioCLQIsAiwCLQIvAiwCLwIuAjACMQIzAjACMwIyAjICMwI1AjICNQI0AjQCNQI3AjQCNwI2AjYCNwI5AjYCOQI4AjgCOQI7AjgCOwI6AjoCOwI9AjoCPQI8Aj4CPwJBAj4CQQJAAkACQQJDAkACQwJCAkICQwJFAkICRQJEAkQCRQJHAkQCRwJGAkYCRwJJAkYCSQJIAkgCSQJLAkgCSwJKAkwCTQJPAkwCTwJOAk4CTwJRAk4CUQJQAlACUQJTAlACUwJSAlICUwJVAlICVQJUAlQCVQJXAlQCVwJWAlYCVwJZAlYCWQJYAloCWwJdAloCXQJcAlwCXQJfAlwCXwJeAl4CXwJhAl4CYQJgAmACYQJjAmACYwJiAmICYwJlAmICZQJkAmQCZQJnAmQCZwJmAnECaAJyAnECcgJ7AmgCaQJzAmgCcwJyAmkCagJ0AmkCdAJzAmoCawJ1AmoCdQJ0AmsCbAJ2AmsCdgJ1AmwCbQJ3AmwCdwJ2Am0CbgJ4Am0CeAJ3Am4CbwJ5Am4CeQJ4Am8CcAJ6Am8CegJ5AnACcQJ7AnACewJ6AnsCcgJ8AnsCfAKFAnICcwJ9AnICfQJ8AnMCdAJ+AnMCfgJ9AnQCdQJ/AnQCfwJ+AnUCdgKAAnUCgAJ/AnYCdwKBAnYCgQKAAncCeAKCAncCggKBAngCeQKDAngCgwKCAnkCegKEAnkChAKDAnoCewKFAnoChQKEAoUCfAKGAoUChgKPAnwCfQKHAnwChwKGAn0CfgKIAn0CiAKHAn4CfwKJAn4CiQKIAn8CgAKKAn8CigKJAoACgQKLAoACiwKKAoECggKMAoECjAKLAoICgwKNAoICjQKMAoMChAKOAoMCjgKNAoQChQKPAoQCjwKOApACkQKTApACkwKSApICkwKVApIClQKUApQClQKXApQClwKWApgCmQKbApgCmwKaApoCmwKdApoCnQKcApwCnQKfApwCnwKeAqACoQKjAqACowKiAqICowKlAqICpQKkAqQCpQKnAqQCpwKmAqgCqQKrAqgCqwKqAqoCqwKtAqoCrQKsAqwCrQKvAqwCrwKuArACsQKzArACswKyArICswK1ArICtQK0ArQCtQK3ArQCtwK2ArgCuQK7ArgCuwK6AroCuwK9AroCvQK8ArwCvQK/ArwCvwK+AsACwQLDAsACwwLCAsICwwLFAsICxQLEAsQCxQLHAsQCxwLGAsgCyQLLAsgCywLKAsoCywLNAsoCzQLMAswCzQLPAswCzwLOAtAC0QLTAtAC0wLSAtIC0wLVAtIC1QLUAtQC1QLXAtQC1wLWAtgC2QLbAtgC2wLaAtoC2wLdAtoC3QLcAtwC3QLfAtwC3wLeAuAC4QLjAuAC4wLiAuIC4wLlAuIC5QLkAuQC5QLnAuQC5wLmAugC6QLrAugC6wLqAuoC6wLtAuoC7QLsAuwC7QLvAuwC7wLuAvAC8QLzAvAC8wLyAvIC8wL1AvIC9QL0AvQC9QL3AvQC9wL2AvgC+QL7AvgC+wL6AvoC+wL9AvoC/QL8AvwC/QL/AvwC/wL+AgADAQMDAwADAwMCAwIDAwMFAwIDBQMEAwQDBQMHAwQDBwMGAwgDCQMLAwgDCwMKAwoDCwMNAwoDDQMMAwwDDQMPAwwDDwMOAxADEQMTAxADEwMSAxIDEwMVAxIDFQMUAxQDFQMXAxQDFwMWAxgDGQMbAxgDGwMaAxoDGwMdAxoDHQMcAxwDHQMfAxwDHwMeAyADIQMjAyADIwMiAyIDIwMlAyIDJQMkAyQDJQMnAyQDJwMmAygDKQMrAygDKwMqAyoDKwMtAyoDLQMsAywDLQMvAywDLwMuAzADMQMzAzADMwMyAzIDMwM1AzIDNQM0AzQDNQM3AzQDNwM2AzgDOQM7AzgDOwM6AzoDOwM9AzoDPQM8AzwDPQM/AzwDPwM+A0ADQQNDA0ADQwNCA0IDQwNFA0IDRQNEA0QDRQNHA0QDRwNGA0gDSQNLA0gDSwNKA0oDSwNNA0oDTQNMA0wDTQNPA0wDTwNOA1ADUQNTA1ADUwNSA1IDUwNVA1IDVQNUA1QDVQNXA1QDVwNWA1gDWQNbA1gDWwNaA1oDWwNdA1oDXQNcA1wDXQNfA1wDXwNeA2ADYQNjA2ADYwNiA2IDYwNlA2IDZQNkA2QDZQNnA2QDZwNmA2gDaQNrA2gDawNqA2oDawNtA2oDbQNsA2wDbQNvA2wDbwNuA3ADcQNzA3ADcwNyA3IDcwN1A3IDdQN0A3QDdQN3A3QDdwN2A3gDeQN7A3gDewN6A3oDewN9A3oDfQN8A3wDfQN/A3wDfwN+A4ADgQODA4ADgwOCA4IDgwOFA4IDhQOEA4QDhQOHA4QDhwOGA4gDiQOLA4gDiwOKA4oDiwONA4oDjQOMA4wDjQOPA4wDjwOOA5ADkQOTA5ADkwOSA5IDkwOVA5IDlQOUA5QDlQOXA5QDlwOWA5gDmQObA5gDmwOaA5oDmwOdA5oDnQOcA5wDnQOfA5wDnwOeA6ADoQOjA6ADowOiA6IDowOlA6IDpQOkA6QDpQOnA6QDpwOmA6gDqQOrA6gDqwOqA6oDqwOtA6oDrQOsA6wDrQOvA6wDrwOuA7MDsAO0A7MDtAO3A7ADsQO1A7ADtQO0A7EDsgO2A7EDtgO1A7IDswO3A7IDtwO2A7cDtAO4A7cDuAO7A7QDtQO5A7QDuQO4A7UDtgO6A7UDugO5A7YDtwO7A7YDuwO6A7sDuAO8A7sDvAO/A7gDuQO9A7gDvQO8A7kDugO+A7kDvgO9A7oDuwO/A7oDvwO+A78DvAPAA78DwAPDA7wDvQPBA7wDwQPAA70DvgPCA70DwgPBA74DvwPDA74DwwPCA8MDwAPEA8MDxAPHA8ADwQPFA8ADxQPEA8EDwgPGA8EDxgPFA8IDwwPHA8IDxwPGA8cDxAPIA8cDyAPLA8QDxQPJA8QDyQPIA8UDxgPKA8UDygPJA8YDxwPLA8YDywPKA8sDyAPMA8sDzAPPA8gDyQPNA8gDzQPMA8kDygPOA8kDzgPNA8oDywPPA8oDzwPOA88DzAPQA88D0APTA8wDzQPRA8wD0QPQA80DzgPSA80D0gPRA84DzwPTA84D0wPSA9MD0APUA9MD1APXA9AD0QPVA9AD1QPUA9ED0gPWA9ED1gPVA9ID0wPXA9ID1wPWA9cD1APYA9cD2APbA9QD1QPZA9QD2QPYA9UD1gPaA9UD2gPZA9YD1wPbA9YD2wPaA9sD2APcA9sD3APfA9gD2QPdA9gD3QPcA9kD2gPeA9kD3gPdA9oD2wPfA9oD3wPeA98D3APgA98D4APjA9wD3QPhA9wD4QPgA90D3gPiA90D4gPhA94D3wPjA94D4wPiA+MD4APkA+MD5APnA+AD4QPlA+AD5QPkA+ED4gPmA+ED5gPlA+ID4wPnA+ID5wPmA+cD5APoA+cD6APrA+QD5QPpA+QD6QPoA+UD5gPqA+UD6gPpA+YD5wPrA+YD6wPqA+sD6APsA+sD7APvA+gD6QPtA+gD7QPsA+kD6gPuA+kD7gPtA+oD6wPvA+oD7wPuA+8D7APwA+8D8APzA+wD7QPxA+wD8QPwA+0D7gPyA+0D8gPxA+4D7wPzA+4D8wPyA/MD8AP0A/MD9AP3A/AD8QP1A/AD9QP0A/ED8gP2A/ED9gP1A/ID8wP3A/ID9wP2A/cD9AP4A/cD+AP7A/QD9QP5A/QD+QP4A/UD9gP6A/UD+gP5A/YD9wP7A/YD+wP6A7ADsQOyA/gD+gP5A7ADsgOzA/gD+wP6A/8D/AMABP8DAAQDBPwD/QMBBPwDAQQABP0D/gMCBP0DAgQBBP4D/wMDBP4DAwQCBAMEAAQEBAMEBAQHBAAEAQQFBAAEBQQEBAEEAgQGBAEEBgQFBAIEAwQHBAIEBwQGBAcEBAQIBAcECAQLBAQEBQQJBAQECQQIBAUEBgQKBAUECgQJBAYEBwQLBAYECwQKBAsECAQMBAsEDAQPBAgECQQNBAgEDQQMBAkECgQOBAkEDgQNBAoECwQPBAoEDwQOBA8EDAQQBA8EEAQTBAwEDQQRBAwEEQQQBA0EDgQSBA0EEgQRBA4EDwQTBA4EEwQSBBMEEAQUBBMEFAQXBBAEEQQVBBAEFQQUBBEEEgQWBBEEFgQVBBIEEwQXBBIEFwQWBBcEFAQYBBcEGAQbBBQEFQQZBBQEGQQYBBUEFgQaBBUEGgQZBBYEFwQbBBYEGwQaBBsEGAQcBBsEHAQfBBgEGQQdBBgEHQQcBBkEGgQeBBkEHgQdBBoEGwQfBBoEHwQeBB8EHAQgBB8EIAQjBBwEHQQhBBwEIQQgBB0EHgQiBB0EIgQhBB4EHwQjBB4EIwQiBCMEIAQkBCMEJAQnBCAEIQQlBCAEJQQkBCEEIgQmBCEEJgQlBCIEIwQnBCIEJwQmBCcEJAQoBCcEKAQrBCQEJQQpBCQEKQQoBCUEJgQqBCUEKgQpBCYEJwQrBCYEKwQqBCsEKAQsBCsELAQvBCgEKQQtBCgELQQsBCkEKgQuBCkELgQtBCoEKwQvBCoELwQuBC8ELAQwBC8EMAQzBCwELQQxBCwEMQQwBC0ELgQyBC0EMgQxBC4ELwQzBC4EMwQyBDMEMAQ0BDMENAQ3BDAEMQQ1BDAENQQ0BDEEMgQ2BDEENgQ1BDIEMwQ3BDIENwQ2BDcENAQ4BDcEOAQ7BDQENQQ5BDQEOQQ4BDUENgQ6BDUEOgQ5BDYENwQ7BDYEOwQ6BDsEOAQ8BDsEPAQ/BDgEOQQ9BDgEPQQ8BDkEOgQ+BDkEPgQ9BDoEOwQ/BDoEPwQ+BD8EPARABD8EQARDBDwEPQRBBDwEQQRABD0EPgRCBD0EQgRBBD4EPwRDBD4EQwRCBEMEQAREBEMERARHBEAEQQRFBEAERQREBEEEQgRGBEEERgRFBEIEQwRHBEIERwRGBPwD/QP+A0QERgRFBPwD/gP/A0QERwRGBE0ESAROBE0ETgRTBEgESQRPBEgETwROBEkESgRQBEkEUARPBEoESwRRBEoEUQRQBEsETARSBEsEUgRRBEwETQRTBEwEUwRSBFMETgRUBFMEVARZBE4ETwRVBE4EVQRUBE8EUARWBE8EVgRVBFAEUQRXBFAEVwRWBFEEUgRYBFEEWARXBFIEUwRZBFIEWQRYBFkEVARaBFkEWgRfBFQEVQRbBFQEWwRaBFUEVgRcBFUEXARbBFYEVwRdBFYEXQRcBFcEWAReBFcEXgRdBFgEWQRfBFgEXwReBF8EWgRgBF8EYARlBFoEWwRhBFoEYQRgBFsEXARiBFsEYgRhBFwEXQRjBFwEYwRiBF0EXgRkBF0EZARjBF4EXwRlBF4EZQRkBGoEZgRrBGoEawRvBGYEZwRsBGYEbARrBGcEaARtBGcEbQRsBGgEaQRuBGgEbgRtBGkEagRvBGkEbwRuBG8EawRwBG8EcAR0BGsEbARxBGsEcQRwBGwEbQRyBGwEcgRxBG0EbgRzBG0EcwRyBG4EbwR0BG4EdARzBGYEZwRoBHAEcgRxBGYEaARpBHAEcwRyBGYEaQRqBHAEdARzBHoEdQR7BHoEewSABHUEdgR8BHUEfAR7BHYEdwR9BHYEfQR8BHcEeAR+BHcEfgR9BHgEeQR/BHgEfwR+BHkEegSABHkEgAR/BIAEewSBBIAEgQSGBHsEfASCBHsEggSBBHwEfQSDBHwEgwSCBH0EfgSEBH0EhASDBH4EfwSFBH4EhQSEBH8EgASGBH8EhgSFBIYEgQSHBIYEhwSMBIEEggSIBIEEiASHBIIEgwSJBIIEiQSIBIMEhASKBIMEigSJBIQEhQSLBIQEiwSKBIUEhgSMBIUEjASLBIwEhwSNBIwEjQSSBIcEiASOBIcEjgSNBIgEiQSPBIgEjwSOBIkEigSQBIkEkASPBIoEiwSRBIoEkQSQBIsEjASSBIsEkgSRBJcEkwSYBJcEmAScBJMElASZBJMEmQSYBJQElQSaBJQEmgSZBJUElgSbBJUEmwSaBJYElwScBJYEnASbBJwEmASdBJwEnQShBJgEmQSeBJgEngSdBJkEmgSfBJkEnwSeBJoEmwSgBJoEoASfBJsEnAShBJsEoQSgBJMElASVBJ0EnwSeBJMElQSWBJ0EoASfBJMElgSXBJ0EoQSgBA=='),caps=[];
 let j=0;
 const byte=()=>bytes.charCodeAt(j++);
 const word=()=>byte()+256*byte();
 const metres=()=>((word()<<16)>>16)*.001;
 while(j<bytes.length){
 const id=byte(),n=word(),count=word()*3;
 const p=new Float32Array(n*6),ix=new Uint16Array(count);
 for(let k=0;k<p.length;k+=6){
 p[k]=metres();p[k+1]=metres();p[k+2]=metres();
 p[k+3]=byte()/255;p[k+4]=byte()/255;p[k+5]=byte()/255
 }
 for(let k=0;k<count;k++)ix[k]=word();
 caps[id]={p,ix}
 }
 return caps
 })();
 function dressHead63(m,hw,ht){
 const {p,ix}=caps63[m.hat],offset=pos.length/3;
 const variance=.014*sin(m.id*5.46);
 for(let k=0;k<p.length;k+=6){
 const x=p[k]*hw,y=p[k+1]*ht,z=p[k+2];
 // The lining is snug at the temples. Keep cords outside the cheek.
 pos.push(...world([x,1.521+y+variance*x,.01+z]));
 col.push(p[k+3],p[k+4],p[k+5])
 }
 for(let k=0;k<ix.length;k++)idx.push(offset+ix[k]);
 m.headwear63={first:offset,last:pos.length/3,triangles:ix.length/3}
 }

 /* 衣冠行裝：手機版保留髮際、髮簪、帽帶、衣襟與手指輪廓；帽子在打包時減面。 */
 function millinery(m,hair){
 const {hat:j,woman}=m;const skin=portraitSkin65.get(m.skin)??m.skin;
 // Sweep the hair into the hat, recessing the temples and tapering the locks in front of each ear.
 const hw=[1,.96,1.047,.96,.993,.948][m.face],ht=[1,1.041,.989,1,.961,1.023][m.face];
 const wave=Math.sin(3*m.id),dye=m.age?0xb39d84:woman?0x6b4a4c:0x5e443c;
 function cap(a,v){
 const f=cos(a),rear=sm(.08,.96,-f);
 const line=1.734-.552*f+(.016+.011*wave)*cos(6*a)+.021*wave*sin(4*a)
     +.024*cos(2*a+wave)+.026*wave-.035*woman+(m.id%3===1?.044:m.id%3===0?-.035:.015)*cos(8*a+wave)*max(0,f)**9;
 const q=(v+.13*v*(1-v))*line,bulge=1+.011*sin(a*11+q*1.7)*sin(q)+.009*sin(a*17-q*.61)*sin(q);
 const turn=rear*sm(.71,1,v),lining=(j===1||j===2)?.027*sm(.49,.84,cos(q)):0;
 return [.128*hw*sin(a)*sin(q)*bulge*(1-.076*turn),1.521+.183*ht*cos(q)+.002*turn-lining,.01+(.15-lining*.58)*cos(a)*sin(q)*bulge+.037*turn]
 }
 const free=!caps63[j],hu=free?32:22,hv=free?7:5;
 surface(hu,hv,(u,v)=>cap(tau*u,v),(u,v)=>m.age?tint(hair,0xf3e6c9,.24+.28*max(0,sin(u*tau*8+v*2.2))+.074*sin(u*tau*3+m.id)+.09*sm(.7,1,v)):tint(hair,dye,.061+.101*sin(69.115*u+3*v)+.20*sm(.71,1,v)+.16*pow(sin(v*PI),3)));
 // Turn the nape and hairline back into the head rather than ending in a sharp edge.
 surface(hu,1,(u,v)=>{const [x,y,z]=cap(tau*u,1);return [x*(1-.16*v),y+(y<1.52?.012:-.011)*v,.01+(z-.01)*(1-.19*v)]},shade(hair,.93));
 // A layered sweep from the parting to each temple.
 if(woman){
 const split=[.22,-.29,.038,.0,-.10][m.id%5];
 for(const s of [-1,1]){
 const curl=(u,t)=>{
 const end=1.24+.075*wave*s,flow=sin(t*PI),a=mix(split,end*s,t)+.097*s*sin(PI*u)*flow-.095*s*u*t;
 const blend=sin(PI*u),fringe=m.hat===11||m.hat===17;
 const q=1.14+.47*t*t-(.25+.124*(1-t))*u + .063*(1-t) + (fringe?.145:.04)*flow-.042*s*wave*flow+(fringe?.096:.049)*cos(t*9.4)*flow*(1-u);
 const b=1.012+.072*blend*(.23+.77*flow)-.042*u*u+.043*flow-.059*(1-u)**6;
 return [.128*hw*sin(a)*sin(q)*b,1.521+.186*ht*cos(q)*b,.011+.15*cos(a)*sin(q)*b]
 };
 surface(3,9,curl,(u,t)=>tint(hair,dye,.11+.26*sin(PI*u)+.16*cos(PI*t*4+u*.6)));
 for(let k=1;k<=2;k++)line(9,t=>curl(k/3,t),tint(hair,dye,k===1?.25:.65))
 }}
 for(let s of [-1,1]){
 // Thin, crescent side locks. Each ribbon turns from the temple to follow the cheek.
 for(let k=0;k<3;k++){
 const strand=(a,t)=>{
 const w=(1-t)**.75,depth=.066-.010*k+.016*sin(PI*t)-.011*t*t;
 return [s*(hw*(.108+.012*sin(PI*t*.86)-.007*t)+.0066*w*sin(a*tau)+.002*k),1.57-(.073+.011*k+(woman?.011:0)+wave*.008)*t,depth+.012*w*cos(a*tau)]};
 surface(4,3,strand,(u,t)=>tint(hair,dye,.124+.13*k+.054*sin(t*6.27)))
 }
 // Tapering helix, inner bowl and lobe, in the same local frame as the earrings.
 const earX=.116*hw;
 const ear=(u,t)=>{
 const a=u*tau,r=sin(t*PI*.53),y=cos(a)*r,x=sin(a)*r;
 const z=.019*(1-t)+.009*Math.exp(-(((t-.64)*7)**2))-.009*Math.exp(-(((t-.23)*5)**2));
 return [s*(earX+.020*x*(1+.21*y)+.005*y+.42*z),1.488+.031*y,.027-.012*x+.86*z-.007*y]};
 surface(9,4,ear,(u,t)=>tint(shade(skin,.969),0xaa5340,.47*(1-sm(.16,.59,t))+.074));
 ball(earX*s,1.486,.015,.016,.027,.014,shade(skin,.929),7,4);
 if(woman){let x=s*(earX+.004);ball(x,1.465,.032,.005,.005,.005,brass,5,3);beam([x,1.465,.032],[x,1.429,.032],.0023,brass);ball(x,1.425,.032,.0075,.012,.0075,0xffe8ae,6,4)}
 }
 // Only draw short strokes on the actual hair surface, never outside the silhouette.
 for(let i=1;i<hu;i+=2){const a=i*tau/hu;line(free?4:2,t=>{const [x,y,z]=cap(a,mix(1,free?3/7:.6,t));return [x*1.002,y+.0002,.01+(z-.01)*1.002]},i%4===1?tint(hair,dye,m.age?.53:.39):shade(hair,.7))}
  if(caps63[j])dressHead63(m,hw,ht);
 else{
 const gy=j===13?1.772:j===17?1.524:1.684,gz=j===17?-.117:-.061;
 /* 髮髻：一束一束繞上去的 */
 const coil=(x,y,z,w,h,d,turns=1.2,n=5)=>{const g=(u,v,k=1)=>{const q=u*tau,e=sin(PI*mix(.03,.97,v)),r=1+.036*cos(n*(q+turns*PI*v))*e;return [x+w*r*k*cos(q)*e,y-h*cos(PI*v),z+d*r*k*sin(q)*e]};surface(n===4?14:18,j===13?9:7,g,(u,v)=>tint(hair,dye,.10+.32*pow(.5+.5*cos(n*(u*tau+turns*PI*v)),2)+.10*v))};
 const band=(x,y,z,w,d,c)=>limb(Array.from({length:11},(_,k)=>{const q=k/10*tau;return [x+w*cos(q),y,z+d*sin(q),.0085]}),c,4,1);
 /* 小花：五片花瓣，貼著頭髮朝外開 */
 const bloom=(p,n,k,c)=>{n=unit64(n);const a=unit64(cross64(n,[.13,1,.2])),b=cross64(n,a);for(let i=0;i<5;i++){const q=i*tau/5+k*9;surface(2,2,(u,v)=>{const w=(u-.5)*1.15*sin(PI*min(1,.12+.80*v)),r=k*v,x=r*cos(q)-k*.62*w*sin(q),y=r*sin(q)+k*.62*w*cos(q);return add64(add64(add64(p,a,x),b,y),n,k*(.10+.42*v*v-.25*w*w))},(u,v)=>shade(c,.80+.30*v))}ball(...add64(p,n,k*.16),k*.24,k*.24,k*.24,0xf2c65a,4,3)};
 const onHair=(a,v)=>{const p=cap(a,v);return [p,[p[0],p[1]-1.56,p[2]-.01]]};
 if(j===11)for(let s of [-1,1]){coil(s*.097,1.692,-.044,.066,.082,.070,s*1.2,4);band(s*.090,1.640,-.042,.046,.046,m.trim)}
 else if(j===17){coil(.0,gy,gz,.099,.092,.080,.9,5);band(0,gy+.062,gz+.024,.060,.045,m.trim)}
 else{const w=j===15?.133:.099,h=j===13?.152:.101;coil(.010,gy,gz,w,h,.104,j===13?2.1:1.3,j===15?6:5);band(.008,j===13?1.690:1.652,gz+.012,w*.70,.078,j===12||j===15?m.trim:brass);
 if(j===12||j===15){const y0=1.700,z0=.052;surface(10,2,(u,v)=>{const q=(u-.5)*2.5;return [(.050+.016*v)*sin(q),y0-.012+(.020+.034*v)*cos(q),z0+.012-.020*v]},(u,v)=>shade(v>.9?0xf2d08a:brass,.84+.2*v));for(let k=-3;k<=3;k++)stroke([[.040*sin(k*.36),y0-.010+.020*cos(k*.36),z0+.016],[.064*sin(k*.36),y0-.012+.052*cos(k*.36),z0-.004]],0x7a5232)}} // 梳子
 if(j===14||j===16||j===13||j===10){ // 髮簪：穿過髮髻，兩頭只露出一小截
 const A=[-.104,gy-.026,gz+.012],Z=[.119,gy+.030,gz+.012];limb([[...A,.0045],[...mid64(A,Z,.5),.0055],[...Z,.0045]],brass,5,1);ball(...A,.010,.010,.010,brass,5,3);
 bloom(Z,[.8,.45,.35],j===14?.027:.031,[0xf3e2c0,0xe89a86,0xf0c26a,0xd8d0e0][(m.id+j)%4]);if(j===13)bloom(add64(Z,[-.014,-.030,.018]),[.6,-.1,.75],.020,0xf3e2c0);
 if(j===16)for(let k=0;k<3;k++){const x=Z[0]-.010+.011*k,y=Z[1]-.022,l=.052-.010*abs(k-1);beam([x,y,Z[2]+.010],[x,y-l,Z[2]+.012],.0016,brass,.0016,4);ball(x,y-l-.005,Z[2]+.012,.0052,.0075,.0052,k===1?0xc4402b:0xf0dca8,4,3)}}
 if(j===10||j===11||j===15||j===17){const c=j===10?0xbc4030:0xf0cfa6,sd=j===11?1:-1;for(const [a,v,k] of [[1.02,.60,.030],[1.32,.70,.023],[.80,.50,.019]])bloom(...onHair(sd*a,v),k,k<.02?shade(c,1.12):c);for(const a of [1.16,.72])surface(2,2,(u,v)=>{const [p,n]=onHair(sd*(a+.10*(u-.5)*sin(PI*v)),.62+.16*v);return add64(p,unit64(n),.007+.010*v)},0x6f8450)}
 if(j===17||j===11)for(let s of [-1,1]){limb([[.098*s,1.555,-.050,.030],[.112*s,1.42,-.066,.034],[.118*s,1.28,-.082,.028],[.114*s,1.150,-.090,.012]],(u,v)=>tint(hair,dye,.10+.24*pow(.5+.5*cos(u*tau*3+v*4),2)),7,2);limb(Array.from({length:9},(_,k)=>{const q=k/8*tau;return [.116*s+.032*cos(q),1.312,-.080+.032*sin(q),.0065]}),m.trim,4,1)}
 }
 if(!woman&&(m.age||m.role===7)&&j!==5){
 const h=m.age?.138+.044*sin(m.id*7):.074;
 for(let s of [-1,1]){
 // Swept moustache flows from either side of the philtrum.
 surface(6,6,(u,v)=>{
 const x=.002+.061*v,w=.0008+.008*sin(PI*v)**.65+.0056*(1-v);
 return [s*(x+w*sin(u*tau)*v),1.446-.033*v-.012*sin(PI*v)+.016*v*v+w*sin(u*tau)*(1.-v),.138-.023*v*v+w*cos(u*tau)]},
 (u,v)=>tint(hair,0xc9b795,(.18+.119*cos(u*17))*(m.age?1:.21)));
 }
 surface(10,5,(u,v)=>{
 let a=u*tau,r=(1.-v)**.702;
 return [.043*sin(a)*r+.012*v*v,1.409-h*v+.006*abs(sin(a))*r-.008*cos(a)*r,.108+.026*cos(a)*r+.021*sin(PI*v)+.026*v*v]},
 (u,v)=>tint(hair,0xc5b694,(m.age?.176:.04)*(1+cos(41*u))*(.6+v)));
 }
 }


 // waist level, hem, pleated width, cuff, lapel, sleeve cut
 const styles=[
 [.91,.545,.244,.071,0,.81],[.93,.191,.294,.098,0,.76],[.982,.103,.322,.112,1,.85],[.929,.163,.286,.128,2,.7],
 [.919,.257,.251,.092,0,.86],[1.122,.092,.331,.085,1,.97],[1.043,.154,.302,.118,0,.77],[.842,.482,.218,.079,2,.88],
 [.967,.278,.308,.142,2,.67],[1.066,.084,.337,.175,0,.71],[1.026,.171,.305,.076,1,.83],[.99,.157,.272,.063,0,.95]];
 /* ===== 衣服、手（主委 12/27 03:52「人物可以修嗎」）=====
    以前：身體、肩膀、袖子各是一塊硬塊，貼在一起會一塊深一塊淺；領子陷進胸口斷掉；手是一顆蛋。
    現在：肩膀是斜的、袖子從肩膀一路順下來、領子貼著身體的面走、手有手掌和手指。骨頭的位置沒有動。 */
 const add64=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot64=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit64=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},cross64=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mid64=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
 /* 貼著曲面走的布條：領子、滾邊、飄帶。B(q,v) 是衣服的面，path(t) 給 [q,v] */
 function tape64(B,path,n,half,lift,c,shift=0,edge=.62){
 const e=.004,rows=Array.from({length:n+1},(_,j)=>{const t=j/n,[q,v]=path(t),p=B(q,v),du=add64(B(q+e,v),B(q-e,v),-1),dv=add64(B(q,min(1,v+e)),B(q,max(0,v-e)),-1);let N=unit64(cross64(du,dv));if(N[0]*sin(q)+N[2]*cos(q)<0)N=N.map(x=>-x);
 const a=path(max(0,t-.01)),b=path(min(1,t+.01)),T=unit64(add64(B(b[0],b[1]),B(a[0],a[1]),-1));return [p,N,unit64(cross64(N,T)),typeof half==='function'?half(t):half]});
 const P=(u,j,k=1)=>{const [p,N,S,h]=rows[j];return add64(add64(p,S,shift+(u-.5)*2*h),N,lift*k*(1-.42*pow(abs(2*u-1),3)))};
 surface(2,n,(u,v)=>P(u,Math.round(v*n)),c);
 if(edge)for(const u of [0,1])line(n,v=>P(u,Math.round(v*n),1.08),shade(c,edge))}
 /* 手：d 手指的方向、n 手心朝哪裡、fold 手指彎多少（1＝握拳）、g 握著的東西的方向 */
 function hand64(H,d,n,s,skin,fold,wide=1){
 n=unit64(add64(n,d,-dot64(n,d)));const b=cross64(d,n).map(x=>x*s),at=(x,y,z)=>add64(add64(add64(H,d,x),n,y),b,z),k=wide,tip=shade(skin,1.03),R=[[-.062,.021,.019],[-.040,.022,.020],[-.016,.032,.021],[.012,.036,.019],[.030,.033,.014]],off=-.024*fold;
 surface(9,4,(u,v)=>{const [x,w,h]=R[Math.round(v*4)],a=u*tau;return at(x*k,off*sm(-.05,.0,x)+h*k*sin(a),w*k*cos(a))},(u,v)=>shade(skin,.93+.06*sin(u*tau)+.03*v));
 for(let i=0;i<4;i++){const z=(i-1.5)*.0168*k,l=[.050,.058,.054,.042][i]*k,f=fold*(1+.06*i)+.10,q=[f*.75,f*1.75,f*2.75];let x=.024*k,y=off;const P=[[...at(x-.010,y,z),.0100*k]];for(let j=0;j<3;j++){const L=l*[.44,.32,.26][j];x+=L*cos(q[j]);y+=L*sin(q[j]);P.push([...at(x,y,z*(1-.05*j)),[.0098,.0088,.0066][j]*k])}limb(P,(u,v)=>shade(v>.8?tip:skin,.90+.07*sin(u*tau)+.05*v),5,1)}
 const f=.35+fold*.75;limb([[...at(-.018*k,off+.006,.026*k),.0125*k],[...at(.004*k,off+.016+.008*fold,.042*k),.0115*k],[...at(.026*k,off+.022+.018*fold,(.046-.020*fold)*k),.0100*k],[...at(.042*k,off+.026+.022*fold,(.040-.030*fold)*k),.0070*k]],(u,v)=>shade(skin,.92+.08*v),5,1)}

 function dress(m){
 const {coat:i,robe,trim,skin,woman,pose}=m;
 let [waist,hem,wide,cuff,lap,fall]=styles[i],chest=woman?.172:.194,belt=woman?.131:.15,fold=i===5||i===6||i===9?14:9;
 const skirt=woman&&i!==2?m.skirt:robe,dark=shade(robe,.60),plain=0xe9dcc0;
 for(let s of [-1,1]){
 let i=m.base+(s<0?4:7),x=s*.086;
 beam([x,.766,0],[x,.42,0],m.coat===7?.1:.088,0x49352a,.067,8);
 ball(x,.424,0,.068,.073,.066,0x47342b,7,4);bind(i);
 beam([x,.42,0],[x,.086,0],.068,hem>.28?0x695448:0x46352a,.053,8);
 if(hem>.28)for(let j=0;j<3;j++)beam([x,.125+.044*j,0],[x,.141+.044*j,0],.063,0xaa987b,.064,8);
 bind(i+1);
 /* 布鞋：鞋頭微微翹，白底，鞋口一圈 */
 const f=(u,v)=>{const q=u*tau,z=-.085+.262*v,w=.058*pow(sin(PI*min(1,.10+v*.86)),.55)*(1-.22*v),h=mix(.058,.030,sm(.30,.85,v)),y=.022+h*.5+.020*sm(.72,1,v);return [x+w*cos(q)+.004*s*sin(PI*v),y+h*.62*sin(q)*(sin(q)<0?.62:1),z]};
 surface(10,7,f,(u,v)=>shade(0x322825,.92+.22*max(0,sin(u*tau))));surface(12,1,(u,v)=>{const q=u*tau,z=.046+.133*cos(q),w=.056*pow(max(0,1-pow(abs(cos(q)),3.2)),.5)*(1-.16*cos(q));return [x+(w+.004)*Math.sign(sin(q)||1),.004+.022*v+.020*sm(.10,.18,z),z]},0xd8c8a6);
 bind(i+2)
 }
 {const i=(m.base+6)*16+12;palette[i+1]=hem;palette[i+2]=waist;palette[i+3]=wide;palette[i+49]=belt}
 /* 裙襬、袍襬。f0＝不算褶子的面，外面再加的東西都照 f0 往外放，才不會被褶子戳破 */
 const plait=.012+.009*woman,f=(u,v,o=0)=>{let a=u*tau,w=mix(wide,belt,v)+o+(o?0:plait*(1-v)*cos(fold*a+.6*v));
 return [w*sin(a),mix(hem,waist,v)+.017*sin(6*a)*(1-v),.722*w*cos(a)+.02*(1-v)*sin(a)]},N=fold===14?56:45,out=v=>.007+(plait+.010)*(1-v),over=(q,v)=>f(q/tau,v,out(v));
 surface(N,6,(u,v)=>f(u,v),(u,v)=>shade(skirt,.92+.112*cos(u*fold*tau)+.043*sin(u*3*tau)));
 for(let p=0;p<fold;p++)line(6,v=>f((p+.5)/fold,.94*v).map((x,j)=>j===1?x:x*1.004),shade(skirt,.68));
 {const edge=i===3||i===9?color(trim):shade(skirt,.74);surface(N,1,(u,v)=>{const p=f(u,.052*v);return [p[0]*1.006,p[1],p[2]*1.008]},edge);line(N,u=>{const p=f(u,.052);return [p[0]*1.012,p[1],p[2]*1.014]},shade(edge,.62))}
 const parted=i===2||i===4||i===10||i===5,jacket=v=>.012+(plait+.016)*sm(1,.62,v);
 if(parted){
 let k=i===10?.63:i===5?.69:i===4?.29:.135;
 for(let s of [-1,1]){
 let side=(u,v)=>{let a=(.10+.20*(1-v)+u*(PI-.10-.20*(1-v)))*s,h=k+(1-k)*v,w=mix(wide,belt,h)+jacket(v)+.006*(1-v)*cos(a*7);return [w*sin(a),mix(hem,waist,h)+.010*sin(5*a)*(1-v),.722*w*cos(a)+.02*(1-h)*sin(a)]};
 surface(26,6,side,(u,v)=>shade(robe,.95+.05*cos(u*22)*(1-v)));
 surface(26,1,(u,v)=>{const p=side(u,.05*v/(1-k));return [p[0]*1.008,p[1],p[2]*1.010]},trim);line(26,u=>{const p=side(u,.05/(1-k));return [p[0]*1.014,p[1],p[2]*1.016]},shade(trim,.6));
 surface(1,8,(u,v)=>{const p=side(.012*u+.0,v);return [p[0]+(u?.016*s:0),p[1],p[2]+.006]},trim);line(8,v=>{const p=side(.012,v);return [p[0]+.016*s,p[1],p[2]+.008]},shade(trim,.6));
 if(s>0)line(7,v=>{const p=side(1,v*.96);return [p[0],p[1],p[2]-.004]},dark);for(let q of [.34,.55,.78])line(5,v=>{const p=side(q+.02*v,v*.86);return [p[0]*1.006,p[1],p[2]*1.008]},dark)}
 }else if(!woman)tape64(over,t=>[.42-.16*t,.03+.95*t],8,.010,.004,i===3||i===9||i===1?color(trim):shade(robe,.80)); // 袍子前面那一片的邊
 const tie=(q0,q1,l,c,w)=>tape64((q,v)=>f(q/tau,v,parted?jacket(max(0,(v-.3)/.7))+.014:out(v)+.004),t=>[mix(q0,q1,pow(t,.8)),.985-l/(waist-hem)*t],7,t=>w*(1+.35*t),.004,c);
 if(woman)for(const s of [-1,1])tie(.07*s,(.20+.05*sin(m.id+s))*s,.37+.05*s,trim,.013);
 else if(m.id%3===0){ // 腰上掛一塊玉佩
 tie(.86,.90,.12,0x7a2f22,.004);const p=f(.90/tau,.985-.15/(waist-hem),out(.6)+.012);surface(10,1,(u,v)=>add64(p,[.024*v*cos(u*tau),.024*v*sin(u*tau),-.012*v*cos(u*tau)]),0x8fae97);tie(.90,.90,.20,0x7a2f22,.003)
 }else if(m.id%3===1&&m.job.kind!=='boat'){const p=f(-.92/tau,.80,out(.8)+.030);ball(p[0],p[1]-.05,p[2],.040,.052,.026,shade(trim,.82),8,5);line(4,t=>[p[0]*(1-.03*t),p[1]+.07*t,p[2]*(1-.03*t)],dark)} // 小錢袋
 bind(m.base+3);

 /* 上身：腰、胸口、斜斜的肩膀、收到脖子，一整片 */
 const deep0=.121+.010*woman,neckR=woman?.060:.068,B=(q,v)=>{let w,d,y;
 if(v<.62){const t=v/.62;w=mix(belt-.004,chest,sm(0,.92,t));d=mix(belt*.74,deep0,sm(0,.92,t));y=mix(waist-.02,1.226,t)}
 else{const t=(v-.62)/.38*PI/2,c=pow(cos(min(t,PI/2-.0001)),.92);w=neckR+(chest-neckR)*c;d=neckR*.98+(deep0-neckR*.98)*pow(cos(min(t,PI/2-.0001)),.75);y=1.226+.082*sin(t)+.058*pow(t/(PI/2),2)}
 return [w*sin(q),y,d*cos(q)+(woman?.010*Math.exp(-pow((v-.50)*6,2))*max(0,cos(q)):0)]};
 surface(26,13,(u,v)=>B(u*tau+PI,v),(u,v)=>shade(robe,.95+.035*cos(u*tau*3+1)*(1-v)));
 for(const s of [-1,1]){line(6,t=>{const p=B(s*(1.22-.55*t),.60-.52*t);return [p[0]*1.012,p[1],p[2]*1.016]},dark);line(5,t=>{const p=B(s*(1.05-.28*t),.40-.32*t);return [p[0]*1.012,p[1],p[2]*1.016]},dark);line(6,t=>{const p=B(PI-s*(1.15-.70*t),.56-.40*t);return [p[0]*1.012,p[1],p[2]*1.016]},dark)}
 /* 脖子：往下微微張開，接到衣服裡 */
 limb([[0,1.300,-.004,neckR*1.10],[0,1.352,0,neckR*.93],[0,1.400,.005,neckR*.86],[0,1.462,.012,neckR*.90]],(u,v)=>shade(skin,.80+.13*sm(1,.25,v)),14,3);
 if(lap===2){ // 圓領：白裡子、滾邊、右肩一顆布扣
 tape64(B,t=>[t*tau+PI,.985],22,.012,.012,plain,.010);tape64(B,t=>[t*tau+PI,.935],22,.014,.013,trim);tape64(B,t=>[-.62-.62*t,.90-.30*t],7,.0045,.006,trim,0,0);for(const t of [.10,.55]){const p=B(-.62-.62*t,.90-.30*t);ball(p[0]*1.05,p[1],p[2]*1.08,.010,.009,.009,shade(trim,.8),6,4)}
 }else if(lap===1){ // 對襟：兩條直的，從脖子後面繞過來直直往下
 for(const s of [-1,1]){const go=t=>t<.42?[s*mix(PI,.42,t/.42),mix(.985,.90,pow(t/.42,3))]:[s*mix(.42,.115,sm(.42,.72,t)),mix(.90,.0,(t-.42)/.58)];tape64(B,go,22,.0125,.007,plain,s*-.017,0);tape64(B,go,22,.0165,.012,trim,s*.004)}
 surface(4,6,(u,v)=>{const p=B((u-.5)*.30,.30+.60*v);return [p[0],p[1],p[2]+.004]},woman?shade(m.skirt,1.12):shade(plain,.93));
 }else for(const s of [1,-1]){ // 交領：左邊蓋右邊，裡面露一截白領子
 const end=s>0?.405:.03,q1=s>0?.085:-.62,go=t=>t<.40?[s*mix(PI,.62,t/.40),mix(.985,.915,pow(t/.40,3))]:[mix(s*.62,s*q1,(t-.40)/.60),mix(.915,end,pow((t-.40)/.60,.92))];
 const up=s>0?.009:.015;tape64(B,go,22,.0120,up-.004,plain,s*-.019,0);tape64(B,go,22,.0165,up,trim,s*.003)}
 /* 腰帶：中間鼓一點，打結或帶扣 */
 const sash=woman?shade(m.skirt,.59):color(0x443128);surface(28,4,(u,v)=>{const b=sin(PI*v);return [(belt+.010+.010*b)*sin(tau*u+PI),waist-.040+.072*v,(belt*.75+.012+.010*b)*cos(tau*u+PI)]},(u,v)=>shade(sash,.88+.20*sin(PI*v)));
 for(const v of [0,1])tape64((q,h)=>[(belt+.012)*sin(q),waist-.05+.10*h,(belt*.75+.014)*cos(q)],t=>[t*tau+PI,.10+.72*v],28,.0045,.004,v?trim:shade(sash,.7),0,0);
 if(woman){const z=.75*belt+.030;for(const s of [-1,1])limb([[0,waist-.004,z,.010],[.026*s,waist+.016,z+.004,.013],[.044*s,waist+.004,z-.002,.011],[.026*s,waist-.012,z+.002,.008],[0,waist-.004,z,.007]],trim,6,2);ball(0,waist-.004,z+.004,.013,.014,.011,shade(trim,.9),7,5)}
 else{box(0,waist-.004,.75*belt+.022,.050,.044,.012,brass);box(0,waist-.004,.75*belt+.028,.030,.024,.006,shade(brass,.62));for(const s of [-1,1])for(let j=1;j<4;j++){const q=s*(.42+.34*j);ball((belt+.021)*sin(q),waist-.004,(belt*.75+.023)*cos(q),.009,.010,.007,brass,6,4)}}
 bind(m.base+1);

 m.arm=(woman?.179:.199)-.047;
 for(let s of [-1,1]){
 const strong=m.job.kind==='porter'&&s>0,trade=m.job.kind==='vendor'&&s<0,work=m.job.kind==='boat',fan=pose===3&&s<0;
 let bend=strong||trade||work||pose===0||fan||pose===4&&s>0;
 let shoulder=[s*m.arm,1.243,0],elbow=strong?[.276,1.073,.142]:[s*(bend?.22:.245),1.014,bend?.07:.013];
 let hand=strong?[.19,1.311,.296]:work?[s*.15,1.062,.342]:trade?[-.168,1.111,.33]:bend?[s*(pose===0?.043:.15),pose===0?1.006:1.188,.264]:[s*.269,.787,.063];
 m.hands.push({elbow,hand});
 let c=i===5?m.skirt:robe,bi=m.base+(s<0?10:12);const re=.058+.27*cuff,cloth=shade(robe,.955),d=unit64(add64(hand,elbow,-1)),ua=unit64(add64(elbow,shoulder,-1));
 /* 上臂：從衣服裡面長出來，順著肩膀彎下去 */
 limb([[s*(chest-.105),1.240,0,.050],[s*(m.arm-.008),1.240,0,.073],[...mid64(shoulder,elbow,.42),mix(.076,re,.42)],[...elbow,re]],(u,v)=>v>.96?shade(c,.955):cloth,12,3);
 if(i===5){const o=elbow,a=unit64(cross64(ua,[0,0,1])),b=cross64(ua,a);limb(Array.from({length:13},(_,j)=>{const q=j/12*tau;return [...add64(add64(add64(o,ua,-.012),a,re*1.03*cos(q)),b,re*1.03*sin(q)),.010]}),trim,5,1)}
 ball(...elbow,re*.965,re*.965,re*.965,shade(c,.955),10,6);bind(bi);
 /* 袖子：越往袖口越寬，寬袖會垂下來 */
 const hang=unit64(add64(abs(d[1])>.75?[s*.10,-.15,-1]:[0,-1,-.12],d,-dot64(abs(d[1])>.75?[s*.10,-.15,-1]:[0,-1,-.12],d))),flat=cross64(d,hang),Q=mid64(elbow,hand,.90),drop=max(0,cuff-.075),sl=(u,v,k=1)=>{const q=u*tau,cu=cos(q),k0=re*(1-.24*pow(1-min(1,v/.22),2)),h=mix(k0,cuff*.92+drop*.55,sm(0,1,v)),b=mix(k0,cuff*.60+.024,sm(0,1,v)),wave=1+.05*v*v*cos(5*q+m.id),low=max(0,cu);
 return add64(add64(add64(mid64(elbow,Q,v),d,(.018-.10*drop)*0+.10*drop*low*v*v),hang,(h*cu*wave+drop*.72*v*v)*k),flat,b*sin(q)*wave*k)};
 surface(16,7,(u,v)=>sl(u,v),(u,v)=>shade(c,.955-.05*max(0,cos(u*tau))*v+.035*cos(u*tau*5)*v));
 const v0=min(.93,fall/.90);surface(16,2,(u,v)=>sl(u,mix(v0,1.0,v),1.022),(u,v)=>shade(trim,.97+.05*cos(u*tau*5)));for(const v of [v0,1])line(16,u=>sl(u,v,1.03),shade(trim,.6));
 surface(16,2,(u,v)=>sl(u,mix(1,.80,v),mix(1,.10,v*v)),shade(trim,.44));
 for(let j=0;j<3;j++)line(5,t=>sl(.18+.10*j+.05*t,.04+.13*j+.36*t,1.012),shade(c,.62));for(let j=0;j<2;j++)line(4,t=>sl(.70+.09*j-.04*t,.02+.10*j+.26*t,1.012),shade(c,.62));
 limb([[...mid64(elbow,hand,.62),.036],[...mid64(elbow,hand,.86),.033],[...mid64(elbow,hand,.93),.031]],plain,9,1); // 白色的裡袖
 /* 手 */
 const inside=[-s,0,0];let n=inside,curl=.42;
 if(trade){n=[0,1,.0];curl=m.id%2?.50:.62}else if(strong){n=cross64([0,0,1],d);curl=1;if(dot64(n,inside)<0)n=n.map(x=>-x)}else if(fan){n=cross64([0,1,0],d);curl=1;if(dot64(n,inside)<0)n=n.map(x=>-x)}else if(work){n=[0,-1,0];curl=m.job.oar?1:.5}else if(pose===0){n=[0,0,-1];curl=.30}else if(pose===2&&s>0){n=inside;curl=1}else if(bend){n=[-s*.75,.55,0];curl=.30}
 hand64(trade?add64(hand,[0,-.022,0]):hand,d,n,s,skin,curl,woman?.93:1.06);
 if(trade){
 let [x,y,z]=hand;
 if(m.id%2){lathe(x,y+.004,z+.018,[[0,.002],[.030,.002],[.034,.014],[.060,.050],[.076,.094],[.071,.094],[.054,.052],[0,.040]],(u,v)=>shade(0x5e937d,.84+.24*v),14);ball(x,y+.092,z+.018,.066,.016,.066,0xe2ca8d,10,4)}
 else{fruit(x,y+.062,z+.020,.056,0xd68634,1,1)}
 }
 bind(bi+1);
 if(fan){
 let fan=(u,v)=>[hand[0]+.218*sin((u-.5)*1.83)*v,hand[1]+.237*cos((u-.5)*1.83)*v,hand[2]+v*.052+.0055*(v>.3?1:0)*((Math.round(u*18)%2)*2-1)];
 surface(18,3,fan,(u,v)=>shade(v<.36?0x9c6b40:0xf0dcb4,(Math.round(u*18)%2?.90:1.04)-.10*sm(.92,1,v)));for(let k=0;k<=18;k+=2)stroke([hand,fan(k/18,1)],wood);line(18,u=>fan(u,1),0x7a2f22);line(18,u=>fan(u,.36),0x7a5232)
 }
 if(pose===2&&s>0){
 let [x,y,z]=hand;const w=(u,v)=>{const q=u*tau,r=mix(.105,.168,pow(v,.8))+.003*sin(q*12+(Math.floor(v*8)%2)*PI);return [x+r*cos(q),y-.302+.176*v,z+r*sin(q)]};
 limb(Array.from({length:9},(_,j)=>{const t=j/8;return [x,y-.137+.148*sin(t*PI),z+.158*cos(t*PI),.0105]}),(u,v)=>shade(0x8a5a36,.86+.2*(Math.round(v*24)%2)),6,2);
 surface(28,8,w,(u,v)=>shade(0xb1783f,.74+.24*((Math.floor(u*14+.01)+Math.floor(v*8+.01))%2)+.08*v));for(let k=0;k<5;k++)line(18,u=>w(u,k/5),deep);
 limb(Array.from({length:17},(_,j)=>[...w(j/16,1),.013]),0xc49a5c,5,1);surface(12,1,(u,v)=>[x+.158*v*cos(u*tau),y-.150,z+.158*v*sin(u*tau)],0x4a3420);
 if(m.id%3===0)for(let j=0;j<7;j++){const a=j*2.4,q=.105*sqrt(j/7);fruit(x+q*cos(a),y-.118+.018*(1-q*9),z+q*sin(a),.046,[0xd68634,0xb5432a,0x93a052][(m.id/3|0)%3],j,1)}
 else if(m.id%3===1){for(let j=0;j<3;j++)limb([[x+.05*(j-1),y-.150,z-.06,.030],[x+.05*(j-1),y-.112,z,.034],[x+.05*(j-1),y-.135,z+.09,.028]],[0x7f9c86,0xb08d57,0x9c4a34][j],8,2)}
 else surface(14,5,(u,v)=>[x+.150*v*cos(u*tau),y-.142+.060*(1-v*v)+.006*sin(u*tau*4)*v,z+.150*v*sin(u*tau)],(u,v)=>shade(0x5f7f8c,.86+.16*(1-v)+.06*sin(u*tau*4)))
 }
 if(work&&m.job.oar===s){
 const tip=[s*.702,-m.job.y-.264,1.493];
 const mid=hand.map((v,i)=>mix(v,tip[i],.76)),back=hand.map((v,i)=>mix(v,tip[i],-.12));
 beam(back,mid,.025,wood,.031);
 beam(mid,tip,.059,warm,.087,5);
 bind(m.base+14)
 }
 bind(m.base+14);
 }
 }
 return {dress,millinery};
 }
 const {dress,millinery}=costumes(portraitSkin65,palette,bind);
  const bags=Object.create(null);
 function deal(category,variants){
 const pool=bags[category]||(bags[category]=[]);
 if(!pool.length)pool.push(...variants);
 return pool.splice(Math.floor(r(0,pool.length)),1)[0]
 }
 const ten=[0,1,2,3,4,5,6,7,8,9];
 function person(job){
 const {x,z,role,kind}=job;
 const id=census.length,base=jointId;jointId+=17;
 const old=seed;seed=(Math.imul(75211,id+7)^crowdSeed)>>>0;
 let woman=role===4||role===5||role===8,age=role===9||r()<.08;
 let pose=kind==='fan'?3:kind==='browse'||kind==='talk'?4:kind==='stroll'?pick([1,1,1,2,5]):kind==='watch'?pick([0,3,5]):1;
 let m={id,role,woman,age,x,z,heading:job.yaw,pose,base,job,hands:[],phase:r(0,tau),cycle:r(.8,1.29),pace:r(.95,1.15),robe:pick(hue59),skirt:pick(hue59),trim:pick([0xe5caa0,0xf5d79e,0xca9354,0x9d5537,0xc0956e,0x93ae9d]),skin:pick(woman?[0xf0c19e,0xe7af89,0xeeb697,0xf1c8a8]:[0xc08a65,0xd8a17d,0xc8926c,0xe8b78f])};
 do{
 m.coat=deal('coat'+woman,woman?[2,5,6,9,10,11]:[0,1,3,4,7,8]);
 m.hat=deal('hat'+(woman?'w':role===3||role===6?'o':'m'),woman?[10,11,12,13,14,15,16,17]:role===3||role===6?[0,6,8,9]:[0,1,2,3,4,5,6,7,8,9]);
 m.face=pick(woman?[3,4,5]:[0,1,2]);m.eye=deal('eye',ten);m.nose=deal('nose',ten);m.lip=deal('lip',ten);
 m.key=[m.coat,m.hat,m.eye,m.nose,m.lip].join('.');
 }while(seen.has(m.key));seen.add(m.key);census.push(m);
 m.scale=r(kind==="vendor"?1.01:.922,1.074)*(woman?.956:1);
 if(kind!=='boat')footprint(m);
 dress(m);bind(base+1);
 local(0,0,0,r(-.099,.099),()=>{
 portrait(m);millinery(m,age?0x5e4f42:pick([0x32241d,0x271f1e,0x242227]))
 });
 bind(base+2);while(headI.length<facePos.length/3)headI.push(base+2);
 if(kind==='porter')loadYoke(m);
 seed=old;
 }
  // Roles are chosen independently of the field that generates buildings and roads.
 const crowdSeed=(Math.random()*4294967295)>>>0;scene.userData.crowdSeed=crowdSeed;
 // Start people in the market, bridge and wharves. These strips only choose
 // initial positions. Every trip after that is planned on the walkable street.
 function arrivals(ax,az,bx,bz,width,n,bridge=false,porters=4){
 const len=hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len;
 const route={bridge,district:trajectories.length};trajectories.push(route);
 for(let j=0;j<n;j++){
 const d=(j+.5)*len/n,w=width*(j%2?-1:1),porter=j%porters===0;
 jobs.push({kind:porter?'porter':'stroll',route,x:ax+d*ux-w*uz,z:az+d*uz+w*ux,
 yaw:Math.atan2(ux,uz)+(j%2?PI:0),role:porter?6:[1,4,2,5,8,1,0,9,5][j%9]})
 }}
 arrivals(-23.04,26.7,-23.04,51,.99,16,false,5);
 arrivals(x0+dx*.034,z0+dz*.034,x1-dx*.034,z1-dz*.034,.79,34,true,5);
 arrivals(-48.37,24.419,-33.16,24.419,.54,11);
 arrivals(1.32,24.667,25.84,24.667,.57,14,false,6);
 arrivals(-44.68,-18.595,-23,-18.595,.54,5,false,5);

 const behind=(x,z,yaw,d)=>[x+d*sin(yaw),z+d*cos(yaw)];
 function atStall(x,z,yaw,i,bank){
 const [a,b]=behind(x+.31*cos(yaw),z-.31*sin(yaw),yaw,-.875);
 const [u,v]=behind(x-.298*cos(yaw),z+.298*sin(yaw),yaw,1.26);
 const clock=1.79*i+bank*5.99;
 jobs.push({x:a,z:b,yaw,kind:'vendor',clock,role:i%3===0?4:i%2?0:7});
 if(bank===0||i%3!==0)jobs.push({x:u,z:v,yaw:yaw+PI,kind:'browse',clock,role:[5,2,1,9,8][i%5]})
 }
 for(let i=0;i<12;i++)for(let s of [-1,1]){
 if((s===1&&[2,3,8].includes(i))||(s<0&&[5,10].includes(i)))continue;
 let u=-23+s*(5.62+1.05*sin(i*5.4)),v=25+i*2.83;
 if(i===0&&s>0)continue;
 atStall(u,v,-PI*s/2-.32*sin(i*2.3),i+(s>0?11:0),0)
 }
 for(let i=0;i<22;i++){
 let x=-52+i*5.1;if(!far58.includes(i))continue;
 atStall(x,-16.49,0,i,1)
 }
 let theta=Math.atan2(dx,dz);
 for(let [i,t] of bridgeStalls.entries()){
 let [x,,z]=path(t,-2.46);
 jobs.push({x,z,yaw:theta+PI/2,bridge:true,kind:'browse',clock:i*1.8,role:i%2?2:5})
 }
 // 原畫的焦點：橋上右邊欄杆擠滿了人，全部看著那艘要撞上來的大船，指著、喊著
 const onRail=(t,w,kind,role,yaw)=>{const [x,,z]=path(t,w);jobs.push({x,z,bridge:true,yaw:yaw??Math.atan2(16-x,1.3-z)+.22*sin(t*97),kind,role,clock:t*31})};
 {let n=0;for(let t=.215;t<.805;t+=.0192){if(t>.462&&t<.538)continue;onRail(t,3.56+.12*sin(t*132),['watch','talk','watch','fan','watch','talk'][n%6],[9,2,1,8,5,7,4,0][n%8]);n++}
 for(let i=0;i<14;i++){const t=.232+i*.0404;if(t>.455&&t<.545)continue;onRail(t,2.62+.10*sin(i*3),['watch','talk','watch'][i%3],[1,5,0,4,2,8][i%6])}
 for(const [i,t] of [.044,.205,.262,.40,.52,.66,.70,.935,.965].entries()){if(bridgeStalls.some(v=>abs(t-v)<.044))continue;onRail(t,-3.5,i%2?'talk':'fan',[9,2,5,7,1][i%5],theta+PI/2+.4*sin(i*3))}}
 for(let i=0;i<10;i++){const x=-16.6+(i%5)*1.28+.3*sin(i*4),z=28.6+Math.floor(i/5)*1.5+.3*cos(i*3);jobs.push({x,z,yaw:Math.atan2(16-x,1.3-z)+.3*sin(i*5),kind:i%3===1?'talk':'watch',role:[2,8,1,5,0,9,4,6,2,7][i],clock:i*2.1})}
 for(let [x,z,yaw,kind,role] of [[-35.2,34.6,3.1,'browse',5],[-43.4,33.9,3.3,'browse',2],[-42.4,40.9,-.6,'talk',1],[-41.3,40.7,1.2,'talk',4],[-37.2,42.0,3.0,'browse',8],[-33.4,46.3,.7,'watch',3],[-48.4,42.9,2.2,'watch',6],[-49.0,48.2,1.2,'watch',3],[-40.2,49.6,-.9,'fan',9],[-32.0,44.0,2.8,'browse',0]])jobs.push({x,z,yaw,kind,role,clock:x});
 while(jobs.length>200){const i=jobs.map(j=>j.kind).lastIndexOf('fan');jobs.splice(i<0?jobs.length-1:i,1)}
 grids64=[];for(let job of jobs){if(due())await breath();person(job)}
 if(due())await breath();batch('市井行旅 · 挑擔與買賣');
  // Facing the channel, moving on the same transform as the gunwales.
 function board(ship,b,l){
 for(let k=-1;k<=1;k++){
 let u=-.295+k*.049;
 let job={x:k*.172*b,y:b*(.28*.76-.091+.21*pow(abs(2*u),4)),z:l*u,
 yaw:k*.84,kind:'boat',role:3,ship,oar:k!==0?Math.sign(k):0};
 jobs.push(job);person(job)
 }}
  // 原畫的主角：大漕船要過橋，桅杆正在放倒，滿船的人撐篙、拉繩、大喊
 function grain58(l,b){const h=b*.192,c=0xa98c5c;for(let [z0,z1,k] of [[-.40,-.22,.9],[.33,.44,.8]]){const f=(u,v)=>[b*.40*k*cos(u*PI),h+.25+b*.36*k*sin(u*PI),l*mix(z0,z1,v)];surface(16,6,f,(u,v)=>shade(c,.86+.1*sin(v*40)));for(let i=0;i<=6;i++)line(16,u=>f(u,i/6),0x6b5230);for(let i=0;i<=8;i++)line(5,v=>f(i/8,v),0x7a5f39)}
  const piv=[0,h+1.2,l*.02],tip=[.4,h+4.7,-l*.60];beam(piv,tip,.19,wood,.10,10);for(let i=1;i<6;i++){const p=[0,1,2].map(q=>mix(piv[q],tip[q],i/6));beam([p[0],p[1]-.09,p[2]],[p[0],p[1]+.09,p[2]],.2,warm,.2,10)}for(let s of [-1,1]){beam([s*.34,h,l*.02],[s*.30,h+2.2,l*.02],.10,deep,.08);for(let i=0;i<7;i++)stroke([[s*b*.42,h+.35,l*(-.30+.10*i)],tip],0x5b4632)}for(let i=0;i<5;i++)stroke([[(i-2)*.5,h+.5,l*.46],[piv[0],h+2.2,piv[2]],tip],0x5b4632);
  for(let s of [-1,1])for(let i=0;i<9;i++){const z=l*(-.42+.10*i);beam([s*b*.47,h+.05,z],[s*b*.47,h+.78,z],.045,deep);if(i<8)beam([s*b*.47,h+.72,z],[s*b*.47,h+.72,z+l*.10],.04,wood)}beam([0,h+.5,-l*.47],[0,h-.2,-l*.60],.12,wood,.30,8);for(let i=0;i<8;i++)ball(((i%3)-1)*.55,h+.34,l*(.27+.02*(i%2))+.5*Math.floor(i/3),.32,.27,.36,[0x8f6f45,0x7d603c][i%2],9,6)}
 function crew58(ship,b,l){const deck=b*.192+.02;[[-.42,.30,1.4,1],[-.42,.16,1.5,1],[-.42,.02,1.6,1],[.42,.27,-1.4,-1],[.42,.13,-1.5,-1],[.42,-.02,-1.5,-1],[-.12,.45,.1,0],[.14,.42,-.2,0],[-.1,-.45,2.9,0],[.16,-.43,3.3,0],[0,-.02,.15,2],[.2,.06,-.3,2],[-.22,.04,.4,2],[-.30,.38,.2,0],[.28,.40,-.3,0],[-.05,.36,.0,0],[.30,-.30,2.4,0],[-.32,-.26,-2.6,0],[.02,-.10,.3,2]].forEach(([u,v,yaw,o],i)=>{const job={x:u*b,y:o===2?deck+b*.36+.05:deck,z:l*v,yaw,kind:'boat',role:[3,6,3,0][i%4],ship,oar:o===2?0:o};jobs.push(job);person(job)})}
  const mkHull=(x,z,l,b,a,speed)=>{
 const boat={slot:jointId++,x,z,l,b,a,speed,frame:matrix(),index:hulls.length};
 hulls.push(boat);return boat
 };
 if(due())await breath();for(let [x,z,l,b,a,speed] of [[16.2,1.3,25,5.2,1.10,0],[66,11.2,14,3.0,PI/2,-1.2],[-47,11.2,16,3.2,PI/2,-1.2],[-36,16.6,12,3.07,1.78,0],[-17,-8,14,3.1,-PI/2,1.4],[39,-8,16,3.2,-PI/2,1.4],[14.5,16.4,7,1.91,1.3,0]]){
 let ship=mkHull(x,z,l,b,a,speed);
 vessel(0,0,0,l,b,0,l>20||x===66||x===-47);if(l>20)grain58(l,b);
 local(0,0,0,0,()=>{
 // Open cargo skiffs, reed barges, boat cabins and steering oars.
 let big=l>20,h=b*.192;
 for(let s of [-1,1]){
 let f=(u,v)=>[s*b*.417*cos(u*PI),b*(.229+.433*sin(u*PI)),l*(v*.48-.18)];
 if(big||x===66||x===-47){
 for(let k=0;k<=8;k++){
 let i=l*(k*.06-.18);
 beam([s*b*.416,h,i],[s*b*.416,h+.659,i],.043,deep);
 if(k<8)box(s*b*.416,h+.612,i+l*.03,.069,.08,l*.064,wood)
 }
 for(let k of [0,3,6,8]){for(let i=0;i<12;i++)beam(f(i/12,k/8),f((i+1)/12,k/8),.04,wood)}
 if(big){
 beam([s*b*.381,h,l*.292],[s*b*.381,h+2.137,l*.292],.058,wood);
 beam([s*b*.381,h+2.037,l*.292],[s*b*.381,h+2.037,l*.324],.038,deep);
 silk59(s*b*.381,h+1.5,l*.32,.68,0xcc653f)}
 }else{
 for(let k=0;k<4;k++){
 let i=l*(k*.127-.118),u=s*.183*b;
 beam([u,h-.27,i],[u,h+.357,i],.124*b,0x93633b,.149*b,12);
 ball(u,h+.37,i,.15*b,.134,.15*b,0xb78f57,9,4);
 for(let t of [.05,.277])beam([u,h+t,i],[u,h+t+.041,i],.151*b,0x70503b,.151*b,12)
 }}

 for(let j of [-1,1]){let v=l*(j<0?-.294:.349);
 stroke([[s*b*.321,h+.117,v],[s*b*.436,h+l*.114,l*.113],[s*b*.368,h+.158,l*.316]],deep)}
 }
 });
 local(0,0,0,0,()=>{if(l>20){
 let p=[.1,4.575,l*.51];beam([0,.77,-l*.16],p,.123,wood,.078);
 for(let j of [-1,1])stroke([[j*b*.34,b*.2,-l*.24],p,[j*b*.26,b*.21,l*.44]],deep);
 for(let i=0;i<9;i++)ball(r(-.74,.74),1.04,r(-9.87,-8.24),.45,.33,.54,warm,8,5)
 }});
 bind(ship.slot);board(ship,b,l);if(l>20)crew58(ship,b,l)
 }
 // Moored square riggers move on their lines outside the two navigable lanes.
 for(let [x,z,a,len] of [[48,14.88,1.34,14],[66,-11.6,1.55,12],[-57,-11.4,-1.56,18],[-83,14.15,1.37,14],[77,14,1.46,17]]){
 const ship=mkHull(x,z,len,3.11,a,0);vessel(0,0,0,len,3.11,0);
 local(0,0,0,0,()=>{
  const M=len*.71;
 beam([0,.5,-2.7],[0,M,-2.7],.11,wood,.049,8);
 let f=(u,v)=>[(u-.5)*(6.6-1.9*v),2+v*(M-2.6)+.29*u,-2.65-.41*u-.84*sin(PI*u)*sin(.22+2.62*v)];
 surface(14,9,f,(u,v)=>shade(0xe5cda1,.86+.12*cos(6.283*v*9)));
 for(let i=0;i<=9;i++)line(14,u=>f(u,i/9),0x805b3b);
 for(let s of [-1,1])stroke([[s*1.1,.66,4],[0,M,-2.7],[s*1.2,.69,-5.5]],deep)
 });bind(ship.slot)}
 if(due())await breath();batch("篷船、漕船與舟子");grids64=null;
  // Broken foam streaks along the bow and a widening stern wake, anchored to
 // the moving ship. A single transparent pass is omitted from the mirror.
 for(let ship of hulls){
 if(!ship.speed)continue;
 for(let s of [-1,1])for(let j=0;j<3;j++){
 surface(42,2,(u,v)=>{
 let wave=(.065+.022*j)*sin(29*u+j)+.035*cos(u*47+j*4);
 let w=ship.b*(.176+.381*sm(0,.277,u))+.234*j+wave+3.46*pow(u,2.54)+v*(.09+.213*u);
 return [s*w,.045+.002*j,ship.l*(.47-1.61*u)]},(u,v)=>[u,sin(v*PI),j*.31])
 }
 bind(ship.slot)
 }
 const foam=rigMaterial(shader(`void main(){
 float trail=tone.x;
 float w=noise(vec2(trail*47.-moment*1.67,tone.z*23.));
 float fade=smoothstep(0.,.07,trail)*(1.-smoothstep(.15,1.,trail));
 gl_FragColor=vec4(.986,.861,.608,fade*tone.y*(.2+.56*w)*(1.-tone.z*.74)*(1.-match*.86));}`));
 foam.transparent=true;foam.depthWrite=false;
 let ripples=flush('汴水 · 尾波').children[0];moving(ripples,boneI,foam);ripples.renderOrder=3;scene.userData.foam60=ripples;
 boneI=[];lineI=[];
 if(jointId>=4096)throw Error('rig capacity');
 // Plan in horizontal metres. Never let a diagonal cut across the end of
 // the bridge or a counter. The navigation mesh is shared by all pedestrians.
 function streets62(){
 const guests=census.filter(m=>m.job.route),fixed=census.filter(m=>!m.job.route&&!m.job.ship);
 const shops=fixed.filter(m=>m.job.kind==='vendor');
 let seed62=crowdSeed^0xa39c81cd;
 const roll=()=>((seed62=Math.imul(1664525,seed62)+1013904223|0)>>>0)/4294967296;
 const step=.08,grid=.4,stride=240;
 const map=[],nodes=[],groups=[],index=(x,z)=>Math.round(x/grid)+133+(Math.round(z/grid)+60)*stride;
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const posts=[[-27.59,26.21],[-18.15,31.97],[-27.21,39],[-18.68,44],[-32,25],[24,-17],[-11,-17]];
 for(let i=0;i<12;i++)posts.push([-11+4.26*i,26.7+.71*sin(i)]);
 function clear(x,z){
 const [t,w]=foot(x,z);
 if(t>=0&&t<=1&&abs(w)<4.93){
 if(abs(w)>1.04+.49*max(sm(.193,.115,t),sm(.838,.903,t)))return false;
 }else{
 if(!(x>=-26.57&&x<=-19.16&&z>=23.36&&z<=53.3
 ||x>=-52&&x<=-32.61&&z>=23.08&&z<=26.28
 ||x>=-6.5&&x<=27.4&&z>=23.13&&z<=25.74
 ||x>=-45.68&&x<=-18.15&&z>=-20.12&&z<=-17.59
 ||x>=12.84&&x<=23.16&&z>=-20.1&&z<=-16.02
 ||x>=-21.65&&x<=-18.84&&z>=24.72&&z<=27.32))return false;
 if(shore(x,z)<1.57)return false;
 for(const b of obstacles)if(abs(x-b[0])<b[2]+.301&&abs(z-b[1])<b[3]+.301)return false;
 for(const a of posts)if(abs(x-a[0])<.49&&abs(z-a[1])<.49)return false;
 }
 for(let i=0;i<fixed.length;i++){
 const f=fixed[i].job,dx=x-f.x;if(abs(dx)>1.17)continue;
 const dz=z-f.z,rad=f.kind==='browse'?(f.bridge?.91:1.117):.81;
 if(dx*dx+dz*dz<rad*rad)return false
 }
 return true
 }
 // Build only once after the carts, porters and stationary actors exist.
 for(let j=-51;j<=134;j++)for(let i=-131;i<=69;i++){
 let x=i*grid,z=j*grid;if(!clear(x,z))continue;
 const k=index(x,z);const node={x,z,k,edges:[],group:null,seq:nodes.length};
 nodes.push(node);map[k]=node
 }
 for(let n of nodes)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 if(!(i||j))continue;
 let other=map[n.k+i+j*stride];if(!other)continue;
 if(i&&j&&(!map[n.k+i]||!map[n.k+j*stride]))continue;
 if(!walkable((other.x+n.x)*.5,(other.z+n.z)*.5))continue;
 n.edges.push(other)
 }
 for(let n of nodes)if(!n.group){
 let group={nodes:[n],goals:[],visitors:0};groups.push(group);n.group=group;
 for(let f=0;f<group.nodes.length;f++)for(let b of group.nodes[f].edges)if(!b.group){
 group.nodes.push(b);b.group=group
 }}
 function closest(x,z,accept){
 let score=Infinity,hit;
 for(let n of nodes){
 const dd=(x-n.x)**2+(z-n.z)**2;
 if(dd<score&&n.group.nodes.length>30&&(!accept||accept(n))){score=dd;hit=n}
 }
 return hit
 }
 function goal(x,z,kind,target=null,yaw=0,maxRange=1.1){
 let n=closest(x,z);
 if(n&&hypot(n.x-x,n.z-z)<maxRange)n.group.goals.push({n,kind,target,yaw,owner:null})
 }
 for(let shop of shops){
 let {x,z,yaw}=shop.job;
 // Second place at the counter, next to the resident browser.
 goal(x+2.49*sin(yaw)+.67*cos(yaw),z+2.49*cos(yaw)-.67*sin(yaw),'shop',shop,yaw+PI,.88)
 }
 for(let [x,z,d] of [[-34.6,25.8,0],[-40.5,25.9,0],[-45.23,25.79,0],[-49.73,25.28,0],
 [-2.34,25.58,0],[6.04,25.54,0],[14.43,25.63,0],[23,25.59,0],[-25.33,50,-1.57],[-20.45,33.8,1.57],
 [-25.35,30.8,-1.57],[16.8,-19.65,PI],[22.6,-19,1.57],[-35,-19.7,PI],[-23,-19.54,PI]])goal(x,z,'delivery',null,d)
 for(let x of [-50,-43,-36,-4,3,10,16,22,26])goal(x,23.4,'watch',null,PI);
 for(let t of [.048,.154,.874,.958])for(let s of [-1,1]){
 let [x,,z]=path(t,s*1.25);goal(x,z,'watch',null,theta+s*PI/2,.56)
 }
 // Reusable queue and predecessor stamps, never search through occupied scenery.
 const queue=[],prev=new Int32Array(nodes.length),mark=new Int32Array(nodes.length);
 let count=0;
 function plan(a,n){
 const start=map[index(a.x,a.z)]||closest(a.x,a.z,b=>b.group===a.group);
 if(!start||start.group!==n.group)return [];
 count++;queue[0]=start;let end=1;mark[start.seq]=count;
 const offset=(roll()*8)|0;
 for(let h=0;h<end&&mark[n.seq]!==count;h++){
 const v=queue[h],edges=v.edges;
 for(let j=0;j<edges.length;j++){
 const b=edges[(j+offset)%edges.length];if(mark[b.seq]===count)continue;
 mark[b.seq]=count;prev[b.seq]=v.seq;queue[end++]=b
 }}
 let chain=[n];
 for(let s=n;s!==start;){s=nodes[prev[s.seq]];chain.push(s)}
 return chain
 }
 function canSee(a,b){
 const steps=Math.ceil(dist(a,b)*6);
 for(let k=1;k<steps;k++)if(!map[index(mix(a.x,b.x,k/steps),mix(a.z,b.z,k/steps))])return false;
 return true
 }
 function aim(a){
 if(a.dest?.owner===a)a.dest.owner=null;
 let pool=a.group.goals,selected=null,score=-1;
 // A traveller crossing the arch keeps the far bank in sight, even if
 // passing behind another shopper requires taking a different way there.
 let [u,w]=foot(a.x,a.z);
 if(abs(w)<2.8&&u>.04&&u<.96&&roll()<.79){
 const sign=cos(a.yaw-theta)>0?1:-1;
 let [x,,z]=path(sign>0?1.014:-.014,(roll()-.5)*1.84);
 selected={n:closest(x,z,n=>n.group===a.group),kind:'pass'}
 }
 if(!selected&&roll()<(a.porter?.79:.76)){
 for(let g of pool){
 const d=dist(a,g.n);
 if(d<3.7||d>29||g.owner||g===a.dest||a.porter&&g.kind==='watch'||!a.porter&&g.kind==='delivery')continue;
 let value=roll()*(g.kind==='shop'&&!a.porter?1.67:g.kind==='delivery'&&a.porter?1.54:1);
 if(value>score){score=value;selected=g}
 }}
 if(!selected){
 const list=a.group.nodes;
 let n,best=-1;
 for(let j=0;j<29;j++){
 const b=list[Math.floor(roll()*list.length)],d=dist(a,b);
 const value=(d>5&&d<(a.porter?42:26)?1:0)+roll()+(d>2?.28:0);
 if(value>best&&b.edges.length>3){n=b;best=value}
 }
 selected={n:n||list[0],kind:'pass'}
 }
 if(selected.kind!=='pass')selected.owner=a;
 a.dest=selected;a.chain=plan(a,selected.n);a.best=Infinity;a.stuck=0;
 a.cruise=(a.porter?.86+roll()*.31:.84+roll()*.64)*(a.m.age?.845:1.0);
 a.trip++;a.start=clock;
 }
 const people=[],events={visits:0,conversations:0,rest:0,crossings:0,reroutes:0};
 let clock=0;
 const wrap=x=>Math.atan2(sin(x),cos(x));
 function reset(){
 clock=0;seed62=crowdSeed^0xa39c81cd;count=0;mark.fill(0);
 for(let k in events)events[k]=0;
 for(let g of groups){g.visitors=0;for(let d of g.goals)d.owner=null}
 for(let f of fixed)f.listener=null;
 people.length=0;
 for(let m of guests){
 const {x,z,yaw}=m.job;
 let n=closest(x,z,n=>people.every(o=>dist(n,o)>.95));
 const a={m,group:n.group,x:n.x,z:n.z,yaw,vx:0,vz:0,speed:0,arc:0,mode:'travel',trip:0,porter:m.job.kind==='porter',partner:null,
 until:0,cool:1.2+roll()*12,look:0,energy:0,answer:0,started:0,wait:0,near:null};
 n.group.visitors++;people.push(a);m.walk62=a;
 }
 for(let a of people){
 aim(a);
 let n=a.chain[max(0,a.chain.length-4)];
 if(n&&dist(a,n)>.2)a.yaw=Math.atan2(n.x-a.x,n.z-a.z);
 a.oldX=a.x;a.oldZ=a.z;a.oldYaw=a.yaw;a.oldArc=a.oldSpeed=0
 }
 }
 function hold(a,mode,seconds,partner,angle){
 a.mode=mode;a.partner=partner;a.until=clock+seconds;a.started=clock;
 a.look=angle;a.cool=a.until+7+roll()*14;
 }
 function arrive(a){
 let d=a.dest;
 if(d.kind==='pass'&&roll()<(a.porter?.46:.68)){aim(a);return}
 const angle=d.target?Math.atan2(d.target.job.x-a.x,d.target.job.z-a.z):d.kind==='pass'?a.yaw+(roll()-.5)*2.28:d.yaw;
 const duration=d.kind==='shop'?3.6+roll()*3.4:d.kind==='pass'?.68+roll()*1.4:1.73+roll()*2.63;
 hold(a,d.kind==='pass'?'pause':d.kind,duration,d.target,angle);
 if(d.target){d.target.listener=a;events.visits++}else events.rest++
 }
 function resume(a){
 if(a.partner?.listener===a)a.partner.listener=null;
 let chat=a.mode==='chat';a.mode='travel';a.partner=null;
 if(!chat)aim(a);else a.chain=plan(a,a.dest.n);
 a.stuck=0;a.best=Infinity
 }
 function talk(a,b){
 const seconds=2.13+roll()*3.18,yaw=Math.atan2(b.x-a.x,b.z-a.z);
 hold(a,'chat',seconds,b.m,yaw);hold(b,'chat',seconds,a.m,yaw+PI);
 a.lead=true;b.lead=false;events.conversations++
 }
 function walk(a){
 if(a.mode!=='travel'&&clock>=a.until)resume(a);
 if(a.mode==='travel'){
 let c=a.chain;
 while(c.length>1&&dist(a,c[c.length-1])<.43)c.pop();
 if(dist(a,a.dest.n)<.482)arrive(a);
 }
 let tx=0,tz=0;
 if(a.mode==='travel'){
 let c=a.chain;
 for(let j=max(0,c.length-9);j<c.length-1;j++){
 if(dist(a,c[j])<2.6&&canSee(a,c[j])){c.length=j+1;break}
 }
 let g=c[c.length-1]||a.dest.n,d=max(.04,dist(g,a));
 let speed=a.cruise*(.45+.55*sm(.06,1.01,dist(a,a.dest.n)));
 tx=speed*(g.x-a.x)/d;tz=speed*(g.z-a.z)/d;
 if(c.length<a.best){a.best=c.length;a.stuck=0}else a.stuck+=step;
 if(a.wait>.59){
 // Step back into the lane when a shoulder is pinned against a stall.
 let best=-Infinity;
 for(let j=0;j<12;j++){
 let angle=j*PI/6,h=sin(angle),k=cos(angle),x=a.x+.47*h,z=a.z+.47*k;
 if(!valid(a,x,z)||!valid(a,a.x+.12*h,a.z+.12*k))continue;
 let room=1.35;
 for(let b of people)if(a!==b&&abs(b.x-x)<room)room=min(room,hypot(b.x-x,b.z-z));
 let rank=room+.44*(tx*h+tz*k);
 if(rank>best){best=rank;a.h=h;a.k=k}
 }
 if(best>-Infinity)a.detour=clock+.85
 }
 if(a.detour>clock){tx=a.h*.88;tz=a.k*.88}
 if(a.stuck>3.9){aim(a);events.reroutes++}
 }
 a.tx=tx;a.tz=tz;
 }

 // Anticipate crossings before applying short-range body clearance. Give
 // right of way to a stopped customer and to a loaded yoke.
 function valid(a,x,z){return map[index(x,z)]?.group===a.group&&clear(x,z)}
 function slide(a,x,z){
 if(valid(a,x,z)){a.x=x;a.z=z;return true}
 if(valid(a,x,a.z)&&abs(x-a.x)>.001){a.x=x;return true}
 if(valid(a,a.x,z)&&abs(z-a.z)>.001){a.z=z;return true}
 return false
 }
 function tick(){
 clock+=step;
 for(let a of people){
 a.oldX=a.x;a.oldZ=a.z;a.oldYaw=a.yaw;a.oldArc=a.arc;a.oldSpeed=a.speed;
 walk(a);a.fx=0;a.fz=0
 }
 for(let i=0;i<people.length;i++){
 const a=people[i];
 for(let j=0;j<i;j++){
 let b=people[j],x=b.x-a.x,z=b.z-a.z;
 if(abs(x)>2.45||abs(z)>2.45)continue;
 let d=hypot(x,z);if(d>2.45||d<.0001)continue;
 x/=d;z/=d;
 const head=a.tx*x+a.tz*z,other=-b.tx*x-b.tz*z;
 if(d>1.11&&d<1.83&&!a.porter&&!b.porter&&a.cool<clock&&b.cool<clock&&head>.27&&other>.25&&roll()<.041){
 let [u,w]=foot(a.x,a.z);
 if(u<.135||u>.865||abs(w)>5){
 talk(a,b);a.tx=b.tx=a.tz=b.tz=0;continue
 }}
 let safe=(a.porter||b.porter)?1.12:.914;
 let pressure=2.3*max(0,safe-d);
 const aim=(a.tx-b.tx)*z-(a.tz-b.tz)*x;
 const avoid=max(0,head+other)*sm(2.45,.78,d)*max(0,1-abs(aim)*.98);
 const steer=(aim<-.13?-.51:.51)*avoid;
 let ax=steer*z-(pressure+.29*avoid)*x,az=-steer*x-(pressure+.29*avoid)*z;
 a.fx+=ax;a.fz+=az;b.fx-=ax;b.fz-=az
 }}
 /* 路人也會繞開玩家 */{const me=scene.userData.me58;if(me)for(const a of people){const x=a.x-me[0],z=a.z-me[1],d=hypot(x,z);if(d<1.7&&d>.01){const p=2.6*max(0,1.55-d);a.fx+=x/d*p-z/d*.35;a.fz+=z/d*p+x/d*.35}}}
 for(let a of people){
 let travel=a.mode==='travel';
 const steerScale=a.detour>clock?.18:1;
 let x=travel?a.tx+steerScale*a.fx:0,z=travel?a.tz+steerScale*a.fz:0;
 const w=travel?.43:.56;
 let k=min(1,a.cruise*1.09/max(.01,hypot(x,z)));
 let nextYaw=travel?Math.atan2(x,z):a.look;
 if(!travel&&a.partner)nextYaw=Math.atan2(a.partner.walk62?a.partner.walk62.oldX-a.x:a.partner.job.x-a.x,a.partner.walk62?a.partner.walk62.oldZ-a.z:a.partner.job.z-a.z);
 let angle=wrap(nextYaw-a.yaw);
 if(travel)k*=.1+.9*sm(2.03,.31,abs(angle));
 if(!travel||hypot(x,z)>.13)a.yaw+=Math.max(-.246,min(.246,angle*.361));
 a.vx=mix(a.vx,k*x,w);a.vz=mix(a.vz,k*z,w);
 slide(a,a.x+step*a.vx,a.z+step*a.vz)
 }
 for(let pass=0;pass<3;pass++)for(let i=0;i<people.length;i++){
 const a=people[i];
 for(let j=0;j<i;j++){
 const b=people[j],dx=a.x-b.x,dz=a.z-b.z;
 if(abs(dx)>.93||abs(dz)>.93)continue;
 const d=hypot(dx,dz),gap=((a.porter||b.porter)?.902:.756)-d;
 if(gap<=0||!d)continue;
 const r=a.mode!=='travel'?.055:b.mode!=='travel'?.945:.5;
 const x=dx*gap/d,z=dz*gap/d;
 let moved=slide(a,a.x+x*r,a.z+z*r);
 let f=moved?1-r:1;
 if(!slide(b,b.x-x*f,b.z-z*f))slide(a,a.x+x*f,a.z+z*f)
 }}
 for(let a of people){
 let ds=hypot(a.x-a.oldX,a.z-a.oldZ);
 a.arc+=ds;a.speed=mix(a.speed,ds/step,.46);
 a.vx=(a.x-a.oldX)/step;a.vz=(a.z-a.oldZ)/step;
 if(a.mode==='travel'&&a.speed<.142)a.wait+=step;else a.wait=0;
 if(a.wait>2.68){a.wait=0;aim(a);events.reroutes++}
 let [t,w]=foot(a.x,a.z);
 if(abs(w)<3){
 let bank=t<.055?-1:t>.945?1:0;
 if(bank&&a.bank&&a.bank!==bank)events.crossings++;
 if(bank)a.bank=bank
 }
 }
 }
 function advance(time){
 if(time+step+1e-7<clock)reset();
 while(clock+1e-8<time)tick();
 const f=clamp(1+(time-clock)/step);
 for(let a of people){
 const v=a.draw||(a.draw={});
 v.x=mix(a.oldX,a.x,f);v.z=mix(a.oldZ,a.z,f);v.yaw=mix(a.oldYaw,a.yaw,f);
 v.speed=mix(a.oldSpeed,a.speed,f);v.arc=mix(a.oldArc,a.arc,f);
 a.energy=a.mode==='travel'?0:sm(.04,.61,time-a.started)*sm(.0,.52,a.until-time);
 a.answer=a.energy*sm(-.16,.38,sin((time-a.started)*3.15)*(a.mode==='chat'&&!a.lead?-1:1))
 }}
 reset();return {advance,people,events,groups}
 }
 let first=null,elapsed=0,prior=0;
 function stage(time){
 city62.advance(time);
 for(let h of hulls){
 let {x,z,a,speed,frame:M,index:n}=h;
 let f=sin(time*.723+n*2.35),g=sin(time*1.43+.921*n);
 if(speed){
 x=((x+speed*time+136)%272+272)%272-136;
 z+=.36*sin(.049*x+.7*n);
 a-=Math.atan(.01764*cos(.049*x+.7*n));
 }else{x+=.24*f;z+=.15*g;a+=.024*f}
 let heave=.056*g+.015*f;
 M.makeRotationFromEuler(angles.set(.011*f,-a,.012*g,'YXZ')).setPosition(x,heave,z);
 h.px=x;h.pz=z;h.py=heave;write(h.slot,M)
 }
 for(let m of census){pose(m,time);expression(m,time)}
 for(let m of census)if(veil60(m)){m.veil60=true;for(let k=0;k<17;k++)palette.fill(0,(m.base+k)*16,(m.base+k)*16+12)}else m.veil60=false;
 track60();rigTex.needsUpdate=true;
 }
 /* 鏡頭鑽進誰的身體裡，誰就整個不見，不會看到模型裡面；走開了再出現（主委 12/26）。挑擔的人連兩邊的籃子一起算 */
 function veil60(m){
 const e=seer&&seer.position;if(!e||sharp60)return false;
 const dx=e.x-m.x,dz=e.z-m.z;if(abs(dx)>2||abs(dz)>2)return false;
 const y=e.y-m.y;if(y<-.4||y>2.3)return false;
 let d=hypot(dx,dz);const far=m.veil60?.98:.84;if(d<far)return true;
 if(m.job.kind!=='porter')return false;
 const s=sin(m.heading),c=cos(m.heading),a=dx*s+dz*c,b=dx*c-dz*s-.188;
 return hypot(max(0,abs(a)-.83),b)<far-.38
 }
 motion.push(t=>{
 if(first===null){first=t;prior=t}
 elapsed+=min(.116,max(0,t-prior));prior=t;
 stage(elapsed)
 });
 scene.userData.bian60={people:census,hulls,stage,routes:trajectories,slots:jointId,matrices:palette,seconds:()=>elapsed,level(v){level60=v;crowd60();return living.reduce((n,l)=>n+(l.who?l.geo.drawRange.count/3:0),0)},sharp(v){sharp60=v||null;/* 畫像要畫的人剛好被藏起來：先讓他出現 */if(v)for(let m of census)if(m.veil60){pose(m,elapsed);expression(m,elapsed);m.veil60=false;rigTex.needsUpdate=true}crowd60()}};
  // Root displacement follows distance, independent of frame rate. Legs solve
 // hip/knee angles toward a planted foot for the first half of each step.

 function pose(m,t){
 let {base,job,phase:p,scale:s,cycle,pace}=m,{kind,route,ship}=job;
 let walk=!!route,carry=kind==='porter',buy=kind==='browse',shop=kind==='vendor',row=kind==='boat';
 let clock=t*cycle+p,beat=sin(clock*1.85),slow=sin(clock*.88);
 let change=(t+(job.clock||0))%7.6,call=sm(.28,.93,change)*(1-sm(1.85,2.34,change)),
 reach=sm(2.37,3.56,change)*(1-sm(4.48,5.6,change)),inspect=sm(.25,1.95,change)*(1-sm(5.77,7.11,change));
 const a=m.walk62,v=a?.draw;
 const who=a||m.listener,engaged=!!who?.partner;
 let attention=engaged?who.energy:0,reply=engaged?(a?who.answer:who.energy-who.answer):0;
 let [x,z,yaw]=walk?[v.x,v.z,v.yaw]:[job.x,job.z,job.yaw];
 if(shop){
 yaw-=.23+.162*reach;
 if(attention){
 const d=Math.atan2(who.draw.x-x,who.draw.z-z)-yaw;
 yaw+=attention*Math.atan2(sin(d),cos(d))*.78;
 call=mix(call,reply,attention);reach=mix(reach,attention-reply,attention)
 }}
 if(buy){let d=(inspect-.58)*(job.bridge?.145:.54);x+=d*sin(yaw);z+=d*cos(yaw);yaw+=.86*(1-inspect)*sin(clock*.65)}
 let y=walk?ground(x,z):row?job.y:shop?1.399:1.27,grade=0;
 if(walk||job.bridge){
 const [u,w]=foot(x,z);
 if(on(u,w)){
 y=arch(u);grade=(arch(clamp(u+.002))-arch(clamp(u-.002)))/(.004*L)*cos(yaw-theta)
 }}
 const motionWeight=walk?sm(.049,.8,v.speed):0;
 const gaitLength=(carry?1.002:1.136)*pace*s, step=(walk?v.arc/gaitLength:0)+p/tau;
 let beatStep=tau*step,exc=cos(beatStep)*motionWeight,lean=sin(beatStep)*motionWeight;
 let breathe=.006*beat;
 let bob=walk?mix(breathe-.009,-.028-.019*cos(beatStep*2)-abs(grade)*.135,motionWeight):row?.028*beat:breathe;
 let nod=buy?reach*.201+inspect*.113:shop?.111*reach-.082*call:row?.064*beat:kind==='watch'?.174+.08*slow:.067*sin(1.36*clock);
 let bow=walk?(.016+(.046+.169*grade)*motionWeight+(carry?.041:0)):shop?.055+.214*reach:buy?.159*inspect:row?.151+.132*beat:.021+.041*slow;
 let turn=walk?.079*exc+.037*slow*(1-motionWeight):row?.063*slow:.093*sin(clock);
 let sway=walk?.032*lean+.015*beat*(1-motionWeight):row?.06*slow:.021*beat;
 if(who){
 let listen=attention-reply;
 nod+=.095*listen*(.5+.5*sin(6.5*t+p))+.04*reply*beat;
 bow+=.065*listen;
 turn+=.072*reply;
 if(a&&a.mode==='delivery'){nod+=.16*a.energy;bow+=.101*a.energy}
 }
 let root=J[0];root.makeRotationY(yaw).scale(scaleVec.setScalar(s)).setPosition(x,y,z);
 if(ship)root.premultiply(ship.frame);
 m.x=root.elements[12];m.z=root.elements[14];m.y=root.elements[13];m.heading=yaw;m.stride=exc;
 if(!row){hinge(J[17],root,0,0,0,-Math.atan(grade),0,0);write(base,J[17])}
 const body=hinge(J[1],root,0,.768,0,bow,turn,sway,bob);
 write(base+1,body);
 let neck=walk?(carry?.138:.414)*sin(.903*clock):shop?.404*sin(clock)*(1-reach):buy?.272*slow:kind==='watch'?.485*sin(clock*.65):.37*slow;
 if(who)neck=mix(neck,.056*sin(clock*1.81),attention);
 if(walk)neck+=.209*sin(v.yaw-a.oldYaw);
 write(base+2,hinge(J[2],body,0,1.362,0,nod-.51*bow,neck,-sway*.51));
 write(base+3,hinge(J[3],root,0,.796,0,walk?.018*lean:.017*slow,-turn*.55,.46*sway,bob));
 if(walk){palette[(base+3)*16+12]=.83+.17*abs(exc);palette[(base+3)*16+13]=exc;palette[(base+3)*16+14]=abs(grade)}else palette[(base+3)*16+12]=.001;
 for(let side of [-1,1]){
 let u=(step+(side>0?.5:0))%1,k=base+(side<0?4:7),a=side*.086;
 let forward=walk?mix(.054*side,gaitLength/s*.25*(u<.5?1-4*u:-cos((u-.5)*tau)),motionWeight):.066*side;
 let lift=walk?(.084+.025*abs(grade))*motionWeight*max(0,-sin(tau*u)):0;
 let height=.086+forward*grade+lift;
 let dh=.766+bob-height,dist=hypot(dh,forward),mid=Math.atan2(forward,dh);
 let angleA=mid+Math.acos(clamp((dist*dist+.346**2-.334**2)/(.692*dist)));
 let angleB=mid-Math.acos(clamp((dist*dist+.334**2-.346**2)/(.668*dist)));
 let thigh=hinge(J[4],root,a,.766,0,-angleA,0,0,bob);
 let shin=hinge(J[5],thigh,a,.42,0,angleA-angleB);
 let toe=hinge(J[6],root,a,.086,0,-Math.atan(grade)+lift*2.03*cos((u-.52)*tau),0,0,height-.086,forward);
 write(k,thigh);write(k+1,shin);write(k+2,toe);
 {const i=k*16+12;palette[i+1]=.346*sin(angleA);palette[i+2]=.766+bob-.346*cos(angleA);palette[i+3]=forward;palette[i+17]=height;palette[i+18]=m.coat===7?.1:.088;palette[i+19]=.766+bob}
 let l=base+(side<0?10:12),{elbow,hand}=m.hands[side<0?0:1];
 let swing=0,flex=0,out=0;
 if(walk){
 swing=-side*exc*(carry?.233:m.pose===2?.238:.342)+.049*slow*(1-motionWeight);
 flex=-.137+.083*lean*side-.052*motionWeight;
 if(attention&&side===(m.pose===2||carry?-1:1)){
 swing-=.374*reply+.136*attention;
 flex-=.536*reply+.11*attention;
 out+=side*reply*(.15+.08*sin(t*4.9+p))
 }
 if(carry&&side>0){swing=.021*lean-.149*grade;flex=-.033-.65*grade}
 }else if(shop&&side<0){
 swing=.149*slow-1.04*call-.42*reach;
 flex=-.154+.139*beat-.337*call+.237*reach;
 out=.275*call*sin(7.62*change)
 }else if(buy&&side>0){
 swing=-.31*reach+.124*beat;flex=.444*reach-.14*inspect;out=.129*slow
 }else if(row){
 swing=.36*beat;flex=-.165-.239*beat;
 }else if(m.pose===3&&side<0){
 swing=.083*slow;flex=-.052+.214*sin(clock*5.39)
 }else if((kind==='talk'||shop)&&side>0){
 swing=-.364-.292*slow;flex=-.556-.612*beat;out=.23+.142*sin(2.37*clock)
 }else{ swing=.115*slow;flex=-.08*beat;out=.047*slow }
 const shoulder=hinge(J[10],body,side*m.arm,1.243,0,swing,0,out);
 const wrist=hinge(J[11],shoulder,...elbow,flex);
 write(l,shoulder);write(l+1,wrist);
 if(m.pose===3&&side<0)write(base+14,hinge(J[14],wrist,...hand,.49*sin(5.39*clock),.277*slow,0));
 if(m.pose===2&&side>0)write(base+14,hinge(J[14],wrist,...hand,-.76*(swing+flex)+.112*lean,0,.043*beat));
 if(row&&job.oar===side)write(base+14,hinge(J[14],wrist,...hand,.17*cos(clock*1.85)-.084*beat,-side*.36*beat,0))
 }
 if(carry){
 let yoke=hinge(J[14],body,.188,1.32,0,-.8*bow+.038*lean-.77*Math.atan(grade),-turn*.42,-.497*sway);
 write(base+14,yoke);
 for(let side of [-1,1]){
 let a=side<0?15:16;
 write(base+a,hinge(J[a],yoke,.188,1.234,.825*side,.107*motionWeight*sin(beatStep-.37*side)-.17*bow+.75*Math.atan(grade),.057*slow,.062*motionWeight*sin(beatStep-.42),.012*motionWeight*cos(2*beatStep+side)))}
 }
 }
 for(let j of [-1,1])for(let i=-6;i<=6;i++){
 let x=10*i,z=j>0?20+bank(x):-12+bank(x)*.45;
 if(x<22&&x>-27)continue;
 for(let k of [0,.63])beam([x+k,-.19,z],[x+k,1.51,z],.091,wood);
 for(let h of [.94,1.03,1.12])beam([x-.11,h,z],[x+.75,h,z],.038,warm);
 }
 // Wooden freight barrows with spoked wheels, wattle hampers and draw shafts.
 for(let [x,z,a] of [[-18,32.4,-.19],[-27.68,39.3,.22],[-30,23.7,1.68],[25,-19.5,1.53],[-14,24.33,-1.57]]){
 stop(x,z,1.06,1.67);
 local(x,1.27,z,a,()=>{
 for(let i=-3;i<=3;i++)box(.152*i,.649,0,.146,.094,2.13,warm);
 for(let j of [-1,1]){
 beam([j*.421,.57,-1.1],[j*.299,.884,2.21],.056,wood);
 for(let i=0;i<5;i++)box(.523*j,.86,i*.5-1,.056,.54,.076,deep);
 for(let h of [.86,1.09])box(.51*j,h,0,.056,.072,2.11,wood);
 let f=t=>[j*.606,.523+.507*cos(t*tau),.507*sin(t*tau)];
 for(let i=0;i<22;i++){beam(f(i/22),f((i+1)/22),.048,deep);if(i%2===0)beam([j*.606,.523,0],f(i/22),.018,warm)}
 }
 beam([-.736,.528,0],[.736,.528,0],.086,wood);
 for(let k of [-1,0,1]){
 beam([0,.68,.652*k],[0,1.24,.652*k],.23,0xb88a4b,.316,14);
 for(let j=0;j<8;j++)line(16,t=>[(.232+j*.012)*sin(t*tau),.718+j*.072,.652*k+(.232+j*.012)*cos(t*tau)],wood);
 ball(0,1.23,.652*k,.32,.075,.32,0xd8b481,12,4)
 }
 })}
 for(let k=0;k<12;k++){
 const x=-11+4.26*k,z=26.7+.71*sin(k);
 if(k%4===0)tree(x,1.23,z,7+(k%3),true);
 else if(k%2===0)stall(x,1.27,z,.04*k,true);
 else parasol(x,1.27,z,1.22)
 }
 if(due())await breath();finishFaces();if(due())await breath();finishSigns();flush('汴河船隊 · 放倒桅杆');
 herd64In(await herd64);if(due())await breath();wares64In();
 // The full deck is walkable between rails. Only the actual booths cut
 // into the left shoulder. NPC passing lanes never constrain the camera.
 for(let k=0;k<12;k++){const x=-11+4.26*k,z=26.7+.71*sin(k);k%4===0?stop(x,z,.36,.36):k%2===0?stop(x,z,1.25,.7):stop(x,z,.2,.2)}
 const on=(t,w)=>t>=0&&t<=1&&abs(w)<4.19;
 ground=(x,z)=>{let [t,w]=foot(x,z);return on(t,w)?arch(t):max(.02,rise(x,z))};
 walkable=(x,z)=>{
 const [t,w]=foot(x,z);
 if(t<0||t>1||abs(w)>4.93)return free(x,z)&&shore(x,z)>1.23;
 if(!on(t,w))return false; // rail posts at 4.49, including shoulder clearance
 for(const t0 of [.34,.45,.60]){const a=max(0,abs(t-t0)*L-(t0===.34?1.7:.85)),b=max(0,abs(w+2.85)-.5);if(a*a+b*b<.3*.3)return false}
 if(w>stallOffset+.83)return true;
 for(const booth of bridgeStalls){
 const along=max(0,abs(t-booth)*L-1.18);
 const across=max(0,abs(w-stallOffset)-.53);
 if(along*along+across*across<.29*.29)return false
 }
 return true
 };
 spot('南市入口',-23,31,-15,19,.034);
 for(let [t,name,delta] of [[.1,'虹橋南堍',.46],[.5,'拱頂望船',.015],[.89,'北堍回望',-.64]]){
 let [x,y,z]=path(t,t===.5?3.98:0),[a,,b]=path(t+delta);spot(name,x,z,t===.5?12:a,t===.5?6:b,t===.5?-.498:.052)}
 landmarks.push({name:'虹橋全景',x:21,z:25,lookAt:[-4,5],flight:12,pitch:-.294});
 spot('南市行旅',-23,30.21,-23,27.7,-.127);spot('漕運碼頭',31,-18,20,0,-.05);spot('汴水茶坊',-33,25,-41,17,-.06);
 spot('陶坊買賣',-20.08,30.11,-17.14,27.46,-.098);
 landmarks.push({name:'汴河行舟',x:15,z:24.72,lookAt:[0,4.1],flight:7.28,pitch:-.198})
 if(due())await breath();const city62=streets62();scene.userData.city62=city62;stage(0);
}
flush('餘墨');
// Share immutable vertex arrays across tiles. Bounds include all three vertices;
// the main camera, the orthographic scroll and the water reflection cull independently.
if(blue||town){
 let batches=[];
 scene.traverse(obj=>{
 if(obj.isMesh&&!obj.userData.rig&&obj.geometry.index?.count>96000&&obj.position.lengthSq()===0)batches.push(obj)
 });
 for(const o of batches){if(due())await breath();
 let geometry=o.geometry,p=geometry.attributes.position.array,ids=geometry.index.array;
 const cell=blue?(o.material===paint?25:47):21;
 const faces=ids.length/3,keys=new Int32Array(faces),grid=new Map();
 for(let j=0;j<faces;j++){
 let i=ids[j*3]*3;
 let key=Math.floor((p[i]+.5*cell)/cell)+512*Math.floor((p[i+2]+.5*cell)/cell);
 keys[j]=key;
 let group=grid.get(key);
 if(!group){group={count:0,box:new T.Box3()};grid.set(key,group)}
 group.count+=3
 }
 if(grid.size<2)continue;
 for(let group of grid.values()){group.array=new Uint32Array(group.count);group.count=0}
 const pt=V();
 for(let j=0;j<faces;j++){
 let group=grid.get(keys[j]);
 for(let k=0;k<3;k++){
 let a=ids[3*j+k];group.array[group.count++]=a;
 group.box.expandByPoint(pt.fromArray(p,3*a))
 }}
 let parent=o.parent;parent.remove(o);
 for(let g of grid.values()){
 const part=new T.BufferGeometry();
 for(const k in geometry.attributes)part.setAttribute(k,geometry.attributes[k]);
 part.setIndex(new T.BufferAttribute(g.array,1));
 part.boundingBox=g.box;part.boundingSphere=g.box.getBoundingSphere(new T.Sphere());
 const mesh=new T.Mesh(part,o.material);mesh.name=o.name;parent.add(mesh)
 }
 }
}

return {spawn,lookAt,pitch,bounds,ground,walkable,landmarks,update,steerBoat:lotus?steerBoat:null,bookView:room?null:bookView,ratio:W/H}
}
})();
