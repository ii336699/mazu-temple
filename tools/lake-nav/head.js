/* 雲湖走路用的地圖：哪裡走得到、哪裡有大石頭和大樹。這個檔是工具做出來的，不要手改。
   雲湖的地形、石頭、松樹動過以後，請跑 tools/lake-nav/bake.py 重做一次；沒重做也不會壞，會自動改回以前的走法。 */
window.LakeNav=(()=>{const g=.25,x0=-80,z0=-86,W=788,D=700,G=.75,W3=262,D3=233,{hypot,floor,abs,min,max,ceil,round}=Math;let ok=null,okN=null,zone=null,on=false,hy=null,pen=null,wi=0;
const cell=(x,z)=>{const i=floor((x-x0)/g),j=floor((z-z0)/g);return i<0||j<0||i>=W||j>=D?-1:j*W+i};
const sig=Z=>[...Array(60)].reduce((a,_,i)=>a+round(Z.ground(-60+i*2.1,-60+(i*37)%130)*100),Z.stand?Z.stand.length:0);
/* 進雲湖時接上去。raw 是地圖原本的規則 */
function use(Z){if(zone===Z)return on;zone=Z;
 // The map owns this callback. A delayed disposal of the previous map
 // must never clear a newly entered map's navigation state.
 Z.onLakeDispose?.(()=>{
  if(zone!==Z)return;
  zone=null;on=false;wi=tick=0;
  ok=okN=hy=pen=cost=from=seen=done=null;
 });
 /* ok 玩家走的（矮石頭、樹枝都過得去）；okN 小盞和村民走的（會繞開，才不會穿過石頭） */if(!ok){const open=L=>{const a=new Uint8Array(W*D);let p=0,v=0;for(const r of L.split(' ')){const n=parseInt(r,36);if(v)a.fill(1,p,p+n);p+=n;v^=1}return a};ok=open(RLE);okN=open(RLN)}on=abs(sig(Z)-SIG)<3;if(!on)console.warn('雲湖地形改過了，請重做 lakenav.js');hy=new Float32Array(W3*D3).fill(NaN);pen=new Uint8Array(W3*D3);wi=0;Z.dyn=Z.dyn||[];if(on){for(let j=0;j<D3;j++)for(let i=0;i<W3;i++){const c=(3*j+1)*W+3*i+1;if(!okN[c]){pen[j*W3+i]=255;continue}let n=0;for(let q=-3;q<4;q++)for(let p=-3;p<4;p++){const w=c+q*W+p;if(w<0||w>=W*D||!okN[w])n++}pen[j*W3+i]=min(200,n*3)}}
 const wk=Z.walkable;Z.rawWalk=wk;Z.walkable=(x,z)=>{if(on&&!LakeNav.bare){const c=cell(x,z);if(c<0||!ok[c]){const X=window.Lake.ctx,m=cell(X.x,X.z);/* 萬一人已經站在石頭邊上，讓他走得出來 */if(m>=0&&ok[m]||hypot(x-X.x,z-X.z)>1)return false}}/* 任務做到才出現的東西（石佛旁的石壁、石門…）只在這裡擋，算地圖時（bare）不能算進去，不然東西還沒出現就有空氣牆（主委 12/26 20:01）。low＝矮的，玩家走得過去 */if(!LakeNav.bare)for(const f of Z.dyn)if(!f.low&&f(x,z))return false;return wk(x,z)};return on}
const free=(x,z)=>{if(!zone)return false;const c=cell(x,z);if(c<0||!okN[c])return false;for(const f of zone.dyn)if(f(x,z))return false;return true};
const H=n=>{let v=hy[n];if(v!==v)v=hy[n]=zone.ground(x0+(n%W3+.5)*G,z0+(floor(n/W3)+.5)*G);return v};
/* 每格畫面先算一點高度，找路的時候就不會頓一下 */
function warm(k=260){if(!on||wi>=W3*D3)return;for(let n=0;n<k&&wi<W3*D3;wi++)if(pen[wi]!==255){H(wi);n++}}
const snapN=(x,z)=>{const i=floor((x-x0)/G),j=floor((z-z0)/G);let b=-1,bd=1e9;for(let r=0;r<9&&(b<0||r<2);r++)for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){if(max(abs(p),abs(q))!==r)continue;const u=i+p,v=j+q;if(u<0||v<0||u>=W3||v>=D3||pen[v*W3+u]===255)continue;const d=hypot(x0+(u+.5)*G-x,z0+(v+.5)*G-z);if(d<bd){bd=d;b=v*W3+u}}return b};
const clear=(a,b,ya,yb)=>{const L=hypot(b[0]-a[0],b[1]-a[1]),n=ceil(L/.2);for(let i=1;i<n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
let cost=null,from=null,done=null,tick=0,seen=null;
function route(a,b){if(!zone)return null;const s=snapN(...a),e=snapN(...b);if(s<0||e<0)return null;if(!cost){cost=new Float32Array(W3*D3);from=new Int32Array(W3*D3);seen=new Int32Array(W3*D3);done=new Int32Array(W3*D3)}tick++;const ei=e%W3,ej=floor(e/W3),F=[],Q=[],push=(f,n)=>{let k=F.length;F.push(f);Q.push(n);while(k){const p=(k-1)>>1;if(F[p]<=f)break;F[k]=F[p];Q[k]=Q[p];k=p}F[k]=f;Q[k]=n},pop=()=>{const r=Q[0],f=F.pop(),n=Q.pop();if(F.length){let k=0;for(;;){let c=2*k+1;if(c>=F.length)break;if(c+1<F.length&&F[c+1]<F[c])c++;if(F[c]>=f)break;F[k]=F[c];Q[k]=Q[c];k=c}F[k]=f;Q[k]=n}return r};
 const est=n=>hypot(n%W3-ei,floor(n/W3)-ej);cost[s]=0;from[s]=-1;seen[s]=tick;push(est(s),s);let best=s,bd=est(s);while(F.length){const n=pop();if(done[n]===tick)continue;done[n]=tick;const d=est(n);if(d<bd){bd=d;best=n}if(n===e)break;const i=n%W3,j=floor(n/W3),h=H(n),c0=(3*j+1)*W+3*i+1;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){if(!p&&!q)continue;const u=i+p,v=j+q;if(u<0||v<0||u>=W3||v>=D3)continue;const m=v*W3+u;if(pen[m]===255||done[m]===tick||!okN[c0+q*W+p]||!okN[c0+2*(q*W+p)]||abs(H(m)-h)>.72)continue;const x=x0+(u+.5)*G,z=z0+(v+.5)*G;let bad=false;for(const f of zone.dyn)if(f(x,z)||f(x-p*G/2,z-q*G/2)){bad=true;break}if(bad)continue;const c=cost[n]+(p&&q?1.4142:1)*(1+pen[m]/70);if(seen[m]!==tick||c<cost[m]){seen[m]=tick;cost[m]=c;from[m]=n;push(c+est(m),m)}}}
 if(bd>5)return null;const P=[];for(let n=best;n>=0;n=from[n])P.push([x0+(n%W3+.5)*G,z0+(floor(n/W3)+.5)*G,H(n)]);P.reverse();
 /* 把鋸齒拉直，再切成一樣長的小段 */const K=[P[0]];let i=0;while(i<P.length-1){let k=i+1;for(let t=min(P.length-1,i+14);t>i+1;t--){let up=0;for(let q=i;q<t;q++)up=max(up,abs(P[q+1][2]-P[q][2]));if(up<.45&&clear(P[i],P[t])){k=t;break}}K.push(P[k]);i=k}const out=[[K[0][0],K[0][1]]];for(let q=1;q<K.length;q++){const A=K[q-1],B=K[q],n=max(1,round(hypot(B[0]-A[0],B[1]-A[1])/.8));for(let t=1;t<=n;t++)out.push([A[0]+(B[0]-A[0])*t/n,A[1]+(B[1]-A[1])*t/n])}return out}
return {use,route,warm,free,bare:false,get on(){return on},raw:(X,x,z)=>{LakeNav.bare=true;const v=X.walk(x,z);LakeNav.bare=false;return v}}})();
