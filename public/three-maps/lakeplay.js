/* 雲湖：直接在場景裡玩的小遊戲。鏡頭移到現場真的東西前面，玩家用手指碰它們。
   每個回傳 true／結果；中途離開回傳 false。H.brush.auto() 給測試機器人用。 */
window.LakePlay=env=>{
const {X,T,H,G,F,say,wait,alive,snap,extra,cast,addPoint,drop,isRun,P,TOPY}=env,$=id=>document.getElementById(id);
const {sin,cos,PI,abs,min,max,hypot,atan2,random,floor,asin,atan,tan}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=t=>t*t*(3-2*t);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,...o}),mk=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;return o};
const lathe=(p,m,n=36)=>mk(new T.LatheGeometry(new T.SplineCurve(p.map(a=>new T.Vector2(...a))).getPoints(p.length*5),n),m);
const ear=G.ear;
const drone=(f,v=.09)=>{const a=ear();if(!a)return {set(){},stop(){}};const o=a.createOscillator(),q=a.createOscillator(),g=a.createGain();o.type='sine';q.type='triangle';q.frequency.value=f*2;const g2=a.createGain();g2.gain.value=.18;o.frequency.value=f;g.gain.value=0;g.gain.linearRampToValueAtTime(v,a.currentTime+.08);o.connect(g);q.connect(g2).connect(g);g.connect(G.output(a));o.start();q.start();return {set(f){o.frequency.setTargetAtTime(f,a.currentTime,.02);q.frequency.setTargetAtTime(f*2,a.currentTime,.02)},stop(){g.gain.setTargetAtTime(0,a.currentTime,.06);o.stop(a.currentTime+.5);q.stop(a.currentTime+.5)}}};
const hiss=(d=.5,f=900,v=.05)=>{const a=ear();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(random()*2-1)*(1-i/n);const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();q.type='bandpass';q.frequency.value=f;q.Q.value=.8;g.gain.value=v;s.buffer=b;s.connect(q).connect(g).connect(G.output(a));s.start()};
/* 直式也看得到：回傳鏡頭要退多遠。
   R＝至少要看到的半徑（橫式就是照這個，跟以前一樣）；w＝左右各要看到幾公尺（量在 c 那個平面），直式會自動往後退到剛好 */
const fit=(R,w=0)=>{const cam=X.camera,v=cam.fov*PI/360,h=atan(tan(v)*cam.aspect);return w?max(R/sin(v),w/(tan(v)*cam.aspect)):R/sin(min(v,h))};
const tall=()=>X.camera.aspect<1;
/* 一個鏡頭：c 看哪裡、R 要放進畫面的半徑、w 直式要看到的半寬、dir 從哪個方向看 */
/* 走進畫裡，直拿的手機視角會放寬到 90 度左右；小遊戲一開始，host.js 又把視角收回 63 度。
   先收回來再算要退多遠，不然會退得不夠，左右兩邊被切掉（玩家 1/2：調色盤看不到藍色和黑色） */
const lens=()=>{const cam=X.camera;if(window.YUNHU_EMBED&&cam.fov>63){cam.fov=63;cam.updateProjectionMatrix()}return cam};
async function stage(id,o){const cam=lens();const goal=o=>{const c=new T.Vector3(...o.c),d=fit(o.R,o.w),p=c.clone().addScaledVector(new T.Vector3(...o.dir).normalize(),d);const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(p,c,new T.Vector3(0,1,0)));
 // 舞台下方留給落下的箭頭，轉向時用當前視角重新取景。
 if(o.frameY)q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-atan(o.frameY*tan(cam.fov*PI/360))));
 return {c,p,q,d}};
 let from={p:cam.position.clone(),q:cam.quaternion.clone()},to=goal(o),cur=o,asp=cam.aspect,t=0,secs=o.secs||1.5,back=false,T0=0;const p0=from.p.clone(),q0=from.q.clone();H.lock=true;document.body.classList.add('lkpaint');const el=$('lkBrush');el.hidden=false;el.className='play';el.innerHTML='<p></p><button>先離開</button><div class="mid"></div>';const hintEl=el.querySelector('p');hintEl.textContent=o.hint||'';let finish;const over=new Promise(r=>finish=r);el.querySelector('button').onclick=()=>finish(false);const kill={run:id,at:[0,0],r:0,auto:1,kill:()=>{drop(kill);finish(null)}};addPoint(kill);const things=[];/* 剛好站在鏡頭旁邊的人先不畫，不然畫面角落會有一顆大頭 */const big=new Set(),close_=all=>{for(const n of cast.list){const q=n.G.position,d=all?9:hypot(q.x-cam.position.x,q.y+.95-cam.position.y,q.z-cam.position.z);if(d<(o.near||1.45)&&n.name!=='小盞'&&n.G.visible!==false){n.G.visible=false;big.add(n)}else if(d>(o.near||1.45)+.15&&big.has(n)){n.G.visible=true;big.delete(n)}}};
 const ray=new T.Raycaster(),v2=new T.Vector2();const c={el,over,finish,shake:0,stop:0,punch:0,off:new T.Vector3(),
   /* 打中的感覺：停幾格、鏡頭往前頂一下、搖一下、手機震一下。p 是力道 0～1 */thump(p=1){c.shake=max(c.shake,.5*p);c.stop=.05*p;c.punch=max(c.punch,p);G.buzz(p>.85?[16,40,28]:p>.4?16:8)},
   /* 搖晃照距離算，遠景近景在畫面上都一樣大（以前釣龍魚只搖 1 點，看不到） */jolt(dt){const d=to.d||5,s=.02*d*c.shake,z=.06*d*c.punch*c.punch;c.shake=max(0,c.shake-dt*1.6);c.punch=max(0,c.punch-dt*4.5);return c.off.set((random()-.5)*s,(random()-.5)*s,-z).applyQuaternion(cam.quaternion)},
   /* 畫面左右一共是幾公尺（量在 c 那個平面）：拖多少就走多少 */get span(){return 2*to.d*tan(cam.fov*PI/360)*cam.aspect},get ready(){return t>=1},get t(){return T0},cam,/* 選答案 */choose(q,opts){return new Promise(r=>{const d=document.createElement('div');d.className='pick';const b0=document.createElement('b');b0.textContent=q;d.append(b0);opts.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=e=>{e.stopPropagation();d.remove();r(i)};d.append(b)});el.append(d);if(c.autoPick!=null)setTimeout(()=>{d.remove();r(c.autoPick)},260)})},/* 打字回答：回傳玩家打的字。輸入框放在上面，手機鍵盤跳出來也擋不到 */type(q){return new Promise(r=>{const d=document.createElement('form');d.className='ask';d.autocomplete='off';const b0=document.createElement('b'),i=document.createElement('input'),b=document.createElement('button');b0.textContent=q;i.type='text';i.maxLength=20;i.placeholder='打字回答';i.setAttribute('enterkeyhint','send');i.setAttribute('aria-label',q);b.type='submit';b.textContent='回答';d.append(b0,i,b);for(const n of ['keydown','keyup','keypress','pointerdown','pointerup','pointermove','touchstart','touchmove','click'])d.addEventListener(n,e=>e.stopPropagation());b.onclick=null;d.onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(!v){i.focus();return}i.blur();d.remove();r(v)};el.append(d);if(matchMedia('(hover:hover) and (pointer:fine)').matches)i.focus();if(c.autoType)setTimeout(()=>{d.remove();r(c.autoType())},window.LakeQuick?30:700)})},hint(s){hintEl.textContent=s;hintEl.classList.remove('pop');void hintEl.offsetWidth;hintEl.classList.add('pop')},mid(s,ms=1400){const m=document.createElement('span');m.textContent=s;el.querySelector('.mid').replaceChildren(m);setTimeout(()=>m.remove(),max(ms,1000))},
  add(m,x,y,z){extra(m,x,y,z);things.push(m);return m},drop(m){m.parent&&m.parent.remove(m)},ndc(e){const b=el.getBoundingClientRect();return v2.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)},
  hit(e,list){ray.setFromCamera(c.ndc(e),cam);ray.near=0;ray.far=200;ray.layers.enableAll();const h=ray.intersectObjects(list,true)[0];if(!h)return null;let q=h.object;while(q&&!list.includes(q))q=q.parent;return {o:q,i:list.indexOf(q),p:h.point}},
  near(e,list,px=70){const n=c.ndc(e).clone(),w=el.clientWidth/2,h=el.clientHeight/2;let b=-1,m=px;list.forEach((o,i)=>{const v=o.getWorldPosition(new T.Vector3());if(o.userData.top)v.y+=o.userData.top;v.project(cam);const d=hypot((v.x-n.x)*w,(v.y-n.y)*h);if(d<m){m=d;b=i}});return b},
   /* 只看左右：直的長東西，點上面、點下面都算 */nearX(e,list,px=64){const nx=c.ndc(e).x,w=el.clientWidth/2;let b=-1,m=px;list.forEach((o,i)=>{const d=abs(o.getWorldPosition(new T.Vector3()).project(cam).x-nx)*w;if(d<m){m=d;b=i}});return b},
  plane(e,n,d){ray.setFromCamera(c.ndc(e),cam);const q=new T.Vector3();return ray.ray.intersectPlane(new T.Plane(new T.Vector3(...n),-d),q)?q:null},
  look(o,s=1){cur=o;from={p:cam.position.clone(),q:cam.quaternion.clone()};to=goal(o);t=0;secs=s},tick:null,down:null,move:null,up:null};
 let on=false,pid=null;/* 拖曳和按住的遊戲只認第一根手指，第二根碰到不會打斷 */el.onpointerdown=e=>{if(e.target.tagName==='BUTTON'||!c.ready)return;if(c.hold){c.go();return}if(on&&(c.move||c.up)&&e.pointerId!==pid&&el.hasPointerCapture(pid))return;on=true;pid=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch{}c.down&&c.down(e)};el.onpointermove=e=>{if(on){if(e.pointerId===pid&&c.move)c.move(e)}else c.hover&&c.hover(e)};el.onpointerup=el.onpointercancel=e=>{if(on&&e.pointerId===pid){on=false;c.up&&c.up(e)}};
 H.cam={t:0,apply(dt){if(window.LakeQuick)dt*=5*window.LakeQuick;if(!back&&cam.aspect!==asp){asp=cam.aspect;from={p:cam.position.clone(),q:cam.quaternion.clone()};to=goal(cur);t=0;secs=.4}t=min(1,t+dt/secs);if(c.hold)dt=0;const d0=dt;if(c.stop>0&&!back){c.stop-=dt;dt*=.06}T0+=dt;const w=ease(t);if(o.cut){const nr=!back&&t>=1?max(.15,to.d-o.cut):.15;if(abs(cam.near-nr)>.01){cam.near=nr;cam.updateProjectionMatrix()}}cam.position.lerpVectors(from.p,to.p,w);cam.quaternion.copy(from.q).slerp(to.q,w);if(!back){close_();cam.position.add(c.jolt(d0))}/* 名字標籤是用鏡頭算位置的：先更新，不然會用到走路那個鏡頭，標籤全跑到畫面外 */cam.updateMatrixWorld(true);if(!back&&c.tick)try{c.tick(dt,T0)}catch(e){console.error(e);c.tick=null}}};
 c.close=async(keep)=>{close_(true);drop(kill);c.tick=null;H.brush=null;el.onpointerdown=el.onpointermove=el.onpointerup=el.onpointercancel=null;el.hidden=true;el.innerHTML='';el.className='';if(!keep)things.forEach(m=>c.drop(m));back=true;from={p:cam.position.clone(),q:cam.quaternion.clone()};to={p:p0,q:q0};t=0;secs=1;if(from.p.distanceTo(p0)>18)await env.fade(()=>{t=1},350);const s=performance.now();while(t<1&&performance.now()-s<2500)await wait(30);H.cam=null;document.body.classList.remove('lkpaint');if(isRun(id))H.lock=false};
 if(from.p.distanceTo(to.p)>18)await env.fade(()=>{t=1},350);while(t<1&&isRun(id))await wait(30);return c}
/* 第一次玩：中間放一張紙，兩句話說清楚，點一下才開始。看過就不再出現 */
const HOW=(()=>{try{return JSON.parse(localStorage.getItem('yunhu.how'))||{}}catch{return {}}})();
const howTo=(c,w)=>{if(!w||HOW[w[0]]||window.LakeQuick){c.begun=Promise.resolve();return}c.hold=true;const d=document.createElement('div');d.className='how';const add_=(t,s)=>{const e=document.createElement('div');e.className=t;e.textContent=s;d.append(e)};add_('t',w[0]);w.slice(1).forEach(s=>add_('l',s));add_('go','點一下開始');c.el.append(d);c.begun=new Promise(r=>{c.go=()=>{if(!c.hold)return;c.hold=false;d.remove();HOW[w[0]]=1;try{localStorage.setItem('yunhu.how',JSON.stringify(HOW))}catch{}G.tok(420);r()}})};
const play=async(id,o,body)=>{const c=await stage(id,o);howTo(c,o.how);let v=false;try{alive(id);await body(c);if(H.brush&&H.brush.auto){const a=H.brush.auto;H.brush.auto=(...q)=>{c.go&&c.go();return a(...q)}}v=await c.over}finally{await c.close(o.keep)}alive(id);return v===null?false:v};
const glow=(col='#ffd98a',s=1)=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,col);q.addColorStop(.35,col+'88');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(0,0,64,64);const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.scale.setScalar(s);return m};
const ringAt=(c,x,y,z,col='#ffe3a0',r=.3,flat=true)=>{const m=mk(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));m.castShadow=false;if(flat)m.rotation.x=-PI/2;c.add(m,x,y,z);let k=0,l=performance.now();const s=()=>{const n=performance.now();k=min(1,k+min(.1,(n-l)/1000)*2.7);l=n;m.scale.setScalar(r*(.4+k*1.5));m.material.opacity=.9*(1-k);if(k<1&&m.parent)requestAnimationFrame(s);else c.drop(m)};s()};
/* ================= 一二三木頭人：三個地方，一次比一次遠、一次比一次難 ================= */
/* 第一回合照順序數；第二回合他會偷偷早一點回頭；第三回合連頭都不能轉，他還會騙你 */
const LANES=[{S:[-20.4,52.4],K:[-21.8,64.2],say:'他數「一二三」的時候往前走，他一回頭就不要動！'},{S:[-24,56],K:[-13.5,42.5],say:'小盞：「換大圈一點！這次我會偷偷早一點回頭！」'},{S:[-9,39.5],K:[-31.5,41],say:'小盞：「最後一次！這次連頭都不可以轉！」'}];
const TRICK=['「你後面有一隻熊貓！」','「你的鞋帶掉了！」','「看！天上有一條魚！」','「你頭上有一隻蝴蝶！不要動喔……你動了嗎？」','「啊！爺爺叫你！」','「那邊有人在發糖果！」'];
async function statue(id,k){const S=env.S;let hurt=S.part.stN||0;for(let r=S.part.st||0;r<3;r++){hurt+=await lane(id,k,r);S.part.st=r+1;S.part.stN=hurt;env.save();if(r<2){k.G.userData.hop=1.4;G.good();say(['小盞：「你走過來了！再一次！再一次！」','小盞：「你好厲害！我要認真了！」'][r],2400);H.nojump=1;H.goalText='下一回合馬上開始';/* 兩回合中間也算在玩：不能跟人聊天，不然小盞會跑過來 */k.follow=false;H.brush={auto(){}};try{await wait(window.LakeQuick?40:2300);alive(id)}finally{H.brush=null}}}return hurt>=3?'moved':'won'}
async function lane(id,k,r){k.follow=false;const L0=LANES[r],K0=snap(...L0.K),S0=snap(...L0.S),best=hypot(S0[0]-K0[0],S0[1]-K0[1]);
 const face=atan2(S0[0]-K0[0],S0[1]-K0[1]);await env.fade(()=>{[k.x,k.z]=K0;k.y=undefined;k.face=face+PI;k.G.rotation.y=k.face;X.put(S0[0],S0[1],K0[0],K0[1])},450);alive(id);H.nojump=1;H.goal=K0;const txt=(r?'第 '+(r+1)+' / 3 回合　':'')+(r===2?'他回頭的時候，連頭都不要轉':'他數「一二三」就往前走，他一回頭就不要動');H.goalText=txt;let auto=false,caught=0;H.brush={auto(){auto=true}};
 const ok=()=>{alive(id);if(hypot(X.x-K0[0],X.z-K0[1])>best+9){say('走太遠了，遊戲先停在這裡。',3200);throw env.ABORT}},rest=async(ms,f)=>{const e=performance.now()+ms;while(performance.now()<e){ok();if(f&&f())return true;await wait(40)}return false},won=()=>hypot(X.x-K0[0],X.z-K0[1])<2.1;const step=()=>{if(auto){const d=hypot(K0[0]-X.x,K0[1]-X.z),q=X.near(X.x+(K0[0]-X.x)/d*.8,X.z+(K0[1]-X.z)/d*.8,1.5);if(q)X.put(q[0],q[1],K0[0],K0[1])}return won()};
 /* 說明的時候還不能走，看得到他摀住眼睛才開始。走慢一點，才有得玩 */
 H.lock=true;document.body.classList.add('lkfreeze');k.face=face;k.G.userData.wave=1.6;say(L0.say,3600);await wait(window.LakeQuick?60:2600);alive(id);H.lock=false;H.slow=.45;let looks=0,tr=floor(random()*6);const far=()=>hypot(X.x-K0[0],X.z-K0[1]),near0=()=>!looks&&far()<3.6;
 const HOLD=['「……沒有動。」','「……你是不是石頭？」','（他盯著你看了好久。）','「哼，明明有聽到腳步聲。」'];
 const COUNT=r===0?[[['一……',560],['二……',620],['三……',560]],[['一二三',620]],[['一……',760],['二……',760],['三……',820],['四……咦，三後面是什麼？',900]]]:[];
 const more=()=>{const f=r===1?1:.82,t=()=>(300+random()*380)*f,q=random();if(r===0)return ['一……','二……','三……'].map(s=>[s,330+random()*420]);if(q<.30)return [['一……',t()],['二……',t()*.7]];/* 還沒數到三就回頭 */if(q<.42)return [['一……',t()*.8]];if(q<.56)return [['一……',t()],['一點五……',t()],['二……',t()],['三……',t()]];if(q<.68)return [['一……',t()+500],['二……',t()+500],['三……',t()+300]];return [['一……',t()],['二……',t()],['三……',t()]]};
 try{while(true){k.face=face+PI;k.G.userData.cover=9;let w=false;const seq=COUNT[looks]||more();for(const [i,[s,ms]] of seq.entries()){say('小盞：「'+s+'」',max(900,ms));G.tone(294+i*37,.22,'triangle',.08);if(await rest(ms,()=>step()&&looks||near0())){w=won()&&looks;break}}if(w)return caught;say('「木頭人！！」',1100);G.tone(587,.2,'square',.05);G.buzz(35);k.G.userData.cover=0;k.face=face;k.G.rotation.y=face-.4;looks++;await rest(r?340:420);const a=[X.x,X.z,X.yaw],h=r===0?900+random()*900:r===1?1300+random()*1300:2300+random()*1700,mv_=()=>hypot(X.x-a[0],X.z-a[1])>.07||r===2&&!auto&&abs(atan2(sin(X.yaw-a[2]),cos(X.yaw-a[2])))>.07;let moved=await rest(h*.45,mv_);if(!moved&&!won()){if(far()<4.2){k.G.userData.shy=1.4;G.tone(784,.2,'triangle',.06);say('「你、你好近！」',1300)}else if(r===2){k.G.userData.wave=1;G.tone(740,.16,'triangle',.06);say('小盞：'+TRICK[tr++%6],1900)}else{G.tone(660,.2,'triangle',.06);say(HOLD[(looks-1)%4],1300)}moved=await rest(r===2?h*.55+500:r===1?1100:950,mv_)}if(won()&&!moved)return caught;
   if(moved){caught++;G.bad();k.G.userData.hop=1.2;const turn=r===2&&hypot(X.x-a[0],X.z-a[1])<=.07;say(turn?['「你轉頭了！被我騙到了！」','「又轉頭！哪裡有什麼東西！」'][(caught-1)%2]:['「你動了！我看到了！！」','「又動了！你是不是在跳舞！」','「你真的會動耶！！！」'][(caught-1)%3],1500);await rest(1300);/* 被看到：往後退幾步，沒有輸，再走一次就好 */const d=far(),b=min(best,d+best*.28),q=X.near(K0[0]+(X.x-K0[0])/d*b,K0[1]+(X.z-K0[1])/d*b,2);if(q&&d<best-1){await env.fade(()=>X.put(q[0],q[1],K0[0],K0[1]),220);alive(id);say('小盞：「動了要退後喔！」',1500)}H.goal=K0;H.goalText=txt;H.nojump=1;H.slow=.45;H.brush={auto(){auto=true}};await rest(700)}}}finally{document.body.classList.remove('lkfreeze');H.slow=1;H.brush=null;H.nojump=0;H.goal=H.goalText=null;k.G.userData.cover=0;k.follow=true;k.face=face}}
/* ================= 雲邊茶亭的杯子和茶具 ================= */
const cupMesh=()=>{const g=new T.Group(),m=M('#b9d8ca',{roughness:.16,side:T.DoubleSide});g.add(lathe([[.001,0],[.045,0],[.05,.012],[.042,.022],[.07,.05],[.098,.10],[.108,.142],[.102,.143],[.09,.10],[.062,.056],[.001,.04]],m));const w=mk(new T.CircleGeometry(1,36),M('#b9772c',{roughness:.05,transparent:true,opacity:.92}));w.rotation.x=-PI/2;w.castShadow=false;g.add(w);g.userData={w,fill(l){const y=.046+.09*l,r=y<.10?.062+(y-.056)/.044*.028:.09+(y-.10)/.043*.012;w.position.y=y;w.scale.setScalar(max(.001,l<=0?.001:r-.002))}};g.userData.fill(0);return g};
const kettle=(c='#a5563c')=>{const g=new T.Group(),m=M(c,{roughness:.42});g.add(lathe([[.001,0],[.07,0],[.125,.05],[.13,.10],[.09,.155],[.055,.165],[.05,.18],[.02,.19],[.016,.205],[.022,.222],[.001,.235]],m));const s=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.10,.07,0),new T.Vector3(.17,.10,0),new T.Vector3(.205,.165,0)]),14,.017,10),m);g.add(s);const h=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.10,.13,0),new T.Vector3(-.19,.15,0),new T.Vector3(-.18,.06,0),new T.Vector3(-.115,.045,0)]),18,.012,8),m);g.add(h);g.traverse(o=>o.castShadow=true);return g};
const TABLE=[59,15.905,-65.95];
/* 茶壺倒出來的水（主委 12/28 20:20「那個茶壺的水太醜了 怎麼會是圓柱體」）：從壺嘴彎彎地流下來，越往下越細，表面會抖；開始和停下都有頭有尾；落到杯子裡濺小水珠。
   每一格呼叫 step(dt, 有沒有在倒, 壺嘴, 落點)。回傳水頭到了沒 */
const stream=(c,color='#d79a4a')=>{const N=26,R=9,g=new T.BufferGeometry(),P=new Float32Array((N+1)*R*3),I=[];for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R;I.push(a,a+R,b,b,a+R,b+R)}g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setIndex(I);const mt=new T.MeshStandardMaterial({roughness:.04,transparent:true,opacity:.80,emissiveIntensity:.42,side:T.DoubleSide}),tint=q=>{mt.color.copy(q).convertSRGBToLinear();mt.emissive.copy(mt.color)},m=new T.Mesh(g,mt);m.frustumCulled=false;m.castShadow=false;m.visible=false;c.add(m,0,0,0);tint(new T.Color(color));
 const dg=new T.SphereGeometry(1,8,6),dr=Array.from({length:9},()=>{const o=new T.Mesh(dg,mt);o.visible=false;o.castShadow=false;o.userData={t:9,v:[0,0,0]};c.add(o,0,-9,0);return o});let head=0,tail=0,t=0,sp=0,k=0;const A=new T.Vector3(),B=new T.Vector3();
 const sm=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};return {m,get on(){return head>=1&&tail===0},color:tint,step(dt,flow,from,to){t+=dt;if(flow){if(tail>0){head=tail=0}head=min(1,head+dt/.15);A.copy(from);B.copy(to)}else if(head>0){head=1;tail+=dt/.15;if(tail>=1)head=tail=0}m.visible=head>0;
  if(head>0){const H=A.y-B.y,at=u=>[A.x+(B.x-A.x)*(1-(1-u)*(1-u)*.55-.45*(1-u)),A.y-H*(.16*u+.84*u*u)];for(let i=0;i<=N;i++){const u=tail+(head-tail)*i/N,p=at(u),q=at(min(1.02,u+.02)),dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,cap=sm((head-u)/.10+(head>=1&&u>.9?1:0))*sm(tail>0?(u-tail)/.2:1),r=.0118*(1-.46*Math.sqrt(u))*(1+.20*u*sin(u*17-t*34)+.09*u*sin(u*41-t*61))*max(.02,cap);for(let j=0;j<R;j++){const a=j/R*PI*2,s=cos(a)*r,z=sin(a)*r*1.05,o=(i*R+j)*3;P[o]=p[0]+nx*s+.0022*u*sin(u*9-t*21);P[o+1]=p[1]+ny*s;P[o+2]=A.z+(B.z-A.z)*u+z}}g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
  if(head>=1&&tail===0){sp-=dt;if(sp<0){sp=.045+random()*.05;const o=dr[k++%dr.length],a=random()*6.28,v=.10+random()*.16;o.visible=true;o.position.set(B.x,B.y+.004,B.z);o.userData={t:0,v:[cos(a)*v,.28+random()*.26,sin(a)*v],y:B.y};o.scale.setScalar(.0022+random()*.0026)}}
  for(const o of dr){const u=o.userData;if(!o.visible)continue;u.t+=dt;u.v[1]-=2.6*dt;o.position.x+=u.v[0]*dt;o.position.y+=u.v[1]*dt;o.position.z+=u.v[2]*dt;if(o.position.y<u.y||u.t>.5)o.visible=false}return head>=1&&tail===0}}};
/* 壺嘴在哪裡（茶壺歪著也對） */const spout=(pot,v)=>{pot.updateMatrixWorld(true);return pot.localToWorld(v.set(.196,.150,0))};
/* 杯子上的線：裡面一圈、外面一圈，從上面、旁邊都看得到 */const mark=(l,color)=>{const y=.046+.09*l,g=new T.Group(),r=y<.10?.062+(y-.056)/.044*.028:.09+(y-.10)/.043*.012,R=y<.05?.042+(y-.022)/.028*.028:y<.10?.07+(y-.05)/.05*.028:.098+(y-.10)/.042*.010,mt=new T.MeshBasicMaterial({color,transparent:true});for(const [q,w] of [[r,.0042],[R+.001,.0034]]){const o=mk(new T.TorusGeometry(q,w,8,48),mt);o.rotation.x=PI/2;o.position.y=y;o.castShadow=false;g.add(o)}g.userData.mt=mt;return g};
/* 爺爺的藏杯遊戲。玩偶跟著杯子走，停下來才可以掀蓋。 */
const CUP_SECS=[.59,.47,.37,.32,.28];
// 茶亭的桌面是圓的。六、七杯時一起縮小碗、間距和前後移動幅度，保留桌邊的空間。
function cupLayout(won){
 const n=3+clamp(won|0,0,CUP_SECS.length-1),gap=min(.282,1.24/(n-1));
 return {n,gap,scale:gap/.282}
}
async function cups(id,k){
 const S=env.S,[tx,y,tz]=TABLE,x=tx+.087,z=tz+.205,rounds=CUP_SECS.length;
 let ph=clamp(S.part.cup|0,0,rounds),layout=cupLayout(ph);
 const view=()=>({c:[x,y+.135*layout.scale,z],R:.33+.052*min(2,ph),dir:[0,1,.88],
  // 玩偶探頭比杯緣更靠近鏡頭。依視角留出兩邊的髮髻，轉動手機後也會重算。
  get w(){const cam=X.camera;return .48+.154*min(2,ph)+.12*clamp((tan(cam.fov*PI/360)*cam.aspect-.35)/.5)},
  how:['杯裡的小盞','記住小盞玩偶藏在哪一杯，跟著它看。','杯子停下來後，點一下把它找出來。','一共五回，從三杯到七杯，越換越快！']});
 return play(id,view(),async c=>{
  if(k){k.follow=false;k.x=x;k.z=tz-1.95;k.y=undefined;k.face=0}
  // 用小盞原有的雙髮髻造型做大頭玩偶。把臉朝向鏡頭，直式也能看清楚。
  const doll=F.person(F.LOOK.xiaozhan),face=doll.userData.H;
  face.scale.setScalar(1.24);face.rotation.x=-.72;doll.name='小盞玩偶';
  const jade=M('#5da79d',{roughness:.24,side:T.DoubleSide}),gold=M('#d59b45',{metalness:.23,roughness:.29});
  const glaze=M('#fff3d8',{roughness:.21,side:T.DoubleSide});
  const rim=(p,r,h,w)=>{const o=mk(new T.TorusGeometry(r,w,8,44),gold,0,h);o.rotation.x=PI/2;p.add(o)};
  // 一樣的青瓷蓋碗，不留能辨識正解的記號。
  const bowl=new T.Group(),cap=new T.Group();
  bowl.add(lathe([[.001,0],[.058,0],[.06,.018],[.048,.026],[.092,.061],[.112,.12],[.118,.15],[.113,.151],[.1,.105],[.067,.06],[.001,.044]],glaze));
  rim(bowl,.116,.152,.004);rim(bowl,.06,.012,.003);
  cap.add(lathe([[.001,0],[.111,0],[.117,.006],[.086,.019],[.05,.031],[.001,.034]],jade));
  rim(cap,.113,.007,.003);rim(cap,.079,.022,.002);rim(cap,.108,-.002,.002);
  cap.add(mk(new T.CylinderGeometry(.023,.011,.023,24),gold,0,.043));
  cap.add(mk(new T.SphereGeometry(.021,20,12),glaze,0,.055));
  // 杯底的淡影也會隨杯子交錯，行動裝置關閉陰影時仍看得出前後。
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const ctx=cv.getContext('2d'),shade=ctx.createRadialGradient(32,32,9,32,32,32);
  shade.addColorStop(0,'#351607a8');shade.addColorStop(1,'#35160700');ctx.fillStyle=shade;ctx.fillRect(0,0,64,64);
  const soft=mk(new T.PlaneGeometry(.266,.266),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}),0,.001);
  soft.rotation.x=-PI/2;soft.castShadow=false;soft.raycast=()=>{};bowl.add(soft);
  const cu=[],pool=[];
  const makeCup=()=>{
   const g=bowl.clone(),lid=cap.clone();
   g.add(lid);g.userData={lid,top:.115};pool.push(g);return c.add(g,x,y,z);
  };
  const lift=(g,q)=>{
   const a=2.72*q,l=g.userData.lid;
   l.rotation.x=-a;l.position.set(0,.152+.116*sin(a),.116*(cos(a)-1));
  };
  const peek=q=>{
   doll.visible=q>0;doll.position.y=.046+.019*q;
   doll.rotation.y=atan2(x-doll.parent.position.x,c.cam.position.z-z);
   doll.scale.setScalar(.076+.178*q);face.rotation.z=.09*sin(c.t*5);
  };
  const at=i=>x+(i-(cu.length-1)/2)*layout.gap;
  const line=()=>cu.forEach((g,i)=>g.position.set(at(i),y,z));
  const answer=()=>cu.indexOf(doll.parent);
  let phase='',time=0,step=0,swaps=[],choice=-1,closed=false,hammer;
  const set=(s,msg)=>{phase=s;time=0;c.hint('第 '+(ph+1)+' / '+rounds+' 回　'+msg)};
  // 每一步交換相鄰的兩杯。第二回起也會同時交換兩組，軌跡各自留在自己的區間內。
  const plan=()=>{
   const moves=[],count=5+2*ph,n=cu.length;
   let pos=answer(),hits=0;
   for(let j=0;j<count;j++){
    const must=hits<ph+2&&count-j<=ph+2-hits;
    const options=[];
    for(let i=0;i<n-1;i++){
     if(must&&i!==pos&&i+1!==pos)continue;
     if(i===moves[j-1]?.[0].i&&!must)continue;
     options.push(i)
    }
    const take=a=>a[floor(random()*a.length)],i=take(options);
    const pair=a=>({i:a,dir:random()<.5?-1:1}),move=[pair(i)];
    const other=options.filter(a=>abs(a-i)>1);
    if(other.length&&random()<ph*.38)move.push(pair(take(other)));
    for(const {i:a} of move)if(pos===a||pos===a+1){pos=2*a+1-pos;hits++}
    moves.push(move);
   }
   return moves
  };
  const begin=()=>{
   choice=-1;step=0;
   while(pool.length<layout.n)makeCup();
   cu.splice(0,cu.length,...pool);line();
   for(const g of cu){g.visible=true;g.scale.setScalar(layout.scale);g.userData.top=.115*layout.scale;lift(g,1)}
   cu[floor(random()*cu.length)].add(doll);peek(1);
   swaps=plan();set('show','記住小盞在哪一杯')
  };
  const unlock=()=>{
   phase='hammer';time=0;G.tok(150);c.thump(.55);
   pool.forEach(g=>g.visible=false);
   hammer=new T.Group();const wood=M('#7a4a2b'),head=mk(new T.CylinderGeometry(.045,.045,.15,20),wood);head.rotation.z=PI/2;hammer.add(head);
   const stem=mk(new T.CylinderGeometry(.012,.014,.42,10),wood,0,-.02,.22);stem.rotation.x=PI/2;hammer.add(stem,glow('#ffe2a0',.6));
   c.add(hammer,x,y+.05,z);if(k)k.G.userData.hop=1;
   c.hint('桌子「喀」一聲，跳出一根鐘槌！')
  };
  const select=i=>{
   if(closed||phase!=='pick'||c.hold||!c.ready||i<0||i>=cu.length)return;
   choice=i;const ok=i===answer();
   if(ok){
    S.part.cup=ph+1;delete S.part.cupOrder;env.save();
    G.good();if(k)k.G.userData.hop=.6
   }else G.bad();
   set('reveal',ok?'找到小盞了！':'這杯是空的，再試這一回！')
  };
  c.down=e=>{
   if(phase!=='pick')return;
   c.cam.updateMatrixWorld(true);cu.forEach(g=>g.updateMatrixWorld(true));
   const h=c.hit(e,cu);
   select(h?h.i:c.near(e,cu,min(75,c.el.clientWidth/(2*cu.length))))
  };
  const key=e=>{
   if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||c.hold||!/^([1-7])$/.test(e.key))return;
   e.preventDefault();e.stopImmediatePropagation();select(+e.key-1)
  };
  addEventListener('keydown',key,true);
  c.over.then(()=>{
   closed=true;removeEventListener('keydown',key,true);
   for(const root of [bowl,cap,doll,hammer])root?.traverse(o=>{
    o.geometry?.dispose();
    // 玩偶的材質由人物系統共用。
    if(root!==doll&&o.material){o.material.map?.dispose();o.material.dispose()}
   })
  });
  c.tick=dt=>{
   if(closed||!c.ready||c.hold||!dt)return;
   // 慢幀也保留每次交錯的中間畫面；翻轉手機時則等鏡頭重新就定位。
   time+=window.LakeQuick?dt:min(.06,dt);
   if(phase==='show'){
    peek(1);if(time>=1.85)set('hide','盯緊這一杯！')
   }else if(phase==='hide'){
    peek(1-ease(clamp(time/.36)));
    for(const g of cu)lift(g,1-ease(clamp((time-.21)/.37)));
    if(time>=.72){G.tok(350);set('shuffle','跟著杯子看')}
   }else if(phase==='shuffle'){
    const u=clamp(time/CUP_SECS[ph]),a=PI*ease(u);
    for(const {i,dir} of swaps[step]){
     const mid=at(i)+layout.gap/2,d=layout.gap*.5*cos(a),arc=.185*layout.scale*dir*sin(a);
     cu[i].position.set(mid-d,y,z+arc);cu[i+1].position.set(mid+d,y,z-arc)
    }
    if(u>=1){
     for(const {i} of swaps[step])[cu[i],cu[i+1]]=[cu[i+1],cu[i]];
     line();time=0;step++;G.tok(300);
     if(step===swaps.length)set('pick','小盞在哪裡？點一杯')
    }
   }else if(phase==='reveal'){
    const right=answer(),ok=choice===right,t=time-(ok?0:.48);
    lift(cu[choice],ease(clamp(time/.38)));
    lift(cu[right],ease(clamp(t/.38)));
    peek(ease(clamp((t-.22)/.32)));
    if(t>=1.55){
     if(ok&&++ph===rounds){unlock();return}
     if(ok){layout=cupLayout(ph);c.look(view(),.45)}
     begin()
    }
   }else if(phase==='hammer'){
    const q=min(1,time*1.6);hammer.position.y=y+.05+.30*sin(q*PI*.9)*(1-q*.4);hammer.rotation.y=q*5;
    if(time>=1.9)c.finish(true)
   }
  };
  if(ph===rounds)unlock();else begin();
  H.brush={cu,TABLE,get st(){return {ph,phase,answer:answer(),step}},
   auto:async()=>{while(!closed&&!hammer){if(phase==='pick')select(answer());await wait(60)}}};
 })
}
/* ================= 轉經輪：現場真的七個，用中間四個 ================= */
async function wheels(id,goal,k){const rot=X.scene.userData.rotors,all=['松','月','泉','石'],use=[2,3,4,5],zz=use.map(i=>-41+(i-3)*1.238),off=[];
 return play(id,{c:[73.5,12.55,(zz[0]+zz[3])/2],R:2.35,w:2.65,dir:[-1,.02,0],hint:'左右滑，轉動經輪。照石碑的順序：從左到右',how:['轉經輪','手指左右撥，把要的字轉到前面。','照石碑的順序，從左邊排到右邊。']},async c=>{const st=[1,2,3,1],v=[1,2,3,1],tx=ch=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');/* 字後面墊一塊深紅色的牌子，花紋上才看得清楚 */const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};rr(9,9,110,110,18);g.fillStyle='rgba(72,20,14,.94)';g.fill();g.lineWidth=5;g.strokeStyle='#e8c06a';g.stroke();g.font='700 84px "Noto Serif TC",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff4cf';g.fillText(ch,64,68);const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return t},maps=all.map(tx);
  const drums=zz.map((z,i)=>{const g=new T.Group();for(let q=0;q<4;q++){const p=mk(new T.CylinderGeometry(.60,.60,.62,14,1,true,-.52,1.04),new T.MeshBasicMaterial({map:maps[q],transparent:true,depthWrite:false,side:T.FrontSide}));p.rotation.y=-PI/2-q*PI/2;p.castShadow=false;g.add(p)}c.add(g,74,12.58,z);return g});
  const nameAt=i=>all[((st[i]%4)+4)%4];const fix=()=>{const good=drums.map((_,i)=>nameAt(i)===goal[i]);return good};let done=false,drag=-1,x0=0,s0=0,vel=0;
  const settle=(i,q=v[i])=>{const t=Math.round(q);if(t!==st[i]){const d=t-st[i];st[i]=t;if(i<3){st[i+1]+=d;tg[i+1]=st[i+1];if(!c.link){c.link=1;c.mid('小盞：「咦？旁邊那個也跟著轉了！」',2000)}}}tg[i]=st[i];G.tok(180+i*40);const g=fix();if(g[i]){c.thump(.5);G.tone([392,440,523,587][i],.9,'sine',.12);c.mid(nameAt(i)+'　對了',900)}if(g.every(q=>q)&&!done){done=true;setTimeout(fin,60)}};const tg=[...st];
  /* 第二段：四個輪子都要轉得夠快，一起撐五秒。
     主委 12/29 01:15「要說明一下同時轉動四個經輪子 滑鼠轉動要優化 畫過去就可以轉 不然滑鼠要一個一個點很難」：
     手指或滑鼠畫過哪個輪子，哪個就轉，一筆可以畫過四個；滑鼠連按都不用按。往左往右都可以 */const spin=async()=>{if(!c.autoSpin){howTo(c,['四個經輪一起轉','手指或滑鼠左右來回畫，畫過去的經輪就會轉。往左往右都可以。','四盞燈都亮著，撐五秒就完成。燈暗了，就再畫過去！']);await c.begun}return new Promise(res=>{const w=[0,0,0,0],go=[0,0,0,0];let hold=0,tt=0,n0=-1,rk=0,lx=null,lt=0,in_=-1,tip=0,over_=false;const old=c.tick,tell=()=>{const n=floor(hold+.001);if(n!==n0){n0=n;c.hint('左右來回畫過四個經輪，讓四盞燈都亮著　'+'●'.repeat(min(5,n))+'○'.repeat(max(0,5-n)))}};tell();
   const v3=new T.Vector3(),xs=()=>drums.map(d=>(d.getWorldPosition(v3).project(c.cam).x*.5+.5)*c.el.clientWidth),
    sweep=e=>{const n=performance.now(),x=e.clientX-c.el.getBoundingClientRect().left,x0=lx;lx=x;const gap=n-lt;lt=n;if(x0===null||gap>400||x===x0)return;const P=xs(),hw=abs(P[1]-P[0])/2,a=min(x0,x),b=max(x0,x);let now_=-1;for(let i=0;i<4;i++){const q=max(0,min(b,P[i]+hw)-max(a,P[i]-hw))/(hw*2);if(q>0){w[i]=min(1,w[i]+q*.72);go[i]=Math.sign(x-x0)}if(abs(x-P[i])<=hw)now_=i}if(now_>=0&&now_!==in_){G.tok(210+now_*40);G.buzz(6)}in_=now_};
   c.down=e=>{lx=null;sweep(e)};c.move=c.hover=sweep;c.up=()=>{lx=null;in_=-1};H.brush.spin=w;
   c.tick=(dt,t)=>{tt+=dt;const dec=(tt>60?.065:tt>30?.11:.165);let all=true;for(let i=0;i<4;i++){w[i]=max(0,w[i]-dt*dec*(.6+.8*w[i]));if(c.autoSpin)w[i]=1;const fast=w[i]>.42;all=all&&fast;v[i]+=(go[i]||1)*w[i]*dt*6.5;drums[i].rotation.y=v[i]*PI/2;if(rot){rot[use[i]].phase=base[i]+v[i]*PI/2;rot[use[i]].turn=1}drums[i].children.forEach((p,q)=>{p.visible=Math.cos((v[i]-q)*PI/2)>.28;p.material.color.set(fast?'#ffffff':'#cdbfa6');p.material.opacity=(fast?1:.9)*(1-.35*w[i])});lamps[i].material.opacity=.10+.85*min(1,w[i]/.42);lamps[i].scale.setScalar(.42+.26*min(1,w[i]/.42)+(fast?.04*sin(t*9+i):0));if(fast&&random()<dt*4)G.tone([392,440,523,587][i],.18,'sine',.03)}
    if(all){hold+=dt;const n=floor(hold);if(n>rk){rk=n;G.bell(147+n*14,.07);G.buzz(12)}}else{hold=max(0,hold-dt*.8);rk=min(rk,floor(hold))}tell();/* 哪一個慢下來了，小盞會說 */tip+=dt;if(tip>5&&!all&&w.some(q=>q>.42)){tip=0;const i=w.indexOf(min(...w));c.mid('小盞：「'+['最左邊','左邊第二個','右邊第二個','最右邊'][i]+'慢下來了！」',1500)}if(hold>=5&&!over_){over_=true;c.down=c.move=c.up=c.hover=null;c.tick=(dt,t)=>{for(let i=0;i<4;i++){v[i]+=(go[i]||1)*dt*6.5;drums[i].rotation.y=v[i]*PI/2}};res(old)}}})};
  const fin=async()=>{c.down=c.move=c.up=null;c.thump(1);c.hint('字都對了！');for(const i of [0,1,2,3])G.tone([392,440,523,587][i],1.2,'sine',.1,i*.13);const T1=c.tick;await wait(window.LakeQuick?30:1500);c.mid('小盞：「一起轉！四個都要轉！」',1800);if(!drums[0].parent)return;const o1=await spin();if(!drums[0].parent)return;v.forEach((q,i)=>{v[i]=st[i]=tg[i]=Math.round(q)});c.tick=T1;c.thump(1);c.hint('四個經輪一起轉起來了！');G.bell(147,.16);for(const i of [0,1,2,3])G.tone([392,440,523,587][i],1.2,'sine',.1,i*.13);let q=0;const old=c.tick;const lamp=oilLamp();lamp.scale.setScalar(1.7);lamp.visible=false;c.add(lamp,73.2,12.1,zz[3]);c.tick=(dt,t)=>{q+=dt;const a=q<2?q*q*2.2:0;zz.forEach((z,i)=>{const r=rot&&rot[use[i]];if(r){r.phase+=dt*(3.2*sin(min(1,q/2.4)*PI));r.turn=1}drums[i].children.forEach(p=>p.material.opacity=max(0,1-q*.9))});if(q>1.5){lamp.visible=true;const f=min(1,(q-1.5)/.55);lamp.position.y=12.1-(12.1-11.12)*f*f+(f>=1?.12*abs(sin((q-2.05)*9))*Math.exp(-(q-2.05)*4):0);lamp.rotation.z=(1-f)*1.4}};await wait(2150);G.tok(520);hiss(.2,2500,.05);c.hint('最後一個經輪裡，掉出一盞油燈！');await wait(1700);c.finish(true)};
  /* 只看左右，拇指放在輪子下面撥也可以。輪面跟著手指走，每過一格「喀」一下；輕輕一撥就轉一格 */let lt=0,rk=0;c.down=e=>{drag=c.nearX(e,drums,c.el.clientWidth*.13);x0=e.clientX;s0=drag>=0?v[drag]:0;vel=0;lt=performance.now();rk=drag>=0?Math.round(s0):0};c.move=e=>{if(drag<0)return;const q=clamp(s0+(e.clientX-x0)/c.el.clientWidth*c.span/.942,st[drag]-2,st[drag]+2),n=performance.now();vel=vel*.4+.6*(q-v[drag])/max(.008,(n-lt)/1000);lt=n;v[drag]=q;if(drag<3)v[drag+1]=st[drag+1]+(q-st[drag]);const m=Math.round(q);if(m!==rk){rk=m;G.tok(150+drag*30)}};c.up=()=>{if(drag<0)return;const i=drag,q=v[i];drag=-1;settle(i,clamp(abs(vel)>1.4&&performance.now()-lt<90?(vel>0?Math.ceil(q-.12):Math.floor(q+.12)):q,st[i]-2,st[i]+2))};
  const base=rot?use.map(i=>rot[i].phase):null;let tip=0;/* 對了的輪子，下面那盞燈會亮 */const lamps=zz.map(z=>{const q=glow('#ffcf6a',.42);q.material.opacity=.1;c.add(q,73.2,11.62,z);return q});c.tick=(dt)=>{for(let i=0;i<4;i++){if(i!==drag&&!(drag>=0&&i===drag+1))v[i]+=(tg[i]-v[i])*min(1,dt*9);drums[i].rotation.y=v[i]*PI/2;if(rot){rot[use[i]].phase=base[i]+v[i]*PI/2;rot[use[i]].turn=1}drums[i].children.forEach((p,q)=>{/* 轉到側面的字先收起來，不會露出輪子外面 */p.visible=Math.cos((v[i]-q)*PI/2)>.28;const ok=nameAt(i)===goal[i]&&abs(v[i]-tg[i])<.05;p.material.color.set(ok?'#ffffff':'#cdbfa6');p.material.opacity=ok?1:.96});const ok=nameAt(i)===goal[i]&&abs(v[i]-tg[i])<.05;lamps[i].material.opacity+=((ok?.95:.10)-lamps[i].material.opacity)*min(1,dt*7);lamps[i].scale.setScalar(ok?.62+.05*sin(c.t*5+i):.42)}tip+=dt;if(tip>22&&!done){tip=4;c.mid('小盞：「我記得！是'+goal.join('、')+'！」',2600)}};
  H.brush={auto:async man=>{c.autoSpin=!man;for(let i=0;i<4;i++){for(let n=0;n<4&&nameAt(i)!==goal[i];n++){v[i]=st[i]+1;settle(i);await wait(60)}}}}})}
const oilLamp=()=>{const g=new T.Group(),m=M('#8a5a34',{roughness:.5});g.add(lathe([[.001,0],[.05,0],[.052,.012],[.022,.03],[.022,.075],[.06,.095],[.082,.125],[.076,.128],[.05,.105],[.001,.10]],m));const f=mk(new T.SphereGeometry(.017,12,12),new T.MeshBasicMaterial({color:'#fff0b0'}),.04,.155,0);f.scale.y=2;f.castShadow=false;g.add(f);const s=glow('#ff9a3c',.38);s.position.set(.04,.16,0);g.add(s);g.userData={f,s};return g};
/* ================= 照影子：洞府的石門、三堆疊石、一盞油燈。影子合起來，猜是什麼 =================
   主委 12/28 11:33：石佛前面突然長一片石頭很怪，也看不懂為什麼在那裡。現在移到棲霞洞府，影子直接照在石門上，不用另外蓋石壁。
   三堆疊石一開始就在石門旁邊。五個剪影是主委看過圖說好的（11:46），照同一組線條畫 */
const rockM=()=>rockM.m||(rockM.m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));
function rockGeo(seed,sx,sy,sz,moss=.55,det=3){const g=new T.IcosahedronGeometry(1,det),p=g.attributes.position,C=[],v=new T.Vector3(),s=seed*7.13,A=new T.Color('#353b3d'),B=new T.Color('#5f6562'),D=new T.Color('#4a6b33'),c=new T.Color();for(const q of [A,B,D])q.convertSRGBToLinear();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=.13*sin(v.x*2.3+s)*cos(v.y*2.1+s*1.7)+.09*sin(v.z*3.7-s)*sin(v.x*3.1+s*.6)+.035*sin(v.y*9+v.x*7+s);const u=v.y;v.multiplyScalar(1+n);p.setXYZ(i,v.x*sx,v.y*sy,v.z*sz);const k=min(1,max(0,.5+n*3.2+.16*sin(v.x*17+s)*sin(v.z*15+v.y*13)));c.copy(A).lerp(B,k);const m=min(1,max(0,(u-moss+.25*sin(v.x*5+s)*cos(v.z*4.3))*3.2));c.lerp(D,m*.85);C.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.deleteAttribute('uv');return smooth(g)}
/* 相鄰的面共用法線，石頭才圓潤 */
function smooth(g){const p=g.attributes.position,q=g.attributes.color,M=new Map(),P=[],C=[],I=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(a=>a.toFixed(4)).join();let j=M.get(k);if(j===undefined){j=P.length/3;M.set(k,j);P.push(p.getX(i),p.getY(i),p.getZ(i));C.push(q.getX(i),q.getY(i),q.getZ(i))}I.push(j)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setIndex(I);o.computeVertexNormals();return o}
/* 影子是一堆完整的東西疊出來的（lakepile.js）：石頭、葉子、樹枝、碗，二、三十塊，同一個地方會疊好幾塊。
   主委 12/29 01:16「不要只有左右 上下也要 就是要找到一個對的角度 可以是很多塊 可以有重複的部位 但就是要合起來隱約看出是什麼東西」、
   01:17「我不要這種破裂 然後最後像拼圖一樣合起來 都不用思考」：所以沒有碎片、沒有接縫，不會自己合起來，靠近了也不提示。
   燈往右、往上，每一塊影子就往左、往下，離石門越遠的跑得越快。看出來了，玩家自己打字。
   畫布比影子大一圈（CX、CY＝左上角），影子跑出去也看得到 */
const CX=-300,CY=-230,CW=1600,CH=1000,CK=.5,MU=.0031;
const PATHS=()=>PATHS.p||(PATHS.p=window.LakePile.S.map(P=>{const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p}));
const drawPile=(x,i,L,G)=>{const du=(L[0]-G[0])/MU,dv=(L[1]-G[1])/MU,S=PATHS();x.fillStyle='#fff';for(const [k,px,py,a,w,h,m] of window.LakePile.P[i]){const C=cos(a)*CK,N=sin(a)*CK;x.setTransform(C*w,N*w,-N*h,C*h,(px-du*m-CX)*CK,(py+dv*m-CY)*CK);x.fill(S[k])}};
/* 五關。L＝燈放哪裡才看得出來：[左右, 多高]；ok＝打的字裡要有哪些（每一組都要中一個）；yes＝答對小盞說的 */
const LAMPS=[
 {L:[-.78,.62],ok:['壺壶'],ask:'這是什麼？',tip:'裡面會有熱熱的茶！',yes:['是我的茶壺！']},
 {L:[.28,.95],ok:['兔'],ask:'換一個了！這是什麼？',tip:'牠耳朵長長的，會跳！',yes:['耳朵好長！牠聽得到我們說話嗎？']},
 {L:[-1.12,.34],ok:['魚鱼'],ask:'這個呢？',tip:'牠住在水裡，有尾巴！',yes:['你看！牠在牆壁上游泳！']},
 {L:[.02,.80],ok:['鴨鸭'],ask:'這個是誰？',tip:'牠會呱呱叫！',yes:['這個我知道！在畫裡面有！']},
 {L:[-1.08,.52],ok:['爺爷公','盞盏孩孫孙'],more:['真的是我嗎？旁邊那個高高的是誰？','那是爺爺！旁邊那個小小的是誰？'],ask:'最後一個！這是誰？',tip:'一個高高的，一個小小的，手牽手！',yes:null}];
/* 這次打的字裡，答到哪幾個（第五關有兩個人，分兩次打也算） */const lampAns=(i,s)=>LAMPS[i].ok.map((g,k)=>[...g].some(ch=>s.includes(ch))?k:-1).filter(k=>k>=0);
/* 石門的正面。u 往右、h 往上、d 離門多遠；三堆石頭在 D 那三個距離 */
const LD=[1.5,2.1,2.7];
function lampKit(){const o=[96.80,17],nx=-1,nz=0,rx=0,rz=1,y0=X.zone.ground(94.6,17);const at=(u,h,d)=>new T.Vector3(o[0]+rx*u+nx*d,y0+h,o[1]+rz*u+nz*d);const heaps=[[-.72,LD[0]],[-.42,LD[1]],[-1.02,LD[2]]].map(([u,d])=>{const p=at(u,0,d);return [p.x,p.z]});return {o,y0,nx,nz,rx,rz,at,heaps}}
/* 三堆疊石：大的在下面，小的在上面，像有人慢慢疊起來的 */
const piles=()=>{const g=new T.Group(),K=lampKit();g.name='洞府・疊石';let sd=3;[[.27,.21,.17,.12,.075],[.24,.18,.14,.085],[.21,.15,.10,.06]].forEach((R,i)=>{const [x,z]=K.heaps[i];let y=X.zone.ground(x,z)-.05;R.forEach((r,j)=>{sd++;const ry=r*(.60+.08*sin(sd*2.3)),m=mk(rockGeo(sd,r*1.12,ry,r*(.98+.12*sin(sd)),j===R.length-1?.6:.75,j<3?3:2),rockM());m.rotation.set(.05*sin(sd*3),sd*1.9,.06*cos(sd*2));m.position.set(x+r*.16*sin(sd*2.7),y+ry,z+r*.16*cos(sd*1.9));m.castShadow=m.receiveShadow=true;g.add(m);y+=ry*1.86})});g.userData.K=K;return g};
/* 燈光和影子：一片透明的光蓋在石門上，石門本來的紋路和門環都看得到 */
const lampLight=U=>new T.Mesh(new T.PlaneGeometry(7,4.6),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcColorFactor,blendEquation:T.AddEquation,vertexShader:'varying vec2 q;void main(){q=vec2(position.x,position.y+2.15);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform vec3 L;uniform sampler2D ma;uniform float on,tm;
float sh(){float s=0.;for(int i=0;i<6;i++){float a=float(i)*2.4+tm;vec2 w=q+vec2(sin(a),cos(a))*.009;vec2 u=vec2(((w.x/3.1+.5)*1000.-(${CX}.))/${CW}.,(620.-(w.y-.16)/${MU}-(${CY}.))/${CH}.);if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.)s+=texture2D(ma,u).a;}return s/6.;}
void main(){float s=sh();vec3 r=vec3(q-L.xy*vec2(.55,1.),L.z);float f=1./(1.+.045*dot(r,r)*.9);f*=1.+.04*sin(tm*9.)+.025*sin(tm*23.);
 float e=smoothstep(3.5,2.2,abs(q.x))*smoothstep(4.4,3.0,q.y);vec3 c=mix(vec3(.17,.20,.25),vec3(.17,.20,.25)+vec3(1.12,.80,.46)*f*(1.-.93*s),e);gl_FragColor=vec4(mix(vec3(.5),clamp(c,0.,1.),on),1.);}`}));
async function lamp(id,k){const K=lampKit(),{o,y0,nx,nz,rx,rz,at}=K,S=env.S,N=LAMPS.length,FAR=3.55;let ph=min(N-1,S.part.sh||0);
 return play(id,{c:at(-.05,tall()?1.35:.82,1.0).toArray(),R:tall()?2.7:2.75,w:2.32,dir:[nx,tall()?.24:.30,nz+.02],cut:4.6,hint:'',how:['照影子・找角度','上下左右拖動油燈，每一塊影子都會跑，跑得不一樣快。','找到對的角度，一堆影子疊在一起，會隱約像一個東西。看出來了，打字告訴小盞！']},async c=>{c.el.classList.add('dusk');const cv=document.createElement('canvas');cv.width=CW*CK;cv.height=CH*CK;const cx=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.flipY=false;tx.generateMipmaps=false;tx.minFilter=T.LinearFilter;const U={L:{value:new T.Vector3()},ma:{value:tx},on:{value:0},tm:{value:0}};
  /* mx 0→1：換關的時候火光暗一下，亮回來就是下一堆影子 */let mx=1,key='',ph0=ph;const paint=()=>{const k=[ph0,L[0].toFixed(4),L[1].toFixed(4)].join();if(k===key)return;key=k;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);drawPile(cx,ph0,L,LAMPS[ph0].L);tx.needsUpdate=true};/* 雲湖的白天黑夜會自己輪，入夜石門太暗，影子看不清楚：玩的時候固定黃昏 */const sky0=H.sky;H.sky=1;c.over.then(()=>{tx.dispose();if(H.sky===1)H.sky=sky0});
  const tell=()=>c.hint('上下左右拖動油燈，看看影子像什麼　'+(ph+1)+' / '+N);tell();
  const lit=lampLight(U);lit.rotation.y=-PI/2;lit.renderOrder=6;const lp=at(0,2.15,0);c.add(lit,lp.x,lp.y,lp.z);
  /* 油燈放在一根可以升高、放低的竹竿上 */const ol=oilLamp();ol.scale.setScalar(1.9);ol.traverse(m=>{m.castShadow=false});c.add(ol,0,0,0);const pl=new T.PointLight('#ffb45a',.6,5,1.8);c.add(pl,0,0,0);const bam=M('#8f8a4a',{roughness:.6}),rod=mk(new T.CylinderGeometry(.016,.020,1,8).translate(0,-.5,0),bam),foot=mk(new T.CylinderGeometry(.09,.13,.05,14),M('#4a4038',{roughness:.9}));rod.castShadow=foot.castShadow=false;c.add(rod,0,0,0);c.add(foot,0,0,0);
  if(k){k.follow=false;const q=at(1.62,0,1.7);k.x=q.x;k.z=q.z;k.y=undefined;k.face=atan2(o[0]-k.x,o[1]-.6-k.z)}{const q=at(-2.0,0,4.6);X.put(q.x,q.z,o[0],o[1])}
  /* L＝[左右, 多高]。從上一關的位置開始，每一關都要重新找 */const L=ph===0?[.42,.16]:[...LAMPS[ph-1].L];let G0=LAMPS[ph].L,won=false,busy=false,d0=null,tip=0,gust=0,seen=0;
  const place=()=>{const p=at(L[0],0,FAR);p.y=X.zone.ground(p.x,p.z);const y=y0+L[1]-.12;foot.position.set(p.x,p.y+.02,p.z);rod.position.set(p.x,y+.01,p.z);rod.scale.y=max(.02,y-p.y);ol.position.set(p.x,max(p.y+.05,y),p.z);pl.position.set(p.x,y+.4,p.z);U.L.value.set(L[0],L[1]+.25,FAR)};place();
  const wall=at(0,0,FAR),wd=wall.x*nx+wall.z*nz,plane_=e=>c.plane(e,[nx,0,nz],wd),off_=()=>hypot(L[0]-G0[0],L[1]-G0[1]);
  c.down=e=>{d0=plane_(e)?.clone()};c.up=()=>d0=null;
  /* 手指往哪裡，燈就往哪裡。不吸過去、不變慢、不出聲音提示，要自己看 */c.move=e=>{const p=plane_(e);if(!p||!d0||won||busy)return;L[0]=clamp(L[0]+((p.x-d0.x)*rx+(p.z-d0.z)*rz)*.8,-1.6,.6);L[1]=clamp(L[1]+(p.y-d0.y)*.8,.12,1.25);d0=p.clone();place()};
  c.tick=(dt,t)=>{gust=max(0,gust-dt);U.tm.value=t+(gust?sin(t*31)*.5:0);if(mx<1){mx=min(1,mx+dt*1.1);if(mx>.5&&ph0!==ph)ph0=ph}U.on.value=mx<1?abs(mx-.5)*2:min(1,U.on.value+dt*1.6);paint();ol.userData.f.scale.y=2+.3*sin(t*17)+(gust?.9*sin(t*41):0);pl.intensity=(.6+.05*sin(t*13))*(gust?.6+.4*abs(sin(t*23)):1);if(won||busy)return;
   /* 找很久了，小盞才會開口：先說左右，再說高低 */tip+=dt;if(tip>28){tip=14;const a=G0[0]-L[0],b=G0[1]-L[1];if(off_()<NEAR){if(!seen){seen=1;sp('我好像看到什麼了……你看像什麼？',2200)}}else sp(abs(a)>.12&&(abs(a)>=abs(b)||abs(b)<.10)?(a>0?'燈再往右邊一點看看！':'燈再往左邊一點看看！'):(b>0?'燈再高一點看看！':'燈再低一點看看！'),2000)}};
  const NEAR=.12,Q=ms=>wait(window.LakeQuick?20:ms),live=()=>!!ol.parent,sp=(s,ms=2300)=>{if(k)k.G.userData.speak=1.6;c.mid('小盞：「'+s+'」',ms)};
  const next=()=>{ph++;mx=0;G0=LAMPS[ph].L;gust=1.1;seen=0;hiss(.9,600,.06);tip=0;busy=false;d0=null;tell();quiz()};
  /* 輸入框一直在上面，燈照樣可以動。猜對了，影子也要真的像才算；猜錯三次小盞會說一點 */const quiz=async()=>{let bad=0;const q=LAMPS[ph],hit=new Set(),all=()=>hit.size===q.ok.length;let ask='小盞：「'+q.ask+'」';
   while(true){/* 名字已經都答對、只差角度的時候，燈移到像了就過，不用再打一次 */let iv=0,near=0;const form=c.type(ask),lit_=new Promise(ok=>{if(all())iv=setInterval(()=>{if(!live()){clearInterval(iv);ok(null)}else{near=off_()<NEAR?near+1:0;if(near>4)ok('')}},100)});const s=await Promise.race([form,lit_]);clearInterval(iv);if(!live())return;c.el.querySelector('form.ask')?.remove();
    const got=lampAns(ph,s||''),fresh=got.some(k=>!hit.has(k));got.forEach(k=>hit.add(k));if(all()&&off_()<NEAR)break;
    if(all()){G.bad();ask='小盞：「有嗎？我還看不出來耶，燈再移一移！」';tip=max(tip,20);continue}
    if(hit.size){fresh?G.tok(520):G.bad();ask='小盞：「'+q.more[hit.has(0)?1:0]+'」';continue}
    G.bad();bad++;ask=bad>=3?'小盞：「'+q.tip+'」':'小盞：「不像耶，再看一次！」'}
   busy=true;S.part.sh=ph+1;env.save();G.good();c.thump(1);
   if(q.yes){if(k)k.G.userData.hop=1.8;c.hint('答對了！');for(const s of q.yes){sp(s,2400);await Q(2500);if(!live())return}next();return}
   won=true;c.hint('是爺爺，還有小盞');sp('這個高高的是爺爺！',2000);if(k)k.G.userData.hop=1.6;await Q(2100);if(!live())return;sp('旁邊這個小小的……',2000);await Q(2200);if(!live())return;c.mid('（他舉起手。石門上的影子沒有動。）',2600);await Q(2800);if(!live())return;sp('……是我。',2200);await Q(2400);if(!live())return;sp('爺爺有幫我做影子。',2600);await Q(2800);if(!live())return;c.hint('石門上，爺爺的手指著旁邊的石板');await Q(1900);if(!live())return;if(k)k.G.userData.hop=2.2;sp('走！我們去找他！',1700);await Q(1800);c.finish(true)};
  if(S.part.sh>=N){won=true;setTimeout(()=>c.finish(true),50)}else c.begun.then(()=>live()&&quiz());
  const ANS=['茶壺','兔子','魚','鴨子','爺爺和小盞'];H.brush={auto:async()=>{c.autoType=()=>ANS[ph];while(!won&&live()){if(!busy&&mx>=1){L[0]=G0[0];L[1]=G0[1];place();const f=c.el.querySelector('form.ask');if(f){f.querySelector('input').value=ANS[ph];f.requestSubmit()}}await wait(60)}},get st(){return {ph,L,G0,busy,won}},set(a,b){L[0]=a;L[1]=b;place()}}})}
/* ================= 小盞的影子：在塔底的平台上，跟爺爺一起畫 =================
   虛線就是太陽照出來的那個影子（照他的模型量的），方向、長短都對得上，畫完剛好變成真的影子 */
async function shade(id,k,q0){const y=X.zone.ground(...q0)+.014,o=[q0[0],y,q0[1]],SZ=2.7,N=1024;[k.x,k.z]=q0;k.y=undefined;const f=X.scene.userData.lakeSun?.flat||[.52,1.72],L=hypot(...f),ox=f[0]/L,oz=f[1]/L,ang=atan2(ox,oz),mid=1.0;/* 影子往這個方向倒，L＝一公尺高拉多長；mid＝紙的中心在他前面幾公尺 */
 const half=[[-.165,-.03],[-.16,.22],[-.19,.38],[-.18,.50],[-.195,.62],[-.155,.86],[-.235,.94],[-.258,1.05],[-.225,1.17],[-.155,1.27],[-.215,1.37],[-.24,1.50],[-.285,1.62],[-.29,1.74],[-.265,1.90],[-.205,2.02],[-.145,2.00],[-.085,2.09],[0,2.135]].map(([u,v])=>[u,v*L/1.802]),key=half.concat(half.slice(0,-1).reverse().map(([u,v])=>[-u,v]));
 const PT=new T.CatmullRomCurve3(key.map(([u,v])=>new T.Vector3(u,v,0)),false,'centripetal').getSpacedPoints(118).map(p=>[p.x,p.y]);
 const Q=PT.map(([u,v])=>[u*cos(ang)+v*sin(ang),-u*sin(ang)+v*cos(ang)]);
 return play(id,{c:[o[0]+ox*.85,y+.12,o[2]+oz*.85],R:tall()?1.5:1.28,w:.60,dir:[ox*.95,1.75,oz*.95],hint:'按住畫面，沿著虛線一路畫到「終點」',how:['畫影子','爺爺的手會抖，幫他扶著筆。','按住畫面，沿著虛線一路畫到「終點」。']},async c=>{const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv),pl=mk(new T.PlaneGeometry(SZ,SZ),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));pl.rotation.x=-PI/2;pl.castShadow=false;pl.renderOrder=3;c.add(pl,o[0]+ox*mid,y,o[2]+oz*mid);const px=([a,b])=>[((a-ox*mid)/SZ+.5)*N,((b-oz*mid)/SZ+.5)*N];k.face=atan2(ox,oz);const tagEl=t=>{const s=document.createElement('span');s.className='spot';s.textContent=t;c.el.append(s);return s},ts=tagEl('起點'),te=tagEl('終點'),bar=document.createElement('div');bar.className='bar';bar.innerHTML='<i></i>';c.el.append(bar);const v3=new T.Vector3(),pin=(s,p,dy)=>{v3.set(o[0]+p[0],y,o[2]+p[1]).project(c.cam);s.style.left=((v3.x*.5+.5)*c.el.clientWidth).toFixed(0)+'px';s.style.top=((-v3.y*.5+.5)*c.el.clientHeight+dy).toFixed(0)+'px'};
  const br=new T.Group(),wd=M('#8a5a36');const sh=mk(new T.CylinderGeometry(.013,.017,.62,10),wd,0,.40,0);br.add(sh);const tip=mk(new T.ConeGeometry(.026,.12,14),M('#1c1b1d'),0,.055,0);tip.rotation.x=PI;br.add(tip);br.rotation.set(.32,0,-.28);br.scale.setScalar(1.5);sh.castShadow=tip.castShadow=false;/* 筆的影子會蓋到線 */c.add(br,o[0]+Q[0][0],y,o[2]+Q[0][1]);
  let at=0,last=null,bloom=0,won=false,real=false,fade_=0;/* 手指在亮點附近才算；拿起來再按，會從亮點繼續，不用重畫 */const mv=(x,z,force)=>{if(won)return;const A=last||[x,z];if(!force&&at<Q.length&&!last&&hypot(Q[at][0]-x,Q[at][1]-z)>.5){c.hint('從亮亮的點繼續畫');return}for(let q=1;q<=8;q++){const X_=A[0]+(x-A[0])*q/8,Z_=A[1]+(z-A[1])*q/8;let n=0;while(at<Q.length&&n++<9&&hypot(Q[at][0]-X_,Q[at][1]-Z_)<.17)at++}last=[x,z];if(at>=Q.length){won=true;fin()}else if(random()<.10)hiss(.10,420,.03);const w=Q[min(Q.length-1,at)];br.position.x=o[0]+(won||force?w[0]:x);br.position.z=o[2]+(won||force?w[1]:z);bar.firstChild.style.width=(at/Q.length*100).toFixed(0)+'%';const st10=floor(at/Q.length*4);if(st10>(c.q4||0)&&!won){c.q4=st10;G.buzz(12);G.tone([330,392,494,587][st10],.5,'sine',.08);c.mid(['','畫了四分之一','畫一半了！','快到終點了！'][st10],1100)}};
  /* 按哪裡都可以：筆從上次停的地方接著走，手指不用壓在線上。離線太遠，筆會被輕輕拉回來 */let off=[0,0];c.down=e=>{const p=c.plane(e,[0,1,0],y),w=Q[min(Q.length-1,at)];if(!p)return;off=[w[0]-(p.x-o[0]),w[1]-(p.z-o[2])];last=[w[0],w[1]]};c.move=e=>{const p=c.plane(e,[0,1,0],y);if(!p||!last||won)return;const w=Q[min(Q.length-1,at)];let a=p.x-o[0]+off[0],b=p.z-o[2]+off[1];const u=a-w[0],v=b-w[1],d=hypot(u,v);if(d>.36){const k=1-.36/d;off[0]-=u*k;off[1]-=v*k;a-=u*k;b-=v*k}mv(a,b)};
  let press_=0;{const d0=c.down;c.down=e=>{press_=1;d0(e)};c.up=()=>{press_=0}}
  c.tick=(dt,t)=>{/* 爺爺的手會抖；玩家一扶，畫到一半就穩了 */if(!won&&br.visible){const f=at/Q.length,j=max(0,1-f*2)*(press_?.45:1),w=Q[min(Q.length-1,at)];if(!press_){br.position.x+=(o[0]+w[0]-br.position.x)*min(1,dt*6);br.position.z+=(o[2]+w[1]-br.position.z)*min(1,dt*6)}br.rotation.set(.32+.07*j*sin(t*23),0,-.28+.08*j*sin(t*19+1));br.position.y=y+.012*j*abs(sin(t*21))}if(real)pl.material.opacity=1-min(1,fade_+=dt*1.1);pin(ts,Q[0],26);pin(te,Q[Q.length-1],26);ts.style.opacity=won||at>12?0:1;te.style.opacity=won?0:1;if(won)bloom=min(1,bloom+dt*.55);g.clearRect(0,0,N,N);const path=n=>{g.beginPath();Q.slice(0,n).forEach((p,i)=>{const [x,z]=px(p);i?g.lineTo(x,z):g.moveTo(x,z)})};if(won){path(Q.length);g.save();g.clip();const [cx_,cy_]=px([0,0]),q=g.createRadialGradient(cx_,cy_,6,cx_,cy_,40+920*bloom);q.addColorStop(0,'rgba(24,22,28,.86)');q.addColorStop(.72,'rgba(28,26,32,.66)');q.addColorStop(1,'rgba(30,28,34,0)');g.fillStyle=q;g.fillRect(0,0,N,N);g.restore()}else{g.setLineDash([9,13]);g.lineWidth=4;g.strokeStyle='rgba(255,246,220,.75)';path(Q.length);g.stroke();g.setLineDash([])}
   g.strokeStyle='#17161a';g.lineCap=g.lineJoin='round';for(let i=1;i<at;i++){const a=px(Q[i-1]),b=px(Q[i]);g.globalAlpha=won?1-bloom*.75:1;g.lineWidth=9+4.5*sin(i*.4);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}g.globalAlpha=1;if(at<Q.length){const [x,z]=px(Q[at]);g.fillStyle='#ffd35c';g.beginPath();g.arc(x,z,15+5*sin(t*5),0,7);g.fill();g.globalAlpha=.45;g.beginPath();g.arc(x,z,30+10*sin(t*5),0,7);g.fill();g.globalAlpha=1;/* 接下來往哪邊 */for(let k=1;k<=3;k++){const p=Q[min(Q.length-1,at+k*4+floor((t*6)%4))],[u,w]=px(p);g.globalAlpha=.9-k*.2;g.beginPath();g.arc(u,w,7,0,7);g.fill()}g.globalAlpha=1}tx.needsUpdate=true};
  /* 畫完以後，畫的影子變成真的影子。點他一下，影子就跟著動 */
  const fin=async()=>{c.thump(1);c.hint('影子畫好了！');bar.remove();[330,392,494,587,784].forEach((f,i)=>G.tone(f,1.3,'sine',.09,i*.2));await wait(1700);if(!pl.parent)return;br.visible=false;env.ghost(k.G,false);real=true;c.look({c:[o[0]+ox*.75,y+.34,o[2]+oz*.75],R:tall()?1.5:1.3,w:.92,dir:[ox*.95+.6*oz,1.15,oz*.95-.6*ox]},1.4);await wait(1300);c.hint('點小盞一下（1 / 3）');/* 點三下，一下一句，講完就往下走（主委 12/28 21:15「點小盞他一直重複說一樣的話」：以前要停手兩秒多才會結束，一直點就一直重複） */const A=[['hop',1.7,'小盞：「咦？」'],['wave',1.9,'小盞：「它也跟我打招呼！」'],['laugh',2.6,'小盞：「它學我！！」']];let n=0,last_=0;const tap=()=>{if(n>=3||last_&&!c.autoTap&&performance.now()-last_<750)return;const [q,s,m]=A[n];for(const x of ['hop','wave','laugh'])k.G.userData[x]=0;k.G.userData[q]=s;c.mid(m,1700);G.buzz(12);[[523],[523,659],[523,659,784,1047]][n].forEach((f,i)=>G.tone(f,.6,'triangle',.09,i*.11));n++;last_=performance.now();c.hint(n<3?'再點一下（'+(n+1)+' / 3）':'小盞有影子了！')};let t0_=performance.now();c.down=tap;c.up=null;c.move=null;if(c.autoTap)for(let i=0;i<3;i++){tap();await wait(60)}while(pl.parent){await wait(80);const idle=performance.now()-(last_||t0_);if(n>=3){if(idle>(c.autoTap?80:2000))break}else if(idle>7000)tap()}c.down=null;c.finish(true)};c.over.then(v=>{if(v!==true&&!env.S.shadow)env.ghost(k.G,true)});H.brush={auto(){c.autoTap=1;Q.forEach(q=>mv(...q,1))},Q,o,get at(){return at}}})}
return {fit,tall,lens,statue,cups,cupLayout,wheels,lamp,piles,shade,stage,play,M,mk,lathe,glow,ringAt,cupMesh,kettle,stream,spout,mark,oilLamp,drone,hiss,TABLE,ear}};
