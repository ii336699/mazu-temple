// 金星航路 • The admiral's crown and independent celestial mantle.
window.Hats[3]=function({V,PI,tau,sin,cos,pow,rgb,mix,grid,jewel,thread,tube,oval}){
 const blue=rgb('192b65'),night=rgb('0a1434'),dusk=rgb('4265a9'),gold=rgb('e8a440'),sun=rgb('fff0a0'),azure=rgb('3bccff'),ice=rgb('fefaff'),ash=rgb('90bceb');
 // Stiffened cap under openwork peaks. The rim sits low over the front locks.
 function hat(a,t,b=0){
   const h=.256+.232*t-.024*cos(a)*(1-t),r=.287-.021*sin(PI*t)-.287*t**5+b;
   return V(r*sin(a),h,(r+.028*(1-t))*cos(a)-.004)
 }
 grid('Velvet',48,9,(u,t)=>[hat(tau*u,t),mix(night,dusk,.23+.26*cos(u*tau*8)+.23*t)]);
 function peak(a,t,o=0){
   const p=.34+.66*pow(.5+.5*cos(8*a),2.5),r=.29+.022*t+.036*t*t*p+o;
   return V(r*sin(a),.251-.023*cos(a)+t*(.056+.134*p),(.027+r)*cos(a)-.004)
 }
 grid('Silk',96,3,(u,t)=>[peak(tau*u,t),mix(night,blue,.5+.28*t+.21*cos(u*tau*8))]);
 for(const [t,w] of [[0,.021],[.039,.008]]){
   grid('Metal',64,3,(u,v)=>{const p=peak(tau*u,0,.002+.008*sin(v*PI));p.y+=t+w*v;return [p,mix(gold,sun,v)]})
 }
 grid('Metal',96,2,(u,t)=>[peak(u*tau,.91+.09*t,.004+.004*sin(t*PI)),mix(gold,sun,t)]);
 for(let i=0;i<8;i++){
   const a=i*tau/8;
   // Tapered gold lancets, faceted blue cabochons and turned gold finials.
   grid('Metal',6,4,(u,t)=>[peak(a+(u-.5)*.304*(.52+.48*cos(t*tau)),.21+.79*t,.006+.015*sin(u*PI)),mix(gold,sun,.5+.5*cos(u*PI))]);
   const tip=peak(a,1,.001);
   oval(tip,.019,.02,.019,sun,'Metal',0,7,4);
   if(i>0){
     const p=peak(a,.46,.014);
     jewel(p,.024,.039,azure);
   }
   const pts=[0,.25,.5,.75,1].map(t=>peak(a+PI*t/4,.36-.098*sin(PI*t),.016));
   thread(pts,9,V(sin(a+.39),0,cos(a+.39)));
 }
 const p=peak(0,.51,.018);
 oval(p.clone().add(V(0,0,-.026)),.069,.069,.031,gold,"Metal",0,16,4);
 oval(p,.076,.076,.022,gold,'Metal',0,24,4);
 oval(p.clone().add(V(0,0,.016)),.067,.067,.018,night,'Velvet',0,24,4);
 for(let i=0;i<8;i++)grid('Metal',2,3,(u,t)=>{
   const a=i*tau/8+(u-.5)*.82*(1-t),r=.012+t*(i%2?.049:.081);
   return [p.clone().add(V(sin(a)*r,cos(a)*r,.043+.022*sin(u*PI)*(1-t))),u<.5?gold:sun]
 });
 oval(p.clone().add(V(0,0,.066)),.023,.027,.017,azure,'Gem',0,9,4);
 // A fan of three enamel quills sweeps backward from a single jewel at the temple.
 for(let k=0;k<3;k++){
   const feather=(t,v)=>{
     const f=.4*k, b=(v-.5)*(.079+.013*k)*pow(Math.max(0,sin(PI*t)),.62)*(1-.30*(Math.round(t*20)%5===3));
     return V(-.255-(.163+.045*k)*t+.032*t*t+b*(.91-f),.302+.138*t+(.094-.094*k)*sin(t*PI*.63)+b*(.43+f*.58),.217-.317*t-.07*t*k+.043*sin(t*PI)+.014*sin(PI*v)+b*.35)
   };
   grid('Silk',4,20,(u,t)=>[feather(t,u),mix(k===2?dusk:ash,ice,.23+.62*sin(u*PI)+.09*cos(PI*19*t)),u,t,.22*t*t]);
   grid('Metal',1,12,(u,t)=>[feather(t,.461+.078*u).add(V(0,0,.003)),sun,u,t,.22*t*t])
 }
 const brooch=V(-.301,.302,.217);
 oval(brooch,.048,.046,.034,gold,'Metal',0,10,5);jewel(brooch.add(V(-.007,0,.025)),.029,.035,azure)
};
window.Backs[3]=function({V,PI,tau,sin,cos,pow,rgb,mix,grid,jewel,thread,tube,oval}){
 const blue=rgb('253e87'),ink=rgb('121d42'),gold=rgb('eeae3f'),light=rgb('ffeea0'),star=rgb('43dcfe');
 // The yoke starts inside both shoulder seams and wraps the rear quarter of the neck.
 // Unfan into a broad rectangular chart to keep the compass circular on the hanging cloth.
 function panel(u,t,b=0){
   const a=-1.64+2.78*u,k=1-(1-t)**5,f=sin(PI*u);
   const side=.014*t*t*sin(u*PI*3-.3),fold=.021*sin(u*PI*10+.5*t)*sin(PI*t);
   const x=(1-k)*(.192*sin(a)-.03)+k*((.454+.203*t)*u-.327-.145*t)+side;
   const z=-.048-.11*cos(a)-k*(.091+.078*cos(a))-.113*t*t+.086*k*(.5-u)+fold-b;
   const y=.398-.04*f-.013*u-t*(.483+.065*f+.046*u)+.012*sin(u*PI*5)*t*t;
   return V(x,y,z)
 }
 const drift=t=>.39*t*t;
 grid('Print',48,22,(u,t)=>{
   const k=.945+.084*cos(u*PI*10+.5*t)*sin(PI*t);
   return [panel(u,t),[k,k,k],1-u,1-t,drift(t)]
 });
 // Bias edging is sewn on both sides of the cloth, with its inner row in satin blue.
 for(let q of [-1,1]){
   for(let j of [0,1]){
     const a=j?.981:0;
     grid('Metal',2,22,(u,t)=>[panel(a+.019*u,t,.004*q),mix(gold,light,sin(u*PI)),u,t,drift(t)]);
     grid('Silk',1,22,(u,t)=>[panel((j?.970:.019)+.011*u,t,.003*q),blue,u,t,drift(t)])
   }
   for(let a of [0,.983])grid('Metal',48,1,(u,t)=>[panel(u,a+.017*t,.004*q),a?gold:light,u,t,drift(a+.017*t)]);
 }
 // Velvet shoulder wrap curves inwards up to the neck, closing the mantle even when the arm swings.
 const yoke=(u,v,b=0)=>{
   const a=-1.64+2.78*u;
   const p=panel(u,.158*(.55+.45*sin(PI*u)),b+.009);
   const collar=V(.119*sin(a),.421,-.106*cos(a)-.015);
   p.lerp(collar,v);p.y+=.034*sin(PI*v);p.z-=.012*sin(PI*v);
   return p
 };
 grid('Velvet',32,8,(u,v)=>[yoke(u,v),mix(ink,blue,.44+.34*sin(v*PI))]);
 for(let v of [0,.13])grid('Metal',32,1,(u,t)=>[yoke(u,v+.052*t,.005),v?light:gold]);
 for(let side of [0,1])grid('Metal',1,10,(u,t)=>[yoke(.977*side+.023*u,t,.003),light]);
 for(let i=0;i<2;i++){
   const pts=[0,.25,.5,.75,1].map(k=>{const p=yoke(.088+.80*k,0,.029);p.y-=sin(PI*k)*(.034+.033*i);p.z-=.072*sin(PI*k);return p});
   thread(pts,24,V(0,0,-1))
 }
 // Turned collar clasps and a drop cut topaz at the centre of the chain.
 for(let u of [.086,.88]){
   const p=yoke(u,.09,.036);
   oval(p,.033,.032,.019,gold,'Metal',0,10,4);
   jewel(p.add(V(0,0,-.018)),.019,.021,star)
 }
 const p=yoke(.488,0,.029);p.y-=.069;p.z-=.073;
 jewel(p,.017,.033,star);
 for(let j=0;j<9;j++){
   const u=.008+.984*j/8,p=panel(u,1),r=j%2?.011:.016;
   grid('Metal',8,5,(u,t)=>{
     const w=(t<.3?.56:.94)*r*sin(PI*t);
     return [p.clone().add(V(w*cos(u*tau),-.056*t,w*sin(u*tau))),mix(gold,light,.55+.41*cos(6*PI*t)),u,t,drift(1)]
   });
 }
};
