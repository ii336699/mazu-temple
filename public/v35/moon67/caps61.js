window.Caps61=(()=>{
 const names={antler:'櫻枝鹿角',owl:'夜梟羽帽',snail:'蝸牛菇菇',bow:'花結緞帶',wish:'星願巫帽',wing:'羽翼風鏡',dream:'午睡好夢',dragon:'祥龍獻瑞'};
 const fit={antler:[3.97,-.09,-.24],owl:[4.06,.115,0],snail:[3.48,.086,0],bow:[3.53,.122,0],wish:[3.7,.155,0],wing:[3.7,.108,.062],dream:[3.55,.08,0],dragon:[3.55,.075,0]};
 let source;
 const icons={};
 function icon(T,key){
   if(icons[key])return icons[key];
   const c=document.createElement('canvas');c.width=c.height=128;const a=c.getContext('2d');
   a.translate(64,64);
   if(key==='feather'){
     a.rotate(.56);
     for(const s of [-1,1]){
       a.fillStyle=s>0?'#ffe5b3':'#fffafa';a.beginPath();a.moveTo(0,47);
       a.quadraticCurveTo(s*48,6,5,-63);a.quadraticCurveTo(s*5,-22,0,47);a.fill();
       a.strokeStyle='#d6ac67';a.lineWidth=1.4;
       for(let i=0;i<5;i++){a.beginPath();a.moveTo(0,28-i*10);a.lineTo(s*(16-i),8-i*10);a.stroke()}
     }
     a.strokeStyle='#b78546';a.lineWidth=3;a.beginPath();a.moveTo(-6,60);a.quadraticCurveTo(5,-6,5,-57);a.stroke();
   }else{
     for(let i=0;i<5;i++){
       a.rotate(2*Math.PI/5);const v=a.createLinearGradient(0,0,0,-59);
       v.addColorStop(0,'#f03a7c');v.addColorStop(.55,'#ff9cb7');v.addColorStop(1,'#fff2ec');a.fillStyle=v;
       a.beginPath();a.moveTo(0,0);a.bezierCurveTo(-40,-26,-19,-73,0,-52);a.bezierCurveTo(19,-73,40,-26,0,0);a.fill();
       a.fillStyle='#fff5ad';a.beginPath();a.arc(0,-13,4,0,7);a.fill();
     }
     a.fillStyle='#ffda87';a.beginPath();a.arc(0,0,8,0,7);a.fill();
   }
   const m=new T.CanvasTexture(c);m.encoding=T.sRGBEncoding;return icons[key]=m;
 }
 function branches(T,g){
   const wood=new T.MeshStandardMaterial({color:0x602239,roughness:.64});
   const flower=new T.SpriteMaterial({map:icon(T,'flower'),transparent:true,depthWrite:false});
   /* (12/28 02:01 主委「我說發光是花自體發光 不是外面一圈發光」): no round halo behind the branches any more. Each blossom is drawn once more over itself, adding light,
      in exactly its own petal shape, and breathes (userData.pulse) */
   const mat=new T.SpriteMaterial({map:icon(T,'flower'),color:0xff5a96,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5});
   for(const s of [-1,1]){
     for(const path of [[[.235,.242,.076],[.342,.305,.079],[.451,.318,.085],[.565,.405,.038]],[[.358,.308,.079],[.386,.402,.07],[.445,.465,.034]],[[.429,.315,.081],[.492,.288,.106],[.53,.293,.11]]]){
       const line=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(s*x,y,z)));
       const branch=new T.Mesh(new T.TubeGeometry(line,9,.008,5,false),wood);g.add(branch);
       for(const t of [.54,1]){
         const fl=new T.Sprite(flower);fl.position.copy(line.getPoint(t));fl.position.z+=.018;
         fl.scale.setScalar((t===1?.082:.112)*(path.length===3?.82:1));fl.renderOrder=1;g.add(fl);
         const lit=new T.Sprite(mat);lit.position.copy(fl.position);lit.scale.copy(fl.scale);lit.renderOrder=2;g.add(lit);
       }
     }
   }
   g.userData.pulse=mat;
 }
 const saved={},ready=fetch('/v35/moon67/fit61.json',{cache:'no-store'}).then(r=>r.json()).then(v=>Object.assign(saved,v)).catch(()=>{});
 function defaults(k){
   const [scale,y,z]=fit[k];
   return {w:+(scale*[.196385,.230093,.232047,.23107,.233024,.229604,.233512,.226185][Object.keys(names).indexOf(k)]).toFixed(2),x:0,y,z,rx:k==="antler"?.71:0,ry:0,rz:0,xs:1,ys:1,zs:1,ex:0,ey:0,ez:0,es:1,hc:.6}
 }
 function apply(g,key,f){
   const b=g.base61;if(!b)return;
   const k=f.w/g.width61;
   b.position.set(f.x,f.y,f.z);b.scale.set(k*f.xs,k*f.ys,k*f.zs);b.rotation.set(f.rx,f.ry,f.rz);
   const fx=g.fx61;
   if(fx){
     fx.position.set(f.ex,f.ey,f.ez);fx.scale.setScalar(f.es);
   }
   g.settings61=f;
 }
 function make(T,key){
   const g=new T.Group();g.userData.noMerge=true;
   if(!source)source=new T.GLTFLoader().loadAsync('/v35/moon67/caps61.glb').then(o=>o.scene).catch(e=>{source=null;throw e});
   g.ready=Promise.all([source,ready]).then(([s])=>{
     const mesh=s.getObjectByName(key).clone();
     mesh.material=mesh.material.clone();mesh.material.metalness=.03;mesh.material.roughness=.6;
     mesh.material.emissiveMap=mesh.material.map;mesh.material.emissive.setScalar(.22);
     g.width61=new T.Box3().setFromObject(mesh).getSize(new T.Vector3()).x;
     g.base61=mesh;g.add(mesh);
     if(key==='antler'){
       mesh.material.emissive.setRGB(.43,.33,.19);
       const a=new T.Group(),b=g.fx61=new T.Group();branches(T,b);a.add(b);mesh.add(a);
       a.scale.setScalar(1/fit[key][0]);a.position.y=.136/fit[key][0];
       g.userData.pulse=b.userData.pulse;
     }
     apply(g,key,{...defaults(key),...saved[key]});
   });
   return g;
 }
/* ---- 櫻枝鹿角 floating pose (12/25 19:29 主委「我要的是一腳微微往後彎 不要那麼死板的浮空姿勢 念力漂浮 這個變成往前踢 有些裙子還會變成腳斷掉」)
   Before, only the bare leg under the clothes was bent; trousers, socks and boots are pieces of their own and stayed straight.
   Now every piece on the leg is bent together, point by point, at the knee and the ankle — for the wearer and for other
   players (whose whole body is one skinned piece). Cuts are added around the joints so a straight tube bends round. */
 const KY=-.14,KD=.045,AY=-.252,AD=.022,CUTS=[KY+KD,KY+KD/2,KY,KY-KD/2,KY-KD,AY+AD,AY,AY-AD];
 const s01=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
 // p: x,y,z of a point in the leg's own space; n: which way it faces. Turned about the ankle first, then about the knee.
 function flex(p,n,knee,ankle){
   for(const [y0,d,z0,a] of [[AY,AD,-.01,ankle],[KY,KD,-.012,knee]]){
     const w=a*s01((y0+d-p.y)/(2*d));if(!w)continue;const c=Math.cos(w),s=Math.sin(w),y=p.y-y0,z=p.z-z0;
     p.y=y0+y*c-z*s;p.z=z0+y*s+z*c;if(n){const ny=n.y;n.y=ny*c-n.z*s;n.z=ny*s+n.z*c}
   }
 }
 /* A bent copy of one geometry. legs: [{m:into leg space, knee, ankle, bone}] — bone picks the points of one leg out of a skinned body. */
 function bent(T,g,legs){
   const names=Object.keys(g.attributes),src=names.map(k=>g.attributes[k]),sz=src.map(a=>a.itemSize),V=src.map(a=>{const o=[];for(let i=0;i<a.count;i++){o.push(a.getX(i));if(a.itemSize>1)o.push(a.getY(i));if(a.itemSize>2)o.push(a.getZ(i));if(a.itemSize>3)o.push(a.getW(i))}return o});
   const iP=names.indexOf('position'),iN=names.indexOf('normal'),iB=names.indexOf('skinIndex');let n=src[iP].count,I=[];if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i));else for(let i=0;i<n;i++)I.push(i);
   const p=new T.Vector3(),q=new T.Vector3();
   for(const L of legs){
     const mine=i=>L.bone==null||V[iB][4*i]===L.bone,Y=[],yOf=i=>Y[i]===undefined?(Y[i]=p.fromArray(V[iP],3*i).applyMatrix4(L.m).y):Y[i];
     for(const cut of CUTS){
       const O=[],mid=new Map(),at=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;let r=mid.get(k);if(r!==undefined)return r;const t=(cut-yOf(a))/(yOf(b)-yOf(a));r=n++;V.forEach((v,j)=>{for(let c=0;c<sz[j];c++){const x=v[a*sz[j]+c];v.push(names[j]==='skinIndex'?x:x+(v[b*sz[j]+c]-x)*t)}});Y[r]=cut;mid.set(k,r);return r};
       for(let t=0;t<I.length;t+=3){
         const T3=[I[t],I[t+1],I[t+2]];if(!mine(T3[0])){O.push(...T3);continue}
         const S=T3.map(i=>{const d=yOf(i)-cut;return d>1e-5?1:d<-1e-5?-1:0});
         if(!(S.includes(1)&&S.includes(-1))){O.push(...T3);continue}
         const up=[],dn=[];for(let k=0;k<3;k++){const a=T3[k],b=T3[(k+1)%3],sa=S[k],sb=S[(k+1)%3];if(sa>=0)up.push(a);if(sa<=0)dn.push(a);if(sa*sb<0){const m=at(a,b);up.push(m);dn.push(m)}}
         for(const P of [up,dn])for(let k=1;k+1<P.length;k++)O.push(P[0],P[k],P[k+1]);
       }
       I=O;
     }
     const back=new T.Matrix4().copy(L.m).invert(),r=new T.Matrix3().setFromMatrix4(L.m),rb=new T.Matrix3().setFromMatrix4(back);
     for(let i=0;i<n;i++){if(!mine(i))continue;p.fromArray(V[iP],3*i).applyMatrix4(L.m);if(iN>=0)q.fromArray(V[iN],3*i).applyMatrix3(r);flex(p,iN>=0?q:null,L.knee,L.ankle);p.applyMatrix4(back).toArray(V[iP],3*i);if(iN>=0)q.applyMatrix3(rb).normalize().toArray(V[iN],3*i)}
   }
   const G=new T.BufferGeometry();names.forEach((k,j)=>{const flt=j===iP||j===iN,C=flt?Float32Array:src[j].array.constructor;G.setAttribute(k,new T.BufferAttribute(new C(V[j]),sz[j],!flt&&src[j].normalized))}); // (phones keep colours in 16 bits: same kind of numbers in the copy)
  
   G.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));G.computeBoundingSphere();if(g.boundingSphere)G.boundingSphere.radius=Math.max(G.boundingSphere.radius,g.boundingSphere.radius);G.userData.bend61=1;return G;
 }
 // 46 degrees: every one of the 76 outfits was checked with it, no foot comes out through a skirt, robe or cape (tools/test/antler.py)
 const KNEE=46*Math.PI/180;
 function unbend(av){if(!av.bend61)return;for(const [o,g0,g1] of av.bend61){if(o.geometry===g1)o.geometry=g0;g1.dispose()}av.bend61=null;av.bendKey61=''}
 function bend(T,av){
   const L=av.legs,skin=av.root.children.filter(o=>o.isSkinnedMesh&&o.userData.skinBake&&!o.userData.dead),key=L[0].id+':'+L[0].children.length+':'+skin.map(o=>o.id).join();
   if(av.bend61&&av.bendKey61===key)return;
   unbend(av);const J=[{knee:KNEE,ankle:.3},{knee:.1,ankle:.26}],list=[];
   L[0].rotation.x=HIP[0];L[1].rotation.x=HIP[1];if(av._silk)av._silk.pose();
   L.forEach((l,j)=>{l.updateMatrixWorld(true);const inv=new T.Matrix4().copy(l.matrixWorld).invert();l.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.geometry.attributes.position||o.geometry.morphAttributes.position)return;for(let q=o;q!==l;q=q.parent)if(!q.visible)return;list.push([o,o.geometry,bent(T,o.geometry,[{...J[j],m:new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)}])])})});
   for(const o of skin){const b=o.skeleton.bones,legs=L.map((l,j)=>({...J[j],bone:b.indexOf(l)})).filter(q=>q.bone>=0);for(const q of legs)q.m=new T.Matrix4().multiplyMatrices(o.skeleton.boneInverses[q.bone],o.bindMatrix);if(legs.length)list.push([o,o.geometry,bent(T,o.geometry,legs)])}
   for(const [o,,g1] of list)o.geometry=g1;av.bend61=list;av.bendKey61=key;
 }
 const HIP=[-.05,.05];
 function pose(T,av,on,t){
   if(!on&&!av.rise61)return;
   if(!av.legs?.[0])return;
   const dt=Math.max(0,Math.min(.1,t-(av.t61||t)));av.t61=t;
   if(!on){av.rise61=on;unbend(av);av.parts.position.y=0;av.parts.rotation.x=av.parts.rotation.z=0;av.lean61=0;return}
   av.rise61=on;bend(T,av);
   const s=Math.sin(t*1.85),q=Math.sin(t*1.85+.9),r=Math.sin(t*1.1);
   av.parts.position.y=.30+.034*s;
   // gliding along: the body leans into it a little; standing still: it drifts gently from side to side
   av.lean61=(av.lean61||0)+((av.walking?.12:0)-(av.lean61||0))*Math.min(1,dt*4);av.parts.rotation.x=av.lean61;av.parts.rotation.z=.022*r;
   av.hips.position.y=.30;av.legs[0].rotation.x=HIP[0]+.05*q;av.legs[1].rotation.x=HIP[1]+.04*s;
   // arms hang loose, a little away from the body (the one with an open umbrella keeps holding it)
   if(!av.hold&&!(av.bowT>=0)&&!(av.burnT>=0)&&!av.fuAnim&&!(av.danceT>0))av.arms.forEach((a,i)=>{if(av._umbH&&i===(av.umbArm||1))return;const d=i?1:-1;a.rotation.x=(i?.10:-.13)+.08*Math.sin(t*1.85+i*.7);a.rotation.z=d*(.15+.025*Math.sin(t*1.85+1.3+i*.4))});
 }
 // The petals lie in the world, but only their wearer moved them on: when that player went offline, walked out of the
 // part that is drawn or took the thing off, nobody did and they stayed for ever (12/25 21:19). Trails nobody has
 // touched for a moment now fade out by themselves and are cleared away.
 const live=new Set();let sweeper=0,swept=0;
 function drop(pool){for(const o of pool.items){pool.world.remove(o);o.material.dispose()}pool.items.length=0;pool.gone=true;live.delete(pool)}
 function age(pool,dt){
   const paper=pool.kind==='crane',bird=pool.kind==='owl';let left=0;
   for(const o of pool.items){
     o.age+=dt;const t=o.age/(paper?.91:1.32);
     o.visible=t<1;if(!o.visible)continue;left++;
     o.position.y-=dt*(paper?.13:bird?.54:.76);
     o.position.x+=dt*.21*Math.sin(5*t+o.seed);o.position.z+=dt*.16*Math.cos(4*t+o.seed);
     o.material.rotation=bird?.87*Math.sin(t*5+o.seed):o.seed+t*2;
     o.material.opacity=Math.min(1,9*t,2*(1-t));o.scale.setScalar((paper?.066:bird?.16:.102)*o.es*(1-.39*t));
   }
   return left;
 }
 function sweep(){
   const now=performance.now(),dt=Math.min(.5,(now-swept)/1000);swept=now;
   for(const pool of [...live])if(now-pool.seen>250&&!age(pool,dt))drop(pool);
   if(!live.size){clearInterval(sweeper);sweeper=0}
 }
 // A short world-space trail remains behind when the wearer turns.
 function trail(T,av,world,dt,kind,anchor,moving){
   const field=kind==='crane'?'paperTrail61':'hatTrail61';
   let pool=av[field];
   if(pool&&(pool.gone||!anchor||pool.kind!==kind||pool.world!==world)){
     if(!pool.gone)drop(pool);
     pool=av[field]=null;
   }
   if(!world||!anchor)return;
   if(!pool)pool=av[field]={world,kind,items:[],elapsed:0,next:0};
   pool.seen=performance.now();live.add(pool);if(!sweeper){swept=pool.seen;sweeper=setInterval(sweep,60)}
   const paper=kind==='crane',bird=kind==='owl';
   pool.elapsed-=dt;
   if(moving&&pool.elapsed<=0){
     pool.elapsed=paper?.16:bird?.23:.095;
     let o=pool.items[pool.next];
     if(!o){
       o=new T.Sprite(new T.SpriteMaterial({map:icon(T,bird?'feather':'flower'),transparent:true,depthWrite:false}));
       world.add(o);pool.items.push(o);
     }
     pool.next=(pool.next+1)%(paper?7:bird?7:15);
     o.age=0;o.seed=Math.random()*6.28;
     o.position.set(paper?0:(pool.next%2?1:-1)*(bird?.19:.41),paper?.02:bird?.27:.36,paper?-.16:-.17);
     const f=!paper&&av.accHead?.settings61;
     if(f)o.position.add(new T.Vector3(f.x+f.ex,f.y-defaults(kind).y+f.ey,f.z-defaults(kind).z+f.ez));
     o.es=f?f.es:1;anchor.localToWorld(o.position);world.worldToLocal(o.position);
   }
   age(pool,dt);
 }
 return {names,make,pose,unbend,bent,trail,defaults,apply,saved,ready};
})();
