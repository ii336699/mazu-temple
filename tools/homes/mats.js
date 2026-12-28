/* ===== 材質：小鎮一份、改造畫面一份 ===== */
let PATS=null;
const uS={value:PSCALE};
/* WebGL 1：從大張圖裡挑一格；離太遠時慢慢換成那種圖樣的平均顏色，才不會閃 */
const PATGL1=`uniform sampler2D hmPat;vec4 hmPt(vec3 u){vec2 t=u.xy*224.,dx=dFdx(t),dy=dFdy(t);float ld=.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-6));vec2 c=vec2(mod(u.z,8.),floor(u.z/8.+.001)),p=(c*256.+16.+fract(u.xy)*224.)/vec2(2048.,1024.);
 #ifdef GL_EXT_shader_texture_lod
 vec4 q=texture2DLodEXT(hmPat,p,clamp(ld-.35,0.,3.4));
 #else
 vec4 q=texture2D(hmPat,p,-1.);
 #endif
 return mix(q,vec4(hmK4.w,hmW4.w,hmN4.w,1.),smoothstep(3.1,4.6,ld));}\n`;
const PATGL2='uniform mediump sampler2DArray hmPat;vec4 hmPt(vec3 u){return texture(hmPat,u);}\n';
const PATFRAG='vec3 k0=hmK;float lay=floor(hmU.z+.5);if(lay>.5&&lay<35.){vec4 q0=hmPt(vec3(hmU.xy,lay));k0*=q0.r*2.008;k0=mix(k0,vec3(.72,.67,.58),q0.g);k0=mix(k0,vec3(.03,.22,.17),q0.b);}diffuseColor.rgb*=k0;';
/* 晚上只有窗戶的玻璃（40）和彩色玻璃（42）會亮；陽台、雨庇這種後面沒有房間的玻璃（41）不亮（12/29 主委「玻璃陽台為啥晚上會發亮」） */
/* 玻璃：不是真的把街景再畫一次，而是照視角算出「這個方向的天空長怎樣」。
   近看的窗戶多一步：順著視線往屋裡推，看得到天花板、地板和後牆。晚上天空變暗，大部分的窗戶會亮起黃光 */
const GLASSFN=`uniform vec3 hmEye,hmDay;uniform float hmNight,hmLamp;
 vec3 skyAt(vec3 r){float h=r.y;vec3 c=mix(vec3(.62,.86,.93),vec3(.13,.45,.76),smoothstep(.05,.85,h));
  float a=atan(r.x,r.z);float cl=sin(a*3.1+h*5.)+.6*sin(a*7.3-h*9.+1.7)+.4*sin(a*13.+h*17.);c=mix(c,vec3(.95,.97,.98),smoothstep(.45,1.25,cl)*smoothstep(.04,.2,h)*.75);
  float tr=.03+.05*sin(a*9.)+.03*sin(a*23.+1.);c=mix(vec3(.10,.17,.09),c,smoothstep(tr-.012,tr+.012,h));return mix(vec3(.42,.36,.25),c,smoothstep(-.16,-.10,h))*mix(hmDay,vec3(.035,.05,.10),hmNight);}
 vec3 roomAt(vec3 p,vec3 n,vec3 d){vec3 t=normalize(vec3(n.z,0.,-n.x));float dz=max(.12,-dot(d,n)),du=dot(d,t),y=p.y<2.85?p.y:mod(p.y-2.85,2.7);
  float k=1.5/dz,s=1.;vec3 c=vec3(.30,.215,.13);float top=d.y>0.?(2.62-y)/d.y:9e3,bot=d.y<0.?(.05-y)/d.y:9e3;
  if(top<k){k=top;c=vec3(.36,.29,.20);}else if(bot<k){k=bot;c=vec3(.17,.085,.04);}
  else{float u=dot(p,t)+du*k,v=y+d.y*k;c*=.86+.14*step(.5,fract(u*1.6));vec2 f=abs(vec2(fract(u*.45)-.5,(v-1.65)*.55));c=mix(c,vec3(.12,.20,.19),step(f.x,.15)*step(f.y,.2));}
  return c*mix(1.,.45,clamp(k*dz/1.7,0.,1.));}
 float litAt(vec3 p){return .90+.10*sin(p.x*.23+p.z*.31);}
 /* 晚上的窗戶：屋裡開著燈，整片均勻的暖光，上面亮一點；不畫倒影，才不會有波紋 */
 vec3 glowAt(vec3 p){float y=p.y<2.85?p.y:mod(p.y-2.85,2.7);return mix(vec3(.96,.58,.24),vec3(1.,.84,.50),smoothstep(.5,2.1,y))*litAt(p);}
 /* 牆面被門燈和窗光照到的亮度 */
 float washAt(vec3 p,vec3 n){float s=1.-smoothstep(.45,.8,abs(n.y));return s*(.52*exp(-(p.y-1.9)*(p.y-1.9)*.42)+.20*smoothstep(8.5,3.,p.y))+(1.-s)*.07*smoothstep(2.6,.4,p.y);}`;
const GLASSUSE=far=>`float hmL=floor(hmU.z+.5);if(hmL<35.5)outgoingLight+=diffuseColor.rgb*vec3(1.,.70,.38)*washAt(hmW,normalize(hmN))*hmLamp;else if(hmL>42.5)outgoingLight=mix(outgoingLight,min(vec3(1.),hmK*1.25+vec3(.12,.07,.02)),hmLamp);else{vec3 V=normalize(hmEye-hmW),n=normalize(hmN);if(dot(n,V)<0.)n=-n;float nv=max(0.,dot(n,V)),fz=pow(1.-nv,4.),lampG=hmLamp*(abs(hmL-41.)<.5?.07:1.);
  ${far?'vec3 r=reflect(-V,n);outgoingLight=mix(hmK*.75*mix(hmDay,vec3(.10),hmNight),mix(vec3(.62,.86,.93),vec3(.13,.45,.76),clamp(r.y*.8+.45,0.,1.))*mix(hmDay,vec3(.035,.05,.10),hmNight),.42+.45*fz);outgoingLight=mix(outgoingLight,glowAt(hmW)*(1.-.35*fz),lampG);':`
  n=normalize(n+.012*vec3(sin(hmW.y*5.1+hmW.x*2.),sin(hmW.x*4.3+hmW.z*3.7),sin(hmW.y*3.9)));vec3 r=reflect(-V,n);r=normalize(vec3(r.x,r.y*.62+.40,r.z));
  float tint=step(41.5,hmU.z);vec3 dm=mix(hmDay,vec3(.12),hmNight);vec3 rm=hmU.z<40.5&&abs(n.y)<.3?roomAt(hmW,normalize(vec3(n.x,0.,n.z)),-V):hmK*.45;vec3 under=hmU.z<40.5&&abs(n.y)<.3?mix(rm*vec3(.62,.80,.92),hmK,.30)*dm:hmK*.85*dm;
    float sh=smoothstep(.0,.05,abs(fract(dot(hmW,vec3(.42,.36,.42))+dot(V.xz,vec2(.9,-.9)))-.5)-.36);
  vec3 L=normalize(vec3(-.55,.62,.56));float sp=max(0.,dot(r,L));
  outgoingLight=mix(under,skyAt(r),(.40+.52*fz)*(1.-.62*tint)*(1.-.45*hmNight))+vec3(.20,.23,.24)*sh*dm+vec3(1.,.90,.68)*(pow(sp,220.)*1.3+pow(sp,18.)*.10)*(1.-hmNight)*hmDay;
  outgoingLight=mix(outgoingLight,mix(glowAt(hmW)*(1.-.35*fz),hmK*vec3(1.05,.80,.52),tint*.8),lampG);if(abs(hmL-41.)<.5)outgoingLight=mix(outgoingLight,hmK*vec3(.34,.42,.56),.6*hmNight);`}}
 #include <envmap_fragment>`;
/* 遠近交換：靠近時細緻的房子一點一點浮出來，簡單的一點一點退掉，兩邊剛好互補，不會突然跳出來。band＝[開始, 結束] 公尺 */
/* far：遠看的零件；fade：近看的模型正在交換的那一段 */
const patMat=(far,env,fade=far)=>{const q=new T.MeshLambertMaterial({side:T.DoubleSide});if(GL1)q.extensions={derivatives:true,shaderTextureLOD:true};q.onBeforeCompile=h=>{h.uniforms.hmPat={value:PATS||(PATS=patterns())};h.uniforms.hmPS=uS;if(GL1)h.uniforms.hmAv={value:PAVG};h.uniforms.hmEye=env.eye;h.uniforms.hmDay=env.day;h.uniforms.hmNight=env.night;h.uniforms.hmLamp=env.lamp;h.uniforms.hmBand=env.band;
  const FD=fade?`hmF=clamp((hmBand.y-distance(hmEye.xz,${far?'iP':'modelMatrix[3].xz'}))/(hmBand.y-hmBand.x),0.,1.);`:'';
  h.vertexShader=`attribute vec3 aC;${far?'attribute vec3 aT;attribute vec4 iA;attribute vec3 iB;attribute vec3 iC;attribute vec2 iP;':'attribute float aF;attribute float aL;'}${fade?'varying float hmF;uniform vec2 hmBand;uniform vec3 hmEye;':''}varying vec4 hmK4;varying vec4 hmW4;varying vec4 hmN4;varying vec3 hmU;\n#define hmK hmK4.xyz\n#define hmW hmW4.xyz\n#define hmN hmN4.xyz\n${GL1?`uniform vec3 hmAv[${PN}];`:''}uniform float hmPS[${PN}];\n`+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(far?`hmK=iA.rgb*aC.r+iB*aC.g+iC*aC.b;float ly=aT.z>50.?iA.w:aT.z;vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;hmN=normalize(mat3(instanceMatrix)*(normal/max(vec3(.001),vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))));vec3 wn=abs(hmN);hmW=wp;vec2 uv0=wn.y>.6?wp.xz:wn.x>wn.z?wp.zy:wp.xy;hmU=vec3(uv0*(ly>35.?1.:hmPS[int(min(ly,29.)+.5)]),ly);${GL1?'vec3 av=hmAv[int(min(hmU.z,29.)+.5)];hmK4.w=av.r;hmW4.w=av.g;hmN4.w=av.b;':'hmK4.w=0.;hmW4.w=0.;hmN4.w=0.;'}${FD}`:`hmK=aC*aC*1.5625;float ly=floor(aL*255.+.5),cf=floor(aF*127.+.5),cu=floor(cf/3.+.01),cv=cf-cu*3.;hmW=(modelMatrix*vec4(position,1.)).xyz;hmN=mat3(modelMatrix)*normal;vec2 uv0=vec2(cu<.5?position.x:cu<1.5?position.y:position.z,cv<.5?position.x:cv<1.5?position.y:position.z);hmU=vec3(uv0*(ly>35.?1.:hmPS[int(min(ly,29.)+.5)]),ly);${GL1?'vec3 av=hmAv[int(min(hmU.z,29.)+.5)];hmK4.w=av.r;hmW4.w=av.g;hmN4.w=av.b;':'hmK4.w=0.;hmW4.w=0.;hmN4.w=0.;'}${FD}`));
  h.fragmentShader='varying vec4 hmK4;varying vec4 hmW4;varying vec4 hmN4;varying vec3 hmU;\n#define hmK hmK4.xyz\n#define hmW hmW4.xyz\n#define hmN hmN4.xyz\n'+(GL1?PATGL1:PATGL2)+(fade?'varying float hmF;\n'+DITHER:'')+GLASSFN+'\n'+h.fragmentShader.replace('#include <color_fragment>',(fade?`{float nz=hmNoise();if(${far?'hmF>nz':'hmF<=nz'})discard;}\n`:'')+PATFRAG).replace('#include <envmap_fragment>',GLASSUSE(far));};q.customProgramCacheKey=()=>far?'mzh-far':fade?'mzh-fade':'mzh-near';return q;};
const ENV=()=>({eye:{value:new T.Vector3()},day:{value:new T.Color(1,1,1)},night:{value:0},lamp:{value:0},snow:{value:0},band:{value:new T.Vector2(1e6,2e6)},at:{value:new T.Vector4(0,0,0,0)}});
