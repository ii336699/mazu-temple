// 金星航路 • star captain's uniform. A single shoulder bears the chart of the evening sky.
window.Looks[3]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,limb,boot,tube,oval,pose}){
 const ink=rgb('0f1938'),navy=rgb('192956'),night=rgb('0d142b'),sky=rgb('2873b0'),lapis=rgb('3455ae'),gold=rgb('f3b648'),brass=rgb('ab632e'),light=rgb('ffe99a'),ice=rgb('fffbeb'),ash=rgb('c5c8e4'),black=rgb('15132b'),blue=rgb('49d8ff');
 pose({spread:.203,forward:.151,swing:.32,stride:.39});
 // Recessed eight-pointed compass clasp with a luminous jewel and a raised bezel.
 function compass(p,r,backFrame){
   const [X,Y,Z]=backFrame||[V(1,0,0),V(0,1,0),V(0,0,1)];
   const pin=(a,w,k)=>p.clone().addScaledVector(X,sin(a)*w*r).addScaledVector(Y,cos(a)*w*r).addScaledVector(Z,k*r);
   grid('Metal',16,2,(u,t)=>[pin(tau*u,.72+.1*sin(t*PI),t*.22),t>.5?light:gold]);
   grid('Velvet',16,1,(u,t)=>[pin(tau*u,.74*t,.15),night]);
   for(let i=0;i<8;i++)grid('Metal',2,2,(u,v)=>{
    const a=i*PI/4;
    return [pin(a+(u-.5)*.77*(1-v),(.14+v*(i%2?.47:1.02))*(1-v*.11),.21+.21*(1-v)*(1-Math.abs(1-u*2))),u<.5?brass:light]
   });
   oval(pin(0,0,.46),r*.235,r*.235,r*.134,blue,'Gem',0,7,3)
 }
 // Tailored double-breasted tunic with a high waist and pointed lapels.
 function coat(a,t,b=0){
   const r=.173-.023*sin(PI*t*1.75)-.076*t**8+b,x=sin(a),z=cos(a);
   return V(x*(r+.051*x*x*pow(sin(PI*t),2)*t),.011+t*.418,z*(r*.85+.003))
 }
 grid('Velvet',38,11,(u,t)=>[coat(tau*u,t),mix(ink,navy,.24+.63*t)]);
 for(let side of [-1,1]){
   const P=(x,y,z)=>V(side*x,y,z);
   const tail=(u,t,b=0)=>{
      const a=side*(.41+.67*t+(PI-.414-.86*t)*u),r=.15+.063*t+.046*t*t+b;
      const h=.165-t*(.163+.261*pow(u,1.38))+.033*t*t*u**12;
      return V(r*sin(a),h,(r*.957)*cos(a)-.117*t*t*u)
   };
   grid('Silk',24,6,(u,v)=>[tail(u,v),mix(ink,navy,.6+.31*sin(u*PI*9)),u,v,.27*v*v]);
   grid('Metal',24,1,(u,v)=>[tail(u,.965+.035*v,.003),gold,u,v,.27]);
   for(let j of [0,1])grid('Metal',1,10,(u,v)=>[tail(.014*u+.985*j,v,.002),gold,u,v,.27*v*v]);
   const lap=(u,t)=>coat(side*(.16+.24*t+u*(.18+.15*t)),.26+.66*t+.035*u,.008+.009*u);
   grid('Silk',3,10,(u,t)=>[lap(u,t),mix(ink,lapis,u*.7+.15)]);
   for(let k of [0,.86])grid('Metal',1,10,(u,t)=>[lap(k+.135*u,t),k?light:gold]);
   for(let i=0;i<3;i++){
     const b=coat(.304*side,.34+i*.122,.024);
     oval(b,.011,.011,.006,gold,'Metal',0,7,3);jewel(b.clone().add(V(0,0,.005)),.0038,.004,light)
   }
   // White silk cravat with a folded tip.
   grid('Silk',4,5,(u,t)=>{
     const p=coat(side*(.007+u*(.21+.21*t)),.898-t*(.31-.075*u),.021+.005*cos(u*PI*2));
     return [p,mix(ash,ice,.5+.47*sin(u*PI)),u,t]
   })
 }
 // Belt, double piping and a diagonal order sash.
 limb([[.074,.168,.145],[.098,.169,.146],[.128,.162,.14]],night,'Velvet',30);
 for(let k of [.077,.121])limb([[k,.17,.149],[k+.006,.169,.148]],gold,'Metal',30);
 const sash=(u,t,b=0)=>coat(-.99+1.87*t+(u-.5)*.35,.841-.587*t+(u-.5)*.14,.032+b);
 grid('Silk',3,16,(u,t)=>[sash(u,t),mix(lapis,sky,.65+.32*cos(u*PI))]);
 for(let k of [0,.89])grid('Metal',1,16,(u,t)=>[sash(k+.11*u,t,.002),gold]);
 const gem=coat(0,.803,.029);
 oval(gem.clone().add(V(0,0,-.012)),.033,.032,.023,navy,'Velvet',0,10,4);
 compass(gem,.044);
 compass(V(0,.102,.161),.036);
 thread([V(-.142,.344,.124),V(-.094,.307,.183),V(.004,.278,.196),V(.109,.303,.149),V(.159,.347,.099)],16);
 for(let i=0;i<2;i++)tube([V(.155,.117,.098),V(.167,.054,.103),V(.105,.012,.155),V(.047,.06-i*.027,.168),V(.011,.102,.165)],.0022,i?light:gold,'Metal',14,4);
 compass(V(.137,.045,.149),.027);
 for(let s of [-1,1]){
   joint(av.arms[s===1?1:0],'Captain sleeve');
   limb([[-.237,.05,.046,0,.029],[-.21,.054,.054,0,.016],[-.174,.057,.057,0,.006],[-.131,.061,.061,0,.004],[-.084,.063,.063,0,.002],[-.018,.072],[.023,.057],[.037,.017]],(v)=>mix(ink,navy,v),'Velvet',16);
   const cuff=(y,r)=>[y,r,r,0,-.42*y-.069];
   limb([cuff(-.233,.063),cuff(-.218,.062),cuff(-.176,.062)],lapis,'Silk',16);
   for(let y of [-.225,-.203,-.183])limb([cuff(y,.066),cuff(y+.008,.066)],gold,'Metal',16);
   for(let k of [0,1]){
    grid('Metal',16,1,(u,t)=>{
      const a=tau*u;
      return [V(.064*sin(a),-.151+.025*k+.018*cos(a*2)+.008*t,.064*cos(a)+.005-.002*k-.001*cos(2*a)),gold]
    });
   }
   limb([[-.25,.056,.056,0,.025],[-.231,.057,.057,0,.022]],ice,'Silk',14);
   // Enamel epaulette, roped edge and individually tapered bullion tassels.
   oval(V(s*.012,.002,0),.1,.033,.094,navy,'Velvet',-s*.114,16,5);
   for(let k of [0,1]){
    grid('Metal',20,2,(u,t)=>{
      const a=tau*u,r=.087+.009*k+.005*sin(t*PI);
      return [V(s*(.013+r*sin(a)),.014-.02*k+.013*t-.011*sin(a),r*.947*cos(a)),mix(brass,light,t)]
    })
   }
   for(let i=0;i<14;i++){
    const a=-.53+i*.317;
    grid('Metal',5,3,(u,t)=>{
      const w=.095+.017*t,r=(.007+.005*t)*(.64+.38*sin(PI*t)),x=w*sin(a)+.01+r*cos(u*tau),z=.944*w*cos(a)+r*sin(u*tau);
      return [V(s*x,.01-.012*sin(a)-t*(.061+.025*sin(a)),z),mix(i%2?brass:gold,light,sin(PI*t)),u,t,.076*t]
    });
   }
   compass(V(.022*s,-.002,.103),.027);
   joint(av.legs[s===1?1:0],'Admiral boots');
   boot(night,ice,black,-.118);
   limb([[-.115,.06,.058],[-.095,.068,.065],[-.03,.081,.072],[.014,.079,.079],[.052,.064,.071]],(v,a)=>mix(ash,ice,.79+.19*cos(6*a)),'Silk',16);
   grid('Metal',1,4,(u,v)=>[V((.072+.012*sin(PI*v))*s,-.095+.124*v,.014*(u-.5)),gold]);
   limb([[-.154,.066],[-.105,.074],[-.095,.071]],navy,'Velvet',16);
   for(let y of [-.109,-.147,-.227]){const r=y>-.12?.075:y>-.2?.068:.061;limb([[y,r],[y+.009,r]],gold,'Metal',16)}
   oval(V(.019*s,-.133,.068),.011,.015,.005,gold,'Metal',.7*s,7,3)
 }
};
