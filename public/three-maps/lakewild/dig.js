/* 雲湖挖東西（主委 12/25 20:30「釣魚挖掘可以回來蒐集」）。規則跟小鎮的裂縫一樣：要有鏟子、挖一次 3 點體力、一天 15 次（跟小鎮一起算）。
   這裡自己的：每天有八道裂縫，每個人不一樣、每天換。挖法跟小鎮一樣：按一下，自動挖三鏟，東西就跳出來（主委 12/28 20:09「跟之前一樣挖掘就好 不用特別做個挖掘方式」）。
   挖到什麼看 data.js 的 digs：小鎮本來就有的 20 種寶物，圖是主委的。老漁翁、菊花仙、行腳僧會說哪裡有什麼（Y.news）。 */
(()=>{'use strict';
const Y=window.YunhuWild;if(!Y||!Y.parts)return;const {X,H,ST,tone,buzz}=Y,T=THREE,{sin,cos,PI,abs,min,max,hypot,atan2,random,floor,sqrt}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const lin=c=>new T.Color(c).convertSRGBToLinear(),M=(c,o)=>new T.MeshStandardMaterial({color:lin(c),roughness:1,...o});
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const L1=o=>{o.traverse(q=>q.layers.set(1));return o},wipeOut=o=>{o.parent?.remove(o);o.traverse(q=>{q.geometry?.dispose();q.material?.dispose?.()})};
/* ---------- 哪裡是哪裡（圓心、半徑） ---------- */
const C={菊:[27,46,13],瀑:[11,57,13],茶:[58,-58,17],鐘:[52,-17,14],洞:[90,18,15],竹:[57,18,17],佛:[-38,58,16],梅:[-17,54,11]};
const shore=(x,z)=>{for(let a=0;a<8;a++)if(X.zone.ground(x+sin(a*.785)*7,z+cos(a*.785)*7)<.22)return true;return false};
const inA=(k,x,z)=>k==='岸'?shore(x,z):k==='碑'?hypot(x-54,z+1.2)<10||hypot(x-73,z+41)<13:hypot(x-C[k][0],z-C[k][1])<C[k][2];
const areaOf=(x,z)=>[...Object.keys(C),'碑','岸'].find(k=>inA(k,x,z))||'';
const roll=(x,z,R)=>{const w=Y.digs.map(q=>q.w*(q.at&&inA(q.at,x,z)?4:1));let r=R()*w.reduce((a,b)=>a+b,0);const i=w.findIndex(v=>(r-=v)<0);return i<0?0:i};
/* ---------- 今天的八個地方：第一次進來的時候決定，存起來，當天就不會再變 ---------- */
let holes=[],day=-1,wait_=0;
const who=()=>{let h=7;for(const c of String(Y.W.who||'')+(ST.S.seed||''))h=(h*31+c.charCodeAt(0))|0;return h>>>0};
function places(){const g=X.zone.ground,fl=Y.bugDev?.daisy?.()||[],R=rng(who()*7+Y.today()*131|0);for(const far of [true,false]){const L=[];for(let i=0;i<1100&&L.length<8;i++){const x=-60+R()*136,z=-74+R()*158,y=g(x,z);if(y<1||!X.walk(x,z)||L.some(p=>hypot(p[0]-x,p[1]-z)<17)||abs(g(x+.8,z)-g(x-.8,z))>.5||abs(g(x,z+.8)-g(x,z-.8))>.5)continue;
   if(X.zone.route?.some(p=>hypot(p[0]-x,p[1]-z)<1.4)||fl.some(p=>hypot(p[0]-x,p[2]-z)<1.3)||ST.cast.list.some(n=>n.name!=='小盞'&&hypot(n.x-x,n.z-z)<3))continue;/* 小路走得到的才算 */if(far&&ST.route&&hypot(X.x-x,X.z-z)>6&&!ST.route([X.x,X.z],[x,z]))continue;L.push([+x.toFixed(2),+z.toFixed(2),roll(x,z,R)])}if(L.length>3||!far)return L}}
function plan(){const W=Y.W,d=Y.today();if(!W.dug||W.dug.d!==d||!W.dug.P){W.dug={d,L:[],P:places()};Y.save()}holes=W.dug.P.map(([x,z,k],i)=>({i,x,z,g:X.zone.ground(x,z),q:Y.digs[k]||Y.digs[0],done:W.dug.L.includes(i),at:areaOf(x,z)}))}
/* 裂縫：跟小鎮一模一樣（index.html 的 crackTex、digSpawn）：地上一道裂縫，中間透出光，上面一顆一閃一閃的亮點。沒有土堆、沒有坑（主委 12/28 20:14「就是跟以前一樣裂縫 發光就好」） */
const crack=k=>Y.tex(128,128,x=>{const R=rng(77+k*13);x.strokeStyle='rgba(40,26,14,.85)';x.lineCap='round';const br=(a,b,t,l,w,n)=>{if(n>4||l<6)return;const p=a+cos(t)*l,q=b+sin(t)*l;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(p,q);x.stroke();br(p,q,t+(R()-.5)*.9,l*.7,w*.7,n+1);if(R()<.6)br(p,q,t+(R()<.5?1:-1)*(.6+R()*.5),l*.55,w*.6,n+1)};for(let i=0;i<5;i++)br(64,64,i/5*6.283+R()*.5,22+R()*10,5,0);const g=x.createRadialGradient(64,64,2,64,64,20);g.addColorStop(0,'rgba(255,230,140,.9)');g.addColorStop(1,'rgba(255,230,140,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
let glowT=null;const glow=()=>glowT||(glowT=Y.tex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='#fff';x.fillRect(30,4,4,56);x.fillRect(4,30,56,4)}));
const slope=(m,x,z)=>{const g=X.zone.ground;m.quaternion.setFromUnitVectors(UP,V(g(x-.5,z)-g(x+.5,z),1,g(x,z-.5)-g(x,z+.5)).normalize())};
function hideAll(){for(const h of holes)if(h.m){wipeOut(h.m);h.m=null}}
function show(){hideAll();plan();for(const h of holes){if(h.done)continue;const m=new T.Group(),q=new T.Mesh(new T.PlaneGeometry(1.3,1.3),new T.MeshBasicMaterial({map:crack(h.i),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));q.rotation.x=-PI/2;q.rotation.z=h.i*1.7;q.renderOrder=3;const s=new T.Sprite(new T.SpriteMaterial({map:glow(),color:lin('#ffe27a'),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));s.position.y=.35;s.scale.setScalar(.5);m.add(q,s);h.c=q.material;h.s=s;h.ph=h.i*1.3;m.position.set(h.x,h.g+.045,h.z);slope(m,h.x,h.z);X.scene.add(L1(m));h.m=m}}
/* ---------- 鏟子：跟小鎮的一樣 ---------- */
function spade(){const g=new T.Group(),wood=M('#a8743e',{roughness:.7}),steel=M('#b8bec6',{metalness:.55,roughness:.32,side:T.DoubleSide}),a=(q,m,y,rz=0)=>{const o=new T.Mesh(q,m);o.position.y=y;o.rotation.z=rz;g.add(o)};a(new T.CylinderGeometry(.018,.021,.78,10),wood,.43);a(new T.CylinderGeometry(.018,.018,.16,10),M('#3a3a3e'),.83,PI/2);a(new T.CylinderGeometry(.026,.034,.1,12),steel,.02);const s=new T.Shape();s.moveTo(-.1,0);s.lineTo(.1,0);s.lineTo(.1,-.17);s.quadraticCurveTo(.09,-.25,0,-.3);s.quadraticCurveTo(-.09,-.25,-.1,-.17);s.lineTo(-.1,0);const b=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.008,bevelEnabled:false}),steel);b.position.set(0,-.02,-.004);g.add(b);g.traverse(o=>o.frustumCulled=false);return L1(g)}
const texs={},texOf=q=>texs[q.id]||(texs[q.id]=(()=>{const t=new T.TextureLoader().load(q.pic);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t})());
/* 土塊噴起來 */
let bits=[];const clod=new T.DodecahedronGeometry(1,0);function soil(x,y,z,n=20){for(let i=0;i<n;i++){const m=new T.Mesh(clod,i%2?soil.a||(soil.a=M('#6d553e')):soil.b||(soil.b=M('#8a745a')));m.layers.set(1);m.scale.setScalar(.018+random()*.034);m.position.set(x+(random()-.5)*.3,y,z+(random()-.5)*.3);const a=random()*6.283,r=.4+random()*.9;m.userData={v:[cos(a)*r,1.6+random()*1.7,sin(a)*r],y:y-.1,t:0};X.scene.add(m);bits.push(m)}}
const bitStep=dt=>{for(let i=bits.length-1;i>=0;i--){const m=bits[i],u=m.userData;u.t+=dt;u.v[1]-=9*dt;m.position.x+=u.v[0]*dt;m.position.z+=u.v[2]*dt;m.position.y=max(u.y,m.position.y+u.v[1]*dt);if(m.position.y<=u.y){u.v[0]*=.8;u.v[2]*=.8}m.rotation.x+=dt*6;if(u.t>.9)m.scale.multiplyScalar(max(0,1-dt*6));if(u.t>1.5){m.parent?.remove(m);bits.splice(i,1)}}};
/* ---------- 挖 ---------- */
let D=null,near_=null,back=null,pops=[],btn;const STROKE=.55;/* 一鏟幾秒，三鏟，跟小鎮的 digStart 一樣 */
function ready(){if(D||!near_)return false;if(Y.energy()<3&&!Y.TEST){Y.toast('體力不夠了，回小鎮休息一下再來');return false}if(Y.digLeft()<=0){Y.toast('今天挖了 '+Y.digMax()+' 次，手好痠……明天再挖吧',2600);return false}if(Y.shovel()<=0&&!Y.boss()){if(!Y.TEST){Y.toast('要先有鏟子：小鎮主街的雜貨店（威利）有賣',2800);return false}if(!ready.said){ready.said=1;Y.toast('你身上沒有鏟子，測試版先借你一把',2600)}}return true}
function start(){if(!ready())return;const h=near_;
 texOf(h.q);const sp=spade();X.scene.add(sp);D={h,sp,n:0,t:0,lent:Y.shovel()<=0,p0:X.pitch,pit:-atan2(1.35,max(.8,hypot(h.x-X.x,h.z-X.z)))};H.lock=true;H.cam={fix:1,apply(){}};btn.hidden=true}
const _v=V();
const eu=new T.Euler(0,0,0,'YXZ'),q1=new T.Quaternion();
function step(dt){const d=D,h=d.h,c=X.camera;d.t+=dt;H.lock=true;const a=atan2(h.x-X.x,X.z-h.z)-X.yaw;X.look(X.yaw+atan2(sin(a),cos(a))*min(1,dt*7),X.pitch+(d.pit-X.pitch)*min(1,dt*7));
 const ph=d.t%STROKE/STROKE,n=min(3,floor(d.t/STROKE+.55));if(n>d.n){d.n=n;soil(h.x,h.g+.12,h.z);tone(170,.09,.08,'square');tone(118,.1,.07,'triangle',.03);buzz(25)}
 const w=sin(ph*PI);d.sp.position.set(.20,-.36-.22*w,-.86-.18*w).applyQuaternion(c.quaternion).add(c.position);eu.set(-.55-.75*w,0,-.22);d.sp.quaternion.copy(c.quaternion).multiply(q1.setFromEuler(eu));
 if(d.t>=STROKE*3)done()}
/* 東西從洞裡跳出來，轉兩圈 */
function pop(h){const t=texOf(h.q),m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,color:lin(['#ffffff','#cfd4e0'][Y.night()>.5?1:0])}));m.layers.set(1);m.renderOrder=9;m.position.set(h.x,h.g+.2,h.z);m.scale.setScalar(.1);X.scene.add(m);pops.push({m,t:0,h});const good=h.q.r>2;Y.puff(V(h.x,h.g+.3,h.z),good?'#ffe27a':'#fff2c4',good?28:16,good?2.4:1.7);(good?[659,784,988,1319,1568]:h.q.p<10?[523,440]:[659,784,988]).forEach((f,k)=>tone(f,.13,.05,'triangle',k*.07));buzz(good?[40,40,80]:40)}
const popStep=dt=>{for(let i=pops.length;i--;){const p=pops[i];p.t+=dt;const k=min(1,p.t/.8);p.m.scale.setScalar(.1+sin(min(1,p.t/.35)*PI/2)*.5);p.m.position.y=p.h.g+.2+sin(k*PI)*1.25;p.m.material.rotation=k*PI*4;if(p.t>1.1){p.m.parent?.remove(p.m);p.m.material.dispose();pops.splice(i,1)}}};
function done(){const d=D,h=d.h,W=Y.W;D=null;wipeOut(d.sp);H.cam=null;H.lock=false;/* 頭抬回來 */back={p:d.p0,t:0};
 h.done=true;if(!W.dug.L.includes(h.i))W.dug.L.push(h.i);Y.pay(3);const first=!Y.have('d',h.q.id),e=W.d[h.q.id]||(W.d[h.q.id]=[0,Date.now()]);e[0]++;W.q.d.push([h.q.id,Date.now()]);if(!d.lent)W.q.sh=(W.q.sh|0)+1;Y.save();if(h.m){wipeOut(h.m);h.m=null}
 pop(h);const sc=X.scene;setTimeout(()=>{if(X.scene===sc)card(h.q,first,d.lent)},900)}
function card(q,first,lent){const c=document.createElement('div');c.className='card';c.innerHTML='<div class="in r'+q.r+'"><div class="burst"></div><img alt="" src="'+q.pic+'"><b>'+q.n+'</b><span class="st">'+'★'.repeat(q.r)+'☆'.repeat(4-q.r)+'　'+Y.RN[q.r]+'</span>'+(first?'<span class="new">第一次挖到！</span>':'')+'<small>'+q.d+'</small><small class="u">雲湖挖寶 '+Y.count('d')+' / 20'+(lent?'':'　・　鏟子還能用 '+Y.shovel()+' 次')+'</small></div>';Y.ui.append(c);
 const off=()=>{if(c.done)return;c.done=1;c.classList.add('out');setTimeout(()=>c.remove(),400);const n=holes.filter(h=>!h.done).length;Y.toast(first&&Y.count('d')===20?'雲湖挖得到的 20 種，你全部找齊了！':n?'今天還有 '+n+' 道裂縫':'今天的裂縫都挖完了，明天又會有新的',3000)};c.onclick=off;setTimeout(off,first?4200:2800)}
/* ---------- 每一格 ---------- */
let told=new Set(),tellT=4;
function frame(dt,free){if(day!==Y.today()){/* dt 幾乎是 0＝還在「正在前往雲湖」後面：趁現在把裂縫排好，進去以後就不會頓一下 */const early=dt<.001;if(!early)wait_-=dt;if(D||wait_>0&&!early||ST.cast.list.length<4)return;day=Y.today();show()}
 const story=!!(H.cam||H.view)&&!D,dim=1-.5*Y.night(),t=performance.now()/1000;near_=null;let nd=2.1;for(const h of holes){if(h.done||!h.m)continue;const d=hypot(h.x-X.x,h.z-X.z);if(!D||D.h!==h)h.m.visible=d<60&&!story;h.c.color.setScalar(dim);{const q=sin(t*3+h.ph);h.s.material.opacity=d<45?.45+.4*q:0;h.s.scale.setScalar(.4+.12*q)}if(d<nd&&abs(h.g-X.elev)<2){nd=d;near_=h}}
 bitStep(dt);popStep(dt);if(D)step(dt);else if(back){back.t+=dt;X.look(X.yaw,X.pitch+(back.p-X.pitch)*min(1,dt*7));if(back.t>.8||!free)back=null}const s=!!near_&&free&&!D&&!Y.fishing?.();btn.hidden=!s;if(s){const l=Y.shovel()>0||Y.TEST||Y.boss()?'⛏️ 挖開裂縫':'⛏️ 挖（沒有鏟子）';if(btn.textContent!==l)btn.textContent=l}
 /* 小盞先看到，就告訴你 */tellT-=dt;if(tellT<0&&free&&!D){tellT=1.2;const k=ST.cast.byName('小盞');if(k&&k.follow&&!k.gone&&!k.lead&&k.G.visible!==false&&hypot(k.x-X.x,k.z-X.z)<9){const h=holes.find(h=>!h.done&&!told.has(h.i)&&hypot(h.x-X.x,h.z-X.z)<9);if(h){told.add(h.i);tellT=40;k.G.userData.speak=1.6;k.G.userData.hop=1.3;k.face=atan2(h.x-k.x,h.z-k.z);Y.toast('小盞：「地上有裂縫！裡面亮亮的！」',2600)}}}}
function enter(){day=-1;wait_=1.5;told=new Set();holes=[]}
function leave(){if(D){const d=D;D=null;wipeOut(d.sp);H.cam=null;H.lock=false}holes=[];bits=[];pops=[];near_=null;btn.hidden=true}
btn=Y.chip('dig','⛏️ 挖開裂縫');btn.onclick=start;
Y.parts.push({enter,leave,frame});
/* ---------- 村民知道哪裡有什麼（lake.js 聊天時接在後面）：說的都是玩家還沒找到的 ---------- */
const any=L=>L[floor(random()*L.length)];
Y.news=who=>{if(who==='老漁翁'){const n=Y.count('f'),L=Y.fish.filter(f=>!Y.have('f',f.id)&&!(f.gate&&n<f.gate));if(!L.length)return ['老漁翁｜湖裡的魚，你都認識了。','老漁翁｜……換你教我釣魚。'];const now=L.filter(Y.isOut),f=any(now.length&&random()<.75?now:L),t=f.t?'，'+Y.when(f.t)+'的時候':'';return f.r===4?f.need&&!Y.hasJS()?['老漁翁｜湖裡最大的那條，要用江山竿才拉得動。','老漁翁｜竿子在我這裡。那是我的寶貝，不能借。']:['老漁翁｜'+f.where+t+'，我看過一個好大的影子。','老漁翁｜牠只吃'+Y.baits[f.bait]+'。不要跟船家說，他會笑我。']:['老漁翁｜'+f.where+t+'，有一種魚你還沒釣過。','老漁翁｜牠愛吃'+Y.baits[f.bait]+'。']}
 if(who==='菊花仙'){const n=Y.count('b'),L=Y.bugs.filter(b=>!Y.have('b',b.id)&&!(b.gate&&n<b.gate));if(!L.length)return ['菊花仙｜你、你每一隻都見過了……','菊花仙｜好厲害……我連自己花上那隻都不敢看……'];const now=L.filter(Y.isOut),b=any(now.length&&random()<.75?now:L);return ['菊花仙｜我、我看到一隻你沒抓過的……','菊花仙｜在'+b.at.replace(/（.*?）/,'').replace(/([^旁上下邊裡口])$/,'$1那邊')+'……'+(b.t?Y.when(b.t)+'才會出來……':'')+'不要說是我說的……']}
 if(who==='行腳僧'){const L=holes.filter(h=>!h.done);if(!L.length)return holes.length?['行腳僧｜今天的裂縫都合起來了。睡一覺，明天又會有。']:[];const N=[...new Set(L.map(h=>Y.WHERE[h.at]).filter(Boolean))].slice(0,3);return ['行腳僧｜貧僧一路走來，有'+'一兩三四五六七八'[L.length-1]+'個地方的地裂開了，裡面有光。'+(N.length?N.join('、')+'都有。':''),'行腳僧｜貧僧沒有挖。出家人不好奇。……你挖到了，跟我說是什麼。']}return []};
Y.digDev={get holes(){return holes},get D(){return D},get near(){return near_},start,roll,inA,places,reset(){Y.W.dug={d:0,L:[]};day=-1;wait_=0;ready.said=0},force(id){if(near_)near_.q=Y.digBy[id]}};
})();
