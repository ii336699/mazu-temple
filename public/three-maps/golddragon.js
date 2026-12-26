/* 龍魚＝亮面金龍（主委 12/26 19:37「龍魚直接換成亮面金龍就好」）。模型 models/cl-s10-gold.glb，游動、反光、金色粒子都在 GoldenDragonFX。
   所有地圖用 LakeFolk.make('dragonfish') 拿到的都是牠：長 6.5、頭朝 +Z；每一格呼叫 G.userData.swim(秒) 讓牠游，用完 G.userData.dispose()。
   跳出水面、探頭要用 G.userData.swim(秒,{spine})：身體從頭到尾一段一段照 spine 給的位置和方向擺，才會彎，不會像一根木頭（主委 12/27 01:39）。現成的兩種：LakeGold.leap()、LakeGold.peek()。 */
window.LakeGold=(()=>{
const T=THREE,PI=Math.PI;
// THREE r128. Pass an independently loaded scene, with no parent transform baked in.
function GoldenDragonFX(T,model,renderer){
 const root=new T.Group(),body=new T.Group();root.add(body);body.add(model);model.position.y=-.118
 const mesh=model.getObjectByProperty('isMesh',true),mat=mesh.material,pos=mesh.geometry.attributes.position,p0=pos.array.slice()
 const w=512,h=256,data=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=j/h,strip=(a,b,c,d)=>Math.exp(-(((u-a)/c)**4+((v-b)/d)**4))
  let key=4*strip(.72,.69,.24,.055)+2.6*strip(.24,.75,.21,.085)+3*strip(.58,.46,.025,.17)+1.7*strip(.89,.4,.024,.14)
  let gold=2*strip(.72,.28,.23,.034)+1.7*strip(.18,.38,.19,.045)
  const l=.12+.46*v+key
  data.set([l+gold,l*.97+.57*gold,l*.94+.21*gold,1],4*(j*w+i))
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);tex.needsUpdate=true
 const gen=new T.PMREMGenerator(renderer),env=gen.fromEquirectangular(tex);gen.dispose();tex.dispose()
 mat.envMap=env.texture;mat.envMapIntensity=1.08;mat.needsUpdate=true
 let seed=1826;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const N=115,g=new T.BufferGeometry(),a=new Float32Array(N*3),params=new Float32Array(N*3)
 const seeds=Array.from({length:N},(_,i)=>[rnd(),rnd(),rnd(),rnd(),rnd(),rnd()])
 g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('traits',new T.BufferAttribute(params,3))
 const sm=new T.ShaderMaterial({uniforms:{factor:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 traits;varying vec3 p;uniform float factor;void main(){p=traits;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(traits.x*factor*projectionMatrix[1][1]*length(modelMatrix[0].xyz)/(gl_Position.w),1.,60.);}`,
 fragmentShader:`varying vec3 p;void main(){vec2 v=abs(gl_PointCoord-.5)*2.;float d=length(v);float z=exp(-d*d*4.)*.28+exp(-d*d*38.)*1.6+p.z*pow(max(0.,1.-min(v.x,v.y)*15.),3.)*max(0.,1.-d);gl_FragColor=vec4(mix(vec3(1.,.52,.055),vec3(1.,.98,.66),max(0.,1.-d*4.)),p.y*z*smoothstep(0.,.18,1.-d));}`})
 const fx=new T.Points(g,sm);fx.frustumCulled=false;root.add(fx)
 const dims=new T.Vector2(),nor=mesh.geometry.attributes.normal,n0=nor.array.slice(),CY=.118,F=[0,0,1,0,0,0,0];let posed=false
 /* 一段身體：spine(q) 給 [前後, 高低, 往尾巴的方向 x, y, 左右甩多少, 甩的斜度, 側翻]，q＝0 頭～1 尾巴；單位都是「一條魚長」 */
 const put=(q,y,z,o,out,k)=>{F[4]=F[5]=F[6]=0;o.spine(q,F);const [cx,cy,tx,ty,w,s,r]=F,c=Math.cos(r),e=Math.sin(r),v=y*c-z*e,u=y*e+z*c,l=1/Math.sqrt(1+s*s);out[k]=cx-ty*v-tx*s*l*u;out[k+1]=cy+tx*v-ty*s*l*u;out[k+2]=w+l*u}
 const sp=new Float32Array(65*7);
 function pose(t,o){body.position.y=0;body.rotation.set(0,0,0);posed=true
  for(let i=0;i<65;i++){F[4]=F[5]=F[6]=0;o.spine(i/64,F);for(let j=0;j<7;j++)sp[i*7+j]=F[j]}
  for(let k=0;k<p0.length;k+=3){const g=Math.max(0,Math.min(63.999,(p0[k]+.5)*64)),i=g|0,f=g-i,a=i*7,b=a+7,m=j=>sp[a+j]+(sp[b+j]-sp[a+j])*f
   let tx=m(2),ty=m(3);const h=1/Math.hypot(tx,ty),s=m(5),r=m(6),l=1/Math.sqrt(1+s*s),c=Math.cos(r),e=Math.sin(r),y=p0[k+1]-CY,z=p0[k+2],v=y*c-z*e,u=y*e+z*c;tx*=h;ty*=h
   pos.array[k]=m(0)-ty*v-tx*s*l*u;pos.array[k+1]=m(1)+CY+tx*v-ty*s*l*u;pos.array[k+2]=m(4)+l*u
   const nx=n0[k],ny=n0[k+1]*c-n0[k+2]*e,nz=n0[k+1]*e+n0[k+2]*c,p=l*nx-s*l*nz
   nor.array[k]=tx*p-ty*ny;nor.array[k+1]=ty*p+tx*ny;nor.array[k+2]=s*l*nx+l*nz}
  pos.needsUpdate=nor.needsUpdate=true;sm.uniforms.factor.value=renderer.getDrawingBufferSize(dims).y*.5
  seeds.forEach(([s,b,c,d,e,f],i)=>{const age=(s+t*(.38+.45*b))%1,tail=i%3===0,q=(tail?.79+.19*d:.11+.78*d)+age*(.13+.16*e);put(q,(c>.5?1:-1)*(.035+Math.abs(c-.5)*.1)+(f-.6)*age*.24,.19*(e-.39),o,a,3*i);const tw=.5+.5*Math.sin(t*(4+6*f)+i*7);params.set([(i%9===0?.034:.007+.014*b)*(.7+.5*tw),Math.sin(age*Math.PI)*(.62+tw),i%9===0?1:0],3*i)})
  g.attributes.position.needsUpdate=g.attributes.traits.needsUpdate=true}
 function update(t,o){
  if(o&&o.spine)return pose(t,o)
  if(posed){posed=false;nor.array.set(n0);nor.needsUpdate=true;for(let k=0;k<p0.length;k+=3)pos.array[k]=p0[k]}
  body.position.y=.012*Math.sin(1.8*t);body.rotation.y=.095*Math.sin(t*1.6);body.rotation.z=.025*Math.sin(t*1.9)
  for(let k=0;k<p0.length;k+=3){
   let x=p0[k],q=x+.5
   pos.array[k+2]=p0[k+2]+.116*q*q*Math.sin(4*t-6*q)
   pos.array[k+1]=p0[k+1]+.011*q*Math.sin(3*t-6*q)
  }
  pos.needsUpdate=true;sm.uniforms.factor.value=renderer.getDrawingBufferSize(dims).y*.5
  seeds.forEach(([s,b,c,d,e,f],i)=>{
   let age=(s+t*(.38+.45*b))%1,tail=i%3===0,x=tail?.29+.19*d:-.39+.78*d
   let y=(c>.5?1:-1)*(.035+Math.abs(c-.5)*.1)
   a.set([x+age*(.13+.16*e),y+.012*Math.sin(t*1.8)+(f-.39)*age*.24+.012*Math.sin(t*2+i),.19*(e-.39)+.11*(x+.5)**2*Math.sin(4*t-6*(x+.5))],3*i)
   const tw=.5+.5*Math.sin(t*(4+6*f)+i*7)
   params.set([(i%9===0?.034:.007+.014*b)*(.7+.5*tw),Math.sin(age*Math.PI)*(.62+tw),i%9===0?1:0],3*i)
  })
  g.attributes.position.needsUpdate=g.attributes.traits.needsUpdate=true
 }
 return {root,update,particles:fx,dispose(){root.parent?.remove(root);g.dispose();sm.dispose();env.dispose();mat.map?.dispose();mat.dispose();mesh.geometry.dispose()}}
}
/* 跳出水面：頭沿著一道弧線走，身體一段一段跟在後面，整條繞過去；尾巴最後才離開水。
   w＝跨多遠、h＝跳多高、dip＝起點在水面下多深、L＝魚身長（公尺）。at(秒) 之後 spine 給 swim 用，head／tail＝頭尾走到弧線的哪裡（0 出水、1 入水） */
function leap({w=11,h=5,dip=.6,L=8.8,v=8.2}={}){const N=600,A=-1.6,B=3.0,U=i=>A+(B-A)*i/N,P=u=>[w*u,u<-.5?-dip-h-(-.5-u)*h*3:u>1.5?-dip-h-(u-1.5)*h*3:-dip+h*Math.sin(Math.PI*u)],S=new Float32Array(N+1);for(let i=1;i<=N;i++){const a=P(U(i-1)),b=P(U(i));S[i]=S[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1])}
 const uOf=s=>{let a=0,b=N;if(s<=0)return A;if(s>=S[N])return B;while(b-a>1){const m=(a+b)>>1;S[m]<=s?a=m:b=m}return U(a+(s-S[a])/(S[b]-S[a]||1))},sOf=u=>{const i=Math.max(0,Math.min(N-1,(u-A)/(B-A)*N)),k=i|0;return S[k]+(S[k+1]-S[k])*(i-k)};
 let s=sOf(0)-.3,t=0,pw=1;const R={head:0,tail:-1,done:false,P,/* 現在頭在哪（給水花、鏡頭） */get at(){return P(R.head)},step(dt){t+=dt;R.head=uOf(s);/* 到最高的時候慢一點，看得清楚 */s+=dt*v*(1-.42*Math.exp(-(((R.head-.62)/.34)**2)));R.tail=uOf(s-L);R.done=R.tail>1.04;pw=1+.5*Math.sin(t*2.1)},
  spine(q,o){const a=P(uOf(s-q*L)),b=P(uOf(s-q*L-.06*L)),x=b[0]-a[0],y=b[1]-a[1],n=Math.hypot(x,y)||1,k=.05+.95*q,ph=t*10.5-q*7.2,am=.080*k*(.8+.35*pw);o[0]=-a[0]/L;o[1]=a[1]/L;o[2]=-x/n;o[3]=y/n;o[4]=am*Math.sin(ph);o[5]=-am*7.2*Math.cos(ph)+.076*(.8+.35*pw)*Math.sin(ph);o[6]=.42*Math.sin(t*2.6-q*3.1)}};return R}
/* 從水裡探頭：脖子彎彎的，身體在水裡撐著，頭會左右看、上下點。up 0～1＝探出來多少 */
function peek(){let t=0,up=0;return {step(dt,u){t+=dt;up=u},spine(q,o){/* 從尾巴那頭往上疊：水裡是直的，出水以後往前彎 */const Q=.82,n=16,a=x=>{const f=Math.max(0,Math.min(1,(.52-x)/.36));return -1.36+f*f*(3-2*f)*(1.10+.14*Math.sin(t*1.9))-.07*Math.sin(t*2.7-x*5)};let X=0,Y=-.66+.68*up;const step=(Q-q)/n;for(let i=0;i<n;i++){const z=a(Q-(i+.5)*step);X-=Math.cos(z)*step;Y-=Math.sin(z)*step}const z=a(q);o[0]=X;o[1]=Y;o[2]=Math.cos(z);o[3]=Math.sin(z);const f=Math.max(0,1-q/Q),sw=.13*Math.sin(t*1.45)+.03*Math.sin(t*3.3-q*6);o[4]=sw*f*f;o[5]=-2*sw*f/Q;o[6]=.20*Math.sin(t*1.45+.6)*f}}}
/* bytes：glb 的內容（folk.js 抓好、共用一份）；每一條各自解開，因為游動會改到點的位置 */
return {leap,peek,make:(bytes,renderer)=>new Promise((ok,no)=>new T.GLTFLoader().parse(bytes,'',ok,no)).then(a=>{const g=GoldenDragonFX(T,a.scene,renderer);g.root.rotation.y=PI/2;g.root.scale.setScalar(6.5);g.update(0);return g})};
})();
