/* 寂寞曠野：工具箱。介面、對話、聲音、人物、現場小遊戲的鏡頭與按鈕。
   小遊戲一律在場景裡玩（B.stage）：鏡頭移到真的東西前面，手指直接碰它。c.auto() 給測試機器人用。 */
(()=>{'use strict';
const L=window.Lake,X=L.ctx,T=THREE,F=window.LakeFolk;
const {sin,cos,PI,hypot,min,max,abs,floor,random,atan2,tan}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t,pick=a=>a[floor(random()*a.length)];
const wrap=a=>atan2(sin(a),cos(a)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const B=window.BD={L,X,T,F,clamp,ease,lerp,pick,wrap,V,lock:false,zone:'',scene:null,quick:false,face:null,play:null,rig:null};
/* ---------- 存檔 ---------- */
const KEY='badlands.story.v1';
const fresh=()=>({v:1,train:0,bones:0,mail:0,track:'train',part:{},side:{},got:[],coins:0,stamp:{},day:0,met:{}});
let S=fresh();try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)S={...S,...s}}catch{}
B.S=S;B.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};B.wipe=()=>{try{localStorage.removeItem(KEY)}catch{}location.reload()};
B.today=()=>floor((Date.now()+8*3600e3)/864e5)+(S.day||0); /* 台灣日期；S.day 是測試用的「變成明天」 */
/* ---------- 介面 ---------- */
const ui=document.createElement('div');ui.id='bd';ui.hidden=true;
ui.innerHTML='<div class="bars"><i></i><i></i></div><div class="tags"></div><div class="goal" hidden></div><div class="meter" hidden><span></span><div><i></i><b></b></div></div><div class="card"></div><div class="act"></div><div class="msg"></div><div class="mid"></div><div class="play" hidden><p></p><div class="btns"></div><button class="out" type="button">先離開</button></div><div class="fade"></div><div class="talk" hidden></div><div class="letter" hidden></div><div class="book" hidden></div>';
document.body.append(ui);const q=s=>ui.querySelector(s);B.ui=ui;B.q=q;
let msgT;B.say=(s,ms=2600)=>{const m=q('.msg');m.textContent=s;m.classList.add('on');clearTimeout(msgT);msgT=setTimeout(()=>m.classList.remove('on'),ms)};
B.mid=(s,ms=1100,cls='')=>{for(const o of [...q('.mid').children])if(o.className===cls)o.remove();const m=document.createElement('span');m.textContent=s;m.className=cls;m.style.animationDuration=ms+'ms';q('.mid').append(m);setTimeout(()=>m.remove(),ms)};
B.wait=ms=>new Promise(r=>setTimeout(r,B.quick?min(ms,40):ms));
B.fade=async(fn,ms=520,color='#2a1712')=>{const f=q('.fade');f.style.background=color;f.classList.add('on');await B.wait(ms);try{await fn()}finally{await B.wait(140);f.classList.remove('on');await B.wait(300)}};
B.cine=on=>ui.classList.toggle('cine',!!on);
B.meter=(label,v,color='#ffcf6b',mark=null)=>{const m=q('.meter');if(label==null){m.hidden=true;return}m.hidden=false;m.firstChild.textContent=label;const i=m.querySelector('i'),b=m.querySelector('b');i.style.width=clamp(v)*100+'%';i.style.background=color;b.hidden=mark==null;if(mark!=null){b.style.left=mark[0]*100+'%';b.style.width=(mark[1]-mark[0])*100+'%'}};
/* ---------- 聲音：全部當場合成 ---------- */
let ac,master;const ear=()=>{try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=S.mute?0:1;master.connect(ac.destination)}if(ac.state==='suspended')ac.resume()}catch{}return ac};
addEventListener('pointerdown',ear,{passive:true});B.mute=v=>{S.mute=v?1:0;B.save();if(master)master.gain.value=v?0:1};
const tone=(f,d=.3,type='sine',v=.12,at=0,to)=>{const a=ac;if(!a||a.state!=='running')return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(max(20,to),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.05)};
let nb;const noise=(d=.3,f=900,v=.08,Q=.8,at=0,type='bandpass',to)=>{const a=ac;if(!a||a.state!=='running')return;if(!nb){nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=random()*2-1}const t=a.currentTime+at,s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=Q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b).connect(g).connect(master);s.start(t,random());s.stop(t+d+.05)};
/* 持續的聲音：回傳 {set(頻率,音量),stop()} */
const hum=(f,type='sine',v=.1,filter)=>{const a=ac;if(!a||a.state!=='running')return {set(){},stop(){}};const o=type==='noise'?a.createBufferSource():a.createOscillator(),g=a.createGain(),n=a.createBiquadFilter();if(type==='noise'){noise(.01,1,.0001);o.buffer=nb;o.loop=true;n.type='bandpass';n.frequency.value=f;n.Q.value=filter||.7}else{o.type=type;o.frequency.value=f;n.type='lowpass';n.frequency.value=filter||2400}g.gain.value=0;g.gain.setTargetAtTime(v,a.currentTime,.05);o.connect(n).connect(g).connect(master);o.start();return {set(f2,v2){const t=a.currentTime;if(f2)(type==='noise'?n.frequency:o.frequency).setTargetAtTime(f2,t,.03);if(v2!=null)g.gain.setTargetAtTime(v2,t,.04)},stop(){g.gain.setTargetAtTime(0,a.currentTime,.07);o.stop(a.currentTime+.6)}}};
B.tone=tone;B.noise=noise;B.hum=hum;
B.sfx={
 tap(){noise(.05,2400,.05,1.2)},knock(k=1){noise(.07,300+900*k,.16,2.2);tone(110+260*k,.09,'triangle',.2)},
 good(){[523,659,784,1047].forEach((f,i)=>tone(f,.4,'triangle',.11,i*.09))},bad(){tone(220,.25,'sawtooth',.06,0,120)},coin(){tone(988,.1,'square',.04);tone(1319,.3,'square',.04,.09)},
 fanfare(){[392,523,659,784,659,784,1047].forEach((f,i)=>{tone(f,.34,'triangle',.12,i*.15);tone(f/2,.34,'sawtooth',.03,i*.15)})},
 moo(p=1){tone(165*p,.95,'sawtooth',.075,0,118*p);tone(84*p,.95,'triangle',.12,0,62*p)},cluck(n=2){for(let i=0;i<n;i++)tone(620+random()*260,.07,'square',.045,i*.13,420)},crow(){[[620,.16],[820,.14],[980,.4]].forEach(([f,d],i)=>tone(f,d,'sawtooth',.06,[0,.17,.32][i],f*(i===2?.72:1.05)))},
 squawk(){tone(1200,.14,'sawtooth',.05,0,700);tone(1500,.2,'sawtooth',.04,.13,900)},boing(){tone(180,.4,'sine',.18,0,520)},drop(){tone(700,.35,'sine',.1,0,120)},
 whistle(d=.7,duck){(duck?[311,466,698]:[466,554,698,932]).forEach((f,i)=>{tone(f*(duck?1.13:1),d,duck?'sawtooth':'triangle',.07,0,f*(duck?.6:1.01))});noise(d,1900,.035,.6)},
 chuff(v=1){noise(.16,420,.13*v,.7);noise(.2,1500,.03*v,.6)},steam(d=.8){noise(d,3200,.07,.5,0,'highpass')},clang(){[830,1240,1987].forEach((f,i)=>tone(f,.5-.1*i,'square',.03));noise(.05,3200,.1)},dirt(){noise(.16,700,.1,.7)},crack(){noise(.09,2600,.16,1.6);tone(140,.1,'square',.06)},wind(){noise(1.6,480,.06,.5,0,'bandpass',260)},splash(){noise(.4,1100,.12,.6,0,'bandpass',500)},pluck(f=220,v=.12){tone(f,.9,'triangle',v);tone(f*2.01,.5,'sine',v*.3)},bell(f=660){tone(f,1.6,'sine',.12);tone(f*2.76,.9,'sine',.04)},clap(){noise(.06,1500,.13,.9)},boom(){tone(72,.6,'sine',.32,0,34);noise(.3,160,.2,.7)}};
/* ---------- 流程：中途離開會丟 ABORT ---------- */
const ABORT=B.ABORT=Symbol('abort');let run=0;B.run=()=>run;B.alive=id=>{if(id!==run)throw ABORT};
let next=null;const talkBox=q('.talk');
const voice={};B.voice=voice; /* 名字→說話的音高 */
B.talk=async(id,lines)=>{B.lock=true;document.body.classList.add('bdtalk');try{for(const l0 of lines){B.alive(id);if(l0==null)continue;if(typeof l0==='function'){await l0();continue}
  const m=/^([^｜（「]{1,8})｜([\s\S]*)$/.exec(l0),who=m?m[1]:'',text=m?m[2]:l0;const n=who&&B.byName(who);if(n){B.face=n;n.G.userData.speak=min(3.2,.5+text.length*.07);n.hold=4;B.faceMe(n)}
  talkBox.hidden=false;talkBox.innerHTML='<b></b><p></p><i>▾</i>';talkBox.children[0].textContent=who;const p=talkBox.children[1];if(!who)p.className='n';let k=0,done=false;const vp=voice[who]||0;
  const type=setInterval(()=>{k+=1;p.textContent=text.slice(0,k);if(vp&&k%2)tone(vp*(1+.12*random()),.05,'triangle',.028);if(k>=text.length){done=true;clearInterval(type)}},B.quick?1:27);
  await new Promise(r=>{next=()=>{if(!done){done=true;clearInterval(type);p.textContent=text;return}next=null;r()};if(B.quick)setTimeout(()=>{if(next){next();next&&next()}},12)});clearInterval(type)}B.alive(id)}
 finally{talkBox.hidden=true;next=null;B.lock=!!B.play&&!B.play.walk;B.face=null;document.body.classList.remove('bdtalk')}};
B.ask=async(id,line,opts)=>{B.lock=true;document.body.classList.add('bdtalk');const m=/^([^｜（「]{1,8})｜([\s\S]*)$/.exec(line),who=m?m[1]:'',n=who&&B.byName(who);if(n){B.face=n;n.G.userData.speak=1.6;n.hold=9;B.faceMe(n)}talkBox.hidden=false;talkBox.innerHTML='<b></b><p></p><div class="opt"></div>';talkBox.children[0].textContent=who;talkBox.children[1].textContent=m?m[2]:line;next=()=>{};
 try{const v=await new Promise((res,rej)=>{opts.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=o;b.onclick=e=>{e.stopPropagation();B.sfx.tap();res(i)};talkBox.children[2].append(b)});B.askKill=()=>rej(ABORT);if(B.quick)setTimeout(()=>res(B.askPick?B.askPick(line,opts):0),20)});B.alive(id);return v}
 finally{B.askKill=null;talkBox.hidden=true;next=null;B.lock=!!B.play&&!B.play.walk;B.face=null;document.body.classList.remove('bdtalk')}};
talkBox.onclick=()=>next&&next();
addEventListener('keydown',e=>{if(ui.hidden)return;if(!talkBox.hidden&&['Enter',' ','e','E'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();next&&next()}else if((e.key==='e'||e.key==='E')&&acts[0]&&!B.lock)acts[0].go()},true);
/* 信紙：整張信給玩家看 */
B.letter=async(id,text,sign='',o={})=>{B.lock=true;const l=q('.letter');l.hidden=false;l.innerHTML='<article class="'+(o.cls||'')+'"><p></p><small></small><button type="button">收好</button></article>';l.querySelector('p').textContent=text;l.querySelector('small').textContent=sign;noise(.25,2600,.05,.7);await new Promise((r,j)=>{l.querySelector('button').onclick=r;B.askKill=()=>j(ABORT);if(B.quick)setTimeout(r,30)}).finally(()=>{l.hidden=true;B.lock=!!B.play&&!B.play.walk;B.askKill=null});B.alive(id)};
/* ---------- 可以按的點 ---------- */
let points=[],acts=[];B.points=()=>points;B.acts=()=>acts;
const addPoint=o=>{points.push(o);return o},drop=o=>{points=points.filter(p=>p!==o)};B.addPoint=addPoint;B.drop=drop;
const pos=a=>typeof a==='function'?a():Array.isArray(a)?a:a&&a.x!=null?[a.x,a.z]:null;B.pos=pos;
B.press=(id,label,at,r=3.2,o={})=>new Promise((res,rej)=>{const p=addPoint({label,at,r,run:id,...o,fn:()=>{drop(p);res(true)},kill:()=>{drop(p);rej(ABORT)}})});
B.reach=(id,at,r=3.4,o={})=>new Promise((res,rej)=>{const p=addPoint({at,r,run:id,auto:1,...o,fn:()=>{drop(p);res(true)},kill:()=>{drop(p);rej(ABORT)}})});
/* 好幾個地方任選一個：list=[{k,label,at,r}] → 回傳選到的那個 */
B.choose=(id,list)=>new Promise((res,rej)=>{const ps=[];const end=()=>ps.forEach(drop);for(const l of list)ps.push(addPoint({label:l.label,at:l.at,r:l.r||3.2,run:id,mark:l.mark,multi:1,fn:()=>{end();res(l)},kill:()=>{end();rej(ABORT)}}))});
/* ---------- 人物、動物 ---------- */
B.cast=[];B.byName=n=>B.cast.find(c=>c.name===n);B.faceMe=n=>{n.face=atan2(X.x-n.x,X.z-n.z)};
B.snap=(x,z)=>X.near(x,z,14)||[x,z];
B.put=(id,x,z,o={})=>{const G=o.G||B.makeFolk(id,o.look);if(!o.exact)[x,z]=B.snap(x,z);const n={id,G,x,z,y:o.y,name:o.name??G.userData.name??'',face:o.face??0,home:[x,z],tag:o.tag!==false,walk:o.walk?{t:0,a:random()*6,go:false,r:o.walk}:null,...(o.data||{})};G.position.set(x,o.y??X.zone.ground(x,z),z);G.rotation.y=n.face;B.scene.add(G);B.cast.push(n);return n};
B.gone=n=>{if(!n)return;n.G.parent?.remove(n.G);B.cast=B.cast.filter(c=>c!==n)};
B.goTo=(n,x,z,v=2.6,near=.3)=>new Promise(r=>{n.path={x,z,v,near,r,t:0}}); 
/* 演戲時把玩家帶過去（鏡頭會跟著人看） */
B.goPlayer=(x,z,lx,lz)=>X.put(x,z,lx,lz);
B.extras=[];B.extra=(o,x,y,z)=>{if(x!=null)o.position.set(x,y??X.zone.ground(x,z),z);B.scene.add(o);B.extras.push(o);return o};B.unextra=o=>{o.parent?.remove(o);B.extras=B.extras.filter(e=>e!==o)};
/* ---------- 畫面上的標記 ---------- */
const v3=V();B.toScreen=(x,y,z)=>{v3.set(x,y,z).project(X.camera);return [(v3.x*.5+.5)*innerWidth,(-.5*v3.y+.5)*innerHeight,v3.z]};
B.marks=[]; /* {x,y,z,html,far} 每格自己更新 */
/* ---------- 現場小遊戲 ---------- */
const playEl=q('.play');const camP=V(),camQ=new T.Quaternion(),mt=new T.Matrix4(),up=V(0,1,0);let camOn=0,fov0=null;
B.stage=async(id,o,fn)=>{B.alive(id);if(B.play)B.play.done(false);
 const c={walk:!!o.walk,over:false,objs:[],t:0,o};B.play=c;B.lock=!o.walk;document.body.classList.toggle('bdplay',!o.walk);ui.classList.toggle('wk',!!o.walk);playEl.hidden=false;playEl.className='play'+(o.walk?' walk':'')+(o.cls?' '+o.cls:'');const p=playEl.querySelector('p'),bt=playEl.querySelector('.btns'),out=playEl.querySelector('.out');bt.innerHTML='';
 c.el=playEl;c.hint=s=>{p.textContent=s||'';p.hidden=!s;p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')};c.hint(o.hint);c.mid=B.mid;c.wait=B.wait;
 c.add=(m,x,y,z)=>{if(x!=null)m.position.set(x,y,z);B.scene.add(m);c.objs.push(m);return m};c.take=m=>{m.parent?.remove(m);c.objs=c.objs.filter(k=>k!==m)};
 c.btn=(label,f,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();ear();try{b.setPointerCapture(e.pointerId)}catch{}(f.down||f)(e)};b.onpointerup=b.onpointercancel=e=>{e.stopPropagation();f.up&&f.up(e)};b.oncontextmenu=e=>e.preventDefault();bt.append(b);return b};
 c.cam=(cp,look,w,fov)=>{B.rig={p:V(...cp),l:V(...look),w,fov}};if(o.cam)c.cam(o.cam,o.look,o.w,o.fov);
 const rc=new T.Raycaster(),m2=new T.Vector2();c.ray=e=>{m2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);rc.setFromCamera(m2,X.camera);return rc};
 c.near=(e,list,px=80)=>{let b=-1,bd=px;list.forEach((g,i)=>{if(!g)return;const w=g.isVector3?g:g.getWorldPosition(V());const s=B.toScreen(w.x,w.y,w.z);if(s[2]>1)return;const d=hypot(s[0]-e.clientX,s[1]-e.clientY);if(d<bd){bd=d;b=i}});return b};
 c.onY=(e,y)=>{const r=c.ray(e).ray,t=(y-r.origin.y)/r.direction.y;return t>0?r.at(t,V()):null};c.onPlane=(e,n,pt)=>{const pl=new T.Plane().setFromNormalAndCoplanarPoint(n,pt);return c.ray(e).ray.intersectPlane(pl,V())};
 c.hits=(e,list)=>c.ray(e).intersectObjects(list,true);
 let down=false;if(!o.walk){playEl.onpointerdown=e=>{if(e.target!==playEl)return;ear();down=true;try{playEl.setPointerCapture(e.pointerId)}catch{}c.down&&c.down(e)};playEl.onpointermove=e=>{if(c.hover)c.hover(e);if(down)c.move&&c.move(e)};playEl.onpointerup=playEl.onpointercancel=e=>{if(!down)return;down=false;c.up&&c.up(e)}}else playEl.onpointerdown=playEl.onpointermove=playEl.onpointerup=null;
 out.hidden=!!o.noOut;let v;try{v=await new Promise(res=>{c.done=r=>{if(c.over)return;c.over=true;res(r)};out.onclick=e=>{e.stopPropagation();c.done(false)};try{const r=fn(c);r?.catch?.(e=>{if(e!==ABORT)console.error(e);c.done(false)})}catch(e){console.error(e);c.done(false)}})}
 finally{c.over=true;c.end&&c.end();c.objs.forEach(m=>m.parent?.remove(m));if(B.play===c){document.body.classList.remove('bdplay');B.play=null;B.rig=null;playEl.hidden=true;B.lock=false;B.meter(null)}}
 if(v===false)throw ABORT;B.alive(id);return v};
/* 鏡頭：rig 有值就慢慢移過去，沒有就慢慢還給玩家 */
B.applyCam=dt=>{const cam=X.camera;if(fov0==null)fov0=cam.fov;const r=B.rig;if(r){let p=r.p.clone(),d=p.distanceTo(r.l);if(r.w){const f=(r.fov||fov0)*PI/360,need=r.w/(tan(f)*min(1,cam.aspect));if(need>d)p.sub(r.l).multiplyScalar(need/d).add(r.l)}
  mt.lookAt(p,r.l,up);const tq=new T.Quaternion().setFromRotationMatrix(mt);if(r.roll)tq.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),r.roll));if(camOn===0){camP.copy(cam.position);camQ.copy(cam.quaternion)}camOn=1;const k=r.cut?1:min(1,dt*(r.k||4.6));camP.lerp(p,k);camQ.slerp(tq,k);if(r.cut)r.cut=false;cam.position.copy(camP);cam.quaternion.copy(camQ);const ff=r.fov||fov0;if(abs(cam.fov-ff)>.05){cam.fov+=(ff-cam.fov)*min(1,dt*5);cam.updateProjectionMatrix()}}
 else if(camOn>0){camOn=max(0,camOn-dt*2.6);camP.lerp(cam.position,1-camOn);camQ.slerp(cam.quaternion,1-camOn);cam.position.copy(camP);cam.quaternion.copy(camQ);if(abs(cam.fov-fov0)>.05){cam.fov+=(fov0-cam.fov)*min(1,dt*6);cam.updateProjectionMatrix()}}
 if(B.shake>0){B.shake-=dt;const s=min(.12,B.shake*.12);cam.position.x+=(random()-.5)*s;cam.position.y+=(random()-.5)*s}};
B.camReset=()=>{camOn=0;B.rig=null;const cam=X.camera;if(fov0!=null&&cam&&cam.fov!==fov0){cam.fov=fov0;cam.updateProjectionMatrix()}};
/* ---------- 中止 ---------- */
B.abort=()=>{run++;B.lock=false;B.face=null;B.goal=null;const ps=points;points=[];ps.forEach(p=>p.kill&&p.kill());B.play&&B.play.done(false);B.askKill&&B.askKill();talkBox.hidden=true;q('.letter').hidden=true;q('.card').innerHTML='';document.body.classList.remove('bdtalk');B.cine(false);B.rig=null;B.meter(null);B.marks=[];B.cast.forEach(n=>{if(n.path){n.path.r();n.path=null}})};
/* ---------- 每格更新：人物走動、按鈕 ---------- */
const DIR=['北','東北','東','東南','南','西南','西','西北'];
B.way=at=>{const dx=at[0]-X.x,dz=at[1]-X.z;return DIR[(Math.round(atan2(dx,-dz)*4/PI)+8)%8]+'邊　'+Math.ceil(hypot(dx,dz))+' 步'};
B.turn=(n,dt)=>{const dx=n.x-X.x,dz=n.z-X.z,d=hypot(dx,dz);if(d<.4||d>26)return;const hh=n.G.userData.body?.userData?.h||n.h||1.3,h=n.G.position.y+hh*.62-X.elev-1.55,a=atan2(dx,-dz),k=min(1,dt*4.5),e=wrap(a-X.yaw),tp=atan2(h,d)-.09;if(abs(e)>.02||abs(tp-X.pitch)>.02)X.look(X.yaw+e*k,X.pitch+(tp-X.pitch)*k)};
B.moveCast=(t,dt)=>{for(const n of B.cast){const ud=n.G.userData;if(n.path){const p=n.path,dx=p.x-n.x,dz=p.z-n.z,d=hypot(dx,dz);p.t+=dt*(B.quick?8:1);if(d<p.near||p.t>26){if(p.t>26){n.x=p.x;n.z=p.z}n.path=null;ud.moving=false;p.r()}else{const v=min(d,p.v*dt*(B.quick?8:1));n.x+=dx/d*v;n.z+=dz/d*v;n.face=atan2(dx,dz);ud.moving=true}}
  else if(n.walk&&!(n.hold>0)){n.walk.t-=dt;if(n.walk.t<0){n.walk.t=2+random()*4;n.walk.a+=(random()-.5)*2.6;n.walk.go=random()<.45}if(n.walk.go){const v=.75*dt,nx=n.x+sin(n.walk.a)*v,nz=n.z+cos(n.walk.a)*v;if(X.walk(nx,nz)&&hypot(nx-n.home[0],nz-n.home[1])<n.walk.r){n.x=nx;n.z=nz;n.face=n.walk.a}else n.walk.a+=2}ud.moving=n.walk.go}else if(n.hold>0){n.hold-=dt;if(!n.path)ud.moving=false}
  if(n.own){n.own(t,dt);continue}const y=n.y??X.zone.ground(n.x,n.z);n.G.position.x=n.x;n.G.position.z=n.z;n.G.position.y+=(y-n.G.position.y)*min(1,dt*12);n.G.rotation.y+=wrap(n.face-n.G.rotation.y)*min(1,dt*7);if(ud.beast)B.animBeast(n.G,t,dt);else B.animFolk(n.G,t,dt)}};
B.updateActs=extra=>{acts.length=0;if(!B.lock||B.play?.walk){const L2=[];if(!B.lock||B.play?.walk)for(const p of [...points]){if(p.any){const v=p.any();if(v!=null)L2.push({d:p.pri??.5,label:typeof p.label==='function'?p.label(v):p.label,go:()=>p.fn(v)});continue}const a=pos(p.at);if(!a)continue;const d=hypot(a[0]-X.x,a[1]-X.z);if(d<p.r){if(p.auto){p.fn&&p.fn();continue}L2.push({d,label:p.label,go:p.fn})}}if(!B.play)extra&&extra(L2);L2.sort((a,b)=>a.d-b.d);acts=L2.slice(0,2)}
 const box=q('.act'),sig=acts.map(a=>a.label).join('|');if(box.dataset.s!==sig){box.dataset.s=sig;box.innerHTML='';acts.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.textContent=a.label;b.onclick=()=>{B.sfx.tap();acts[i]&&acts[i].go()};box.append(b)})}};
B.tags=mk=>{const box=q('.tags');if(B.lock&&!B.play?.walk&&!B.marks.length){if(box.innerHTML)box.innerHTML='';return}const out=[];const put=(x,y,z,s,far=26,cls='')=>{if(hypot(x-X.camera.position.x,z-X.camera.position.z)>far)return;const p=B.toScreen(x,y,z);if(p[2]>1||p[0]<-40||p[0]>innerWidth+40||p[1]<0||p[1]>innerHeight+40)return;out.push('<span class="'+cls+'" style="left:'+p[0].toFixed(0)+'px;top:'+p[1].toFixed(0)+'px">'+s+'</span>')};if(!B.lock||B.play?.walk)mk(put);for(const m of B.marks)put(m.x,m.y,m.z,m.html,m.far||60,m.cls||'mk');box.innerHTML=out.join('')};
/* ---------- 幾個小模型工具 ---------- */
const mats=new Map();B.mat=(c,o={})=>{const k=c+JSON.stringify(o);if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.82,...o}));return mats.get(k)};
B.mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,typeof m==='string'?B.mat(m):m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o};
B.box=(m,w,h,d,x,y,z,rx,ry,rz)=>B.mesh(new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);B.cyl=(m,r,r2,h,x,y,z,rx,ry,rz,n=14)=>B.mesh(new T.CylinderGeometry(r,r2,h,n),m,x,y,z,rx,ry,rz);B.ball=(m,r,x,y,z,n=16)=>B.mesh(new T.SphereGeometry(r,n,max(6,n*.7|0)),m,x,y,z);
/* 把一個群組底下（不含子群組 keep）的方塊、圓柱合成一個帶頂點色的模型，手機才跑得動 */
B.fuse=(g,o={})=>{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),P=[],N=[],C=[],I=[];const list=[];(function walk(n){for(const c of n.children){if(c.userData.keep)continue;if(c.isMesh)list.push(c);if(c.isMesh||o.deep||c.isGroup)walk(c)}})(g);const m4=new T.Matrix4(),n3=new T.Matrix3(),v=V();for(const c of list){const m=c.material;if(!m||m.transparent||m.map||Array.isArray(m)||m.isShaderMaterial)continue;const ge=c.geometry,p=ge.attributes.position,nn=ge.attributes.normal,a=P.length/3;m4.multiplyMatrices(inv,c.matrixWorld);n3.getNormalMatrix(m4);const e=m.emissive&&m.emissiveIntensity?m.emissive:null;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m4);P.push(v.x,v.y,v.z);v.fromBufferAttribute(nn,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);C.push(m.color.r+(e?e.r*.6:0),m.color.g+(e?e.g*.6:0),m.color.b+(e?e.b*.6:0))}const ix=ge.index;for(let i=0,n=ix?ix.count:p.count;i<n;i++)I.push(a+(ix?ix.getX(i):i));c.parent.remove(c)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeBoundingSphere();const out=new T.Mesh(geo,B.fuseMat||(B.fuseMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide,shadowSide:T.BackSide})));out.castShadow=out.receiveShadow=true;g.add(out);return out};
B.glow=(c='#ffcf8a',s=1)=>{if(!B.glowT){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);B.glowT=new T.CanvasTexture(cv)}const o=new T.Sprite(new T.SpriteMaterial({map:B.glowT,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));o.scale.setScalar(s);return o};
/* 一把小粒子：pop(x,y,z,顏色,數量,力道) */
const puffs=[];B.pop=(x,y,z,color='#d9a06a',n=10,v=1.6,size=.09,g=-4)=>{for(let i=0;i<n;i++){const o=new T.Mesh(B.popG||(B.popG=new T.IcosahedronGeometry(1,0)),B.mat(color));o.scale.setScalar(size*(.5+random()));o.position.set(x,y,z);B.scene.add(o);puffs.push({o,v:V((random()-.5)*2*v,random()*v*1.3,(random()-.5)*2*v),t:.6+random()*.6,g})}};
B.movePuffs=dt=>{for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t-=dt;p.v.y+=p.g*dt;p.o.position.addScaledVector(p.v,dt);p.o.rotation.x+=dt*6;if(p.t<.25)p.o.scale.multiplyScalar(.9);if(p.t<0){p.o.parent?.remove(p.o);puffs.splice(i,1)}}};
/* 寫字的木牌 */
B.board=(text,w=1.6,h=.5,o={})=>{const cv=document.createElement('canvas');cv.width=512;cv.height=max(64,round2(512*h/w));const g=cv.getContext('2d');g.fillStyle=o.bg||'#6b3f26';g.fillRect(0,0,cv.width,cv.height);g.strokeStyle=o.line||'#d9b27a';g.lineWidth=10;g.strokeRect(9,9,cv.width-18,cv.height-18);g.fillStyle=o.fg||'#ffe9c4';g.textAlign='center';g.textBaseline='middle';const ls=text.split('\n');let fs=min(cv.height/ls.length*.62,cv.width*.86/max(...ls.map(l=>l.length)));g.font='700 '+fs+'px "Noto Serif TC","Songti TC",serif';ls.forEach((l,i)=>g.fillText(l,cv.width/2,cv.height*(i+.54)/ls.length));const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.anisotropy=4;const m=new T.Mesh(new T.BoxGeometry(w,h,.06),[0,1,2,3].map(()=>B.mat('#5a3320')).concat([new T.MeshStandardMaterial({map:t,roughness:.9}),B.mat('#5a3320')]));m.castShadow=true;return m};
function round2(v){return Math.round(v)}
B.give=(name,from)=>{if(!S.got.some(g=>g.name===name))S.got.push({name,from});B.save();B.sfx.good();B.say('獲得　'+name,3400)};
B.rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
/* ---------- 任務登記簿（其他檔案往裡面放） ---------- */
B.MAIN={train:{name:'火車修復',gift:'永久車票、司機帽、火車頭床燈',steps:[]},bones:{name:'巨大化石！？',gift:'博物館捐贈、化石展櫃',steps:[]},mail:{name:'熱氣球信差',gift:'居民寄信、郵差飛行帽',steps:[]}};
B.SIDE=[];B.onPopulate=[];B.onLeave=[];B.onFrame=[];B.TALK={};
B.once=(k,v=1)=>{if(S.part[k])return false;S.part[k]=v;B.save();return true};
})();
