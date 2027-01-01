/* 雲湖抓蟲。規則跟主遊戲、望月丘陵一樣：每 2 秒補一隻、同時最多 7 隻（電腦 9）、離 45 公尺或 2 分鐘就收走；
   揮一次網扣 1 體力，成功率看網子和稀有度；稀有以上第二次失手就跑掉。 */
(()=>{'use strict';
const Y=window.YunhuWild;if(!Y||!Y.parts)return;const {X,H,ST,tone}=Y,T=THREE,{sin,cos,PI,abs,min,max,hypot,atan2,random,floor}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),clamp=(v,a,b)=>max(a,min(b,v));
const MAX=/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)?7:9;
/* ---------- 誰住在哪裡（圓心、半徑） ---------- */
const AT={塔:[2,-9,15],梅:[-14,55,12],蘭:[54,-27,8],竹:[60,18,24],菊:[27,48,10],瀑:[11,56,10],廊:[73,-41,9],洞:[99,17,18],鐘:[52,-17,11],碑:[54,-1.2,7],茶:[59,-64,12],茶2:[58,-50,8],佛:[-41,58,10]};
const isAt=(k,x,z)=>{const a=AT[k];return hypot(x-a[0],z-a[1])<a[2]};
const PINE=[[-10.15,42.59],[-7.1,38.1],[-28,69],[43.7,14],[55,-53],[65,-66],[52.8,-64],[35.1,41.8],[-46,50.2],[-46,65.6],[20.2,35.8],[17,61],[4.6,60],[-14.9,61.3]];
const near=(L,x,z,r)=>L.some(p=>hypot(p[0]-x,p[1]-z)<r);
const shore=(x,z,r=3.6)=>{for(let d=1.2;d<=r;d+=.8)for(let a=0;a<12;a++){const u=x+sin(a*.5236)*d,v=z+cos(a*.5236)*d;if(Y.water(u,v)===.5)return [u,v]}return null};
const onBridge=(x,z)=>x>11&&x<41&&abs(z-Y.bridgeZ(x))<3;
const HOME={danqing:(x,z)=>isAt('塔',x,z),liuli:(x,z)=>isAt('塔',x,z),junzi:(x,z)=>reunited()&&(isAt('梅',x,z)||isAt('蘭',x,z)||isAt('竹',x,z)||isAt('菊',x,z)),hexin:(x,z)=>onBridge(x,z)&&x>14&&x<35,yanyu:(x,z)=>isAt('瀑',x,z),zhuanjing:(x,z)=>x>70.5&&x<77&&abs(z+41)<4.6&&X.zone.ground(x,z)>10.9,denghua:(x,z)=>isAt('洞',x,z)&&x>84,lanqun:(x,z)=>isAt('蘭',x,z),songzhen:(x,z)=>near(PINE,x,z,11),yuzan:(x,z)=>isAt('鐘',x,z),modian:(x,z)=>isAt('碑',x,z),yunsha:onBridge,jumian:(x,z)=>isAt('菊',x,z)};
/* 在竹林雅聚找回竹仙，或舊存檔已領取流雲琴案。 */
const reunited=()=>{const i=ST.MAIN.findIndex(m=>m.k==='last');return i>=0&&ST.S.main>i||ST.S.got?.some(g=>g.name==='流雲琴案')};
const LAND=(x,z)=>!onBridge(x,z)&&X.zone.ground(x,z)>1.2&&x<84;
/* 常見的：住的地方最多，路上偶爾也會遇到 */
const COMMON={hushui:(x,z)=>shore(x,z)?3:0,meifen:(x,z)=>isAt('梅',x,z)?6:LAND(x,z)?.8:0,chahua:(x,z)=>isAt('茶',x,z)||isAt('茶2',x,z)?6:LAND(x,z)?.8:0,baici:(x,z)=>isAt('菊',x,z)||isAt('梅',x,z)||isAt('蘭',x,z)?3:LAND(x,z)?1:0,cuizhu:(x,z)=>isAt('竹',x,z)?5:0,muyu:(x,z)=>isAt('佛',x,z)?7:0,wuyu:(x,z)=>onBridge(x,z)||isAt('塔',x,z)?3:shore(x,z)?3:0};
const sp=id=>Y.bugBy['lake_'+id];
/* 傳說共用 1/150；其他住在這裡的，每一種 1/13；剩下的是常見的 */
/* 玩家自己走到牠住的地方就算，不然住得很小塊的（聽經廊、石碑）幾乎不會出來 */
const here=(b,x,z)=>{const h=HOME[b.id.slice(5)];return h(x,z)||h(X.x,X.z)};
function pick(x,z){const n=Y.count('b'),L=Y.bugs.filter(b=>b.r===4&&n>=b.gate&&Y.isOut(b)&&here(b,x,z));if(L.length&&!list.some(o=>o.b.r===4)&&random()<1/150)return L[floor(random()*L.length)];
 return ordinary(x,z)}
function ordinary(x,z){
 const M=Y.bugs.filter(b=>b.r>1&&b.r<4&&Y.isOut(b)&&here(b,x,z));let q=random();for(const b of M)if((q-=1/13)<0)return b;
 const C=Object.keys(COMMON).filter(k=>Y.isOut(sp(k))).map(k=>[k,COMMON[k](x,z)]).filter(c=>c[1]>0);let s=C.reduce((a,c)=>a+c[1],0)*random();for(const c of C)if((s-=c[1])<0)return sp(c[0]);return null}
/* ---------- 爬在樹、石頭、柱子上：從地圖本身的形狀量出來 ---------- */
let solid=null;const SKIP=/坡岸花草|山泉瀑布|嵐|湖面|山脊|山湖地形|雲外|荷葉|粉蓮|垂岸|草坡|分泉映松|跳起|蝴蝶|落花|小鳥|魚影|彩虹|雛菊|梅$|蘭$|苔岸|連續屋面/;
function solids(){if(solid)return solid;solid=[];const who=new Set(ST.cast.list.map(c=>c.G));const walk=(o,skip)=>{if(who.has(o))return;if(o.isMesh&&!o.isInstancedMesh&&!SKIP.test(o.name)&&o.layers.test(X.camera.layers)&&o.visible&&!(o.material.transparent&&o.material.opacity<.9)){const g=o.geometry,p=g.attributes.position;if(p&&p.count>20&&!o.isSkinnedMesh){const s=new T.Box3().setFromBufferAttribute(p).applyMatrix4(o.matrixWorld);solid.push([o,s])}}o.children.forEach(c=>walk(c))};X.scene.updateMatrixWorld();walk(X.scene);return solid}
const tcache=new Map(),ONE=new T.Matrix4();
/* 附近的三角形。大石頭一塊有二十幾萬個面，所以先用原始數字很快跳過遠的，算過的記起來 */
function tris(cx,cz,r,only){const key=[cx.toFixed(1),cz.toFixed(1),r,only||''].join();if(tcache.has(key))return tcache.get(key);const out=[],a=V(),b=V(),c=V(),x0=cx-r,x1=cx+r,z0=cz-r,z1=cz+r;for(const [o,s] of solids()){if(only&&!only.test(o.name)||s.min.x>x1||s.max.x<x0||s.min.z>z1||s.max.z<z0)continue;const g=o.geometry,P=g.attributes.position,I=g.index?.array,part=g.userData?.part?.[0],st=part?part[0]:0,n=part?part[1]:I?I.length:P.count,M=o.matrixWorld,flat=M.equals(ONE)&&!P.isInterleavedBufferAttribute&&!P.normalized,A=P.array;for(let i=st;i<st+n;i+=3){const i0=I?I[i]:i,i1=I?I[i+1]:i+1,i2=I?I[i+2]:i+2;if(flat){const ax=A[i0*3],az=A[i0*3+2];if(ax>x1+2||ax<x0-2||az>z1+2||az<z0-2)continue;a.set(ax,A[i0*3+1],az);b.set(A[i1*3],A[i1*3+1],A[i1*3+2]);c.set(A[i2*3],A[i2*3+1],A[i2*3+2])}else{a.fromBufferAttribute(P,i0).applyMatrix4(M);if(a.x>x1+2||a.x<x0-2||a.z>z1+2||a.z<z0-2)continue;b.fromBufferAttribute(P,i1).applyMatrix4(M);c.fromBufferAttribute(P,i2).applyMatrix4(M)}if(min(a.x,b.x,c.x)>x1||max(a.x,b.x,c.x)<x0||min(a.z,b.z,c.z)>z1||max(a.z,b.z,c.z)<z0)continue;out.push(a.x,a.y,a.z,b.x-a.x,b.y-a.y,b.z-a.z,c.x-a.x,c.y-a.y,c.z-a.z)}}const F=new Float32Array(out);if(tcache.size>60)tcache.delete(tcache.keys().next().value);tcache.set(key,F);return F}
function cast(F,o,d,far){let best=far,bi=-1;for(let i=0;i<F.length;i+=9){const e1x=F[i+3],e1y=F[i+4],e1z=F[i+5],e2x=F[i+6],e2y=F[i+7],e2z=F[i+8],px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(abs(det)<1e-9)continue;const k=1/det,tx=o.x-F[i],ty=o.y-F[i+1],tz=o.z-F[i+2],u=(tx*px+ty*py+tz*pz)*k;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d.x*qx+d.y*qy+d.z*qz)*k;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*k;if(t>.02&&t<best){best=t;bi=i}}if(bi<0)return null;const n=V(F[bi+4]*F[bi+8]-F[bi+5]*F[bi+7],F[bi+5]*F[bi+6]-F[bi+3]*F[bi+8],F[bi+3]*F[bi+7]-F[bi+4]*F[bi+6]).normalize();if(n.dot(d)>0)n.negate();return {p:o.clone().addScaledVector(d,best),n}}
/* 一小段可以爬的路：11 個點，方向 along，從外面往 dir 看過去 */
function track(F,start,along,dir,far=3,n0=5){const path=[];for(let i=-n0;i<=n0;i++){const h=cast(F,start.clone().addScaledVector(along,i*.064),dir,far);if(!h||h.n.dot(dir)>-.35||path.length&&h.p.distanceTo(path[path.length-1].p)>.16){if(i<=0){path.length=0;continue}break}const y=along.clone().addScaledVector(h.n,-along.dot(h.n)).normalize(),x=V().crossVectors(y,h.n).normalize();path.push({p:h.p.addScaledVector(h.n,.022),n:h.n,q:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,h.n))})}return path.length>=6?path:null}
const reachable=(x,z,r=1.7)=>{for(const d of [.5,.9,1.3,r])for(let a=0;a<8;a++)if(X.walk(x+sin(a*.785)*d,z+cos(a*.785)*d))return true;return false};
/* 樹幹、竹子、柱子：從走得到的那一面看過去 */
function upright(cx,cz,from,F,h=1.15){const g=X.zone.ground(cx,cz);for(const k of [0,.5,-.5,1.1,-1.1,1.8,-1.8,2.6]){const a=atan2(from[0]-cx,from[1]-cz)+k,n=V(sin(a),0,cos(a)),x=cx+n.x*1.5,z=cz+n.z*1.5;const ok=[1.2,1.5,1.9].some(d=>X.walk(cx+n.x*d,cz+n.z*d)&&abs(X.zone.ground(cx+n.x*d,cz+n.z*d)-g)<.8);if(!ok)continue;const p=track(F,V(x,max(g,X.zone.ground(x,z))+h+random()*.3,z),UP,n.clone().negate(),2);if(p)return p}return null}
let stalks=null;function bamboo(){if(stalks)return stalks;stalks=[];const M=new T.Matrix4(),p=V();X.scene.traverse(o=>{if(o.isInstancedMesh&&/墨篁/.test(o.name))for(let i=0;i<o.instanceMatrix.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);p.setFromMatrixPosition(M);stalks.push({x:p.x,z:p.z,g:o.geometry,M:M.clone()})}});return stalks}
function stalkTris(s){const P=s.g.attributes.position,I=s.g.index?.array,n=I?I.length:P.count,a=V(),b=V(),c=V(),out=[];const g=X.zone.ground(s.x,s.z);for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,I?I[i]:i).applyMatrix4(s.M);if(a.y>g+3)continue;b.fromBufferAttribute(P,I?I[i+1]:i+1).applyMatrix4(s.M);c.fromBufferAttribute(P,I?I[i+2]:i+2).applyMatrix4(s.M);out.push(a.x,a.y,a.z,b.x-a.x,b.y-a.y,b.z-a.z,c.x-a.x,c.y-a.y,c.z-a.z)}return new Float32Array(out)}
const busySite=(x,z)=>list.some(o=>o.site&&hypot(o.site[0]-x,o.site[1]-z)<.9);
/* ---------- 這裡的草有多高：走在地上的蟲要爬在草尖上，不然整隻被草蓋住 ---------- */
let blades=null;const cell=(x,z)=>floor(x*2.5)*4096+floor(z*2.5);
function grass(x,z){if(!blades){blades={m:new Map(),L:[]};X.scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;if(o.name==='汀岸草坡'&&g.attributes.foot50)blades.L.push([o,g.boundingSphere.center,12.8]);else if(o.name==='坡岸花草'){g.boundingSphere||g.computeBoundingSphere();blades.L.push([o,g.boundingSphere.center,g.boundingSphere.radius])}})}
 /* 一塊一塊用到才量 */for(const q of blades.L){if(q[3]||hypot(q[1].x-x,q[1].z-z)>q[2]+1)continue;q[3]=1;const g=q[0].geometry,F=g.attributes.foot50,put=(u,v,y)=>{const k=cell(u,v);if(!(blades.m.get(k)>y))blades.m.set(k,y)};if(F){const A=F.array,B=g.attributes.land50.array;for(let i=0;i<A.length;i+=4)put(A[i],A[i+2],A[i+1]+B[i+2]*.36)}else{const A=g.attributes.position.array;for(let i=0;i<A.length;i+=3)put(A[i],A[i+2],A[i+1])}}
 let y=-99;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)y=max(y,blades.m.get(cell(x+i*.36,z+j*.36))??-99);const g=X.zone.ground(x,z);return y<g+.06?0:clamp(y-g,0,.46)}
/* ---------- 菊花的花頂 ---------- */
let heads=null;function daisy(){if(heads)return heads;heads=[];const M=new T.Matrix4(),p=V(),seen=new Set();X.scene.traverse(o=>{if(!o.isInstancedMesh||!/雛菊/.test(o.name)||!o.count)return;const P=o.geometry.attributes.position;let top=-9;for(let i=0;i<P.count;i++)top=max(top,P.getY(i));const c=V();let n=0;for(let i=0;i<P.count;i++)if(P.getY(i)>top*.86){c.add(p.fromBufferAttribute(P,i));n++}c.divideScalar(n);c.y=top*.95;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);p.copy(c).applyMatrix4(M);const k=floor(p.x*8)+','+floor(p.z*8);if(!seen.has(k)){seen.add(k);heads.push([p.x,p.y,p.z])}}});return heads}
/* ---------- 一隻蟲 ---------- */
let list=[],tick=1,near_=null,swing=null,btn,sw,inks=[],lastWhy='';/* 水黽、竹節蟲的腳只有頭髮那麼細，遠一點就看不見：畫面上把線條描粗一點點，圖鑑的圖不變 */
const thick=(b,w)=>{const c=document.createElement('canvas');c.width=c.height=384;const t=new T.CanvasTexture(c),im=new Image();im.onload=()=>{const x=c.getContext('2d');for(const [u,v] of [[-w,0],[w,0],[0,-w],[0,w],[0,0]])x.drawImage(im,u,v,384,384);t.needsUpdate=true};im.src=b.pic+'?v=1';return t};
const texs={},texOf=b=>texs[b.id]||(texs[b.id]=(()=>{const t=b.id==='lake_hushui'?thick(b,3):b.id==='lake_cuizhu'?thick(b,2):new T.TextureLoader().load(b.pic+'?v=1');t.encoding=T.sRGBEncoding;t.anisotropy=4;return t})());
const shadeT=()=>shadeT.t||(shadeT.t=Y.tex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
const glassT=()=>glassT.t||(glassT.t=Y.tex(128,128,x=>{for(const [a,b,r,c] of [[42,50,30,'60,220,190'],[82,46,32,'60,110,255'],[60,82,28,'255,170,60'],[94,84,22,'70,230,170'],[30,86,20,'90,130,255']]){const g=x.createRadialGradient(a,b,1,a,b,r);g.addColorStop(0,'rgba('+c+',.85)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,128,128)}}));
const FLY=k=>k==='fly'||k==='hover';
function body(b){const g=new T.PlaneGeometry(b.s,b.s,2,1),glow={lake_danqing:.06,lake_junzi:.14,lake_liuli:.34,lake_hexin:.42,lake_denghua:.45,lake_baici:.1,lake_wuyu:.12}[b.id]??.2,m=new T.Mesh(g,new T.MeshStandardMaterial({map:texOf(b),emissiveMap:texOf(b),emissive:new T.Color('#fff'),emissiveIntensity:glow,transparent:true,alphaTest:.05,depthWrite:false,side:T.DoubleSide,roughness:.75,opacity:b.id==='lake_wuyu'?.82:1}));m.renderOrder=7;m.frustumCulled=false;m.layers.set(1);return m}
function add(b,o){o={b,k:b.k,x:0,z:0,gy:0,h:0,ph:random()*6,age:0,esc:0,st:random()*2,mv:0,vx:0,vz:0,flee:0,tx:null,head:random()*6.28,site:null,...o};o.m=body(b);X.scene.add(o.m);if(FLY(o.k)){const lit=b.id==='lake_liuli',s=clamp(b.s*(lit?3.4:1.5),.35,lit?1.6:.8),q=new T.Mesh(new T.PlaneGeometry(s,s).rotateX(-PI/2),new T.MeshBasicMaterial({map:lit?glassT():shadeT(),transparent:true,depthWrite:false,blending:lit?T.AdditiveBlending:T.NormalBlending}));q.renderOrder=4;q.layers.set(1);X.scene.add(q);o.sh=q;o.lit=lit}
 const gl={lake_hexin:['#ffd860',.8],lake_denghua:['#ff8a3a',.75],lake_danqing:['#e8c98a',1.15],lake_liuli:['#6fd8c0',1.1],lake_junzi:['#f0b8cc',1.15]}[b.id];if(gl){const s=new T.Sprite(new T.SpriteMaterial({map:Y.soft(),color:gl[0],transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(gl[1]);s.layers.set(1);s.renderOrder=5;X.scene.add(s);o.gl=s}
 /* 雲紗草蛉是一小群，抓得到的是帶頭那一隻 */if(b.id==='lake_yunsha'){o.pals=[];for(let i=0;i<4;i++){const c=new T.Mesh(o.m.geometry,o.m.material);c.scale.setScalar(.5+random()*.2);c.renderOrder=7;c.frustumCulled=false;c.layers.set(1);X.scene.add(c);o.pals.push(c)}}
 list.push(o);move(o,0);return o}
function drop(o,puff){if(puff)Y.puff(o.m.position,'#ffffff',10);for(const q of [o.m,o.sh,o.gl,...(o.pals||[])])if(q)q.parent?.remove(q);o.m.geometry.dispose();o.m.material.dispose();o.sh?.geometry.dispose();o.sh?.material.dispose();o.gl?.material.dispose();list=list.filter(p=>p!==o);if(near_===o)near_=null}
/* ---------- 放一隻出來 ---------- */
function place(b,x,z){const id=b.id.slice(5),px=X.x,pz=X.z;lastWhy=b.n+'：這裡放不下';
 if(FLY(b.k)){let gy=X.zone.ground(x,z),h=b.k==='fly'?.9+random()*.7:.75+random()*.7;
  if(id==='hexin'){const u=clamp(abs(x-px)>9?px+(random()*10-5):x,16,33)+random()*2-1,s=random()<.5?-1:1;x=u;z=Y.bridgeZ(u)+s*(2.2+random()*.5);gy=.5;h=2.05+random()*.5;if(!Y.water(x,z))return null}
  else if(id==='yunsha'){z=Y.bridgeZ(x)+(random()<.5?-1:1)*1.75;gy=X.zone.ground(x,Y.bridgeZ(x));h=.95+random()*.5}
  else if(id==='wuyu'){const w=shore(x,z);if(w){const d=hypot(w[0]-x,w[1]-z)||1;x=w[0]+(w[0]-x)/d*.4;z=w[1]+(w[1]-z)/d*.4;h=max(.9,gy+1.25-.5);gy=.5}else if(!onBridge(x,z)&&!isAt('塔',x,z))return null;else h=1.1+random()*.4}
  else if(id==='denghua'&&x>94){const L=[[98.4,14.9],[98.4,18.5],[102.3,14.9],[102.3,18.5],[106.5,12.9],[106.5,20.5]];const l=L[floor(random()*L.length)];x=l[0];z=l[1]+(l[1]<16.7?.9:-.9);h=1.2+random()*.4;gy=X.zone.ground(x,z)}
  else if(id==='lanqun'){h=.8+random()*.6}
  return add(b,{x,z,gy,h,home:[x,z],hx:x,hz:z})}
 if(b.k==='ring'){if(!HOME.zhuanjing(x,z)){x=71.3+random()*.8;z=-41+(random()*7-3.5)}if(busySite(x,z))return null;return add(b,{x,z,home:[x,z],gy:X.zone.ground(x,z),r:.42+random()*.15,site:[x,z]})}
 if(b.k==='water'){const w=shore(x,z);if(!w)return null;const d=hypot(w[0]-x,w[1]-z)||1,u=w[0]+(w[0]-x)/d*.5,v=w[1]+(w[1]-z)/d*.5;if(Y.water(u,v)!==.5)return null;return add(b,{x:u,z:v,home:[u,v],gy:.5})}
 if(b.k==='flower'){const L=daisy().filter(p=>hypot(p[0]-px,p[2]-pz)>2.6&&(hypot(p[0]-x,p[2]-z)<7||hypot(p[0]-px,p[2]-pz)<9)&&!busySite(p[0],p[2])&&reachable(p[0],p[2],1.2));if(!L.length)return null;const p=L[floor(random()*L.length)];return add(b,{x:p[0],z:p[2],gy:p[1],site:[p[0],p[2]]})}
 if(b.k==='trunk'&&id==='cuizhu'){const L=bamboo().filter(s=>hypot(s.x-px,s.z-pz)>2.6&&hypot(s.x-x,s.z-z)<9&&!busySite(s.x,s.z)&&reachable(s.x,s.z,1.2)).sort((a,c)=>hypot(a.x-x,a.z-z)-hypot(c.x-x,c.z-z));for(const s of L.slice(0,4)){const p=upright(s.x,s.z,[px,pz],stalkTris(s),1.05);if(p)return add(b,{path:p,u:p.length*.4,site:[s.x,s.z]})}return null}
 if(b.k==='trunk'&&id==='songzhen'){const L=PINE.filter(p=>hypot(p[0]-px,p[1]-pz)<24&&!busySite(...p)).sort((a,c)=>hypot(a[0]-x,a[1]-z)-hypot(c[0]-x,c[1]-z));for(const s of L.slice(0,2)){const p=upright(s[0],s[1],[px,pz],tris(s[0],s[1],1.6,/松/));if(p)return add(b,{path:p,u:p.length*.4,site:s})}return null}
 if(id==='yuzan'){const F=tris(53,-19,4.6);for(let i=0;i<9;i++){const a=atan2(px-53,pz+19)+(random()-.5)*2.4,q=[53+sin(a)*5.4,-19+cos(a)*5.4],t=a+(random()-.5)*.9,g=X.zone.ground(...q);const p=track(F,V(q[0],g+1.35+random()*.3,q[1]),UP,V(-sin(t),0,-cos(t)),4.2);if(p&&!busySite(p[5].p.x,p[5].p.z)&&reachable(p[5].p.x,p[5].p.z,2.2))return add(b,{path:p,u:p.length*.4,site:[p[5].p.x,p[5].p.z]})}return null}
 if(b.k==='stele'){if(busySite(55.1,-1.2))return null;const F=tris(55.1,-1.2,1.1),g=X.zone.ground(54,-1.2);for(const s of [.2,.45,-.1]){const p=track(F,V(53.4,g+1.0+random()*.25,-1.2+s),UP,V(1,0,.0),3.2,6);if(p)return add(b,{path:p,u:2,site:[55.1,-1.2],inkT:.2})}return null}
 if(b.k==='rock'){for(let i=0;i<7;i++){const a=random()*6.28,d=.4+random()*2.6,u=x+sin(a)*d,v=z+cos(a)*d;if(hypot(u-px,v-pz)<2.4||busySite(u,v)||!reachable(u,v,1.5))continue;const g=X.zone.ground(u,v),F=tris(Math.round(u/3)*3,Math.round(v/3)*3,2.6,/石|崖|礫|淺水/),al=V(sin(a+1.57),0,cos(a+1.57)),p=track(F,V(u,g+2.6,v),al,V(0,-1,0),3);if(!p)continue;const c=p[floor(p.length/2)];if(c.p.y-g<max(.12,grass(u,v))||c.p.y-g>1.7||c.n.y<.5)continue;return add(b,{path:p,u:p.length*.4,site:[u,v]})}
  /* 附近沒有石頭：白瓷瓢蟲就在路上走 */if(!X.walk(x,z))return null;return add(b,{k:'ground',x,z,home:[x,z],gy:X.zone.ground(x,z)})}
 return null}
function spawnSpot(close=false){
 for(let i=0;i<22;i++){
  const a=random()*6.283,d=close?4.2+random()*3.2:6+random()*16;
  const x=clamp(X.x+sin(a)*d,X.x-11,X.x+11),z=clamp(X.z+cos(a)*d,X.z-11,X.z+11);
  if(X.walk(x,z)&&hypot(x-X.x,z-X.z)>4&&abs(X.zone.ground(x,z)-X.elev)<(close?1.8:5))return [x,z]
 }
 lastWhy='附近沒有空地';return null
}
function spawn(id){const p=spawnSpot();if(!p)return null;const b=id?sp(id):pick(...p);if(!b){lastWhy='這裡沒有蟲住';return null}const o=place(b,...p);if(o&&id)o.lab=1;return o}
/* 每份蟲餌只在第一次有空地、符合棲地和時段時消耗。剩餘次數跟著目前角色的雲湖紀錄。 */
const LURE_TRIES=30;
const lures=Object.values(Y.lures||{}).filter(l=>Y.bugBy[l.id]?.r===4);
const left=l=>clamp(Y.W.bugLure?.[l.key]|0,0,LURE_TRIES);
const current=()=>lures.find(l=>Y.W.pick.bugLure===l.key&&left(l)>0);
const lureArea=b=>b.id==='lake_junzi'?'梅樹、蘭花、竹林或菊花圃':b.at;
function blocked(l){
 const b=Y.bugBy[l.id];
 if(Y.count('b')<b.gate)return '先登錄 '+b.gate+' 種雲湖昆蟲';
 if(b.id==='lake_junzi'&&!reunited())return '等四姊妹團圓';
 if(!HOME[b.id.slice(5)](X.x,X.z))return '請到'+lureArea(b);
 if(!Y.isOut(b))return '等到'+Y.when(b.t)+'再用';
 if(!Y.net())return '先帶上捕蟲網';
 if(!Y.TEST&&Y.energy()<1)return '先補充體力';
 if(list.some(o=>o.b.r===4))return '附近已有傳說昆蟲';
 if(list.length>=MAX)return '附近滿了，先抓一隻昆蟲';
 return ''
}
/* 一個生成位置只判定一次傳說。保留最後一格，讓站在棲地等候也能用完這份餌。 */
function attract(l){
 const p=spawnSpot(true);if(!p)return false;
 const n=left(l);
 if(!n&&!Y.baitUse(l.key))return false;
 const charges=Y.W.bugLure||(Y.W.bugLure={}),target=Y.bugBy[l.id];
 const hit=random()<l.factor/150,remaining=(n||LURE_TRIES)-1;
 if(hit||!remaining){delete charges[l.key];delete Y.W.pick.bugLure}
 else{charges[l.key]=remaining;Y.W.pick.bugLure=l.key}
 Y.save();
 if(hit){
  const o=place(target,...p);
  Y.puff(o.m.position,'#ffe88c',16,1.8);Y.toast(target.n+'被香氣引來了！',3200)
 }else{
  if(!remaining)Y.toast(l.n+'的香氣散了。');
  else if(!n)Y.toast('用了 1 份'+l.n+'，在附近等'+target.n+'吧。',3000);
  if(list.length<MAX-1){const b=ordinary(...p);if(b)place(b,...p)}
 }
 return true
}
let lureBtn,menu=null,lureUI=0;
const canLure=()=>!document.hidden&&!swing&&!Y.fishing?.()&&!document.querySelector('#sheet.open,#yhMap,#yhCover:not(.off),#yw .card');
function closeLures(){if(!menu)return;const d=menu;menu=null;if(d.open)d.close();d.remove();lureUI=0}
function drawLures(){
 const rows=menu.querySelectorAll('[data-lure]'),active=current();
 for(const [i,l] of lures.entries()){
  const row=rows[i],b=Y.bugBy[l.id],n=left(l),have=Y.baitN(l.key),on=l===active,why=blocked(l);
  row.disabled=!on&&(!!why||(!n&&!have));
  row.setAttribute('aria-pressed',String(on));
  const label=l.n+' ×'+have,action=on?'暫停':n?'繼續引誘':have?'使用 1 份':'在雲湖挖掘取得';
  const info=[n?'剩 '+n+' 次':'',why,(!why||on)?action:''].filter(Boolean).join(' · ');
  if(row.querySelector('b').textContent!==label)row.querySelector('b').textContent=label;
  if(row.querySelector('em').textContent!==info)row.querySelector('em').textContent=info
 }
}
function openLures(){
 if(menu||!Y.free()||!canLure())return;
 const d=menu=document.createElement('dialog');d.className='ywLure';d.setAttribute('aria-label','雲湖蟲餌');
 d.innerHTML='<div><b>雲湖蟲餌</b><button type="button" data-close>關閉</button></div>'+
  '<p>每份最多引誘 '+LURE_TRIES+' 次。目標出現後香氣散去，離開棲地或時段不符會暫停。</p>'+
  lures.map(l=>{const b=Y.bugBy[l.id];return '<button type="button" data-lure="'+l.key+'"><img alt="" src="'+l.pic+'"><span><b></b><small>'+b.n+'出現機率 ×'+l.factor+'<br>'+Y.when(b.t)+' · '+lureArea(b)+'</small><em></em></span></button>'}).join('');
 d.oncancel=e=>{e.preventDefault();closeLures()};
 d.onkeydown=e=>e.stopPropagation();
 d.onclick=e=>{
  const a=e.target.closest('button');
  if(!a||a.disabled)return;
  const l=lures.find(q=>q.key===a.dataset.lure);
  if(!l)return closeLures();
  if(l===current()){delete Y.W.pick.bugLure;Y.save();closeLures();return}
  if(!Y.free()||!canLure()||blocked(l)){drawLures();return}
  if(left(l)){Y.W.pick.bugLure=l.key;Y.save();Y.toast('繼續引誘'+Y.bugBy[l.id].n+'。')}
  else if(!Y.baitN(l.key)||!attract(l)){closeLures();Y.toast(Y.baitN(l.key)?'附近沒有空地，換個位置試試。':'這種蟲餌用完了。');return}
  else tick=2;
  closeLures()
 };
 Y.ui.append(d);drawLures();d.showModal()
}
function lureFrame(dt,free){
 if(!lures.length)return;
 if(!free||swing||Y.fishing?.()){lureBtn.hidden=true;closeLures();return}
 if((lureUI-=dt)>0)return;
 lureUI=.35;
 const active=current(),show=canLure()&&lures.some(l=>left(l)||Y.baitN(l.key)>0);
 lureBtn.hidden=!show;
 if(!show)return closeLures();
 if(menu)drawLures();
 const t=active?(blocked(active)?'蟲餌暫停':'引誘中')+' · '+left(active):'蟲餌';
 if(lureBtn.textContent!==t)lureBtn.textContent=t
}
/* ---------- 動 ---------- */
const _n=V(),_y=V(),_x=V(),_c=V(),_M=new T.Matrix4(),_q=new T.Quaternion();
/* 第一人稱看過去，翅膀要朝著玩家才看得到花紋；頭朝飛的方向 */
function face(o,m,dt,roll=0){const c=X.camera.position,P=m.position;_c.copy(c).sub(P).normalize();_n.copy(_c).multiplyScalar(.95);_n.y+=.42;_n.normalize();const go=hypot(o.vx,o.vz);if(go>.05){const w=atan2(o.vx,o.vz);o.head+=atan2(sin(w-o.head),cos(w-o.head))*min(1,dt*6)}_y.set(sin(o.head),.55,cos(o.head));_y.addScaledVector(_n,-_y.dot(_n));if(_y.lengthSq()<.02)_y.set(0,1,0).addScaledVector(_n,-_n.y);_y.normalize();_x.crossVectors(_y,_n);_M.makeBasis(_x,_y,_n);_q.setFromRotationMatrix(_M);m.quaternion.slerp(_q,min(1,dt*9)||1);if(roll)m.rotateZ(roll)}
function flap(o,f){const p=o.m.geometry.attributes.position,w=o.b.s*.5*cos(f),r=o.b.s*.5*sin(f);for(let i=0;i<6;i++){const s=i%3-1;p.setX(i,s*w);p.setZ(i,abs(s)*r)}p.needsUpdate=true}
function move(o,dt){o.ph+=dt;const P=o.m.position,id=o.b.id.slice(5),t=o.ph;if(o.flee>0)o.flee-=dt;
 if(FLY(o.k)){
  if(o.tx){o.zip+=dt*.85;const z0=min(1,o.zip),z=z0*z0*(3-2*z0),dx=o.tx[0]-o.x,dz=o.tx[1]-o.z,dl=hypot(dx,dz)||1,s=sin(z0*PI*3)*.45*sin(z0*PI);o.vx=dx;o.vz=dz;P.set(o.x+dx*z-dz/dl*s,o.gy+(o.tx[2]-o.gy)*z+o.h+sin(z0*PI)*.5+sin(z0*PI*5)*.08,o.z+dz*z+dx/dl*s);if(z>=1){o.x=o.hx=o.tx[0];o.z=o.hz=o.tx[1];o.gy=o.tx[2];o.home=[o.x,o.z];o.tx=null}}
  else if(o.k==='fly'){const R=id==='denghua'?.62:1,nx=o.x+(sin(t*.7)*1.4+sin(t*1.9)*.35)*R,nz=o.z+(cos(t*.53)*1.2+cos(t*1.6)*.3)*R;if(dt){o.vx=(nx-P.x)/dt;o.vz=(nz-P.z)/dt}P.set(nx,o.gy+o.h+sin(t*2.3)*.22+sin(t*5.1)*.05,nz)}
  else{o.st-=dt;if(o.st<=0){o.st=1.2+random()*2.5;const a=random()*6.283,d=(id==='hexin'?.15:.5)+random()*(id==='hexin'?.4:id==='yunsha'?.7:1.5);o.hx=o.home[0]+sin(a)*d;o.hz=o.home[1]+(id==='yunsha'?0:cos(a)*d);if(id==='wuyu'&&Y.water(o.hx,o.hz)===null&&o.gy===.5){o.hx=o.home[0];o.hz=o.home[1]}}const k=min(1,dt*(id==='wuyu'||id==='liuli'?4.4:2));const nx=P.x+(o.hx-P.x)*k,nz=P.z+(o.hz-P.z)*k;if(!dt){P.set(o.x,o.gy+o.h,o.z)}else{o.vx=(nx-P.x)/dt;o.vz=(nz-P.z)/dt;P.set(nx+sin(t*47)*.004,o.gy+o.h+sin(t*2.1)*.06+sin(t*53)*.005,nz)}}
  const ground=o.gy;if(o.k==='fly'){const glide=sin(t*.6)>.82;flap(o,glide?.25:.42+.62*abs(sin(t*(o.b.r>=3?5.4:7.4))))}else flap(o,.10+.34*abs(sin(t*(id==='chahua'?46:34))));
  face(o,o.m,dt,id==='lanqun'?.9*sin(t*1.7):sin(t*3.3)*.06);
  if(o.pals)o.pals.forEach((c,i)=>{const a=t*(.9+i*.13)+i*1.57;c.position.set(P.x+sin(a)*(.34+.1*i),P.y+.16*sin(a*1.7+i)+.06*i,P.z+cos(a)*(.34+.08*i));c.quaternion.copy(o.m.quaternion);c.rotateZ(.5*sin(a))});
  if(o.sh){const h=max(.2,P.y-ground);o.sh.position.set(P.x,ground+.035,P.z);o.sh.scale.setScalar(o.lit?1+.12*sin(t*2):max(.4,1.2-h*.35));o.sh.material.opacity=o.lit?.5+.12*sin(t*3.1):max(.12,.6-h*.24)}
 }else if(o.path){/* 爬 */if(id==='muyu'||id==='yuzan'){o.sing=(o.sing??1.5+random()*4)-dt;if(o.sing<0){o.sing=6+random()*6;const d=hypot(P.x-X.x,P.z-X.z),v=max(0,1-d/14);if(v>0&&!H.lock)if(id==='muyu')[0,.28,.56].forEach(a=>tone(610,.06,.05*v,'triangle',a));else [2349,2793,2349,3136].forEach((f,i)=>tone(f,.5,.012*v,'sine',i*.16))}}
  o.st-=dt;if(o.st<=0){o.mv=!o.mv;o.st=.6+random()*(id==='cuizhu'?3:1.55)}const v=(id==='cuizhu'?.035:id==='yuzan'?.05:.16)*(o.flee>0?4:1);o.sg=o.sg||1;if(o.mv||o.flee>0)o.u+=o.sg*dt*v/.064;if(o.u>=o.path.length-1||o.u<=0){o.u=clamp(o.u,0,o.path.length-1);o.sg*=-1}const i=min(floor(o.u),o.path.length-2),A=o.path[i],B=o.path[i+1],f=o.u-i;P.copy(A.p).lerp(B.p,f);o.x=P.x;o.z=P.z;const want=o.sg<0?PI:0;o.turn=(o.turn??want)+atan2(sin(want-(o.turn??want)),cos(want-(o.turn??want)))*min(1,dt*9);o.m.quaternion.copy(A.q).slerp(B.q,f);o.m.rotateZ(o.turn+(id==='cuizhu'?.09*sin(t*1.3):o.mv?.045*sin(t*24):0));
  if(o.inkT!==undefined&&o.mv){o.inkT-=dt;if(o.inkT<0){o.inkT=.28;blot(P,A.n,o.m.quaternion)}}
 }else if(o.k==='ring'){/* 繞圈圈走 */o.st-=dt;if(o.st<0){o.mv=!o.mv;o.st=o.mv?3+random()*5:.6+random()}if(o.mv||o.flee>0||!dt)o.a=(o.a||0)+dt*(o.flee>0?2.6:.75);const a=o.a||0;P.set(o.home[0]+sin(a)*o.r,o.gy+.045,o.home[1]+cos(a)*o.r);o.x=P.x;o.z=P.z;lie(o,a+PI/2+(o.mv?.05*sin(t*22):0),.25)
 }else if(o.k==='water'){/* 一滑一滑 */o.st-=dt;if(o.st<=0||o.flee>1.55){o.st=.7+random()*1.7;let a=random()*6.28;for(let i=0;i<8;i++){const d=.35+random()*.55,u=o.x+sin(a)*d,v=o.z+cos(a)*d;if(Y.water(u,v)===.5&&hypot(u-o.home[0],v-o.home[1])<1.1){o.gx=u;o.gz=v;o.head=a;break}a+=.8}Y.ring(o.x,.525,o.z,.35,.35);if(o.flee>0)o.flee=1.5}if(o.gx!==undefined){const k=min(1,dt*5);o.x+=(o.gx-o.x)*k;o.z+=(o.gz-o.z)*k}P.set(o.x,.56,o.z);lie(o,o.head,.55)
 }else if(o.k==='flower'){/* 睡覺：肚子一起一伏 */P.set(o.x,o.gy+.03,o.z);lie(o,o.head,.6);const b=1+.035*sin(t*1.6);o.m.scale.set(b,b,1);if(o.flee>0)o.m.rotateZ(.3*sin(t*26))
 }else{/* 在地上走 */o.st-=dt;if(o.st<=0){o.mv=!o.mv;o.st=o.mv?1+random()*2:.8+random()*2;if(o.mv)o.head+=(random()-.5)*2.4}if(o.mv||o.flee>0){const v=(o.flee>0?.9:.22)*dt,u=o.x+sin(o.head)*v,w=o.z+cos(o.head)*v;if(X.walk(u,w)&&hypot(u-o.home[0],w-o.home[1])<2.4){o.x=u;o.z=w}else o.head+=2}const up=grass(o.x,o.z);o.up=o.up===undefined?up:o.up+(up-o.up)*min(1,dt*4);P.set(o.x,X.zone.ground(o.x,o.z)+.05+o.up,o.z);lie(o,o.head+(o.mv?.05*sin(t*20):0),o.up>.08?.6:.35)}
 if(o.gl){o.gl.position.copy(X.camera.position).sub(P).normalize().multiplyScalar(-.14).add(P);o.gl.material.opacity=id==='denghua'?.26+.09*sin(t*13):o.b.r===4?.26+.10*sin(t*1.6):.42+.26*sin(t*2.2)}}
/* 平趴著的：往玩家這邊立起來一點點，比較看得清楚 */
function lie(o,head,tilt){const c=X.camera.position,P=o.m.position;_c.set(c.x-P.x,0,c.z-P.z).normalize();_n.set(0,1,0).addScaledVector(_c,tilt).normalize();_y.set(sin(head),0,cos(head));_y.addScaledVector(_n,-_y.dot(_n)).normalize();_x.crossVectors(_y,_n);_M.makeBasis(_x,_y,_n);o.m.quaternion.setFromRotationMatrix(_M)}
/* 墨點 */
function blot(p,n,q){const m=new T.Mesh(blot.g||(blot.g=new T.CircleGeometry(1,10)),new T.MeshBasicMaterial({color:'#15181a',transparent:true,opacity:.8,depthWrite:false}));m.position.copy(p).addScaledVector(n,-.012);m.quaternion.copy(q);m.translateX((random()-.5)*.05);m.scale.setScalar(.008+random()*.016);m.layers.set(1);m.renderOrder=5;X.scene.add(m);inks.push([m,0]);if(inks.length>26)wipe(0)}
const wipe=i=>{const m=inks[i][0];m.parent?.remove(m);m.material.dispose();inks.splice(i,1)};
/* ---------- 網子 ---------- */
function netMesh(t){const N=Y.NETS[t],g=new T.Group(),M=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.6,...o}),st=new T.Mesh(new T.CylinderGeometry(.018,.022,1.1,8),M(N.c));st.position.y=.55;const r=new T.Mesh(new T.TorusGeometry(.2,.018,8,24),M(N.ring,t===3?{metalness:.7,roughness:.25}:{}));r.position.y=1.28;const pts=[];for(let i=0;i<=12;i++){const u=i/12;pts.push(new T.Vector2(max(.004,.2*cos(u*u*PI/2)*(1-.15*u)),-u*.5))}
 const tx=netMesh.t||(netMesh.t=Y.tex(64,64,(x,w,h)=>{x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=2;for(let k=0;k<=8;k++){x.beginPath();x.moveTo(k*8,0);x.lineTo(k*8,h);x.stroke();x.beginPath();x.moveTo(0,k*8);x.lineTo(w,k*8);x.stroke()}}));tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(3,2);const b=new T.Mesh(new T.LatheGeometry(pts,18),M('#f4f4f0',{map:tx,transparent:true,opacity:.9,alphaTest:.05,side:T.DoubleSide,depthWrite:false}));b.rotation.x=PI/2;b.position.y=1.28;g.add(st,r,b);g.traverse(o=>{o.layers.set(1);o.frustumCulled=false});return g}
function swingNet(){const o=near_;if(!o||swing||!list.includes(o))return;Y.fpT=performance.now()+1900;if(Y.energy()<1&&!Y.TEST)return Y.toast('體力不夠了，回小鎮休息一下再來');const N=Y.net();if(!N)return Y.toast('要先有捕蟲網：小鎮主街的雜貨店（威利）有賣',2800);if(N.lent&&!swingNet.said){swingNet.said=1;Y.toast('你身上沒有網子，測試版先借你一把普通捕蟲網',2600)}const g=netMesh(N.t);X.scene.add(g);swing={o,N,g,t:0,done:0};tone(320,.16,.05,'sawtooth');tone(520,.12,.04,'triangle',.08)}
const _p=V();function swingStep(dt){const S=swing;S.t+=dt;const k=min(1,S.t/.42),e=k*k*(3-2*k),c=X.camera,as=min(1,c.aspect);S.g.position.set((.62-.66*e)*as+.06,-1.05-.12*sin(e*PI),-1.05-.15*e).applyQuaternion(c.quaternion).add(c.position);S.g.quaternion.copy(c.quaternion);S.g.rotateZ(-.55+.75*e);S.g.rotateX(.25-.72*e);if(k>=.6&&!S.done){S.done=1;if(list.includes(S.o))tryCatch(S.o,S.N)}if(S.t>.85){S.g.parent?.remove(S.g);S.g.traverse(q=>{q.geometry?.dispose();q.material?.dispose()});swing=null}}
const WORD=o=>o.k==='water'?['啊！在水面上滑走了！','……滑得好遠，看不見了。']:o.k==='flower'?['牠翻了個身，躲開了！','……牠搬到別朵花去睡了。']:o.path||o.k==='ring'||o.k==='ground'?['啊！溜走了！','……鑽進縫裡，不見了。']:['啊！飛走了！','……咻！飛得好高，不見了。'];
function tryCatch(o,N){if(!Y.pay(1))return;const b=o.b,ok=random()<(tryCatch.sure?1:Y.RATE[N.t][b.r-1]+/* 稱號「心靜」 */(window.LakeTitle?.()===58?.05:0));if(ok){const cm=Math.round((b.sz[0]+(b.sz[1]-b.sz[0])*Math.pow(random(),1.8))*10)/10,r=Y.record('b',b,cm);if(!N.lent){Y.W.q.net[N.t]=(Y.W.q.net[N.t]|0)+1;Y.save()}Y.puff(o.m.position,b.r>=3?'#ffe27a':'#bff0a0',b.r>=3?26:14,b.r>=3?2.4:1.6);o.catching=1;(b.r>=3?[784,988,1175,1568,2093]:[784,988,1175]).forEach((f,k)=>tone(f,.13,.05,'triangle',k*.07));Y.buzz(b.r>=3?[40,40,80]:40);setTimeout(()=>card(b,r,cm,N),520);if(!N.lent&&Y.netLeft(N.t)<=0)setTimeout(()=>Y.toast(Y.NETS[N.t].n+'用壞了！'),2800)}
 else{o.esc++;tone(260,.18,.05,'triangle');tone(200,.2,.04,'triangle',.1);Y.puff(o.m.position,'#ffffff',8,1.2);const W=WORD(o);if(b.r>=3&&o.esc>=2){Y.toast(W[1]);setTimeout(()=>list.includes(o)&&drop(o,true),350);return}Y.toast(b.r>=3?W[0]+'……牠很警覺，只剩一次機會！':W[0]);if(FLY(o.k)){o.x=o.m.position.x;o.z=o.m.position.z;let q=null;for(let i=0;i<10&&!q;i++){const a=random()*6.283,d=3+random()*4,u=o.x+sin(a)*d,v=o.z+cos(a)*d;if(o.gy===.5?Y.water(u,v)===.5&&reachable(u,v,2.4):X.walk(u,v))q=[u,v,o.gy===.5?.5:X.zone.ground(u,v)]}if(q){o.tx=q;o.zip=0}else o.flee=1.6}else{o.flee=1.6;o.mv=1;o.st=1.6;if(o.sg)o.sg*=-1;if(o.k==='ground')o.head+=PI*(.6+random()*.8)}}}
function card(b,r,cm,N){const c=document.createElement('div');c.className='card';c.innerHTML='<div class="in r'+b.r+'"><div class="burst"></div><img alt="" src="'+b.pic+'?v=1"><b>'+b.n+'</b><span class="st">'+'★'.repeat(b.r)+'☆'.repeat(4-b.r)+'　'+Y.RN[b.r]+'</span>'+(r.first?'<span class="new">新發現！</span>':'')+'<small><b style="font-size:14px">這隻 '+cm+' 公分'+(r.big?'，你抓過最大的！':'')+'</b></small><small>'+b.d+'</small><small class="u">雲湖昆蟲 '+Y.count('b')+' / 20'+(N.lent?'':'　・　'+Y.NETS[N.t].n+'還能用 '+max(0,Y.netLeft(N.t))+' 次')+'</small></div>';Y.ui.append(c);const off=()=>{if(c.done)return;c.done=1;c.classList.add('out');setTimeout(()=>c.remove(),400)};c.onclick=off;setTimeout(off,r.first?4200:2800);const n=Y.count('b');if(r.first&&[8,12,16].includes(n))setTimeout(()=>Y.toast('雲湖昆蟲登錄 '+n+' 種了！湖邊好像多了一種傳說中的蟲……',4200),r.first?4600:3000)}
/* ---------- 每一格 ---------- */
function frame(dt,free){const story=!!(H.cam||H.view||document.body.classList.contains('lkpaint'));for(const o of list)for(const q of [o.m,o.sh,o.gl,...(o.pals||[])])if(q)q.visible=!story;
 lureFrame(dt,free);
 if(!menu&&(tick-=dt)<=0){
  tick=2;
  if(!story&&list.length<MAX){
   const l=current();
   if(!l||blocked(l))spawn();
   else if(free&&canLure())attract(l)
  }
 }
 let best=null,bd=9;for(const o of [...list]){o.age+=dt;const P=o.m.position;o.em??=o.m.material.emissiveIntensity;o.m.material.emissiveIntensity=o.em+(o.b.id==='lake_danqing'?.12:.24)*Y.night();/* 晚上稍微亮一點，才找得到 */if(o.catching){_p.set(0,-.12,-.7).applyQuaternion(X.camera.quaternion).add(X.camera.position);P.lerp(_p,min(1,dt*8));o.m.scale.multiplyScalar(max(.5,1-dt*4));if(o.m.scale.x<.08)drop(o);continue}move(o,dt);const d=hypot(P.x-X.x,P.z-X.z);/* 時間過了，走遠一點就回家去 */if(d>45||o.age>120&&d>5||o.age>200||d>7&&!o.lab&&!Y.isOut(o.b)){drop(o);continue}const a=atan2(P.x-X.x,X.z-P.z)-X.yaw,off=abs(atan2(sin(a),cos(a))),R=o.k==='water'||o.b.id==='lake_hexin'||o.gy===.5&&FLY(o.k)?3.5:o.path?2.7:2.4;if(d<R&&(off<1.15||d<.8)&&!o.tx&&abs(P.y-X.elev-1.1)<2.6){const s=d+off*.8-(o.b.r>=3?1:0);if(s<bd){bd=s;best=o}}}
 near_=best;for(let i=inks.length-1;i>=0;i--){const q=inks[i];q[1]+=dt;q[0].material.opacity=.8*(1-max(0,q[1]-4)/4);if(q[1]>8)wipe(i)}if(swing)swingStep(dt);
 const show=!!best&&free&&!swing&&!Y.fishing?.();btn.hidden=!show;if(show){const N=Y.net(),t='🦋 抓'+(best.b.r>=3?'（'+Y.RN[best.b.r]+'！）':'')+(N?'':'（沒有網子）');if(btn.textContent!==t)btn.textContent=t}const two=show&&Y.nets().length>1;sw.hidden=!two;if(two){const N=Y.net(),t='🔁 '+Y.NETS[N.t].n.replace('捕蟲網','網')+' '+N.u+' 次（換）';if(sw.textContent!==t)sw.textContent=t}}
function enter(){solid=stalks=heads=blades=null;tcache.clear();list=[];inks=[];tick=1.2;Y.bugs.forEach((b,i)=>setTimeout(()=>texOf(b),900+i*120))}
function leave(){closeLures();lureBtn.hidden=true;lureUI=0;for(const o of [...list])drop(o);while(inks.length)wipe(0);if(swing){swing.g.parent?.remove(swing.g);swing=null}btn.hidden=sw.hidden=true}
btn=Y.chip('bug','🦋 抓');btn.onclick=swingNet;sw=Y.chip('sw','');sw.onclick=Y.netNext;
lureBtn=Y.chip('bugBait','蟲餌');lureBtn.onclick=openLures;
Y.parts.push({enter,leave,frame});
Y.bugDev={get list(){return list},spawn,place,pick,drop,swingNet,tryCatch,sure:v=>tryCatch.sure=v,clear(){for(const o of [...list])drop(o)},hold(v){tick=v?1e9:0},get near(){return near_},get why(){return lastWhy},HOME,COMMON,AT,PINE,daisy,bamboo,sp,card};
})();
