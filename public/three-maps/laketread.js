/* 洞府門前的三塊石板（主委 12/27「洞府的石板浮在半空中」）。
   以前是三片平放的薄圓片，只照正中間的高度放，旁邊的地是斜的，所以懸空；小盞那塊最嚴重，一邊離地 17 公分，還卡在竹子裡。
   現在每一塊都有一圈石座埋進土裡（側面往下半公尺，斜坡上也不會露空），中間的圓石板順著地面的斜度躺，踩下去只有中間那塊往下沉 7 公分。
   石板一直都在。人站上去，腳就在石板上：X.zone.ground 在這三塊的範圍裡加高，所以小盞、石頭、玩家都不用另外算高度。 */
window.LakeTread=({X,T})=>{
const {sin,cos,PI,hypot,max,min}=Math,UP=.17,DN=.10,SEAT=.10,RP=.84,RS=1.04;
/* 我、小盞、石頭。小盞那塊移到門前平的地方，不在竹子裡 */
const AT=[[88.3,19.4],[93.0,18.45],[90.6,17.2]];let list=[];
const nz=(a,b)=>.5*sin(a*3+b*1.7)+.3*sin(a*7-b*2.3)+.2*sin(a*13+b*5.1);
/* 把一條側面的線轉一圈變成石頭。線上每一點：[半徑, 高度, 亮度]；轉角保持銳利 */
function turn(line,col,k,{wr=.008,wy=.005,moss=0,n=56}={}){const P=[],N=[],C=[],I=[],base=new T.Color(col).convertSRGBToLinear(),mo=new T.Color('#4c6a3f').convertSRGBToLinear(),c=new T.Color();
 for(let j=0;j<line.length-1;j++){const a=line[j],b=line[j+1],dr=b[0]-a[0],dy=b[1]-a[1],l=hypot(dr,dy)||1,nr=-dy/l,ny=dr/l,o=P.length/3;
  for(let i=0;i<=n;i++){const t=i/n*2*PI;for(const q of [a,b]){const f=q[0]>.3?1+wr*nz(t,k):1,r=q[0]*f,y=q[1]+(q[0]>.2?wy*nz(t*1.3+2,k+q[0]*4):0);P.push(r*sin(t),y,r*cos(t));N.push(nr*sin(t),ny,nr*cos(t));
    const v=(q[2]??1)*(.97+(q[0]<.57?.012:.10)*nz(t*2+q[0]*5,k+3)),m=moss*max(0,min(1,(.075-q[1])*9+.55*nz(t*2.1,k+1)));c.copy(base).multiplyScalar(v).lerp(mo,m);C.push(c.r,c.g,c.b)}
   if(i<n){const s=o+i*2;I.push(s,s+1,s+2,s+1,s+3,s+2)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
/* 跟旁邊的石頭同一種水墨筆觸 */
const stone=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),s=X.scene.getObjectByName('松汀・淺水');if(s&&s.material.onBeforeCompile)m.onBeforeCompile=s.material.onBeforeCompile;return m};
const mk=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
/* 量腳下這一圈地：斜度，和最高的地方（石座要蓋過去） */
function lie(g,x,z){let a=0,b=0,c=0,h=0;const P=[];for(const r of [.35,.7,RS])for(let k=0;k<16;k++){const u=r*cos(k*PI/8),v=r*sin(k*PI/8),y=g(x+u,z+v);P.push([u,v,y]);a+=u*y;b+=u*u;c+=v*y;h+=y}const sx=a/b,sz=c/b;h/=P.length;return {sx,sz,h:h+max(0,...P.map(([u,v,y])=>y-h-sx*u-sz*v))}}
function make(g,[x,z],k){const {sx,sz,h}=lie(g,x,z),G=new T.Group(),mat=stone(),lit=stone();G.name='洞府・石板';
 const seat=mk(turn([[.868,-.10,.25],[.872,SEAT-.012,.42],[.892,SEAT,1],[.99,SEAT,1.04],[RS-.012,SEAT-.022,.98],[RS+.03,-.02,.80],[RS+.09,-.50,.6]],'#7d847b',k*2.1+1,{moss:.55}),mat);
 const plate=mk(turn([[0,0,1.02],[.56,0,1.04],[.572,-.009,.55],[.598,-.009,.55],[.61,0,1.04],[RP-.045,0,1.04],[RP-.006,-.024,.95],[RP,-.17,.60]],'#a3a698',k*3.7),lit);
 /* 發亮：從石板和石座中間的縫透出來 */const gp=[],gc=[],gi=[];for(let i=0;i<=48;i++){const t=i/24*PI;for(const [r,v] of [[.846,1],[.90,.55],[1.03,0]]){gp.push(r*sin(t),0,r*cos(t));gc.push(v,v,v)}if(i<48){const s=i*3;gi.push(s,s+1,s+3,s+1,s+4,s+3,s+1,s+2,s+4,s+2,s+5,s+4)}}const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));gg.setAttribute('color',new T.Float32BufferAttribute(gc,3));gg.setIndex(gi);
 const halo=new T.Mesh(gg,new T.MeshBasicMaterial({color:'#ffca70',vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));halo.position.y=SEAT+.012;halo.renderOrder=3;halo.visible=false;
 plate.position.y=UP;G.add(seat,plate,halo);G.position.set(x,h,z);G.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-sx,1,-sz).normalize());X.scene.add(G);
 const o={x,z,G,p:UP,/* 踩下去多少：0 沒踩、1 踩到底 */press(k){o.p=UP-(UP-DN)*max(0,min(1,k));plate.position.y=o.p},/* 有沒有發亮 */lit(on){halo.visible=!!on;halo.material.opacity=on?.85:0;lit.color.set(on?'#ffe2ac':'#ffffff');lit.emissive.set(on?'#2c1f08':'#000000')},
  at:(u,v)=>h+sx*(u-x)+sz*(v-z)+(hypot(u-x,v-z)<RP+.03?o.p:SEAT),get top(){return h+o.p}};return o}
return {AT,/* 進雲湖時擺好 */enter(){const Z=X.zone;if(!Z.treadWrap){const g=Z.treadWrap=Z.ground;Z.ground=(x,z,meshFloor)=>{if(x>86&&x<95&&z>15&&z<21)for(const t of list)if(hypot(x-t.x,z-t.z)<RS)return t.at(x,z);return g(x,z,meshFloor)}}
  if(!list.length||list[0].G.parent!==X.scene){list=[];const g=Z.treadWrap;list=AT.map((p,k)=>make(g,p,k))}return list},get list(){return list}}};
