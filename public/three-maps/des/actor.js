/* 無盡沙漠：人物怎麼出場、怎麼退場（12/25 20:26 主委「npc出場退場請修復 不要一堆瞬間出現 瞬間消失
   然後出現時不要有另一個一樣的npc分身在原地 這個每個玩家npc要分開」）。
   規則：
   1. 每個人在自己的畫面裡只有一份。名字已經在場上，就是同一個人走過去，不會再生一個。
   2. 每個玩家看到的是自己的那一份：阿薩爺爺站在哪裡，看的是「這個玩家」的進度，別人接任務不會把他叫走。
   3. 走進走出都看得到腳步：兩頭都看不到的時候才會直接換位置；看得到，就從沙丘或房子後面走出來、走進去。
   4. 人不在攤位上，攤位會留一張「出去一下」。
   D.go(誰,x,z,{v,face}) 走過去；D.come(誰) 跑到玩家面前；D.settle() 大家回到現在該在的地方；D.posts 放「現在該在哪裡」。 */
(()=>{'use strict';
const D=window.DES,{B}=D,{T,V,X,clamp,ease,lerp,pick,wrap,sfx,mat,mesh,box,cyl}=B,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2,tan,atan}=Math,S=D.S;
/* ================= 看得到嗎 ================= */
const cd=V();const view=()=>{const c=X.camera,p=c.position;c.getWorldDirection(cd);return {x:p.x,y:p.y,z:p.z,yaw:atan2(cd.x,-cd.z),half:atan(tan(c.fov*PI/360)*c.aspect)}};
/* 演戲的鏡頭正在移過去的時候，現在的鏡頭和等一下的鏡頭都要算 */
const views=()=>{const a=[view()],r=B.rig;if(r&&r.p&&r.l&&r.l.x!=null)a.push({x:r.p.x,y:r.p.y,z:r.p.z,yaw:atan2(r.l.x-r.p.x,r.p.z-r.l.z),half:a[0].half});return a};
/* 站在 x,z 的人（高 h）現在會不會被看到。很近的不管轉哪一邊都算看得到（玩家一轉頭就看到了）。m：放寬多少，找躲的地方的時候用嚴一點的標準，才不會剛好卡在界線上 */
const see=D.see=(x,z,h=1.2,w=views(),m=0)=>{if(Array.isArray(w))return w.some(q=>see(x,z,h,q,m));const dx=x-w.x,dz=z-w.z,d=hypot(dx,dz);if(d<6)return true;if(d>82)return false;/* 在房間裡：外面的人看不到。在金字塔裡：一樣在裡面的才看得到 */if(X.zone.room)return d<16;if(D.inPyr&&D.inPyr()){const p=X.zone.pyramid;return abs(x-p.x)<22&&abs(z-p.z)<30}if(abs(wrap(atan2(dx,-dz)-w.yaw))>w.half+.16+m)return d<12+m*14;const y=X.zone.base(x,z)+h;let run=0;for(let s=1.5;s<d-1;s+=1){const q=s/d,px=w.x+dx*q,pz=w.z+dz*q;if(X.zone.base(px,pz)>lerp(w.y,y,q)+.1)return false;/* 房子、大石頭：連續擋住一公尺半以上才算擋住 */if(s>2.5&&X.zone.solidAt&&X.zone.solidAt(px,pz)){if(++run>1)return false}else run=0}return true};
/* ================= 走得到嗎：一公尺一格，算過就記起來 ================= */
const GX=-136,GZ=-246,GW=273,GH=368;let ok=null,ht=null,gz=null;const cell=(x,z)=>(Math.round(z)-GZ)*GW+Math.round(x)-GX;const cx=k=>k%GW+GX,cz=k=>floor(k/GW)+GZ;
const reset=()=>{ok=new Int8Array(GW*GH);ht=new Float32Array(GW*GH);gz=X.zone};
const can=k=>{if(gz!==X.zone||!ok)reset();if(k<0||k>=ok.length)return false;if(!ok[k]){ok[k]=(X.zone.out||X.walk)(cx(k),cz(k))?1:-1;ht[k]=X.zone.base(cx(k),cz(k))}if(ok[k]<0)return false;return !(X.zone.blockAt&&X.zone.blockAt(cx(k),cz(k)))};
const N8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.42],[1,-1,1.42],[-1,1,1.42],[-1,-1,1.42]];
/* 從一點往外找。stop(格子,走了多遠) 回傳 true 就停在那裡，回傳走過去的路 */
const spread=(x,z,lim,stop,aim)=>{let s=cell(x,z);if(!can(s)){const p=X.near(x,z,5);if(!p)return null;s=cell(p[0],p[1]);if(!can(s)){let b=-1;for(const [i,j] of N8)if(can(s+j*GW+i)){b=s+j*GW+i;break}if(b<0)return null;s=b}}const G=new Map([[s,0]]),F=new Map(),B0=[[s]];let n=0;for(let b=0;b<B0.length;b++){const L=B0[b];if(!L)continue;for(let q=0;q<L.length;q++){const k=L[q],g=G.get(k),est=aim?hypot(cx(k)-aim[0],cz(k)-aim[1]):0;if(floor(g+est)!==b)continue;if(g>lim||++n>9000)return null;if(stop(k,g)){const P=[];let p=k;while(p!=null&&p!==s){P.push([cx(p),cz(p)]);p=F.get(p)}return {path:P.reverse(),at:[cx(k),cz(k)],d:g}}for(const [i,j,l] of N8){const m=k+j*GW+i;if(!can(m)||i&&j&&(!can(k+i)||!can(k+j*GW)))continue;const dh=abs(ht[m]-ht[k]);if(dh>1.1*l)continue;const e=g+l+dh*.5;if(e<(G.get(m)??1e9)-1e-3){G.set(m,e);F.set(m,k);const f=floor(e+(aim?hypot(cx(m)-aim[0],cz(m)-aim[1]):0));(B0[f]||(B0[f]=[])).push(m)}}}}return null};
const straight=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.6);for(let i=1;i<=n;i++)if(!can(cell(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n))))return false;return true};
/* 把鋸齒路拉直 */
const pull=(from,P)=>{const R=[];let a=from,i=0;while(i<P.length){let j=min(P.length-1,i+14);while(j>i&&!straight(a,P[j]))j--;R.push(P[j]);a=P[j];i=j+1}return R};
D.path=(x,z,u,v,lim=90)=>{if(straight([x,z],[u,v]))return [[u,v]];const g=cell(u,v),r=spread(x,z,lim,k=>k===g||hypot(cx(k)-u,cz(k)-v)<1.3,[u,v]);if(!r)return null;return pull([x,z],r.path.concat([[u,v]]))};
/* 離這裡最近、玩家看不到、又走得到的地方 */
const cover=(x,z,lim=34,least=0)=>{const w=views();return spread(x,z,lim,(k,g)=>g>=least&&hypot(cx(k)-X.x,cz(k)-X.z)>7&&!see(cx(k),cz(k),1.6,w,.14))};
/* ================= 走 ================= */
const U=n=>n.G.userData;const put=(n,x,z)=>{n.x=x;n.z=z;n.G.position.set(x,n.y??D.gy(x,z),z)};D.place=(n,x,z,f)=>{n.trip=(n.trip||0)+1;if(n.path){const r=n.path.r;n.path=null;r()}put(n,x,z);n.dest=[x,z];n.home=[x,z];U(n).moving=false;U(n).run=0;if(f){n.face=atan2(f[0]-x,f[1]-z);n.G.rotation.y=n.face}};
const steps=async(n,P,v,tok)=>{U(n).run=v>4.2?1:0;for(let i=0;i<P.length;i++){if(n.trip!==tok||!n.G.parent)return false;await B.goTo(n,P[i][0],P[i][1],v,i<P.length-1?.7:.22)}return n.trip===tok&&!!n.G.parent};
/* 真的沒有東西可以躲的時候：人從揚起來的沙裡走出來、走進去；聖甲是從沙子裡鑽出來 */
const dust=async(n,inn)=>{const y=D.gy(n.x,n.z);if(n.name==='聖甲'){const t0=performance.now();sfx.dirt();n.dive=inn?1:0;for(;;){const k=min(1,(performance.now()-t0)/650);n.dive=inn?1-k:k;if(random()<.4)B.pop(n.x,y+.1,n.z,'#d9a261',3,1.5,.09,-7);if(k>=1)break;await B.wait(30)}n.dive=inn?0:1;return}
 B.noise(.8,520,.05,.5);for(let i=0;i<9;i++){B.pop(n.x+(random()-.5)*.7,y+.2+random()*1.1,n.z+(random()-.5)*.7,pick(['#e3b074','#d9a261','#efcb95']),5,1.1,.17,1.4);if(i===4)n.G.visible=!!inn;await B.wait(55)}};
/* 去某個地方。兩頭都看不到就直接到；不然一定看得到他走 */
const trip=async(n,x,z,o,tok)=>{const v=o.v||3.2,live=()=>n.trip===tok&&n.G.parent;
 for(let r=0;r<9&&live();r++){const d=hypot(n.x-x,n.z-z);/* 還沒露面的人就算已經擺在那裡，也要先躲起來再走出來 */if(d<.4&&n.G.visible)break;if(D.dark||o.cut){put(n,x,z);break}const w=views(),yw=w[w.length-1].yaw,h=n.camel!=null?2:1.2,a=see(n.x,n.z,h,w)&&n.G.visible,b=see(x,z,h,w);
  if(!a&&!b){put(n,x,z);n.G.visible=true;break}
  if(d<48&&(a||r>5)){const P=D.path(n.x,n.z,x,z);if(P){if(!await steps(n,P,v,tok))return false;break}}
  if(a){/* 先走到玩家看不到的地方 */const c=cover(n.x,n.z);if(c&&c.path.length){if(!await steps(n,pull([n.x,n.z],c.path),v,tok))return false;continue}/* 已經站在看不到的地方就直接走，不用揚沙 */if(!c)await dust(n,false);if(!live())return false}
  /* 現在的地方看不到他了：換到目的地附近，躲在看不到的地方再走出來 */
  if(!see(x,z,h)){put(n,x,z);n.G.visible=true;n.dive=0;break}const c=cover(x,z,34,o.least||0);if(c){put(n,...c.at);n.G.visible=true;n.dive=0;const P=D.path(n.x,n.z,x,z)||[[x,z]];if(!await steps(n,P,v,tok))return false;break}
  const f=D.near(x+sin(yw)*4,z-cos(yw)*4,5);put(n,...f);await dust(n,true);if(!live())return false;n.G.visible=true;await steps(n,D.path(n.x,n.z,x,z)||[[x,z]],v,tok);break}
 if(!live())return false;U(n).run=0;U(n).moving=false;n.home=[n.x,n.z];n.G.visible=true;if(o.face)n.face=atan2(o.face[0]-n.x,o.face[1]-n.z);else if(o.look)B.faceMe(n);if(o.walk)n.walk={t:1+random()*3,a:random()*6,go:false,r:o.walk};n.dest=null;return true};
const who=n=>typeof n==='string'?B.byName(n):n;
D.go=(q,x,z,o={})=>{const n=who(q);if(!n)return Promise.resolve(false);const tok=n.trip=(n.trip||0)+1;n.walk=null;n.hold=0;n.dest=[x,z];if(n.path){const r=n.path.r;n.path=null;r()}return trip(n,x,z,o,tok)};
/* 跑到玩家面前（說話用）。攤位上會留牌子，說完再回去 */
D.come=async(q,o={})=>{const n=who(q);if(!n)return;if(hypot(n.x-X.x,n.z-X.z)<4.2){B.faceMe(n);return}const a=X.yaw+(o.side||0),p=D.near(X.x+sin(a)*2.5,X.z-cos(a)*2.5,3);let there=false;const go=D.go(n,p[0],p[1],{v:5.4,least:6,look:1}).then(()=>{there=true}),t0=performance.now();/* 手機慢的時候人也走得慢：已經快到了就再等一下，不要換成沙塵 */for(;;){await Promise.race([go,B.wait(400)]);const e=performance.now()-t0;if(there||D.dark||e>(o.wait||9000)&&(hypot(n.x-p[0],n.z-p[1])>10||e>18000))break}if(n.dest&&!D.dark){/* 真的太久：玩家在很難走的地方 */const t=n.trip;await dust(n,false);if(n.trip===t){D.place(n,...p);await dust(n,true)}}n.G.visible=true;B.faceMe(n)};
/* ================= 現在該在哪裡 ================= */
D.posts=[]; /* 任務檔放函式進來：(名字)=>{at:[x,z],face:[x,z],walk} 或 undefined；後面放的先問 */
D.post=name=>{for(let i=D.posts.length;i--;){const p=D.posts[i](name);if(p)return p}const id=Object.keys(D.HOME).find(k=>D.HOME[k][0]===name);if(id&&id!=='lion'){const [,s,dx,dz]=D.HOME[id],at=D.p(s,dx,dz),o=D.at(s);return {at,face:[o.x,o.z+(id==='zaoniang'?6:4)]}}const i=D.CAMELS.findIndex(c=>c[0]===name);if(i>=0)return {at:D.camelSpot(i),walk:2.6};return null};
let later=false;D.settle=(o={})=>{/* 玩家在房間裡：等他出來再叫大家回去，位置才算得對 */if(X.zone.room){later=true;return}later=false;for(const n of [...B.cast]){if(n.peer||n===D.follow||n.stay||n.name==='守日石獅')continue;const p=D.post(n.name);if(!p)continue;const t=n.dest||[n.x,n.z];n.quiet=0;if(hypot(t[0]-p.at[0],t[1]-p.at[1])<(p.walk||1.2)+.3){if(!n.dest){if(p.face)n.face=atan2(p.face[0]-n.x,p.face[1]-n.z);if(p.walk&&!n.walk){n.walk={t:1,a:random()*6,go:false,r:p.walk};n.home=[...p.at]}}continue}D.go(n,p.at[0],p.at[1],{v:3.4,face:p.face,walk:p.walk,cut:o.cut})}};
D.back=()=>D.settle();D.tick.push(()=>{if(later&&!X.zone.room)D.settle()});
/* 還沒有在場上的人：從看不到的地方走進來。已經在場上就是同一個人走過來 */
D.enter=async(make,x,z,o={})=>{const n=make();if(!n)return null;await D.go(n,x,z,o);return n};
/* ================= 跟著玩家走 ================= */
let ft=0;D.follow=null;D.tick.push((t,dt)=>{const n=D.follow;if(!n||!n.G.parent||X.zone.room)return;const dx=X.x-n.x,dz=X.z-n.z,d=hypot(dx,dz),u=U(n);ft-=dt;if(d>30&&ft<0){ft=1.2;const c=cover(X.x,X.z,26,5);if(c&&!see(n.x,n.z))put(n,...c.at);else if(!see(n.x,n.z))put(n,...D.near(X.x-sin(X.yaw)*9,X.z+cos(X.yaw)*9,6));return}
 if(n.path||n.hold>0&&d<4){return}u.moving=d>2.7;if(!u.moving)return;const v=(d>7?6.4:4.3)*dt;if(ft<0){ft=.5;n.way=straight([n.x,n.z],[X.x,X.z])?null:D.path(n.x,n.z,X.x,X.z,46)}const g=n.way&&n.way[0]||[X.x,X.z],ex=g[0]-n.x,ez=g[1]-n.z,e=hypot(ex,ez)||1;if(n.way&&e<.7){n.way.shift();if(!n.way.length)n.way=null;return}const m=min(v,n.way?e:d-2.4);n.x+=ex/e*m;n.z+=ez/e*m;n.face=atan2(ex,ez)});
B.onLeave.push(()=>{D.follow=null});
/* ================= 「出去一下」 ================= */
const NOTE={asa:'阿薩爺爺',zaoniang:'棗娘',xiaosha:'小砂',jia:'聖甲'};let notes={};
const note=name=>{const cv=document.createElement('canvas');cv.width=256;cv.height=192;const g=cv.getContext('2d');g.fillStyle='#f3e2bd';g.fillRect(0,0,256,192);g.strokeStyle='#b8763a';g.lineWidth=8;g.strokeRect(8,8,240,176);g.textAlign='center';g.fillStyle='#7a3a1c';const f='system-ui,"PingFang TC","Noto Sans TC","Noto Sans CJK TC",sans-serif';g.font='800 46px '+f;g.fillText('出去一下',128,86);g.font='700 28px '+f;g.fillText('馬上回來　'+name,128,140);const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;const G=new T.Group(),p=new T.Mesh(new T.PlaneGeometry(.62,.465),new T.MeshStandardMaterial({map:t,roughness:.9}));p.position.set(0,.5,.028);const b=box('#a8743c',.68,.52,.04,0,.5,0);const I=new T.Group();I.add(b,p,box('#8a5a34',.05,.8,.04,-.25,.38,-.02),box('#8a5a34',.05,.8,.04,.25,.38,-.02));I.rotation.x=-.2;G.add(I,(()=>{const k=box('#8a5a34',.05,.72,.04,0,.34,-.2);k.rotation.x=.32;return k})());G.traverse(m=>{if(m.isMesh)m.castShadow=true});return G};
let nt=0;D.tick.push((t,dt)=>{for(const k in notes){const q=notes[k];if(q.k!==q.to){q.k=q.to>q.k?min(q.to,q.k+dt*3.4):max(q.to,q.k-dt*3.4);q.o.visible=q.k>.01;const e=ease(q.k);q.o.scale.set(e,e*(1+.18*sin(PI*q.k)),e)}}nt-=dt;if(nt>0)return;nt=.4;for(const k in NOTE){const n=B.byName(NOTE[k]);if(!n)continue;const [,s,dx,dz]=D.HOME[k];let q=notes[k];const h=q?q.h:D.p(s,dx,dz),out=hypot(n.x-h[0],n.z-h[1])>7;if(!q){if(!out)continue;const o=D.at(s),a=atan2(o.x-h[0],o.z+4-h[1]),p=D.near(h[0]+cos(a)*.8,h[1]-sin(a)*.8,2);q=notes[k]={h,o:note(NOTE[k]),k:0,to:0};q.o.position.set(p[0],D.gy(...p),p[1]);q.o.rotation.y=a;q.o.visible=false;B.scene.add(q.o)}q.to=out?1:0}});
B.onPopulate.push(z=>{if(z==='desert'){notes={};ok=null}});
/* ================= 全黑的時候可以直接換位置 ================= */
const fade0=B.fade;B.fade=(fn,ms,color)=>fade0(async()=>{D.dark=1;try{await fn()}finally{D.dark=0}},ms,color);
})();
