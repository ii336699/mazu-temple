/* ===== 地塊 ===== */
const PLOTS=/*PLOTS*/.map(p=>({lot:p[0],x:p[1],z:p[2],back:p[3],w:p[4],d:p[5],ow:p[6],od:p[7],fl:p[8],o:[p[9],p[10],p[11]]})); /* 每塊地都是 7.2×6（40 號夾在照相館和隔壁中間，是 6.25×7，格子一樣 42 格）；o＝改之前的位置和大小，原本那棟房子已經不在了，走路要放行 */
const AT=new Map(PLOTS.map((p,i)=>[p.lot,i]));
const WALLC=[0xffe3b2,0xaccfcc,0xffc499,0xf1ece0,0xffdd93,0xb8d1ac,0xfab19e,0xd5e1df,0xc98f5a,0x8a5a3a,0xb5533a,0xc9c0b0,0x8fb3a8,0x5f6468];
const TRIMC=[0xbf4831,0x426474,0x874136,0x477576,0x643b32,0x565674,0x395545,0x904729,0xfff5db,0x3b3f46,0x306257,0xc8372b];
const ROOFC=[0x306257,0x7b3d31,0xb5442e,0x944229,0x474f64,0x4a525a,0x395545,0x673445,0x3c6971,0xd98a3a,0x5f9a8e,0xc9a45e];
const DOORC=[0x904729,0x643b32,0xb12a22,0x3f7d63,0x3f6f9c,0xd98a3a,0xfff5db,0x3b3f46,0xb07a48,0x673445];
const ITC=[0xff8a9a,0xf0b23c,0xe0457a,0xfff5db,0xb98ad6,0x5b8fc2,0x5f9a8e,0xe05a3a,0x7dbb4a,0xffe3b2];
const MAXI=24, MAXT=8, TREENEAR=45, SNAME=['木頭','石頭'];
const flr=(m0,ca,w0,b,a,d0)=>({m:m0,ca,w:w0,b,a,d:d0,q:'',s:'',sc:-1,st:-1,sf:-1,ws:0,wk:0,sm:[-1,-1,-1,-1,-1]}); /* w 正面的窗、ws 兩側、wk 後面（0＝原本的小窗）；q 匾額的字、s 招牌的字、sc 招牌板子的顏色、st 招牌字的顏色、sf 招牌邊框的顏色（-1＝原本的） */
const base0=()=>({s:0,f:2,mir:0,hx:-9,hz:-9,roof:0,cc:0x306257,door:1,cd:0x904729,cb:0x643b32,top:0,fence:1,gnd:0,fl:[flr(2,0xc9c0b0,0,0,2,0b10001),flr(1,0xc98f5a,0,1,0,0),flr(1,0xc98f5a,0,0,0,0)],it:[]});
/* 這層樓的某個部位，如果勾了「跟幾樓一樣」就去拿那一層的 */
const res=(o,i,c)=>{let j=i;for(let n=0;n<3;n++){const t=o.fl[j].sm[c];if(t<0||t>=o.f)break;j=t;}return o.fl[j];};
const FIELD=[['m','ca'],['w','ws','wk'],['b'],['a'],['d','q','s','sc','st','sf']];
const own=(o,i,c)=>{const r=res(o,i,c);for(const k of FIELD[c])o.fl[i][k]=r[k];o.fl[i].sm[c]=-1;return o.fl[i];};
function link(o,i,c,t){ let j=t;for(let n=0;n<3;n++){if(j===i){own(o,t,c);break;}const q=o.fl[j].sm[c];if(q<0||q>=o.f)break;j=q;}o.fl[i].sm[c]=t; }
const grid=p=>({nx:Math.floor(p.w-.2),nz:Math.floor(p.d+.01)});
const cellPos=(p,i,j)=>{const g=grid(p);return[i-g.nx/2+.5,-(p.d-g.nz)/2-.5-j];};
function clampH(p,o){ const [W1,D1]=SIZES[o.s],mx=Math.max(0,p.w/2-W1/2-.2),z0=-(p.d-D1-.35);o.hx=Math.max(-mx,Math.min(mx,o.hx));o.hz=Math.max(z0,Math.min(-.75,o.hz));return o; }
const STEP=TREE.length+3;
function hitsHouse(p,o,i,j){ if(o.gone)return false;const [W1,D1]=SIZES[o.s],[x,z]=cellPos(p,i,j);return x>o.hx-W1/2-.38&&x<o.hx+W1/2+.38&&z<o.hz+.35&&z>o.hz-D1-.4; }
/* 加蓋：新的樓層跟下面那一層一樣（12/28 22:35 主委「大房子了外觀卻沒變三樓」） */
function raise(o,n){ for(;o.f<n;o.f++)Object.assign(o.fl[o.f],JSON.parse(JSON.stringify(o.fl[o.f-1])),{sm:[0,1,2,3,4].map(()=>o.f-1)});return o; }
const doorX=o=>(o.mir?-1:1)*SIZES[o.s][0]*.25;
function freeCell(p,o,i,j,t){ if(hitsHouse(p,o,i,j))return'房子占著這一格';const [x,z]=cellPos(p,i,j);if(t!==STEP&&Math.abs(x-o.hx-doorX(o))<.75&&z>o.hz)return'這裡是門口的走道';return''; }
const isTree=t=>t<NT, big=t=>isTree(t)&&!TREE[t].pl, treesOf=o=>o.it.filter(t=>big(t[0])).length, spec=t=>isTree(t)?TREE[t]:ITEM[t-NT];
const worldOf=(p,x,z)=>p.back?[p.x-x,p.z-z]:[p.x+x,p.z+z];
/* ===== 價目：用掉的材料＝現在這棟的總和，拆掉就還 ===== */
function pieces(o,f){ if(!o.gone){for(let i=0;i<o.f;i++){f(WALL[res(o,i,0).m]);{const q=res(o,i,1);f(WIN[q.w]);if(q.ws)f(WIN[q.ws-1]);if(q.wk)f(WIN[q.wk-1]);}const bl=res(o,i,2).b,aw=res(o,i,3).a,dm=res(o,i,4).d;if(i&&bl)f(BAL[bl-1]);if(aw)f(AWN[aw-1]);DEC.forEach((q,n)=>{if(dm>>n&1&&!(i&&n===4))f(q);});}
  f(ROOF[o.roof]);f(DOOR[o.door]);TOPDEC.forEach((q,n)=>{if(o.top>>n&1)f(q);});if(o.fence)f(FENCE[o.fence-1]);f(GND[o.gnd]);for(const t of o.it)f(spec(t[0]));} }
/* 房子本體是用錢買的；材料只算加蓋的樓層和換上去的設計 */
const UPW=40,UPS=32;
function cost(o){ let a=o.gone?0:(o.f-1)*UPW,b=o.gone?0:(o.f-1)*UPS;pieces(o,q=>{a+=q.c[0];b+=q.c[1];});return[a,b]; }
const uses=o=>{const u={};pieces(o,q=>{if(q.c[2]){const e=u[q.key]=u[q.key]||[0,q.c[2]];e[0]++;}});return u;};
/* 還沒付的錢＝比「曾經買過的數量」多出來的部分 */
const owe=(o,bk)=>{let t=0;const u=uses(o);for(const k in u)t+=Math.max(0,u[k][0]-(bk[k]||0))*u[k][1];return t;};
const grant=(o,bk)=>{const u=uses(o);for(const k in u)bk[k]=Math.max(bk[k]||0,u[k][0]);};

/* ===== 近看：整戶合成一個模型 ===== */
const TSLOT=[[-.36,.86],[0,.5],[-.1,.76],[.3,.74],[-.24,.32],[.36,.5],[.3,.3],[0,.13],[0,.52],[-.4,.5],[.17,.5]];
function setSize(s){[w,d]=SIZES[s];m=w/2;}
function drawHouse(o){ setSize(o.s);const k=o.mir?-1:1,dx=k*w*.25,wx=-k*w*.232,top=GH+FH*(o.f-1);ctx.B=o.cb;ctx.C=o.cc;ctx.D=o.cd;
  for(let i=0;i<o.f;i++){ const y=i?GH+FH*(i-1):0,H=i?FH:GH,W0=res(o,i,0),L=WALL[W0.m].l,q={fl:i,win:i?[-w*.235,w*.235]:[wx],dx,k};ctx.A=W0.ca;ctx.wl=L;
    at(0,y,0,0,()=>{ B(A,0,H/2,-d/2,w,H,d,0,0,0,0,-1);
      if(i)B(Bc,0,.02,-d/2,w+.12,.16,d+.12);else B(stoneC,0,.2,-d/2,w+.12,.42,d+.12,0,0,0,0,2);
      for(const s of[-1,1])for(const z of[.01,-d-.01])B(Bc,s*(m-.08),H/2,z,.18,H,.14);
      const wy=i?1.47:1.5; const wn=res(o,i,1),small=()=>{B(cream,0,-.7,.06,1.4,.1,.2);pane(1.0,1.12,0,2,2);},side=wn.ws?WIN[wn.ws-1].f:small,rear=wn.wk?WIN[wn.wk-1].f:small;
      for(const s of[-1,1]){at(s*m,wy,-d*.52,s*PI/2,side);at(s*w*.23,wy,-d,PI,rear);}for(const x of q.win)at(x,wy,0,0,WIN[wn.w].f);if(!i)at(dx,0,0,0,DOOR[o.door].f);
      const bl=i?res(o,i,2).b:0;if(bl){const b0=BAL[bl-1];b0.f();if(b0.post){const lo=i>1&&BAL[res(o,i-1,2).b-1]?.post?-FH+2.2:-y;for(const s of[-1,1]){B(Bc,s*(m-.1),lo/2,b0.post,.16,-lo,.16);if(lo===-y)B(stoneC,s*(m-.1),-y+.2,b0.post,.34,.4,.34,0,0,0,0,2);}}}
      const aw=res(o,i,3).a;if(aw)at(0,i?-.12:0,0,0,AWN[aw-1].f);
      const dm=res(o,i,4).d;q.F=res(o,i,4);q.eave=i===o.f-1&&!FLAT(o.roof);/* 最上面那層有屋簷，匾額要掛低一點才看得到 */DEC.forEach((e,n)=>{if(dm>>n&1)at(0,i?-.03:0,0,0,()=>e.f(q));});
      /* 每一戶門邊都有一盞門燈（掛了壁燈或紅燈籠就用那個） */
      if(!i&&!(dm&5))at(dx-k*.98,q.eave&&dm>>8&1?1.76:2.02,0,0,()=>{B(iron,0,.16,.1,.05,.2,.2);B(iron,0,.12,.17,.24,.05,.24);B(0xffe9a0,0,-.02,.17,.16,.24,.16);B(iron,0,-.16,.17,.2,.04,.2);}); }); }
  at(0,top,0,0,()=>{ROOF[o.roof].f();const fl0=FLAT(o.roof),far=ROOF[o.roof].far;TOPDEC.forEach((e,n)=>{if(!(o.top>>n&1)||e.flat&&!fl0)return;const [u,v]=TSLOT[n];if(fl0)at(k*u*w,.2,-v*d,0,e.f);else if(n===0)at(-k*w*.29,RTOP[o.roof]*.42,-d*.74,0,e.f);else at(k*u*w*(far==='h'?.35:far==='f'?0:.9)+(far==='f'?0:0),RTOP[o.roof]-.05,far==='f'?-d*(.5+u):-d/2,0,e.f);});}); }
function fenceRuns(p,o){ const x=p.w/2-.16,zb=-p.d+.16,g=o.hx+doorX(o);return[[-x,zb,x,zb,PI],[-x,-.16,-x,zb,-PI/2],[x,-.16,x,zb,PI/2],[-x,-.16,g-.75,-.16,0],[g+.75,-.16,x,-.16,0]].map(r=>[...r,Math.hypot(r[2]-r[0],r[3]-r[1])]).filter(r=>r[5]>.35&&(r[4]!==0||r[2]>r[0])); }
const itemCol=t=>t[5]||spec(t[0]).col||0xffffff;
function bake(p,o){ begin();const G=GND[o.gone?0:o.gnd];B(G.def,0,-.02,-p.d/2,p.w-.06,.08,p.d-.06,0,0,0,0,G.l);const pl=-o.hz-.45;if(pl>.3&&!o.gone)B(0xcfc5b2,o.hx+doorX(o),.03,-pl/2,1.05,.06,pl,0,0,0,0,2);
  if(!o.gone)at(o.hx,0,o.hz,0,()=>drawHouse(o));else at(o.hx+doorX(o),0,-.9,0,()=>{B(wood,0,.55,0,.1,1.1,.1);B(0xb07a48,0,1.05,.04,1.3,.62,.08);B(milk,0,1.05,.09,1.12,.46,.02);B(red,0,1.05,.105,.7,.1,.01);});
  if(o.gone)return finishN();
  if(o.fence)for(const [x0,z0,x1,z1,r,L] of fenceRuns(p,o)){const n=Math.max(1,Math.round(L));for(let i=0;i<n;i++){const t=(i+.5)/n;at(x0+(x1-x0)*t,0,z0+(z1-z0)*t,r,FENCE[o.fence-1].f,L/n,1,1);}}
  for(const t of o.it){if(isTree(t[0]))continue;const [x,z]=cellPos(p,t[1],t[2]);ctx.A=itemCol(t);ctx.wl=0;at(x,.02,z,t[3]*PI/4,spec(t[0]).f,[.78,1,1.25][t[4]]);}
  return finishN(); }

/* ===== 遠看：全鎮共用的簡單零件 ===== */
const FGEO={};{ const mk=(k,f)=>{begin();ctx.A=0xff0000;ctx.B=0x00ff00;ctx.C=0x0000ff;ctx.wl=99;f();FGEO[k]=finish();};
  mk('box',()=>B(A,0,.5,0,1,1,1,0,0,0,0,-1));
  mk('gable',()=>{for(const s of[-1,1])tri(A,s>0?[[.46,0,.46],[.46,0,-.46],[.46,.95,0]]:[[-.46,0,-.46],[-.46,0,.46],[-.46,.95,0]],-1);quad(C,[-.5,-.04,.5],[.5,-.04,.5],[.5,1,0],[-.5,1,0]);quad(C,[.5,-.04,-.5],[-.5,-.04,-.5],[-.5,1,0],[.5,1,0]);quad(C,[.5,-.04,.5],[-.5,-.04,.5],[-.5,.9,0],[.5,.9,0]);quad(C,[-.5,-.04,-.5],[.5,-.04,-.5],[.5,.9,0],[-.5,.9,0]);});
  mk('hip',()=>{const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],e=[-.5,0,-.5],r=[-.12,1,0],s=[.12,1,0];quad(C,a,b,s,r);quad(C,c,e,r,s);tri(C,[b,c,s,e,a,r]);quad(B&&Bc,b,a,e,c);});
  mk('arch',()=>{const p=arcP(.5,0,PI,8,0,0,2);ext(A,p,-.47,.47,-1);for(let i=0;i<8;i++)quad(C,[p[i][0]*1.03,p[i][1]*1.03,.5],[p[i][0]*1.03,p[i][1]*1.03,-.5],[p[i+1][0]*1.03,p[i+1][1]*1.03,-.5],[p[i+1][0]*1.03,p[i+1][1]*1.03,.5]);});
  const q=(c,x,y,a,b,z)=>quad(c,[x-a/2,y-b/2,z],[x+a/2,y-b/2,z],[x+a/2,y+b/2,z],[x-a/2,y+b/2,z],c===C?41:0);
  mk('win',()=>{q(Bc,0,0,1.16,1.12,.04);q(C,0,0,.94,.92,.06);q(Bc,0,0,.07,.92,.07);q(Bc,0,.14,.94,.05,.075);});
  mk('door',()=>{q(Bc,0,1.2,1.34,2.4,.05);q(A,0,1.12,1.06,2.2,.08);q(C,0,1.6,.6,.7,.1);});
  mk('blob',()=>blob(A,0,.5,0,.5,.5,.5)); }
const _p=new T.Vector3(),_q=new T.Quaternion(),_s=new T.Vector3(),_e=new T.Euler(),_m=new T.Matrix4();
const BALF=[wood,stoneC,leafG,wood,iron,0xc8693f,jade,0x8fb3a8,0x8fb3a8,0xbdb8ae,milk,0xcfc6b4,brickC,0xaed6de,milk,wood,0xb07a48,bamboo,wood,wood,iron,wood,iron,wood];
const AWNF={5:0xa9d4d6,6:0x3f7fa8,7:0xcac4b8,8:0xb5442e,10:silver,11:0xb5442e,17:0xc9a45e,18:silver,21:0xa8d6de,22:leafG,23:0x5f6468};
function farParts(p,o){ const out=[];setSize(o.s);const k=o.mir?-1:1,dx=k*w*.25;
  const put=(key,x,y,z,sx,sy,sz,ca,pat=0,r=0,rx=0,cc=o.cc,cb=o.cb)=>{let X0=x,Z0=z;if(p.back){X0=-X0;Z0=-Z0;r+=PI;}_e.set(rx,r,0,'YXZ');_m.compose(_p.set(p.x+X0,y,p.z+Z0),_q.setFromEuler(_e),_s.set(sx,sy,sz));const a=lin(ca),b=lin(cb),c=lin(cc);out.push({k:key,m:Float32Array.from(_m.elements),c:Float32Array.of(a.r,a.g,a.b,pat,b.r,b.g,b.b,c.r,c.g,c.b,p.x,p.z)});};
  const H=(key,x,y,z,...r)=>put(key,o.hx+x,y,o.hz+z,...r);let y=0;if(o.gone){put('box',0,-.06,-p.d/2,p.w-.06,.08,p.d-.06,GND[0].def,GND[0].l);return out;}
  for(let i=0;i<o.f;i++){const h0=i?FH:GH,W0=res(o,i,0),wq=res(o,i,1),wi=wq.w,ft=WIN[wi].g===FT,HW=(j,x,z,r)=>{const f=j&&WIN[j-1].g===FT,b=j?f?[1.5,2.3]:[1.24,1.44]:[1,1.1];H('win',x,y+1.5+(f?-.28:0),z,b[0],b[1],1,0xffffff,0,r,0,gl);};H('box',0,y,-d/2,w,h0,d,W0.ca,WALL[W0.m].l);
    for(const x of i?[-w*.235,w*.235]:[-k*w*.232])H('win',x,y+1.5+(ft?-.28:0),0,ft?1.5:1.24,ft?2.3:1.44,1,0xffffff,0,0,0,gl);
    for(const s of[-1,1]){HW(wq.ws,s*m,-d*.52,s*PI/2);HW(wq.wk,s*w*.23,-d,PI);}
    if(!i)H('door',dx,0,0,1,1,1,o.cd,0,0,0,gl);const bl=i?res(o,i,2).b:0,aw=res(o,i,3).a,dm=res(o,i,4).d;
    if(bl){H('box',0,y-.13,.5,w+.06,.18,1.05,o.cb);H('box',0,y+.2,1,w,.6,.07,BALF[bl-1]);}if(aw)H('box',0,y+2.4,.42,w+.2,.1,1,AWNF[aw]??o.cc,0,0,.3);
    if(dm&2)for(const x of i?[-w*.235,w*.235]:[-k*w*.232])H('box',x,y+.55,.3,1.4,.4,.36,leafG);if(dm&4)H('box',-k*(m-.17),y,.06,.42,h0,.14,0x4f8f45);if(dm>>14&1)H('box',0,y+2.1,.14,w,.5,.24,0xd8417f);if(dm&8)for(const s of[-1,1])H('blob',i?s*(m-.2):dx+s*.88,y+1.7,.34,.5,.5,.5,red);
    y+=h0;}
  const T0=res(o,o.f-1,0),pt=WALL[T0.m].l,f=ROOF[o.roof].far,h=RTOP[o.roof];
  if(f==='g')H('gable',0,y,-d/2,w+.7,h-.1,d+.9,T0.ca,pt);else if(f==='f')H('gable',0,y,-d/2,d+.9,h-.1,w+.8,T0.ca,pt,PI/2);else if(f==='h')H('hip',0,y-.1,-d/2,w+1.1,h,d+1.1,o.cc);else if(f==='b')H('arch',0,y,-d/2,w+.1,h*.95,d+.4,T0.ca,pt);
  else if(f==='s'){H('box',0,y,-d/2,w,h*.62,d,T0.ca,pt);H('box',0,y+h*.68,-d/2,w+.6,.1,d+.8,o.cc,0,0,.12);}else{H('box',0,y,-d/2,w+.2,.2,d+.2,o.cb);H('box',0,y+.2,-d/2,w,.62,d,T0.ca,pt);H('box',0,y+.82,-d/2,w+.12,.08,d+.12,o.cc);}
  if(o.top&1)H('box',-k*w*.32,y+.2,-d*.78,.55,h*.6+.9,.55,stoneC,2);if(o.top&12&&FLAT(o.roof))H('box',k*w*.3,y+.4,-d*.74,.9,1.2,.9,o.top&8?silver:0xb0713d);
  const G=GND[o.gnd];put('box',0,-.06,-p.d/2,p.w-.06,.08,p.d-.06,G.def,G.l);const pl=-o.hz-.45;if(pl>.3)put('box',o.hx+dx,0,-pl/2,1.05,.06,pl,0xcfc5b2,2);
  if(o.fence){const [,c,fh]=FENCE[o.fence-1].far;for(const [x0,z0,x1,z1,r,L] of fenceRuns(p,o))put('box',(x0+x1)/2,0,(z0+z1)/2,L,fh,o.fence===3||o.fence===15?.5:.12,c,0,r);}
  for(const t of o.it){if(isTree(t[0]))continue;const [x,z]=cellPos(p,t[1],t[2]),F=spec(t[0]).far,sc=[.78,1,1.25][t[4]];if(F[0]==='b')put('box',x,.02,z,(F[3]||.8)*sc,F[2]*sc,(F[3]||.7)*sc,t[5]&&spec(t[0]).col?t[5]:F[1],0,t[3]*PI/4);else put('blob',x,.02,z,F[1]*2*sc,F[2]*sc,F[1]*2*sc,itemCol(t));}
  return out; }
function treeParts(p,o,i0){ const out=[];if(o.gone)return out;for(const t of o.it){if(!isTree(t[0]))continue;const [cx,cz]=cellPos(p,t[1],t[2]),[X0,Z0]=worldOf(p,cx,cz),K0=TREE[t[0]];{const K9=K0.pl?.5:K0.hero||K0.gold?1.9:1.3,sc=[.72,1,1.32][t[4]];out.push({x:X0,z:Z0,r:K9*sc,h:(K0.pl?.8:K0.hero||K0.gold?5:4)*sc,q:treeRecs(growTree(t[0],t[5]?Math.min(t[5]-1,LEAF.length-1):K0.leaf,[.72,1,1.32][t[4]],i0*31+t[1]*7+t[2]*3),X0,.02,Z0,t[3]*PI/4+(p.back?PI:0))});}}return out; }
/*MATS*/
function Buckets(sc,shadow,MATF){ const map=new Map();return{map,begin(){for(const b of map.values())b.n=0;},
  add(k,r){let b=map.get(k);if(!b||b.n>=b.cap){const cap=b?b.cap*2:64,g=new T.BufferGeometry(),s=FGEO[k];for(const n in s.attributes)g.setAttribute(n,s.attributes[n]);g.setIndex(s.index);const mat=new Float32Array(cap*16),col=new Float32Array(cap*12);if(b){mat.set(b.mat);col.set(b.col);sc.remove(b.mesh);b.mesh.dispose();}
    const ms=tagM(new T.InstancedMesh(g,MATF,cap));ms.instanceMatrix=new T.InstancedBufferAttribute(mat,16);ms.instanceMatrix.usage=T.DynamicDrawUsage;const ib=new T.InstancedInterleavedBuffer(col,12,1);ib.usage=T.DynamicDrawUsage;for(const [n,z,o] of [['iA',4,0],['iB',3,4],['iC',3,7],['iP',2,10]])g.setAttribute(n,new T.InterleavedBufferAttribute(ib,z,o));
    ms.frustumCulled=false;ms.castShadow=ms.receiveShadow=shadow;sc.add(ms);b={n:b?b.n:0,cap,mat,col,mesh:ms,ib,tri:s.index.count/3};map.set(k,b);}b.mat.set(r.m,b.n*16);b.col.set(r.c,b.n*12);b.n++;},
  end(){for(const b of map.values()){b.mesh.count=b.n;b.mesh.visible=b.n>0;if(b.n){b.mesh.instanceMatrix.updateRange.count=b.n*16;b.mesh.instanceMatrix.needsUpdate=true;b.ib.updateRange.count=b.n*12;b.ib.needsUpdate=true;}}}};}
const n36=(v,l)=>Math.max(0,Math.round(v)).toString(36).padStart(l,'0'),lim=(v,n)=>Math.max(0,Math.min(v|0,n-1));
function encode(o){ return'H4'+[o.s+(o.mir?3:0),o.f,o.roof,o.door,o.fence,o.gnd].map(v=>v.toString(36)).join('')+n36(o.top,3)+n36(o.cb,5)+n36(o.cc,5)+n36(o.cd,5)+n36((o.hx+10)*20,3)+n36((o.hz+10)*20,3)
  +o.fl.map(F=>n36(F.m,1)+n36(F.ca,5)+n36(F.w,1)+n36(F.b,1)+n36(F.a,1)+n36(F.d,6)+n36(F.sm.reduce((a,v)=>a*4+v+1,0),2)+n36(F.ws,1)+n36(F.wk,1)).join('')+o.it.map(t=>n36(t[0],2)+n36(t[1],1)+n36(t[2],1)+n36(t[3]*3+t[4],1)+n36(t[5],5)).join('')+codeT(o); }
/* 匾額和招牌的字接在外觀代碼後面，沒有的房子代碼不變：~ 樓層 q 三個字 ／ ~ 樓層 s 四個字 中間的顏色 字的顏色 邊框的顏色。一個字四碼，顏色五碼（zzzzz＝原本的） */
const n4=(s,n)=>{const L=[...s];return Array.from({length:n},(_,i)=>n36(L[i]?L[i].codePointAt(0):0,4)).join('');},nc=v=>v>=0?n36(v,5):'zzzzz';
const codeT=o=>o.fl.map((F,i)=>(F.d>>8&1&&F.q?'~'+i+'q'+n4(F.q,3):'')+(F.d>>9&1&&(F.s||F.sc>=0||F.st>=0||F.sf>=0)?'~'+i+'s'+n4(F.s,4)+nc(F.sc)+nc(F.st)+nc(F.sf):'')).join('');
function readT(o,L){ for(const t of L){const m=/^([012])(?:q([0-9a-z]{12})|s([0-9a-z]{16})([0-9a-z]{5})([0-9a-z]{5})([0-9a-z]{5})?)$/.exec(t);if(!m)return false;const F=o.fl[m[1]],tx=(c,n)=>{let s='';for(let i=0;i<n;i++){const v=parseInt(c.slice(i*4,i*4+4),36);if(v>32&&v<0x110000&&!(v>=0xd800&&v<0xe000))s+=String.fromCodePoint(v);}s=cleanT(s,n);return badT(s)?'':s;},co=c=>{const v=parseInt(c,36);return v<=0xffffff?v:-1;};if(m[2])F.q=tx(m[2],3);else{F.s=tx(m[3],4);F.sc=co(m[4]);F.st=co(m[5]);F.sf=m[6]?co(m[6]):-1;}}return true; }
function decode(s,p){ const [s0,...ex]=String(s).trim().split('~');s=s0;if(ex.length&&s[1]!=='4')return null;let q=2;const g=l=>parseInt(s.slice(q,q+=l),36),col=()=>Math.min(g(5),0xffffff);
  if(/^H(?:[23][0-9a-z]{81}|4[0-9a-z]{87})([0-9a-z]{10})*$/.test(s)){const v4=s[1]==='4',v3=v4||s[1]==='3',a=g(1),o=base0();o.s=v3?Math.min(2,a%3):a&1;o.mir=v3?(a>=3?1:0):a>>1&1;o.f=Math.max(1,lim(g(1),4));o.roof=lim(g(1),ROOF.length);o.door=lim(g(1),DOOR.length);o.fence=lim(g(1),FENCE.length+1);o.gnd=lim(g(1),GND.length);o.top=g(3)&(1<<TOPDEC.length)-1;o.cb=col();o.cc=col();o.cd=col();o.hx=g(3)/20-10;o.hz=g(3)/20-10;
    for(const F of o.fl){F.m=lim(g(1),WALL.length);F.ca=col();F.w=lim(g(1),WIN.length);F.b=lim(g(1),BAL.length+1);F.a=lim(g(1),AWN.length+1);F.d=g(6)&(2**DEC.length-1);let v=g(2);for(let c=4;c>=0;c--){F.sm[c]=v%4-1;v=v/4|0;}if(v4){F.ws=lim(g(1),WIN.length+1);F.wk=lim(g(1),WIN.length+1);}}
    while(q<s.length&&o.it.length<MAXI){const t=[lim(g(2),NT+ITEM.length),g(1),g(1)],v=g(1);t.push((v/3|0)%8,v%3,col());o.it.push(t);}if(!readT(o,ex))return null;return fit(o,p);}
  /* 第一版的代碼：換成新的寫法 */
  if(/^H1[0-9a-z]{33}([0-9a-z]{9})*$/.test(s)){const o=base0(),a=g(1);o.s=a&1;o.mir=a>>1&1;o.f=Math.max(1,lim(g(1),4));const mt=lim(g(1),4);o.roof=lim(g(1),5);const wn=lim(g(1),5);o.door=lim(g(1),4);const aw=lim(g(1),4),bl=lim(g(1),5);o.fence=lim(g(1),5);o.gnd=lim(g(1),4);const de=g(2),ca=col();o.cb=col();o.cc=col();o.hx=g(3)/20-10;o.hz=g(3)/20-10;o.top=(de&1)|(de>>6&1)<<1|(de>>7&1)<<2;
    const dm=(de>>1&1)|(de>>2&1)<<1|(de>>4&1)<<2|(de>>5&1)<<3|(de>>3&1)<<4;o.fl.forEach((F,i)=>{F.m=mt===3?(i?1:2):mt;F.ca=mt===3&&!i?0xc9c0b0:ca;F.w=wn;F.b=i===1?bl:0;F.a=i?0:aw;F.d=i?dm&0b110:dm;});const mp=[0,5,2,11,2,23,NT,NT+1,NT+2,NT+3,NT+4,NT+5,NT+6,NT+7];
    while(q<s.length&&o.it.length<MAXI){const t=[mp[lim(g(1),14)],g(1),g(1)],v=g(1),c=col();t.push((v/3|0)%8,v%3,isTree(t[0])||!spec(t[0]).col?0:c);o.it.push(t);}return fit(o,p);}
  return null; }
function fit(o,p){ clampH(p,o);const g=grid(p),seen=new Set();let nt=0;o.it=o.it.filter(t=>{const k=t[1]+','+t[2];if(big(t[0])&&++nt>MAXT)return false;if(t[1]>=g.nx||t[2]>=g.nz||seen.has(k)||freeCell(p,o,t[1],t[2],t[0]))return false;seen.add(k);return true;});return o; }
