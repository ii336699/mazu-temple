// V24 temple interior geometry from the recovered site (main hall: 4.html; side halls: 5.html).
// Uses original world coordinates so doors, models, and circulation stay in place.
async function restoreV24Interiors(T,world){
const scene=new T.Group(),V=(...v)=>new T.Vector3(...v),emit7={value:0};
scene.name='V24 temple interiors';
const mural=await new T.TextureLoader().loadAsync('town/v24/mural.jpg');mural.encoding=T.sRGBEncoding;
const assets=[],regions=[],fixtureM9=[new T.MeshStandardMaterial({color:0xdd3616,emissive:0xff480c,emissiveIntensity:.17}),new T.MeshStandardMaterial({color:0xffe49b,emissive:0xffad47,emissiveIntensity:.28})];
const fixtureShape9=[new T.SphereGeometry(1,16,10),new T.CylinderGeometry(1,1,1,16),new T.BoxGeometry(1,1,1)];
function lit9(x,y,z,w,h,d,form){const o=new T.Mesh(fixtureShape9[form],fixtureM9[form?1:0]);o.scale.set(w,h,d);o.position.set(x,y,z);scene.add(o)}
function wash9(){}
function model(name,fn){
 const loader=new T.GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 assets.push(fetch('town/v24/'+name+'.glb').then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.arrayBuffer()}).then(bytes=>new Promise((ok,no)=>loader.parse(bytes,'',o=>{fn(o.scene);ok()},no))));
}
let rot=0,ox=0,oz=0,seed=2817,rand=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI
const cream=0xffebbf,milk=0xfff5db,wood=0x904729,dark=0x59353a,navy=0x1b4055,gold=0xf3ad3c,leaf=0x559741,red=0xdc4731,gl=0x325063,base=new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),group=[]
// Geometry shared with the exterior must outlive the room detail cutoff.
const shell30=new T.Group(),wallParts=[];
shell30.name='天后宮・連續外牆';
let enclosing=false;
function piece(g,c,x,y,z,a=0,b=0,d=0){
 g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z);if(rot)g.rotateY(rot);g.translate(ox,0,oz)
 // Keep the central coffer high. Fold the outer ceiling and upper walls
 // together below both slopes of the low roof. Door heads stop at 6.848.
 if(y>3.9&&z> -16&&z<16){
  const pos=g.attributes.position;
  for(let j=0;j<pos.count;j++){
   const X=Math.abs(pos.getX(j)),Y=pos.getY(j),Z=pos.getZ(j);
   if(Y<=6.85||X>12.5||Z< -15.5||Z>15.5)continue;
   const wing=Math.min(1,Math.max(0,(X-5.1)/1.55));
   const cap=Math.min(9.95,7.26+.25*Math.max(0,6.45-Math.abs(Z-8.13)),7.26+.52*Math.max(0,1.6-Z)+Math.max(0,Z-1.6));
   const limit=Math.min(10-wing*(10-cap),9.98-.33*Math.max(0,Z-14.48));
   pos.setY(j,Y-(Y-6.85)*(10-limit)/3.15);
  }
 }
 let n=g.attributes.position.count,col=new Float32Array(n*3),C=new T.Color(c).convertSRGBToLinear();for(let i=0;i<n;i++)C.toArray(col,i*3)
 g.setAttribute('color',new T.BufferAttribute(col,3));
 if(enclosing){wallParts.push(g);return}
 group.push(g);if(group.length>=220)flush()
}
function flush(batch=group,parent=scene){
 if(!batch.length)return;
 let N=0,I=0;for(let g of batch){N+=g.attributes.position.count;I+=g.index?g.index.count:g.attributes.position.count}
 let geo=new T.BufferGeometry(),idx=new Uint32Array(I)
 for(let k of ['position','normal','color']){
 let ar=new Float32Array(N*3),n=0;for(let g of batch){ar.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}geo.setAttribute(k,new T.BufferAttribute(ar,3))}
 let n=0,i=0;for(let g of batch){for(let j=0;j<(g.index?g.index.count:g.attributes.position.count);j++)idx[i++]=n+(g.index?g.index.array[j]:j);n+=g.attributes.position.count;g.dispose()}
 geo.setIndex(new T.BufferAttribute(idx,1));let m=new T.Mesh(geo,base);parent.add(m);m.castShadow=m.receiveShadow=true;batch.length=0
}
const B=(c,x,y,z,w,h,l,f=0,...ang)=>piece(f?new T.RoundedBoxGeometry(w,h,l,1,f):new T.BoxGeometry(w,h,l,y+h/2>6.85?Math.ceil(w/.6):1,1,y+h/2>6.85?Math.ceil(l/.6):1),c,x,y,z,...ang),
 S=(c,x,y,z,w,h,l,a=0,q=9)=>piece(new T.SphereGeometry(1,q,q<8?4:6).scale(w,h,l),c,x,y,z,0,0,a),
 D=(c,x,y,z,t,u,h,a=0,b=0)=>piece(new T.CylinderGeometry(t,u,h,12),c,x,y,z,a,0,b)
const labels20=document.createElement('canvas');labels20.width=1024;labels20.height=1024
const glyph20=new T.CanvasTexture(labels20);glyph20.encoding=T.sRGBEncoding;glyph20.anisotropy=4
const ink20=new T.MeshBasicMaterial({map:glyph20,transparent:true})
let long20=0,short20=0
function mark(txt,c,x,y,z,w,h){
 const sm=['求籤','解籤處','服務處'].includes(txt),k=sm?short20++:long20++
 const col=sm?768:k%2*384,row=(sm?k:k>>1)*85,W=sm?192:384,H=84,ctx=labels20.getContext('2d')
 ctx.save();ctx.translate(col+3,row+3);ctx.scale((W-6)/512,(H-6)/128)
 ctx.font='bold 105px "Noto Serif CJK TC","Songti TC",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c
 ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle=c;Array.from(txt).forEach((s,i)=>{ctx.strokeText(s,512*(i+.5)/txt.length,61,500/txt.length);ctx.fillText(s,512*(i+.5)/txt.length,61,500/txt.length)})
 ctx.restore();glyph20.needsUpdate=true
 const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,(col+1+uv.getX(i)*(W-2))/1024,1-(row+1+(1-uv.getY(i))*(H-2))/1024)
 const m=new T.Mesh(g,ink20);m.position.set(x,y,z).applyAxisAngle(V(0,1,0),rot).add(V(ox,0,oz));m.rotation.y=rot;scene.add(m)
}
function bar(c,x,y,z,X,Y,Z,t,u=t){
 let v=V(X-x,Y-y,Z-z),g=new T.CylinderGeometry(u,t,v.length(),7)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize())));piece(g,c,(x+X)/2,(y+Y)/2,(z+Z)/2)
}
function ribbon(c,pts){
 let g=new T.BufferGeometry(),ar=[],idx=[]
 for(let pair of pts){let n=ar.length/3;ar.push(...pair[0],...pair[1]);if(n)idx.push(n-2,n-1,n,n,n-1,n+1)}
 if((ar[5]-ar[2])*(ar[6]-ar[0])-(ar[3]-ar[0])*(ar[8]-ar[2])<0)idx.reverse()
 g.setAttribute('position',new T.Float32BufferAttribute(ar,3));g.setIndex(idx);g.computeVertexNormals();piece(g,c,0,0,0)
}
function place(m,x,y,z,angle,height,fn){
 m.traverse(q=>{if(q.isLight)q.visible=false;if(q.isMesh){q.castShadow=q.receiveShadow=true}})
 if(height){let b=new T.Box3().setFromObject(m),v=b.getCenter(V()),s=height/(b.max.y-b.min.y);m.position.sub(V(v.x,b.min.y,v.z));let holder=new T.Group;holder.add(m);holder.scale.setScalar(s);m=holder}
 m.position.set(x,y,z);m.rotation.y=angle;m.userData.accept=fn;regions.push(m);scene.add(m)
}
const SEATS=[],INN={F2:5.96,suites:[{i:1,ox:0,s0:-33.75}]}
for(let i=0;i<49;i++)SEATS.push({x:-6+i%7*2,y:-7.6+Math.floor(i/7)*1.8})
for(let i=0;i<50;i++)SEATS.push({x:-54+(2-Math.floor(i/10))*1.75,y:-27.6+(i%10-4.5)*1.22})
function wallBlock(...args){
 enclosing=true;B(...args);enclosing=false;
}
const cinn=0x942b20,ink=0x492327,och=0xd18b34,pl=0x76191a
// Keep the last V24 courses, tile colours, random sequence and finished elevations.
 // All rooms share one surface batch. Full faces abut, with no open gaps or
 // overlapping boxes. The joint and the honed edge live on the face itself.
const stoneFloor={p:[],uv:[],rgb:[],indices:[]};
function pavement(x,z,w,l,y,cols,rows,tint){
 const {p,uv,rgb,indices}=stoneFloor,c=new T.Color();
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const k=p.length/3,a=x+i*w/cols,b=x+(i+1)*w/cols,e=z+j*l/rows,f=z+(j+1)*l/rows;
  p.push(a,y,e,a,y,f,b,y,e,b,y,f);uv.push(i,j,i,j+1,i+1,j,i+1,j+1);
  indices.push(k,k+1,k+2,k+1,k+3,k+2);
  c.setHex(tint(i,j)).convertSRGBToLinear();
  for(let h=0;h<4;h++)rgb.push(c.r,c.g,c.b);
 }
}
function finishPavement(){
 const {p,uv,rgb,indices}=stoneFloor,g=new T.BufferGeometry();
 for(const [name,list,n] of [['position',p,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(list,n));
 g.setIndex(indices);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.55});
 // R8 uses the current view of the shrine, only in the room being visited.
 // Bind it on the actual floor so the reflection cannot separate from the grout.
 const glass={plane8:{value:0},env8:{value:null},proj8:{value:new T.Matrix4()},bounds8:{value:new T.Vector4()},strength8:{value:0}};
 m.userData.floor8=glass;
 m.onBeforeCompile=h=>{
  Object.assign(h.uniforms,glass);
  h.vertexShader='varying vec4 tile25;\n'+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   tile25=vec4(uv,position.xz);`);
  h.fragmentShader='varying vec4 tile25;\n'+stoneCourse25+`
   uniform mat4 proj8;
   uniform sampler2D env8;
   uniform vec4 bounds8;
   uniform float strength8,plane8;
float grit(vec2 v){vec3 h=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}

float glints(vec2 p){
 vec2 edge=.5-abs(fract(p)-.5);
 float d=min(edge.x,edge.y),aa=clamp(.52*max(fwidth(p.x),fwidth(p.y)),.001,.06);
 float face=smoothstep(.008,.016+aa,d);
 float noise=mix(.5,grit(floor(p*36.)),1.-smoothstep(.009,.029,aa));
 float grain=mix(.5,grit(floor(p*73.)),1.-smoothstep(.004,.013,aa));
 return face*(.54+.31*grit(floor(p))+.41*noise+.42*grain*grain);
}
`+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 edge25=joints25(tile25.xy,fwidth(tile25.xy),.007);
   float grain25=stoneGrain25(tile25.zw,max(length(dFdx(tile25.zw)),length(dFdy(tile25.zw))));
   vec3 slate25=diffuseColor.rgb*(1.32+grain25*2.8);
   diffuseColor.rgb=mix(vec3(.0041,.0047,.0062),slate25,edge25.x);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(.94,.50+grain25,edge25.x);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+mat3(viewMatrix)*vec3(-edge25.y,0.,-edge25.z)*.23);
  `).replace('#include <encodings_fragment>',`#include <encodings_fragment>
   vec2 pos8=tile25.zw;
   float glint8=glints(tile25.xy);
   vec2 margin8=min(pos8-bounds8.xy,bounds8.zw-pos8);
   float mask8=smoothstep(0.,.12,min(margin8.x,margin8.y))*strength8*edge25.x;
   if(mask8>.001){
    vec3 world8=vec3(pos8.x,plane8,pos8.y);
    vec4 clip8=proj8*vec4(world8,1.);
    vec2 u=.5+.5*clip8.xy/max(.0001,clip8.w);
    vec2 b=vec2(.0017,.0035);
    vec3 c=texture2D(env8,u).rgb*.36;
    for(int i=0;i<4;i++){vec2 d=vec2(i<2?1.:-1.,mod(float(i),2.)*2.-1.);c+=.16*texture2D(env8,u+b*d).rgb;}
    float a8=.18+.056*pow(1.-abs(normalize(cameraPosition-world8).y),2.);
    vec3 tone=pow(max(vec3(0.),c),vec3(.455));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,tone,clamp(mask8*glint8*a8,0.,.42));
   }
  `);
 };
 const floor=new T.Mesh(g,m);floor.receiveShadow=true;floor.name='殿內青石磚';scene.add(floor);
}
const slate25=[0x22252b,0x24262c,0x222328,0x202228];
pavement(-11.76,-14.9,23.52,29.8,.018,16,20,()=>slate25[Math.floor(rand()*4)]);
for(let s of [-1,1]){
for(let a of [7.16,7.49])B(ink,a*s,.02,0,.065,.006,29)
B(och,7.32*s,.02,0,.15,.005,29)
for(let z=-14;z<=14;z+=.5)B(ink,7.32*s,.025,z,.105,.006,.105,0,0,.785)
wallBlock(pl,s*12,6.88,0,.29,6,29.9)
for(let [a,b] of [[-15,-11.2],[-7.8,-6.5],[-2.5,-1.2],[2.2,8.8],[12.2,15]])wallBlock(pl,s*12,2.52,(a+b)/2,.24,2.72,b-a)
for(let y of [4.1,4.96,7.99,8.37]){B(cinn,s*11.43,y,0,.44,.29,30);B(och,s*11.18,y,0,.06,.048,30)}
for(let z=-14.5;z<15;z+=.5){B(wood,s*11.42,4.56,z,.18,.73,.067);B(och,s*11.3,4.56,z,.16,.09,.136)}
for(let z of [-12.5,-7.5,-2.5,2.5,7.5,12.5]){
 B(cinn,s*11.37,6.5,z,.39,4.81,.36)
 for(let j=0;j<4;j++){
 let y=6.97+j*.42,x=s*(11.16-.36*j)
 B(ink,x,y,z,1.16,.25,.52,.055);B(och,x-s*.04,y+.14,z,1.26,.052,.56);B(cinn,x-s*.38,y+.26,z,.38,.24,.44,.04)
 B(cinn,x,y+.06,z,.41,.24,.81+j*.48,.035)}
}
for(let z of [-9.5,.5,10.5])for(let i=-3;i<=3;i++){
 B(cinn,s*11.95,2.5,z+i*.474,.13,2.7,.093);for(let y of [1.77,3.22])B(och,s*11.61,y,z+i*.474,.18,.092,.132)}
for(let z of [-10.9,3,8,13]){let x=(z<0?6.05:9.4)*s
for(let [y,t,u,h,c] of [[.18,.52,.55,.32,ink],[.39,.41,.52,.17,och],[4.73,.335,.345,8.58,cinn],[.69,.39,.39,.13,och],[6.9,.41,.41,.14,och],[7.15,.45,.43,.31,ink]])D(c,x,y,z,t,u,h)
for(let j=0;j<4;j++){B(cinn,x,7.46+j*.35,z,1.2+j*.8,.31,.72,.06);B(och,x,7.58+j*.35,z,1.25+j*.8,.065,.74)}
}}
for(let z=-12.5;z<=13;z+=5){
 B(ink,0,8.94,z,23.5,.68,.54);for(let y of [8.65,9.2])B(och,0,y,z,23.55,.067,.62)
 for(let j=-11;j<=11;j++){B(cinn,j,8.93,z+.29,.91,.39,.084);B(och,j,8.93,z+.35,.21,.21,.07,0,0,0,.785)}
}
for(let x=-11;x<=11;x+=.5)B(wood,x,9.61,0,.155,.24,29)
for(let {x,y:z} of SEATS.slice(0,49)){
 B(0x844332,x,.041,z,1.36,.048,.99,.023);B(0x8a1614,x,.113,z,1.3,.16,.95,.072)
 B(0xe5a442,x,.177,z,1.31,.055,.956,.025);B(0xb12b1e,x,.226,z,1.29,.108,.935,.054)
 B(0xe9a33b,x,.281,z,1.14,.009,.787);B(0x9f2418,x,.287,z,1.10,.01,.747)
}


base.userData.noSnow=1
const brass=0xd59b4a,teak=0x693824,honey=0xba7843,ebony=0x28181a,jade=0x31544f,iv=0xf5dbac
const CUR_T={value:0};
const CUR_MAT=new T.ShaderMaterial({uniforms:{time:CUR_T},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:"varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader:"uniform float time; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } void main(){ float fold=.5+.5*sin(vU.x*60.); vec3 c=mix(vec3(.82,.5,.12),vec3(1.,.86,.5),fold); vec2 g=floor(vU*vec2(90.,140.)); float tw=step(.982,h(g))*max(0.,sin(time*1.28+h(g+3.)*40.)); float edge=smoothstep(0.,.06,vU.x)*smoothstep(0.,.04,1.-vU.y); float a=(.42+.22*(1.-fold))*mix(1.,.85,edge); gl_FragColor=vec4(c+tw*.58,a+tw*.5); }"});
function goldCurtain(g,cx,tieX,top,bot,tieY,z,tieM,gap){ const NU=22, NV=18, g0=gap==null?.18:gap;
  for(const s of [-1,1]){ const geo=new T.PlaneGeometry(1,1,NU,NV), P=geo.attributes.position, UV=geo.attributes.uv;
    for(let i=0;i<P.count;i++){ const u=UV.getX(i), v=1-UV.getY(i);
      const y=v<.5?top+(tieY-top)*(v/.5):tieY+(bot-tieY)*((v-.5)/.5);
      const open=v<.5?Math.sqrt(v/.5):1, xTop=g0+u*(tieX-g0), xTie=tieX-Math.min(.32,tieX*.25)*(1-u), x=v<.5?xTop+(xTie-xTop)*open:xTie+(v-.5)*.5*(u-.5);
      const gather=v<.5?open:1, zz=z+Math.sin(u*Math.PI*(10+14*gather))*.05*(.4+gather);
      P.setXYZ(i,cx+s*x,y,zz); }
    geo.computeVertexNormals(); const m=new T.Mesh(geo,CUR_MAT); m.renderOrder=3; m.userData.noMerge=1; g.add(m);
    const tie=new T.Mesh(new T.TorusGeometry(.12,.035,6,14),tieM); tie.position.set(cx+s*(tieX-.16),tieY,z+.02); tie.rotation.y=Math.PI/2; g.add(tie); } }
const inlay7=(()=>{
 const cv=document.createElement('canvas');cv.width=512;cv.height=160;let x=cv.getContext('2d')
 let wood=x.createLinearGradient(0,0,0,160);wood.addColorStop(0,'#410d0e');wood.addColorStop(.45,'#841f14');wood.addColorStop(1,'#390e13');x.fillStyle=wood;x.fillRect(0,0,512,160);
 let gold=x.createLinearGradient(0,20,0,135);gold.addColorStop(0,'#dfa13f');gold.addColorStop(.31,'#fff2aa');gold.addColorStop(.61,'#d8922e');gold.addColorStop(.79,'#ffda6f');gold.addColorStop(1,'#bc6922');
 x.strokeStyle=gold;x.fillStyle=gold;x.lineWidth=3;x.lineJoin='round';x.lineCap='round';x.shadowOffsetY=3;x.shadowColor='#390606';x.shadowBlur=3
 for(let s of [0,1]){
 x.save();if(s){x.translate(512,0);x.scale(-1,1)}
 for(let k of [1,-1]){
 x.save();x.translate(0,k>0?0:160);x.scale(1,k)
 x.stroke(new Path2D('M8 80V8H176V15H220L235 28H256 M18 70H36V31H63V48H48V20H19V55H26V42'))
 for(let j=0;j<3;j++){x.save();x.translate(82+36*j,16);x.lineWidth=2.5;x.strokeRect(0,0,28,12);x.restore()}
 x.restore()
 }
 x.lineWidth=4
 x.stroke(new Path2D('M32 104L50 78Q65 48 101 65C128 77 135 106 165 100Q181 98 189 82M41 108Q77 67 94 81C132 98 142 132 181 107L201 85'))
 for(let j=0;j<15;j++){let a=58+j*8,b=86+Math.sin(a*.042+1.3)*16;x.beginPath();x.arc(a,b,4.8,0,Math.PI);x.lineWidth=1.7;x.stroke()}
 x.fill(new Path2D('M165 67L145 43 179 53 165 27 200 46 208 33 210 56 225 64 224 74 212 72 202 81 217 83 209 89 185 84 159 96 173 80 147 71Z'))
 x.fillStyle='#74271b';x.beginPath();x.arc(204,62,4.7,0,7);x.fill();x.fillStyle=gold;
 x.stroke(new Path2D('M209 51Q222 51 217 38 M214 73Q233 86 207 102 M183 44L170 21 185 34 194 26 M141 84L132 59 115 54 129 49 118 37 M148 113L125 119 105 106 89 120 77 116'))
 x.restore()
 }
 x.beginPath();x.arc(256,80,18,0,7);x.fill();x.beginPath();x.arc(256,80,24,0,7);x.stroke()
 for(let k of [-1,1]){x.save();x.translate(256,80);x.scale(1,k);x.fill(new Path2D('M-12 27L0 42 12 27 0 31Z'));x.restore()}
 const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=2
 return new T.MeshBasicMaterial({map:tex})
})()
function panel7(x,y,z,w,h){
 B(0x59191a,x,y,z,w,h,.093,.019)
 const p=new T.Mesh(new T.PlaneGeometry(w-.082,h-.073),inlay7);p.position.set(x,y,z+.049).applyAxisAngle(V(0,1,0),rot).add(V(ox,0,oz));p.rotation.y=rot;scene.add(p)
 for(let s of [-1,1]){
 B(0xba6c27,x,y+s*(h/2-.021),z+.045,w,.036,.041,.009)
 B(0xe8ae57,x+s*(w/2-.021),y,z+.045,.035,h,.047,.009)
 }
}
function cornice7(x,y,z,w){
 B(0x58121a,x,y,z,w,.102,.171,.019)
 B(0xb37239,x,y-.014,z+.088,w+.026,.031,.029,.008)
 B(0xe8be72,x,y+.04,z+.084,w,.013,.03)
}
const ringMat7=new T.MeshStandardMaterial({color:0xb77a23,roughness:.42,metalness:.28})
const wings7=new T.Group();wings7.position.set(0,0,-46.25);wings7.scale.setScalar(.85);scene.add(wings7)
goldCurtain(wings7,0,2.15,5.7,1.15,2.95,1.08,ringMat7)
for(let a of [-4.45,4.45])goldCurtain(wings7,a,1.75,5.7,1.15,2.95,1.08,ringMat7,.12)
for(let s of [-1,1])goldCurtain(scene,s*3.9,1.18,5.65,1.65,3.65,-11.93,ringMat7,.1)
goldCurtain(scene,0,2.35,5.65,1.65,3.75,-11.93,ringMat7,.3)
function table(z,h,w,n,gap){
 let width=(w-gap)/2/n
 for(let sign of [-1,1]){
 for(let j=0;j<n;j++){
 let a=sign*(gap/2+width*(j+.5))
 B(0x45141a,a,.49,z-.035,width,.82,.125,.023)
 panel7(a,.49,z+.045,width-.169,.624)
 for(let side of [-1,1]){
 let x=a+side*(width/2-.05)
 B(0x78131b,x,.461,z+.043,.109,.871,.183,.023)
 for(let y of [.089,.769])B(0xcb954a,x,y,z+.044,.136,.057,.20,.017)
 }
 }}
 cornice7(0,h-.113,z+.026,w+.056)
 for(let sd of [-1,1])cornice7(sd*(w+gap)/4,.143,z+.014,(w-gap)/2)
}
table(-9.95,1.06,5.4,1,1.3);table(-43.62,.985,10.2,3,0)
for(let j=0;j<2;j++)piece(new T.TorusGeometry(.63+j*.059,.018,6,36,pi).scale(1,.917,1),brass,0,.15,-9.91)
pavement(-10.08,-47.895,20.16,16.39,.0305,14,11,()=>rand()<.5?0x25282d:0x22242b);
for(let s of [-1,1]){
for(let a of [4.91,5.14])B(och,s*a,.03,-39.7,.042,.008,15.92)
for(let z of [-42,-38,-33]){
 D(cinn,8.68*s,3.69,z,.255,.31,7.35)
 for(let y of [.38,.64,5.1,5.36])D(brass,8.68*s,y,z,.344,.36,.084)
 for(let k=0;k<4;k++){B(ink,8.68*s,5.62+k*.33,z,1+k*.72,.29,.43,.03);B(och,8.68*s,5.75+k*.33,z,1+k*.72,.044,.45)}
 }
}
for(let z of [-42,-38,-33]){
 B(cinn,0,6.69,z,20,.6,.42)
 for(let y of [6.44,6.97])B(brass,0,y,z+.22,20,.041,.04)
 for(let i=-16;i<=16;i++)B(och,i*.59,6.7,z+.24,.155,.155,.05,0,0,0,.785)
}
function lantern(x,y,z,len,scale=1){
 D(ebony,x,y+len/2,z,.017,.017,len)
 lit9(x,y,z,.24*scale,.53*scale,.24*scale,1);wash9(x,.573,z,3.8,0,.43)
 for(let a of [-1,1])D(teak,x,y+a*.255*scale,z,.26*scale,.26*scale,.06)
 for(let a=-2;a<=2;a++)D(honey,x,y+a*.077*scale,z,.245*scale,.245*scale,.011)
}
function screen(x,z,w,h){
 B(0x621b16,x,h/2,z,w,h,.39)
 for(let j=-3;j<=3;j++){
 B(0xaa5424,x+j*w/7,h*.51,z+.22,w/7-.047,h*.81,.125,.036)
 for(let k=1;k<7;k++)B(0xcc893b,x+j*w/7,h*(.08+.126*k),z+.31,w/7-.14,.048,.04)
 }
}
const mainView=i=>[0,1,6,7,8,9,15,16,17,18,19,20].includes(i)
const rearView22=i=>i===2||i>=19&&i!==23
function censer(x,y,z,k){
 for(let a of [0,2.1,4.2])D(och,x+Math.cos(a)*.22*k,y+.064*k,z+Math.sin(a)*.22*k,.037*k,.052*k,.126*k)
 D(0x76502d,x,y+.203*k,z,.351*k,.302*k,.243*k)
 for(let v of [.12,.31])D(brass,x,y+v*k,z,.363*k,.363*k,.034*k)
 for(let s of [-1,1])piece(new T.TorusGeometry(.077*k,.017*k,6,14),brass,x+s*.37*k,y+.28*k,z)
 for(let j=-1;j<=1;j++)D(cinn,x+j*.047*k,y+.514*k,z,.01*k,.011*k,.392*k,0,-j*.12)
}
// Lacquered wood, rubbed metal and recessed beadwork. Only the architecture uses base.
base.roughness=.55
base.onBeforeCompile=h=>{
 h.vertexShader='varying vec3 shrPos;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshrPos=position;')
 h.fragmentShader='varying vec3 shrPos;\n'+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(abs(shrPos.x)<25.0 && shrPos.y>.07){
  vec3 p=shrPos;
  float u=p.x+.58*p.z,v=p.y;
  float grain=sin(138.*u+4.*sin(8.*u+2.*v)+.9*sin(19.*u-2.*v))*.028+sin(42.*u+1.5*sin(4.*v+2.*u))*.027;
  float high=step(.3,diffuseColor.g)*step(.38,diffuseColor.r);
  float ao=1.-.49*exp(-1.55*v)-.14*pow(max(0.,sin(.63*v+3.5)),2.);
  float bloom9=.5+.5*cos(u*1.48-v*.52);
  diffuseColor.rgb*=vec3(1.,.89,.87)*(ao+grain+.044*bloom9);
  diffuseColor.rgb*=mix(.78,.86,high);
 }`)
}
function column9(x,z,lo,hi,r,sg){
 let h=hi-lo,m=(hi+lo)/2;piece(new T.CylinderGeometry(r*.98,r,h,20),0x751916,x,m,z)
 for(let s of [-1,1]){
 let y=m+s*h*.5
 for(let [d,rr,c,hh] of [[.4,1.62,0x44302b,.72],[.92,1.52,0xe3aa53,.26],[1.43,1.23,0x4a2120,.75],[1.9,1.35,0xb67c31,.21],[2.33,1.13,0xe2ae62,.21],[2.74,1.05,0xa16027,.13]]){
  D(c,x,y-s*d*r,z,rr*r,rr*r,r*hh)
 }
 }
 let N=48,pts=[]
 for(let j=0;j<=N;j++){let t=j/N,a=t*pi*5*sg;pts.push(V(r*Math.sin(a),-h/2+3*r+(h-6*r)*t,r*Math.cos(a)))}
 piece(new T.TubeGeometry(new T.CatmullRomCurve3(pts),N,r*.185,6,false),0xe8b65e,x,m,z)
 for(let j=1;j<N;j+=3){
 let q=pts[j]
 if(q.z<-.3*r)continue
 S(j%4===1?0xe2b661:0x955024,x+q.x,m+q.y,z+q.z,r*.17,r*.2,r*.12,sg*.58,7)
 }
 for(let j=0;j<3;j++){
 let y=hi-r*(2.23-j*.85)
 B(0x511b15,x,y,z,r*(3.2+j*1.8),r*.71,r*(2.85+j*.8))
 B(j===1?0x964a22:0xe4a653,x,y+r*.32,z,r*(3.28+j*1.8),r*.18,r*(2.92+j*.8))
 }
}
function frieze9(x,y,z,w){
 let count=Math.max(3,Math.round(w/.29)),dw=w/count
 B(0x391c1b,x,y,z,w,.178,.081)
 for(let j=0;j<count;j++){
 let X=x+(j-(count-1)*.5)*dw
 B(0xc88a42,X,y,z+.045,.111,.111,.042,0,0,0,pi/4)
 B(0x6b1c18,X,y,z+.071,.064,.064,.026,0,0,0,pi/4)
 B(0xd2a567,X+dw*.5,y,z+.043,.024,.127,.032)
 }
 for(let s of [-1,1])B(0xe5b367,x,y+s*.091,z+.04,w,.023,.043)
}
function canopy(x,z,w,d,y,rise){
 let wide=w>6,run=d/2+.52,cols=Math.round(w/.18),dw=w/cols,peak=wide?rise*.68:.356
 let up=u=>Math.pow(Math.max(0,1-(w*.5-Math.abs(u))/(wide?1.57:.93)),2)*.335
 let point=(u,t,side)=>[x+u,y+peak*(1-t)*(1-.63*t)+up(u)*(.5+.5*t),z+t*run*side]
 for(let side of [-1,1]){
 let n=side===1?5:2
 for(let t=0;t<n;t++){
 let pairs=[]
 for(let j=0;j<=cols;j++){
 let u=dw*j-w*.5
 pairs.push([point(u,t/n,side),point(u,(t+1)/n,side)])
 }
 if(side<0)pairs.reverse()
 ribbon(0x551d18,pairs)
 }
 if(side<0)continue
 for(let j=0;j<cols;j++){
 let u=(j+.5)*dw-w*.5,c=[0x8c3425,0x9b3d28,0xb3532a,0xa54a31][j%4],pt=t=>point(u,t,side)
 for(let t=0;t<5;t++)bar(c,...pt(t/5),...pt((t+1)/5),.068,.079)
 let [X,Y,Z]=pt(1);D(0xdba757,X,Y,Z+.034,.081,.081,.066,pi/2);D(0x7f3019,X,Y,Z+.07,.055,.055,.018,pi/2);D(0xf5c06c,X,Y,Z+.09,.027,.027,.021,pi/2)
 B(0x421a18,X,Y-.123,Z-.31,dw+.005,.132,.66)
 B(0xe1a146,X,Y-.104,Z+.024,dw+.002,.023,.031)
 B(0x8e4424,X,Y-.194,Z-.22,dw*.6,.079,.34)
 }
 }
 let ridge=y+peak+.067
 B(0x55271d,x,ridge,z,w,.157,.21)
 for(let s of [-1,1]){
 B(0xde9e4b,x,ridge+s*.071,z,w,.028,.24)
 for(let j=0;j<8;j++){
 let tip=t=>[x+s*(w/2-.54+.71*t),ridge+.257*t*t,z]
 bar(0x81351e,...tip(j/8),...tip((j+1)/8),.103-j*.008,.095-j*.008)
 }
 }
 B(0x431519,x,y-.14,z+run*.53,w-.73,.224,run*.72)
 frieze9(x,y-.22,z+run*.87,w-.79)
}
function oct9(s,X,Z,r,cy,H){
 // Infill cut to the original walk-through rather than a detached ring.
 let sh=new T.Shape(),width=r+.4
 sh.moveTo(-width,0);sh.lineTo(-Math.sqrt(r*r-cy*cy),0)
 sh.absarc(0,cy,r,Math.PI+Math.asin(cy/r),-Math.asin(cy/r),true)
 sh.lineTo(width,0);sh.lineTo(width,H);sh.lineTo(-width,H);sh.closePath()
 let geo=new T.ExtrudeGeometry(sh,{steps:1,depth:.22,bevelEnabled:false,curveSegments:28})
 enclosing=true;piece(geo,0x751f19,X-.11,0,Z,0,pi/2);enclosing=false
 let g=pi+2*Math.asin(cy/r)
 for(let k of [-1,1])for(let [dr,t,c] of [[0,.075,0x472120],[.071,.03,0xeab75a],[.119,.04,0x8a471d]]){
 let a=-Math.asin(cy/r)
 let m=new T.TorusGeometry(r+dr,t,7,54,g);m.rotateZ(a);piece(m,c,X+k*.148,cy,Z,0,pi/2)
 }
}
function bagua9(s){
 let x=s*11.63,y=3.334,z=-4.5
 for(let [d,r,c] of [[0,.48,0xe0a859],[.056,.429,0x38171c],[.112,.235,0xc08a3b]]){
 let g=new T.CylinderGeometry(r,r,.078,8);g.rotateY(pi/8);piece(g,c,x-s*d,y,z,0,0,pi/2)
 }
 let tr=[7,0,4,3,2,5,1,6]
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){
 let a=i*pi/4,t=.265+j*.052,b=tr[i]>>j&1
 for(let k of b?[0]:[-1,1])B(0xf0be62,x-s*.125,y+t*Math.cos(a)-k*.056*Math.sin(a),z+t*Math.sin(a)+k*.056*Math.cos(a),.036,.027,b?.192:.076,0,a)
 }
 for(let q of [-1,1]){
 let g=new T.CircleGeometry(.209,26,0,pi);g.rotateZ(q>0?0:pi);piece(g,q>0?0xe7c78c:0x251b1a,x-s*.166,y,z,0,-s*pi/2)
 for(let [r,t,col] of [[.104,.168,q<0?0x251b1a:0xe7c78c],[.028,.171,q>0?0x251b1a:0xe7c78c]])piece(new T.CircleGeometry(r,18),col,x-s*t,y,z+q*.104,0,-s*pi/2)
 }
}
function plaque(label,x,y,z,w,h){
 B(ebony,x,y,z,w,h,.123,.034)
 for(let s of [-1,1]){B(brass,x,y+s*(h*.5-.035),z+.068,w,.044,.028);B(brass,x+s*(w*.5-.034),y,z+.069,.044,h,.026)}
 mark(label,'#ffdc88',x,y,z+.088,w*.87,h*.696)
}
for(let rear of [false,true]){
 let z=rear?-46.25:-13.05,k=rear?.85:1,W=rear?13:10.4,Y=rear?0:.5,F=Y+k*(1.05+(rear?5.2:4.4))
 wallBlock(pl,0,rear?3.88:4.98,rear?-48:-15,rear?20.4:24,rear?7.84:10.04,.4)
 wallBlock(0x451e1b,0,rear?7.86:9.86,rear?-39.75:0,rear?20.4:24,.18,rear?16.5:30)
 let art=new T.Mesh(new T.PlaneGeometry(W*k,6.6),new T.MeshBasicMaterial({map:mural,color:0xffdaa6}))
 art.position.set(0,3.65,z-k*1.37);scene.add(art)
 B(cinn,0,(Y+1.05*k)/2,z,(W+.2)*k,Y+1.05*k,2.8*k)
 for(let y of [.18,.93,1.032])B(brass,0,Y+k*y,z,(W+.31)*k,.059,2.91*k)
 for(let x of [-W/2+.15,rear?-2.4:-2.6,rear?2.4:2.6,W/2-.15]){
  column9(x*k,z+1.25*k,Y+1.05*k,F,.162*k,Math.sign(x))
  D(0x551819,x*k,(F+Y+1.05*k)/2,z-k*1.25,.142*k,.151*k,F-Y-1.05*k)
 }
 B(0x842019,0,F+.4*k,z+1.35*k,(W+.3)*k,.8*k,.23)
 for(let s of [-1,1]){panel7(s*3.36,F+.4*k,z+1.35*k+.11,3.047,.534);panel7(s*3.37,.53,z+1.4*k+.019,3.203,.68)}
 for(let a of [-1,1])cornice7(0,F+.4*k+a*.366*k,z+1.35*k+.174,W*k+.29)
 plaque(rear?'觀世音菩薩':'天上聖母',0,F+.4*k,z+1.35*k+.15,3.56,.693)
 canopy(0,z,(W+1.2)*k,2.8*k,F+.88*k,1.15*k)
 if(rear){
 B(cinn,0,1.105,z+.0425,2.21,.425,1.445)
 B(brass,0,1.3175,z+.0425,2.3375,.051,1.547)
 model('guanyin2',m=>place(m,0,1.343,-46.2075,0,3.315,rearView22))
 }else{
 model('mazu',m=>place(m,0,1.55,-13.15,0,3.75,mainView))
 for(let [name,x] of [['shunfeng',-3.8],['qianli',3.8]])model(name,m=>place(m,x,1.55,-12.85,x<0?.2:-.2,1.875,mainView))
 }
 let tz=rear?-44.095:-10.55,h=rear?.98:1.06
 B(teak,0,h-.06,tz,rear?10.2:5.4,.12,rear?.95:1.25)
 censer(0,h,tz+(rear?.05:-.15),1)
 for(let s of [-1,1]){
 D(brass,s*.79,h+.056,tz,.082,.101,.107);D(cinn,s*.79,h+.324,tz,.053,.057,.45)
 S(gold,s*.79,h+.604,tz,.048,.109,.048)
 for(let j=0;j<2;j++){
 let x=s*(1.31+j*.84)
 D(och,x,h+.067,tz,.29,.131,.134)
 for(let k=0;k<5;k++)S(k%2?0xeb7337:0xd23c17,x+.137*Math.sin(k*1.25),h+.198,tz+.137*Math.cos(k*1.25),.102,.105,.104)
 S(gold,x,h+.321,tz,.12,.116,.115)
 }}
}
// Original counter centres and approach points, in hall coordinates.
{
 const plum=0x641e17,ruby=0x982d1f,trim=0xce903e,black=0x38211d,paper=0xffe0a6
 function fixture(id,x,z,yaw,at,build){
  flush();const start=scene.children.length
  ox=x;oz=z;rot=yaw;build();flush();ox=oz=rot=0
  for(let o of scene.children.slice(start)){o.userData.act=id;o.userData.approach=at;o.userData.accept=mainView;regions.push(o)}
 }
 function cabinet(w,d,h,n){
  B(plum,0,h*.5,0,w-.05,h-.08,d-.05,.035)
  for(let [y,col,hh] of [[.06,black,.105],[.14,trim,.026],[h-.11,trim,.033],[h-.05,black,.08],[h-.009,trim,.018]])B(col,0,y,0,w,hh,d,.008)
  for(let i=0;i<n;i++)panel7((i-(n-1)/2)*(w-.14)/n,h*.51,d/2,(w-.14)/n-.064,h-.35)
  for(let s of [-1,1])B(ruby,s*(w/2-.06),h/2,0,.108,h-.15,d,.026)
 }
 function drawer(x,y,z,w){
  B(ruby,x,y,z,w,.158,.068,.015);B(black,x,y,z+.037,w*.66,.087,.013)
  D(trim,x,y,z+.062,.024,.029,.044,pi/2)
 }
 fixture('donate',-3.7,-10.3,0,[-3.7,-9.2],()=>{
  B(0x9b1f15,0,.45,0,.9,.9,.6,.025)
  B(ebony,0,.065,0,.934,.099,.622,.015)
  B(trim,0,.92,0,.95,.06,.65,.012)
  B(black,0,.955,0,.4,.02,.06,.006)
  for(let v of [-1,1]){
   B(trim,v*.408,.48,.305,.021,.771,.016)
   B(trim,0,.48+.38*v,.305,.812,.024,.015)
   for(let y of [.176,.79])D(brass,v*.347,y,.325,.02,.02,.02,pi/2)
  }
  B(ebony,0,.486,.32,.318,.652,.036,.012)
  for(let v of [-1,1]){B(trim,.146*v,.486,.344,.014,.624,.015);B(trim,0,.486+v*.31,.344,.308,.015,.015)}
  const ctx=labels20.getContext('2d');ctx.save();ctx.font='bold 54px "Noto Serif CJK TC",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffd887'
  ctx.fillText('香',992,34,58);ctx.fillText('油',992,98,58);ctx.restore();glyph20.needsUpdate=true
  const g=new T.PlaneGeometry(.274,.56),uv=g.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(960+uv.getX(j)*64)/1024,.5+uv.getY(j)*.5)
  const mesh=new T.Mesh(g,ink20);mesh.position.set(ox,.486,oz+.357);scene.add(mesh)
 })
 fixture('lot',3.7,-10.3,0,[3.7,-9.2],()=>{
  cabinet(1.2,.7,.85,1)
  B(plum,.1,1.115,-.65,1,2.2,.4,.04)
  for(let j=0;j<5;j++)for(let i=-1;i<2;i++)drawer(.1+i*.31,.967+j*.178,-.433,.293)
  plaque('求籤',.1,1.998,-.417,.906,.303)
  cornice7(.1,2.214,-.414,1.094)
  D(ruby,-.2,1.06,0,.14,.13,.42);D(black,-.2,1.276,0,.133,.133,.014)
  for(let y of [.867,.907,1.213,1.263])D(trim,-.2,y,0,.145,.145,.017)
  for(let j=0;j<24;j++){
   let a=j*2.4,l=.104*Math.sqrt((j+.5)/24),h=.163+.091*Math.sin(j*14.3)**2,ax=Math.sin(a)*l,az=Math.cos(a)*l
   for(let [t,u,c] of [[0,.89,j%2?0xe9b75d:paper],[.89,1,ruby]])bar(c,-.2+ax*(1+t*.48),1.263+t*h,az*(1+t*.48),-.2+ax*(1+u*.48),1.263+u*h,az*(1+u*.48),.011)
  }
  for(let i of [-1,1])S(ruby,.239+i*.059,.883,.077,.052,.033,.116,.05)
 })
 for(let s of [-1,1])fixture(s<0?'jieqian':'shop',8.9*s,11.4,-s*pi/2,[7.4*s,11.4],()=>{
  cabinet(3.24,1.46,1.06,3)
  for(let a of [-1,1]){
   D(plum,a*.85,1.822,.667,.048,.048,1.574)
   for(let y of [1.13,2.26,2.546])D(trim,a*.85,y,.667,.066,.066,.065)
  }
  B(black,0,2.64,.667,2.24,.102,.167,.02)
  plaque(s<0?'解籤處':'服務處',0,2.39,.687,1.57,.504)
  cornice7(0,2.68,.704,2.35)
  for(let a of [-1,1]){D(trim,a*1.006,2.455,.676,.014,.014,.39);S(ruby,a*1.006,2.239,.676,.045,.164,.046)}
  if(s<0){
   B(plum,-.6,1.806,-.4,1.4,1.49,.498,.028)
   for(let j=0;j<7;j++)for(let i=-2;i<3;i++)drawer(-.6+i*.26,1.198+j*.187,-.143,.245)
   cornice7(-.6,2.531,-.143,1.48)
   for(let j=0;j<3;j++)for(let k=0;k<5-j;k++){
    B(k%2?paper:0xecd19d,.206+j*.366,1.08+k*.038,.22,.313,.034,.46,.01,0,k*.045)
    B(ruby,.206+j*.366,1.099+k*.038,.22,.03,.005,.46)
   }
   D(black,1.18,1.23,-.31,.099,.081,.34)
   for(let j=-2;j<=2;j++)bar(wood,1.18,1.28,-.31,1.18+j*.056,1.66+.103*Math.cos(j*2),-.31,.014)
  }else{
   for(let j=0;j<3;j++)for(let k=0;k<5-j;k++){
    let x=-1.144+.417*j,y=1.09+k*.06
    B(0xeba63a,x,y,.18,.377,.057,.348,.012);B(ruby,x,y+.002,.18,.047,.059,.353)
   }
   D(0x416064,.271,1.197,.21,.104,.074,.274)
   for(let j=-4;j<=4;j++)bar(ruby,.27,1.18,.21,.27+j*.025,1.698+.039*Math.sin(j),.21,.009)
   D(trim,.974,1.146,.149,.342,.21,.138)
   for(let j=0;j<7;j++)S(j%2?0xdf6421:0xc22e1c,.972+.2*Math.sin(j*2.1),1.296+.085*(j/3|0),.15+.164*Math.cos(j*2.1),.106,.099,.109)
  }
 })
}

model('huye',m=>{let a=new T.Box3().setFromObject(m).getSize(V());place(m,0,.022,-10.43,0,Math.min(.62,1.1*a.y/a.x,.9*a.y/a.z),mainView)})
function sideAltar(X,Z,name,label,rear){
 const k=1.3,Y=.78*k
 B(cinn,X,.375*k,Z,2.5*k,.75*k,1.3*k)
 B(brass,X,.76*k,Z,2.6*k,.06*k,1.36*k)
 B(0x5e170e,X,2.05*k,Z-.41*k,2.4*k,2.6*k,.057)
 let bg=new T.PlaneGeometry(2.34*k,2.54*k),uv=bg.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,.19+.62*uv.getX(i))
 let sc=new T.Mesh(bg,new T.MeshBasicMaterial({map:mural,color:0xffe5a8}))
 sc.position.set(X,2.05*k,Z-.375*k);scene.add(sc)
 panel7(X,.491,Z+.861,2.87,.638)
 for(let a of [-1,1])for(let y of [1.22,3.968])D(0x802013,X+a*1.15*k,y,Z+.55*k,.14,.159,.179)
 for(let s of [-1,1]){
 column9(X+s*1.15*k,Z+.55*k,1.03,4.38,.128,s)
 D(0x661e12,X+s*1.15*k,2.1*k,Z-.55*k,.101,.105,2.7*k)
 for(let a of [-1,1]){
 B(0x5c1818,X+s*1.15*k,.49,Z+.81,.236,1,.166)
 B(0xd79a45,X+s*1.15*k,.49+a*.31,Z+.91,.216,.048,.05)
 }
 B(0x401b18,X+s*.885,.545,Z+2.017,.137,1.12,.19)
 B(0xeaad46,X+s*.885,.545,Z+2.122,.054,.93,.029)
 }
 frieze9(X,1.035,Z+2.045,2.02)
 B(0x781c14,X,4.579,Z+.64*k,2.6*k,.65,.17*k);for(let a of [-1,1])cornice7(X,3.6*k+a*.31,Z+.6*k+.082,3.47)
 plaque(label,X,4.439,Z+1.186,2.48,.486)
 canopy(X,Z,3.1*k,1.5,3.85*k,.7*k)
 model(name,m=>place(m,X,Y,Z-.05*k,0,2.3*k,rear?rearView22:mainView))
 let t=Z+1.2*k
 B(cinn,X,.45*k,t,1.5*k,.9*k,.7*k)
 for(let y of [.097,.986,1.15])B(brass,X,y,t,2,.045,.941)
 panel7(X,.536,t+.479,1.81,.707);cornice7(X,1.087,t+.45,2.04)
 censer(X,1.17,Z+1.13*k,.75*k)
 for(let s of [-1,1]){
 D(brass,X+s*.715,1.21,t,.081,.099,.08);D(cinn,X+s*.715,1.443,t,.046,.046,.39)
 S(gold,X+s*.715,1.713,t,.049,.113,.045)
 }
}
for(let s of [-1,1]){
 sideAltar(s*8.37,-13.85,s<0?'guangong':'xuantian',s<0?'關聖帝君':'玄天上帝',false)
 sideAltar(s*7.9,-46.6,s<0?'jiutian':'zhusheng',s<0?'九天玄女':'註生娘娘',true)
 for(let [a,b] of [[-15,-6.5],[-2.5,15]]){
 wallBlock(0x553738,s*12,.573,(a+b)/2,.4,1.254,b-a-.052)
 B(och,s*11.81,1.19,(a+b)/2,.12,.075,b-a)
 }
 // The baked facade already includes the three lintels, reveals and lower panels.
 for(let [a,b] of [[1.7,5.15],[7.35,12]])wallBlock(pl,s*(a+b)/2,8.424,14.96,b-a,3.152,.28)
 wallBlock(pl,s*6.25,8.424,14.96,2.2,3.152,.28)
 for(let [a,b] of [[-48,-37.55],[-35.45,-31.5]])wallBlock(pl,s*10.2,3.9,(a+b)/2,.39,7.8,b-a)
 wallBlock(pl,s*10.2,5.72,-36.5,.39,4.16,2.1)
 for(let [a,b] of [[1.5,4.45],[6.35,10.2]])wallBlock(pl,s*(a+b)/2,3.9,-31.5,b-a,7.8,.4)
 wallBlock(pl,s*5.4,5.55,-31.5,1.9,4.5,.4)
 oct9(s,s*12,-4.5,1.6,1.05,3.88)
 bagua9(s)
 for(let [Z,Y,X] of [[-10.9,6.9,6.05],[3,6.9,9.4],[8,6.9,9.4],[13,6.9,9.4]])column9(X*s,Z,.49,Y,.361,s)
 for(let z of [-9.5,.5,10.5]){

 for(let a of [-1,1])for(let j=-3;j<=3;j++)B(och,s*11.77,2.49+a*.992,z+j*.471,.089,.226,.226,0,pi*.25)
 }

}
wallBlock(pl,0,5.9,-31.5,3,3.8,.4);wallBlock(pl,0,8.424,14.96,3.4,3.152,.28)
for(let x of [-4.5,4.5])for(let z of [-9,-3.8,1.4,6.6,11.8]){
 D(0x5c231e,x,7.8,z,.036,.036,3.36)
 lit9(x,6.04,z,.456,.564,.456,0);wash9(x,3.35,z,6,1,.093)
 for(let s of [-1,1])D(brass,x,6.04+s*.49,z,.273,.273,.124)
 D(gold,x,5.264,z,.039,.061,.49)
}

flush();
{
function sideAltar(X,Z,name,label,rear){
 const k=1.3,Y=.78*k
 B(cinn,X,.375*k,Z,2.5*k,.75*k,1.3*k)
 B(brass,X,.76*k,Z,2.6*k,.06*k,1.36*k)
 B(0x5e170e,X,2.05*k,Z-.41*k,2.4*k,2.6*k,.057)
 for(let s of [-1,1]){
 column9(X+s*1.15*k,Z+.55*k,1.03,4.38,.128,s)
 D(0x661e12,X+s*1.15*k,2.1*k,Z-.55*k,.101,.105,2.7*k)
 for(let a of [-1,1]){
 B(0x5c1818,X+s*1.15*k,.49,Z+.81,.236,1,.166)
 B(0xd79a45,X+s*1.15*k,.49+a*.31,Z+.91,.216,.048,.05)
 }
 B(0x401b18,X+s*.885,.545,Z+2.017,.137,1.12,.19)
 B(0xeaad46,X+s*.885,.545,Z+2.122,.054,.93,.029)
 }
 frieze9(X,1.035,Z+2.045,2.02)
 B(0x781c14,X,3.6*k,Z+.6*k,2.6*k,.5*k,.14*k)
 plaque(label,X,4.439,Z+1.186,2.48,.486)
 canopy(X,Z,3.1*k,1.5,3.80*k,.7*k)
 let t=Z+1.2*k
 B(cinn,X,.45*k,t,1.5*k,.9*k,.7*k)
 for(let y of [.097,.986,1.15])B(brass,X,y,t,2,.045,.941)
 censer(X,1.17,Z+1.13*k,.75*k)
 for(let s of [-1,1]){
 D(brass,X+s*.715,1.21,t,.081,.099,.08);D(cinn,X+s*.715,1.443,t,.046,.046,.39)
 S(gold,X+s*.715,1.713,t,.049,.113,.045)
 }
}
const rooms=[
['yuelao','月下老人',-22.05,-6.2,1.5708,1.3,2.25,-23,-12,-11.6,10.4,5.04],
['caishen','財神爺',22.05,-6.8,-1.5708,1.3,2.25,12,23,-11.6,10.4,5.04],
['wenchang','文昌帝君',22.05,4.5,-1.5708,1.1,2.25,12,23,-11.6,10.4,5.04],
['tudi','福德正神',-22.05,4.5,1.5708,1.1,2.25,-23,-12,-11.6,10.4,5.04],
['doumu','斗姥元君',16.7,-40.2,0,1.3,2.05,10.2,23.2,-41.5,-31.5,5.2],
['dizang','地藏王菩薩',-16.7,-40.2,0,1.3,2.1,-23.2,-10.2,-41.5,-31.5,5.2]]
const views=rooms.map(([,,x,z,a,k])=>[x+Math.sin(a)*6.67*k,2.09,z+Math.cos(a)*6.67*k,x,1.91*k,z,46])
group.length=0
function layer(fn,x,z,a,k,gen){
 let start=scene.children.length;gen();flush();let root=new T.Group
 for(let obj of scene.children.slice(start))root.add(obj)
 root.position.set(x,0,z);root.rotation.y=a;root.scale.setScalar(k);root.userData.accept=fn;regions.push(root);scene.add(root)
}
function screen7(x,y,z,w,h){
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:mural,color:0xffdda2}))
 m.position.set(x,y,z);scene.add(m)
 for(let s of [-1,1]){
 B(brass,x+s*w/2,y,z,.044,h,.06);B(brass,x,y+s*h/2,z,w,.045,.06)
 }
}
function lamp7(x,y,z){
 D(och,x,y+.75,z,.015,.015,1)
 lit9(x,y,z,.275,.36,.275,0);wash9(x,2.84,z+.3,3,1,.15)
 for(let s of [-1,1])D(brass,x,y+s*.324,z,.157,.157,.068)
 D(brass,x,y-.43,z,.044,.04,.18);D(cinn,x,y-.601,z,.042,.085,.253)
 for(let j=0;j<12;j++){
 let a=j*pi/6;let p=t=>[x+.279*Math.cos(t)*Math.cos(a),y+.362*Math.sin(t),z+.279*Math.cos(t)*Math.sin(a)]
 for(let i=-3;i<3;i++)bar(och,...p(i*.36),...p((i+1)*.36),.006)
 }
}
rooms.forEach(([name,label,x,z,a,k,h,A,C,E,F,H],i)=>{
 let rear=i>=4,s=Math.sign(x),accept=j=>i===j||(!rear&&j===3-i)
 if(i<2||rear){
 enclosing=true;
 let w=C-A,l=F-E,m=(A+C)/2,n=(E+F)/2,u=Math.ceil(w/1.14),v=Math.ceil(l/1.14)
 pavement(A,E,w,l,.0285,u,v,(j,t)=>slate25[(j*7+t+j*t)%4]);
 B(0x56221b,m,H+.11,n,w,.21,l)
 for(let j=0;j<w;j+=.49)B(teak,A+j,H-.04,n,.063,.107,l)
 for(let j=E+.27;j<F;j+=2.76){B(0x661411,m,H-.16,j,w,.34,.26);B(och,m,H-.287,j,w,.034,.28)}
 let outside=s>0?C:A
 function wall(x,z,len,vertical,gap=0,radius=0){
 let axis=vertical?z:x
 for(let [lo,hi] of radius?[[axis-len/2,gap-radius],[gap+radius,axis+len/2]]:[[axis-len/2,axis+len/2]]){
 let q=hi-lo,e=(hi+lo)/2
 for(let [col,y,h,d,edge] of [[pl,H/2-.023,H+.046,.34,.024],[0x471516,.568,1.184,.42,.036],[och,1.15,.045,.46,.018],[0x60211d,H-.41,.46,.49,.024],[brass,H-.64,.045,.51,.03]])
 B(col,vertical?x:e,y,vertical?e:z,vertical?d:q-edge,h,vertical?q-edge:d)
 for(let j=lo+.1;j<hi;j+=2.08)B(0x651c17,vertical?x:j,H/2,vertical?j:z,vertical?.51:.124,H,vertical?.124:.51)
 }
 if(radius>=1.45){
 let cy=radius===1.6?1.05:1.2
 for(let t of [-1,1])for(let j=0;j<32;j++){
 let u=(j+.5)*radius/32,d=Math.sqrt(radius*radius-u*u)
 for(let [low,high] of [[0,cy-d],[cy+d,3.35]])if(high>low)B(pl,gap+t*u,(low+high)/2,z,radius/32+.001,high-low,.34)
 }
 piece(new T.TorusGeometry(radius,.062,8,64),brass,gap,cy,z+.218)
 piece(new T.TorusGeometry(radius,.062,8,64),brass,gap,cy,z-.218)
 }
 if(radius){B(pl,vertical?x:gap,(H+3.35)/2,vertical?gap:z,vertical?.34:radius*2,H-3.35,vertical?radius*2:.34)}
 }
 // The adjacent main/rear hall owns the shared partition and its opening.
 // A second wall here used to overlap that surface and partly close the doorway.
 wall(outside,n,l,true);
 if(!rear)wall(m,-1.3,w,false,15.2*s,1.6);wall(m,E,w,false,15.2*s,rear?0:1.6);wall(m,rear?F:F-.08,w,false,rear?m:15.2*s,rear?1.45:1.6)
 enclosing=false;flush(wallParts,shell30);
 }
 layer(accept,x,z,a,k/1.3,()=>{
 for(let t of [-1,1]){
 let X=t*2.75*1.3/k,Z=(rear?-1.01:-.66)*1.3/k
 B(0x411918,X,2.95,Z,1.29,3.28,.07)
 for(let j=-4;j<=4;j++)B(0xa94a24,X+j*.122,2.95,Z+.052,.044,3.18,.054)
 for(let v of [-1,1]){
 B(och,X+v*.623,2.95,Z+.063,.046,3.25,.07)
 B(och,X,2.95+v*1.59,Z+.066,1.28,.052,.073)
 for(let j=0;j<3;j++)B(brass,X,2.95+v*(1.11+j*.152),Z+.087,1.15,.034,.03)
 }
 for(let j=0;j<2;j++)B(j?0x581819:brass,X,2.95,Z+.1+j*.03,.97-j*.1,.97-j*.1,.044,0,0,0,pi/4)
 for(let R of [.278,.361])piece(new T.TorusGeometry(R,.018,5,32),brass,X,2.95,Z+.18)
 for(let j=0;j<8;j++){let u=j*pi/4;B(och,X+.203*Math.sin(u),2.95+.203*Math.cos(u),Z+.17,.097,.03,.036,0,0,0,-u)}
 }
 sideAltar(0,0,name,label,false);screen7(0,2.67,-.465,3,3.25)
 for(let t of [-1,1]){
 lamp7(t*1.934,3.735,1.15)
 B(0x57120e,t*1.84,4.803,.41,.145,.18,1.81)
 for(let j=0;j<3;j++)B(brass,t*(1.13+j*.181),4.49,.83,.092,.327,.128,.01,0,0,-t*.25)
 for(let y of [1.22,1.35,3.97,4.105])D(0x681813,t*1.495,y,.715,.121,.121,.071)

 for(let y of [.17,.95])B(och,0,y,2.038,1.88,.04,.04)
 for(let j=0;j<5;j++)B(och,t*(.53+j*.077),.563,2.044,.022,.606,.032)
 }
 B(ebony,0,.555,2.033,.923,.656,.033)
 for(let t of [-1,1])for(let j=0;j<3;j++)B(brass,t*(.438-.064*j),.553,2.053,.022,.63,.024)
 for(let y of [.25,.867])B(brass,0,y,2.055,.9,.024,.023)
 for(let r of [.204,.243])piece(new T.TorusGeometry(r,.017,6,32),brass,0,.556,2.067)
 mark('福','#f6c673',0,.558,2.089,1.15,.321)
 })
 model(name,m=>place(m,x-Math.sin(a)*.05*k,.78*k,z-Math.cos(a)*.05*k,a,h*k,accept))
})

}

finishPavement();
await Promise.all(assets);
flush(wallParts,shell30);world.add(scene,shell30);
return scene;
}
