/* 雲湖任務：三個大任務、十個小任務。每一步是一段 async 腳本；離開或換地圖會中止，進度留在本機，回來從同一步繼續。 */
(()=>{
'use strict';
const L=window.Lake,X=L.ctx,F=window.LakeFolk,G=window.LakeGames,T=THREE,$=id=>document.getElementById(id);
const {sin,cos,PI,hypot,min,max,abs,floor,random,atan2}=Math,ZONES=['cloudlake','shuge','taiye','qianli','bian','zhulin'],KEY='yunhu.story.v2';
const TITLE={cloudlake:'雲湖',shuge:'塔內畫閣',taiye:'太液荷風',qianli:'千里江山圖',bian:'清明上河圖',zhulin:'竹林雅聚'};
const today=()=>floor((Date.now()+288e5)/864e5);/* 台灣的日期，半夜十二點換一天 */
let S={main:0,part:{},side:{},got:[],seed:floor(random()*1e6),track:'main'};try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s.main==='number'){S={...S,...s};if(!s.v){const n=S.main;S.main=n<2?n:n===2?2:n===3?4:n===4?6:n===5?8:n+4;S.part={stone:S.part.stone}}}}catch{}if(!(S.v>=5))S.old=1;/* v4：大任務一最後多了「明天見」一步。v5：四君子移到前面 */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
/* ---------- interface ---------- */
const ui=document.createElement('div');ui.id='lk';ui.innerHTML='<div id="lkTags"></div><div class="lkHud"><div id="lkGoal" hidden></div><div id="lkCard"></div></div><div id="lkAct"></div><div id="lkMsg"></div><div id="lkFade"></div><div id="lkGame" hidden></div><div id="lkBrush" hidden></div><div id="lkTalk" hidden></div><div id="lkBook" hidden></div><div id="lkHop"></div>';document.body.append(ui);
let msgT;const say=(s,ms=2600,low)=>{const m=$('lkMsg');m.classList.toggle('low',!!low);m.textContent=s;m.style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>m.style.opacity=0,ms)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* 一句話，一行一行慢慢浮出來。a 先說，停一下，b 再說。說完點一下繼續（主委 12/26，行腳僧第三關結束） */
async function quote(id,a,b=[]){alive(id);H.lock=true;const d=document.createElement('div');d.id='lkQuote';const line=(s,c)=>{const p=document.createElement('p');p.textContent=s;if(c)p.className=c;d.append(p);return p};const A=a.map(s=>line(s)),B=b.map(s=>line(s,'b')),go=line('點一下繼續','go');document.body.append(d);let end=null,skip=false;d.onclick=()=>{end?end():skip=true};const show=async(L,gap)=>{for(const p of L){p.classList.add('on');for(let k=0;k<gap&&!skip&&!quick;k+=60){await wait(60);alive(id)}}};
 try{await wait(30);d.classList.add('on');await show(A,1250);skip=false;for(let k=0;k<1500&&!skip&&!quick;k+=60)await wait(60);alive(id);await show(B,1500);skip=false;go.classList.add('on');await new Promise(r=>{end=r;if(quick)setTimeout(r,30);const iv=setInterval(()=>{if(id!==run){clearInterval(iv);r()}},300);setTimeout(()=>{clearInterval(iv)},60000)});alive(id)}finally{d.classList.remove('on');setTimeout(()=>d.remove(),700);if(id===run)H.lock=false}}
/* 過場（主委 12/29 00:46「為什麼那麼多閃白色的過場 能不能柔和一點」）：以前每次換位置都蓋上一張米白色的紙。
   現在先把眼前的畫面拍下來蓋在上面，後面換好位置，再慢慢化開，中間沒有任何顏色。進出畫也用這個（walker.js enter） */
const MELT=(()=>{const c=document.createElement('canvas');c.id='lkMelt';document.body.append(c);let n=0,t=0;return {
 on(){const r=X?.renderer;clearTimeout(t);n++;if(!r||!X.scene||!X.camera||window.LakeHook?.paused)return false;try{const s=r.domElement,k=min(1,1100/max(s.width,s.height));/* 上一次還沒化完就又換：現在看到的（舊的那張＋後面）一起拍，不會跳 */const a=+getComputedStyle(c).opacity;let old=null;if(a>.02&&c.width>2){old=document.createElement('canvas');old.width=c.width;old.height=c.height;old.getContext('2d').drawImage(c,0,0)}
   r.setRenderTarget(null);r.render(X.scene,X.camera);c.width=max(2,Math.round(s.width*k));c.height=max(2,Math.round(s.height*k));const g=c.getContext('2d');g.drawImage(s,0,0,c.width,c.height);if(old){g.globalAlpha=a;g.drawImage(old,0,0,c.width,c.height);g.globalAlpha=1}c.style.transition='none';c.style.opacity=1;void c.offsetWidth;return true}catch(e){console.warn('過場',e);return false}},
 /* 後面那張地圖的材質在背景準備；沒有東西在等了（最多 ms 毫秒）才化開，不會化開以後又停一下、東西一件一件跑出來（1/2 閃退紀錄） */async calm(ms=6000){const M=window.MZ_MEM35,t0=performance.now();let q=0;while(M?.on&&M.spread&&!quick&&!document.hidden&&performance.now()-t0<ms&&q<3){await new Promise(r=>{requestAnimationFrame(r);setTimeout(r,200)});q=M.skip?0:q+1}},
 off(ms=900){const m=n;c.style.transition='opacity '+ms+'ms ease-in-out';c.style.opacity=0;clearTimeout(t);t=setTimeout(()=>{if(m===n)c.width=c.height=1},ms+80)}}})();window.LakeMelt=MELT;
let fading=0;const fade=async fn=>{const top=!fading++;try{if(top){MELT.on();await wait(30)}try{await fn()}finally{/* 後面先畫個幾格，陰影、模型都到了才化開 */if(top){await wait(160);await MELT.calm(4500);MELT.off();await wait(560)}}}finally{fading--}};
const ABORT=Symbol('abort');let run=0,busy=false,quick=false;const alive=id=>{if(id!==run)throw ABORT};
// 小鎮的對話鏡頭一次框住在場的人；台詞仍各自控制表情和朝向。
function talkCast(lines){
 const group=[];
 for(const line of lines){
  if(typeof line!=='string')continue;
  const i=line.indexOf('｜'),n=i>0?cast.byName(line.slice(0,i)):line.includes('小盞')&&!line.includes('石碑')&&!away()?kid:null;
  if(n?.G.parent&&!n.gone&&!group.includes(n))group.push(n);
 }
 return group;
}
let next=null;const talk=async(id,lines,partner=null)=>{alive(id);H.pair=partner?[kid,partner]:null;const box=$('lkTalk');H.lock=true;document.body.classList.add('lktalk');
 const frame=window.YUNHU_EMBED&&!H.cam&&!H.view&&!H.film&&!partner&&(zoneId==='cloudlake'||zoneId==='shuge');
 try{
  if(frame){
   const group=talkCast(lines);
   H.talkCast=[];
   const near=group.find(n=>n!==kid&&hypot(n.x-X.x,n.z-X.z)<1.5);
   if(near)await backOff(id,[near.x,near.z],1.9);
   if(group.includes(kid)&&zoneId==='cloudlake')await comeKid(id);
   alive(id);H.talkCast=group;
  }
  for(let l of lines){alive(id);if(typeof l==='function'){l();continue}const i=l.indexOf('｜'),who=i>0?l.slice(0,i):'',t=i>0?l.slice(i+1):l;box.innerHTML=(who?'<b></b>':'')+'<p'+(who?'':' class="n"')+'></p><i>▼</i>';if(who)box.querySelector('b').textContent=who;box.hidden=false;const p=box.querySelector('p');const n=cast.byName(who)||(!who&&t.includes('小盞')&&!t.includes('石碑')&&!away()?kid:null);if(n&&n.G.parent){if(who)n.G.userData.wave=who==='小盞'&&!(n.G.userData.sad&&MAIN[S.main]?.k==='gate')?.9:0;const fix=H.cam&&H.cam.fix;if(!fix&&partner&&(n===kid||n===partner)){
  // 小盞與來求助的角色互相看著對方，鏡頭同時留住兩人。
  kid.face=atan2(partner.x-kid.x,partner.z-kid.z);
  partner.face=atan2(kid.x-partner.x,kid.z-partner.z);
 }else if(!fix){faceMe(n);if(!frame&&n===kid&&zoneId==='cloudlake'){box.hidden=true;await comeKid(id);alive(id);box.hidden=false;faceMe(n)}else if(!frame&&n!==kid&&hypot(n.x-X.x,n.z-X.z)<1.5)await backOff(id,[n.x,n.z],1.9)}H.face=fix?null:n;n.G.userData.speak=who?.25+t.length*.045:0}
  let done=false,k=0;const type=setInterval(()=>{k+=1;p.textContent=t.slice(0,k);if(k>=t.length){done=true;clearInterval(type)}},quick?1:26);await new Promise(r=>{next=()=>{if(!done&&!quick){done=true;clearInterval(type);p.textContent=t}else{clearInterval(type);p.textContent=t;r()}};if(quick)setTimeout(()=>next&&next(),t.length*2+20)});next=null}}finally{box.hidden=true;next=null;H.face=null;H.pair=H.talkCast=null;document.body.classList.remove('lktalk');if(id===run)H.lock=false}};
const ask=async(id,who,line,opts)=>{const box=$('lkTalk');H.lock=true;document.body.classList.add('lktalk');box.innerHTML='<b></b><p></p><div class="opt"></div>';box.querySelector('b').textContent=who;box.querySelector('p').textContent=line;box.hidden=false;const n=cast.byName(who);if(n){faceMe(n);H.face=n;if(window.YUNHU_EMBED)H.talkCast=[n]}try{return await new Promise((res,rej)=>{const kill={at:[0,0],r:0,auto:1,run:id,kill:()=>{drop(kill);rej(ABORT)}};points.push(kill);opts.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=e=>{e.stopPropagation();drop(kill);res(i)};box.querySelector('.opt').append(b)});if(quick)setTimeout(()=>{drop(kill);res(floor(random()*opts.length))},60)})}finally{box.hidden=true;H.face=H.talkCast=null;document.body.classList.remove('lktalk');if(id===run)H.lock=false}};
$('lkTalk').onclick=()=>next&&next();
/* 互動只交給畫面上的第一個按鈕。攔在小鎮轉向、畫閣快捷鍵之前。 */
addEventListener('keydown',e=>{
 if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
 const use=e.code==='KeyE'||e.key==='e'||e.key==='E';
 if(!use&&!['Enter',' ','Escape'].includes(e.key))return;
 const st=L.state();
 if(!st.ready||st.viewing58||st.push58||st.zoneId!==zoneId||!ZONES.includes(zoneId)||$('lkHopList')?.hidden===false)return;
 if(!journal.hidden){
  if(use||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')closeBook()}
  return
 }
 if(!$('lkTalk').hidden&&(use||e.key==='Enter'||e.key===' ')){
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)next&&next()
 }else if(use&&acts[0]?.el&&!H.lock&&!fading&&$('lkGame').hidden&&!document.querySelector('#yhMap,#sheet.open')){
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)acts[0].el.click()
 }
},true);
const ray=new T.Raycaster(),A3=new T.Vector3(),B3=new T.Vector3();let solid=null,solidOf=null;
function clearTo(x,z,h=1){if(solidOf!==scene){solidOf=scene;solid=[];scene.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh&&o.count>420)return;const m=o.material;if(m&&(m.transparent&&m.opacity<.9))return;const g=o.geometry;const n=g.index?g.index.count:g.attributes.position?.count||0;if(n<240000)solid.push(o)})}A3.set(X.x,X.elev+1.5,X.z);B3.set(x,X.zone.ground(x,z)+h,z).sub(A3);const d=B3.length();ray.set(A3,B3.normalize());ray.near=.15;ray.far=max(.2,d-.45);ray.layers.set(0);try{return !ray.intersectObjects(solid,false).some(q=>!cast.list.some(c=>{let o=q.object;while(o){if(o===c.G)return true;o=o.parent}return false}))}catch{return true}}
const inView=n=>abs(atan2(sin(atan2(n.x-X.x,X.z-n.z)-X.yaw),cos(atan2(n.x-X.x,X.z-n.z)-X.yaw)))<.6&&hypot(n.x-X.x,n.z-X.z)<6;
/* 小盞和村民站得下的地方。雲湖有兩張走路的地圖：X.walk 是玩家走的，矮石頭踩得過去；放人、帶人走路要用 LakeNav.free，不然會站進石頭裡（主委 12/27）。畫裡和畫閣沒有第二張，照舊 */
const spotOK=(x,z)=>X.walk(x,z)&&!(zoneId==='cloudlake'&&window.LakeNav&&LakeNav.on&&!LakeNav.free(x,z));
const spot=(x,z,r=14)=>{if(spotOK(x,z))return [x,z];for(let q=.3;q<=r;q+=.3)for(let i=0,n=Math.ceil(10+q*4);i<n;i++){const a=i*2*PI/n,u=x+q*cos(a),v=z+q*sin(a);if(spotOK(u,v))return [u,v]}return X.near(x,z,r)};
/* 走一小步行不行；已經卡在石頭裡的人，讓他走得出來 */const stepOK=(n,x,z)=>spotOK(x,z)||!spotOK(n.x,n.z)&&X.walk(x,z);
/* 照著繞得過去的路走 v 公尺，回傳還有多遠。目標走開 1 公尺、或路走完了才重算 */
const stroll=(n,to,v)=>{let r=n.rt;if(!r||r.i>=r.w.length||hypot(r.to[0]-to[0],r.to[1]-to[1])>1){const w=(route([n.x,n.z],to)||[]).slice(1);if(spotOK(...to)||!w.length)w.push(to);r=n.rt={to:[to[0],to[1]],w,i:0}}while(v>0&&r.i<r.w.length){const p=r.w[r.i],e=hypot(p[0]-n.x,p[1]-n.z);if(e<=v){[n.x,n.z]=p;v-=e;r.i++}else{n.face=atan2(p[0]-n.x,p[1]-n.z);n.x+=(p[0]-n.x)/e*v;n.z+=(p[1]-n.z)/e*v;v=0}}return hypot(to[0]-n.x,to[1]-n.z)};
const beside=(r=2.7,see=false)=>{for(const k of [.38,-.38,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,2.9]){const a=X.yaw+k,x=X.x+sin(a)*r,z=X.z-cos(a)*r;if(spotOK(x,z)&&abs(X.zone.ground(x,z)-X.elev)<.9&&(!see||clearTo(x,z)&&clearTo(x,z,.45)))return [x,z]}return see?beside(1.8)||beside(r)||spot(X.x+sin(X.yaw)*r,X.z-cos(X.yaw)*r,5):null};
/* 小盞說「我先過去」「晚安」之後就真的不在，誰提到他都不會把他叫出來 */
const away=()=>zoneId==='cloudlake'&&!!(kid&&kid.gone);
const bringKid=()=>{if(away())return;if(spotOK(kid.x,kid.z)&&(kid.seen===floor(X.x*2)+','+floor(X.z*2)&&hypot(kid.x-X.x,kid.z-X.z)<6||inView(kid)&&clearTo(kid.x,kid.z))){return}const p=beside(2.7,true);kid.seen=floor(X.x*2)+','+floor(X.z*2);if(p){[kid.x,kid.z]=p;kid.y=undefined;faceMe(kid);kid.G.rotation.y=kid.face}};
/* 小盞要講話的時候，從他原本的地方跑過來，不是突然出現在眼前 */
const comeKid=async id=>{if(quick)return bringKid();if(away()||S.up||kid.lead||inView(kid)&&spotOK(kid.x,kid.z)&&clearTo(kid.x,kid.z)&&(!(kid.follow||kid.soft)||clearTo(kid.x,kid.z,.45))&&hypot(kid.x-X.x,kid.z-X.z)<5)return;const p=beside(2.5,true);if(!p)return bringKid();kid.y=undefined;const d0=hypot(kid.x-X.x,kid.z-X.z);if(d0>9||kid.G.visible===false){const a=X.yaw,q=spot(X.x-sin(a)*6.5+cos(a)*1.5,X.z+cos(a)*6.5+sin(a)*1.5,5);if(q)[kid.x,kid.z]=q;kid.G.visible=true;kid.G.position.set(kid.x,X.zone.ground(kid.x,kid.z),kid.z)}const was=kid.follow;kid.follow=false;H.face=kid;const rt=route([kid.x,kid.z],p),way=(rt||[]).concat([p]);/* 沒有路過得來：直接站到旁邊，不要從石頭裡穿過來 */if(!rt&&hypot(p[0]-kid.x,p[1]-kid.z)>1.5){[kid.x,kid.z]=p;kid.G.position.set(p[0],X.zone.ground(...p),p[1])}let i=0,l=performance.now(),t0=l;try{while(i<way.length&&performance.now()-t0<3200){await wait(16);alive(id);const n=performance.now(),dt=min(.06,(n-l)/1000);l=n;let v=6.2*dt;while(v>0&&i<way.length){const e=hypot(way[i][0]-kid.x,way[i][1]-kid.z);if(e<=v){[kid.x,kid.z]=way[i];v-=e;i++}else{kid.face=atan2(way[i][0]-kid.x,way[i][1]-kid.z);kid.x+=(way[i][0]-kid.x)/e*v;kid.z+=(way[i][1]-kid.z)/e*v;v=0}}kid.G.userData.moving=true}[kid.x,kid.z]=p}finally{kid.G.userData.moving=false;kid.follow=was;faceMe(kid)}};
/* 小盞自己跑過去站好（不是瞬間移動） */
const runKid=async(id,to)=>{kid.follow=false;kid.y=undefined;if(hypot(kid.x-to[0],kid.z-to[1])>14)bringKid();kid.rt=null;let l=performance.now();const t0=l;try{while(hypot(kid.x-to[0],kid.z-to[1])>.15&&performance.now()-t0<4500){await wait(16);alive(id);const n=performance.now(),v=min(.06,(n-l)/1000)*5;l=n;stroll(kid,to,v);kid.G.userData.moving=true}[kid.x,kid.z]=to}finally{kid.G.userData.moving=false}};
function turnTo(n,dt){const dx=n.x-X.x,dz=n.z-X.z,d=hypot(dx,dz);if(d<.4||d>24)return;const h=(n.G.position.y+(n.G.userData.body?.userData?.h||1.3)*.62)-X.elev-1.55,a=atan2(dx,-dz),k=min(1,dt*4.5),e=atan2(sin(a-X.yaw),cos(a-X.yaw)),tp=atan2(h,d)-.09;if(abs(e)>.02||abs(tp-X.pitch)>.02)X.look(X.yaw+e*k,X.pitch+(tp-X.pitch)*k)}
/* ---------- things you can press ---------- */
let acts=[],points=[];const addPoint=o=>{points.push(o);return o},drop=o=>{points=points.filter(p=>p!==o)};
const press=async(id,label,at,r=3.2,o={})=>{alive(id);return new Promise((res,rej)=>{const p=addPoint({label,at,r,run:id,...o,fn:()=>{drop(p);res(true)},kill:()=>{drop(p);rej(ABORT)}})})};
const reach=async(id,at,r=3.4,o={})=>{alive(id);return new Promise((res,rej)=>{const p=addPoint({at,r,run:id,auto:1,...o,fn:()=>{drop(p);res(true)},kill:()=>{drop(p);rej(ABORT)}})})};
const pos=a=>typeof a==='function'?a():a,snap=(x,z)=>X.near(x,z,14)||[x,z];
/* ---------- people ---------- */
const cast={list:[],byName:n=>cast.list.find(c=>c.name===n)};let zoneId='',scene=null,kid=null,extras=[];
const faceMe=n=>n.face=atan2(X.x-n.x,X.z-n.z);
/* 大家慢慢轉頭看著某個人：頭先轉、身體再跟一半，一個慢一點、一個快一點。被看的人左右看看。看完叫 unlook */
const lookAll=(names,who)=>{const w=cast.byName(who);if(!w)return;names.forEach((nm,i)=>{const n=cast.byName(nm);if(!n)return;const me=run;setTimeout(()=>{if(me!==run)return;const a=atan2(w.x-n.x,w.z-n.z);n.G.userData.look=a;n.tv=1.7;const e=atan2(sin(a-n.face),cos(a-n.face));n.face+=max(-.75,min(.75,e*.55))},quick?0:i*380)});
 const me=run,L=names.map(nm=>cast.byName(nm)).filter(Boolean),at=(q,ms)=>setTimeout(()=>{if(me===run&&w.looked)w.G.userData.look=q?atan2(q.x-w.x,q.z-w.z):null},quick?0:ms);w.looked=1;at(L[0],1500);at(L[1]||L[0],2300);at(null,3200)};
const unlook=()=>{for(const n of cast.list){if(n.G.userData.look!=null||n.tv){n.G.userData.look=null;n.tv=0}n.looked=0}};
const ghost=(g,on)=>g.traverse(o=>{o.layers.set(on?1:0);if(o.isMesh)o.castShadow=!on});
function put(id,x,z,o={}){const g=F.make(id,o.look);[x,z]=o.exact?[x,z]:spot(x,z);const n={id,G:g,x,z,y:o.y,name:o.name??g.userData.name,face:o.face??0,home:[x,z],tag:o.tag!==false&&(o.name??g.userData.name)};g.position.set(x,n.y??X.zone.ground(x,z),z);g.rotation.y=n.face;scene.add(g);cast.list.push(n);return n}
const remove=n=>{if(!n)return;n.G.parent?.remove(n.G);cast.list=cast.list.filter(c=>c!==n)};
const extra=(o,x,y,z)=>{o.position.set(x,y??X.zone.ground(x,z),z);scene.add(o);extras.push(o);return o};
const clearExtras=()=>{extras.forEach(o=>o.parent?.remove(o));extras=[]};
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o}),mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=true;return o};
const P={門:[-23.5,69],友:[-14.5,56.5],渡:[-1.2,34],灣:[27,39],竹:[52,18],茶:[58,-50],塔:[10.6,-9],鐘:[48,-10],碑:[52,-1.5],佛:[-37,58],泉:[10.5,53],廊:[67,-40.5],洞:[88.3,19.4],梅:[-21,53.6],蘭:[51.6,-27],菊:[26.4,43.8]};
/* shared, movable friends: the stone and the pine */
let stoneN=null;
const stoneAt=()=>S.part.stone==='洞'?[90.6,17.2]:[P.友[0]+2.6,P.友[1]+1.4];
/* 花環戴在石頭頭上 */const stoneCrown=n=>{const b=n.G.userData.body,f=()=>{if(!b.userData.crown){b.userData.crown=SG.crown(b);b.add(b.userData.crown)}};b.userData.ready?f():(b.userData.wait=b.userData.wait||[]).push(f)};
/* 月洞門前，小盞先往回跑幾步，才招呼你。他在半路陪石頭睡著，再跑去找爺爺。 */
const stoneStop=()=>spot(P.友[0]+1.2,P.友[1]+2.6);
function waitAtStone(){
 kid.follow=false;kid.gone=true;kid.G.visible=true;kid.G.userData.sad=0;
 [kid.x,kid.z]=stoneStop();kid.face=atan2(P.友[0]+2.6-kid.x,P.友[1]+1.4-kid.z)
}
// 只有回茶亭說完晚安才記約定日。做小任務、換區、跨午夜都不能代替道別。
const teaHint='回雲邊茶亭，陪小盞跟爺爺說晚安。';
const restHint=()=>'小盞也去睡了。明天再來找他玩吧。';
const promised=()=>S.part.night===1&&Number.isInteger(S.part.eve)&&S.part.eve>0;
// 只有重進雲湖才重新確認日期，留在湖邊跨午夜不會突然把小盞叫醒。
let visitDay=today();
const enteredLake=()=>{visitDay=today()};
const waitingForMorning=()=>promised()&&!(TESTING&&S.part.wake)&&visitDay<=S.part.eve;
// 第一天的午後。五分鐘由暖陽轉橙霞，再到藍夜。按出發時間計算，換圖、重登不重置。
const AFTERNOON=.46,SUNSET_MS=300000;
function outingSky(){
 const {sunsetAt,homeAt}=S.part;
 if(!Number.isFinite(sunsetAt))return 2; // 已經在夜遊的舊存檔保留夜色
 const t=Date.now(),elapsed=max(0,t-sunsetAt);
 let f=elapsed/SUNSET_MS;
 if(homeAt!=null)f+=max(0,t-homeAt)/6000;
 f=min(1,f);
 return AFTERNOON+(2-AFTERNOON)*f*f*(3-2*f)
}
const asleep=()=>MAIN[S.main]?.k==='dawn'&&promised();
const playerName=()=>String(window.YUNHU_EMBED?.playerName?.()||'').trim()||'新朋友';
function sideCheckpoint(){
 const help=MAIN.findIndex(m=>m.k==='help');
 if(S.main>help+1)return S.part;
 // 跳去測試一個小任務也從夜遊開始，不能沿用先前的約定。
 if(S.main<help)S.part={wow:S.part.wow||[]};
 S.main=help;delete S.part.eve;delete S.part.wake;
 delete S.part.homeAt;return {...S.part,night:1,helped:1};
}
function prepareNight(){
 const step=MAIN[S.main]?.k;
 if(step!=='help'&&step!=='dawn')return;
 // 舊版 17、18 的日期記在出門前。保留完成過的支線及獎勵，只重接夜遊或回亭。
 if(S.part.night!==1||step==='dawn'&&todo().length){
  S.main=MAIN.findIndex(m=>m.k==='help');S.part.night=1;
  delete S.part.eve;delete S.part.wake;save()
 }
}
function tuckIn(){
 if(!kid)return;
 kid.follow=false;kid.gone=true;kid.G.visible=false;kid.goal=null;kid.lead=null
}
async function callFromPath(id){
 const k=kid,u=k.G.userData;u.wave=u.speak=0;k.follow=false;H.lock=true;H.lookAt=k;
 try{
  await wait(quick?15:520);alive(id);
  const a=[k.x,k.z],path=route(a,stoneStop())||[];
  const p=path.find(q=>hypot(q[0]-a[0],q[1]-a[1])>=3.6)||path[path.length-1];
  if(p&&!quick)await runKid(id,p);
  alive(id);faceMe(k);u.sad=0;u.speak=1.1;
  H.lookAt=null;H.lock=false;
  say('小盞：「走吧！我們繼續去找爺爺！」',3300,1);
  if(!quick){await wait(540);alive(id);await runKid(id,stoneStop())}
 }finally{if(k===kid&&id===run){H.lock=false;H.lookAt=null}}
}
/* 爺爺話音落下，鏡頭留在茶亭前，小盞從路上跑進來。 */
async function stoneAsleep(id){
 const k=kid,y=cast.byName('爺爺')||putYeye(),u=k.G.userData;
 const end=spot(y.x-1.48,y.z+.68,2.2),start=spot(y.x-6.4,y.z+3.4,3.5);
 const cx=(y.x+end[0])*.5,cz=(y.z+end[1])*.5,gy=max(X.zone.ground(y.x,y.z),X.zone.ground(...end));
 const cam={fix:1,apply(){
  const c=X.camera,d=max(3.05,1.57/(max(.32,c.aspect)*Math.tan(c.fov*PI/360)));
  c.position.set(cx+.42*d,gy+1.25+d*.14,cz+.91*d);c.lookAt(cx,gy+.48,cz)
 }};
 H.lock=true;k.follow=false;k.gone=false;k.G.visible=true;k.y=undefined;k.way=k.rt=null;
 [k.x,k.z]=start;k.G.position.set(k.x,X.zone.ground(...start),k.z);
 k.G.rotation.y=k.face=atan2(end[0]-k.x,end[1]-k.z);u.sad=u.wave=0;
 y.face=atan2(k.x-y.x,k.z-y.z);H.cam=cam;
 try{
  await runKid(id,end);alive(id);
  k.face=atan2(y.x-k.x,y.z-k.z);y.face=atan2(k.x-y.x,k.z-y.z);
  await wait(quick?10:180);alive(id);
  await talk(id,[K+'爺爺！！石頭睡著了，可是我還不想睡……',
   K+'我跟'+playerName()+'再去玩一下就回來，好不好？','爺爺｜好啊，別玩得太晚了。']);
 }finally{if(H.cam===cam)H.cam=null;if(k===kid&&id===run){k.follow=true;u.moving=false}}
 alive(id);S.part.night=1;delete S.part.eve;delete S.part.wake;
 if(todo().length){
  S.part.helped=1;
  await talk(id,[K+'我們去看看，還有誰需要幫忙！',K+'兩個人一起做，比較好玩！'])
 }
 alive(id);S.part.sunsetAt=Date.now();delete S.part.homeAt
}
/* 洞府石門旁邊的三堆疊石，一開始就在。玩照影子的時候，影子照在石門上 */
function heaps(){if(scene.userData.lampPiles)return;{const g=PL.piles();g.userData.still=1;scene.userData.lampPiles=g;scene.add(g);const Z=X.zone;if(!Z.pileWrap){Z.pileWrap=1;const K=g.userData.K,low=(x,z)=>K.heaps.some(p=>hypot(x-p[0],z-p[1])<.42);low.low=1;(Z.dyn=Z.dyn||[]).push(low)}}}
function populate(){cast.list=[];extras=[];kid=null;stoneN=null;points.forEach(p=>p.kill&&p.kill());points=[];if(zoneId==='cloudlake'){TREAD.enter();
  kid=put('xiaozhan',...(S.main<1?[-20.5,52]:[X.x+1.6,X.z-1.6]));ghost(kid.G,!S.shadow);kid.follow=S.main>0;if(S.main>=MAIN.findIndex(m=>m.zone==='shuge')&&S.main<=MAIN.findIndex(m=>m.k==='sad')){kid.G.visible=false;kid.follow=false;kid.gone=true}if(MAIN[S.main]?.k==='gate'&&S.part.gate)waitAtStone();if(asleep())tuckIn();if(S.part.stone!=='手')stoneN=put('stone',...stoneAt(),{name:'石頭',tag:false});
  const N=[['heshang',49.6,-16.2],['xingjiao',P.廊[0]-2.4,P.廊[1]+1.6],['popo',P.茶[0]-4.5,P.茶[1]+.5],/* 站在花的前面，不要站進花裡（主委 12/26） */['lan',P.蘭[0]-.1,P.蘭[1]+.4],['ju',P.菊[0]-1.2,P.菊[1]-1.6],['mei',P.梅[0]+1.2,P.梅[1]-1.6],['dizi',P.竹[0]+1.6,P.竹[1]-1.4],['chuanjia',P.渡[0]+4.4,P.渡[1]+2.6],['xiangke',P.佛[0]+3,P.佛[1]-1.6],['yuweng',P.灣[0]+2.2,P.灣[1]-3]];for(const [id,x,z] of N)put(id,x,z).talker=1;
  if(MAIN[S.main]?.k==='lan')lanBy();{const tp=MAIN.findIndex(m=>m.k==='top');if(S.main===tp)yeyeTop();else if(S.main===tp+1)terrace(false);else if(S.main===tp+2)yeyeGate();else if(S.main>tp||S.main<=MAIN.findIndex(m=>m.k==='gate'))putYeye()}steleStone();heaps();desk=null;door=null;if(S.main<=platesIx()&&!S.part.open)stoneDoor();
  isle=FLY.stone();isle.position.set(ISLE[0],X.zone.ground(ISLE[0],ISLE[1])-.30,ISLE[1]);isle.rotation.y=ISLE[2];scene.add(isle);EV.pants=FLY.pants();EV.gourds=FLY.gourds();EV.prints=FLY.prints();scene.add(EV.pants,EV.gourds,EV.prints);EV.pants.position.set(EVP.花褲子[0],X.zone.ground(...EVP.花褲子)-.05,EVP.花褲子[1]);EV.pants.rotation.y=.12;EV.gourds.position.set(EVP.葫蘆[0],X.zone.ground(...EVP.葫蘆)+.02,EVP.葫蘆[1]);EV.gourds.rotation.y=.2;EV.prints.userData.lay(EVP.手印[0],EVP.手印[1],0);evShow();
  BB.MUM.forEach((p,i)=>{const g=BB.mums(i+1);g.position.set(p[0],X.zone.ground(...p)-.06,p[1]);g.rotation.y=i*1.3;scene.add(g);BB.MUM[i].g=g});if(!X.zone.mumWrap){X.zone.mumWrap=1;(X.zone.dyn=X.zone.dyn||[]).push((x,z)=>BB.MUM.some(p=>hypot(x-p[0],z-p[1])<.92))}if(S.side.cl_s06&&stoneN)stoneCrown(stoneN);if(S.main>MAIN.findIndex(m=>m.k==='last'))put('zhu',P.竹[0]-2.4,P.竹[1]+1.2);if(MAIN[S.main]?.k==='film')noYeye();bodies()}
 if(zoneId==='shuge'){LakeMo.enter(scene,put('moxiansheng',...LakeMo.AT,{exact:1,face:LakeMo.FACE,look:{hold:'brush'}}),X.zone);const a=MAIN.findIndex(m=>m.zone==='shuge'),b=MAIN.findIndex(m=>m.k==='sad');if(S.main>=a&&S.main<=b){const nx=MAIN.slice(S.main,b).find(m=>['bian','qianli','taiye'].includes(m.zone)),t=({bian:.98,qianli:.24,taiye:-.55})[nx?nx.zone:'taiye'];kid=put('xiaozhan',2.9*sin(t),-2.9*cos(t));ghost(kid.G,!S.shadow);kid.follow=false;faceMe(kid)}}
 if(zoneId==='qianli'&&S.main<=MAIN.findIndex(m=>m.k==='paint')){LP.attach(scene);for(const k in LP.THING)S.main===MAIN.findIndex(m=>m.k==='paint')?coatNow(k):LP.set(k,0)}}
/* you have a shadow and a reflection; he has neither */
/* 進地圖時擺好人和東西；記下是哪些，跳任務的時候才收得乾淨 */
let world=[],dyn0=0;function stage(first){const Z=X.zone;if(first)dyn0=(Z.dyn||[]).length;const b=new Set(scene.children);populate();world=scene.children.filter(o=>!b.has(o))}
function strike(){for(const n of [...cast.list])remove(n);clearExtras();const Z=X.zone,pile=scene.userData.lampPiles;delete scene.userData.lampPiles;for(const o of [...world,pile,desk,...fogs,arm])if(o&&o!==me&&o!==meShade&&o.parent===scene){scene.remove(o);if(!o.userData.name)o.traverse(m=>m.geometry&&m.geometry.dispose())}world=[];desk=door=arm=null;fogs=[];if(Z.dyn){Z.dyn.length=dyn0;Z.pileWrap=Z.mumWrap=Z.doorWrap=0}for(const o of [...scene.children])if(o.name==='鳧雛')o.visible=true;else if(o.name==='耳朵上的筆')scene.remove(o)}
let me=null,meShade=null,enterAt=0;/* 玩家自己：第 2 層只有湖面倒影看得到，第 5 層只有影子看得到（lakesun.js） */function bodies(){if(me&&me.parent===scene)return;[me,meShade]=[2,5].map(n=>{const b=F.make('xia');b.traverse(o=>{o.layers.set(n);if(o.isMesh)o.castShadow=n===5});scene.add(b);return b});if(scene.userData.lakeSun)scene.userData.lakeSun.me=meShade}
/* 一公尺高的影子會落在哪裡（真的太陽）。走進樹蔭，影子就不見 */const SH=()=>scene.userData.lakeSun?.flat||[-.75,1.95],lit=(g,on)=>{if((g.userData.lit!==false)===on)return;g.userData.lit=on;g.traverse(o=>{if(o.isMesh)o.castShadow=on})};
/* ---------- the companion ---------- */
/* 帶路：小盞走前面，你跟著他。你走太慢他會停下來等、回頭跟你揮手 */
function route(a,b){if(zoneId==='cloudlake'&&window.LakeNav&&LakeNav.on)return LakeNav.route(a,b);const G=.8,k=(i,j)=>i*4096+j,i0=Math.round(a[0]/G),j0=Math.round(a[1]/G),i1=Math.round(b[0]/G),j1=Math.round(b[1]/G),ok=new Map(),W=(i,j)=>{const q=k(i+2048,j+2048);let v=ok.get(q);if(v===undefined){v=X.walk(i*G,j*G)?X.zone.ground(i*G,j*G):null;ok.set(q,v)}return v},cost=new Map(),from=new Map(),heap=[];
 const up=(f,i,j)=>{let n=heap.push([f,i,j])-1;while(n){const p=(n-1)>>1;if(heap[p][0]<=heap[n][0])break;[heap[p],heap[n]]=[heap[n],heap[p]];n=p}},pop=()=>{const t=heap[0],e=heap.pop();if(heap.length){heap[0]=e;let n=0;for(;;){let c=2*n+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[n][0]<=heap[c][0])break;[heap[c],heap[n]]=[heap[n],heap[c]];n=c}}return t};
 const id=(i,j)=>k(i+2048,j+2048);cost.set(id(i0,j0),0);up(0,i0,j0);let best=[1e9,i0,j0],n=0;while(heap.length&&n++<60000){const [,i,j]=pop(),q=id(i,j),h=hypot(i-i1,j-j1);if(h<best[0])best=[h,i,j];if(h<1.5)break;const g0=W(i,j)??X.zone.ground(i*G,j*G),c0=cost.get(q);if(from.get(q+.5))continue;from.set(q+.5,1);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const y=W(i+a,j+b);if(y===null||abs(y-g0)>.75||a&&b&&(W(i+a,j)===null||W(i,j+b)===null))continue;let e=hypot(a,b);for(const [u,v] of [[2,0],[-2,0],[0,2],[0,-2]])if(W(i+a+u,j+b+v)===null)e+=.35;const c=c0+e,p=id(i+a,j+b);if(c<(cost.get(p)??1e9)){cost.set(p,c);from.set(p,[i,j]);up(c+hypot(i+a-i1,j+b-j1),i+a,j+b)}}}
 const out=[];let i=best[1],j=best[2];while(true){out.push([i*G,j*G]);const f=from.get(id(i,j));if(!f)break;[i,j]=f}return best[0]<4?out.reverse():null}
async function lead(id,to,{near=4,lines=[],late='小盞：「這邊這邊！」',sad=false}={}){if(hypot(X.x-to[0],X.z-to[1])<near+1)return;const path=route([kid.x,kid.z],to);kid.y=undefined;if(!path){kid.follow=true;return reach(id,to,near)}kid.follow=false;kid.lead={path,i:0,wait:0,lines:[...lines],n:lines.length,late,sad,to,near};H.goal=()=>[kid.x,kid.z];H.goalText=sad?'跟著小盞走':'跟著小盞走，他在前面帶路';
 try{await reach(id,()=>kid.lead&&kid.lead.end?[kid.x,kid.z]:null,near)}finally{kid.lead=null;kid.G.userData.moving=false;H.goal=H.goalText=null}}
function leadStep(dt){const k=kid,L=k.lead,d=hypot(X.x-k.x,X.z-k.z),me=atan2(X.x-k.x,X.z-k.z),turn=a=>k.face+=atan2(sin(a-k.face),cos(a-k.face))*min(1,dt*6);if(H.lock)return;if(L.end){k.G.userData.moving=false;turn(me);return}
 /* 你離他越近他走越快；離遠了就停下來等 */
 /* 你自己先跑到了：他不等你，趕快跑過來；離太遠就從最後一小段跑出來 */const there=hypot(X.x-L.to[0],X.z-L.to[1])<L.near+2.5;if(there&&d>17&&L.i<L.path.length){let i=L.path.length-1,s=0;while(i>L.i&&s<9){s+=hypot(L.path[i][0]-L.path[i-1][0],L.path[i][1]-L.path[i-1][1]);i--}L.i=i;[k.x,k.z]=L.path[i];k.y=undefined}
 if(!there&&(L.stop?d>4.6:d>8.5)){if(!L.stop){L.stop=1;L.wait=0}L.wait+=dt;k.G.userData.moving=false;turn(me);if(L.wait>.5&&!L.sad)k.G.userData.wave=.5;if(L.wait>3.2){L.wait=0;if(!L.sad)k.G.userData.hop=.9;say(L.late,2200)}return}L.stop=0;
 let v=(there?6.6:d<3.2?6.4:d<4.6?5:d<6.5?3.9:2.6)*dt;while(v>0&&L.i<L.path.length){const p=L.path[L.i],e=hypot(p[0]-k.x,p[1]-k.z);if(e<=v){k.x=p[0];k.z=p[1];v-=e;L.i++}else{k.x+=(p[0]-k.x)/e*v;k.z+=(p[1]-k.z)/e*v;v=0}}
 const a=L.path[min(L.path.length-1,L.i+1)];if(L.i<L.path.length)turn(atan2(a[0]-k.x,a[1]-k.z));k.G.userData.moving=true;const f=L.i/L.path.length;if(L.lines.length&&f>=(L.n-L.lines.length+.35)/(L.n+.6))say(L.lines.shift(),2600);if(L.i>=L.path.length)L.end=true}
function follow(dt){if(kid&&kid.act&&LIFE.kidStep(dt,kid))return;if(kid&&kid.lead)return leadStep(dt);if(!kid||!kid.follow||S.up)return;if(onIsle()){kid.G.userData.moving=false;return}const d=hypot(X.x-kid.x,X.z-kid.z);if(kid.way){if(d<2.7||kid.way.i>=kid.way.length||d>60)kid.way=null;else{const w=kid.way,e=w[w.length-1];if(hypot(e[0]-X.x,e[1]-X.z)>5){kid.way=null;kid.stk=.5}else{let v=min(6.6,4.6+d*.16)*dt;while(v>0&&w.i<w.length){const q=hypot(w[w.i][0]-kid.x,w[w.i][1]-kid.z);if(q<=v){[kid.x,kid.z]=w[w.i++];v-=q}else{kid.face=atan2(w[w.i][0]-kid.x,w[w.i][1]-kid.z);kid.x+=(w[w.i][0]-kid.x)/q*v;kid.z+=(w[w.i][1]-kid.z)/q*v;v=0}}kid.G.userData.moving=true;return}}}if(d>5&&zoneId==='cloudlake'&&(kid.stk=(kid.stk||0)+(kid.bad?dt:d>12?dt*.5:-dt))>.4){kid.stk=0;kid.bad=0;const w=route([kid.x,kid.z],[X.x,X.z]);if(w&&w.length>1){w.i=1;kid.way=w;return}}kid.stk=max(0,kid.stk||0);if(d>(zoneId==='cloudlake'?46:22)){const a=X.yaw,p=spot(X.x-sin(a)*2.4+1.2,X.z+cos(a)*2.4,6);if(p){[kid.x,kid.z]=p}}else if(d>2.7){const v=min(1,(d-2)/2)*5.4*dt,a=atan2(X.x-kid.x,X.z-kid.z);let ok=false;for(const k of [0,.5,-.5,1.1,-1.1,1.7,-1.7]){const nx=kid.x+sin(a+k)*v,nz=kid.z+cos(a+k)*v;if(stepOK(kid,nx,nz)&&abs(X.zone.ground(nx,nz)-X.zone.ground(kid.x,kid.z))<.7){kid.x=nx;kid.z=nz;kid.face=a+k;ok=k;break}}kid.bad=ok===false||abs(ok)>1;ok=ok!==false;kid.G.userData.moving=ok;if(!ok&&zoneId!=='cloudlake'){const a=X.yaw,p=X.near(X.x-sin(a)*3.4,X.z+cos(a)*3.4,5);if(p&&d>9)[kid.x,kid.z]=p}return}if(!H.lock&&!inView(kid)&&(kid.idle=(kid.idle||0)+dt)>1.2){const p=beside();if(p){const e=hypot(p[0]-kid.x,p[1]-kid.z),v=min(e,3.4*dt),nx=kid.x+(p[0]-kid.x)/(e||1)*v,nz=kid.z+(p[1]-kid.z)/(e||1)*v;if(stepOK(kid,nx,nz)){kid.face=atan2(nx-kid.x,nz-kid.z);kid.x=nx;kid.z=nz;kid.G.userData.moving=true;return}}}else if(inView(kid))kid.idle=0;kid.G.userData.moving=false;kid.face+=atan2(sin(atan2(X.x-kid.x,X.z-kid.z)-kid.face),cos(atan2(X.x-kid.x,X.z-kid.z)-kid.face))*min(1,dt*3)}
/* ---------- a look, painted: render a pose and turn it to ink ---------- */
function inkShot(w,h,cam,only){const R=X.renderer,rt=new T.WebGLRenderTarget(w,h),old=R.getRenderTarget(),vis=[];if(only){for(const o of scene.children)if(o!==only&&!o.isLight){vis.push([o,o.visible]);o.visible=false}}const bg=scene.background,fg=scene.fog;if(only){scene.background=new T.Color(0xf3ead6);scene.fog=null}
 const buf=new Uint8Array(w*h*4);try{R.setRenderTarget(rt);R.clear();R.render(scene,cam);R.readRenderTargetPixels(rt,0,0,w,h,buf)}finally{R.setRenderTarget(old);vis.forEach(([o,v])=>o.visible=v);scene.background=bg;scene.fog=fg;rt.dispose()}
 const g=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=((h-1-y)*w+x)*4;g[y*w+x]=Math.sqrt((buf[o]*.34+buf[o+1]*.5+buf[o+2]*.16)/255)}
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),im=c.createImageData(w,h),q=(x,y)=>g[min(h-1,max(0,y))*w+min(w-1,max(0,x))];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=hypot(q(x+1,y)-q(x-1,y),q(x,y+1)-q(x,y-1)),n=(sin(x*12.9+y*78.2)*43758.5)%1,l=min(1,max(0,q(x,y)+n*.05)),k=(floor(l*5)+min(1,((l*5)%1)*2.4))/5,v=max(0,.12+.9*k-min(.75,e*3.2)),o=(y*w+x)*4;im.data[o]=238*v+18;im.data[o+1]=228*v+18;im.data[o+2]=208*v+20;im.data[o+3]=255}c.putImageData(im,0,0);return cv.toDataURL('image/jpeg',.9)}
const rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
/* ---------- giving ---------- */
const give=(name,from,mute)=>{if(!S.got.some(g=>g.name===name))S.got.push({name,from,at:Date.now()});save();G.good();if(name==='江山竿'&&window.YunhuWild?.W){const Y=window.YunhuWild;Y.W.rod=1;Y.W.pick.rod=Y.rods.findIndex(r=>r.js);Y.save();setTimeout(()=>say('江山竿換上了！在雲湖釣到稀有魚的機會多 1%。湖裡最大的那條魚，只有它拉得動',5200),4200)}if(!mute)say('獲得　'+name,3600)};
const game=async(id,p)=>{H.lock=true;const v=await p;if(id===run)H.lock=false;alive(id);if(v===false)throw ABORT;return v};
const go=async(id,zone)=>{alive(id);if(L.state().zoneId!==zone){await X.enter(zone)}};
const K='小盞｜',LP=window.LakePaint;
let FLU,SLED,PL,SG,FLY,BB,MIX,TWO,CLUE,TREAD,FILM,TRAIL=null,isle=null;const act=(n,k,t)=>()=>{const q=cast.byName(n);if(q)q.G.userData[k]=t},must=v=>{if(v===false||v==null)throw ABORT;if(kid&&!kid.gone){kid.follow=true;kid.y=undefined}return v};const EV={},EVP={手印:[-10.72,-18.78],葫蘆:[-13.3,-19.3],花褲子:[-14.7,-20.0]},evShow=()=>{const d=S.side.cl_s11,h=S.part.ev||[];if(EV.pants){EV.pants.visible=!d&&!h.includes('花褲子');EV.gourds.visible=!d&&!h.includes('葫蘆')}};const ISLE=[-8.85,-20.05,-.62],DOCK=[-1.8,30.8];
/* ================= 大任務 ================= */
/* 大任務二：蘭花仙話多，留在梅樹旁邊等你問；問完才回蘭花谷 */
const lanBy=()=>{const n=cast.byName('蘭花仙');if(!n)return;const p=spot(-16.3,51.1);[n.x,n.z]=p;n.y=undefined;n.out=1;n.face=atan2(-19.1-p[0],55.3-p[1])},lanHome=()=>{const n=cast.byName('蘭花仙');if(!n)return;[n.x,n.z]=n.home;n.out=0};
/* 菊花仙膽小，躲在大花叢後面。她探頭看你的時候不要動，她縮回去的時候慢慢靠近。靠近三次，她就肯講話了 */
/* 花叢自己有一圈不能走的範圍，她就躲在那一圈裡面，不要再問「走不走得到」：以前問了，永遠是不行，她就一直站在原地，箭頭卻指著十公尺外的花叢（主委 12/28 18:16） */const juHide=(n,p,off)=>{const a=atan2(p[0]-X.x,p[1]-X.z);[n.x,n.z]=[p[0]+sin(a)*.78,p[1]+cos(a)*.78];n.y=X.zone.ground(n.x,n.z)+off};
async function soft(id){const n=cast.byName('菊花仙'),B=BB.MUM;let k=min(2,S.part.ju||0),off=-.60,calm=0,scare=0;n.out=1;const run_=async to=>{/* 她從這一叢跑到下一叢，看得到她往哪裡跑 */n.y=undefined;const w=(route([n.x,n.z],to)||[]).concat([to]);let i=0,l=performance.now();const t0=l;while(i<w.length&&performance.now()-t0<9000){await wait(16);alive(id);const t=performance.now();let v=5.2*min(.06,(t-l)/1000)*(quick?6:1);l=t;while(v>0&&i<w.length){const e=hypot(w[i][0]-n.x,w[i][1]-n.z);if(e<=v){[n.x,n.z]=w[i++];v-=e}else{n.face=atan2(w[i][0]-n.x,w[i][1]-n.z);n.x+=(w[i][0]-n.x)/e*v;n.z+=(w[i][1]-n.z)/e*v;v=0}}n.G.userData.moving=true}n.G.userData.moving=false};
 try{for(;k<3;k++){const p=B[k],away=()=>hypot(p[0]-X.x,p[1]-X.z)>14;/* 還很遠的時候先帶到花圃門口，也可以按「直接過去」 */H.goal=()=>away()?P.菊:p;let look=false,t=1.2,l=performance.now(),lx=X.x,lz=X.z,grace=0,done=false,sp=0;while(!done){await wait(30);alive(id);if(quick)break;const now=performance.now(),dt=min(.1,(now-l)/1000);l=now;const d=hypot(p[0]-X.x,p[1]-X.z);sp=sp*.6+.4*hypot(X.x-lx,X.z-lz)/max(.01,dt);lx=X.x;lz=X.z;const no='（'+(k+1)+' / 3）';/* 她躲的那一叢會一直輕輕晃 */if(p.g)p.g.rotation.x=.022*sin(now/170);H.nojump=away()?0:1;if(d>9){H.slow=1;look=false;t=1;off+=(-.60-off)*.2;juHide(n,p,off);n.face=atan2(X.x-n.x,X.z-n.z);H.goalText=k?'她躲到另一叢黃菊花後面了，再過去'+no:'去花圃找菊花仙。她躲在會晃的那叢黃菊花後面';continue}H.slow=.45;t-=dt;if(t<0){look=!look;grace=.55;t=look?1.2+random()*.9:(scare>2?3.2:2.6-.25*k)+random()*.7;if(look){G.tone(880,.12,'sine',.05);G.tone(1175,.16,'sine',.05,.09)}else G.tone(520,.16,'sine',.04)}grace=max(0,grace-dt);
   p.j=max(0,(p.j||0)-dt);if(p.g)p.g.rotation.z=.035*p.j*sin(now/22);off+=((look?-.12:-.60)-off)*min(1,dt*9);juHide(n,p,off);n.face=atan2(X.x-n.x,X.z-n.z);H.goalText=look?'她在看你！先不要動'+no:'她躲回去了。慢慢走近那叢黃菊花'+no;
   if(look&&!grace&&sp>.55){scare++;look=false;t=2.4;n.G.userData.shy=1.4;p.j=1;G.tone(300,.2,'triangle',.06);G.buzz(16);say(['（花叢抖了一下，她縮得更進去了。）','菊花仙：「你、你動了……」','（花叢一直抖。先等她不怕。）'][(scare-1)%3],2200);/* 嚇到她，自己也往後退一步 */const a=atan2(X.x-p[0],X.z-p[1]),q=[X.x+sin(a)*.6,X.z+cos(a)*.6];if(X.walk(...q)&&d<9){const y=X.yaw,pt=X.pitch;X.put(q[0],q[1],null,null,pt);X.look(y,pt)}lx=X.x;lz=X.z;sp=0}
   if(!look&&d<2.8)done=true}if(p.g)p.g.rotation.x=p.g.rotation.z=0;
  calm++;S.part.ju=k+1;save();if(k<2){H.slow=1;/* 她跑去下一叢的時候，箭頭跟著她 */H.goal=()=>[n.x,n.z];H.goalText='她嚇一跳，跑掉了！看她躲到哪一叢';juHide(n,p,-.05);n.G.userData.hop=1.2;n.G.userData.shy=0;G.tone(988,.2,'triangle',.07);say(['菊花仙：「哇啊！」','菊花仙：「你、你怎麼又來了……」'][k],1700);await wait(quick?20:900);alive(id);const a=atan2(B[k+1][0]-n.x,B[k+1][1]-n.z);await run_([B[k+1][0]+sin(a)*.9,B[k+1][1]+cos(a)*.9])}}
  S.part.ju=2;juHide(n,B[2],-.20);n.face=atan2(X.x-n.x,X.z-n.z)}finally{H.slow=1;H.nojump=0;H.goal=H.goalText=null;for(const p of B)if(p.g)p.g.rotation.x=p.g.rotation.z=0;if(id!==run){n.y=undefined;n.out=0;[n.x,n.z]=n.home;n.G.userData.moving=false}}}
/* 月洞門在 z＝66，湖在門裡面。小盞和爺爺都站在門裡 */
const GATE={get kid(){return spot(-24.3,63.4)},get yeye(){return spot(-26.6,62.6)}};
const yeyeGate=()=>{let n=cast.list.find(c=>c.id==='yeye');const p=GATE.yeye;if(!n)n=put('yeye',...p);[n.x,n.z]=p;n.y=undefined;n.face=atan2(GATE.kid[0]-p[0],GATE.kid[1]-p[1]);return n};
/* 他真的走出門：鏡頭留在門裡，看著他和影子一起走出去 */
async function walkOut(id){kid.follow=false;const s=GATE.kid,cy=X.zone.ground(...s),cam=new T.Vector3(s[0]+.5,cy+1.9,s[1]-6.2),look=new T.Vector3(s[0]+.1,cy+.9,s[1]+4),up=()=>{const q=max(0,min(1,(kid.z-s[1]-1.5)/7)),e=q*q*(3-2*q);cam.set(s[0]+.5+.5*e,cy+1.9+1.5*e,s[1]-6.2+7.4*e);look.set(s[0]+.1-.35*e,cy+.9-.35*e+(X.zone.ground(kid.x,kid.z)-cy)*e,max(s[1]+4,kid.z+.9))},to=[s[0]+.1,s[1]+13];
 await fade(()=>{[kid.x,kid.z]=s;kid.face=0;X.camera.position.copy(cam);H.lock=true;H.cam={fix:1,apply(){X.camera.position.copy(cam);X.camera.lookAt(look)}}},400);
 let on=true,l=performance.now();const iv=setInterval(()=>{const n=performance.now(),d=min(.12,(n-l)/1000);l=n;if(!on||id!==run)return clearInterval(iv);if(kid.z<to[1]){kid.z+=1.35*d*(quick?6:1);kid.x+=(to[0]-kid.x)*d*.5;kid.face=0;kid.G.userData.moving=true}else kid.G.userData.moving=false;up()},30);
 try{while(kid.z<66.2){await wait(40);alive(id)}await talk(id,['（他跨出門。這一次，影子走在他前面。）']);H.lock=true;await wait(quick?50:900);alive(id)}catch(e){H.cam=null;/* 中途換地圖，鏡頭要放開 */throw e}finally{on=false;kid.G.userData.moving=false}}
/* 小盞出門以後，爺爺跟你說他是怎麼來的。說完天色快轉到晚上，小盞才回來（主委 12/27 01:00、12/28 03:12） */
async function teaTalk(id){let hero=null;filmReady();kid.follow=false;kid.gone=true;try{const y=yeyeGate();
  await fade(()=>{H.sky=0;H.cam=null;kid.G.visible=false;const m=spot(-24.9,59.4);X.put(m[0],m[1],y.x,y.z);y.face=atan2(m[0]-y.x,m[1]-y.z);y.G.rotation.y=y.face},500);alive(id);
  await talk(id,['（小盞出門了。門口一下子好安靜，只剩你和爺爺。）','爺爺｜來，喝杯茶。我們在這裡等他。','你｜爺爺，小盞是怎麼來的？','爺爺｜以前這裡只有我一個人。每天泡一壺茶，倒兩杯，兩杯都是我喝。','爺爺｜有一天我想，畫一個孩子好了，請他喝一杯。','爺爺｜先畫手，要端茶。再畫腳，要走路。頭髮還沒乾，他就從紙上跳下來了。','你｜影子還沒畫？','爺爺｜來不及啊。他一站好就問我：「你要喝茶嗎？」','（爺爺笑了好久。）','爺爺｜我手上剛好端著一盞茶，就叫他小盞。','爺爺｜他第一次倒茶就滿出來，還說滿了就是很多。我想想也對，就沒有改他。','你｜他一個人出門，你不擔心嗎？','爺爺｜擔心啊。所以回家的那條路，我畫得特別粗。','爺爺｜以前都是他等我喝茶。今天換我等他。']);
  /* 兩個人站在門口看湖，太陽一點一點往下掉 */await fade(()=>{hero=F.make('xia');const f=PI-.12;hero.position.set(y.x+1.05,X.zone.ground(y.x+1.05,y.z-.1),y.z-.1);hero.rotation.y=f;scene.add(hero);y.face=f;y.G.rotation.y=f;H.lock=true;const g=X.zone.ground(y.x,y.z),po=X.camera.aspect<1,p=new T.Vector3(y.x+(po?.75:.95),g+(po?2.05:1.9),y.z+(po?3.4:3.1)),q=new T.Vector3(y.x+(po?-1.5:.5),g+(po?3.9:3.7),y.z-22);let t=0;H.cam={fix:1,apply(dt){t+=dt;X.camera.position.set(p.x,p.y+.02*t,p.z);X.camera.lookAt(q);F.animate(hero,performance.now()/1000,dt)}}},500);alive(id);
  await duskFall(id,['（茶喝了一杯，又一杯。太陽下山了，星星一顆一顆亮起來。）']);
  /* 爺爺先回房裡，只剩你在門口（主委 12/28 21:21「爺爺夜涼了說他先回房裡了 然後小盞騎哈士奇雪橇從月門洞出現 就接相伴動畫」） */
  await granBack(id,y,hero);
 }catch(e){H.cam=null;throw e}finally{hero&&hero.parent?.remove(hero);kid.gone=false;kid.y=undefined;H.sky=null;window.LakeRush=0}}
/* 他轉過身，慢慢走回園子裡，走出畫面 */
async function granBack(id,y,hero){H.lock=true;const cam=X.camera,po=cam.aspect<1,g=X.zone.ground(y.x,y.z),p1=new T.Vector3(y.x+(po?.95:1.5),g+1.42,y.z-(po?3.5:3.0)),l1=new T.Vector3(y.x+.25,g+.86,y.z);
 await fade(()=>{y.face=PI+.10;H.cam={fix:1,apply(dt){cam.position.copy(p1);cam.lookAt(l1);F.animate(hero,performance.now()/1000,dt)}}},350);alive(id);
 await talk(id,['爺爺｜夜涼了，我先回房裡。','爺爺｜小盞回來的時候，叫他跑慢一點。']);H.lock=true;
 const to=[y.x-3.6,y.z-5.2];let l_=performance.now(),t=0;while(t<(quick?.1:3.4)){await wait(16);alive(id);const n=performance.now(),dt=min(.06,(n-l_)/1000);l_=n;t+=dt;const dx=to[0]-y.x,dz=to[1]-y.z,d=hypot(dx,dz)||1;y.x+=dx/d*dt*1.05;y.z+=dz/d*dt*1.05;y.face=atan2(dx,dz);y.G.userData.moving=true}y.G.userData.moving=false}
/* 天色快轉：九秒從白天、黃昏走到滿天星星，雲也跟著跑（主委 12/28 03:12「那時候天空要是晚上」） */
async function duskFall(id,lines){const T1=quick?250:9000,t0=performance.now();let on=true;G.tone(392,1.6,'sine',.05);G.tone(330,2.2,'sine',.04,.5);const run_=(async()=>{while(on&&id===run){const q=min(1,(performance.now()-t0)/T1),e=q*q*(3-2*q);H.sky=2*e;window.LakeRush=q<1?260*sin(q*PI):0;if(q>=1)break;await wait(30)}window.LakeRush=0})();try{await talk(id,lines);H.lock=true;await run_;alive(id);S.part.dusk=1;save();await wait(quick?10:1100);alive(id)}finally{on=false;window.LakeRush=0}}
/* 晚上，他自己從門外回來 */
/* 晚上爺爺在房裡，月洞門前只有你 */const noYeye=()=>{const y=cast.list.find(c=>c.id==='yeye');y&&remove(y)};
async function comeHome(id){const s=GATE.kid,cy=X.zone.ground(...s),po=X.camera.aspect<1,cam=new T.Vector3(s[0]+.7,cy+1.75,s[1]-5.6),look=new T.Vector3(s[0]-.3,cy+1.0,s[1]+4);
 /* 騎哈士奇雪橇從山後面的路回來（主委 12/28 17:17）。停在門裡，坐在雪橇上喊。回傳的 off() 把雪橇收掉、小盞站回地上 */
 const M=await Promise.race([SLED.load(),wait(quick?20000:9000).then(()=>null)]);alive(id);if(!M)return runHome(id,s,cam,look);
 let R=null,near=0;const c2=new T.Vector3(),l2=new T.Vector3(),c3=new T.Vector3(),l3=new T.Vector3(),off=()=>{if(!R)return;R.off();R=null;H.cam=null;if(kid){[kid.x,kid.z]=GATE.kid;kid.G.position.set(kid.x,X.zone.ground(kid.x,kid.z),kid.z);kid.follow=true;faceMe(kid)}};
 try{await fade(()=>{kid.gone=false;kid.follow=false;kid.G.visible=true;R=SLED.ride(M,kid,[s[0]+.1,s[1]+1.3],quick);const m=spot(s[0]+.7,s[1]-4.4);noYeye();X.put(m[0],m[1],s[0],s[1]);H.lock=true;
   H.cam={fix:1,apply(dt){if(!R)return;R.step(min(.06,dt));if(R.left<34&&R.left>13.5){/* 中間換到路上：鏡頭在他前面倒退著拍 */R.ahead(po?6.6:5.6,c3);const a=R.yaw,k=R.p;X.camera.position.set(c3.x+cos(a)*1.15,c3.y+1.5,c3.z-sin(a)*1.15);X.camera.lookAt(l3.set(k.x,k.y+.72,k.z));return}near+=((R.left<8.5?1:0)-near)*min(1,dt*1.7);const e=near*near*(3-2*near);c2.set(s[0]+(po?.75:1.5),cy+(po?1.8:1.6),s[1]-(po?4.3:2.9));l2.set(s[0]+(po?.02:.1),cy+(po?.66:.78),s[1]+.9);X.camera.position.copy(c3.lerpVectors(cam,c2,e));X.camera.lookAt(l3.lerpVectors(look,l2,e))}}},500);alive(id);
  say('（門外有鈴鐺聲，越來越近。）',2800);while(!R.done){await wait(30);alive(id)}await wait(quick?20:900);alive(id);return off}catch(e){off();throw e}}
/* 雪橇沒下載到的時候：用跑的 */
async function runHome(id,s,cam,look){try{
  await fade(()=>{kid.gone=false;kid.follow=false;kid.y=undefined;[kid.x,kid.z]=[s[0]-.1,s[1]+15];kid.face=PI;kid.G.visible=true;kid.G.position.set(kid.x,X.zone.ground(kid.x,kid.z),kid.z);kid.G.rotation.y=PI;const m=spot(s[0]+.7,s[1]-4.4);noYeye();X.put(m[0],m[1],s[0],s[1]);H.lock=true;H.cam={fix:1,apply(){X.camera.position.copy(cam);X.camera.lookAt(look)}}},500);alive(id);
  say('（門外有腳步聲，跑得好急。）',2600);await wait(quick?20:900);let l=performance.now();while(kid.z>s[1]+.05){await wait(16);alive(id);const n=performance.now(),v=min(.06,(n-l)/1000)*4.7*(quick?6:1);l=n;const d=kid.z-s[1];kid.z-=min(d,v);kid.x+=(s[0]-kid.x)*min(1,v/max(d,.4));kid.face=PI;kid.G.userData.moving=true}
  kid.G.userData.moving=false;[kid.x,kid.z]=s;kid.G.userData.hop=3;await wait(quick?20:800);alive(id)}finally{H.cam=null;kid.G.userData.moving=false}
 faceMe(kid);kid.follow=true;return ()=>{}}
/* 大任務的獎勵：毛筆寫的一張卡，看完自己收起來 */
const prize=(id,name,kind,from)=>new Promise((res,rej)=>{give(name,from,1);H.lock=true;$('lkPic')?.remove();const d=document.createElement('div');d.id='lkPic';d.className='prize';d.innerHTML='<figure><small>'+from+'　完成</small><b></b><span>'+kind+'　・　收在任務簿的「收藏」裡</span></figure><button>收下</button>';d.querySelector('b').textContent=name;ui.append(d);const kill={run:id,at:[0,0],r:0,auto:1,kill:()=>{drop(kill);d.remove();rej(ABORT)}};points.push(kill);d.querySelector('button').onclick=()=>{drop(kill);d.remove();if(id===run)H.lock=false;res()};if(quick)setTimeout(()=>d.querySelector('button')?.onclick(),120)});
const MAIN=[
{q:1,k:'hello',zone:'cloudlake',at:P.門,name:'小盞的三個遊戲',do:'有個孩子跑到圓門邊，跟你揮手',async run(id){kid.follow=false;H.goal=()=>[kid.x,kid.z];const g=spot(-24.2,63.8);(async()=>{try{const w=(route([kid.x,kid.z],g)||[]).concat([g]);let i=0,l=performance.now();while(i<w.length&&id===run){await wait(16);const n=performance.now();let v=min(.06,(n-l)/1000)*5.4;l=n;while(v>0&&i<w.length){const e=hypot(w[i][0]-kid.x,w[i][1]-kid.z);if(e<=v){[kid.x,kid.z]=w[i++];v-=e}else{kid.face=atan2(w[i][0]-kid.x,w[i][1]-kid.z);kid.x+=(w[i][0]-kid.x)/e*v;kid.z+=(w[i][1]-kid.z)/e*v;v=0}}kid.G.userData.moving=true}kid.G.userData.moving=false;while(id===run&&!H.lock){faceMe(kid);kid.G.userData.wave=1.4;kid.G.userData.hop=.5;await wait(1700)}}catch(e){}})();await reach(id,()=>[kid.x,kid.z],5);kid.G.userData.hop=1.6;
  /* 西山有鬼：帶著他掉在外面的茶杯進來。他為什麼不回答，到月洞門那段才說 */const cup=!!window.MZ_YGCUP?.(1);await talk(id,[K+'有人！真的有人！',...(cup?['（他看到你手上的小茶杯。）',K+'我的杯子！我找它找好久了！','你｜你掉在外面的？',K+'……',K+'我叫小盞！你要喝茶嗎？喝茶！']:[K+'你好你好！我叫小盞！你要喝茶嗎？喝茶！']),'（茶滿出來了，他還在倒。）','你｜……滿了。',K+'滿了好！滿了就是很多！',K+'來，我介紹朋友給你認識！']);kid.follow=true}},
{q:1,k:'friends',zone:'cloudlake',at:P.友,name:'小盞的三個遊戲',do:'跟著小盞走，去認識他的朋友們',async run(id){if(!S.part.statue&&!S.part.st){await lead(id,[P.友[0]+1.2,P.友[1]+2.4],{lines:['小盞：「跟我來！在這邊！」','小盞：「快到了快到了！」'],late:'小盞：「快點快點！他們在等我們！」'});kid.follow=true}else await reach(id,P.友,S.part.statue?4:14);
  if(!S.part.statue){if(!S.part.st)await talk(id,[K+'這是石頭。那是松樹。他們是我最好的朋友。',K+'我跟石頭玩一二三木頭人，他好強，沒有輸過。',K+'我跟松樹玩躲貓貓，換他當鬼。他還在數。','你｜數多久了？',K+'去年開始數的。',K+'你要不要玩一二三木頭人？']);const r=await PL.statue(id,kid);if(r===false)throw ABORT;S.part.statue=1;save();await talk(id,r==='moved'?['（你又動了。他一點都不生氣，眼睛越來越亮。）',K+'你會動耶！',K+'石頭從來沒有動過。一次都沒有！']:['（你碰到樹了。他愣了一下。）',K+'你……走過來了。',K+'石頭從來沒有走過來過。'])}
  if(!S.part.tag){if(S.part.hide==null){await talk(id,[K+'再玩一個！你追我跑！',K+'你抓得到我，就算你贏！']);await chase(id)}if(!S.part.hide)await talk(id,[K+'再來再來！換躲貓貓！',K+'松樹數好久了，換你當鬼。',K+'你從五倒數，我去躲起來！']);await seek(id);S.part.tag=1;save()}
  if(!S.part.asked){await talk(id,[K+'我還有三個遊戲，一直玩不起來。','你｜為什麼？',K+'因為要兩個人。一個人走進畫裡玩，一個人在外面出題目。',K+'我只有一個人，只好自己出題，自己猜。',K+'……每次都猜對。一點都不好玩。']);const a=await ask(id,'小盞','你可以陪我玩嗎？',['好啊，走！','我先逛逛，等一下陪你']);if(a){await talk(id,[K+'好！我就在你旁邊，想玩再跟我說！'])}S.part.asked=a?1:2;save()}
  if(S.part.asked===1){H.goal=()=>[kid.x,kid.z];H.goalText='想玩的時候，跟小盞說';await press(id,'陪小盞玩',()=>[kid.x,kid.z],3.6);S.part.asked=2;save()}
  kid.G.userData.hop=2;await talk(id,[K+'太好了！！',K+'遊戲在湖心的塔裡面，有好多畫！我先跑過去等你！']);kid.follow=false;await fade(()=>{kid.G.visible=false;kid.gone=true},400)}},
{q:1,k:'find0',zone:'shuge',at:()=>[kid.x,kid.z],name:'第一個遊戲',do:'到湖心塔的畫閣，找小盞',async run(id){await reach(id,()=>[kid.x,kid.z],3.6);await talk(id,[K+'你來了！就是這幅，〈清明上河圖〉。',K+'我每天都趴在這裡看。看久了，裡面的人我都認得。',K+'我偷偷畫了六個人。你進去，照著畫像把他們找出來！','你｜你不一起進去嗎？',K+'不行不行，我要在外面出題目。一起進去，就沒有人出題目了。'])}},
{q:1,k:'find',zone:'bian',at:()=>null,name:'遊戲一・找人',do:'走進〈清明上河圖〉，照畫像找六個人',async run(id){await findPeople(id);give('毛筆','清明上河圖');await wait(1500)}},
{q:1,k:'paint0',zone:'shuge',at:()=>[kid.x,kid.z],name:'找到了',do:'回畫閣，跟小盞說六個人都找到了',async run(id){await reach(id,()=>[kid.x,kid.z],3.6);kid.G.userData.hop=1.6;await talk(id,[K+'六個都找到了？！一個都沒有少！','你｜他們都認得你。',K+'……他們看得到我喔？','你｜說你每天都在外面看他們。','（小盞摸摸頭，笑得好開心。）',K+'那我以後要跟他們揮手。',K+'第二個遊戲，在這幅〈千里江山圖〉。',K+'有山、有樹、有房子，還有亭子，顏色都掉光了，變成白的。',K+'墨先生想補，可是他眼睛花了，老是塗到外面。你進去補，我在外面跟你說哪裡沒塗到！'])}},
{q:1,k:'paint',zone:'qianli',at:()=>null,name:'遊戲二・補顏色',do:'走進〈千里江山圖〉，替白掉的山、樹、房子補上顏色',async run(id){await paintGame(id);give('墨','千里江山圖');await wait(1500)}},
{q:1,k:'duck0',zone:'shuge',at:()=>[kid.x,kid.z],name:'山回來了',do:'回畫閣找小盞',async run(id){dhFile();await reach(id,()=>[kid.x,kid.z],3.6);kid.G.userData.hop=1.6;await talk(id,[K+'我在外面都看到了！山、樹、房子，顏色一塊一塊跑回來！',K+'最後一個遊戲，〈太液荷風〉。趕鴨子上架！',K+'池子裡有九隻小鴨，每天亂跑，鴨媽媽追得好累。',K+'你幫牠把小鴨全部趕到木架上。牠們看到人就會往反方向跑喔！'])}},
{q:1,k:'duck',zone:'taiye',at:()=>null,name:'遊戲三・趕鴨子上架',do:'走進〈太液荷風〉，把九隻小鴨趕上木架',async run(id){await duckGame(id);give('一盞清水','太液荷風');await wait(1500)}},
{q:1,k:'sad',zone:'shuge',at:()=>[kid.x,kid.z],name:'玩完了',do:'回畫閣找小盞',async run(id){await reach(id,()=>[kid.x,kid.z],3.6);kid.G.userData.hop=2;await talk(id,[K+'三個遊戲都玩完了！！',K+'我從來沒有玩完過！以前每次都只玩一半！','你｜為什麼只有一半？',K+'因為沒有人在裡面啊。']);await prize(id,'虹橋屏風','家具','大任務一');await talk(id,[K+'走！我們去外面！我倒茶給你喝！','（小盞跑得好快，先衝出去了。）']);await fade(()=>{kid.G.visible=false;kid.follow=false},300)}},
/* 一出塔，梅花仙就跑來求救，接四君子（主委 12/28 09:40） */
{q:2,k:'ask',zone:'cloudlake',at:()=>TER(5.7,100),far:'小盞跑出塔了，跟上去',name:'梅花仙來求救',do:'小盞在塔外面等你',async run(id){const m=cast.byName('梅花仙'),old=m&&[m.x,m.z,m.face];let ok=0;try{await reach(id,TER(5.7,100),7);const me_=snap(...TER(6.0,92)),from=snap(23.5,-9.5),to=snap(10.35,-8.91);
  await fade(()=>{X.put(me_[0],me_[1],from[0],from[1]);kid.follow=false;kid.gone=false;kid.G.visible=true;const k=spot(9.55,-7.88,2);[kid.x,kid.z]=k;kid.face=atan2(from[0]-k[0],from[1]-k[1]);m.out=1;[m.x,m.z]=from;m.y=undefined;m.face=atan2(to[0]-from[0],to[1]-from[1])},350);alive(id);H.lock=true;H.face=m;
  /* 她一路跑，花瓣一路掉 */{let l=performance.now(),c=0;const t0=l;m.rt=null;while(hypot(m.x-to[0],m.z-to[1])>.2&&performance.now()-t0<7000){await wait(16);alive(id);const n=performance.now(),d=min(.06,(n-l)/1000);l=n;stroll(m,to,4.6*d*(quick?6:1));kid.face=atan2(m.x-kid.x,m.z-kid.z);m.G.userData.moving=true;if((c+=d)>.09){c=0;petals_(new T.Vector3(m.x,X.zone.ground(m.x,m.z)+1.0,m.z),2,.22,0)}}m.G.userData.moving=false}m.face=atan2(kid.x-m.x,kid.z-m.z);kid.face=atan2(m.x-kid.x,m.z-kid.z);
  await talk(id,['（梅花仙跑過來，花瓣掉了一路。）','梅花仙｜小盞！你有沒有看到竹仙姊姊？',K+'沒有耶，我們剛剛在趕鴨子。','梅花仙｜她不見了。湖邊、茶亭，我都找過了。',K+'她是不是在玩躲貓貓？','梅花仙｜……玩躲貓貓，會先說一聲。','你｜我們幫你找。',K+'我最會找人了！走！','梅花仙｜先跟我回梅樹下。老二和老四都在那裡。'],m);await fade(()=>{[m.x,m.z,m.face]=old;m.out=0;m.y=undefined;kid.follow=true},400);ok=1}finally{H.face=null;if(!ok&&m){[m.x,m.z,m.face]=old;m.out=0;m.G.userData.moving=false}if(kid)kid.follow=true}}},
{q:2,k:'mei',zone:'cloudlake',at:P.梅,name:'梅蘭菊無竹　1 / 5',do:'跟梅花仙回梅樹下。那邊好像在吵架',async run(id){const m=cast.byName('梅花仙'),g=['蘭花仙','菊花仙','梅花仙'].map(n=>cast.byName(n)),old=g.map(n=>[n.x,n.z,n.face]);let ok3=0;const come=()=>[[1.7,.7],[-1.6,.9]].forEach(([a,b],i)=>{const p=spot(m.x+a,m.z+b);[g[i].x,g[i].z]=p;g[i].out=1}),home=()=>g.forEach((n,i)=>{[n.x,n.z,n.face]=old[i];n.out=0}),done=()=>{home();lanBy();const p=snap(-19.1,55.3);X.put(p[0],p[1],-17.6,51.6);if(kid){const q=spot(p[0]-1.6,p[1]+1.2,3);if(q)[kid.x,kid.z]=q}};try{if(hypot(X.x-m.x,X.z-m.z)<30)await fade(come,250);else come();alive(id);await reach(id,P.梅,5);await fade(()=>{const po=PL.tall(),c=[-20.5,57.4],f=snap(-20.2,po?52.4:53.2);X.put(f[0],f[1],...c);line(['蘭花仙','梅花仙','菊花仙'],c,f,po?.98:1.5);if(kid){kid.follow=false;const p=spot(f[0]+2.1,f[1]+2.6,2);if(p)[kid.x,kid.z]=p;faceMe(kid)}},320);await talk(id,['蘭花仙｜我就說嘛！她一定是去釣魚了！',act('菊花仙','shy',3),'菊花仙｜二姊……湖邊找過三次了……','蘭花仙｜那就是第四次會找到！','梅花仙｜都安靜。他們是來幫忙的。','你｜竹仙長什麼樣子？','蘭花仙｜高高的、瘦瘦的、綠綠的！啊！在那裡！！',act('菊花仙','shy',3),'菊花仙｜二姊……那是曬衣服的竹竿……','蘭花仙｜……難怪她不理我。','梅花仙｜賞花那天，有人說了一句「竹子又沒有花」。',()=>{lookAll(['梅花仙','菊花仙','小盞'],'蘭花仙');H.face=cast.byName('梅花仙')},'（大家慢慢轉頭，看著蘭花仙。）','蘭花仙｜是我說的沒錯，可是那是稱讚啊！','梅花仙｜……哪裡是稱讚。','蘭花仙｜沒有花，就不會打噴嚏啊！',()=>{unlook();['蘭花仙','梅花仙','菊花仙','小盞'].forEach(k=>{const n=cast.byName(k);n&&faceMe(n)})},'梅花仙｜她那天什麼都沒說。笑了一下，就走了。',act('菊花仙','shy',4),'菊花仙｜我、我有看到……三姊的眼睛紅紅的。','菊花仙｜她走進畫閣第四幅畫，變成一根竹子了……',K+'第四幅？我們剛剛才從那裡出來！','菊花仙｜我、我有看到你們……可是我不敢講……','梅花仙｜她從小就愛笑，又愛忍。你敲她，她會慢半拍才笑出來。','梅花仙｜這是第一個辦法。另外兩個，老二和老四知道。','（菊花仙臉一紅，跑回花後面躲起來了。）']);await fade(done,400);ok3=1}finally{unlook();if(!ok3)home();if(kid)kid.follow=true}}},
{q:2,k:'lan',zone:'cloudlake',at:()=>{const n=cast.byName('蘭花仙');return n?[n.x,n.z]:P.蘭},name:'梅蘭菊無竹　2 / 5',do:'蘭花仙就在旁邊，問她有什麼辦法',async run(id){lanBy();await reach(id,()=>{const n=cast.byName('蘭花仙');return [n.x,n.z]},3.6);await talk(id,['蘭花仙｜找竹子喔？簡單！','蘭花仙｜你對每一根竹子說「你好漂亮」，會臉紅的就是她！','你｜竹子會臉紅嗎？','蘭花仙｜不會啊。所以很難。','你｜……還有別的辦法嗎？','蘭花仙｜有啊！她很倔。風往東吹，她就往西倒！','蘭花仙｜我以前每天拿扇子搧她，好好玩！像這樣——！',act('蘭花仙','hop',.8),'（她用力一搧，自己的頭髮全部蓋到臉上。）','蘭花仙｜……天黑了？','蘭花仙｜（把頭髮撥開）扇子借你。搧的時候離自己遠一點。','蘭花仙｜欸，你們找到她，先不要說是我說的。','蘭花仙｜我想自己跟她說對不起。我練習好幾天了。']);await fade(lanHome,400)}},
{q:2,k:'ju',zone:'cloudlake',at:P.菊,name:'梅蘭菊無竹　3 / 5',do:'去花圃找菊花仙。慢慢來，她很膽小',async run(id){await soft(id);const J=cast.byName('菊花仙'),up=o=>()=>{J.y=X.zone.ground(J.x,J.z)+o};try{await talk(id,['（菊花仙躲在花後面，只露出兩隻眼睛。）','菊花仙｜請、請問……你會咬人嗎？','你｜不會。','菊花仙｜那、那就好……',up(-.04),'（她站起來一點點。又蹲回去一點點。）',up(-.16),'菊花仙｜三姊什麼都會變，就是影子變不了……','菊花仙｜太陽底下，影子還是她自己……','（小盞低頭看了看自己的腳，沒有說話。）','菊花仙｜我晚上怕黑。以前三姊都會在窗戶外面，沙沙沙地唱歌給我聽。','菊花仙｜現在好安靜……我都睡不著……','菊花仙｜你們找到她的話，幫我跟她說……',up(0),'菊花仙｜……不要。我、我自己說。','菊花仙｜我、我們先去畫裡的山亭等……你找到三姊，帶她來。',act('菊花仙','hop',1),'菊花仙｜我今天要很勇敢！',up(-.62),'（講完，她又躲回花後面了。）'])}finally{const h=()=>{J.y=undefined;J.out=0;[J.x,J.z]=J.home};if(id===run)await fade(h,300);else h()}S.part.ju=0}},
{q:2,k:'bamboo',zone:'zhulin',at:()=>null,name:'梅蘭菊無竹　4 / 5',do:'走進〈竹林雅聚〉，找出竹仙',async run(id){await bambooHunt(id)}},
{q:2,k:'last',zone:'zhulin',at:()=>[1.4,-40],name:'梅蘭菊無竹　5 / 5',do:'到山亭，請竹仙回來',async run(id){const A=[1.4,-40.2];await fade(()=>{if(!cast.byName('竹仙'))put('zhu',2.3,-41.6,{face:-.6});[['mei',-.6,-39.2],['lan',.2,-38.2],['ju',-1.2,-40.6]].forEach(([i,x,z])=>cast.list.some(c=>c.id===i)||put(i,x,z));if(!cast.byName('小盞')){kid=put('xiaozhan',2.8,-38.8);ghost(kid.G,!S.shadow);kid.follow=false}},hypot(X.x-A[0],X.z-A[1])<16?300:1);alive(id);await reach(id,A,4.5);await fade(()=>{X.put(...snap(1.2,-36.4),1.2,-41);line(['蘭花仙','梅花仙','竹仙','菊花仙','小盞'],[1.2,-41.0],[1.2,-36.4],PL.tall()?.86:1.25)},320);
  await talk(id,['（三個姊妹擠在小路上，誰都不敢先說話。）','竹仙｜我沒有花。你們找我幹嘛。','（風吹過來，整片竹林沙沙地響。）','梅花仙｜風來了，我們只會掉花瓣。','梅花仙｜只有你，風來了會唱歌。',act('蘭花仙','fish',5.7),()=>{for(let i=0;i<4;i++)setTimeout(()=>PL.hiss(.28,2600,.09),420+i*1150)},'蘭花仙｜對啊！我們只會掉頭髮！你還能釣魚！咻——咻咻咻！',act('菊花仙','hop',1.4),'菊花仙｜二、二姊！！！','竹仙｜……釣魚？','蘭花仙｜釣魚竿不是竹子做的嗎？我在誇她耶！','梅花仙｜你先不要說話。',act('菊花仙','shy',5),'（菊花仙抓緊手上的花，往前走了一步。又一步。）',act('菊花仙','shy',0),act('菊花仙','hop',1),'菊花仙｜三、三姊！！沒有你唱歌，我晚上都睡不著！！','（整片竹林都安靜了。這是她這輩子最大聲的一次。）','蘭花仙｜那個……我那天是想說，你沒有花，也很好看。','蘭花仙｜我的嘴巴都比腦袋快。對不起。','竹仙｜……我還以為，我是多出來的那一個。','梅花仙｜梅、蘭、竹、菊。少一個字，就不好聽了。',K+'我泡了茶喔！',K+'你不回來，就會多一杯沒有人喝。','（竹仙低著頭。忍了半拍。）',act('竹仙','laugh',9),'竹仙｜……噗。','竹仙｜釣、釣魚竿……哈哈哈哈哈！',act('蘭花仙','hop',1.6),'蘭花仙｜你看！她笑了！我就說我很會安慰人！',act('菊花仙','hop',1),'菊花仙｜二姊！！！']);await fade(()=>{X.put(...snap(1.2,-36.4),1.2,-41);line(['梅花仙','蘭花仙','竹仙','菊花仙'],[1.2,-41.0],[1.2,-36.4],PL.tall()?.86:.98);const k=cast.byName('小盞');if(k){const q=spot(3.7,-38.6,2);if(q)[k.x,k.z]=q;k.face=atan2(1.2-k.x,-41-k.z)}},320);await talk(id,['竹仙｜……好久沒有一起唱歌了。','菊花仙｜今天晚上……可以唱給我聽嗎？',act('竹仙','laugh',2),'竹仙｜每天晚上都可以。','菊花仙｜那、那我來起音！','蘭花仙｜你起音？真的假的！','梅花仙｜風來了。跟著拍子，咱們一起唱！']);if(!await BB.song(id,['梅花仙','蘭花仙','竹仙','菊花仙'],[1.2,-41.0],[1.2,-36.4]))throw ABORT;alive(id);give('流雲琴案','大任務二',1);
  await talk(id,[K+'出來這麼久，先回去找爺爺一下吧，不然爺爺會擔心我。'])}},
/* 四姊妹和好，手牽手去湖邊。小盞看著地上的四個影子（主委 12/28 11:28「真好 有影子真好」） */
{q:3,k:'four',sky:AFTERNOON,lockSky:true,zone:'cloudlake',at:()=>FOURAT,far:'和小盞出塔，沿湖往渡口走，回去找爺爺',name:'四個影子',do:'和小盞回去找爺爺，先經過渡口',async run(id){await fourShadows(id)}},
{q:3,k:'gate',zone:'cloudlake',sky:AFTERNOON,lockSky:true,at:P.門,name:'月洞門',do:'跟著小盞走，經過月洞門再回茶亭',async run(id){kid.G.userData.sad=1;if(!S.part.gate){/* 半路經過石頭和松樹，他才說出來 */if(!S.part.bye){await lead(id,[P.友[0]+1.75,P.友[1]+1.75],{near:4,sad:true,late:'（小盞停下來，等你跟上。）'});kid.G.userData.sad=1;/* 小盞和石頭都要看得到 */const s=stoneAt(),y=X.zone.ground(...s),po=X.camera.aspect<1,cp=new T.Vector3(s[0]+(po?1.0:.9),y+1.55,s[1]+(po?3.7:2.9)),cl=new T.Vector3(s[0]-.42,y+(po?.45:.55),s[1]+.1);try{await fade(()=>{kid.follow=false;kid.lead=null;[kid.x,kid.z]=[s[0]-1.0,s[1]+.42];kid.y=undefined;kid.face=PI*.42;H.lock=true;H.cam={fix:1,apply(){X.camera.position.copy(cp);X.camera.lookAt(cl)}}},350);alive(id);await talk(id,['（小盞在石頭旁邊停下來，摸摸他的頭。）',K+'石頭不會走。松樹也不會走。',K+'你跟他們不一樣，你會動。',K+'會動的，都會走。','你｜那你跟我一起出去玩啊。','（他沒有回答，低著頭往前走。）'])}finally{H.cam=null}S.part.bye=1;save();kid.follow=true}kid.G.userData.sad=1;await lead(id,GATE.kid,{near:4,sad:true,late:'（小盞停下來，等你跟上。）'});
  await talk(id,['（午後的陽光斜斜照過來。小盞也往前挪了一步。）','你｜咦？小盞，你的呢？',
   K+'小盞沒有影子……',K+'爺爺畫我的時候，連頭上的紅繩都畫了。就差一個影子。',
   K+'有一次，我端著茶跑出去，想請門外的人喝。',K+'他們一看我腳底下，喊了聲「有鬼啊」，全跑了。',
   '你｜等爺爺把影子畫好了，我們再一起出去，好不好？',
   K+'我不想出去了……',K+'因為這樣爺爺就沒人陪了……']);
  await callFromPath(id);alive(id);S.part.gate=1;save()}
  waitAtStone();if(!cast.byName('爺爺'))putYeye();H.goal=P.茶;H.goalText='去雲邊茶亭找爺爺';await reach(id,P.茶,5);
  await talk(id,['爺爺｜你就是陪小盞玩的那位吧。他今天笑得好大聲，我在這裡都聽到了。','你｜爺爺，他的影子……','爺爺｜我答應過要替他畫的。','爺爺｜那天他從門外跑回來，茶壺是空的，什麼都沒說。','爺爺｜隔天他就說，不想出去了。','爺爺｜我想，他是嚇到了。我就不敢再提，怕他難過。','（你摸摸口袋。筆、墨、水，剛好都有。）','爺爺｜不急。他哪天想出去了，爺爺再慢慢給他畫。']);
  await stoneAsleep(id)}},
/* 17　從午後玩到晚上。支線結束仍須回茶亭。 */
{q:3,k:'help',zone:'cloudlake',sky:outingSky,lockSky:true,at:()=>{const n=nextHelp();return n?[n.x,n.z]:P.茶},name:'幫大家的忙',do:'陪小盞去幫大家的忙',async run(id){
  kid.follow=true;kid.gone=false;kid.G.visible=true;
  if(todo().length&&!S.part.helped){S.part.helped=1;save()}
  let told=0;H.goal=()=>{const n=nextHelp();return n?[n.x,n.z]:P.茶};
  while(todo().length){
   if(hypot(X.x-P.茶[0],X.z-P.茶[1])>24)noYeye();
   const t=todo(),n=nextHelp(),fly=t.length===1&&t[0].id==='cl_s11'&&!antlerOn();
   H.goalText=fly?'水上飄要戴櫻枝鹿角。去望月丘陵，做完《櫻花下等你》就有':'幫大家的忙，還剩 '+t.length+' 件'+(n?'　最近的是'+n.name:'');
   if(fly&&!told&&!H.lock){told=1;say('小盞：「老漁翁那邊還沒去耶。我聽說望月丘陵有會開花的鹿角！」',5200)}
   await wait(quick?40:400);alive(id)
  }
  H.goal=H.goalText=null;
  // 若很快就幫完忙，讓最後一段日落在對話中平順收尾，不直接切成夜景。
  if(outingSky()<2&&S.part.homeAt==null){S.part.homeAt=Date.now();save()}
  if(cast.byName('爺爺')){await fade(()=>{alive(id);noYeye()});alive(id)}
  await talk(id,[K+'哇！我們今天幫了好多人耶！',K+'走！回去跟爺爺說！']);kid.G.userData.hop=2;
  if(!quick&&outingSky()<2){await wait(min(6000,max(0,S.part.homeAt+6000-Date.now())));alive(id)}
  if(!S.part.helped)await gaze(id,P.渡[0],X.zone.ground(...P.渡)+1,P.渡[1],[K+'你看，湖上的螢火蟲都亮起來了！'])
}},
/* 18　回茶亭才道別。先說完最後一句，再取當下的台灣日期。 */
{q:3,k:'dawn',zone:'cloudlake',sky:()=>promised()&&!waitingForMorning()?0:2,lockSky:true,at:()=>promised()?null:P.茶,name:'明天見',do:teaHint,async run(id){
  noYeye();
  if(!promised()){
   kid.follow=true;kid.gone=false;kid.G.visible=true;
   H.goal=P.茶;H.goalText=teaHint;await reach(id,P.茶,5);alive(id);
   H.goal=null;
   await talk(id,[K+'爺爺！！我們回來了！']);
   await gaze(id,59,X.zone.ground(59,-62.6)+1.1,-62.6,['（沒有人回答。只聽見湖水輕輕拍著岸。）']);
   await talk(id,[K+'……爺爺好像去睡覺了。',K+'噓……我們小聲一點。',K+'那我們明天再繼續玩吧！',
    '你｜好。明天再來找你。',K+'打勾勾喔！','（小盞伸出小指頭，輕輕勾住你的手。）',K+'明天見！']);
   alive(id);S.part.night=1;delete S.part.wake;S.part.eve=today();save();
   await fade(()=>{alive(id);tuckIn()});alive(id);say(restHint(),5200)
  }else tuckIn();
  H.hunt=1;H.goal=null;H.goalText=restHint();
  try{while(waitingForMorning()&&!quick){await wait(700);alive(id)}}finally{
   if(id===run){H.hunt=0;if($('lkMsg').textContent===restHint())$('lkMsg').style.opacity=0}
  }
  while(H.lock||H.brush){await wait(300);alive(id)}
}},
/* 19　昨晚以為爺爺睡了，天亮後才發現連筆也不見了。 */
{q:3,k:'miss',zone:'cloudlake',sky:0,lockSky:true,at:P.茶,name:'爺爺去哪了',do:'和小盞回雲邊茶亭叫爺爺起床',async run(id){
  noYeye();kid.follow=true;kid.gone=false;kid.G.visible=true;
  if(!S.part.greeted){
   await talk(id,[K+'你來啦！！',K+'我們去叫爺爺起床！']);alive(id);S.part.greeted=1;save()
  }
  await reach(id,P.茶,5);await talk(id,[K+'爺爺，起床囉！']);
  await gaze(id,59,X.zone.ground(59,-62.6)+1.1,-62.6,['（茶亭裡沒有人。茶壺還是溫的。）']);
  await talk(id,[K+'奇怪，爺爺怎麼不見了？',K+'他的筆也不見了！',K+'爺爺也要跟我玩躲貓貓嗎？',K+'……可是他沒有先說一聲。','你｜走，我們去找他。'])
}},
{q:3,k:'cups',zone:'cloudlake',at:[59,-62.6],name:'爺爺去哪了・第一關',do:'去雲邊茶亭，看爺爺留下了什麼',async run(id){const T0=PL.TABLE,{n,gap,scale}=PL.cupLayout(S.part.cup),ups=Array.from({length:n},(_,i)=>{const g=PL.cupMesh();g.scale.setScalar(scale);return extra(g,T0[0]+.087+(i-(n-1)/2)*gap,T0[1],T0[2]+(S.part.note?.205:.45))});H.goal=[59,-62.6];if(!S.part.note){const pc=document.createElement('canvas');pc.width=128;pc.height=176;{const c=pc.getContext('2d');c.fillStyle='#f6edd4';c.fillRect(0,0,128,176);c.strokeStyle='#2a2724';c.lineCap='round';for(let q=0;q<4;q++)for(let i=0;i<6-q%2;i++){c.lineWidth=3+((i*7+q)%3);c.beginPath();c.moveTo(104-q*25,20+i*24);c.quadraticCurveTo(96-q*25,28+i*24,102-q*25,36+i*24);c.stroke()}}const nt=extra(mesh(new T.PlaneGeometry(.24,.33),new T.MeshStandardMaterial({map:new T.CanvasTexture(pc),roughness:.95,side:T.DoubleSide})),T0[0]-.02,T0[1]+.012,T0[2]+.12);nt.rotation.set(-PI/2,0,.16);H.goalText='走進茶亭，看看桌上的紙條';await press(id,'看桌上的紙條',[59,-63],3.4);await gaze(id,T0[0],T0[1],T0[2],['（茶桌上壓著一張紙條，墨還沒乾。）','紙條｜小盞，爺爺去畫一張很大的畫。','紙條｜想找我，就跟你的新朋友一關一關玩過來。要兩個人才玩得完。','紙條｜第一關，就在這張桌上。從三杯猜到七杯，猜對五回，就有下一個線索。',K+'真的是躲貓貓！',K+'爺爺知道我交到朋友了耶！',K+'咦？杯子裡有個小小的我！',K+'快看！爺爺要我們猜猜，小小的我躲在哪一杯！']);nt.parent?.remove(nt);S.part.note=1;save()}else{H.goalText='走進茶亭，看看桌上的杯子';await press(id,'坐下來',[59,-63],3.4)}ups.forEach(u=>u.parent?.remove(u));if(!await PL.cups(id,kid))throw ABORT;kid.follow=true;await talk(id,[K+'我每天在這張桌子喝……泡茶！從來不知道下面有藏東西！','你｜這是鐘槌。鐘樓的。',K+'和尚的鐘槌！原來在這裡！',K+'那第二關就是敲鐘！我想敲很久了！'])}},
{q:3,zone:'cloudlake',at:P.鐘,name:'爺爺去哪了・第二關',k:'stele',do:'帶鐘槌去聽雲鐘樓，玩第二關',async run(id){await stele(id)}},
{q:3,k:'wheels',zone:'cloudlake',at:P.廊,name:'爺爺去哪了・第三關',do:'去聽經廊，照石碑的字轉經輪',async run(id){H.goal=[70.6,-41];await press(id,'轉經輪',[70.6,-41],3.4);if(!await PL.wheels(id,steleWords(),kid))throw ABORT;await talk(id,[K+'行腳僧叔叔每天都來轉，從來沒有掉過東西。','行腳僧｜……我也想知道為什麼。',K+'因為你都用走的，沒有看字啊。','行腳僧｜（愣住）有字？',K+'這是爺爺的油燈！……啊，爺爺說過，洞府門口住著一個朋友，我一直看不到。','你｜會不會是太暗了？提著燈去看看。'])}},
{q:3,k:'lamp',zone:'cloudlake',at:()=>LAMPAT,name:'爺爺去哪了・第四關',do:'提著油燈去棲霞洞府，找爺爺的朋友',async run(id){heaps();H.goal=LAMPAT;await press(id,'放下油燈',LAMPAT,3.6);if(!S.part.sh)await talk(id,[K+'爺爺說的朋友，就住在這裡。',K+'我看了好久，只有三堆石頭。我跟它們說你好，沒有人理我。','你｜用燈照照看。']);if(!await PL.lamp(id,kid))throw ABORT;kid.follow=true}},
{q:3,zone:'cloudlake',at:()=>S.part.stone==='手'||S.part.stone==='洞'||!S.part.plate?P.洞:P.友,name:'爺爺去哪了・第五關',k:'plates',do:'去棲霞洞府，踩踩看爺爺指的石板',async run(id){await plates(id)}},
{q:3,k:'view1',zone:'cloudlake',at:()=>VIEWS[0].p,name:'爺爺去哪了・第六關',do:'照著第一張圖，走到爺爺畫畫的地方',async run(id){await align(id,0)}},
{q:3,k:'view2',zone:'cloudlake',at:()=>VIEWS[1].p,name:'爺爺去哪了・第七關',do:'照著第二張圖，走到爺爺畫畫的地方',async run(id){await align(id,1)}},
{q:3,k:'view3',zone:'cloudlake',at:()=>VIEWS[2].p,name:'爺爺去哪了・第八關',do:'照著第三張圖，走到爺爺畫畫的地方',async run(id){yeyeTop();await align(id,2)}},
{q:3,k:'top',zone:'cloudlake',at:P.塔,name:'塔頂',do:'爺爺在塔的屋頂上。上去看看',async run(id){yeyeTop();await press(id,'爬上塔頂',P.塔,6);await topTalk(id)}},
{q:3,k:'stroke',sky:0,zone:'cloudlake',at:()=>TER(5.25,67.5),name:'小盞的影子',do:'跟爺爺一起握筆，替小盞畫上影子',async run(id){const q=TER(5.25,67.5);if(!cast.list.some(c=>c.id==='yeye')||hypot(kid.x-q[0],kid.z-q[1])>1.2){if(hypot(X.x-kid.x,X.z-kid.z)<26)await fade(()=>terrace(false),250);else terrace(false);alive(id)}await reach(id,q,6.5);if(!S.shadow){await talk(id,['爺爺｜來，小盞站好，不要動。','爺爺｜從腳開始，沿著虛線畫一圈，畫到另一隻腳。']);if(!await PL.shade(id,kid,q))throw ABORT;S.shadow=1;save();ghost(kid.G,false)}{/* 說「它會一直陪著你」的時候，鏡頭要看得到地上的影子 */const [ux,uz]=(q=>q.map(v=>v/hypot(...q)))(SH()),y=X.zone.ground(kid.x,kid.z),w=X.camera.aspect<1?1.28:1,cp=new T.Vector3(kid.x+ux*1.9*w+uz*2.0*w,y+1.95*w,kid.z+uz*1.9*w-ux*2.0*w),cn=X.camera.aspect<1?.42:.95,cl=new T.Vector3(kid.x+ux*cn,y+(X.camera.aspect<1?.28:.10),kid.z+uz*cn);let k=0;const p0=X.camera.position.clone(),q0=X.camera.quaternion.clone(),q1=new T.Quaternion(),M4=new T.Matrix4().lookAt(cp,cl,new T.Vector3(0,1,0));q1.setFromRotationMatrix(M4);H.cam={fix:1,apply(dt){k=min(1,k+dt/1.1);const e=k*k*(3-2*k);X.camera.position.lerpVectors(p0,cp,e);X.camera.quaternion.copy(q0).slerp(q1,e)}};try{await talk(id,['爺爺｜它會一直陪著你，走到哪裡都是。','爺爺｜去吧，先帶它去渡口照照水。玩夠了，到月洞門找我。'])}finally{H.cam=null}}await fade(()=>{remove(cast.list.find(c=>c.id==='yeye'));yeyeGate();kid.follow=true},400)}},
{q:3,k:'end2',sky:()=>S.part.dusk?2:0,zone:'cloudlake',at:P.渡,name:'最後一個遊戲',do:'帶小盞去渡口，照照水面',async run(id){if(!S.part.tag2){await reach(id,P.渡,6);await talk(id,['（小盞趴在渡口邊往下看。湖裡有一個人，也趴著看他。）',K+'哇！','（他伸手去摸，水面的人也伸出手。）',K+'我知道有一個遊戲叫踩影子！',K+'以前我沒有影子，都不能玩。現在可以了！',K+'這裡會掉進水裡。我們去岸上玩！']);await lead(id,snap(-2.2,44.6),{lines:['小盞：「來這邊！這邊比較大！」']});kid.follow=true;await tagGame(id);S.part.tag2=1;save();await talk(id,[K+'有影子真好！！','（這一次，他是笑著喊的。）',K+'對了！爺爺在月洞門等我們！',K+'走，我帶你過去！'])}
  if(!S.part.dusk){yeyeGate();await lead(id,GATE.kid,{near:4.4,lines:['小盞：「快點快點！」','小盞：「影子也跟上了！」'],late:'小盞：「在這邊！」'});await talk(id,['（小盞站在月洞門前面，抱著那張地圖。）','爺爺｜茶壺帶了嗎？',K+'帶了！這次不會灑出來。',K+'爺爺，我會回來跟你說外面長怎樣！','爺爺｜那我先把茶煮好。']);
  SLED.load();await walkOut(id);await teaTalk(id)}}},
/* 片尾《如影隨行》（主委 12/28 17:11）：晚上小盞從月洞門跑回來，喊「爺爺！我回來了！！」就接動畫，動畫的第一句也是這一句。
   動畫在 film/xiangban/（另一個帳號做的，說明在它的 README.md）。沒看完就離開，走回月洞門再按一次。以前的片尾《還沒畫完的畫》（lakefilm.js）留著，沒有接進任務 */
{q:4,k:'film',sky:2,zone:'cloudlake',at:()=>GATE.kid,name:'如影隨行',do:'去月洞門，等小盞回來',async run(id){noYeye();SLED.load();filmReady();let off=()=>{};try{
  /* 你本來就在門口等，小盞一回來喊完那句話，動畫自己開始（主委 12/28 21:23「直接開始 不用玩家按 並確保一定要有音樂」） */
  /* 喝茶那段的鏡頭還定在門口，鏡頭定住的時候不會檢查有沒有走到，會永遠等下去（主委 12/28 21:21「為什麼沒接到」）。人已經在門口就直接接下去 */const here=r=>hypot(X.x-GATE.kid[0],X.z-GATE.kid[1])<r;if(!here(10))H.cam=null;
  if(!S.part.home){if(!here(10))await reach(id,GATE.kid,10);off=await comeHome(id);H.lock=true;kid.G.userData.wave=1.6;say('小盞：「爺爺！我回來了！！」',2600,1);await wait(quick?20:1900);alive(id);S.part.home=1;save()}
  else{H.goal=GATE.kid;H.goalText='去月洞門，聽小盞說外面的事';H.cam=null;await reach(id,GATE.kid,5.5)}
  /* 走回家的進度先存，玉簪等片尾播完或玩家主動略過，由獎勵卡發一次。 */
  const restore=()=>{
   off();H.cam=null;
   if(kid){
    kid.gone=false;kid.way=null;kidBack();faceMe(kid);
    kid.G.rotation.y=kid.face;
    kid.G.position.set(kid.x,X.zone.ground(kid.x,kid.z),kid.z);
    Object.assign(kid.G.userData,{sit:0,free:0,wave:0,hop:0});
   }
   noYeye();putYeye()
  };
  if(!await showFilm(id,restore))throw ABORT;
  alive(id);await prize(id,'青山玉簪','頭飾','大任務三')}finally{off()}}}];
/* 播放《如影隨行》：看完或按「跳過」才算數。播的時候雲湖的畫面先停著不畫，手機才不會兩邊一起跑 */
/* 趁著喝茶、等天黑的時候，先把動畫和歌下載好 */const filmReady=()=>{if(quick||window.LakeQuick)return;SND.film?.prep();import('/three-maps/film/xiangban/player.js?v=5').then(m=>m.prepare()).catch(()=>{})};
// 雪橇這一鏡不能用 fade，否則 MELT 會再拍一張坐在雪橇上的畫面。
// 等一般場景實際更新兩次骨架和鏡頭，再讓播放器淡出。切頁、離開時也能收尾。
let homeFrames=0;
async function showFilm(id,restore){
 if(quick||window.LakeQuick){restore?.();return true}
 const still=()=>{};
 H.lock=true;
 async function beforeReturn(){
  alive(id);
  if(H.film!==still)return;
  H.film=null;restore();
  const start=homeFrames;
  while(id===run&&homeFrames-start<2&&zoneId==='cloudlake'){
   await new Promise(requestAnimationFrame)
  }
 }
 try{
  const {play}=await import('/three-maps/film/xiangban/player.js?v=5');
  alive(id);H.film=still;
  const r=await play({H,isCurrent:()=>id===run,autoStart:true,beforeReturn:restore&&beforeReturn,
   muted:!!(window.YUNHU_EMBED&&(!SND.on||window.MZ_YH_AUDIO?.music===0))});
  alive(id);
  if(r==='error')say('畫卷暫時打不開，等一下再試一次',4200);
  return r==='ended'||r==='skipped'
 }catch(e){
  if(e===ABORT)throw e;
  alive(id);console.warn('如影隨行載入失敗',e);say('畫卷暫時打不開，等一下再試一次',4200);return false
 }finally{if(H.film===still)H.film=null}
}
/* 一群人排成一排（微微的弧形），面向玩家，誰都不會擋到誰 */
function line(names,c,from,gap){const dx=from[0]-c[0],dz=from[1]-c[1],d=hypot(dx,dz)||1,ux=dx/d,uz=dz/d;names.forEach((nm,i)=>{const n=cast.byName(nm);if(!n)return;const k=i-(names.length-1)/2,p=spot(c[0]-uz*k*gap*-1+ux*abs(k)*.22,c[1]+ux*k*gap*-1+uz*abs(k)*.22,1.2)||[c[0]+uz*k*gap,c[1]-ux*k*gap];[n.x,n.z]=p;n.y=undefined;n.face=atan2(from[0]-n.x,from[1]-n.z);n.G.rotation.y=n.face})}
/* ---------- scripts with their own scene ---------- */
const putYeye=()=>put('yeye',P.茶[0]+1.5,P.茶[1]-1.8);
/* 踩影子：夕陽把影子拉得好長，走上去就踩到。他跑幾步就會笑到停下來 */
async function stepOn(id,hid=null,grace=0){let t=0,l=performance.now(),hint=0,mine=null,free=false;try{while(true){await wait(40);alive(id);/* 鏡頭慢慢低頭，才看得到地上的影子；玩家自己轉過就不再動 */if(!free){if(mine!==null&&X.pitch!==0&&!fading&&abs(X.pitch-mine)>.002)free=true;else{X.look(X.yaw,X.pitch+(-.42-X.pitch)*.07);mine=X.pitch}}const n=performance.now();t+=min(.2,(n-l)/1000);l=n;const dark=hid&&hid(kid.x,kid.z),sd=SH();if(hid)lit(kid.G,!dark);kid.rest=!hid&&t%6.2>4.7;if(kid.rest&&!(kid.G.userData.laugh>0))kid.G.userData.laugh=1.4;const len=1.25,ax=kid.x+sd[0]*.25,az=kid.z+sd[1]*.25,bx=sd[0]*(len-.25),bz=sd[1]*(len-.25),L=bx*bx+bz*bz,k=max(0,min(1,((X.x-ax)*bx+(X.z-az)*bz)/L)),d=hypot(X.x-ax-bx*k,X.z-az-bz*k);if(quick||t>grace&&d<(hid?.5:.42)&&!dark)break;if(t-hint>9){hint=t;say(['小盞：「踩不到踩不到！」','小盞：「哈哈哈，等一下，我笑到跑不動！」'][floor(hint/9)%2],2200)}}G.tok(120);G.good();kid.G.userData.moving=false;kid.G.userData.laugh=0;kid.G.userData.hop=2.2;kid.rest=1;await wait(480)}finally{lit(kid.G,true);kid.rest=0}}
/* 你追我跑：他跑得比你快，可是只會躲三個地方。第三次他笑到跑不動 */
const HIDE=[{o:[-14.9,61.3],r:.95},{o:[-11.9,57.9],r:1.0},{o:[-16.8,59.7],r:.95}];
async function chase(id){kid.follow=false;kid.soft=1;H.nojump=1;H.goal=()=>[kid.x,kid.z];const dash=async h=>{H.goalText='追上去！';const dx=h.o[0]-X.x,dz=h.o[1]-X.z,n=hypot(dx,dz)||1,to=spot(h.o[0]+dx/n*h.r,h.o[1]+dz/n*h.r,1.6)||h.o,w=(route([kid.x,kid.z],to)||[]).concat([to]);let i=0,l=performance.now(),q=0;while(i<w.length){await wait(16);alive(id);const t=performance.now(),dt=min(.1,(t-l)/1000);l=t;let v=5.8*dt*(quick?4:1);while(v>0&&i<w.length){const e=hypot(w[i][0]-kid.x,w[i][1]-kid.z);if(e<=v){[kid.x,kid.z]=w[i++];v-=e}else{kid.face=atan2(w[i][0]-kid.x,w[i][1]-kid.z);kid.x+=(w[i][0]-kid.x)/e*v;kid.z+=(w[i][1]-kid.z)/e*v;v=0}}kid.G.userData.moving=true;q+=dt;if(q>.5){q=0;G.tone(620+random()*160,.07,'triangle',.03)}}kid.G.userData.moving=false};
 try{say('小盞：「你抓得到我嗎——！」',2400);for(let i=0;i<3;i++){await dash(HIDE[i]);H.goalText=i?'他又躲起來了，走過去找他':'小盞躲起來了，走過去找他';if(i===1)say('小盞：「石頭，不要說我在這裡。」',2600);if(i===2){kid.G.userData.laugh=30;say('（樹後面傳來笑聲。他笑到跑不動了。）',2600)}let t0=performance.now();const R=i===2?1.45:2.5;while(hypot(X.x-kid.x,X.z-kid.z)>R){await wait(60);alive(id);faceMe(kid);if(performance.now()-t0>15000){t0=performance.now();kid.G.userData.wave=1.6;kid.G.userData.hop=.8;say('小盞：「我在這裡啦！」',2200)}}if(i<2){kid.G.userData.hop=1.2;G.tone(880,.12,'triangle',.08);G.tone(1175,.16,'triangle',.08,.09);G.buzz(20);say(['小盞：「被發現了！」','小盞：「差一點！」'][i],1700);await wait(quick?20:420);alive(id)}}kid.G.userData.laugh=0;kid.G.userData.hop=2.2;G.good();G.buzz([16,40,28]);await wait(quick?20:500);alive(id)}finally{kid.soft=0;kid.G.userData.laugh=0;kid.G.userData.moving=false;H.nojump=0;H.goal=H.goalText=null;kid.follow=true}S.part.hide=0;save()}
/* 捉迷藏：你當鬼，從五倒數。他每次都忍不住講話，自己說出躲在哪裡。越躲越遠。
   位置是量過的（主委 12/28 19:43「躲好一點 都躲附近太簡單了」）：站在四周各個方向看，大多被石頭、牆、樹擋住，走到旁邊才看得到。改位置要重新量，不要只看地圖 */
const DEN=[{p:[-28.8,66.8],s:'石頭，不要跟他說我在圓圓的門旁邊！',f:'是石頭跟你說的對不對！'},{p:[-45.2,68.8],s:'大佛的背好大喔……啊，我沒有說話！',f:'大佛明明擋住我了！'},{p:[10,68],s:'嘩啦嘩啦——我什麼都聽不到！',f:'水聲那麼大，你怎麼聽得到我！'},{p:[-6,36],s:'這裡看得到船！……不對，看不到！',f:'船家叔叔一直看我，是他害的！'},{p:[22.6,34.8],s:'噓——漁翁爺爺在釣魚，我要小聲一點！',f:'我的鞋子濕掉了！'},{p:[64.8,24.8],s:'竹子搖來搖去，害我好想睡喔……',f:'我差一點就要睡著了！'}];
/* 躲貓貓不使用換景截圖。小盞一直留在原地，白幕完全蓋好、五聲數完才移動。 */
function clearCount(){
 const el=$('lkFade');
 el.style.transition='';el.style.opacity=0;
 el.replaceChildren();
 ui.classList.remove('counting');
}
async function countToFive(id,n,child,at){
 alive(id);
 const el=$('lkFade'),line=n===0?'我要躲囉！從五開始倒數！':n===DEN.length-1?'最後一次！你一定找不到！':n%2?'不可以偷看喔！':'這次我要躲遠一點！';
 const painted=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
 const was=locked;H.lock=true;fading++;
 try{
  ui.classList.add('counting');
  el.innerHTML='<div class="cnt"><p>小盞：「'+line+'」</p><b></b><i>閉上眼睛，倒數</i></div>';
  const digit=el.querySelector('b');
  el.style.opacity=1;
  await wait(quick?10:280);alive(id);
  for(let i=5;i>0;i--){
   digit.textContent=i;digit.className='';void digit.offsetWidth;digit.className='on';
   G.tone(482-i*22,.12,'triangle',.05);
   if(!quick&&i%2===0)PL.hiss(.08,700,.003*i);
   await wait(quick?5:520);alive(id);
  }
  // Finish any fade-in even on a very slow first frame. Paint the new spot
  // behind a fully opaque frame before allowing the cover to fade out.
  el.style.transition='none';await painted();alive(id);
  [child.x,child.z]=at;
  child.y=X.zone.ground(...at)-.21;
  child.face=atan2(child.x-X.x,child.z-X.z);
  child.G.position.set(child.x,child.y,child.z);
  child.G.rotation.y=child.face;
  child.G.userData.moving=false;child.G.userData.sit=1;
  await painted();alive(id);
  el.style.transition='';el.style.opacity=0;
  await wait(quick?10:260);alive(id);
 }finally{
  fading--;
  if(id===run){clearCount();H.lock=was}
 }
}
async function seek(id){let n=S.part.hide||0;const child=kid,tag0=child.tag;child.follow=false;child.tag=false;H.nojump=1;H.hunt=1;try{for(;n<DEN.length;n++){const D=DEN[n],at=spot(...D.p);
  await countToFive(id,n,child,at);alive(id);
  let t0=performance.now(),l=t0,g=2.5,tell=0;H.goal=null;while(true){await wait(60);alive(id);if(quick)break;const now=performance.now(),dt=min(.2,(now-l)/1000),T1=(now-t0)/1000;l=now;const d=hypot(X.x-kid.x,X.z-kid.z),m=d<6?5:d<12?4:d<22?3:d<38?2:1;H.goalText='找小盞　第 '+(n+1)+' / 6 次　笑聲 '+'●'.repeat(m)+'○'.repeat(5-m);/* 坐在地上縮成一團，背對你 */kid.G.userData.sit=1;kid.y=X.zone.ground(kid.x,kid.z)-.21;kid.face=atan2(kid.x-X.x,kid.z-X.z);if(d<2.1&&(clearTo(kid.x,kid.z)||d<1.35))break;
   g-=dt;if(g<0){g=10;if(tell%2===0)say('小盞（不知道在哪裡）：「'+D.s+'」',3200);else{const q=turnOf([kid.x,kid.z]);BB.giggle(sin(q)*.9,.8);say(abs(q)<.6?'嘻嘻……（笑聲在前面）':abs(q)>2.5?'嘻嘻……（笑聲在後面）':q<0?'嘻嘻……（笑聲在左邊）':'嘻嘻……（笑聲在右邊）',2400)}tell++}
   if(T1>90&&!H.goal){H.goal=()=>[kid.x,kid.z];say('（他自己忍不住，把手伸出來揮了一下。）',2600);kid.G.userData.wave=2}}
  H.goal=null;S.part.hide=n+1;save();kid.G.userData.sit=0;kid.y=undefined;kid.face=atan2(X.x-kid.x,X.z-kid.z);kid.G.userData.hop=1.6;kid.G.userData.laugh=1.2;G.good();G.buzz([14,30,20]);say('小盞：「'+D.f+'」',2300);await wait(quick?10:2300);alive(id)}}finally{child.tag=tag0;child.G.visible=true;child.G.userData.sit=0;child.y=undefined;child.follow=true;child.G.userData.laugh=0;if(id===run){H.hunt=0;H.nojump=0;H.goal=H.goalText=null}}
 await talk(id,['你｜抓到你了！','（他愣了一下，然後笑得停不下來。）',K+'被抓到了！！',K+'石頭從來沒有抓到過我。',K+'他連追都不追。'])}
/* 踩影子，三回合：一、你踩他。二、他踩你——躲進樹影，影子就不見了。三、你再踩他一次，這次他會往樹蔭裡躲 */
/* 只用樹本來就有的影子，不另外畫（主委 12/28 21:18「樹本來就有影子為什麼要多劃一個影子 躲原本那影子怎麼會失敗」）。
   樹葉有縫，所以不是只看腳下一點：整個人的影子有一半以上落在樹影裡，就算躲好 */
async function tagGame(id){let r=S.part.tg||0;
 let leafy=()=>false;const look=()=>{const f=scene.userData.lakeSun?.mask?.(-20,30);if(f)leafy=f},
  inShade=(x,z)=>{const f=SH();let n=0,t=0;for(const q of [0,.3,.6,.9,1.2])for(const [a,b] of [[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]]){t++;if(leafy(x+f[0]*q+a,z+f[1]*q+b))n++}return n/t>=.5},
  /* 小盞自己要躲的時候，挑附近樹影最濃、走得到的四個地方。先挑沙路上的（草會蓋住影子），不要躲進樹幹中間 */spots=()=>{const L=[];for(let x=-14;x<=13;x+=.75)for(let z=38;z<=56;z+=.75){if(!spotOK(x,z)||![[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].every(q=>spotOK(x+q[0],z+q[1])))continue;let n=0,t=0;const f=SH();for(let a=-1.2;a<=1.21;a+=.4)for(let b=-1.2;b<=1.21;b+=.4){t++;if(leafy(x+f[0]*.5+a,z+f[1]*.5+b))n++}if(inShade(x,z))L.push([n/t-hypot(x+2,z-45)*.012+(LIFE.surf(x,z)==='dirt'?1:0),x,z])}L.sort((a,b)=>b[0]-a[0]);const o=[];for(const [,x,z] of L){if(o.every(s=>hypot(s.p[0]-x,s.p[1]-z)>3.6)&&(!o.length||route(o[0].p,[x,z])))o.push({p:[x,z]});if(o.length===(o[1]&&LIFE.surf(...o[1].p)==='dirt'?3:4))break}return o};
 try{for(;r<3;r++){kid.follow=false;kid.soft=1;H.nojump=1;alive(id);look();if(r===1)await dodge(id,inShade);else{const L=r===2?spots():[];await chaseShade(id,r===2&&L.length>1,L,inShade)}S.part.tg=r+1;save();if(r<2){await talk(id,r?[K+'呼……踩不到……你跑好快！',K+'最後一次！換我躲！']:['你｜踩到了！',K+'再來！換我踩你！','（他指了指樹下。）',K+'站到樹的影子裡面，你的影子就不見了！'])}}}finally{kid.soft=0;kid.rest=0;H.nojump=0;H.goal=H.goalText=null;kid.follow=true;kid.G.userData.moving=false}
 await talk(id,['你｜踩到了！','（小盞低頭看。你的腳，真的踩在他的影子上。）',K+'我輸了！',K+'我第一次玩踩影子，第一次輸耶！','（他笑到蹲在地上。）'])}
/* 他跑、你踩。後面那一回合，他會跑進樹蔭休息，出來才踩得到 */
async function chaseShade(id,hide,shades,inShade){H.goal=()=>[kid.x,kid.z];H.goalText=hide?'小盞會躲進樹蔭，等他出來再踩':'踩小盞的影子';let t=0,dash=0,lt=performance.now(),k0=0,stay=0;const c=hide?[X.x,X.z]:spot(4.8,44.3);/* 沙路上曬得到太陽的那一段，影子才清楚 */kid.rt=null;say(hide?'他躲進樹蔭，影子就不見了。等他跑出來！':'地上那條長長的，就是他的影子。踩上去！',3600);
 const step=setInterval(()=>{if(id!==run){clearInterval(step);return}/* 照真的時間走，慢的手機他不會變慢 */const now=performance.now(),f=min(3,(now-lt)/50);lt=now;if(kid.rest){kid.G.userData.moving=false;return}t+=.05*f;let p;if(hide){const s=shades[k0%shades.length];if(stay>0){stay-=.05*f;kid.G.userData.moving=false;kid.face=atan2(X.x-kid.x,X.z-kid.z);if(stay<=0)k0++;return}if(hypot(s.p[0]-kid.x,s.p[1]-kid.z)<.4){stay=1.6+random()*1.2;return}/* 繞開石頭跑過去 */stroll(kid,s.p,.155*f);kid.G.userData.moving=true;return}else{const a=t*1.15+sin(t*.9)*1.2;p=spot(c[0]+cos(a)*3.1,c[1]+sin(a)*3.1,3)}if(p){const d=hypot(p[0]-kid.x,p[1]-kid.z),k=min(1,.19*f/max(.01,d)),nx=kid.x+(p[0]-kid.x)*k,nz=kid.z+(p[1]-kid.z)*k;if(!stepOK(kid,nx,nz)||abs(X.zone.ground(nx,nz)-X.zone.ground(kid.x,kid.z))>.55){t+=.25;return}/* 不會跑進水裡 */kid.face=atan2(p[0]-kid.x,p[1]-kid.z);kid.x=nx;kid.z=nz;kid.G.userData.moving=d>.05}},33);
 try{await stepOn(id,hide?inShade:null,hide?3.2:.8)}finally{clearInterval(step);kid.rest=0}}
/* 他追你：在太陽底下撐二十五秒。躲進樹影就踩不到，想躲多久都可以，只是躲著的時候不倒數 */
async function dodge(id,inShade){H.goal=null;H.hunt=1;H.goalText='不要讓小盞踩到你的影子';let left=quick?2:25,hit=0,l=performance.now(),cool_=2.2,free=false,mp=null;const say2=['小盞：「踩到了！我踩到了！」','小盞：「又踩到了！你要跑快一點啦！」','小盞：「哈哈哈，你的影子好大，好好踩！」'];say('換你跑！不要讓他踩到你的影子',3000);
 try{while(left>0){await wait(33);alive(id);const n=performance.now(),dt=min(.1,(n-l)/1000);l=n;cool_=max(0,cool_-dt);if(!free){if(mp!==null&&!fading&&abs(X.pitch-mp)>.002)free=true;else{X.look(X.yaw,X.pitch+(-.34-X.pitch)*.07);mp=X.pitch}}
   const hid=inShade(X.x,X.z),sd=SH();if(!hid)left-=dt;lit(meShade,!hid);H.goalText='不要讓他踩到你的影子　還有 '+Math.ceil(left)+' 秒'+(hid?'　躲好了！（躲著不倒數）':'');
   /* 他往你的影子中間跑；中間剛好在石頭上，就踩旁邊踩得到的那一段。躲好的時候他找不到，就在旁邊轉 */const [tx,tz]=[.62,.38,.9,.16].map(q=>[X.x+sd[0]*q,X.z+sd[1]*q]).find(q=>spotOK(...q))||[X.x+sd[0]*.62,X.z+sd[1]*.62],a=n/900,g=hid?[X.x+cos(a)*3.4,X.z+sin(a)*3.4]:[tx,tz],dx=g[0]-kid.x,dz=g[1]-kid.z,d=hypot(dx,dz),v=(cool_>0?0:hid?2.0:hit>4?2.4:3.35)*dt;if(cool_>0){kid.G.userData.moving=false}else if(d>.05){const m=min(v,d),nx=kid.x+dx/d*m,nz=kid.z+dz/d*m;if(!(kid.det>0)&&stepOK(kid,nx,nz)){kid.x=nx;kid.z=nz;kid.rt=null;kid.face=atan2(dx,dz)}else{/* 石頭擋著：照路線繞過去，繞一小段再直直追 */kid.det=(kid.det>0?kid.det:.8)-dt;stroll(kid,g,m)}kid.G.userData.moving=true}
   if(!hid&&cool_<=0&&hypot(kid.x-tx,kid.z-tz)<.42){hit++;cool_=2.6;if(hit<5)left=min(quick?2:25,left+3);G.tok(120);G.buzz(20);kid.G.userData.hop=1.6;kid.G.userData.laugh=1.6;say(hit===5?'小盞：「呼……踩你好累，我跑不快了……」':say2[(hit-1)%3]+(hit<5?'　（多三秒）':''),2000)}}}finally{H.hunt=0;lit(meShade,true);kid.G.userData.moving=false;kid.G.userData.laugh=0}G.good()}
/* 找錯人：只有小盞說話，被認錯的人只會轉過來看你一眼（主委 12/26）。t＝要找的人，n＝你指的人，i＝第幾張畫像，times＝這張猜錯幾次，last＝上一個指錯的人。不能說出他在哪裡 */
const beard60=m=>!m.woman&&!!(m.age||m.role===7)&&m.hat!==5;let wrongBag=[];
function wrongSay(t,n,i,times,last,all){const ta=n.woman?'她':'他',one=[];
 if(n===last)return ['又是'+ta+'！剛剛就不是了，現在也還不是！','不是！你再指一次，'+ta+'也不會變成別人啦。'][times%2];
 if(times===5)return '不是！已經第五個了！這張畫有'+all+'個人，你要一個一個問嗎？';
 if(times===10)return '不是！第十個了！沒關係，再'+(all-10)+'個就問完了！';
 if(t.woman&&!n.woman)one.push('不是啦！我畫的是女生耶！他等一下會偷偷去照鏡子喔。');
 if(!t.woman&&n.woman)one.push('不是啦！我畫的是男生！快跟人家說對不起！');
 if(!t.woman&&!n.woman&&beard60(n)&&!beard60(t))one.push('不是他！我畫的沒有鬍子。鬍子沒有長這麼快吧？');
 if(!n.woman&&beard60(t)&&!beard60(n))one.push('不是他！我畫的有鬍子。要等他長出來嗎？要等很久喔！');
 if(i===0&&t.job.kind==='porter'&&n.job.kind!=='porter')one.push('不是！我畫的人在挑東西。'+ta+'一看就是只會挑食。');
 if(i===1&&t.pose===3&&n.pose!==3)one.push('不是！我畫的人手上有扇子。'+ta+'手上只有手。');
 if(i===3)one.push('不是'+ta+'！我畫的是背影沒錯，可是每個人都有背影啊！');
 if(i===4&&t.age&&!n.age)one.push('不是！我畫的是老伯伯。你叫'+ta+'老伯伯，'+ta+'會哭喔。');
 if(i===5)one.push('不是'+ta+'！你看'+ta+'的耳朵，上面什麼都沒有！');
 /* 同一句笑話不要連著講（他／她算同一句） */const same=s=>s.replace(/[她他]/g,'他'),fresh=one.filter(s=>!wrongBag.includes(same(s)));let s=fresh.length&&random()<.62?fresh[floor(random()*fresh.length)]:null;
 if(!s){const any=['不是'+ta+'！可是'+ta+'看起來好想被選到喔。','不是啦！你是不是用猜的？','不是！你看，'+ta+'也嚇了一跳！','不是！差一點點……騙你的，差很多。','不是'+ta+'！'+ta+'只是剛好也有兩個眼睛、一個鼻子。','不是喔。'+ta+'好像也在找人，你們要不要一起找？','不是不是！我在外面一直搖頭，頭好暈喔！','不是！你是不是把畫像拿反了？','不是'+ta+'！如果是'+ta+'，我早就跳起來了！','不是啦！再亂猜，我就把你也畫進去！','不是'+ta+'。你看'+ta+'的臉，'+ta+'現在比你還緊張！','不是！你一直看人家，'+ta+'等一下要跟你收錢囉！'];const left=any.map((s,k)=>k).filter(k=>!wrongBag.includes(k));if(!left.length){wrongBag=[];left.push(...any.keys())}const k=left[floor(random()*left.length)];wrongBag.push(k);s=any[k]}else wrongBag.push(same(s));return s}
/* 畫像：拿畫裡那個人本人來畫。前後裁得很窄，只留下他自己 */
function likeness(w,h,cam){const R=X.renderer,rt=new T.WebGLRenderTarget(w,h),old=R.getRenderTarget(),bg=scene.background,buf=new Uint8Array(w*h*4);scene.background=new T.Color(1,0,1);const B60=scene.userData.bian60;/* 畫像要用最細的人 */B60&&B60.sharp&&B60.sharp(cam.position);try{R.setRenderTarget(rt);R.clear();R.render(scene,cam);R.readRenderTargetPixels(rt,0,0,w,h,buf)}finally{B60&&B60.sharp&&B60.sharp(null);R.setRenderTarget(old);scene.background=bg;rt.dispose()}
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),im=c.createImageData(w,h),out=(x,y)=>{x=min(w-1,max(0,x));y=min(h-1,max(0,y));const o=((h-1-y)*w+x)*4;return buf[o]>235&&buf[o+1]<20&&buf[o+2]>235},L=(x,y)=>{x=min(w-1,max(0,x));y=min(h-1,max(0,y));const o=((h-1-y)*w+x)*4;return (buf[o]*.34+buf[o+1]*.5+buf[o+2]*.16)/255};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,p=((h-1-y)*w+x)*4,n=(sin(x*12.9+y*78.2)*43758.5)%1,bgp=out(x,y);let edge=0;if(bgp){if(!out(x+1,y)||!out(x-1,y)||!out(x,y+1)||!out(x,y-1)||!out(x+2,y)||!out(x-2,y))edge=.8}else edge=min(.7,hypot(L(x+1,y)-L(x-1,y),L(x,y+1)-L(x,y-1))*2.2);const b=bgp?[241+n*5,232+n*5,210+n*5]:[buf[p]*1.12+16,buf[p+1]*1.12+14,buf[p+2]*1.12+10];for(let e=0;e<3;e++)im.data[o+e]=b[e]*(1-edge)+[52,44,40][e]*edge;im.data[o+3]=255}c.putImageData(im,0,0);return cv.toDataURL('image/png')}
async function findPeople(id){const done=S.part.find||(S.part.find=[]),city=scene.userData.bian60,R=rng(S.seed);const folk=city.people.filter(m=>!m.job.ship),at=m=>{const v=m.walk62;return v?[v.draw?.x??v.x,v.draw?.z??v.z]:[m.job.x,m.job.z]},turn=m=>m.walk62?(m.walk62.draw?.yaw??m.walk62.yaw):m.job.yaw-(m.job.kind==='vendor'?.23:0),foot=m=>m.walk62||m.job.bridge?X.zone.ground(...at(m)):m.job.kind==='vendor'?1.399:1.27;
 const from=(f,g)=>{let l=folk.filter(f);if(!l.length)l=folk.filter(g);return l[floor(R()*l.length)]};
 /* 六個人：挑工、搧扇子的、賣東西的阿姨、橋上看船的（只有背影）、逛街的老人家、耳朵上夾著筆的先生。每個人都不一樣，畫像一張比一張難認 */
 const who=[];for(const [f,g] of [[m=>m.job.kind==='porter'&&!m.woman,m=>m.job.kind==='porter'],[m=>m.job.kind==='fan'&&m.woman,m=>m.job.bridge&&m.woman],[m=>m.job.kind==='vendor'&&m.woman,m=>m.job.kind==='vendor'],[m=>m.job.kind==='watch'&&m.job.bridge&&!m.woman,m=>m.job.kind==='watch'],[m=>m.job.kind==='stroll'&&!m.woman&&m.walk62&&m.age===true,m=>m.job.kind==='stroll'&&!m.woman],[m=>m.job.kind==='vendor'&&!m.woman&&[1,2,3,5].includes(m.hat)&&m.job.z>20,m=>m.job.kind==='vendor'&&!m.woman&&![0,6,8,9].includes(m.hat)]])who.push(from(m=>f(m)&&!who.includes(m),m=>g(m)&&!who.includes(m)));const LAST=5,quill=done.length<6?brushOnEar(who[LAST],city):null;
 const card=$('lkCard');card.innerHTML='';const portrait=i=>{const m=who[i],k=m.scale||1,[x,z]=at(m),y=foot(m),a=turn(m),fr=[[.92,2.0],[1.30,1.02],[1.18,1.30],[1.12,1.55],[1.02,1.75],[1.56,.52]][i],cam=new T.OrthographicCamera(-fr[1]*.375*k,fr[1]*.375*k,fr[1]*.5*k,-fr[1]*.5*k,2.45,i&&i<LAST?3.9:i?3.75:4.2);const b=a+[.28,.28,-.35,PI+.25,.9,.62][i];let hx=x,hy=y+fr[0]*k,hz=z;if(i===LAST){const p=city.matrices,q=(m.base+2)*16,v=[0,1.555,.02],r=o=>p[q+o]*v[0]+p[q+o+1]*v[1]+p[q+o+2]*v[2]+p[q+o+3];[hx,hy,hz]=[r(0),r(4),r(8)]}cam.position.set(hx+sin(b)*3.2,hy+.12,hz+cos(b)*3.2);cam.lookAt(hx,hy,hz);cam.updateMatrixWorld();return likeness(300,400,cam)};
 const show=i=>{const im=new Image();im.src=portrait(i);im.alt='畫像'+(i+1);im.className=done.includes(i)?'done':'now';mountPortrait(card,im);return im};let now=null;
 const lines=[['大叔',['大叔｜小盞？那個每天在外面看我們的孩子？','大叔｜他把我畫得好像。旁邊還寫了字？','（畫像角落有一行小字：他走三步，就歇一下。）','大叔｜……嗯，準。']],['姊姊',['姊姊｜這是我？','（畫像角落有一行小字：天氣不熱，她也一直搧扇子。）','姊姊｜畫裡面本來就不會熱啊。我只是想搧。','姊姊｜跟他說，他畫得很像。頭髮再多畫一點。']],['阿姨',['阿姨｜要買嗎？很便宜喔。','（畫像角落有一行小字：她的東西，一個都沒有賣出去過。）','阿姨｜誰說的！昨天才賣掉一個！','你｜昨天？','阿姨｜……八百年前的昨天。']],['大哥',['大哥｜等一下，我在看船。','（這張畫像只有背影。小字寫著：他從來沒有轉過頭。）','大哥｜原來他一直在我後面看。','大哥｜我在等我的船。畫這張畫的人，還沒有畫到它。']],['老伯',['老伯｜我出來走一走，等一下就回家。','（小字寫著：他每天都這樣說，每天都沒有回家。）','老伯｜（小聲）我忘記畫裡哪一間是我家了。','你｜……','老伯｜沒關係，每一間看起來都很好。']],['先生',['先生｜別吵，我在找筆。我找了好久了。','你｜……在你耳朵上。','先生｜……',()=>quill&&quill.off(),'先生｜（咳）送你。就當沒這回事。','先生｜跟那孩子說，他把我的頭畫太大了。']]];
 const hint=['第一個，就是他！','第二個！我每次畫她，扇子都擋到她的臉。','第三個！她講話好大聲，我在外面都聽得到。','第四個！這張我只畫得到背影。','第五個！他會一直走，你要追得上他！','最後一個！你看他的耳朵！'];/* 一開始不說人在哪裡。同一個人找了五分鐘，說在哪一帶；十分鐘，再說一次，加上箭頭（主委 12/26） */const area=([x,z])=>{const l=[['市場的攤子那邊',-22,30],['虹橋旁邊',-14,20],['橋的正中間',0,7],['橋的另外一頭',10,-12],['碼頭那邊',31,-18],['茶坊那一條街',-33,25],['河邊',15,25]];return l.sort((a,b)=>hypot(a[1]-x,a[2]-z)-hypot(b[1]-x,b[2]-z))[0][0]};const freeze=(m,s)=>{const a=m.walk62;if(!a)return;a.mode='pause';a.partner=null;a.until=1e9;a.look=atan2(X.x-a.x,X.z-a.z);if(s)setTimeout(()=>{a.until=0},s*1000)};
 try{while(done.length<6){const i=done.length;now=show(i);await talk(id,['小盞（畫外）｜'+hint[i]]);H.hunt=1;const say0='照著畫像找人　<span class="lkProgress">'+i+'/6</span>',ta=who[i].woman?'她':'他';H.goalText=say0;H.quarry=()=>({m:who[i],at:at(who[i])});let told=0,last=null,times=0;
  /* 找了幾秒存在 S.part.findT，離開再回來接著算 */const iv=setInterval(()=>{if(id!==run)return clearInterval(iv);if(H.lock||document.hidden)return;const s=S.part.findT=(S.part.findT||0)+1;if(s%15===0)save();if(s>=300)H.goalText=say0+'　（'+ta+'在'+area(at(who[i]))+'）';if(told<2&&s>=600){told=2;say('小盞（畫外）：「我站得腳都酸了！'+ta+'在'+area(at(who[i]))+'，跟著箭頭走！」',5200);H.goal=()=>at(who[i])}else if(told<1&&s>=300){told=1;say('小盞（畫外）：「找好久了耶……偷偷跟你說，'+ta+'在'+area(at(who[i]))+'！」',5200)}},1000);
  try{for(;;){const n=await new Promise((res,rej)=>{const p=addPoint({label:'就是你！',run:id,r:3.4,any:()=>{let b=null,q=9;for(const m of folk){if(m.veil60)continue;const [x,z]=at(m),dx=x-X.x,dz=z-X.z,d=hypot(dx,dz);if(d>3.4)continue;const e=abs(atan2(sin(atan2(dx,-dz)-X.yaw),cos(atan2(dx,-dz)-X.yaw)));if(e<.62&&d*.35+e*2<q){q=d*.35+e*2;b=m}}H.pickP=b&&{x:at(b)[0],z:at(b)[1],y:foot(b)+1.95*(b.scale||1)};return b},fn:v=>{drop(p);res(v)},kill:()=>{drop(p);rej(ABORT)}})}).finally(()=>{H.pickP=null});
  if(n!==who[i]){times++;G.bad();freeze(n,2.6);say('小盞（畫外）：「'+wrongSay(who[i],n,i,times,last,folk.length)+'」',3400);last=n;await wait(900);alive(id);continue}
  clearInterval(iv);S.part.findT=0;H.quarry=H.goal=null;H.goalText=say0;freeze(n);const [x,z]=at(n),g=put('crowd',x,z,{look:F.crowd(R),name:lines[i][0],tag:false,exact:1,y:foot(n)});g.G.visible=false;try{await backOff(id,[x,z]);await talk(id,lines[i][1])}finally{remove(g);if(n.walk62)n.walk62.until=0}done.push(i);save();card.innerHTML='';G.good();break}}finally{clearInterval(iv)}}}finally{H.hunt=0;H.goal=null;quill&&quill.off()}
 H.goalText=null;card.innerHTML=''}
/* 先生耳朵上的毛筆。骨頭位置直接讀畫裡那個人的頭，頭怎麼轉筆就怎麼轉 */
/* 每個人的臉都不一樣：直接從他的頭找最外側那一點，就是耳朵 */
function earOf(m){let best=null;scene.traverse(o=>{if(best||!o.isMesh||!(o.name||'').startsWith('汴京百相'))return;const p=o.geometry.attributes.position,b=o.geometry.attributes.bone60;if(!b)return;const id=m.base+2;let x=-1,k=-1;for(let i=0;i<p.count;i++)if(b.array[i]===id&&p.getX(i)>x){x=p.getX(i);k=i}if(k<0)return;let y=0,z=0,n=0;for(let i=0;i<p.count;i++)if(b.array[i]===id&&p.getX(i)>x-.004){y+=p.getY(i);z+=p.getZ(i);n++}best=[x,y/n,z/n]});return best||[.105,1.49,0]}
function brushOnEar(m,city){const g=new T.Group(),B=(c)=>new T.MeshBasicMaterial({color:c}),e=earOf(m),a=new T.Vector3(e[0]+.008,e[1]-.022,e[2]+.150),b=new T.Vector3(e[0]+.036,e[1]+.022,e[2]-.150),d=b.clone().sub(a),L=d.length();const add=(g0,m0,at)=>{const o=new T.Mesh(g0,m0);o.position.y=at;g.add(o)};add(new T.CylinderGeometry(.0112,.0112,L*.72,12),B('#a8702f'),L*.10);add(new T.CylinderGeometry(.0132,.0122,L*.05,12),B('#e8c66a'),-L*.27);add(new T.CylinderGeometry(.0112,.0122,L*.05,12),B('#7a2a1d'),L*.47);{const o=new T.Mesh(new T.ConeGeometry(.0142,L*.24,12),B('#1d1a1c'));o.rotation.x=PI;o.position.y=-L*.41;g.add(o)}const tilt=new T.Group();tilt.add(g);g.position.copy(a).addScaledVector(d,.5);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());tilt.matrixAutoUpdate=false;tilt.name='耳朵上的筆';const p=city.matrices,k=(m.base+2)*16;const put=()=>tilt.matrix.set(p[k],p[k+1],p[k+2],p[k+3],p[k+4],p[k+5],p[k+6],p[k+7],p[k+8],p[k+9],p[k+10],p[k+11],0,0,0,1);put();g.children.forEach(o=>{o.frustumCulled=false;o.onBeforeRender=()=>{put();tilt.updateMatrixWorld(true)}});scene.add(tilt);return {off(){tilt.parent?.remove(tilt)}}}
/* 每一樣都是兩個顏色：先塗底色，再塗上面的顏色（主委 12/26）。rec 份量、ask 小盞怎麼說 */
const PAINT={亭子:{at:[44.4,48],coats:[{rec:{赭石:2,藤黃:1},ask:'先塗木頭的底色！'},{rec:{石青:2,石綠:1,墨:1},ask:'再來是屋頂！'}],say:['小盞（畫外）｜橋上的人全部跑出來看屋頂了！']},房子:{at:[86.2,35.2],coats:[{rec:{白:2,藤黃:1,赭石:1},ask:'先塗牆壁！像豆漿加一點蜂蜜的顏色。'},{rec:{赭石:2,墨:1},ask:'再來是木頭！'}],say:['小盞（畫外）｜窗戶亮起來了！裡面有人回家了！']},樹:{at:[93.6,37.4],coats:[{rec:{赭石:1,墨:1,白:1},ask:'先塗樹幹！'},{rec:{石綠:3,石青:1,白:1,藤黃:2,墨:1},left:{石綠:3,石青:1,白:1},ask:'碟子裡還有一點綠！拿來調松樹的葉子。'}],say:['小盞（畫外）｜它跟我的松樹朋友長得好像！','小盞（畫外）｜我等一下去跟他說，他有親戚。']},山:{at:[83.2,26.2],coats:[{rec:{藤黃:2,赭石:1,白:1},ask:'先塗山腳的泥土！'},{rec:{石綠:3,石青:1,白:1},ask:'再來是山上的綠！'}],say:['小盞（畫外）｜哇——整座山都醒了！','小盞（畫外）｜剛剛有一條船，船上的人都站起來看！']},楓樹:{at:[85.2,-2.4],coats:[{rec:{赭石:1,墨:2},ask:'先塗樹幹！'},{rec:{赭石:3,藤黃:2},ask:'再來是秋天的葉子！'}],say:['小盞（畫外）｜紅紅的！跟我的髮帶一樣！']},大山:{at:[24.6,28.6],coats:[{rec:{石綠:2,白:1,藤黃:1},ask:'最大的一座！先塗嫩嫩的綠。'},{rec:{石青:3,石綠:1,白:1},ask:'再來是最藍最藍的青！'}],say:['小盞（畫外）｜好大！我在外面都要抬頭看！']}};
/* 畫裡每一樣現在塗到哪裡：白的、底色、塗好了 */
const coatNow=k=>{const q=S.part.paint||{},h=(S.part.coat||{})[k],c=(S.part.mix||{})[k+'1'];if(q[k])LP.set(k,1);else if(h&&c){LP.base(k,c);LP.set(k,3)}else LP.set(k,0)};
/* 補完一樣以後，看還剩幾樣才說話。順序隨便玩家挑，所以不能寫死在哪一樣上面（主委 12/26「我還沒補好 小盞就說我六樣補好了」） */
const N6=['','一','兩','三','四','五','六'];const paintLeft=l=>'小盞（畫外）｜'+(l.length===0?'六樣全部補好了！你比墨先生還厲害！……不要跟他說。':'補好'+N6[6-l.length]+'樣了！還有'+N6[l.length]+'樣！');
async function brushOn(id,k,color,coat=2){const c=PL.lens(),e=LP.eye(k,c),a0=c.position.clone(),q0=c.quaternion.clone(),m=new T.Object3D();m.position.copy(e.p);const look=new T.Matrix4().lookAt(e.p,e.c,new T.Vector3(0,1,0));const q1=new T.Quaternion().setFromRotationMatrix(look);H.lock=true;document.body.classList.add('lkpaint');const el=$('lkBrush');el.hidden=false;el.innerHTML='<p>'+(coat===1?'先塗底色':'再塗上面的顏色')+'，把它塗滿！</p><div class="bar"><i></i></div><button>先離開</button><span class="tip"></span>';const tip=el.querySelector('.tip'),bar=el.querySelector('.bar i');tip.style.background=G.css(color);let act=null,out=null;
 H.cam={t:0,dir:1,apply(dt){this.t=min(1,max(0,this.t+this.dir*dt/1.7));const w=this.t*this.t*(3-2*this.t);c.position.lerpVectors(a0,e.p,w);if(k==='山')c.position.y+=sin(w*PI)*3;c.quaternion.copy(q0).slerp(q1,w);/* 近處裁掉的範圍跟著鏡頭慢慢收：以前一離開就全部冒出來，會看到隔壁房子的白牆閃一下（主委 12/28 20:01） */const nr=max(.15,min(e.near,c.position.distanceTo(e.c)-(e.d-e.near))*min(1,w*6));if(abs(c.near-nr)>.001){c.near=nr;c.updateProjectionMatrix()}if(act&&act.tick()&&out)out(true);if(act)bar.style.width=min(100,act.part*100).toFixed(0)+'%'}};
 const kill={run:id,at:[0,0],r:0,auto:1,kill:()=>{drop(kill);out&&out(null)}};points.push(kill);let v=null;
 try{while(H.cam.t<1&&id===run)await wait(40);alive(id);act=LP.begin(k,color,X.renderer,c,coat);let on=false,run0=0,lx=0,ly=0;const nd=ev=>{const b=el.getBoundingClientRect();return [(ev.clientX-b.left)/b.width*2-1,1-(ev.clientY-b.top)/b.height*2]};const mv=ev=>{tip.style.transform='translate('+ev.clientX+'px,'+ev.clientY+'px)'};
  el.onpointerdown=ev=>{if(ev.target.tagName==='BUTTON')return;on=true;try{el.setPointerCapture(ev.pointerId)}catch{}act.lift();act.stroke(...nd(ev));[lx,ly]=[ev.clientX,ev.clientY];mv(ev);tip.classList.add('on');el.querySelector('p').style.opacity=.0};el.onpointermove=ev=>{mv(ev);if(!on)return;for(const q of ev.getCoalescedEvents?.()||[ev])act.stroke(...nd(q));run0+=hypot(ev.clientX-lx,ev.clientY-ly);[lx,ly]=[ev.clientX,ev.clientY];if(run0>95){run0=0;const f=[294,330,370,440,494,587,659];G.tone(f[min(6,floor((1-ev.clientY/innerHeight)*7))]*(k==='山'?1:1.5),.5,'sine',.05)}};el.onpointerup=el.onpointercancel=()=>{on=false;act&&act.lift();tip.classList.remove('on')};
  H.brush={auto(){const go=()=>{if(!act||act.full||id!==run)return;for(let y=-.95;y<=.95;y+=.08){act.lift();for(let x=-.95;x<=.95;x+=.08)act.stroke(x,y)}setTimeout(go,300)};go()},act};const cheer=setInterval(()=>{if(act&&act.full){clearInterval(cheer);tip.classList.remove('on');el.onpointerdown=el.onpointermove=null;[392,494,587,784,988].forEach((f,i)=>G.tone(f,1.1,'sine',.08,i*.16));G.bell(196,.1)}},80);
  v=await new Promise(r=>{out=r;el.querySelector('button').onclick=()=>r(false)});clearInterval(cheer);alive(id);if(v)await wait(500)}finally{drop(kill);act&&act.end(v===true);act=null;H.brush=null;el.hidden=true;el.innerHTML='';el.onpointerdown=el.onpointermove=el.onpointerup=null;if(H.cam){H.cam.dir=-1.5;const h=H.cam,t0=performance.now();while(h.t>0&&performance.now()-t0<3000)await wait(40);H.cam=null;c.near=.15;c.updateProjectionMatrix()}document.body.classList.remove('lkpaint');if(id===run)H.lock=false}
 return v===true}
async function paintGame(id){const done=S.part.paint||(S.part.paint={}),ALL=Object.keys(PAINT);LP.attach(scene);for(const k in PAINT)coatNow(k);if(!Object.keys(done).length&&!S.part.coat)await talk(id,['（橋上的亭子是白的，遠遠的山也是白的。只剩下線。）','小盞（畫外）｜看到了嗎？一共有六樣東西，顏色都掉光了！','小盞（畫外）｜每一樣都要兩個顏色：先塗底色，再塗上面的顏色！','小盞（畫外）｜顏色要很像很像才可以喔。差一點點，山就會不高興！','小盞（畫外）｜慢慢來。畫不好我也不會笑你。大聲笑。']);
 const left=()=>ALL.filter(k=>!done[k]);while(left().length){/* 先補哪一樣都可以：箭頭指向離你最近、還沒補的那一個 */H.goal=()=>snap(...left().map(k=>PAINT[k].at).sort((a,b)=>hypot(a[0]-X.x,a[1]-X.z)-hypot(b[0]-X.x,b[1]-X.z))[0]);H.goalText='替白掉的東西補顏色，先補哪一樣都可以　已補好 '+(ALL.length-left().length)+' / '+ALL.length;const k=await new Promise((res,rej)=>{const ps=left().map(k=>addPoint({label:'替'+k+((S.part.coat||{})[k]?'塗第二個顏色':'補顏色'),at:snap(...PAINT[k].at),r:3.4,run:id,mark:1,fn:()=>{ps.forEach(drop);res(k)},kill:()=>{ps.forEach(drop);rej(ABORT)}}))});H.goal=H.goalText=null;const mx=S.part.mix||(S.part.mix={}),half=S.part.coat||(S.part.coat={});let quit=false;
  for(const n of [1,2]){if(n===1&&half[k])continue;const q=PAINT[k].coats[n-1],key=k+n;
   if(!mx[key]){const c=LP.THING[k].c,p=snap(...PAINT[k].at),pic=LP.sample(k,X.renderer,X.camera).canvas;/* 已經站在這裡就不用遮，不然底色塗完會整個畫面白一下 */if(hypot(X.x-p[0],X.z-p[1])>.4||n===1)await fade(()=>X.put(p[0],p[1],c[0],c[2]),260);alive(id);const r=await MIX.mix(id,{name:k,recipe:q.rec,ask:'小盞：'+(q.left&&!done.山?'墨先生的碟子裡還有一點綠！拿來調松樹的葉子。':q.ask),picture:pic,left:q.left||null,at:p,to:[c[0],c[2]]});alive(id);if(!r){quit=true;break}mx[key]=r.color;save()}
   if(!await brushOn(id,k,mx[key],n)){alive(id);quit=true;break}
   if(n===1){half[k]=1;save();say('小盞（畫外）：「底色好了！還有第二個顏色！」',2600);await wait(quick?10:900);alive(id)}}
  if(quit)continue;done[k]=1;save();const l=left();await talk(id,[...PAINT[k].say,paintLeft(l)])}
 H.goal=H.goalText=null;await talk(id,['（整幅畫好像深呼吸了一次。湖上的漁夫抬起頭，朝你揮手。）','漁夫｜終於！我對著那些白白的山，釣了八百年的魚！','漁夫｜這塊墨給你。我留著也只能拿來磨腳跟。'])}
let cutM=[];function leaves(cut){if(cut){scene.traverse(o=>{const m=o.material;if(m?.isShaderMaterial&&/varying[^;]*\bP\b/.test(m.fragmentShader)&&!cutM.some(q=>q[0]===m)){cutM.push([m,m.fragmentShader]);m.fragmentShader=m.fragmentShader.replace(/void main\(\)\s*\{/,'void main(){float lkD=distance(P.xz,cameraPosition.xz);if(P.y>.7&&lkD<15.+2.*fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9,78.2)))*43758.5))discard;');m.needsUpdate=true}})}else{cutM.forEach(([m,f])=>{m.fragmentShader=f;m.needsUpdate=true});cutM=[]}}
/* 趕鴨子：九隻，分三趟。每一隻的脾氣都不一樣——乖的、帶頭的、往旁邊跑的、愛睡覺的、會潛水的、反過來一直跟著你的 */
const DUCKS=[{k:'a'},{k:'lead'},{k:'a'},{k:'odd'},{k:'tail'},{k:'a'},{k:'sleep'},{k:'dive'},{k:'odd',fast:1}],DSAY=['','小盞（畫外）｜上去三隻了！再來三隻！這幾隻比較皮！|小盞（畫外）｜有一隻很黏人，牠不會跑，牠會一直跟著你！','小盞（畫外）｜最後三隻！有一隻愛睡覺，有一隻會潛水！|小盞（畫外）｜睡著的那隻，靠近牠才會醒喔！'];
/* 鴨寮（主委 12/29 00:46「趕鴨子木棚太簡陋了」）：tools/blender/duckhouse.py 做的。讀不到的時候用幾塊木板代替，遊戲照樣能玩 */
let dhP=null;const dhFile=()=>dhP||(dhP=new T.GLTFLoader().loadAsync('/three-maps/models/duckhouse.glb?v=1').then(g=>g.scene).catch(e=>{dhP=null;console.warn('鴨寮讀不到',e);return null}));
async function duckHouse(){const src=await dhFile(),g=new T.Group();g.name='鴨寮';if(src){const m=src.clone();m.traverse(o=>{if(!o.isMesh)return;const lamp=o.name.includes('lamp');o.material=o.material.clone();/* 這幅畫的光比較強，木頭的顏色先壓下來 */o.material.color.setScalar(lamp?.8:.60);o.material.roughness=.95;if(lamp){o.material.emissive=new T.Color('#ff9a3c');o.material.emissiveMap=o.material.map;o.material.emissiveIntensity=.75}o.castShadow=!lamp;o.receiveShadow=!lamp});g.add(m)}
 else{const w=mat('#6b4e30');for(let i=0;i<9;i++){const o=mesh(new T.BoxGeometry(.6,.08,3.2),w);o.position.set(-2.5+i*.62,.5,-.45);g.add(o)}const o=mesh(new T.BoxGeometry(4.4,.2,.66),w);o.position.set(0,.64,.2);g.add(o)}return g}
async function duckGame(id){const pen=[1.5,-6.5],R=3.1,FOOT=[pen[0],pen[1]+2.9];/* FOOT＝斜板下水的地方。鴨子游到平台旁邊就算到家，會自己繞到前面，從斜板走上去 */const home=(n,m=0)=>hypot(n.x-FOOT[0],n.z-FOOT[1])<1.25+m||abs(n.x-pen[0])<3.75+m&&n.z>pen[1]-3.1-m&&n.z<pen[1]+2.2+m;const g=await duckHouse();alive(id);extra(g,pen[0],-.3,pen[1]);
 /* 船和鴨子不會穿過平台 */{const z=X.zone;z.duckHouse=g;if(!z.duckWalk){const w=z.walkable||z.canWalk;z.duckWalk=1;z.walkable=(a,b)=>!(z.duckHouse?.parent&&abs(a-pen[0])<3.35&&b>pen[1]-2.65&&b<pen[1]+1.75)&&(!w||w.call(z,a,b))}}
 const saved=min(9,S.part.duck||0);if(!saved)await talk(id,['小盞（畫外）｜趕鴨子上架！一共九隻，三隻三隻來！','小盞（畫外）｜牠們看到你就往反方向跑，所以要繞到後面。','小盞（畫外）｜靠太近牠們會亂跑喔。']);
 const brood=scene.children.filter(o=>o.name==='鳧雛');brood.slice(1,7).forEach(o=>o.visible=false);const D=[],SX=i=>pen[0]-1.86+i*.465;DUCKS.forEach((t,i)=>{const inn=i<saved,n=put('duck',pen[0],pen[1],{name:'鴨',tag:false});n.soft=1;const src=brood[1+i%6];if(src){const g=src.clone();g.visible=true;g.position.set(0,.1,0);g.rotation.set(0,PI,0);g.scale.setScalar(1.25*(t.k==='sleep'?1.12:1));while(n.G.children.length)n.G.remove(n.G.children[0]);n.G.add(g);n.G.userData.body=g}const d={n,i,kind:t.k,fast:t.fast,wave:floor(i/3),in:inn,vx:0,vz:0,t:random()*3,awake:0,dives:6+floor(random()*3),dive0:0,cd:0,under:0};if(inn){[n.x,n.z]=[SX(i),pen[1]+.2];n.y=.40;n.face=0}else n.G.visible=false;D.push(d)});
 let wave=floor(saved/3),t0=performance.now(),scare=0,lastIn=t0,tired=false,done=false;const cnt=()=>D.filter(d=>d.in).length,on=d=>!d.in&&d.wave===wave;
 const START=[[[5,5],[-3,6],[2,9]],[[-11,4],[10,3],[-4,-14]],[[12,12],[-13,11],[9,-15]]];const release=w=>{D.filter(d=>d.wave===w&&!d.in).forEach((d,q)=>{const p=snap(...START[w][q]);[d.n.x,d.n.z]=p;d.n.y=undefined;d.n.G.position.set(p[0],X.zone.ground(...p),p[1]);d.n.G.visible=true})};
 /* 上架：游到斜板前面，搖搖擺擺走上去，再跳進自己的稻草格 */const climb=(d,sx)=>{const n=d.n,y0=X.zone.ground(FOOT[0],FOOT[1]),W=[[n.x,n.z,y0]];if(n.z<pen[1]+1.9&&hypot(n.x-FOOT[0],n.z-FOOT[1])>1.6){const s=n.x<pen[0]?-1:1;if(n.z<pen[1]-2.4&&abs(n.x-pen[0])<3.4)W.push([pen[0]+s*3.6,pen[1]-3,y0]);if(n.z<pen[1]+1.6)W.push([pen[0]+s*3.6,pen[1]+2.1,y0])}
  W.push([FOOT[0],FOOT[1]+.15,y0],[FOOT[0],pen[1]+2.45,-.12],[FOOT[0],pen[1]+1.15,.23],[sx,pen[1]+.80,.23],[sx,pen[1]+.2,.40]);let i=1,u=0;const len=k=>max(.05,hypot(W[k][0]-W[k-1][0],W[k][1]-W[k-1][1]));if(quick){[n.x,n.z,n.y]=W[W.length-1];n.face=0;return}
  let l=performance.now();const iv=setInterval(()=>{const now=performance.now(),dt=min(.2,(now-l)/1000);l=now;if(id!==run||!n.G.parent){clearInterval(iv);return}u+=dt*(W[i][2]>y0+.05?1.9:4.6)/len(i);while(u>=1&&i<W.length-1){u=(u-1)*len(i)/len(i+1);i++}u=min(1,u);const a=W[i-1],b=W[i],land=b[2]>y0+.05,hop=i===W.length-1;n.x=a[0]+(b[0]-a[0])*u;n.z=a[1]+(b[1]-a[1])*u;n.y=a[2]+(b[2]-a[2])*u+(hop?.22*sin(PI*u):land?.035*abs(sin(now/85)):0);n.face=atan2(b[0]-a[0],b[1]-a[1]);n.G.rotation.z=land?.13*sin(now/85):0;if(u>=1&&i===W.length-1){clearInterval(iv);[n.x,n.z,n.y]=b;n.face=0;n.G.rotation.z=0;n.G.userData.hop=.3;PL.hiss(.12,900,.02)}},40)};
 H.ducks=D;H.pen=pen;H.nojump=1;let kill=null,iv=0;
 try{for(;wave<3;wave++){if(D.filter(d=>d.wave===wave).every(d=>d.in))continue;release(wave);if(wave&&DSAY[wave])await talk(id,DSAY[wave].split('|'));t0=lastIn=performance.now();tired=false;await new Promise((res,rej)=>{kill={run:id,at:[0,0],r:0,auto:1,fn(){},kill:()=>{drop(kill);clearInterval(iv);rej(ABORT)}};points.push(kill);let lt=performance.now();iv=setInterval(()=>{const now=performance.now(),k=min(6,Math.round((now-lt)/50)||1);lt=now;for(let i=0;i<k&&!done;i++)tick()},50);done=false;
   const shelve=d=>{const n=d.n;d.in=true;lastIn=performance.now();tired=false;const k=cnt();n.G.visible=true;climb(d,SX(k-1));S.part.duck=k;save();G.good();say(k<9?'上架　'+k+' / 9':'全部上架了！');if(D.filter(d=>d.wave===wave).every(d=>d.in)){done=true;drop(kill);clearInterval(iv);setTimeout(res,2600)}};
   const tick=()=>{if(id!==run||H.lock)return;const dt=.05,ease=min(.7,(performance.now()-t0)/160000),lead=D.find(d=>d.kind==='lead');if(random()<.0009&&D.filter(on).length>1){scare=1.1;say('小盞（畫外）大喊：「加油！！」　鴨子全嚇到了。',2000)}scare=max(0,scare-dt);
    /* 兩分鐘都沒有新的鴨子上架：最近的那一隻游累了，自己慢慢游回去，不會永遠卡住 */const idle=(performance.now()-lastIn)/1000;if(idle>65&&!tired){tired=D.filter(on).sort((a,b)=>hypot(a.n.x-pen[0],a.n.z-pen[1])-hypot(b.n.x-pen[0],b.n.z-pen[1]))[0]||false;say('小盞（畫外）大喊：「有一隻游累了，牠要自己回去了！」',3000)}
    for(const d of D){const n=d.n;if(!on(d)){n.G.userData.moving=0;continue}if(tired===d){if(!d.way){d.way=route([n.x,n.z],FOOT)||[];d.way.push(FOOT);d.wi=0}const w=d.way[min(d.wi,d.way.length-1)],ux=w[0]-n.x,uz=w[1]-n.z,l=hypot(ux,uz),v=min(l,1.7*dt);if(l<.12&&d.wi<d.way.length-1)d.wi++;if(l>.01){n.x+=ux/l*v;n.z+=uz/l*v;n.face=atan2(ux,uz)}if(home(n))shelve(d);continue}
     d.t-=dt;d.cd-=dt;let ax=0,az=0;const dx=n.x-X.x,dz=n.z-X.z,q=hypot(dx,dz)||1;
     /* 潛水的：靠太近就潛下去，從別的地方冒出來。潛四次就累了 */if(d.under>0){d.under-=dt;if(d.under<=0){const a=random()*6.28;let p=null;for(let i=0;i<14&&!p;i++){const b=a+i*.45,x=n.x+sin(b)*5.4,z=n.z+cos(b)*5.4;if(X.walk(x,z)&&hypot(x-X.x,z-X.z)>3.4&&abs(x)<20&&z<25&&z>-21)p=[x,z]}if(p)[n.x,n.z]=p;n.G.position.set(n.x,X.zone.ground(n.x,n.z),n.z);n.G.visible=true;WK.ring(n.x,n.z,.1,1.2,1.6,.7);PL.hiss(.3,700,.06);d.cd=1.3+random()*1.4}continue}
     if(d.kind==='dive'&&q<2.6&&d.dives>0&&d.cd<0){d.dives--;d.dive0++;d.under=1.1+random()*1.5;n.G.visible=false;WK.ring(n.x,n.z,.1,1.4,1.6,.8);PL.hiss(.4,500,.07);say(d.dives?['噗通！牠潛下去了。看看牠從哪裡冒出來','噗通！又來了！','噗通！牠在水底下偷笑。','噗通！小盞（畫外）：「牠是鴨子還是魚啊？」','噗通！牠好像玩上癮了。','噗通！換氣，再一次！','噗通！牠連屁股都不給你看。'][(d.dive0-1)%7]:'牠潛太多次，喝了一肚子水，不潛了。',2000);continue}
     const asleep=d.kind==='sleep'&&d.awake<=0;if(d.kind==='sleep'){d.awake-=dt;if(q<2.4&&d.awake<=0){d.awake=3.4+random()*1.5;if(!d.w1){d.w1=1;say('（牠睜開一隻眼睛，游了兩下。等一下又會睡著。）',2600)}}}
     if(d.kind==='tail'){/* 黏人的：一直跟著你的船 */if(q>1.9&&q<11){const f=q>3?4.2:2.4;ax-=dx/q*f;az-=dz/q*f}else if(q<1.5){ax+=dx/q*3;az+=dz/q*3}}else if(!asleep){const near=d.kind==='dive'?3.9:4.4;if(q<near){let f=(near-q)/near*(q<1.9?9.5:5.2);const k=d.kind==='odd'&&q>1.9?(d.fast?.55:.42):0;ax+=(dx/q*cos(k)-dz/q*sin(k))*f;az+=(dz/q*cos(k)+dx/q*sin(k))*f;if(q<1.7&&random()<.12){ax+=(random()-.5)*10;az+=(random()-.5)*10}}}
     if(d.kind==='a'&&lead&&on(lead)&&lead!==d){const lx=lead.n.x-n.x,lz=lead.n.z-n.z,l=hypot(lx,lz);if(l>1.5){ax+=lx/l*1.7;az+=lz/l*1.7}}if(d.t<0){d.t=1+random()*3;const w=asleep?.1:d.kind==='odd'?1.6:.8;d.wx=(random()-.5)*w;d.wz=(random()-.5)*w}ax+=d.wx||0;az+=d.wz||0;if(scare){ax+=(random()-.5)*14;az+=(random()-.5)*14}
     for(const e of D)if(e!==d&&on(e)){const ex=n.x-e.n.x,ez=n.z-e.n.z,l=hypot(ex,ez);if(l<.75&&l>.01){ax+=ex/l*2.2;az+=ez/l*2.2}}const px=FOOT[0]-n.x,pz=FOOT[1]-n.z,pl=hypot(px,pz)||1;if(pl<R+2.5+ease*3){ax+=px/pl*(1.5+ease*4);az+=pz/pl*(1.5+ease*4)}const far=(x,z)=>max(0,abs(x)-21,z-27,-23-z),far0=far(n.x,n.z);if(far0>0){ax+=px/pl*4;az+=pz/pl*4}
     d.vx=(d.vx+ax*dt*2.4)*(asleep?.80:.88);d.vz=(d.vz+az*dt*2.4)*(asleep?.80:.88);const v=hypot(d.vx,d.vz),m=(d.fast?3.2:2.9)-ease;if(v>m){d.vx*=m/v;d.vz*=m/v}let nx=n.x+d.vx*dt,nz=n.z+d.vz*dt;/* 被船推出範圍也游得回來：只擋「越游越外面」，不擋往回游 */if(!X.walk(nx,nz)||far(nx,nz)>far0){if(X.walk(nx,n.z)&&far(nx,n.z)<=far0&&(!far0||far(nx,n.z)<far0))nz=n.z;else if(X.walk(n.x,nz)&&far(n.x,nz)<=far0)nx=n.x;else{nx=n.x;nz=n.z;d.vx=(random()-.5)*3;d.vz=(random()-.5)*3}}for(const [f,r] of [[0,1.15],[1.25,1.0]]){const bx=X.x+sin(X.yaw)*f,bz=X.z-cos(X.yaw)*f,ex=nx-bx,ez=nz-bz,l=hypot(ex,ez)||.01;if(l<r){const px=bx+ex/l*r,pz=bz+ez/l*r;if(X.walk(px,pz)){nx=px;nz=pz}}}n.x=nx;n.z=nz;if(v>.15)n.face=atan2(d.vx,d.vz);
     if(home(n,d.kind==='tail'?.9:0))shelve(d)}}})}}finally{H.ducks=null;H.nojump=0}
 await talk(id,['（九隻鴨子排成一排，回頭看你。最後那隻看起來很不服氣。）','鴨子｜呱。','小盞（畫外）｜牠說你趕得還可以，下次可以再溫柔一點。','小盞（畫外）｜池子裡最乾淨的那一瓢水，幫我帶回來吧！'])}
const WORDS=['松','月','泉','石'],steleWords=()=>{const R=rng(S.seed+7),a=[...WORDS];for(let i=3;i>0;i--){const j=floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- 石碑：一直都在。看過以後霧散掉，字不會消失 ---------- */
let steleG=null,fogs=[];const steleIx=()=>MAIN.findIndex(m=>m.k==='stele');
function steleStone(){const words=steleWords(),b=snap(...P.碑),bx=b[0]+3.1,bz=b[1]+.3,g=new T.Group(),W=1.12,Hh=2.35;const s=new T.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2*.96,Hh-.42);s.quadraticCurveTo(W/2*.9,Hh,0,Hh+.05);s.quadraticCurveTo(-W/2*.9,Hh,-W/2*.96,Hh-.42);s.closePath();const geo=new T.ExtrudeGeometry(s,{depth:.24,bevelEnabled:true,bevelThickness:.035,bevelSize:.03,bevelSegments:3,curveSegments:14}),rk=mat('#a3a79d',{roughness:.96}),slab=mesh(geo,rk);slab.position.set(0,.30,-.12);slab.receiveShadow=true;g.add(slab);const base=mesh(new T.BoxGeometry(1.62,.36,.86),mat('#80857c',{roughness:.97}));base.position.y=.15;g.add(base);
 const cv=document.createElement('canvas');cv.width=512;cv.height=1024;const c=cv.getContext('2d');/* 石頭的紋路和刻框 */for(let i=0;i<900;i++){c.fillStyle=random()<.5?'#5b605722':'#d9dccf2a';c.beginPath();c.arc(random()*512,random()*1024,random()*3.2,0,7);c.fill()}c.strokeStyle='#5d625a88';c.lineWidth=5;c.strokeRect(34,40,444,944);const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;const f=new T.Mesh(new T.PlaneGeometry(1.02,2.04),new T.MeshStandardMaterial({map:tx,transparent:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-3}));f.position.set(0,1.40,.161);g.add(f);
 /* 字分上下兩半：上面兩個字、下面兩個字，霧退到哪裡才看得到哪裡 */const half=(w,y)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=1024;window.LakeBrush.column(cv.getContext('2d'),w,256,y,214,'#191719',{gap:1.10,wob:1,res:1.4,dry:.45});const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1.02,2.04),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set(0,1.40,.163);g.add(m);return m};const old=S.main>steleIx()||S.part.steleOk===1;g.userData.w=[half(words.slice(0,2),152),half(words.slice(2),152+214*1.10*2)];g.userData.w[0].material.opacity=old||S.part.tab>=1?1:0;g.userData.w[1].material.opacity=old?1:0;
 g.position.set(bx,X.zone.ground(bx,bz)-.05,bz);g.rotation.y=atan2(b[0]-bx,b[1]-bz);scene.add(g);steleG=g;fogs=[];
 if(S.main<=steleIx()&&S.part.steleOk!==1)for(let i=0;i<18;i++){const low=i%3!==2;if(!low&&S.part.tab>=1)continue;const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),q=c.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#eef2ee');q.addColorStop(1,'#eef2ee00');c.fillStyle=q;c.fillRect(0,0,64,64);const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,opacity:.95,depthWrite:false}));m.scale.setScalar(low?2.5:3.0);const a=i*.7;m.position.set(bx+cos(a)*1.2+sin(g.rotation.y)*(.75+.35*(i%2)),g.position.y+(low?.45+(i%2)*.62:2.0+(i%2)*.5),bz+sin(a)*1.0+cos(g.rotation.y)*(.75+.35*(i%2)));m.userData.low=low;/* 晚上霧也要暗下來，不然遠遠看是一團白光 */m.onBeforeRender=()=>{const p=window.YunhuWild?.clock?.phase??0,n=max(0,p-1),k=min(1,p);m.material.color.setRGB((1-.10*k)*(1-.68*n),(1-.14*k)*(1-.58*n),(1-.20*k)*(1-.44*n))};scene.add(m);fogs.push(m)}}
/* 小盞站在鐘旁邊敲，鐘真的會晃 */
/* 玩家敲鐘的地方就在鐘的旁邊（主委 12/28 21:05「敲鐘點不是在鐘旁 在很遠」），小盞站另一邊 */const RING=[51.4,-16.4],BELLBY=[54.6,-16.4];const swing=()=>{const b=scene.getObjectByName('01__梵鐘厚壁')?.parent;if(!b||b===scene)return;const r0=b.rotation.x,t0=performance.now();const f=()=>{const t=(performance.now()-t0)/1000;if(t>4){b.rotation.x=r0;return}b.rotation.x=r0+.07*sin(t*4.2)*Math.exp(-t*.9);requestAnimationFrame(f)};f()};
/* 四個字：上面兩個，小盞敲鐘、你跑下去看（霧只退開十秒）；下面兩個，換你敲鐘，矮矮的小盞鑽進霧裡看，再告訴你長什麼樣子 */
async function stele(id){const words=steleWords(),b=snap(...P.碑),W=()=>steleG.userData.w;if((S.part.tab||0)<1)await reach(id,P.鐘,5);if(!S.part.bell){await talk(id,['撞鐘和尚｜咦，鐘槌怎麼在你們那裡？',K+'爺爺藏在桌子裡！他一定在這裡也出了題目！','撞鐘和尚｜這裡只有鐘，還有下面那塊石碑。','撞鐘和尚｜石碑那邊的霧最濃，貧僧十年沒看清楚過上面寫什麼。',K+'一定就是石碑！我來敲！鐘一響，霧就會退開！',K+'可是只有十秒。你跑，我敲！']);S.part.bell=1;save()}
 let left=0,read=(S.part.tab||0)>=1,all=false;const iv=setInterval(()=>{if(id!==run&&!all)return clearInterval(iv);left=max(0,left-.1);const o=read?1:min(1,left/1.2),k=read?.06:.15;for(const f of [...fogs]){const g=f.userData.low?all?0:read?.95:1-o*.45:1-o;f.material.opacity+=(g*.98-f.material.opacity)*k;if((all||read&&!f.userData.low)&&f.material.opacity<.012){f.parent?.remove(f);fogs.splice(fogs.indexOf(f),1)}}const w=W();w[0].material.opacity+=((read?1:o)-w[0].material.opacity)*.14;w[1].material.opacity+=((all?1:0)-w[1].material.opacity)*.10;if(!read&&left>.5&&hypot(X.x-b[0],X.z-b[1])<4.6)read=true;if(all&&!fogs.length&&w[1].material.opacity>.985){w.forEach(m=>m.material.opacity=1);clearInterval(iv)}},100);
 try{if(!read){H.goal=RING;H.goalText='到鐘的旁邊，請小盞敲鐘'}while(!read){await Promise.race([press(id,'小盞，敲鐘！',RING,3),new Promise(r=>{const k=setInterval(()=>{if(read||id!==run){clearInterval(k);r()}},150)})]);points.filter(p=>p.label==='小盞，敲鐘！').forEach(drop);alive(id);if(read)break;H.nojump=1;await runKid(id,BELLBY);kid.face=atan2(53-kid.x,-19-kid.z);G.bell(170,.2);swing();kid.G.userData.hop=.6;left=11;H.goal=b;H.goalText='快跑！霧只退開十秒';faceTo({x:steleG.position.x,z:steleG.position.z});say('霧退開了！快跑下坡，去看石碑！',3000);while(left>0&&!read){alive(id);await wait(120)}if(!read){H.goal=RING;H.goalText='回鐘樓，請小盞再敲一次';say('霧又回來了。再敲一次。')}}
  if((S.part.tab||0)<1){faceTo({x:steleG.position.x,z:steleG.position.z});await wait(2200);alive(id);S.part.tab=1;save();await gaze(id,steleG.position.x,steleG.position.y+1.7,steleG.position.z,['（石碑上面露出兩個字：'+words[0]+'、'+words[1]+'。下面兩個字，還埋在霧裡。）','小盞（在鐘樓大喊）｜看到了嗎！看到了嗎！','你｜只看到兩個！霧都沉在下面！','小盞（在鐘樓大喊）｜那換我看！我矮矮的，剛剛好！','小盞（在鐘樓大喊）｜你上來敲鐘！要敲得很大聲喔！'])}
  /* 換你敲，換他看 */const toStone=()=>{kid.follow=false;kid.gone=false;kid.G.visible=true;[kid.x,kid.z]=[steleG.position.x-1.1,steleG.position.z];kid.y=undefined;kid.face=PI/2;kid.G.userData.wave=2};kid.follow=false;while((S.part.tab||0)<3){const n=S.part.tab;H.goal=RING;H.goalText=n===1?'換你敲鐘，小盞在石碑那邊等':'再敲一次，還有最後一個字';if(hypot(X.x-kid.x,X.z-kid.z)>9)toStone();await press(id,n===1?'拿鐘槌敲鐘':'再敲一次',RING,3);toStone();if(!await TWO.ring(id,n-1))throw ABORT;alive(id);if(!await TWO.read(id,kid,words[n+1],n+2,steleG,fogs))throw ABORT;alive(id);S.part.tab=n+1;save()}
  all=true;H.goal=H.goalText=null}finally{if(!all)clearInterval(iv);if(kid)kid.follow=true}
 S.part.steleOk=1;save();await fade(()=>{const p=X.near(X.x+1.2,X.z+1.6,3);if(p)[kid.x,kid.z]=p;faceMe(kid)},300);await talk(id,['（石碑上的四個字，都知道了：'+words.join('、')+'。）',K+'記起來！'+words.join('、')+'！',K+'聽經廊的輪子上，也有這幾個字。照這個順序轉轉看！',K+'忘記了就再來看，霧全部散掉了，石碑不會跑掉。'])}
/* ---------- 洞府：真的有一扇石門，裡面有石桌，圖在桌上 ---------- */
const LAMPAT=[92.6,16.4],DOOR=[97.2,17],TABLE2=[101.6,17.2],WIDE=4.0;/* 門推開多遠：整片進到山壁裡，牆上不會留半片石板和門環（主委 12/27） */let door=null;const platesIx=()=>MAIN.findIndex(m=>m.k==='plates');
function stoneDoor(){door=null;const g=new T.Group(),rk=mat('#5c615b',{roughness:.97}),dk=mat('#3e423d',{roughness:.97}),gold=mat('#c39a4e',{metalness:.35,roughness:.5}),y=X.zone.ground(...DOOR);const half=s=>{const h=new T.Group(),b=mesh(new T.BoxGeometry(.46,4.6,3.4,2,8,7),rk),p=b.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.05*sin(p.getY(i)*3.1+p.getZ(i)*5));b.geometry.computeVertexNormals();b.position.set(0,2.2,s*1.70);h.add(b);for(const yy of [.75,3.65]){const l=mesh(new T.BoxGeometry(.12,.10,2.95),dk);l.position.set(-.27,yy,s*1.675);h.add(l)}const r=mesh(new T.TorusGeometry(.62,.055,10,30,PI),gold);r.position.set(-.27,2.25,0);r.rotation.set(s>0?PI/2:-PI/2,PI/2,0,'YXZ');h.add(r);h.userData.s=s;g.add(h);return h};const H2=[half(-1),half(1)];g.position.set(DOOR[0],y-.1,DOOR[1]);scene.add(g);door={g,h:H2,open:0,shut:true};
 const z0=X.zone;if(!z0.doorWrap){z0.doorWrap=1;(z0.dyn=z0.dyn||[]).push((x,z)=>door&&door.shut&&abs(x-DOOR[0])<.75&&abs(z-DOOR[1])<4.5)}}
async function openDoor(id){if(!door||!door.shut)return;const t0=performance.now();G.bell(82,.16);let h=0;while(true){const k=min(1,(performance.now()-t0)/(quick?300:3000)),e=k*k*(3-2*k);door.h.forEach(q=>q.position.z=q.userData.s*WIDE*e+(k<1?(random()-.5)*.025:0));if(k<1&&performance.now()>h){h=performance.now()+170;G.tok(60+random()*30);const m=new T.Sprite(new T.SpriteMaterial({color:'#8b8579',transparent:true,opacity:.35,depthWrite:false}));m.scale.setScalar(.5);m.position.set(DOOR[0]-.4,door.g.position.y+.25,DOOR[1]+(random()-.5)*5);scene.add(m);let a=0;const f=()=>{a+=.03;m.scale.setScalar(.5+a*1.6);m.position.y+=.012;m.material.opacity=.35*(1-a);a<1?requestAnimationFrame(f):m.parent?.remove(m)};f()}if(k>=1)break;await wait(16)}door.shut=false;door.g.visible=false}
/* 門開到幾成：0～1，慢慢推過去 */
async function openTo(f){if(!door)return;const a=door.open,t0=performance.now(),ms=quick?80:f>=1?1500:700;if(f<=a)return;door.open=f;while(true){const k=min(1,(performance.now()-t0)/ms),e=a+(f-a)*k*k*(3-2*k);door.h.forEach(q=>q.position.z=q.userData.s*WIDE*e+(k<1?(random()-.5)*.02:0));if(k<1&&random()<.35)G.tok(60+random()*30);if(k>=1){if(f>=1)door.g.visible=false;return}await wait(24)}}
let desk=null;function studio(){const g=new T.Group(),st=mat('#3c3f3a',{roughness:.95}),[x,z]=TABLE2,y=X.zone.ground(x,z);const top=mesh(new T.CylinderGeometry(1.02,.96,.13,36),st);top.position.y=.80;const leg=mesh(new T.CylinderGeometry(.30,.44,.76,20),mat('#6e736c',{roughness:.95}));leg.position.y=.38;g.add(top,leg);const lampG=new T.Group(),cup=mesh(new T.CylinderGeometry(.09,.06,.06,18),mat('#8a4a2c'));const fl=new T.Mesh(new T.SphereGeometry(.035,12,10),new T.MeshBasicMaterial({color:'#ffd27a'}));fl.scale.y=1.9;fl.position.y=.09;lampG.add(cup,fl);lampG.position.set(.62,.90,-.34);g.add(lampG);const li=new T.PointLight('#ffce8a',.34,6.5,1.6);li.position.set(.3,1.75,-.1);g.add(li);const ink=mesh(new T.BoxGeometry(.26,.05,.18),mat('#26262a',{roughness:.5}));ink.position.set(-.62,.89,-.30);g.add(ink);const br=mesh(new T.CylinderGeometry(.012,.014,.34,8),mat('#a8702f'));br.rotation.set(PI/2,0,.5);br.position.set(-.60,.93,-.05);g.add(br);
 const paper=(src,px,pz,r)=>{const geo=new T.PlaneGeometry(.46,.46,8,8),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.035*max(0,abs(p.getX(i))/.23-.55)**2*4);geo.computeVertexNormals();const m=new T.MeshStandardMaterial({color:'#a39c88',roughness:.9,side:T.DoubleSide});if(src){new T.TextureLoader().load(src,t=>{t.encoding=T.sRGBEncoding;m.map=t;m.color.set('#b5b0a4');m.needsUpdate=true})}const o=mesh(geo,m);o.rotation.set(-PI/2,0,r);o.position.set(px,.872,pz);g.add(o);return o};
 g.userData.paper=paper;g.position.set(x,y,z);scene.add(g);desk=g;return g}
/* 把圖拿起來看：整個畫面看清楚，收起來以後縮在右上角，點一下再放大 */
const showPic=(id,src,title,note='')=>new Promise((res,rej)=>{H.lock=true;$('lkPic')?.remove();const d=document.createElement('div');d.id='lkPic';d.innerHTML='<figure><img alt=""><figcaption><b></b><span></span></figcaption></figure><button>收起來</button>';d.querySelector('img').src=src;d.querySelector('b').textContent=title;d.querySelector('span').textContent=note;ui.append(d);const kill={run:id,at:[0,0],r:0,auto:1,kill:()=>{drop(kill);d.remove();rej(ABORT)}};points.push(kill);const ok=()=>{drop(kill);d.remove();if(id===run)H.lock=false;res()};d.querySelector('button').onclick=ok;if(quick)setTimeout(ok,120)});
function pinPic(src,title,note){const card=$('lkCard');card.innerHTML='';const im=new Image();im.src=src;im.className='now map';im.alt=title;im.onclick=()=>{if(H.lock||$('lkPic'))return;const d=document.createElement('div');d.id='lkPic';d.innerHTML='<figure><img alt=""><figcaption><b></b><span></span></figcaption></figure><button>收起來</button>';d.querySelector('img').src=src;d.querySelector('b').textContent=title;d.querySelector('span').textContent=note;H.lock=true;d.querySelector('button').onclick=()=>{d.remove();H.lock=false};ui.append(d)};card.append(im)}
/* 石頭想看的三個風景：都在去洞府的路上 */
const SEE=[{s:[11.6,47.4],look:[10.5,3,56],ask:'很高的地方掉下來的水',tip:['小盞：「聽得到嘩啦嘩啦的聲音！」','小盞：「在路的旁邊，小路走進去！」'],lines:['（石頭看著瀑布。瀑布也看著石頭。）','小盞：「他說，好多水。」','你：「他還說了什麼？」','小盞：「沒有了。他話很少。」'],hop:1},{s:[24.4,40.6],look:[25,.8,46],ask:'好多好多花，一次看完',tip:['小盞：「菊花姊姊那邊，花最多！」','小盞：「再往東邊走，黃黃白白一大片！」'],lines:['（風一吹，整片雛菊都轉過來，看著石頭。）','小盞：「他害羞了！你看，他動都不敢動！」','你：「……他本來就不會動。」'],hop:1},{s:[37.4,12.4],look:[4,7,-9],side:-.05,ask:'站在水上的房子',tip:['小盞：「沿著湖邊一直走，走到看得到塔的地方！」','小盞：「在紅色長橋的前面，靠近水的地方！」'],lines:['（塔的影子，在水裡晃啊晃。）','小盞：「他問，塔一直站在水裡，腳不會冷嗎？」','你：「你怎麼回答？」','小盞：「我說，找到爺爺再幫他問。」'],hop:3}];
/* 自己找地方：一開始沒有箭頭，過一陣子才多給一點提示，真的找不到最後會有箭頭 */
async function hunt(id,at,r,text,tips=[],first=''){H.hunt=1;H.goal=null;H.goalText=text;const t0=performance.now();let k=0,near=0;const T_=[45,95,170];if(first)say(first,3600);const iv=setInterval(()=>{if(id!==run)return clearInterval(iv);if(H.lock)return;const s=(performance.now()-t0)/1000,d=hypot(X.x-at[0],X.z-at[1]);if(!near&&d<13&&s>4){near=1;say('小盞：「好像就在這附近！」',2600);if(kid)kid.G.userData.hop=1}if(k<2&&s>T_[k]){if(tips[k])say(tips[k],3800);k++}else if(k===2&&s>T_[2]){k=3;H.goal=()=>at;say('小盞：「跟我來！我好像知道了！」',2800)}},250);try{await reach(id,at,r)}finally{clearInterval(iv);H.hunt=0;H.goal=H.goalText=null}}
async function plates(id){/* 三塊石板：我、小盞、石頭（laketread.js） */const ds=TREAD.enter(),pt=TREAD.AT,c=pt[0],lit=(i,on,down)=>{if(down){ds[i].press(1);G.tok(90)}ds[i].lit(on)};ds.forEach(d=>{d.press(0);d.lit(0)});
 if(!S.part.plate){await reach(id,P.洞,6);await gaze(id,DOOR[0],X.zone.ground(DOOR[0]-1.5,DOOR[1])+1.2,DOOR[1],['（爺爺的手指著地上。石門前面，有三塊會往下沉的石板。）',K+'三塊要一起踩。可是我們只有兩個人。','你｜……',K+'……',K+'我知道！去叫石頭來！']);S.part.plate=1;save()}
 if(S.part.stone!=='洞'){if(S.part.stone!=='手'){H.goal=()=>stoneAt();H.goalText='去把石頭抱過來';if(hypot(X.x-stoneAt()[0],X.z-stoneAt()[1])>14){await fade(()=>{const s=stoneAt(),p=X.near(s[0]-2.6,s[1]+2.8,5)||s;X.put(p[0],p[1],s[0],s[1]);if(kid){const q=spot(s[0]+1.5,s[1]+1.4,3);if(q)[kid.x,kid.z]=q}},500);alive(id)}await press(id,'抱起石頭',()=>stoneAt(),3.6);S.part.stone='手';save();remove(stoneN);stoneN=null;await talk(id,['（比想像中重。）',K+'小心！他怕高！']);S.part.see=0;save()}/* 慢慢走過去：石頭想看三個風景，要自己找是哪裡 */if((S.part.see||0)<SEE.length){kid.follow=true;while((S.part.see||0)<SEE.length){const n=S.part.see||0,V=SEE[n];await hunt(id,V.s,4.2,'石頭想看風景　'+(n+1)+' / '+SEE.length+'　「'+V.ask+'」',V.tip,'小盞：「石頭說，他想看'+V.ask+'。」');H.goal=V.s;H.goalText='就是這裡！讓石頭看看風景';await press(id,'放下石頭，一起看',V.s,5);H.goal=H.goalText=null;if(!await TWO.view(id,kid,V))throw ABORT;alive(id);if(kid)kid.follow=true;S.part.see=n+1;save()}say('小盞：「石頭看飽了！走，去洞府！」',2800)}H.goal=()=>pt[2];H.goalText='把石頭放到發亮的石板上';lit(2,1);H.carry=true;await press(id,'放下石頭',()=>pt[2],4);H.carry=false;S.part.stone='洞';save();stoneN=put('stone',...pt[2],{name:'石頭',tag:false,exact:1,face:atan2(c[0]-pt[2][0],c[1]-pt[2][1])});if(S.side.cl_s06)stoneCrown(stoneN)}
 if(!S.part.open){H.goal=pt[0];H.goalText='你去踩最後一塊石板';lit(2,1,1);if(kid){await runKid(id,pt[1]);lit(1,1,1)}say('你去踩最後一塊',3000);H.tight=1;try{await reach(id,pt[0],1.0)}finally{H.tight=0}lit(0,1,1);G.bell(120,.12);faceTo({x:DOOR[0],z:DOOR[1]});await wait(600);alive(id);if(!S.part.tip){await talk(id,['（石門抖了一下，又不動了。）',K+'咦？我這塊沒有沉下去耶。','你｜你太輕了。',K+'那我用跳的！我落地的時候，你也一起踩！']);S.part.tip=1;save()}
  ds.forEach(d=>d.press(0));if(!await TWO.plates(id,kid,{pt,ds,door:DOOR,open:f=>openTo(f)}))throw ABORT;alive(id);await openTo(1);S.part.open=1;save();ds.forEach(d=>d.lit(0));door.shut=false;if(kid)kid.follow=true;await talk(id,['（石門往兩邊打開了！）',K+'你看！我就說石頭很強！','（他蹲下來，小聲跟石頭說話。）',K+'謝謝你終於跟我玩了。',K+'裡面有燈！走，進去看！'])}else if(door){door.shut=false;door.g.visible=false}
 const src=shotOf(0);if(!desk||desk.parent!==scene)studio();const ps=[desk.userData.paper(src,-.06,.34,.06),desk.userData.paper(null,.42,.30,-.22),desk.userData.paper(null,-.52,.26,.30)];H.goal=TABLE2;H.goalText='走進洞府，看看石桌上有什麼';await press(id,'拿起桌上的圖',TABLE2,2.8);ps.forEach(p=>p.parent?.remove(p));G.tone(587,.4,'triangle',.08);H.goal=H.goalText=null;await showPic(id,src,'第一張圖','爺爺畫的。另外兩張還是白紙。');
 await talk(id,[K+'這是爺爺畫的！',K+'有木頭的橋，有燈籠，還有船……我知道！是渡口！',K+'說不定爺爺還在那裡！我們去找找看！'])}
/* 三張圖：渡口、瀑布、塔。站的位置和看的方向 */
const VIEWS=[{p:[8.5,37.5],t:[0,1.2,32],name:'第一張圖',tip:['小盞：「圖裡看得到整個渡口！爺爺不是站在渡口上面畫的！」','小盞：「在渡口的東邊，靠近水的地方！」']},{p:[14,46],t:[10.5,4,56],name:'第二張圖',tip:['小盞：「水從山上掉下來！我聽過這個聲音！」','小盞：「不要站太近，要退後一點，才看得到整個瀑布！」']},{p:[37.8,4],t:[9.5,9.4,-7],name:'第三張圖',tip:['小盞：「塔跟長長的橋都在圖裡！爺爺站在橋外面畫的！」','小盞：「走到紅色長橋的這一頭，從岸上看塔！」']}];
function viewCam(i){const v=VIEWS[i],p=snap(...v.p),y=X.zone.ground(...p)+1.55,yaw=atan2(v.t[0]-p[0],p[1]-v.t[2]),pi=atan2(v.t[1]-y,hypot(v.t[0]-p[0],v.t[2]-p[1])),hf=X.camera.fov*PI/360,cam=new T.PerspectiveCamera(Math.atan(min(Math.tan(hf*.62),.88*X.camera.aspect*Math.tan(hf)))*360/PI,1,.1,900);cam.position.set(p[0],y,p[1]);cam.rotation.set(pi,-yaw,0,'YXZ');cam.updateMatrixWorld();return {p,yaw,pi,cam}}
const shotOf=i=>inkShot(420,420,viewCam(i).cam);
async function align(id,i){const {p,yaw,pi,cam}=viewCam(i),src=shotOf(i),V=VIEWS[i];pinPic(src,V.name,'找到爺爺畫這張圖的地方');await hunt(id,p,5,'拿著圖，找到爺爺站著畫畫的地方',V.tip,'點那張圖，可以放大看');H.goal=p;H.goalText='照著圖，走到爺爺畫畫的地方';H.aim={p,yaw,pi};document.body.classList.add('lkaim');$('lkCard').innerHTML='';H.lock=false;await wait(60);const im=new Image();im.id='lkSketch';im.src=src;ui.append(im);const fit=()=>{const k=Math.tan(cam.fov*PI/360)/Math.tan(X.camera.fov*PI/360)*innerHeight;im.style.width=im.style.height=k+'px'};fit();const rg=new T.Mesh(new T.RingGeometry(.55,.72,48),new T.MeshBasicMaterial({color:'#ffdf8a',transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide}));rg.rotation.x=-PI/2;rg.position.set(p[0],X.zone.ground(...p)+.06,p[1]);scene.add(rg);say('站到發亮的圓圈裡，轉動畫面，把圖和風景疊在一起',4200);
 try{let hold=0,beep=0;while(hold<7){alive(id);fit();const dy=abs(atan2(sin(X.yaw-yaw),cos(X.yaw-yaw))),dp=abs(X.pitch-pi),d=hypot(X.x-p[0],X.z-p[1]);const ok=dy<.055&&dp<.06&&d<1.5;hold=ok?hold+1:0;im.style.borderColor=ok?'#e9c86c':d<1.5?'#f3e7c8aa':'#9a3f2eaa';const e=min(1,hypot(dy/.6,dp/.4));im.style.opacity=ok?.85:d<1.5?.75-.4*e:.45;/* 越接近，圖越清楚、聲音越密越高 */if(d<1.5&&!ok&&e<.7){beep-=.08;if(beep<0){beep=.12+.5*e;G.tone(330+(1-e)*440,.12,'triangle',.045)}}rg.material.opacity=d<1.5?.25:.6+.3*sin(performance.now()/260);await wait(80)}}finally{rg.parent?.remove(rg);im.remove();H.goal=H.goalText=null;H.aim=null;document.body.classList.remove('lkaim')}
 alive(id);G.good();H.lock=true;
 /* 接進小鎮後 #stage 被藏起來了，水墨套在實際畫布上，淡出後自動還原。 */
 const st=window.YUNHU_EMBED?X.renderer.domElement:$('stage'),filter='grayscale(1) contrast(1.5) brightness(1.1) sepia(.25)';
 const fx=st.animate?.([{filter:'none',easing:'ease'},{filter,offset:12/29},{filter,offset:17/29,easing:'ease'},{filter:'none'}],2900);
 await wait(1700);if(id!==run)fx?.cancel();alive(id);await talk(id,[['（對準的那一刻，整片風景變成了水墨畫。圖的背面有一行字。）','背面｜想去更遠的地方，就從這個渡口搭船。',K+'爺爺要出門嗎？','（第二張白紙上，慢慢浮出了圖。）'],['（這一張的背面也有字。）','背面｜走累了，就在這裡坐一下。聽水的聲音，很舒服。',K+'他在寫給誰啊？','（第三張也浮出來了。）'],['背面｜找不到路的時候，抬頭看塔。家就在旁邊。','（風景慢慢變回來。塔的屋頂上，站著一個人。）',K+'爺爺在上面！']][i]);if(i<2)await showPic(id,shotOf(i+1),VIEWS[i+1].name,i?'這是哪裡看過去的塔？':'有水從山上流下來。')}
/* ---------- 塔的屋頂：陽台太窄，爺爺直接站在屋頂上畫圖。屋頂是斜的，高度用射線量 ---------- */
const FACE=157.5*PI/180,RN=[sin(FACE),-cos(FACE)],RT=[cos(FACE),sin(FACE)],ringAt=(out,side)=>[2+RN[0]*out+RT[0]*side,-9+RN[1]*out+RT[1]*side];
let roofL=null,roofS=null;const roofMemo=new Map();function roofY(x,z){if(roofS!==scene){roofS=scene;roofMemo.clear();roofL=[];scene.updateMatrixWorld();const b=new T.Box3();scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.material?.transparent)return;b.setFromObject(o);if(b.min.x<2&&b.max.x>2&&b.min.z<-9&&b.max.z>-9&&b.max.y>20.6&&b.min.y<22&&b.max.y<60)roofL.push(o)})}const k=x.toFixed(2)+','+z.toFixed(2);if(!roofMemo.has(k)){const r=new T.Raycaster(new T.Vector3(x,25,z),new T.Vector3(0,-1,0),0,5.5);r.layers.enableAll();const h=r.intersectObjects(roofL,false)[0];roofMemo.set(k,h?h.point.y:21.1)}return roofMemo.get(k)}
const onRoof=(n,out,side,face)=>{const p=ringAt(out,side);[n.x,n.z]=p;n.y=roofY(...p)-.01;n.face=face;n.G.position.set(n.x,n.y,n.z);n.G.rotation.y=face};
const yeyeTop=()=>{let n=cast.list.find(c=>c.id==='yeye');if(!n)n=put('yeye',...ringAt(2.30,.05),{exact:1});onRoof(n,2.30,.05,atan2(-RT[0]+RN[0]*.45,-RT[1]+RN[1]*.45));n.talker=0;return n};
/* 畫架：三隻腳各自伸到屋頂為止，所以長短不一樣；腳底墊小木塊，繩子綁在塔尖 */
function mapBoard(){const mc=document.createElement('canvas');mc.width=448;mc.height=336;const c=mc.getContext('2d');c.scale(1.166,1.2);c.fillStyle='#f3ead2';c.fillRect(0,0,384,280);c.lineCap='round';c.strokeStyle='#3a3732';for(const [x,y,h] of [[50,92,44],[96,84,60],[142,96,38],[290,240,30],[330,250,42]]){for(let q=0;q<3;q++){c.lineWidth=4-q;c.globalAlpha=1-q*.25;c.beginPath();c.moveTo(x-h*.7+q*4,y);c.quadraticCurveTo(x-h*.2+q*3,y-h,x+q*2,y-h+q*5);c.quadraticCurveTo(x+h*.25,y-h*.8,x+h*.7-q*4,y);c.stroke()}}c.globalAlpha=1;c.fillStyle='#8fa7a088';c.beginPath();c.ellipse(190,176,74,34,-.15,0,7);c.fill();c.setLineDash([11,8]);c.strokeStyle='#9a3f2e';c.lineWidth=6;c.beginPath();c.moveTo(336,44);c.bezierCurveTo(230,100,372,152,262,206);c.bezierCurveTo(190,250,120,204,66,246);c.stroke();c.setLineDash([]);c.fillStyle='#9a3f2e';c.beginPath();c.moveTo(36,240);c.lineTo(62,214);c.lineTo(88,240);c.fill();c.fillRect(44,240,36,24);c.fillStyle='#3a3732';c.fillRect(324,26,26,20);
 const g=new T.Group(),wd=mat('#8a5a36'),dk=mat('#6b452b'),o=ringAt(2.42,-.86),base=roofY(...o),f=[RT[0],RT[1]],r=[f[1],-f[0]],at=(a,b,y)=>new T.Vector3(o[0]+r[0]*a+f[0]*b,y,o[1]+r[1]*a+f[1]*b),leg=(a,b,w,m)=>{const d=b.clone().sub(a),s=mesh(new T.CylinderGeometry(w,w*1.15,d.length(),10),m);s.position.copy(a).addScaledVector(d,.5);s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(s)};
 const top=base+1.16;for(const [a,b,ta,tb] of [[-.34,.16,-.05,-.04],[.34,.16,.05,-.04],[0,-.46,0,-.09]]){const q=at(a,b,0);q.y=roofY(q.x,q.z);leg(q.clone().add(new T.Vector3(0,.03,0)),at(ta,tb,top),.017,wd);const k=mesh(new T.BoxGeometry(.11,.06,.09),dk);k.position.set(q.x,q.y+.02,q.z);k.rotation.y=atan2(f[0],f[1]);g.add(k)}
 leg(at(-.31,.10,base+.46),at(.31,.10,base+.46),.014,dk);const bd=new T.Group(),b=mesh(new T.BoxGeometry(.74,.56,.026),dk),p=new T.Mesh(new T.PlaneGeometry(.68,.50),new T.MeshStandardMaterial({map:new T.CanvasTexture(mc),roughness:.9}));p.position.z=.016;bd.add(b,p);const w=at(0,.055,base+.78);bd.position.copy(w);bd.rotation.order='YXZ';bd.rotation.y=atan2(f[0],f[1]);bd.rotation.x=-.17;g.add(bd);
 {const a=at(0,-.09,top-.02),z=new T.Vector3(2+RN[0]*.42,21.95,-9+RN[1]*.42),m=a.clone().lerp(z,.5);m.y-=.16;g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a,m,z]),20,.007,6),mat('#c9b48a')))}
 g.userData.map=w;return g}
async function topTalk(id){let board=null;const y=yeyeTop(),look=new T.Vector3(),to=new T.Vector3(),at=new T.Vector3(),cur=new T.Vector3();
 const set=s=>{if(s==='a'){const c=ringAt(5.6,1.15),l=ringAt(2.3,.02);to.set(c[0],22.75,c[1]);at.set(l[0],21.86,l[1])}else{const c=ringAt(3.15,.72),l=ringAt(2.36,-1.0);to.set(c[0],22.80,c[1]);at.set(l[0],21.80,l[1])}const v=to.clone().sub(at),n=PL.fit(.1,s==='a'?1.47:.55);if(v.length()<n)to.copy(at).addScaledVector(v.normalize(),n)};
 await fade(()=>{board=mapBoard();scene.add(board);if(kid){kid.follow=false;const k=ringAt(2.34,.92);onRoof(kid,2.34,.92,atan2(y.x-k[0],y.z-k[1]))}set('a');X.camera.position.copy(to);cur.copy(to);look.copy(at);H.cam={fix:1,apply(dt){const k=1-Math.exp(-dt*2.4);cur.lerp(to,k);look.lerp(at,k);X.camera.position.copy(cur);X.camera.lookAt(look)}}});
 const turn=k=>()=>{y.face=k==='k'?atan2(kid.x-y.x+RN[0]*.35,kid.z-y.z+RN[1]*.35):atan2(-RT[0]+RN[0]*.25,-RT[1]+RN[1]*.25)};
 try{await talk(id,['（爺爺站在塔的屋頂上，正在畫一張地圖。）',K+'爺爺！',turn('k'),'爺爺｜找到啦。站穩喔，等一下，快畫好了。',K+'你跑這麼高畫什麼？',()=>set('b'),turn('o'),'爺爺｜地圖啊。這裡最高，外面的路都看得到。',K+'要給誰的？','爺爺｜給你的。那三張圖後面的字，也是寫給你的。',()=>set('a'),turn('k'),K+'……可是我說過，我不想出去了。','爺爺｜我知道。你那天在外面嚇到了。爺爺不催你。','爺爺｜哪天你又想出去，地圖就在這裡。','你｜小盞，你跟爺爺說吧。',K+'我才不怕他們呢……我是怕我出去了，爺爺就得一個人喝茶。','（爺爺愣了一下，笑了出來。）','爺爺｜原來是這樣。我還以為你不敢出去了。','爺爺｜會想你啊。可是一想到你在外面玩得很開心，爺爺也開心。','爺爺｜我喝茶很慢的。一杯還沒喝完，你就回來了。',()=>set('b'),turn('o'),'（爺爺在地圖上畫了最後一筆，從最遠的地方，一路彎回茶亭。）','爺爺｜這一條，是回家的路。',()=>set('a'),turn('k'),K+'我一定走這條！','爺爺｜好，換畫你的影子。……咦，墨沒了。','爺爺｜筆也禿了。','爺爺｜水……剛剛被我喝掉了。',K+'我們有！先生的筆、漁夫的墨、荷花池的水！都是玩遊戲拿到的！','爺爺｜（笑）那三個遊戲，沒有白玩。','爺爺｜影子要一筆畫到底，我手會抖。等一下你幫我扶著筆。','爺爺｜屋頂是斜的，影子會歪掉。走，我們下去畫。'])}finally{await fade(()=>{board.parent?.remove(board);H.cam=null;terrace()})}}
/* 午後的太陽在湖的那一邊，四姊妹牽著手往渡口走，四個長長的影子倒在路上。後來踩影子也是在這條路上，他會再喊一次「有影子真好」 */
const FOURAT=[-1,46.4];
async function fourShadows(id){await reach(id,FOURAT,6);const N=['梅花仙','蘭花仙','竹仙','菊花仙'].map(n=>cast.byName(n)).filter(Boolean),old=N.map(n=>[n.x,n.z,n.face]),y=X.zone.ground(-.8,44),po=X.camera.aspect<1;let walk=null,on=true;
 const A={p:[-.75,y+(po?2.25:1.95),po?50.4:49.2],q:[-.75,y+(po?1.0:.75),42.6]},far_=[new T.Vector3(...A.p),new T.Vector3(...A.q)],B=()=>{const g=X.zone.ground(kid.x,kid.z);return [new T.Vector3(kid.x-.75,g+1.12,kid.z-1.75),new T.Vector3(kid.x+.05,g+.78,kid.z)]};let cam=far_;
 try{await fade(()=>{N.forEach((n,i)=>{n.x=-1.62+i*.58;n.z=44.0;n.y=undefined;n.face=PI;n.out=1;n.rt=null;n.G.visible=true});kid.follow=false;kid.gone=false;kid.y=undefined;kid.G.visible=true;[kid.x,kid.z]=[-1.52,46.15];kid.face=PI-.2;X.put(-2.3,47.6,-.8,43);H.lock=true;H.cam={fix:1,apply(){X.camera.position.copy(cam[0]);X.camera.lookAt(cam[1])}}},500);alive(id);
  /* 四個人一起慢慢走 */walk=(async()=>{let l=performance.now();while(on&&id===run){await wait(16);const t=performance.now(),d=min(.05,(t-l)/1000);l=t;const go=N[0].z>40.2;N.forEach(n=>{n.G.userData.moving=go;if(go)n.z-=.17*d;n.face=PI})}N.forEach(n=>n.G.userData.moving=false)})();
  await wait(quick?20:1200);alive(id);await talk(id,['（四姊妹手牽著手，走在前面。）',K+'一、二、三、四……',K+'四個影子，黏在一起了。','（他看了好久。）']);cam=B();await talk(id,[K+'真好。',K+'有影子真好。','你｜為什麼？',K+'因為躲起來，也有人找得到你啊。','（他把腳往後縮了一點。）',K+'……沒事！走，從月洞門那邊回去！']);on=false;
  await fade(()=>{N.forEach((n,i)=>{[n.x,n.z,n.face]=old[i];n.out=0;n.y=undefined});H.cam=null;X.put(-1.2,46.6,-9,48);kid.follow=true},500)}finally{on=false;H.cam=null;N.forEach((n,i)=>{if(n.out){[n.x,n.z,n.face]=old[i];n.out=0;n.y=undefined}n.G.userData.moving=false});if(kid)kid.follow=true}}
/* 塔底的平台：畫影子的地方。爺爺站在小盞旁邊，兩個人的影子並排，不會疊在一起 */
const TER=(r,deg)=>{const a=deg*PI/180;return [2+r*sin(a),-9-r*cos(a)]};
function terrace(move=true){let y=cast.list.find(c=>c.id==='yeye');const p=TER(6.4,68.6);if(!y)y=put('yeye',...p,{exact:1});[y.x,y.z]=p;y.y=undefined;const q=TER(5.25,67.5);if(kid){kid.follow=false;kid.gone=false;kid.G.visible=true;kid.y=undefined;[kid.x,kid.z]=q;kid.G.position.set(q[0],X.zone.ground(...q),q[1])}y.face=atan2(q[0]-y.x,q[1]-y.z);y.G.position.set(p[0],X.zone.ground(...p),p[1]);if(move){const m=TER(6.3,98);X.put(m[0],m[1],q[0],q[1])}}
/* ---------- the bamboo spirit ---------- */
async function bambooHunt(id){const D=v=>'小盞（畫外）｜'+v;const R6=BB.ROUND;/* 每一關從三回合變六回合（12/28）：以前玩到一半的，換成新的算法 */if(S.part.zh==null)S.part.zh=0;else if(!S.part.z6)S.part.zh=floor(S.part.zh/3)*R6+S.part.zh%3;S.part.z6=1;save();
 const intro=[[D('大姊說，敲她會慢半拍才笑！因為她在忍笑！'),D('有顏色的竹子都敲敲看！用手指點它就可以了！')],[D('二姊說，風往哪邊吹，她就故意倒另一邊！'),D('扇子有帶吧？手指左右滑，搧大力一點！')],[D('四妹說……看地上的影子。'),D('哪一根竹子的影子是人，就點哪一根。')]];
 const after=[['竹仙｜……可惡。我明明忍住了。','竹仙｜再一次！這次你找不到！'],['竹仙｜風是它自己倒錯邊，不是我！','竹仙｜最後一次！'],['竹仙｜影子！我忘了影子！',D('有影子，就找得到你！'),'竹仙｜……你們幹嘛一直找我。','你｜有人想跟你說話。她們在山亭。']];
 for(let k=min(2,floor(S.part.zh/R6));k<3&&S.part.zh<R6*3;k++){const [x,z]=BB.SPOT[k].c,at=[x,z+2.7];H.goal=at;H.goalText=['沿著石板路走，去找竹仙','再往上走。她躲到上面去了','快到山亭了。她就在前面'][k];await reach(id,at,2.6);H.goal=H.goalText=null;
  if(S.part.zh%R6===0)await talk(id,intro[k]);if(!await [BB.tap,BB.fan,BB.shadow][k](id))throw ABORT;alive(id);G.good();
  /* 她站在石板路上，中間沒有竹子擋著 */let zz=null;await fade(()=>{const p=snap(x,z+2.5);X.put(p[0],p[1],x,z);zz=put('zhu',x,z,{exact:1,face:0});zz.G.userData.hop=1},300);try{await talk(id,after[k])}finally{if(id!==run)remove(zz)}await fade(()=>remove(zz),350)}H.goal=null;H.goalText=null}
/* 慢慢轉頭看一個點 */
function faceTo(s){const a=atan2(s.x-X.x,X.z-s.z),y0=X.yaw,d=atan2(sin(a-y0),cos(a-y0));let t=0;const f=()=>{t+=.08;const k=min(1,t);X.look(y0+d*k*k*(3-2*k),X.pitch*(1-k*.5)+.05*k);if(k<1)requestAnimationFrame(f)};f()}
/* ================= 十個小任務 ================= */
const gather=async(id,list,label,made)=>{const left=list.map((p,i)=>({p:spot(...p),i}));for(const o of left)o.m=extra(made(o.i),o.p[0],X.zone.ground(...o.p)+.02,o.p[1]);let n=0;while(left.length){const o=await new Promise((res,rej)=>{const ps=left.map(o=>addPoint({label:Array.isArray(label)?label[o.i]:label,at:o.p,r:2.6,run:id,mark:1,fn:()=>{ps.forEach(drop);res(o)},kill:()=>{ps.forEach(drop);rej(ABORT)}}))});o.m.parent?.remove(o.m);left.splice(left.indexOf(o),1);n++;G.tone(660+n*60,.2,'triangle',.08);say(n+' / '+list.length)}};
const bloom=(c,s=1)=>{const g=new T.Group();for(let k=0;k<3;k++){const h=.35+k*.12,x=(k-1)*.16;const st=mesh(new T.CylinderGeometry(.012,.016,h,6),mat('#5c8047'));st.position.set(x,h/2,0);g.add(st);for(let i=0;i<6;i++){const p=mesh(new T.SphereGeometry(.055,10,8),mat(c));p.position.set(x+cos(i*1.05)*.07,h,sin(i*1.05)*.07);p.scale.y=.5;g.add(p)}const q=mesh(new T.SphereGeometry(.035,8,8),mat('#ffd76a'));q.position.set(x,h+.02,0);g.add(q)}g.scale.setScalar(s*1.25);return g};
/* 獻給石佛的三種花：直接用湖裡那三種花的模型（主委 12/28 20:48「請去三種梅花蘭花雛菊各拔一種」「外型也直接用這三種花就好」）。0 梅花一枝、1 蘭花一株、2 雛菊一把 */
const FLW=['疏影・梅','幽澗・蘭','晴汀・雛菊'],flw={};const flower=(k,s=1)=>{const g=new T.Group(),src=flw[k]&&flw[k].of===scene?flw[k]:(()=>{const L=[];scene.traverse(o=>{if(o.name===FLW[k]&&o.isInstancedMesh&&!L.some(q=>q===o.geometry))L.push(o.geometry)});/* 同一種花有遠近好幾版，拿最細的 */const top=max(0,...L.map(g=>g.index?g.index.count:0));for(let i=L.length;i--;)if(L[i].index&&L[i].index.count<top)L.splice(i,1);if(!flw.m){flw.m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8});flw.m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb+=diffuseColor.rgb*.22;\n#include <tonemapping_fragment>')}}L.of=scene;return flw[k]=L})();if(!src.length)return bloom(['#f0a6b4','#b7a5ea','#fff3d0'][k],s);
 const R=(a=>()=>{a=(a*16807)%2147483647;return a/2147483647})(97+k*31),put_=(x,y,z,q,rx,ry,rz)=>{const m=mesh(src[floor(R()*src.length)],flw.m);m.frustumCulled=false;/* 模型帶的範圍是整片花海的 */m.position.set(x,y,z);m.scale.setScalar(q);m.rotation.set(rx,ry,rz);g.add(m)};
 if(k===0){/* 一枝梅：彎彎的枝，兩根小枝，花貼著枝開 */const bk=mat('#4a352c',{roughness:.95}),V=(...a)=>new T.Vector3(...a),B=[[V(0,0,0),V(.05,.22,.02),V(-.03,.46,.03),V(.10,.72,-.02),V(.07,.92,0)],[V(.02,.30,.02),V(.18,.42,.05),V(.27,.60,.03)],[V(-.01,.50,.03),V(-.17,.60,-.03),V(-.24,.78,0)]].map(p=>new T.CatmullRomCurve3(p));B.forEach((c,i)=>g.add(mesh(new T.TubeGeometry(c,18,i?.010:.017,7),bk)));[[0,.42],[0,.60],[0,.74],[0,.88],[0,.99],[1,.45],[1,.75],[1,1],[2,.45],[2,.78],[2,1]].forEach(([c,u],i)=>{const p=B[c].getPoint(u),a=i*2.4;put_(p.x+cos(a)*.022,p.y,p.z+sin(a)*.022+.012,.098+.030*R(),1.15*sin(a)*.6+.5,a,-1.15*cos(a)*.6)});for(let i=0;i<6;i++){const p=B[i%3].getPoint(.3+.1*i),b=mesh(new T.SphereGeometry(.017,8,6),mat('#c2384f'));b.position.copy(p).add(V(.02*(i%2?1:-1),.015,.018));g.add(b)}}
 else if(k===1)put_(0,0,0,.62,0,.6,0);
 else for(let i=0;i<6;i++){const a=i*1.05+.3,d=i?.085+.03*R():0;put_(cos(a)*d,-.02,sin(a)*d,.50+.13*R(),sin(a)*.16,a*2,-cos(a)*.16)}
 g.scale.setScalar(s);return g};
/* 每一格呼叫一次 fn(0～1, 這一格幾秒)，跑完 secs 秒。中途離開就停 */
const tween=(id,secs,fn)=>new Promise((res,rej)=>{let q=0,l=performance.now();const f=()=>{if(id!==run)return rej(ABORT);const n=performance.now(),d=min(.06,(n-l)/1000);l=n;q=min(1,q+d/(quick?.15:secs));fn(q,d);q<1?requestAnimationFrame(f):res()};f()});
const petals_=(p,n,w,up)=>{if(!TRAIL||TRAIL.of!==scene){TRAIL=CLUE.trail(scene);TRAIL.of=scene}TRAIL.drop(p,n,w,up)};
/* 小蘭花：先跳一下，再拖著花瓣飛走 */
const lanDash=(id,m,to,secs)=>{const a=m.position.clone(),d=hypot(to[0]-a.x,to[1]-a.z)||1,ux=(to[0]-a.x)/d,uz=(to[1]-a.z)/d;let c=0;return tween(id,secs,(q,dt)=>{const hop=sin(min(1,q/.3)*PI)*.28,e=max(0,(q-.3)/.7),f=e*e;m.position.set(a.x+ux*f*8+uz*.7*sin(e*7)*e,a.y+hop+1.7*Math.pow(e,.8),a.z+uz*f*8-ux*.7*sin(e*7)*e);m.rotation.y+=dt*(2+14*e);m.scale.setScalar(1-.75*f);if(e>0&&(c+=dt)>.02){c=0;petals_(m.position.clone().setY(m.position.y+.2),2,.16,0)}})};
/* 找到以後：它飛起來，繞著小盞轉兩圈，慢慢停在他腳邊 */
async function lanFly(id,m){
 const cam=X.camera,ground=(u,v)=>X.zone.ground(u,v),facing=atan2(X.x-kid.x,X.z-kid.z);
 // 小盞若站在松枝或岩石旁，換景時讓他挪一步，給小蘭花留出一圈空間。
 const room=([u,v])=>{
  const h=ground(u,v);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   if(i*i+j*j>10)continue;
   const a=u+i*.5,b=v+j*.5;
   if(!spotOK(a,b)||abs(ground(a,b)-h)>.55)return false
  }
  return true
 };
 const here=[kid.x,kid.z],near=[.5,-.5,1,0,.75,-.75,.25,-.25].map(t=>[kid.x+2.2*sin(facing+PI*t),kid.z+2.2*cos(facing+PI*t)]);
 const [x,z]=[here,...near].find(room)||here,gy=ground(x,z);
 // 直式也要留得下整圈和葉尖。先取好景再飛，避免從前一句的鏡頭直穿小盞。
 const distance=()=>max(3.25,.4+1.5/(Math.tan(cam.fov*PI/360)*cam.aspect)),d=distance();
 // 沿整個畫面寬度檢查路徑，略過有松樹或石頭擋在花與鏡頭之間的角度。
 const view=[0,.65,-.65,1.3,-1.3,1.95,-1.95,2.6,-2.6,PI].map(a=>facing+a).find(a=>{
  const dx=sin(a),dz=cos(a);
  for(let r=.4;r<=d;r+=.4)for(const b of [0,.5,-.5,1,-1]){
   const u=x+dx*r+dz*b,v=z+dz*r-dx*b;
   if(!spotOK(u,v)||ground(u,v)>gy+.5+.2*r)return false
  }
  return true
 })??facing;
 const shot={fix:1,apply(){const r=distance(),u=x+sin(view)*r,v=z+cos(view)*r;cam.position.set(u,max(gy+.85+.22*r,ground(u,v)+.7),v);cam.lookAt(x,gy+.85,z)}};
 const start=view+.95,top=(kid.G.userData.body?.userData.h||1.16)+.12;
 const fly=q=>{
  const e=q*q*(3-2*q),th=start+PI*4*e,rr=1.05-.43*e,u=x+sin(th)*rr,v=z+cos(th)*rr;
  // 飛到身後時從頭頂掠過，最後一段隨腳邊的地面落下。
  const rear=min(1,max(0,-cos(th-view)*1.4)),lift=min(1,max(0,(1-q)/.14));
  const y=.30+.80*sin(min(1,q*1.15)*PI)*(1-.15*sin(q*20)),floorY=ground(u,v);
  const high=max(floorY+.25,gy+y+max(0,top-y)*rear*rear*(3-2*rear));
  m.position.set(u,floorY+(high-floorY)*lift,v);m.rotation.y=th*1.5;
  kid.face=view+.8*sin(th-view)
 };
 const note=[523,587,659,784,880,1047,1175,1319];let c=0,nn=-1;
 kid.follow=false;H.lock=true;document.body.classList.add('lkpaint');
 try{
  await fade(()=>{
   alive(id);kid.x=x;kid.z=z;kid.y=undefined;kid.G.position.set(x,gy,z);
   H.cam=shot;shot.apply();m.visible=true;m.scale.setScalar(1);fly(0)
  });alive(id);
  await tween(id,4.6,(q,dt)=>{fly(q);if((c+=dt)>.022){c=0;petals_(m.position.clone().setY(m.position.y+.24),2,.14,0)}const n=floor(q*8);if(n!==nn&&n<8){nn=n;G.tone(note[n],.5,'sine',.10);G.tone(note[n]*2,.3,'sine',.035,.04)}});
  petals_(m.position.clone().setY(m.position.y+.25),46,.3,1);[784,988,1175,1568].forEach((f,i)=>G.tone(f,.7,'sine',.09,i*.07));kid.G.userData.hop=1.1;kid.G.userData.laugh=1.6;await wait(quick?60:1700);alive(id)
 }finally{if(H.cam===shot)H.cam=null;document.body.classList.remove('lkpaint')}
}
/* 一個近看的鏡頭，點一下換下一句 */
const peekAt=async(id,c,R,dir,lines,by)=>{const v=await PL.stage(id,{c,R:X.camera.aspect<1?R*1.18:R,dir,hint:lines[0],secs:1.1});v.el.querySelector('button').hidden=true;let go=null;v.down=()=>go&&go();const beat=ms=>new Promise(res=>{const t=setTimeout(res,ms);go=()=>{clearTimeout(t);res()}});if(window.LakeQuick)H.brush={auto(){go&&go()}};try{for(let i=0;i<lines.length;i++){if(i){v.hint(lines[i]);G.tone([392,349,330,294][i%4],.16,'triangle',.06)}by&&by(i,v);await beat(window.LakeQuick?60:1500+lines[i].length*115);alive(id)}}finally{await v.close()}alive(id)};
/* 獻給石佛的花：先三朵，旁邊再慢慢長出一排小的 */
const offer=()=>{const b=P.佛,f=scene.getObjectByName('慈雲石佛')||null,q=[X.x,X.z],d=[b[0]-q[0],b[1]-q[1]],n=hypot(...d)||1,u=[d[0]/n,d[1]/n],r=[-u[1],u[0]],o=[q[0]+u[0]*1.7,q[1]+u[1]*1.7],pt=(a,k)=>[o[0]+r[0]*a+u[0]*k,o[1]+r[1]*a+u[1]*k];[0,1,2].forEach(i=>{const p=pt((i-1)*.66,0);extra(flower(i,.92),p[0],undefined,p[1])});for(let i=0;i<11;i++){const p=pt((i-5)*.34,.55+.12*sin(i*2.1)),m=extra(flower([2,0,1][i%3],.40),p[0],undefined,p[1]);const s=m.scale.x,t0=performance.now()+900+i*160;m.scale.setScalar(.001);const g=()=>{const k=min(1,max(0,(performance.now()-t0)/900));m.scale.setScalar(max(.001,s*(1-(1-k)**3)));if(k<1&&m.parent)requestAnimationFrame(g)};g()}};
const SIDE=[
{id:'cl_s01',name:'霧裡的晨鐘',who:'撞鐘和尚',gift:'晨鐘擺飾',async run(id){await talk(id,['撞鐘和尚｜施主，小聲一點。','撞鐘和尚｜今天的晨鐘……貧僧睡過頭了。','撞鐘和尚｜鐘沒有響，霧就不會散，大家都找不到路。','撞鐘和尚｜偏偏鐘槌又不見了。先拿這根木頭敲。','撞鐘和尚｜你幫我補敲一下。千萬不要說出去。']);must(await SG.bell(id,kid));await talk(id,[act('小盞','hop',1.2),K+'和尚睡過頭囉——！！','（整座山都聽到了。比鐘還大聲。）','撞鐘和尚｜……','你｜他不知道那是秘密。','撞鐘和尚｜阿彌陀佛。這孩子的聲音，比鐘還好用。','撞鐘和尚｜小施主，明天早上，你來叫貧僧起床好不好？',K+'好！我每天都很早起！我可以很早很早來！','撞鐘和尚｜……不用太早。'])}},
{id:'cl_s02',name:'安靜一分鐘',who:'行腳僧',gift:'稱號「心靜」',async run(id){await talk(id,['行腳僧｜坐下來，什麼都不要做。一分鐘就好。','行腳僧｜聽起來很簡單，其實很難。','行腳僧｜上一個坐滿一分鐘的，是一隻烏龜。',K+'我可以在旁邊陪嗎？我會很安靜！','行腳僧｜……這樣就更難了。']);if((S.part.sit||0)<1){must(await SG.still(id,kid,window.LakeQuick?4:60));S.part.sit=1;save();await talk(id,['行腳僧｜難得，你真的坐住了。','行腳僧｜旁邊這位，一分鐘說了十三句話。',K+'十四句！有一句我說很小聲。','行腳僧｜手安靜了，換耳朵。閉上眼睛，數風鈴響了幾聲。'])}if(S.part.sit<2){must(await SG.listen(id,kid));S.part.sit=2;save();await talk(id,['行腳僧｜耳朵也安靜了。最後一炷，跟著呼吸就好。',K+'呼吸我會！我每天都在呼吸！'])}try{must(await SG.breath(id,kid));kid.G.userData.sleep=1;await quote(id,['你可以決定吸氣的時間，','也可以決定吐氣的時間。','','你也可以決定，','什麼事情都可以很大，','也可以讓它沒什麼大不了。'],['但不要停止呼吸。','那就真的出事了。']);S.part.sit=0;save();await talk(id,['（小盞靠在你旁邊，睡著了。）','（過了一會兒，他自己醒過來。）',()=>{kid.G.userData.sleep=0;kid.G.userData.hop=.8}])}finally{kid&&(kid.G.userData.sleep=0)}await talk(id,[K+'我剛剛有很安靜嗎？','行腳僧｜有。你睡著的時候，非常安靜。','行腳僧｜（笑）我走了三十年，都沒有人跟我說這麼多話。','行腳僧｜小盞，下次你來，不用安靜。'])}},
{id:'cl_s03',name:'一壺三味',who:'茶婆婆',gift:'雲霧茶譜',async run(id){const pb0=cast.byName('茶婆婆');try{H.goal=[59,-62.8];if(!S.part.tea){await talk(id,['茶婆婆｜會泡茶嗎？看水泡就對了。','茶婆婆｜水泡小，水就溫柔。水泡大，水就有脾氣。','茶婆婆｜三種茶，三種脾氣。走，去亭子裡，我教你。']);const pb=cast.byName('茶婆婆');await fade(()=>{[pb.x,pb.z]=spot(61.2,-64.6);pb.y=undefined;pb.face=atan2(59-pb.x,-65.8-pb.z)},350);await press(id,'開始泡茶',[59,-63],3.6);must(await SG.tea(id));S.part.tea=.5;save()}else{const pb=cast.byName('茶婆婆');[pb.x,pb.z]=spot(61.2,-64.6);pb.face=atan2(59-pb.x,-65.8-pb.z);H.goalText='去茶亭，茶婆婆在等你';await reach(id,[59,-63],4)}if(S.part.tea<1){await talk(id,['茶婆婆｜茶煮好了，還要會倒。','茶婆婆｜三杯要一樣濃，客人才不會吵架。']);must(await SG.pour(id,kid));S.part.tea=1;save()}await talk(id,['茶婆婆｜不錯。來，考你一題。','茶婆婆｜這三杯裡面，有一杯是小盞泡的。']);must(await SG.guess(id,kid));await talk(id,['你｜這杯有魚的味道。',K+'我加了湖水！還有松葉！還有愛！','茶婆婆｜我喝了一輩子的茶，第一次有人把茶泡出魚鱗。','（茶婆婆把那杯拿起來，全部喝完了。）','茶婆婆｜……有一種味道，我泡不出來。',K+'是魚嗎？','茶婆婆｜是你剛剛說的第三樣。明天開始，我教你。']);S.part.tea=0}finally{if(pb0&&hypot(pb0.x-pb0.home[0],pb0.z-pb0.home[1])>2){const h=()=>{[pb0.x,pb0.z]=pb0.home};if(id===run)await fade(h,350);else h()}}}},
{id:'cl_s04',name:'每一片都有名字',who:'梅花仙',gift:'梅花髮飾',async run(id){await talk(id,['梅花仙｜花瓣掉到地上，就會變成白蝴蝶飛走。','梅花仙｜每年都這樣。我已經習慣了。',K+'飛走了，會回來嗎？','梅花仙｜……不會。',K+'那我們把它們接住！我幫它們取名字！','梅花仙｜取名字做什麼？',K+'有名字，才叫得回來啊！']);must(await SG.petals(id,kid));await talk(id,[K+'這是阿粉，這是小紅，這是阿粉二號，這是真的最後一名……','梅花仙｜你每一片都記得？',K+'記得啊。它們又不一樣。','（梅花仙看著那一布的花瓣，很久沒有說話。）','梅花仙｜我當大姊當了幾百年，都是我在記別人的名字。','梅花仙｜小盞。你也幫我取一個，好不好？',K+'阿落！因為你的花瓣一直落！','梅花仙｜（笑）……好。以後你叫阿落，我就回頭。'])}},
{id:'cl_s05',name:'一株漂來的蘭',who:'蘭花仙',gift:'蘭花盆栽',async run(id){lanHome();await talk(id,['蘭花仙｜噓！有一株小蘭花漂來了，它很怕生，躲起來了！','蘭花仙｜小——蘭——花——！！你在哪裡——！！','你｜你這樣喊，它更不敢出來。','蘭花仙｜有道理！那我小聲一點。','蘭花仙｜小！蘭！花！','你｜……我用聞的好了。']);const b=P.蘭,R=rng(S.seed+S.main+99),spots=[[-7,5],[6,-6],[-12,-6],[9,8],[-3,13],[13,-1],[-5,-9]].map(p=>spot(b[0]+p[0],b[1]+p[1]));let i=floor(R()*7),tame=null;const st0=min(4,S.part.lan5||0);
 for(let k=st0;k<5;k++){const p=spots[(i+k*3)%7],nx=spots[(i+(k+1)*3)%7],m=extra(CLUE.babyLan(scene),p[0],undefined,p[1]);m.visible=false;H.scent=p;H.goalText='跟著香氣找小蘭花（'+k+' / 5）';try{const w=setInterval(()=>{if(id!==run)return clearInterval(w);m.visible=hypot(X.x-p[0],X.z-p[1])<3},150);await press(id,'找到了！',p,2.2);clearInterval(w);m.visible=true;H.scent=null;if(k===4)tame=m;say(['它探頭看了你一眼，又飛走了！','它打了一個噴嚏，飛歪了！','又飛走了！飛一飛還回頭看你。','又飛走了！這次飛得很慢。','它不飛了。'][k],2600);G.tone([660,784,880,988,1175][k],.4,'triangle',.09);if(k<4)await lanDash(id,m,nx,k===3?1.7:1.05)}finally{H.scent=H.goalText=null;if(m!==tame)m.parent?.remove(m)}S.part.lan5=k+1;save()}S.part.lan5=0;
 await talk(id,[K+'我也有幫忙聞！全部都是茶的味道！','蘭花仙｜那是你自己的味道。',K+'喔。','蘭花仙｜我也有聞！全部都是蘭花的味道！','你｜那是你自己的味道。','蘭花仙｜喔。']);if(tame&&kid)await lanFly(id,tame);await talk(id,['（小蘭花繞著小盞飛了兩圈，停在他腳邊。）','蘭花仙｜欸？它怎麼不怕你？',K+'因為它一個人，我也常常一個人啊。','蘭花仙｜……那你們現在有兩個人了。再加我，三個！'])}},
{id:'cl_s06',name:'雛菊花環',who:'菊花仙',gift:'雛菊花環',async run(id){await talk(id,[act('菊花仙','shy',20),'菊花仙｜請、請問……可以陪我編花環嗎……','菊花仙｜平常都是二姊陪我。可是她編到一半，就會開始吃點心。','菊花仙｜小盞幫忙轉花圈，你來插花……','菊花仙｜要插在空的地方……壓到別的花，花會瞪人。','你｜會瞪人？','菊花仙｜很、很兇喔……']);must(await SG.wreath(id,kid));await talk(id,['菊花仙｜好漂亮……咦？怎麼多了一頂？',K+'給石頭的。他沒有頭髮。',act('菊花仙','laugh',3),'（菊花仙笑出聲，又趕快用花遮住臉。）','菊花仙｜石頭戴起來……一定很好看。',K+'你也覺得吧！','菊花仙｜我、我可以跟石頭做朋友嗎？','菊花仙｜他不會突然大聲說話。我覺得……很安心。',K+'可以啊！他最會聽人講話了！',K+'走，我們去看他戴起來的樣子！']);S.side.cl_s06=1;if(stoneN&&stoneN.G.parent)stoneCrown(stoneN);setTimeout(()=>zoneId==='cloudlake'&&say('石頭戴上花環了！去看看他',3600),4300)}},
{id:'cl_s07',name:'會笑的竹子',who:'吹笛人',gift:'青竹笛',async run(id){await talk(id,['吹笛人｜我在這裡練了三年的笛子。','吹笛人｜最近怪怪的。我一吹錯，旁邊就有人笑。','吹笛人｜可是這裡只有竹子。','（竹仙站在他後面，站得好直，假裝自己是竹子。）','你｜……對，只有竹子。','吹笛人｜你也來試試。聽竹葉的聲音，風大就多吹一點，風小了就換口氣。']);{const d=cast.byName('吹笛人'),h=d&&[d.x,d.z,d.face];try{await fade(()=>{if(d){[d.x,d.z]=spot(44.4,12.3);d.face=atan2(46.5-d.x,10-d.z)}const m=snap(47.2,10.2);X.put(m[0],m[1],44,10);if(kid){kid.follow=false;[kid.x,kid.z]=spot(44.6,7.9);kid.face=atan2(46.5-kid.x,10-kid.z)}},350);must(await SG.bambooBreath(id,{outro:[[0,1,2],[2,3,2,1],[0,1,2,3],[3,2,1,2,0],[0,2,1,3,2],[3,2,1,0,1,2,0]],zhu:cast.byName('竹仙')}))}finally{if(d)[d.x,d.z,d.face]=h;if(kid)kid.follow=true}if(d){const m=snap(d.x+2.2,d.z+1.2);await fade(()=>X.put(m[0],m[1],d.x,d.z),300)}}await talk(id,['吹笛人｜奇怪，剛剛是誰在笑？','（竹仙摀著嘴巴，肩膀一直抖。）',K+'我唱歌也可以！嗯～嗯嗯～','吹笛人｜慢了半拍。','（小盞低下頭。）','吹笛人｜等一下，你再唱一次。……慢半拍，更好聽。','吹笛人｜我練了三年都覺得少一個東西。原來是少一個人。'])}},
{id:'cl_s08',name:'擺渡',who:'船家',gift:'荷花盆栽',async run(id){const g=put('goat',P.渡[0]+1.2,P.渡[1]+3.4,{name:'山羊'});try{await talk(id,['船家｜我腰閃到了。你幫我送個客人到對岸好不好？','船家｜他付過錢了，票在他嘴裡。','山羊｜咩。','船家｜水上有燈，兩盞一對。從中間划過去，就會到對岸的沙灘。','船家｜可是他坐船不乖，看到什麼就往哪邊靠，船會歪。','船家｜他往左，你就往右拉。他往右，你就往左拉。']);g.G.visible=false;const v=must(await SG.ferry(id,kid));await talk(id,[v==='clean'?'船家｜一片荷葉都沒有碰到！山羊說要給你小費。':'船家｜有到就好。荷葉會長回來的。',v==='clean'?'（小費是咬了一半的船票。）':'（山羊下船的時候，嘴邊還有一片荷葉。）',H.lit>=7?'船家｜水燈亮了一整排，從這邊看，像一條路。':H.lit>=4?'船家｜水燈亮了一半。剛剛好看得到路。':'船家｜水燈大部分沒有亮。沒關係，山羊眼睛好。','你｜他過湖要做什麼？','船家｜吃草。他說，對岸的草比較綠。','你｜……有比較綠嗎？','船家｜一樣綠。','（對岸傳來一聲：咩——）','船家｜他現在說，我們這邊的比較綠。',K+'我在岸上一直揮手！你有看到我嗎！','船家｜看到了看到了。小盞，下次換你當船長。',...(S.shadow?[K+'真的嗎！我要開到對岸去！','船家｜先從綁在岸邊的開始。']:[K+'可是我出去，會嚇到對岸的人。','（船家想了一下，把船綁在岸邊。）','船家｜那你坐在這裡當。船沒有動，也是船長。']),'船家｜這盆荷花送你。它自己漂到我船上來，趕都趕不走。'])}finally{remove(g)}}},
{id:'cl_s09',name:'石佛前獻花',who:'香客',gift:'石佛平安符',async run(id){await talk(id,['香客｜我走了三天，來拜這尊石佛。','香客｜走到一半，我就忘記要求什麼了。','香客｜又走了一天半，還是沒想起來。','香客｜先採三種花獻上吧。梅花、蘭花、雛菊，各一種。','香客｜說不定看到祂，我就想起來了。',K+'梅花在梅樹下，雛菊在菊花姊姊那邊，蘭花在蘭花谷！我都知道！']);const b=P.佛;H.goalText='採三種花獻給石佛：梅花、雛菊、蘭花，各一種';await gather(id,[[-19.6,49.6],[52.8,-25.4],[25.8,46.8]],['折一枝梅花','摘一株蘭花','摘一把雛菊'],i=>flower(i));H.goalText='把花放在石佛腳邊';await press(id,'獻花，雙手合十',P.佛,4.2);H.goalText=null;G.bell(260,.1);offer();await talk(id,['（梅花、蘭花、雛菊，並排放在石佛腳邊。）','（青苔上，慢慢開出一排小小的梅花、蘭花、雛菊。）','香客｜啊！我想起來了！','香客｜我不是來求的。我是來說謝謝的。','香客｜去年我求祂讓我媽媽好起來。她好了，還催我快點來。',K+'石佛，我也要許願。',K+'……不說出來好了，怕不靈。',K+'我希望大家明天都還在。','你｜你說出來了。',K+'啊。','香客｜沒關係，祂耳朵那麼大，聽到就算數。'])}},
{id:'cl_s10',name:'雲湖三寶・擬龍魚',who:'老漁翁',gift:'三寶魚拓',async run(id){if(!S.part.dragon){await talk(id,['老漁翁｜湖裡有怪物。我三條船都翻了。','船家（遠遠的）｜那是你自己站起來的——！','老漁翁｜……總之，有怪物。',K+'那不是怪物！那是我第三個朋友！',K+'只是他也不太理我。','老漁翁｜你先去岸邊看看痕跡，再決定要不要叫牠朋友。']);S.part.dragon=1;save()}
  if(S.part.dragon===1){/* 三樣痕跡：遠遠就看得出是什麼，走過去近看，每一樣都講清楚（主委 12/26「完全看不出來」） */const y=p=>X.zone.ground(...p),A=[26.7,32.8],B=[12.2,34.2],C=[-2.2,27.4],bub=CLUE.bubbles(C,[-9,4]);extra(CLUE.scale(.15),A[0],undefined,A[1]);extra(CLUE.oar(-.1),B[0],undefined,B[1]);bub.userData.at=C;extra(bub,0,0,0);
   const L={大魚鱗:{at:A,go:()=>peekAt(id,[A[0],y(A)+.62,A[1]],1.0,[.30,.26,1],['一片魚鱗，金色的，插在地上。','比你的臉還大。','一片就這麼大……那整條魚有多大？'])},斷掉的槳:{at:B,go:()=>peekAt(id,[B[0],y(B)+.60,B[1]],1.2,[-.25,.30,1],['一支木槳，被咬掉一大口。','缺口的邊邊，是一排整整齊齊的牙齒印。','旁邊刻著：「船家的。第三支。」'])},冒不停的泡泡:{at:DOCK,go:()=>peekAt(id,[C[0],.62,C[1]-1.1],2.3,[.12,.62,1],['水面一直冒泡泡，一顆有臉盆那麼大。','泡泡排成一排，一路排到湖中間。','底下……有一個好長的影子，慢慢游過去了。'],i=>i===2&&bub.userData.swim())}},N=Object.keys(L);S.part.clue=S.part.clue||[];
   while(N.some(k=>!S.part.clue.includes(k))){const left=N.filter(k=>!S.part.clue.includes(k));H.goalText='看看怪物留下的痕跡（'+(3-left.length)+' / 3）';H.goal=()=>L[left.slice().sort((a,b)=>hypot(L[a].at[0]-X.x,L[a].at[1]-X.z)-hypot(L[b].at[0]-X.x,L[b].at[1]-X.z))[0]].at;const k=await new Promise((res,rej)=>{const ps=left.map(k=>addPoint({label:'看看'+k,at:L[k].at,r:2.8,run:id,mark:1,fn:()=>{ps.forEach(drop);res(k)},kill:()=>{ps.forEach(drop);rej(ABORT)}}))});await L[k].go();S.part.clue.push(k);save();G.tone(660+S.part.clue.length*80,.25,'triangle',.08)}S.part.clue=null;H.goalText='回去跟老漁翁說';H.goal=()=>{const f=cast.byName('老漁翁');return [f.x,f.z]};await reach(id,H.goal,3.8);H.goal=H.goalText=null;await talk(id,['（比臉還大的魚鱗、咬斷的槳、一路冒到湖中間的泡泡。）','老漁翁｜看到了吧。牠什麼餌都不吃。',K+'他可能口渴！','（小盞拿出他泡最失敗的那壺茶。）','（湖心，冒了一個很大的泡。）','老漁翁｜……牠聞到了。我這輩子沒見過這種餌。']);S.part.dragon=2;save()}
  /* 去湖心以前：老漁翁拿出宣紙（主委 12/28 20:27） */if(S.part.dragon<3){H.goal=()=>{const f=cast.byName('老漁翁');return [f.x,f.z]};H.goalText='老漁翁好像在船上找東西';await reach(id,H.goal,3.8);H.goal=H.goalText=null;const f=cast.byName('老漁翁'),rl=new T.Group(),pm_=mat('#f6ead0',{roughness:.9});{const a=mesh(new T.CylinderGeometry(.075,.075,.92,20),pm_);a.rotation.z=PI/2;rl.add(a);for(const s of [-1,1]){const b=mesh(new T.CylinderGeometry(.03,.03,.10,12),mat('#7a2f22'));b.rotation.z=PI/2;b.position.x=s*.50;rl.add(b)}const t=mesh(new T.TorusGeometry(.08,.012,8,24),mat('#b8402c'));t.rotation.y=PI/2;rl.add(t)}
   const e=extra(rl,f.x,X.zone.ground(f.x,f.z)+.60,f.z);rl.userData.every=()=>{rl.position.x=f.x+sin(f.face)*.36;rl.position.z=f.z+cos(f.face)*.36;rl.rotation.y=f.face};try{await talk(id,['（老漁翁從船篷裡，抱出一捲好長好長的宣紙。）',K+'大師，你要畫畫嗎？','老漁翁｜不是畫。是魚拓。',act('老漁翁','hop',.8),'老漁翁｜等等牠跳起來，要讓牠往這張紙上靠！','老漁翁｜我要牠的魚拓，做紀念！','你｜……牠會願意嗎？','老漁翁｜所以要快。啪一下，就好了。',K+'他會不會癢？','老漁翁｜我上次說我看過擬龍魚，船家說那是我的倒影。','老漁翁｜這次，我要拿證據給他看。',K+'那我幫你喊「靠過來——」！'])}finally{e&&e.parent&&e.parent.remove(e);rl.parent&&rl.parent.remove(rl)}S.part.dragon=3;save()}
  await press(id,'上船，去湖心',P.灣,6);must(await SG.dragon(id,kid));await talk(id,['（擬龍魚躍出水面，整座湖被照成金色。）','（牠往宣紙上一靠，留下一張魚拓，然後放慢，停在岸邊。）','老漁翁｜有了！有了！連鬍子都印到了！','（尾巴一甩，潑了小盞一身水。）',K+'……',K+'他理我了！！','老漁翁｜我釣了六十年，牠一次都沒有理我。','老漁翁｜原來牠不是不想理人。是沒有人先跟牠打招呼。','老漁翁｜小盞啊，下次釣魚，你坐我旁邊。']);if(!S.got.some(g=>g.name==='擬龍魚圖鑑'))S.got.push({name:'擬龍魚圖鑑',from:'傳說魚'});save()}},
{id:'cl_s11',name:'水上飄',who:'老漁翁',gift:'稱號「水上飄」',async run(id){const old=()=>cast.byName('老漁翁');if(!S.part.fly){await talk(id,['老漁翁｜年輕人，我看你骨頭不錯。想不想學輕功？','你｜你會輕功？','老漁翁｜我？（笑）天下第一。','老漁翁｜塔左邊那座小島，看到沒有？我早上飛過去，中午飛回來，鞋子都沒濕。',act('小盞','hop',1.4),K+'大師！飛給我看！飛給我看！','老漁翁｜……今天風太大。',K+'沒有風啊。','（一片樹葉，直直地掉了下來。）','老漁翁｜今天魚太多，會踩到。',K+'那明天呢？','老漁翁｜明天風也很大。','你｜你怎麼知道明天的風？','老漁翁｜大師都知道。','你｜那你教我，總可以吧？','老漁翁｜（鬆一口氣）教你可以！很簡單！','老漁翁｜腳尖點一下水，然後……人就過去了。','你｜就這樣？','老漁翁｜就這樣。快碰到水的時候再點，太早沒有用。','老漁翁｜太晚的話，水會跑進鼻子，很酸。耳朵還會嗡嗡嗡，要跳三下才會好。',K+'大師怎麼這麼清楚？','老漁翁｜……聽說的。']);S.part.fly=1;S.part.ev=[];save()}
  if(S.part.fly===1){H.goal=DOCK;H.goalText='走到渡口最前面';await press(id,'水上飄！',DOCK,3);kid.follow=false;if(!await FLY.glide(id,kid,{from:[-2,30.4],to:[-12.6,-19.1],face:ISLE}))throw ABORT;S.part.fly=2;S.part.ev=[];save();say('老漁翁（遠遠的）：「他、他真的飛過去了？！」',3800)}
  if(S.part.fly===2&&!onIsle()){H.goal=DOCK;H.goalText='回渡口最前面，再飄去小島';await press(id,'水上飄！',DOCK,3);kid.follow=false;if(!await FLY.glide(id,kid,{from:[-2,30.4],to:[-12.6,-19.1],face:ISLE}))throw ABORT}
  if(S.part.fly===2){const off=setInterval(()=>{if(id!==run||S.part.fly!==2)return clearInterval(off);if(!H.cam&&!H.lock&&!onIsle()){clearInterval(off);quitSide('你離開小島了。想繼續，再去找老漁翁。')}},600)}
  kid.follow=false;const G3=['手印','葫蘆','花褲子'];
  const peek=(...a)=>peekAt(id,...a);
  if(S.part.fly===2){const ry=ISLE[2],y=isle.position.y;if(!S.part.ev.includes('石頭')){H.goal=[-11.4,-19.1];H.goalText='看看那塊大石頭';await press(id,'看看大石頭',[-11.4,-19.1],3.6);await peek([ISLE[0]+sin(ry)*.5,y+1.18,ISLE[1]+cos(ry)*.5],1.0,[sin(ry),.05,cos(ry)],['「天下第一輕功大師，到此一遊。」','字刻得好用力，連石頭都裂了一點。','好厲害……咦？旁邊好像怪怪的。']);S.part.ev.push('石頭');save()}
   const Q={手印:()=>peek([EVP.手印[0],1.15,EVP.手印[1]],1.12,[.05,1.6,1],['水邊有一排手印，一路往上爬。','……為什麼是手印？','旁邊拖著兩條長長的線。這是膝蓋。','最後，是一個「大」字。有人在這裡趴了很久。','中間那個小洞，是鼻子。']),
    葫蘆:()=>peek([EVP.葫蘆[0],EV.gourds.position.y+.45,EVP.葫蘆[1]],.72,[.35,.22,1],['兩個大葫蘆，用繩子綁在一起。','繩子中間，剛剛好可以套一個人。','有一個破了一個洞。','另一個上面有牙齒印，咬得好緊。少了兩顆牙。']),
    花褲子:()=>peek([EVP.花褲子[0],EV.pants.position.y+1.12,EVP.花褲子[1]],.78,[.12,.02,1],['竹竿上，晾著一條花褲子。','早就乾了。不知道晾了多久。','褲頭裡面縫了一行字：「老漁翁的。洗完記得收。」','……他沒有收。'])};
   while(G3.some(k=>!S.part.ev.includes(k))){const left=G3.filter(k=>!S.part.ev.includes(k));H.goalText='到處看看（'+(3-left.length)+' / 3）';H.goal=EVP[left[0]];const k=await new Promise((res,rej)=>{const ps=left.map(k=>addPoint({label:'看看'+k,at:EVP[k],r:2.6,run:id,mark:1,fn:()=>{ps.forEach(drop);res(k)},kill:()=>{ps.forEach(drop);rej(ABORT)}}))});await Q[k]();S.part.ev.push(k);save();evShow();say(k==='手印'?'你把手印的樣子記下來了。':'你把'+k+'帶走了。',2200)}
   H.goal=H.goalText=null;await talk(id,['你｜鞋子都沒濕……？','（你抱著葫蘆，頂著花褲子，飛了回去。）']);S.part.fly=3;save()}
  /* ---------- 渡口：當面問他 ---------- */
  const f=old(),f0={x:f.x,z:f.z,y:f.y,face:f.face};let bob=null,fish=null;try{await fade(()=>{evShow();const p=snap(-1.7,34.8);X.put(p[0],p[1],-.5,30.4);kid.follow=false;kid.G.visible=true;[kid.x,kid.z]=[-.55,31.7];[f.x,f.z]=[-2.5,31.9];kid.y=f.y=undefined;kid.face=-PI*.5;f.face=PI*.5},700);
   await talk(id,['老漁翁｜……然後我就這樣，在雲上面翻了三圈！',act('小盞','hop',1.2),K+'哇——！！',()=>{faceMe(f);faceMe(kid);f.G.userData.shy=2.4},'（他看到你，整個人僵住了。）','老漁翁｜你、你這麼快就回來了？','你｜大師，我有幾個問題。','老漁翁｜今天風太大，聽不清楚。','你｜沒有風。']);
   const grill=async(claim,opts,good,bad)=>{for(let first=1;;first=0){const a=await ask(id,'老漁翁',first?claim:'還、還有問題嗎？',opts);const v=opts[a];if(good[v]){await talk(id,good[v]);return v}await talk(id,bad[v])}};
   const sweat=act('老漁翁','shy',2.2),no=act('老漁翁','nope',1.6);
   await grill('我當然是飛過去的！從天上「咻——」！直接站在石頭上！',['拿出葫蘆','說出手印的事','拿出花褲子'],{說出手印的事:['你｜那岸邊，為什麼有一排手印？',sweat,'老漁翁｜……我倒立。','你｜還有膝蓋印。','老漁翁｜倒立累了，休息一下。','你｜最後，還有一個「大」字。','老漁翁｜我在練字！',K+'用身體練字！大師好厲害！','老漁翁｜（小聲）謝謝你，孩子。']},{拿出葫蘆:['你｜那這兩個葫蘆……',no,'老漁翁｜裝酒的！大師都喝酒！','你｜這個破了。','老漁翁｜所以我沒酒喝啊！'],拿出花褲子:['你｜那這條褲子……',no,'老漁翁｜站石頭上誰會脫褲子！……不是，我是說，跟褲子沒關係！']});
   await grill('而且我一滴水都沒有碰到！全身乾乾的！',['拿出花褲子','拿出葫蘆'],{拿出花褲子:['你｜那這條晾在島上的花褲子呢？',no,'老漁翁｜不是我的！誰會穿這麼花的褲子！','你｜裡面縫了「老漁翁的」。','老漁翁｜同名同姓！','你｜「洗完記得收」。',sweat,'老漁翁｜……','老漁翁｜我就說，我好像忘了什麼。',K+'大師，那你那天是怎麼回家的？','（沒有人說話。）','老漁翁｜……我們不要聊這個。']},{拿出葫蘆:['你｜那這兩個葫蘆……','老漁翁｜葫蘆本來就是乾的！','你｜裡面倒出來一條魚。','老漁翁｜……牠自己進去的！']});
   const v=await grill('好，褲子是我的！可是我沒有下水！我、我最怕水了！',['拿出葫蘆','盯著他看，不說話'],{拿出葫蘆:['你｜兩個葫蘆中間，剛剛好套一個人。',sweat,'老漁翁｜……巧合。','你｜上面有牙齒印，少了兩顆。',K+'大師也少兩顆耶！','（老漁翁馬上把嘴巴閉起來。）'],'盯著他看，不說話':['（你盯著他。）','（小盞也盯著他。）',()=>{fish=F.make('dragonfish');scene.add(fish);fish.scale.setScalar(.52);fish.rotation.set(0,-.66,0);/* 渡口最前面的水裡，從小盞旁邊探出來，直的橫的畫面都看得到（以前在畫面外面） */fish.position.set(.34,FLY.W0,28.1);/* 脖子彎彎的探出來，頭會左右看、上下點 */let q=0,l=performance.now();const pk=window.LakeGold.peek(),u=()=>{if(!fish)return;const n=performance.now(),d=min(.06,(n-l)/1000);l=n;q=min(1,q+d*1.5);pk.step(d,q*q*(3-2*q));fish.userData.swim&&fish.userData.swim(n/1000,pk);requestAnimationFrame(u)};u();PL.ear&&PL.ear();PL.hiss(.4,700,.08)},'（擬龍魚從水裡探出頭，也盯著他。）',sweat]},{});
   await talk(id,['（老漁翁的汗滴到湖裡。咚。咚。咚。）',act('老漁翁','hop',1.8),'老漁翁｜……好啦！！！我游過去的啦！！！','老漁翁｜我跟大家吹牛說我會飛！話都說出去了，不去不行啊！','老漁翁｜我就半夜抱著葫蘆，偷偷游！','老漁翁｜游到一半，葫蘆破了！！','老漁翁｜我喝了半座湖的水！差一點就長眠在湖底了！！',K+'那石頭上的字呢？','老漁翁｜我爬上去趴了一整天！命都快沒了，不刻個字，太對不起自己了！',K+'那個字好漂亮喔。','老漁翁｜……謝謝。','你｜那你教我的輕功呢？',act('老漁翁','hop',1.8),'老漁翁｜我亂講的啊！！！什麼腳尖點一下水！！','老漁翁｜我想說你掉下去一次，就不會再問了！','老漁翁｜誰知道你真的會飛啊！！！！','老漁翁｜你的腳就這樣，點一下，就過去了！又點一下！又過去了！！',act('老漁翁','nope',2.4),'老漁翁｜這到底是什麼世界！！！','（湖面好安靜。）',K+'所以……大師是你？','（老漁翁想了三秒，把衣服拉一拉。）',act('老漁翁','bow',2.4),'（然後，對你鞠了一個躬。）','老漁翁｜大師。教我。']);
   const e=await ask(id,'老漁翁','大師！現在就教！',['今天風太大。','今天魚太多，會踩到。']);await talk(id,[act('老漁翁','hop',1.6),e?'老漁翁｜那是我的話！！！':'老漁翁｜沒有風啊！！！',act('小盞','laugh',2),'（小盞笑到站不穩。）']);
   H.lock=true;const a=[kid.x,kid.z],y0=X.zone.ground(...a),b=[1.75,32.0];kid.face=PI*.4;G.tone(330,.35,'sine',.1);let q=0,last=performance.now();while(q<1){alive(id);const n=performance.now();q=min(1,q+min(60,n-last)/820);last=n;kid.x=a[0]+(b[0]-a[0])*q;kid.z=a[1]+(b[1]-a[1])*q;kid.y=y0+(FLY.W0-.3-y0)*q+1.1*sin(q*PI);await wait(16)}FLY.splash(b[0],b[1],1);kid.y=FLY.W0-1.8;await wait(600);FLY.bubbles(9);await wait(1200);alive(id);bob=setInterval(()=>{kid.y=FLY.W0-.40+.035*sin(performance.now()/420);faceMe(kid)},16);X.look(atan2(b[0]-X.x,X.z-b[1])-.45,-.16);await wait(450);
   await talk(id,['小盞（在水裡）｜沒事！這個我最會了！水裡沉！',act('老漁翁','laugh',4),'老漁翁｜……這招我也會。','（老漁翁笑得好大聲。以後，他不用再說風很大了。）'])}finally{clearInterval(bob);if(fish){scene.remove(fish);fish.userData.dispose?.();fish=null}for(const k of ['nope','shy','hop','bow'])f.G.userData[k]=0;Object.assign(f,f0);kid.y=undefined;const p=spot(X.x+1.6,X.z-.6,4);if(p)[kid.x,kid.z]=p;kid.follow=true}S.part.fly=0;S.part.ev=null;save()}},
/* 釣到雲湖的傳說魚（水墨龍鯉、霽月雲鰩），老漁翁頭上才有驚嘆號：他拿江山竿跟你換（主委 12/26 19:20）。可以不換；魚在最後一刻才交出去，中途離開不會不見 */
{id:'cl_s12',name:'就差這一條',who:'老漁翁',gift:'江山竿',async run(id){const Y=WILD(),all=Y&&Y.legends()||[],L=all.filter((o,i)=>all.findIndex(p=>p.f===o.f)===i),n=cast.byName('老漁翁');if(!L.length||!n)throw ABORT;
 await talk(id,[act('老漁翁','hop',1.5),'（老漁翁盯著你的背包，眼睛都沒有眨。）','老漁翁｜那、那條是……'+L[0].f.n+'？！','老漁翁｜湖裡的魚，我每一種都釣過。就差這一條。',K+'你不是跟大家說，全部都釣過了嗎？','老漁翁｜……差一條，也算全部。','老漁翁｜你把牠讓給我，好不好？我拿我的寶貝江山竿跟你換！']);
 const a=await ask(id,'老漁翁','跟我換，好不好？',[...L.map(o=>'好，'+o.f.n+'給你'),'我再想想']);if(a>=L.length){await talk(id,['老漁翁｜不急、不急。','（他又偷看了一眼你的背包。）']);throw ABORT}
 const o=L[a],g=new T.Group();try{const m=await Y.model(T,o.f),q=new T.Mesh(m.geometry,m.material);q.castShadow=true;q.scale.setScalar(o.f.top?.78:.96);if(o.f.top)q.rotation.x=.75;g.add(q)}catch{}alive(id);{const s=sin(n.face),c=cos(n.face);extra(g,n.x+s*.40,X.zone.ground(n.x,n.z)+.62,n.z+c*.40);g.rotation.y=n.face;let u=0;g.userData.every=dt=>{u+=dt;const s=sin(n.face),c=cos(n.face);g.position.x=n.x+s*.40;g.position.z=n.z+c*.40;g.rotation.y=n.face+.05*sin(u*3.1);g.rotation.z=.05*sin(u*4.3)}}G.tone(523,.3,'triangle',.09);G.tone(784,.5,'triangle',.08,.12);
 await talk(id,['（他兩隻手抱著'+o.f.n+'，一動也不動。）','老漁翁｜……六十年。我等了六十年。',K+'你哭了？','老漁翁｜水。這是魚身上的水。',K+'你要把牠吃掉嗎？！','老漁翁｜吃什麼吃！抱一下就好，等一下就放牠回家。','老漁翁｜來，江山竿給你。湖裡最大的那條，只有它拉得動。','老漁翁｜我拉過一次，腰痛了三個月。']);await fade(()=>{g.visible=false},260);alive(id);Y.giveLeg(o)}}];
/* ---------- running it ---------- */
/* 主遊戲頭上有沒有戴「櫻枝鹿角」（望月丘陵《櫻花下等你》的獎勵）：背包 mz.bag 的頭飾格。shiming71 是它以前的代號 */
const wearAntler=()=>{try{return ['cap61_antler','shiming71'].includes(JSON.parse(localStorage.getItem('mz.bag')||'{}').acc?.head)}catch{return false}};
/* 任務簿獨立佔用操作權，主線等待和自動接觸都會暫停；關閉時保留劇情自己的鎖。 */
const journal=$('lkBook');let locked=false;
const H=window.LakeHook={get paused(){return !$('lkGame').hidden},get lock(){return locked||!journal.hidden},set lock(v){locked=v},owns:z=>ZONES.includes(z),frame,view:null};
/* 測試版直接當作戴著，不然測不了水上飄；正式版只看玩家頭上有沒有戴 */
/* 測試站＝前面有別的字的網址（audio-fix-、lake-next-…）；正式站是 mazu-temple. 開頭 */const TESTING=/[a-z0-9]-mazu-temple\.|127\.0\.0\.1|localhost/.test(location.hostname),antlerOn=()=>wearAntler()||TESTING&&S.antler!==0;
const ENV={antler:antlerOn,X,T,H,G,F,say,wait,alive,snap,extra,cast,addPoint,drop,ghost,isRun:i=>i===run,P,TOPY:17.2,fade,ABORT,talk,rng,S,save,faceMe,put,remove};SLED=window.LakeSled({X,T,G});FLU=window.LakeFlute({X,T,H,F,G,cast,say});PL=window.LakePlay(ENV);FLY=window.LakeFly({...ENV,say:(line,...args)=>{
 // 晚安後仍能自己水上飄，落水時改由老漁翁提醒。
 if(asleep()&&line.startsWith('小盞：'))line=antlerOn()?'老漁翁：「別急，看準水面上的圈圈再跳。」':'老漁翁：「戴上櫻枝鹿角再試試看。」';
 say(line,...args)
}},PL);SG=window.LakeSide(ENV,PL);BB=window.LakeBamboo(ENV,PL);MIX=window.LakeMix(ENV,PL);CLUE=window.LakeClue(ENV);TREAD=window.LakeTread(ENV);TWO=window.LakeTwo({...ENV,crown:g=>S.side.cl_s06&&stoneCrown({G:g})},PL);/* 片尾動畫 */FILM=window.LakeFilm({...ENV,PL,TREAD,onRoof,mapBoard,/* 片尾自己的一扇石門，不動到遊戲裡那一扇 */stoneDoor(){const old=door;stoneDoor();const d=door;door=old;return d},DOOR,WIDE});const LIFE=window.LakeLife({...ENV,kid:()=>kid,PL:()=>PL,ix:k=>MAIN.findIndex(m=>m.k===k),side:()=>sideOn});
/* 釣魚、抓蟲、挖東西在 lakewild/（自己掛在 LakeHook 上），這裡只問它蒐集到哪、村民知道什麼 */const WILD=()=>window.YunhuWild;
const mainAt=()=>{if(H.hunt&&!H.goal)return null;const m=MAIN[S.main];return m&&m.zone===zoneId?pos(H.goal||m.at):null};
/* 玩到一半離開：小盞的狀態全部還原。畫影子那一步他要留在塔下，不動 */
const kidBack=()=>{if(!kid||zoneId!=='cloudlake'||kid.gone||kid.lead||MAIN[S.main]?.k==='stroke')return;kid.follow=true;kid.y=undefined;kid.goal=null;kid.G.visible=true;Object.assign(kid.G.userData,{sad:0,moving:false,speak:0,cover:0})};
let hopping=0,lastRun=Promise.resolve();const runStep=(script,after)=>lastRun=runStep_(script,after);
async function runStep_(script,after){const id=++run;busy=true;H.lock=false;try{await script(id);alive(id);await after();busy=false;return true}catch(e){if(e!==ABORT&&id===run)console.error('雲湖任務',e);if(e!==ABORT)H.lastError=String(e&&e.stack||e)}finally{if(id===run){busy=false;H.lock=false;H.view=null;H.goal=H.goalText=null;H.carry=false;H.nojump=0;H.slow=1;points.filter(p=>p.run===id).forEach(p=>{p.kill=null;drop(p)});$('lkCard').innerHTML='';$('lkSketch')?.remove();kidBack()}}return false}
let sideOn=null,cool=0;
let rest=null; // 玩家自己離開小遊戲：走遠或按「繼續」才重新開始，不會一直被拉回去
const startMain=()=>{let m=MAIN[S.main];if(!m||m.zone!==zoneId||busy||sideOn)return;
 prepareNight();m=MAIN[S.main];
 if(rest){if(hypot(X.x-rest[0],X.z-rest[1])<7)return;rest=null}const n=S.main,startedIn=scene;clearExtras();runStep(id=>m.run(id),async()=>{
  if(m.k==='dawn'){
   const token=run;
   await fade(()=>{alive(token);S.main=n+1;save();kid.gone=false;kid.follow=true;kid.G.visible=true;bringKid()});
   alive(token)
  }else{S.main=n+1;save()}
  const x=MAIN[S.main];if(!x)say('雲湖的大任務全部完成了！',5000);else if(m.k!=='last'&&x.q!==m.q&&x.k!=='film')say('大任務完成！　下一個：'+['','小盞的三個遊戲','梅蘭菊無竹','爺爺去哪了'][x.q],4600)}).then(ok=>{
  // 同一分頁從小鎮重進時，舊場景的等待剛被中止，不能把新場景誤設為暫停。
  if(scene!==startedIn)return;
  cool=ok?MAIN[S.main]?.k==='film'?0:.5:1.5;
  if(!ok&&zoneId===m.zone&&!sideOn&&!hopping)rest=[X.x,X.z]
 })};
/* 有作用的獎勵，拿到的時候說一聲（主委 12/28 22:57） */const PERK={'石佛平安符':'石佛平安符：放在身上，每天可以多挖 5 次寶','稱號「水上飄」':'回小鎮打開功德簿，換上「水上飄」，走路快 5%','稱號「心靜」':'回小鎮打開功德簿，換上「心靜」，抓蟲機率 +5%'};
/* 小鎮那邊名字前面掛的稱號（58 心靜、59 水上飄）。換上才有用（主委 12/28 23:42）。兩秒看一次就好 */{let n=0,at=-9e9;window.LakeTitle=()=>{const t=performance.now();if(t-at>2000){at=t;try{const b=JSON.parse(localStorage.getItem('mz.bag'));n=b&&!b.ttlOff&&b.lf&&b.lf.yht&&b.lf.yht[b.ttlX]?b.ttlX|0:0}catch(e){n=0}}return n}}
let sideN=0;const startSide=async q=>{if(S.side[q.id]||asleep())return;const my=++sideN;sideOn=q;abort();if(kid&&zoneId==='cloudlake'&&!kid.G.visible){kid.G.visible=true;kid.follow=true;bringKid()}clearExtras();const ok=await runStep(id=>q.run(id),async()=>{S.side[q.id]=1;give(q.gift,q.name);say('小任務完成　'+Object.keys(S.side).length+' / '+SIDE.length+'　・　'+q.gift,3800);{const t=PERK[q.gift];if(t)setTimeout(()=>{if(!busy)say(t,3600)},4000)}});if(my!==sideN)return ok;sideOn=null;clearExtras();if(kid&&zoneId==='cloudlake'){kid.follow=true;kid.y=undefined;kid.G.userData.sad=0}cool=.6;return ok};
/* 小任務在月洞門之後才開，那時候竹仙已經回來了。江山竿要先釣到傳說魚才換得到 */
const sideWait=q=>q.id==='cl_s12'&&!WILD()?.legends?.().length?'先釣到一條雲湖的傳說魚':'';
/* 站在湖中小島上（走路到不了的地方） */
const onIsle=()=>zoneId==='cloudlake'&&hypot(X.x+12,X.z+21)<10;
const quitSide=s=>{abort();sideOn=null;kidBack();{const b=cast.byName('茶婆婆');if(b&&b.home&&hypot(b.x-b.home[0],b.z-b.home[1])>2)[b.x,b.z]=b.home}clearExtras();cool=.5;say(s,3600)};
/* 換竿獨立開放。背包裡有傳說魚時，老漁翁仍能接擬龍魚或繼續水上飄。 */
const sideNext=who=>{
 const pending=SIDE.filter(q=>q.who===who&&!S.side[q.id]);
 return pending.find(q=>q.id==='cl_s11'&&(S.part.fly>2||S.part.fly===2&&antlerOn()))||pending[0];
};
const sideReady=q=>!S.side[q.id]&&!sideWait(q)&&(q.id==='cl_s12'||sideNext(q.who)===q);
const sideAction=q=>{
 const extra=q.id==='cl_s12'&&sideNext(q.who)!==q;
 return {extraTrade:extra,label:extra?'換江山竿':'跟'+q.who+'說話',go:()=>{
  if(!sideOn&&sideOpen()&&sideReady(q))startSide(q);
 }};
};
function abort(){if(ui.classList.contains('counting'))clearCount();H.hunt=0;FLU&&FLU.stop();run++;busy=false;H.lock=false;H.nojump=0;H.view=null;H.goal=H.goalText=null;H.carry=false;const ps=points;points=[];ps.forEach(p=>p.kill&&p.kill());$('lkTalk').hidden=true;H.talkCast=H.pair=H.face=H.lookAt=H.aim=H.quarry=H.pickP=null;document.body.classList.remove('lktalk','lkaim');$('lkCard').innerHTML='';$('lkSketch')?.remove();G.current?.end(false)}
/* 改名（主委 12/29 12:20「雲湖那條改叫擬龍魚」）：以前收到的圖鑑跟著換名字，不會變成兩本 */S.got.forEach(g=>{if(g.name==='龍魚圖鑑')g.name='擬龍魚圖鑑'});
/* 船家的獎勵是荷花盆栽（主委 12/26 19:20）；以前拿到斗笠或江山竿的換過來。江山竿要跟老漁翁換 */if(S.side.cl_s08&&!S.got.some(g=>g.name==='荷花盆栽')){S.got=S.got.filter(g=>g.name!=='漁翁斗笠'&&!(g.name==='江山竿'&&!S.side.cl_s12));S.got.push({name:'荷花盆栽',from:'擺渡',at:Date.now()});save();try{const k='yunhu.wild.v1',w=JSON.parse(localStorage.getItem(k)||'null');if(w&&w.rod&&!S.side.cl_s12){w.rod=0;localStorage.setItem(k,JSON.stringify(w))}}catch{}}
if(S.old){delete S.old;if(S.v===3&&S.main>=10)S.main++;S.v=4;/* v5（12/28）：四君子移到月洞門前面、第二天先做小任務。以前的步數照代號換；還沒做過四君子的，從梅花仙來求救開始 */{const O='hello friends find0 find paint0 paint duck0 duck sad gate dawn cups stele wheels lamp plates view1 view2 view3 top stroke end2 mei lan ju bamboo last film'.split(' '),k=O[S.main],ix=k=>MAIN.findIndex(m=>m.k===k);if(S.main===9){S.main=8;S.part={wow:S.part.wow,mo:S.part.mo}}/* 屏風改在這一步領，還沒領到的先回來領 */else if(S.main>8){const a=S.main>26?null:S.main<22?'ask':k;if(a){S.main=ix(a);S.shadow=0;S.part={wow:S.part.wow,mo:S.part.mo,...(a==='bamboo'?{zh:S.part.zh}:{})}}else S.main=S.main===27?ix('film'):MAIN.length}S.v=5}save()}
/* 小盞出門前要幫完的忙：全部的小任務，只有「就差這一條」不算 */const todo=()=>SIDE.filter(q=>q.id!=='cl_s12'&&!S.side[q.id]),nextHelp=()=>{let b=1e9,o=null;const l=todo(),two=l.filter(q=>q.id!=='cl_s11'||antlerOn());for(const q of two.length?two:l){const n=cast.byName(q.who),d=n?hypot(n.x-X.x,n.z-X.z):1e9;if(d<b){b=d;o=n}}return o};
prepareNight();
const sideOpen=()=>S.main>MAIN.findIndex(m=>m.k==='gate')&&!asleep();
/* ---------- 平常聊天、重玩 ---------- */
const TK=window.LakeTalk,SND=window.LakeSound;if(!window.YUNHU_EMBED&&S.mute)SND.toggle(false);
function chat(n){const m=MAIN[S.main],first=n.name==='墨先生'&&!S.part.mo&&S.main<=MAIN.findIndex(m=>m.k==='duck')&&!S.mo;const f=TK.say[n.name];if(!f)return;const L=f({main:S.main,q:m?m.q:4,shadow:!!S.shadow,back:S.main>MAIN.findIndex(m=>m.k==='last'),lost:S.main>MAIN.findIndex(m=>m.k==='miss')&&S.main<=MAIN.findIndex(m=>m.k==='top'),over:S.main>=MAIN.findIndex(m=>m.k==='film'),guard:S.part.stone==='洞',done:k=>!!S.side[k],kid:!!kid,first,next:(q=>q&&['bian','qianli','taiye','zhulin'].includes(q.zone)?q.zone:null)(m&&m.zone==='shuge'?MAIN[S.main+1]:m)});if(first){S.mo=1;save()}const id=run;H.lookAt=n;n.nw=!n.nw;talk(id,n.nw?L.concat(WILD()?.news?.(n.name)||[]):L).catch(e=>{if(e!==ABORT)console.error(e)}).finally(()=>H.lookAt=null)}
/* 爺爺畫的影子：畫好以後，到大任務二結束，都一直跟在小盞腳邊。橋上、碼頭邊沒有地可以躺，就淡掉 */
/* 讀紙條、看石門的時候，鏡頭要轉過去看那個東西 */
const gaze=async(id,x,y,z,lines)=>{H.lookAt={x,z,G:{parent:1,position:{y:y-.806},userData:{}}};try{await talk(id,lines)}finally{H.lookAt=null}};
/* 站太近看不到臉，慢慢退後半步 */
async function backOff(id,at,r=1.9){const d=hypot(X.x-at[0],X.z-at[1]);if(d>r-.15||d<.05)return;const ux=(X.x-at[0])/d,uz=(X.z-at[1])/d;for(let i=1;i<=9;i++){const q=d+(r-d)*i/9,x=at[0]+ux*q,z=at[1]+uz*q;if(!X.walk(x,z))break;const y=X.yaw,p=X.pitch;X.put(x,z,null,null,p);X.look(y,p);await wait(34);alive(id)}}
const AGAIN={cl_s01:id=>SG.bell(id,kid),cl_s02:id=>SG.still(id,kid,60),cl_s03:id=>SG.tea(id),cl_s04:id=>SG.petals(id,kid),cl_s06:id=>SG.wreath(id,kid,14),cl_s07:id=>SG.bambooBreath(id),cl_s08:id=>SG.ferry(id,kid),cl_s10:id=>SG.dragon(id,kid),cl_s11:id=>FLY.glide(id,kid)};
async function again(k){if(H.lock||busy&&sideOn||zoneId!=='cloudlake')return say('回到雲湖再玩');if(away())return say('小盞現在不在，等他回來再玩');abort();await runStep(async id=>{if(kid){kid.G.visible=true}must(await AGAIN[k](id))},async()=>{say(pick(['玩得真好！','小盞在旁邊用力拍手。','小盞：「再一次！再一次！」']))});cool=.6}
const pick=a=>a[floor(random()*a.length)];let still=0,lastX=0,lastZ=0;
/* ---------- every frame ---------- */
const v3=new T.Vector3();let hudT=0,trail=0;
const WK=window.LakeWake,wakes=dt=>{if(zoneId!=='taiye'){return}WK.attach(scene);
 const a=X.zone.steerBoat?.(X.x,X.z,X.yaw,dt)??X.yaw,fx=sin(a),fz=-cos(a);
 const list=[{id:'boat',x:X.x,z:X.z,fx,fz,size:1,life:4.4,spread:.42,bow:1.25}];if(H.ducks)for(const d of H.ducks)if(d.n.G.visible)list.push({id:d.n.G.uuid,x:d.n.x,z:d.n.z,size:.34,life:2.6,spread:.30,bow:.30});for(const o of scene.children)if(o.name==='鳧雛'&&o.visible&&!(H.ducks&&o!==scene.children.find(q=>q.name==='鳧雛')))list.push({id:o.uuid,x:o.position.x,z:o.position.z,size:.30,life:2.4,spread:.28,bow:.28});
 /* 槳：船在走的時候，左右輪流下水 */
 const b=WK.src.get('boat');if(b&&b.v>.6){oar-=dt;if(oar<0){oar=.62;side=-side;WK.ring(X.x+fx*1.9-fz*side*1.35,X.z+fz*1.9+fx*side*1.35,.10,1.05,1.9,.62);WK.ring(X.x+fx*1.9-fz*side*1.35,X.z+fz*1.9+fx*side*1.35,.04,.62,1.6,.5)}}else oar=.1;WK.frame(dt,list)};let oar=0,side=1;
function frame(t,dt){const st=L.state();if(st.zoneId!==zoneId||X.scene!==scene){abort();sideOn=null;zoneId=st.zoneId;scene=X.scene;document.body.classList.toggle('lk',ZONES.includes(zoneId));SND.zone(zoneId);if(!ZONES.includes(zoneId)){$('lkGoal').hidden=true;$('lkAct').innerHTML='';$('lkTags').innerHTML='';return}X.camera.layers.enable(1);if(S.up&&zoneId==='cloudlake'){S.up=0;save()}if(zoneId==='cloudlake'){enteredLake();window.LakeNav&&LakeNav.use(X.zone);/* 人不擋路：走到誰身上，誰就先隱藏（主委 12/26） */X.zone.body=null}stage(1);if(zoneId==='cloudlake'){LIFE.enter()}else{LIFE.leave()}guide.at=null;rest=null;cool=.8;enterAt=performance.now()}
 if(!ZONES.includes(zoneId))return;ui.style.visibility=st.viewing58?'hidden':'';if(st.viewing58)return;cool-=dt;{const d=min(.06,dt);for(const o of extras)if(o.userData.every&&o.visible){const p=o.userData.at||[o.position.x,o.position.z];o.userData.every(d,hypot(X.x-p[0],X.z-p[1])<9)}if(TRAIL)TRAIL.every(d)}if(!busy&&!sideOn&&!H.lock&&cool<0&&!hopping){cool=1;/* 小盞的模型到了才開始（最多等二十秒） */if(!kid||kid.G.userData.real||performance.now()-enterAt>20000)startMain()}
 {const managed=window.YUNHU_EMBED&&(H.pair||H.talkCast);const f=managed?(H.talkCast?.length||H.pair?null:H.lookAt):H.face||H.lookAt;if(H.lock&&f&&f.G.parent)turnTo(f,dt)}follow(dt);for(const n of cast.list){if(n.walk&&!(n.hold>0)){n.walk.t-=dt;if(n.walk.t<0){n.walk.t=2+random()*4;n.walk.a+=(random()-.5)*2.6;n.walk.go=random()<(n.walk.slow?.35:.6)}if(n.walk.go){const v=.75*dt,nx=n.x+sin(n.walk.a)*v,nz=n.z+cos(n.walk.a)*v;if(stepOK(n,nx,nz)&&hypot(nx-n.home[0],nz-n.home[1])<5){n.x=nx;n.z=nz;n.face=n.walk.a}else n.walk.a+=2}n.G.userData.moving=n.walk.go}else if(n.hold>0){n.hold-=dt;n.G.userData.moving=false}
  const y=n.y??X.zone.ground(n.x,n.z);/* soft：位置一秒只算二十次的人和鴨子，中間補順 */const sk=n.soft?1-Math.exp(-dt*16):1;n.G.position.x+=(n.x-n.G.position.x)*sk;n.G.position.z+=(n.z-n.G.position.z)*sk;n.G.position.y+=(y-n.G.position.y)*min(1,dt*12);n.G.rotation.y+=atan2(sin(n.face-n.G.rotation.y),cos(n.face-n.G.rotation.y))*min(1,dt*(n.tv||7));if(!H.film)F.animate(n.G,t,dt)}
 if(zoneId==='shuge'){const n=cast.byName('墨先生');LakeMo.frame(dt,H.lock&&(H.face===n||H.lookAt===n||busy))}
 if(!H.film&&zoneId==='cloudlake')homeFrames++;
 if(H.cam)H.cam.apply(dt);H.fast=LakeTitle()===59?1.05:1;shadeT-=dt;if(shadeT<0){shadeT=.4;const all=scene.userData.lakeSun?1e9:26;/* 雲湖每個人都有影子，遠近由 lakesun.js 自己挑 */for(const n of cast.list){const d=hypot(n.x-X.x,n.z-X.z),on=d<all;if(n.G.userData.lit!==false&&n.near!==on&&n.G.userData.real&&!(n===kid&&!S.shadow)){n.near=on;n.G.traverse(o=>{if(o.isMesh)o.castShadow=on})}n.far=d>=80&&!H.cam}}
 /* 鏡頭鑽進誰的身體裡，誰就整個不見；走開了再出現（主委 12/26） */{const c=X.camera.position;for(const n of cast.list){const b=n.G.userData.body;if(!b)continue;const h=b.userData?.h||n.G.userData.h||1,d=hypot(n.G.position.x-c.x,n.G.position.z-c.z),in_=c.y>n.G.position.y-.3&&c.y<n.G.position.y+h+.55;n.veil=in_&&d<(n.veil?.74:.62);b.visible=!n.far&&!n.veil}}
 if(me&&zoneId==='cloudlake'){/* 鏡頭離開玩家的時候，畫面上沒有玩家，影子也不要單獨留在地上 */const c=X.camera.position;meShade.visible=!H.film&&!H.view&&hypot(c.x-X.x,c.z-X.z)<1.1;me.visible=!H.film;for(const b of [me,meShade]){b.position.set(X.x,X.elev,X.z);b.rotation.y=PI-X.yaw;F.animate(b,t,dt)}}
 const wantNear=H.view?6.4:zoneId==='zhulin'?.75:H.near0??(H.near0=X.camera.near);if(!H.cam&&abs(X.camera.near-wantNear)>.001){H.near0??=X.camera.near;X.camera.near=wantNear;X.camera.updateProjectionMatrix()}
 if(H.view){const c=X.camera,a=X.yaw;c.position.set(X.x-sin(a)*H.view.b,X.elev+H.view.h,X.z+cos(a)*H.view.b);c.lookAt(X.x+sin(a)*2.5,X.elev,X.z-cos(a)*2.5);if(!boat||boat.parent!==scene){boat=F.make('xia');const h=mesh(new T.SphereGeometry(1,20,12,0,PI*2,PI/2,PI/2),mat('#7c5636',{side:T.DoubleSide}));h.scale.set(.75,.5,1.5);h.position.y=.42;boat.add(h);scene.add(boat)}boat.visible=true;boat.position.set(X.x,X.elev+.05,X.z);boat.rotation.y=PI-a}else if(boat)boat.visible=false;
 /* what can be pressed */
 acts.length=0;if(!H.lock&&!fading&&!(H.cam&&H.cam.fix)&&$('lkGame').hidden){const L2=[];for(const p of [...points]){if(p.any){const v=p.any();if(v!=null)L2.push({d:.5,p,label:p.label,go:()=>p.fn(v)});continue}const a=pos(p.at);if(!a)continue;const d=hypot(a[0]-X.x,a[1]-X.z);if(d<p.r){if(p.auto){if(p.fn&&p.r)p.fn();continue}L2.push({d,p,label:p.label,go:p.fn})}}
  if(zoneId==='cloudlake'&&!sideOn&&sideOpen()&&!points.some(p=>!p.auto&&p.at&&hypot(pos(p.at)[0]-X.x,pos(p.at)[1]-X.z)<p.r))for(const q of SIDE){if(!sideReady(q))continue;/* 大任務正要找這個人，先不跳出他的小任務 */const mm=MAIN[S.main];if(mm&&mm.zone==='cloudlake'&&mm.do.includes(q.who))continue;const n=cast.byName(q.who);if(n&&!n.out&&hypot(n.x-X.x,n.z-X.z)<3.6)L2.push({d:hypot(n.x-X.x,n.z-X.z)+1,...sideAction(q)})}
  still=hypot(X.x-lastX,X.z-lastZ)<.02?still+dt:0;lastX=X.x;lastZ=X.z;
  if(!sideOn&&!H.brush&&!H.aim&&!L2.length)for(const n of cast.list){if(!TK.say[n.name]||n.G.visible===false||n===kid&&H.hunt||n!==kid&&n.name!=='石頭'&&MAIN[S.main]&&MAIN[S.main].zone===zoneId&&MAIN[S.main].do.includes(n.name)||n===kid&&(still<1.2||!inView(kid)))continue;const d=hypot(n.x-X.x,n.z-X.z);if(d<(n===kid?3.4:3.6)&&abs(n.G.position.y-X.elev)<2.5)L2.push({d:n===kid?7:d+2,label:n.name==='石頭'?'看看石頭':'跟'+n.name+'聊聊',go:()=>chat(n)})}
  if(zoneId==='cloudlake'&&!sideOn){const fly=(label,o)=>L2.push({d:6,label,go:()=>{abort();runStep(async id=>{kid&&(kid.follow=false);try{if(!await FLY.glide(id,kid,o))throw ABORT}finally{rest=null;if(kid&&!kid.gone)kid.follow=true}},async()=>{cool=1.5})}});if(hypot(X.x+11,X.z+20)<7)fly('飄回渡口',{from:[-11.6,-18.6],to:[-1.8,31],face:[-2,36]});else if(S.side.cl_s11&&hypot(X.x-DOCK[0],X.z-DOCK[1])<3)fly('水上飄',{from:[-2,30.4]})}
  const M0=MAIN[S.main];if(zoneId==='cloudlake'&&!sideOn&&(!M0||M0.zone!=='cloudlake')&&hypot(X.x-2,X.z+9)<7.4)L2.push({d:M0&&M0.zone!=='cloudlake'?.3:8,label:'進畫閣',go:()=>$('gallery58').click()});
  if(window.LakeHome?.near())L2.push({d:.6,label:'回小鎮',go:()=>LakeHome.go()});
  if(zoneId==='shuge'&&!busy&&window.YUNHU_EMBED&&MAIN[S.main]?.zone==='cloudlake'&&!sideOn)
   L2.push({d:8,label:'出塔',go:()=>window.MZ_YH?.exitGallery()});
  if(zoneId==='shuge'&&!busy){let b=2.98,k=-1;const want=(MAIN[S.main]||{}).zone;/* 站在兩幅畫中間，先給任務要去的那一幅 */PICS.forEach((p,i)=>{const a=picAt(p),d=a?hypot(a[0]-X.x,a[1]-X.z):9;if(d<2.98&&d-(p===want?1.6:0)<b){b=d-(p===want?1.6:0);k=i}});{const q=PICS.includes(want)&&picAt(want);if(q&&hypot(q[0]-X.x,q[1]-X.z)<5)k=PICS.indexOf(want)}if(k>=0)L2.push({d:.4,label:'走進〈'+TITLE[PICS[k]]+'〉',go:()=>$('choices58').children[k].click()})}
  // 觸控列最多兩格。有換竿選項時先保留漁翁的兩格，離開他就能繼續主線。
  if(rest&&!busy&&!sideOn&&!L2.some(a=>a.extraTrade))L2.push({d:.2,label:'繼續大任務',go:()=>{rest=null;cool=-1}});if(['taiye','qianli','bian','zhulin'].includes(zoneId)&&!busy&&(MAIN[S.main]||{}).zone!==zoneId)L2.push({d:9,label:'回畫閣',go:()=>X.enter('shuge')});if(zoneId==='cloudlake'&&S.side.cl_s07&&!H.brush&&still>1.5)L2.push({d:9.5,label:'吹青竹笛',go:()=>FLU.play()});L2.sort((a,b)=>a.d-b.d);acts=L2.slice(0,2)}
 const box=$('lkAct'),sig=acts.map(a=>a.label).join('|');if(box.dataset.s!==sig){box.dataset.s=sig;box.innerHTML='';acts.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a.label;if(a.cls)b.className=a.cls;/* 會跑的目標：手指碰到就算，不等放開 */b.onpointerdown=e=>{const q=acts[i];if(q&&(q.now||q.p&&q.p.now)){e.preventDefault();b.dataset.d=1;q.go()}};b.onclick=()=>{if(b.dataset.d){delete b.dataset.d;return}if(acts[i])acts[i].go()};box.append(b)})}acts.forEach((a,i)=>a.el=box.children[i]);
 {const v=$('view58');if(v)v.hidden=busy&&!!sideOn===false&&MAIN[S.main]?.zone===zoneId}if(zoneId==='cloudlake'){/* 走到小盞身上時，他自己讓開一步，臉才不會貼在鏡頭上 */if(kid&&!H.cam&&!H.view&&!H.brush&&!S.up&&kid.G.visible!==false&&(kid.follow||!$('lkTalk').hidden&&MAIN[S.main]?.k!=='gate')){const d=hypot(kid.x-X.x,kid.z-X.z),R_=$('lkTalk').hidden?1.3:1.8;if(d<R_){const a=d>.05?atan2(kid.x-X.x,kid.z-X.z):X.yaw+1.6,v=min(R_-d,3.2*dt);for(const q of [0,.8,-.8,1.6,-1.6]){const nx=kid.x+sin(a+q)*v,nz=kid.z+cos(a+q)*v;if(stepOK(kid,nx,nz)){kid.x=nx;kid.z=nz;break}}}}LIFE.frame(dt);window.LakeNav&&LakeNav.warm()}carry();document.body.classList.toggle('lkcine',!!(H.cam&&H.cam.fix));wakes(dt);hudT-=dt;if(hudT<0){hudT=.12;hud()}tags()}
let boat=null,shadeT=0;
/* 抱在手上的石頭：臉朝著你，走路會晃 */
let arm=null;const armV=new T.Vector3();function carry(){const on=S.part.stone==='手'&&zoneId==='cloudlake'&&!H.cam&&!H.view&&$('lkBook').hidden;if(!on||arm&&arm.parent!==scene){if(arm){arm.parent?.remove(arm);arm=null}if(!on)return}if(!arm){arm=new T.Group();const s=F.make('stone');s.scale.setScalar(.50);s.position.y=.02;arm.add(s);if(S.side.cl_s06)stoneCrown({G:s});const sl=mat('#b0553f'),cf=mat('#f0e2bd'),sk=mat('#f0c39c',{roughness:.6});for(const k of [-1,1]){const g=new T.Group(),a=mesh(new T.CylinderGeometry(.075,.125,.62,18),sl),c=mesh(new T.CylinderGeometry(.082,.082,.05,18),cf),h=mesh(new T.SphereGeometry(.072,16,12),sk);a.position.y=-.36;c.position.y=-.05;h.position.y=.03;h.scale.set(.8,1.1,1);g.add(a,c,h);g.position.set(k*.33,.13,.10);g.rotation.set(.62,0,k*.30);arm.add(g)}arm.traverse(o=>o.castShadow=false);scene.add(arm)}const c=X.camera,t=performance.now()/1000,m=still>.1?0:1;arm.quaternion.copy(c.quaternion);arm.children.forEach((a,i)=>{if(i)a.position.x=(i===1?-1:1)*min(.33,.52*c.aspect)});armV.set(.012*sin(t*4.4)*m,-.60+.016*abs(sin(t*4.4))*m+.004*sin(t*1.7),-1.02).applyQuaternion(c.quaternion);arm.position.copy(c.position).add(armV);window.YUNHU_EMBED?.hold(arm,.46,.40)}
/* 往哪裡走：照玩家面對的方向說，旁邊有一支會轉的箭頭 */
const DIR=['前面','右前方','右邊','右後方','後面','左後方','左邊','左前方'];
const turnOf=at=>{const a=atan2(at[0]-X.x,X.z-at[1])-X.yaw;return atan2(sin(a),cos(a))};
/* 箭頭沿著真的走得到的路指，步數也是整條路的長度；目標換了、或走偏 6 公尺才重算 */
const guide={at:null,w:null,i:0,t:0};function along(at){const d=hypot(at[0]-X.x,at[1]-X.z);if(zoneId!=='cloudlake'||S.up||d<7||onIsle()||!window.LakeNav||!LakeNav.on)return {p:at,n:d};const now=performance.now(),W=guide.w;let off=99;if(W){let b=1e9,bi=guide.i;for(let i=max(0,guide.i-6);i<min(W.length,guide.i+30);i++){const e=hypot(W[i][0]-X.x,W[i][1]-X.z);if(e<b){b=e;bi=i}}guide.i=bi;off=b}
 if(!guide.at||hypot(guide.at[0]-at[0],guide.at[1]-at[1])>3||off>6){if(now-guide.t>(guide.at&&hypot(guide.at[0]-at[0],guide.at[1]-at[1])<=3?900:250)){guide.t=now;guide.at=[...at];guide.w=route([X.x,X.z],at);guide.i=0;off=0}}const w=guide.w;if(!w||w.length<2||off>30)return {p:at,n:d};const q=w[min(w.length-1,guide.i+11)];return {p:guide.i+11>=w.length-1?at:q,n:max(d,(w.length-1-guide.i)*.8+off)}}
const way=(at,n)=>DIR[(Math.round(turnOf(at)*4/PI)+8)%8]+'　'+Math.ceil(n)+' 步';
/* 香味有多濃：五朵花，在螢幕中間。越靠近開越多朵、字越大，還會說現在是越來越香還是變淡了 */
let scT=0,scD=99,scW=0;function scentHud(){let e=$('lkScent');if(!H.scent||!$('lkTalk').hidden||H.cam){if(e)e.hidden=true;scD=99;return}if(!e){e=document.createElement('div');e.id='lkScent';e.innerHTML='<b></b><span>'+'<i>✿</i>'.repeat(5)+'</span><small></small>';ui.append(e)}e.hidden=false;const d=hypot(X.x-H.scent[0],X.z-H.scent[1]),v=max(.4,min(5,6-d/2.2)),n=max(1,min(5,floor(6-d/2.2))),now=performance.now();if(now-scT>420){const g=scD-d;scT=now;if(scD<90)scW=g>.16?1:g<-.16?-1:0;scD=d;e.querySelector('small').textContent=n===5?'就在旁邊！':scW>0?'越來越香 ▲':scW<0?'變淡了，換個方向 ▼':'四處走走，聞聞看'}e.className='n'+n;e.style.setProperty('--k',(.86+.09*v).toFixed(3));e.querySelector('b').textContent=['','有一點點香','淡淡的香','香香的','好香！','超級香！'][n];e.querySelectorAll('i').forEach((q,i)=>q.style.setProperty('--o',max(.14,min(1,v-i)).toFixed(2)))}
/* Yunhu HUD 19 */
// 只保留這次遊戲的顯示偏好。任務內容、倒數和距離更新時不改動。
const compactGoals=new Set();
let compactPortrait=false;
function mountPortrait(card,im){
 const b=document.createElement('button'),note=document.createElement('span');
 b.type='button';b.className='lkPortrait';
 const render=()=>{
  b.setAttribute('aria-expanded',String(!compactPortrait));
  note.textContent=compactPortrait?'展開 ▾':'收合 ▴';
 };
 b.onclick=()=>{compactPortrait=!compactPortrait;render()};
 b.append(im,note);render();card.replaceChildren(b);
}
function goalFold(g,key){
 const b=g.querySelector('.lkHint');
 const render=()=>{
  const small=compactGoals.has(key);
  g.classList.toggle('lkCompact',small);
  b.setAttribute('aria-expanded',String(!small));
 };
 g.onclick=e=>{
  const action=e.target.closest('button');
  if(action&&action!==b)return;
  if(compactGoals.has(key))compactGoals.delete(key);else compactGoals.add(key);
  render();
 };
 render();
}
/* HUD 19 end */
function hud(){scentHud();const g=$('lkGoal'),m=MAIN[S.main];g.hidden=fading>0||document.body.classList.contains('lktalk')||!!H.cam||!!$('lkPic')||!$('lkGame').hidden||!$('lkTalk').hidden||!!H.aim&&hypot(X.x-H.aim.p[0],X.z-H.aim.p[1])<1.5;let title,txt,at=null,zone=zoneId,near0='';if(sideOn){title='小任務・'+sideOn.name;txt='';const p=points.find(p=>!p.auto&&p.run===run&&p.at);if(!H.scent)at=H.goal?pos(H.goal):p?pos(p.at):null;if(!txt)txt=H.goalText||(p?p.label:'')}else if(m){title=m.k==='dawn'?m.name:'大任務'+(m.q<4?'　一二三'[m.q]:'')+'・'+m.name;zone=m.zone;txt=asleep()?(waitingForMorning()?restHint():'天亮了，陪小盞去叫爺爺起床吧。'):rest?'按「繼續大任務」，接著玩':zone!==zoneId&&m.far||H.goalText||m.do;if(m.zone===zoneId)at=mainAt()||(()=>{const p=points.find(p=>p.mark&&p.run===run);return p&&pos(p.at)})()}else{const n=Object.keys(S.side).length;title='大任務都完成了・小任務 '+n+' / '+SIDE.length;txt=n<SIDE.length?'還有人想找你':'雲湖的故事，全部走完了';if(zoneId==='cloudlake'){let b=1e9;for(const q of SIDE){if(!sideReady(q))continue;const c=cast.byName(q.who),d=c?hypot(c.x-X.x,c.z-X.z):1e9;if(d<b){b=d;at=[c.x,c.z];near0=q.who}}if(!at&&n===SIDE.length-1&&!S.side.cl_s12)txt='釣到雲湖的傳說魚，再去找老漁翁'}}
 let where='';if(zone!==zoneId){if(zoneId==='cloudlake'){const nr=hypot(X.x-2,X.z+9)<7.4;where=nr?'':'先去湖心塔，進畫閣';at=nr?null:TER(5.7,100)}else if(zoneId==='shuge'){if(zone==='cloudlake')where='按「出塔」，回雲湖';else{at=picAt(zone);const nr=at&&hypot(at[0]-X.x,at[1]-X.z)<2.6;where=nr?'':'走到〈'+TITLE[zone]+'〉前面';if(nr)at=null}}else where='按「回畫閣」出來'}if(H.ducks)where='已上架 '+H.ducks.filter(d=>d.in).length+' / 9';
 const goalKey=sideOn?sideOn.id:'main'+(m?.q??'end');
 const h='<button type="button" class="lkHint"><span class="lkShort">任務提示　展開 ▾</span><span class="lkDetail"><small><em>收合 ▴</em>'+title+'</small><b>'+(txt||'')+'</b>'+(where?'<small>'+where+'</small>':'')+'</span></button><div class="r"><small class="w" hidden><i>➤</i><span></span></small>'+(TESTING&&!sideOn&&m&&m.k==='dawn'&&waitingForMorning()?'<button data-a="wake">測試：直接到隔天</button>':sideOn?'<button data-a="quit">先放下</button>':m&&!H.nojump&&S.main>0&&(m.zone!==zoneId||at)?'<button data-a="jump">直接過去</button>':'')+'</div>';if(g.dataset.h!==h||g.dataset.goalKey!==goalKey){g.dataset.h=h;g.dataset.goalKey=goalKey;g.innerHTML=h;goalFold(g,goalKey)}const w=g.querySelector('.w');w.hidden=!at;if(at){const o=along(at),s=(near0?near0+'　':'')+way(o.p,o.n);w.firstChild.style.transform='rotate('+(turnOf(o.p)*180/PI-90).toFixed(0)+'deg)';if(w.lastChild.textContent!==s)w.lastChild.textContent=s}}
/* 畫閣裡每一幅畫掛在哪裡 */
const PICS=['taiye','qianli','bian','zhulin'],picAt=k=>{const o=X.zone.landmarks?.[PICS.indexOf(k)];return o?[o.x,o.z]:null};
function tags(){const box=$('lkTags'),put_=s=>{if(s!==tags.h||s&&!box.firstChild){tags.h=s;box.innerHTML=s}};/* 沒變就不重寫 */if(H.lock){put_('');return}const w=innerWidth,h=innerHeight,out=[];const mk=(x,y,z,s,far=26)=>{v3.set(x,y,z);const d=v3.distanceTo(X.camera.position);if(d>far)return;v3.project(X.camera);if(v3.z>1||abs(v3.x)>1.05||abs(v3.y)>1.05)return;out.push('<span class="lkTag" style="left:'+((v3.x*.5+.5)*w).toFixed(0)+'px;top:'+((-.5*v3.y+.5)*h).toFixed(0)+'px">'+s+'</span>')};for(const n of cast.list){if(!n.tag||n.G.visible===false||n.veil||F.SKIN[n.id]&&!n.G.userData.real)continue;const q=SIDE.find(q=>q.who===n.name&&sideReady(q)),top=n.G.userData.body?.userData?.h||1.4;mk(n.x,n.G.position.y+top+.35,n.z,n.name+(q&&zoneId==='cloudlake'&&sideOpen()&&!sideOn?'　<b style="color:#ffd35c;font-size:18px">！</b>':''))}if(H.pickS)mk(H.pickS.x+H.pickS.bx*.1,H.pickS.y+min(2.1,H.pickS.h*.45),H.pickS.z+H.pickS.bz*.1,'▼');if(H.pickP)mk(H.pickP.x,H.pickP.y+.12,H.pickP.z,'▼');if(H.ducks){for(const d of H.ducks)if(!d.in&&d.n.G.visible)mk(d.n.x,X.elev+1.0,d.n.z,d.kind==='sleep'&&d.awake<=0?'睡著了':'▾',60);mk(H.pen[0],1.0,H.pen[1]+2.7,'▼ 趕到這裡',60)}for(const p of points)if(p.mark){const a=pos(p.at);mk(a[0],X.zone.ground(...a)+1.9,a[1],'◆',60)}put_(out.join(''))}
/* ---------- book ---------- */
const FI=()=>MAIN.findIndex(m=>m.k==='film');
/* 片尾再看一次（任務簿）：在別的地方就先回雲湖 */async function filmAgain(){if(sideOn)return say('先把手上的小任務做完，再來看畫');if($('lkGame').hidden===false||H.brush||H.cam)return say('先把手上的事做完，再來看畫');closeBook();if(zoneId!=='cloudlake'){await X.enter('cloudlake');await wait(700);if(zoneId!=='cloudlake')return}abort();clearExtras();runStep(async id=>{if(!await showFilm(id))throw ABORT},async()=>{cool=1.2})}
function canBook(){
 const st=L.state();
 return st.ready&&st.zoneId===zoneId&&ZONES.includes(zoneId)&&!st.viewing58&&!st.push58&&!hopping&&!fading&&!H.lock&&!H.cam&&!H.view&&!H.aim&&!H.brush&&!H.film&&!H.nojump&&!H.quarry&&$('lkTalk').hidden&&$('lkGame').hidden&&$('lkHopList')?.hidden!==false
}
function openBook(){if(!canBook())return false;book();return true}
const closeBook=()=>{journal.hidden=true};
function chapterRows(){
 const titles=['','小盞的三個遊戲','梅蘭菊無竹','爺爺去哪了'],gifts=['','虹橋屏風（家具）','流雲琴案（家具）','青山玉簪（頭飾）'];
 const m=MAIN[S.main];
 let rows='';
 for(const q of [1,2,3]){
  const start=MAIN.findIndex(step=>step.q===q),count=MAIN.filter(step=>step.q===q).length;
  if(S.main<start)break;
  const done=S.main>=start+count;
  // 第三章前四步還在回茶亭、夜遊和道晚安。隔天再揭曉章名。
  let name=titles[q];
  if(q===3&&S.main<MAIN.findIndex(step=>step.k==='miss')){
   name=m.k==='help'?'幫大家的忙':m.k==='dawn'?(asleep()?'明天見':'回雲邊茶亭'):'回去找爺爺';
  }
  rows+='<div class="q"><span>'+name+(done?'<small>獎勵　'+gifts[q]+'</small>':'')+'</span>'+(done?'完成':(S.main-start)+' / '+count)+'</div>';
 }
 if(S.main>=FI())rows+='<div class="q"><span>如影隨行</span>'+(S.main>FI()?'<button data-a="film">再看一次</button>':'去月洞門等小盞')+'</div>';
 return rows;
}
function book(){const b=journal;b.hidden=false;
 b.innerHTML='<article><button class="x" data-a="close">關閉</button><h2>雲湖任務簿</h2>'+(MAIN[S.main]?.k==='dawn'&&waitingForMorning()?'<p>'+restHint()+'</p>':'')+'<h4>大任務</h4>'+chapterRows()
 +'<h4>小任務</h4>'+SIDE.map(q=>'<div class="q"><span>'+q.name+'<small>'+q.who+'　・　獎勵　'+q.gift+'</small></span>'+(S.side[q.id]?(!asleep()&&AGAIN[q.id]?'<button data-again="'+q.id+'">再玩一次</button>':'完成 ✓'):sideOpen()?sideWait(q)||(sideReady(q)?'<button data-side="'+q.id+'">過去</button>':'先做「'+sideNext(q.who).name+'」'):asleep()?'明天再來':'先陪小盞玩')+'</div>').join('')+(WILD()?.count?'<h4>蒐集</h4><p>'+[['f','魚'],['b','昆蟲'],['d','挖到的']].map(([k,t])=>t+'　'+WILD().count(k)+' / '+(k==='d'?WILD().digs.length:20)).join('　　')+'</p><p class="n">抓到、釣到、挖到的，回小鎮就會收進背包，圖鑑的「雲湖」看得到。想找還沒遇過的，去問老漁翁、菊花仙、行腳僧。</p>':'')+'<h4>收藏</h4><p>'+(S.got.map(g=>g.name).join('、')||'還沒有')+'</p>'+(window.YUNHU_EMBED?'':'<div class="q"><span>音樂、風聲和水聲</span><button data-a="snd">'+(SND.on?'開著':'關著')+'</button></div>')+(!TESTING?'<div class="q"><span>全部重來</span><button data-a="wipe">清除進度</button></div></article>':'<h4>測試用</h4><div class="q"><span>跳任務<small>每個任務點都能選，不用重新載入</small></span><button data-a="hop">選任務</button></div>'+'<div class="q"><span>片尾動畫<small>不用等故事走完，直接看</small></span><button data-a="film">看</button></div>'+'<div class="q"><span>移速、飛行、日夜<small>測試工具</small></span><button data-a="tools">顯示／隱藏</button></div><div class="q"><span>櫻枝鹿角（水上飄要戴）<small>'+(wearAntler()?'遊戲裡已經戴著，不用按':'測試版先幫你戴好了。想試沒戴會怎樣，按一下就拿掉')+'</small></span><button data-a="antler">'+(antlerOn()?'戴著':'沒戴')+'</button></div><div class="q"><span>江山竿<small>拿傳說魚跟老漁翁換，才會真的拿到。測試版先借你</small></span><button data-a="rod">'+(S.got.some(g=>g.name==='江山竿')||S.jsRod!==0?'有':'沒有')+'</button></div><div class="q"><span>江山鯤<small>帶你到渡口，下一竿一定是牠</small></span><button data-a="kun">去釣</button></div><div class="q"><span>水墨龍鯉<small>直接放一條在你背包，老漁翁就會有驚嘆號</small></span><button data-a="leg">給我一條</button></div><div class="q"><span>全部重來</span><button data-a="wipe">清除進度</button></div></article>')}
async function jump(){const m=MAIN[S.main];if(!m||fading)return;rest=null;const ld=kid&&kid.lead;if(ld&&m.zone===zoneId){const e=ld.path[ld.path.length-1];return fade(()=>{ld.lines=[];ld.i=ld.path.length;ld.end=true;[kid.x,kid.z]=e;const p=X.near(e[0]+1.6,e[1]+1.6,8);if(p)X.put(p[0],p[1],e[0],e[1])},350)}if(m.zone!==zoneId){if(zoneId==='cloudlake'){const t=TER(5.7,100),p=X.near(t[0],t[1],3)||t;X.put(p[0],p[1],2,-9)}else if(zoneId==='shuge'){if(m.zone==='cloudlake')$('leave58').click();else{const a=picAt(m.zone),o=X.zone.landmarks.find(l=>hypot(l.x-a[0],l.z-a[1])<.5);await fade(()=>X.put(a[0],a[1],...(o&&o.lookAt||[a[0],a[1]-2])),350)}}else await X.enter('shuge');return}const a=mainAt()||(()=>{const p=points.find(p=>p.mark);return p&&pos(p.at)})();if(a){const o=H.tight?.3:1.2,p=X.near(a[0]+o,a[1]+o,12);if(p)X.put(p[0],p[1],a[0],a[1])}else say('在附近找找看')}
ui.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='book')openBook();if(a==='close')closeBook();if(a==='jump')jump();if(a==='quit')quitSide('先放下了，隨時可以再回來。');if(a==='snd'&&!window.YUNHU_EMBED){SND.toggle(!SND.on);S.mute=SND.on?0:1;save();book()}if(a==='film')filmAgain();if(b.dataset.again){closeBook();again(b.dataset.again)}if(a==='antler'){S.antler=antlerOn()?0:1;save();book()}if(a==='rod'){S.jsRod=S.jsRod===0?1:0;save();book()}if(a==='kun'){const Y=window.YunhuWild;closeBook();if(zoneId!=='cloudlake')await X.enter('cloudlake');if(sideOn)quitSide('');S.jsRod=1;save();const p=X.near(DOCK[0],DOCK[1],3)||DOCK;X.put(p[0],p[1],-6,10,-.1);Y.W.pick.rod=Y.rods.findIndex(r=>r.js);Y.W.pick.bait=8;Y.fishDev.hook.force='lake_jiangshan';Y.fishDev.hook.fast=.35;say('按住「釣魚」拋竿，下一條就是江山鯤',4200)}if(a==='leg'){const Y=window.YunhuWild;if(!sideOpen())return say('請在「幫大家的忙」階段測試小任務');closeBook();if(zoneId!=='cloudlake')await X.enter('cloudlake');Y.record('f',Y.fishBy.lake_longli,121.5);delete S.side.cl_s12;save();const n=cast.byName('老漁翁'),p=X.near(n.x+1.8,n.z+2.6,8);X.put(p[0],p[1],n.x,n.z);say('水墨龍鯉放進背包了，去找老漁翁',3200)}if(a==='tools'){document.body.classList.toggle('lktools');closeBook()}if(a==='wake'&&TESTING&&asleep()&&waitingForMorning()){S.part.wake=1;save();closeBook()}if(a==='wipe'){if(b.dataset.ok){if(TESTING){S.side={};S.got=[];S.seed=floor(random()*1e6);S.shadow=0;S.part={};hop({main:0})}else{localStorage.removeItem(KEY);location.reload()}}else{b.dataset.ok=1;b.textContent='確定清除？'}}if(b.dataset.side){if(away())return say('小盞現在不在，等他回來再接小任務');const q=SIDE.find(q=>q.id===b.dataset.side);closeBook();if(zoneId!=='cloudlake')await X.enter('cloudlake');await wait(300);const n=cast.byName(q.who);if(n){const p=X.near(n.x+1.6,n.z+1.6,8);X.put(p[0],p[1],n.x,n.z)}}});
/* ---------- 測試站：跳任務，不重新載入（清單在 lakejump.js） ---------- */
/* to＝{main 第幾步, part 這一步做到哪, at 站哪裡, side 小任務編號} */
async function hop({main=0,part={},at=null,side=null,done=null}){if(hopping)return false;hopping=1;const veil=$('lkHop');veil.className='on';try{await wait(260);$('lkBook').hidden=true;rest=null;sideN++;abort();sideOn=null;/* 等上一段自己收完：它最後會把鏡頭、人的位置放回去 */await Promise.race([lastRun,wait(3200)]);await wait(40);abort();
  for(const k of ['cam','view','film','sky','brush','ducks','pen','scent','quarry','pickP','pickS'])H[k]=null;H.hunt=H.tight=0;window.LakeRush=0;document.body.classList.remove('lktalk','lkaim','lkpaint','lkcine','lkfreeze');for(const k of ['lkPic','lkQuote','lkSketch'])$(k)?.remove();{const b=$('lkBrush');b.hidden=true;b.innerHTML='';b.className=''}$('lkFade').style.opacity=0;$('lkMsg').style.opacity=0;
  const ix=k=>MAIN.findIndex(m=>m.k===k),q=side&&SIDE.find(q=>q.id===side);let keep={wow:S.part.wow||[]};
  if(q){keep=sideCheckpoint();delete S.side[side]}else S.main=main;if(done)S.side=Object.fromEntries(done.map(k=>[k,1]));
  S.part={...keep,...part};prepareNight();S.shadow=S.main>ix('stroke')?1:0;if(S.main>ix('plates')&&!S.part.stone)S.part.stone='洞';S.up=0;save();
  const zone=q?'cloudlake':MAIN[S.main].zone,same=zoneId===zone&&X.scene===scene;if(!same){await X.enter(zone);for(let i=0;i<200&&zoneId!==zone;i++)await wait(30);if(zoneId!==zone)return false}if(L.state().viewing58)X.into();
  const go=(a,d=1.2)=>{const p=X.near(a[0]+d,a[1]+d,12);if(p)X.put(p[0],p[1],a[0],a[1])},home=()=>{const Z=X.zone,s=Z.spawn,l=Z.lookAt||[s[0],s[1]-1];X.put(s[0],s[1],l[0],l[1],Z.pitch||0)};
  strike();if(!q&&!at)home();stage();let to=at;if(!to&&!q)to=pos(MAIN[S.main].at);if(q){const n=cast.byName(q.who);if(!to&&n)to=[n.x+.4,n.z+.4]}if(typeof to==='function')to=to();if(to&&S.main!==0||at){if(at&&at.exact)X.put(at[0],at[1],at[0],at[1]-3);else go(to)}
  if(kid&&(kid.follow||q)&&zoneId==='cloudlake'){const p=spot(X.x+1.6,X.z-1.2,4);if(p){[kid.x,kid.z]=p;kid.G.position.set(p[0],X.zone.ground(...p),p[1]);if(q){kid.gone=false;kid.follow=true;kid.G.visible=true}}}
  if(zoneId==='cloudlake')LIFE.enter();guide.at=null;enterAt=performance.now();cool=.5;if(side==='cl_s12'){const Y=WILD();if(Y&&!Y.legends().length)Y.record('f',Y.fishBy.lake_longli,121.5)}
  await wait(120);rest=null;hopping=0;if(q)startSide(q);return true}finally{hopping=0;veil.className=''}}
if(TESTING)window.LakeJump&&LakeJump({hop,MAIN,SIDE,S,P,VIEWS,SEE,PAINT:Object.keys(PAINT),SPOT:BB.SPOT,GATE,DOOR,EVP,today,ui,say});
const menu=$('menu'),old=menu.onclick;menu.onclick=()=>ZONES.includes(zoneId)?openBook():old?.();
window.LakeStory={openBook,closeBook,get finished(){return S.main>=MAIN.length&&SIDE.every(q=>S.side[q.id])},get canBook(){return canBook()},FLY,get flute(){return FLU},today:()=>today(),todo:()=>todo(),get sideOn(){return sideOn},get film(){return FILM},sunShade:()=>SH(),antlerOn:()=>antlerOn(),get life(){return LIFE},route:(a,b)=>route(a,b),get isle(){return isle},dev:{b:id=>SG.bell(id,kid),s:id=>SG.still(id,kid,60),t:id=>SG.tea(id),g:id=>SG.guess(id,kid),p:id=>SG.petals(id,kid),f:id=>SG.wreath(id,kid),o:(id)=>(terrace(),PL.shade(id,kid,TER(5.25,67.5))),tt:id=>topTalk(id),m:id=>SG.bambooBreath(id),r:id=>SG.ferry(id,kid),d:id=>SG.dragon(id,kid),y:id=>FLY.glide(id,kid),c:id=>PL.cups(id,kid),w:id=>PL.wheels(id,steleWords(),kid),l:id=>PL.lamp(id,kid)},devRun:f=>{abort();return runStep(async id=>{must(await f(id))},async()=>{})},S,MAIN,SIDE,save,startSide,get zone(){return zoneId},get busy(){return busy},chat,AGAIN,get points(){return points},get acts(){return acts},cast,H,quick:v=>quick=v,abort,hop};
})();
