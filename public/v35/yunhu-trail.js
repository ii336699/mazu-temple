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
// Lower only the two nearest ridges behind the new bluff. Keep the seam
// where the old western grass meets the decorative backdrop unchanged.
function rim(x,z,y){
  if(x>=-108||x< -165||Math.abs(z-Z)>19)return y;
  const k=smooth(108,113,-x)*smooth(165,133,-x)*smooth(19,7,Math.abs(z-Z));
  return mix(y,Math.min(y,-1.1),k);
}
function build(T,group,baseGround,edgeX=-108){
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
    if(x<=-117.8)return Y;
    const base=baseAt(x,z);
    const lift=.038*smooth(-91.1,-92.4,x);
    return mix(base+lift,Y,smooth(101,117.8,-x));
  }
  const half=x=>1.37+.13*Math.sin(x*1.7)+.085*Math.sin(x*4.2)+.29*smooth(112,117,-x);
  const shelf=x=>2.73+2.36*smooth(112.6,120.5,-x)+.14*Math.sin(x*1.1);
  function surface(x,z){
    const d=z-center(x),a=Math.abs(d),b=shelf(x),y=level(x,z);
    if(a<=2.25&&x<=-92&&x>=-123)return y;
    const edge=smooth(b-.37,b+1.5,a);
    const foot=baseAt(x,z)-.13;
    const side=mix(foot,-4.1,smooth(108,115,-x));
    const bank=(.085*Math.cos(x*1.3+z)+.054*Math.sin(x*2.1-z*.6)+.065)*smooth(2.25,b,a);
    return mix(y+bank,side,Math.max(edge,smooth(-92,-90.8,x),smooth(-123,-124.8,x)));
  }
  const ground=(x,z)=>x>=-125&&x<=-91&&Math.abs(z-Z)<9?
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
  const ridge=batch(),stone=batch(),garden=batch(),tree=batch(true);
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
  const floor=ridge.finish('山徑・土坡與崖面',rockMat,false);floor.userData.floor=1;
  // Closed, irregular bevelled slabs and mossy stones, batched once.
  function rock(x,z,rx,rz,h,slab=false){
    const small=rx<.35,n=slab?10:small?5:7,off=rand()*TAU,turn=(rand()-.5)*.65;
    const shape=Array.from({length:n},(_,i)=>{
      const a=off+i/n*TAU,s=.84+rand()*.25,U=rx*Math.cos(a)*s,V=rz*Math.sin(a)*s;
      return [U*Math.cos(turn)-V*Math.sin(turn),U*Math.sin(turn)+V*Math.cos(turn),rand()];
    });
    const pigment=C(pick(slab?[0xb5a296,0xb7a79a,0xb6a698,0xb0a394]:[0x928477,0x8f8677,0x817975,0x9a917d,0x8a7970]));
    const moss=C(pick([0x8eac3e,0x98a83c,0x829d37,0x798e40]));
    const y=surface(x,z),slope=slab?(level(x+.05,z)-level(x-.05,z))*10:0;
    const rings=slab?[[1,-.9],[1,.21],[.90,.82],[.64,1]]:small?[[1,-.51],[.6,.76]]:[[.92,-1.55],[1,.34],[.81,.78],[.49,1]];
    let last;
    for(let j=0;j<rings.length;j++){
      const [r,height]=rings[j],row=[];
      for(let i=0;i<n;i++){
        const [dx,dz,q]=shape[i],s=r*(slab?1:.88+.17*q);
        const color=pigment.clone().lerp(moss,slab?(j===1&&q<.22?.5:0):smooth(1.1,2.7,j+q-.37)*.92);
        row.push(stone.v(x+dx*s,y+slope*dx*s+(height+(q-.5)*(slab?.13:.22))*h,z+dz*s,color,[.39,.66,.91,1.18][j]));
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
      if(socket(x,z)||Math.abs(x+122)<.75||(i%7===1&&x> -118)||(sign>0&&i%4===0))continue;
      rock(x,z,r*(.92+rand()*.41),r,r*(sign<0?.53+rand()*.89:.24+rand()*.59));
    }
    for(let i=0;i<27;i++){
      const x=-93-rand()*28.2,r=.06+rand()*.22,z=center(x)+sign*(half(x)+.13+r+.37*rand());
      if(!socket(x,z))rock(x,z,r,r*.74,r*.73);
    }
  }
  for(const [x,z,r,h] of [[-121.3,-184.8,1.7,2.05],[-119.7,-183.88,1.31,1.27],[-117.8,-183.25,1.15,1.19],[-121.6,-175.85,1.19,.63],[-120.5,-176.5,.95,.61],[-118.6,-176.91,.8,.48]])rock(x,z,r,r*.87,h);
  stone.finish('青石汀步・青苔山岩',rockMat);
  // Wild daisies and grass blades. All local to the route with one colour pass.
  const blades=[0x66882e,0x97ad31,0x9cb43a,0x7a982a,0x638735,0x98b941];
  function tuft(x,z,h,flower){
    const y=surface(x,z)-.036;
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
      if(!socket(a,b))tuft(a,b,.16+rand()*.21,k<2&&j%3!==0);
    }
  }
  garden.finish('迎風野菊・黃白花叢',gardenMat,false);
  // A gnarled pine on the exposed southern lip and a taller maple to the
  // north. Follow a transported frame so the two twisting trunks stay closed.
  function limb(x,y,z,points,bark){
    const segments=points[0][3]>.19?3:2,N=(points.length-1)*segments,S=points[0][3]>.19?8:5;
    const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(x+q[0],y+q[1],z+q[2])));
    const axis=new T.Vector3(1,0,0),color=C(bark);
    for(let j=0;j<=N;j++){
      const t=j/N,dir=curve.getTangent(t),p=curve.getPoint(t);
      const b=dir.clone().cross(axis).normalize();axis.crossVectors(b,dir).normalize();
      const m=Math.min(points.length-2,Math.floor(j/segments)),r=mix(points[m][3],points[m+1][3],j/segments-m);
      for(let i=0;i<S;i++){
        const a=TAU*i/S,c=Math.cos(a)*r,d=Math.sin(a)*r;
        const v=p.clone().addScaledVector(axis,c).addScaledVector(b,d);
        const k=tree.v(v.x,v.y,v.z,color,.76+.14*(i%3)+.15*t+.11*Math.cos(4*a+2*t));
        const h=i===0?k+S-1:k-1;
        if(j)tree.i.push(h-S,k-S,h,h,k-S,k);
      }
    }
  }
  // Scalloped boughs with light-catching, raised leaf tips. One opaque
  // silhouette per cluster keeps the pine legible against the bright sky.
  function bough(x,y,z,r,h,palette,isMaple){
    const col=C(pick(palette)),N=mobile?8:9,o=rand()*TAU;
    const bottom=tree.v(x,y-h*.69,z,col,.43);
    for(let j=0;j<3;j++){
      for(let i=0;i<N;i++){
        const a=i*TAU/N+o+Math.sin(j*3.2)*.09;
        const size=[.71,1,.57][j]*r*(.88+.19*rand()+.12*Math.sin(3*a));
        const px=x+size*.79*Math.cos(a),pz=z+size*Math.sin(a),py=y+h*([-.47,.21,.76][j]+.32*(rand()-.5));
        const k=tree.v(px,py,pz,col,[.46,.98,1.29][j]*(.8+.38*rand()));
        const l=i===0?k+N-1:k-1;
        if(!j)tree.i.push(bottom,l,k);
        else tree.i.push(l-N,l,k-N,k-N,l,k);
      }
    }
    const top=tree.v(x,y+h,z,col,1.28);
    for(let i=0;i<N;i++)tree.i.push(top,top-N+(i+1)%N,top-N+i);
    // A single masked card prints several needles or a lobed maple leaf.
    const count=mobile?10:16;
    for(let i=0;i<count;i++){
      const a=i*2.4+o,d=r*(.76+.16*rand()),height=(.08+.30*rand())*h;
      const px=x+.79*d*Math.cos(a),pz=z+d*Math.sin(a),py=y+height;
      const radius=isMaple?.208:.159,dx=radius*Math.sin(a+.25),dz=radius*Math.cos(a+.25);
      const atlas=isMaple?.5:0,tilt=radius*(rand()-.25);
      const corner=(u,v,g)=>tree.v(px+dx*u+v*.11*Math.cos(a),py+radius*v+tilt*u,pz-dz*u+v*.11*Math.sin(a),col,g,atlas+.25+.22*u,.5+.45*v);
      const a0=corner(-1,-1,.57),a1=corner(1,-1,.68),a2=corner(1,1,1.52),a3=corner(-1,1,1.27);
      tree.i.push(a0,a1,a2,a0,a2,a3);
    }
  }
  function specimen(x,z,maple){
    const y=surface(x,z)-.21,shade=maple?0x794436:0x75513b;
    const trunk=maple?
      [[0,-.2,0,.46],[.19,.85,-.22,.37],[.23,1.65,-.57,.32],[-.04,2.86,-.52,.24],[.21,3.77,.19,.19],[.05,4.76,.18,.118],[.39,5.53,.82,.062]]:
      [[0,-.2,0,.55],[.07,.76,.21,.39],[.24,1.25,.84,.35],[-.09,1.96,.88,.30],[-.14,2.56,1.55,.263],[.02,3.16,1.44,.19],[.15,3.65,.87,.17],[-.05,4.26,.52,.10],[.16,4.58,.04,.05]];
    limb(x,y,z,trunk,shade);
    for(let i=0;i<4;i++){
      const a=i*1.57+.3,dx=Math.cos(a),dz=Math.sin(a);
      limb(x,y,z,[[.05,.82,0,.2],[dx*.64,.47,dz*.44,.13],[dx,0,dz*.75,.025]],shade);
    }
    const clumps=maple?
      [[3,-.2,3.6,-2.17,1.27],[4,.22,4.02,1.49,1.16],[4,1.73,4.43,-.84,1.33],[4,-1.4,4.55,.11,1.6],[5,-.22,5.4,-1.48,1.65],[5,1.02,5.45,.39,1.38],[5,.05,5.88,1.28,1.43],[5,1.68,5.22,2.14,1.12]]:
      [[2,.28,1.77,2.33,1.02],[4,-.72,2.86,2.5,1.16],[5,.12,3.32,.04,1.01],[5,.72,3.51,1.86,.86],[6,-.45,3.84,-.74,1.07],[6,-.38,4.32,1.03,1.28],[7,.17,4.68,.15,1.09]];
    const palette=maple?[0xe06820,0xeb7722,0xed9829,0xcc4718,0xffac2e]:[0x739534,0x618339,0x446f34,0x68893a,0x507438];
    for(const [j,dx,H,dz,r] of clumps){
      const [a,b,c]=trunk[j];
      limb(x,y,z,[[a,b,c,.137],[mix(a,dx,.45),mix(b,H,.61)-.13,mix(c,dz,.45),.093],[dx,H,dz,.032]],shade);
      bough(x+dx,y+H,z+dz,r,r*(maple?.60:.33),palette,maple);
      for(let k=0;k<2;k++){
        const angle=k*Math.PI+rand()*3;
        bough(x+dx+Math.sin(angle)*r*.6,y+H+r*.09,z+dz+Math.cos(angle)*r*.64,r*.59,r*(maple?.46:.26),palette,maple);
      }
    }
  }
  specimen(-121.36,-175.96,false);specimen(-120.64,-184.49,true);
  // Two 64-pixel cutouts. The bottom-left corner remains opaque and is
  // sampled by the sculpted branches, so the whole grove stays one batch.
  const pixels=new Uint8Array(128*64*4);
  for(let j=0;j<64;j++)for(let i=0;i<128;i++){
    const x=((i%64)-31.5)/27,y=(j-31.5)/28,k=4*(j*128+i);
    const a=Math.atan2(x,y),r=Math.hypot(x,y);
    let inside=false;
    if(i>=64)inside=r<(.69+.26*Math.cos(7*a)+.05*Math.cos(21*a))*(1-.33*smooth(-.12,-.8,y));
    else for(let l=-4;l<=4;l++){
      const b=l*.227,U=x*Math.cos(b)-(y+.68)*Math.sin(b),V=(y+.68)*Math.cos(b)+x*Math.sin(b);
      const t=V/(1.55-.16*Math.abs(l)+.09*Math.cos(7*l));
      if(t>0&&t<1&&Math.abs(U)<.089*Math.sin(Math.PI*t)**.69)inside=true;
    }
    const white=i<4&&j<4;
    pixels[k]=pixels[k+1]=pixels[k+2]=white?255:202+42*y+9*Math.cos(7*a);
    pixels[k+3]=inside||white?255:0;
  }
  const tips=new T.DataTexture(pixels,128,64,T.RGBAFormat);
  tips.magFilter=tips.minFilter=T.LinearFilter;tips.needsUpdate=true;
  const treeMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:tips,alphaTest:.51});
  tree.finish('崖松與丹楓',treeMat);
  if(window.MZ_YUNHU_GATE)window.MZ_YUNHU_GATE(T,root,ground);
  return {root,ground,walk,floor};
}
window.MZ_YUNHU_TRAIL={x:X,y:Y,z:Z,path,center,walk,atEdge,clear,rim,build};
})();
