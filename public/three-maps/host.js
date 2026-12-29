/* 雲湖接進小鎮（主委 12/29 22:13「上線要跟丘陵一樣」、22:20「介面請還原成我本來遊戲的介面」）。
   做法跟望月丘陵一樣：雲湖和四幅畫是小鎮東邊很遠的地方（每張地圖隔 1000 公尺），人物、走路、鏡頭、包包、連線都是小鎮的。
   先畫雲湖的場景，再把小鎮的人（自己、其他玩家、名字、泡泡）疊上去。
   看劇情、小遊戲、進畫的時候（EM.cine）只畫雲湖，不會有人擋在鏡頭前面。
   雲湖的程式照原本的檔案載入（index.html 的清單），walker.js 看到 YUNHU_EMBED 就改用這裡給的位置和鏡頭。 */
window.YunhuHost=E=>{'use strict';
const {T,renderer,scene,camera}=E,V=E.view,BASE='/three-maps/',me=E.me,{sin,cos,abs,min,max,hypot,PI}=Math;
const OX={cloudlake:6000,shuge:7000,taiye:8000,qianli:9000,bian:10000,zhulin:11000},IDS=Object.keys(OX);
let ox=6000,zone=null,id=null,lsc=null,lit=null,loading=null,held=false,on=false,EM=null,busy=false,cover=null,err=null;
const b0=new T.Vector3(),bq=new T.Quaternion();
/* ---------- 給 walker.js 用的 ---------- */
function hold(h){if(h===held)return;held=h;if(h){E.release();const p=me();p.path=[];p.target.copy(p.pos);window.MZ_HOLD=true}else window.MZ_HOLD=false}
function build(root){return {root,base:BASE,renderer,cine:false,
 camera(c){const u=c.userData;c.copy(camera,false);c.userData=u;c.position.x-=ox;c.updateProjectionMatrix();c.updateMatrixWorld(true)},
 pull(){const p=me().pos;return [p.x-ox,p.y,-V.yaw,(.22-V.pitch)/.8]},
 push(x,z,yaw,pitch){const p=me();if(x!=null){const wx=x+ox,far=hypot(p.pos.x-wx,p.pos.y-z);if(far>.0005){p.pos.set(wx,z);p.target.set(wx,z);p.path=[]}if(far>3){const y=ground(wx,z);p.gy=0;p.root.position.set(wx,y,z);E.focus.set(wx,y+1,z)}}
  if(yaw!=null)V.yaw=-yaw;if(pitch!=null)V.pitch=max(-.2,min(.95,.22-pitch*.8));
  if(x!=null&&zone){const y=E.focus.y,d=V.dist,k=cos(V.pitch);camera.position.set(E.focus.x+sin(V.yaw)*d*k,y+sin(V.pitch)*d+.3,E.focus.z+cos(V.yaw)*d*k);camera.lookAt(E.focus);camera.updateMatrixWorld(true)}},
 before(c,cam,h){hold(h);if(cam){c.fov=63;c.near=.15;c.far=900;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}b0.copy(c.position);bq.copy(c.quaternion)},
 after(c){return b0.distanceToSquared(c.position)>4e-6||bq.angleTo(c.quaternion)>.002},
 onZone(i,z,s){id=i;ox=OX[i]||6000;zone=z;lsc=s;activate()},
 toast:s=>E.toast(s,3200),fail(e){err=e;E.toast('雲湖載入失敗：'+String(e&&e.message||e).slice(0,60),4200)},home:()=>leave()}}
/* ---------- 地面和走路（世界座標） ---------- */
const ground=(x,z)=>{if(!zone)return 0;const g=zone.ground(x-ox,z);return Number.isFinite(g)?g:0};
const walk=(x,z)=>{if(!zone||!EM)return false;const lx=x-ox;if(!EM.walk(lx,z))return false;const p=me().pos;return hypot(p.x-x,p.y-z)>1.3||abs(zone.ground(lx,z)-zone.ground(p.x-ox,p.y))<.95};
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
 const L=[...d.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')).filter(s=>!/^(three\.min|load|task|routes)\.js|^bad\//.test(s)&&!(/flutekit/.test(s)&&window.FluteKit));
 for(const s of L)await add('script',{src:at(s),async:false});
 await add('link',{rel:'stylesheet',href:at('host.css?v=2')});
 if(!EM.enter)throw Error('雲湖程式沒有載入');return EM})().catch(e=>{loading=null;document.getElementById('yunhuRoot')?.remove();throw e}))}
/* ---------- 進去、出來 ---------- */
function curtain(t){cover?.remove();cover=document.createElement('div');cover.id='yhCover';cover.innerHTML='<span></span><i></i>';cover.firstChild.textContent=t;document.body.append(cover)}
function uncover(){const c=cover;if(!c)return;cover=null;c.classList.add('off');setTimeout(()=>c.remove(),900)}
function place(){const b=document.getElementById("mmBox")?.getBoundingClientRect();if(b&&b.height)document.body.style.setProperty("--yhTop",Math.round(b.bottom+8)+"px")}addEventListener("resize",()=>{if(on)setTimeout(place,300)});function region(k){if(k)place();E.RGX.k=k;window.MZ_REGION=k||undefined;document.body.classList.toggle('inYunhu',!!k)}
let keepFar=0;
function activate(){if(!on){on=true;hook();keepFar=camera.far;camera.far=900;camera.updateProjectionMatrix();lights(true);if(E.MAPX.gw)E.MAPX.gw.visible=false;region('cloudlake')}
 V.dist=id==='shuge'?3.2:4.6;setTimeout(()=>{if(on)E.peers()},0)}
async function go(){if(busy||on)return false;busy=true;err=null;curtain('正在前往雲湖…');try{E.stand();await load();await EM.enter('cloudlake');if(!on||err)throw err||Error('雲湖沒有打開');let n=5;await new Promise(r=>{const f=()=>--n?requestAnimationFrame(f):r();requestAnimationFrame(f)});return true}catch(e){console.warn('雲湖',e);if(on)leave();else E.toast('雲湖暫時打不開，等一下再試一次',3600);return false}finally{busy=false;uncover()}}
function leave(){if(!on)return;const [x,z,yaw]=E.land();hold(false);on=false;region(null);lights(false);camera.far=keepFar;camera.updateProjectionMatrix();if(E.MAPX.gw)E.MAPX.gw.visible=true;zone=lsc=id=null;const p=me();p.pos.set(x,z);p.target.set(x,z);p.path=[];p.gy=0;const y=E.home(x,z);p.root.position.set(x,y,z);E.focus.set(x,y+1,z);V.yaw=yaw;V.dist=4.6;try{EM.leave()}catch(e){console.warn(e)}E.peers();E.refresh()}
/* ---------- 畫面：先雲湖，再把人疊上去 ---------- */
let hooked=false;function hook(){if(hooked)return;hooked=true;const P0=renderer.render;let inside=0,last=0;
 renderer.render=function(s,c){if(!on||inside||s!==scene||c!==camera||!lsc)return P0.call(this,s,c);inside=1;const M=E.MAPX,sky=E.sky(),W=window.MZ_MEM35||{};
  const k={sv:sky?.visible,bg:scene.background,fog:scene.fog,ac:this.autoClear,tm:this.toneMapping,se:this.shadowMap.enabled,st:this.shadowMap.type,au:this.shadowMap.autoUpdate,z:M.zone,gv:M.gw&&M.gw.visible};
  try{const gy=ground(camera.position.x,camera.position.z)+.35;if(camera.position.y<gy){camera.position.y=gy;camera.updateMatrixWorld(true)}
   W.cfg='y';this.toneMapping=T.NoToneMapping;this.shadowMap.enabled=true;this.shadowMap.type=T.PCFSoftShadowMap;this.shadowMap.autoUpdate=false;
   try{EM.animate(performance.now())}catch(e){if(!err){err=e;console.error('雲湖畫面',e)}}
   this.toneMapping=k.tm;this.shadowMap.enabled=k.se;this.shadowMap.type=k.st;this.shadowMap.autoUpdate=k.au;
   document.body.classList.toggle('yhCine',!!EM.cine);if(EM.cine||!on||!lsc)return;
   lightSync();if(sky)sky.visible=false;W.cfg='Y';scene.background=null;scene.fog=lsc.fog;this.autoClear=false;M.zone=null;if(M.gw)M.gw.visible=false;return P0.call(this,s,c)
  }finally{W.cfg='w';if(sky)sky.visible=k.sv;scene.background=k.bg;scene.fog=k.fog;this.autoClear=k.ac;this.toneMapping=k.tm;this.shadowMap.enabled=k.se;this.shadowMap.type=k.st;this.shadowMap.autoUpdate=k.au;M.zone=k.z;if(M.gw)M.gw.visible=on?k.gv:true;inside=0}}}
/* ---------- 小地圖、大地圖：從能走的地方畫出來 ---------- */
const MP={};
function chart(){if(!zone||!EM?.walk)return null;let m=MP[id];if(m)return m;const [w,e,n,s]=zone.bounds,st=max(.6,Math.sqrt((e-w)*(s-n)/40000)),W=Math.ceil((e-w)/st),H=Math.ceil((s-n)/st),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const g=cv.getContext('2d'),im=g.createImageData(W,H),z0=zone,i0=id;m=MP[id]={cv,w,n,st,W,H,ok:false};let r=0;
 (function go(){if(zone!==z0){if(r<H)delete MP[i0];return}const t=performance.now();while(r<H&&performance.now()-t<5){for(let c=0;c<W;c++){const x=w+(c+.5)*st,z=n+(r+.5)*st,k=(r*W+c)*4;let ok=false;try{ok=EM.walk(x,z)}catch(e){}const q=ok?[222,204,158]:[47,92,92];im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=255}r++}g.putImageData(im,0,0);if(r<H)setTimeout(go,30);else m.ok=true})();return m}
function names(g,X,Y,f,pad){g.font='900 '+f+'px "LXGW WenKai TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=f*.3;g.strokeStyle='rgba(26,15,9,.9)';g.fillStyle='#fff1c8';const put=[];
 for(const o of zone.landmarks||[]){if(!o.name)continue;const [a,b]=o.marker||[o.x,o.z],nm=o.name.split('・')[0],x=X(a),y=Y(b),hw=nm.length*f*.5;if(pad&&!pad(x,y))continue;if(put.some(q=>abs(q[0]-x)<q[2]+hw&&abs(q[1]-y)<f*1.15))continue;put.push([x,y,hw]);g.strokeText(nm,x,y);g.fillText(nm,x,y)}}
function mini(g,w,h,arrow){g.fillStyle='#2f5c5c';g.fillRect(0,0,w,h);const m=chart();if(!m)return;const p=me(),k=w/52,X=x=>w/2+(x-(p.pos.x-ox))*k,Y=z=>h/2+(z-p.pos.y)*k;g.imageSmoothingEnabled=true;g.drawImage(m.cv,X(m.w),Y(m.n),m.W*m.st*k,m.H*m.st*k);names(g,X,Y,w/9.5,(x,y)=>y<h*.8&&!(y<h*.18&&x>w*.3));arrow(g,w/2,h/2,PI-p.rotY,w/15,'#ffe14a')}
let big=null;function atlas(arrow){big?.remove();const m=chart();if(!m)return;const o=big=document.createElement('div');o.id='yhMap';o.innerHTML='<div class="hd"><b></b><button type="button">關閉</button></div><canvas></canvas>';o.querySelector('b').textContent=(id==='cloudlake'?'雲湖':zone.title||'畫中')+'・點一下就走過去';document.body.append(o);
 const c=o.querySelector('canvas'),g=c.getContext('2d');let S=1,ax=0,ay=0;const draw=()=>{if(big!==o||!zone)return o.remove();const r=c.getBoundingClientRect(),d=min(2,devicePixelRatio||1);if(c.width!==Math.round(r.width*d)){c.width=Math.round(r.width*d);c.height=Math.round(r.height*d)}S=min(c.width/(m.W*m.st),c.height/(m.H*m.st));ax=(c.width-m.W*m.st*S)/2;ay=(c.height-m.H*m.st*S)/2;g.fillStyle='#1c3b3c';g.fillRect(0,0,c.width,c.height);g.drawImage(m.cv,ax,ay,m.W*m.st*S,m.H*m.st*S);const X=x=>ax+(x-m.w)*S,Y=z=>ay+(z-m.n)*S;names(g,X,Y,15*d);const p=me();arrow(g,X(p.pos.x-ox),Y(p.pos.y),PI-p.rotY,9*d,'#ffe14a');setTimeout(draw,300)};draw();
 const end=()=>{o.remove();if(big===o)big=null};o.querySelector('button').onclick=end;c.onclick=e=>{const r=c.getBoundingClientRect(),q=c.width/r.width,x=((e.clientX-r.left)*q-ax)/S+m.w,z=((e.clientY-r.top)*q-ay)/S+m.n;for(let a=0;a<49;a++){const R=a?1+Math.floor((a-1)/12)*1.2:0,u=x+cos(a)*R,v=z+sin(a)*R;if(EM.walk(u,v)){end();E.walkTo(u+ox,v);return}}E.toast('那裡走不過去',1500)}}
return {mini,atlas,get on(){return on},get id(){return id},get ox(){return ox},get err(){return err},IDS,ground,walk,go,leave,load,get EM(){return EM},
 bounds:()=>zone?zone.bounds:[-90,90,-90,90],
 /* 在屋子裡（畫閣）鏡頭不要穿過牆 */open:(x,z)=>id!=='shuge'||!zone||(b=>x-ox>b[0]+.2&&x-ox<b[1]-.2&&z>b[2]+.2&&z<b[3]-.2)(zone.bounds),
 area:x=>x>=5600&&x<11600?2+Math.round((x-6000)/1000):0}
};
