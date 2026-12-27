'use strict'
;(()=>{
 const $=selector=>document.querySelector(selector)
 const fields=[
  ['size','整體大小','%',70,130,.5,100,94],
  ['pitch','傾斜角度','後仰 − ／ 前傾 ＋  °',-30,30,.5,0,-5],
  ['z','前後位置','後 − ／ 前 ＋',-.15,.15,.001,0,0],
  ['y','上下位置','下 − ／ 上 ＋',-.12,.12,.001,0,-.012],
  ['x','左右位置','左 − ／ 右 ＋',-.1,.1,.001,0,0],
  ['width','寬度','左右 %',70,130,.5,100,100],
  ['height','高度','上下 %',70,130,.5,100,100],
  ['depth','長度','前後深度 %',70,130,.5,100,100]
 ]
 const fromCol=i=>Object.fromEntries(fields.map(f=>[f[0],f[i]]))
 const base=fromCol(6),suggested=fromCol(7),prefix='tianhou.head-v2.fit.1'
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
 function numeric(f,v) {
  if(!Number.isFinite(v))return f[6]
  return +clamp(Math.round(v/f[5])*f[5],f[3],f[4]).toFixed(3)
 }
 let pose={...suggested},isBase=false
 try{
  const cached=JSON.parse(localStorage.getItem(prefix))
  if(cached&&fields.every(f=>Number.isFinite(cached[f[0]]))){
    for(let f of fields)pose[f[0]]=numeric(f,cached[f[0]])
    $('#save').textContent='已載入上次調整'
  }
 }catch{}
 let paint=()=>{},controls=[],noteTimer
 function notice(s){
  $('#hint').textContent=s
  clearTimeout(noteTimer)
  noteTimer=setTimeout(()=>$('#hint').textContent='調好後複製數值，貼回對話即可。',4000)
 }
 function changed(){
  try{localStorage.setItem(prefix,JSON.stringify(pose));$('#save').textContent='已儲存在這台裝置'}catch{$('#save').textContent='僅保留這次調整'}
  controls.forEach(draw=>draw())
  paint()
 }
 for(const f of fields){
  const [k,title,units,min,max,step,mark]=f, row=document.createElement('div')
  row.className='field'
  row.innerHTML='<div class="label"><label for="s-'+k+'">'+title+'<small>'+units+'</small></label><div class="value"><button aria-label="減少'+title+'">−</button><input type="number" inputmode="decimal" aria-label="'+title+'數值"><button aria-label="增加'+title+'">＋</button></div></div><div class="rail"><input type="range" id="s-'+k+'"></div>'
  $('#fields').appendChild(row)
  const [number,slider]=row.querySelectorAll('input'),[minus,plus]=row.querySelectorAll('button')
  for(let input of [number,slider])Object.assign(input,{min,max,step})
  const pos=v=>100*(v-min)/(max-min)
  const toFixed=v=>Number(v).toFixed(step<.01?3:1)
  function set(v){pose[k]=numeric(f,v);changed()}
  function refresh(){
   const v=pose[k]
   slider.value=v
   if(document.activeElement!==number)number.value=toFixed(v)
   slider.parentNode.style.setProperty('--mark',pos(mark)+'%')
   slider.style.setProperty('--start',pos(Math.min(mark,v))+'%')
   slider.style.setProperty('--end',pos(Math.max(mark,v))+'%')
   slider.setAttribute('aria-valuetext',toFixed(v)+(units.includes('%')?'%':k==='pitch'?'°':''))
  }
  controls.push(refresh);refresh()
  minus.onclick=()=>set(pose[k]-step)
  plus.onclick=()=>set(pose[k]+step)
  slider.oninput=()=>set(slider.valueAsNumber)
  number.oninput=()=>{let v=number.valueAsNumber;if(v>=min&&v<=max)set(v)}
  number.onfocus=()=>number.select()
  number.onblur=()=>{if(Number.isFinite(number.valueAsNumber))set(number.valueAsNumber);number.value=toFixed(pose[k])}
  number.onkeydown=e=>{if(e.key==='Enter')number.blur()}
 }
 $('#suggest').onclick=()=>{pose={...suggested};changed();notice('已套用建議值，可繼續微調。')}
 $('#reset').onclick=()=>{pose={...base};changed();notice('已還原新頭型的原始尺寸與角度。')}
 const compare=$('#compare')
 function original(value){
  if(isBase===value)return
  isBase=value;compare.setAttribute('aria-pressed',String(value));paint()
 }
 compare.onpointerdown=e=>{compare.setPointerCapture(e.pointerId);original(true)}
 compare.onpointerup=compare.onpointercancel=compare.onlostpointercapture=()=>original(false)
 compare.oncontextmenu=e=>e.preventDefault()
 compare.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();original(true)}}
 compare.onkeyup=compare.onblur=()=>original(false)
 window.addEventListener('blur',()=>original(false))
 function settings(){
  return {model:'Tianhou-Head-V2',relativeTo:'head-v2.glb',scope:'head+hair+accessories',
   size:pose.size/100,widthX:pose.width/100,heightY:pose.height/100,depthZ:pose.depth/100,
   offsetX:pose.x,offsetY:pose.y,offsetZ:pose.z,pitchXDeg:pose.pitch}
 }
 $('#copy').onclick=async()=>{
  const s='雲端天后宮 新臉型定位\n'+JSON.stringify(settings(),(_,x)=>typeof x==='number'?+x.toFixed(4):x)
  try{
   await navigator.clipboard.writeText(s)
   const label=$('#copy')
   if(!label.dataset.normal)label.dataset.normal=label.innerHTML
   label.textContent='已複製定位數值'
   notice('貼回對話即可，髮型與視角不會影響數值。')
   setTimeout(()=>label.innerHTML=label.dataset.normal,2500)
  }catch{
   $('#code').value=s
   $('#fallback').showModal()
   $('#code').focus();$('#code').select();$('#code').setSelectionRange(0,s.length)
  }
 }
 // The three files use tightly packed, uncompressed glTF attributes and identity nodes.
 async function load(path) {
  const r=await fetch(path)
  if(!r.ok)throw Error(path+' '+r.status)
  const b=await r.arrayBuffer(), v=new DataView(b)
  if(v.getUint32(0,true)!==0x46546c67)throw Error('無法讀取 '+path)
  const n=v.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),start=n+28
  function attr(a){
    const ac=doc.accessors[a],view=doc.bufferViews[ac.bufferView],type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[ac.componentType],size={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[ac.type]
    return new THREE.BufferAttribute(new type(b,start+(view.byteOffset||0)+(ac.byteOffset||0),ac.count*size),size,!!ac.normalized)
  }
  const result={}
  for(const node of doc.nodes){
   if(node.mesh===undefined)continue
   const p=doc.meshes[node.mesh].primitives[0],g=new THREE.BufferGeometry()
   for(let [k,i] of Object.entries(p.attributes)){
    const name={POSITION:'position',NORMAL:'normal',COLOR_0:'color',TEXCOORD_0:'uv'}[k]
    if(!name)continue
    const a=attr(i)
    if(name==='color'&&a.itemSize===4){
     const f=new Float32Array(a.count*3)
     for(let j=0;j<a.count;j++)for(let c=0;c<3;c++)f[3*j+c]=a.array[4*j+c]/255
     g.setAttribute(name,new THREE.BufferAttribute(f,3))
    }else g.setAttribute(name,a)
   }
   g.setIndex(attr(p.indices));result[node.name]=g
  }
  if(doc.images){
   const im=doc.images[0],view=doc.bufferViews[im.bufferView],o=start+(view.byteOffset||0)
   const uri=URL.createObjectURL(new Blob([b.slice(o,o+view.byteLength)],{type:im.mimeType}))
   try{result.map=await texture(uri,false)}finally{URL.revokeObjectURL(uri)}
  }
  return result
 }
 async function texture(uri,flip){
  const t=await new THREE.TextureLoader().loadAsync(uri)
  t.flipY=flip;t.encoding=THREE.sRGBEncoding;t.anisotropy=4
  return t
 }
 async function start(){
  const T=window.THREE,el=$('#viewer')
  const R=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  R.outputEncoding=T.sRGBEncoding;R.setPixelRatio(Math.min(devicePixelRatio||1,2))
  el.appendChild(R.domElement)
  const scene=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.02,14)
  const form=new T.Group(),pivot=new T.Group()
  scene.add(form);form.add(pivot)
  const [body,head,face]=await Promise.all([load('tang.glb'),load('head-v2.glb'),texture('face.png',true)])
  const standard=props=>new T.MeshStandardMaterial({metalness:0,roughness:.76,...props})
  form.add(new T.Mesh(body.tang,standard({vertexColors:true,side:T.DoubleSide})))
  pivot.add(new T.Mesh(head.hi,standard({map:face,vertexColors:true,roughness:.6})))
  const shade=new T.PlaneGeometry(.92,.57)
  const mesh=new T.Mesh(shade,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.11,.23,.18,.22*exp(-dot(p,p)*20.));}'}))
  mesh.rotation.x=-Math.PI/2;mesh.position.y=-.033;scene.add(mesh)
  scene.add(new T.HemisphereLight(0xfffbf6,0xf3e6f0,.91))
  const key=new T.DirectionalLight(0xfff8ee,.67);key.position.set(-3,4,4);scene.add(key)
  const rim=new T.DirectionalLight(0xfff9ec,.42);rim.position.set(3,4,-4);scene.add(rim)
  const level=yaw=>yaw===45?4:0
  let yaw=45,tilt=level(yaw),zoom=1,dirty=false
  function update(){
   dirty=false
   const s=isBase?base:pose,m=s.size/100
   pivot.position.set(s.x,.96+s.y,s.z)
   pivot.rotation.x=T.MathUtils.degToRad(s.pitch)
   pivot.scale.set(m*s.width/100,m*s.height/100,m*s.depth/100)
   form.rotation.y=T.MathUtils.degToRad(yaw)
   let w=el.clientWidth,h=el.clientHeight,aspect=w/h
   if(w<1||h<1)return
   const small=w<=560||h<530,top=small?47:64,bottom=small?52:98
   const height=Math.max(1.52*h/Math.max(100,h-top-bottom),1.1/aspect)/zoom
   const cy=.657+.272*clamp((zoom-1)/.88,0,1)
   const shift=(top-bottom)*height/(2*h)
   const a=T.MathUtils.degToRad(tilt)
   cam.left=-height*aspect/2;cam.right=-cam.left;cam.top=height/2+shift;cam.bottom=-height/2+shift;cam.updateProjectionMatrix()
   cam.position.set(0,cy+4*Math.sin(a),4*Math.cos(a));cam.lookAt(0,cy,0)
   R.render(scene,cam)
   for(const item of document.querySelectorAll('[data-yaw]'))item.setAttribute('aria-pressed',String((yaw-(+item.dataset.yaw))%360===0&&tilt===level(+item.dataset.yaw)))
   $('#closeup').setAttribute('aria-pressed',String(zoom>=1.42));$('#closeup').textContent=zoom>=1.42?'全身':'近看'
  }
  paint=()=>{if(!dirty){dirty=true;requestAnimationFrame(update)}}
  function size(){R.setSize(Math.max(2,el.clientWidth),Math.max(2,el.clientHeight),false);paint()}
  new ResizeObserver(size).observe(el);size()
  const status=$('#status')
  status.hidden=true
  const hair=new T.Group();hair.scale.set(1,1.0515,1.087);hair.position.z=.002;pivot.add(hair)
  let batch,hairMat
  async function dress(){
   hair.clear();paint()
   if(+$('#hair').value<0)return
   try{
    batch??=load('../hair3-tianhou6.glb')
    const pieces=await batch
    const k=+$('#hair').value
    if(k<0)return
    hairMat??=standard({map:pieces.map,side:T.DoubleSide,roughness:.8})
    hair.clear();hair.add(new T.Mesh(pieces['h'+k],hairMat));paint()
   }catch(e){batch=null;$('#hair').value='-1';notice('頭髮載入失敗，請重新選擇髮型。');console.error(e)}
  }
  $('#hair').onchange=dress;dress()
  for(let item of document.querySelectorAll('[data-yaw]'))item.onclick=()=>{yaw=+item.dataset.yaw;tilt=level(yaw);paint()}
  $('#closeup').onclick=()=>{zoom=zoom>=1.42?1:1.78;paint()}
  const pointers=new Map()
  function gap(){
   const [a,b]=pointers.values()
   return a&&b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):1
  }
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})}
  el.onpointermove=e=>{
   const p=pointers.get(e.pointerId);if(!p)return
   const prev=gap(),dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY
   if(pointers.size>1)zoom=clamp(zoom*gap()/prev,.72,2.8)
   else{yaw+=dx*.52;tilt=clamp(tilt+dy*.29,-28,68)}
   paint()
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>pointers.delete(e.pointerId)
  el.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0014),.72,2.8);paint()},{passive:false})
  el.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();yaw+=e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0;tilt=clamp(tilt+(e.key==='ArrowDown'?5:e.key==='ArrowUp'?-5:0),-28,68);paint()}
 }
 start().catch(e=>{console.error(e);$('#status').hidden=false;$('#status').textContent='無法載入 3D 角色，請重新整理或使用支援 WebGL 的瀏覽器。'})
})()
