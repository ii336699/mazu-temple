// 暮夜玫瑰 • Hand-gathered bonnet, and a separate pair of rosewood wings.
window.Hats[2]=function({V,PI,tau,sin,cos,pow,rgb,mix,grid,jewel,thread,tube,oval}){
 const plum=rgb('2b1228'),ink=rgb('130c1b'),wine=rgb('72102a'),red=rgb('cd1d48'),petal=rgb('ff7385'),gold=rgb('ecb573'),cream=rgb('ffefd2'),tea=rgb('cc997a');
 // Arched along the hairline, leaving the ponytails free behind the brim.
 const P=(u,r,z)=>{
   const a=(2*u-1)*1.37;
   return V((r-.015)*sin(a),.008+r*cos(a),z+.022*cos(a))
 };
 grid('Velvet',42,3,(u,t)=>{
   const r=.323+.009*sin(PI*t)+.037*t;
   return [P(u,r,.249-.246*t),mix(ink,plum,.45+.38*cos(24*PI*u))]
 });
 // Two rows of gathered lawn and burgundy velvet, with a pearl drawn through each scallop.
 function lawn(u,t,o=0){
   const fold=cos(u*tau*18),r=.351+t*(.063-.011*fold)+o;
   return P(u,r,.119-.068*t+.018*sin(tau*18*u))
 }
 grid('Silk',108,1,(u,t)=>[lawn(u,t),mix(tea,cream,.42+.34*t-.26*cos(18*tau*u))]);
 grid('Metal',108,1,(u,t)=>[lawn(u,.938+.062*t,.001),gold]);
 const brim=(u,t,b=0)=>{
   const k=cos(u*tau*15);
   return P(u,.336+.057*t+.012*cos(u*tau*15)*sin(PI*t)+b,.244-.101*t+.009*k)
 };
 grid('Velvet',90,3,(u,t)=>[brim(u,t),mix(wine,red,.36+.26*cos(15*tau*u)+.34*t)]);
 for(let q of [0,.94])grid('Metal',90,1,(u,t)=>[brim(u,q+.056*t,.002),gold]);
 for(let i=0;i<15;i++){
   const path=[0,.25,.5,.75,1].map(k=>brim((i+k)/15,.747-.566*sin(k*PI),.008));
   thread(path,5,V(0,0,1))
 }
 grid('Silk',96,1,(u,t)=>{
   const f=cos(u*24*tau),r=.339-t*(.037-.007*f);
   return [P(u,r,.248+t*.037+.007*f),mix(tea,cream,.41+.36*t-.2*f)]
 });
 for(let s of [-1,1]){
   const root=V(s*.313,.146,.242);
   const local=(x,y,z)=>root.clone().add(V(s*(.959*x+.282*z),y,.959*z-.282*x));
   // Velvet loops, two notched tails and a little pearl pendant at the ear.
   for(let k of [0,1]){
     grid('Silk',10,4,(u,t)=>{
      const f=sin(PI*u),d=(t-.5)*(.061+.043*f);
      return [local(.02+f*(k?.074:.144)+.38*d,k?.148*f-.34*d:.048*f+d,.001+.037*sin(tau*u)+.011*cos(t*PI*3)),mix(wine,red,.47+.34*sin(u*tau)+.16*cos(t*PI*3))]
     });
     const tail=(u,t,b=0)=>{
       const d=(u-.5)*(.046+.008*t);
       return local(.03+(k?.095:-.021)*t+.036*sin(t*PI*1.4)+d,-t*((k?.225:.291)-.038*(1-Math.abs(2*u-1))),.014+.025*sin(PI*2*t)+.011*cos(u*PI)+b)
     };
     grid('Velvet',4,10,(u,t)=>[tail(u,t),mix(ink,wine,.24+.56*sin(PI*u)),u,t,.42*t*t]);
     for(let l of [0,.937])grid('Metal',1,10,(u,t)=>[tail(l+.063*u,t,.002),gold,u,t,.42*t*t]);
   }
   // Overlapping petals with a golden stamen, shading out to curled crimson tips.
   for(let k=0;k<3;k++)for(let j=0;j<7-k;j++){
    grid('Silk',4,k===0?4:3,(u,t)=>{
      const a=tau*(j+1.19*u+.36*k)/(7-k)+.45*t;
      const f=sin(PI*u),r=(.093-.026*k)*(.21+.68*t+.15*sin(PI*t))*(.76+.24*f);
      return [local(r*sin(a),r*cos(a),.031+.016*k+.022*sin(PI*t)+t*(.014+.018*f)),mix(wine,k===2?petal:red,.12+.79*t+.11*f)]
    })
   }
   jewel(local(0,0,.09),.015,.014,gold);
   thread([local(0,-.044,.041),local(-.042,-.119,.067),local(-.055,-.171,.067)],9);
   oval(local(-.055,-.179,.068),.016,.023,.016,cream,'Jewel',0,8,4)
 }
};
window.Backs[2]=function({T,V,PI,tau,sin,cos,pow,rgb,mix,grid,jewel,thread,tube,oval}){
 const black=rgb('170b22'),plum=rgb('3d1732'),wine=rgb('771333'),rose=rgb('cb1843'),red=rgb('fa4563'),gold=rgb('dea968'),tea=rgb('8c5235');
 const curve=pts=>new T.CatmullRomCurve3(pts);
 // Articulated in three scalloped panes per wing. All edging follows the same cubic paths.
 for(let s of [-1,1]){
   const P=(x,y,z)=>V(x*s,y,-z);
   const root=P(.037,.265,.168),elbow=P(.379,.431,.396),cusp=P(.714,.535,.405);
   const bones=[
     [elbow,P(.454,.519,.424),P(.593,.568,.417),cusp],
     [elbow,P(.497,.417,.389),P(.613,.369,.352),P(.712,.217,.344)],
     [elbow,P(.409,.333,.381),P(.477,.206,.337),P(.502,.088,.299)],
     [elbow,P(.316,.354,.366),P(.213,.256,.301),P(.151,.153,.262)]
   ];
   const ribs=bones.map(curve);
   const rim=[
     curve([cusp,P(.661,.444,.39),P(.655,.333,.361),bones[1][3]]),
     curve([bones[1][3],P(.614,.216,.347),P(.552,.178,.321),bones[2][3]]),
     curve([bones[2][3],P(.409,.167,.297),P(.302,.19,.279),bones[3][3]])
   ];
   for(let i=0;i<3;i++){
     const mesh=(u,v,b=0)=>{
      const p=ribs[i].getPoint(v).lerp(ribs[i+1].getPoint(v),u);
      const e=bones[i][3].clone().lerp(bones[i+1][3],u);
      p.addScaledVector(rim[i].getPoint(u).sub(e),v*v);
      p.z+=.029*sin(PI*u)*sin(PI*v)+b;
      return p
     };
     grid('Silk',9,8,(u,t)=>[mesh(u,t),mix(black,rose,.18+.61*sin(PI*u)*sin(PI*t*.9)+.17*cos(t*2*PI)),u,t,.19*t]);
     for(let j of [-1,1])grid('Metal',10,1,(u,t)=>[mesh(u,.928+.026*t,j*.003),gold,u,t,.18]);
     tube(rim[i].points,.008,plum,'Velvet',10,4,.19);
     const endpoint=rim[i].getPoint(1);
     grid('Metal',6,3,(u,t)=>[endpoint.clone().add(V(.014*sin(PI*t)*sin(tau*u),-.052*t,.014*sin(PI*t)*cos(tau*u))),mix(tea,gold,t),u,t,.19])
   }
   for(let i=0;i<4;i++){
     tube(bones[i],t=>(i===0?.023:.014)*(1.12-.77*t),plum,'Velvet',10,5,t=>.19*t);
     for(let j of [-1,1])grid('Metal',1,10,(u,t)=>{
       const p=ribs[i].getPoint(t);
       p.z+=j*(i===0?.024:.015)*(1.12-.77*t);
       p.y+=(u-.5)*.006;
       return [p,gold,u,t,.19*t]
     })
   }
   const spine=[root,P(.171,.261,.268),P(.319,.386,.367),elbow];
   tube(spine,t=>.024+.009*cos(t*tau),plum,'Velvet',10,6);
   tube(spine.map(p=>p.clone().add(V(0,.015,-.02))),.005,gold,'Metal',10,4);
   const thorn=[elbow,P(.397,.483,.414),P(.452,.545,.421),P(.462,.592,.408)];
   tube(thorn,t=>.022*(1-t),gold,'Metal',9,5);
   oval(elbow,.041,.043,.039,gold,'Metal',0,9,4);
   jewel(elbow.clone().add(V(0,0,-.032)),.027,.038,red);
   const chain=[P(.025,.274,.231),P(.129,.201,.306),P(.281,.258,.381),elbow];
   thread(chain,18,V(0,0,-1));
   // Streamers curl behind the waist bow, leaving the embroidered skirt visible.
   const ribbon=(u,t,b=0)=>{
     const w=.065*(u-.5);
     return P(.027+.39*t+.066*sin(PI*2*t)+w,.287-.445*t+.019*sin(t*PI*3)+w*sin(PI*t*4),.21+.15*sin(PI*t)+.096*t+.033*cos(3*PI*t)+.008*sin(PI*u)+b)
   };
   grid('Silk',3,20,(u,t)=>[ribbon(u,t),mix(wine,rose,.37+.49*sin(u*PI)),u,t,.52*t*t]);
   for(let k of [0,.936])grid('Metal',1,20,(u,t)=>[ribbon(k+.064*u,t,.003),gold,u,t,.52*t*t])
 }
 // Ornamental rose seal over the hinged roots.
 const base=V(0,.273,-.249);
 oval(base,.071,.058,.033,plum,'Velvet',0,12,5);
 for(let i=0;i<8;i++)grid('Silk',4,4,(u,v)=>{
   const a=(i+1.37*u)*PI/4+.37*v,r=.059*(.24+.72*v)*(.68+.34*sin(PI*u));
   return [base.clone().add(V(r*sin(a),r*cos(a),-.028-.022*sin(PI*v)-.012*v)),mix(wine,red,v*v)]
 });
 jewel(V(0,.273,-.303),.021,.027,gold)
};
