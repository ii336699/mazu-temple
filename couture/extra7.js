// The watchmaker · silk topper, jeweller's goggles, offset escapements.
window.Hats[7]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const gold=rgb('d99336'),copper=rgb('985424'),light=rgb('ffe495'),dark=rgb('29192a'),brown=rgb('532633'),cream=rgb('ffeacc'),jade=rgb('19b79e'),lake=rgb('0e5157'),wine=rgb('811435');
 const axis=new T.Group();axis.position.set(.070,.305,.026);axis.rotation.z=-.136;axis.rotation.x=.119;av.head.add(axis);joint(axis,'Velvet hat');
 limb([[-.042,.114],[-.033,.186],[-.016,.241],[.005,.244],[.021,.214],[.023,.165],[.042,.154],[.171,.173],[.199,.182],[.214,.169],[.219,.118],[.218,.001]],(t,a)=>mix(dark,brown,.31+.36*sin(a*4)),'Velvet',36);
 for(let [h,r] of [[-.011,.245],[.194,.183],[.111,.166],[.038,.161]])limb([[h,r],[h+.009,r+.002]],gold,'Metal',36);
 grid('Print',42,4,(u,t)=>[V(.166*sin(u*tau),.037+t*.073,.166*cos(u*tau)),white,.009+.482*(1-Math.abs((4*u)%2-1)),.011+.563*t]);
 for(let s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z);
  const lens=(a,r,z)=>P(.076+.94*sin(a)*r+.27*z,.078+cos(a)*r,.181+z-.31*r*sin(a));
  grid('Metal',22,6,(u,t)=>{const r=[.068,.078,.078,.07,.069,.061,.055][Math.round(t*6)];return [lens(tau*u,r,-.042+t*.084),t<.5?copper:gold]});
  grid('Gem',22,4,(u,t)=>[lens(tau*u,.056*t,.042+.015*(1-t*t)),mix(lake,jade,.34+.31*sin(tau*u))]);
  grid('Glow',9,1,(u,t)=>[lens(-1.39+u*1.16,.042+.006*t,.053),cream]);
  for(let i=0;i<6;i++)jewel(lens(i*PI/3,.068,.036),.006,.007,light,.007)
 }
 tube([V(-.021,.09,.211),V(0,.105,.218),V(.021,.09,.211)],.009,gold,'Metal',8,5);
 // Curled iridescent plumes, each following a different quill.
 for(let i=0;i<3;i++){
  const q=t=>V(-.134-(.079+.042*i)*t-.032*sin(t*PI),.053+(.193-i*.047)*t+.038*sin(t*PI),.093-.047*t-.093*t*t-i*.028);
  for(let s of [-1,1])grid('Silk',3,18,(u,t)=>{
   let p=q(t),w=s*.043*pow(Math.max(0,sin(PI*t)),.7)*u*(.89+.105*cos(t*PI*17));
   p.x+=w*(1-.19*i);p.y+=w*(.54+.28*i)+.036*u*sin(PI*t);p.z-=.018*u;
   return [p,mix(i===0?jade:i===1?cream:wine,i===0?lake:i===1?light:copper,.84*u),u,t,.101*t]
  });
  tube([q(0),q(.24),q(.62),q(1)],t=>.004*(1-t)+.0006,light,'Metal',12,4,t=>t*.101);
 }
 oval(V(-.16,.078,.11),.048,.046,.027,gold,'Metal',0,10,4);
 jewel(V(-.16,.078,.134),.031,.035,jade);
 for(let j of [0,1])thread([V(.033,.03,.23),V(.144,-.006-.029*j,.197),V(.224,-.012-.043*j,.091),V(.215,.015,-.06)],18)
};
window.Backs[7]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,joint,white,body,limb,boot,tube,oval,update,pose}){
 const gold=rgb('e2a13e'),copper=rgb('b06529'),cream=rgb('ffeec7'),light=rgb('ffdf86'),ink=rgb('2a1824'),jade=rgb('18ccac');
 const P=(a,r,d)=>V(r*sin(a),.146+r*cos(a),-.306-d);
 oval(V(0,.138,-.215),.157,.162,.124,ink,'Velvet',0,19,7);
 const profile=[[.174,-.089],[.214,-.076],[.236,-.046],[.236,.016],[.226,.044],[.206,.052],[.195,.042],[.193,.032]];
 grid('Metal',42,7,(u,t)=>{const [r,z]=profile[Math.round(t*7)];return [P(tau*u,r,z),mix(copper,gold,t)]});
 grid('Print',48,4,(u,t)=>[P(tau*u,.197*t,.036+.006*(1-t*t)),white,.751-.233*t*sin(u*tau),.519+.468*t*cos(u*tau)]);
 for(let k=0;k<24;k++)jewel(P(k*PI/12,.219,.046),.008,.008,k%6?light:jade,.007);
 for(let s of [-1,1]){
  const Q=(x,y,z)=>V(s*x,y,-z);
  tube([Q(.12,.32,.104),Q(.205,.32,.128),Q(.219,.24,.176),Q(.173,.142,.216)],.026,ink,'Velvet',10,6);
  tube([Q(.13,.261,.13),Q(.249,.1,.169),Q(.304,-.025,.278),Q(.201,-.081,.324),Q(.118,-.012,.339)],.006,gold,'Metal',20,5);
  jewel(Q(.276,-.066,.289),.02,.041,jade);
 }
 // Mechanical ruby on the crown and hinged suspension ring.
 for(let k=0;k<2;k++)grid('Metal',20,5,(u,t)=>{
  let r=(k?.068:.047)+.011*cos(t*tau);
  return [V(r*sin(tau*u),.416+r*cos(tau*u),-.344-.012*sin(t*tau)),k?gold:copper]
 });
 oval(V(0,.378,-.327),.045,.034,.029,gold,'Metal',0,14,5);
 jewel(V(0,.386,-.352),.031,.039,jade);
 // Moving second hand on a physical axle.
 const pin=new T.Group();pin.position.copy(P(0,0,.046));av.torso.add(pin);
 const hand=joint(pin,'Sweep seconds');update(t=>hand.rotation.z=t*tau/18);
 tube([V(0,-.044,0),V(0,0,0),V(0,.164,0)],t=>.0055-.0031*t,jade,'Metal',8,5);
 oval(V(0,0,-.006),.018,.018,.012,gold,'Metal',0,10,5);
 for(let i=0;i<2;i++){
  const s=i?1:-1;
  const pivot=new T.Group();pivot.position.set(s*.234,.11+s*.101,-.326);av.torso.add(pivot);
  const gear=joint(pivot,'Escapement');const r=i?.087:.075;
  update(t=>{gear.rotation.z=s*t*.5});
  const rim=(a,f,z)=>V(r*f*cos(a),r*f*sin(a),z);
  grid('Metal',48,4,(u,t)=>{
    let k=Math.round(u*48)%4,n=k===0||k===1?1:.824;
    return [rim(u*tau,[.585,n,n,.585,.585][Math.round(t*4)],t<.5||t===1?-.028:.001),t<.25?light:copper]
  });
  for(let m=0;m<5;m++)grid('Metal',1,1,(u,t)=>[rim((m+(u-.5)*.186)*tau/5,.05+.62*t,-.025),gold]);
  oval(V(0,0,-.022),.025,.025,.019,copper,'Metal',0,8,4);jewel(V(0,0,-.043),.017,.019,jade)
 }
};
