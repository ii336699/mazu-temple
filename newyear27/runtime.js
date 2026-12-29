// Share model resources across players. Only download each model on demand.
window.NY27=(()=>{
 const models=new Map(),pending=new Map(),files=new Set(['noir','red','crown','lamp'])
 function clone(name){return models.get(name)?.clone(true)||null}
 function load(name){
   if(!files.has(name))return Promise.reject(new Error('Unknown gift'))
   const scene=clone(name)
   if(scene)return Promise.resolve(scene)
   if(!pending.has(name)){
     const task=new Promise((resolve,reject)=>{
       new T.GLTFLoader().load('/ny27/'+name+'.glb',gltf=>{
         try{
           if(!gltf?.scene)throw Error('No GLB scene for '+name)
           const model=gltf.scene
           model.traverse(o=>{
             o.userData.noMerge=o.userData.noBake=1
             if(!o.isMesh)return
             for(const m of Array.isArray(o.material)?o.material:[o.material]){
               m.userData.noSnow=1
               if(m.map)m.map.anisotropy=2
             }
           })
           models.set(name,model);resolve(model)
         }catch(e){reject(e)}
       },undefined,reject)
     }).finally(()=>pending.delete(name))
     pending.set(name,task)
   }
   return pending.get(name).then(()=>clone(name))
 }
// 2027 雲端天后宮 • Independent effect components for Three.js. Distance units match the GLBs.
const TAU=Math.PI*2,{sin,cos,pow,abs,max,min}=Math,frac=x=>x-Math.floor(x),rnd=x=>frac(sin((x+.71)*723.53)*381.34);
const honey=[1,.68,.24],white=[1,.94,.78],silver=[.78,.92,1],rose=[1,.3,.36],aqua=[.16,.99,.97];
function sparkBatch(T,parent,capacity){
 const plane=new T.PlaneGeometry(2,2),g=new T.InstancedBufferGeometry();
 g.setIndex(plane.index);g.setAttribute('position',plane.attributes.position);
 function field(name,w){let a=new T.InstancedBufferAttribute(new Float32Array(w*capacity),w).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a}
 const start=field('src',3),stop=field('tip',3),col=field('tint',4),sz=field('spec',2);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
 vertexShader:`
 attribute vec3 src,tip;attribute vec4 tint; attribute vec2 spec;
 varying vec4 vTint;varying vec2 vQ;varying float vShape;
 void main(){
 vec4 a=modelViewMatrix*vec4(src,1.),b=modelViewMatrix*vec4(tip,1.);
 vec2 diff=b.xy-a.xy;float len=length(diff);
 vec2 ex=len<0.00001?vec2(1.,0.):diff/len;
 float r=spec.x*length(modelViewMatrix[0].xyz);
 vec4 loc=(a+b)*.5;
 loc.xy+=(len*.5+r)*position.x*ex+position.y*r*vec2(-ex.y,ex.x);
 gl_Position=projectionMatrix*loc;
 vQ=position.xy;vTint=tint;vShape=spec.y;
 }`,
 fragmentShader:`
 varying vec4 vTint;varying vec2 vQ;varying float vShape;
 void main(){
 float d2=dot(vQ,vQ), d=sqrt(d2);
 float core=1.-smoothstep(0.08,.22,d);
 float a=exp(-4.7*d2)*.35+core;
 if(vShape>1.5){a=exp(-4.8*d2)*.98;}
 else if(vShape>.5){float h=abs(vQ.x*vQ.y);a+=max(0.,1.-d)*(1.-smoothstep(0.,.028,h))*1.25;}
 else if(vShape<-.5){a=(.35*exp(-4.*vQ.y*vQ.y)+.94*exp(-23.*vQ.y*vQ.y))*(.4+.6*vQ.x+.2)*(1.-smoothstep(.78,1.,abs(vQ.x)));}
 gl_FragColor=vec4(vTint.rgb,min(1.,vTint.w*a));
 #include <encodings_fragment>
 }`});
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.name="NewYear_Sparks";mesh.renderOrder=7;parent.add(mesh);
 let n=0;function add(x,y,z,r,c,k,mode=0,tx=x,ty=y,tz=z){
 if(n>=capacity||k<.004)return;start.setXYZ(n,x,y,z);stop.setXYZ(n,tx,ty,tz);sz.setXY(n,r,mode);col.setXYZW(n,c[0],c[1],c[2],k);n++;
 }
 function finish(){g.instanceCount=n;mesh.visible=n>0;for(const a of [start,stop,col,sz]){a.needsUpdate=true}n=0}
 function dispose(){mesh.parent?.remove(mesh);mat.dispose();g.dispose()}
 return {add,finish,dispose}
}
function createCrownFX(T,crown){
 const {add,finish,dispose}=sparkBatch(T,crown,240);
 function update(t,enabled=true){
 if(enabled)for(let s of [-1,1]){
 const start=s<0?0:.83,cycle=(t+start)/1.72,u=frac(cycle)*1.72,n=Math.floor(cycle)+12*(s+1);
 const B=.356+.042*rnd(n+54),Y=.485+.04*rnd(n),Z=.064+.04*cos(n*2),theme=(s<0)===(n%2===0)?rose:aqua;
 let x0=.268*s,y0=.385,z0=.032;
 add(x0,y0,z0,.037,honey,.51+.17*sin(7*t),1);
 if(u<.23){let a=u/.23,h=1-(1-a)**2;let x=x0+(s*B-x0)*h,y=y0+(Y-y0)*h,z=z0+(Z-z0)*h;
 add(x,y,z,.037,white,.99,1);
 add(x-(B*s-x0)*.35,y-(Y-y0)*.35,z,.008,honey,.85,-1,x,y,z);
 continue}
 let age=u-.23;
 if(age<.99){
 let v=age/.99;
 add(s*B,Y,Z,.113,honey,.64*Math.exp(-9*v),2);add(s*B,Y,Z,.074,white,1-3*v,1)
 for(let j=0;j<16;j++){
 let seed=n*37+j, a=j*TAU/16+.33*n+.11*rnd(seed);
 let r=(.116+.06*rnd(seed+4))*(j%2?.68:1)*1.16;
 let vx=cos(a)*r,vy=sin(a)*r,vz=.087*sin(a*3+4*n),life=.64+.36*rnd(seed+71);
 let k=min(1,max(0,(life-v)*3.55))*(.88+.12*sin(v*35+seed));
 let c=[theme,white,honey,theme,honey,white][j%6],f=1-Math.exp(-3.4*v),g=1-Math.exp(-3.4*max(0,v-.215)),x=s*B+vx*f,y=Y+vy*f-.116*v*v,z=Z+vz*f;
 add(s*B+vx*g,Y+vy*g-.116*max(0,v-.215)**2,Z+vz*g,.0055,c,.95*k,-1,x,y,z)
 add(x,y,z,j%3===0?.025:.013,c,k,j%3===0?1:0);
 if(j%2==0)add(x,y,z,.033,c,.31*k,2)
 if(v>.18)add(s*B+vx*g*.89,Y+vy*g*.89-.12*v*v,Z+vz*g,.008,white,k*.98)
 }
 }
 }
 finish()
 }
 return {update,dispose}
}
function createLampFX(T,lamp){
 const {add,finish,dispose:clear}=sparkBatch(T,lamp,420);
 const light=new T.PointLight(0xffb75d,.23,1.85,1.6);light.name='Tianhou_WarmLight';light.position.set(0,.49,.085);lamp.add(light);
 const glow=[];lamp.traverse(o=>{if(o.isMesh&&o.material?.name.startsWith('Glow_')){
 let old=o.material;o.material=old.clone();glow.push([o,old,o.material.emissiveIntensity])}});
 let current;
 function update(t,on=true,fx=true){
 let pulse=on?1:0;light.intensity=.23*pulse;light.visible=on;
 if(current!==pulse){for(let [o,,k]of glow)o.material.emissiveIntensity=k*pulse*1.21;current=pulse}
 if(on){
 add(0,.757,.05,.178,honey,.31*pulse,2); add(0,.761,-.05,.16,honey,.34*pulse,2);
 add(0,.444,.026,.21,honey,.3*pulse,2);add(0,.38,.043,.12,white,.42*pulse,2);
 }
 if(on&&fx){
 for(let j=0;j<70;j++){
 let cycle=t*(.65+.41*rnd(j+5))+rnd(j*7),u=frac(cycle),i=j*391+Math.floor(cycle);
 let a=j*2.39996+.6*rnd(i+18),rx=sin(a),rz=cos(a);
 let h=.21+.35*rnd(i+6),r=.155+.264*rnd(i+11);
 let rad=r*u,x=rad*rx,z=rad*rz,y=.349+4*h*u*(1-u),p=max(0,u-.048);
 let k=min(1,9*u,4*(1-u))*(.76+.24*cos(t*18+j));let c=[honey,white,silver,honey,white,honey][j%6];
 add(r*p*rx,.349+4*h*p*(1-p),r*p*rz,.0058,c,.94*k,-1,x,y,z);
 add(x,y,z,j%5===0?.029:.013,c,k,j%5===0?1:0);
 if(j%4===0)add(x,y,z,.048,c,k*.27,2)
 if(j%2===0&&u>.29)add(x*.91,y-.067*u,z*.91,.009,white,k*.9);
 }
 for(let j=0;j<13;j++){let a=2.39996*j,u=frac(t*.47+rnd(4*j)),r=.12+.2*rnd(j+8);add(r*sin(a),.38+.48*u,r*cos(a),.032,white,pow(sin(Math.PI*u),4)*.84,1)}
 }
 finish()
 }
 function dispose(){clear();light.parent?.remove(light);light.dispose?.();for(let [o,m] of glow){o.material.dispose();o.material=m}}
 return {light,update,dispose}
}
 return Object.freeze({load,clone,createCrownFX,createLampFX})
})();
