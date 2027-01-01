/* 西山・雲湖山徑. World coordinates match the west path in forest/layout.json.
   The slope, path, collider and lamp sockets all share this profile. */
(()=>{
'use strict';
const X=-122,Y=4.8,Z=-180,TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
function center(x){
  return -178-2*smooth(92,96,-x)-1.28*smooth(96,102,-x)
    +2.67*smooth(102,111,-x)-1.39*smooth(111,118,-x);
}
const path=Array.from({length:31},(_,i)=>[-92-i,center(-92-i)]);
function walk(x,z){
  if(x> -92||x<X||Math.abs(z-Z)>5)return false;
  /* 霧還沒散：走到霧前面就停（index.html 的 GHOST 會開） */
  if(x< -104&&window.MZ_YUNHU_TRAIL?.shut)return false;
  const radius=1.54+.23*smooth(111,117,-x)-1.02*smooth(120.2,121.57,-x);
  return Math.abs(z-center(x))<=radius;
}
// A smoothed one-metre A* step can use the grass beside the old fork.
// Suppress the old return prompt there, without widening the walk mask.
function atEdge(x,z){
  return x>=X-.12&&x<=-101&&Math.abs(z-center(x))<=1.92+1.03*smooth(-107,-103,x);
}
function clear(x,z,pad=0){
  return x<=-91&&x>=-108&&Math.abs(z-Z)<7&&Math.abs(z-center(x))<1.69+pad;
}
// The mountain join uses the actual western forest grid, including its half-
// metre rows. Only the distant painted strip ducks below the new foothills.
function span(z){return smooth(-268,-244,z)*smooth(-145,-155,z);}
function rim(x,z,y){
  const d=-108-x;
  if(d<0||d>49||!span(z))return y;
  return mix(y,Math.min(y,-2.5),span(z)*smooth(48,22,d));
}
// Round spurs with the same smooth, raised-cosine profile as the original
// western peaks. A broad saddle carries the path; no separate cliff strip.
function upland(edge){
  const {sin,cos,abs,hypot,pow,max,min}=Math;
  function vertex(x,z,base){
    if(x>=-99||z<=-268||z>=-145)return base;
    const a=abs(z-center(x)),d=edge-x,t=z-Z;
    const lift=smooth(101,117.8,-x);
    const lane=mix(base,Y,lift);
    const sway=1.27*sin(.24*t+.13*d)+.58*cos(.41*t-.43*d)+.37*sin(.71*t+.4*d);
    const peak=(u,v,r,s,h)=>{
      const f=max(0,1-hypot((d-u+.58*sway)/r,(t-v+.83*cos(.19*d+.13*t))/s));
      return h*pow(f*f*(3-2*f),1.2);
    };
    const mound=peak(19,-18,19,21,12.1)+peak(28,16,22,19,12.6)
      +peak(30,-55,24,26,18.8)+peak(14,-68,16,21,12.8)+peak(6,-49,8,13,3.8)+peak(12,23,14,14,5.3)
      +peak(35,-11,29,34,9.5)+peak(13,-41,14,18,5.3);
    const hill=smooth(-.15,13.7,d+1.2*sway)*smooth(45,31,d);
    let h=base+hill*(2.95+.51*sway+.59*sin(.24*t-.18*d))+mound*(1+.048*sway);
    // Taper distant ends below the existing ridges. Keep the near verge
    // exactly on the forest height at the river and the northern end.
    h=mix(base-6*smooth(0,9,d),h,span(z)*smooth(53,34,d+1.9*sway));
    const shelf=mix(2.7,4.5,smooth(110,120,-x));
    const mouth=1-smooth(shelf,shelf+5.4+.62*sway,a);
    return mix(h,lane,mouth*smooth(25,16,d));
  }
  function road(x,z){
    if(x< -124||x> -90||abs(z-Z)>5)return 0;
    const r=1.55+.12*sin(x*1.23)+.09*sin(z*2.35)+.23*smooth(111,117,-x);
    return smooth(r+.87,r-.85,abs(z-center(x)))*smooth(-124,-122,x)*smooth(-90,-92,x);
  }
  function paint(mask,bounds){
    const [west,east,north,south]=bounds;
    const img=mask.image,w=img.width,h=img.height,step=(east-west)/w;
    const extra=Math.ceil(56/step),left=west-step*extra;
    const canvas=document.createElement('canvas');
    canvas.width=w+extra;canvas.height=h;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#000';ctx.fillRect(0,0,extra,h);ctx.drawImage(img,extra,0);
    // Alter only the small box occupied by the winding path. Including
    // the half-texel offset preserves the original terrain UVs elsewhere.
    const u=Math.floor((-125-left)/step),v=Math.floor((-187-north)*h/(south-north));
    const area=ctx.getImageData(u,v,Math.ceil(36/step),Math.ceil(15*h/(south-north)));
    for(let j=0;j<area.height;j++)for(let i=0;i<area.width;i++){
      const k=4*(j*area.width+i);
      const f=road(left+(u+i+.5)*step,north+(v+j+.5)*(south-north)/h);
      area.data[k]=max(area.data[k],Math.round(255*f));
    }
    ctx.putImageData(area,u,v);
    mask.image=canvas;mask.needsUpdate=true;
    return [left,east,north,south];
  }
  // Scatter in groves with open gaps; never feed this sequence into the
  // main forest's RNG or move any of its plants.
  function plant(tree,brush,height){
    let seed=3791;
    const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const set=[];
    for(const [u,v,rx,rz,n] of [[5,-59,5,10,5],[17,-51,9,13,9],[10,-32,9,9,8],
      [27,-30,12,15,9],[7,-14,7,9,7],[21,-11,6,6,4],[28,1,6,9,6],
      [6,12,7,8,7],[18,14,8,9,6],[29,22,10,12,5],[4,22,5,8,5]]){
      const until=set.length+(window.MZ_PHONE?Math.ceil(n*.73):n);
      for(let j=0;j<n*4&&set.length<until;j++){
        const b=j*2.39996+r()*.8,l=Math.sqrt(r());
        const x=edge-u+rx*l*cos(b),z=Z+v+rz*l*sin(b);
        const s=.64+.51*r();
        if(x>edge-.55||z> -150||x> -129&&abs(z-center(x))<5.6||set.some(([a,b,k])=>hypot(a-x,b-z)<2.18*(k+s)))continue;
        if(hypot(height(x+.5,z)-height(x-.5,z),height(x,z+.5)-height(x,z-.5))>1.24)continue;
        set.push([x,z,s]);tree(x,z,s,height(x,z)-.12);
      }
    }
    for(let i=0;i<(window.MZ_PHONE?76:134);i++){
      const x=edge+.36-r()*31,z=Z-62+r()*90;
      if(x> -129&&abs(z-center(x))<3.9)continue;
      const y=height(x,z);if(y<.2)continue;
      brush(x,z,.44+.92*r(),y-.12,i);
    }
  }
  return {joined:true,first:-268,last:-145,columns:56,vertex,plant,road,paint};
}
// One-metre samples shared by the forest's instanced groves and the trail.
// This apron only carries scenery. The original path keeps its own floor,
// mouse target and walk mask. Stop before the river on the south side.
function banks(baseGround,edgeX=-108){
  const low=-51,high=31,first=-6,last=34,width=last-first+1;
  const grid=new Float32Array((high-low+1)*width);
  const index=(d,t)=>(t-low)*width+d-first;
  for(let t=low;t<=high;t++){
    const z=Z+t,base=baseGround(edgeX,z);
    const end=smooth(low,low+10,t)*smooth(high,high-7,t);
    for(let d=first;d<=last;d++){
      const x=edgeX-d,a=Math.abs(z-center(x));
      const swell=.85*Math.sin(.32*t+.18*d)+.47*Math.cos(.57*t-.31*d)+.25*Math.sin(.68*d+.73*t);
      const rise=smooth(-3.6,15,d+1.6*swell);
      const ridge=base+.28+.19*swell+rise*(6.6+1.45*swell)
        +1.35*Math.sin(t*.11-d*.16)*smooth(1,10,d);
      // The inside cheeks tuck just under the old shoulders. Ease into two
      // higher, asymmetric spurs beyond the pines and dip behind the arch.
      const below=mix(base,Y,smooth(101,117.8,-x))-.64;
      // The old map ends four metres earlier, before the trail rises.
      // Cover that seam too, without raising the walkable centre.
      const skirt=base+.04-.75*smooth(3,2,a);
      const valley=Math.max(skirt,mix(below,ridge,smooth(2.8,12+.9*swell,a)));
      const outer=smooth(29+2*swell,17,d);
      // Keep the overlap with the walkable meadow below ankle height.
      const inner=smooth(-4.25-1.12*Math.cos(t*.53)+.46*Math.sin(t*1.1),-.85,d);
      const limit=base+.071+.025*Math.cos(t*.91)+Math.max(0,d)*.66;
      grid[index(d,t)]=mix(base-.52,mix(-2.5,Math.min(limit,valley),outer),end*inner);
    }
  }
  function height(x,z){
    const u=edgeX-x,v=z-Z,d=Math.floor(u),t=Math.floor(v);
    const k=index(d,t),fx=u-d,fz=v-t;
    const a=grid[k],b=grid[k+1],c=grid[k+width],e=grid[k+width+1];
    return fx+fz<=1?a+(b-a)*fx+(c-a)*fz:e+(b-e)*(1-fz)+(c-e)*(1-fx);
  }
  function plant(tree,brush){
    // Group by slope and leave the gate silhouette and approach clear.
    for(const [d,t,s] of [[2,-41,1.1],[6,-38,.81],[3,-32,.92],[11,-30,1.2],
      [4,-24,.82],[8,-22,1.07],[2,-18,.68],[13,-17,.92],[7,-14,.74],
      [3,-10.6,.86],[11,-8.5,.67],[18,-11,.78],[20,-7.5,.54],
      [16,9,.63],[9,8.7,.78],[4,12.7,.73],[13,14.6,.89],[7,17.2,.97],
      [2.2,19.3,.78],[10,23,.84],[4,25,1.12],[1.5,26.8,.69]]){
      const x=edgeX-d,z=Z+t;
      tree(x,z,s,height(x,z)-.12);
    }
    for(let i=0;i<32;i++){
      const t=i<19?-42+1.94*i:6.5+1.64*(i-19);
      const d=.15+3.3*(.5+.5*Math.cos(i*2.39))+(i%4===2?6:0);
      for(let j=0;j<(i%3===0&&!window.MZ_PHONE?2:1);j++){
        const x=edgeX-d-j*.66,z=Z+t+Math.sin(i*1.7+j);
        const s=1.04+.32*Math.cos(i*3.91+j*1.57);
        brush(x,z,s,height(x,z)-.08,i*3+j);
      }
    }
  }
  return {low,high,first,last,width,grid,height,plant};
}
function build(T,group,baseGround,edgeX=-108,apron=banks(baseGround,edgeX)){
  const root=new T.Group();
  root.name='西山・通往雲湖的石徑';group.add(root);
  const mobile=!!window.MZ_PHONE;
  // Legacy southH evaluates over 100 stream segments per sample. Match its
  // one-metre triangular floor once, instead of resampling it every frame.
  const legacy=edgeX===-104?new Float32Array(15*21):null;
  if(legacy)for(let j=0;j<21;j++)for(let i=0;i<15;i++)legacy[i+15*j]=baseGround(edgeX+i,Z-10+j);
  function baseAt(x,z){
    x=Math.max(edgeX,x);
    if(!legacy)return baseGround(x,z);
    const ix=Math.floor(x),iz=Math.floor(z),k=ix-edgeX+(iz-Z+10)*15,u=x-ix,v=z-iz;
    const a=legacy[k],b=legacy[k+1],c=legacy[k+15],d=legacy[k+16];
    return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
  }
  function level(x,z){
    if(apron.joined)return baseGround(x,z);
    if(x<=-117.8)return Y;
    const base=baseAt(x,z);
    const lift=.038*smooth(-91.1,-92.4,x);
    return mix(base+lift,Y,smooth(101,117.8,-x));
  }
  const half=x=>1.37+.13*Math.sin(x*1.7)+.085*Math.sin(x*4.2)+.29*smooth(112,117,-x);
  const shelf=x=>2.73+2.36*smooth(112.6,120.5,-x)+.14*Math.sin(x*1.1);
  function surface(x,z){
    if(apron.joined)return baseGround(x,z);
    const d=z-center(x),a=Math.abs(d),b=shelf(x),y=level(x,z);
    if(a<=2.25&&x<=-92&&x>=-123)return y;
    const edge=smooth(b-.37,b+1.5,a);
    const foot=baseAt(x,z)-.13;
    const side=mix(foot,-4.1,smooth(108,115,-x));
    const bank=(.085*Math.cos(x*1.3+z)+.054*Math.sin(x*2.1-z*.6)+.065)*smooth(2.25,b,a);
    return mix(y+bank,side,Math.max(edge,smooth(-92,-90.8,x),smooth(-123,-124.8,x)));
  }
  const ground=apron.joined?baseGround:(x,z)=>x>=-125&&x<=-91&&Math.abs(z-Z)<9?
    Math.max(surface(x,z),baseAt(x,z)):baseGround(x,z);
  let seed=871651;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const C=c=>new T.Color(c).convertSRGBToLinear();
  function batch(hasLeafAtlas=false){
    const p=[],c=[],i=[],u=[];
    function v(x,y,z,tone,f=1,a,b){
      const col=typeof tone==='number'?C(tone):tone;
      p.push(x,y,z);c.push(col.r*f,col.g*f,col.b*f);if(a!==undefined)u.push(a,b);else if(hasLeafAtlas)u.push(.012,.024);else u.push((x+.44*y)*.61,(z-.63*y)*.61);return p.length/3-1;
    }
    function finish(name,mat,shadows=true){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
      if(mat.map)geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));
      geo.setIndex(i);
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.castShadow=shadows;mesh.receiveShadow=true;root.add(mesh);return mesh;
    }
    return {v,i,finish};
  }
  // One small, tileable grain shared by plastered earth, rock and bark.
  const data=new Uint8Array(64*64*4);
  for(let i=0;i<data.length;i+=4){
    const u=(i/4%64)*TAU/64,v=Math.floor(i/256)*TAU/64;
    const k=218+12*Math.sin(2*u+Math.cos(v)*3)+9*Math.cos(4*v-u)+29*(rand()-.5);
    data[i]=data[i+1]=data[i+2]=k;data[i+3]=255;
  }
  const grain=new T.DataTexture(data,64,64,T.RGBAFormat);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
  grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
  const rockMat=new T.MeshLambertMaterial({vertexColors:true,map:grain,side:T.DoubleSide});
  const gardenMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const ridge=batch(),stone=batch(),garden=batch();
  // The standalone old town has no forest terrain shader.
  let floor=null;
  if(!apron.joined){
  // A staggered ribbon with folded rock sides. The strip dips into the existing
  // meadow on three sides and turns under itself beyond the gate.
  const rows=68,cols=19;
  for(let j=0;j<=rows;j++){
    const x=-91-j*.5,w=half(x),b=shelf(x);
    const lane=[0,.55,w-.36,w-.09,w+.13,Math.max(w+.26,2.13),b-.22,b+.25,b+.76,b+1.55];
    for(let i=0;i<cols;i++){
      const n=Math.abs(i-9),side=Math.sign(i-9),d=lane[n]*side;
      const z=center(x)+d,top=surface(x,z);
      const colors=[0xe4bd85,0xe6c68e,0xd6ae74,0xc9a069,0x9caa51,0x9eb73e,0x769638,0x728549,0x655955,0x414d52];
      const k=ridge.v(x,top,z,colors[n],.88+rand()*.22);
      if(i&&j)ridge.i.push(k-cols-1,k-1,k-cols,k-cols,k-1,k);
    }
  }
  floor=ridge.finish('山徑・土坡與崖面',rockMat,false);floor.userData.floor=1;
  }
  // Closed, irregular bevelled slabs and mossy stones, batched once.
  function rock(x,z,rx,rz,h,slab=false,y=surface(x,z)){
    const small=rx<.35,n=slab?10:small?5:7,off=rand()*TAU,turn=(rand()-.5)*.65;
    const shape=Array.from({length:n},(_,i)=>{
      const a=off+i/n*TAU,s=.84+rand()*.25,U=rx*Math.cos(a)*s,V=rz*Math.sin(a)*s;
      return [U*Math.cos(turn)-V*Math.sin(turn),U*Math.sin(turn)+V*Math.cos(turn),rand()];
    });
    const pigment=C(pick(slab?[0xb5a296,0xb7a79a,0xb6a698,0xb0a394]:[0x928477,0x8f8677,0x817975,0x9a917d,0x8a7970]));
    const moss=C(pick([0x8eac3e,0x98a83c,0x829d37,0x798e40]));
    const slope=slab?(level(x+.05,z)-level(x-.05,z))*10:0;
    const bank=slab&&apron.joined?(level(x,z+.05)-level(x,z-.05))*10:0;
    const rings=slab?[[1,-.9],[1,.21],[.90,.82],[.64,1]]:small?[[1,-.51],[.6,.76]]:[[.92,-1.55],[1,.34],[.81,.78],[.49,1]];
    let last;
    for(let j=0;j<rings.length;j++){
      const [r,height]=rings[j],row=[];
      for(let i=0;i<n;i++){
        const [dx,dz,q]=shape[i],s=r*(slab?1:.88+.17*q);
        const color=pigment.clone().lerp(moss,slab?(j===1&&q<.22?.5:0):smooth(1.1,2.7,j+q-.37)*.92);
        row.push(stone.v(x+dx*s,y+slope*dx*s+bank*dz*s+(height+(q-.5)*(slab?.13:.22))*h,z+dz*s,color,[.39,.66,.91,1.18][j]));
      }
      if(last)for(let i=0;i<n;i++){
        const l=(i+1)%n;
        stone.i.push(last[i],row[i],last[l],last[l],row[i],row[l]);
      }
      last=row;
    }
    for(let i=1;i<n-1;i++)stone.i.push(last[0],last[i+1],last[i]);
  }
  for(let i=0;i<28;i++){
    const x=-92.55-i*1.056;
    rock(x,center(x)+Math.sin(i*2.64)*.14,.44+rand()*.082,.71+rand()*.23,.045+rand()*.023,true);
  }
  function socket(x,z){
    return (Math.abs(x+110.5)<.78&&Math.abs(Math.abs(z-center(-110.5))-2.05)<.73)
      ||Math.hypot(x+118.8,z+182.35)<.72||Math.hypot(x+119.7,z+177.65)<.72;
  }
  for(const sign of [-1,1]){
    for(let i=0;i<28;i++){
      const x=-94-i*1.03+.26*rand(),r=.44+.66*rand(),z=center(x)+sign*(shelf(x)-.33+rand()*.28);
      if(apron.joined&&(i%8<4||i%6===0))continue;
      if(socket(x,z)||Math.abs(x+122)<.75||(i%7===1&&x> -118)||(sign>0&&i%4===0))continue;
      rock(x,z,r*(.92+rand()*.41),r,r*(sign<0?.53+rand()*.89:.24+rand()*.59));
    }
    for(let i=0;i<27;i++){
      const x=-93-rand()*28.2,r=.06+rand()*.22,z=center(x)+sign*(half(x)+.13+r+.37*rand());
      if(!socket(x,z))rock(x,z,r,r*.74,r*.73);
    }
  }
  for(const [x,z,r,h] of [[-121.3,-184.8,1.7,2.05],[-119.7,-183.88,1.31,1.27],[-117.8,-183.25,1.15,1.19],[-121.6,-175.85,1.19,.63],[-120.5,-176.5,.95,.61],[-118.6,-176.91,.8,.48]])rock(x,z,r,r*.87,h);
  // Wild daisies and grass blades. All local to the route with one colour pass.
  const blades=[0x66882e,0x97ad31,0x9cb43a,0x7a982a,0x638735,0x98b941];
  function tuft(x,z,h,flower,base=surface(x,z)){
    const y=base-.036;
    for(let j=0;j<(mobile?4:6);j++){
      const a=j*2.4+rand(),dx=Math.cos(a),dz=Math.sin(a),w=.023+rand()*.037,r=.06+rand()*.19;
      const col=pick(blades);
      garden.i.push(garden.v(x+dx*.06-dz*w,y,z+dz*.06+dx*w,col,.52),garden.v(x+dx*.06+dz*w,y,z+dz*.06-dx*w,col,.62),
                    garden.v(x+dx*r,y+h*(.55+.72*rand()),z+dz*r,col,1.47));
    }
    if(!flower)return;
    const H=y+h*1.35,rx=.073+.031*rand(),col=pick([0xffc636,0xffe148,0xfff8dc,0xfffdf0]),a=rand()*TAU;
    garden.i.push(garden.v(x-.015,y,z-.013,0x609122),garden.v(x+.015,y,z+.012,0x609122),garden.v(x+.03,H,z,0x85a430));
    const bud=garden.v(x+.03,H,z,0xffa119,1.33);
    for(let j=0;j<5;j++){
      const q=a+TAU*j/5,dx=Math.cos(q),dz=Math.sin(q);
      const petal=(u,v)=>garden.v(x+.03+rx*(.75*dx*u-dz*v),H+rx*(-.59*dx*u+.18*u+.15*v),z+rx*(dz*u+dx*v),col,1.23);
      const left=petal(.66,-.38),right=petal(.66,.38),tip=petal(1,0);
      garden.i.push(bud,left,right,left,tip,right);
    }
  }
  for(const sign of [-1,1])for(let j=0;j<40;j++){
    const x=-92.4-j*.73,z=center(x)+sign*(half(x)+.12+rand()*.41);
    for(let k=0;k<(mobile?4:6);k++){
      const a=x+.78*(rand()-.5),b=z+.49*(rand()-.5);
      if((!apron.joined||j%3===0)&&!socket(a,b))tuft(a,b,.16+rand()*.21,k<2&&j%3!==0);
    }
  }
  if(!apron.joined){
  // Keep the new scenery out of the raycast floor. Share the stone batch
  // (and its grain) so the banks add no materials or render passes.
  const {low,high,first,last,width,grid,height}=apron;
  const meadow=C(0x8abb65),moss=C(0x83a850),grove=C(0x508257),far=C(0x397763);
  for(let t=low;t<=high;t++)for(let d=first;d<=last;d++){
    const x=edgeX-d,z=Z+t,y=grid[(t-low)*width+d-first];
    const w=Math.sin(.52*t+.23*d)+.5*Math.cos(.88*t-.61*d);
    const tint=meadow.clone().lerp(moss,smooth(.6,7,d+1.4*w))
      .lerp(grove,smooth(2,13,d+1.5*w)*smooth(3,16,Math.abs(t)))
      .lerp(far,smooth(14,23,d+w));
    const k=stone.v(x,y,z,tint,.98+.064*w+.11*(rand()-.5));
    if(d>first&&t>low)stone.i.push(k-width-1,k-width,k-1,k-width,k,k-1);
  }
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const d=rand()*14+.32,t=side*(5.6+rand()*18),r=.45+rand()*.93;
      const x=edgeX-d,z=Z+t;
      if(Math.abs(z-center(x))<5.1)continue;
      rock(x,z,r,r*.86,r*(.51+.48*rand()),false,height(x,z));
      rock(x+.78*r,z+side*r*.63,r*.57,r*.44,r*.41,false,height(x+.78*r,z+side*r*.63));
    }
    for(let i=0;i<(mobile?12:20);i++){
      const z=Z+side*(5.3+rand()*21),x=edgeX+.67+rand()*.85;
      for(let j=0;j<5;j++){
        const u=x+rand()-.5,v=z+1.5*rand()-.75;
        tuft(u,v,.19+rand()*.24,j===0,height(u,v));
      }
    }
    for(let i=0;i<(mobile?17:29);i++){
      const x=edgeX+1.52-15*rand(),z=Z+side*(4.7+rand()*19);
      for(let j=0;j<5;j++){
        const u=x+1.2*rand()-.6,v=z+.85*rand()-.43;
        tuft(u,v,.19+rand()*.28,j<2,height(u,v));
      }
    }
  }
  }
  stone.finish('青石汀步・青苔山岩',rockMat);
  garden.finish('迎風野菊・黃白花叢',gardenMat,false);
  // Two original Yunhu v131 pines (three-maps/cloudlake.js). Keep the source
  // seeds, branching, brush atlas and pigments. Fewer rings on small twigs,
  // three columns per spray, two shared batches for the whole approach.
  function pines(){
    const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const mat=(color,opt)=>new T.MeshStandardMaterial({color,...opt});
    function field(x,z,salt=71){
      const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz,fx=u*u*(3-2*u),fz=v*v*(3-2*v);
      function n(i,j){let k=Math.imul(i+salt,374761393)^Math.imul(j-salt,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295;}
      return mix(mix(n(ix,iz),n(ix+1,iz),fx),mix(n(ix,iz+1),n(ix+1,iz+1),fx),fz);
    }
    function ink50(m){
      m.onBeforeCompile=sh=>{
        sh.vertexShader='varying vec3 fibre50;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfibre50=position;');
        sh.fragmentShader='varying vec3 fibre50;\n'+sh.fragmentShader.replace('#include <tonemapping_fragment>',`
          vec3 p50=fibre50,n50=normalize(vNormal);
          float rim50=abs(dot(n50,normalize(vViewPosition)));
          float inkline=1.-smoothstep(.035,.264+fwidth(rim50)*.33,rim50);
          float swirl50=sin(p50.y*4.14+p50.z*5.43+sin(9.*p50.x+p50.y*2.61)+sin(p50.z*9.34+p50.x*4.39));
          float scratch50=sin(dot(p50,vec3(13.91,2.34,11.2))+swirl50*3.4+sin(9.*p50.y+3.12*p50.z));
          float fleck50=fract(52.982*fract(dot(floor(p50.xz*81.+p50.y*11.),vec2(.06711,.00584))));
          float grit50=1.-smoothstep(.02,.14,length(fwidth(p50)));
          vec3 wet50=gl_FragColor.rgb*vec3(.82,.94,.934);
          wet50*=.93+.127*swirl50+.038*scratch50+grit50*.154*(fleck50-.48);
          float patina50=smoothstep(.61,.96,scratch50)*smoothstep(.17,.85,swirl50)*grit50;
          gl_FragColor.rgb=mix(wet50+vec3(.028,.033,.021)*patina50*(.12+.82*fleck50),vec3(.005,.018,.018),inkline*(.73+.15*swirl50));
          #include <tonemapping_fragment>`);
      };return m;
    }

    // Pine boughs. Four separate brush studies share one cutout sheet.
    // Long needles follow each twig, with a broken, wind-combed upper edge.
    const pineAtlas=(()=>{
      const sheet=document.createElement('canvas');sheet.width=mobile?512:1024;sheet.height=mobile?256:512;
      const ctx=sheet.getContext('2d');if(mobile)ctx.scale(.5,.5);let key=173;
      const r=()=>((key=(1664525*key+1013904223)>>>0)/4294967296);
      ctx.fillStyle='white';ctx.fillRect(0,0,14,14);
      for(let tile=0;tile<4;tile++){
        ctx.save();ctx.translate(512*(tile%2),256*(tile>>1));
        ctx.beginPath();ctx.rect(15,9,482,229);ctx.clip();
        const wash=(x,y,q,v,w,g)=>{
          const d=Math.max(.01,Math.hypot(q-x,v-y)),a=w*(v-y)/d,b=w*(x-q)/d;
          ctx.fillStyle='rgb('+g+','+g+','+g+')';ctx.beginPath();ctx.moveTo(x-a,y-b);
          ctx.quadraticCurveTo((q+x)*.5-a*.74,(v+y)*.5-b*.74-3,q,v);
          ctx.lineTo(x+a,y+b);ctx.closePath();ctx.fill();
        };
        // A tapered twig and uneven, directional tufts. The sunlit tips
        // separate over small gaps, leaving negative space between shoots.
        for(let tier=1;tier>=0;tier--){
          const n=[15,12,16,14][tile]-tier*3;
          for(let j=0;j<n;j++){
            let u=(j+.13+.74*r())/n,f=2*u-1;
            const x=99+311*u,y=134+29*f*f+20*Math.sin(8*u+tile*2.4)+tier*37+14*r();
            const sway=.72*f+.19*Math.sin(j*2.1)+.17*(tile-1.5);
            const L=61+39*r()+tile*2;
            const t=191+13*r(),b=255+(x-255)*.69;
            wash(250,215,b,t,5.4,65);
            wash(b,t,x,y,3.8,85);
            const value=157+33*r()-tier*46;
            for(let k=0;k<21;k++){
              const a=sway+.97*((k+r())/21-.5);
              const l=Math.min(y-13,L*(.5+.56*r()));
              const dx=l*Math.sin(a),dy=l*Math.cos(a);
              const pigment=Math.round(value+57*r());
              const x0=x+(r()-.5)*8,y0=y+13*r();
              const w=1.15+1.32*r(),bend=8*Math.sin(a)+5*r();
              ctx.fillStyle='rgb('+pigment+','+pigment+','+pigment+')';
              ctx.beginPath();ctx.moveTo(x0-w,y0);
              ctx.quadraticCurveTo(x0+.51*dx-bend-w,y0-.63*dy,x0+dx,y0-dy);
              ctx.quadraticCurveTo(x0+.51*dx-bend+w,y0-.63*dy,x0+w,y0);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }
      const tex=new T.CanvasTexture(sheet);tex.anisotropy=4;return tex;
    })();
    const pineMat=mat(0xffffff,{map:pineAtlas,vertexColors:true,alphaTest:.37,side:T.DoubleSide,roughness:.94});
    /* 松針、梅花貼到鏡頭前會整片擋住，靠太近就慢慢變透 */const near58=s=>{s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
{float dz58=1./gl_FragCoord.w;if(dz58<1.7&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(.55,1.7,dz58))discard;}`)};
    pineMat.onBeforeCompile=sh=>{near58(sh);
      sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>',`
        if(vUv.x>.014)gl_FragColor.rgb=gl_FragColor.rgb*.46+diffuseColor.rgb*.33;
        #include <tonemapping_fragment>`);
    };
    const uv52=new WeakMap();
    function foliageUV(P){
      if(!uv52.has(P))uv52.set(P,[]);
      const u=uv52.get(P);
      while(u.length<2*P.length/3)u.push(.006,.987);
      return u;
    }
    function sprayInk(P,C,I,x,y,z,w,d,seed,rich,shade){
      const uv=foliageUV(P),theta=1.71*seed,base=rich===2?.172:.075;
      const vigor=field(seed,5,731);
      const count=rich===2?6+Math.floor(3*vigor):rich?5+Math.floor(2*vigor):4;
      for(let j=0;j<count;j++){
        const a=theta+j*2.39,cs=Math.cos(a),sn=Math.sin(a),f=field(seed,j,512),tile=Math.floor(4*f)%4;
        const lateral=j===0?0:j===count-1?.21:j%2?.42:.56;
        const X=x+cs*w*lateral,Y=y+w*(.065-.24*lateral+.09*f-base),Z=z+sn*d*lateral;
        const span=w*(j===0?1.66:1.153+.39*f),rise=w*(j===0?.95:.49+.285*f)*(.89+.31*vigor),o=P.length/3;
        const tilt=j===0?.83:j===1?.31:.38+.33*field(j,seed,83);
        for(let b=0;b<=1;b++)for(let k=0;k<3;k++){
          let u=k/2,v=u-.5,dy=b-.24,off=(dy*tilt+.38*v*v+.21*v*(f-.5))*d;
          P.push(X+v*span*sn+off*cs,Y+dy*rise*(1.-.69*tilt)-w*.4*v*v+w*.149*v,Z-v*span*cs+off*sn);
          const c=shade*(.44+1.17*b)*(.68+.51*f);
          C.push((.049+.066*b)*c,(.142+.128*b)*c,(.124+.034*b)*c);
          uv.push(((tile%2)+.024+u*.952)*.5,1-((tile>>1)+.941-b*.918)*.5);
          if(b&&k){let i=o+k;I.push(i-1,i,i+3,i-1,i+3,i+2)}
        }
      }
    }

    const bark=batch(), needles=batch(true);
    function elderPine(x,z,seed,reedsPine,X,Z,heading,size){
      const rnd=(a,b)=>mix(a,b,(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const barkP=[],barkC=[],barkI=[],needleP=[],needleC=[],needleI=[];
      const stem=reedsPine?[[0,-.24,0],[.13,1.28,-.03],[.21,2.53,-.05],[-.18,3.65,.27],[-.72,4.68,.73],[-1.11,5.85,1.23],[-1.83,6.57,1.66],[-2.48,6.65,1.88]]:[[-.05,-.31,.02],[-.19,.84,.04],[-.50,2.04,.22],[-.35,3.13,.38],[.29,4.14,.29],[1.14,5.15,.05],[2.17,5.92,-.19],[3.11,6.54,-.28],[3.43,6.92,-.35]];
      const scar=new T.Color(0x6e543e), litBark=new T.Color(0x957960),shBark=new T.Color(0x4f4737),mossB=new T.Color(0x71805a);
      for(const m of [scar,litBark,shBark,mossB])m.convertSRGBToLinear();
      function tube(points,r0,r1,N,nSides,branchSeed,rootLeg=false){
        const curve=new T.CatmullRomCurve3(points.map(v=>V(...v))),frame=curve.computeFrenetFrames(N,false),start=barkP.length/3;
        for(let j=0;j<=N;j++){const u=j/N,pos=curve.getPointAt(u),A=frame.normals[j],B=frame.binormals[j];
          for(let i=0;i<nSides;i++){const a=i/nSides*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);
            const fluting=.061*Math.sin(i*3.+branchSeed+j*.23)+.087*Math.cos(a*3+j*.31+branchSeed);
            let r=mix(r1,r0,(1-u)**1.18)*(1+fluting);if(!rootLeg&&r0>.6)r*=1+.28*(1.-smooth(0,.16,u));
            const p=pos.clone().addScaledVector(A,c*r).addScaledVector(B,sn*r);
            barkP.push(p.x,p.y,p.z);
            const co=scar.clone().lerp(i%3?litBark:shBark,.18+.52*field(i*.84,j*.16+branchSeed,57)).lerp(mossB,.50*(1.-smooth(.15,1.53,p.y))*(.46+.54*sn*sn));barkC.push(co.r,co.g,co.b);
            if(j){const n=start+j*nSides+i,k0=start+(j-1)*nSides+i,n1=start+j*nSides+(i+1)%nSides,k1=start+(j-1)*nSides+(i+1)%nSides;barkI.push(k0,k1,n,n,k1,n1);}
          }
        }
      }
      const signature=field(x,z,873)*137.5;
      const spread=.86+.32*field(x,z,211),tint=.98+.31*field(x,z,381);
      function pad(x,y,z,w,d,hh,phase){
        sprayInk(needleP,needleC,needleI,x,y-.063,z,w*1.18*spread,d*1.06,phase+signature,2,tint);
      }
      tube(stem,.65,.05,mobile?12:16,mobile?7:9,2);
      for(let j=0;j<7;j++){
        const a=j*2.399+.17,d=rnd(1.3,2.52),xx=Math.cos(a)*d,zz=Math.sin(a)*d;
        tube([[0,.52,0],[xx*.18,.30,zz*.23],[xx*.48,.15+Math.sin(j)*.10,zz*.45],[xx,.02,zz]],.29,.024,4,5,j,true);
      }
      const limbs=reedsPine?[
        [[.18,1.82,-.07],[.97,2.34,-.31],[1.92,2.82,-.68],[3.6,2.99,-.67]],
        [[.04,3.02,.11],[.16,3.61,.96],[.35,3.82,1.94],[-.37,4.00,2.79]],
        [[-.27,3.84,.33],[-1.49,4.20,.30],[-2.45,4.26,-.07],[-4.1,4.45,-.46]],
        [[-.73,4.71,.75],[-.26,5.34,1.04],[.85,5.42,.53],[2.25,5.50,-.21]],
        [[-1.15,5.95,1.28],[-1.66,6.27,1.28],[-2.81,6.31,1.20],[-3.69,6.1,.89]]
      ]:[
        [[-.43,2.79,.24],[-1.44,3.27,.37],[-2.65,3.82,.12],[-4.64,4.33,-.26]],
        [[-.12,3.71,.31],[.29,4.16,1.10],[1.1,4.60,2.17],[2.28,5.,3.03]],
        [[.44,4.40,.15],[-.11,5.01,-.60],[-.86,5.39,-2.09],[-1.74,5.66,-2.85]],
        [[.92,4.86,.15],[2.02,5.02,.34],[3.11,5.27,.57],[4.18,5.50,.30]],
        [[1.71,5.61,-.1],[2.36,6.03,-.83],[3.22,6.15,-1.65],[4.71,6.57,-2.12]],
        [[2.41,6.12,-.21],[2.33,6.52,-.37],[1.71,6.84,-.26],[.94,7.03,-.23]],
        [[2.83,6.45,-.27],[3.29,6.76,.23],[3.89,7.01,.73],[4.81,7.22,1.30]]
      ];
      for(let i=0;i<limbs.length;i++){
        const L=limbs[i],end=L[3];
        const [bx,by,bz]=L[0],turn=(field(signature,i,906)-.5)*.87;
        const reach=.78+.42*field(signature,i,158),lift=(field(signature,i,487)-.5)*.89;
        for(let j=1;j<4;j++){
          const t=j/3,a=turn*t,dx=L[j][0]-bx,dz=L[j][2]-bz,m=mix(1,reach,t);
          L[j][0]=bx+m*(dx*Math.cos(a)-dz*Math.sin(a));
          L[j][1]+=lift*t*t;
          L[j][2]=bz+m*(dx*Math.sin(a)+dz*Math.cos(a));
        }
        tube(L,.26-i*.016,.041,mobile?6:8,5,3+i);
        for(let j=0;j<4;j++){
          const anc=L[j<2?2:3],sign=j%2?1:-1;
          const x2=anc[0]+rnd(.16,.57)*(anc[0]>0?1:-1),y2=anc[1]+rnd(.19,.34),z2=anc[2]+sign*rnd(.34,1.04);
          const xx=x2+rnd(.26,.63)*(anc[0]>0?1:-1),yy=y2+rnd(.07,.19),zz=z2+sign*rnd(.15,.39);
          tube([anc,[x2,y2,z2],[xx,yy,zz]],.079,.016,3,4,j+4*i);
          pad(xx,yy+.23,zz,rnd(.54,.95),rnd(.34,.73),rnd(.38,.68),i*.83+j);
          if(j<2)pad(x2-.1,y2+.35,z2-.16,rnd(.48,.71),rnd(.32,.63),.44,i+j*.23);
        }
        pad(end[0]-.10,end[1]+.38,end[2],1.16,.87,.75,i*.89);
      }
      if(reedsPine){pad(-2.51,6.80,1.71,.76,.81,.54,2.4);}else{pad(3.44,7.22,-.34,1.29,1.0,.89,.6);pad(2.89,7.16,-.69,.86,.64,.61,1.9);}
      const c=Math.cos(heading)*size,s=Math.sin(heading)*size;
      const groundY=surface(X,Z);
      function append(target,P,C,I,uv){
        const tone=new T.Color();
        let start;
        for(let i=0,j=0;i<P.length;i+=3,j+=2){
          let x=X+c*P[i]+s*P[i+2], z=Z-s*P[i]+c*P[i+2];
          let y=groundY+size*(P[i+1]-.12);
          if(P[i+1]<.60){
            // Follow the bank without stretching exposed roots down the cliff.
            for(let n=0;n<8&&surface(x,z)<groundY-.75;n++){x=mix(X,x,.9);z=mix(Z,z,.9);}
            y+=Math.min(0,surface(x,z)-groundY)*(1.-smooth(.13,.60,P[i+1]));
          }
          const ix=target.v(x,y,z,tone.setRGB(C[i],C[i+1],C[i+2]),1,uv?.[j],uv?.[j+1]);
          if(!i)start=ix;
        }
        for(const i of I)target.i.push(start+i);
      }
      append(bark,barkP,barkC,barkI);
      append(needles,needleP,needleC,needleI,foliageUV(needleP));
    }
    // 霧汀老松 by the ferry landing; 折梢風松 from the reed bank.
    elderPine(-10.15,42.59,565722130,false,-121.12,-175.76,1.03,.64);
    elderPine(55,-53,2470623870,true,-120.91,-184.36,2.56,.68);
    bark.finish('雲湖・盤根與分岔松枝',ink50(mat(0xffffff,{vertexColors:true,roughness:.91})));
    needles.finish('雲湖・臨風疊翠松針',pineMat,false);
  }
  pines();
  if(window.MZ_YUNHU_GATE)window.MZ_YUNHU_GATE(T,root,ground);
  return {root,ground,walk,floor};
}
window.MZ_YUNHU_TRAIL={shut:!!window.MZ_YUNHU_ON,hide:!!window.MZ_YUNHU_ON,x:X,y:Y,z:Z,path,center,walk,atEdge,clear,rim,banks,upland,build};
})();
