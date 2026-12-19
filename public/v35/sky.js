// Shared by the game, the fallback map and the standalone viewer.
// The game bundles this file inline so offline fallback needs no map request.
window.TianhouSky35=function(T){
 const skyDome=new T.Mesh(new T.SphereGeometry(148,24,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{phase:{value:0},orb:{value:new T.Vector3()},sunDir35:{value:new T.Vector3()},moonDir35:{value:new T.Vector3()},glare35:{value:1},seaHaze35:{value:new T.Vector3()},drift35:{value:new T.Vector2()},cloudCover35:{value:0},lightning35:{value:0},island35:{value:0}},vertexShader:`
varying vec3 ray;
void main(){ray=position;gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;}`,fragmentShader:`
varying vec3 ray;uniform float phase;uniform vec3 sunDir35,moonDir35,seaHaze35;uniform vec2 drift35;
uniform float cloudCover35,lightning35,island35;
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
  vec2 star=vec2(atan(v.x,v.z),asin(clamp(v.y,-1.,1.)))*92.;
  float a=hash(floor(star)),b=length(fract(star)-.5);
  c+=vec3(.96,.946,.82)*smoothstep(.935,.998,a)*exp(-b*12.)*smoothstep(.016,.23,h)*smoothstep(.08,.94,m);
 }
 vec2 p=v.xz/(h+.04)*vec2(1.38,1.62)+vec2(7.84,1.54)+drift35;
 float mass=pile(p+vec2(.8*pile(.49*p),0.))+.07*n(p*10.);
 float veil=smoothstep(.55,.668,mass)*smoothstep(.012,.137,h);
 vec3 edge=mix(vec3(1.,.997,.949),vec3(1.,.718,.509)+along*vec3(.2,.15,.065),e);
 vec3 shade=mix(vec3(.686,.802,.938),vec3(.556,.368,.561),e);
 vec3 vapor=mix(edge,shade,smoothstep(.61,.84,mass)*.84);
 c=mix(c,mix(vapor,vec3(.116,.156,.309)+pearl*.071,m),veil*(.91-.37*m)*smoothstep(.05,.26,d));
 float ribbon=smoothstep(.52,.74,pile(p*vec2(.61,2.2)+1.41));
 c=mix(c,edge,.21*ribbon*(1.-m)*smoothstep(.01,.22,h));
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
  c=mix(c,cloud,clamp(cloudCover35*.87,0.,1.));
 }
 if(island35>0.&&v.y<0.)c=mix(c,vec3(.19,.40,.56)*(1.-.77*m),smoothstep(0.,.15,-v.y));
 c+=vec3(.65,.72,.88)*lightning35;
 gl_FragColor=vec4(c,1.);
}
`}));
 skyDome.name='北岸森林：晴空與月夜';skyDome.frustumCulled=false;skyDome.renderOrder=-10000;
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
  u.glare35.value=sat(source.y/.085);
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
  wind+=dt*.000003;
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
