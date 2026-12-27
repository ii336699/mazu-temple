/* ===== 每塊地原本的樣子：只用木頭石頭的設計，所以不用錢。每戶不一樣，但永遠一樣 ===== */
const rng=n=>{let q=n*7907+13;return()=>((q=q*16807%2147483647)/2147483647);};
const FREEOF=L=>L.map((q,i)=>i).filter(i=>!L[i].c[2]);
const FREE={wall:FREEOF(WALL),win:FREEOF(WIN),door:FREEOF(DOOR),roof:FREEOF(ROOF),bal:FREEOF(BAL),awn:FREEOF(AWN),dec:FREEOF(DEC).filter(i=>i!==4),fence:FREEOF(FENCE),item:FREEOF(ITEM).filter(i=>i!==3)};
const GIFT=[0,1,2,3,5,7,11,12,16,18]; /* 每塊地附一棵樹、一叢灌木 */
function starter(i,tier){ const p=PLOTS[i],r=rng(p.lot+3),o=base0(),J=n=>r()*n|0,pick=L=>L[J(L.length)];o.s=tier||0;o.f=p.fl>1||J(5)<2||tier>1?2:1;o.mir=J(2);
  o.fl.forEach((F,n)=>{F.m=pick(FREE.wall);F.ca=J(3)?WALL[F.m].def:WALLC[J(8)];F.w=pick(FREE.win);F.b=n===1&&J(3)?1+pick(FREE.bal):0;F.a=!n&&J(3)?1+pick(FREE.awn):0;F.d=n?0:1<<4;for(let q=0;q<(n?1:2);q++)if(FREE.dec.length&&J(2))F.d|=1<<pick(FREE.dec);if(n){F.sm[0]=J(3)?n-1:-1;F.sm[1]=n-1;if(n>1){F.sm[2]=1;F.sm[4]=1;}}});
  o.roof=pick(FREE.roof);o.cc=J(3)?ROOF[o.roof].def:ROOFC[J(12)];o.door=pick(FREE.door);o.cd=DOORC[J(10)];o.cb=TRIMC[J(12)];o.fence=J(4)?1+pick(FREE.fence):0;o.gnd=0;o.top=0;o.hx=J(2)?-9:9;o.hz=-1.6-J(3)*.5;clampH(p,o);
  const g=grid(p),c=[],put=(t,s)=>{const k=c.findIndex(q=>!freeCell(p,o,q[0],q[1],t));if(k>=0){const q=c.splice(k,1)[0];o.it.push([t,q[0],q[1],J(8),s,0]);}};for(let a=0;a<g.nx;a++)for(let b=0;b<g.nz;b++)c.push([a,b]);for(let n=c.length-1;n>0;n--){const k=J(n+1);[c[n],c[k]]=[c[k],c[n]];}
  put(pick(GIFT),1);put(23,J(3));if(FREE.item.length&&J(2))put(NT+pick(FREE.item),1);return o; }

/* ===== 小鎮：近的一戶合成一個模型，遠的全鎮共用簡單零件 ===== */
function Town(parent){ const G=new T.Group(),env=ENV(),MN=patMat(false,env),MF=patMat(true,env),BK=Buckets(G,true,MF),TS=TreeSet(G,true,env);G.name='天后小鎮・住宅';G.position.y=.045;G.matrixAutoUpdate=false;G.updateMatrix();parent.add(G);
  /* 每種材質先掛一個空的東西：新地圖載入時會替場景裡的材質加上調色和積雪，這樣後來才蓋的房子也有 */
  for(const m1 of [MN,MF,...Object.values(TS.mats)]){const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));const q=tagM(new T.Mesh(e,m1));q.visible=false;q.name='住宅・材質';G.add(q);}G.updateMatrixWorld(true);
  const homes=[],codes=[],far=[],trs=[],near=new Map(),C=PLOTS.map(p=>{const [x,z]=worldOf(p,0,-p.d/2);return[x,z];}),GR=new Map();
  PLOTS.forEach((p,i)=>{const [cx,cz]=C[i],a=p.w/2+1,b=p.d/2+1;for(let x=Math.floor((cx-a)/8);x<=Math.floor((cx+a)/8);x++)for(let z=Math.floor((cz-b)/8);z<=Math.floor((cz+b)/8);z++){const k=x*1000+z;(GR.get(k)||GR.set(k,[]).get(k)).push(i);}});
  let dirty=true,lx=1e9,lz=0,ly=0,lyaw=9,SOL=[];const st={near:0,seen:0,bakes:0,ms:0};
  function solids(i){ const p=PLOTS[i],o=homes[i],b=[],c=[];if(!o.gone){const [W1,D1]=SIZES[o.s];b.push([o.hx-W1/2-.3,o.hx+W1/2+.3,o.hz-D1-.3,o.hz+.42]);}
    if(o.fence&&!o.gone)for(const [x0,z0,x1,z1] of fenceRuns(p,o))b.push([Math.min(x0,x1)-.2,Math.max(x0,x1)+.2,Math.min(z0,z1)-.2,Math.max(z0,z1)+.2]);
    if(!o.gone)for(const t of o.it){if(t[0]===STEP)continue;const [x,z]=cellPos(p,t[1],t[2]),K0=spec(t[0]);if(isTree(t[0])){if(!K0.pl)c.push([x,z,.36]);continue;}if(K0.far[2]>.25)c.push([x,z,.42*[.78,1,1.25][t[4]]]);}
    SOL[i]=[b,c]; }
  /* 自己的房子不會走進去，院子可以逛；回 undefined＝不是我管的地方 */
  function walk(x,z){ const L=GR.get(Math.floor(x/8)*1000+Math.floor(z/8));if(!L)return;for(const i of L){const p=PLOTS[i],u=p.back?p.x-x:x-p.x,v=p.back?p.z-z:z-p.z;if(Math.abs(u)>p.w/2||v>.62||v< -p.d)continue;const s=SOL[i];if(!s)return;for(const q of s[0])if(u>q[0]&&u<q[1]&&v>q[2]&&v<q[3])return false;for(const q of s[1])if((u-q[0])**2+(v-q[1])**2<q[2]*q[2])return false;return true;} }
  function set(lot,code,tier,gone){ const i=AT.get(lot);if(i===undefined)return;const key=(code||'')+'|'+tier+'|'+(gone?1:0);if(codes[i]===key)return;codes[i]=key;let o=null;try{o=code?decode(code,PLOTS[i]):null;}catch(e){}if(!o)o=starter(i,tier);if(o.s!==tier){o.s=tier;o=fit(o,PLOTS[i]);}homes[i]=o;far[i]=farParts(PLOTS[i],o);trs[i]=treeParts(PLOTS[i],o,i);const n=near.get(i);if(n)n.old=true;solids(i);dirty=true; }
  function bakeNear(i){ const t0=performance.now();let n=near.get(i);if(!n){const p=PLOTS[i];n={mesh:tagM(new T.Mesh(new T.BufferGeometry(),MN))};n.mesh.castShadow=n.mesh.receiveShadow=true;n.mesh.name='住宅・'+p.lot;n.mesh.position.set(p.x,0,p.z);n.mesh.rotation.y=p.back?PI:0;n.mesh.matrixAutoUpdate=false;n.mesh.updateMatrix();G.add(n.mesh);n.mesh.updateMatrixWorld(true);near.set(i,n);}
    n.mesh.geometry.dispose();const g=n.mesh.geometry=bake(PLOTS[i],homes[i]);g.computeBoundingSphere();n.old=false;st.bakes++;st.ms=performance.now()-t0; }
  /* 鏡頭：不可以跑進房子裡 */
  function camOK(x,y,z){ const L=GR.get(Math.floor(x/8)*1000+Math.floor(z/8));if(L)for(const i of L){const p=PLOTS[i],o=homes[i];if(!o||o.gone)continue;const [W1,D1]=SIZES[o.s],u=(p.back?p.x-x:x-p.x)-o.hx,v=(p.back?p.z-z:z-p.z)-o.hz;if(Math.abs(u)<W1/2+.55&&v<1.2&&v>-D1-.45&&y<GH+FH*(o.f-1)+RTOP[o.roof]*(1-Math.abs(u)/(W1/2+.6)*.5)+.5)return false;}return true; }
  const drop=(i,n)=>{G.remove(n.mesh);n.mesh.geometry.dispose();near.delete(i);};
  let lite=false;
  /* 擋在鏡頭和人中間的樹先不畫 */
  function hides(t,px,pz,py,at){ if((t.x-px)**2+(t.z-pz)**2<(t.r+.9)**2)return py<t.h+.8;if(!at)return false;const ax=at.x-px,az=at.y-pz,l2=ax*ax+az*az;if(l2>900||l2<.01)return false;const u=((t.x-px)*ax+(t.z-pz)*az)/l2;if(u<0||u>.96)return false;return (px+ax*u-t.x)**2+(pz+az*u-t.z)**2<(t.r+.25)**2&&py+(1-py)*u<t.h+.4; }
  function fill(cam,full,at){ const e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],fl=Math.hypot(fx,fz)||1,px=cam.position.x,pz=cam.position.z,high=cam.position.y>14,REACH=full?400:high?150:104,half=Math.atan(Math.tan(cam.fov*PI/360)*cam.aspect)+.42,down=fl<.55;
    BK.begin();TS.begin();const L=[];for(let i=0;i<PLOTS.length;i++){if(!homes[i])continue;const dx=C[i][0]-px,dz=C[i][1]-pz,D0=Math.hypot(dx,dz);if(D0>REACH)continue;const a=D0<17||down?0:Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/(D0*fl))));L.push([i,Math.hypot(D0,cam.position.y-3),D0<17||down||a<half+Math.asin(Math.min(1,8/D0))]);}
    L.sort((a,b)=>a[1]-b[1]);let nb=0,k=0,job=0,wait=false,bud=lite?24:TREENEAR;const NR=lite?24:30,NM=lite?5:7,NT0=lite?70000:110000,want=new Set();
    for(const q of L){if(!q[2]||q[1]>NR||k>=NM)continue;const g=near.get(q[0]),n=g&&g.mesh.geometry.index?g.mesh.geometry.index.count/3:12000;if(nb+n>NT0)continue;nb+=n;k++;want.add(q[0]);}
    st.seen=0;for(const [i,D0,vis] of L){let n=near.get(i);if(want.has(i)&&(!n||n.old)){if(!job++)bakeNear(i);else wait=true;n=near.get(i);}const use=want.has(i)&&n&&!n.old;if(n)n.mesh.visible=!!use;
      if(!vis)continue;st.seen++;if(!use)for(const r of far[i])BK.add(r.k,r);const nt=treesOf(homes[i]),dt=(D0<25||use)&&bud>=nt;if(dt)bud-=nt;for(const t of trs[i]){if(hides(t,px,pz,cam.position.y,at))continue;TS.add(t.q,dt?0:1,dt?D0:99);}}
    for(const [i,n] of near){const D0=Math.hypot(C[i][0]-px,C[i][1]-pz);if(D0>REACH)n.mesh.visible=false;if(!want.has(i)&&(D0>52||near.size>(lite?8:12)&&D0>NR+6))drop(i,n);}
    BK.end();TS.end();st.near=want.size;dirty=wait; }
  function frame(cam,phase,snow,full,at){ const e=cam.matrixWorld.elements,yaw=Math.atan2(-e[8],-e[10]),dy=Math.abs(Math.atan2(Math.sin(yaw-lyaw),Math.cos(yaw-lyaw)));env.eye.value.copy(cam.position);const dk=Math.min(1,phase),nt=Math.max(0,phase-1);env.night.value=nt;env.day.value.setRGB((1-.06*dk)*(1-.74*nt),(1-.26*dk)*(1-.68*nt),(1-.34*dk)*(1-.40*nt));env.snow.value=snow||0;
    if(!dirty&&(cam.position.x-lx)**2+(cam.position.z-lz)**2+(cam.position.y-ly)**2<1.4&&dy<.17)return false;lx=cam.position.x;lz=cam.position.z;ly=cam.position.y;lyaw=yaw;fill(cam,full,at);return true; }
  /* 門口在哪裡：掛聖誕裝飾、我的家的光束要用 */
  function door(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],[x,z]=worldOf(p,o.hx+doorX(o),o.hz+.06),s=p.back?-1:1;return{x,z,nx:0,nz:s,ry:p.back?PI:0}; }
  function roof(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],[W1,D1]=SIZES[o.s],[x,z]=worldOf(p,o.hx,o.hz-D1/2);return{x,z,y:o.gone?1.2:GH+FH*(o.f-1)+RTOP[o.roof]+.4}; }
  return{group:G,mat:MN,set,walk,camOK,frame,door,roof,env,st,homes,near,codes,get dirty(){return dirty;},setLite(v){lite=!!v;dirty=true;},poke(){dirty=true;},state:lot=>homes[AT.get(lot)],lots:()=>PLOTS.map(p=>p.lot),doors:()=>PLOTS.map(p=>door(p.lot)).filter(Boolean),free(){for(const [i,n] of near)drop(i,n);dirty=true;}}; }

/* ===== 屋內格局 ===== 一格一公尺。x 往右、z 往前（鏡頭那邊），原點在屋子中間；大門在最裡面那道牆 */
const TIER=[
 {n:'小房子',a:'小套房',w:6,d:6,dx:1.9,rooms:[['房間',0,0,6,6]],walls:[],fix:[]},
 {n:'中房子',a:'中套房',w:11,d:6,dx:4,rooms:[['房間',0,0,8,6],['廁所',8,2,3,4],['玄關',8,0,3,2]],walls:[['z',8,0,6,.5,1.5],['x',2,8,11,9,10]],
  fix:[['toilet',10.35,5.45,-PI/2,.42,.36],['basin',10.6,2.75,-PI/2,.45,.27],['tub',8.62,4.95,PI/2,.9,.46]]},
 {n:'大房子',a:'大套房',w:14,d:11,dx:-3,rooms:[['客廳',0,0,8,7],['廚房',0,7,8,4],['房間',8,3,6,8],['廁所',8,0,6,3]],walls:[['z',8,0,11,1,2,4.5,5.5],['x',7,0,8,3,8],['x',3,8,14]],
  fix:[['counter',.42,9,PI/2,1.75,.36],['fridge',.45,7.65,PI/2,.42,.4],['toilet',9.1,.5,0,.36,.42],['basin',10.6,.4,0,.45,.27],['tub',12.95,.62,0,.92,.46]]}];
const FIX={
 toilet:()=>{B(milk,0,.62,-.26,.46,.5,.2);D(milk,0,.2,.08,.2,.14,.4,0,0,12);D(milk,0,.42,.1,.25,.23,.08,0,0,14);D(0x9fc4cc,0,.465,.1,.17,.17,.01,0,0,14);B(cream,0,.9,-.26,.5,.05,.24);S(silver,.12,.94,-.24,.04,.02,.04,0,6);},
 basin:()=>{B(0xa8683a,0,.4,0,.8,.76,.5);B(milk,0,.8,0,.86,.08,.54);D(0x9fc4cc,0,.845,.03,.2,.2,.01,0,0,14);bar(silver,0,.84,-.18,0,1.02,-.18,.02);bar(silver,0,1.02,-.18,0,.98,-.02,.018);},
 tub:()=>{B(milk,0,.28,0,1.7,.56,.85);B(0x8fd0dc,0,.53,0,1.46,.08,.62);B(cream,0,.58,.39,1.74,.06,.1);B(cream,0,.58,-.39,1.74,.06,.1);for(const k of[-1,1])B(cream,k*.82,.58,0,.1,.06,.7);bar(silver,-.7,.6,-.36,-.7,.86,-.36,.022);S(0xf2c65e,.35,.6,.05,.09,.07,.07,0,7);S(0xf2c65e,.42,.67,.05,.05,.05,.05,0,6);},
 counter:()=>{const L1=3.4;B(0x8fb3a8,0,.42,0,L1,.84,.62);B(milk,0,.88,0,L1+.04,.07,.68);rep(L1,.6,(x,i,s)=>{B(0xa7c7bd,x,.42,.32,s-.05,.7,.02);B(silver,x,.68,.34,.16,.025,.02);});B(0x9fb0b6,.85,.92,.03,.6,.02,.4);bar(silver,.85,.92,-.2,.85,1.2,-.2,.022);bar(silver,.85,1.2,-.2,.85,1.14,0,.02);B(iron,-.8,.94,0,.7,.05,.5);for(const k of[-1,1])ring(silver,-.8+k*.17,.98,0,.1,.018,PI/2);D(red,-.63,1.08,0,.15,.13,.16,0,0,12);B(red,-.63,1.17,0,.32,.025,.06);},
 fridge:()=>{B(0xeef0ea,0,.88,0,.78,1.76,.72);B(0xcfd6d2,0,1.18,.365,.76,.02,.01);for(const y of[1.45,.8])B(silver,.28,y,.39,.04,.34,.04);B(0xe58a86,-.15,1.5,.367,.14,.12,.01);}};
/* 隔間矮牆（擋不住鏡頭）和衛浴廚具，合成一個模型 */
const WALLH=1.15;
let ROOMMAT=null;
function roomParts(k){ const t=TIER[k];if(!t.walls.length)return null;begin();ctx.A=0xf3e3c8;ctx.B=wood;ctx.C=0x306257;ctx.D=wood;ctx.wl=0;const cx=-t.w/2,cz=-t.d/2;
  const wl=(ax,q,a,b)=>{const L1=b-a;if(L1<.02)return;const M=(a+b)/2;if(ax==='x'){B(0xf3e3c8,cx+M,WALLH/2,cz+q,L1,WALLH,.14);B(wood,cx+M,WALLH+.03,cz+q,L1+.02,.07,.2);B(wood,cx+M,.09,cz+q,L1,.16,.18);}else{B(0xf3e3c8,cx+q,WALLH/2,cz+M,.14,WALLH,L1);B(wood,cx+q,WALLH+.03,cz+M,.2,.07,L1+.02);B(wood,cx+q,.09,cz+M,.18,.16,L1);}};
  for(const [ax,q,a,b,...op] of t.walls){let s=a;for(let i=0;i<op.length;i+=2){wl(ax,q,s,op[i]);s=op[i+1];}wl(ax,q,s,b);}
  for(const [n,x,z,w1,d1] of t.rooms){if(n!=='廁所')continue;B(0xcfe3e4,cx+x+w1/2,.012,cz+z+d1/2,w1-.1,.016,d1-.1);for(let i=1;i<w1;i++)B(0xb5cfd2,cx+x+i,.022,cz+z+d1/2,.03,.004,d1-.12);for(let i=1;i<d1;i++)B(0xb5cfd2,cx+x+w1/2,.022,cz+z+i,w1-.12,.004,.03);}
  for(const [f,x,z,r] of t.fix)at(cx+x,0,cz+z,r,FIX[f]);
  const g=finish(),c=g.attributes.aC;g.setAttribute('color',c);g.deleteAttribute('aC');g.deleteAttribute('aT');if(!ROOMMAT)ROOMMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});const ms=new T.Mesh(g,ROOMMAT);ms.name='隔間';ms.userData.noSnow=1;return ms; }
/* 走路、擺家具要避開的地方 [x0,x1,z0,z1,高]，原點在屋子中間 */
const roomBlocks=k=>{const t=TIER[k],cx=-t.w/2,cz=-t.d/2,out=[],w1=(ax,q,a,b)=>{if(b-a>.02)out.push(ax==='x'?[cx+a,cx+b,cz+q-.09,cz+q+.09,WALLH]:[cx+q-.09,cx+q+.09,cz+a,cz+b,WALLH]);};
  for(const [ax,q,a,b,...op] of t.walls){let s=a;for(let i=0;i<op.length;i+=2){w1(ax,q,s,op[i]);s=op[i+1];}w1(ax,q,s,b);}for(const [f,x,z,r,hw,hd] of t.fix){const s=Math.abs(Math.sin(r))>.5;out.push([cx+x-(s?hd:hw),cx+x+(s?hd:hw),cz+z-(s?hw:hd),cz+z+(s?hw:hd),f==='fridge'?1.8:.9]);}return out;};
const roomArea=k=>TIER[k].w*TIER[k].d;
/* 平面圖：大門畫在上面，跟進屋看到的一樣 */
const RCOL={房間:'#dcb27e',廁所:'#cfe3e4',玄關:'#c49a78',客廳:'#cf9a66',廚房:'#ead7b4'};
function plan(k){ const t=TIER[k],u=10,p=t.rooms.map(([n,x,z,w1,d1])=>`<rect x="${x*u}" y="${z*u}" width="${w1*u}" height="${d1*u}" fill="${RCOL[n]}"/>`);let L='';const ln=(ax,q,a,b)=>{if(b>a)L+=ax==='x'?`<line x1="${a*u}" y1="${q*u}" x2="${b*u}" y2="${q*u}"/>`:`<line x1="${q*u}" y1="${a*u}" x2="${q*u}" y2="${b*u}"/>`;};const D0=t.w/2+t.dx;ln('x',0,0,D0-.55);ln('x',0,D0+.55,t.w);ln('z',0,0,t.d);ln('z',t.w,0,t.d);ln('x',t.d,0,t.w);
  for(const [ax,q,a,b,...op] of t.walls){let s=a;for(let i=0;i<op.length;i+=2){ln(ax,q,s,op[i]);s=op[i+1];}ln(ax,q,s,b);}
  return`<svg viewBox="-3 -3 146 ${t.d*u+6}" role="img" aria-label="${t.n}平面圖" style="width:100%;display:block"><g transform="translate(${(14-t.w)*u/2},0)">${p.join('')}<g stroke="#5a3020" stroke-width="3" stroke-linecap="round">${L}</g><g fill="#3a1d17" font-size="13" text-anchor="middle">${t.rooms.map(([n,x,z,w1,d1])=>`<text x="${(x+w1/2)*u}" y="${(z+d1/2)*u+4.5}">${n}</text>`).join('')}</g></g></svg>`; }
