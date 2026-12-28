/* ===== 撿木頭、石頭：北岸森林的路邊，每天換位置；撿滿今天的份就沒了 ===== */
/* 每天木頭 6 堆、石頭 6 堆，一堆 1～3 個，平均各 10 個（12/28 主委） */
const GWOOD=6,GSTONE=6,GAMT=[1,1,1,2,2,3];
function Gather(parent,h,env){ const G=new T.Group(),MN=h.mat||patMat(false,env);G.name='路邊的木頭和石頭';parent.add(G);const mk=f=>{begin();f();const g=finishN();const ms=tagM(new T.InstancedMesh(g,MN,16));ms.count=0;ms.frustumCulled=false;ms.castShadow=ms.receiveShadow=true;G.add(ms);return ms;};
  const log=(x,y,z,r,l,a)=>at(x,y,z,a,()=>{D(0x7a4b2e,0,0,0,r,r,l,0,PI/2,9);for(const s of[-1,1]){D(0xe2b67c,s*(l/2+.004),0,0,r*.86,r*.86,.012,0,PI/2,9);D(0xb98250,s*(l/2+.011),0,0,r*.4,r*.4,.012,0,PI/2,8);}});
  const M=[mk(()=>{log(0,.13,-.15,.13,.95,.06);log(.04,.13,.14,.13,.88,-.08);log(0,.35,0,.12,.8,.1);blob(0x5f9c47,.3,.42,.02,.09,.05,.08);}),mk(()=>{blob(0x9c968a,-.2,.02,.05,.26,.24,.22);blob(0x8b857a,.2,.02,-.06,.22,.19,.2);blob(0xb3ac9e,.02,.02,.22,.17,.13,.15);blob(0xa49d90,0,.2,-.02,.18,.15,.16);})];
  let list=[],day='',got=null;
  function build(d1,taken){ day=d1;got=taken;let q=7;for(const c of d1)q=(q*131+c.charCodeAt(0))%2147483647;const r=()=>((q=q*16807%2147483647)/2147483647);const seg=[];let sum=0;
    for(const P of h.paths||[])for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(!a||!b)continue;const z0=Math.min(a[1],b[1]);if(z0>-146)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.4)continue;seg.push([a,b,l]);sum+=l;}
    list=[];for(let n=0;n<4000&&list.length<GWOOD+GSTONE&&sum;n++){let v=r()*sum,s=seg[0];for(const e of seg){if((v-=e[2])<0){s=e;break;}}const u=r(),k=(r()<.5?-1:1)*(1.3+r()*1.6),nx=(s[1][1]-s[0][1])/s[2],nz=-(s[1][0]-s[0][0])/s[2],x=s[0][0]+(s[1][0]-s[0][0])*u+nx*k,z=s[0][1]+(s[1][1]-s[0][1])*u+nz*k;
      if(z>-147||list.some(e=>(e.x-x)**2+(e.z-z)**2<81)||!h.walk(x,z)||!h.walk(x+.7,z)||!h.walk(x-.7,z)||!h.walk(x,z+.7)||!h.walk(x,z-.7))continue;const y=h.ground(x,z);if(!Number.isFinite(y)||Math.abs(h.ground(x+.5,z)-y)>.3||Math.abs(h.ground(x,z+.5)-y)>.3)continue;list.push({x,z,y,r:r()*6.28,k:list.length%2,i:list.length,n:GAMT[r()*6|0]});}
    draw();return list.length; }
  function draw(){ const n=[0,0],m1=new T.Matrix4(),e=new T.Euler(),qn=new T.Quaternion(),s=new T.Vector3(1.15,1.15,1.15);for(const t of list){if(got>>>t.i&1)continue;e.set(0,t.r,0);m1.compose(new T.Vector3(t.x,t.y+.01,t.z),qn.setFromEuler(e),s);M[t.k].setMatrixAt(n[t.k]++,m1);}M.forEach((ms,i)=>{ms.count=n[i];ms.visible=n[i]>0;ms.instanceMatrix.needsUpdate=true;}); }
  return{group:G,build,get list(){return list;},get day(){return day;},near(x,z){for(const t of list)if(!(got>>>t.i&1)&&(t.x-x)**2+(t.z-z)**2<1.7)return t;return null;},take(t){got=(got|(1<<t.i))>>>0;draw();return got;},left:()=>list.filter(t=>!(got>>>t.i&1)).length}; }
