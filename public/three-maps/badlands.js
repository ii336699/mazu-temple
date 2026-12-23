// 寂寞曠野 — deterministic, independent 3D region for Three.js r128.
(function(){
  'use strict';
  const zones=window.TianhouZones=window.TianhouZones||{};
  zones.badlands=async function(T,scene){
    const read48=async name=>{
      const model=(await new T.GLTFLoader().loadAsync(new URL(name+'.glb',document.baseURI).href)).scene;
      model.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;
        const mat=o.material;mat.side=T.DoubleSide;
        if(mat.metalness>.8)mat.onBeforeCompile=sh=>{
          sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>',`
            vec3 rr=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
            float band=rr.y+.22*rr.x-.16*rr.z;
            vec3 electrum=vec3(.99,.526,.088);
            gl_FragColor.rgb=gl_FragColor.rgb*.7+electrum*(.116+.59*smoothstep(-.08,.42,band)+.226*(1.-smoothstep(-.98,-.45,band)))+vec3(1.,.79,.37)*(.5*exp(-38.*abs(band+.31))+.79*pow(max(0.,dot(rr,normalize(vec3(-.49,.45,.8)))),18.));
            #include <tonemapping_fragment>`);
        };
      });return model;
    };
const [fossil48,balloon49]=await Promise.all([read48('fossil'),read48('balloon49')]);
    let state=682711;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
    const range=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.min(a.length-1,Math.floor(rand()*a.length))];
    const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
    const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
    const blot=(a,b=0,d=0)=>{const h=Math.sin(a*127.1+b*311.7+d*47.27)*43758.5453123;return h-Math.floor(h);};
    const root=new T.Group(); root.name='寂寞曠野｜Lonely Badlands'; scene.add(root);
    const c=s=>new T.Color(s).convertSRGBToLinear();
    scene.background=new T.Color('#f2a581'); scene.fog=new T.FogExp2('#bb8297',.0091);
    const sunlight=scene.getObjectByName('Preview Sun'), amb=scene.getObjectByName('Preview Ambient');
    if(sunlight){sunlight.position.set(-7,54,-82);sunlight.color.set('#ffd49a');sunlight.intensity=1.52;sunlight.shadow.normalBias=.036;}
    if(amb){amb.color.set('#9e9ac7');amb.groundColor.set('#633648');amb.intensity=.84;}
    const bounds=[-106,169,-97,95], spawn=[0,78], lookAt=[-16,43];
    const landmarks=[
      {name:'赤石山口',x:0,z:78}, {name:'餘火營地',x:-30,z:47},
      {name:'風車小村',x:-33,z:3}, {name:'舊郵站',x:-28,z:-14},
      {name:'風蝕岩廊',x:-14,z:-33}, {name:'末燈瞭望台',x:22,z:-49},
      {name:'乾溪渡口',x:39,z:23}
    ];
    const path=new T.CatmullRomCurve3([
      [0,92],[-1,76],[-15,60],[-30,47],[-40,27],[-33,3],[-25,-15],[-15,-31],
      [2,-45],[22,-49],[40,-42],[51,-22],[44,0],[39,23],[32,47],[16,62],[0,76]
    ].map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
    const creek=new T.CatmullRomCurve3([[-75,-51],[-64,-19],[-43,-1],[-13,8],[15,13],[39,23],[64,33],[96,26]].map(([x,z])=>new T.Vector3(x,0,z)));
    const paths=path.getPoints(145), creekPoints=creek.getPoints(90);
    const eastRoad=[[39,23],[48,21],[60,24],[69,27],[78,27],[93,21],[107,17],[112,9],[112,-6],[119,-17],[135,-23],[141,-32],[141,-50]];
    const spur=eastRoad.map(([x,z])=>({x,z}));
    function distance(points,x,z,record=-1){
      let best=Infinity;
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],u=b.x-a.x,v=b.z-a.z;
        const f=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v),0,1);
        const q=(x-a.x-u*f)**2+(z-a.z-v*f)**2;
        if(q<best){best=q;if(record>=0){routeUV[2*record]=Math.sign(u*(z-a.z)-v*(x-a.x))*Math.sqrt(q);routeUV[2*record+1]=Math.sqrt(q);}}
      }
      return Math.sqrt(best);
    }
    const bell=(x,z,cx,cz,xr,zr)=>Math.exp(-(((x-cx)/xr)**2+((z-cz)/zr)**2));
    function ground(x,z){
      const und=.45*Math.sin(.076*x+.031*z)+.37*Math.sin(.105*z-.076*x)+.2*Math.cos(.19*x+.127*z);
      const basin=1.3*bell(x,z,-41,16,36,37)+1.6*bell(x,z,55,42,31,29);
      const ridge=10.5*bell(x,z,22,-57,39,26)+4.5*bell(x,z,-20,-47,35,37)+3.1*bell(x,z,79,-49,22,31);
      const dry=distance(creekPoints,x,z);
      const trench=(1-smooth(1.2,4.1,dry))*.65;
      const plain=1.5+und+basin+ridge-trench;
      if(x<94)return plain;
      const shelf=3.8*bell(x,z,151,-61,46,42)+2*bell(x,z,124,52,36,31);
      return (plain+shelf*smooth(94,116,x))+(4.56-plain-shelf)*(1-smooth(12,22,Math.hypot(x-141,z+51)));
    }
    // Painterly badlands dusk: distant apricot veils, warm rolled edges
    // on the middle cloud bank, and blue/plum shadow in the high cirrus.
    const sky=new T.Mesh(new T.SphereGeometry(145,32,18),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,fog:false,uniforms:{clock:{value:0}},
      vertexShader:'varying vec3 badSky; void main(){badSky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float clock;
        varying vec3 badSky;
        float bhash(vec2 p){
          vec3 q=fract(vec3(p.xyx)*.1031);
          q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
        }
        float bnoise(vec2 p){
          vec2 k=floor(p),q=fract(p);q=q*q*(3.-2.*q);
          return mix(mix(bhash(k),bhash(k+vec2(1.,0.)),q.x),
          mix(bhash(k+vec2(0.,1.)),bhash(k+1.),q.x),q.y);
        }
        float brushed(vec2 p){
          float u=bnoise(p);
          vec2 v=mat2(.84,.54,-.54,.84)*p;
          return .57*u+.29*bnoise(v*2.09+12.)+.14*bnoise(p*4.13+31.);
        }
        void main(){
          vec3 d=normalize(badSky);
          vec3 sun=normalize(vec3(-.355,.241,-.94));
          float h=max(0.,d.y);
          float l=max(0.,dot(d,sun));
          vec3 apricot=vec3(1.0,.510,.30);
          vec3 rose=vec3(.61,.275,.350);
          vec3 violet=vec3(.21,.216,.41);
          vec3 blue=vec3(.084,.164,.30);
          vec3 col=mix(apricot,rose,smoothstep(.025,.24,h));
          col=mix(col,violet,smoothstep(.10,.55,h));
          col=mix(col,blue,smoothstep(.34,.95,h));
          col+=pow(l,11.)*(1.-smoothstep(.28,.56,h))*vec3(.23,.095,.013);
          float horizon=exp(-abs(d.y+.01)*18.);
          col=mix(col,vec3(.87,.49,.34),horizon*.31);
          float sunHalo=pow(l,80.);
          col+=sunHalo*vec3(.31,.154,.038);
          float disk=smoothstep(.99907,.99943,l);
          col=mix(col,vec3(1.,.92,.66),disk);
          if(d.y>.008){
            vec2 q=d.xz/max(.14,d.y+.19);
            vec2 p=mat2(.91,.415,-.415,.91)*q;
            p.x+=clock*.010;
            vec2 brush=vec2(p.x*2.86,p.y*4.79);
            float warp=bnoise(brush*.49+11.);
            vec2 lower=brush+vec2(warp*.91,warp*.63);
            float f=brushed(lower)+.123*(bnoise(lower*6.9+35.)-.5);
            float opening=smoothstep(.42,.71,bnoise(brush*.41+vec2(1.8,9.1)));
            float middleBand=smoothstep(.025,.098,h)*(1.-smoothstep(.47,.72,h));
            float cloudCover=smoothstep(.544-opening*.04,.67-opening*.05,f)*middleBand;
            float lit=clamp(.43+2.95*(f-brushed(lower+vec2(.15,-.22))),0.,1.);
            vec3 cloudShadow=mix(vec3(.288,.211,.314),vec3(.567,.280,.264),pow(l,3.4));
            vec3 cloudLight=mix(vec3(.86,.585,.57),vec3(1.,.659,.40),pow(l,2.1));
            vec3 cloud=mix(cloudShadow,cloudLight,lit);
            col=mix(col,cloud,cloudCover*.77);
            col=mix(col,vec3(1.,.94,.72),disk*(1.-cloudCover*.80));
            float rim=smoothstep(.43,.65,lit)*max(0.,cloudCover-cloudCover*cloudCover)*1.45;
            col=mix(col,vec3(.99,.70,.50),rim*(.48+.50*l));
            vec2 wisps=vec2(.91*p.x+.37*p.y,p.y*3.4)-vec2(clock*.004,8.6);
            float highField=brushed(wisps+vec2(.18*warp,warp*.74));
            float upper=smoothstep(.54,.75,highField)*smoothstep(.19,.49,h)*(1.-smoothstep(.80,.99,h));
            col=mix(col,vec3(.62,.47,.58),upper*.51);
            float mist=smoothstep(.41,.78,bnoise(vec2(p.x*.6+3.7,p.y*.98)))*exp(-abs(d.y-.040)*27.);
            col=mix(col,vec3(.95,.61,.46),mist*.32);
          }
          float horizonSun=max(0.,dot(d,sun));
          col+=vec3(.42,.152,.034)*pow(horizonSun,37.)+vec3(.36,.27,.096)*pow(horizonSun,264.);
          col=mix(col,vec3(1.,.95,.68),smoothstep(.9978,.9982,horizonSun));
          col+=vec3((bhash(gl_FragCoord.xy*.73)-.5)*.0034);
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`
    }));sky.name='曠野暮霞與卷雲';sky.renderOrder=-30;sky.frustumCulled=false;root.add(sky);
    const blocker=[];
    const collides=(x,z)=>blocker.some(o=>o.rect?Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d:(x-o.x)**2+(z-o.z)**2<o.r**2);
    const mesaPal=['#452336','#924239','#c96a43','#9d4333','#d8774c','#f5af62'];
    const terrain=new T.PlaneGeometry(285,204,190,136); terrain.rotateX(-Math.PI/2); terrain.translate(31.5,0,-1);
    const p=terrain.getAttribute('position'), cols=new Float32Array(p.count*3);
    const routeUV=new Float32Array(p.count*2);
    const sand0=c('#944638'), sand1=c('#c57542'), pink=c('#c77f73'), pathC=c('#ecc58f'), pathD=c('#ddad80'), washC=c('#a47879'), shadeC=c('#9c635e');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),y=ground(x,z);p.setY(i,y);
      const n=.52+.18*Math.sin(.071*x+.14*z)+.12*Math.cos(.21*x-.059*z)+.12*Math.sin(.315*x)*Math.cos(.241*z);
      let road=distance(paths,x,z,i);
      if(x>38&&distance(spur,x,z)<road)road=distance(spur,x,z,i);
      const wash=distance(creekPoints,x,z);
      const f=1-smooth(1.6,3.58,road+.38*Math.sin(x*.76+z*.64));
      const rut=Math.exp(-((road-1.10)**2)/.30)*f*.32;
      const cut=Math.exp(-((road-3.55)**2)/1.2)*.15;
      const h=1-smooth(.9,4.9,wash+.42*Math.sin(z*.34));
      const hill=smooth(5,13,y);
      const col=sand0.clone().lerp(sand1,n).lerp(pink,.3*hill).lerp(shadeC,hill*.26)
        .lerp(washC,h*.68).lerp(pathC.clone().lerp(pathD,n),f*.94).lerp(shadeC,cut+rut).lerp(sand0,.10*Math.sin(x*.11+z*.09)**2);
      col.toArray(cols,i*3);
    }
    terrain.setAttribute('across',new T.BufferAttribute(routeUV,2));terrain.setAttribute('color',new T.BufferAttribute(cols,3));terrain.computeVertexNormals();
    const earthMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
    earthMat.onBeforeCompile=s=>{
      s.vertexShader='attribute vec2 across;varying vec2 rutPair;varying vec3 badlandsWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrutPair=across;badlandsWorld = (modelMatrix * vec4(position, 1.0)).xyz;');
      s.fragmentShader='varying vec2 rutPair;varying vec3 badlandsWorld;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 w=badlandsWorld;
        // Wheel pairs share the curve's signed cross-track distance. They
        // wear away at the junction and behind the windblown verges.
        float track=rutPair.x;float drift=.11*sin(w.z*.53-w.x*.21)+.077*sin(w.x*.77+w.z*.19);
        float flecks=sin(w.z*6.91+w.x*2.13)*cos(w.x*4.1-w.z*3.65);
        float exposure=sin(.8*w.x+.49*w.z+drift*4.)*.37+.29*cos(w.x*.33-w.z*1.8)+.11*flecks;
        float t=abs(track+drift+.016*flecks),fw=min(.25,fwidth(track));
        float verge=smoothstep(1.31,2.79,t+.45*exposure+.08*flecks)*(1.-smoothstep(2.74,4.6,t));
        float d=abs(t-.931-.036*sin(w.z*.65+w.x*.32));
        float wear=(.71+.35*exposure)*(1.-smoothstep(.025,.23+fw,d))*(1.-smoothstep(.23,.52,fw));
        float lip=(1.-smoothstep(.0,.119+fw,abs(d-.225)))*(.66+.4*exposure);
        float junction=(1.-smoothstep(1.55,2.05,rutPair.y))*(.77+.23*sin(.92*w.z+.46*w.x+1.5*exposure))*smoothstep(1.3,5.,length(w.xz-vec2(-.5,76.)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.574,.153,.063)*(.93+.16*exposure),.68*verge*(1.-smoothstep(3.15,4.4,rutPair.y)));
        diffuseColor.rgb*=1.+junction*(.103*lip-.43*wear)+.05*exposure;
        vec2 A=w.xz-vec2(-39.25,8.),B=w.xz-vec2(-29.25,12.),D=w.xz-vec2(-40.7,-3.);
        diffuseColor.rgb+=vec3(.24,.093,.011)*(exp(-.34*dot(A,A))+.75*exp(-.37*dot(B,B))+exp(-.29*dot(D,D)));
        float a=sin(w.x*31.2+w.y*17.3+w.z*23.4)*sin(w.z*28.6-w.y*13.3+w.x*18.1);
        float b=sin(w.x*4.1+w.y*3.2+w.z*7.3)*sin(w.z*5.1+w.y*2.0);
        float bands=sin(w.z*.97+w.x*.53+sin(w.x*.69-w.z*.36)*1.7);
      float grit=1.-smoothstep(.99,3.8,max(fwidth(w.x*31.2+w.z*23.4),fwidth(w.z*28.6)));
      float dust=fract(sin(dot(floor(w.xz*31.),vec2(13.47,47.11)))*4129.);
      diffuseColor.rgb *= .88 + (dust-.5)*.14*grit + b*.021 + bands*.047;
      diffuseColor.rgb*=1.-.28*exp(-.11*dot(w.xz-vec2(-26.63,1.42),w.xz-vec2(-26.63,1.42)));
      diffuseColor.rgb+=vec3(.64,.155,.012)*exp(-.45*dot(w.xz-vec2(-33.,44.),w.xz-vec2(-33.,44.)));
      `);

    s.fragmentShader=`vec3 grit44(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yxz+19.19);
      return fract((q.xxy+q.yxx)*q.zyx);
    }
    `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>

      // World anchored mineral grains. Coverage and specular response fade
      // with the projected footprint, keeping motion stable at grazing angles.
      vec2 stone44=badlandsWorld.xz;
      float pixel44=max(fwidth(stone44.x),fwidth(stone44.y));
      float wet44=0.;
      float bed44=.52+.24*sin(stone44.x*1.3+sin(stone44.y*1.7))+.24*cos(stone44.y*2.46+stone44.x*.85);
      float mix44=(.36+.64*smoothstep(.92,2.45,rutPair.y));
      vec2 uv44=stone44*4.6;
      vec3 n44=grit44(floor(uv44));
      vec2 a44=fract(uv44)-.5+(n44.xy-.5)*.37;
      vec2 q44=vec2(a44.x+a44.y*(n44.z-.5),a44.y*(1.08+.78*n44.x));
      float r44=(.087+.194*n44.y)*(.74+.52*bed44);
      float cut44=length(q44)/r44;
      float lod44=1.-smoothstep(.016,.106,pixel44);
      float chip44=lod44*smoothstep(.89-.61*bed44*mix44,.98,n44.z);
      float inside44=chip44*(1.-smoothstep(.73,1.04,cut44));
      vec2 seed44=mat2(.8,.6,-.6,.8)*stone44*49.;
      vec3 fine44=grit44(floor(seed44));
      vec2 spot44=fract(seed44)-.5+.31*(fine44.xy-.5);
      float dot44=1.-smoothstep(.016,.168,dot(spot44,spot44));
      float gl44=1.-smoothstep(.009,.048,pixel44);
      float silt44=(fine44.y-.5)*gl44;
      vec2 relief44=vec2(silt44,fine44.x*gl44-.5*gl44)*(.129+.21*dot44)+inside44*q44/r44*.58;
      float value44=.93+.08*bed44+.23*silt44-.42*chip44*(1.-smoothstep(.7,1.33,cut44))+inside44*(.16+.71*n44.x);
      vec2 pad44=badlandsWorld.xz-vec2(141.,-52.);
      value44*=1.-.45*exp(-.072*pad44.x*pad44.x-.34*pad44.y*pad44.y);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.79,.83),wet44)*value44;
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb.bgr*.4+vec3(.19,.105,.07),inside44*(1.-n44.x)*.55);
`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>

      normal=normalize(normal+mat3(viewMatrix)*vec3(relief44.x,0.,relief44.y));
      // Microfacet glints use the actual directional lighting, shadow and eye.
      float mica44=max(inside44*.88,smoothstep(.76,.99,fine44.z)*gl44*dot44);
      roughnessFactor=mix(.915,.48,clamp(mica44+.83*wet44,0.,1.));
`);
    };
    const gMesh=new T.Mesh(terrain,earthMat);gMesh.receiveShadow=true;gMesh.name='連續砂岩地形';root.add(gMesh);

    const queues=new Map(), tmp=new T.Object3D();
    const boxGeo=new T.BoxGeometry(1,1,1), cylGeo=new T.CylinderGeometry(1,1,1,10), coneGeo=new T.CylinderGeometry(.47,1,1,8), sphereGeo=new T.SphereGeometry(1,8,5), leafyGeo=new T.IcosahedronGeometry(1,0);
    const mat=(hex,options={})=>new T.MeshStandardMaterial({color:c(hex),roughness:.88,...options});
    const setBox=(geom,material,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,shadow=true)=>{
      let byM=queues.get(geom);
      if(!byM){byM=new Map();queues.set(geom,byM);}
      let list=byM.get(material);
      if(!list){list={items:[],shadow};byM.set(material,list);}
      tmp.rotation.set(rx,ry,rz,'YXZ');tmp.position.set(x,y,z);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();
      list.items.push(tmp.matrix.clone());
    };
    const unitY=new T.Vector3(0,1,0);
    function beam(a,b,w,d,material,geo=boxGeo,shadow=true){
      const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),middle=A.clone().lerp(B,.5);
      const q=new T.Quaternion().setFromUnitVectors(unitY,v.clone().normalize()),e=new T.Euler().setFromQuaternion(q,'YXZ');
      setBox(geo,material,middle.x,middle.y,middle.z,w,v.length(),d,e.x,e.y,e.z,shadow);
    }
    const terrMat=new T.MeshStandardMaterial({roughness:.97});
    // The strata use world coordinates, so different scales retain the same stone grain.
    const storeFloor=ground(-44,8).toFixed(3), innFloor=ground(-25,12).toFixed(3);
    function surface(m,kind){
      m.customProgramCacheKey=()=>kind;
      m.onBeforeCompile=s=>{
        s.vertexShader='varying vec3 bzSurface;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          vec4 bp=vec4(position,1.);
          #ifdef USE_INSTANCING
            bp=instanceMatrix*bp;
          #endif
          bzSurface=(modelMatrix*bp).xyz;`);
        s.fragmentShader=`
        float sandstoneHash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1061,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        float strata(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(sandstoneHash(i),sandstoneHash(i+vec2(1.,0.)),u.x),mix(sandstoneHash(i+vec2(0.,1.)),sandstoneHash(i+1.),u.x),u.y);}
        `+'varying vec3 bzSurface;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec3 wp=bzSurface;
          vec3 p=wp*vec3(.36,.48,.39);
          float d=sin(dot(p,vec3(.9,1.1,.44)))*.52+sin(dot(p,vec3(-1.63,.48,1.17)))*.29+sin(dot(p,vec3(2.28,-1.07,1.76)))*.17;
          float organic=sin(wp.y*3.7+d*2.8+sin(wp.y*.72+d)*.68);
          float grain=sin(wp.y*19.4+d*7.9+sin(wp.x*2.7+wp.z*2.9)*.52);
          float faded=smoothstep(-.72,.74,d+.21*sin(dot(p,vec3(2.1,1.32,-1.72))));
          float aa=1.-smoothstep(.32,1.9,fwidth(wp.y*19.4));
          diffuseColor.rgb*=${kind==='stone'?'1.':'1.0+d*.035+aa*grain*.045*faded'};
          ${kind==='stone'?`
          // Channel scour and cross bedding evaluated at the same world position
          // for the span, the fins, the slot and loose sandstone.
          vec2 q47=wp.xz;
          float lo=strata(q47*.084+wp.y*.019);
          float erode=strata(q47*.202+vec2(wp.y*.074,-wp.y*.093)+lo*.96);
          float slant=wp.y+.235*wp.x-.118*wp.z;
          float dip=sin(.163*wp.x+.138*wp.z+wp.y*.176+2.1*lo);
          float fold=slant+2.34*dip+2.36*lo+1.22*erode+.46*sin(.56*wp.y+wp.x*.34+lo*2.);
          float u47=.25*wp.x+.21*wp.z;
          float bed=strata(vec2(.19*u47,fold*.33));
          float grain47=strata(vec2(.56*u47,fold*1.43));
          float seam=fold+.167*grain47+.196*bed;
          float width47=fwidth(seam);
          float lamina=strata(vec2(u47*.65,seam*6.57));
          float fine=strata(vec2(u47*1.51,seam*16.12));
          float curl=smoothstep(.15,.83,.61*bed+.27*erode+.12*grain47);
          vec3 clay=mix(vec3(.337,.048,.038),vec3(.963,.302,.102),curl);
          float silica=smoothstep(.58,.89,grain47)*(.22+.78*smoothstep(.22,.71,lo));
          clay=mix(clay,vec3(1.,.536,.234),.33*silica);
          float etched=(lamina-.5)*.41*(1.-smoothstep(.044,.242,width47))+(fine-.5)*.32*(1.-smoothstep(.011,.118,width47));
          clay*=1.+etched*(.36+.64*erode)+.14*(grain47-.5);
          float dust=smoothstep(31.,102.,length(cameraPosition-wp));
          diffuseColor.rgb=mix(clay,vec3(.265,.088,.131),dust*.56);
          `:`
          // Horizontal weathering on the boards. Fade subpixel fibres.
          float t=wp.y;
          float v=wp.x+wp.z+wp.y*.22;
          float ring=t*83.+1.5*sin(v*2.7+3.*d)+.7*sin(v*6.3+wp.y*22.);
          float fibres=1.-smoothstep(.77,3.3,fwidth(ring));
          diffuseColor.rgb*=1.+fibres*(.050*sin(ring)+.032*sin(ring*1.57))+.064*d;
          // Recess at the meeting of siding, stoop and awning.
          vec2 g=wp.xz;
          float recess=max(max(1.-smoothstep(.39,1.84,abs(g.x+41.25)),0.)*(1.-smoothstep(2.85,3.57,abs(g.y-8.))),
                           (1.-smoothstep(.37,1.79,abs(g.x+27.50)))*(1.-smoothstep(2.68,3.4,abs(g.y-12.))));
          float high=smoothstep(1.0,2.2,wp.y-(g.x < -34. ? ${storeFloor} : ${innFloor}));
          float shade=recess*(.26+.42*high)*(1.-smoothstep(2.25,2.60,wp.y-(g.x < -34. ? ${storeFloor} : ${innFloor})));
          diffuseColor.rgb*=1.-shade*vec3(1.,.95,.72);
          `}

        `);
      };
      return m;
    }
    surface(terrMat,'stone');
    const compile47=terrMat.onBeforeCompile;
    terrMat.onBeforeCompile=sh=>{
      compile47(sh);
      sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>').replace('#include <output_fragment>', '#include <output_fragment>');
      sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>', `
        vec3 n47=inverseTransformDirection(normal,viewMatrix);
        float bounced=clamp(n47.y*.8+.4*n47.x-.36*n47.z,-1.,1.);
        gl_FragColor.rgb*=mix(vec3(.63,.51,.77),vec3(1.21,1.19,1.07),smoothstep(-.58,.68,bounced));
        gl_FragColor.rgb+=vec3(.052,.009,.018)*max(0.,-bounced);
        #include <tonemapping_fragment>`);
    };
    function rockGeo(shape){
      const n=13, type=shape%4, floors=[0,.055,.17,.22,.34,.44,.54,.62,.72,.79,.87,.93,.972,1].map((v,j)=>j===0||j===13?v:v+(blot(shape,j,51)-.5)*.047), rad=[
        [.76,.98,1,.96,.98,.95,.93,.91,.89,.87,.88,.84,.68,.39],
        [.68,.93,1,.94,.84,.81,.84,.73,.70,.65,.61,.55,.44,.19],
        [.76,.98,1,.89,.68,.63,.69,.71,.62,.53,.48,.40,.31,.12],
        [.79,.97,.99,.93,.86,.88,.79,.69,.66,.77,.78,.71,.51,.21]
      ][type];
      const P=[], colors=[], indices=[],outlines=Array.from({length:n},()=>range(.81,1.13));let lean=range(-.18,.18),phase=range(0,6.28);
      for(let j=0;j<floors.length;j++){
        for(let k=0;k<n;k++){
          const a=k*2*Math.PI/n;
          const swale=Math.sin(2*a+phase)*.105+Math.sin(3*a-phase*.81)*.067;
          const cut=(.038+.034*type)*Math.max(0.,Math.cos(a-phase+.45+floors[j]*.77))**4*(.4+.60*Math.sin(floors[j]*4.3)**2);
          const r=(type===0||type===3?[.88,1,.94,.91,.88,.76,.74,.77,.77,.76,.71,.735,.72,.57][j]:rad[j])*(1+.032*Math.sin(phase+4*a+floors[j]*10))*outlines[k]*(1+swale-cut+.034*Math.sin(shape*.81+j*.71+k*1.33));
          const topTilt=(type===0?.014:.057)*(Math.sin(a+phase)+.54*Math.sin(a*2+phase*.83));
          P.push(r*Math.cos(a)+lean*floors[j],floors[j]+topTilt*Math.sin(floors[j]*1.57),r*Math.sin(a)+floors[j]*.22*Math.cos(phase));
          const t=clamp(.16+floors[j]*.79+.050*Math.sin(3*a+shape+floors[j]*2.8)+.046*(blot(shape,j,k)-.5),0,.999);
          const h=t*(mesaPal.length-1),base=Math.floor(h);
          const col=c(mesaPal[base]).lerp(c(mesaPal[base+1]),h-base).multiplyScalar(.89+.135*outlines[k]);col.toArray(colors,colors.length);
          if(j>0){let a0=(j-1)*n+k,b0=(j-1)*n+(k+1)%n,a1=j*n+k,b1=j*n+(k+1)%n;indices.push(a0,a1,b0,b0,a1,b1);}
        }
      }
      for(let k=1;k<n-1;k++){const a=(floors.length-1)*n;indices.push(a,a+k+1,a+k);}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
    }
    const rocks=Array.from({length:8},(_,i)=>rockGeo(i+1));
    // Rounded fins with undercuts that drift as height increases.
    function bluff(seed){
      const P=[],I=[],n=25,m=23;
      for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
        const t=j/m,a=2*Math.PI*i/n,phase=seed*1.384,theta=a+t*.57+.19*Math.sin(t*4+phase),
          u=Math.cos(theta),v=Math.sin(theta),p=phase+a*2.0;
        const rib=Math.sin(2*a+phase+t*6)*.076+.058*Math.sin(3*a-seed+t*9.8);
        const fold=Math.sin(t*10+p+.83*Math.sin(a+phase))* .093+.043*Math.sin(19*t+3*a+seed);
        const rim=smooth(.796,1,t),foot=1.-smooth(.02,.38,t);
        const d=(.926-.209*t+rib+fold+.114*foot)*(1.-.74*rim**2);
        const y=-.116+1.132*t+.066*Math.sin(2*a+seed+4*t)*(1-.83*rim)+.046*Math.sin(a+phase)*Math.sin(t*3.14);
        P.push(d*u+.113*Math.sin(t*6.33+phase)+.092*t,y,d*v+.126*Math.cos(phase+5.8*t)-.08*t);
        if(j){const k=j*n+i,l=j*n+(i+1)%n;I.push(k-n,k,l-n,l-n,k,l);}
      }
      const top=P.length/3;P.push(.113*Math.sin(6.33+seed*1.384)+.092,1.03,.126*Math.cos(seed*1.384+5.8)-.08);
      for(let i=0;i<n;i++)I.push(top,top-n+(i+1)%n,top-n+i);
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;
    }
    const ledges=[bluff(1),bluff(3),bluff(7)];
    const clear47=(x,z)=>Math.abs(x-62)<10.9&&Math.abs(z+15)<10||Math.abs(x-20)<10&&Math.abs(z-43)<8||Math.hypot(x-3,z-62)<5||Math.hypot(x-28,z-18)<5||x>30&&x<40&&z>15&&z<25;
    function rock(x,z,sx,h,sz,rot=range(0,6.28),block=true){if(clear47(x,z)){pick(rocks);return;}
      const variant=pick(rocks),hero=(z===74&&Math.abs(x)===9)||(z===68&&Math.abs(x)===17);
      if(hero){
        const base=ground(x,z)-.49,side=Math.sign(x);
        for(const [i,dx,dz,w,ht,d,a] of [[0,.31,.12,.83,.96,.74,.24],[1,-.86,-.8,.48,.68,.57,.36],[2,.77,-1.58,.57,.565,.49,-.19],[0,-1.61,-1.06,.31,.372,.58,.43],[2,-.37,-.46,.51,.36,.55,1.9],[1,.87,-.44,.36,.54,.44,-.78]]){
          setBox(ledges[i],terrMat,x+side*dx,base,z+dz,w*sx,ht*h,d*sz,0,a*side,0);
        }
      }else setBox(h>10&&Math.abs(x)>12?ledges[Math.abs(Math.round(x+z))%3]:variant,terrMat,x,ground(x,z)-Math.min(.85,h*.19),z,sx,h,sz,0,rot,0);
      if(block)blocker.push({x,z,r:Math.min(sx,sz)*.56});
    }
    // Composed sight lines from each waypoint, leaving its walking corridor clear.
    for(const [x,z,sx,h,sz] of [
      [-17,68,5,10,5],[-9,74,3,6,3],[17,68,5,8,5],[9,74,3,5,3],[-62,55,10,18,9],[-71,43,11,22,9],[-76,29,11,20,10],
      [-76,8,12,23,11],[-71,-7,9,18,8],[-62,-35,11,25,11],[-51,-45,11,24,12],[-40,-51,12,30,12],
      [-30,-58,11,29,12],[-14,-69,13,31,14],[1,-78,15,32,15],[20,-81,13,25,13],[37,-73,10,23,11],
      [57,-67,10,24,12],[71,-56,13,22,12],[78,-40,14,21,13],[82,-23,13,16,11],[86,5,13,15,11],
      [91,38,15,15,12],[73,60,12,14,11],[65,73,11,13,9],[-46,72,10,16,9],[18,-28,6,10,4],
      [-5,-7,5,9,4],[59,14,5,7,4],[-51,33,4,9,4],[-24,-38,4,10,4],[31,-61,5,14,5]
    ])rock(x,z,sx,h,sz);
    for(let i=0;i<185;i++){
      const x=range(-93,93),z=range(-87,85),clear=distance(paths,x,z);
      if(clear<3.6||(x>-55&&x<-14&&z>-26&&z<27)||(x>-41&&x<-15&&z>38&&z<56))continue;
      const s=range(.42,2.0);rock(x,z,s,range(.33,1.55)*s,s*range(.64,1.24),range(0,6.28),s>1.4);
    }

    // Saguaro ribs and softly curved arms, ocotillo clusters, grass and flowers.
    const cactusMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.77});
    function ribGeo(){
      const P=[],C=[],I=[], sides=24,rs=[.78,.94,1,1,.95,.81,.59,.06],ys=[0,.05,.15,.42,.72,.88,.968,1];
      const color1=c('#3b725d'),color2=c('#8fa169');
      for(let i=0;i<ys.length;i++)for(let j=0;j<sides;j++){
        const a=j/sides*2*Math.PI, r=rs[i]*(j%2?.9:1);
        P.push(r*Math.cos(a),ys[i],r*Math.sin(a));color1.clone().lerp(color2,((j%2)?0.26:.64)*(.68+ys[i]*.32)).toArray(C,C.length);
        if(i){const h=(i-1)*sides+j,k=(i-1)*sides+(j+1)%sides;I.push(h,h+sides,k,k,h+sides,k+sides);}
      }
      for(let j=1;j<sides-1;j++)I.push((ys.length-1)*sides,(ys.length-1)*sides+j+1,(ys.length-1)*sides+j);
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
    }
    const ribbed=ribGeo(), elbow=mat('#6e9466'), spines=mat('#b7b46e'), bud=mat('#e98078'), gold=mat('#ffd397'), dryLeaf=mat('#d7ad68',{side:T.DoubleSide}), shrub=mat('#83946c',{side:T.DoubleSide}), blueShrub=mat('#557f70',{side:T.DoubleSide});
    function curvedRib(sign){
      const P=[],C=[],I=[],nb=18, ns=11, vA=new T.Vector3(),vB=new T.Vector3(0,0,1);
      const spline=new T.CatmullRomCurve3([[0,0,0],[.34,.02,0],[.67,.13,0],[.87,.42,0],[.92,.80,0],[.89,1,0]].map(q=>new T.Vector3(...q)));
      for(let j=0;j<=ns;j++){
        const t=j/ns,p=spline.getPoint(t),line=spline.getTangent(t),a=vA.crossVectors(line,vB).normalize();
        const r=.251*(.93+.08*Math.sin(t*4))*Math.max(.04,Math.sqrt(1-Math.pow(t,10)));
        for(let i=0;i<nb;i++){
          const th=i*Math.PI*2/nb,edge=i%2===0?1:.90;const x=p.x+(a.x*Math.cos(th)+vB.x*Math.sin(th))*r*edge,y=p.y+(a.y*Math.cos(th)+vB.y*Math.sin(th))*r*edge,z=p.z+Math.sin(th)*r*edge;
          P.push(x,y,z);c(i%2?'#508064':'#8caa76').multiplyScalar(.74+.27*t).toArray(C,C.length);
          if(j){const q=(j-1)*nb+i,b=(j-1)*nb+(i+1)%nb;I.push(q,q+nb,b,b,q+nb,b+nb);}
        }
      }
      for(let i=1;i<nb-1;i++)I.push(ns*nb,ns*nb+i+1,ns*nb+i);
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
    }
    const arm=curvedRib();
    function flower(x,y,z,s){
      for(let j=0;j<5;j++){let a=j*Math.PI*.4;setBox(leafyGeo,bud,x+Math.cos(a)*.112*s,y+.048*s,z+Math.sin(a)*.112*s,.135*s,.059*s,.085*s,0,-a,Math.sin(a)*.41,false);}
      setBox(leafyGeo,gold,x,y+.068*s,z,.095*s,.056*s,.095*s,0,0,0,false);
    }
    function cactus(x,z,h,angle,bloom,twin=h>2.3){
      if(clear47(x,z))return;const y=ground(x,z)-.07,r=.31+h*.068;
      setBox(ribbed,cactusMat,x,y,z,r,h,r,0,angle,0);
      for(let k=0;k<(twin?2:1);k++){
        const a=angle+k*Math.PI*.87,dx=Math.cos(a),dz=Math.sin(a),base=y+h*(k?.52:.34),span=h*range(.27,.34);
        const b=.35*h;
        setBox(arm,cactusMat,x+dx*r*.27,base,z+dz*r*.27,span,b,r*2.2,0,-a,0);
        if(bloom&&k===0)flower(x+dx*(r*.27+span*.9),base+b,z+dz*(r*.27+span*.9),r*.89);
      }
      if(bloom){for(let i=0;i<5;i++){let a=i*1.257;flower(x+r*.39*Math.cos(a),y+h*.972,z+r*.39*Math.sin(a),r*1.34)}flower(x,y+h,z,r*1.67);}
      if(h>2.2||twin)blocker.push({x,z,r:r*.88});
    }
    const lowWeeds65=[];
    function weed(x,z,h,isBlue=false,at=null){
      const y=(at==null?ground(x,z):at)-.07;
      const m=isBlue?blueShrub:pick([shrub,dryLeaf,shrub]);
      if(h<.64){
        const t=m.color.toArray();
        lowWeeds65.push([x,y+.07,z,h,[t.map(v=>v*.61),t.map(v=>Math.min(1,v*1.36))]]);
      }
      for(let j=0;j<6;j++){
        const a=range(0,6.28),r=range(.16,.52)*h,dx=Math.cos(a)*r,dz=Math.sin(a)*r, H=h*range(.699,1.05);
        if(h<.64)continue; // preserve scene random sequence
        beam([x,y,z],[x+dx,y+H,z+dz],.088*h,.107*h,m,boxGeo,false);
        setBox(leafyGeo,m,x+dx,y+H*.87,z+dz,.139*h,.174*h,.139*h,0,a,.34,false);
      }
    }
    [[-9,62,4.6],[11,60,3.2],[-42,61,3.3],[-17,23,3.6],[-18,26,2.1],[-46,31,4.1],[3,-15,4.5],[6,-18,2.6],[28,-15,3.3],[44,40,3.8],[38,48,2.3],[-10,-39,3.6],[55,-14,2.6],[29,54,2.7],[-8,71,1.7]].forEach(([x,z,h],i)=>cactus(x,z,h,range(0,6.28),i%3===0));
    for(let i=0;i<118;i++){
      const x=range(-82,83),z=range(-79,81),q=distance(paths,x,z);
      if(q<3.4||(x>-56&&x<-15&&z>-22&&z<29)||(x>-42&&x<-14&&z>37&&z<57))continue;
      if(i%4===0)cactus(x,z,range(1.1,3.6),range(0,6.28),i%7===0);
      else weed(x,z,range(.38,1.17),i%4===2);
    }
    for(let i=0;i<43;i++){
      const k=Math.floor(range(2,paths.length-2)),pt=paths[k],prev=paths[k-1],d=new T.Vector2(pt.x-prev.x,pt.z-prev.z).normalize(),off=range(3.4,8.4)*(i%2?1:-1),x=pt.x-d.y*off,z=pt.z+d.x*off;
      weed(x,z,range(.22,.55),i%4===0);
      if(i%5===0){
        const y=ground(x,z);setBox(sphereGeo,bud,x,y+.22,z,.095,.07,.095,0,0,0,false);
      }
    }

    for(let i=0;i<16;i++){
      const pt=paths[9+i*6],p0=paths[8+i*6],d=new T.Vector2(pt.x-p0.x,pt.z-p0.z).normalize(),off=3.6+(i%3)*.65;
      for(let j=0;j<5;j++){
        const sd=i%2?1:-1,a=off+range(0,1.3),x=pt.x-d.y*sd*a+range(-1.6,1.6),z=pt.z+d.x*sd*a+range(-1.1,1.1),y=ground(x,z),h=range(.24,.48);
        for(let l=0;l<3;l++){
          const t=l*2.09,q=x+.16*Math.cos(t),r=z+.16*Math.sin(t);
          beam([x,y-.05,z],[q,y+h,r],.018,.017,shrub,coneGeo,false);
          setBox(leafyGeo,dryLeaf,q,y+h*.61,r,.087,.022,.042,0,-t,.41,false);
          if(j%3===0&&l===1)flower(q,y+h,r,.49);else setBox(leafyGeo,gold,q,y+h,r,.040,.078,.037,0,t,.22,false);
        }
      }
    }

    // Hand-built village timber grammar. Warm glass panes, window mullions and interior shelf silhouettes.
    const oak=mat('#865843'), grain=mat('#a87554'), paleWood=mat('#bd9066'), duskWood=mat('#653d37'), beamWood=mat('#533935'), copper=mat('#c38160'),
      trim=mat('#fbd6a7'), slate=mat('#627b75'), russet=mat('#a6564e'), stoneMat=mat('#a86a63'), brass=mat('#dab377',{metalness:.14}), 
      glass=mat('#eeb17a',{emissive:c('#ff9138'),emissiveIntensity:1.68,roughness:.4}), paper=mat('#f3bd83',{emissive:c('#f19648'),emissiveIntensity:.49,roughness:.75}),
      iron=mat('#59434a'), water=mat('#579c9b',{roughness:.28,metalness:.15}), canvas1=mat('#d2a173',{side:T.DoubleSide}), canvas2=mat('#9c6571',{side:T.DoubleSide}),
      ash=mat('#54434a'), flameM=mat('#ffad63',{emissive:c('#fb5928'),emissiveIntensity:1.04});
    const fadedTeal=mat('#5f8174'), paleTeal=mat('#80a298'), cream=mat('#e2b984'), darkMint=mat('#445b54'), ochre=mat('#b77354'), plankRed=mat('#90564d'), greenRoof=mat('#555d59');
    [oak,grain,paleWood,duskWood,beamWood,trim,fadedTeal,paleTeal,cream,ochre,plankRed].forEach(m=>surface(m,'grain'));
    const chamferBox=new T.ExtrudeGeometry((()=>{const sh=new T.Shape(); sh.moveTo(-.46,-.5);sh.lineTo(.46,-.5);sh.lineTo(.5,-.46);sh.lineTo(.5,.46);sh.lineTo(.46,.5);sh.lineTo(-.46,.5);sh.lineTo(-.5,.46);sh.lineTo(-.5,-.46);sh.closePath();return sh;})(),{depth:.91,bevelEnabled:true,bevelThickness:.044,bevelSize:.025,bevelSegments:1,steps:1}).translate(0,0,-.455);
    const roofWear=[
      [mat('#a45c50'),mat('#b06555'),mat('#96594e')],[mat('#657971'),mat('#6e8176'),mat('#60736c')],
      [mat('#5b6159'),mat('#656b60'),mat('#505c54')],[mat('#a46051'),mat('#ad6957'),mat('#96594c')]
    ];
    const timberWash=[
      [grain,mat('#a47b59'),mat('#996c51')],[ochre,mat('#ad7659'),mat('#b57a5f')],
      [fadedTeal,mat('#698676'),mat('#62786d')],[paleWood,mat('#b28662'),mat('#b88d6b')]
    ];
    for(const row of timberWash)for(const m of row.slice(1))surface(m,'grain');
    function house(x,z,yaw,w,d,h,style){
      const bottom=ground(x,z), cs=Math.cos(yaw),sn=Math.sin(yaw),roof=[russet,slate,greenRoof,russet][style], body=[grain,ochre,fadedTeal,paleWood][style], accent=[cream,trim,paleTeal,ochre][style];
      const loc=(u,v,q)=>[x+cs*u+sn*q,bottom+v,z-sn*u+cs*q];
      const B=(m,u,y,v,W,H,D,rx=0,rz=0,soft=false)=>{const q=loc(u,y,v);setBox(soft?chamferBox:boxGeo,m,...q,W,H,D,rx,yaw,rz)};
      const rod=(m,u,y,v,U,Y,V,w=.09,d=w,g=cylGeo)=>beam(loc(u,y,v),loc(U,Y,V),w,d,m,g);
      const plate=(txt,u,v,q,W,H)=>{const P=loc(u,v,q);sign(txt,...P,yaw,W,H);};
      const localSeed=x*41.9+z*9.1, weather=roofWear[style], timber=timberWash[style];
      const variant=(i,j,salt)=>blot(i+localSeed,j,salt);
      const roofColor=(i,j)=>{const a=variant(i,j,11);return a<.69?weather[0]:a<.90?weather[1]:weather[2];};
      const boardColor=(i,j)=>timber[Math.min(2,Math.floor(variant(i,j,24)*3))];
      blocker.push({x,z,w:w*.43,d:d*.43,rect:true});
      B(stoneMat,0,.09,0,w+.5,.41,d+.32);
      B(body,0,h*.5,0,w-.12,h,d-.16);
      for(let s of [-1,1]){
        for(let n=0;n<Math.ceil((h-.40)/.25);n++){
          const v=.42+n*.25, split=(variant(n,s,35)-.5)*w*.49;
          const depth=.119+(variant(n,s,46)-.5)*.027;
          if(variant(n,s,57)>.41){
            const L=(w-.065)*.5;B(boardColor(n,s),(-L+split)*.5,v,s*d*.5,L+split-.018,.247,depth,-s*.038);
            B(boardColor(n+11,s),(L+split)*.5,v,s*d*.5+.006*s,L-split-.018,.249,depth,-s*.038);
          }else B(boardColor(n,s),0,v,s*d*.5,w-.05,.246,depth,-s*.038);
          B(boardColor(n+14,-s),s*w*.5,v,0,.136,.246,d-.07,0,s*.037);
        }
        for(let q of [-1,1]){
          B(beamWood,s*w*.5,h*.5,q*d*.5,.214,h,.226,0,0,true);
          B(accent,s*(w*.5+.11),h*.52,q*(d*.5+.075),.065,h-.19,.078,0,0,true);
        }
      }
      B(duskWood,0,h*.52,d*.5-.088,w*.92,h*.88,.12);
      function windowAt(u,q,y,W,H,mode='sash'){
        B(beamWood,u,y,q,W+.29,H+.25,.19,0,0,true);
        B(duskWood,u,y,q+.107,W+.10,H+.072,.035,0,0,true);
        if(mode!=='counter'&&mode!=='picture')for(let k of [-1,1]){
          B(accent,u+k*(W*.59+.12),y,q+.072,W*(mode==='closed'?.32:.23),H*.96,.064,0,0,true);
          for(let j=-2;j<=2;j++)B(beamWood,u+k*(W*.59+.12),y+j*H*.158,q+.115,W*.235,.029,.034);
        }
        if(mode==='closed'){
          B(duskWood,u,y,q+.135,W,H,.06);
          for(let i=-2;i<=2;i++)B(boardColor(96+i,style),u+W*.192*i,y,q+.191,W*.186,H*.99,.063);
          B(beamWood,u,y-.13*H,q+.236,W*.93,.062,.042,0,.12);
        }else{
          B(glass,u,y,q+.135,W,H,.038);
          if(mode==='counter'){B(duskWood,u,y-.31*H,q+.162,W*.92,H*.32,.035);B(accent,u,y-.13*H,q+.202,W+.13,.091,.135);}
          if(mode==='sash'){B(iron,u+.11,y-.24*H,q+.163,W*.48,.044,.025);B(trim,u,y,q+.18,.055,H+.045,.05);B(trim,u,y+.05,q+.18,W+.07,.053,.046);}
          if(mode==='picture')for(let i of [-1,1])B(trim,u+W*.193*i,y,q+.18,.044,H+.045,.05);
        }
        for(let k of [-1,1]){
          B(trim,u+k*(W*.5+.068),y,q+.173,.095,H+.16,.088);
          B(trim,u,y+k*(H*.5+.065),q+.173,W+.20,.087,.091);
        }
        B(paleWood,u,y-H*.5-.10,q+.23,W+.25,.083,.24);
      }
      if(style===1){
        windowAt(-w*.298,d*.5+.183,h*.62,w*.23,h*.34,'picture');
        windowAt(w*.29,d*.5+.183,h*.59,w*.20,h*.33,'sash');
      }else if(style===2){
        windowAt(-w*.284,d*.5+.183,h*.64,w*.23,h*.31,'counter');
        windowAt(w*.302,d*.5+.183,h*.67,w*.139,h*.27,'sash');
      }else if(style===3){
        windowAt(-w*.302,d*.5+.183,h*.62,w*.161,h*.31,'sash');
        windowAt(w*.29,d*.5+.183,h*.59,w*.168,h*.28,'closed');
      }else{
        windowAt(-w*.286,d*.5+.183,h*.62,w*.181,h*.33,'sash');
        windowAt(w*.301,d*.5+.183,h*.64,w*.163,h*.29,x>-35?'picture':'closed');
      }
      if(style===2){for(let j=-2;j<=2;j++)B(darkMint,j*.11,h*.33,d*.5+.405,.059,h*.52,.039);}
      if(style===3){B(grain,w*.64,.84,-d*.14,w*.27,1.32,d*.50,0,0,true);B(russet,w*.64,1.54,-d*.14,w*.33,.14,d*.61,0,-.24); }
      B(oak,0,h*.31,d*.5+.232,w*.22,h*.69,.16);
      B(beamWood,0,h*.31,d*.5+.332,w*.15,h*.61,.08);
      B(brass,w*.049,h*.28,d*.5+.395,.067,.08,.071);
      const rise=1.45+style*.13;
      for(let v=.13;v<rise;v+=.19)for(let k of [-1,1]){
        B(boardColor(Math.round(v*12),k),0,h+v,k*d*.5,Math.max(.09,w*(1-v/rise)),.18,.14);
      }
      const slope=Math.atan2(rise,w*.5+.48),L=Math.hypot(w*.5+.48,rise);
      for(let side of [-1,1]){
        B(roof,side*(w*.5+.48)*.5,h+rise*.5,0,L,.19,d+.76,0,-side*slope);

        B(beamWood,side*(w*.5+.48)*.5,h+rise*.5,d*.5+.42,L+.16,.126,.15,0,-side*slope);
        B(beamWood,side*(w*.5+.48)*.5,h+rise*.5,-d*.5-.42,L+.16,.126,.15,0,-side*slope);
      }
      B(roof,0,h+rise+.093,0,.195,.15,d+.88,0,0,true);
      // Shingle cuts run at slightly different lengths with offset breaks, never
      // repeating third-tile accent stripes; barn roofs use long sheet seams.
      for(let side of [-1,1]){
        if(style===3){
          let v=-d*.5-.25,i=0;
          while(v<d*.5+.25){
            const ww=Math.min(d*.5+.25-v,.33+.23*variant(i,side,77));
            B(roofColor(i,side),side*(w*.5+.46)*.5,h+rise*.5+.105,v+ww*.5,L-.04,.045,ww-.016,0,-side*slope);
            v+=ww;i++;
          }
        }else for(let j=0;j<8;j++){
          const q=(j+.50)/8,u=side*(w*.5+.46)*q,y=h+rise*(1-q)+.137+(variant(j,side,90)-.5)*.014;
          let v=-d*.5-.30,k=0;
          while(v<d*.5+.29){
            const ww=Math.min(d*.5+.29-v,(k===0?.20:.284)+(.15+.05*(style===2))*variant(j,k,side*67));
            if(ww>.05)B(roofColor(j+side*9,k),u,y,v+ww*.50,(w*.5+.50)/7.98,.039,ww-.010-(variant(j,k,78)*.014),0,-side*slope+(variant(j,k,91)-.5)*.017);
            v+=ww;k++;
          }
        }
      }
      if(style===1||style===2){
        const front=d*.5+.265, crown=style===1?1.94:1.29;
        B(style===1?plankRed:body,0,h+.39,front,w+.12,.86,.23,0,0,true);
        for(let j=-8;j<=8;j++){
          const u=j*w/17, H=style===1?crown-.94*Math.pow(Math.abs(j)/8,2.8):crown-(Math.abs(j)>5?.37:Math.abs(j)>2?.15:0);
          B(boardColor(j,14),u,h+H*.5,front+.10,w/17-.022,H,.136,0,0,true);
          if(j<8){
            const J=Math.abs(j+1), N=style===1?crown-.94*Math.pow(J/8,2.8):crown-(J>5?.37:J>2?.15:0);
            rod(accent,u,h+H+.042,front+.13,u+w/17,h+N+.042,front+.13,.058,.084);
          }
        }
        B(beamWood,0,h+.18,front+.17,w+.25,.14,.12,0,0,true);
        B(accent,0,h+.29,front+.215,w+.29,.074,.123,0,0,true);
        B(beamWood,0,h+.67,front+.238,style===1?3.78:3.22,.78,.14,0,0,true);
        plate(style===1?'曠 野 補 給':'舊 郵 站',0,h+.67,front+.324,style===1?3.58:3.02,.64);
        for(const side of [-1,1]){B(accent,side*w*.49,h+.49,front+.20,.14,1.34,.137,0,0,true);B(brass,side*(style===1?1.52:1.20),h+.67,front+.416,.062,.062,.035,0,Math.PI/4,true);}
      }
      if(style!==2){
        B(stoneMat,w*.29,h+rise*.62,-d*.16,.61,1.52,.58);
        for(let k=0;k<6;k++)B(beamWood,w*.29,h+rise*.6-.65+k*.235,-d*.16,.64,.034,.61);
        B(trim,w*.29,h+rise*.6+.73,-d*.16,.77,.13,.71);
      }
      for(let k of [-1,1])B(grain,0,.21+k*.071,d*.5+1.0+.11*k,w*.92,.131,1.74-.19*k);
      for(let i=-4;i<=4;i++)B(boardColor(i,65),i*w*.101,.30,d*.5+1.0,w*.096,.039,1.68+variant(i,1,46)*.048);
      for(let i of [-1,1]){
        B(beamWood,i*w*.43,h*.43,d*.5+1.64,.117,h*.75,.146);
        B(beamWood,i*w*.43,.52,d*.5+1.64,.20,.29,.20);
      }
      B(paleWood,0,h*.79,d*.5+.92,w*.97,.13,1.81,-.14);
      B(beamWood,0,h*.73,d*.5+1.83,w+.14,.14,.12);
      for(let j=-5;j<=5;j++){
        const u=j*w*.081;
        B(style===2?darkMint:boardColor(j,87),u,h*.752,d*.5+1.0,w*.079,.055,1.71,-.14);
      }
      for(const side of [-1,1]){
        rod(accent,side*w*.43,h*.59,d*.5+1.67,side*w*.43,h*.74,d*.5+1.18,.062,.085,boxGeo);
        rod(accent,side*w*.43,h*.59,d*.5+1.67,side*w*.36,h*.736,d*.5+1.67,.062,.087,boxGeo);
        if(style!==3){
          B(iron,side*w*.38,h*.704,d*.5+1.78,.238,.084,.215,0,0,true);
          B(paper,side*w*.38,h*.633,d*.5+1.78,.158,.30,.155,0,0,true);
          B(iron,side*w*.38,h*.578,d*.5+1.78,.205,.049,.212,0,0,true);
        }
      }
      if(style===2) {
        B(brass,-w*.36,.93,d*.5+1.37,.44,.98,.32,0,0,true);
        B(darkMint,-w*.36,.95,d*.5+1.542,.27,.61,.055,0,0,true);
        B(duskWood,-w*.36,1.055,d*.5+1.58,.302,.078,.061,0,0,true);
      }
      if(style===1) {
        for(let j=-1;j<=1;j++){B(body,j*.55+1.93,.51,d*.5+1.43,.48,.41,.53,0,0,true);B(accent,j*.55+1.93,.715,d*.5+1.43,.49,.043,.51,0,0,true);}
      }
      if(style===1){
        // A spare wagon wheel tipped back against the hitching post.
        const u=-2.27,q=d*.5+1.32,R=.694;
        const rim=(m,r,t,z)=>setBox(new T.TorusGeometry(r,t,6,36),m,...loc(u,1.073,q+z),1,1,1,-.17,yaw);
        rim(iron,.738,.025,0);rim(paleWood,R,.057,0);
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a);
          rod(ochre,u,1.073,q,u+dx*R,1.073+dy*R*.986,q-dy*.117,.033,.033);
          rod(brass,u+dx*R,1.073+dy*R*.986,q-dy*.117+.043,u+dx*R,1.073+dy*R*.986,q-dy*.117+.069,.018);
        }
        rod(beamWood,u,1.073,q-.15,u,1.073,q+.14,.147);
        rod(brass,u,1.073,q+.13,u,1.073,q+.171,.12);
        rod(iron,u,1.073,q+.16,u,1.073,q+.207,.06);
        const hook=w*.43;
        rod(iron,hook,1.72,q+.33,hook,1.74,q+.63,.049);
        const coil=new T.TorusGeometry(.27,.022,5,29);
        for(let j=0;j<5;j++)setBox(coil,trim,...loc(hook,1.304-j*.009,q+.45+j*.031),.84+.05*Math.sin(j),1.4,1,0,yaw,.045*j);
        rod(trim,hook+.175,1.02,q+.53,hook+.20,.65,q+.54,.023);
      }
      if(style===1){
        // A shallow tread in the clear strip between the two border plantings.
        B(oak,0,.048,d*.5+2.13,1.94,.159,.58);
        B(paleWood,0,.143,d*.5+2.14,2.02,.058,.55,0,0,true);
      }
      // Flared footstones grip the ground under the raised timber porch.
      for(let i=-2;i<=2;i++)B(stoneMat,i*w*.218,.05,d*.5+1.65,.45,.29,.44,0,0,true);
    }
    const qualityCanvas=typeof document!=='undefined';
    function sign(label,x,y,z,yaw,w,h){
      const plate=mat('#663e39');
      setBox(boxGeo,plate,x,y,z,w,h,.13,0,yaw,0);
      if(!qualityCanvas)return;
      const cn=document.createElement('canvas');cn.width=512;cn.height=128;
      const ct=cn.getContext('2d'); if(!ct)return;
      ct.fillStyle='#6b443d';ct.fillRect(0,0,512,128);ct.strokeStyle='#dcb081';ct.lineWidth=4;ct.strokeRect(8,8,496,112);
      ct.font='bold 48px "Noto Serif CJK TC","PingFang TC",serif';ct.fillStyle='#fff1c9';ct.textBaseline='middle';ct.textAlign='center';ct.fillText(label,256,65,465);
      const tx=new T.CanvasTexture(cn);tx.encoding=T.sRGBEncoding;
      const m=new T.Mesh(new T.PlaneGeometry(w*.98,h*.98),new T.MeshBasicMaterial({map:tx})); m.position.set(x+Math.sin(yaw)*.073,y,z+Math.cos(yaw)*.073);m.rotation.y=yaw;root.add(m);
    }
    house(-44,8,Math.PI/2,7.0,5.5,3.20,1);
    house(-45,-3,Math.PI/2,6.6,5.3,3.42,0);
    house(-38,-14,.51,6.5,5.2,3.35,2);
    house(-24,-8,-1.12,6.8,5.0,3.10,3);
    house(-25,12,-Math.PI/2,6.5,5.0,2.9,0);
    house(-45,17,1.40,5.1,4.4,2.44,3);
    const barrel=(x,z,y=null,scale=1)=>{
      y=y==null?ground(x,z):y;
      setBox(cylGeo,grain,x,y+.51*scale,z,.41*scale,1.01*scale,.41*scale);
      for(let k of [.13,.31,.77,.91])setBox(cylGeo,iron,x,y+k*scale,z,.432*scale,.052*scale,.432*scale);
      setBox(cylGeo,duskWood,x,y+1.02*scale,z,.405*scale,.05*scale,.405*scale);
    };
    const crate=(x,z,side=.74)=>{
      let y=ground(x,z);
      setBox(boxGeo,paleWood,x,y+side*.5,z,side,side,side);
      for(let s of [-1,1])for(let j of [-1,1]){
        setBox(boxGeo,duskWood,x+s*side*.504,y+(j*.42+.5)*side,z,.054,.074,side);
        setBox(boxGeo,duskWood,x,y+(j*.42+.5)*side,z+s*side*.504,side,.074,.054);
      }
      for(let s of [-1,1])setBox(boxGeo,grain,x,y+side*.50,z+s*side*.503,side*.93,.077,.055,0,0,s*Math.PI*.26);
    };
    [[-40,3],[-40,20],[-23,17],[-31,-16],[-47,-10],[-30,56],[-35,45],[21,-47]].forEach(([x,z])=>{barrel(x,z);crate(x+1.05,z+.33,.72);});
    function fence(points){
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],[X,Z]=points[i],y=ground(x,z),Y=ground(X,Z);
        for(let h of [.57,1.02])beam([x,y+h,z],[X,Y+h,Z],.115,.153,grain);
        setBox(boxGeo,beamWood,x,y+.55,z,.22,1.2,.22);
        setBox(coneGeo,paleWood,x,y+1.18,z,.162,.24,.162);
      }
      const [x,z]=points[points.length-1],y=ground(x,z);setBox(boxGeo,beamWood,x,y+.55,z,.22,1.2,.22);
    }
    fence([[-52,23],[-49,23],[-46,23],[-43,23],[-40.5,23]]);
    fence([[-20,16],[-20,12],[-20,8],[-20,4]]);
    fence([[15,-56],[18,-57],[21,-57.8],[24,-57.6],[27,-56.8]]);
    function trough(x,z){
      const y=ground(x,z),w=3.2,d=1.24;
      setBox(boxGeo,woodDark(),x,y+.36,z,w,.27,d);
      for(const s of [-1,1]){
        setBox(boxGeo,paleWood,x,y+.56,z+s*d*.5,w,.34,.165);
        setBox(boxGeo,grain,x+s*w*.5,y+.56,z,.145,.34,d+.14);
        setBox(boxGeo,trim,x,y+.742,z+s*d*.5,w+.15,.087,.19);
      }
      setBox(boxGeo,water,x,y+.564,z,w-.21,.035,d-.23);
      for(const u of [-1,1])for(const v of [-1,1])setBox(boxGeo,beamWood,x+u*w*.37,y+.15,z+v*d*.32,.24,.46,.23);
    }
    function woodDark(){return duskWood}
    trough(-39,15);trough(-25,-21);
    const millX=-40,millZ=-24,my=ground(millX,millZ),mh=8.4;
    for(let i of [-1,1])for(let j of [-1,1]){
      beam([millX+i*1.63,my,millZ+j*1.57],[millX+i*.56,my+mh,millZ+j*.56],.19,.19,beamWood);
      for(let k=0;k<3;k++){
        const r=1.52-k*.31,y=my+.67+k*2.2;
        beam([millX-i*r,y,millZ+j*r],[millX+i*(r-.35),y+2.12,millZ+j*(r-.35)],.13,.15,grain);
        beam([millX+i*r,y,millZ-j*r],[millX+i*(r-.35),y+2.12,millZ+j*(r-.35)],.12,.15,grain);
      }
    }
    setBox(boxGeo,copper,millX,my+mh,millZ,1.71,.62,1.72);
    const wind=new T.Group();wind.name='風車葉片';wind.position.set(millX,my+mh+.18,millZ+1.18);root.add(wind);
    const windPart=(geom,m,x,y,z,a,b,d,rz=0)=>{const o=new T.Mesh(geom,m);o.position.set(x,y,z);o.scale.set(a,b,d);o.rotation.z=rz;wind.add(o);};
    windPart(sphereGeo,brass,0,0,.04,.37,.37,.25);
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6;
      windPart(boxGeo,beamWood,-Math.sin(a)*1.57,Math.cos(a)*1.57,0,.070,2.94,.075,a);
      windPart(boxGeo,k%2?trim:copper,-Math.sin(a)*2.30,Math.cos(a)*2.3,.03,.33,.95,.089,a-.17);
    }
    blocker.push({x:millX,z:millZ,r:1.75});

    // Camping ridge: tensioned hide-cloth, fire ring with embers, packs and a hand-drawn route cue.
    function tent(x,z,angle,w=3.2,d=3.9,h=2.55,m=canvas1){
      const y=ground(x,z),co=Math.cos(angle),si=Math.sin(angle),q=(a,b,c)=>[x+co*a+si*c,y+b,z-si*a+co*c];
      const coords=[q(-w*.49,0,-d*.51),q(0,h,-d*.48),q(0,h,d*.49),q(-w*.49,0,d*.52),q(w*.49,0,-d*.5),q(w*.49,0,d*.52)];
      let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));G.setIndex([0,1,2,0,2,3,1,4,5,1,5,2,0,4,1]);G.computeVertexNormals();
      const mesh=new T.Mesh(G,m);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
      for(let k of [-1,1]){
        beam(q(0,0,k*d*.54),q(0,h+.13,k*d*.54),.073,.072,paleWood,cylGeo);
        for(let l of [-1,1])beam(q(0,h-.08,k*d*.48),q(l*w*.70,.02,k*d*.74),.023,.027,beamWood,cylGeo,false);
      }
      beam(q(0,h+.03,-d*.59),q(0,h+.03,d*.61),.065,.063,paleWood,cylGeo);
      const floor=new T.Mesh(boxGeo,beamWood);floor.position.set(...q(0,.06,0));floor.scale.set(w*.98,.09,d*.94);floor.rotation.y=angle;root.add(floor);
      blocker.push({x,z,w:w*.31,d:d*.32,rect:true});
    }
    tent(-35,48,.68,3.3,4.1,2.65,canvas2);tent(-27,54,2.25,2.75,3.4,2.1);
    tent(-36,52,.97,2.7,3.0,2.23);
    const fireX=-33,fireZ=44,fy=ground(fireX,fireZ),flames=[];
    setBox(cylGeo,ash,fireX,fy+.075,fireZ,.75,.12,.75);
    for(let k=0;k<12;k++){
      const a=k*2*Math.PI/12,x=fireX+Math.cos(a)*1.02,z=fireZ+Math.sin(a)*1.02;
      rock(x,z,.26,.29,.23,range(0,6.28),false);
    }
    for(let i=0;i<6;i++){const a=i*1.04,y=fy+.19;beam([fireX-.53*Math.cos(a),y,fireZ-.53*Math.sin(a)],[fireX+.46*Math.cos(a),y+.1,fireZ+.46*Math.sin(a)],.097,.107,duskWood,cylGeo);}
    for(let k=0;k<6;k++){
      const m=new T.Mesh(new T.ConeGeometry(.23,.95,7),flameM);const a=k*2.4;
      m.position.set(fireX+Math.cos(a)*.23,fy+.41,fireZ+Math.sin(a)*.23);m.rotation.z=.15*Math.sin(a);root.add(m);flames.push(m);
    }
    const light=new T.PointLight('#ff914f',1.1,9,2);light.position.set(fireX,fy+1.1,fireZ);root.add(light);
    for(const [dx,dz] of [[-2.2,-1.5],[2,-.87],[-1.4,2.0]]){
      const x=fireX+dx,z=fireZ+dz,y=ground(x,z);beam([x-.52,y+.29,z],[x+.52,y+.29,z],.28,.27,grain,cylGeo);
      for(const q of [-1,1])setBox(cylGeo,trim,x+q*.525,y+.29,z,.163,.052,.163,0,0,Math.PI/2);
    }
    // A hand cart hints at the old supply route.
    const wagonX=-10,wagonZ=55,wy=ground(wagonX,wagonZ);
    setBox(boxGeo,grain,wagonX,wy+.91,wagonZ,1.60,.177,2.52);
    for(let s of [-1,1]){
      setBox(boxGeo,paleWood,wagonX+s*.78,wy+1.26,wagonZ,.115,.65,2.48);
      for(let j of [-1,1]){
        const ww=new T.Mesh(new T.TorusGeometry(.56,.095,6,16),duskWood);ww.rotation.y=Math.PI/2;ww.position.set(wagonX+s*.9,wy+.62,wagonZ+j*.75);root.add(ww);
        for(let i=0;i<6;i++){let a=i*Math.PI/3;beam([wagonX+s*.9,wy+.62,wagonZ+j*.75],[wagonX+s*.9,wy+.62+.52*Math.sin(a),wagonZ+j*.75+.52*Math.cos(a)],.049,.044,grain);}
      }
      beam([wagonX+s*.59,wy+.93,wagonZ+1.30],[wagonX+s*.57,wy+.71,wagonZ+3.17],.102,.112,grain);
    }
    const awningM=mat('#ceab81',{side:T.DoubleSide}), awa=[];
    for(let j=0;j<=7;j++){
      const t=j/7,a=t*Math.PI;
      for(let i=0;i<=12;i++){
        const u=i/12,z=wagonZ-1.20+2.47*u,y=wy+1.24+Math.sin(a)*1.17+.08*Math.cos(u*9.42)*Math.sin(a);
        awa.push(wagonX+Math.cos(a)*.79,y,z);
      }
    }
    const ai=[];
    for(let j=0;j<7;j++)for(let i=0;i<12;i++){const a=j*13+i;ai.push(a,a+13,a+1,a+1,a+13,a+14);}
    const awningG=new T.BufferGeometry();awningG.setAttribute('position',new T.Float32BufferAttribute(awa,3));awningG.setIndex(ai);awningG.computeVertexNormals();
    const awning=new T.Mesh(awningG,awningM);awning.castShadow=true;awning.receiveShadow=true;root.add(awning);
    for(let end of [wagonZ-1.2,wagonZ+1.27])for(let j=0;j<10;j++) {
      const p=a=>[wagonX+Math.cos(a)*.80,wy+1.25+Math.sin(a)*1.18,end];
      beam(p(j*Math.PI/10),p((j+1)*Math.PI/10),.049,.043,beamWood,cylGeo,false);
    }
    // Hand-dressed pockets on the town approaches. Keep the middle of the street
    // open; little crescents of plants and stone follow the timber edges and creek.
    const pocketState=state;state=177719;
    const pockets=[
      [-38,14.3,3.8],[-29.7,17.2,3.8],[-30.4,9.3,2.8],[-41.1,3.1,1.8],
      [-24.1,2.9,3.7],[-34.9,-5.3,2.7],[-33.9,-16.7,2.5],
      [-21.3,-19.2,3.1],[-49.8,10.2,3.1],[-24.1,29.3,3.6],
      [-34.9,34.7,3.6],[-31.3,58.3,3.4],[-7.5,64.9,2.9]
    ];
    for(const [cx,cz,r] of pockets){
      for(let j=0;j<13;j++){
        const a=range(0,Math.PI*2),d=range(.55,1)*r,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
        if(collides(x,z)||distance(paths,x,z)<2.8)continue;
        if(j%4===0)rock(x,z,range(.16,.46),range(.13,.32),range(.16,.50),a,false);
        else {
          const y=ground(x,z),h=range(.231,.61);
          for(let i=0;i<4;i++) {
            const b=i*1.57+a,dx=Math.cos(b)*h*.42,dz=Math.sin(b)*h*.42;
            beam([x,y-.023,z],[x+dx,y+h*(.64+(i%3)*.12),z+dz],h*.075,h*.067,i===0?dryLeaf:shrub,coneGeo,false);
            if(j%5===0&&i<2)flower(x+dx,y+h*(.64+(i%3)*.12),z+dz,.44);
          }
        }
      }
    }
    for(const [x,z,h] of [[-27.7,18.8,2.52],[-28.8,23.9,1.87],[-49.1,21,2.9],[-33.2,-18.8,1.82],[-12,64,2.98]]){
      if(!collides(x,z)&&distance(paths,x,z)>3.05)cactus(x,z,h,range(0,6.28),true);
    }
    // Low sandstone kerbs frame the public face of the village in uneven courses.
    for(const [x,z,N,dyaw] of [[-38.68,8,9,0],[-40.13,-3.6,8,0],[-23.45,14.5,6,.98],[-39.16,-17.5,7,1.4]]){
      for(let i=0;i<N;i++){
        const a=(i-(N-1)*.5)*.48,px=x+Math.sin(dyaw)*a,pz=z+Math.cos(dyaw)*a;
        const rimZ=z===8 ? z+(i<4?-1:1)*(1.47+Math.abs(a)*.73) : pz;
        rock(px,rimZ,range(.22,.32),range(.13,.28),range(.24,.31),range(-.32,.32),false);
      }
    }
    state=pocketState;
    // Stone and timber landmarks with warm lanterns at trail decisions.
    function lantern(x,z,caption,n){
      const y=ground(x,z),h=2.74;
      setBox(boxGeo,beamWood,x,y+h*.5,z,.176,h,.18);
      setBox(boxGeo,grain,x-.23,y+h*.93,z,.65,.09,.10);
      beam([x,y+h*.69,z],[x-.45,y+h*.93,z],.06,.073,grain);
      setBox(cylGeo,iron,x-.46,y+h*.85,z,.094,.101,.094);
      setBox(boxGeo,iron,x-.46,y+h*.73-.245,z,.39,.075,.39);
      setBox(boxGeo,paper,x-.46,y+h*.73,z,.29,.40,.29);
      setBox(coneGeo,iron,x-.46,y+h*.73+.26,z,.29,.18,.28,0,Math.PI/4,0);
      for(let s of [-1,1])for(let t of [-1,1])setBox(boxGeo,iron,x-.46+s*.164,y+h*.73,z+t*.164,.029,.45,.029);
      if(caption)sign(caption,x+.32,y+1.29,z+.117,0,n||1.89,.48);
    }
    lantern(-4,75,'寂 寞 曠 野',2.31);lantern(-27,44,'餘 火 營 地',1.88);lantern(-35,6,'風 車 小 村',1.95);
    lantern(-14,-31,'風 蝕 岩 廊',1.82);lantern(24,-48,'末 燈 瞭 望 台',2.17);lantern(37,26,'乾 溪 渡 口',1.90);
    const ox=22,oz=-52,oy=ground(ox,oz);
    for(let i=-6;i<=6;i++)setBox(boxGeo,i%2?oak:grain,ox+i*.317,oy+.09,oz,.309,.149,3.3);
    for(const sx of [-1,1])for(const sz of [-1,1])setBox(boxGeo,beamWood,ox+sx*1.89,oy-.92,oz+sz*1.48,.19,1.93,.19);
    for(let i=0;i<3;i++)setBox(boxGeo,paleWood,ox,oy+.033-i*.068,oz+1.68+i*.17,2.3,.12,.253);
    for(let i=0;i<11;i++)rock(39+i*.50-2.7,23+Math.sin(i)*.30,.26,.12,.19,0,false);
    for(let i=0;i<22;i++){const x=range(-64,57),z=range(-23,42);if(distance(creekPoints,x,z)>4.4)continue;weed(x,z,range(.35,.75),true);}
    // Staggered geological shelves at the bends reveal the canyon mouth.
    for(const [x,z,w,h] of [[-24,-37,5,9],[-52,-31,8,15],[-2,-49,5,9],[33,-64,7,18],[32,-67,4,23],[16,-65,8,9],[5,45,5.8,13],[10,47,5,7],[-55,30,5.1,13]]){
      for(let i=0;i<3;i++){
        const r=w*(1-i*.218);
        setBox(rocks[3],terrMat,x+.21*i,ground(x,z)-.67+i*h*.296,z,r,h*(.48-i*.02),r*.79,0,.51*i,0);
      }
    }
    // The first ring shares the exact heights of the last grid row.
    const rim=[],hills=[],tones=[],faces=[];
    for(let i=0;i<190;i++)rim.push([i*1.5-111,-103]);
    for(let i=0;i<136;i++)rim.push([174,i*1.5-103]);
    for(let i=0;i<190;i++)rim.push([174-i*1.5,101]);
    for(let i=0;i<136;i++)rim.push([-111,101-i*1.5]);
    const terrainRim=[],across48=[],idx48=(x,z)=>Math.round((z+103)/1.5)*191+Math.round((x+111)/1.5);
    for(let j=0;j<=25;j++)rim.forEach(([x,z],i)=>{
      const k=idx48(x,z),a=Math.atan2(z,x-31.5),v=Math.cos(a*12.6)+.54*Math.sin(33*a);
      const r=(j*1.43+j*j*.164)*(1+.066*v),X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
      const roll=Math.sin(.085*X+.078*Z)+.54*Math.sin(.14*Z-.057*X)+.28*Math.cos(X*.19+Z*.12);
      const n=ground(x,z)+(2.2*roll+1.2*Math.cos(.29*r)+.105*r)*smooth(0,18,r)
        +(12+6.9*roll+4.7*Math.cos(a*34))*smooth(18,41,r)*(1-smooth(43,71,r))
        +(28+10*roll+8*Math.sin(17*a))*smooth(55,98,r)*(1-smooth(98,135,r));
      hills.push(X,n,Z);
      new T.Color().fromArray(cols,3*k).lerp(c('#be6847'),smooth(0,19,r)).lerp(c('#935061'),smooth(12,68,r)).multiplyScalar(1+.12*roll*smooth(0,18,r)).toArray(tones,tones.length);
      across48.push(routeUV[k*2],routeUV[k*2+1]+r);
      if(j){const b=(j-1)*rim.length+i,l=(j-1)*rim.length+(i+1)%rim.length;faces.push(b,l,l+rim.length,b,l+rim.length,b+rim.length);}
    });
    const mesa=new T.BufferGeometry();mesa.setAttribute('position',new T.Float32BufferAttribute(hills,3));mesa.setAttribute('color',new T.Float32BufferAttribute(tones,3));mesa.setAttribute('across',new T.Float32BufferAttribute(across48,2));mesa.setIndex(faces);mesa.computeVertexNormals();
    rim.forEach(([x,z],i)=>mesa.attributes.normal.copyAt(i,terrain.attributes.normal,idx48(x,z)));
    const skirts=new T.Mesh(mesa,earthMat);skirts.receiveShadow=true;root.add(skirts);
    // Independent sandstone shelves leave a meandering window behind the approach.
    for(const [i,[x,z,w,h,d]] of [[-103,95,23,28,16],[-85,101,18,20,14],[-66,97,17,24,17],[-49,108,18,29,19],[-34,93,12,13,11],[-20,102,14,18,12],[-13,121,12,22,12],[9,115,9,14,12],[25,100,17,26,16],[42,95,15,20,13],[67,106,20,29,15],[79,94,11,14,10],[99,99,16,20,13],[124,107,22,24,14],[147,91,20,26,19],[166,82,16,23,17],[169,55,13,17,13],[178,26,23,26,18],[167,-4,15,19,15],[178,-30,13,20,11],[-108,63,14,17,11],[-101,37,13,21,14],[-109,15,17,22,16]].entries()){
       for(let k=0;k<4;k++){
         const f=[1,.72,.48,.32][k],X=x+w*[0,-.63,.77,.38][k],Z=z-d*[0,.42,.51,.95][k];
         setBox(ledges[(i+k)%3],terrMat,X,ground(X,Z)-3.36,Z,w*f,h*(.71+.35*blot(i,k))*f+3.5,d*f,.06*Math.sin(i+k),blot(i,k,1)*6,0,false);
       }
    }
    fence([[-5.65,75.6],[-7.42,73.1],[-9.82,71.21],[-12.1,69.2]]);
    fence([[2.3,72.8],[1.8,70.2],[.17,67.9],[-1,65.34]]);
    // The hitching rail ends beside the wheel and leaves the porch open.
    fence([[-40,12],[-39.22,10.72],[-39,9.23]]);
    for(const [x,z,H] of [[-5.59,74.38,3.1],[1.9,71.2,3.85],[-7.6,74.2,1.45],[.83,70.3,1.63],[-38.27,4.72,1.86],[-27.9,6.8,3.02],[-26,48,2.73],[-29,40,2.35],[-19.5,-33,3.21],[27,-51,2.65],[34,19,3.08],[43,24,2.6]]){
      cactus(x,z,H,range(-.35,.46),true,H>2.3||z===4.72);
      for(let j=0;j<6;j++){const a=j*2.4,r=range(.64,1.4);weed(x+r*Math.cos(a),z+r*Math.sin(a),range(.37,.79),j%3===0)}
    }
    // Smaller shoulders break the silhouettes of each wind-cut headland.
    for(const [x,z,w,h,d] of [[-8,62,3,6,3],[-24,56,4,8,3],[5,54,4,8,3],[-56,10,5,10,6],[-52,-34,6,11,6],[16,-22,5,15,6],[-6,-42,3.5,13,4],[-24,-37,4,12,4],[55,40,7,8,5],[60,8,7,11,9],[31,-61,7,16,6]]){
      for(let j=0;j<3;j++){
        const X=x+j*w*.55,Z=z+.41*j*d;
        if(distance(paths,X,Z)<w+2)continue;
        rock(X,Z,w*(1-j*.21),h*(1-j*.31),d*(1-j*.19),range(0,6));
      }
    }
    // Small fans rooted in world space. Group by hillside for frustum culling.
    const beds=new Map(),bladeMat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
    // The outer triangle is only a carrier. Clip a rounded blade out of it in
    // local coordinates, leaving the stem and blossom triangles untouched.
    bladeMat.customProgramCacheKey=()=>'round-bank-65';
    bladeMat.onBeforeCompile=sh=>{
      sh.vertexShader='attribute vec3 arc65; attribute vec2 blade64; varying vec2 shape64;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        shape64=blade64*.125;
        // Rebuild the fan about each fixed foot. Only grass has a nonzero offset.
        vec3 arc=arc65*(1./2048.);
        vec2 side65=vec2(viewMatrix[0].x,viewMatrix[2].x);
        vec2 up65=vec2(side65.y,-side65.x);
        float tilt65=smoothstep(.07,.98,viewMatrix[1].z);
        if(arc.y>0.){
          float span=max(0.,arc.y-.169);
          vec2 site65=position.xz-arc.xz;
          float nod65=sin(site65.x*3.7+2.7*sin(site65.y*4.6))*.24;
          transformed.xz+=tilt65*((up65*.92+side65*nod65)*span-.16*arc.xz);
          transformed.y-=tilt65*.56*span;
        }else{
          transformed.xz+=side65*sign(shape64.x)*length(arc.xz)-arc.xz;
        }`);
      sh.fragmentShader='varying vec2 shape64;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float h64=shape64.y, r64=shape64.x/(1.-.23*h64);
        float top64=max(0.,(h64-.869)*7.634);
        if(r64*r64+top64*top64>1.)discard;`);
    };
    const sprout=(x,y,z,size,kind,blossom)=>{
      const key=Math.floor(x/31)+':'+Math.floor(z/31);
      if(!beds.has(key))beds.set(key,{p:[],c:[],shape:[],arc:[]});
      const {p,c,shape,arc}=beds.get(key),s=size,base=kind[0],tip=kind[1];
      const tri=(a,b,d,col,cap=col)=>{shape.push(0,0,0,0,0,0);arc.push(0,0,0,0,0,0,0,0,0);p.push(...a,...b,...d);c.push(...col,...col,...cap)};
      const end=tip.map((v,j)=>base[j]+2.25*(v-base[j]));
      for(let i=0;i<9;i++){
        const q65=Math.sin(i*17.31+x*11.21+z*7.3)*437.54,j65=q65-Math.floor(q65);
        const t=i*2.40+x*7+z*3+.63*j65,dx=Math.cos(t),dz=Math.sin(t),w=s*(.065+.013*Math.sin(i+x)),r=s*.083*i;
        const H=s*(.682-i*.009+.336*j65+.096*Math.cos(t*2)),W=1.5*dz*w,D=1.5*dx*w;
        const a=x+dx*r*.29,b=z+dz*r*.29;
        p.push(a+W,y-.075,b-D,a-W,y-.075,b+D,
          a+2.25*.71*r*dx,y-.075+2.25*(H+.075),b+2.25*.71*r*dz);
        c.push(...base,...base,...end);shape.push(12,0,-12,0,0,18);
        arc.push(W,0,-D,-W,0,D,2.25*.71*r*dx,2.25*(H+.075),2.25*.71*r*dz);
      }
      if(blossom){
        const Y=y+s*1.34;
        tri([x-.016,y,z],[x+.016,y,z],[x,Y,z],base,tip);
        const q=s*.245;
        for(let j=0;j<5;j++){
          const vec=(t,k,h)=>[x+q*Math.sin(t)*k,Y+q*h,z+q*k*Math.cos(t)];
          const a=j*1.257+x,b=vec(a-.54,.78,.33),d=vec(a+.54,.78,.33);
          tri([x,Y,z],b,d,blossom);tri(b,d,vec(a,1.04,.59),blossom);
        }
        tri([x-.43*q,Y+.19*q,z],[x+.43*q,Y+.19*q,z],[x,Y+.49*q,z+.41*q],[1,.59,.074]);
      }
    };
    function plantBanks(parent){
      for(const {p,c,shape,arc} of beds.values()){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
        geo.setAttribute('arc65',new T.Int16BufferAttribute(arc.map(v=>Math.round(v*2048)),3));
        geo.setAttribute('blade64',new T.Int8BufferAttribute(shape,2));const o=new T.Mesh(geo,bladeMat);o.name='坡岸花草';parent.add(o);
      }
      beds.clear();
    }
    const palette39=[[[.125,.039,.041],[.95,.47,.106]],[[.066,.054,.048],[.495,.521,.202]],[[.204,.061,.032],[.99,.716,.32]]];
    for(let j=2;j<paths.length;j++){
      const pt=paths[j],prev=paths[j-1],a=Math.atan2(pt.z-prev.z,pt.x-prev.x);
      for(let k=0;k<4;k++){
        const D=(k%2?1:-1)*range(3.2,10),cx=pt.x-D*Math.sin(a),cz=pt.z+D*Math.cos(a);
        for(let b=0;b<18;b++){
          const x=cx+range(-2.45,2.45),z=cz+range(-1.6,1.6),gap=distance(paths,x,z);
          if(gap<1.75||collides(x,z))continue;
          sprout(x,ground(x,z),z,range(.13,.52)*smooth(1.88,3.19,gap)*(.12+.88*smooth(-.62,.23,Math.sin(x*.62-z*.46))),palette39[(j+k+b%2)%3],b%7?null:j%2?[1,.26,.19]:[1,.78,.48]);
        }
      }
    }
    // Broken talus fans thin out towards the main track.
    const rubble=new T.DodecahedronGeometry(1,0),earths=['#bd6344','#9f5138','#cd825a','#793f39'].map(t=>mat(t));
    function chip(x,z,d,k){
      if(distance(paths,x,z)<1.93+d)return;
      setBox(rubble,earths[k%4],x,ground(x,z)+d*.068,z,d,d*(.38+.27*blot(k,1,7)),d*.72,.23,k*1.42,.18,false);
    }
    for(let i=0;i<128;i++){
      const a=6.283*blot(i,14,7),f=blot(i,33,2),r=2.76+1.83*f;
      const x=(i%2?1:-1)*(9+r*Math.cos(a)),z=74+.79*r*Math.sin(a);
      chip(x,z,.068+.68*(1-f)**1.4,i);
    }
    for(let j=1;j<paths.length;j++){
      const A=paths[j],B=paths[j-1];if(A.x>5||A.z< -20||A.z>78)continue;
      const a=Math.atan2(A.z-B.z,A.x-B.x);
      for(let k=0;k<24;k++){
        const seed=41*j+k,t=blot(seed,4,3),side=k%2?1:-1,d=side*(2.15+.92*blot(seed,1,8)+.29*Math.sin(j*1.61+side));
        const x=A.x+t*(B.x-A.x)-d*Math.sin(a),z=A.z+t*(B.z-A.z)+d*Math.cos(a);
        if(collides(x,z)||distance(paths,x,z)<1.97)continue;
        if(k%4===0)chip(x,z,.043+.127*blot(k,j,5),seed);
        else if(Math.sin(j*2.24+side*.93+t)>.29)sprout(x,ground(x,z)-.033,z,.117+.215*blot(k,j,6),palette39[k%3],null);
      }
    }
    for(let i=0;i<47;i++){
      const d=blot(i,8,35),x=6.27+5.91*blot(i,83,30),z=71.28-d*1.1+.18*Math.sin(x*3);
      chip(x,z,.09+.42*(1-d)**2,i);
    }
    // A raised cedar tank and its water gauge overlook the trading street.
    const tx=-26.63,tz=1.42,ty=ground(tx,tz);
    blocker.push({x:tx,z:tz,r:1.63});
    for(const d of [-1,1]){
      for(const s of [-1,1]){
        setBox(boxGeo,beamWood,tx+1.24*d,ty+2.46,tz+s*1.22,.25,5.65,.25);
        beam([tx+1.22*d,ty+1,tz+s*1.22],[tx-1.22*d,ty+4.85,tz+s*1.22],.145,.125,oak);
        beam([tx+1.22*d,ty+1,tz+s*1.22],[tx+1.22*d,ty+4.85,tz-s*1.22],.145,.125,oak);
      }
      setBox(boxGeo,iron,tx+.64*d,ty+2.55,tz+1.55,.072,5.5,.082);
    }
    for(let j=0;j<12;j++)setBox(boxGeo,grain,tx,ty+j*.42+.37,tz+1.54,1.32,.084,.11);
    setBox(boxGeo,duskWood,tx,ty+5.29,tz,3.94,.23,3.94);
    const tank=new T.CylinderGeometry(1,1,1,24),hip=new T.ConeGeometry(1,1,24);
    setBox(tank,grain,tx,ty+6.9,tz,1.74,3.02,1.74);
    for(let i=0;i<24;i++){
      const a=Math.PI*(2*i+1)/24;
      setBox(boxGeo,[oak,grain,paleWood,grain,grain][i%5],tx+1.714*Math.sin(a),ty+6.91,tz+1.714*Math.cos(a),.441,2.96,.078,0,a);
    }
    for(let h of [5.59,6.21,7.65,8.26])setBox(tank,iron,tx,ty+h,tz,1.81,.105,1.81);
    setBox(hip,darkMint,tx,ty+8.99,tz,2.24,1.34,2.24);
    setBox(tank,copper,tx,ty+8.34,tz,2.26,.13,2.26);
    setBox(sphereGeo,brass,tx,ty+9.65,tz,.155,.21,.155);
    sign('風 車 水 站',tx,ty+6.89,tz+1.79,0,2.15,.65);
    // Signal lantern, wind pennant and guard rail at the lookout.
    for(const s of [-1,1]){
      for(const d of [-1,1])setBox(boxGeo,beamWood,ox+s*1.83,oy+.49,oz+d*1.44,.16,1.27,.16);
      setBox(boxGeo,grain,ox+s*1.83,oy+.99,oz,.137,.156,3.1);
    }
    setBox(boxGeo,duskWood,ox,oy+1,oz-1.44,3.81,.16,.145);
    const mast=ox-1.81;
    setBox(cylGeo,beamWood,mast,oy+2.54,oz-1.4,.118,5.28,.118);
    setBox(sphereGeo,brass,mast,oy+5.22,oz-1.4,.184,.184,.184);
    for(let j=0;j<9;j++)setBox(boxGeo,j===1||j===4?trim:russet,mast+.122+j*.209,oy+4.52+.09*Math.sin(j*.94),oz-1.4+.17*Math.sin(j*.51),.241,1.02-.089*j,.052,0,.35*Math.cos(j*.51));
    lantern(ox+2.18,oz+1.27);
    { // brass spotting telescope on a tripod
      const x=ox+.28,z=oz-.42;
      for(let a of [0,2.0944,4.1888])beam([x+.63*Math.cos(a),oy+.15,z+.63*Math.sin(a)],[x,oy+1.38,z],.047,.042,oak);
      beam([x-.64,oy+1.63,z-.39],[x+.59,oy+1.37,z+.4],.193,.081,brass);
      beam([x-.75,oy+1.65,z-.46],[x-.56,oy+1.6,z-.36],.212,.206,iron);
    }
    // Hand tied camp lighting, wheel leaning against the rail, and blooming prickly pear.
    const post39=(X,Z)=>ground(X,Z)+3.07;
    for(const X of [-37,-30])setBox(cylGeo,beamWood,X,post39(X,42)-1.61,42,.075,3.48,.075);
    const line39=i=>[-37+i*.7,lerp(post39(-37,42),post39(-30,42),i*.1)-.56*Math.sin(i*.314),42];
    for(let j=0;j<10;j++){
      beam(line39(j),line39(j+1),.022,.022,duskWood);
      if(j%2){let [x,y,z]=line39(j);setBox(coneGeo,paper,x,y-.17,z,.155,.29,.155);
        for(const d of [-.33,-.035])setBox(cylGeo,iron,x,y+d,z,.153,.052,.153)}
    }
    const wx=-4.09,wz=74.25,wY=ground(wx,wz)+.63;
    const wheel=new T.Mesh(new T.TorusGeometry(.64,.077,6,24),duskWood);wheel.position.set(wx,wY,wz);root.add(wheel);
    for(let j=0;j<10;j++)beam([wx,wY,wz],[wx+.629*Math.cos(j*.6283),wY+.629*Math.sin(j*.6283),wz],.042,.047,grain);
    setBox(cylGeo,iron,wx,wY,wz,.115,.225,.115,1.57);
    for(const [X,Z] of [[-3.19,74.86],[.73,73.19],[-28,44.45],[-38.53,10.87],[-29,8],[-39,-12],[36,25],[-16.7,-37.65]]){
      for(let j=0;j<7;j++){
        const x=X+range(-.52,.52),z=Z+range(-.41,.41),y=ground(x,z),h=range(.31,.63);
        setBox(sphereGeo,j%2?shrub:fadedTeal,x,y+h*.58,z,.21,h*.73,.117,0,j*1.4,.21);
        flower(x-h*.12,y+h*1.27,z,.73);
      }
    }
    // The dry creek forks east into the copper canyon.
    for(const [x,z,w,h,d] of [[104,38,12,16,10],[121,44,13,21,15],[146,38,15,26,13],[151,18,9,14,12],[133,5,10,17,12],
      [99,-10,9,18,12],[105,-25,10,14,9],[115,-40,11,23,10],[126,-55,12,20,13],[136,-65,11,27,11],[150,-64,13,23,11],[162,-55,10,18,12],
      [157,-30,8,15,10],[159,-12,9,19,12],[100,-68,11,19,15],[113,-79,9,26,14],[139,-84,15,22,10]]){
      rock(x,z,w,h,d);
      const a=Math.atan2(z,x-128);
      for(let j=0;j<3;j++){
        const t=a+j*2.4,r=w*(.77+.5*range(0,1)),X=x+r*Math.cos(t),Z=z+r*Math.sin(t);
        if(distance(spur,X,Z)<6)continue;
        const s=range(1.15,4.11);
        rock(X,Z,s,s*range(.74,2.45),s*.87);
      }
    }
    // A wind-cut rib merges into two different fracture systems. Rounded
    // transitions and a recessed soffit let the western light pick out its lip.
    const archBase=ground(112,0)-2.1,archP=[],archF=[];
    const sweep=new T.CatmullRomCurve3([
      [-12,-1,2],[-11.2,6,1],[-9.8,14,.8],[-8.4,18,-.4],[-5,20,-1.7],
      [.4,21.7,-1.2],[6.4,23,-.6],[10,21,1],[11.5,12,2],[12,4,2.4],[13,-1,2]
    ].map(a=>new T.Vector3(...a)));
    const hcut=(v)=>Math.sign(v)*Math.pow(Math.abs(v),.815);
    for(let i=0;i<=112;i++){
      const t=i/112,pt=sweep.getPoint(t),tan=sweep.getTangent(t),foot=(1-smooth(.05,.38,t))+smooth(.6,.94,t);
      for(let j=0;j<42;j++){
        const a=j*Math.PI/21,k=hcut(Math.cos(a)),w=hcut(Math.sin(a)),s=t+.006*w;
        const ledge=.28*Math.sin(13*s+2*a)+.13*Math.cos(39*s-a)+.12*Math.sin(73*s+3*a);
        const width=2.64+2.71*foot+.59*Math.cos(t*11)+ledge;
        const X=112+pt.x+tan.y*k*width,Y=pt.y+archBase-tan.x*k*width+.24*Math.sin(a*3+t*16);
        const Z=pt.z+w*(3.17+2.35*foot+.73*Math.sin(t*17+1.1)+ledge)+.61*Math.sin(Y*.71+.36*X+pt.z*.26)+.266*Math.sin(Y*1.24+.47*X+.32*w);
        archP.push(X,Y,Z);
        if(i){const l=42*i+j,m=42*i+(j+1)%42;archF.push(l-42,l,m-42,m-42,l,m)}
      }
    }
    const archGeometry=new T.BufferGeometry();
    archGeometry.setAttribute('position',new T.Float32BufferAttribute(archP,3));archGeometry.setIndex(archF);archGeometry.computeVertexNormals();
    const span=new T.Mesh(archGeometry,terrMat);span.name='赤風天門';span.castShadow=span.receiveShadow=true;root.add(span);
    const spine46=[[97,1,6,25,7],[99,4,4.1,19,4],[95,8,3.3,15,4.2],[101,6,2.6,12,3.7],[102,3,3.2,8,5],[96,-5,4,19,5],[103,-1,3,14,3.4],[127,-3,6,33,7],[123,-1,4.9,28,5],[128,4,6,27,5],[125,7,3.9,21,4],[122,6,3.1,16,3.6],[120,3,2.15,8,4.6],[130,10,3.3,17,4],[131,-8,3,24,5]];
    for(const [i,[x,z,w,h,d]] of spine46.entries()){
      setBox(ledges[i%3],terrMat,x,ground(x,z)-.65,z,w,h,d,0,Math.sin(i)*.45,0);
      blocker.push({x,z,r:w*.81});
      for(let j=0;j<4;j++){
        const X=x+Math.cos(i+j)*w*.99,Z=z+d*.96*Math.sin(j*2.3);
        if(distance(spur,X,Z)>4.1)setBox(rocks[(i+j)%8],terrMat,X,ground(X,Z)-.34,Z,1.4+j*.29,2.6+j*.86,2.24,0,j*.69,0);
      }
    }
    // Keep the following desert plant sequence independent of the new formation.
    for(let i=0;i<8;i++)range(0,1);
    for(const [x,z,h] of [[75,31,2.4],[91,25,1.6],[105,14,2.9],[117,8,3.68],[119,7,1.5],[107,-7,2.45],[126,-12,2.94],[133,-29,1.68],[149,-37,3.14],[130,-43,3.28]]){
      cactus(x,z,h,range(-1,1),true,true);
      for(let i=0;i<9;i++){
        const a=range(0,6.28),r=range(.57,3.8),X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
        if(distance(spur,X,Z)<2.12)continue;
        if(i%3)weed(X,Z,range(.27,.76),i===2);
        else rock(X,Z,.43,.29,.56,a,false);
      }
    }
    lantern(45,25,'銅 礦  →',1.82);lantern(108.7,6.5,'赤 風 天 門',2.09);
    fence([[109,10],[109,7],[108.71,5]]);fence([[145,-34],[145.8,-38],[147,-40]]);
    // Old ore line and headframe. Local rails and sleepers sit on the level bed.
    const pit=(x,y,z,w,h,d,m,angle=0)=>setBox(boxGeo,m,141+x,4.56+y,z-52,w,h,d,0,0,angle);
    const girder=(a,b,m=beamWood,r=.17)=>beam([141+a[0],4.56+a[1],a[2]-52],[141+b[0],4.56+b[1],b[2]-52],r,r,m);
    for(const side of [-1,1]){
      rock(141+side*6.6,-55,4.31,10.19+side*1.9,5.2);
      rock(141+side*9,-51,4.08,5.92,4.91);
      for(let i=0;i<3;i++){
        const z=-i*1.65;
        pit(side*2.26,2.03,z,.48,4.32,.56,oak);
        if(side===1)pit(0,4.21,z,5.6,.47,.58,beamWood);
        girder([side*2.26,2.94,z],[side*1.11,4.23,z],grain,.31);
        for(let j=0;j<2;j++)pit(side*2.26,.64+j*2.73,z,.51,.2,.61,iron);
      }
      for(let i=0;i<12;i++)pit(side*2.61,.22+i*.36,-2.38,.18,.346,5.1,i%2?duskWood:beamWood);
      pit(side*.69,.135,3.36,.102,.116,15.2,iron);
      for(let j=0;j<2;j++){
        const z=-2.65+j*2.38;
        girder([side*2.14,4.33,z],[side*1.23,9.47,z],oak,.29);
        girder([side*1.95,5.21,z],[-side*1.38,8.46,z],grain,.187);
        if(side===1)pit(0,8.6,z,3.71,.26,.25,beamWood);
      }
      lantern(141+side*3.07,-51.07);
    }
    const tunnel44=mat('#251a21');
    pit(0,2.27,-1.03,5.31,4.7,.51,tunnel44);
    for(const d of [-1,1]){
      pit(d*2.26,1.91,.316,.21,.44,.075,copper);
      for(const y of [.64,3.37])setBox(cylGeo,brass,141+d*2.26,4.56+y,-51.663,.065,.079,.065,Math.PI/2);
      for(const h of [2.45,2.69,2.93])pit(d*2.26,h,.325,.49,.111,.107,cream);
      pit(d*2.26,2.87,.47,.105,.33,.26,iron);
      pit(d*2.26,2.45,.49,.27,.42,.25,glass);
      pit(d*2.26,2.19,.49,.38,.11,.39,iron);
      pit(d*2.26,2.71,.49,.38,.11,.39,iron);
      for(let j=0;j<8;j++){
        const x=141+d*range(3.48,5.82),z=range(-50,-44);
        rock(x,z,range(.16,.67),range(.26,.64),range(.24,.56),j*.46,false);
      }
    }
    for(let i=0;i<21;i++)pit(0,.038,-4+i*.742,2.07,.12,.275,i%2?oak:beamWood);
    for(let i=0;i<6;i++)pit(0,9.46,-3.25+.71*i,4.31,.21,.737,greenRoof,.035);
    for(let i=0;i<3;i++){
      const r=[1.14,.86,.27][i];
      setBox(cylGeo,[iron,copper,brass][i],141,12.03,-52.48+i*.15,r,.24,r,Math.PI/2);
    }
    for(let j=0;j<4;j++)pit(0,7.47,-.107,.11,2.11,.086,iron,j*.785);
    pit(0,4.8,0,5.75,.86,.63,duskWood);sign('夕 銅 礦 場',141,9.36,-51.659,0,4.81,.72);
    for(let j=0;j<4;j++)pit(0,1.1+j*.54,-.18,4.44,.33,.21,j%2?oak:grain,j%2?-.11:.081);
    blocker.push({rect:true,x:141,z:-54,w:3.1,d:2.51});
    for(const d of [-1,1])blocker.push({x:141+2.32*d,z:-52,r:.55});
    // A loaded cart on the siding.
    for(const d of [-1,1]){
      pit(-3+d*.76,.99,5,.14,.93,2.46,plankRed,d*-.18);
      pit(-3+d*.85,1.51,5,.18,.13,2.63,iron);
      pit(-3,1.01,5+d*1.15,1.49,1,.13,oak);
      for(const k of [-1,1])setBox(cylGeo,iron,138+d*.72,5.06,-47+k*.77,.34,.18,.34,0,0,Math.PI/2);
    }
    pit(-3,.58,5,1.56,.21,2.46,iron);
    for(let i=0;i<6;i++){
      pit(-3,.034,3+i*.76,2.03,.114,.24,i%2?duskWood:oak);
    }
    for(const d of [-1,1])pit(-3+d*.71,.119,4.95,.12,.11,4.22,iron);
    for(let i=0;i<19;i++)setBox(leafyGeo,i%4?stoneMat:copper,138+range(-.55,.55),5.96+range(-.09,.32),-47+range(-.95,.95),.41,.35,.38,range(0,3),range(0,3));
    blocker.push({rect:true,x:138,z:-47,w:1,d:1.46});
    // Copper narrow-gauge railway on the north lip of the old wash.
    const bed46=ground(77,19)+.45;
    const railPart=(mat,x,y,z,w,h,d,geo=boxGeo,rx=0,rz=0)=>setBox(geo,mat,77+x,bed46+y,19+z,w,h,d,rx,0,rz);
    for(let i=-16;i<=16;i++){
      const y=ground(77+i*.7,19)-bed46-.38;
      railPart(beamWood,.7*i,y*.5,0,.26,-y,2.24);
      if(i%3===0)for(const j of [-1,1])railPart(oak,.7*i,-.95,j*.84,.31,2.11,.33);
    }
    railPart(beamWood,0,-.29,0,22.8,.39,2.17);
    for(let i=-5;i<=5;i++)for(let j of [-1,1]){
      const depth=Math.max(.65,bed46-ground(77+i*2.1,19+j*1.09)+.6);
      railPart(oak,i*2.1,-depth*.5,j*1.03,.31,depth,.32);
      railPart(iron,i*2.1,-.3,j*1.03,.33,.12,.35);
    }
    for(let k of [-.74,.74])railPart(iron,0,.05,k,22.7,.11,.124);
    // 任務用：火車自己一組，才能修、能開（零件、尺寸都和原本一樣）
    const loco61=new T.Group();loco61.name='銅礦蒸汽車';loco61.position.set(77,bed46,19);root.add(loco61);
    const locoPart=(mat,x,y,z,w,h,d,geo=boxGeo,rx=0,rz=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,0,rz,'YXZ');o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;loco61.add(o);return o};
    locoPart(russet,0,1,0,8,.37,2.27);
    locoPart(iron,-1.05,2.13,0,.94,5.32,.94,cylGeo,0,Math.PI/2);
    for(let x of [-3.74,-3.38,-1.69,.14,1.43])locoPart(brass,x,2.13,0,.975,.115,.975,cylGeo,0,Math.PI/2);
    for(let sign of [-1,1]){
      for(let x of [-2.88,-1.61,-.34,1.65,2.95]){
        locoPart(iron,x,.71,sign*.88,.59,.26,.59,cylGeo,Math.PI/2);
        locoPart(copper,x,.71,sign*1.024,.46,.09,.46,cylGeo,Math.PI/2);
        locoPart(brass,x,.71,sign*1.09,.168,.145,.168,cylGeo,Math.PI/2);
      }
      locoPart(brass,-1.62,.61,1.157*sign,3.27,.14,.101);
      locoPart(duskWood,2.66,1.69,sign*1.01,2.37,1.12,.12);
      for(let x of [1.51,2.64,3.79])locoPart(russet,x,3,sign*1.008,.124,1.88,.15);
      locoPart(glass,2.64,2.98,sign*.93,2.24,1.32,.075);
      locoPart(brass,2.64,2.32,sign*1.11,2.53,.1,.13);
    }
    locoPart(slate,2.65,3.85,0,3.07,.23,2.77);
    locoPart(copper,2.65,3.99,0,2.99,.09,2.69);
    locoPart(iron,-2.89,3.58,0,.32,1.34,.32,cylGeo);
    locoPart(copper,-2.89,4.18,0,.54,.46,.54,cylGeo);
    locoPart(brass,-.74,3.05,0,.48,.67,.48,sphereGeo);
    locoPart(glass,-3.85,2.3,0,.18,.23,.23,sphereGeo);
    locoPart(oak,6.6,1.71,0,4.4,1.12,2.16);
    for(let j=0;j<7;j++)locoPart(iron,5.1+.51*j,2.23,0,.64,.31+.23*Math.cos(j),1,sphereGeo);
    for(let j of [5.31,7.89])for(let s of [-1,1])locoPart(iron,j,.62,.88*s,.52,.22,.52,cylGeo,Math.PI/2);
    blocker.push({rect:true,x:79.3,z:19,w:6.56,d:1.21,id:'loco'});
    lantern(71,21.3,'赤 砂 鐵 道',1.94);
    // Matte and shared-material instancing avoids hundreds of independent draw calls.
    for(const tuft of lowWeeds65)sprout(...tuft);
    plantBanks(root);
    for(const [geo,mats] of queues)for(const [material,batch] of mats){
      // Three r128 needs a cell bound for each instanced batch.
      // Split only the large, widely scattered groups.
      const bins=new Map();
      for(const item of batch.items){
        const e=item.elements,k=e[12]>97?(e[14]<-32?'pit':'east'):batch.items.length>78&&geo!==boxGeo?
          Math.floor(e[12]/54)+','+Math.floor(e[14]/54):'single';
        if(!bins.has(k))bins.set(k,[]);
        bins.get(k).push(item);
      }
      geo.computeBoundingBox();
      for(const list of bins.values()){
      const local=geo.clone(),all=new T.Box3(),cell=new T.Box3();
      for(const transform of list)all.union(cell.copy(geo.boundingBox).applyMatrix4(transform));
      local.boundingSphere=all.getBoundingSphere(new T.Sphere());
      const o=new T.InstancedMesh(local,material,list.length);
      for(let i=0;i<list.length;i++)o.setMatrixAt(i,list[i]);
      o.instanceMatrix.needsUpdate=true;o.castShadow=batch.shadow&&geo!==leafyGeo&&geo!==sphereGeo;o.receiveShadow=true;
      o.frustumCulled=true;root.add(o);
      }
      geo.dispose();
    }
    // The canyon follows the existing walking spline. Both sides turn
    // back around their ends and meet along rounded crests.
    for(const side of [-1,1]){
      const P=[],I=[],L=96,R=64;
      for(let i=0;i<=L;i++){
        const u=i/L,t=(7.04+1.627*u)/16,pt=path.getPoint(t),dir=path.getTangent(t).normalize();
        const f=u*6.283, ramp=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.48);
        const height=(14.9+3.12*Math.cos(f*1.53+side)+2.13*Math.sin(f*3.47+side*1.26))*ramp;
        const floor=ground(pt.x,pt.z);
        const foot=3.19+1.03*Math.cos(f*1.32+side)+2.03*(1-ramp);
        for(let j=0;j<R;j++){
          const theta=j*2*Math.PI/R,v=.5-.5*Math.cos(theta),channel=Math.sin(theta);
          const fold=f*1.84+v*4.9+side*1.7+1.2*Math.sin(f*.92+side+4*v);
          const flow=.91*Math.sin(fold)+.55*Math.sin(fold*1.74+v*4)+.46*Math.sin(v*16+1.54*f-side);
          const bulge=4.95*ramp*Math.sign(channel)*Math.pow(Math.abs(channel),.61);
          const offset=foot+5.84-bulge+flow*ramp-.47*v+1.14*(1-ramp)-1.26*smooth(.55,.98,v);
          const x=pt.x-dir.z*side*offset,z=pt.z+dir.x*side*offset;
          const Y=floor-3.36+v*(height+2.43)+.67*Math.sin(f*2.89+v*2+side)*ramp;
          P.push(x,Y,z);
          if(i){const a=i*R+j,b=i*R+(j+1)%R;I.push(a-R,a,b-R,b-R,a,b);}
        }
        if(height>2.1&&i%2===0){
          for(let r=foot+.59;r<foot+9.77;r+=1.94){
            const x=pt.x-dir.z*side*r,z=pt.z+dir.x*side*r;
            if(distance(paths,x,z)>3.12)blocker.push({x,z,r:1.15,slot:true});
          }
        }
      }
      if(side>0)I.reverse();
      const wall=new T.BufferGeometry();wall.setAttribute('position',new T.Float32BufferAttribute(P,3));wall.setIndex(I);wall.computeVertexNormals();
      const o=new T.Mesh(wall,terrMat);o.name='風蝕岩廊・水蝕谷壁';o.castShadow=o.receiveShadow=true;root.add(o);
    }
    // Pockets of shadow at the foundations and cactus roots.
    const drops=[],dc=[];
    for(const {x,z,r,w,d,slot} of blocker){if(slot)continue;
      const sx=r||w,sz=r||d;
      if(sx>4||sx<.37||x-sx*1.65<=-111||x+sx*1.65>=174||z-sz*1.65<=-103||z+sz*1.65>=101)continue;
      for(let k=0;k<12;k++){
        const a=k*.523599,b=a+.523599;
        const v=(X,Z)=>{const u=(X+111)/1.5,t=(Z+103)/1.5,i=Math.floor(u),j=Math.floor(t),l=i+191*j,f=u-i,s=t-j;
          const Y=f+s<1?p.getY(l)*(1-s-f)+p.getY(l+1)*f+p.getY(l+191)*s:p.getY(l+192)*(s+f-1)+p.getY(l+1)*(1-s)+p.getY(l+191)*(1-f);
          drops.push(X,Y+.031,Z)};
        v(x,z);for(const theta of [a,b])v(x+sx*1.64*Math.sin(theta),z+sz*1.63*Math.cos(theta));
        dc.push(.49,.49,.49,1,1,1,1,1,1);
      }
    }
    const shade=new T.BufferGeometry();shade.setAttribute('position',new T.Float32BufferAttribute(drops,3));shade.setAttribute('color',new T.Float32BufferAttribute(dc,3));
    root.add(new T.Mesh(shade,new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true,blending:T.MultiplyBlending,side:T.DoubleSide,fog:false})));
    const views39=[['pass',0,78,-13,43,.12],['camp',-27,45,-33,44.4,-.069],['town',-33,13,-34,-9,.12],['post',-32,-5,-38,-14,.116],['ravine',-14,-32,2,-45,.16],['tower',22,-47,5,-25,-.071],['ford',39,23,12,12,.08]];
    landmarks.forEach((p,i)=>{const [spot,x,z,u,v,pitch]=views39[i];Object.assign(p,{marker:[p.x,p.z],spot,x,z,lookAt:[u,v],pitch})});
    landmarks.push(
      {spot:'arch',name:'赤風天門',marker:[112,0],x:110,z:20,lookAt:[112,0],pitch:.466},
      {spot:'mine',name:'夕銅礦場',marker:[141,-50],x:140.6,z:-38,lookAt:[141,-52],pitch:.177});
    landmarks.push({name:'赤砂鐵道・銅礦蒸汽車',spot:'rail',x:74,z:27,marker:[77,19],lookAt:[77,19],pitch:.09});
// Static reliefs and timber work share one indexed draw per site.
 function craft47(parent,name,x,y,z,bearing,artist){
   const P=[],C=[],I=[],N=[],V=(...a)=>new T.Vector3(...a),tau=2*Math.PI;
   function bake(geo,pos,c,rot){
     geo.rotateZ(rot[2]||0);geo.rotateX(rot[0]||0);geo.rotateY(rot[1]||0);
     const {position:p,normal:n}=geo.attributes,a=P.length/3,k=new T.Color(c).convertSRGBToLinear();
     for(let i=0;i<p.count;i++){
       let X=pos[0]+p.getX(i),Y=pos[1]+p.getY(i),Z=pos[2]+p.getZ(i);
       let f=(.91+.062*Math.sin(3.6*Y+2*X+Z)+.025*Math.cos(9*Y-Z))*(.93+.12*n.getY(i));
       P.push(X,Y,Z);N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(k.r*f,k.g*f,k.b*f);
     }
     for(let i=0;i<(geo.index?.count||p.count);i++)I.push(a+(geo.index?geo.index.getX(i):i));
     geo.dispose();
   }
   const B=(c,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>bake(new T.BoxGeometry(w,h,d),[x,y,z],c,[rx,ry,rz]),
     E=(c,x,y,z,w,h,d,rz=0,ry=0,n=12)=>bake(new T.SphereGeometry(1,n,Math.max(4,n>>1)).scale(w,h,d),[x,y,z],c,[0,ry,rz]),
     D=(c,x,y,z,r,h,top=r,n=16,rz=0)=>bake(new T.CylinderGeometry(top,r,h,n),[x,y,z],c,[0,0,rz]),
     A=(c,x,y,z,r,s,rx=0,ry=0)=>bake(new T.TorusGeometry(r,s,6,32),[x,y,z],c,[rx,ry,0]),
     L=(c,pts,r,n=6)=>bake(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(3,pts.length*2),r,n),[0,0,0],c,[]),
     rod=(c,a,b,r,t=r,n=7)=>{let p=V(...a),q=V(...b),v=q.clone().sub(p),o=new T.CylinderGeometry(t,r,v.length(),n);o.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize())));bake(o,q.lerp(p,.5).toArray(),c,[])};
   artist(B,E,D,A,L,rod,tau);
   const geo=new T.BufferGeometry();
   for(const [key,buf] of [['position',P],['normal',N],['color',C]])geo.setAttribute(key,new T.Float32BufferAttribute(buf,3));
   geo.setIndex(I);geo.computeBoundingSphere();
   const obj=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
   obj.name=name;obj.rotation.y=bearing;obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj;
 }

    const bone47=0xe8ce99,wood47=0x724132,oak47=0xa7693e,iron47=0x423032;
    fossil48.position.set(62,ground(62,-15)-.063,-15);fossil48.rotation.y=-1.57;fossil48.name='古獸化石';root.add(fossil48);
    blocker.push({rect:true,x:62,z:-15,w:2.31,d:9.33,id:'fossil'});
    craft47(root,'長角牧場',20,ground(20,43),43,1.57,(B,E,D,A,L,R,tau)=>{
      B(wood47,0,1.37,0,10,5.6,7.5);
      for(let k=-12;k<=12;k++){let x=k*.408;B(k%3?0xae4432:0x96352c,x,1.44-.13*Math.abs(x),3.79,.393,9.45-.48*Math.abs(x),.142)}
      for(let s of [-1,1]){
        B(iron47,s*2.68,5.06,0,6.36,.28,8.57,0,-s*.415);
        B(bone47,s*2.71,5.06,4.29,6.34,.234,.169,0,-s*.415);
        B(bone47,s*4.92,1.37,3.93,.22,5.59,.21);
        B(wood47,s*.99,1.22,3.92,1.97,3.68,.162);
        B(bone47,s*2,1.53,4.08,.16,3.75,.151);
        B(bone47,0,1.53,4.08,4.72,.162,.12,0,s*.65);
        B(0xffbb61,s*3.48,2.07,3.95,1.27,1.28,.15);
        for(let z of [0,1])B(wood47,s*3.48,2.07,4.063,1.43,.116,.081,0,z*1.571);
        for(let j=0;j<4;j++){
          let x=s*(3.79+j*1.91);
          B(oak47,x,.38,8,.184,2.61,.184);
          if(j<3)for(let y of [.56,1.19])B(oak47,x+.96*s,y,8,2,.143,.14);
        }
      }
      B(bone47,0,3.28,4.03,10,.177,.135);
      E(bone47,0,4.39,4.1,.44,.71,.187);
      for(let s of [-1,1])L(bone47,[[0,4.51,4.17],[1.31*s,4.57,4.17],[1.91*s,5,4.17]],.103);
      for(let j=0;j<3;j++){
        let x=5.6+.66*j,z=6.55-.46*j;
        E(0xc58938,x,.45,z,.5,.61,.47);A(wood47,x,.5,z,.474,.034,1.57);
      }
    });
    blocker.push({rect:true,x:20,z:43,w:4,d:5.1});
    {const floor=ground(3,62)-.05;
    balloon49.name='熱氣球';balloon49.position.set(3,floor,62);
    balloon49.traverse(o=>{if(o.isMesh&&o.material.name==='Ignition'){o.material.emissive.set(0xff6609);o.material.emissiveIntensity=1.6}});
    root.add(balloon49);
    craft47(root,'繫留索',3,floor,62,0,(B,E,D,A,L,R,tau)=>{
      for(let j of [-1,1])for(let k of [-1,1]){
       const x=j*2.35,z=k*2.35,y=ground(3+x,62+z)-floor;
       R(oak47,[x,y-.28,z],[x,y+.48,z],.092,.095,9);
       R(iron47,[x,y+.41,z],[x,y+.5,z],.098,.097,9);
       R(wood47,[.815*j,1.28,.815*k],[x,y+.32,z],.024,.024,6);
      }
    });}
    blocker.push({x:3,z:62,r:1.31});

    craft47(root,'乾溪大水輪',28,ground(28,18),18,1.28,(B,E,D,A,L,R,tau)=>{
      for(let s of [-1,1]){
        for(let r of [2.81,2.46])A(wood47,0,2.98,s*.68,r,.129);
        for(let k=0;k<16;k++){
          const a=k*tau/16,u=Math.cos(a),v=Math.sin(a);
          B(oak47,u*2.77,2.98+v*2.77,0,.54,.12,1.56,0,a);
          if(k%2===0)R(wood47,[0,2.98,s*.64],[u*2.64,2.98+2.64*v,s*.64],.111,.094);
        }
        for(let j of [-1,1])R(wood47,[j*1.51,-1.11,s*1.14],[0,3.17,s*1.14],.171);
      }
      R(iron47,[0,2.98,-1.45],[0,2.98,1.45],.34);
      for(let j=0;j<5;j++){B(oak47,4+.67*j,4.76+.084*j,0,.66,.19,1.06);B(wood47,4+.67*j,2.02,0,.175,5.99,.21)}
    });
    blocker.push({x:28,z:18,r:3});

    landmarks.splice(0,landmarks.length,
      {name:'彩霞繫留坪',spot:'sky',x:-3,z:75,lookAt:[3,62],pitch:.403},landmarks[1],
      {...landmarks[2],name:'風車小村・郵站'},landmarks[4],{...landmarks[5],x:20,z:-44.5,lookAt:[21,-53],pitch:.171},
      {name:'古獸化石谷',spot:'bones',x:51,z:-15,lookAt:[62,-15],pitch:.108},
      {...landmarks[6],name:'乾溪大水輪',lookAt:[28,18],pitch:.11},landmarks[9],landmarks[7],landmarks[8],
      {name:'長角牧場',spot:'ranch',x:33,z:44,lookAt:[20,43],pitch:.129});
    const junction=paths.reduce((k,v,i)=>Math.hypot(v.x-39,v.z-23)<Math.hypot(paths[k].x-39,paths[k].z-23)?i:k,0);
    const route=paths.map(v=>[v.x,v.z]);
    route.splice(junction+1,0,...eastRoad,...eastRoad.slice(0,-1).reverse(),route[junction]);
    return {spawn,lookAt:[-13,43],pitch:.12,ground,bounds,landmarks,collides,route,blocker, title:'寂寞曠野',
      palette:{sky:'#f4c494',fog:'#edba98',key:'#ffdcaf',ambient:'#ffe4d9'},
      update(time,dt,camera){
        if(camera)sky.position.copy(camera.position);
        sky.material.uniforms.clock.value=time%1800;
        wind.rotation.z=time*.61;
        flames.forEach((f,i)=>{f.scale.set(1+.18*Math.sin(time*10.8+i),.76+.30*Math.sin(time*8.2+i*1.41),1);f.position.y=fy+.46+.07*Math.sin(time*7+i);});
        light.intensity=1.05+.22*Math.cos(time*12)+.14*Math.sin(time*6.3);
      }
    };
  };
})();
