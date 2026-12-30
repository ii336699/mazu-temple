/* 玩家自己的身體（主委 12/27 03:55「你這玩家造型用NPC的?」、03:57「用玩家自己的造型 及時算進去就好」）。
   小鎮把玩家的身體、頭髮、衣服、飾品照關節存在這台裝置裡（wild/body.js），這裡讀出來當場組好、當場動：
   湖面倒影、地上的影子、滑翔、跟爺爺看夕陽、釣江山鯤、片尾，全部都是同一個自己。
   這台裝置還沒開過小鎮的話，先用小鎮的基本造型（models/me0.bin），不會借 NPC 的身體。
   folk.js 的 make('xia') 會叫這裡；兩邊的格式要跟 wild/body.js 一起改 */
window.LakeMe=(()=>{'use strict';
const T=THREE,{sin,cos,PI,abs,min,max,hypot}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);let D=null,own=false;/* 小鎮那邊頭上戴什麼、什麼時候存的（lakecrowns.js 要用） */let HD=0,HN=0,AT=0;
/* 小鎮的顏色已經換成「看起來的樣子」存好了，這裡再換回算光用的數字 */
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const idb=()=>new Promise(ok=>{try{const r=indexedDB.open('mz.body',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onerror=()=>ok(null);r.onsuccess=()=>{const d=r.result;try{const q=d.transaction('b').objectStore('b').get('me');q.onsuccess=()=>{ok(q.result||null);d.close()};q.onerror=()=>{ok(null);d.close()}}catch(e){ok(null);d.close()}}}catch(e){ok(null)}});
const picture=(b,t)=>new Promise((ok,no)=>{const u=URL.createObjectURL(new Blob([b],{type:t})),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no(Error('造型的圖打不開'))};i.src=u});
/* ---------- 解開 ---------- */
async function open(buf){const dv=new DataView(buf);if(dv.getUint32(0,true)!==0x4d5a4231)throw Error('造型檔不對');const n=dv.getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),o=8+n;if(H.v!==1)throw Error('造型檔版本不對');const at=(K,a)=>new K(buf,o+a[0],a[1]/K.BYTES_PER_ELEMENT);
 const tex=await Promise.all(H.X.map(async x=>{const t=new T.Texture(await picture(new Uint8Array(buf,o+x.b[0],x.b[1]),x.t));t.wrapS=x.s;t.wrapT=x.r;t.flipY=!!x.f;t.encoding=T.sRGBEncoding;const p=v=>(v&v-1)===0;if(!p(x.w)||!p(x.h)){t.generateMipmaps=true}t.anisotropy=2;t.needsUpdate=true;return t}));
 /* 關節在站直時的位置 */const up=[-1,0,1,2,1,1,2,2],W=H.at.map(()=>[0,0,0]);H.at.forEach((p,i)=>{const u=up[i]<0?[0,0,0]:W[up[i]];W[i]=[u[0]+p[0],u[1]+p[1],u[2]+p[2]]});
 /* 能合就合：沒有圖的全部合成一片（顏色記在點上），有圖的一張圖一片。一個人大約三到八片 */const by=new Map();
 for(const P of H.P){const m=H.M[P.m],clear=m.tr&&m.o<.99||m.b!==1&&m.b!==0,solid=!clear&&m.t<0&&!m.u&&!m.a,key=(solid?'s'+(m.s?1:0):'m'+P.m)+'h'+(P.h||0);let L=by.get(key);if(!L)by.set(key,L={m,solid,clear,hand:P.h,list:[],n:0,i:0});L.list.push(P);L.n+=P.n;L.i+=P.i[1]/P.w}
 const parts=[];let box=new T.Box3();for(const L of by.values()){const p=new Float32Array(L.n*3),q=new Float32Array(L.n*3),k=new Float32Array(L.n*3),u=L.m.t>=0?new Float32Array(L.n*2):null,s=new Uint16Array(L.n*4),w=new Float32Array(L.n*4),ix=new (L.n>65535?Uint32Array:Uint16Array)(L.i);let a=0,b=0;
  for(const P of L.list){const m=H.M[P.m],pp=at(Float32Array,P.p),nn=at(Int8Array,P.q),uu=P.u?at(Float32Array,P.u):null,cc=P.c?at(Uint8Array,P.c):null,ii=at(P.w===4?Uint32Array:Uint16Array,P.i),off=W[P.j],c=m.c.map((v,i)=>lin(min(1,v+(L.solid?m.e[i]*.6:0))));
   for(let i=0;i<P.n;i++){const j=a+i;p[j*3]=pp[i*3]+off[0];p[j*3+1]=pp[i*3+1]+off[1];p[j*3+2]=pp[i*3+2]+off[2];q[j*3]=nn[i*3]/127;q[j*3+1]=nn[i*3+1]/127;q[j*3+2]=nn[i*3+2]/127;for(let e=0;e<3;e++)k[j*3+e]=c[e]*(cc?lin(cc[i*3+e]/255):1);if(u&&uu){u[j*2]=uu[i*2];u[j*2+1]=uu[i*2+1]}s[j*4]=P.j;w[j*4]=1}
   for(let i=0;i<ii.length;i++)ix[b+i]=ii[i]+a;a+=P.n;b+=ii.length}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('color',new T.BufferAttribute(k,3));if(u)g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('skinIndex',new T.BufferAttribute(s,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4));g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingBox();if(!L.hand&&!L.clear)box.union(g.boundingBox);g.computeBoundingSphere();g.boundingSphere.radius+=.6;
  const m=L.m,mt=new (m.u?T.MeshBasicMaterial:T.MeshStandardMaterial)({vertexColors:true,skinning:true,map:m.t>=0?tex[m.t]:null,side:L.solid?(m.s?T.DoubleSide:T.FrontSide):m.s});if(!m.u){mt.roughness=L.solid?.78:max(.45,m.r);mt.metalness=0;if(!L.solid&&m.e.some(v=>v>.02)){mt.emissive.setRGB(...m.e.map(v=>lin(min(1,v))))}}
  if(L.clear||m.tr){mt.transparent=true;mt.opacity=m.o;mt.depthWrite=!!m.d;mt.blending=m.b||1}if(m.a)mt.alphaTest=m.a;parts.push({g,mt,hand:L.hand||0,shade:!L.clear})}
 return {parts,at:H.at,skull:H.skull||[-.26,.26,.26],W,h:max(.9,min(2.4,box.max.y)),tris:parts.reduce((a,p)=>a+p.g.index.count/3,0)}}
const ready=(async()=>{const r=await idb();if(r&&r.b)try{D=await open(r.b);own=true;AT=+r.at||0;try{const q=JSON.parse(String(r.sig).split('|')[2]);HD=q[0]||0;HN=q[1]||0}catch(e){}return D}catch(e){console.warn('自己的造型讀不到',e)}try{const f=await fetch('/three-maps/models/me0.bin?v=1');if(!f.ok)throw Error(f.status);D=await open(await f.arrayBuffer())}catch(e){console.warn('基本造型讀不到',e);D=null}return D})();
/* ---------- 組一個身體 ---------- */
function build(d){const S=new T.Group(),B=['parts','hips','torso','head','legL','legR','armL','armR'].map((n,i)=>{const b=new T.Bone();b.name='我・'+n;b.position.set(...d.at[i]);return b}),[parts,hips,torso,head,legL,legR,armL,armR]=B;parts.add(hips);hips.add(torso,legL,legR);torso.add(head,armL,armR);S.add(parts);
 const inv=d.W.map(w=>new T.Matrix4().makeTranslation(-w[0],-w[1],-w[2])),sk=new T.Skeleton(B,inv),hold=[],hat=[];for(const p of d.parts){/* 手上拿青竹笛的話，由 lakedizi.js 拿真的那一支：存下來的這份流蘇不會動 */if(p.hand===1&&HN==='bamboo_flute'&&d===D&&window.LakeDizi)continue;const m=new T.SkinnedMesh(p.g,p.mt);m.castShadow=p.shade;m.receiveShadow=true;m.userData.shade=p.shade;m.bind(sk,new T.Matrix4());S.add(m);if(p.hand===1)hold.push(m);if(p.hand===2)hat.push(m)}
 /* 小鎮的鹿角已照頭骨原點定位。立體臉沿用小鎮 pfHat 的 HEAD2_F / HEAD2_Z。 */
 const cap=new T.Group();
 if(d.skull[1]>.27&&d.skull[2]>.28){cap.scale.set(1,1.0515,1.087);cap.position.z=.002}
 head.add(cap);
 S.userData={me:1,h:d.h,skin:{head:cap},J:{parts,hips,torso,head,legL,legR,armL,armR},hold,hat,ph:Math.random()*9,a:[0,-.12,0,.12,0,0],vel:0,step:0,lx:null,mv:0,sd:0,y0:d.at[1][1]};return S}
/* folk.js 叫的：把空位換成自己的身體 */
/* 假的主委（靜心一分鐘的惡作劇，lakeside.js still）：主委自己的裝置（小鎮記的 mz.sp）用他自己的樣子，別人用基本造型 */let B0=null;const boss=async()=>{const d=await ready;try{if(own&&localStorage.getItem('mz.sp')==='1')return d}catch{}if(!own)return d;return B0||(B0=fetch('/three-maps/models/me0.bin?v=1').then(r=>r.arrayBuffer()).then(open).catch(()=>{B0=null;return d}))};
async function put(G,sub,fake){const d=await(fake?boss():ready);if(!d)return false;const S=build(d),on=sub.children[0]?.castShadow!==false,mask=sub.layers.mask;S.traverse(o=>{if(o.isMesh)o.castShadow=on&&o.userData.shade;o.layers.mask=mask});G.remove(sub);sub.traverse(o=>o.geometry&&o.geometry.dispose());G.add(S);G.userData.body=S;G.userData.real=1;G.userData.h=d.h;if(G.parent){window.LakeCrowns?.update(G,S.userData,0);window.LakeDizi?.update(G,S.userData,0)}return true}
/* ---------- 動作：跟小鎮的角色一樣，手腳是整支擺動。a＝[左手前後, 左手開合, 右手前後, 右手開合, 身體前傾, 往上] ---------- */
function animate(G,u,t,dt){window.LakeCrowns?.update(G,u,dt);const d=G.userData,J=u.J,p=u.ph,S=sin,C=min;dt=C(dt,.1);
 const x=G.position.x,z=G.position.z;if(u.lx!==null&&dt>0){const v=hypot(x-u.lx,z-u.lz)/dt;u.vel+=((v>14?0:v)-u.vel)*C(1,dt*8)}u.lx=x;u.lz=z;const go=(d.moving||u.vel>.35)&&!d.fly?1:0;u.mv+=(go-u.mv)*C(1,dt*9);u.sd+=((d.sad||d.sleep?1:0)-u.sd)*C(1,dt*3);const w=u.mv;u.step+=dt*C(15,max(6.2,u.vel*3.1));const st=S(u.step),amp=C(.75,.42+u.vel*.06)*w,br=S(t*1.9+p);
 let L=[st*amp*.9,-.12-.02*br],R=[-st*amp*.9,.12+.02*br],lean=.05*w+C(.10,u.vel*.012)*w,up=abs(cos(u.step))*.03*w,hx=.03*S(t*.9+p)*(1-w)+.28*u.sd,hy=.10*S(t*.53+p*2)*(1-u.sd)*(1-w*.6),hz=.03*S(t*1.1+p),by=.06*st*w,bz=0,fast=11,l1=-st*amp,l2=st*amp;
 if(d.speak>0){d.speak-=dt;hx+=.05*S(t*7.3)-.02;hz+=.03*S(t*4.1);if(w<.1){R=[-.62-.24*S(t*3.7),.30+.12*S(t*5.1)];L=[-.20-.10*S(t*4.3+1),-.16]}}
 if(d.bow>0){d.bow-=dt;const k=S(C(1,d.bow/2.4)*PI);lean+=.60*k;hx+=.25*k;L=[-.5*k,.12];R=[-.5*k,-.12]}
 if(d.push>0){d.push-=dt;const k=.5+.5*S(t*(d.beat||2.6));L=[-1.42-.10*k,.16];R=[-1.42-.10*k,-.16];lean+=.10+.16*k;l1=.34*k;l2=-.30*k}
 if(d.point>0){d.point-=dt;R=[-1.95+.05*S(t*3),.18];hx-=.14}
 if(d.lift>0){d.lift-=dt;L=[-1.30,.30];R=[-1.30,-.30]}
 if(d.wave>0){d.wave-=dt;R=[-.25,2.45+.34*S(t*12)];hz+=.07*S(t*9);fast=16}
 if(d.hop>0){d.hop-=dt;up+=abs(S(t*7.5))*.20;L=[-.30,-2.35-.16*S(t*15)];R=[-.30,2.35+.16*S(t*15)];fast=14}
 if(d.nope>0){d.nope-=dt;hy=.62*S(t*13);hx=.04}
 if(d.shy>0){d.shy-=dt;L=[-1.25,.62];R=[-1.25,-.62];hx+=.20;hz+=.02*S(t*31);lean+=.05}
 if(d.laugh>0){d.laugh-=dt;up+=.016*abs(S(t*17));hx+=.10+.07*S(t*17);lean+=.05*S(t*17);if(!(d.hop>0)&&!(d.wave>0)){L=[-.85,.46];R=[-.85,-.46]}fast=14}
 if(d.cover>0){L=[-2.25,.42];R=[-2.25,-.42];hx+=.18}
 if(d.fish>0){d.fish-=dt;L=[-1.22+.12*S(t*5),.34];R=[-1.32+.12*S(t*5),-.20];lean-=.16+.08*S(t*5);hx-=.12}
 if(d.fly){L=[.30+d.fly.vy*.03,-1.38-.05*S(t*5)];R=[.30+d.fly.vy*.03,1.38+.05*S(t*5)];lean=0;up=0;hx=-d.fly.pit*.50;l1=.52+.06*S(t*4);l2=.28-.06*S(t*4);fast=8}
 if(d.sit){l1=l2=-1.5;up-=.02}
 const A=[...L,...R,lean,up];for(let i=0;i<6;i++)u.a[i]+=(A[i]-u.a[i])*C(1,dt*(i<4?fast:14));const a=u.a;J.armL.rotation.set(a[0],0,a[1]);J.armR.rotation.set(a[2],0,a[3]);J.torso.rotation.set(a[4],by,bz);J.torso.scale.set(1+.004*br,1+.008*br,1+.006*br);J.head.rotation.set(hx-a[4]*.6,hy-by*.6,hz);J.legL.rotation.x+=(l1-J.legL.rotation.x)*(d.fly||d.push>0||d.sit?C(1,dt*8):1);J.legR.rotation.x+=(l2-J.legR.rotation.x)*(d.fly||d.push>0||d.sit?C(1,dt*8):1);J.hips.position.y=u.y0+a[5];
 /* 手上拿的東西：要用手的時候先收起來 */const busy=!!(d.fly||d.fish>0||d.push>0||d.lift>0||d.cover>0);if(u.hid!==busy){u.hid=busy;for(const m of u.hold)m.visible=!busy}window.LakeDizi?.update(G,u,dt)}
return {get head(){return HD},get hand(){return HN},get at(){return AT},ready,put,animate,get own(){return own},get data(){return D}}})();
