// 玫瑰足尖 · rosebud tutu, feathered camisole, soft ballet slippers.
window.Looks[5]=function({av,T,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,joint,white,body,limb,tube,oval,pose,update}){
 const cream=rgb('fff3db'),petal=rgb('ffc0d2'),peach=rgb('f497a3'),bud=rgb('c03666'),candy=rgb('ef6897'),ivory=rgb('fff4f5'),gold=rgb('f5bc77'),ruby=rgb('ff4a86'),pink=rgb('f795b5'),wine=rgb('842c53'),tan=rgb('eec6a9');
 pose({spread:.407,forward:.15,swing:.28,stride:.39});
 const tri=u=>1-Math.abs((u*4+.5)%2-1);
 // Boned silk bodice, layered into exaggerated scalloped organza.
 body(ivory,'Silk',.132,.157,.074);
 limb([[.055,.147,.139],[.023,.17,.147],[-.017,.154,.131],[-.051,.125,.106],[-.075,.072,.048],[-.08,.011,.01]],petal,'Velvet',22);
 const bell=(a,t,j)=>{
   let h=sin(a*16+.5*t)+.30*sin(a*32-.4*t),r=.129+(.201+.014*j)*Math.pow(t,.845)+.011*t*h;
   let y=.132+.012*j-(.218-.013*j)*t**1.47+.011*h*t+.017*cos(11*a+.3*j)*t*t;
   return V(sin(a)*r,y,cos(a)*r*.88);
 };
 for(let j=0;j<4;j++){
  const k=['Silk','Jewel','Print','Lace'][j];
  grid(k,72,j===2?6:4,(u,t)=>{
   let a=(u-.5)*tau,cast=.945+.051*cos(a*14+j*1.3+t*2);
   const c=j===2?[cast,cast,cast]:mix([bud,pink,peach,ivory][j],[peach,cream,white,ivory][j],t);
   return [bell(a,t,j),c,tri(u),1-t,t*t*.13];
  });
  grid(j===2?'Metal':'Jewel',72,1,(u,t)=>[bell((u-.5)*tau,.976+.024*t,j),[pink,ivory,gold,cream][j],u,t,.19])
 }
 // Hand-tucked satin petals point away from the waist.
 for(let i=0;i<10;i++){
  const phi=i*tau/10;
  function tip(u,t){
    let b=Math.abs(2*u-1),a=phi+(u-.5)*(.5+.29*sin(PI*t)-.12*t*t),r=.132+.112*t+.014*sin(u*PI)+.011*sin(u*tau);
    return V(r*sin(a),.172-.048*t*t+.012*sin(t*PI)+.024*t*t*b*b,.89*r*cos(a));
  }
  grid('Silk',6,3,(u,t)=>[tip(u,t),mix(i%2?peach:candy,ivory,t*.87),u,t,.10*t]);
  grid('Metal',8,1,(u,t)=>[tip(u,.97+.03*t),gold,u,t,.1]);
 }
 function rose(p,r){
  for(let i=0;i<8;i++){
   const a=i*2.4,R=r*(.29+.095*i);
   grid('Silk',6,2,(u,v)=>{
    const phi=a+(u-.5)*2.72,h=sin(u*PI),d=R*(.24+.78*v);
    return [p.clone().add(V(cos(phi)*d,sin(phi)*d,r*(.49+.72*v*h-.046*i*v))),mix(bud,i<4?candy:petal,v*.91)]
   })
  }
  jewel(p.clone().add(V(0,0,r*.73)),r*.18,r*.16,cream);
 }
 function quill(a,b,r,k,side=1){
  const ax=b.clone().sub(a),L=V(-ax.y,ax.x,0).normalize();
  function feather(u,t){
   const w=r*pow(Math.max(0,sin(t*PI)),.67)*(u-.5);
   return a.clone().lerp(b,t).addScaledVector(L,w).add(V(.012*side*sin(t*PI),0,side*(.02*sin(t*PI)+.009*(1-Math.abs(u*2-1)))))
  }
  grid('Jewel',2,6,(u,t)=>[feather(u,t),mix(k,ivory,t),u,t,.09*t*t]);
  grid('Metal',1,5,(u,t)=>[feather(.46+.08*u,t).add(V(0,0,.001*side)),gold,u,t,.09*t*t]);
 }
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(x*s,y,z);
  for(let i=0;i<5;i++){
   let t=i/4;
   quill(P(.012+.048*t,.17,.157-.01*t),P(.22-.16*t,.306+.086*t,.072+.081*t),.065,i%2?pink:petal);
  }
  tube([P(.092,.418,.053),P(.121,.36,.13),P(.062,.274,.154),P(.023,.179,.155)],.006,cream,'Jewel',11,4);
  for(let i=0;i<6;i++){let t=i/5;oval(P(.13*t,.3+.046*t*t,.171-.045*t*t),.009,.01,.008,cream,'Jewel',0,6,3)}
  for(let i=0;i<2;i++)tube([P(0,.162,.161),P(.063,.143-i*.019,.199),P(.154,.15-i*.01,.154),P(.192,.168,0)],.0025,gold,'Metal',12,4);
  // Two structured loops behind a knotted rose.
  grid('Silk',4,14,(u,t)=>{
   let a=PI*t,r=.19*sin(a);
   return [P(.014+r,.196+.038*sin(a*2)+(u-.5)*(.03+.09*sin(a)),-.191-.079*(1-cos(a))*.5-.018*sin(u*tau)),mix(candy,petal,.4+.4*sin(u*tau))]
  });
  grid('Silk',4,9,(u,t)=>[P(.012+.173*t+(u-.5)*(.056+.033*t),.175-.308*t+.045*t*t*Math.abs(2*u-1),-.224-.194*sin(t*1.73)-.012*cos(u*tau)),mix(peach,petal,t*.95),u,t,.43*t*t]);
 }
 limb([[.143,.163,.155],[.155,.164,.157],[.19,.145,.15],[.203,.143,.143]],candy,'Silk',28);
 for(let x of [-1,1])rose(V(.069*x,.182,.168),.033);
 rose(V(0,.194,.188),.046);rose(V(0,.185,-.279),.053);
 jewel(V(0,.304,.174),.018,.027,ruby);jewel(V(0,.26,.181),.011,.016,cream);
 for(let s of [-1,1]){
  joint(av.arms[s>0?1:0],'Glove');
  limb([[-.23,.048],[-.18,.051],[-.082,.05],[-.01,.06],[.019,.046],[.038,.012]],ivory,'Silk',14);
  for(let i=0;i<2;i++){
   grid(i?'Lace':'Silk',24,4,(u,t)=>{
    const a=u*tau,r=.029+.06*sin(PI*t*.74)+.021*t+.006*sin(a*7)*t;
    return [V(r*sin(a),.034-.106*t+.011*sin(7*a)*t-.034*i,r*cos(a)),mix(peach,i?cream:petal,t),u,t,.08*t]
   });
  }
  for(let y of [-.115,-.225])limb([[y,.057],[y+.011,.059],[y+.015,.053]],gold,'Metal',14);
  rose(V(.023*s,-.18,.046),.023);
  joint(av.legs[s>0?1:0],'Pointe');
  limb([[-.276,.046],[-.216,.043],[-.15,.05],[-.08,.055],[-.036,.069],[.032,.069]],ivory,'Silk',16);
  for(let d of [-1,1]){
   grid('Silk',23,1,(u,v)=>{let a=d*(tau*1.34*u)+s*.51,r=.048+.009*u;return [V(r*sin(a),-.254+.136*u+.015*v,r*cos(a)),mix(candy,peach,v)]})
  }
  oval(V(0,-.266,.032),.059,.037,.089,peach,'Silk',0,14,6);
  oval(V(0,-.289,.032),.055,.011,.079,tan,'Velvet',0,12,4);
  for(let d of [-1,1])oval(V(.021*d,-.24,.078),.027,.013,.011,petal,'Jewel',d*.45,7,4);
  jewel(V(0,-.236,.089),.011,.011,gold);
 }
};
