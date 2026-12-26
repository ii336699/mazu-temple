/* 無盡沙漠: single height field, seed-driven landmarks and a walk-through tomb. */
(function(){
'use strict';
window.TianhouZones=window.TianhouZones||{};
window.TianhouZones.desert=async function(T,scene,opts={}){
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
  const [mask48,lion48,head48]=await Promise.all([read48('mask'),read48('sphinx'),read48('des/head')]);
  const input=opts.seed??((Date.now()^Math.random()*0x100000000)>>>0);
  const seed=typeof input==='number'?input>>>0:String(input).split('').reduce((x,c)=>Math.imul(x^c.charCodeAt(0),16777619)>>>0,2166136261);
  let ran=seed||0x47d05231; const random=()=>{ran^=ran<<13;ran^=ran>>>17;ran^=ran<<5;return (ran>>>0)/4294967296};
  const range=(a,b)=>a+(b-a)*random(), mix=(a,b,t)=>a+(b-a)*t, pi=Math.PI, tau=2*pi;
  const sat=x=>Math.max(0,Math.min(1,x)), sm=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
  function fieldHash(x,z,tag=0){
    let h=Math.imul(x^seed,1597334677)^Math.imul(z,3812015801)^Math.imul(tag,1103515245);
    h=Math.imul(h^(h>>>15),2246822519);return ((h^(h>>>13))>>>0)/4294967295;
  }
  function field(x,z,tag=0){
    const a=Math.floor(x),b=Math.floor(z),u=sm(0,1,x-a),v=sm(0,1,z-b);
    return mix(mix(fieldHash(a,b,tag),fieldHash(a+1,b,tag),u),mix(fieldHash(a,b+1,tag),fieldHash(a+1,b+1,tag),u),v);
  }

  const g=new T.Group();g.name='無盡沙漠';scene.add(g);
  const c=x=>new T.Color(x).convertSRGBToLinear();
  scene.background=c('#edc5b4');scene.fog=new T.FogExp2(c('#edc5b4'),.0072);
  // Keep the same direction for sculpted dunes, carved reliefs, and their shadows.
  const hemi=scene.getObjectByName('Preview Ambient')||new T.HemisphereLight();
  hemi.color.set(0xffebde);hemi.groundColor.set(0xb791a7);hemi.intensity=.65;if(!hemi.parent)g.add(hemi);
  const sun=scene.getObjectByName('Preview Sun')||new T.DirectionalLight();sun.color.set(0xffdfaa);sun.intensity=1.06;sun.position.set(-68,61,32);if(!sun.parent)g.add(sun);
  const cool=new T.DirectionalLight(0x96b9ff,.22);cool.position.set(53,25,-60);g.add(cool);
  // High, dry noon-blue sky: luminous cirrus over the oasis, not the same
  // peach sunset as the cowboy badlands. The clouds are one cheap moving shader.
  const skyClock={value:0};
  const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{
    dust:{value:c('#efceab')},horizon:{value:c('#cce7ee')},zenith:{value:c('#2f64be')},
    highBlue:{value:c('#649fe1')},sunlight:{value:c('#ffefca')},cirrus:{value:c('#f3f8f6')},
    breeze:skyClock,sunDir:{value:sun.position.clone().normalize()}
  },vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
    varying vec3 p;uniform vec3 dust,horizon,zenith,highBlue,sunlight,cirrus,sunDir;uniform float breeze;
    float h2(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.37);return fract((p.x+p.y)*p.x);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
      return mix(mix(h2(i),h2(i+vec2(1.,0.)),u.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),u.x),u.y);}
    void main(){
      vec3 d=normalize(p);float h=d.y;
      vec3 col=mix(dust,horizon,smoothstep(-.018,.106,h));
      col=mix(col,highBlue,smoothstep(.073,.34,h));
      col=mix(col,zenith,smoothstep(.28,.89,h));
      vec2 w=(mat2(.83,-.56,.56,.83)*d.xz)/max(.25,h+.28);
      vec2 q=w*vec2(7.6,10.5)+vec2(2.8,-3.1)+breeze*vec2(.025,.024);
      float warp=n2(q*.66+3.1);
      vec2 pHigh=q+vec2(warp*.77,warp*1.78);
      float broad=n2(pHigh*.82);
      float filament=n2(pHigh*vec2(1.34,3.48)+vec2(8.,warp));
      float openings=smoothstep(.21,.76,n2(q*.369-7.4));
      float veil=smoothstep(.51,.88,broad*.54+filament*.29+.17*n2(pHigh*5.8))*smoothstep(.04,.22,h)*(1.-smoothstep(.55,.94,h));
      col=mix(col,cirrus,(.074+.245*openings)*veil);
      float toward=clamp(dot(d,sunDir),0.,1.);
      col=mix(col,sunlight,.22*pow(toward,31.)+.91*smoothstep(.99935,.99977,toward));
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`});
  const skyDome=new T.Mesh(new T.SphereGeometry(350,30,16),skyMat);skyDome.name='晴藍沙漠與行雲';skyDome.renderOrder=-900;skyDome.frustumCulled=false;g.add(skyDome);
  const group=(x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);g.add(o);return o};
  const mat=(hex,roughness=.87,more={})=>new T.MeshStandardMaterial({color:c(hex),roughness,...more});
  const palette=['#d29a76','#e2b589','#d5a27f','#b78369','#ecc49d','#c78e72','#d8a789','#ba8a76'];
  // 12/25 20:31 主委「外觀要有石質反光 不要只是平面貼圖」：石頭有凹凸、會照到天空和太陽（des/build.js 的 gloss）
  const envTop=window.DesertBuild.env(T,window.Lake.ctx.renderer);window.DesertBuild.lit.length=0;
  const shiny=(m,k=.42,o={})=>{if(m.userData.env0)return m;const old=m.onBeforeCompile;m.onBeforeCompile=sh=>{old&&old(sh);if(!sh.vertexShader.includes('stoneP')){sh.vertexShader='varying vec3 stoneP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstoneP=(modelMatrix*vec4(position,1.)).xyz;');sh.fragmentShader='varying vec3 stoneP;\n'+sh.fragmentShader}window.DesertBuild.gloss(sh,'stoneP',o)};m.envMap=envTop;m.envMapIntensity=m.userData.env0=k;m.customProgramCacheKey=()=>'desertShiny1'+JSON.stringify(o);window.DesertBuild.lit.push(m);return m};
  lion48.traverse(o=>{if(o.isMesh)shiny(o.material,.5,{a:.16,b:.05,r:.86})});
  function cutStone(h){
    const m=mat(h,.94);
    m.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 stoneP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstoneP=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='varying vec3 stoneP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float v=stoneP.y+.065*sin(stoneP.x*.63)+.05*cos(stoneP.z*.81);
        float px=max(max(fwidth(stoneP.x),fwidth(stoneP.z)),fwidth(stoneP.y));
        float bands=.50*sin(v*34.+.4*sin(stoneP.z*2.8))+sin(v*8.2)*.50;
        float grain=fract(sin(dot(floor(stoneP*31.),vec3(17.13,9.29,50.71)))*43758.5453)-.5;
        diffuseColor.rgb *= 1.+bands*.062*(1.-smoothstep(.018,.12,px))+grain*.112*(1.-smoothstep(.008,.044,px));
        diffuseColor.rgb*=.969+.055*sin(v*3.2+stoneP.x*.55)*sin(stoneP.z*.32); `);
      window.DesertBuild.gloss(shader,'stoneP');
    };
    m.envMap=envTop;m.envMapIntensity=m.userData.env0=.42;window.DesertBuild.lit.push(m);
    m.customProgramCacheKey=()=>'desertCutSandstone4';return m;
  }
  const blocks=palette.map(cutStone);const rust=shiny(mat('#ae7059')),terracotta=mat('#b66c57');
  const rockM=['#b57963','#d39473','#e0a482','#b98677','#be8066'].map(v=>mat(v));
  const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
  const leaf=['#487751','#5b8959','#7ca067','#adad7a','#356e65'].map(h=>mat(h));
  const minor=[mat('#d8a087'),mat('#e5b48b'),mat('#ae7a68'),mat('#efc18b')];
  const xSide=random()<.5?-1:1;
  const spawn=[range(-6,6),101];
  const oasis=[range(44,62)*xSide,range(31,55)];
  // 12/25 20:31 主委「讓地圖多一點建築…金字塔要大一點」：新的建築放哪裡都在 des/build.js 的 plan()
  const royal=window.DesertBuild.plan(xSide,range,oasis),HP=window.DesertBuild.HALF;
  const pyramid=royal.pyramid;
  const tomb=royal.tomb;
  const stoneGate=[range(-12,12),72];
  const passage=[range(3,17)*xSide,range(3,14)];
  const end=[range(24,44)*xSide,-85];
  const basin={x:oasis[0]+18*xSide,z:oasis[1]-5,rx:27.1,rz:20.8,y:.29};
  const path=[spawn,stoneGate,[oasis[0]-13*xSide,oasis[1]+6],[oasis[0]-15*xSide,oasis[1]-10],passage,[pyramid[0],pyramid[1]+HP+7],[tomb[0],Math.max(pyramid[1]+HP+7,tomb[1]+18)],[tomb[0],tomb[1]+9],[tomb[0]+20*xSide,tomb[1]+4],[end[0],end[1]+16],end];
  const dist=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],t=sat(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1));return Math.hypot(x-a[0]-t*u,z-a[1]-t*v)};
  const distPath=(x,z)=>{let v=Infinity;for(let i=1;i<path.length;i++)v=Math.min(v,dist(path[i-1],path[i],x,z));return v};
  const ellipse=(lx,lz,rx,rz)=>Math.hypot(lx/rx,lz/rz);
  const basinR=(x,z)=>{
    const u=(x-basin.x)/basin.rx,v=(z-basin.z)/basin.rz,a=Math.atan2(v,u);
    return Math.hypot(u,v)/(1+.10*Math.sin(a*2+.8)+.055*Math.cos(a*3-1.3)+.025*Math.sin(a*5));
  };
  const p1=range(0,6.3),p2=range(0,6.3),p3=range(0,6.3);
  const bounds=[-135,135,-245,120];
  const dial=[end[0]+xSide*(4+fieldHash(1,4)*8),-120],wreck=[xSide*(97+fieldHash(7,2)*15),-140];
  const trail=[end,[end[0],-98],[dial[0],-110],[dial[0]+xSide*16,-114],[xSide*78,-121],[wreck[0]-xSide*7,-119],[wreck[0],-129]];
  const town46=70*xSide;
  trail.push([town46,-129],[town46,-164],[town46,-187],[36*xSide,-187],[-9*xSide,-187],[-9*xSide,-212],[-9*xSide,-235]);
  function caravan(x,z){
    if(z>-80)return Infinity;
    let d=Infinity;
    for(let j=1;j<trail.length;j++)d=Math.min(d,dist(trail[j-1],trail[j],x,z));
    return d;
  }
  // 哪裡整平過（路、建築）：0 是沒動過的沙丘，1 是完全平的
  function evened(x,z){
    let flatten=1-sm(2.34,14,distPath(x,z));
    const setArea=(L,rx,rz)=>1-sm(.99,1.45,ellipse(x-L[0],z-L[1],rx,rz));
    flatten=Math.max(flatten,setArea([oasis[0]-10*xSide,oasis[1]+11],6.4,8),setArea(tomb,16,19),setArea(stoneGate,10,8),setArea(end,12,10));
    if(z<-80)flatten=Math.max(flatten,1-sm(2.45,12,caravan(x,z)),setArea(dial,10,10),setArea(wreck,15,11));
    if(z<-140)flatten=Math.max(flatten,setArea([town46,-185],31,25),setArea([-9*xSide,-214],31,33));
    const p47=x*xSide;
    const spur47=Math.min(dist([spawn[0],101],[-12*xSide,85],x,z),dist([87,-121],[87,-97],p47,z),dist([26,-187],[26,-207],p47,z));
    flatten=Math.max(flatten,1-sm(3,9,spur47),1-sm(.86,2.2,ellipse(x+25*xSide,z-85,18,9)),1-sm(.91,1.88,ellipse(x-87*xSide,z+98,11,13)),setArea([26*xSide,-209],10,14));
    flatten=Math.max(flatten,royal.flat(x,z));
    return flatten;
  }
  const swells=opts.swells?opts.swells(sm,mix):null; // 找船的那片沙漠：船藏在沙丘裡，沙丘要夠高（des/net.js 給）
  function height(x,z){
    const s=x*.61+z*.38+5.9*Math.sin(z*.034+p2), q=z*.79-x*.56;
    const drift=field(x*.026-9,z*.022+13,80)-.5;
    // Crests curl into short horns at their ends. The slip face drops more
    // sharply than the gentle windward slope. Keep the path mask unchanged.
    const phase=s*.111+p1+1.04*Math.sin(q*.057+p3)+1.82*drift;
    const wave=phase+.5*Math.cos(phase+.66);
    const ridge=1-Math.sqrt(.008+.5*(1-Math.sin(wave)));
    const up=sm(-.024,.96,ridge);
    const long=Math.pow(.5+.5*Math.sin(s*.054-q*.026+p2+1.45*drift),1.86);
    const horn=field(x*.021-q*.013,z*.018,82);
    const h=1.27+(3.63+6.8*horn)*up+(1.87+3.69*field(x*.018+5,z*.015-6,83))*long;
    const flatten=evened(x,z);
    let out=mix(h,1.12+.14*Math.sin(x*.037+z*.035),flatten);
    if(swells)for(const w of swells)out=w(x,z,out);
    // Dune tails roll up the casing. Keep the approach flat on every seed.
    const east=x-pyramid[0],south=z-pyramid[1];
    if(Math.max(Math.abs(east),Math.abs(south))<HP+8){
      const fan=(a,b,w,l,u=east,v=south)=>Math.max(0,1-((u-a)/w)**2-((v-b)/l)**2)**2;
      out+=2.3*fan(20,HP-1,9,6)+1.5*fan(-22,HP-1,8,5.4)+1.9*fan(-6,HP-.6,15,5.8,south,-east)+2.1*fan(7,HP-.6,14,6.4,south,east)+1.7*fan(4,HP-.8,20,6.2,east,-south);
    }
    if(z<-126){
      const X=x-wreck[0],Z=z-wreck[1];
      const bank=(u,v,r,s)=>Math.max(0,1-((X-u+.39*(Z-v))/r)**2-((Z-v)/s)**2)**2;
      out+=1.66*bank(-7,1,9,5.6)+.79*bank(6,2,7,5.7)+1.08*bank(10,-1,6,4.3);
    }
    const b=basinR(x,z);
    const bFloor=mix(-.51,.17,sm(.31,.862,b))+1.01*sm(.82,1.21,b)+.075*(field(x*.32,z*.25,51)-.5);
    out=mix(out,bFloor,1-sm(1.18,1.62,b));
    return royal.shape(x,z,out);
  }

  // One indexed surface. Colors use world-scale harmonics and slope; nothing is a stacked path plane.
  const xmin=-142.2,zmin=-257.2,step=1.45,n=197,m=270,hh=new Float32Array(n*m);
  const verts=[], colors=[], inds=[], col=new T.Color(), sandA=c('#c2764a'), sandB=c('#f1b16f'), sandC=c('#a55149'),
    pathA=c('#fac47a'), pathB=c('#dca77e'), waterRim=c('#e8bd83'), lagoonFloor=c('#739e87'), harborBed=c('#b98f72');
  for(let iz=0;iz<m;iz++)for(let ix=0;ix<n;ix++){
    const x=xmin+ix*step,z=zmin+iz*step,y=height(x,z);hh[iz*n+ix]=y;verts.push(x,y,z);
    const s=Math.hypot(height(x+.45,z)-height(x-.45,z),height(x,z+.45)-height(x,z-.45))/0.9;
    const breadth=field(x*.053-5,z*.047+8,43), softness=field(x*.137,z*.126,46);
    col.copy(sandA).lerp(sandB,.20+.45*breadth+.08*softness);
    const lee=sm(-.16,.56,(height(x-.68,z+.35)-y)*1.31);
    col.lerp(sandC,sm(.18,.68,s)*.26+.22*lee+.031*(1-softness));
    col.lerp(pathA,sm(3.2,9.8,y)*(1-lee)*.47);
    const edgeShift=(field(x*.28,z*.24,84)-.5)*1.05;
    col.lerp(pathA,(1-sm(1.76,4.6,Math.min(distPath(x,z),caravan(x,z),royal.road(x,z))+edgeShift))*(.48+.22*breadth));
    {const e=ellipse(x-royal.harbor[0],z-royal.harbor[1],royal.harbor[2],royal.harbor[3]);if(e<1.2)col.lerp(harborBed,(1-sm(.62,1.14,e))*(.42+.4*field(x*.21,z*.19,97))*sm(.8,-.1,y-1.0));}
    const wet=1-sm(.93,1.20,basinR(x,z));col.lerp(waterRim,wet*.58);col.lerp(lagoonFloor,1-sm(.61,1,basinR(x,z)));
    const crestLight=sm(2.0,9.2,y)*(1-lee),shade=sm(.14,.80,lee);
    col.lerp(pathA,crestLight*.25).multiplyScalar(.97+.104*crestLight-.16*shade);
    if(z<-142){
      const ax=x-town46,az=z+187,bx=x+9*xSide,bz=z+223;
      const soft=(a,b,d,w)=>1-sm(d,d+w,Math.abs(a-b));
      let cover=soft(ax,0,6,3)*soft(az,7,3,5)*.45;
      for(const side of [-1,1]){
        for(let j=-2;j<=2;j++)if(j||side===xSide)
          cover=Math.max(cover,.66*soft(ax,side*8.6-1,4.1,2.6)*soft(az,j*8.24+1.16,2.9,2.4));
        cover=Math.max(cover,.64*soft(bx,side*10-3,6,3)*soft(bz,4,4,5));
        for(let j=0;j<4;j++)cover=Math.max(cover,.48*soft(bx,side*5.64-.65,.96,2)*soft(bz,12+j*5.41,1.72,2));
      }
      cover=Math.max(cover,.74*soft(bx,0,5.54,2.22)*soft(bz,-6.2,9.29,2.24));
      col.multiplyScalar(1-cover);
    }
    if(z<-98){
      const X=x-wreck[0],Z=z-wreck[1],d=Math.hypot(x-dial[0],z-dial[1]);
      col.multiplyScalar(1-.51*Math.exp(-.051*Z*Z-.009*X*X)-.35*Math.exp(-.032*d*d)-.14*Math.exp(-.21*(d-7.51)**2));
    }
    colors.push(col.r,col.g,col.b);
    if(ix<n-1&&iz<m-1){const a=iz*n+ix;inds.push(a,a+n,a+1,a+1,a+n,a+n+1)}
  }
  // Extend the very same indexed terrain past the gameplay bounds. Each ring
  // reuses the preceding vertices: distant dune ridges cannot show tile gaps.
  const rim=[];
  for(let i=0;i<n;i++)rim.push(i);
  for(let j=1;j<m;j++)rim.push(j*n+n-1);
  for(let i=n-2;i>=0;i--)rim.push((m-1)*n+i);
  for(let j=m-2;j>=1;j--)rim.push(j*n);
  let previous=rim;
  for(let k=1;k<=13;k++){
    const next=[],extra=k*8.6/119;
    for(const idx of rim){
      const px=verts[idx*3],pz=verts[idx*3+2],x=px*(1+extra),z=pz*(1+extra);
      const a=Math.atan2(z,x),r=Math.hypot(z,x),gate=sm(4,37,k*8.6),
        swell=field(x*.019+11,z*.020-4,58),drift=field(x*.014,z*.014,81)-.5,
        long=.5+.5*Math.cos(r*.053+3.3*Math.cos(a*3+p1)+2.9*drift),
        shoulder=.5+.5*Math.cos(r*.023+2.9*Math.sin(a*2+p3)+1.2*drift);
      const h=height(x,z)+gate*((3.7+9.8*swell)*long**2.65+(4.0+8.1*swell)*shoulder**3.4+1.6*drift);
      next.push(verts.length/3);verts.push(x,h,z);
      col.copy(sandA).lerp(sandB,shoulder*.50).lerp(sandC,long*.25);
      colors.push(col.r,col.g,col.b);
    }
    for(let i=0;i<rim.length;i++){
      const j=(i+1)%rim.length;inds.push(previous[i],previous[j],next[i],previous[j],next[j],next[i]);
    }
    previous=next;
  }
  const groundGeo=new T.BufferGeometry();groundGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  groundGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));groundGeo.setIndex(inds);groundGeo.computeVertexNormals();
  // 挖掘 (12/25 主委「地形真的會慢慢挖出一個洞」): the surface is cut away inside up to 24 ellipses (x,z,rx,rz);
  // des/dig.js draws a finer patch with the real depth in the same material (digMat never cuts itself).
  const digU={value:Array.from({length:24},()=>new T.Vector4())},digOff={value:Array.from({length:24},()=>new T.Vector4())};
  const harborU={value:new T.Vector4(royal.harbor[0],royal.harbor[1],royal.harbor[2],royal.harbor[3])},insideU={value:new T.Vector4(pyramid[0],pyramid[1],HP-3.2,HP-3.2)};
  const dune=(digs,dry)=>{const groundMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  groundMat.onBeforeCompile=h=>{
    h.uniforms.digs=digs;h.uniforms.harbor=harborU;h.uniforms.inside=insideU;
    h.vertexShader='varying vec3 desertWorld;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndesertWorld=position;');
    h.fragmentShader='varying vec3 desertWorld;uniform vec4 digs[24];uniform vec4 harbor,inside;\n'+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     for(int i=0;i<24;i++){vec4 d=digs[i];if(d.z>0.){vec2 q=(desertWorld.xz-d.xy)/d.zw;if(dot(q,q)<1.)discard;}}
     {vec2 q=abs(desertWorld.xz-inside.xy);if(q.x<inside.z&&q.y<inside.w)discard;} /* 金字塔裡面有自己的地板 */
     vec2 w=desertWorld.xz;float pixel=max(fwidth(w.x),fwidth(w.y));
     /* 以前的海底：乾掉裂開的泥巴 */
     float bay=1.-smoothstep(.74,1.12,length((w-harbor.xy)/harbor.zw));bay*=smoothstep(1.15,.75,desertWorld.y);
     if(bay>.01){vec2 cq=w*.62+vec2(sin(w.y*.7),cos(w.x*.6))*.25,ci=floor(cq),cf=fract(cq);float f1=9.,f2=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(float(a),float(b)),r=o+.5+.42*sin(6.2831*fract(sin(vec2(dot(ci+o,vec2(127.1,311.7)),dot(ci+o,vec2(269.5,183.3))))*43758.5))-cf;float d=dot(r,r);if(d<f1){f2=f1;f1=d;}else if(d<f2)f2=d;}
      float crack=1.-smoothstep(.0,.075,sqrt(f2)-sqrt(f1));diffuseColor.rgb*=1.-bay*(.52*crack*(1.-smoothstep(.05,.3,pixel))-.07*sin(f1*9.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.70,.56),bay*.22*smoothstep(.35,.0,f1));}
     // Break ripple trains into small windward patches. No common linear
     // carrier crosses the basin, the flat approaches or the lee of a dune.
     vec3 surfaceN=normalize(cross(dFdx(desertWorld),dFdy(desertWorld)));
     float slope=length(surfaceN.xz),lift=desertWorld.y;
     vec2 q=w+vec2(sin(w.y*.49+lift*.61),cos(w.x*.27-w.y*.41))*.72;
     float curl=sin(q.x*.38+sin(q.y*.39))+cos(q.y*.33+q.x*.23+lift*.54);
     float drift=sin(q.x*.74-q.y*.36+.93*curl)*cos(q.y*.74+sin(q.x*.38));
     float crest=lift*11.1+sin(w.x*.27+w.y*.46)*4.8+3.1*curl;
     float phi=crest+1.3*drift+sin(w.x*.98-w.y*.44);
     float wind=smoothstep(-.019,.29,dot(surfaceN.xz,vec2(-.866,.5)));
     float mask=wind*smoothstep(-.18,.83,.49*curl+drift)*(1.-smoothstep(.51,.81,slope));
     float f=sin(phi+.21*sin(phi))*(1.-smoothstep(.44,2.25,fwidth(phi)));
     float grit=fract(sin(dot(floor(w*41.),vec2(12.9898,78.233)))*43758.5453)-.5;
     diffuseColor.rgb*=.954+.024*drift+.022*curl+.112*grit*(1.-smoothstep(.011,.07,pixel))
        +f*.108*mask;
     diffuseColor.rgb*=1.+.052*sin(w.x*.48+w.y*.31+curl)*cos(.133*w.x-.38*w.y+drift*.55);
     diffuseColor.rgb+=vec3(.042,.019,.005)*smoothstep(.17,.67,drift)*mask;`);

    h.fragmentShader=`vec3 grit44(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yxz+19.19);
      return fract((q.xxy+q.yxx)*q.zyx);
    }
    `+h.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>

      // World anchored mineral grains. Coverage and specular response fade
      // with the projected footprint, keeping motion stable at grazing angles.
      vec2 stone44=desertWorld.xz;
      float pixel44=max(fwidth(stone44.x),fwidth(stone44.y));
      float wet44=${dry?'0.':'(1.-smoothstep(.4,1.04,desertWorld.y))*smoothstep(.95,1.2,length((desertWorld.xz-harbor.xy)/harbor.zw))'};
      float bed44=.52+.24*sin(stone44.x*1.3+sin(stone44.y*1.7))+.24*cos(stone44.y*2.46+stone44.x*.85);
      float mix44=(.5+.5*wet44);
      vec2 uv44=stone44*7.25;
      vec3 n44=grit44(floor(uv44));
      vec2 a44=fract(uv44)-.5+(n44.xy-.5)*.37;
      vec2 q44=vec2(a44.x+a44.y*(n44.z-.5),a44.y*(1.08+.78*n44.x));
      float r44=(.087+.194*n44.y)*(.74+.52*bed44);
      float cut44=length(q44)/r44;
      float lod44=1.-smoothstep(.016,.106,pixel44);
      float chip44=lod44*smoothstep(.86-.42*bed44*mix44,.98,n44.z);
      float inside44=chip44*(1.-smoothstep(.73,1.04,cut44));
      vec2 seed44=mat2(.8,.6,-.6,.8)*stone44*49.;
      vec3 fine44=grit44(floor(seed44));
      vec2 spot44=fract(seed44)-.5+.31*(fine44.xy-.5);
      float dot44=1.-smoothstep(.016,.168,dot(spot44,spot44));
      float gl44=1.-smoothstep(.009,.048,pixel44);
      float silt44=(fine44.y-.5)*gl44;
      vec2 relief44=vec2(silt44,fine44.x*gl44-.5*gl44)*(.129+.21*dot44)+inside44*q44/r44*.58;
      float value44=.92+.09*bed44+.29*silt44-.42*chip44*(1.-smoothstep(.7,1.33,cut44))+inside44*(.16+.71*n44.x);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.79,.83),wet44)*value44;
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb.bgr*.4+vec3(.19,.105,.07),inside44*(1.-n44.x)*.55);
`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>

      normal=normalize(normal+mat3(viewMatrix)*vec3(relief44.x,0.,relief44.y));
      // Microfacet glints use the actual directional lighting, shadow and eye.
      float mica44=max(inside44*.88,smoothstep(.76,.99,fine44.z)*gl44*dot44);
      roughnessFactor=mix(.89,.438,clamp(mica44+.83*wet44,0.,1.));
`);
  };
  groundMat.customProgramCacheKey=()=>dry?'quartzDunes46dry':'quartzDunes46';return groundMat};
  const groundMat=dune(digU),digMat=dune(digOff,true);
  const mesh=(geo,m,x=0,y=0,z=0,parent=g)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o};
  const groundMesh=mesh(groundGeo,groundMat);groundMesh.name='沙漠連續地形';groundMesh.receiveShadow=true;
  function terrain(x,z){
    const gx=Math.max(0,Math.min(n-1.000001,(x-xmin)/step)),gz=Math.max(0,Math.min(m-1.000001,(z-zmin)/step));
    const i=Math.floor(gx),j=Math.floor(gz),u=gx-i,v=gz-j,a=hh[j*n+i],b=hh[j*n+i+1],d=hh[(j+1)*n+i],e=hh[(j+1)*n+i+1];
    return u+v<=1?a+(b-a)*u+(d-a)*v:e+(b-e)*(1-v)+(d-e)*(1-u);
  }

  const cube=new T.BoxGeometry(1,1,1), cyl=new T.CylinderGeometry(1,1,1,10,1), sphere=new T.IcosahedronGeometry(1,1);
  function box(parent,m,x,y,z,w,h,d,angle=0){const o=mesh(cube,m,x,y,z,parent);o.scale.set(w,h,d);o.rotation.y=angle;return o}
  function rod(parent,m,a,b,r,r2=r){const u=new T.Vector3(...a),v=new T.Vector3(...b),dd=v.clone().sub(u);const q=mesh(r===r2?cyl:new T.CylinderGeometry(r2,r,1,9),m,0,0,0,parent);q.position.copy(u).lerp(v,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dd.clone().normalize());q.scale.set(r===r2?r:1,dd.length(),r===r2?r:1);return q}
  function roundedGeometry(){const b=new T.BoxGeometry(2,2,2,3,3,3),p=b.attributes.position,w=new T.Vector3(),u=w.clone();for(let i=0;i<p.count;i++){w.fromBufferAttribute(p,i);u.copy(w).clampScalar(-.83,.83);w.sub(u).normalize().multiplyScalar(.17).add(u);p.setXYZ(i,w.x,w.y,w.z)}b.computeVertexNormals();return b}
  const softened=roundedGeometry();
  function chamferUnit(){
    const points=[[-.42,-.5],[.42,-.5],[.5,-.33],[.5,.33],[.42,.5],[-.42,.5],[-.5,.33],[-.5,-.33]];
    const p=[],idx=[];for(let k=0;k<4;k++){
      const h=[-.5,-.40,.40,.5][k],m=k===0||k===3?.88:1;
      for(const [x,z] of points)p.push(x*m,h,z*m);
    }
    for(let j=0;j<8;j++)for(let k=0;k<3;k++){const a=8*k+j,b=8*k+(j+1)%8;idx.push(a,a+8,b,b,a+8,b+8);}
    for(let j=1;j<7;j++){idx.push(0,j,j+1,24,25+j,24+j);}
    const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(p,3));m.setIndex(idx);
    const flat=m.toNonIndexed();m.dispose();flat.computeVertexNormals();return flat;
  }
  const stoneUnit=chamferUnit();
  function dressed(parent,m,x,y,z,w,h,d,angle=0){const o=mesh(stoneUnit,m,x,y,z,parent);o.scale.set(w,h,d);o.rotation.y=angle;return o;}

  function block(parent,m,x,y,z,w,h,d,angle=0){const o=mesh(softened,m,x,y,z,parent);o.scale.set(w*.5,h*.5,d*.5);o.rotation.y=angle;return o}
  const solid=[];
  const wall=(x0,x1,z0,z1)=>solid.push({x0,x1,z0,z1});
  const disk=(x,z,r)=>solid.push({x,z,r});
  /* 12/26：有些東西看得到、可是擋不住人。大岩石是橢圓的，以前只有中間一個圓會擋，從長的那一頭可以走進石頭裡，看到一片一片懸空的三角形；
     古墓的圓柱、大塊的石頭、小船的兩頭也是。這些先記在 late70，等東西都擺好了才加進去：擺東西的時候會看 solid，先加的話亂數順序就變了，
     每一片沙漠（還有船長的畫）都會跟原來不一樣。 */
  const late70=[],bulk70=[],rock70=[];
  /* 照外形擋：在膝蓋到頭頂的高度，繞著中心一圈量最遠到哪裡。P 是頂點（世界座標）；rel＝高度已經是離地多高了 */
  const bulk=(cx,cz,P,rel)=>{const n=96,R=new Float32Array(n);for(let i=0;i<P.length;i+=3){const x=P[i],z=P[i+2],h=rel?P[i+1]:P[i+1]>terrain(cx,cz)+5?9:P[i+1]-terrain(x,z);if(h<.35||h>2.1)continue;const d=Math.hypot(x-cx,z-cz),a=((Math.atan2(x-cx,z-cz)/tau+1)*n)%n,k=Math.floor(a);R[k]=Math.max(R[k],d)}
    /* 沒有量到的角度，用兩邊的補 */if(!R.some(r=>r>0))return;const R0=R.slice();for(let k=0;k<n;k++)if(!R0[k]){let a=1,b=1;while(!R0[(k-a+n)%n])a++;while(!R0[(k+b)%n])b++;R[k]=(R0[(k-a+n)%n]*b+R0[(k+b)%n]*a)/(a+b)}
    bulk70.push({x:cx,z:cz,R,n,far:Math.max(...R)+.6})};
  const inBulk=(b,x,z,mob)=>{const dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz);if(d>b.far+mob)return false;const a=((Math.atan2(dx,dz)/tau+1)*b.n+b.n-.5)%b.n,k=Math.floor(a),f=a-k;return d<b.R[k]*(1-f)+b.R[(k+1)%b.n]*f+mob+.1};
  // 12/25 20:31：原本的金字塔（貼圖畫的石縫）換成 des/build.js 用一塊一塊石頭疊的，連同燈塔、碼頭那些新建築在下面 royal.raise 蓋。
  const trim=shiny(mat('#eab98b')),bronze=shiny(mat('#c88756',.72,{metalness:.35}),.6,{a:.02,b:.01,r:.72}), teal=shiny(mat('#477e77'),.5,{a:.02,b:.01,r:.6});
  // The separate tomb is entered through an aligned doorway. Its columns are not decor-only.
  const groundT=terrain(...tomb)-.10, Q=group(tomb[0],groundT,tomb[1]);
  const W=11.6,D=12.0,h=3.57,back=-5.5,front=6.0;
  const qw=(x0,x1,z0,z1)=>wall(tomb[0]+x0,tomb[0]+x1,tomb[1]+z0,tomb[1]+z1);
  function masonry(x,z,len,orient){
    const k=Math.ceil(len/2.9), off=x*.04+z*.03;
    // Tall irregular slabs and a single wind-smoothed face behind the joints.
    box(Q,blocks[2],x,1.79,z,orient?.73:len,3.57,orient?len:.73);
    const rows=[[-.07,.63],[.63,1.81],[1.81,2.67],[2.67,3.56]];
    for(let j=0;j<rows.length;j++){
      const [y0,y1]=rows[j],count=j===0?k+1:j===2?Math.max(2,k-1):k,dw=len/count;
      const mark=i=>i===0?-len/2:i===count?len/2:-len/2+(i+(field(i+off,j*.83+x*.07,74)-.5)*.82)*dw;
      for(let i=0;i<count;i++){
        const lo=mark(i),hi=mark(i+1),u=(lo+hi)*.5,f=field(i*.77+x*.11,j*.78+z*.13,75),step=(f-.5)*.13;
        const hue=f<.25?0:f>.77?6:2;
        dressed(Q,blocks[hue],x+(orient?step:u),(y0+y1)*.50,z+(orient?u:step),orient?.86:hi-lo-.029,y1-y0-.021,orient?hi-lo-.029:.86);
      }
    }
    dressed(Q,trim,x,3.63,z,orient?1.04:len+.12,.18,orient?len+.12:1.04);
  }
  masonry(-W/2,.26,D,true);masonry(W/2,.26,D,true);masonry(0,back,W,false);
  masonry(-3.54,front,4.54,false);masonry(3.54,front,4.54,false);
  block(Q,blocks[4],0,3.22,front,3.40,.78,1.00);
  block(Q,bronze,0,3.69,front,3.85,.18,1.12);
  const groove=mat('#866350'), bead=mat('#aed0b3',.62);
  const lintel=group(tomb[0],groundT,tomb[1]);lintel.name='古墓刻岩門楣';
  dressed(lintel,blocks[1],0,3.61,6.39,4.24,.43,.37);
  for(const side of [-1,1]){
    for(let j=0;j<(side<0?3:2);j++){
      const x=(.46+j*.32)*side,y=3.68+j*.029;
      const blade=box(lintel,j===0?bronze:teal,x,y,6.597,.30-j*.048,.084,.024);
      blade.rotation.z=side*(.145+j*.11);
    }
    dressed(lintel,blocks[0],side*1.67,.38,6.06,.58,.71,.82);
    dressed(lintel,blocks[2],side*1.58,1.69,6.04,.46,1.86,.80);
    if(side<0)box(lintel,groove,-1.57,1.17,6.456,.049,.37,.016).rotation.z=.16;
    box(lintel,bronze,side*2.06,3.61,6.598,.064,.22,.03);
  }
  const disc=mesh(new T.CylinderGeometry(.22,.22,.056,20),bronze,0,3.64,6.60,lintel);disc.rotation.x=pi/2;
  const eye=mesh(new T.CylinderGeometry(.088,.088,.064,16),bead,0,3.64,6.626,lintel);eye.rotation.x=pi/2;
  // Foundation buttresses with receding carved panels. Cut one shallow relief
  // from each flank visually, rather than repeating the same jamb geometry.
  for(const side of [-1,1]){
    const x=side*4.76,zz=6.17;
    dressed(lintel,blocks[3],x,.26,zz,1.51,.53,1.24);
    dressed(lintel,blocks[2],x,1.86,zz,1.14,3.45,.97);
    dressed(lintel,blocks[4],x,3.61,zz,1.47,.28,1.14);
    const p=[x,1.86,zz+.496];
    box(lintel,groove,...p,.71,1.48,.037);
    box(lintel,blocks[3],x,1.87,zz+.521,.54,1.20,.026);
    if(side<0){
      box(lintel,bronze,x-.124,2.11,zz+.550,.068,.51,.027).rotation.z=-.22;
      box(lintel,teal,x+.031,1.97,zz+.550,.068,.365,.027).rotation.z=.48;
      box(lintel,bronze,x+.148,1.775,zz+.550,.148,.065,.027).rotation.z=-.18;
    }else{
      box(lintel,groove,x+.17,1.72,zz+.548,.039,.47,.019).rotation.z=.34;
      box(lintel,bronze,x-.086,2.10,zz+.548,.12,.049,.021).rotation.z=-.09;
    }
    for(let j=0;j<3;j++){
      const o=dressed(Q,blocks[(j+3)%8],side*(5.15+j*.51),.19+j*.074,7.27-j*.31,1.39-j*.20,.33,.82+j*.19,side*(.27+j*.31));
      o.rotation.z=(j-.85)*.12;
    }
  }
  for(let k=0;k<5;k++)dressed(Q,blocks[(k+5)%8],(k-2)*.52,.045,6.64,.50,.16,.95);

  qw(-6.25,-5.36,-5.7,6.3);qw(5.36,6.25,-5.7,6.3);qw(-6.1,6.1,-5.86,-5.08);
  qw(-6.1,-1.27,5.55,6.43);qw(1.27,6.1,5.55,6.43);
  // Roof at the rear creates a readable interior while entry court stays open.
  block(Q,blocks[5],0,3.96,-2.76,12.3,.48,5.72);
  for(let i=-3;i<=3;i++)block(Q,blocks[(i+8)%8],i*1.70,4.27,-2.76,1.68,.19,5.83);
  for(let i=-3;i<=3;i++)for(let j=0;j<(Math.abs(i)>1?3:2);j++)block(Q,minor[(i+j+8)%4],i*1.54,.045,-4.41+j*1.52,1.50,.14,1.48);
  const lid=mat('#f4cd99'), indigo=mat('#70687d');
  // Gilded anthropoid burial mask with striped lappets, beard and faience collar.
  const flame46=mat('#ffbb54',.5,{emissive:0xff7815,emissiveIntensity:2.6}),soot46=mat('#40251c'),ochre46=mat('#b14620'),mist46=mat('#1e6666'),gold46=mat('#ecac45',.42,{emissive:0xbd6314,emissiveIntensity:.248});
  const oval46=(p,m,x,y,z,a,b,c)=>{
    const o=mesh(a<.15&&y<1.66?sphere:new T.SphereGeometry(1,a<.16?7:14,a<.16?5:10),m,x,y,z,p);o.scale.set(a,b,c);return o;
  };
  function pharaoh46(p){p.add(mask48.clone());}
  dressed(Q,blocks[6],0,.283,-3.56,2.67,.46,1.57);
  dressed(Q,bronze,0,.536,-3.56,2.47,.121,1.42);
  gold46.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float edge46=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.81);
      gl_FragColor.rgb+=vec3(.234,.196,.074)*edge46;
    `);
  };
  const king46=new T.Group();Q.add(king46);king46.position.set(0,.276,-3.58);king46.scale.setScalar(.92);
  rod(king46,gold46,[0,.268,0],[0,1.752,0],.429,.67);
  for(let i=0;i<6;i++)rod(king46,i%2?mist46:bronze,[0,.5+.123*i,0],[0,.55+.123*i,0],.48+.023*i);
  pharaoh46(king46);
  for(let s of [-1,1])for(let i=0;i<8;i++){
    const n=oval46(Q,i%2?gold46:mist46,s*(.682+.231*i),2.86+.056*i,-4.467,.13,.406-i*.023,.066);
    n.rotation.z=-s*.61;
  }
  for(let j=-4;j<=4;j++)dressed(Q,bronze,j*.992,.36,-4.548,.97,.193,.31);
  function ankh46(P,x,y,z,k){
    const a=mesh(new T.TorusGeometry(.178*k,.038*k,6,18),gold46,x,y+.234*k,z,P);a.scale.y=1.32;
    box(P,gold46,x,y-.235*k,z,.084*k,.54*k,.044*k);
    box(P,gold46,x,y,z,.529*k,.067*k,.044*k);
  }
  qw(-1.38,1.38,-4.36,-2.72);
  for(const s of [-1,1]){
    block(Q,blocks[4],s*2.89,.18,1.24,1.24,.38,1.19);qw(s*2.89-.6,s*2.89+.6,.63,1.85);
    for(let j=0;j<5;j++)block(Q,blocks[(j+2)%8],s*2.89,.53+j*.53,1.24,.77,.53,.75);
    block(Q,bronze,s*2.89,3.18,1.24,1.06,.30,1.03);
    for(let j=0;j<3;j++)block(Q,blocks[j+2],s*4.30,.32+j*.20,7.25+j*.6,.9+.2*j,.25,.92,.2*s);
  }
  // Subdivide across the shoreline to shade by ACTUAL sampled basin depth.
  const wpos=[],windix=[],depths=[],N=88,RINGS=24,shore=[];
  for(let i=0;i<N;i++){
    const theta=i*tau/N,dx=Math.cos(theta)*basin.rx,dz=Math.sin(theta)*basin.rz;
    let a=0,b=1.48;
    for(let j=0;j<17;j++){
      const k=(a+b)*.5,x=basin.x+k*dx,z=basin.z+k*dz;
      if(terrain(x,z)<basin.y+.015)a=k;else b=k;
    }
    shore.push([dx*a,dz*a]);
  }
  wpos.push(basin.x,basin.y,basin.z);depths.push(basin.y-terrain(basin.x,basin.z));
  for(let j=1;j<=RINGS;j++)for(let i=0;i<N;i++){
    const f=j/RINGS,x=basin.x+shore[i][0]*f,z=basin.z+shore[i][1]*f;
    wpos.push(x,basin.y,z);depths.push(Math.max(0,basin.y-terrain(x,z)));
    const a=1+(j-1)*N+i,b=1+(j-1)*N+(i+1)%N;
    if(j===1)windix.push(0,b,a);else windix.push(a-N,b,a,a-N,b-N,b);
  }
  const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wpos,3));
  wg.setAttribute('depthHint',new T.Float32BufferAttribute(depths,1));wg.setIndex(windix);
  const time={value:0};
  const V=(...p)=>new T.Vector3(...p),waterY=basin.y;
    const mirrorRT=new T.WebGLRenderTarget(384,224,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,stencilBuffer:false});
    const mirrorCamera=new T.PerspectiveCamera(),mirrorProjection=new T.Matrix4();
    const mirrorUV=new T.Matrix4().set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
    const waterPlane=new T.Plane(),clip=new T.Vector4(),qClip=new T.Vector4();
    const waterUniforms={time:{value:0},mirror:{value:mirrorRT.texture},mirrorMatrix:{value:mirrorProjection},ready:{value:0},};

  const wm=new T.ShaderMaterial({transparent:true,depthWrite:false,extensions:{derivatives:true},uniforms:{...waterUniforms,time,deep:{value:c('#007b80')},mid:{value:c('#19b6b8')},
    shallow:{value:c('#8bdbc0')},sky:{value:c('#d6ebe3')},mist:{value:c('#edc5b4')}},
    vertexShader:`attribute float depthHint;varying float depth,fogD;varying vec3 wPos;
      void main(){depth=depthHint;wPos=position;vec4 m=modelViewMatrix*vec4(position,1.);fogD=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`uniform float time,ready;uniform sampler2D mirror;uniform mat4 mirrorMatrix;uniform vec3 deep,mid,shallow,sky,mist;varying float depth,fogD;varying vec3 wPos;
      void main(){vec2 p=wPos.xz;float d=depth,pix=max(fwidth(p.x),fwidth(p.y));
      float s1=sin(dot(p,vec2(.81,.56))+time*.34),s2=sin(dot(p,vec2(-.58,1.08))+time*.48);
      float s3=sin(dot(p,vec2(1.77,-1.34))-time*.52),s4=sin(dot(p,vec2(3.71,2.27))-time*.87);
      vec3 normal=normalize(vec3(.044*s1-.03*s2+.013*s4,1.,.059*s2-.028*s3-.018*s4));
      vec3 view=normalize(cameraPosition-wPos);float fresnel=pow(1.-clamp(dot(view,normal),0.,1.),4.);
      vec2 q=p*2.6+vec2(s1,s2)*.31;float cell=abs(sin(q.x+sin(q.y*.61+time*.26))*.76+sin(q.y+sin(q.x*.46-time*.28))*.52);
      float caustic=exp(-18.*cell)*smoothstep(.008,.052,d)*(1.-smoothstep(.45,.74,d))*(1.-smoothstep(.12,.5,pix));
      vec3 tint=mix(shallow,mid,smoothstep(.009,.27,d));tint=mix(tint,deep,smoothstep(.25,.80,d));
      tint=tint*(1.+.043*s1+.03*s2)+sky*caustic*.083;
      float ripple=sin(p.x*3.7+p.y*4.13+s1*1.02+time*.96);
      vec4 mirrorPos=mirrorMatrix*vec4(wPos,1.);
      vec2 st=mirrorPos.xy/max(.001,mirrorPos.w)+.066*normal.xz;
      vec3 reflected=texture2D(mirror,clamp(st,.002,.998)).rgb;
      tint=mix(tint,mix(sky,reflected*vec3(.72,.99,.95),ready*step(.001,mirrorPos.w)*(1.-smoothstep(65.,84.,length(cameraPosition-wPos)))),(.33+.432*fresnel)*smoothstep(.008,.22,d));
      float glitter=sin(14.3*p.x+7.4*p.y+2.83*ripple+s2*9.+time*.85);
      tint+=vec3(.32,.39,.44)*smoothstep(.8,1.,glitter)*smoothstep(.51,.98,ripple)*(.59+.4*s2)*(1.-smoothstep(.15,.56,pix));
      tint+=vec3(.07,.13,.125)*exp(-abs(d-.086+.029*s2)*41.);
      vec3 reflection=reflect(-view,normal);float sparkle=pow(max(0.,dot(reflection,normalize(vec3(-.66,.60,.34)))),44.);
      tint+=vec3(.97,.76,.52)*sparkle*.22;
      float edge=(1.-smoothstep(.003,.044,d))*.24;
      tint=mix(tint,shallow,edge);
      gl_FragColor=vec4(mix(tint,mist,1.-exp(-fogD*fogD*.00005184)),mix(.17,.98,smoothstep(.0,.22,d)));
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`});
  const water=mesh(wg,wm);water.name='綠洲｜淺水深度與流動水光';
    const wDispose=wm.dispose.bind(wm);wm.dispose=()=>{mirrorRT.dispose();wDispose();};
    const lastEye=V(999,999,999),lastLook=new T.Quaternion(),lakeBox=new T.Box3(V(basin.x-34,.2,basin.z-27),V(basin.x+34,.4,basin.z+27)),visibleLake=new T.Frustum(),pv=new T.Matrix4();
    let lastAspect=0,lastT=-1;
    function reflectLake(cam,renderer){
      if(!renderer?.setRenderTarget||!cam?.isPerspectiveCamera||cam.position.y<=waterY+.05)return;
      const away46=Math.hypot(cam.position.x-basin.x,cam.position.z-basin.z);
      if(away46>115){waterUniforms.ready.value=0;return;}
      cam.updateMatrixWorld();
      if(!visibleLake.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(lakeBox))return;
      if(waterUniforms.ready.value&&lastAspect===cam.aspect&&time.value-lastT<.047&&lastEye.distanceToSquared(cam.position)<.36&&Math.abs(lastLook.dot(cam.quaternion))>.99999)return;
      if(waterUniforms.ready.value&&lastEye.distanceToSquared(cam.position)<.01&&Math.abs(lastLook.dot(cam.quaternion))>.999996&&lastAspect===cam.aspect&&time.value-lastT<.105)return;
      lastEye.copy(cam.position);lastLook.copy(cam.quaternion);lastAspect=cam.aspect;lastT=time.value;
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

  function palm(x,z,h,angle){
    const a=group(x,terrain(x,z)-.13,z);
    const k=range(.70,1.2),bend=range(.27,1.04)*1.64,dx=Math.cos(angle)*bend,dz=Math.sin(angle)*bend;
    const id=Math.floor(x*32+z*19),coA=Math.cos(angle),siA=Math.sin(angle);
    const arc=t=>[dx*t*(1.74-.74*t)-.67*siA*Math.sin(pi*t),dz*t*(1.74-.74*t)+.67*coA*Math.sin(pi*t)];
    const xyz=[],rgb=[],idx=[],N=10;
    const umber=c('#825037'),straw=c('#d89e63');
    function collar(t,swell,tone,tag){
      const [cx,cz]=arc(t),r=(.23+.107*(1-t)**3+.065*sm(.75,1,t))*k;
      const base=xyz.length/3;
      for(let i=0;i<N;i++){
        const u=i*tau/N+angle,chip=fieldHash(i,id,tag);
        const rr=r*(swell+.121*(chip-.5));
        xyz.push(cx+rr*Math.cos(u),h*t+.053*Math.sin(2*u+tag*1.4)+.025*(chip-.5),cz+rr*Math.sin(u));
        umber.clone().lerp(straw,tone*(.62+.38*chip)).toArray(rgb,rgb.length);
        if(base){const n=base+i,b=base+(i+1)%N;idx.push(n-N,n,b-N,b-N,n,b);}
      }
    }
    collar(-.03,1.29,.38,0);
    for(let j=0,t=0;t<1;j++){
      const gap=Math.min(1-t,(.163+.206*fieldHash(id,j,74))/h);
      t+=gap;
      collar(t-gap*.48,1.04,.59,j);collar(t-gap*.15,1.06+.102*fieldHash(id,j,5),.95,j);
      collar(t,.977,.19,j);
    }
    const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(xyz,3));bg.setAttribute('color',new T.Float32BufferAttribute(rgb,3));bg.setIndex(idx);bg.computeVertexNormals();
    mesh(bg,bark,0,0,0,a);
    for(let j=0;j<15;j++){
      const th=j*2.39996+angle+(j<10?range(-.17,.17):.18*fieldHash(j,id,6));
      const order=j<5?0:j<10?1:2;
      const len=(j<10?range(2.5,4.5):1.39+fieldHash(j,id,78))*k*(order===0?.91:1);
      const arch=t=>h+Math.sin(t*pi*(.99-order*.18))*(1.02+order*.48)*k-t*t*(1.86-order*.84+.32*fieldHash(j,id,21))*k;
      const p=[],indices=[];
      for(let l=0;l<=12;l++){
        const t=l/12,w=.312*Math.sin(pi*t)**.78*(.92+.24*(l%2))*k;
        const y=arch(t);
        const xx=dx+Math.cos(th)*len*t,zz=dz+Math.sin(th)*len*t;
        p.push(xx+w*Math.sin(th),y-.18*Math.sin(pi*t),zz-w*Math.cos(th),xx,y+.11*Math.sin(pi*t),zz,xx-w*Math.sin(th),y-.22*Math.sin(pi*t),zz+w*Math.cos(th));
        let l2=l*3;if(l)indices.push(l2-3,l2,l2-2,l2-2,l2,l2+1,l2-2,l2+1,l2-1,l2-1,l2+1,l2+2);
      }
      const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(p,3));fg.setIndex(indices);fg.computeVertexNormals();
      const lmat=leaf[order===0?(j%2?0:4):order===1?(j%2?1:2):(j%2?2:3)];lmat.side=T.DoubleSide;
      mesh(fg,lmat,0,0,0,a);
      const feathers=[],fi=[],co=Math.cos(th),si=Math.sin(th);
      for(let n=2;n<10;n++)for(const s of [-1,1]){
        const t=n/12,w=Math.sin(pi*t)*k*(1.05-.13*order),zlen=len*t,py=arch(t);
        const x=dx+co*zlen,z=dz+si*zlen,f=feathers.length/3;
        const p=(d,b,e)=>[x+co*d-si*b*s,py+e,z+si*d+co*b*s];
        feathers.push(...p(-.16,w*.17,-.02),...p(.08,w*.22,.01),...p(.35,w*.72,-.13),...p(.45,w*(.83+.19*fieldHash(j,n,id)),w*(-.31-.15*fieldHash(n,j,id))),...p(.19,w*.71,-.19));
        fi.push(f,f+1,f+2,f,f+2,f+4,f+4,f+2,f+3);
      }
      const fgeo=new T.BufferGeometry();fgeo.setAttribute('position',new T.Float32BufferAttribute(feathers,3));fgeo.setIndex(fi);fgeo.computeVertexNormals();mesh(fgeo,lmat,0,0,0,a);
    }
    for(let i=0;i<4;i++){const k=i*tau/4,o=mesh(sphere,rust,dx+Math.cos(k)*.40,h-.29,dz+Math.sin(k)*.40,a);o.scale.set(.22,.27,.23)}
    disk(x,z,.4);
  }
  for(let i=0;i<22;i++){
    const t=i*tau/22+range(-.12,.12),rr=range(1.16,1.41);
    const x=basin.x+Math.cos(t)*basin.rx*rr,z=basin.z+Math.sin(t)*basin.rz*rr;
    if(distPath(x,z)>3.6&&Math.hypot(x-oasis[0]+10*xSide,z-oasis[1]-11)>9)palm(x,z,range(4.9,8.2),t*.8+range(0,2));
  }

  const beachRock=new T.IcosahedronGeometry(1,1);
  const beachP=beachRock.attributes.position;
  for(let i=0;i<beachP.count;i++){
    const x=beachP.getX(i),y=beachP.getY(i),z=beachP.getZ(i);
    beachP.setXYZ(i,x*(1-.21*y)+.13*z,.69*Math.tanh(1.8*y)+.14*x,z*(1+.19*x));
  }
  beachRock.computeVertexNormals();
  function stone(x,z,k,i,trimY=-.12){
    const shoreRock=basinR(x,z)<1.45;
    const o=mesh(shoreRock?beachRock:sphere,rockM[i%5],x,terrain(x,z)+k*.23+trimY,z);
    o.scale.set(k*range(.8,1.23),k*range(.54,.82),k*range(.77,1.40));
    o.rotation.set(range(-.26,.26),range(0,tau),range(-.4,.44));if(k*.23+trimY+o.scale.y>.8)late70.push({x,z,r:(o.scale.x+o.scale.z)*.46});return o;
  }
  // The escarpment is a single eroded profile with inclined sediment bands,
  // not a pile of round stacked primitive rocks.
  const sedimentMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  function outcrop(x,z,s){
    const a=group(x,terrain(x,z)-.57,z),th=range(0,tau),P=[],C=[],I=[];
    const rings=[[0,1.07],[.29,1.0],[1.14,.87],[1.62,.84],[2.01,.83],[2.15,.72],
      [3.08,.68],[3.21,.60],[4.18,.57],[4.39,.49],[5.22,.40],[5.64,.12],[5.76,0]];
    const sediment=['#ae776c','#c18c75','#daaa88','#bc806c','#cf927b','#e6b795','#c08676',
      '#d99d83','#b98074','#d9a48b','#efbb98','#e6af90','#e6af90'].map(c);
    for(let k=0;k<rings.length;k++){
      const [y,r]=rings[k];for(let j=0;j<17;j++){
        const f=j*tau/17,v=(1+.15*Math.cos(f*3+th)+.11*Math.sin(f*5+th*.4)+.04*Math.sin(f*9+k*.21))*r;
        P.push(s*(Math.cos(f)*v*6.38+Math.sin(k*.28+th)*k*.10),s*(y+(.35*Math.sin(f*3+th)+.23*Math.sin(f*7+k*.35))*r)-(k===0?10:0),s*(Math.sin(f)*v*4.28+Math.cos(k*.38+th)*k*.10));
        const hue=sediment[k].clone().multiplyScalar(.94+.12*Math.sin(f*7+th)*Math.cos(f*4));
        C.push(hue.r,hue.g,hue.b);
        if(k>0){let m=k*17+j,n=k*17+(j+1)%17;I.push(m-17,m,n-17,m,n,n-17)}
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();const o=mesh(geo,sedimentMat,0,0,0,a);o.rotation.y=th;rock70.push([x,z,a.position.y,th,P]);
    for(let j=0;j<6;j++){const a=tau*j/6,b=range(3,6)*s;stone(x+Math.sin(a)*b,z+Math.cos(a)*b,s*range(.74,1.24),j)}
    disk(x,z,3.7*s);
  }
  const ridges=[[-90,-62],[-83,35],[-70,81],[67,-80],[87,-59],[87,1],[82,77],[-33,-91]];
  ridges.forEach(([x,z])=>{const a=x+range(-6,6),b=z+range(-7,7),k=range(.96,1.75);if(distPath(a,b)>9*k&&!royal.busy(a,b,6*k)){
      // Retreat from the palm roots without changing the number of RNG draws.
      const shift=Math.max(0,31+8*k-Math.hypot(a-basin.x,b-basin.z)),west=a+Math.sign(a)*shift;
      const cx=distPath(west,b)>9*k?west:a;
      // Leave enough room for the broad base as well as the collision disk.
      if(caravan(cx,b)<10*k){if(!royal.busy(86*Math.sign(cx),Math.max(-96,b),6*k))outcrop(86*Math.sign(cx),Math.max(-96,b),k)}
      else if(!royal.busy(cx,b,6*k))outcrop(cx,b,k);
    }});
  const iw=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),minor[2],540);
  const dummy=new T.Object3D();
  function inst(obj,i,x,z,w,h,d,y=0){dummy.position.set(x,terrain(x,z)+y,z);dummy.rotation.set(range(-.14,.14),range(0,tau),range(-.16,.16));dummy.scale.set(w,h,d);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix)}
  for(let i=0,j=0;i<iw.count&&j<2400;j++){
    const x=range(-109,109),z=range(-104,108),scale=range(.10,.59);
    if(basinR(x,z)<.98||distPath(x,z)<1.6||Math.max(Math.abs(x-pyramid[0]),Math.abs(z-pyramid[1]))<HP+4||royal.busy(x,z,-1)||ellipse(x-tomb[0],z-tomb[1],9,9)<1)continue;
    const dx=caravan(x,z)<2?4*xSide:0;
    inst(iw,i++,x+dx,z,scale,scale*.55,scale*.59,-scale*.12);
  }
  iw.instanceMatrix.needsUpdate=true;g.add(iw);
  const rush=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}),rp=[],rc=[],ri=[],lift65=[];
  const leafA=c('#4e7550'),leafB=c('#c0b276'),tipColor=c('#e3d1a2');
  function reedBlade(x,z,h,ang,w,bend){
    const density=field(x*.18,z*.15,12);
    if(density<.35)return;
    h*=.28+.68*sm(.28,.8,density);
    const y=terrain(x,z)-.036,sn=Math.sin(ang),cs=Math.cos(ang),f=rp.length/3;
    for(let i=0;i<=4;i++){
      const t=[0,.36,.72,.935,1][i],B=bend*t*t,H=y+h*t,ww=w*[1.24,1.07,.775,.55,.14][i],xc=x+cs*B,zc=z+sn*B;
      const leafCol=leafA.clone().lerp(leafB,t*.77);
      for(let j of [-1,1]){rp.push(xc+ww*sn*j,H,zc-ww*cs*j);lift65.push(h*t);rc.push(leafCol.r,leafCol.g,leafCol.b)}
      if(i){const a=f+i*2;ri.push(a-2,a-1,a,a,a-1,a+1)}
    }
  }
  function seedHead(x,z,h,a){
    const density=field(x*.18,z*.15,12);
    if(density<.35)return;
    reedBlade(x,z,h,a,.024,.17);
    h*=.28+.68*sm(.28,.8,density);
    const y=terrain(x,z)-.036,cs=Math.cos(a),sn=Math.sin(a),l=h*.19;
    const x1=x+cs*.16,z1=z+sn*.16,k=rp.length/3;
    for(let j=0;j<6;j++){
      const t=j/5,r=.043*Math.sin(pi*t)**.55;
      lift65.push(h,h);rp.push(x1-r*sn,y+h-l*.45+t*l,z1+r*cs,x1+r*sn,y+h-l*.45+t*l,z1-r*cs);
      for(let s=0;s<2;s++)rc.push(tipColor.r,tipColor.g,tipColor.b);
      if(j)ri.push(k+2*j-2,k+2*j-1,k+2*j,k+2*j,k+2*j-1,k+2*j+1);
    }
  }
  for(let cluster=0;cluster<34;cluster++){
    const n=Math.floor(cluster*N/34+range(-.45,.45)+N)%N;
    const [sx,sz]=shore[n],r=range(1.04,1.20),x=basin.x+sx*r,z=basin.z+sz*r;
    if(distPath(x,z)<2.65)continue;
    // Confine the dense reeds to selected shores and keep clear turquoise coves.
    if(cluster%8===5||cluster%9===3)continue;
    for(let i=0;i<range(7,14);i++){
      const a=tau*i/10+range(.01,.7),d=range(.07,.68),xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;
      reedBlade(xx,zz,range(.482,.855),a,.031,range(.15,.54));if(i%5===0)seedHead(xx,zz,range(.79,1.28),a);
    }
    if(cluster%3===2||cluster%8===1){
      const k=range(.47,1.18);
      // A half-submerged anchor, a wetter low fragment and a dry slab upbank.
      // Repetition gives the shore rhythm without a continuous ring of stones.
      stone(basin.x+sx*.992,basin.z+sz*.992,k,cluster,-.15);
      stone(basin.x+sx*1.03-.38,basin.z+sz*1.018-.23,k*.65,cluster+1,-.19);
      stone(x+sx*.030,z+sz*.030,k*.74,cluster+3,-.13);
      if(cluster%4===1)stone(basin.x+sx*.94,basin.z+sz*.94,k*.47,cluster+3,-.17);
    }
  }
  const rgeo=new T.BufferGeometry();rgeo.setAttribute('position',new T.Float32BufferAttribute(rp,3));
  rgeo.setAttribute('color',new T.Float32BufferAttribute(rc,3));rush.customProgramCacheKey=()=>'stem65';
  rush.onBeforeCompile=sh=>{
    sh.vertexShader='attribute float grassLift65;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float tilt65=smoothstep(.07,.98,viewMatrix[1].z);
      transformed.xz+=vec2(viewMatrix[2].x,-viewMatrix[0].x)*grassLift65*.84*tilt65;
      transformed.y-=.57*grassLift65*tilt65;`);
  };
  rgeo.setAttribute('grassLift65',new T.Float32BufferAttribute(lift65,1));
  rgeo.setIndex(ri);rgeo.computeVertexNormals();const reeds=mesh(rgeo,rush);reeds.name='濕地香蒲與細蘆葦';
  // Recognizable half-buried animal-headed sentries, with chipped-looking staggered plinths.
  function statue(x,z,rot,k){
    const a=group(x,terrain(x,z)-.45,z);a.rotation.y=rot;a.scale.setScalar(k);
    const A=blocks[2],B=blocks[4],C=blocks[5];
    block(a,C,0,.29,0,2.60,.56,1.89);block(a,A,0,.81,0,2.05,.61,1.45);
    block(a,B,0,1.77,0,1.55,1.55,1.13);block(a,A,0,2.71,.04,1.30,.74,1.18);
    block(a,C,0,2.82,.73,.89,.53,.83);
    for(let s of [-1,1]){
      const eye=mesh(sphere,teal,s*.30,2.905,.63,a);eye.scale.set(.11,.073,.083);
      block(a,B,s*.42,3.38,-.003,.28,.81,.43).rotation.z=-s*.16;
      block(a,B,s*.55,1.37,.44,.36,1.13,.5);
    }
    block(a,bronze,0,2.13,.581,1.19,.115,.033);
    disk(x,z,.93*k);
  }
  for(let s of [-1,1]){
    const tx=tomb[0]+s*5.3,tz=tomb[1]+7.87;if(distPath(tx,tz)>1.7)statue(tx,tz,s*.11,.62);
  }
  // Lanterns and route markers provide landmarks through haze, without walls of visual clutter.
  const bloom=mat('#f5c967',.64,{emissive:0xffa635,emissiveIntensity:.82});
  const lampShell=mat('#976b54');
  function lamp(parent,x,y,z,h=.77){
    block(parent,lampShell,x,y,z,.195,h,.195);
    block(parent,bronze,x,y+h*.5,z,.48,.079,.48);
    block(parent,bloom,x,y+h*.5+.22,z,.31,.43,.31);
    block(parent,bronze,x,y+h*.5+.46,z,.41,.088,.41);
  }
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i];if(basinR(x+2.27,z)<1.08)continue;
    const s=i%2===0?2.7:-2.7;
    const foot=footing44(x+s,z,.87,.75),a=group(x+s,foot.hi-.089,z);
    seat44(a,foot.lo,.78,.68);
    block(a,minor[i%4],0,.13,0,.83,.23,.71);block(a,rust,0,.35,0,.53,.27,.48);
    lamp(a,0,.76,0,.59);
    const flag=box(a,teal,0,1.16,.30,.27,.049,.31);flag.rotation.y=i%3*.22;
  }
  // Keep the approach polyline unchanged. At sharp turns, face the
  // incoming and outgoing lanes together so a post cannot graze a walker.
  const turn=Math.atan2(stoneGate[0]-path[2][0],stoneGate[1]-path[2][1]);
  const approach=Math.atan2(spawn[0]-stoneGate[0],spawn[1]-stoneGate[1]);
  const gateAngle=Math.abs(turn)>1.09?(turn+approach)*.5:0;
  function entryArch(x,z){
    const a=group(x,terrain(x,z)-.03,z);a.rotation.y=z>0?gateAngle:0;
    for(let s of [-1,1]){
      for(let j=0;j<7;j++)block(a,blocks[(j+2)%8],s*3.55,(j+.5)*.54,0,1.19,.54,1.35);
      block(a,bronze,s*3.55,3.74,0,1.46,.17,1.60);
      lamp(a,s*2.18,.46,.44);
    }
    block(a,blocks[1],0,4.02,0,8.57,.57,1.50);block(a,blocks[4],0,4.43,0,8.95,.25,1.68);
    for(let i=-6;i<=6;i++)box(a,i%2?teal:bronze,i*.54,4.04,.771,.22,.21,.03).rotation.z=pi/4;
  }
  entryArch(stoneGate[0],stoneGate[1]);entryArch(end[0],end[1]);
  const camp=[oasis[0]-10*xSide,oasis[1]+11],a=group(camp[0],terrain(...camp)-.02,camp[1]);
  a.rotation.y=xSide*.45;
  const cloth=[mat('#cb795f',.95,{side:T.DoubleSide}),mat('#f3cd91',.93,{side:T.DoubleSide}),mat('#63a19a',.92,{side:T.DoubleSide})], wood=mat('#895d4e');
  const canvasTones=['#c67c60','#d9896c','#b96c58','#f0c88b','#e0ae76','#f6d39a','#7faaa0'].map(c);
  const canvasM=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.97});
  const rope=mat('#d9bb8f');
  function canvasTent(x,z){
    const v=[],col=[],ids=[],NX=16,NZ=19;
    for(let side of [-1,1]){
      const off=v.length/3;
      for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){
        const t=i/NX,w=j/NZ,l=w*2-1;
        const xx=x+side*2.49*t+.069*Math.sin(w*tau*1.76)*t*t;
        const crease=.022*Math.cos(w*56+t*7)+.035*Math.sin(w*20+t*1.4);
        const yy=2.66-2.37*t+.17*Math.sin(pi*t)-.19*(1-l*l)*(.32+Math.sin(pi*t)) + crease*Math.sin(pi*t);
        const zz=z+1.83*l+.095*Math.sin(t*pi)*(side*.18+.82*l);
        const stripe=Math.abs(l)>.84||i===NX,c0=stripe?canvasTones[6]:canvasTones[(side===1?0:3)+(Math.floor(j/3)+2)%3];
        v.push(xx,yy,zz);col.push(c0.r,c0.g,c0.b);
        if(i&&j){let d=off+j*(NX+1)+i,n=d-NX-1;ids.push(n-1,d-1,n,n,d-1,d);}
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ids);geo.computeVertexNormals();mesh(geo,canvasM,0,0,0,a);
    for(const sign of [-1,1]){
      rod(a,wood,[x,.02,z+sign*1.84],[x,2.67,z+sign*1.84],.083,.065);
      for(const h of [-1,1]){
        const xx=x+h*2.54;
        rod(a,rope,[xx,.31,z+sign*1.78],[xx+h*.84,.064,z+sign*2.49],.024);
        rod(a,wood,[xx+h*.84,.037,z+sign*2.49],[xx+h*.84,.30,z+sign*2.46],.041);
      }
    }
    rod(a,cloth[2],[x,2.66,z-1.89],[x,2.66,z+1.89],.07);
    for(let j=0;j<3;j++)dressed(a,j%2?wood:blocks[4],x-1.8+j*.50,.23,z+2.43,.43,.43,.49);
  }
  for(let u of [-1,1])canvasTent(u*3.6,u===1?1:0);
  function ceramic(xx,zz,height,color){
    const q=[[0,0],[.22,0],[.36,.10],[.43,.40],[.40,.67],[.29,.79],[.24,.84],[.25,.94],[.30,.94],[.29,1],[.21,1],[.20,.89],[.19,.86],[.10,.75]];
    const jar=new T.LatheGeometry(q.map(([r,y])=>new T.Vector2(r*height,y*height)),14);
    mesh(jar,color,xx,0,zz,a);
    const d=new T.TorusGeometry(height*.368,height*.023,6,18);d.rotateX(pi/2);mesh(d,teal,xx,.71*height,zz,a);
  }
  ceramic(-.97,2.08,.99,terracotta);ceramic(-.31,2.18,.69,blocks[1]);ceramic(1.27,2.07,.81,rust);
  dressed(a,cloth[2],.15,.028,2.76,2.79,.041,1.48,.11);
  for(let j=-3;j<=3;j++)dressed(a,j%2===0?bronze:cloth[0],.15,.058,2.76+j*.21,2.59,.010,.044,.10);
  for(let i=0;i<10;i++){const t=i*tau/10;const o=mesh(sphere,rockM[i%5],Math.cos(t)*.72,.17,4+Math.sin(t)*.72,a);o.scale.set(.27,.18,.21)}
  for(let i=0;i<4;i++)block(a,wood,.17*Math.sin(i),.15,4+.10*Math.cos(i),.76,.17,.16,i*.73);
  for(let j=0;j<3;j++){
    const x=range(-2.0,2.0),z=range(5.8,7.5),o=mesh(new T.TorusGeometry(.57,.075,8,24),wood,x,.65,z,a);
    o.rotation.set(range(-.15,.15),range(-.35,.35),range(-.5,.5));
    for(let k=0;k<5;k++){const angle=k*pi/5;rod(a,wood,[x+Math.sin(angle)*.52,.65+Math.cos(angle)*.52,z],[x-Math.sin(angle)*.52,.65-Math.cos(angle)*.52,z],.027);}
  }
  // Fit the full footprint on the same triangles the player walks on.
  function footing44(x,z,w,d){
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
      const y=terrain(x+w*(i/16-.5),z+d*(j/16-.5));
      lo=Math.min(lo,y);hi=Math.max(hi,y);
    }
    return {x,z,lo,hi};
  }
  function seat44(a,lo,w,d){
    const bottom=lo-a.position.y-.19;
    box(a,blocks[6],0,(.055+bottom)*.5,0,w,.055-bottom,d);
  }
  const pillar=[passage[0]-5*xSide,passage[1]-5],placed44=[];
  for(let j=0;j<5;j++){
    const ox=pillar[0]+j*range(4.0,4.7),oz=pillar[1]+range(-.6,.6);
    if(Math.hypot(ox-tomb[0],oz-tomb[1])<11||distPath(ox,oz)<2.25)continue;
    let fit=null,best=Infinity;
    for(let k=0;k<56;k++){
      const r=.54*Math.sqrt(k),x=ox+r*Math.cos(2.4*k),z=oz+r*Math.sin(2.4*k);
      if(distPath(x,z)<2.38||Math.hypot(x-tomb[0],z-tomb[1])<12||placed44.some(p=>Math.hypot(p.x-x,p.z-z)<3.03)||solid.some(p=>p.r>0&&Math.hypot(p.x-x,p.z-z)<p.r+1.18))continue;
      const v=footing44(x,z,1.89,1.72),cost=v.hi-v.lo+.155*r;
      if(cost<best){fit=v;best=cost;}
      if(best<.24)break;
    }
    if(!fit||fit.hi-fit.lo>1.15)continue;
    placed44.push(fit);
    const {x,z,lo,hi}=fit,a=group(x,hi-.16,z);
    seat44(a,lo,1.76,1.56);
    block(a,blocks[3],0,.17,0,1.83,.33,1.64);
    box(a,bronze,0,2.26,0,.891,.13,.891,.06);
    dressed(a,blocks[2],0,.38,0,1.15,.16,1.11);
    block(a,blocks[4],0,1.28,0,.77,2.20,.79,.06);
    const t=mesh(new T.ConeGeometry(.753,.79,4),blocks[0],0,2.68,0,a);t.rotation.y=pi/4+.06;
    for(let j=0;j<5;j++)box(a,j%2===0?teal:bronze,0,.63+j*.30,.407,.24,.076,.026).rotation.z=j%2?pi/4:0;
    disk(x,z,.86);
  }
  const edge=(x,z)=>x>bounds[0]+.2&&x<bounds[1]-.2&&z>bounds[2]+.2&&z<bounds[3]-.2;
  const solidAt=(x,z,mob=.265)=>solid.some(o=>o.r!=null?(o.r>0&&Math.hypot(o.x-x,o.z-z)<o.r+mob):(x>o.x0-mob&&x<o.x1+mob&&z>o.z0-mob&&z<o.z1+mob))||bulk70.some(b=>inBulk(b,x,z,mob));
  function walkable(x,z){
    if(!edge(x,z)||solidAt(x,z))return false;
    if(terrain(x,z)<basin.y-.07&&basinR(x,z)<1.0)return false;
    const h=terrain(x,z),s=Math.max(Math.abs(terrain(x+.50,z)-h),Math.abs(terrain(x-.50,z)-h),Math.abs(terrain(x,z+.50)-h),Math.abs(terrain(x,z-.50)-h));
    return s<.46;
  }
  const landmarks=[
    {name:'風沙石門',x:spawn[0],z:spawn[1]},
    {name:'商隊遺營',x:camp[0],z:camp[1]},
    {name:'回音綠洲',x:path[2][0],z:path[2][1]},
    {name:'日影石柱',x:passage[0],z:passage[1]},
    {name:'沉砂金字塔',x:pyramid[0],z:pyramid[1]+HP+7},
    {name:'古墓前庭',x:tomb[0],z:tomb[1]+9},
    {name:'歸途石門',x:end[0],z:end[1]}
  ];
  // Turquoise inlay and fan-shaped solar reliefs on the two distinct portals.
  const lapis=mat('#814725'),night=mat('#70402b'),gilt=mat('#e9b257',.57,{emissive:0xc47422,emissiveIntensity:.19}),gem=mat('#377875',.68);
  const rosette=(parent,x,y,z,s)=>{
    for(const [r,d,m] of [[1,0,lapis],[.85,.028,gilt],[.68,.062,teal],[.33,.092,gem]]){
      const o=mesh(cyl,m,x,y,z+d,parent);o.scale.set(s*r,.07,s*r);o.rotation.x=pi/2;
    }
    for(let j=0;j<12;j++){
      const t=j*tau/12;box(parent,gilt,x+Math.sin(t)*s*.57,y+Math.cos(t)*s*.57,z+.104,.064*s,.39*s,.029).rotation.z=-t;
    }
  };
  // Recessed inner jambs catch progressively less light.
  const sandstoneShadow=mat('#87614b'),inset=mat('#67412d');
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const r=1.553+.078*j,b=6.83-.58*j,tone=[blocks[2],sandstoneShadow,inset][j];
      dressed(lintel,tone,side*r,1.40,b,.41,2.98,.55);
      dressed(lintel,tone,side*r,.265,b,.54,.44,.61);
      dressed(lintel,tone,side*r,2.71,b,.55,.27,.62);
      if(side>0)dressed(lintel,tone,0,2.98,b,2*r+.48,.26,.53);
    }
  }
  box(Q,sandstoneShadow,0,1.95,-4.92,10.6,3.68,.14);
  for(let j=-4;j<=4;j++)dressed(Q,blocks[(j+6)%7],j*1.166,1.935,-4.749,1.16,3.51,.181);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const X=s*(1.59+j*1.09);
      ankh46(Q,X,1.77,-4.589,.74);
      for(let n=0;n<4;n++)rod(Q,n%2?ochre46:mist46,[X-.29,2.38+n*.156,-4.60],[X+.21-n*.052,2.38+n*.156,-4.60],.029);
      for(let n=-2;n<=2;n++)oval46(Q,n%2?ochre46:mist46,X+n*.115,.929,-4.595,.083,.333,.049).rotation.z=-n*.36;
      box(Q,bronze,X+s*.46,1.91,-4.589,.044,3.29,.04);
    }
    for(const z of [-3.01,-.45]){
      const x=s*3.91;
      block(Q,blocks[3],x,.29,z,1.03,.52,1.03);
      rod(Q,blocks[1],[x,.48,z],[x,3.53,z],.35,.401);late70.push({x:tomb[0]+x,z:tomb[1]+z,r:.52});
      for(const Y of [.64,.83,2.94,3.21,3.46])rod(Q,gilt,[x,Y,z],[x,Y+.078,z],.448);
      block(Q,ochre46,x,3.57,z,1.2,.27,1.22);
    }
    block(Q,night,s*1.96,.38,-3.13,.56,.71,.56);
    rod(Q,bronze,[s*1.96,.73,-3.13],[s*1.96,1.13,-3.13],.21,.37);
    for(let k=-1;k<=1;k++){
      const f=mesh(new T.ConeGeometry(.122,k===0?.561:.347,8),flame46,s*1.96+k*.107,k===0?1.336:1.224,-3.13,Q);f.rotation.z=-k*.22;
    }
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      oval46(Q,j%2?gold46:mist46,s*3.91+.39*Math.sin(a),3.182,-.45+.39*Math.cos(a),.115,.286,.115);
    }
    for(let j=0;j<6;j++){
      box(lintel,j%2?teal:gilt,s*1.65,.87+j*.331,6.53,.237,.172,.074).rotation.z=j*.6;
    }
    for(let j=0;j<4;j++){
      dressed(lintel,blocks[j],s*(2.86+j*.256),3.67-j*.167,6.33,.327,.51,.59);
    }
    dressed(lintel,inset,s*3.19,1.85,6.54,.93,2.39,.13);
    rosette(lintel,s*3.19,2.22,6.63,.288);
    for(let j=-1;j<=1;j++)box(lintel,gilt,s*3.19+j*.212,1.29,6.637,.079,.51-Math.abs(j)*.21,.07);
    for(let j=0;j<5;j++)box(Q,lapis,s*(1.58+j*.67),.133,-1.12,.48,.025,.207);
  }
  rosette(lintel,0,3.35,6.67,.234);

  block(lintel,blocks[5],0,4.03,6.06,12.61,.46,1.51);
  block(lintel,bronze,0,4.31,6.05,12.87,.121,1.65);
  for(let i=-17;i<=17;i++)box(lintel,i%3===0?teal:gilt,i*.35,4.036,6.827,.224,.226,.045).rotation.z=pi/4;
  for(let i=0;i<7;i++)for(let j=-1;j<=1;j++){
    let z=-1.039+i*1.101;
    dressed(Q,blocks[(j+3*i+8)%7],j*1.27,.068,z,1.255,.162,1.083);
  }
  // Different silhouettes from the gate, desert ridge and oasis. All
  // foreground clusters use the actual indexed ground and preserve the route.
  for(const side of [-1,1]){
    const x=spawn[0]+side*(side===xSide?5.8:12.3),z=spawn[1]-6.6;
    if(distPath(x,z)>3.15){
      const fit=footing44(x,z,1.85,1.62),gatefoot=group(x,fit.hi-.11,z);
      seat44(gatefoot,fit.lo,1.72,1.5);
      for(let j=0;j<3;j++)dressed(gatefoot,blocks[2+j],0,.16+j*.36,0,1.78-j*.23,.39,1.54-j*.21);
      const H=side===xSide?3.31:1.71;
      dressed(gatefoot,blocks[6],0,1+H/2,0,.86,H,.86);
      for(let j of [-1,1])box(gatefoot,teal,j*.32,1+H/2,.435,.048,H-.16,.025);
      dressed(gatefoot,bronze,0,1.08+H,0,1,.16,1);
      mesh(new T.ConeGeometry(.69,.78,4),trim,0,1.53+H,0,gatefoot).rotation.y=pi/4;
      disk(x,z,.76);
    }
    const x0=tomb[0]+side*4.34;
    for(let j=0;j<3;j++){
      const z0=tomb[1]+9.5+j*3.7,X=x0+j*.31*side;
      if(distPath(X,z0)<1.73)continue;
      const q=group(X,terrain(X,z0),z0);
      block(q,blocks[5],0,.16,0,1.09,.45,1.1);
      block(q,blocks[2],0,.79,0,.82,.84,.82);
      lamp(q,0,1.35,0,.42);disk(X,z0,.59);
    }
  }
  // Seeded drifts of date palms behind the water. Keep both coves open.
  for(let j=0;j<9;j++){
    const t=3.91+.68*(j%3)+range(-.19,.17),r=range(1.32,1.77);
    const x=basin.x+Math.cos(t)*basin.rx*r,z=basin.z+Math.sin(t)*basin.rz*r;
    if(distPath(x,z)>3.75&&!solidAt(x,z,2.1))palm(x,z,range(5.2,9.6),j*2.06);
  }
  // A pair of long, stitched pennants and gilded stonework mark the return route.
  for(const [X,Z] of [end,stoneGate]){
    const door=group(X,terrain(X,Z)-.03,Z);door.rotation.y=Z>0?gateAngle:0;
    rosette(door,0,4.24,.823,Z<0?.82:.56);
    for(let side of [-1,1]){
      const x=side*3.55;
      dressed(door,teal,x,2.39,.70,.67,2.36,.094);
      for(let j=0;j<4;j++){
        box(door,bronze,x,1.6+j*.47,.782,.24,.24,.04).rotation.z=pi/4;
        for(let s of [-1,1])box(door,trim,x+s*.29,1.6+j*.47,.78,.034,.49,.04);
      }
      for(let j=0;j<3;j++)dressed(door,blocks[2+j],x,4.65+j*.19,0,1.5-.25*j,.234,1.56-.23*j);
      mesh(new T.ConeGeometry(.68,.75,4),bronze,x,5.49,0,door).rotation.y=pi/4;
      const ax=side*5.64;
      rod(door,bronze,[ax,0,.28],[ax,5.9,.28],.06);
      rod(door,bronze,[ax-side*.19,5.51,.28],[ax+side*1.39,5.51,.28],.058);
      const pos=[],ix=[],cs=[];
      for(let j=0;j<=12;j++)for(let k=0;k<=7;k++){
        const t=j/12,l=k/7,n=pos.length/3,angle=t*7.4+l*2.2;
        pos.push(ax+side*(.08+l*1.21+.48*t*t),5.51-3.88*t+t*t*Math.abs(l-.5)*1.32,.28+t*(.15+.29*Math.sin(angle)));
        const tone=(j===1||j===10||k===0||k===7?gilt:Z<0?teal:rust).color;
        cs.push(tone.r,tone.g,tone.b);
        if(j&&k)ix.push(n-9,n-1,n,n-9,n,n-8);
      }
      const pennant=new T.BufferGeometry();pennant.setAttribute('position',new T.Float32BufferAttribute(pos,3));pennant.setAttribute('color',new T.Float32BufferAttribute(cs,3));pennant.setIndex(ix);pennant.computeVertexNormals();
      mesh(pennant,canvasM,0,0,0,door);
      const px=X+x*Math.cos(door.rotation.y),pz=Z-x*Math.sin(door.rotation.y);
      if(distPath(px,pz)>.85)disk(px,pz,.73);
    }
  }
  const views39=[
    ['gate',...spawn,...stoneGate,.095],
    ['camp',camp[0]+xSide*3.6,camp[1]+8,...camp,.047],
    ['oasis',...path[2],basin.x,basin.z,.029],
    ['sundial',...passage,...pyramid,.095],
    ['pyramid',pyramid[0],pyramid[1]+HP+25,...pyramid,.30],
    ['tomb',tomb[0],tomb[1]+15,...tomb,.154],
    ['return',end[0],end[1]+12,...end,.109]
  ];
  landmarks.forEach((p,i)=>{let [spot,x,z,u,v,pitch]=views39[i];if(!walkable(x,z)){x=p.x;z=p.z}
    Object.assign(p,{marker:[p.x,p.z],spot,x,z,lookAt:[u,v],pitch})});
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
  for(let j=0;j<147;j++){
    const t=j*tau/147,r=range(1.02,1.27),x0=basin.x+basin.rx*r*Math.cos(t),z0=basin.z+basin.rz*r*Math.sin(t);
    for(let n=0;n<28;n++){
      const x=x0+range(-1.73,1.73),z=z0+range(-1.42,1.42),y=terrain(x,z);
      if(y<basin.y-.012||distPath(x,z)<1.67||basinR(x,z)>1.33)continue;
      const patch=field(x*.227,z*.133,311),delta=basinR(x,z),nearSide=(x-basin.x)*xSide<0&&z>basin.z;
      const ht=range(.23,.69);
      if(patch<(nearSide?.58:.32)||delta<1+.11*field(x*.29,z*.17,8))continue;
      sprout(x,y-.024,z,ht*(.24+.9*sm(.31,.92,patch))*(nearSide?.67:1),n%2?[[.02,.12,.085],[.24,.58,.14]]:[[.105,.118,.018],[.85,.67,.19]],n%6?null:j%2?[1,.949,.78]:[.78,.41,.82]);
    }
  }
  for(let i=0;i<21;i++){
    const [dx,dz]=shore[(i*33+4)%N];
    const x=basin.x+dx*1.13,z=basin.z+dz*1.13;
    for(let j=0;j<8;j++){
      const a=j*2.4+i,u=x+.29*Math.sqrt(j)*Math.sin(a),v=z+.29*Math.sqrt(j)*Math.cos(a);
      if(distPath(u,v)>2.6&&terrain(u,v)>.28)sprout(u,terrain(u,v)-.031,v,.21+.23*field(u,v,2),[[.035,.112,.044],[.37,.48,.17]],j%3?null:[1,.67,.57]);
    }
  }
  plantBanks(g);
  // Low weathered stones, in small families at the edge and under the water.
  const cobble=new T.IcosahedronGeometry(1,1),v=cobble.attributes.position;
  for(let j=0;j<v.count;j++){
    const x=v.getX(j),y=v.getY(j),z=v.getZ(j);
    v.setXYZ(j,x*(.93+.17*z),Math.tanh(1.39*y)*.59+.125*x,z*(1+.13*y-.17*x*x));
  }
  cobble.computeVertexNormals();
  const mineral=rockM;
  for(let i=0;i<11;i++){
    const a=i*2.399+.41,b=.86+.18*field(i,.58,19);
    for(let j=0;j<10;j++){
      const d=.41*Math.sqrt(j),t=j*2.4+a,k=(.16+.71*field(i,j,30))/(1+.56*j);
      const x=basin.x+Math.cos(a)*basin.rx*b+d*Math.sin(t),z=basin.z+Math.sin(a)*basin.rz*b+d*Math.cos(t);
      if(distPath(x,z)<2.32||basinR(x,z)<.75)continue;
      const o=mesh(cobble,mineral[(j+i)%5],x,terrain(x,z)+k*.09,z);o.rotation.y=t;o.scale.set(k*1.23,k,k*.87);
    }
  }
  // Star vault, paired sconces, brazier skirts. Vertex tint under the lintel
  // follows the architecture rather than the viewpoint.
  box(Q,inset,0,3.68,-2.51,10.51,.081,5.11);
  for(let j=-3;j<=3;j++)box(Q,bronze,1.52*j,3.598,-2.51,.097,.112,5.12);
  for(let j=0;j<57;j++){
    const x=Math.sin(52.46*j)*4.92,z=-2.52+Math.sin(j*8.11)*2.3;
    if(Math.abs(x/1.52-Math.round(x/1.52))>.11)box(Q,gilt,x,3.62,z,.081,.045,.081,.78);
  }
  for(let s of [-1,1]){
    const x=s*2.78;

    rod(Q,soot46,[x,1.37,1.59],[x,1.92,1.99],.058);
    rod(Q,bronze,[x,1.83,1.99],[x,1.99,1.99],.104,.221);
    for(let k=-1;k<=1;k++)oval46(Q,flame46,x+.087*k,2.081,1.99,.084,k?.16:.264,.09).rotation.z=-k*.23;
    box(Q,gilt,x,3.12,1.24,1.19,.094,1.17);

    for(let j=0;j<3;j++)box(Q,teal,s*(2.55+j*1.17),1.59,-4.73,.121,1.8,.103);
  }
  // The court opens to the sun, the back room only gets lamplight.
  // Position lighting in the tomb frame so it follows the seeded layout.
  const facing=['#ce9262','#d89e72','#b47b59','#855340','#f1bc76'].map(hex=>{
    const m=cutStone(hex),baseShader=m.onBeforeCompile;
    m.customProgramCacheKey=()=>'courtStone43';
    m.onBeforeCompile=sh=>{
      baseShader(sh);
      sh.uniforms.chamber={value:new T.Vector3(tomb[0],groundT,tomb[1])};
      sh.fragmentShader='uniform vec3 chamber;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        vec3 rel=stoneP-chamber;
        float corner=smoothstep(7.95,10.65,abs(rel.x)+abs(rel.z));
        float court=smoothstep(-.65,1.3,rel.z);
        float mouth=exp(-.16*rel.x*rel.x)*smoothstep(1.,5.6,rel.z);
        float edge=smoothstep(.09,.87,rel.y)*(1.-.61*smoothstep(2.85,3.72,rel.y));
        vec3 lightRay=vec3(2.78-abs(rel.x),2.48-rel.y,1.79-rel.z);
        float ember=exp(-.57*dot(lightRay.yz,lightRay.yz))+.18*exp(-.5*pow(abs(rel.z+2.84),2.));
        vec3 N=normalize(cross(dFdx(stoneP),dFdy(stoneP)));
        float rim=.26+.74*max(0.,dot(N,normalize(vec3(sign(rel.x)*lightRay.x,lightRay.y,lightRay.z))));
        float bounce=(.62+.38*edge)*(1.-.43*corner);
        diffuseColor.rgb*=bounce*(.35+.45*court+.32*mouth);
        totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.10,.085,.071)+vec3(1.42,.73,.245)*ember*rim+.26*mouth*vec3(1.,.74,.46));`);
    };return m;
  });
  const [sandstone,almond,clay,umber,honey]=facing;
  const duneP=[],duneC=[],duneI=[];
  for(const side of [-1,1]){
    // Local X runs along the stone courses and +Z points into the chamber.
    const wallFace=new T.Group();Q.add(wallFace);
    wallFace.rotation.y=-side*pi/2;wallFace.position.x=side*5.41;
    box(wallFace,umber,0,1.78,.087,10.70,3.60,.094);
    const cuts=[-.08,.48,1.18,1.93,2.52,3.24,3.59];
    for(let row=0;row<6;row++){
      let z=-5.25,i=0;
      while(z<5.54){
        const w=1.08+1.09*fieldHash(i+13*side,row,412);
        const end=z+w>4.69?5.55:z+w;
        const tone=fieldHash(i,row+side*8,394);
        dressed(wallFace,facing[tone<.29?2:tone<.58?1:0],side*(z+end)/2,(cuts[row]+cuts[row+1])*.5,.065+.024*tone,end-z-.014,cuts[row+1]-cuts[row]-.014,.209);
        z=end;i++;
      }
    }
    for(const h of [.45,3.26])dressed(wallFace,clay,.13*side,h,.153,10.59,.112,.122);
    // Small sun barque on one wall, a three-stem lotus on the other.
    const u=side*3.17;
    dressed(wallFace,umber,u,1.87,.191,2.52,1.89,.076);
    dressed(wallFace,sandstone,u,1.87,.234,2.39,1.75,.061);
    const cut=(x,y,X,Y,b,m=honey)=>{
      const a=box(wallFace,m,u+(x+X)/2,(y+Y)/2,.283+.006*Math.sin(x+3*y),Math.hypot(y-Y,x-X)+.01,b,.061);
      a.rotation.z=Math.atan2(Y-y,X-x);
    };
    cut(-.94,1.27,.94,1.27,.041,clay);
    if(side>0){
      const sunSeal=mesh(new T.CylinderGeometry(.294,.298,.07,24),honey,u,2.15,.277,wallFace);
      sunSeal.rotation.x=pi/2;
      for(let i=0;i<7;i++){const t=pi*i/6,xx=Math.cos(t),yy=Math.sin(t);cut(.39*xx,2.15+.39*yy,.506*xx,2.15+.506*yy,.044,clay);}
      const prow=[[-.93,1.96],[-.72,1.62],[-.43,1.51],[.44,1.51],[.8,1.75],[.93,1.99]];
      for(let i=1;i<prow.length;i++)cut(...prow[i-1],...prow[i],.111);
      cut(-.61,1.72,.68,1.72,.078,clay);
    }else{
      for(let i=-1;i<=1;i++){
        const x=i*.59,y=i===0?2.21:1.92;
        cut(.16*i,1.32,x,y,.051,clay);
        for(let j=-3;j<=3;j++){
          const pet=mesh(new T.SphereGeometry(1,9,6),j%2?honey:clay,u+x+.057*j,y+.108+.066*Math.cos(j*.83),.304+.009*(3-Math.abs(j)),wallFace);
          pet.scale.set(.062,.222-.018*Math.abs(j),.038);pet.rotation.z=-.428*j;
        }
      }
    }
    // Frames on the return face stop clear of the passage.
    const jamb=new T.Group();Q.add(jamb);jamb.position.set(3.38*side,0,5.65);jamb.rotation.y=pi;
    box(jamb,umber,0,1.78,.133,3.80,3.61,.09);
    for(let row=0;row<6;row++){
      const split=(fieldHash(row,side,87)-.5)*1.38;
      for(const j of [-1,1]){
        const span=1.89-split*j;
        dressed(jamb,facing[(row+(j>0?1:0))%3],split+j*span*.5,(cuts[row]+cuts[row+1])*.5,.12,span-.019,cuts[row+1]-cuts[row]-.015,.188);
      }
    }
    for(const y of [.43,3.27])dressed(jamb,clay,0,y,.22,3.82,.124,.104);
    dressed(jamb,almond,side*1.60,1.85,.289,.39,2.44,.152);
    for(const y of [.61,3.07])dressed(jamb,clay,side*1.60,y,.318,.44,.182,.153);
    // Wind tails blend down into sampled terrain, outside the runner.
    for(const [along,span,reach,peak,back] of [[3.74,2.34,1.34,.57,false],[-1.79,2.08,.85,.32,false],[3.89,1.42,.84,.32,true]]){
      const start=duneP.length/3;
      for(let i=0;i<=20;i++)for(let j=0;j<=6;j++){
        const t=i*.1-1,k=j/6,wave=field(i*.27,side+along,713);
        const d=(reach+.46*wave)*k-.235,l=along+t*span;
        const x=side*(back?l:5.25-d),z=back?5.48-d:l;
        const y=terrain(tomb[0]+x,tomb[1]+z)-groundT-.038+peak*(1-t*t)*(1-k)**1.64*(.83+.59*wave);
        duneP.push(x,y,z);
        const tone=c('#c07b4a').multiplyScalar((.29+.42*k+.17*wave)*(.46+.54*sm(-.8,2.,z)));
        duneC.push(tone.r,tone.g,tone.b);
        if(i&&j){const a=start+i*7+j;duneI.push(a-8,a-1,a,a-8,a,a-7);}
      }
    }
  }
  const pockets=new T.BufferGeometry();
  pockets.setAttribute('position',new T.Float32BufferAttribute(duneP,3));pockets.setAttribute('color',new T.Float32BufferAttribute(duneC,3));pockets.setIndex(duneI);pockets.computeVertexNormals();
  mesh(pockets,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,Q).name='古墓牆腳風積砂';
  // Beyond the old arch, a sun instrument marks the branching caravan road.
  const atrium=group(dial[0],terrain(...dial)-.06,dial[1]);
  const ring44=(p,m,r,t,x,y,z,lean=0)=>{
    const o=mesh(new T.TorusGeometry(r,t,7,52),m,x,y,z,p);o.rotation.y=lean;return o;
  };
  for(let j=0;j<3;j++){
    const r=[3.49,2.91,2.35][j],o=mesh(cyl,blocks[3+j],0,.11+.34*j,0,atrium);o.scale.set(r,.39,r);
  }
  disk(...dial,3.45);
  for(const dir of [-1,1]){
    dressed(atrium,blocks[1],dir*1.87,1.97,0,.72,2.02,1.09);
    rod(atrium,bronze,[dir*1.82,2.44,0],[dir*3.37,4.15,0],.32,.17);
    rosette(atrium,dir*1.87,2.44,.55,.31);
  }
  ring44(atrium,bronze,3.21,.181,0,4.42,0);
  ring44(atrium,gilt,2.89,.056,0,4.42,0);
  ring44(atrium,teal,2.62,.133,0,4.42,0,1.02);
  for(let j=0;j<32;j++){
    const t=tau*j/32,x=Math.sin(t),y=Math.cos(t);
    rod(atrium,j%4?bronze:gilt,[3.18*x,4.42+3.18*y,0],[2.88*x,4.42+2.88*y,0],j%4?.044:.097);
    if(j%4===0)rod(atrium,gilt,[.37*x,4.42+.37*y,0],[2.91*x,4.42+2.91*y,0],.065,.027);
  }
  rosette(atrium,0,4.42,.1,.94);
  for(let j=0;j<9;j++){
    const t=-2.16+.54*j,x=7.61*Math.sin(t),z=-7.61*Math.cos(t),h=1.15+fieldHash(j,84)*4.35;
    const pier=group(dial[0]+x,terrain(dial[0]+x,dial[1]+z)-.11,dial[1]+z);
    dressed(pier,blocks[j%5],0,h/2,0,1.11,h,1.19,-t);
    for(let k=0;k<2;k++)dressed(pier,k?trim:teal,0,h-.37+k*.28,0,1.16+k*.24,.21,1.22+k*.23,-t);
    disk(dial[0]+x,dial[1]+z,.74);
  }
  // A sandbound dhow. Strakes curve together at bow and stern.
  // The ship can be left out (opts.wreck===false: nobody has dug it out yet) or built again somewhere else (zone.ship).
  let shipG=null,shipW=null,env60=null;const ship60=[],shipEnv=()=>env60||(env60=window.DesertBuild.env(T,window.Lake.ctx.renderer));
  if(opts.wreck!==false){
  // 「曜砂號」 (主委's own model, des/sunscarab.js) replaces the dhow that used to be drawn here.
  const S60=window.Sunscarab,z60=wreck[1]+S60.SZ;let k60=0;for(const [a,b] of [[-6,6.4],[0,6.6],[6,6.4],[-6,-4.6],[0,-4.8],[6,-4.4]])k60+=terrain(wreck[0]+a,z60+b)/6;k60-=1.35;
  shipG=S60.make('all',shipEnv());shipG.position.set(wreck[0],k60,z60);shipG.userData.keep=1;
  shipW=S60.walk({x:wreck[0],z:z60,keel:()=>k60,sand:terrain,plank:()=>true,end:11.2});
  const pl=S60.plank();pl.userData.set(new T.Vector3(wreck[0]+S60.PX,shipW.plankY(shipW.PZ)-.02,z60+shipW.PZ),new T.Vector3(wreck[0]+S60.PX,shipW.plankY(11.2)-.02,z60+11.2));shipG.userData.plank=pl;
  for(const [a,b,k] of [[-9.6,7.6,1.31],[-8.2,8.3,.88],[8,7.7,.72],[8.9,8.3,1.14]]){
    const X=wreck[0]+a,Z=wreck[1]+b;
    const crate=group(X,terrain(X,Z)-.21,Z);crate.rotation.y=a*.25;
    box(crate,wood,0,.5*k,0,k,k,k);
    for(const side of [-1,1])box(crate,bronze,side*k*.32,.5*k,0,.08,k+.015,k+.024);
    disk(X,Z,k*.55);
  }
  for(let j=-13;j<=13;j+=2){const n=solid.length;disk(wreck[0]+j,wreck[1]+S60.SZ+.7,1.2+4.4*(1-(j/15)**2));ship60.push(solid[n])} // only while things are being placed; shipW does the real job
  }
  for(const [X,Z,k] of [[-68,-137,2.22],[12,-152,2.9],[61,-153,1.97],[-119,-92,2.03],[118,-63,2.32],[-122,61,1.57],[119,68,1.9]]){
    if(!royal.busy(X,Z,6*k)&&caravan(X,Z)>10*k&&Math.hypot(X-wreck[0],Z-wreck[1])>13+7*k&&Math.hypot(X-dial[0],Z-dial[1])>10+7*k)outcrop(X,Z,k);
  }
  for(let i=1;i<8;i++){
    const [x,z]=trail[i],u=x+3.36*xSide,v=z+3.37;
    if(caravan(u,v)<2.24||Math.hypot(u-wreck[0],v-wreck[1])<17)continue;
    const ft=footing44(u,v,1.1,.99),q=group(u,ft.hi-.18,v);seat44(q,ft.lo,.96,.84);dressed(q,blocks[5],0,.29,0,1.03,.73,.91);lamp(q,0,1.16,0,1.18);disk(u,v,.51);
  }
  for(const [spot,name,mark,v,pitch] of [['orrery','追日星盤',dial,trail[2],.21],['dhow','沉帆沙海',wreck,trail[5],.215]]){
    if(spot==='dhow'&&opts.wreck===false)continue;
    landmarks.push({spot,name,marker:v,x:v[0],z:v[1],lookAt:mark,pitch});
  }
  // The northern road passes a date bazaar before turning toward the two pylons.
  const lime46=cutStone('#f8daa8'),clay46=cutStone('#cd7646'),linen46=mat('#f5bf78'),wine46=mat('#a73821'),palm46=mat('#45683c');
  const townZ=-187;
  const X46=town46,Z46=townZ;
  for(const side of [-1,1])for(let row=-2;row<=2;row++){
    if(row===0&&side===-xSide)continue;
    const X=X46+side*(10.5+(row%2)*1.16),Z=Z46+row*8.24,
      H=(row===-2||row===1&&side===xSide)?7.42:4.34+fieldHash(row,side)*1.05;
    const b=group(X,terrain(X,Z)-.17,Z),tone=[lime46,clay46,blocks[1]][(row+side+6)%3];b.rotation.y=-side*pi/2;
    block(b,tone,0,H/2,0,7.23,H,6.86);
    wall(X-3.52,X+3.52,Z-3.61,Z+3.61);
    for(const j of [-1,1]){
      block(b,tone,0,H+.21,j*3.24,7.24,.613,.39);
      block(b,tone,j*3.41,H+.21,0,.39,.613,6.19);
    }
    for(const j of [-1,1]){
      box(b,soot46,j*2.21,2.15,3.439,1.28,1.48,.093);
      for(let k=-2;k<=2;k++)box(b,bronze,j*2.21+.228*k,2.15,3.523,.063,1.48,.092);
      block(b,trim,j*2.21,1.34,3.54,1.49,.17,.40);
    }
    for(let i=-3;i<=3;i++){
      rod(b,soot46,[i*.96,H-.41,3.34],[i*.96,H-.41,3.94],.108);
      if(H>6)box(b,mist46,i*.96,H-1.68,3.454,.58,1.22,.081);
    }
    block(b,soot46,0,1.43,3.463,1.54,2.84,.19);
    for(let k=-3;k<=3;k++)box(b,row%2?mist46:clay46,k*.2,1.37,3.58,.18,2.59,.099);
    block(b,trim,0,2.951,3.553,2.09,.241,.46);
    if(row!==-2){
      for(const j of [-1,1])rod(b,soot46,[j*3.07,-.29,6.46],[j*3.07,2.92,6.46],.083);
      for(let i=-5;i<=5;i++){
        const color=i%2?linen46:row%2?wine46:mist46;
        for(let k=0;k<5;k++){
          const y=t=>3.49-.72*t-.174*Math.sin(t*pi);
          const p=box(b,color,i*.568,y((k+.5)/5),3.75+k*.66,.574,.086,.741);
          p.rotation.x=Math.atan((y(k/5)-y((k+1)/5))/.66);
        }
        block(b,color,i*.568,2.634,6.99,.565,.323,.088);
      }
      const stall=side*1.61;
      box(b,soot46,stall,.48,5.76,2.59,.89,.94);
      for(let k=-1;k<=1;k++){
        block(b,bronze,stall+k*.84,.951,5.76,.808,.161,.88);
        for(let l=0;l<10;l++)oval46(b,[ochre46,palm46,gold46][k+1],stall+k*.84+.21*(l%3-1),1.13+(l===9?.16:0),5.76+.207*(Math.floor((l%9)/3)-1),.116,.132,.117);
      }
      const stallX=X-side*5.76;
      wall(stallX-.58,stallX+.58,Z+.2,Z+3.02);
      for(const v of [-1,1])disk(X-side*6.46,Z+v*3.07,.088);
    }
    if(row===1||row===-2)oval46(b,tone,0,H,0,2.62,2.07,2.62);
    if(row===-2||row===2)palm(X+side*4.09,Z+2.12,9.26,side);
  }
  for(let s of [-1,1]){
    palm(X46+s*5.25,-204.32,10+s,.37+s);
    for(let k=0;k<4;k++) {
      const x=X46+s*4.22,z=-201+k*.66;
      disk(x,z,.31);
      const y=terrain(x,z);
      rod(g,clay46,[x,y-.15,z],[x,y+.71,z],.23,.28);
      oval46(g,palm46,x,y+.85,z,.47,.49,.49);
    }
  }
  for(let k=0;k<5;k++){
    const x=X46-xSide*([19,25.4,31.8,34.7,52][k]);palm(x,Z46+5.35,6.55+Math.sin(k)*1.16,k);
    palm(x+1,Z46-6,7.45+Math.cos(k),k+2);
  }
  // Split canvas roofs hang from the lintels, with a clear way below.
  for(const z0 of [-179,-193,-201]){
    for(let j of [0,4.14]){
      for(let s of [-1,1]){
        rod(g,inset,[X46+s*6.74,terrain(X46+s*6.74,z0+j)-.27,z0+j],[X46+s*6.74,5.21,z0+j],.104);
        disk(X46+s*6.74,z0+j,.141);
      }
      for(let i=-5;i<=5;i++){
        const x=X46+i*1.186,y=4.59-1.04*Math.cos(i*.262)+.18;
        rod(g,soot46,[x,y,z0+j],[x,y-.55,z0+j],.019);
        oval46(g,i%2?wine46:gold46,x,y-.65,z0+j,.067,.147,.077);
      }
    }
    for(let i=0;i<7;i++){
      for(let j=0;j<12;j++){
        const a=t=>4.57-1.065*Math.sin(pi*t)+.185*Math.sin(i*.49+t*4);
        const dw=14.1/12;
        const o=box(g,i%3===0?linen46:z0===-179?wine46:mist46,X46-7.05+(j+.5)*dw,a((j+.5)/12),z0+i*.69,dw+.061,.082,.703);
        o.rotation.z=Math.atan((a((j+1)/12)-a(j/12))/dw);
      }
    }
  }
  for(let side of [-1,1])for(let j of [-1,1,2]){
    const X=X46+side*4.87,Z=Z46+j*8.24-2.11,Y=terrain(X,Z);
    for(let k=0;k<2;k++){
      const p=group(X+k*.66,Y-.035,Z+k*.13),tone=k?clay46:mist46;
      p.scale.setScalar(k?.63:.91);
      oval46(p,tone,0,.52,0,.41,.55,.41);
      rod(p,tone,[0,.82,0],[0,1.16,0],.197,.229);
      rod(p,bronze,[0,1.12,0],[0,1.21,0],.27);
      rod(p,soot46,[0,1.198,0],[0,1.225,0],.193);
    }
    disk(X,Z,.71);
  }
  const tx46=-9*xSide,tz46=-223;
  const temple46=group(tx46,terrain(tx46,tz46)-.25,tz46);
  for(const side of [-1,1]){
    const x=side*10.37;
    for(let j=0;j<12;j++){
      const w=14.31-.265*j;
      dressed(temple46,blocks[2+j%4],x,.67+j*1.29,0,w,1.285,6.98-.22*j);
      if(j%3===1)box(temple46,trim,x,1.26+j*1.29,3.514-.11*j,w,.137,.079);
    }
    wall(tx46+x-7.16,tx46+x+7.16,tz46-3.54,tz46+3.54);
    for(let j=0;j<4;j++)dressed(temple46,[mist46,bronze,ochre46,trim][j],x,15.59+j*.367,0,11.67+j*.48,.38,4.74+j*.42);
    const boss=new T.Group();temple46.add(boss);boss.position.set(x,1.18,4.1);boss.scale.setScalar(3.4);
    rod(boss,blocks[2],[0,0,0],[0,1.74,0],.73,.63);
    pharaoh46(boss);
    dressed(temple46,blocks[3],x,.69,4.66,6.37,1.34,5.78);
    disk(tx46+x,tz46+4.72,3.68);
    for(let j=0;j<4;j++){
      const X=tx46+side*5.64,Z=tz46+10.61+j*5.41;
      if(j===0||j===3){
        const b=group(X,terrain(X,Z)-.18,Z);
        dressed(b,blocks[2],0,.59,0,2.63,1.31,2.63);
        mesh(new T.CylinderGeometry(.62,1.34,10.7,4),blocks[4],0,6.49,0,b).rotation.y=pi/4;
        mesh(new T.ConeGeometry(.633,1.34,4),gold46,0,12.51,0,b).rotation.y=pi/4;
        for(let k=0;k<5;k++)ankh46(b,0,2.46+k*1.75,.91-.085*k,1.21);
        disk(X,Z,1.47);
      }else statue(X,Z,-side*pi/2,1.11);
    }
  }
  dressed(temple46,blocks[5],0,10.61,.68,10.88,2.71,3.67);
  oval46(temple46,gold46,0,10.67,2.65,1.09,1.09,.31);
  for(let j=1;j<=11;j++)for(let side of [-1,1])oval46(temple46,j%2?mist46:bronze,side*(.87+j*.326),10.61+.041*j,2.69,.189,.967-j*.052,.117).rotation.z=-side*.43;
  for(let j=0;j<4;j++)for(let side of [-1,1]){
    const x=side*4.4,z=-5-j*2.67;
    rod(temple46,blocks[3],[x,0,z],[x,9.44,z],.93,.72);disk(tx46+x,tz46+z,1);
    for(let k=0;k<4;k++)rod(temple46,[bronze,mist46,ochre46,bronze][k],[x,6.39+k*.42,z],[x,6.67+k*.42,z],.846);
    for(let k=0;k<7;k++)oval46(temple46,k%2?mist46:bronze,x+.82*Math.sin(k*tau/7),8.64,z+.82*Math.cos(k*tau/7),.259,.64,.259);
    for(let k=0;k<3;k++)ankh46(temple46,x,2.1+k*1.54,z-.929+.021*k,1.07);
    rod(temple46,bronze,[x,8.44,z],[x,9.61,z],.77,1.26);
  }
  for(let k=0;k<9;k++)box(temple46,soot46,0,9.46,-1.64-1.86*k,11.51,.39,.37);
  block(temple46,blocks[6],0,9.87,-8.6,11.58,.69,15.17);
  for(const [spot,name,x,z,u,v,pitch] of [
    ['bazaar','棗椰市集・白土聚落',X46,-165,X46,-187,.071],
    ['pylons','雙王太陽神殿',tx46,-188.3,tx46,-223,.204],
    ['colonnade','暮光列柱廊',tx46,-235,tx46,-209,.22],['burial','古墓・金面王室',tomb[0],tomb[1]+2.29,tomb[0],tomb[1]-4,.052]
  ])landmarks.push({spot,name,x,z,access:[x,z],marker:[u,v],lookAt:[u,v],pitch});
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
   const obj=new T.Mesh(geo,shiny(new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),.5,{a:.05,b:.02,r:.72}));
   obj.name=name;obj.rotation.y=bearing;obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj;
 }
  const sand47=0xda995b,cream47=0xfad291,ochre47=0xb96e39,eye47=0x39262a,blue47=0x266565,aur47=0xe6ac42;
  const sph47=26*xSide;
  for(let i=0;i<3;i++)dressed(g,blocks[i+1],sph47,terrain(sph47,-209)+.36*i-.16,-209,12-i*.8,.56,19-i*.71);
  lion48.position.set(sph47,terrain(sph47,-209),-209);g.add(lion48);
  wall(sph47-6,sph47+6,-218.6,-199.5);
  const scar=87*xSide;
  craft47(g,'金甲蟲聖池',scar,terrain(scar,-98),-98,Math.PI,(B,E,D,A,L,R,tau)=>{
    D(ochre47,0,-.22,0,7,.61,7,36);D(0x287888,0,.114,0,6.488,.14,6.488,36);
    for(let i=0;i<24;i++){let a=i*tau/24;B(i%2?sand47:cream47,6.67*Math.sin(a),.274,6.67*Math.cos(a),1.69,.37,.469,a)}
    for(let i=0;i<4;i++)D(i%2?cream47:ochre47,0,.42+.46*i,0,3.64-.37*i,.52,3.63-.37*i,16);
    E(eye47,0,2.76,0,2.15,1.31,2.39);E(blue47,0,3.04,1.826,1.46,1.14,1.14,0,0,24);
    for(let s of [-1,1]){
      E(0x257178,s*.909,3.73,-.62,1.36,1.33,2.15,0,0,24);
      E(aur47,s*.81,3.23,2.782,.231,.215,.189);
      for(let j=-1;j<=1;j++)L(aur47,[[1.71*s,3.31,j*1.03],[2.49*s,2.97,j*1.57],[2.28*s,2.04,j*1.63]],.16);
      for(let i=0;i<8;i++){let y=4.04+.32*i;E(i%2?0x348b8a:aur47,(2+i*.45)*s,y,-1.14,.45,1.39,.24,-.95*s)}
    }
    A(aur47,0,6.41,-1,1.58,.141);E(0xf18133,0,6.41,-1,1.42,1.42,.47,0,0,24);
  });disk(scar,-98,6.9);
  const shaft=-33*xSide;
  craft47(g,'隼神方尖碑',shaft,terrain(shaft,85),85,1.57*xSide,(B,E,D,A,L,R,tau)=>{
    for(let j=0;j<4;j++)B(j%2?sand47:ochre47,0,.27*j,0,7-j,.36,7-j);
    for(let j=0;j<8;j++){
      const w=3.25-.161*j;B(j%2?sand47:0xe2ab68,0,1.71+j*1.42,0,w,1.411,w);
      for(let s of [-1,1]){
        const z=s*(w*.5+.036);
        A(ochre47,0,1.94+1.42*j,z,.217,.041);B(ochre47,0,1.477+1.42*j,z,.076,.594,.054);B(ochre47,0,1.627+1.42*j,z,.82,.067,.068);
      }
    }
    B(aur47,0,12.55,0,2.23,.479,2.23);
    E(blue47,0,14,0,1.24,1.77,1.127);E(cream47,0,15.79,.41,1.02,.91,.917);
    E(ochre47,0,15.7,1.21,.457,.376,.564);
    for(let s of [-1,1]){
      E(eye47,s*.48,15.91,1.225,.167,.12,.112);
      for(let i=0;i<11;i++)E(i%3===0?aur47:blue47,(1.22+i*.471)*s,14.29+i*.25,0,.468,1.99,.26,-.693*s);
    }
    A(aur47,0,17.59,0,1.197,.119);E(0xc14d2f,0,17.59,0,1.09,1.09,.33);
  });disk(shaft,85,4);
  const stop47=(spot,name,x,z,X,Z,pitch)=>({spot,name,x,z,marker:[X,Z],lookAt:[X,Z],pitch});
  landmarks.splice(0,landmarks.length,
    stop47('falcon','隼神方尖碑',-12*xSide,85,shaft,85,.327),
    {...landmarks[0],name:'風沙石門'}, {...landmarks[2],name:'回音綠洲・商隊遺營'},
    {...landmarks[3],lookAt:placed44.length?[placed44[0].x,placed44[0].z]:pillar},landmarks[4],
    {...landmarks[5],name:'沉砂古墓・金面王室'},landmarks[7],
    stop47('scarab','金甲蟲聖池',scar,-115,scar,-98,.149),
    landmarks[8],landmarks[9],stop47('sphinx','守日獅身像',sph47,-191,sph47,-209,.244),
    {...landmarks[10],name:'雙王太陽神殿・列柱廊'});
  {const E=royal.E,S=royal.S,q=royal.quay,L=royal.light;landmarks.push(
    stop47('light','燈塔・老碼頭',q.x-E*8,56,L[0],L[1],.2),stop47('quarry','採石場',royal.quarry[0]-E*4,royal.quarry[1]+17,royal.quarry[0],royal.quarry[1]-4,.06),
    stop47('colossi','兩尊大石像',E*53.5,-129,E*53.5,-149,.24),stop47('avenue','公羊大道',royal.avenue.x,-126,royal.avenue.x,-160,.02),
    stop47('fallen','倒下的大石像',royal.fallen[0]+E*3,royal.fallen[1]+13,royal.fallen[0],royal.fallen[1],-.02),stop47('village','鴿子村',royal.village[0]-S*3,royal.village[1]+13,royal.village[0],royal.village[1]-6,.08),
    stop47('kiosk','湖邊涼亭',royal.kiosk[0]-S*7,royal.kiosk[1]-6,royal.kiosk[0],royal.kiosk[1],.06));}
  // A felucca moored beside the palms. The spar follows the sloping lateen sail.
  const fel=group(basin.x-8*xSide,.305,basin.z+2.1);fel.rotation.y=-xSide*1.19;fel.scale.setScalar(1.24);
  for(let j=0;j<16;j++){
    const u=(j-7.5)/8;
    block(fel,j%2?inset:soot46,u*3,.064+.34*u**4,0,.403,.411,1.67*(1-.94*u**2));
    box(fel,bronze,u*3,.28+.34*u**4,0,.399,.064,1.77*(1-.94*u**2));
  }
  rod(fel,soot46,[0,0,0],[0,5.42,0],.087);
  rod(fel,soot46,[-2.65,.743,0],[1.19,6.78,0],.071);
  for(let k=0;k<14;k++){
    const u=k/14,v=(k+1)/14;
    const p=(t,f)=>[-2.6+3.75*t+(1-t)*4.88*f,.78+5.92*t+.19*f,.01+.51*Math.sin(pi*f)*(1-t)];
    const verts=[],ind=[];
    for(let i=0;i<=6;i++){
      verts.push(...p(u,i/6),...p(v,i/6));
      if(i){let a=i*2;ind.push(a-2,a-1,a,a,a-1,a+1);}
    }
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(ind);geom.computeVertexNormals();
    const m=k===1||k===12?wine46:lime46;m.side=T.DoubleSide;mesh(geom,m,0,0,0,fel);
  }
  // 新的建築（des/build.js 排位置、des/sites.js 蓋）
  const bulkS=[],built=window.DesertBuild.raise({T,g,terrain,wall,disk,late:q=>late70.push(q),bulk:(cx,cz,P)=>bulkS.push([cx,cz,P]),P:royal,env:shipEnv(),head:(()=>{let q;head48.traverse(o=>{if(o.isMesh)q=o.geometry});return q})(),seed,basin,basinR,town46,oasis});
  // Batch static props by material within spatial cells; the raw art is not decimated.
  g.updateMatrixWorld(true);
  const batches=new Map(), v0=new T.Vector3(), n0=new T.Vector3(), nf=new T.Matrix3();
  g.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o===groundMesh||o===water||o===skyDome||o===reeds||o.geometry.attributes.color||Array.isArray(o.material)||o.material.map)return;
    const geo=o.geometry, p=geo.attributes.position, n=geo.attributes.normal, idx=geo.index;
    const w=new T.Vector3().setFromMatrixPosition(o.matrixWorld);
    const court=facing.includes(o.material);
    const cobble44=rockM.includes(o.material);
    const k=court?'tomb-stone':(cobble44?'gravel':o.material.uuid)+':'+Math.floor(w.x/36)+','+Math.floor(w.z/36);
    const B=batches.get(k)||{positions:[],normals:[],indices:[],m:o.material,original:[]};
    batches.set(k,B);B.original.push(o);
    if(court||cobble44){
      if(!B.color){B.color=[];B.m=cobble44?sedimentMat:sandstone;B.m.vertexColors=true;}
      const c=o.material.color,ref=B.m.color;
      for(let i=0;i<p.count;i++)B.color.push(c.r/ref.r,c.g/ref.g,c.b/ref.b);
    }
    const off=B.positions.length/3; nf.getNormalMatrix(o.matrixWorld);
    for(let i=0;i<p.count;i++){
      v0.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);n0.fromBufferAttribute(n,i).applyMatrix3(nf).normalize();
      B.positions.push(v0.x,v0.y,v0.z);B.normals.push(n0.x,n0.y,n0.z);
    }
    for(let i=0;i<(idx?idx.count:p.count);i++)B.indices.push(off+(idx?idx.getX(i):i));
  });
  for(const B of batches.values()){
    if(B.original.length<2)continue;
    B.original.forEach(o=>o.parent.remove(o));
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(B.positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(B.normals,3));
    if(B.color)geo.setAttribute('color',new T.Float32BufferAttribute(B.color,3));
    geo.setIndex(B.indices);const o=mesh(geo,B.m);o.name=B.m===sandstone?'前庭砂岩與石刻':'沙漠場景批次';// The structural walls already cast the sun shadow. The shallow
    // inner facing still receives it, and has its own fixed lamp shading.
    o.castShadow=B.m!==sandstone&&B.m!==bloom;o.receiveShadow=true;
  }
  for(const o of g.children){
    if(o.name!=='沙漠場景批次'||o.material===sedimentMat||o.material===bloom)continue;
    const p=o.geometry.attributes.position,tint=new Float32Array(p.count*3);
    let shaded=false;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)-tomb[0],z=p.getZ(i)-tomb[1],y=p.getY(i)-groundT;
      const a=(1-sm(4.87,5.86,Math.abs(x)))*(1-sm(3.45,6.78,z))*sm(-5.6,-4.86,z)*(1-sm(3.5,4.,y));
      const warm=a*Math.exp(-((Math.abs(x)-1.91)**2+(z+3.13)**2+(y-1.3)**2)*.57);
      tint[i*3]=1-.80*a+warm*.86;tint[i*3+1]=1-.79*a+warm*.48;tint[i*3+2]=1-.65*a+warm*.17;
      if(a>0)shaded=true;
    }
    if(shaded){
      const prev=o.material;o.material=prev.clone();o.material.onBeforeCompile=prev.onBeforeCompile;o.material.customProgramCacheKey=prev.customProgramCacheKey;
      o.material.vertexColors=true;o.geometry.setAttribute('color',new T.BufferAttribute(tint,3));
    }
  }
  // Omit small details beyond a quarter kilometre, under 4% contrast
  // through the dust. Frame-stable visibility also applies to water.
  const farProps=[];
  for(const o of g.children){
    if(o.name!=='沙漠場景批次')continue;
    o.geometry.computeBoundingSphere();const ball=o.geometry.boundingSphere;
    if(ball.radius<35)farProps.push([o,ball.center,(ball.radius+251)**2]);
  }
  // model transform, textures, ambient and route metadata stay local to the returned scene.
  // 影子跟著玩家走（原本只有地圖中間有影子）。一格一格移，邊緣才不會抖
  const shD=sun.position.clone().normalize(),shR=new T.Vector3().crossVectors(new T.Vector3(0,1,0),shD).normalize(),shU=new T.Vector3().crossVectors(shD,shR),shHalf=66,shC=new T.Vector3();
  if(sun.shadow){const c=sun.shadow.camera;Object.assign(c,{left:-shHalf,right:shHalf,top:shHalf,bottom:-shHalf,near:1,far:330});c.updateProjectionMatrix()}
  function shade(p){const q=shHalf*2/(sun.shadow?.mapSize?.x||1024),a=Math.round(p.dot(shR)/q)*q,b=Math.round(p.dot(shU)/q)*q,d=p.dot(shD);shC.set(0,0,0).addScaledVector(shR,a).addScaledVector(shU,b).addScaledVector(shD,Math.round(d/4)*4);sun.target.position.copy(shC);sun.position.copy(shC).addScaledVector(shD,170);sun.target.updateMatrixWorld();}
  const look61=new T.Vector3();
  function update(t,dt,camera,renderer){if(Number.isFinite(t)){time.value=t;skyClock.value=t%8192;}if(camera&&camera.position){if(renderer&&!camera.userData.fixed61){camera.getWorldDirection(look61);look61.y=0;shade(look61.multiplyScalar(22).add(camera.position))}skyDome.position.copy(camera.position);for(let [o,p,max] of farProps)o.visible=p.distanceToSquared(camera.position)<max;if(shipG)shipG.userData.look(shipG.position.distanceTo(camera.position));}reflectLake(camera,renderer);}
  // One boat as its own group, merged per material: the crew digs it out of the pit (des/hunt.js).
  if(shipG)g.add(shipG,shipG.userData.plank);
  for(const o of ship60)solid.splice(solid.indexOf(o),1);
  /* 東西都擺好了：把看得到卻擋不住人的補上（late70 的說明在最上面） */
  late70.push({x0:tomb[0]-5.3,x1:tomb[0]+5.3,z0:tomb[1]-5.2,z1:tomb[1]-4.74});solid.push(...late70);for(const q of bulkS)bulk(...q);
  for(const [x,z,y,th,P] of rock70){const Q=[],C=Math.cos(th),S=Math.sin(th),at=(k,j,e)=>P[(k*17+j%17)*3+e];
    for(let j=0;j<17;j++)for(let v=0;v<8;v++){const f=v/8,p=k=>{const a=[0,1,2].map(e=>at(k,j,e)*(1-f)+at(k,j+1,e)*f);return [x+a[0]*C+a[2]*S,y+a[1],z-a[0]*S+a[2]*C]};/* 高度換成離地多高（有的岩石一半埋在沙丘裡） */const q=k=>{const c=p(k);c[1]-=terrain(c[0],c[2]);return c};let a=q(0);for(let k=1;k<13&&a[1]<2.1;k++){const b=q(k);for(let u=0;u<=6;u++){const g=u/6;Q.push(a[0]*(1-g)+b[0]*g,a[1]*(1-g)+b[1]*g,a[2]*(1-g)+b[2]*g)}a=b}}bulk(x,z,Q,true)}
  const ship=(hull,rig)=>window.Sunscarab.make(hull?'hull':'rig',shipEnv());
  const sandColor=(x,z)=>{const i=Math.max(0,Math.min(n-1,Math.round((x-xmin)/step))),j=Math.max(0,Math.min(m-1,Math.round((z-zmin)/step))),k=(j*n+i)*3;return [colors[k],colors[k+1],colors[k+2]]};
  // 地面那張網子在這一點的高度、方向、顏色（跟畫出來的三角形完全一樣）。挖開的坑邊緣要跟它對齊，才看不到接縫。
  const sandAt=(x,z)=>{const G=groundMesh.geometry.attributes,u=Math.max(0,Math.min(n-1.001,(x-xmin)/step)),v=Math.max(0,Math.min(m-1.001,(z-zmin)/step)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*n+i,W=a+b<=1?[[k,1-a-b],[k+1,a],[k+n,b]]:[[k+n+1,a+b-1],[k+1,1-b],[k+n,1-a]],o=[0,0,0,0,0,0,0];for(const [q,w] of W){o[0]+=hh[q]*w;for(let c=0;c<3;c++){o[1+c]+=G.normal.array[q*3+c]*w;o[4+c]+=G.color.array[q*3+c]*w}}const l=1/Math.hypot(o[1],o[2],o[3]);o[1]*=l;o[2]*=l;o[3]*=l;return o};
  const zone={env:shipEnv,evened,solidAt,post:disk,spawn,pitch:.095,lookAt:stoneGate,digAt:null,blockAt:null,base:terrain,room:null,inner:null,vessel:shipG?{x:shipG.position.x,z:shipG.position.z,keel:shipG.position.y,wk:shipW,g:shipG}:null, // room 是另外的房間（船長室），inner 是金字塔裡面
    ground:(x,z)=>zone.room&&x>300?zone.room.ground(x,z):zone.inner&&zone.inner.has(x,z)?zone.inner.ground(x,z):(shipW?shipW.top(x,z):terrain(x,z))-(zone.digAt?zone.digAt(x,z):0),onContextRestored(){waterUniforms.ready.value=0},bounds,landmarks,update,seed,/* 房間（船長室）放在 420 公尺外。人在房間裡的時候，外面的路還是要照常判斷，別的人才走得回去 */walkable:(x,z)=>zone.room&&x>300?zone.room.walk(x,z):zone.out(x,z),out:(x,z)=>edge(x,z)&&(zone.inner&&zone.inner.has(x,z)?zone.inner.walk(x,z):walkable(x,z)&&!(shipW&&shipW.block(x,z))&&!(zone.blockAt&&zone.blockAt(x,z))),onShip:(x,z)=>{if(!shipW)return false;const u=window.Sunscarab.out(x-wreck[0]),v=z-wreck[1]-window.Sunscarab.SZ;return !!u&&v>u[0]-.6&&v<u[1]+.6},route:path.concat(trail.slice(1)),roads:royal.roads,royal,built,stones:iw,pyramid:{x:pyramid[0],z:pyramid[1],half:HP,top:window.DesertBuild.TOP},ship,sand:{digs:digU.value,mat:digMat,color:sandColor,at:sandAt,step}};
  return zone;
};
})();
