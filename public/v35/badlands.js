// 寂寞曠野 — deterministic, independent 3D region for Three.js r128.
(function(){
  'use strict';
  const zones=window.TianhouZones=window.TianhouZones||{};
  zones.badlands=function(T,scene){
    let state=682711;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
    const range=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.min(a.length-1,Math.floor(rand()*a.length))];
    const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
    const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
    const blot=(a,b=0,d=0)=>{const h=Math.sin(a*127.1+b*311.7+d*47.27)*43758.5453123;return h-Math.floor(h);};
    const root=new T.Group(); root.name='寂寞曠野｜Lonely Badlands'; scene.add(root);
    const c=s=>new T.Color(s).convertSRGBToLinear();
    scene.background=new T.Color('#f2a581'); scene.fog=new T.FogExp2('#dfaa9c',.0074);
    const sunlight=scene.getObjectByName('Preview Sun'), amb=scene.getObjectByName('Preview Ambient');
    if(sunlight){sunlight.position.set(51,33,-42);sunlight.color.set('#ffe5be');sunlight.intensity=1.33;sunlight.shadow.normalBias=.036;}
    if(amb){amb.color.set('#e6dae0');amb.groundColor.set('#aa796e');amb.intensity=1.02;}
    const bounds=[-106,106,-97,95], spawn=[0,78], lookAt=[-16,43];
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
    function distance(points,x,z){
      let best=Infinity;
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],u=b.x-a.x,v=b.z-a.z;
        const f=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v),0,1);
        const q=(x-a.x-u*f)**2+(z-a.z-v*f)**2;
        if(q<best)best=q;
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
      return 1.5+und+basin+ridge-trench;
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
          const vec3 sun=vec3(.306,.155,-.939);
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
            vec2 brush=vec2(p.x*.78,p.y*1.63);
            float warp=bnoise(brush*.49+11.);
            vec2 lower=brush+vec2(warp*.91,warp*.63);
            float f=brushed(lower)+.051*(bnoise(lower*6.9+35.)-.5);
            float opening=smoothstep(.42,.71,bnoise(brush*.41+vec2(1.8,9.1)));
            float middleBand=smoothstep(.025,.098,h)*(1.-smoothstep(.47,.72,h));
            float cloudCover=smoothstep(.49-opening*.115,.62-opening*.125,f)*middleBand;
            float lit=clamp(.43+2.95*(f-brushed(lower+vec2(.15,-.22))),0.,1.);
            vec3 cloudShadow=mix(vec3(.288,.211,.314),vec3(.567,.280,.264),pow(l,3.4));
            vec3 cloudLight=mix(vec3(.86,.585,.57),vec3(1.,.659,.40),pow(l,2.1));
            vec3 cloud=mix(cloudShadow,cloudLight,lit);
            col=mix(col,cloud,cloudCover*.93);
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
          col+=vec3((bhash(gl_FragCoord.xy*.73)-.5)*.0034);
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`
    }));sky.name='曠野暮霞與卷雲';sky.renderOrder=-30;sky.frustumCulled=false;root.add(sky);
    const blocker=[];
    const collides=(x,z)=>blocker.some(o=>o.rect?Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d:(x-o.x)**2+(z-o.z)**2<o.r**2);
    const mesaPal=['#613840','#8c5353','#af6a5d','#ce8671','#df9b80','#efb899'];
    const terrain=new T.PlaneGeometry(222,204,148,136); terrain.rotateX(-Math.PI/2); terrain.translate(0,0,-1);
    const p=terrain.getAttribute('position'), cols=new Float32Array(p.count*3);
    const sand0=c('#c97d62'), sand1=c('#e1a677'), pink=c('#c77f73'), pathC=c('#ecc58f'), pathD=c('#ddad80'), washC=c('#a47879'), shadeC=c('#9c635e');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),y=ground(x,z);p.setY(i,y);
      const n=.52+.18*Math.sin(.071*x+.14*z)+.12*Math.cos(.21*x-.059*z)+.12*Math.sin(.315*x)*Math.cos(.241*z);
      const road=distance(paths,x,z);
      const wash=distance(creekPoints,x,z);
      const f=1-smooth(1.9,4.8,road+.38*Math.sin(x*.76+z*.64));
      const rut=Math.exp(-((road-1.10)**2)/.30)*f*.32;
      const cut=Math.exp(-((road-3.55)**2)/1.2)*.15;
      const h=1-smooth(.9,4.9,wash+.42*Math.sin(z*.34));
      const hill=smooth(5,13,y);
      const col=sand0.clone().lerp(sand1,n).lerp(pink,.3*hill).lerp(shadeC,hill*.26)
        .lerp(washC,h*.68).lerp(pathC.clone().lerp(pathD,n),f*.94).lerp(shadeC,cut+rut).lerp(sand0,.10*Math.sin(x*.11+z*.09)**2);
      col.toArray(cols,i*3);
    }
    terrain.setAttribute('color',new T.BufferAttribute(cols,3));terrain.computeVertexNormals();
    const earthMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
    earthMat.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 badlandsWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbadlandsWorld = (modelMatrix * vec4(position, 1.0)).xyz;');
      s.fragmentShader='varying vec3 badlandsWorld;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 w=badlandsWorld;
        float a=sin(w.x*31.2+w.y*17.3+w.z*23.4)*sin(w.z*28.6-w.y*13.3+w.x*18.1);
        float b=sin(w.x*4.1+w.y*3.2+w.z*7.3)*sin(w.z*5.1+w.y*2.0);
        float bands=sin(w.z*.97+w.x*.53+sin(w.x*.69-w.z*.36)*1.7);
      float grit=1.-smoothstep(.99,3.8,max(fwidth(w.x*31.2+w.z*23.4),fwidth(w.z*28.6)));
      diffuseColor.rgb *= 1.0 + a*.055*grit + b*.052 + bands*.024;
      `);
    };
    const gMesh=new T.Mesh(terrain,earthMat);gMesh.receiveShadow=true;gMesh.name='連續砂岩地形';root.add(gMesh);

    const queues=new Map(), tmp=new T.Object3D();
    const boxGeo=new T.BoxGeometry(1,1,1), cylGeo=new T.CylinderGeometry(1,1,1,10), coneGeo=new T.CylinderGeometry(.47,1,1,8), sphereGeo=new T.SphereGeometry(1,10,7), leafyGeo=new T.IcosahedronGeometry(1,0);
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
    const terrMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
    // The strata use world coordinates, so different scales retain the same stone grain.
    function surface(m,kind){
      m.customProgramCacheKey=()=>kind;
      m.onBeforeCompile=s=>{
        s.vertexShader='varying vec3 bzSurface;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          vec4 bp=vec4(position,1.);
          #ifdef USE_INSTANCING
            bp=instanceMatrix*bp;
          #endif
          bzSurface=(modelMatrix*bp).xyz;`);
        s.fragmentShader='varying vec3 bzSurface;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec3 wp=bzSurface;
          vec3 p=wp*vec3(.36,.48,.39);
          float d=sin(dot(p,vec3(.9,1.1,.44)))*.52+sin(dot(p,vec3(-1.63,.48,1.17)))*.29+sin(dot(p,vec3(2.28,-1.07,1.76)))*.17;
          float organic=sin(wp.y*3.7+d*2.8+sin(wp.y*.72+d)*.68);
          float grain=sin(wp.y*19.4+d*7.9+sin(wp.x*2.7+wp.z*2.9)*.52);
          float faded=smoothstep(-.72,.74,d+.21*sin(dot(p,vec3(2.1,1.32,-1.72))));
          float aa=1.-smoothstep(.32,1.9,fwidth(wp.y*19.4));
          diffuseColor.rgb*=${kind==='stone'?'1.0+d*.090+organic*.040*faded':'1.0+d*.035+aa*grain*.024*faded'};
        `);
      };
      return m;
    }
    surface(terrMat,'stone');
    function rockGeo(shape){
      const n=17, type=shape%4, floors=[0,.055,.17,.22,.34,.44,.54,.62,.72,.79,.87,.93,.972,1].map((v,j)=>j===0||j===13?v:v+(blot(shape,j,51)-.5)*.047), rad=[
        [.76,.98,1,.96,.98,.95,.93,.91,.89,.87,.88,.84,.68,.39],
        [.68,.93,1,.94,.84,.81,.84,.73,.70,.65,.61,.55,.44,.19],
        [.76,.98,1,.89,.68,.63,.69,.71,.62,.53,.48,.40,.31,.12],
        [.79,.97,.99,.93,.86,.88,.79,.69,.66,.77,.78,.71,.51,.21]
      ][type];
      const P=[], colors=[], indices=[],outlines=Array.from({length:n},()=>range(.81,1.13));let lean=range(-.39,.38),phase=range(0,6.28);
      for(let j=0;j<floors.length;j++){
        for(let k=0;k<n;k++){
          const a=k*2*Math.PI/n;
          const swale=Math.sin(2*a+phase)*.105+Math.sin(3*a-phase*.81)*.067;
          const cut=(.038+.034*type)*Math.max(0.,Math.cos(a-phase+.45+floors[j]*.77))**4*(.4+.60*Math.sin(floors[j]*4.3)**2);
          const r=rad[j]*outlines[k]*(1+swale-cut+.034*Math.sin(shape*.81+j*.71+k*1.33));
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
    function rock(x,z,sx,h,sz,rot=range(0,6.28),block=true){
      setBox(pick(rocks),terrMat,x,ground(x,z)-Math.min(.85,h*.19),z,sx,h,sz,0,rot,0);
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
    function cactus(x,z,h,angle,bloom){
      const y=ground(x,z)-.07,r=.35+h*.072;
      setBox(ribbed,cactusMat,x,y,z,r,h,r,0,angle,0);
      for(let k=0;k<(h>2.3?2:1);k++){
        const a=angle+k*Math.PI*.87,dx=Math.cos(a),dz=Math.sin(a),base=y+h*(k?.52:.34),span=h*range(.27,.34);
        const b=.35*h;
        setBox(arm,cactusMat,x+dx*r*.27,base,z+dz*r*.27,span,b,r*2.2,0,-a,0);
        if(bloom&&k===0)flower(x+dx*(r*.27+span*.9),base+b,z+dz*(r*.27+span*.9),r*.89);
      }
      if(bloom)flower(x,y+h*.993,z,r*1.26);
      if(h>2.2)blocker.push({x,z,r:r*.88});
    }
    function weed(x,z,h,isBlue=false,at=null){
      const y=(at==null?ground(x,z):at)-.07;
      const m=isBlue?blueShrub:pick([shrub,dryLeaf,shrub]);
      for(let j=0;j<6;j++){
        const a=range(0,6.28),r=range(.16,.52)*h,dx=Math.cos(a)*r,dz=Math.sin(a)*r, H=h*range(.5,1.22);
        beam([x,y,z],[x+dx,y+H,z+dz],.07*h,.09*h,m,coneGeo,false);
        setBox(leafyGeo,m,x+dx,y+H*.81,z+dz,.11*h,.18*h,.11*h,0,a,.34,false);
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
      glass=mat('#eeb17a',{emissive:c('#d88745'),emissiveIntensity:.53,roughness:.4}), paper=mat('#f3bd83',{emissive:c('#f19648'),emissiveIntensity:.49,roughness:.75}),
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
        windowAt(w*.302,d*.5+.183,h*.67,w*.139,h*.27,'closed');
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
        for(let j=-1;j<=1;j++){B(body,j*.55-.3,.51,d*.5+1.43,.48,.41,.53,0,0,true);B(accent,j*.55-.3,.715,d*.5+1.43,.49,.043,.51,0,0,true);}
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
    const wind=new T.Group();wind.position.set(millX,my+mh+.18,millZ+1.18);root.add(wind);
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
            beam([x,y-.023,z],[x+dx,y+h*(.64+(i%3)*.12),z+dz],h*.06,h*.05,i===0?dryLeaf:shrub,coneGeo,false);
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
        rock(px,pz,range(.22,.32),range(.13,.28),range(.24,.31),range(-.32,.32),false);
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
    for(let i=-6;i<=6;i++)setBox(boxGeo,i%2?oak:grain,ox+i*.317,oy+.015,oz,.309,.099,3.3);
    for(const sx of [-1,1])for(const sz of [-1,1])setBox(boxGeo,beamWood,ox+sx*1.89,oy-.40,oz+sz*1.48,.19,1.10,.19);
    for(let i=0;i<3;i++)setBox(boxGeo,paleWood,ox,oy-.095-i*.076,oz+1.68+i*.17,2.3,.12,.253);
    for(let i=0;i<11;i++)rock(39+i*.50-2.7,23+Math.sin(i)*.30,.26,.12,.19,0,false);
    for(let i=0;i<22;i++){const x=range(-64,57),z=range(-23,42);if(distance(creekPoints,x,z)>4.4)continue;weed(x,z,range(.35,.75),true);}
    // Matte and shared-material instancing avoids hundreds of independent draw calls.
    for(const [geo,mats] of queues)for(const [material,batch] of mats){
      const o=new T.InstancedMesh(geo,material,batch.items.length);
      for(let i=0;i<batch.items.length;i++)o.setMatrixAt(i,batch.items[i]);
      o.instanceMatrix.needsUpdate=true;o.castShadow=batch.shadow;o.receiveShadow=true;
      // r128 does not build a reliable aggregate bound for arbitrary instance positions.
      o.frustumCulled=false;root.add(o);
    }
    return {spawn,lookAt,ground,bounds,landmarks,collides, title:'寂寞曠野',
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
