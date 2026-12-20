function outside(T,scene){const V=(...p)=>new T.Vector3(...p),honor=[["\u963f\u8a60", false], ["\u8a69\u65b9", false], ["Chu", false], ["\u8521\u6167", false], ["\u7626\u7626", false], ["Albert Chang", false], ["\u9ece\u7d46", false], ["\u5c71\u8c6c", false], ["Emily", false], ["40607", false], ["Near", false], ["\u52ad\u81fb", false], ["\u6a59\u6a59\u5471", false], ["\u611f\u8b1d\u5abd\u7956\u8acb\u5abd\u7956\u4fdd\u4f51", false], ["\u963f\u7d5c", false], ["80554", false], ["\u5289\u5b87\u5be7\u7684\u661f\u661f\u7cd6", false], ["\u5c0f\u82b1", false], ["HeoSoMi\ud5c8\uc18c\ubbf8", false], ["Joy", false], ["\u561f\u561f\u515c\u515c", false], ["Ailsa", false], ["Elaine", false], ["wish", false], ["valkyrie00", false], ["\u6c34\u51cc", true], ["\u96c5\u921e", true], ["\u7cd6\u7cd6", true]]
let rot=0,ox=0,oz=0,seed=2817,rand=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI
const cream=0xffebbf,milk=0xfff5db,wood=0x904729,dark=0x59353a,navy=0x1b4055,gold=0xf3ad3c,leaf=0x559741,red=0xdc4731,gl=0x325063,base=new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),group=[]
function piece(g,c,x,y,z,a=0,b=0,d=0){
 g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z);if(rot)g.rotateY(rot);g.translate(ox,0,oz)
 let n=g.attributes.position.count,col=new Float32Array(n*3),C=new T.Color(c).convertSRGBToLinear();for(let i=0;i<n;i++)C.toArray(col,i*3)
 g.setAttribute('color',new T.BufferAttribute(col,3));group.push(g);if(group.length>=220)flush()
}
function flush(batch=group,mat=base){
 let N=0,I=0;for(let g of batch){N+=g.attributes.position.count;I+=g.index?g.index.count:g.attributes.position.count}
 let geo=new T.BufferGeometry(),idx=N<=65535?new Uint16Array(I):new Uint32Array(I)
 for(let k of ['position','normal','color']){
 let ar=new Float32Array(N*3),n=0;for(let g of batch){ar.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}geo.setAttribute(k,new T.BufferAttribute(ar,3))}
 let n=0,i=0;for(let g of batch){for(let j=0;j<(g.index?g.index.count:g.attributes.position.count);j++)idx[i++]=n+(g.index?g.index.array[j]:j);n+=g.attributes.position.count;g.dispose()}
 geo.setIndex(new T.BufferAttribute(idx,1));let m=new T.Mesh(geo,mat);scene.add(m);m.castShadow=m.receiveShadow=true;batch.length=0
}
const B=(c,x,y,z,w,h,l,f=0,...ang)=>piece(f?new T.RoundedBoxGeometry(w,h,l,1,f,true):new T.BoxGeometry(w,h,l),c,x,y,z,...ang),
 S=(c,x,y,z,w,h,l,a=0,q=9)=>piece(new T.SphereGeometry(1,q,q<8?4:6).scale(w,h,l),c,x,y,z,0,0,a),
 D=(c,x,y,z,t,u,h,a=0,b=0)=>piece(new T.CylinderGeometry(t,u,h,12),c,x,y,z,a,0,b)
function mark(txt,c,x,y,z,w,h){
 let cv=document.createElement('canvas');cv.width=512;cv.height=128
 let ctx=cv.getContext('2d');ctx.font='bold 105px "Noto Serif CJK TC","Songti TC",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c
 Array.from(txt).forEach((s,i)=>ctx.fillText(s,512*(i+.5)/txt.length,61,500/txt.length))
 let tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,alphaTest:.04}));m.position.set(x,y,z).applyAxisAngle(V(0,1,0),rot).add(V(ox,0,oz));m.rotation.y=rot;scene.add(m)
}
function bar(c,x,y,z,X,Y,Z,t,u=t){
 let v=V(X-x,Y-y,Z-z),g=new T.CylinderGeometry(u,t,v.length(),7)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize())));piece(g,c,(x+X)/2,(y+Y)/2,(z+Z)/2)
}
const jade=0x275b57,lac=0xa12d1e,brass=0xf0b955,stone=0x877b72,pale=0xffe0ac,slate=0x374554
function run(x,z,X,Z){
 const L=Math.hypot(X-x,Z-z),angle=Math.atan2(z-Z,X-x)
 ox=x;oz=z;rot=angle
 const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(L,0);sh.lineTo(L,2.5);sh.lineTo(0,2.5);sh.closePath()
 let n=Math.floor((L-2)/6.5)
 for(let k=0;k<n;k++){
  const u=L/2+(k-(n-1)/2)*6.5,H=1.45,h=new T.Path()
  for(let j=0;j<8;j++){
   let a=pi/8+j*pi/4,x=u+.6*Math.cos(a),y=H+.6*Math.sin(a)
   h[j?'lineTo':'moveTo'](x,y)
   for(let r of [.6,.707])bar(r===.6?pale:jade,u+r*Math.cos(a),H+r*Math.sin(a),0,u+r*Math.cos(a+pi/4),H+r*Math.sin(a+pi/4),0,r===.6?.066:.049)
   bar(jade,x,y,0,u+.21*Math.cos(a),H+.21*Math.sin(a),0,.026)
   bar(brass,u+.21*Math.cos(a),H+.21*Math.sin(a),0,u+.21*Math.cos(a+pi/4),H+.21*Math.sin(a+pi/4),0,.028)
  }h.closePath();sh.holes.push(h)
 }
 let g=new T.ExtrudeGeometry(sh,{depth:.36,bevelEnabled:false,curveSegments:1})
 let o=new T.Mesh(g.translate(0,0,-.18),brick);o.position.set(x,0,z);o.rotation.y=angle;o.castShadow=o.receiveShadow=true;scene.add(o)
 B(stone,L/2,.154,0,L,.32,.49);B(lac,L/2,2.45,0,L,.15,.5)
 B(jade,L/2,2.595,0,L+.07,.17,.77);B(0x54816a,L/2,2.736,0,L+.04,.14,.48)
 for(let i=0;i<=n;i++){
  let a=n?L/2+(i-n*.5)*6.5:L/2
  if(a<.22||a>L-.22)continue
  B(lac,a,1.347,0,.36,2.066,.49);B(pale,a,2.31,0,.44,.1,.54)
 }
 ox=oz=rot=0
}
let cv=document.createElement('canvas');cv.width=512;cv.height=512
let ctx=cv.getContext('2d');ctx.fillStyle='#b47c5b';ctx.fillRect(0,0,512,512)
for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
 ctx.fillStyle=['#ae4833','#b74a33','#c35840','#ad412e'][Math.floor(rand()*4)]
 ctx.fillRect((i+(j%2)*.5)*512/6,j*512/12,83,40)
}
let tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1/2.3,1/2.3);tex.anisotropy=4
const brick=new T.MeshStandardMaterial({map:tex,roughness:.86})
for(let s of [-1,1]){
 run(25.6*s,-50.5,25.6*s,-29);run(25.6*s,-26.2,25.6*s,53.5)
 run(8.1*s,53.5,25.6*s,53.5)
 for(let z of [-29,-26.2]){B(lac,s*25.6,1.55,z,.65,3.11,.421);B(stone,s*25.6,.32,z,.76,.65,.49)}
 B(jade,s*25.6,3.21,-27.6,1.52,.34,3.84);B(brass,s*25.6,2.96,-27.6,.73,.15,3.25)
}
run(-25.6,-50.5,25.6,-50.5);flush()
function lantern(x,y,z,k){
 S(0xe74323,x,y,z,.33*k,.445*k,.33*k,0,14)
 for(let i of [-1,1])D(brass,x,y+.394*i*k,z,.182*k,.182*k,.103*k)
 D(brass,x,y-.55*k,z,.046*k,.066*k,.28*k)
}
function roof(w,d,h,lift,rise){
 let mid=w/2
 for(let s of [-1,1]){
 let p=[],f=[],nx=Math.ceil(w*4),nz=7
 const pt=(a,t)=>[a*(mid-(1-t)*d*.265),h+rise*(1-t)**2+lift*Math.abs(a)**6*(.45+.55*t),s*t*d*.5]
 for(let i=0;i<=nx;i++){
  let a=i*2/nx-1
  for(let j=0;j<=nz;j++){
   let q=pt(a,j/nz);p.push(...q)
   if(i&&j){let k=p.length/3-1;f.push(k-9,k-8,k,k-9,k,k-1)}
   if(j&&i%2===0)bar(0xe57d47,...pt(a,(j-1)/nz),...q,.057)
  }
  if(i){let A=pt(a-2/nx,1),Q=pt(a,1);bar(lac,...A,...Q,.123);bar(brass,A[0],A[1]-.108,A[2],Q[0],Q[1]-.108,Q[2],.049)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f);g.computeVertexNormals();piece(g,0xc5532f,0,0,0)
 for(let i=0;i<22;i++){
  let at=t=>[s*t*(mid-d*.265+.52),h+rise+.13+lift*.52*t**6+.57*t**14,0]
  bar(i>18?brass:jade,...at(i/22),...at((i+1)/22),.144)
 }
 }
}
base.side=T.DoubleSide
// 廟門
oz=53.5
for(let s of [-1,1]){
 B(0xc34831,s*5.02,2.19,0,6.18,4.4,4.55)
 B(stone,s*5.02,.36,0,6.2,.72,4.7)
 for(let k of [-1,1]){
  B(pale,s*5.04,2.36,k*2.285,4.61,2.62,.093)
  B(jade,s*5.04,2.36,k*2.35,4.34,2.35,.113)
  for(let i=-6;i<=6;i++)B(0xc55a34,s*5.04+i*.31,2.36,k*2.43,.108,2.28,.136)
  for(let h of [1.54,3.18])B(brass,s*5.04,h,k*2.48,4.34,.069,.085)
  for(let x of [2.06,7.84]){
   D(lac,s*x,2.53,k*2.59,.27,.31,5.07)
   D(stone,s*x,.33,k*2.59,.46,.486,.66)
   for(let i=0;i<3;i++)B([brass,jade,lac][i],s*x,4+.27*i,k*2.59,.79+i*.39,.23,.84+i*.37)
  }
  lantern(s*3.48,3.9,k*3.19,1.04)
 }
}
let sh=new T.Shape();sh.moveTo(-1.93,2.52);sh.absarc(0,2.52,1.93,pi,0,true);sh.lineTo(1.93,4.56);sh.lineTo(-1.93,4.56);sh.closePath()
piece(new T.ExtrudeGeometry(sh,{depth:4.54,bevelEnabled:false}),lac,0,0,-2.27)
for(let k of [-1,1])for(let i=0;i<24;i++){
 let A=i*pi/24,e=A+pi/24
 bar(pale,1.92*Math.cos(A),2.52+1.92*Math.sin(A),k*2.31,1.92*Math.cos(e),2.52+1.92*Math.sin(e),k*2.31,.113)
}
B(jade,0,4.865,0,16.67,.58,5.89);B(brass,0,5.17,0,17.05,.095,6.07)
roof(19.7,7.18,5.39,1.07,1.67)
for(let k of [0,pi]){
 rot=k;B(brass,0,4.93,3.56,4.05,1.15,.18,.085);B(inkColor(),0,4.93,3.665,3.9,1.012,.1)
 mark('天后宮','#ffdc85',0,4.93,3.757,3.41,.87)
}
function inkColor(){return 0x193e42}
rot=0;oz=45.9
const slabs35=[];
for(let s of [-1,1]){
 B(lac,s*7.9,1.8,0,12.2,3.6,.6);B(stone,s*7.9,.255,0,12.2,.51,.81)
 for(let x of [1.94,12.29,13.79]){B(jade,x*s,1.86,0,.33,3.57,.83);B(brass,x*s,1.84,-.445,.065,3.45,.06)}
 B(brass,s*6.95,1.62,-.35,8.58,2.26,.16);B(0x232324,s*6.95,1.62,-.438,8.46,2.14,.055)
 // Gilt frame, bevel and lacquer face in the same architectural batch.
 B(0x54201a,s*6.95,3.092,-.342,4.08,.645,.139)
 B(0xce8b32,s*6.95,3.092,-.416,4.02,.602,.055)
 B(0x761f19,s*6.95,3.092,-.449,3.946,.532,.046)
 rot=pi;mark('榮譽功德榜','#ffe19b',-s*6.95,3.092,.489,3.55,.476);rot=0
 const a=document.createElement('canvas');a.width=2048;a.height=494;
 const tex=new T.CanvasTexture(a);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.54,emissive:0xfff6df,emissiveIntensity:.43,emissiveMap:tex})
 mat.userData.festive=true
 const slab=new T.Mesh(new T.PlaneGeometry(8.3,2),mat)
 slab.rotation.y=pi;slab.position.set(s*6.95,1.62,45.42);slab.name='honor-'+s;scene.add(slab)
 slabs35.unshift(slab) // +X is on the left when looking from the temple.
}
{
 // Repaint only when the list changes. The canvas and GPU texture live as
 // long as the wall, including after an editor save or sponsor registration.
 let latest='',saved
 function paint(rows,force=false){
  const key=JSON.stringify(rows)
  if(!force&&latest===key)return
  latest=key;saved=rows
  const split=Math.ceil(rows.length/2)
  slabs35.forEach((slab,side)=>{
   const tex=slab.material.map,cv=tex.image,c=cv.getContext('2d'),w=cv.width,h=cv.height
   const entries=side?rows.slice(split):rows.slice(0,split)
   const n=entries.length,colN=Math.max(1,Math.ceil(n/Math.max(5,Math.min(9,Math.ceil(n/3))))),rowN=Math.max(4,Math.ceil(n/colN))
   const cw=(w-84)/colN,rh=(h-78)/rowN,fs=Math.min(56,rh*.65,cw*.122)
   const face='"Noto Serif CJK TC","Songti TC","Noto Sans TC","PingFang TC",serif'
   const bg=c.createLinearGradient(0,0,0,h)
   bg.addColorStop(0,'#171d21');bg.addColorStop(.47,'#262a2e');bg.addColorStop(1,'#10171d')
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   let seed=6857
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
   c.fillStyle='rgba(241,222,177,.075)'
   for(let i=0;i<3500;i++)c.fillRect(rnd()*w,rnd()*h,2,2)
   c.strokeStyle='#a98242';c.lineWidth=3;c.strokeRect(15,15,w-30,h-30)
   c.strokeStyle='#765b36';c.lineWidth=1.5;c.strokeRect(24,24,w-48,h-48)
   c.fillStyle='rgba(217,171,92,.32)'
   for(let k=1;k<colN;k++)c.fillRect(41+k*cw,52,2,h-104)
   c.textBaseline='middle'
   entries.forEach(([name,high,amount],i)=>{
    const x=42+Math.floor(i/rowN)*cw,y=39+(i%rowN+.5)*rh
    const pad=Math.min(22,.04*cw),room=cw-pad*2
    const fsA=.78*fs
    c.font='600 '+fsA+'px '+face
    const amtW=amount?Math.min(room*.45,c.measureText(amount).width):0
    const nameW=amount?room-amtW-pad:room
    let fill='#f4eee4'
    if(high){
     fill=c.createLinearGradient(0,y-fs*.5,0,y+fs*.5)
     fill.addColorStop(0,'#fff6c7');fill.addColorStop(.6,'#ffda70');fill.addColorStop(1,'#dc983d')
    }
    c.textAlign='left';c.font='700 '+fs+'px '+face
    c.fillStyle='#08090c';c.fillText(name,x+pad+2,y+3,nameW)
    c.fillStyle=fill;c.fillText(name,x+pad,y,nameW)
    if(amount){
     c.textAlign='right';c.font='600 '+fsA+'px '+face
     c.fillStyle='#08090c';c.fillText(amount,x+cw-pad+2,y+3,amtW)
     c.fillStyle=fill;c.fillText(amount,x+cw-pad,y,amtW)
    }
   })
   tex.needsUpdate=true
  })
 }
 if(typeof window.MZ_HONOR35==='function')window.MZ_HONOR35(slabs35,paint)
 else paint(honor.filter((v,i)=>!(i%2)).concat(honor.filter((v,i)=>i%2)))
 if(document.fonts?.status==='loading')document.fonts.ready.then(()=>{if(saved)paint(saved,true)}).catch(()=>{})
}
{
 // A thin chased gilding, one front-facing mesh. A single uniform replaces
 // the 70 ms JavaScript loop and two per-instance colour buffer uploads.
 const pos=[],uv=[],idx=[],z=45.39
 let offset=0
 const segment=(a,b,c,d,r=.069)=>{
  const dx=c-a,dy=d-b,l=Math.hypot(dx,dy),u=dy*r/l,v=-dx*r/l,n=pos.length/3
  pos.push(a+u,b+v,z,a-u,b-v,z,c-u,d-v,z,c+u,d+v,z)
  uv.push(offset,0,offset,1,offset+l,1,offset+l,0)
  idx.push(n,n+1,n+2,n,n+2,n+3);offset+=l
 }
 const frame=(x,y,w,h,r)=>{
  const a=x-w*.5,b=y-h*.5
  segment(a,b,a+w,b,r);segment(a+w,b,a+w,b+h,r)
  segment(a+w,b+h,a,b+h,r);segment(a,b+h,a,b,r)
 }
 segment(-13.80,.51,-13.80,3.59)
 segment(-13.80,3.59,13.80,3.59)
 segment(13.80,3.59,13.80,.51)
 for(const s of [-1,1]){
  frame(s*6.95,1.62,8.48,2.15,.058)
  frame(s*6.95,3.092,4.02,.59,.047)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx)
 const clock={value:0}
 const mat=new T.ShaderMaterial({uniforms:{time35:clock},transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,toneMapped:false,
  vertexShader:`
   varying vec2 strip35;
   varying float fade35;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    strip35=uv;
    fade35=1.-smoothstep(24.,58.,length(p.xyz));
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 strip35;
   varying float fade35;
   uniform float time35;
   void main(){
    float s=abs(strip35.y-.5)*2.;
    float rim=1.-smoothstep(.08,.24,s);
    float halo=1.-smoothstep(0.,1.,s);
    float wave=.5+.5*cos(strip35.x*1.25-time35*1.5707963);
    float a=fade35*(.16*halo*halo+.38*rim)*(.70+.64*wave*wave);
    gl_FragColor=vec4(1.,.59,.18,a);
   }`})
 const light=new T.Mesh(geo,mat)
 light.name='功德榜・流金';light.raycast=()=>{}
 light.onBeforeRender=()=>{clock.value=(performance.now()%64000)*.001}
 scene.add(light)
}
B(lac,0,3.29,0,3.6,.62,.6);B(brass,0,3.59,0,28.22,.086,.91);B(jade,0,3.76,0,28.54,.25,1.02)
for(let s of [-1,1])lantern(2.33*s,3,-.73,.68)
flush()
ox=29.1;oz=-50.75
for(let s of [-1,1]){D(lac,s*3.5,3,0,.31,.36,6);B(stone,s*3.5,.47,0,.91,.96,.91);lantern(s*2.82,4.73,0,.92)}
B(lac,0,5.62,0,10.6,.68,.86);roof(11.6,2.42,6.13,.81,1.09)
for(let k of [pi,0]){rot=k;B(jade,0,5.76,.59,4.43,1.01,.38);mark('天后小鎮','#ffdf89',0,5.76,.79,3.95,.81)}
ox=oz=0
for(let s of [-1,1]){
 let end=s>0?118:105
 for(let x=2.3;x<end;x+=2)B(0xfffbec,x*s,.51,63.68,.105,1.06,.105)
 for(let y of [.55,1])B(0xfffbec,(end+2.3)*.5*s,y,63.68,end-2.3,.075,.085)
 B(0xe4d3b9,2.42*s,-.57,65.7,.238,1.31,3.8)
}
flush()

// 八角金爐. Keep the ash bed, fire door and open chimney on the game's burn station.
{
 ox=-10.5;oz=27;rot=pi/2;
 const deep=0x552422,bronze=0x975128,warm=0xefbb63,verm=0xbf4931,darkJade=0x19433f,teal=0x28756e;
 const oct=(c,y,t,b,h)=>piece(new T.CylinderGeometry(t,b,h,8,1,true,pi/8),c,0,y,0);
 const cap=(c,y,t,b,h)=>piece(new T.CylinderGeometry(t,b,h,8,1,false,pi/8),c,0,y,0);
 cap(0x726762,.115,1.46,1.46,.23);cap(0xcbb198,.29,1.37,1.43,.12);
 cap(0x8e786e,.435,1.35,1.32,.17);cap(bronze,.562,1.38,1.38,.084);
 cap(warm,.638,1.32,1.36,.068);oct(verm,1.605,1.245,1.245,1.872);
 cap(deep,2.574,1.34,1.28,.09);cap(warm,2.646,1.38,1.38,.05);
 // Uprights with gilded feet, diamond insets and parallel frame rails.
 for(let j=0;j<8;j++){
  const a=pi*j/4+pi/8,x=Math.sin(a)*1.212,z=Math.cos(a)*1.212;
  B(deep,x,1.605,z,.104,1.872,.113,0,0,a);
  for(const y of [.771,2.438])B(warm,x,y,z,.135,.145,.14,0,0,a);
  if(!j)continue;
  rot=pi/2+pi*j/4;
  B(deep,0,1.59,1.158,.70,1.48,.034);
  B(0x98452c,0,1.59,1.18,.621,1.4,.021);
  B(brass,0,1.64,1.2,.414,.414,.026,0,0,0,pi/4);
  B(lac,0,1.64,1.221,.293,.293,.021,0,0,0,pi/4);
  B(warm,0,1.64,1.242,.127,.127,.02,0,0,0,pi/4);
  rot=pi/2;
 }
 // Swept octagonal tile skirt. The corners turn up into the gilt ridge tips.
 const ring=(r,h,u)=>Array.from({length:16},(_,i)=>{
  const a=i*pi/8,d=r*(i%2?1:Math.cos(pi/8));
  return [d*Math.sin(a),h+(i%2?u:0),d*Math.cos(a)];
 });
 const skirt=(r,h,R,H,u,c,C=0)=>{
  const low=ring(r,h,u),high=ring(R,H,0),pos=[];
  for(let i=0;i<16;i++){
   const j=(i+1)%16;pos.push(...low[i],...low[j],...high[i],...low[j],...high[j],...high[i]);
   if(C&&i%2)bar(C,...low[i],...high[i],.047,.029);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  piece(g,c,0,0,0);
 };
 cap(darkJade,2.754,1.72,1.33,.173);
 skirt(1.72,2.83,1.76,2.929,.0,warm);
 skirt(1.76,2.929,1.252,3.089,.0,teal);
 skirt(1.252,3.089,.638,3.55,0,darkJade,teal);
 for(let i=0;i<8;i++){
  const a=(i+.5)*pi/4,s=Math.sin(a),c=Math.cos(a);
  bar(teal,1.26*s,3.1,1.26*c,1.74*s,3.016,1.74*c,.058,.055);
  bar(warm,1.74*s,3.016,1.74*c,1.869*s,3.163,1.869*c,.055,.017);
 }
 cap(bronze,3.568,.716,.712,.089);cap(warm,3.64,.668,.703,.056);
 oct(lac,3.97,.536,.57,.66);cap(warm,4.28,.619,.619,.08);
 cap(darkJade,4.371,.77,.58,.115);skirt(.77,4.427,.41,4.63,.0,teal,warm);
 cap(0x332523,4.657,.404,.404,.06);oct(warm,4.662,.421,.421,.087);
 // Deep masonry jamb, threshold and gold edge face the plaza.
 B(0x6c3328,0,1.555,1.3,1.13,1.726,.402);
 for(const x of [-.552,.552]){
  B(deep,x,1.57,1.498,.114,1.772,.175);
  B(warm,x,1.57,1.594,.038,1.70,.03);
 }
 B(warm,0,2.442,1.494,1.238,.08,.253);
 B(0x503e35,0,.691,1.39,1.25,.124,.468);
 B(bronze,0,.762,1.51,1.135,.062,.206);
 flush();
 const body=scene.children[scene.children.length-1];body.name='金爐・八角爐身';body.userData.act='burn';
 const cv=document.createElement('canvas');cv.width=256;cv.height=384;
 const c=cv.getContext('2d');
 c.fillStyle='#632017';c.fillRect(0,0,256,384);
 c.fillStyle='#381b20';c.fillRect(9,5,238,83);
 c.strokeStyle='#ebae4f';c.lineWidth=4;c.strokeRect(12,8,232,77);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe19a';
 c.font='bold 59px "Noto Serif CJK TC","Songti TC",serif';c.fillText('金　爐',128,45,202);
 c.beginPath();c.moveTo(13,384);c.lineTo(13,217);c.arc(128,217,115,pi,2*pi);c.lineTo(243,384);
 c.lineWidth=19;c.strokeStyle='#cf8a37';c.stroke();c.lineWidth=7;c.strokeStyle='#ffe097';c.stroke();
 const fire=c.createRadialGradient(128,340,15,128,315,184);
 fire.addColorStop(0,'#ffe18a');fire.addColorStop(.37,'#f67a27');fire.addColorStop(.72,'#8a2818');fire.addColorStop(1,'#251221');c.fillStyle=fire;c.fill();
 function lick(x,h,w,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x-w,358);
  c.bezierCurveTo(x-w*1.29,358-.43*h,x+.53*w,358-.63*h,x-.36*w,358-h);
  c.bezierCurveTo(x+w*1.24,358-.64*h,x+w,358-.26*h,x+w,358);c.fill();
 }
 lick(79,120,35,'#ff6319');lick(133,186,44,'#ff9532');lick(173,123,36,'#ff7820');
 lick(77,77,23,'#ffd255');lick(130,138,28,'#ffdf78');lick(176,85,21,'#ffc441');
 c.fillStyle='#311b20';c.fillRect(14,354,228,30);
 for(let i=0;i<7;i++)c.fillRect(29+i*31,327,9,42);
 const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=2;
 const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false});
 mat.userData.noSnow=1;
 const door=new T.Mesh(new T.PlaneGeometry(.99,1.58),mat);
 door.position.set(ox+1.584,1.586,oz);door.rotation.y=pi/2;door.name='金爐・爐火';door.userData.act='burn';
 door.onBeforeRender=()=>{
  const t=performance.now()*.001,heat=window.__mzFurnaceHeat35?.()||0;
  const glow=.96+.065*Math.sin(t*9)+.025*Math.sin(t*23);
  mat.color.setRGB(glow+heat*.35,glow+heat*.39,glow+heat*.15);
 };
 scene.add(door);
}

}
