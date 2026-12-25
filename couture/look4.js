// 青瓷聽雨 — bias-cut porcelain silk, a gathered bud sleeve and a folded rain fan.
window.Looks[4]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const ink=rgb('142960'),blue=rgb('1549a1'),corn=rgb('538cd2'),sky=rgb('8bd5fd'),shell=rgb('eaf7ff'),paper=rgb('fcf7ec'),
       celadon=rgb('8cdece'),silver=rgb('b2d9f1'),gilt=rgb('eec67d'),jade=rgb('5acdbf');
 const tri=u=>Math.abs((u+20)%2-1);
 pose({spread:.148,forward:.176,swing:.319,stride:.258});
 // One continuous meridian from the standing collar through the nipped waist,
 // curved hip, double walking slit and undulating fishtail flare.
 const seam=new T.CatmullRomCurve3([[.102,.422,.099],[.131,.379,.117],[.166,.329,.142],[.166,.28,.148],
   [.145,.209,.127],[.135,.169,.12],[.154,.11,.135],[.171,.037,.15],[.174,-.036,.145],[.197,-.112,.165],[.228,-.181,.185]].map(p=>V(...p)));
 function robe(a,t,d=0){
  const p=seam.getPoint(t),l=Math.max(0,(t-.67)/.33)**1.35,f=(1-cos(a))*.5;
  const groove=.011*sin(13*a+t)*l;
  return V((p.x+d+groove)*sin(a), p.y+l*(.011*sin(a*5)+.085*sin(a)**12-.048*f+.018*sin(a*2)),
    (p.z+d+groove)*cos(a)-.077*l*f*f);
 }
 const flex=t=>.132*Math.max(0,(t-.65)/.35)**1.5;
 grid('Print',64,15,(u,t)=>[robe((u-.5)*tau,t),white,tri(.5+(u-.5)*2),1-t**1.96,flex(t)]);
 // Dark blue underskirt reveals its waterfall pleats through both side slits.
 function slip(a,t,d=0){
   const r=.156+.047*t*t+.007*cos(a*22)*t+d;
   return V(r*sin(a),.041-(.224+.039*(1-cos(a))*.5)*t+.01*cos(7*a)*t,.84*r*cos(a)-.034*t*t);
 }
 grid('Silk',64,4,(u,t)=>[slip(tau*u,t),mix(ink,blue,.56+.35*cos(tau*u*22)),u,t,.12*t*t]);
 grid('Metal',64,1,(u,v)=>[slip(u*tau,.985+.016*v,.002),silver,u,v,.12]);
 for(const [a,b,c,k] of [[.951,.049,blue,'Silk'],[.948,.008,silver,'Metal'],[.987,.009,paper,'Jewel']]){
   grid(k,64,1,(u,v)=>[robe((u-.5)*tau,a+b*v,k==='Silk'?.003:.005),c,u,v,flex(a+b*v)])
 }
 // Mandarin collar, asymmetric placket and hand-braided double frog closures.
 limb([[.365,.127,.12],[.389,.121,.113],[.433,.114,.111]],ink,'Silk',28);
 limb([[.415,.119,.114],[.422,.117,.113]],gilt,'Metal',28);
 const xy=t=>.025+1.984*(1-cos(t*PI*.5))-.45*t*t;
 function placket(t,k=0,d=.004){return robe(xy(t)+k,.038+.462*t,d)}
 grid('Velvet',3,20,(u,t)=>[placket((1-t),-.119+.238*u),blue]);
 for(let s of [-1,1])grid('Metal',1,20,(u,t)=>[placket(t,s*(.108+.027*u),.007),gilt]);
 for(let i=0;i<3;i++){
  const t=.143+.26*i, p=placket(t,0,.012),a=xy(t), N=V(sin(a),0,cos(a));
  const dz=placket(t+.011).sub(placket(t-.011)).normalize(), side=N.clone().cross(dz).normalize();
  const P=(x,y,h)=>p.clone().addScaledVector(side,x).addScaledVector(dz,y).addScaledVector(N,h);
  for(let s of [-1,1]){
   const loop=[[.001,0],[.022,-.006],[.043,-.01],[.053,.002],[.039,.011],[.019,.007],[.001,0]];
   tube(loop.map(([x,y])=>P(x*s,y,.002-x*x*2)),.0043,ink,'Silk',11,4);
   tube([P(.025*s,0,.005),P(.052*s,0,.002),P(.063*s,-.001,0)],.0025,gilt,'Metal',4,4)
  }
  oval(P(0,0,.006),.012,.012,.012,gilt,'Metal',0,7,4);
  oval(P(0,0,.014),.009,.009,.009,jade,'Gem',0,7,4)
 }
 // Narrow fitted sash ending under a camellia corsage.
 function sash(a,v,d=0){
   let r=.146+.006*(2*v-1)**2+d;return V(r*sin(a),.147+.048*v-.021*sin(a),.899*r*cos(a))
 }
 grid('Silk',38,3,(u,v)=>[sash(u*tau,v),mix(ink,blue,v)]);
 for(let k of [0,.87])grid('Metal',38,1,(u,v)=>[sash(tau*u,k+.127*v,.0026),gilt]);
 grid('Jewel',38,1,(u,v)=>[sash(tau*u,.41+.18*v,.003),celadon]);
 // Scalloped ceramic petals curve around a gold cradle.
 function flower(p,r,az,base){
  const U=V(cos(az),0,-sin(az)),N=V(sin(az),0,cos(az)),W=V(0,1,0);
  for(let i=0;i<10;i++){
   let k=i<5?0:1,theta=(i+k*.5)*tau/5;
   const x=U.clone().multiplyScalar(cos(theta)).addScaledVector(W,sin(theta)),y=U.clone().multiplyScalar(-sin(theta)).addScaledVector(W,cos(theta));
   grid('Jewel',4,5,(u,t)=>{
    const v=(u-.5)*2,L=r*t*(1-.39*k)*(1-.11*v*v),h=r*.5*v*sin(t*PI*.86)**.58*(1-.32*k);
    let pos=p.clone().addScaledVector(x,L).addScaledVector(y,h).addScaledVector(N,r*(.125+.23*k+.21*t+.11*v*v+.15*sin(PI*t)));
    return [pos,mix(base,paper,.29+.71*t),u,t]
   })
  }
  oval(p.clone().addScaledVector(N,.79*r),.168*r,.165*r,.15*r,gilt,'Metal',0,8,4)
 }
 flower(V(.112,.146,.108),.056,.736,blue);
 for(const s of [-1,1]){
   const P=(x,y,z)=>V(x,y,z);
   const p=[P(.104,.135,.132),P(.1+.031*s,.072,.137),P(.095+.034*s,.015-.016*s,.151-.024*s)];
   tube(p,.0025,gilt,'Metal',7,4);
   jewel(p[2],.009,.018,jade)
 }
 for(const s of [-1,1]){
   // Three layers: narrow cap, gathered porcelain puff and sheer petal tips.
   joint(av.arms[s>0?1:0],'玉蘭袖');
   function puff(a,t,d=0){
    const r=.032+.068*sin(PI*t)**.72+.021*t+.005*sin(a*8+.4*t)*t+d;
    return V(s*(r*sin(a)-.019*(1-t)**3),.052-.175*t-.012*t*sin(a),r*cos(a));
   }
   grid('Print',32,8,(u,v)=>[puff(tau*u,v),white,tri(.5+u*2),1-v]);
   grid('Mist',32,5,(u,v)=>[puff(u*tau,.1+.62*v+.07*v*cos(u*tau*8),.005+.015*v),mix(shell,sky,v),u,v,.04*v]);
   grid('Jewel',32,1,(u,v)=>[puff(u*tau,.717+.07*cos(u*tau*8)+.013*v,.022),paper]);
   limb([[-.193,.052,.052,0,.003],[-.125,.056],[-.111,.064]],shell,'Silk',16);
   limb([[-.138,.059],[-.126,.061],[-.109,.071]],blue,'Silk',18);
   limb([[-.133,.061],[-.127,.063]],gilt,'Metal',18);
   limb([[-.233,.050,.050,0,.018],[-.228,.056,.056,0,.015],[-.214,.056,.056,0,.008],[-.209,.05,.05,0,.007]],celadon,'Jewel',16);
   jewel(V(s*.024,-.222,.065),.011,.011,gilt);
   joint(av.legs[s>0?1:0],'如意履');
   boot(ink,shell,gilt,-.231);
   limb([[-.21,.053],[-.198,.054]],blue,'Silk',16);
   oval(V(0,-.247,.088),.02,.014,.012,gilt,'Metal',0,8,4);
   jewel(V(0,-.246,.098),.011,.012,sky)
 }
};
