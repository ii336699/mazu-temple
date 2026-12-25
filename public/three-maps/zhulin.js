/* 雲湖・畫閣第四幅「竹林雅聚」：依吳昌碩（1844–1927，公共財）水墨立軸的構圖做成立體場景。
 * 作法同 scrolls.js：正面對齊時把畫（zhulin.jpg）投影到立體物件上，一轉角度就露出立體；按入畫可以走進去。 */
(()=>{
'use strict';
const Z=window.TianhouZones=window.TianhouZones||{};
Z.zhulin=async(T,scene)=>{
const {sin,cos,PI,abs,max,min,pow,hypot,sqrt,floor}=Math,tau=PI*2,V=(...a)=>new T.Vector3(...a);
let seed=20261223;const r=(a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),sm=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)},mix=(a,b,t)=>a+(b-a)*t;
const W=40,H=53.4,S=.42,C=sqrt(1-S*S),A=.80;
/* (u,v) on the scroll, at height y → where it stands on the land */
const at=(u,v,y=0)=>[(u-.5)*W,((v-A)*H+y*C)/S];
/* ---------- the land ---------- */
const stream=[[-13.5,-34],[-13.8,-19],[-12.2,-11],[-10.6,-3],[-11.4,5],[-14.2,12],[-19,21],[-24,30]];
const seg=(x,z,L)=>{let d=1e9;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,e]=L[i],t=clamp(((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2));d=min(d,hypot(x-a-t*(c-a),z-b-t*(e-b)))}return d};
const streamD=(x,z)=>seg(x,z,stream);
const trail=[[-16.8,-2.5],[-14,-4.6],[-7,-6],[-4.5,-9.5],[1,-12.2],[9,-12.6]],trail2=[[-4.5,-9.5],[-5.6,-16],[-5.2,-24],[-3.6,-32],[1,-39],[2.6,-43]];
const onPath=(x,z)=>min(seg(x,z,trail),seg(x,z,trail2));
const BR={x:-10.5,z:-5.2,w:3.7,l:1.25},pav={x:4.2,z:-45,R:3},hall={x:10.4,z:-17.2,w:11.2,d:5};
const DOME=[ // [name, x,z, base y, height, rx, rz, steepness, kind]
 ['左崖',-15.6,-31,-.5,14.0,10.8,8.5,3.1,'crag'],['左崖下',-19.4,-19,-.4,5.2,5.2,4.4,2.5,'crag'],
 ['右嶺',13.6,-38.5,1,18.6,10.4,7.4,2.9,'crag'],['右嶺後',21.5,-42,1,15.5,5.5,5,2.6,'crag'],
 ['遠峰左',-6.0,-54,3,11.0,3.7,2.6,7,'far'],['遠峰中',1.9,-55.5,3,13.4,3.0,2.4,8,'far'],['遠峰右',10.4,-57,3,17.6,7.4,3.4,5,'far']];
const inDome0=(x,z,k=1)=>DOME.some(d=>((x-d[1])/d[5])**2+((z-d[2])/d[6])**2<k);
const inDome=(x,z,k=1)=>{const g=k<.9?.6:0,u=x/W+.5;if(z<-26.2+g*-1&&z>-41&&u<.40-.055*max(0,(-27-z)/3)+0*k)return true;if(u>.60&&z<-33.8-g&&z>-49&&x>4+max(0,(-36-z))*.35)return true;return z<-49};
const ground=(x,z)=>{
 let h=.16*sin(x/3+1)*cos(z/4)+.09*sin(x*1.1+z);
 h+=1.75*sm(-8.4,-11.4,z)*sm(-9.2,-6.4,x);                         /* the stone terrace the house stands on */
 h+=7.3*sm(-19,-37,z)*sm(-13,-7,x);                                /* the white slope up to the pavilion */
 h+=1.1*sm(-3,-9,z)*sm(-15.5,-19,x);
 return mix(-.95,h,sm(1.35,2.7,streamD(x,z)))};
const deck=(x,z)=>abs(x-BR.x)<BR.w&&abs(z-BR.z)<BR.l?.62+.34*cos((x-BR.x)/BR.w*PI/2):null;
const floorY=ground(4,-14)+.42;
const onHall=(x,z)=>abs(x-hall.x)<hall.w/2-.25&&abs(z-hall.z)<hall.d/2-.2;
const DATA=await fetch('zhulin.json?v=2').then(r=>r.json());
/* ---------- ink ---------- */
const tex=await new T.TextureLoader().loadAsync('zhulin.jpg?v=3').catch(()=>null);if(tex)tex.anisotropy=4;
const U={now:{value:0},match:{value:0},pigment:{value:tex},wind:{value:1},ready:{value:tex?1:0},cand:{value:new Float32Array(8).fill(-9)},candOn:{value:0},pick:{value:-9},area:{value:new T.Vector3(0,0,1)},shake:{value:new T.Vector2(-9,0)}};
const common=`
varying vec3 P,N,tone;varying vec2 st;varying float kind;
uniform float now,match,ready;uniform sampler2D pigment;
float seed(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seed(a),seed(a+vec2(1.,0.)),f.x),mix(seed(a+vec2(0.,1.)),seed(a+1.),f.x),f.y);}
float fbm(vec2 p){return .55*noise(p)+.28*noise(p*2.1+3.1)+.17*noise(p*4.3+7.7);}
uniform float cand[8];uniform float candOn,pick;uniform vec3 area;
/* 畫是墨色的，只有能敲的竹子有顏色；附近其他竹子退成淡墨 */
vec3 mark(vec3 c){if(candOn<.01||kind<-.5||match>.001)return c;float is=0.;for(int i=0;i<8;i++)is=max(is,1.-step(.5,abs(kind-cand[i])));
 float l=dot(c,vec3(.33,.5,.17));if(is<.5){float d=length(P.xz-area.xy);return mix(c,vec3(.893,.868,.815),candOn*.72*(1.-smoothstep(area.z,area.z+5.,d)));}
 vec3 g=mix(vec3(.10,.30,.16),vec3(.52,.76,.42),smoothstep(.05,.75,l));if(abs(kind-pick)<.5)g=mix(vec3(.16,.50,.18),vec3(.80,1.,.52),smoothstep(.02,.6,l))+.05*sin(now*7.);return mix(c,g,candOn*.94);}
const vec3 paper=vec3(.893,.868,.815);
/* 墨分五色: a tone settles into one of five washes; each wash has a wandering, darker drying edge */
vec3 suiboku(vec3 c,vec2 w){
 float l=dot(c,vec3(.33,.5,.17));float g=noise(w*1.7)*.6+noise(w*6.3)*.4;l=clamp(l+(g-.5)*.17,0.,1.);
 float k=l*5.,f=fract(k),q=(floor(k)+smoothstep(.0,.42,f))/5.;float rim=smoothstep(.0,.09,f)*(1.-smoothstep(.09,.3,f));
 q-=rim*.075*step(.9,k);vec3 inkc=mix(vec3(.075,.078,.08),paper*1.02,clamp(q*1.24-.13,0.,1.));
 return mix(inkc,inkc*(c/max(l,.06))*1.02,.20);}
vec2 scroll(){return vec2(.5+P.x/40.,1.-.8-(P.z*.42-P.y*.90752)/53.4);}
vec3 brush(vec3 c,float amt,float near){vec2 q=scroll();if(ready<.5||q.x<.004||q.x>.996||q.y<.004||q.y>.996)return c;float d=length(cameraPosition-P);
 float front=smoothstep(-.15,.35,normalize(N+1e-5).z);vec3 t=texture2D(pigment,q).rgb;return mix(c,t,amt*front*mix(1.,smoothstep(3.,13.,d),near));}
void finish(vec3 c,float a){
  c=suiboku(c,vec2(P.x+P.z*.53,P.y*1.13+P.z*.37));
 float d=length(cameraPosition-P);
 float hz=match>0.?smoothstep(20.,80.,-P.z)*.55:smoothstep(14.,82.,d)*(.80-.36*smoothstep(4.,11.,P.y)*step(.5,1.-step(-44.,P.z)));
 hz=clamp(hz+(match>0.?0.:.26*exp(-max(P.y-.2,0.)*.5)*smoothstep(10.,36.,d)),0.,1.);
 c=mix(c,paper,hz);
 if(match>.001&&ready>.5){vec2 uv=vec2(.5+P.x/${W.toFixed(2)},1.-${A.toFixed(3)}-(P.z*${S.toFixed(4)}-P.y*${C.toFixed(5)})/${H.toFixed(2)});
  c=mix(c,texture2D(pigment,uv).rgb,match*.97);}
 float fib=noise(gl_FragCoord.xy*vec2(.035,.9))*.5+noise(gl_FragCoord.xy*vec2(.8,.05))*.5;
 c+=(seed(gl_FragCoord.xy)-.5)*.032+(fib-.5)*.026;gl_FragColor=vec4(c,a);
}`;
const vert=`varying vec3 P,N,tone;varying vec2 st;varying float kind;attribute vec3 color;
uniform float now,wind,match;
#ifdef USE_INSTANCING
attribute vec4 root;attribute vec3 bend;uniform float cand[8];uniform float candOn;uniform vec2 shake;
#endif
void main(){vec4 q=vec4(position,1.);vec3 n=normal;st=uv;tone=color;kind=-1.;
#ifdef USE_INSTANCING
#ifdef STALK
 {float is=0.;for(int i=0;i<8;i++)is=max(is,1.-step(.5,abs(bend.z-cand[i])));q.xz*=1.+is*candOn*1.15;}
#endif
 q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
#endif
 q=modelMatrix*q;P=q.xyz;N=mat3(modelMatrix)*n;
#ifdef USE_INSTANCING
 float h=clamp((P.y-root.x)/root.y,0.,1.3);kind=bend.z;
 float gust=(.55+.45*sin(now*.7-P.x*.06+root.z*.3))*wind*(1.-step(.001,match));
 vec2 blow=vec2(.95,.24)*gust*root.w+.07*vec2(sin(now*1.9+root.z),cos(now*1.6+root.z*1.7))*wind;
 blow+=(1.-step(.5,abs(bend.z-shake.x)))*shake.y*vec2(sin(now*41.),cos(now*33.))*.16;
 P.xz+=(bend.xy+blow)*h*h;P.y-=.12*dot(bend.xy+blow,bend.xy+blow)*h*h;
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
const mat=(body,o={})=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:vert,fragmentShader:common+body,...o});
const M={
 wash:mat(`void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);float rim=abs(dot(n,e)),L=dot(n,normalize(vec3(-.5,.8,.35)));
  float b=fbm(vec2(P.x+P.z*.6,P.y*1.7)*3.);vec3 c=tone*(.86+.2*L+.2*(b-.5));c=mix(vec3(.10,.10,.095),c,smoothstep(.16,.42+.14*(b-.5),rim));finish(c,1.);}`),
 stalk:mat(`void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);float rim=abs(dot(n,e));
  float b=noise(vec2(st.x*9.,P.y*5.));vec3 c=tone*(.72+.5*smoothstep(.2,1.,rim)+.16*(b-.5));
  float seg=fract(st.y*11.);float node=smoothstep(.0,.035,seg)*(1.-smoothstep(.965,1.,seg));c=mix(c*.32,c,node);
  float fly=step(.965,noise(vec2(st.x*24.,P.y*1.9)));c=mix(c,vec3(.80,.77,.69),fly*.45);finish(c,1.);gl_FragColor.rgb=mark(gl_FragColor.rgb);}`,{defines:{STALK:1}}),
 /* 竹葉貼到鏡頭前會擋住人，靠近就變透 */leaf:mat(`void main(){float dz=1./gl_FragCoord.w;if(dz<3.4&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(1.1,3.4,dz))discard;float b=noise(P.xy*7.+P.z);finish(tone*(.8+.45*b)*mix(1.,.72,st.y),1.);gl_FragColor.rgb=mark(gl_FragColor.rgb);}`),
 rock:mat(`void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);float rim=abs(dot(n,e)),L=clamp(dot(n,normalize(vec3(-.55,.75,.3))),-1.,1.);
  vec2 q=vec2(P.x*1.1+P.z*.9,P.y*.55);float w=fbm(q*1.4);float cun=smoothstep(.50,.80,noise(vec2(q.x*7.+w*6.,q.y*1.5+w*2.)));
  float dry=noise(P.xz*26.+P.y*19.);float sh=clamp(.52-.55*L+.35*(w-.5),0.,1.);
  vec3 c=mix(tone*1.04,vec3(.16,.165,.17),sh*.98);c=mix(c,vec3(.09,.09,.085),cun*(.28+.5*sh)*smoothstep(.22,.6,dry));
  c=mix(vec3(.07),c,smoothstep(.07,.27,rim+.12*(w-.5)));
  float mz=fbm(P.xz*1.1+P.y*1.7);float mf=noise(vec2(P.x*7.+P.z*5.,P.y*8.+P.z*3.));float moss=smoothstep(.54,.64,mf*.62+mz*.52)*smoothstep(.05,.7,n.y+.3*(w-.5))*mix(1.25,.9,step(.7,tone.r));c=mix(c,vec3(.05),moss*.9);c=brush(c,.62,1.);finish(c,1.);}`),
 land:mat(`void main(){float w=fbm(P.xz*.33),f=fbm(P.xz*1.9);vec3 c=mix(vec3(.87,.85,.80),vec3(.80,.785,.74),smoothstep(.36,.72,w)*(1.-tone.r));
  c=mix(c,vec3(.93,.91,.86),tone.r);c*=.93+.15*f;c=mix(c,vec3(.23,.235,.21),tone.g*(.55+.5*f));
  float dot1=step(.80,noise(P.xz*9.))*(1.-tone.r)*(1.-tone.g);c=mix(c,vec3(.2),dot1*.28);finish(c,1.);}`),
 water:mat(`void main(){vec2 q=vec2(st.y*46.,(st.x-.5)*5.4);float w=noise(vec2(q.x*.35-now*.42,q.y*1.4));
  float l=sin(q.y*8.2+w*5.4+.8*sin(q.x*.8-now*1.1));float line=smoothstep(.84,.985,l)*smoothstep(.22,.58,noise(vec2(q.x*.8-now*.7,floor(q.y*1.4)*3.7)));
  vec3 c=mix(vec3(.93,.915,.87),vec3(.10),line*.88);c=mix(c,vec3(.52,.53,.53),smoothstep(1.7,2.6,abs(q.y))*.5);finish(c,1.);}`),
 crag:mat(`void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);float rim=abs(dot(n,e));float t=st.y;float a=st.x*46.;
  float w=fbm(vec2(a*.55,P.y*.10));float fall=noise(vec2(a*2.2+w*3.,P.y*.13+w));float dry=noise(vec2(a*17.,P.y*.85));
  float ink1=smoothstep(.46,.74,fall)*smoothstep(.30,.62,dry+.25*t);vec3 c=mix(vec3(.93,.91,.865),vec3(.40,.41,.42),smoothstep(.30,.72,w+.20*t)*.62);
  c=mix(c,vec3(.17,.175,.18),ink1*(.30+.55*smoothstep(.1,.85,t)));
  float crown=smoothstep(.60,.93,t+.20*(w-.5));float blot=smoothstep(.38,.6,fbm(vec2(a*2.7,P.y*1.5)));c=mix(c,vec3(.075),crown*blot*.9);
  float md=noise(vec2(a*6.3,P.y*3.9))*.60+fbm(vec2(a*.9,P.y*.5))*.55;c=mix(c,vec3(.05),smoothstep(.64,.72,md)*smoothstep(.40,.85,t+.25*(w-.5))*.95);
  c=mix(vec3(.05),c,smoothstep(.02,.20,rim+.10*(w-.5)));c=brush(c,.86,.55);finish(c,1.);}`),
 far:mat(`void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);float a=st.x*30.,t=st.y;float w=fbm(vec2(a*.4,P.y*.16));
  float fly=noise(vec2(a*6.5+w*2.,P.y*.42))*.6+noise(vec2(a*22.,P.y*2.1))*.4;vec3 c=mix(vec3(.47,.48,.495),vec3(.585,.59,.60),w);
  c=mix(c,vec3(.80,.79,.765),smoothstep(.60,.78,fly)*smoothstep(1.,.25,t)*.8);c=mix(c,vec3(.36,.37,.385),smoothstep(.34,.10,abs(dot(n,e)))*.45);
  c=mix(c,vec3(.893,.868,.815),smoothstep(.30,.0,t)*.85);c=brush(c,.95,0.);finish(c,1.);}`),
 back:mat(`void main(){vec3 c=paper;if(match>.001&&ready>.5){vec2 uv=vec2(.5+P.x/40.,1.-.8-(P.z*.42-P.y*.90752)/53.4);c=mix(c,texture2D(pigment,uv).rgb,match*.97);}gl_FragColor=vec4(c,1.);}`),
 tile:mat(`void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);vec2 q=vec2(st.x*26.,st.y*9.);float row=fract(q.y);float jog=.5*mod(floor(q.y),2.);float gap=min(fract(q.x+jog),1.-fract(q.x+jog));
  float b=noise(q*3.1);if(!gl_FrontFacing){float rf=abs(fract(st.x*13.)-.5);vec3 u=vec3(.70,.69,.65)*(.92+.16*(b-.5));u=mix(vec3(.12),u,smoothstep(.06,.11,rf));finish(u,1.);return;}vec3 c=mix(vec3(.60,.60,.60),vec3(.80,.79,.75),b);c=mix(vec3(.07),c,smoothstep(.02,.13+.05*b,gap));c=mix(vec3(.06),c,smoothstep(.0,.24+.1*b,row));finish(c,1.);}`),
 slab:mat(`void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);float w=fbm(P.xz*1.5+P.y*2.);float L=clamp(dot(n,normalize(vec3(-.5,.8,.35))),0.,1.);vec3 c=vec3(.89,.875,.83)*mix(.55,1.,L)*(.86+.28*(w-.3));float cr=smoothstep(.47,.5,noise(vec2(P.x*1.2+w*4.,P.z*3.+P.y*9.)))*(1.-smoothstep(.5,.54,noise(vec2(P.x*1.2+w*4.,P.z*3.+P.y*9.))));c=mix(c,vec3(.12),cr*.75);c=mix(vec3(.06),c,smoothstep(.02,.16,abs(dot(n,e))));finish(c,1.);}`),
 plain:mat(`void main(){float b=fbm(P.xy*1.3+P.z);finish(tone*(.93+.13*(b-.5)),1.);}`),
 hill:mat(`void main(){float w=fbm(P.xy*.075+P.z);float t=st.y;float cun=smoothstep(.5,.86,noise(vec2(P.x*.55+w*5.,P.y*.13+w*2.)));
  vec3 c=mix(paper,tone,smoothstep(.02,.95,t)*(.72+.7*(w-.3)));c=mix(c,suiboku(c,P.xy*.09),.75);c=mix(c,c*.55,cun*t*t*.6);c=mix(c,paper,.10+.62*pow(1.-t,1.5));
  float fib=noise(gl_FragCoord.xy*.7);c+=(fib-.5)*.02;
  if(match>.001&&ready>.5){vec2 uv=vec2(.5+P.x/${W.toFixed(2)},1.-${A.toFixed(3)}-(P.z*${S.toFixed(4)}-P.y*${C.toFixed(5)})/${H.toFixed(2)});c=mix(c,texture2D(pigment,uv).rgb,match*.97);}
  gl_FragColor=vec4(c,1.);}`),
};
scene.fog=null;scene.background=new T.Color(.893,.868,.815);
/* ---------- geometry helpers ---------- */
const col=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const c=typeof f==='function'?f(p.getX(i),p.getY(i),p.getZ(i)):f;a.set(c,i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const put=(g,m,x=0,y=0,z=0,parent=scene)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o};
const INK=[.15,.155,.145],PALE=[.86,.835,.75],WOOD=[.30,.285,.26],STRAW=[.72,.68,.585];
const solids=[],grid=new Map(),cell=2,key=(a,b)=>a+','+b;
const block=(x,z,q)=>{solids.push([x,z,q]);for(let a=floor((x-q)/cell);a<=floor((x+q)/cell);a++)for(let b=floor((z-q)/cell);b<=floor((z+q)/cell);b++){const k=key(a,b);grid.has(k)||grid.set(k,[]);grid.get(k).push([x,z,q])}};
const free=(x,z,pad=.26)=>!(grid.get(key(floor(x/cell),floor(z/cell)))||[]).some(s=>hypot(x-s[0],z-s[1])<s[2]+pad);
/* land and the paper behind it */
{const g=new T.PlaneGeometry(110,130,220,230);g.rotateX(-PI/2);g.translate(0,0,-18);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 col(g,(x,y,z)=>[max(sm(1.5,.5,onPath(x,z)),sm(-24,-34,z)*.8,sm(9,15,z)*.75),sm(3.1,1.7,streamD(x,z))*.5,0]);put(g,M.land).name='坡地';
 const o=put(new T.PlaneGeometry(420,260).translate(0,60,-86),M.back);col(o.geometry,PALE);o.name='紙';
 /* the water ribbon */
 const n=70,q=new T.CatmullRomCurve3(stream.map(([x,z])=>V(x,0,z))),P=[],U2=[],I=[],N2=[];for(let i=0;i<=n;i++){const t=i/n,c=q.getPoint(t),d=q.getTangent(t),wd=2.7+.5*sin(t*9);for(const k of [0,1]){const f=(k-.5)*2*wd;P.push(c.x-d.z*f,-.22+.012*i%.02,c.z+d.x*f);U2.push(k,t);N2.push(0,1,0)}if(i<n){const b=i*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}
 const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(P,3));w.setAttribute('normal',new T.Float32BufferAttribute(N2,3));w.setAttribute('uv',new T.Float32BufferAttribute(U2,2));w.setIndex(I);put(col(w,PALE),M.water).name='溪水'}
/* mountains: the painted outline, given depth. Depth moves along the picture's own sight line, so seen from the front every point still sits on its brush mark */
const yAt=(v,z)=>((A-v)*H+z*S)/C;
const relief=(name,top,foot,zr,zf,m,fold,o={})=>{const nu=150,nt=64,P=[],U2=[],I=[],u0=top[0][0],u1=top[top.length-1][0],edge=o.edge||.10;
 const lineAt=(L,u)=>{let k=1;while(k<L.length-1&&u>L[k][0])k++;const [a,b]=L[k-1],[c,d]=L[k];return b+(d-b)*clamp((u-a)/(c-a))};
 for(const back of [0,1]){const base=P.length/3;for(let j=0;j<=nt;j++)for(let i=0;i<=nu;i++){const a=i/nu,u=mix(u0,u1,a),t=j/nt,vt=lineAt(top,u),vf=max(vt+.004,lineAt(foot,u)),v=mix(vt,vf,t);
  const e=sm(0,edge,a)*sm(1,1-edge,a);let z;if(!back){const f=(sin(u*83+sin(t*5+u*21)*1.3)*.5+sin(u*171+t*4)*.3+sin(u*37+t*9)*.45)*fold*sm(0,.12,t);z=mix(zr,zf,pow(t,.72)*mix(.35,1,e))+f*e-(1-e)*1.2;const x=(u-.5)*W;P.push(x,yAt(v,z),z)}
  else{z=zr-(zf-zr)*.7*pow(t,.6)*mix(.3,1,e)-.05-(1-e)*1.2;const x=(u-.5)*W,yt=yAt(vt,zr-(1-e)*1.2);P.push(x,mix(yt,o.y0??-1,t),z)}U2.push(a*(o.rep||1),1-t)}
  for(let j=0;j<nt;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+nu+1;back?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U2,2));g.setIndex(I);g.computeVertexNormals();put(col(g,PALE),m).name=name};
relief('遠峰左',[[.272,.335],[.285,.24],[.30,.152],[.325,.138],[.385,.143],[.415,.165],[.44,.185],[.447,.24],[.455,.30]],[[0,.37],[1,.37]],-55,-51.5,M.far,.35,{y0:4});
relief('遠峰中',[[.455,.29],[.47,.20],[.482,.10],[.49,.068],[.512,.060],[.563,.07],[.587,.11],[.602,.18],[.615,.25]],[[0,.33],[1,.33]],-57,-53.5,M.far,.35,{y0:4});
relief('遠峰右',[[.595,.24],[.615,.15],[.64,.07],[.657,.034],[.68,.015],[.76,.009],[.85,.018],[.90,.05],[.945,.093],[.978,.14],[.99,.22],[1.0,.34]],[[0,.36],[1,.36]],-60,-54.5,M.far,.5,{y0:4});
relief('右嶺',[[.555,.45],[.585,.40],[.64,.29],[.66,.215],[.685,.165],[.725,.118],[.755,.080],[.80,.070],[.84,.085],[.87,.108],[.905,.14],[.94,.17],[.97,.155],[1.0,.17],[1.03,.25],[1.12,.42]],[[0,.455],[.8,.455],[1.2,.47]],-42.5,-34.5,M.crag,.85,{y0:3,edge:.07});
relief('左崖',[[-.16,.50],[-.06,.36],[.0,.335],[.025,.298],[.055,.283],[.10,.288],[.145,.305],[.185,.34],[.27,.405],[.33,.45],[.37,.485],[.405,.525],[.43,.572]],[[-.2,.585],[.43,.585]],-35.5,-26.8,M.crag,.8,{y0:-1,edge:.05});
/* rocks, set where the scroll has them */
const rock=(x,z,s,sy=.75,up=0,dark=0,solid=1)=>{const g=new T.SphereGeometry(1,22,15),p=g.attributes.position,a=r(0,9);for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),n=1+.17*sin(v.x*3.1+a)*cos(v.z*2.7+a*2)+.12*sin(v.y*5.3+a*3+v.x*3)+.05*sin(v.z*9+a);v.multiplyScalar(n);const f=max(abs(v.x),abs(v.y),abs(v.z));v.multiplyScalar(mix(1,.86/f,.42));if(v.y<-.45)v.y=-.45;p.setXYZ(i,v.x*s,v.y*s*sy,v.z*s*.82)}
 g.computeVertexNormals();const o=put(col(g,dark?[.55,.545,.53]:[.76,.74,.70]),M.rock,x,ground(x,z)+s*sy*.28+up,z);if(solid)block(x,z,s*.84);return o};
for(const [u,v,q,t] of DATA.rocks){const heap=sm(.70,.80,v)*sm(.99,.86,v)*sm(.17,.33,u)*sm(.80,.60,u),y=.25+heap*1.25+(t>.62?.25:0),[x,z]=at(u,v,y);if((z>hall.z-3&&z<-11.4&&x>3.4&&x<17.2)||onPath(x,z)<q*.98+1.05||streamD(x,z)<1.0||deck(x,z)!==null)continue;rock(x,z,q*(.80+.18*r()),r(.62,.98)*(heap>.4?.85:1),heap*1.0,t<.42?1:0)}
for(const [x,z,s] of [[-7.4,-13,1.0],[-8.2,-10.6,1.1],[19,-12.6,1.5],[-1.4,-41,1],[-7.6,-37,1.4],[-2.2,-20,.9]])rock(x,z,s,.8);
/* the terrace edge: laid slabs */
for(let i=0;i<26;i++){const t=i/25,x=mix(-7.6,-1.2,t),z=mix(-9.4,-8.2,t);if(onPath(x,z)<1.7)continue;/* 路要通過的地方留空 */block(x,z,.55);for(let k=0;k<3;k++){const g=new T.BoxGeometry(r(.8,1.5),.42,r(.8,1.3),4,2,3),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setXYZ(j,p.getX(j)+r(-.04,.04),p.getY(j)+r(-.04,.04),p.getZ(j)+r(-.05,.05));g.computeVertexNormals();const o=put(col(g,[.62,.61,.60]),M.slab,x+r(-.2,.2),.28+k*.46,z+r(-.2,.2)-k*.12);o.rotation.y=r(-.2,.2)}}
/* stone bridge: two long slabs over a boulder pier */
for(const s of [-1,1])for(let i=0;i<7;i++){const x=BR.x-BR.w+(i+.5)*BR.w*2/7,g=new T.BoxGeometry(1.14,.34,1.16,5,2,4),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setXYZ(j,p.getX(j)+r(-.03,.03),p.getY(j)+r(-.03,.03),p.getZ(j)+r(-.03,.03));g.computeVertexNormals();const o=put(col(g,[.86,.845,.10]),M.slab,x,deck(x,BR.z)-.17,BR.z+s*.6);o.rotation.z=-.34*sin((x-BR.x)/BR.w*PI/2)*PI/2/BR.w}
for(const x of [-13.2,-10.5,-7.8])for(const z of [-.55,.55])rock(x,BR.z+z,.62,1.0,-.55,0,0); /* 橋墩在橋面下，不擋橋面上的人 */
/* the house: a tiled wing on the left, a gabled hall on the right, both open to the garden */
{const G=new T.Group();G.position.set(0,floorY,0);scene.add(G);const zf=hall.z+hall.d/2,zb=hall.z-hall.d/2,beam=(a,b,t,c=INK,m=M.plain)=>{const A1=V(...a),B1=V(...b),g=new T.BoxGeometry(t,t,A1.distanceTo(B1));const o=put(col(g,c),m,0,0,0,G);o.position.copy(A1).lerp(B1,.5);o.lookAt(o.position.clone().add(B1.clone().sub(A1)));return o};
 put(col(new T.BoxGeometry(hall.w+.7,.3,hall.d+.8),[.84,.82,.77]),M.plain,hall.x,-.15,hall.z,G);
 const X=[4.9,7.6,10.4,13.2,15.9];for(const x of X)for(const z of [zf,zb]){beam([x,0,z],[x,3.1,z],.17);block(x,z,.13)}
 for(const z of [zf,zb]){beam([X[0],3.1,z],[X[4],3.1,z],.2);beam([X[0],2.6,z],[X[4],2.6,z],.08)}
 put(col(new T.PlaneGeometry(hall.w,3),[.90,.88,.83]),M.plain,hall.x,1.5,zb+.05,G);for(let i=0;i<=20;i++)beam([X[0]+i*.55,.05,zb+.1],[X[0]+i*.55,3,zb+.1],.035);for(let i=0;i<7;i++)beam([X[0],.45+i*.42,zb+.1],[X[4],.45+i*.42,zb+.1],.03);
 for(const s of [0,4]){for(let k=0;k<3;k++)beam([X[s],.35+k*.36,zf],[X[s],.35+k*.36,zb],.06)}
 for(let k=0;k<3;k++)beam([X[0],.3+k*.34,zf],[X[1]+.1,.3+k*.34,zf],.06);for(let i=0;i<9;i++)beam([X[0]+i*.34,0,zf],[X[0]+i*.34,1,zf],.045);
 const roof=(pts,m=M.tile,c=PALE)=>{const g=new T.BufferGeometry(),P=[],U2=[],I=[];const n=14;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,a=V(...pts[0]).lerp(V(...pts[1]),u),b=V(...pts[3]).lerp(V(...pts[2]),u),q=a.lerp(b,v);q.y-=.32*sin(v*PI);P.push(q.x,q.y,q.z);U2.push(u,v)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U2,2));g.setIndex(I);g.computeVertexNormals();return put(col(g,c),m,0,0,0,G)};
 /* wing */ roof([[4.6,5.0,hall.z],[10.6,5.0,hall.z],[10.6,2.95,zf+1.1],[3.7,2.95,zf+1.1]]);roof([[4.6,5.0,hall.z],[10.6,5.0,hall.z],[10.6,2.95,zb-1],[3.7,2.95,zb-1]]);roof([[4.6,5,hall.z],[4.6,5,hall.z],[3.7,2.95,zf+1.1],[3.7,2.95,zb-1]]);
 /* hall: gable faces the garden, with a tiled skirt under it */
 const gx=13.1,gw=3.7,gy=6.5;roof([[9.3,3.0,zf+1.3],[16.9,3.0,zf+1.3],[16.0,4.05,zf-.1],[10.2,4.05,zf-.1]]);
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([gx-gw,3.95,zf-.1,gx+gw,3.95,zf-.1,gx,gy,zf-.1],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));g.setIndex([0,1,2]);g.computeVertexNormals();put(col(g,[.93,.915,.87]),M.plain,0,0,0,G);
  beam([gx-gw,3.95,zf],[gx,gy,zf],.17);beam([gx+gw,3.95,zf],[gx,gy,zf],.17);beam([gx-1.7,4.75,zf],[gx+1.7,4.75,zf],.11);beam([gx-1.0,5.45,zf],[gx+1.0,5.45,zf],.1);beam([gx-.75,4.75,zf],[gx-.75,5.45,zf],.1);beam([gx+.75,4.75,zf],[gx+.75,5.45,zf],.1);beam([gx-1.6,4.1,zf],[gx-1.6,4.75,zf],.1);beam([gx+1.6,4.1,zf],[gx+1.6,4.75,zf],.1);beam([gx,5.45,zf],[gx,gy,zf],.1)}
 for(const s of [-1,1])roof([[gx,gy+.12,zf+.35],[gx,gy+.12,zb-.6],[gx+s*(gw+.45),3.6,zb-.6],[gx+s*(gw+.45),3.6,zf+.35]],M.plain,[.80,.785,.74]);beam([gx,gy+.16,zf+.4],[gx,gy+.16,zb-.6],.15);
 /* a low table and screens inside */ put(col(new T.BoxGeometry(1.7,.09,.95),[.36,.34,.32]),M.plain,12.6,.62,hall.z+.3,G);for(const a of [-.7,.7])for(const b of [-.35,.35])beam([12.6+a,0,hall.z+.3+b],[12.6+a,.6,hall.z+.3+b],.07);block(12.6,hall.z+.3,.85);
 for(const x of [12.1,12.6,13.1])put(col(new T.CylinderGeometry(.075,.05,.09,12),PALE),M.wash,x,.71,hall.z+.3,G);const tp=put(col(new T.SphereGeometry(.16,16,12),[.2,.2,.2]),M.wash,12.45,.78,hall.z+.05,G);tp.scale.y=.8;
 G.name='竹裡館'}
/* the hillside pavilion */
{const G=new T.Group(),y=ground(pav.x,pav.z);G.position.set(pav.x,y,pav.z);scene.add(G);for(const a of [-1,1])for(const b of [-1,1]){put(col(new T.CylinderGeometry(.08,.09,2.3,8),INK),M.plain,a*1.5,1.15,b*1.3,G);block(pav.x+a*1.5,pav.z+b*1.3,.12)}
 const g=new T.ConeGeometry(2.75,1.75,4,8,true);g.rotateY(PI/4);g.computeVertexNormals();put(col(g,[.62,.615,.60]),M.plain,0,3.1,0,G);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,o=put(col(new T.CylinderGeometry(.045,.045,3.25,6),INK),M.plain,1.375*sin(a),3.1,1.375*cos(a),G);o.quaternion.setFromUnitVectors(V(0,1,0),V(-2.75*sin(a),1.75,-2.75*cos(a)).normalize())}G.name='山亭'}
/* 石板路：讓人一眼看出往哪走 */
for(const L of [trail,trail2])for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,e]=L[i],n=max(1,Math.round(hypot(c-a,e-b)/1.05));for(let k=0;k<n;k++){const t=(k+.5)/n,s=k%2?1:-1,x=mix(a,c,t)+(e-b)/hypot(c-a,e-b)*.20*s,z=mix(b,e,t)-(c-a)/hypot(c-a,e-b)*.20*s;if(deck(x,z)!==null||streamD(x,z)<1.9||z<-13.6&&x>3.6)continue;const g=new T.CylinderGeometry(1,1.06,.09,11,1),p=g.attributes.position,q=r(0,6);for(let j=0;j<p.count;j++){const an=Math.atan2(p.getZ(j),p.getX(j)),m=1+.10*sin(an*3+q)+.06*sin(an*5+q*2);p.setX(j,p.getX(j)*m);p.setZ(j,p.getZ(j)*m)}g.computeVertexNormals();const y=ground(x,z),gx=(ground(x+.4,z)-ground(x-.4,z))/.8,gz=(ground(x,z+.4)-ground(x,z-.4))/.8,o=put(col(g,[.80,.785,.74]),M.slab,x,y+.012,z);o.scale.set(r(.40,.50),1,r(.34,.44));o.rotation.set(Math.atan(gz),0,-Math.atan(gx));}}
/* people */
const people=[];
function person(x,z,face,o={}){const G=new T.Group(),y=(o.y??ground(x,z));G.position.set(x,y,z);G.rotation.y=face;const seat=o.seat,robe=o.robe||PALE,h=seat?.98:1.42;
 const prof=(seat?[[.50,0],[.56,.16],[.50,.42],[.33,.62],[.31,.86],[.13,1.0]]:[[.36,0],[.38,.1],[.32,.55],[.26,.92],[.30,1.2],[.12,1.42]]).map(p=>new T.Vector2(...p));
 const g=new T.LatheGeometry(prof,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Zz=p.getZ(i),a=Math.atan2(X,Zz),t=1-Y/h,k=1+.085*t*sin(a*9+Y*3)+(seat?.32*t*max(0,cos(a)):0);p.setX(i,X*k);p.setZ(i,Zz*k*.86)}g.computeVertexNormals();put(col(g,(X,Y)=>robe.map(v=>v*(.80+.2*Y/h))),M.wash,0,0,0,G);
 put(col(new T.TorusGeometry(seat?.33:.285,.028,6,26),INK),M.wash,0,seat?.62:.93,0,G).rotation.x=PI/2;
 const hy=h+.17;const head=put(col(new T.SphereGeometry(.185,20,16),[.90,.80,.69]),M.wash,0,hy,.015,G);head.scale.set(.94,1.08,.96);
 const hair=put(col(new T.SphereGeometry(.2,18,10,0,tau,0,1.45),o.old?[.80,.78,.72]:INK),M.wash,0,hy+.035,-.03,G);hair.rotation.x=-.42;put(col(new T.SphereGeometry(.075,10,8),o.hat||INK),M.wash,0,hy+.25,-.05,G);if(o.hat)put(col(new T.CylinderGeometry(.13,.17,.13,14),o.hat),M.wash,0,hy+.2,-.03,G);
 for(const s of [-1,1])put(col(new T.SphereGeometry(.018,6,5),[.05,.05,.05]),M.leaf,s*.065,hy+.02,.185,G);
 if(o.beard){const b=put(col(new T.ConeGeometry(.075,.32,8),o.old?[.86,.84,.78]:INK),M.wash,0,hy-.25,.13,G);b.rotation.x=PI-.22}
 for(const s of [-1,1]){const g=new T.CylinderGeometry(.075,.165,.56,10);const m=put(col(g,robe.map(v=>v*.93)),M.wash,s*.29,h*.70+(o.up===s?.18:0),.18,G);m.rotation.set(o.up===s?-1.75:-1.0,0,s*.32)}
 if(o.staff)put(col(new T.CylinderGeometry(.022,.026,1.75,6),WOOD),M.wash,.42,.86,.3,G);
 scene.add(G);people.push({G,ph:r(0,6)});block(x,z,o.thin||(seat?.55:.36));return G}
{const WHT=[.95,.935,.89],GR=[.66,.665,.665],y=floorY;
 person(-4.4,-6.1,-1.8,{robe:WHT,staff:1,beard:1,hat:INK});
 person(11.4,hall.z+.55,1.2,{seat:1,y,robe:WHT,beard:1});person(13.9,hall.z+.35,-1.4,{seat:1,y,robe:WHT,hat:INK});person(12.6,hall.z-.75,0,{seat:1,y,robe:GR,old:1,beard:1});
 person(8.6,hall.z+1.1,.2,{y,robe:WHT,up:1});
 const p1=at(.575,.315,8.8),p2=at(.35,.34,8.2);for(const [q,o] of [[p1,{robe:WHT,beard:1}],[[p1[0]+1.35,p1[1]-.2],{robe:GR,hat:INK}],[p2,{robe:WHT,old:1,beard:1}]]){const Y=ground(...q);person(q[0],q[1],o.robe===GR?-1.3:1.1,{seat:1,y:Y-.12,...o})}}
/* ---------- bamboo ---------- */
const stalks=[];const tryStalk=(x,z,h,q,gap)=>{if(streamD(x,z)<2.5||onPath(x,z)<1.1||inDome(x,z,.80)||(abs(x-hall.x)<hall.w/2+1.2&&z>hall.z-hall.d/2-1.4&&z<hall.z+hall.d/2+4.6&&!(x<4.6&&z<-13))||hypot(x-pav.x,z-pav.z)<2.6||!free(x,z,gap))return;block(x,z,q+.02);stalks.push({x,z,y:ground(x,z)-.1,h,q,ph:r(0,tau),bx:r(-.75,.75),bz:r(-.3,.55),sgn:1})};
const clump=(cx,cz,n,R)=>{for(let i=0;i<n;i++){const a=r(0,tau),d=R*sqrt(r());tryStalk(cx+d*sin(a),cz+d*cos(a),r(4.4,7.6),r(.042,.078),.2)}};
for(const [u,v,y0] of DATA.bamboo){let y=y0,x,z;const h=r(3.4,6.0);for(let k=0;k<3;k++){[x,z]=at(u,v+h*.42*C/H,y);y=ground(x,z)}tryStalk(x+r(-.15,.15),z+r(-.15,.15),h,r(.030,.058),.07)}
{const N=stalks.length,g=new T.CylinderGeometry(.72,1,1,6,11,true);g.translate(0,.5,0);col(g,[.40,.405,.385]);
 const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)*11,f=0;const k=1;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}
 const inst=(geo,m,n)=>{const o=new T.InstancedMesh(geo,m,n);geo.setAttribute('root',new T.InstancedBufferAttribute(new Float32Array(n*4),4));geo.setAttribute('bend',new T.InstancedBufferAttribute(new Float32Array(n*3),3));o.frustumCulled=false;scene.add(o);return o};
 const set=(o,i,m,s)=>{o.setMatrixAt(i,m);o.geometry.attributes.root.setXYZW(i,s.y,s.h,s.ph,s.sgn);o.geometry.attributes.bend.setXYZ(i,s.bx,s.bz,s.id)};
 const m=new T.Matrix4(),qt=new T.Quaternion(),e=new T.Euler();const A1=inst(g,M.stalk,N);A1.name='竹竿';stalks.forEach((s,i)=>{s.id=i;m.compose(V(s.x,s.y,s.z),qt.identity(),V(s.q,s.h,s.q));set(A1,i,m,s)});
 /* a spray: a thin twig and leaves in 个 and 介 strokes */
 const lp=[],lc=[],lu=[],li=[],ln=[];const blade=(x,y,z,a,d,L,w)=>{/**/const dx=sin(a)*cos(d),dz=cos(a)*cos(d),dy=sin(d),sx=cos(a),sz=-sin(a),b=lp.length/3,k=r(.55,1);
  for(const [t,s] of [[0,0],[.32,-1],[.32,1],[1,0]]){const dr=-.22*t*t*L;lp.push(x+dx*L*t+sx*w*s,y+dy*L*t+dr,z+dz*L*t+sz*w*s);lc.push(.24*k,.245*k,.24*k);lu.push(s*.5+.5,t);ln.push(0,1,0)}li.push(b,b+1,b+2,b+1,b+3,b+2)};
 for(let t=0;t<4;t++){const y=.16*t,z=.34*t+.06;for(let j=0;j<5;j++)blade(r(-.05,.05),y,z,(j-2)*.44+r(-.18,.18),-.25-.32*r()+(j===2?.12:0),r(.52,.86),r(.026,.042))}
 {const b=lp.length/3;for(const [x,y,z] of [[-.011,0,0],[.011,0,0],[-.005,.55,1.2],[.005,.55,1.2]]){lp.push(x,y,z);lc.push(.12,.12,.1);lu.push(0,1);ln.push(0,1,0)}li.push(b,b+1,b+2,b+1,b+3,b+2)}
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));lg.setAttribute('normal',new T.Float32BufferAttribute(ln,3));lg.setAttribute('color',new T.Float32BufferAttribute(lc,3));lg.setAttribute('uv',new T.Float32BufferAttribute(lu,2));lg.setIndex(li);
 const per=10,L=inst(lg,M.leaf,N*per);L.name='竹葉';let k=0;for(const s of stalks)for(let j=0;j<per;j++){const t=mix(.30,1.0,(j+r(.1,.9))/per),a=j*2.4+s.ph;e.set(r(-.25,.35),a,0,'YXZ');qt.setFromEuler(e);const z=r(.56,.98)*(1.12-.35*t);m.compose(V(s.x+s.q*sin(a),s.y+s.h*t,s.z+s.q*cos(a)),qt,V(z,z,z));set(L,k++,m,s)}
 /* grass and shoots */
 const gp=[],gc=[],gu=[],gn=[],gi=[];for(let j=0;j<6;j++){const a=r(0,tau),h=r(.18,.42),b=gp.length/3,l=r(.05,.2);for(const [x,y] of [[-.012,0],[.012,0],[0,1]]){gp.push(x*cos(a)+sin(a)*l*y,h*y,-x*sin(a)+cos(a)*l*y);gc.push(.2,.2,.19);gu.push(0,y);gn.push(0,1,0)}gi.push(b,b+1,b+2)}
 const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));gg.setAttribute('normal',new T.Float32BufferAttribute(gn,3));gg.setAttribute('color',new T.Float32BufferAttribute(gc,3));gg.setAttribute('uv',new T.Float32BufferAttribute(gu,2));gg.setIndex(gi);
 const spots=[];for(let i=0;i<2600;i++){const x=r(-20,20),z=r(-40,14);if(streamD(x,z)>2.3&&onPath(x,z)>.9&&!inDome(x,z,.9)&&!(abs(x-hall.x)<hall.w/2+.8&&abs(z-hall.z)<hall.d/2+.8)&&r()>sm(2,14,z)*.8)spots.push([x,z])}
 const G=inst(gg,M.leaf,spots.length);G.name='竹下草';spots.forEach(([x,z],i)=>{const y=ground(x,z);m.compose(V(x,y,z),qt.setFromEuler(e.set(0,r(0,6),0)),V(1,1,1).multiplyScalar(r(.7,1.7)));set(G,i,m,{y,h:3,ph:r(0,6),sgn:1,bx:0,bz:0,id:-1})})}
/* one draw call per material for everything that never moves */
{const byMat=new Map();scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.name||people.some(p=>{let q=o;while(q){if(q===p.G)return true;q=q.parent}return false}))return;byMat.has(o.material)||byMat.set(o.material,[]);byMat.get(o.material).push(o)});
 for(const [m,L] of byMat){if(L.length<4)continue;let nv=0,ni=0;for(const o of L){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),U2=new Float32Array(nv*2),I=new Uint32Array(ni);let a=0,b=0;const v=V(),nm=new T.Matrix3();for(const o of L){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,k=g.attributes.color,u=g.attributes.uv;nm.getNormalMatrix(o.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray(P,(a+i)*3);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(N,(a+i)*3);K[(a+i)*3]=k.getX(i);K[(a+i)*3+1]=k.getY(i);K[(a+i)*3+2]=k.getZ(i);if(u){U2[(a+i)*2]=u.getX(i);U2[(a+i)*2+1]=u.getY(i)}}if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=a+g.index.getX(i);else for(let i=0;i<p.count;i++)I[b++]=a+i;a+=p.count;o.parent.remove(o);g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setAttribute('uv',new T.BufferAttribute(U2,2));g.setIndex(new T.BufferAttribute(I,1));put(g,m).name='合併'}}
const bounds=[-20,20,-50,21],spawn=[-16.6,-2.2],lookAt=[-3,-9],pitch=.05;
const surf=(x,z)=>{const d=deck(x,z);if(d!==null)return d;if(onHall(x,z)||(abs(x-hall.x)<hall.w/2+.4&&abs(z-hall.z)<hall.d/2+.5))return floorY;return ground(x,z)};
/* 路：從溪邊過橋，一路上到山亭，中間一公尺寬都不會被擋 */
const walkable=(x,z)=>{const post=abs(x-pav.x)<2.2&&abs(z-pav.z)<2||z<-13.6&&x>3.6;if(onPath(x,z)<1.05&&!post&&(deck(x,z)!==null||streamD(x,z)>1.75))return true;if(!free(x,z))return false;if(deck(x,z)!==null)return true;if(z<hall.z-hall.d/2+.4&&z>hall.z-hall.d/2-.4&&abs(x-hall.x)<hall.w/2+.3)return false;return streamD(x,z)>1.75&&!inDome(x,z,.93)};
let book=false;const update=(t,dt,camera)=>{U.now.value=t;const s=camera.userData.scroll58;U.match.value=s?s.strength:0;book=!!s;for(const p of people)p.G.scale.y=1+.008*sin(t*1.6+p.ph)};
function bookView(cam,angle,lift){const aspect=cam.aspect,tw=max(W,H*aspect),th=tw/aspect;cam.projectionMatrix.makeOrthographic(-tw/2,tw/2,th/2,-th/2,.01,970);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 const tilt=Math.asin(S)+lift;cam.position.set(480*cos(tilt)*sin(angle),480*sin(tilt)+(A-.5)*H/cos(tilt),480*cos(tilt)*cos(angle));cam.rotation.set(-tilt,angle,0,'YXZ');cam.userData.scroll58={strength:max(.0001,1-sm(.002,.173,hypot(angle,lift)))}}
const spot=(name,x,z,a,b,p=.02)=>({name,x,z,lookAt:[a,b],pitch:p});
const landmarks=[spot('溪邊小徑',...spawn,-3,-9,.05),spot('石橋',-13.6,-5.2,0,-9,.04),spot('竹裡館前',9.2,-11.9,12.2,-18,.09),spot('上坡竹徑',-5.4,-21,-2,-36,.14),spot('山亭',-1.6,-37.5,5,-46,.12),spot('館後回望',-3.4,-33,6,-14,-.12)];
return {spawn,lookAt,pitch,bounds,ground:surf,walkable,landmarks,update,bookView,ratio:W/H,stalks,uniforms:U,onPath,trail2};
};
})();
