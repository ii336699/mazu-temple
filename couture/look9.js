// 09 霜雪來信 • the winter post. A short knitted cape and windblown scarf.
window.Looks[9]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,limb,boot,tube,oval,pose}){
 const fir=rgb('126670'),pine=rgb('143949'),lake=rgb('3d9297'),mint=rgb('79c8c6'),oat=rgb('ddc9af'),milk=rgb('fff6e4'),frost=rgb('f8faff'),wine=rgb('951e3d'),berry=rgb('d32e42'),cherry=rgb('f36952'),leather=rgb('8b442e'),cocoa=rgb('502739'),caramel=rgb('bf7545'),dark=rgb('3f2630'),brass=rgb('e4a157'),gold=rgb('ffd080');
 pose({spread:.287,forward:.24,swing:.31,stride:.36});
 const wave=u=>1-Math.abs((u*4+.5)%2-1);
 // Tightly crimped shearling with a soft undercoat varying in pile.
 function shear(fn,n,k,w=0){
   grid('Velvet',n,5,(u,v)=>{
     const h=sin(u*tau*k+sin(13*u)+1.4*v),j=sin(u*tau*k*.47-v*3);
     const b=.014*sin(PI*v)+.004*h+.003*j;
     const p=fn(u,v,b);p.y+=.004*h+.002*j;
     return [p,mix(oat,milk,.27+.46*sin(v*PI)+.095*h+.09*j),u,v,w]
   })
 }
 function pom(center,r){
   grid('Velvet',14,8,(u,v)=>{
     const a=tau*u,k=1+.073*sin(5*a+v*11)*sin(PI*v)+.042*sin(21*v),b=r*k;
     return [center.clone().add(V(b*sin(a)*sin(PI*v),-b*cos(PI*v),b*cos(a)*sin(PI*v))),mix(oat,milk,.5+.45*v+.06*sin(a*5)),u,v]
   })
 }
 // Coat with a soft, flared lower hem. The two front panels overlap above the toggle loops.
 function coat(a,t,b=0){
   const x=sin(a),c=cos(a),r=.15+.067*pow(1-t,2)+.042*sin(PI*t*.73)**4-.048*t**7+.004*(1-t)*cos(12*a+t)+b;
   return V(x*r,-.087+.501*t-.016*(1-c)*(1-t),.886*r*c)
 }
 grid('Velvet',44,9,(u,v)=>[coat(tau*u,v),mix(fir,lake,.58+.23*cos(u*tau*9)+.11*v),u,v]);
 grid('Print',44,3,(u,v)=>[coat(tau*u,.034+.15*v,.004),white,wave(u),.05+.24*v]);
 grid('Silk',44,1,(u,v)=>[coat(tau*u,.185+.016*v,.004),mint]);
 shear((u,v,b)=>coat(tau*u,-.038+.084*v,.006+b),72,24);
 grid('Silk',3,9,(u,v)=>[coat((u-.5)*.22,.064+.79*v,.011),mix(fir,pine,u*.65)]);
 for(let s of [-1,1]){
  grid('Silk',1,9,(u,v)=>[coat(s*(.105+u*.026),.068+.78*v,.012),milk]);
  for(let k=0;k<3;k++){
    const v=.297+.162*k;
    const a=coat(s*.26,v,.013),b=coat(s*.083,v,.023);
    oval(a,.021,.013,.009,leather,'Silk',0,7,3);
    for(let t of [-1,1])band([a,b.clone().add(V(0,.008*t,.004)),b.clone().add(V(-.009*s,0,.008))],.004,milk,6,'Silk');
    if(s<0)oval(b.clone().add(V(0,0,.011)),.008,.023,.009,brass,'Metal',-.5,8,4)
  }
 }
 // Short frosted cape.
 const cape=(u,t,b=0)=>{
   const a=.31+.29*t+u*(tau-.62-.58*t),x=sin(a),c=cos(a),side=x*x,back=.5-.5*c;
   const f=.176*t-.066*t*t,r=.146+f+.082*t*side+.016*t*back+.006*sin(12*a)*t+b;
   return V(x*r,.401-t*(.179+.032*back-.004*side)+.008*t*cos(11*a)+.043*sin(PI*t)*side,r*.93*c)
 };
 grid('Print',56,7,(u,t)=>{
   const v=.99-.98*t,k=.98+.052*cos((u*2-1)*PI*13*t);
   return [cape(u,t),[k,k,k],wave(u),v,.11*t*t]
 });
 shear((u,v,b)=>cape(u,.871+.19*v,b+.005),72,24,.11);
 for(let a of [0,.985])grid('Silk',1,9,(u,t)=>[cape(a+.015*u,t,.003),mint,u,t,.11*t*t]);
 // Thick scarf, wrapped twice. A loose end turns out into the breeze, with woven bands and knotted fringe.
 for(let k=0;k<2;k++){
   grid('Velvet',36,6,(u,t)=>{
     const a=tau*u,r=.193-.016*k+.021*sin(PI*t)+.004*cos(a*4+t*2);
     return [V(r*sin(a),.317+.048*k+.065*t+.018*sin(a*2+k*2.9),.956*r*cos(a)),mix(wine,berry,.28+.68*sin(PI*t)),u,t]
   })
 }
 function scarf(u,t,b=0){
   const x=-.117-.301*t-.056*sin(t*PI*.91),k=.044*sin(PI*t),l=(u-.5)*.114;
   return V(x+l*(.74*sin(1.9*t)+.32*t),.381-.237*t-.057*sin(t*PI*1.6)+l*cos(4.8*t)*(.67+.33*t),-.127-.178*t-k+.013*sin(2*PI*u+t*4)+b)
 }
 grid('Velvet',5,22,(u,t)=>[scarf(u,t),mix(wine,berry,.67+.3*sin(u*PI)),u,t,.67*t*t]);
 for(let k of [.802,.883,.936])for(let b of [-.002,.002])grid('Silk',5,1,(u,t)=>[scarf(u,k+.028*t,b),k>.89?cherry:milk,u,t,.67*k*k]);
 for(let i=0;i<10;i++)grid('Silk',1,4,(u,t)=>{
   const p=scarf((i+u*.73)/10,1);p.x-=.012*t;p.y-=t*(.036+.011*cos(i));p.z+=.014*sin(i+t)*t;
   return [p,i%4?berry:cherry,u,t,.67]
 });
 for(let s of [-1,1]){
   const p=V(s*.039,.346,.194),q=V(s*.074,s<0?.219:.263,.237);
   tube([p,V(.038*s,.315,.213),V(.057*s,.278,.224),q],.005,s>0?berry:wine,'Silk',8,5);pom(q,.034);
   joint(av.arms[s===1?1:0],'Mail sleeve');
   limb([[-.225,.052,.056,0,.024],[-.185,.063,.066,0,.018],[-.137,.076],[-.11,.072],[-.086,.068],[-.064,.059],[-.042,.037],[-.033,.003]],(t,a)=>mix(fir,lake,.59+.18*sin(5*a+4*t)),'Velvet',18);
   shear((u,t,b)=>V((.068+b)*sin(u*tau),-.248+.069*t,.022+(.07+b)*cos(u*tau)),32,10);
   limb([[-.181,.071,.074,0,.016],[-.17,.072,.075,0,.014]],mint,'Silk',16);
   joint(av.legs[s===1?1:0],'Snow boots');
   boot(leather,pine,cocoa,-.131);
   limb([[-.22,.063],[-.196,.064],[-.114,.07]],caramel,'Velvet',16);
   shear((u,t,b)=>V((.068+b)*sin(tau*u),-.153+.049*t,(.066+b)*cos(tau*u)),32,11);
   for(let k=0;k<2;k++)limb([[-.211+k*.038,.069],[-.196+k*.038,.07]],leather,'Silk',16);
   for(let k=0;k<2;k++)for(let h of [-1,1])band([V(h*.029,-.177-k*.031,.063),V(0,-.195-k*.031,.078),V(-h*.029,-.207-k*.031,.077)],.006,milk,5,'Silk');
   jewel(V(s*.053,-.191,.044),.009,.01,brass)
 }
};
