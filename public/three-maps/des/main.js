/* 無盡沙漠：流程、任務簿、天色。故事《太陽卡住了》（docs/企劃-沙漠故事.md）。
   工具箱借曠野的（bad/kit.js 的 B）：對話 B.talk、選項 B.ask、現場小遊戲 B.stage、可以按的點 B.press。這裡只管沙漠自己的存檔和流程。
   地形每次重排，所以地點一律用 D.at('oasis') 這種地標名字查，不寫死座標；D.sx 是這次左右有沒有反過來（±1）。 */
(()=>{'use strict';
const D=window.DES,{B}=D,{T,V,X,L,clamp,ease,lerp,pick,wrap,sfx}=B,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2}=Math,ABORT=B.ABORT;
/* ---------- 存檔 ---------- */
const KEY='desert.story.v1',fresh=()=>({v:1,n:{water:0,ship:0,king:0},side:{},got:[],coins:0,part:{},met:{},night:0});
let S=fresh();try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)S={...S,...s,n:{...S.n,...s.n}}}catch{}
D.S=S;D.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};D.wipe=()=>{try{localStorage.removeItem(KEY)}catch{}location.reload()};
D.give=(name,from)=>{if(!S.got.some(g=>g.name===name))S.got.push({name,from});D.save();sfx.good();B.say('獲得　'+name,3200)};
/* ---------- 地點 ---------- */
D.at=s=>X.zone.landmarks.find(o=>o.spot===s);
D.sx=1;const near=(x,z,r=8)=>X.near(x,z,r)||[x,z];D.near=near;
D.pyr=()=>{const o=D.at('pyramid');return o.lookAt||o.marker}; /* 金字塔正中心（marker 是門口的路） */
D.p=(s,dx=0,dz=0)=>{const o=D.at(s);return near(o.x+dx*D.sx,o.z+dz)};
D.gy=(x,z)=>X.zone.ground(x,z);
D.look=(n,x,z)=>{n.face=atan2(x-n.x,z-n.z)};
/* ---------- 人物 ---------- */
D.HOME={asa:['阿薩爺爺','oasis',1.6,-1.4],zaoniang:['棗娘','bazaar',-2.6,-4],xiaosha:['小砂','pyramid',2.0,-2.6],jia:['聖甲','scarab',-3.4,1.2],lion:['守日石獅','sphinx',0,-1]};
D.CAMELS=[['小姐',{c:'#e0b483',rug:'#d8486c',bow:1,bell:1}],['會計',{c:'#c08a54',rug:'#2f6f86',glass:1}],['總務',{c:'#b27a46',rug:'#5d7f56',k:1.08}],['司機',{c:'#cf9d63',rug:'#e6b23c',hat:1}],['警衛',{c:'#9c6a40',rug:'#3b3f63',k:1.12}],['大箱',{c:'#d2a36c',rug:'#a8566f',k:1.04}],['工讀生',{c:'#ecca98',rug:'#4c9a6c',k:.58,baby:1}]];
D.person=(id,x,z,o={})=>{const n=id==='jia'?B.put('jia',x,z,{...o,G:D.scarab(),name:'聖甲'}):B.put(id,x,z,o);if(id==='jia')n.own=(t,dt)=>D.animScarab(n,t,dt);return n};
D.camelAt=(i,x,z,o={})=>{const [name,look]=D.CAMELS[i],n=B.put('camel'+i,x,z,{G:D.camel(look),name,tag:false,...o});n.camel=i;n.own=(t,dt)=>D.animCamel(n,t,dt);return n};
D.lion=()=>{const G=new T.Group();G.userData={name:'守日石獅',h:2.4,body:{userData:{h:9.6}}};const o=D.at('sphinx'),n=B.put('lion',o.marker[0],o.marker[1]+4.5,{G,name:'守日石獅',exact:1,y:D.gy(o.x,o.z)});n.own=()=>{};return n};
D.done=k=>D.MAIN[k].steps.length>0&&S.n[k]>=D.MAIN[k].steps.length;
D.populate=()=>{D.sx=Math.sign(D.at('bazaar').x)||1;D.skyInit();
 for(const id in D.HOME){const [,s,dx,dz]=D.HOME[id];if(id==='lion'){D.lion();continue}const [x,z]=D.p(s,dx,dz),o=D.at(s),n=D.person(id,x,z);D.look(n,o.x,o.z+(id==='zaoniang'?6:4))}
 if(D.done('water'))D.herd();if(D.done('king')){const [x,z]=D.p('bazaar',1.4,-3.6),n=D.person('king',x,z);D.look(n,x,z+5)}
 D.onPlace.forEach(f=>f());D.skySnap(S.night&&D.done('king')?2:0)};
D.onPlace=[];
D.herd=()=>{D.CAMELS.forEach((c,i)=>{if(B.byName(c[0]))return;const a=.6+i*.62,[x,z]=D.p('oasis',-7+4.2*sin(a*1.7),-3+5*cos(a*1.3)+i*.4);const n=D.camelAt(i,x,z,{walk:3,face:random()*6});n.G.userData.sit=i===4||i===1})};
/* ---------- 天色：0 下午、1 黃昏、2 晚上 ---------- */
const col=c=>new T.Color(c).convertSRGBToLinear();
const SKY=[{dust:'#efceab',horizon:'#cce7ee',zenith:'#2f64be',highBlue:'#649fe1',sunlight:'#ffefca',cirrus:'#f3f8f6',fog:'#edc5b4',fd:.0072,sun:'#ffdfaa',si:1.06,amb:'#ffebde',gnd:'#b791a7',ai:.65,ci:.22,st:0},
 {dust:'#ff9a5c',horizon:'#ffb06a',zenith:'#4a4a94',highBlue:'#c26a8c',sunlight:'#ffd27a',cirrus:'#ffc0a0',fog:'#e8936a',fd:.0076,sun:'#ff9a55',si:.92,amb:'#ffc3a8',gnd:'#8a5a7a',ai:.55,ci:.2,st:.06},
 {dust:'#2a3560',horizon:'#1f2c58',zenith:'#070d28',highBlue:'#121d46',sunlight:'#24305c',cirrus:'#3a4674',fog:'#1f2a52',fd:.0062,sun:'#a9bcff',si:.36,amb:'#8fa0e0',gnd:'#4a4470',ai:.5,ci:.16,st:1}].map(o=>{for(const k in o)if(typeof o[k]==='string')o[k]=col(o[k]);return o});
const starDome=()=>{const m=new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{k:{value:0},tm:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float k,tm;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 n=normalize(d);float e=n.y;vec3 q=n*58.;float r=h(floor(q));vec3 f=fract(q)-.5;float band=smoothstep(.46,.0,abs(dot(n,normalize(vec3(.62,.38,.55)))));float s=step(.968,r)*smoothstep(.25,.0,length(f))*(.7+.3*sin(tm*1.1+r*90.));vec3 q2=n*124.;s+=step(.962-.07*band,h(floor(q2)))*smoothstep(.32,.0,length(fract(q2)-.5))*.5;
 vec3 c=vec3(1.,.95,.86)*s*smoothstep(.0,.16,e)+vec3(.11,.09,.17)*band*band*smoothstep(.02,.34,e);gl_FragColor=vec4(c*k,1.);}`});const o=new T.Mesh(new T.SphereGeometry(330,40,22),m);o.renderOrder=-890;o.frustumCulled=false;return o};
let sky=null;D.tod=0;let now=0;
D.skyInit=()=>{const s=B.scene,f=n=>{let r=null;s.traverse(o=>{if(!r&&o.name===n)r=o});return r},dome=f('晴藍沙漠與行雲');let cool=null;s.traverse(o=>{if(o.isDirectionalLight&&o.name!=='Preview Sun'&&!cool)cool=o});const stars=starDome();stars.visible=false;s.add(stars);sky={u:dome&&dome.material.uniforms,sun:f('Preview Sun')||(()=>{let r;s.traverse(o=>{if(o.isDirectionalLight&&!r)r=o});return r})(),amb:f('Preview Ambient')||(()=>{let r;s.traverse(o=>{if(o.isHemisphereLight&&!r)r=o});return r})(),cool,stars,dir:dome&&dome.material.uniforms.sunDir.value.clone(),lamps:[]};D.sky=sky};
D.sunDrop=0; /* 0 原本的高度，1 剛好碰到地平線 */
const applySky=()=>{if(!sky)return;const i=min(1,floor(now)),q=clamp(now-i),a=SKY[i],b=SKY[i+1],mix=k=>a[k].clone().lerp(b[k],q),n=k=>lerp(a[k],b[k],q);const u=sky.u;if(u){for(const k of['dust','horizon','zenith','highBlue','sunlight','cirrus'])u[k].value.copy(mix(k));const d=sky.dir.clone(),dy=lerp(d.y,-.07,D.sunDrop);const h=Math.sqrt(max(.001,1-dy*dy))/hypot(d.x,d.z);u.sunDir.value.set(d.x*h,dy,d.z*h)}
 sky.sun.color.copy(mix('sun'));sky.sun.intensity=n('si');sky.amb.color.copy(mix('amb'));sky.amb.groundColor.copy(mix('gnd'));sky.amb.intensity=n('ai');if(sky.cool)sky.cool.intensity=n('ci');const s=B.scene;s.fog.color.copy(mix('fog'));s.fog.density=n('fd');if(s.background&&s.background.isColor)s.background.copy(mix('fog'));sky.stars.material.uniforms.k.value=n('st')*(D.starK??1);sky.stars.visible=now>1.02;for(const l of sky.lamps)l.material.opacity=.8*clamp(now-1)};
D.skySnap=v=>{D.tod=now=v;D.sunDrop=v>=1?1:0;applySky()};
D.skyTo=async(v,ms=3000)=>{D.tod=v;D.skyV=abs(v-now)/(ms/1000);await B.wait(ms)};D.skyNow=()=>now;D.skyForce=v=>{now=v;applySky()};D.skyApply=applySky;
/* ---------- 大任務 ---------- */
D.ORDER=['water','ship','king'];
D.MAIN={water:{no:'一',name:'七隻駱駝',gift:'旅人頭巾、駱駝鈴鐺',end:'水回來了，駱駝也回來了',steps:[]},ship:{no:'二',name:'早上開船，下午開沙',gift:'船長帽、沉船模型',end:'原來這裡以前是海',steps:[]},king:{no:'三',name:'倒過來的金字塔',gift:'小國王的金冠、星砂沙漏',end:'晚安，沙漠',steps:[]}};
D.SIDE=[];let busy=false,side=null,cool=1.6,rest=null;
Object.defineProperties(D,{busy:{get:()=>busy},side:{get:()=>side}});
const cur=()=>{for(const k of D.ORDER)if(!D.done(k))return {k,m:D.MAIN[k],n:S.n[k],step:D.MAIN[k].steps[S.n[k]]};return null};D.cur=cur;
async function runStep(fn,after){const id=B.run();busy=true;try{await fn(id);if(id!==B.run())return false;busy=false;await after();return true}catch(e){if(e!==ABORT){console.error(e);D.err=String(e&&e.message||e)}return false}finally{if(id===B.run())busy=false}}
function startMain(){const c=cur();if(!c||busy||side)return;if(rest){if(hypot(X.x-rest[0],X.z-rest[1])<5)return;rest=null}
 if(c.n===0&&!S.met['t_'+c.k]){S.met['t_'+c.k]=1;D.save();cool=3.4;B.title('大任務'+c.m.no,c.m.name);return}
 runStep(id=>c.step.run(id),async()=>{if(S.n[c.k]!==c.n)return;S.n[c.k]=c.n+1;D.goal=null;D.save();if(D.done(c.k)){sfx.fanfare();B.title('大任務'+c.m.no+'　完成',c.m.end);c.m.gift.split('、').forEach((g,i)=>setTimeout(()=>D.give(g,c.m.name),1500+i*1900));S.coins+=c.m.coin||600;D.save();cool=6}}).then(ok=>{if(cool<1)cool=ok?.4:1.2;if(!ok&&!side)rest=[X.x,X.z]})}
D.startSide=async s=>{if(S.side[s.id]&&!s.again)return;side=s;B.abort();D.goal=null;rest=null;const before=!!S.side[s.id];const ok=await runStep(id=>s.run(id,before),async()=>{if(!before){S.side[s.id]=1;S.coins+=s.coin||120;D.give(s.gift,s.name);await B.wait(700);B.say('小任務完成　'+Object.keys(S.side).length+' / '+D.SIDE.length+'　・　'+s.gift,3400)}else{sfx.good();B.say('玩得真好！')}});side=null;D.goal=null;s.clean&&s.clean();D.back();cool=.8;return ok};
D.quit=()=>{const s=side;B.abort();side=null;s?.clean&&s.clean();busy=false;D.goal=null;cool=.6;rest=[X.x,X.z];B.say('先放下了，隨時可以再回來。')};
/* 叫人跑過來：小任務在別的地方玩完，委託人跑過來講話，結束後回原位 */
let away=[];D.back=()=>{for(const [n,x,z,f] of away)if(n.G.parent){n.x=x;n.z=z;n.face=f;n.home=[x,z];n.path=null;n.G.position.set(x,D.gy(x,z),z)}away=[]};
D.come=async name=>{const n=B.byName(name);if(!n)return;if(hypot(n.x-X.x,n.z-X.z)>5&&!away.some(a=>a[0]===n))away.push([n,n.x,n.z,n.face]);else if(hypot(n.x-X.x,n.z-X.z)<=5)return;const a=X.yaw,p=D.near(X.x+sin(a+.9)*6,X.z-cos(a+.9)*6,5),q=D.near(X.x+sin(a)*2.5,X.z-cos(a)*2.5,3);n.x=p[0];n.z=p[1];n.G.position.set(p[0],D.gy(...p),p[1]);n.G.userData.run=1;await B.goTo(n,q[0],q[1],5.6);n.G.userData.run=0;B.faceMe(n)};
/* 找人說話：走過去、按按鈕 */
/* 演戲中間停一下，這時候玩家不能走開或接別的任務 */
D.hold=async(id,ms)=>{B.lock=true;document.body.classList.add('bdtalk');try{await B.wait(ms)}finally{B.lock=false;document.body.classList.remove('bdtalk')}B.alive(id)};
/* 按到了就把方向指示收起來（後面通常是演戲） */
const off=p=>p.then(v=>{if(D.goal)D.goal={text:D.goal.text};return v});D.press=(...a)=>off(B.press(...a));D.reach=(...a)=>off(B.reach(...a));
D.meet=(id,name,label)=>{const n=B.byName(name);D.goal={text:D.goal?.text,at:()=>[n.x,n.z]};return D.press(id,label||'跟'+name+'說話',()=>name==='守日石獅'?[D.at('sphinx').x,D.at('sphinx').z]:[n.x,n.z],name==='守日石獅'?8:3.8)};
D.set=(text,at)=>{D.goal={text,at}};
/* ---------- 小姐載你 ---------- */
D.PLACES=[['gate','風沙石門'],['oasis','回音綠洲'],['pyramid','沉砂金字塔'],['orrery','追日星盤'],['scarab','聖池'],['dhow','沉船'],['bazaar','棗椰市集'],['sphinx','守日石獅'],['pylons','太陽神殿'],['light','燈塔・老碼頭'],['village','鴿子村'],['kiosk','湖邊涼亭'],['quarry','採石場'],['colossi','兩尊大石像'],['avenue','公羊大道'],['fallen','倒下的大石像']];
D.rideTo=async s=>{if(s==='pit')return D.ridePit();const o=D.at(s);B.lock=true;await B.fade(async()=>{for(let i=0;i<4;i++){B.tone(988,.2,'triangle',.05,i*.22);B.noise(.09,500,.06,.7,i*.22+.1)}await B.wait(900);const k=o.lookAt||o.marker;X.put(o.x,o.z,k[0],k[1]);B.camReset()},500,'#d9a261');B.lock=false;B.say(pick(['小姐收了一顆椰棗。','小姐看了你一眼，走了。','小姐嘆了一口氣。','小姐說不用謝。（你猜的）']),2200)};
/* 把玩家帶著走，但鏡頭不動（X.put 會把鏡頭搬到玩家眼睛的位置） */
D.carry=(x,z)=>{const c=X.camera,p=c.position.clone(),r=c.quaternion.clone();X.put(x,z);c.position.copy(p);c.quaternion.copy(r)};
/* ---------- 每一格 ---------- */
let hudT=0,placed=null;const goalEl=document.createElement('div');goalEl.className='goal des';goalEl.hidden=true;B.ui.append(goalEl);
B.onPopulate.push(z=>{if(z==='desert'){D.populate();placed=B.scene;busy=false;side=null;rest=null;cool=1.8;D.goal=null}});
B.onLeave.push(z=>{if(z==='desert'){sky=null;D.onQuit&&D.onQuit();goalEl.hidden=true;document.body.classList.remove('des');D.goal=null;busy=false;side=null}});
B.onFrame.push((t,dt)=>{if(B.zone!=='desert'||placed!==B.scene)return;document.body.classList.add('des');B.ui.classList.add('des');if(sky){if(abs(now-D.tod)>.001){now+=clamp(D.tod-now,-dt*(D.skyV||.4),dt*(D.skyV||.4));applySky()}sky.stars.position.copy(X.camera.position);sky.stars.material.uniforms.tm.value=t}
 cool-=dt;if(!B.busy&&!B.side&&!busy&&!side&&cool<0&&!q('.book').offsetParent&&!D.inside){cool=.8;startMain()}for(const f of D.tick)f(t,dt);
 for(const n of B.cast)n.bang=!side&&D.SIDE.some(s=>s.who===n.name&&!S.side[s.id]&&(!s.need||s.need()));
 hudT-=dt;if(hudT<0){hudT=.16;hud()}});
D.tick=[];const q=s=>B.ui.querySelector(s);
const hud=()=>{goalEl.hidden=!!(B.play&&!B.play.walk)||!q('.talk').hidden||!q('.letter').hidden||!!D.inside||B.lock;const c=cur();let a,b,at;if(side){a='小任務・'+side.name;b=D.goal?.text||side.do}else if(c){a='大任務'+c.m.no+'・'+c.m.name;b=D.goal?.text||c.step.do}else{a='無盡沙漠';b='故事走完了。'+(D.SIDE.length>Object.keys(S.side).length?'還有小任務可以找大家玩':'可以再找大家玩')}at=D.goal?.at&&B.pos(D.goal.at);
 const h='<small>'+a+'</small><b>'+(b||'')+'</b>'+(at&&hypot(at[0]-X.x,at[1]-X.z)>5?'<small class="w">'+B.way(at)+'</small>':'')+'<div><button data-d="book">任務簿</button>'+(side?'<button data-d="quit">先放下</button>':'')+(!side&&D.done('water')?'<button data-d="ride">叫小姐</button>':'')+(!side&&D.huntBtn?D.huntBtn():'')+'</div>';if(goalEl.dataset.h!==h){goalEl.dataset.h=h;goalEl.innerHTML=h}};
/* 走近的人：可以接小任務、或聊聊（聊聊由 bad/main.js 用 B.TALK 處理） */
const sign=B.signAct;B.signAct=list=>{if(B.zone!=='desert'){sign&&sign(list);return}if(B.busy||B.side||D.inside)return;if(!side){for(const s of D.SIDE){if(S.side[s.id]||s.need&&!s.need())continue;const n=B.byName(s.who);if(!n)continue;const a=s.who==='守日石獅'?D.at('sphinx'):n,d=hypot(a.x-X.x,a.z-X.z);if(d<(s.who==='守日石獅'?8:3.8)){for(let i=list.length;i--;)if(list[i].label==='跟'+s.who+'聊聊')list.splice(i,1);list.push({d:d+.6,label:s.name,go:()=>D.startSide(s)})}}
  if(rest&&!busy&&cur())list.push({d:9,label:'繼續大任務',go:()=>{rest=null;cool=-1}})}for(const f of D.acts)f(list)};D.acts=[];
/* ---------- 任務簿 ---------- */
D.book=()=>{const b=q('.book');b.hidden=false;B.lock=true;const c=cur();const card=k=>{const m=D.MAIN[k],f=D.done(k),on=c&&c.k===k,lock=!f&&!on;return '<div class="m'+(on?' on':'')+'"><h3>'+(lock?'？？？':m.name)+'</h3><div class="p"><i style="width:'+S.n[k]/m.steps.length*100+'%"></i></div>'+(lock?'<small>先做完前一個大任務</small>':'<small>獎勵　'+m.gift+'</small>')+(f?'<em>完成</em>':on?'<em>正在進行</em>':'')+'</div>'};
 b.innerHTML='<article><button class="x" data-d="close">關閉</button><h2>無盡沙漠</h2>'+(D.bookTop?D.bookTop():'')+'<div class="ms">'+D.ORDER.map(card).join('')+'</div><h4>小任務　'+Object.keys(S.side).length+' / '+D.SIDE.length+'</h4><ul>'+D.SIDE.map(s=>'<li><span>'+s.name+'<small>'+s.who+'　・　'+s.gift+'</small></span>'+(S.side[s.id]?(s.again?'<button data-ds="'+s.id+'">再玩一次</button>':'<em>完成</em>'):s.need&&!s.need()?'<em>還不能玩</em>':'<button data-ds="'+s.id+'">過去找他</button>')+'</li>').join('')+'</ul><h4>收到的東西　'+S.got.length+'</h4><p>'+(S.got.map(g=>g.name).join('、')||'還沒有')+'</p>'+(D.bookBag?D.bookBag():'')+(D.done('king')?'<p><button data-d="night">'+(S.night?'換成下午':'換成晚上')+'</button></p>':'')+'<h4>測試用（正式版會拿掉）</h4><p><button data-d="skip">跳過這一步</button> <button data-d="back">退回一步</button> <button data-d="wipe">全部重來</button> <button data-d="snd">'+(B.S.mute?'打開聲音':'關掉聲音')+'</button></p>'+(D.bookTest?D.bookTest():'')+'</article>'};
D.rideBook=()=>{const b=q('.book');b.hidden=false;B.lock=true;b.innerHTML='<article><button class="x" data-d="close">關閉</button><h2>小姐載你去哪裡？</h2><p>一顆椰棗，她自己會找錢。</p><ul>'+(D.pit&&D.pit()?[['pit','大坑（沉船）']]:[]).concat(D.PLACES.filter(([s])=>D.at(s))).map(([s,n])=>'<li><span>'+n+'</span><button data-dr="'+s+'">過去</button></li>').join('')+'</ul></article>'};
const close=()=>{q('.book').hidden=true;B.lock=!q('.talk').hidden||!!(B.play&&!B.play.walk)};D.closeBook=close;
B.ui.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||B.zone!=='desert')return;const d=b.dataset;if(d.dr){close();if(!B.play)D.rideTo(d.dr);return}if(d.ds){const s=D.SIDE.find(s=>s.id===d.ds);close();const n=B.byName(s.who),a=s.who==='守日石獅'?[D.at('sphinx').x,D.at('sphinx').z]:near(n.x+sin(n.face)*2.4,n.z+cos(n.face)*2.4,4);B.abort();busy=false;X.put(a[0],a[1],n.x,n.z);if(S.side[s.id])D.startSide(s);return}
 const a=d.d;if(!a)return;if(a==='book')D.book();else if(a==='ride')D.rideBook();else if(a==='close')close();else if(a==='quit')D.quit();else if(a==='wipe')D.wipe();else if(a==='snd'){B.mute(!B.S.mute);D.book()}else if(a==='night'){S.night=S.night?0:1;D.save();close();D.sunDrop=S.night?1:0;D.skyTo(S.night?2:0,2600)}else if(a==='skip'||a==='back'){const c=cur();close();B.abort();busy=false;side=null;if(a==='skip'&&c){S.n[c.k]++;}else if(a==='back'){const k=c&&(S.n[c.k]>0||c.k==='water')?c.k:c?D.ORDER[D.ORDER.indexOf(c.k)-1]:'king';S.n[k]=max(0,S.n[k]-1)}S.part={};D.goal=null;D.save();cool=.5;X.enter('desert')}});
const menu=document.getElementById('menu'),om=menu&&menu.onclick;if(menu)menu.onclick=e=>B.zone==='desert'?D.book():om&&om.call(menu,e);
const h=window.LakeHook;window.LakeHook={get paused(){return !!D.inside||h.paused},get lock(){return h.lock},set lock(v){h.lock=v},owns:z=>z==='desert'||h.owns(z),frame:(t,dt)=>h.frame(t,dt)};
addEventListener('visibilitychange',()=>{if(document.hidden)D.save()});
/* 站著也有事做：冒一句話 */
D.MUMBLE={阿薩爺爺:['一隻……兩隻……','三隻……我數到哪了','好亮','（打呵欠）'],棗娘:['起錨囉——','椰棗！剛下船的椰棗！','右舷有空位','（打呵欠）'],小砂:['我的尺呢','三公分……三公分','這塊石頭是石頭','（打呵欠）'],聖甲:['唉——','左邊一點……右邊一點','不是這裡','我有修過'],守日石獅:['好癢','有人嗎','下午好','下午好，又是下午好']};
const mum={};B.onFrame.push((t,dt)=>{if(B.zone!=='desert'||B.lock)return;for(const n of B.cast){const l=D.MUMBLE[n.name];if(n.bub>0)n.bub-=dt;if(!l||n.path||n.hold>0||n.quiet)continue;mum[n.name]=(mum[n.name]??3+random()*8)-dt;if(mum[n.name]<0){mum[n.name]=8+random()*10;if(hypot(n.x-X.x,n.z-X.z)<(n.name==='守日石獅'?34:15)){n.say=pick(l);n.bub=3;n.G.userData.speak=1}}}});
})();
