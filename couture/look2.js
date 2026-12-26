// 02 暮夜玫瑰 • gathered polonaise, hand-folded ribbon roses and a split satin bustle.
window.Looks[2]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,limb,boot,tube,oval,pose}){
 const plum=rgb('251428'),ink=rgb('150f20'),claret=rgb('761635'),rose=rgb('be2455'),ruby=rgb('ff3965'),pink=rgb('ff8a98'),cream=rgb('fff0d4'),tea=rgb('cea58d'),gold=rgb('edba6a'),bark=rgb('7e4936');
 const radial=(a,x,y,z)=>V(x*sin(a),y,z*cos(a));
 const wave=u=>1-Math.abs((u*4+.5)%2-1);
 pose({spread:.32,forward:.36,swing:.21,stride:.28});
 // The square fabric wraps as four mirrored gores, with the matching print on the front and back.
 function hoop(a,t,b=0){
   const f=sin(1.51*t),back=.5-.5*cos(a);
   const r=.143+.218*f+.009*sin(PI*t)+(.003+.008*f)*cos(16*a-.44*t+sin(a*3)*.45)+b;
   const d=.134+.176*f+.052*back*f+.01*f*cos(16*a-.44*t)+b;
   return V(r*sin(a),.161-t*(.336+.036*back+.014*cos(a*6))+.008*t*t*sin(a*16),d*cos(a)-.013*f);
 }
 
 grid('Print',64,7,(u,t)=>{
   const a=(u-.5)*tau,k=.92+.10*cos(16*a-.44*t+sin(a*3)*.45);
   return [hoop(a,t),[k,k,k],wave(u),1-t,.16*t*t]
 });
 // Two separate rows of box-pleat petticoat, caught into scalloped, two-tone picot edging.
 for(let row=0;row<2;row++){
   const point=(a,v,off=0)=>{
     const t=.956+.095*row, g=cos(28*a+.4+row*PI), r=.025*v+.011*v*g-.019*row+off;
     const p=hoop(a,t,r);
     p.y+=.004-v*(.046+.009*sin(14*a+row*2)+.006*g);
     return p
   };
   grid(row?'Silk':'Velvet',112,1,(u,v)=>[point(u*tau,v),row?mix(tea,cream,.36+.56*v):mix(ink,rgb('45253e'),v),u,v,.16+.09*v]);
   grid(row?'Metal':'Silk',112,1,(u,v)=>[point(u*tau,.92+.08*v,.001),row?gold:rose,u,v,.25]);
 }
 // Rococo robe. Each side has two long velvet swags raised at the rosettes.
 for(let s of [-1,1]){
  const swag=(u,v,b=0)=>{
    const a=s*(.13+.39*v+u*(PI-.26-.81*v)), f=sin(2*PI*u);
    const t=v*(.285+.359*f*f+.085*u);
    const r=.009+.003*sin(11*PI*u)+.019*v+.014*sin(PI*v)+v*(.007*sin(v*PI*6)+.006*cos(a*16));
    const p=hoop(a,t,r+b); p.y+=.003+.009*v*cos(a*5);return p;
  };
  grid('Velvet',38,10,(u,v)=>[swag(u,v),mix(claret,rose,.43+.29*cos(v*PI*6)+.11*sin(u*8*PI)-.21*v),u,v,.12*v*v]);
  for(const k of [.91,.985])grid('Metal',42,1,(u,v)=>[swag(u,k+.017*v,.002),gold,u,v,.12]);
  grid('Silk',56,1,(u,v)=>{
    const p=swag(u,1,.004+v*.009*(1+cos(PI*36*u)));
    p.y-=v*(.027+.008*sin(PI*36*u));return [p,mix(tea,cream,v),u,v,.12];
  });
  grid('Metal',1,14,(u,v)=>[swag(.007*u,v,.002),gold,u,v,.12*v*v]);
  for(let j=0;j<2;j++){
   const path=Array.from({length:9},(_,i)=>{const p=swag((j+i/8)/2,.84,.011);p.y+=.011;return p});
   thread(path,16,V(s,0,j?-1:1))
  }
 }
 // Whalebone corset in one continuous curved, slightly heart-shaped shell.
 function stay(a,v,o=0){
   const x=sin(a),c=cos(a),r=.143+.026*sin(PI*v)-.064*v**7+o;
   return V(x*(r+.041*x*x*sin(PI*v*.91)),.124+.305*v-.02*c*c*(1-v)**2,c*(r*.92+.015))
 }
 grid('Velvet',32,8,(u,v)=>[stay(u*tau,v),mix(ink,plum,v)]);
 grid('Silk',8,6,(u,v)=>[stay((u*2-1)*(.23+.25*v),.073+.66*v,.003),mix(claret,rose,v*.72)]);
 for(let s of [-1,1]){
  grid('Metal',1,8,(u,v)=>[stay(s*(.23+.25*v+.031*u),.073+.66*v,.007),gold]);
  for(let k=0;k<4;k++){
    grid('Silk',6,1,(u,v)=>[stay(s*(1-u*2)*(.23+.25*(k+u)/4),.073+.66*(k+u)/4+.013*v,.009),cream])
  }
 }
 grid('Silk',32,1,(u,v)=>[stay(tau*u,.04+.112*v,.012),mix(rose,claret,v)]);
 grid('Metal',32,1,(u,v)=>[stay(tau*u,.098+.02*v,.014),gold]);
 // Collar ruff, a fine choker and a cut garnet.
 for(let k=0;k<2;k++)grid('Silk',80,k?1:2,(u,v)=>{
   if(k)v=.73+.27*v;
   const a=u*tau,c=cos(a),x=sin(a);
   const r=.148+.069*v+.004*k+.009*v*cos(19*a),h=.429-.063*v-.041*c*c*v+.008*sin(16*a)*v-.022*k;
   return [radial(a,r,h,r*.915+.013*(1-v)),mix(k?claret:tea,k?rose:cream,.29+.37*v+.26*cos(19*a)),u,v,.04*v]
 });
 for(let s of [-1,1])thread([V(0,.288,.211),V(.073*s,.307,.214),V(.13*s,.34,.183),V(.176*s,.36,.124)],8);
 oval(V(0,.291,.213),.029,.036,.012,gold,'Metal',0,9,4);
 oval(V(0,.291,.224),.021,.026,.011,ruby,'Gem',0,7,4);
 jewel(V(0,.246,.209),.008,.015,cream);
 // Rose petals turn inward toward a curled centre. The veins on the underlying leaves catch the gilding.
 function flower(p,r,angle,full=true){
   const dir=V(sin(angle),0,cos(angle)),x=V(cos(angle),0,-sin(angle)),y=V(0,1,0);
   function local(h,k,z){return p.clone().addScaledVector(x,r*h).addScaledVector(y,r*k).addScaledVector(dir,r*z)}
   for(let s of [-1,1]){
    grid('Silk',2,4,(u,v)=>[local(s*(.37+1.25*v),.15+.67*v+(u-.5)*.69*sin(PI*v),.04+.17*cos(PI*u-.5*PI)),mix(bark,gold,u),u,v,.02]);
   }
   for(let ring=0;ring<(full?3:2);ring++){
    const lobes=[6,5,4][ring], scale=[1,.64,.35][ring];
    for(let j=0;j<lobes;j++)grid('Silk',ring===0?4:3,3,(u,v)=>{
     const a=(j+u*1.36+ring*.46)/lobes*tau-.43*v;
     const w=.73+.27*sin(u*PI),d=scale*(.12+.73*sin(v*PI*.56)+.14*v*v)*w;
     return [local(d*cos(a),d*sin(a),(.22+ring*.17)+v*w*.52-.29*scale*v*v+.11*sin(PI*v)+.11*u),mix(claret,ring===2?pink:ruby,.11+.87*v*v+.07*sin(u*PI)),u,v]
    });
   }
   jewel(local(0,0,.86),r*.16,r*.16,gold);
 }
 // The main front rose and bow; the large bow and streamers at the back have proper inner surfaces.
 for(let rear of [false,true]){
  const h=rear?-1:1,k=rear?1:.67;
  for(let s of [-1,1]){
   grid('Silk',14,4,(u,v)=>{
    const w=sin(PI*u),fold=sin(tau*u);
    return [V(s*k*(.012+.132*w),.154+k*(.029*w+.096*(v-.5)*(.3+.94*w)+.008*sin(3*PI*v)),
    h*(.191+.045*w+k*(.038*fold+.01*cos(3*PI*v)*w))),mix(claret,rose,.49+.29*cos(3*PI*v)+.21*fold),u,v,.045*w];
   });
   if(rear){
    const tail=(u,t)=>{
     const a=PI+s*(.14+.34*t+.23*sin(t*PI)+(u-.5)*(.19+.11*t));
     const p=hoop(a,t*(.86-.08*Math.abs(2*u-1)),.049+.022*sin(t*8+u*PI));
     p.z-=.019+.027*sin(PI*t);return p
    };
    grid('Silk',4,18,(u,t)=>[tail(u,t),mix(claret,rose,.4+.4*sin(PI*u)),u,t,.42*t*t]);
    for(let l=0;l<2;l++)grid('Metal',1,18,(u,t)=>[tail(l*.961+u*.039,t).add(V(0,0,-.0015)),gold,u,t,.42*t*t])
   }
  }
  flower(V(0,.155,h*.225),rear?.059:.043,rear?PI:0)
 }
 for(let s of [-1,1]){
   const p=hoop(s*1.58,.34,.045); p.y+=.006;
   flower(p,.047,s*1.57,false);
   joint(av.arms[s>0?1:0],'Rose puff');
   limb([[-.239,.05,.048,0,.028],[-.16,.059,.058,0,.007],[-.08,.062],[-.015,.053]],plum,'Velvet',14);
   const puff=(a,v,b=0)=>{
    const f=sin(PI*v),r=.039+.060*pow(Math.max(0,f),.57)+.007*cos(8*a)*f+b;
    return V(s*(.012*f-.02*v+sin(a)*r),-.118+.178*v,r*cos(a));
   };
   grid('Velvet',32,6,(u,v)=>[puff(tau*u,v),mix(claret,rose,.43+.27*cos(tau*u*8)+.22*v)]);
   for(let i=0;i<8;i++)grid('Metal',1,6,(u,v)=>[puff((i+u*.058)*tau/8,v,.0015),gold]);
   limb([[-.128,.06],[-.12,.068],[-.104,.068]],gold,'Metal',16);
   limb([[-.207,.063,.063,0,.022],[-.195,.067,.067,0,.022],[-.167,.062,.064,0,.014]],rose,'Silk',16);
   grid('Silk',32,1,(u,v)=>{
     const a=tau*u,r=.059+.017*v+.01*v*cos(8*a);
     return [radial(a,r,-.193-v*(.047+.007*sin(8*a)),r).add(V(0,0,.02+.009*v)),mix(tea,cream,v),u,v,.055*v]
   });
   flower(V(.021*s,-.181,.081),.026,.30*s,false);
   joint(av.legs[s>0?1:0],'Lacquer slippers');
   boot(plum,cream,ink,-.235);
   jewel(V(0,-.234,.091),.012,.011,gold)
 }
};
