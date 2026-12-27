// All positions are local to the placed instance. No timers or preview slot numbers.
const cozyClock={value:0},fxSize={value:800},cozyMotion=typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):null;
function cozyPoints(root,points,mode){
 const geo=new T.BufferGeometry(),xyz=[],tints=[],seeds=[];
 for(const p of points){xyz.push(p.x,p.y,p.z);tints.push(...new T.Color(p.tint).toArray());seeds.push(Math.random()*98)}
 geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute("tint",new T.Float32BufferAttribute(tints,3));
 geo.setAttribute("seed",new T.Float32BufferAttribute(seeds,1));
 const material=new T.ShaderMaterial({uniforms:{clock:cozyClock,px:fxSize,mode:{value:mode}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute float seed;attribute vec3 tint; uniform float clock,px,mode;varying float power;varying vec3 hue;
 void main(){
 vec3 v=position;hue=tint;
 float phase=clock*(1.25+fract(seed)*1.95)+seed;
 float flash=pow(max(0.,.5+.5*cos(phase)),6.);
 float width=.052+.25*flash;
 power=.06+.84*flash;
 if(mode==1.){width=.61+.09*sin(phase);power=.31+.105*sin(phase);}
 if(mode==2.){float u=fract(position.y+clock*.53);float a=u*7.-clock*2.2;
 v=vec3(-.415-.096*u+.076*sin(a)*u,.347+.47*u,.057*u*cos(a));width=.078+.094*u;power=.9*(1.-u*u);}
 vec4 p=modelViewMatrix*vec4(v,1.);
 p.z+=mode==1.?.136:.018;
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(width*px/max(1.,-p.z),2.,mode==1.?126.:64.);
 }`,
 fragmentShader:`uniform float mode;varying float power;varying vec3 hue;
 void main(){
 vec2 p=abs(gl_PointCoord*2.-1.);float r=length(p);
 float halo=exp(-4.8*r*r);
 float rays=pow(max(0.,1.-min(p.x,p.y)*12.),2.)*max(0.,1.-r);
 float f=mode==0.?1.65*rays+.64*halo+exp(-13.*r):halo;
 gl_FragColor=vec4(hue,min(1.,f*power)*(1.-smoothstep(.76,1.,r)));
 }`});
 const pointsMesh=new T.Points(geo,material);
 pointsMesh.name="CozyGlow";pointsMesh.frustumCulled=false;pointsMesh.raycast=()=>{};pointsMesh.renderOrder=8;root.add(pointsMesh);return pointsMesh
}
function releasePoints(p){if(p){p.parent?.remove(p);p.geometry.dispose();p.material.dispose()}}
function cozySky(D,j){
 for(const w of D.walls){
  if(w.starField&&w.starField.theme===j)continue;
  releasePoints(w.starField);w.starField=null;
  if(j!==2&&j!==7)continue;
  const points=[];
  for(let i=0;i<105;i++){
   const x=(Math.random()-.5)*w.userData.w,y=(Math.random()-.5)*RH;
   if(w.rotation.y===0&&Math.abs(x+1.2)<1.06&&Math.abs(y-.12)<.86)continue;
   points.push({x,y,z:.022,tint:j===7?0xbcfaff:i%3?0xffecb3:0xb3deff})
  }
  w.starField=cozyPoints(w,points,0);w.starField.theme=j
 }
}
function cozyAttach(g,F){
 const ice=F.theme===7,lamp=F.k===1,flower=F.id==="cozyc06"||F.id==="cozye06",table=F.id==="cozyc03";
 if(!ice&&!lamp&&!flower&&!table&&F.k!==9)return;
 const fx=g.cozyFx={owned:[],lights:[],fires:[],layers:[]};
 const glints=[],halos=[],model=g.children[0];model.updateMatrixWorld(true);
 const inv=new T.Matrix4().copy(g.matrixWorld).invert();
 model.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,key=m.name;
  if(key==="ScreenGlass"){
   const geo=o.geometry,attr=geo.attributes.position;
   if(!geo.userData.cozyUV){
    const uv=[];geo.computeBoundingBox();const b=geo.boundingBox;
    for(let i=0;i<attr.count;i++)uv.push((attr.getX(i)-b.min.x)/(b.max.x-b.min.x),(attr.getY(i)-b.min.y)/(b.max.y-b.min.y));
    geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geo.userData.cozyUV=true;
   }
   fx.screen=o.material=m.clone();fx.owned.push(o.material);return
  }
  if(lamp&&m.emissive?.getHex()){
   o.material=m.clone();fx.owned.push(o.material);fx.lights.push([o.material,Math.max(m.emissiveIntensity,1.18)]);
   if(key==="WickFire")fx.fires.push(o)
  }
  const crystal=ice&&["skin","Frost","Glacier","Iridescence"].includes(key);
  if(crystal){
   const mat=o.material;
   if(key==="skin"){mat.transparent=true;mat.opacity=.74;mat.depthWrite=false;mat.side=T.DoubleSide}
   mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace("gl_FragColor = vec4( outgoingLight, diffuseColor.a );","outgoingLight+=vec3(.36,.83,1.)*pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.)*.43;gl_FragColor=vec4(outgoingLight,diffuseColor.a);")};
  }
  const tint=({StarCore:0xffda72,Starlight:0xffbe55,AmethystGlow:0xc88aff,LuminousMint:0x65ffed,RoseGlow:0xff76b5})[key];
  if(!crystal&&!(tint&&(flower||table)))return;
  if(tint)m.emissiveIntensity=table?1.05:flower&&F.theme===4?1.14:1.52;
  const v=o.geometry.attributes.position,matrix=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);
  for(let i=0;i<v.count;i+=Math.max(1,Math.ceil(v.count/(crystal?18:74)))){
   const p=new T.Vector3().fromBufferAttribute(v,i).applyMatrix4(matrix);
   if(crystal){glints.push({...p,tint:0xb7faff});continue}
   if(halos.some(q=>q.distanceToSquared(p)<(table?.21:.054)))continue;
   p.tint=tint;halos.push(p);glints.push(p)
  }
 });
 if(halos.length)fx.layers.push(cozyPoints(g,halos.slice(0,16),1));
 if(glints.length)fx.layers.push(cozyPoints(g,glints,0));
 if(F.id==="cozyf02"){fx.magic=cozyPoints(g,Array.from({length:28},(_,i)=>({x:0,y:i/28,z:0,tint:i%3?0x68efff:0xc997ff})),2);fx.layers.push(fx.magic)}
}
function cozyRelease(D){
 for(const g of D.fg.children){const fx=g.cozyFx;if(!fx)continue;fx.channel?.dispose();fx.layers.forEach(releasePoints);fx.owned.forEach(m=>m.dispose());delete g.cozyFx}
}
function cozyPower(g,on){
 const fx=g?.cozyFx;if(!fx)return;
 for(const [m,strength] of fx.lights)m.emissiveIntensity=on?strength:0;
 for(const flame of fx.fires)flame.visible=on;
 if(fx.magic)fx.magic.visible=on;
}
function cozyFrame(D,seconds){
 const t=cozyMotion?.matches?1.94:seconds;
 cozyClock.value=t;fxSize.value=renderer.domElement.height*.5*D.cam.projectionMatrix.elements[5];
 const items=ST().it,groups=D.fg.children;let moveLight=false;
 for(let i=0;i<items.length;i++){
  const row=items[i],f=FURN[row[0]],g=groups[i];if(!g||!f?.gift)continue;
  if(f.id==="cozyj01")g.position.y=.18+.023*Math.sin(t*1.34)+(g.userData.hop||0);
  if(f.id!=="cozyf03")continue;
  const offset=.032*Math.sin(t*1.64);
  g.position.y=.563+offset+(g.userData.hop||0);
  const [hw,hd]=foot(row);
  for(let k=0;k<items.length;k++){
   const q=items[k],child=groups[k];
   if(child&&FURN[q[0]]?.small&&Math.abs(q[1]-row[1])<=hw&&Math.abs(q[2]-row[2])<=hd){child.position.y=f.top+offset+(child.userData.hop||0);if(q[6])moveLight=true}
  }
 }
 if(moveLight){
  let index=0;
  for(let i=0;i<items.length;i++){
   const row=items[i];if(!row[6]||!LAMPS[FURN[row[0]]?.id])continue;
   const light=D.pl[index],glow=D.glows[index++];
   if(light)lampPos(i,light.position);
   if(glow)lampPos(i,glow.position)
  }
 }
}
function cozyScreen(g,F){
 const fx=g.cozyFx;if(!fx?.screen)return;
 const m=fx.screen;
 if(!fx.channel){
  const index=[4,1,5,4,4,5,1,1,5,5][F.theme];
  fx.channel=new T.TextureLoader().load("room/f/cozy"+"abcdefghij"[index]+"wall.webp");
  fx.channel.encoding=T.sRGBEncoding;fx.channel.repeat.x=8/9;fx.channel.offset.x=1/18;
 }
 m.emissiveMap=m.emissiveMap?null:fx.channel;
 m.emissive.setHex(m.emissiveMap?0xffffff:0);m.emissiveIntensity=.76;m.needsUpdate=true;
}
