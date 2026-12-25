// 天衣披帛 • independent back-slot attachment. Torso local, Y up, Z forward.
// Requires only Three.js and a torso. Arm poses are read after the character animates.
(function(root){
'use strict';
const items=new WeakMap();
const item=Object.freeze({id:'tianyi_pibo',name:'天衣披帛',cat:'背飾',slot:'back'});
function create(T,av){
 if(!av?.torso?.isObject3D)throw new TypeError('PrismPibo needs an avatar torso');
 const old=items.get(av);
 if(old?.group.parent===av.torso)return old;
 old?.dispose();
 const {PI,sin,cos}=Math,V=(...v)=>new T.Vector3(...v);
 const timer={value:0},pace={value:0};
const leftArm={value:V()},rightArm={value:V()};
const vs=`
 attribute vec3 dye;
 attribute float drift;
 varying vec3 shade,nn,eye; varying vec2 st;
 uniform float time,pace; uniform vec3 leftArm,rightArm;
 void main(){
   vec3 p=position;
   float side=sign(p.x);
    float t=-1.-drift;
    // Keep the bend over each upper arm in contact with its moving sleeve.
    float tether=smoothstep(.34,.51,t)*(1.-smoothstep(.58,.79,t));
    vec3 carry=side<0.?leftArm:rightArm;
    p+=carry*tether;
    float loop=1.-smoothstep(.23,.447,t);
    float k=1.78*time-4.1*p.x+2.46*p.y;
    p.y+=loop*(.014*cos(k)+.01*sin(1.1*time+4.*p.x));
    p.x+=loop*(.029*sin(k*.74)-.019*cos(1.34*time+6.*p.y));
    p.z+=loop*(.047*cos(k+.3)-.085*pace);
    float v=clamp((t-.59)/.41,0.,1.),wave=smoothstep(0.,.83,v);
    float f=2.33*time-5.11*v+1.28*side;
    p.y+=wave*(.028*sin(f)+.026*cos(f*.58)+pace*(.061+.021*cos(3.65*time-7.*v)));
    p.z+=wave*(.058*cos(.88*f)-.050*pace+.025*sin(4.*time-5.*v));
    p.x+=wave*(side*(.019*cos(f+.45)-.05*pace)+.018*sin(1.63*time-2.1*v));
   vec4 projected=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*projected;eye=-projected.xyz;nn=normalMatrix*normal;
   shade=dye;st=uv;
 }`;
const fs=`
 varying vec3 shade,nn,eye;varying vec2 st;
 uniform float time;
 void main(){
   vec3 N=normalize(nn),E=normalize(eye);
   if(dot(N,E)<0.)N=-N;
   vec3 R=reflect(-E,N);
   float rim=pow(max(0.,1.-dot(E,N)),2.2);
   vec3 op=.5+.5*cos(vec3(0.,2.094,4.188)+6.*R.y+2.*N.x+st.y*3.);
   vec3 c; float a;
      float h=abs(2.*st.x-1.);
      float edge=smoothstep(.91,1.,h);
      float shine=pow(.5+.5*sin(15.*st.x+29.*st.y-1.69*time),3.);
      float line=1.-smoothstep(.0,.057,abs(h-.74));
      vec2 cell=st*vec2(5.,84.);
      float seed=fract(sin(dot(floor(cell),vec2(54.,38.)))*143.2);
      vec2 xy=abs(fract(cell)-.5);
      float spark=(1.-smoothstep(.0,.30,xy.x*1.2+xy.y)) * step(.82,seed)*pow(.5+.5*cos(11.*seed+time*3.),3.);
      // Only the pibo has a moving spectral reflection. Preserve the original silk underneath.
      float wave=13.4*st.y-1.52*time+.96*(st.x-.5)+.38*sin(9.*st.y-.97*time);
      vec3 band=.5+.5*cos(vec3(0.,-2.094,2.094)+wave+.23*N.x);
      float pulse=.5+.5*cos(1.42*wave+st.x*2.3-.47*time);
      float flash=pow(pulse,15.);
      float sweep=pow(.5+.5*cos(21.*st.y-2.48*time+2.55*st.x+.55*sin(12.*st.y)),24.);
      vec3 pearl=vec3(.285,.295,.49)+band*vec3(.79,.795,.635);
      c=mix(shade*vec3(1.,.955,1.),pearl,.30+.092*pulse);
      c+=.043*op+.112*shine+edge*.16+.105*flash+.079*sweep+.81*spark;
      c=mix(c,vec3(1.,.915,.815)+.1*shine,.64*line);
      a=(.535+.115*shine+.18*edge+.14*line+.51*spark+.04*flash+.052*sweep)*(.61+.39*smoothstep(.04,.26,st.y))*(1.-.43*smoothstep(.91,1.,st.y));
   gl_FragColor=vec4(c,a);
 }`;

const group=new T.Group();
group.name='Back.TianyiPibo';
group.userData={noBake:1,noMerge:1,slot:item.slot,itemId:item.id};
const data={p:[],uv:[],c:[],weight:[],i:[]};
const rgb=hex=>[parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255];
const mix=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f),white=rgb('fffcff');
function grid(n,m,fn){
 const a=data,base=a.weight.length;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,[p,col=white,s=u,t=v,w=0]=fn(u,v);
  a.p.push(p.x,p.y,p.z);a.uv.push(s,t);a.c.push(...col);a.weight.push(w);
  if(i&&j){const k=base+j*(n+1)+i;a.i.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
 }
}
// One unbroken pibo. Both halves share the uppermost edge behind the head.
// x,y,z, half-width, and the three components of the cross-grain direction.
for(let s of [-1,1]){
 const P=(x,y,z)=>V(s*x,y,z);
 const knots=[
 [0,.857,-.523,.029,0,1,-.23],
 [.225,.842-s*.024,-.483,.04,.19,1,.08],
 [.421-s*.022,.81-s*.037,-.395+s*.057,.052,.38,1,.56],
 [.542-s*.049,.745-s*.043,-.311+s*.058,.057,.77,.67,1.22],
 [.572-s*.062,.609-s*.045,-.249,.063,1,-.14,.42],
 [.481-s*.054,.443-s*.027,-.151,.051,.92,-.82,-.36],
 [.317,.334,-.086,.032,.7,-.78,-.1],
 [.229,.317,.014,.03,.36,-1,-.08],
 [.195,.281,.112,.037,-.38,-1,-.41],
 [.255,.212,.166,.045,-.64,-.83,.14],
 [.381,.138+s*.023,.147,.05,-.64,-1,.41],
 [.46,.043+s*.042,.043,.055,-.91,-.52,.46],
 [.524,-.043+s*.079,-.107,.076,-.91,-.78,.16],
 [.587,-.071+s*.099,-.253,.079,.02,-.9,-.06],
 [.659,-.019+s*.078,-.386,.059,.71,-1,.33],
 [.73,.0+s*.054,-.511,.044,-.13,-1,.36],
 [.813,-.057+s*.006,-.574,.014,-.55,-.85,.51]
 ];
 // Cubic B-splines soften abrupt turns at the elbows. The reflected
 // neighbour keeps the top of the two halves tangent-continuous.
 function drapeSpline(points,lead){
  const n=points.length-1;
  const p=[lead,...points,points[n].clone().multiplyScalar(2).sub(points[n-1])];
  function at(t,derivative=false){
   const i=Math.min(n-1,Math.floor(t*n)),q=t*n-i,r=1-q;
   const b=derivative?[-.5*r*r,1.5*q*q-2*q,-1.5*q*q+q+.5,.5*q*q]:[r*r*r/6,(3*q*q*q-6*q*q+4)/6,(3*r*r*r-6*r*r+4)/6,q*q*q/6];
   let v=V();for(let j=0;j<4;j++)v.addScaledVector(p[i+j],b[j]);
   return derivative?v.normalize():v
  }
  return {getPoint:t=>at(t),getTangent:t=>at(t,true)}
 }
 const path=drapeSpline(knots.map(k=>P(k[0],k[1],k[2])),P(-.225,.842+s*.024,-.483));
 const across=drapeSpline(knots.map(k=>P(k[4],k[5],k[6])),P(-.19,1,.08));
 const widths=drapeSpline(knots.map((k,i)=>V(i,k[3],0)),V(-1,.04,0));
 const opal=rgb('91cff9'),rosewater=rgb('ffadd8'),violet=rgb('bda1ff');
 grid(6,80,(u,t)=>{
  const v=t-.013*sin(u*PI)**1.3*t**16;
  const center=path.getPoint(v),axis=path.getTangent(v),L=across.getPoint(v);

  L.addScaledVector(axis,-L.dot(axis)).normalize();
  const N=V().crossVectors(axis,L).multiplyScalar(s);
  const w=widths.getPoint(v).y,q=(2*u-1);
  const fold=.16*sin(PI*u)+.083*sin(2*PI*u+v*11)*sin(u*PI);
  center.addScaledVector(L,q*w).addScaledVector(N,w*fold);
  const base=mix(mix(rosewater,violet,.5+.5*cos(v*10)),opal,.45-.45*cos(15*v));
  return [center,mix(base,white,.21+.32*(1-Math.abs(q))),u,v,-1-v]
 });

}
const geo=new T.BufferGeometry();
for(const [k,v,d] of [['position',data.p,3],['uv',data.uv,2],['dye',data.c,3],['drift',data.weight,1]]){
 geo.setAttribute(k,new T.Float32BufferAttribute(v,d));
}
geo.setIndex(data.i);geo.computeVertexNormals();
geo.computeBoundingSphere();geo.boundingSphere.radius+=.32;
const material=new T.ShaderMaterial({
 name:'Pibo.Organza',vertexShader:vs,fragmentShader:fs,
 uniforms:{time:timer,pace,leftArm,rightArm},side:T.DoubleSide,transparent:true,depthWrite:false
});
const mesh=new T.Mesh(geo,material);
mesh.name='TianyiPibo.Silk';mesh.userData.noMerge=mesh.userData.noBake=1;
mesh.renderOrder=2;group.add(mesh);av.torso.add(group);
let prev=null, disposed=false;
function update(t,moving=!!av.walking&&(av.seat??-1)<0){
 if(disposed)return;
 const dt=prev==null?0:Math.min(.2,Math.max(0,t-prev));prev=t;
 timer.value=t;
 pace.value+=((moving?1:0)-pace.value)*(1-Math.exp(-dt*4.4));
 for(let i=0;i<2;i++){
   const arm=av.arms?.[i],s=i?1:-1;
   const carry=(i?rightArm:leftArm).value;
   if(!arm?.quaternion){carry.set(0,0,0);continue}
   carry.set(0,-.175,.126).applyQuaternion(arm.quaternion);
   carry.x-=s*.052;carry.y+=.145;carry.z-=.16;
 }
}
function dispose(){
 if(disposed)return;
 disposed=true;group.parent?.remove(group);
 geo.dispose();material.dispose();group.clear();
 if(items.get(av)===api)items.delete(av);
}
const api={group,update,dispose};
items.set(av,api);
update(0,false);
return api;
}
function remove(av){items.get(av)?.dispose()}
function sync(T,av,backId){
 if(backId===item.id)return create(T,av);
 remove(av);return null;
}
function tick(av,t,walking){items.get(av)?.update(t,walking)}
root.PrismPibo=Object.freeze({item,create,remove,sync,tick});
})(typeof window==='undefined'?globalThis:window);
