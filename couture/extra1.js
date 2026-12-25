// 珊瑚珠冠 · A scallop comb, coral antlers and pendant strands of nacre.
window.Hats[1]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const sky=rgb('72dbff'),foam=rgb('e9fffc'),lagoon=rgb('14cbbf'),azur=rgb('3d6ba7'),violet=rgb('9874dc'),lilac=rgb('d6bdff'),rose=rgb('fc7193'),peach=rgb('ffc9c1'),pink=rgb('ffe3ec'),gold=rgb('f6b65d'),sun=rgb('fff4c1');
 const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const gradient=(a,b,c,t)=>t<.5?mix(a,b,t*2):mix(b,c,t*2-1);
 const bandAt=(a,o=0)=>{
  const side=.5-.5*cos(a),h=.179+.033*sin(2*a)**2-.044*side-.035*cos(2*a)*side+o;
  const r=.305-.55*(h-.20)+.008*cos(a)+.040*side*pow(sin(a),2)+.011*side;
  return V(sin(a)*r,h,r*cos(a));
 };
 // Curved enamel circlet. The rear strands cross at the nape.
 grid('Jewel',48,3,(u,v)=>[bandAt(tau*u,.034*v),gradient(azur,lagoon,sky,v)]);
 for(let y of [0,.034])tube(path(36,t=>bandAt(t*tau,y)),.0055,gold,'Metal',36,4);
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(x*s,y,z);
  const chain=t=>bandAt(s*(.095+3.05*t),-.057*sin(2*PI*t)**2).multiply(V(1.026,1,1.026));
  tube(path(24,chain),.003,sun,'Metal',22,3);
  for(let i=0;i<13;i++){
   let p=chain((i+.5)/13),r=.009+.005*sin(PI*(i+.5)/6.5)**2;
   oval(p,r,r,r,i%3?foam:lilac,'Jewel',0,5,3)
  }
  function coral(points,size){
   const path=points.map(v=>P(...v)),n=path.length*2;
   tube(path,t=>size*(1-.63*t),t=>gradient(violet,rose,peach,t),'Silk',n,5);
   let p=path.at(-1);oval(p,.011,.013,.011,pink,'Jewel',0,6,3)
  }
  coral([[.16,.205,.245],[.211,.259,.204],[.228,.344,.162],[.281,.381,.131],[.309,.444,.103]],.021);
  coral([[.222,.323,.175],[.19,.358,.179],[.192,.423,.152]],.015);
  coral([[.277,.379,.133],[.269,.415,.127],[.273,.466,.12]],.012);
  coral([[.223,.301,.189],[.282,.31,.147],[.333,.348,.101],[.378,.36,.065]],.015);
  coral([[.318,.336,.117],[.349,.382,.109]],.012);
  const curl=[P(.026,.221,.314),P(.107,.228,.297),P(.142,.305,.237),P(.192,.338,.218),P(.24,.285,.19),P(.328,.223,.055)];
  tube(curl,.005,sun,'Metal',21,4);
  for(let j=0;j<3;j++){
   const angle=.76+.293*j;
   const up=P(.053,.123-.027*j,-.045-.06*j),base=bandAt(s*angle,.012);
   const end=base.clone().add(up),L=P(cos(angle),.1,-sin(angle));
   grid('Jewel',4,6,(u,t)=>{
    let h=sin(PI*t),k=u*2-1;
    return [base.clone().lerp(end,t).addScaledVector(L,.039*k*h).add(P(.042*h,.01*h,.023*h-.014*k*k*h)),gradient(azur,j===1?sky:lagoon,j===1?pink:foam,t)];
   })
  }
  const center=P(.248,.211,.205),L=P(.73,.12,-.69),N=P(.69,.09,.73);
  // A tapering starfish with a raised spine.
  for(let j=0;j<5;j++){
   const axis=(a)=>L.clone().multiplyScalar(sin(a)).add(V(0,cos(a),0));
   const a=j*tau/5-.22;
   grid('Silk',4,4,(u,t)=>{
    const d=(u*2-1),r=.086*t;
    return [center.clone().addScaledVector(axis(a+.26*t*t),r).addScaledVector(axis(a+PI/2),d*.029*(1-.97*t)).addScaledVector(N,(.027-.013*Math.abs(d))*(1-.66*t)),gradient(rose,peach,sun,t)];
   });
  }
  oval(center.clone().addScaledVector(N,.035),.022,.023,.021,foam,'Jewel',0,8,4);
  // Two pendant chains, the shorter one wrapping backwards around the ear.
  for(let j=0;j<2;j++){
   let drop=t=>P(.263+(.085+.049*j)*sin(t*1.73),.196-(.261-.095*j)*t,.208-(.029+.119*j)*t);
   tube(path(12,drop),.003,gold,'Metal',10,3,t=>t*.4);
   for(let i=1;i<=4;i++){
    const t=.18*i,r=i%2?.012:.009;oval(drop(t),r,r,r,i%2?foam:lilac,'Jewel',0,5,3,t*.4)
   }
   const point=drop(1);
   jewel(drop(.852),.012,.013,sun);
   oval(point,.019,.032,.018,j?lilac:sky,'Jewel',0,7,4,.4)
  }
 }
 const fan=(u,t)=>{
  const a=2.6*(u-.5),lobes=sin(tau*4.5*u)**2,r=(.122+.013*lobes+.018*cos(a))*(.03+.97*t);
  const x=sin(a)*r;
  return V(x,.214+r*cos(a)+.017*t,.334-.072*t+.023*lobes*t-.52*x*x+.004*sin(PI*t));
 };
 grid('Jewel',36,5,(u,t)=>[fan(u,t),gradient(violet,lagoon,mix(lilac,pink,sin(PI*9*u)**2),t)]);
 grid('Metal',36,1,(u,v)=>[fan(u,.948+.052*v),sun]);
 for(let i=0;i<10;i++){
  const u=i/9;grid('Jewel',1,6,(v,t)=>[fan(.005+.99*u+(v-.5)*.016,t).add(V(0,0,.001)),foam])
 }
 oval(V(0,.21,.34),.056,.055,.025,gold,'Metal',0,10,4);
 oval(V(0,.217,.355),.045,.045,.045,foam,'Jewel',0,10,6);
 jewel(V(0,.141,.367),.022,.036,sky);
};
// 潮歌幻鰭 · Scalloped twin betta trains, each rib bending with the flowing silk.
window.Backs[1]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const azur=rgb('3763ba'),lagoon=rgb('2bdaca'),blue=rgb('79c9ff'),ice=rgb('e3fffc'),lilac=rgb('c59bff'),blush=rgb('ffbbd8'),pearl=rgb('fff3fc'),sun=rgb('ffe298');
 const grad=(a,b,c,t)=>t<.5?mix(a,b,t*2):mix(b,c,t*2-1);
 const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 // A graduated drop in the middle of the back clasp.
 oval(V(0,.255,-.245),.076,.068,.109,sun,'Metal',0,9,4);
 oval(V(0,.257,-.327),.058,.057,.058,pearl,'Jewel',0,9,4);
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  for(let k=0;k<2;k++){
   const g=k?.017:0;
   // Parameterise the outline independently of the rays so the fan can roll back into a curl.
   const outer=new T.CatmullRomCurve3((k?
    [[.481,.289,-.352],[.525,.119,-.334],[.484,.016,-.404],[.398,-.074,-.491],[.281,-.129,-.564],[.129,-.174,-.595],[.023,-.219,-.592]]:
    [[.365,.549,-.221],[.511,.504,-.272],[.603,.392,-.244],[.619,.263,-.219],[.572,.157,-.221],[.551,.041,-.278],[.592,.009,-.325]]).map(a=>P(...a)));
   const at=(u,t,z=0)=>{
    const h=sin(PI*t),b=sin(6*PI*u)**2,bow=sin(tau*u+1.8),p=P(.018,.282-.061*u-g,-.204-.027*u-g).lerp(outer.getPoint(u),t);
    p.x+=s*(.018*b*t*t*(1-u)+(.052-.028*k)*h+.018*h*bow);
    p.y+=h*(k?.024:.124-.023*u)+.021*b*t*t*cos(PI*u)+.017*sin(PI*2*t+3*u)*h;
    p.z+=-.057*h+.054*sin(tau*u+3.6*t)*t+.035*b*t+.023*bow*h+z;
    return p
   };
   const w=t=>t*t*(k?.68:.48);
   grid('Mist',24,9,(u,t)=>[at(u,t),grad(k?azur:lagoon,k?blue:lilac,k?lagoon:blue,t),u,t,w(t)]);
   grid('Lace',24,3,(u,t)=>{
    const a=.51+.046*cos(12*PI*u)+.42*t;
    return [at(u,a,-.004),grad(k?ice:blue,ice,k?lilac:blush,t),u,t,w(a)];
   });
   for(let [edge,c] of [[.984,ice],[.921,lilac]]){
    grid('Jewel',24,1,(u,t)=>[at(u,edge+t*.015),c,u,t,w(edge)]);
   }
   for(let i=0;i<=6;i++){
    const a=.004+.992*i/6;
    grid(i%3?'Jewel':'Metal',1,10,(u,t)=>[at(a+(u-.5)*.008,t,-.001),i%3?ice:sun,u,t,w(t)]);
    if(i<6){
     const t=.838-.04*cos(10*a),p=at(a+.078,t,-.002),r=i%2?.009:.012;
     oval(p,r,r,r,i%2?ice:pearl,'Jewel',0,5,3,w(t));
    }
   }
  }
  const tendrils=[
   [[.022,.278,-.208],[.15,.437,-.269],[.335,.543,-.273],[.487,.574,-.31],[.542,.51,-.328],[.5,.456,-.304]],
   [[.043,.224,-.217],[.159,.139,-.356],[.339,.012,-.46],[.414,-.113,-.54],[.346,-.202,-.566],[.276,-.184,-.592]],
   [[.026,.247,-.223],[.143,.24,-.269],[.315,.313,-.367],[.483,.366,-.367],[.589,.309,-.377],[.609,.225,-.403]]
  ];
  for(let j=0;j<3;j++){
   const curve=new T.CatmullRomCurve3(tendrils[j].map(v=>P(...v)));
   const w=t=>.47*t*t;
   const p=t=>curve.getPoint(t);
   tube(sample(19,p),t=>.009-.006*t,t=>grad(lagoon,ice,j===1?blush:lilac,t),'Jewel',19,4,w);
   for(let i=0;i<4;i++){
    const t=1-.075*i,r=i===0?.024:.009;
    oval(p(t),r,r,r,i===0?pearl:ice,'Jewel',0,i===0?8:5,i===0?4:2,w(t))
   }
  }
 }
};
