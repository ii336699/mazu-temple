/* 寂寞曠野跟主遊戲的連接（12/24 主委；只有測試站會載入）。
   1 小鎮往曠野的入口、2 天后宮站和月見站、3 自己的博物館（捐了才亮）、4 居民寄信（解完熱氣球才開）。
   LX 是 index.html 給的工具箱（window.MZ_LIFEX）。曠野的進度在 localStorage 的 badlands.story.v1。 */
(()=>{'use strict';
const LX=window.MZ_LIFEX;if(!LX)return;const {T,scene,toast,openSheet,closeSheet,HANDLERS,textSprite,LF,GI,giAdd,FBY,BUG_BY,DIG_BY,T2,save,t2give,today,twNow,LV,mlAdd,t2ML,heartsN,NR,esc}=LX,RGX=window.MZ_REGX,B=window.BD;
const {hypot,abs,min,max,floor}=Math,story=()=>{try{return JSON.parse(localStorage.getItem('badlands.story.v1')||'{}')||{}}catch(e){return {}}},part=()=>story().part||{};
const me=()=>LX.meAv(),at=(x,z,r)=>{const p=me().pos;return hypot(p.x-x,p.y-z)<r},yes=(t,s)=>{try{toast(t,s||2400)}catch(e){}};
/* ---------- 一顆按鈕：走到旁邊才出現 ---------- */
const btn=document.createElement('button');btn.id='wildAct';btn.className='primary';btn.hidden=true;btn.style.cssText='position:fixed;left:50%;bottom:calc(168px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:45;padding:12px 24px;border-radius:24px;font-size:17px;border:1px solid #ffdf9d;background:#b8472af2;color:#fff6e2;box-shadow:0 4px 14px #0007';document.body.appendChild(btn);let act=null;const show=(k,t,f)=>{if(!k){if(act){act=null;btn.hidden=true}return}if(act!==k){act=k;btn.textContent=t;btn.onclick=f;btn.hidden=false}};
/* ---------- 地面：月台、坡道 ---------- */
const DK=[],deckY=(x,z)=>{let y=null;for(const d of DK){if(x<d.x0||x>d.x1||z<d.z0||z>d.z1)continue;if(d.f){const v=d.f(x,z);if(v>d.g)y=max(y??-99,v);continue}const e=min(1,(x-d.x0)/2.5,(d.x1-x)/2.5);y=max(y??-99,d.g+(d.y-d.g)*e)}return y};
/* 廟東邊的空地（原本是一片走不進去的草地）：z 12～56 整片，店面後面再往北到 -7。火車和門柱擋人。 */
const BLK=[],lot=(x,z)=>x>36.4&&x<133.4&&z<56.2&&(z>11.9||z>-7&&x>46.6)&&!BLK.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]);
window.MZ_LOTCAM=(x,z)=>!!LX.MAPX.zone&&x<140&&z<45.3&&(x>36.3&&z>12||x>46.4&&z>-14);
if(RGX){RGX.xw=(x,z)=>deckY(x,z)!=null||LX.MAPX.zone&&lot(x,z)?true:null;RGX.xg=(x,z)=>deckY(x,z)}
/* ================= 1 往曠野的入口（小鎮東邊的空地） ================= */
const GATE=[92,24];let gate=null;function buildGate(){const g=new T.Group(),{box,cyl,ball,board,fuse}=B;const w='#7a4a30';g.add(box(w,.34,4.6,.34,-2.3,2.3,0),box(w,.34,4.6,.34,2.3,2.3,0),box('#6b4028',5.6,.34,.4,0,4.5,0),box('#6b4028',5.0,.2,.3,0,3.5,0));for(const s of[-1,1]){g.add(box(w,.2,1.5,.2,s*1.8,3.9,0,0,0,s*.8));for(let i=0;i<3;i++)g.add(box('#8a5a3a',2.1,.12,.1,s*3.5,.4+i*.42,0));g.add(box(w,.2,1.7,.2,s*4.6,.85,0));const cx=s*(s>0?3.6:5.3),h=1.5+(s>0?.6:0);g.add(cyl('#4a8a5a',.24,.28,h,cx,h/2,.9),ball('#4a8a5a',.24,cx,h,.9,12),cyl('#4a8a5a',.13,.13,.62,cx+.42,h*.62,.9),ball('#4a8a5a',.13,cx+.42,h*.62+.31,.9,10),cyl('#4a8a5a',.12,.12,.36,cx+.26,h*.44,.9,0,0,Math.PI/2),ball('#ff8fa0',.1,cx,h+.24,.9,8))}
 for(let i=0;i<7;i++)g.add(box(i%2?'#c98a5a':'#b87a4c',4.2,.14,.62,0,.07,-1.9+i*.64));fuse(g);const b=board('寂寞曠野',3.5,.8);b.position.set(0,4.02,.24);g.add(b);const b2=b.clone();b2.position.z=-.24;b2.rotation.y=Math.PI;g.add(b2);const s=board('往西一直走\n有風的地方就是',1.5,.72,{bg:'#8a5a3a'});s.position.set(-3.5,1.7,.2);g.add(s);g.name='往寂寞曠野';g.userData.mapKeep=1;g.userData.noMerge=1;g.position.set(GATE[0],y0(...GATE),GATE[1]);scene.add(g);gate=g;for(const q of[-1,1])BLK.push([GATE[0]+q*2.3-(q<0?2.6:.3),GATE[0]+q*2.3+(q<0?.3:2.6),GATE[1]-.45,GATE[1]+.45]);ground()}
/* 站前小路：從街邊走到車站，再分一條到入口；路口一塊木牌、幾盞矮燈、幾叢小花 */
function ground(){const {box,cyl,ball,board,fuse}=B,g=new T.Group(),P=[],put=(x,z,r)=>{const s=.86+.28*Math.random(),m=cyl(['#c9b48c','#bfa880','#d2bf98','#b79f76'][floor(Math.random()*4)],r*s,r*s*1.04,.09,x,.07,z,0,Math.random()*3,0);m.scale.z=.78+.3*Math.random();P.push(m)};const road=(L,w)=>{for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],n=Math.ceil(hypot(c-a,d-b)/.72);for(let k=0;k<n;k++){const t=k/n,x=a+(c-a)*t,z=b+(d-b)*t,nx=-(d-b)/hypot(c-a,d-b),nz=(c-a)/hypot(c-a,d-b);for(let j=-w;j<=w;j++)put(x+nx*j*.72+(Math.random()-.5)*.2,z+nz*j*.72+(Math.random()-.5)*.2,.4)}}};
 road([[37,28],[46,29.5],[56,32.2],[61.5,33.4]],1);road([[56,31.6],[68,28.6],[80,27.6],[88,27.4],[92,26.4]],1);P.forEach(m=>g.add(m));
 for(const [x,z] of[[41,31.2],[50,28.2],[58,35],[70,30.8],[81,25],[88,29.6]]){g.add(cyl('#5a3a26',.07,.09,1.1,x,.55,z),box('#6b4028',.34,.08,.34,x,1.42,z));const l=ball('#ffe6a6',.15,x,1.24,z,10);g.add(l)}
 const F=['#ff9fb4','#ffd66b','#ffffff','#c7a4f0'];for(let i=0;i<46;i++){const t=i/46,x=39+t*50,z=(x<58?28.6+(x-39)*.24:33-(x-58)*.19)+(Math.random()<.5?-1:1)*(1.7+Math.random()*1.5);if(!lot(x,z))continue;g.add(cyl('#5f9a4a',.02,.03,.24,x,.12,z),ball(F[i%4],.085,x,.27,z,8),ball('#ffe08a',.035,x,.33,z,6))}
 fuse(g);const s=(t,x,z,ry,w)=>{const b=board(t,w,.52,{bg:'#8a5a3a'});b.position.set(x,1.75,z);b.rotation.y=ry;g.add(b);const c=b.clone();c.rotation.y=ry+Math.PI;g.add(c)};g.add(box('#6b4028',.14,2.2,.14,38.4,1.1,30.6));s('火車站　直走',38.4,30.72,-Math.PI/2*.7,1.9);g.name='站前小路';g.userData.mapKeep=1;g.userData.noMerge=1;g.traverse(m=>{m.castShadow=false});g.position.y=y0(56,30);scene.add(g);BLK.push([38.1,38.7,30.3,30.9])}
const y0=(x,z)=>{try{const g=LX.MAPX.zone.ground(x,z);return Number.isFinite(g)?g:0}catch(e){return 0}};
/* ================= 2 車站 ================= */
const TP={x:66,z:39,side:-1};let tst=null,mst=null;
const person=(id,name,x,y,z,ry,sc)=>{const f=B.makeFolk(id);f.position.set(x,y,z);f.rotation.y=ry;f.userData.mapKeep=1;sc.add(f);const l=textSprite(name,{fs:26,h:.2,color:'#fff3de',bg:'rgba(40,24,16,.6)',border:'#d9b27a',pad:10});l.position.y=1.85;f.add(l);return f};
/* 鏡頭跑進車廂裡的時候，那一節先不要畫 */
const CARS=[];const cars=(tr,ox)=>{tr.updateMatrixWorld(true);for(const c of tr.children)CARS.push([c,new T.Box3().setFromObject(c).expandByScalar(.35),ox])},peek=()=>{const p=LX.cam();for(const [c,b,ox] of CARS){const x=p.x-ox;c.visible=!(x>b.min.x&&x<b.max.x&&p.y<b.max.y&&p.z>b.min.z&&p.z<b.max.z)}};setInterval(()=>{if(CARS.length)peek()},90);
const mark=o=>{o.userData.mapKeep=1;o.userData.noMerge=1;return o};
function buildTemple(){const g0=y0(TP.x,TP.z),on=!!part().rail,G=mark(new T.Group());G.name='天后宮站';scene.add(G);tst={G,on};if(!on){const b=B.board('天后宮站　預定地\n曠野的火車還沒修好',3.2,1.1,{bg:'#f3e6cf',fg:'#5a2c1c',line:'#b8472a'});b.position.set(TP.x,g0+1.5,TP.z-3.4);b.rotation.y=Math.PI;const b2=b.clone();b2.rotation.y=0;b2.position.z+=.07;G.add(b,b2);for(const s of[-1,1])G.add(B.box('#8a5a3a',.12,2,.12,TP.x+s*1.2,g0+1,TP.z-3.36));for(let i=0;i<8;i++)G.add(B.cyl('#c9302c',.05,.05,.8,TP.x-8.5+i*2.4,g0+.4,TP.z-1.9));return}
 const y=g0+.32,root=B.stationMesh('temple','天后宮站',{side:TP.side});root.position.set(TP.x,y,TP.z);G.add(root);const u=root.userData;const bed=B.railBed(TP.x+42,TP.z,y,66,'temple',(x,z)=>x>150?-3:y0(x,z));G.add(bed);const bf=B.box('#a83226',.5,1.1,2.2,TP.x-24.2,y+.5,TP.z);G.add(bf);const tr=B.trainSet();tr.rotation.y=Math.PI;tr.position.set(TP.x-10,y+.09,TP.z);G.add(tr);cars(tr,0);{const b=new T.Box3().setFromObject(tr);BLK.push([b.min.x-.2,b.max.x+.2,TP.z-1.35,TP.z+1.35])}BLK.push([TP.x-24.8,TP.x-23.6,TP.z-1.4,TP.z+1.4]);DK.push({x0:TP.x-u.L/2-2.5,x1:TP.x+u.L/2+2.5,z0:TP.z-u.z0-u.dp,z1:TP.z-u.z0,y:y+u.H,g:g0});{const zo=TP.z-u.z0-u.dp;DK.push({x0:TP.x-1.2,x1:TP.x+1.2,z0:zo-3.1,z1:zo,g:g0,f:(x,z)=>y+u.H-.12-.59*(zo-z)})}tst.az=person('azhun','車掌阿準',TP.x-3.4,y+u.H,TP.z-u.z0-1.1,Math.PI,G);tst.px=TP.x+2.4;tst.pz=TP.z-u.z0-1.35}
function buildMoon(){if(mst||!RGX||RGX.st!=='ok'||!part().rail)return;const c={x:26,z:76,side:-1},Z=RGX.zone,g=(x,z)=>{const v=Z.ground(x,z);return Number.isFinite(v)?v:0};let y=-99;for(let x=-9;x<=9;x+=3)for(const q of[0,-2.2,-4.4])y=max(y,g(c.x+x,c.z+q));y+=.3;const G=new T.Group();G.name='月見站';const root=B.stationMesh('moon','月見站',{side:-1,g:(x,q)=>g(c.x+x,c.z+q)-y});root.position.set(c.x,y,c.z);G.add(root,B.railBed(c.x,c.z,y,44,'moon',g));const tr=B.trainSet();tr.position.set(c.x+7,y+.09,c.z);G.add(tr);RGX.sc.add(G);cars(tr,LX.OX);const u=root.userData,OX=LX.OX;DK.push({x0:OX+c.x-u.L/2-2.5,x1:OX+c.x+u.L/2+2.5,z0:c.z-u.z0-u.dp,z1:c.z-u.z0,y:y+u.H,g:g(c.x,c.z-3)});{const zo=c.z-u.z0-u.dp;DK.push({x0:OX+c.x-1.2,x1:OX+c.x+1.2,z0:zo-6.1,z1:zo,g:-99,f:(x,z)=>{const v=y+u.H-.12-.59*(zo-z);return v>g(x-OX,z)?v:-999}})}mst={px:OX+c.x+2.4,pz:c.z-u.z0-1.35,az:person('azhun_moon','車掌阿準',c.x-3.4,y+u.H,c.z-u.z0-1.1,Math.PI,RGX.sc)}}
const NAMES={temple:['天后宮站','雲端天后宮'],badlands:['赤砂站','寂寞曠野'],cloudlake:['湖畔站','雲湖'],desert:['石門站','無盡沙漠'],moon:['月見站','望月丘陵']};
const ticket=from=>{openSheet('wildTrain','搭火車',`<p class="lead">車掌阿準：「請問到哪一站？」</p>${Object.keys(NAMES).filter(k=>k!==from).map(k=>`<div class="row"><button class="primary" data-act="wildGo" data-v="${from}:${k}">${NAMES[k][0]}　<small>${NAMES[k][1]}</small></button></div>`).join('')}`)};
HANDLERS.wildGo=v=>{const [from,to]=v.split(':');closeSheet();const s=story();s.stamp=s.stamp||{};s.stamp[from]=today();try{localStorage.setItem('badlands.story.v1',JSON.stringify(s))}catch(e){}
 if(to==='moon'||to==='temple'){yes('火車往'+NAMES[to][0]+'，開車！');setTimeout(()=>{to==='moon'?goMoon():RGX.go('home',[tst.px,tst.pz]);LX.look(Math.PI)},900);return}yes('火車往'+NAMES[to][0]+'，開車！',4000);{const go=()=>location.href='/three-maps/?zone='+to+'&train=1&from='+from;/* 開車前把身上的造型存好，那邊才穿得到（wild/body.js） */Promise.race([Promise.all([window.MZ_BODY?.save(),new Promise(r=>setTimeout(r,900))]),new Promise(r=>setTimeout(r,2600))]).then(go,go)}};
const goMoon=async()=>{try{await RGX.load()}catch(e){return}buildMoon();if(mst){RGX.go('moon',[mst.px-LX.OX,mst.pz]);LX.look(Math.PI)}};
/* 從別張地圖坐車回來：/?train=temple、/?train=moon */
const Q=new URLSearchParams(location.search).get('train');let came=0;function arrive(){if(came||!Q)return;const p=me();if(!p||!LX.MAPX.zone||LX.busy())return;came=1;const s=story();s.stamp=s.stamp||{};s.stamp[Q]=today();try{localStorage.setItem('badlands.story.v1',JSON.stringify(s))}catch(e){}if(Q==='moon')return goMoon();if(tst&&tst.on){const p=me();p.pos.set(tst.px,tst.pz);p.target.set(tst.px,tst.pz);p.path=[];LX.look(Math.PI);yes('天后宮站，到了。拜拜請往左，吃飯請往右。',3600)}}
/* 西山月洞門跟火車各走自己的路，從山路進出不需要車票，也不記車站章。 */
const passQuery=new URLSearchParams(location.search);
const tryPass=!Q&&passQuery.get('trail')==='yunhu';
let backToPass=tryPass||(!Q&&passQuery.get('from')==='yunhu'),leavingPass=false,passDeadline=0;
function nearPass(p){
 const t=window.MZ_YUNHU_TRAIL;
 if(!p||!t?.walk||abs(p.pos.y-t.z)>1.45||p.pos.x<t.x-.5||!at(t.x,t.z,2.65))return false;
 return !RGX?.k&&!LX.busy()&&!window.MZ_HOLD&&!window.MZ_FLUX?.flying()
    &&!document.querySelector('#sheet.open')&&t.walk(p.pos.x,p.pos.y);
}
window.addEventListener('pageshow',()=>{leavingPass=false});
async function toYunhu(){
 const p=me();if(leavingPass||!nearPass(p))return;
 leavingPass=true;show(null);p.path=[];p.target.set(p.pos.x,p.pos.y);
 yes('穿過月洞門，前往雲湖…',2800);
 // 沿用搭車時保存造型的流程。手機儲存空間不足也能繼續過門。
 try{await Promise.race([window.MZ_BODY?.save(),new Promise(r=>setTimeout(r,2600))])}catch{}
 if(!nearPass(me())){leavingPass=false;return}
 setTimeout(()=>{leavingPass=false},6500);
 location.assign('/three-maps/?zone=cloudlake&from=xishan');
}
function clearPassReturn(){
 backToPass=false;
 try{const u=new URL(location.href);u.searchParams.delete(tryPass?'trail':'from');history.replaceState(history.state,'',u)}catch{}
}
function arrivePass(p){
 if(!backToPass||LX.busy())return;
 // 手機先等主畫面載入；若山路檔案失敗，留在安全的出生點，不在日後突然移動玩家。
 const now=performance.now();
 if(!passDeadline)passDeadline=now+15000;
 if(now>=passDeadline){clearPassReturn();yes('山路還沒載入，先回小鎮。');return}
 const t=window.MZ_YUNHU_TRAIL;
 if(!t?.walk||RGX?.k||window.MZ_HOLD)return;
 const x=tryPass?-96:t.x+3.8,z=tryPass?t.center(x):t.z;
 if(!t.walk(x,z)||LX.newMap!==false&&!Number.isFinite(LX.MAPX.zone?.ground(x,z)))return;
 clearPassReturn();
 p.pos.set(x,z);p.target.set(x,z);p.path=[];p.gy=0;
 // 人物朝山下，鏡頭留在門前，避免穿過門內的景片。
 p.rotY=p.faceGoal=tryPass?-Math.PI/2:Math.PI/2;LX.look(Math.PI/2);
 yes(tryPass?'沿石階上山，穿過月洞門就能前往雲湖。':'回到西山了，沿山路下去就是小鎮。');
}
/* ================= 3 自己的博物館 ================= */
const MS=()=>{const t=T2();if(!t.mus||typeof t.mus!=='object')t.mus={f:{},b:{},g:{},m:0};for(const k of['f','b','g'])if(!t.mus[k]||typeof t.mus[k]!=='object')t.mus[k]={};return t.mus};
const FL=()=>LX.FISH.filter(f=>f&&f.id&&!f.gone&&f.w!=='isl'),BL=()=>LX.BUGS.filter(b=>b[10]!=='i'),GL=()=>LX.DIGS.filter(d=>d[3]==='fossil'),picId=u=>u;
const data=()=>{const m=MS();return {open:!!part().museum,f:FL().map(f=>[f.id,f.n,(m.f[f.id]||[])[1]||0,m.f[f.id]?1:0]),b:BL().map(b=>[b[0],b[1],0,m.b[b[0]]?1:0,b[7]|0]),g:GL().map(d=>[d[0],d[1],0,m.g[d[0]]?1:0,'dig/'+d[0]+'.webp'])}};
const refill=()=>{try{const M=RGX&&RGX.mu;M&&M.api&&M.api.fill&&M.api.fill(data())}catch(e){console.warn('博物館',e)}};
const own=()=>{const m=MS(),d=LF(),g=GI(),out=[];const best={};d.inv.forEach(e=>{const f=FBY[e[0]];if(f&&!f.gone&&f.w!=='isl'&&!m.f[e[0]]&&(!best[e[0]]||e[1]>best[e[0]]))best[e[0]]=e[1]});for(const id in best)out.push(['f',id,FBY[id].n,Math.round(best[id])]);for(const k in g){if(!(g[k]>0))continue;if(k.startsWith('bug:')){const id=k.slice(4),b=BUG_BY[id];if(b&&b[10]!=='i'&&!m.b[id])out.push(['b',id,b[1],0])}else if(k.startsWith('dig:')){const id=k.slice(4),q=DIG_BY[id];if(q&&q[3]==='fossil'&&!m.g[id])out.push(['g',id,q[1],0])}}return out};
const rare=(k,id)=>k==='g'?3:k==='f'?((FBY[id]||{}).r|0)||1:((BUG_BY[id]||[])[4]|0)||1,PAY=[0,50,100,200,500],GOAL=[[10,500,'見習採集家'],[30,1000,'館長的朋友'],[60,2000,'很會抓的人'],[100,3000,'副副館長'],[150,5000,'比館長還像館長']];
const SAY={f:['牠的鰭好漂亮！！我要幫牠取名字！！','牠在魚缸裡面轉圈圈了！！牠喜歡這裡！！','魚睡覺的時候不閉眼睛喔！！因為牠沒有眼皮！！'],b:['小心小心！！牠的腳有毛！！好可愛！！','牠飛起來了！！在溫室裡飛起來了！！','昆蟲都有六隻腳！！我數過了！！每一隻都數過了！！'],g:['這個比我老好多好多！！','我可以摸一下嗎？！……我已經摸了！！','說不定牠認識擬龍魚的阿祖！！']};
const total=()=>{const m=MS();return Object.keys(m.f).length+Object.keys(m.b).length+Object.keys(m.g).length};
let line='';function museum(){const L=own(),all=FL().length+BL().length+GL().length,m=MS(),nx=GOAL.find(g=>total()<g[0]),K={f:'魚',b:'昆蟲',g:'化石'};if(!part().museum){openSheet('wildMus','天后鎮自然博物館',`<p class="lead">小潘：「歡迎歡迎！！可是……還沒開始！！」</p><p class="note">「我們還缺一件鎮館之寶。聽說寂寞曠野那邊，有一個很大很大的化石。等它有名字了，這裡就可以開幕！！」</p>`);return}
 openSheet('wildMus','天后鎮自然博物館',`<p class="lead">小潘：「${line||(L.length?'你有帶東西來！！我看到了！！':'今天沒有新的東西嗎？沒關係，我們可以一起看魚！！')}」</p><p class="note">這是你自己的館。已經捐了 ${total()} / ${all}　魚 ${Object.keys(m.f).length}／${FL().length}　昆蟲 ${Object.keys(m.b).length}／${BL().length}　化石 ${Object.keys(m.g).length}／${GL().length}${nx?`<br>再捐 ${nx[0]-total()} 件，就會收到「${nx[2]}」的稱號`:''}</p>${L.length?`<div class="row"><button class="primary" data-act="musAll">全部捐出去（${L.length} 件）</button></div>`:''}<div class="group">${L.slice(0,60).map(q=>`<div class="lf-row"><div class="t"><b>${esc(q[2])}</b>${q[3]?`　<small>${q[3]} 公分</small>`:''}<br><small>${K[q[0]]}　捐了有 ${PAY[min(4,rare(q[0],q[1]))]} 平安幣</small></div><button class="secondary" data-act="musGive" data-v="${q[0]}:${q[1]}">捐這個</button></div>`).join('')}</div>`)}
const give=(k,id)=>{const m=MS(),d=LF();if(m[k][id])return 0;let cm=0;if(k==='f'){let bi=-1;d.inv.forEach((e,i)=>{if(e[0]===id&&(bi<0||e[1]>d.inv[bi][1]))bi=i});if(bi<0)return 0;cm=Math.round(d.inv[bi][1]);d.inv.splice(bi,1)}else{const key=(k==='b'?'bug:':'dig:')+id;if(!(GI()[key]>0))return 0;giAdd(key,-1)}m[k][id]=[today(),cm];const c=PAY[min(4,rare(k,id))];t2give(c);return c};
const after=(c,n,k)=>{const m=MS();let t='捐了 '+n+' 件，收到 '+c+' 平安幣';for(const g of GOAL)if(total()>=g[0]&&m.m<g[0]){m.m=g[0];t2give(g[1]);t+='。得到稱號「'+g[2]+'」，再加 '+g[1]+' 平安幣'}save();LX.profSave();line=(SAY[k]||SAY.f)[floor(Math.random()*3)];refill();yes(t,3400);museum()};
HANDLERS.musGive=v=>{const [k,id]=v.split(':'),c=give(k,id);if(c)after(c,1,k)};HANDLERS.musAll=()=>{let c=0,n=0,k='f';for(const q of own()){const r=give(q[0],q[1]);if(r){c+=r;n++;k=q[0]}}if(n)after(c,n,k)};
/* ================= 4 居民寄信 ================= */
const W=window.MZ_WLET,open=()=>!!part().letters;if(W){window.MZ_WNAME={};for(const k in W.P){const p=W.P[k];window.MZ_WNAME[k]=p.n;if(!LV[k])LV[k]={o:p.o,c:p.c,kid:p.kid,h:[],m:[],t:[],r:p.r}}}
const cond=c=>{if(!c)return true;if(c==='moon')return false;if(c==='lake')try{const s=Object.keys(localStorage).filter(k=>/yunhu|cloudlake|lake/i.test(k)).map(k=>localStorage.getItem(k)).join('');return /"main":[4-9]/.test(s)}catch(e){}return false};
const body=(nid,t)=>{const o=(LV[nid]||{}).o||'';return o?o+'\n\n'+t:t};
/* 一天最多一封；回傳 true 表示今天的信已經決定了 */
window.MZ_WDAILY=()=>{if(!open()||!W)return true;const M=t2ML(),td=today(),w=M.w||(M.w={c:{},o:{},s:[0,0,0],q:[],in:0});if(!w.in){w.in=1;w.s[2]=td;mlAdd('way','wild',body('way','第一封信！第一封！\n\n熱氣球今天飛得很順，每一個信箱我都放了一封。\n這封是你的。\n\n以後大家都會寄信給你喔。\n不會每天有。沒有的那天，就是大家在想要寫什麼。'),{c:300});return true}
 const seen=w.seen||td,gone=td-seen;w.seen=td;const D=twNow(),ymd=k=>new Date(D.getTime()-k*864e5).toISOString().slice(0,10),yr=D.getUTCFullYear();
 for(const [n,nid,t,g] of W.away)if(gone>=n){mlAdd(nid,'miss',body(nid,t),g||null);return true}
 for(let i=0;i<W.cal.length;i++){const c=W.cal[i],key=yr+':'+c[0]+c[1];if(w.c[key]||!cond(c[4]))continue;for(let k=0;k<3;k++){const d=ymd(k);if(d===c[0]||d.slice(5)===c[0]){w.c[key]=1;let nid=c[1];if(nid==='*best'){const b=LX.T2NPC().map(n=>[n.id,NR(n.id).a|0]).sort((a,b)=>b[1]-a[1])[0];nid=b?b[0]:'po'}mlAdd(nid,'day',body(nid,c[2]),c[3]||null);return true}}}
 if(w.q.length&&w.q[0][0]<=td){const [,e]=w.q.shift();mlAdd(e[1],'wild',body(e[1],e[2]),e[3]||null);return true}
 const S=W.serial[w.s[0]];if(S&&td-w.s[2]>=12){mlAdd(S.n,'serial',body(S.n,S.l[w.s[1]]),w.s[1]===S.l.length-1?{c:500}:null);w.s[2]=td;if(++w.s[1]>=S.l.length){w.s[0]++;w.s[1]=0}return true}
 const R=LX.t2h('wild'+td+LX.GU());if(R<.24){const L=W.odd.filter(o=>!w.o[o[0]]&&cond(o[5]));if(L.length){const o=L[floor(R*1e4)%L.length];w.o[o[0]]=1;mlAdd(o[1],'wild',body(o[1],o[2]),o[3]||null);if(o[4])w.q.push([td+1,o[4]]);return true}}
 return false};
/* ================= 每 0.3 秒看一下 ================= */
let paid=0;function tick(){const p=me();if(!p)return;
 window.MZ_YUNHU_TRAIL?.update?.();
 arrivePass(p);
 // 舊地圖沒有 MAPX.zone 或車站，月洞門仍然可用。
 if(LX.newMap===false)return !leavingPass&&nearPass(p)?show('yunhu','前往雲湖',toYunhu):show(null);
 if(!LX.MAPX.zone)return;if(!gate)buildGate();if(!tst)buildTemple();arrive();buildMoon();const M=RGX&&RGX.mu;if(M&&M.api&&!M.wild){M.wild=1;refill()}
 if(!paid){paid=1;const s=story();if(s.coins>(s.paid||0)){const n=s.coins-(s.paid||0);s.paid=s.coins;localStorage.setItem('badlands.story.v1',JSON.stringify(s));t2give(n);save();yes('從曠野帶回來 '+n+' 平安幣',3200)}}
 const k=RGX&&RGX.k;if(k==='museum'){const M=RGX.mu,c=M&&M.cur&&M.cur.pos;if(c&&hypot(p.pos.x-c.x,p.pos.y-c.y)<3.4)return show('mus','跟小潘說話',()=>{line='';museum()})}
 else if(k==='moon'){if(mst&&at(mst.px,mst.pz,3.6))return show('tm','搭火車',()=>ticket('moon'))}
 else if(!leavingPass&&nearPass(p))return show('yunhu','前往雲湖',toYunhu);
 else{if(tst&&tst.on&&at(tst.px,tst.pz,3.8))return show('tt','搭火車',()=>ticket('temple'));if(at(GATE[0],GATE[1],2.6))return show('g','前往寂寞曠野',()=>{yes('往寂寞曠野…',3000);setTimeout(()=>location.href='/three-maps/?zone=badlands',500)})}show(null)}
setInterval(()=>{try{tick();if(tst&&tst.az)B.animFolk(tst.az,performance.now()/1000,.3)}catch(e){if(!window.MZ_WERR){window.MZ_WERR=String(e&&e.stack||e);console.warn('曠野連接',e)}}},300);
window.MZ_WILD={data,own,give,museum,refill,ticket,st:()=>({tst,mst,gate:!!gate}),DK};
})();
