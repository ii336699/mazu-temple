// 白玉聽雨 — translucent hand-shaped magnolias, underglaze blue tips, gold pins and rain chains.
window.Hats[4]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const cobalt=rgb('18388b'),corn=rgb('5988d3'),ice=rgb('dceefe'),milk=rgb('fffcf4'),jade=rgb('50cbbd'),gold=rgb('e7b659'),honey=rgb('ffe7a3'),slate=rgb('236386');
 // Each blossom sits in its own tangent plane. Inner petals roll towards the stamens.
 function magnolia(p,r,az,tilt,k){
  const N=V(sin(az)*cos(tilt),sin(tilt),cos(az)*cos(tilt)),U=V(cos(az),0,-sin(az)),W=N.clone().cross(U);
  for(let i=0;i<k;i++){
   const inner=i>=6,a=tau*i/6+(inner?.51:.02),L=inner?.68:1;
   grid('Jewel',r>.1&&!inner?5:4,r>.1?6:5,(u,t)=>{
    const v=u*2-1;
    const x=v*sin(PI*t*.89)**.62*r*L*.387,y=r*L*t*(1-.126*v*v);
    const z=r*(.053+(inner?.34:.21)*t+.24*sin(PI*t)+.17*v*v*t+.062*t*t*cos(a*3)+(inner?.149:0));
    const base=mix(inner?corn:cobalt,ice,Math.min(1,t*1.32));
    return [p.clone().addScaledVector(U,x*cos(a)-y*sin(a)).addScaledVector(W,y*cos(a)+x*sin(a)).addScaledVector(N,z),
      mix(base,milk,.74*t-.14*v*v*t)]
   })
  }
  const bud=p.clone().addScaledVector(N,.586*r);
  oval(bud,.173*r,.16*r,.165*r,gold,'Metal',0,8,4);
  for(let j=0;j<6;j++)jewel(bud.clone().addScaledVector(N,.13*r).addScaledVector(U,.12*r*sin(j*PI/3)).addScaledVector(W,.12*r*cos(j*PI/3)),.045*r,.079*r,honey)
 }
 // Curved twig crosses the parting, follows the temple and disappears behind the ear.
 const branch=[V(-.258,.168,.063),V(-.168,.236,.196),V(-.031,.272,.213),V(.126,.255,.209),V(.239,.199,.184),V(.32,.133,.015),V(.223,.107,-.242),V(.064,.167,-.29)];
 tube(branch,t=>.004+.006*sin(PI*t),gold,'Metal',26,5);
 const leaf=(p,q,az,w,alt=false)=>{
  const axis=q.clone().sub(p).normalize(),N=V(sin(az),.64,cos(az)).normalize(),S=axis.clone().cross(N).normalize();
  const blade=(u,t,d=0)=>{
   const h=u*2-1,f=sin(PI*t)**.75;
   return p.clone().lerp(q,t).addScaledVector(S,f*w*h).addScaledVector(N,.028*f+.021*t*t-.015*f*Math.abs(h)+d)
  };
  grid('Jewel',2,7,(u,t)=>[blade(u,t),mix(alt?slate:cobalt,alt?jade:corn,.64*t+.25*u)]);
  grid('Metal',1,7,(u,t)=>[blade(.48+.04*u,t,.002),honey]);
 };
 const base=V(.242,.2,.185);
 for(let [x,y,z,az,b] of [[.328,.355,-.062,1.32,1],[.407,.248,.036,1.08,0],[.367,.137,.022,1.27,1],[.041,.328,.176,.4,0],[.062,.196,.271,.36,1]]){
  leaf(base,V(x,y,z),az,.044,b)
 }
 leaf(V(-.148,.257,.217),V(-.259,.19,.134),-.76,.028,true);
 leaf(V(-.149,.263,.213),V(-.038,.313,.156),-.47,.025);
 // Two tapered hairpins and enamel drops suspended from the taller finials.
 for(let j=0;j<2;j++){
  const top=V(.363+.063*j,.37-.082*j,-.144+.122*j);
  tube([V(.117,.15,.057),V(.296,.266-.055*j,-.039+j*.063),top],t=>.0045+.003*t,gold,'Metal',7,4);
  oval(top,.018,.021,.018,gold,'Metal',0,7,4);
  jewel(top.clone().add(V(.019,.014,0)),.018,.036,j?jade:corn);
  const q=V(top.x+.009,.061-.064*j,top.z-.005);
  thread([top,V(q.x+.004,.192,q.z),q],13,V(.7,0,.71));
  oval(q,.016,.017,.016,gold,'Metal',0,7,4);
  jewel(q.clone().add(V(0,-.045,0)),.019,.044,j?corn:jade)
 }
 magnolia(base,.122,.728,.46,12);
 magnolia(V(.156,.286,.192),.082,.456,.68,9);
 magnolia(V(.303,.153,.049),.072,1.125,.16,9);
 magnolia(V(-.153,.249,.222),.055,-.54,.65,6);
 magnolia(V(.198,.126,-.271),.077,2.59,.28,9);
 thread([V(-.156,.244,.228),V(-.05,.199,.28),V(.089,.19,.273),base],14,V(0,.25,1));
 thread([V(.213,.139,-.273),V(.03,.031,-.356),V(-.177,.094,-.316),V(-.226,.164,-.217)],17,V(0,0,-1));
 const knot=V(-.226,.164,-.217);
 oval(knot,.024,.024,.024,gold,'Metal',0,8,4);
 jewel(V(-.24,.166,-.235),.013,.021,jade);
 thread([knot,V(-.276,.209,-.105),V(-.258,.168,.063)],6,V(-1,0,0));
 for(let i=0;i<3;i++){
  const p=V(.304+.018*i,.157-.021*i,.164-.054*i),q=V(p.x+.013,-.012-.052*i,p.z+.005);
  thread([base,p,q],10,V(.59,0,.81));
  oval(q,.013,.013,.013,honey,'Metal',0,7,3);
  jewel(q.clone().add(V(0,-.036,0)),.016,.037,i%2?corn:jade)
 }
};
// 青花雙燕 — folded paper leaf with pierced ribs, a porcelain pivot and looped tassels.
window.Backs[4]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const ink=rgb('152455'),cobalt=rgb('2156ac'),sky=rgb('b4defc'),jade=rgb('62ddcb'),gilt=rgb('ecc069'),silver=rgb('ebf6ff');
 const n=18;
 function leaf(u,t,d=0){
  const a=(u-.5)*2.928,r=.023+.488*t,fold=cos(tau*n*u);
  return V(sin(a)*r,.103+r*cos(a),-.215-.238*t+.043*t*sin(a)**2-.023*t*fold-d)
 }
 // Radial folds share the continuous painting, never mirrored at a rib.
 grid('Print',n*4,3,(u,t)=>{
  const k=.31+.69*t;
  const a=(u-.5)*2.928;return [leaf(u,k),white,.5-.495*k*sin(a),.03+.789*k*cos(a)]
 });
 for(let [k,w] of [[.302,.021],[.949,.051]]){
  grid('Silk',n*4,1,(u,t)=>[leaf(u,k+w*t,.003),ink]);
  grid('Metal',n*4,1,(u,t)=>[leaf(u,k+.006+.01*t,.005),gilt])
 }
 for(let i=0;i<=n;i++){
  const u=i/n,p=leaf(u,.94,.005);
  const rib=(v,t)=>leaf(u+(.5-v)*(.015-.009*t),t,.006);
  grid('Metal',2,4,(v,t)=>[rib(v,t*(i%2?.31:1)),mix(gilt,silver,t)]);
  if(i%2===0){
   jewel(p,.01,.015,jade);
   grid('Metal',2,5,(v,t)=>[leaf(u+(v-.5)*(.044*sin(PI*t)**.76),.056+.235*t,.008),gilt]);
   grid('Jewel',2,4,(v,t)=>[leaf(u+(v-.5)*(.024*sin(PI*t)**.76),.096+.146*t,.011),cobalt]);
  }
 }
 for(let s of [-1,1]){
  const side=s===1?1:0;
  tube([V(0,.111,-.224),leaf(side,.39,.013),leaf(side,.78,.013),leaf(side,1,.013)],t=>.014-.005*t,ink,'Velvet',8,5);
  let p=leaf(side,.917,.03);
  oval(p,.019,.018,.019,gilt,'Metal',0,8,4);
  const q=p.clone().add(V(0,-.105,0));
  thread([p,p.clone().add(V(.011*s,-.047,-.009)),q],6);
  jewel(q,.017,.032,jade);
  grid('Silk',12,3,(u,t)=>{
   const a=tau*u,r=.008+.019*t+.003*t*sin(6*a);
   return [q.clone().add(V(r*sin(a)+.017*s*t*t,-.029-.112*t,r*cos(a))),mix(ink,cobalt,t),u,t,.25*t]
  });
  thread([V(0,.081,-.268),V(s*.119,.041,-.292),V(s*.209,.083,-.31),leaf(.5+s*.417,.57,.014)],14,V(.23*s,0,-1));
  jewel(V(s*.126,.03,-.293),.01,.021,jade)
 }
 // The centre hinge is a carved eight-lobed blossom.
 for(let i=0;i<8;i++){
  const a=PI*i/4;
  grid('Jewel',4,4,(u,t)=>{
   const x=.079*t-.008*t*(2*u-1)**2,y=.034*(2*u-1)*sin(2.53*t)**.72;
   return [V(x*sin(a)+y*cos(a),.108+x*cos(a)-y*sin(a),-.26-.028*t-.021*sin(t*PI)+.007*cos(u*tau)),mix(cobalt,white,t)]
  })
 }
 oval(V(0,.112,-.308),.028,.028,.018,gilt,'Metal',0,9,4);
 oval(V(0,.112,-.321),.016,.018,.014,jade,'Gem',0,9,4);
};
