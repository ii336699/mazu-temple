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
 let geo=new T.BufferGeometry(),idx=new Uint32Array(I)
 for(let k of ['position','normal','color']){
 let ar=new Float32Array(N*3),n=0;for(let g of batch){ar.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}geo.setAttribute(k,new T.BufferAttribute(ar,3))}
 let n=0,i=0;for(let g of batch){for(let j=0;j<(g.index?g.index.count:g.attributes.position.count);j++)idx[i++]=n+(g.index?g.index.array[j]:j);n+=g.attributes.position.count;g.dispose()}
 geo.setIndex(new T.BufferAttribute(idx,1));let m=new T.Mesh(geo,mat);scene.add(m);m.castShadow=m.receiveShadow=true;batch.length=0
}
const B=(c,x,y,z,w,h,l,f=0,...ang)=>piece(f?new T.RoundedBoxGeometry(w,h,l,1,f):new T.BoxGeometry(w,h,l),c,x,y,z,...ang),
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
for(let s of [-1,1]){
 B(lac,s*7.9,1.8,0,12.2,3.6,.6);B(stone,s*7.9,.255,0,12.2,.51,.81)
 for(let x of [1.94,12.29,13.79]){B(jade,x*s,1.86,0,.33,3.57,.83);B(brass,x*s,1.84,-.445,.065,3.45,.06)}
 B(brass,s*6.95,1.62,-.35,8.58,2.26,.16);B(0x232324,s*6.95,1.62,-.438,8.46,2.14,.055)
 B(0x6e1910,s*6.95,3.092,-.36,4.03,.598,.177)
 rot=pi;mark('榮譽功德榜','#ffdc82',-s*6.95,3.092,.478,3.65,.5);rot=0
 let a=document.createElement('canvas');a.width=1660;a.height=400;let c=a.getContext('2d');c.fillStyle='#171c21';c.fillRect(0,0,1660,400)
 for(let i=0;i<4000;i++){c.fillStyle='rgba(221,207,179,.09)';c.fillRect(rand()*1660,rand()*400,2,2)}
 c.textAlign='center';c.textBaseline='middle';c.font='bold 52px "Noto Serif CJK TC",serif'
 honor.filter((v,i)=>i%2===(s<0?1:0)).forEach(([name,g],i)=>{c.fillStyle=g?'#ffce69':'#fff6e2';c.fillText(name,217+407*(i%4),55+93*Math.floor(i/4),373)})
 let t=new T.CanvasTexture(a);t.encoding=T.sRGBEncoding;t.anisotropy=4
 let slab=new T.Mesh(new T.PlaneGeometry(8.3,2),new T.MeshStandardMaterial({map:t,roughness:.34}));slab.rotation.y=pi;slab.position.set(s*6.95,1.62,45.42);slab.name='honor-'+s;scene.add(slab)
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

}