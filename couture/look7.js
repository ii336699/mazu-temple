// Brass & burgundy, a watch repairer's high-low bustle jacket and ivory lace.
window.Looks[7]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const wine=rgb('831532'),ruby=rgb('ac2849'),ink=rgb('311b2c'),nut=rgb('6e3524'),coffee=rgb('43202a'),cognac=rgb('a85628'),gold=rgb('dc923a'),light=rgb('ffdd8a'),tea=rgb('daac7d'),cream=rgb('fff1cc'),jade=rgb('10ada0');
 pose({spread:.277,forward:.16,swing:.35,stride:.35});
 body(cream,'Silk',.138,.163,.045);
 const H=(u,v,b=0)=>{
  const a=(u-.5)*tau,x=sin(a),z=cos(a),r=.143+v*.125+.011*sin(v*PI)+v*(.01+.012*z)*sin(14*a)+b;
  return V(x*r,.166-v*(.258-.049*z+.009*cos(14*a)*v),z*r*.888-.011*v)
 };
 grid('Velvet',64,7,(u,t)=>[H(u,t),mix(nut,coffee,t),u,t,.14*t]);
 for(let j=0;j<2;j++){
  grid('Silk',108,4,(u,t)=>{
    let p=H(u,.61+.153*j+.22*t,.002+.014*t+.006*sin(u*tau*27)*t-.004*j);
    p.y+=.011*t*cos(u*tau*27);return[p,mix(tea,cream,.62+.34*sin(u*tau*27)),u,t,.142]
  })
 }
 // Split velvet cutaway coat, with winding-key brocade centred on both side panels.
 for(let s of [-1,1]){
  const tail=(u,t,b=0)=>{
   const a=.14+.79*t+u*(PI-.135-.79*t),x=sin(a),z=cos(a);
   let r=.157+.168*t+.011*t*sin(u*9*PI)+.054*sin(PI*t)+b;
   return V(s*r*x,.161-t*(.169+.271*u+.024*sin(PI*u)),z*(r*.968)-.11*t*u)
  };
  grid('Print',30,10,(u,t)=>[tail(u,t),white,.004+.491*u,.99-.98*t,.25*t*t]);
  for(let h of [0,.983])grid('Metal',1,14,(u,v)=>[tail(h+.017*u,v,.004),gold,u,v,.25*v*v]);
  grid('Metal',30,1,(u,t)=>[tail(u,.977+.022*t,.003),light,u,t,.25]);
 }
 const bodice=(a,t,b=0)=>{
   let r=.166-.022*sin(t*PI*1.37)+.014*pow(t,3)+b;
   return V(r*sin(a),.108+t*.277,.888*r*cos(a))
 };
 grid('Velvet',36,8,(u,t)=>[bodice(u*tau,t,.008),mix(coffee,nut,.55+.38*cos(u*PI*24))]);
 limb([[.109,.179,.153],[.151,.174,.15]],ink,'Velvet',32);
 for(let h of [.107,.15])limb([[h,.18,.156],[h+.008,.18,.156]],gold,'Metal',32);
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  for(let i=0;i<3;i++){
   const a=bodice(s*.24,.202+i*.125,.027),b=bodice(-s*.24,.327+i*.125,.027);
   tube([a,V(0,.182+i*.035,.173),b],.0036,light,'Metal',6,4);
   oval(a,.008,.008,.006,gold,'Metal',0,7,4)
  }
  const lap=(u,t,d=0)=>bodice(s*(.094+.76*t+u*(.54-.33*t)+.09*sin(t*2*PI)),.406+.588*t-.067*u,.027+u*.022+d);
  grid('Silk',6,10,(u,t)=>[lap(u,t),mix(wine,ruby,.69*sin(PI*u))]);
  for(let h of [0,.932])grid('Metal',1,10,(u,t)=>[lap(h+.071*u,t,.002),gold]);
  for(let j of [0,1]){
   let pts=[P(.033,.14,.17),P(.123,.064-j*.032,.23),P(.220,.064-j*.023,.187),P(.166,.16,.105)];
   tube(pts,.0025,gold,'Metal',17,4);
   if(j)thread(pts,12)
  }
  const flap=P(.224,.055,.186);oval(flap,.023,.036,.014,gold,'Metal',-.47*s,8,4);
  jewel(P(.224,.055,.201),.016,.023,jade)
 }
 for(let j=0;j<3;j++)grid('Silk',20,3,(u,v)=>{
  const a=u*2-1;
  return [V(a*(.029+.026*v+.006*j),.395-.041*j-v*(.055+.016*cos(a*6))+.014*a*a,.172+.02*j+v*(.017+.008*cos(a*PI*4))),mix(tea,cream,.7+.25*cos(a*PI*4))]
 });
 oval(V(0,.332,.239),.046,.041,.017,gold,'Metal',0,14,6);oval(V(0,.332,.254),.031,.032,.015,jade,'Gem',0,12,6);
 // Pocket watch suspended at the waist.
 oval(V(0,.123,.19),.05,.05,.018,gold,'Metal',0,16,6);
 grid('Print',22,2,(u,t)=>[V(.042*sin(u*tau)*t,.123+.042*cos(u*tau)*t,.209),white,.75+.246*sin(u*tau)*t,.5+.49*cos(u*tau)*t]);
 for(let s of [-1,1]){
  joint(av.arms[s===1?1:0],'Puffed lace blouse');
  limb([[-.242,.056,.057,0,.028],[-.192,.064,.064,0,.016],[-.115,.059],[-.102,.072]],coffee,'Velvet');
  grid('Silk',32,10,(u,t)=>{
   const a=tau*u,r=.057-.03*t+(.042+.009*sin(a*8))*sin(t*PI);
   return [V((r+.007)*sin(a)+s*.016,-.134+.169*t,r*cos(a)+.007),mix(tea,cream,.62+.36*sin(a*8))]
  });
  for(let [y,r,h,col] of [[-.241,.061,.02,gold],[-.213,.068,.009,light],[-.151,.065,.016,gold],[-.133,.072,.027,wine],[-.124,.077,.009,light]]){
   const z=y<-.18?.025:.009;limb([[y,r,r,0,z],[y+h,r,r,0,z]],col,col===wine?'Silk':'Metal',16)
  }
  jewel(V(0,-.182,.091),.012,.015,jade);
  joint(av.legs[s===1?1:0],'Spat boot');
  boot(coffee,ink,ink,-.055);
  limb([[-.257,.063,.064,0,.002],[-.208,.069],[-.096,.079],[-.073,.081]],nut,'Silk',18);
  for(let [y,r,col] of [[-.22,.069,gold],[-.118,.081,cognac],[-.085,.082,gold]])limb([[y,r],[y+.013,r]],col,'Metal',16);
  for(let k=0;k<3;k++)for(let q of [-1,1]){
   let z=.07+.003*k,y=-.209+.027*k;
   band([V(.03*q,y,z),V(0,y+.013,z+.008),V(-.03*q,y+.027,z+.003)],.005,light,6,'Metal')
  }
  oval(V(0,-.268,.118),.044,.012,.005,gold,'Metal',0,9,4)
 }
};
