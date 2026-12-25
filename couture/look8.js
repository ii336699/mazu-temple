// 月砂幻舞 · draped sirwal, curved slippers, shoulder veil and a suspended lattice of coins.
window.Looks[8]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const am=rgb('6c238c'),deep=rgb('37175a'),royal=rgb('913bb3'),plum=rgb('c23291'),ice=rgb('8cfff8'),teal=rgb('09bebd'),sea=rgb('007c94'),iris=rgb('a580ff'),orchid=rgb('f4a7ff'),cream=rgb('ffefc3'),gold=rgb('efad40'),bronze=rgb('b65b1d');
 pose({forward:.21,spread:.32,swing:.272,stride:.35});
 const tri=u=>1-Math.abs((u*4+.5)%2-1);
 body(deep,'Velvet',.133,.163,.029);
 limb([[-.005,.142,.115],[.018,.167,.138],[.091,.16,.146],[.152,.134,.132],[.198,.146,.135]],am,'Silk',24);
 const belt=(a,t,dr=0)=>{
  let r=.147+.027*t+.008*cos(PI*2*t)+dr;
  return V(r*sin(a),.193-.083*t-.064*t*cos(a*2),r*.934*cos(a));
 };
 grid('Print',44,6,(u,t)=>[belt((u-.5)*tau,t),white,tri(u),1-t]);
 for(let k of [.02,.84,.96]) grid('Metal',44,1,(u,v)=>[belt(u*tau,k+v*.046,.003),k===.84?bronze:gold]);
 const disc=(p,r,z=1)=>{
  oval(p,r,r,.0045,bronze,'Metal',0,8,3);
  oval(p.clone().add(V(0,0,z*.004)),r*.87,r*.88,.003,gold,'Metal',0,8,3);
  jewel(p.clone().add(V(0,0,z*.008)),r*.38,r*.43,cream)
 };
 const stone=(p,r,h,d=1)=>{
  oval(p,r,h,.013,gold,'Metal',0,9,4);
  oval(p.clone().add(V(0,0,d*.009)),r*.75,h*.77,.012,teal,'Gem',0,7,3);
  jewel(p.clone().add(V(-.003,h*.25,d*.019)),r*.22,h*.25,ice)
 }
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  for(let d of [-1,1]){
   for(let k of [0,1]){
    const points=[P(.01,.167,d*.169),P(.085,.097+.037*k,.164*d),P(.178,.119+.036*k,.046*d)];
    tube(points,.003,gold,'Metal',12,4);
    if(!k){const c=new T.CatmullRomCurve3(points);
    for(let j=1;j<6;j++){let p=c.getPoint(j/6);p.y-=.017;disc(p,.012,d)}}
   }
  }
  for(let j=0;j<4;j++){
    let i=j/3;
    tube([P(.12,.385-.046*i,.113),P(.101,.33-.058*i,.154),P(0,.314-.074*i,.169)],.0026,j%2?gold:cream,'Metal',12,4);
  }
  grid('Silk',6,9,(u,t)=>{
   const x=.158*(1-t)+.012*(u-.5)+.032*sin(t*PI),z=.126+.036*t-.013*cos(u*tau);
   return [P(x,.363-.172*t+.08*(u-.5),z),mix(sea,teal,u),u,t]
  });
  tube([P(.153,.412,.067),P(.151,.342,.136),P(.116,.277,.179),P(.041,.199,.159)],.007,gold,'Metal',16,6);
  for(let k=0;k<3;k++){
    const path=[P(.012,.115,.192),P(.08,.052-.018*k,.174),P(.19,.084-.014*k,.093)];
    tube(path,.0029,gold,'Metal',12,4)
  }
  // Three veil layers are swept clear of the legs on the back step.
  for(let k=0;k<2;k++){
   function fan(u,t,d=0){
    let a=.62+2.47*u+(.50-.18*k)*t-.24*k;
    let r=.17+t*(.177+.03*k+.027*cos(PI*6*u+2*t))+d, y=.14-t*(.137+.247*sin(PI*u*.84)+.022*cos(4*u*PI)-.061*k);
    return P(r*sin(a),y,r*.89*cos(a)-.085*t*t)
   }
   grid(k?'Lace':'Mist',26,8,(u,t)=>[fan(u,t),mix(k?plum:royal,k?orchid:teal,t),u,t,.35*t]);
   grid('Metal',26,1,(u,t)=>[fan(u,.983+t*.017,.001),k?cream:gold,u,t,.35]);
   grid('Jewel',1,8,(u,t)=>[fan(u*.009,t,.001),k?ice:gold,u,t,.35*t])
  }
  // Shoulder veil sweeps over each elbow and down into the train.
  const sweep=new T.CatmullRomCurve3([P(.115,.398,-.031),P(.259,.34,-.082),P(.323,.185,-.12),P(.374,.156,-.27),P(.356,.065,-.431),P(.199,-.16,-.465)]);
  const ribbon=(u,t)=>{let p=sweep.getPoint(t),a=t*5,w=.067+.07*sin(PI*t);p.x+=s*(u-.5)*w*cos(a);p.y+=(u-.5)*w*sin(a);p.z+=.019*sin(PI*2*u+t*3);return p};
  grid('Mist',6,20,(u,t)=>[ribbon(u,t),mix(teal,iris,t),u,t,.77*t*t]);
  for(let side of [0,.97])grid('Metal',1,20,(u,t)=>[ribbon(side+.03*u,t),cream,u,t,.77*t*t]);
  stone(P(.152,.354,.126),.025,.033)
 }
 for(const d of [-1,1]){
  for(let j=0;j<3;j++)tube([V(.142*d,.387,-.092),V(.094*d,.34-.032*j,-.164),V(0,.323-.044*j,-.169)],j?.0028:.0045,j===1?teal:gold,'Metal',10,4);
  tube([V(.145*d,.398,-.09),V(.16*d,.357,-.129),V(.114*d,.246,-.132),V(0,.187,-.153)],.011,teal,'Silk',12,5)
 }
 stone(V(0,.267,-.169),.03,.037,-1);
 jewel(V(0,.21,-.169),.009,.017,ice);
 stone(V(0,.149,.184),.037,.039);stone(V(0,.257,.171),.021,.029);
 for(let d of [-1,1]){
  grid('Print',14,6,(u,v)=>{
   const a=(u-.5)*(.92-.39*v),r=.176+.087*v;
   return [V(sin(a)*r,.099-.228*v+.069*v*Math.abs(u*2-1),d*(.017+r*cos(a))),white,u,1-v,.13*v]
  });
  stone(V(0,-.129,d*.278),.013,.023,d)
 }
 for(let s of [-1,1]){
  joint(av.arms[s>0?1:0],'Lantern cuff');
  limb([[-.226,.052,.052,0,.016],[-.12,.056],[-.032,.064],[.019,.058],[.043,.015]],sea,'Silk',14);
  grid('Print',22,8,(u,t)=>{
    let a=(u-.5)*tau,r=.055+.046*sin(PI*t)+.009*cos(7*a+t)*sin(t*PI);
    return [V(r*sin(a),-.163+.167*t,r*cos(a)),white,u,t]
  });
  for(let k of [-.224,-.197,-.169,-.006]){
   const r=k<-.18?.058:.071;
   const c=k<-.22?.015:k<-.19?.003:0;
   limb([[k,r,r,0,c],[k+.005,r+.004,r+.004,0,c],[k+.018,r,r,0,.54*c],[k+.02,r-.008,r-.008,0,.54*c]],gold,'Metal',14);
  }
  stone(V(0,-.157,.066),.015,.021);
  joint(av.legs[s>0?1:0],'Embroidered sirwal');
  grid('Print',28,11,(u,t)=>{
   const a=(u-.5)*tau,k=pow(Math.max(0,sin(PI*t)),.55);
   const f=cos(a*8+2*t)*.1;
   let r=.055+.09*k*(1+f),w=(.055+.088*k*(1+f))*(1-.43*Math.max(0,-sin(a)*s));
   return [V(sin(a)*w+s*k*.027,-.226+.294*t,r*cos(a)),white,u,t,.046*k]
  });
  limb([[-.26,.055],[-.225,.066],[-.214,.065],[-.203,.069]],gold,'Metal',16);
  limb([[-.226,.068],[-.209,.069]],teal,'Gem',16);
  const shoe=new T.CatmullRomCurve3([V(0,-.261,-.061),V(0,-.258,.005),V(0,-.27,.085),V(0,-.245,.14),V(0,-.216,.154)]);
  function slip(a,t,d=0){
    const curve=shoe.getPoint(t),n=shoe.getTangent(t);
    const r=.064*(.1+.9*sin(PI*pow(t,.63)))*(1-.77*t*t)+d;
    curve.x+=r*sin(a);curve.y+=.58*r*cos(a)*n.z;curve.z-=.58*r*cos(a)*n.y;
    return curve
  }
  grid('Velvet',16,12,(u,t)=>[slip(u*tau,t),mix(deep,plum,t)]);
  for(let d of [-1,1])grid('Metal',1,14,(u,t)=>[slip(d*(1.43+u*.28),t,.002),gold]);
  jewel(V(0,-.213,.155),.011,.012,ice);
 }
};
