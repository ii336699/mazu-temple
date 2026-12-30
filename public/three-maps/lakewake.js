/* 太液荷風的水紋：船頭和鴨子後面會拖出人字形的水波，槳下水、鴨子轉身會推出一圈一圈的漣漪。
   只畫在水面上，不碰原本的水。每幀更新一次頂點，沒有貼圖。 */
window.LakeWake=(()=>{
const T=THREE,{sin,cos,PI,min,max,hypot,floor,random}=Math,NP=26,ARC=6,NR=34,SEG=36;let Y=.034;
let sc=null,wake=null,rings=null,src=new Map(),pool=[],own=new Set();
const mat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'attribute float ink;varying float v;varying float d;void main(){v=ink;vec4 p=modelViewMatrix*vec4(position,1.);d=length(p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying float v;varying float d;void main(){float a=abs(v)*(1.-smoothstep(16.,42.,d));if(a<.004)discard;gl_FragColor=v>0.?vec4(.95,.97,.86,a):vec4(.10,.23,.19,a);}'});
/* 每一條水波的橫切面：外側透明、亮的波峰、內側一點暗的波谷 */
const PROF=[[-1,0],[-.35,1],[.1,.12],[.45,-.55],[1,0]],PN=PROF.length;
const make=(rows,strips)=>{const g=new T.BufferGeometry(),n=rows*strips*PN,ix=[];g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('ink',new T.Float32BufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage));for(let s=0;s<strips;s++)for(let i=0;i<rows-1;i++)for(let k=0;k<PN-1;k++){const a=(s*rows+i)*PN+k,b=a+PN;ix.push(a,b,a+1,a+1,b,b+1)}g.setIndex(ix);const m=new T.Mesh(g,mat());m.frustumCulled=false;m.renderOrder=6;m.layers.set(1);return m};
const MAXS=9,STR=2+ARC;
function attach(scene,y=.034){Y=y;if(sc===scene)return;drop();sc=scene;wake=make(NP,MAXS*STR);wake.name='船與鴨的水波';rings=make(SEG+1,NR);rings.name='漣漪';scene.add(wake,rings);src=new Map();pool=[]}
function drop(){for(const m of [wake,rings])if(m){m.parent?.remove(m);m.geometry.dispose();m.material.dispose()}wake=rings=sc=null}
const ring=(x,z,r=.12,v=.7,life=2.2,a=.5)=>{if(pool.length>=NR)pool.shift();pool.push({x,z,r,v,life,a,t:0})};
let pw,iw,vi;
const put=(x,z,nx,nz,half,amp)=>{for(let k=0;k<PN;k++){const o=vi*3;pw[o]=x+nx*half*PROF[k][0];pw[o+1]=Y;pw[o+2]=z+nz*half*PROF[k][0];iw[vi]=PROF[k][1]*amp;vi++}};
/* 船的 fx、fz 跟船頭；鴨子沒有提供朝向，沿用位移推算。 */
function frame(dt,list){if(!sc)return;dt=min(.1,dt);const seen=new Set();
 for(const s of list){seen.add(s.id);let q=src.get(s.id);if(!q){q={h:[],x:s.x,z:s.z,v:0,a:0,still:random()*2,dx:0,dz:1};src.set(s.id,q)}const mx=s.x-q.x,mz=s.z-q.z,d=hypot(mx,mz);if(d>3){q.h=[];q.x=s.x;q.z=s.z;continue}q.v+=((dt?d/dt:0)-q.v)*min(1,dt*5);if(Number.isFinite(s.fx)&&Number.isFinite(s.fz)){q.dx=s.fx;q.dz=s.fz}else if(d>.0004){const k=min(1,dt*9);q.dx+=(mx/d-q.dx)*k;q.dz+=(mz/d-q.dz)*k;const l=hypot(q.dx,q.dz)||1;q.dx/=l;q.dz/=l}q.x=s.x;q.z=s.z;for(const p of q.h)p.t+=dt;q.h=q.h.filter(p=>p.t<s.life);
  const go=min(1,q.v/(s.size>.8?1.6:.7)),L=q.h[0];if(q.v>.12&&(!L||hypot(L.x-s.x-q.dx*s.bow,L.z-s.z-q.dz*s.bow)>.13+.17*s.size)){q.h.unshift({x:s.x+q.dx*s.bow,z:s.z+q.dz*s.bow,nx:-q.dz,nz:q.dx,dx:q.dx,dz:q.dz,t:0,g:go});if(q.h.length>NP-1)q.h.pop()}
  q.s=s;q.still-=dt*(q.v<.2?1:0);if(q.still<0){q.still=1.5+random()*1.6;ring(s.x,s.z,.16+.5*s.size,.34+.2*s.size,2.4,.32)}}
 for(const k of [...src.keys()])if(!seen.has(k))src.delete(k);
 pw=wake.geometry.attributes.position.array;iw=wake.geometry.attributes.ink.array;vi=0;iw.fill(0);let n=0;
 for(const q of src.values()){if(n++>=MAXS)break;const s=q.s,h=q.h;if(!s||h.length<2){vi+=NP*STR*PN;continue}const wid=p=>.10+.34*s.size+s.spread*p.t,fade=p=>p.g*(1-p.t/s.life)**1.3*(.35+.65*min(1,p.t*4));
  for(const e of [-1,1])for(let i=0;i<NP;i++){const p=h[min(i,h.length-1)],w=wid(p),j=.05*s.size*sin(p.t*7+i*1.3);put(p.x+p.nx*e*(w+j),p.z+p.nz*e*(w+j),p.nx*e,p.nz*e,.055+.05*s.size+.045*p.t,i<h.length?fade(p)*.62:0)}
  /* 兩條人字波之間，一道一道往外彎的橫波 */
  for(let a=0;a<ARC;a++){const p=h[1+a*4];for(let i=0;i<NP;i++){if(!p){vi+=PN;continue}const u=i/(NP-1)*2-1,w=wid(p)*.93,b=(1-u*u)*w*.42;put(p.x+p.nx*u*w-p.dx*b,p.z+p.nz*u*w-p.dz*b,-p.dx,-p.dz,.04+.03*s.size+.03*p.t,fade(p)*.42*(1-u*u*.5))}}}
 for(const a of ['position','ink'])wake.geometry.attributes[a].needsUpdate=true;wake.geometry.setDrawRange(0,min(n,MAXS)*STR*(NP-1)*(PN-1)*6);
 pw=rings.geometry.attributes.position.array;iw=rings.geometry.attributes.ink.array;vi=0;for(const r of pool)r.t+=dt;pool=pool.filter(r=>r.t<r.life);for(const r of pool){const R=r.r+r.v*r.t*(1-.18*r.t/r.life),f=(1-r.t/r.life)**1.4*r.a*min(1,r.t*6);for(let i=0;i<=SEG;i++){const a=i/SEG*2*PI,c=cos(a),s=sin(a),j=1+.02*sin(a*5+r.x*9);put(r.x+c*R*j,r.z+s*R*j,c,s,.05+.05*r.t,f)}}
 for(const a of ['position','ink'])rings.geometry.attributes[a].needsUpdate=true;rings.geometry.setDrawRange(0,pool.length*SEG*(PN-1)*6)}
return {attach,frame,ring,drop,get scene(){return sc},get src(){return src}}})();
