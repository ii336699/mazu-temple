/* 雲湖小任務：一樣在現場玩。鐘、打坐、泡茶、落花、花環／竹笛、擺渡、釣擬龍魚。 */
window.LakeSide=(env,PL)=>{
const {X,T,H,G,F,say,wait,alive,snap,cast,P}=env,{M,mk,lathe,glow,ringAt,cupMesh,kettle,stream,spout,mark,hiss,TABLE}=PL,{sin,cos,PI,abs,min,max,hypot,atan2,random,floor}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const basic=(c,o=1,add=false)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending});
const petalShape=(()=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.30,.12,.34,.62,.10,.94);s.lineTo(0,.84);s.lineTo(-.10,.94);s.bezierCurveTo(-.34,.62,-.30,.12,0,0);return new T.ShapeGeometry(s,8)})();
const puff=(()=>{let t;return()=>{if(!t){const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),q=c.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#f4f7f4');q.addColorStop(1,'#f4f7f400');c.fillStyle=q;c.fillRect(0,0,64,64);t=new T.CanvasTexture(cv)}/* 晚上的霧不要白得發亮 */const q=min(1,window.YunhuWild?.night?.()||0),m=new T.Sprite(new T.SpriteMaterial({map:t,color:new T.Color(1-.52*q,1-.44*q,1-.32*q),transparent:true,opacity:.8,depthWrite:false}));return m}})();
/* ================= 晨鐘：圈圈縮到鐘上的時候敲，鐘聲把霧推開 ================= */
async function bell(id,k){const S=env.S,C=[53,8.75,-19],SEC=[[0,1,2,3,4,5,6,7].map(b=>b*1.02),[0,1,1.5,2.5,3.5,4,5,6,6.5,7.5,8.5,9,10,11].map(b=>b*.84),(()=>{const o=[];let t=0,g=1.12;for(let i=0;i<19;i++){o.push(t);t+=g;g=max(.50,g*.93)}return o})()],SAY=['慢慢敲，一下一下來','兩下連在一起的，要敲快一點','越敲越快，跟緊了！'];let sec=min(2,S.part.bl||0);const bt=[];const body=X.scene.getObjectByName('01__梵鐘厚壁');const bellG=body&&body.parent;const by=bellG?bellG.position.y:0;
 return PL.play(id,{c:C,R:2.05,w:2.4,dir:[-.16,.0,1],hint:'金色圈圈碰到白色圈圈，就點一下',how:['補敲晨鐘','金色圈圈會慢慢縮小。','碰到白色圈圈的時候，就點一下！']},async c=>{const fog=[];for(let i=0;i<34;i++){const f=puff();const a=i*2.4,r=1.2+(i%5)*.75;f.scale.setScalar(2.2+(i%3)*.8);c.add(f,C[0]+cos(a)*r*1.5,C[1]-1.6+(i%7)*.62,C[2]+2.0+(i%4)*.5);f.userData={x:f.position.x,z:f.position.z,a,o:.62,p:0};fog.push(f)}
  const rg=mk(new T.RingGeometry(.955,1,80),basic('#ffd98a',.95),0,0,0),tg=mk(new T.RingGeometry(.94,1,80),basic('#ffffff',.92),0,0,0),BR=1.2;for(const m of [rg,tg]){m.castShadow=false;m.renderOrder=9;m.material.depthTest=false;c.add(m,C[0]-.10,C[1]-.05,C[2]+1.3);m.rotation.y=-.16}tg.scale.setScalar(BR);
  const t0=()=>c.t-S0;let S0=0,i=0,hits=0,sw=0,push=0,going=false,done=false;let rd=0,need=6;const cnt=()=>c.hint('第 '+(sec+1)+' / 3 段　'+SAY[sec]+'　敲準 '+hits+' / '+need+' 下');const start=()=>{bt.length=0;bt.push(...SEC[sec]);S0=c.t+1.6;i=0;hits=0;lh=-9;/* 重來的時候時間也從頭算，不然後面怎麼敲都不算 */going=true;need=Math.ceil(bt.length*[.72,.55,.38][min(2,rd)]);cnt()};const strike=g=>{sw=1;c.shake=g?.35:.12;push=min(.30+.32*sec,push+(g?.06:.03));G.bell(g?147:139,g?.2:.09);for(let q=0;q<2;q++)setTimeout(()=>ringAt(c,C[0],C[1]-.9,C[2],'#ffe9b8',q?7:4,true),q*130)};
  const words=['噹——','噹——！','好聽！','整座山都聽到了','鳥醒了','魚也醒了'];
  let lh=-9;c.down=()=>{if(!going||done)return;const t=t0(),d=bt[i]===undefined?9:t-bt[i];if(t-lh<.14)return;lh=t;/* 連點兩下只算一下 */if(abs(d)<.26){hits++;i++;cnt();strike(true);const top=abs(d)<.08;c.thump(top?1:.5);if(top)G.tone(588,1.6,'sine',.07);c.mid(top?'正中！':words[hits%6],700)}else if(d>-.36){strike(false);c.mid(d<0?'太早了':'太晚了',600);i++}else strike(false)};
  c.tick=(dt)=>{sw=max(0,sw-dt*.55);if(bellG){bellG.rotation.x=sin(c.t*7)*.045*sw;bellG.position.y=by}fog.forEach((f,j)=>{const u=f.userData;u.p+=(push-u.p)*dt*1.6;f.position.x=u.x+cos(u.a)*u.p*4.4+sin(c.t*.4+j)*.12;f.position.z=u.z+u.p*1.2;f.material.opacity=max(0,.62*(1-u.p*1.15))});if(!going){rg.visible=false;return}const t=t0(),n=bt[i];rg.visible=n!==undefined&&n-t<1.05;if(n!==undefined){const q=clamp((n-t)/1.05);rg.scale.setScalar(BR+q*(PL.tall()?.67:1.6));rg.material.color.set(abs(n-t)<.08?'#fff2a8':abs(n-t)<.26?'#ffffff':'#ffc95e');if(t-n>.29){i++;c.mid('漏掉了',500)}}else if(!done){done=true;fin()}};
  const fin=async()=>{if(hits>=need&&sec<2){sec++;S.part.bl=sec;env.save();rd=0;push=.25+.3*sec;G.good();c.thump(.7);c.hint(['','和尚：「鐘樓這邊的霧散了。湖面還有霧，再敲一段！」','和尚：「湖面也散了！剩下山上，越敲越快！」'][sec]);await wait(window.LakeQuick?30:2600);if(!rg.parent)return;done=false;start();return}if(hits>=need){push=1;S.part.bl=0;env.save();c.hint('霧全部散開了！');G.good();await wait(1700);c.finish(true)}else{rd++;c.hint(['和尚：「再、再一次。沒有人聽到。」','和尚：「慢慢來。貧僧睡過頭，不差這一下。」'][min(1,rd-1)]);await wait(1900);push*=.4;done=false;start()}};start();H.brush={auto:async()=>{while(rg.parent&&!(sec===2&&done)){if(!done){hits=99;i=999}await wait(60)}},get st(){return {sec,i,hits,need,t:t0(),next:bt[i]}}}})}
/* ================= 打坐：什麼都不要做。小盞會來鬧 ================= */
/* 傳說蝴蝶：兩片翅膀一開一合，先停在小盞手上，放掉以後繞著飛走 */
function flutter(c,k){const Y=window.YunhuWild,id=window.LakeStory&&LakeStory.S.main>LakeStory.MAIN.findIndex(m=>m.k==='last')?'junzi':'danqing',pic=Y?.bugBy?.['lake_'+id]?.pic||'/bugs/lake_'+id+'.webp',tx=new T.TextureLoader().load(pic+'?v=1');tx.encoding=T.sRGBEncoding;const m=new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.05,depthWrite:false,side:T.DoubleSide}),g=new T.Group(),S=.40,W=[-1,1].map(s=>{const q=new T.PlaneGeometry(S/2,S),u=q.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*.5+(s>0?.5:0));q.translate(s*S/4,0,0);const o=new T.Mesh(q,m);o.renderOrder=8;g.add(o);return o}),gl=glow('#ffe6a0',.62);gl.material.opacity=.55;g.add(gl);c.add(g,k.x,0,k.z);let t0=-1,T_=0,fc=-1;const from=new T.Vector3(),hand=new T.Vector3(),fwd=new T.Vector3(),rt=new T.Vector3();
 return {/* 飛到你面前晃 */face(){if(fc<0&&t0<0){fc=0;from.copy(g.position);G.tone(988,.4,'sine',.06);G.tone(1319,.6,'sine',.06,.1)}},go(){if(t0<0){t0=0;from.copy(g.position);G.tone(1175,.5,'sine',.07);G.tone(1568,.7,'sine',.06,.12)}},tick(dt,t){T_+=dt;const f=k.G.rotation.y,y=k.G.position.y,cam=c.cam.position;hand.set(k.x+sin(f)*.22-cos(f)*.40,y+.74+.02*sin(t*3),k.z+cos(f)*.22+sin(f)*.40);if(t0<0&&fc>=0){fc+=dt;const k=min(1,fc/1.5),e=k*k*(3-2*k);cam.constructor;c.cam.getWorldDirection(fwd);rt.crossVectors(fwd,c.cam.up).normalize();hand.copy(cam).addScaledVector(fwd,1.02).addScaledVector(rt,.10*sin(t*1.9)).addScaledVector(c.cam.up,.10+.05*sin(t*2.7));g.position.lerpVectors(from,hand,e)}else if(t0<0)g.position.copy(hand);else{t0+=dt;const u=t0;g.position.set(from.x+sin(u*2.6)*.32*min(1,u)-u*.12,from.y+u*.40+.08*sin(u*9),from.z+(cos(u*2.6)-1)*.30+u*.18)}g.lookAt(cam);g.rotateX(-.45);g.rotateZ(.18*sin(t*2.1));const a=t0<0&&fc<0?.35+.45*abs(sin(t*2.4)):t0<0?.15+.9*abs(sin(t*8)):.15+1.0*abs(sin(t*13));W[0].rotation.y=a;W[1].rotation.y=-a;const s=min(1,T_*3)*(t0<0?1:max(0,1-max(0,t0-3.2)));g.scale.setScalar(max(.001,s));gl.material.opacity=.45+.15*sin(t*4)}}}
/* 假的主委：頭上有彩色名字，走過來像平常聊天一樣打字。只有畫面，跟真的主委、真的連線都沒有關係 */
function fakeBoss(c,at0,at1){const g=F.make('boss'),tx=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return [cv.getContext('2d'),t,cv]},FT='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',[nx,nt]=tx(400,96),name=new T.Sprite(new T.SpriteMaterial({map:nt,transparent:true,depthWrite:false,depthTest:false}));name.scale.set(.86,.206,1);name.renderOrder=12;const [bx,bt,bc]=tx(640,150),bub=new T.Sprite(new T.SpriteMaterial({map:bt,transparent:true,depthWrite:false,depthTest:false}));bub.scale.set(1.18,.277,1);bub.renderOrder=13;bub.visible=false;
 const draw=ph=>{nx.clearRect(0,0,400,96);const q=nx.createLinearGradient(0,0,400,0);for(let i=0;i<=6;i++)q.addColorStop(i/6,'hsl('+((ph*360+i*60)%360)+',95%,62%)');nx.font='900 56px '+FT;nx.textAlign='center';nx.textBaseline='middle';nx.shadowColor='hsl('+(ph*360%360)+',100%,60%)';nx.shadowBlur=14;nx.lineWidth=8;nx.strokeStyle='rgba(40,10,4,.92)';nx.strokeText('天后宮主委',200,51);nx.fillStyle=q;nx.fillText('天后宮主委',200,51);nx.shadowBlur=0;nx.fillText('天后宮主委',200,51);nt.needsUpdate=true};draw(0);
 const say_=s=>{bub.visible=!!s;if(!s)return;bx.clearRect(0,0,640,150);bx.font='700 52px '+FT;const w=min(620,bx.measureText(s).width+70),x=(640-w)/2;bx.fillStyle='rgba(40,12,8,.92)';bx.strokeStyle='#ffe2a0';bx.lineWidth=5;bx.beginPath();const R=36,y=18,h=108;bx.moveTo(x+R,y);bx.arcTo(x+w,y,x+w,y+h,R);bx.arcTo(x+w,y+h,x,y+h,R);bx.arcTo(x,y+h,x,y,R);bx.arcTo(x,y,x+w,y,R);bx.closePath();bx.fill();bx.stroke();bx.fillStyle='#ffe2a0';bx.textAlign='center';bx.textBaseline='middle';bx.fillText(s,320,y+h/2+3);bt.needsUpdate=true};
 const y0=()=>X.zone.ground(g.position.x,g.position.z);c.add(g,at0[0],X.zone.ground(...at0),at0[1]);c.add(name,0,-9,0);c.add(bub,0,-9,0);let dots=0,typing=false,ph=0,nd=0,off=-1;const pf=[];
 return {g,type(){typing=true;dots=0},say(s){typing=false;say_(s);g.userData.speak=1.2;G.tone(620,.05,'triangle',.05)},nope(){g.userData.nope=1.2},/* 噗一聲，變回一張紙人 */poof(){if(off>=0)return;off=0;say_('');for(let i=0;i<12;i++){const s=puff(),a=random()*6.28;s.material.opacity=.95;c.add(s,g.position.x+cos(a)*.15,g.position.y+.2+random()*.9,g.position.z+sin(a)*.15);s.userData.v=[cos(a)*.7,.3+random()*.5,sin(a)*.7];pf.push(s)}hiss(.35,900,.16);G.tok(110);g.visible=name.visible=false;const cv=document.createElement('canvas');cv.width=128;cv.height=192;const q=cv.getContext('2d');q.fillStyle='#fff8e6';q.strokeStyle='#b8402c';q.lineWidth=5;q.beginPath();q.arc(64,38,27,0,7);q.fill();q.stroke();q.beginPath();q.moveTo(50,62);q.lineTo(8,92);q.lineTo(16,108);q.lineTo(46,94);q.lineTo(34,184);q.lineTo(58,184);q.lineTo(64,136);q.lineTo(70,184);q.lineTo(94,184);q.lineTo(82,94);q.lineTo(112,108);q.lineTo(120,92);q.lineTo(78,62);q.closePath();q.fill();q.stroke();q.fillStyle='#b8402c';q.font='900 30px '+FT;q.textAlign='center';q.fillText('主',64,102);q.fillText('委',64,132);const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;const m=new T.Mesh(new T.PlaneGeometry(.26,.39),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide}));c.add(m,g.position.x,g.position.y+.95,g.position.z);pf.paper=m},
  tick(dt,t){ph+=dt*.35;nd-=dt;if(nd<0){nd=.1;draw(ph)}if(typing){dots+=dt;const n=1+floor(dots*3)%3;if(n!==this.n_){this.n_=n;say_('.'.repeat(n))}}else this.n_=0;const p=g.position;if(off<0){const dx=at1[0]-p.x,dz=at1[1]-p.z,d=hypot(dx,dz);g.userData.moving=d>.05;if(d>.05){const v=min(d,1.55*dt);p.x+=dx/d*v;p.z+=dz/d*v;g.rotation.y=atan2(dx,dz)}else{const a=atan2(c.cam.position.x-p.x,c.cam.position.z-p.z),e=atan2(sin(a-g.rotation.y),cos(a-g.rotation.y));g.rotation.y+=e*min(1,dt*6)}p.y=y0();F.animate(g,t,dt);const h=(g.userData.h||1.3);name.position.set(p.x,p.y+h+.20,p.z);bub.position.set(p.x,p.y+h+.47,p.z)}else{off+=dt;const m=pf.paper;if(m){m.position.y=max(y0()+.03,m.position.y-dt*.42);m.position.x+=.22*sin(off*3.2)*dt;m.rotation.set(m.position.y<y0()+.05?-PI/2+.05:.35*sin(off*3),atan2(c.cam.position.x-p.x,c.cam.position.z-p.z)+.5*sin(off*2.2),.3*sin(off*3.2))}}
   for(const s of pf){const v=s.userData.v;s.position.x+=v[0]*dt;s.position.y+=v[1]*dt;s.position.z+=v[2]*dt;s.material.opacity=max(0,s.material.opacity-dt*1.1);s.scale.multiplyScalar(1+dt*.9)}}}}
async function still(id,k,sec=60){const o=[62.2,-40.6],y=X.zone.ground(...o);return PL.play(id,{c:[o[0],y+.92,o[1]],R:1.05,w:1.52,dir:[1,.10,.02],hint:'不要碰螢幕，坐到香燒完',how:['坐好','香燒完以前，手指不要碰畫面。','不管看到什麼，都不要動！']},async c=>{const st=new T.Group(),bowl=lathe([[.001,0],[.055,0],[.075,.03],[.08,.06],[.068,.06],[.001,.045]],M('#7b8a86',{roughness:.35}));st.add(bowl);const stick=mk(new T.CylinderGeometry(.0045,.0045,1,8),M('#b98a55'),0,0,0);st.add(stick);const em=mk(new T.SphereGeometry(.010,10,8),new T.MeshBasicMaterial({color:'#ff7a3a'}));st.add(em);const gl=glow('#ff8a3a',.12);st.add(gl);const p=c.cam.position,q=new T.Vector3(...[o[0],y+.92,o[1]]);const nk=min(.42,1.47/p.distanceTo(q)),base=new T.Vector3().lerpVectors(p,q,nk);c.add(st,base.x,base.y-.36,base.z-.44);let lock_=null;try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{lock_=w;c.over.then(()=>w.release())}).catch(()=>{})}catch{}let asked=0;/* 讓人手癢的按鈕 */const tempt=()=>{asked=1;const d=document.createElement('div');d.className='pick';const b=document.createElement('b');b.textContent='小盞：「你要喝茶嗎？」';const y_=document.createElement('button');y_.textContent='好啊';d.append(b,y_);c.el.append(d);const t_=setTimeout(()=>{d.remove();if(!done)say('小盞：「你好厲害，連茶都不喝。」',2400)},3400);y_.onclick=e=>{e.stopPropagation();clearTimeout(t_);d.remove();if(!done)c.down()}};const smoke=[];for(let i=0;i<9;i++){const s=puff();s.material.opacity=.22;s.scale.setScalar(.05);st.add(s);smoke.push(s)}
  /* 小盞拿一隻傳說出來炫耀（主委 12/26）。手一癢去按，就是動了，蝴蝶也飛走了 */let fly_=null;/* 下面這些都是騙人的，只有畫面（主委 12/28 20:31「這些都是假的 只有做畫面騙人 不要做成真的」）：手一癢去按，就是動了 */const FTS='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';let trick=null;const chip=(txt,css,ms,fool)=>{const d=document.createElement('div');d.style.cssText='position:absolute;left:50%;bottom:128px;transform:translateX(-50%);display:flex;gap:8px;pointer-events:auto;z-index:6';const L=[].concat(txt).map((s_,i)=>{const b=document.createElement('button');b.textContent=s_;b.style.cssText='position:static;border:0;border-radius:999px;padding:11px 20px;font:900 16px '+FTS+';color:#fff;white-space:nowrap;box-shadow:0 4px 14px #0006,inset 0 1px 0 #fff6;'+[].concat(css)[i];d.append(b);b.onclick=e=>{e.stopPropagation();if(done)return;fool&&fool();c.down()};return b});c.el.append(d);const x=()=>{clearTimeout(t);d.remove();if(trick===o)trick=null},t=setTimeout(x,ms),o={x,fool};trick=o;return x};
  const catchIt=()=>chip('🦋 抓','background:linear-gradient(#9be04f,#3c9a22);outline:2px solid #e2ffc4',5400,()=>{fly_&&fly_.go()});
  /* 假主委來聊天的時候，下面跳出打字的那一格 */const chat=()=>{const d=document.createElement('div');d.style.cssText='position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(420px,92vw);display:flex;gap:8px;align-items:center;padding:8px;box-sizing:border-box;border-radius:16px;background:#2a0f0aee;border:1px solid #ffdc8266;pointer-events:auto;z-index:6;font:600 16px '+FTS;d.innerHTML='<span style="flex:1;padding:11px 14px;border-radius:11px;background:#fff1;border:1px solid #ffdc8244;color:#ffe2a099">回覆天后宮主委…</span><span style="padding:11px 18px;border-radius:11px;background:#8e1c14;color:#fff1cf;font-weight:800">送出</span>';d.onpointerdown=e=>{e.stopPropagation();c.down()};c.el.append(d);return ()=>d.remove()};
  /* 假的無限暢玩：公告、倒數、按鈕 */const party=()=>{const t0=new Date(Date.now()+36e5),hm=String(t0.getHours()).padStart(2,'0')+':'+String(t0.getMinutes()).padStart(2,'0'),a=document.createElement('div');a.style.cssText='position:absolute;left:50%;top:25%;transform:translateX(-50%);width:max-content;max-width:86vw;box-sizing:border-box;padding:12px 18px;border-radius:20px;background:#132c2af0;color:#f8efd9;font:600 16px/1.55 '+FTS+';text-align:center;pointer-events:none;z-index:6';a.textContent='🎉 無限暢玩開始！到 '+hm+' 釣魚、抓蟲、挖寶都不用體力、沒有次數限制（女神池除外）';const b=document.createElement('div');b.style.cssText='position:absolute;left:12px;top:calc(92px + env(safe-area-inset-top));text-align:center;font:800 12.5px/1.25 '+FTS+';color:#fff6c8;background:linear-gradient(180deg,#be3c1eeb,#8c1e14eb);border:1px solid #ffdc82cc;border-radius:10px;padding:5px 12px;box-shadow:0 2px 6px #0005;pointer-events:none;z-index:6';let n=3600;const w=()=>b.innerHTML='🎉 無限暢玩<br><b style="font-size:15px;letter-spacing:.5px">'+String(floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')+'</b>';w();const iv=setInterval(()=>{n--;w()},1000);c.el.append(a,b);[784,988,1175].forEach((f,q)=>G.tone(f,.14,'triangle',.07,q*.09));const x=chip(['🎣 釣魚','⛏️ 挖開裂縫'],['background:linear-gradient(#58b7e8,#1f6fae);outline:2px solid #cfeeff','background:linear-gradient(#ffb347,#d4650f);outline:2px solid #ffe2b8'],9e4);return ()=>{clearInterval(iv);a.remove();b.remove();x()}};let bs=null,chatX=null,partyX=null;c.over.then(()=>{chatX&&chatX();partyX&&partyX()});
  let left=sec,done=false,moved=0,seg=-1;k.follow=false;k.y=undefined;const at=(d,s)=>[o[0]+d,o[1]+s];const go=(d,s)=>{k.goal=at(d,s)};[k.x,k.z]=at(-1.6,1.4);const E=[[60,-1.6,1.3,'小盞：「我會很安靜的。」'],[56,-1.2,.5,'小盞：「……」'],[53,-.8,.2,'小盞：「你看，我超安靜。」'],[50,-.2,-.5,'小盞：「我可以說話嗎？」'],[47.4,.1,-.4,'','tea'],[43.4,.75,.0,'小盞：「你的睫毛好長喔。」'],[41,.30,-.25,'小盞：「噓……你看我抓到什麼！」','show'],[39,.30,-.25,'小盞：「傳說蝴蝶耶！！」','hop'],[37,.30,-.25,'小盞：「啊！飛走了！」','face'],[35.4,.30,-.25,'','catch'],[30,.30,-.25,'小盞：「……你怎麼都不抓啦！」','free'],
   [27.4,-1.0,.95,'','boss'],[24.4,-1.0,.95,'','type'],[22.6,-1.0,.95,'有人在嗎？','boss_'],[20.6,-1.0,.95,'','type'],[19.2,-1.0,.95,'你掛網喔？','boss_'],[17.0,-1.0,.95,'','type'],[15.8,-1.0,.95,'好吧，我去巡廟了。','boss_'],[13.9,-1.0,.95,'','poof'],[13.2,-.5,.6,'小盞：「那是我用紙剪的主委！像不像！」','hop'],
   [10.6,.1,-.2,'','party'],[8.8,.1,-.2,'小盞：「無限暢玩耶！！你不去玩嗎！」','hop'],[4.9,.1,-.2,'小盞：「……那張公告，也是我寫的。」','party_'],[2.9,-.4,0,'小盞：「好睏喔……」'],[1.5,-.4,0,'（他自己先睡著了。）','sleep']];const sc=sec/60;
  c.down=()=>{if(done||left>sec-.7*sc)return;moved++;left=min(sec,left+(moved>5?1:4)*sc);c.shake=.3;G.bad();c.mid(['你動了！','又動了！','你也忍不住對不對！'][min(2,moved-1)],1000);k.G.userData.hop=.8;/* 被騙了 */if(trick&&fly_&&seg>=8&&seg<=10){trick.fool&&trick.fool();trick.x();setTimeout(()=>say('小盞：「騙你的！牠本來就抓不到啦！」',2400),1050)}else if(chatX){bs&&(bs.say('你動了喔。'),bs.nope())}else if(partyX){partyX();partyX=null;setTimeout(()=>say('小盞：「假的啦！那張公告是我寫的！哈哈哈！」',2600),1050)}};
  c.tick=(dt,t)=>{if(done)return;left-=dt;const f=clamp(left/sec),h=.02+.24*f;stick.scale.y=h;stick.position.y=.05+h/2;em.position.y=gl.position.y=.05+h;gl.material.opacity=.7+.3*sin(t*5);smoke.forEach((s,i)=>{const u=(t*.22+i/9)%1;s.position.set(.03*sin(u*7+i)*u,.06+h+u*.42,.02*cos(u*6));s.material.opacity=.20*(1-u);s.scale.setScalar(.03+.12*u)});while(seg+1<E.length&&left<=E[seg+1][0]*sc){seg++;const e=E[seg];go(e[1],e[2]);const kd=e[4];if(e[3]&&kd!=='boss_'){say(e[3],2400);k.G.userData.speak=1}if(e[4]==='hop')k.G.userData.hop=1.2;if(e[4]==='sleep')k.G.userData.sleep=1;if(kd==='show')fly_=flutter(c,k);if(kd==='face'&&fly_)fly_.face();if(kd==='free'){fly_&&fly_.go();trick&&trick.x()}if(!window.LakeQuick){if(kd==='tea')tempt();if(kd==='catch'&&fly_)catchIt();if(kd==='boss'){bs=fakeBoss(c,at(-2.9,3.2),at(-.35,-.55));chatX=chat()}if(kd==='type')bs&&bs.type();if(kd==='boss_')bs&&bs.say(e[3]);if(kd==='poof'){bs&&bs.poof();chatX&&chatX();chatX=null}if(kd==='party')partyX=party();if(kd==='party_'){partyX&&partyX();partyX=null}}}if(bs)bs.tick(dt,t);if(fly_)fly_.tick(dt,t);if(k.goal){const dx=k.goal[0]-k.x,dz=k.goal[1]-k.z,d=hypot(dx,dz);k.G.userData.moving=d>.05;if(d>.05){const v=min(d,1.7*dt);k.x+=dx/d*v;k.z+=dz/d*v;k.face=atan2(dx,dz)}else k.face=atan2(c.cam.position.x-k.x,c.cam.position.z-k.z)}if(left<=0){done=true;fin()}};
  const fin=async()=>{G.bell(262,.1);c.hint('香燒完了');await wait(1300);k.G.userData.sleep=0;k.G.userData.hop=.7;c.finish(true)};H.brush={auto(){left=.1}}})}
/* ================= 打坐第二炷：閉上眼睛，數風鈴。青蛙和小盞會來亂 ================= */
async function listen(id,k){const o=[62.2,-40.6],y=X.zone.ground(...o);return PL.play(id,{c:[o[0],y+.92,o[1]],R:1.05,w:1.52,dir:[1,.10,.02],hint:'',how:['閉上眼睛聽','數數看，風鈴響了幾聲。','別的聲音都不算！']},async c=>{
  /* 眼皮：上下兩片慢慢合起來，留一條縫 */const lid=document.createElement('div');lid.className='lids';lid.innerHTML='<i></i><i></i><u></u>';c.el.prepend(lid);const eye=lid.querySelector('u');k.follow=false;k.y=undefined;[k.x,k.z]=[o[0]-1.2,o[1]+.5];k.face=PI/2;await c.begun;const Q=ms=>wait(window.LakeQuick?15:ms),pop=(cls,x)=>{const d=document.createElement('b');d.className=cls;d.style.left=(20+random()*60)+'%';d.style.top=(34+random()*30)+'%';d.textContent=x||'';eye.append(d);setTimeout(()=>d.remove(),1500)};
  const bellS=()=>{G.tone(1568,1.3,'sine',.17);G.tone(2349,1.0,'sine',.08,.02);G.tone(3136,.6,'sine',.04,.04);G.buzz(6);pop('ring')},frog=()=>{G.tone(150,.12,'square',.05);G.tone(120,.14,'square',.05,.15);pop('no','呱')},duck=()=>{G.tone(330,.12,'square',.04);pop('no','呱？')},kid_=s=>{k.G.userData.speak=1.2;pop('talk',s)};let rd=0,ok=false;/* 聽風鈴的時候，音樂、風、水都先安靜下來（主委 12/26） */const SN=window.LakeSound;SN?.duck?.(.04,.9);SN?.level?.(.2,.15);c.over.then(()=>{SN?.duck?.(1,2.6);SN?.level?.(1,1)});
  while(!ok&&k.G.parent){const N=5+floor(random()*4),L=[];for(let i=0;i<N;i++)L.push('b');for(let i=0;i<3+floor(random()*2);i++)L.splice(1+floor(random()*(L.length-1)),0,'f');L.splice(floor(L.length*.6),0,'d');c.hint('閉上眼睛，數風鈴');lid.classList.add('on');await Q(1700);let n=0;const LIE=['小盞：「一、二……」','小盞：「剛剛那聲算嗎？」','小盞：「四、七、八……」','小盞：「我數到哪了？」'];let lie=0;
   for(const q of L){if(!lid.isConnected)return;if(q==='b'){bellS();n++;if(n%2===0&&lie<LIE.length&&rd<2){await Q(620);kid_(LIE[lie++])}}else if(q==='f')frog();else duck();await Q(1150+random()*900)}await Q(700);lid.classList.remove('on');const op=[N,N-1,N+1,N+(random()<.5?2:-2)].sort((a,b)=>a-b);c.want=op.indexOf(N);if(window.LakeQuick||c.auto2)c.autoPick=c.want;const a=await c.choose('行腳僧：「風鈴響了幾聲？」',op.map(v=>v+' 聲'));if(op[a]===N){ok=true;G.good();c.thump(.6);c.hint('對了，'+N+' 聲');await Q(1300)}else{rd++;G.bad();c.hint(rd>1?'行腳僧：「不急。再聽一次，這次小盞不說話。」':'行腳僧：「你把青蛙也算進去了。再一次。」');await Q(2300)}}
  c.finish(true)},H.brush={auto(){}})}
/* ================= 打坐第三炷：跟著煙吸氣、吐氣。吸氣按住，吐氣放開 ================= */
async function breath(id,k){const o=[62.2,-40.6],y=X.zone.ground(...o);return PL.play(id,{c:[o[0],y+.92,o[1]],R:1.05,w:1.52,dir:[1,.10,.02],hint:'',how:['慢慢呼吸','圈圈變大，按住畫面，吸氣。','圈圈變小，放開，吐氣。']},async c=>{const el=document.createElement('div');el.className='brth';el.innerHTML='<i></i><u></u><b></b>';c.el.append(el);const [ci,ri,tx]=el.children;k.follow=false;k.y=undefined;[k.x,k.z]=[o[0]-1.5,o[1]+.9];k.face=PI/2;let on=false,t=-1.2,good=0,n=0,sync=0,tot=0,auto=false,last=-1;const IN=3.4,OUT=4.0,NEED=6;c.down=()=>on=true;c.up=()=>on=false;const tell=()=>c.hint('呼吸　'+'●'.repeat(good)+'○'.repeat(NEED-good));tell();
  c.tick=(dt)=>{if(c.end_)return;t+=dt;if(t<0){tx.textContent='準備';return}const T0=IN+OUT,u=t%T0,inn=u<IN,ph=floor(t/T0),q=inn?u/IN:1-(u-IN)/OUT,e=q*q*(3-2*q);if(auto)on=inn;ci.style.transform='scale('+(.32+.68*e).toFixed(3)+')';tx.textContent=inn?'按住　吸氣':'放開　吐氣';tx.classList.toggle('out',!inn);const okk=on===inn;/* 換氣的頭 .45 秒不算錯 */if((inn?u:u-IN)>.45){tot+=dt;if(okk)sync+=dt}ri.style.opacity=okk?1:.15;if(ph!==last){if(last>=0){n++;const r=sync/max(.01,tot);if(r>.72){good++;G.tone([392,440,494,523,587,659][min(5,good-1)],1.4,'sine',.08);c.thump(.25)}else c.mid('不急，跟著圈圈就好',1200);tell();if(good>=NEED){c.end_=1;fin()}if(n===3)say('小盞：「吸……吐……吸……呼……呼……」',2400);if(n===4){k.G.userData.sleep=1;say('（他又睡著了。）',2200)}}last=ph;sync=tot=0;if(!c.end_)hiss(IN,300,.018)}if(!inn&&u-IN<dt)hiss(OUT,220,.014)};
  const fin=async()=>{el.classList.add('done');c.hint('心安靜下來了');G.bell(262,.1);k.G.userData.sleep=1;await wait(window.LakeQuick?30:1600);c.finish(true)};H.brush={auto(){if(window.LakeQuick){good=NEED-1;t=IN+OUT-.05;last=0;sync=tot=1}auto=true}}})}
/* ================= 倒茶（關公巡城）：先倒出來的淡，後倒出來的濃，所以要來回倒。杯子上有綠線，倒到線就換下一杯；三圈倒完，三杯就一樣濃 =================
   主委 12/28 20:20「已經到了綠線還是沒成功我不懂要幹嘛 然後標線請恢復標再杯子上」：以前要自己猜濃淡，現在每一圈每一杯都有一條線，倒到就成功，不會白倒 */
async function pour(id,k){const B=[TABLE[0],TABLE[1],TABLE[2]+.42],GAP=.32,LV=[.24,.52,.80],ORD=[[0,1,2],[2,1,0],[0,1,2]],NAME3=['左邊','中間','右邊'];return PL.play(id,{c:[B[0],B[1]+.10,B[2]-.03],R:.47,w:.56,dir:[0,.95,1],hint:'',how:['倒三杯茶','按住杯子，就會倒茶。','倒到杯子上的綠線，就換下一杯。','來回倒三圈，三杯才會一樣濃！']},async c=>{
  const cu=[0,1,2].map(i=>{const g=cupMesh();g.scale.setScalar(.98);g.userData.w.material=M('#e8dca0',{roughness:.05,emissiveIntensity:.34});g.userData.fill(0);c.add(g,B[0]+(i-1)*GAP,B[1],B[2]);return g}),lv=[0,0,0],sg=[0,0,0],pot=kettle(),pale=new T.Color('#e9bf55'),deep=new T.Color('#a14c14'),st=stream(c),tip=new T.Vector3(),to=new T.Vector3(),v3=new T.Vector3();
  /* 箭頭和勾都對準杯緣。按住也留著箭頭，提示字移到杯子下方，避免擋住中間那杯。 */
  c.el.classList.add('pour');
  const mid=c.el.querySelector('.mid'),lab=cu.map(()=>{const d=document.createElement('span');d.className='pourCue';d.hidden=true;d.setAttribute('aria-hidden','true');c.el.append(d);return d});
  const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');arrow.setAttribute('viewBox','0 0 40 42');arrow.innerHTML='<path d="M13 3H27V18H37L20 39 3 18H13Z" fill="#ffd253" stroke="#48200d" stroke-width="3" stroke-linejoin="round"/>';
  let rings=[];pot.scale.setScalar(.92);/* 茶壺平常放在杯子後面的桌上，不壓到杯子 */const home=[B[0]-.02,B[1],B[2]-.40];c.add(pot,...home);
  let rd=0,at=0,cur=-1,busy=false,auto=false,sn=0,used=0,lock=false;const want=()=>ORD[rd][at],col=s=>new T.Color().lerpColors(pale,deep,clamp(s)),tell=()=>{lab[want()].append(arrow);c.hint('第 '+(rd+1)+' / 3 圈　按住'+NAME3[want()]+'那杯，倒到綠線')};
  const lines=()=>{rings.forEach(r=>r.parent?.remove(r));rings=cu.map(g=>{const r=mark(LV[rd],'#25a35a');g.add(r);return r})};lines();tell();
  const pick=e=>{let i=c.near(e,cu,95);if(i<0)i=c.nearX(e,cu,70);return i};c.down=e=>{if(busy)return;const i=pick(e);if(i<0)return;if(i!==want()){c.mid((lv[i]>=LV[rd]?'這杯好了，換':'先倒')+NAME3[want()]+'那杯',1200);return}mid.replaceChildren();cur=i;lock=false};c.move=e=>{/* 倒到線以後，手不用放開，直接滑到下一杯 */if(busy||cur<0&&!lock)return;const i=pick(e);if(i===want()&&i!==cur){cur=i;lock=false}};c.up=()=>{cur=-1;lock=false};
  const good=async i=>{lv[i]=LV[rd];cur=-1;lock=true;G.tone([523,659,784][at],1,'sine',.14);G.tone([1046,1318,1568][at],.5,'sine',.04);G.buzz(14);ringAt(c,cu[i].position.x,B[1]+.10,B[2],'#8dffa8',.13);rings[i].userData.mt.color.set('#ffd76a');lab[i].textContent='✓';at++;if(at<3){tell();return}
   busy=true;if(rd<2){c.thump(.5);c.mid(['第一圈好了！茶還淡淡的','第二圈好了！開始香了'][rd],1300);await wait(window.LakeQuick?20:1200);if(!pot.parent)return;rd++;at=0;lab.forEach(l=>l.textContent='');lines();tell();busy=false;return}
   G.good();c.thump(1);c.hint('茶婆婆：「三杯一樣濃。這叫關公巡城。」');if(k)k.G.userData.speak=1;await wait(window.LakeQuick?30:2300);c.mid('小盞：「關公在哪一杯？」',1900);await wait(window.LakeQuick?30:2100);lab.forEach(l=>l.remove());c.finish(true)};
  c.tick=(dt,t)=>{if(auto&&!busy){cur=want()}const on=cur>=0&&!busy,g=on?cu[cur]:null,q=min(1,dt*(on?16:6));pot.position.x+=((on?g.position.x-.262:home[0])-pot.position.x)*q;pot.position.z+=((on?B[2]:home[2])-pot.position.z)*min(1,dt*(on?18:7));pot.position.y+=((on?B[1]+.335:B[1])-pot.position.y)*min(1,dt*12);pot.rotation.z+=((on?-.80:0)-pot.rotation.z)*min(1,dt*15);
   const ready=on&&abs(pot.position.x-g.position.x+.262)<.03&&pot.rotation.z<-.55&&abs(pot.position.z-B[2])<.05;const s=clamp(used/2.4);if(on)st.color(col(s));const wet=st.step(dt,ready,spout(pot,tip),on?to.set(g.position.x,B[1]+.045+.088*lv[cur],B[2]):to);
   if(wet&&on){const v=dt*.27;used+=v;lv[cur]+=v;sg[cur]+=v*s;sn-=dt;if(sn<0){sn=.09;hiss(.10,900+700*lv[cur],.022)}if(lv[cur]>=LV[rd])good(cur)}
   c.cam.updateMatrixWorld();const w=c.el.clientWidth,h=c.el.clientHeight;
   cu.forEach((g,i)=>{const s=lv[i]>.01?sg[i]/lv[i]:0;g.userData.fill(min(1,lv[i]));{const m=g.userData.w.material;m.color.copy(col(s)).convertSRGBToLinear();m.emissive.copy(m.color)}if(wet&&i===cur)g.userData.w.position.y+=.0016*sin(t*46);const r=rings[i],me=i===want()&&!busy;r.userData.mt.opacity=me?.72+.28*sin(t*6):.55;
    const l=lab[i];l.hidden=!!c.hold||(!me&&lv[i]<LV[rd]);if(l.hidden)return;
    /* 水平對準杯口中心，垂直對準後緣，直橫式和縮放都不會偏到隔壁杯。 */
    g.updateWorldMatrix(true,false); // r128 的 localToWorld 不會更新矩陣，第一幀還沒畫杯子。
    g.localToWorld(v3.set(0,.143,0)).project(c.cam);l.style.left=Math.round((.5+.5*v3.x)*w)+'px';
    g.localToWorld(v3.set(0,.143,-.108)).project(c.cam);l.style.top=Math.round((.5-.5*v3.y)*h)+'px';
   })};
  H.brush={auto(){auto=true},get st(){return {lv,sg:sg.map((v,i)=>lv[i]>.02?v/lv[i]:0),used,busy,rd,at,want:busy?-1:want()}}}})}
/* ================= 一壺三味：看水泡的大小，剛剛好就起鍋 ================= */
async function tea(id){const B=[TABLE[0]+.02,TABLE[1],TABLE[2]+.42];const R=[['綠茶','水泡小小的，像螃蟹的眼睛',.30,.46],['烏龍','水泡大一點，像魚的眼睛',.56,.72],['老茶','整鍋咕嚕咕嚕，大滾！',.86,1.06]];
 return PL.play(id,{c:[B[0],B[1]+.06,B[2]+.11],R:.375,w:.50,dir:[0,1.35,.9],hint:'',how:['泡三壺茶','按住畫面，水越來越滾。','放開手，水慢慢變涼。','指針停在綠色，茶就好了！']},async c=>{
  /* 火候指針：綠色那一格就是要停的地方（主委 12/26「遊戲提示不明確」） */const ga=document.createElement('div');ga.className='heat';ga.innerHTML='<b></b><div><u></u><i></i></div><p><span>涼</span><span>滾</span></p>';c.el.append(ga);const gt=ga.querySelector('b'),gz=ga.querySelector('u'),gn=ga.querySelector('i');const pot=new T.Group(),cl=M('#5d463a',{roughness:.6,side:T.DoubleSide});pot.add(lathe([[.001,.02],[.13,.02],[.17,.06],[.185,.13],[.18,.17],[.192,.18],[.186,.188],[.172,.18],[.172,.13],[.155,.07],[.001,.045]],cl));const hd=mk(new T.CylinderGeometry(.018,.022,.17,10),M('#8a5a36'),.26,.15,0);hd.rotation.z=PI/2+.12;pot.add(hd);c.add(pot,B[0],B[1]+.035,B[2]);const stv=lathe([[.001,0],[.15,0],[.16,.02],[.14,.04],[.001,.04]],M('#8b8f8a',{roughness:.9}));c.add(stv,...B);const fire=glow('#ff8a3a',.5);fire.material.depthTest=false;fire.renderOrder=-1;c.add(fire,B[0],B[1]+.09,B[2]);
  const w=mk(new T.CircleGeometry(.171,48),M('#8fb7a6',{roughness:.05,transparent:true,opacity:.92}),0,.145,0);w.rotation.x=-PI/2;w.castShadow=false;pot.add(w);const N=70,bg=new T.SphereGeometry(1,12,9),bm=M('#eef8f4',{roughness:.05,transparent:true,opacity:.75}),I=new T.InstancedMesh(bg,bm,N);I.frustumCulled=false;pot.add(I);const bb=Array.from({length:N},(_,i)=>({a:i*2.4,r:.02+.145*Math.sqrt((i+.5)/N),t:random(),s:.5+random()}));const mt=new T.Matrix4(),steam=[];for(let i=0;i<10;i++){const s=puff();c.add(s,B[0],B[1]+.2,B[2]);steam.push(s)}
  const bead=mk(new T.SphereGeometry(1,20,16),M('#fff3cf',{roughness:.1}));c.add(bead,B[0]-.39,B[1]+.045,B[2]-.10);/* 樣品珠子自己一個小碟，放在左後方 */const dish=lathe([[.001,0],[.05,0],[.075,.012],[.072,.016],[.001,.008]],M('#4d6a62',{roughness:.45}));c.add(dish,B[0]-.39,B[1],B[2]-.10);const sz=q=>mix(.007,.046,Math.pow(clamp((q-.12)/.95),1.25)),lab=document.createElement('span');lab.className='spot';lab.textContent='水泡要這麼大';c.el.append(lab);const v3=new T.Vector3();let n=0,q=0,busy=false,snd=0,on=false,hold=0,hot=0,fan=0;const cups=[];
  /* 鍋邊一圈小光點：水泡大小剛好的時候，一顆一顆亮起來 */const dots=[];for(let i=0;i<24;i++){const a=PI/2-i/24*PI*2,m=mk(new T.SphereGeometry(.009,10,8),basic('#5a4636',.9),B[0]+cos(a)*.222,B[1]+.215,B[2]-sin(a)*.222);m.castShadow=false;c.add(m,m.position.x,m.position.y,m.position.z);dots.push(m)}
  const NM=['綠茶','烏龍','老茶'],tags=NM.map(s=>{const e=document.createElement('span');e.className='spot tea';e.textContent=s;e.style.opacity=0;c.el.append(e);return e}),slot=i=>[B[0]+(i-1)*.235,B[1],B[2]+.355];
  const ask=()=>{c.hint('第 '+(n+1)+' 壺，'+R[n][0]+'。'+R[n][1]);gz.style.left=(clamp(R[n][2]/1.25)*100).toFixed(1)+'%';gz.style.width=((R[n][3]-R[n][2])/1.25*100).toFixed(1)+'%';bead.scale.setScalar(sz((R[n][2]+R[n][3])/2));w.material.color.set(['#a9c98f','#d6a552','#9a5230'][n]);q=n?.22:.08;hold=0;hot=0};ask();
  c.down=()=>{on=true;PL.ear()};c.up=()=>on=false;const done_=async()=>{busy=true;c.thump(.7);G.tone([523,587,659][n],1,'sine',.14);c.mid(['剛剛好！','聞起來好香！','這一壺最有力氣！'][n],1200);const cu=cupMesh();cu.userData.w.material=w.material.clone();cu.userData.fill(.78);/* 泡好的三杯在前面排一排，每一杯中間都留空 */c.add(cu,...slot(n));cu.scale.setScalar(.01);cups.push(cu);tags[n].style.opacity=1;hiss(.5,1300,.06);n++;await wait(1000);if(!pot.parent)return;if(n>=3){lab.remove();ga.remove();bead.visible=dish.visible=false;c.hint('三種水，三個味道。三杯都泡好了！');await wait(1200);c.finish(true);return}ask();busy=false};
  c.tick=(dt,t)=>{if(!busy){const [,,a,b]=R[n];q=clamp(q+dt*(on?.30:-.10),.02,1.25);if(q>=a&&q<=b){hold+=dt;if(hold>1.35)done_()}else hold=max(0,hold-dt*.5);if(q>b+.03&&!hot){hot=1;c.mid('太滾了！放開手',1300)}if(q<b)hot=0;fan-=dt;if(on&&fan<0){fan=.34;hiss(.20,420,.045)}}dots.forEach((m,i)=>{const k=busy||i<hold/1.35*24;m.material.color.set(k?'#ffd76a':'#5a4636');m.scale.setScalar(k?1.35:1)});const pin=(e,x,y,z,d)=>{v3.set(x,y,z).project(c.cam);e.style.left=max(52,min(c.el.clientWidth-52,(v3.x*.5+.5)*c.el.clientWidth)).toFixed(0)+'px';e.style.top=((-v3.y*.5+.5)*c.el.clientHeight+d).toFixed(0)+'px'};pin(lab,B[0]-.39,B[1]+.09,B[2]-.10,-50);tags.forEach((e,i)=>{const s=slot(i);pin(e,s[0],s[1],s[2]+.08,8)});gn.style.left=(clamp(q/1.25)*100).toFixed(1)+'%';if(!busy&&n<3){const [,,a,b]=R[n],k=q<a?0:q<=b?1:2;if(ga.dataset.k!==k+(on?'a':'b')){ga.dataset.k=k+(on?'a':'b');ga.className='heat k'+k;gt.textContent=k===0?(on?'繼續按，再滾一點…':'水還不夠滾，按住畫面'):k===1?'就是現在！輕輕按、輕輕放，留在綠色裡':'太滾了，放開手！'}}else if(ga.dataset.k!=='x'){ga.dataset.k='x';ga.className='heat k1';gt.textContent='泡好了！'}fire.scale.setScalar(on?.95+.12*sin(t*21):.5);snd-=dt;if(snd<0&&q>.25){snd=.34-.2*min(1,q);G.tone(160+random()*140+q*120,.05,'sine',.012+.035*q)}const reg=q<.5?0:q<.8?1:2;const s0=q<.12?0:sz(q),cnt=floor(clamp((q-.10)*1.6)*N);for(let i=0;i<N;i++){const b=bb[i];b.t+=dt*(.55+q*1.9)*b.s;if(b.t>1){b.t=0;b.a=random()*6.28;b.r=.150*Math.sqrt(random())}const g=sin(min(1,b.t)*PI),s=i<cnt?max(1e-5,s0*(.80+.28*b.s)*g):1e-5;const wob=q>.8?.012*sin(t*17+i):0;mt.makeScale(s,s*.8,s);mt.setPosition(cos(b.a)*b.r,.146+wob+s*.2,sin(b.a)*b.r);I.setMatrixAt(i,mt)}I.instanceMatrix.needsUpdate=true;w.position.y=.145+(q>.8?.006*sin(t*21):0);pot.rotation.z=q>.82?.012*sin(t*37):0;fire.material.opacity=.6+.25*sin(t*11);steam.forEach((s,i)=>{const u=(t*(.25+.3*q)+i/10)%1;s.position.set(B[0]+.05*sin(i*2+u*5),B[1]+.2+u*.5,B[2]+.03*cos(i+u*4)-u*.1);s.material.opacity=.28*q*(1-u);s.scale.setScalar(.08+.28*u)});cups.forEach(g=>g.scale.lerp(new T.Vector3(.80,.80,.80),min(1,dt*9)))};
  H.brush={auto:async()=>{while(n<3&&pot.parent){if(!busy){q=(R[n][2]+R[n][3])/2;hold=2}await wait(60)}}}})}
/* 三杯裡有一杯是小盞泡的 */
async function guess(id,k){const B=[TABLE[0],TABLE[1],TABLE[2]+.40],ord=[0,1,2];for(let i=2;i>0;i--){const j=floor(random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}return PL.play(id,{c:[B[0],B[1]+.07,B[2]],R:.47,w:.56,dir:[0,.9,1],hint:'哪一杯是小盞泡的？先點杯子，三杯都聞聞看',how:['聞聞看','點一杯，就聞一次。','三杯都聞過，再選哪一杯是小盞泡的。']},async c=>{
  const D=[['#b3b36c','清清的。像早上的山。'],['#b59b58','香香的。喝完想睡午覺。'],['#a09a58','……有魚的味道，還有松樹的味道。']],sm=[0,0,0];let pick=false,won=0;const cu=ord.map((d,i)=>{const g=cupMesh();g.scale.setScalar(.98);g.userData.w.material=M(D[d][0],{roughness:.06});g.userData.fill(.8);g.userData.top=.1;c.add(g,B[0]+(i-1)*.33,B[1],B[2]);return g}),me=ord.indexOf(2);/* 每一杯下面記著聞到什麼，才不會忘記 */const SM=['清清的','香香的','有魚味！'],memo=cu.map(()=>{const e=document.createElement('span');e.className='spot tea dim';e.textContent='還沒聞';c.el.append(e);return e}),v4=new T.Vector3();
  /* 松葉和魚鱗先沉在下面，答對了才浮上來 */const lf=mk(new T.BoxGeometry(.003,.003,.06),M('#3f6a45'),-.01,.100,.01),sc=mk(new T.CircleGeometry(.017,18),M('#e8c07a',{metalness:.4,roughness:.2,side:T.DoubleSide}),.03,.099,-.015);sc.rotation.x=-PI/2;lf.visible=sc.visible=false;cu[me].add(lf,sc);const st=cu.map(g=>Array.from({length:4},()=>{const s=puff();c.add(s,g.position.x,B[1]+.2,g.position.z);return s}));
  c.down=async e=>{const i=c.near(e,cu,110);if(i<0||c.lock)return;const d=ord[i];cu[i].userData.j=.4;if(!pick){sm[i]=1;memo[i].textContent=SM[d];memo[i].classList.remove('dim');hiss(.4,900,.03);G.buzz(8);c.lock=1;c.hint(D[d][1]);if(k)k.G.userData.speak=0;await wait(1500);c.lock=0;const n=sm.filter(v=>v).length;if(n>=3){pick=true;c.hint('都聞過了！哪一杯是小盞泡的？點那一杯');G.tone(587,.4,'triangle',.08)}else c.hint(D[d][1]+'　（聞過 '+n+' / 3）');return}
   if(d===2){c.lock=1;won=.001;c.thump(.8);G.good();G.tone(180,.3,'sine',.1);G.tone(240,.25,'sine',.08,.18);lf.visible=sc.visible=true;c.hint('咕嚕。一片魚鱗浮了上來。');c.mid('小盞：「被你聞出來了！」',1900);if(k)k.G.userData.hop=2;await wait(2500);c.finish(true)}else{G.bad();c.hint((d?'這杯是你剛剛泡的，進步了。':'這杯是茶婆婆泡的。')+'　再聞聞看，哪一杯有魚的味道？');pick=false;sm.fill(0)}};
  c.tick=(dt,t)=>{if(won){won=min(1,won+dt*1.1);const y=.100+.030*won;lf.position.y=y;sc.position.y=y-.001;lf.rotation.y=t*.6;sc.position.x=.03+.01*sin(t*2)}cu.forEach((g,i)=>{v4.set(g.position.x,B[1],B[2]+.10).project(c.cam);memo[i].style.left=((v4.x*.5+.5)*c.el.clientWidth).toFixed(0)+'px';memo[i].style.top=((-v4.y*.5+.5)*c.el.clientHeight+10).toFixed(0)+'px';g.userData.j=max(0,(g.userData.j||0)-dt);g.position.y=B[1]+.05*sin(min(1,g.userData.j/.4)*PI);st[i].forEach((s,j)=>{const u=(t*.3+j/4+i*.1)%1;s.position.set(g.position.x+.02*sin(u*7+j),B[1]+.17+u*.26,g.position.z);s.material.opacity=.26*(1-u);s.scale.setScalar(.05+.14*u)})})};H.brush={auto(){c.lock=1;c.finish(true)}}})}
async function petals(id,k,need=36){const o=snap(-17.4,53.6),y=X.zone.ground(...o),NM=['阿粉','小紅','阿粉二號','阿粉三號','紅豆','阿飛','不想下來','胖胖','阿粉四號','轉圈圈','慢慢來','頭暈暈','大梅','中梅','小梅','阿妹','貪睡鬼','跟屁蟲','阿粉五號','小辣椒','軟綿綿','愛漂亮','打噴嚏','圓圓','阿粉六號','不要叫我','最愛乾淨','飄很遠','小不點','大嗓門','阿粉七號','害羞的','差一點','最後一名','真的最後一名','好啦好啦'];
 const po=PL.tall(),UR=po?.95:1.35,UP=po?1.05:1.45;/* 直式：左右範圍縮小，布才不會跑出畫面 */
 return PL.play(id,{c:[o[0],y+1.35,o[1]+(po?.3:0)],R:1.85,w:2.1,near:3,dir:[-1,.13,.05],hint:'左右拖，跟小盞一起用布接花瓣',how:['接花瓣','左右拖，把布拉到花瓣下面。','每一片都有名字，不要漏掉！']},async c=>{const cl=new T.PlaneGeometry(1.15,.95,16,12);cl.rotateX(-PI/2);const cp=cl.attributes.position,cb=cp.array.slice(),cm=M('#f6e7ea',{side:T.DoubleSide,roughness:.85});const cloth=mk(cl,cm);cloth.rotation.y=PI/2;c.add(cloth,o[0],y+.62,o[1]);const col=['#f59ab4','#ffd3df','#ee7f9f','#fff1f4'],mats=col.map(q=>M(q,{side:T.DoubleSide,roughness:.8})),L=[],hold=[];const wnd={on:0,t:1.5,v:0};let u=0,tu=0,sp=0,n=0,birds=[7,15,23,30],done=false,px=0,u0=0,side=1;const line_=NM.map((_,i)=>i);/* 還沒接到的名字，照順序掉 */const HAB={'不想下來':{up:1},'轉圈圈':{sway:.55,spin:3.4},'胖胖':{s:1.55,v:1.15},'慢慢來':{v:.55},'阿飛':{v:1.55},'頭暈暈':{sway:.42,spin:5},'大梅':{s:1.4},'中梅':{s:1.15},'小梅':{s:.8},'差一點':{edge:1},'真的最後一名':{v:.6,s:1.2}};
  k.follow=false;const spawn=b=>{const nm=b?'':NM[line_.shift()],h=HAB[nm]||{},m=b?bird():mk(petalShape,mats[floor(random()*4)]);if(!b)m.scale.setScalar(.17*(h.s||1));side=-side;m.userData={u:side*(h.edge?UP*.98:.30+random()*(UP-.36)),y:y+3.5,v:b?.95:(.66+random()*.18+n*.010)*(h.v||1),a:random()*6,b,fly:0,nm,h,k:h.s||1};c.add(m,o[0],y+3.5,o[1]);L.push(m)};const bird=()=>{const g=new T.Group(),br=M('#8c6a4a'),lt=M('#f0dfc4');const a=mk(new T.SphereGeometry(.085,16,12),br);a.scale.set(.9,.85,1.15);g.add(a);g.add(mk(new T.SphereGeometry(.062,14,10),br,0,.055,.075));g.add(mk(new T.SphereGeometry(.06,14,10),lt,0,-.018,.035));const bk=mk(new T.ConeGeometry(.012,.035,8),M('#e2a13c'),0,.05,.145);bk.rotation.x=PI/2;g.add(bk);for(const s of [-1,1]){const w=mk(new T.SphereGeometry(.055,12,8),M('#6f5238'),s*.075,.0,-.01);w.scale.set(.3,.7,1.2);g.add(w);g.userData['w'+s]=w;const e=mk(new T.BoxGeometry(.018,.003,.003),M('#2a1a16'),s*.026,.068,.130);g.add(e)}const tl=mk(new T.BoxGeometry(.04,.01,.09),M('#6f5238'),0,.0,-.12);g.add(tl);return g};
  c.down=e=>{px=e.clientX;u0=tu};/* 手指走多少，布就走多少；拖到底以後往回拖，馬上就動 */c.move=e=>{const q=u0+(e.clientX-px)/c.el.clientWidth*c.span;tu=clamp(q,-UR,UR);if(q!==tu){u0=tu;px=e.clientX}};let dip=0;
  c.tick=(dt,t)=>{u+=(tu-u)*min(1,dt*24);/* 畫面右邊＝ +z */cloth.position.z=o[1]+u;dip*=Math.exp(-dt*9);cloth.position.y=y+.62-dip;for(let i=0;i<cp.count;i++){const x=cb[i*3],z=cb[i*3+2];cp.setY(i,-.13*(1-(x/.575)**2)*(1-(z/.475)**2*.6)+.012*sin(t*5+x*6))}cp.needsUpdate=true;cl.computeVertexNormals();k.x=o[0]+.06;k.z=o[1]+u+.86;k.face=PI*1.5-.55;k.G.userData.moving=abs(tu-u)>.04;hold.forEach((m,i)=>{m.position.z=o[1]+u+m.userData.hz});if(done)return;sp-=dt;if(sp<0){sp=max(.80,1.18-n*.014);if(birds.length&&n>=birds[0]){birds.shift();spawn(true)}else if(line_.length&&!(line_.length===1&&L.some(m=>!m.userData.b))){spawn(false);if(n>=20&&line_.length>3&&random()<.45)spawn(false)}}
   /* 十片以後開始有風：先聽到風聲，花瓣再一起往那邊飄 */if(n>=10){wnd.t-=dt;if(wnd.t<0){if(wnd.on){wnd.on=0;wnd.t=2.6+random()*2.6}else{wnd.on=random()<.5?-1:1;wnd.t=1.9;hiss(1.5,520,.08);c.mid(wnd.on<0?'起風了！往左邊飄！':'起風了！往右邊飄！',1100)}}wnd.v+=((wnd.on||0)*.62-wnd.v)*min(1,dt*2.2);if(abs(wnd.v)>.02)for(const m of L){const q=m.userData;if(!q.fly&&!q.b)q.u=clamp(q.u+wnd.v*dt,-UP,UP)}}
   for(let i=L.length-1;i>=0;i--){const m=L[i],q=m.userData;if(q.fly){q.fly+=dt;q.y+=dt*(1.1+q.fly);q.u+=dt*sin(t*3+q.a)*.6;m.position.set(o[0]+q.fly*.5,q.y,o[1]+q.u);m.rotation.set(-PI/2,0,q.a);m.scale.x=(q.b?1:.17*q.k)*(q.b?1:abs(sin(t*18+q.a)));if(q.fly>1.5&&q.nm&&!q.call){q.call=1;c.mid('小盞：「'+q.nm+'——！回來——！」',1500);G.tone(520,.18,'triangle',.06);G.tone(700,.25,'triangle',.06,.14)}if(q.fly>2.6){if(q.nm)line_.unshift(NM.indexOf(q.nm));c.drop(m);L.splice(i,1)}continue}if(q.h&&q.h.up&&!q.upd&&q.y<y+1.7){q.upd=1;q.lift=1.0;c.mid('（它又飄上去了。）',1200)}q.lift=max(0,(q.lift||0)-dt);q.y-=q.v*dt*(q.lift>0?-1.6:1);const su=q.u+(q.b?0:(q.h.sway||.16)*sin(t*(q.h.spin?2.6:1.7)+q.a));m.position.set(o[0]+.05,q.y,o[1]+su);if(q.b)m.rotation.set(.2,PI*1.5,.15*sin(t*2));else m.rotation.set(t*1.3+q.a,q.a+t*(q.h.spin||1),.6*sin(t*2+q.a));
    if(q.y<y+.60&&q.y>y+.40&&abs(su-u)<.47){L.splice(i,1);dip=q.b?.13:.06;G.buzz(q.b?[10,30,10]:8);ringAt(c,o[0]-.1,y+.66,o[1]+su,'#ffd3df',q.b?.5:.28);if(q.b){c.mid('一隻睡著的小鳥。噓——',1500);G.tone(880,.3,'sine',.06)}else{n++;G.tone([523,587,659,784,880][n%5],.35,'sine',.09);c.mid('「'+q.nm+'」',1000)}q.hz=su-u;m.position.y=y+.55;if(!q.b)m.scale.setScalar(.17*q.k);m.rotation.set(q.b?.1:-PI/2+.2*sin(q.a),q.b?PI*1.5:0,q.a);m.position.x=o[0]+(random()-.5)*.35;hold.push(m);c.hint('接到　'+min(n,need)+' / '+need);if(n>=need){done=true;fin()}}else if(q.y<y+.05){if(q.b){q.fly=.01;c.mid('小鳥：嚇我一跳！',1100)}else{q.fly=.01;m.material=mats[3];if(n<3)c.mid('沒接到，變成白蝴蝶了',1000)}}}};
  const fin=async()=>{G.good();k.G.userData.hop=2;c.hint('三十六片，全部都有名字了！');await wait(1700);c.finish(true)};H.brush={auto(){n=need;done=true;fin()},get st(){return {n,u,span:c.span,L:L.map(m=>[m.userData.u,m.userData.y-y,m.userData.fly?1:0,m.userData.b?1:0])}}}})}
/* 會笑的竹子：按住吹氣，放開換氣，讓光點跟著綠區走。 */
async function bambooBreath(id,{zhu=null,outro=null}={}){
 const o=snap(44,10),y=X.zone.ground(...o),dir=[1,.16,0];
 return PL.play(id,{
  c:[o[0],y+1.08,o[1]-(zhu?.24:0)],R:1.75,w:zhu?1.62:1.32,cut:PL.tall()?3.4:1.53,dir,
  hint:'按住往右，放開往左',
  how:['跟著竹風吹笛','按住畫面或空白鍵往右。','放開，光點就往左。','跟著綠色區域走 30 秒。','連續離開 3 秒就得重來。']
 },c=>{
  const fq=[392,440,494,587];
  const pl=['#7fae62','#5f9c5b','#9bb860','#4f8a6b'].map((color,i)=>{
   const g=new T.Group(),m=M(color,{roughness:.45}),dk=M('#39603a');
   for(let j=0;j<4;j++){
    g.add(mk(new T.CylinderGeometry(.062,.066,.62,18),m,0,.31+j*.64,0));
    const r=mk(new T.TorusGeometry(.066,.011,8,24),dk,0,.63+j*.64,0);r.rotation.x=PI/2;g.add(r)
   }
   for(let j=0;j<7;j++){
    const l=mk(petalShape,M('#5f9c5b',{side:T.DoubleSide}));l.scale.set(.10,.42,.1);
    l.position.set(0,1.25+j*.18,0);l.rotation.set(.5,j*2.1,1.1+.3*(j%2));g.add(l)
   }
   const shine=glow('#ffe8a3',.57);shine.position.set(0,.82,.09);g.add(shine);
   g.userData={m,shine,p:0,bow:0};const z=o[1]-(i-1.5)*.56;
   c.add(g,o[0],X.zone.ground(o[0],z)-.03,z);g.rotation.y=PI/2;return g
  });
  const original=zhu&&{x:zhu.x,z:zhu.z,y:zhu.y,face:zhu.face};
  if(zhu){zhu.x=o[0]-.25;zhu.z=o[1]-1.42;zhu.y=undefined;zhu.face=PI/2}
  const panel=document.createElement('div');
  panel.className='bambooBreath';panel.hidden=!!c.hold;
  panel.innerHTML='<div><strong aria-live="polite"></strong><span></span><small></small></div><div class="air"><b></b><i></i></div>';
  c.el.append(panel);
  const title=panel.querySelector('strong'),warn=panel.querySelector('span'),tip=panel.querySelector('small');
  const dot=panel.querySelector('i'),zone=panel.querySelector('b');
  const duration=30,grace=3,radius=.14,speed=.48;
  let at=0,air=.5,target=.5,elapsed=0,outside=0,phase='ready',source=null,closed=false,auto=false;
  zone.style.width=radius*200+'%';
  const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  const display=()=>{
   const danger=phase==='play'&&outside>0;
   panel.classList.toggle('danger',danger||phase==='failed');
   text(title,phase==='ready'?'按住開始吹笛':phase==='failed'?'氣息斷了':phase==='paused'?'已暫停':
    danger?(air<target?'按住往右 →':'← 放開往左'):'氣息穩定');
   text(warn,danger?max(.1,grace-outside).toFixed(1)+' 秒內回來':'');
   text(tip,phase==='failed'?'按住再試一次':phase==='paused'?'按住繼續':elapsed>=duration?'回到綠區':'剩 '+Math.ceil(duration-elapsed)+' 秒');
   zone.style.left=(target-radius)*100+'%';dot.style.left=air*100+'%';
  };
  display();
  const beep=(i,v=1)=>{
   pl[i].userData.p=1;
   G.tone(fq[i],.55,'sine',.14*v);G.tone(fq[i]*2.02,.18,'triangle',.05*v);hiss(.08,1500,.05)
  };
  // 和四根竹子同音的青竹笛。短按接下一音，持續吹氣時用合奏的拍長連奏。
  const keys=[4,5,6,8],beat=.33;
  let voice=null,ctx=null,finger=-1,direction=1,nextNote=0,attack=0;
  const quiet=(end=false)=>{
   if(!voice)return;
   if(end){voice.end();voice=ctx=null}
   else voice.off()
  };
  const blow=pressed=>{
   nextNote=beat;
   if(auto||!window.MZFluteKit?.voice)return;
   try{
    const ac=G.ear();
    if(!ac){quiet();return}
    if(ctx!==ac){
     quiet(true);
     voice=window.MZFluteKit.voice(ac,G.output(ac));ctx=ac;voice.set(.82)
    }
    if(finger<=0)direction=1;
    else if(finger===keys.length-1)direction=-1;
    else if(pressed&&abs(air-target)>.10)direction=air<target?1:-1;
    finger+=direction;
    if(!voice.on)attack=ac.currentTime;
    voice.on_(keys[finger]);
    pl[finger].userData.p=1
   }catch{quiet(true)} // 裝置沒有可用的音效時仍能完成任務。
  };
  const finish=async()=>{
   phase='done';source=null;quiet(true);panel.hidden=true;G.good();c.hint('四根竹子都響了！');
   if(zhu)zhu.G.userData.laugh=3;
   await wait(900);if(closed)return;
   if(outro){
    c.mid('（這次吹得好好的，她還是笑了。）',2600);
    await wait(1500);if(closed)return;
    /* 保留原本的合奏。小盞總是慢半拍。 */
    const kid=cast.byName('小盞');
    for(const i of outro.flat()){
     if(closed)return;
     beep(i,.9);pl[i].userData.bow=1;
     setTimeout(()=>{if(closed)return;G.tone(fq[i]*1.5,.22,'triangle',.05);if(kid)kid.G.userData.speak=.3},190);
     await wait(window.LakeQuick?20:330)
    }
    await wait(700)
   }
   if(!closed)c.finish(true)
  };
  const down=key=>{
   if(phase==='done'||closed||c.hold||source!==null)return;
   if(phase==='failed'){
    at=elapsed=outside=0;air=target=.5;finger=-1;
    for(const g of pl)g.userData.p=g.userData.bow=0;
   }
   phase='play';source=key;blow(true);display()
  };
  const up=key=>{
   if(source!==key)return;
   source=null;
   // 手機輕點可能在同一個音訊區塊內放開。留一點起音，下一次按下會接管同一個聲部。
   if(voice?.on)voice.off(max(ctx.currentTime,attack+.075))
  };
  const pause=()=>{
   if(phase!=='play')return;
   source=null;phase='paused';quiet();display()
  };
  c.down=e=>down(e.pointerId);
  c.up=e=>{if(e.type==='pointercancel'&&source===e.pointerId)pause();else up(e.pointerId)};
  const key=e=>{
   if(closed||phase==='done'||!(e.code==='Space'||e.key===' '))return;
   if(e.type==='keydown'&&(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.target?.closest?.('input,textarea,select,[contenteditable="true"]')))return;
   e.preventDefault();e.stopPropagation();
   if(e.type==='keyup')up('space');
   else if(!e.repeat){if(c.hold)c.go();down('space')}
  };
  const lost=e=>{if(source===e.pointerId)pause()};
  window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
  window.addEventListener('blur',pause);document.addEventListener('visibilitychange',pause);
  c.el.addEventListener('lostpointercapture',lost);
  c.begun.then(()=>{if(!closed)panel.hidden=false});
  c.over.then(()=>{
   closed=true;source=null;quiet(true);
   window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);
   window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',pause);
   c.el.removeEventListener('lostpointercapture',lost);
   if(zhu){Object.assign(zhu,original);zhu.G.userData.laugh=0}
  });
  const step=dt=>{
   // 目標的最快移速低於光點。達到 30 秒時若還在容錯期內，保留剩餘秒數讓玩家追上。
   elapsed=min(duration,elapsed+dt);
   if(duration-elapsed<1e-8)elapsed=duration;
   target=.5+.215*sin(elapsed*.83)+.105*sin(elapsed*1.64);
   if(auto)source=air<target?'auto':null;
   air=clamp(air+speed*dt*(source===null?-1:1));
   if(abs(air-target)>radius){
    outside+=dt;
    if(outside>=grace-1e-8){
     source=null;phase='failed';outside=grace;quiet();G.buzz([20,50,20]);
    }
    return
   }
   outside=0;
   if(elapsed>=duration*(at+1)/pl.length){
    if(voice)pl[at].userData.p=1;else beep(at);
    pl[at++].userData.bow=1;G.buzz(12);
    if(at===pl.length)finish()
   }
  };
  c.tick=(dt,t)=>{
   if(closed||c.hold)return;
   if(auto&&phase!=='play'&&phase!=='done')down('auto');
   if(phase==='play'){
    for(let left=dt;left>0&&phase==='play';left-=.05)step(min(.05,left));
    if(phase==='play'&&source!==null&&!auto&&(nextNote-=dt)<=0)blow(false);
    display()
   }
   pl.forEach((g,i)=>{
    const u=g.userData,active=i===at;
    u.p=max(0,u.p-dt*2.6);u.bow=max(0,u.bow-dt*2.2);
    g.rotation.z=.012*sin(t*1.1+i)+.10*sin(u.p*PI)*sin(t*40);
    g.rotation.x=.16*sin(u.bow*PI);
    const q=max(u.p*u.p,active?.20+air*.75:i<at?.15:0);
    u.m.emissive.setRGB(.62*q,.50*q,.12*q);
    u.shine.material.opacity=active?.62+.18*sin(t*4):i<at?.24:0;
    if(active)u.shine.position.y=.82+.58*air
   })
  };
  H.brush={auto(){auto=true},get st(){return {at,air,target,radius,elapsed,outside,phase,held:source!==null,done:phase==='done'}}}
 })
}
/* ================= 照順序：雛菊（會瞪人） ================= */
async function simon(id,{kind,rounds=4,start=3,song=null,zhu=null}){
 if(kind==='bamboo')return bambooBreath(id,{zhu,outro:song});
 const o=snap(21.5,45.6),y=X.zone.ground(...o),dir=[.12,.42,-1],col=['#fffaf0','#f6c342','#ef8fae','#9d8fe0'],fq=[523,587,659,784];
 return PL.play(id,{c:[o[0],y+.50,o[1]],R:PL.tall()?1.28:.80,w:1.3,dir,hint:'看花點頭的順序，照著點'},async c=>{
  const right=new T.Vector3(...dir).cross(new T.Vector3(0,1,0)).normalize().multiplyScalar(-1);
  const pl=col.map((q,i)=>{const g=new T.Group(),u=(i-1.5)*.62;const s=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,0,0),new T.Vector3(.04,.25,0),new T.Vector3(0,.5,0)),10,.014,8),M('#5b8f4e'));g.add(s);for(const d of [-1,1]){const l=mk(new T.SphereGeometry(.09,12,8),M('#6fa05a'),d*.09,.12,0);l.scale.set(1,.16,.42);l.rotation.z=d*.6;g.add(l)}const h=new T.Group();h.position.y=.52;const pm=M(q,{side:T.DoubleSide,roughness:.7});for(let l=0;l<2;l++)for(let j=0;j<11;j++){const p=mk(petalShape,pm);p.scale.set(.10,.20-.03*l,.1);const w=new T.Group();w.rotation.z=(j+l*.5)/11*PI*2;p.position.y=.055;p.rotation.x=-.28-.2*l;w.add(p);w.position.z=.012*l;h.add(w)}const co=mk(new T.SphereGeometry(.082,22,16),M(i===1?'#c97a2b':'#f2b63c',{roughness:.8}));co.scale.z=.6;co.position.z=.02;h.add(co);const ey=new T.Group();for(const d of [-1,1]){const e=mk(new T.SphereGeometry(.017,12,10),M('#2a1a16',{roughness:.2}),d*.03,.008,.066);ey.add(e);const b=mk(new T.BoxGeometry(.036,.008,.008),M('#2a1a16'),d*.03,.036,.066);b.rotation.z=d*.5;ey.add(b)}ey.scale.y=.01;h.add(ey);g.add(h);g.userData={h,ey};g.scale.setScalar(1.15);g.userData.top=.55;g.userData.p=0;const q2=[o[0]+right.x*u,o[1]+right.z*u];c.add(g,q2[0],X.zone.ground(...q2)-.03,q2[1]);g.rotation.y=atan2(dir[0],dir[2]);return g});
  const seq=[];let at=0,inp=false,glare=0;
  const beep=i=>{pl[i].userData.p=1;G.tone(fq[i],.45,'triangle',.12)};
  const show=async()=>{inp=false;c.hint('看好：第 '+(seq.length-start+1)+' / '+rounds+' 段');await wait(700);for(const i of seq){if(!pl[0].parent)return;beep(i);await wait(max(300,560-seq.length*22))}at=0;inp=true;c.hint('換你了，照順序敲　'+'○'.repeat(seq.length))};
  const more=()=>{let v;do v=floor(random()*4);while(seq.length&&v===seq[seq.length-1]&&random()<.7);seq.push(v)};for(let i=0;i<start;i++)more();
  c.down=async e=>{if(!inp)return;const i=c.near(e,pl,90);if(i<0)return;if(i!==seq[at]){inp=false;G.bad();glare=2.2;c.mid('花瞪你了！',1300);await wait(1900);if(pl[0].parent)show();return}beep(i);G.buzz(10);at++;c.hint('換你了，照順序敲　'+'●'.repeat(at)+'○'.repeat(seq.length-at));if(at>=seq.length){inp=false;c.thump(.5);if(seq.length-start+1>=rounds){await wait(500);G.good();c.hint('花環編好了！');pl.forEach((g,j)=>setTimeout(()=>g.userData.p=1,j*140));await wait(1500);c.finish(true);return}c.mid(['很好！','對了！','好厲害！'][seq.length%3],700);more();await wait(700);show()}};
  c.tick=(dt,t)=>{glare=max(0,glare-dt);pl.forEach((g,i)=>{const u=g.userData;u.p=max(0,u.p-dt*2.6);const s=sin(u.p*PI);u.h.rotation.x=.12+.75*s-(glare>0?.10:0);u.h.scale.setScalar(1+.22*s);u.h.rotation.z=.05*sin(t*1.4+i);u.ey.scale.y+=((glare>0?1:.01)-u.ey.scale.y)*min(1,dt*14);if(glare>0)u.h.rotation.y=.06*sin(t*30)*(glare>1.6?1:0)})};
  c.begun.then(()=>pl[0].parent&&show());H.brush={auto:async()=>{while(pl[0].parent){if(inp)await c.down({clientX:0,clientY:0,_i:seq[at]});await wait(60)}}};const n0=c.near;c.near=(e,l,p)=>e._i!==undefined?e._i:n0(e,l,p)})}
/* ================= 花環：小盞轉花圈，玩家看準空位，點一下插一朵 ================= */
const daisy=(q,yellow)=>{const h=new T.Group(),pm=M(q,{side:T.DoubleSide,roughness:.7});for(let l=0;l<2;l++)for(let j=0;j<11;j++){const p=mk(petalShape,pm);p.scale.set(.10,.20-.03*l,.1);const w=new T.Group();w.rotation.z=(j+l*.5)/11*PI*2;p.position.y=.055;p.rotation.x=-.28-.2*l;w.add(p);w.position.z=.012*l;h.add(w)}const co=mk(new T.SphereGeometry(.082,22,16),M(yellow?'#c97a2b':'#f2b63c',{roughness:.8}));co.scale.z=.6;co.position.z=.02;h.add(co);const ey=new T.Group();for(const d of [-1,1]){ey.add(mk(new T.SphereGeometry(.017,12,10),M('#2a1a16',{roughness:.2}),d*.03,.008,.066));const b=mk(new T.BoxGeometry(.036,.008,.008),M('#2a1a16'),d*.03,.036,.066);b.rotation.z=d*.5;ey.add(b)}ey.scale.y=.01;h.add(ey);h.userData={ey,glare:0};return h};
const DCOL=['#fffaf0','#f6c342','#ef8fae','#9d8fe0'],vine=(R)=>{const g=new T.Group();for(let k=0;k<3;k++){const P=[];for(let i=0;i<72;i++){const a=i/72*PI*2,q=a*9+k*2.1;P.push(new T.Vector3(cos(a)*(R+.024*cos(q)),sin(a)*(R+.024*cos(q)),.024*sin(q)))}g.add(mk(new T.TubeGeometry(new T.CatmullRomCurve3(P,true),150,.015,7,true),M(['#7a9a4e','#5f7f3c','#93a85a'][k])))}for(let i=0;i<26;i++){const l=mk(new T.SphereGeometry(.055,10,7),M(i%2?'#6fa05a':'#5b8f4e')),a=i/26*PI*2;l.position.set(cos(a)*(R+(i%2?.05:-.05)),sin(a)*(R+(i%2?.05:-.05)),-.012);l.scale.set(1,.42,.16);l.rotation.z=a+(i%2?.6:2.4);g.add(l)}return g};
/* 編好的小花環：沿著石頭表面繞一圈，花朝外，不會浮在空中 */
const crown=body=>{const g=new T.Group(),B=.80,at=(a,k=0)=>{const p=body.userData.surf(a,B+.05*sin(a*2+1)),n=new T.Vector3(sin(a)*cos(B),sin(B),cos(a)*cos(B));return [p.addScaledVector(n,k),n]};for(let k=0;k<3;k++){const P=[];for(let i=0;i<60;i++){const a=i/60*PI*2,q=a*9+k*2.1,[p]=at(a,.012+.010*sin(q));p.y+=.014*cos(q);P.push(p)}const v=mk(new T.TubeGeometry(new T.CatmullRomCurve3(P,true),130,.0085,6,true),M(['#7a9a4e','#5f7f3c','#93a85a'][k]));g.add(v)}
 for(let i=0;i<22;i++){const a=i/22*PI*2+.1,[p,n]=at(a,.012),l=mk(new T.SphereGeometry(.036,9,6),M(i%2?'#6fa05a':'#5b8f4e'));l.scale.set(1,.42,.16);l.position.copy(p);l.position.y+=i%2?.028:-.026;l.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);l.rotateZ(i%2?.6:2.2);g.add(l)}
 for(let i=0;i<9;i++){const a=i/9*PI*2,[p,n]=at(a,.030),d=daisy(DCOL[i%4],i%4===1);d.scale.setScalar(.40);d.position.copy(p);d.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);g.add(d)}return g};
async function wreath(id,k,need=18){const o=snap(21.5,45.6),y=X.zone.ground(...o),dir=[.10,.16,-1],R=.50,GAP=.30,po=PL.tall(),sk=po?.86:.98,sj=po?.88:1.05,bk=po?.30:0,ju=cast.byName('菊花仙'),j0=ju&&{x:ju.x,z:ju.z,face:ju.face};let r;const rt=new T.Vector3(...dir).cross(new T.Vector3(0,1,0)).normalize().multiplyScalar(-1);
 try{if(k){k.follow=false;k.x=o[0]-rt.x*sk-dir[0]*bk;k.z=o[1]-rt.z*sk-dir[2]*bk;k.y=undefined;k.face=atan2(o[0]+dir[0]*1.2-k.x,o[1]+dir[2]*1.2-k.z)}if(ju){ju.x=o[0]+rt.x*sj-dir[0]*bk;ju.z=o[1]+rt.z*sj-dir[2]*bk;ju.face=atan2(o[0]+dir[0]*1.2-ju.x,o[1]+dir[2]*1.2-ju.z)}
 r=await PL.play(id,{c:[o[0],y+1.17,o[1]],R:1.14,w:1.38,dir,hint:'花圈會一直轉。空的地方轉到最上面，就點一下，把花插進去',how:['編花環','花會掉在花圈的最上面。','那裡是空的，就點一下！']},async c=>{const face=atan2(dir[0],dir[2]),st=new T.Group(),wd=M('#8a5a36');for(const s of [-1,1]){const q=mk(new T.CylinderGeometry(.022,.028,1.62,10),wd,s*.17,.36,-.10);q.rotation.z=s*.16;st.add(q)}st.add(mk(new T.CylinderGeometry(.03,.03,.34,12),M('#6b452b'),0,0,-.05));st.children[2].rotation.x=PI/2;c.add(st,o[0],y+.86,o[1]);st.rotation.y=face;
  const rg=new T.Group(),v=vine(R);rg.add(v);for(let i=0;i<4;i++){const s=mk(new T.CylinderGeometry(.009,.009,R,6),wd,0,0,-.02);s.position.set(cos(i*PI/2+.4)*R/2,sin(i*PI/2+.4)*R/2,-.02);s.rotation.z=i*PI/2+.4-PI/2;rg.add(s)}const hold=new T.Group();hold.add(rg);hold.rotation.y=face;c.add(hold,o[0],y+.86,o[1]);
  const put=[];let ang=0,sp=.95,n=0,next=null,fly=null,stop=0,won=false,auto=false,bad=0,fall=[];const mkNext=()=>{next=daisy(DCOL[n%4],n%4===1);next.scale.setScalar(.95);next.position.set(0,R+.46,.06);hold.add(next)};mkNext();
  /* 上面的箭頭：花會插在這裡 */const ar=mk(new T.ConeGeometry(.055,.13,14),new T.MeshBasicMaterial({color:'#fff2b8'}),0,R+.20,.09);ar.rotation.x=PI;ar.castShadow=false;hold.add(ar);
  const near=()=>{let m=9,w=null;for(const p of put){const d=abs(atan2(sin(PI/2-(p.a+ang)),cos(PI/2-(p.a+ang))));if(d<m){m=d;w=p}}return [m,w]};
  c.down=()=>{if(fly||won||stop>0||!next)return;/* 點下去那一刻就決定插在哪裡，花掉下來的時候跟著花圈走 */fly={d:next,t:0,a:PI/2-ang,hit:near()};next=null;G.buzz(8)};
  const land=()=>{const {d,a,hit:[m,w]}=fly;fly=null;if(m<GAP){bad++;stop=.9;w.d.userData.glare=1.5;c.shake=.35;G.bad();c.mid(['壓到了！花瞪你一眼','菊花仙：「對、對不起對不起……」','小盞：「它生氣了！快跑！」'][(bad-1)%3],1300);fall.push({d,v:[.6*(random()<.5?-1:1),1.1],t:0});if(ju)ju.G.userData.shy=1.6;setTimeout(()=>{if(!won&&hold.parent)mkNext()},700);return}
   put.push({a,d});c.thump(n+1>=need?1:.4);hold.remove(d);rg.add(d);d.position.set(cos(a)*R,sin(a)*R,.055);d.rotation.z=-ang;d.userData.pop=1;n++;G.tone([523,587,659,784,880,988][n%6],.5,'triangle',.11);ringAt(c,o[0],y+.86+R,o[1],'#fff2c8',.4,false);if(k&&n%4===0)k.G.userData.hop=.8;
   if(n>=need){won=true;c.hint('花環編好了！');G.good();if(k)k.G.userData.hop=1.6;if(ju)ju.G.userData.hop=1;(async()=>{await wait(1900);c.finish(true)})();return}if(n%4===0){sp=-sp*1.12;c.mid(n===4?'換一邊轉！':'又換一邊轉了！',1100)}c.hint('花 '+n+' / '+need+'　・　花圈最上面是空的，就點一下');mkNext()};
  c.tick=(dt,t)=>{stop=max(0,stop-dt);const w=won?3.2:stop>0?.15*Math.sign(sp):sp*(1+.32*sin(t*.9));ang+=w*dt;rg.rotation.z=ang;if(k)k.G.userData.speak=0;if(next){next.position.y=R+.46+.015*sin(t*4);if(auto){const [m]=near();if(m>GAP+.08&&stop<=0)c.down()}}if(fly){fly.t+=dt/.11;const q=min(1,fly.t),b=fly.a+ang;fly.d.position.set(cos(b)*R*q,mix(R+.46,sin(b)*R,q),.06);if(fly.t>=1)land()}
   /* 插好的花會自己擠一擠，永遠留得出一個夠大的空位 */if(!won&&put.length>1){const s=[...put].sort((a,b)=>atan2(sin(a.a),cos(a.a))-atan2(sin(b.a),cos(b.a))),g0=min(.50,(PI*2-1.0)/max(1,need-1));s.forEach((p,i)=>{const q=s[(i+1)%s.length];let g=(atan2(sin(q.a),cos(q.a))-atan2(sin(p.a),cos(p.a))+PI*4)%(PI*2);if(s.length===2&&i&&g===0)return;if(g<g0){const m=(g0-g)*min(.5,dt*1.6);p.a-=m;q.a+=m}});/* 最大的那個空位再撐開一點，不然花平均散開以後，最後一朵會插不進去 */{let gm=-1,ce=0;s.forEach((p,i)=>{const e=s[(i+1)%s.length],g=(atan2(sin(e.a),cos(e.a))-atan2(sin(p.a),cos(p.a))+PI*4)%(PI*2);if(g>gm){gm=g;ce=p.a+g/2}});if(gm<1.02)for(const p of s){const d=atan2(sin(p.a-ce),cos(p.a-ce));p.a+=Math.sign(d)*(1-abs(d)/PI)*min(.05,dt*.7)}}for(const p of put)p.d.position.set(cos(p.a)*R,sin(p.a)*R,.055)}
   for(const p of put){const u=p.d.userData;u.pop=max(0,(u.pop||0)-dt*3);u.glare=max(0,u.glare-dt);p.d.scale.setScalar(.95*(1+.35*sin(u.pop*PI)));u.ey.scale.y+=((u.glare>0?1:.01)-u.ey.scale.y)*min(1,dt*14);p.d.rotation.z=u.glare>0?-ang+.10*sin(t*34):p.d.rotation.z+atan2(sin(-ang-p.d.rotation.z),cos(-ang-p.d.rotation.z))*min(1,dt*20)}
   for(const f of fall){f.t+=dt;f.v[1]-=5*dt;f.d.position.x+=f.v[0]*dt;f.d.position.y+=f.v[1]*dt;f.d.rotation.z+=dt*7;if(f.t>1.5&&f.d.parent)f.d.parent.remove(f.d)}ar.position.y=R+.20+.02*sin(t*6);ar.visible=!won};
  c.hint('花 0 / '+need+'　・　花圈最上面是空的，就點一下');H.brush={auto(){auto=true}}})}finally{if(ju){Object.assign(ju,j0)}if(k)k.follow=true}return r}
/* ================= 擺渡：真的船、真的湖，一頭山羊客人 ================= */
async function ferry(id,k){const boat=X.scene.getObjectByName('繫舟'),b0=boat.position.clone(),br=boat.rotation.y,W=.5,R=env.rng(env.S.seed+5);
 /* 路線：渡口 → 湖心塔西邊 → 塔和小島中間 → 東北邊的沙灘。兩旁實際量過都是水 */
 const cv=new T.CatmullRomCurve3([[3.6,26.6],[9.5,24.6],[16.5,22.6],[22.6,18.0],[22.0,12.4],[15.6,11.0],[8.4,14.6],[1.0,14.4],[-6.4,11.6],[-10.6,5.4],[-12.4,-2],[-9.0,-12],[-3.4,-19.1],[4.5,-27],[15,-33.4],[25,-36.4],[33.7,-36.5]].map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal'),D=cv.getLength(),fr=s=>{const t=clamp(s/D),p=cv.getPointAt(t),d=cv.getTangentAt(t);return {x:p.x,z:p.z,dx:d.x,dz:d.z}},at=(s,u)=>{const f=fr(s);return [f.x-f.dz*u,f.z+f.dx*u]};
 // 水線按地面三角形與塔基外沿量。先留船舷及轉舵時的船頭空間，
 // 再沿航道往前、往後收窄，讓船在過彎前就逐漸回正。
 // 船長 4.5，半長 2.25 再留 .55 給水線取樣、船頭和轉彎的誤差。
 const steps=Math.ceil(D*2),ROOM=[],clearance=2.8,travel=5.2;
 function room(i,side){
  const f=fr(i*D/steps);
  for(let q=.25;q<=travel+clearance;q+=.25){
   const x=f.x-f.dz*q*side,z=f.z+f.dx*q*side;
   if(hypot(x-2,z+9)<7.72||X.zone.ground(x,z,true)>W-.16)return clamp(q-clearance,0,travel);
  }
  return travel;
 }
 for(let i=0;i<=steps;i++)ROOM.push([-room(i,-1),room(i,1)]);
 ROOM[steps]=[0,0]; // 木船在沙灘中央靠岸，山羊才不會隔著一段水跳上岸。
 function taper(i,j){
  const r=ROOM[i],prev=ROOM[j],step=.43*D/steps;
  r[0]=max(r[0],prev[0]-step);r[1]=min(r[1],prev[1]+step);
 }
 for(let i=1;i<=steps;i++)taper(i,i-1);
 for(let i=steps-1;i>=0;i--)taper(i,i+1);
 const lim=s=>{
  const t=clamp(s/D)*steps,i=min(floor(t),steps-1),a=ROOM[i],b=ROOM[i+1];
  return [mix(a[0],b[0],t-i),mix(a[1],b[1],t-i)];
 };
 const gt=F.make('goat');for(let i=0;i<60&&!gt.userData.real;i++)await wait(50);alive(id);boat.rotation.order='YXZ';boat.updateMatrixWorld(true);
 let r,s=0,u=0,v=0,hd=0,st=0,want=0,hits=0,lit=0,done=false,stun=0,gu=0,gw=0,gnext=7,first=true;const sm=x=>x*x*(3-2*x);
 try{const f0=fr(0);r=await PL.play(id,{c:[f0.x+f0.dx*2,1.2,f0.z+f0.dz*2],R:2.6,dir:[-f0.dx,.40,-f0.dz],hint:'左右拖，轉船頭',how:['送山羊過湖','手指左右拖，船就往那邊轉。','從兩盞水燈中間划過去。','山羊靠哪邊，船就往哪邊歪！']},async c=>{
   const WK=window.LakeWake;WK.attach(X.scene,W+.012);
   /* 水燈：一對一對排成路。划過去就變亮 */
   const lantern=()=>{const g=new T.Group();for(let l=0;l<2;l++)for(let n=0;n<7;n++){const h=new T.Group(),p=mk(petalShape,M(l?'#fff1de':'#f6a9bd',{side:T.DoubleSide,roughness:.6}));p.scale.set(.52,.56-.1*l,.5);p.rotation.x=-(l?.42:.95);p.position.z=.05;h.rotation.y=(n+l*.5)/7*PI*2;h.add(p);g.add(h)}const f=mk(new T.CylinderGeometry(.075,.09,.30,14),new T.MeshBasicMaterial({color:'#ffcf7a'}),0,.17,0);f.castShadow=false;g.add(f);const w=glow('#ffb95a',1.1);w.position.y=.30;g.add(w);g.userData={w,f};return g};
   const po=PL.tall(),NG=15,gate=[];for(let i=0;i<NG;i++){const ss=9+i*(D-19)/(NG-1),L=lim(ss),c0=clamp([0,1.2,-1.4,1.7,-1.0,1.4,-1.7,.6,1.5,-1.3,.9,-.6,1.5,-1.6,0][i]*(po?.62:1),L[0]+1.5,L[1]-1.5),g={s:ss,u:L[1]-L[0]<3.4?(L[0]+L[1])/2:c0,half:min(po?1.5:1.75,(L[1]-L[0])/2+.3),on:0,m:[]};for(const e of [-1,1]){const p=at(ss,g.u+e*(g.half+.15)),m=lantern();m.scale.setScalar(1.3);c.add(m,p[0],W,p[1]);g.m.push(m)}gate.push(g)}
   /* 荷葉：長在兩對水燈中間，要繞過去 */
   const leafM=M('#4f8a5b',{roughness:.6,side:T.DoubleSide}),lv=[];for(let i=0;i<NG-1;i++){if(i===7||i===2)continue;const a=gate[i],b=gate[i+1],ss=(a.s+b.s)/2,L=lim(ss),mid=(a.u+b.u)/2;for(const e of i%2?[1]:[-1,1]){const uu=clamp(mid+e*(i%2?.2:2.9),L[0]-.4,L[1]+.4),g=new T.Group();for(let j=0;j<3;j++){const q=new T.CircleGeometry(1,36,.2,PI*2-.4),p=q.attributes.position;for(let n=0;n<p.count;n++){const x=p.getX(n),y=p.getY(n);p.setZ(n,.09*(x*x+y*y)+.02*sin(atan2(y,x)*9)*hypot(x,y))}q.computeVertexNormals();const m=mk(q,leafM,(j-1)*.62+R()*.2,.01*j,(R()-.5)*.8);m.rotation.x=-PI/2;m.rotation.z=R()*6;m.scale.setScalar(.52+R()*.24);g.add(m)}const p=at(ss,uu);c.add(g,p[0],W+.02,p[1]);lv.push({g,s:ss,u:uu,h:0,j:0})}}
   c.add(gt,0,0,0);let px=0,auto=false,oar=0,sd0=1,land=0;const eye=c.cam.position.clone(),look=new T.Vector3(f0.x+f0.dx*3,1,f0.z+f0.dz*3),ap=H.cam.apply.bind(H.cam);H.cam.apply=dt=>{ap(dt);c.cam.position.copy(eye);c.cam.lookAt(look);c.cam.position.add(c.off)};H.brush={auto(){auto=true},skip(){s=D-5}};
   c.down=e=>{px=e.clientX;want=0};/* 像會跟著手指走的搖桿：往回一動，船馬上轉向 */c.move=e=>{const g=c.el.clientWidth*.16;want=(e.clientX-px)/g;if(abs(want)>1){want=Math.sign(want);px=e.clientX-want*g}};c.up=()=>want=0;const kd=e=>{const q={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1}[e.key];if(q){want=e.type==='keydown'?q:0;e.preventDefault();e.stopPropagation()}};addEventListener('keydown',kd,true);addEventListener('keyup',kd,true);c.over.then(()=>{removeEventListener('keydown',kd,true);removeEventListener('keyup',kd,true)});
   c.mid('對岸的沙灘，出發！',1600);let lastHint=-1;
   c.tick=(dt,t)=>{if(land){landing(dt,t);return}if(auto){const g=gate.find(g=>g.s>s-.2)||{u:0,s:D},l=lv.find(l=>!l.h&&l.s>s-.6&&l.s-s<4.5&&abs(l.u-u)<1.9);want=clamp(((l?(l.u>=g.u?l.u-2.3:l.u+2.3):g.u)-u)*1.1-hd*1.6-gu*.4,-1,1)}
    stun=max(0,stun-dt);v+=((stun>0?1.0:3.9)-v)*min(1,dt*1.5);
    /* 山羊想去哪邊，船就往哪邊歪 */
    gnext-=dt;if(gnext<0){gw=gw?0:(random()<.5?-1:1);gnext=gw?2.4:4+random()*2.4;if(gw){c.mid(first?(gw<0?'山羊往左邊靠了，往右拉回來！':'山羊往右邊靠了，往左拉回來！'):['山羊：咩。（想看魚）','山羊：咩！（想吃荷葉）','山羊：咩？（在看自己的倒影）'][floor(random()*3)],first?2200:1500);first=false;G.tone(300,.18,'triangle',.05)}}
    gu+=(gw-gu)*min(1,dt*3);st+=(want-st)*min(1,dt*5);hd+=((st*.66+gu*.20)-hd)*min(1,dt*2.6);const ds=cos(hd)*v*dt;s=min(D,s+ds);u+=sin(hd)*v*dt;const L=lim(s);if(u<L[0]){u=L[0];hd=max(hd,.04)}if(u>L[1]){u=L[1];hd=min(hd,-.04)}
    const f=fr(s),p=at(s,u),yaw=atan2(f.dx,f.dz)-hd,fx=sin(yaw),fz=cos(yaw),rx=-fz,rz=fx;boat.position.set(p[0],.645+.03*sin(t*.9),p[1]);boat.rotation.set(.012*sin(t*1.1),yaw,-gu*.13-.02*sin(t*1.7));
    gt.position.set(p[0]-fx*1.30+rx*gu*.30,boat.position.y+.10+(stun>.6?.12*abs(sin(t*16)):0),p[1]-fz*1.30+rz*gu*.30);gt.rotation.y=yaw-gu*.95+.10*sin(t*.5);gt.rotation.z=-gu*.13;gt.scale.setScalar(.86);const hh=gt.userData.body?.userData?.goat;if(hh)hh.rotation.x=gu?.35*abs(gu)+.08*sin(t*6):.06*sin(t*2);
    for(const g of gate){for(const m of g.m){m.position.y=W+.02*sin(t*1.3+g.s);m.userData.w.scale.setScalar((g.on?2.1:1.0)+.12*sin(t*5+g.s))}if(!g.on&&s>g.s){g.on=abs(u-g.u)<g.half+.25?1:-1;if(g.on>0){lit++;c.thump(.3);const n=[330,349,392,440,494,523,587,659,698,784,880,988,1047,1175,1319][min(14,lit-1)];G.tone(n,.9,'sine',.11);G.tone(n*2.01,.5,'sine',.03);for(const m of g.m){m.userData.f.material.color.set('#fff3c4');ringAt(c,m.position.x,W+.04,m.position.z,'#ffe3a0',1.3)}}else{g.on=0;g.s=-99;c.mid('沒對準水燈，下一對！',1100)}}}
    for(const l of lv){l.j=max(0,l.j-dt);l.g.position.y=W+.02-.10*l.j*abs(sin(l.j*9));const d=hypot((l.s-s-1)*.75,l.u-u);if(d<1.25&&!l.h){l.h=1;l.j=1.2;hits++;stun=1.0;c.thump(1);G.bad();hiss(.3,700,.08);for(let q=0;q<3;q++)ringAt(c,l.g.position.x,W+.05,l.g.position.z,'#ffffff',1.6+q*.9);c.mid(['撞到荷葉了！山羊：咩！！','山羊：咩——（吃了一口荷葉）','山羊：咩。（又吃了一口）'][min(2,hits-1)],1400)}if(l.h&&d<2.3){const w=at(l.s,l.u+(l.u>u?1:-1)*(2.3-d)*.7);l.g.position.x+=(w[0]-l.g.position.x)*min(1,dt*3);l.g.position.z+=(w[1]-l.g.position.z)*min(1,dt*3)}}
    oar-=dt;if(oar<0&&v>1){oar=.6;sd0=-sd0;WK.ring(p[0]+fx*.4+rx*sd0*1.3,p[1]+fz*.4+rz*sd0*1.3,.12,1.0,1.9,.6);if(random()<.6)hiss(.22,520,.022)}WK.frame(dt,[{id:'ferry',x:p[0],z:p[1],fx,fz,size:1,life:4.2,spread:.42,bow:1.7}]);
    // 鏡頭順著航道，只跟一小部分舵角，讓玩家看得見船身左右轉。
    const followYaw=yaw+hd*.75,cx=sin(followYaw),cz=cos(followYaw);
    const bk=po?6.4:4.7,ah=po?5.5:4.5,gn=po&&gate.find(g=>g.s>s+.3),gc=gn?at(gn.s,gn.u):null,m5=(a,b)=>gc?(a+b)/2:a;/* 直式：退遠、抬高，看向下一對水燈 */eye.lerp(new T.Vector3(p[0]-cx*bk,po?4.2:3.05,p[1]-cz*bk),1-Math.exp(-dt*5));look.lerp(new T.Vector3(m5(p[0]+cx*ah,gc&&gc[0]),po?.7:.85,m5(p[1]+cz*ah,gc&&gc[1])),1-Math.exp(-dt*(po?3:5)));const q=Math.ceil((D-s)/5)*5;if(q!==lastHint){lastHint=q;c.hint('左右拖，轉船頭　・　水燈 '+lit+' / '+NG+'　・　還有 '+q+' 公尺')}
    if(s>=D-.05&&!done){done=true;G.good();c.hint('到對岸了！');c.mid('水燈　'+lit+' / '+NG,2200);H.lit=lit;land=.001}};
   /* 靠岸：山羊自己跳上沙灘，馬上低頭吃草 */
   const E0=new T.Vector3(),G0=new T.Vector3(),TO=[[38.0,-36.2],[39.6,-35.0]];let step=0,said=0;const landing=(dt,t)=>{if(land===.001)G0.copy(gt.position);land+=dt;WK.frame(dt,[]);boat.position.y=.645+.02*sin(t*.9);const a=clamp((land-.5)/.8),b=clamp((land-1.6)/1.5),g1=X.zone.ground(...TO[0]),g2=X.zone.ground(...TO[1]);
    if(b<=0){const e=sm(a);gt.position.set(mix(G0.x,TO[0][0],e),mix(G0.y,g1,e)+1.0*sin(a*PI),mix(G0.z,TO[0][1],e));gt.rotation.y=atan2(TO[0][0]-G0.x,TO[0][1]-G0.z);gt.rotation.z=0}else{const x=mix(TO[0][0],TO[1][0],b),z=mix(TO[0][1],TO[1][1],b);gt.position.set(x,X.zone.ground(x,z)+(b<1?.05*abs(sin(land*14)):0),z);gt.rotation.y=atan2(TO[1][0]-TO[0][0],TO[1][1]-TO[0][1])}const hh=gt.userData.body?.userData?.goat;if(hh)hh.rotation.x=b>=1?.85+.10*sin(t*7):0;
    if(land>1.35&&step===0){step=1;hiss(.3,900,.05);G.tok(180)}if(b>=1&&!said){said=1;c.mid('（山羊一下船，就低頭吃草。）',2600)}
    eye.lerp(E0.set(35.0,2.9,-32.9),1-Math.exp(-dt*1.6));look.lerp(new T.Vector3(gt.position.x,gt.position.y+.5,gt.position.z),1-Math.exp(-dt*2.4));if(land>6.2&&step===1){step=2;c.finish(true)}}})}finally{window.LakeWake.drop();boat.position.copy(b0);boat.rotation.set(0,br,0)}
 return r===false?false:hits===0?'clean':'ok'}
/* ================= 釣擬龍魚：真的湖心，魚影在水底下 ================= */
/* 掛在湖心的宣紙（主委 12/28 20:27「漁夫拿了一張宣紙 等等要讓他往這張紙上靠! 我要他的魚拓做紀念」）：兩根竹竿中間，先捲著；牠跳起來的時候攤開，身體靠過去，墨色跟著頭一路印出來。
   圖就是獎勵那張魚拓（models/treasures/04_DragonPrint.glb 裡的 dragon 圖存成 dragon-ink.webp，左右反過來，因為牠是往右邊跳） */
let printT=null;const printTex=()=>printT||(printT=new T.TextureLoader().load('/three-maps/models/treasures/dragon-ink.webp'));
function paperUp(c,C,W){const w=8.0,h=4.0,at=[C[0]+.35,W+3.75,C[1]-7.5],g=new T.Group(),bam=M('#8fae5a',{roughness:.6}),u={map:{value:printTex()},rv:{value:-.2},dim:{value:1},roll:{value:.03},push:{value:0},now:{value:0}};
 for(const s of [-1,1]){const p=mk(new T.CylinderGeometry(.075,.095,7.6,10),bam,s*(w/2+.22),-.3,0);p.rotation.z=s*.012;g.add(p);for(let i=0;i<6;i++){const k=mk(new T.CylinderGeometry(.10,.10,.05,10),bam,s*(w/2+.22),-3.6+i*1.25,0);g.add(k)}}
 const rod=mk(new T.CylinderGeometry(.07,.07,w+.9,10),bam,0,h/2+.10,0);rod.rotation.z=PI/2;g.add(rod);const low=mk(new T.CylinderGeometry(.10,.10,w+.1,14),M('#7a2f22',{roughness:.5}),0,0,0);low.rotation.z=PI/2;g.add(low);
 const pm=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:'varying vec2 q;varying float sh;uniform float roll,push,now;void main(){q=uv;vec3 p=position;float d=1.-uv.y;p.y=2.-d*4.*roll;float x=uv.x-.5;p.z=-push*exp(-x*x*7.)*sin(d*3.1416)*.55+.05*sin(now*1.7+uv.x*7.)*d*roll;sh=.94+.06*cos(now*1.7+uv.x*7.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 q;varying float sh;uniform sampler2D map;uniform float rv,dim,roll;float s(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(s(a),s(a+vec2(1.,0.)),f.x),mix(s(a+vec2(0.,1.)),s(a+1.),f.x),f.y);}void main(){vec3 paper=vec3(.975,.918,.815)*(.985+.03*n(q*vec2(160.,80.)));vec3 c=texture2D(map,vec2(1.-q.x,1.-(1.-q.y)*roll)).rgb;float e=rv-q.x+(n(q*vec2(26.,13.))-.5)*.16;float k=smoothstep(0.,.13,e);c=mix(c,c*c*.8,(1.-smoothstep(.05,.30,e))*.55);gl_FragColor=vec4(mix(paper,c,k)*sh*dim,1.);}'});
 const paper=new T.Mesh(new T.PlaneGeometry(w,h,48,24),pm);paper.position.z=.02;paper.frustumCulled=false;g.add(paper);c.add(g,...at);let ro=.03,pu=0;
 return {at,open:0,hit:0,step(dt,t,head){ro+=((this.open?1:.03)-ro)*min(1,dt*3.4);u.roll.value=ro;low.position.y=h/2-h*ro-.05;u.now.value=t;pu+=((head>.38&&head<.86?1:0)-pu)*min(1,dt*9);u.push.value=pu;if(head>0)u.rv.value=max(u.rv.value,(head-.30)/.52*1.25-.1);if(this.hit&&head>=.95)u.rv.value=min(1.4,u.rv.value+dt*1.2);const ph=window.YunhuWild?.clock?.phase??0;u.dim.value=1-.10*min(1,ph)-.26*max(0,ph-1)}}}
async function dragon(id,k){const C=[12.5,9.5],W=.5,boat=X.scene.getObjectByName('繫舟'),b0=boat.position.clone(),br=boat.rotation.y,yw=cast.byName('老漁翁'),y0=yw&&{x:yw.x,z:yw.z,y:yw.y,face:yw.face};
 const fs=F.make('dragonfish');let r;for(let i=0;i<240&&!fs.userData.real;i++)await wait(50);alive(id);if(!fs.userData.real){env.say('網路有點慢，擬龍魚還沒游過來。等一下再試一次',3600);return false}
 try{boat.position.set(C[0],.58,C[1]);boat.rotation.y=PI*.80;if(yw){yw.x=C[0]+.80;yw.z=C[1]-1.10;yw.y=.74;yw.face=PI*.95}if(k){k.follow=false;k.x=C[0]-.80;k.z=C[1]+1.10;k.y=.74;k.face=PI*.90}
 r=await PL.play(id,{c:[C[0]+.6,1.0,C[1]-3.4],R:3.3,w:4.1,dir:[.18,.52,1],hint:'魚累的時候按住收線。魚往外衝，就放開！',how:['釣擬龍魚','按住，把線收回來。','牠一衝就趕快放開，','不然線會斷！']},async c=>{/* 水底下的影子：跟平常釣魚一樣的魚影，放大 */const sh=window.YunhuWild?.fishShade?.()||mk(new T.CircleGeometry(.4,24),basic('#0a272c',.6)),SK=4.8;sh.layers.set(0);sh.rotation.x=-PI/2;sh.castShadow=false;sh.scale.setScalar(SK);c.add(sh,0,-9,0);let beat=0;const bl=[{},{}];const lp=new Float32Array(20*3),lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(lp,3));const ln=new T.Line(lg,new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.9}));ln.frustumCulled=false;c.add(ln,0,0,0);
   const rod=mk(new T.CylinderGeometry(.012,.035,2.6,8),M('#8fae5a'));c.add(rod,0,0,0);const base=new T.Vector3(C[0]+.86,1.50,C[1]-1.38);const bar=document.createElement('div');bar.className='tens';bar.innerHTML='<div class="w"><i></i><u></u><span>線的拉力</span><em>會斷</em></div><div class="d"><b></b><span>把擬龍魚拉過來</span></div>';c.el.append(bar);const bt=bar.querySelector('i'),bd=bar.querySelector('b');const PAP=paperUp(c,C,W);
   bl.forEach((b,i)=>{b.x=C[0]+.6;b.z=C[1]-7.4-i*1.6});let a=0,dist=7.5,ten=.25,on=false,mode='tired',mt=1.6,round=0,over=false,auto=false,ripp=0,jump=0,jt=null,lp_=null;const drops=[];c.down=()=>on=true;c.up=()=>on=false;H.brush={auto(){auto=true},leap:()=>leap(),get st(){return {mode,dist,ten,round,over}}};const nextMode=()=>{if(mode==='tired'){mode='pull';mt=1.0+random()*.8;c.mid(['衝了！放開！','又來了！放開！','小心！'][floor(random()*3)],900);G.tone(130,.35,'sawtooth',.05);hiss(.5,500,.10)}else{mode='tired';mt=2.5+random()*1.1;c.mid('牠累了，按住收線！',1000)}gr=mode==='pull'?.28:0;if(gr)G.buzz([40,40,40,40,40,40,60])};let gr=0;
   const snapLine=async()=>{over=true;c.mid('啪！線斷了',1300);G.bad();c.shake=.6;ln.visible=false;await wait(1500);c.hint('小盞：「再一次！他剛剛有看我！」');dist=7.5;ten=.2;mode='tired';mt=1.9;on=false;ln.visible=true;over=false};
   const leap=async()=>{over=true;c.hint('');c.mid('牠要跳了——！',1200);c.shake=.8;bar.hidden=true;await wait(500);c.hint('老漁翁：「紙攤開——！讓牠往這邊靠！」');PAP.open=1;hiss(.7,1800,.10);await wait(window.LakeQuick?30:1000);sh.visible=false;ln.visible=false;c.add(fs,C[0]-5.2,W,C[1]-6.5);fs.scale.setScalar(1.35);fs.rotation.set(0,PI/2,0);lp_=window.LakeGold.leap({w:11,h:5,dip:.6,L:6.5*1.35});fs.userData.swim(0,lp_);c.look({c:[C[0]+.4,3.3,C[1]-6],R:5.7,w:6.5,dir:[.16,.12,1]},1.0);jt=0;hiss(1.4,600,.18);[196,294,392,587,784].forEach((f,i)=>G.tone(f,1.5,'sine',.10,i*.12));for(let i=0;i<5;i++)setTimeout(()=>ringAt(c,C[0]-5.2,W+.02,C[1]-6.5,'#ffffff',3+i*1.6),i*130)};
   const spray=(x,z,n,pw,up,y=W+.05)=>{for(let i=0;i<n;i++){const m=drops.length<150?(()=>{const q=mk(new T.SphereGeometry(.05,8,6),basic('#f3fbff',.9));q.castShadow=false;c.add(q,0,-9,0);const o={m:q};drops.push(o);return o})():drops[floor(random()*drops.length)];const an=random()*6.28,s=pw*(.3+random());m.v=[cos(an)*s,up*(.4+random()*.7),sin(an)*s];m.m.position.set(x,y,z);m.m.scale.setScalar(.5+random()*1.3)}};
   c.tick=(dt,t)=>{drops.forEach(d=>{if(!d.v)return;d.v[1]-=9*dt;d.m.position.x+=d.v[0]*dt;d.m.position.y+=d.v[1]*dt;d.m.position.z+=d.v[2]*dt;if(d.m.position.y<W-.1){d.v=null;d.m.position.y=-9}});boat.position.y=.58+.06*sin(t*.9);boat.rotation.z=.05*sin(t*1.3)+(on?.03:0);
    PAP.step(dt,t,jt===null?0:lp_.head);
    if(jt!==null){/* 整條身體跟著頭繞過一道弧線，一邊扭一邊甩尾巴（主委 12/27 01:39「像木頭」） */const h0=lp_.head,e0=lp_.tail;lp_.step(dt);jt+=dt;const z=C[1]-6.5,A_=C[0]-5.2,B_=C[0]+5.8,p=lp_.at;if(window.LakeStory)LakeStory.dev.fishY=W+p[1];fs.userData.swim(jt,lp_);
     const big=(x,n,pw,up,s)=>{spray(x,z,n,pw,up);c.shake=max(c.shake,s);hiss(.9,480,.2*s);ringAt(c,x,W+.02,z,'#ffffff',4+3*s)},pass=(a,b,v)=>a<v&&b>=v;if(pass(h0,lp_.head,.04))big(A_,60,2.4,6,.9);if(pass(h0,lp_.head,.965))big(B_,60,2.4,6,.9);if(pass(e0,lp_.tail,.04))big(A_,26,1.6,4,.4);if(pass(e0,lp_.tail,.97)){big(B_,70,2.8,7,1);G.buzz([16,40,28])}
     /* 身體穿過水面的地方一直有水花；身上的水一路往下滴 */if(lp_.head>.05&&lp_.tail<.03&&random()<dt*34)spray(A_,z,3,1.1,2.8);if(lp_.head>.97&&lp_.tail<.96&&random()<dt*34)spray(B_,z,3,1.1,2.8);if(random()<dt*46){const u=max(.05,min(.95,lp_.head-random()*.62)),q=lp_.P(u);if(u<lp_.head&&u>lp_.tail)spray(A_+q[0],z,2,.5,.6,W+q[1]-.5)}
     if(!PAP.hit&&lp_.head>.40){PAP.hit=1;G.tok(74);G.tok(120);hiss(.30,900,.22);c.shake=max(c.shake,.7);G.buzz([30,20,60]);c.mid('啪！',900)}
     if(lp_.done&&!c.fin){c.fin=1;const q=window.LakeQuick;setTimeout(()=>{c.look({c:PAP.at,R:3.2,w:4.5,dir:[.06,.02,1]},1.3);c.hint('宣紙上，留下了一整條擬龍魚');[523,659,784,1047].forEach((f,i)=>G.tone(f,1.2,'sine',.09,.5+i*.13))},q?5:500);setTimeout(()=>c.finish(true),q?30:4600)}return}
    if(over){return}if(auto){on=mode==='tired'&&ten<.85}mt-=dt;if(mt<0)nextMode();const pull=mode==='pull';gr-=dt;/* 剛開始衝的 0.28 秒不扣，來得及放手 */ten+=dt*(on?(pull?(gr>0?0:.62):.09):(pull?.02:-.60));ten=clamp(ten,.02,1.05);dist+=dt*(on?(pull?-.15:-2.35):(pull?.75:.05));dist=clamp(dist,1.8,10);a+=dt*(pull?1.7:.6)*(round%2?-1:1);const fx=C[0]+.6+sin(a)*dist*(PL.tall()?.46:.62),fz=C[1]-2.9-dist*.26+cos(a*1.3)*.7;
    {const h=bl[0],b=bl[1];h.x+=(fx-h.x)*min(1,dt*(pull?5:3.2));h.z+=(fz-h.z)*min(1,dt*(pull?5:3.2));const dx=b.x-h.x,dz=b.z-h.z,d=hypot(dx,dz)||1;b.x=h.x+dx/d*1.7;b.z=h.z+dz/d*1.7;const an=atan2(-dx,-dz);sh.position.set(h.x-sin(an)*SK*.52,W+.02,h.z-cos(an)*SK*.52);sh.rotation.z=an+PI;beat+=dt*(pull?11:4.6);if(sh.material.userData.beat)sh.material.userData.beat.value=beat;/* 要衝之前影子先變深 */sh.material.opacity+=((pull||mt<.4?1:.88)-sh.material.opacity)*min(1,dt*8)}
    ripp-=dt;if(ripp<0){ripp=pull?.16:.55;ringAt(c,bl[0].x,W+.02,bl[0].z,'#ffffff',pull?1.5:.8);if(pull)spray(bl[0].x,bl[0].z,5,1.1,2.4)}if(on&&!pull&&random()<dt*14)G.tone(900+random()*200,.03,'square',.012);
    const bend=.25+ten*.55,dir=new T.Vector3(bl[0].x-base.x,0,bl[0].z-base.z).normalize(),ax=new T.Vector3(dir.x*sin(bend),cos(bend),dir.z*sin(bend));rod.position.copy(base).addScaledVector(ax,1.3);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),ax);const tip=base.clone().addScaledVector(ax,2.6);for(let i=0;i<20;i++){const q=i/19,sg=(1-ten)*1.1*sin(q*PI);lp.set([mix(tip.x,bl[0].x,q)+(ten>.75?.02*sin(t*60+i):0),mix(tip.y,W+.05,q)-sg,mix(tip.z,bl[0].z,q)],i*3)}lg.attributes.position.needsUpdate=true;bt.style.width=min(100,ten*100)+'%';bt.style.background=ten>.78?'#e0563c':ten>.55?'#eab94a':'#5fc47f';bar.classList.toggle('hot',ten>.78);bd.style.width=clamp((10-dist)/8)*100+'%';const msg='第 '+(round+1)+' / 4 回合　'+(pull?'牠在衝，放開手！':'按住，把線收回來！')+(ten>.75?'　線快斷了！':'');if(msg!==c.msg){c.msg=msg;c.el.querySelector('p').textContent=msg}if(ten>=1)snapLine();else if(dist<=2.0){round++;if(round>=4)leap();else{dist=6.4+round*.8;mode='pull';mt=1.3+.15*round;ten=.3;spray(bl[0].x,bl[0].z,30,1.6,4);c.thump(1);c.mid(['','牠從船底下游過去了！','牠看了小盞一眼！','牠用尾巴拍水，好像在玩！'][round],1500);if(k)k.G.userData.hop=1}}}})}finally{fs.userData.dispose?.();boat.position.copy(b0);boat.rotation.y=br;boat.rotation.z=0;if(yw)Object.assign(yw,y0);if(k){k.y=undefined;const p=X.near(X.x+1.4,X.z+.8,5);if(p)[k.x,k.z]=p}}return r}
return {bell,still,listen,breath,tea,pour,guess,petals,simon,bambooBreath,wreath,crown,ferry,dragon}};
