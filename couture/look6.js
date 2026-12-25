// 翡翠森靈  ·  Lily-of-the-valley, split leaf skirt and translucent samara wings.
window.Looks[6]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const jade=rgb('167d59'),pine=rgb('09483d'),fern=rgb('438844'),mint=rgb('93eab4'),leaf=rgb('86c644'),
  chart=rgb('d8e86a'),cream=rgb('fff6d1'),snow=rgb('f7fff2'),gold=rgb('fabc50'),honey=rgb('ffdf77'),dew=rgb('80ffdf'),tobacco=rgb('91512a'),bark=rgb('522a26');
 const blend=(a,b,c,t)=>t<.5?mix(a,b,2*t):mix(b,c,2*t-1);
 const front=V(0,0,1),back=V(0,0,-1);
 const bot=(t,k)=>Math.max(0,sin(PI*t))**k;
 pose({spread:.344,forward:.335,swing:.275,stride:.29});
 // Tapered botanical blades with a raised midrib and ramifying veins.
 function blade(path,width,N,colors,key='Silk',drift=0,kind=0){
  const spline=new T.CatmullRomCurve3(path),n=kind?7:4,m=kind?6:4;
  const w=t=>t*t*drift;
  const fn=(u,t,h=0)=>{
   const p=spline.getPoint(t),axis=spline.getTangent(t),dir=N.clone().cross(axis).normalize(),normal=axis.clone().cross(dir).normalize();
   let d=u*2-1,extent=width*bot(t,.81)*(1.14-.27*t)*(.957+.043*cos(7*PI*t+.55*d));
   const bend=.19-.16*Math.abs(d)-.13*d*d+.043*cos(3*PI*d)*cos(3.6*t);
   return p.addScaledVector(dir,extent*d).addScaledVector(normal,extent*bend+h);
  };
  const coat=(u,t)=>blend(...colors,t).map(c=>c*(1-.14*Math.abs(2*u-1)+.09*cos(u*2*PI)));
  grid(key,m,n,(u,t)=>[fn(u,t),coat(u,t),u,t,w(t)]);
  if(!kind)return;
  grid('Jewel',1,n,(u,t)=>[fn(.48+.04*u,t,.0013),kind===2?cream:chart,u,t,w(t)]);

 }
 // A campanulate five-lobed flower. The bulb tapers then turns outward
 // at its curled rim, with a luminous throat viewed from underneath.
 function bell(p,r,tipping=0){
  function place(x,d,z){return p.clone().add(V((x*cos(tipping)+d*sin(tipping))*r,(x*sin(tipping)-d*cos(tipping))*r,z*r+.16*d*r))}
  const rows=[[0,.13],[.21,.67],[.67,.89],[1.15,.888],[1.4,.74],[1.57,1.018]];
  const shape=(a,t)=>{
   let [d,b]=rows[Math.round(t*5)];
   const lobe=cos(5*a);
   b+=.092*t*lobe;d+=.156*t**4*lobe;
   return place(b*sin(a),d,b*cos(a));
  };
  grid('Silk',15,5,(u,t)=>[shape(u*tau,t),blend(mint,snow,cream,t),u,t]);
  grid('Jewel',15,1,(u,v)=>[shape(u*tau,1).lerp(place(0,1.06,0),v),v?gold:cream,u,v]);
  oval(place(0,1.57,.06),r*.21,r*.28,r*.21,honey,'Glow',0,6,3);
  oval(p,.48*r,.28*r,.38*r,leaf,'Jewel',tipping,6,3);
 }
 // A brocade tunic and a fluted petal petticoat, shorter on the left.
 const suit=(a,t)=>{
  const r=.127+.015*cos(t*PI*.73)+.034*sin(PI*t)**1.7;
  return V(r*sin(a),.086+.335*t,.87*r*cos(a));
 };
 grid('Silk',32,6,(u,t)=>[suit((u-.5)*tau,t),blend(pine,jade,mint,t),u,t]);
 const petti=(a,t,b=0)=>{
  const q=cos(12*a+.72*t);
  const r=.143+.116*sin(.573*PI*t)+(.001+.009*t)*q+b;
  return V(sin(a)*r,.175-t*(.247-.032*sin(a)+.017*(1-cos(a))+.006*q),cos(a)*r*.876-.026*t*t);
 };
 for(let k=0;k<2;k++){
  grid('Print',24,7,(u,v)=>{
   const a=PI*(u-.5+k),t=1-v;
   return [petti(a,t),mix(snow,white,.5+.5*cos(12*a+.72*t)),u,v,.23*t*t];
  });
 }
 grid('Metal',48,1,(u,t)=>[petti(u*tau,.981+.02*t,.0014),honey,u,t,.23]);
 grid('Silk',80,3,(u,t)=>{
  const a=u*tau,q=cos(20*a+.8),p=petti(a,.91+.09*t,-.007+.007*q*t);
  p.y-=.019*t+.006*q*t;
  return [p,mix(mint,cream,t),u,t,.23];
 });
 // Asymmetric overlapping leaves roll around the hip in one direction.
 for(let i=0;i<9;i++){
  const a=(i-.1)*tau/9, A=a+.51, L=.205+.04*cos(2*a+.1)+.016*sin(a-.85)-.067*cos(a-.39);
  const at=(a,r,h)=>V(r*sin(a),h,.89*r*cos(a));
  const reach=.29+.017*sin(3*a)+.039*(1-cos(a))*.5;
  const path=[at(a,.141,.18),at(a+.075,.188,.126),at(a+.237,.271-.013*cos(a),.15-.56*L),at(A,reach,.18-L)];
  blade(path,.092,V(sin(a),.55,cos(a)),i%2?[pine,jade,leaf]:[jade,leaf,chart],'Silk',.23,1);
 }
 // Twining belt, lapel and collar with a spray of tiny white bells.
 for(let k=0;k<2;k++){
  const fun=(a,v)=>{
   const r=.167+.019*(1-v)+.006*k;
   return V(r*sin(a),.162+.052*v+.015*sin(a*2+.4)+(k?.018*cos(a+.5):0),.934*r*cos(a));
  };
  grid(k?'Silk':'Metal',32,2,(u,v)=>[fun(u*tau,v),k?mix(jade,mint,v):gold,u,v]);
  grid('Metal',32,1,(u,v)=>[fun(u*tau,.915+.085*v),honey]);
 }
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  blade([P(.021,.408,.082),P(.122,.382,.108),P(.221,.314,.083),P(.254,.281,.04)],.054,V(s*.5,.68,.72),[cream,chart,leaf],'Silk',.06,1);
  blade([P(.139,.382,.065),P(.115,.352,.132),P(.043,.299,.168),P(.003,.226,.174)],.047,front,[jade,mint,cream],'Silk',.03,1);
  for(let i=0;i<5;i++){
   const a=i*.219+.11;
   jewel(V(s*.143*sin(a),.334+.029*a,.144*cos(a)+.014),.007,.008,cream)
  }
  tube([P(.097,.358,.095),P(.121,.281,.115),P(.106,.222,.109),P(.067,.187,.123)],.005,gold,'Metal',9,4);
  blade([P(.02,.375,-.096),P(.1,.36,-.135),P(.18,.311,-.113),P(.243,.303,-.051)],.054,V(s*.4,.6,-.9),[cream,chart,leaf],'Silk',.04,1);
 }
 // Two sprays, composed on opposite diagonals rather than mirrored.
 oval(V(0,.332,.157),.014,.019,.011,honey,'Jewel',0,7,3);
 const vine=[V(.121,.364,.119),V(.089,.331,.158),V(.018,.293,.172),V(-.069,.244,.173),V(-.101,.214,.145),V(-.061,.188,.172),V(.052,.16,.195),V(.16,.108,.201),V(.207,.042,.185)];
 tube(vine,.0048,gold,'Metal',21,5);
 for(let [i,k] of [[1,.022],[2,.026],[3,.019],[6,.023],[7,.03],[8,.021]]){
  const a=vine[i],s=i===3||i===7?-1:1,p=a.clone().add(V(s*.016,-.018,.014));
  tube([a,a.clone().add(V(s*.012,0,.009)),p],.0037,leaf,'Silk',5,4);
  bell(p,k,s*.26);
 }
 oval(V(-.037,.189,.184),.032,.044,.018,gold,'Metal',-.37,9,4);
 oval(V(-.037,.189,.194),.023,.032,.021,dew,'Gem',-.37,8,4);
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  // Short puff sleeves, close-fitting gauntlets, blossom cuffs.
  joint(av.arms[s>0?1:0],'Bell sleeve');
  limb([[-.233,.054,.059,0,.020],[-.19,.052,.059,0,.014],[-.145,.058,.063,0,.005],[-.115,.058],[-.069,.055],[-.011,.052]],(v,a)=>blend(jade,mint,cream,v),'Silk',12);
  const puff=(a,t)=>{
   const r=.009+.063*bot(t*.8,.61)+.008*bot(t,.9)+.009*cos(6*a)*t;
   return P(r*sin(a),.042-t*(.172+.019*cos(6*a)),r*cos(a));
  };
  grid('Silk',24,5,(u,t)=>[puff(tau*u,t),blend(leaf,snow,cream,t),u,t]);
  grid('Jewel',24,1,(u,t)=>[puff(tau*u,.964+.036*t),honey]);
  limb([[-.238,.053,.056,0,.022],[-.231,.057,.061,0,.021],[-.211,.056,.062,0,.02],[-.207,.052,.060,0,.018]],(t,a)=>blend(honey,jade,gold,t),'Metal',12);
  for(let k=0;k<3;k++)blade([P(.009,.021,.012),P(.042,.018,.044-.031*k),P(.084,-.049,.06-.054*k)],.025,V(s*.6,1,.7-k*.7),[pine,leaf,chart],'Silk',.06,0);
  oval(P(.018,-.224,.079),.015,.016,.009,dew,'Gem',0,6,3);
  joint(av.legs[s>0?1:0],'Leaf boot');
  limb([[-.2,.044],[-.128,.054],[.01,.059],[.034,.057]],cream,'Silk',12);
  limb([[-.28,.05,.052,0,.011],[-.246,.056,.057,0,.009],[-.22,.056,.055],[-.164,.062,.061],[-.149,.068,.062]],
   (t,a)=>blend(bark,tobacco,pine,t),'Velvet',16);
  // Upturned curled toe, rather than a round generic shoe.
  const toe=(a,t)=>{
   const r=.067*bot(t,.55)*(1.24-.62*t);
   return P(.022*t*t+r*cos(a),-.269+.65*r*sin(a)+.066*t**4,-.068+.221*t);
  };
  grid('Silk',14,8,(u,t)=>[toe(tau*u,t),blend(jade,fern,leaf,t),u,t]);
  oval(V(0,-.302,.016),.065,.018,.082,bark,'Velvet',0,12,4);
  oval(toe(0,1),.015,.016,.015,honey,'Metal',0,7,4);
  limb([[-.176,.066],[-.165,.074],[-.147,.074],[-.143,.067]],(t,a)=>blend(gold,leaf,chart,t),'Jewel',14);
  for(let k of [-1,1])blade([P(.006,-.211,.061),P(.033*k,-.168,.065),P(.07*k,-.122,.04)],.024,front,[jade,leaf,chart],'Silk',.03,0);
  oval(P(.004,-.178,.064),.014,.016,.011,honey,'Metal',0,6,3);
 }
};
