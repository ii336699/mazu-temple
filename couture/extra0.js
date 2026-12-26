// 鳳闕丹霞 • 兩隻鎏金小鳳各自銜著一線珠絡，鳳尾繞入鬢角的重瓣牡丹。
// The narrow centre of each vane and the two curved webs share vertices.
// The feather changes camber along its spine and rolls round its tip.
(()=>{
function tools({T,V,PI,tau,sin,cos,rgb,mix,grid,jewel,thread,tube,oval}){
 const wine=rgb('6d0d21'),cherry=rgb('a2101b'),red=rgb('e6231b'),flame=rgb('ff6820'),
       apricot=rgb('ff9c49'),bronze=rgb('b45112'),gold=rgb('f7aa35'),light=rgb('ffe29b'),
       pearl=rgb('fff9df'),coral=rgb('ff7562'),ink=rgb('300e19'),jade=rgb('19afa5');
 const clamp=t=>Math.min(1,Math.max(0,t));
 const stop=(a,b,c,t)=>t<.5?mix(a,b,clamp(2*t)):mix(b,c,clamp(2*t-1));
 function plume(pts,w,tones,normal,n=11,drift=.1,twist=.4,kind='Silk',shaft=true){
  const path=new T.CatmullRomCurve3(pts),a=[];
  for(let i=0;i<=n;i++){
   const t=i/n,F=path.getTangent(t),P=path.getPoint(t);
   const S=F.clone().cross(normal).normalize().applyAxisAngle(F,twist*(t*t-.24));
   const N=S.clone().cross(F).normalize();
   a.push([P,S,N]);
  }
  function vane(u,t){
   const [P,S,N]=a[Math.round(n*t)],f=sin(PI*t)**.69*(1.02-.58*t+.11*sin(PI*t*2));
   const x=2*u-1,b=Math.abs(x),breadth=w*f;
   const p=P.clone().addScaledVector(S,x*breadth*(1+.12*x))
    .addScaledVector(N,breadth*(.33-.59*b+.103*b*b+.09*x*sin(PI*t)));
   let dye=stop(...tones,t+.092*b-.036*x);
   dye=mix(dye,light,.19*b*b+.047*(1+x));
   return [p,dye,u,t,t*t*drift]
  }
  if(!shaft){grid(kind,4,n,vane);return}
  for(let k of [0,.521])grid(kind,2,n,(u,t)=>vane(k+.479*u,t));
  grid('Metal',1,n,(u,t)=>{
   const v=vane(.479+u*.042,t);v[1]=mix(gold,light,t);return v
  })
 }
 function bloom(p,r,N,layers=3){
  N=N.clone().normalize();
  const X=V(0,1,0).cross(N).normalize(),Y=N.clone().cross(X);
  for(let j=0;j<layers;j++)for(let i=0;i<[6,4,3][j];i++){
   const az=tau*i/[6,4,3][j]+j*1.82+.17,scale=(1-.246*j)*(1+.08*cos(i*7.2+j));
   const A=X.clone().multiplyScalar(cos(az)).addScaledVector(Y,sin(az));
   const B=X.clone().multiplyScalar(-sin(az)).addScaledVector(Y,cos(az));
   grid('Silk',layers===3?6:4,j===0?4:3,(u,t)=>{
    const x=2*u-1,h=Math.abs(x),L=t*(1-.238*h*h+.027*cos(9*x+i)*t);
    const k=sin(PI*t*.793)**.72;
    const R=L*scale*r,side=(.65*x+.07)*k*r*scale;
    const lift=r*(.092*j+(.12+.073*j)*t+.34*sin(t*PI*.86)+.11*x*x*t+.094*cos(7*x+i)*t*t-.12*t*t*t);
    const col=stop(wine,red,j>1?apricot:coral,t*.87+.065*x+.029*j);
    return [p.clone().addScaledVector(A,R).addScaledVector(B,side).addScaledVector(N,lift),col]
   })
  }
  for(let k=0;k<6;k++){
   const a=k*PI/3,P=p.clone().addScaledVector(N,r*.733).addScaledVector(X,.104*r*cos(a)).addScaledVector(Y,.104*r*sin(a));
   jewel(P,r*.056,r*.077,k%2?light:gold)
  }
 }
 function teardrop(p,r,h,col,t=0){
  grid('Jewel',6,3,(u,v)=>{
   const breadth=r*sin(PI*v)**.63*(1.2-.57*v),a=u*tau;
   return [p.clone().add(V(breadth*sin(a),h*(v-.5),breadth*cos(a))),mix(col,pearl,.26*(1-v)),u,v,t]
  })
 }
 return {wine,cherry,red,flame,apricot,bronze,gold,light,pearl,coral,ink,jade,clamp,stop,plume,bloom,teardrop}
}
window.Hats[0]=function(api){
 const {T,V,PI,tau,sin,cos,mix,grid,band,jewel,thread,tube,oval}=api;
 const {wine,cherry,red,flame,apricot,bronze,gold,light,pearl,coral,ink,jade,clamp,stop,plume,bloom,teardrop}=tools(api);
 for(const s of [-1,1]){
  const P=(x,y,z)=>V(s*x,y,z),normal=P(.21,.29,1);
  // Fitted hair wire, hidden under the flowers. The lower loops follow the braid.
  const bridge=[P(0,.254,.303),P(.134,.267,.26),P(.262,.212,.168),P(.33,.237,-.035),P(.266,.238,-.214),P(.135,.268,-.248),P(0,.281,-.251)];
  tube(bridge,.0066,gold,'Metal',16,4);
  thread([P(.301,.185,.111),P(.351,.136,-.003),P(.353,.14,-.131),P(.259,.218,-.226)],16,P(1,0,-.13));
  thread([P(.278,.236,-.203),P(.179,.164,-.277),P(.098,.177,-.298),P(0,.229,-.296)],13,P(.44,.27,-1));
  tube([P(.281,.231,-.209),P(.168,.221,-.257),P(.084,.251,-.272),P(.06,.278,-.259),P(.095,.285,-.239),P(.112,.266,-.24)],t=>.0046-.002*t,gold,'Metal',13,4);
  teardrop(P(.158,.14,-.282),.01,.034,pearl);
  // Each phoenix has a single rising neck profile, full breast, swept brow,
  // curved beak, a corneal highlight and three fine curling crest feathers.
  const neck=new T.CatmullRomCurve3([
   P(.192,.272,.246),P(.139,.25,.277),P(.095,.256,.304),P(.071,.303,.311),
   P(.118,.36,.283),P(.114,.401,.242),P(.084,.419,.244),P(.052,.411,.261)
  ]);
  const radii=[.004,.028,.04,.028,.018,.023,.036,.011];
  grid('Metal',8,21,(u,t)=>{
   const i=Math.min(6,Math.floor(7*t)),r=radii[i]+(radii[i+1]-radii[i])*(7*t-i),a=tau*u;
   const F=neck.getTangent(t),U=F.clone().cross(V(0,0,1)).normalize(),W=U.clone().cross(F);
   const p=neck.getPoint(t).addScaledVector(U,r*cos(a)).addScaledVector(W,r*sin(a)*.81);
   return [p,stop(bronze,gold,light,.22+.4*t+.19*sin(a)+.09*cos(a))]
  });
  const beak=[P(.063,.415,.255),P(.043,.412,.269),P(.029,.395,.274),P(.018,.377,.276)];
  tube(beak,t=>.0138*(1-t**1.24)+.0007,t=>mix(bronze,light,t),'Metal',7,5);
  oval(P(.073,.421,.271),.0097,.009,.0064,ink,'Velvet',0,8,4);
  jewel(P(.071,.424,.277),.0027,.0031,pearl);
  band([P(.061,.429,.267),P(.082,.434,.274),P(.106,.434,.267),P(.143,.449,.233)],
     t=>.008*sin(t*PI)**.66,cherry,9,'Silk',normal);
  for(let i=0;i<3;i++){
   const a=i*.5;
   plume([P(.081,.434,.245),P(.115,.457-.021*a,.221),P(.152,.457-.028*a,.194),
    P(.193+.033*a,.48-.058*a,.157),P(.202+.11*a,.535-.133*a,.119-.026*a)],
    .015+.004*a,[red,i===1?flame:gold,light],normal,9,.08,-.19,'Metal',false);
  }
  // Paired, rolled wing coverts on the miniature birds.
  for(let i=0;i<5;i++){
   const a=i/4;
   plume([P(.077,.268,.327),P(.14,.318-.061*a,.291+.009*a),P(.206,.345-.067*a,.228),
    P(.242+.089*a,.399-.098*a,.13-.031*a),P(.219+.143*a,.468-.198*a,.079-.16*a)],
    .024+.006*sin(a*PI),[bronze,a>.5?flame:gold,light],P(.64,.13,1),10,.105,-.33*s,'Metal')
  }
  for(let k=0;k<3;k++){
   const a=k/2;
   plume([P(.072,.276,.33),P(.128,.266+.023*a,.321),P(.164,.27+.037*a,.292),P(.202+.021*a,.302+.045*a,.251)],
    .014,[cherry,red,apricot],normal,6,.03,.15,'Silk',false)
  }
  // Chased gold filaments make open S-shaped cloud curls instead of a solid band.
  tube([P(.098,.286,.321),P(.164,.374,.283),P(.247,.392,.185),P(.282,.347,.158),P(.252,.333,.204),P(.239,.352,.193)],t=>.0043-.002*t,gold,'Metal',16,4);
  jewel(P(.238,.351,.195),.009,.012,pearl);
  tube([P(.257,.235,.19),P(.331,.264,.12),P(.381,.333,.04),P(.363,.35,.021),P(.349,.34,.014),P(.347,.317,.014)],t=>.0048-.0026*t,gold,'Metal',18,4);
  jewel(P(.347,.317,.014),.011,.013,pearl);
  // Moutan peonies lie over the two bird tails at the temples.
  const flower=P(.272,.209,.186);
  bloom(flower,.106,P(.643,.265,.81));
  for(let i=0;i<3;i++){
   const a=i*.5;
   plume([flower,P(.324,.197+.047*a,.119),P(.354,.222+.053*a,.045),P(.362,.261+.055*a,-.044-.038*a),
     P(.293,.249+.062*a,-.187-.017*a)],.02,[bronze,gold,light],P(.93,.25,.27),9,.03,.27*s,'Metal',false)
  }
  // Strings hang between fixed points with a little slack, each tassel has
  // separate strands and a curved, parted hem.
  thread([P(0,.243,.338),P(.087,.212,.313),P(.185,.197,.269),P(.262,.22,.209)],13,P(.38,.2,1));
  thread([P(.095,.234,.321),P(.137,.184,.309),P(.211,.161,.26),flower],10,P(.5,.2,1));
  for(let j=0;j<3;j++){
   const x=.326+.022*j,z=.163-.065*j;
   const end=P(x,.049-.047*j,z);
   const start=P(x,.219,z);
   thread([flower,start,P(x+.008,.126,z+.006),end],8+j,P(.71,0,.74));
   for(let k=1;k<=3;k++)jewel(start.clone().lerp(end,.255*k),.007,.009,k===2?gold:pearl);
   if(j!==1){
    teardrop(end,.013,.044,j?jade:pearl);
    continue
   }
   oval(end,.014,.017,.014,gold,'Metal',0,7,3);
   teardrop(P(x,end.y+.022,z),.012,.033,cherry);
   for(let k=-2;k<=2;k++){
    const controls=[P(x,end.y-.009,z),P(x+.006*k,end.y-.038,z+.004*cos(k*2)),
     P(x+.009*k+.004,end.y-.085,z-.011+.008*sin(k)),P(x+.013*k-.006,end.y-.151+.009*k*k,z-.024+.011*sin(k))];
    band(controls,t=>.0135*sin(t*PI*.96)**.39,t=>stop(wine,k%2?red:cherry,coral,t),7,'Silk',P(.5,0,1),t=>.46*t*t)
   }
  }
 }
 // Pearl of the rising sun, suspended between the beaks.
 oval(V(0,.36,.278),.025,.027,.024,t=>mix(cherry,flame,t),'Gem',0,10,5);
 tube([V(0,.364,.278),V(0,.301,.303),V(0,.239,.336),V(0,.183,.344)],.0026,gold,'Metal',8,4);
 for(let k=0;k<4;k++)jewel(V(0,.326-.037*k,.291+.016*k),.007,.008,k%2?gold:pearl);
 teardrop(V(0,.178,.346),.014,.046,pearl);
 bloom(V(0,.24,-.279),.066,V(0,.42,-1),2)
};
// 牡丹琵琶 • Ribs of rosewood, a paulownia soundboard and nacre flowers.
// u is transverse to the strings, v follows the fingerboard, z faces outwards.
window.Backs[0]=function(api){
 const {T,V,PI,tau,sin,cos,rgb,mix,grid,band,jewel,thread,tube,oval}=api;
 const {wine,cherry,red,flame,apricot,bronze,gold,light,pearl,coral,ink,jade,clamp,stop,bloom,teardrop}=tools(api);
 const wood=rgb('713226'),black=rgb('321724'),honey=rgb('e08546'),cream=rgb('ffe294'),mint=rgb('9affd0'),teal=rgb('146765');
 const a=.794,C=cos(a),S=sin(a),N=V(0,.04,-1),X=V(-C,-S,-.04*S),Y=V(-S,C,.04*C);
 const P=(u,v,z=0)=>V(.10,.164,-.395).addScaledVector(X,u).addScaledVector(Y,v).addScaledVector(N,z);
 const path=(A,d)=>A.map(([x,y,z=d])=>P(x,y,z));
 // Two short straps cradle the instrument against the upper back.
 for(let s of [-1,1]){
  const pts=[V(.135*s,.366,-.071),V(.135*s,.297,-.183),P(s*.065,.143,-.146),P(s*.068,.143,-.088)];
  tube(pts,.022,wine,'Silk',9,5);
  tube(pts.map(p=>p.clone().add(V(.011*s,.017,-.004))),.0045,gold,'Metal',7,4)
 }
 // Cross sections from the tail block to the bent peg box.
 const rows=[
  [-.207,0,.01],[-.201,.048,.036],[-.181,.095,.069],[-.151,.13,.089],
  [-.106,.158,.109],[-.053,.172,.124],[.002,.171,.123],[.054,.158,.117],
  [.112,.134,.096],[.17,.105,.078],[.211,.081,.068],[.25,.063,.062],
  [.299,.05,.056],[.343,.047,.052],[.446,.043,.05],[.544,.038,.046],
  [.608,.037,.044],[.644,.044,.046,-.003],[.70,.05,.047,-.028],
  [.772,.048,.044,-.053],[.807,.04,.042,-.064],[.835,.016,.028,-.068],[.837,0,.011,-.067]
 ];
 function face(u,t,h=0){
  const [v,w,d,z=0]=rows[Math.round(t*(rows.length-1))];
  return P(u*w,v,z+h)
 }
 const m=rows.length-1;
 grid('Silk',16,m,(u,t)=>{
  const x=2*u-1,b=Math.abs(x),v=rows[Math.round(t*m)][0];
  const grain=.055*sin(51*x+sin(11*v))+.025*cos(33*x+.6*sin(21*v));
  const col=v>=.299?mix(black,wood,.17+.42*b):stop(honey,cream,bronze,.57+.419*b*b+.091*Math.cos(v*8)+grain);
  return [face(x,t),col]
 });
 grid('Silk',14,m,(u,t)=>{
  const [v,w,d,z=0]=rows[Math.round(t*m)],b=u*PI;
  const color=stop(black,wood,honey,.19+.22*sin(b)+.125*cos(18*b));
  return [P(cos(b)*w,v,z-.024-d*sin(b)**.84),color]
 });
 for(const s of [-1,1]){
  grid('Metal',2,m,(u,t)=>[face(s,t,-.024*u),stop(bronze,gold,light,sin(PI*u))]);
  for(const [off,width,c,height] of [[.917,.084,wood,.001],[.934,.041,gold,.002],[.886,.012,bronze,.001]]){
   grid('Metal',1,m,(u,t)=>[face(s*(off+width*u),t,height),c])
  }
 }
 // Moon-shaped sound holes cut into the upper soundboard; twin scalloped gilt edges.
 for(const s of [-1,1]){
  const hole=(u,t,h=0)=>P(s*(.089+.025*sin(PI*t)+u*.023*sin(PI*t)**.61-.023*t),.028+.106*t,.003+h);
  grid('Velvet',2,12,(u,t)=>[hole(u,t),ink]);
  for(const q of [0,.87])grid('Metal',1,12,(u,t)=>[hole(q+.13*u,t,.001),gold]);
 }
 // Low rosewood bridge and stepped, individually gilded frets.
 function bar(v,w,r,z,color){
  grid('Silk',8,4,(u,t)=>{
   const x=2*u-1,h=r*(1-.17*x*x)*(.88+.24*cos(x*PI*2)),theta=t*PI;
   return [P(x*w,v+h*cos(theta),.002+(z-.002)*sin(theta)**.44),mix(color,black,x*x*.42)]
  })
 }
 bar(-.109,.077,.022,.024,wood);
 tube(path([[-.067,-.111],[0,-.106],[.067,-.111]],.025),.0047,gold,'Metal',4,4);
 for(let j=0;j<11;j++){
  const t=j/10,v=.128+.501*(.66*t+.34*t*t);
  const w=.058-.021*t,r=.004+.004*t;
  grid('Metal',1,4,(u,a)=>[P((2*u-1)*w,v+cos(PI*a)*r,.002+.0125*sin(PI*a)),mix(bronze,cream,sin(PI*a))])
 }
 for(let j=0;j<4;j++){
  const x=j/3-.5;
  const dir=x>0?1:-1,high=j===1||j===2;
  const tune=.671+.075*(+high)+(dir>0?.029:0);
  const line=path([[.081*x,-.121,.014],[.077*x,-.109,.029],[.064*x,.14,.025],[.052*x,.624,.02]]);
  band([P(.052*x,.624,.02),P(.068*x,.655,.004),P(.049*dir,tune,-.012-(tune-.669)*.37),P(.064*dir,tune,-.034-(tune-.669)*.36)],.0033,light,7,'Metal',N);
  tube(line,.0025-j*.00024,j%2?cream:pearl,'Metal',6,4);
  jewel(line[0],.005,.005,light)
 }
 // Inlaid plum and peony scrolls, following the curve of the lower bout.
 for(const s of [-1,1]){
  const A=(x,y,z=.0056)=>P(s*x,y,z);
  const sprig=[A(.007,-.188),A(.066,-.166),A(.119,-.112),A(.107,-.051),A(.066,-.044),A(.052,-.01),A(.08,.015)];
  band(sprig,t=>.004+.006*sin(t*PI),wood,16,'Metal',N);
  band([A(.08,-.071),A(.119,-.057),A(.143,-.015),A(.142,.031)],.004,wood,8,'Metal',N);
  for(const [x,y,dy,dx] of [[.053,-.17,.019,-.033],[.065,-.166,.013,.033],[.121,-.095,.043,.02],[.072,-.049,.023,.029],[.14,-.012,.045,-.01],[.063,-.026,.063,-.009]]){
   grid('Jewel',2,4,(u,t)=>{
    const k=(u-.5)*sin(PI*t)*.022;
    return [A(x+dx*t+k+.003*sin(PI*t),y+dy*t+.55*k,.005+.003*sin(u*PI)),stop(teal,jade,mint,t)]
   })
  }
  function nacre(x,y,r){
   for(let j=0;j<5;j++){
    const a=j*tau/5+.13;
    grid('Jewel',3,3,(u,t)=>{
     const side=(u-.5)*1.35*r*sin(PI*t*.86)**.72,len=t*r*(1-.5*(2*u-1)**2);
     return [A(x+cos(a)*len-sin(a)*side,y+sin(a)*len+cos(a)*side,.008+.007*sin(t*PI)),stop(wine,coral,pearl,t)]
    })
   }
   jewel(A(x,y,.014),.008,.01,light)
  }
  nacre(.103,-.073,.044);nacre(.078,.011,.025);
 }
 // Four lateral tuning pegs with jade caps.
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const v=.671+.075*j+(s>0?.029:0),z=-.038-.026*j-(s>0?.011:0);
   grid('Metal',7,7,(u,t)=>{
    const k=Math.round(t*7),x=[.023,.051,.061,.073,.101,.114,.121,.123][k],r=[.009,.01,.017,.012,.023,.023,.015,0][k];
    return [P(s*x,v+r*sin(u*tau),z+r*cos(u*tau)),k===2||k>=5?gold:wood]
   });
   jewel(P(.124*s,v,z),.012,.012,jade)
  }
 }
 // Peony-topped crown in a pierced scroll setting, with a pendant of red silk.
 for(const s of [-1,1]){
  const curl=path([[.003,.788,-.064],[s*.048,.815,-.067],[s*.097,.829,-.072],[s*.108,.87,-.071],
    [s*.085,.89,-.07],[s*.068,.875,-.069],[s*.072,.858,-.067]]);
  tube(curl,t=>.009-.005*t,gold,'Metal',13,4);
  teardrop(curl[6],.009,.027,jade);
  const vine=path([[.011*s,.55,-.07],[.032*s,.631,-.068],[.014*s,.7,-.098],[.03*s,.786,-.119],[0,.84,-.1]]);
  band(vine,t=>.006*sin(PI*t)**.43,gold,13,'Metal',N);
 }
 const crown=P(0,.862,-.06);
 oval(P(0,.856,-.058),.049,.057,.021,gold,'Metal',0,9,4);
 bloom(crown,.087,N,3);
 bloom(crown.clone().add(V(0,0,.014)),.08,V(-.2,.08,1),2);
 // The knot rests against the neck; the tassel falls in gravity space.
 const knot=P(.104,.773,-.049),Q=(x,y,d)=>knot.clone().add(V(x,-y,-d));
 tube([P(.05,.757,-.056),Q(0,0,0),Q(-.038,.046,.03),Q(-.039,.11,.038)],.005,gold,'Metal',10,4);
 const q=Q(-.039,.11,.038);
 for(let s of [-1,1]){
  const d=(x,y)=>q.clone().add(V(s*x,-y,0));
  tube([d(0,-.009),d(.03,-.022),d(.041,.003),d(.021,.016),d(0,.029)],.006,red,'Silk',9,4)
 }
 oval(q,.019,.024,.017,jade,'Gem',0,8,4);
 teardrop(Q(-.039,.149,.038),.017,.042,gold);
 for(let k=-3;k<=3;k++){
  const pts=[Q(-.039,.161,.038),Q(-.039+.004*k,.186,.043),Q(-.039+.008*k,.247,.039-.005*cos(k)),Q(-.053+.011*k,.316-.003*k*k,.046+.011*sin(k))];
  band(pts,t=>.014*sin(t*PI*.96)**.39,t=>stop(wine,k%2?red:cherry,coral,t),8,'Silk',N,t=>.55*t*t)
 }
 // A narrow, folded ribbon tied at the peg box.
 for(let s of [0,1]){
  const silk=new T.CatmullRomCurve3([Q(.014,.017,-.034),Q(-.023,.109,-.064),Q(-.005,.219,-.041),
    Q(.102-.071*s,.346,-.001),Q(.13-.12*s,.433,.014),Q(.074-.097*s,.521+.047*s,.068),Q(.016-.069*s,.58+.049*s,.071),Q(.039-.086*s,.616+.05*s,.088)]);
  function curve(u,t){
   const tangent=silk.getTangent(t),across=tangent.clone().cross(N).normalize().applyAxisAngle(tangent,s*.8+sin(t*9)*.95);
   const w=(.021+.011*sin(t*PI))*(.76+.24*sin(t*PI*1.8));
   return [silk.getPoint(t).addScaledVector(across,(2*u-1)*w),stop(wine,s?red:cherry,flame,t),u,t,.55*t*t]
  }
  grid('Silk',1,24,curve);
  for(let b of [0,.914])grid('Metal',1,24,(u,t)=>{const v=curve(b+.086*u,t);v[1]=gold;return v})
 }
};
})();
