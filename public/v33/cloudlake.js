/* 雲湖 — continuous lakeside terrain, authored landmarks and animated water. */
(function(){
  const Z=window.TianhouZones=window.TianhouZones||{};
  Z.cloudlake=function(T,scene){
    const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const mix=(a,b,t)=>a+(b-a)*t,clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
    const smooth=(a,b,t)=>{ const f=clamp((t-a)/(b-a)); return f*f*(3-2*f);};
    let rs=0x31af935; const random=()=>((rs=(Math.imul(1664525,rs)+1013904223)>>>0)/4294967296);
    const rnd=(a,b)=>mix(a,b,random());
    const root=new T.Group(); root.name='雲湖';scene.add(root);
    scene.background=new T.Color(0xc5d9dc);scene.fog=new T.FogExp2(0xbacdd2,0.0052);
    const cx=-4,cz=-13, rx=44,rz=52,waterY=.48;
    const sunDir=V(-.53,.24,-.81).normalize();
    const previewSun=scene.getObjectByName('Preview Sun'),previewAmbient=scene.getObjectByName('Preview Ambient');
    if(previewSun){previewSun.color.set(0xffdfb4);previewSun.position.set(-65,48,-94);previewSun.intensity=1.14;}
    if(previewAmbient){previewAmbient.color.set(0xd4e9ff);previewAmbient.groundColor.set(0x798a73);previewAmbient.intensity=.88;}
    const rim=new T.DirectionalLight(0xb5d2ee,.32);rim.position.set(36,28,50);root.add(rim);
    // The same directional sky is visible in the rendered lake reflection.
    const skyTime={value:0};
    const skym=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun:{value:sunDir},time:skyTime},
      vertexShader:`varying vec3 dir; void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 dir;uniform vec3 sun;uniform float time;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){
        vec3 d=normalize(dir);float altitude=clamp(d.y,0.,1.),s=max(0.,dot(d,sun));
        float east=pow(max(0.,dot(normalize(d.xz+.00001),normalize(sun.xz))),3.4);
        vec3 zenith=vec3(.14,.34,.59),lakeHaze=vec3(.56,.70,.78);
        vec3 c=mix(lakeHaze,zenith,smoothstep(.025,.71,altitude));
        float dawn=east*(1.-smoothstep(.045,.40,altitude));
        c=mix(c,vec3(.91,.67,.58),dawn*.62);
        c+=vec3(.21,.134,.068)*pow(s,23.)*(1.-smoothstep(.2,.57,altitude));
        vec2 high=d.xz/(.51+altitude)*4.74+vec2(time*.008,-time*.003);
        vec2 highQ=vec2(high.x+high.y*.72,high.y-high.x*.30);
        highQ.y+=.41*no(highQ*.76);
        float fine=.66*no(highQ*vec2(.83,2.6))+.24*no(highQ*vec2(1.7,5.2)+9.)+.1*no(highQ*6.7+5.);
        float wisps=smoothstep(.52,.76,fine)*smoothstep(.20,.49,altitude)*(1.-smoothstep(.58,.92,altitude));
        c=mix(c,mix(vec3(.50,.65,.80),vec3(.92,.76,.69),dawn*.88),wisps*.58);
        vec2 mid=d.xz/(.17+altitude)*2.47+vec2(-time*.006,time*.002);
        vec2 q=mid+vec2(no(mid*1.13+8.),no(mid*.79-3.))*.48;
        float cl=.57*no(q)+.29*no(q*2.47+9.)+.14*no(q*5.1-3.);
        float edge=smoothstep(.52,.65,cl),under=smoothstep(.53,.74,cl);
        float altitudeMask=smoothstep(.012,.15,altitude)*(1.-smoothstep(.38,.64,altitude));
        vec3 cloudShadow=mix(vec3(.41,.53,.68),vec3(.68,.55,.63),east*.79);
        vec3 cloudLit=mix(vec3(.69,.79,.89),vec3(1.,.82,.68),east*.95);
        c=mix(c,mix(cloudShadow,cloudLit,under),edge*altitudeMask*.83);
        c+=vec3(.99,.62,.32)*(pow(s,189.)*.13+smoothstep(.99885,.99936,s)*.68);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`});
    const sky=new T.Mesh(new T.SphereGeometry(212,26,14),skym);
    sky.name='雲湖晨曦・高空卷雲與低層朝雲';sky.frustumCulled=false;sky.renderOrder=-8;root.add(sky);
    const anchors=[
      [-17,81,6.4],[-24,72,6.25],[-25,60,4.8],[-22,51,3.1],[-14,46,1.9],[-3,45,1.55],[9,44,1.65],[21,41,1.7],[34,36,1.95],[43,28,2.35],[48,18,3.05],[50,5,4.1],[48,-7,5.3],[47,-19,6.2],[50,-30,8.1],[55,-39,10.45],[59,-48,13.25],[61,-58,14.12],[59,-66,14.85]
    ];
    function lakeR(x,z){
      let u=(x-cx)/rx,v=(z-cz)/rz,a=Math.atan2(v,u);
      return Math.hypot(u,v)/(1+0.047*Math.sin(3*a+.52)+.023*Math.sin(7*a-.6));
    }
    function pathInfo(x,z){
      let d2=Infinity,height=0;
      for(let n=1;n<anchors.length;n++){
        let a=anchors[n-1],b=anchors[n],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v));
        let d=(a[0]+t*u-x)**2+(a[1]+t*v-z)**2;if(d<d2){d2=d;height=mix(a[2],b[2],t);}
      }
      return [Math.sqrt(d2),height];
    }
    function field(x,z,salt=71){
      const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz,fx=u*u*(3-2*u),fz=v*v*(3-2*v);
      function n(i,j){let k=Math.imul(i+salt,374761393)^Math.imul(j-salt,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295;}
      return mix(mix(n(ix,iz),n(ix+1,iz),fx),mix(n(ix,iz+1),n(ix+1,iz+1),fx),fz);
    }
    const peaks=[
      [-88,-68,50,39,33],[-59,-96,62,32,31],[-12,-106,63,37,34],[33,-106,70,33,29],[76,-95,58,36,34],[110,-65,52,30,43],[107,7,42,34,55],
      [-101,-17,54,34,43],[-99,47,41,35,45],[85,67,34,31,38],[-49,79,16,20,27],[15,86,12,23,18],[80,-42,24,26,26]
    ];
    function h(x,z){
      let r=lakeR(x,z), a=Math.atan2(z-cz,x-cx);
      let y=mix(-9,0.2,smooth(.3,1,r))+8.1*smooth(1.01,1.58,r)+1.45*Math.sin(x*.103+z*.038)*Math.sin(z*.103-x*.026)*smooth(1.02,1.25,r);
      let envelope=smooth(1.03,1.42,r);
      let high=0;
      for(const [px,pz,py,w,d] of peaks){let q=((x-px)/w)**2+((z-pz)/d)**2;high=Math.max(high,py*Math.exp(-q*1.12));}
      // Broken weathered ridges, not parallel sine cuts along every summit.
      const heightBand=smooth(17,39,high),warp=field(x*.026,z*.031,87),
        wall=field(x*.103+z*.017+warp*1.8,z*.05-x*.027,63),
        spur=field(z*.168+warp*.85,x*.119-z*.035,17),
        flank=field(x*.065,z*.058,41);
      y+=envelope*(high+heightBand*((wall-.44)*8.3+(spur-.52)*3.6)+(flank-.45)*2.1);
      let island=Math.exp(-((x+12)**2/70+(z+24)**2/118)); y+=island*10.7;
      const [dp,hp]=pathInfo(x,z);y=mix(hp,y,smooth(2.5,10.4,dp));
      const ps=Math.hypot((x-59)*.8,z+66); y=mix(14.85,y,smooth(6.7,12,ps));
      return y;
    }
    function mesh(g,m,x=0,y=0,z=0,parent=root){
      let o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o;
    }
    const mat=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.85,...opt});
    const elm=mat(0x986447),dark=mat(0x604839),trim=mat(0xcd9865),pathWood=[elm,mat(0xa77756),mat(0x905f46),mat(0xad805d)];
    const rainwood=mat(0x7b715e);
    // Long grain follows dock boards; distant material stays quiet at phone resolution.
    for(const wood of [elm,dark,trim,rainwood,...pathWood]){
      wood.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 timber;').replace('#include <begin_vertex>','#include <begin_vertex>\ntimber=(modelMatrix*vec4(position,1.)).xyz;');
        shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 timber;').replace('#include <color_fragment>',`#include <color_fragment>
          vec3 P=timber;
          float bend=sin(P.x*1.53+P.y*.73)*.64+sin(P.x*2.91+P.z*1.33)*.25;
          vec2 logP=vec2(P.x*.62, P.z*7.7+bend), q=floor(logP);
          float fleck=fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)-.5;
          float d=(sin(logP.y*8.+bend*3.)*.26+fleck*.36)*smoothstep(.07,.66,fract(logP.x+bend*.12));
          float v=sin(P.y*47.+bend*2.1)*.44;
          float aa=1.-smoothstep(.022,.092,max(length(dFdx(P)),length(dFdy(P))));
          float grain=mix(v,d,smoothstep(.2,.55,abs(normalize(cross(dFdx(P),dFdy(P))).y)));
          diffuseColor.rgb*=1.+grain*.142*aa+.040*fleck;
        `);
      };
    }
    const straw=mat(0x76918b),roofVerdigris=mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),roofCol=[straw,roofVerdigris],trailStone=mat(0x879d9a),paper=mat(0xffd18a,{emissive:0xffaf57,emissiveIntensity:.64});
    const box=(w,y,d,m,x,h0,z,parent)=>mesh(new T.BoxGeometry(w,y,d),m,x,h0,z,parent);
    function beam(a,b,r,m,parent=root,facets=8){
      const P=V(...a),Q=V(...b),delta=Q.clone().sub(P);const o=mesh(new T.CylinderGeometry(r,r,delta.length(),facets),m,...P.add(Q).multiplyScalar(.5).toArray(),parent);
      o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o;
    }
    const g=new T.PlaneGeometry(259,252,143,143);g.rotateX(-Math.PI/2);g.translate(0,0,-12);
    let pp=g.attributes.position,c=new Float32Array(pp.count*3);
    const grassA=new T.Color(0x58785b),grassB=new T.Color(0x9cae74),stoneA=new T.Color(0xb7beb4),stoneB=new T.Color(0x7d9698),beach=new T.Color(0xc8c29d),wet=new T.Color(0x819b8e),trail=new T.Color(0xcbb18d),alpine=new T.Color(0xd4e1dc),deep=new T.Color(0x355f65);
    for(let i=0;i<pp.count;i++){
      const x=pp.getX(i),z=pp.getZ(i),y=h(x,z), r=lakeR(x,z), pd=pathInfo(x,z)[0];
      const sx=(h(x+.9,z)-h(x-.9,z))/1.8,sz=(h(x,z+.9)-h(x,z-.9))/1.8,
      slope=Math.hypot(sx,sz),noise=.65*field(x*.12,z*.105,53)+.35*field(x*.34+z*.083,z*.29,82);
      const a=grassA.clone().lerp(grassB,clamp(noise)), stone=stoneA.clone().lerp(stoneB,smooth(-.2,1.1,noise+slope*.23));
      a.lerp(stone,Math.max(.9*smooth(.62,1.15,slope),smooth(21,63,y)*.88));
      a.lerp(beach,Math.max(1-smooth(1.04,1.13,r),1-smooth(.78,1.73,y)));
      a.lerp(wet,1-smooth(-1.1,.40,y));a.lerp(deep,.73*(1.-smooth(-6,-.6,y)));
      const snow=smooth(43,59,y+(noise-.5)*12)*(1.-.6*smooth(.8,1.68,slope));
      a.lerp(alpine,snow*.82);
      a.lerp(trail,(1-smooth(1.4,2.8,pd))*(.8+.12*noise));
      a.multiplyScalar(.94+.105*noise);pp.setY(i,y);a.toArray(c,i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
    const earth=mat(0xffffff,{vertexColors:true});
    earth.onBeforeCompile=function(sh){
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cloudLand;').replace('#include <begin_vertex>','#include <begin_vertex>\ncloudLand=position;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 cloudLand;\nfloat cloudGrit(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}').replace('#include <color_fragment>',`#include <color_fragment>
        vec3 cell=floor(cloudLand*12.0),unit=fwidth(cloudLand);
        float grain=(cloudGrit(cell)-.5)*(1.-smoothstep(.05,.12,length(unit)));
        float fleck=cloudGrit(floor(cloudLand*4.3))-.5;
        float seamID=floor(cloudLand.y*.72+.83*cloudGrit(floor(cloudLand*.17)));
        float stratum=(cloudGrit(vec3(floor(cloudLand.x*.20),seamID,floor(cloudLand.z*.19)))-.5)*2.;
        float micro=1.-smoothstep(.021,.11,length(unit));
        vec3 terrainN=normalize(cross(dFdx(cloudLand),dFdy(cloudLand)));
        float rock=smoothstep(.24,.91,1.-abs(terrainN.y))*smoothstep(13.,37.,cloudLand.y);
        diffuseColor.rgb*=1.+.107*grain+.068*stratum*rock+.054*fleck*micro;
      `);
    };
    mesh(g,earth).name='無縫山湖地形';

    const waterG=new T.PlaneGeometry(110,122,1,1);waterG.rotateX(-Math.PI/2);
    const mirrorRT=new T.WebGLRenderTarget(384,224,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,stencilBuffer:false});
    const mirrorCamera=new T.PerspectiveCamera(),mirrorProjection=new T.Matrix4();
    const mirrorUV=new T.Matrix4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
    const waterPlane=new T.Plane(),clip=new T.Vector4(),qClip=new T.Vector4();
    const waterUniforms={time:{value:0},mirror:{value:mirrorRT.texture},mirrorMatrix:{value:mirrorProjection},ready:{value:0},sun:{value:sunDir}};
    const waterM=new T.ShaderMaterial({uniforms:waterUniforms,transparent:true,depthWrite:false,
      vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
      fragmentShader:`varying vec3 wp; uniform float time,ready;uniform vec3 sun;uniform sampler2D mirror;uniform mat4 mirrorMatrix;
      void main(){
        vec2 p=(wp.xz-vec2(-4.,-13.))/vec2(44.,52.);
        float a=atan(p.y,p.x),rad=length(p)/(1.+.047*sin(3.*a+.52)+.023*sin(7.*a-.6));
        if(rad>1.046)discard;
        vec2 w=wp.xz;
        float shift=sin(w.x*.103-w.y*.133)*.63+sin(w.y*.174+w.x*.221)*.47;
        float r1=sin(w.y*1.62+w.x*.4+shift*1.77+time*.68),r2=sin(w.y*.76-w.x*1.72+shift-.53*time),r3=sin(w.x*.45+w.y*.93-shift+time*.39);
        float lee=smoothstep(-.94,.65,sin(w.x*.079+w.y*.112)+.38*sin(w.x*.223-w.y*.041));
        vec3 v=normalize(cameraPosition-wp);
        vec3 ripple=normalize(vec3((.025*r2+.011*r1)*lee,1.,(.036*r1+.02*r3)*lee));
        float facing=clamp(dot(v,ripple),0.,1.);
        float fr=.055+.49*pow(1.-facing,3.7);
        float shoal=smoothstep(.78,1.022,rad);
        float island=1.-smoothstep(.76,1.23,length((w-vec2(-12.,-24.))/vec2(7.9,10.3)));
        shoal=max(shoal,island);
        vec3 base=mix(vec3(.045,.253,.340),vec3(.29,.538,.412),shoal);
        vec4 m=mirrorMatrix*vec4(wp,1.);
        vec2 uv=m.xy/max(m.w,.001)+vec2(ripple.x*.081,ripple.z*.142);
        float ok=step(.005,uv.x)*step(.005,uv.y)*step(uv.x,.995)*step(uv.y,.995)*step(.001,m.w);
        vec3 reflectColor=mix(vec3(.47,.68,.76),texture2D(mirror,clamp(uv,.002,.998)).rgb,ready*ok);
        vec3 c=mix(base,reflectColor,fr);
        vec3 H=normalize(v+sun);float glint=pow(max(0.,dot(H,ripple)),110.)*.29+pow(max(0.,dot(H,ripple)),30.)*.039;
        c+=glint*vec3(1.,.73,.45);
        float band=sin(rad*388.-time*.96+shift*2.44)*lee;
        float foam=smoothstep(.980,1.010,rad)*(1.-smoothstep(1.011,1.033,rad))*smoothstep(.37,.88,band);
        float caustic=pow(max(0.,sin(w.x*4.2+2.*r2)*sin(w.y*3.7+r3)),4.)*shoal*.039;
        c+=caustic*vec3(.71,1.,.83)+foam*.070;
        float dist=length(cameraPosition-wp),fog=1.-exp(-.000025*dist*dist);
        c=mix(c,vec3(.43,.59,.66),fog*.60);
        gl_FragColor=vec4(c,mix(.95,.35,shoal)*(.87+.13*fr)+min(.23,fr*.54+foam*.16));
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
    });
    const water=mesh(waterG,waterM,cx,waterY,cz);water.name='雲影湖面・即時倒影';water.renderOrder=2;
    const wDispose=waterM.dispose.bind(waterM);waterM.dispose=()=>{mirrorRT.dispose();wDispose();};
    let reflectFrame=0;
    function reflectLake(cam,renderer){
      if(!renderer?.setRenderTarget||!cam?.isPerspectiveCamera||cam.position.y<=waterY+.05)return;
      if((reflectFrame++)%4!==0)return;
      cam.updateMatrixWorld();
      const pos=cam.getWorldPosition(V()),look=cam.getWorldDirection(V()),up=V(0,1,0).transformDirection(cam.matrixWorld);
      mirrorCamera.position.set(pos.x,2*waterY-pos.y,pos.z);
      mirrorCamera.up.set(up.x,-up.y,up.z);look.y*=-1;
      mirrorCamera.lookAt(mirrorCamera.position.clone().add(look));
      mirrorCamera.near=cam.near;mirrorCamera.far=cam.far;
      mirrorCamera.updateMatrixWorld();mirrorCamera.projectionMatrix.copy(cam.projectionMatrix);
      mirrorProjection.copy(mirrorUV).multiply(mirrorCamera.projectionMatrix).multiply(mirrorCamera.matrixWorldInverse);
      waterPlane.setFromNormalAndCoplanarPoint(V(0,1,0),V(0,waterY,0)).applyMatrix4(mirrorCamera.matrixWorldInverse);
      clip.set(waterPlane.normal.x,waterPlane.normal.y,waterPlane.normal.z,waterPlane.constant);
      const e=mirrorCamera.projectionMatrix.elements;
      qClip.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
      const dot=clip.dot(qClip);if(Math.abs(dot)<1e-6)return;
      clip.multiplyScalar(2/dot);e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.002;e[14]=clip.w;
      mirrorCamera.projectionMatrixInverse.copy(mirrorCamera.projectionMatrix).invert();
      const saved=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate;
      water.visible=false;renderer.shadowMap.needsUpdate=false;
      try{renderer.setRenderTarget(mirrorRT);renderer.clear();renderer.render(scene,mirrorCamera);waterUniforms.ready.value=1;}
      finally{water.visible=true;renderer.setRenderTarget(saved);renderer.shadowMap.needsUpdate=shadow;}
    }

    const bark=mat(0x63554b);
    // Four genuinely different conifer profiles per distance band. Geometry is
    // instanced by silhouette; scale/colour alone no longer make the grove.
    function firCrown(kind,near){
      const shapes=[
        [[.21,.24,.188,-.026,.006],[.38,.217,.211,.014,.016],[.56,.148,.238,.029,-.015],[.73,.106,.267,.023,-.026]],
        [[.31,.255,.239,-.054,.014],[.51,.183,.25,.046,-.019],[.70,.13,.273,.061,-.015]],
        [[.17,.295,.228,.005,-.013],[.37,.218,.217,-.041,.008],[.55,.161,.228,-.025,.025],[.72,.113,.258,.015,.013],[.85,.069,.163,.027,-.028]],
        [[.36,.196,.208,.038,-.022],[.53,.154,.239,.069,-.045],[.69,.119,.246,.02,.027],[.80,.071,.219,-.012,.036]]
      ];
      const P=[],C=[],I=[],res=near?9:6;
      for(const [idx,v] of shapes[kind].entries()){
        const [h,w,hh,ox,oz]=v,base=P.length/3;
        const shades=[0x496a55,0x729079,0x4e765e,0x8a9c72],c=new T.Color(shades[kind]);
        const rings=near?[[.24,0],[1,.09],[.79,.27],[.45,.60],[.025,1]]:[[.24,0],[1,.11],[.52,.55],[.025,1]];
        for(let j=0;j<rings.length;j++){const [rad,y]=rings[j];
          for(let i=0;i<res;i++){
            const a=i*6.2831853/res, sk=(field(i*.65+idx*1.07,kind*.8,101)*.35+.85)*rad*w;
            const b=(i+j)%3,cl=c.clone().multiplyScalar(.81+y*.18+(field(i*.49+j,idx+kind*.77,77)-.5)*.29);
            P.push(ox+Math.cos(a)*sk,y*hh+h+((j===1&&near)?(b-1)*.021:0),oz+Math.sin(a)*sk*(.83+.12*kind));C.push(cl.r,cl.g,cl.b);
            if(j){const n0=base+(j-1)*res+i,n1=base+(j-1)*res+(i+1)%res,t0=base+j*res+i,t1=base+j*res+(i+1)%res;I.push(n0,t0,n1,n1,t0,t1);}
          }
        }
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;
    }
    const firShapes=[0,1].map(n=>[0,1,2,3].map(k=>firCrown(k,!!n)));
    const firMaterial=mat(0xffffff,{vertexColors:true,roughness:.87});
    const trunkG=new T.CylinderGeometry(.09,.22,1,8);
    const stand=[], rocks=[], reeds=[], violet=[];
    for(let i=0;i<1300&&stand.length<227;i++){
      let x=rnd(-118,113),z=rnd(-112,85),r=lakeR(x,z),y=h(x,z);
      if(r<1.105||y>40||pathInfo(x,z)[0]<4.1||Math.hypot((x-59)*.8,z+66)<12)continue;
      if(field(x*.055,z*.08,29)<.40&&r<1.54)continue;
      stand.push([x,y,z,rnd(4,10.0)*(1-smooth(31,56,y)*.42),rnd(.76,1.25),rnd(0,6.28)]);
    }
    [[-33,75,10],[-7,80,12],[-32,64,11],[-11,63,8],[-33,55,8],[2,57,7],[36,46,6],[59,33,8],
     [54,18,10],[55,-16,10],[65,-34,11],[67,-62,9],[-19,-25,5],[-11,-27,5.2]].forEach(([x,z,s])=>stand.push([x,h(x,z),z,s,1,rnd(0,6.28)]));
    // A leaning old pine with exposed roots, asymmetric boughs and separated,
    // combed needle pads. All bark parts share one mesh with trunk ridges.
    function elderPine(x,z,k,heading,reedsPine=false){
      const pine=new T.Group();pine.name=reedsPine?'折梢風松':'霧汀老松';pine.position.set(x,h(x,z)-.11,z);pine.rotation.y=heading;pine.scale.setScalar(k);root.add(pine);
      const barkP=[],barkC=[],barkI=[], barkTex=mat(0xffffff,{vertexColors:true,roughness:.91});
      const needleP=[],needleC=[],needleI=[];
      const stem=reedsPine?[[0,-.24,0],[.13,1.28,-.03],[.21,2.53,-.05],[-.18,3.65,.27],[-.72,4.68,.73],[-1.11,5.85,1.23],[-1.83,6.57,1.66],[-2.48,6.65,1.88]]:[[-.05,-.31,.02],[-.19,.84,.04],[-.50,2.04,.22],[-.35,3.13,.38],[.29,4.14,.29],[1.14,5.15,.05],[2.17,5.92,-.19],[3.11,6.54,-.28],[3.43,6.92,-.35]];
      const scar=new T.Color(0x6e543e), litBark=new T.Color(0x957960),shBark=new T.Color(0x4f4737),mossB=new T.Color(0x71805a);
      const darkNeedle=new T.Color(0x334d3c),pineG=new T.Color(0x52704d),pineL=new T.Color(0x9cad70);
      function tube(points,r0,r1,N,nSides,branchSeed,rootLeg=false){
        const curve=new T.CatmullRomCurve3(points.map(v=>V(...v))),frame=curve.computeFrenetFrames(N,false),start=barkP.length/3;
        for(let j=0;j<=N;j++){const u=j/N,pos=curve.getPointAt(u),A=frame.normals[j],B=frame.binormals[j];
          for(let i=0;i<nSides;i++){const a=i/nSides*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);
            const fluting=.061*Math.sin(i*3.+branchSeed+j*.23)+.087*Math.cos(a*3+j*.31+branchSeed);
            let r=mix(r1,r0,(1-u)**1.18)*(1+fluting);if(!rootLeg&&r0>.6)r*=1+.28*(1.-smooth(0,.16,u));
            const p=pos.clone().addScaledVector(A,c*r).addScaledVector(B,sn*r);
            barkP.push(p.x,p.y,p.z);
            const co=scar.clone().lerp(i%3?litBark:shBark,.18+.52*field(i*.84,j*.16+branchSeed,57)).lerp(mossB,.50*(1.-smooth(.15,1.53,p.y))*(.46+.54*sn*sn));barkC.push(co.r,co.g,co.b);
            if(j){const n=start+j*nSides+i,k0=start+(j-1)*nSides+i,n1=start+j*nSides+(i+1)%nSides,k1=start+(j-1)*nSides+(i+1)%nSides;barkI.push(k0,k1,n,n,k1,n1);}
          }
        }
      }
      function pad(x,y,z,w,d,hh,phase){
        const P=needleP,C=needleC,I=needleI,start=P.length/3;
        const rings=10;const cols=14;
        for(let j=0;j<=rings;j++){
          let u=j/rings,rr=Math.sin(u*Math.PI)**.74;
          for(let i=0;i<cols;i++){
            let a=(i/cols)*Math.PI*2,side=1.+.12*Math.sin(a*4.+phase)+.08*Math.cos(a*7.-phase*1.3);
            const tx=rr*Math.cos(a),tz=rr*Math.sin(a),wave=.14*Math.sin(a*4.+phase)*rr+.19*Math.sin(a*2.-phase)*rr;
            P.push(x+tx*w*side,y+(u-.46)*hh+(wave*hh)+tx*.13,z+tz*d*side);
            const co=darkNeedle.clone().lerp(pineG,smooth(.02,.61,u)*.89).lerp(pineL,.44*smooth(.41,.98,u)*(.62+.38*Math.sin(i*1.57+j)));
            C.push(co.r,co.g,co.b);
            if(j){let n=start+j*cols+i,k0=start+(j-1)*cols+i,n1=start+j*cols+(i+1)%cols,k1=start+(j-1)*cols+(i+1)%cols;I.push(k0,n,k1,k1,n,n1);}
          }
        }
        // Sparse needle fans break the smooth pad silhouettes and catch rim light.
        // Three intersecting thin triangles per needle tuft, shared in the canopy batch.
        for(let j=0;j<48;j++){
          const a=j*2.399+phase,r=Math.sqrt((j+.8)/48),c=Math.cos(a),sn=Math.sin(a);
          const px=x+c*r*w*(.90+.10*Math.sin(a*4.+phase));
          const pz=z+sn*r*d*(.91+.08*Math.cos(a*4.2+phase));
          const py=y+hh*(.20+.27*Math.sqrt(Math.max(0,1-r*r)))+c*r*.10;
          const K=.063+.037*(j%5)*.25,Len=.12+.12*(.5+.5*Math.sin(j*4.6+phase));
          const A=pineG.clone().lerp(pineL,.28+.29*(.5+.5*Math.cos(a+phase)));
          for(let n=0;n<3;n++){
            const u=a+(n-1)*.50,ux=Math.cos(u),uz=Math.sin(u),idx=P.length/3;
            P.push(px-.47*K*uz,py-.084,pz+.47*K*ux,px+.47*K*uz,py-.084,pz-.47*K*ux,px+Len*ux,py+(1.-n*.12)*Len,pz+Len*uz);
            C.push(pineG.r,pineG.g,pineG.b,pineG.r,pineG.g,pineG.b,A.r,A.g,A.b);I.push(idx,idx+1,idx+2);
          }
        }
      }
      tube(stem,.65,.05,29,15,2);
      for(let j=0;j<7;j++){
        const a=j*2.399+.17,d=rnd(1.3,2.52),xx=Math.cos(a)*d,zz=Math.sin(a)*d;
        tube([[0,.52,0],[xx*.18,.30,zz*.23],[xx*.48,.15+Math.sin(j)*.10,zz*.45],[xx,.02,zz]],.29,.024,7,8,j,true);
      }
      const limbs=reedsPine?[
        [[.18,1.82,-.07],[.97,2.34,-.31],[1.92,2.82,-.68],[3.6,2.99,-.67]],
        [[.04,3.02,.11],[.16,3.61,.96],[.35,3.82,1.94],[-.37,4.00,2.79]],
        [[-.27,3.84,.33],[-1.49,4.20,.30],[-2.45,4.26,-.07],[-4.1,4.45,-.46]],
        [[-.73,4.71,.75],[-.26,5.34,1.04],[.85,5.42,.53],[2.25,5.50,-.21]],
        [[-1.15,5.95,1.28],[-1.66,6.27,1.28],[-2.81,6.31,1.20],[-3.69,6.1,.89]]
      ]:[
        [[-.43,2.79,.24],[-1.44,3.27,.37],[-2.65,3.82,.12],[-4.64,4.33,-.26]],
        [[-.12,3.71,.31],[.29,4.16,1.10],[1.1,4.60,2.17],[2.28,5.,3.03]],
        [[.44,4.40,.15],[-.11,5.01,-.60],[-.86,5.39,-2.09],[-1.74,5.66,-2.85]],
        [[.92,4.86,.15],[2.02,5.02,.34],[3.11,5.27,.57],[4.18,5.50,.30]],
        [[1.71,5.61,-.1],[2.36,6.03,-.83],[3.22,6.15,-1.65],[4.71,6.57,-2.12]],
        [[2.41,6.12,-.21],[2.33,6.52,-.37],[1.71,6.84,-.26],[.94,7.03,-.23]],
        [[2.83,6.45,-.27],[3.29,6.76,.23],[3.89,7.01,.73],[4.81,7.22,1.30]]
      ];
      for(let i=0;i<limbs.length;i++){
        const L=limbs[i],end=L[3];tube(L,.26-i*.016,.041,16,9,3+i);
        for(let j=0;j<4;j++){
          const anc=L[j<2?2:3],sign=j%2?1:-1;
          const x2=anc[0]+rnd(.16,.57)*(anc[0]>0?1:-1),y2=anc[1]+rnd(.19,.34),z2=anc[2]+sign*rnd(.34,1.04);
          const xx=x2+rnd(.26,.63)*(anc[0]>0?1:-1),yy=y2+rnd(.07,.19),zz=z2+sign*rnd(.15,.39);
          tube([anc,[x2,y2,z2],[xx,yy,zz]],.079,.016,7,6,j+4*i);
          pad(xx,yy+.23,zz,rnd(.54,.95),rnd(.34,.73),rnd(.38,.68),i*.83+j);
          if(j<2)pad(x2-.1,y2+.35,z2-.16,rnd(.48,.71),rnd(.32,.63),.44,i+j*.23);
        }
        pad(end[0]-.10,end[1]+.38,end[2],1.16,.87,.75,i*.89);
      }
      if(reedsPine){pad(-2.51,6.80,1.71,.76,.81,.54,2.4);}else{pad(3.44,7.22,-.34,1.29,1.0,.89,.6);pad(2.89,7.16,-.69,.86,.64,.61,1.9);}
      function make(P,C,I,material,name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const o=mesh(g,material,0,0,0,pine);o.name=name;o.castShadow=true;}
      make(barkP,barkC,barkI,barkTex,'盤根與分岔松枝');make(needleP,needleC,needleI,mat(0xffffff,{vertexColors:true,roughness:.84,side:T.DoubleSide}),'分層松針');
    }
    elderPine(-10.2,43.6,1.10,.19);
    elderPine(35.1,41.8,.77,1.38,true);
    const M=new T.Matrix4(),quat=new T.Quaternion(),E=new T.Euler(); const set=(o,i,x,y,z,sx,sy,sz,rot=0,tilt=0)=>{
      quat.setFromEuler(E.set(tilt,rot,tilt*.49));M.compose(V(x,y,z),quat,V(sx,sy,sz));o.setMatrixAt(i,M);};
    const groups=new Map();
    for(const v of stand){
      const [x,y,z]=v,near=pathInfo(x,z)[0]<20&&y<30;
      const k=[Math.floor(x/46),Math.floor(z/46),near].join('_');
      if(!groups.has(k))groups.set(k,{near,trees:[]});groups.get(k).trees.push(v);
    }
    for(const {near,trees} of groups.values()){
      const tr=new T.InstancedMesh(trunkG,bark,trees.length);root.add(tr);
      const byShape=[[],[],[],[]];trees.forEach((v,i)=>{
        const [x,y,z,s,w,r]=v,j=Math.min(3,Math.floor(field(x*.186,z*.174,26)*4));
        set(tr,i,x,y+s*.25,z,s*(.42+j*.04),s*.56,s*.46,r,(j-1.2)*.055);
        byShape[j].push(v);
      });
      const leaves=byShape.map((list,j)=>{
        if(!list.length)return null;
        const o=new T.InstancedMesh(firShapes[+near][j],firMaterial,list.length);
        o.name=['長梢杉','橫展冷杉','谷中短杉','斜脊密杉'][j];root.add(o);
        list.forEach(([x,y,z,s,w,r],i)=>set(o,i,x,y+s*(j===1?.037:.009),z,w*s*(.94+.09*Math.sin(r)),s,w*s*(.90+.12*Math.cos(r)),r,(j-1.25)*.076));
        return o;
      }).filter(Boolean);
      for(const o of [tr,...leaves]){
        // Three r128 does not calculate per-instance mesh bounds. Give each batch
        // its own conservative cell bound for culling without hiding valid trees.
        const original=o.geometry.clone();original.computeBoundingBox();
        const bounds=new T.Box3(),one=new T.Box3(),m4=new T.Matrix4();
        for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);one.copy(original.boundingBox).applyMatrix4(m4);bounds.union(one);}
        original.boundingSphere=bounds.getBoundingSphere(new T.Sphere());o.geometry=original;
      }
    }
    for(let i=0;i<260;i++){
      const a=rnd(0,6.283),r=rnd(1.005,1.12),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),y=h(x,z);
      if(y>.39&&y<4.6&&pathInfo(x,z)[0]>2.8){rocks.push([x,y,z,rnd(.15,.69),rnd(0,6.28)]);if(random()>.49)reeds.push([x+.31,y,z,.7+rnd(0,.44)]);}
    }
    for(let i=0;i<102;i++){
      let [x,,z]=stand[Math.floor(random()*stand.length)],x1=x+rnd(-4,4),z1=z+rnd(-4,4),y1=h(x1,z1);if(pathInfo(x1,z1)[0]>2.1)rocks.push([x1,y1,z1,rnd(.38,1.21),rnd(0,6.28)]);
    }
    const rock=new T.DodecahedronGeometry(1,0),ra=rock.attributes.position;for(let i=0;i<ra.count;i++){const x=ra.getX(i),y=ra.getY(i),z=ra.getZ(i);const k=1+.13*Math.sin(x*12+z*8)*Math.cos(y*8+x*2);ra.setXYZ(i,x*k, y*k, z*k);}rock.computeVertexNormals();
    const stones=new T.InstancedMesh(rock,trailStone,rocks.length);root.add(stones);rocks.forEach(([x,y,z,s,r],i)=>{set(stones,i,x,y+s*.27,z,s*1.25,s*.59,s*.84,r,.1); stones.setColorAt(i,new T.Color().setHSL(rnd(.38,.54),rnd(.065,.23),rnd(.53,.97)));});
    // Flattened water-worn pebbles remain physical geometry visible through
    // the transparent shallows, not dots drawn on the water.
    const pebbleG=new T.IcosahedronGeometry(1,1),pPeb=pebbleG.attributes.position;
    for(let i=0;i<pPeb.count;i++){let x=pPeb.getX(i),y=pPeb.getY(i),z=pPeb.getZ(i),r=1+.15*Math.sin(x*4.4+z*3.1)*Math.sin(y*5.6-x*2.3);pPeb.setXYZ(i,x*r,Math.tanh(y*1.6)*.63*r,z*r);}
    pebbleG.computeVertexNormals();
    const submerged=[];
    for(let i=0;i<730;i++){
      const a=rnd(.78,2.37),r=rnd(.85,1.046),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),y=h(x,z);
      if(y<-.99||y>.79||pathInfo(x,z)[0]<2.48)continue;
      submerged.push([x,y,z,rnd(.085,.53),rnd(0,6.28)]);
    }
    const pebbles=new T.InstancedMesh(pebbleG,mat(0xffffff,{roughness:.90}),submerged.length);pebbles.name='水下卵石與水際礫床';root.add(pebbles);
    const rockColors=[0x788798,0xb8b8a0,0x8d9f87,0x9d9a8b,0xa99c88,0x687e86];
    submerged.forEach(([x,y,z,k,a],i)=>{set(pebbles,i,x,y+.021+k*.25,z,k*1.24,k*.66,k*.91,a,rnd(-.22,.22));pebbles.setColorAt(i,new T.Color(rockColors[i%rockColors.length]));});
    const boulders=new T.InstancedMesh(pebbleG,mat(0xffffff,{roughness:.9}),13);boulders.name='苔原礫岩';root.add(boulders);
    const rockSpots=[[-10.6,45,1.21],[-12.7,45.3,.7],[-9.1,41.7,.76],[-6.8,43.4,.45],[5.8,41.1,.94],[6.7,40.4,.49],[10.2,42.8,1.15],[12.0,40.9,.48],[18.4,45,1.06],[30.1,36.1,.7],[35.8,39.7,.9],[35.7,40.9,.82],[28.4,41.6,.57]];
    rockSpots.forEach(([x,z,k],i)=>{set(boulders,i,x,h(x,z)+k*.19,z,k*1.18,k*.73,k*.88,i*2.43,.12*(i%3-1));boulders.setColorAt(i,new T.Color(i%3===0?0x899773:0x8e9c8e));});
    const bladesG=new T.BufferGeometry(),bp=[],bi=[];
    for(let j=0;j<7;j++){
      const dx=rnd(-.22,.22),dz=rnd(-.22,.22),a=rnd(0,6.28),w=rnd(.019,.044),l=rnd(.35,.72),k=bp.length/3;
      bp.push(dx-w*Math.cos(a),0,dz-w*Math.sin(a),dx+w*Math.cos(a),0,dz+w*Math.sin(a),dx+.19*Math.cos(a),l,dz+.19*Math.sin(a));bi.push(k,k+1,k+2);
    }
    bladesG.setAttribute('position',new T.Float32BufferAttribute(bp,3));bladesG.setIndex(bi);bladesG.computeVertexNormals();
    const reedsO=new T.InstancedMesh(bladesG,mat(0x9bad73,{side:T.DoubleSide}),reeds.length);root.add(reedsO);
    reeds.forEach(([x,y,z,s],i)=>set(reedsO,i,x,y,z,s,s,s,i));
    for(let j=0;j<108;j++){
      let i=1+Math.floor(rnd(0,anchors.length-2)),[x,z]=anchors[i],side=j%2?1:-1;
      x+=side*rnd(2.9,6);z+=rnd(-5,5);if(lakeR(x,z)>.99&&pathInfo(x,z)[0]>2)violet.push([x,h(x,z),z]);
    }
    // Curved grass blades with a broad tapered base, and actual petal-and-centre
    // flowers arranged in banks, never marbles floating over the terrain.
    const stemP=[],stemC=[],stemI=[],petalP=[],petalC=[],petalI=[];
    function flowerGeom(){
      const L=[
        [0,0,0,.27,.052],[.11,-.04,.08,.38,.064],[-.12,.014,-.04,.23,.047],[.015,-.075,.066,.34,.067]
      ];
      const bud=new T.Color(0xe9bc67),petalA=new T.Color(0xfff3df),petalB=new T.Color(0xe6c1d2),leafA=new T.Color(0x879f61),leafB=new T.Color(0x4a7449);
      function add(P,C,I,pts,inds,cc){const k=P.length/3;for(let i=0;i<pts.length;i++){P.push(...pts[i]);const x=Array.isArray(cc)?cc[i]:cc;C.push(x.r,x.g,x.b);}for(let i of inds)I.push(k+i);}
      for(let j=0;j<L.length;j++){
        const [x,z,phase,y,r]=L[j];
        for(let t=0;t<3;t++){let a=t*2.094+phase,c=Math.cos(a)*.012,ss=Math.sin(a)*.012;
          add(stemP,stemC,stemI,[[x-c,0,z-ss],[x+c,0,z+ss],[x+.045+c*.55,y,z+ss*.55],[x+.045-c*.55,y,z-ss*.55]],[0,1,2,0,2,3],[leafB,leafB,leafA,leafA]);}
        for(let q=0;q<2;q++){let d=q?1:-1,y0=y*(.26+.22*q);
          add(stemP,stemC,stemI,[[x+.03,y0,z],[x+.073*d,y0+.028,z+.026],[x+.117*d,y0+.064,z-.011],[x+.061*d,y0+.046,z-.033]],[0,1,2,0,2,3],[leafB,leafA,leafA,leafB]);}
        const px=x+.045,pz=z,c=j%2?petalA:petalB;
        for(let i=0;i<5;i++){
          const a=i*6.283/5+phase,c1=Math.cos(a),s1=Math.sin(a),base=[px+c1*r*.13,y,pz+s1*r*.13];
          const p1=[px+c1*r*.65-s1*r*.35,y+r*.36,pz+s1*r*.65+c1*r*.35],p2=[px+c1*r*1.10,y+r*.22,pz+s1*r*1.10],p3=[px+c1*r*.65+s1*r*.35,y+r*.36,pz+s1*r*.65-c1*r*.35];
          add(petalP,petalC,petalI,[base,p1,p2,p3],[0,1,2,0,2,3],c);
        }
        const ring=[];for(let i=0;i<7;i++){let a=i*6.283/7;ring.push([px+r*.295*Math.cos(a),y+r*.26,pz+r*.295*Math.sin(a)]);}
        const indices=[];for(let i=0;i<7;i++)indices.push(7,i,(i+1)%7);ring.push([px,y+r*.35,pz]);
        add(petalP,petalC,petalI,ring,indices,bud);
      }
      function make(P,C,I){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
      return [make(stemP,stemC,stemI),make(petalP,petalC,petalI)];
    }
    const grasses=[], planted=[];
    for(const [px,pz,k] of rockSpots)for(let i=0;i<19;i++){
      const a=rnd(0,6.28),r=rnd(.42,1.48)*(k+.35),x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r,y=h(x,z);
      if(y<.53||pathInfo(x,z)[0]<2.44||(z>29&&z<45&&x>-4.3&&x<2.2))continue;
      const v=[x,y,z,rnd(.64,1.29),a];
      if(i%5===0)planted.push(v);else grasses.push(v);
    }
    if(grasses.length){
      const fg=new T.InstancedMesh(bladesG,mat(0xffffff,{side:T.DoubleSide}),grasses.length);fg.name='石間草與苔岸';root.add(fg);
      grasses.forEach(([x,y,z,s,a],i)=>{set(fg,i,x,y-.018,z,s*.85,s*.68,s*.74,a);fg.setColorAt(i,new T.Color([0x5b8258,0x748d61,0x8b9b67,0x9ca977][i%4]));});
    }
    violet.forEach(([x,y,z],i)=>{if(i%3===0)planted.push([x,y,z,rnd(.63,.9),rnd(0,6.28)]);});
    for(const [i,g] of flowerGeom().entries()) {
      const o=new T.InstancedMesh(g,mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),planted.length);o.name=i?'垂岸花瓣':'垂岸花梗';root.add(o);
      planted.forEach(([x,y,z,k,a],n)=>set(o,n,x,y,z,k,k,k,a));
    }
    // Boardwalk follows the original continuous terrain, then crosses the shore on piles.
    const dockLine=[[0,45,1.57],[-.1,42,1.57],[-1.15,38.4,1.57],[-1.9,34.8,1.57],[-2.35,31.2,1.57]];
    function dockInfo(x,z){
      let best=1e8,y=0;
      for(let i=1;i<dockLine.length;i++){
        const a=dockLine[i-1],b=dockLine[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
        const d=(a[0]+dx*t-x)**2+(a[1]+dz*t-z)**2;
        if(d<best){best=d;y=1.62;}
      }
      if(Math.abs(x+2.35)<2.85&&Math.abs(z-30.6)<1.7){best=0;y=1.62;}
      return [Math.sqrt(best),y];
    }
    const rope=mat(0xd3b78f);
    // Repaired walk: non-uniform boards, patch wood, staggered pilings,
    // and a heavy iron cleat. The original full walkable width stays supported.
        function dockBoard(width,len,x,z,turn,which){
      const h0=.115+field(x*1.12+z*.32,z*2.78,64)*.03;
      const geometry=new T.BoxGeometry(width,h0,len,5,1,1),p=geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const xx=p.getX(i),t=(xx+width/2)/width,z0=p.getZ(i),ed=Math.max(0,(Math.abs(t-.5)-.385)*8.);
        p.setXYZ(i,xx,p.getY(i)-Math.min(.023,ed*.023),z0+Math.pow(Math.abs(t-.5)*2,4)*(field(z*1.91,x*1.79+t*.55,69)-.5)*.046);
      }
      geometry.computeVertexNormals();
      const o=mesh(geometry,which,x,1.612-h0/2,z);o.rotation.y=turn;
      return o;
    }
    for(let i=1;i<dockLine.length;i++){
      const A=dockLine[i-1],rawB=dockLine[i],last=i===dockLine.length-1;
      const attachT=last?(32.29-A[1])/(rawB[1]-A[1]):1;
      const B=[mix(A[0],rawB[0],attachT),mix(A[1],rawB[1],attachT)];
      const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),turn=Math.atan2(dx,dz);
      const side=[dz/len,-dx/len],parts=[];let n=Math.ceil(len/.284),span=0;
      for(let j=0;j<n;j++){let d=.21+.19*field(i*2.1+j*.71,i+j*.36,87);parts.push(d);span+=d;}
      let here=0;
      for(let j=0;j<n;j++){
        const d=parts[j]*len/span,t=(here+d/2)/len,f=field(i*.91+j*.715,j*.28+1,47);
        const width=mix(3.45,3.69,f),patch=(i===3&&(j>=2&&j<=4))||(i===1&&j>=n-3);
        const x=mix(A[0],B[0],t),z=mix(A[1],B[1],t);
        dockBoard(width,d-.012,x,z,turn+(f-.5)*.006,patch?rainwood:pathWood[Math.min(3,Math.floor(f*4))]);
        if(patch&&j%2===0)for(let sign of [-1,1])mesh(new T.CylinderGeometry(.027,.031,.014,7),dark,x+Math.cos(turn)*sign*1.48,1.618,z-Math.sin(turn)*sign*1.48);
        here+=d;
      }
      for(let sign of [-1,1]){
        const xx=A[0]+1.62*sign,zz=A[1]+.117*sign,ex=B[0]+1.62*sign,ez=B[1]+.117*sign;
        const ay=2.11+.19*field(i,sign,17),by=2.11+.19*field(i+1,sign,17),my=mix(ay,by,.52)-.133;
        beam([xx,-.27,zz],[xx,ay+.09,zz],.102+(i%3)*.014,i===3?rainwood:dark);
        if(last)beam([ex,-.27,ez],[ex,by+.10,ez],.117,dark);
        beam([xx,ay,zz],[(ex+xx)/2,my,(ez+zz)/2],.025,rope);
        beam([(ex+xx)/2,my,(ez+zz)/2],[ex,by,ez],.025,rope);
      }
    }
    let zB=28.91;
    for(let j=0;zB<32.22;j++){
      const len=Math.min(32.29-zB,.24+.102*field(j*.63,.73,67));
      const w=5.65+.10*field(j*.86,1.2,85),end=j<3||j===8;
      dockBoard(w,len-.010,-2.35+(j%3-1)*.041,zB+len/2,0,end?rainwood:pathWood[Math.min(3,Math.floor(field(j*.95,.5,19)*4))]);
      zB+=len;
    }
    // Attachment hardware on the projecting boat bay, not a repeated texture decal.
    const cleat=mat(0x4e4941,{metalness:.36,roughness:.65});
    for(const [x,z,w] of [[.31,30.23,.39],[-4.64,29.68,.28]]){
      box(w,.047,.16,cleat,x,1.648,z);box(w*.29,.12,.11,cleat,x,1.713,z);
      beam([x-w*.53,1.76,z],[x+w*.51,1.77,z],.045,cleat,root,7);
    }
    for(let s of [-1,1])beam([-2.35+s*2.59,-.35,29.26],[-2.35+s*2.59,2.42,29.26],.13,dark);
    for(let x of [-3.7,-1.0]){let y=h(x,45); box(.86,.14,.82,trailStone,x,y+.08,45.18);}
    function lamp(x,y,z,k=1,p=root){
      box(.13*k,1.14*k,.13*k,dark,x,y+.57*k,z,p);
      box(.26*k,.045*k,.26*k,trim,x,y+1.16*k,z,p);
      box(.175*k,.22*k,.175*k,paper,x,y+1.29*k,z,p);
      for(let a of [-1,1])for(let b of [-1,1])box(.023*k,.24*k,.023*k,dark,x+a*.10*k,y+1.29*k,z+b*.10*k,p);
      const cap=mesh(new T.ConeGeometry(.208*k,.126*k,4),straw,x,y+1.465*k,z,p);cap.rotation.y=Math.PI/4;
    }
    [[-4.68,1.62,29.5],[-.08,1.62,30.1],[1.68,1.62,42.1],[33,2,38.4],[46,2.7,27],[57,13.18,-48],[-22,5.9,69]].forEach(([x,y,z])=>lamp(x,y,z,.85));
    function shaft(a,b,w,m,p=root){
      const P=V(...a),Q=V(...b),L=P.distanceTo(Q),o=box(w,L,w,m,...P.clone().add(Q).multiplyScalar(.5).toArray(),p);
      o.quaternion.setFromUnitVectors(V(0,1,0),Q.sub(P).normalize());return o;
    }
    function bench(x,y,z,angle=0){
      const p=new T.Group();root.add(p);p.position.set(x,y,z);p.rotation.y=angle;
      for(let i=0;i<4;i++)box(2.25,.08,.12,pathWood[(i+1)%4],0,.53,-.28+i*.132,p);
      for(let j of [-1,1]){ box(.13,.56,.13,dark,j*.86,.28,-.27,p);box(.13,.88,.13,dark,j*.86,.44,.26,p);}
      for(let i=0;i<2;i++){const b=box(2.17,.105,.07,pathWood[i],0,.68+i*.14,.25,p);b.rotation.x=-.19;}
    }
    bench(8,1.74,45.7,-.15);bench(55,14.85,-65.2,-.83);bench(-7.15,1.73,45.1,.45);

    const pavilion=new T.Group();pavilion.name='雲邊茶亭';pavilion.position.set(59,14.85,-66);pavilion.rotation.y=-Math.PI/7;root.add(pavilion);
    const baseCol=mat(0xaea993);const teaGreen=mat(0x91a393),teaCream=mat(0xe5c8a3),warmCloth=mat(0xb37566);
    // Handlaid octagon stone plinth and radial floorboards.
    const pl=mesh(new T.CylinderGeometry(4.8,5.03,.23,8),baseCol,0,.052,0,pavilion);pl.rotation.y=Math.PI/8;
    for(let i=-17;i<=17;i++){const q=i*.251,L=2*Math.min(4.25,Math.sqrt(4.58**2-q*q));box(.238,.095,L,pathWood[Math.min(3,Math.floor(field(i*.83,1.13,36)*4))],q,.188,0,pavilion);}
    const N=8,phase=Math.PI/8;
    function pos(r,y,i){const a=(i/N)*Math.PI*2+phase;return [Math.cos(a)*r,y,Math.sin(a)*r];}
    const upper=[],lower=[];
    for(let i=0;i<N;i++){
      const a=pos(4.03,0,i),b=pos(4.03,0,i+1),[x,,z]=a;
      box(.32,.2,.32,baseCol,x,.30,z,pavilion);box(.205,3.41,.205,elm,x,1.99,z,pavilion);
      upper.push([x,3.71,z]);lower.push([x,.98,z]);
      for(let j=0;j<2;j++)box(.28,.06,.28,j?trim:dark,x,.61+j*2.82,z,pavilion);
      shaft([x,3.65,z], [b[0],3.65,b[2]],.23,dark,pavilion);
      const p1=[mix(x,b[0],.19),3.67,mix(z,b[2],.19)],p2=[mix(x,b[0],.81),3.67,mix(z,b[2],.81)];
      shaft([x,3.02,z],p1,.13,elm,pavilion);shaft([b[0],3.02,b[2]],p2,.13,elm,pavilion);
      if(![0,1].includes(i)){
        shaft([x,.9,z],[b[0],.9,b[2]],.069,trim,pavilion);
        shaft([x,1.50,z],[b[0],1.50,b[2]],.09,dark,pavilion);
        for(let k=1;k<13;k++){const t=k/13;box(.057,.59,.057,elm,mix(x,b[0],t),1.205,mix(z,b[2],t),pavilion);}
      }
    }
    function roofY(r){const t=r/5.05;return 5.88-2.72*t+.63*t*t*t;}
    // Curved eight-section hipped roof, radial standing seams and under-eave trim.
    for(let i=0;i<N;i++){
      const geo=new T.BufferGeometry(),P=[],IX=[],Cs=[],rows=12,cols=8;
      const a=pos(1,0,i),b=pos(1,0,i+1);
      for(let row=0;row<=rows;row++){const r=.13+(5.06-.13)*row/rows;
        for(let j=0;j<=cols;j++){const u=j/cols,x=mix(a[0],b[0],u)*r,z=mix(a[2],b[2],u)*r;
          const seam=(2*u-1)**6, patina=field(x*.49,z*.44,37), rainShade=field(x*.93,z*.88,51);
          const curl=.18*seam*(row/rows)**3+(patina-.47)*.20*(row/rows)**2;
          const wet=new T.Color(0x526e6d).lerp(new T.Color(0x7d9790),.55*patina+.36*rainShade);
          P.push(x,roofY(r)+curl,z);Cs.push(wet.r,wet.g,wet.b);
          if(row&&j){const k=P.length/3-1;IX.push(k-cols-2,k,k-cols-1,k-cols-2,k-1,k);}}
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(Cs,3));geo.setIndex(IX);geo.computeVertexNormals();
      const shell=mesh(geo,roofVerdigris,0,0,0,pavilion);shell.name='雨痕與銅綠連續屋面';
      const A=pos(5.06,roofY(5.06)+.17,i),B=pos(5.06,A[1],i+1);beam(A,B,.068,trim,pavilion);
      const lip=new T.CatmullRomCurve3(Array.from({length:12},(_,j)=>{const r=.43+.43*j,[x,,z]=pos(r,0,i);const f=field(x*.49,z*.44,37);return V(x,roofY(r)+.18*((r-.13)/4.93)**3+(f-.47)*.20*((r-.13)/4.93)**2+.037,z);}));
      mesh(new T.TubeGeometry(lip,15,.052,6,false),i===3||i===7?rainwood:dark,0,0,0,pavilion);
    }
    mesh(new T.SphereGeometry(.25,13,8),trim,0,5.88,0,pavilion);
    const glowLanterns=[];
    for(let i=0;i<N;i+=2){
      const [x,,z]=pos(3.14,0,i);beam([x,3.53,z],[x,2.98,z],.022,rope,pavilion);
      const l=mesh(new T.SphereGeometry(.185,12,9),paper,x,2.79,z,pavilion);l.scale.y=1.37;glowLanterns.push(l);
      for(let s of [-1,1])mesh(new T.CylinderGeometry(.132,.132,.044,12),dark,x,2.79+s*.235,z,pavilion);
    }
    mesh(new T.CylinderGeometry(.79,.87,.12,14),elm,.15,.99,.11,pavilion);
    mesh(new T.CylinderGeometry(.125,.28,.76,10),dark,.15,.53,.11,pavilion);
    for(let i=0;i<3;i++){
      const [x,,z]=pos(1.37,.6,i*2.6);mesh(new T.CylinderGeometry(.39,.39,.1,12),warmCloth,x,.6,z,pavilion);
      mesh(new T.CylinderGeometry(.11,.15,.39,10),dark,x,.36,z,pavilion);
    }
    for(let i=0;i<2;i++){
      const x=-.19+.41*i;mesh(new T.CylinderGeometry(.114,.088,.13,10),teaCream,x,1.13,.34,pavilion);
      mesh(new T.CylinderGeometry(.087,.087,.011,10),dark,x,1.203,.34,pavilion);
    }
    mesh(new T.SphereGeometry(.18,13,8),teaGreen,.22,1.177,-.13,pavilion);
    beam([.32,1.17,-.14],[.49,1.25,-.14],.042,teaGreen,pavilion);
    mesh(new T.TorusGeometry(.105,.026,6,12),teaGreen,.055,1.18,-.13,pavilion);

    // Peaked ribbed hull, seats and mooring rope.
    const boat=new T.Group();boat.name='繫舟';boat.position.set(3.9,.58,30.75);boat.rotation.y=.39;root.add(boat);
    const hull=new T.BufferGeometry(),hp=[],hi=[],hc=[];
    for(let i=0;i<=20;i++){let u=i/20,z=4.5*(u-.5),w=.92*Math.sin(Math.PI*u)**.57;
      for(let j=0;j<=8;j++){const a=(j/8-.5)*Math.PI,y=.07+(.23+.18*Math.abs(2*u-1)**4)*Math.abs(Math.sin(a))-.12*Math.cos(a);hp.push(Math.sin(a)*w,y,z);
        const rings=[0x6d443c,0x9c6549,0xad7457,0xbc8965,0x976d52,0xc08a64,0xbd805a,0x986345,0x735043];
        const C=new T.Color(rings[j]).multiplyScalar(1+.068*Math.cos(4*u+j*.31));hc.push(C.r,C.g,C.b);
        if(i&&j){const q=hp.length/3-1;hi.push(q-10,q,q-9,q-10,q-1,q);}}
    }
    hull.setAttribute('position',new T.Float32BufferAttribute(hp,3));hull.setAttribute('color',new T.Float32BufferAttribute(hc,3));hull.setIndex(hi);hull.computeVertexNormals();
    mesh(hull,mat(0xffffff,{side:T.DoubleSide,vertexColors:true}),0,0,0,boat);
    for(let k of [-1,1])for(let j=0;j<3;j++){
      const curve=new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>{const t=i/20,
        r=.92*Math.sin(Math.PI*t)**.57,height=.30+.18*Math.abs(2*t-1)**4;
        return V(k*r*(j===0?1.018:j===1?.975:.899),height-.059*j,4.5*(t-.5));}));
      const o=mesh(new T.TubeGeometry(curve,26,j===0?.037:.013,6,false),j===0?trim:dark,0,0,0,boat);
      o.castShadow=j===0;
    }
    for(let z of [-1.19,.08,1.1])box(1.34,.066,.28,elm,0,.27,z,boat);
    beam([-.56,.32,-.68],[1.03,.47,1.2],.031,trim,boat);
    const oar=box(.27,.038,.51,elm,1.0,.472,1.19,boat);oar.rotation.y=.64;
    beam([.55,1.9,30],[2.08,1.12,30.17],.021,rope);beam([2.08,1.12,30.17],[3.28,.83,30.76],.021,rope);
    // The meltwater travels over an exposed cliff, then fans into the lake.
    const fallCurve=[[-25,-80],[-25.8,-75],[-27,-70.5],[-27.75,-65.4],[-29.2,-60.55],[-29.8,-56.5]];
    const fallPos=[], fallUv=[], fallIx=[];
    const fallWidth=[1.14,1.32,1.37,1.30,1.47,2.22];
    for(let j=0;j<fallCurve.length;j++){
      const [x,z]=fallCurve[j],y=Math.max(.54,h(x,z)+.14);
      for(let k=0;k<5;k++){const u=k/4,xx=x+(u-.5)*fallWidth[j]*2.4; fallPos.push(xx,Math.max(y,h(xx,z)+.15)+Math.sin(u*Math.PI)*.22,z);fallUv.push(u,j/(fallCurve.length-1)); if(j&&k){const n=fallPos.length/3-1;fallIx.push(n-6,n,n-5,n-6,n-1,n);}}
    }
    const fallG=new T.BufferGeometry();fallG.setAttribute('position',new T.Float32BufferAttribute(fallPos,3));fallG.setAttribute('uv',new T.Float32BufferAttribute(fallUv,2));fallG.setIndex(fallIx);
    const fallTime={value:0};
    const fallM=new T.ShaderMaterial({uniforms:{time:fallTime},side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:`varying vec2 U; void main(){U=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float time;varying vec2 U;void main(){float a=smoothstep(0.,.15,U.x)*(1.-smoothstep(.85,1.,U.x));float f=.5+.5*sin(54.*U.x+sin(U.y*21.-time*3.)*.45);float p=.5+.5*sin(U.y*75.-time*8.3+U.x*43.);vec3 c=mix(vec3(.56,.74,.74),vec3(.91,.95,.92),.35+.48*f*p);gl_FragColor=vec4(c,a*.76);}`
    });
    mesh(fallG,fallM).name='飛霧山泉';
    const cloudPos=[];
    const fogUniform={time:{value:0}}, clouds=new T.Group();clouds.name='湖霧與山腰流雲';root.add(clouds);
    const cloudG=new T.PlaneGeometry(1,1);
    const cloudM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:T.UniformsUtils.merge([fogUniform,{alpha:{value:.1},drift:{value:1.0},color:{value:new T.Color(0xd4e2df)}}]),
      vertexShader:`varying vec2 p;void main(){p=2.*uv-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);vec2 s=vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));c.xy+=position.xy*s;gl_Position=projectionMatrix*c;}`,
      fragmentShader:`varying vec2 p;uniform float time,alpha,drift;uniform vec3 color;
        float ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float cf(vec2 p){vec2 i=floor(p),x=fract(p);x=x*x*(3.-2.*x);return mix(mix(ch(i),ch(i+vec2(1,0)),x.x),mix(ch(i+vec2(0,1)),ch(i+1.),x.x),x.y);}
        void main(){
        vec2 q=p;q.y+=.12*sin(5.*p.x+drift+time*.163)+.06*cos(p.x*9.+time*.14);
        float d=length(vec2(q.x,q.y*.87));
        float l=.69+.21*sin(q.x*7.+q.y*1.5+drift)+.08*sin(q.x*13.-q.y*5.+time*.047);
        float nv=cf(vec2(q.x*6.8-drift*.74,q.y*2.14)+vec2(time*.069,drift));
        float cloud=(1.-smoothstep(.075,1.,d))*(l+.21*nv)*(1.-.35*smoothstep(.28,.94, q.y+.39*(.5-nv)));
        gl_FragColor=vec4(color,cloud*alpha);
        #include <encodings_fragment>
      }`
    });
    function mist(x,y,z,w,h0,a){
      const m=cloudM.clone();m.uniforms.time=fogUniform;m.uniforms.alpha.value=a;m.uniforms.drift.value=rnd(0,12);m.uniforms.color.value.set(y<5?0xc6dce1:y<18?0xd9e5e5:0xc8d8e5);
      const f=mesh(cloudG,m,x,y,z,clouds);f.scale.set(w,h0,1);f.frustumCulled=false;
      cloudPos.push([f,x,y,z,rnd(0,6.28),.11+rnd(0,.14)]);
    }
    for(const list of [
      [-25,2.6,-45,31,2.45,.106],[26,2.7,-30,24,2.4,.094],[-35,1.71,1,24,1.75,.077],
      [-62,22,-63,75,10,.32],[-41,29,-87,76,11,.32],[6,26,-75,66,8.4,.23],[45,34,-93,75,13,.36],[65,20,-54,60,8.4,.24],[-80,17,-12,49,6.4,.2],
      [79,20,-11,58,7.2,.18],[-27,.97,-56.92,6.8,1.5,.28],[-30,1.3,-55,5.5,1.7,.23],[-57,12,-58,48,5.8,.24],[-1,14,-77,48,5.3,.23],[42,17,-80,58,7.2,.31],[67,28,-85,49,8.2,.24]
    ])mist(...list);
    const birds=new T.Group();root.add(birds);const wings=[];
    const birdMat=mat(0x6c8b91,{side:T.DoubleSide});
    for(let i=0;i<5;i++){
      const flyer=new T.Group();birds.add(flyer);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,.18,-.77,.14,-.16,-.31,0,-.24,0,0,-.15,.77,.14,-.16,.31,0,-.24],3));geo.setIndex([0,1,2,0,2,3,0,3,5,0,5,4]);geo.computeVertexNormals();
      mesh(geo,birdMat,0,0,0,flyer);wings.push(flyer);
    }
    const signFace=mat(0x805b49);
    function sign(x,z,y,name,a=0){
      const p=new T.Group();p.position.set(x,y,z);p.rotation.y=a;root.add(p);
      for(const side of [-1,1])box(.12,1.45,.15,dark,side*.51,.72,0,p);
      box(1.39,.51,.12,elm,0,1.17,0,p);
      box(1.42,.046,.145,trim,0,1.41,0,p);
      box(1.26,.41,.018,signFace,0,1.16,.073,p);
      if(typeof document!=='undefined'){
        const cv=document.createElement('canvas');cv.width=384;cv.height=144;const ctx=cv.getContext('2d');
        if(ctx){ctx.clearRect(0,0,384,144);ctx.fillStyle='#f8dec0';ctx.font='600 61px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,192,73);const s=new T.CanvasTexture(cv);s.encoding=T.sRGBEncoding;mesh(new T.PlaneGeometry(1.24,.46),new T.MeshBasicMaterial({map:s,transparent:true}),0,1.17,.085,p); }
      }
    }
    sign(-12,82,6.15,'雲湖',-.55);sign(6.1,46.65,1.7,'霧汀棧道',-.35);sign(52.6,-59,14.0,'雲邊茶亭',-.45);
    // Batch solid props locally so the woodwork detail does not create hundreds of draw calls.
    root.updateMatrixWorld(true);
    const batches=new Map(), block=32,candidates=[];
    const baseMats=new Set([...pathWood,elm,dark,trim,rainwood,cleat,rope,straw,trailStone,paper,baseCol,teaGreen,teaCream,warmCloth,signFace]);
    root.traverse(o=>{let g=o.geometry;if(o.isMesh&&!o.isInstancedMesh&&g?.attributes?.normal&&!o.material.transparent&&baseMats.has(o.material)&&o.parent!==boat&&!glowLanterns.includes(o)){candidates.push(o);}});
    const wpos=V(),wpn=V(),nm=new T.Matrix3();
    for(const o of candidates){
      const w=o.getWorldPosition(wpos), hash=[o.material.id,Math.floor(w.x/block),Math.floor(w.z/block)].join(':');
      let b=batches.get(hash);if(!b){b={m:o.material,pos:[],norm:[],ind:[],objects:[]};batches.set(hash,b);}
      const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,offset=b.pos.length/3;nm.getNormalMatrix(o.matrixWorld);
      for(let i=0;i<P.count;i++){wpos.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);wpn.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.pos.push(wpos.x,wpos.y,wpos.z);b.norm.push(wpn.x,wpn.y,wpn.z);}
      const k=g.index??null;for(let i=0;i<(k?k.count:P.count);i++)b.ind.push(offset+(k?k.getX(i):i));
      b.objects.push(o);
    }
    for(const b of batches.values()){
      if(b.objects.length<2)continue;
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));g.setIndex(b.ind);
      for(const o of b.objects){o.parent.remove(o);o.geometry.dispose();}
      mesh(g,b.m);
    }
    const landmarks=[
      {name:'山口・返程',x:-17,z:81},{name:'霧汀棧道',x:0,z:38},{name:'礫石湖岸',x:27,z:39},{name:'松風長路',x:48,z:18},
      {name:'飛霧山泉・遠眺',x:51,z:-30},{name:'雲邊茶亭',x:59,z:-66}
    ];
    function ground(x,z){const [dg,y]=dockInfo(x,z);if(dg<1.65&&z<43.9&&z>28.9)return Math.max(h(x,z),y);const p=pavilion.worldToLocal(V(x,pavilion.position.y,z));if(Math.hypot(p.x,p.z)<4.45)return Math.max(h(x,z),15.09);return h(x,z);}
    function walkable(x,z){
      const [dp]=pathInfo(x,z);const [dg]=dockInfo(x,z);
      if(x<-80||x>82||z<-85||z>88)return false;
      if(dg<1.62&&z>28.86&&z<46)return true;
      if(dp<2.59||Math.hypot(x-59,z+66)<5.2)return true;
      if(ground(x,z)<.97)return false;
      const a=(h(x+.45,z)-h(x-.45,z))/.9,b=(h(x,z+.45)-h(x,z-.45))/.9;
      return a*a+b*b<.93;
    }
    return {spawn:[-17,81],lookAt:[-25,64],ground,walkable,bounds:[-78,79,-85,88],landmarks,onContextRestored(){waterUniforms.ready.value=0;},
      update:(t,dt,camera,renderer)=>{
        t=Number.isFinite(t)?t:0;skyTime.value=t;waterUniforms.time.value=t;fallTime.value=t;fogUniform.time.value=t;
        for(const [o,x,y,z,a,s] of cloudPos){o.position.x=x+Math.sin(t*s*.14+a)*4.3;o.position.y=y+Math.sin(t*.171+a)*.36;o.position.z=z+Math.sin(t*.052+a)*2.2;}
        boat.position.y=.58+Math.sin(t*.78)*.061;boat.rotation.z=.034*Math.sin(t*.81);
        if(camera?.position){sky.position.copy(camera.position);sky.updateMatrixWorld(true);}
        reflectLake(camera,renderer);
        for(let i=0;i<wings.length;i++){const a=t*.072+i*.117;wings[i].position.set(-23+25*Math.cos(a),22+Math.sin(a*3)*1.62+i*.31,-25+31*Math.sin(a));wings[i].rotation.set(.09*Math.sin(t*4.8+i),-a,.17*Math.sin(t*4.1+i));}
      }};
  };
})();
