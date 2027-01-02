'use strict';
(() => {
/* 寄住在小鎮裡（主委 12/29 22:20「介面請還原成我本來遊戲的介面」）：window.YUNHU_EMBED 由 host.js 準備。
   人物、走路、鏡頭、連線都用小鎮的，這裡只管場景、換地圖、過場；單獨開這一頁時 EM 是空的，跟以前一樣 */
const EM=window.YUNHU_EMBED||null;
const T=THREE,$=s=>EM&&EM.root.querySelector(s)||document.querySelector(s),stage=$('#stage'),atlas=$('#atlas'),cards=$('#cards'),controls=$('#controls'),status=$('#status');
const available=window.zoneManifest||[];
let renderer,camera,scene,zone,zoneId,entry,controlsBound=false,txn=0,pressed=new Set(),x=0,z=0,elev=0,yaw=0,pitch=0,jx=0,jy=0,prev=0,frame=0,noticeTimer,entering=false,shadowFrame=0,forestNight=false,forestReturn=null, contextPaused=false, speedIndex=1, flying=false, flyHeight=0, verticalTouch=0;
const gears=[.5,1,2,4,8];
const maxDpr=()=>Math.min(1.22,window.devicePixelRatio||1);
let renderDpr=1,frameMean=16.7,qualityCount=0,qualityAt=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Read the loaded game bundle, never the user-supplied bookmark query.
const build=Number(new URLSearchParams(document.currentScript?.src?.split('?')[1]||'').get('v'));
const versionQuery='?v='+build;
if(build>0&&!EM){
 for(const id of ['#gameVersion','#menuVersion'])$(id).textContent='v'+build;
 const join=$('#atlas .join');
 if(join)join.href='./'+versionQuery+'&zone=moon&spot=rock';
 // Check on return to the tab as well as initial load. Never interrupt play.
 let checked=-Infinity,checking=false;
 async function checkBuild(){
  if(document.hidden||checking||performance.now()-checked<30000)return;
  checking=true;checked=performance.now();
  try{
   const response=await fetch('./index.html',{cache:'no-store',mode:'same-origin'});
   if(!response.ok)return;
   const newer=Number((await response.text()).match(/src="walker\.js\?v=(\d+)"/)?.[1]);
   if(!Number.isSafeInteger(newer)||newer<=build)return;
   for(const id of ['#gameVersion','#menuVersion']){
    const a=document.createElement('a');
    a.textContent='更新至 v'+newer;
    a.className='refreshGame';
    const point=()=>{
     const params=new URLSearchParams(location.search);
     if(zoneId&&zoneId!==params.get('zone')){
      params.set('zone',zoneId);params.delete('spot');
     }
     params.set('v',String(newer));a.href='./?'+params;
    };
    point();a.addEventListener('click',point);
    $(id).replaceChildren('v'+build+' · ',a);
   }
   $('#gameLabel').textContent='地圖試走 ';
  }catch{/* Leave the running version visible while offline. */}
  finally{checking=false}
 }
 window.addEventListener('pageshow',checkBuild);
 document.addEventListener('visibilitychange',checkBuild);
}

const pool=new Map();
const query=new URLSearchParams(EM?'zone=cloudlake':location.search);
const united=query.get('world')==='1'||['greenhouse','eastroad','mazu42','mazulamp','mazutablet','mazuback','mazuwalk','westroad','rearview','salon','backyard','stairs','aisle','beacon','xmas','roof','town','lawn','temple','main','side','bridge','tower','lobby','gate','store','ice','tea','beach','cafe','inn','zen','suite','shops','innfront','zenbridge','cvs','claw','cloth','sakura','bath'].includes(query.get('spot'));
let townReady;
const scrolls58=[
 {id:'shuge',title:'霽月琉璃塔・畫閣',script:'scrolls.js'},
 {id:'taiye',title:'太液荷風',script:'scrolls.js',action:'泛舟入畫'},
 {id:'qianli',title:'千里江山圖',script:'scrolls.js',action:'踏上長橋'},
 {id:'bian',title:'清明上河圖',script:'scrolls.js',action:'走入汴京'},
 {id:'zhulin',title:'竹林雅聚',script:'zhulin.js',action:'走進竹林'}];
const gallery58=$('#gallery58'),bar58=$('#bar58'),book58=$('#book58');
let viewing58=false,yaw58=0,tilt58=0,boat58=0,auto58=0,pan58=0;
/* 直式手機看橫幅的畫：放大，像攤開手卷一樣慢慢移過去 */
const PAN58={bian:1.1,qianli:-.75};
function size58(){const a=innerWidth/innerHeight,b=zone.ratio,h=Math.min(.95,Math.max(.48,1-146/innerHeight),.955*a/b),wide=a<.8&&b>1.6;return {h:wide?Math.min(.52,Math.max(.48,1-146/innerHeight)):h,wide}}
function fit58(){if(EM)return;
 if(!renderer?.domElement?.style)return;
 const st=renderer.domElement.style;
 if(!viewing58){st.clipPath='';return}
 let a=innerWidth/innerHeight,b=zone.ratio,{h}=size58(),w=Math.min(1,h*b/a);
 st.clipPath='inset('+(50-50*h)+'% '+(50-50*w)+'%)';
 document.body.style.setProperty('--scroll58',h);
}
function view58(mode,auto=0){
 viewing58=mode;yaw58=tilt58=0;boat58=0;auto58=mode?auto:0;resetInput();
 if(mode&&zone){const s=size58(),m=s.h*zone.ratio/(innerWidth/innerHeight)-1,e=PAN58[zoneId]||0;pan58=s.wide?{on:true,from:e>0?-m:m,to:Math.max(-m,Math.min(m,e)),lim:m,x:e>0?-m:m,t:0}:{x:0}}
 $('#turn58').hidden=$('#align58').hidden=!!auto;
 if(camera){camera.userData.scroll58=null;camera.updateProjectionMatrix()}
 document.body?.classList?.toggle('book58',mode);fit58();book58.hidden=!mode;
 if(mode){$('#landmarks').hidden=true;$('#status').textContent='';$('#enter58').textContent='走進畫裡';$('#title58').textContent=entry.title}
}
/* 進畫（主委 12/26「像是真的從畫推進去一樣」）
   1 pushIn58：在畫閣裡朝那幅畫走近，畫框退到畫面外，整個畫面只剩那幅畫，這時才載入
   2 flyIn58：新的場景一開始從很遠很遠看，看起來跟牆上那幅畫一模一樣（平的）；鏡頭一路往前，遠近慢慢跑出來，最後落在你站的地方 */
const ZOOM58={taiye:1.36,qianli:1.05,bian:1.06,zhulin:1.06},SPOT58={taiye:-.006,qianli:.19,bian:-.197,zhulin:-.259}/* 你等一下會站的地方，在畫的左邊還右邊 */,GLOW58={taiye:.92,qianli:.94,bian:1.34};
let dolly58=null,fly58=null;const smooth58=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)};
const mist58=document.createElement('div');mist58.id='mist58';document.body.append(mist58);
/* 畫面剛好被畫蓋滿：看得到畫的多高、中心偏左偏右多少（都是跟整幅畫比） */
function cover58(id,ratio){const a=innerWidth/innerHeight,h=1/(ZOOM58[id]*Math.max(1,a/ratio)),lim=Math.max(0,(1-h*a/ratio)/2);return {h,off:Math.max(-lim,Math.min(lim,SPOT58[id]||0))}}
async function pushIn58(v){
 if(entering||dolly58)return;const p=zoneId==='shuge'&&scene.getObjectByName(v.title);
 if(!p?.geometry?.parameters?.width||window.LakeQuick)return enter(v);
 load(v).catch(()=>{});/* 走過去的時候就先下載 */
 const {width:w,height:h}=p.geometry.parameters,c=cover58(v.id,w/h),n=new T.Vector3(0,0,1).applyQuaternion(p.quaternion),r=new T.Vector3(1,0,0).applyQuaternion(p.quaternion);
 resetInput();document.body.classList.add('push58');window.LakeSound?.whoosh?.(1.9,.55);
 try{await new Promise(done=>{dolly58={t:0,T:1.75,p0:camera.position.clone(),q0:camera.quaternion.clone(),p1:p.position.clone().addScaledVector(n,h*c.h/2/Math.tan(camera.fov*Math.PI/360)).addScaledVector(r,c.off*w),q1:p.quaternion.clone(),done}});await enter(v)}finally{dolly58=null;if(!fly58)document.body.classList.remove('push58')}
}
function dollyFrame58(dt){const d=dolly58;d.t=Math.min(1,d.t+dt/d.T);const e=d.t*d.t*(3-2*d.t),q=smooth58(0,.72,d.t);camera.position.lerpVectors(d.p0,d.p1,e*.35+e*e*.65);camera.quaternion.copy(d.q0).slerp(d.q1,q);if(d.t>=1&&d.done){d.done();d.done=null}}
function flyIn58(T_){viewing58=true;auto58=0;pan58={x:0};yaw58=tilt58=0;resetInput();fit58();if(renderer?.domElement?.style)renderer.domElement.style.clipPath='';document.body.classList.add('push58');book58.hidden=true;fly58={t:0,T:T_,wait:.25};window.LakeSound?.whoosh?.(T_,1)}
function flyFrame58(dt,t){
 const f=fly58,a=camera.aspect;if(f.wait>0)f.wait-=dt;else f.t=Math.min(1,f.t+dt/f.T);
 if(f.t>=1){enterPainting58();return false}
 const F=(zone?.bookView?Math.min(96,Math.max(63,Math.atan(.5/a)*360/Math.PI)):63)*Math.PI/180,L=7,dir=q=>new T.Vector3(0,0,-1).applyQuaternion(q);
 setCamera();const q1=camera.quaternion.clone(),Q=camera.position.clone().addScaledVector(dir(q1),L);
 zone.bookView(camera,0,0);const tw=2/camera.projectionMatrix.elements[0],W=zone.ratio>a?tw:tw*zone.ratio/a,c=cover58(zoneId,zone.ratio),q0=camera.quaternion.clone(),r=new T.Vector3(1,0,0).applyQuaternion(q0),o=dir(q0);
 f.spot=Q.clone().sub(camera.position).dot(r)/W;
 const C0=camera.position.clone().addScaledVector(r,c.off*W);C0.addScaledVector(o,Q.clone().sub(C0).dot(o));
 const e=f.t*f.t*f.t*(f.t*(6*f.t-15)+10),g=Math.pow(e,.88),d=Math.exp(Math.log(20000)*(1-g)+Math.log(L)*g),vh=Math.exp(Math.log(W/zone.ratio*c.h)*(1-e)+Math.log(2*L*Math.tan(F/2))*e);
 camera.quaternion.copy(q0).slerp(q1,smooth58(.22,1,f.t));camera.position.copy(C0).lerp(Q,e).addScaledVector(dir(camera.quaternion),-d);
 camera.fov=Math.atan(vh/2/d)*360/Math.PI;camera.near=Math.max(.15,d-240,d*.62*(1-smooth58(.52,.74,f.t)));camera.far=d+900;camera.updateProjectionMatrix();
 /* 牆上看到的亮度跟這裡差一點，接起來才不會閃一下 */{const k=GLOW58[zoneId]||1,b=k+(1-k)*smooth58(.05,.55,f.t);renderer.domElement.style.filter=Math.abs(b-1)<.004?'':'brightness('+b.toFixed(3)+')'}
 /* 牆上那幅畫的顏色慢慢退掉，換成畫裡真的山和房子；換過去的那一下有一陣薄霧 */const s=1-smooth58(.34,.80,f.t);camera.userData.scroll58=f.t<.84?{strength:Math.max(.0011,s)}:null;mist58.style.opacity=(.26*smooth58(.60,.82,f.t)*(1-smooth58(.86,1,f.t))).toFixed(3);
 zone.update(t/1000,dt,camera,renderer);renderer.render(scene,camera);return true
}
function enterPainting58(){if(viewing58){if(fly58){fly58=null;renderer.domElement.style.filter='';document.body.classList.remove('push58');mist58.style.opacity=0;camera.near=.15;camera.far=Math.max(420,window.innerWidth*.39);view58(false);resize();setCamera()}else view58(false);if(!EM&&zoneId==='taiye'&&z>22)boat58=2.55;/* 連上小鎮後由角色駕船，避免每幀重設自動前進 */focusGame()}}
function tower58(){if(viewing58)view58(false);enter(scrolls58[0])}
$('#enter58').onclick=enterPainting58;$('#close58').onclick=$('#back58').onclick=tower58;
$('#align58').onclick=()=>yaw58=tilt58=0;
$('#turn58').onclick=()=>{yaw58=zoneId==='qianli'?.178:zoneId==='bian'?.165:.19;tilt58=zoneId==='qianli'?-.028:zoneId==='bian'?.083:.07};
$('#view58').onclick=()=>view58(true);
$('#leave58').onclick=()=>enter(available.find(v=>v.id==='cloudlake'),{tower:true});
$('#gallery58').onclick=()=>{if(Math.hypot(x-2,z+9)<7.4)tower58();else teleport({name:'琉璃塔入口',x:7.9,z:-9,lookAt:[2,-9],pitch:.04})};
for(const [i,v] of scrolls58.slice(1).entries())if($('#choices58').children[i])$('#choices58').children[i].onclick=()=>pushIn58(v);
function artUI58(){
 gallery58.hidden=zoneId!=='cloudlake';bar58.hidden=!zone?.bookView;$('#choices58').hidden=zoneId!=='shuge';
 if(zone?.bookView)flyIn58(window.LakeQuick?.3:3.3);
 else if(zoneId==='shuge')tell('走到一幅畫的前面，就可以走進去。')
}
function nearest59(){
 const a=zone.landmarks.map(o=>Math.hypot(o.x-x,o.z-z));return Math.min(...a)<2.98?a.indexOf(Math.min(...a)):-1
}
function near58(){
 if(zoneId==='cloudlake')gallery58.textContent=Math.hypot(x-2,z+9)<7.4?'進入塔內畫閣':'前往湖心塔';
 if(zoneId==='shuge')Array.from($('#choices58').children).slice(0,4).forEach((b,i)=>b.classList.toggle('near',i===nearest59()))
}
window.addEventListener('keydown',e=>{
 if(!atlas.hidden||!zone||entering||e.repeat)return;
 if(viewing58){if(e.key==='Escape')tower58();else if(['Enter','w','W',' '].includes(e.key))enterPainting58();return}
 /* 任務系統已依互動提示決定 E 的用途，不能再按距離強制進畫閣。 */
 if(e.code==='KeyE'&&!window.LakeHook?.owns?.(zoneId)){
 if(zoneId==='shuge'&&nearest59()>=0)pushIn58(scrolls58[1+nearest59()]);
 if(zoneId==='cloudlake'&&Math.hypot(x-2,z+9)<7.4)tower58()
 }
});

function townScripts(){
 if(!townReady)townReady=Promise.all(['facades','hall','v24/rounded','v24-interior','land','outside','strand','ocean','garden','join'].map(file=>new Promise((ok,no)=>{
  const s=document.createElement('script');s.src='town/'+file+'.js'+versionQuery;s.onload=ok;s.onerror=()=>no(Error(file));document.head.append(s);
 }))).catch(e=>{townReady=null;throw e;});
 return townReady;
}
function tell(s,transient=true){if(EM){if(transient&&s&&!/移速倍率|拖，可以轉頭/.test(s))EM.toast(s);return}clearTimeout(noticeTimer);status.textContent=s;if(transient)noticeTimer=setTimeout(()=>status.textContent='',5200);}
function resetInput(){heldCodes.clear();pressed.clear();jx=jy=0;verticalTouch=0;finger=null;knob.style.transform='';}
function describe(v){$('#zoneTitle').textContent=v?.title||'新地圖試走';}
function openAtlas(){if(viewing58)view58(false);atlas.hidden=false;controls.hidden=true;$('#flightTools').hidden=true;$('#landmarks').hidden=true;resetInput();}
function focusGame(){renderer?.domElement.focus({preventScroll:true});}
function closeAtlas(){atlas.hidden=true;controls.hidden=false;$('#flightTools').hidden=false;focusGame();}
function resize(){
 if(!renderer)return;
 if(viewing58)fit58();camera.aspect=window.innerWidth/window.innerHeight;
 camera.fov=zoneId==='moon'||zone?.bookView?Math.min(96,Math.max(63,Math.atan(.5/camera.aspect)*360/Math.PI)):63;
 camera.updateProjectionMatrix();
 if(EM)return;
 const w=window.innerWidth,h=window.innerHeight,d=renderer.getPixelRatio?.();
 if(d&&renderer.domElement.width===Math.floor(w*d)&&renderer.domElement.height===Math.floor(h*d))return;
 renderer.setSize(w,h);
}
function forestQuality(t,ms){
 if(zoneId!=='forest'||!Number.isFinite(ms)||ms<5||ms>100||maxDpr()<.87)return;
 frameMean+=.075*(ms-frameMean);
 if(t<qualityAt)return;
 const direction=frameMean>34&&renderDpr>.88?-1:frameMean<20&&renderDpr<maxDpr()-.005?1:0;
 if(!direction){qualityCount=0;return;}
 if(++qualityCount<(direction<0?40:145))return;
 const next=Number(clamp(renderDpr+(direction<0?-.12:.08),.84,maxDpr()).toFixed(2));
 if(next!==renderDpr){renderDpr=next;renderer.setPixelRatio(renderDpr);resize();}
 frameMean=16.7;qualityCount=0;qualityAt=t+3400;
}
function makeRenderer(){
 if(renderer)return;
 if(EM){camera=new T.PerspectiveCamera(63,1,.15,900);renderer=EM.renderer;window.addEventListener('resize',resize);resize();return}
 camera=new T.PerspectiveCamera(63,1,.15,Math.max(420,window.innerWidth*.39));
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.setPixelRatio(renderDpr=maxDpr());
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;stage.append(renderer.domElement);resize();
 let look=null;
 const onLook=renderer.domElement;onLook.tabIndex=0;onLook.setAttribute('aria-label','遊戲畫面：WASD 移動，滑鼠拖曳轉向');
 onLook.addEventListener('pointerdown',e=>{focusGame();look=[e.pointerId,e.clientX,e.clientY];onLook.setPointerCapture(e.pointerId)});
 onLook.addEventListener('pointermove',e=>{if(!look||e.pointerId!==look[0])return;
 if(viewing58){auto58=0;$('#turn58').hidden=$('#align58').hidden=false;if(pan58.on){pan58.t=1;pan58.x=clamp(pan58.x+(e.clientX-look[1])/innerWidth*2,-pan58.lim,pan58.lim)}else yaw58=clamp(yaw58-(e.clientX-look[1])*.0018,-.38,.38);tilt58=clamp(tilt58+(e.clientY-look[2])*.0013,-.092,.245);look=[e.pointerId,e.clientX,e.clientY];return}yaw+=(e.clientX-look[1])*.006;pitch=clamp(pitch-(e.clientY-look[2])*.0055,-1.33,1.15);look=[e.pointerId,e.clientX,e.clientY]});
 onLook.addEventListener('lostpointercapture',()=>look=null);
 onLook.addEventListener('webglcontextlost',e=>{e.preventDefault();contextPaused=true;look=null;resetInput();tell('3D 畫面暫停，等待瀏覽器恢復。',false);});
 onLook.addEventListener('webglcontextrestored',()=>{contextPaused=false;prev=0;renderer.shadowMap.needsUpdate=true;zone?.onContextRestored?.();tell('畫面已恢復。');});
 if(!controlsBound){window.addEventListener('resize',resize);controlsBound=true;}
}
function load(v){
 if(window.TianhouZones?.[v.id])return Promise.resolve(window.TianhouZones[v.id]);
 if(pool.has(v.id))return pool.get(v.id);
 const p=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=(EM?EM.base:'')+v.script+versionQuery;s.onload=()=>{const f=window.TianhouZones?.[v.id];if(typeof f!=='function')reject(Error('地圖未登記'));else resolve(f)};s.onerror=()=>reject(Error('地圖檔案載入失敗'));document.head.append(s);});
 pool.set(v.id,p);p.catch(()=>pool.delete(v.id));return p;
}
function release(target){
 if(!target)return;
 const d=new Set();target.traverse(o=>{
 if(o.isInstancedMesh && o.dispose)o.dispose();
 if(o.geometry)d.add(o.geometry);
 for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){d.add(m);for(const v of Object.values(m))if(v?.isTexture)d.add(v)}
 if(o.shadow?.dispose)o.shadow.dispose();
 });for(const item of d)item.dispose();
}
function setSpawn(){boat58=0;zone.selectFloor?.();
 beginSample();flying=false;flyHeight=0;syncFly();[x,z]=zone.spawn;const [tx,tz]=zone.lookAt||[x,z-1];yaw=Math.atan2(tx-x,z-tz);pitch=zone.pitch||0;elev=zone.ground(x,z);if(EM)EM.push(x,z,yaw,pitch);setCamera();
}
/* 雲湖和畫裡：碰到樹幹、石頭，自動沿著邊邊滑過去，不會卡住（主委 12/26）。side 記住剛剛往哪邊滑，才不會左右抖 */
const SLIDE=new Set(['cloudlake','shuge','taiye','qianli','bian','zhulin']);let side57=1;
function glide(a,b){if(!a&&!b)return;if(allowed(x+a,z+b)){x+=a;z+=b;return}for(const q of [.3,.6,.9,1.2,1.45])for(const s of [side57,-side57]){const c=Math.cos(q*s),d=Math.sin(q*s),k=Math.max(.35,Math.cos(q)),u=(a*c-b*d)*k,v=(a*d+b*c)*k;if(allowed(x+u,z+v)){x+=u;z+=v;side57=s;return}}}
function setCamera(){if(EM){EM.camera(camera);return}camera.position.set(x,elev+1.55+(flying?flyHeight:0),z);camera.rotation.set(pitch,-yaw,0,'YXZ');}
function inBounds(a,b){
 const [l,r,n,s]=zone.bounds;return Number.isFinite(a)&&Number.isFinite(b)&&(!zone.insideBounds||zone.insideBounds(a,b))&&a>=l+.25&&a<=r-.25&&b>=n+.25&&b<=s-.25;
}
function walkSurface(a,b){
 return inBounds(a,b)&&!zone.collides?.(a,b)&&(!zone.walkable||zone.walkable(a,b))&&Number.isFinite(zone.ground(a,b));
}
function allowed(a,b){return flying?inBounds(a,b):walkSurface(a,b)&&!zone.body?.(a,b,x,z)&&Math.abs(zone.ground(a,b)-zone.ground(x,z))<.79;}
function closestWalk(a,b,limit=16){
 if(walkSurface(a,b))return [a,b];
 for(let r=.45;r<=limit;r+=.45){let n=Math.ceil(13+r*1.7);
  for(let i=0;i<n;i++){const th=i*Math.PI*2/n,p=a+r*Math.cos(th),q=b+r*Math.sin(th);if(walkSurface(p,q))return [p,q];}
 }
 return null;
}
function syncFly(){
 const b=$('#fly');b.textContent=flying?'降落':'飛行';b.setAttribute('aria-pressed',String(flying));$('#flightButtons').hidden=!flying;
}
function teleport(loc){boat58=0;
 zone.selectFloor?.(loc);const [landingX,landingZ]=zoneId==='moon'&&loc.access?loc.access:[loc.x,loc.z];
 const dest=closestWalk(landingX,landingZ);
 if(!dest){tell('景點附近沒有安全落點。');return;}
 beginSample();[x,z]=dest;flying=!!loc.flight||loc.spot==="roof"||loc.spot==="ivy";flyHeight=loc.flight||(loc.spot==="ivy"?15:flying?13.4:0);elev=zone.ground(x,z);syncFly();resetInput();
 const [tx,tz]=loc.lookAt??zone.lookAt??[x,z-1];
 if(Math.hypot(tx-x,tz-z)>.2){yaw=Math.atan2(tx-x,z-tz);pitch=loc.pitch??zone.pitch??0;}
 if(EM)EM.push(x,z,yaw,pitch);setCamera();renderer.shadowMap.needsUpdate=true;$('#landmarks').hidden=true;
 tell('已到：'+loc.name+(Math.hypot(x-landingX,z-landingZ)>.5?'附近':''));
}
function toggleFly(){if(viewing58)return;
 if(!zone||!atlas.hidden)return;
 if(flying){
  const dest=closestWalk(x,z,6);
  if(!dest){tell('此處無法降落，先飛到步道上方。');return;}
  [x,z]=dest;elev=zone.ground(x,z);flyHeight=0;flying=false;
 }else{zone.selectFloor?.();flying=true;flyHeight=3.2;}
 verticalTouch=0;syncFly();setCamera();
}
function altitudeTap(dir){if(!flying)return;flyHeight=clamp(flyHeight+dir*3.2,1.6,90);setCamera();}
$('#moveSpeed').onclick=()=>{speedIndex=(speedIndex+1)%gears.length;$('#moveSpeed').textContent='移速 '+gears[speedIndex]+'×';};
$('#fly').onclick=toggleFly;$('#rise').onclick=()=>altitudeTap(1);$('#sink').onclick=()=>altitudeTap(-1);
const k=s=>pressed.has(s)?1:0;
// Opt-in browser QA. Keep the counters across the reflection, shadow and main passes.
const profileForest=new URLSearchParams(location.search).get('perf')==='1';
let metrics=[];
const readout=$('#perfReadout');
function beginSample(){
 metrics=[];
 readout.hidden=!(profileForest&&zoneId==='forest');
 if(!readout.hidden)readout.textContent='正在量測畫面流暢度…';
}
function animate(t){
 if(!EM)frame=requestAnimationFrame(animate);
 const ms=t-(prev||t), dt=Math.min(.055,ms/1000);prev=t;
 if(!zone||!atlas.hidden||contextPaused||document.hidden)return;
 if(EM){EM.cine=true;[x,z,yaw,pitch]=EM.pull();if(!(window.LakeHook?.paused)&&!viewing58)EM.cine=false}
 if(viewing58&&!zone.bookView){fly58=null;viewing58=false;document.body.classList.remove('push58','book58');renderer.domElement.style.filter='';mist58.style.opacity=0;resize()}/* 跳任務的時候還在飛進畫裡 */
 if(viewing58){
  if(fly58){flyFrame58(dt,t);return}
  const saved=zone.ratio,fit=size58().h;if(auto58>0){auto58-=dt;if(auto58<=0){enterPainting58();return}}
  if(pan58.on&&pan58.t<1){pan58.t=Math.min(1,pan58.t+dt/2.9);const q=pan58.t;pan58.x=pan58.from+(pan58.to-pan58.from)*q*q*(3-2*q)}
  zone.bookView(camera,yaw58,tilt58);
  camera.projectionMatrix.elements[0]*=fit*Math.max(1,saved/camera.aspect);
  camera.projectionMatrix.elements[5]*=fit*Math.max(1,saved/camera.aspect);
  camera.projectionMatrix.elements[12]+=pan58.x||0;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  zone.update(t/1000,dt,camera,renderer);renderer.render(scene,camera);return
 }
 if(window.LakeHook?.paused)return; // 小遊戲蓋滿畫面時不重畫場景
 near58();
 if(boat58>0){if(pressed.size||jx||jy||flying)boat58=0;else{boat58-=dt;const p=z-dt*2.06*Math.sin(Math.PI*Math.max(0,boat58)/2.55);if(allowed(x,p))z=p}}
 forestQuality(t,ms);
 const LH=window.LakeHook,hold=LH?.lock||!!dolly58,a=hold?0:jx+k('d')-k('a'),b=hold?0:jy+k('w')-k('s');
 const speed=dt*(window.LakeHook?.slow||1)*(flying?1:window.LakeHook?.fast||1)*(flying?6.1:pressed.has('shift')?8.25:4.3)*gears[speedIndex]/Math.max(1,Math.hypot(a,b));
 const dx=(a*Math.cos(yaw)+b*Math.sin(yaw))*speed,dz=(a*Math.sin(yaw)-b*Math.cos(yaw))*speed;
 const sub=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19));
 for(let i=0;i<sub;i++){if(SLIDE.has(zoneId)&&!flying)glide(dx/sub,dz/sub);else{if(allowed(x+dx/sub,z))x+=dx/sub;if(allowed(x,z+dz/sub))z+=dz/sub}if(!flying)zone.onStep?.(x,z);}
 if(flying){const v=k(' ')-k('c')+verticalTouch;flyHeight=clamp(flyHeight+v*dt*7*gears[speedIndex],1.6,90);}
 elev+=(zone.ground(x,z)-elev)*Math.min(1,dt*16);setCamera();if(EM)EM.before(camera,!!(LH?.cam||LH?.view||dolly58),hold);LH?.frame?.(t/1000,dt);if(dolly58)dollyFrame58(dt);if(EM)EM.cine=EM.after(camera)||!!window.LakeStory?.H?.film;
 if(zoneId!=='moon'&&shadowFrame++%4===0)renderer.shadowMap.needsUpdate=true;
 $('#portal').hidden=!(zone.portal&&forestNight&&Math.hypot(x-zone.portal.x,z-zone.portal.z)<4.5&&available.some(v=>v.id===zone.portal.target));
 if(profileForest&&zoneId==='forest'){
  const info=renderer.info,auto=info.autoReset;
  info.autoReset=false;info.reset();
  try{
   zone.update(t/1000,dt,camera,renderer);
   const reflected=info.render.triangles;
   renderer.render(scene,camera);
   if(ms>0)metrics.push([ms,info.render.calls,info.render.triangles,reflected,renderDpr]);
   if(metrics.length===120){
    const mean=k=>Math.round(metrics.reduce((a,v)=>a+v[k],0)/metrics.length*100)/100;
    const p95=metrics.map(v=>v[0]).sort((a,b)=>a-b)[113];
    const ratios=metrics.map(v=>v[4]),lo=Math.min(...ratios),hi=Math.max(...ratios);
    readout.textContent=Math.round(1000/mean(0))+' FPS · P95 '+Math.round(p95)+' ms\n解析倍率 '+lo+(hi>lo?'–'+hi:'')+' · '+(mean(2)/1e4).toFixed(1)+' 萬面';
    console.info('北岸森林 120 幀',{frameIntervalMs:mean(0),p95Ms:p95,calls:mean(1),triangles:mean(2),mirrorTriangles:mean(3),dpr:[lo,hi]});
    metrics=[];
   }
  }finally{info.autoReset=auto;}
 }else{zone.update?.(t/1000,dt,camera,renderer);/* 雲湖片尾：同一個現場，先變成水墨再貼到長長的畫上（lakefilm.js） */const LF=window.LakeStory?.H?.film;if(LF)LF(renderer,scene,camera);else renderer.render(scene,camera);}
}
/* 蓋一張地圖要 1～4 秒，以前一口氣蓋完，手機整個停住（1/2 閃退紀錄：出入雲湖和畫卡 2～5 秒）。
   蓋的程式每做 32 毫秒就 if(due())await breath() 讓畫面動一格。切到別的 App 時沒有畫面，用計時器接著蓋 */
{let t=0;const B=window.LakeBreath=()=>new Promise(ok=>{let d=0;const go=()=>{if(d)return;d=1;t=performance.now();ok()};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,120)});B.due=()=>performance.now()-t>32}
async function enter(v,opts={}){
 if(entering)return;entering=true;const ticket=++txn;let next;
 tell('正在載入：'+v.title,false);
 try {
  makeRenderer();window.LakeFolk?.prepare?.(v.id);const build=await load(v);next=new T.Scene();
  next.background=new T.Color(0xabc9ca);next.fog=new T.FogExp2(0xabc9ca,.0065);
  const ambient=new T.HemisphereLight(0xf2f5ef,0x8b6553,.85),sun=new T.DirectionalLight(0xffe2ba,1.18);
  ambient.name='Preview Ambient';sun.name='Preview Sun';sun.position.set(-45,75,35);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.05;sun.shadow.bias=-.00032;
  Object.assign(sun.shadow.camera,{left:-92,right:92,top:92,bottom:-92,near:1,far:250});
  next.add(ambient,sun,sun.target);
  if(v.id==='moon'){ambient.color.set(0x9ebfea);ambient.groundColor.set(0x273e5c);ambient.intensity=.72;sun.color.set(0xa4bcfa);sun.intensity=.88;sun.position.set(26,46,-64)}
  let result;/* 蓋的時候舊畫面留著、不重畫，手機專心蓋（index.html 的 MZ_HUSH） */if(EM)window.MZ_HUSH=1;try{result=await build(T,next,united&&v.id==='forest'?{...opts,combined:true}:opts)}finally{window.MZ_HUSH=0}
  if(united&&v.id==='forest'){
   tell('正在接上小鎮、天后宮與海岸…',false);
   await townScripts();
   result=await window.TianhouZones.joinTown(T,next,result,camera,renderer);
  }
  if(result&&!result.walkable&&result.canWalk)result.walkable=result.canWalk;if(result?.sky!=null)next.background=new T.Color(result.sky);if(result?.fog?.length===3)next.fog=new T.Fog(...result.fog);if(ticket!==txn){release(next);return;}
  if(!result||!Array.isArray(result.spawn)||!Array.isArray(result.bounds)||typeof result.ground!=='function'||!result.spawn.every(Number.isFinite)||!Number.isFinite(result.ground(...result.spawn)))throw Error('地形或出生點尚未完成');
  /* 這張地圖的人都到齊了才開場 */await window.LakeFolk?.prepare?.(v.id);if(ticket!==txn){release(next);return}
  /* 換地圖也是慢慢化過去（lake.js MELT） */const melt=scene&&window.LakeMelt?.on();if(melt)setTimeout(async()=>{const k=txn;await LakeMelt.calm?.();if(k===txn||!entering)LakeMelt.off(1000)},260);
  release(scene);scene=next;zone=result;zoneId=v.id;if(EM)EM.onZone(zoneId,zone,scene);entry=v;resize();frameMean=16.7;qualityCount=0;qualityAt=0;if(!EM&&zoneId!=='forest'&&renderDpr!==maxDpr()){renderDpr=maxDpr();renderer.setPixelRatio(renderDpr);resize();}describe(result.combined?{title:'小鎮・天后宮・北岸森林'}:v);setSpawn();resetInput();
  forestNight=false;
  $('#phases').hidden=$('#winter').hidden=zoneId!=='forest';
  if(zoneId==='forest'&&zone.setPhase&&zone.snow27){
   installSeason27(next,zone);
   if(opts.portalReturn&&forestReturn){
    const [a,b]=forestReturn;
    if(Number.isFinite(zone.ground(a,b))&&!zone.collides?.(a,b)&&(!zone.walkable||zone.walkable(a,b))){x=a;z=b;elev=zone.ground(x,z);}
   }
   changePhase(opts.portalReturn||query.get('time')==='night'?2:query.get('time')==='dusk'?1:0);
   changeWinter(query.get('winter')==='1');
  }
  $('#returnForest').hidden=v.id!=='moon'||!forestReturn;
  $('#again').hidden=v.id!=='desert';$('#landmarks').hidden=true;const list=$('#landmarks ul');list.replaceChildren(...(zone.landmarks||[]).map(o=>{
    const row=document.createElement('li'),button=document.createElement('button');button.type='button';button.textContent=o.name;
    button.disabled=!Number.isFinite(o.x)||!Number.isFinite(o.z);
    button.onclick=()=>teleport(o);row.append(button);return row;
  }));
  $('#portal').hidden=true;closeAtlas();renderer.shadowMap.needsUpdate=true;if(!frame)frame=EM?1:requestAnimationFrame(animate);
  /* 畫出幾格以後，才把「正在前往…」慢慢收掉 */{let n=4;const go=()=>--n?requestAnimationFrame(go):window.MZ_ARRIVE?.();requestAnimationFrame(go)}
  tell(v.id==='desert'&&zone.seed!=null?'本次沙漠地圖：'+zone.seed:scrolls58.some(s=>s.id===v.id)||v.id==='cloudlake'?(sessionStorage.lkHint?'':(sessionStorage.lkHint=1,'手指在畫面上拖，可以轉頭看。')):'可用移速倍率、飛行和景點瞬移。拖曳轉向。');
  artUI58();
  if(v.id==='bian'&&['market','ferry','pottery'].includes(opts.spot)){
   const key={market:'南市入口',ferry:'汴河行舟',pottery:'陶坊買賣'}[opts.spot];
   const place=zone.landmarks.find(o=>o.name===key);
   if(place){enterPainting58();teleport(place)}
  }
  if(v.id==='cloudlake'&&opts.spot==='mist')teleport({name:'霧汀棧道・湖嵐',x:-1.23,z:34.2,lookAt:[-30,-65],pitch:.253});
  if(v.id==='cloudlake'&&opts.tower)teleport({name:'琉璃塔外廊',x:7.9,z:-9,lookAt:[21,-8],pitch:.04});
  if((v.id==='forest'||v.id==='moon')&&opts.spot){
   const view=v.id==='moon'&&opts.spot==='brook'
     ?{name:'螢火谷・上游',access:[-20,-73],lookAt:[-14,-68.7],pitch:.02}
     :zone.landmarks.find(o=>o.spot===opts.spot||o.name===({meadow:'女神泉北草甸',wall:'天后山岩壁',river:'東側河口木橋',leaves:'金葉樹下',spring:'女神泉・對岸觀瀑',summit:'天后山頂營火',west:'北岸西泉池',east:'北岸東泉池',ramp:'滑翔傘跳台',trail:'楓林道・往女神泉'})[opts.spot]);
   if(view)teleport(view);
  }
 }catch(e){
  console.error(e);window.MZ_ARRIVE?.();if(next)release(next);if(EM){EM.fail(e);return}openAtlas();if(window.Lake){Lake.fallback();return}
  tell(renderer?v.title+'無法載入，其他地圖仍能選。':'這個瀏覽器不支援 WebGL，請換 Safari 或 Chrome。',false);
 }finally{entering=false;}
}
const palette={forest:'#41695a',moon:'#484779',badlands:'#8d574a',desert:'#9a713d',cloudlake:'#4f6b80'};
for(const v of available){const b=document.createElement('button');b.type='button';b.style.setProperty('--tint',palette[v.id]||'#41695a');
 b.append(Object.assign(document.createElement('strong'),{textContent:v.title}),Object.assign(document.createElement('span'),{textContent:v.subtitle}));b.onclick=()=>enter(v);cards.append(b);}
$('#menu').onclick=openAtlas;$('#reset').onclick=()=>zone&&setSpawn();$('#landmark').onclick=()=>{const panel=$('#landmarks');panel.hidden=!panel.hidden;if(!panel.hidden)drawMap();};$('#hideLand').onclick=()=>$('#landmarks').hidden=true;
function drawMap(){
 if(!zone)return;const c=$('#topomap'),ctx=c.getContext('2d');if(!ctx)return;
 const [left,right,north,south]=zone.bounds,spanX=right-left,spanZ=south-north,W=c.width,H=c.height,step=4;
 const fit=Math.min((W-20)/spanX,(H-20)/spanZ),ox=(W-spanX*fit)*.5,oy=(H-spanZ*fit)*.5;
 const project=(u,v)=>[ox+(u-left)*fit,oy+(v-north)*fit];
 let min=Infinity,max=-Infinity;const points=[];
 for(let v=oy;v<oy+spanZ*fit;v+=step)for(let u=ox;u<ox+spanX*fit;u+=step){
  const a=left+(u+step*.5-ox)/fit,b=north+(v+step*.5-oy)/fit,h=zone.ground(a,b);
  if(Number.isFinite(h)){min=Math.min(min,h);max=Math.max(max,h);points.push([u,v,h,a,b]);}
 }
 ctx.fillStyle='#102829';ctx.fillRect(0,0,W,H);
 const shades={forest:[139,31],moon:[229,33],badlands:[17,45],desert:[37,52],cloudlake:[180,26]},[hue,saturation]=shades[zoneId]||[150,30];
 for(const [u,v,h,a,b] of points){
  const n=(h-min)/(max-min||1),shade=22+n*40+(Math.floor(n*12)%2)*4;
  const water=zoneId==='cloudlake'&&h<.98||zoneId==='moon'&&Math.hypot(a-55,b-30)<8.3;ctx.fillStyle=water?'#244a65':'hsl('+hue+','+saturation+'%,'+shade+'%)';ctx.fillRect(u,v,step+.25,step+.25);
 }
 if(Array.isArray(zone.paths)){ctx.strokeStyle='#e2d5a5';ctx.lineWidth=1.05;for(const path of zone.paths){ctx.beginPath();path.forEach(([u,v],i)=>{const [a,b]=project(u,v);if(i)ctx.lineTo(a,b);else ctx.moveTo(a,b);});ctx.stroke();}}
 ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 zone.landmarks.forEach((loc,i)=>{if(!Number.isFinite(loc.x)||!Number.isFinite(loc.z))return;const [a,b]=project(loc.x,loc.z);ctx.fillStyle='#f2d59a';ctx.beginPath();ctx.arc(a,b,6.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#172b32';ctx.fillText(String(i+1),a,b+.25);});
 const [u,v]=project(x,z);ctx.strokeStyle='#fffefa';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(u,v,4.1,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fffefa';ctx.fillText('北 ↑',W-17,12);
}
$('#again').onclick=()=>entry?.id==='desert'&&enter(entry);
function changePhase(t){
 if(zoneId!=='forest')return;
 forestNight=t===2;zone.setPhase(t);zone.winterLight.value=[0,.51,1][t];
 ['day','dusk','night'].forEach((id,i)=>$('#'+id).setAttribute('aria-pressed',String(t===i)));
 renderer.shadowMap.needsUpdate=true;
}
function changeWinter(on){
 if(zoneId!=='forest')return;
 zone.setWinter(on);
 $('#winter').setAttribute('aria-pressed',String(on));
 $('#winter').textContent=on?'停雪':'下雪';
 renderer.shadowMap.needsUpdate=true;
}
['day','dusk','night'].forEach((id,t)=>$('#'+id).onclick=()=>changePhase(t));
$('#winter').onclick=()=>changeWinter(!zone.snow27.value);

// V24 colour response, applied only to this scene. No global chunk mutation.
function installSeason27(scene,zone){
 const snow=zone.snow27,tm={value:0},emit7=zone.winterLight={value:0};
 const seen=new WeakSet(),inside=new WeakSet(),coated=new WeakSet();
 const film=`
#ifdef USE_FOG
{
 vec3 filmBase14=max(gl_FragColor.rgb,vec3(0.));
 float light14=dot(filmBase14,vec3(.239,.685,.076));
 float night14=1.-smoothstep(.24,.56,fogColor.r);
 float evening14=smoothstep(.045,.25,fogColor.r-fogColor.b);
 float shadow14=(1.-smoothstep(.08,.48,light14));
 vec3 cool14=mix(vec3(.02,.032,.047),vec3(.035,.025,.066),evening14);
 vec3 film14=filmBase14+cool14*shadow14;
 film14=mix(vec3(light14),film14,1.04-.07*evening14+.036*night14);
 film14+=evening14*vec3(.05,.023,.003)*smoothstep(.36,.85,light14);
 film14-=.44*max(film14-.86,vec3(0.));
 gl_FragColor.rgb=film14;
}
#endif
`;
 const decor=[];
 let flakes,loading=false,retryAt=0;
 scene.getObjectByName('V24 temple interiors')?.traverse(o=>inside.add(o));
 scene.getObjectByName('天后宮・連續外牆')?.traverse(o=>inside.add(o));
 scene.traverse(o=>{
  const m=o.material;
  if(!m||!m.fog||m.isShaderMaterial||Array.isArray(m)||coated.has(m))return;
  coated.add(m);
  const old=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-v24film';
  m.onBeforeCompile=function(h,...args){
   old.call(this,h,...args);
   h.fragmentShader=h.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>'+film);
  };
  m.needsUpdate=true;
 });
function frost(){
 scene.traverse(o=>{
  let m=o.material
  if(inside.has(o)||!o.isMesh||!m||m.userData?.festive||m.userData?.snowCap16||seen.has(m)||m.transparent||m.isShaderMaterial||m.isMeshBasicMaterial||o.userData.actor||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return
  seen.add(m)
  let old=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-winter11'
  m.onBeforeCompile=function(h,...args){
   old.call(this,h,...args)
   h.uniforms.winter11=snow;h.uniforms.dusk18=emit7
   h.vertexShader='uniform float winter11; varying vec3 place11; varying float up11;\n'+h.vertexShader.replace('#include <project_vertex>',`
    vec4 pt11=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      pt11=instanceMatrix*pt11;
    #endif
    place11=(modelMatrix*pt11).xyz;
    up11=inverseTransformDirection(transformedNormal,viewMatrix).y;
    #include <project_vertex>`)
   h.fragmentShader='#define V24_FROST_28\nuniform float dusk18;varying vec3 place11; varying float up11;uniform float winter11;\n'+h.fragmentShader.replace('#include <alphatest_fragment>',`
     #include <alphatest_fragment>
     if(winter11>.5){
      float plant=step(diffuseColor.r*1.19,diffuseColor.g);
      float top=mix(up11,abs(up11),plant);
      #ifdef FOREST_TRAIL_27
       // Never classify terrain by its changing moss/rock albedo.
       plant=0.;
       top=clamp(inclination28+drift28,0.,1.);
      #endif
      float cover=smoothstep(.09,.67,top+.19*plant);
      #ifdef FOREST_TRAIL_27
       cover=mix(cover,smoothstep(.19,.79,top),mountain);
      #endif
      float weight=mix(.966,.991,plant)*cover;
      if((abs(place11.x)<23.&&abs(place11.z)<15.&&place11.y<4.) ||
         (place11.x>37.26&&place11.x<60.78&&place11.z> -39.78&&place11.z< -15.24&&place11.y<7.9))weight=0.;
      if(place11.y<-.39 || max(diffuseColor.r,diffuseColor.b)>1.1)weight=0.;
      #ifdef SHORE_GROUND_28
       if(place11.z>63.8){
        float sx=place11.x;
        float edge28=100.+4.*sin(sx*.045+1.)+2.*sin(sx*.11+.3)+max(0.,abs(sx)-70.)*.12;
        float sand28=1.-smoothstep(-1.8,.35,place11.z-edge28+.26*stoneNoise(place11.xz*1.44));
        weight=.984*sand28*smoothstep(.08,.55,up11);
       }
      #endif
      vec3 frost16=mix(vec3(.257,.381,.571),mix(vec3(.556,.665,.804),vec3(.793,.851,.932),dusk18),smoothstep(.04,.98,top));
      #ifdef FOREST_TRAIL_27
       weight*=1.-.49*trail;
      #endif
      float rim18=1.-smoothstep(.27,.96,top);
      frost16*=1.-.096*rim18;
      diffuseColor.rgb=mix(diffuseColor.rgb,frost16,weight);
     }`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      if(winter11>.5){
       reflectedLight.directSpecular=vec3(0.);
       reflectedLight.indirectSpecular=vec3(0.);
      }`)
  }
  m.needsUpdate=true
 })
}
function snowflakes(){
 let g=new T.BufferGeometry(),pts=[],seed=134
 function rand(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<1850;i++)pts.push(rand()*26,rand()*16,rand()*26)
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 let m=new T.ShaderMaterial({uniforms:{tm},transparent:true,depthWrite:false,vertexShader:`
 uniform float tm;varying float fade;
 void main(){
 vec3 p=position;
 p.x+=.55*sin(tm*.75+p.y)+tm*.24;p.z+=.46*cos(tm*.56+p.x);
 p.y-=tm*(.57+.44*fract(position.x*.84));
 p=mod(p-cameraPosition+vec3(13.,8.,13.),vec3(26.,16.,26.))-vec3(13.,8.,13.);
 float d=length(p);
 fade=.89*smoothstep(.76,1.8,d)*(1.-smoothstep(9.,12.8,d))*(1.-smoothstep(6.,8.,abs(p.y)));
 gl_PointSize=clamp(24./max(d,.5),1.8,7.5);
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
 }`,fragmentShader:`varying float fade; void main(){float t=length(gl_PointCoord-.5);gl_FragColor=vec4(.96,.986,1.,fade*(1.-smoothstep(.16,.5,t)));}`})
 flakes=new T.Points(g,m);flakes.frustumCulled=false;flakes.renderOrder=15;scene.add(flakes)
}

 // V24 x1 festival15, separate culling for the square and the summit.
 function festival15(m,city){
  const scene=new T.Group(),V=(...a)=>new T.Vector3(...a);
  scene.name=city?'小鎮・聖誕廣場':'天后山・聖誕樹';
  scene.userData.center=city?V(47.2,3,-93.4):V(65.2,36,-217);
  const lots=zone.townLots||[];
 const MT={cx:66,cz:-212,H:34},XMAS={P:[],sol:[]},STALLS=[38,44,50,56],XMAS_TABLES=[[36.6,-92.6],[40.6,-94.6],[53.6,-94.6],[57.8,-92.6]],TOWNB=lots
 function xmPut(k,x,z,h,ry,y){ XMAS.P.push({k,x,z,h,ry:ry||0,y:y||0}); }
function xmPlan(){ const P=XMAS.P; P.length=0;
   const TX=47.2, TZ=-93.4; xmPut("bigtree",TX,TZ,8.6,0);  xmPut("bigtree",MT.cx-.8,MT.cz-5.0,6.0,0,MT.H); XMAS.sol.push([MT.cx-.8,MT.cz-5.0,2.0]); XMAS.sol.push([TX,TZ,2.9]);
  [["giftbox",-2.7,2.2,1.0,.3],["giftsack",-1.3,3.1,1.15,-.2],["teddy",.3,3.3,1.0,.1],["giftbox",1.8,2.9,.8,.8],["drum",2.9,1.8,.75,-.5],["toysleigh",3.2,.1,.95,-1.2],["giftbox",-.4,3.9,.6,.5],
   ["giftbox",-3.2,-.2,.9,1.2],["train",-2.8,-1.8,.8,1.9],["rockhorse",2.0,-2.6,1.1,2.6],["giftbox",-.6,-3.2,1.05,3.0],["spintop",1.1,3.8,.5,0]].forEach(([k,dx,dz,h,ry])=>xmPut(k,TX+dx,TZ+dz,h,ry));
  XMAS_TABLES.forEach(([x,z],i)=>xmPut("cocoa",x+.12,z-.1,.17,i,.77));
  STALLS.forEach((x,i)=>{ for(const dx of [-1.05,0,1.05]) xmPut("stocking",x+dx,-96.88,.42,0,1.98); xmPut(["snowglobe","gingerman","candle","minitree"][i],x+.9,-97.55,.32,0,1.0); });
  xmPut("santa",44.1,-92.4,1.75,Math.atan2(43.5-44.1,-74.2+92.4));  xmPut("elf",43.2,-96.6,1.1,.5); xmPut("snowman",59.0,-96.6,1.7,-Math.PI/2);
 }
function xmString(W,B,a,b,sag){ const n=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.55)); let prev=null;
  for(let i=0;i<=n;i++){ const t=i/n, p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]; if(prev) W.push(...prev,...p); prev=p; if(i>0&&i<n) B.push(p); } }
function xmLights(m){ const W=[], B=[], T0=[47.2,8.1,-93.4];
   const ends=[];
  TOWNB.forEach(b=>{ if(b.deco||b.axis!=="x") return; if(b.row==="oS"&&b.x>34&&b.x<60) ends.push([b.x,Math.max(3.4,Math.min(b.fl||1,3)*3.05-.35),b.z-(b.d||7)+.05]); if(b.row==="hN2"&&b.x>34&&b.x<61) ends.push([b.x,Math.max(2.6,Math.min(b.fl||1,2)*3.05-.4),b.z+(b.d||5.5)-.05]); });
  ends.push([34,3.9,-90.6],[60.2,3.9,-90.6]); ends.forEach(e=>xmString(W,B,T0,e,.9));
   const tb=[]; { const geo=m.getObjectByName("bigtree"); if(geo&&geo.isMesh){ const pa=geo.geometry.attributes.position, bb=new T.Box3().setFromBufferAttribute(pa), H0=bb.max.y-bb.min.y, k=8.6/H0, bins=new Array(24).fill(0);
      for(let i=0;i<pa.count;i++){ const y=(pa.getY(i)-bb.min.y)/H0, r=Math.hypot(pa.getX(i),pa.getZ(i)); const j=Math.min(23,Math.floor(y*24)); if(r>bins[j]) bins[j]=r; }
      for(const P of XMAS.P.filter(q=>q.k==="bigtree")){ const kk=P.h/H0; for(let y=.16;y<.86;y+=.0045*8.6/P.h){ const j=Math.min(23,Math.floor(y*24)), r=bins[j]*kk*.93, a=y*55; tb.push([P.x+Math.cos(a)*r,P.y+y*P.h,P.z+Math.sin(a)*r]); } }
 }}
 let bulbs=tb.concat(city?B:[])
 const wire=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(city?W:[],3)),new T.LineBasicMaterial({color:0x574329}))
 if(city)scene.add(wire);else{wire.geometry.dispose();wire.material.dispose();}
 const dots=new T.InstancedMesh(new T.SphereGeometry(.066,5,4),new T.MeshBasicMaterial(),bulbs.length)
 let glow=new T.BufferGeometry(),rgb=[]
 bulbs.forEach(([x,y,z],i)=>{
 let c=new T.Color([0xffd877,0xff9484,0xffe8a1,0x9bfff3,0xffe49f,0xffb16e][i%6])
 dots.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z));dots.setColorAt(i,c);rgb.push(...c.toArray())})
 glow.setAttribute('position',new T.Float32BufferAttribute(bulbs.flat(),3));glow.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 dots.frustumCulled=false;scene.add(dots,new T.Points(glow,new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night:emit7},vertexShader:`varying vec3 C;void main(){C=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(370./max(gl_Position.w,.1),3.,72.);}`,fragmentShader:`varying vec3 C;uniform float night;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(C,(.035+.56*night)*pow(max(1.-2.*d,0.),2.42));}`})))
 }
 xmPlan();XMAS.P=XMAS.P.filter(q=>city?q.z>-180:q.z<-180)

 for(let k of new Set(XMAS.P.map(p=>p.k))){
 let src=m.getObjectByName(k);if(!src?.geometry)continue
 let list=XMAS.P.filter(p=>p.k===k),mat=src.material.clone()
 if(mat.map)mat.map.format=T.RGBAFormat
 mat.roughness=.63;mat.metalness=.015;mat.emissive.setHex(k==='star'?0xff9812:0x000000);mat.color.setHex(0xffffff);if(mat.map)mat.map.encoding=T.sRGBEncoding;mat.userData.festive=true
 if(k==='bigtree'){
 mat.onBeforeCompile=h=>{h.vertexShader='varying float crown15;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncrown15=position.y;')
 h.fragmentShader='varying float crown15;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.61,.28,.045)*smoothstep(.881,.925,crown15);')}
 }
 const old16=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>k==='bigtree'?'crown16':'festival16'
 mat.onBeforeCompile=function(h,...rest){
  old16.call(this,h,...rest)
  h.uniforms.late16=emit7
  h.fragmentShader='uniform float late16;\n'+h.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float value16=dot(diffuseColor.rgb,vec3(.24,.67,.09));
  diffuseColor.rgb=max(vec3(.0009),mix(vec3(value16),diffuseColor.rgb,1.28));
  diffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.084))*1.05;
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(.19,.105,.049)*late16;
  `)
 }
 let mesh=new T.InstancedMesh(src.geometry,mat,list.length)
 src.geometry.computeBoundingBox()
 let box=src.geometry.boundingBox, mid=box.getCenter(V())
 list.forEach((p,i)=>{
 let a=p.h/Math.max(.01,box.max.y-box.min.y)
 mesh.setMatrixAt(i,new T.Matrix4().makeRotationY(p.ry).scale(V(a,a,a)).setPosition(p.x,p.y,p.z).multiply(new T.Matrix4().makeTranslation(-mid.x,-box.min.y,-mid.z)))
 })
 mesh.receiveShadow=true;mesh.castShadow=k==='bigtree';mesh.name='節慶・'+k;mesh.frustumCulled=false;scene.add(mesh)
 }
 xmLights(m)
  return scene;
 }
 async function christmas(){
  loading=true;
  try{
   const model=(await new T.GLTFLoader().loadAsync(new URL('forest/christmas.glb',document.baseURI).href)).scene;
   if(scene!==activeScene()){release(model);return;}
   const roots=zone.combined?[festival15(model,true),festival15(model,false)]:[festival15(model,false)];
   const used=new Set();
   for(const root of roots){
    root.traverse(o=>{if(o.material){o.material.userData.festive=true;used.add(o.geometry);}});
    root.visible=false;scene.add(root);decor.push(root);
   }
   model.traverse(o=>{if(o.isMesh&&!used.has(o.geometry))o.geometry.dispose();});
   renderer.shadowMap.needsUpdate=true;
  }catch(e){console.error(e);loading=false;retryAt=performance.now()+8000;if(scene===activeScene())tell('稍後再試載入聖誕廣場。');}
 }
 zone.setWinter=on=>{
  snow.value=on?1:0;zone.snowState?.(on);
  if(on&&!flakes){frost();snowflakes();}
  if(flakes)flakes.visible=on;
  zone.onContextRestored?.();
 };
 const before=zone.update;
 zone.update=function(t,dt,cam,r){
  const atTown=zone.combined&&Math.hypot(cam.position.x-47.2,cam.position.z+93.4)<88;
  if(!loading&&performance.now()>=retryAt&&(atTown||snow.value))christmas();
  for(const o of decor)o.visible=(o.userData.center.y<10||!!snow.value)&&o.userData.center.distanceToSquared(cam.position)<86*86;
  if(snow.value){
   tm.value=t;
   const {x,y,z}=cam.position;
   flakes.visible=!(Math.abs(x)<23&&Math.abs(z)<15&&y<7||x>37.26&&x<60.78&&z> -39.78&&z< -15.24&&y<10);
  }
  before.call(this,t,dt,cam,r);
 };
}
function activeScene(){return scene;}
$('#portal').onclick=()=>{const v=available.find(p=>p.id===zone?.portal?.target);if(v){forestReturn=[x,z];enter(v)}};
$('#returnForest').onclick=()=>{const v=available.find(o=>o.id==='forest');if(v)enter(v,{portalReturn:true});};
// Physical key positions work with the macOS Chinese input source too.
const byCode={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d',ShiftLeft:'shift',ShiftRight:'shift',Space:' ',KeyC:'c',KeyF:'f',Escape:'escape'};
const keyAlias={arrowup:'w',arrowleft:'a',arrowdown:'s',arrowright:'d'};
const heldCodes=new Map(),moveKeys=new Set(['w','a','s','d','shift',' ','c']);
function gameKey(e){
 const k=e.key?.normalize('NFKC').toLowerCase()||'';
 return byCode[e.code]||keyAlias[k]||k;
}
function keyId(e){return e.code&&e.code!=='Unidentified'?e.code:gameKey(e);}
window.addEventListener('keydown',e=>{
 if(EM||!zone||!atlas.hidden||contextPaused||document.hidden)return;
 if(e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
 const key=gameKey(e);
 if(viewing58)return;
 if(key==='escape'){e.preventDefault();$('#travel').click();return;}
 if(key==='f'&&!e.repeat){e.preventDefault();toggleFly();return;}
 if(!moveKeys.has(key)||(key===' '&&e.target?.closest?.('button,a')))return;
 e.preventDefault();heldCodes.set(keyId(e),key);pressed.add(key);
},true);
window.addEventListener('keyup',e=>{
 const id=keyId(e),key=heldCodes.get(id);heldCodes.delete(id);
 if(key&&![...heldCodes.values()].includes(key))pressed.delete(key);
},true);
window.addEventListener('blur',resetInput);document.addEventListener('visibilitychange',()=>{prev=0;metrics=[];resetInput();});
const joy=$('#joy'),knob=joy.querySelector('b');let finger=null;
function stick(e){const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,s=Math.max(32,Math.hypot(dx,dy));jx=dx/s;jy=-dy/s;knob.style.transform='translate('+jx*31+'px,'+(-jy*31)+'px)';}
joy.addEventListener('pointerdown',e=>{finger=e.pointerId;joy.setPointerCapture(finger);stick(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===finger)stick(e)});
joy.addEventListener('lostpointercapture',()=>{finger=null;jx=jy=0;knob.style.transform='';});
joy.addEventListener('pointercancel',()=>{finger=null;jx=jy=0;knob.style.transform='';});
const trips=[...available,...scrolls58],start=trips.find(v=>v.id===query.get('zone'))||available[0];
window.Lake={
 start:start.id,trips,point:(id,spot)=>id===zoneId&&zone?.landmarks.find(o=>o.spot===spot),
 state:()=>({x,z,zoneId,flying,ready:!!zone&&!entering&&atlas.hidden,viewing58,push58:dolly58?1:fly58?2:0,spot58:fly58?.spot}),
 async jump(id,loc){
  if(entering)return;
  if(zoneId!==id)await enter([...available,...scrolls58].find(v=>v.id===id));
  if(zoneId!==id||!zone||!atlas.hidden)return;
  if(viewing58)enterPainting58();
  teleport(loc.spot&&zone.landmarks.find(o=>o.spot===loc.spot)||loc);
 }, resetInput, tell,
 ctx:{get zone(){return zone},get scene(){return scene},get camera(){return camera},get renderer(){return renderer},get x(){return x},get z(){return z},get yaw(){return yaw},get pitch(){return pitch},get elev(){return elev},walk:walkSurface,near:closestWalk,enter:id=>enter(trips.find(v=>v.id===id)),into:enterPainting58,
  put(a,b,lookX,lookZ,p=0){x=a;z=b;elev=zone.ground(a,b);if(lookX!=null)yaw=Math.atan2(lookX-a,b-lookZ);pitch=p;if(EM)EM.push(x,z,yaw,pitch);setCamera()},look(a,b){yaw=a;pitch=b;if(EM)EM.push(null,null,yaw,pitch)}}
};
window.Lake.fallback=()=>{
 atlas.hidden=true;controls.hidden=true;$('#flightTools').hidden=true;$('#landmarks').hidden=true;
 if(viewing58)view58(false);
 document.body.classList.add('flat');status.textContent='';
 if(document.body.classList.contains('flat')&&document.getElementById('ink'))return;
 const pos={x:-17,z:81,zoneId:'cloudlake',ready:true};
 window.Lake.state=()=>pos;
 const art=document.createElement('section');art.id='ink';document.body.append(art);
 window.Lake.jump=async(id,o)=>{
  Object.assign(pos,{zoneId:id,x:o.x,z:o.z});
  const title=([...available,...scrolls58].find(v=>v.id===id)).title;
  $('#zoneTitle').textContent=title+'・平面測試';
  art.style.backgroundImage=id==='desert'?'linear-gradient(#d19a59,#a25328,#321e18)':id==='badlands'?'linear-gradient(#739ca7,#ad623e,#341f19)':'linear-gradient(0deg,#102e30 0%,transparent 58%,#142d3099),url('+ (['cloudlake','shuge'].includes(id)?'qianli':id)+'.jpg)';
  art.innerHTML='<div><small>三境試走　／　'+title+'</small><h2>'+o.name+'</h2><p>平面模式 · 使用瞬移測試任務</p><a href="?zone='+id+'">重新載入 3D</a></div>';
 };
 window.Lake.jump(start.id,{x:-17,z:81,name:start.title});
};
if(EM){EM.animate=animate;EM.enter=(id,o)=>enter(trips.find(v=>v.id===id),o);EM.leave=()=>{txn++;entering=false;viewing58=false;fly58=dolly58=null;document.body.classList.remove('push58','book58');renderer.domElement.style.filter='';if(scene)release(scene);scene=null;zone=null;zoneId=null};EM.walk=(a,b)=>!!zone&&walkSurface(a,b)&&!zone.body?.(a,b,x,z);EM.ready=()=>!!zone&&!entering&&!viewing58}else if(query.get('flat')==='1')Lake.fallback();else enter(start);
})();