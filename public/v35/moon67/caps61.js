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
   for(const s of [-1,1]){
     for(const path of [[[.235,.242,.076],[.342,.305,.079],[.451,.318,.085],[.565,.405,.038]],[[.358,.308,.079],[.386,.402,.07],[.445,.465,.034]],[[.429,.315,.081],[.492,.288,.106],[.53,.293,.11]]]){
       const line=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(s*x,y,z)));
       const branch=new T.Mesh(new T.TubeGeometry(line,9,.008,5,false),wood);g.add(branch);
       for(const t of [.54,1]){
         const fl=new T.Sprite(flower);fl.position.copy(line.getPoint(t));fl.position.z+=.018;
         fl.scale.setScalar((t===1?.082:.112)*(path.length===3?.82:1));g.add(fl);
       }
     }
   }
   const cv=document.createElement('canvas');cv.width=cv.height=64;const a=cv.getContext('2d'),v=a.createRadialGradient(32,32,1,32,32,32);v.addColorStop(0,'#ffe7a2');v.addColorStop(1,'#ffb34b00');a.fillStyle=v;a.fillRect(0,0,64,64);
   const mat=new T.SpriteMaterial({map:new T.CanvasTexture(cv),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.45});
   for(const s of [-1,1]){const glow=new T.Sprite(mat);glow.position.set(.43*s,.36,.066);glow.scale.setScalar(.41);g.add(glow)}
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
// Rotate the lower leg at the knee, including shoes and cuffs.
 function knee(T,l,on){
   if(on&&!l.hinge61){
     const shank=l.children.find(o=>o.isMesh&&(o.geometry.type.includes('Cylinder')||o.geometry.type==='BufferGeometry')&&o.position.y===0);
     if(!shank)return;
     const h=new T.Group(),holders=l.children.filter(o=>o.position.y<-.17);
     const lower=shank.clone(),cap=new T.Mesh(new T.SphereGeometry(.065,10,7),shank.material);
     lower.scale.y*=.5;h.position.y=-.14;h.add(lower,cap);l.add(h);l.hinge61={h,shank,holders};
   }
   if(!l.hinge61)return;
   const {h,shank,holders}=l.hinge61;
   h.visible=on;shank.scale.y=on?.5:1;
   for(const f of holders)if(f.parent!==(on?h:l)){(on?h:l).add(f);f.position.y+=on?.14:-.14}
   h.rotation.x=1.65;
 }
 // Does the outfit hang below the hips (skirt, dress, long coat)? A wide piece reaching under the hips says so; arms are too thin to count.
 function skirt61(T,av){
   if(!av.torso||!av.hips)return false;
   const hp=new T.Vector3(),ws=new T.Vector3(),b=new T.Box3(),sz=new T.Vector3();av.torso.updateMatrixWorld(true);av.hips.getWorldPosition(hp);av.hips.getWorldScale(ws);const k=ws.y||1;let hit=false;
   av.torso.traverse(o=>{if(hit||!o.isMesh||o.isSprite)return;b.setFromObject(o);if(b.isEmpty())return;b.getSize(sz);if(b.min.y<hp.y-.1*k&&Math.max(sz.x,sz.z)>.3*k)hit=true});
   return hit;
 }
 function pose(T,av,on,t){
   if(!on&&!av.rise61)return;
   if(!av.legs?.[0])return;
   const leg=av.legs[0];
   if(on!==av.rise61||on&&!leg.hinge61)knee(T,leg,on);
   av.rise61=on;
   if(!on){av.parts.position.y=0;return}
   av.parts.position.y=.30+.031*Math.sin(t*1.85);
   // (12/23 21:09 主委「裙子前面凸了一個圓柱體 戴鹿角頭飾跑出來的」: in a skirt, dress or long coat the knee lifted out through the front of it. There the knee stays under the hem.)
   const tc=av.torso&&av.torso.children,nk=tc?av.torso.id+':'+tc.length+':'+(tc[0]?tc[0].id:0)+':'+(tc.length?tc[tc.length-1].id:0):'';if(av.skirt61n!==nk){av.skirt61n=nk;av.skirt61=skirt61(T,av)}
   av.hips.position.y=.30;leg.rotation.x=(av.skirt61?-.26:-1.12)+.08*Math.sin(t*1.85);
   if(leg.hinge61)leg.hinge61.h.rotation.x=av.skirt61?.62:1.65;
   av.legs[1].rotation.x=(av.skirt61?.1:.19)+.07*Math.sin(t*1.85+.4);
   if(!av.hold)av.arms.forEach((a,i)=>a.rotation.x=-.13+.11*Math.sin(t*1.85+i));
 }
 // A short world-space trail remains behind when the wearer turns.
 function trail(T,av,world,dt,kind,anchor,moving){
   const field=kind==='crane'?'paperTrail61':'hatTrail61';
   let pool=av[field];
   if(pool&&(!anchor||pool.kind!==kind||pool.world!==world)){
     for(const o of pool.items){pool.world.remove(o);o.material.dispose()}
     pool=av[field]=null;
   }
   if(!world||!anchor)return;
   if(!pool)pool=av[field]={world,kind,items:[],elapsed:0,next:0};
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
   for(const o of pool.items){
     o.age+=dt;const t=o.age/(paper?.91:1.32);
     o.visible=t<1;if(!o.visible)continue;
     o.position.y-=dt*(paper?.13:bird?.54:.76);
     o.position.x+=dt*.21*Math.sin(5*t+o.seed);o.position.z+=dt*.16*Math.cos(4*t+o.seed);
     o.material.rotation=bird?.87*Math.sin(t*5+o.seed):o.seed+t*2;
     o.material.opacity=Math.min(1,9*t,2*(1-t));o.scale.setScalar((paper?.066:bird?.16:.102)*o.es*(1-.39*t));
   }
 }
 return {names,make,pose,trail,defaults,apply,saved,ready};
})();
