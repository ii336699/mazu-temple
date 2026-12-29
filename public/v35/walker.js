'use strict';
(() => {
const T=THREE,$=s=>document.querySelector(s),stage=$('#stage'),atlas=$('#atlas'),cards=$('#cards'),controls=$('#controls'),status=$('#status');
const available=window.zoneManifest||[];
let renderer,camera,scene,zone,zoneId,entry,controlsBound=false,txn=0,pressed=new Set(),x=0,z=0,elev=0,yaw=0,pitch=0,jx=0,jy=0,prev=0,frame=0,noticeTimer,entering=false,shadowFrame=0,forestNight=false,forestReturn=null, contextPaused=false, speedIndex=1, flying=false, flyHeight=0, verticalTouch=0;
const gears=[.5,1,2,4,8];
const maxDpr=()=>Math.min(1.22,window.devicePixelRatio||1);
let renderDpr=1,frameMean=16.7,qualityCount=0,qualityAt=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pool=new Map();
const query=new URLSearchParams(location.search);
const united=query.get('world')==='1'||['icepond','gazebo','riverside','greenhouse','eastroad','mazu42','mazulamp','mazutablet','mazuback','mazuwalk','westroad','rearview','salon','backyard','stairs','aisle','beacon','xmas','roof','town','lawn','temple','main','side','mainceil','rearhall','rearceil','wing','walltest','honor35','jie35','desk35','censer35','lot35','bridge','tower','lobby','gate','store','ice','tea','beach','cafe','inn','zen','suite','shops','innfront','zenbridge','zenpond','cvs','claw','cloth','sakura','bath'].includes(query.get('spot'));
let townReady,grassDemoStart=0,waterDemoStart=0,waterYaw=0;
const demoView35=query.get('demo');
function stopViewDemo35(){grassDemoStart=waterDemoStart=0;}
if(demoView35==='grass'||demoView35==='water'){
 for(const type of ['pointerdown','keydown','wheel'])window.addEventListener(type,stopViewDemo35,true);
}
function townScripts(){
 if(!townReady)townReady=Promise.all(['facades','hall','v24/rounded','v24-interior','land','outside','strand','ocean','garden','join'].map(file=>new Promise((ok,no)=>{
  const s=document.createElement('script');s.src='town/'+file+'.js?v=35.9.23';s.onload=ok;s.onerror=()=>no(Error(file));document.head.append(s);
 }))).catch(e=>{townReady=null;throw e;});
 return townReady;
}
function tell(s,transient=true){clearTimeout(noticeTimer);status.textContent=s;if(transient)noticeTimer=setTimeout(()=>status.textContent='',5200);}
function resetInput(){heldCodes.clear();pressed.clear();jx=jy=0;verticalTouch=0;finger=null;knob.style.transform='';}
function describe(v){$('#zoneTitle').textContent=v?.title||'新地圖試走';}
function openAtlas(){atlas.hidden=false;controls.hidden=true;$('#flightTools').hidden=true;$('#landmarks').hidden=true;resetInput();}
function focusGame(){renderer?.domElement.focus({preventScroll:true});}
function closeAtlas(){atlas.hidden=true;controls.hidden=false;$('#flightTools').hidden=false;focusGame();}
function resize(){
 if(!renderer)return;
 camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();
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
 camera=new T.PerspectiveCamera(63,1,.15,Math.max(420,window.innerWidth*.39));
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;renderer.setPixelRatio(renderDpr=maxDpr());
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;stage.append(renderer.domElement);resize();
 let look=null;
 const onLook=renderer.domElement;onLook.tabIndex=0;onLook.setAttribute('aria-label','遊戲畫面：WASD 移動，滑鼠拖曳轉向');
 onLook.addEventListener('pointerdown',e=>{focusGame();look=[e.pointerId,e.clientX,e.clientY];onLook.setPointerCapture(e.pointerId)});
 onLook.addEventListener('pointermove',e=>{if(!look||e.pointerId!==look[0])return;yaw+=(e.clientX-look[1])*.006;pitch=clamp(pitch-(e.clientY-look[2])*.0055,-1.33,1.15);look=[e.pointerId,e.clientX,e.clientY]});
 onLook.addEventListener('lostpointercapture',()=>look=null);
 onLook.addEventListener('webglcontextlost',e=>{e.preventDefault();contextPaused=true;look=null;resetInput();tell('3D 畫面暫停，等待瀏覽器恢復。',false);});
 onLook.addEventListener('webglcontextrestored',()=>{contextPaused=false;zone?.skyDome?.resetMotion35?.();prev=0;renderer.shadowMap.needsUpdate=true;zone?.onContextRestored?.();tell('畫面已恢復。');});
 if(!controlsBound){window.addEventListener('resize',resize);controlsBound=true;}
}
function load(v){
 if(pool.has(v.id))return pool.get(v.id);
 const p=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=v.script+(v.id==='forest'?'?v=35.9.23':'?v=7');s.onload=()=>{const f=window.TianhouZones?.[v.id];if(typeof f!=='function')reject(Error('地圖未登記'));else resolve(f)};s.onerror=()=>reject(Error('地圖檔案載入失敗'));document.head.append(s);});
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
function setSpawn(){zone.selectFloor?.();
 beginSample();flying=false;flyHeight=0;syncFly();[x,z]=zone.spawn;const [tx,tz]=zone.lookAt||[x,z-1];yaw=Math.atan2(tx-x,z-tz);pitch=zone.pitch||0;elev=zone.ground(x,z);setCamera();
}
function setCamera(){camera.position.set(x,elev+1.55+(flying?flyHeight:0),z);camera.rotation.set(pitch,-yaw,0,'YXZ');}
function inBounds(a,b){
 const [l,r,n,s]=zone.bounds;return Number.isFinite(a)&&Number.isFinite(b)&&(!zone.insideBounds||zone.insideBounds(a,b))&&a>=l+.25&&a<=r-.25&&b>=n+.25&&b<=s-.25;
}
function walkSurface(a,b){
 return inBounds(a,b)&&!zone.collides?.(a,b)&&(!zone.walkable||zone.walkable(a,b))&&Number.isFinite(zone.ground(a,b));
}
function allowed(a,b){return flying?inBounds(a,b):walkSurface(a,b)&&Math.abs(zone.ground(a,b)-zone.ground(x,z))<.79;}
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
function teleport(loc){
 zone.skyDome?.resetMotion35?.();
 if(loc.spot==='icepond'&&!zone.snow27.value)changeWinter(true);
 zone.selectFloor?.(loc);const dest=closestWalk(loc.x,loc.z);
 if(!dest){tell('景點附近沒有安全落點。');return;}
 beginSample();[x,z]=dest;flying=!!loc.flight||loc.spot==="roof"||loc.spot==="ivy";flyHeight=loc.flight||(loc.spot==="ivy"?15:flying?13.4:0);elev=zone.ground(x,z);syncFly();resetInput();
 const [tx,tz]=loc.lookAt??zone.lookAt??[x,z-1];
 if(Math.hypot(tx-x,tz-z)>.2){yaw=Math.atan2(tx-x,z-tz);pitch=loc.pitch??zone.pitch??0;}
 setCamera();renderer.shadowMap.needsUpdate=true;$('#landmarks').hidden=true;
 tell('已到：'+loc.name+(Math.hypot(x-loc.x,z-loc.z)>.5?'附近':''));
}
function toggleFly(){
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
function drawFrame35(){
 if(!zone.staticView35)return renderer.render(scene,camera);
 return zone.staticView35.draw(camera,renderer.shadowMap,()=>renderer.render(scene,camera));
}
const lastShadow35=new T.Vector3();
let fixedLast35;
function animate(t){
 frame=requestAnimationFrame(animate);
 const ms=t-(prev||t), dt=Math.min(.055,ms/1000);prev=t;
 if(entering||!zone||!atlas.hidden||contextPaused||document.hidden)return;
 if(waterDemoStart){
  const elapsed=(t-waterDemoStart)*.001;
  yaw=waterYaw+.32*Math.sin(elapsed*Math.PI/5);
  if(elapsed>=10){yaw=waterYaw;stopViewDemo35();}
 }
 if(grassDemoStart){
  const elapsed=(t-grassDemoStart)*.001;
  pitch=-.21-.56*(1.-Math.cos(elapsed*Math.PI/4.5));
  if(elapsed>=9){pitch=-.21;stopViewDemo35();}
 }
 if(zoneId==='forest'&&zone.skyDome)updateSky35(t);
 forestQuality(t,ms);
 const a=jx+k('d')-k('a'),b=jy+k('w')-k('s');
 const speed=dt*(flying?6.1:pressed.has('shift')?8.25:4.3)*gears[speedIndex]/Math.max(1,Math.hypot(a,b));
 const dx=(a*Math.cos(yaw)+b*Math.sin(yaw))*speed,dz=(a*Math.sin(yaw)-b*Math.cos(yaw))*speed;
 const sub=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19));
 for(let i=0;i<sub;i++){if(allowed(x+dx/sub,z))x+=dx/sub;if(allowed(x,z+dz/sub))z+=dz/sub;if(!flying)zone.onStep?.(x,z);}
 if(flying){const v=k(' ')-k('c')+verticalTouch;flyHeight=clamp(flyHeight+v*dt*7*gears[speedIndex],1.6,90);}
 elev+=(zone.ground(x,z)-elev)*Math.min(1,dt*16);setCamera();
 if(!zone.combined){if(shadowFrame++%4===0)renderer.shadowMap.needsUpdate=true;}
 else{
  const {x:cx,z:cz}=camera.position,fixed=Math.abs(cx)<29&&cz> -34&&cz<55;
  if(fixed!==fixedLast35||lastShadow35.distanceToSquared(camera.position)>(fixed?5.76:.64)){
   renderer.shadowMap.needsUpdate=true;lastShadow35.copy(camera.position);fixedLast35=fixed;
  }
 }
 $('#portal').hidden=!(zone.portal&&forestNight&&Math.hypot(x-zone.portal.x,z-zone.portal.z)<4.5&&available.some(v=>v.id===zone.portal.target));
 if(profileForest&&zoneId==='forest'){
  const info=renderer.info,auto=info.autoReset;
  info.autoReset=false;info.reset();
  try{
   zone.update(t/1000,dt,camera,renderer);
   const reflected=info.render.triangles;
   drawFrame35();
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
 }else{zone.update?.(t/1000,dt,camera,renderer);drawFrame35();}
}
async function enter(v,opts={}){
 if(entering)return;entering=true;const ticket=++txn;let next;
 tell('正在載入：'+v.title,false);
 try {
  makeRenderer();
  const [build]=await Promise.all([load(v),united&&v.id==='forest'?townScripts():null]);next=new T.Scene();
  next.background=new T.Color(0xabc9ca);next.fog=new T.FogExp2(0xabc9ca,.0065);
  const ambient=new T.HemisphereLight(0xf2f5ef,0x8b6553,.85),sun=new T.DirectionalLight(0xffe2ba,1.18);
  ambient.name='Preview Ambient';sun.name='Preview Sun';sun.position.set(-45,75,35);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.05;sun.shadow.bias=-.00032;
  Object.assign(sun.shadow.camera,{left:-92,right:92,top:92,bottom:-92,near:1,far:250});
  next.add(ambient,sun,sun.target);
  if(v.id==='moon'){ambient.color.set(0x9ebfea);ambient.groundColor.set(0x273e5c);ambient.intensity=.72;sun.color.set(0xa4bcfa);sun.intensity=.88;sun.position.set(26,46,-64)}
  let result=await build(T,next,united&&v.id==='forest'?{...opts,combined:true}:opts);
  if(united&&v.id==='forest'){
   tell('正在接上小鎮、天后宮與海岸…',false);
   await new Promise(done=>requestAnimationFrame(done));
   result=await window.TianhouZones.joinTown(T,next,result,camera,renderer);
  }
  if(result&&!result.walkable&&result.canWalk)result.walkable=result.canWalk;if(result?.sky!=null)next.background=new T.Color(result.sky);if(result?.fog?.length===3)next.fog=new T.Fog(...result.fog);if(ticket!==txn){release(next);return;}
  if(!result||!Array.isArray(result.spawn)||!Array.isArray(result.bounds)||typeof result.ground!=='function'||!result.spawn.every(Number.isFinite)||!Number.isFinite(result.ground(...result.spawn)))throw Error('地形或出生點尚未完成');
  zone?.skyDome?.disposeMotion35?.();release(scene);scene=next;zone=result;zoneId=v.id;entry=v;frameMean=16.7;qualityCount=0;qualityAt=0;if(zoneId!=='forest'&&renderDpr!==maxDpr()){renderDpr=maxDpr();renderer.setPixelRatio(renderDpr);resize();}describe(result.combined?{title:'小鎮・天后宮・北岸森林'}:v);setSpawn();resetInput();
  forestNight=false;
  $('#phases').hidden=$('#winter').hidden=zoneId!=='forest';
  if(zoneId==='forest'&&zone.setPhase&&zone.snow27){
   installSeason27(next,zone);
   if(opts.portalReturn&&forestReturn){
    const [a,b]=forestReturn;
    if(Number.isFinite(zone.ground(a,b))&&!zone.collides?.(a,b)&&(!zone.walkable||zone.walkable(a,b))){x=a;z=b;elev=zone.ground(x,z);}
   }
   appliedPhase35=-1;
   changePhase(opts.portalReturn||query.get('time')==='night'?2:query.get('time')==='dusk'?1:query.get('time')==='auto'?3:0);
   changeWinter(query.get('winter')==='1'||query.get('spot')==='icepond');
  }
  $('#returnForest').hidden=v.id!=='moon'||!forestReturn;
  $('#again').hidden=v.id!=='desert';$('#landmarks').hidden=true;const list=$('#landmarks ul');list.replaceChildren(...(zone.landmarks||[]).map(o=>{
    const row=document.createElement('li'),button=document.createElement('button');button.type='button';button.textContent=o.name;
    button.disabled=!Number.isFinite(o.x)||!Number.isFinite(o.z);
    button.onclick=()=>teleport(o);row.append(button);return row;
  }));
  $('#portal').hidden=true;renderer.shadowMap.needsUpdate=true;
  tell(v.id==='desert'&&zone.seed!=null?'本次沙漠地圖：'+zone.seed:'可用移速倍率、飛行和景點瞬移。拖曳轉向。');
  if(v.id==='forest'&&opts.spot){
   const view=zone.landmarks.find(o=>o.spot===opts.spot||o.name===({meadow:'女神泉北草甸',wall:'天后山岩壁',river:'東側河口木橋',leaves:'金葉樹下',spring:'女神泉・對岸觀瀑',summit:'天后山頂營火',west:'北岸西泉池',east:'北岸東泉池',ramp:'滑翔傘跳台',trail:'楓林道・往女神泉'})[opts.spot]);
   if(opts.spot==='springview'){
    teleport({name:'女神泉・臨水',x:84.5,z:-250.5,lookAt:[103.5,-246.7],pitch:-.34,flight:3.1});
   }else if(opts.spot==='rainyard'&&zone.combined){
    zone.skyDome.material.uniforms.cloudCover35.value=.9;
    zone.setWeather35(1,1);
    teleport({name:'雨後廟埕',x:5.3,z:25,lookAt:[-3,10],pitch:-.25});
   }else if(opts.spot==='wintersea'&&zone.combined){
    teleport({name:'冬季海岸',x:9.70,z:104.10,lookAt:[-27.5,109.5],pitch:-.115,flight:1.7});
   }else if(opts.spot==='zenpond'&&zone.combined){
    teleport({name:'禪堂・曲池',x:-31.2,z:-27.6,lookAt:[-31.6,-38],pitch:-.51,flight:1.85});
   }else if(opts.spot==='tacklewall'&&zone.combined){
    teleport({name:'順流釣具・側牆',x:29.8,z:-82.4,lookAt:[34.2,-85.57],pitch:.024});
   }else if(view){
    teleport(view);
    if(query.get('demo')==='shadow'&&opts.spot==='temple'){
     pitch=-.135;setCamera();
    }
   }
  }
  if(zone.combined){
   tell('正在準備第一個畫面…',false);
   await new Promise(done=>requestAnimationFrame(done));
   const now=performance.now();
   zone.update(now/1000,0,camera,renderer);
   drawFrame35();
   lastShadow35.copy(camera.position);fixedLast35=zone.fixedSun35;
   // Let the first GPU submission finish without blocking the UI thread.
   const gl=renderer.getContext();
   if(gl.fenceSync){
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(fence){
     gl.flush();const limit=performance.now()+3000;
     while(performance.now()<limit&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)
      await new Promise(done=>requestAnimationFrame(done));
     gl.deleteSync(fence);
    }
   }
   tell(query.get('demo')==='shadow'?'':'可用移速倍率、飛行和景點瞬移。拖曳轉向。');
  }
  if(zone.combined&&phaseGoal35===3&&query.get('demo')==='shadow')demoLast35=0;
  if(opts.spot==='west'&&demoView35==='water'){tell('');waterDemoStart=performance.now();waterYaw=yaw;}
  if(opts.spot==='lawn'&&demoView35==='grass'){tell('');grassDemoStart=performance.now();}
  prev=0;closeAtlas();if(!frame)frame=requestAnimationFrame(animate);
 }catch(e){
  console.error(e);release(next);openAtlas();
  tell(renderer?v.title+'無法載入，其他地圖仍能選。':'這個瀏覽器不支援 WebGL，請換 Safari 或 Chrome。',false);
 }finally{entering=false;}
}
const palette={forest:'#41695a',moon:'#484779',badlands:'#8d574a',desert:'#9a713d',cloudlake:'#4f6b80'};
for(const v of available){const b=document.createElement('button');b.type='button';b.style.setProperty('--tint',palette[v.id]||'#41695a');
 b.append(Object.assign(document.createElement('strong'),{textContent:v.title}),Object.assign(document.createElement('span'),{textContent:v.subtitle}));b.onclick=()=>enter(v);cards.append(b);}
const link=Object.assign(document.createElement('a'),{textContent:'從天后宮出發',href:'./?v=35.9.23&world=1&zone=forest&spot=temple'});link.className='mainlink';cards.append(link);
const square=Object.assign(document.createElement('a'),{textContent:'小鎮・聖誕廣場',href:'./?v=35.9.23&world=1&zone=forest&spot=xmas&time=night'});square.className='mainlink';cards.append(square);
const guide=Object.assign(document.createElement('a'),{textContent:'進度與逐區驗收',href:'進度與驗收.md'});guide.className='mainlink';cards.append(guide);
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
  const water=zoneId==='cloudlake'&&h<.98;ctx.fillStyle=water?'#244a65':'hsl('+hue+','+saturation+'%,'+shade+'%)';ctx.fillRect(u,v,step+.25,step+.25);
 }
 if(Array.isArray(zone.paths)){ctx.strokeStyle='#e2d5a5';ctx.lineWidth=1.05;for(const path of zone.paths){ctx.beginPath();path.forEach(([u,v],i)=>{const [a,b]=project(u,v);if(i)ctx.lineTo(a,b);else ctx.moveTo(a,b);});ctx.stroke();}}
 ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 zone.landmarks.forEach((loc,i)=>{if(!Number.isFinite(loc.x)||!Number.isFinite(loc.z))return;const [a,b]=project(loc.x,loc.z);ctx.fillStyle='#f2d59a';ctx.beginPath();ctx.arc(a,b,6.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#172b32';ctx.fillText(String(i+1),a,b+.25);});
 const [u,v]=project(x,z);ctx.strokeStyle='#fffefa';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(u,v,4.1,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fffefa';ctx.fillText('北 ↑',W-17,12);
}
$('#again').onclick=()=>entry?.id==='desert'&&enter(entry);
let phaseGoal35=0,appliedPhase35=-1;
let demoElapsed35=0,demoLast35=0;
function cycle35(now){
 if(query.get('demo')!=='shadow')return (Date.now()/1000%1440)/1440;
 if(demoLast35)demoElapsed35+=clamp(now-demoLast35,0,100);
 demoLast35=now;
 // Preview only. Sweep the afternoon in both directions without a time jump.
 return .258+.11*(1-Math.abs(1-(demoElapsed35/46000)%2));
}
function updateSky35(now){
 const sky=zone.skyDome;
 const p=phaseGoal35===3?sky.sampleCycle35(cycle35(now),now):sky.samplePhase35(phaseGoal35,now);
 if(p!==appliedPhase35){
  zone.setPhase(p,sky.clock35);appliedPhase35=p;forestNight=p>=1.75;
  zone.winterLight.value=.51*Math.min(1,p)+.49*Math.max(0,p-1);
 }else if(sky.clock35!==sky.orbit35)zone.updateOrbit35(sky.clock35);
 if(sky.shadowDue35(now))renderer.shadowMap.needsUpdate=true;
}
function changePhase(t){
 if(zoneId!=='forest')return;
 phaseGoal35=t;demoLast35=0;
 updateSky35(performance.now());
 ['day','dusk','night','autoTime35'].forEach((id,i)=>$('#'+id).setAttribute('aria-pressed',String(t===i)));
}
function changeWinter(on){
 if(zoneId!=='forest')return;
 zone.setWinter(on);
 $('#winter').setAttribute('aria-pressed',String(on));
 $('#winter').textContent=on?'停雪':'下雪';
 renderer.shadowMap.needsUpdate=true;
}
['day','dusk','night','autoTime35'].forEach((id,t)=>$('#'+id).onclick=()=>changePhase(t));
$('#winter').onclick=()=>changeWinter(!zone.winterTarget35);

// V24 colour response, applied only to this scene. No global chunk mutation.
// West park. All dimensions are metres. Keep these sockets in lockstep
// with TW.water and the nearest-hole selection in the fishing controller.
function westIcePond35(T,phase,clock){
 const holes=[[-.503,-.295],[.395,.197],[-.144,.525]],tau=Math.PI*2;
 let seed=2829;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 // The ice plate and all its inclusions are painted once, only in winter.
 const sheet=document.createElement('canvas');sheet.width=sheet.height=512;
 const ctx=sheet.getContext('2d');ctx.translate(256,256);ctx.scale(100,100);
 function wash(x,z,r,stops){
  const g=ctx.createRadialGradient(x,z,0,x,z,r);
  stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));
  ctx.fillStyle=g;ctx.fillRect(x-r,z-r,2*r,2*r);
 }
 wash(-.16,.05,4.1,['#499fbf','#70cad9','#abdef0','#b0dcf3','#96c1d9']);
 for(let i=0;i<60;i++){
  const x=rand()*4.8-2.4,z=rand()*4.4-2.2;
  wash(x,z,.25+rand()*.73,[i%3?'rgba(210,255,247,.17)':'rgba(27,100,179,.21)','rgba(156,221,240,0)']);
 }
 ctx.save();ctx.rotate(-.48);
 for(const [x,r] of [[-2,.04],[-1.74,.15],[-.54,.025],[.65,.24],[1.13,.047],[1.28,.024]]){
  const shine=ctx.createLinearGradient(x-r,0,x+r,0);
  shine.addColorStop(0,'rgba(218,253,252,0)');shine.addColorStop(.82,'rgba(222,255,248,.21)');shine.addColorStop(1,'rgba(239,254,255,.08)');
  ctx.fillStyle=shine;ctx.fillRect(x-r,-3,2*r,6);
 }
 ctx.restore();
 function fissure(x,z,a,len,w){
  for(let i=0;i<6;i++){
   const d=len*(.08+.16*rand()),b=a+(rand()-.5)*.95;
   const X=x+d*Math.cos(b),Z=z+d*Math.sin(b);
   ctx.lineWidth=w*(1-i*.142);ctx.strokeStyle='rgba(235,255,255,.76)';
   ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(X,Z);ctx.stroke();x=X;z=Z;
   if(w>.012&&i===2)fissure(x,z,b+.9,len*.33,.009);
  }
 }
 for(let i=0;i<17;i++){
  const a=tau*(i+.3*rand())/17;
  fissure(2.03*Math.cos(a),1.86*Math.sin(a),a+Math.PI+.6*(rand()-.5),.27+.67*rand(),.011+.012*rand());
 }
 for(let i=0;i<31;i++){
  const x=rand()*3.7-1.85,z=rand()*3.3-1.65;
  for(let j=0;j<6;j++){
   const r=.007+rand()*.032;
   ctx.beginPath();ctx.arc(x+.22*rand(),z+.32*rand(),r,0,tau);
   ctx.fillStyle='rgba(53,118,163,.20)';ctx.fill();
   ctx.strokeStyle='rgba(222,254,255,.61)';ctx.lineWidth=.007;ctx.stroke();
  }
 }
 for(const [x,z] of holes){
  wash(x,z,.47,['#116081','#449fbb','rgba(177,240,245,.92)','rgba(189,238,244,.04)']);
  for(let i=0;i<4;i++)fissure(x,z,i*1.62+rand()*.56,.37+rand()*.3,.015);
 }
 const art=new T.CanvasTexture(sheet);art.flipY=false;
 const pos=[],tint=[],uv=[],kinds=[],ix=[];
 function vertex(x,y,z,c,kind=0,u=.5,v=.5){
  pos.push(x,y,z);uv.push(u,v);kinds.push(kind);
  tint.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);
  return kinds.length-1;
 }
 function ring(n,point){return Array.from({length:n},(_,i)=>point(i*tau/n,i));}
 function stitch(a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   ix.push(a[i],a[j],b[i],a[j],b[j],b[i]);
  }
 }
 const outline=a=>1+.037*Math.sin(3*a+.2)+.024*Math.sin(5*a+1.1)+.013*Math.cos(9*a);
 const edge=ring(80,a=>[2.11*Math.cos(a)*outline(a),1.91*Math.sin(a)*outline(a)]);
 const mouths=holes.map(([x,z],j)=>ring(28,a=>{
  const r=.213+.006*Math.cos(7*a+j)+.004*Math.sin(5*a);
  return [x+r*Math.cos(a),z+r*Math.sin(a)];
 }));
 const contour=points=>points.map(([x,z])=>new T.Vector2(x,z));
 for(const [x,z] of [edge,...mouths].flat())vertex(x,.227,z,0xffffff,1,.5+x/5.12,.5+z/5.12);
 for(const tri of T.ShapeUtils.triangulateShape(contour(edge),mouths.map(contour)))ix.push(...tri);
 // A layered lip of compacted ice and a low, irregular snowbank.
 let prev;
 for(const [w,h,c] of [[-.104,.229,0x9fd7e2],[-.046,.242,0x73b0c9],[.012,.268,0xabcbdc],[.102,.298,0xdee9ef],[.215,.23,0xc8daec],[.34,.086,0xacc3dc],[.43,-.025,0x91a6c2]]){
  const r=ring(80,(a,i)=>{
   const [x,z]=edge[i],lump=.5+.27*Math.sin(5*a+.8)+.15*Math.cos(12*a)+.08*Math.sin(19*a);
   const u=w*(.66+.54*lump);
   return vertex(x+u*Math.cos(a),h+(w>0?.135*(lump-.46):0),z+u*Math.sin(a),c);
  });
  if(prev)stitch(prev,r);prev=r;
 }
 for(const [j,[x,z]] of holes.entries()){
  let last;
  for(const [scale,h,col] of [[1.34,.228,0xbbe5eb],[1.16,.244,0xd8eff4],[1,.248,0x9cdce8],[.943,.217,0x4895b1],[.916,.188,0x256480]]){
   const lip=ring(28,(a,i)=>{
    const [X,Z]=mouths[j][i];
    return vertex(x+(X-x)*scale,h+((h>.235)?.008*Math.sin(7*a+j):0),z+(Z-z)*scale,col);
   });
   if(last)stitch(last,lip);last=lip;
  }
  const center=vertex(x,.19,z,0x123e5a,2,0,0);
  const water=ring(28,(a,i)=>{
   const [X,Z]=mouths[j][i];
   return vertex(x+.926*(X-x),.19,z+.926*(Z-z),0x226684,2,Math.cos(a),Math.sin(a));
  });
  for(let i=0;i<28;i++)ix.push(center,water[i],water[(i+1)%28]);
 }
 // Faceted stones with snow caps along the rear bank, away from the cast.
 function boulder(x,y,z,w,h,d,rock){
  let last;const n=9,rot=rand()*tau;
  for(const [r,t,c] of [[.78,0,0x617c9b],[1,.32,rock?0x617e96:0xa0b9d3],[.88,.64,rock?0x819db1:0xb9cfe2],[.82,.72,0xc3d6e8],[.58,.94,0xdce6ed],[.08,1,0xe4ebf0],[0,1,0xe4ebf0]]){
   const row=ring(n,a=>vertex(x+w*r*Math.cos(a+rot),y+h*(t+.054*r*Math.sin(3*a+rot)),z+d*r*Math.sin(a+rot),c));
   if(last)stitch(last,row);last=row;
  }
 }
 for(const [a,w,h] of [[3.68,.33,.27],[3.87,.37,.49],[4.14,.26,.28],[5.6,.34,.39],[5.87,.23,.25],[1.94,.19,.17]]){
  boulder(2.27*outline(a)*Math.cos(a),.105,2.1*outline(a)*Math.sin(a),w,h,.84*w,true);
 }
 for(let i=0;i<24;i++){
  const a=rand()*tau,r=.078+.13*rand();
  boulder(2.03*outline(a)*Math.cos(a),.211,1.88*outline(a)*Math.sin(a),r,.046+.06*rand(),r*.69,false);
 }
 const geo=new T.BufferGeometry();
 for(const [k,a,d] of [['position',pos,3],['ink',tint,3],['uv',uv,2],['kind',kinds,1]])geo.setAttribute(k,new T.Float32BufferAttribute(a,d));
 geo.setIndex(ix);geo.computeBoundingSphere();
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{plate:{value:art},phase,tm:clock},
  vertexShader:`attribute vec3 ink;attribute float kind;varying vec3 tint,local;varying vec2 tex;varying float k;
   void main(){local=position;tint=ink;tex=uv;k=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D plate;uniform float phase,tm;varying vec3 tint,local;varying vec2 tex;varying float k;
   void main(){
    vec3 c=tint;
    if(k>.5&&k<1.5)c=texture2D(plate,tex).rgb;
    if(k>1.5){
     float a=length(tex),wave=sin(18.*a-2.5*tm+local.x*5.);
     float rim=smoothstep(.5,.98,a)*(.63-.33*tex.y);
     c+=vec3(.16,.34,.36)*rim;
     c+=vec3(.19,.36,.42)*smoothstep(.82,1.,wave)*(.23+.64*abs(tex.y))*(1.-a);
    }
    c*=mix(mix(vec3(1.),vec3(.97,.85,.83),min(1.,phase)),vec3(.43,.55,.76),max(0.,phase-1.));
    gl_FragColor=vec4(c,1.);
   }`
 });
 mat.userData.noSnow=1;mat.addEventListener('dispose',()=>art.dispose());
 const pond=new T.Mesh(geo,mat);
 pond.name='西公園・冬季冰釣池';pond.userData.noMerge=1;pond.userData.mapKeep=1;
 return pond;
}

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
 const decor=[],actors23=[];
 let icePond35,flakes,loading=false,retryAt=0;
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
     if(winter11>.001){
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
      #ifdef PARK_ROOF35
       // Roof catches snow. Keep the covered bench and boards dry.
       if(place11.y<2.86)weight=0.;
      #endif
      if((abs(place11.x)<23.&&abs(place11.z)<15.&&place11.y<4.) ||
         (place11.x>37.26&&place11.x<60.78&&place11.z> -39.78&&place11.z< -15.24&&place11.y<7.9))weight=0.; // (12/25 主委「下雪這塊地為啥不會積雪」: the main street's last stretch to the bridge takes snow again, like the rest of the road)
      if(place11.y<3.8&&place11.x>=-63.6&&place11.x<=-44.4&&place11.z>=-36.2&&place11.z<=-19.)weight=0.;
      if(place11.y<4.&&abs(place11.x)<23.2&&place11.z< -31.5&&place11.z> -41.5)weight=0.;
      if(place11.y<4.&&abs(place11.x)<10.08&&place11.z< -41.5&&place11.z> -47.9)weight=0.;
      if(place11.y<-.39 || max(diffuseColor.r,diffuseColor.b)>1.1)weight=0.;
      #ifdef SHORE_GROUND_28
       if(place11.z>63.8){
        float sx=place11.x;
        float edge28=100.+4.*sin(sx*.045+1.)+2.*sin(sx*.11+.3)+max(0.,abs(sx)-70.)*.12;
        float sand28=1.-smoothstep(-1.8,.35,place11.z-edge28+.26*stoneNoise(place11.xz*1.44));
        weight=.984*sand28*smoothstep(.08,.55,up11);
       }
      #endif
      // Snow albedo is linear. Keep headroom for sunlight before sRGB output.
      vec3 cap35=mix(vec3(.392,.454,.559),vec3(.611,.704,.813),dusk18);
      vec3 frost16=mix(vec3(.202,.264,.421),cap35,smoothstep(.04,.98,top));
      // Keep the subtle value of the surface below the drift, without recolouring the snow.
      float bed35=dot(diffuseColor.rgb,vec3(.23,.66,.11));
      float drift35=.086*(smoothstep(.045,.50,bed35)-.5);
      #ifdef FOREST_TRAIL_27
       drift35+=.153*(rubble-.5)+.064*(fleck9-.5)+.047*velvetEdge;
      #endif
      #ifdef SHORE_GROUND_28
       drift35+=.154*(stoneNoise(place11.xz*.48)-.5)+.045*cloudy22+.036*grain22;
      #endif
      frost16+=vec3(.66,.53,.35)*drift35;
      #ifdef FOREST_TRAIL_27
       weight*=1.-.49*trail;
      #endif
      float rim18=1.-smoothstep(.27,.96,top);
      frost16*=1.-.096*rim18;
      diffuseColor.rgb=mix(diffuseColor.rgb,frost16,weight*winter11);
     }`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      if(winter11>.001){
       reflectedLight.directSpecular*=1.-winter11;
       reflectedLight.indirectSpecular*=1.-winter11;
      }`)
  }
  m.needsUpdate=true
 })
}
const fall35={value:0},gust35={value:0},wind35={value:0},drop35={value:0};
function snowflakes(){
 let g=new T.BufferGeometry(),pts=[],seed=134
 function rand(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<1850;i++)pts.push(rand()*26,rand()*16,rand()*26)
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 let m=new T.ShaderMaterial({uniforms:{tm,fall35,gust35,wind35,drop35},transparent:true,depthWrite:false,vertexShader:`
 uniform float tm,fall35,gust35,wind35,drop35;varying float fade;varying float gust;
 void main(){
 vec3 p=position;
 p.x+=.55*sin(tm*.75+p.y)+wind35;p.z+=.46*cos(tm*.56+position.x)+.28*wind35;
 p.y-=drop35*(.57+.44*fract(position.x*.84));
 p=mod(p-cameraPosition+vec3(13.,8.,13.),vec3(26.,16.,26.))-vec3(13.,8.,13.);
 float d=length(p);
 gust=gust35;
 float seed35=fract(position.z*8.52+position.y*3.76);
 float visible35=1.-smoothstep(fall35*.92,fall35*.92+.12,seed35);
 fade=visible35*min(1.,fall35*2.)*(.75+.22*gust35)*smoothstep(.76,1.8,d)*(1.-smoothstep(9.,12.8,d))*(1.-smoothstep(6.,8.,abs(p.y)));
 vec3 underRoof35=cameraPosition+p;
 ${(zone.roofs35||[]).map(box=>{
  const [a,b,c,d,h]=box.map(n=>n.toFixed(3));
  return `if(underRoof35.y<${h}&&underRoof35.x>=${a}&&underRoof35.x<=${b}&&underRoof35.z>=${c}&&underRoof35.z<=${d})fade=0.;`
 }).join('\n')}
 if(underRoof35.y<3.&&all(lessThan(abs(underRoof35.xz-vec2(12.,-124.)),vec2(2.12))))fade=0.;
 gl_PointSize=clamp(24./max(d,.5),1.8,7.5)*(1.+.48*gust35);
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
 }`,fragmentShader:`varying float fade;varying float gust;
 void main(){
  vec2 v=gl_PointCoord-.5;
  v.x+=gust*.42*v.y;v.y*=1.-.27*gust;
  float t=length(v);
  gl_FragColor=vec4(.84,.89,.96,fade*(1.-smoothstep(.16,.5,t)));}`})
 flakes=new T.Points(g,m);flakes.frustumCulled=false;flakes.renderOrder=15;scene.add(flakes);zone.water35?.omit(flakes);zone.omitSea35?.(flakes)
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
  const flower23=TOWNB.find(b=>b.key==="tw:flower");
  xmPut("santa",44.1,-92.4,1.75,Math.atan2((flower23?.x??25)-44.1,(flower23?.z??-94.6)+92.4));  xmPut("elf",43.2,-96.6,1.1,.5); xmPut("snowman",59.0,-96.6,1.7,-Math.PI/2);
 }
function xmString(W,B,a,b,sag){ const n=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.55)); let prev=null;
  for(let i=0;i<=n;i++){ const t=i/n, p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]; if(prev) W.push(...prev,...p); prev=p; if(i>0&&i<n) B.push(p); } }
function xmLights(m){ const W=[], B=[], T0=[47.2,8.1,-93.4];
   const ends=[];
  TOWNB.forEach(b=>{ if(b.deco||b.axis!=="x") return; if(b.row==="oS"&&b.x>34&&b.x<60) ends.push([b.x,Math.max(3.4,Math.min(b.fl||1,3)*3.05-.35),b.z-(b.d||7)+.05]); if(b.row==="hN2"&&!window.MZ_HM&&b.x>34&&b.x<61) ends.push([b.x,Math.max(2.6,Math.min(b.fl||1,2)*3.05-.4),b.z+(b.d||5.5)-.05]); });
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
 if(k==='santa'||k==='elf')actors23.push({mesh,k})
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
    root.visible=false;scene.add(root);decor.push(root);zone.water35?.omit(root);
   }
   model.traverse(o=>{if(o.isMesh&&!used.has(o.geometry))o.geometry.dispose();});
   renderer.shadowMap.needsUpdate=true;
  }catch(e){console.error(e);loading=false;retryAt=performance.now()+8000;if(scene===activeScene())tell('稍後再試載入聖誕廣場。');}
 }
 // Install once during entry. Changing weather only adjusts uniforms, never rebuilds the forest.
 frost();snowflakes();flakes.visible=false;
 let manual35=false;
 zone.snowWeather35=(amount,fall,gust)=>{
  // Older town modules invalidate reflections in snowState. Signal a change
  // only when cover crosses halfway, while frost itself fades every frame.
  const wasCovered=snow.value>=.5;
  snow.value=amount;
  if(wasCovered!==(amount>=.5))zone.snowState?.(amount>=.5);
  fall35.value=fall;gust35.value=gust;
  if(!fall)flakes.visible=false;
 };
 zone.setWinter=(on,instant=false)=>{
  zone.winterTarget35=!!on;
  manual35=!instant;
  if(instant)zone.snowWeather35(on?1:0,on ? .57 : 0,0);
  if(on&&zone.combined&&!icePond35){
   icePond35=westIcePond35(T,zone.skyDome.material.uniforms.phase,tm);
   icePond35.position.set(22,zone.ground(22,-127.6),-127.6);
   scene.add(icePond35);zone.water35?.omit(icePond35);
  }
  if(icePond35)icePond35.visible=on;
  zone.onContextRestored?.();
 };
 const before=zone.update;
 zone.update=function(t,dt,cam,r){
  // The interactive quest character can finish loading after the preview mesh.
  for(const {mesh,k} of actors23)mesh.visible=!window.MZ_XMAS?.anim?.some(a=>a.k===k);
  const atTown=zone.combined&&Math.hypot(cam.position.x-47.2,cam.position.z+93.4)<88;
  // MZ_XMASOFF: the square's tree, gifts and strings are put away after Christmas.
  if(!loading&&!window.MZ_XMASOFF&&performance.now()>=retryAt&&(atTown||zone.winterTarget35))christmas();
  for(const o of decor)o.visible=(o.userData.center.y<10||zone.winterTarget35)&&o.userData.center.distanceToSquared(cam.position)<86*86;
  if(manual35){
   const target=zone.winterTarget35?1:0;
   const ease=(a,b,k)=>Math.abs(a-b)<.004?b:b+(a-b)*Math.exp(-dt*k);
   zone.snowWeather35(ease(snow.value,target,target ? .49 : .38),ease(fall35.value,target*.57,1.04),0);
  }
  if(icePond35?.visible||fall35.value)tm.value=t;
  if(fall35.value){
   const step=Math.min(.09,dt);
   wind35.value+=step*(.24+gust35.value*(3.3+.67*Math.sin(t*.91)));
   drop35.value+=step*(1+gust35.value*1.55);
   const {x,y,z}=cam.position;
   flakes.visible=!(zone.underRoof35?.(x,y,z)||Math.abs(x)<23&&Math.abs(z)<15&&y<7||Math.abs(x)<10.08&&z< -31.5&&z> -47.89&&y<7.77||Math.abs(x)>10.2&&Math.abs(x)<23.2&&z> -41.5&&z< -31.5&&y<5.2||x>37.26&&x<60.78&&z> -39.78&&z< -15.24&&y<10);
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
 if(!zone||!atlas.hidden||contextPaused||document.hidden)return;
 if(e.metaKey||e.ctrlKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
 const key=gameKey(e);
 if(key==='escape'){e.preventDefault();openAtlas();return;}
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
const requested=new URLSearchParams(location.search).get('zone');if(requested){const match=available.find(v=>v.id===requested);if(match)enter(match,{spot:new URLSearchParams(location.search).get('spot')});}
})();
