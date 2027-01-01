/* 寂寞曠野：流程。三個大任務（train 火車、bones 化石、mail 熱氣球）各自一條，任務簿選一條來追；十個小任務跟人說話就開始。
   大任務的步驟寫在 train.js / bones.js / mail.js，小任務在 side.js，平常聊天在 talk.js。 */
(()=>{'use strict';
const B=window.BD,{X,L,S,W,V,clamp,pick}=B,{hypot,floor,random,min,max}=Math,q=B.q,ABORT=B.ABORT;
B.homes={tiezhi:[75,23.6,0],ayou:[-33.6,-8.4,.7],dajiao:[30,44,-1.2],tongbo:[137.4,-42,.4],afeng:[-30.4,46.4,-2.4],dengpo:[20.5,-46.5,0],boshi:[54,-12,1.4],xiaomai:[-30,14,0]};
const done=k=>S[k]>=B.MAIN[k].steps.length;B.done=done;B.isDone=id=>!!S.side[id];
B.has=n=>S.got.some(g=>g.name===n);
let zone='',scene=null,busy=false,side=null,cool=1,rest=null;const state=()=>L.state();
Object.defineProperties(B,{busy:{get:()=>busy},side:{get:()=>side}});
B.bones12=()=>S.bones>0||S.part.boneSeen;
/* ---------- 擺設 ---------- */
function populate(){B.cast=[];B.extras=[];B.marks=[];B.camReset();if(zone!=='badlands'){B.onPopulate.forEach(f=>f(zone));return}
 W.setup();for(const k in B.homes){const [x,z,f]=B.homes[k];B.put(k,x,z,{face:f})}
 B.herd=[];const C=[{c:'#8a4a2a'},{c:'#f0e2c6',spots:[[.3,1,-.2,.24],[-.32,.9,.25,.22],[.1,1.2,.1,.2]],p:'#3a2a26'},{c:'#4a322c',p:'#d9c2a0'},{c:'#c98a4a',flower:1},{c:'#b8b0a8',p:'#8a827c',glass:1},{c:'#6d3a2a',k:.86,bell:1},{c:'#a8623a',p:'#fff0d8',sock:'#d8362e'}];
 C.forEach((o,i)=>{const n=B.put('cow',36+(i%4)*4.2,36+floor(i/4)*5.5+(i%2)*2,{G:B.cow(o),name:B.COWS[i],tag:false,walk:4.5,face:random()*6});n.cow=i;n.G.userData.eat=random()<.5;B.herd.push(n)});
 B.hen=B.put('hen',66,24.6,{G:B.chicken({scar:1,k:1.25}),name:'雞',tag:false,walk:1.6});
 B.birdHome();B.onPopulate.forEach(f=>f(zone))}
/* 鸚鵡回家以後站在郵站門口 */
B.birdHome=()=>{if(zone!=='badlands'||!S.side.s07||B.byName('鸚鵡'))return;const G=B.parrot(),p=B.snap(-31.2,-11.6),y=X.zone.ground(...p),post=B.cyl('#6d4426',.05,.06,1.1,0,.55,0);post.add(B.box('#6d4426',.5,.05,.05,0,.55,0));B.extra(post,p[0],y+.55,p[1]);B.put('bird',p[0],p[1],{G,name:'鸚鵡',tag:false,exact:1,y:y+1.12,face:1.2})};
B.COWS=['老花','黑白','小黑','花花','近視','阿弟','紅襪子'];
/* ---------- 跑步驟 ---------- */
async function runStep(fn,after){const id=B.run();busy=true;try{await fn(id);if(id!==B.run())return false;busy=false;await after();return true}catch(e){if(e!==ABORT)console.error(e),B.err=String(e&&e.message||e);return false}finally{if(id===B.run())busy=false}}
const ENDT={train:'赤砂號，準時發車',bones:'牠是搬家了',mail:'今天，寄出六十二封'};
const cur=()=>{const k=S.track,m=B.MAIN[k];return m&&!done(k)?{k,m,n:S[k],step:m.steps[S[k]]}:null};B.cur=cur;
const zoneOf=s=>s.zone||'badlands';
function startMain(){if(B.introNeed&&B.introNeed()&&!busy&&!side){runStep(B.intro,async()=>{cool=.6});return}const c=cur();if(!c||busy||side||zoneOf(c.step)!==zone)return;if(c.step.need){const w=c.step.need();if(w)return}if(rest){if(hypot(X.x-rest[0],X.z-rest[1])<6)return;rest=null}
 if(c.n===0&&!S.met['t_'+c.k]){S.met['t_'+c.k]=1;B.save();cool=3.4;B.title('大任務'+NUM[c.k],c.m.name);return}
 runStep(id=>c.step.run(id),async()=>{if(S.track!==c.k||S[c.k]!==c.n)return;S[c.k]=c.n+1;B.goal=null;B.save();if(done(c.k)){B.sfx.fanfare();B.title('大任務'+NUM[c.k]+'　完成',ENDT[c.k]||c.m.name);const nx=['train','bones','mail'].find(k=>B.MAIN[k]&&!done(k));if(nx)setTimeout(()=>{if(S.track===c.k){B.setTrack(nx);B.say('下一個大任務：'+B.MAIN[nx].name,3000)}},4600)}}).then(ok=>{cool=ok?.4:1.2;if(!ok&&zone===zoneOf(c.step)&&!side)rest=[X.x,X.z]})}
B.startSide=async s=>{if(S.side[s.id]&&!s.again)return;side=s;B.abort();rest=null;const before=!!S.side[s.id];const ok=await runStep(id=>s.run(id,before),async()=>{if(!before){S.side[s.id]=1;S.coins+=s.coin||100;B.save();B.give(s.gift,s.name);await B.wait(500);B.say('小任務完成　'+Object.keys(S.side).length+' / '+B.SIDE.length+'　・　'+s.gift,3600)}else{B.sfx.good();B.say('玩得真好！')}});side=null;s.clean&&s.clean();B.birdHome();cool=.6;return ok};
B.replay=async r=>{side={id:'re_'+r.k,name:r.name,do:r.name,who:''};B.abort();rest=null;await runStep(id=>r.run(id),async()=>{});side=null;cool=.8};
B.quit=()=>{const s=side;B.abort();side=null;s?.clean&&s.clean();busy=false;cool=.5;rest=[X.x,X.z];B.say('先放下了，隨時可以再回來。')};
B.setTrack=k=>{if(S.track===k)return;S.track=k;B.save();B.abort();busy=false;rest=null;cool=.4};
/* ---------- 平常聊天 ---------- */
function chat(n){const f=B.TALK[n.name];if(!f)return;const id=B.run();B.talk(id,f(S,n)).catch(e=>{if(e!==ABORT)console.error(e)})}B.chat=chat;
/* ---------- 每一格 ---------- */
let hudT=0,lastX=0,lastZ=0;
B.frame=(t,dt)=>{const st=state();if(st.zoneId!==zone||X.scene!==scene){if(zone){B.abort();side=null;B.onLeave.forEach(f=>f(zone))}W.clear();zone=st.zoneId;scene=X.scene;B.zone=zone;B.scene=scene;busy=false;rest=null;cool=.8;const own=zone==='badlands',guest=B.GUEST.includes(zone);B.ui.hidden=!own&&!guest;B.ui.className=guest?'guest':'';document.body.classList.toggle('bd',own);q('.act').dataset.s='x';if(own||guest)populate()}
 if(zone!=='badlands'&&!B.GUEST.includes(zone))return;if(st.viewing58)return;
 if(B.nightAuto&&!busy&&!side){B.nightAuto=(B.nightAuto===true?6:B.nightAuto)-dt;if(B.nightAuto<=0){B.nightAuto=0;B.night=0}}cool-=dt;if(!busy&&!side&&cool<0&&!q('.book').offsetParent){cool=.8;startMain()}
 if(B.lock&&B.face&&B.face.G.parent&&!B.rig)B.turn(B.face,dt);B.moveCast(t,dt);B.applyCam(dt);B.movePuffs(dt);if(B.play&&!B.play.over){B.play.t+=dt;B.play.tick&&B.play.tick(dt,B.play.t)}for(const f of B.onFrame)f(t,dt);
 B.updateActs(list=>{if(zone!=='badlands'&&B.otherLock()){list.length=0;return}if(!side)B.railAct&&B.railAct(list);if(busy&&points())return;if(!side)for(const s of B.SIDE){if(S.side[s.id]||s.need&&!s.need())continue;const n=B.byName(s.who);if(n&&hypot(n.x-X.x,n.z-X.z)<3.6)list.push({d:hypot(n.x-X.x,n.z-X.z)+.6,label:'跟'+s.who+'說話',go:()=>B.startSide(s)})}
  if(!list.length&&!side)for(const n of B.cast){if(!B.TALK[n.name]||n.G.visible===false)continue;const d=hypot(n.x-X.x,n.z-X.z);if(d<3.4)list.push({d:d+2,label:n.cow!=null?'看看'+n.name:'跟'+n.name+'聊聊',go:()=>chat(n)})}
  if(B.signAct&&!busy)B.signAct(list);else if(B.signAct&&!points())B.signAct(list);if(rest&&!busy&&!side&&cur())list.push({d:8,label:'繼續大任務',go:()=>{rest=null;cool=-1}})});
 hudT-=dt;if(hudT<0){hudT=.14;hud()}B.tags(put=>{for(const n of B.cast){if(!n.tag||n.G.visible===false||!n.name)continue;const s=!side&&B.SIDE.find(s=>s.who===n.name&&!S.side[s.id]&&(!s.need||s.need())),c=cur(),mine=c&&!side&&c.step.who===n.name;put(n.x,n.G.position.y+(n.G.userData.h||1.3)+.42,n.z,(n.bub>0?'<em>'+n.say+'</em>':'')+n.name+(mine?'<b class="m">！</b>':s?'<b>！</b>':''),26,'','n:'+n.name)}})};
const points=()=>B.points().some(p=>!p.auto&&(p.any?p.any()!=null:p.at&&B.pos(p.at)&&hypot(B.pos(p.at)[0]-X.x,B.pos(p.at)[1]-X.z)<p.r));
B.GUEST=['cloudlake','desert'];
const NUM={train:'一',bones:'二',mail:'三'};
function hud(){const g=q('.goal');if(zone!=='badlands'&&!(cur()&&zoneOf(cur().step)===zone)){g.hidden=true;return}g.hidden=!!(B.play&&!B.play.walk)||!q('.talk').hidden||!q('.letter').hidden;const c=cur();let title,txt,at=null,where='';if(side){title='小任務・'+side.name;txt=B.goal?.text||side.do||'';at=B.goal?.at&&B.pos(B.goal.at)}else if(c){title='大任務'+NUM[c.k]+'・'+c.m.name;const w=c.step.need&&c.step.need();txt=w||B.goal?.text||(typeof c.step.do==='function'?c.step.do():c.step.do);at=w?null:(B.goal?.at||c.step.at)&&B.pos(B.goal?.at||c.step.at);if(zoneOf(c.step)!==zone){at=null;where=c.step.go||'搭火車過去'}}else{title='寂寞曠野';const left=Object.keys(B.MAIN).filter(k=>!done(k));txt=left.length?'打開任務簿，選下一個大任務':'大任務完成。小任務 '+Object.keys(S.side).length+' / '+B.SIDE.length}
 if(at)where=B.way(at);const h='<small>'+title+'</small><b>'+txt+'</b>'+(where?'<small class="w">'+where+'</small>':'')+'<div><button data-a="book">任務簿</button>'+(side?'<button data-a="quit">先放下</button>':'')+'</div>';if(g.dataset.h!==h){g.dataset.h=h;g.innerHTML=h}}
/* ---------- 任務簿 ---------- */
B.book=()=>{const b=q('.book');b.hidden=false;B.lock=true;const card=k=>{const m=B.MAIN[k],n=m.steps.length,f=done(k),lock=k==='mail'&&!(done('train')&&done('bones'));return '<div class="m'+(S.track===k&&!f?' on':'')+'"><h3>'+m.name+'</h3><div class="p"><i style="width:'+(n?S[k]/n*100:0)+'%"></i></div><small>獎勵　'+m.gift+'</small>'+(f?'<em>完成</em>':lock?'<em>先修好火車、拼好化石</em>':S.track===k?'<em>正在進行</em>':'<button data-t="'+k+'">換做這個</button>')+'</div>'};
 b.innerHTML='<article><button class="x" data-a="close">關閉</button><h2>寂寞曠野</h2><div class="ms">'+['train','bones','mail'].map(card).join('')+'</div><h4>小任務　'+Object.keys(S.side).length+' / '+B.SIDE.length+'</h4><ul>'+B.SIDE.map(s=>'<li><span>'+s.name+'<small>'+s.who+'　・　'+s.gift+'</small></span>'+(S.side[s.id]?(s.again?'<button data-again="'+s.id+'">再玩一次</button>':'<em>完成</em>'):'<button data-side="'+s.id+'">過去找他</button>')+'</li>').join('')+'</ul>'+(B.REPLAY.some(r=>r.need())?'<h4>再玩一次</h4><div class="r">'+B.REPLAY.filter(r=>r.need()).map(r=>'<button data-replay="'+r.k+'">'+r.name+'</button>').join('')+'</div>':'')+'<h4>收藏</h4><p>'+(S.got.length?S.got.map(g=>g.name).join('、'):'還沒有東西。')+'</p><div class="r"><button data-a="snd">'+(S.mute?'打開聲音':'關掉聲音')+'</button></div>'+(/[a-z0-9]-mazu-temple\.|127\.0\.0\.1|localhost/.test(location.host)?'<details><summary>測試用</summary><div class="r"><button data-a="tomorrow">變成明天</button><button data-a="skip">跳過這一步</button><button data-a="back">退回上一步</button><button data-a="night">白天／晚上</button><button data-a="tools">移速、飛行</button><button data-a="wipe">清除進度</button></div></details>':'')+'</article>'};
const closeBook=()=>{q('.book').hidden=true;B.lock=!q('.talk').hidden||!!(B.play&&!B.play.walk)};B.closeBook=closeBook;
B.ui.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,d=b.dataset;if(a==='book')B.book();else if(a==='close')closeBook();else if(a==='quit')B.quit();else if(a==='snd'){B.mute(!S.mute);B.book()}else if(a==='tomorrow'){S.day=(S.day||0)+1;B.save();closeBook();B.say('天亮了，現在是明天。')}else if(a==='skip'||a==='back'){const c=cur();closeBook();if(!c&&a==='skip')return;const k=c?c.k:S.track;B.abort();S[k]=max(0,S[k]+(a==='skip'?1:-1));S.part={...S.part};B.save();location.reload()}else if(a==='night'){B.night=B.night>.5?0:1;closeBook()}else if(a==='tools'){document.body.classList.toggle('bdtools');closeBook()}else if(a==='wipe'){if(d.ok)B.wipe();else{d.ok=1;b.textContent='確定清除？'}}else if(d.replay){const r=B.REPLAY.find(r=>r.k===d.replay);closeBook();B.replay(r)}else if(d.t){closeBook();B.setTrack(d.t)}else if(d.side||d.again){const s=B.SIDE.find(s=>s.id===(d.side||d.again));closeBook();const n=B.byName(s.who);if(n){const p=X.near(n.x+1.6,n.z+1.6,8);if(p)X.put(p[0],p[1],n.x,n.z)}if(d.again)B.startSide(s)}});
const menu=document.getElementById('menu'),oldMenu=menu.onclick;menu.onclick=e=>zone==='badlands'?B.book():oldMenu&&oldMenu.call(menu,e);
/* ---------- 接上走路程式 ---------- */
const old=window.LakeHook||{owns:()=>false};window.LakeHook={get paused(){return zone!=='badlands'&&old.paused},get lock(){return zone==='badlands'?B.lock:old.lock||B.lock},set lock(v){old.lock=v},/* 雲湖的木頭人、找菊花仙要慢慢走：這個值要傳下去，不然會變成全速 */get slow(){return zone==='badlands'?1:old.slow},/* 稱號「水上飄」換上才有，走路快 5%（lake.js 的 LakeTitle） */get fast(){return window.LakeTitle?.()===59?1.05:1},owns:z=>z==='badlands'||old.owns(z),frame(t,dt){if(old.frame&&!(B.GUEST.includes(zone)&&(B.lock||B.railing)&&!old.lock))old.frame(t,dt);B.frame(t,dt)}};
B.otherLock=()=>!!old.lock;
addEventListener('visibilitychange',()=>{if(document.hidden)B.save()});
})();
