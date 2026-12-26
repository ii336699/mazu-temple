// Silver Raven · split wearable slots for Couture v20. Game only.
// Load once after loom.js and looks.js, before creating any wearables.
// Use TenLoom.create(T,av,11,featherTexture,slot) with 'cloth' / 'back'.
// Tick both parts with the same clock. Detach each with its own dispose().
// The stand-alone preview already has its own cape switch. Do not load this there.
(function (w) {
 'use strict';
 if (!w.TenLoom || !w.Looks || !w.Backs || typeof w.Looks[11] !== 'function')
   throw new Error('Load Couture v20 loom.js and looks.js before raven-slots.js');
 if (w.Backs[11] && w.Backs[11].ravenSplitV20) return;
 if (w.Backs[11]) throw new Error('Back slot 11 is already assigned');

 const original = w.Looks[11];
 w.Looks[11] = function coat(api) {
   let skipped = 0;
   original({...api, grid(key, n, m, fn, ...rest) {
     // This inherited 58 × 12 velvet panel is the only negative-drift
     // surface in the v20 coat. Filter it once at construction.
     if (key === 'Velvet' && n === 58 && m === 12 && fn(0,0)[4] === -1) {
       skipped++;
       return;
     }
     api.grid(key, n, m, fn, ...rest);
   }});
   if (skipped !== 1) throw new Error('Unexpected Silver Raven geometry. Check the v20 asset version.');
 };

 // Extracted from v20. Keep the original material motion in both slots.
 // A back uses the torso parent only. It never drives the avatar's pose.
 w.Backs[11] = function ravenCape({V,PI,sin,cos,pow,rgb,mix,grid,clothMotion}) {
 const ink=rgb('1e1d26'),ash=rgb('52586b'),tin=rgb('727985');
 const clamp=x=>Math.max(0,Math.min(1,x));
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
 };
 w.Backs[11].ravenSplitV20 = true;
})(window);
