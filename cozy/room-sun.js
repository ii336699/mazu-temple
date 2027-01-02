// ROOMX • 小鎮午後 1.0. One transparent light atlas for the floor and three walls.
// Everything is in room units. Neither the world renderer nor a shared model is modified.
function parlourSetup(D,fill){
 const small=Q.phone||Q.lite||Q.low||Q.gl1;
 const w=Q.safe?192:small?256:512, floorH=Math.round(w*RD/RW), wallH=Math.round(w*RH/RW);
 const c=document.createElement('canvas'); c.width=w;c.height=floorH+wallH*3+16;
 const ctx=c.getContext('2d');
 if(!ctx)return;
 const map=new T.CanvasTexture(c);
 map.encoding=T.sRGBEncoding;map.generateMipmaps=false;map.minFilter=map.magFilter=T.LinearFilter;
 const verts=[],uv=[],faces=[],tiles=[];
 const X=RW*.5,Z=RD*.5;
 function tile(A,B,C,E,width,height){
  const id=tiles.length,n=id*4;
  const y=id?floorH+(id-1)*wallH+4*id:0,h=id?wallH:floorH;
  const top=1-(y+.5)/c.height,bot=1-(y+h-.5)/c.height;
  verts.push(...A,...B,...C,...E);faces.push(n,n+2,n+1,n,n+3,n+2);
  uv.push(0,top,1,top,1,bot,0,bot);
  tiles.push({width,height,y,h});
 }
 const e=.008,y=.017;
 tile([-X,y,-Z],[X,y,-Z],[X,y,Z],[-X,y,Z],RW,RD);
 tile([-X,RH,-Z+e],[X,RH,-Z+e],[X,0,-Z+e],[-X,0,-Z+e],RW,RH);
 for(const s of [-1,1]){
  const x=s*(X-e);tile([x,RH,-Z*s],[x,RH,Z*s],[x,0,Z*s],[x,0,-Z*s],RD,RH);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);
 const overlay=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
 overlay.renderOrder=4;overlay.name='Room contact and bounce';overlay.raycast=()=>{};D.S.add(overlay);
 // Premade brushes keep the cost per moved object independent of the GLB triangle count.
 function nib(power,core,rgb){
  const a=document.createElement('canvas');a.width=a.height=96;
  const x=a.getContext('2d'),im=x.createImageData(96,96),d=im.data;
  for(let j=0;j<96;j++)for(let i=0;i<96;i++){
   const p=4*(i+j*96),r=(Math.pow((i-47.5)/48,power)+Math.pow((j-47.5)/48,power))**(1/power);
   const t=Math.min(1,Math.max(0,(1-r)/(1-core)));
   d[p]=rgb[0];d[p+1]=rgb[1];d[p+2]=rgb[2];d[p+3]=Math.round(255*t*t*(3-2*t));
  }
  x.putImageData(im,0,0);return a;
 }
 // Locate separated feet, where present, just once per mounted model.
 // Use a bounded sample of the lowest vertices in local space, never screen-space shadows.
 const feet=new WeakMap();
 function contacts(g,F){
  if(!g.userData.ready)return [];
  if(feet.has(g))return feet.get(g);
  let budget=small?540:1040;
  const points=[],v=new T.Vector3(),inv=new T.Matrix4(),matrix=new T.Matrix4();
  g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
  g.traverse(o=>{
   if(!o.isMesh||!o.visible||budget<1||o.isSkinnedMesh||o.isInstancedMesh)return;
   const b=o.geometry?.attributes?.position;if(!b||b.normalized||!b.count)return;
   matrix.multiplyMatrices(inv,o.matrixWorld);
   const step=Math.max(1,Math.ceil(b.count/(small?180:340)));
   for(let i=0;i<b.count&&budget>0;i+=step,budget--){
    v.fromBufferAttribute(b,i).applyMatrix4(matrix);
    if(v.y<-.01||v.y>.038||Math.abs(v.x)>F.w*.57||Math.abs(v.z)>F.d*.57)continue;
    let hit=false;
    for(const p of points)if((p[0]-v.x)**2+(p[1]-v.z)**2<.026){hit=true;break}
    if(!hit)points.push([v.x,v.z]);
    if(points.length>8){budget=0;break}
   }
  });
  const result=points.length>=3&&points.length<=8?points:[];
  feet.set(g,result);return result;
 }
 const shade=[59,32,24],air=nib(2,0,shade),box=nib(6,.48,shade),warm=nib(2,0,[255,227,168]),haze=nib(4,.08,shade);
 const lit=nib(2,.06,[255,249,225]),cool=nib(2,0,[163,192,242]);
 const brush=(b,x,z,a,d,o,angle=0)=>{
  if(!(a>0&&d>0&&o>0)||!Number.isFinite(x+z+angle))return;
  ctx.save();ctx.globalAlpha=Math.min(o,1);ctx.translate(x,z);if(angle)ctx.rotate(angle);
  ctx.drawImage(b,-a/2,-d/2,a,d);ctx.restore();
 };
 const edge=(x,y,dx,dy,op)=>{
  const g=ctx.createLinearGradient(x,y,x+dx,y+dy);
  for(const [k,a]of [[0,op],[.18,op*.60],[.5,op*.16],[1,0]])g.addColorStop(k,'rgba(54,31,36,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(-X-1,-Z-1,RW+2,RD+2);
 };
 function layer(index,draw){
  const a=tiles[index];
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(0,a.y,w,a.h);ctx.clip();
  ctx.setTransform(w/a.width,0,0,a.h/a.height,w/2,a.y+a.h/2);draw();ctx.restore();
 }
 function refresh(){
  const mode=D.mode||0,night=mode===2,day=mode===0;
  const beam=night?cool:day?lit:warm, pieces=[],on=ST().wl!==0;
  ctx.clearRect(0,0,c.width,c.height);
  const items=ST().it;
  for(let i=0;i<items.length;i++){
   const t=items[i],F=FURN[t[0]],g=D.fg.children[i];
   if(!F||!g||F.id==='appl07'||F.id==='xmas37')continue;
   const {x,y,z}=g.position;
   if(!F.wall&&y-(g.userData.hop||0)>.06)continue;
   const a=F.w*g.scale.x,d=F.d*g.scale.z,h=F.h*g.scale.y,rot=-g.rotation.y;
   if(!(a>0&&d>0&&h>0&&Number.isFinite(x+z+h+a+d+rot)))continue;
   pieces.push({x,y,z,g,a,d,h,rot,F,t,kind:ftype(F),cs:Math.abs(Math.cos(rot)),sn:Math.abs(Math.sin(rot))});
  }
  layer(0,()=>{
   const spread=Math.min(1.25,RW*.14);
   edge(-X,0,spread,0,.27);edge(X,0,-spread,0,.31);edge(0,-Z,0,spread,.30);
   edge(0,Z,0,-.60,.10);
   brush(beam,-.54,-Z+1.37,5.5,5.6,night?.06:.21);
   brush(warm,-.05,-Z+2.55,3.7,6.55,night?0:day?.28:.38,-.55);
   for(const l of D.pl)if(l.intensity>0)brush(warm,l.position.x,l.position.z,2.3,2.3,day?.12:.19);
   if(on)brush(warm,-X+.65,.6,2.1,2.8,day?.075:.13);
   for(const [l,r,b,f] of RBLK)brush(box,(l+r)/2,(b+f)/2,(r-l)*1.12+.35,(f-b)*1.12+.35,.27);
   for(const p of pieces){
    const {x,z,a,d,h,rot,F,kind,g}=p;
    if(F.wall)continue;
    const round=kind==='plant'||kind==='lamp',open=kind==='table'||kind==='chair';
    const depth=Math.min(1.65,h),s=night?.28:day?.7:.92;
    const width=round?a*.76:a, length=round?d*.76:d;
    // Broad offset penumbra first. The denser shadow stays underneath the object.
    brush(round?air:haze,x+depth*s*.29,z+depth*s*.48,width*1.35+depth*.54+.22,length*1.43+depth*.57+.20,night?.13:round?.17:.215,rot);
    brush(air,x,z,width*1.67+.29,length*1.67+.29,open?.18:round?.205:.28,rot);
    brush(round?air:box,x,z,width*1.31+.11,length*1.31+.11,round?.32:open?.11:.245,rot);
    if(open||kind==='lamp'){
     const ca=Math.cos(rot),sa=Math.sin(rot);
     for(const [ux,uz]of contacts(g,F)){
      const cx=x+ca*ux*g.scale.x-sa*uz*g.scale.z,cz=z+sa*ux*g.scale.x+ca*uz*g.scale.z;
      brush(air,cx+.028,cz+.03,.22,.29,.30,-.5);
     }
    }
   }
  });
  for(let i=0;i<3;i++)layer(i+1,()=>{
   const side=i===1?-1:1,W=i?Z:X,H=RH/2;
   edge(0,H,0,-.91,.24);edge(0,-H,0,.61,day?.04:night?.18:.09);
   if(i!==1)edge(-W,0,1.04,0,.22);
   if(i!==2)edge(W,0,-1.04,0,.22);
   if(!night)brush(warm,i?-side*(Z-1.3):-1.3,-.85,7,4.9,day?.135:.30);
   if(!i){
    brush(beam,-1.2,-.21,4.6,4,night?.13:.54);
    brush(beam,-1.2,-.16,2.8,2.42,night?.08:.39);
    brush(box,DX+.04,H-1.025,1.38,2.44,.22);
    brush(haze,-1.19,H-.81,2.34,.38,.18);
   }else if(i===1&&on)brush(warm,-.6,-.5,2.86,2.96,day?.26:.44);
   for(const p of pieces){
    const {F,x,z,y,h,a,d,cs,sn,t}=p;
    if(F.wall){
     if(i===t[3])brush(box,side*t[1]+.035,H-y+.05,a*1.15+.085,h*1.15+.085,F.c==='curtain'?.13:.225,-ian(t)*Math.PI/180);
     continue;
    }
    const width=a*cs+d*sn,depth=a*sn+d*cs,dist=i?X-side*x-width*.5:Z+z-depth*.5;
    const u=i?side*z:x,len=i?depth:width;
    if(dist<.68)brush(haze,u+.04,H-h*.38,len*1.43+.48,h*1.58+.28,.29*Math.max(0,1-Math.max(0,dist)/.68));
    if(t[6]&&LAMPS[F.id]&&dist<1.6)brush(warm,u,H-h*.8,2.6,2.75,(day?.11:.25)*(1-Math.max(0,dist)/1.6));
   }
  });
  map.needsUpdate=true;
 }
 D.parlour={fill,dirty:true,last:-Infinity,refresh,overlay,small};
 D.wm.envMapIntensity=.27;
 D.sun.position.set(-4.9,4.8,-4.25);
 fill.position.set(3.5,2.55,5.25);
}
function parlourFree(D){
 const p=D?.parlour;if(!p)return;
 D.S.remove(p.overlay);
 const m=p.overlay.material;m.map.dispose();m.dispose();p.overlay.geometry.dispose();
 D.parlour=null;
}
function parlourFrame(D){
 const p=D.parlour;
 if(!p||!p.dirty)return;
 const now=performance.now();
 if(now-p.last<(p.small?60:32))return;
 p.dirty=false;p.last=now;
 try{p.refresh()}catch(error){
  // A failed canvas upload must not block entering or leaving the house.
  parlourFree(D);console.warn('房間柔影',error);
 }
}
function parlourPhase(D,m){
 const p=D.parlour;
 if(!p)return;
 const pick=(day,dusk,night)=>m===0?day:m===1?dusk:night;
 const bg=D.S.background,c=bg.image,x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,c.height);
 const palette=pick(['#fffdf4','#fcf6eb','#f4dac0'],['#d6967a','#9f6b67','#513550'],['#505575','#383554','#231e37']);
 palette.forEach((v,k)=>g.addColorStop(k*.5,v));x.fillStyle=g;x.fillRect(0,0,c.width,c.height);bg.needsUpdate=true;
 D.hemi.color.set(pick('#fff6df','#ffcab3','#fff2e6'));
 D.hemi.groundColor.set(pick('#b9a79e','#b68a78','#9e7e79'));
 D.hemi.intensity=pick(.56,.44,.49);
 D.sun.color.set(pick('#ffdfac','#ff8533','#aabfff'));D.sun.intensity=pick(.98,.88,.11);
 p.fill.color.set(pick('#f0f3ff','#f5d2cd','#f9ebdf'));p.fill.intensity=pick(.53,.32,.37);
 const tone=pick('#ffedc4','#ffad67','#aecbff');
 D.patch.material.color.set(tone);D.patch.material.opacity=pick(.238,.214,.05);
 D.shafts.forEach((s,k)=>{s.material.color.set(tone);s.material.opacity=pick(.062,.075,.013)*(k?.67:1)});
 p.dirty=true;p.last=-Infinity;
}
// Projected panes fade out away from the sill. Keep the town stencil separate.
function parlourWindow(D){
 const tex=D.patch.material.map,c=tex.image,x=c.getContext('2d');
 const data=x.createImageData(c.width,c.height),a=data.data;
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 const bar=(t,blur)=>.27+.73*smooth(Math.abs(t-.5)/blur);
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
  const u=(i+.5)/c.width,v=(j+.5)/c.height,l=4*(j*c.width+i);
  const width=.09+.095*v;
  const outer=smooth((.466-Math.abs(u-.5))/width)*smooth((.49-Math.abs(v-.5))/.17);
  a[l]=a[l+1]=a[l+2]=255;a[l+3]=Math.round(255*outer*bar(u,width*.58)*bar(v,.052)*(1-.42*v));
 }
 x.putImageData(data,0,0);tex.needsUpdate=true;
 // Feather both edges of the two existing shaft meshes to avoid a hard diagonal.
 const rays=D.shafts[0].material.map,sc=rays.image;sc.width=sc.height=64;
 const sx=sc.getContext('2d'),st=sx.createImageData(64,64);
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  const l=4*(j*64+i),u=(i+.5)/64,v=(j+.5)/64;
  st.data[l]=st.data[l+1]=st.data[l+2]=255;
  st.data[l+3]=Math.round(255*smooth((.5-Math.abs(u-.5))/.3)*(1-v)**1.5);
 }
 sx.putImageData(st,0,0);rays.needsUpdate=true;
 // All house sizes use the same window centre on the back wall.
 const z=-RD*.5,top=[-1.95,2.1,z+.05,-.45,2.1,z+.05],bottom=[-1.95,1,z+.05,-.45,1,z+.05];
 const near=[-1.98,.016,z+.59,.07,.016,z+.59],far=[-.4,.016,z+3.9,1.65,.016,z+3.9];
 const plot=(mesh,ab,cd)=>{
  const g=mesh.geometry,p=g.attributes.position;
  p.array.set([...ab,...cd.slice(3),...cd.slice(0,3)]);p.needsUpdate=true;g.computeBoundingSphere();
 };
 plot(D.patch,near,far);plot(D.shafts[0],top,far);plot(D.shafts[1],bottom,near);
}
