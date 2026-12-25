// 月砂幻舞 — matched moonstone diadem and suspended, gently rocking astrolabe.
(()=>{
 // The two circles meet exactly at the horns. The blade is convex on *both*
 // sides, with a shared seam between gold, luminous enamel and the violet core.
 function crescent({V,PI,tau,sin,cos,grid,mix},center,r,a,angle,offset,depth,tones,n,tilt=0){
  const [rim,glint,plum,lavender]=tones;
  const ir=Math.hypot(Math.sin(a),Math.cos(a)+offset),A=Math.acos((Math.cos(a)+offset)/ir);
  function point(t,u,h=0){
   const q=2*t-1,f=.5-.5*cos(tau*u);
   const x=r*((1-f)*sin(q*a)+f*ir*sin(q*A)), y=r*(-(1-f)*cos(q*a)+f*(offset-ir*cos(q*A)));
   const z=depth*sin(tau*u)*sin(PI*t)**.7;
   const X=x*cos(angle)+y*sin(angle),Y=y*cos(angle)-x*sin(angle);
   return center.clone().add(V(X,Y,z+h+Y*tilt))
  }
  for(let [a,b,key,m] of [[0,.044,'Metal',1],[.044,.076,'Glow',1],[.076,.432,'Gem',5],[.432,.469,'Glow',1],[.469,.537,'Metal',2],[.537,.92,'Gem',5],[.92,.963,'Glow',1],[.963,1,'Metal',1]]){
   grid(key,n,m,(t,v)=>{
    const u=a+(b-a)*v;
    const tone=key==='Metal'?rim:key==='Glow'?glint:mix(plum,lavender,.11+.76*sin(PI*v)**2*(.67+.33*sin(t*tau*3)));
    return [point(t,u),tone,t,v]
   })
  }
  return point
 }
 window.Hats[8]=function(api){
  const {T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}=api;
  const royal=rgb('611595'),lavender=rgb('c459ef'),night=rgb('390d64'),rose=rgb('ff65c6'),gold=rgb('e89f35'),sun=rgb('ffdf77'),sky=rgb('7dfeeb'),teal=rgb('00bcbf');
  // Gold braid cradles the asymmetric front curl, then runs behind the ears.
  function mount(a,v,d=0){
   const f=.5+.5*cos(a),r=.226+.071*f**2+.034*(1-v)+.084*(1-.42*v)*(1-f)**3+d;
   return V(r*sin(a),.161+.079*v+.054*f*f+.017*cos(5*a)*v,r*cos(a))
  }
  grid('Velvet',40,4,(u,t)=>[mount(tau*u,t),mix(night,royal,t)]);
  for(let k of [0,.87])grid('Metal',40,1,(u,t)=>[mount(tau*u,k+.139*t,.005),k?gold:sun]);
  for(let s of [-1,1]){
   const P=(x,y,z)=>V(x*s,y,z),base=P(.245,.193,.112);
   // Raised arabesques sculpted around turquoise cabochons.
   for(let j=0;j<4;j++){
    const path=new T.CatmullRomCurve3([P(.047,.221,.334),P(.117,.267-.018*j,.293),P(.142+.024*j,.317-.03*j,.231-.022*j),P(.129+.053*j,.376-.037*j,.157-.045*j)]);
    function flame(u,t,d=0){
     const p=path.getPoint(t),N=P(.38+.17*j*t,.38*t,1-.53*t).normalize(),L=N.clone().cross(path.getTangent(t)).normalize();
     const f=sin(PI*t)**.74;
     return p.addScaledVector(L,(2*u-1)*.034*f).addScaledVector(N,d+.014*f*sin(PI*u))
    }
    grid('Metal',4,8,(u,t)=>[flame(u,t),mix(gold,sun,t)]);
    grid('Gem',2,7,(u,v)=>[flame(.185+.63*u,.18+.72*v,.0035),j%2?teal:royal])
   }
   const points=[P(.026,.234,.344),P(.117,.154,.335),P(.205,.138,.294),P(.272,.196,.141)];
   tube(points,.0041,gold,'Metal',18,5);
   const curve=new T.CatmullRomCurve3(points);
   for(let j=1;j<7;j++){
    const p=curve.getPointAt(j/7);
    jewel(p,.009,.014,sun);
    if(j%2){
     const q=p.clone().add(V(.002*s,-.028,.003));
     jewel(q,.011,.023,j===3?teal:rose)
    }
   }
   const back=[base,P(.294,.13,-.038),P(.265,.09,-.213),P(.147,.066,-.333),P(0,.125,-.349)];
   tube(back,.0035,gold,'Metal',18,4);
   const chain=new T.CatmullRomCurve3(back);
   for(let j=1;j<8;j++){
    const p=chain.getPointAt(j/8);
    jewel(p,.008,.013,sun);
    if(j%2)jewel(p.clone().add(V(0,-.024,0)),.009,.017,teal)
   }
   thread([base,P(.284,.165,-.134),P(.193,.144,-.271),P(0,.19,-.306)],16,P(.37,.23,-1));
   // Long temple pendants arch outside the loose curls.
   const hook=[base,P(.317,.166,.059),P(.365,.126,.035),P(.394,.04,.014),P(.389,-.081,.009)];
   tube(hook,.0048,gold,'Metal',15,4);
   const c=new T.CatmullRomCurve3(hook);
   for(let i=0;i<6;i++)jewel(c.getPointAt((i+1)/7),.01,.016,i%2?teal:sun);
   oval(hook[4],.021,.023,.02,gold,'Metal',0,8,4);
   jewel(P(.389,-.132,.009),.022,.046,teal);
   oval(base,.05,.041,.043,gold,'Metal',0,9,4);
   oval(P(.267,.199,.137),.033,.034,.031,teal,'Gem',0,9,4);
   for(let i=0;i<4;i++){
    const p=mount(s*(1.79+i*.32),.51,.008);
    jewel(p,.014,.021,i%2?teal:sun)
   }
  }
  const edge=crescent(api,V(0,.342,.271),.122,2.252,0,.417,.023,[gold,sun,royal,rose],24,-.42);
  for(let i of [0,1])jewel(edge(i,.5),.011,.02,sky);
  oval(V(0,.343,.274),.05,.069,.029,gold,'Metal',0,10,5);
  oval(V(0,.343,.294),.035,.054,.025,teal,'Gem',0,10,5);
  jewel(V(-.008,.362,.319),.007,.017,sky);
  tube([V(0,.282,.288),V(0,.241,.335),V(0,.202,.338)],.006,gold,'Metal',8,4);
  jewel(V(0,.172,.339),.022,.045,teal);
  oval(V(0,.136,-.338),.043,.042,.025,gold,'Metal',0,8,4);
  jewel(V(0,.122,-.369),.03,.048,teal)
 };
 window.Backs[8]=function(api){
  const {T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}=api;
  const gold=rgb('f1ac33'),sun=rgb('ffdc88'),royal=rgb('4e0b8e'),pink=rgb('b259eb'),violet=rgb('ca86ff'),teal=rgb('00ccce'),sky=rgb('96fff2');
  const frame=joint(av.torso,'紫夜懸月');
  update(t=>{frame.rotation.z=.044*sin(t*1.31);frame.position.y=.013*sin(t*1.61)});
  const moon=crescent(api,V(.014,.389,-.422),.468,2.365,.266,.259,.055,[gold,violet,royal,pink],52,-.158);
  // Eight fluted points form the suspended star. The shorter rays step backward.
  function star(p,r,stone){
   for(let i=0;i<8;i++){
    const a=tau*i/8;
    grid('Metal',4,4,(u,t)=>{
     const y=t*r*(i%2?.65:1),x=(2*u-1)*(.22*r)*(1-t)**1.4;
     return [p.clone().add(V(x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),r*(.093*(i%2)-.163*sin(u*PI)*(1-t)))),mix(gold,sun,u)]
    })
   }
   oval(p.clone().add(V(0,0,-.019)),.243*r,.271*r,.018,stone,'Gem',0,8,4)
  }
  const left=moon(0,.25),right=moon(1,.25);
  const peak=V(left.x,.614,-.489),low=V(right.x,.41,-.494);
  const strand=(p,q,n)=>{
   const mid=p.clone().lerp(q,.5);mid.z-=.027;
   tube([p,mid,q],.0032,gold,'Metal',8,4);
   const rope=new T.CatmullRomCurve3([p,mid,q]);
   for(let i=1;i<n;i++)jewel(rope.getPoint(i/n),.008,.012,i%2?sun:teal)
  };
  strand(left,peak,4);strand(right,low,4);
  star(peak,.097,teal);star(low,.066,violet);
  for(let p of [left,right]){
   oval(p,.022,.022,.024,gold,'Metal',0,8,4);
   jewel(p.clone().add(V(0,.022,0)),.013,.029,teal)
  }
  const heart=V(.096,.429,-.522);
  thread([left,V(-.099,.616,-.514),V(.132,.514,-.514),V(.331,.519,-.497),right],26,V(0,0,-1));
  thread([left,V(-.125,.526,-.47),heart,V(.365,.446,-.484),right],25,V(0,0,-1));
  star(heart,.131,teal);
  strand(heart,V(.096,.253,-.526),5);
  jewel(V(.096,.242,-.53),.021,.046,sky);
  // Double-sided settings and cut gemstones spaced along the rounded outer rim.
  for(let i=1;i<16;i++){
   const p=moon(i/16,.75,-.005);
   if(i%2){
    jewel(p,.011,.018,sun)
   }else{
    oval(p,.027,.036,.014,gold,'Metal',.33,8,4);
    jewel(p.clone().add(V(0,0,-.015)),.019,.027,teal);
   }
  }
  for(let j=0;j<3;j++){
   const p=moon(.445+j*.084,.96,-.021),q=p.clone().add(V(0,j===1?-.111:-.082,-.004));
   strand(p,q,3);
   oval(q,.014,.014,.014,gold,'Metal',0,8,4);
   jewel(q.clone().add(V(0,-.038,0)),.017,.034,j===1?teal:violet)
  }
  // Tethers run from the harness to the crescent behind the scarf.
  for(let s of [-1,1]){
   tube([V(.079*s,.292,-.153),V(.175*s,.246,-.251),moon(.512+s*.117,.38)],.007,gold,'Metal',10,5)
  }
 };
})();
