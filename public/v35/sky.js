// Shared by the game, the fallback map and the standalone viewer.
// The game bundles this file inline so offline fallback needs no map request.
window.TianhouSky35=function(T){
 // Static, tileable noise for star dust and the fine folds of the curtains.
 // One small texture, independent of screen size. No secondary sky draw.
 const grain35=(()=>{
  let seed=71537;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const data=new Uint8Array(256*256*4);
  for(let i=0;i<data.length;i+=4){
   data[i]=random()*255;data[i+1]=random()*255;
   data[i+2]=random()>.946?random()*255:0;data[i+3]=255;
  }
  const tex=new T.DataTexture(data,256,256,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.needsUpdate=true;
  return tex;
 })();
 const skyDome=new T.Mesh(new T.SphereGeometry(148,24,18),new T.ShaderMaterial({side:T.BackSide,extensions:{derivatives:true},depthWrite:false,fog:false,uniforms:{fwDim35:{value:0},cumulus35:{value:0},grain35:{value:grain35},wind35:{value:0},phase:{value:0},orb:{value:new T.Vector3()},sunDir35:{value:new T.Vector3()},moonDir35:{value:new T.Vector3()},glare35:{value:1},seaHaze35:{value:new T.Vector3()},drift35:{value:new T.Vector2()},cloudCover35:{value:0},lightning35:{value:0},island35:{value:0}},vertexShader:`
varying vec3 ray;
void main(){ray=position;gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;}`,fragmentShader:`
varying vec3 ray;uniform float phase;uniform vec3 sunDir35,moonDir35,seaHaze35;uniform vec2 drift35;
uniform float cumulus35,cloudCover35,lightning35,island35,wind35,fwDim35;
uniform sampler2D grain35;
// World directions keep the dust lanes fixed as the player moves or turns.
vec3 nightLights35(vec3 v,float az,float h){
 vec3 light=vec3(0.);
 float belt=dot(v,vec3(.812,-.50,.296));
 if(abs(belt)<.39){
  vec2 uv=v.xz*(1.46/(1.+h));
  vec2 warp=texture2D(grain35,uv*.032).rg-.5;
  vec2 st=uv+.069*warp;
  vec2 soft=texture2D(grain35,st*.069).rg;
  vec2 clumps=texture2D(grain35,st*.24).rg;
  vec3 speck=texture2D(grain35,uv*1.41).rgb;
  float dust=soft.x*.49+clumps.x*.31+speck.x*.2;
  float lane=abs(belt+.115*warp.y+.044*(clumps.y-.5));
  float mist=1.-smoothstep(.0,.32+warp.x*.12,lane);
  float spine=(1.-smoothstep(.015,.135,lane))*(.31+.69*smoothstep(.015,.05,lane));
  light+=vec3(.116,.128,.285)*mist*(.28+dust*.72);
  light+=mix(vec3(.36,.24,.32),vec3(.27,.41,.53),soft.y)*spine*dust*dust;
  light+=vec3(.64,.77,1.)*smoothstep(.09,.66,speck.b)*(mist*.36+spine*.79);
 }
 if(h<.94){
  // Wind bends the curtain and carries finer folds along it. Cyclic azimuth
  // and repeat wrapping keep both the hem and shafts continuous at +/- pi.
  float u=az*.15915494, t=wind35;
  float sway=sin(az*2.-t*.62+.6);
  float wave=sin(az*3.+t*.86+1.14*sway);
  float curl=sin(az*7.-t*.69+1.9*wave);
  float arc=.48-.055*v.z+.074*wave+.037*curl+.030*sway;
  float x=u+.042*h+.019*curl+.011*sin(az*9.-t*.58);
  float f=texture2D(grain35,vec2(x*2.+t*.008,.413)).r;
  float g=texture2D(grain35,vec2(x*6.-t*.011,.821)).g;
  float y=h-arc+.006*(f-.5);
  float fold=.605+.265*f+.13*g;
  float veil=smoothstep(-.049,.021,y)*(1.-smoothstep(.015,.358*fold,y));
  float hem=smoothstep(-.022,.009,y)*(1.-smoothstep(.005,.089,y));
  float shine=(.82+.18*sin(az*2.+wave+.67*t))*(.85+.15*curl);
  vec3 tint=mix(vec3(.098,.93,.70),vec3(.45,.23,.96),smoothstep(.014,.183,y+.027*wave));
  light+=tint*(.60*veil+.18*hem)*shine*fold*(1.-smoothstep(.8,.94,h));
 }
 return light;
}
float hash(vec2 a){vec3 b=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float pile(vec2 p){return n(p)*.59+n(p*2.12)*.26+n(p*4.46)*.11+n(p*9.4)*.04;}
void main(){
 vec3 v=normalize(ray);
 float h=max(0.,v.y),ds=length(v-sunDir35),dm=length(v-moonDir35),e=min(phase,1.),m=max(phase-1.,0.);
 vec3 horizon=mix(mix(vec3(.991,.954,.822),vec3(1.,.652,.498),e),vec3(.234,.308,.513),m);
 vec3 high=mix(mix(vec3(.083,.47,.835),vec3(.147,.197,.47),e),vec3(.024,.048,.143),m);
 vec3 c=mix(horizon,high,1.-exp(-3.34*h));
 c+=vec3(.216,.004,.034)*e*(1.-m)*exp(-pow(abs(h-.195)*5.8,2.));
 float sunFade=smoothstep(-.17,.015,sunDir35.y),moonFade=smoothstep(-.06,.02,moonDir35.y);
 float along=pow(max(0.,dot(v,sunDir35)),4.)*sunFade;
 float pearl=pow(max(0.,dot(v,moonDir35)),6.)*moonFade;
 float d=min(ds,dm);
 vec3 gold=mix(vec3(1.,.43,.16),vec3(1.,.78,.42),smoothstep(.01,.32,sunDir35.y));
 vec3 silver=vec3(.38,.61,1.);
 c+=gold*(along*(.067+.092*e*(1.-m))+.19*sunFade*exp(-ds*6.2));
 c+=silver*(.085*pearl+.16*moonFade*exp(-dm*6.2));
 if(m>.08){
  float az=atan(v.x,v.z);
  float clear35=smoothstep(.26,.96,m)*(1.-smoothstep(.04,.58,cloudCover35))*smoothstep(.032,.21,h)*smoothstep(.043,.228,dm);
  if(clear35>.001)c+=nightLights35(v,az,h)*clear35;
  // Stereographic cells have no longitude seam. Filter the core to roughly
  // one pixel at low render scales without blurring the whole star field.
  vec2 star=v.xz*(126./(1.+h));
  float a=hash(floor(star));
  vec2 q=fract(star)-.5;
  float px=clamp(length(dFdx(star)),.038,.55);
  float r=.048+.048*smoothstep(.985,1.,a);
  float b=dot(q,q), core=max(r,.48*px);
  float spot=1.-smoothstep(core*core*.12,(core+.44*px)*(core+.44*px),b);
  c+=vec3(.92,.96,1.)*smoothstep(.935,.999,a)*(spot+.098*exp(-b*24.))*smoothstep(.016,.23,h)*smoothstep(.08,.94,m);
 }
 float mass;
 if(cumulus35>.5&&m<.82){
  // Rounded cloud tops on a curved shell. Sample the same field toward
  // the sun to separate bright rims from shaded, blue-grey bases.
  vec2 uv=.041*v.xz/(h+.76)+drift35*.032;
  vec2 detail=texture2D(grain35,uv*3.8).rg;
  vec2 fine=texture2D(grain35,uv*10.6).rg;
  vec2 billow=uv+.00145*(detail-.5)+.00047*(fine-.5);
  vec2 body=texture2D(grain35,billow).rg;
  float lobe=texture2D(grain35,billow*1.93).r;
  float thickness=dot(body,vec2(.49,.16))+.188*lobe+.11*detail.r+.052*fine.x;
  mass=thickness;
  float bank=thickness+.065*(1.-h);
  float alpha=smoothstep(.547,.633,bank)*smoothstep(.032,.145,h)*(1.-smoothstep(.82,1.,m));
  vec2 shift=(sunDir35.xz-v.xz*.92)*.00128;
  vec2 behind=texture2D(grain35,billow+shift).rg;
  float light=smoothstep(-.10,.117,dot(body-behind,vec2(.8,.2))+.24*(detail.g-.5)+.037*fine.g);
  float lining=1.-smoothstep(.585,.68,bank);
  vec3 under=mix(vec3(.52,.693,.872),vec3(.464,.365,.59),e);
  vec3 crest=mix(vec3(1.,.998,.96),vec3(1.,.747,.572),e);
  vec3 cloud=mix(under,crest,.19+.67*light+.12*lining);
  cloud+=lining*(.076+.18*along);
  c=mix(c,mix(cloud,vec3(.13,.157,.28),m),alpha*(.97-.31*m)*smoothstep(.054,.17,d));
 }else{
 vec2 p=v.xz/(h+.04)*vec2(1.38,1.62)+vec2(7.84,1.54)+drift35;
 mass=pile(p+vec2(.8*pile(.49*p),0.))+.07*n(p*10.);
 float veil=smoothstep(.55,.668,mass)*smoothstep(.012,.137,h);
 vec3 edge=mix(vec3(1.,.997,.949),vec3(1.,.718,.509)+along*vec3(.2,.15,.065),e);
 vec3 shade=mix(vec3(.686,.802,.938),vec3(.556,.368,.561),e);
 vec3 vapor=mix(edge,shade,smoothstep(.61,.84,mass)*.84);
 c=mix(c,mix(vapor,vec3(.116,.156,.309)+pearl*.071,m),veil*(.91-.37*m)*smoothstep(.05,.26,d)*mix(1.,smoothstep(.82,.99,m),cumulus35));
 float ribbon=smoothstep(.52,.74,pile(p*vec2(.61,2.2)+1.41));
 c=mix(c,edge,.21*ribbon*(1.-m)*smoothstep(.01,.22,h));
 }
 // Independent discs in the existing sky pass. Clip against the true
 // horizon, including on high viewpoints where the ground falls away.
 float above=smoothstep(0.,.003,v.y);
 c+=gold*sunFade*(.14*exp(-ds*12.)+.18*exp(-ds*29.));
 c+=silver*moonFade*(.13*exp(-dm*12.)+.16*exp(-dm*29.));
 if(ds<.047){
  vec3 disk=mix(vec3(1.,.79,.42),vec3(1.,1.,.88),smoothstep(.0,.24,sunDir35.y));
  c=mix(c,disk,above*(1.-smoothstep(.042,.046,ds)));
 }
 if(dm<.041){
  vec3 right=normalize(vec3(-moonDir35.z,0.,moonDir35.x));
  vec2 uv=vec2(dot(v,right),dot(v,cross(right,moonDir35)))/.038;
  float mare=smoothstep(.43,.8,n(uv*2.3+12.)*.75+.25*n(uv*5.2));
  vec3 disk=mix(vec3(.98,.97,.88),vec3(.88,.945,1.),smoothstep(.0,.24,moonDir35.y));
  disk-=vec3(.112,.085,.042)*mare+vec3(.06,.04,.0)*dot(uv,uv);
  c=mix(c,disk,above*(1.-smoothstep(.036,.040,dm)));
 }
 // The water mesh is finite. Extend its haze to meet the disc at the horizon.
 if(v.y<0.&&island35<.5)c=mix(c,seaHaze35,smoothstep(.0,.003,-v.y));
 // Weather uses the existing sky pass. No second shell or moon sprites.
 if(cloudCover35>0.){
  vec3 cloud=mix(vec3(.66,.707,.774),vec3(.081,.107,.181),m);
  cloud*=.91+.11*mass-.17*h;
  float discMask35=smoothstep(.28,.88,cloudCover35)*(1.-smoothstep(.045,.25,min(ds,dm)));
  c=mix(c,cloud,mix(clamp(cloudCover35*.87,0.,1.),1.,discMask35));
 }
 if(island35>0.&&v.y<0.)c=mix(c,vec3(.19,.40,.56)*(1.-.77*m),smoothstep(0.,.15,-v.y));
 if(fwDim35>0.)c=mix(c,vec3(.016,.026,.066)*(1.9-1.1*clamp(v.y*1.6,0.,1.)),fwDim35*m); // 跨年煙火時極光、銀河退到後面，煙火才看得清楚
 c+=vec3(.65,.72,.88)*lightning35;
 gl_FragColor=vec4(c,1.);
}
`}));
 skyDome.name='北岸森林：晴空與月夜';skyDome.frustumCulled=false;skyDome.renderOrder=-10000;
 skyDome.material.addEventListener('dispose',()=>grain35.dispose());
 skyDome.raycast=()=>{};
 skyDome.userData.noSnow=skyDome.material.userData.noSnow=1;
 const u=skyDome.material.uniforms;
 // 0 noon, 1 amber horizon, 2 moonlight. Keep the chair's .38 preset
 // exactly at dusk and make the wrap from the end to the start of a day flat.
 const smooth=x=>x*x*(3-2*x);
 const clampPhase=t=>Math.min(2,Math.max(0,t));
 skyDome.phaseAt35=p=>{
  p-=Math.floor(p);
  if(p<=.32||p>=.97)return 0;
  if(p<.38)return smooth((p-.32)/.06);
  if(p<.5)return 1+smooth((p-.38)/.12);
  if(p<=.86)return 2;
  if(p<.925)return 2-smooth((p-.86)/.065);
  return 1-smooth((p-.925)/.045);
 };
 // The in-game clock starts at 08:00. East is +X. The two inclined
 // paths have different heights and separate rise/set times.
 const wrap=p=>p-Math.floor(p),sat=x=>smooth(Math.min(1,Math.max(0,x)));
 const preset=t=>t<=1?.12+.26*t:.38+.32*(t-1);
 function orbit(v,p,rise,span,height){
  const q=wrap(p-rise),a=Math.PI*(q<span?q/span:1+(q-span)/(1-span));
  const s=Math.sin(a);
  v.set(Math.cos(a),height*s,-Math.sqrt(1-height*height)*s);
 }
 let orbitalGlare35=0;
 skyDome.refreshGlare35=()=>{
  const clear=1-T.MathUtils.smoothstep(u.cloudCover35.value,.28,.88);
  u.glare35.value=orbitalGlare35*clear;
  return clear;
 };
 skyDome.setOrbit35=p=>{
  p=wrap(p);
  if(p===skyDome.orbit35)return;
  skyDome.orbit35=p;
  const sun=u.sunDir35.value,moon=u.moonDir35.value,key=u.orb.value;
  orbit(sun,p,.938,.463,.82);
  orbit(moon,p,.432,.480,.68);
  const lunar=moon.y>sun.y,source=lunar?moon:sun;
  // The only directional light fades away at the horizon. Move it to
  // the other side while dark, with no shader change or zero-length key.
  const start=p>.7?.912:.401,span=p>.7?.026:.031;
  if(p>start&&p<start+span){
   const a=smooth((p-start)/span)*Math.PI;
   key.set(-Math.cos(a),0,-Math.sin(a));
  }else key.copy(source);
  orbitalGlare35=sat(source.y/.085);skyDome.refreshGlare35();
  skyDome.beam35=sat(source.y/.155)*(lunar?.68:1);
  skyDome.lunar35=lunar;
 };
 const shadowDir=new T.Vector3();
 let shadowAt=-Infinity,finished=false;
 skyDome.shadowDue35=now=>{
  const dir=u.orb.value;
  if(finished||((now-shadowAt>=250)&&dir.distanceToSquared(shadowDir)>.000045)){
   finished=false;shadowDir.copy(dir);shadowAt=now;return true;
  }
  return false;
 };
 // Keep two depth targets, but only render one on a refresh. Compare depths
 // in their respective light spaces; blending packed depth bytes is invalid.
 skyDome.installMotion35=(root,sun,renderer,compact)=>{
  const caps=renderer.capabilities;
  if(!sun||new URLSearchParams(location.search).get('shadow')==='old'||
     caps.maxTextures<16||caps.maxVaryings<12||!T.ShaderChunk.lights_fragment_begin.includes('getShadow( directionalShadowMap'))return;
  const previous={value:null},matrix={value:new T.Matrix4()},fade={value:1};
  const seen=new Set(),guard='#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 1';
  const patch=chunk=>T.ShaderChunk[chunk].replace(/getShadow\( directionalShadowMap\[ i \], ([^\n;]*?), vDirectionalShadowCoord\[ i \] \)/g,
    'shadowBlend35( directionalShadowMap[ i ], $1, vDirectionalShadowCoord[ i ] )');
  const body=patch('lights_fragment_begin'),mask=patch('shadowmask_pars_fragment');
  root.traverse(o=>{
   if(!o.receiveShadow)return;
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(!m||seen.has(m)||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial))continue;
    seen.add(m);
    const before=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-shadowBlend35';
    m.onBeforeCompile=function(h,...args){
     before.call(this,h,...args);
     if(!h.vertexShader.includes('#include <shadowmap_vertex>')||!h.fragmentShader.includes('#include <shadowmap_pars_fragment>'))return;
     Object.assign(h.uniforms,{previous35:previous,previousMatrix35:matrix,fade35:fade});
     h.vertexShader=guard+'\nuniform mat4 previousMatrix35; varying vec4 previousCoord35;\n#endif\n'+h.vertexShader.replace('#include <shadowmap_vertex>',
      '#include <shadowmap_vertex>\n'+guard+'\npreviousCoord35=previousMatrix35*(worldPosition+vec4(shadowWorldNormal*directionalLightShadows[0].shadowNormalBias,0.));\n#endif\n');
     h.fragmentShader=h.fragmentShader.replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>
${guard}
uniform sampler2D previous35;
uniform float fade35;
varying vec4 previousCoord35;
float shadowBlend35(sampler2D tex,vec2 size,float bias,float radius,vec4 pos){
 float current=getShadow(tex,size,bias,radius,pos);
 if(fade35>=1.)return current;
 return mix(getShadow(previous35,size,bias,radius,previousCoord35),current,fade35);
}
#else
#define shadowBlend35 getShadow
#endif
`).replace('#include <lights_fragment_begin>',body).replace('#include <shadowmask_pars_fragment>',mask);
    };
    m.needsUpdate=true;
   }
  });
  const shadow=sun.shadow,at=new T.Vector3(),dir=new T.Vector3();
  let spare=null,start=-Infinity,span=1,stamp=0,mean=22,reset=true,interval=500;
  let frames=0,progress=1;
  skyDome.resetMotion35=()=>{reset=true;fade.value=1;previous.value=null;};
  skyDome.disposeMotion35=()=>{spare?.dispose();spare=null;previous.value=null;};
  skyDome.shadowDue35=now=>{
   const dt=now-stamp;stamp=now;
   if(dt>5&&dt<1000)mean+=.08*(Math.min(100,dt)-mean);
   const low=mean>35||compact,oblique=u.orb.value.y<.5;
   interval=duration?(low?160:95):skyDome.lunar35?(low?950:750):oblique?(low?420:245):(low?690:470);
   interval=Math.max(interval,mean*5);
   const changed=dir.distanceToSquared(u.orb.value)>1e-9;
   const due=reset||finished||(frames>=(low?5:3)&&progress>=.96&&
    now-shadowAt>=interval&&changed&&skyDome.beam35>.005);
   finished=false;
   return due;
  };
  skyDome.beforeDraw35=(cam,sm,now)=>{
   if(!sm.enabled)return;
   frames++;
   progress=Math.min(1,progress+.34,Math.max(0,(now-start)/span));
   fade.value=progress;
   if(!sm.needsUpdate)return;
   const delta=dir.distanceToSquared(u.orb.value);
   const jump=reset||!shadow.map||at.distanceToSquared(cam.position)>25||delta>.04;
   if(!jump&&(delta>1e-10||fade.value<1)){
    // Keep blending through a walking refresh without overwriting history.
    if(fade.value>=.92){
     spare??=shadow.map.clone();
     matrix.value.copy(shadow.matrix);
     const old=shadow.map;shadow.map=spare;spare=old;previous.value=old.texture;
     start=now;span=duration?Math.min(95,interval*.7):interval*.96;
     progress=fade.value=0;
    }
   }else if(jump){start=-Infinity;progress=fade.value=1;previous.value=null;}
   frames=0;reset=false;shadowAt=now;at.copy(cam.position);dir.copy(u.orb.value);
  };
 };
 // Only the shortcut animation stretches twilight. Natural time keeps
 // moving at one turn per 1440 seconds, including midday and midnight.
 const clock=[0,.12,.32,.38,.401,.432,.50,.70,.86,.912,.938,.97,1];
 const dial= [0,.10,.21,.32,.38, .47, .55,.63,.71,.79, .87, .96,1];
 function remap(p,a,b){
  const n=Math.floor(p),x=p-n;
  let i=1;while(x>a[i])i++;
  return n+b[i-1]+(b[i]-b[i-1])*(x-a[i-1])/(a[i]-a[i-1]);
 }
 let last,goal,shown,filtered,from,elapsed=0,duration=0,wasShow=false,wind=0;
 function publish(p){
  shown=p;
  skyDome.clock35=wrap(p);
  return skyDome.phaseAt35(skyDome.clock35);
 }
 skyDome.sampleCycle35=(ratio,now=performance.now(),show=false)=>{
  // Shared game-day seed. The choice changes only before dawn, never on a camera turn.
  const day35=Math.floor(Date.now()/1440000+.20);
  if(day35!==skyDome.day35){
   skyDome.day35=day35;
   const seed=Math.imul(day35^(day35>>>13),0x9e3779b1);
   u.cumulus35.value=(seed^(seed>>>16))&1;
  }
  const target=wrap(ratio);
  if(last===undefined){
   last=now;wasShow=show;
   return publish(filtered=goal=target);
  }
  const delta=Math.max(0,now-last);
  const step=target-wrap(goal),diff=step-Math.round(step);
  if(Math.abs(diff)>.002||show!==wasShow){
   const gap=target-wrap(shown);
   const phaseGap=Math.abs(skyDome.phaseAt35(target)-skyDome.phaseAt35(shown));
   // Day to night goes through sunset. Night to day goes through dawn.
   const travel=phaseGap>1.55?wrap(gap):gap-Math.round(gap);
   goal=filtered=shown+travel;wasShow=show;last=now;elapsed=0;
   from=remap(shown,clock,dial);
   duration=Math.abs(travel)<1e-8?0:show?4000:Math.max(2000,5000*phaseGap,Math.abs(travel)*9000);
   return publish(shown);
  }
  if(delta<15)return skyDome.phaseAt35(shown);
  last=now;goal+=diff;
  const dt=Math.min(delta,120);
  wind+=dt*.000003;u.wind35.value=wind*40;
  u.drift35.value.set(1.45*Math.sin(wind),.72*(1-Math.cos(wind)));
  if(!duration&&shown===goal)return skyDome.phaseAt35(shown);
  filtered+=(goal-filtered)*(1-Math.exp(-dt/280));
  if(Math.abs(filtered-goal)<1e-8)filtered=goal;
  if(duration){
   elapsed+=dt;
   if(elapsed<duration){
    const end=remap(filtered,clock,dial);
    return publish(remap(from+(end-from)*smooth(elapsed/duration),dial,clock));
   }
   duration=0;finished=true;
  }
  return publish(filtered);
 };
 skyDome.samplePhase35=(t,now)=>skyDome.sampleCycle35(preset(clampPhase(t)),now);
 skyDome.gamePhase35=(daySeconds,fw,lake,island,now=performance.now())=>{
  u.fwDim35.value+=((fw?.dim35||0)-u.fwDim35.value)*(1-Math.exp(-Math.min(500,Math.max(0,now-(skyDome.dimAt35||now)))/900));skyDome.dimAt35=now;if(u.fwDim35.value<.004)u.fwDim35.value=0;
  const p=Number.isFinite(window.MZ_TOD)?window.MZ_TOD:(Date.now()/1000%daySeconds)/daySeconds;
  const show=!!(lake?.on||(!island?.on&&(fw?.on||(fw?.pendingAt>0&&fw.pendingAt-now<=4500))));
  // If the sky is already dark, never fast-forward through a sunrise.
  const night=wasShow?wrap(goal):skyDome.clock35;
  return skyDome.sampleCycle35(show?(night>=.5&&night<=.86?night:.68):p,now,show);
 };
 skyDome.setSkyPhase35=(t,p)=>{
  t=clampPhase(t);
  u.phase.value=t;
  const dusk=Math.min(1,t),night=Math.max(0,t-1);
  u.seaHaze35.value.set(.55+.23*dusk-.61*night,.79-.16*dusk-.38*night,.86-.25*dusk-.19*night);
  skyDome.setOrbit35(p??preset(t));
  return u.orb.value;
 };
 skyDome.setSkyPhase35(0);
 return skyDome;
};
