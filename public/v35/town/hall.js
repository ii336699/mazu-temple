async function hall24(T,scene,read){
 const V=(...p)=>new T.Vector3(...p),emit7={value:0},glow7=()=>{},wash9=()=>{}
 let copy23;const load=async f=>{const a=await read(f);return new Promise((ok,no)=>new T.GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(a,'',ok,no))}
 const g=await load('hall0.glb?v=35.5')
function sakura(){
let seed=31817;const Math=Object.create(window.Math);Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
let WT={x:10.5,z:24.5};function cvs(w,h,fn){let cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);let t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return t}
function cyl(a,b,h,m,x,y,z,g,n){let o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);g.add(o);o.position.set(x,y,z);return o}
{ const g=new T.Group(); g.position.set(WT.x,0,WT.z); scene.add(g);
  /* 許願樹: a big old cherry tree (櫻花樹). Gnarled, clearly visible branches (tapered tubes that fork again and again),
     and clouds of pink blossom clusters at the branch ends. All bark is one mesh and all blossom one batch. */
  const R=(a,b)=>a+Math.random()*(b-a);
  const barkTex=cvs(64,256,(x,w,h)=>{ x.fillStyle="#3a2a26"; x.fillRect(0,0,w,h); for(let k=0;k<70;k++){ const v=30+Math.random()*40; x.fillStyle=`rgba(${v},${v*.75|0},${v*.7|0},.8)`; x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,4+Math.random()*30); }
    for(let y=0;y<h;y+=10+Math.random()*14){ x.fillStyle="rgba(140,110,100,.35)"; x.fillRect(0,y,w,1.5); } }); barkTex.wrapS=barkTex.wrapT=T.RepeatWrapping;
  const bark=new T.MeshStandardMaterial({map:barkTex,roughness:.95});
  const parts=[], tips=[];
  const branch=(p0,dir,len,r0,r1,depth)=>{ const pts=[p0.clone()]; let d=dir.clone(), p=p0.clone(); for(let k=1;k<=4;k++){ d.add(new T.Vector3(R(-.28,.28),R(-.12,.16),R(-.28,.28))).normalize(); p=p.clone().addScaledVector(d,len/4); pts.push(p); }
    const curve=new T.CatmullRomCurve3(pts), seg=depth<2?10:6, rad=depth<2?9:6, tg=new T.TubeGeometry(curve,seg,1,rad,false), P=tg.attributes.position, c=new T.Vector3(), v=new T.Vector3();
    for(let si=0;si<=seg;si++){ curve.getPointAt(si/seg,c); const rr=r0+(r1-r0)*(si/seg); for(let k=0;k<=rad;k++){ const idx=si*(rad+1)+k; v.fromBufferAttribute(P,idx).sub(c).multiplyScalar(rr).add(c); P.setXYZ(idx,v.x,v.y,v.z); } }
    tg.computeVertexNormals(); parts.push(tg.toNonIndexed());
    const end=pts[4], endDir=end.clone().sub(pts[3]).normalize();
    if(depth<4){ const jb=new T.SphereGeometry(r1*1.01,depth<2?9:6,depth<2?7:4).toNonIndexed(); jb.translate(end.x,end.y,end.z); parts.push(jb); } /* 分岔的地方補圓，枝和枝之間不會裂開（12/25 21:08 主委） */
    if(depth>=4){ tips.push(end); tips.push(pts[3]); return; }
    const kids=depth===0?4:depth<3?3:2;
    for(let k=0;k<kids;k++){ const a=(k/kids)*Math.PI*2+R(-.5,.5), spread=depth===0?R(.75,1.05):R(.5,.85);
      const nd=endDir.clone().multiplyScalar(Math.cos(spread)).add(new T.Vector3(Math.cos(a),R(.05,.35),Math.sin(a)).normalize().multiplyScalar(Math.sin(spread))).normalize();
      if(depth>=1) nd.y=Math.max(nd.y,-.15)+ (depth>=2?-.05:.05);   // older cherries spread wide and a little drooping
      branch(end,nd,len*R(.62,.78),r1,r1*.6,depth+1); }
    if(depth>=2) tips.push(pts[2]); };
  branch(new T.Vector3(0,0,0),new T.Vector3(.08,1,0).normalize(),3.4,.62,.4,0);
  // merge every piece of bark into one geometry
  { let n=0; parts.forEach(q=>n+=q.attributes.position.count); const pos=new Float32Array(n*3), nor=new Float32Array(n*3), uv=new Float32Array(n*2); let o=0;
    parts.forEach(q=>{ pos.set(q.attributes.position.array,o*3); nor.set(q.attributes.normal.array,o*3); uv.set(q.attributes.uv.array,o*2); o+=q.attributes.position.count; q.dispose(); });
    const bg=new T.BufferGeometry(); bg.setAttribute("position",new T.BufferAttribute(pos,3)); bg.setAttribute("normal",new T.BufferAttribute(nor,3)); bg.setAttribute("uv",new T.BufferAttribute(uv,2)); barkTex.repeat.set(2,3);
    g.add(new T.Mesh(bg,bark)); }
  // flared roots at the foot of the trunk
  for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+R(-.2,.2), rt=cyl(.08,.26,1.3,bark,Math.cos(a)*.55,.12,Math.sin(a)*.55,g,6); rt.rotation.z=Math.cos(a)*1.25; rt.rotation.x=-Math.sin(a)*1.25; }
  
   /* 花圃 on the stone base, round the trunk of the cherry tree */
  // blossom: little five-petal flowers drawn on a card, many cards per branch end, facing every way
  const bloomTex=cvs(128,128,(x,w,h)=>{ x.clearRect(0,0,w,h); for(let k=0;k<26;k++){ const cx=16+Math.random()*96, cy=16+Math.random()*96, r=5+Math.random()*7; const pk=["#ffd3e2","#ffb8d0","#ffc6da","#fbe7ef","#ff9fc0"][k%5];
      for(let q=0;q<5;q++){ const a=q/5*Math.PI*2; x.fillStyle=pk; x.beginPath(); x.ellipse(cx+Math.cos(a)*r*.55,cy+Math.sin(a)*r*.55,r*.55,r*.4,a,0,7); x.fill(); } x.fillStyle="#d4567c"; x.beginPath(); x.arc(cx,cy,r*.22,0,7); x.fill(); } });
  const bloomMat=new T.MeshStandardMaterial({map:bloomTex,alphaTest:.45,side:T.DoubleSide,roughness:.8,emissive:new T.Color("#5a2236"),emissiveMap:bloomTex}); bloomMat.onBeforeCompile=sh=>{ if(typeof swayPatch==="function") swayPatch(sh,1.5,.035); }; bloomMat.customProgramCacheKey=()=>"wishsway";
  const N=Math.min(1400,tips.length*14), bl=new T.InstancedMesh(new T.PlaneGeometry(.95,.95),bloomMat,N), m4=new T.Matrix4(), q=new T.Quaternion(), e=new T.Euler(), sc=new T.Vector3();
  for(let k=0;k<N;k++){ const t=tips[k%tips.length]; e.set(R(0,6.3),R(0,6.3),R(0,6.3)); q.setFromEuler(e); const z=R(.7,1.25); m4.compose(new T.Vector3(t.x+R(-.75,.75),t.y+R(-.45,.55),t.z+R(-.75,.75)),q,sc.set(z,z,z)); bl.setMatrixAt(k,m4); }
g.add(bl);g.name='廟埕許願櫻';g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 // Share the original bark and flower geometry. r128's InstancedMesh.clone
 // does not retain the instance matrices, so bind them explicitly.
 for(const [x,z,h,a] of [[-35.8,-32.1,.8,.39],[-39.5,-23.5,.92,2.4],[-41,-33.2,.62,4.1],
  [38.7,16.4,.84,3.4],[39,27,.66,5.1],[39.2,39.7,.92,2.8],[42.5,21,.9,2.1],[44,32.6,.8,.1],[43,45.2,.73,4.1]]){
  const tree=new T.Group();tree.name='參道櫻花';tree.position.set(x,0,z);tree.scale.set(h,h*(1+.09*Math.sin(a)),h);tree.rotation.y=a
  for(const part of g.children){
   if(part===bl){
    const flowers=new T.InstancedMesh(bl.geometry,bloomMat,N)
    flowers.instanceMatrix=bl.instanceMatrix;flowers.frustumCulled=false;flowers.receiveShadow=true
    tree.add(flowers)
   }else tree.add(part.clone())
  }
  scene.add(tree)
 }
}}
function signs(){
 const cv=document.createElement('canvas');cv.width=256;cv.height=128
 const ctx=cv.getContext('2d');ctx.fillStyle='#42272a';ctx.fillRect(0,0,256,128)
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 58px "Noto Serif CJK TC","Songti TC",serif'
 for(let k=0;k<2;k++){
 const text=k?'殿昌文':'祠德福';ctx.fillStyle='#ffe297'
 for(let j=0;j<3;j++)ctx.fillText(text[j],49+79*j,31+64*k,120)
 }
 const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
 const mat=new T.MeshBasicMaterial({map:tex})
 for(let k=0;k<2;k++){let g=new T.PlaneGeometry(2.04,.523),uv=g.attributes.uv;for(let j=0;j<4;j++)uv.setY(j,(uv.getY(j)+1-k)*.5)
 let m=new T.Mesh(g,mat);m.position.set(k?15.2:-15.2,3.438,10.962);scene.add(m)}
}

function remake(root){
const cuts={"Art_peach_46122": [180, 22446, 27354, 32850, 37620, 41334], "Art_red_32244": [16005, 16257], "Art_gold_77922": [24876, 25146, 25728, 25962, 33846, 34254, 47910, 48498, 48672, 49260, 61140, 61740, 61920, 62508, 66606, 66966, 70416, 70488, 72882, 72990, 77226, 77514, 77634, 77922], "Art_jade_38640": [5730, 7530, 9486, 11868, 12108, 12708, 18588, 20712, 35184, 37308], "Art_butter_22872": [0, 10434, 16608, 18498, 20070, 21312], "Art_sand_66774": [0, 1224, 1332, 2424, 2526, 4470, 5844, 6936, 7038, 8976, 24810, 26040, 29166, 31560, 32556, 35430, 38184, 41448, 42354, 45246, 48474, 48762, 48996, 49284, 58806, 59094, 63978, 64518], "Art_foam_17772": [0, 2412, 4002, 5886, 7410, 10590], "Art_sea_5412": [0, 714], "Art_coral_8934": [4794, 5394, 6180, 6798, 7566, 8172], "ochre wall_54": [0, 54], "celadon_54": [0, 54], "Art_ox_25665": [1332, 1386, 2124, 2178, 3462, 3516, 4266, 4320, 6024, 6144, 7158, 7212, 8238, 8295, 9159, 9279, 10305, 10362, 11376, 11433, 12363, 12483, 24555, 24591]}
root.traverse(o=>{
 if(!o.isMesh||!o.geometry.index)return
 let g=o.geometry,k=o.material.name+'_'+g.index.count,cut=cuts[k];if(!cut)return
 let idx=g.index.array,start=0,out=[]
 for(let j=0;j<cut.length;j+=2){
 for(let i=start;i<cut[j];i++)out.push(idx[i]);start=cut[j+1]}
 for(let i=start;i<idx.length;i++)out.push(idx[i])
 if(out.length)g.setIndex(out);else o.visible=false
})
const red=0xa33321,lac=0x752923,ink=0x243b39,sand=0xf6d7a1,ivory=0xffe4ac,brass=0xd39139,clay=0xb65a39,slate=0x604133,wood=0x9a4d29
const verts=[],norms=[],colors=[],indices=[]
function add(g,c){
 let n=verts.length/3,C=new T.Color(c).convertSRGBToLinear()
 if(g.index){for(let j of g.index.array)indices.push(n+j)}
 else for(let j=0;j<g.attributes.position.count;j++)indices.push(n+j)
 verts.push(...g.attributes.position.array);norms.push(...g.attributes.normal.array)
 for(let j=0;j<g.attributes.position.count;j++)colors.push(C.r,C.g,C.b)
}
function B(c,x,y,z,w,h,d,a=0){add(new T.BoxBufferGeometry(w,h,d).rotateZ(a).translate(x,y,z),c)}
function rod(c,p,q,r,n=10){
 let v=V(...p),u=V(...q),m=u.clone().lerp(v,.5),g=new T.CylinderBufferGeometry(r,r,v.distanceTo(u),n)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),u.sub(v).normalize())));g.translate(...m.toArray());add(g,c)
}
function beam(c,p,q,w,d){
 let v=V(...p),u=V(...q),m=u.clone().lerp(v,.5),g=new T.BoxBufferGeometry(w,v.distanceTo(u),d)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),u.sub(v).normalize())));g.translate(...m.toArray());add(g,c)
}
function panel(c,x,y,z,w,h){
 B(red,x,y,z,w,h,.07)
 for(let s of [-1,1]){
 B(brass,x,y+s*h*.455,z+.045,w,.039,.041)
 B(brass,x+s*w*.48,y,z+.045,.044,h,.041)
 }
}
function bamboo(x,y,z,R){
 for(let t=-3;t<=3;t++){
 let xx=x+t*R*.256,h=R*Math.sqrt(1-(t*.256)**2)
 rod(wood,[xx,y-h,z],[xx,y+h,z],R*.046)
 for(let j of [-1,1]){
 let cy=y+j*(t%2?.405:.265)*R
 rod(brass,[xx,cy-.036,z],[xx,cy+.036,z],R*.058)
 }}
 for(let j of [-1,1])B(brass,x,y+j*R*.548,z-.052,1.674*R,.059,.073)
}
for(let s of [-1,1]){
 bamboo(19.987*s,2.472,11.022,1.205)
 bamboo(9.675*s,3.413,15.674,1.24)
 // relief panels with staggered brick and stepped border
 let xx=s*3.425
 for(let j of [-1,1]){
  B(red,xx+j*1.112,3.41,15.484,.058,2.987,.086)
  B(red,xx,3.41+j*1.466,15.484,2.21,.059,.086)
  for(let k of [-1,1]){
   B(brass,xx+j*.84,3.41+k*1.15,15.525,.072,.46,.042)
   B(brass,xx+j*.647,3.41+k*.956,15.525,.45,.066,.042)
  }
 }
 B(lac,xx,3.407,15.474,1.13,1.13,.1,Math.PI/4)
 B(brass,xx,3.407,15.538,1.026,1.026,.055,Math.PI/4)
 B(red,xx,3.407,15.579,.926,.926,.039,Math.PI/4)
 for(let j of [-1,1]){
  B(brass,xx+j*.223,3.405,15.621,.052,.504,.04)
  B(brass,xx,3.405+j*.223,15.621,.5,.059,.042)
 }
 B(brass,xx,3.405,15.62,.14,.14,.048,Math.PI/4)
 for(let upper of [false,true]){
  let Y=upper?8.55:7.05,W=upper?7.55:13.84,l=upper?0:6.26
  let width=W-l-.66,mid=s*(width/2+l)
  for(let [dy,col,h,depth] of [[-.4,lac,.425,2.49],[-.685,red,.158,2.36],[-.798,brass,.068,2.32],[-.932,ink,.23,2.26],[-1.111,red,.126,2.19],[-1.234,brass,.067,2.1]]){
   B(col,mid,Y+dy,16.41,width,h,depth)
  }
  for(let j=0;j<4;j++){
   let y=Y-1.30+j*.229,dep=1.53+j*.391
   B([lac,ink,red,lac][j],s*(W-1.147+j*.143),y,16.327,.495+j*.166,.213,dep)
   for(let f of [-1,1])B(brass,s*(W-.881+j*.222),y,16.327+f*(dep*.5-.246),.06,.116,.123)
  }
  for(let i=0;i<5;i++){
   let z=15.465+i*.489,x=s*(W-.424)
   B(lac,x,Y-.457,z,.947,.193,.175)
   B(brass,s*(W+.054),Y-.457,z,.047,.12,.12)
  }
 }
 // sloping gable cut back to the wall, exposed timber beyond it
 for(let upper of [false,true]){
  let W=upper?7.55:13.84,U=upper?0:6.26,L=upper?11.65:10.22,H=upper?5.39:4.39,Y=upper?8.55:7.05,X=upper?6.91:12.28,mid=8.13
  function roof(x,d){let u=(x-U)/(W-U),t=Math.min(1,Math.abs(d)/(L+.24*u**5));return Y+H*(1-t)**1.49+(.17*u**2+.59*u**5+.91*u**10)*(1-.74*t)}
  let limit=upper?8.28:6.92,floor=upper?8.16:6.53
  let P=[],N=28
  for(let k=0;k<=N;k++){
   let d=(2*k/N-1)*limit
   P.push([X*s,roof(X,d)-.094,mid+d])
  }
  let g=new T.BufferGeometry(),a=[]
  for(let j=0;j<N;j++){
   let p=P[j],q=P[j+1],b=[s*X,floor,p[2]],c=[s*X,floor,q[2]]
   a.push(...p,...q,...b,...q,...c,...b)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();add(g,sand)
  for(let k=0;k<N;k++){
   let p=P[k],q=P[k+1]
   beam(red,[s*(X+.038),p[1]-.148,p[2]],[s*(X+.038),q[1]-.148,q[2]],.17,.237)
  }
  for(let k=-4;k<=4;k++){
   let d=k*limit/4,zz=mid+d,h=roof(X,d)-.19
   B(lac,s*(X+.064),(h+floor)/2,zz,.172,h-floor,.183)
   let len=W-X+.039
   rod(wood,[s*(X-.04),h-.26,zz],[s*(W+.06),h-.26,zz],.135)
   rod(brass,[s*(W+.05),h-.26,zz],[s*(W+.102),h-.26,zz],.102)
  }
  for(let j=0;j<3;j++){
   let y=floor+.18+j*1.26,end=limit
   while(end>0&&roof(X,end)<y+.23)end-=.05
   if(end>.12)B(j?red:lac,s*(X+.079),y,mid,.226,.185,end*2)
  }
  for(let k=0;k<6;k++){
   let d=limit-.05+k*(L-limit+.12)/5
   let h=roof(X,d)-.31
   beam(wood,[s*(X-1.41),h-.2,mid+d],[s*(W-.061),roof(W,d)-.34,mid+d],.129,.142)
  }
  for(let j=0;j<4;j++){
   let x=W-.41-j*.391
   for(let k=0;k<8;k++){
    let d=limit-1.34+(L-limit+1.32)*k/8,e=d+(L-limit+1.32)/8
    beam(lac,[s*x,roof(x,d)-.224,mid+d],[s*x,roof(x,e)-.224,mid+e],.116,.13)
   }
  }
  // short staggered runs below the eaves
  for(let k=-4;k<4;k++){
   let step=limit/4,zz=mid+(k+.5)*step
   if(roof(X,Math.max(Math.abs(k),Math.abs(k+1))*step)<floor+1.42)continue
   for(let j=0;j<3;j++){
    let spans=j===1?[.25,.5,.25]:[.5,.5],start=zz-step/2+.128
    for(let v of spans){
     let width=(step-.256)*v
     B(j===1?0xb7573c:0xc46a4b,s*(X+.022),floor+.469+j*.237,start+width*.5,.051,.214,width-.029)
     start+=width
    }
   }
  }
  let x=s*(X-.17),z=mid+limit
  B(red,x,floor-.236,z,.31,.903,.394)
  for(let k=0;k<4;k++){
   const d=.645+.328*k, end=z+.146*k+d/2, start=Math.max(14.95,end-d)
   B(k%2?red:ink,x,floor-.07+.191*k,(start+end)/2,.57+.246*k,.158,end-start)
  }
 }
 for(let x of [3.9,8.6]){
  for(let i of [-1,1])B(brass,s*x+i*.36,6.238,18.215,.49,.07,.077,i*.39)
 }
}
// Cut the former ridge sculptures from the batched surfaces.
root.updateMatrixWorld(true)
root.traverse(o=>{
 if(!o.isMesh)return
 let g=o.geometry,p=g.attributes.position,N=o.material.name
 if(N==="Material_184"){const bronze=o.material.clone();bronze.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\nfloat patina=dot(diffuseColor.rgb,vec3(.333));diffuseColor.rgb=vec3(.126,.067,.028)+min(patina,.32)*vec3(.55,.39,.21);")};bronze.roughness=.59;o.material=bronze}
 if(N==="Material_213"||o.name==="M1140"||N==="Material_214"){o.visible=false;return}
 if(N==='pine'||N==='Art_sea'||N==='Art_jade'){
 let m=o.material.clone()
 if(N==='pine')m.color.setHex(0xb45731).convertSRGBToLinear()
 else{
 m.onBeforeCompile=h=>{h.vertexShader='varying vec3 aw15;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n aw15=(modelMatrix*vec4(position,1.)).xyz;')
 h.fragmentShader='varying vec3 aw15;\n'+h.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(aw15.x>11.65 && aw15.y>5.12 && aw15.z<12.5)diffuseColor.rgb=vec3(.74,.181,.058);')}
 }
 o.material=m
 }
 if(!g.index||['flame','fired','apricot','Cloud','Art_nut'].includes(N))return
 let a=g.index.array,b=[],q=new T.Vector3(),c=q.clone()
 for(let i=0;i<a.length;i+=3){
 c.set(0,0,0)
 for(let j=0;j<3;j++)c.add(q.fromBufferAttribute(p,a[i+j]))
 c.multiplyScalar(1/3).applyMatrix4(o.matrixWorld)
 let x=Math.abs(c.x)
 if(N==='Art_red'&&Math.abs(c.z+7)<.18&&c.y>.075&&x>11.94&&[0,1,2].every(j=>Math.abs(q.fromBufferAttribute(p,a[i+j]).applyMatrix4(o.matrixWorld).z+7)<.18))continue
 if(x>12&&x<23.4&&Math.abs(c.z+11.06)<.31&&c.y<5.49&&[0,1,2].every(j=>Math.abs(q.fromBufferAttribute(p,a[i+j]).applyMatrix4(o.matrixWorld).z+11.06)<.36))continue
 if((N==="Art_leaf"||N==="grass")&&(x>24.8||c.y<-.1||(x>22.99&&c.z> -48&&c.z<15.2&&c.y<6.2)))continue
 if((N==="Art_leaf"||N==="grass")&&x<2.3&&c.y>14.8&&Math.abs(c.z-8.13)<1.2) continue
 if(x<2.6&&c.y>14.148&&Math.abs(c.z-8.14)<.95)continue
 if(x<7.53&&Math.abs(c.z-8.14)<1.25&&c.y>14.55+1.1*(x/7.55)**5)continue
 b.push(a[i],a[i+1],a[i+2])
 }
 if(!b.length)o.visible=false
 else if(b.length<a.length)g.setIndex(b)
})
{
let X=0,Y=0,s=1,Z=8.13
const gold=0xe5ab47,black=0x32212a,skin=0xe7ad81,white=0xffe4bb,jade=0x18746b,ochre=0xda8421,red=0xab3226,blue=0x223445
function bead(c,x,y,z,w,h=w,d=w,a=0,n=9){
 add(new T.SphereGeometry(1,n,Math.max(5,n>>1)).scale(w,h,d).rotateZ(a*s).translate(X+x*s,Y+y,Z+z),c)
}
function line(c,r,v,n=6){
 let path=new T.CatmullRomCurve3(v.map(([x,y,z])=>V(X+x*s,Y+y,Z+z)))
 add(new T.TubeGeometry(path,Math.max(4,v.length*2),r,n,false),c)
}
function turn(c,profile,k=1){
 add(new T.LatheGeometry(profile.map(([y,x])=>new T.Vector2(x,y)),20).scale(1,1,k).translate(X,Y,Z),c)
}
for(let i=-1;i<=1;i++){
 X=i*1.329-.048;Y=15.61;
 turn(0x235452,[[-.25,.29],[-.14,.385],[-.089,.498],[-.053,.501],[.01,.414],[.063,.399]])
 turn(gold,[[-.111,.468],[-.084,.507],[-.064,.507]])
 let robe=[0xd88a21,0xa3291d,0x17645d][i+1],edge=[0x953621,0x492034,0x142f3b][i+1],hair=i<0?white:black
 turn(edge,[[0,.015],[.09,.455],[.18,.48],[.235,.44],[.24,0]])
 turn(gold,[[.125,.46],[.17,.49],[.184,.489],[.21,.46]])
 turn(robe,[[.21,.41],[.325,.42],[.87,.285],[1.12,.32],[1.23,.352],[1.35,.162],[1.36,0]],.76)
 turn(edge,[[.23,.411],[.29,.432],[.333,.423]],.77)
 turn(gold,[[.311,.425],[.34,.421]],.78)
 turn(edge,[[.82,.31],[.879,.312],[.917,.298]],.85)
 for(let j=-2;j<=2;j++){
 let a=j*.134
 line(gold,.009,[[a,.335,.31-.64*a*a],[a*.8,.51,.28-.53*a*a],[a*.45,.836,.232-.35*a*a]])
 bead(gold,a*.83,.873,.267-.72*a*a,.038,.029,.017)
 }
 for(let j of [-1,1]){
 line(gold,.026,[[.19*j,1.332,.052],[.208*j,1.258,.175],[-.055*j,1.021,.26]])
 bead(robe,j*.342,1.042,.075,.154,.307,.159,.21*j)
 bead(robe,j*.323,.945,.213,.183,.234,.152,-j*.55)
 line(edge,.075,[[.346*j,.85,.28],[.322*j,1.04,.343],[.203*j,1.137,.337]])
 line(gold,.022,[[.333*j,.817,.344],[.291*j,1.041,.413],[.209*j,1.12,.393]])
 bead(skin,j*.185,1.079,.399,.106,.075,.065,-j*.1)
 bead(skin,j*.214,1.507,0,.048,.077,.048)
 }
 bead(skin,0,1.57,0,.228,i<0?.344:.257,.207,0,18)
 bead(skin,0,1.515,.196,.035,.048,.034)
 for(let j of [-1,1]){
 line(hair,.017,[[.029*j,1.61,.207],[.102*j,1.637,.188],[.188*j,1.593,.129]])
 line(black,.0095,[[.041*j,1.572,.209],[.092*j,1.562,.198],[.14*j,1.579,.168]])
 bead(hair,.119*j,1.393,.128,.086,.161,.077,-j*.39)
 bead(hair,.082*j,1.447,.204,.101,.034,.039,-j*.34)
 bead(0x8f4227,0,1.422,.209,.04,.013,.016)
 }
 for(let j=-2;j<=2;j++){
 bead(hair,j*.044,1.267+Math.abs(j)*.043,.216-j*j*.009,.056,.146+.043*(i===1),.069,-.07*j)
 }
 if(i===-1){
 bead(0xec6c62,0,1.073,.462,.149,.127,.119)
 bead(0xcf3544,.031,1.161,.452,.085,.087,.082,-.36)
 for(let j of [-1,1])bead(jade,.087*j,1.01,.517,.103,.031,.035,.35*j)
 line(0x763620,.029,[[-.462,.019,.26],[-.461,1.03,.196],[-.56,1.591,.24],[-.475,1.66,.21],[-.451,1.585,.214]])
 }else{
 turn(edge,[[1.655,.23],[1.723,.263],[1.78,.22],[1.933,.213],[1.97,.156],[1.974,0]])
 turn(gold,[[1.701,.257],[1.726,.267],[1.747,.246]])
 bead(gold,0,1.801,.232,.065,.08,.037)
 bead(jade,0,1.801,.257,.046,.054,.024)
 for(let j of [-1,1]){
 if(i===0){
 for(let k=0;k<3;k++)bead(ochre,j*(.093+k*.093),1.948-k*.061,.061,.061,.177-k*.015,.052,-j*(.28+k*.29))
 line(gold,.021,[[.18*j,1.692,.17],[.281*j,1.79,.135],[.335*j,1.898,.093]])
 bead(gold,.249*j,1.59,.078,.019,.116,.019)
 }else bead(blue,j*.322,1.783,.01,.206,.047,.032,j*.21)
 }
 if(i===0){
 bead(gold,0,1.059,.454,.151,.078,.09)
 for(let j of [-1,1])bead(gold,.108*j,1.07,.441,.067,.101,.052,-j*.705)
 }else B(white,X,Y+1.115,Z+.472,.13,.307,.034,-.071)
 }
}
}
function ceramics19(root){
 // Positions are temple-local. Each carved assembly shares one indexed mesh.
 const pi=Math.PI,TA=2*pi,{sin,cos,pow}=Math,iv=0xffefce,gild=0xe3a643,deep=0x192e32,cel=0x1b8184,lap=0x1c4d81,az=0x3da4c2,lac=0x95271a,rust=0xc7512a,leaf=0x217045,mint=0x74b581
 let pos=[],norm=[],col=[],ix=[],matrix=new T.Matrix4(),batches=[]
 const palette=new Map(),color=c=>{if(!palette.has(c))palette.set(c,new T.Color(c).convertSRGBToLinear());return palette.get(c)}
 function frame(x,y,z,scale=1,yaw=0,sign=1,pitch=0){
  matrix.makeRotationFromEuler(new T.Euler(0,yaw,pitch,'YXZ')).scale(V(scale,scale,scale)).setPosition(x,y,z)
  matrix.premultiply(new T.Matrix4().makeScale(sign,1,1))
 }
 function put(g,tone){
  const base=pos.length/3,cc=color(tone),p=g.attributes.position,q=g.attributes.normal,flip=matrix.determinant()<0
  g.applyMatrix4(matrix)
  for(let i=0;i<p.count;i++){
   pos.push(p.getX(i),p.getY(i),p.getZ(i));norm.push(q.getX(i),q.getY(i),q.getZ(i))
   const l=.87+.13*q.getY(i);col.push(cc.r*l,cc.g*l,cc.b*l)
  }
  let a=g.index.array
  for(let j=0;j<a.length;j+=3)ix.push(base+a[j],base+a[j+(flip?2:1)],base+a[j+(flip?1:2)])
 }
 function finish(name){
  let g=new T.BufferGeometry()
  for(let [id,arr] of [['position',pos],['normal',norm],['color',col]])g.setAttribute(id,new T.Float32BufferAttribute(arr,3))
  g.setIndex(ix);g.computeBoundingSphere()
  let obj=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:name==='龍柱'?.79:.54,side:T.DoubleSide}))
  obj.name=name;obj.userData.noPick=1;obj.receiveShadow=true;obj.castShadow=false;scene.add(obj);batches.push(obj)
  pos=[];norm=[];col=[];ix=[]
 }
 function oval(c,x,y,z,w,h=w,d=w,a=0,n=10){put(new T.SphereGeometry(1,n,Math.max(5,n>>1)).scale(w,h,d).rotateZ(a).translate(x,y,z),c)}
 function sweep(c,points,r,n=7,steps=0){
  let path=new T.CatmullRomCurve3(points.map(p=>V(...p))),g=new T.TubeGeometry(path,steps||Math.max(3,points.length*2-2),1,n,false)
  let p=g.attributes.position,nn=g.attributes.normal,radii=typeof r==='number'?[r,r]:r,rows=p.count/(n+1)
  for(let j=0;j<rows;j++){
   let t=j/(rows-1),a=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(a)),r0=radii[k]+(radii[k+1]-radii[k])*(a-k)
   let u=path.getPointAt(t)
   for(let m=j*(n+1);m<(j+1)*(n+1);m++)p.setXYZ(m,u.x+r0*nn.getX(m),u.y+r0*nn.getY(m),u.z+r0*nn.getZ(m))
  }
  put(g,c);return path
 }
 function spike(c,a,b,r,n=6){
  let p=V(...a),q=V(...b),v=q.clone().sub(p),g=new T.ConeGeometry(r,v.length(),n,1,true)
  g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))).translate(...p.lerp(q,.5).toArray());put(g,c)
 }
 function collar(c,y,r,h,d=r,n=24){put(new T.CylinderGeometry(d,r,h,n).translate(0,y,0),c)}
 function ribbon(c,pts,h,d){
  const a=[],indices=[]
  for(let [x,y,z] of pts){
   let k=a.length/3
   for(let [dy,dz] of [[0,d],[h,d],[h,-d],[0,-d]])a.push(x,y+dy,z+dz)
   if(k)for(let i=0;i<4;i++){let u=k+i,v=k+(i+1)%4;indices.push(u-4,u,v,v,v-4,u-4)}
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(indices);g.computeVertexNormals();put(g,c)
 }
 // Overlapping scales with curved edges and raised tips on a parallel-transport frame.
 function scales(path,radius,stone,count,around){
  const axes=path.computeFrenetFrames(count,false),p=[],colors=[],ids=[]
  for(let j=1;j<count;j++){
   const u=j/count,center=path.getPointAt(u),n=axes.normals[j],b=axes.binormals[j],v=axes.tangents[j],r=radius(u)
   const len=path.getLength()/count
   for(let k=0;k<around;k++){
    let a=TA*(k+.5*(j%2))/around,d=pi*1.12/around,base=p.length/3
    let cc=color((stone?[0xa9aaa1,0x8d9590,0xabb1a6,0x99a29c]:[0x3d9647,0x5cb84b,0x247541,0x89b443,0x3da658])[(j*13+k*23+j*k)% (stone?4:5)])
    for(let [da,along,l,brightness] of [[0,-.66,.96,.47],[-1,-.18,1,.62],[-.78,.39,1.04,.85],[0,.76,1.08,1.26],[.78,.39,1.04,.85],[1,-.18,1,.62],[0,.08,1.13,1]]){
     let t=a+d*da
     p.push(...center.clone().addScaledVector(n,cos(t)*r*l).addScaledVector(b,sin(t)*r*l).addScaledVector(v,len*along).toArray())
     colors.push(cc.r*brightness,cc.g*brightness,cc.b*brightness)
    }
    for(let i=0;i<6;i++)ids.push(base+6,base+i,base+(i+1)%6)
   }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ids);g.computeVertexNormals()
  let offset=col.length;put(g,iv)
  for(let i=0;i<colors.length;i++)col[offset+i]=colors[i]
 }
 // Local muzzle points towards -X, both faces and antlers have depth.
 function head(st){
  const green=st?0x87938e:0x238058,shadow=st?0x39474b:0x123d36,lime=st?0xbac1af:0x80b951,lip=st?0xc4c4ae:0xffddac,flame=st?0x75837f:0xde5122,fire=st?0xa0a99f:0xffb431,teeth=st?0xd0cbb5:iv
  oval(green,.09,.07,0,.5,.45,.406,.05,16)
  oval(shadow,-.25,-.062,0,.456,.244,.317,.1,14)
  oval(st?0x303c40:0x742224,-.555,-.052,0,.47,.168,.262,.05)
  oval(green,-.557,.169,0,.51,.149,.265,-.127,14)
  oval(green,-.984,.262,0,.181,.155,.238,.12,12)
  oval(green,-.524,-.268,0,.499,.117,.257,.16)
  oval(st?0x858f87:0xda5032,-.625,-.159,0,.345,.048,.146,.13)
  for(let e of [-1,1]){
   const t=(c,a,r,n=6)=>sweep(c,a.map(([x,y,z])=>[x,y,z*e]),r,n)
   oval(lime,-.955,.307,e*.17,.118,.085,.078,-.37)
   oval(shadow,-.998,.33,e*.211,.051,.037,.036)
   oval(shadow,-.156,.24,.348*e,.193,.185,.105,.22)
   oval(teeth,-.19,.255,.404*e,.128,.125,.087)
   oval(st?0x647067:0xcb8e20,-.236,.248,.472*e,.079,.083,.034)
   oval(0x112128,-.257,.25,.501*e,.047,.059,.018)
   oval(iv,-.27,.274,.519*e,.014)
   t(lime,[[-.52,.235,.214],[-.307,.373,.377],[-.062,.431,.408],[.246,.358,.381],[.491,.55,.319]],[.038,.095,.076,.002])
   t(lip,[[-1.128,.231,.127],[-.96,.136,.231],[-.685,.058,.263],[-.436,.055,.302],[-.238,-.058,.336],[.132,-.089,.39],[.272,.056,.427]],[.032,.046,.052,.013])
   t(lip,[[-.986,-.277,.135],[-.798,-.25,.226],[-.511,-.221,.271],[-.24,-.107,.319]],[.033,.045,.02])
   for(let j=0;j<6;j++){
    let x=-.919+j*.104
    spike(teeth,[x,.091,.21*e],[x+.036,j===0?-.156:-.008,.225*e],j===0?.052:.029)
    spike(teeth,[x+.018,-.231,.206*e],[x+.042,j===1?-.083:-.155,.217*e],.029)
   }
   t(fire,[[.075,.344,.163],[.24,.632,.22],[.568,.773,.333],[.666,1.014,.395]],[.084,.061,.044,.004])
   t(fire,[[.358,.702,.278],[.35,.885,.308],[.437,.982,.314]],[.049,.039,.003])
   t(fire,[[.493,.735,.3],[.734,.728,.344],[.895,.862,.38]],[.048,.038,.002])
   for(let j=0;j<7;j++){
    let y=.317-.116*j
    t(j%2?fire:flame,[[.096,y,.319],[.43,y*.88,.345],[.68+.066*cos(j),y*1.37+.099,.278],[.912+.167*sin(j),y*1.9+.035,.16]],[.046,.105,.065,.002])
   }
   for(let j=0;j<4;j++)t(j%2?lime:lip,[[-.104,.109-.06*j,.36],[.208,.17-.095*j,.417],[.40,.28-.167*j,.326]],[.037,.04,.002])
   t(st?lip:0xf0c370,[[-.936,.148,.21],[-1.164,.103,.376],[-1.352,.303,.421],[-1.24,.597,.432],[-1.337,.814,.359]],[.021,.016,.013,.004],5)
  }
  for(let j=-3;j<=3;j++)sweep(j%2?flame:fire,[[-.738,-.292,j*.053],[-.706,-.465,j*.073],[-.526+j*.05,-.639+.023*j*j,j*.096],[-.58+j*.064,-.738+.031*j*j,j*.096]],[.046,.063,.038,.001],5)
 }
 function paw(st,x,y,z,dx,dy){
  const a=st?0x87938e:leaf,b=st?0xb8b9ad:mint,c=st?0xd6d1bf:iv
  sweep(a,[[x,y,z],[x+.34*dx,y+.18*dy,z+.17],[x+.64*dx,y+.88*dy,z+.26],[x+dx,y+dy,z+.32]],[.14,.103,.078,.069])
  oval(b,x+dx,y+dy,z+.31,.146,.106,.109)
  for(let j=-1;j<=1;j++){
   let X=x+dx+j*.106,Y=y+dy+.041*j
   sweep(b,[[x+dx,y+dy,z+.345],[X-.086,Y-.064,z+.435],[X-.076,Y-.165,z+.447]],[.053,.04,.02],5)
   spike(c,[X-.078,Y-.155,z+.447],[X+.003,Y-.225,z+.441],.029)
  }
 }
 function cloud(x,y,z,k,c=az,hi=iv){
  let map=pts=>pts.map(([i,j])=>[x+k*i,y+k*j,z])
  sweep(c,map([[-.54,-.02],[-.31,.02],[-.19,.15],[.04,.12],[.26,.22],[.47,.32]]),[.012*k,.118*k,.144*k,.077*k,.002],7)
  sweep(hi,map([[-.42,.038],[-.245,.162],[-.04,.202],[.039,.107],[-.046,.078]]).map(([X,Y,Z])=>[X,Y,Z+.119*k]),[.007*k,.027*k,.011*k],5)
 }
 for(let side of [-1,1]){
  frame(0,0,0,1,0,side)
  function curve(t){return [7.38*(1-(1-t)**1.46),14.11+.36*t+.78*t*t+3.88*t**4,8.13]}
  const rail=Array.from({length:47},(_,i)=>curve(i/46))
  ribbon(lac,rail,.632,.341)
  ribbon(0xb54b27,rail.map(([x,y,z])=>[x,y+.18,z+.338]),.325,.023)
  for(let [y,z,c,r] of [[0,.35,deep,.12],[.096,.39,mint,.072],[.555,.356,gild,.067],[.688,.154,cel,.159],[.81,.179,iv,.043],[.865,.179,lac,.048]]){
   sweep(c,rail.map(([X,Y,Z])=>[X,Y+y,Z+z]),[r,r,r,r,r*.84,r*.44],8,50)
  }
  for(let i=1;i<=38;i++){
   let t=i/39,[x,y,z]=curve(t)
   if(t<.893)B(brass,side*x,y+.346,z+.368,.021,.284,.025,-side*Math.atan2(.36+1.56*t+15.52*t**3,10.775*(1-t)**.46))
  }
  // Stepped polychrome swallowtail ribs on the descending roll of the gable.
  for(let j=0;j<3;j++)sweep([deep,cel,rust][j],[[4.95,14.42,8.53+j*.15],[5.95,14.93,8.62+j*.16],[6.87,15.99,8.63+j*.184],[7.425,17.49,8.45+j*.2],[7.71+j*.079,19.06-j*.39,8.39+j*.23]],[.109,.128,.089,.014],8)
  for(let i=0;i<7;i++){
   let t=.164+i*.073,[x,y,z]=curve(t)
   cloud(x,y+.824,z+.236,.72-.026*i,[az,cel,0xd25e29][i%3])
  }
  for(let i=0;i<16;i++){
   let x=.25+i*.429,y=13.86+1.52*(x/7.55)**6
   oval(deep,x,y,8.986,.201,.19,.145,0,8);oval(cel,x,y,9.066,.164,.148,.112,0,8)
   oval(i%2?gild:mint,x,y,9.168,.071,.061,.021,0,7)
  }
  // Head, neck, folded spine and returning tail rising from the ridge.
  // Paired glazed carp and breaking waves along the lower ridge.
  for(let i=0;i<4;i++){
   const x=.81+i*1.31,y=14.27+.36*(x/5.1)**3
   cloud(x-.12,y-.09,8.85,1.25,i%2?lap:cel,iv)
   oval(0xb62f17,x,y+.18,8.97,.405,.18,.126,-.23)
   oval(0xef7324,x-.056,y+.164,9.012,.319,.147,.119,-.23)
   oval(gild,x-.076,y+.095,9.079,.233,.061,.05,-.19,8)
   for(let h of [-1,1])sweep(h>0?rust:gild,[[x+.256,y+.12,8.98],[x+.402,y+.119,9],[x+.532,y+.147+h*.134,9.033],[x+.599,y+.19+h*.165,9.06]],[.033,.073,.066,.002],6)
   oval(iv,x-.236,y+.266,9.095,.063,.063,.034,0,8)
   oval(deep,x-.246,y+.266,9.12,.034,.034,.02,0,7)
   oval(rust,x+.023,y+.194,9.131,.134,.056,.025,.38,8)
   for(let j=0;j<4;j++)spike(gild,[x+j*.052,y+.297,8.998],[x+j*.052+.087,y+.419-j*.028,8.998],.039)
  }
  cloud(3.51,15.39,8.47,1.43,cel,mint)
  cloud(4.41,15.7,8.526,1.64,lap,iv)
  const pts=[[3.963,18.432,8.35],[4.667,18.535,8.174],[5.18,19.084,8.123],[5.698,19.012,8.135],[5.87,18.559,8.19],[5.694,17.735,8.098],[5.153,17.33,8.046],[4.12,17.16,8.373],[3.612,16.897,8.45],[3.693,16.39,8.266],[4.136,16.03,8.09],[3.72,15.73,8.15],[2.937,15.682,8.295],[2.446,15.815,8.36]]
  let radii=[.315,.353,.364,.354,.35,.333,.307,.257,.207,.147,.096,.03]
  const radius=t=>{let f=t*(radii.length-1),i=Math.floor(f);return radii[i]+(radii[i+1]-radii[i]||0)*(f-i)}
  let spline=sweep(0x134931,pts,radii,12,89);scales(spline,radius,false,72,12)
  let belly=[],rim=[]
  for(let j=0;j<=64;j++){
   let t=j/64,q=spline.getPointAt(t),v=spline.getTangentAt(t),out=V(-v.y,v.x,.11).normalize(),R=radius(t)
   let edge=q.clone().addScaledVector(out,R*.982);rim.push(edge.toArray())
   belly.push(q.clone().addScaledVector(out,-.82*R).add(V(0,0,.58*R)).toArray())
   if(j<59){
    let fin=edge.clone().addScaledVector(out,R*(.89+.26*sin(t*17))).addScaledVector(v,.119)
    spike(j%3?gild:0xf0ca64,edge.toArray(),fin.toArray(),R*.118,5)
   }
  }
  sweep(0xbd3824,rim,[.064,.079,.067,.037,.001],6,86)
  sweep(0xe5a137,belly,[.086,.099,.074,.038,.003],6,81)
  paw(false,5.65,17.87,8.255,-.965,.044);paw(false,4.13,17.07,8.412,.734,-.554)
  for(let q=0;q<4;q++)sweep(q%2?rust:gild,[[2.942,15.68,8.28],[2.611,15.76+q*.056,8.22],[2.347,15.615+q*.15,8.23],[2.15,15.816+q*.22,8.252]],[.077,.093,.043,.001])
  frame(3.924,18.492,8.34,.945,.156,side,-.09)
  head(false)
  frame(0,0,0,1,0,side)
  // Second register of the ridge. A relief of leaping carp and breaking waves.
  for(let j=0;j<5;j++)cloud(1.954+j*.992,14.111+.81*(j/5)**4,8.713,.844,j%2?lap:cel)
  for(let j=0;j<3;j++){
   let x=2.39+1.47*j,y=14.328+.337*(j/2)**4
   oval(j===1?rust:gild,x,y,8.833,.39,.151,.121,.19,12)
   oval(lac,x-.188,y+.019,8.916,.026,.027,.024)
   for(let e of [-1,1])oval(j===1?gild:rust,x+.389,y+.064+e*.087,8.824,.188,.059,.048,e*.65)
  }
 }
 frame(0,0,0)
 B(deep,0,15.033,8.13,4.09,.477,1.165)
 B(lac,0,15.317,8.13,4.37,.129,1.24)
 B(brass,0,15.406,8.13,4.39,.054,1.262)
 for(let i=-3;i<=3;i++)cloud(i*.558,14.93,8.747,.697,i%2?az:cel)
 finish('剪黏雙龍')
 for(let side of [-1,1]){
  // Stone plinth, fluted drum and narrow collars, centred on the existing post.
  frame(3.9,0,17.2,1,0,side)
  const stone=0x737f7c,light=0xb7b6a9,edge=0x425455,soft=0x99a49e
  collar(edge,3.134,.357,5.51)
  for(let [y,r,h,d,c] of [[.112,.546,.185,.546,edge],[.23,.528,.09,.484,soft],[.366,.452,.182,.459,stone],[.518,.446,.129,.53,light],[.62,.527,.077,.508,edge],[.713,.492,.126,.398,stone],[.808,.427,.064,.426,light],[5.236,.405,.137,.453,stone],[5.33,.49,.081,.49,light],[5.439,.485,.134,.585,edge],[5.573,.582,.12,.611,soft]]){
   collar(c,y,r,h,d)
  }
  for(let j=0;j<18;j++){
   let a=TA*j/18
   for(let y of [.394,5.446])oval(j%2?soft:light,(y>1?.519:.44)*sin(a),y,(y>1?.519:.44)*cos(a),.068,.133,.067,0,7)
  }
  let path=[]
  for(let j=0;j<=50;j++){
   let u=j/50,a=.024+u*TA*1.63-.266
   path.push([.456*sin(a),4.165-3.334*u,.456*cos(a)])
  }
  let spine=sweep(stone,path,[.222,.213,.198,.185,.162,.131,.089,.015],11,78)
  scales(spine,t=>.221-.055*t-.156*t**4,true,64,10)
  for(let j=1;j<48;j++){
   let [x,y,z]=path[j],f=1-j/54
   spike(soft,[x*1.22,y+.072*f,z*1.22],[x*1.55,y+.317*f,z*1.55],.065*f+.022)
  }
  for(let j=0;j<11;j++){
   let a=j*2.93+.81
   frame(3.9+.36*sin(a),.98+j*.371,17.2+.36*cos(a),.733,a,side,.12)
   cloud(0,0,0,.87,stone,soft)
  }
  frame(3.9,0,17.2,1,0,side)
  paw(true,.38,3.713,.306,-.54,-.651);paw(true,-.326,2.565,.278,.613,-.612)
  for(let k of [-1,1])cloud(k*.311,4.896,.316,.571,stone,light)
  frame(3.805,4.217,17.785,.757,.697,side,.193);head(true)
 }
 finish('龍柱')
}

{
// Curved underlay, tile rolls and fascia follow a single profile.
const dk=0x56201a,ver=0xab3922,och=0xecab4c,blue=0x254744,jade=0x337569
function sheet(col,rows){
 const g=new T.BufferGeometry(),p=[],a=[],n=rows[0].length
 for(let r of rows)for(let v of r){
  let i=p.length/3;p.push(...v)
  if(i>=n&&i%n)a.push(i-n-1,i-n,i,i-n-1,i,i-1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(a);g.computeVertexNormals();add(g,col)
}
function seq(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
function cord(c,pts,r,n=7){add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length-1,r,n,false),c)}
function strip(c,pts,h){sheet(c,[pts,pts.map(([x,y,z])=>[x,y-h,z])])}
function bead(c,x,y,z,r){add(new T.SphereGeometry(r,9,6).translate(x,y,z),c)}
// Seal the open gables and the edge between the two front tiers, without lowering the door lintel.
for(let s of [-1,1]){
 for(let high of [false,true]){
  const W=high?7.55:13.84,U=high?0:6.26,L=high?11.65:10.22,H=high?5.39:4.39,Y=high?8.55:7.05
  function at(u,v,drop=0){
   let d=v*(L+.24*u**5)
   return [s*(U+(W-U)*u),Y+H*(1-v)**1.49+(.17*u**2+.59*u**5+.91*u**10)*(1-.74*v)-drop,8.13+d]
  }
  sheet(dk,seq(22,v=>seq(16,u=>at(u,v,.248))))
  strip(ver,seq(32,u=>at(u,.984,.086)),.38)
  strip(dk,seq(24,v=>at(.981,v,.052)),.37)
  strip(dk,seq(24,v=>at(.003,v,.095)),.44)
  const end=8.13+L
  B(lac,s*(W+U)*.5,Y-.58,(end+15.02)/2,W-U,.27,end-15.02)
  B(dk,s*(W+U)*.5,Y-.95,15.18,W-U-.62,1.54,.28)
  for(let i=0;i<18;i++){
   let x=s*(U+(i+.5)*(W-U)/18)
   B(i%3?wood:red,x,Y-.755,(end+15.09)/2,.108,.145,end-15.06)
  }
  if(high){
   let edge=seq(24,v=>at(.883,v,.17))
   sheet(lac,[edge,edge.map(([x,y,z])=>[x,Math.min(y-.1,7.39),z])])
  }
 }
 // Tile the valley between the wing ridges and close the underside
 // of the return roof on each side of the central gable.
 function valley(x0,x1,z0,z1,f,n){
  const at=(u,v)=>[s*(x0+u*(x1-x0)),f(u,v),z0+(z1-z0)*v];
  sheet(0xbe532c,seq(24,v=>seq(18,u=>at(u,v))));
  for(let i=0;i<=n;i++)cord(i%3?0xe47736:0xd9652d,seq(19,v=>at(i/n,v)),.106);
  const edge=seq(24,v=>at(1,v));
  strip(lac,edge,.51);
  cord(blue,edge,.126);
  cord(och,edge.map(([x,y,z])=>[x,y+.115,z]),.051);
 }
 valley(12.48,24.13,-3.48,3.82,(u,v)=>5.65+.45*(v-.47)**2+.18*(2*u-1)**6,29);

 // Side shrine return eaves.
 B(lac,s*18.25,5.07,11.08,10.16,.29,1.46)
 B(wood,s*18.25,5.23,10.53,9.91,.48,.37)
}
function roof20(X,Z,W,L,Y,H,lift,count,kind){
 const body=(u,t)=>[X+u*W,Y+H*(1-Math.abs(t))**1.54+lift*(.16*u*u+.84*u**8)*(1-.67*Math.abs(t)),Z+t*(L+.28*u**6)]
 for(let s of [-1,1]){
  let edge=seq(40,t=>body(t*2-1,s))
  sheet(0xbd502c,seq(14,t=>seq(40,u=>body(u*2-1,t*s))))
  strip(dk,edge,.47)
  for(let [dh,r,c] of [[-.38,.083,blue],[-.242,.055,och],[-.105,.087,ver]])
   cord(c,edge.map(([x,y,z])=>[x,y+dh,z+.022*s]),r)
  for(let i=1;i<count;i++){
   // The raised wing trim is the outermost tile row. Do not draw a second tube on that path.
   let u=i/count*2-1,[x,y,z]=body(u,s),rad=W/count*.67
   cord(i%3?0xe47839:0xd86630,seq(11,t=>{let [x,y,z]=body(u,t*s);return [x,y+.021,z]}),rad,7)
   rod(jade,[x,y,z],[x,y,z+s*.132],rad*1.13,10)
   rod(och,[x,y,z+s*.13],[x,y,z+s*.15],rad*.53,8)
  }
  let wing=seq(28,v=>body(s,2*v-1))
  strip(lac,wing,.59)
  for(let [offset,r,c] of [[0,.156,blue],[.163,.087,och],[.24,.099,ver]])cord(c,wing.map(([x,y,z])=>[x,y+offset,z]),r)
  const sideX=X+s*(W-1.41),side=seq(28,v=>body(s*(1-1.41/W),2*v-1))
  sheet(ver,[side,side.map(([x,y,z])=>[x,Y-.28,z])])
  for(let j=-4;j<=4;j++){
   const [x,y,z]=body(s*(1-1.41/W),j*.18)
   B(dk,x+s*.066,(Y+y)/2-.14,z,.156,y-Y+.28,.164)
  }
  B(lac,X,Y-.496,Z+s*(L-1.08),W*2-.54,.199,2.18)
  B(dk,X,Y-.621,Z+s*(L-1.839),2*W-2.82,.479,.41)
  for(let u=-W+1.75;u<=W-1.71;u+=.62)B(wood,X+u,Y-.641,Z+s*(L-.968),.14,.134,1.92)
  for(let k of [-1,1]){
   let wingEdge=seq(16,t=>body(k*(1-t*.123),s))
   sheet(dk,[wingEdge.map(([x,y,z])=>[x,y-.061,z-s*.036]),wingEdge.map(([x,y,z])=>[x,Y-.528,z-s*.036])])
  }
 }
 const ridge=seq(72,t=>{let u=2*t-1;return [X+u*W,Y+H+.49+lift*(.2*u*u+.8*u**8)+.97*u**16,Z]})
 strip(ver,ridge,1.02)
 for(let [y,r,c] of [[.05,.167,jade],[.207,.068,och],[-.371,.166,dk]])cord(c,ridge.map(([x,h,z])=>[x,h+y,z]),r,9)
 for(let s of [-1,1]){
  let tips=seq(18,t=>[X+s*W*(.76+.254*t-.021*t**4),Y+H+.67+lift*(.2*(.76+.24*t)**2+.8*(.76+.24*t)**8)+1.48*t**5,Z])
  cord(ver,tips,.113);cord(och,tips.map(([x,y,z])=>[x,y+.105,z]),.044)
  for(let j=0;j<8;j++){
   let u=.32+j*.075,[x,y,z]=body(u*s,0)
   cord(j%2?jade:blue,seq(10,t=>[x+s*(t-.5)*W*.084,y+.53+.16*Math.sin(t*5)+.18*t*t,z-.175]),.079)
  }
 }
 if(kind){
  let y=Y+H+.52
  for(let s of [-1,1]){
   cord(jade,seq(20,t=>[X+s*(.43+3.45*t),y+.69*(1-t)+.266*Math.sin(8*t),Z]),.139)
   for(let j=0;j<6;j++)bead(och,X+s*(.6+j*.53),y+.6*(1-j/6)+.257*Math.sin(8*(j+.3)/6),Z-.106,.081)
  }
  rod(blue,[X,y,Z],[X,y+.43,Z],.42,16);bead(och,X,y+.643,Z,.411);bead(ver,X,y+1.047,Z,.144)
 }
}
roof20(0,-8.15,13.86,9.74,10.28,3.07,1.87,68,true)
for(let s of [-1,1])roof20(18.38*s,-7.91,5.98,4.86,5.96,2.55,1.08,29,false)
// A lower pitched return covers the rear gallery. Connect it to the side halls.
for(let s of [-1,1]){
 
 B(red,s*12.25,8.04,-7.76,.23,3.96,15.23)
 B(lac,s*12.39,9.48,-7.76,.18,.34,15.29)
 B(brass,s*12.512,9.32,-7.76,.076,.068,15.25)
 for(let z of [-14.9,-11,-7,-3])B(lac,s*12.43,8.01,z,.19,3.78,.235)
}
for(let [y,h,col] of [[.48,.96,0x766253],[1.04,.14,slate],[5.91,.22,dk],[8.115,3.93,ver],[9.43,.24,lac],[9.63,.086,brass]]){
 B(col,0,y,-15.269-(col===brass?.024:col===lac?.012:0),24.46,h,.168)
}
B(0xf2cf98,0,3.478,-15.26,24.44,4.72,.146)
for(let i=-3;i<=3;i++){
 let x=i*3.44
 B(lac,x,3.53,-15.367,3.064,3.772,.142)
 B(0xd07a4b,x,3.53,-15.453,2.842,3.535,.049)
 B(0xecc587,x,3.53,-15.488,2.69,3.39,.035)
 B(ink,x,3.69,-15.538,2.017,2.018,.089,Math.PI/4)
 for(let s of [-1,1]){
  B(brass,x+s*.714,3.69+s*.714,-15.601,.052,2.015,.042,-s*Math.PI/4)
  B(brass,x+s*.714,3.69-s*.714,-15.601,.052,2.015,.042,s*Math.PI/4)
 }
 for(let j=-3;j<=3;j++)B(wood,x+j*.316,3.69,-15.609,.078,2.745-Math.abs(j)*.626,.071)
 B(dk,x,8.62,-15.412,2.73,1.16,.135)
 for(let j=-5;j<=5;j++)B(wood,x+j*.233,8.62,-15.502,.092,1.114,.102)
}
for(let i=-4;i<=3;i++){
 let x=(i+.5)*3.44
 B(red,x,3.32,-15.56,.309,6.53,.356)
 for(let y of [.87,5.44,5.81])B(brass,x,y,-15.56,.364,.092,.398)
 for(let j=0;j<3;j++)B(j===1?jade:lac,x,5.72+j*.19,-15.75-j*.217,.52+j*.38,.193,.71+j*.47)
}
function porch20(u,t){return [u*13.61,7.88-2.51*t+.97*t*t+.65*u**8,-15.18-t*2.921]}
sheet(0xb44b2c,seq(9,t=>seq(36,u=>porch20(u*2-1,t))))
for(let j=-33;j<=33;j++){
 let u=j/33,[x,y,z]=porch20(u,1)
 cord(0xe47639,seq(7,t=>porch20(u,t)),.135)
 rod(jade,[x,y,z],[x,y,z-.159],.148)
}
strip(lac,seq(36,u=>porch20(2*u-1,1)),.36)
B(lac,0,6.08,-16.643,26.88,.18,2.89)
for(let s of [-1,1])sheet(lac,[seq(10,t=>porch20(s,t)),seq(10,t=>[s*13.61,6.04,-15.18-2.921*t])])
for(let s of [-1,1]){
 // Continue the plaster, sill and timber bays along the outer faces.
 for(let [x,z,d,h] of [[12.23,-10.84,8.63,6.24],[12.23,-1.29,2.42,6.24],[23.235,-5.67,10.84,5.44]]){
  B(0xf1cf98,x*s,h/2,z,.108,h,d)
  for(let [y,c,k,outset,end] of [[.487,0x8b6950,.974,.077,0],[1.029,dk,.108,.101,.018],[1.117,och,.045,.124,.032],[h-.246,ver,.363,.088,.012],[h-.466,brass,.06,.116,.026]])B(c,(x+outset)*s,y,z,.099,k,d-end)
  for(let j=0;j<=2;j++)B(red,(x+.113)*s,h/2,z+(d-.16)*(j/2-.5),.143,h,.183)
  if(d>5)for(let j of [-1,1]){
   let a=z+j*d/4
   B(dk,(x+.092)*s,3.254,a,.116,2.56,2.19)
   B(ink,(x+.154)*s,3.254,a,.051,2.33,1.97)
   for(let k=-3;k<=3;k++)B(wood,(x+.194)*s,3.254,a+.254*k,.076,2.36,.076)
   for(let k of [-1,1])B(och,(x+.228)*s,3.254+.794*k,a,.063,.076,2.043)
  }
 }
 for(let z of [-14.82,-11.26,-7.36,-3.28]){
  for(let j=0;j<4;j++)B(j===2?blue:lac,s*(12.41+.17*j),8.99+.181*j,z,.35+.299*j,.204,.328+.118*j)
 }
 B(lac,23.147*s,5.539,-7.91,.239,.66,9.37)
 B(wood,23.277*s,5.344,-7.91,.098,.093,9.34)
 B(dk,18.32*s,5.13,-11.75,10.17,.34,.35)
 for(let j=0;j<13;j++)B(red,(13.58+.79*j)*s,5.253,-11.86,.178,.279,2.095)
}
}

ceramics19(root)
let G=new T.BufferGeometry()
for(let [key,v] of [['position',verts],['color',colors],['normal',norms]])G.setAttribute(key,new T.Float32BufferAttribute(v,3))
G.setIndex(indices)
let m=new T.Mesh(G,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}));m.castShadow=m.receiveShadow=true;scene.add(m)
}

const fixtureM9=[new T.MeshStandardMaterial({color:0xdd3616,emissive:0xff480c}),new T.MeshStandardMaterial({color:0xffe49b,emissive:0xffad47})]
let fixtureShape9=[new T.SphereGeometry(1,16,10),new T.CylinderGeometry(1,1,1,16),new T.BoxGeometry(1,1,1)]
function lit9(x,y,z,w,h,d,form){
 let o=new T.Mesh(fixtureShape9[form],fixtureM9[form?1:0])
 o.scale.set(w,h,d);o.position.set(x,y,z);scene.add(o)
 let g=glow7(x,y,z+d*.78,w*(form?6:7),form?0xffad43:0xff6337)
}
;(()=>{const zone22=0
const red=0xa33321,lac=0x752923,ink=0x243b39,sand=0xf6d7a1,ivory=0xffe4ac,brass=0xd39139,clay=0xb65a39,slate=0x604133,wood=0x9a4d29
const verts=[],norms=[],colors=[],indices=[]
function add(g,c){
 let n=verts.length/3,C=new T.Color(c).convertSRGBToLinear()
 if(g.index){for(let j of g.index.array)indices.push(n+j)}
 else for(let j=0;j<g.attributes.position.count;j++)indices.push(n+j)
 verts.push(...g.attributes.position.array);norms.push(...g.attributes.normal.array)
 for(let j=0;j<g.attributes.position.count;j++)colors.push(C.r,C.g,C.b)
}
function B(c,x,y,z,w,h,d,a=0){add(new T.BoxBufferGeometry(w,h,d).rotateZ(a).translate(x,y,z),c)}
function rod(c,p,q,r,n=10){
 let v=V(...p),u=V(...q),m=u.clone().lerp(v,.5),g=new T.CylinderBufferGeometry(r,r,v.distanceTo(u),n)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),u.sub(v).normalize())));g.translate(...m.toArray());add(g,c)
}
function beam(c,p,q,w,d){
 let v=V(...p),u=V(...q),m=u.clone().lerp(v,.5),g=new T.BoxBufferGeometry(w,v.distanceTo(u),d)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),u.sub(v).normalize())));g.translate(...m.toArray());add(g,c)
}
// Curved underlay, tile rolls and fascia follow a single profile.
const dk=0x56201a,ver=0xab3922,och=0xecab4c,blue=0x254744,jade=0x337569
function sheet(col,rows){
 const g=new T.BufferGeometry(),p=[],a=[],n=rows[0].length
 for(let r of rows)for(let v of r){
  let i=p.length/3;p.push(...v)
  if(i>=n&&i%n)a.push(i-n-1,i-n,i,i-n-1,i,i-1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(a);g.computeVertexNormals();add(g,col)
}
function seq(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
function cord(c,pts,r,n=7){add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length-1,r,n,false),c)}
function strip(c,pts,h){sheet(c,[pts,pts.map(([x,y,z])=>[x,y-h,z])])}
function bead(c,x,y,z,r){add(new T.SphereGeometry(r,9,6).translate(x,y,z),c)}
function roof20(X,Z,W,L,Y,H,lift,count,kind){
 const body=(u,t)=>[X+u*W,Y+H*(1-Math.abs(t))**1.54+lift*(.16*u*u+.84*u**8)*(1-.67*Math.abs(t)),Z+t*(L+.28*u**6)]
 for(let s of [-1,1]){
  let edge=seq(40,t=>body(t*2-1,s))
  sheet(0xbd502c,seq(14,t=>seq(40,u=>body(u*2-1,t*s))))
  strip(dk,edge,.47)
  for(let [dh,r,c] of [[-.38,.083,blue],[-.242,.055,och],[-.105,.087,ver]])
   cord(c,edge.map(([x,y,z])=>[x,y+dh,z+.022*s]),r)
  for(let i=1;i<count;i++){
   // The raised wing trim is the outermost tile row. Do not draw a second tube on that path.
   let u=i/count*2-1,[x,y,z]=body(u,s),rad=W/count*.67
   cord(i%3?0xe47839:0xd86630,seq(11,t=>{let [x,y,z]=body(u,t*s);return [x,y+.021,z]}),rad,7)
   rod(jade,[x,y,z],[x,y,z+s*.132],rad*1.13,10)
   rod(och,[x,y,z+s*.13],[x,y,z+s*.15],rad*.53,8)
  }
  let wing=seq(28,v=>body(s,2*v-1))
  strip(lac,wing,.59)
  for(let [offset,r,c] of [[0,.156,blue],[.163,.087,och],[.24,.099,ver]])cord(c,wing.map(([x,y,z])=>[x,y+offset,z]),r)
  const sideX=X+s*(W-1.41),side=seq(28,v=>body(s*(1-1.41/W),2*v-1))
  sheet(ver,[side,side.map(([x,y,z])=>[x,Y-.28,z])])
  for(let j=-4;j<=4;j++){
   const [x,y,z]=body(s*(1-1.41/W),j*.18)
   B(dk,x+s*.066,(Y+y)/2-.14,z,.156,y-Y+.28,.164)
  }
  // Preserve the outer lip, stopping each soffit and tie beam inside
  // the wall thickness. The back side halls span z = -41.5 to -31.5.
  const isWing=Z===-36.5, depth=isWing?L+.01-4.99:2.18;
  B(lac,X,Y-.496,Z+s*(L+.01-depth*.5),W*2-.54,.199,depth)
  B(dk,X,Y-.621,Z+s*(isWing?5.21:L-1.839),2*W-2.82,.479,.41)
  const run=isWing?L-.008-5:1.92;
  for(let u=-W+1.75;u<=W-1.71;u+=.62)B(wood,X+u,Y-.641,Z+s*(L-.008-run*.5),.14,.134,run)
  for(let k of [-1,1]){
   let wingEdge=seq(16,t=>body(k*(1-t*.123),s))
   sheet(dk,[wingEdge.map(([x,y,z])=>[x,y-.061,z-s*.036]),wingEdge.map(([x,y,z])=>[x,Y-.528,z-s*.036])])
  }
 }
 const ridge=seq(72,t=>{let u=2*t-1;return [X+u*W,Y+H+.49+lift*(.2*u*u+.8*u**8)+.97*u**16,Z]})
 strip(ver,ridge,1.02)
 for(let [y,r,c] of [[.05,.167,jade],[.207,.068,och],[-.371,.166,dk]])cord(c,ridge.map(([x,h,z])=>[x,h+y,z]),r,9)
 for(let s of [-1,1]){
  let tips=seq(18,t=>[X+s*W*(.76+.254*t-.021*t**4),Y+H+.67+lift*(.2*(.76+.24*t)**2+.8*(.76+.24*t)**8)+1.48*t**5,Z])
  cord(ver,tips,.113);cord(och,tips.map(([x,y,z])=>[x,y+.105,z]),.044)
  for(let j=0;j<8;j++){
   let u=.32+j*.075,[x,y,z]=body(u*s,0)
   cord(j%2?jade:blue,seq(10,t=>[x+s*(t-.5)*W*.084,y+.53+.16*Math.sin(t*5)+.18*t*t,z-.175]),.079)
  }
 }
 if(kind){
  let y=Y+H+.52
  for(let s of [-1,1]){
   cord(jade,seq(20,t=>[X+s*(.43+3.45*t),y+.69*(1-t)+.266*Math.sin(8*t),Z]),.139)
   for(let j=0;j<6;j++)bead(och,X+s*(.6+j*.53),y+.6*(1-j/6)+.257*Math.sin(8*(j+.3)/6),Z-.106,.081)
  }
  rod(blue,[X,y,Z],[X,y+.43,Z],.42,16);bead(och,X,y+.643,Z,.411);bead(ver,X,y+1.047,Z,.144)
 }
}
function moon(X,Z,left,right,H,r=1.6,cy=1.05){
 let shape=new T.Shape(),a=Math.asin(cy/r),path=seq(52,t=>{let h=Math.PI+a-(Math.PI+2*a)*t;return [X+r*Math.cos(h),cy+r*Math.sin(h)]})
 shape.moveTo(left,0);for(let p of path)shape.lineTo(...p)
 shape.lineTo(right,0);shape.lineTo(right,H);shape.lineTo(left,H);shape.closePath()
 add(new T.ExtrudeGeometry(shape,{depth:.36,bevelEnabled:false}).translate(0,0,Z-.18),0x8e271e)
 for(let sign of [-1,1]){
  for(let [w,c,d] of [[.139,dk,.19],[.055,och,.312]])cord(c,path.map(([x,y])=>[x,y,Z+sign*d]),w)
  for(let [x0,x1] of [[left,X-r-.15],[X+r+.15,right]]){
   if(x1<=x0)continue
   let x=(x0+x1)/2,w=x1-x0
   B(lac,x,.43,Z+.203*sign,w,.86,.065);B(och,x,.867,Z+sign*.213,w,.057,.08)
   for(let j=0;j<Math.floor(w/1.56);j++){
    let u=x0+.85+1.56*j
    B(dk,u,2.28,Z+.2*sign,1.27,2.14,.09)
    B(ink,u,2.28,Z+.26*sign,1.095,1.95,.041)
    for(let t=-3;t<=3;t++)B(wood,u+t*.148,2.28,Z+.302*sign,.049,1.96,.059)
    for(let t of [-1,1])B(brass,u,2.28+t*.609,Z+.338*sign,1.1,.055,.053)
   }
  }
 }
 for(let [y,c,h,w] of [[H-.42,lac,.48,.58],[H-.67,och,.053,.6],[H-.097,jade,.17,.57]])B(c,(left+right)/2,y,Z,right-left,h,w)
}
function emit22(){let G=new T.BufferGeometry()
for(let [key,v] of [['position',verts],['color',colors],['normal',norms]])G.setAttribute(key,new T.Float32BufferAttribute(v,3))
G.setIndex(indices)
let m=new T.Mesh(G,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}));m.castShadow=m.receiveShadow=true;scene.add(m);verts.length=norms.length=indices.length=colors.length=0;return m}
// The upper eave sits over the continuous lower hip.
roof20(0,-39.75,11.75,10.19,7.93,3.86,1.61,56,false)
roof20(0,-39.75,6.47,10.86,9.74,3.82,1.67,32,false)
for(let s of [-1,1]){
 B(lac,0,8.46,-39.75+s*9.92,11.88,1.69,.44)
 for(let j=-14;j<=14;j++){
  B(wood,j*.399,8.51,-39.75+s*10.17,.106,1.47,.139)
  B(j%2?jade:och,j*.399,8.57,-39.75+s*10.273,.188,.188,.056,Math.PI/4)
 }
 for(let y of [8.15,8.97])B(brass,0,y,-39.75+s*10.24,11.83,.076,.139)
}
const ry23=13.56,rz23=-39.75
function pagoda(){
 const tier=(c,y,h,r,q,n=8)=>add(new T.CylinderGeometry(q,r,h,n).rotateY(Math.PI/n).translate(0,y+h/2,rz23),c)
 let y=ry23+1.136
 tier(lac,y-.18,.22,1.33,1.18);tier(och,y,.116,1.23,1.23)
 for(let k=0;k<3;k++){
  let R=1.28-.194*k,h=.68-.096*k
  tier(dk,y+.115,h,R*.54,R*.53)
  for(let j=0;j<8;j++){
   let a=j*Math.PI/4,b=a+Math.PI/8
   const at=(r,y,t=a)=>[r*Math.sin(t),y,rz23+r*Math.cos(t)]
   rod(ver,at(.553*R,y+.109,b),at(.553*R,y+h+.14,b),.058)
   add(new T.BoxGeometry(R*.216,h*.62,.057).rotateY(a).translate(...at(.512*R,y+.111+h*.5)),och)
   const lip=t=>at(R,y+h+.128+.166*(2*t-1)**4,b+t*Math.PI/4)
   sheet(jade,seq(4,q=>seq(8,t=>{let u=lip(t),v=at(.38*R,y+h+.557,b+t*Math.PI/4);return u.map((a,i)=>a+(v[i]-a)*(i===1?q*q:q))})))
   cord(och,seq(8,lip),.045,6)
   cord(0x679987,[lip(0),at(.73*R,y+h+.268,b),at(.38*R,y+h+.573,b)],.054)
   bead(brass,...at(R,y+h+.147,b),.064)
  }
  y+=h+.51;tier(och,y,.118,.434*R,.45*R)
 }
 tier(ver,y+.084,.37,.41,.153)
 tier(och,y+.4,.88,.149,.009,12)
 for(let j=0;j<4;j++)tier(brass,y+.45+j*.148,.063,.246-j*.038,.231-j*.038,12)
 bead(och,0,y+1.117,rz23,.129)
}
pagoda()
for(let s of [-1,1])roof20(s*17.25,-36.5,6.8,6.58,5.66,2.56,1.04,32,false)
const roof22=emit22()
 paint23(roof22.material)
 copy23=()=>{
  for(let name of ['剪黏雙龍','龍柱']){
   const original=scene.getObjectByName(name);if(!original)continue
   let obj=original.clone();obj.material=original.material.clone();paint23(obj.material)
   if(name==='龍柱'){obj.scale.set(.881,1.169,.881);obj.position.set(0,0,-29.53-17.2*.881);scene.add(obj)}else{obj.scale.setScalar(.82);obj.position.set(0,13.56-.82*14.11,-39.75-.82*8.13);roof22.add(obj)}
  }
 }
 
if(zone22!==0)window.roof22=roof22
// The V24 interior pass owns the wing walls/ceilings, shared moon doors
// and the rear-room partition. Keep only the outdoor façade, eaves and trim here.
for(let s of [-1,1]){
 for(let x of [1.76,4.22,6.55,9.96,11.03,14.56,18.84,22.99]){
  let h=x<10?7.48:4.91
  rod(red,[s*x,.41,-31.18],[s*x,h,-31.18],.178,14)
  for(let [y,c,r,d] of [[0,slate,.294,.46],[.43,och,.217,.096],[h-.95,och,.202,.075],[h-.54,dk,.25,.23]])rod(c,[s*x,y,-31.18],[s*x,y+d,-31.18],r,12)
  for(let j=0;j<3;j++)B([jade,dk,och][j],s*x,h-.393+j*.165,-31.11-j*-.194,.44+.239*j,.179,.74+.291*j)
 }
 for(let x of [2.94,8.22]){
  B(dk,x*s,2.67,-31.246,1.87,3.06,.121)
  B(ink,x*s,2.67,-31.17,1.6,2.81,.077)
  for(let j=-4;j<=4;j++)B(wood,x*s+.174*j,2.67,-31.095,.06,2.83,.083)
  for(let j of [-1,1])B(och,x*s,2.67+j*.846,-31.04,1.6,.064,.05)
 }

}
for(let [y,c,h] of [[4.64,dk,.29],[4.83,och,.069],[6.85,jade,.22],[7.07,och,.076],[7.3,dk,.39]])B(c,0,y,-31.17,20.5,h,.39)
for(let j=-11;j<=11;j++)B(wood,j*.86,5.85,-31.26,.129,1.79,.195)
for(let [X,Z,W,H,n] of [[0,-48,20.4,7.8,5],[-16.7,-41.5,13,5.2,3],[16.7,-41.5,13,5.2,3]]){
 for(let [y,c,h,front,w] of [[.447,slate,.894,.24,.02],[.987,wood,.177,.267,.044],[1.11,och,.059,.296,.06],[H-.411,dk,.467,.256,.032],[H-.69,och,.074,.291,.053]])B(c,X,y,Z-front,W-w,h,.27)
 for(let j=0;j<=n;j++){
  let x=X+W*(j/n-.5)
  B(lac,x,H/2-.013,Z-.33,.254,H-.036,.299)
  for(let t=0;t<3;t++)B([jade,dk,och][t],x,H-.94+.197*t,Z-.42-.15*t,.458+.28*t,.209,.53+t*.25)
  if(j===n)continue
  x+=W/(2*n)
  let y=H*.48
  B(0xefd091,x,y,Z-.236,W/n-.412,H*.565,.11)
  add(new T.CylinderGeometry(1.08,1.08,.15,8).rotateX(Math.PI/2).translate(x,y,Z-.35),ink)
  for(let k=-3;k<=3;k++)B(wood,x+.238*k,y,Z-.45,.071,2*Math.sqrt(1.04-.0566*k*k),.081)
  for(let k=0;k<8;k++){
   let p=a=>[x+1.073*Math.sin(a*Math.PI/4),y+1.073*Math.cos(a*Math.PI/4),Z-.495]
   rod(lac,p(k),p(k+1),.12);rod(och,p(k).map((v,i)=>i===2?v-.108:v),p(k+1).map((v,i)=>i===2?v-.108:v),.039)
  }
  if(n===5)for(let k=-5;k<=5;k++)B(wood,x+.245*k,6.19,Z-.27,.086,1.021,.168)
 }
}
function paint23(m){
 const previous=m.onBeforeCompile
 m.onBeforeCompile=function(h,...a){
 previous.call(this,h,...a)
 h.uniforms.lantern23=emit7
 h.vertexShader='varying vec3 portal23;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nportal23=(modelMatrix*vec4(position,1.)).xyz;')
 h.fragmentShader='varying vec3 portal23; uniform float lantern23;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec3 q23=vec3(abs(portal23.x),portal23.y,portal23.z+30.5);
 float dx23=min(abs(q23.x-2.51),min(abs(q23.x-7.42),abs(q23.x-5.4)));
 vec3 d23=vec3(dx23,q23.y-5.19,q23.z);
 vec3 a23=vec3(min(abs(q23.x-12.48),abs(q23.x-20.76)),q23.y-3.71,q23.z);
 float light23=1.94*exp(-dot(d23,d23)*.318)+1.8*exp(-dot(a23,a23)*.31);
 light23+=.93*exp(-.052*(q23.y-15.)*(q23.y-15.)-.031*(q23.z+9.25)*(q23.z+9.25));light23+=.72*exp(-.036*pow(abs(q23.y-9.),2.)-.024*q23.z*q23.z);
 totalEmissiveRadiance+=lantern23*(diffuseColor.rgb+vec3(.028))*vec3(1.,.48,.156)*light23;`)
 }
 m.customProgramCacheKey=()=> 'rear23'+m.type
}
function entry23(){
 for(let [x,w,h] of [[0,3,4],[5.4,1.9,3.3],[-5.4,1.9,3.3]]){
  for(let sign of [-1,1]){
   let u=x+sign*(w*.5+.139)
   B(lac,u,h*.5,-31.205,.253,h,.257)
   for(let y of [.12,.47,h-.215])B(och,u,y,-31.199,.299,.067,.314)
   if(zone22!==4){
    B(lac,x+sign*(w*.5-.08),h/2,-31.72-w/4,.121,h,w/2)
    for(let y of [.116,h-.116])B(och,x+sign*(w*.5-.08),y,-31.72-w/4,.142,.06,w/2)
   }
  }
  for(let [c,y,d,k] of [[dk,.18,.53,.35],[och,.021,.56,.044],[och,.34,.59,.056],[jade,.441,.72,.127]])B(c,x,h+y,-31.16,w+.75,k,d)
  for(let j=-3;j<=3;j++)B(brass,x+j*w/7,h+.18,-30.873,.133,.133,.051,Math.PI*.25)
 }
 for(let s of [-1,1]){
  for(let x of [2.51,5.4,7.42,9.14,12.48,20.76]){
   let y=x>10?3.76:5.22,z=x>10?-30.48:-30.24,X=x*s
   rod(dk,[X,y+.35,z],[X,x<10?7.43:4.97,z],.026)
   lit9(X,y,z,.369,.447,.369,0)
   for(let j of [-1,1])rod(och,[X,y+j*.385,z],[X,y+j*.476,z],.213)
   for(let j=-2;j<=2;j++){
    let a=j*.581
    cord(och,seq(9,t=>{let r=.374*Math.cos((t-.5)*2.17);return [X+Math.sin(a)*r,y+.447*Math.sin((t-.5)*2.17),z+Math.cos(a)*r]}),.009,4)
   }
   rod(och,[X,y-.443,z],[X,y-.78,z],.047)
   bead(ver,X,y-.82,z,.069)
  }
  for(let x of [3.37,7.95,12.9,20.7]){
   let h=x>10?4.88:7.19
   for(let j=0;j<4;j++)B([lac,och,jade,ver][j],s*x,h-.57+j*.17,-30.91+j*.192,.71+j*.37,.177,.56+j*.21)
  }
  for(let x of [2.94,8.22]){
   let X=s*x
   B(0xf1ce8e,X,2.64,-31.008,2.01,3.489,.098)
   add(new T.CylinderGeometry(.952,.952,.13,8).rotateX(Math.PI/2).translate(X,2.78,-30.884),ink)
   for(let j=-3;j<=3;j++)B(wood,X+j*.205,2.78,-30.805,.053,Math.sqrt(.84-.042*j*j)*2,.067)
   for(let j=0;j<8;j++){
    const p=a=>[X+.956*Math.sin(a*Math.PI/4),2.78+.956*Math.cos(a*Math.PI/4),-30.786]
    rod(dk,p(j),p(j+1),.104);rod(och,p(j).map((v,i)=>i===2?v+.096:v),p(j+1).map((v,i)=>i===2?v+.096:v),.032)
   }
   for(let j of [-1,1])B(brass,X,2.78+j*.39,-30.758,1.51,.047,.061)
  }
 }
 for(let j=-12;j<=12;j++){
  let x=j*.782
  B(ink,x,6.29,-31.104,.728,.95,.143)
  for(let t of [-1,1])B(wood,x+t*.224,6.29,-31.014,.058,.942,.087)
  B(brass,x,6.29,-30.965,.291,.291,.076,Math.PI/4)
  B(jade,x,6.29,-30.917,.187,.187,.054,Math.PI/4)
 }
 for(let y of [5.776,6.806])B(och,0,y,-30.959,20.43,.065,.106)
 // Vertical strokes are drawn into one small sign shared across the façade.
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 let ctx=canvas.getContext('2d')
 ctx.fillStyle='#211c1b';ctx.fillRect(0,0,512,128);ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold 103px "Noto Serif CJK TC","Songti TC",serif'
 ctx.fillStyle='#ffd586';ctx.strokeStyle='#ffce64';ctx.lineWidth=1.6
 Array.from('殿音觀').forEach((t,j)=>{ctx.strokeText(t,116+140*j,64);ctx.fillText(t,116+140*j,64)})
 const label23=document.createElement('canvas');label23.width=256;label23.height=64;label23.getContext('2d').drawImage(canvas,0,0,256,64)
 const tex=new T.CanvasTexture(label23);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
 const plaque=new T.Mesh(new T.PlaneGeometry(3.63,1.019),new T.MeshBasicMaterial({map:tex}))
 plaque.position.set(0,5.478,-30.389);scene.add(plaque)
 B(dk,0,5.478,-30.64,4.13,1.428,.48)
 for(let t of [-1,1]){
  B(och,0,5.478+t*.553,-30.353,3.877,.067,.083)
  B(och,1.903*t,5.478,-30.353,.067,1.119,.083)
  B(ver,0,5.478+t*.673,-30.41,4.36,.111,.246)
  for(let j of [-1,1])B(brass,1.987*t,5.478+j*.469,-30.318,.18,.18,.097,Math.PI/4)
 }
}
entry23()
for(let s of [-1,1]){
 let point=t=>[s*(7.5-.4*t),5.9-.45*Math.sin(t*Math.PI),-15.7-14.9*t]
 cord(dk,seq(18,point),.022)
 for(let i=0;i<8;i++){
  let [x,y,z]=point((i+.5)/8)
  lit9(x,y-.33,z,.23,.283,.23,0)
  rod(brass,[x,y-.551,z],[x,y-.638,z],.119)
  rod(och,[x,y-.62,z],[x,y-.832,z],.037)
 }
}
paint23(emit22().material)
}

)()
let lights9=[]
for(let x of [-8.6,-3.9,3.9,8.6,-18.1,18.1]){
 let y=Math.abs(x)>10?3.72:5.18,z=Math.abs(x)>10?11.16:18.13
 let lamp=new T.Mesh(new T.SphereGeometry(.31,16,10),new T.MeshStandardMaterial({color:0xb7240f,emissive:0xff4812}))
 lamp.position.set(x,y,z);lamp.scale.y=1.26;scene.add(lamp);lights9.push(lamp)
 for(let k of [-1,1]){let rim=new T.Mesh(new T.CylinderGeometry(.158,.158,.083,16),new T.MeshStandardMaterial({color:0xd59849}));rim.position.set(x,y+.367*k,z);scene.add(rim)}
 let chain=new T.Mesh(new T.CylinderGeometry(.018,.018,1.02,6),new T.MeshStandardMaterial({color:0x722a1c}));chain.position.set(x,y+.86,z);scene.add(chain)
 glow7(x,y,z+.32,3.35,0xff8b3c)
 wash9(x,.058,z+1.46,6.4,0,.55)
 wash9(x,y-1.2,z+.73,6.6,1,.25)
}
 g.scene.traverse(o=>{if(o.material?.name==='Material_225')o.visible=false})
 
 let root=g.scene;root.name='V24 temple exterior shell';root.traverse(o=>{if(o.material?.name==="Cloud"){o.visible=false;return}if(o.isMesh){o.castShadow=o.receiveShadow=true}});remake(root);copy23();scene.add(root);sakura();signs()

 root.traverse(o=>{if(o.isMesh&&['earth','Material_139','Art_cream'].includes(o.material.name))o.visible=false})
 // Pull the calligraphy plane off the carved backing along its world normal.
 const sign=root.getObjectByName('mesh_72_1')
 if(sign?.material.name==='Material_179'){
  root.updateMatrixWorld(true)
  const inv=sign.parent.matrixWorld.clone().invert()
  sign.position.add(V(0,0,.046).applyMatrix4(inv).sub(V().applyMatrix4(inv)))
 }
 removeLegacyTempleSurfaces(T,root)
 // All of these are retired baked props, never re-enabled by the room logic.
 // Detach once before the shader warm-up and LOD pass. Active siblings may
 // still own the same attributes or textures, so don't dispose shared data.
 const obsolete=[];
 root.traverse(o=>{if(o.isMesh&&!o.visible&&!o.children.length)obsolete.push(o)});
 root.userData.retired35=obsolete.length;
 for(const mesh of obsolete)mesh.parent.remove(mesh);
 return root
}

// The baked V24 exterior contains its old ground and part of a prior interior.
// Keep the shell and perimeter steps, but do not draw legacy faces underneath the restored rooms.
function removeLegacyTempleSurfaces(T,root){
 root.updateMatrixWorld(true)
 const v=new T.Vector3(), m=new T.Matrix4()
 // These exact meshes are the old, fully replaced main-room partitions,
 // wall plinths and altar slab. They are baked into the exterior GLB, not
 // another temple instance. The restored V24 room already provides them.
 const retiredMain=new Map([['mesh_0_2','Material_4'],['mesh_56','Material_144'],
  ['mesh_6','Material_16'],['mesh_61_1','Material_148'],
  // The baked low ceiling, its framing, duplicate hanging rods, columns
  // and shrine canopies overlap the detailed room built in v24-interior.
  ['mesh_50_5','Material_140'],['M118','Material_19'],['M119','Material_14'],
  ['M413','Material_80'],['M464','Material_87'],
  ...['M414','M465'].map(name=>[name,'Material_14']),
  ...['M122','M123','M417','M418','M468','M469'].map(name=>[name,'Material_13']),
  ...['M838','M839','M840','M841','M842','M843'].map(name=>[name,'Material_141']),
  ...['M844','M845','M846','M847'].map(name=>[name,'Material_0']),
  ...['M885','M889'].map(name=>[name,'Material_146']),
  ...Array.from({length:10},(_,k)=>['M'+(19+k*5),'Material_12']),
  ...['M265','M270','M403','M454'].map(name=>[name,'Material_13']),
  ...['M266','M271'].map(name=>[name,'Material_4']),
  ...['M404','M455'].map(name=>[name,'Material_14']),
  ...['M915','M919','M928','M944'].map(name=>[name,'Material_144'])])
 const stone=new Set(['Art_sand','Art_stone','Sand','Limestone','Inlay','Granite','Material_50','Material_105','Material_126','Art_ochre','Art_cream'])
 function inRoom(x,y,z){
  const ax=Math.abs(x)
  if(y<-.10)return false
  return (ax<11.66&&z>-14.68&&z<14.68&&y<(ax>6.22&&z>0?7.05:9.83))
    ||(ax>12.35&&ax<22.94&&z> -11.48&&z<10.29&&y<5.14)
    ||(ax>10.43&&ax<23.07&&z>-41.36&&z<-31.64&&y<5.13)
    ||(ax<9.9&&z>-47.9&&z<-31.68&&y<7.62)
 }
 function onCourt(x,y,z){return Math.abs(x)<=25.42&&z>=15.12&&z<53.51&&y>=-.16&&y<=.16}
 root.traverse(o=>{
  if(!o.visible||!o.isMesh||!o.geometry.index)return
  if(retiredMain.get(o.name)===o.material?.name){o.visible=false;return}
  const g=o.geometry,p=g.attributes.position,idx=g.index
  if(!p||p.count===0)return
  g.computeBoundingBox()
  const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld)
  if(box.max.z<-48||box.min.z>53.51||box.max.x<-25.42||box.min.x>25.42||box.min.y>9.83)return
  const room=new Uint8Array(p.count),court=new Uint8Array(p.count)
  m.copy(o.matrixWorld)
  const stoneSurface=stone.has(o.material?.name)
  const oldBoards=o.name==='mesh_96_2'&&o.material?.name==='Art_nut'
  const oldTie=o.name==='mesh_96_7'&&o.material?.name==='Art_dark'
  const eave=/^(mesh_72|mesh_96_(5|6|7|9|11))$/.test(o.name)
  const trimmed=[],inv=eave?m.clone().invert():null;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m)
   if(inRoom(v.x,v.y,v.z))room[i]=1
   // The old side boards straddle both sides of the new plaster. Remove
   // their lower AND upper faces without touching the outward-facing tiles.
   const ax=Math.abs(v.x)
   if(oldBoards&&ax>12.22&&ax<23.09&&v.z>-7.3&&v.z<10.23&&v.y>5.01&&v.y<5.26)room[i]=1
   if(oldTie&&ax>12.19&&ax<23.13&&v.z>4.33&&v.z<4.84&&v.y>4.58&&v.y<5.19)room[i]=1
   if(eave&&ax<11.986&&(
      (ax>11.5&&v.z>1.27&&v.z<12.42&&v.y>5.45&&v.y<8.99)||
      (ax>9.4&&v.z>-2.46&&v.z<-1.64&&v.y>6.38&&v.y<7.48))){
    room[i]=1
    // Faces crossing the partition remain closed on the outside.
    const q=v.clone();q.x=Math.sign(v.x)*11.986;q.applyMatrix4(inv)
    trimmed.push(i,q.x,q.y,q.z)
   }
   if((oldTie||o.name==='mesh_96_5')&&ax>12.12&&ax<23.07&&v.z>1.35&&v.z<1.75&&v.y>4.75&&v.y<5.46){
    const q=v.clone();q.y=5.11+(v.y-4.75)*.48;q.applyMatrix4(inv)
    trimmed.push(i,q.x,q.y,q.z)
   }
   // Include the undersides and the narrow walls of the old pavers.
   // Their tops are tilted and many sides reach down to -0.133 m.
   if((o.material?.name==='Art_stone'||o.material?.name==='Art_sand')&&Math.abs(v.x)>11.73&&Math.abs(v.x)<24.68
     &&v.z>=10.13&&v.z<=15.18&&v.y>=-.16&&v.y<=.04)court[i]=1
   if(stoneSurface&&onCourt(v.x,v.y,v.z))court[i]=1
  }
  const keep=[]
  for(let i=0;i<idx.count;i+=3){const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2)
   if((room[a]&&room[b]&&room[c])||(court[a]&&court[b]&&court[c]))continue
   keep.push(a,b,c)
  }
  if(!keep.length)o.visible=false
  else if(keep.length!==idx.count||trimmed.length){
   // Clones in the imported GLB can share geometry. Never mutate another mesh's indices.
   o.geometry=g.clone();o.geometry.setIndex(keep)
   if(trimmed.length){
    const pos=o.geometry.attributes.position
    for(let j=0;j<trimmed.length;j+=4)pos.setXYZ(trimmed[j],trimmed[j+1],trimmed[j+2],trimmed[j+3])
    o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere()
   }
  }
 })
}
