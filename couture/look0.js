// 鳳闕丹霞 — paired gilt wings, laminated phoenix train and suspended water sleeves.
window.Looks[0]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const carmine=rgb('c1122c'),blood=rgb('791126'),shadow=rgb('440e24'),cinnabar=rgb('ee3524'),flame=rgb('ff8451'),
       copper=rgb('cb6829'),gold=rgb('ffbc52'),dew=rgb('ffdf8b'),rice=rgb('ffefd4'),jade=rgb('28d4b5'),ruby=rgb('fb1243');
 const tri=x=>Math.abs((x+20)%2-1);
 pose({spread:.255,forward:.265,swing:.258,stride:.242});
 // Bell gown, with one uninterrupted embroidered front across the gores.
 function bell(a,t,d=0){
   const rear=.5-.5*cos(a),f=sin(16*a+.7*t+.37*sin(3*a));
   const r=.133+.202*t**1.62+(.002+.013*t**1.5)*f+d;
   return V(r*sin(a),.177-t*(.407+.036*rear+.006*sin(a*8+t)),r*.85*cos(a)-(.026+.128*rear**2)*t*t);
 }
 grid('Print',72,8,(u,t)=>{
   let a=(u-.5)*tau;
   const dye=1-.108*(1-cos(16*a+.65*t))-.058*t;
   return [bell(a,t),[dye,dye,dye],tri(.5+(u-.5)*4),1-t,.165*t*t]
 });
 for(let [k,w,c] of [[.999,.018,gold],[.974,.007,dew]])grid('Metal',72,1,(u,v)=>[bell((u-.5)*tau,k+w*v,.0026),c,u,v,.17]);
 grid('Silk',60,2,(u,v)=>{
   let a=(u-.5)*tau;return [bell(a,.963+v*(.071+.012*cos(12*a)),-.01),mix(shadow,carmine,v),u,v,.17]
 });
 // Back train. Each plume is curved twice, cupped along its shaft, and outlined
 // with two tapered inlays. Shorter upper plumes overlap rather than radiate flat.
 for(const s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  for(let j=0;j<5;j++){
   const q=j/4;
   function plume(u,t,d=0){
    let h=2*u-1;
    const f=sin(PI*t)**.91,w=.028*(1-t)+(.063+.019*q)*f;
    const ar=.51*q+.37*t*q;
    const x=(.018+.124*q)*(1-t)+(.056+.327*q)*t+.031*sin(t*PI*1.5)*q + h*w*cos(ar);
    const z=(-.163+.065*q)*(1-t)+(-.626+.438*q**1.55)*t-.071*f+h*w*sin(ar);
    const y=.159-(.432-.08*q*q)*sin(t*1.56)+(.039+.045*q)*t**5+.008*q +
            .016*f*(1-Math.abs(h))+.009*h*h*f;
    return P(x,y+d,z-d*.87-.014*f*(1-Math.abs(h)))
   }
   const w=t=>.05*t+.29*t*t;
   grid('Silk',6,13,(u,t)=>[plume(u,t),mix((j&1)?blood:shadow,(j&1)?cinnabar:carmine,Math.min(1,t+.32*Math.abs(2*u-1))),u,t,w(t)]);
   for(const b of [0,.943])grid('Metal',1,13,(u,t)=>[plume(b+.057*u,t,.0018),mix(copper,dew,t),u,t,w(t)]);
   grid('Metal',1,9,(u,v)=>{
     const t=.08+.91*v;return [plume(.478+.044*u,t,.0034),gold,u,t,w(t)]
   });
   // Enamel eyes at feather ends, shaped like a single flame.
   for(let k=0;k<2;k++)grid(k?'Jewel':'Metal',4,5,(u,v)=>{
    const t=.83+(.5-v)*(k?.151:.241),a=.5+(u-.5)*(k?.47:.78)*sin(PI*v)**.70;
    return [plume(a,t,k?.009:.006),k?mix(blood,flame,v):mix(copper,dew,v),u,v,w(t)]
   })
  }
  // Split outer robe and its rolled gold facings.
  function gore(u,t,d=0){
   let a=s*(.19+.69*t+(PI-.20-.69*t)*u),v=t*(.91-.286*cos(PI*u)-.113*u);
   const f=.01+.025*v+.022*v*sin(u*17+.35*t)+d;
   const p=bell(a,v,f);p.y+=.024+.052*u*t;
   return p
  }
  grid('Silk',26,6,(u,t)=>[gore(u,t),mix(blood,cinnabar,.1+.8*t**.6),u,t,.23*t*t]);
  grid('Print',4,9,(u,t)=>[gore(.105*u,t,.0023),white,.14+.45*t,.23*u,.23*t*t]);
  grid('Metal',1,11,(u,t)=>[gore(.013*u,t,.004),dew,u,t,.23*t*t]);
  grid('Metal',26,1,(u,v)=>[gore(u,.975+.025*v,.004),gold,u,v,.23]);
  // Split quills, with the same motion as the embroidered outer panel.
  for(let i=0;i<6;i++)grid('Metal',2,8,(u,v)=>{
   const t=.23+.071*i+.32*v, a=.115+(.225-.014*i)*v+.064*sin(v*PI)+.031*(u-.5)*sin(v*PI)**.8;
   return [gore(a,t,.004),mix(copper,dew,v),u,v,.23*t*t]
  });
  // Veiled streamers floating behind the upper feather row.
  const tail=new T.CatmullRomCurve3([P(.095,.175,-.111),P(.207,.059,-.216),P(.282,-.051,-.312),P(.318,-.14,-.385),P(.336,-.117,-.404)]);
  function twist(u,t){
   let p=tail.getPoint(t),r=(u-.5)*(.043+.045*sin(t*PI));
   p.x+=s*r*cos(t*4.3);p.y+=r*sin(t*4.3);p.z+=r*cos(4*t+.45);return p
  }
  grid('Mist',4,13,(u,t)=>[twist(u,t),mix(ruby,flame,t),u,t,.7*t]);
  grid('Metal',1,13,(u,t)=>[twist(.05*u,t),gold,u,t,.7*t]);
 }
 // Crossover court jacket with a pale inner collar.
 body(blood,'Silk',.139,.161,.121);
 for(const s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  const edge=new T.CatmullRomCurve3([P(.081,.409,.084),P(.085,.35,.131),P(.057,.316,.159),P(-.016,.259,.16),P(-.097,.208,.124)]);
  function fold(u,t,off){
   let p=edge.getPoint(t),N=V(p.x,0,p.z).normalize(),l=N.clone().cross(edge.getTangent(t)).normalize();
   return p.addScaledVector(l,(u-.5)*(.043+.036*t)).addScaledVector(N,off+(s===1?.012:0));
  }
  grid('Silk',4,12,(u,v)=>[fold(u,v,0),mix(carmine,cinnabar,sin(u*PI))]);
  for(let [b,width,col] of [[0,.11,gold],[.72,.17,rice],[.9,.1,gold]])grid('Metal',1,12,(u,v)=>[fold(b+width*u,v,.002),col]);
 }
 // Layered cloud collar spanning the sleeve caps. Gilded retrices sit on top.
 function mantle(a,t,d=0){
  const side=sin(a)**2,f=(.5+.5*cos(10*a)), r=.091+.116*t+.012*f*t+d;
  const x=sin(a)*(r+.066*side*t);
  const y=.423-t*(.097+.052*(1-side))-.033*f*t*t+.013*sin(PI*t)+d;
  return V(x,y,cos(a)*(r-.013*side+.011*sin(PI*t)))
 }
 grid('Velvet',60,5,(u,t)=>[mantle(tau*u,t),mix(blood,carmine,1-t)]);
 grid('Metal',60,2,(u,t)=>[mantle(tau*u,.81+.205*t,.003),mix(copper,dew,t)]);
 for(let i=0;i<10;i++){
  const a=tau*i/10;
  grid('Metal',4,6,(u,t)=>[mantle(a+(u-.5)*.518*sin(PI*t)**.77,.06+.85*t,.006+.005*sin(u*PI)),mix(gold,dew,u)]);
  grid('Silk',2,5,(u,t)=>[mantle(a+(u-.5)*.255*sin(PI*t)**.72,.155+.64*t,.014),cinnabar]);
  grid('Metal',2,4,(u,t)=>[mantle(a+(u-.5)*.09*sin(PI*t)**.65,.26+.49*t,.017),gold]);
  const p=mantle(a,1,.005);p.y-=.009;jewel(p,.008,.015,i%5?dew:jade)
 }
 // Curved girdle and gold phoenix aigrette, repeated on the back.
 function belt(a,t,d=0){
   let r=.162-.008*sin(t*PI)+d;
   return V(sin(a)*r,.137+.081*t-.013*cos(2*a),.973*r*cos(a))
 }
 grid('Velvet',36,4,(u,v)=>[belt(tau*u,v),mix(shadow,blood,v)]);
 for(let k of [0,.46,.91])grid('Metal',36,1,(u,v)=>[belt(tau*u,k+.09*v,.002),gold]);
 for(let b of [-1,1]){
  // Feathered clasp: sculpted filigree wings, inlaid cabochon and silk drop.
  for(let s of [-1,1]){
   const P=(x,y,z)=>V(s*x,y,b*z);
   for(let j=0;j<4;j++){
    function vane(u,t,h=0){
     const d=(u-.5)*(.032-.003*j)*sin(PI*t)**.69;
     const x=.013+.122*t-.015*j*t+.004*j;
     return P(x,.165+(.091-.039*j)*t*t+.018*sin(PI*t)+d,.181-.049*t*t+.004*j+.009*sin(PI*u)*sin(PI*t)+h)
    }
    grid('Metal',4,6,(u,v)=>[vane(u,v),mix(copper,dew,u)]);
    grid('Jewel',2,5,(u,v)=>[vane(.297+.406*u,v,.002),j===2?flame:gold]);
   }
   thread([P(.023,.132,.182),P(.064,.089,.181),P(.115,.078,.145),P(.162,.128,.06)],8,V(s*.65,0,b));
   jewel(P(.116,.066,.145),.009,.018,jade);
  }
  oval(V(0,.17,b*.19),.044,.053,.018,gold,'Metal',0,10,4);
  oval(V(0,.17,b*.201),.029,.04,.018,jade,'Gem',0,10,5);
  const P=(y,z)=>V(0,y,b*z);
  band([P(.132,.194),P(.092,.204),P(.048,.211)],.004,gold,6,'Metal');
  jewel(P(.052,.211),.013,.026,ruby);
 }
 for(const s of [-1,1]){
  joint(av.arms[s>0?1:0],'流霞水袖');
  // Fitted ivory sleeve inside a slashed, trumpet-shaped ceremonial sleeve.
  limb([[-.228,.054,.054,0,.018],[-.219,.060,.060,0,.014],[-.202,.059,.059,0,.006],[-.13,.052],[-.052,.061],[.006,.047]],rice,'Silk',12);
  limb([[-.224,.061,.061,0,.017],[-.208,.062,.062,0,.008]],gold,'Metal',14);
  function sleeve(a,t,d=0){
   const rear=.5-.5*cos(a),rib=sin(a*7+.7*t);
   const r=.065+.063*t*t+.014*sin(PI*t)+.0045*rib*t-.037*(1-t)**7+d;
   return V(s*(r*sin(a)+.016*t-.014*(1-t)**5),
     .033-.229*t-rear**1.35*.319*t*t+.004*t*t*rib,
     (r+.03*t)*cos(a)-.071*t*t)
  }
  grid('Print',32,8,(u,t)=>[sleeve(u*tau,t),white,tri(.5+2*u),1-t,.255*t*t]);
  for(const k of [.924,.982])grid('Metal',32,1,(u,v)=>[sleeve(u*tau,k+.019*v,.003),k<.95?gold:dew,u,v,.25]);
  grid('Silk',28,4,(u,t)=>{
   const a=u*tau,v=.11+.51*t+.056*t*cos(5*a);
   return [sleeve(a,v,.009+t*.021),mix(cinnabar,blood,t),u,t,.13*t*t]
  });
  grid('Metal',28,1,(u,t)=>[sleeve(u*tau,.602+.018*t+.056*cos(5*u*tau),.03),gold,u,t,.13]);
  grid('Mist',26,4,(u,t)=>[sleeve(u*tau,.365+.382*t+.04*sin(tau*5*u)*t,.021+.029*t),mix(ruby,flame,t),u,t,.29*t*t]);
  joint(av.legs[s>0?1:0],'繡履');
  boot(carmine,blood,gold,-.206);
  jewel(V(0,-.255,.107),.018,.012,dew);
 }
};
