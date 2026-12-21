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
  const W=18, D=14, H=6.4, P=.55; /* width, depth, wall height, plinth */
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

  const BRICK="#b4553d", BRICK2="#9c4532", STONE="#efe6d2", STONE2="#ddd1b8", ROOF="#6d7b8a", DOME="#5e9e8e", GOLD="#d9b46a", WOOD="#8a5a36", FLOOR="#c39364";
  const brickT=cvs(256,256,(x,W2,H2)=>{ x.fillStyle=BRICK; x.fillRect(0,0,W2,H2); const bh=H2/16, bw=W2/4; for(let r=0;r<16;r++){ const off=(r%2)*bw/2; for(let c=-1;c<5;c++){ const v=(Math.sin(r*12.9+c*78.2)*43758.5)%1; x.fillStyle=`rgba(${v>0?255:0},${v>0?220:0},${v>0?200:0},${Math.abs(v)*.08})`; x.fillRect(c*bw+off+1,r*bh+1,bw-2,bh-2); } x.fillStyle="rgba(240,225,200,.55)"; x.fillRect(0,r*bh,W2,1.5); for(let c=-1;c<5;c++) x.fillRect(c*bw+off,r*bh,1.5,bh); } });
  brickT.wrapS=brickT.wrapT=T.RepeatWrapping; brickT.repeat.set(3,2);
  const brickM=new T.MeshStandardMaterial({map:brickT,roughness:.9}); brickM.userData.noSnow=1;

  /* ---------- plinth, steps ---------- */
  box(M(STONE2),0,P/2,0,W+.6,P,D+.6);
  box(M(STONE2),0,P/2,z1+1.3,7.2,P,2.6); /* the porch floor */
  for(let i=0;i<3;i++) box(M(STONE),0,P-(i+1)*P/3+P/6,z1+2.82+i*.42,5.8+i*.5,P/3,.42);

  /* ---------- walls with openings ---------- */
  const T0=.32; /* wall thickness */
  const wallX=(z,openings,face)=>{ /* a wall running along x at z, with openings [cx,w,y0,y1] */
    const segs=[]; let cur=x0; openings.slice().sort((a,b)=>a[0]-b[0]).forEach(o=>{ segs.push([cur,o[0]-o[1]/2]); cur=o[0]+o[1]/2; }); segs.push([cur,x1]);
    for(const [a,b] of segs) if(b-a>.01) box(brickM,(a+b)/2,P+H/2,z,b-a,H,T0);
    for(const o of openings){ box(brickM,o[0],P+o[2]/2,z,o[1],o[2],T0); box(brickM,o[0],P+(o[3]+H)/2,z,o[1],H-o[3],T0); }
  };
  const wallZ=(x,openings)=>{ const segs=[]; let cur=z0; openings.slice().sort((a,b)=>a[0]-b[0]).forEach(o=>{ segs.push([cur,o[0]-o[1]/2]); cur=o[0]+o[1]/2; }); segs.push([cur,z1]);
    for(const [a,b] of segs) if(b-a>.01) box(brickM,x,P+H/2,(a+b)/2,T0,H,b-a);
    for(const o of openings){ box(brickM,x,P+o[2]/2,o[0],T0,o[2],o[1]); box(brickM,x,P+(o[3]+H)/2,o[0],T0,H-o[3],o[1]); } };
  const WIN=[1.3,4.4]; /* window sill/top (above the floor) */
  const frontOpen=[[0,2.4,0,3.4],[-3.6,1.3,...WIN],[3.6,1.3,...WIN],[-6.8,1.3,...WIN],[6.8,1.3,...WIN]];
  wallX(z1,frontOpen); wallX(z0,[]);
  const sideOpen=[[-4,1.3,...WIN],[0,1.3,...WIN],[4,1.3,...WIN]];
  wallZ(x0,[]); wallZ(x1,[]); /* (side walls are solid inside: the cases hang on them; the windows are false ones outside) */

  /* white stone bands, corner quoins, cornice */
  for(const [y,h] of [[P+.12,.24],[P+H*.48,.2],[P+H-.1,.3]]){ box(M(STONE),0,y,z1+.04,W+.12,h,.12); box(M(STONE),0,y,z0-.04,W+.12,h,.12); box(M(STONE),x0-.04,y,0,.12,h,D+.12); box(M(STONE),x1+.04,y,0,.12,h,D+.12); }
  for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z1]]) for(let i=0;i<7;i++){ const w=i%2?.5:.75; box(M(STONE),x+(x<0?w/2-.1:-w/2+.1),P+.45+i*.85,z+(z<0?-.04:.04),w,.4,.12); box(M(STONE),x+(x<0?-.04:.04),P+.45+i*.85,z+(z<0?w/2-.1:-w/2+.1),.12,.4,w); }

  /* arched windows: stone surround, warm glass, keystone; the side ones are false windows (glass on the wall) */
  const glassM=new T.MeshStandardMaterial({color:new T.Color("#fff0cf"),emissive:new T.Color("#ffd48a"),emissiveIntensity:.25,roughness:.25,metalness:.1}); glassM.userData.noSnow=1;
  const archWin=(cx,cz,ry,depthOut,real)=>{ const g=new T.Group(); g.position.set(cx,P,cz); g.rotation.y=ry; G.add(g); const w=1.3, y0=WIN[0], y1=WIN[1], r=w/2;
    box(M(STONE),0,y0-.1,depthOut,w+.4,.2,.3,g); for(const s of [-1,1]) box(M(STONE),s*(w/2+.1),(y0+y1-r)/2,depthOut,.2,y1-r-y0,.22,g);
    const ar=new T.Mesh(new T.TorusGeometry(r+.1,.1,6,16,Math.PI),M(STONE)); ar.position.set(0,y1-r,depthOut); g.add(ar); box(M(STONE2),0,y1+.08,depthOut+.04,.22,.3,.2,g);
    const sh=new T.Shape(); sh.moveTo(-r,0); sh.lineTo(r,0); sh.lineTo(r,y1-r-y0); sh.absarc(0,y1-r-y0,r,0,Math.PI,false); sh.lineTo(-r,0);
    const gl=new T.Mesh(new T.ShapeGeometry(sh,12),glassM); gl.position.set(0,y0,real?0:depthOut-.06); g.add(gl); if(!real) gl.position.z=.17;
    const mull=M("#f5efe2"); box(mull,0,(y0+y1)/2-.1,(real?0:.17)+.02,.05,y1-y0-.2,.04,g); box(mull,0,y0+(y1-y0)*.55,(real?0:.17)+.02,w,.05,.04,g); return g; };
  for(const o of frontOpen.slice(1)) archWin(o[0],z1,0,.12,true);
  for(const o of sideOpen){ archWin(x0,o[0],-Math.PI/2,.12,false); archWin(x1,o[0],Math.PI/2,.12,false); }
  for(const x of [-6.8,-3.6,0,3.6,6.8]) archWin(x,z0,Math.PI,.12,false);

  /* the door: double wooden doors standing open, fanlight above */
  for(const s of [-1,1]){ const d=box(M(WOOD),s*1.6,P+1.7,z1-.45,.12,3.4,1.15); d.rotation.y=s*.15; }
  box(M(STONE),0,P+3.55,z1+.13,2.9,.3,.3); box(M(STONE),-1.32,P+1.7,z1+.13,.26,3.4,.3); box(M(STONE),1.32,P+1.7,z1+.13,.26,3.4,.3);

  /* ---------- porch: four columns, entablature, pediment, plaque ---------- */
  const PZ=z1+1.55;
  for(const x of [-2.55,-1.05,1.05,2.55]){ cyl(M(STONE2),x,P+.15,PZ,.36,.38,.3,12); cyl(M(STONE),x,P+.3+2.05,PZ,.24,.27,4.1,16); cyl(M(STONE2),x,P+4.5,PZ,.36,.28,.2,12); }
  box(M(STONE),0,P+4.75,PZ-.55,6.4,.5,2.6);
  box(M(STONE2),0,P+5.06,PZ-.55,6.6,.12,2.75);
  { const sh=new T.Shape(); sh.moveTo(-3.4,0); sh.lineTo(3.4,0); sh.lineTo(0,1.45); sh.lineTo(-3.4,0);
    const pg=new T.ExtrudeGeometry(sh,{depth:2.7,bevelEnabled:false}); const pd=new T.Mesh(pg,M(STONE)); pd.position.set(0,P+5.12,PZ-1.9); pd.castShadow=true; G.add(pd);
    const rf=new T.Shape(); rf.moveTo(-3.65,0); rf.lineTo(3.65,0); rf.lineTo(0,1.62); rf.lineTo(-3.65,0); const rg=new T.ExtrudeGeometry(rf,{depth:2.85,bevelEnabled:false}); const ro=new T.Mesh(rg,M(ROOF)); ro.position.set(0,P+5.2,PZ-1.97); ro.scale.y=.98; G.add(ro); }
  const plaqueT=label("天 后 鎮 自 然 博 物 館","",1024,92,"#2f4a3e","#f3dca0");
  plane(new T.MeshBasicMaterial({map:plaqueT,toneMapped:false}),0,P+4.75,PZ+.77,5.4,.46,0);
  { const em=cvs(256,256,(x,W2,H2)=>{ x.fillStyle="#2f4a3e"; x.beginPath(); x.arc(W2/2,H2/2,W2/2-6,0,7); x.fill(); x.strokeStyle=GOLD; x.lineWidth=10; x.stroke(); x.font="120px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("🦋",W2/2,H2/2+6); });
    plane(new T.MeshBasicMaterial({map:em,transparent:true,toneMapped:false}),0,P+5.62,PZ+.82,.85,.85,0); }

  /* ---------- roof: low hipped slate roof, a little green dome with a lantern over the entrance ---------- */
  { const rw=W+.9, rd=D+.9, rh=2.1; const g=new T.BufferGeometry(); const a=[-rw/2,0,-rd/2], b=[rw/2,0,-rd/2], c=[rw/2,0,rd/2], d=[-rw/2,0,rd/2], e=[-rw/2+rd/2,rh,0], f=[rw/2-rd/2,rh,0];
    const v=[...a,...b,...f, ...a,...f,...e, ...b,...c,...f, ...c,...d,...e, ...c,...e,...f, ...d,...a,...e]; g.setAttribute("position",new T.Float32BufferAttribute(v,3)); g.computeVertexNormals();
    const ro=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color(ROOF),roughness:.75,side:T.DoubleSide})); ro.position.y=P+H+.25; ro.castShadow=true; G.add(ro);
    box(M(STONE),0,P+H+.15,0,W+1,.2,D+1); }
  { const dz=z1-2.2, dy=P+H+1.2; cyl(M(STONE),0,dy+.2,dz,1.45,1.55,1.2,24); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; box(glassM,Math.cos(a)*1.5,dy+.25,dz+Math.sin(a)*1.5,.3,.6,.05).rotation.y=-a+Math.PI/2; }
    const dm=new T.Mesh(new T.SphereGeometry(1.5,24,12,0,Math.PI*2,0,Math.PI/2),M(DOME,{roughness:.45,metalness:.25})); dm.position.set(0,dy+.8,dz); dm.castShadow=true; G.add(dm);
    cyl(M(GOLD,{metalness:.6,roughness:.3}),0,dy+2.45,dz,.1,.16,.4,10); const ball=new T.Mesh(new T.SphereGeometry(.16,12,8),M(GOLD,{metalness:.6,roughness:.3})); ball.position.set(0,dy+2.75,dz); G.add(ball); }

  /* ---------- inside ---------- */
  const IN=new T.Group(); IN.name="博物館・展廳"; G.add(IN);
  const ix0=x0+T0/2, ix1=x1-T0/2, iz0=z0+T0/2, iz1=z1-T0/2, fy=P+.01;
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
  const lampM=new T.MeshStandardMaterial({color:new T.Color("#fff2d0"),emissive:new T.Color("#ffd28a"),emissiveIntensity:1.1}); lampM.userData.noSnow=1;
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
  { const g=new T.Group(); g.position.set(0,P+4.75,iz1-.08); g.rotation.y=Math.PI; IN.add(g); box(M("#6a4a2e"),0,0,.02,3.6,1.05,.06,g); plane(new T.MeshBasicMaterial({map:pic("fish/marlin.webp"),transparent:true,alphaTest:.05,toneMapped:false}),0,0,.07,3.3,1.3,0,g); }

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
  box(M(WOOD),5.6,P+.55,4.6,2.4,1.1,.7,IN); box(lit("#f2e8d4",.2),5.6,P+1.12,4.6,2.5,.06,.8,IN);
  plane(new T.MeshBasicMaterial({map:label("服務台","",256,96,"#2f4a3e","#f3dca0"),toneMapped:false}),5.6,P+.7,4.96,1,.38,0,IN);
  for(const [x,z] of [[-2.6,.9],[2.6,.9]]){ box(M(WOOD),x,P+.42,z,2.0,.08,.5,IN); for(const s of [-1,1]) box(M("#3a3a3a"),x+s*.85,P+.2,z,.06,.4,.45,IN); }
  for(const x of [-2.9,-1.45,0,1.45,2.9]){ cyl(M(GOLD,{metalness:.6,roughness:.35}),x,P+.45,-2.35,.04,.05,.9,8,IN); }
  for(let i=0;i<4;i++){ const r=new T.Mesh(new T.TorusGeometry(.72,.025,4,12,Math.PI),lit("#a3221c",.2)); r.position.set(-2.175+i*1.45,P+.88,-2.35); r.rotation.z=Math.PI; IN.add(r); }
  for(const [x,z] of [[-8,5.8],[8,5.8],[-8,-5.8],[8,-5.8]]){ cyl(M("#d8c9a8"),x,P+.25,z,.28,.22,.5,12,IN); const lf=new T.Mesh(new T.IcosahedronGeometry(.48,0),lit("#4f8a4a",.12)); lf.position.set(x,P+.95,z); lf.scale.y=1.3; IN.add(lf); }

  /* ---------- outside: lamps by the steps, flower beds, a little sign ---------- */
  for(const s of [-1,1]){ const x=s*3.7; cyl(M("#2f3a3a"),x,P+1.1,z1+2.6,.06,.08,2.2,8); const lb=new T.Mesh(new T.SphereGeometry(.22,12,8),lampM); lb.position.set(x,P+2.3,z1+2.6); G.add(lb);
    box(M(STONE2),s*6.6,P/2+.15,z1+1.2,4.2,.3,1.1); for(let i=0;i<6;i++){ const f=new T.Mesh(new T.IcosahedronGeometry(.22,0),M(["#e0607a","#f2c230","#ffffff","#b46ad8"][i%4])); f.position.set(s*6.6-1.6+i*.64,P+.48,z1+1.2+(i%2?.2:-.2)); G.add(f); } }

  const setNight=k=>{ glassM.emissiveIntensity=.25+1.1*k; lampM.emissiveIntensity=.6+1.2*k; };
  return {group:G, size:[W+.6,D+.6+3.2], door:[0,z1+1.2], floorY:P, setNight};
}
window.MZMuseum={build};
})();
