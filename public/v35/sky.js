// Shared by the game, the fallback map and the standalone viewer.
// The game bundles this file inline so offline fallback needs no map request.
window.TianhouSky35=function(T){
 const skyDome=new T.Mesh(new T.SphereGeometry(148,24,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{phase:{value:0},orb:{value:new T.Vector3()},cloudCover35:{value:0},lightning35:{value:0},island35:{value:0}},vertexShader:`
varying vec3 ray;
void main(){ray=position;gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;}`,fragmentShader:`
varying vec3 ray;uniform float phase;uniform vec3 orb;
uniform float cloudCover35,lightning35,island35;
float hash(vec2 a){vec3 b=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float pile(vec2 p){return n(p)*.59+n(p*2.12)*.26+n(p*4.46)*.11+n(p*9.4)*.04;}
void main(){
 vec3 v=normalize(ray);
 float h=max(0.,v.y),d=length(v-orb),e=1.-abs(phase-1.),m=max(phase-1.,0.);
 vec3 horizon=mix(mix(vec3(.991,.954,.822),vec3(1.,.652,.498),e),vec3(.234,.308,.513),m);
 vec3 high=mix(mix(vec3(.083,.47,.835),vec3(.147,.197,.47),e),vec3(.024,.048,.143),m);
 vec3 c=mix(horizon,high,1.-exp(-3.34*h));
 c+=vec3(.216,.004,.034)*e*exp(-pow(abs(h-.195)*5.8,2.));
 float along=pow(max(0.,dot(v,orb)),4.);
 vec3 gold=mix(vec3(1.,.74,.357),vec3(.28,.525,1.),m);
 c+=gold*(along*(.067+.092*e)+.19*exp(-d*6.2));
 if(m>.5){
  vec2 star=vec2(atan(v.x,v.z),asin(clamp(v.y,-1.,1.)))*92.;
  float a=hash(floor(star)),b=length(fract(star)-.5);
  c+=vec3(.96,.946,.82)*smoothstep(.935,.998,a)*exp(-b*12.)*smoothstep(.016,.23,h);
 }
 vec2 p=v.xz/(h+.04)*vec2(1.38,1.62)+vec2(7.84,1.54);
 float mass=pile(p+vec2(.8*pile(.49*p),0.))+.07*n(p*10.);
 float veil=smoothstep(.55,.668,mass)*smoothstep(.012,.137,h);
 vec3 edge=mix(vec3(1.,.997,.949),vec3(1.,.718,.509)+along*vec3(.2,.15,.065),e);
 vec3 shade=mix(vec3(.686,.802,.938),vec3(.556,.368,.561),e);
 vec3 vapor=mix(edge,shade,smoothstep(.61,.84,mass)*.84);
 c=mix(c,mix(vapor,vec3(.116,.156,.309)+along*.071,m),veil*(.91-.37*m)*smoothstep(.05,.26,d));
 float ribbon=smoothstep(.52,.74,pile(p*vec2(.61,2.2)+1.41));
 c=mix(c,edge,.21*ribbon*(1.-m)*smoothstep(.01,.22,h));
 float radius=mix(.044,.037,m);
 c+=gold*(.14*exp(-d*12.)+.18*exp(-d*29.));
 c=mix(c,mix(vec3(1.,1.,.88),vec3(.936,.98,1.),m),1.-smoothstep(radius-.002,radius+.002,d));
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
 skyDome.setSkyPhase35=t=>{
  u.phase.value=t;
  const h=t<=1?.87+(.155-.87)*t:.155+(.284-.155)*(t-1);
  const v=u.orb.value.set(-.254,0,-1).normalize();v.y=h;v.normalize();
 };
 skyDome.setSkyPhase35(0);
 return skyDome;
};
