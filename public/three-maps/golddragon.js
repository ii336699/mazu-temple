/* 龍魚＝亮面金龍（主委 12/26 19:37「龍魚直接換成亮面金龍就好」）。模型 models/cl-s10-gold.glb，游動、反光、金色粒子都在 GoldenDragonFX。
   所有地圖用 LakeFolk.make('dragonfish') 拿到的都是牠：長 6.5、頭朝 +Z；每一格呼叫 G.userData.swim(秒) 讓牠游，用完 G.userData.dispose()。 */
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
 const dims=new T.Vector2()
 function update(t){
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
/* bytes：glb 的內容（folk.js 抓好、共用一份）；每一條各自解開，因為游動會改到點的位置 */
return {make:(bytes,renderer)=>new Promise((ok,no)=>new T.GLTFLoader().parse(bytes,'',ok,no)).then(a=>{const g=GoldenDragonFX(T,a.scene,renderer);g.root.rotation.y=PI/2;g.root.scale.setScalar(6.5);g.update(0);return g})};
})();
