/* 天后鎮自然博物館 — 12/21 主委「做一間可以放昆蟲 魚標本 化石的 博物館出來我看看」.
   A Japanese-era red-brick hall with white stone bands, a columned porch, a pediment and a small green dome, in the soft
   low-poly look of the new map's town. Inside: one bright hall — insect cases on the left wall, fish specimens on the
   right, a dinosaur skeleton and fossil pedestals at the back, benches and a reception desk by the door.
   Specimen pictures are the game's own (bugs/, fish/, dig/).
   MZMuseum.build(THREE, {base}) → { group, size:[w,d], door:[x,z] (local), setNight(k) } — front faces +z, floor at y 0. */
(function(){
"use strict";
function build(T,opt){
  opt=opt||{}; const base=opt.base||"./";
  const G=new T.Group(); G.name="天后鎮自然博物館";
  const W=18, D=14, H=6.2, P=.55; /* width, depth, wall height, plinth */
  const x0=-W/2, x1=W/2, z0=-D/2, z1=D/2;
  const mats={}, M=(c,o)=>{ const k=c+JSON.stringify(o||{}); if(!mats[k]){ mats[k]=new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.82,metalness:0},o||{})); mats[k].userData.noSnow=1; } return mats[k]; };
  const lit=(c,e,o)=>M(c,Object.assign({emissive:new T.Color(c),emissiveIntensity:e||.25},o||{})); /* indoor pieces carry a little light of their own */
  const box=(m,x,y,z,w,h,d,par)=>{ const o=new T.Mesh(new T.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; (par||G).add(o); return o; };
  const cyl=(m,x,y,z,r1,r2,h,n,par)=>{ const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n||16),m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; (par||G).add(o); return o; };
  const cvs=(w,h,f)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=4; return t; };
  const TL=new T.TextureLoader(), pic=(p)=>{ const t=TL.load(base+p); t.encoding=T.sRGBEncoding; t.anisotropy=4; return t; };
  const plane=(mat,x,y,z,w,h,ry,par)=>{ const o=new T.Mesh(new T.PlaneGeometry(w,h),mat); o.position.set(x,y,z); o.rotation.y=ry||0; (par||G).add(o); return o; };
  const label=(txt,sub,w,h,bg,fg)=>cvs(w,h,(x,W2,H2)=>{ x.fillStyle=bg||"#2f4a3e"; x.fillRect(0,0,W2,H2); x.strokeStyle="#d9b46a"; x.lineWidth=Math.max(4,H2*.05); x.strokeRect(x.lineWidth/2,x.lineWidth/2,W2-x.lineWidth,H2-x.lineWidth);
    x.fillStyle=fg||"#f3dca0"; x.textAlign="center"; x.textBaseline="middle"; x.font=`bold ${Math.round(H2*(sub?.46:.58))}px "Noto Serif TC","Noto Sans TC",serif`; x.fillText(txt,W2/2,sub?H2*.4:H2*.54);
    if(sub){ x.font=`${Math.round(H2*.2)}px "Noto Sans TC",sans-serif`; x.globalAlpha=.85; x.fillText(sub,W2/2,H2*.8); } });

  /* (12/21 14:19 主委「那怎麼會是紅磚風格?」 — the front is now an old-street (老街) house like the new map's town: cream plaster, teal trim,
     a 騎樓 arcade of six square columns with arches and red lanterns, two floors, a baroque gable (山頭) with the name, red tile roof, a vertical sign) */
  const WALL="#ffe8c2", WALL2="#f6dab0", TRIM="#347472", TRIM2="#2a5d5c", ROOF="#a84430", ACC="#b94840", STONE="#f8eddb", STONE2="#e6dcc8", GOLD="#d9b46a", WOOD="#8a5a36", FLOOR="#c39364", TILE="#d9cdb6";
  const A=2.6, zf=z1-A, H2=6.3; /* arcade depth; the inner front wall; two floors */
  const glassM=new T.MeshStandardMaterial({color:new T.Color("#fff0cf"),emissive:new T.Color("#ffd48a"),emissiveIntensity:.35,roughness:.25,metalness:.1}); glassM.userData.noSnow=1;
  const lampM=new T.MeshStandardMaterial({color:new T.Color("#fff2d0"),emissive:new T.Color("#ffd28a"),emissiveIntensity:1.1}); lampM.userData.noSnow=1;
  const lanM=new T.MeshStandardMaterial({color:new T.Color("#c3261b"),emissive:new T.Color("#ff3b10"),emissiveIntensity:.25,roughness:.55}); lanM.userData.noSnow=1;
  const T0=.3;
  /* ground: the plinth and the arcade's tiled floor, one low step at the front */
  box(M(STONE2),0,P/2,(z0+zf)/2,W+.2,P,zf-z0+.2); box(M(TILE),0,P/2,(zf+z1)/2+.1,W+.2,P,A+.2); box(M(STONE2),0,P/4,z1+.45,W-1,P/2,.5);
  /* back and side walls (two floors), the upper front wall over the arcade */
  box(M(WALL),0,P+H2/2,z0,W,H2,T0); box(M(WALL),x0,P+H2/2,0,T0,H2,D); box(M(WALL),x1,P+H2/2,0,T0,H2,D);
  const UF=3.2; /* the arcade's height */
  box(M(WALL),0,P+(UF+H2)/2,z1-.15,W,H2-UF,T0);
  /* inner front wall under the arcade: a door in the middle, two wide shop windows that look into the hall */
  const OP=[[0,2.4,0,3.0],[-4.6,3.4,.7,2.7],[4.6,3.4,.7,2.7]]; { const segs=[]; let cur=x0; for(const o of OP.slice().sort((p,q)=>p[0]-q[0])){ segs.push([cur,o[0]-o[1]/2]); cur=o[0]+o[1]/2; } segs.push([cur,x1]);
    for(const [a2,b2] of segs) if(b2-a2>.01) box(M(WALL2),(a2+b2)/2,P+UF/2,zf,b2-a2,UF,T0);
    for(const o of OP){ if(o[2]>0) box(M(WALL2),o[0],P+o[2]/2,zf,o[1],o[2],T0); box(M(WALL2),o[0],P+(o[3]+UF)/2,zf,o[1],UF-o[3],T0);
      for(const s of [-1,1]) box(M(TRIM),o[0]+s*(o[1]/2+.05),P+(o[2]+o[3])/2,zf+.17,.1,o[3]-o[2]+.1,.06); box(M(TRIM),o[0],P+o[3]+.05,zf+.17,o[1]+.2,.1,.06); if(o[2]>0) box(M(TRIM),o[0],P+o[2]-.05,zf+.17,o[1]+.2,.1,.08);
      if(o[2]>0){ const gl=box(new T.MeshStandardMaterial({color:new T.Color("#dff1ff"),transparent:true,opacity:.2,roughness:.05,depthWrite:false}),o[0],P+(o[2]+o[3])/2,zf+.02,o[1],o[3]-o[2],.03); gl.castShadow=false; box(M(TRIM),o[0],P+(o[2]+o[3])/2,zf+.05,.05,o[3]-o[2],.04); } } }
  for(const s of [-1,1]){ const d=box(M(WOOD),s*1.55,P+1.5,zf+.55,.1,3.0,1.1); d.rotation.y=s*.25; } /* the doors stand open */
  plane(new T.MeshBasicMaterial({map:label("天后鎮自然博物館","",768,110,"#2f4a3e","#f3dca0"),toneMapped:false}),0,P+3.45-.27,zf+.18,3.2,.46,0);
  /* the arcade: six square columns, arches between them, a teal band and red lanterns */
  const CX=[-8.7,-5.22,-1.74,1.74,5.22,8.7];
  for(const x of CX){ box(M(STONE),x,P+UF/2,z1-.28,.5,UF,.5); box(M(TRIM),x,P+.18,z1-.28,.62,.36,.62); box(M(TRIM),x,P+UF-.12,z1-.28,.62,.2,.62); }
  for(let i=0;i<CX.length-1;i++){ const cx=(CX[i]+CX[i+1])/2, w=CX[i+1]-CX[i]-.5, r=w/2; const sh=new T.Shape(); sh.moveTo(-r-.01,0); sh.lineTo(r+.01,0); sh.lineTo(r+.01,.7); sh.lineTo(r,.7); sh.absarc(0,.0,r,0,Math.PI,false); sh.lineTo(-r,.7); sh.lineTo(-r-.01,.7); sh.lineTo(-r-.01,0);
    /* (a flat band over each bay with a round arch cut into its underside) */ const band=new T.Shape(); band.moveTo(-r,0); band.lineTo(r,0); band.lineTo(r,.75); band.lineTo(-r,.75); band.lineTo(-r,0); const hole=new T.Path(); hole.absarc(0,-r*.55,r*1.02,0,Math.PI,false); band.holes.push(hole);
    const eg=new T.ExtrudeGeometry(band,{depth:.32,bevelEnabled:false,curveSegments:16}); const em=new T.Mesh(eg,M(STONE)); em.position.set(cx,P+UF-.75,z1-.44); em.castShadow=true; G.add(em);
    cyl(M("#3a2a20"),cx,P+UF-.55,z1-.75,.01,.01,.4,4); const ln=new T.Mesh(new T.SphereGeometry(.26,14,10),lanM); ln.scale.y=1.25; ln.position.set(cx,P+UF-1.0,z1-.75); G.add(ln); for(const dy of [.32,-.32]) cyl(M(GOLD,{metalness:.5,roughness:.4}),cx,P+UF-1.0+dy,z1-.75,.12,.12,.06,10); }
  box(M(TRIM),0,P+UF+.12,z1+.02,W+.1,.24,.12); box(M(TRIM2),0,P+UF+.32,z1+.03,W+.1,.08,.1);
  /* upper floor: five tall windows with teal shutters and white frames, a little balcony rail under each */
  for(let i=0;i<5;i++){ const x=-7+i*3.5, y0=P+UF+.75, h=1.65, w=1.1; box(glassM,x,y0+h/2,z1+.01,w,h,.04); box(M(STONE),x,y0+h/2,z1+.03,w+.24,.12,.06).position.y=y0+h+.06; box(M(STONE),x,y0-.06,z1+.05,w+.3,.12,.14);
    for(const s of [-1,1]){ box(M(STONE),x+s*(w/2+.06),y0+h/2,z1+.03,.12,h+.12,.06); const sh=box(M(TRIM),x+s*(w/2+.42),y0+h/2,z1+.04,.55,h,.05); for(let k=0;k<5;k++) box(M(TRIM2),x+s*(w/2+.42),y0+.25+k*.3,z1+.075,.5,.04,.02); }
    box(M(STONE),x,y0+h/2,z1+.04,.05,h,.03); box(M(STONE),x,y0+h*.55,z1+.04,w,.05,.03);
    for(let k=0;k<6;k++) cyl(M(TRIM2),x-.6+k*.24,y0+.18,z1+.3,.02,.02,.4,4); box(M(TRIM2),x,y0+.4,z1+.3,1.45,.05,.05); box(M(STONE),x,y0-.02,z1+.2,1.5,.08,.45); }
  box(M(STONE),0,P+H2-.05,z1+.03,W+.12,.22,.14); box(M(TRIM),0,P+H2+.12,z1+.04,W+.12,.12,.12);
  /* the baroque gable (山頭): a parapet along the front with a tall curved middle piece carrying the name, smaller ones at the sides */
  const para=(cx,w,h,top)=>{ const s=new T.Shape(), r=w/2; s.moveTo(-r,0); s.lineTo(r,0); s.lineTo(r,h*.45); s.quadraticCurveTo(r*.72,h*.48,r*.62,h*.7); s.quadraticCurveTo(r*.35,h*.98,0,h); s.quadraticCurveTo(-r*.35,h*.98,-r*.62,h*.7); s.quadraticCurveTo(-r*.72,h*.48,-r,h*.45); s.lineTo(-r,0);
    const g=new T.ExtrudeGeometry(s,{depth:.28,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1,curveSegments:10}); const m=new T.Mesh(g,M(WALL)); m.position.set(cx,P+H2+.18,z1-.26); m.castShadow=true; G.add(m);
    const e=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false,curveSegments:10}); const t=new T.Mesh(e,M(TRIM)); t.scale.set(1.06,1.04,1); t.position.set(cx,P+H2+.16,z1-.3); G.add(t); return m; };
  box(M(WALL),0,P+H2+.55,z1-.12,W,.75,.28); for(let i=0;i<9;i++) box(M(STONE),-8+i*2,P+H2+.55,z1+.03,.5,.42,.04);
  para(0,7.2,2.6); for(const s of [-1,1]) para(s*6.2,3.4,1.5);
  plane(new T.MeshBasicMaterial({map:label("自 然 博 物 館","NATURAL HISTORY MUSEUM",768,200,"#2f4a3e","#f3dca0"),toneMapped:false}),0,P+H2+1.15,z1+.08,3.8,.98,0);
  { const em=cvs(256,256,(x,W2,H2b)=>{ x.fillStyle="#b94840"; x.beginPath(); x.arc(W2/2,H2b/2,W2/2-6,0,7); x.fill(); x.strokeStyle=GOLD; x.lineWidth=12; x.stroke(); x.font="130px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("🦋",W2/2,H2b/2+8); });
    plane(new T.MeshBasicMaterial({map:em,transparent:true,toneMapped:false}),0,P+H2+2.15,z1+.08,.62,.62,0); for(const s of [-1,1]) plane(new T.MeshBasicMaterial({map:em,transparent:true,toneMapped:false}),s*6.2,P+H2+.95,z1+.08,.5,.5,0); }
  /* red tile roof behind the parapet */
  { const rw=W+.5, rd=D-.2, rh=2.2; const g=new T.BufferGeometry(); const a=[-rw/2,0,-rd/2], b=[rw/2,0,-rd/2], c=[rw/2,0,rd/2], d=[-rw/2,0,rd/2], e=[-rw/2+rd/2,rh,0], f=[rw/2-rd/2,rh,0];
    const v=[...a,...b,...f, ...a,...f,...e, ...b,...c,...f, ...c,...d,...e, ...c,...e,...f, ...d,...a,...e]; g.setAttribute("position",new T.Float32BufferAttribute(v,3)); g.computeVertexNormals();
    const roofT=cvs(128,128,(x,W2,H2b)=>{ x.fillStyle=ROOF; x.fillRect(0,0,W2,H2b); for(let r=0;r<8;r++){ x.fillStyle="rgba(60,20,10,.25)"; x.fillRect(0,r*16+13,W2,3); for(let c=0;c<8;c++){ x.fillStyle="rgba(255,200,170,.07)"; x.fillRect(c*16+(r%2)*8,r*16,7,13); } } }); roofT.wrapS=roofT.wrapT=T.RepeatWrapping; roofT.repeat.set(6,6);
    const uv=[]; for(let i=0;i<v.length;i+=3) uv.push(v[i]/3,v[i+2]/3); g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    const ro=new T.Mesh(g,new T.MeshStandardMaterial({map:roofT,roughness:.8,side:T.DoubleSide})); ro.position.set(0,P+H2+.05,-.1); ro.castShadow=true; G.add(ro); }
  /* a vertical sign on the corner, like the town's shops */
  { const vs=cvs(128,512,(x,W2,H2b)=>{ x.fillStyle="#b94840"; x.fillRect(0,0,W2,H2b); x.strokeStyle=GOLD; x.lineWidth=10; x.strokeRect(5,5,W2-10,H2b-10); x.fillStyle="#fff1c8"; x.font="bold 92px 'Noto Serif TC',serif"; x.textAlign="center"; x.textBaseline="middle"; "博物館".split("").forEach((ch,i)=>x.fillText(ch,W2/2,90+i*150)); });
    const g=new T.Group(); g.position.set(x1+.5,P+4.6,z1-.2); G.add(g); box(M(TRIM2),0,0,0,.12,2.3,.62,g); for(const s of [-1,1]) plane(new T.MeshBasicMaterial({map:vs,toneMapped:false}),s*.065,0,0,.56,2.2,s*Math.PI/2,g); box(M("#3a3a3a"),-.35,.9,0,.6,.05,.05,g); box(M("#3a3a3a"),-.35,-.9,0,.6,.05,.05,g); }

  /* ---------- inside ---------- */
  const IN=new T.Group(); IN.name="博物館・展廳"; G.add(IN);
  const ix0=x0+T0/2, ix1=x1-T0/2, iz0=z0+T0/2, iz1=zf-T0/2, fy=P+.01;
  const floorT=cvs(256,256,(x,W2,H2)=>{ x.fillStyle=FLOOR; x.fillRect(0,0,W2,H2); for(let r=0;r<8;r++) for(let c=0;c<4;c++){ const v=((r*7+c*3)%5)/5; x.fillStyle=`rgba(90,50,20,${.05+v*.08})`; x.fillRect(c*64+(r%2)*32,r*32,62,30); } x.strokeStyle="rgba(80,45,20,.35)"; x.lineWidth=2; for(let r=0;r<=8;r++){ x.beginPath(); x.moveTo(0,r*32); x.lineTo(W2,r*32); x.stroke(); } });
  floorT.wrapS=floorT.wrapT=T.RepeatWrapping; floorT.repeat.set(6,5);
  const fl=new T.Mesh(new T.PlaneGeometry(ix1-ix0,iz1-iz0),new T.MeshStandardMaterial({map:floorT,roughness:.6,emissive:new T.Color("#5a3a20"),emissiveIntensity:.18})); fl.rotation.x=-Math.PI/2; fl.position.set(0,fy,0); fl.receiveShadow=true; IN.add(fl);
  const rug=new T.Mesh(new T.PlaneGeometry(2.4,9),lit("#7a2a24",.15)); rug.rotation.x=-Math.PI/2; rug.position.set(0,fy+.01,1); IN.add(rug);
  /* inner walls: cream plaster above a wood dado; a white ceiling with beams; brass pendant lamps */
  const plaster=lit("#f2e8d4",.22), dado=lit("#7a4e2e",.12);
  box(plaster,0,P+H/2,iz0+.02,ix1-ix0,H,.04,IN); box(dado,0,P+.6,iz0+.05,ix1-ix0,1.2,.06,IN);
  box(plaster,ix0+.02,P+H/2,0,.04,H,iz1-iz0,IN); box(dado,ix0+.05,P+.6,0,.06,1.2,iz1-iz0,IN);
  box(plaster,ix1-.02,P+H/2,0,.04,H,iz1-iz0,IN); box(dado,ix1-.05,P+.6,0,.06,1.2,iz1-iz0,IN);
  box(lit("#fbf6ec",.3),0,P+H-.02,0,ix1-ix0,.04,iz1-iz0,IN);
  for(let i=-3;i<=3;i++) box(lit("#e9dcc2",.2),i*2.5,P+H-.18,0,.22,.3,iz1-iz0,IN);
  const lampM2=new T.MeshStandardMaterial({color:new T.Color("#fff2d0"),emissive:new T.Color("#ffd28a"),emissiveIntensity:1.1}); lampM.userData.noSnow=1;
  for(const [x,z] of [[-5,-3],[0,-3],[5,-3],[-5,2.5],[0,2.5],[5,2.5]]){ cyl(M("#3a3a3a"),x,P+H-.9,z,.012,.012,1.6,4,IN); const sh=cyl(M(GOLD,{metalness:.6,roughness:.35}),x,P+H-1.75,z,.12,.42,.32,16,IN); const b=new T.Mesh(new T.SphereGeometry(.15,10,8),lampM); b.position.set(x,P+H-1.92,z); IN.add(b); }

  /* section signs */
  const sign=(t,sub,x,z,ry)=>plane(new T.MeshBasicMaterial({map:label(t,sub,512,160,"#2f4a3e","#f3dca0"),toneMapped:false}),x,P+H-1.05,z,2.6,.8,ry,IN);
  sign("昆蟲廳","INSECTS",ix0+.07,-1,Math.PI/2); sign("魚類標本","FISH",ix1-.07,-1,-Math.PI/2); sign("化石廳","FOSSILS",-5,iz0+.07,0);

  /* ---------- insects: three framed cases on the left wall, pinned specimens ---------- */
  const BUGS=opt.bugs||["swallowtail","moonmoth","rainbow","stag","golden","jewel","longhorn","mantis","cicada","goldcicada","dragonfly","firefly","ladybug","beetle","katydid","orchid","leafwing","purplecrow","lantern","stick","bumble","starbug","mazufly","snowmoth"];
  const caseFrame=M("#5b3a22"), back=lit("#f4ecd8",.35), glassC=new T.MeshStandardMaterial({color:new T.Color("#dff3ff"),transparent:true,opacity:.18,roughness:.05,metalness:.1,depthWrite:false});
  const bugMats=BUGS.map(id=>new T.MeshBasicMaterial({map:pic("bugs/"+id+".webp"),transparent:true,alphaTest:.05,toneMapped:false}));
  for(let c=0;c<3;c++){ const cz=-4.4+c*3.6, g=new T.Group(); g.position.set(ix0+.16,P+2.35,cz); g.rotation.y=Math.PI/2; IN.add(g);
    box(caseFrame,0,0,-.05,3.1,2.05,.16,g); box(back,0,0,.04,2.9,1.85,.02,g); box(glassC,0,0,.16,2.9,1.85,.02,g);
    for(let r=0;r<2;r++) for(let k=0;k<4;k++){ const i=c*8+r*4+k; if(!bugMats[i]) continue; const x=-1.08+k*.72, y=.45-r*.85; plane(bugMats[i],x,y,.07,.55,.55,0,g); const pin=new T.Mesh(new T.SphereGeometry(.018,6,4),M("#c0392b")); pin.position.set(x,y+.02,.1); g.add(pin);
      const tg=new T.Mesh(new T.PlaneGeometry(.34,.08),lit("#fffdf6",.3)); tg.position.set(x,y-.34,.06); g.add(tg); } }
  /* a long low table case of moths under glass in front */
  { const g=new T.Group(); g.position.set(ix0+1.5,P,-.6); IN.add(g); box(caseFrame,0,.45,0,1.1,.9,4.2,g); const tb=box(back,0,.92,0,.95,.03,4.0,g); const gl=box(glassC,0,1.15,0,.95,.03,4.0,g);
    for(let i=0;i<5;i++){ const m=bugMats[(i*5+3)%bugMats.length]; const p=plane(m,0,.945,-1.6+i*.8,.5,.5,0,g); p.rotation.x=-Math.PI/2; } }

  /* ---------- fish: tall blue-lit cases on the right wall, each fish on a little stand, labels ---------- */
  const FISH=opt.fish||["marlin","tuna","goldscale","oarfish","sunfish","koi","arowana","seabream","grouper","clownfish","pufferfish","puffer","ayu","masu","sturgeon","shark","mahi","angel"].filter((v,i,a)=>a.indexOf(v)===i&&v!=="pufferfish");
  const fishMats=FISH.map(id=>new T.MeshBasicMaterial({map:pic("fish/"+id+".webp"),transparent:true,alphaTest:.05,toneMapped:false}));
  const blue=new T.MeshStandardMaterial({color:new T.Color("#bfe3f2"),emissive:new T.Color("#7cc6e6"),emissiveIntensity:.55}); blue.userData.noSnow=1;
  for(let c=0;c<3;c++){ const cz=-4.4+c*3.6, g=new T.Group(); g.position.set(ix1-.3,P,cz); g.rotation.y=-Math.PI/2; IN.add(g);
    box(caseFrame,0,.35,0,3.1,.7,.7,g); box(caseFrame,0,4.1,0,3.1,.2,.7,g); for(const s of [-1,1]) box(caseFrame,s*1.5,2.2,0,.1,3.6,.7,g);
    box(blue,0,2.25,-.3,2.9,3.5,.04,g); box(glassC,0,2.25,.32,2.9,3.5,.02,g);
    for(const y of [1.55,2.85]) box(lit("#e8f4fa",.4),0,y-.42,0,2.9,.04,.6,g);
    for(let r=0;r<2;r++) for(let k=0;k<3;k++){ const i=c*6+r*3+k; if(!fishMats[i]) continue; const x=-.95+k*.95, y=1.55+r*1.3; cyl(M("#9a7a52"),x,y-.3,0,.025,.025,.2,6,g); box(M("#6a4a2e"),x,y-.4,0,.3,.04,.18,g); plane(fishMats[i],x,y,.02,.85,.85,0,g); } }
  /* the big one: a marlin over the door, on a board */
  { const g=new T.Group(); g.position.set(0,P+4.75,iz1-.02); g.rotation.y=Math.PI; IN.add(g); box(M("#6a4a2e"),0,0,.02,3.6,1.05,.06,g); plane(new T.MeshBasicMaterial({map:pic("fish/marlin.webp"),transparent:true,alphaTest:.05,toneMapped:false}),0,0,.07,3.3,1.3,0,g); }

  /* ---------- fossils: a dinosaur skeleton on a low stage, fossil pedestals with glass domes ---------- */
  const bone=lit("#efe3c4",.2), bone2=lit("#e2d2ac",.15);
  const st=box(M("#6e6458"),0,P+.15,-4.3,7.2,.3,3.4,IN); box(M(GOLD),0,P+.31,-2.62,7.2,.04,.06,IN);
  { const S=new T.Group(); S.position.set(0,P+.3,-4.3); IN.add(S);
    const spine=[]; for(let i=0;i<=26;i++){ const t=i/26; /* tail (−x) → hips → back → neck → head (+x) */ const x=-3.2+t*6.4; const y=t<.35?1.5+.9*Math.sin(t/.35*Math.PI/2)-.6*(1-t/.35):t<.72?2.45+.15*Math.sin((t-.35)/.37*Math.PI):2.45+(t-.72)/.28*1.5; spine.push([x,y]); }
    spine.forEach(([x,y],i)=>{ const v=new T.Mesh(new T.SphereGeometry(i<9?.05+i*.009:.13,8,6),bone); v.position.set(x,y,0); v.scale.set(1.25,1,1); S.add(v); });
    for(let i=10;i<19;i++){ const [x,y]=spine[i]; const rr=.5-.035*Math.abs(i-14); const rg=new T.TorusGeometry(rr,.03,5,16,Math.PI); rg.rotateZ(Math.PI); rg.rotateY(Math.PI/2); const r=new T.Mesh(rg,bone2); r.position.set(x,y,0); r.scale.set(1,1.5,1); S.add(r); } /* (ribs: hoops hanging under the back) */
    const [hx,hy]=spine[26]; const sk=box(bone,hx+.35,hy+.05,0,.85,.42,.42,S); const jw=box(bone2,hx+.38,hy-.22,0,.75,.12,.34,S); jw.rotation.z=-.12;
    for(let i=0;i<6;i++){ const th=new T.Mesh(new T.ConeGeometry(.025,.09,4),M("#fffaf0")); th.position.set(hx+.1+i*.11,hy-.14,.14); th.rotation.x=Math.PI; S.add(th); const th2=th.clone(); th2.position.z=-.14; S.add(th2); }
    const eye=new T.Mesh(new T.TorusGeometry(.08,.025,5,10),bone2); eye.position.set(hx+.25,hy+.12,.22); S.add(eye); const eye2=eye.clone(); eye2.position.z=-.22; S.add(eye2);
    const [px,py]=spine[9]; box(bone,px+.15,py-.2,0,.8,.35,.7,S);
    const limb=(a,b,r,m)=>{ const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]), L=v.length(); const o=cyl(m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r*.8,L,8,S); o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()); const j=new T.Mesh(new T.SphereGeometry(r*1.25,8,6),m); j.position.set(b[0],b[1],b[2]); S.add(j); };
    for(const s of [-1,1]){ const z=s*.3, hip=[px+.1,py-.2,z], knee=[px+.55,py*.5,z], ank=[px+.1,.35,z], toe=[px+.55,.04,z]; limb(hip,knee,.1,bone); limb(knee,ank,.075,bone); limb(ank,toe,.05,bone2);
      const [ax,ay]=spine[18]; const sh=[ax,ay-.35,s*.32], el=[ax+.25,ay-.75,s*.32], wr=[ax+.55,ay-.6,s*.3]; limb(sh,el,.045,bone2); limb(el,wr,.035,bone2); }
    for(const [x,z] of [[-1.5,0],[1.4,0]]){ cyl(M("#3a3a3a",{metalness:.5}),x,.9,z,.025,.025,1.8,6,S); } }
  /* pedestals */
  const FOS=opt.fossils||["ammo","trilo","tooth","amber","shark","leaf","bones","degg"];
  const domeM=new T.MeshStandardMaterial({color:new T.Color("#e8f6ff"),transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}); domeM.userData.noSnow=1;
  FOS.forEach((id,i)=>{ const a=(i/(FOS.length-1)-.5)*2.4, x=Math.sin(a)*5.2, z=-1.4+(1-Math.cos(a))*2.2; if(Math.abs(x)<1.2&&z<0) return;
    const g=new T.Group(); g.position.set(x,P,z); g.rotation.y=-a*.6; IN.add(g); cyl(M(STONE),0,.5,0,.32,.36,1.0,12,g); cyl(M(GOLD,{metalness:.5,roughness:.35}),0,1.02,0,.36,.36,.04,16,g);
    const sp=new T.Sprite(new T.SpriteMaterial({map:pic("dig/"+id+".webp"),toneMapped:false,transparent:true})); sp.scale.set(.48,.48,1); sp.position.set(0,1.3,0); g.add(sp);
    const dm=new T.Mesh(new T.SphereGeometry(.34,18,10,0,Math.PI*2,0,Math.PI/2),domeM); dm.position.y=1.04; dm.scale.y=1.35; g.add(dm);
    const tg=new T.Mesh(new T.PlaneGeometry(.42,.12),lit("#fffdf6",.35)); tg.position.set(0,.82,.37); tg.rotation.x=-.4; g.add(tg); });

  /* ---------- by the door: reception desk, benches, rope barriers, potted plants ---------- */
  box(M(WOOD),5.6,P+.55,zf-1.2,2.4,1.1,.7,IN); box(lit("#f2e8d4",.2),5.6,P+1.12,zf-1.2,2.5,.06,.8,IN);
  plane(new T.MeshBasicMaterial({map:label("服務台","",256,96,"#2f4a3e","#f3dca0"),toneMapped:false}),5.6,P+.7,zf-.84,1,.38,0,IN);
  for(const [x,z] of [[-2.6,.9],[2.6,.9]]){ box(M(WOOD),x,P+.42,z,2.0,.08,.5,IN); for(const s of [-1,1]) box(M("#3a3a3a"),x+s*.85,P+.2,z,.06,.4,.45,IN); }
  for(const x of [-2.9,-1.45,0,1.45,2.9]){ cyl(M(GOLD,{metalness:.6,roughness:.35}),x,P+.45,-2.35,.04,.05,.9,8,IN); }
  for(let i=0;i<4;i++){ const r=new T.Mesh(new T.TorusGeometry(.72,.025,4,12,Math.PI),lit("#a3221c",.2)); r.position.set(-2.175+i*1.45,P+.88,-2.35); r.rotation.z=Math.PI; IN.add(r); }
  for(const [x,z] of [[-8,zf-1],[8,zf-1],[-8,-5.8],[8,-5.8]]){ cyl(M("#d8c9a8"),x,P+.25,z,.28,.22,.5,12,IN); const lf=new T.Mesh(new T.IcosahedronGeometry(.48,0),lit("#4f8a4a",.12)); lf.position.set(x,P+.95,z); lf.scale.y=1.3; IN.add(lf); }

  /* ---------- outside: potted plants by the arcade columns ---------- */
  for(const x of [-6.95,6.95,-3.48,3.48]){ cyl(M("#c98a5a"),x,P+.25,z1-.6,.26,.2,.5,10); const lf=new T.Mesh(new T.IcosahedronGeometry(.4,0),M("#5f9a52")); lf.position.set(x,P+.8,z1-.6); lf.scale.y=1.25; G.add(lf); }

  const setNight=k=>{ glassM.emissiveIntensity=.35+1.1*k; lampM.emissiveIntensity=.6+1.2*k; lanM.emissiveIntensity=.25+1.4*k; };
  return {group:G, size:[W+.2,D+1], door:[0,zf+.6], floorY:P, setNight};
}
window.MZMuseum={build};
})();
