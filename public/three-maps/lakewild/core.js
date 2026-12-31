/* 雲湖抓蟲、釣魚、挖東西的共用部分：存檔、身上的網子釣竿餌鏟子、按鈕、聲音、小特效。
   主遊戲的背包在 localStorage「mz.bag」，這裡只讀不寫；抓到的先記在「yunhu.wild.v1」，回主遊戲時由 wild/lake.js 收進背包。 */
(()=>{'use strict';
const Y=window.YunhuWild,L=window.Lake,ST=window.LakeStory;if(!Y||!L||!ST||!window.LakeHook)return;
const X=L.ctx,H=ST.H,T=THREE,{sin,cos,PI,abs,min,max,hypot,atan2,random,floor}=Math;
/* 測試版：身上沒有的網子、釣竿、餌先借玩家用，不扣東西 */
const TEST=!/^mazu-temple\./.test(location.hostname);
const js=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
/* ---------- 存檔 ---------- */
const blank=()=>({v:1,who:'',b:{},f:{},d:{},q:{b:[],f:[],d:[],gv:[],net:{},bait:{},sh:0,en:0,cast:0},fd:{d:0,n:0},spots:{},pick:{}});
let W={...blank(),...js(Y.KEY,{})};W.q={...blank().q,...W.q};
{const me=js('mz.id','')||'';if(W.who&&me&&W.who!==me){try{localStorage.setItem(Y.KEY+':'+W.who,JSON.stringify(W))}catch{}W={...blank(),...js(Y.KEY+':'+me,{})}}W.who=me||W.who}
const save=()=>{try{localStorage.setItem(Y.KEY,JSON.stringify(W))}catch{}};
const today=()=>floor((Date.now()+288e5)/864e5);
let bag0=null,bagT=-9e9;const bag=()=>{const t=performance.now();if(t-bagT>1500){bagT=t;bag0=js('mz.bag',null)}return bag0};
const lf=()=>bag()?.lf||{},boss=()=>!!js('mz.me',null)?.sp;
/* 主遊戲收走以後，同頁面和另一個分頁的待收清單都要跟著清。 */
Y.afterReceive=n=>{
 if(n.who&&W.who&&n.who!==W.who)return;
 W.q={...blank().q,...n.q};W.b=n.b;W.f=n.f;W.d=n.d||{};bagT=-9e9;
};
addEventListener('storage',e=>{if(e.key===Y.KEY&&e.newValue){try{Y.afterReceive(JSON.parse(e.newValue))}catch{}}bagT=-9e9});
/* ---------- 圖鑑：主遊戲的加上這裡的 ---------- */
const have=(k,id)=>{const m=k==='b'?lf().bug:k==='d'?lf().yd:lf().fish;return !!(W[k][id]?.[0]||m?.[id]?.[0])};
const count=k=>(k==='b'?Y.bugs:k==='d'?Y.digs:Y.fish).filter(q=>have(k,q.id)).length;
/* 釣到的魚要等玩家選好才交給小鎮。先存起來，避免收魚動畫中途重整遺失。 */
const settleFish=(row,back=false)=>{
 if(!row||W.pendingFish!==row)return;
 delete W.pendingFish;
 if(back)row[3]=1; // 放生仍登錄圖鑑和當日次數
 W.q.f.push(row);save();
};
if(Array.isArray(W.pendingFish))settleFish(W.pendingFish);
const record=(k,q,cm,back)=>{
 const first=!have(k,q.id),e=W[k][q.id]||(W[k][q.id]=[0,0,Date.now()]),old=max(e[1],k==='b'?+(lf().bug?.[q.id]?.[2]||0):+(lf().fish?.[q.id]?.[1]||0));
 e[0]++;e[1]=max(e[1],cm);
 const row=[q.id,cm,Date.now()],r={first,big:!first&&cm>old};
 if(k==='f'&&back==='choose'){
  W.pendingFish=row;r.settle=release=>settleFish(row,release);
 }else{
  if(back)row[3]=1; // 江山鯤自己跳回湖裡
  W.q[k].push(row);
 }
 save();return r;
};
/* ---------- 體力、網子、釣竿、餌、今天能釣幾條 ---------- */
const energy=()=>boss()||!bag()?Infinity:Math.round((bag().en??100)-W.q.en);
const pay=n=>{if(boss()||!bag())return true;if(energy()<n){if(!TEST){toast('體力不夠了，回小鎮休息一下再來');return false}}W.q.en+=n;save();return true};
const NETS=[null,{n:'普通捕蟲網',c:'#c9a26a',ring:'#9a7a4a'},{n:'高級捕蟲網',c:'#5a8fc8',ring:'#3a5a8a'},{n:'黃金捕蟲網',c:'#e8c24a',ring:'#c89a2a'}],RATE=[null,[.85,.55,.25,.18],[.95,.78,.5,.4],[1,.92,.75,.65]];
const netLeft=t=>{const N=lf().net||{};return max(0,((t===N.t?N.u:N.st?.[t])|0)-(W.q.net[t]|0))};
const nets=()=>[1,2,3].filter(t=>netLeft(t)>0);
const net=()=>{const o=nets();if(!o.length)return TEST?{t:1,u:Infinity,lent:1}:null;const t=o.includes(W.pick.net)?W.pick.net:o.includes(lf().net?.t)?lf().net.t:max(...o);return {t,u:netLeft(t)}};
const netNext=()=>{const o=nets(),n=net();if(o.length<2||!n)return;W.pick.net=o[(o.indexOf(n.t)+1)%o.length];save();toast('換上'+NETS[W.pick.net].n+'（還能用 '+netLeft(W.pick.net)+' 次）')};
/* 江山竿：拿雲湖的傳說魚跟老漁翁換的，拿到就能用；測試版先借 */const hasJS=()=>!!(lf().rods&(1<<13))||ST.S.got.some(g=>g.name==='江山竿')||TEST&&ST.S.jsRod!==0;
const rodsOwn=()=>{const d=lf(),m=d.rods|0||(d.rod?d.rod>=2?0b1000011:1:0);return Y.rods.map((r,i)=>i).filter(i=>Y.rods[i].js?hasJS():boss()||m&(1<<Y.rods[i].bit))};
const rod=()=>{let o=rodsOwn();if(!o.length)return TEST?{...Y.rods[0],i:0,lent:1}:null;const e=Y.rods.findIndex(r=>r.bit===(lf().eqF|0)-1),i=o.includes(W.pick.rod)?W.pick.rod:o.includes(e)?e:o[o.length-1];return {...Y.rods[i],i}};
const lureBag=()=>window.YUNHU_EMBED&&window.MZ_LIFEX?.GI?window.MZ_LIFEX:null;
const baitN=i=>{
 if(Y.lures[i]){
  const owner=js('mz.id','')||'';
  if(W.who&&owner&&W.who!==owner)return 0;
  const inv=lureBag()?.GI()||js('mz.bag',null)?.lf?.gi;
  return max(0,(inv?.[i]|0)-max(0,W.q.bait[i]|0));
 }
 if(!Number.isInteger(i)||i<0||i>=Y.baits.length)return 0;
 return boss()?99:max(0,((lf().bait||[])[i]|0)-(W.q.bait[i]|0));
};
const baitsOwn=()=>Y.baits.map((n,i)=>i).filter(i=>TEST||baitN(i)>0);
const bait=()=>{const o=baitsOwn();if(!o.length)return -1;return o.includes(W.pick.bait)?W.pick.bait:o.find(i=>baitN(i)>0&&i===(lf().bF|0)-1)??o.find(i=>baitN(i)>0)??o[0]};
const baitUse=i=>{
 if(Y.lures[i]){
  if(baitN(i)<1)return false;
  const lx=lureBag();
  if(lx?.giAdd&&lx.save){lx.giAdd(i,-1);lx.save();bagT=-9e9;return true}
 }else{
  if(!Number.isInteger(i)||i<0||i>=Y.baits.length)return false;
  if(boss()||baitN(i)<=0)return TEST||boss();
 }
 W.q.bait[i]=(W.q.bait[i]|0)+1;
 try{localStorage.setItem(Y.KEY,JSON.stringify(W));return true}
 catch{if(!--W.q.bait[i])delete W.q.bait[i];return false}
};
const fishToday=()=>{if(W.fd.d!==today())W.fd={d:today(),n:0};return W.fd};
/* 小鎮背包裡有沒有這樣飾品（姜太公護符：不戴也多釣 20 次） */const hasAcc=id=>{try{return !!JSON.parse(localStorage.getItem('mz.bag')).acc.owned[id]}catch(e){return false}};
const fishLeft=()=>{if(boss()||TEST)return 99;const d=lf().fd,m=d&&d.d===today()?d:{n:0};return 30+(m.jb||hasAcc('jtgfu')?20:0)+(have('f','lake_jiangshan')?5:0)-(m.n|0)-W.q.f.filter(q=>floor((q[2]+288e5)/864e5)===today()).length};
const bagFull=()=>(lf().inv?.length||0)+W.q.f.filter(q=>!q[3]).length>=40;
/* 身上帶著的雲湖傳說魚（老漁翁想要）：剛釣到還沒回小鎮的，加上小鎮背包裡的。送給他以後，圖鑑還是算釣到過 */
const isLeg=id=>{const f=Y.fishBy[id];return !!f&&f.r===4&&!f.need};
const legends=()=>{const G=(W.q.gv||[]).map(g=>g.join()),L=W.q.f.filter(q=>!q[3]&&isLeg(q[0])).map(q=>({f:Y.fishBy[q[0]],cm:q[1],q}));for(const e of lf().inv||[])if(isLeg(e[0])){const i=G.indexOf(e[0]+','+e[1]);if(i>=0)G.splice(i,1);else L.push({f:Y.fishBy[e[0]],cm:e[1],e})}return L};
const giveLeg=o=>{
 const item=o.q||o.e,q=o.q&&W.q.f.find(q=>q[0]===item[0]&&q[1]===item[1]&&q[2]===item[2]&&!q[3]);
 // 對話期間小鎮可能已經收走待領的魚，這時要從背包交給老漁翁。
 if(q)q[3]=1;else(W.q.gv||(W.q.gv=[])).push([item[0],item[1]]);
 save();
};
/* ---------- 聲音 ---------- */
let own=null;const tone=(f,d=.1,v=.05,type='sine',at=0)=>{try{const S=window.LakeSound;if(S&&!S.on)return;const ac=S?.ear?S.ear():S?.ctx||own||(own=new(window.AudioContext||webkitAudioContext)());if(ac?.state!=='running')return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0003,t+max(.03,d));o.connect(g).connect(S?.out||ac.destination);o.start(t);o.stop(t+d+.05)}catch{}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}};
/* ---------- 畫面 ---------- */
const ui=document.createElement('div');ui.id='yw';ui.innerHTML='<div class="chips"></div><div class="toast"></div>';document.body.append(ui);
const chips=ui.firstChild,tEl=ui.lastChild;let tT;function toast(s,ms=2400){tEl.textContent=s;tEl.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>tEl.classList.remove('on'),ms)}
const chip=(cls,label)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.hidden=true;chips.append(b);return b};
const vis=(id,not)=>{const e=document.getElementById(id);return !!(e&&!e.hidden&&e.childElementCount>=not)};
/* 有對話、小遊戲、任務鏡頭的時候，抓蟲和釣魚都不出來 */
const free=()=>!H.lock&&!H.cam&&!H.view&&!vis('lkTalk',0)&&!vis('lkGame',0)&&!vis('lkBrush',0)&&!vis('lkBook',0)&&!document.getElementById('lkPic')&&!document.body.classList.contains('lkaim')&&!document.body.classList.contains('lkpaint')&&!H.aim&&!H.carry&&!L.state().flying;
/* 按鈕疊在雲湖自己的按鈕上面，不會蓋到 */
let lay=0;const layout=()=>{const a=document.getElementById('lkAct'),r=a?.getBoundingClientRect(),low=innerHeight<=500,b=r&&a.childElementCount?innerHeight-r.top+10:(low?76:128);if(abs(b-lay)>1){lay=b;chips.style.bottom=b+'px'}};
/* ---------- 小特效 ---------- */
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t};
const cache={};const soft=()=>cache.soft||(cache.soft=tex(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
const star=()=>cache.star||(cache.star=tex(64,64,x=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<8;i++){const a=i*PI/4-PI/2,r=i%2?7:30;x.lineTo(32+cos(a)*r,32+sin(a)*r)}x.closePath();x.fill()}));
const fx=[];const puff=(p,col,n=12,sp=1.4,map)=>{const sc=X.scene;for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:map||soft(),color:col,transparent:true,depthWrite:false}));m.layers.set(1);m.position.copy(p);m.scale.setScalar(.05+random()*.05);const a=random()*6.28,b=random()*1.2;m.userData={v:[cos(a)*cos(b)*sp,sin(b)*sp+.6,sin(a)*cos(b)*sp],t:0,l:.5+random()*.4};sc.add(m);fx.push(m)}};
const ring=(x,y,z,r=1.3,o=.6)=>{const m=new T.Mesh(ring.g||(ring.g=new T.RingGeometry(.88,1,40).rotateX(-PI/2)),new T.MeshBasicMaterial({color:'#f2fbff',transparent:true,opacity:o,depthWrite:false}));m.layers.set(1);m.position.set(x,y,z);m.renderOrder=6;m.scale.setScalar(.04);m.userData={ring:r,t:0,l:1.3,o};X.scene.add(m);fx.push(m)};
const fxStep=dt=>{for(let i=fx.length-1;i>=0;i--){const m=fx[i],u=m.userData;u.t+=dt;const k=u.t/u.l;if(k>=1||!m.parent){m.parent?.remove(m);m.material.dispose();fx.splice(i,1);continue}if(u.ring){m.scale.setScalar(.04+u.ring*k);m.material.opacity=u.o*(1-k)}else{u.v[1]-=3*dt;m.position.x+=u.v[0]*dt;m.position.y+=u.v[1]*dt;m.position.z+=u.v[2]*dt;m.material.opacity=1-k}}};
/* ---------- 水在哪裡、是哪一段湖岸 ---------- */
const POOL=[11,59.8],inPool=(x,z)=>hypot((x-POOL[0])*.85,z-POOL[1]);
let way=null;const bridgeZ=x=>{const R=X.zone.bridgeRoute;if(!R)return -4;if(way!==R)way=R;let b=R[0];for(const p of R)if(abs(p[0]-x)<abs(b[0]-x))b=p;return b[1]};
const water=(x,z)=>{const q=inPool(x,z);if(q<3.1&&z>56.6&&!(z>59.6&&x>8.6&&x<12.6))return 4.22;if(q<6)return null;if(x>2.2&&x<5.8&&z>28.6&&z<33.2)return null;/* 船 */return x>-56&&x<41&&z>-78&&z<37&&X.zone.ground(x,z)<.22?.50:null};
const deep=(x,z,r)=>{const y=water(x,z);if(y===null)return false;for(let a=0;a<8;a++)if(water(x+sin(a*.785)*r,z+cos(a*.785)*r)!==y)return false;return true};
const region=(x,z)=>{if(inPool(x,z)<6)return '瀑';if(hypot(x-2,z+9)<17&&x<13)return '塔';if(x>9&&x<41&&abs(z-bridgeZ(x))<8)return '橋';if(z>18)return x<-11?'梅':x<13?'渡':'灣';if(x>18)return z<-40?'茶':z<-9?'鐘':'竹';if(x<-25)return '西';return z<-40?(x>-6?'茶':'西'):'塔'};
/* ---------- 每一格 ---------- */
const parts=[];let scene=null,on=false;const lakeOn=()=>{const s=L.state();return s.zoneId==='cloudlake'&&!s.viewing58&&!!X.scene};
const hook=window.LakeHook,f0=hook.frame;hook.frame=function(t,dt){f0.call(hook,t,dt);try{const o=lakeOn();if(!o||X.scene!==scene){if(on)parts.forEach(p=>p.leave());fx.length=0;on=false;scene=X.scene;ui.hidden=true;if(!o)return}if(!on){if(!X.zone||!ST.zone||ST.zone!=='cloudlake')return;on=true;if(!W.rod&&ST.S.got.some(g=>g.name==='江山竿')){W.rod=1;save()}ui.hidden=false;parts.forEach(p=>p.enter())}dt=min(.06,dt);const f=free();for(const p of parts)p.frame(dt,f);fxStep(dt);layout()}catch(e){if(!Y.err){Y.err=String(e&&e.stack||e);console.error('雲湖抓蟲釣魚',e)}}};
ui.hidden=true;
Object.assign(Y,{TEST,X,H,ST,get W(){return W},save,have,count,record,energy,pay,NETS,RATE,net,nets,netNext,netLeft,rod,rodsOwn,hasJS,bait,baitN,baitsOwn,baitUse,fishLeft,bagFull,legends,giveLeg,tone,buzz,ui,chip,toast,free,tex,soft,star,puff,ring,water,deep,region,bridgeZ,parts,boss,lf,today});
})();
