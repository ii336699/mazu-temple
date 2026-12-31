/* 雲湖釣魚。規則跟主遊戲一樣：按著蓄力拋竿、看浮標整個沉下去再拉、按住收線放開放線；
   同一塊水（6 公尺見方）有 2～4 條，6 分鐘回一條，瀑布潭整潭 15 條、2 分鐘回一條。會上鉤什麼照望月丘陵的算法。 */
(()=>{'use strict';
const Y=window.YunhuWild;if(!Y||!Y.parts)return;const {X,H,tone}=Y,T=THREE,{sin,cos,PI,abs,min,max,hypot,atan2,random,floor}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),sm=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)},turn=a=>atan2(sin(a),cos(a));
/* ---------- 會上鉤什麼 ---------- */
function pool(rg,far){return Y.fish.filter(f=>Y.isOut(f)&&(f.far?far&&(!f.at||f.at.includes(rg)):f.at.includes(rg)&&!(far&&f.id==='lake_luanshi')))}
function pick(rg,far,bait,rand=random,js=!!Y.rod()?.js){const spec=Y.lures[bait],P=pool(rg,far),n=Y.count('f');if(spec){if(spec.kind!=='f')return null;bait=spec.base}for(const f of P)if(f.gate&&n>=f.gate&&f.bait===bait&&(!f.need||js)&&rand()<f.chance*(spec?.id===f.id?spec.factor:1))return f;const C=P.filter(f=>!f.gate),w=C.map(f=>[0,9,5,2][f.r]*(f.bait===bait?5:1));
 /* 江山竿：從常見、少見移一個百分點給稀有，跟月櫻竿在望月丘陵的算法一樣 */if(js){const sum=w.reduce((a,b)=>a+b,0),ra=w.reduce((a,b,i)=>a+(C[i].r===3?b:0),0);if(ra&&ra<sum)w.forEach((b,i)=>w[i]*=C[i].r===3?1+sum*.01/ra:1-sum*.01/(sum-ra))}
 let t=rand()*w.reduce((a,b)=>a+b,0);return C[w.findIndex(q=>(t-=q)<0)]||C[0]||null}
/* ---------- 這塊水還有幾條 ---------- */
const keyOf=(x,z)=>Y.region(x,z)==='瀑'?'pool':Math.round(x/6)+','+Math.round(z/6),regen=k=>k==='pool'?12e4:36e4,cap=k=>{if(k==='pool')return 15;let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))|0;return 2+((h>>>0)%3)};
const left=(x,z)=>{const k=keyOf(x,z),e=Y.W.spots[k],c=cap(k);return e?c-max(0,e[0]-floor((Date.now()-e[1])/regen(k))):c};
const use=(x,z)=>{const k=keyOf(x,z),S=Y.W.spots,c=cap(k),u=c-left(x,z),now=Date.now();S[k]=[min(c,u+1),k==='pool'&&u>0?now-(now-S[k][1])%regen(k):now];for(const q in S)if(now-S[q][1]>18e5)delete S[q];Y.save()};
/* ---------- 魚影 ---------- */
let ink=null;const inkT=()=>{if(ink)return ink;const cv=document.createElement('canvas');cv.width=128;cv.height=192;const c=cv.getContext('2d');c.translate(64,0);for(const s of [-1,1]){c.save();c.scale(s,1);c.fillStyle='rgba(26,67,70,.64)';c.beginPath();c.moveTo(14,55);c.bezierCurveTo(32,58,48,74,45,88);c.quadraticCurveTo(23,81,15,68);c.fill();c.beginPath();c.moveTo(12,94);c.quadraticCurveTo(26,104,23,119);c.lineTo(9,108);c.fill();c.restore()}const g=c.createLinearGradient(0,0,0,192);g.addColorStop(0,'#183e45');g.addColorStop(.38,'#061b25');g.addColorStop(.76,'#0c2d33');g.addColorStop(1,'rgba(33,78,77,.46)');c.fillStyle=g;c.beginPath();c.moveTo(0,6);c.bezierCurveTo(33,9,27,75,14,100);c.bezierCurveTo(0,136,2,144,33,184);c.quadraticCurveTo(12,178,0,164);c.quadraticCurveTo(-12,178,-33,184);c.bezierCurveTo(-2,144,0,136,-14,100);c.bezierCurveTo(-27,75,-33,9,0,6);c.fill();ink=new T.CanvasTexture(cv);return ink};
const geoS=()=>geoS.g||(geoS.g=new T.PlaneGeometry(.76,1.14,1,20));
function shade(){const m=new T.MeshBasicMaterial({map:inkT(),transparent:true,opacity:0,depthWrite:false}),beat={value:0};m.userData.beat=beat;m.onBeforeCompile=s=>{s.uniforms.beat=beat;s.vertexShader='uniform float beat;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat tl=1.-smoothstep(-.57,.31,position.y);transformed.x+=.137*tl*tl*sin(beat+position.y*5.4);')};m.customProgramCacheKey=()=>'ywshade';const o=new T.Mesh(geoS(),m);o.rotation.x=-PI/2;o.renderOrder=5;o.layers.set(1);return o}
/* 別的地方也要用同一種魚影（釣龍魚、岸邊的痕跡） */Y.fishShade=shade;
let SH=[],shT=0;const MAXS=6;
function shades(dt,on){shT-=dt;if(on&&shT<=0){shT=.9;if(SH.length<MAXS)for(let i=0;i<6;i++){const a=random()*6.283,d=2.5+random()*12,x=X.x+sin(a)*d,z=X.z+cos(a)*d,y=Y.water(x,z);if(y===null||left(x,z)<=0||!Y.deep(x,z,y>2?.8:1.7)||SH.some(q=>hypot(q.x-x,q.z-z)<1.6))continue;const m=shade(),L=.6+random()*.6;m.scale.setScalar(L);X.scene.add(m);SH.push({m,x,z,y,h:random()*6.28,v:.25+random()*.35,t:random()*9,life:0,max:30+random()*40,op:0,chk:0,L});break}}
 for(let i=SH.length-1;i>=0;i--){const s=SH[i];s.t+=dt;s.life+=dt;s.chk-=dt;const dead=!on||s.life>s.max||hypot(s.x-X.x,s.z-X.z)>19||s.gone;if(s.chk<=0){s.chk=.3;const ax=s.x+sin(s.h)*.9,az=s.z+cos(s.h)*.9;if(Y.water(ax,az)!==s.y||!Y.deep(ax,az,s.y>2?.8:1.7))s.h+=PI*(.6+random()*.8);else s.h+=(random()-.5)*.7;if(left(s.x,s.z)<=0)s.gone=1}const b=max(0,sin(s.t*.7))*.6;s.x+=sin(s.h)*s.v*(.4+b)*dt;s.z+=cos(s.h)*s.v*(.4+b)*dt;s.op+=((dead?0:.5)-s.op)*min(1,dt*(dead?2.5:1));if(dead&&s.op<.015){unS(s);continue}s.m.material.opacity=s.op;s.m.position.set(s.x,s.y+.018,s.z);s.m.material.userData.beat.value=s.t*5;s.m.rotation.z=s.h+PI+sin(s.t*5)*.027}}
const unS=s=>{s.m.parent?.remove(s.m);s.m.material.dispose();SH=SH.filter(q=>q!==s)};
const takeS=(x,z)=>{let b=null,bd=2.8;for(const s of SH){const d=hypot(s.x-x,s.z-z);if(d<bd&&s.op>.05&&!s.gone){bd=d;b=s}}if(b)unS(b);return b&&{x:b.x,z:b.z,L:b.L}};
/* ---------- 離水夠近：朝玩家看的方向找 ---------- */
let spot=null,spT=0;function look(){for(const k of [0,.3,-.3,.6,-.6,.95,-.95,1.3,-1.3]){const a=X.yaw+k,ux=sin(a),uz=-cos(a);for(const d of [1.2,2,2.8,3.6,4.2]){const x=X.x+ux*d,z=X.z+uz*d,y=Y.water(x,z);if(y!==null&&X.elev-y<3.4)return {x,z,y,d,ux,uz}}}return null}
/* ---------- 蓄力拋竿 ---------- */
let btn,chg=null,F=null,held=null;const pw=t=>min(1,t/1.4);
function ready(){if(F||held||!spot)return false;if(Y.energy()<1&&!Y.TEST){Y.toast('體力不夠了，回小鎮休息一下再來');return false}if(Y.fishLeft()<=0){Y.toast('今天釣夠多了，魚也要休息，明天再來吧',2600);return false}const R=Y.rod();if(!R){Y.toast('要先到老街的釣具行買一支溪釣竿',3000);return false}if(Y.bagFull()){Y.toast('背包裡的魚滿了（40 條），先到釣具行賣掉一些',3000);return false}if(Y.bait()<0&&!specials().length){Y.toast('沒有溪釣餌不能拋竿，老街的釣具行有賣',3200);return false}if(Y.TEST&&(R.lent||Y.baitN(Y.bait())<=0)&&!ready.said){ready.said=1;Y.toast('你身上沒帶齊，測試版先借你釣竿和餌',2600)}return true}
function chargeOn(){if(chg||!ready())return;const el=document.createElement('div');el.className='chg';el.innerHTML='<div class="b"><i></i></div><span></span>';Y.ui.append(el);chg={t:0,el,st:-1};H.lock=true;btn.hidden=true;tone(380,.08,.03)}
function chargeOff(){if(!chg)return;const p=pw(chg.t);chg.el.remove();chg=null;H.lock=false;start(p)}
function chargeStep(dt){chg.t+=dt;const k=pw(chg.t);chg.el.querySelector('i').style.width=Math.round(k*100)+'%';chg.el.querySelector('span').textContent=k>=1?'最遠了！放開拋竿':'蓄力中…放開拋竿';const s=floor(k*6);if(s!==chg.st){chg.st=s;tone(380+s*70,.05,.025)}}
/* ---------- 釣竿 ---------- */
function rodMesh(R){if(R.js){const g=new T.Group(),q=Y.rodJS(T);q.position.y=1.02;q.scale.set(.7,1,.7);g.add(q);g.traverse(o=>{o.layers.set(1);o.frustumCulled=false;o.renderOrder=8});return g}const g=new T.Group(),M=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.45,...o}),st=new T.Mesh(new T.CylinderGeometry(.0035,.011,1.75,8),M(R.bl));st.position.y=1.05;const gr=new T.Mesh(new T.CylinderGeometry(.017,.019,.34,12),M(R.gr));gr.position.y=.06;g.add(st,gr);for(const y of [.3,.62,.98,1.36]){const r=new T.Mesh(new T.CylinderGeometry(.0125-y*.0042,.0125-y*.0042,.02,10),M(R.gr,{metalness:.4}));r.position.y=y;g.add(r)}g.traverse(o=>{o.layers.set(1);o.frustumCulled=false;o.renderOrder=8});return g}
/* ---------- 開始 ---------- */
const msg=t=>{if(F)F.ov.querySelector('.msg').textContent=t};
function start(p){if(!spot||!ready())return;const w0=spot,R=Y.rod();let w=null;for(let d=w0.d+.3+p*7.5;d>=w0.d-.01;d-=.3){const x=X.x+w0.ux*d,z=X.z+w0.uz*d;if(Y.water(x,z)===w0.y){w={x,z,d,y:w0.y};break}}if(!w)w=w0;
 const rg=Y.region(w.x,w.z),far=w.y<2&&Y.deep(w.x,w.z,4.6);
 if(Y.bait()<0&&!specials().some(a=>!blocked(a,{rg,far,R})||Y.hasJS()&&!blocked(a,{rg,far,R:{js:true}}))){
  Y.toast(blocked(specials()[0],{rg,far,R})||'請先準備釣餌',3100);return
 }
 if(!Y.pay(1))return;
 const ov=document.createElement('div');ov.className='ov';ov.innerHTML='<div class="msg">拋竿……</div><button class="x">取消釣魚</button><button class="bait"></button><button class="pull">拉竿！</button>';Y.ui.append(ov);
 const bob=new T.Group(),M=c=>new T.MeshStandardMaterial({color:c,roughness:.4}),me=(g,c,y,sy)=>{const m=new T.Mesh(g,M(c));m.position.y=y;if(sy)m.scale.y=sy;bob.add(m)};me(new T.CylinderGeometry(.018,.03,.2,10),'#e8402e',.26);me(new T.SphereGeometry(.03,10,8),'#ffd84a',.37);me(new T.SphereGeometry(.07,14,10),'#ffffff',.08,1.5);me(new T.CylinderGeometry(.071,.071,.03,14),'#e8402e',.1);me(new T.CylinderGeometry(.008,.008,.3,6),'#3a3a3a',-.15);bob.traverse(o=>{o.layers.set(1);o.renderOrder=6});
 const sh=shade(),line=new T.Mesh(new T.CylinderGeometry(.004,.004,1,4),new T.MeshBasicMaterial({color:'#f4f4f0',transparent:true,opacity:.8}));line.layers.set(1);line.renderOrder=6;line.frustumCulled=false;const rod=rodMesh(R);X.scene.add(bob,sh,line,rod);
 F={ph:'cast',t:0,w,y:w.y,ov,bob,sh,line,rod,R,rg,far,bait:Y.bait(),cd:.45+w.d*.05,arc:.8+w.d*.22,fish:null,cp:X.camera.position.clone(),cl:V(X.x+w0.ux*4,X.elev+1.4,X.z+w0.uz*4),eye:V(X.x,X.elev+1.55,X.z)};
 H.lock=true;H.cam={fix:1,apply(){}};btn.hidden=true;Y.W.q.cast++;Y.save();tone(900,.12,.04);tone(500,.2,.03,'sine',.1);
 const B=ov.querySelector('.pull'),up=()=>{B.classList.remove('on');if(F)F.hold=false};B.onpointerdown=e=>{e.preventDefault();B.classList.add('on');if(F)F.hold=true;press()};B.onpointerup=B.onpointercancel=B.onpointerleave=up;ov.querySelector('.x').onclick=()=>end();ov.querySelector('.bait').onclick=()=>gear();showGear();if(F.bait===-1)gear()}
// 一份雲湖餌只用於這一口。釣點以浮標落水位置判定，打開換餌時暫停等魚。
const specials=()=>Object.values(Y.lures).filter(a=>a.kind==='f'&&Y.baitN(a.key)>0);
function blocked(a,state=F){
 if(!a||a.kind!=='f'||!Y.baitN(a.key))return '這份餌已用完';
 const f=Y.fishBy[a.id],n=Y.count('f');
 if(n<f.gate)return '魚圖鑑 '+n+'／'+f.gate+' 種';
 if(!Y.isOut(f))return '要等到'+Y.when(f.t);
 if(f.need&&!state.R.js)return '請先換上'+f.need;
 if(!pool(state.rg,state.far).includes(f))return f.far?'請往深水處遠拋':'請拋到'+f.where;
 return '';
}
const baseBait=i=>Y.lures[i]?.base??i;
function showGear(){
 const b=F.bait,e=F.ov.querySelector('.bait'),a=Y.lures[b],n=Y.baitN(b);
 e.innerHTML='🎣 '+F.R.n+'<br>🪱 '+(b===-1?'選擇餌料':(a?.n||Y.baits[b])+(n||a?' ×'+n:'（借）'))+'　<span>換 ▸</span>';
 e.disabled=!['cast','wait'].includes(F.ph);
}
function gear(){
 const old=F.ov.querySelector('.pk');
 if(old){if(F.bait!==-1)old.remove();return}
 if(!['cast','wait'].includes(F.ph))return;
 const p=document.createElement('div');p.className='pk';
 function draw(){
  const O=Y.rodsOwn(),b=F.bait,list=specials();
  p.innerHTML='<div class="tackleHead"><b>換竿與魚餌</b><button data-close>返回</button></div>'+
   (list.length?'<h5>雲湖專屬餌 · 魚試吃才扣 1 份</h5>'+list.map(a=>{
    const stop=blocked(a),f=Y.fishBy[a.id];
    return '<button class="lakeBait '+(a.key===b?'on':'')+'" data-b="'+a.key+'" '+(stop?'disabled':'')+'><img alt="" src="'+a.pic+'"><span>'+a.n+' ×'+Y.baitN(a.key)+'<small>'+f.n+' · '+(stop||'機率 ×'+a.factor)+'</small></span></button>'
   }).join(''):'')+
   '<h5>釣竿</h5><div class="g">'+(O.length?O.map(i=>'<button data-r="'+i+'" class="'+(F.R.i===i?'on':'')+'">'+Y.rods[i].n+'</button>').join(''):'<button class="on">'+F.R.n+'（借你用）</button>')+
   '</div><h5>溪釣餌</h5><div class="g">'+Y.baitsOwn().map(i=>'<button data-b="'+i+'" class="'+(b===i?'on':'')+'">'+Y.baits[i]+(Y.baitN(i)>0?' <small>×'+Y.baitN(i)+'</small>':' <small>借</small>')+'</button>').join('')+'</div>';
 }
 p.onclick=e=>{
  const q=e.target.closest('button');
  if(!q||q.disabled||!F||!['cast','wait'].includes(F.ph))return;
  if(q.hasAttribute('data-close')){if(F.bait===-1)end();else p.remove();return}
  if(q.dataset.r!==undefined){
   const i=+q.dataset.r;if(!Y.rodsOwn().includes(i))return;
   Y.W.pick.rod=i;F.R=Y.rod();F.rod.parent?.remove(F.rod);F.rod=rodMesh(F.R);X.scene.add(F.rod);
   if(Y.lures[F.bait]&&blocked(Y.lures[F.bait]))F.bait=Y.bait();
   draw();
  }else if(q.dataset.b!==undefined){
   const a=Y.lures[q.dataset.b];
   if(a){if(blocked(a)){draw();return}F.bait=a.key}
   else{const i=+q.dataset.b;if(!Y.baitsOwn().includes(i))return;Y.W.pick.bait=F.bait=i}
   p.remove();
  }else return;
  if(F.ph==='wait'&&F.bait!==-1){if(!F.hook?.size)hook();else rehook()}
  Y.save();tone(700,.05,.04,'triangle');showGear();
 };
 draw();F.ov.append(p)
}
// 每一輪按餌和竿的類型保留同一個結果，反覆切換不重抽。
const hookKey=()=>F.bait+'|'+(+!!F.R.js);
function rehook(){
 const k=hookKey();if(!F.hook.has(k))F.hook.set(k,pick(F.rg,F.far,F.bait));
 F.fish=F.hook.get(k);F.empty=!F.fish||left(F.w.x,F.w.z)<=0;warm(F.fish)
}
const warm=f=>f&&Y.model(T,f).catch(e=>console.warn('魚的模型',f.n,e));
/* 看浮標，自己抓時機：小小點一下是魚在試吃，整個沉下去才拉 */
const biteWin=f=>[0,.95,.8,.62,.5][f.r]-(f.r===4?.035:0)+F.R.win+(F.bm?.1:0);
function press(){if(!F||F.ov.querySelector('.pk')||!['wait','nibble','bite'].includes(F.ph))return;if(F.ph==='bite'){F.good=F.t<.25;F.ph='fight';F.t=0;fight();tone(660,.08,.06,'triangle');tone(990,.12,.05,'triangle',.07);Y.buzz(60);return}msg(F.ph==='nibble'?'太早拉了，魚嚇跑了……':'還沒有魚咬餌，再等等');if(F.ph==='nibble'){tone(240,.15,.05,'triangle');F.ph='miss';F.t=0}}
function fight(){const f=F.fish,R=F.R;F.ov.querySelector('.pk')?.remove();F.tn=.35;F.prog=F.good?.25:.12;F.gc=.5;F.big=!!f.need;/* 江山鯤：綠色的範圍窄一點、力氣大一點、要拉的時間多兩倍（一般傳說魚約 2～3 秒，牠約 6～9 秒） */F.gw=max(.13,[0,.34,.27,.2,.16][f.r]-(f.r===4?.01:0)-(F.big?.08:0)+R.ctl*2+(F.bm?.03:0));F.over=F.slack=0;F.hold=true;F.ov.insertAdjacentHTML('beforeend','<div class="prog"><i></i></div><div class="bar"><div class="g"></div><div class="p"></div></div>');F.ov.querySelector('.pull').textContent='收線';Y.toast(F.good?'漂亮！':'中魚了！',900);msg('按住收線、放開放線，白線留在綠色裡')}
const calm=()=>{F.ov.querySelectorAll('.prog,.bar').forEach(e=>e.remove());F.ov.querySelector('.pull').textContent='拉竿！'};
function clear(o){for(const m of [o.bob,o.sh,o.line,o.rod]){m.parent?.remove(m);m.traverse(q=>{if(q.isMesh){if(q.geometry!==geoS.g)q.geometry.dispose();q.material.dispose()}})}o.ov.remove()}
function end(keep){if(!F)return;const o=F;F=null;clear(o);if(!keep){H.cam=null;H.lock=false}}
/* ---------- 上鉤以後 ---------- */
const U={value:0},wag=new WeakSet();const swim=m=>{if(wag.has(m))return;wag.add(m);m.onBeforeCompile=s=>{s.uniforms.uT=U;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fw=smoothstep(-.5,.5,position.x);transformed.z+=sin(position.x*6.5-uT*11.)*(.012+.10*fw*fw);')};m.customProgramCacheKey=()=>'ywswim';m.needsUpdate=true};
/* 魟和鰩拍的是兩邊的鰭 */const glide=m=>{if(wag.has(m))return;wag.add(m);m.onBeforeCompile=s=>{s.uniforms.uT=U;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fw=smoothstep(.1,.55,abs(position.z));transformed.y+=sin(uT*4.-abs(position.z)*3.)*.16*fw;')};m.customProgramCacheKey=()=>'ywglide';m.needsUpdate=true};
/* 傳說身邊繞著的光點，顏色跟牠一樣 */
function aura(c){const g=new T.BufferGeometry(),a=[];for(let i=0;i<60;i++)a.push(i/60,(i*.618034)%1,(i*.39213)%1);g.setAttribute('position',new T.Float32BufferAttribute(a,3));const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U,c:{value:new T.Color(c)}},vertexShader:'uniform float t;varying float f;void main(){float p=fract(position.x+t*(.12+position.y*.1)),u=p*6.283+position.z*3.;vec3 q=vec3((p-.5)*1.4,.42*sin(u)+.2*(position.z-.5),.3*cos(u));f=sin(p*3.14159)*(.6+.4*sin(u*3.));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);gl_PointSize=clamp(26.*(.4+position.y)/gl_Position.w,3.,34.);}',fragmentShader:'uniform vec3 c;varying float f;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q),a=pow(max(0.,1.-d),2.)+max(0.,1.-d)*exp(-abs(q.x*q.y)*40.);gl_FragColor=vec4(mix(c,vec3(1.),a*.5),a*max(0.,f));}'}));m.frustumCulled=false;m.layers.set(1);return m}
function caught(){const f=F.fish,k=1.6/(1+(F.R.pow-1)*1.6+(F.bm?.25:0)),cm=Math.round((f.sz[0]+(f.sz[1]-f.sz[0])*Math.pow(random(),k))*10)/10,from=F.bob.position.clone();use(F.w.x,F.w.z);const r=Y.record('f',f,cm,'choose'),eye=F.eye.clone(),dir=V(F.w.x-eye.x,0,F.w.z-eye.z).normalize();splash(from,f);const rodT=F.R;end(true);
 held={f,cm,r,from,eye,dir,t:0,g:null,cp:X.camera.position.clone(),q0:X.camera.quaternion.clone(),line:null};
 Y.model(T,f).then(m=>{if(held?.r!==r)return;const g=new T.Group(),q=new T.Mesh(m.geometry,m.material);(f.top?glide:swim)(q.material);q.frustumCulled=false;q.layers.set(1);q.renderOrder=8;q.material.emissiveIntensity=.08+.30*Y.night();/* 晚上也看得清楚牠的花紋 */g.add(q);if(f.r===4)g.add(aura({lake_longli:'#cfd8dc',lake_yunyao:'#b9c8ff',lake_jiangshan:'#8ff0c8'}[f.id]));held.g=g;X.scene.add(g)}).catch(()=>{});
 [[392,0,.12],[523,.11,.12],[659,.22,.12],[784,.33,.2],[784,.6,.1],[880,.72,.1],[1047,.86,.9]].forEach(([q,a,d])=>tone(q,d,.06,'triangle',a));[[523,.86],[659,.86],[1319,1.1]].forEach(([q,a])=>tone(q,.85,.03,'sine',a));if(f.r>=3)[1568,2093].forEach((q,i)=>tone(q,.5,.03,'sine',1.2+i*.15));Y.buzz([40,40,90]);
 const w=document.createElement('div');if(f.r===4){w.className='leg';w.innerHTML='<small>✧　雲湖傳說　✧</small>'+f.n}else{w.className='win';w.innerHTML='<div class="bn"><div class="t">'+(f.r>=3?'大豐收！':'釣到了！')+'</div><div class="n">'+f.n+'</div><div class="s">'+'★'.repeat(f.r)+'</div></div>'+Array.from({length:18+f.r*10},()=>'<i style="left:'+random()*100+'%;background:'+['#ff5a4a','#ffd23a','#4fc3f7','#7be08a','#ff8ad8','#fff'][floor(random()*6)]+';animation-duration:'+(1.6+random()*1.4)+'s;animation-delay:'+random()*.6+'s"></i>').join('')}Y.ui.append(w);setTimeout(()=>w.remove(),2900);
 setTimeout(()=>{if(held?.r===r)card(f,cm,r)},2900)}
const drops=[];function splash(p,f){for(let i=0;i<3;i++)setTimeout(()=>Y.ring(p.x,F?.y??p.y+.3,p.z,1.6+i*.6,.7),i*160);const y=p.y+.3;for(let i=0;i<34;i++){const m=new T.Sprite(new T.SpriteMaterial({map:Y.soft(),color:'#cfeaff',transparent:true,depthWrite:false}));m.scale.setScalar(.05+random()*.04);m.layers.set(1);m.renderOrder=7;m.position.set(p.x,y,p.z);const a=random()*6.28,r=.6+random()*1.6;m.userData={v:[cos(a)*r,2.4+random()*3,sin(a)*r],t:0,y};X.scene.add(m);drops.push(m)}}
function card(f,cm,r){const c=document.createElement('div');c.className='card f';c.innerHTML='<div class="in r'+f.r+'"><div class="burst"></div><img alt="" src="'+f.icon+'?v=1"><b>'+f.n+'</b><span class="st">'+'★'.repeat(f.r)+'☆'.repeat(4-f.r)+'　'+Y.RN[f.r]+'</span>'+(r.first?'<span class="new">第一次釣到！</span>':'')+'<small><b style="font-size:15px">'+cm+' 公分'+(r.big?'，你釣過最大的！':'')+'</b></small><small>'+f.d+'</small><small class="u">雲湖的魚 '+Y.count('f')+' / 20</small><div class="btns"><button class="go">再釣一次</button><button class="keep">收進背包</button><button class="free">放生</button></div></div>';Y.ui.append(c);if(held?.r===r)held.card=c;const off=release=>{c.querySelectorAll('button').forEach(b=>b.disabled=true);c.classList.add('out');setTimeout(()=>c.remove(),350);unhold(release);const n=Y.count('f');if(r.first&&[8,12,16].includes(n)){const q=Y.fish.find(f=>f.gate===n);setTimeout(()=>Y.toast('雲湖的魚登錄 '+n+' 種了！聽說「'+q.where+'」'+(q.t?'，'+Y.when(q.t)+'的時候':'')+'出現了傳說中的魚，牠吃'+Y.food(q)+(q.need?'，而且只有'+q.need+'釣得起來':'')+'。',6000),500)}};
 /* 老漁翁就差這一條 */const old=()=>{if(f.r===4&&!f.need&&!Y.ST.S.side.cl_s12)setTimeout(()=>Y.toast('老漁翁看到了！他好像有話想跟你說',4200),r.first&&[8,12,16].includes(Y.count('f'))?6900:600)};
 c.querySelector('.keep').onclick=()=>{off();old()};c.querySelector('.go').onclick=()=>{off();old();setTimeout(()=>{spot=look();if(spot)start(.35)},420)};c.querySelector('.free').onclick=()=>{off(true);Y.toast('放生了「'+f.n+'」，牠開心地游走了',2200)}}
function unhold(release=false){if(!held)return;const h=held;held=null;h.r.settle(release);if(h.g){h.g.parent?.remove(h.g);h.g.children.forEach(c=>c.isPoints&&(c.geometry.dispose(),c.material.dispose()))}H.cam=null;H.lock=false}
/* ---------- 每一格 ---------- */
const _a=V(),_b=V(),_c=V();
function camTo(p,l,dt,s=3.5){F.cp.lerp(p,min(1,dt*s));F.cl.lerp(l,min(1,dt*4));X.camera.position.copy(F.cp);X.camera.lookAt(F.cl)}
function step(dt){if(F.ov.querySelector('.pk')){H.lock=true;return}F.t+=dt;H.lock=true;const w=F.w,y=F.y,B=F.bob.position,e=F.eye,dx=w.x-e.x,dz=w.z-e.z,L=hypot(dx,dz)||1,ux=dx/L,uz=dz/L,c=X.camera,as=min(1,c.aspect);
 /* 鏡頭：拋竿時從眼睛看出去；等魚時靠近浮標；拉魚時退一點看得到竿子 */
 if(F.ph==='cast')camTo(_a.copy(e),_b.set(B.x,max(y+.4,B.y*.6+y*.4),B.z),dt,6);else{const near=['wait','nibble','bite'].includes(F.ph),D=near?min(3.2,L-.4):min(4.6,L-.1);_a.set(w.x-ux*D+(near?uz*.7:0),max(y+(near?1.55:1.9),D<L-1?0:min(e.y,y+2.6)),w.z-uz*D-(near?ux*.7:0));camTo(_a,_b.set(w.x+ux*.4,y+(near?.32:.5),w.z+uz*.4),dt)}
 /* 竿子在右手邊 */{const close=['wait','nibble','bite'].includes(F.ph),swing=F.ph==='cast'?-1.1+1.5*sm(0,.35,F.t):F.ph==='reel'?-.55*min(1,F.t/.5):F.ph==='fight'?-.12-.3*F.tn:0;F.rod.quaternion.copy(c.quaternion);F.rod.rotateX(-.95+(F.ph==='fight'?.35*F.tn:0)-(F.ph==='cast'?swing*.6:0));F.rod.rotateZ(.16);F.rod.position.set(.34*as+.03,-.40,-.55).applyQuaternion(c.quaternion).add(c.position);F.rod.visible=!close;F.rod.updateMatrixWorld();if(close)_a.set(e.x+ux*1.2+uz*-.3,e.y+.9,e.z+uz*1.2+ux*.3);else _a.set(0,1.92,0).applyMatrix4(F.rod.matrixWorld);_b.copy(B);_b.y+=.36;_c.copy(_a).add(_b).multiplyScalar(.5);F.line.position.copy(_c);F.line.scale.set(1,_a.distanceTo(_b),1);F.line.lookAt(_b);F.line.rotateX(PI/2)}
 if(F.ph==='cast'){const k=min(1,F.t/F.cd);B.set(e.x+(w.x-e.x)*k,y+sin(k*PI)*F.arc+(1-k)*1.4,e.z+(w.z-e.z)*k);if(k>=1){F.ph='wait';F.t=0;Y.ring(B.x,y+.03,B.z,1.2,.7);tone(300,.08,.05);hook();msg(F.came?'有魚影靠過來了……浮標整個沉下去再拉':'等魚靠過來……浮標整個沉下去再拉')}return}
 const b=sin(F.t*2.2)*.012;B.set(w.x,y+b,w.z);const S=F.sh,sw=S.material.userData.beat;
 if(F.ph==='wait'){const f=F.fish;if(F.empty){if(F.t>F.wt*.5&&!F.said){F.said=1;msg('一點動靜也沒有……')}if(F.t>F.wt){msg('這裡好像沒有魚了，換個地方試試吧');tone(260,.2,.04,'triangle');F.ph='none';F.t=0}return}
  const ws=F.came?0:F.wt*.45;if(F.t>ws){const k=sm(ws,F.wt,F.t),an=F.an??(F.an=F.came?atan2(F.came.x-w.x,F.came.z-w.z):random()*6.283),d0=F.came?max(.6,hypot(F.came.x-w.x,F.came.z-w.z)):2.6,dd=(1-k)*d0+.2,wg=sin(F.t*5)*.1*(1-k);S.position.set(w.x+sin(an+wg)*dd,y+.018,w.z+cos(an+wg)*dd);S.scale.setScalar(F.came?F.came.L:.45+f.sh*.16);sw.value=F.t*6;S.rotation.z=an+sin(F.t*6)*.035;S.material.opacity=.42*(F.came?min(1,F.t*2):sm(ws,ws+F.wt*.2,F.t))}
  if(F.t>F.wt){
   const i=F.bait,a=Y.lures[i],stop=a&&blocked(a);
   if(stop||!Y.baitUse(i)){Y.toast(stop||'餌料不足，請重新選擇',2500);end();return}
   F.bm=baseBait(i)===f.bait;F.ph='nibble';showGear();F.t=0;F.nn=1+floor(random()*(1+f.r));F.nt=.5;F.dip=0;msg('有動靜了……看浮標')}return}
 if(F.ph==='nibble'){F.dip=max(0,F.dip-dt*.35);B.y=y+b-F.dip;F.nt-=dt;if(F.nt<=0){if(F.nn<=0){F.ph='bite';F.t=0;Y.ring(B.x,y+.03,B.z,1.5,.95);msg('浮標沉下去了！');tone(180,.18,.08);tone(120,.25,.06,'sine',.05);Y.buzz(120);return}F.nn--;F.nt=.65+random()*.9;F.dip=F.fish.r>=2&&random()<.35?.2:.07+random()*.05;Y.ring(B.x,y+.03,B.z,.6,.5);tone(420,.05,.03)}return}
 if(F.ph==='bite'){B.y=y-.42+sin(F.t*30)*.015;S.position.set(w.x,y+.018,w.z);if(F.t>biteWin(F.fish)){msg('慢了一步，魚吃完餌跑掉了……');tone(200,.2,.05,'triangle');F.ph='miss';F.t=0;use(w.x,w.z)}return}
 if(F.ph==='fight'){const f=F.fish,R=F.R,pull=(f.r*.9+f.sh*.3)*(f.r===4?.212:.2)*(F.big?1.25:1)/(.5+R.pow*.5),slow=F.big?.42:1;F.tn+=(F.hold?.95:-.75)*dt;F.tn+=(sin(F.t*(2+f.r))*pull+(random()-.5)*pull*2.2)*dt;F.gc=.5+sin(F.t*.9*(1+f.r*.3))*(.1+f.r*.05);F.tn=max(0,min(1,F.tn));const inG=abs(F.tn-F.gc)<F.gw/2;F.prog+=(inG?.21/(1+f.r*.22)*Math.pow(R.pow,1.8)*(F.bm?1.2:1):-(.05+f.r*.012))*slow*dt;if(F.big&&F.prog>(F.surge||0)*.25+.25&&F.surge!==3){F.surge=(F.surge||0)+1;msg(['','好重！這條魚……有多大？','湖水亮起來了，整個湖面都在晃！','快上來了！撐住！'][F.surge]);tone(58,1.6,.13,'sine');tone(87,1.4,.07,'sine',.1);Y.buzz([60,40,120]);for(let i=0;i<4;i++)setTimeout(()=>F&&Y.ring(F.w.x,F.y+.03,F.w.z,3+i*2.2,.8),i*170)}F.over=F.tn>=.99?F.over+dt:0;F.slack=F.tn<=.01?F.slack+dt:0;const amp=.18+.10*f.sh*(1-F.prog);B.set(w.x+sin(F.t*3)*amp*(1-F.prog),y-.3,w.z+cos(F.t*2.3)*amp*(1-F.prog));S.scale.setScalar(F.big?2.4+7*max(0,F.prog):.45+f.sh*.16);S.material.opacity=F.big?.62:.5;S.position.set(B.x,y+.018,B.z);sw.value+=dt*(F.big?3:11);S.rotation.z+=dt*(F.big?.5:2+f.r);if(random()<dt*2.4)Y.ring(B.x,y+.03,B.z,.7+f.sh*.25,.5);
  const g=F.ov.querySelector('.g'),p=F.ov.querySelector('.p'),q=F.ov.querySelector('.prog i');if(g){g.style.left=(F.gc-F.gw/2)*100+'%';g.style.width=F.gw*100+'%';p.style.left=F.tn*100+'%';q.style.width=max(0,F.prog)*100+'%'}
  const lose=t=>{msg(t);tone(200,.2,.055,'triangle');calm();F.ph='miss';F.t=0;use(w.x,w.z)};if(F.prog>=1){calm();if(F.big&&Y.kun)return Y.kun(F);F.ph='reel';F.t=0;msg('拉上來了！');return}if(F.over>.55+R.ctl*2.5)return lose('線斷了！拉太用力了……');if(F.prog<-.04||F.slack>2)return lose(F.slack>2?'線太鬆，魚掙脫了……':'魚掙脫了……');return}
 if(F.ph==='reel'){const k=min(1,F.t/.5);B.set(w.x+(e.x-w.x)*k*.35,y-.3+k*.3,w.z+(e.z-w.z)*k*.35);S.material.opacity=.5*(1-k);if(F.t>.5)caught();return}
 if(F.ph==='miss'){S.material.opacity=max(0,S.material.opacity-dt);if(F.t>1.4){F.bait=Y.bait();if(F.bait===-1&&!specials().length){msg('釣餌用完了，到釣具行補貨吧');F.ph='none';F.t=0;return}F.ph='wait';F.t=0;F.said=0;showGear();if(F.bait===-1){msg('請選擇下一份餌');F.hook=new Map();gear();return}hook();msg(F.empty?'再等等……':F.came?'又有魚影靠過來了……':'再等等……')}return}
 if(F.ph==='none'&&F.t>2.2)end()}
function hook(){const w=F.w,i=F.bait;F.fish=hook.force?Y.fishBy[hook.force]:pick(F.rg,F.far,i);F.hook=new Map([[hookKey(),F.fish]]);F.empty=!F.fish||left(w.x,w.z)<=0;const s=F.empty?null:takeS(w.x,w.z),own=F.fish&&F.fish.bait===baseBait(i)?.75:1;F.wt=(s?4+random()*5:11+random()*13)*own*(hook.fast||1);if(F.empty)F.wt=14+random()*4;F.came=s;F.an=null;warm(F.fish)}
/* 魚從水裡跳出來，停在眼前 */
function show(dt){const h=held,c=X.camera;h.t+=dt;U.value+=dt;H.lock=true;const len=max(.13,h.cm/100),wide=(h.f.top?1.15:1)*len,as=c.aspect,tan=Math.tan(c.fov*PI/360),D=max(.5,wide/(2*tan*as*.66),len*.62/(2*tan*.42)),near=min(1,.8/D),k=min(1,h.t/.5),e=k*k*(3-2*k);_a.copy(h.eye).addScaledVector(h.dir,6);_a.y=h.eye.y-.35;c.position.copy(h.cp).lerp(h.eye,e);c.lookAt(_a);const q=c.quaternion.clone();c.quaternion.copy(h.q0).slerp(q,e);
 if(h.g){h.k=min(1,(h.k||0)+dt/.6);const j=h.k,s=j*j*(3-2*j);_b.set(0,-(as<1?.02:.05)*D*near,-D*near).applyQuaternion(c.quaternion).add(c.position);h.g.position.copy(h.from).lerp(_b,s);h.g.position.y+=sin(j*PI)*1.1;h.g.scale.setScalar(len*(1+(near-1)*s));h.g.quaternion.copy(c.quaternion);if(h.f.top){h.g.rotateX(.85);h.g.rotateZ(.06*sin(h.t*1.4))}else{h.g.rotateY(.30*sin(h.t*.9)+.12);h.g.rotateZ(-.10+.05*sin(h.t*2.1))}if(j<1)h.g.rotateZ((1-s)*-1.2)}}
function frame(dt,free){U.value+=F||held?0:dt*.2;shades(dt,!H.cam||!!F);for(let i=drops.length-1;i>=0;i--){const m=drops[i],u=m.userData;u.t+=dt;u.v[1]-=9.8*dt;m.position.x+=u.v[0]*dt;m.position.y=max(u.y,m.position.y+u.v[1]*dt);m.position.z+=u.v[2]*dt;m.material.opacity=max(0,1-u.t/1.2);if(u.t>1.2||!m.parent){m.parent?.remove(m);m.material.dispose();drops.splice(i,1)}}
 if(chg){H.lock=true;chargeStep(dt)}if(F)step(dt);else if(held)show(dt);spT-=dt;if(spT<=0){spT=.3;spot=free&&!F&&!held?look():chg?spot:null}btn.hidden=!(spot&&free&&!F&&!held&&!chg)}
function leave(){if(chg){chg.el.remove();chg=null}if(F){clear(F);F=null}if(held){held.card?.remove();unhold()}H.cam=null;for(const s of [...SH])unS(s);drops.length=0;btn.hidden=true}
btn=Y.chip('fish','🎣 釣魚');btn.addEventListener('pointerdown',e=>{e.preventDefault();chargeOn()});btn.addEventListener('click',e=>{if(e.detail===0&&!chg&&!F&&ready())start(.35)});addEventListener('pointerup',chargeOff);addEventListener('pointercancel',chargeOff);
addEventListener('keydown',e=>{if(!F&&!held)return;if(e.key==='Escape'&&F){e.stopImmediatePropagation();end()}else if((e.key===' '||e.key==='Enter')&&F&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();F.hold=true;press()}},true);addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&F)F.hold=false},true);
Y.fishing=()=>!!(F||held||chg||Y.kunOn);
Y.parts.push({enter(){SH=[];shT=0},leave,frame});
Y.useSpot=use;Y.shade=shade;Y.fishDev={get F(){return F},get held(){return held},get spot(){return spot},look,start,press,pick,pool,left,end,hook,caught,get shades(){return SH},unhold,card};
})();
