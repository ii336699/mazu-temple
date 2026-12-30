/* 青竹笛（主委 12/28 18:22）：裝在手上 → 按「吹笛」→ 拿到嘴邊、閉上眼睛 → 自己按音符。同一個廳的人看得到你在吹，也聽得到同樣的旋律。
   只有測試站會載入（index.html 的 MZ_LIFEX 那一段）。要用的東西由 index.html 的 window.MZ_FLUX、MZ_LIFEX 交過來。
   聲音和按鈕在 flutekit.js。連線不用改伺服器：跟著原本「我在哪裡」那則訊息走，多一格 flu＝[這次吹奏的代號, 現在第幾毫秒, 第一個音的編號, 幾毫秒開始, 哪個音, 吹多久(0＝還按著), …] */
(()=>{'use strict';
const KIT=window.MZFluteKit,ID='bamboo_flute',FX=window.MZ_FLUX,LX=window.MZ_LIFEX;if(!KIT||!FX||!LX||FX.ACC[ID])return;
const {ACC,ACC_BUILD_HAND,accMat,accState,giveAcc,saveBag,myEq,markDirty,faceTexture,G,cvs,parts,camera,remotes,stopAct,ensureAudio,audioOut,sVol}=FX,{T,scene,toast,closeSheet,HANDLERS,profSave}=LX;let meAv=LX.meAv();setInterval(()=>{meAv=LX.meAv()||meAv},500);
const {sin,min,max,hypot}=Math,now=()=>performance.now();
/* 放在 ACC_IDS 算好以後才加，存檔碼的順序不會動（跟財源廣進那頂一樣） */
ACC[ID]={name:'青竹笛',cat:'裝飾品',slot:'hand',note:'吹笛人送的笛子，拿在手上就可以吹'};
/* 笛子的模型、手怎麼扶，在 flutekit.js */const {rest}=KIT;
ACC_BUILD_HAND[ID]=g=>{const q=KIT.model(T,accMat);while(q.children.length)g.add(q.children[0]);g.userData.f=q.userData.f;g.userData.t=q.userData.t;g.userData.flute=1;rest(g);window.LakeDizi?.dressTown(g,FX.glow)};
/* ---------- 閉上眼睛：只在眼睛那一塊貼上閉眼的臉，邊邊淡掉。別人的臉也能用，不用整個人重畫 ---------- */
const LID=new Map();function lids(av){const l=(av.look||[]).slice();if(!l.length)return null;l[7]=3;const key=l.join()+'|'+(av.pf||'');let tx=LID.get(key);if(!tx){const im=faceTexture(l,false,av.pf||null).image,W=im.width,H=im.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  /* 眼睛在臉的 (128±26～50, 140)，整張是 512×256 */const sx=W/512,sy=H/256;x.drawImage(im,0,0);x.globalCompositeOperation='destination-in';const m=document.createElement('canvas');m.width=W;m.height=H;const y=m.getContext('2d');{/* 眼睛那一整條：美容院的大眼睛也蓋得住 */y.save();y.translate(128*sx,138*sy);y.scale(88*sx,40*sy);const g=y.createRadialGradient(0,0,.84,0,0,1);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');y.fillStyle=g;y.beginPath();y.arc(0,0,1,0,7);y.fill();y.restore()}x.drawImage(m,0,0);tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;if(LID.size>24){const [a,b]=LID.entries().next().value;b.dispose();LID.delete(a)}LID.set(key,tx)}
 /* 人身上的東西晚上會自己帶一點亮（avGlow），這一塊也要，不然晚上臉上會有一片深色 */const o=KIT.lid(T,tx);o.material=FX.glow(o.material);return o}
/* 雲湖那邊也要閉眼睛：把閉眼那張圖存在這台裝置裡（跟 wild/body.js 存造型同一個地方） */
let lidKey='';const saveLid=()=>{try{const l=(meAv&&meAv.look||[]).slice();if(!l.length||!has()||FX.morph())return;const key=l.join()+'|'+(meAv.pf||'');if(key===lidKey)return;const o=lids(meAv);if(!o)return;const c=o.material.map.image;o.material.dispose();lidKey=key;c.toBlob(b=>{if(!b)return;const q=indexedDB.open('mz.body',1);q.onupgradeneeded=()=>q.result.createObjectStore('b');q.onsuccess=()=>{const d=q.result;try{const x=d.transaction('b','readwrite');x.objectStore('b').put(b,'lid');x.oncomplete=x.onerror=()=>d.close()}catch(e){d.close()}}},'image/png')}catch(e){}};setInterval(saveLid,9000);
/* ---------- 吹奏的姿勢 ---------- */
function begin(av){if(av._flu)return av._flu;const S=av._flu={k:0,on:true,p:0,side:1,t:0,old:av.custPose,lid:null,n:0};try{if(av.act>=0)stopAct(av)}catch(e){}S.fn=dt=>{if(S.old)try{S.old(dt)}catch(e){}pose(av,S,min(.1,dt))};av.custPose=S.fn;return S}
const hit=S=>{S.p=1;S.side=-S.side};
function pose(av,S,dt){S.k+=((S.on?1:0)-S.k)*min(1,dt*7);S.t+=dt;S.p=max(0,S.p-dt*3.2);const g=av.accHand,ok=g&&g.userData.flute,k=S.k;if(!ok&&!S.on||!S.on&&k<.03)return finish(av,S);
 if(!av.head||!av.arms)return;const e=S.p*S.p*(3-2*S.p),sw=sin(S.t*1.55);
 /* 每按一個音，頭和身體輕輕點一下，左右輪流 */av.torso.rotation.z=(.045*sw+.050*S.side*e)*k;av.torso.rotation.y=.05*sin(S.t*.8)*k;av.torso.rotation.x+=(.035+.045*e)*k;av.head.rotation.x+=(.05+.085*e)*k;av.head.rotation.z+=(-.07+.035*sw-.045*S.side*e)*k;av.head.rotation.y=av.head.rotation.y*(1-k)+(-.10+.05*sin(S.t*.6))*k;av.hips.position.y+=.012*e*k;
 if(av.umb)av.umb.visible=false;
 if(S.on&&!S.lid){S.lid=lids(av);if(S.lid)av.head.add(S.lid)}if(S.lid){if(S.lid.parent!==av.head)av.head.add(S.lid);S.lid.visible=k>.45}
 if(ok){if(k>.35){if(g.parent!==av.head){av.head.add(g);KIT.lip(g)}}else if(g.parent===av.head){av.hands[0].add(g);rest(g)}}
 KIT.arms(T,av.head,av.arms,k)}
function finish(av,S){const g=av.accHand;if(g&&g.userData.flute&&av.hands&&av.hands[0]){av.hands[0].add(g);rest(g)}if(S.lid){S.lid.parent?.remove(S.lid);S.lid.material.dispose()}for(const A of av.arms||[]){A.scale.y=1;A.rotation.set(0,0,0)}av.torso.rotation.set(0,0,0);if(av.custPose===S.fn)av.custPose=S.old||null;av._flu=null}
/* 頭上飄出來的音符 */
let NT=null;const puff=(av,n)=>{if(!av.root||!av.root.visible)return;NT=NT||['♪','♫','♬'].map((c,k)=>cvs(64,64,(x,w,h)=>{x.font='700 46px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=['#d9f2a6','#ffe08a','#a9ecd0'][k];x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=4;x.fillText(c,w/2,h/2)}));const s=new T.Sprite(new T.SpriteMaterial({map:NT[n%3],transparent:true,depthWrite:false})),r=av.root.rotation.y,p=av.root.position,k=av.root.scale.y||1;s.position.set(p.x+(sin(r)*.35-Math.cos(r)*(.15+Math.random()*.3))*k,p.y+(.98+(n%7)*.03)*k,p.z+(Math.cos(r)*.35+sin(r)*(.15+Math.random()*.3))*k);s.scale.set(.2*k,.2*k,1);scene.add(s);parts.push({s,vx:(Math.random()-.5)*.25,vy:.55+Math.random()*.25,vz:(Math.random()-.5)*.25,life:0,max:1.5,grow:.06,op:.95})};
/* ---------- 自己吹 ---------- */
const ME={on:false,s:'',t0:0,ev:[],n:0,vo:null,pan:null,tm:0,last:0};const vol=()=>sVol();
const send=()=>{if(!ME.tm)ME.tm=setTimeout(()=>{ME.tm=0;markDirty()},420)};
const has=()=>{const a=accState();return !!a.owned[ID]},held=()=>accState().hand===ID;
function start(){if(ME.on)return;if(!has())return;try{closeSheet()}catch(e){}
 const why=FX.bikeOn()?'先下車，再吹笛子':meAv.hold?'先把香放下，再吹笛子':FX.flying()?'先回到地上，再吹笛子':FX.morph()?'先變回自己，再吹笛子':'';if(why)return toast(why,2200);
 if(!held()){accState().hand=ID;saveBag();meAv.setAcc(myEq())}const a=ensureAudio();if(!a)toast('聲音關著，打開右上角的聲音才聽得到笛聲',2600);
 meAv.target.copy(meAv.pos);meAv.path=[];/* 轉過來面對鏡頭，看得到自己在吹 */if(meAv.seat<0)meAv.faceGoal=Math.atan2(camera.position.x-meAv.pos.x,camera.position.z-meAv.pos.y);
 ME.on=true;ME.s=Math.random().toString(36).slice(2,7);ME.t0=now();ME.ev=[];ME.n=0;ME.vo=a?KIT.voice(a,audioOut(a)):null;ME.vo&&ME.vo.set(vol());begin(meAv).on=true;/* 人往上移，不要被按鈕擋住 */ME.pan=KIT.panel({note,off,close:stop,changed:()=>keepSongs(),sized:h=>{window.MZ_FLUPAD=innerWidth<900?min(h,380)*2:0}});document.body.classList.add('mz-flute');chip();markDirty()}
/* w＝要在什麼時候發生（播放排好的歌會提早排，自己按就是現在） */const endCur=w=>{const e=ME.ev[ME.ev.length-1];if(e&&!e[2])e[2]=max(40,Math.round((w||now())-ME.t0-e[0]))},au=w=>w&&FX.ac?FX.ac.currentTime+max(0,w-now())/1000:0;
function note(n,w){endCur(w);ME.ev.push([Math.round((w||now())-ME.t0),n,0]);ME.n++;if(ME.ev.length>14)ME.ev.shift();if(!ME.vo){const a=ensureAudio();if(a)ME.vo=KIT.voice(a,audioOut(a))}if(ME.vo){ME.vo.set(vol());ME.vo.on_(n,au(w))}ME.last=now();setTimeout(()=>{if(!ME.on)return;const S=meAv._flu;S&&hit(S);puff(meAv,n)},w?max(0,w-now()):0);send()}
function off(w){endCur(w);ME.vo&&ME.vo.off(au(w));send()}
function stop(){if(!ME.on)return;ME.on=false;endCur();if(ME.pan){const p=ME.pan;ME.pan=null;p.remove()}window.MZ_FLUPAD=0;ME.vo&&ME.vo.end();ME.vo=null;if(meAv.label)meAv.label.visible=true;if(meAv._flu)meAv._flu.on=false;document.body.classList.remove('mz-flute');chip();markDirty()}
/* 三首歌收進存檔（bag.lf.fls），換手機也在；跟這台裝置的那一份比，每一首留比較新的 */
let songT=0;const keepSongs=(quick)=>{try{const d=LX.LF(),a=KIT.songs.all(),b=Array.isArray(d.fls)?d.fls:[],m=KIT.songs.merge(a,b);if(JSON.stringify(m)!==JSON.stringify(a)){KIT.songs.put(m);ME.pan&&ME.pan.refresh()}if(m.some(o=>o.t)&&JSON.stringify(m)!==JSON.stringify(d.fls)){d.fls=m;saveBag();clearTimeout(songT);songT=setTimeout(()=>profSave(),quick?0:2500)}}catch(e){}};
const out=()=>ME.on?[ME.s,Math.round(now()-ME.t0),ME.n-ME.ev.length,...ME.ev.flat()]:0;
/* ---------- 別人吹：晚一點點放，節奏才會跟他按的一樣 ---------- */
const LATE=1000,AHEAD=350,HEAR=26;const near=av=>hypot(av.pos.x-meAv.pos.x,av.pos.y-meAv.pos.y);
function peer(av,f){if(!Array.isArray(f)||typeof f[0]!=='string'||f.length>60){if(av._fp){av._fp.gone=now()+LATE;}return}
 let P=av._fp;const t=+f[1]||0;if(!P||P.s!==f[0]){if(P)drop(av);P=av._fp={s:f[0],base:now()-t+LATE,i:0,q:[],see:[],cur:null,vo:null,gone:0};/* 剛走進來的人：以前吹過的就不放了 */P.skip=t-1500}
 P.gone=0;let i=f[2]|0;for(let k=3;k+2<f.length;k+=3,i++){const at=+f[k]||0,n=max(0,min(21,f[k+1]|0)),d=max(0,min(8000,+f[k+2]||0));if(i<P.i){const e=P.q.find(e=>e.i===i)||(P.cur&&P.cur.i===i?P.cur:null);/* 還按著的長音，後來才知道吹多久 */if(e&&d)e.d=d;continue}P.i=i+1;if(at<P.skip)continue;P.q.push({i,at,n,d});P.see.push([at,n])}if(P.q.length>24)P.q.splice(0,P.q.length-24)}
function drop(av){const P=av._fp;if(!P)return;P.vo&&P.vo.end();av._fp=null}
function playPeer(av,P,loud){const t=now()-P.base,d=near(av),S=av._flu;
 if(P.gone&&now()>P.gone){drop(av);if(S)S.on=false;return}
 if(!P.gone||S){if(av.accHand&&av.accHand.userData.flute&&!S&&now()>P.base-LATE)begin(av);else if(S)S.on=true}
 /* 看得到的：點頭、音符 */while(P.see.length&&P.see[0][0]<=t){const [,n]=P.see.shift();if(av._flu)hit(av._flu);if(d<40)puff(av,n)}
 const g=!loud||d>HEAR?0:vol()*Math.pow(1-d/HEAR,1.6)*.95;if(P.vo){const a=camera.matrixWorld.elements,x=av.pos.x-meAv.pos.x,z=av.pos.y-meAv.pos.y;P.vo.set(g,(x*a[0]+z*a[2])/max(4,d)*.6);if(d>HEAR+6||!FX.soundOn||!loud){P.vo.end();P.vo=null}}P.g=g}
/* 聽得到的：提早排進聲音的時間表，手機畫面頓一下節奏也不會亂 */
function pump(av){const P=av._fp;if(!P)return;const A=FX.ac,t=now()-P.base,can=(P.g||0)>.004&&FX.soundOn&&A&&A.state==='running',T_=x=>A.currentTime+max(0,x-t)/1000;
 for(let k=0;k<30;k++){const c=P.cur,n=P.q[0];if(c&&c.d&&(!n||n.at>c.at+c.d+12)){if(c.at+c.d>t+AHEAD)break;P.vo&&can&&P.vo.off(T_(c.at+c.d));P.cur=null;continue}if(c&&!c.d&&t>c.at+8000){P.vo&&P.vo.off();P.cur=null;continue}
  if(!n||n.at>t+AHEAD)break;P.q.shift();P.cur=n;if(can){if(!P.vo){P.vo=KIT.voice(A,audioOut(A));P.vo.set(P.g)}P.vo.on_(n.n,T_(n.at));P.log&&P.log(n.i,Math.round(n.at-t))}}}
setInterval(()=>{try{remotes.forEach(av=>av._fp&&pump(av))}catch(e){}},60);
/* ---------- 接到主程式 ---------- */
HANDLERS.flutePlay=()=>start();
const CH=document.createElement('button');CH.id='fluteChip';CH.type='button';CH.className='near-chip side-act glass';CH.textContent='🎵 吹笛';CH.hidden=true;CH.style.bottom='calc(env(safe-area-inset-bottom,0px) + 204px)';CH.onclick=e=>{e.stopPropagation();start()};document.body.append(CH);
{const s=document.createElement('style');s.textContent='body.mz-flute .side-act,body.mz-flute #actStack,body.mz-flute .fw-btns,body.mz-flute .act-mid,body.mz-flute #wildAct{visibility:hidden!important}';document.head.append(s)}
const chip=()=>{let s=false;try{s=!ME.on&&!LX.busy()&&held()&&has()&&meAv&&meAv.root.visible&&!window.MZ_HOLD&&!FX.home()}catch(e){}if(CH.hidden===s)CH.hidden=!s};setInterval(chip,600);
let raf=0;const loop=()=>{raf=requestAnimationFrame(loop);try{if(ME.on){/* 自己的名字會擋到笛子，吹的時候先收起來 */if(meAv.label)meAv.label.visible=false;if(!held()||meAv.hold||window.MZ_GLIDE)stop();else if(ME.vo)ME.vo.set(vol())}let L=null;remotes.forEach(av=>{if(av._fp)(L=L||[]).push(av)});if(L){if(L.length>1)L.sort((a,b)=>near(a)-near(b));/* 最多聽最近的三個人 */L.forEach((av,i)=>playPeer(av,av._fp,i<3))}}catch(e){if(!loop.e){loop.e=1;console.warn('笛子',e)}}};loop();
/* ---------- 在雲湖做完《會笑的竹子》，吹笛人送的 ---------- */
const gift=()=>{try{
 if(document.hidden||window.MZ_NOBAGSAVE||!LX.meAv()||has())return;
 const id=JSON.parse(localStorage.getItem('mz.id'));if(!id)return;
 const s=LX.yunhuStory?LX.yunhuStory():localStorage.getItem('mz.yunhu.story.who')===id?JSON.parse(localStorage.getItem('yunhu.story.v2')):null;
 if(!s?.side?.cl_s07&&!s?.got?.some(g=>g?.name==='青竹笛'))return;
 giveAcc(ID);profSave();toast('🎵 吹笛人把「青竹笛」送給你了！裝在手上，按「吹笛」就可以吹',4600)
}catch(e){}};
gift();setInterval(gift,6000);keepSongs();setInterval(()=>keepSongs(1),9000);/* 雲湖「靜心一分鐘」會出現一個假的主委：主委自己的裝置就用他現在的造型 */setInterval(()=>{try{localStorage.setItem('mz.sp',meAv&&meAv.sp?'1':'0')}catch(e){}},8000);document.addEventListener('visibilitychange',()=>document.hidden||gift());
/* 這個檔比人物晚載入：手上本來就裝著的，現在才畫得出來 */try{if(held()){meAv.setAcc(myEq());markDirty()}}catch(e){}
window.MZ_FLUTE={pay:()=>{const f=out();return f?{flu:f}:{}},start,stop,note,off,ME,peer,begin,hit,out,ID}})();
