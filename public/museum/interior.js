/* 天后鎮自然博物館・館內 — its own map, entered through the museum's door in town (12/21 16:34 主委「我想要他是獨立地圖 門口進去才會進到獨立地圖的博物館
   裡面格局你參考一下動物森友會」). The layout follows the idea of a big island museum: a round-feeling entrance hall with the curator's desk in the
   middle and three wings opening off it — the aquarium to the left (dark blue, wall tanks, a big round tank in the middle, a tunnel with fish over
   your head), the insect greenhouse to the right (glass roof, garden beds, trees, a pond, butterflies in the air, terrariums), and the fossil halls
   straight ahead (two rooms of skeletons on low stages, fossils under glass). Everything is drawn in this code; the specimens are the game's own
   pictures (bugs/, fish/, dig/). Local coordinates: the entrance door is at (0, 8), north is −z.
   MZMuseumIn.build(THREE,{base}) → { sc, ground(x,z), walkable(x,z), update(t,dt,cam), spawn:[x,z], exit:[x,z,r], spots:{curator:[x,z,ry]} } */
(function(){
"use strict";
function build(T,opt){
  opt=opt||{}; const base=opt.base||"./", OWN=!!opt.own; /* own：每個人一間自己的館，捐了才會出現（12/24 主委「每人一間 不共用」） */
  const sc=new T.Scene(); sc.name="博物館・館內"; sc.background=new T.Color("#1c1a24");
  const mats={}, M=(c,o)=>{ const k=c+JSON.stringify(o||{}); if(!mats[k]) mats[k]=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.8},o||{})); return mats[k]; };
  const E=(c,e,o)=>M(c,Object.assign({emissive:new T.Color(c),emissiveIntensity:e},o||{}));
  const add=(o,p)=>{ (p||sc).add(o); return o; };
  const box=(m,x,y,z,w,h,d,p)=>{ const o=new T.Mesh(new T.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; return add(o,p); };
  const cyl=(m,x,y,z,r1,r2,h,n,p)=>{ const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n||18),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; return add(o,p); };
  const cvs=(w,h,f)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=4; return t; };
  const TL=new T.TextureLoader(), PIC={}, pic=p=>{ if(!PIC[p]){ const t=TL.load(base+p); t.encoding=T.sRGBEncoding; t.anisotropy=4; PIC[p]=t; } return PIC[p]; };
  const plane=(mat,x,y,z,w,h,ry,p)=>{ const o=new T.Mesh(new T.PlaneGeometry(w,h),mat); o.position.set(x,y,z); o.rotation.y=ry||0; return add(o,p); };
  const sign=(txt,sub,w,h,bg,fg)=>cvs(512,Math.round(512*h/w),(x,W,H)=>{ x.fillStyle=bg; x.fillRect(0,0,W,H); x.strokeStyle="#d9b46a"; x.lineWidth=8; x.strokeRect(4,4,W-8,H-8); x.fillStyle=fg; x.textAlign="center"; x.textBaseline="middle";
    x.font=`bold ${Math.round(H*(sub?.42:.55))}px "Noto Serif TC","Noto Sans TC",serif`; x.fillText(txt,W/2,sub?H*.42:H*.54); if(sub){ x.font=`${Math.round(H*.2)}px "Noto Sans TC",sans-serif`; x.globalAlpha=.8; x.fillText(sub,W/2,H*.8); } });
  const signM=(t,s,w,h,bg,fg)=>new T.MeshBasicMaterial({map:sign(t,s,w,h,bg||"#2f4a3e",fg||"#f3dca0"),toneMapped:false});
  const picM=p=>new T.MeshBasicMaterial({map:pic(p),transparent:true,alphaTest:.05,toneMapped:false,side:T.DoubleSide});
  const H=5.2; /* ceiling height */
  const wall=(m,x0,z0,x1,z1,h,gaps)=>{ /* a wall from (x0,z0) to (x1,z1) with door gaps [centre-along, width] */ const L=Math.hypot(x1-x0,z1-z0), ux=(x1-x0)/L, uz=(z1-z0)/L, ry=Math.atan2(-(z1-z0),x1-x0);
    let cur=0; const seg=(a,b,y0,y1)=>{ if(b-a<.01) return; const c=(a+b)/2; const o=box(m,x0+ux*c,(y0+y1)/2,z0+uz*c,b-a,y1-y0,.3); o.rotation.y=ry; };
    for(const [c,w,hh] of (gaps||[]).slice().sort((p,q)=>p[0]-q[0])){ seg(cur,c-w/2,0,h); seg(c-w/2,c+w/2,hh||3.4,h); cur=c+w/2; } seg(cur,L,0,h); };
  const floorTex=(a,b,n)=>{ const t=cvs(256,256,(x,W,Hh)=>{ const s=W/n; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ x.fillStyle=(i+j)%2?a:b; x.fillRect(i*s,j*s,s,s); } x.strokeStyle="rgba(0,0,0,.08)"; for(let i=0;i<=n;i++){ x.beginPath(); x.moveTo(i*s,0); x.lineTo(i*s,Hh); x.moveTo(0,i*s); x.lineTo(W,i*s); x.stroke(); } }); t.wrapS=t.wrapT=T.RepeatWrapping; return t; };
  const floor=(tex,rep,x0,z0,x1,z1,y,o)=>{ const t=tex.clone(); t.needsUpdate=true; t.repeat.set((x1-x0)/rep,(z1-z0)/rep); const f=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.MeshStandardMaterial(Object.assign({map:t,roughness:.55},o||{}))); f.rotation.x=-Math.PI/2; f.position.set((x0+x1)/2,y||0,(z0+z1)/2); f.receiveShadow=true; return add(f); };
  const ceil=(m,x0,z0,x1,z1)=>{ const c=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),m); c.rotation.x=Math.PI/2; c.position.set((x0+x1)/2,H,(z0+z1)/2); return add(c); };
  const UPD=[]; /* things that move: f(t,dt) */
  const SOLID=[]; /* obstacles for walking: ['r',x0,z0,x1,z1] or ['c',x,z,r] */
  const ROOMS=[]; /* walkable floor: [x0,z0,x1,z1] */
  const solidR=(x0,z0,x1,z1)=>SOLID.push(["r",Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1)]), solidC=(x,z,r)=>SOLID.push(["c",x,z,r]);

  /* ========== lights ========== */
  const hemi=new T.HemisphereLight(0xfff1dc,0x6a5a48,.8); sc.add(hemi);
  const sun=new T.DirectionalLight(0xfff4e0,.4); sun.position.set(12,30,18); sun.target.position.set(0,0,-8); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:90}); sun.shadow.bias=-.0004; sc.add(sun,sun.target);

  /* ========== the entrance hall (x −8…8, z −6…8) ========== */
  const CREAM="#f4ead6", CREAM2="#e9dcc2", WOOD="#8a5a36", DARK="#4a3426", GOLD="#d9b46a", GREEN="#2f4a3e";
  floor(floorTex("#efe4cf","#d8c8a8",4),2.4,-8,-6,8,8,0);
  { const rug=new T.Mesh(new T.CircleGeometry(3.4,40),new T.MeshStandardMaterial({map:cvs(512,512,(x,W,Hh)=>{ x.fillStyle="#7a2a24"; x.beginPath(); x.arc(W/2,Hh/2,W/2,0,7); x.fill(); x.strokeStyle=GOLD; x.lineWidth=14; x.beginPath(); x.arc(W/2,Hh/2,W/2-24,0,7); x.stroke(); x.lineWidth=5; x.beginPath(); x.arc(W/2,Hh/2,W/2-50,0,7); x.stroke(); x.font="200px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("🦋",W/2,Hh/2+10); }),roughness:.9})); rug.rotation.x=-Math.PI/2; rug.position.set(0,.01,2.2); add(rug); }
  const plaster=M(CREAM), dado=M("#7a4e2e");
  wall(plaster,-8,8,8,8,H,[[8,2.6,3.2]]); /* south, the way out */
  wall(plaster,-8,-6,8,-6,H,[[8,3.2,3.6]]); /* north → fossils */
  wall(plaster,-8,-6,-8,8,H,[[7,3.2,3.6]]); /* west → aquarium */
  wall(plaster,8,-6,8,8,H,[[7,3.2,3.6]]); /* east → greenhouse */
  for(const [x0,z0,x1,z1] of [[-8,8,8,8],[-8,-6,8,-6],[-8,-6,-8,8],[8,-6,8,8]]){ const L=Math.hypot(x1-x0,z1-z0); const o=box(dado,(x0+x1)/2,.55,(z0+z1)/2,x0===x1?.36:L,1.1,x0===x1?L:.36); o.material=dado; }
  ceil(E("#fbf6ec",.15),-8,-6,8,8);
  /* a ring of columns, a skylight dome with a brass chandelier */
  for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+Math.PI/8, x=Math.cos(a)*5.8, z=1+Math.sin(a)*4.6; if(Math.abs(x)<2&&z>4) continue; cyl(M(CREAM2),x,H/2,z,.28,.32,H,16); cyl(M(GOLD,{metalness:.5,roughness:.4}),x,.15,z,.42,.42,.3,16); cyl(M(GOLD,{metalness:.5,roughness:.4}),x,H-.15,z,.42,.36,.3,16); solidC(x,z,.45); }
  { const sky=new T.Mesh(new T.CircleGeometry(3.2,40),E("#fff6e0",.9)); sky.rotation.x=Math.PI/2; sky.position.set(0,H-.02,1); add(sky); const rim=new T.Mesh(new T.TorusGeometry(3.25,.12,8,48),M(GOLD,{metalness:.5,roughness:.35})); rim.rotation.x=Math.PI/2; rim.position.set(0,H-.06,1); add(rim);
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const b=new T.Mesh(new T.SphereGeometry(.16,10,8),E("#ffe3a6",1.2)); b.position.set(Math.cos(a)*1.1,H-1.4,1+Math.sin(a)*1.1); add(b); } cyl(M(GOLD,{metalness:.6,roughness:.3}),0,H-1.4,1,1.15,1.15,.06,32); cyl(M("#3a3a3a"),0,H-.7,1,.02,.02,1.4,6); }
  /* the curator's round desk in the middle */
  { const g=new T.Group(); g.position.set(0,0,-.6); sc.add(g); const ring=new T.Mesh(new T.CylinderGeometry(2.1,2.1,1.05,40,1,true,Math.PI*.15,Math.PI*1.7),M(WOOD)); ring.position.y=.52; ring.rotation.y=Math.PI*.5; g.add(ring);
    const top=new T.Mesh(new T.RingGeometry(1.7,2.3,40,1,Math.PI*.15,Math.PI*1.7),M(CREAM2)); top.rotation.x=-Math.PI/2; top.rotation.z=-Math.PI*.5; top.position.y=1.06; g.add(top);
    const bell=new T.Mesh(new T.SphereGeometry(.12,10,8,0,Math.PI*2,0,Math.PI/2),M(GOLD,{metalness:.7,roughness:.3})); bell.position.set(.6,1.07,1.9); g.add(bell);
    const bk=new T.Mesh(new T.BoxGeometry(.5,.12,.35),M("#a3322a")); bk.position.set(-.7,1.12,1.85); bk.rotation.y=.3; g.add(bk); solidC(0,-.6,2.35); }
  plane(signM("天后鎮自然博物館","NATURAL HISTORY MUSEUM",4,1.1),0,H-.85,7.83,4.2,1.15,Math.PI); /* (over the way out, seen as you turn round) */
  /* signs over the three ways */
  plane(signM("🐟 水族館","AQUARIUM",2.4,.75),-7.83,3.95,1,2.3,.72,Math.PI/2);
  plane(signM("🦋 昆蟲館","INSECTS",2.4,.75),7.83,3.95,1,2.3,.72,-Math.PI/2);
  plane(signM("🦖 化石館","FOSSILS",2.4,.75),0,3.95,-5.83,2.3,.72,0);
  for(const [x,z] of [[-6.8,6.9],[6.8,6.9],[-6.8,-4.9],[6.8,-4.9]]){ cyl(M("#c98a5a"),x,.3,z,.35,.27,.6,12); const lf=new T.Mesh(new T.IcosahedronGeometry(.6,1),M("#5f9a52")); lf.position.set(x,1.1,z); lf.scale.y=1.3; add(lf); solidC(x,z,.5); }
  for(const s of [-1,1]){ box(M(WOOD),s*4.6,.42,6.3,2.2,.1,.6); for(const t of [-1,1]) box(M("#3a3a3a"),s*4.6+t*.95,.2,6.3,.07,.4,.5); solidR(s*4.6-1.15,6,s*4.6+1.15,6.6); }
  ROOMS.push([-7.8,-5.8,7.8,7.8]);

  /* ========== the aquarium (west: x −30…−8, z −10…10) ========== */
  const AQ={x0:-30,x1:-8,z0:-10,z1:10};
  floor(floorTex("#22324a","#1d2b40",6),2,AQ.x0,AQ.z0,AQ.x1,AQ.z1,0,{roughness:.35,metalness:.1});
  const aqWall=M("#1b2a40"); wall(aqWall,AQ.x0,AQ.z0,AQ.x1,AQ.z0,H); wall(aqWall,AQ.x0,AQ.z1,AQ.x1,AQ.z1,H); wall(aqWall,AQ.x0,AQ.z0,AQ.x0,AQ.z1,H); wall(aqWall,AQ.x1,AQ.z0,AQ.x1,AQ.z1,H,[[11,3.2,3.6]]);
  ceil(E("#0f1a2c",.2),AQ.x0,AQ.z0,AQ.x1,AQ.z1);
  /* moving light on the floor, like light through water */
  { const ct=cvs(256,256,(x,W,Hh)=>{ x.fillStyle="#000"; x.fillRect(0,0,W,Hh); x.strokeStyle="rgba(120,200,255,.55)"; x.lineWidth=3; for(let i=0;i<40;i++){ x.beginPath(); const cx=Math.random()*W, cy=Math.random()*Hh, r=12+Math.random()*30; x.ellipse(cx,cy,r,r*.6,Math.random()*3,0,Math.PI*2); x.stroke(); } }); ct.wrapS=ct.wrapT=T.RepeatWrapping; ct.repeat.set(5,5);
    const cm=new T.MeshBasicMaterial({map:ct,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}); const c=new T.Mesh(new T.PlaneGeometry(AQ.x1-AQ.x0,AQ.z1-AQ.z0),cm); c.rotation.x=-Math.PI/2; c.position.set((AQ.x0+AQ.x1)/2,.02,0); add(c); UPD.push((t)=>{ ct.offset.set(Math.sin(t*.13)*.3,t*.02); }); }
  const tankGlass=new T.MeshStandardMaterial({color:new T.Color("#7fd2ff"),transparent:true,opacity:.18,roughness:.05,metalness:.1,depthWrite:false});
  const water=(w,h,d)=>new T.MeshStandardMaterial({color:new T.Color("#2c7fb8"),emissive:new T.Color("#1f6fb0"),emissiveIntensity:.9,transparent:true,opacity:.55,depthWrite:false});
  const FISHES=["tilapia","carp","koi","goldfish","ayu","masu","seabream","grouper","clownfish","angel","puffer","mahi","tuna","marlin","sunfish","oarfish","shark","goldscale","arowana","sturgeon","seahorse","octopus","squid","flounder","saury","sardine","mackerel","redbream","pomfret","milkfish","kingcrab","springkoi"];
  /* a fish that swims: a picture that turns to face the way it goes and flips to swim back */
  const swimmer=(id,path,size,speed,phase)=>{ const m=picM("fish/"+id+".webp"); const o=new T.Mesh(new T.PlaneGeometry(size,size),m); add(o); let lastX=0;
    UPD.push((t,dt,cam)=>{ const p=path(t*speed+phase); const q=path(t*speed+phase+.01); o.position.set(p[0],p[1],p[2]); const vx=q[0]-p[0], vz=q[2]-p[2];
      if(cam){ o.lookAt(cam.position.x,o.position.y,cam.position.z); const right=new T.Vector3(1,0,0).applyQuaternion(o.quaternion); const dir=vx*right.x+vz*right.z; o.scale.x=dir<0?1:-1; o.position.y+=Math.sin(t*2+phase)*.04; } }); return o; };
  /* wall tanks along the north and south walls */
  let fi=0; for(const side of [-1,1]){ for(let k=0;k<2;k++){ const cx=-19.5+k*6.6, cz=side*(10-.9), w=5.2, h=3, d=1.2; box(M("#0d1626"),cx,.45,cz,w+.3,.9,d+.3); box(M("#0d1626"),cx,3.95,cz,w+.3,.3,d+.3);
      box(water(),cx,2.2,cz,w,2.6,d); box(tankGlass,cx,2.2,cz-side*(d/2+.02),w,2.6,.04); const sand=box(M("#d8c08a"),cx,.98,cz,w,.16,d); solidR(cx-w/2-.2,cz-d/2-.2,cx+w/2+.2,cz+d/2+.2);
      for(let r=0;r<3;r++){ const kelp=cyl(E("#3f9a5a",.3),cx-1.8+r*1.6+Math.random()*.3,1.7,cz,.05,.08,1.4,6); UPD.push(t=>{ kelp.rotation.z=Math.sin(t*1.2+r+k)*.15; }); }
      if(!OWN) for(let n=0;n<3;n++){ const id=FISHES[fi++%FISHES.length], a=Math.random()*6.3, sp=.18+Math.random()*.15; swimmer(id,u=>[cx+Math.sin(u)*(w/2-.6),1.5+((n*.7+Math.sin(u*1.7))*.4+.6),cz-side*(d/2-.25)],.75,sp,a+n*2); } } }
  /* the big round tank in the middle */
  { const cx=-16.6, cz=0, R=3.1; cyl(M("#0d1626"),cx,.35,cz,R+.25,R+.3,.7,40); cyl(M("#0d1626"),cx,H-.25,cz,R+.25,R+.25,.5,40);
    const wtr=new T.Mesh(new T.CylinderGeometry(R,R,H-1.2,40,1,true),water()); wtr.position.set(cx,(H-1.2)/2+.7,cz); add(wtr); const wtr2=new T.Mesh(new T.CircleGeometry(R,40),water()); wtr2.rotation.x=-Math.PI/2; wtr2.position.set(cx,.71,cz); add(wtr2);
    const rock=new T.Mesh(new T.DodecahedronGeometry(1.1,0),M("#6b6a70")); rock.position.set(cx,1.2,cz); rock.scale.set(1,1.3,1); add(rock); const coral=cyl(E("#ff7f6a",.4),cx+.9,1.3,cz+.5,.08,.16,.9,6); const coral2=cyl(E("#ffb84d",.4),cx-.8,1.2,cz-.4,.07,.14,.7,6);
    if(!OWN) for(let n=0;n<9;n++){ const id=["shark","tuna","marlin","sunfish","oarfish","mahi","grouper","seabream","goldscale"][n], rr=1.6+(n%3)*.45, y=1.4+(n%4)*.75; swimmer(id,u=>[cx+Math.cos(u)*rr,y,cz+Math.sin(u)*rr],n<4?1.3:.9,.22+(n%3)*.05,n*.7); }
    solidC(cx,cz,R+.45); }
  /* the tunnel: a glass arch full of water overhead along the west end */
  { const x=-26.5, z0=-8.5, z1=8.5, R=2.6, L=z1-z0; const ag=new T.CylinderGeometry(R,R,L,32,1,true,0,Math.PI); ag.rotateX(Math.PI/2); ag.rotateZ(Math.PI/2); const arch=new T.Mesh(ag,water()); arch.position.set(x,.2,(z0+z1)/2); arch.material.side=T.DoubleSide; arch.material.opacity=.45; add(arch);
    const ag2=new T.CylinderGeometry(R+.25,R+.25,L,32,1,true,0,Math.PI); ag2.rotateX(Math.PI/2); ag2.rotateZ(Math.PI/2); const arch2=new T.Mesh(ag2,new T.MeshStandardMaterial({color:new T.Color("#2c7fb8"),emissive:new T.Color("#16507e"),emissiveIntensity:.8,side:T.BackSide})); arch2.position.copy(arch.position); add(arch2);
    if(!OWN) for(let n=0;n<10;n++){ const id=FISHES[(n*3+5)%FISHES.length], a=n/10*Math.PI; swimmer(id,u=>{ const zz=z0+((u%1+1)%1)*L; return [x+Math.cos(a)*(R+.12),.2+Math.sin(a)*(R+.12),zz]; },.8,.03+(n%3)*.012,n*.37); }
    plane(signM("海底隧道","OCEAN TUNNEL",2,.6),x,3.35,z1+.6,1.8,.55,Math.PI); }
  plane(signM("🐟 水族館","AQUARIUM",3.2,1),-8.2,3.95,3,2.6,.8,-Math.PI/2);
  ROOMS.push([AQ.x0+.4,AQ.z0+.4,AQ.x1-.1,AQ.z1-.4]);

  /* ========== the insect greenhouse (east: x 8…30, z −10…10) ========== */
  const GH={x0:8,x1:30,z0:-10,z1:10};
  floor(floorTex("#8fbf6a","#86b863",8),1.6,GH.x0,GH.z0,GH.x1,GH.z1,0,{roughness:.95});
  const glassW=new T.MeshStandardMaterial({color:new T.Color("#dff3ea"),transparent:true,opacity:.35,roughness:.1,depthWrite:false}); const frameM=M("#f2f2ee");
  wall(M("#e9e2cf"),GH.x0,GH.z0,GH.x1,GH.z0,1.2); wall(M("#e9e2cf"),GH.x0,GH.z1,GH.x1,GH.z1,1.2); wall(M("#e9e2cf"),GH.x1,GH.z0,GH.x1,GH.z1,1.2); wall(plaster,GH.x0,GH.z0,GH.x0,GH.z1,H,[[11,3.2,3.6]]);
  for(const [x0,z0,x1,z1] of [[GH.x0,GH.z0,GH.x1,GH.z0],[GH.x0,GH.z1,GH.x1,GH.z1],[GH.x1,GH.z0,GH.x1,GH.z1]]){ const L=Math.hypot(x1-x0,z1-z0); const g=box(glassW,(x0+x1)/2,1.2+(H-1.2)/2,(z0+z1)/2,x0===x1?.05:L,H-1.2,x0===x1?L:.05); g.castShadow=false; for(let k=0;k<=Math.round(L/2.2);k++){ const t=k/Math.round(L/2.2); box(frameM,x0+(x1-x0)*t,H/2+.6,z0+(z1-z0)*t,.12,H-1.2,.12); } }
  { /* a glass roof in a low pitch, white frames */ const rf=new T.Mesh(new T.PlaneGeometry(GH.x1-GH.x0,GH.z1-GH.z0),glassW); rf.rotation.x=Math.PI/2; rf.position.set((GH.x0+GH.x1)/2,H+.6,0); add(rf); for(let k=0;k<=10;k++) box(frameM,GH.x0+k*2.2,H+.6,0,.1,.1,GH.z1-GH.z0); for(let k=0;k<=8;k++) box(frameM,(GH.x0+GH.x1)/2,H+.6,GH.z0+k*2.5,GH.x1-GH.x0,.1,.1); }
  const ghSun=new T.PointLight(0xfff6d8,.25,30); ghSun.position.set(19,H+.2,0); sc.add(ghSun);
  /* a stone path in an S, beds of flowers, trees, a pond with stepping stones */
  for(let i=0;i<22;i++){ const t=i/21, x=GH.x0+1+t*(GH.x1-GH.x0-2), z=Math.sin(t*Math.PI*1.6)*3.2; const s=new T.Mesh(new T.CylinderGeometry(.5,.55,.06,10),M("#cfc6b2")); s.position.set(x,.03,z); add(s); }
  const tree=(x,z,s,leaf)=>{ cyl(M("#7a5232"),x,1.0*s,z,.16*s,.22*s,2*s,8); for(let k=0;k<4;k++){ const b=new T.Mesh(new T.IcosahedronGeometry((.9+k*.12)*s,1),M(leaf)); b.position.set(x+Math.sin(k*2)*.5*s,(2.1+k*.35)*s,z+Math.cos(k*2)*.5*s); b.castShadow=true; add(b); } solidC(x,z,.4*s); };
  tree(12.5,6.5,1.1,"#5d9a4e"); tree(27,-6.5,1.2,"#6aa85a"); tree(26.5,6.8,1,"#7fb062"); tree(11.8,-7,1,"#4f8d47"); tree(20,7.6,.9,"#89b86a");
  const bed=(x,z,w,d,cols)=>{ box(M("#8a6b4a"),x,.18,z,w,.36,d); box(M("#5a3e28"),x,.37,z,w-.15,.04,d-.15); for(let i=0;i<Math.round(w*d*2.4);i++){ const f=new T.Mesh(new T.IcosahedronGeometry(.11,0),M(cols[i%cols.length])); f.position.set(x+(Math.random()-.5)*(w-.4),.48+Math.random()*.12,z+(Math.random()-.5)*(d-.4)); add(f); const st=new T.Mesh(new T.CylinderGeometry(.012,.012,.25,4),M("#4f7d3e")); st.position.set(f.position.x,.4,f.position.z); add(st); } solidR(x-w/2,z-d/2,x+w/2,z+d/2); };
  bed(16,-5.2,4,1.6,["#e0607a","#f2c230","#ffffff"]); bed(22.5,4.6,3.6,1.6,["#b46ad8","#ff9ac0","#f2c230"]); bed(15.5,5.4,2.6,1.4,["#ff7a3a","#ffd23b"]);
  { const px=23.5, pz=-3.2; const pond=new T.Mesh(new T.CircleGeometry(2.4,32),new T.MeshStandardMaterial({color:new T.Color("#5aa7c8"),emissive:new T.Color("#2e6e90"),emissiveIntensity:.35,roughness:.15,metalness:.2})); pond.rotation.x=-Math.PI/2; pond.position.set(px,.04,pz); pond.scale.y=.7; add(pond);
    const rim=new T.Mesh(new T.TorusGeometry(2.4,.16,6,32),M("#9a958a")); rim.rotation.x=-Math.PI/2; rim.position.set(px,.06,pz); rim.scale.y=.7; add(rim); for(let k=0;k<3;k++){ const lp=new T.Mesh(new T.CircleGeometry(.35,12),M("#4f9a4a")); lp.rotation.x=-Math.PI/2; lp.position.set(px-1+k*.9,.06,pz+(k%2?.6:-.5)); add(lp); }
    SOLID.push(["e",px,pz,2.5,1.85]); }
  /* terrariums along the dividing wall, and specimen frames */
  const BUGS=["swallowtail","moonmoth","rainbow","stag","golden","jewel","longhorn","mantis","cicada","goldcicada","dragonfly","firefly","ladybug","beetle","katydid","orchid","leafwing","purplecrow","lantern","stick","bumble","starbug","mazufly","snowmoth","cricket","grasshopper","bee","ant","snail","hermit"];
  for(let k=0;k<4;k++){ const z=-7.2+k*4.8; if(Math.abs(z)<2.2) continue; const g=new T.Group(); g.position.set(GH.x0+.7,0,z); sc.add(g); box(M(WOOD),0,.5,0,.9,1,1.6,g); box(new T.MeshStandardMaterial({color:new T.Color("#e8fff4"),transparent:true,opacity:.22,roughness:.05,depthWrite:false}),0,1.5,0,.8,1,1.5,g); box(M("#6b8f4a"),0,1.05,0,.8,.1,1.5,g);
    if(!OWN){ const b=new T.Mesh(new T.PlaneGeometry(.5,.5),picM("bugs/"+BUGS[(k*5+2)%BUGS.length]+".webp")); b.position.set(.2,1.45,0); b.rotation.y=Math.PI/2; g.add(b); } solidR(GH.x0+.2,z-.9,GH.x0+1.25,z+.9); }
  /* butterflies, beetles on trunks — pictures that fly around, wings beating */
  const flier=(id,cx,cy,cz,r,sp,ph)=>{ const o=new T.Mesh(new T.PlaneGeometry(.55,.55),picM("bugs/"+id+".webp")); add(o); UPD.push((t,dt,cam)=>{ const u=t*sp+ph; o.position.set(cx+Math.cos(u)*r+Math.sin(u*2.3)*.4,cy+Math.sin(u*1.7)*.5,cz+Math.sin(u)*r*.7); if(cam){ o.lookAt(cam.position); } o.scale.y=.65+Math.abs(Math.sin(t*9+ph))*.35; o.scale.x=Math.cos(u)>0?1:-1; }); };
  (OWN?[]:["swallowtail","rainbow","moonmoth","leafwing","purplecrow","whitefly","yellowfly","bluefly","orchid","starbug","mazufly","dragonfly","damsel"]).forEach((id,i)=>flier(id,12+(i%5)*3.8,1.6+(i%3)*.6,-5+(i%4)*3.2,1.2+(i%3)*.5,.35+(i%4)*.08,i*1.3));
  if(!OWN) for(const [id,x,z] of [["stag",12.5,6.5],["golden",27,-6.5],["cicada",26.5,6.8],["longhorn",11.8,-7]]){ const o=plane(picM("bugs/"+id+".webp"),x,1.4,z+.25,.42,.42,0); o.rotation.y=Math.PI; }
  plane(signM("🦋 昆蟲館","INSECTS",3.2,1),8.2,3.95,-3,2.6,.8,Math.PI/2);
  ROOMS.push([GH.x0+.1,GH.z0+.4,GH.x1-.4,GH.z1-.4]);

  /* ========== the fossil halls (north: x −9…9, z −42…−6) ========== */
  const FO={x0:-8,x1:8,z0:-42,z1:-6};
  { const ft=cvs(256,256,(x,W,Hh)=>{ x.fillStyle="#9a6a44"; x.fillRect(0,0,W,Hh); for(let r=0;r<16;r++){ x.fillStyle=`rgba(60,30,10,${.05+((r*7)%5)*.03})`; x.fillRect(0,r*16,W,15); x.fillStyle="rgba(40,20,5,.35)"; x.fillRect(0,r*16+15,W,1); for(let c=0;c<4;c++) x.fillRect(((r*37+c*64)%W),r*16,1,16); } }); ft.wrapS=ft.wrapT=T.RepeatWrapping; floor(ft,3,FO.x0,FO.z0,FO.x1,FO.z1,0,{roughness:.6}); }
  const foWall=M("#efe3cc"); wall(foWall,FO.x0,FO.z0,FO.x0,FO.z1,H+1); wall(foWall,FO.x1,FO.z0,FO.x1,FO.z1,H+1); wall(foWall,FO.x0,FO.z0,FO.x1,FO.z0,H+1);
  wall(foWall,FO.x0,-24,FO.x1,-24,H+1,[[8,4,3.8]]); /* between the two rooms */
  ceil(E("#f6efe0",.12),FO.x0,FO.z0,FO.x1,FO.z1); { const c=ceil(E("#f6efe0",.12),FO.x0,FO.z0,FO.x1,FO.z1); c.position.y=H+1; }
  for(const z of [-9,-15,-21,-27,-33,-39]){ for(const s of [-1,1]){ const sp=new T.Mesh(new T.ConeGeometry(.22,.3,12,1,true),M("#2f2f2f",{side:T.DoubleSide})); sp.position.set(s*5.5,H+.7,z); add(sp); const g=new T.Mesh(new T.SphereGeometry(.1,8,6),E("#fff0c8",1.4)); g.position.set(s*5.5,H+.55,z); add(g); } }
  const spot=(x,z,tx,tz)=>{ const s=new T.SpotLight(0xfff2d6,.9,18,.55,.5,1.2); s.position.set(x,H+.6,z); s.target.position.set(tx,0,tz); sc.add(s,s.target); };
  spot(0,-10,0,-15); spot(0,-28,0,-33);
  const bone=E("#efe3c4",.12), bone2=E("#e2d2ac",.1);
  const limb=(P,a,b,r,m)=>{ const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]), L=v.length(); const o=new T.Mesh(new T.CylinderGeometry(r,r*.8,L,8),m); o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2); o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()); o.castShadow=true; P.add(o); const j=new T.Mesh(new T.SphereGeometry(r*1.25,8,6),m); j.position.set(b[0],b[1],b[2]); P.add(j); };
  const skeleton=(kind,x,z,ry,s)=>{ const S=new T.Group(); S.position.set(x,.32,z); S.rotation.y=ry; S.scale.setScalar(s); sc.add(S);
    const spineF= kind==="rex" ? (t=>[-3.2+t*6.4, t<.35?1.5+.9*Math.sin(t/.35*Math.PI/2)-.6*(1-t/.35):t<.72?2.45+.15*Math.sin((t-.35)/.37*Math.PI):2.45+(t-.72)/.28*1.5])
      : kind==="long" ? (t=>[-5+t*10, t<.4?.8+t/.4*1.8:t<.6?2.6+.2*Math.sin((t-.4)/.2*Math.PI):2.6+Math.pow((t-.6)/.4,1.2)*3.2])
      : (t=>[-2.4+t*4.8, t<.3?1.1+t/.3*.6:t<.75?1.7+.1*Math.sin((t-.3)/.45*Math.PI):1.7-(t-.75)/.25*.4]);
    const N=kind==="long"?34:26, sp=[]; for(let i=0;i<=N;i++) sp.push(spineF(i/N));
    sp.forEach(([px,py],i)=>{ const r=kind==="long"?(i<10?.05+i*.01:i>22?.09-(i-22)*.003:.15):i<9?.05+i*.009:.13; const v=new T.Mesh(new T.SphereGeometry(r,8,6),bone); v.position.set(px,py,0); v.scale.set(1.25,1,1); S.add(v); });
    const rib0=kind==="long"?10:kind==="tri"?9:10, rib1=kind==="long"?22:kind==="tri"?18:19; for(let i=rib0;i<rib1;i++){ const [px,py]=sp[i]; const rr=(kind==="long"?.75:kind==="tri"?.55:.5)-.035*Math.abs(i-(rib0+rib1)/2); const rg=new T.TorusGeometry(Math.max(.2,rr),.03,5,16,Math.PI); rg.rotateZ(Math.PI); rg.rotateY(Math.PI/2); const r=new T.Mesh(rg,bone2); r.position.set(px,py,0); r.scale.set(1,1.5,1); S.add(r); }
    const [hx,hy]=sp[N];
    if(kind==="rex"){ box(bone,hx+.35,hy+.05,0,.85,.42,.42,S); const jw=box(bone2,hx+.38,hy-.22,0,.75,.12,.34,S); jw.rotation.z=-.12; for(let i=0;i<6;i++) for(const zz of [-.14,.14]){ const th=new T.Mesh(new T.ConeGeometry(.025,.09,4),M("#fffaf0")); th.position.set(hx+.1+i*.11,hy-.14,zz); th.rotation.x=Math.PI; S.add(th); } }
    else if(kind==="long"){ const h=new T.Mesh(new T.SphereGeometry(.22,10,8),bone); h.position.set(hx+.2,hy,0); h.scale.set(1.6,.8,.8); S.add(h); }
    else { box(bone,hx+.45,hy,0,.9,.7,.8,S); const fr=new T.Mesh(new T.CircleGeometry(.75,18),bone2); fr.position.set(hx+.05,hy+.35,0); fr.rotation.y=Math.PI/2; S.add(fr); for(const zz of [-.22,.22]){ const hn=new T.Mesh(new T.ConeGeometry(.07,.7,8),bone); hn.position.set(hx+.6,hy+.45,zz); hn.rotation.z=-1.1; S.add(hn); } const nh=new T.Mesh(new T.ConeGeometry(.06,.3,8),bone); nh.position.set(hx+.85,hy+.15,0); nh.rotation.z=-1.3; S.add(nh); }
    const hipI=kind==="long"?13:kind==="tri"?8:9, shI=kind==="long"?21:kind==="tri"?18:18; const [px,py]=sp[hipI], [ax,ay]=sp[shI];
    for(const sd of [-1,1]){ const zz=sd*(kind==="long"?.55:.32); if(kind==="rex"){ limb(S,[px+.1,py-.2,zz],[px+.55,py*.5,zz],.1,bone); limb(S,[px+.55,py*.5,zz],[px+.1,.35,zz],.075,bone); limb(S,[px+.1,.35,zz],[px+.55,.04,zz],.05,bone2); limb(S,[ax,ay-.35,zz],[ax+.25,ay-.75,zz],.045,bone2); limb(S,[ax+.25,ay-.75,zz],[ax+.55,ay-.6,zz],.035,bone2); }
      else { const r=kind==="long"?.16:.11; limb(S,[px,py-.2,zz],[px+.1,py*.5,zz],r,bone); limb(S,[px+.1,py*.5,zz],[px,.05,zz],r*.8,bone); limb(S,[ax,ay-.2,zz],[ax-.05,ay*.5,zz],r*.9,bone); limb(S,[ax-.05,ay*.5,zz],[ax+.05,.05,zz],r*.75,bone); } }
    return S; };
  /* room A: the big one in the middle on a stage, fossils round the walls */
  { const st=box(M("#5c5248"),0,.16,-15,8.4,.32,5.2); box(M(GOLD,{metalness:.5,roughness:.35}),0,.33,-12.38,8.4,.04,.05); if(!OWN) skeleton("rex",0,-15,0,1.15); solidR(-4.4,-17.8,4.4,-12.1);
    if(!OWN) plane(signM("暴龍","TYRANNOSAURUS",2.2,.7),0,.9,-12.22,1.5,.48,0); }
  const FOS=["ammo","trilo","tooth","amber","shark","leaf","bones","degg"]; const domeM=new T.MeshStandardMaterial({color:new T.Color("#e8f6ff"),transparent:true,opacity:.22,roughness:.05,depthWrite:false});
  (OWN?[]:FOS).forEach((id,i)=>{ const s=i<4?-1:1, z=-8.6-(i%4)*3.6, x=s*6.9; cyl(M("#efe6d2"),x,.5,z,.38,.42,1,14); cyl(M(GOLD,{metalness:.5,roughness:.35}),x,1.02,z,.42,.42,.04,18);
    const sp=new T.Sprite(new T.SpriteMaterial({map:pic("dig/"+id+".webp"),transparent:true,toneMapped:false})); sp.scale.set(.55,.55,1); sp.position.set(x,1.32,z); add(sp); const dm=new T.Mesh(new T.SphereGeometry(.4,18,10,0,Math.PI*2,0,Math.PI/2),domeM); dm.position.set(x,1.04,z); dm.scale.y=1.35; add(dm); solidC(x,z,.6); });
  /* room B: the long-neck and the three-horn */
  { box(M("#5c5248"),-1.5,.16,-34,9.4,.32,8.6); box(M("#5c5248"),5.6,.16,-36.5,4.2,.32,4.2); if(!OWN){ skeleton("long",-1.5,-33.2,0,1); skeleton("tri",5.6,-36.5,-Math.PI/2,1); } solidR(-6.3,-38.4,3.3,-29.6); solidR(3.4,-38.7,7.8,-34.3);
    if(!OWN){ plane(signM("腕龍","BRACHIOSAURUS",2.2,.7),-1.5,.9,-29.6,1.5,.48,0); plane(signM("三角龍","TRICERATOPS",2.2,.7),5.6,.9,-34.25,1.5,.48,0); } }
  for(const z of [-27,-40]) for(const s of [-1,1]){ const p=plane(signM("化石","",1.2,1.6,"#e6d6b4","#5a4632"),s*7.83,2.4,z,1.1,1.5,-s*Math.PI/2); }
  plane(signM("🦖 化石館","FOSSILS",3.2,1),-3,3.95,-6.2,2.6,.8,Math.PI);
  ROOMS.push([FO.x0+.4,FO.z0+.4,FO.x1-.4,-24.3],[FO.x0+.4,-23.7,FO.x1-.4,FO.z1+.05]);
  /* the doorways between rooms */
  ROOMS.push([-8.6,-.5,-7.4,2.5],[7.4,-.5,8.6,2.5],[-1.5,-6.6,1.5,-5.4],[-1.9,-24.4,1.9,-23.6],[-1.2,7.4,1.2,8.6]);
  /* (the wall gaps were laid out by distance along each wall; their centres: west wall at z 1, east wall at z 1, north wall at x 0) */

  /* ========== 自己的館：捐了才會出現 ==========
     fill({f:[[id,名字,公分,捐了沒]],b:[…],g:[…],open}) — 沒捐的是黑色的影子，捐了就變成牠自己；魚會在缸裡游，會飛的蟲會飛。可以重複呼叫，只加新的。 */
  const MINE={on:new Set(),pic:{},n:{f:0,b:0,g:0},main:null}; const shade=(m,on)=>{ m.color.set(on?"#ffffff":"#06090f"); m.opacity=on?1:.55; m.needsUpdate=true; };
  const wallOf=(k,list,cols,cell,at,ry,dir)=>list.forEach((q,i)=>{ const key=k+":"+q[0]; let o=MINE.pic[key]; if(!o){ const m=picM(dir+q[0]+".webp"); m.alphaTest=.2; o=new T.Mesh(new T.PlaneGeometry(cell*.86,cell*.86),m); const c=i%cols, r=Math.floor(i/cols), u=(c-(cols-1)/2)*cell, v=-r*cell; o.position.set(at[0],at[1]+v,at[2]+(ry>0?-u:u)); o.rotation.y=ry; add(o); MINE.pic[key]=o; } shade(o.material,q[3]); });
  const back=(x,y,z,w,h,ry,t)=>{ const o=new T.Mesh(new T.PlaneGeometry(w,h),M("#efe4cb")); o.position.set(x,y,z); o.rotation.y=ry; add(o); const fr=box(M(WOOD),x+(ry>0?-.04:.04),y,z,.05,h+.24,w+.24); if(t) plane(signM(t,"",2.4,.5),x+(ry>0?.03:-.03),y+h/2+.36,z,1.9,.4,ry); return o; };
  let boards=0; const newSwim=(q,i)=>{ const id=q[0], big=(q[2]||30)>=100, size=Math.max(.45,Math.min(1.9,.42+(q[2]||20)/130)); if(big){ const rr=1.5+(i%4)*.38, y=1.4+(i%5)*.62; swimmer(id,u=>[-16.6+Math.cos(u)*rr,y,Math.sin(u)*rr],size,.2+(i%3)*.05,i*.7); }
    else if(i%5===4){ const a=(i*.37%1)*2.5+.3; swimmer(id,u=>[-26.5+Math.cos(a)*2.72,.2+Math.sin(a)*2.72,-8.5+((u%1+1)%1)*17],size,.03+(i%3)*.012,i*.37); }
    else { const side=i%2?1:-1, k=(i>>1)%2, cx=-19.5+k*6.6, cz=side*9.1, a=i*1.7; swimmer(id,u=>[cx+Math.sin(u)*2,1.35+(i%6)*.33+Math.sin(u*1.7)*.2,cz-side*.35],size,.16+(i%4)*.05,a); } };
  const FP=[]; for(let i=0;i<8;i++) for(const s of [-1,1]) FP.push([s*6.9,-7.7-i*2.05]); for(let i=0;i<3;i++) for(const s of [-1,1]) FP.push([s*6.9,-25.4-i*1.5]);
  const quiet=()=>sc.traverse(o=>{ const l=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; l.forEach(m=>{ if(m.userData) m.userData.noSnow=1; }); }); /* (室內不積雪) */
  const fill=D=>{ if(!OWN||!D) return; setTimeout(quiet,0); if(!boards){ boards=1; back(-8.2,2.05,6.35,4.9,2.9,-Math.PI/2,"魚　名冊"); back(-8.2,2.05,-6.2,4.9,2.9,-Math.PI/2,""); back(8.2,3.35,6.1,6.2,1.9,Math.PI/2,"昆蟲　名冊"); }
    const half=Math.ceil(D.f.length/2); wallOf("f",D.f.slice(0,half),Math.ceil(half/5),.5,[-8.24,3.02,6.35],-Math.PI/2,"fish/"); wallOf("f",D.f.slice(half),Math.ceil(half/5),.5,[-8.24,3.02,-6.2],-Math.PI/2,"fish/"); wallOf("b",D.b,Math.ceil(D.b.length/4),.44,[8.24,4.0,6.1],Math.PI/2,"bugs/");
    D.f.forEach((q,i)=>{ const k="f:"+q[0]; if(q[3]&&!MINE.on.has(k)){ MINE.on.add(k); newSwim(q,i); } });
    D.b.forEach((q,i)=>{ const k="b:"+q[0]; if(!q[3]||MINE.on.has(k)) return; MINE.on.add(k); if(q[4]) flier(q[0],12+(i%5)*3.8,1.6+(i%3)*.6,-5+(i%4)*3.2,1.2+(i%3)*.5,.35+(i%4)*.08,i*1.3); else { const T4=[[12.5,6.5],[27,-6.5],[26.5,6.8],[11.8,-7],[20,7.6]][i%5], a=i*2.1; const o=new T.Mesh(new T.PlaneGeometry(.42,.42),picM("bugs/"+q[0]+".webp")); o.position.set(T4[0]+Math.cos(a)*.34,.8+(i%6)*.24,T4[1]+Math.sin(a)*.34); add(o); UPD.push((t,dt,cam)=>{ if(cam) o.lookAt(cam.position.x,o.position.y,cam.position.z); }); } });
    let nf=0; D.g.forEach((q,i)=>{ if(q[3]) nf++; const p=FP[i]; if(!p) return; const [x,z]=p, k="g:"+q[0]; let o=MINE.pic[k]; if(!o){ cyl(M("#efe6d2"),x,.5,z,.34,.38,1,14); cyl(M(GOLD,{metalness:.5,roughness:.35}),x,1.02,z,.38,.38,.04,18); const m=new T.SpriteMaterial({map:pic(q[4]||("dig/"+q[0]+".webp")),transparent:true,toneMapped:false}); o=new T.Sprite(m); o.scale.set(.5,.5,1); o.position.set(x,1.3,z); add(o); const dm=new T.Mesh(new T.SphereGeometry(.36,18,10,0,Math.PI*2,0,Math.PI/2),domeM); dm.position.set(x,1.04,z); dm.scale.y=1.35; add(dm); solidC(x,z,.52); MINE.pic[k]=o; } shade(o.material,q[3]); });
    if(!MINE.main){ MINE.main=1; if(D.open){ plane(signM("擬龍魚的阿祖","寂寞曠野　借來的影子",3.4,.9),0,.9,-12.22,2.6,.62,0); if(T.GLTFLoader) new T.GLTFLoader().load(base+"three-maps/fossil.glb",g=>{ const o=g.scene; o.updateMatrixWorld(true); const b=new T.Box3().setFromObject(o), sz=b.getSize(new T.Vector3()), c=b.getCenter(new T.Vector3()), k=7.6/Math.max(sz.x,sz.z); const G=new T.Group(); o.position.sub(new T.Vector3(c.x,b.min.y,c.z)); G.add(o); G.scale.setScalar(k); if(sz.z>sz.x) G.rotation.y=Math.PI/2; G.position.set(0,.34,-15); G.traverse(m=>{ if(m.isMesh){ m.material.userData.noSnow=1; m.castShadow=true; m.receiveShadow=true; } }); add(G); },undefined,()=>{}); }
      else plane(signM("籌備中","還缺一件鎮館之寶",3.4,.9),0,.9,-12.22,2.6,.62,0); }
    const dino=(n,kind,nm,en,x,z,ry,s,sg)=>{ const k="d:"+kind; if(nf>=n&&!MINE.on.has(k)){ MINE.on.add(k); skeleton(kind,x,z,ry,s); plane(signM(nm,en,2.2,.7),sg[0],.9,sg[1],1.5,.48,0); } }; dino(6,"tri","三角龍","TRICERATOPS",5.6,-36.5,-Math.PI/2,1,[5.6,-34.25]); dino(14,"long","腕龍","BRACHIOSAURUS",-1.5,-33.2,0,1,[-1.5,-29.6]); };

  const inRect=(x,z,r)=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3];
  const walkable=(x,z)=>{ if(!ROOMS.some(r=>inRect(x,z,r))) return false; for(const s of SOLID){ if(s[0]==="r"){ if(x>s[1]-.2&&x<s[3]+.2&&z>s[2]-.2&&z<s[4]+.2) return false; } else if(s[0]==="c"){ if(Math.hypot(x-s[1],z-s[2])<s[3]+.15) return false; } else if(s[0]==="e"){ const dx=(x-s[1])/(s[3]+.2), dz=(z-s[2])/(s[4]+.2); if(dx*dx+dz*dz<1) return false; } } return true; };
  const ground=(x,z)=>0;
  quiet(); let T0=0; const update=(t,dt,cam)=>{ for(const f of UPD) f(t,dt,cam); };
  const inRoom=(x,z,m)=>ROOMS.some(r=>x>r[0]+m&&x<r[2]-m&&z>r[1]+m&&z<r[3]-m)||ROOMS.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]&&(r[2]-r[0]<3||r[3]-r[1]<3)); /* (the doorways count whole) */
  return {sc, ground, walkable, update, inRoom, H, fill, own:OWN, spawn:[0,6.4], exit:[0,8.2,1.1], spots:{curator:[0,-1.9,0]}, sun, hemi};
}
window.MZMuseumIn={build};
})();
