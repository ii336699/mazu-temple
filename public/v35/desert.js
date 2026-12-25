/* 無盡沙漠: single height field, seed-driven landmarks and a walk-through tomb. */
(function(){
'use strict';
window.TianhouZones=window.TianhouZones||{};
window.TianhouZones.desert=function(T,scene,opts={}){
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
  hemi.color.set(0xffebde);hemi.groundColor.set(0xb791a7);hemi.intensity=.76;if(!hemi.parent)g.add(hemi);
  const sun=scene.getObjectByName('Preview Sun')||new T.DirectionalLight();sun.color.set(0xffdfaa);sun.intensity=1.42;sun.position.set(-68,61,32);if(!sun.parent)g.add(sun);
  const cool=new T.DirectionalLight(0xbdcfed,.28);cool.position.set(53,25,-60);g.add(cool);
  // High, dry noon-blue sky: luminous cirrus over the oasis, not the same
  // peach sunset as the cowboy badlands. The clouds are one cheap moving shader.
  const skyClock={value:0};
  const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{
    dust:{value:c('#efceab')},horizon:{value:c('#cce7ee')},zenith:{value:c('#5a8dd2')},
    highBlue:{value:c('#9ec8ec')},sunlight:{value:c('#ffefca')},cirrus:{value:c('#f3f8f6')},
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
      vec2 q=w*vec2(1.32,5.45)+vec2(-.45,.81)+breeze*vec2(.009,.018);
      float warp=n2(q*vec2(1.1,.38)+3.1);
      float broad=n2(q*vec2(.78,1.08)+vec2(warp*.83,warp*1.52));
      float filament=n2(q*vec2(1.63,3.90)+vec2(warp,warp*1.3));
      float veil=smoothstep(.59,.83,broad*.78+filament*.22)*smoothstep(.06,.19,h)*(1.-smoothstep(.61,.89,h));
      float edgeBand=pow(max(0.,n2(q*vec2(.55,1.25)-2.8)-.07),3.);
      col=mix(col,cirrus,clamp(.69*veil+edgeBand*.085*smoothstep(.04,.18,h),0.,.89));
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
    };
    m.customProgramCacheKey=()=>'desertCutSandstone3';return m;
  }
  const blocks=palette.map(cutStone);const rust=mat('#ae7059'),terracotta=mat('#b66c57');
  const rockM=['#b57963','#d39473','#e0a482','#b98677','#be8066'].map(v=>mat(v));
  const trunk=mat('#a77859'), trunkLight=mat('#bd8a60');
  const leaf=['#487751','#5b8959','#7ca067','#adad7a','#356e65'].map(h=>mat(h));
  const minor=[mat('#d8a087'),mat('#e5b48b'),mat('#ae7a68'),mat('#efc18b')];
  const xSide=random()<.5?-1:1;
  const spawn=[range(-6,6),101];
  const oasis=[range(44,62)*xSide,range(31,55)];
  const pyramid=[range(24,48)*-xSide,range(-39,-21)];
  const tomb=[pyramid[0]+range(30,39)*xSide,pyramid[1]-range(1,12)];
  const stoneGate=[range(-12,12),72];
  const passage=[range(3,17)*xSide,range(3,14)];
  const end=[range(24,44)*xSide,-85];
  const basin={x:oasis[0]+4*xSide,z:oasis[1]-4,rx:13.8,rz:10.8,y:.29};
  const path=[spawn,stoneGate,[oasis[0]-13*xSide,oasis[1]+6],[oasis[0]-15*xSide,oasis[1]-10],passage,[pyramid[0],pyramid[1]+21],[tomb[0],Math.max(pyramid[1]+21,tomb[1]+18)],[tomb[0],tomb[1]+9],[tomb[0]+20*xSide,tomb[1]+4],[end[0],end[1]+16],end];
  const dist=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],t=sat(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1));return Math.hypot(x-a[0]-t*u,z-a[1]-t*v)};
  const distPath=(x,z)=>{let v=Infinity;for(let i=1;i<path.length;i++)v=Math.min(v,dist(path[i-1],path[i],x,z));return v};
  const ellipse=(lx,lz,rx,rz)=>Math.hypot(lx/rx,lz/rz);
  const basinR=(x,z)=>{
    const u=(x-basin.x)/basin.rx,v=(z-basin.z)/basin.rz,a=Math.atan2(v,u);
    return Math.hypot(u,v)/(1+.10*Math.sin(a*2+.8)+.055*Math.cos(a*3-1.3)+.025*Math.sin(a*5));
  };
  const p1=range(0,6.3),p2=range(0,6.3),p3=range(0,6.3);
  const bounds=[-111,111,-108,109];
  function height(x,z){
    const s=x*.61+z*.38+5.9*Math.sin(z*.034+p2), q=z*.79-x*.56;
    const drift=field(x*.026-9,z*.022+13,80)-.5;
    const phase=s*.099+p1+.67*Math.sin(q*.043+p3)+1.5*drift;
    const up=.5+.5*Math.sin(phase+.23*Math.sin(phase));
    const ripple=up**(1.51+field(x*.014,z*.013,76)*1.25);
    const long=Math.pow(.5+.5*Math.sin(s*.048-q*.024+p2+.85*drift),1.6);
    const h=1.39+(2.35+3.92*field(x*.023,z*.023,82))*ripple+(1.40+2.62*field(x*.018+5,z*.015-6,83))*long;
    let flatten=1-sm(2.9,12,distPath(x,z));
    const setArea=(L,rx,rz)=>1-sm(.99,1.45,ellipse(x-L[0],z-L[1],rx,rz));
    flatten=Math.max(flatten,setArea(pyramid,20,21),setArea(tomb,16,19),setArea(stoneGate,10,8),setArea(end,12,10));
    let out=mix(h,1.12+.14*Math.sin(x*.037+z*.035),flatten);
    const b=basinR(x,z);
    const bFloor=mix(-.48,1.18,sm(.58,1.23,b));
    out=mix(out,bFloor,1-sm(1.18,1.62,b));
    return out;
  }

  // One indexed surface. Colors use world-scale harmonics and slope; nothing is a stacked path plane.
  const xmin=-119,zmin=-118,step=1.45,n=165,m=166,hh=new Float32Array(n*m);
  const verts=[], colors=[], inds=[], col=new T.Color(), sandA=c('#e8b57c'), sandB=c('#f4cc93'), sandC=c('#c56862'),
    pathA=c('#f3c492'), pathB=c('#dca77e'), waterRim=c('#aa8e62'), lagoonFloor=c('#8e805a');
  for(let iz=0;iz<m;iz++)for(let ix=0;ix<n;ix++){
    const x=xmin+ix*step,z=zmin+iz*step,y=height(x,z);hh[iz*n+ix]=y;verts.push(x,y,z);
    const s=Math.hypot(height(x+.45,z)-height(x-.45,z),height(x,z+.45)-height(x,z-.45))/0.9;
    const breadth=field(x*.053-5,z*.047+8,43), softness=field(x*.137,z*.126,46);
    col.copy(sandA).lerp(sandB,.20+.45*breadth+.08*softness);
    col.lerp(sandC,sm(.21,.71,s)*.20+.031*(1-softness));
    const edgeShift=(field(x*.28,z*.24,84)-.5)*1.05;
    col.lerp(pathA,(1-sm(2.3,5.6,distPath(x,z)+edgeShift))*(.33+.17*breadth));
    const wet=1-sm(.93,1.20,basinR(x,z));col.lerp(waterRim,wet*.58);col.lerp(lagoonFloor,1-sm(.61,1,basinR(x,z)));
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
  const groundMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  groundMat.onBeforeCompile=h=>{
    h.vertexShader='varying vec3 desertWorld;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndesertWorld=position;');
    h.fragmentShader='varying vec3 desertWorld;\n'+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 w=desertWorld.xz;float pixel=max(fwidth(w.x),fwidth(w.y));
     float warp=.88*sin(w.y*.178+sin(w.x*.125))+.71*cos(w.x*.199-w.y*.067);
     float field=sin(w.y*.114+w.x*.068+warp)*cos(w.x*.123-w.y*.15);
     float wind=sin(dot(w,vec2(2.5,3.3))+2.6*warp+1.6*sin(w.y*.57+w.x*.26));
     float grit=fract(sin(dot(floor(w*27.),vec2(12.9898,78.233)))*43758.5453)-.5;
     diffuseColor.rgb*=1.+wind*.043*smoothstep(-.77,.72,field)*(1.-smoothstep(.08,.39,pixel))+grit*.073*(1.-smoothstep(.012,.07,pixel));`);
  };
  groundMat.customProgramCacheKey=()=>'seamlessDesertTerrain1';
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
  // Footings are based on the highest terrain sample under each structure.
  const P=group(...[pyramid[0],terrain(...pyramid)-.09,pyramid[1]]);
  const base=29.0; const layers=24,dy=.78;
  const capstone=mat('#d7ab78',.66), trim=mat('#eab98b');
  // Weathered monolithic outer casing. Long, quiet planes alternate with
  // localized erosion; do not repeat the same unit across all four elevations.
  const bodyMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91});
  const exposed=c('#bd876d'),creamStone=c('#e1b68c'),vein=c('#b67762'),rise=layers*dy+.10;
  const sampleLevels=[0,.36,.84,1.41,1.92,2.49,3.08,3.79,4.45,5.19,6.04,7.12,8.31,9.72,11.02,12.45,14.03,15.64,17.05,18.07,rise],NX=36;
  const pd=[],pc=[],pii=[];
  function pyramidHalf(y){return mix(base*.5,.79,Math.max(0,y)/rise);}
  for(let f=0;f<4;f++){
    const a=f*pi*.5,sn=Math.sin(a),cs=Math.cos(a),off=pd.length/3;
    for(let j=0;j<sampleLevels.length;j++){
      const y=sampleLevels[j],half=pyramidHalf(y);
      for(let i=0;i<=NX;i++){
        const u=(i/NX)*2-1, can=sm(.0,.10,1-Math.abs(u))*(1-sm(15.4,rise,y)),x=u*half;
        const chip=field(x*.39+f*22,y*.48,79)-.50;
        const wash=field(x*.137-5*f,y*.35+2*f,90);
        const detail=field(x*.64+f*19,y*.67,89);
        const worn=(1-sm(1.1,13.5,y));
        // The south-west foot lost more of its casing. Break it along a
        // fault that climbs obliquely through one face, not a wallpaper band.
        const line=-9.75+(.52+f*.06)*y+1.26*(wash-.5);
        const broken=(f===0?1:f===3?.72:.22)*(1-sm(1.4,4.3,Math.abs(x-line)))*(1-sm(6.8,11.9,y))*can;
        const spill=(1-sm(.35,1.44,Math.abs(x-5.7+.22*y+1.8*(wash-.5))))*sm(1.9,3.8,y)*(1-sm(8.3,13.6,y))*can;
        const eroded=worn*sm(.39,.75,wash)*can;
        const brokenLip=sm(.30,.66,detail)*broken;
        const d=half+can*.14*(wash-.50)+eroded*(-.21+.52*chip)-brokenLip*.58-spill*.12;
        const ledge=can*(field(x*.35,y*.41+11*f,86)-.50)*(.13+broken*.27);
        pd.push(x*cs+d*sn,y+ledge,d*cs-x*sn);
        const col=creamStone.clone().lerp(exposed,eroded*.76+.21*(1-wash)+broken*.33);
        col.lerp(vein,brokenLip*.32+spill*.15);
        col.multiplyScalar(.91+.123*wash+.033*chip+.024*detail);pc.push(col.r,col.g,col.b);
        if(i&&j){const d=off+j*(NX+1)+i,q=d-NX-1;pii.push(q-1,q,d-1,q,d,d-1);}
      }
    }
  }
  const casing=new T.BufferGeometry();
  casing.setAttribute('position',new T.Float32BufferAttribute(pd,3));casing.setAttribute('color',new T.Float32BufferAttribute(pc,3));casing.setIndex(pii);casing.computeVertexNormals();
  mesh(casing,bodyMat,0,0,0,P).name='金字塔整面磨蝕砂岩';
  // Local repair fragments are retained only beside the base of the windward face.
  for(const [x,y,w,d] of [[-10.6,.44,3.32,.81],[-7.7,.39,2.19,.77],[-5.62,.38,1.70,.64],[-10.25,1.18,2.74,.66],[-8.05,1.12,1.47,.62],[-10.52,1.87,2.09,.60],[8.70,.37,2.76,.72],[11.20,.44,1.96,.86]]){
    const o=dressed(P,blocks[fieldHash(Math.floor(x*10),Math.floor(y*10),86)>.5?0:2],x,y,pyramidHalf(y)-.19,w,.55+d*.18,d);o.rotation.z=.012*(x>0?-1:1);
  }
  dressed(P,trim,0,layers*dy+.105,0,1.74,.21,1.74);
  const summit=mesh(new T.ConeGeometry(1.18,1.28,4,1),capstone,0,layers*dy+.84,0,P);summit.rotation.y=pi/4;
  // Subtle split through a few facing stones, not decorative bevels on every block.
  P.name='風化砂岩覆面與金字塔覆頂石';disk(pyramid[0],pyramid[1],0);
  wall(pyramid[0]-base/2-.35,pyramid[0]+base/2+.35,pyramid[1]-base/2-.35,pyramid[1]+base/2+.35);
  const Pdoor=group(pyramid[0],terrain(pyramid[0],pyramid[1]+16)-.07,pyramid[1]+16);
  const bronze=mat('#c88756',.72,{metalness:.10}), teal=mat('#477e77'), dark=mat('#695447');
  for(let side of [-1,1]){
    dressed(Pdoor,blocks[0],side*2.29,.25,-.08,1.18,.49,1.92);
    dressed(Pdoor,blocks[2],side*2.16,2.37,-.30,.94,3.78,1.88);
    dressed(Pdoor,blocks[1],side*2.16,4.32,-.22,1.16,.29,1.73);
    if(side<0)box(Pdoor,teal,side*2.16,2.66,.649,.105,1.26,.027);
  }
  block(Pdoor,blocks[4],0,4.43,0,5.52,.69,1.27);
  block(Pdoor,trim,0,4.89,0,5.91,.23,1.43);
  box(Pdoor,dark,0,1.74,-.19,3.22,3.8,.14);
  const seal=mesh(new T.CylinderGeometry(.60,.60,.10,24),bronze,0,2.42,-.07,Pdoor);seal.rotation.x=pi/2;
  for(let i=0;i<9;i++){const a=tau*i/9;box(Pdoor,teal,Math.sin(a)*.36,2.42+Math.cos(a)*.36,0,.074,.10,.036).rotation.z=-a;}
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
      const x=(.46+j*.32)*side,y=3.61+j*.043;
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
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)block(Q,minor[(i+j+8)%4],i*1.54,.045,-4.41+j*1.52,1.50,.14,1.48);
  const lid=mat('#f4cd99'), indigo=mat('#70687d');
  block(Q,rust,0,.47,-3.53,2.49,.67,1.43);
  block(Q,bronze,0,.84,-3.53,2.69,.23,1.61);
  block(Q,lid,0,1.04,-3.53,2.40,.19,1.35);
  block(Q,indigo,0,1.152,-3.53,.72,.04,.73,pi/4);
  qw(-1.38,1.38,-4.36,-2.72);
  for(const s of [-1,1]){
    block(Q,blocks[4],s*2.89,.18,1.24,1.24,.38,1.19);qw(s*2.89-.6,s*2.89+.6,.63,1.85);
    for(let j=0;j<5;j++)block(Q,blocks[(j+2)%8],s*2.89,.53+j*.53,1.24,.77,.53,.75);
    block(Q,bronze,s*2.89,3.18,1.24,1.06,.30,1.03);
    for(let j=0;j<3;j++)block(Q,blocks[j+2],s*4.30,.32+j*.20,7.25+j*.6,.9+.2*j,.25,.92,.2*s);
  }
  // Subdivide across the shoreline to shade by ACTUAL sampled basin depth.
  const wpos=[],windix=[],depths=[],N=88,RINGS=14,shore=[];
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
  const wm=new T.ShaderMaterial({extensions:{derivatives:true},uniforms:{time,deep:{value:c('#177f83')},mid:{value:c('#55b0a4')},
    shallow:{value:c('#a5be98')},sky:{value:c('#d6ebe3')},mist:{value:c('#edc5b4')}},
    vertexShader:`attribute float depthHint;varying float depth,fogD;varying vec3 wPos;
      void main(){depth=depthHint;wPos=position;vec4 m=modelViewMatrix*vec4(position,1.);fogD=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`uniform float time;uniform vec3 deep,mid,shallow,sky,mist;varying float depth,fogD;varying vec3 wPos;
      void main(){vec2 p=wPos.xz;float d=depth,pix=max(fwidth(p.x),fwidth(p.y));
      float s1=sin(dot(p,vec2(.81,.56))+time*.34),s2=sin(dot(p,vec2(-.58,1.08))+time*.48);
      float s3=sin(dot(p,vec2(1.77,-1.34))-time*.52),s4=sin(dot(p,vec2(3.71,2.27))-time*.87);
      vec3 normal=normalize(vec3(.044*s1-.03*s2+.013*s4,1.,.059*s2-.028*s3-.018*s4));
      vec3 view=normalize(cameraPosition-wPos);float fresnel=pow(1.-clamp(dot(view,normal),0.,1.),4.);
      vec2 q=p*2.6+vec2(s1,s2)*.31;float cell=abs(sin(q.x+sin(q.y*.61+time*.26))*.76+sin(q.y+sin(q.x*.46-time*.28))*.52);
      float caustic=exp(-18.*cell)*smoothstep(.008,.052,d)*(1.-smoothstep(.45,.74,d))*(1.-smoothstep(.12,.5,pix));
      vec3 tint=mix(shallow,mid,smoothstep(.002,.32,d));tint=mix(tint,deep,smoothstep(.30,.76,d));
      tint=tint*(1.+.043*s1+.03*s2)+sky*caustic*.26;
      tint=mix(tint,sky,.42*fresnel);
      vec3 reflection=reflect(-view,normal);float sparkle=pow(max(0.,dot(reflection,normalize(vec3(-.66,.60,.34)))),44.);
      tint+=vec3(.97,.76,.52)*sparkle*.22;
      float edge=(1.-smoothstep(.003,.044,d))*.24;
      tint=mix(tint,shallow,edge);
      gl_FragColor=vec4(mix(tint,mist,1.-exp(-fogD*fogD*.00005184)),1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`});
  const water=mesh(wg,wm);water.name='綠洲｜淺水深度與流動水光';
  function palm(x,z,h,angle){
    const a=group(x,terrain(x,z)-.13,z);
    const k=range(.70,1.2),bend=range(.27,1.04),dx=Math.cos(angle)*bend,dz=Math.sin(angle)*bend;
    /* 一整根連續的樹幹，深淺兩色共用同一圈點，節與節不會裂開（12/25 21:08 主委） */
    {const tp=[],ti=[[],[]],N=10;
    for(let j=0;j<=11;j++){const t=Math.min(1,j/10),r=(.33-.16*t)*k*(j>10?.05:1);
      for(let i=0;i<N;i++){const u=i*tau/N,l=j*N+i,q=j*N+(i+1)%N;tp.push(dx*t*t+r*Math.cos(u),h*t+(j>10?.06:0),dz*t*t+r*Math.sin(u));
        if(j)ti[j%3===0?1:0].push(l-N,l,q-N,q-N,l,q);}}
    const all=new T.BufferGeometry();all.setAttribute('position',new T.Float32BufferAttribute(tp,3));all.setIndex(ti[0].concat(ti[1]));all.computeVertexNormals();
    ti.forEach((ix,i)=>{const tg=new T.BufferGeometry();tg.setAttribute('position',all.attributes.position);tg.setAttribute('normal',all.attributes.normal);tg.setIndex(ix);mesh(tg,i?trunkLight:trunk,0,0,0,a);});}
    for(let j=0;j<10;j++){
      const th=j*tau/10+range(-.17,.17),len=range(2.5,4.5)*k;
      const p=[],indices=[];
      for(let l=0;l<=12;l++){
        const t=l/12,w=.50*Math.sin(pi*t)**.78*(.92+.24*(l%2))*k;
        const y=h+Math.sin(t*pi*.98)*1.53*k-t*t*(1.05+.6*(j%3))*k;
        const xx=dx+Math.cos(th)*len*t,zz=dz+Math.sin(th)*len*t;
        p.push(xx+w*Math.sin(th),y-.18*Math.sin(pi*t),zz-w*Math.cos(th),xx,y+.11*Math.sin(pi*t),zz,xx-w*Math.sin(th),y-.22*Math.sin(pi*t),zz+w*Math.cos(th));
        let l2=l*3;if(l)indices.push(l2-3,l2,l2-2,l2-2,l2,l2+1,l2-2,l2+1,l2-1,l2-1,l2+1,l2+2);
      }
      const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(p,3));fg.setIndex(indices);fg.computeVertexNormals();
      const lmat=leaf[j%leaf.length];lmat.side=T.DoubleSide;
      mesh(fg,lmat,0,0,0,a);
      const feathers=[],fi=[],co=Math.cos(th),si=Math.sin(th);
      for(let n=2;n<10;n++)for(const s of [-1,1]){
        const t=n/12,w=Math.sin(pi*t)*k,zlen=len*t,py=h+Math.sin(t*pi*.98)*1.53*k-t*t*(1.05+.6*(j%3))*k;
        const x=dx+co*zlen,z=dz+si*zlen,f=feathers.length/3;
        const p=(d,b,e)=>[x+co*d-si*b*s,py+e,z+si*d+co*b*s];
        feathers.push(...p(-.16,w*.17,-.02),...p(.08,w*.22,.01),...p(.35,w*.72,-.13),...p(.61,w*1.01,-.44),...p(.19,w*.71,-.19));
        fi.push(f,f+1,f+2,f,f+2,f+4,f+4,f+2,f+3);
      }
      const fgeo=new T.BufferGeometry();fgeo.setAttribute('position',new T.Float32BufferAttribute(feathers,3));fgeo.setIndex(fi);fgeo.computeVertexNormals();mesh(fgeo,lmat,0,0,0,a);
    }
    for(let i=0;i<4;i++){const k=i*tau/4,o=mesh(sphere,rust,dx+Math.cos(k)*.40,h-.29,dz+Math.sin(k)*.40,a);o.scale.set(.22,.27,.23)}
    disk(x,z,.4);
  }
  for(let i=0;i<14;i++){
    const t=i*tau/14+range(-.12,.12),rr=range(1.16,1.41);
    const x=basin.x+Math.cos(t)*basin.rx*rr,z=basin.z+Math.sin(t)*basin.rz*rr;
    if(distPath(x,z)>3.6)palm(x,z,range(4.9,8.2),t*.8+range(0,2));
  }

  function stone(x,z,k,i,trimY=-.12){
    const o=mesh(sphere,rockM[i%5],x,terrain(x,z)+k*.23+trimY,z);
    o.scale.set(k*range(.8,1.23),k*range(.54,.82),k*range(.77,1.40));
    o.rotation.set(range(-.26,.26),range(0,tau),range(-.4,.44));return o;
  }
  // The escarpment is a single eroded profile with inclined sediment bands,
  // not a pile of round stacked primitive rocks.
  const sedimentMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
  function outcrop(x,z,s){
    const a=group(x,terrain(x,z)-.57,z),th=range(0,tau),P=[],C=[],I=[];
    const rings=[[0,1],[.29,1.0],[1.14,.87],[1.62,.84],[2.01,.83],[2.15,.72],
      [3.08,.68],[3.21,.60],[4.18,.57],[4.39,.49],[5.22,.40],[5.64,.12],[5.76,0]];
    const sediment=['#ae776c','#c18c75','#daaa88','#bc806c','#cf927b','#e6b795','#c08676',
      '#d99d83','#b98074','#d9a48b','#efbb98','#e6af90','#e6af90'].map(c);
    for(let k=0;k<rings.length;k++){
      const [y,r]=rings[k];for(let j=0;j<17;j++){
        const f=j*tau/17,v=(1+.15*Math.cos(f*3+th)+.11*Math.sin(f*5+th*.4)+.04*Math.sin(f*9+k*.21))*r;
        P.push(s*(Math.cos(f)*v*6.38+Math.sin(k*.28+th)*k*.10),s*(y+(.35*Math.sin(f*3+th)+.23*Math.sin(f*7+k*.35))*r),s*(Math.sin(f)*v*4.28+Math.cos(k*.38+th)*k*.10));
        const hue=sediment[k].clone().multiplyScalar(.94+.12*Math.sin(f*7+th)*Math.cos(f*4));
        C.push(hue.r,hue.g,hue.b);
        if(k>0){let m=k*17+j,n=k*17+(j+1)%17;I.push(m-17,m,n-17,m,n,n-17)}
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();const o=mesh(geo,sedimentMat,0,0,0,a);o.rotation.y=th;
    for(let j=0;j<6;j++){const a=tau*j/6,b=range(3,6)*s;stone(x+Math.sin(a)*b,z+Math.cos(a)*b,s*range(.74,1.24),j)}
    disk(x,z,3.7*s);
  }
  const ridges=[[-90,-62],[-83,35],[-70,81],[67,-80],[87,-59],[87,1],[82,77],[-33,-91]];
  ridges.forEach(([x,z])=>{const a=x+range(-6,6),b=z+range(-7,7),k=range(.96,1.75);if(distPath(a,b)>9*k)outcrop(a,b,k);});
  const iw=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),minor[2],540);
  const dummy=new T.Object3D();
  function inst(obj,i,x,z,w,h,d,y=0){dummy.position.set(x,terrain(x,z)+y,z);dummy.rotation.set(range(-.14,.14),range(0,tau),range(-.16,.16));dummy.scale.set(w,h,d);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix)}
  for(let i=0,j=0;i<iw.count&&j<2400;j++){
    const x=range(-109,109),z=range(-104,108),scale=range(.10,.59);
    if(basinR(x,z)<.98||distPath(x,z)<1.6||ellipse(x-pyramid[0],z-pyramid[1],17,17)<1||ellipse(x-tomb[0],z-tomb[1],9,9)<1)continue;
    inst(iw,i++,x,z,scale,scale*.55,scale*.59,scale*.08);
  }
  iw.instanceMatrix.needsUpdate=true;g.add(iw);
  const rush=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}),rp=[],rc=[],ri=[];
  const leafA=c('#4e7550'),leafB=c('#c0b276'),tipColor=c('#e3d1a2');
  function reedBlade(x,z,h,ang,w,bend){
    const y=terrain(x,z)-.036,sn=Math.sin(ang),cs=Math.cos(ang),f=rp.length/3;
    for(let i=0;i<=4;i++){
      const t=i*.25,B=bend*t*t,H=y+h*t,ww=w*(1-.92*t),xc=x+cs*B,zc=z+sn*B;
      const leafCol=leafA.clone().lerp(leafB,t*.77);
      for(let j of [-1,1]){rp.push(xc+ww*sn*j,H,zc-ww*cs*j);rc.push(leafCol.r,leafCol.g,leafCol.b)}
      if(i){const a=f+i*2;ri.push(a-2,a-1,a,a,a-1,a+1)}
    }
  }
  function seedHead(x,z,h,a){
    const y=terrain(x,z),cs=Math.cos(a),sn=Math.sin(a),l=h*.19;
    reedBlade(x,z,h,a,.024,.17);
    const x1=x+cs*.16,z1=z+sn*.16,k=rp.length/3;
    for(let j=0;j<6;j++){
      const t=j/5,r=.105*Math.sin(pi*t)**.55;
      rp.push(x1-r*sn,y+h-l*.45+t*l,z1+r*cs,x1+r*sn,y+h-l*.45+t*l,z1-r*cs);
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
      reedBlade(xx,zz,range(.34,1.0),a,.031,range(.15,.54));if(i%5===0)seedHead(xx,zz,range(.79,1.28),a);
    }
    if(cluster%3===2||cluster%8===1){
      const k=range(.65,1.43);
      // A half-submerged anchor, a wetter low fragment and a dry slab upbank.
      // Repetition gives the shore rhythm without a continuous ring of stones.
      stone(basin.x+sx*.992,basin.z+sz*.992,k,cluster,-.15);
      stone(basin.x+sx*1.03-.38,basin.z+sz*1.018-.23,k*.65,cluster+1,-.19);
      stone(x+sx*.030,z+sz*.030,k*.74,cluster+3,-.13);
      if(cluster%4===1)stone(basin.x+sx*.94,basin.z+sz*.94,k*.47,cluster+3,-.17);
    }
  }
  const rgeo=new T.BufferGeometry();rgeo.setAttribute('position',new T.Float32BufferAttribute(rp,3));
  rgeo.setAttribute('color',new T.Float32BufferAttribute(rc,3));rgeo.setIndex(ri);rgeo.computeVertexNormals();const reeds=mesh(rgeo,rush);reeds.name='濕地香蒲與細蘆葦';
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
    const sx=pyramid[0]+s*5.3,sz=pyramid[1]+17.3;if(distPath(sx,sz)>2.0)statue(sx,sz,-s*.143,.88);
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
    const s=i%2===0?2.7:-2.7;const a=group(x+s,terrain(x+s,z)-.04,z);
    block(a,minor[i%4],0,.13,0,.83,.23,.71);block(a,rust,0,.35,0,.53,.27,.48);
    lamp(a,0,.76,0,.59);
    const flag=box(a,teal,0,1.16,.30,.27,.049,.31);flag.rotation.y=i%3*.22;
  }
  function entryArch(x,z){
    const a=group(x,terrain(x,z)-.03,z);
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
  const pillar=[passage[0]-5*xSide,passage[1]-5];
  for(let j=0;j<5;j++){
    const x=pillar[0]+j*range(4.0,4.7),z=pillar[1]+range(-.6,.6);
    if(Math.hypot(x-tomb[0],z-tomb[1])<11||distPath(x,z)<2.25)continue;
    const a=group(x,terrain(x,z)-.04,z);
    block(a,blocks[3],0,.17,0,1.83,.33,1.64);
    block(a,blocks[4],0,1.28,0,.77,2.20,.79,.06);
    const t=mesh(new T.ConeGeometry(.66,.79,4),blocks[0],0,2.68,0,a);t.rotation.y=pi/4+.06;
    for(let j=0;j<5;j++)box(a,j%2===0?teal:bronze,0,.63+j*.30,.407,.24,.076,.026).rotation.z=j%2?pi/4:0;
    disk(x,z,.86);
  }
  const edge=(x,z)=>x>bounds[0]+.2&&x<bounds[1]-.2&&z>bounds[2]+.2&&z<bounds[3]-.2;
  const solidAt=(x,z,mob=.265)=>solid.some(o=>o.r!=null?(o.r>0&&Math.hypot(o.x-x,o.z-z)<o.r+mob):(x>o.x0-mob&&x<o.x1+mob&&z>o.z0-mob&&z<o.z1+mob));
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
    {name:'沉砂金字塔',x:pyramid[0],z:pyramid[1]+21},
    {name:'古墓前庭',x:tomb[0],z:tomb[1]+9},
    {name:'歸途石門',x:end[0],z:end[1]}
  ];
  // Batch static props by material within spatial cells; the raw art is not decimated.
  g.updateMatrixWorld(true);
  const batches=new Map(), v0=new T.Vector3(), n0=new T.Vector3(), nf=new T.Matrix3();
  g.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o===groundMesh||o===water||o===skyDome||o===reeds||o.geometry.attributes.color||Array.isArray(o.material)||o.material.map)return;
    const geo=o.geometry, p=geo.attributes.position, n=geo.attributes.normal, idx=geo.index;
    const w=new T.Vector3().setFromMatrixPosition(o.matrixWorld);
    const k=o.material.uuid+':'+Math.floor(w.x/36)+','+Math.floor(w.z/36);
    const B=batches.get(k)||{positions:[],normals:[],indices:[],m:o.material,original:[]};
    batches.set(k,B);B.original.push(o);const off=B.positions.length/3; nf.getNormalMatrix(o.matrixWorld);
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
    geo.setIndex(B.indices);const o=mesh(geo,B.m);o.name='沙漠場景批次';o.castShadow=B.m!==bloom;o.receiveShadow=true;
  }
  // model transform, textures, ambient and route metadata stay local to the returned scene.
  function update(t,dt,camera){if(Number.isFinite(t)){time.value=t;skyClock.value=t%8192;}if(camera&&camera.position)skyDome.position.copy(camera.position);}
  return {spawn,lookAt:stoneGate,ground:terrain,bounds,landmarks,update,seed,walkable,route:path};
};
})();
