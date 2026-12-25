// 霜雪來信 • polar bear earflaps and a separate letter carrier's pack.
window.Hats[9]=function({V,PI,tau,sin,cos,pow,rgb,mix,grid,jewel,thread,tube,oval,white}){
 const oat=rgb('d1b898'),milk=rgb('fff6e4'),sugar=rgb('fffaf2'),rose=rgb('ecad93'),wine=rgb('a42142'),berry=rgb('d63043'),lake=rgb('287f88'),pine=rgb('184250'),gold=rgb('f5c17a');
 const wave=u=>1-Math.abs((u*4+.5)%2-1);
 function hood(u,t,b=0){
   const a=u*tau,c=cos(a),x=sin(a),theta=(1.785-.595*c-.087*c*c+.121*x*x*c)*t;
   const r=.378+.016*sin(theta)+.0028*cos(16*a)*t+b;
   return V(r*x*sin(theta),r*cos(theta)-.004,r*c*sin(theta)-.014)
 }
 grid('Velvet',48,9,(u,t)=>[hood(u,t),mix(oat,milk,.63+.078*cos(u*tau*16)+.17*cos(PI*t))]);
 grid('Print',56,4,(u,t)=>[hood(u,.665+.267*t,.003),white,wave(u),.45-.43*t]);
 grid('Silk',56,1,(u,t)=>[hood(u,.638+.026*t,.004),lake]);
 // Plush folded edge follows the brow and cups both ears.
 grid('Velvet',88,7,(u,t)=>{
   const k=sin(PI*t),crimp=sin(22*tau*u-.8*t)*.005+.003*sin(tau*40*u+4*t),f=cos(tau*u);
   const q=.107+.012*f;
   const p=hood(u,1-q*cos(PI*t)*.68-q*.34,.009+.036*k+crimp);
   return [p,mix(oat,sugar,.52+.39*k+.071*cos(tau*22*u)),u,t]
 });
 for(let s of [-1,1]){
   // Curl the ear towards the face. The inset is recessed within the fur ridge.
   const ear=(u,t)=>{
     const a=tau*u,b=PI*t,x=sin(a)*sin(b),y=-cos(b),z=cos(a)*sin(b);
     const r=.118+.005*cos(9*a+4*b)*sin(b)+.003*cos(b*12);
     return V(s*(.257+r*x+.018*y+.018*z),.334+r*y-.023*x,.024+r*.81*z-.016*x)
   };
   grid('Velvet',20,12,(u,t)=>[ear(u,t),mix(oat,milk,.63+.30*t+.07*sin(15*t+u*tau*6))]);
   grid('Velvet',16,8,(u,t)=>{
     const a=tau*u,b=PI*t,x=.076*sin(a)*sin(b),y=-.077*cos(b);
     return [V(s*(.265+x),.332+y,.11-.24*x+.028*cos(a)*sin(b)),mix(rose,oat,.12+.4*t)]
   });
   const tie=[V(.362*s,-.035,.091),V(.367*s,-.092,.138),V(.357*s,-.166,.141),V(.334*s,-.236,.183)];
   for(let j of [0,1])tube(tie.map((p,i)=>p.clone().add(V((i%2===j?1:-1)*.006,0,0))),.009,j?milk:berry,'Silk',12,5,t=>.16*t);
   grid('Velvet',14,8,(u,t)=>{
     const a=tau*u,b=t*PI,k=.048+.0028*sin(7*a+b*6)+.0031*cos(9*b);
     return [tie[3].clone().add(V(k*sin(a)*sin(b),-k*cos(b),k*cos(a)*sin(b))),mix(oat,milk,.34+.57*t),u,t,.16]
   })
 }
 // A tiny bear face, embroidered on the cap, with a raised suede muzzle.
 oval(V(0,.273,.272),.078,.048,.049,milk,'Velvet',0,16,7);
 for(let s of [-1,1]){
   oval(V(.09*s,.308,.222),.017,.021,.013,pine,'Velvet',0,10,5);
   oval(V(.09*s-.004,.314,.235),.005,.005,.005,sugar,'Jewel',0,6,3);
   tube([V(0,.271,.321),V(.010*s,.257,.32),V(.024*s,.263,.319)],.003,pine,'Velvet',6,5)
 }
 oval(V(0,.283,.318),.023,.015,.014,pine,'Velvet',0,12,6)
};
window.Backs[9]=function({T,V,PI,tau,sin,cos,pow,rgb,mix,grid,jewel,thread,tube,oval,band}){
 const oat=rgb('ddc9af'),milk=rgb('fff6e4'),rose=rgb('da3d51'),berry=rgb('b31a38'),dark=rgb('562031'),leather=rgb('944833'),cocoa=rgb('5c2b28'),caramel=rgb('c87746'),gold=rgb('ffbe67'),brass=rgb('b77b44'),snow=rgb('f4fcff'),lake=rgb('247078');
 const sign=(x,p)=>Math.sign(x)*pow(Math.abs(x),p);
 // Saddle leather sides with piped gussets and two curved straps under the cape.
 const pack=(a,t,o=0)=>{
   const r=1-.154*cos(PI*t)**8;
   return V((.166+o)*sign(sin(a),.4)*r,.121+(.154+o)*sign(cos(a),.4)*r,-.184-.184*t)
 };
 grid('Velvet',36,8,(u,t)=>[pack(tau*u,t),mix(cocoa,caramel,.81*sin(t*PI)+.06*cos(t*PI*11))]);
 for(let t of [0,1])grid('Silk',36,3,(u,v)=>[pack(u*tau,t).lerp(V(0,.121,-.184-.184*t),v),mix(leather,caramel,.61*v)]);
 for(let k of [.084,.872])grid('Silk',36,3,(u,v)=>[pack(u*tau,k+.058*v,.007+.003*sin(PI*v)),mix(dark,leather,v)]);
 for(let s of [-1,1]){
   const curve=new T.CatmullRomCurve3([V(.129*s,.021,-.241),V(.189*s,.072,-.106),V(.172*s,.148,.089),V(.133*s,.216,.165),V(.115*s,.335,.131),V(.144*s,.392,0),V(.13*s,.34,-.134),V(.087*s,.238,-.265)]);
   function strap(u,t,b=0){
     const p=curve.getPoint(t),v=curve.getTangent(t),n=V(p.x*1.1,Math.max(0,p.y-.271),p.z).normalize();
     const side=n.clone().cross(v).normalize();
     return p.addScaledVector(side,.046*(u-.5)).addScaledVector(n,.004*sin(PI*u)+b)
   }
   grid('Silk',5,20,(u,t)=>[strap(u,t),mix(cocoa,leather,.42+.53*sin(PI*u))]);
   for(let j of [.096,.86])for(let k=0;k<19;k++)grid('Silk',1,1,(u,t)=>[strap(j+.054*u,(k+.57*t)/19,.003),oat]);
   grid('Metal',3,2,(u,t)=>[strap(u,.317+.036*t,.004),gold])
 }
 // A mail bundle emerging from the open top. Stamps are raised and folded seams are real geometry.
 for(let k of [-1,1]){
   const card=(x,y,z)=>V(.065*k+x+.32*k*y,.273+y-.26*k*x,-.303-z-.012*k-.21*y);
   grid('Silk',2,2,(u,v)=>[card((u-.5)*.196,.142*(v-.5),0),k>0?oat:milk]);
   for(let s of [-1,1])grid('Silk',1,1,(u,v)=>[card(.098*s*u,.071*v+(1-v)*(.057*u-.009),.002),snow]);
   oval(card(0,-.009,.005),.014,.013,.007,berry,'Velvet',0,8,4);
   for(let j=0;j<9;j++)grid('Silk',1,1,(u,t)=>[card(-.092+.021*j+.011*u,.059+t*.008,.005),j%2?berry:lake])
 }
 // Oversized envelope flap, double stitched and secured by a brass-edged wax seal with a bear paw.
 function flap(u,t,b=0){
   const x=2*u-1;
   return V(.15*x*(1-.053*t),.252-.174*t+.083*t*Math.abs(x)-.014*x**8,-.376-.032*sin(t*PI*.71)+.018*x**8-b)
 }
 grid('Velvet',16,6,(u,t)=>[flap(u,t),mix(oat,milk,.26+.7*t)]);
 grid('Metal',16,1,(u,v)=>[flap(u,.945+.055*v,.003),gold]);
 for(let i=0;i<24;i++)grid('Silk',1,1,(u,v)=>[flap((i+.54*u)/24,.862+.019*v,.004),leather]);
 oval(V(0,.103,-.407),.053,.052,.017,gold,'Metal',0,16,6);
 oval(V(0,.103,-.417),.047,.046,.022,berry,'Velvet',0,16,6);
 oval(V(0,.093,-.438),.019,.014,.006,gold,'Metal',0,9,4);
 for(let j of [-1,0,1])oval(V(.019*j,.119-.007*Math.abs(j),-.438),.006,.009,.005,gold,'Metal',-.39*j,6,3);
 // Enameled wings and star drop on the mail bag, like the old airmail insignia.
 for(let s of [-1,1]){
   for(let k=0;k<3;k++){
     const wing=(u,t,b=0)=>{
       const w=(u-.5)*.052*pow(Math.max(0,sin(PI*t)),.58);
       return V(s*(.141+(.133-.031*k)*t+.016*sin(PI*t)-w*.52),.155-.034*k+.016*t+(.080-.031*k)*t*t+w,-.289+.017*t+.021*k-.008*sin(PI*u)-b)
     };
     grid('Silk',4,8,(u,t)=>[wing(u,t),mix(oat,snow,.27+.54*sin(PI*u)+.15*t),u,t,.13*t]);
     grid('Metal',1,8,(u,t)=>[wing(.45+.094*u,t,.002),gold,u,t,.13*t])
   }
   oval(V(s*.149,.122,-.312),.023,.042,.021,brass,'Metal',s*.102,9,4);
   jewel(V(s*.149,.122,-.329),.016,.024,rose)
 }
 thread([V(.054,.129,-.385),V(.085,.046,-.389),V(.153,.123,-.34)],9,V(0,0,-1));
 jewel(V(.085,.03,-.39),.013,.028,gold)
};
