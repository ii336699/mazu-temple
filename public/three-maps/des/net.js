/* 無盡沙漠：大家在同一片沙漠（伺服器在 src/desert.js）。
   進來以前先問伺服器現在是哪一片沙漠（種子）、沉船挖出來了沒；連不上就當成自己一個人的沙漠，照樣玩得完。
   D.net.phase：hunt 還在找船、dig 找到了正在挖、rig 沙子清完了大家在拉桅杆、done 完成。
   12/26 主委「沙漠地形如果一直變 那前面進去的玩家跟後面進去玩家會怎麼樣 他們怎麼一起解沈船」：
   ．找船、挖船、拉桅杆的時候，沙丘完全不會變。早來晚來的人看到同一片沙丘、同一個坑、一樣的深度，沒有人在也會留著。
   ．船挖好 12 分鐘以後才換第一次，之後每兩小時換一次，時間到大家一起換；船跟著搬到新的地方，不用再挖。
   ．換的時候還在講話、解謎的人會晚一點才換（D.stay）。這段時間兩邊地形不一樣，走路和洞都帶著「哪一片」的號碼（N.tag），只看得到同一片的人和洞。
   ．進來的時候連不上，先給他自己的沙漠；每隔一下就再試，連上了就把他帶過來。
   12/26 18:25 主委「一個月一次」：每個月 1 號晚上 8 點聖甲大掃除，船又被推走、埋起來，大家再找一次、再挖一次（什麼時候埋在 src/desert.js 的 sweepAt）。
   N.round 第幾次、N.sweep 下一次什麼時候、N.past 以前的船員、N.owed 上一次有挖還沒領謝禮。 */
(()=>{'use strict';
const D=window.DES,{B}=D,{T,X,clamp,wrap,pick,sfx}=B,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2}=Math,S=D.S;
const N=D.net={phase:'done',seed:0,next:0,skew:0,pieces:[],clues:[],wood:[],pct:0,hits:0,holes:[],top:[],mine:0,peers:new Map(),online:false,offline:true,site:null,cells:null,rocks:[],arts:{},rig:0,log:[],dbg:0,round:1,sweep:0,past:[],owed:0,redo:0};
const base=location.origin;const L=N.on=[];N.emit=(k,o)=>{for(const f of L)try{f(k,o)}catch(e){console.error(e)}};
if(!S.uid){S.uid=Array.from({length:16},()=>'0123456789abcdef'[floor(random()*16)]).join('');D.save()}if(!S.nm){S.nm='香客'+(100+floor(random()*900));D.save()}
const myName=()=>{let n='';try{n=(JSON.parse(localStorage.getItem('mz.me')||'null')||{}).name||''}catch{}n=String(n).replace(/[<>&"'\s]/g,'');return [...(n||S.nm)].slice(0,10).join('')}; /* 用香客在廟裡的名字 */
const take=o=>{N.phase=o.phase;N.next=o.next||0;N.skew=(o.now||Date.now())-Date.now();N.pieces=o.pieces||[];N.clues=o.clues||[];N.wood=o.wood||[];N.pct=o.pct||0;N.hits=o.hits||0;N.site=o.site||null;N.cells=o.cells||null;N.rocks=o.rocks||[];N.arts=o.arts||{};N.rig=o.rig||0;N.top=o.top||N.top;N.foundBy=o.foundBy||'';N.want=o.seed>>>0;N.pit=!!o.site;N.round=o.round||1;N.sweep=o.sweep||0;N.past=o.past||[]};
/* walker.js 進沙漠以前會等這個 */
const ask=async ms=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(base+'/des/state',{signal:c.signal,cache:'no-store'}),o=await r.json();if(!o||!o.phase)throw 0;return o}finally{clearTimeout(t)}};
let first=null;D.world=async()=>{if(!first||Date.now()-first.at>4000){try{take(await ask(3500));N.offline=false;first={at:Date.now()}}catch{N.offline=true;N.phase='done';N.pit=false;N.want=0;N.next=0}}N.redo=0;if(N.offline)return {};N.seed=N.want;return {seed:N.want,wreck:N.phase==='done'&&!N.pit,swells:N.want===D.HUNT?D.swells:null}};
/* 下一次大掃除是什麼時候（台灣時間）；soon：三天以內 */D.sweepText=()=>{const d=new Date(N.sweep+288e5),h=d.getUTCHours(),m=d.getUTCMinutes();return N.sweep?(d.getUTCMonth()+1)+' 月 '+d.getUTCDate()+' 日'+(h===20&&!m?'晚上 8 點':' '+h+':'+String(m).padStart(2,'0')):''};D.sweepSoon=()=>N.phase==='done'&&N.sweep>0&&N.sweep-Date.now()-N.skew<3*864e5;
D.hello=()=>{document.body.classList.toggle('desnet',!N.offline);return N.offline?'現在連不上大家的沙漠，先自己逛逛。連上了，會帶你過去。':N.phase==='hunt'?(N.round>1?'聖甲大掃除，船又被推走了。':'')+'大家正在一起找沉船。船長的畫，找到 '+N.pieces.length+' 片了。':D.sweepSoon()?D.sweepText()+'，聖甲要大掃除，船會再被埋起來。':N.phase==='dig'?'沉船找到了，大家正在一起挖，挖出 '+floor(N.pct*100)+'%。':N.phase==='rig'?'沉船挖出來了，大家正在拉桅杆，快去幫忙！':'大家都在這片沙漠裡。'};
/* 這一片沙漠的號碼：跟伺服器一樣，種子的後 16 位 */const tag=N.tag=()=>N.seed&65535,/* 沒有號碼的（還開著舊頁面的人）照樣看得到 */here=a=>!a||a===tag();N.here=h=>here(h[3]);
N.boat=()=>N.phase==='done'&&!N.pit; /* 地圖上看得到整艘船 */
/* ---------- 連線 ---------- */
let ws=null,tries=0,retry=0;const send=N.send=o=>{if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return true}return false};
const open=()=>{if(N.offline||ws||B.zone!=='desert')return;let w;try{w=new WebSocket(base.replace(/^http/,'ws')+'/des/ws?id='+S.uid+'&n='+encodeURIComponent(myName()))}catch{return}ws=w;w.onopen=()=>{tries=0;N.online=true;if(S.maps&&S.maps.length)send({t:'km',ids:S.maps.map(m=>m.id)})};w.onmessage=e=>{let o;try{o=JSON.parse(e.data)}catch{return}if(ws===w)got(o)};w.onclose=e=>{if(ws!==w)return;ws=null;N.online=false;clearPeers();if(e.code!==4001&&B.zone==='desert')retry=2+min(20,2**tries++)+random()*2}};
const shut=()=>{const w=ws;ws=null;N.online=false;clearPeers();if(w)try{w.close()}catch{}};
const say=(s,ms=3600)=>{N.log.push([Date.now(),s]);if(N.log.length>30)N.log.shift();if(!B.lock&&!(B.play&&!B.play.walk))B.say(s,ms)};N.say=say;
const NAMES={gate:'風沙石門',falcon:'隼神方尖碑',oasis:'回音綠洲',pyramid:'沉砂金字塔',tomb:'金面王室',sundial:'日影石柱',orrery:'追日星盤',scarab:'金甲蟲聖池',dhow:'沉船',bazaar:'棗椰市集',sphinx:'守日獅身像',pylons:'太陽神殿',light:'燈塔',village:'鴿子村',kiosk:'湖邊涼亭',quarry:'採石場',colossi:'兩尊大石像',avenue:'公羊大道',fallen:'倒下的大石像'};N.NAMES=NAMES;
/* 伺服器已經是另一片沙漠了，我這邊還沒換（在船長室、在講話、或是風正要來）：眼前這一片先不要動，只記得該換了。真的換的時候 D.world 會把新的整份拿回來 */
const more=o=>{if(o.dbg!=null)N.dbg=o.dbg;if(o.owed!=null)N.owed=o.owed;if(o.holes)N.holes=o.holes.map(h=>[h[0],h[1],h[2]-N.skew,h[3]]);if(o.peers){clearPeers();for(const [i,n,p] of o.peers){peerJoin(i,n);if(p)peerMove(i,p)}}};
const OLD=['c','say','rig','art','b'];
function got(o){const k=o.t;if(B.zone==='desert'&&o.seed!=null&&(o.seed>>>0!==N.seed||o.phase==='hunt'&&N.phase!=='hunt')){N.want=o.seed>>>0;N.redo=1;more(o);return}if(B.zone==='desert'&&N.redo&&OLD.includes(k))return;
 if(k==='p')peerMove(o.i,o.p);else if(k==='j')peerJoin(o.i,o.n);else if(k==='l')peerGone(o.i);
 else if(k==='h'){N.holes.push([o.x,o.z,o.at-N.skew,o.s]);N.emit('hole',o);const p=N.peers.get(o.i);if(p)p.act=1.6}
 else if(k==='s'){take(o);if(o.mine!=null)N.mine=o.mine;more(o);N.emit('state',o)}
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
const peerMove=(i,a)=>{if(i===S.uid)return;let p=N.peers.get(i);if(!p){peerJoin(i,'香客');p=N.peers.get(i)}p.x=a[0];p.z=a[1];p.f=a[2];p.a=a[3]|0;p.s=a[4];p.at=Date.now()};N.same=p=>p.x!=null&&here(p.s);
/* 別的玩家也不要突然出現、突然不見：從揚起來的沙裡走出來，離開的時候也是 */const puff=n=>{if(hypot(n.x-X.x,n.z-X.z)<42)for(let i=0;i<4;i++)B.pop(n.x+(Math.random()-.5)*.6,D.gy(n.x,n.z)+.25+Math.random()*.8,n.z+(Math.random()-.5)*.6,Math.random()<.5?'#e3b074':'#efcb95',4,1.1,.15,1.2)};const drop=p=>{const n=p.c;if(!n)return;p.c=null;n.bye=1;puff(n);setTimeout(()=>B.gone(n),420)};const peerGone=i=>{const p=N.peers.get(i);if(p){drop(p);N.peers.delete(i)}};const clearPeers=()=>{for(const p of N.peers.values())drop(p);N.peers.clear()};
const make=p=>{const G=B.makeFolk('peer',lookOf(p.i)),n=B.put('peer',p.x,p.z,{G,name:'\u200b'+p.n,exact:1});n.peer=1;n.k=.01;puff(n);n.own=(t,dt)=>{n.k=n.bye?max(.01,n.k-dt*3):min(1,n.k+dt*2.8);G.scale.setScalar(n.k*n.k*(3-2*n.k)+.001);const u=G.userData,dx=p.x-n.x,dz=p.z-n.z,d=hypot(dx,dz);if(d>14){n.x=p.x;n.z=p.z}else if(d>.05){const v=min(d,max(1.2,d*1.6)*dt);n.x+=dx/d*v;n.z+=dz/d*v}u.moving=d>.22;n.face=u.moving?atan2(dx,dz):PI-p.f;p.act=max(0,p.act-dt);/* a：1 挖沙、3 拉桅杆 */if(p.a&&Date.now()-p.at<30000&&!u.moving)p.act=max(p.act,.3);u.pose=p.act>0&&!u.moving?'dig':'';const y=D.gy(n.x,n.z);G.position.set(n.x,G.position.y+(y-G.position.y)*min(1,dt*12),n.z);G.rotation.y+=wrap(n.face-G.rotation.y)*min(1,dt*9);B.animFolk(G,t,dt);if(p.act>0&&!u.moving){const w=sin(t*9);G.rotation.x=.16+.12*w;G.userData.speak=0}else G.rotation.x*=.8};p.c=n;return n};
/* ---------- 每一格 ---------- */
let tick=0,lx=0,lz=0,lf=0,beat=0,storm=0,hideT=0,again=6,asking=0,warned=0,touch=Date.now();for(const e of['pointerdown','pointermove','keydown','wheel'])addEventListener(e,()=>{touch=Date.now()},{capture:true,passive:true});
/* 沙丘要換位置，先等他把手邊的事做完：講話、解謎、小任務，還有人在船長室、金字塔裡面的時候。四分鐘沒碰畫面的人就不等了 */
D.stay=()=>Date.now()-touch<4*60e3&&!!(D.busyNow()||X.zone.room||D.inPyr&&D.inPyr());
D.tick.push((t,dt)=>{if(N.offline){/* 自己一個人的沙漠：每隔一下再試一次 */again-=dt;if(again<0&&!asking&&!storm){again=20;asking=1;ask(6000).then(()=>{N.back=1},()=>{N.back=0}).then(()=>{asking=0})}if(N.back&&!storm&&!D.stay()){N.back=0;storm=1;blow('連上了，大家的沙漠就在前面')}return}if(!ws){retry-=dt;if(retry<=0){retry=6;open()}}
 tick-=dt;beat+=dt;if(tick<0&&N.online&&!D.inside&&!D.away){tick=.7;const mv=hypot(X.x-lx,X.z-lz)>.25||abs(wrap(X.yaw-lf))>.35;if(mv||beat>26){beat=0;lx=X.x;lz=X.z;lf=X.yaw;send({t:'p',x:+X.x.toFixed(2),z:+X.z.toFixed(2),f:+X.yaw.toFixed(2),a:D.doing?D.doing():0,s:N.seed})}}
 hideT-=dt;if(hideT<0){hideT=.5;for(const p of N.peers.values())if(p.c&&!N.same(p))drop(p);const near=[...N.peers.values()].filter(N.same).map(p=>[hypot(p.x-X.x,p.z-X.z),p]).sort((a,b)=>a[0]-b[0]);near.forEach(([d,p],i)=>{if(i<SHOW&&d<75){if(!p.c)make(p)}else drop(p)});for(const p of N.peers.values())if(p.c)p.c.G.visible=!(B.play&&!B.play.walk)&&!(B.lock&&B.rig)}
 /* 沙丘換位置：大家一起換 */const now=Date.now()+N.skew;if(N.next&&N.phase==='done'&&!D.busyNow()){const left=N.next-now,sw=N.next===N.sweep;for(const [k,a,b,s] of [['m',5e3,60e3,sw?'再過一分鐘，聖甲就要大掃除了。船會被推走、埋起來':'再過一分鐘，沙丘就要換位置了'],['t',3*60e3,10*60e3,sw?'再過 '+max(4,Math.ceil(left/60e3))+' 分鐘，聖甲就要大掃除了。想看船的人快去看':'']])if(s&&left>a&&left<b&&warned!==k+N.next){warned=k+N.next;say(s,5200);break}}
 if((N.next&&now>N.next+800||N.redo||N.seed!==N.want)&&!storm&&!D.stay()){storm=1;blow(N.phase==='done'&&N.sweep&&now>=N.sweep?'聖甲大掃除！全部的沙推一遍！':'')}});
D.busyNow=()=>!!(B.lock||B.play||D.inside||D.side||B.rig||document.querySelector('#bd .book').offsetParent||D.panel);
const spotNow=()=>{/* 在船上、船旁邊：換了以後還是在船旁邊；船被埋起來了，就在最近的另一個地方 */const v=D.vessel&&D.vessel(),L=[];if(v&&hypot(v.x-X.x,v.z-X.z)<24)L.push('dhow');for(const o of X.zone.landmarks.filter(o=>o.spot&&o.spot!=='dhow').sort((a,b)=>hypot(a.x-X.x,a.z-X.z)-hypot(b.x-X.x,b.z-X.z)))L.push(o.spot);const w=D.at('dhow');if(w&&L[0]!=='dhow'){const n=D.at(L[0]);if(!n||hypot(w.x-X.x,w.z-X.z)<hypot(n.x-X.x,n.z-X.z))L.unshift('dhow')}return L};
const blow=async why=>{const s=spotNow();B.lock=true;B.say(why||'起風了，沙丘要換位置了',2600);sfx.wind();await B.fade(async()=>{first=null;B.lock=false;await X.enter('desert');const o=s.map(k=>D.at(k)).find(Boolean);if(o){const l=o.lookAt||o.marker;X.put(o.x,o.z,l[0],l[1])}},900,'#d9a261');storm=0;B.lock=false};D.blow=blow;
B.onPopulate.push(z=>{if(z==='desert'){N.seed=X.zone.seed>>>0;retry=0;storm=0;lx=1e9;if(ws)clearVis();else open()}});const clearVis=()=>{for(const p of N.peers.values())p.c=null};
B.onLeave.push(z=>{if(z==='desert')setTimeout(()=>{if(B.zone!=='desert')shut()},50)});addEventListener('pagehide',shut);
})();
