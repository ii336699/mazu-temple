// 蘭露月簪 · A side spray of moth orchids. Each bloom has a curved column,
// ruffled lip, two overlapping lateral petals and three swept-back sepals.
window.Hats[6]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const cream=rgb('fff5d9'),opal=rgb('fffaf6'),blush=rgb('ffbaca'),pink=rgb('fcafb0'),rose=rgb('ce6782'),
       mauve=rgb('a584bd'),lilac=rgb('c8abe9'),sea=rgb('66c99b'),jade=rgb('148363'),mint=rgb('bbf5d6'),
       fern=rgb('81ba84'),dew=rgb('8bffe6'),gold=rgb('e9a342'),sun=rgb('ffde86'),light=rgb('fff7b4');
 const wash=(a,b,c,t)=>t<.5?mix(a,b,2*t):mix(b,c,2*t-1);
 const arch=(t,k)=>pow(Math.max(0,sin(PI*t)),k);
 function orchid(p,r,normal,roll,size){
  const N=normal.normalize(),A=V(0,1,0).cross(N).normalize(),B=N.clone().cross(A);
  const L=A.clone().multiplyScalar(cos(roll)).addScaledVector(B,sin(roll));
  const H=B.clone().multiplyScalar(cos(roll)).addScaledVector(A,-sin(roll));
  const at=(x,y,z)=>p.clone().addScaledVector(L,r*x).addScaledVector(H,r*y).addScaledVector(N,r*z);
  function petal(a,length,width,main,tilt=0){
   const n=size===2?10:7,m=size===2?10:6;
   function blade(u,t,off=0){
    const d=u*2-1,h=arch(t,main?.54:.74);
    const w=width*(.65+.61*t)*h*(1+.093*cos(3*PI*t+2*u));
    const side=w*d+tilt*t*t,reach=length*(t+.081*h*(1-d*d))+.021*h*d*sin(PI*3*t);
    const bend=(main?.19:.066)+.25*t+(main?.14:.07)*h+
      w*(.36*d*d+.071*cos(3*PI*d)+.27*d*tilt)-.31*t**4+off;
    return at(sin(a)*reach+cos(a)*side,cos(a)*reach-sin(a)*side,bend);
   }
   grid('Silk',n,m,(u,t)=>{
    const c=main?wash(rose,blush,opal,Math.min(1,1.35*t)):wash(sea,mint,opal,Math.min(1,1.12*t));
    const cool=main?lilac:mint;
    return [blade(u,t),mix(c,cool,pow(Math.abs(2*u-1),2)*(.68+.15*t)),u,t]
   });
   // Slender, spreading veins terminate inside the scalloped petal edge.
   const branch=(d,c,end)=>{
    grid('Metal',1,m,(u,t)=>{
     const v=.06+end*t;
     return [blade(.5+(u-.5)*(.042-.024*t)+d*pow(t,.82),v,.007),c,u,t]
    });
   };
   if(size>0)branch(0,sun,.88);
   if(main&&size===2){
    branch(.298,cream,.712);branch(-.298,cream,.712)
   }
  }
  petal(-.086,1.034,.37,0,.11);
  for(let s of [-1,1]){
   petal(s*2.45,1.04,.36,0,-s*.12);
   petal(s*1.248,1.12,.543,1,s*.165);
  }
  if(size===2){
   // Paired petals curl up from the base of the column.
   for(let s of [-1,1]){
    grid('Jewel',6,7,(u,t)=>{
     const d=u*2-1,h=arch(t,.68);
     return [at(s*(.095+.292*t+.136*d*h),-.059-.26*t-.077*d*h,.242+.186*h+.336*t+.067*h*d*d),wash(rose,pink,cream,t),u,t];
    });
   }
  }
  // A bell-like horizontal throat with a folded peach tongue and gold rim.
  const mouth=(u,t)=>{
   const a=tau*u,lobe=.85+.15*cos(3*a),d=cos(a);
   const w=(.136+.064*t+.115*t**3)*lobe;
   return at(w*sin(a),-.073-.253*t+w*d,
    .254+.429*t-.081*d*t+.056*t*t*cos(5*a))
  };
  grid('Jewel',size===2?16:12,5,(u,t)=>[mouth(u,t),wash(rose,gold,blush,t),u,t]);
  grid('Metal',size===2?16:12,1,(u,t)=>[mouth(u,.927+.073*t),sun,u,t]);
  grid('Silk',6,5,(u,t)=>{
   const d=u*2-1;
   return [at(.226*d*arch(t,.58),-.379-.361*t+.1*d*d*(1-t),.556+.267*t+.066*sin(PI*t)),wash(rose,pink,cream,t),u,t];
  });
  // Anthers on fine filaments, nestled over the lip.
  for(let s of [-1,0,1]){
   const end=at(.157*s,.166-.086*Math.abs(s),.598-.05*Math.abs(s));
   tube([at(0,0,.13),at(.061*s,-.008,.427),end],r*.027,sun,'Metal',6,3);
   const d=r*(s?.058:.082);
   oval(end,d,d*1.14,d,s?light:cream,'Glow',-.24*s,6,3)
  }
 }
 function sprout(path,w,mat,c,n=18,drift=0){
  const curve=new T.CatmullRomCurve3(path.map(v=>V(...v)));
  tube(curve.points,t=>w*(1-.65*t),c,mat,n,4,t=>t*t*drift);
  return curve
 }
 // Twisted celadon leaves growing along the comb, tucked behind the petals.
 function leaf(p,m,q,w,normal){
  const C=new T.QuadraticBezierCurve3(V(...p),V(...m),V(...q)),N=V(...normal).normalize();
  const point=(u,t,off=0)=>{
   const h=arch(t,.85),d=2*u-1,D=N.clone().cross(C.getTangent(t)).normalize();
   return C.getPoint(t).addScaledVector(D,w*d*h).addScaledVector(N,off+w*h*(.34-.43*Math.abs(d)+d*(t-.37)));
  };
  grid('Silk',4,8,(u,t)=>[point(u,t),wash(jade,sea,mint,t),u,t]);
  grid('Metal',1,8,(u,t)=>[point(.47+.06*u,t,.001),sun,u,t])
 }
 const anchor=[-.219,.185,.208],crown=[-.105,.252,.183],side=[-.318,.153,.063];
 sprout([[-.306,.14,-.086],side,anchor,crown,[.008,.241,.132]],.009,'Metal',gold,18);
 leaf(anchor,[-.279,.305,.171],[-.24,.411,.067],.037,[-.44,.2,.89]);
 leaf(anchor,[-.352,.266,.135],[-.411,.285,.04],.031,[-.68,.26,.68]);
 leaf(crown,[-.066,.394,.136],[.092,.346,.081],.032,[0,.6,.8]);
 leaf(side,[-.358,.215,-.03],[-.309,.258,-.215],.031,[-1,.5,-.1]);
 leaf(side,[-.389,.159,-.102],[-.351,.109,-.161],.023,[-1,0,-.3]);
 orchid(V(...anchor),.118,V(-.485,.285,.857),-.335,2);
 orchid(V(...crown),.077,V(-.21,.51,.83),.256,1);
 orchid(V(...side),.07,V(-.909,.166,.389),-.41,1);
 // A small terminal bloom faces outwards on the return of the comb.
 orchid(V(-.254,.218,-.19),.055,V(-.739,.428,-.625),-.311,0);
 // Gently curved sprays of closed buds and the slender gold sprays above them.
 const tips=[
  [crown,[-.06,.323,.163],[.036,.325,.144],[.113,.289,.124]],
  [anchor,[-.272,.335,.145],[-.335,.369,.106],[-.388,.35,.035]],
  [side,[-.354,.235,-.032],[-.295,.247,-.164],[-.254,.218,-.19]]
 ];
 for(let i=0;i<tips.length;i++){
  const curve=sprout(tips[i],.006,'Metal',t=>mix(fern,sun,t));
  for(let j=0;j<(i===2?2:3);j++){
   const t=.47+.265*j,p=curve.getPointAt(t),v=curve.getTangentAt(t),r=.011+.003*j;
   if(j!==2){
    v.y+=(j===0?.76:-1.13);v.z+=.51;v.normalize();
    const q=p.clone().addScaledVector(v,.037);
    tube([p,q],.0026,sun,'Metal',3,3);p.copy(q)
   }
   const L=V(0,1,0).cross(v).normalize(),H=v.clone().cross(L);
   grid('Jewel',8,5,(u,f)=>{
    const a=u*tau,w=r*arch(f,.78)*(1.27-.59*f)*(1+.081*cos(4*a));
    return [p.clone().addScaledVector(L,w*cos(a)).addScaledVector(H,w*sin(a)).addScaledVector(v,r*f*2.62),wash(sea,j===1?blush:lilac,opal,f),u,f]
   })
  }
 }
 const wires=[
  [anchor,[-.211,.325,.201],[-.173,.389,.159],[-.182,.416,.132]],
  [side,[-.346,.245,.148],[-.409,.288,.101],[-.43,.254,.069]],
  [crown,[-.029,.258,.227],[.031,.26,.222],[.06,.287,.213]]
 ];
 for(let i=0;i<wires.length;i++){
  const twig=sprout(wires[i],.0048,'Metal',sun);
  oval(twig.getPoint(1),.011,.014,.011,light,'Glow',0,7,4)
 }
 // A pair of freely swaying pearl drops curving behind the temple.
 for(let j=0;j<2;j++){
  const drift=j?.23:.325;
  const c=sprout(j?[side,[-.376,.124,.079],[-.389,.049,.048],[-.368,-.062,.044]]:
   [anchor,[-.311,.143,.199],[-.356,.069,.169],[-.361,-.034,.141],[-.337,-.122,.128]],.0046,'Metal',t=>mix(gold,sun,t),20,drift);
  for(let k=1;k<=5;k++){
   const f=.162*k,r=k%2?.009:.006;
   oval(c.getPointAt(f),r,r,r,k===3?dew:opal,'Jewel',0,6,3,f*f*drift)
  }
  const r=j?.014:.019,tip=c.getPoint(1);
  grid('Jewel',10,7,(u,t)=>{
   const a=u*tau,d=r*arch(t,.748)*(.578+.864*t);
   return [tip.clone().add(V(d*sin(a),-t*r*2.95,d*cos(a))),wash(j?mauve:jade,j?lilac:dew,opal,t),u,t,drift]
  });
  oval(tip,r*.49,r*.54,r*.49,sun,'Metal',0,6,3,drift)
 }
};
// 流螢蝶翅  ·  veined, translucent luna moth wings with swaying swallowtails.
window.Backs[6]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const jade=rgb('218e6b'),pine=rgb('09483d'),aqua=rgb('51eac6'),mint=rgb('bdffbc'),chart=rgb('e4f572'),cream=rgb('fff7dc'),gold=rgb('fac052'),sun=rgb('ffe488');
 const blend=(a,b,c,v)=>v<.5?mix(a,b,v*2):mix(b,c,2*v-1);
 const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z),pivot=new T.Group();
  pivot.position.set(0,.247,-.118);av.torso.add(pivot);joint(pivot,'Luna');
  // The wings share a skin-level hinge. Recurve gradually away from the
  // shoulder blades to leave space underneath the side ponytail.
  function sweep(p){
   const radial=p.x*p.x+p.y*p.y,f=1-Math.exp(-radial/.021);
   p.x+=s*.075*f;
   p.y-=.017*f;
   p.z-=.123*f;
   return p;
  }
  for(let k=0;k<2;k++){
   const upper=new T.CatmullRomCurve3((k?
    [[0,.009],[.135,-.002],[.292,.034],[.411,.061],[.483,.016],[.455,-.051],[.389,-.122]]:
    [[0,.008],[.097,.157],[.224,.308],[.378,.406],[.552,.445],[.608,.482],[.568,.372]]).map(([x,y])=>P(x,y,0)));
   const lower=new T.CatmullRomCurve3((k?
    [[0,-.012],[.096,-.069],[.219,-.153],[.254,-.225],[.232,-.319],[.31,-.234],[.389,-.122]]:
    [[0,-.008],[.125,.003],[.257,.022],[.376,.046],[.47,.088],[.539,.225],[.568,.372]]).map(([x,y])=>P(x,y,0)));
   const at=(u,t,offset=0)=>{
    const h=sin(PI*t),p=lower.getPoint(t).lerp(upper.getPoint(t),u);
    const rib=sin(5*PI*t+1.2*u);
    p.z=offset-.058*h-.016*t-.023*h*sin(PI*u)+.01*h*rib-.018*t*u;
    p.y+=.009*(1-u)*rib*t;
    return sweep(p);
   };
   const w=t=>t*t*(k?.51:.31);
   grid(k?'Lace':'Mist',8,24,(u,t)=>[at(u,t),blend(k?jade:pine,k?chart:aqua,k?aqua:mint,t),u,t,w(t)]);
   for(let e of [0,1]){
    grid(e?'Metal':'Jewel',1,24,(u,t)=>[at(e?1-u*.031:u*.032,t,-.0006),e?sun:mint,u,t,w(t)]);
    if(!k&&e)grid('Jewel',1,24,(u,t)=>[at(.876+.016*u,t,-.001),mint,u,t,w(t)]);
   }
   const rib=(f,g,n=11,bright=0,width=.0027)=>{
    const get=t=>at(f(t),g(t),-.002);
    grid(bright?'Glow':'Jewel',1,n,(u,t)=>{
     const p=get(t),v=get(Math.min(1,t+.01)).sub(get(Math.max(0,t-.01))).normalize();
     return [p.addScaledVector(V(-v.y,v.x,0),(u-.5)*width),bright?cream:mint,u,t,w(g(t))];
    })
   };
   rib(t=>.475+.095*sin(t*PI),t=>t,18,1,.0047);
   for(let i=0;i<5;i++){
    const b=.054+.128*i;
    for(let side of [-1,1]){
     rib(t=>.5+.056*(1-t)+side*.487*t,t=>b+t*(.222+.019*side),7,0,.0028)
    }
   }
   for(let i=0;i<6;i++){
    const t=.33+.091*i,p=at(.081,t,-.002),r=.007+.003*sin(i*PI/5);
    oval(p,r,r,.005,i%2?mint:sun,'Glow',0,5,2,w(t))
   }
   const eye=at(.615,k?.57:.677,-.002);
   for(let [scale,mat,c,z] of [[1,'Metal',gold,0],[.81,'Gem',jade,.002],[.39,'Glow',mint,.005]]){
    oval(eye.clone().add(V(0,0,-z)),scale*.027,scale*.039,.006,c,mat,-.84*s,8,3,w(k?.57:.677));
   }
  }
  const tendril=[P(0,.001,0),P(.087,.18,-.05),P(.205,.33,-.077),P(.321,.421,-.063),P(.425,.477,-.044),P(.46,.45,-.05),P(.437,.433,-.056)].map(sweep);
  tube(tendril,t=>.005*(1-.57*t),sun,'Metal',29,4,t=>.18*t*t);
  oval(tendril[6],.014,.015,.014,cream,'Glow',0,7,3,.18);
  const tail=[P(0,-.004,0),P(.072,-.03,-.035),P(.157,-.115,-.05),P(.164,-.219,-.083),P(.105,-.306,-.114)].map(sweep);
  tube(tail,t=>.006-.004*t,gold,'Metal',13,4,t=>.53*t*t);
  oval(tail[4],.015,.033,.013,mint,'Gem',-.34*s,7,4,.53);
  update((t,step,moving,pace)=>{
   pivot.rotation.y=s*(.445+(.181+.088*pace)*sin(t*2.66+.88*pace*step));
   pivot.rotation.z=s*.048*sin(t*1.97);
  });
 }
};
