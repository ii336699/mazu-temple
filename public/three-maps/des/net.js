/* 無盡沙漠：大家在同一片沙漠（伺服器在 src/desert.js）。
   進來以前先問伺服器現在是哪一片沙漠（種子）、沉船挖出來了沒；連不上就當成自己一個人的沙漠，照樣玩得完。
   D.net.phase：hunt 還在找船、dig 找到了正在挖、rig 沙子清完了大家在拉桅杆、done 完成。 */
(()=>{'use strict';
const D=window.DES,{B}=D,{T,X,clamp,wrap,pick,sfx}=B,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2}=Math,S=D.S;
const N=D.net={phase:'done',seed:0,next:0,skew:0,pieces:[],clues:[],wood:[],pct:0,hits:0,holes:[],top:[],mine:0,peers:new Map(),online:false,offline:true,site:null,cells:null,rocks:[],arts:{},rig:0,log:[],dbg:0};
const base=location.origin;const L=N.on=[];N.emit=(k,o)=>{for(const f of L)try{f(k,o)}catch(e){console.error(e)}};
if(!S.uid){S.uid=Array.from({length:16},()=>'0123456789abcdef'[floor(random()*16)]).join('');D.save()}if(!S.nm){S.nm='香客'+(100+floor(random()*900));D.save()}
const myName=()=>{let n='';try{n=(JSON.parse(localStorage.getItem('mz.me')||'null')||{}).name||''}catch{}n=String(n).replace(/[<>&"'\s]/g,'');return [...(n||S.nm)].slice(0,10).join('')}; /* 用香客在廟裡的名字 */
const take=o=>{N.phase=o.phase;N.next=o.next||0;N.skew=(o.now||Date.now())-Date.now();N.pieces=o.pieces||[];N.clues=o.clues||[];N.wood=o.wood||[];N.pct=o.pct||0;N.hits=o.hits||0;N.site=o.site||null;N.cells=o.cells||null;N.rocks=o.rocks||[];N.arts=o.arts||{};N.rig=o.rig||0;N.top=o.top||N.top;N.foundBy=o.foundBy||'';N.want=o.seed>>>0;N.pit=!!o.site};
/* walker.js 進沙漠以前會等這個 */
let first=null;D.world=async()=>{if(!first||Date.now()-first.at>4000){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),3500),r=await fetch(base+'/des/state',{signal:c.signal,cache:'no-store'});clearTimeout(t);const o=await r.json();if(!o||!o.phase)throw 0;take(o);N.offline=false;first={at:Date.now()}}catch{N.offline=true;N.phase='done';N.pit=false;N.want=0;N.next=0}}if(N.offline)return {};N.seed=N.want;return {seed:N.want,wreck:N.phase==='done'&&!N.pit,swells:N.want===D.HUNT?D.swells:null}};
D.hello=()=>{document.body.classList.toggle('desnet',!N.offline);return N.offline?'現在連不上大家的沙漠，先自己逛逛。':'大家都在這片沙漠裡。'};
N.boat=()=>N.phase==='done'&&!N.pit; /* 地圖上看得到整艘船 */
/* ---------- 連線 ---------- */
let ws=null,tries=0,retry=0;const send=N.send=o=>{if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return true}return false};
const open=()=>{if(N.offline||ws||B.zone!=='desert')return;let w;try{w=new WebSocket(base.replace(/^http/,'ws')+'/des/ws?id='+S.uid+'&n='+encodeURIComponent(myName()))}catch{return}ws=w;w.onopen=()=>{tries=0;N.online=true;if(S.maps&&S.maps.length)send({t:'km',ids:S.maps.map(m=>m.id)})};w.onmessage=e=>{let o;try{o=JSON.parse(e.data)}catch{return}if(ws===w)got(o)};w.onclose=e=>{if(ws!==w)return;ws=null;N.online=false;clearPeers();if(e.code!==4001&&B.zone==='desert')retry=2+min(20,2**tries++)+random()*2}};
const shut=()=>{const w=ws;ws=null;N.online=false;clearPeers();if(w)try{w.close()}catch{}};
const say=(s,ms=3600)=>{N.log.push([Date.now(),s]);if(N.log.length>30)N.log.shift();if(!B.lock&&!(B.play&&!B.play.walk))B.say(s,ms)};N.say=say;
const NAMES={gate:'風沙石門',falcon:'隼神方尖碑',oasis:'回音綠洲',pyramid:'沉砂金字塔',tomb:'金面王室',sundial:'日影石柱',orrery:'追日星盤',scarab:'金甲蟲聖池',dhow:'沉船',bazaar:'棗椰市集',sphinx:'守日獅身像',pylons:'太陽神殿',light:'燈塔',village:'鴿子村',kiosk:'湖邊涼亭',quarry:'採石場',colossi:'兩尊大石像',avenue:'公羊大道',fallen:'倒下的大石像'};N.NAMES=NAMES;
function got(o){const k=o.t;if(k==='p')peerMove(o.i,o.p);else if(k==='j')peerJoin(o.i,o.n);else if(k==='l')peerGone(o.i);
 else if(k==='h'){N.holes.push([o.x,o.z,o.at-N.skew]);N.emit('hole',o);const p=N.peers.get(o.i);if(p)p.act=1.6}
 else if(k==='s'){const same=N.want===o.seed>>>0;take(o);if(o.dbg!=null)N.dbg=o.dbg;if(o.mine!=null)N.mine=o.mine;if(o.holes)N.holes=o.holes.map(h=>[h[0],h[1],h[2]-N.skew]);if(o.peers){clearPeers();for(const [i,n,p] of o.peers){peerJoin(i,n);if(p)peerMove(i,p)}}N.emit('state',o)}
 else if(k==='c'){if(o.p!=null)N.pct=o.p;if(o.i===S.uid)N.mine++;if(o.rock&&N.rocks[o.rock[0]])N.rocks[o.rock[0]].hp=o.rock[1];const p=N.peers.get(o.i);if(p)p.act=1.5;N.emit('scoop',o)}
 else if(k==='r')N.emit('result',o);
 else if(k==='say'){if(o.pieces)N.pieces=o.pieces;if(o.clues)N.clues=o.clues;if(o.k==='piece')say(o.n+' 挖到船長的畫，第 '+N.pieces.length+' 片！',4200);else if(o.k==='wood')say(o.n+' 在'+(NAMES[o.lm]||'沙漠')+'附近挖到'+(o.lv>1?'一塊舊木板':'一點木屑'),3400);else if(o.k==='hit'){N.hits=o.hits;if(o.hits<3)say(o.n+' 敲到很大的木頭！在'+(NAMES[o.lm]||'沙漠')+'附近，再 '+max(0,3-o.hits)+' 下就確定了',5200)}N.emit('say',o)}
 else if(k==='b')N.emit('bell',o);else if(k==='rig'){N.rig=o.p;N.emit('rig',o)}else if(k==='art'){N.arts[o.k]=o.n;N.emit('art',o)}
 else if(k==='found'||k==='rigging'||k==='done'){take(o);N.emit(k,o)}else if(k==='where')N.emit('where',o)}
/* ---------- 其他人 ---------- */
B.LOOK.peer={name:'',h:1.34,skin:'#e8b58a',hair:'#2c2320',top:'#5b8fb0',pants:'#6b5a48',boots:'#5a3f2c'};
const SK=['#f0c49c','#e8b58a','#d99f73','#c88a5e'],HR=['#2c2320','#4a2f22','#7a4b2a','#1f2530','#8a5a34'],CL=['#c2452f','#2f8f86','#d9a13f','#5b8fb0','#8a5a9a','#4c9a6c','#d8708a','#e0803a'];
const lookOf=id=>{let h=7;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;const g=(a,s)=>a[(h>>>s)%a.length];return {skin:g(SK,2),hair:g(HR,5),top:g(CL,8),pants:g(['#6b5a48','#3f4f63','#7a5a3a','#4a4a4a'],12),fem:(h>>>15)&1,tail:(h>>>15)&1,scarf:(h>>>17)&1?g(CL,19):undefined,cheek:(h>>>21)&1,h:1.26+((h>>>23)%5)*.05}};
const SHOW=26;const peerJoin=(i,n)=>{if(i===S.uid)return;const p=N.peers.get(i);if(p){p.n=n;if(p.c){p.c.name='\u200b'+n}return}N.peers.set(i,{i,n,c:null,x:null,z:null,f:0,act:0})};
const peerMove=(i,a)=>{if(i===S.uid)return;let p=N.peers.get(i);if(!p){peerJoin(i,'香客');p=N.peers.get(i)}p.x=a[0];p.z=a[1];p.f=a[2];p.a=a[3]|0;p.at=Date.now()};
/* 別的玩家也不要突然出現、突然不見：從揚起來的沙裡走出來，離開的時候也是 */const puff=n=>{if(hypot(n.x-X.x,n.z-X.z)<42)for(let i=0;i<4;i++)B.pop(n.x+(Math.random()-.5)*.6,D.gy(n.x,n.z)+.25+Math.random()*.8,n.z+(Math.random()-.5)*.6,Math.random()<.5?'#e3b074':'#efcb95',4,1.1,.15,1.2)};const drop=p=>{const n=p.c;if(!n)return;p.c=null;n.bye=1;puff(n);setTimeout(()=>B.gone(n),420)};const peerGone=i=>{const p=N.peers.get(i);if(p){drop(p);N.peers.delete(i)}};const clearPeers=()=>{for(const p of N.peers.values())drop(p);N.peers.clear()};
const make=p=>{const G=B.makeFolk('peer',lookOf(p.i)),n=B.put('peer',p.x,p.z,{G,name:'\u200b'+p.n,exact:1});n.peer=1;n.k=.01;puff(n);n.own=(t,dt)=>{n.k=n.bye?max(.01,n.k-dt*3):min(1,n.k+dt*2.8);G.scale.setScalar(n.k*n.k*(3-2*n.k)+.001);const u=G.userData,dx=p.x-n.x,dz=p.z-n.z,d=hypot(dx,dz);if(d>14){n.x=p.x;n.z=p.z}else if(d>.05){const v=min(d,max(1.2,d*1.6)*dt);n.x+=dx/d*v;n.z+=dz/d*v}u.moving=d>.22;n.face=u.moving?atan2(dx,dz):PI-p.f;p.act=max(0,p.act-dt);/* a：1 挖沙、3 拉桅杆 */if(p.a&&Date.now()-p.at<30000&&!u.moving)p.act=max(p.act,.3);u.pose=p.act>0&&!u.moving?'dig':'';const y=D.gy(n.x,n.z);G.position.set(n.x,G.position.y+(y-G.position.y)*min(1,dt*12),n.z);G.rotation.y+=wrap(n.face-G.rotation.y)*min(1,dt*9);B.animFolk(G,t,dt);if(p.act>0&&!u.moving){const w=sin(t*9);G.rotation.x=.16+.12*w;G.userData.speak=0}else G.rotation.x*=.8};p.c=n;return n};
/* ---------- 每一格 ---------- */
let tick=0,lx=0,lz=0,lf=0,beat=0,storm=0,hideT=0;D.tick.push((t,dt)=>{if(N.offline)return;if(!ws){retry-=dt;if(retry<=0){retry=6;open()}}
 tick-=dt;beat+=dt;if(tick<0&&N.online&&!D.inside&&!D.away){tick=.7;const mv=hypot(X.x-lx,X.z-lz)>.25||abs(wrap(X.yaw-lf))>.35;if(mv||beat>26){beat=0;lx=X.x;lz=X.z;lf=X.yaw;send({t:'p',x:+X.x.toFixed(2),z:+X.z.toFixed(2),f:+X.yaw.toFixed(2),a:D.doing?D.doing():0})}}
 hideT-=dt;if(hideT<0){hideT=.5;const near=[...N.peers.values()].filter(p=>p.x!=null).map(p=>[hypot(p.x-X.x,p.z-X.z),p]).sort((a,b)=>a[0]-b[0]);near.forEach(([d,p],i)=>{if(i<SHOW&&d<75){if(!p.c)make(p)}else drop(p)});for(const p of N.peers.values())if(p.c)p.c.G.visible=!(B.play&&!B.play.walk)&&!(B.lock&&B.rig)}
 /* 沙丘換位置：大家一起換 */const now=Date.now()+N.skew;if(N.next&&now>N.next+800&&!storm&&!D.busyNow()){storm=1;blow()}if(N.seed!==N.want&&!storm&&!D.busyNow()){storm=1;blow()}});
D.busyNow=()=>!!(B.lock||B.play||D.inside||D.side||B.rig||document.querySelector('#bd .book').offsetParent||D.panel);
const spotNow=()=>{let b=null,d=1e9;for(const o of X.zone.landmarks){const e=hypot(o.x-X.x,o.z-X.z);if(o.spot&&e<d){d=e;b=o.spot}}return b};
const blow=async()=>{const s=spotNow();B.lock=true;B.say('起風了，沙丘要換位置了',2600);sfx.wind();await B.fade(async()=>{first=null;B.lock=false;await X.enter('desert');const o=s&&D.at(s);if(o){const l=o.lookAt||o.marker;X.put(o.x,o.z,l[0],l[1])}},900,'#d9a261');storm=0;B.lock=false};D.blow=blow;
B.onPopulate.push(z=>{if(z==='desert'){N.seed=X.zone.seed>>>0;retry=0;storm=0;lx=1e9;if(ws)clearVis();else open()}});const clearVis=()=>{for(const p of N.peers.values())p.c=null};
B.onLeave.push(z=>{if(z==='desert')setTimeout(()=>{if(B.zone!=='desert')shut()},50)});addEventListener('pagehide',shut);
})();
