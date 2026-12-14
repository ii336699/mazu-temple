(()=>{
// Crown, fringe, tied locks and removable leather flight goggles
function hair16(style=1,colorHex=0xedaf71,goggles=true){
 const T=THREE,root=new T.Group(),V=(...p)=>new T.Vector3(...p),pi=Math.PI,ta=2*pi
 root.name='coiffure'
 const rgb=h=>new T.Color(h).convertSRGBToLinear(),tint=rgb(colorHex)
 const light=tint.clone().lerp(rgb(0xffedae),.17),dark=tint.clone().multiplyScalar(.66),honey=tint.clone().multiplyScalar(.91)
 const ribbon=rgb(0xa9253b),wine=rgb(0x701828),rose=rgb(0xd84843)
 const strap=rgb(0x432630),leather=rgb(0x734139),gold=rgb(0xe69c3b),trim=rgb(0xffda82),brass=rgb(0xa2652c)
 const bags=[[],[],[]]
 function push(g,col,x=0,y=0,z=0,b=0,rot){
  if(rot)g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(rot))
  g.translate(x,y,z)
  if(!g.attributes.color){
   const c=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<c.length;i+=3)col.toArray(c,i)
   g.setAttribute('color',new T.BufferAttribute(c,3))
  }
  bags[b].push(g)
 }
 function ball(x,y,z,w,h,d,col,b=0,rot){
  push(new T.SphereGeometry(1,18,12).scale(w,h,d),col,x,y,z,b,rot)
 }
 function tube(points,r,col,b=0,n=12){
  push(new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,8,false),col,0,0,0,b)
 }
 function strip(n,m,build,col,b=0,loop=true){
  let pos=[],colors=[],indices=[]
  for(let i=0;i<=n;i++)for(let j=0;j<(loop?m:m+1);j++){
   let t=i/n,k=j/m,[p,c]=build(t,k,j)
   pos.push(p.x,p.y,p.z);(c||col).toArray(colors,colors.length)
   if(i<n&&j<m){let d=loop?m:m+1,a=i*d+j,z=i*d+((j+1)%d);if(n===26)indices.push(a,a+d,z,z,a+d,z+d);else indices.push(a,z,a+d,z,z+d,a+d)}
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals();push(g,col,0,0,0,b)
 }
 // Each lock sweeps a flattened, tapering cross section along its own spine.
 function lock(arr,w,h,col=tint,normal=[0,0,1],power=.58,b=0){
  let path=new T.CatmullRomCurve3(arr.map(p=>V(...p))),out=V(...normal).normalize()
  let p,dir,u,v,f
  strip(19,12,(t,k,j)=>{
   if(!j){
    p=path.getPoint(t);dir=path.getTangent(t)
    u=V().crossVectors(out,dir).normalize();v=V().crossVectors(dir,u)
    f=.003+Math.pow(Math.sin(pi*Math.pow(t,.90)),power)*(1.22-.48*t)
   }
   let a=k*ta,ca=Math.cos(a),sa=Math.sin(a)
   let q=p.clone().addScaledVector(u,w*ca*f).addScaledVector(v,h*sa*f)
   let flash=Math.exp(-Math.pow((t-.425)*11,2))*Math.pow(Math.max(0,sa),5)
   let c=col.clone().multiplyScalar(.74+.25*Math.sin(t*pi)+.09*sa).lerp(light,.19*flash*(col===ribbon||col===rose?0:1))
   return [q,c]
  },col,b)
 }
 function bow(cx,cy,cz,scale,angle){
  const pt=(x,y,z)=>[cx+scale*(x*Math.cos(angle)-y*Math.sin(angle)),cy+scale*(x*Math.sin(angle)+y*Math.cos(angle)),cz+scale*z]
  for(let s of [-1,1]){
   lock([pt(0,0,0),pt(.28,s*.165,.02),pt(.56,s*.27,-.03),pt(.73,s*.24,-.13)],.19*scale,.123*scale,ribbon,[.4,0,1],.39)
   lock([pt(.04,0,.046),pt(.22,s*.09,.11),pt(.48,s*.16,.096),pt(.65,s*.18,0)],.061*scale,.042*scale,rose,[.4,0,1])
  }
  ball(cx,cy,cz,.17*scale,.18*scale,.17*scale,wine)
  ball(cx+.03*scale,cy+.04*scale,cz+.075*scale,.15*scale,.155*scale,.13*scale,ribbon)
 }
 if(style){
  // Fitted cap, cut high above the eyes and lower behind the ears.
  strip(26,72,(t,k)=>{
   let a=k*ta,f=Math.cos(a),g=Math.sin(a),cut=Math.min(1,Math.max(0,(f-.22)/.5))
   cut=cut*cut*(3-2*cut)
   let b=.002+t*(2.61-.225*f-.979*cut)
   let flute=Math.sin(a*14+b*1.5)*.015*Math.sin(b)
   let c=honey.clone().multiplyScalar(.96+.12*Math.cos(b)+.06*Math.cos(14*a+b))
   return [V((1.205+flute)*g*Math.sin(b),3.54+1.182*Math.cos(b),(1.064+flute)*f*Math.sin(b)-.04),c]
  },tint)
  for(let i=-5;i<=5;i++){
   let a=i*.291,g=Math.sin(a),f=-Math.cos(a),dy=.08*Math.cos(i*2.2)
   let p=(r,y,b=0)=>[Math.sin(a+b)*r*1.09,y,-Math.cos(a+b)*r]
   lock([p(.2,4.62),p(.86,4.17,.07),p(1.068,3.47,.105),p(.93,2.88,.06),p(.63,2.52+dy,-.09)],.285,.149,i%2?honey:tint,[g,0,f])
  }
  for(let s of [-1,1]){
   const mirror=a=>a.map(([x,y,z])=>[s*x,y,z])
   lock(mirror([[.29,4.62,.11],[.96,4.14,.34],[1.12,3.48,.37],[1.09,2.92,.39],[.81,2.47,.51]]),.36,.19,honey,[s*.8,0,.62])
   lock(mirror([[.50,4.46,.43],[.939,3.96,.56],[.904,3.24,.65],[.776,2.92,.71],[.605,2.84,.72]]),.21,.114,tint,[s*.67,0,.72])
   lock(mirror([[.55,4.38,.33],[.913,3.85,.35],[1.165,3.42,.24],[1.39,3.38,.19],[1.56,3.57,.11]]),.235,.151,tint,[s*.38,0,.97])
   lock(mirror([[.72,4.28,.19],[1.089,3.58,-.1],[1.19,3.11,-.14],[1.32,2.77,-.08],[1.40,2.69,-.04]]),.234,.12,honey,[s*.4,0,.93])
   lock(mirror([[.12,4.59,.34],[.63,4.28,.71],[.96,3.83,.657],[1.075,3.28,.529],[1.114,2.80,.485]]),.21,.122,light,[.64*s,0,.77])
  }
  // Swept fringe with open brows and an asymmetrical central point.
  lock([[-.15,4.67,.22],[-.59,4.24,.741],[-.76,3.84,.825],[-.79,3.45,.741],[-.874,3.20,.69]],.235,.154,tint,[-.47,0,.89])
  lock([[-.09,4.67,.14],[-.274,4.29,.764],[-.468,3.94,.965],[-.558,3.71,.935],[-.714,3.49,.819]],.216,.11,light,[-.24,0,.98])
  lock([[.04,4.67,.21],[.485,4.26,.779],[.689,3.93,.875],[.703,3.62,.827],[.627,3.43,.838]],.243,.124,tint,[.43,0,.9])
  lock([[.005,4.65,.24],[.229,4.27,.86],[.36,3.98,1.006],[.365,3.72,1.014],[.245,3.49,1.008]],.189,.124,honey,[.14,0,.992])
  lock([[-.22,4.62,.345],[-.18,4.26,.876],[-.186,3.88,1.052],[-.103,3.51,1.081],[.068,3.295,1.036]],.245,.143,tint,[0,0,1],.72)
  lock([[-.35,4.49,.501],[-.406,4.14,.918],[-.39,3.79,1.023],[-.27,3.514,1.06],[-.16,3.43,1.03]],.126,.064,light)
  lock([[.009,4.56,.081],[-.124,4.874,.14],[-.395,4.974,.182],[-.58,4.911,.243],[-.676,4.779,.279]],.06,.042,tint,[0,0,1],.77)
  if(style===1){
   ball(.906,3.96,-.992,.515,.569,.565,dark)
   ball(1.189,3.58,-1.256,.627,.865,.604,honey)
   lock([[.51,4.12,-.69],[1.236,4.132,-1.171],[1.684,3.79,-1.37],[1.8,3.32,-1.36],[1.97,3.034,-1.268],[2.028,3.291,-1.2]],.319,.292,tint,[.4,.2,1])
   lock([[.77,4.08,-.89],[1.452,3.724,-.95],[1.61,3.178,-.921],[1.42,2.656,-1.072],[1.485,2.308,-1.143],[1.765,2.292,-1.123]],.338,.243,light,[.36,0,1])
   lock([[.747,4.205,-.978],[1.186,4.253,-1.474],[1.429,3.932,-1.747],[1.384,3.232,-1.689],[1.142,2.499,-1.443],[1.407,2.095,-1.173]],.432,.259,tint,[0,0,-1])
   lock([[1.115,4.023,-1.094],[1.638,3.535,-1.503],[1.806,3.019,-1.398],[1.899,2.699,-1.418],[1.783,2.58,-1.424]],.227,.252,honey,[.74,0,-.74])
   lock([[.66,4.142,-.764],[.938,3.78,-1.391],[.968,3.29,-1.548],[.804,2.823,-1.406],[.624,2.493,-1.253]],.269,.226,honey,[-.66,0,-.74])
   lock([[.805,4.204,-.58],[1.315,4.163,-.952],[1.76,3.852,-1.227],[1.989,3.761,-1.437],[2.217,3.867,-1.505]],.166,.152,light,[0,0,1])
   bow(.823,4.287,-.408,1.2,.65)
  }
  if(style===3)for(let s of [-1,1]){
   ball(s*1.068,4.218,-.491,.525,.539,.524,tint)
   for(let j=-1;j<2;j++){
    let offset=j*.187,path=[]
    for(let k=0;k<6;k++){
     let a=2.9-k*.76,r=.48-Math.abs(j)*.03
     path.push([s*(1.069+r*Math.cos(a)),4.207+r*Math.sin(a),-.491+offset])
    }
    lock(path,.087,.137,j?honey:light)
   }
   bow(s*1.014,3.957,-.028,.65,s>0?.22:pi-.22)
  }
 }
 if(goggles){
  // Leather band pitches downhill behind ears.
  const r=style?1:.808,dx=style?0:-.105
  function band(a,t=0){
   let y=.412+.373*Math.cos(a)+t,d=Math.sqrt(Math.max(.01,1-y*y/(1.22*1.22)))
   if(!style){let k=Math.sqrt(1-((y+dx)/1.05)**2);return V(1.123*Math.sin(a)*k,3.55+y+dx,.962*Math.cos(a)*k)}
   return V(r*(1.378-.081*Math.max(0,Math.cos(a)))*Math.sin(a)*d,3.55+y+dx,r*(1.266-.095*Math.max(0,Math.cos(a)))*Math.cos(a)*d-.032)
  }
  strip(72,6,(t,k)=>[band(t*ta,(k-.5)*.219),k<.2||k>.8?leather:strap],strap,1,false)
  for(let h of [-.106,.106])tube(Array.from({length:38},(_,i)=>band(i*ta/37,h)),.017,leather,1,72)
  tube([V(-.251,4.335+dx,.917*r),V(0,4.354+dx,.913*r),V(.251,4.335+dx,.917*r)],.062,strap,1)
  for(let s of [-1,1]){
   let q=new T.Quaternion().setFromEuler(new T.Euler(-.725,s*.391,s*.117,'YXZ'))
   let ctr=V(.452*s*r,4.314+dx,.816*r)
   const at=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(ctr)
   function ring(radius,thickness,z,col){
    let v=at(0,0,z)
    push(new T.TorusGeometry(radius*r,thickness*r,9,38).scale(1.08,.966,1),col,v.x,v.y,v.z,1,q)
   }
   ring(.346,.095,-.028,strap);ring(.333,.061,.062,brass);ring(.319,.045,.121,gold);ring(.327,.012,.16,trim)
   let v=at(0,0,.108),g=new T.SphereGeometry(1,32,18),att=g.attributes.position,c=[]
   for(let i=0;i<att.count;i++){
    let x=att.getX(i),y=att.getY(i)
    rgb(0x2966a4).lerp(rgb(0x91ebf9),Math.min(1,Math.max(0,.49-y*.48+x*.13))).toArray(c,c.length)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   push(g.scale(.304*r,.275*r,.073),null,v.x,v.y,v.z,2,q)
   for(let [x,y,rx,ry] of [[-.095,.113,.079,.037],[-.177,.029,.024,.022]]){
    let p=at(x*r,y*r,.176);ball(p.x,p.y,p.z,rx,ry,.012,rgb(0xfffeeb),2,q)
   }
   for(let x of [-.087,.087]){
    let a=s*(1.658+x)
    tube([band(a,-.123),band(a,0),band(a,.123)],.029,gold,1)
   }
   for(let t of [-.122,.122])tube([band(s*1.57,t),band(s*1.658,t),band(s*1.745,t)],.026,gold,1)
  }
 }
 bags.forEach((bag,i)=>{
  if(!bag.length)return
  const g=new T.BufferGeometry(),idx=[]
  for(let name of ['position','normal','color']){
   let size=bag.reduce((n,v)=>n+v.attributes[name].count*3,0),a=new Float32Array(size),offset=0
   for(let m of bag){
    const v=m.attributes[name]
    a.set(v.array,offset)
    if(name==='position')for(let n of m.index.array)idx.push(n+offset/3)
    offset+=v.count*3
   }
   g.setAttribute(name,new T.BufferAttribute(a,3))
  }
  g.setIndex(idx)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:[.56,.39,.19][i],metalness:[0,.21,.07][i],side:T.DoubleSide})
  const item=new T.Mesh(g,mat)
  item.name=['Locks','Headgear','Lenses'][i];item.castShadow=true;root.add(item)
 })
 return root
}
function head16(eye,brow,lip,iris,skin=0){
 const T=THREE, group=new T.Group, V=(...a)=>new T.Vector3(...a),rgb=x=>new T.Color(x).convertSRGBToLinear(),pi=Math.PI
 const ink=rgb(0x331820),tan=rgb(0x844331),milk=rgb(0xfffbf1),pink=rgb(0xff8279),apple=rgb(0xbc3a42),skinC=rgb([0xffdac1,0xedaf88,0xb36d4b][skin])
 const bags=[[],[]]
 function put(g,col=skinC,light=0){
 let p=g.attributes.position,a=[]
 for(let j=0;j<p.count;j++)(typeof col==='function'?col(p.getX(j),p.getY(j),p.getZ(j)):col).toArray(a,3*j)
 g.setAttribute('color',new T.Float32BufferAttribute(a,3));bags[light].push(g)}
 function blob(x,y,z,a,b,d,c,L=0){put(new T.SphereGeometry(1,22,14).scale(a,b,d).translate(x,y,z),c,L)}
 // fuller lower cheeks, eye sockets, nose bridge, muzzle and chin
 const bell=(x,y,w,h)=>Math.exp(-(x*x/(w*w)+y*y/(h*h)))
 function section(y){let t=(y-3.55)/1.05;return Math.sqrt(Math.max(0,1-t*t))*(1+.085*bell(0,y-2.89,1,.35))}
 function depth(x,y){
 let q=section(y),z=.93*Math.sqrt(Math.max(0,q*q-x*x/1.199))
 return z+Math.min(1,z*3)*(.134*bell(x,y-2.78,.54,.3)+.088*bell(x,y-2.97,.078,.079)+.03*bell(x,y-3.08,.1,.18)-.031*bell(Math.abs(x)-.4,y-3.14,.28,.226)+.045*bell(Math.abs(x)-.53,y-2.89,.27,.18))
 }
 let head=new T.SphereGeometry(1,120,84),p=head.attributes.position
 for(let j=0;j<p.count;j++){
 let y=3.55+p.getY(j)*1.05,x=p.getX(j)*1.095*(1+.085*bell(0,y-2.89,1,.35))
 p.setXYZ(j,x,y,p.getZ(j)>0?depth(x,y):p.getZ(j)*.93)}
 head.computeVertexNormals()
 put(head,(x,y,z)=>skinC.clone().lerp(pink,Math.min(1,Math.max(0,z*2))*(.65*bell(Math.abs(x)-.56,y-2.91,.192,.117)+.28*bell(x,y-2.97,.07,.05))).multiplyScalar(1-.25*bell(0,y-2.49,1,.085)))
 function stroke(xy,w,color,offset=.022,F=depth,L=1){
 let points=xy.map(([x,y])=>V(x,y,F(x,y)+offset)),g=new T.TubeGeometry(new T.CatmullRomCurve3(points),24,w,8,false)
 put(g,color,L);for(let v of [points[0],points[points.length-1]])blob(v.x,v.y,v.z,w,w,w,color,L)}
 function patch(x,y,w,h,F,offset,col,n=48){
 let g=new T.CircleGeometry(1,n),v=g.attributes.position
 // concentric rings follow the curvature of the cheek
 let coords=[],indices=[]
 for(let k=0;k<=9;k++)for(let j=0;j<n;j++){
  let a=2*pi*j/n,X=x+w*k*Math.cos(a)/9,Y=y+h*k*Math.sin(a)/9,b=k*n+j,c=k*n+(j+1)%n
  coords.push(X,Y,F(X,Y)+offset)
  if(k)indices.push(b-n,b,c,c,c-n,b-n)}
 g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals();put(g,col,1)}
 for(let s of [-1,1]){
 blob(s*1.001,3.154,.004,.146,.19,.122,skinC);blob(s*1.053,3.141,.08,.069,.117,.041,rgb(0xe99176))
 let ex=s*.405,ey=3.14,b=eye===1?.18:.211,w=.229
 const arc=(a,d,t,fn)=>Array.from({length:13},(_,i)=>fn(a+i*(d-a)/12,t))
 let browY=brow===0?.052:brow===1?.009:-.019
 stroke(arc(-1,1,0,t=>[ex+s*.151*t,3.438+browY*(1-t*t)+[0,.04,-.036][brow]*t]),.012,tan,.017)
 if(eye===2){stroke(arc(-1,1,0,t=>[ex+.178*t,3.10+.089*(1-t*t)]),.021,ink);continue}
 let F=(x,y)=>depth(x,y)+.066*Math.max(0,1-((x-ex)/w)**2-((y-ey)/b)**2)
 patch(ex,ey,w,b,F,.012,(x,y)=>milk.clone().lerp(rgb(0xc69791),.43*Math.max(0,(y-ey)/b)))
 let X=ex-.012*s,Y=ey-.017
 patch(X,Y,.157,b*.89,F,.018,ink)
 patch(X,Y,.146,b*.838,F,.022,(x,y)=>rgb(iris).lerp(rgb(0x38202d),Math.max(0,Math.min(1,.47+(y-Y)*3.45))))
 patch(X,Y+.027,.079,b*.52,F,.028,rgb(0x301825))
 patch(X-.053,Y+.080,.042,.046,F,.033,rgb(0xffffff))
 patch(X+.079,Y-.048,.017,.017,F,.035,milk)
 patch(X+.006,Y-b*.619,.04,.019,F,.035,rgb(iris).lerp(milk,.62))
 stroke(arc(-1,1,0,t=>[ex+s*t*w,ey+b*Math.sqrt(1-t*t)*.98+.022*t]),.024,ink,.032,F)
 stroke([[ex+s*.146,ey+b*.79],[ex+s*.207,ey+b*.52],[ex+s*.262,ey+b*.51]],.018,ink,.036,F)
 stroke([[ex+s*.18,ey+b*.64],[ex+s*.231,ey+b*.71]],.011,ink,.035,F)
 for(let n=0;n<3;n++){let x=s*(.51+n*.044);stroke([[x,2.921],[x-.013,2.89]],.005,rgb(0xe48675),.012)}
 }
 if(lip===0){
 let coords=[],idx=[]
 for(let j=0;j<=28;j++){let t=j/14-1,x=.147*t
 for(let i=0;i<=8;i++){let y=2.841-.013*t*t-(1-t*t)**.63*.169*i/8;coords.push(x,y,depth(x,y)+.017)
 if(i&&j){let n=j*9+i;idx.push(n-10,n-9,n,n-10,n,n-1)}}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(idx);g.computeVertexNormals()
 put(g,(x,y)=>y<2.758-x*x*3?pink:y>2.818+x*x*.55?milk:rgb(0xa73037),1)
 stroke([[-.145,2.83],[0,2.846],[.145,2.83]],.008,tan,.025)
 }else if(lip===1)stroke([[-.124,2.818],[-.057,2.773],[0,2.766],[.078,2.786],[.124,2.818]],.012,rgb(0x973a33))
 else {patch(0,2.8,.055,.06,depth,.015,rgb(0x8e3736));patch(0,2.775,.036,.023,depth,.019,pink)}
 bags.forEach((bag,k)=>{
 let g=new T.BufferGeometry(),idx=[],off=0
 for(let b of bag){for(let i of b.index.array)idx.push(i+off);off+=b.attributes.position.count}
 for(let a of ['position','normal','color']){let buf=new Float32Array(off*3),o=0;for(let b of bag){buf.set(b.attributes[a].array,o);o+=b.attributes[a].array.length}g.setAttribute(a,new T.BufferAttribute(buf,3))}
 g.setIndex(idx);let o=new T.Mesh(g,k?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,roughness:.93}));group.add(o)})
 return group
}
// Adventure outfits. Garment panels are cut in polar coordinates and fitted to the mannequin.
function suit16(style=0){
 const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI, sin=Math.sin, cos=Math.cos,
 root=new T.Group(),parts=[[],[],[]],sail=style===1,ranger=style===2
 root.name=['緋紅旅人','海風學徒','常青弓手'][style]||'旅人'
 const ruby=sail?0x315789:ranger?0x238366:0xa01f34,lip=sail?0x19305a:ranger?0x104b42:0x661528,
 gold=sail?0xffdd91:0xffbe54,cream=0xffefd5,toast=0xe9bf81,
 coat=sail?0xf5eee0:ranger?0x553831:0x482c2b,leather=sail?0x633427:0x643a2d,
 hide=sail?0x9f4528:ranger?0x7f512e:0x9d5330,pant=sail?0x27476c:ranger?0x654238:0x965f4a,
 dark=sail?0x342a34:0x402324,skin=0xffcca9,bright=0xffdf91,bead=sail?0xf35446:ranger?0x77eed8:0xffd05b
 let frame=new T.Matrix4()
 function add(g,c,x=0,y=0,z=0,i=0,rot=0){
  if(rot)g.rotateZ(rot)
  g.translate(x,y,z);g.applyMatrix4(frame)
  parts[i].push([g,new T.Color(c).convertSRGBToLinear()])
 }
 function ball(c,x,y,z,w,h,d,i=0,rot=0,n=16){
  add(new T.SphereGeometry(1,n,Math.max(6,n*0.65|0)).scale(w,h,d),c,x,y,z,i,rot)
 }
 function box(c,x,y,z,w,h,d,r,rot=0,i=0){
  let g=new T.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position,a=V(w/2-r,h/2-r,d/2-r),b=a.clone().negate(),v=V(),t=V()
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j);t.copy(v).clamp(b,a)
   v.sub(t).setLength(r).add(t);p.setXYZ(j,v.x,v.y,v.z)
  }
  g.computeVertexNormals();add(g,c,x,y,z,i,rot)
 }
 function tube(c,p,r,i=0,loop=false,n=16){
  let curve=new T.CatmullRomCurve3(p.map(q=>V(...q)),loop)
  add(new T.TubeGeometry(curve,n,r,7,loop),c,0,0,0,i)
 }
 function buckle(x,y,z,w,h,roll=0){
  let pts=[]
  for(let k=0;k<4;k++)for(let t=0;t<4;t++){
    let a=k*pi/2+t*pi/6,b=w*.17,dx=(k==0||k==3?1:-1)*(w*.5-b)+cos(a)*b,dy=(k<2?1:-1)*(h*.5-b)+sin(a)*b
    pts.push([x+dx*cos(roll)-dy*sin(roll),y+dx*sin(roll)+dy*cos(roll),z])
  }
  tube(gold,pts,w*.065,1,true,24)
  tube(bright,[[x+w*.51,y,z],[x+w*.26,y,z+.016],[x+.006,y+.01,z+.008]],w*.042,1,false,6)
 }
 function grid(c,u,v,fn,i=0){
  let p=[],ix=[]
  for(let j=0;j<=v;j++)for(let k=0;k<=u;k++){
   p.push(...fn(k/u,j/v,k,j))
   let a=j*(u+1)+k
   if(j&&k)ix.push(a-u-2,a-u-1,a,a-u-2,a,a-1)
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
  add(g,c,0,0,0,i)
 }
 // ring profile = height, half-width, half-depth, forward offset
 function cloth(c,rows,x=0,fn=null,n=24,i=0){
  grid(c,n,rows.length-1,(u,v,k,j)=>{
   let a=2*pi*u,[y,w,d=w,z=0]=rows[j],p=[x+w*sin(a),y,z+d*cos(a)]
   return fn?fn(p,a,j,v):p
  },i)
 }
 const closed=.001
 for(let s of [-1,1]){
  frame.makeRotationY(.115*s).setPosition(.36*s,0,0)
  cloth(skin,[[.36,.14],[.54,.172],[.73,.191],[.95,.212],[1.16,.24],[1.42,.24]],0,(p,a,j)=>(p[0]-=s*.012*j,p))
  // Sculpted welt, stacked heel, full leather toe bed and ankle.
  function foot(p,a){p[0]*=1+.075*cos(a);return p}
  cloth(dark,[[.003,closed,closed,.09],[.005,.195,.313,.092],[.029,.223,.343,.092],[.078,.229,.348,.092],[.093,.209,.333,.092]],0,foot)
  cloth(0xb57439,[[.059,.227,.346,.092],[.067,.232,.351,.092],[.10,.23,.348,.091],[.112,.205,.334,.091]],0,foot)
  cloth(leather,[[.094,.213,.335,.09],[.14,.221,.345,.094],[.2,.215,.319,.088],[.245,.199,.283,.066],[.29,.19,.225,.012],[.35,.196,.214],[.51,.218,.227],[.59,.218,.231]],0,foot)
  if(!sail){
   grid(ranger?0x805133:0xb47443,18,5,(u,v,k,j)=>{
    let a=(u-.5)*(1.85-.44*v)
    let [y,w,d,z]=[[.099,.222,.34,.093],[.14,.229,.352,.094],[.2,.223,.327,.088],[.245,.208,.291,.066],[.269,.203,.26,.039],[.279,.199,.246,.027]][j]
    return [w*sin(a)*(1+.075*cos(a)),y,z+d*cos(a)]
   })
  }
  cloth(dark,[[.297,.192,.221,.007],[.314,.212,.231,.007],[.411,.222,.234],[.428,.209,.22]])
  box(hide,0,.36,.228,.289,.105,.038,.016)
  buckle(0,.36,.257,.183,.121)
  for(let a of [-1,1])ball(gold,a*.142,.36,.241,.014,.014,.012,1)
  const scallop=(p,a,j)=>(p[1]+=(j<3?.13:.018)*Math.exp(-Math.pow((Math.min(a,pi*2-a))/.37,2)),p)
  cloth(sail?0x4073aa:toast,[[.451,.219,.228],[.453,.265,.269],[.48,.277,.273],[.64,.247,.248],[.672,.233,.237],[.672,.19,.191]],0,scallop,36)
  cloth(sail?0xfff6dd:0xffe4b6,[[.49,.275,.273],[.506,.278,.276],[.638,.25,.252],[.654,.245,.248]],0,scallop,36)
  frame.identity()
  let q=.323*s
  if(!sail)cloth(pant,[[1.019,.23,.234],[1.022,.302,.314],[1.094,.335,.34],[1.277,.347,.368],[1.417,.314,.344],[1.53,.276,.302]],q)
  if(!sail)cloth(sail?0x27486a:toast,[[1.045,.317,.329],[1.054,.344,.35],[1.124,.349,.357],[1.14,.336,.353]],q,(p,a)=>{p[1]+=.036*sin(a)*s;return p})
 }
 if(!sail)cloth(pant,[[1.189,.112,.142],[1.23,.494,.306],[1.34,.633,.386],[1.47,.59,.371],[1.59,.525,.33]])
 cloth(skin,[[2.12,.28],[2.32,.221],[2.5,.229],[2.67,.245],[2.84,.23]])
 let torso=[[1.38,.604,.379],[1.51,.573,.382],[1.67,.55,.379],[1.82,.55,.393],[1.97,.584,.407],[2.14,.635,.394],[2.24,.606,.353],[2.35,.418,.271],[2.41,.226,.218]]
 cloth(coat,torso)
 grid(cream,14,torso.length-1,(u,v,k,j)=>{
  let [y,w,d]=torso[j],a=(u-.5)*.96
  return [(w+.008)*sin(a),j===0?1.479:y,(d+.01)*cos(a)]
 })
 for(let s of [-1,1]){
  let edge=torso.slice(1,-1).map(([y,w,d])=>[s*(w+.014)*sin(.484),y,(d+.016)*cos(.484)])
  tube(hide,edge,.025)
  tube(toast,[[s*.038,1.63,.391],[s*.038,1.96,.418],[s*.038,2.155,.404]],.007)
 }
 for(let y of [1.765,1.922,2.079])ball(0x985932,0,y,.423,.022,.022,.013,1)
 // Fitted sleeve and rolled cuffs; local negative Y points from shoulder to wrist.
 for(let s of [-1,1]){
  frame.makeRotationZ(s*.535).setPosition(s*.496,2.194,0)
  cloth(cream,[[-.731,.134],[-.635,.149],[-.57,.168],[-.482,.176],[-.441,.159],[-.38,.182],[-.26,.192],[-.104,.152],[.048,.115],[.103,.056]],0,null,18)
  cloth(sail?ruby:0xffe7c8,[[-.676,.15],[-.663,.195],[-.626,.202],[-.532,.2],[-.494,.213],[-.476,.197],[-.469,.168]],0,null,20)
  cloth(skin,[[-.801,.128],[-.647,.143]],0,null,16)
  cloth(dark,[[-.916,.127,.124],[-.891,.159,.152],[-.743,.184,.164],[-.715,.171,.149],[-.702,.132,.139]],0,null,16)
  cloth(leather,[[-.853,.174,.168],[-.755,.186,.173]],0,null,16)
  buckle(.045*s,-.80,.17,.129,.091)
  ball(dark,0,-.985,.04,.188,.178,.143)
  ball(leather,0,-.966,.10,.162,.137,.092)
  for(let j=0;j<4;j++){
   let x=s*(j-1.5)*.075,y=-1.135-.021*sin(j*1.047)
   ball(dark,x,y+.058,.065,.052,.09,.087,0,0,10)
   ball(skin,x,y-.006,.076,.038,.055,.054,0,0,10)
  }
  ball(leather,-s*.147,-.988,.119,.082,.131,.09,0,-s*.48,12)
  ball(skin,-s*.19,-1.068,.146,.057,.064,.06,0,0,10)
  frame.identity()
 }
 // Satchel belt and wrap-around strap
 cloth(dark,[[1.438,.593,.385],[1.454,.62,.405],[1.581,.613,.414],[1.672,.581,.4],[1.68,.548,.381]],0,(p,a,j)=>(p[1]-=.026*sin(a),p))
 cloth(leather,[[1.475,.622,.41],[1.636,.60,.413]],0,(p,a,j)=>(p[1]-=.026*sin(a),p))
 box(dark,0,1.551,.421,.317,.22,.054,.026,-.03)
 buckle(0,1.558,.463,.294,.25,-.03)
 for(let s of [-1,1]){
  box(hide,.355*s,1.553-s*.026,.353,.074,.264,.07,.025,-.08*s)
  ball(bright,.355*s,1.61-s*.026,.396,.017,.017,.01,1)
 }
 if(sail){
   // Flared pleated overskirt
   cloth(pant,[[1.023,.001,.001],[1.028,.634,.397],[1.09,.648,.426],[1.302,.607,.399],[1.48,.563,.366]])
   function pleat(p,a,j){let b=1+.039*cos(16*a)*(j<2?1:.24);p[0]*=b;p[2]*=b;return p}
   cloth(ruby,[[.935,.815,.547],[.982,.802,.539],[1.33,.708,.451],[1.476,.614,.397]],0,pleat,80)
   cloth(cream,[[.952,.822,.552],[.983,.818,.549]],0,pleat,80)
 }else{
   frame.makeRotationY(.547).setPosition(.492,1.307,.365)
   box(leather,0,.005,0,.537,.545,.236,.091,.08)
   box(hide,0,.015,.064,.511,.517,.201,.072,.08)
   box(0x804022,0,.096,.156,.523,.237,.092,.041,.08)
   box(0xba6d37,0,.133,.139,.532,.245,.149,.069,.08)
   box(leather,0,-.012,.218,.108,.249,.047,.022,.08)
   buckle(0,-.008,.255,.122,.148,.08)
   ball(gold,.008,-.101,.248,.019,.019,.013,1)
   frame.identity()
   frame.makeRotationY(-.62).setPosition(-.49,1.384,.299)
   box(dark,0,0,0,.324,.286,.163,.06,-.14)
   box(leather,0,.036,.064,.347,.176,.125,.053,-.14)
   ball(gold,0,.021,.128,.027,.027,.019,1)
   frame.identity()
 }
 // Cutaway mantle with diamond inlay on the two tips, a hood and curved piping.
 function mantle(a,t,inflate=0){
  let v=Math.abs(a), sn=sin(a),cs=cos(a),front=cs>0
  let yHem=v<.69 ? 2.15-v*.497 : v<1.57 ? 1.807+(v-.69)*.248 : 2.025-(v-1.57)*(sail?.284:.478)
  let radX=.43+.474*t+.107*sin(pi*t),radZ=.351+(front?.196:sail?.222:.416)*t+.068*sin(pi*t)
  let folds=(.014*cos(a*9)+.007*cos(a*15))*t
  let spread=front?0:.16*t
  return [(radX+folds+inflate)*sn*(1+spread*cs*cs),2.411+(yHem-2.411)*t+.028*sin(pi*t)+inflate*.55,(radZ+folds+inflate)*cs]
 }
 for(let s of [-1,1]){
  function panel(c,lo,hi,d,i=0,n=14){
   grid(c,48,n,(u,v)=>mantle(s*pi*(s<0?u:1-u),lo+(hi-lo)*v,d),i)
  }
  panel(ruby,0,1,0)
  panel(lip,.969,1,.008,0,1)
  panel(sail?cream:gold,.863,.976,.012,0,3)
  if(ranger)panel(cream,.796,.819,.01,0,1)
  let hem=[];for(let k=0;k<=48;k++)hem.push(mantle(s*k*pi/48,1,0))
  tube(lip,hem,.014,0,false,50)
  // Two gilt lozenges, conforming to each fold.
  let diamond=[[.62,.47],[.733,.64],[.62,.866],[.507,.648]]
  for(let j=0;j<4;j++){
   let [a,t]=diamond[j],[b,w]=diamond[(j+1)%4]
   tube(bright,[mantle(a*s,t,.015),mantle((a+b)*s/2,(t+w)/2,.015),mantle(b*s,w,.015)],.018,1,false,5)
  }
  let loz=[[pi,.5],[pi-.184,.674],[pi,.874]]
  tube(bright,loz.map(([a,t])=>mantle(s*a,t,.018)),.033,1)
 }
 // Scarf roll and hood gathered behind the neck
 cloth(lip,[[2.24,.326,.281],[2.29,.494,.389],[2.34,.548,.429],[2.4,.516,.412],[2.478,.485,.386],[2.51,.384,.311],[2.5,.244,.228]],0,(p,a,j)=>(p[1]-=.091*Math.max(0,cos(a))**3,p),36)
 cloth(ruby,[[2.294,.491,.389],[2.344,.544,.438],[2.359,.528,.435],[2.401,.47,.4]],0,(p,a,j)=>(p[1]-=.108*Math.max(0,cos(a))**3,p),36)
 grid(lip,32,7,(u,v)=>{
   let x=2*u-1
   return [x*(.46-.055*v),1.971+.221*Math.abs(x)+v*(.53-.18*Math.abs(x)),-.627+.19*x*x+.257*v-.041*sin(pi*v)]
 })
 grid(ruby,32,7,(u,v)=>{
   let x=2*u-1
   return [x*(.47-.065*v),2.033+.216*Math.abs(x)+v*(.435-.17*Math.abs(x)),-.642+.188*x*x+.249*v-.042*sin(pi*v)]
 })
 if(sail)for(let s of [-1,1]){
  ball(0xc52c42,.158*s,2.136,.507,.163,.118,.08,0,.36*s)
  box(0xab223b,.128*s,1.98,.464,.122,.341,.056,.025,.33*s)
 }
 ball(lip,0,2.18,.491,.19,.19,.056)
 ball(gold,0,2.18,.528,.164,.164,.064,1)
 add(new T.TorusGeometry(.129,.013,7,32),bright,0,2.18,.575,1)
 ball(bead,0,2.18,.572,.113,.113,.047,1)
 box(bright,0,2.18,.615,.08,.08,.013,.006,pi/4,1)
 ball(cream,-.047,2.233,.613,.024,.018,.011,1)
 // Bake per-piece dyes to vertex colours. Draw all trim in one metal batch.
 parts.forEach((list,k)=>{
  if(!list.length)return
  let n=list.reduce((j,[g])=>j+g.attributes.position.count,0),v=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),idx=[],off=0
  for(let [g,col] of list){
   let p=g.attributes.position,m=g.attributes.normal
   v.set(p.array,off*3);N.set(m.array,off*3)
   for(let j=0;j<p.count;j++){
    let ao=.96+.045*m.getY(j)+.016*m.getZ(j)
    let y=p.getY(j)
    if(y>1.628&&y<2.217)ao*=1-.21*Math.max(0,1-Math.abs(1.89-y)*4)*Math.max(0,1-Math.abs(p.getX(j))*1.5)
    C.set([col.r*ao,col.g*ao,col.b*ao],(off+j)*3)
   }
   for(let j=0;j<(g.index?.count??p.count);j++)idx.push(off+(g.index?g.index.getX(j):j))
   off+=p.count;g.dispose()
  }
  let merged=new T.BufferGeometry()
  merged.setAttribute('position',new T.BufferAttribute(v,3));merged.setAttribute('normal',new T.BufferAttribute(N,3));merged.setAttribute('color',new T.BufferAttribute(C,3))
  merged.setIndex(idx)
  let o=new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:k?.26:.75,metalness:k?.21:0}))
  o.castShadow=true;o.receiveShadow=true
  o.name=k?'Brass':'Garment';root.add(o)
 })
 return root
}
// Orthographic fallback for browsers with hardware acceleration disabled.
function software16(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 let zbuf,img
 return {domElement:canvas,setSize(w,h){canvas.width=w;canvas.height=h;zbuf=new Float32Array(w*h);img=ctx.createImageData(w,h)},render(scene,cam){
  const w=canvas.width,h=canvas.height,d=img.data
  d.fill(0);zbuf.fill(Infinity);cam.updateMatrixWorld();scene.updateMatrixWorld()
  scene.traverseVisible(o=>{
   if(!o.isMesh)return
   const e=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).multiply(o.matrixWorld).elements,n=new T.Matrix3().getNormalMatrix(o.matrixWorld).elements
   const {position:P,normal:N,color:C}=o.geometry.attributes,ix=o.geometry.index?.array
   const v=new Float32Array(P.count*6)
   for(let i=0,j=0;i<P.count;i++,j+=6){
    const x=P.getX(i),y=P.getY(i),z=P.getZ(i)
    v[j]=(1+x*e[0]+y*e[4]+z*e[8]+e[12])*w/2;v[j+1]=(1-x*e[1]-y*e[5]-z*e[9]-e[13])*h/2;v[j+2]=x*e[2]+y*e[6]+z*e[10]+e[14]
    const a=N.getX(i),b=N.getY(i),c=N.getZ(i),u=n[0]*a+n[3]*b+n[6]*c,t=n[1]*a+n[4]*b+n[7]*c,l=n[2]*a+n[5]*b+n[8]*c
    const k=o.material.isMeshBasicMaterial?1:.52+.11*t+Math.max(0,-.34*u+.62*t+.54*l)+Math.max(0,.49*u+.43*t-.75*l)+.22*Math.max(0,l)
    v[j+3]=255*Math.pow(k*C.getX(i),.455);v[j+4]=255*Math.pow(k*C.getY(i),.455);v[j+5]=255*Math.pow(k*C.getZ(i),.455)
   }
   for(let i=0;i<(ix?ix.length:P.count);i+=3){
    const a=6*(ix?ix[i]:i),b=6*(ix?ix[i+1]:i+1),c=6*(ix?ix[i+2]:i+2)
    const X=v[a],Y=v[a+1],p=v[b]-X,q=v[b+1]-Y,s=v[c]-X,t=v[c+1]-Y,det=p*t-q*s
    if(Math.abs(det)<.0001)continue
    const x0=Math.max(0,Math.ceil(X+Math.min(0,p,s))),x1=Math.min(w-1,X+Math.max(0,p,s)),y1=Math.min(h-1,Y+Math.max(0,q,t))
    for(let y=Math.max(0,Math.ceil(Y+Math.min(0,q,t)));y<=y1;y++)for(let x=x0;x<=x1;x++){
     const u=((x-X)*t-(y-Y)*s)/det,l=((y-Y)*p-(x-X)*q)/det,f=1-u-l
     if(u<0||l<0||f<0)continue
     const z=f*v[a+2]+u*v[b+2]+l*v[c+2],j=y*w+x
     if(z>=zbuf[j])continue
     zbuf[j]=z
     for(let k=0;k<3;k++)d[j*4+k]=f*v[a+3+k]+u*v[b+3+k]+l*v[c+3+k]
     d[j*4+3]=255
    }
   }
  });ctx.putImageData(img,0,0)
 }}
}
const T=THREE,scene=new T.Scene(),r=(()=>{try{return new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false})}catch{return software16()}})(),cam=new T.OrthographicCamera(-3,3,3,-3,.01,55),model=new T.Group()
scene.add(model)
r.outputEncoding=T.sRGBEncoding
let sky=new T.HemisphereLight(0xfff8ed,0xe4bccc,.64)
scene.add(sky)
function key(c,p,x,y,z){let o=new T.DirectionalLight(c,p);o.position.set(x,y,z);scene.add(o)}
key(0xfff3de,.94,-3,6,4)
key(0xfff1f3,.30,2,1,5)
key(0xffdb93,1.22,3,3,-4)
const colors16=[0xe5a568,0x6e3834,0x393447,0xb56971,0x99b4c5],iris16=[0xf4a038,0x31b6aa,0x67a3ff,0xbd88de]
function create16(p){
 const parts=[()=>suit16(p[2]),()=>head16(p[3],p[4],p[5],iris16[p[6]]),()=>hair16(p[0],colors16[p[1]],!!p[7]&&p[0]!==0)]
 ;[[2],[3,4,5,6],[0,1,7]].forEach((indices,i)=>{
 const id=indices.map(j=>p[j]).join('-')
 let slot=model.children[i];if(!slot){slot=new T.Group;model.add(slot)}
 if(slot.name===id)return
 slot.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
 slot.clear();slot.name=id;slot.add(parts[i]())
 })
 model.userData.pony=p[0]===1
}
function render16(w,h,a,tilt,z){
 let span=Math.max(5.72,4.9*h/w)/z
 cam.top=span/2;cam.bottom=-span/2;cam.left=-span*w/h/2;cam.right=-cam.left
 let y=2.49+Math.min(1,(z-1)*1.19)
 cam.position.set(0,y+13*Math.sin(tilt),13*Math.cos(tilt));cam.lookAt(0,y,0);cam.updateProjectionMatrix()
 model.position.x=-(.32*Math.cos(a)-.46*Math.sin(a))*Math.max(0,1-(z-1)*2)*Number(model.userData.pony);model.rotation.y=a
 r.render(scene,cam)
}
const $=id=>document.getElementById(id),view=$('view'),base=[1,0,0,0,0,0,0,1],labels='髮型 髮色 衣服 眼睛 眉毛 嘴型 瞳色 風鏡'.split(' '),choices=['無髮 高馬尾 短髮 雙丸子','蜜糖 栗棕 墨黑 玫瑰 霧藍','緋紅旅人 海風學徒 常青旅人','圓眼 杏眼 笑眼','弧眉 挑眉 柔眉','開懷 微笑 驚訝','琥珀 翡翠 海藍 紫晶','取下 戴上'].map(x=>x.split(' '))
let p=base.slice(),cat=0,a=0,tilt=.072,z=1,raf=0,w,h
try{let v=JSON.parse(localStorage.traveller16);if(Array.isArray(v)&&v.length===8&&v.every((n,i)=>Number.isInteger(n)&&choices[i][n]))p=v}catch{}
view.append(r.domElement)
function paint(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render16(w,h,a,tilt,z)})}
function resize(){
 let scale=Math.min(devicePixelRatio||1,r.isWebGLRenderer?1.8:1.3,880/Math.max(view.clientWidth,view.clientHeight))
 w=Math.max(1,Math.round(view.clientWidth*scale));h=Math.max(1,Math.round(view.clientHeight*scale))
 r.setSize(w,h,false);paint()
}
function row(id,names,sel,fn,swatches){
 const el=$(id);el.replaceChildren()
 names.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.className=i===sel?'on':'';b.setAttribute('aria-pressed',i===sel);b.onclick=()=>fn(i)
 if(swatches){b.setAttribute('aria-label',name);b.title=name;b.textContent='';b.style.setProperty('--c','#'+swatches[i].toString(16).padStart(6,'0'));b.classList.add('color')}
 el.append(b)})
}
function angles(){row('angles',['正面','左側','背面','右側',z>1.2?'全身':'近看'],Math.abs(a/(Math.PI/2)-Math.round(a/(Math.PI/2)))<.02?((Math.round(-a/(Math.PI/2))%4)+4)%4:-1,i=>{if(i===4)z=z>1.2?1:1.94;else a=-i*Math.PI/2;tilt=.072;paint();angles()})}
function controls(){
 row('tabs',labels,cat,i=>{cat=i;controls()})
 row('options',choices[cat],p[cat],i=>{
 p[cat]=i;if(!p[0]&&cat===0)p[7]=0;if(!p[0]&&(cat===1||cat===7&&i))p[0]=1
 if(cat===6&&p[3]===2)p[3]=0
 if([3,4,5,6].includes(cat)){a=0;z=1.94;tilt=0}
 if(cat===2)z=1
 update()
 },cat===1?colors16:cat===6?iris16:null)
}
function update(){create16(p);controls();angles();paint();$('note').textContent='拖曳旋轉 · 雙指縮放'}
$('save').onclick=()=>{try{localStorage.traveller16=JSON.stringify(p);$('note').textContent='已存到這台裝置'}catch{$('note').textContent='瀏覽器無法儲存'}}
$('reset').onclick=()=>{p=base.slice();cat=a=0;tilt=.072;z=1;update()}
$('random').onclick=()=>{p=choices.map(x=>Math.floor(Math.random()*x.length));if(!p[0])p[7]=0;a=0;z=1;update()}
let pts=new Map,dist=()=>{let [x,y]=pts.values();return Math.hypot(x[0]-y[0],x[1]-y[1])}
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])}
view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>{pts.delete(e.pointerId);angles()}
view.onpointermove=e=>{
 if(!pts.has(e.pointerId))return
 let [x,y]=pts.get(e.pointerId),d=pts.size===2?dist():0
 pts.set(e.pointerId,[e.clientX,e.clientY])
 if(d)z=T.MathUtils.clamp(z*dist()/d,.85,2.25)
 else{a+=(e.clientX-x)*.014;tilt=T.MathUtils.clamp(tilt+(e.clientY-y)*.006,-.37,.49)}
 paint()
}
view.onwheel=e=>{e.preventDefault();z=T.MathUtils.clamp(z-e.deltaY*.001,.85,2.25);angles();paint()}
update();resize();new ResizeObserver(resize).observe(view)
})();
