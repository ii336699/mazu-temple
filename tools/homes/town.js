/* ===== 每塊地原本的樣子：只用木頭石頭的設計，所以不用錢。每戶不一樣，但永遠一樣 ===== */
const rng=n=>{let q=n*7907+13;return()=>((q=q*16807%2147483647)/2147483647);};
const FREEOF=L=>L.map((q,i)=>i).filter(i=>!L[i].c[2]&&!L[i].del);
const FREE={wall:FREEOF(WALL),win:FREEOF(WIN),door:FREEOF(DOOR),roof:FREEOF(ROOF),bal:FREEOF(BAL),awn:FREEOF(AWN),dec:FREEOF(DEC).filter(i=>i!==4),fence:FREEOF(FENCE),item:FREEOF(ITEM).filter(i=>i!==3)};
const GIFT=[0,1,2,3,5,7,11,12,16,18]; /* 每塊地附一棵樹、一叢灌木 */
function starter(i,tier){ const p=PLOTS[i],r=rng(p.lot+3),o=base0(),J=n=>r()*n|0,pick=L=>L[J(L.length)];o.s=tier||0;o.f=p.fl>1||J(5)<2||tier>1?2:1;o.mir=J(2);
  o.fl.forEach((F,n)=>{F.m=pick(FREE.wall);F.ca=J(3)?WALL[F.m].def:WALLC[J(8)];F.w=pick(FREE.win);F.b=n===1&&J(3)?1+pick(FREE.bal):0;F.a=!n&&J(3)?1+pick(FREE.awn):0;F.d=n?0:1<<4;for(let q=0;q<(n?1:2);q++)if(FREE.dec.length&&J(2))F.d|=1<<pick(FREE.dec);if(n){F.sm[0]=J(3)?n-1:-1;F.sm[1]=n-1;if(n>1){F.sm[2]=1;F.sm[4]=1;}}});
  o.roof=pick(FREE.roof);o.cc=J(3)?ROOF[o.roof].def:ROOFC[J(12)];o.door=pick(FREE.door);o.cd=DOORC[J(10)];o.cb=TRIMC[J(12)];o.fence=J(4)?1+pick(FREE.fence):0;o.gnd=0;o.top=0;o.hx=J(2)?-9:9;o.hz=-1.6-J(3)*.5;clampH(p,o);
  const g=grid(p),c=[],put=(t,s)=>{const k=c.findIndex(q=>!freeCell(p,o,q[0],q[1],t));if(k>=0){const q=c.splice(k,1)[0];o.it.push([t,q[0],q[1],J(8),s,0]);}};for(let a=0;a<g.nx;a++)for(let b=0;b<g.nz;b++)c.push([a,b]);for(let n=c.length-1;n>0;n--){const k=J(n+1);[c[n],c[k]]=[c[k],c[n]];}
  put(pick(GIFT),1);put(23,J(3));if(FREE.item.length&&J(2))put(NT+pick(FREE.item),1);return o; }

/* 基礎外觀（12/28 主委「玩家買房子後 要有一套基礎外觀」）：每個人買到的都是同一套，只有牆、屋頂、門的顏色照地塊輪流，整條街才不會一個顏色。
   粉牆、格子窗、木門、瓦頂、白木籬、門口信箱，院子一棵樹一叢灌木。小房子一層、中房子兩層、大房子三層，大的多一個木陽台 */
const BASEC=[[0xffe3b2,0x306257,0x904729],[0xf1ece0,0xb5442e,0x3f7d63],[0xaccfcc,0x7b3d31,0x643b32],[0xffc499,0x474f64,0x904729],[0xb8d1ac,0x944229,0xb07a48],[0xffdd93,0x3c6971,0x643b32]];
function basic(i,tier){ const p=PLOTS[i],o=base0(),t=tier||0,[a,b,c]=BASEC[i%BASEC.length];o.s=t;o.f=t+1;o.mir=i&1;o.fl=[flr(0,a,0,0,0,1<<4),flr(0,a,0,t>1?1:0,0,0),flr(0,a,0,0,0,0)];
  o.roof=0;o.cc=b;o.door=1;o.cd=c;o.cb=0x643b32;o.top=0;o.fence=1;o.gnd=0;o.hx=i&1?-9:9;o.hz=-2.1;clampH(p,o);
  const g=grid(p),put=(k,ok)=>{let best=null,bd=-1;for(let x=0;x<g.nx;x++)for(let z=0;z<g.nz;z++){if(freeCell(p,o,x,z,k)||o.it.some(q=>Math.abs(q[1]-x)+Math.abs(q[2]-z)<2))continue;const [u,v]=cellPos(p,x,z),far=Math.min(Math.abs(u-o.hx),3.6)-(ok?0:Math.abs(v+1))*.3-Math.abs(v+p.d*.35)*(ok?.2:0);if(far>bd){bd=far;best=[x,z];}}if(best)o.it.push([k,best[0],best[1],0,1,0]);};put(0,1);put(23,0);return o; }

/* ===== 小鎮：近的一戶合成一個模型，遠的全鎮共用簡單零件 ===== */
function Town(parent){ const G=new T.Group(),env=ENV(),MN=patMat(false,env),MNF=patMat(false,env,true),MF=patMat(true,env),MT=GLYPH.mat(env),BK=Buckets(G,true,MF),TS=TreeSet(G,true,env);G.name='天后小鎮・住宅';G.position.y=.045;G.matrixAutoUpdate=false;G.updateMatrix();parent.add(G);
  /* 每種材質先掛一個空的東西：新地圖載入時會替場景裡的材質加上調色和積雪，這樣後來才蓋的房子也有 */
  for(const m1 of [MN,MNF,MF,MT,...Object.values(TS.mats)]){const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));const q=tagM(new T.Mesh(e,m1));q.visible=false;q.name='住宅・材質';G.add(q);}G.updateMatrixWorld(true);
  const homes=[],codes=[],far=[],trs=[],near=new Map(),C=PLOTS.map(p=>{const [x,z]=worldOf(p,0,-p.d/2);return[x,z];}),GR=new Map();
  PLOTS.forEach((p,i)=>{const [cx,cz]=C[i],a=Math.max(p.w/2,p.o[1]/2+Math.abs(p.o[0]-p.x))+1,b=Math.max(p.d/2,p.o[2]-p.d/2)+1;for(let x=Math.floor((cx-a)/8);x<=Math.floor((cx+a)/8);x++)for(let z=Math.floor((cz-b)/8);z<=Math.floor((cz+b)/8);z++){const k=x*1000+z;(GR.get(k)||GR.set(k,[]).get(k)).push(i);}});
  /* 門燈照在地上的光圈和燈旁邊的光暈：全鎮各一次畫完 */
  const LT=(()=>{const n=PLOTS.length,cv=document.createElement('canvas');cv.width=cv.height=96;const x=cv.getContext('2d'),g=x.createRadialGradient(48,48,0,48,48,48);for(const [r,a] of [[0,.95],[.3,.5],[.65,.14],[1,0]])g.addColorStop(r,`rgba(255,184,92,${a})`);x.fillStyle=g;x.fillRect(0,0,96,96);const tx=new T.CanvasTexture(cv);
    const mt=o=>{o.userData.noSnow=1;return o;},pm=mt(new T.MeshBasicMaterial({map:tx,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false})),hm=mt(new T.PointsMaterial({map:tx,size:1.7,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));
    const pg=new T.PlaneGeometry(6.4,5.4);pg.rotateX(-PI/2);const pool=tagM(new T.InstancedMesh(pg,pm,n)),hg=new T.BufferGeometry(),hp=new Float32Array(n*3);hg.setAttribute('position',new T.BufferAttribute(hp,3));const halo=tagM(new T.Points(hg,hm)),M=new T.Matrix4();pool.name='住宅・門口的光';halo.name='住宅・門燈光暈';
    for(const q of [pool,halo]){q.frustumCulled=false;q.visible=false;q.renderOrder=3;q.raycast=()=>{};G.add(q);}
    return{old:true,show(v){pool.visible=halo.visible=v>.02;if(!pool.visible)return;pm.opacity=.4*v;hm.opacity=.7*v;if(!this.old)return;this.old=false;for(let i=0;i<n;i++){const o=homes[i],p=PLOTS[i];if(!o||o.gone){M.makeScale(0,0,0);hp[i*3+1]=-99;}else{const k=o.mir?-1:1,X=o.hx+doorX(o),[a,b]=worldOf(p,X,o.hz+1.5),[c,d1]=worldOf(p,X-k*.98,o.hz+.36);M.makeTranslation(a,.075,b);hp.set([c,2,d1],i*3);}pool.setMatrixAt(i,M);}pool.instanceMatrix.needsUpdate=true;hg.attributes.position.needsUpdate=true;}};})();
  let dirty=true,lx=1e9,lz=0,ly=0,lyaw=9,SOL=[];const st={near:0,seen:0,bakes:0,ms:0};
  function solids(i){ const p=PLOTS[i],o=homes[i],b=[],c=[];if(!o.gone){const [W1,D1]=SIZES[o.s];b.push([o.hx-W1/2-.3,o.hx+W1/2+.3,o.hz-D1-.3,o.hz+.42]);}
    if(o.fence&&!o.gone)for(const [x0,z0,x1,z1] of fenceRuns(p,o))b.push([Math.min(x0,x1)-.2,Math.max(x0,x1)+.2,Math.min(z0,z1)-.2,Math.max(z0,z1)+.2]);
    if(!o.gone)for(const t of o.it){if(t[0]===STEP)continue;const [x,z]=cellPos(p,t[1],t[2]),K0=spec(t[0]);if(isTree(t[0])){if(!K0.pl)c.push([x,z,.36]);continue;}if(K0.far[2]>.25)c.push([x,z,.42*[.78,1,1.25][t[4]]]);}
    SOL[i]=[b,c]; }
  /* 自己的房子不會走進去，院子可以逛；回 undefined＝不是我管的地方 */
  function walk(x,z){ const L=GR.get(Math.floor(x/8)*1000+Math.floor(z/8));if(!L)return;for(const i of L){const p=PLOTS[i],u=p.back?p.x-x:x-p.x,v=p.back?p.z-z:z-p.z;if(Math.abs(u)>p.w/2||v>.62||v< -p.d)continue;const s=SOL[i];if(!s)return;for(const q of s[0])if(u>q[0]&&u<q[1]&&v>q[2]&&v<q[3])return false;for(const q of s[1])if((u-q[0])**2+(v-q[1])**2<q[2]*q[2])return false;return true;}
    for(const i of L){const p=PLOTS[i],v=p.back?p.z-z:z-p.z;if(Math.abs(x-p.o[0])<p.o[1]/2+.3&&v<.62&&v>-p.o[2])return true;} }
  function set(lot,code,tier,gone){ const i=AT.get(lot);if(i===undefined)return;const key=(code||'')+'|'+tier+'|'+(gone?1:0);if(codes[i]===key)return;codes[i]=key;let o=null;try{o=code?decode(code,PLOTS[i]):null;}catch(e){}if(!o)o=starter(i,tier);if(o.s!==tier){o.s=tier;o=fit(o,PLOTS[i]);}homes[i]=o;far[i]=farParts(PLOTS[i],o);trs[i]=treeParts(PLOTS[i],o,i);const n=near.get(i);if(n)n.old=true;if(!queue.includes(i))queue.push(i);solids(i);LT.old=true;dirty=true; }
  /* 每一戶的細緻模型載入時就全部蓋好，走路時不用再蓋（以前走近才蓋，所以會卡一下、跳出東西）。之後只有主人改了外觀才重蓋那一戶 */
  function bakeNear(i){ const t0=performance.now();let n=near.get(i);if(!n){const p=PLOTS[i];n={mesh:tagM(new T.Mesh(new T.BufferGeometry(),MN))};n.mesh.castShadow=n.mesh.receiveShadow=true;n.mesh.name='住宅・'+p.lot;n.mesh.position.set(p.x,0,p.z);n.mesh.rotation.y=p.back?PI:0;n.mesh.matrixAutoUpdate=false;n.mesh.updateMatrix();G.add(n.mesh);n.mesh.updateMatrixWorld(true);near.set(i,n);}
    n.mesh.geometry.dispose();const g=n.mesh.geometry=bake(PLOTS[i],homes[i]);setText(n.mesh,TXT,MT);g.computeBoundingSphere();tris+=g.index.count/3-(n.tri||0);n.tri=g.index.count/3;n.old=false;st.bakes++;st.ms=performance.now()-t0;st.tris=tris; }
  let tris=0,queue=[],lastJob=0;
  async function prep(pause){ let t0=performance.now();for(let i=0;i<PLOTS.length;i++){const n=near.get(i);if(homes[i]&&(!n||n.old))bakeNear(i);if(performance.now()-t0>14){if(pause)await pause();t0=performance.now();}}dirty=true; }
  /* 鏡頭：不可以跑進房子裡 */
  function camOK(x,y,z){ const L=GR.get(Math.floor(x/8)*1000+Math.floor(z/8));if(L)for(const i of L){const p=PLOTS[i],o=homes[i];if(!o||o.gone)continue;const [W1,D1]=SIZES[o.s],u=(p.back?p.x-x:x-p.x)-o.hx,v=(p.back?p.z-z:z-p.z)-o.hz;if(Math.abs(u)<W1/2+.55&&v<1.2&&v>-D1-.45&&y<GH+FH*(o.f-1)+RTOP[o.roof]*(1-Math.abs(u)/(W1/2+.6)*.5)+.5)return false;}return true; }
  const drop=(i,n)=>{G.remove(n.mesh);setText(n.mesh,null);n.mesh.geometry.dispose();tris-=n.tri||0;near.delete(i);};
  let lite=false,noT=new Set(); /* noT：擋在鏡頭前面、暫時不畫的那幾戶，院子的樹也一起不畫 */
  /* 多遠換成簡單的樣子：全鎮的房子越華麗，換得越近，手機要畫的量才不會一直變多 */
  const reach=full=>{const k=Math.min(1,Math.sqrt(700000/Math.max(1,tris))),a=(lite?66:84)*k;return full?[1e5,2e5]:[a,a+16*k];};
  function fill(cam,full){ const e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],fl=Math.hypot(fx,fz)||1,px=cam.position.x,pz=cam.position.z,high=cam.position.y>14,REACH=full?400:high?190:150,half=Math.atan(Math.tan(cam.fov*PI/360)*cam.aspect)+.42,down=fl<.55,[R0,R1]=reach(full);
    env.band.value.set(R0,R1);BK.begin();TS.begin();const L=[];st.near=st.seen=0;
    for(let i=0;i<PLOTS.length;i++){if(!homes[i])continue;const p=PLOTS[i],D0=Math.hypot(p.x-px,p.z-pz),D1=D0>REACH;if(!near.has(i)&&D0<R1+1.5)bakeNear(i);const n=near.get(i),ok=n&&n.tri;
      if(n){n.mesh.visible=!D1&&D0<R1+1.5;if(n.mesh.visible){st.near++;n.mesh.material=D0>R0-1.5?MNF:MN;const t1=n.mesh.userData.txt;if(t1)t1.visible=D0<=R0-1.5;}}
      if(D1)continue;st.seen++;if(!ok||D0>R0-1.5)for(const r of far[i])BK.add(r.k,r);
      if(!noT.has(p.lot))for(const t of trs[i]){const dx=t.x-px,dz=t.z-pz,D2=Math.hypot(dx,dz),a=D2<17||down?0:Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/(D2*fl))));if(D2<17||down||a<half+Math.asin(Math.min(1,4/D2)))L.push([t,Math.hypot(D2,cam.position.y-3)]);}}
    L.sort((a,b)=>a[1]-b[1]);let bud=lite?34:60;for(const [t,D2] of L)TS.add(t.q,D2<TREEFAR&&bud-->0?0:1,D2);
    BK.end();TS.end();dirty=false; }
  function frame(cam,phase,snow,full,at){ const e=cam.matrixWorld.elements,yaw=Math.atan2(-e[8],-e[10]),dy=Math.abs(Math.atan2(Math.sin(yaw-lyaw),Math.cos(yaw-lyaw)));env.eye.value.copy(cam.position);if(at)env.at.value.set(at.x,at.h,at.z,1);else env.at.value.w=0;const dk=Math.min(1,phase),nt=Math.max(0,phase-1);env.night.value=nt;{const q=Math.max(0,Math.min(1,(phase-.55)/.6));env.lamp.value=q*q*(3-2*q);LT.show(env.lamp.value);}env.day.value.setRGB((1-.06*dk)*(1-.74*nt),(1-.26*dk)*(1-.68*nt),(1-.34*dk)*(1-.40*nt));env.snow.value=snow||0;
    /* 有人改了外觀：一次重蓋一戶，隔一下再蓋下一戶 */
    if(queue.length&&performance.now()-lastJob>160){let i=-1;while(queue.length){const q=queue.shift(),n=near.get(q);if(!n||n.old){i=q;break;}} /* 載入時已經做好的不用再排隊 */if(i>=0){bakeNear(i);lastJob=performance.now();dirty=true;}}
    if(!dirty&&(cam.position.x-lx)**2+(cam.position.z-lz)**2+(cam.position.y-ly)**2<1&&dy<.17)return false;lx=cam.position.x;lz=cam.position.z;ly=cam.position.y;lyaw=yaw;fill(cam,full);return true; }
  /* 門口在哪裡：掛聖誕裝飾、我的家的光束要用 */
  /* 門口「某某的家」牌子的位置：自己的門旁邊、靠自己院子的那一側，在圍籬外面（12/28 22:35 主委「門牌歪掉了」：以前照舊房子的寬度算，插到隔壁門口去了） */
  function sign(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],d=o.hx+doorX(o),m=p.w/2-.8,X=Math.max(-m,Math.min(m,d+(d>0?-1:1)*1.5)),[x,z]=worldOf(p,X,.45);return{x,z,ry:p.back?PI:0}; }
  function door(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],[x,z]=worldOf(p,o.hx+doorX(o),o.hz+.06),s=p.back?-1:1;return{x,z,nx:0,nz:s,ry:p.back?PI:0}; }
  function roof(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],[W1,D1]=SIZES[o.s],[x,z]=worldOf(p,o.hx,o.hz-D1/2);return{x,z,y:o.gone?1.2:GH+FH*(o.f-1)+RTOP[o.roof]+.4}; }
  return{group:G,mat:MN,prep,set,walk,camOK,frame,door,sign,roof,env,st,homes,near,codes,get dirty(){return dirty;},setLite(v){lite=!!v;dirty=true;},poke(){dirty=true;},hideTrees(L){if(L.length===noT.size&&L.every(l=>noT.has(l)))return;noT=new Set(L);dirty=true;},state:lot=>homes[AT.get(lot)],lots:()=>PLOTS.map(p=>p.lot),doors:()=>PLOTS.map(p=>door(p.lot)).filter(Boolean),free(){for(const [i,n] of near)drop(i,n);dirty=true;}}; }

/* ===== 屋內格局 ===== 一格一公尺。x 往右、z 往前（鏡頭那邊），原點在屋子中間；大門在最裡面那道牆 */
const TIER=[
 {n:'小房子',a:'小套房',w:6,d:6,dx:1.9,rooms:[['房間',0,0,6,6]],walls:[],fix:[]},
 /* 中房子 10×8＝80 平方公尺，跟改版前的大間一樣大（12/28 主委「中房子就改80」）：整間是一個大房間，只有角落隔出廁所 */
 {n:'中房子',a:'中套房',w:10,d:8,dx:3.5,rooms:[['房間',0,0,7,8],['門口',7,0,3,4],['廁所',7,4,3,4]],walls:[['z',7,4,8],['x',4,7,10,7.5,8.5]],
  fix:[['toilet',9.35,7.45,-PI/2,.42,.36],['basin',9.6,4.95,-PI/2,.45,.27],['tub',7.62,6.95,PI/2,.9,.46]]},
 {n:'大房子',a:'大套房',w:14,d:11,dx:-3,rooms:[['客廳',0,0,8,7],['廚房',0,7,8,4],['房間',8,3,6,8],['廁所',8,0,6,3]],walls:[['z',8,0,11,1,2,4.5,5.5],['x',7,0,8,3,8],['x',3,8,14]],
  fix:[['counter',.42,9,PI/2,1.75,.36],['fridge',.45,7.65,PI/2,.42,.4],['toilet',9.1,.5,0,.36,.42],['basin',10.6,.4,0,.45,.27],['tub',12.95,.62,0,.92,.46]]}];
/* 隔間的大小玩家可以自己調：pl＝[左右那道牆, 上下那道牆, …]（公尺）。每一格是 [名稱, 最小, 最大, 原本] */
const LAYR=[[],[['廁所寬度',2.6,4,3],['廁所深度',3.1,5,4]],[['客廳寬度',6,9.2,8],['客廳深度',5.2,7.2,7],['廁所深度',2.4,4,3]]];
const layOf=(k,pl)=>LAYR[k].map((r,i)=>{const v=Array.isArray(pl)?+pl[i]:NaN;return v>=r[1]-.001&&v<=r[2]+.001?Math.round(v*10)/10:r[3];});
function geo(k,pl){ const t=TIER[k],[X,Z,Y]=layOf(k,pl);
  if(k===1){const x=10-X,z=8-Z;return{...t,rooms:[['房間',0,0,x,8],['門口',x,0,X,z],['廁所',x,z,X,Z]],walls:[['z',x,z,8],['x',z,x,10,x+.5,x+1.5]],fix:[['toilet',9.35,7.45,-PI/2,.42,.36],['basin',9.6,z+.95,-PI/2,.45,.27],['tub',x+.62,6.95,PI/2,.9,.46]]};}
  if(k===2)return{...t,rooms:[['客廳',0,0,X,Z],['廚房',0,Z,X,11-Z],['房間',X,Y,14-X,11-Y],['廁所',X,0,14-X,Y]],walls:[['z',X,0,11,1,2,4.5,5.5],['x',Z,0,X,3,X],['x',Y,X,14]],fix:[['counter',.42,9,PI/2,1.75,.36],['fridge',1.5,Z+.52,0,.42,.4],['toilet',X+1.1,.5,0,.36,.42],['basin',X+(14-X)*.43,.4,0,.45,.27],['tub',12.95,.62,0,.92,.46]]};
  return t; }
/* 每一間的範圍 [x0,x1,z0,z1,名稱]，原點在屋子中間：算燈照到哪一間要用 */
const roomRects=(k,pl)=>{const t=geo(k,pl);return t.rooms.map(([n,x,z,a,b])=>[x-t.w/2,x+a-t.w/2,z-t.d/2,z+b-t.d/2,n]);};
const FIX={
 toilet:()=>{B(milk,0,.62,-.26,.46,.5,.2);D(milk,0,.2,.08,.2,.14,.4,0,0,12);D(milk,0,.42,.1,.25,.23,.08,0,0,14);D(0x9fc4cc,0,.465,.1,.17,.17,.01,0,0,14);B(cream,0,.9,-.26,.5,.05,.24);S(silver,.12,.94,-.24,.04,.02,.04,0,6);},
 basin:()=>{B(0xa8683a,0,.4,0,.8,.76,.5);B(milk,0,.8,0,.86,.08,.54);D(0x9fc4cc,0,.845,.03,.2,.2,.01,0,0,14);bar(silver,0,.84,-.18,0,1.02,-.18,.02);bar(silver,0,1.02,-.18,0,.98,-.02,.018);},
 tub:()=>{B(milk,0,.28,0,1.7,.56,.85);B(0x8fd0dc,0,.53,0,1.46,.08,.62);B(cream,0,.58,.39,1.74,.06,.1);B(cream,0,.58,-.39,1.74,.06,.1);for(const k of[-1,1])B(cream,k*.82,.58,0,.1,.06,.7);bar(silver,-.7,.6,-.36,-.7,.86,-.36,.022);S(0xf2c65e,.35,.6,.05,.09,.07,.07,0,7);S(0xf2c65e,.42,.67,.05,.05,.05,.05,0,6);},
 counter:()=>{const L1=3.4;B(0x8fb3a8,0,.42,0,L1,.84,.62);B(milk,0,.88,0,L1+.04,.07,.68);rep(L1,.6,(x,i,s)=>{B(0xa7c7bd,x,.42,.32,s-.05,.7,.02);B(silver,x,.68,.34,.16,.025,.02);});B(0x9fb0b6,.85,.92,.03,.6,.02,.4);bar(silver,.85,.92,-.2,.85,1.2,-.2,.022);bar(silver,.85,1.2,-.2,.85,1.14,0,.02);B(iron,-.8,.94,0,.7,.05,.5);for(const k of[-1,1])ring(silver,-.8+k*.17,.98,0,.1,.018,PI/2);D(red,-.63,1.08,0,.15,.13,.16,0,0,12);B(red,-.63,1.17,0,.32,.025,.06);},
 fridge:()=>{B(0xeef0ea,0,.88,0,.78,1.76,.72);B(0xcfd6d2,0,1.18,.365,.76,.02,.01);for(const y of[1.45,.8])B(silver,.28,y,.39,.04,.34,.04);B(0xe58a86,-.15,1.5,.367,.14,.12,.01);}};
/* 隔間和衛浴廚具，合成一個模型。隔牆學模擬市民：平常切到只剩踢腳高，看得到每一間；要看壁紙再升到全高 */
const WALLH=.26,WALLF=2.78,DOORH=2.1;
let ROOMMAT=null;
/* paper＝房間壁紙的材質：隔間的牆面貼一樣的壁紙（貼圖座標用公尺，花樣大小由房間那邊決定） */
function roomParts(k,paper,hi,pl){ const WH=hi?WALLF:WALLH,trim=0xf3ece0,cut=0x5a4234; const t=geo(k,pl);if(!t.walls.length)return null;begin();ctx.A=0xf3e3c8;ctx.B=wood;ctx.C=0x306257;ctx.D=wood;ctx.wl=0;const cx=-t.w/2,cz=-t.d/2,WP=[],WN=[],WU=[],WI=[];
  const face=(x0,z0,x1,z1,nx,nz,u0,u1,y0)=>{const o=WP.length/3;WP.push(x0,y0,z0,x1,y0,z1,x1,WH,z1,x0,WH,z0);for(let i=0;i<4;i++)WN.push(nx,0,nz);WU.push(u0,y0,u1,y0,u1,WH,u0,WH);WI.push(o,o+1,o+2,o,o+2,o+3);};
  /* e0/e1：這一頭是門洞，要包邊；y0：門洞上面那一段從多高開始 */
  const wl=(ax,q,a,b,e0,e1,y0=0)=>{const L1=b-a;if(L1<.02)return;const M=(a+b)/2,X=ax==='x',at1=(c,y,m,h,l,w)=>X?B(c,cx+m,y,cz+q,l,h,w):B(c,cx+q,y,cz+m,w,h,l);
    if(X){face(cx+a,cz+q+.07,cx+b,cz+q+.07,0,1,a,b,y0);face(cx+b,cz+q-.07,cx+a,cz+q-.07,0,-1,-b,-a,y0);}else{face(cx+q+.07,cz+b,cx+q+.07,cz+a,1,0,-b,-a,y0);face(cx+q-.07,cz+a,cx+q-.07,cz+b,-1,0,a,b,y0);}
    at1(cut,WH+.01,M,.02,L1+(y0?.2:0),.145);if(y0){at1(trim,y0,M,.08,L1+.12,.19);return;}
    at1(trim,.05,M,.1,L1,.17);if(e0)at1(trim,WH/2,a+.02,WH,.06,.19);if(e1)at1(trim,WH/2,b-.02,WH,.06,.19);};
  for(const [ax,q,a,b,...op] of t.walls){let s=a,h=false;for(let i=0;i<op.length;i+=2){wl(ax,q,s,op[i],h,true);if(hi)wl(ax,q,op[i],op[i+1],0,0,DOORH);s=op[i+1];h=true;}wl(ax,q,s,b,h,false);}
  for(const [n,x,z,w1,d1] of t.rooms){if(n!=='廁所')continue;B(0xcfe3e4,cx+x+w1/2,0,cz+z+d1/2,w1-.1,.012,d1-.1);for(let i=1;i<w1;i++)B(0xb5cfd2,cx+x+i,.003,cz+z+d1/2,.03,.012,d1-.12);for(let i=1;i<d1;i++)B(0xb5cfd2,cx+x+w1/2,.0028,cz+z+i,w1-.12,.012,.03);}
  for(const [f,x,z,r] of t.fix)at(cx+x,0,cz+z,r,FIX[f]);
  const g=finish(),c=g.attributes.aC;g.setAttribute('color',c);g.deleteAttribute('aC');g.deleteAttribute('aT');if(!ROOMMAT)ROOMMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});const ms=new T.Mesh(g,ROOMMAT);ms.name='隔間';ms.userData.noSnow=1;
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(WP,3));pg.setAttribute('normal',new T.Float32BufferAttribute(WN,3));pg.setAttribute('uv',new T.Float32BufferAttribute(WU,2));pg.setIndex(WI);
  const pm=new T.Mesh(pg,paper||ROOMMAT);pm.name='隔間壁紙';pm.userData.noSnow=1;pm.userData.uv0=WU.slice();ms.add(pm);ms.userData.paper=pm;return ms; }
/* 走路、擺家具要避開的地方 [x0,x1,z0,z1,高]，原點在屋子中間 */
const roomBlocks=(k,pl)=>{const t=geo(k,pl),cx=-t.w/2,cz=-t.d/2,out=[],w1=(ax,q,a,b)=>{if(b-a>.02)out.push(ax==='x'?[cx+a,cx+b,cz+q-.09,cz+q+.09,WALLF]:[cx+q-.09,cx+q+.09,cz+a,cz+b,WALLF]);};
  for(const [ax,q,a,b,...op] of t.walls){let s=a;for(let i=0;i<op.length;i+=2){w1(ax,q,s,op[i]);s=op[i+1];}w1(ax,q,s,b);}for(const [f,x,z,r,hw,hd] of t.fix){const s=Math.abs(Math.sin(r))>.5;out.push([cx+x-(s?hd:hw),cx+x+(s?hd:hw),cz+z-(s?hw:hd),cz+z+(s?hw:hd),f==='fridge'?1.8:.9]);}return out;};
const roomArea=k=>TIER[k].w*TIER[k].d;
/* 平面圖：大門畫在上面，跟進屋看到的一樣 */
const RCOL={房間:'#dcb27e',廁所:'#cfe3e4',門口:'#dcb27e',客廳:'#cf9a66',廚房:'#ead7b4'};
function plan(k,pl){ const t=geo(k,pl),u=10,p=t.rooms.map(([n,x,z,w1,d1])=>`<rect x="${x*u}" y="${z*u}" width="${w1*u}" height="${d1*u}" fill="${RCOL[n]}"/>`);let L='';const ln=(ax,q,a,b)=>{if(b>a)L+=ax==='x'?`<line x1="${a*u}" y1="${q*u}" x2="${b*u}" y2="${q*u}"/>`:`<line x1="${q*u}" y1="${a*u}" x2="${q*u}" y2="${b*u}"/>`;};const D0=t.w/2+t.dx;ln('x',0,0,D0-.55);ln('x',0,D0+.55,t.w);ln('z',0,0,t.d);ln('z',t.w,0,t.d);ln('x',t.d,0,t.w);
  for(const [ax,q,a,b,...op] of t.walls){let s=a;for(let i=0;i<op.length;i+=2){ln(ax,q,s,op[i]);s=op[i+1];}ln(ax,q,s,b);}
  return`<svg viewBox="-3 -3 146 ${t.d*u+6}" role="img" aria-label="${t.n}平面圖" style="width:100%;display:block"><g transform="translate(${(14-t.w)*u/2},0)">${p.join('')}<g stroke="#5a3020" stroke-width="3" stroke-linecap="round">${L}</g><g fill="#3a1d17" font-size="13" text-anchor="middle">${t.rooms.filter(q=>q[0]!=='門口').map(([n,x,z,w1,d1])=>`<text x="${(x+w1/2)*u}" y="${(z+d1/2)*u+4.5}">${n}</text>`).join('')}</g></g></svg>`; }
