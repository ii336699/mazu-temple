/* 大任務一：火車修復（上）。認識、找毛病、請房客搬家、八個零件。全部在現場玩。 */
(()=>{'use strict';
const B=window.BD,{X,T,V,W,S,clamp,ease,lerp,pick,wrap,mat,mesh,box,cyl,ball,sfx}=B,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2}=Math;
const gy=(x,z)=>X.zone.ground(x,z),st=B.MAIN.train.steps,LP=(x,y,z)=>W.loco.localToWorld(V(x,y,z)),TP=(x,y,z)=>W.tender.localToWorld(V(x,y,z));
const TZ=()=>{const n=B.byName('鐵枝伯');return n?[n.x,n.z]:[75,23.6]};
const metal=(c,m=.6,r=.35)=>mat(c,{metalness:m,roughness:r});
/* ---------- 八個零件的小模型 ---------- */
const PM={
 銅板(){const g=new T.Group(),m=metal('#d9793f',.65,.3),p=mesh(new T.CylinderGeometry(.62,.62,.035,30,1,false,0,1.5),m,0,0,0,0,0,PI/2);p.scale.set(1,14,1);g.add(p);p.position.set(0,-.45,0);for(const [x,z] of[[-.2,-.35],[.2,-.35],[-.2,.35],[.2,.35]])g.add(ball(metal('#f0b070'),.035,x,.12,z,8));return g},
 煤(){const g=new T.Group();g.add(box('#7a5232',.62,.3,.44,0,.15,0));for(let i=0;i<9;i++)g.add(mesh(new T.IcosahedronGeometry(.11+.03*(i%3),0),mat('#26222a',{roughness:.45}),-.2+.2*(i%3),.33+.03*(i%2),-.12+.12*floor(i/3)));return g},
 齒輪(){const g=new T.Group(),m=metal('#c9a24a');g.add(cyl(m,.24,.24,.09,0,.05,0,0,0,0,24),cyl('#4a3a2a',.08,.08,.1,0,.052,0));for(let i=0;i<10;i++){const t=box(m,.09,.09,.09,.27*cos(i*.628),.05,.27*sin(i*.628));t.rotation.y=-i*.628;g.add(t)}return g},
 水(){const g=new T.Group();g.add(cyl('#8a5a34',.22,.17,.34,0,.17,0,0,0,0,18),cyl(mat('#7fc4d8',{roughness:.1}),.2,.2,.02,0,.32,0,0,0,0,18),mesh(new T.TorusGeometry(.2,.012,6,18,PI),'#4a4a52',0,.33,0));for(const y of[.08,.27])g.add(mesh(new T.TorusGeometry(.185+y*.12,.012,5,20),'#4a4a52',0,y,0,PI/2));return g},
 汽笛(){const g=new T.Group(),m=metal('#e6bd4e',.7,.25);g.add(cyl(m,.16,.18,.07,0,.035,0,0,0,0,18));[[-.08,.36],[.08,.44],[-.08,.29],[.08,.5]].forEach(([x,h],i)=>{g.add(cyl(m,.05,.05,h,x,.07+h/2,i>1?.08:-.08,0,0,0,12),box('#2a1c14',.06,.025,.02,x,.16,(i>1?.08:-.08)+.045))});return g},
 車頭燈(){const g=new T.Group();g.add(cyl(metal('#e6bd4e'),.23,.18,.2,0,.23,0,PI/2,0,0,24),cyl(mat('#fff3c4',{emissive:'#ffcf6b',emissiveIntensity:.5}),.19,.19,.03,0,.23,.1,PI/2,0,0,24),box('#3a2d2a',.2,.06,.2,0,.03,0),cyl('#3a2d2a',.03,.03,.1,0,.08,0));return g},
 枕木(){const g=new T.Group();for(let i=0;i<3;i++)g.add(box(['#6d4630','#7a5038','#64402c'][i],.95,.13,.2,0,.07+(i===2?.14:0),i===2?0:(i?-.13:.13)));return g},
 煞車皮(){const g=new T.Group(),p=mesh(new T.TorusGeometry(.3,.085,8,18,1.7),metal('#5a5560',.4,.6),0,-.12,0,0,0,.72);p.scale.z=1.5;g.add(p,box(metal('#c98246'),.12,.1,.2,0,.27,0));return g}};
B.partModel=n=>{const g=PM[n]();B.fuse(g);return g};
const NEED=['銅板','煤','齒輪','水','汽笛','車頭燈','枕木','煞車皮'];
/* ---------- 火車現在的樣子：壞掉時身上塞著奇怪的東西 ---------- */
const FIX={ /* 火車上的位置 [是不是煤水車, x,y,z] */
 銅板:[0,-.7,2.35,-.94],煤:[1,-2.6,2.5,0],齒輪:[0,.42,.75,-1.2],水:[1,-.9,1.35,-1.12],汽笛:[0,.42,3.22,0],車頭燈:[0,-3.92,2.35,0],枕木:[0,-6.2,-.1,0],煞車皮:[0,2.2,.7,-1.18]};
const at=n=>{const [k,x,y,z]=FIX[n];return k?TP(x,y,z):LP(x,y,z)};B.trainAt=at;
W.junk={};const BAD={
 銅板(){const g=new T.Group(),o=cyl('#c98f4f',.4,.4,.07,0,0,0,PI/2,0,0,22);g.add(o);for(let i=0;i<9;i++)g.add(ball('#4a2a1a',.045,.28*sin(i*2.4)*((i%3+1)/3),.28*cos(i*2.4)*((i%3+1)/3),-.045,7));return g},
 煤(){const g=new T.Group();for(const [x,z,r] of[[-1,.3,.42],[0,-.2,.48],[1.1,.2,.4]]){const m=ball('#3f8a45',r,x,-.1,z,18);g.add(m);for(let i=0;i<6;i++){const t=mesh(new T.TorusGeometry(r*1.005,.028,5,26),'#1f5a2c',x,-.1,z,0,i*.52);g.add(t)}g.add(cyl('#6d8a3a',.02,.02,.12,x,r-.06,z))}return g},
 齒輪(){const p=ball('#c9a06a',.2,0,0,0,12);p.scale.set(1.3,.95,.8);const g=new T.Group();g.add(p);for(let i=0;i<5;i++)g.add(ball('#8a6a3c',.02,.14*sin(i*2),.1*cos(i*3),-.15,6));return g},
 水(){const g=new T.Group();g.add(cyl(metal('#b88a3a'),.05,.05,.24,0,0,-.08,PI/2),cyl(metal('#b88a3a'),.045,.045,.14,0,-.06,-.2),box('#c9302c',.2,.03,.05,0,.08,-.08));return g},
 汽笛(){const g=new T.Group();g.add(cyl('#5a4a44',.05,.06,.34,0,.1,0),mesh(new T.ConeGeometry(.12,.2,12,1,true),mat('#5a4a44',{side:T.DoubleSide}),0,.33,0,PI));g.rotation.z=.4;return g},
 車頭燈(){const g=new T.Group();g.add(cyl('#3a2f2c',.27,.27,.12,0,0,0,0,0,PI/2,22));for(let i=0;i<4;i++)g.add(box('#8a7a6a',.005,.4,.012,-.065,0,0,i*.8));return g},
 煞車皮(){const g=new T.Group();g.add(box('#3f6a95',.34,.42,.09,0,0,0,0,0,.2),box('#fff6dc',.31,.39,.07,.01,0,.01,0,0,.2));return g}};
W.dressTrain=()=>{const done=S.train>=5;for(const k in W.junk)W.junk[k].parent?.remove(W.junk[k]);W.junk={};W.coal.visible=done;W.hatch=null;if(S.train<5)for(const n in BAD){const g=BAD[n](),[k,x,y,z]=FIX[n];B.fuse(g);g.position.set(x,y,z);(k?W.tender:W.loco).add(g);W.junk[n]=g}
 W.paint(S.train>=5);if(S.train>=5)for(const n of['銅板','汽笛','車頭燈','齒輪','煞車皮'])W.fit(n)};
/* 修好以後重新上漆：車身紅、鍋爐亮、金邊；車廂旁邊掛車名牌 */
W.paint=on=>{for(const [G,t] of[[W.loco,0],[W.tender,1]]){if(!G)continue;for(const m of G.children){const c=m.isMesh&&m.material.vertexColors&&!m.material.map&&m.geometry.attributes.color,p=c&&m.geometry.attributes.position;if(!c||c.count<200&&!t||m.userData.keep)continue;const o=m.userData.c0||(m.userData.c0=c.array.slice()),a=c.array;for(let i=0;i<c.count;i++){let r=o[i*3],g=o[i*3+1],b=o[i*3+2];if(on){const y=p.getY(i),x=p.getX(i),k=r+g+b;if(abs(r-.7)<.02&&abs(g-.45)<.02){r=.93;g=.6;b=.17}else if(k<.3&&r<.12){if(!t&&y>1.18&&y<3.1&&x>-3.95&&x<2.1){r=.27;g=.026;b=.026}else{r=.035;g=.032;b=.045}}else if(abs(r-.38)<.02||abs(r-.13)<.015||abs(r-.24)<.02){r=.42;g=.05;b=.04}else if(abs(r-.12)<.015&&g>.15){r=.05;g=.2;b=.19}}a[i*3]=r;a[i*3+1]=g;a[i*3+2]=b}c.needsUpdate=true}}
 W.plate?.parent?.remove(W.plate);W.plate=null;if(on&&W.loco){const g=new T.Group();for(const s of[-1,1]){const b=B.board('赤砂號',1.5,.4,{bg:'#7a1c1c',fg:'#ffe9b0',line:'#e6bd4e'});b.position.set(2.65,1.72,s*1.13);b.rotation.y=s>0?0:PI;const n=B.board('９０５',.62,.26,{bg:'#241c24',fg:'#ffe9b0',line:'#e6bd4e'});n.position.set(-.4,2.15,s*1.02);n.rotation.y=s>0?0:PI;g.add(b,n)}W.loco.add(g);W.plate=g}};
/* 三角彩旗：從 a 拉到 b */
B.bunting=(a,b,n=14,sag=.55)=>{const g=new T.Group(),C=['#c9302c','#ffd35c','#4a8a5a','#3f6a95','#fff6dc'],P=t=>V(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t));for(let i=0;i<n;i++){const p=P(i/n),q=P((i+1)/n),m=p.clone().lerp(q,.5),r=cyl('#f3e6c8',.012,.012,p.distanceTo(q),0,0,0,0,0,0,5);r.position.copy(m);r.quaternion.setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize());g.add(r);const s=new T.Shape([new T.Vector2(-.17,0),new T.Vector2(.17,0),new T.Vector2(0,-.36)]),f=mesh(new T.ShapeGeometry(s),mat(C[i%5],{side:T.DoubleSide}),m.x,m.y-.01,m.z);f.rotation.y=atan2(-(b[2]-a[2]),b[0]-a[0]);g.add(f)}B.fuse(g);return g};
W.fit=n=>{const [k,x,y,z]=FIX[n];if(W.junk[n]){W.junk[n].parent?.remove(W.junk[n])}if(n==='煤'){W.coal.visible=true;delete W.junk[n];return}if(n==='水'||n==='枕木'){delete W.junk[n];return}const g=B.partModel(n);g.position.set(x,y,z);if(n==='銅板'){g.rotation.set(-PI/2+.0,0,0);g.position.z+=.5;g.scale.setScalar(1)}if(n==='車頭燈'){g.rotation.y=-PI/2;g.position.y-=.24;g.position.x-=.02;g.scale.setScalar(1.25)}if(n==='齒輪')g.rotation.x=-PI/2;if(n==='汽笛'){g.position.y=2.98;g.scale.setScalar(1.15)}(k?W.tender:W.loco).add(g);W.junk[n]=g};
/* 雞窩：雞住在煙囪上 */
W.henNest=()=>{const g=new T.Group();for(let i=0;i<26;i++)g.add(cyl(['#c9a45a','#a8843c','#dcbf7a'][i%3],.012,.012,.6,.3*cos(i*2.4),.03*(i%4),.3*sin(i*2.4),PI/2,0,i*.9));B.fuse(g);return g};
B.onPopulate.push(z=>{if(z!=='badlands')return;W.dressTrain();if(S.train<3){W.nest=W.henNest();W.nest.position.set(-2.89,4.45,0);W.loco.add(W.nest);const p=LP(-2.89,4.5,0);B.hen.walk=null;B.hen.y=p.y;B.hen.x=p.x;B.hen.z=p.z;B.hen.G.position.copy(p);B.hen.home=[p.x,p.z]}});
/* ================= 第一步：認識鐵枝伯 ================= */
st.push({do:'到赤砂車站，找擦火車的老先生',at:TZ,who:'鐵枝伯',async run(id){await B.press(id,'跟老先生打招呼',TZ,3.6);const n=B.byName('鐵枝伯');
 await B.talk(id,['（一位老先生拿著抹布，在擦火車的輪子。）','鐵枝伯｜請退到線後面。車要來了。','你｜車……不是就在這裡嗎？','鐵枝伯｜對。它九年前就來了。',()=>{n.G.userData.pose='hips'},'鐵枝伯｜我是司機，叫我鐵枝伯。它是赤砂號。','鐵枝伯｜它沒有壞。它只是有點累。','（輪子掉了一顆螺絲。）',()=>{sfx.clang()},'鐵枝伯｜……有點累。']);
 const a=await B.ask(id,'鐵枝伯｜你會修火車嗎？',['會！','不會，但是我想幫忙','我會敲一敲']);await B.talk(id,[['鐵枝伯｜真的？那你比我厲害。','鐵枝伯｜我只會開，還有擦。'],['鐵枝伯｜好，老實。','鐵枝伯｜我也不會。我們兩個不會的，加起來說不定就會了。'],['鐵枝伯｜我這九年也是這樣修的。','鐵枝伯｜越敲掉越多。']][a].concat(['鐵枝伯｜以前這班車，去小鎮、去市集、去湖邊，每一站都有人等。','鐵枝伯｜後來沒人搭了，它就停在這裡。','鐵枝伯｜我想再開一次。一次就好。']));
 await B.talk(id,['你｜那我們一起把它修好。','（鐵枝伯把帽子戴正。）','鐵枝伯｜各位旅客，請先檢查車輛！','鐵枝伯｜哪裡怪怪的，你就敲一敲。']);n.G.userData.pose=''}});
/* ================= 第二步：找毛病 ================= */
const ODD={銅板:['鍋爐破了一個洞，用一片餅乾堵著','鐵枝伯：「很大片，我捨不得吃。」'],煤:['煤水車裡沒有煤，有三顆西瓜','鐵枝伯：「我種的。那裡曬得到太陽。」'],齒輪:['少了一個齒輪，卡著一顆馬鈴薯','鐵枝伯：「大小剛好。」'],水:['打開水龍頭，流出來的是沙子','鐵枝伯：「以前出來的是水。」'],汽笛:['拉一下汽笛。它說：噗','鐵枝伯：「它感冒了。」'],車頭燈:['車頭燈黑黑的，上面有人畫了一個笑臉','鐵枝伯：「小麥畫的。晚上看起來很有精神。」'],枕木:['前面的枕木踩下去會晃','鐵枝伯：「軟軟的，我以為比較舒服。」'],煞車皮:['煞車皮不見了，夾著一本筆記本','鐵枝伯：「沒關係，反正它沒有在動。」']};
st.push({do:'敲一敲火車，找出八個怪怪的地方',at:TZ,who:'鐵枝伯',async run(id){await B.press(id,'檢查火車',()=>[79,23],6);const b=W.bed;
 await B.stage(id,{cam:[82,b+2.7,28.5],look:[82,b+1.9,19],w:3.3,hint:'左右拖動看整台車。哪裡怪怪的，就點一下'},c=>{let x=81,tx=81,sx=0,mv=0,last=0;const found=new Set(S.part.odd||[]);const upd=()=>c.hint('怪怪的地方　'+found.size+' / 8');found.size&&upd();
  const smile=c.add(new T.Mesh(new T.TorusGeometry(.12,.018,6,16,PI),mat('#f6ecd2')));{const p=LP(-4.0,2.32,0);smile.position.copy(p);smile.rotation.set(0,PI/2,PI)}
  c.down=e=>{sx=e.clientX;last=e.clientX;mv=0};c.move=e=>{const d=e.clientX-last;last=e.clientX;mv+=abs(d);tx=clamp(tx-d*.018,72,89.5)};
  c.up=e=>{if(mv>14)return;const L=NEED.map(n=>at(n)),i=c.near(e,L,78);if(i>=0){const n=NEED[i];if(found.has(n)){sfx.knock(.7);return c.mid('這裡剛剛看過了',800)}found.add(n);S.part.odd=[...found];B.save();sfx.coin();c.mid(ODD[n][0],2300);setTimeout(()=>c.mid(ODD[n][1],2300,'low'),900);const p=L[i];B.pop(p.x,p.y,p.z,'#d9b07a',7,1,.05);if(n==='汽笛')B.tone(120,.5,'sawtooth',.1,0,70);if(n==='水')for(let k=0;k<12;k++)setTimeout(()=>B.pop(p.x,p.y-.15,p.z+.2,'#e0b070',2,.4,.045),k*90);if(n==='齒輪')W.junk[n].rotation.z+=.5;upd();if(found.size>=8)setTimeout(()=>c.done(true),3200);return}
   const h=c.hits(e,[W.loco,W.tender])[0];if(h){sfx.knock(.3+random()*.6);B.pop(h.point.x,h.point.y,h.point.z,'#8a6a5a',4,.7,.04);c.mid(pick(['咚。這裡很好','叩叩。很結實','鐵枝伯：「那裡沒事。」','掉了一點灰','鐵枝伯：「它怕癢，輕一點。」']),900)}const hp=B.toScreen(...LP(-2.89,4.8,0).toArray());if(hypot(hp[0]-e.clientX,hp[1]-e.clientY)<60){sfx.cluck(3);c.mid('煙囪裡有一隻雞。牠在瞪你',1400)}const cb=B.toScreen(...LP(2.6,3,-1).toArray());if(hypot(cb[0]-e.clientX,cb[1]-e.clientY)<60)c.mid('駕駛室裡面有人：「有人！」',1400)};
  c.tick=(dt,t)=>{x+=(tx-x)*min(1,dt*7);const k=clamp((x-85.5)/4);c.cam([lerp(x,93,k*.9),b+2.7-.3*k,lerp(28.5,23.4,k)],[lerp(x,84,k*.8),b+1.9,19],3.3);if(c.t>26&&found.size<8&&floor(t*1)%5===0&&floor((t-dt))%5!==0){const n=NEED.find(n=>!found.has(n)),p=at(n);B.pop(p.x,p.y+.2,p.z+.2,'#fff0c4',3,.5,.04)}};
  c.auto=()=>{NEED.forEach(n=>found.add(n));S.part.odd=[...found];c.done(true)}});
 await B.talk(id,['鐵枝伯｜八個地方。','鐵枝伯｜比我想的少。我以為有九個。','你｜那個煙囪裡的雞……','鐵枝伯｜啊，九個。','你｜還有駕駛室裡的人。','鐵枝伯｜……十個。'])}});
/* ================= 第三步：請房客搬家 ================= */
st.push({do:'請住在火車上的雞和小麥搬家',at:TZ,who:'鐵枝伯',async run(id){await B.press(id,'處理煙囪裡的雞',()=>[83,23],6);const b=W.bed,hen=B.hen;
 await B.talk(id,['鐵枝伯｜那隻雞住九年了。','鐵枝伯｜我跟牠談過三次，三次都是我道歉。','你｜用玉米呢？','鐵枝伯｜……你先走在前面。']);const BK=[66.5,24.6],bk=new T.Group();bk.add(cyl('#b8864a',.52,.4,.26,0,.13,0,0,0,0,20));const hs=W.henNest();hs.position.y=.22;bk.add(hs);B.extra(bk,BK[0],gy(...BK),BK[1]);W.basket=bk;
 await B.stage(id,{cam:[77,b+3.2,33],look:[76.5,b+1.3,20],w:5.2,p:{cam:[67.2,b+6.2,29.5],look:[67.2,b+1.3,20],w:3.1},hint:'點地上或車上放玉米，帶雞走到左邊的草籃。牠只看得到近的玉米'},c=>{let corn=[],left=9,to=null,p0=null,k=0,rest=.8;const h0=LP(-2.89,4.62,0),h=h0.clone();const say=()=>c.hint('玉米還有 '+left+' 顆');hen.own=()=>{};
  c.down=e=>{if(left<=0||c.fin)return;const ht=c.hits(e,[W.loco,W.tender]).find(q=>q.face&&q.face.normal.y>-.2);let p=ht&&ht.point;const g=c.onY(e,gy(77,24));if(!p&&g){p=V(g.x,gy(g.x,g.z)+.05,g.z);if(g.z<20.6||g.z>31)p=null}if(!p)return;left--;const o=c.add(new T.Group(),p.x,p.y+.05,p.z);o.add(cyl('#ffd35c',.07,.09,.3,0,0,0,PI/2),mesh(new T.ConeGeometry(.08,.2,8),'#6fa552',0,0,-.2,PI/2));corn.push(o);sfx.tap();say()};
  c.tick=(dt,t)=>{if(c.por){const cx=t<2.2?67.2:clamp(h.x-1.5,67.2,85);c.cam([cx,b+6.2,29.5],[cx,b+1.3,20],3.1);B.rig.k=2.6}if(to){k=min(1,k+dt*(1.5/max(.6,p0.distanceTo(to.position)))*1.4);const e=k,hh=max(0,p0.y-to.position.y)*.12+.5;h.lerpVectors(p0,to.position,e);h.y+=sin(e*PI)*hh;hen.G.userData.moving=true;hen.G.rotation.y=atan2(to.position.x-p0.x,to.position.z-p0.z);if(k>=1){c.take(to);corn=corn.filter(o=>o!==to);to=null;rest=.45;hen.G.userData.peck=.4;sfx.cluck(1)}}
   else{hen.G.userData.moving=false;rest-=dt;if(hypot(h.x-BK[0],h.z-BK[1])<2.6&&!c.fin){c.fin=1;to={position:V(BK[0],gy(...BK)+.34,BK[1])};p0=h.clone();k=0;setTimeout(()=>{sfx.good();c.done(true)},1500);return}if(rest<0){let q=null,bd=4;for(const o of corn){const d=hypot(o.position.x-h.x,o.position.z-h.z,(o.position.y-h.y)*.55);if(d<bd){bd=d;q=o}}if(q){to=q;p0=h.clone();k=0}else if(left<=0&&rest<-1.6){rest=.4;corn.forEach(o=>c.take(o));corn=[];left=9;c.mid('鐵枝伯又去拿了九顆玉米',1600,'low');say()}else if(corn.length&&rest<-2.4){rest=0;c.mid(pick(['太遠了，牠看不到','雞在看風景','雞假裝沒看到']),1100)}}}
   hen.x=h.x;hen.z=h.z;hen.y=h.y;hen.G.position.copy(h);B.animBeast(hen.G,t,dt)};
  c.end=()=>{hen.own=null};c.auto=()=>{h.set(BK[0],gy(...BK)+.34,BK[1]);c.fin=1;c.done(true)}});
 W.nest&&W.nest.parent?.remove(W.nest);[hen.x,hen.z]=BK;hen.y=gy(...BK)+.34;hen.home=BK;hen.G.position.set(BK[0],hen.y,BK[1]);
 const x=B.byName('小麥'),h=[...x.home];const c0=LP(4.6,.2,-2.6);x.G.position.y=gy(c0.x,c0.z);x.x=c0.x;x.z=c0.z;x.face=0;x.G.userData.pose='hips';
 await B.talk(id,['（駕駛室的門打開了。）','小麥｜這裡是祕密基地，不可以隨便進來。','你｜鐵枝伯要修火車。','小麥｜我是副鎮長，我要先開會。',async()=>{x.G.userData.headY=.5;await B.wait(900);x.G.userData.headY=-.5;await B.wait(900);x.G.userData.headY=0},'小麥｜會議說，要先給我一個新的祕密基地。']);
 for(;;){const i=await B.ask(id,'小麥｜你有推薦的嗎？',['木桶','郵筒','仙人掌後面','那個有牙齒的大石頭']);if(i===3)break;await B.talk(id,[['小麥｜木桶坐久了，我會變圓。'],['小麥｜郵筒阿郵每天都會打開來看。','小麥｜她看到我會很失望。'],['小麥｜試過了。','（小麥把褲子上的一根刺拔下來。）']][i])}
 await B.talk(id,['小麥｜……骨頭博士那邊的那個？','小麥｜裡面剛好可以坐一個人，外面還有兩根角。','（他想了很久。）','小麥｜會議通過了！',()=>{x.G.userData.pose='';x.G.userData.hop=1.1;sfx.good()},'小麥｜可是鐵枝伯，火車修好以後，我可以坐窗邊嗎？','鐵枝伯｜整排都給你。',async()=>{x.G.userData.run=1;await B.goTo(x,70,30,5);x.G.userData.run=0;[x.x,x.z]=h},'鐵枝伯｜好了，來找零件。','鐵枝伯｜銅板跟煤，礦場的銅伯那裡有。','鐵枝伯｜齒輪在風車上。水要去水輪那邊想辦法。','鐵枝伯｜汽笛……好像被阿風借走了。','鐵枝伯｜燈的事問燈婆，煞車皮問大角叔。','鐵枝伯｜枕木就在前面，我陪你敲。','你｜要從哪一個開始？','鐵枝伯｜都可以。它等得起。'])}});
/* ================= 第四步：八個零件，順序隨便 ================= */
const PART={};B.PART=PART;
const WHERE={銅板:['銅伯','問銅伯要銅板',()=>who('銅伯')],煤:['銅伯','跟銅伯去挖煤',()=>who('銅伯')],齒輪:['','抬頭看風車的齒輪',()=>[-37.6,-20.6]],水:['','看看水輪為什麼不轉',()=>[30.6,21.6]],汽笛:['阿風','問阿風汽笛的事',()=>who('阿風')],車頭燈:['燈婆','問燈婆車頭燈',()=>who('燈婆')],枕木:['','敲敲前面的枕木',()=>[93,22.4]],煞車皮:['大角叔','問大角叔煞車皮',()=>who('大角叔')]};
const who=n=>{const c=B.byName(n);return c&&[c.x,c.z]};
const left=()=>NEED.filter(n=>!S.part['p_'+n]);
st.push({do:()=>'找零件　'+(8-left().length)+' / 8',at:()=>{let b=null,d=1e9;for(const n of left()){const a=WHERE[n][2]();if(!a)continue;const q=hypot(a[0]-X.x,a[1]-X.z);if(q<d){d=q;b=a}}return b},async run(id){for(;;){const L=left();if(!L.length)break;const near=()=>WHERE[L.slice().sort((a,b)=>dist(a)-dist(b))[0]];const dist=n=>{const a=WHERE[n][2]();return a?hypot(a[0]-X.x,a[1]-X.z):999};B.goal={text:'找零件　'+(8-L.length)+' / 8\n還差　'+L.join('、'),at:()=>near()[2]()};
  const v=await B.choose(id,L.map(n=>({k:n,label:WHERE[n][1],at:WHERE[n][2],r:3.8})));const g=B.goal;B.goal=null;await PART[v.k](id);S.part['p_'+v.k]=1;B.save();sfx.fanfare();B.card3d(v.k);B.say('拿到　'+v.k,2600);await B.wait(700)}
 B.goal=null}});
/* 拿到零件時，零件在眼前轉一圈 */
B.cardOff=()=>{B.cardG?.parent?.remove(B.cardG);B.cardG=null};B.card3d=n=>{const g=PM[n]?B.partModel(n):n;if(!g||!g.isObject3D)return;B.cardOff();B.scene.add(g);B.cardG=g;let t=0;const f=dt=>{t+=.016;const c=X.camera;g.position.copy(V(0,-.12,-1.5).applyQuaternion(c.quaternion)).add(c.position);g.rotation.y=t*3;g.scale.setScalar(.9*ease(min(1,t*2.4))*ease(min(1,(2.3-t)*3)));if(t<2.3&&g.parent&&B.scene===g.parent)requestAnimationFrame(f);else g.parent?.remove(g)};f()};
})();
