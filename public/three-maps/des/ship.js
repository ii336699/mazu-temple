/* 無盡沙漠：大任務二「早上開船，下午開沙」。棗娘不知道自己為什麼這樣講話；解開船長室的圖騰鎖、把航海圖拼回去、在海市蜃樓上開一次真的曜砂號。
   12/25 晚上改版：小船換成大家挖出來的大船（vessel.js 的 D.sail），船長室真的走得進去。 */
(()=>{'use strict';
const D=window.DES,{B}=D,{T,V,X,clamp,ease,lerp,pick,wrap,sfx,mat,mesh,box,cyl,ball}=B,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2}=Math,S=D.S,N=D.net,Z=D.PZ,st=D.MAIN.ship.steps,SC=window.Sunscarab,U=n=>n.G.userData;
/* ---------- 大家現在在哪裡 ---------- */
/* 木板的另一頭（沙子上） */
const foot=(dx=0,dz=1)=>{const v=D.vessel();return v?D.near(v.x+SC.PX+dx,v.z+v.wk.end+dz,6):null};D.shipFoot=foot;
D.posts.push(name=>{if(!D.done('water')||D.done('ship'))return;const n=S.n.ship,v=D.vessel();if(n<1)return;if(!v){/* 還在挖：小砂在坑邊看大家挖 */const P=D.pit&&D.pit();if(name==='小砂'&&P&&n<4)return {at:D.near(P.x+9,P.z+17,8),face:[P.x,P.z]};return}
 if(name==='小砂'){if(n===4)return {at:D.aboard(1.2,2.6),face:D.aboard(-6,1)};if(n<4){const a=foot(2.2,.6);return {at:a,face:[v.x,v.z]}}}if(n===4&&name==='棗娘')return {at:D.aboard(3.1,1.9),face:D.aboard(-6,1)};if(n===4&&name==='聖甲'){const a=foot(-2.2,.8);return {at:a,face:[v.x,v.z]}}});
N.on.push(k=>{if(['found','rigging','done','state'].includes(k))setTimeout(()=>{if(B.zone==='desert'&&!D.busyNow())D.settle()},k==='done'?5200:900)});
/* ---------- 1 棗娘 ---------- */
st.push({do:'到棗椰市集，看看是誰在喊',async run(id){D.set('到棗椰市集找棗娘');await D.meet(id,'棗娘');const n=B.byName('棗娘');
 await B.talk(id,[()=>{U(n).shout=1.6},'棗娘｜起錨囉——！左舷的客人往後站！不要擠！','（市集裡只有你一個人。）','你｜你為什麼這樣講話？','棗娘｜我阿嬤就這樣講啊。','你｜那你阿嬤為什麼這樣講？','棗娘｜因為我阿嬤的阿嬤這樣講。',null,'棗娘｜我們家還傳了一個東西，你看得懂嗎？','（她指著胸口那個木頭圈圈。）','你｜這是船舵，開船用的。','棗娘｜船是什麼？','你｜在海上走的。','棗娘｜海是什麼？']);
 const i=await B.ask(id,'棗娘｜海是什麼？',['就是很多很多水','比綠洲多一點點']);await B.talk(id,[...(i?['棗娘｜一點點是多少？','你｜……到看不完的那種一點點。']:['棗娘｜比綠洲還多？','你｜比綠洲多一點點。']),'棗娘｜哇。',null,...(D.vessel()?['棗娘｜小砂說，大家從沙子裡挖出一個木頭做的大東西，跟這個圈圈很像。','棗娘｜你去看看好不好？我走沙丘會暈。']:N.phase==='dig'?['棗娘｜小砂說，沙子底下有一個木頭做的大東西，大家正在挖。','棗娘｜你也去幫忙好不好？我走沙丘會暈。']:['棗娘｜小砂說，沙子底下埋著一個木頭做的大東西，跟這個圈圈很像。','棗娘｜可是沒有人知道埋在哪裡。大家都在找。','棗娘｜你也去找好不好？我走沙丘會暈。']),'你｜沙丘又不會動。','棗娘｜會動啊，每天都不一樣，搖來搖去的。'])}});
/* 船要大家一起挖出來。還沒挖好就在這裡等，這段時間可以去玩小任務 */
const waitBoat=async id=>{if(D.vessel())return;const txt=()=>N.phase==='hunt'?'沉船還埋在沙子裡\n先看市集公告板上的畫，跟大家一起找':N.phase==='dig'?'找到沉船了，過去跟大家一起挖':'沉船快好了',at=()=>N.phase==='hunt'?D.boardSpot():D.pit()?[D.pit().x,D.pit().z+16]:null;while(!D.vessel()){D.set(txt(),at()?at:null);await B.wait(700);B.alive(id)}D.settle()};
/* ---------- 2 小砂的尺、船長室的圖騰鎖 ---------- */
const ruler=()=>{const G=new T.Group();G.add(box('#2f6fc0',.9,.12,.03,0,.42,0,0,0,.3));for(let i=0;i<9;i++)G.add(box('#e8f2ff',.012,i%2?.04:.07,.034,-.38+.094*i,.42-.115+.029*i+.05,0,0,0,.3));return G};
/* 敲沙子聽聲音：越近越大聲。敲太多下，尺會被沙子帶走 */
const tapHunt=(id,c0,face)=>{const y=D.gy(...c0),a=face;return B.stage(id,{cam:[c0[0]+sin(a)*4.6,y+5.2,c0[1]+cos(a)*4.6],look:[c0[0],y,c0[1]],w:5.4,hint:'敲敲沙子，越近聲音越大',p:{w:4.9}},c=>{const R=2.25,MAX=8;let tx=0,tz=0,n=0,busy=false,lost=0;const dots=[],hide=()=>{const q=random()*6.28,d=.6+random()*1.5;tx=c0[0]+cos(q)*d;tz=c0[1]+sin(q)*d;n=0;dots.splice(0).forEach(o=>c.take(o));c.hint('敲敲沙子，越近聲音越大　還可以敲 '+MAX+' 下')};hide();
 const hit=async(x,z)=>{if(busy||c.over)return;const e=hypot(x-tx,z-tz),near=clamp(1-e/2.6);n++;B.pop(x,D.gy(x,z)+.1,z,'#e3b074',5,.9,.07);sfx.knock(near);const ring=c.add(mesh(new T.RingGeometry(.16,.23,26),new T.MeshBasicMaterial({color:new T.Color().setHSL(lerp(.58,.02,near),.85,.55),transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false}),0,0,0,-PI/2),x,D.gy(x,z)+.05,z);dots.push(ring);
  if(e<.4){busy=true;B.mid('叩！就是這裡',1000);await c.wait(500);const o=c.add(ruler(),tx,D.gy(tx,tz)-.5,tz);for(let i=0;i<22;i++){o.position.y+=.06;B.pop(tx,D.gy(tx,tz)+.1,tz,'#d9a261',2,1.8,.1);if(i%5===0)sfx.dirt();o.rotation.y+=.05;await c.wait(45)}sfx.good();B.mid('一把藍色的尺',1300);await c.wait(1100);c.done(lost+1);return}
  if(n>=MAX){busy=true;lost++;sfx.wind();B.mid('風一吹，沙子又換了位置',1500);await c.wait(1300);hide();busy=false;return}c.hint('敲敲沙子，越近聲音越大　還可以敲 '+(MAX-n)+' 下');B.mid(near>.74?'叩叩叩！':near>.5?'叩叩':near>.25?'叩':'沙沙',700,'sm')};
 c.down=e=>{const g=c.onY(e,y+.05);if(!g)return;if(hypot(g.x-c0[0],g.z-c0[1])>R+.6){B.mid('再過來一點',600,'sm');return}hit(g.x,g.z)};c.auto=()=>hit(tx+(random()-.5)*.2,tz+(random()-.5)*.2)})};
st.push({do:'到沉船那裡找小砂',async run(id){await waitBoat(id);D.settle();D.set('到沉船那裡找小砂');await D.meet(id,'小砂');const n=B.byName('小砂');
 if(!S.part.ruler){await B.talk(id,['小砂｜不要動！你踩到我的尺了！','（你抬起腳。沒有尺。）','小砂｜……奇怪，又不見了。','小砂｜你看！大家一起挖出來的！',N.mine>0?'小砂｜你也有挖，我有看到。你挖得很圓。':'小砂｜你來晚了，不過沒關係，船又不會跑。','（船動了一下。）','小砂｜……應該不會跑。',null,'小砂｜我想量它有多長，可是我的尺掉在沙子裡了。','小砂｜你敲敲看，越近，聲音越大。']);const c0=D.near(n.x+1.8,n.z+2.4,5);await tapHunt(id,c0,atan2(X.x-c0[0],X.z-c0[1]));
  await B.talk(id,[()=>{U(n).hop=1.6;U(n).laugh=1.4;sfx.fanfare()},'小砂｜啊啊啊啊啊啊啊啊啊！！！！！！','小砂｜我的尺！！！！！！','你｜……挖到那麼大的船，你也沒有這樣叫。','小砂｜這上面有寫我的名字！']);S.part.ruler=1;D.save()}
 await B.talk(id,['小砂｜走，我們上船。船長室的門打不開，上面有四個會轉的圖騰。','小砂｜我試了三百次。','你｜有記下來嗎？','小砂｜……下次會記。']);const at=()=>D.aboard(...D.SHIPAT.DOOR);D.go(n,...D.aboard(2.7,.2),{v:3.2,face:D.aboard(5,1.2)});D.set('走木板上船，看看船長室的門',at);await D.press(id,'看看船長室的門',at,2.6);
 const w=at(),y=D.vessel().keel+SC.deck(...D.SHIPAT.DOOR);const r=await Z.lock(id,{at:[w[0]+.8,w[1]],face:-PI/2,y,lift:1.75,sc:.21});S.hub=S.hub||{};S.hub.open=1;D.save();await D.stars('lock',r,'門開了');await B.talk(id,['小砂｜開了！你怎麼知道的？','你｜鎖會說它對了幾個。','小砂｜鎖會說話？我怎麼都沒聽到。']);delete S.part.ruler}});
/* ---------- 3 船長室：日誌、撕破的航海圖 ---------- */
st.push({do:'進船長室看看',async run(id){await waitBoat(id);S.hub=S.hub||{};S.hub.open=1;const at=()=>D.aboard(...D.SHIPAT.DOOR),n=B.byName('小砂'),[rx,rz]=D.CABIN;D.set('上船，進船長室看看',at);
 try{if(!D.cabin()){await D.press(id,'進船長室',at,2.6);const v=D.vessel();if(hypot(n.x-X.x,n.z-X.z)>8)D.go(n,...D.aboard(2.7,.2),{v:5});await D.enterCabin({mates:[['小砂',rx+1.4,rz-.9,[rx+3.2,rz-2.2]]]})}
 await B.talk(id,['（門後面沒有寶藏。有一張床、一張桌子，和一本很厚的本子。）','小砂｜航海日誌！']);D.set('看看桌上的航海日誌',()=>[rx+2.9,rz-1.2]);await D.press(id,'看航海日誌',()=>[rx+2.9,rz-1.2],2.2);
 for(const [t,s] of D.LOG.slice(0,2))await B.letter(id,t,s);await B.talk(id,['小砂｜早上開船，下午開沙？','你｜所以這裡以前，是海。','（小砂沒有說話。她看著窗戶外面的沙丘，看了很久。）']);await B.letter(id,...D.LOG[2]);
 await B.talk(id,['小砂｜戴金面具的……小孩？','小砂｜我研究金面王研究了三年。我寫他「身高三公尺，脾氣很差」。','（她把那一頁撕掉了。）','小砂｜重寫。','（日誌裡掉出一大堆紙片。）','小砂｜是航海圖！撕破了。……裡面好像還混了別的東西。']);
 const r=await Z.jig(id,{at:[rx+2.2,rz-.6],face:0,y:0,lift:1.0,sc:.5,draw:D.chartDraw,no:'這一片是船上的菜單',win:'航海圖拼好了！'});await D.stars('chart',r,'航海圖拼好了');
 await B.talk(id,['（圖的中間，有一座金字塔。）','（金字塔的下面，還畫了一座倒過來的。）','小砂｜……畫反了吧？','你｜也可能是倒影。']);await B.letter(id,...D.LOG[3]);await B.talk(id,['（桌上還有一個小小的香火袋，繡著「天后宮」三個字。）','（隔了這麼久，還聞得到一點點香的味道。）','你｜這個船長，是棗娘的……','小砂｜阿嬤的阿嬤的阿嬤的阿嬤的——','你｜好，我去跟她說。']);
 await D.outRoom()}finally{if(D.cabin&&D.cabin()&&B.zone==='desert')D.outRoom()}}});
/* ---------- 4 告訴棗娘 ---------- */
st.push({do:'回市集，把日誌拿給棗娘看',async run(id){D.set('回市集，把日誌拿給棗娘看');await D.meet(id,'棗娘','把日誌拿給棗娘');const n=B.byName('棗娘');await B.talk(id,['（棗娘看得很慢。看到最後一頁，她笑了。）','棗娘｜「先喊就對了。」這是我們家的人沒錯。','棗娘｜所以我們是船員。','棗娘｜難怪我走沙丘會暈。我是坐船的，不是走沙的。',null,()=>{U(n).shy=1.4},'棗娘｜那個……可以開一次嗎？','棗娘｜就一次。我想知道起錨是什麼感覺。','你｜可是這裡沒有海。','棗娘｜小砂說，沙漠最熱的時候，會長出一片假的海。','你｜什麼時候最熱？','棗娘｜現在啊。一直都是現在。','棗娘｜我先去船上等你！我要第一個站上去！']);U(n).hop=1}});
/* ---------- 5 開船 ---------- */
st.push({do:'上船，跟大家一起開船',async run(id){await waitBoat(id);D.settle();const zn=B.byName('棗娘'),xs=B.byName('小砂'),jia=B.byName('聖甲'),wh=()=>D.aboard(...D.SHIPAT.WHEEL);D.set('上船，跟大家一起開船',wh);
 if(!S.part.sail0){await D.press(id,'準備好了',wh,2.6);if(!await D.go(jia,...D.aboard(-1.6,1.6),{v:4.4,face:wh()})){}
  await B.talk(id,['小砂｜我檢查過了。船底有一個洞。','你｜……','小砂｜可是海是假的，所以洞也不算。','聖甲｜我、我只是剛好經過。','（牠一直看著船。）','小砂｜船長的圖上，每個地方都有一句話。照著他說的走，就會到金字塔。','棗娘｜我要喊了喔。我這次是真的要喊了喔。',()=>{U(zn).shout=2.4;sfx.fanfare()},'棗娘｜起————錨————囉————！！！']);S.part.sail0=1;D.save()}else{await D.press(id,'再開一次',wh,2.6)}
 for(;;){const L=D.at('sphinx'),lm=L.lookAt||L.marker;const r=await D.sail(id,{story:1,crew:[zn,xs,jia],events:(c,{end})=>[{when:s=>s.t>5.2,go:()=>c.say('棗娘','浮起來了！浮起來了！')},{when:s=>s.t>10,go:()=>c.say('小砂','水深……一把尺！尺掉下去了！')},{when:s=>s.t>16,go:()=>c.say('棗娘','欸，我沒有暈欸')},{when:s=>hypot(s.x-lm[0],s.z-lm[1])<46,go:()=>B.mid('水底下傳來一句：「咕嚕咕嚕。下午好。」',3200,'sm')},{when:s=>s.k>=1&&s.t>24,go:()=>{U(jia).mood='sigh';c.say('聖甲','……就是這個',3000)}},{when:s=>s.k>=1&&s.t>30,go:()=>c.say('聖甲','我找了這麼久，就是在找這個',3400)},{when:s=>s.k>=1&&s.t>36,go:()=>c.say('棗娘','你怎麼哭了？')},{when:s=>s.k>=1&&s.t>40,go:()=>c.say('聖甲','沒有。是海水跳進我的眼睛',3000)},{when:s=>s.left<.3,go:()=>c.say('小砂','海快不見了！快點快點！')},{when:s=>s.k>=3&&s.near<84,go:()=>c.say('小砂','你們看水裡面！',3000)},{when:s=>s.k>=3&&s.near<70,go:()=>B.mid('水裡面的金字塔，窗戶是亮的',3600,'sm')},{when:s=>s.k>=3&&s.near<56,go:()=>c.say('小砂','上面沒有窗戶啊……',3000)},{when:s=>s.k>=3&&s.near<42,go:()=>c.say('小砂','下面還有一座！倒著蓋的！有人住在裡面！',3600)},{when:s=>s.k>=3&&s.near<26,go:()=>{U(jia).shy=2;c.say('聖甲','……')}}]});U(jia).mood='';
  const py=X.zone.pyramid;if(!r.ok){await B.fade(()=>{X.put(...wh(),...D.aboard(-8,1));for(const n of[zn,xs,jia]){const p=D.post(n.name);D.place(n,...p.at,p.face)}B.camReset()},500,'#fff1d0');await B.talk(id,[pick(['棗娘｜海又跑掉了。沒關係，再喊一次就有了。','小砂｜海只有一下下。下次先看圖，再轉舵。','聖甲｜我以前也是這樣，追一追就不見了。'])]);const i=await B.ask(id,'棗娘｜再開一次？',['再開一次！','先休息一下']);if(i)throw B.ABORT;await B.talk(id,[()=>{U(zn).shout=2},'棗娘｜起錨囉——！']);continue}
  S.part.crate=r.got;await B.fade(()=>{const me=D.near(py.x+4,py.z+py.half+15,6),q=(dx,dz)=>D.near(me[0]+dx,me[1]+dz,2);X.put(me[0],me[1],py.x,py.z);D.place(xs,...q(.4,-3.4),me);D.place(zn,...q(2.3,-3.0),me);D.place(jia,...q(-1.8,-2.8),me);B.camReset()},600,'#fff1d0');await D.stars('voyage',r.got>=14?3:r.got>=7?2:1,'撿到 '+r.got+' 箱椰棗');break}
 delete S.part.sail0;await B.talk(id,['（海退了。大家站在金字塔前面。船自己滑回原來的地方，很有禮貌。）','棗娘｜……我們家的人，以前每天都這樣喔。','你｜好玩嗎？','棗娘｜我要再喊一次。起——錨——囉——！','（她喊得很大聲。這次她知道自己在喊什麼了。）',null,'小砂｜金字塔下面還有一座倒過來的。船長說的那個小孩，一定還在裡面。',()=>{U(jia).shy=2},'聖甲｜……','你｜聖甲，你是不是知道什麼？','聖甲｜太陽不是壞掉。','聖甲｜我只是……停了一下下而已。','（牠抱著頭跑掉了。）']);D.go(jia,...D.post('聖甲').at,{v:6})}});
/* ---------- 每個月 1 號聖甲大掃除，船又被推走（12/26 18:25 主委「一個月一次」）。故事裡沙丘會換位置，本來就是牠每天在推沙 ----------
   每個人平常聊天會講到：船不見的時候第一次一定講，之後偶爾講。任務二還沒做完的人不知道船的事，只有聖甲會講 */
const gone=()=>!N.offline&&N.round>1&&N.phase!=='done',BROOM={
 聖甲:()=>!D.done('water')?null:gone()?['聖甲｜這個月的大掃除做完了。全部的沙都推過一遍。','你｜船呢？','聖甲｜……','聖甲｜我沒有弄丟。我只是不記得推到哪裡。']:D.sweepSoon()?['聖甲｜1 號要大掃除。你的東西要收好。','聖甲｜上次有人的鞋子，被我推到金字塔後面。']:null,
 棗娘:()=>D.done('ship')&&gone()?['棗娘｜起錨囉——！','你｜船又被推走了。','棗娘｜我知道。所以我喊大聲一點，看它會不會自己回來。']:null,
 小砂:()=>D.done('ship')&&gone()?['小砂｜我這次有記下來！船就在沙丘旁邊！','你｜哪一座沙丘？','小砂｜……就是那一座。','（你看了看四周。每一座都長得一樣。）']:null,
 阿薩爺爺:()=>D.done('ship')&&gone()?['阿薩爺爺｜船不見了？沒關係，我幫你數。','阿薩爺爺｜一艘……','阿薩爺爺｜好，數完了。']:null,
 守日石獅:()=>D.done('ship')&&gone()?['守日石獅｜我有聽到船被推過去的聲音。','你｜往哪邊？','守日石獅｜我不能轉頭。']:null,
 小國王:()=>gone()?['小國王｜船又被埋起來了嗎？','小國王｜對不起……','你｜這次真的不是你。','小國王｜……真的欸！']:null};
for(const n in BROOM){const f=B.TALK[n];B.TALK[n]=()=>{const q=BROOM[n](),k=N.round+(gone()?'':'s'),m=S.seen.broom||(S.seen.broom={});if(!q||m[n]===k&&random()>.35)return typeof f==='function'?f():f;m[n]=k;D.save();return q}}
})();
