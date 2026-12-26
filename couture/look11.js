// Silver Raven · No. 08. Pearl mantle, cutaway waistcoat, and upswept onyx hem.
window.Looks[11]=function({T,av,V,PI,tau,sin,cos,pow,rgb,mix,grid,joint,tube,oval,limb,pose,clothMotion}){
 pose({spread:.166,forward:.137,swing:.342,stride:.361});
 const [black,jet,ink,coal,slate,facing,white,tin,silver]=
 ['0c0c12','13131b','1e1d26','292932','3c3c46','454550','f6f5ef','727985','c5c9d1'].map(rgb);
 const L=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
 function row(rows,t){
   const x=clamp(t)*(rows.length-1),i=Math.min(rows.length-2,Math.floor(x));
   return rows[i].map((n,j)=>L(n,rows[i+1][j],x-i))
 }
 const fog=rgb('868c9b'),ash=rgb('52586b'),iron=rgb('454956'),glint=rgb('eef1fa'),ox=rgb('390f1b');
 // Tapered wool jacket over a black silk waistcoat.
 const wool=rgb('222129'),silk=rgb('3e3d47'),edge=rgb('d2d2dc');
 limb([[-.018,.086,.069],[.014,.144,.096],[.061,.146,.116],[.128,.142,.121],[.185,.138,.119],[.238,.143,.127],[.301,.16,.136],[.355,.168,.128],[.378,.162,.121],[.405,.139,.109],[.43,.093,.088]],(v,a)=>mix(black,coal,(v<.34?.82:.43)+.104*cos(6*a)),'Velvet',18);
 limb([[.328,.078,.139],[.369,.114,.143],[.398,.124,.137],[.427,.096,.107]],(v,a)=>mix(black,coal,.31+.26*cos(5*a)),'Silk',16);
 const brocade=(rows,key,c,bend=.007)=>{
   const f=(u,t,d=0)=>{
    const [x,y,z,X,Y,Z]=row(rows,t);
    return V(L(x,X,u),L(y,Y,u),L(z,Z,u)+d+bend*sin(PI*u))
   };
   grid(key,4,rows.length-1,(u,v)=>[f(u,v),typeof c==='function'?c(u,v):c]);
   return f
 };
 const skirtDrift=t=>.242*t*t,tailPanels=[];
 // Ease the added length in below the waist without shifting the fitted bodice.
 const longLine=y=>y-.054*T.MathUtils.smoothstep(.159-y,0,.212);
 // Keep an open A-line below the fitted waist. The waistcoat ends above the tails.
 const outline=y=>.151+.385*Math.max(0,.18-y);
 const opening=y=>.041+.393*Math.max(0,.18-y);
 for(const s of [-1,1]){
   const P=(x,y,z)=>V(s*x,y,z);
   // Plain, split vest. Its two points end at the trouser waist, separate
   // from the outer panels and the feather trim below them.
   const vest=brocade([[0,.281,.143,s*.089,.281,.118],[0,.18,.139,s*.086,.184,.113],
      [0,.104,.135,s*.096,.091,.106],[0,.051,.137,s*.117,.058,.106],
      [s*.012,.025,.137,s*.126,.028,.099],[s*.049,-.016,.127,s*.123,.014,.099]],
      'Velvet',(u,v)=>mix(jet,slate,.49-.25*u+.05*cos(11*v)),.004);
   grid('Silk',1,4,(u,v)=>{
      const p=vest(v,1,.0012);p.y+=.003*u;
      return [p,mix(ink,slate,.28+.24*u)]
   });
   const outer=[
   [.081,.416,.097,.14,.417,.097,.56],[.065,.379,.14,.177,.373,.137,.388],
   [.061,.306,.153,.174,.303,.147,.351],[.049,.236,.15,.16,.233,.138,.32],
   [.041,.18,.144,.151,.18,.135,.279],[.048,.132,.148,.154,.135,.142,.31],
   [.065,.078,.153,.164,.087,.155,.37],[.097,.023,.161,.188,.022,.17,.43],
   [.153,-.025,.17,.205,-.041,.184,.50],[.204,-.056,.186,.223,-.09,.198,.584]];
   const panel=(u,t,d=0)=>{
     const [x,y,z,r,Y,Z,a]=row(outer,t);
     const b=L(a,PI,u),flare=clamp((t-4/9)*1.8);
     const front=pow(1-u,8);
     const height=longLine(L(Y,y,front)-.018*flare*u)+.049*flare*flare*Math.max(0,cos(b));
     const fold=flare*flare*(.006*sin(10*b-.36*t)+.004*sin(17*b+.42*t))*sin(PI*u);
     const radius=(height<.18?outline(height):r)+fold;
     const edgeX=height<.18?opening(height):x;
     const edgeZ=height<.18?.144+.146*(.18-height):z;
     return P((radius+d)*sin(b)+front*(edgeX-radius*sin(a)),
       height,(Z+d+fold)*cos(b)-.015*flare+front*(edgeZ-Z*cos(a)+.015*flare)+.004*sin(PI*u)*sin(b*7)*flare)
   };
   tailPanels.push({s,panel});
   const wt=t=>skirtDrift(clamp((t-.55)*2.21));
   // Retain the original profile knots and sample the billowing lower fold more densely.
   const cuts=[0,2,4,6,8,10,12,13,14,15,16,17,18];
   const seam=(key,n,face)=>grid(key,n,cuts.length-1,(u,v)=>face(u,cuts[Math.round(v*(cuts.length-1))]/18));
   seam('Velvet',22,(u,v)=>[panel(u,v),mix(jet,silk,.425+.11*cos(17*u+.4*v)+.077*sin(PI*v)+.108*v*v*sin(28*u+1.2*v)),u,v,wt(v)]);
   seam('Silk',4,(u,v)=>[panel(.105*u,v,.003),mix(ink,slate,.27+.41*sin(PI*u)),u,v,wt(v)]);
   // Corded silver edge, tapered into the fold above the hip.
   grid('Metal',2,13,(u,v)=>{
     v=L(s<0?.156:.26,1,v);
     const p=panel(0,v,.005);p.z+=.004*v*v;
     p.x+=s*(u-.36)*(.0047+.0019*sin(PI*v));p.z+=.002*sin(PI*u);
     return [p,u===.5?glint:tin,u,v,wt(v)]
   });
   // Turned lower edge: cover the roots of the pinions.
   grid('Silk',3,8,(u,v)=>{
     const t=L(.546,1,v),p=panel(0,t,.006);
     p.x+=s*.043*u*(1-v*.988);
     p.y+=u*.027*v*(1-v);
     p.z+=.009*sin(u*PI)-.01*u;
     return [p,mix(ink,silk,.73-.33*u),u,t,wt(t)]
   });
 }
 for(let j=0;j<3;j++){
   const y=.256-.092*j,z=.161-.008*j;
   oval(V(0,y,z),.0105,.0105,.007,tin,'Metal',0,8,4);
   oval(V(0,y,z+.005),.007,.007,.004,ink,'Silk',0,8,3);
 }
 // A domed layer of short velvet covers the shoulder seam even at grazing angles.
 // Both the loft and the overlapping rows are attached to the coat yoke.
 const pearlShadow=rgb('a5a0b9'),snow=rgb('fffdfd'),quill=rgb('090a10'),graphite=rgb('45454f');
 grid('Velvet',14,6,(u,t)=>{
   const a=tau*u, h=PI*(.017+.972*t), r=sin(h), k=cos(h);
   return [V(-.172-.098*r*cos(a),.356+.076*k,.126*r*sin(a)),
           mix(pearlShadow,snow,.47+.37*k+.043*sin(a*9))];
 });
 // Splay individual vanes on a bowed spine. The transparent barbs are sampled
 // from the same cutout for both plumages. The cards never face the camera.
 function plume(pts,width,n,pale,light,weight=0,turn=0,lanes=3){
   const axis=new T.CatmullRomCurve3(pts),M=pale?6:9;
   // Use a fixed crosswise guide at the hem. The quill passes through
   // horizontal on its return, so a fixed face normal would flip it over.
   const guide=pale?null:V(n.z,0,-n.x).normalize();
   const frames=Array.from({length:M+1},(_,j)=>{
     const t=j/M,d=axis.getTangent(t);
     const lat=(pale?n.clone().cross(d):guide.clone().addScaledVector(d,-d.dot(guide))).normalize();
     if(turn)lat.applyAxisAngle(d,turn*(.64+.34*sin(PI*t)));
     return [axis.getPoint(t),lat,d.clone().cross(lat).normalize()]
   });
   // Join the two root spans of the hem inside the wool. Keep the exact
   // original samples along the curl and the four lanes on the top tier.
   const sections=pale?M:M-1;
   grid('Down',lanes,sections,(u,v)=>{
     const j=Math.round(v*sections),i=(!pale&&j>0)?j+1:j,t=i/M;
     const [p,lat,out]=frames[i],f=2*u-1;
     const loft=width*(.28-.41*f*f)*(.52+.48*sin(PI*t));
     const pt=p.clone().addScaledVector(lat,width*f*(.94+.1*t)).addScaledVector(out,loft);
     const rise=.33+.37*t+.1*sin(PI*t)+.14*(1-f*f)+light;
     const tone=pale?mix(pearlShadow,snow,clamp(rise)):mix(quill,graphite,clamp(rise-.175+.105*t));
     return [pt,tone,u,1-t,pale?0:1+weight]
   // The outer corners of 11-feather.webp are transparent at the point.
   // Leave a full cell at the right on the coarsest vanes for texture filtering.
   },lanes===3&&sections===6?1:2);
 }
 // Long mantle feathers fall over the sleeve and the back. The shorter
 // upper rows interleave, meeting at the base of the high collar.
 for(let layer=0;layer<3;layer++){
   const count=[14,11,9][layer];
   for(let j=0;j<count;j++){
     const u=j/(count-1),a=L(-1.89,1.96,u)+.022*sin(j*9+layer),x=cos(a),z=sin(a);
     const q=Math.abs(z),d=.013*sin(8*a+layer)+.012*cos(17*a+2*layer);
     const drop=.179+.015*q+.014*z-.054*layer+d;
     const root=V(-.108-.023*x,.412-.01*z+.003*layer,.069*z);
     const crest=V(-.14-.07*x,.435-.04*q-.01*z+layer*.002,.13*z);
     const bow=V(-.179-(.098+.003*layer)*x,.405-.52*drop,(.17+.002*layer)*z+.003);
     const tip=V(-.191-(.136-.002*layer)*x+.023*z-.012*sin(4*a),.416-drop,
                   (.167+.006*layer)*z-.032*x+.005*layer);
     if(layer>0){crest.y+=.006;bow.y+=.006;tip.x-=.009*x}
     plume([root,crest,bow,tip],(.063-.006*layer)*(1+.085*cos(a*9)),V(-x,.38+layer*.18,z).normalize(),true,-.144+.059*layer+.044*sin(8*j),0,0,layer===2?4:3);
   }
 }
 // Short overlapping coverts follow the rear deltoid under the long tips.
 for(let j=0;j<9;j++){
    const a=-1.96+.31*j,x=cos(a),z=sin(a);
    const pt=(x0,y,rx,rz)=>V(-x0-rx*x,y,rz*z);
    plume([pt(.138,.407,.032,.084),pt(.167,.373,.084,.139),
       pt(.185,.303,.104,.143),pt(.185,.228+.011*cos(7*a),.102,.13)],
       .051,V(-x,.11,z).normalize(),true,-.158+.037*cos(j*8));
 }
 // The top tier sweeps away from the collar and rolls over the sleeve.
 // Keep the near barbs curved away from the clasp and chest chains.
 for(const [a,b,c,d,r,n] of [
   [[-.088,.403,.103],[-.12,.379,.168],[-.163,.34,.191],[-.176,.269,.17],.04,[-.2,.32,1]],
   [[-.098,.41,.095],[-.166,.384,.164],[-.22,.342,.168],[-.256,.279,.126],.05,[-.35,.34,1]],
   [[-.104,.418,.082],[-.169,.405,.15],[-.24,.379,.145],[-.308,.321,.109],.046,[-.31,.59,1]],
   [[-.116,.418,.033],[-.188,.428,.092],[-.265,.403,.096],[-.326,.372,.061],.045,[-.18,.87,.61]],
   [[-.13,.418,-.032],[-.182,.426,-.093],[-.264,.405,-.103],[-.294,.346,-.136],.046,[-.32,.86,-.66]],
   [[-.11,.416,-.058],[-.154,.401,-.146],[-.206,.37,-.175],[-.265,.309,-.16],.049,[-.21,.59,-1]]
 ])plume([a,b,c,d].map(p=>V(...p)),r,V(...n).normalize(),true,.088,0,0,4);
 // The trim follows only the outside cut, from one lapel round the back to
 // the other. Each root is registered to the actual hem of its own panel.
 for(const {s,panel} of tailPanels){
   function tipFrame(u){
     const a=L(.584,PI,u),n=V(s*sin(a),0,cos(a)),edge=panel(u,1);
     const front=Math.max(0,cos(a)),back=Math.max(0,-cos(a));
     return {edge,n,front,back}
   }
   // Matte reverse of the tail, rolled into the outside of the wool.
   grid('Velvet',22,1,(u,t)=>{
     const {edge,n,back}=tipFrame(u);
     const p=edge.clone().addScaledVector(n,-.018+.028*t);
     p.y+=.026-t*(.077-.035*back+.016*pow(back,8));p.x+=s*.018*t*(1-u);
     return [p,mix(black,ink,.61-.26*t),u,t,.2]
   });
   // Start each vane against its own panel, drop below the rolled edge
   // and turn through the low point before raising the fine tip.
   for(let layer=0;layer<3;layer++){
     const count=[12,11,7][layer];
     for(let j=0;j<count;j++){
       const u=layer===2?.052+.483*j/(count-1):(.53+j+.46*layer)/(count-.125+.46*layer);
       const {edge,n,front,back}=tipFrame(u);
       const phase=sin(j*8.15+layer*2.52),tier=layer*.5;
       const side=1-back*.265;
       const reach=(.132-.017*tier+.012*cos(j*5.1+layer*.9))*side;
       const fall=.089+.03*front-.026*back-.068*tier+.009*phase;
       const rise=(.055+.033*tier+.012*sin(5.3*j-1.4*layer))*side;
       const dir=V(n.x+s*(.36*front+.044),0,n.z-.33*front+.055*phase).normalize();
       const blade=(r,h)=>edge.clone().addScaledVector(dir,r).add(V(0,h,0));
       const root=panel(u,.813+.018*layer,-.011);
       const t0=.005+.008*tier;
       const tuft=[
         root,
         blade(t0,.012+.038*tier),
         blade(t0+.020,-fall*.67+.01*tier),
         blade(.564*reach,-fall),
         blade(.868*reach,-fall+.36*rise),
         blade(reach,-fall+rise)
       ];
       const r=(.058-.008*layer+.007*front)*(.96+.069*phase);
       plume(tuft,r,dir,false,-.124+.12*layer+.051*phase,j*.83+layer*1.94+s*.17,s*(.21+.67*front+.12*phase))
     }
   }
 }
 // The mantle starts entirely behind the arm pivots. A row shares the
 // same fall distance across its width until it runs into a torn tip.
 const torn=[[0,.092],[.018,.027],[.036,-.072],[.059,-.047],[.065,-.028],
   [.083,-.092],[.115,-.138],[.124,-.083],[.129,-.075],[.146,.021],
   [.153,-.051],[.177,-.096],[.195,-.071],[.217,-.153],[.246,-.203],
   [.26,-.18],[.271,-.11],[.292,-.128],[.319,-.062],[.328,-.012],
   [.339,-.075],[.35,-.055],[.374,-.15],[.403,-.183],[.432,-.182],
   [.445,-.154],[.458,-.072],[.466,-.155],[.494,-.182],[.518,-.211],
   [.526,-.147],[.541,-.165],[.558,-.094],[.57,-.053],[.58,-.087],
   [.586,-.072],[.617,-.154],[.64,-.133],[.663,-.101],[.675,-.158],
   [.691,-.189],[.71,-.159],[.726,-.105],[.746,-.073],[.757,.009],
   [.763,-.027],[.78,-.014],[.799,-.111],[.819,-.145],[.847,-.165],
   [.856,-.131],[.883,-.093],[.909,-.056],[.917,.015],[.928,-.026],
   [.946,-.048],[.961,-.01],[.973,.045],[1,.068]];
 const cloth=(i,v)=>{
   const [u,hem]=torn[i],h=hem*.96-.005,x=u*2-1,side=x*x;
   const y0=.407-.018*side,reach=v*(y0-h),t=reach/.63;
   const widen=.161+.052*(1-pow(1-clamp(t*4),2))+.041*t;
   const crease=.015*cos(10*PI*u+.41*sin(6*t))+.008*sin(17*PI*u+1.7*t)+.006*cos(25*PI*u-t);
   const fall=.032*clamp(t*3)+.126*t*t;
   const z=-.167+.049*side-fall-crease*clamp(t*6);
   const p=V(x*widen+.011*t*sin(16*u+3*t),y0-reach,z);
   const shade=.455+.13*t+.196*cos(10*PI*u+.45*sin(6*t))+.108*sin(17*PI*u+1.7*t)+.077*cos(25*PI*u-t);
   return [p,mix(ink,ash,shade),u,t,-1]
 };
 const rows=[0,.089,.178,.272,.37,.47,.57,.67,.77,.866,.95,.991,1];
 grid('Velvet',torn.length-1,rows.length-1,(u,v)=>{
   const p=cloth(Math.round(u*(torn.length-1)),rows[Math.round(v*(rows.length-1))]);
   if(v===1)p[1]=mix(ash,tin,.34+.15*sin(43*u));
   return p
 });
 // Negative weights mark only the cape. Bending takes place in the same
 // draw as the jacket, with no per-frame geometry rebuild or extra mesh.
 clothMotion(`
 // Front flaps share the same motion field as their trim and silver piping.
 // The tip mask grows from zero at the root and adds a delayed curl per vane.
 if(drift>0.0){
   p=position;
   float reach=smoothstep(.0,.37,.167-p.y);
   vec2 outDir=normalize(vec2(p.x,p.z*1.16));
   float wave=sin(time*2.47+3.3*p.x-4.6*reach+2.5*p.z);
   float sway=sin(time*8.05-1.4*reach);
   float side=outDir.x;
   float step=pace*sway*side;
   p.x+=reach*(.009*wave+.017*pace*cos(time*4.025-1.8*reach));
   p.z+=reach*(.009*wave-.045*pace+.036*step);
   p.y+=reach*(.006*wave+.012*pace+.009*step);
   p.xz+=outDir*reach*(.006*wave+.013*pace);
   if(kind>8.5){
     float tip=1.0-uv.y;
     float curl=tip*tip*(.008*sin(time*3.42-2.5*tip+drift)+.007*wave+
             pace*(.006+.011*sin(time*8.05+drift*.51-3.1*tip)));
     p.y+=curl;
     p.xz+=outDir*(.61*curl);
     bentNormal.y+=curl*4.2;
   }
 }
 if(drift<0.0){
   if(mantle<.5){gl_Position=vec4(0.,0.,2.,1.);return;}
   p=position;
   float u=uv.x, t=uv.y, side=2.0*u-1.0;
   float reach=smoothstep(.117,.94,t);
   float open=smoothstep(.08,.60,t);
   float stride=pace*(.92+.08*pace);
   float wave=sin(3.12*time-5.8*t+2.65*side);
   float ripple=sin(5.13*time-8.47*t+7.74*side);
   float stepWave=sin(8.05*time-5.47*t+.81*side);
   float angle=open*(.045+.415*stride)
       +reach*((.064+.055*stride)*wave+.046*ripple+.073*stride*stepWave);
   float c=cos(angle),s=sin(angle);
   vec2 hinge=vec2(.373-.012*side*side,-.175+.045*side*side);
   mat2 tilt=mat2(c,s,-s,c);
   p.yz=hinge+tilt*(p.yz-hinge);
   bentNormal.yz=tilt*bentNormal.yz;
   bentNormal.x+=open*bentNormal.z*(.118*cos(5.13*time-8.47*t+7.74*side)+.054*wave);
   p.x+=reach*((.032+.019*stride)*sin(2.18*time-3.83*t)
       +.014*wave+.011*stride*stepWave+.013*side*ripple);
   p.y+=reach*(.013+.013*stride)*ripple;
   p.z+=open*(.014*wave+.010*sin(3.65*time-7.42*t+9.2*side));
 }
 `);
 // Collar wraps behind the white shoulder without covering the cape clasp.
 const neck=(a,v)=>{
   const k=1-cos(a);
   return V((.143+.019*v)*sin(a),.337+.004*k+.076*v,(.14+.044*v)*cos(a)-.006)
 };
 grid('Silk',24,3,(u,v)=>[neck(L(.495,tau-.495,u),v),mix(ink,slate,.24+.35*sin(PI*v))]);
 grid('Velvet',16,2,(u,v)=>[neck(L(1.63,4.65,u),.28+.56*v).add(V(0,0,-.017*sin(PI*v))),coal]);
 // Structured lapel with a sharp notch at the wearer's left shoulder.
 const flap=brocade([
 [.058,.419,.146,.111,.421,.131],[.058,.384,.16,.208,.372,.094],
 [.055,.36,.174,.107,.358,.151],[.047,.336,.172,.172,.343,.131],
 [.027,.307,.177,.143,.316,.151],[.004,.279,.163,.107,.279,.158],[-.032,.243,.155,.076,.249,.163],[-.038,.215,.145,.051,.226,.157]],
 'Silk',(u,t)=>mix(jet,slate,.22+.45*sin(PI*u)),.006);
 const piping=[[.108,.424,.132],[.177,.392,.114],[.206,.372,.103],[.172,.368,.131],[.105,.358,.159],[.171,.343,.138]];
 grid('Metal',2,5,(u,v)=>{
   const [x,y,z]=row(piping,v);
   return [V(x+.004*u,y+.0045*u,z+.004+.001*sin(PI*u)),u===.5?glint:silver]
 });
 brocade([[-.055,.411,.107,-.135,.385,.094],[-.047,.347,.15,-.153,.336,.103],[-.01,.292,.15,-.089,.256,.135],[.004,.267,.149,-.038,.215,.142]],'Silk',(u,v)=>mix(wool,slate,.25+.26*sin(PI*u)));
 // Lapel return tucked underneath the chain pin.
 tube([V(.171,.344,.139),V(.153,.33,.151),V(.139,.316,.157),V(.108,.277,.165),V(.079,.25,.17),V(.052,.224,.163)],.00225,edge,'Metal',9,4);
 // Small keeper joining both sides of the collar at the nape.
 const keeper=(x,y,d=0)=>V(x,.368+y,-.19+1.17*x*x-d);
 grid('Silk',6,1,(u,v)=>[keeper((u-.5)*.128,(v-.5)*.033,.003*sin(PI*u)),mix(ink,slate,v)]);
 for(const s of [-1,1])grid('Metal',2,4,(u,v)=>{
   const x=.007+.052*v;
   return [keeper(s*x,-.018+.024*v+.007*(u-.5),.007+.003*sin(PI*u)),u===.5?silver:tin]
 });
 grid('Velvet',12,1,(u,v)=>[keeper(.065*cos(tau*u),.018*sin(tau*u),-.042*v),ink]);
 // Recess a small matching stone into the rear clasp.
 const mold=[[1,.0],[.89,.003],[.68,.006],[.57,.007],[.048,.013]];
 for(const [key,i,n] of [['Metal',0,2],['Gem',2,2]])grid(key,8,n,(u,v)=>{
   const j=i+Math.round(n*v),[r,d]=mold[j],b=Math.round(8*u)%2?.739:1;
   return [keeper(sin(tau*u)*.015*r*b,cos(tau*u)*.023*r*b-.007,d+.008),[iron,glint,tin,rgb('aa0425'),rgb('ff2940')][j]]
 });
 // The two silver chains share one lapel pin.
 const start=V(.14,.318,.161);
 for(let k=0;k<2;k++){
   const end=V(-.054,.264-.04*k,.161);
   const chain=t=>{
     const q=4*t*(1-t);
     return start.clone().lerp(end,t).add(V(.003*q,-(.046+.032*k)*q,(.023+.003*k)*q))
   };
   const count=21+5*k;
   grid('Metal',2,2*count,(u,t)=>{
     const p=chain(t),a=chain(t+.0001).sub(p).normalize(),phase=cos(t*tau*count);
     const n=V(-a.y,a.x,0).normalize();
     p.addScaledVector(n,(u-.5)*(.0081-.0027*phase));
     p.z+=.0027*sin(PI*u);
     return [p,u===.5?glint:mix(tin,silver,.5-.44*phase)]
   });
   oval(end,.008,.008,.005,silver,'Metal',0,6,3)
 }
 oval(start,.01,.01,.006,glint,'Metal',0,7,3);
 // Faceted rhombus with bevelled double silver setting.
 const bezel=[[1,.001],[.944,.006],[.846,.009],[.74,.006],[.647,.009],[.39,.017],[.025,.019]];
 for(const [key,b,e] of [['Metal',0,3],['Gem',3,6]])grid(key,8,e-b,(u,v)=>{
    const i=b+Math.round((e-b)*v),a=tau*u,[r,z]=bezel[i],k=(Math.round(8*u)%2?.745:1);
    const c=(i===3&&b===0)?iron:[tin,glint,silver,ox,rgb('af0018'),rgb('fc1631'),rgb('ff8b81')][i];
    return [V(.0315*sin(a)*k*r,.361+.047*cos(a)*k*r,.158+z),mix(c,black,.105+.096*sin(a+.46))]
 });
 for(let s of [-1,1]){
   brocade([[s*.006,.399,.148,s*.014,.388,.15],[s*.029,.368,.155,s*.051,.366,.153],[s*.019,.328,.153,s*.035,.338,.152],[0,.295,.163,0,.296,.163]],'Silk',(u,v)=>mix(tin,white,.7+.24*sin(PI*u)));
 }

 grid('Silk',12,1,(u,v)=>[V(.028*sin(tau*u),.361+.038*cos(tau*u),.126+.033*v),tin]);
 for(const s of [-1,1]){
   const i=s<0?0:1;
   joint(av.arms[i],'No. 08 · cuff');
   {
     // Charcoal coat sleeves. The inset shoulder cap follows the arm pivot.
     const wool=rgb('1a1921'), nap=rgb('393942'), facing=rgb('111118');
     const pewter=rgb('93939f'), silver=rgb('dad9e0'), silk=rgb('fffdf9');
     const cut=[
       [-.233,.053,.056,0,.023],[-.166,.062,.065,0,.011],
       [-.135,.064,.066,-s*.001,.007],[-.118,.062,.064,-s*.002,.006],
       [-.097,.067,.068,-s*.004,.004],[-.065,.068,.071,-s*.006,.002],
       [-.029,.071,.076,-s*.011,0],[.003,.067,.073,-s*.019,0],
       [.024,.058,.064,-s*.035,0],[.036,.045,.049,-s*.052,0],[.044,.017,.022,-s*.073,0]
     ];
     limb(cut,(v,a)=>mix(wool,nap,.25+.115*cos(a*3+v*2)+.09*sin(12*v)),'Velvet',16);
     // A turned cuff with a narrow rolled lip, edged with silver braid.
     function cuff(a,t,d=0){
       const r=.071-.004*t+.0015*sin(PI*t)+d;
       return V(s*r*sin(a),-.239+.083*t,.025-.014*t+(r+.002)*cos(a));
     }
     grid('Silk',20,4,(u,v)=>[cuff(tau*u,v),mix(facing,nap,.31+.13*cos(3*tau*u)+.12*sin(PI*v))]);
     for(const t of [0,1]){
       grid('Velvet',20,1,(u,v)=>[cuff(tau*u,t,-v*(t?.009:.025)),facing]);
       grid('Metal',20,1,(u,v)=>[cuff(tau*u,t?.949+.051*v:.016+.063*v,.0012),mix(pewter,silver,v)]);
     }
     limb([[-.251,.046,.048,0,.026],[-.248,.063,.066,0,.026],[-.237,.064,.067,0,.024]],facing,'Silk',16);
     // Trace mirrored, tapered scrollwork directly on the cuff cylinder.
     function stitch(path,n,width,mid,sign,leaf=false){
       const c=new T.CatmullRomCurve3(path.map(([x,y])=>V(x,y,0)));
       grid('Metal',1,n,(u,v)=>{
         const p=c.getPoint(v),t=c.getTangent(v);
         const taper=Math.max(0,sin(PI*v));
         const span=(u-.5)*width*(leaf?taper:.51+.49*pow(taper,.66));
         const a=mid+sign*(p.x-span*t.y);
         return [cuff(a,(p.y+span*t.x)*.827+.101,.0025),u?silk:mix(pewter,silver,.65)];
       })
     }
     for(const mid of [.23,.23+PI]){
       for(const k of [-1,1]){
         stitch([[.015,.126],[.306,.176],[.53,.369],[.648,.66],[.924,.776],[1.16,.632],
                 [1.162,.398],[1.013,.296],[.858,.354],[.853,.48],[.949,.511]],22,.093,mid,k);
         stitch([[.052,.133],[.162,.358],[.36,.473],[.473,.67]],7,.129,mid,k,true);
         stitch([[.528,.366],[.425,.253],[.368,.099]],5,.087,mid,k,true);
         stitch([[1.168,.514],[1.302,.374],[1.42,.147]],6,.085,mid,k,true);
       }
       stitch([[0,.225],[0,.565],[0,.866]],6,.209,mid,1,true);
     }
   }
   joint(av.legs[i],'No. 08 · boot');
   // Keep the original heel liner, welt, sole and toe box. The trouser
   // and fitted shaft enclose the rest of the generic leg liner.
   limb([[-.263,.054],[-.195,.05]],coal,'Velvet',14);
   limb([[-.275,.062,.089,0,.024],[-.257,.062,.085,0,.024],[-.234,.055,.055,0,.002],[-.138,.064,.063]],jet,'Silk',14);
   oval(V(0,-.259,.034),.066,.045,.091,jet,'Silk',0,14,6);
   limb([[-.302,.001,.001,0,.032],[-.3,.061,.088,0,.032],[-.29,.067,.093,0,.032],[-.28,.065,.09,0,.032],[-.277,.061,.088,0,.032]],black,'Velvet',16);
   limb([[-.145,.062,.063],[-.115,.07,.067],[-.064,.073,.072],[.022,.08,.079],[.062,.066,.066]],(v,a)=>mix(jet,slate,.28+.078*cos(5*a)),'Velvet',16);
   limb([[-.231,.058,.059],[-.196,.063,.065],[-.136,.071,.071],[-.127,.071,.07],[-.124,.069,.068]],(v,a)=>mix(black,coal,.23+.12*cos(3*a)),'Silk',16);
 }
};
