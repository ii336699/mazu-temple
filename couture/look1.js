// 潮汐珍珠  ·  A ridged fan of nacre, pearl swags and two swept veil fins.
window.Looks[1]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const ice=rgb('e4fff9'),sea=rgb('38baa7'),lagoon=rgb('167799'),blue=rgb('4c76d4'),violet=rgb('9977dd'),lilac=rgb('d3b9ff'),blush=rgb('ffc6e4'),pearl=rgb('fffcf2'),gold=rgb('ffd28a'),sun=rgb('fff1c1');
 const clamp=x=>Math.max(0,Math.min(1,x)),wash=(a,b,c,t)=>t<.5?mix(a,b,clamp(2*t)):mix(b,c,clamp(t*2-1));
 const sheen=(a,b,c,t,k)=>wash(a,b,c,t).map(x=>k*x);
 const point=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
 const edge=(fn,n,w,c,k='Metal',drift=0)=>tube(point(n,fn),w,c,k,n,4,drift);
 pose({spread:.285,forward:.214,swing:.265,stride:.228});
 // Swan-neck bodice with a curved capelet that lies over the shoulder seam.
 limb([[.074,.133,.11],[.17,.138,.121],[.22,.143,.126],[.314,.158,.139],[.368,.173,.124],[.409,.13,.097],[.42,.082,.07]],(t,a)=>mix(blue,sea,t),'Silk',24);
 function yoke(a,t){
  const side=sin(a)**2,front=.5+.5*cos(a);
  const w=.078+.097*t+side*(.218*t-.144*t*t);
  return V(w*sin(a),.431-.028*t-.097*t*t*(1-.45*side)-.018*front*t*cos(4*a),(.081+.083*t+.014*sin(PI*t))*cos(a));
 }
 grid('Silk',32,4,(u,t)=>[yoke(tau*u,t),wash(lilac,ice,sea,t),u,t]);
 grid('Metal',32,1,(u,v)=>[yoke(tau*u,.966+.036*v).multiply(V(1.012,1,1.012)),sun]);
 for(let sign of [-1,1]){
  const necklace=t=>{
   const a=(t-.5)*2.7,p=yoke(a,.54+.33*cos(a));
   p.y+=.006;p.z=sign*(Math.abs(p.z)+.005);
   return p;
  };
  edge(necklace,11,.0024,gold);
  for(let k of [1,2,3,4,5,9,10,11,12,13])jewel(necklace(k/14),.007,.007,k%2?ice:sun);
 }
 // A single pleated scallop shell. The seven lobes are part of the actual mesh.
 const fan=(u,v,off=0)=>{
  const theta=(u-.5)*2.69, ridge=sin(PI*7*u)**2;
  const r=(.146+.022*ridge+.022*cos(theta))*(.05+.95*v),x=sin(theta)*r;
  return V(x,.171+cos(theta)*r+.037*v*(1-cos(theta)),.162+.019*sin(PI*v)-.087*pow(Math.abs(x)/.156,2)+.015*v*ridge+off);
 };
 grid('Jewel',42,4,(u,v)=>[fan(u,v),sheen(lagoon,lilac,ice,v,.80+.24*sin(7*PI*u)**2),u,v]);
 edge(u=>fan(u,1,.001),42,.0034,sun);
 for(let j=0;j<=7;j++)band(point(6,v=>fan(j/7,v,.003)),t=>.002+.002*t,gold,6,'Metal');
 for(let j=0;j<7;j++)oval(fan((j+.5)/7,.912,.006),.006,.008,.006,pearl,'Jewel',0,6,3);
 // Sculpted trumpet, with textured scales spanning the front and back independently.
 function shell(a,t,extra=0){
  const back=(1-cos(a))*.5, f=cos(12*a+1.7*t+.75*sin(4*a-2*t));
  const r=.143+.036*sin(PI*t)+.021*sin(2*PI*t)+.196*t**4+(.002+.012*t**3)*f+extra;
  return V(r*sin(a),.185-(.416+.026*back)*t+.018*t**3*cos(6*a+1.2)+.007*f*t*t,(.914-.065*t)*r*cos(a)-.087*back*t**4);
 }
 for(let k=0;k<2;k++){
  grid('Print',32,7,(u,v)=>{
   const a=PI*(u-.5+k),t=1-v;return [shell(a,t),mix(ice,white,.5+.5*cos(12*a+1.7*t)),u,v,.16*t**3];
  });
 }
 grid('Metal',64,1,(u,v)=>[shell(tau*u,.987+v*.015,.003),sun,u,v,.16]);
 // Double undulating hem. The top silk faces the camera, translucent lip behind it.
 for(let i=0;i<2;i++){
  function tide(a,t){
   const q=sin(6*a+i*1.7),back=.5-.5*cos(a),start=.568+.08*i-.047*cos(5*a-i);
   const p=shell(a,start+(1-start)*t,.007+.006*i);
   const extra=t*(.018+.045*back+.007*q+.023*i);
   p.x+=sin(a)*extra;
   p.z+=cos(a)*extra-.05*back*t;
   p.y+=.012+.011*i+t*(.018*q+.023*i-.013);
   return p;
  }
  const flow=t=>.19*t*t;
  grid(i?'Mist':'Lace',64,3,(u,t)=>[tide(tau*u,t),wash(i?sea:violet,i?ice:blush,i?lilac:ice,t),u,t,flow(t)]);
  grid('Jewel',64,1,(u,v)=>[tide(tau*u,.975+v*.025),i?lilac:ice,u,v,flow(1)]);
 }
 // The turned fins are joined at the back seam, overlapping near the hip.
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  for(let k=0;k<2;k++){
   const fluke=(u,t)=>{
    const rib=sin(6*PI*u),shape=sin(PI*u),tail=t*t,arc=.5-.5*cos(PI*t);
    const curl=.017*tail*cos(4*u+3.8*t);
    return P(.045+.098*u+(.178+.193*u-.081*k)*t+.041*arc*shape+.02*sin(PI*t)+.006*tail*rib,
      .139-.045*u-(.463-.263*u+.05*shape-.064*k)*t+.117*arc-.084*sin(t*PI)+.025*tail*shape+.005*tail*rib,
      -.165+.075*u-(.33-.168*u+.026*k)*t-.044*sin(PI*t)+curl+.006*t*rib);
   };
   const flow=t=>.45*t*t;
   grid(k?'Lace':'Mist',15,5,(u,t)=>[fluke(u,t),wash(k?blush:sea,k?lilac:ice,k?ice:violet,t),u,t,flow(t)]);
   grid('Jewel',15,1,(u,v)=>[fluke(u,.978+.022*v),k?pearl:ice,u,v,flow(1)]);
   for(let i=0;i<=3;i++){
    grid(i===3?'Metal':'Jewel',1,10,(u,t)=>[fluke(.992*i/3+.008*u,t),i===3?gold:ice,u,t,flow(t)]);
   }
  }
  // The hip peplum winds toward the tail like curling surf.
  const curl=(u,v)=>{
   const a=s*(.08+.4*v+u*2.9),t=v*(.147+.36*sin(u*PI)+.16*u);
   const p=shell(a,t,.008+v*(.017+.038*sin(u*PI)+.014*cos(9*PI*u)));
   p.y+=.013+.015*sin(6*PI*u)*v;p.z-=.025*u*v;
   return p;
  };
  grid('Mist',22,3,(u,v)=>[curl(u,v),wash(ice,sea,lilac,v),u,v,.17*v]);
  grid('Jewel',22,1,(u,v)=>[curl(u,.963+.037*v),ice,u,v,.17]);
 }
 // Pointed metallic girdle and strings of pearls, fitted on both faces.
 const girdle=(a,t)=>V((.161+.007*cos(PI*2*t))*sin(a),.151+.047*t-.032*cos(2*a),(.161+.004*cos(PI*2*t))*cos(a));
 grid('Metal',32,4,(u,v)=>[girdle(tau*u,v),wash(sun,gold,sun,v)]);
 for(let k of [0,.91])grid('Jewel',32,1,(u,v)=>[girdle(tau*u,k+.09*v).multiply(V(1.012,1,1.012)),pearl]);
 for(let s of [-1,1])for(let back of [-1,1]){
  const chain=u=>{
   const a=u*PI/2;
   return V(s*.225*sin(a),.144-.077*sin(PI*u)+.011*u,.203*back*cos(a));
  };
  band(point(10,chain),.0036,gold,12,'Metal',V(s*.68,0,back));
  for(let i=1;i<=8;i++){
   const f=i/9,r=.007+.004*sin(f*PI);
   oval(chain(f),r,r,r,mix(ice,pearl,f),'Jewel',0,6,2);
  }
 }
 for(let s of [-1,1]){
  const med=(x,y,z)=>V(x,y,s*z);
  oval(med(0,.161,.177),.046,.045,.019,gold,'Metal',0,10,4);
  oval(med(0,.161,.193),.034,.035,.027,pearl,'Jewel',0,12,5);
  tube([med(0,.129,.188),med(0,.102,.199),med(0,.079,.2)],.0028,sun,'Metal',4,4);
  oval(med(0,.063,.2),.013,.026,.012,ice,'Gem',0,7,4);
  if(s===-1){
   const clasp=(u,v)=>{const a=(u-.5)*2.58,r=(.126+.018*sin(6*PI*u)**2)*v;
    return V(r*sin(a),.185+r*cos(a),-.168+.051*(sin(a)*v)**2-.009*sin(6*PI*u)**2)};
   grid('Jewel',30,2,(u,v)=>[clasp(u,v),wash(blue,lilac,pearl,v),u,v]);
   edge(u=>clasp(u,1),30,.003,gold);
  }
 }
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(x*s,y,z);
  joint(av.arms[s>0?1:0],'Tide sleeve');
  // A narrow pearl satin sleeve underneath translucent fluted bell cuffs.
  limb([[-.234,.054,.055,0,.022],[-.214,.057,.061,0,.019],[-.168,.052,.06,0,.009],[-.066,.062],[-.021,.069],[.025,.05],[.039,.008]],(t,a)=>wash(ice,sea,lilac,t),'Silk',16);
  limb([[-.237,.052,.054,0,.024],[-.229,.058,.061,0,.021],[-.219,.059,.063,0,.019],[-.215,.054,.059,0,.019]],(t,a)=>wash(sun,gold,pearl,t),'Metal',14);
  const sleeve=(a,t)=>{
   const back=.5-.5*cos(a),r=.064+.025*sin(PI*t)+(.037+.021*cos(5*a+2*t))*t*t;
   return P(r*sin(a)+.018*t,.027-.232*t-.209*t*t*back**1.33+.012*t*t*cos(5*a+2*t),r*cos(a)-.081*back*t+.031*t*t);
  };
  grid('Mist',30,5,(u,t)=>[sleeve(tau*u,t),wash(ice,lilac,sea,t),u,t,.3*t*t]);
  grid('Jewel',30,1,(u,v)=>[sleeve(tau*u,.975+.026*v),ice,u,v,.3]);
  for(let i=0;i<5;i++){
   const a=(i*tau-2)/5;
   const w=.3, p=sleeve(a,1);
   oval(p,.008,.013,.008,pearl,'Jewel',0,6,3,w);
  }
  const petal=(a,t)=>{const r=.018+.06*sin(t*2.1)+.008*t*cos(5*a);return P(r*sin(a),.04-t*(.118+.02*cos(5*a)),r*cos(a));};
  grid('Jewel',20,3,(u,t)=>[petal(tau*u,t),wash(ice,sea,lilac,t),u,t]);
  grid('Metal',20,1,(u,v)=>[petal(tau*u,.959+.041*v),sun,u,v]);
  joint(av.legs[s>0?1:0],'Satin slipper');
  limb([[-.275,.046],[-.21,.047],[-.026,.052],[.009,.05]],lilac,'Silk',12);
  oval(V(0,-.273,.024),.063,.045,.089,blue,'Silk',0,14,6);
  oval(V(0,-.252,.098),.024,.015,.019,ice,'Jewel',0,8,4);
 }
};
