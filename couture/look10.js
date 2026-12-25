// Keeper of the scales · linen sun pleats, embroidered apron and a broad faience collar.
window.Looks[10]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const gold=rgb('efb53c'),sil=rgb('ffee9c'),ink=rgb('101226'),coal=rgb('25283f'),ochre=rgb('c97926'),jade=rgb('00dac9'),aqua=rgb('73fff9'),lapis=rgb('134597'),sand=rgb('fdedce'),wine=rgb('bf3921');
 pose({spread:.29,swing:.35,stride:.34,forward:.148});
 body(ink,'Velvet',.137,.165,.015);
 function skirt(u,t,b=0){
   const a=u*tau,r=.155+.068*t+.011*t*t+.014*pow(t,.65)*cos(24*a)+b;
   return V(r*sin(a),.165-.281*t+.017*cos(2*a)*t,(r*.884+.008)*cos(a))
 }
 const dye=(a,b,t)=>mix(a,b,.5+.5*cos(t*tau*24));
 grid('Silk',96,7,(u,t)=>[skirt(u,t),dye(rgb('bea57b'),sand,u),u,t,.07*t]);
 for(let [v,h,col] of [[.793,.219,ink],[.81,.045,gold],[.865,.093,jade],[.95,.075,gold]])grid(col===jade?'Gem':'Metal',96,1,(u,t)=>[skirt(u,v+t*h,.004+v*.009),col,u,t,.07]);
 // Side drapes edged with contrasting braids.
 for(let side of [-1,1]){
  function drape(u,v,b=0){
   const a=side*(.376+u*2.75+v*(.25-.085*u)),r=.162+v*.16+.018*v*cos(8*PI*u)+b;
   return V(r*sin(a),.156-v*(.263+.10*sin(u*PI)+.103*u),r*.88*cos(a)-.089*v*u)
  }
  grid('Print',28,9,(u,t)=>[drape(u,t),white,.006+.486*u,1-t,.28*t*t]);
  for(let edge of [0,.987])grid('Metal',1,11,(u,t)=>[drape(edge+.013*u,t,.002),gold,u,t,.28*t*t]);
  grid('Metal',28,1,(u,t)=>[drape(u,.976+.026*t,.004),gold,u,t,.28]);
 }
 // Front sash with inlaid winged scarab.
 const panel=(u,t,b=0)=>{
    let x=u*2-1,r=.094+.046*t;
    return V(r*x,.15-(.352+.045*(1-Math.abs(x)))*t,.166-.025*x*x+.088*t+.006*cos(x*3.14)+b)
 };
 grid('Print',12,10,(u,t)=>[panel(u,t),white,.504+.49*u,.99-.97*t,.16*t*t]);
 for(let j of [0,.955])grid('Metal',1,10,(u,t)=>[panel(j+.045*u,t,.003),gold,u,t,.16*t*t]);
 grid('Metal',12,1,(u,t)=>[panel(u,.979+.026*t,.004),sil,u,t,.16]);
 for(let [h,r,col,key] of [[.111,.041,lapis,'Gem'],[.104,.012,gold,'Metal'],[.149,.013,gold,'Metal']]){
   limb([[h,.173,.156],[h+r,.174,.156]],col,key,36)
 }
 for(let i=-7;i<=7;i++){const a=i*.343;oval(V(.177*sin(a),.132,.159*cos(a)),.009,.014,.009,i%2?jade:gold,'Gem',0,6,3)}
 for(let [j,col] of [gold,ink,jade].entries())oval(V(0,.14,.189+.012*j),.065-.014*j,.057-.012*j,.017,col,j?'Gem':'Metal',0,14,6);
 // Usekh collar. Raised rows of hand-set lapis, carnelian and turquoise.
 const collar=(u,t,b=0)=>{
   const a=tau*u,c=cos(a),r=.091+.154*t+.005*sin(t*PI)+b;
   return V(r*sin(a),.437-t*(.041+.11*pow(Math.abs(c),2.8)+.03*c)-.017*sin(t*PI/2),r*.814*c)
 };
 grid('Metal',56,9,(u,t)=>[collar(u,t),gold]);
 for(let [i,col] of [jade,lapis,ink,lapis].entries()){
   let v=.116+.215*i;
   for(let j=0;j<36;j++)grid('Jewel',2,2,(u,t)=>{
    const p=collar((j+.05+.90*u)/36,v+.16*t,.005);p.y+=.004;
    return [p,(i===2&&j%3===1)?wine:i===2?jade:col]
   })
 }
 for(let j=0;j<32;j++){let a=(j+.5)/32,p=collar(a,1);jewel(p,.010,.020,j%2?jade:sil,.011)}
 const am=V(0,.243,.217);oval(am,.048,.056,.013,gold,'Metal',0,14,5);jewel(am.clone().add(V(0,0,.015)),.032,.044,aqua,.016);
 for(let s of [-1,1]){
   joint(av.arms[s===1?1:0],'Faience armlet');
   limb([[-.242,.047,.049,0,.028],[-.172,.056,.055,0,.013],[-.087,.056],[-.046,.068],[-.012,.077],[.027,.057],[.039,.019]],ink,'Velvet');
   const cuff=(h,w,c=.062)=>[h,w,w,0,Math.max(0,-.22*h-.023)];
   for(let [y,h,w,col,k] of [[-.234,.102,.065,lapis,'Silk'],[-.241,.016,.069,gold,'Metal'],[-.21,.015,.069,jade,'Gem'],[-.187,.017,.069,gold,'Metal'],[-.148,.02,.068,gold,'Metal'],[-.083,.022,.073,gold,'Metal'],[-.06,.065,.084,coal,'Silk'],[-.051,.017,.087,jade,'Gem'],[-.036,.016,.09,gold,'Metal']]){
    limb([cuff(y,w),cuff(y+h,w)],col,k,16)
   }
   oval(V(0,-.183,.092),.02,.026,.012,jade,'Gem',0,8,4);
   joint(av.legs[s===1?1:0],'Obsidian boot');boot(ink,coal,ink,-.064);
   for(let [y,r,col] of [[-.226,.061,gold],[-.189,.064,jade],[-.165,.065,gold],[-.094,.069,gold]])limb([[y,r],[y+.016,r]],col,'Metal',16);
   oval(V(0,-.266,.113),.048,.023,.013,ochre,'Metal',0,10,4);jewel(V(0,-.259,.127),.015,.015,jade);
 }
};
