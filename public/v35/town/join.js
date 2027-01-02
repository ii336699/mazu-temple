// Compose the two private previews in V24 world coordinates. Never attach a
// second renderer, camera, input handler or animation loop.
window.TianhouZones.joinTown=async function(T,scene,forest,camera,renderer,mobile35=false,report35=()=>{}){
 const file=name=>new URL('town/'+name,document.baseURI).href;
 async function read(name,json=false){
  const r=await fetch(file(name));if(!r.ok)throw Error(name);
  return json?r.json():r.arrayBuffer();
 }
 // Leave a paint opportunity between expensive mobile builds.
 const pause35=()=>new Promise(done=>{
  if(!mobile35||document.hidden||typeof requestAnimationFrame!=='function')return setTimeout(done,0);
  const id=requestAnimationFrame(()=>{clearTimeout(timer);setTimeout(done,0);});
  const timer=setTimeout(()=>{cancelAnimationFrame(id);done();},100);
 });
 const group=new T.Group(),city=new T.Group(),temple=new T.Group(),coast=new T.Group();
 group.name='南岸小鎮・天后宮';city.name='老街與天后大廈';temple.name='天后宮・廟埕與殿堂';coast.name='南岸沙灘';
 scene.add(group);group.add(city,temple,coast);
 // grass, road markings and temple stones are shaded separately. Only
 // choose a smaller mip of the background colour atlas on phones.
 const quality35=new URLSearchParams(location.search).get('land');
 const compact35=quality35==='2k'||(quality35!=='4k'&&
   (Math.min(window.innerWidth,window.innerHeight)<=540||
    (window.matchMedia?.('(pointer: coarse)')?.matches&&Math.min(window.innerWidth,window.innerHeight)<=900)));
 const baseColour35=()=>new T.TextureLoader().loadAsync(file('land.jpg'));
 const terrain35=compact35?new T.TextureLoader().loadAsync(file('land-2k.jpg')).catch(baseColour35):baseColour35();
 const [tex,mask,layout,turf]=await Promise.all([terrain35,read('walk.bin'),read('scene.json',true),read('turf.rle')]);
 tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
 const bits=new Uint8Array(mask),beach=strand(T,coast);
 if(mobile35)await pause35();
 const field=townTurf24(T,turf,forest.meadowShader);
 const east28=eastBank28(T,group,forest);
 if(mobile35)await pause35();
 const road=landscape(T,group,tex,beach.sand,forest.ground,field,east28);
 await pause35();
 outside(T,temple);
 let shell,inside,art,garden,statue;
 if(mobile35){
  await pause35();report35('正在建立主殿…');
  const hallReady35=hall24(T,temple,read);
  shell=await hallReady35;
  await pause35();report35('正在布置殿內…');
  inside=await restoreV24Interiors(T,temple,hallReady35);
  await pause35();report35('正在建立小鎮街道…');
  art=await streets(T,layout.town,city);
  await pause35();report35('正在布置庭園…');
  garden=await gardens24(T,temple);
  await pause35();report35('正在安放神像…');
  statue=await statue31(T,temple,read,forest.snow27);
 }else{
 const hallReady35=hall24(T,temple,read);
 const later35=async work=>{await pause35();return work();};
 [shell,inside,art,garden,statue]=await Promise.all([
  hallReady35,restoreV24Interiors(T,temple,hallReady35),
  later35(()=>streets(T,layout.town,city)),later35(()=>gardens24(T,temple)),
  statue31(T,temple,read,forest.snow27)
 ]);
 }
 await pause35();
 if(!shell||!inside||!city.children.length)throw Error('小鎮或廟宇未載入');
 const sideFix35=sideHall35(T,temple);
 const cherries=temple.children.filter(o=>o.name==='參道櫻花'||o.name==='廟埕許願櫻');
 for(const o of cherries)o.userData.viewBounds=new T.Sphere(o.position,12);
 const I=garden.inn;
 garden.east.updateWorldMatrix(true,true);
 const rooms=garden.east.children.filter(o=>o.visible).map(o=>{
  // r128 setFromObject ignores instance matrices. Include every crown and trunk.
  const box=new T.Box3();
  o.traverse(m=>{
   if(!m.geometry)return;
   const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();
   if(!m.isInstancedMesh){box.union(g.boundingBox.clone().applyMatrix4(m.matrixWorld));return;}
   const mat=new T.Matrix4(),b=new T.Box3();
   for(let i=0;i<m.count;i++){m.getMatrixAt(i,mat);box.union(b.copy(g.boundingBox).applyMatrix4(mat.premultiply(m.matrixWorld)));}
  });
  if(box.isEmpty())box.setFromObject(o);
  const shell=box.min.x<37.3||box.max.x>60.6||box.min.z< -39.6||box.max.z> -15.4;
  o.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=shell&&!m.material.transparent;}});
  // 12/25: lamps and glows popped in and out 14 m from the camera, inside the same room. They are cheap, so they stay lit through the whole building.
  let glow=false;o.traverse(m=>{const q=m.material;if(m.isSprite||q&&!Array.isArray(q)&&q.emissive&&(q.emissiveIntensity||0)>.3&&q.emissive.r+q.emissive.g>.6)glow=true;});
  // A glow always turns to face you: its box needs the same width every way, or it is cut at the edge of the view.
  if(o.isSprite){const r=Math.max(box.max.x-box.min.x,box.max.y-box.min.y,box.max.z-box.min.z)/2;const c=box.getCenter(new T.Vector3());box.min.copy(c).addScalar(-r);box.max.copy(c).addScalar(r);}
  return [o,box,shell?92:18,glow];
 });
 let upstairs=false;
 function selectFloor(loc){upstairs=loc?.spot==='suite';}
 const onRamp=(x,z)=>x>=32&&x<=34.2&&z<=-30.4&&z>=-40.2;
 function upstairsWalk(x,z){
  if(z< -42.1||x<32.24||x>60.66||z> -15.28)return false;
  if(z< -40.24)return x<49.72;
  if(x<34.88)return onRamp(x,z)&&x<33.96;
  if(x<36.77)return true;
  const row=I.suites.slice(0,4).find(S=>z>S.s0+.21&&z<S.s1-.21);
  const corridor=x>47.86&&x<49.74;
  if(corridor)return true;
  if(!row||Math.abs(x-47.6)<.26)return false;
  if(Math.abs(x-37)<.26||Math.abs(x-50)<.27)return Math.abs(row.dz-z)<.408;
  const bath=40.45+(x>49?12.6:0);
  if(x<bath+.19&&Math.abs(z-row.s1+2.95)<.19)return false;
  if(Math.abs(x-bath)<.19&&z>row.s1-2.95&&Math.abs(z-row.s1+1.2)>.29)return false;
  return true;
 }
 const light=new T.PointLight(0xffce80,1.55,5.2);light.position.set(62,3.23,-64.76);city.add(light);
 // Fade the bank into the very same albedo used for the town. The meshes
 // share the edge at z=-123 and have no overlapping triangles.
 const surface=forest.root.getObjectByName('原版連續地形｜草皮與步道共用一張網格').children[0].material;
 const compile=surface.onBeforeCompile;
 surface.customProgramCacheKey=()=>'forest-town-bank35';
 surface.onBeforeCompile=function(s,...args){
  compile.call(this,s,...args);
  s.uniforms.townLand={value:tex};
  s.uniforms.townTurf=field.uniform;
  s.fragmentShader='uniform sampler2D townLand;\n'+stoneCourse25+streetSurface30+s.fragmentShader.replace(forest.meadowShader,forest.meadowShader+field.glsl).replace('diffuseColor.rgb*=col;',`
   float roadFootprint=length(fwidth(w.xz));
   if(w.z> -131.8 && w.x<146.){
    vec2 townUV=vec2((w.x+110.)/256.,1.-(w.z+140.)/256.);
    vec3 paving=sRGBToLinear(texture2D(townLand,townUV)).rgb;
    vec3 street=street29(townGrass24(paving,w.xz),w.xz,roadFootprint);
    col=mix(col,street,smoothstep(-131.8,-131.5,w.z));
   }
   diffuseColor.rgb*=col;`);
 };
 // Painted storefront environment, shared by every pane. No render target,
 // scene capture or per-frame redraw. Each 64px side uses the same panorama.
 const sun=scene.getObjectByName('Preview Sun'),sky=forest.skyDome;
 if(sky.parent===forest.root)scene.add(sky);
 // Distant wooded foothills outside the walk mesh. One static strip follows
 // both ends of town and the forest. Leave the southern beach and sea open.
 {
  const p=[],uv=[],idx=[],u=sky.material.uniforms;
  const edgeTone35=road.material.userData.court8.edgeTone35;
  road.material.userData.court8.coastTone35=u.seaHaze35;
  const [west,east,north,seam]=forest.bounds;
  const profile=[[-.18,-1.3],[0,0],[7,3.3],[17,5.2],[27,3.6],[47,12],[65,8],[87,20],[116,14],[153,31],[186,20]];
  function strip35(count,edge){
   const start=p.length/3,stride=profile.length;
   for(let i=0;i<=count;i++){
    const [x,z,nx,nz]=edge(i/count),forestSide=z<=seam;
    const startY=forestSide&&x<=166?forest.ground(x,z):-.014;
    for(let j=0;j<stride;j++){
     const [d,lift]=profile[j];
     const px=x+nx*d,pz=z+nz*d;
     const a=px*.071+pz*.047,b=pz*.115-px*.062;
     const form=.94+.34*Math.sin(a)+.21*Math.cos(b)+.12*Math.sin(3*a+b)+.055*Math.sin(7*b);
     const coast35=1-T.MathUtils.smoothstep(z,17,66);
     const h=startY*Math.max(0,1-d/24)+lift*form*coast35;
     const y=nx===-1&&forestSide&&window.MZ_YUNHU_TRAIL?window.MZ_YUNHU_TRAIL.rim(px,pz,h):h;
     p.push(px,y,pz);uv.push(Math.max(0,d),form);
     const k=start+i*stride+j;
     if(i&&j)idx.push(k-stride-1,k-stride,k-1,k-1,k-stride,k);
    }
   }
  }
  for(const sign of [-1,1]){
   const x=sign<0?west:east,tx=sign<0?-110:182;
   strip35(192,t=>{const z=64+(seam-64)*t;return [sign<0?tx:east28.edge(z),z,sign,0]});
   strip35(160,t=>{const z=seam+(north-seam)*t;return [x+(sign>0?east28.north(z):0),z,sign,0]});
   if(sign<0)strip35(12,t=>[tx+(x-tx)*t,seam,sign,0]);
   strip35(34,t=>[x,north,sign*Math.cos(t*Math.PI*.5),-Math.sin(t*Math.PI*.5)]);
  }
  strip35(138,t=>[west+(east-west)*t,north,0,-1]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  const mat=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{phase:u.phase,weather:u.cloudCover35,snow:forest.snow27,sea:u.seaHaze35,flash:u.lightning35,edgeTone35},
   vertexShader:`uniform float phase,weather,snow,flash;uniform vec3 sea,edgeTone35;varying vec3 color35;
   void main(){
    float night=max(0.,phase-1.),dusk=min(1.,phase);
    float range=length(position-cameraPosition);
    float layer=1.-exp(-uv.x*.013-range*.004);
    vec3 nearColor=mix(vec3(.265,.526,.363),vec3(.734,.824,.916),snow);
    nearColor*=.84+.19*uv.y+.07*sin(position.x*.51+position.z*.56);
    vec3 ridge=mix(nearColor,vec3(.27,.53,.612),smoothstep(3.,61.,uv.x));
    ridge=mix(ridge,ridge*vec3(1.,.64,.61),dusk);
    ridge=mix(ridge,vec3(.049,.101,.202)+nearColor*.106,night);
    vec3 mist=mix(mix(vec3(.991,.954,.822),vec3(1.,.652,.498),dusk),vec3(.234,.308,.513),night);
    vec3 haze=mix(mist,sea,.57);
    vec3 c=mix(ridge,haze,layer*.91);
    c=mix(c,mix(vec3(.573,.643,.685),vec3(.072,.108,.185),night),weather*.68);
    float base=smoothstep(-125.,-119.,position.z)*(1.-smoothstep(0.,35.+uv.y*14.,uv.x));
    vec3 foot35=edgeTone35*(.945+.055*uv.y);
    color35=mix(c+vec3(.65,.72,.88)*flash,foot35,base);
    float farCoast35=smoothstep(130.,220.,range)*smoothstep(3.,64.,position.z);
    color35=mix(color35,sea,farCoast35);
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec3 color35;void main(){gl_FragColor=vec4(color35,1.);}`
  });
  const rim=new T.Mesh(geo,mat);
  rim.name='遠山・林帶';rim.userData.noPick=true;rim.raycast=()=>{};
  rim.renderOrder=-9999;scene.add(rim);
 }
 function paneArt35(){
  function panel(color){
   const c=document.createElement('canvas');c.width=c.height=64;
   const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,64,64);
   return c;
  }
  const zenith=panel('#528dc3'),ground=panel('#46545f'),wall=panel('#528dc3');
  const g=wall.getContext('2d'),wash=g.createLinearGradient(0,0,0,64);
  for(const [p,c] of [[0,'#528dc3'],[.18,'#71add0'],[.46,'#cbe4e8'],[.54,'#e3cdb3'],[.64,'#8a9191'],[1,'#46545f']])wash.addColorStop(p,c);
  g.fillStyle=wash;g.fillRect(0,0,64,64);
  // A distant roofline, soft crowns, warm window accents and diagonal sheen.
  for(const [x,w,h] of [[0,6,4],[6,7,9],[13,5,6],[18,5,12],[23,9,8],[32,6,3],[38,8,7],[46,8,10],[54,4,6],[58,6,4]]){
   g.fillStyle='#5f8296';g.fillRect(x,37-h,w,h+2);
   g.fillStyle='#7798a6';g.fillRect(x,37-h,2,h);
   g.fillStyle='#ffe0af';if(h>6)g.fillRect(x+3,39-h,1.5,1.5);
  }
  for(const [x,y,r] of [[6,36,4],[11,35,5],[15,37,3],[31,35,5],[36,32,6],[42,35,4],[57,36,4]]){
   g.fillStyle='#427979';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
   g.fillStyle='#79aba0';g.beginPath();g.arc(x-1,y-r*.35,r*.55,0,Math.PI*2);g.fill();
  }
  for(const [x,w] of [[11,5],[19,1.4],[40,7],[50,2]]){
   const shine=g.createLinearGradient(0,6,0,53);
   shine.addColorStop(0,'rgba(230,248,255,0)');shine.addColorStop(.45,'rgba(230,248,255,.32)');shine.addColorStop(1,'rgba(230,248,255,0)');
   g.fillStyle=shine;g.beginPath();g.moveTo(x+10,6);g.lineTo(x+10+w,6);
   g.lineTo(x-8+w,53);g.lineTo(x-8,53);g.closePath();g.fill();
  }
  const art=new T.CubeTexture([wall,wall,zenith,ground,wall,wall]);
  art.name='小鎮玻璃・靜態街景';art.encoding=T.sRGBEncoding;art.needsUpdate=true;
  return art;
 }
 const env=paneArt35(),paneTint={value:new T.Vector3(1,1,1)};
 for(const o of art.display7){o.material.envMap=env;o.material.opacity=.14;o.material.needsUpdate=true;}
 Object.assign(art.glass,{envMap:env,reflectivity:.3,combine:T.MixOperation,needsUpdate:true});
 const panes28=[...new Set([art.glass,...art.display7.map(o=>o.material)])].map(m=>[m,m.reflectivity,m.specular?.clone()]);
 const paneChunk=T.ShaderChunk.envmap_fragment.replace('#ifdef ENVMAP_BLENDING_MULTIPLY',
   'envColor.rgb=min(vec3(1.),envColor.rgb*paneTint35);\n#ifdef ENVMAP_BLENDING_MULTIPLY');
 for(const [m] of panes28){
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-paneTint35';
  m.onBeforeCompile=function(h,...args){
   compile.call(this,h,...args);h.uniforms.paneTint35=paneTint;
   h.fragmentShader='uniform vec3 paneTint35;\n'+h.fragmentShader.replace('#include <envmap_fragment>',paneChunk);
  };
 }
 const cleanup=road.material.dispose.bind(road.material);
 road.material.dispose=()=>{env.dispose();field.mask.dispose();cleanup();};
 // The sea mirror sees the shoreline, never indoor ornaments or the far forest.
 const view=new T.Frustum(),vp=new T.Matrix4();
 // Keep the old lawn out of the channel and off the bridge decks.
 const mask28=field.mask.image;
 if(mask28?.data&&mask28.width===1024&&mask28.height===768){
  for(let j=36;j<388;j++)for(let i=978;i<1024;i++){
   const x=(i+.5)*.25-110,z=(j+.5)*.25-132;
   if(east28.land(x,z)>-.07&&!east28.bridges.some(b=>Math.abs(z-b.z)<1.65&&Math.abs(x-b.x)<b.h+.5))continue;
   const k=((767-j)*1024+i)*4;
   mask28.data[k]=255;mask28.data[k+1]=mask28.data[k+2]=mask28.data[k+3]=0;
  }
  // Yards bring their own ground: no town grass or meadow flowers inside a plot, nor on the lanes of the new houses (12/29).
  const bare28=(x0,x1,z0,z1)=>{
   for(let j=Math.max(0,Math.floor((z0+132)*4-.5));j<=Math.min(767,Math.ceil((z1+132)*4-.5));j++)
    for(let i=Math.max(0,Math.floor((x0+110)*4-.5));i<=Math.min(1023,Math.ceil((x1+110)*4-.5));i++){
     const k=((767-j)*1024+i)*4;mask28.data[k]=255;mask28.data[k+1]=mask28.data[k+2]=mask28.data[k+3]=0;
    }
  };
  for(const p of window.MZ_HM?.PLOTS||[]){const z0=p.back?p.z:p.z-p.d;bare28(p.x-p.w/2,p.x+p.w/2,z0,z0+p.d);}
  for(const q of [[-96.7,-26.3,-123.9,-119.9],[59.2,130.6,-98.4,-94.9],[79.8,130.6,-127.9,-123.9],[110.3,115.7,-127.9,-117],[70.8,87.3,-59.1,-55.3]])bare28(...q);
  field.mask.needsUpdate=true;
 }
 const lawn=forest.townLawn(group,field.mask,field.grass,view);
 const seaOmit=[inside,forest.root,forest.townCanopy,city,lawn.root];
 const sea=ocean(T,scene,camera,renderer,beach.shore,seaOmit,forest.snow27,beach);
 sea.surface.material.uniforms.seaHaze35=sky.material.uniforms.seaHaze35;
 sea.surface.material.uniforms.solar14=sky.material.uniforms.orb;
 sea.surface.material.uniforms.glare35=sky.material.uniforms.glare35;
 const paving=templeMirror25(T,scene,renderer,inside,road,[coast,sea.surface,forest.root,city,lawn.root,garden.east,garden.west]);
 const beachBox=new T.Box3(new T.Vector3(-130,-15,63),new T.Vector3(148,23,147));
 // Share one softened reflection with the river and ponds.
 const canal35=temple.getObjectByName('禪堂溪'),bath35=I.water;
 bath35.name='禪房・溫泉水面';
 const zen35=canal35.parent.parent,inn35=bath35.parent.parent;
 const quiet35=[forest.root,forest.townCanopy,lawn.root,coast];
 const roomDetails=inside.children.filter(o=>o.userData.accept).map(o=>[o,new T.Box3().setFromObject(o)]);
 const distant=new T.Box3(new T.Vector3(-108,-8,-303),new T.Vector3(166,52,-122.99));
 const townBounds=new T.Box3(new T.Vector3(-110,-8,-123),new T.Vector3(147,80,125));
 const lightOffset=forest.lightOffset;
 // The sand grid is far denser than the streets. Submit it only near the sea.
 const rg=road.geometry,idx=rg.index.array;
 let cut=0;
 while(cut<idx.length&&rg.attributes.position.getZ(idx[cut+1])<63.8)cut+=3;
 const beachGround=new T.BufferGeometry();
 for(const [k,attr] of Object.entries(rg.attributes))beachGround.setAttribute(k,attr);
 beachGround.setIndex(new T.BufferAttribute(idx.slice(cut),1));
 rg.setIndex(new T.BufferAttribute(idx.slice(0,cut),1));
 const beachMesh=new T.Mesh(beachGround,road.material);beachMesh.name='沙灘地面';beachMesh.receiveShadow=true;coast.add(beachMesh);
 const batches=[];
 city.updateMatrixWorld(true);
 for(const o of city.children){
  if(!o.visible||!o.isMesh||!o.geometry.attributes.position.count)continue;
  const b=new T.Box3().setFromObject(o);
  batches.push([o,b]);
 }
 forest.water35.bindTown(canal35,bath35,[
  [temple,coast,lawn.root],
  [...quiet35,...temple.children.filter(o=>o!==garden.west&&o!==zen35&&o.name!=='天后宮・連續外牆'&&!cherries.includes(o))],
  [...quiet35,city,road,...temple.children.filter(o=>o!==inn35)]
 ],batches);
 I.waterMat=bath35.material;
 function ground(x,z){
  if(east28.limit(x,z))return east28.height(x,z);
  // West Park crosses both walk masks. Feet and the seated pose share the deck.
  if(z< -122.2&&z> -125.8&&Math.abs(x-12)<1.8)
   return Math.max(Math.abs(x-12),Math.abs(z+124))<1.625?.12:.084;
  if(z<=-123)return forest.ground(x,z);
  if(z< -121)return forest.ground(x,-123)*(-121-z)*.5;
  if(x>=-37.4&&x<=-25&&Math.abs(z-I.G)<1.25)return 1.25*Math.sin(Math.PI*(x+37.4)/12.4);
  if(x< -37.4&&x>=-43.6&&Math.abs(z-I.G)<1.25)return .062;
  if(x<=-43.6&&x>=-45.25&&Math.abs(z-I.G)<1.32)return .06+.506*(-43.6-x)/1.65;
  if(onRamp(x,z))return I.F2*(-30.4-z)/9.8;
  if(upstairs&&x>=32&&x<=61&&z>=-42.4&&z<=-15)return I.F2;
  if(x<=-44.1&&x>=-62.9&&Math.abs(z+27.6)<8.61)return .566*Math.min(1,(-44.1-x)/1.05);
  if(z<63.8)return 0;
  if(z<67.6&&Math.abs(x)<=2.3)return -1.2*(z-63.8)/3.8;
  return beach.sand(x,z)-.01;
 }
 // Same footprints for the walker, the joystick and the tap-to-walk detours.
 // [x,z,radius] or [x,z,half width,half depth], including the player's clearance.
 const solids35=[[-10.5,27,1.65],[0,21.5,1.36],[9.6,35.2,1.12],[-13.6,23.4,.66,1.02]];
 for(const s of [-1,1])solids35.push([s*10.6,-9.6,.51,.97],[s*11.38,5.5,.58,2.86]);
 function propBlock35(x,z){
  if(z< -11||z>37||x< -15||x>13)return false;
  for(const q of solids35){const dx=x-q[0],dz=z-q[1];
   if(q.length===3?dx*dx+dz*dz<q[2]*q[2]:Math.abs(dx)<q[2]&&Math.abs(dz)<q[3])return true;
  }
  return false;
 }
 function canWalk(x,z){
  if(upstairs)return upstairsWalk(x,z);
  if(propBlock35(x,z))return false;
  if(z>=-11.57&&z<=-9.25&&Math.abs(Math.abs(x)-8.37)<.56)return true;
  if(z>=-44.31&&z<=-43.05&&Math.abs(Math.abs(x)-7.9)<.56)return true;
  if(z>=-43.42&&z<=-43.0&&Math.abs(x)<.66)return true;
  // The park straddles both navigation masks. Leave the rear towpath and the gaps open.
  if(z> -129.29&&z< -122.38&&x>33&&x<77&&Math.abs((x-33)%11-5.5)<4.08)return false;
  if(east28.limit(x,z))return east28.walk(x,z);
  if(x>=134.5&&x<165.5&&z< -123&&z>=-132)return forest.ground(x,z)>-.19;
  // Follow the actual spring shoreline, including the shallow lip of the baked mask.
  if(x>83&&x<115&&z> -261&&z< -231&&forest.ground(x,z)<-.19)return false;
  // A dry shelf beside the waterfall joins the east bank, with no route up the cliff.
  if(x>=101&&x<=106.5&&z>=-232&&z<=-230&&forest.ground(x,z)<.15)return true;
  // The baked masks also hold the gate's nutcrackers, the small trees by four shops, 大白's old spot, the snowman and the summit's tree.
  if(window.MZ_XMASOFF&&[[24.4,-52.6,.8],[33.8,-52.6,.8],[85.6,-73.8,.7],[43.4,-80.3,.7],[58,-80.3,.7],[25.8,-91,.7],[20.4,-125,.9],[7.4,-124.6,.8],[65.2,-217,2.3]].some(([a,b,r])=>Math.hypot(x-a,z-b)<r))return true;
  if(z<=-124)return forest.canWalk(x,z);
  if(z<=-30.4&&z>=-40.2&&x>=31.8&&x<=34.4)return x>=32.24&&x<=33.96;
  if(z< -40.2&&z>=-42.1&&x>=32.24&&x<=33.96)return false;
  // The baked navigation mask blocked the open strips beside both halls.
  if(Math.abs(x)>23.64&&Math.abs(x)<25.02&&z> -49.85&&z<16)return true;
  if(cherries.some(o=>Math.hypot(x-o.position.x,z-o.position.z)<o.scale.x*.53))return false;
  if(x< -25&&x> -37.4&&Math.abs(z-I.G)<1.5)return Math.abs(z-I.G)<.86;
  if(x<=-37.4&&x> -46.7&&Math.abs(z-I.G)<1.06)return true;
  if(!(x> -101&&x<137&&z<121))return false;
  // Never let a player step inside the 18.93 m plinth, even on a replacement walk mask.
  if((x/9.69)**2+((z+65)/9.16)**2<1)return false;
  if(z< -45&&forest.townTrees.some(([a,b,h])=>Math.hypot(x-a,z-b)<.35*h+.10))return false;
  if(z< -89&&z> -98&&x>33&&x<61){
   if([[36.6,-92.6],[40.6,-94.6],[53.6,-94.6],[57.8,-92.6],...(window.MZ_XMASOFF?[]:[[44.1,-92.4],[43.2,-96.6],[59,-96.6]])].some(([a,b])=>Math.hypot(x-a,z-b)<.58))return false;
  }
  // walk.bin was drawn with the Christmas tree (2.9 m round), its gifts and canes in place. While they are away only the big tree's foot blocks.
  if(window.MZ_XMASOFF&&z<-89&&z>-98&&x>41&&x<61){
   const d=Math.hypot(x-47.2,z+93.4);
   if(d<1.05)return false;
   if(d<3.5||z>-97.2&&[[44.1,-92.4],[43.2,-96.6],[59,-96.6]].some(([a,b])=>Math.hypot(x-a,z-b)<1))return true;
  }
  // 天后東村北邊的步道：步行圖上有一條看不見的線，東西都沒有卻走不過去（12/27 主委）
  if(x>85&&x<134.8&&z>-120&&z<-118)return true;
  // 市集攤位往廣場移了一公尺，讓後面四戶的院子跟大家一樣大（12/28 主委「改成一樣大」）
  if(x>35.8&&x<58.2&&z>-99.9&&z<-95.9)return z<-98.9||Math.abs(((x-35)%6)-3)>1.75;
  const i=Math.round((z+305)*4)*1181+Math.round((x+110)*4);
  return !!(bits[i>>3]&(1<<(i&7)));
 }
 const sites=[
  ['mazu42','媽祖巨神像・正面',0,-8,0,-65,-.104,30.45],
  ['mazulamp','媽祖巨神像・捧燈',-9,-53,-4.47,-60.05,.085,19.55],
  ['mazutablet','媽祖巨神像・執笏',8.5,-53,2.13,-59.38,.075,17.6],
  ['mazuback','媽祖巨神像・背面',0,-123,0,-65,-.104,30.45],
  ['mazuwalk','巨神像旁・後殿西側',-23,-53,0,-65,.63],
  ['riverside','西公園・河面倒影',13.5,-130.3,20,-139,-.22],
  ['icepond','西公園・冬季冰釣池',22.5,-123.65,22,-127.6,-.34],
  ['gazebo','西公園・河畔涼亭',15,-117.8,12,-124,.06],
  ['greenhouse','東公園・溫室',36,-117.45,39,-123,.075],
  ['eastroad','木橋回望小鎮',29.12,-142,29.12,-118,-.45,8.4],
  ['westroad','西橋・住宅街',-23,-131.7,-23,-80,-.12],
  ['rearview','後殿・北街',-23,-65.6,-11,-42,.20],
  ['salon','美容院前街',8.5,-86.35,12,-90,-.08],
  ['backyard','後殿迴廊',24.1,-27.6,24.25,-40,-.42],
  ['aisle','東側廟牆',24.06,-13.25,24.25,9,-.12],
  ['stairs','禪房樓梯',29.1,-30.4,32.6,-34.5,.11],
  ['zen','禪堂',-47.4,-25.72,-56.7,-31.79,-.068],
  ['inn','禪房・接待廳',38.68,-26.7,44.65,-28.3,.023],
  ['suite','二樓禪房',40.95,-28.17,43.85,-32.4,-.074],
  ['bath','禪房・溫泉',48.3,-30,55.2,-34.6,-.074],
  ['shops','禪房旁商店街',26.92,-2.2,37,-1.1,.158],
  ['cvs','M 超商',31.6,-9.5,37,-9.5,.105],
  ['claw','夾鬼夾怪',32,-1.35,37,-1.35,.18],
  ['cloth','衣漾服飾',32.59,6.4,37,6.4,.105],
  ['innfront','靜思禪房門前',28.6,-27.6,37,-27.6,.24],
  ['zenbridge','禪堂拱橋',-23.45,-27.6,-45,-27.6,.1],
  ['sakura','廟埕許願櫻',5,32,10.5,24.5,.32],
  ['xmas','小鎮・聖誕廣場',34.7,-89.25,47.2,-93.4,.171],
  ['lawn','小鎮草地',5.4,-91.2,-3,-102,-.21],
  ['town','小鎮老街',62,-74.7,68,-81,.1],['temple','天后宮廟埕',1,41,0,14,.24],
  ['roof','廟頂飛覽',21,22,11,10,-.55],['main','天后宮主殿',0,11,0,-12,.04],['side','天后宮側殿',17,-3,22,-6,.04],
  ['mainceil','主殿・抬頭看樑架',.3,5.8,0,-8,.91],['rearhall','天后宮後殿',.25,-33,0,-45,.19],
  ['rearceil','後殿・側牆與樑架',3.5,-35,10,-40,.61],['wing','文昌殿・月洞門',15.35,1.15,22,4.35,.24],
  ['honor35','廟埕・功德牆',6.95,39.35,6.95,45.45,.055],
  ['jie35','主殿・解籤處',-5.6,10.6,-8.9,11.4,-.04],
  ['desk35','主殿・服務處',5.6,10.6,8.9,11.4,-.04],
  ['censer35','主殿・香爐與虎爺',1.18,-8.4,0,-10.45,-.26],
  ['lot35','主殿・求籤桌',3.52,-7.65,3.7,-10.3,-.17],
  ['walltest','主殿・窗格與牆裙',5.45,5.65,11.9,1,.22],
  ['gate','廟前拱門',0,62,0,53.5,.23],['bridge','小鎮往北岸森林',29.12,-126,29.12,-145,0],
  ['tower','天后大廈',62,-77.8,62,-59,.52],['lobby','大廈門廳',61.5,-73.25,62,-63.6,.14],
  ['beacon','沙灘・燈塔',-14,92,-25,109.5,.207],
  ['store','一粥七天',66.4,-74.7,67.5,-81,.07],['ice','美琪冰店',44.9,-75.3,46.2,-81,.12],
  ['tea','元氣早餐店',48.5,-78.7,49.5,-73,.1],['beach','廟前沙灘',-2,70,-20,103,.04],['cafe','海邊咖啡',15,74,23,86,.01]
 ].map(([spot,name,x,z,a,b,pitch,flight])=>({spot,name,x,z,lookAt:[a,b],pitch,flight}));
 const roads=[[[-23,-87],[29,-87]],[[29.12,-145],[29.12,59],[0,59],[0,41],[6,41],[6,11],[0,11]],[[ -23,-145],[-23,-56]],[[61.5,-145],[61.5,-131]],...[-108,-77,-56].map(z=>[[-96,z],[28,z],[112,z]])];
 function setPhase(t,clock){
  t=T.MathUtils.clamp(t,0,2);
  const dusk=Math.min(t,1),night=Math.max(0,t-1);
  forest.setPhase(t,clock);statue.phase.value=t;sea.setPhase(t);
  road.material.userData.court8.heat23.value=.16*night;
  garden.street.phase(dusk);art.emit7.value=.32+.19*dusk+.49*night;
  I.scM.emissiveIntensity=.18+.54*dusk+.48*night;
  for(const s of I.scG)s.material.opacity=.28*night;
  paneTint.value.set(1-.08*dusk-.75*night,1-.40*dusk-.36*night,1-.52*dusk-.06*night);
 }
 await pause35();
 sky.installMotion35?.(scene,sun,renderer,compact35);
 const roofs35=[[9.88,14.12,-126.12,-121.88,3],[-63.6,-44.4,-36.2,-19,7],[37.26,60.78,-39.78,-15.24,10],[-11.76,11.76,-14.9,14.9,9],[-10.08,10.08,-47.895,-31.505,8],[-23,-11.76,-11.6,10.4,6],[11.76,23,-11.6,10.4,6],[-23.2,-10.2,-41.5,-31.5,6],[10.2,23.2,-41.5,-31.5,6]];
 function underRoof35(x,y,z){
  for(const box of roofs35)if(x>=box[0]&&x<=box[1]&&z>=box[2]&&z<=box[3]&&y<box[4])return true;
  return false;
 }
 let cover35=-1,flash35=-1,wet35=0;
 function setWeather35(wet,rain){
  road.material.userData.court8.clearSky35.value=sky.refreshGlare35();
  wet35=wet||0;forest.water35.rain.value=rain||0;
  const u=sky.material.uniforms,c=u.cloudCover35.value,l=u.lightning35.value;
  if(Math.abs(c-cover35)>.002||l!==flash35){
   cover35=c;flash35=l;forest.updateOrbit35(sky.orbit35);
  }
 }
 return {...forest,omitSea35:o=>seaOmit.push(o),combined:true,previewSea35:sea.preview35,previewFloor35:paving.preview35,roofs35,underRoof35,setWeather35,selectFloor,onStep(x,z){if(onRamp(x,z))upstairs=z< -36;},ground,canWalk,solids35,propBlock35,root:scene,bounds:[-108,166,-302,121],
  east28,insideBounds:(x,z)=>z<=-123||x> -101&&x<137||east28.limit(x,z),
  paths:[...forest.paths,...roads],landmarks:[...sites,...forest.landmarks],
  townLots:[...layout.town,...(window.MZ_TOWNB||[]).filter(b=>b.lot>=103)],sideFix35,innControls:{tv:I.tv,curt:I.curt},
  staticView35:staticView35(T,[city,temple,coast,road],sky,sun),
  snowState(on){
   for(const [m,amount,shine] of panes28){
    m.reflectivity=amount*(on?.42:1);
    if(shine)m.specular.copy(shine).multiplyScalar(on?.12:1);
   }
   paving.invalidate();sea.invalidate();
  },
  setPhase,setNight(n){setPhase(n?2:0);},
  onContextRestored(){sea.invalidate();paving.invalidate();forest.onContextRestored?.();},
  previewVisibility35(cam){
   const full=!!this.fullView31;
   forest.fullView31=full;
   if(scene.fog?.isFog){
    if(full){
     if(!this.clearFog31)this.clearFog31=[scene.fog.near,scene.fog.far];
     scene.fog.near=1e4;scene.fog.far=2e4;
    }else if(this.clearFog31){
     [scene.fog.near,scene.fog.far]=this.clearFog31;this.clearFog31=null;
    }
   }
   const {x,z}=cam.position;
   const indoors=x>37.26&&x<60.78&&z> -39.78&&z< -15.24&&cam.position.y<10.05;
   const inSuite=indoors&&cam.position.y>6;
   const withinHall=Math.abs(x)<29&&z> -34&&z<55;
   this.fixedSun35=withinHall;
   cam.updateMatrixWorld();
   view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   group.visible=full||z> -300&&(z> -166||view.intersectsBox(townBounds));
   city.visible=full||z> -226&&z<107;
   if(city.visible)for(const [o,b] of batches)o.visible=full?view.intersectsBox(b):b.distanceToPoint(cam.position)<(indoors?41:cam.position.y>14?144:94);
   temple.visible=full||z> -176;statue.update(cam);
   garden.street.update(view,cam.position);
   garden.east.visible=full||temple.visible&&Math.hypot(x-47,z+27)<119;
   if(garden.east.visible)for(const [o,b,d,glow] of rooms)o.visible=full?view.intersectsBox(b):b.distanceToPoint(cam.position)<(glow?Math.max(36,indoors?0:d):indoors?Math.min(14,d):d)&&view.intersectsBox(b)
     &&(!indoors||(inSuite?b.max.y>=5.8:b.min.y<=5.96));
   garden.west.visible=full||!indoors&&temple.visible&&Math.hypot(x+54,z+27)<112;
   for(const tree of cherries)tree.visible=(full||tree.position.distanceToSquared(cam.position)<94**2)&&view.intersectsSphere(tree.userData.viewBounds);

   inside.visible=!indoors&&z> -65&&z<54&&Math.abs(x)<50;
   if(inside.visible)for(const [detail,b] of roomDetails){
    detail.visible=b.distanceToPoint(cam.position)<40&&view.intersectsBox(b);
   }
   coast.visible=(full||z> -64)&&view.intersectsBox(beachBox);
   forest.root.visible=full||!indoors&&z< -4&&(z< -84||view.intersectsBox(distant));
   forest.townCanopy.visible=full||!indoors&&z<74;
   return indoors;
  },
  update(t,dt,cam,r){
   // Blend the town apron and the first foothill into the same colour at the join.
   const q=sky.material.uniforms,level=forest.snow27.value,night=Math.max(0,q.phase.value-1);
   const edge=road.material.userData.court8.edgeTone35.value;
   edge.set(.40+.35*level,.63+.18*level,.53+.36*level);
   edge.x+=(.21+.09*level-edge.x)*night;
   edge.y+=(.31+.057*level-edge.y)*night;
   edge.z+=(.337+.108*level-edge.z)*night;
   edge.multiplyScalar(1-.21*q.cloudCover35.value);
   const indoors=this.previewVisibility35(cam),{x,z}=cam.position;
   const withinHall=this.fixedSun35;
   if(forest.root.visible)forest.update(t,dt,cam,r);
   else{
    if(forest.townCanopy.visible)forest.updateTownTrees(cam);
    sky.position.copy(cam.position);
    if(sun){
     // A stationary shadow projection across the hall avoids crawling edges.
     forest.snapTarget35(x,z,ground(x,z));}
   }
   if(withinHall&&sun){sun.target.position.set(0,0,9);sun.position.copy(sun.target.position).add(lightOffset);}
   if(!forest.root.visible)forest.water35.updateTown(t,cam,r);
   lawn.update(cam,indoors||!group.visible);
   east28.update(t,cam,Math.max(0,statue.phase.value-1),this.fullView31);
   const floorDrawn35=paving.update(t,cam,forest.snow27.value,statue.phase.value,sky.material.uniforms.orb.value,wet35);
   sea(t*1000,floorDrawn35);
  }
 };
};

// Original outdoor pedestal datum, distinct from the altar's mazu.glb.
// Two Blender meshes share one shader. Only the active resolution is drawn.
async function statue31(T,world,read,snow){
 const bytes=await read('v24/mazu42-v33.glb');
 const data=await new Promise((ok,no)=>new T.GLTFLoader().parse(bytes,'',ok,no));
 const root=new T.Group();root.name='媽祖巨神像・天后宮後殿';root.position.set(0,0,-65);
 const phase={value:0};
 // Mipmapped stone grains. Keep the face and the lantern gentler than the robes.
 const N=256,pixels=new Uint8Array(4*N*N);
 let seed=92353;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<N*N;i++){
  const k=i*4,g=(rand()+rand()+rand())/3;
  pixels[k]=Math.round(g*255);
  pixels[k+1]=rand()<.044?Math.round(100+155*rand()):0;
  pixels[k+2]=Math.round(255*rand());pixels[k+3]=255;
 }
 const grain=new T.DataTexture(pixels,N,N,T.RGBAFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
 grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
 const stone=new T.ShaderMaterial({
  uniforms:T.UniformsUtils.merge([T.UniformsLib.fog]),vertexColors:true,fog:true,
  vertexShader:`
   #include <fog_pars_vertex>
   varying vec3 relief,faceNormal,localP;
   void main(){
    localP=position;
    relief=color.rgb;
    faceNormal=normal;
    vec4 mvPosition=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   #include <fog_pars_fragment>
   uniform float phase31, snow31;
   uniform sampler2D sandstone;
   vec3 stoneField(vec3 p,vec3 n){
    vec3 w=n*n;w*=w;w/=max(.001,dot(w,vec3(1.)));
    return w.x*texture2D(sandstone,p.zy).rgb+w.y*texture2D(sandstone,p.xz).rgb+w.z*texture2D(sandstone,p.xy).rgb;
   }
   varying vec3 relief,faceNormal,localP;
   float flood(vec3 lamp,vec3 n){
    vec3 d=lamp-localP;
    return max(0.,dot(n,normalize(d)))*pow(max(0.,1.-length(d)/58.),1.3);
   }
   void main(){
    vec3 N=normalize(faceNormal);
    vec3 detail=stoneField(localP*.097,N);
    float body=1.-.53*smoothstep(26.,27.,localP.y)*(1.-smoothstep(32.,33.,localP.y));
    float sand=(detail.r-.5)*.46+(detail.b-.5)*.112-.38*(detail.g-.03);
    float cloud=.043*sin(localP.y*2.3+sin(localP.x*2.9)+localP.z)*sin(dot(localP,vec3(4.5,1.8,2.4)));
    vec3 material=relief*(vec3(1.,1.015,1.035)+vec3(.95,1.,1.08)*body*(sand+cloud));
    float frost=snow31*smoothstep(.28,.60,N.y);
    material=mix(material,vec3(.596,.681,.787)*(.67+.28*relief.r+.08*detail.r),frost);
    vec3 sun=normalize(vec3(-.55,.74,.51));
    vec3 day=vec3(.63,.60,.58)+vec3(.135,.156,.20)*N.y+vec3(.56,.51,.4)*max(0.,dot(N,sun));
    float pool=flood(vec3(-7.,.3,11.),N)+flood(vec3(0.,.3,12.5),N)+flood(vec3(7.,.3,11.),N);
    vec3 night=vec3(.137,.173,.272)+vec3(.11,.152,.23)*max(0.,N.y)+vec3(.78,.57,.345)*min(1.45,pool);
    night+=vec3(.33,.20,.092)*max(0.,N.z)*smoothstep(13.,32.,localP.y);
    vec3 dusk=vec3(.42,.36,.39)+vec3(.92,.57,.25)*max(0.,dot(N,normalize(vec3(-.89,.20,.44))))+.21*night;
    vec3 L=mix(mix(day,dusk,min(phase31,1.)),night,max(phase31-1.,0.));
    vec3 c=material*L;
    if(relief.g>relief.r*1.35 && localP.y>23. && localP.y<27.) c+=vec3(.058,.25,.22)*(1.-frost);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    #include <fog_fragment>
   }`
 });
 stone.uniforms.sandstone={value:grain};
 stone.addEventListener('dispose',()=>grain.dispose());
 stone.uniforms.phase31=phase;stone.uniforms.snow31=snow;
 const levels=data.scenes.map(g=>{
  const o=g.children[0];o.material.dispose();o.material=stone;root.add(o);
  return o;
 });
 levels[0].castShadow=true;levels[1].visible=false;
 world.add(root);
 const target=new T.Vector3(0,21,-65);
 return {phase,update(camera){
  const far=camera.position.distanceToSquared(target)>(levels[1].visible?79:88)**2;
  levels[0].visible=!far;levels[1].visible=far;
 }};
}

  function sideHall35(T,gw){ gw.updateMatrixWorld(true); let posts=0, gods=0;
    const POST=[[-22.34,4.57],[-16.8,4.5],[-13.34,4.57],[22.34,4.57],[16.8,4.5],[13.34,4.57]]; /* (19:13 主委 screenshot「請問這是不是柱子 他在側殿裡面」: the first fix took only the post in front of each god; the hall's middle row has three — by the corridor door, in front of the god, and behind it) */
    gw.traverse(o=>{ if(!o.isMesh||o.name!=="mesh_96_5") return; const g=o.geometry, P=g.attributes.position; if(!P) return; const n=P.count, I=g.index?g.index.array:null, nt=(I?I.length:n)/3;
      const par=new Int32Array(n); for(let i=0;i<n;i++) par[i]=i; const f=i=>{ while(par[i]!==i){ par[i]=par[par[i]]; i=par[i]; } return i; }, u=(a,b)=>{ a=f(a); b=f(b); if(a!==b) par[a]=b; };
      const key=new Map(); for(let i=0;i<n;i++){ const k=Math.round(P.getX(i)*200)+","+Math.round(P.getY(i)*200)+","+Math.round(P.getZ(i)*200); const j=key.get(k); if(j==null) key.set(k,i); else u(i,j); }
      for(let t=0;t<nt;t++){ const a=I?I[3*t]:3*t, b=I?I[3*t+1]:3*t+1, c=I?I[3*t+2]:3*t+2; u(a,b); u(a,c); }
      const bb=new Map(), v=new T.Vector3(); for(let i=0;i<n;i++){ const r=f(i); v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld); let e=bb.get(r); if(!e){ e=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; bb.set(r,e); } e[0]=Math.min(e[0],v.x); e[1]=Math.min(e[1],v.y); e[2]=Math.min(e[2],v.z); e[3]=Math.max(e[3],v.x); e[4]=Math.max(e[4],v.y); e[5]=Math.max(e[5],v.z); }
      const drop=new Set(); for(const [r,e] of bb){ const cx=(e[0]+e[3])/2, cz=(e[2]+e[5])/2, wx=e[3]-e[0], wz=e[5]-e[2]; if(wx>1.3||wz>1.3||e[1]>7) continue; if(POST.some(([px,pz])=>Math.hypot(cx-px,cz-pz)<.7)) drop.add(r); }
      if(!drop.size) return; const keep=[]; for(let t=0;t<nt;t++){ const a=I?I[3*t]:3*t, b=I?I[3*t+1]:3*t+1, c=I?I[3*t+2]:3*t+2; if(drop.has(f(a))) continue; keep.push(a,b,c); }
      g.setIndex(keep); g.computeBoundingSphere(); posts+=drop.size; });
    const sts=[]; gw.traverse(o=>{ if(!o.isMesh) return; const m=Array.isArray(o.material)?o.material[0]:o.material; if(!/tripo/.test(m&&m.name||"")) return; const top=o.parent; if(!top||sts.some(q=>q.top===top)) return; const b=new T.Box3().setFromObject(top), c=b.getCenter(new T.Vector3()); if(Math.abs(Math.abs(c.x)-22.1)>.8) return; if(Math.abs(c.z-4.5)<1.2||Math.abs(c.z+6.5)<1.2) sts.push({top,b,c}); });
    const H=Math.max(0,...sts.map(q=>q.b.max.y-q.b.min.y));
    for(const q of sts){ const h=q.b.max.y-q.b.min.y; if(!(h>0)||H/h<1.03) continue; const k=H/h, foot=new T.Vector3(q.c.x,q.b.min.y,q.c.z); q.top.scale.multiplyScalar(k); q.top.updateMatrixWorld(true); const b2=new T.Box3().setFromObject(q.top), f2=new T.Vector3((b2.min.x+b2.max.x)/2,b2.min.y,(b2.min.z+b2.max.z)/2), d=foot.sub(f2);
      const inv=new T.Matrix4().copy(q.top.parent.matrixWorld).invert(), p0=q.top.getWorldPosition(new T.Vector3()).add(d).applyMatrix4(inv); q.top.position.copy(p0); q.top.updateMatrixWorld(true); gods++; }
    return {posts,gods}; }

// A second conservative test for long, thin batches. The r128 bounding
// sphere includes empty space, and ordinary InstancedMesh lacks culling.
// Only static scenery is eligible. Test each camera separately, including
// reflections, without changing the scene used by a shadow pass.
function staticView35(T,roots,sky,sun){
 const lightPlanes=new T.Frustum();
 const byRoot=[],matrix=new T.Matrix4(),part=new T.Box3(),planes=new T.Frustum(),hidden=[],ray=new T.Vector3();
 const add=root=>{
  if(!root)return;
  root.updateWorldMatrix(true,true);
  const entries=[];
  root.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.children.length||Array.isArray(o.material)||o.material.isShaderMaterial&&!(window.MZ_PHONE&&o.parent.name==='媽祖巨神像・天后宮後殿'))return; /* (the giant statue's shader moves nothing: on phones it is skipped too while a solid wall is in the way) */
   const g=o.geometry,idx=g?.index,p=g?.attributes?.position;
   if(!p||g.morphAttributes?.position||(!o.isInstancedMesh&&(idx||p).count<2700))return;
   if(!g.boundingBox)g.computeBoundingBox();
   const box=g.boundingBox.clone();
   if(o.isInstancedMesh){
    box.makeEmpty();
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,matrix);
     box.union(part.copy(g.boundingBox).applyMatrix4(matrix));
    }
   }else if(idx&&(o.name==='沙灘地面'||o.name==='continuous_ground')){
    // The land and the beach each refer to only part of a shared vertex array.
    box.makeEmpty();const v=new T.Vector3();
    for(let i=0;i<idx.count;i++)box.expandByPoint(v.fromBufferAttribute(p,idx.getX(i)));
   }
   if(box.isEmpty())return;
   box.applyMatrix4(o.matrixWorld).expandByScalar(.22);
   entries.push({o,box,g,world:o.matrixWorld.clone(),version:o.instanceMatrix?.version,count:o.count});
  });
  byRoot.push({root,entries});
 };
 roots.forEach(add);
 function draw(cam,sm,render){
  if(!cam?.isPerspectiveCamera||hidden.length)return render();
  cam.updateMatrixWorld();
  planes.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  sky.beforeDraw35?.(cam,sm,performance.now());
  const shadows=sm.enabled&&(sm.autoUpdate||sm.needsUpdate);
  if(shadows&&sun){
   sun.updateWorldMatrix(true,false);sun.target.updateWorldMatrix(true,false);
   sun.shadow.updateMatrices(sun);
   lightPlanes.copy(sun.shadow.getFrustum());
  }
  const p=cam.position;
  // The end walls have no doors. A ray below/above them meets the
  // floor/ceiling. Do not test portals, window walls or an elevated camera.
  const cut=cam.near>.5; /* (1/2 主委「視角穿模」: the near plane has gone through that very wall, so it hides nothing — the shops across the street were missing) */
  const back=cut?0:p.y>.25&&p.y<5.8&&Math.abs(p.x)<11.5&&p.z>-14.4&&p.z<14.5?-14.94:
    p.y>.25&&p.y<6.7&&Math.abs(p.x)<9.65&&p.z>-47.45&&p.z<-31.9?-47.95:0;
  const span=back===-14.94?11.58:9.77;
  const side=cut?0:p.y>.25&&p.y<4.45&&Math.abs(p.x)>12.35&&Math.abs(p.x)<22.5&&p.z>-11.2&&p.z<9.95?Math.sign(p.x):0;
  // When all four corner rays pass through the same solid wall, even
  // wide batches (e.g. the roof of the rear hall) can be discarded.
  let covered=!!(back||side);
  if(covered)for(let i=0;i<4;i++){
   ray.set((i&1)?1:-1,(i&2)?1:-1,.5).unproject(cam).sub(p);
   if(back){
    if(ray.z>=-1e-5||Math.abs(p.x+(back-p.z)*ray.x/ray.z)>=span){covered=false;break;}
   }else{
    if(side*ray.x<=1e-5){covered=false;break;}
    const z=p.z+(side*22.94-p.x)*ray.z/ray.x;
    if(z<=-11.26||z>=10){covered=false;break;}
   }
  }
  try{
   for(const batch of byRoot){
    if(!batch.root.visible)continue;
    for(const e of batch.entries){
     const {o,box}=e;
     if(!o.visible||(shadows&&o.castShadow&&(!sun||lightPlanes.intersectsBox(box)))||(o.geometry!==e.g&&!(window.MZ_PHONE&&o.geometry.userData.lodOf===e.g))||o.children.length&&!o.userData.lodSplit||
        e.count!==o.count||e.version!==o.instanceMatrix?.version||!e.world.equals(o.matrixWorld))continue;
     let outside=!planes.intersectsBox(box);
     if(!outside&&back&&box.max.z<back-.4){
      const t=(p.z-back)/(p.z-box.max.z);
      outside=covered||(p.x+(box.min.x-p.x)*t>-span&&p.x+(box.max.x-p.x)*t<span);
     }else if(!outside&&side){
      const near=side>0?box.min.x:-box.max.x;
      if(near>23.4){
       const t=(22.94-side*p.x)/(near-side*p.x);
       outside=covered||(p.z+(box.min.z-p.z)*t>-11.26&&p.z+(box.max.z-p.z)*t<10);
      }
     }
     if(outside){o.visible=false;hidden.push(o);}
    }
   }
   return render();
  }finally{for(const o of hidden)o.visible=true;hidden.length=0;}
 }
 return {add,draw};
}
