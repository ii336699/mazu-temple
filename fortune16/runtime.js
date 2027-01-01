// Fortune16 • native Three.js r128 game attachments, not a second avatar or renderer.
(function(scope){
'use strict'

// One detector per wearer. Positions are in ground-plane metres, time in monotonic milliseconds.
function createStaticTrigger({onTrigger=()=>{}}={}) {
 const seen = new Set(), nearby = new Set();
 let wearer, scene, deadline = -Infinity, last = -Infinity;
 const valid=p=>p!=null&&p.id!=null&&p.id!==''&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 function reset(){
   nearby.clear();seen.clear();
   wearer=scene=undefined;deadline=last=-Infinity;
 }
 function remaining(nowMs){return Math.max(0,deadline-Math.max(last,nowMs))}
 function update(self,peers,nowMs=performance.now()){
   if(!Number.isFinite(nowMs)||!valid(self)||self.online===false)return null;
   const owner=String(self.id);
   if(owner!==wearer){reset();wearer=owner}
   if(scene!==self.scene){nearby.clear();scene=self.scene}
   const now=last=Math.max(nowMs,last);
   seen.clear();
   let hit=null,best=Infinity;
   for(const p of peers){
     if(!valid(p)||p.isSelf||p.isNPC||p.isPet||p.isBot||p.npc||p.online===false||
       (p.kind!=null&&p.kind!=='player')||(self.scene!=null&&self.scene!==p.scene))continue;
     const id=String(p.id);
     if(id===owner||seen.has(id))continue;
     seen.add(id);
     const dx=p.x-self.x,dz=p.z-self.z,d2=dx*dx+dz*dz;
     if(d2>9){nearby.delete(id);continue}
     if(d2>4||nearby.has(id))continue;
     // Latch ALL entrants even during cooldown. Never queue a delayed hit when the timer expires.
     nearby.add(id);
     if(now>=deadline&&d2<best){hit=p.id;best=d2}
   }
   for(const id of nearby)if(!seen.has(id))nearby.delete(id);
   if(hit===null)return null;
   deadline=now+12000;
   const event={id:hit,distance:Math.sqrt(best),at:now};
   onTrigger(event);
   return event;
 }
 // A press in the private fitting room shares the same cooldown.
 function preview(now=performance.now()){
   if(!Number.isFinite(now)||remaining(now)>0)return false;
   last=Math.max(now,last);deadline=last+12000;
   onTrigger({at:last,manual:true});return true;
 }
 return {update,reset,remaining,preview,isNear:id=>nearby.has(String(id))};
}



// The game already restricts remotes to live avatars in the same hall and map.
// Consume rendered positions only. Never send an event from a spectator.
function createTianhouStatic({isWearing, playShock}) {
  if(typeof isWearing!=='function' || typeof playShock!=='function')
    throw new TypeError('Supply isWearing and playShock callbacks')
  let currentScene, nextSample = -Infinity
  const triggers = new Map()
  function reset() {
    triggers.clear()
    currentScene = undefined
    nextSample = -Infinity
  }
  function tick({meAv, localId, remotes, scene, enabled=true, effects=true}, now=performance.now()) {
    if (!enabled || !meAv || !remotes || scene==null || localId==null) {
      if (currentScene!==undefined) reset()
      return 0
    }
    if (scene!==currentScene) { reset(); currentScene=scene }
    if (!Number.isFinite(now) || now<nextSample) return 0
    nextSample=now+100

    const present = new Map()
    function add(id,av) {
      if (!av || av.npc || av.isBot || av.isNPC || av.isPet || av.online===false || av.kind==='npc' || av.kind==='pet') return
      const {x,y:z}=av.pos || {}
      if (!Number.isFinite(x) || !Number.isFinite(z)) return
      present.set(id,{id,kind:'player',x,z,scene,av})
    }
    const own = String(localId)
    add(own, meAv)
    for(const [key,av] of remotes) {
      if(key==null || String(key)===own || av===meAv || av?.isSelf ||
         av?.real!==1 || av.remoteP!==1) continue
      add(String(key),av)
    }

    let played=0
    for (const id of triggers.keys()) if(!present.has(id)) triggers.delete(id)
    for (const wearer of present.values()) {
      const {id,av}=wearer
      let state=triggers.get(id)
      if (!isWearing(av)) {
        if (state && state.remaining(now)<=0) triggers.delete(id)
        continue
      }
      if (!state) {
        state=createStaticTrigger({})
        triggers.set(id,state)
      }
      const hit=state.update(wearer,present.values(),now)
      if (hit && effects && av.root?.visible!==false) {
        playShock(av,hit)
        played++
      }
    }
    return played
  }
  return {tick,reset}
}


scope.Fortune16=function Fortune16(T,{camera,renderer,scene,lift,assets='/fortune16/',mobile,ground}){
const M4=T.Matrix4,V=T.Vector3,vec=new V(),quat=new T.Quaternion();
const colors=a=>new T.Color().fromArray(a), clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const cache=new Map(),live=new Map();
const phone=mobile??(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches);
const touchScreen={matches:phone};
const Y=.332; // dress coordinates at game foot height
const hatIDs=['01','05','09','04'];
const named=(p,n)=>p.getObjectByName(n);
const leased=new WeakMap();
const diag={errors:0,shocks:0,steps:0};

// The outdoor map renders without an environment. Keep the original satin,
// vertex colours and sheer layers, filling only the shaded part of their light.
function finishLight(mat,trail){
 const gilt=mat.metalness>=.5;
 const kind=trail?(gilt?'coin':'step'):(gilt?'gold':'silk');
 mat.userData.ftLight=kind;
 mat.userData.avG=1; // Don't let avGlow clone this material or add a second fill.
 if(gilt)mat.metalness=Math.min(.82,mat.metalness);
 const fill=trail?(gilt?'0.76':'0.82'):gilt?'0.32':`
   mix(0.46, 0.065, smoothstep(0.14*ftBase, 0.75*ftBase, ftLit))`;
 const light=(trail||gilt?'':`
   float ftBase=max(0.002, dot(diffuseColor.rgb, vec3(0.30,0.55,0.15)));
   float ftLit=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse, vec3(0.30,0.55,0.15));
 `)+`
   totalEmissiveRadiance += diffuseColor.rgb * ${fill};
 `+(gilt?`
   // Two broad reflected bands + the fine polished edge on curved wire.
   float ftBand=dot(normal, vec3(-0.47,0.84,0.26));
   float ftKey=1.0-smoothstep(0.025,0.29,abs(ftBand-0.42));
   float ftEdge=1.0-smoothstep(0.0,0.14,abs(ftBand+0.47));
   float ftRim=1.0-smoothstep(0.0,0.43,abs(normal.z));
   // Dark red lettering shares the gold atlas. Keep the enamel out of the glint.
   float ftPolish=smoothstep(0.035,0.30,diffuseColor.g);
   totalEmissiveRadiance += ftPolish*(diffuseColor.rgb*(0.45*ftKey+0.32*ftEdge+0.26*ftRim)
     + vec3(0.29,0.205,0.105)*ftKey*ftKey);
 `:'');
 mat.onBeforeCompile=sh=>{
   const at='#include <aomap_fragment>';
   sh.fragmentShader=sh.fragmentShader.replace(at,at+'\n'+light+'\n');
 };
 mat.customProgramCacheKey=()=>'fortuneLight2:'+kind;
}

function timed(p,ms){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=window.setTimeout(()=>reject(Error('timeout')),ms)})]).finally(()=>clearTimeout(timer))}
const matUnlit=(j,p)=>!renderer.isSoftwareRenderer&&!!j.materials?.[p.material]?.extensions?.KHR_materials_unlit;
async function parse(filename){
 const response=await timed(fetch(filename),20000);
 if(!response.ok)throw Error('asset '+response.status);
 const bin=new Uint8Array(await response.arrayBuffer());
 const hdr=new DataView(bin.buffer),jl=hdr.getUint32(0,true),docs=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+jl))),start=4+jl;
 const imgs=new Map(),attrs=new Map(),texs=new Map(),models=[];
 for(const j of docs){
 const images=await Promise.all((j.images||[]).map(async r=>{
  const v=j.bufferViews[r.bufferView],offset=start+(v.byteOffset||0),key=offset+':'+v.byteLength;
  if(imgs.has(key))return imgs.get(key);
  const blob=new Blob([bin.subarray(offset,offset+v.byteLength)],{type:r.mimeType});
  const p=new Image(),src=URL.createObjectURL(blob);
  const pending=timed(new Promise((ok,no)=>{p.onload=()=>ok(p);p.onerror=no;p.src=src}),12000).finally(()=>URL.revokeObjectURL(src));
  imgs.set(key,pending);return pending
 }));
 const ms=new Map(),geos=new Map(),objects=[];
 function attr(i){
   
   const a=j.accessors[i],bv=j.bufferViews[a.bufferView],C=({5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType],n=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type],off=start+(bv.byteOffset||0)+(a.byteOffset||0);
   const key=[off,a.componentType,n,a.count,a.normalized,bv.byteStride,a.unit,a.half,a.q,a.delta].join(':');
   if(attrs.has(key))return attrs.get(key);let array;
   if(a.delta){
     const bytes=new Uint8Array(bin.buffer,off,bv.byteLength);array=new Uint16Array(a.count);
     let last=0,t=0;
     for(let i=0;i<a.count;i++){
       const d=bytes[t++];last=d===255?bytes[t++]|(bytes[t++]<<8):last+d-127;
       array[i]=last;
     }
     if(t!==bytes.length)throw Error('模型索引長度錯誤')
   }else if(a.q){
     const q=new Uint16Array(bin.buffer,off,n*a.count),range=a.q;
     array=new Float32Array(q.length);
     for(let i=0;i<q.length;i+=n)for(let k=0;k<n;k++)array[i+k]=range[k]+q[i+k]*range[k+n]
   }else if(!bv.byteStride||bv.byteStride===C.BYTES_PER_ELEMENT*n)array=new C(bin.buffer,off,n*a.count);
   else{array=new C(n*a.count);for(let k=0;k<a.count;k++)array.set(new C(bin.buffer,off+k*bv.byteStride,n),k*n)}
   // FX curves are stored compactly and expanded once, before the first frame.
   if(a.half||a.unit){
    const scalar=a.type==='SCALAR',dst=new Float32Array(array.length*(scalar?3:1));
    for(let k=0;k<array.length;k++){
     const word=array[k],e=(word>>>10)&31;
     const v=a.unit?word/32767:((word&32768)?-1:1)*(e?(1+(word&1023)/1024)*2**(e-15):(word&1023)/16777216);
     if(scalar)dst[3*k]=dst[3*k+1]=dst[3*k+2]=v;else dst[k]=v
    }
    if(a.unit)for(let k=0;k<dst.length;k+=4){
      const inv=1/Math.hypot(dst[k],dst[k+1],dst[k+2],dst[k+3]);
      for(let i=0;i<4;i++)dst[k+i]*=inv
    }
    array=dst;
   }
   const x=new T.BufferAttribute(array,a.half&&n===1?3:n,!!a.normalized);attrs.set(key,x);return x
 }
 function tex(info,srgb=false){
   const t=j.textures[info.index],s=(j.samplers||[])[t.sampler]||{},v=j.bufferViews[j.images[t.source].bufferView];
   const id=JSON.stringify([v.byteOffset,v.byteLength,srgb,s,info.extensions]);
   if(texs.has(id))return texs.get(id);
   const pic=new T.Texture(images[t.source]);
   const wrap=v=>v===33071?T.ClampToEdgeWrapping:v===33648?T.MirroredRepeatWrapping:T.RepeatWrapping;pic.wrapS=wrap(s.wrapS);pic.wrapT=wrap(s.wrapT);
   if(srgb)pic.encoding=T.sRGBEncoding;pic.flipY=false;pic.anisotropy=Math.min(touchScreen.matches?2:4,renderer.capabilities.getMaxAnisotropy());
   const transform=info.extensions?.KHR_texture_transform;if(transform){if(transform.scale)pic.repeat.fromArray(transform.scale);if(transform.offset)pic.offset.fromArray(transform.offset);pic.rotation=transform.rotation||0}
   pic.needsUpdate=true;texs.set(id,pic);return pic
 }
 function material(i,vc,role){
   const key=i+':'+vc+':'+role;if(ms.has(key))return ms.get(key);
   const m=(j.materials||[])[i]||{},p=m.pbrMetallicRoughness||{},rgba=p.baseColorFactor||[1,1,1,1],blend=m.alphaMode==='BLEND',mask=m.alphaMode==='MASK',ext=m.extensions||{};
   const props={name:m.name||'',color:colors(rgba),vertexColors:vc,side:m.doubleSided||blend?T.DoubleSide:T.FrontSide,opacity:blend||mask?rgba[3]:1,transparent:blend,alphaTest:mask?(m.alphaCutoff??.5):0,depthWrite:!blend};
   if(p.baseColorTexture)props.map=tex(p.baseColorTexture,true);
   let mat;
   if(ext.KHR_materials_unlit)mat=new T.MeshBasicMaterial(props);
   else {
    props.metalness=p.metallicFactor??1;props.roughness=Math.max(.1,p.roughnessFactor??1);
    props.envMapIntensity=/^(Au24|Aurum)/.test(m.name)?1.50:.12+.92*props.metalness;
    if(p.metallicRoughnessTexture)props.roughnessMap=props.metalnessMap=tex(p.metallicRoughnessTexture);
    if(m.normalTexture){props.normalMap=tex(m.normalTexture);props.normalScale=new T.Vector2().setScalar(m.normalTexture.scale??1)}
    if(m.occlusionTexture){props.aoMap=tex(m.occlusionTexture);props.aoMapIntensity=m.occlusionTexture.strength??1}
    props.emissive=colors(m.emissiveFactor||[0,0,0]);
    if(m.emissiveTexture)props.emissiveMap=tex(m.emissiveTexture,true);
    props.emissiveIntensity=ext.KHR_materials_emissive_strength?.emissiveStrength??1;
    const coat=ext.KHR_materials_clearcoat;
    if(coat){props.clearcoat=coat.clearcoatFactor||0;props.clearcoatRoughness=coat.clearcoatRoughnessFactor||.2;mat=new T.MeshPhysicalMaterial(props)}
    else mat=new T.MeshStandardMaterial(props)
   }
   if(j.steps){
    mat.userData.role='trail';
    // Let the stamped petals and ingots emit their painted colours.
    if(mat.emissive)mat.emissiveIntensity*=.48;
    mat.side=T.DoubleSide
   }else mat.userData.role='direct';
   mat.userData.noSnow=1;mat.userData.look=1;
   // Unlit halo sprites and the pet's dark X-ray frame have their own lighting.
   if(mat.isMeshStandardMaterial&&!/^Tianhou /.test(mat.name)&&role!=='pal')
     finishLight(mat,!!j.steps);
   if(blend&&mat.forceSinglePass!=null)mat.forceSinglePass=true;
   ms.set(key,mat);return mat
 }
 function which(name,prior){
  if(/^PB_/i.test(name))return 'pal';
  if(/^(BK_|FX_)/i.test(name))return 'back';
  if(/^CR_/i.test(name))return 'crown';
  if(/^Veil_/i.test(name))return 'outer';
  if(/^Tulle_/i.test(name))return 'inner';
  if(/^Base_/i.test(name))return 'character';
  return prior
 }
 function node(i,inherited){
  const n=j.nodes[i],o=new T.Object3D();o.name=n.name||'';objects[i]=o;
  if(n.onset!==undefined)o.userData.stamp=n.onset;
  o.userData.ftIndex=i;
  if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);
  else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale)}
  const role=which(o.name,inherited);
  if(n.mesh!=null&&!/^Base_(PlayerFace|栗|PlayerHand)/.test(o.name)){
   const mesh=j.meshes[n.mesh],group=which(o.name,which(mesh.name,role))||'satin';
   mesh.primitives.forEach((p,k)=>{
    if(p.mode!==undefined&&p.mode!==4)return;
    const id=n.mesh+'_'+k;let g=geos.get(id);
    if(!g){
     g=new T.BufferGeometry();
     const keys={POSITION:'position',NORMAL:'normal',TANGENT:'tangent',TEXCOORD_0:'uv',TEXCOORD_1:'uv2',COLOR_0:'color',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'};
     Object.entries(p.attributes).forEach(([a,v])=>{if(keys[a])g.setAttribute(keys[a],attr(v))});
     if(p.indices!=null)g.setIndex(attr(p.indices));if(!g.attributes.normal&&!matUnlit(j,p))g.computeVertexNormals();
     g.computeBoundingBox();geos.set(id,g)
    }
    const mat=material(p.material,!!g.attributes.color,group),piece=new T.Mesh(g,mat);
    if(mat.normalMap&&!g.attributes.tangent&&mat.normalScale.x===mat.normalScale.y)mat.normalScale.y*=-1;
    if(mat.aoMap&&g.attributes.uv&&!g.attributes.uv2)g.setAttribute('uv2',g.attributes.uv);
    piece.name=mesh.name||o.name;piece.frustumCulled=true;
    if(group==='crown')piece.userData.hatModel=1;
    if(mat.transparent&&o.name.startsWith('FX_'))piece.renderOrder=6;else if(mat.transparent)piece.renderOrder=({inner:1,outer:3,crown:4,character:0})[group]??2;
    o.add(piece)
   })
  }
  for(const c of n.children||[])o.add(node(c,role));return o
 }
 const root=new T.Group();for(const r of j.scenes[j.scene||0].nodes)root.add(node(r,null));
 models.push({root,j,attr});
 }
 return models
}

function batchMotion(root){
 if(!root||renderer.isSoftwareRenderer||!T.InstancedMesh)return;
 if(!renderer.capabilities.isWebGL2&&!(renderer.capabilities.maxAttributes>=8&&renderer.extensions?.has?.('ANGLE_instanced_arrays')))return;
 const groups=new Map(),batches=[];
 root.traverse(o=>{
  if(!o.isMesh)return;
  const key=o.geometry.uuid+'_'+o.material.uuid;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(o)
 });
 for(const set of groups.values()){
  if(set.length<3)continue;
  const src=set[0],m=new T.InstancedMesh(src.geometry,src.material,set.length);
  m.name='GPU_'+src.name;m.frustumCulled=false;m.renderOrder=src.renderOrder;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(m);
  const paths=set.map(o=>{
   const chain=[];for(let p=o.parent;p!==root;p=p.parent)chain.push(p);
   o.parent.remove(o);return chain
  });
  batches.push([m,paths])
 }
 if(batches.length){
  const world=new M4();
  root.userData.syncBatch=()=>{
   for(const [m,paths] of batches){
    let n=0;
    outer:for(const path of paths){
     world.identity();
     for(const o of path){
      if(!o.visible)continue outer;
      o.updateMatrix();world.premultiply(o.matrix)
     }
     m.setMatrixAt(n++,world)
    }
    m.visible=n>0;m.count=n;
    if(n)m.instanceMatrix.needsUpdate=true
   }
  }
 }
}

function applyClip({duration,items},u){
 const t=clamp(u/duration,0,1);
 for(const {o,k,a,count,step} of items){
  const f=t*(count-1),i=Math.min(count-2,Math.floor(f+1e-7)),d=f-i;
  if(k==='scale'&&step){
   const at=Math.min(count-1,Math.floor(f+1e-6))*3;
   o.visible=a[at]>.5;o.scale.setScalar(o.visible?1:.00001);
  }else if(k==='rotation')o.quaternion.fromArray(a,4*i).slerp(quat.fromArray(a,4*i+4),d);
  else (k==='scale'?o.scale:o.position).fromArray(a,3*i).lerp(vec.fromArray(a,3*i+3),d);
 }
}


function makeSparks(T, parent) {
  const n = 38, size = 32, data = new Uint8Array(size*size*4)
  for (let i=0; i<size*size; i++) {
    const x = (i%size + .5) / size * 2 - 1, y = (Math.floor(i/size)+.5) / size * 2 - 1
    const r = x*x+y*y
    data.set([255,255,255,Math.min(255, 135*Math.exp(-5*r)+250*Math.exp(-53*r)+160*Math.exp(-98*Math.abs(x*y)-7*r))],i*4)
  }
  const tex = new T.DataTexture(data, size, size, T.RGBAFormat)
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  const geo = new T.BufferGeometry()
  const attr = () => new T.BufferAttribute(new Float32Array(n*3), 3).setUsage(T.DynamicDrawUsage)
  const points = attr(), colors = attr()
  geo.setAttribute('position',points)
  geo.setAttribute('color',colors)
  const mat = new T.PointsMaterial({map:tex, size:.13, transparent:true, vertexColors:true, depthWrite:false})
  const mesh = new T.Points(geo,mat)
  mesh.visible = mesh.frustumCulled = false
  parent.add(mesh)
  return {
    update(t,angle,camera) {
      mesh.visible = t > .035 && t < 1.18
      if (!mesh.visible) return
      mesh.rotation.y = angle
      mat.size = camera?.isOrthographicCamera ? 26 : .13
      mat.opacity = Math.min(1,(t-.035)*10,(1.18-t)*4)
      for (let i=0; i<n; ++i) {
        const age = t*2.85 + (i*.3781)%1, w = age % 1, a = i*2.4 + Math.floor(age)*1.72 + .22*w
        const u = .51+w*.68, k = Math.max(0,(w-.33)/.67), v = Math.min(1,w*3)
        points.setXYZ(i, .65*u*Math.cos(a), .84+.83*u*Math.sin(a)-.13*w*w, .34+.14*Math.sin(i))
        colors.setXYZ(i, .035 + .35*v + .615*k, .24-.18*v+.78*k, 1-.97*k)
      }
      points.needsUpdate = colors.needsUpdate = true
    },
    dispose(){ parent.remove(mesh); geo.dispose(); mat.dispose(); tex.dispose() }
  }
}

// Immutable template / avatar-local hierarchy. Never share a mutable skeleton or effect clock.
function copyPart(src,map){
 const o=src.clone(true);
 if(map)o.traverse(n=>{if(n.userData.ftIndex!=null)map[n.userData.ftIndex]=n});
 return o;
}
function mount(s,parent,obj){
 obj.userData.noBake=1;obj.userData.noMerge=1;
 parent.add(obj);s.mounted.push(obj);return obj;
}
function hide(s,node){
 if(!node||!node.visible)return;
 node.visible=false;
 s.restore.push(()=>{node.visible=true});
}
function clipsFrom(doc,map,name){
 const [duration,curves]=doc.j.clips[name];
 const items=curves.map(([i,k,v,step])=>{
  const o=map[i],a=doc.attr(v);
  return {o,k,a:a.array,count:a.count,step:step||/^(Calm|Scared|PB_Smile|PB_Gasp|PB_Normal|PB_Xray)$/.test(o.name)&&k==='scale'};
 });
 return {duration,items};
}
function hatOn(s,doc){
 const {av,hat}=s,host=av.accHead||av.head;
 const grp=mount(s,host,new T.Group());grp.name='FortuneHead';
 const map=[],head=named(doc.root,'Base_PlayerHead');
 const direct=hat.length===2;
 for(const n of head.children)if(direct?n.name==='CR_Select'+hat:n.name.startsWith('CR_'))grp.add(copyPart(n,map));
 for(const n of av.head.children)if(/^hat-/.test(n.name))hide(s,n);
 if(direct){
  s.expression=clipsFrom(doc,map,'Hat'+hat);applyClip(s.expression,0);
 }
 // Read visible hair in head-local units without touching its shared vertex arrays.
 const hair=av.head.children.find(n=>/^hair-/.test(n.name)&&n.visible);
 let front=.307,rear=.301,top=.293,wide=.288;
 if(hair){
  av.head.updateWorldMatrix(true,true);
  const inv=new M4().copy(av.head.matrixWorld).invert(),mat=new M4(),point=new V();
  hair.traverseVisible(n=>{
   if(!n.isMesh)return;
   const a=n.geometry.attributes.position;if(!a)return;
   mat.multiplyMatrices(inv,n.matrixWorld);
   const packed=a.normalized&&a.array instanceof Int16Array;
   const factor=packed?1/32767:1;
   for(let k=0;k<a.count;k+=Math.max(1,Math.floor(a.count/420))){
    point.fromBufferAttribute(a,k).multiplyScalar(factor).applyMatrix4(mat);
    const x=Math.abs(point.x),y=point.y,z=point.z;
    if(y<-.016||y>.53)continue;
    if(x<.17&&Math.abs(z)<.21)top=Math.max(top,y);
    if(x<.2&&y<.32){front=Math.max(front,z);rear=Math.max(rear,-z)}
    if(Math.abs(z)<.18&&y<.27)wide=Math.max(wide,x);
   }
  });
 }
 const base=av._h2?1:.975;
 if(!direct){
  for(const n of grp.children)if(!n.name.startsWith('CR_耳墜')){
   const a=clamp(front-.315,0,.069),b=clamp(rear-.323,0,.049);
   n.position.z+=(a-b)*.5;n.position.y+=clamp((top-.33)*.26,0,.038);
   n.scale.x*=clamp((wide+.015)/.352,1,1.12);n.scale.z*=1+(a+b)/.67;
  }
  grp.scale.setScalar(base);
 }else{
  const hood=hat==='09',band=hat==='04';
  grp.scale.set(base*clamp((wide+.009)/(hood?.356:.335),1,1.14),
    base*clamp((top+.006)/(hood?.374:.366),.98,1.15),
    base*clamp((front+rear+.016)/(hood?.738:.685),1,1.13));
  if(hair&&!band){
   // Tuck only high tufts into closed hats. The fringe, face and player's dye stay intact.
   hair.updateWorldMatrix(true,true);
   const inv=new M4().copy(av.head.matrixWorld).invert(),box=new T.Box3(),mat=new M4();
   hair.traverseVisible(n=>{
    if(!n.isMesh||n.userData.h2)return;
    if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
    box.copy(n.geometry.boundingBox).applyMatrix4(mat.multiplyMatrices(inv,n.matrixWorld));
    if(box.min.y>.135&&box.max.y>.32)hide(s,n);
   });
  }
 }
 // Keep the player's nameplate and speech bubbles above the tall crown.
 if(lift&&av.accHead)lift(av);
}
function dressOn(s,doc){
 const av=s.av,stat=s.dress==='deer',root=doc.root;
 const garment=copyPart(named(root,'Couture | 雲錦霓裳'));
 const pivot=mount(s,av.torso,new T.Group());
 pivot.name='FortuneDress';pivot.position.y=-Y;pivot.add(garment);
 const skin=av.hands[0].material;
 for(const n of av.torso.children)if(/^outfit-/.test(n.name))hide(s,n);
 const neck=copyPart(named(root,'Base_Neck'));
 neck.traverse(o=>{if(o.isMesh)o.material=skin});
 pivot.add(neck);
 const head=av.head,y=head.position.y;head.position.y=1.054-Y;s.restore.push(()=>head.position.y=y);
 s.arms=[];
 for(let i=0;i<2;i++){
  const side=i?'R':'L',sign=i?1:-1;
  const leg=av.legs[i],arm=av.arms[i],hand=av.hands[i];
  for(const n of leg.children)hide(s,n);
  const shoes=mount(s,leg,copyPart(named(root,'Base_Steps '+side)));
  shoes.position.set(-sign*.09,-Y,0);
  const armOrigin=arm.position.clone(),startRotation=arm.quaternion.clone();
  for(const n of arm.children)if(n!==hand&&n!==av.thread&&n!==av.umb&&n!==av.shoulderPet&&
    !n.userData.noBake&&!n.userData.noMerge&&!n.userData.quest&&!n.userData.item)hide(s,n);
  const forearm=mount(s,arm,copyPart(named(root,'Base_PlayerArm'+side)));
  forearm.traverse(o=>{if(o.isMesh)o.material=skin});
  const original=named(root,'Base_Shoulder'+side);original.updateMatrix();
  const joint=stat?new V(sign*.18,.700,0):original.position.clone();
  const x=stat?-.105:-.555,z=sign*(stat?.531:.852);
  arm.position.copy(joint);arm.position.y-=Y;
  // Sleeves were exported in rest-world coordinates. Invert the bind pose once.
  const cuff=mount(s,arm,new T.Group());cuff.name='FortuneSleeve'+side;
  new M4().copy(original.matrix).invert().decompose(cuff.position,cuff.quaternion,cuff.scale);
  for(const n of garment.children.slice())if(/^(SL_|Tulle_|Veil_)/.test(n.name)&&n.name.endsWith(' '+side))cuff.add(n);
  s.arms.push({arm,x,z});
  s.restore.push(()=>{arm.position.copy(armOrigin);arm.quaternion.copy(startRotation)});
 }
 pose(av);
 if(av.accHead&&lift)lift(av);
}
function pose(av,busy=false){
 if(busy)return;
 const s=live.get(av);
 if(!s?.arms)return;
 // Let prayer, tools, dances, seats and other game-specific hand poses own the joints.
 if(av.hold||av.bowT>=0||av.act>=0||av.umb?.visible||av.danceT>0||av.custPose||av.seat>=0||av.innLie)return;
 for(let i=0;i<2;i++){
  const {arm,x,z}=s.arms[i];
  const swing=av.walking&&!(av.flyCur>.3)?av.legs[i].rotation.x*(-.5/.55):0;
  arm.rotation.set(swing+(av.walking?(s.dress==='deer'?0:-.245):x),0,z);
 }
}
// Rose-pink silk: share flower meshes per renderer, never mutate the asset templates.
let blossoms;
function haloFlowerGeometry(){
 const v=[],c=[],ix=[];
 const put=(a,r,b,h,R,G,B)=>{
  const u=Math.cos(a),w=Math.sin(a),x=r*u-b*w,y=r*w+b*u;
  v.push(x,y,-h-.014);
  c.push(R,G,B);
 };
 const layers=[[9,.173,.40,.006],[7,.137,.51,.024],[5,.093,.73,.046],[4,.061,.87,.066]];
 layers.forEach(([n,r,width,base],l)=>{
  for(let i=0;i<n;i++){
   const a=6.2831853*i/n+l*.74+.29,R=r*(1+.052*Math.cos(4*a));
   const steps=6,rows=4;
   for(let j=0;j<=rows;j++){
    const t=j/rows,dim=[.05,.57,.95,1,.67][j];
    for(let k=0;k<=steps;k++){
     const s=2*k/steps-1,edge=Math.abs(s),p=v.length/3,d=steps+1;
     const scallop=.041*Math.cos(10*s+a)+.032*Math.sin(6*s+a);
     const f=t-(scallop+.145*edge**4)*t**4;
     const h=base+R*(.21*t*t+.09*edge*edge*t+.059*t*Math.sin(5*s+a)+.032*Math.sin(t*3.1));
     const pink=.019+.53*t*t+.07*Math.sin(5*s+a)*t,vein=.045*edge*edge;
     put(a,R*f,s*width*R*dim+.044*R*t*t,h,1,pink+vein,.16+.71*t+vein);
     if(k&&j)ix.push(p-d-1,p-d,p-1,p-1,p-d,p);
    }
   }
  }
 });
 for(let i=0;i<13;i++){
  const a=i*2.4,rr=i?.014+.018*(i%2):0,z=.097,p=v.length/3,s=i?.005:.014;
  put(a,rr,0,z+s,1,1,.81);
  for(let j=0;j<5;j++){
   const q=j*1.256637;put(a,rr+s*Math.cos(q),s*Math.sin(q),z,1,.71,.096);
   ix.push(p,p+j+1,p+(j+1)%5+1);
  }
  put(a,0,0,z*.61,.96,.23,.012);ix.push(p+6,p+1,p+3,p+6,p+1,p+4);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(ix);
 return geo;
}
function haloFlower(s){
 if(!blossoms)blossoms={refs:0,mat:new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false}),geo:haloFlowerGeometry()};
 const pool=blossoms;pool.refs++;
 s.restore.push(()=>{if(--pool.refs===0){pool.mat.dispose();pool.geo.dispose();blossoms=null}});
 const mesh=new T.Mesh(pool.geo,pool.mat);
 mesh.name='FX_粉牡丹';mesh.renderOrder=2;
 return mesh;
}

// The stepped peony opens outwards from the cup. Bake the buds, the arched
// intermediate control points and the turned-back lips just once per trail.
// Five independently timed whorls share a single draw per live flower.
function peonyTrail(s){
 const closed=[],arc=[],open=[],indices=[],colors=[],spans=[];
 const tiers=[
  // count, open radius, half width, lip height, arch, delay
  [8,.220,.116,.093,.020,.055],[7,.179,.103,.134,.020,.118],
  [6,.137,.089,.157,.016,.183],[5,.097,.070,.172,.010,.251],
  [4,.059,.057,.181,.006,.316]
 ];
 const put=(dst,x,z,r,h,w)=>dst.push(x*r-z*w,h,z*r+x*w);
 for(let l=0;l<tiers.length;l++){
  const [count,radius,width,height,curl,delay]=tiers[l];
  for(let i=0;i<count;i++){
   const a=2*Math.PI*i/count+.73*l+.19,x=Math.cos(a),z=Math.sin(a);
   const start=open.length,offset=.024*(1+Math.sin(3*a+.9*l));
   const r=radius*(1+.046*Math.sin(5*a+l)),base=.009*l;
   for(let j=0;j<=4;j++){
    const t=j*.25,lip=t**4,bulge=Math.sin(Math.PI*t);
    const breadth=[.035,.53,.914,1,.77][j];
    for(let k=0;k<=6;k++){
     const p=open.length/3,u=k/3-1,e=u*u;
     const pleat=Math.cos(8*u+a)+.47*Math.sin(5*u-2*a);
     const round=1-(.19*e+.127*e*e+.034*pleat)*t*t;
     const h=t*t*(.019*e+.010*pleat)+lip*((.016-.002*l)*Math.sin(3*a+l)-.011*e+.010*u);
     const w=u*breadth+.045*lip;
     // Rounded bud, convex half-open shoulder, then a broad scalloped petal.
     put(closed,x,z,(.068-.009*l)*(.22+.62*bulge+.35*t)*round,
         base+(.166-.007*l)*t*(.67+.33*t)+.63*h,(.041-.004*l)*w);
     put(arc,x,z,r*(.09+.59*t+.11*bulge)*round,
         base+(.204-.01*l)*t*(.51+.49*t)+.017*bulge+.84*h,.86*width*w);
     put(open,x,z,r*(.086+.914*t)*round,
         base+(height-base)*t*(.26+.74*t)+curl*bulge*t*1.52+h,width*w);
     const shade=.5+.24*pleat+.25*Math.sin(3*a);
     colors.push(.74+.26*Math.min(1,t*1.48)+.045*t*shade,
         .026+.031*t*t+(.58-.104*l)*lip+.062*t*shade,
         .148+.112*t+(.57-.093*l)*lip+.071*t*shade);
     if(k&&j)indices.push(p-8,p-7,p-1,p-1,p-7,p);
    }
   }
   spans.push({start,end:open.length,delay:delay+offset,duration:.433-.016*l});
  }
 }
 // The stamens rise out of the last whorl, never through the closed bud.
 const start=open.length;
 for(let i=0;i<15;i++){
  const a=2.4*i,x=Math.cos(a),z=Math.sin(a),r=i?.016+.014*(i%2):0;
  const h=.18+.008*Math.cos(a*5),size=i?.006:.012,p=open.length/3;
  for(let k=-1;k<6;k++){
   const rim=k>=0&&k<5,rr=k===5?0:r+(rim?size*Math.cos(k*1.256637):0);
   const w=rim?size*Math.sin(k*1.256637):0,y=k===5?.082:h+(k===-1?size:0);
   put(closed,x,z,rr*.18,.53*y,w*.18);put(arc,x,z,rr*.56,.79*y,w*.56);put(open,x,z,rr,y,w);
   colors.push(1,k===-1?1:rim?.69:.18,k===-1?.77:rim?.064:.008);
   if(rim)indices.push(p,p+k+1,p+(k+1)%5+1);
  }
  indices.push(p+6,p+1,p+3,p+6,p+1,p+4);
 }
 spans.push({start,end:open.length,delay:.348,duration:.283});
 const A=new Float32Array(closed),B=new Float32Array(arc),C=new Float32Array(open);
 const index=new T.Uint16BufferAttribute(indices,1),color=new T.Float32BufferAttribute(colors,3);
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
 s.restore.push(()=>mat.dispose());
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 return (centre,k)=>{
  const geo=new T.BufferGeometry(),dst=new Float32Array(A);
  const pos=new T.BufferAttribute(dst,3).setUsage(T.DynamicDrawUsage);
  geo.setIndex(index);geo.setAttribute('color',color);geo.setAttribute('position',pos);
  s.restore.push(()=>geo.dispose());
  const m=new T.Mesh(geo,mat);
  m.name='FX_步步牡丹';m.frustumCulled=false;m.renderOrder=2;m.rotation.y=k*.79;
  centre.add(m);
  let lastAge=-1;
  return age=>{
   // Skip settled whorls, including the whole hold and fade-out period.
   const reset=age<lastAge;
   let dirty=false;
   for(const {start,end,delay,duration} of spans){
    if(!reset&&(age<delay||lastAge>=delay+duration))continue;
    const f=ease((age-delay)/duration),a=(1-f)*(1-f),b=2*f*(1-f),c=f*f;
    for(let j=start;j<end;j++)dst[j]=a*A[j]+b*B[j]+c*C[j];
    dirty=true;
   }
   if(dirty)pos.needsUpdate=true;
   lastAge=age;
   const size=ease(age/.169)*(1-ease((age-.739)/.342));
   m.scale.setScalar(size);m.visible=size>.001;
  };
 };
}
// A shared compact 256x128 mask atlas for sparkles, petals, butterfly wings and glow.
// No framebuffer, lights, additional downloads or shader variants per character.
let magic;
function magicPool(){
 const n=64,pixels=new Uint8Array(n*n*8*4);
 for(let k=0;k<8;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,d=x*x+y*y;
  let a=0,r=1,g=1,b=1;
  if(k===0)a=Math.exp(-5*d)*(1-Math.min(1,d));
  if(k===1)a=Math.min(1,1.4*Math.exp(-98*Math.abs(x*y)-3*d)+.68*Math.exp(-8*d));
  if(k===4){
   const t=(1+y)/2,m=.703*Math.sqrt(Math.max(0,1-(y-.08)**2))*(.47+.78*t);
   const v=Math.max(Math.abs(x)-m, y-.93+.25*Math.max(0,1-Math.abs(x)*3.7));
   a=clamp(-v*37,0,1)*clamp((t-.05)*18,0,1);
   g=.09+.66*t+.25*Math.exp(-96*x*x)+.23*Math.exp(-74*v*v);b=.42+.57*t;
  }
  if(k===5||k===6){
   const u=(x+1)/2,t=k===5?y-.76*u+.24:y+.55*u-.16;
   const w=(k===5?.55:.66)*Math.pow(Math.max(0,Math.sin(u*Math.PI)),.63)*(.62+.58*u);
   const v=Math.abs(t)-w;
   a=clamp(-v*30,0,1);
   const veins=Math.pow(.5+.5*Math.sin(Math.atan2(t,u)*19),12);
   g=.13+.54*Math.exp(-6*t*t)+.55*Math.exp(-130*v*v)+veins*.2;b=.65+.34*Math.sqrt(u);
  }
  if(k===7){
   const t=(1+y)/2,u=x+.23*Math.sin(2.6*t)-.12;
   const w=.76*Math.sqrt(Math.max(0,1-(y-.02)**2))*(.37+.82*t);
   const edge=Math.abs(u)-w,lip=y-.93+.165*u*u+.106*Math.exp(-50*u*u);
   a=clamp(-Math.max(edge,lip)*29,0,1)*clamp((t-.04)*18,0,1);
   const rim=Math.exp(-70*edge*edge)+Math.exp(-116*lip*lip);
   r=.69+.36*t+.07*rim;
   g=.002+.025*t+.14*rim+.04*Math.exp(-42*u*u);
   b=.009+.012*t+.046*rim;
  }
  const p=4*((j+(k>>2)*n)*4*n+(k%4)*n+i);
  pixels[p]=Math.min(255,255*r);pixels[p+1]=Math.min(255,255*g);pixels[p+2]=Math.min(255,255*b);pixels[p+3]=255*a;
 }
 const tex=new T.DataTexture(pixels,4*n,2*n,T.RGBAFormat);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const mat=(blending)=>new T.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending});
 return {refs:0,tex,ink:mat(T.NormalBlending),light:mat(T.AdditiveBlending)};
}
function magicBatch(s,host,mat,n,name){
 const geo=new T.BufferGeometry(),idx=[];
 const att=(k,d)=>{const a=new T.BufferAttribute(new Float32Array(n*4*d),d).setUsage(T.DynamicDrawUsage);geo.setAttribute(k,a);return a};
 const pos=att('position',3),col=att('color',4),uv=att('uv',2);
 for(let i=0;i<n*4;i+=4)idx.push(i,i+1,i+2,i,i+2,i+3);
 geo.setIndex(idx);
 const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.renderOrder=mat.blending===T.AdditiveBlending?7:8;
 mesh.frustumCulled=false;host.add(mesh);s.restore.push(()=>geo.dispose());
 let j=0;
 function pt(p,u,v,r,g,b,a){
  pos.setXYZ(j,p.x,p.y,p.z);uv.setXY(j,u,v);col.setXYZW(j++,r,g,b,a);
 }
 return {
  add(k,A,B,C,D,r,g,b,a,end=a){
   const u=.002+(k%4)*.25,v=.004+(k>>2)*.50;
   pt(A,u,v,r,g,b,a);pt(B,u+.246,v,r,g,b,end);pt(C,u+.246,v+.492,r,g,b,end);pt(D,u,v+.492,r,g,b,a);
  },
  done(){geo.setDrawRange(0,j*1.5);pos.needsUpdate=uv.needsUpdate=col.needsUpdate=true;j=0}
 };
}
function costumeFX(s,doc){
 const gold=s.dress==='new',host=mount(s,s.av.root,new T.Group());
 host.name=gold?'FX_雙寶紅雨':'FX_櫻吹雪';host.visible=false;
 if(!magic)magic=magicPool();
 const pool=magic;pool.refs++;
 s.restore.push(()=>{if(--pool.refs===0){pool.tex.dispose();pool.light.dispose();pool.ink.dispose();magic=null}});
 const ink=magicBatch(s,host,pool.ink,gold?24:60,'FX_飄瓣'),light=magicBatch(s,host,pool.light,gold?26:58,'FX_光華');
 const X=new V(),Y=new V(),N=new V(),q=new T.Quaternion(),q2=new T.Quaternion();
 const a=new V(),b=new V(),c=new V(),d=new V(),p=new V(),u=new V(),v=new V(),w=new V(),o=new V();
 let amount=0,drift=0,flight=s.av.root.id*.179;
 const sight=new Float32Array([1,1,1]);
 function axes(angle){
  const m=Math.cos(angle),l=Math.sin(angle);
  u.copy(X).multiplyScalar(m).addScaledVector(Y,l);
  v.copy(Y).multiplyScalar(m).addScaledVector(X,-l);
 }
 function square(batch,k,P,U,V,r,g,h,opa){
  a.copy(P).sub(U).sub(V);b.copy(P).add(U).sub(V);c.copy(P).add(U).add(V);d.copy(P).sub(U).add(V);
  batch.add(k,a,b,c,d,r,g,h,opa);
 }
 function sprite(batch,k,P,sx,sy,angle,r,g,h,opa){
  axes(angle);square(batch,k,P,u.multiplyScalar(sx),v.multiplyScalar(sy),r,g,h,opa);
 }
 function butterfly(t,i,size,opacity){
  const phase=i*2.31+t*.96;
  const ang=.46*Math.sin(phase*2.5)+.44*Math.cos(phase);
  axes(ang);
  const swing=.68+.49*Math.sin(phase*10.6);
  v.multiplyScalar(size);
  const body=w.copy(u).multiplyScalar(.145*size);square(ink,0,p,body,v,1,.74,.39,.98*opacity);
  for(let side=-1;side<=1;side+=2){
   w.copy(u).multiplyScalar(Math.cos(swing)*side).addScaledVector(N,Math.sin(swing)).multiplyScalar(size*1.56);
   for(let k=0;k<2;k++){
    // Upper and lower wings hinge together about a shared thorax in 3D.
    o.copy(p).addScaledVector(v,k?-.23:.26);
    a.copy(o).addScaledVector(v,k?-.70:-.85);
    d.copy(o).addScaledVector(v,k?.70:.85);
    b.copy(a).addScaledVector(w,k?.64:1);
    c.copy(d).addScaledVector(w,k?.64:1);
    ink.add(k?6:5,a,b,c,d,1,.61,.84,.99*opacity);
   }
  }
  sprite(light,0,p,size*2.9,size*2.9,0,1,.087,.44,.73*opacity);
  sprite(light,1,p,size*.65,size*.65,ang,1,.82,.41,.95*opacity);
 }
 // Reuse the model's actual polished 3D sycee, with independent transforms.
 // A slow local orbit on either side leaves the face and chest unobstructed.
 const sycees=[];
 if(gold){
  const original=named(doc.root,'FX_元寶').children.find(n=>n.isMesh);
  for(const side of [-1,1]){
   const m=original.clone(false);
   m.name=side<0?'FX_左招財':'FX_右進寶';m.scale.setScalar(.81);
   host.add(m);sycees.push(m);
  }
 }
 function gilded(t,lite){
  for(let i=0;i<2;i++){
   const side=i?1:-1,a=t*1.21+i*3.141593,yaw=3.141593+side*(t*(i?1.37:1.19)-(i?.91:.58));
   const m=sycees[i],pos=m.position;
   pos.set(side*(.705+.061*Math.cos(a)),.475+.151*Math.sin(a)+.023*Math.sin(2*a+.3),.088+.265*Math.sin(a+.64));
   m.rotation.set(-.29-.085*Math.cos(a),yaw,side*(.084+.135*Math.sin(a*1.45)),'YXZ');
   sprite(light,0,pos,.187,.14,0,1,.38,.019,.39);
   const sparkle=(.5+.5*Math.sin(a*3.4+.93))**5;
   p.copy(pos).addScaledVector(X,side*.070).addScaledVector(Y,.035).addScaledVector(N,.087);
   sprite(light,1,p,.084,.116,.24*a,1,.83,.29,.96*sparkle);
   sprite(ink,1,p,.051,.093,.24*a,1,1,.45,.89*sparkle);
  }
  // Keep the saturated petals visible on light and dark backdrops. Each
  // flutters and descends at its own rate, fading away before its next fall.
  for(let i=0;i<(lite?16:19);i++){
   const side=i%2?1:-1,angle=t*(1.25+.18*Math.cos(i))+2.39*i;
   const f=(t*(.245+.051*Math.sin(i*11.32))+i*.618034)%1;
   const rad=.634+.134*Math.sin(i*7.02+angle*.77)+.055*Math.sin(5*f+i);
   const z=.48*Math.cos(i*3.55+.603*t)-f*amount*.386;
   p.set(side*rad,.039+1.395*(1-f)+.038*Math.sin(angle*2.23),z);
   const cover=clamp((.51-Math.abs(p.dot(X)))*6,0,1)*clamp(p.dot(N)*5,0,1);
   const alpha=Math.min(1,f*6,(1-f)*6)*(1-cover*clamp((p.y-.62)*7,0,1));
   const radius=.044+.014*Math.sin(i*2.772);
   const turn=.32+.65*Math.abs(Math.sin(angle*1.78)),phi=.86*angle+.94*Math.sin(angle);
   sprite(ink,7,p,radius*turn,radius,phi,1,1,1,alpha);
   sprite(light,0,p,radius*1.8,radius*1.8,0,1,.015,.011,.125*alpha);
  }
 }
const run=(t,dt,full,local)=>{
  if(!full){host.visible=false;return}
  host.visible=true;
  const lite=phone||!local,phase=t+s.av.root.id*.179;
  amount+=((s.av.walking?1:0)-amount)*Math.min(1,dt*4);
  s.av.root.getWorldQuaternion(q).invert();
  camera.getWorldQuaternion(q2);q.multiply(q2);
  X.set(1,0,0).applyQuaternion(q);Y.set(0,1,0).applyQuaternion(q);N.set(0,0,1).applyQuaternion(q);
  if(gold){gilded(t,lite);light.done();ink.done();return}
  // Integrate speed, never multiply absolute time by a changing walk blend.
  drift=(drift+dt*.39*amount)%(Math.PI*2);
  const pulse=.5+.5*Math.sin(phase*1.26);
  for(let i=0;i<(lite?18:31);i++){
   const f=(t*.39+.618*i)%1,ang=phase*(.44+.12*Math.sin(i))+2.4*i;
   const r=.57+.31*Math.abs(Math.sin(i*4.92+f));
   p.set(r*Math.cos(ang),.045+1.41*f,r*Math.sin(ang));
   if(p.y>.79&&p.dot(N)>.10&&Math.abs(p.dot(X))<.46)continue;
   const alpha=(.28+.72*Math.pow(Math.sin(5*phase+i),2))*Math.sin(Math.PI*f);
   const size=(.021+.059*alpha)*(1+.34*pulse);
   sprite(light,1,p,size,size*1.23,ang,1,.31,.54,alpha);
   sprite(ink,1,p,size*.69,size*.92,ang,1,.84,.93,.73*alpha);
  }
  {
   for(let i=0;i<(lite?10:13);i++){
    const f=(.255*t+.618*i)%1,spin=phase*.75+drift+2.41*i;
    const r=.68+.169*Math.cos(i*2+phase);
    p.set(r*Math.cos(spin),.08+1.40*(1-f)+.068*Math.sin(3*spin),r*Math.sin(spin)-.23*amount*f);
    if(p.y>.77&&p.dot(N)>.12&&Math.abs(p.dot(X))<.46)continue;
    const size=.042+.022*Math.sin(2*i),op=Math.min(1,f*5,(1-f)*6);
    sprite(ink,4,p,size*(.35+.60*Math.abs(Math.sin(phase*3+i))),size,spin+Math.sin(t*2+i),1,.58,.77,.97*op);
    sprite(light,0,p,size*1.9,size*1.7,0,1,.18,.61,.43*op);
   }
   // Keep the orbit in character space. A turn of the camera must never
   // relocate a butterfly. Pause flight when hidden and bound the resume step.
   const step=Math.min(dt,.095);
   flight+=step;
   for(let i=0;i<(lite?2:3);i++){
    const a=.70*flight+i*2.094395+.071*Math.sin(.89*flight+1.2*i);
    const z=Math.sin(a),r=.769+.054*Math.sin(2*a+.8*i);
    const arc=.87+.282*Math.sin(flight*1.19+i*4.4)+.044*Math.sin(2*a+.8*i);
    const dip=(.5+.5*z)**3;
    p.set(r*Math.cos(a),arc+(.49+.065*Math.sin(flight*1.47+i)-arc)*dip,r*z);
    // Soften the wings and glow together if seen across the eyes from the side.
    const x=p.dot(X)-1.05*X.y,y=p.dot(Y)-1.05*Y.y,depth=p.dot(N)-1.05*N.y;
    const target=1-.88*Math.exp(-11*x*x-15*y*y)*clamp(depth*3,0,1);
    sight[i]+=(target-sight[i])*(1-Math.exp(-step*5.4));
    butterfly(flight,i,.063+.009*Math.sin(flight+i),sight[i]);
   }
  }
  light.done();ink.done();
 };
 run.host=host;
 return run;
}
function haloOn(s,doc){
 const player=doc.root.children[0],map=[];
 const ring=copyPart(player.children.find(n=>n.name.startsWith('BK_')),map);
 ring.position.y-=Y;mount(s,s.av.torso,ring);
 const fx=named(ring,'FX_Halo');
 let center=null;
 if(s.back==='old'){
  const core=named(ring,'FX_花心');
  for(const o of core.children.slice())if(/^FX_(蓮瓣|金蓮蕊)/.test(o.name)){
   map[o.userData.ftIndex]=undefined;
   core.remove(o);
  }
  center=haloFlower(s);core.add(center);
 }
 batchMotion(fx);
 s.halo={fx,center,curves:doc.j.halo.filter(([k])=>map[k]).map(([k,path,i])=>[map[k],path,doc.attr(i).array]),
   left:named(ring,'BK_L_Tassel'),right:named(ring,'BK_R_Tassel')};
}
function animateHalo(s,t,fxOn){
 const {fx,curves,left,right}=s.halo;
 const B=s.av.walking?Math.sin(11*t)*.078:0,D=s.av.walking?Math.sin(11*t+.9)*.042:0;
 left.rotation.set(0,-B,-D,'YZX');right.rotation.set(0,B,D,'YZX');
 fx.visible=fxOn;if(!fxOn)return;
 const key=(t%6)*12,i=Math.floor(key),f=key-i;
 for(const [o,k,a] of curves){
  if(k==='rotation')o.quaternion.fromArray(a,4*i).slerp(quat.fromArray(a,4*i+4),f);
  else {
   const out=k==='scale'?o.scale:o.position;
   out.fromArray(a,3*i).lerp(vec.fromArray(a,3*i+3),f);
   if(k==='scale')o.visible=Math.max(out.x,out.y,out.z)>.001;
  }
 }
 if(s.halo.center){
  s.halo.center.scale.setScalar(.938+.076*Math.cos(2.1*t));
  s.halo.center.rotation.z=t*.189;
 }
 fx.userData.syncBatch?.();
}

// One pooled ground glow pass for all active footprints on a wearer. No lights,
// fullscreen bloom, render targets or extra texture fetches on the outfit.
let poolLight=null;
function groundLight(s,holder,n){
 if(!poolLight){
  const size=32,data=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
   const x=((i%size)+.5)*2/size-1,z=(Math.floor(i/size)+.5)*2/size-1;
   const d=Math.max(0,1-x*x-z*z);
   data.set([255,255,255,Math.round(255*d*d*d)],4*i);
  }
  const map=new T.DataTexture(data,size,size,T.RGBAFormat);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide,opacity:.48});
  poolLight={mat,refs:0};
 }
 poolLight.refs++;
 const geo=new T.BufferGeometry(),idx=[],uv=[];
 const attr=()=>new T.BufferAttribute(new Float32Array(n*12),3).setUsage(T.DynamicDrawUsage);
 const pos=attr(),color=attr(),gold=s.dress==='new';
 for(let i=0;i<4*n;i+=4){
  idx.push(i,i+1,i+2,i,i+2,i+3);
  uv.push(0,0,0,1,1,1,1,0);
 }
 geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('color',color);
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const glow=new T.Mesh(geo,poolLight.mat);
 glow.name='FortuneFootGlow';glow.frustumCulled=false;glow.renderOrder=1;
 holder.add(glow);
 s.restore.push(()=>{
  geo.dispose();
  if(--poolLight.refs===0){poolLight.mat.map.dispose();poolLight.mat.dispose();poolLight=null}
 });
 return slots=>{
  let j=0;
  for(const q of slots){
   if(!q.root.visible)continue;
   const {x,y,z}=q.root.position,u=q.age/1.10;
   const a=Math.min(1,u*9)*(1-u*u)*(1-u*u),r=.26+.165*Math.min(1,u*3);
   for(let k=0;k<4;k++){
    pos.setXYZ(j,x+(k<2?-r:r),y,z+(k===1||k===2?r:-r));
    color.setXYZ(j++,a,a*(gold?.49:.105),a*(gold?.038:.365));
   }
  }
  geo.setDrawRange(0,j/4*6);pos.needsUpdate=color.needsUpdate=true;
 };
}

// Footstep curves are authored for a treadmill preview. Subtract only its planar
// travel, keeping the individual petals, ingot, shimmer and contact dynamics.
function trailOn(s,doc){
 const bin=doc.root.children[0],holder=mount(s,s.av.root,new T.Group());
 holder.name='FortuneFootprints';holder.visible=false;
 const slots=[],n=phone?4:5,makeBloom=s.dress==='old'?peonyTrail(s):null;
 for(let k=0;k<n;k++){
  const root=new T.Group(),map=[],base=k*12;
  holder.add(root);
  for(const piece of bin.children)if(piece.userData.stamp===base&&!(s.dress==='old'&&piece.name.startsWith('印 · 蓮華漣漪')))root.add(copyPart(piece,map));
  const centre=root.children.find(o=>o.name.startsWith('步 '));
  if(!centre)throw Error('missing footprint');
  if(makeBloom){
   // Keep the original ground translation and surrounding sparks. The new
   // geometry handles its own opening, so discard the old stamp's squash.
   for(const o of centre.children)map[o.userData.ftIndex]=undefined;
   centre.clear();centre.scale.setScalar(1);centre.quaternion.identity();
  }
  const bloom=makeBloom?.(centre,k);
  const tracks=doc.j.steps.filter(([i,path])=>map[i]&&(!bloom||map[i]!==centre||path==='translation'))
    .map(([i,path,idx])=>[map[i],path,doc.attr(idx).array]);
  const origin=tracks.find(([o,key])=>o===centre&&key==='translation')[2];
  root.visible=false;slots.push({root,tracks,base,centre,origin,bloom,age:99,position:new V(),yaw:0});
 }
 batchMotion(holder);
 s.trail={holder,slots,interval:makeBloom?(phone?.275:.222):.196,glow:groundLight(s,holder,n),next:0,side:1,last:new V(),lastT:-Infinity,started:false};
}
function advanceTrail(s,t,dt,fx){
 const {av,trail:r}=s;
 const {holder,slots}=r;
 const moving=fx&&av.walking&&!(av.flyCur>.15)&&av.seat<0&&!av.innLie;
 const pos=av.root.position, yaw=av.root.rotation.y, scale=av.root.scale.x||1;
 if(moving&&(!r.started||(t-r.lastT>=r.interval&&pos.distanceToSquared(r.last)>.055))){
  const q=slots[r.next];r.next=(r.next+1)%slots.length;
  r.side=-r.side;r.last.copy(pos);r.lastT=t;diag.steps++;
  q.age=0;q.yaw=yaw;q.position.copy(pos);
  const dx=r.side*.115*scale,dz=-.18*scale;
  q.position.x+=dx*Math.cos(yaw)+dz*Math.sin(yaw);
  q.position.z+=dz*Math.cos(yaw)-dx*Math.sin(yaw);q.position.y+=.024;
 }
 r.started=moving;
 let any=false;
 for(const q of slots){
  q.age+=dt;
  if(!fx||q.age>=1.10||pos.distanceToSquared(q.position)>196){q.root.visible=false;q.age=99;continue}
  const f=Math.min(q.age*42,45)+q.base,k=Math.floor(f),d=f-k;
  q.root.visible=true;any=true;
  const x=(q.position.x-pos.x)/scale,z=(q.position.z-pos.z)/scale;
  q.root.position.set(x*Math.cos(yaw)-z*Math.sin(yaw),(q.position.y-pos.y)/scale,x*Math.sin(yaw)+z*Math.cos(yaw));
  q.root.rotation.y=q.yaw-yaw;
  for(const [o,key,a] of q.tracks){
   if(key==='rotation')o.quaternion.fromArray(a,4*k).slerp(quat.fromArray(a,4*k+4),d);
   else {
    const v=key==='scale'?o.scale:o.position;
    v.fromArray(a,3*k).lerp(vec.fromArray(a,3*k+3),d);
    if(key==='scale')o.visible=v.x>.00011;
   }
  }
  const dx=q.centre.position.x,dz=q.centre.position.z;
  for(const n of q.root.children){n.position.x-=dx;n.position.z-=dz}
  if(q.bloom){q.centre.position.y=0;q.bloom(q.age)}
 }
 holder.visible=any;
 if(any){holder.userData.syncBatch?.();r.glow(slots)}
}
function petOn(s,doc){
 const map=[],pet=mount(s,s.av.root,copyPart(named(doc.root,'PB_Follower'),map));
 pet.scale.setScalar(1.036);
 const clips={};
 for(const name of ['Idle','Run','Shock'])clips[name]=clipsFrom(doc,map,name);
 const xray=named(pet,'PB_Xray');
 // Actual GPU skinning. The 11 joints and their bind matrices belong to this
 // follower, while static vertex buffers are shared among all players.
 for(let i=0;i<map.length;i++){
  const n=doc.j.nodes[i],holder=map[i];
  if(!holder||n.skin==null||n.mesh==null)continue;
  const src=doc.j.skins[n.skin],bind=doc.attr(src.inverseBindMatrices).array;
  const bones=src.joints.map(j=>map[j]),inverses=bones.map((_,k)=>new M4().fromArray(bind,16*k));
  const skeleton=new T.Skeleton(bones,inverses);
  for(const mesh of holder.children.slice()){
   if(!mesh.isMesh)continue;
   const mat=mesh.material.clone();
   mat.skinning=true;
   if(mat.isMeshStandardMaterial)finishLight(mat,false);
   const skin=new T.SkinnedMesh(mesh.geometry,mat);
   skin.frustumCulled=false;skin.name=mesh.name;skin.bind(skeleton,new M4());
   holder.remove(mesh);holder.add(skin);
   s.restore.push(()=>mat.dispose());
  }
  s.restore.push(()=>skeleton.dispose?.());
 }
 s.pet={root:pet,clips,xray,yaw:0,pos:new V(),first:true,run:false,phase:0};
 applyClip(clips.Idle,0);
 pet.visible=false;
}
function updatePet(s,t,dt,u){
 const {av,pet:p}=s,root=av.root,r=root.rotation.y,src=root.position,k=root.scale.x||1;
 const sin=Math.sin(r),cos=Math.cos(r),lead=av.walking?1.05:.58;
 const x=src.x+k*(1.08*cos-lead*sin),z=src.z-k*(1.08*sin+lead*cos);
 const a=x-p.pos.x,b=z-p.pos.z,dist=Math.hypot(a,b);
 let y=src.y;
 if(ground&&Math.abs(av.flyCur||0)<.1){
  const yy=ground(x,z);
  if(Number.isFinite(yy)&&Math.abs(yy-src.y)<.55)y=yy;
 }
 if(p.first||dist>5*k||dt>.5){
  p.pos.set(x,y,z);p.yaw=r;p.run=false;p.first=false;
 }else{
  const q=1-Math.exp(-dt*8);
  p.pos.x+=a*q;p.pos.z+=b*q;p.pos.y+=(y-p.pos.y)*(1-Math.exp(-dt*14));
  p.run=dist>(p.run?.045:.105)*k;
  const dir=p.run&&dist>k*.16?Math.atan2(a,b):r;
  p.yaw+=Math.atan2(Math.sin(dir-p.yaw),Math.cos(dir-p.yaw))*(1-Math.exp(-dt*10));
 }
 p.root.visible=true;
 const dx=(p.pos.x-src.x)/k,dz=(p.pos.z-src.z)/k;
 p.root.position.set(dx*cos-dz*sin,(p.pos.y-src.y)/k,dx*sin+dz*cos);p.root.rotation.y=p.yaw-r;
 p.phase+=dt*clamp(dist*3.3/k,.80,1.85);
 if(u>=0)applyClip(p.clips.Shock,u);
 else if(p.run)applyClip(p.clips.Run,p.phase%p.clips.Run.duration);
 else applyClip(p.clips.Idle,t%p.clips.Idle.duration);
 // Only the follower swaps to its black silhouette; the game background stays untouched.
 p.xray.rotation.y=u>=0?Math.atan2(camera.position.x-p.pos.x,camera.position.z-p.pos.z)-p.yaw:0;
}
function makeElectric(s){
 const root=mount(s,s.av.root,new T.Group());root.name='StaticBurst';
 const count=7, segments=9, strips=2, geo=new T.BufferGeometry(),idx=[];
 const verts=new T.BufferAttribute(new Float32Array(count*(segments+1)*strips*6),3).setUsage(T.DynamicDrawUsage);
 const shades=new T.BufferAttribute(new Float32Array(verts.array.length),3);
 const palette=[0x2876ff,0x773bff,0xba78ff,0xffef77,0xffbc1b].map(c=>new T.Color(c).convertSRGBToLinear());
 for(let b=0;b<count*strips;b++)for(let j=0;j<=segments;j++){
  const i=(b*(segments+1)+j)*2;
  if(j<segments)idx.push(i,i+1,i+2,i+2,i+1,i+3);
  const q=j/segments*3.999,k=Math.floor(q),c=palette[k].clone().lerp(palette[k+1],q-k);
  if(b%2)c.multiplyScalar(.48);else c.lerp(new T.Color(1,.98,.9),.38);
  for(const v of [i,i+1])shades.setXYZ(v,c.r,c.g,c.b);
 }
 geo.setIndex(idx);geo.setAttribute('position',verts);geo.setAttribute('color',shades);
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
 const bolts=new T.Mesh(geo,mat);
 bolts.frustumCulled=false;bolts.renderOrder=9;root.add(bolts);
 const sparks=makeSparks(T,root);
 s.restore.push(()=>{sparks.dispose();mat.dispose();geo.dispose()});
 const hand=new V(),end=new V(),start=new V(),span=new V(),left=new V(),view=new V(),up=new V(0,1,0),point=new V();
 return function update(u){
  root.visible=u>=0&&u<1.38;
  if(!root.visible)return;
  const player=s.av.root;
  const owner=s.pet?.root;
  s.av.hands[1].getWorldPosition(hand);player.worldToLocal(hand);
  view.copy(camera.position);player.worldToLocal(view);view.normalize();
  const angle=Math.atan2(view.x,view.z),sx=Math.cos(angle),sz=-Math.sin(angle);
  sparks.update(u,angle,camera);
  const tick=Math.floor(u*19);
  const noise=(n)=>Math.sin(147.41*n+tick*1.3);
  let k=0;
  for(let b=0;b<count;b++){
   if(!b){
    start.copy(hand);
    if(owner)end.copy(owner.position).addScaledVector(up,.86);
    else end.copy(hand).add(new V(.38,.33,.02));
   }else{
    const a=b*2.399+tick*.098,near=owner&&b>3;
    start.set(0,.95,0);if(near)start.add(owner.position);
    start.x+=sx*Math.cos(a)*.44;start.z+=sz*Math.cos(a)*.44;start.y+=Math.sin(a)*.62;
    end.copy(start);end.x+=sx*Math.cos(a)*.31;end.z+=sz*Math.cos(a)*.31;end.y+=Math.sin(a)*.37;
   }
   span.subVectors(end,start);left.crossVectors(view,span).normalize();
   for(let g=0;g<strips;g++)for(let j=0;j<=segments;j++){
    const w=(g?.029:.009)*(j===0||j===segments?.26:1);
    point.copy(start).lerp(end,j/segments);
    if(j&&j!==segments)point.addScaledVector(left,(.027+.014*noise(j+b*33))*(j%2?1:-1));
    point.addScaledVector(left,-w);verts.setXYZ(k++,point.x,point.y,point.z);
    point.addScaledVector(left,2*w);verts.setXYZ(k++,point.x,point.y,point.z);
   }
  }
  verts.needsUpdate=true;mat.opacity=clamp(u*16,0,1)*clamp((1.38-u)*2,0,1);
 };
}

function asset(id){
 let ref=cache.get(id);
 if(!ref){
  const file=assets+id+'.bin'+(id==='old'?'?v=peony-a5eaf02a':id==='new'?'?v=goldwings3':'');
  ref={count:0,timer:0};
  ref.job=parse(file).catch(e=>{if(cache.get(id)===ref)cache.delete(id);throw e});
  cache.set(id,ref);
 }
 clearTimeout(ref.timer);ref.count++;
 return ref;
}
function release(id,ref){
 if(--ref.count>0||cache.get(id)!==ref)return;
 ref.timer=setTimeout(()=>{
  if(ref.count||cache.get(id)!==ref)return;
  cache.delete(id);
  ref.job.then(docs=>{
   const seen=new Set();
   for(const doc of docs)doc.root.traverse(q=>{
    if(!q.isMesh)return;
    seen.add(q.geometry);seen.add(q.material);
    for(const k in q.material)if(q.material[k]?.isTexture)seen.add(q.material[k]);
   });
   for(const o of seen)o.dispose();
  },()=>{});
 },phone?45000:90000);
 ref.timer?.unref?.();
}
function clearJump(s){
 if(!s.hop)return;
 if(s.av.t===s.sampleT&&Math.abs(s.av.hips.position.y-s.lastHeight)<1e-6)s.av.hips.position.y-=s.hop;
 s.hop=0;
}
function detach(av){
 const s=live.get(av);if(!s)return;
 live.delete(av);clearJump(s);
 for(const o of s.mounted){
  o.parent?.remove(o);o.traverse(q=>{if(q.isInstancedMesh)q.dispose?.()});
 }
 for(let i=s.restore.length-1;i>=0;i--)s.restore[i]();
 for(const [id,ref] of s.refs)release(id,ref);
}
function equip(av,{hat=null,dress=null,back=null}={}){
 const same=live.get(av);
 if(same&&same.hat===hat&&same.dress===dress&&same.back===back&&same.head===av.head&&same.cap===av.accHead)return same.done;
 detach(av);
 const hatFile=hatIDs.includes(hat)?'deer':hat;
 const keys=[...new Set([hatFile,dress,back].filter(k=>['new','old','deer'].includes(k)))];
 if(!keys.length||!av?.head||!av.arms||!av.torso)return Promise.resolve(false);
 const s={av,hat,dress,back,head:av.head,cap:av.accHead,mounted:[],restore:[],refs:new Map(),ready:false,shock:-Infinity,last:-Infinity,static:keys.includes('deer')};
 live.set(av,s);
 for(const id of keys)s.refs.set(id,asset(id));
 s.done=Promise.all(keys.map(id=>s.refs.get(id).job)).then(docs=>{
  if(live.get(av)!==s||s.head!==av.head)return false;
  const need=id=>docs[keys.indexOf(id)];
  if(dress){
   const [body,foot]=need(dress);
   dressOn(s,body);if(foot)trailOn(s,foot);
   if(dress==='old'||dress==='new')s.shimmer=costumeFX(s,body);
  }
  if(hat)hatOn(s,need(hatFile)[0]);
  if(back==='deer')petOn(s,need(back)[0]);
  else if(back)haloOn(s,need(back)[0]);
  s.ready=true;
  return true;
 }).catch(e=>{
  if(live.get(av)===s)detach(av);
  diag.errors++;console.warn('Fortune16 model unavailable',keys,e);return false;
 });
 return s.done;
}
const sensor=createTianhouStatic({
 isWearing(av){const s=live.get(av);return s?.ready&&s.static},
 playShock(av,hit){
  const s=live.get(av);
  if(!s?.ready)return;
  s.shock=hit.at*.001;diag.shocks++;
 }
});
function animate(s,t,context){
 const {av}=s,local=av===context.meAv,dist=local?0:camera.position.distanceToSquared(av.root.position);
 clearJump(s);
 if(!av.root.visible||!av.parts?.visible||!av.root.parent){
  if(s.pet){s.pet.root.visible=false;s.pet.first=true}
  if(s.trail)s.trail.holder.visible=false;
  if(s.shimmer)s.shimmer.host.visible=false;
  return;
 }
 const gap=dist>650?.18:dist>175?.093:phone&&!local?.047:0;
 if(t-s.last<gap)return;
 const dt=Math.max(.0001,Math.min(.8,Number.isFinite(s.last)?t-s.last:context.dt||1/60));s.last=t;
 const full=context.effects!==false&&(local||dist<(phone?210:560));
 const u=full&&t-s.shock>=0&&t-s.shock<1.92?(t-s.shock)/1.2:-1;
 if(s.expression&&(u>=0||!s.calm)){
  applyClip(s.expression,Math.max(0,u));s.calm=u<0;
 }
 if(s.halo)animateHalo(s,t,full);
 if(s.shimmer)s.shimmer(t,dt,full,local);
 if(s.trail)advanceTrail(s,t,dt,full);
 if(s.pet){
  if(local||dist<(phone?480:1100))updatePet(s,t,dt,u);
  else{s.pet.root.visible=false;s.pet.first=true}
 }
 if(u>=0){
  if(!s.electric)s.electric=makeElectric(s);
  s.electric(u);
  if(!(av.seat>=0)&&!av.hold&&u<.41){
   s.hop=.055*Math.sin(Math.PI*u/.41);s.sampleT=av.t;s.lastHeight=(av.hips.position.y+=s.hop);
  }
 }else if(s.electric)s.electric(-1);
}
function tick(context,now=performance.now()){
 if(!live.size)return;
 let detect=false;
 for(const s of live.values())if(s.static&&s.ready){detect=true;break}
 if(detect)sensor.tick(context,now);
 else sensor.reset();
 const t=now*.001;
 for(const s of live.values()){
  if(!s.ready)continue;
  try{animate(s,t,context)}
  catch(e){diag.errors++;console.warn('Fortune16 effect unavailable',e);detach(s.av)}
 }
}
return {equip,detach,tick,pose,diag};

}
})(typeof window==='undefined'?globalThis:window);
