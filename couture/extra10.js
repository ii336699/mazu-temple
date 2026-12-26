// Sculpted jackal. All ornaments and eyeliner use surface coordinates of the sculpt.
window.Hats[10]=function({T,av,white,V,PI,tau,sin,cos,pow,rgb,mix,grid,band,jewel,thread,tube,oval,limb,overlay}){
 const gold=rgb('e2a63c'),cream=rgb('fff0b0'),onyx=rgb('070916'),iris=rgb('22f3ea'),sea=rgb('007b9e'),cobalt=rgb('19437b'),ink=rgb('111528'),moon=rgb('484962'),slate=rgb('30354a');
 const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 const blend=(a,b,t)=>a+(b-a)*t;
 // One complete volume from the occiput to the end of the raised bridge.
 // Each skull section stores height, cheek width, temple depth, rear, face depth, muzzle reach and width.
 const stations=[
  [.093,.021,.239,.194,.312,.332,.046],
  [.124,.128,.189,.042,.323,.448,.062],
  [.158,.228,.105,-.151,.348,.555,.088],
  [.184,.273,.087,-.208,.352,.609,.108],
  [.204,.309,.084,-.241,.355,.636,.117],
  [.229,.324,.076,-.269,.346,.633,.119],
  [.264,.319,.067,-.275,.342,.568,.106],
  [.305,.288,.064,-.262,.35,.453,.084],
  [.339,.275,.066,-.245,.352,.415,.066],
  [.367,.269,.067,-.224,.358,.392,.052],
  [.401,.253,.078,-.198,.356,.371,.05],
  [.437,.213,.083,-.147,.323,.331,.048],
  [.471,.158,.087,-.083,.26,.261,.05],
  [.49,.091,.094,-.014,.202,.202,.052],
  [.497,.0,.093,.093,.093,.093,.05]
 ];
 function section(y){
   let k=0;while(k<stations.length-2&&stations[k+1][0]<y)k++;
   const a=stations[k],b=stations[k+1],t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))),u=stations[Math.max(0,k-1)],v=stations[Math.min(stations.length-1,k+2)];
   return a.map((e,i)=>e+(b[i]-e)*t*t*(3-2*t)+t*(1-t)*((1-t)*(b[i]-u[i])*(b[0]-a[0])/(b[0]-u[0])-t*(v[i]-e)*(b[0]-a[0])/(v[0]-a[0])))
 }
 const sq=x=>x*x,shape=(x,S,h)=>{
   const [y,w,z,rear,cheek,tip,r]=S;
   if(h<0)return z+h*(z-rear);
   const fold=Math.exp(-sq((x-.127)/.075)-sq((y-.32)/.031));
   const bridge=(tip-cheek)*Math.exp(-Math.pow(x/r,2.74));
   return z+Math.pow(h,.91)*(cheek-z+bridge-.019*fold+.021*Math.exp(-sq((x-.138)/.084)-sq((y-.379)/.022)))
 };
 // Only the transverse section is tailored. The muzzle profile, ear rake
 // and each z sample remain exactly where they were in the side view.
 const skullX=(x,y,z)=>{
   const brow=T.MathUtils.smoothstep(y,.224,.37);
   const snout=T.MathUtils.smoothstep(z,.37,.56);
   const fit=.717+.111*brow;
   return x*(fit+(.887-fit)*snout)
 };
 function skin(x,y,delta=0){
  const S=section(y),h=Math.sqrt(Math.max(0,1-sq(x/Math.max(.00001,S[1]))));
  const z=shape(Math.abs(x),S,h);return V(skullX(x,y,z),y,z+delta)
 }
 grid('Velvet',40,24,(u,v)=>{
   // Keep all original samples through the cheeks and ears. The hidden
   // rear arc under the headdress can take double steps.
   const i=Math.round(u*40)-20;
   const a=tau*(i+Math.sign(i)*Math.max(0,Math.abs(i)-15))/50,y=.093+.404*v,S=section(y),x=S[1]*sin(a),z=shape(Math.abs(x),S,cos(a));
   const color=mix(ink,moon,.05+.29*v+.29*Math.exp(-sq((Math.abs(x)-.18)/.078)-sq((y-.23)/.035))+.21*Math.exp(-sq(x/.045)-sq((y-.292)/.082)));
   return [V(skullX(x,y,z),y,z),color]
 });
 // Hood with a fitted rolled edge. The opening does not replace the face.
 const cap=(u,v,b=0)=>{
   const a=u*tau,f=.5+.5*cos(a),p=v*1.57,r=.327+b;
   return V(sin(a)*r*cos(p),-.011+.167*f*f+.366*sin(p)-.082*f*v,cos(a)*r*cos(p)-.011)
 };
 grid('Velvet',32,6,(u,v)=>[cap(u,v),mix(ink,slate,.33+.13*sin(u*tau*12))]);
 for(let [k,c] of [[0,gold],[.014,sea],[.031,gold]])grid('Metal',32,1,(u,v)=>[cap(u,k+.014*v,.003),c]);
 // Underside of the snout and lower jaw. Narrow closed mouth at the cheek hinge.
 const jaw=(u,t)=>{
  const h=2*u-1;
  const y=.163-.053*sin(PI*t*.78)+.019*h*h+.069*pow(h,4)+.054*pow(t,10)*(1-h*h),z=.269+.34*t-.036*h*h;
  return V(skullX(.098*h*(1-.24*t)*(1-.42*pow(h,6)),y,z),y,z)
 };
 grid('Velvet',10,9,(u,t)=>[jaw(u,t),mix(onyx,slate,.27+.19*sin(u*PI))]);
 const nose=(u,t)=>{
  const a=u*tau,r=sin(t*PI)**.68;
  return V(.06*sin(a)*r*(.75+.38*t),.168+.082*t,.611+(.042*cos(a)+.008)*r+.007*t)
 };
 grid('Silk',18,7,(u,t)=>[nose(u,t),mix(rgb('060619'),slate,t*t*.49)]);
 // Translate each socket on the curved face, keeping the short eye's width.
 const eyeInset=.023,eyeHeight=1.67;
 for(let side of [-1,1]){
  const P=(x,y,z)=>V(x*side,y,z),F=(x,y,d,weight=1)=>skin((x-eyeInset*weight)*side,y,d);
  oval(P(.025,.216,.654),.014,.007,.003,onyx,'Velvet',side*.42,8,3);
  // A continuous inlay follows the jaw surface, including the curved tip.
  const lip=(u,h)=>{
   const t=.24+.688*Math.sin(u*PI*.5),w=1-T.MathUtils.smoothstep(u,.68,1);
   const p=jaw(.5+side*h*.5*w,t);
   p.x+=side*.0015*w;p.z+=.010*(1-w);return p
  };
  tube(sample(12,u=>lip(u,.707)),t=>.0028+.0011*sin(t*PI),onyx,'Velvet',11,4);
  tube(sample(12,u=>lip(u,.639)),t=>.0032*(1-.34*t),gold,'Metal',11,4);
  // The ears are cupped and swept back with deep, contrasting interiors.
  const ear=(u,t,d=0)=>{
    const f=2*u-1,r=.104*pow(1-t,.73)*(.9+.31*sin(PI*t));
    return P(.143+.082*t+.012*sin(PI*t)+r*f,.356+.407*t-.056*f*(1-t),.117-.145*t-.044*sin(t*PI)+(.088*f*f+.017*f)*pow(1-t,.84)+d*(1-t))
  };
  grid('Velvet',8,9,(u,t)=>[ear(u,t),mix(onyx,slate,.14+.53*pow(Math.abs(u*2-1),3))]);
  grid('Velvet',8,8,(u,t)=>[ear(u,t,-.129*sin(u*PI)-.007),mix(ink,moon,.13+.32*sin(PI*u))]);
  grid('Metal',5,8,(u,t)=>[ear(.101+.798*u,.146+.791*t,.014),mix(gold,cream,.44+.4*cos(t*PI))]);
  grid('Silk',5,7,(u,t)=>[ear(.151+.698*u,.182+.702*t,.033),mix(cobalt,onyx,.32+.6*sin(u*PI))]);
  grid('Gem',4,6,(u,t)=>[ear(.5+(u-.5)*.384*sin(t*PI)**.59,.193+.52*t,.053),mix(sea,iris,sin(t*PI))]);
  for(let edge of [0,1]){
    tube(sample(6,t=>ear(edge,t,.012)),t=>.007*(1-t),slate,'Velvet',8,4);
  }
  // Paired hoops on the outer ear.
  for(let j=0;j<2;j++){
   let p=ear(.973,.32+j*.102);
   grid('Metal',12,4,(u,v)=>{
    let a=u*tau,r=.035-j*.006+.006*cos(v*tau);
    return [p.clone().add(P(.013+.44*r*sin(a),r*cos(a),.92*r*sin(a)+.006*sin(v*tau))),gold]
   });
  }
  // A low swept brow, cut kohl socket and a short, swept blue-fire eye.
  function eye(u,t,d=0){
    const f=pow(Math.max(0,sin(PI*u)),.714),x=.136+.109*u;
    const y=.311+.058*u-.009*f;
    // Open both lids around the existing centreline. Both corners stay pinned.
    return F(x,y+(t*eyeHeight-.16)*.026*f,d+.006*f*(1-t*t));
  }
  grid('Metal',17,5,(u,v)=>[eye(u,2*v-1,.010),mix(gold,cream,v*.75)]);
  grid('Velvet',17,5,(u,v)=>[eye(.018+.965*u,-.78+v*1.80,.016),onyx]);
  grid('Glow',15,4,(u,v)=>[eye(.052+.86*u,-.585+v*1.162,.023),mix(sea,iris,.64+.32*sin(PI*v))]);
  grid('Glow',15,3,(u,v)=>[eye(.089+.755*u,-.248+v*.536,.028),mix(iris,white,.4+.58*sin(PI*u))]);
  // Inverted blade-shaped gilded brows. Split line at the temple.
  grid('Metal',2,13,(u,t)=>{
   const y=.342+.07*t+.0025*sin(PI*t);
   return [F(.125+.119*t,y+(.5-u)*(.007+.017*sin(PI*t))*(1-.42*t),.018),mix(gold,cream,1-u*.81)]
  });
  grid('Velvet',1,13,(u,t)=>[F(.137+.107*t,.318+.059*t+.021*sin(PI*t)+u*.009,.021),onyx]);
  tube([eye(.52,-.91,.013),F(.182,.282,.014),F(.205,.273,.012,.82),F(.24,.288,.014,.45),F(.249,.324,.007,0)],t=>.007-.004*t,gold,'Metal',12,4);
  tube([eye(.83,-.59,.012),F(.239,.344,.017),F(.251,.353,.014),F(.266,.372,.012)],t=>.006*(1-t),gold,'Metal',9,4);
  tube([F(.182,.286,.015),F(.154,.245,.014,.42),F(.181,.217,.013,.18),F(.25,.21,.012,0),F(.299,.243,.011,0)],t=>.006-.002*t,gold,'Metal',13,4);
  // Fold the pleated nemes over the temples. Its first row sits inside the
  // actual jackal section, then each fold rolls into the free-hanging cloth.
  const fold=(u,t,d=0)=>{
    const a=.832+1.91*u+.19*sin(t*PI)-.106*t;
    const r=.308+.036*sin(PI*t)+.039*t*t+.009*cos(PI*u*6)+d;
    return P(r*sin(a)+.025*t*t,.26-.529*t-.042*sin(PI*u)*t-.04*sin(PI*u),r*cos(a)-.034+.06*t*t+.028*cos(u*PI*2))
  };
  const start=-.104,stop=.157,step=.001;
  const lappet=(u,t,d=0)=>{
    if(t>=stop)return fold(u,t,d);
    const a=.928+1.844*u,y=.301+.056*sin(PI*u)-.01*u,S=section(y);
    const x=S[1]*sin(a),z=shape(x,S,cos(a));
    const head=P(.953*skullX(x,y,z),y,.064+.953*(z-.064));
    // Match both position and tangent where the rolled top meets the first stripe.
    const hem=fold(u,stop,d),tangent=fold(u,stop+step,d).sub(hem);
    const h=(t-start)/(stop-start),k=1-h;
    const roll=P((.072+d)*sin(a),-.005,(.067+d)*cos(a));
    return head.lerp(hem,h*h*(3-2*h)).addScaledVector(roll,3*h*k*k).addScaledVector(tangent,-(stop-start)/step*h*h*k)
  };
  const path=v=>v<.375?blend(start,stop,v/.375):blend(stop,1,(v-.375)/.625);
  grid('Velvet',18,16,(u,v)=>[lappet(u,path(v)),mix(ink,cobalt,.14+.33*cos(8*u*PI)**2)]);
  grid('Metal',18,1,(u,v)=>[lappet(u,.044+.015*v,.006),gold]);
  for(let i=0;i<9;i++){
   let y=.157+.092*i;
   grid('Metal',18,1,(u,v)=>[lappet(u,y+.024*v,.004),i%3===0?cream:gold]);
  }
  for(let i of [0,.979])grid('Metal',1,16,(u,t)=>[lappet(i+.021*u,path(t),.006),gold]);
  grid('Metal',18,1,(u,t)=>[lappet(u,.965+.035*t,.005),gold]);
  // Narrow inlaid ankh panels use the fourth strip of the feather atlas.
  const silk=(u,v,b=0)=>lappet(.005+.148*u,.114+.884*v,.012+b);
  grid('Print',6,12,(u,t)=>[silk(u,t),white,.753+.244*(1-u),.996-.991*t]);
  for(let i of [0,.96])grid('Metal',1,10,(u,t)=>[silk(i+.04*u,t,.003),gold]);
  grid('Metal',6,1,(u,v)=>[silk(u,.009*v,.004),gold]);
  const disc=lappet(.079,.117,.017);
  oval(disc,.039,.04,.029,gold,'Metal',0,12,5);
  jewel(disc.clone().add(P(.019,.004,.023)),.023,.026,iris,.02);
 }
 addJackalFire(T,av.head,V,skin,overlay,eyeInset,eyeHeight);
 // An inlaid lapis spearpoint runs between the brows.
 function mark(u,t,b=0){
  let x=(2*u-1)*(.047*sin(t*PI)**.72+.003);
  return skin(x,.343+.142*t,.011+b+.021*(1-Math.abs(2*u-1))*sin(PI*t))
 }
 grid('Metal',6,10,(u,v)=>[mark(u,v),mix(gold,cream,u)]);
 grid('Gem',4,9,(u,t)=>[mark(.15+.7*u,.152+.681*t,.004),mix(sea,iris,.26+.72*u)]);
};
// Wings of the Duat. Five recurve primaries nest below the gilt shoulder
// of each wing. The hinges turn independently around the fixed sun scarab.
window.Backs[10]=function({T,av,V,white,PI,sin,pow,rgb,mix,grid,tube,oval,jewel,joint,update}){
 const gold=rgb('e6aa42'),shine=rgb('ffe69d'),jet=rgb('0e1024'),navy=rgb('172450'),cobalt=rgb('13598d'),teal=rgb('019aa6'),ice=rgb('44fff0'),lapis=rgb('073784'),opal=rgb('ffa725');
 const samples=(n,f)=>Array.from({length:n+1},(_,k)=>f(k/n));
 // Saddle, legs and inlaid elytra of the solar beetle.
 for(const s of [-1,1]){
   const P=(x,y,d)=>V(s*x,y,-d);
   tube([P(.096,.317,.078),P(.109,.281,.151),P(.085,.244,.226),P(.025,.211,.285)],t=>.019+.004*sin(t*PI),gold,'Metal',7,4);
   const legs=[
     [[.035,.248],[.099,.285],[.103,.339],[.083,.38]],
     [[.043,.22],[.114,.242],[.15,.212],[.157,.17]],
     [[.046,.169],[.106,.164],[.122,.097],[.091,.044]]
   ];
   for(let j=0;j<3;j++)tube(legs[j].map(([x,y])=>P(x,y,.348-.017*j)),t=>.009*(1-.83*t**3),gold,'Metal',7,4);
   const shell=(u,t,b=0)=>{
     const r=.071*sin(t*PI)**.76;
     return P(.003+r*u,.094+.143*t,.349+.054*sin(t*PI)**.53*(1-u*u)**.5+b)
   };
   grid('Gem',5,8,(u,t)=>[shell(u,t),mix(lapis,teal,.33+.45*u+.19*t)]);
   for(let q of [0,.888])grid('Metal',1,8,(u,t)=>[shell(q+.112*u,t,.001),gold]);
   tube([P(.001,.263,.351),P(.056,.246,.372),P(.07,.213,.368)],.006,shine,'Metal',6,4);
 }
 oval(V(0,.353,-.344),.078,.078,.022,gold,'Metal',0,16,5);
 oval(V(0,.353,-.36),.064,.064,.019,opal,'Glow',0,16,5);
 oval(V(0,.226,-.368),.069,.047,.04,jet,'Gem',0,12,5);
 jewel(V(0,.228,-.405),.033,.026,ice,.012);
 tube([V(0,.105,-.365),V(0,.065,-.355),V(0,.012,-.335)],.004,gold,'Metal',4,4);
 jewel(V(0,.07,-.355),.012,.016,shine,.012);
 jewel(V(0,.007,-.335),.022,.044,teal,.017);

 for(const s of [-1,1]){
   const pivot=new T.Group();pivot.position.set(s*.051,.225,-.197);av.torso.add(pivot);
   const wing=joint(pivot,'Duat falcon pinions');
   update((t,step,moving,pace)=>{
     const phase=t*1.85;
     wing.rotation.y=s*(.098+.12*sin(phase)+pace*(.069+.029*step));
     wing.rotation.z=s*(.035*sin(phase-.78)+.015*pace*step);
   });
   const P=(x,y,d)=>V(s*(x-.051),y-.225,.197-d);
   // Curved vanes use independent profiles. Every tip is continuous
   // with both contours and each metal edge follows its own swept panel.
   const feathers=[
     [[.498,.574],[.84,.546],[.89,.089],[.629,-.202],.101],
     [[.441,.51],[.706,.464],[.732,.066],[.483,-.205],.103],
     [[.369,.45],[.577,.405],[.589,.053],[.376,-.14],.092],
     [[.293,.376],[.466,.331],[.463,.047],[.279,-.049],.078],
     [[.205,.304],[.35,.24],[.351,.101],[.206,.034],.065]
   ];
   for(let j=0;j<feathers.length;j++){
     const [a,b,c,d,w]=feathers[j];
     const curve=new T.CubicBezierCurve3(...[a,b,c,d].map(([x,y],k)=>P(x,y,.278+.014*j+[0,.049,.004,-.082][k])));
     const point=(u,t)=>{
       const p=curve.getPoint(t),v=curve.getTangent(t);
       const width=w*(.65+.5*sin(t*PI))*pow(1-t,.62),q=u*2-1;
       p.addScaledVector(V(-s*v.y,s*v.x,0).normalize(),width*q);
       p.z-=width*(.27*(1-q*q)-.18*q);
       return p
     };
     // A single seam-matched surface carries both the collar tiles and the
     // feather's enamel spine, so their front and back profiles stay identical.
     const uCuts=[0,.066,.377,.417,.704,.936,1],tCuts=[0,.08,.158,.189,.264,.29,.33,.36,.427,.502,.58,.659,.736,.81,.877,.937,1];
     for(let x=0;x<6;x++){
       const trim=x===0||x===5,vein=x===2;
       for(const [a,b,k,col] of [[0,2,'Silk',navy],[2,3,'Metal',shine],[3,4,'Gem',teal],[4,5,'Metal',gold],[5,6,'Silk',jet],[6,7,'Metal',shine],[7,16,'Print',white]]){
          let key=trim||vein&&a===7?'Metal':k;
          grid(key,1,b-a,(h,v)=>{
            let u=uCuts[x+h],t=tCuts[a+Math.round(v*(b-a))];
            let z=t+(1-t)*(.04+.015*j)*Math.abs(u-.43);
            const tint=key==='Print'?mix(rgb('13224d'),rgb('54afe5'),.08+.87*t):trim?mix(gold,shine,t):vein&&a===7?mix(gold,teal,t):col;
            return [point(u,z),tint,.004+.242*u,.01+.978*t]
          })
       }
     }
   }
   // Recurved falcon wrist: gold-lined deep indigo with a luminous turquoise eye.
   const upper=new T.CatmullRomCurve3([[.045,.244],[.213,.373],[.327,.534],[.489,.636],[.632,.654],[.75,.71]].map(([x,y])=>P(x,y,.294+.038*x)));
   const lower=new T.CatmullRomCurve3([[.045,.177],[.215,.178],[.329,.239],[.504,.378],[.636,.478],[.75,.71]].map(([x,y])=>P(x,y,.32+.035*x)));
   const arch=(u,t,depth=0)=>{
     const p=lower.getPoint(t).lerp(upper.getPoint(t),u);
     p.z-=.062*sin(t*PI)*sin(u*PI)+depth;
     return p
   };
   // The inward-facing wing surface rolls over the hidden roots, with
   // a common ridge closing the two sides along the top line.
   const cover=(u,t,b=0)=>{
     const p=arch(u,t);
     p.z+=.18*pow(Math.max(0,1-u),.54)*pow(sin(t*PI),.49)+b;
     return p
   };
   for(const [lo,hi,k] of [[0,.11,0],[.11,.48,1],[.48,.76,0],[.76,.86,2],[.86,1,0]]){
     grid(k===2?'Metal':'Silk',1,18,(u,t)=>[arch(0,t).lerp(cover(0,t),lo+u*(hi-lo)),[navy,cobalt,gold][k]])
   }
   for(const wrist of [arch,cover]){
     const cuts=[0,.088,.136,.252,.278,.57,.907,1];
     for(let i=0;i<cuts.length-1;i++){
       const metal=i===0||i===2||i===3||i===6;
       grid(metal?'Metal':'Silk',1,18,(u,t)=>{
         const r=cuts[i]*(1-u)+cuts[i+1]*u;
         return [wrist(r,t),metal?i===2?teal:mix(gold,shine,u*.67):mix(jet,navy,.2+.8*sin(PI*r))]
       });
     }
   }
   tube(samples(12,t=>arch(1,t)),t=>.011*(1-t**6),gold,'Metal',20,5);
   const gaze=(u,t,b=0)=>{
     const v=.57+.115*sin(t*PI*1.24)+.236*(2*u-1)*sin(PI*t)**.82;
     return arch(v,.146+.838*t,b)
   };
   grid('Metal',3,16,(u,t)=>[gaze(u,t,.005),mix(gold,shine,u)]);
   grid('Silk',3,14,(u,t)=>[gaze(.112+.776*u,.16+.759*t,.009),mix(teal,cobalt,u)]);
   grid('Metal',2,12,(u,t)=>{
     const w=.57+.115*sin(t*PI*1.24)+.192*(2*u-1)*sin(PI*t)**.82;
     return [cover(w,.146+.838*t,.016),mix(gold,shine,u)]
   });
   grid('Silk',2,12,(u,t)=>{
     const w=.59+.103*sin(t*PI*1.24)+.127*(2*u-1)*sin(PI*t)**.82;
     return [cover(w,.158+.787*t,.024),mix(teal,cobalt,u)]
   });
   const gem=gaze(.45,.529,.014);
   oval(gem,.043,.051,.019,gold,'Metal',s*-.55,10,5);
   oval(gem.clone().add(V(0,0,-.015)),.031,.038,.016,jet,'Silk',s*-.55,10,5);
   jewel(gem.clone().add(V(0,0,-.029)),.018,.025,ice,.011);
   const fg=cover(.642,.678,.025);
   oval(fg,.034,.039,.025,gold,'Metal',s*-.52,9,5);
   oval(fg.clone().add(V(0,0,.013)),.025,.03,.019,jet,'Silk',s*-.52,10,4);
   jewel(fg.clone().add(V(0,0,.03)),.014,.02,ice,.009);
   // Open curled shoulder plume with a small suspended faience drop.
   const horn=new T.CubicBezierCurve3(P(.231,.379,.296),P(.366,.72,.317),P(.477,.625,.337),P(.573,.816,.349));
   grid('Metal',3,15,(u,t)=>{
     const a=horn.getPoint(t),v=horn.getTangent(t),k=sin(PI*t)**.75;
     a.addScaledVector(V(-s*v.y,s*v.x,0),(.006+.024*k)*(2*u-1)*(1-t*t));
     a.z-=.011*sin(u*PI)*k;
     return [a,mix(gold,shine,u)]
   });
   const chain=[P(.083,.168,.27),P(.15,.092,.269),P(.211,.115,.279),P(.285,.21,.321)];
   tube(chain,.003,gold,'Metal',9,4);
   jewel(chain[1].clone().add(V(0,-.017,0)),.014,.031,teal,.012);
 }
};

// Both hot halos, a pair of staggered wakes and their sparks share one draw.
// The halo follows the socket; the tail retains a short history of head poses.
function addJackalFire(T,head,V,skin,overlay,eyeInset,eyeHeight){
 const geom=new T.BufferGeometry(),indices=[],pos=[],st=[],part=[];
 function strip(n,m,k,fn){
   const base=part.length;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const u=i/n,v=j/m,p=fn?fn(u,v):V();
     pos.push(p.x,p.y,p.z);st.push(u,v);part.push(k);
     const a=base+j*(n+1)+i;
     if(i&&j)indices.push(a-n-2,a-n-1,a,a-n-2,a,a-1);
   }
   return base
 }
 const trails=[],n=32;
 for(const sign of [-1,1]){
   strip(15,5,0,(u,v)=>skin(sign*(.117-eyeInset+.144*u),.302+.077*u-.014*Math.sin(Math.PI*u)+(v-.5)*.096*eyeHeight,.041));
   trails.push(strip(n,1,1))
 }
 const xyz=new T.Float32BufferAttribute(pos,3);xyz.setUsage(T.DynamicDrawUsage);
 geom.setAttribute('position',xyz);geom.setIndex(indices);
 geom.setAttribute('uv',new T.Float32BufferAttribute(st,2));geom.setAttribute('kind',new T.Float32BufferAttribute(part,1));
 const mat=new T.ShaderMaterial({
   extensions:{derivatives:true},uniforms:{clock:{value:0},run:{value:0}},blending:T.CustomBlending,
   blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,
   blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,blendEquationAlpha:T.AddEquation,transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:`attribute float kind; varying float layer; varying vec2 coord;
     void main(){
       coord=uv; layer=kind;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`uniform float clock,run;varying float layer; varying vec2 coord;
     float sq(float z){return z*z;}
     void main(){
       float x=coord.x,y=coord.y*2.-1.;
       float footprint=fwidth(coord.x);
       vec3 cyan=vec3(.015,.91,1.),blue=vec3(.008,.24,1.),hot=vec3(.75,1.,1.);
       float pulse=.958+.042*sin(clock*4.8);
       vec3 c;
       if(layer<.5){
         float r=sq((x-.46)*2.23)+sq(y);
         float haze=max(0.,1.-r);
         c=mix(blue,cyan,.7)*(.50*haze*haze+.45*exp(-11.*r));
         c+=hot*.55*exp(-sq(y*6.1)-sq((x-.46)*6.));
       }else{
         float q=clock*4.5-x*12.;
         float h=(.24*sin(q)+.099*cos(q*1.74+.36))*(.18+x);
         float d=abs(y-h),e=abs(y+h*.86-.3*sin(q*.72)*x);
         float flare=exp(-sq(d*11.)),aura=exp(-sq(d*2.45));
         float b=sin(15.*x-clock*6.2);
         float split=exp(-sq(e*20.))*(.72+.23*b)*smoothstep(.12,.58,x);
         c=mix(cyan,blue,smoothstep(.1,.87,x))*(.5*aura+.88*exp(-sq(d*4.75))+.94*split);
         c+=hot*(.56+.18*sin(q*1.6))*flare;
         float pr=fract(7.*x-clock*1.53);
         c+=cyan*.79*exp(-sq((pr-.5)*20.)-sq((y-.51*sin(q*1.39))*19.));
         // At a glancing angle the two halves can overlap almost edge-on.
         c*=mix(1.,.12,smoothstep(.045,.23,footprint));
         c*=smoothstep(0.,.114,x)*(1.-smoothstep(.29,1.,x))*(.84+.19*run);
       }
       float coverage=clamp(max(c.b,max(c.r,c.g))*pulse,0.,1.);
       gl_FragColor=vec4(c*pulse,coverage);
     }`
 });
 const mesh=new T.Mesh(geom,mat);mesh.name='Anubis · spectral gaze';mesh.renderOrder=6;
 // Timed pose history in world space, reset on cut, equip or teleport.
 const hist=Array.from({length:42},()=>({t:-1000,m:new T.Matrix4()}));
 let last=-100,lastIndex=0;
 const inv=new T.Matrix4(),pt=V(),a=V(),b=V();
 // The emitter follows the socket in depth too; the outer arc remains in place.
 const socket=skin(.19-eyeInset,.326),insetZ=socket.z-skin(.184,.334).z;
 overlay(mesh,(t,pace,reset)=>{
   head.updateWorldMatrix(true,false);
   const world=head.matrixWorld,prev=hist[lastIndex].m.elements,now=world.elements;
   const jump=Math.hypot(now[12]-prev[12],now[13]-prev[13],now[14]-prev[14]);
   if(reset||t<last||t-last>.18||jump>.45){
      for(const frame of hist){frame.m.copy(world);frame.t=t-.5}
   }
   inv.copy(world).invert();
   lastIndex=(lastIndex+1)%hist.length;
   hist[lastIndex].m.copy(world);hist[lastIndex].t=t;
   last=t;mat.uniforms.clock.value=t;mat.uniforms.run.value=pace;
   for(let j=0;j<2;j++){
     const s=j===0?-1:1;
     let k=0;
     for(let i=0;i<=n;i++){
       const u=i/n,w=u*u*(3-2*u),sw=Math.sin(u*3.141593),f=1-Math.pow(1-u,4);
       const y=.326+.067*f+.047*u+.025*Math.sin(u*9.-t*3.8+s*.25)*f+.036*sw;
       pt.set(s*(socket.x*(1-f)+.34*f+.152*u+.018*sw*Math.cos(6.*u-t*2.2)),y,.331+insetZ*(1-f)-.136*f-(.39+.416*pace)*u+.105*Math.sin(Math.PI*Math.min(1,u/.47)));
       const wanted=t-u*u*(.184+.055*pace);
       while(k<hist.length-2&&hist[(lastIndex-k-1+hist.length)%hist.length].t>wanted)k++;
       const older=hist[(lastIndex-k-1+hist.length)%hist.length],newer=hist[(lastIndex-k+hist.length)%hist.length];
       const alpha=Math.max(0,Math.min(1,(wanted-older.t)/Math.max(1e-5,newer.t-older.t)));
       a.copy(pt).applyMatrix4(older.m);b.copy(pt).applyMatrix4(newer.m);
       a.lerp(b,alpha).applyMatrix4(inv);pt.lerp(a,w*.73);
       const h=(.035+.065*f+.027*pace)*(.97-.3*u);
       const r=trails[j]+i;
       xyz.setXYZ(r,pt.x,pt.y-h,pt.z);xyz.setXYZ(r+n+1,pt.x,pt.y+h,pt.z);
     }
   }
   xyz.needsUpdate=true;
 })
}
