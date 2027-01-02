/* 雲湖接進小鎮（主委 12/29 22:13「上線要跟丘陵一樣」、22:20「介面請還原成我本來遊戲的介面」）。
   做法跟望月丘陵一樣：雲湖和四幅畫是小鎮東邊很遠的地方（每張地圖隔 1000 公尺），人物、走路、鏡頭、包包、連線都是小鎮的。
   先畫雲湖的場景，再把小鎮的人（自己、其他玩家、名字、泡泡）疊上去。
   看劇情、小遊戲、進畫的時候（EM.cine）只畫雲湖，不會有人擋在鏡頭前面。
   雲湖的程式照原本的檔案載入（index.html 的清單），walker.js 看到 YUNHU_EMBED 就改用這裡給的位置和鏡頭。 */
window.YunhuHost=E=>{'use strict';
const {T,renderer,scene,camera}=E,V=E.view,BASE='/three-maps/',me=E.me,{sin,cos,abs,min,max,hypot,PI}=Math;
const OX={cloudlake:6000,shuge:7000,taiye:8000,qianli:9000,bian:10000,zhulin:11000},IDS=Object.keys(OX);
let ox=6000,zone=null,id=null,lsc=null,lit=null,loading=null,held=false,on=false,EM=null,busy=false,cover=null,err=null;
const UP=new T.Vector3(0,1,0),b0=new T.Vector3(),bq=new T.Quaternion();
/* ---------- 給 walker.js 用的 ---------- */
function hold(h){const tk_=document.body.classList.contains('lktalk');h=!!h||tk_;window.MZ_YHTALK=tk_;window.MZ_YHBUSY=h;/* 說話的時候人不能走、鏡頭不能轉（主委 12/30 00:42） */if(h===held)return;held=h;if(h){E.release();const p=me();p.path=[];p.target.copy(p.pos);window.MZ_HOLD=true}else window.MZ_HOLD=false}
function build(root){return {root,base:BASE,renderer,cine:false,playerName:()=>E.playerName?.()||'',
 camera(c){const u=c.userData,l=c.layers.mask;c.copy(camera,false);c.userData=u;c.layers.mask=l;/* 小盞和水波畫在第 1 層（倒影裡看不到他），圖層要留著 */c.position.x-=ox;c.updateProjectionMatrix();c.updateMatrixWorld(true)},
 pull(){const p=me().pos;return [p.x-ox,p.y,-V.yaw,(.22-V.pitch)/.8]},
 push(x,z,yaw,pitch){const p=me();if(x!=null){const wx=x+ox,far=hypot(p.pos.x-wx,p.pos.y-z);if(far>.0005){p.pos.set(wx,z);p.target.set(wx,z);p.path=[]}if(far>3){const y=ground(wx,z);p.gy=0;p.root.position.set(wx,y,z);E.focus.set(wx,y+1,z)}}
  if(yaw!=null)V.yaw=-yaw;if(pitch!=null)V.pitch=max(-.2,min(.95,.22-pitch*.8));
  if(x!=null&&zone){const y=E.focus.y,d=V.dist,k=cos(V.pitch);camera.position.set(E.focus.x+sin(V.yaw)*d*k,y+sin(V.pitch)*d+.3,E.focus.z+cos(V.yaw)*d*k);camera.lookAt(E.focus);camera.updateMatrixWorld(true)}},
 before(c,cam,h){hold(h);if(cam){c.fov=63;c.near=.15;c.far=900;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}b0.copy(c.position);bq.copy(c.quaternion)},
 after(c){return b0.distanceToSquared(c.position)>4e-6||bq.angleTo(c.quaternion)>.002},
 onZone(i,z,s){resetTalk();id=i;ox=OX[i]||6000;zone=z;lsc=s;activate()},
 /* 抱著石頭、提著燈走路：拿在自己身上，不要飄在鏡頭前面 */hold(o,h,f,s=0){if(fk>.5){o.children.forEach(c=>c.visible=true);return}const p=me(),r=p.rotY;o.position.set(p.pos.x-ox+sin(r)*f+cos(r)*s,p.root.position.y+h,p.pos.y+cos(r)*f-sin(r)*s);o.quaternion.setFromAxisAngle(UP,r);o.children.forEach((c,i)=>c.visible=!i)},
 toast:s=>E.toast(s,3200),fail(e){err=e;E.toast('雲湖載入失敗：'+String(e&&e.message||e).slice(0,60),4200)},home:()=>leave()}}
/* ---------- 地面和走路（世界座標） ---------- */
const ground=(x,z)=>{if(!zone)return 0;const g=id==='cloudlake'?zone.ground(x-ox,z,true):zone.ground(x-ox,z);return Number.isFinite(g)?g:0};
const walk=(x,z)=>{
 if(!zone||!EM)return false;
 const lx=x-ox,p=me().pos,d=hypot(p.x-x,p.y-z);
 if(!EM.walk(lx,z)){
  // 更新前已經在茶亭西側陡坡上的人可逐步走下來，坡下不能反向登山。
  if(id!=='cloudlake'||d>.51||!zone.onCliff?.(lx,z)||!zone.onCliff(p.x-ox,p.y))return false;
  return ground(x,z)<=ground(p.x,p.y);
 }
 return d>1.3||abs(ground(x,z)-ground(p.x,p.y))<.95
};
/* 雲朵坐騎（1/2）：湖面的高度（不是水就 null），還有哪裡可以飄。塔、左上角不開放的那一段和地圖邊還是不能過 */
const LAKE=.48,water=(x,z)=>{if(!zone||id!=='cloudlake')return null;const lx=x-ox;return hypot((lx+4)/47,(z+13)/55)<1&&ground(x,z)<LAKE-.04?LAKE:null};
const float=(x,z,w)=>{
 if(!zone||!EM||id!=='cloudlake')return false;
 const lx=x-ox,[l,r,n,s]=zone.bounds,p=me().pos,y=ground(x,z);
 if(lx<l+.5||lx>r-.5||z<n+.5||z>s-.5||lx<-28&&z<-34.2||hypot(lx-2,z+9)<4.15||zone.collides?.(lx,z)||zone.body?.(lx,z,p.x-ox,p.y))return false;
 if(y>=w+2.1)return false;
 const here=max(ground(p.x,p.y),water(p.x,p.y)??-99);
 return hypot(p.x-x,p.y-z)>1.3||abs(max(y,w)-here)<2.1
};
const open=(x,z)=>id==='cloudlake'&&zone?(hypot(x-ox-2,z+9)>4.9&&!zone.caveWall?.(x-ox,z)):id!=='shuge'||!zone||(b=>x-ox>b[0]+.2&&x-ox<b[1]-.2&&z>b[2]+.2&&z<b[3]-.2)(zone.bounds);
/* 跟著實際三角網格走。岔路用最近步道估高時，跨一步可能突然相差近一公尺。
   坡地沿著相同半徑抬鏡頭，不把地面當牆壁逐格縮放。 */
function slopeCamera(from,to,out){
 const dx=to.x-from.x,dz=to.z-from.z,reach=hypot(dx,dz),dist=from.distanceTo(to);
 if(reach<.001)return out.copy(to);
 const ux=dx/reach,uz=dz/reach,steps=min(24,Math.ceil(dist/.48));
 // 焦點跟在角色後面。往前多看一小段，讓鏡頭在碰到坡之前就開始轉。
 const p=me(),vx=p.pos.x-from.x,vz=p.pos.y-from.z;
 const lag=hypot(vx,vz),ahead=lag>.04&&lag<2?min(1.45,1.05/lag):0;
 const dy=ahead*(p.root.position.y+(p._szCur||1)-from.y);
 let rise=(to.y-from.y)/reach,limit=reach,lastY=-.34;
 for(let i=1;i<=steps;i++){
  const r=reach*i/steps,x=from.x+r*ux,z=from.z+r*uz;
  if(!open(x,z)){
   // 只有塔牆和洞壁仍需拉近鏡頭，連續求出牆面位置。
   let lo=reach*(i-1)/steps,hi=r;
   for(let j=0;j<7;j++){const m=(lo+hi)/2;if(open(from.x+m*ux,from.z+m*uz))lo=m;else hi=m}
   limit=max(.15*reach,lo-.1);break
  }
  let y=ground(x,z)+.66-from.y;
  if(ahead)y=max(y,ground(x+vx*ahead,z+vz*ahead)+.66-from.y-dy);
  if(y>rise*r){
   if(y*y+r*r>dist*dist){
    // 高山超出鏡頭半徑時，取這一小段坡面與運鏡圓弧的交點。
    const dr=reach/steps,h=y-lastY,b=(r-dr)*dr+lastY*h,a=dr*dr+h*h;
    const t=(Math.sqrt(max(0,b*b+a*(dist*dist-(r-dr)**2-lastY*lastY)))-b)/a;
    rise=max(rise,(lastY+h*t)/max(.001,r-dr+dr*t));break
   }
   rise=y/r
  }
  lastY=y;
  if(r*r*(1+rise*rise)>=dist*dist)break
 }
 const r=min(limit,dist/Math.sqrt(1+rise*rise));
 return out.set(from.x+ux*r,from.y+rise*r,from.z+uz*r)
}
/* ---------- 人的燈：跟著雲湖的天色 ---------- */
function lights(v){if(!lit){const g=new T.Group();g.name='雲湖人物燈';g.userData.mapKeep=1;g.userData.noMerge=1;const h=new T.HemisphereLight(0xf2f5ef,0x8b6553,.85),d=new T.DirectionalLight(0xffe2ba,.9);g.add(h,d,d.target);scene.add(g);lit={g,h,d}}lit.g.visible=v}
function lightSync(){if(!lit||!lsc)return;const a=lsc.getObjectByName('Preview Ambient'),s=lsc.getObjectByName('Preview Sun'),p=me().pos;if(a){lit.h.color.copy(a.color);lit.h.groundColor.copy(a.groundColor);lit.h.intensity=max(.32,a.intensity*1.02)}if(s){lit.d.color.copy(s.color);lit.d.intensity=s.intensity*.72;lit.d.position.copy(s.position).sub(s.target.position).normalize().multiplyScalar(60).add(b0.set(p.x,0,p.y));lit.d.target.position.set(p.x,0,p.y);lit.d.target.updateMatrixWorld()}}
/* ---------- 載入：檔案清單直接讀雲湖那一頁，兩邊永遠一樣 ---------- */
const add=(tag,o)=>new Promise((ok,no)=>{const e=Object.assign(document.createElement(tag),o);e.onload=()=>ok(e);e.onerror=()=>no(Error('讀不到 '+(o.src||o.href)));document.head.append(e)});
function load(){return loading||(loading=(async()=>{
 const d=new DOMParser().parseFromString(await (await fetch(BASE+'index.html?host=1',{cache:'no-cache'})).text(),'text/html'),root=document.createElement('div');root.id='yunhuRoot';root.style.display='none';
 for(const e of [...d.body.children])if(!/^(SCRIPT|LINK|STYLE)$/.test(e.tagName)&&e.id!=='arrive')root.append(document.importNode(e,true));document.body.append(root);
 window.YUNHU_EMBED=EM=build(root);
 const at=u=>new URL(u,location.origin+BASE).href;
 await Promise.all([...d.querySelectorAll('link[rel=stylesheet]')].map(l=>l.getAttribute('href')).filter(h=>!/^(ui|task)\.css|^bad\//.test(h)).map(h=>add('link',{rel:'stylesheet',href:at(h)})));
 const L=[...d.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')).filter(s=>!/^(three\.min|load|task|routes)\.js|^bad\//.test(s)&&!(/flutekit/.test(s)&&window.FluteKit)&&!(/lakewild\/data/.test(s)&&window.YunhuWild)&&!(/lakedizi/.test(s)&&window.LakeDizi));
 /* 先全部一起下載，再照順序執行。以前一個接一個等，手機網路每個都要多等一趟 */for(const s of L)document.head.append(Object.assign(document.createElement('link'),{rel:'preload',as:'script',href:at(s)}));
 for(const s of L)await add('script',{src:at(s),async:false});
 await add('link',{rel:'stylesheet',href:at('host.css?v=7')});
 if(!EM.enter)throw Error('雲湖程式沒有載入');return EM})().catch(e=>{loading=null;document.getElementById('yunhuRoot')?.remove();throw e}))}
/* ---------- 抓到的馬上進包包；劇情進度跟著存檔走（換手機也在） ---------- */
const SK='yunhu.story.v2',WK='yunhu.wild.v1',SW='mz.yunhu.story.who',js=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
// 舊版 18 仍在幫忙，進度相當於新版 17。同一段內優先保留已完成的晚安約定。
const steps=s=>{
 if(!s)return -1;
 const p=s.part||{},m=s.main===18&&p.night!==1?17:s.main|0;
 const promised=m===18&&p.night===1&&Number.isInteger(p.eve)&&p.eve>0;
 return m*100+Object.keys(s.side||{}).length*10+(s.got||[]).length+(promised?1:0)
};
/* 進雲湖以前：這支手機的進度是別人的就先收到旁邊；存檔裡的比較多就用存檔裡的 */
function storyIn(){const d=E.LF(),id=E.uid();if(!d||!id)return;const w=localStorage.getItem(SW)||js(WK)?.who||localStorage.getItem('mz.yunhu.gear.who')||localStorage.getItem('mz.flute.who')||localStorage.getItem('mz.yunhu.furniture.who')||'';if(w&&w!==id){const o=localStorage.getItem(SK);if(o)put(SK+':'+w,o);const m=localStorage.getItem(SK+':'+id);if(m)put(SK,m);else localStorage.removeItem(SK)}put(SW,id);let far=null;try{far=d.yst?JSON.parse(d.yst):null}catch(e){}if(far&&steps(far)>steps(js(SK)))put(SK,d.yst)}
let outT=0;function storyOut(now){const d=E.LF();if(!d||E.noSave()||localStorage.getItem(SW)!==E.uid())return;const s=localStorage.getItem(SK);if(!s||s===d.yst||s.length>20000)return;const a=js(SK);let old=null;try{old=d.yst?JSON.parse(d.yst):null}catch(e){}if(steps(a)<steps(old))return;const t=performance.now(),big=steps(a)>steps(old);if(!now&&!big&&t-outT<20000)return;outT=t;d.yst=s;E.save();E.profSave()}
function catches(){const q=js(WK)?.q,Y=window.MZ_YUNHU;if(!q||!Y||E.noSave())return;if(!(q.b?.length||q.f?.length||q.d?.length||q.gv?.length||q.en||q.sh||q.cast||Object.keys(q.net||{}).length||Object.keys(q.bait||{}).length))return;Y.receive();dispatchEvent(new StorageEvent('storage',{key:WK,newValue:localStorage.getItem(WK)}))}
setInterval(()=>{if(!on)return;try{catches();storyOut()}catch(e){console.warn('雲湖存檔',e)}},1500);addEventListener('visibilitychange',()=>{if(on&&document.hidden)try{storyOut(1)}catch(e){}});
/* ---------- 進去、出來 ---------- */
function curtain(t){cover?.remove();cover=document.createElement('div');cover.id='yhCover';cover.innerHTML='<span></span><i></i>';cover.firstChild.textContent=t;document.body.append(cover)}
function uncover(){const c=cover;if(!c)return;cover=null;c.classList.add('off');setTimeout(()=>c.remove(),900)}
function place(){const b=document.getElementById("mmBox")?.getBoundingClientRect();if(b&&b.height)document.body.style.setProperty("--yhTop",Math.round(b.bottom+8)+"px")}addEventListener("resize",()=>{if(on)setTimeout(place,300)});function region(k){if(k)place();E.RGX.k=k;window.MZ_REGION=k||undefined;document.body.classList.toggle('inYunhu',!!k)}
let keepFar=0;
function activate(){if(!on){on=true;hook();keepFar=camera.far;camera.far=900;camera.updateProjectionMatrix();lights(true);if(E.MAPX.gw)E.MAPX.gw.visible=false;region('cloudlake')}
 V.dist=id==='shuge'?3.2:4.6;setTimeout(()=>{if(on)E.peers()},0)}
async function go(entryCover){
 if(busy||on)return false;
 busy=true;err=null;
 try{
  // 沿用小鎮已顯示的遮罩，避免交接時露出上一張地圖。
  if(entryCover)cover=entryCover;else curtain('正在前往雲湖…');
  E.stand();if(!loading){storyIn();await Promise.race([Promise.resolve(window.MZ_BODY?.save()).catch(()=>{}),new Promise(r=>setTimeout(r,2600))])}window.MZ_HUSH=1;/* 幕已經遮住了，小鎮先不用畫 */try{await load()}finally{window.MZ_HUSH=0}await EM.enter('cloudlake');if(!on||err)throw err||Error('雲湖沒有打開');let n=5,q=0;const m=window.MZ_MEM35,t0=Date.now();/* 材質在背景準備，都好了（最多等 15 秒）才掀幕，不會看到東西一件一件跑出來 */await new Promise(r=>{const f=()=>{if(--n>0)return requestAnimationFrame(f);if(!m?.on||!m.spread||Date.now()-t0>15000)return r();q=m.skip?0:q+1;q>3?r():requestAnimationFrame(f)};requestAnimationFrame(f)});return true}catch(e){console.warn('雲湖',e);if(on)leave();else E.toast('雲湖暫時打不開，等一下再試一次',3600);return false}finally{busy=false;uncover()}}
function openBook(){
 const st=window.LakeStory;
 if(!on||busy||!EM?.ready()||!st?.canBook||document.querySelector('#yhMap,#yw .ov:not([hidden])'))return false;
 if(!st.openBook())return false;
 hold(true);
 return true;
}
function leave(){if(!on)return;if(document.querySelector('#lkBook:not([hidden])'))window.LakeStory?.closeBook();window.MZ_YHBUSY=window.MZ_YHTALK=false;tag(false);fk=0;resetTalk();try{catches();storyOut(1)}catch(e){}const [x,z,yaw]=E.land();hold(false);window.LakeSound?.zone(null);on=false;region(null);lights(false);camera.far=keepFar;camera.updateProjectionMatrix();if(E.MAPX.gw)E.MAPX.gw.visible=true;zone=lsc=id=null;const p=me();p.pos.set(x,z);p.target.set(x,z);p.path=[];p.gy=0;const y=E.home(x,z);p.root.position.set(x,y,z);E.focus.set(x,y+1,z);V.yaw=yaw;V.pitch=.3;V.dist=4.6;camera.position.set(x+sin(yaw)*4.4,y+2.4,z+cos(yaw)*4.4);camera.lookAt(E.focus);camera.updateMatrixWorld(true);p.rotY=p.faceGoal=yaw;try{EM.leave()}catch(e){console.warn(e)}E.peers();E.refresh()}
/* ---------- 小遊戲用第一人稱，玩完跳回看得到自己（主委 12/30 00:01） ---------- */
let fk=0,fT=0;const fe=new T.Euler(0,0,0,'YXZ'),fq=new T.Quaternion(),fp=new T.Vector3();const PICT=new Set(['taiye','qianli','bian','zhulin']);
function eyes(){const H=window.LakeStory?.H,b=document.body.classList;if(!H)return false;if(PICT.has(id))return true;if(H.film||b.contains('lktalk')&&!H.cam)return false;
 return !!(H.cam||H.view||H.brush||H.quarry||H.nojump||b.contains('lkaim')||b.contains('lkpaint')||(window.YunhuWild?.fpT||0)>performance.now())}
let tagOff=false;function tag(h){const l=me().label;if(l&&h)l.visible=false;else if(l&&tagOff)l.visible=true;tagOff=h}
function fpView(){const now=performance.now(),dt=min(.1,(now-fT)/1000);fT=now;const w=eyes();fk=PICT.has(id)?1:max(0,min(1,fk+(w?3.4:-2.6)*dt));if(!fk)return 0;const e=fk*fk*(3-2*fk),p=me();fp.set(p.pos.x,ground(p.pos.x,p.pos.y)+1.55,p.pos.y);fe.set((.22-V.pitch)/.8,V.yaw,0);fq.setFromEuler(fe);camera.position.lerp(fp,e);camera.quaternion.slerp(fq,e);
 const a=innerWidth/innerHeight,f=PICT.has(id)?min(96,max(63,Math.atan(.5/a)*360/PI)):63;camera.fov+=(f-camera.fov)*e;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return e}
/* ---------- 說話的鏡頭：站在自己斜後方，兩個人都在對話框上面 ---------- */
let tk=0,tkT=0,tkCast=null,tkAspect=0,tkFov=0;
const tp=new T.Vector3(),tq=new T.Quaternion(),ta=new T.Vector3(),tl=new T.Vector3(),tm4=new T.Matrix4();
function resetTalk(){tk=tkT=0;tkCast=null}
function frameTalk(p,group){
 // 從玩家目前這一側取景，找一個臉不會互相擋住的小角度。只在開口或轉動螢幕時取景。
 const {sin,cos,abs}=Math,px=p.pos.x,pz=p.pos.y,gy=ground(px,pz);
 const actors=[{x:px,z:pz,y:gy,h:1.7}];
 for(const n of group){
  if(!n||n.gone||n.G?.visible===false||!Number.isFinite(n.x+n.z))continue;
  const x=ox+n.x,z=n.z,d=hypot(x-px,z-pz);
  if(d<.25||d>7)continue;
  actors.push({x,z,y:n.y??ground(x,z),h:n.G?.userData?.body?.userData?.h||1.65});
 }
 if(actors.length===1)return false;
 const mid=k=>(min(...actors.map(a=>a[k]))+max(...actors.map(a=>a[k])))*.5;
 const x=mid('x'),z=mid('z'),y=mid('y')+.56,base=Math.atan2(camera.position.x-px,camera.position.z-pz);
 const v=Math.tan(camera.fov*PI/360),w=v*max(.32,camera.aspect),pitch=.34,cp=cos(pitch),sp=sin(pitch);
 let best=-Infinity;
 for(const offset of [0,.18,-.18,.36,-.36,.52,-.52]){
  const u=sin(base+offset),r=cos(base+offset);
  let reach=2.65,gap=1;
  const sides=[];
  for(const a of actors){
   const dx=a.x-x,dz=a.z-z,side=dx*r-dz*u,depth=dx*u+dz*r;
   for(const b of sides)gap=min(gap,abs(side-b));
   sides.push(side);
   // 保留頭飾、對話框及直式畫面的左右邊界。
   for(const h of [a.y-y,a.y+a.h+.18-y]){
    const near=depth*cp+h*sp,high=h*cp-depth*sp;
    reach=max(reach,near+max((abs(side)+.45)/(.9*w),high/(.87*v),-high/(.61*v)));
   }
  }
  const cx=x+u*reach*cp,cz=z+r*reach*cp,cy=y+sp*reach;
  const lift=max(0,ground(cx,cz)+1.1-cy);
  const score=gap-abs(offset)*.61-reach*.075-lift-(!open(cx,cz)?8:0);
  if(score>best){best=score;ta.set(cx,cy+lift,cz)}
 }
 tl.set(x,y,z);
 p.rotY=p.faceGoal=Math.atan2(actors[1].x-px,actors[1].z-pz);
 return true;
}
function talkView(){
 const H=window.LakeStory?.H,now=performance.now(),dt=tkT?min(.08,(now-tkT)/1000):0;tkT=now;
 if(!H||H.cam||H.view||H.film||PICT.has(id)){resetTalk();return false}
 const p=me(),talk=document.body.classList.contains('lktalk');
 const pair=talk&&id==='cloudlake'&&H.pair;
 const group=talk&&(pair||H.talkCast);
 if(group?.length&&(group!==tkCast||camera.aspect!==tkAspect||camera.fov!==tkFov)){
  let ready=true;
  if(pair){
   // 橋上保留梅花仙和小盞的雙人鏡頭。
   const [a,b]=pair,x=ox+(a.x+b.x)/2,z=(a.z+b.z)/2,h=max(ground(ox+a.x,a.z),ground(ox+b.x,b.z));
   const len=max(.1,hypot(b.x-a.x,b.z-a.z)),ratio=max(.32,camera.aspect);
   const dist=max(2.55,(len+1.04)/max(.38,2*ratio*Math.tan(camera.fov*PI/360)));
   ta.set(x+.81*dist,h+1.4+dist*.2,z+.59*dist);tl.set(x,h+.35,z);
   p.rotY=p.faceGoal=Math.atan2(x-p.pos.x,z-p.pos.y);
  }else ready=frameTalk(p,group);
  if(ready){
   tkCast=group;tkAspect=camera.aspect;tkFov=camera.fov;
   tm4.lookAt(ta,tl,UP);
   if(!tk){tp.copy(ta);tq.setFromRotationMatrix(tm4)}
  }
 }
 // 換行、旁白、選項沿用同一鏡位。前後兩段對話無縫銜接時也從上一鏡平滑移動。
 const active=!!(talk&&tkCast===group&&group?.length);
 tk=max(0,min(1,tk+(active?1:-1)*dt*2.65));
 if(!tk){if(!active)tkCast=null;return false}
 if(active){
  const k=1-Math.exp(-dt*7);
  tp.lerp(ta,k);tq.slerp(talkQ.setFromRotationMatrix(tm4),k);
 }
 const e=tk*tk*(3-2*tk);
 camera.position.lerp(tp,e);camera.quaternion.slerp(tq,e);camera.updateMatrixWorld(true);
 return true
}
const talkQ=new T.Quaternion();
/* ---------- 畫面：先雲湖，再把人疊上去 ---------- */
const c0=new T.Vector3(),q0=new T.Quaternion();
let hooked=false;function hook(){if(hooked)return;hooked=true;const P0=renderer.render;let inside=0,last=0;
 renderer.render=function(s,c){if(!on||inside||s!==scene||c!==camera||!lsc)return P0.call(this,s,c);inside=1;const M=E.MAPX,sky=E.sky(),W=window.MZ_MEM35||{};
  const k={sv:sky?.visible,bg:scene.background,fog:scene.fog,ac:this.autoClear,tm:this.toneMapping,se:this.shadowMap.enabled,st:this.shadowMap.type,au:this.shadowMap.autoUpdate,z:M.zone,gv:M.gw&&M.gw.visible};let tw=false,fe1=0,fv0=camera.fov;const mr=me().root,mv=mr.visible;
  try{const gy=ground(camera.position.x,camera.position.z)+.35;if(camera.position.y<gy){camera.position.y=gy;camera.updateMatrixWorld(true)}
   c0.copy(camera.position);q0.copy(camera.quaternion);fv0=camera.fov;fe1=fpView();tag(fe1>.5);tw=talkView()||fe1>0;
   W.cfg='y';this.toneMapping=T.NoToneMapping;this.shadowMap.enabled=true;this.shadowMap.type=T.PCFSoftShadowMap;this.shadowMap.autoUpdate=false;
   try{EM.animate(performance.now())}catch(e){if(!err){err=e;console.error('雲湖畫面',e)}}
   this.toneMapping=k.tm;this.shadowMap.enabled=k.se;this.shadowMap.type=k.st;this.shadowMap.autoUpdate=k.au;
   document.body.classList.toggle('yhCine',!!EM.cine);if(EM.cine||!on||!lsc)return;
   lightSync();if(sky)sky.visible=false;W.cfg='Y';scene.background=null;scene.fog=lsc.fog;this.autoClear=false;M.zone=null;if(M.gw)M.gw.visible=false;if(fe1>.5)mr.visible=false;return P0.call(this,s,c)
  }finally{mr.visible=mv;if(tw){if(camera.fov!==fv0){camera.fov=fv0;camera.updateProjectionMatrix()}camera.position.copy(c0);camera.quaternion.copy(q0);camera.updateMatrixWorld(true)}W.cfg='w';if(sky)sky.visible=k.sv;scene.background=k.bg;scene.fog=k.fog;this.autoClear=k.ac;this.toneMapping=k.tm;this.shadowMap.enabled=k.se;this.shadowMap.type=k.st;this.shadowMap.autoUpdate=k.au;M.zone=k.z;if(M.gw)M.gw.visible=on?k.gv:true;inside=0}}}
/* ---------- 地圖完成（主委 1/2）：大任務和 12 個小任務全部做完、獎勵卡也收起來了，播一次特效，再送雲朵坐騎。看過就記在背包裡 ---------- */
let fin=false,finN=0;
const clearStage=()=>on&&id==='cloudlake'&&!busy&&!held&&!document.hidden&&!!EM?.ready()&&!!window.LakeStory?.canBook&&!document.querySelector('#sheet.open,#paper.open,#lkPic,#yhMap,#yw .ov:not([hidden]),#yhCover:not(.off)');
async function finish(preview){
 if(fin||!clearStage())return false;
 fin=true;
 try{
  const m=await import('/three-maps/finish.js?v=1');
  if(!clearStage())return false;
  /* 先發再播：播到一半關掉網頁，東西也已經在背包裡 */
  const fresh=E.cloudGive();if(!fresh&&!preview)return false;
  const p=me(),s=lsc;
  await m.show({T,sc:s,x:p.pos.x-ox,z:p.pos.y,y:ground(p.pos.x,p.pos.y),note:'獲得坐騎「雲朵」',alive:()=>on&&lsc===s});
  if(clearStage())E.cloudCard();
  return true;
 }catch(e){console.warn('雲湖完成',e);return false}finally{fin=false}
}
/* 等「小任務完成」那行字收掉再播 */setInterval(()=>{try{const ok=on&&!fin&&!E.noSave()&&window.LakeStory?.finished&&!E.LF()?.yhFin&&clearStage();finN=ok?finN+1:0;if(finN>3){finN=0;finish()}}catch(e){}},1200);
/* ---------- 出塔、回畫閣（舊的網頁上面那排有，接進小鎮以後要自己畫）；玩小遊戲的時候把小鎮的按鈕收起來，不要跟「先離開」疊在一起 ---------- */
let outB=null,leaving=false;
function exitReady(){
 const b=document.body.classList;
 return !!(on&&id&&id!=='cloudlake'&&!busy&&!leaving&&EM?.ready()&&!b.contains('lktalk')&&!b.contains('hopping')
   &&!window.LakeStory?.H?.film&&!document.querySelector('#lkGame:not([hidden]),#lkBrush:not([hidden]),#lkBook:not([hidden]),#lkPic,#yhMap,#sheet.open'));
}
async function exitGallery(){
 if(!exitReady())return false;
 leaving=true;
 if(outB)outB.hidden=true;
 try{
  // 直接使用遊戲換圖，不依賴藏在舊操作列裡的按鈕。
  if(id==='shuge')await EM.enter('cloudlake',{tower:true});
  else await EM.enter('shuge');
  return true;
 }finally{leaving=false;outlet()}
}
function outlet(){
 const b=document.body.classList;
 b.toggle('yhPlay',on&&!!(document.querySelector('#lkBrush:not([hidden]),#lkGame:not([hidden])')||window.LakeStory?.H?.film));
 if(!exitReady()){if(outB)outB.hidden=true;return}
 if(!outB){
  outB=document.createElement('button');outB.id='yhOut';outB.type='button';
  outB.onclick=exitGallery;
 }
 if(!outB.isConnected)document.body.append(outB);
 const label=id==='shuge'?'出塔':'回畫閣';
 if(outB.textContent!==label)outB.textContent=label;
 // 手邊已經有同一個按鈕時，上面這顆就先收起來，不要兩顆一樣的。
 const near=document.querySelector('#lkAct');
 outB.hidden=!!near?.children&&[...near.children].some(b=>b.textContent===label);
}
setInterval(outlet,150);
/* ---------- 小地圖、大地圖：從能走的地方畫出來 ---------- */
const MP={};
function chart(){if(!zone||!EM?.walk)return null;let m=MP[id];if(m)return m;const [w,e,n,s]=zone.bounds,st=max(.6,Math.sqrt((e-w)*(s-n)/40000)),W=Math.ceil((e-w)/st),H=Math.ceil((s-n)/st),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const g=cv.getContext('2d'),im=g.createImageData(W,H),z0=zone,i0=id;m=MP[id]={cv,w,n,st,W,H,ok:false};let r=0;
 (function go(){if(zone!==z0){if(r<H)delete MP[i0];return}const t=performance.now();while(r<H&&performance.now()-t<5){for(let c=0;c<W;c++){const x=w+(c+.5)*st,z=n+(r+.5)*st,k=(r*W+c)*4;let ok=false;try{ok=EM.walk(x,z)}catch(e){}const q=ok?[222,204,158]:[47,92,92];im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=255}r++}g.putImageData(im,0,0);if(r<H)setTimeout(go,30);else m.ok=true})();return m}
function names(g,X,Y,f,pad){g.font='900 '+f+'px "LXGW WenKai TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=f*.3;g.strokeStyle='rgba(26,15,9,.9)';g.fillStyle='#fff1c8';const put=[];
 for(const o of zone.landmarks||[]){if(!o.name)continue;const [a,b]=o.marker||[o.x,o.z],nm=o.name.split('・')[0],x=X(a),y=Y(b),hw=nm.length*f*.5;if(pad&&!pad(x,y,hw))continue;if(put.some(q=>abs(q[0]-x)<q[2]+hw&&abs(q[1]-y)<f*1.15))continue;put.push([x,y,hw]);g.strokeText(nm,x,y);g.fillText(nm,x,y)}}
function mini(g,w,h,arrow){g.fillStyle='#2f5c5c';g.fillRect(0,0,w,h);const m=chart();if(!m)return;const p=me(),k=w/52,X=x=>w/2+(x-(p.pos.x-ox))*k,Y=z=>h/2+(z-p.pos.y)*k;g.imageSmoothingEnabled=true;g.drawImage(m.cv,X(m.w),Y(m.n),m.W*m.st*k,m.H*m.st*k);names(g,X,Y,w/9.5,(x,y,hw)=>y<h*.8&&!(y<h*.24&&x+hw>w*.42));arrow(g,w/2,h/2,PI-p.rotY,w/15,'#ffe14a')}
let big=null;function atlas(arrow){big?.remove();const m=chart();if(!m)return;const o=big=document.createElement('div');o.id='yhMap';o.innerHTML='<div class="hd"><b></b><button type="button">關閉</button></div><canvas></canvas>';o.querySelector('b').textContent=(id==='cloudlake'?'雲湖':zone.title||'畫中')+'・點一下就走過去';document.body.append(o);
 const c=o.querySelector('canvas'),g=c.getContext('2d');let S=1,ax=0,ay=0;const draw=()=>{if(big!==o||!zone)return o.remove();const r=c.getBoundingClientRect(),d=min(2,devicePixelRatio||1);if(c.width!==Math.round(r.width*d)){c.width=Math.round(r.width*d);c.height=Math.round(r.height*d)}S=min(c.width/(m.W*m.st),c.height/(m.H*m.st));ax=(c.width-m.W*m.st*S)/2;ay=(c.height-m.H*m.st*S)/2;g.fillStyle='#1c3b3c';g.fillRect(0,0,c.width,c.height);g.drawImage(m.cv,ax,ay,m.W*m.st*S,m.H*m.st*S);const X=x=>ax+(x-m.w)*S,Y=z=>ay+(z-m.n)*S;names(g,X,Y,15*d);const p=me();arrow(g,X(p.pos.x-ox),Y(p.pos.y),PI-p.rotY,9*d,'#ffe14a');setTimeout(draw,300)};draw();
 const end=()=>{o.remove();if(big===o)big=null};o.querySelector('button').onclick=end;c.onclick=e=>{const r=c.getBoundingClientRect(),q=c.width/r.width,x=((e.clientX-r.left)*q-ax)/S+m.w,z=((e.clientY-r.top)*q-ay)/S+m.n;for(let a=0;a<49;a++){const R=a?1+Math.floor((a-1)/12)*1.2:0,u=x+cos(a)*R,v=z+sin(a)*R;if(EM.walk(u,v)){end();E.walkTo(u+ox,v);return}}E.toast('那裡走不過去',1500)}}
return {mini,atlas,openBook,exitGallery,partGrass:(x,z,m)=>zone?.partGrass?.(x-ox,z,m),digSoil:(x,z)=>zone?.digSoil?.(x-ox,z),get on(){return on},get id(){return id},get ox(){return ox},get err(){return err},IDS,ground,walk,way:(x,z)=>!!(zone&&EM&&EM.walk(x-ox,z)),/* 別人能不能走：不看自己站在哪 */water,float,finish,go,leave,load,get EM(){return EM},
 bounds:()=>zone?zone.bounds:[-90,90,-90,90],
 /* 在屋子裡（畫閣）鏡頭不要穿過牆 */open,slopeCamera,
 area:x=>x>=5600&&x<11600?2+Math.round((x-6000)/1000):0}
};
