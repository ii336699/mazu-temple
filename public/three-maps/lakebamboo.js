/* 梅蘭菊無竹：走進〈竹林雅聚〉找竹仙。
   敲一敲、搧風、照影子，三個地方、每個地方六回合（ROUND），越來越難（主委 12/28 20:13「三關都多三關難度 可以再難一點點」，唱歌不增加）；最後四姊妹一起唱歌。
   都在現場的竹林裡玩：旁邊的竹子先退開，中間排一排會動的竹子，一眼看得到全部。 */
window.LakeBamboo=(env,PL)=>{
const {X,T,H,G,F,say,wait,alive,cast,put,remove,S,save}=env,{M,mk,lathe,glow,ringAt,hiss}=PL,{sin,cos,PI,abs,min,max,hypot,atan2,random,floor,sqrt}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
const tall=PL.tall,quick=()=>!!window.LakeQuick,pick=a=>a[floor(random()*a.length)];
/* 聲音從左邊或右邊來 */
const pan=(f,p,d=.16,v=.10,type='triangle',at=0)=>{const a=PL.ear();if(!a)return;try{const o=a.createOscillator(),g=a.createGain(),s=a.createStereoPanner?a.createStereoPanner():null,t=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);if(s){s.pan.value=clamp(p,-1,1);g.connect(s).connect(G.output(a))}else g.connect(G.output(a));o.start(t);o.stop(t+d+.03)}catch{}};
const giggle=(p=0,v=1)=>[640,760,690,820].forEach((f,i)=>pan(f+random()*40,p,.10,.075*v,'triangle',i*.095));
const knock=(i=0)=>{G.tok(210+i*16);hiss(.05,1700,.05)};
/* ---------- 一根會動的竹子：可以倒、可以抖、可以變淡 ---------- */
const VS=`varying vec3 N,P;varying vec2 st;varying float hh;uniform vec2 lean;uniform float now,shk,grow,HT,ph;attribute vec3 blade;
void main(){vec3 p=position;float g=clamp(grow,0.,1.);
#ifdef LEAF
 p=blade+(p-blade)*smoothstep(.35,1.,g);
#endif
 p.y*=g;p.xz*=smoothstep(0.,.35,g);vec4 q=modelMatrix*vec4(p,1.);float h=clamp(position.y/HT,0.,1.15);hh=h;vec2 l=lean+.030*vec2(sin(now*1.3+ph),cos(now*1.1+ph*1.7));
 q.xz+=l*h*h*HT*.52;q.y-=.20*dot(l,l)*h*h*HT;q.xz+=shk*vec2(sin(now*43.+ph),cos(now*35.))*.085*(.25+.75*h);
#ifdef LEAF
 q.xyz+=shk*.05*vec3(sin(now*51.+position.y*9.),cos(now*47.+position.x*20.),sin(now*39.));
#endif
 P=q.xyz;N=mat3(modelMatrix)*normal;st=uv;gl_Position=projectionMatrix*viewMatrix*q;}`;
const FS=`varying vec3 N,P;varying vec2 st;varying float hh;uniform vec3 tint;uniform float pale,hi,now,dusk;uniform vec4 lampP;
float s1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n1(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(s1(a),s1(a+vec2(1.,0.)),f.x),mix(s1(a+vec2(0.,1.)),s1(a+1.),f.x),f.y);}
void main(){vec3 n=normalize(N+1e-5),e=normalize(cameraPosition-P);float rim=abs(dot(n,e));vec3 c;
#ifdef LEAF
 float v=n1(P.xy*9.+P.z*5.);c=mix(vec3(.13,.36,.17),vec3(.46,.70,.30),st.y*.55+.45*v);c=mix(c,vec3(.10,.24,.13),(1.-smoothstep(.0,.10,abs(st.x-.5)))*.35);
#else
 float L=.5+.5*dot(n,normalize(vec3(-.6,.35,.7)));c=mix(vec3(.16,.40,.20),vec3(.66,.86,.46),smoothstep(.10,.95,L));float seg=fract(st.y*7.5);float nd=smoothstep(.0,.030,seg)*(1.-smoothstep(.962,.995,seg));c=mix(vec3(.12,.24,.13),c,nd);c=mix(c,vec3(.86,.93,.72),(1.-smoothstep(.0,.05,abs(seg-.05)))*.38);c=mix(vec3(.07,.16,.09),c,smoothstep(.10,.42,rim));
#endif
 c*=tint;c=mix(c,c*1.25+vec3(.14,.17,.05),hi);float l=dot(c,vec3(.33,.5,.17));c=mix(c,mix(vec3(.70,.685,.645),vec3(.865,.842,.79),smoothstep(.05,.7,l)),pale);
 float d=length(lampP.xyz-P);c*=mix(vec3(1.),vec3(.34,.38,.50)+lampP.w*vec3(1.25,.90,.52)/(1.+.24*d*d),dusk);gl_FragColor=vec4(c,1.);}`;
let GEO=null;const geo=()=>{if(GEO)return GEO;const HT=3.5,sg=new T.CylinderGeometry(.046,.066,HT,14,60,true);sg.translate(0,HT/2,0);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const s=(p.getY(i)/HT*7.5)%1,d=min(s,1-s),k=1+.17*Math.exp(-((d*13)**2));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}sg.setAttribute('blade',new T.Float32BufferAttribute(new Float32Array(p.count*3),3))}
 const P=[],U=[],N=[],B=[],I=[],R=env.rng(77),r=(a,b)=>a+(b-a)*R();for(let s=0;s<13;s++){const y=HT*mix(.34,1.0,s/12),a=s*2.4+.3,l0=.18+.22*R();const bx=sin(a)*l0,bz=cos(a)*l0,by=y+.05;/* 小枝 */{const b=P.length/3;for(const [k,w] of [[0,-.006],[0,.006],[1,-.004],[1,.004]]){P.push(bx*k+cos(a)*w,mix(y-.05,by,k),bz*k-sin(a)*w);U.push(.5,.9);N.push(0,1,0);B.push(0,y,0)}I.push(b,b+1,b+2,b+1,b+3,b+2)}
  const n=5+floor(R()*3);for(let j=0;j<n;j++){const q=a+(j-(n-1)/2)*.42+r(-.14,.14),dn=-.30-.35*R(),L=r(.36,.62),w=r(.026,.040),dx=sin(q)*cos(dn),dz=cos(q)*cos(dn),dy=sin(dn),sx=cos(q),sz=-sin(q),b=P.length/3;for(const [t,s2] of [[0,0],[.30,-1],[.30,1],[.65,-.62],[.65,.62],[1,0]]){P.push(bx+dx*L*t+sx*w*s2,by+dy*L*t-.20*t*t*L,bz+dz*L*t+sz*w*s2);U.push(s2*.5+.5,t);N.push(-dy*sin(q)*.6,.85,-dy*cos(q)*.6);B.push(bx,by,bz)}I.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4)}}
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(P,3));lg.setAttribute('uv',new T.Float32BufferAttribute(U,2));lg.setAttribute('normal',new T.Float32BufferAttribute(N,3));lg.setAttribute('blade',new T.Float32BufferAttribute(B,3));lg.setIndex(I);return GEO={HT,sg,lg}};
const DUSK={value:0},LAMP={value:new T.Vector4(0,-99,0,0)},NOW={value:0};
const bamboo=(k=1)=>{const {HT,sg,lg}=geo(),g=new T.Group(),u={lean:{value:new T.Vector2()},now:NOW,shk:{value:0},grow:{value:0},HT:{value:HT},ph:{value:random()*6.28},tint:{value:new T.Vector3(1,1,1).multiplyScalar(.94+.12*random())},pale:{value:0},hi:{value:0},dusk:DUSK,lampP:LAMP},m=o=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,...o}),a=new T.Mesh(sg,m({})),b=new T.Mesh(lg,m({defines:{LEAF:1}}));a.frustumCulled=b.frustumCulled=false;g.add(a,b);g.rotation.y=random()*6.28;g.scale.set(1,k,1);g.userData={u,top:1.3,want:0,vx:0};return g};
/* ---------- 一塊玩的地方：旁邊的竹子退開，中間排成一個弧 ---------- */
const ROUND=6;const SPOT=[{c:[-5.35,-20.4]},{c:[-4.5,-28.6]},{c:[-1.7,-35.9]}];
async function arena(id,k,o,body){const Z=X.zone,U=Z.uniforms,C=SPOT[k].c,y=Z.ground(...C),po=tall(),hw=po?1.98:3.0,dz=po?1.05:1.5;U.lane.value.set(C[0],C[1]+7,C[0],C[1]-1.2);U.laneR.value.set(po?4.4:5.4,0);
 return PL.play(id,{c:[C[0],y+(o.up??1.42),C[1]-.5],R:o.R||1.75,w:hw+(po?.72:.6),dir:[0,o.tilt??.10,1],hint:o.hint,how:o.how},async c=>{let on=0;const L=[],n=o.n,slot=(i,n_=L.length||n)=>{const t=n_>1?i/(n_-1)*2-1:0,x=C[0]+t*hw,z=C[1]-.4-(1-t*t)*dz;return [x,z]};
  const plant=n=>{while(L.length>n){const g=L.pop();c.drop(g)}while(L.length<n){const g=bamboo(.92+.16*random());c.add(g,0,-20,0);L.push(g)}L.forEach((g,i)=>{const p=slot(i,n);g.position.set(p[0],Z.ground(...p)-.05,p[1]);const u=g.userData;u.i=i;u.x=p[0];u.z=p[1];u.to=null;u.out=0;u.u.pale.value=0;u.u.hi.value=0;u.u.shk.value=0;u.u.lean.value.set(0,0);u.vx=0;u.late=[];u.g0=c.t+.05*i;u.u.grow.value=0});G.tok(300);hiss(.7,2200,.06)};
  const A={c,L,C,y,hw,slot,plant,free:()=>L.filter(g=>!g.userData.out),near(e){const l=A.free();const i=c.nearX(e,l,po?40:62);return i<0?null:l[i]},shake(g,p=1){g.userData.u.shk.value=max(g.userData.u.shk.value,p)},pale(g){g.userData.out=1},
   /* 到邊上就往回跳；淡掉的竹子可以讓位，答案本身仍可點。 */
   hop(me,steps=1){const slots=L.filter(b=>abs(b.userData.i-me.userData.i)===steps),free=slots.filter(b=>!b.userData.out);if(slots.length)A.swap(me,pick(free.length?free:slots))},
   /* 兩根竹子交換位置 */swap(a,b){const p=[a.userData.x,a.userData.z],q=[b.userData.x,b.userData.z];[a.userData.x,a.userData.z]=q;[b.userData.x,b.userData.z]=p;const i=a.userData.i;a.userData.i=b.userData.i;b.userData.i=i;a.userData.arc=1;b.userData.arc=-1;L.sort((m,n)=>m.userData.i-n.userData.i);A.shake(a);A.shake(b);hiss(.45,2400,.08)},
   side:g=>g.userData.x<C[0]-.15?-1:g.userData.x>C[0]+.15?1:0,
   /* 找到了：竹子縮進地裡，竹仙跳出來 */async pop(g,line,ms=1900){A.found=1;c.thump(1);const u=g.userData;[523,659,784,988].forEach((f,i)=>G.tone(f,.6,'triangle',.09,i*.09));giggle(A.side(g)*.7,1.3);const z=put('zhu',u.x,u.z+.05,{exact:1,face:0});z.G.position.y=Z.ground(u.x,u.z)-.9;u.g1=c.t;ringAt(c,u.x,Z.ground(u.x,u.z)+.06,u.z,'#cfe8a0',1.1);z.G.userData.hop=1.4;z.G.userData.laugh=1.2;c.hint(line);await wait(quick()?60:ms);remove(z);A.found=0}};
  const ends=c.over.then(()=>{U.laneR.value.y=0;U.dusk&&(U.dusk.value=0);if(U.shade)U.shade.value=0;if(U.lampP)U.lampP.value.w=0;DUSK.value=0;LAMP.value.w=0;cast.list.filter(q=>q.id==='zhu').forEach(remove)});
  c.tick=(dt,t)=>{NOW.value=t;on=min(1,on+dt*1.4);U.laneR.value.y=sm(0,1,on);for(const g of L){const u=g.userData,q=u.u;q.grow.value=u.g1?clamp(1-(t-u.g1)*3):clamp((t-u.g0)*2.2);if(u.g1&&!A.found){u.g1=0;u.g0=t}q.shk.value=max(0,q.shk.value-dt*2.6);q.pale.value+=((u.out?1:0)-q.pale.value)*min(1,dt*6);q.hi.value=max(0,q.hi.value-dt*1.6);const dx=u.x-g.position.x,dz_=u.z-g.position.z,d=hypot(dx,dz_);if(d>.004){const v=min(d,dt*max(2.2,d*5));g.position.x+=dx/d*v;g.position.z+=dz_/d*v;g.position.y=Z.ground(g.position.x,g.position.z)-.05+.0*d}}A.tick&&A.tick(dt,t)};
  await body(A);void ends})}
/* 畫面左邊或右邊冒出一句笑聲 */
const aside=(c,d,s)=>{const e=document.createElement('span');e.className='zside '+(d<0?'l':d>0?'r':'m');e.textContent=s;c.el.append(e);setTimeout(()=>e.remove(),1500)};
/* ================= 一、敲一敲：她忍不住，會慢半拍才笑 ================= */
async function tap(id){return arena(id,0,{n:5,hint:'點竹子，敲敲看哪一根會笑',how:['敲竹子','竹仙變成了其中一根。','點一下就會敲。敲到她，她會慢半拍才笑！']},async A=>{const {c,L}=A;/* 這一關要聽笑聲從哪邊來，音樂先小聲 */window.LakeSound?.duck?.(.28,1);c.over.then(()=>window.LakeSound?.duck?.(1,2.4));let rd=S.part.zh||0,me=null,left=0,use=0,busy=true;
 const N=[5,7,7,8,8,8],K=[99,4,6,6,4,6];const dots=()=>K[rd]>9?'':'　還能敲 '+'●'.repeat(max(0,left))+'○'.repeat(max(0,K[rd]-left));
 const goal=()=>c.hint(['第 1 / 6 回合　點竹子，敲敲看哪一根會笑','第 2 / 6 回合　敲錯了，她會在旁邊偷笑。聽聲音找她！','第 3 / 6 回合　她會跟旁邊的竹子換位置！','第 4 / 6 回合　她會一次換兩個位置！','第 5 / 6 回合　她摀住嘴巴了。看誰抖最久！','第 6 / 6 回合　有回音！先笑的是假的，慢半拍的才是她'][rd]+dots());
 const start=async()=>{busy=true;me=null;use=0;A.plant(N[rd]);left=K[rd];goal();await wait(quick()?30:900);busy=false};
 /* 她站哪裡，等你敲了才決定：第一回合前兩下一定敲不到，後面第一下敲不到，才有得找。決定以後就不再變 */
 const settle=g=>{if(me)return;const f=A.free().filter(b=>b!==g);if(rd===0){if(use>2)me=use>3||!f.length?g:pick([g,...f]);return}const lo=f.filter(b=>b.userData.i<g.userData.i),hi=f.filter(b=>b.userData.i>g.userData.i);me=pick(lo.length===hi.length?pick([lo,hi]):lo.length>hi.length?lo:hi)};
 c.down=async e=>{if(busy||c.done)return;const g=e._g||A.near(e);if(!g)return;busy=true;use++;left--;knock(g.userData.i);A.shake(g,.8);g.userData.u.hi.value=1;c.thump(.25);settle(g);
  await wait(quick()?20:560);if(c.done||!L[0].parent)return;
  if(g===me){A.shake(g,1);await wait(quick()?20:180);await A.pop(g,['竹仙：「噗……！再、再來一次！」','竹仙：「剛剛那是風聲！才不是我在笑！」','竹仙：「我換了那麼多次，你還找得到！」','竹仙：「我一次跑兩格耶！兩格！」','竹仙：「我哪有抖！是……是會冷！」','竹仙：「連回音都騙不到你……」'][rd]);rd++;S.part.zh=rd;save();if(rd>=ROUND){c.done=1;c.finish(true);return}await start();return}
  if(rd===0){A.pale(g);c.mid('叩。它只是竹子。',900);goal();busy=false;return}
  const d=Math.sign(me.userData.x-g.userData.x),laugh=(d,v=.7)=>{aside(c,d,d<0?'← 嘻……':'嘻…… →');giggle(d*.9,v)};
  if(rd===4){/* 不出聲，只有竹子在抖：旁邊兩根抖一下就停，她抖最久 */const o=A.free().filter(b=>b!==me&&b!==g).sort(()=>random()-.5).slice(0,2);hiss(.5,2600,.05);o.forEach(b=>A.shake(b,.55));A.shake(me,1.5);c.mid('……',700);await wait(quick()?20:900)}
  else if(rd===5){/* 回音先到，方向是反的；慢半拍的才是真的 */laugh(-d,.45);await wait(quick()?20:760);if(c.done||!L[0].parent)return;laugh(d,.9);A.shake(me,.10)}
  else{laugh(d);A.shake(me,.10)}if(rd===1||rd===4)A.pale(g);
  if(left<=0){await wait(quick()?20:900);c.hint('竹仙：「時間到！我換位置囉！」');L.forEach(b=>A.shake(b,1));hiss(.7,2400,.1);await wait(quick()?20:1300);await start();return}
  if(rd>=2){await wait(quick()?20:900);for(let k=rd===3?2:1;k>0;k--){A.hop(me);c.mid('沙沙沙——',800);await wait(quick()?20:650)}}goal();busy=false};
 H.brush={auto:async()=>{while(!c.done&&L.length&&L[0].parent||!L.length){if(!busy&&L.length){const f=A.free();await c.down({_g:me&&!me.userData.out?me:f[floor(f.length/2)]})}await wait(25)}}};
 c.begun.then(start)})}
/* ================= 二、搧風：大家都倒同一邊，她偏偏不一樣 ================= */
const fanMesh=()=>{const g=new T.Group(),cv=document.createElement('canvas');cv.width=cv.height=256;const q=cv.getContext('2d');q.fillStyle='#fbf5ea';q.beginPath();q.arc(128,128,126,0,7);q.fill();q.strokeStyle='#caa6d8';q.lineWidth=8;q.stroke();q.translate(128,128);for(let i=0;i<5;i++){q.save();q.rotate(i*PI*2/5);q.fillStyle='#c7a2dd';q.beginPath();q.ellipse(0,-44,21,38,0,0,7);q.fill();q.strokeStyle='#9a72b8';q.lineWidth=3;q.beginPath();q.moveTo(0,-14);q.lineTo(0,-66);q.stroke();q.restore()}q.fillStyle='#f4d07a';q.beginPath();q.arc(0,0,14,0,7);q.fill();const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;const d=new T.Mesh(new T.CircleGeometry(.30,48),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));d.position.y=.40;g.add(d);const r=new T.Mesh(new T.TorusGeometry(.30,.012,8,60),new T.MeshBasicMaterial({color:'#8a5fa8'}));r.position.y=.40;g.add(r);const h=new T.Mesh(new T.CylinderGeometry(.013,.016,.42,10),new T.MeshBasicMaterial({color:'#7a4f3a'}));h.position.y=-.10;g.add(h);g.traverse(o=>{o.renderOrder=20;if(o.material){o.material.depthTest=false;o.material.transparent=true}});return g};
async function fan(id){return arena(id,1,{n:6,up:1.35,hint:'左右滑，用扇子搧風',how:['蘭花仙的扇子','手指左右滑，就會搧出風。','大家都跟著風倒，只有她不一樣。','看出來了，就點那一根！']},async A=>{const {c,L}=A;let rd=max(0,(S.part.zh||0)-ROUND),me=null,wind=0,busy=true,swapAt=0,blows=0,wrong=0,x0=0,y0=0,t0=0,moved=0,lastX=0,idle=0;const N=[6,7,7,8,7,8];const fn=fanMesh();fn.scale.setScalar(.86);X.camera.add(fn);X.scene.add(X.camera);const sc0=X.scene;let fa=0,fx=0;c.over.then(()=>{X.camera.remove(fn);sc0.remove(X.camera);streaks.forEach(s=>c.drop(s))});
 const streaks=[];for(let i=0;i<14;i++){const m=mk(new T.PlaneGeometry(.9,.016),new T.MeshBasicMaterial({color:'#7d7b74',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));m.castShadow=false;c.add(m,A.C[0],A.y+.5+(i%7)*.42,A.C[1]+.6-(i%3)*.8);m.userData={x:random()*6-3,v:.7+random()*.6};streaks.push(m)}
 const goal=()=>c.hint(['第 1 / 6 回合　左右滑搧風。誰倒錯邊，就點誰','第 2 / 6 回合　她學會了！可是總是慢半拍','第 3 / 6 回合　她忍得住兩次，第三次就忍不住了','第 4 / 6 回合　她抓住地上，只肯倒一點點','第 5 / 6 回合　她慢半拍，倒完還會偷偷換位置','第 6 / 6 回合　大家都站直了，她還忘記站起來'][rd]);
 const start=async()=>{busy=true;blows=0;wrong=0;wind=0;swapAt=0;A.plant(N[rd]);me=pick(L.slice(1,-1));L.forEach(g=>{const u=g.userData;u.k=rd===2?pick([.75,1,1,1.25]):.92+.16*random();u.dl=.04+random()*.10;u.tw=0;u.q=[]});if(rd===1)me.userData.dl=.62;L.forEach(g=>g.userData.slow=0);if(rd===2)me.userData.k=1;if(rd===3){L.forEach(g=>g.userData.k=.95+.20*random());me.userData.k=.50}if(rd===4)me.userData.dl=.55;if(rd===5){L.forEach(g=>g.userData.k=.80+.40*random());me.userData.k=1;me.userData.slow=.42}goal();await wait(quick()?30:900);busy=false};
 const blow=(d,p)=>{if(busy)return;blows++;idle=0;fa=d;wind=d*p;hiss(.55,700,.10+.08*p);G.buzz(6);const bad=rd===0||rd===2&&blows%3===0;L.forEach(g=>{const u=g.userData;u.q.push([c.t+u.dl,d*p*(g===me&&bad?-1:1)*u.k*.62])});if(bad&&rd===2)A.shake(me,.12);if(rd===4&&!swapAt)swapAt=c.t+1.1};
 const choose=async g=>{busy=true;knock(g.userData.i);A.shake(g,.5);g.userData.u.hi.value=1;await wait(quick()?20:320);if(g===me){await A.pop(g,['竹仙：「哪有！是它自己倒錯邊！」','竹仙：「我只是起步比較慢！」','竹仙：「風那麼大，誰站得住啊！」','竹仙：「我抓得那麼緊，你還看得到！」','竹仙：「我一直跑，跑得好累喔。」','竹仙：「哎呀，忘記站直了。」'][rd]);rd++;S.part.zh=ROUND+rd;save();if(rd>=ROUND){c.done=1;c.finish(true);return}await start();return}
  wrong++;G.bad();A.pale(g);c.mid(['它乖乖跟著風倒。它只是竹子。','這根也只是竹子。','還是竹子。'][min(2,wrong-1)],1300);if(wrong>=3){await wait(quick()?20:900);c.hint('竹仙：「猜錯三次！我換位置囉！」');L.forEach(b=>A.shake(b,1));await wait(quick()?20:1200);await start();return}busy=false};
 c.down=e=>{if(e._g){choose(e._g);return}x0=lastX=e.clientX;y0=e.clientY;t0=performance.now();moved=0};c.move=e=>{const d=e.clientX-lastX;moved=max(moved,abs(e.clientX-x0));fx=clamp(fx+d/c.el.clientWidth*3,-1,1);if(abs(e.clientX-x0)>c.el.clientWidth*.17){const v=abs(e.clientX-x0)/max(40,performance.now()-t0);blow(Math.sign(e.clientX-x0),clamp(.55+v*.45,.6,1.15));x0=e.clientX;t0=performance.now()+240}lastX=e.clientX};c.up=e=>{if(moved<14&&performance.now()-t0<420&&!busy){const g=A.near(e);if(g){if(!blows){c.mid('先左右滑，搧一下風',1100);return}choose(g)}}};
 A.tick=(dt,t)=>{if(swapAt&&t>=swapAt&&!busy&&!c.done){swapAt=0;A.hop(me)}wind*=Math.exp(-dt*1.5);idle+=dt;if(idle>9&&!busy){idle=3;c.mid(blows?'再搧一次看看。看誰跟大家不一樣':'手指在畫面上左右滑',1500)}for(const g of L){const u=g.userData;while(u.q&&u.q.length&&u.q[0][0]<=t)u.tw=u.q.shift()[1];u.tw=(u.tw||0)*Math.exp(-dt*(u.slow||1.15));const l=u.u.lean.value;u.vx+=((u.tw-l.x)*34-u.vx*6.2)*dt;l.x+=u.vx*dt;l.y=abs(l.x)*.12}
  fx*=Math.exp(-dt*2.2);fa*=Math.exp(-dt*4);const po=tall();fn.position.set(clamp(fx,-1,1)*(po?.34:.64),po?-1.12:-.92,-1.68);fn.rotation.set(.15,fa*.9,-fx*.75-fa*.5);streaks.forEach((s,i)=>{const u=s.userData;u.x+=wind*u.v*dt*9;if(abs(u.x)>3.6)u.x=-Math.sign(wind||1)*3.6;s.position.x=A.C[0]+u.x;s.material.opacity=min(.55,abs(wind)*.75)*(.5+.5*sin(i*2.1));s.scale.x=.5+abs(wind)*1.6})};
 H.brush={auto:async()=>{while(!c.done){if(!busy&&L.length){for(let i=0;i<3;i++){blow(i%2?-1:1,1);await wait(20)}await choose(me)}await wait(25)}}};c.begun.then(start)})}
/* ================= 三、照影子：什麼都能變，影子變不了 ================= */
/* 竹仙本尊的正投影。用 LakeFolk.make('zhu') 載入 zhu.glb 和衣飾、竹扇，
   取搖頭動作第 22/60 秒、朝向 312° 的透明輪廓，離線簡化，腳在畫布下緣。 */
function fairyShade(){
  const cv=document.createElement('canvas');cv.width=382;cv.height=500;
  const q=cv.getContext('2d');q.filter='blur(1.35px)';q.fillStyle='#121316';
  q.fill(new Path2D('M243 6 246 6 258 11 281 23 301 46 306 55 319 90 328 137 332 186 342 227 356 266 357 271 367 286 375 306 375 323 374 336 368 351 360 363 347 377 344 385 332 407 315 434 314 427 316 409 301 429 299 424 300 410 304 387 314 350 314 332 303 313 281 283 265 248 261 216 261 214 260 214 249 223 248 224 248 242 246 246 242 251 248 254 251 266 241 304 230 326 235 337 239 352 245 363 265 390 282 415 283 422 282 423 276 426 270 426 269 427 287 462 267 461 270 472 257 471 226 471 227 482 226 495 107 495 106 486 109 476 112 473 112 472 110 472 109 462 109 461 107 460 97 462 96 459 104 441 91 440 86 436 104 409 105 407 101 404 100 402 120 369 129 351 126 351 122 348 120 345 120 342 119 342 114 348 114 354 97 372 85 373 88 393 85 394 80 393 80 374 67 375 51 355 48 330 51 323 11 319 7 317 11 308 11 305 7 298 7 296 13 287 10 277 17 269 16 260 24 253 23 246 33 240 33 235 43 230 43 228 44 227 55 224 67 224 68 226 79 227 80 234 81 229 84 229 85 231 76 299 86 300 97 291 114 269 129 252 133 249 138 246 137 241 167 233 168 230 173 227 173 224 167 222 148 221 120 216 110 204 107 195 104 188 109 185 111 172 109 162 95 145 90 117 92 100 93 95 101 84 104 84 107 79 110 78 110 76 114 69 105 75 84 98 86 87 95 68 109 55 112 45 119 34 129 26 134 26 130 16 130 7 135 7 141 9 153 14 162 21 166 25 171 33 171 44 173 47 175 47 182 45 197 46 204 35 210 33 211 22 220 11 226 8ZM243 186 243 188 245 194 251 186ZM226 205 221 213 218 219 228 210ZM236 233 226 241 231 242 237 247 237 234ZM64 281 63 283 66 299 66 281ZM60 281 58 282 58 284 63 299 62 284 61 281ZM69 281 69 301 71 299 73 282ZM56 284 53 285 61 302ZM52 287 50 289 50 290 59 305ZM49 293 47 295 47 297 59 309ZM47 299 44 303 58 313ZM45 306 43 311 55 316 56 315ZM149 312 143 316 145 319 146 319ZM44 313 44 316 43 318 54 319 54 318Z'),'evenodd');
  return new T.CanvasTexture(cv);
}

const shadeTex=(()=>{const c_={};return k=>{if(c_[k])return c_[k];if(k==='girl')return c_[k]=fairyShade();const cv=document.createElement('canvas');cv.width=160;cv.height=480;const q=cv.getContext('2d');q.filter='blur(1.6px)';q.fillStyle='#121316';const leaf=(x,y,a,l=44,w=9)=>{q.save();q.translate(x,y);q.rotate(a);q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(w,-l*.45,0,-l);q.quadraticCurveTo(-w,-l*.45,0,0);q.fill();q.restore()};
  /* 畫布下面＝腳，上面＝頭 */if(k==='scare'){/* 稻草人：斗笠、兩隻手伸直、一根腳，沒有辮子 */q.fillRect(74,300,12,180);q.beginPath();q.moveTo(26,104);q.lineTo(80,44);q.lineTo(134,104);q.closePath();q.fill();q.beginPath();q.ellipse(80,122,27,28,0,0,7);q.fill();q.fillRect(8,170,144,17);for(const s of [-1,1])for(let i=0;i<5;i++){q.lineWidth=3;q.strokeStyle='#121316';q.beginPath();q.moveTo(80+s*64,176+i*2);q.lineTo(80+s*(74+i*2),160+i*12);q.stroke()}q.beginPath();q.moveTo(56,156);q.lineTo(104,156);q.lineTo(116,330);q.lineTo(44,330);q.closePath();q.fill();for(let i=0;i<9;i++){q.lineWidth=4;q.beginPath();q.moveTo(48+i*8,326);q.lineTo(44+i*9,350+(i%3)*9);q.stroke()}}
  else{q.fillRect(75,24,9,456);for(let i=0;i<8;i++){q.fillRect(72,60+i*54,15,4)}/* 一叢一叢往下垂的葉子 */const R=env.rng(k.length*37+5);for(let i=0;i<9;i++){const s=i%2?1:-1,y=30+i*31,x=80+s*(12+14*R());q.lineWidth=2.5;q.strokeStyle='#121316';q.beginPath();q.moveTo(80,y+9);q.lineTo(x,y);q.stroke();for(let j=0;j<4;j++)leaf(x,y,s*(1.35+j*.42)+(R()-.5)*.3,30+22*R(),7+3*R())}if(k==='bird'){/* 竹子上停了一隻鳥 */q.beginPath();q.ellipse(104,150,26,16,-.3,0,7);q.fill();q.beginPath();q.arc(126,138,11,0,7);q.fill();q.beginPath();q.moveTo(135,136);q.lineTo(149,140);q.lineTo(135,143);q.fill();q.beginPath();q.moveTo(82,154);q.lineTo(56,172);q.lineTo(84,166);q.fill()}if(k==='hat'){/* 掛著一頂斗笠 */q.beginPath();q.moveTo(30,210);q.lineTo(80,160);q.lineTo(130,210);q.closePath();q.fill()}if(k==='shirt'){/* 晾著一件衣服 */q.beginPath();q.moveTo(34,170);q.lineTo(126,170);q.lineTo(120,214);q.lineTo(104,204);q.lineTo(108,300);q.lineTo(52,300);q.lineTo(56,204);q.lineTo(40,214);q.closePath();q.fill()}}
  const t=new T.CanvasTexture(cv);return c_[k]=t}})();
async function shadow(id){return arena(id,2,{n:6,up:1.05,R:1.85,tilt:.30,hint:'看地上的影子',how:['看影子','她什麼都會變，就是影子變不了。','看地上的影子，找出影子是人的那一根，點她！']},async A=>{const {c,L}=A,Z=X.zone,U=Z.uniforms;let rd=max(0,(S.part.zh||0)-ROUND*2),armed=true,out_=0,fl=3,me=null,busy=true,wrong=0,cl=0,ct=0,vis=1,idle=0,drag=false;let lit=1;const dec=[],lamp=[A.C[0],A.C[1]-2];/* 油燈放在竹子後面，影子才會往你這邊倒 */const lampZ=x=>{const t=clamp((x-A.C[0])/A.hw,-1,1);return A.C[1]-.4-(1-t*t)*(tall()?1.05:1.5)-.92};const N=[6,7,7,8,8,8],dark=()=>rd===2||rd===4||rd===5,cloudy=()=>rd===1||rd===3;const ol=PL.oilLamp();ol.scale.setScalar(2.2);ol.visible=false;c.add(ol,0,0,0);
 const mkDec=(g,k)=>{const geo_=new T.PlaneGeometry(1,1,6,16),m=new T.Mesh(geo_,new T.MeshBasicMaterial({map:shadeTex(k),transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.frustumCulled=false;m.renderOrder=3;c.add(m,0,0,0);const d={g,k,m,uv:geo_.attributes.uv.array.slice()};dec.push(d);g.userData.sh=d;return d};
 /* 影子鋪在坡上：dx,dz 方向、Ln 長度、W 寬度 */
 const lay=(d,dx,dz,Ln,W,o)=>{const p=d.m.geometry.attributes.position,u=d.uv,gx=d.g.position.x,gz=d.g.position.z,l=hypot(dx,dz)||1;dx/=l;dz/=l;for(let k=0;k<p.count;k++){const t=u[k*2+1]*Ln+.04,w=(u[k*2]-.5)*W,x=gx+dx*t-dz*w,z=gz+dz*t+dx*w;p.setXYZ(k,x,Z.ground(x,z)+.055,z)}p.needsUpdate=true;d.m.material.opacity=o};
 const goal=()=>c.hint(['第 1 / 6 回合　找找竹仙的馬尾和竹扇，哪一根是她？','第 2 / 6 回合　烏雲一散，她就會跳兩格！','第 3 / 6 回合　天黑了。左右拖動油燈，照照看誰的影子是人','第 4 / 6 回合　雲散後又跳兩格！別被稻草人騙了','第 5 / 6 回合　燈一照到她，她就跑兩格。跟上，點她！','第 6 / 6 回合　風會把燈吹熄。燈一亮，馬上看！'][rd]);
 const start=async()=>{busy=true;wrong=0;dec.splice(0).forEach(d=>c.drop(d.m));A.plant(N[rd]);me=pick(L.slice(rd?0:1,rd?undefined:-1));const odd=L.filter(g=>g!==me).sort(()=>random()-.5),ks=['bird','hat','shirt','scare'].slice(0,rd+1);armed=true;drag=false;c.lx=null;out_=0;fl=3.2;L.forEach(g=>mkDec(g,g===me?'girl':odd.indexOf(g)<ks.length?ks[odd.indexOf(g)]:'plain'));cl=0;ct=rd===3?.72:1;vis=0;lamp[0]=A.C[0]+(me.userData.x>A.C[0]?-1:1)*A.hw*.75;lamp[1]=lampZ(lamp[0]);ol.visible=dark();goal();await wait(quick()?30:900);busy=false};
 const choose=async g=>{busy=true;knock(g.userData.i);A.shake(g,.5);g.userData.u.hi.value=1;await wait(quick()?20:320);if(g===me){await A.pop(g,['竹仙：「咦？你怎麼看出來的？」','竹仙：「雲都在幫我，你還看得到！」','竹仙：「天那麼黑，你還看得到！」','竹仙：「那個稻草人是我找來的！」','竹仙：「你的燈怎麼追那麼快！」','竹仙：「影子！我忘了影子！」'][rd],2100);rd++;S.part.zh=ROUND*2+rd;save();if(rd>=ROUND){c.done=1;c.finish(true);return}await start();return}
  wrong++;G.bad();const k=g.userData.sh.k;c.mid(k==='bird'?'那是停在竹子上的鳥。':k==='hat'?'那是掛著的斗笠。':k==='shirt'?'那是晾著的衣服。':k==='scare'?'那是稻草人。它的手伸得直直的。':'那是竹子的影子。',1400);A.pale(g);if(wrong>=3){await wait(quick()?20:900);c.hint('竹仙：「猜錯三次！我換位置囉！」');L.forEach(b=>A.shake(b,1));await wait(quick()?20:1200);await start();return}busy=false};
 /* 連續判斷拖過的整段，快速滑過也照得到。同一道光掃過只逃一次。 */
 const litRadius=()=>.55*(2*A.hw/(L.length-1));
 const lightAcross=(x0,x1)=>{
  if(rd!==4||!armed||busy||c.done||!me)return;
  const x=me.userData.x,r=litRadius();
  if(min(x0,x1)>x+r||max(x0,x1)<x-r)return;
  armed=false;A.hop(me,2);c.mid('沙沙沙——',700)
 };
 c.down=e=>{if(busy||c.done)return;if(e._g){choose(e._g);return}c.x0=e.clientX;c.y0=e.clientY;c.t0=performance.now();c.mv=0;c.lx=e.clientX;drag=dark()};c.move=e=>{c.mv=max(c.mv||0,hypot(e.clientX-c.x0,e.clientY-c.y0));if(!drag||!dark()||c.lx==null||busy||c.done)return;const x0=lamp[0];lamp[0]=clamp(lamp[0]+(e.clientX-c.lx)/c.el.clientWidth*c.span*.9,A.C[0]-A.hw-.35,A.C[0]+A.hw+.35);lamp[1]=lampZ(lamp[0]);c.lx=e.clientX;idle=0;lightAcross(x0,lamp[0])};c.up=e=>{drag=false;if(c.lx==null)return;c.lx=null;if((c.mv||0)<14&&performance.now()-c.t0<450&&!busy){const g=A.near(e);if(g)choose(g)}};
 A.tick=(dt,t)=>{idle+=dt;U.dusk.value+=((dark()?1:0)-U.dusk.value)*min(1,dt*2);DUSK.value=U.dusk.value;const night=dark(),L_=L.length&&me&&!busy&&!c.done;
  /* 移到新位置後，要等燈離開才會再被照到。 */
  if(rd===4&&L_&&!armed&&abs(me.position.x-me.userData.x)<.035&&abs(lamp[0]-me.userData.x)>litRadius()*1.3)armed=true;
  /* 六：燈一下亮、一下熄，熄掉的時候她換位置 */if(rd===5&&L_){fl-=dt;if(fl<0){out_=out_?0:1;fl=out_?1.25:3.0;if(out_){hiss(.5,500,.09);c.mid('呼——燈被吹熄了',900);const m=me;setTimeout(()=>{if(m===me&&out_&&!busy&&!c.done)A.hop(me)},450)}}}else if(!L_&&rd!==5)out_=0;if(night){const y=Z.ground(...lamp);ol.position.set(lamp[0],y+.02,lamp[1]);LAMP.value.set(lamp[0],y+.60,lamp[1],(lit+=((out_?.05:1)-lit)*min(1,dt*9))*(1+.05*sin(t*13)));U.lampP.value.copy(LAMP.value)}else{LAMP.value.w=0;U.lampP.value.w=0}
  /* 開場長好後才開始計時。每次雲影退去只換一次，按下答案時暫停。 */
  if(cloudy()&&L_){
   ct-=dt;
   if(ct<=0){
    cl=cl?0:1;
    if(cl){ct=rd===3?.9:1.15;c.mid('雲來了……',700)}
    else{ct=rd===3?1.32:1.7;A.hop(me,2)}
   }
  }
  const w=cl?0:1;vis+=(w-vis)*min(1,dt*7);U.shade.value=cloudy()?1-vis:0;
  for(const d of dec){const g=d.g,o=(g.userData.out?.25:.80)*clamp((t-g.userData.g0-.35)*2)*(g.userData.g1?0:1);if(!night){{const b=d.k==='girl'||d.k==='scare';lay(d,.22*sin(t*.12)+.10,1,b?1.75:2.15,d.k==='girl'?1.34:b?.92:.74,o*vis)}}else{const dx=g.position.x-lamp[0],dz=g.position.z-lamp[1],r=hypot(dx,dz),k=1-sm(.8,2.0,r);/* 燈靠得夠近，影子才張得開；太遠只剩一條線 */lay(d,dx,dz,mix(2.9,1.95,k),mix(.13,d.k==='girl'?1.49:d.k==='scare'?1.05:.84,k),o*mix(.55,1.0,k)*lit)}}
  if(idle>10&&!busy){idle=3;c.mid(night?'把油燈拖到竹子後面，影子才看得清楚':cloudy()?'等太陽出來，馬上看地上':'看地上，不要看竹子',1700)}};
 H.brush={auto:async()=>{while(!c.done){if(!busy&&L.length)await choose(me);await wait(25)}}};c.begun.then(start)})}
/* ================= 四姊妹唱歌：風吹到誰，就點誰 ================= */
async function song(id,names,center,from){const y=X.zone.ground(...center),KEY=[392,440,523,659],W=['梅','蘭','竹','菊'];const N=names.map(n=>cast.byName(n)),SONG=[[0,1,2,3],[3,2,1,0,1],[0,2,1,3,2,2],[0,1,2,3,2,1,0,3]];
 // 直式鏡頭會退進竹林。借用前幾關的竹林通道，離開時回復原狀。
 const U=X.zone.uniforms,lane=U.lane.value.clone(),radius=U.laneR.value.clone();
 U.lane.value.set(center[0],from[1]+7,center[0],center[1]);U.laneR.value.set(4.3,1);
 try{return await PL.play(id,{c:[center[0],y+.88,center[1]],R:1.44,w:tall()?1.98:2.2,dir:[from[0]-center[0],.62,from[1]-center[1]],hint:'',how:['四姊妹・跟拍唱','誰亮起來，就跟著她唱！','點人、點名字，或按 1–4。','每拍 2 秒，金線用完了，','就從這一句的開頭再唱。']},async c=>{
  const limit=2;
  let ph=0,at=0,playing=-1,hit=false,done=false,closed=false,elapsed=0,nextBeat=0,retry=0;
  const lay=N.map(n=>n.G),gl=glow('#fff0b8',1.5);gl.material.opacity=0;c.add(gl,0,-9,0);
  const row=document.createElement('div'),cue=document.createElement('div'),tip=c.el.querySelector('p');
  const go=c.el.querySelector('.how .go');if(go)go.textContent='點一下或按 Enter 開始';
  row.className='singers';cue.className='singCue';cue.setAttribute('role','status');
  const keys=names.map((name,i)=>{
   const b=document.createElement('button'),k=document.createElement('span');
   b.type='button';k.textContent=i+1;b.append(k,name);b.setAttribute('aria-keyshortcuts',String(i+1));
   b.onclick=e=>{e.stopPropagation();answer(i)};row.append(b);return b
  });
  const sing=(i,v=1)=>{const n=N[i],f=KEY[i];n.G.userData.speak=.72;G.tone(f,1.1,'sine',.13*v);G.tone(f*2.01,.5,'triangle',.045*v);if(i===2)hiss(.5,2600,.08);gl.position.set(n.x,y+.8,n.z);gl.material.opacity=1;ringAt(c,n.x,y+.05,n.z,['#f5a3b5','#cdb0e6','#cfe8a0','#ffe08a'][i],.9);if(done)aside2(i)};
  const aside2=i=>{const e=document.createElement('span');e.className='znote';e.textContent=W[i];const v=new T.Vector3(N[i].x,y+1.75,N[i].z).project(c.cam);e.style.left=((v.x*.5+.5)*c.el.clientWidth).toFixed(0)+'px';e.style.top=((-v.y*.5+.5)*c.el.clientHeight).toFixed(0)+'px';c.el.append(e);setTimeout(()=>e.remove(),900)};
  // 保持指示在唱歌的人頭上，螢幕轉向時也跟著換位置。
  const pos=new T.Vector3(),place=()=>{
   const n=N[playing];if(!n)return;
   pos.set(n.x,n.G.position.y+1.66,n.z).project(c.cam);
   cue.style.left=clamp((.5+pos.x*.5)*c.el.clientWidth,49,c.el.clientWidth-49)+'px';
   cue.style.top=max(73,(.5-pos.y*.5)*c.el.clientHeight)+'px'
  };
  const mark=()=>{
   const count=at+(hit?1:0);
   tip.textContent='第 '+(ph+1)+' / '+SONG.length+' 句　'+'●'.repeat(count)+'○'.repeat(SONG[ph].length-count)
  };
  const countdown=f=>{
   row.style.setProperty('--left',String(f));
   row.classList.toggle('urgent',f<=.25)
  };
  // 領唱的人面向玩家，其他人微微側頭接她的拍子。交給人物原本的頸部、胸口關節緩轉。
  const oldLook=N.map(n=>n.G.userData.look);
  const listen=i=>N.forEach((n,j)=>{n.G.userData.look=i<0?oldLook[j]:n.G.rotation.y+clamp((i-j)*.19,-.38,.38)});
  const prompt=()=>{
   listen(SONG[ph][at]);
   playing=SONG[ph][at];hit=false;elapsed=0;retry=0;
   cue.classList.remove('retry');row.classList.remove('pause');countdown(1);
   keys.forEach((b,i)=>{b.classList.toggle('on',i===playing);b.classList.remove('sung')});
   cue.classList.remove('sung');cue.textContent='跟'+names[playing]+'唱';place();mark();sing(playing)
  };
  const miss=()=>{
   // 本句重頭接唱，已唱完的句子不受影響。用關卡時鐘等候，離開不留計時器。
   playing=-1;retry=1.2;at=0;listen(-1);mark();countdown(0);G.bad();
   keys.forEach(b=>b.classList.remove('on'));row.classList.add('pause');
   cue.classList.add('retry');cue.style.left='50%';cue.style.top='34%';
   cue.textContent='慢了一拍，第 '+(ph+1)+' 句再唱一次！'
  };
  const answer=i=>{
   if(playing<0||done||closed||hit||i<0||!c.ready)return;
   if(i!==playing){cue.textContent='這裡！'+names[playing];return}
   hit=true;keys[i].classList.add('sung');cue.classList.add('sung');cue.textContent='接到了！';
   row.classList.add('pause');sing(i,.68);G.buzz(10);mark();
   // 接到這一拍後，留一點時間看回應再出下一拍。
   nextBeat=quick()?0:max(1.12-.08*ph,elapsed+.24)+(at+1===SONG[ph].length?.32:0)
  };
  const finale=async()=>{
   done=true;playing=-1;listen(-1);cue.remove();row.remove();c.hint('四個人，一起唱！');
   for(const i of [0,1,2,3,3,2,1,0]){if(closed)return;sing(i,.8);await wait(quick()?15:230)}if(closed)return;for(let i=0;i<4;i++)sing(i,.8);G.good();await wait(quick()?20:1700);if(!closed)c.finish(true)
  };
  c.tick=dt=>{
   if(closed||c.hold||!c.ready||document.hidden)return;
   if(retry>0){gl.material.opacity=0;retry-=dt;if(retry<=0)prompt();return}
   if(playing<0){gl.material.opacity=max(0,gl.material.opacity-dt*1.6);return}
   elapsed+=dt;place();gl.material.opacity=hit?.55:.77+.22*cos(elapsed*7);
   if(!hit){if(elapsed>=limit)miss();else countdown(1-elapsed/limit);return}
   if(elapsed<nextBeat)return;
   if(++at===SONG[ph].length){at=0;if(++ph===SONG.length){finale();return}}
   prompt()
  };
  c.down=e=>answer(e._i??c.nearX(e,lay,100));
  const key=e=>{
   if(closed||done||e.isComposing||e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;
   const i=/^[1-4]$/.test(e.key)?Number(e.key)-1:-1;
   if(i<0&&!(c.hold&&(e.key==='Enter'||e.key===' ')))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(c.hold)c.go();else answer(i)
  };
  window.addEventListener('keydown',key,true);
  c.over.then(()=>{closed=true;listen(-1);window.removeEventListener('keydown',key,true)});
  H.brush={auto:async()=>{while(!done&&!closed){if(playing>=0)answer(playing);await wait(20)}}};
  c.begun.then(()=>{if(closed)return;c.el.classList.add('sisterSong');c.el.append(row,cue);prompt()})
 })}finally{U.lane.value.copy(lane);U.laneR.value.copy(radius)}
}
/* ================= 菊花仙躲的花叢：一大叢菊花，躲得下一個人 ================= */
const MUM=[[24.0,52.2],[33.4,48.6],[22.8,45.6]];let MG=null;
const mums=(seed=1)=>{if(!MG){/* 一朵菊花：三層花瓣合成一個模型 */const P=[],C=[],N=[],I=[],c0=new T.Color('#ffdf62').convertSRGBToLinear(),c1=new T.Color('#ee9a2a').convertSRGBToLinear();for(let l=0;l<3;l++){const n=[15,12,8][l],L=[.125,.095,.062][l],up=[.10,.42,.80][l],w=[.021,.020,.017][l];for(let j=0;j<n;j++){const a=(j+l*.5)/n*PI*2,b=P.length/3,dx=cos(a),dz=sin(a);for(const [t,s2] of [[.06,0],[.55,-1],[.55,1],[1,0]]){const h=.012*l+sin(up)*L*t*(1.0)+(-.030*t*t)*(l===0?1:-.6);P.push(dx*L*t*cos(up)-dz*w*s2,h,dz*L*t*cos(up)+dx*w*s2);const c=c1.clone().lerp(c0,min(1,t*1.5));C.push(c.r,c.g,c.b);N.push(dx*.25,.95,dz*.25)}I.push(b,b+2,b+1,b+1,b+2,b+3)}}{const b=P.length/3,c=new T.Color('#b8641f').convertSRGBToLinear();P.push(0,.050,0);C.push(c.r,c.g,c.b);N.push(0,1,0);for(let j=0;j<9;j++){const a=j/9*PI*2;P.push(cos(a)*.026,.030,sin(a)*.026);C.push(c.r,c.g,c.b);N.push(cos(a)*.5,.8,sin(a)*.5)}for(let j=0;j<9;j++)I.push(b,b+1+(j+1)%9,b+1+j)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);const lf=new T.SphereGeometry(1,8,6);lf.scale(.115,.016,.052);lf.translate(.10,0,0);MG={g,lf,m:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75}),l:M('#4f7d43',{roughness:.8}),b:M('#3c6236',{roughness:.95})}}
 const G=new T.Group(),R=env.rng(seed*91+7),q=new T.Quaternion(),m=new T.Matrix4(),up=new T.Vector3(0,1,0),v=new T.Vector3(),W=[.95,.60,.72];const core=new T.Mesh(new T.SphereGeometry(1,18,12),MG.b);core.scale.set(W[0]*.86,W[1]*.90,W[2]*.86);core.castShadow=true;G.add(core);
 const inst=(g,mt,n,f)=>{const o=new T.InstancedMesh(g,mt,n);for(let i=0;i<n;i++){f(i);o.setMatrixAt(i,m)}o.castShadow=true;o.receiveShadow=true;G.add(o)};
 const on=(i,n,k)=>{const y=mix(.10,1,Math.pow((i+.5)/n,.8)),a=i*2.39996+R()*.3,h=sqrt(max(0,1-y*y));return v.set(cos(a)*h*W[0]*k,y*W[1]*k,sin(a)*h*W[2]*k)};
 inst(MG.lf,MG.l,150,i=>{on(i,150,.90+.08*R());const a=atan2(v.z,v.x);q.setFromEuler(new T.Euler(0,-a+(R()-.5)*1.6,.25+.5*R(),'YXZ'));m.compose(v,q,new T.Vector3(1,1,1).multiplyScalar(.8+.6*R()))});
 inst(MG.g,MG.m,46,i=>{on(i,46,.98+.10*R());const n=new T.Vector3(v.x/W[0],v.y/W[1]+.35,v.z/W[2]).normalize();q.setFromUnitVectors(up,n);m.compose(v,q,new T.Vector3(1,1,1).multiplyScalar(.95+.55*R()))});
 G.name='菊花叢';G.userData.still=1;return G};
return {ROUND,tap,fan,shadow,song,SPOT,MUM,mums,bamboo,giggle}};
