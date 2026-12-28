/* 雲湖：小盞騎哈士奇雪橇回家（主委 12/28 17:17「小盞從月洞門回來 要騎著哈士奇雪橇 這樣才能接動畫」）。
   雪橇和哈士奇就是小鎮那台（public/sled-ph.glb、husky-ph.glb，做法照 index.html 的 sledRig／sledPose）。
   從山後面的路衝出來 → 沿著路下山 → 穿過月洞門 → 停在爺爺面前。天上飄小雪，接《相伴》的第一幕。 */
window.LakeSled=({X,T,G})=>{
const {sin,cos,PI,hypot,max,min,abs,sqrt,atan2,random}=Math;
let ready=null;const one=u=>new T.GLTFLoader().loadAsync(new URL(u,document.baseURI).href).then(g=>g.scene);
/* 先下載（送他出門的時候就開始）。沒抓到就回傳 null，小盞改用跑的 */
const load=()=>ready||(ready=Promise.all([one('../sled-ph.glb?v=1'),one('../husky-ph.glb?v=1')]).catch(e=>{console.warn('雪橇載入失敗',e);ready=null;return null}));
const twin=src=>{const g=src.clone(true),B={};g.traverse(o=>{if(o.isBone)B[o.name]=o});g.traverse(o=>{if(o.isSkinnedMesh){const k=o.skeleton;o.bind(new T.Skeleton(k.bones.map(b=>B[b.name]||b),k.boneInverses.map(m=>m.clone())),o.bindMatrix);o.frustumCulled=false}if(o.isMesh)o.castShadow=true});return {g,B}};
const FWD=new T.Vector3(0,0,1),a_=new T.Vector3(),b_=new T.Vector3();
function rig([sled,husky]){const g=new T.Group();g.name='哈士奇雪橇';const s=sled.clone(true);s.traverse(o=>{if(o.isMesh)o.castShadow=true});s.scale.setScalar(1.36);s.rotation.y=PI/2;s.position.z=-.08;g.add(s);
 const dogs=[-.32,.32].map((x,i)=>{const d=twin(husky),w=new T.Group();w.scale.setScalar(.84);w.position.set(x,0,1.62+.10*i);w.add(d.g);g.add(w);return {w,B:d.B,x}});
 const red=new T.MeshBasicMaterial({color:'#5e1412'}),tube=new T.CylinderGeometry(.011,.011,1,5).translate(0,.5,0).rotateX(PI/2),ropes=[];
 /* 每隻狗三條：雪橇拉狗的兩條、小盞手上的韁繩一條 */for(const d of dogs)for(const k of [-1,1,0]){const r=new T.Mesh(tube,red);g.add(r);ropes.push({r,d,k})}
 let ph=0,t=0;const tie=()=>{g.updateMatrixWorld(true);for(const {r,d,k} of ropes){if(!d.B.body)continue;d.B.body.localToWorld(a_.set(k?k*.17:0,k?.06:.20,k?-.02:.10));g.worldToLocal(a_);k?b_.set(d.x*.55+k*.06,.34,.60):b_.set(Math.sign(d.x)*.09,.70,.30);r.position.copy(b_);const L=a_.distanceTo(b_);r.scale.set(1,1,L);if(L>1e-4)r.quaternion.setFromUnitVectors(FWD,a_.sub(b_).divideScalar(L))}};
 /* v：現在多快（公尺／秒）。停下來就喘氣、搖尾巴 */const step=(dt,v)=>{t+=dt;const go=min(1,v/3);ph+=dt*(5+1.7*v);dogs.forEach((d,j)=>{const B=d.B,q=ph+j*.7;if(!B.body)return;const a=.95*go;B.FL.rotation.x=a*sin(q);B.FR.rotation.x=a*sin(q+.35);B.BL.rotation.x=-a*sin(q+.35+PI*.9);B.BR.rotation.x=-a*sin(q+.7+PI*.9);B.body.position.y=.3+.06*go*abs(sin(q+.4));B.body.rotation.x=.14*go*sin(q+.2);B.head.rotation.x=-.1*go*sin(q+.2)+(1-go)*(.05*sin(t*7+j)-.06);B.head.rotation.y=(1-go)*.22*sin(t*.9+j*2);B.tail.rotation.set(-.2,.35*go*sin(q*1.6+j)+(1-go)*.5*sin(t*11+j),0)});tie()};
 step(0,0);return {g,step}}
/* 山後面到月洞門的路。山外面照路面的高度，門口照地面 */
const FAR=[[-20.4,119,16],[-25.4,115,15.4],[-28.2,110,14.4],[-28.6,105,12.9],[-26.8,100,10.9],[-23.2,95.5,9],[-19,91,7.8],[-16.6,86,6.8],[-17,81,6.4]],NEAR=[[-19.2,75.5],[-22.0,70.8],[-23.9,67.4]];
function track(end){const g=X.zone.ground,P=[...FAR,...NEAR.map(p=>[...p,null]),[end[0]+.05,end[1]+1.6,null],[...end,null]],C=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p[0],p[2]??g(p[0],p[1]),p[1])),false,'centripetal'),N=260,Q=C.getSpacedPoints(N);
 /* 山外面照畫出來的那條路的高度，才不會浮起來 */const road=X.scene.getObjectByName('月洞門外・路'),ray=new T.Raycaster(),dn=new T.Vector3(0,-1,0);for(const q of Q){if(q.z<80){q.y=g(q.x,q.z);continue}if(road){ray.set(a_.set(q.x,q.y+3,q.z),dn);const h=ray.intersectObject(road,false)[0];if(h)q.y=h.point.y}}for(let k=0;k<4;k++)for(let i=1;i<N;i++)Q[i].y=(Q[i-1].y+2*Q[i].y+Q[i+1].y)/4;
 const L=C.getLength(),at=(s,o)=>{const u=max(0,min(1,s/L))*N,i=min(N-1,u|0);return o.lerpVectors(Q[i],Q[i+1],u-i)};return {L,at}}
/* 小雪：繞著鏡頭飄，不會用完 */
function snow(n=420){const p=new Float32Array(n*3),s=[];for(let i=0;i<n;i++){p[i*3]=(random()-.5)*22;p[i*3+1]=random()*9;p[i*3+2]=(random()-.5)*22;s.push([random()*7,.5+random()*.6])}const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d'),k=q.createRadialGradient(16,16,1,16,16,15);k.addColorStop(0,'#fff');k.addColorStop(.5,'#ffffffb0');k.addColorStop(1,'#fff0');q.fillStyle=k;q.fillRect(0,0,32,32);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(geo,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.10,transparent:true,opacity:0,depthWrite:false,fog:false}));m.frustumCulled=false;let t=0;
 return {m,step(dt){t+=dt;m.material.opacity=min(.9,t*.5);const c=X.camera.position;m.position.set(c.x,c.y-3.4,c.z+7);for(let i=0;i<n;i++){p[i*3]+=dt*.35*sin(t*.8+s[i][0]);p[i*3+1]-=dt*s[i][1];if(p[i*3+1]<0)p[i*3+1]+=9}geo.attributes.position.needsUpdate=true}}}
/* 雪橇後面揚起的雪 */
function puffs(){const c=document.createElement('canvas');c.width=c.height=48;const q=c.getContext('2d'),k=q.createRadialGradient(24,24,1,24,24,23);k.addColorStop(0,'#f4f8ffd0');k.addColorStop(1,'#f4f8ff00');q.fillStyle=k;q.fillRect(0,0,48,48);const map=new T.CanvasTexture(c),g=new T.Group(),L=[];for(let i=0;i<26;i++){const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,opacity:0,depthWrite:false}));m.visible=false;g.add(m);L.push({m,l:9,v:new T.Vector3()})}let n=0,acc=0;
 return {g,step(dt,p,yaw,v){acc+=dt*v*3.2;while(acc>1){acc--;const o=L[n++%L.length],sd=(random()<.5?-1:1)*(.3+random()*.12);o.l=0;o.m.visible=true;o.m.position.set(p.x+cos(yaw)*sd-sin(yaw)*.6,p.y+.06,p.z-sin(yaw)*sd-cos(yaw)*.6);o.v.set(cos(yaw)*sd*1.6-sin(yaw)*v*.12,.7+random()*.5,-sin(yaw)*sd*1.6-cos(yaw)*v*.12)}for(const o of L){if(!o.m.visible)continue;o.l+=dt*1.5;if(o.l>=1){o.m.visible=false;continue}o.v.y-=dt*1.3;o.m.position.addScaledVector(o.v,dt);o.m.scale.setScalar(.24+.62*o.l);o.m.material.opacity=.62*(1-o.l)}}}}
const bells=v=>{for(const i of [0,1])G.tone([1568,2093,1760,2349][(random()*4)|0],.22,'sine',.022*v,i*.07)},bark=()=>{for(const i of [0,.19]){G.tone(410,.07,'sawtooth',.045,i);G.tone(270,.10,'sawtooth',.045,i+.045)}};
/* 開回來。kid 小盞、end 停在哪裡、fast 測試用。apply(dt) 每一格呼叫；done＝停好了；off() 收掉 */
function ride(M,kid,end,fast){const R=rig(M),S=snow(),D=puffs(),W=track(end),p=new T.Vector3(),q=new T.Vector3(),all=new T.Group();all.add(R.g,S.m,D.g);X.scene.add(all);let s=0,v=9.5,ding=0,wait_=.7,yaw=PI,said=0;const u=kid.G.userData;u.sit=1;u.free=1;u.moving=false;
 const o={all,done:false,get left(){return W.L-1.9-s},p,get yaw(){return yaw},/* 路上前面 m 公尺的地方 */ahead:(m,v)=>W.at(s+m,v),off(){all.parent?.remove(all);all.traverse(m=>{if(m.isPoints||m.isSprite){m.geometry?.dispose?.();m.material.dispose()}});u.sit=u.free=u.wave=0;u.speak=0;kid.y=undefined;kid.G.rotation.x=0},
 step(dt){if(fast)dt*=6;wait_-=dt;const rem=max(0,W.L-s);v=wait_>0?0:min(9.5,sqrt(2*5.2*rem)+.12);if(rem<.03){v=0;if(!o.done){o.done=true;bark();u.wave=1.8;u.hop=0}}s=min(W.L,s+v*dt);
  /* 狗在前面，所以車頭朝著前面兩公尺 */W.at(s,p);W.at(s+2,q);if(s+2<W.L)yaw=atan2(q.x-p.x,q.z-p.z);const run=max(.3,hypot(q.x-p.x,q.z-p.z)),pit=s+2<W.L?-atan2(q.y-p.y,run):0;R.g.position.copy(p);R.g.rotation.set(0,yaw,0);R.g.rotateX(pit);R.step(dt,v);D.step(dt,p,yaw,v);S.step(dt);
  const jig=v>1?.018*sin(s*5.1):0;kid.x=p.x-sin(yaw)*.10;kid.z=p.z-cos(yaw)*.10;kid.y=p.y+.20+jig;kid.face=yaw;kid.G.position.set(kid.x,kid.y,kid.z);kid.G.rotation.y=yaw;
  ding-=dt;if(v>1&&ding<0){ding=.27;bells(max(.12,1-o.left/50))}if(!said&&o.left<20){said=1;bark();u.wave=2.2}}};
 o.step(0);return o}
return {load,ride}};
