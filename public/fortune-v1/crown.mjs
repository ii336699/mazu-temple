// 財源廣進・聚寶盆金冠 | Three.js r128. Only loaded by avatars using this item.
// The mesh and lighting probe are shared. Materials and animation clocks belong to the wearer.

function studio(T,renderer){
 const w=512,h=256,data=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=j/h,strip=(a,b,c,d)=>Math.exp(-(((u-a)/c)**4+((v-b)/d)**4))
  let key=4.9*strip(.72,.69,.24,.055)+3.3*strip(.24,.75,.21,.085)+3*strip(.58,.46,.025,.17)+1.7*strip(.89,.4,.024,.14)
  let gold=1.8*strip(.72,.28,.23,.026)+1.7*strip(.18,.38,.19,.045)
  const l=.028+.245*v*v+key
  data.set([l+gold,l*.923+.4*gold,l*.85+.127*gold,1],4*(j*w+i))
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);tex.needsUpdate=true
 const gen=new T.PMREMGenerator(renderer),env=gen.fromEquirectangular(tex);gen.dispose();tex.dispose()
return env
}


// Three.js r128. Attach the scene once to the character's head socket.
function mountProsperity(T,asset,socket,env){
 const model=asset.scene
 socket.add(model)
 const loose=[model.getObjectByName('Tassel_L'),model.getObjectByName('Tassel_R'),model.getObjectByName('Knot_L'),model.getObjectByName('Knot_R')]
 const group=new T.Group();model.add(group);group.name='Blessings'
 const now={value:0}
 // A single phase sweeps over the pearl strands, stone settings and gold edges.
 const strength={value:1},wave={value:-10}
 const radiance=new T.Group()
 radiance.name='Pearlescence'
 const applied=new WeakSet()
 const installLustre=(mat,kind)=>{
  if(applied.has(mat))return
  applied.add(mat)
  const baseShader=mat.onBeforeCompile
  mat.customProgramCacheKey=()=> 'inlay-r4-'+kind
  mat.onBeforeCompile=shader=>{
   baseShader.call(mat,shader)
   Object.assign(shader.uniforms,{lTime:now,lOn:strength,lAge:wave})
   shader.vertexShader='varying vec3 nacreP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n nacreP=position;')
   let light=''
   if(kind==='Nacre'){
    light=`
     float nDot=clamp(normal.z,0.,1.);
     float fresnel=pow(1.-nDot,1.32);
     vec3 iridescence=.5+.5*cos(vec3(1.85,4.05,5.9)+fresnel*7.+nacreP.y*14.+3.*nacreP.x+1.14*lTime+1.5*normal.x);
     float highlight=pow(max(dot(normal,normalize(vec3(-.4,.56,.73))),0.),19.);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.51+.54*iridescence),lOn);
     totalEmissiveRadiance+=lOn*((.045+.29*fresnel+.17*lFlame)*iridescence+(.085+.18*lFlame)*vec3(.87,.79,.68)+highlight*vec3(.85,.94,1.));
    `
   }else if(kind==='CutGems'||kind==='Diamonds'||kind==='Ruby'){
    light=`
     float caustic=dot(reflect(vec3(0.,0.,-1.),normal),normalize(vec3(-.51,.61,.91)))+nacreP.y*1.7;
     float flashes=pow(.5+.5*sin(24.*caustic+2.4*lTime),13.);
     vec3 fire=.62+.38*cos(vec3(.4,2.3,4.5)+32.*caustic+lTime);
     totalEmissiveRadiance+=lOn*(fire*flashes*(.34+.92*lFlame)+lFlame*(.34*diffuseColor.rgb+.14*fire));
    `
   }else{
    light=`
     float angle=pow(.5+.5*dot(normal,normalize(vec3(.05,.67,1.))),4.);
     float rimShine=pow(1.-clamp(normal.z,0.,1.),2.);
     totalEmissiveRadiance+=lOn*lFlame*((.08+.42*angle)*diffuseColor.rgb+(.105+.17*rimShine)*vec3(1.,.79,.44));
    `
   }
   shader.fragmentShader='uniform float lOn,lTime,lAge; varying vec3 nacreP;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float lDist=nacreP.x+nacreP.z*.47+nacreP.y*.39;
    float lStrip=fract(lTime*.205+.43)*1.69-.65;
    float lWave=length(nacreP-vec3(0.,.52,-.043))-.80*lAge;
    float lFlame=exp(-pow(abs((lDist-lStrip)*13.3),2.))+.31*exp(-pow(abs((lDist-lStrip+.12)*25.),2.))+1.20*exp(-pow(abs(lWave*14.),2.));
    `+light)
  }
  mat.needsUpdate=true
 }

 model.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material;if(env){m.envMap=env;m.envMapIntensity=.91}
  if(m.name==='CutGems'){
   m.flatShading=true;m.envMapIntensity=1.04
   m.emissive.setRGB(.035,.035,.039)
   m.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float amb=dot(normal,normalize(vec3(.35,.9,.65)));
    totalEmissiveRadiance+=diffuseColor.rgb*(.13+.32*pow(abs(sin(amb*6.85)),3.0));`)
   }
   m.needsUpdate=true
  }
  if(m.name==='MoonSilver'){m.envMapIntensity=1.02;m.color.setRGB(.91,.98,1);}
  if(m.name==='Diamonds'){
   m.color.setRGB(.58,.68,.86);m.flatShading=true;m.envMapIntensity=.87
   m.onBeforeCompile=sh=>{
    sh.uniforms.tDiam=now
    sh.fragmentShader='uniform float tDiam;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     vec3 ray=reflect(vec3(0.,0.,-1.),normal);
     float ref=dot(ray,normalize(vec3(.3,.85,.62)))+.05*sin(tDiam*1.5*lOn);
     float l=pow(abs(sin(ref*8.8)),5.);
     totalEmissiveRadiance+=mix(vec3(.009,.024,.063),vec3(.46,.58,.702),l)+vec3(.60,.59,.44)*pow(max(0.,cos(23.*ref)),16.);
    `)
   }
   m.needsUpdate=true
  }
  if(m.name==='Damask'){
   m.roughness=.46;m.envMapIntensity=.53
   m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 silkP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n silkP=position.xyz;')
    sh.fragmentShader='varying vec3 silkP;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 tile=vec2(atan(silkP.x,silkP.z)*28./6.2831853,silkP.y*19.);
     tile.x+=.5*mod(floor(tile.y),2.);
     vec2 u=fract(tile)-.5;
     float sp=length(u)-.08*cos(5.*atan(u.y,u.x));
     float d=min(abs(sp-.219),abs(sp-.162));
     float stitch=1.-smoothstep(.011,.044,d);
     float lattice=1.-smoothstep(.015,.07,abs(abs(u.y)+abs(u.x)-.5));
     float spec=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);
     diffuseColor.rgb*=.85+.10*stitch+.06*lattice+.135*spec;
     diffuseColor.rgb+=vec3(.047,.006,.001)*(stitch+.35*lattice)*smoothstep(.06,.4,diffuseColor.r);
    `)
   }
   m.needsUpdate=true
  }
  if(m.name==='Silk'){
   m.envMapIntensity=.42
   m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec2 vFr;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFr=position.xz;')
    sh.fragmentShader='varying vec2 vFr;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float line=atan(vFr.y,vFr.x)*60.;
     float detail=(1.-smoothstep(.5,3.,fwidth(line)));
     diffuseColor.rgb*=.9+.17*cos(line)*detail;
     diffuseColor.rgb+=vec3(.025,.002,.001)*abs(sin(line)) * detail;
    `)
   }
   m.needsUpdate=true
  }
  if(m.name==='Nacre'){
   m.color.setRGB(.91,.95,1.0);m.envMapIntensity=.73
  }
  if(['Aurum','Lettering','MoonSilver','Nacre','Diamonds','CutGems','Ruby'].includes(m.name))installLustre(m,m.name)
 })
 const ringMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,side:T.DoubleSide,
  uniforms:{t:now,fade:{value:1}},
  vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float t,fade;
  void main(){float r=length(v);float k=0.;float bloom=0.;
  for(int i=0;i<3;i++){float f=float(i),w=.5+.5*sin(t*2.4-f*1.1);
   float a=(.494+.052*f)*(1.+.013*w);
   float d=abs(r-a);float bright=.16+.48*w;
   k+=bright*(1.-smoothstep(.0005,.004,d));bloom+=bright*.46*exp(-d*125.);
  }
  gl_FragColor=vec4(k*vec3(1.,.79,.24)+bloom*vec3(1.,.57,.06),fade);}`
 })
 const halo=new T.Mesh(new T.PlaneGeometry(1.31,1.31),ringMat);group.add(halo);halo.position.set(0,.22,-.50)
 model.add(radiance)
 // Each of the light sources is a measured setting on this crown.
 const sites=[[-0.243308,0.388204,0.086851,0.008,0],[-0.088561,0.410201,0.309878,0.00368,0],[-0.045,0.409,0.328,0.01,0],[-0.101,0.387,0.304,0.0063,0],[-0.118,0.38,0.299,0.0063,0],[-0.135,0.373,0.294,0.0063,0],[-0.210919,0.223079,0.296195,0.00621,0],[-0.244,0.211,0.251,0.00875,0],[-0.16,0.213,0.302,0.008,0],[-0.039467,0.252893,0.342875,0.004566,0],[-0.048591,0.248344,0.341593,0.004862,0],[-0.058091,0.242807,0.340687,0.005112,0],[-0.068093,0.236737,0.339804,0.005293,0],[-0.078723,0.230587,0.338591,0.005388,0],[-0.090107,0.224813,0.336694,0.005388,0],[-0.102371,0.219868,0.33376,0.005293,0],[-0.115643,0.216207,0.329435,0.005112,0],[-0.130047,0.214284,0.323367,0.004862,0],[-0.145711,0.214553,0.315201,0.004566,0],[0.243308,0.388204,0.086851,0.008,0],[0.088561,0.410201,0.309878,0.00368,0],[0.045,0.409,0.328,0.01,0],[0.101,0.387,0.304,0.0063,0],[0.118,0.38,0.299,0.0063,0],[0.135,0.373,0.294,0.0063,0],[0.210919,0.223079,0.296195,0.00621,0],[0.244,0.211,0.251,0.00875,0],[0.16,0.213,0.302,0.008,0],[0.039467,0.252893,0.342875,0.004566,0],[0.048591,0.248344,0.341593,0.004862,0],[0.058091,0.242807,0.340687,0.005112,0],[0.068093,0.236737,0.339804,0.005293,0],[0.078723,0.230587,0.338591,0.005388,0],[0.090107,0.224813,0.336694,0.005388,0],[0.102371,0.219868,0.33376,0.005293,0],[0.115643,0.216207,0.329435,0.005112,0],[0.130047,0.214284,0.323367,0.004862,0],[0.145711,0.214553,0.315201,0.004566,0],[0.0,0.402,0.37085,0.027,1],[0.0,0.233,0.35,0.008,0],[-0.30949,0.0943,0.16361,0.0045,0],[0.30949,0.0943,0.16361,0.0045,0],[-0.162097,0.080093,-0.320513,0.005,0],[-0.199504,0.227748,-0.309477,0.0112,1],[-0.06871,0.171285,-0.383074,0.005919,0],[-0.076106,0.163513,-0.383481,0.006236,0],[-0.085896,0.155886,-0.381458,0.006518,0],[-0.097637,0.148748,-0.377296,0.006746,0],[-0.110887,0.142445,-0.371286,0.006907,0],[-0.125205,0.137323,-0.363716,0.00699,0],[-0.140146,0.133727,-0.354878,0.00699,0],[-0.15527,0.132003,-0.345062,0.006907,0],[-0.170133,0.132498,-0.334558,0.006746,0],[-0.184294,0.135555,-0.323657,0.006518,0],[-0.197309,0.141521,-0.312649,0.006236,0],[-0.208737,0.150741,-0.301824,0.005919,0],[-0.225399,0.150579,-0.298924,0.003335,0],[0.162097,0.080093,-0.320513,0.005,0],[0.199504,0.227748,-0.309477,0.0112,1],[0.06871,0.171285,-0.383074,0.005919,0],[0.076106,0.163513,-0.383481,0.006236,0],[0.085896,0.155886,-0.381458,0.006518,0],[0.097637,0.148748,-0.377296,0.006746,0],[0.110887,0.142445,-0.371286,0.006907,0],[0.125205,0.137323,-0.363716,0.00699,0],[0.140146,0.133727,-0.354878,0.00699,0],[0.15527,0.132003,-0.345062,0.006907,0],[0.170133,0.132498,-0.334558,0.006746,0],[0.184294,0.135555,-0.323657,0.006518,0],[0.197309,0.141521,-0.312649,0.006236,0],[0.208737,0.150741,-0.301824,0.005919,0],[0.225399,0.150579,-0.298924,0.003335,0],[0.0,0.3,-0.402,0.0049,0],[-0.0415,0.28888,-0.402,0.0049,0],[-0.07188,0.2585,-0.402,0.0049,0],[-0.083,0.217,-0.402,0.0049,0],[-0.07188,0.1755,-0.402,0.0049,0],[-0.0415,0.14512,-0.402,0.0049,0],[-0.0,0.134,-0.402,0.0049,0],[0.0415,0.14512,-0.402,0.0049,0],[0.07188,0.1755,-0.402,0.0049,0],[0.083,0.217,-0.402,0.0049,0],[0.07188,0.2585,-0.402,0.0049,0],[0.0415,0.28888,-0.402,0.0049,0],[-0.294559,0.357023,-0.046584,0.03,1],[-0.249777,0.3383,0.129884,0.008033,0],[-0.261279,0.326293,0.117893,0.008554,0],[-0.271242,0.31544,0.103677,0.008993,0],[-0.279564,0.306296,0.087566,0.009312,0],[-0.286144,0.299417,0.069887,0.009479,0],[-0.290882,0.295358,0.050969,0.009479,0],[-0.293677,0.294674,0.031139,0.009312,0],[-0.294427,0.29792,0.010725,0.008993,0],[-0.293032,0.305653,-0.009943,0.008554,0],[-0.28939,0.318426,-0.030539,0.008033,0],[-0.284147,0.320069,-0.049959,0.00761,0],[-0.290144,0.30895,-0.061536,0.008232,0],[-0.290456,0.300221,-0.078619,0.008709,0],[-0.286047,0.294632,-0.099063,0.008967,0],[-0.277885,0.292935,-0.120722,0.008967,0],[-0.266933,0.29588,-0.141451,0.008709,0],[-0.254159,0.304219,-0.159103,0.008232,0],[-0.240527,0.318703,-0.171533,0.00761,0],[-0.034785,0.342462,-0.264503,0.007272,0],[-0.053776,0.334422,-0.274447,0.007866,0],[-0.072764,0.328722,-0.275549,0.008322,0],[-0.090781,0.325792,-0.27001,0.008568,0],[-0.106864,0.326061,-0.260029,0.008568,0],[-0.120046,0.329959,-0.247805,0.008322,0],[-0.129361,0.337914,-0.235537,0.007866,0],[-0.133845,0.350355,-0.225426,0.007272,0],[-0.138,0.365,-0.218,0.013,0],[0.294559,0.357023,-0.046584,0.03,1],[0.249777,0.3383,0.129884,0.008033,0],[0.261279,0.326293,0.117893,0.008554,0],[0.271242,0.31544,0.103677,0.008993,0],[0.279564,0.306296,0.087566,0.009312,0],[0.286144,0.299417,0.069887,0.009479,0],[0.290882,0.295358,0.050969,0.009479,0],[0.293677,0.294674,0.031139,0.009312,0],[0.294427,0.29792,0.010725,0.008993,0],[0.293032,0.305653,-0.009943,0.008554,0],[0.28939,0.318426,-0.030539,0.008033,0],[0.284147,0.320069,-0.049959,0.00761,0],[0.290144,0.30895,-0.061536,0.008232,0],[0.290456,0.300221,-0.078619,0.008709,0],[0.286047,0.294632,-0.099063,0.008967,0],[0.277885,0.292935,-0.120722,0.008967,0],[0.266933,0.29588,-0.141451,0.008709,0],[0.254159,0.304219,-0.159103,0.008232,0],[0.240527,0.318703,-0.171533,0.00761,0],[0.034785,0.342462,-0.264503,0.007272,0],[0.053776,0.334422,-0.274447,0.007866,0],[0.072764,0.328722,-0.275549,0.008322,0],[0.090781,0.325792,-0.27001,0.008568,0],[0.106864,0.326061,-0.260029,0.008568,0],[0.120046,0.329959,-0.247805,0.008322,0],[0.129361,0.337914,-0.235537,0.007866,0],[0.133845,0.350355,-0.225426,0.007272,0],[0.138,0.365,-0.218,0.013,0],[0.0,0.356572,-0.281918,0.026,1],[0.0,0.366909,-0.227112,0.006765,0],[0.0,0.373001,-0.211194,0.007651,0],[0.0,0.382125,-0.197438,0.008,0],[0.0,0.392556,-0.176929,0.007651,0],[0.0,0.402569,-0.140756,0.006765,0],[-0.085574,0.448837,0.221198,0.0163,1],[-0.05,0.422,0.232,0.011,0],[-0.068,0.421,0.214,0.0125,0],[-0.081,0.421,0.195,0.012,0],[-0.112,0.425,0.181,0.011,0],[-0.127,0.409,0.187,0.01,0],[-0.325943,0.186792,0.167316,0.003565,0],[0.085574,0.448837,0.221198,0.0163,1],[0.05,0.422,0.232,0.011,0],[0.068,0.421,0.214,0.0125,0],[0.081,0.421,0.195,0.012,0],[0.112,0.425,0.181,0.011,0],[0.127,0.409,0.187,0.01,0],[0.325943,0.186792,0.167316,0.003565,0],[-0.25685,0.497415,-0.035528,0.00934,0],[0.25685,0.497415,-0.035528,0.00934,0],[0.0,0.454246,0.212295,0.02335,2],[0.0,0.454246,-0.298295,0.02335,2],[-0.128892,0.528295,0.080288,0.012142,0],[-0.082192,0.54663,0.047598,0.016812,0],[-0.059776,0.55242,-0.148542,0.017746,0],[-0.10274,0.55821,-0.102776,0.008873,0],[-0.11675,0.555315,-0.07102,0.012142,0],[-0.207348,0.518645,-0.039264,0.012142,0],[-0.15878,0.508995,-0.181232,0.011208,0],[-0.168626,0.529926,-0.153602,0.021482,2],[-0.135976,0.52381,0.124988,0.019614,2],[-0.063895,0.53625,-0.212856,0.019614,2],[-0.071918,0.522505,0.121384,0.008406,0],[-0.022416,0.55049,0.093364,0.008686,0],[-0.08873,0.53119,-0.189638,0.009714,0],[-0.090598,0.534085,0.102704,0.007239,0],[-0.09698,0.531272,0.118768,0.007509,0],[-0.104691,0.525896,0.135513,0.007772,0],[-0.112645,0.518774,0.150988,0.008023,0],[-0.119752,0.510725,0.163245,0.008254,0],[-0.125009,0.502534,0.170377,0.00846,0],[-0.128927,0.494359,0.171237,0.008636,0],[-0.133315,0.485828,0.165374,0.008778,0],[-0.139048,0.477185,0.154511,0.008882,0],[-0.145499,0.469653,0.1437,0.008945,0],[-0.15223,0.463982,0.136259,0.008966,0],[-0.159737,0.45932,0.129686,0.008945,0],[-0.168561,0.45498,0.121052,0.008882,0],[-0.178583,0.452801,0.110839,0.008778,0],[-0.189407,0.455279,0.100686,0.008636,0],[-0.200087,0.462298,0.091803,0.00846,0],[-0.209319,0.47207,0.085083,0.008254,0],[-0.215674,0.483046,0.080196,0.008023,0],[-0.217581,0.493993,0.075401,0.007772,0],[-0.213463,0.503691,0.068878,0.007509,0],[-0.201744,0.510925,0.058806,0.007239,0],[0.128892,0.528295,0.080288,0.012142,0],[0.082192,0.54663,0.047598,0.016812,0],[0.059776,0.55242,-0.148542,0.017746,0],[0.10274,0.55821,-0.102776,0.008873,0],[0.11675,0.555315,-0.07102,0.012142,0],[0.207348,0.518645,-0.039264,0.012142,0],[0.15878,0.508995,-0.181232,0.011208,0],[0.168626,0.529926,-0.153602,0.021482,2],[0.135976,0.52381,0.124988,0.019614,2],[0.063895,0.53625,-0.212856,0.019614,2],[0.071918,0.522505,0.121384,0.008406,0],[0.022416,0.55049,0.093364,0.008686,0],[0.08873,0.53119,-0.189638,0.009714,0],[0.090598,0.534085,0.102704,0.007239,0],[0.09698,0.531272,0.118768,0.007509,0],[0.104691,0.525896,0.135513,0.007772,0],[0.112645,0.518774,0.150988,0.008023,0],[0.119752,0.510725,0.163245,0.008254,0],[0.125009,0.502534,0.170377,0.00846,0],[0.128927,0.494359,0.171237,0.008636,0],[0.133315,0.485828,0.165374,0.008778,0],[0.139048,0.477185,0.154511,0.008882,0],[0.145499,0.469653,0.1437,0.008945,0],[0.15223,0.463982,0.136259,0.008966,0],[0.159737,0.45932,0.129686,0.008945,0],[0.168561,0.45498,0.121052,0.008882,0],[0.178583,0.452801,0.110839,0.008778,0],[0.189407,0.455279,0.100686,0.008636,0],[0.200087,0.462298,0.091803,0.00846,0],[0.209319,0.47207,0.085083,0.008254,0],[0.215674,0.483046,0.080196,0.008023,0],[0.217581,0.493993,0.075401,0.007772,0],[0.213463,0.503691,0.068878,0.007509,0],[0.201744,0.510925,0.058806,0.007239,0],[0.000564,0.537995,0.140617,0.028954,2],[-0.042964,0.52347,0.12979,0.013263,0],[0.039228,0.52733,0.126054,0.012142,0],[-0.00133,0.524774,-0.251409,0.019614,1],[0.133589,0.50497,-0.191676,0.008126,0],[0.114502,0.505605,-0.206828,0.008126,0],[0.093714,0.506306,-0.219545,0.008126,0],[0.071532,0.506979,-0.229637,0.008126,0],[0.048287,0.507536,-0.236956,0.008126,0],[0.024324,0.507902,-0.24139,0.008126,0],[0.0,0.50803,-0.242876,0.008126,0],[-0.024324,0.507902,-0.24139,0.008126,0],[-0.048287,0.507536,-0.236956,0.008126,0],[-0.071532,0.506979,-0.229637,0.008126,0],[-0.093714,0.506306,-0.219545,0.008126,0],[-0.114502,0.505605,-0.206828,0.008126,0],[-0.133589,0.50497,-0.191676,0.008126,0]]
 const pos=[],look=[],tone=[],pixels={value:600}
 const random=i=>{let x=Math.sin(8.32+i*643.82)*18239.77;return x-Math.floor(x)}
 const hues=[[1,.73,.21],[.32,.73,1],[1,.43,.59],[.71,.41,1],[1,.89,.62],[.21,1,.77]]
 function add(x,y,z,r,kind,i,shade){
  pos.push(x,y,z);look.push(r,kind,random(i+42),random(i+51))
  tone.push(...hues[shade])
 }
 sites.forEach(([x,y,z,r,kind],i)=>{
  if(kind===0&&r<.007&&i%3)return
  add(x,y,z,r,kind,i,kind===1?1:kind===2?(i%2?5:2):[0,4,1,2][i%4])
 })
 // Gilt edge, top ingot, handles, clasps, flower centers and bow.
 const gold=[
  [0,.658,-.044,.023],[.052,.639,.002,.022],[0,.399,.361,.021],[0,.268,.354,.014],[0,.315,-.394,.019],
  [0,.501,-.278,.018],[0,.491,.191,.015]
 ]
 for(let sign of [-1,1])for(let [x,y,z,s] of [
  [.129,.646,-.028,.032],[.108,.585,.021,.022],[.191,.561,.004,.019],[.165,.536,-.184,.018],
  [.267,.492,-.043,.023],[.217,.5,.067,.015],[.16,.494,.136,.019],[.216,.481,-.162,.024],
  [.171,.355,.303,.018],[.276,.325,.261,.019],[.196,.238,.305,.018],[.343,.239,.054,.021],
  [.277,.297,-.206,.014],[.225,.301,-.293,.023],[.159,.157,-.349,.019],[.344,.213,.145,.018],
  [.175,.387,-.172,.014],[.07,.528,-.243,.021],[.272,.154,.246,.019]
 ])gold.push([sign*x,y,z,s])
 gold.forEach(([x,y,z,r],i)=>add(x,y,z,r,3,i+290,i%4?0:4))
 // Pinpoints of light in a thin shell around the silk and gold.
 for(let i=0;i<125;i++){
  const a=i*2.39996, u=random(i+520), y=.125+u*.618
  const r=(u<.56?.382:.395-.268*Math.pow((u-.56)/.44,1.13))+.076*random(i+456)
  const hero=i%5===0
  add(Math.sin(a)*r,y,Math.cos(a)*r-.027,hero?.008+.010*random(i+601):.004+.007*random(i+602),hero?4:5,i+376,[0,4,1,2,0,4,3,0][i%8])
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('look',new T.Float32BufferAttribute(look,4))
 geom.setAttribute('tint',new T.Float32BufferAttribute(tone,3))
 const stars=new T.Points(geom,new T.ShaderMaterial({
  uniforms:{t:now,pixels,age:wave},transparent:true,depthWrite:false,depthTest:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  vertexShader:`attribute vec4 look;attribute vec3 tint;uniform float t,pixels,age;
   varying vec3 c;varying vec4 v;
   void main(){
    vec3 local=position;
    float k=look.y,seed=look.z*6.283,seed2=look.w;
    float cycle=.5+.5*sin(t*(1.45+seed2*.84)+seed*2.6);
    float pulse=pow(cycle,k<.5?14.:(k<3.5?20.:6.));
    float d=length(position-vec3(.0,.52,-.043))-.8*age;
    float surge=exp(-pow(abs(d*12.),2.));
    float sweep=fract(t*.205+.43)*1.69-.65;
    float e=position.x+.47*position.z+.39*position.y-sweep;
    float wake=exp(-pow(abs(e*20.),2.));
    float l=0.,sz=0.;
    if(k<.5){
     l=.32*pulse+.27*wake+.28*surge;
     sz=look.x*(2.3+3.4*l);
    }else if(k<2.5){
     l=min(.97,.046+.86*pulse+.33*wake+.48*surge);
     sz=min(.148,look.x*(1.9+3.55*l));
    }else if(k<3.5){
     l=min(1.,.935*pulse+.21*wake+.38*surge);
     sz=min(.149,look.x*(1.95+3.2*l));
    }else{
     local.y+=.028*sin(t*.87+seed)+surge*.012;
     local.x+=.014*cos(t*.81+seed2*18.);
     local.z+=.011*cos(t*.93+seed);
     l=.115+.88*pulse+.58*surge;
     sz=look.x*(2.1+(k<4.5?4.3:2.8)*l);
    }
    vec4 p=modelViewMatrix*vec4(local,1.);
    float r=length(modelMatrix[0].xyz);
    if(k<3.5){
     p.z+=look.x*r*(k<.5?1.1:.70);
     p.xy+=look.x*r*vec2(-.29,.31);
    }
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(sz*pixels*.5*projectionMatrix[1][1]*r/gl_Position.w,1.,252.);
    c=tint;
    v=vec4(l,k,.23*sin(t*.71+seed)+.26*(look.w-.5),seed);
   }`,
  fragmentShader:`varying vec3 c;varying vec4 v;
  void main(){
   vec2 uv=(gl_PointCoord-.5)*2.;
   float r=length(uv);
   if(r>=1.||v.x<.016)discard;
   float a=v.z;
   vec2 u=abs(mat2(cos(a),-sin(a),sin(a),cos(a))*uv);
   vec2 q=u*vec2(1.18,.93);
   float tip=1.-smoothstep(.47,1.05,pow(q.x,.39)+pow(q.y,.39));
   float crossLight=exp(-min(q.x,q.y)*55.)*exp(-2.65*r);
   float fine=exp(-abs(u.x-u.y)*47.)*exp(-5.35*r);
   float corona=exp(-6.8*r*r);
   float hot=exp(-r*r*115.);
   vec3 color;
   if(v.y>4.5)color=c*(hot+.45*exp(-r*r*6.));
   else{
    vec3 edge=.59+.41*cos(vec3(.4,2.8,4.5)+15.*r+v.w);
    color=(tip*1.25+hot*.56)*vec3(1.)+c*(.19*corona+1.12*crossLight+.46*fine)+.16*edge*corona;
    if(v.y>3.5)color+=c*(tip*.44+.26*corona);
    else if(v.y<.5)color*=.68;
   }
   gl_FragColor=vec4(color,min(v.x,1.38)*(1.-smoothstep(.74,1.,r)));
  }`
 }))
 stars.renderOrder=6;stars.frustumCulled=false;radiance.add(stars)
 // Feathered, camera-facing reflection behind the upper rim only.
 const nimbus=new T.Mesh(new T.PlaneGeometry(1.24,1.04),new T.ShaderMaterial({
  uniforms:{t:now,age:wave},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  vertexShader:`varying vec2 v;void main(){
   v=2.*(uv-.5);
   vec4 p=modelViewMatrix*vec4(.0,.404,-.04,1.);
   p.xyz+=vec3(position.xy,-.51)*length(modelMatrix[0].xyz);
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec2 v;uniform float t,age;void main(){
   float r=length(v);float a=atan(v.y,v.x);
   float f=.5+.5*cos(3.*a+t*.62);
   vec3 color=mix(vec3(.29,.23,1.),vec3(1.,.53,.10),f);
   color=mix(color,vec3(1.,.77,.40),.33);
   float beam=.55+.3*sin(15.*a+.55*t)+.15*sin(22.*a-.8*t);
   float pop=exp(-pow(abs((age-.60)*4.8),2.));
   float mask=1.-smoothstep(.38,1.,r);
   float shine=exp(-pow(abs((r-.63)*7.),2.));
   vec3 sheen=.5+.5*cos(vec3(1.7,3.8,6.1)+a*3.+.72*t-10.*r);
   gl_FragColor=vec4(color*(.14+.078*beam+.1*pop)+sheen*shine*(.055+.085*pop),mask);
  }`
 }))
 nimbus.renderOrder=2;nimbus.frustumCulled=false;radiance.add(nimbus)
 let began=-100
 function enable(on){radiance.visible=on;strength.value=on?1:0;began=-100;wave.value=-10}
 function bloom(){if(radiance.visible)began=now.value}

 const lens=new T.Quaternion()
 function update(t,walk=false,height=600,camera=null){
  if(camera&&group.visible&&halo.visible){
   halo.quaternion.copy(model.getWorldQuaternion(lens)).invert().multiply(camera.getWorldQuaternion(lens))
   halo.position.set(0,0,-.5).applyQuaternion(halo.quaternion);halo.position.y+=.25
  }
  now.value=t;pixels.value=height;wave.value=Math.min(4,t-began)
  for(let i=0;i<4;i++){const s=2*(i%2)-1,v=walk?10:3.1
   if(i>=2){loose[i].rotation.set((walk?.10:.046)*Math.sin(v*t+.52*s),.06*Math.sin(t*3),s*.12+(walk?.13:.045)*Math.sin(v*t*.5-s*.85));continue}
   loose[i].rotation.set((walk?.24:.071)*Math.sin(v*t+.52*s),.07*Math.sin(t*4+s),s*.061+(walk?.123:.047)*Math.sin(v*t*.5-s*.85))}
 }
 return {model,group,halo,stars,update,radiance,bloom,enable,wave,dispose(){
   socket.remove(model);const materials=new Set();model.traverse(o=>{if(o.geometry&&!o.userData.hatModel)o.geometry.dispose();if(o.material)materials.add(o.material)});materials.forEach(m=>m.dispose())
 }}
}


let cache
function load(T){
  const url=new URL('./treasure.glb',import.meta.url).href
  if(!cache){
    const entry=cache={refs:0,env:null}
    const read=()=>new T.GLTFLoader().loadAsync(url)
    entry.loading=read().catch(()=>read()).then(asset=>{
      const model=asset.scene
      for(const name of ['Tassel_L','Tassel_R','Knot_L','Knot_R']){
        if(!model.getObjectByName(name))throw Error('Missing joint '+name)
      }
      entry.model=model
      model.traverse(o=>{
        if(!o.isMesh)return
        o.userData.hatModel=1
        o.userData.noBake=o.userData.noMerge=1
        o.castShadow=false
      })
      return model
    }).catch(err=>{if(cache===entry)cache=null;throw err})
  }
  cache.refs++
  return cache
}
function release(entry){
  if(--entry.refs)return
  // Defer teardown across a same-turn hair or avatar rebuild.
  queueMicrotask(()=>{
    if(entry.refs)return
    if(cache===entry)cache=null
    const buffers=new Set(),materials=new Set()
    entry.model?.traverse(o=>{
      if(o.isMesh){buffers.add(o.geometry);materials.add(o.material)}
    })
    buffers.forEach(g=>g.dispose())
    materials.forEach(m=>m.dispose())
    entry.env?.dispose()
  })
}
export async function attach(T,renderer,scene,mount,current){
  const entry=load(T)
  let fx=null
  try{
    const template=await entry.loading
    if(!current()){release(entry);return}
    const model=template.clone(true),local=new Map()
    model.traverse(o=>{
      if(!o.isMesh)return
      if(!local.has(o.material))local.set(o.material,o.material.clone())
      o.material=local.get(o.material)
    })
    const gl2=renderer.capabilities?.isWebGL2
    if(!entry.env&&!entry.fallback){
      if(gl2||renderer.extensions?.has('OES_texture_float')){
        try{entry.env=studio(T,renderer)}catch{entry.fallback=true}
      }else entry.fallback=true
    }
    fx=mountProsperity(T,{scene:model},mount,entry.env?.texture||scene.environment)
    let dead=false,first=true,cam=null,moving=false,since=-Infinity
    const pixel=fx.stars.material.uniforms.pixels
    fx.stars.onBeforeRender=(r,_s,c)=>{pixel.value=r.domElement.height;cam=c}
    // The optional rings accompany the equip flash and the transition into a walk.
    // No new input handlers, picking, lights, frame loops or scene-level emitters.
    return {
      update(t,walking){
        if(dead)return
        const time=t*1.1
        const spark=first||(walking&&!moving&&time-since>3.4)
        moving=walking
        if(spark){since=time;first=false}
        const age=time-since
        fx.group.visible=age<2.1
        fx.halo.material.uniforms.fade.value=1-Math.min(1,Math.max(0,(age-1.28)/.82))
        fx.update(time,walking,pixel.value,cam||scene.userData?.camera||null)
        if(spark)fx.bloom()
      },
      dispose(){
        if(dead)return
        dead=true
        fx.dispose()
        cam=null
        release(entry)
      }
    }
  }catch(e){
    fx?.dispose()
    release(entry);throw e
  }
}
