// Local coordinates match the fishing line anchor and room floor.
window.Hill60=(()=>{
 const pi=Math.PI;
 // Group static surfaces by finish so the inlays, guides and petals cost no extra draws.
 function kit(T){
   const root=new T.Group(),groups=new Map();
   function add(geo,color,x=0,y=0,z=0,finish='silk'){
     const col=new T.Color(color).convertSRGBToLinear();
     if(!groups.has(finish))groups.set(finish,{p:[],n:[],c:[]});
     const g=groups.get(finish),{position:p,normal:n}=geo.attributes;
     for(let i=0;i<(geo.index||p).count;i++){
       const j=geo.index?geo.index.getX(i):i;
       g.p.push(p.getX(j)+x,p.getY(j)+y,p.getZ(j)+z);
       g.n.push(n.getX(j),n.getY(j),n.getZ(j));g.c.push(col.r,col.g,col.b);
     }
   }
   function build(){
     for(const [type,{p,n,c}] of groups){
       const geo=new T.BufferGeometry();
       for(const [key,v] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(v,3));
       const m=new T.MeshStandardMaterial({vertexColors:true,roughness:type==='stone'?.85:.32,metalness:type==='gold'?.42:.05});
       const o=new T.Mesh(geo,m);o.name=type;root.add(o);
     }
     return root;
   }
   function cord(points,r,color,finish='gold'){
     const line=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
     add(new T.TubeGeometry(line,points.length*3,r,5,false),color,0,0,0,finish);
   }
   function crescent(x,y,z,r,angle,finish){
     const s=new T.Shape();s.moveTo(.62,.785);
     s.bezierCurveTo(-.28,1.51,-1.52,.31,-.78,-.63);
     s.bezierCurveTo(-.31,-1.29,.74,-1.07,.96,-.29);
     s.bezierCurveTo(.22,-.91,-.62,.36,.62,.785);
     const geo=new T.ExtrudeGeometry(s,{curveSegments:13,depth:.17,bevelSegments:3,bevelThickness:.046,bevelSize:.035});
     add(geo.translate(0,0,-.085).rotateZ(angle).scale(r,r,r),0xffd586,x,y,z,finish);
   }
   return {add,build,cord,crescent};
 }
 function lamp(T){
   const {add,build,cord,crescent}=kit(T),gold=0xdbaa62;
   // Staggered hexagonal basalt facets with sloped broken crowns.
   function rock(x,z,r,h,a){
     const geo=new T.CylinderGeometry(r*.8,r,h,7,1,false,a),p=geo.attributes.position;
     for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,h/2-.44*p.getX(i)+.18*p.getZ(i));
     const flat=geo.toNonIndexed();flat.computeVertexNormals();add(flat,0x252338,x,h/2+.069,z,'stone');
   }
   for(const [r,y,h,c] of [[.346,.035,.07,0x1b192b],[.326,.07,.012,gold],[.316,.086,.024,0x373449]])
     add(new T.CylinderGeometry(r*.96,r,h,12),c,0,y,0,c===gold?'gold':'stone');
   rock(-.167,-.018,.134,1.022,.3);rock(-.218,.088,.086,.58,1);rock(-.055,-.127,.108,.43,.7);
   rock(.08,-.03,.112,.154,1);rock(.205,.052,.073,.085,.4);rock(-.087,.135,.082,.202,.3);
   for(const y of [.909,.94])add(new T.CylinderGeometry(.119,.12,.014,7,1,false,.3),gold,-.167,y,-.018,'gold');
   cord([[-.164,.921,0],[-.015,1.045,0],[.152,1.058,0],[.264,1.115,0]],.016,gold);
   cord([[-.162,.84,0],[-.042,.91,0],[.053,1.039,0]],.009,gold);
   for(const [x,y,r] of [[.061,1.04,.026],[.217,1.096,.021],[-.023,.959,.018]])
     add(new T.SphereGeometry(r,10,7),0xff9aae,x,y,0);
   cord([[.12,1.06,0],[.12,.99,0],[.12,.89,0]],.005,gold);
   add(new T.TorusGeometry(.024,.006,6,16),gold,.12,.891,0,'gold');
   crescent(.126,.709,0,.192,.29,'moon');
   add(new T.OctahedronGeometry(.036).scale(.81,1.4,.81),0xffedbd,.213,.746,0,'moon');
   cord([[.098,.546,0],[.098,.483,0],[.098,.407,0]],.005,gold);
   for(let i=0;i<3;i++)add(new T.SphereGeometry(i===1?.019:.011,10,6),i===1?0xff9194:gold,.098,.442+i*.032,0);
   add(new T.CylinderGeometry(.011,.03,.122,10),0xb63c53,.098,.36,0);
   const g=build();light(g,true);return g;
 }
 function light(g,on){
   const m=g.getObjectByName('moon')?.material;if(!m)return;
   m.emissive.setHex(on?0xff991f:0);m.emissiveIntensity=on ? .67 : 0;
 }
 function rod(T){
   const {add,build,cord,crescent}=kit(T),gold=0xffcc77,ink=0x401832;
   function section(a,b,r,t,c,f='gold'){
     add(new T.CylinderGeometry(t,r,b-a,14),c,0,(a+b)/2,0,f);
   }
   section(-.85,-.48,.03,.027,ink,'silk');
   section(-.48,-.16,.028,.022,0x922346,'silk');
   section(-.16,.29,.022,.014,0xd05577,'silk');
   section(.29,.62,.014,.009,0xfaa3b4,'silk');
   section(.62,.85,.009,.005,0xffebdd,'silk');
   for(let j=0;j<13;j++)add(new T.TorusGeometry(.0295-j*.0002,.0026,4,12).rotateX(1.33),0xa75b64,0,-.8+j*.023,0,'silk');
   for(const [y,r] of [[-.85,.033],[-.814,.032],[-.51,.031],[-.48,.032],[-.39,.03],[-.164,.025],[.29,.017],[.62,.011]]){
     section(y,y+.015,r,r,gold);section(y+.016,y+.024,r,r,0x94dcd6,'pearl');
   }
   // Enamel drum, knurled handle, inlaid cherry blossom and a gold crescent guard.
   cord([[0,-.455,-.018],[0,-.43,-.071],[0,-.395,-.087]],.014,gold);
   add(new T.CylinderGeometry(.062,.062,.086,24).rotateZ(pi/2),0xac4860,0,-.393,-.092);
   for(const d of [-1,1]){
     add(new T.TorusGeometry(.061,.009,6,24).rotateY(pi/2),gold,d*.042,-.393,-.092,'gold');
     add(new T.CylinderGeometry(.053,.053,.006,24).rotateZ(pi/2),ink,d*.045,-.393,-.092);
     for(let j=0;j<5;j++){
       const a=j*2*pi/5;
       add(new T.SphereGeometry(.018,8,5).scale(.32,1,.62).rotateX(a),0xffadbe,d*.05,-.393+.024*Math.cos(a),-.092+.024*Math.sin(a));
     }
     add(new T.SphereGeometry(.012,10,6),gold,d*.052,-.393,-.092,'gold');
   }
   cord([[.05,-.393,-.092],[.077,-.393,-.092],[.09,-.444,-.12],[.113,-.444,-.12]],.005,gold);
   add(new T.SphereGeometry(.013,10,6).scale(1.48,1,1),0x85dad0,.115,-.444,-.12);
   crescent(0,-.297,.03,.075,.74,'gold');
   for(const [x,y,r] of [[0,-.273,.029],[.019,-.214,.016],[-.014,.292,.014]]){
     for(let j=0;j<5;j++){
       const a=j*2*pi/5;
       add(new T.SphereGeometry(r,8,5).scale(.62,1,.29).rotateZ(a),j%2?0xffbdcf:0xffebef,x-r*Math.sin(a),y+r*Math.cos(a),y>0?.015:y>-.25?.023:.037);
     }
     add(new T.SphereGeometry(r*.46,8,5),gold,x,y,y>0?.021:y>-.25?.028:.044,'gold');
   }
   for(const y of [-.1,.155,.375,.566,.72,.846]){
     const r=.021-.011*y,z=y>.8?0:-1.84*r;
     add(new T.TorusGeometry(r,.0034,5,12).rotateY(pi/2),gold,0,y,z,'gold');
   }
   return build();
 }

 function fly(g,t){
   const a=t*.85+.08*Math.sin(t*1.7);
   g.position.set(Math.cos(a)*.78,1.47+.115*Math.sin(2*a)+.033*Math.cos(4*t),Math.sin(a)*.78);
   g.rotation.set(-.12*Math.cos(2*a),-a,.16+.08*Math.sin(a),'YXZ');
   g.userData.fold(t,1.76*Math.sin(t*4.2));
 }
  const {sin,cos,PI}=Math,rose='#e96478';
 let folds;
 function paper(T){
   if(!folds){
     // Cut each face along the creases. Contrasting reverse paper, gilt wing borders.
     const cut=(design)=>{
       const p=[],c=[],col=new T.Color();
       const face=(color,a,b,d)=>{p.push(...a,...b,...d);col.set(color).convertSRGBToLinear();for(let j=0;j<3;j++)c.push(col.r,col.g,col.b)};
       design(face);
       const geo=new T.BufferGeometry();
       geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
       return geo;
     };
     const body=cut(f=>{
       for(const s of [-1,1]){
         const a=[s*.158,.02,-.03],b=[0,.26,.045],chest=[0,0,.35],back=[0,0,-.35],base=[0,-.13,-.02];
         f('#ffedce',a,b,chest);f('#f3b985',a,back,b);f('#e87970',a,chest,base);f('#ce4b5d',back,a,base);
         const n=[0,.64,.66],k=[s*.055,.57,.735],tip=[0,.47,.95],foot=[s*.086,.025,.18];
         f('#fff5df',foot,n,chest);f('#f5b183',n,k,chest);f(rose,n,tip,k);
         f('#ffe4b9',foot,[0,.1,.14],n);
         f('#fcf3d7',[s*.084,.027,-.1],[0,.405,-.97],back);
         f('#f3978d',[s*.084,.027,-.1],[0,.12,-.08],[0,.405,-.97]);
       }
     });
     const wing=cut(f=>{
       const a=[0,0,.24],b=[0,0,-.31],c=[.39,.10,-.13],tip=[1.22,.17,-.38],m=[.79,.118,-.365],edge=[.66,.115,-.345];
       f('#fff8e6',a,c,tip);f('#f2ceb5',a,b,c);f('#ffd784',c,b,edge);f(rose,c,edge,m);f('#fff2cd',c,m,tip);
       const uv=(u,v,h=.007)=>a.map((q,i)=>q*(1-u-v)+tip[i]*u+c[i]*v+(i===1?h:0));
       // A five-petal plum crest printed onto the front fold of each wing.
       for(let j=0;j<5;j++){
         const pt=(t,r)=>uv(.435+r*(cos(t)-.51*sin(t)),.246+2.3*r*sin(t),.009),t=2*PI*j/5;
         f('#ec7780',pt(t,0),pt(t-.44,.054),pt(t,.083));
         f('#ee948b',pt(t,0),pt(t,.083),pt(t+.44,.054));
       }
       f('#cc8d3b',uv(.84,.01),uv(.843,.035),uv(.06,.01));
     });
     folds={body,wing,mat:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})};
   }
   const o=new T.Group();o.name='晴子的紙鶴';o.add(new T.Mesh(folds.body,folds.mat));
   const wings=[-1,1].map(s=>{const w=new T.Mesh(folds.wing,folds.mat);w.scale.x=s;w.position.x=.087*s;o.add(w);return w});
   o.userData.fold=(t,lift=0)=>wings.forEach((w,j)=>w.rotation.z=(2*j-1)*(.12+.14*sin(t*3.3)+lift*.22));
   return o;
 }
 return {rod,lamp,light,fly,paper};
})();
