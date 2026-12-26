// 天鵝薔薇冠 · En pointe tiara, two curled rose combs and cascades of pearls.
window.Hats[5]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const cream=rgb('fff4dc'),blush=rgb('ffc2d3'),silk=rgb('fff6f9'),baby=rgb('ffd7e4'),rose=rgb('f1668f'),ruby=rgb('ee2969'),wine=rgb('831a43'),gold=rgb('f9b163'),sun=rgb('ffdf8a');
 const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const grad=(a,b,c,t)=>t<.5?mix(a,b,2*t):mix(b,c,t*2-1);
 function bloom(p,r,N){
  const L=V(0,1,0).cross(N).normalize(),H=N.clone().cross(L).normalize();
  const petals=r>.07?11:7;
  for(let i=0;i<petals;i++){
   let k=i/(petals-1),a=i*2.4;
   grid('Silk',r>.07?6:4,3,(u,v)=>{
    const theta=a+(u-.5)*(2.84-.55*k)+.58*v;
    const h=sin(PI*u),radius=r*(.08+(k+.22)*(.34+.57*v*v*h));
    const depth=r*(.13+.81*v+.3*h*v-.51*k*k*v-.212*k*v**5);
    return [p.clone().addScaledVector(N,depth).addScaledVector(L,radius*cos(theta)).addScaledVector(H,radius*sin(theta)),grad(wine,rose,mix(ruby,baby,k),v)];
   })
  }
  oval(p.clone().addScaledVector(N,r*.94),r*.125,r*.125,r*.125,cream,'Jewel',0,6,3);
 }
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  const wire=(a,r,c=gold,n=12)=>tube(a.map(p=>P(...p)),r,c,'Metal',n,3);
  // The coronet's open central arch nests inside paired S-scrolls.
  const base=t=>P(.313*sin(1.39*t),.19+.035*sin(PI*t),.34*cos(1.32*t));
  tube(sample(12,base),.011,gold,'Metal',12,4);
  for(let i=0;i<8;i++){
   const p=base((i+.55)/9);p.y+=.016;
   oval(p,.011,.012,.011,cream,'Jewel',0,6,3);
  }
  wire([[0,.204,.335],[.098,.239,.313],[.146,.301,.268],[.11,.363,.246],[.061,.331,.27],[.078,.295,.285],[.096,.309,.279]],.006,sun,18);
  wire([[.103,.226,.316],[.192,.257,.261],[.212,.315,.213],[.175,.339,.224],[.165,.304,.237]],.0055,gold,12);
  wire([[.016,.212,.347],[.073,.276,.318],[.062,.352,.285],[0,.454,.2]],.008,gold,15);
  wire([[.002,.261,.354],[.041,.303,.335],[.032,.349,.297],[0,.404,.259]],.004,sun,10);
  jewel(P(.108,.36,.252),.019,.033,ruby,.019);
  oval(P(.174,.334,.219),.016,.021,.014,cream,'Jewel',-.4*s,7,4);
  // Narrow, swept plumes with a folded vane and gold rachis.
  for(let i=0;i<7;i++){
   const t=i/6,a=P(.239+.048*t,.182+.019*t,.195-.039*t),b=P(.244+.208*sin(t*1.54),.462-.171*t*t-.013*t,-.005+.035*sin(t*PI)-.073*t);
   const axis=b.clone().sub(a),L=V(s*axis.y,-s*axis.x,-.015).normalize();
   const quill=(u,v)=>{
    const d=u*2-1,h=sin(PI*v),r=.052*pow(h,.7)*(1-.32*t);
    return a.clone().lerp(b,v).addScaledVector(L,r*d).add(P(.019*h,.018*h,.067*h+.016*h*(1-Math.abs(d))));
   };
   grid('Jewel',2,7,(u,v)=>[quill(u,v),grad(rose,i%2?blush:baby,silk,v)]);
   grid('Metal',1,7,(u,v)=>[quill(.48+.04*u,v).add(V(0,0,.001)),sun]);
  }
  bloom(P(.256,.19,.202),.091,P(.49,.15,.86).normalize());
  bloom(P(.322,.178,.106),.048,P(.86,.089,.49).normalize());
  const f=t=>P(.295+.059*sin(1.44*t),.176-.17*t,.18-.061*t);
  tube(sample(8,f),.003,gold,'Metal',6,3,t=>.24*t);
  for(let i=1;i<=4;i++){
   let t=i*.181,r=.01+.001*i;
   oval(f(t),r,r,r,i===2?rose:cream,'Jewel',0,6,3,.24*t)
  }
  oval(f(1),.019,.028,.018,cream,'Jewel',0,7,4,.24);
  const arc=t=>{
   const a=1.37+t*(PI-1.37),h=.199-.108*t-.021*sin(t*PI),r=.338+.023*t+.032*sin(PI*t);
   return P(r*sin(a),h,r*cos(a))
  };
  tube(sample(16,arc),.004,sun,'Metal',15,4);
  for(let i=0;i<10;i++){
   const t=.05+i*.1,r=.011+.006*t;
   oval(arc(t),r,r,r,i%4===1?blush:cream,'Jewel',0,5,3)
  }
 }
 oval(V(0,.208,.339),.036,.042,.018,gold,'Metal',0,8,4);
 oval(V(0,.213,.351),.029,.035,.023,ruby,'Gem',0,8,4);
 tube([V(0,.403,.26),V(0,.342,.341)],.004,sun,'Metal',1,3);
 jewel(V(0,.308,.344),.026,.047,rose,.02);
 oval(V(0,.452,.205),.027,.031,.026,cream,'Jewel',0,9,5);
 jewel(V(0,.159,.355),.012,.018,cream);
 jewel(V(0,.071,-.365),.023,.041,ruby);
};
// 緞羽雙翼 · Primaries, secondaries and coverts articulated about the scapula.
window.Backs[5]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const cream=rgb('fff6d9'),ivory=rgb('fff7fa'),blush=rgb('ffd2df'),pale=rgb('fff2f4'),rose=rgb('f287ac'),pink=rgb('ffadce'),peach=rgb('ffd8c2'),gold=rgb('efad62'),sun=rgb('ffe7af');
 const grad=(a,b,c,t)=>t<.5?mix(a,b,t*2):mix(b,c,t*2-1);
 const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 oval(V(0,.291,-.224),.068,.066,.094,gold,'Metal',0,9,4);
 oval(V(0,.286,-.301),.047,.056,.038,rose,'Gem',0,9,4);
 oval(V(0,.272,-.326),.023,.027,.019,ivory,'Jewel',0,8,4);
 for(let s of [-1,1]){
  const pivot=new T.Group(),P=(x,y,z)=>V(s*x,y,z);
  pivot.position.set(.028*s,.288,-.193);av.torso.add(pivot);joint(pivot,'Swan');
  // A slightly twisted, cupped vane, recurved at the tip.
  const plume=(a,b,mid,w,i,k)=>{
   const c=new T.QuadraticBezierCurve3(a,mid,b);
   const at=(u,t,offset=0)=>{
    const d=2*u-1,h=sin(PI*t),f=pow(h,k===0?.65:.58)*(1-.09*cos(PI*t));
    const p=c.getPoint(t),D=c.getTangent(t),L=P(-D.y,D.x*s,0).normalize();
    p.addScaledVector(L,w*d*f*(d>0?.96:1.14));
    p.addScaledVector(D,.034*f*Math.abs(d));
    p.z+=f*(.029*d*d+.012*d-.017)+offset-.013*t*t;
    return p;
   };
   const n=k===0?10:k===1?8:6;
   const drift=t=>(k===0?.183:.085)*t*t;
   grid('Silk',4,n,(u,t)=>{
    const shade=.965+.115*sin(u*PI);
    const hue=grad(k===0?rose:pink,i%2?blush:peach,i%4?ivory:pale,pow(t,.68));
    return [at(u,t),hue.map(x=>shade*x),u,t,drift(t)]
   });
   grid(i%3===0?'Metal':'Jewel',1,n,(u,t)=>[at(.5+(u-.5)*.048,t,-.001),i%3===0?sun:pale,u,t,drift(t)]);
  };
  const primary=new T.CatmullRomCurve3([[.612,.503,-.026],[.613,.342,-.002],[.573,.204,-.023],[.523,.084,-.04],[.446,-.012,-.06],[.295,-.088,-.067],[.143,-.116,-.062]].map(a=>P(...a)));
  for(let i=0;i<10;i++){
   const f=i/9,h=sin(PI*f);
   const a=P(.208-.165*f,.181-.166*f,-.036+.043*f),b=primary.getPoint(f);
   const mid=P(.505-.318*f+.095*h,.15-.208*f+.05*cos(3*f),-.072+.045*h);
   plume(a,b,mid,.072+.019*h,i,0)
  }
  for(let i=0;i<8;i++){
   const f=i/7,a=P(.079-.052*f,.071-.042*f,-.051),b=primary.getPoint(.015+.938*f).lerp(a,.342);
   b.z-=.075;
   const mid=P(.28-.155*f+.037*sin(PI*f),.162-.158*f,-.13);
   plume(a,b,mid,.053,i,1)
  }
  for(let i=0;i<6;i++){
   const f=i/5,a=P(.01,.018-.044*f,-.088),b=primary.getPoint(.08+.86*f).lerp(a,.569);
   b.z-=.096;
   const mid=P(.153-.061*f,.156-.196*f,-.145);
   plume(a,b,mid,.043,i,2)
  }
  // Silken underwing covers the roots of the projecting flight feathers.
  grid('Silk',14,4,(u,t)=>{
   const p=primary.getPoint(u).lerp(P(.026,.02,-.064),1-.772*t);
   p.z-=.013*sin(t*PI);p.y-=.02*t*(1-u);
   return [p,mix(blush,ivory,t),u,t,.064*t*t]
  });
  const crest=new T.CatmullRomCurve3([[.002,.002,-.04],[.135,.138,-.097],[.267,.212,-.174],[.398,.23,-.151],[.512,.305,-.094]].map(v=>P(...v)));
  tube(sample(17,t=>crest.getPoint(t)),t=>.007-.005*t,gold,'Metal',14,4,t=>.06*t);
  for(let i=1;i<9;i++){
   const f=i/9,r=.008+.007*sin(PI*f);
   oval(crest.getPoint(f),r,r,r,i%3?ivory:rose,'Jewel',0,6,3,.06*f);
  }
  // A draped chain fastens to the secondary row.
  const chain=new T.CatmullRomCurve3([[.019,.012,-.091],[.146,-.058,-.199],[.311,-.04,-.171],[.439,.083,-.117]].map(v=>P(...v)));
  tube(sample(16,t=>chain.getPoint(t)),.003,sun,'Metal',12,3,t=>.09*t);
  const drop=chain.getPoint(.421);drop.y-=.021;
  oval(drop,.014,.028,.014,cream,'Jewel',0,7,4,.039);
  update((t,step,moving,pace)=>{
   const swing=sin(2.03*t+.49*pace*step);
   pivot.rotation.y=s*(.19+(.087+.087*pace)*swing);
   pivot.rotation.z=s*(.016+.046*sin(2.03*t+.4+.49*pace*step));
  });
 }
};
