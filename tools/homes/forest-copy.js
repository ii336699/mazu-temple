/* 以下整段照搬森林地圖 v35/forest.js 的樹木程式，沒有改造型 */
const blend=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,t)=>{const q=clamp((t-a)/(b-a),0,1);return q*q*(3-2*q);};
const TAU=2*Math.PI;
function seeded(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);}

function geo(p,i,u,c){
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));
  if(i)o.setIndex(i);if(u)o.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(c)o.setAttribute('color',new T.Float32BufferAttribute(c,3));
  o.computeVertexNormals();return o;
 }
function barkV24(T,top,bottom,height,lean,phase){
 const g=new T.CylinderGeometry(top,bottom,height,9,5),v=g.attributes.position,C=[]
 for(let i=0;i<v.count;i++){
 let a=Math.atan2(v.getX(i),v.getZ(i)),t=.5+v.getY(i)/height
 let ridge=Math.cos(5*a+phase+1.12*t),root=Math.pow(1-t,6)
 let r=1+root*(.61+.47*ridge)+.048*ridge+.084*Math.sin(3*a-t*6)-.122*Math.sin(t*3.14)
 v.setXYZ(i,v.getX(i)*r+lean*t-.137*Math.sin(6.28*t),v.getY(i),v.getZ(i)*r+bottom*.172*Math.sin(t*6))
 let shade=.65+.38*Math.sin(t*3.9)+.093*ridge+.035*Math.cos(3*a+phase)
 C.push(shade*1.04,shade,shade*(1+.32*root))
 }
 g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g
}
function colorize(g,f){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++)c.push(...f(p.getX(i),p.getY(i),p.getZ(i)));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g;}
function bladePatch(kind,far=false){
  const p=[],n=[],ix=[];const count=far?5:kind==='fern'?9:kind==='reed'?9:7, rows=far?2:kind==='fern'?7:4;
  for(let j=0;j<count;j++){
   const a=j*2.399963,b=Math.sin(a),c=Math.cos(a),l=.29+.24*(.5+.5*Math.sin(j*8)),h=kind==='reed'?.68+.40*(j%3)/2:kind==='fern'?.26+.19*Math.cos(j*8):.28+.37*(.5+.5*Math.cos(j*5));
   for(let i=0;i<=rows;i++){
    const t=i/rows,d=l*t*(kind==='reed'?.42:1),Y=h*(1.59*t-(kind==='fern'?.71:.58)*t*t),
     width=(kind==='fern'?(.105*Math.sin(Math.PI*t)*(.66+.34*Math.cos(9*t*TAU))) : .046*(1-t)**.7)*((i===rows)?0:1);
    const base=p.length/3;
    for(let k=-1;k<=1;k++){
     const w=k*width;p.push(b*d+c*w,Y-.47*Math.abs(w),c*d-b*w);n.push(.40+.57*t,.45+.48*t,.35+.55*t);
    }
    if(i)ix.push(base-3,base,base-2,base-2,base,base+1,base-2,base+1,base-1,base-1,base+1,base+2);
   }
  }
  const g=geo(p,ix);g.setAttribute('color',new T.Float32BufferAttribute(n,3));return g;
 }
function canopyPrint(){
  const n=256,data=new Uint8Array(n*n*4),rnd=seeded(143201);
  function stroke(ch,x,y,len,width,angle,value,curl){
   const s=Math.sin(angle),c=Math.cos(angle),r=Math.ceil(Math.max(len,width)+2);
   for(let j=Math.floor(y)-r;j<=y+r;j++)for(let i=Math.floor(x)-r;i<=x+r;i++){
    const dx=i-x,dy=j-y,u=(c*dx+s*dy)/len;
    if(Math.abs(u)>1)continue;
    const v=(-s*dx+c*dy)/width+curl*(1-u*u);
    const edge=1-u*u-v*v*(ch?1.1-.43*u:1.+.48*u*u);
    if(edge<0)continue;
    const k=((j&255)*n+(i&255))*4+ch;
    const half=ch?.91+.14*u+.08*v:(v>0?1.1:.86)+.097*u;
    const rim=Math.min(1,edge*4);
    data[k]=Math.min(255,Math.round(value*half*(.73+.27*rim)));
    data[k+2]=Math.max(0,Math.min(255,(value-135)*2.4*(.68+.32*u)*rim));
   }
  }
  for(let k=0;k<n*n;k++)data[4*k]=data[4*k+1]=64;
  for(let pass=0;pass<3;pass++){
   for(let i=0;i<68;i++){
    const x=rnd()*n,y=rnd()*n,a=rnd()*Math.PI*2,r=17-pass*3+rnd()*5;
    const tone=73+pass*34+43*rnd();
    for(let j=0;j<5;j++){
     const b=a+(j-2)*.93+.3*rnd(),q=r*(.73+.31*rnd());
     stroke(0,x+Math.cos(b)*q*.8,y+Math.sin(b)*q*.8,q,q*(.44+.26*rnd()),b,tone+41*rnd()-17,rnd()*.39-.18);
    }
   }
   for(let i=0;i<112;i++){
    const x=n*rnd(),y=n*rnd(),a=rnd()*6.28,r=11-pass*2.4+rnd()*5,tone=65+36*pass+53*rnd();
    for(let j=0;j<5;j++){
     const b=a+j*1.25664+.22*rnd();
     stroke(1,x+Math.cos(b)*r*.77,y+Math.sin(b)*r*.77,r,r*(.69+.22*rnd()),b,tone+38*rnd()-16,.04);
    }
    stroke(1,x,y,r*.34,r*.31,a,tone*.65,0);
   }
  }
  // Repeat the same rounded five-lobe outline that breaks up the outer edge.
  // Let a few smaller leaves peek through between the larger clusters.
  for(let ch=0;ch<2;ch++)for(let i=0;i<104;i++){
   const x=rnd()*n,y=rnd()*n,a=rnd()*Math.PI*2,r=11+12*rnd();
   const value=86+110*rnd(),c=Math.cos(a),s=Math.sin(a);
   for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
    const u=(c*(k-x)+s*(j-y))/r,v=(c*(j-y)-s*(k-x))/r*1.16;
    const d=Math.min(u*u+v*v+.093,(u+.48)**2+(v-.09)**2,(u-.46)**2+(v-.19)**2,
      (u+.38)**2+(v+.4)**2+.045,(u-.25)**2+(v+.38)**2,(u+.08)**2+(v-.49)**2);
    if(d>.188)continue;
    const idx=4*((j&255)*n+(k&255))+ch;
    const col=value*(.96+.135*v+.056*u-.067*d);
    data[idx]=col;data[idx+2]=Math.max(0,(col-126)*1.83);
   }
  }
  // B stores a periodic field of five-lobed maple leaves. The old broadleaf
  // highlight is derived from R, freeing this channel without a second texture.
  for(let k=2;k<data.length;k+=4)data[k]=64;
  for(let i=0;i<162;i++){
   const x=rnd()*n,y=rnd()*n,r=14+11*rnd(),a=rnd()*Math.PI*2;
   const c=Math.cos(a),s=Math.sin(a),tone=89+120*rnd();
   for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
    const u=(c*(k-x)+s*(j-y))/r,v=1.07*(c*(j-y)-s*(k-x))/r;
    const t=Math.atan2(u,v),d=Math.hypot(u,v);
    if(d>.37+.49*Math.max(0,Math.cos(5*t))**2+.06*Math.cos(10*t))continue;
    data[4*((j&255)*n+(k&255))+2]=tone*(.97+.15*v-.07*d*d)+(u>0?7:-7);
   }
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
  tex.name='北岸｜葉叢、楓葉與櫻瓣';tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
 }
function crownBody(){
  const points=[],idx=[],n=8;
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
   const a=TAU*i/n+.18*j,r=[.55,.868,.64][j]*(1+.126*Math.sin(3*a+j)+.048*Math.cos(5*a-j));
   points.push(Math.cos(a)*r,[-.58,-.11,.46][j]+.105*Math.sin(5*a+2*j),Math.sin(a)*r);
   const k=j*n+i,l=j*n+(i+1)%n;
   if(j)idx.push(k-n,k,l,l,l-n,k-n);
   if(j===2)idx.push(k,3*n,l,i,(i+1)%n,3*n+1);
  }
  points.push(.16,.77,.03,-.18,-.76,.07);
  return colorize(geo(points,idx),(x,y,z)=>{
   const f=.78+.33*y+.103*Math.sin(x*6+y*4+z*5);
   return [f*(.98+.26*y),f,f*(1.07-.41*y)];
  });
 }
function fork(){
  const g=new T.CylinderGeometry(.19,.66,1,6,3,true),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const t=p.getY(i)+.5;p.setX(i,p.getX(i)+.48*Math.sin(t*3.142));p.setZ(i,p.getZ(i)-.25*Math.sin(t*6.28));
  }
  g.computeVertexNormals();return colorize(g,(x,y)=>[.72+.13*y,.70+.16*y,.65+.17*y]);
 }
function shrub(fine){
  const P=[],I=[],C=[],R=seeded(43199);
  function pt(x,y,z,l){
   P.push(x,y,z);C.push(l*(.84+.21*y),l,l*(1.14-.38*y));
   return P.length/3-1;
  }
  for(const [x,z,rx,rz,h] of [[-.09,-.12,.58,.5,.75],[-.46,.14,.38,.33,.43],[.394,.08,.43,.411,.51],[.032,.326,.33,.31,.32]]){
   const n=9,b=P.length/3;
   for(let j=0;j<4;j++)for(let i=0;i<n;i++){
    const a=i*TAU/n+.17*j+x,r=[.71,1,.76,.38][j]*(1+.064*Math.cos(3*a+z));
    pt(x+rx*r*Math.cos(a),[-.32,.26*h,.71*h,.948*h][j]+.019*Math.sin(4*a),z+rz*r*Math.sin(a),[.23,.49,.85,1.06][j]+.06*R());
    const q=b+j*n+i,l=b+j*n+(i+1)%n;
    if(j)I.push(q-n,q,l,l,l-n,q-n);
    if(j===3)I.push(q,b+4*n,l);
   }
   pt(x,h,z,1.14);
  }
  // Short rounded tips following the surface, with no exposed twig cards.
  if(fine)for(const [x,z,rx,rz,h] of [[-.09,-.12,.58,.5,.75],[-.46,.14,.38,.33,.43],[.394,.08,.43,.411,.51],[.032,.326,.33,.31,.32]]){
   for(let j=0;j<Math.round(54*h);j++){
    const a=j*2.4+x,t=.14+.83*R(),rad=Math.sqrt(1-t*t),s=.073+.039*R(),dx=Math.cos(a),dz=Math.sin(a);
    const u=x+rx*rad*dx,v=z+rz*rad*dz,y=h*(.23+.74*t);
    const l=.41+.72*t+R()*.14,b=pt(u-.03*dx,y-.038,v-.03*dz,l*.67);
    for(const [f,w,r] of [[.32,-.55,.8],[.81,-.44,1],[1,0,1.1],[.82,.42,1],[.31,.54,.88]])
     pt(u+s*(dx*f-w*dz),y+s*(.74*f+.19*w),v+s*(dz*f+w*dx),l*r);
    I.push(b,b+1,b+2,b,b+2,b+3,b,b+3,b+4,b,b+4,b+5);
   }
  }
  const g=geo(P,I);g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  const N=g.attributes.normal;
  for(let i=0;i<N.count;i++){
   const k=i*3,v=new T.Vector3(P[k],.14+P[k+1],P[k+2]).normalize();
   N.setXYZ(i,v.x,v.y,v.z);
  }
  return g;
 }
function bloom(distant=false){
  const p=[],ix=[],cs=[];
  const tri=(A,B,C,ar)=>{let k=p.length/3;p.push(...A,...B,...C);ix.push(k,k+1,k+2);cs.push(...ar,...ar,...ar);};
  for(let j=0;j<5;j++){const a=j*TAU/5,bb=(r,b,h)=>[r*Math.sin(a+b),h,r*Math.cos(a+b)];
   if(distant){
    tri([0,.318,0],bb(.124,-.45,.35),bb(.124,.45,.35),[.96,.89,.81]);continue;
   }
   tri(bb(.034,-.42,.316),bb(.111,-.46,.347),bb(.139,0,.357),[.94,.89,.84]);
   tri(bb(.034,-.42,.316),bb(.139,0,.357),bb(.111,.46,.347),[.87,.78,.68]);
   tri(bb(.034,-.42,.316),bb(.111,.46,.347),bb(.034,.42,.316),[.93,.86,.77]);
   tri([0,.334,0],bb(.044,-.63,.326),bb(.044,.63,.326),[1,.64,.27]);
  }
  for(let j=0;j<3;j++){const a=j*TAU/3,A=[.017*Math.cos(a),0,.017*Math.sin(a)],B=[.014*Math.cos(a+TAU/3),0,.014*Math.sin(a+TAU/3)],C=[0,.334,0];
   tri(A,B,C,[.28,.49,.18]);if(distant)continue;
   tri([0,.115,0],[.065*Math.cos(a-.34),.181,.065*Math.sin(a-.34)],[.11*Math.cos(a),.195,.11*Math.sin(a)],[.36,.57,.22]);
   tri([0,.115,0],[.11*Math.cos(a),.195,.11*Math.sin(a)],[.065*Math.cos(a+.34),.17,.065*Math.sin(a+.34)],[.36,.57,.22]);
  }
  const g=geo(p,ix);g.setAttribute('color',new T.Float32BufferAttribute(cs,3));return g;
 }
function slateGeometry(){const g=new T.SphereGeometry(1,9,6),v=g.attributes.position;
  for(let k=0;k<v.count;k++){const x=v.getX(k),y=v.getY(k),z=v.getZ(k),ang=Math.atan2(z,x),d=1+.147*Math.sin(3*ang+1.1)+.058*Math.cos(5*ang-4*y);
   v.setXYZ(k,x*d+.15*y,Math.max(-.46,y)*(1+.15*x)+.06*Math.sin(3*ang)*Math.max(0,y),z*d-.11*y);}
  g.computeVertexNormals();return colorize(g,(x,y,z)=>{let base=.66+.28*Math.max(0,y)+.044*Math.sin(3*x+2*z),moss=ss(.38,.89,y+.20*Math.sin(6*x)*Math.sin(5*z));return [base*(1-.18*moss),base+.023+.075*moss,base*(.97-.29*moss)];});
 }
const leafTone30=`
  vec3 leafTone30(vec3 pigment,float lum,float mapleKind,float frost,float height){
    vec3 low=pigment*vec3(.21,.31,.45)+vec3(.004,.009,.029);
    vec3 high=mix(pigment*1.41,vec3(1.,.89,.46),.28);
    if(pigment.r>pigment.g)high=mapleKind>.5?
      mix(pigment,vec3(1.,.51,.054),.47):mix(pigment,vec3(1.,.74,.78),.49);
    if(mapleKind>.5)low=pigment*vec3(.38,.25,.17)+vec3(.024,.003,.001);
    vec3 shade=lum<.5?mix(low,pigment,lum*2.):mix(pigment,high,2.*lum-1.);
    vec3 frostTip=mix(vec3(.39,.46,.61),vec3(.626,.713,.813),clamp(lum,0.,1.));
    return mix(shade,frostTip,frost*smoothstep(-.14,.72,height));
  }
 `;
const treePalette=[0x548b62,0x6e9b57,0x408464,0x88ac64,0x518767,0x7da45d];
 const groveTones=[treePalette,[0x448363,0x528f65,0x3c7260,0x71a872],[0x79a459,0x86af60,0x64985d,0xa6bd6b],[0x5c906c,0x709e69,0x4b8463,0x91b46c]];
 const petalPalette=[0xe48aaa,0xe88b98,0xd7829b,0xf4adad];
 const goldPalette=[0x91562a,0xb87930,0xd3983f,0xe9b955,0xeecc72];
 
const maple=[[0xa33420,0xcc4921,0xe76724,0xffb042],[0x902511,0xb72e19,0xd14d22,0xf47c28],[0xbc4821,0xe56e19,0xf09427,0xffcc53]];
 const ledgeMaple=[0xc73917,0x9e2716,0xe76c18,0xffb63b,0xed5215];
 