// Jewellery glints, atmospheric particles, moving accents and step trails.
// Atlas labels correspond to the images in embers.webp, read from the upper left.
(function(){
const {sin,cos,PI,pow,abs,max,min}=Math,TAU=PI*2,fract=x=>x-Math.floor(x);
const rnd=i=>fract(sin(54.278*i+3.71032)*5213.23);
function create(T,av,id,atlas,colors){
 const space=new T.Group();space.name='WardrobeFX';av.parts.add(space);
 const tint=new T.Color(colors[0]),warm=new T.Color(colors[1]);
 const particles=new T.BufferGeometry(),count=136;
 const p=new T.BufferAttribute(new Float32Array(count*3),3),f=new T.BufferAttribute(new Float32Array(count*3),3),c=new T.BufferAttribute(new Float32Array(count*3),3);
 const glints=new T.ShaderMaterial({uniforms:{px:{value:550}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`uniform float px;attribute vec3 info,dye;varying vec3 glint,kind;
 void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(px*info.x/(-mv.z),1.,200.);glint=dye;kind=info;}`,
 fragmentShader:`varying vec3 glint,kind;
 void main(){
 vec2 d=abs(2.*gl_PointCoord-1.);float r=dot(d,d);if(r>1.)discard;
 float col=exp(-23.*r)+.42*exp(-6.*r);
 if(kind.z<.5)col+=.72*(exp(-38.*d.x-3.7*d.y)+exp(-38.*d.y-4.1*d.x))*(1.-r);
 if(kind.z>1.5)col=.52*pow(1.-r,3.);
 gl_FragColor=vec4(glint,min(1.,col*kind.y));}`});
 particles.setAttribute('position',p);particles.setAttribute('info',f);particles.setAttribute('dye',c);
 const stars=new T.Points(particles,glints);stars.frustumCulled=false;stars.renderOrder=8;space.add(stars);
 stars.onBeforeRender=(ren,scene,cam)=>glints.uniforms.px.value=ren.domElement.height*cam.projectionMatrix.elements[5]*.5;
 const glyph=id===10;
 const total=[8,9,14,8,6,8,9,8,6,15,12][id];
 const v=new T.BufferGeometry(),loc=new T.BufferAttribute(new Float32Array(12*total),3),uv=new T.BufferAttribute(new Float32Array(8*total),2),params=new T.BufferAttribute(new Float32Array(16*total),4),corners=[],idx=[];
 const magic=new T.ShaderMaterial({uniforms:{map:{value:atlas},hieros:{value:glyph?1:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`attribute vec2 corner;attribute vec4 meta; varying vec2 st;varying float fade;
 void main(){vec4 pos=modelViewMatrix*vec4(position,1.);
 float a=meta.z;
 vec2 d=corner*meta.xy;
 vec2 rot=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
 pos.xy+=rot;gl_Position=projectionMatrix*pos;st=uv;fade=meta.w;}`,
 fragmentShader:`uniform sampler2D map;uniform float hieros;varying vec2 st;varying float fade;
 void main(){ vec4 q=texture2D(map,st);if(q.a<.008)discard;
  if(hieros>.5){
   float amber=mod(floor(st.x*4.)+floor(st.y*3.),2.);
   vec3 halo=mix(vec3(.025,.64,1.),vec3(1.,.39,.015),amber);
   vec3 core=mix(vec3(.49,1.,1.),vec3(1.,.944,.50),amber);
   gl_FragColor=vec4(mix(halo,core,smoothstep(.35,.982,q.a)),smoothstep(0.,.77,q.a)*fade);
  }else gl_FragColor=vec4(q.rgb*1.02+.017,q.a*fade);}`});
 for(let i=0;i<total;i++){
  const k=i*4,im=id===1&&i>=3?11:id===7?3:id===10?i:id===8&&i>1?3:id;
  for(let j=0;j<4;j++){
   const x=j&1,y=j>>1;
   corners.push(x-.5,y-.5);
   uv.setXY(k+j,(im%4+.019+x*.962)/4,1-(Math.floor(im/4)+.019+(1-y)*.962)/3)
  }
  idx.push(k,k+1,k+3,k,k+3,k+2)
 }
 v.setIndex(idx);v.setAttribute('position',loc);v.setAttribute('corner',new T.Float32BufferAttribute(corners,2));v.setAttribute('uv',uv);v.setAttribute('meta',params);
 const moons=new T.Mesh(v,magic);moons.renderOrder=7;moons.frustumCulled=false;space.add(moons);
 const right=new T.Vector3(),eye=new T.Vector3(),inv=new T.Quaternion(),camRot=new T.Quaternion();
 const walkR=[.49,.48,.455,.413,.37,.45,.49,.455,.44,.44,.56][id];
 const sparkAt=(i,x,y,z,diameter,alpha,kind,b)=>{
   p.setXYZ(i,x,y,z);f.setXYZ(i,diameter,alpha,kind);c.setXYZ(i,tint.r+(warm.r-tint.r)*b,tint.g+(warm.g-tint.g)*b,tint.b+(warm.b-tint.b)*b)
 };
 const projected=new Float32Array(3*total);
 let prev=0,pace=0;
 function tick(t,step,moving,cam){
   if(!space.visible)return;
   const dt=max(0,min(t-prev,.2));prev=t;pace+=(+moving-pace)*(1-Math.exp(-dt*4));
   space.getWorldQuaternion(inv);inv.invert();cam.getWorldQuaternion(camRot);
   right.set(1,0,0).applyQuaternion(camRot).applyQuaternion(inv);
   eye.set(0,0,1).applyQuaternion(camRot).applyQuaternion(inv);
   for(let i=0;i<total;i++){
    let a=rnd(7*i+1),b=rnd(7*i+2),l=rnd(i+3),q=fract(i/total+t*(.107+.045*b)),ang=a*TAU+t*(.72+.21*l);
    let radius=walkR+.18*l,x=radius*sin(ang),z=radius*cos(ang),y=.23+b*.79+.1*sin(t*1.9+i*4),size=.079+.055*a,rot=.52*sin(i+t*1.24),alpha=.94,flip=1;
    if(glyph){
      // Staggered solar orbits. Use the camera basis so each inscription remains upright.
      const high=i%2;
      ang=TAU*i/total+.42*t+.108*sin(.83*t+i);
      radius=.627+.046*cos(.92*t+2.8*i);
      x=radius*sin(ang);z=radius*cos(ang);
      y=.444+.669*high+.24*sin(ang*2+.74+high)+.069*sin(1.3*t+.8*i);
      rot=.092*sin(t+i);size=(.185+.046*b)*(.935+.087*cos(t*1.34+i));alpha=.885+.115*cos(2.33*t+1.39*i);
    }else if(id===1&&i<3||id===4&&i<2||id===6){
      const speed=(i%2?-1:1)*(id===4?1.20:id===6?.82:1.04);
      ang=TAU*i/(id===4?2:id===1?3:total)+speed*t+.38;
      x=radius*sin(ang);z=radius*cos(ang);
      y=.34+(.34+.28*i)%(.76)+.103*sin(ang*2)+.066*sin(t*(id===6?3.5:1.04)+i);
      const dx=(cos(ang)*right.x-sin(ang)*right.z)*speed*radius,dy=.206*cos(2*ang)*speed+.07*cos(t+i);
      flip=(dx<0?-1:1)*(.35+.65*min(1,abs(dx)*2.2));
      rot=(dx<0?-1:1)*Math.atan2(dy,abs(dx)+.26);
      size=id===4?.156:id===1?.15+.05*l:.058+.031*l;
    }else if(id===0||id===1||id===2||id===5||id===7||id===9){
      const rising=id===1||id===0;
      q=fract(q+.14*b);alpha=.985*min(1,6.5*min(q,1-q));
      y=.07+(rising?q:1-q)*(1.10+.22*l);
      ang=a*TAU+t*(.24+.36*b)+.25*sin(4*q+i);
      x=radius*sin(ang);z=radius*cos(ang);
      rot=sin(.94*t+3*i)*.67+q*(id===9?.74:1.8)+a*2.4;
      size=([.10,.054,.063,0,0,.085,0,.058,0,.053][id])*(.84+.67*l);
      if(id===1)alpha*=.62;if(id===2||id===7)flip=.42+.58*abs(cos(t*2+i*1.6));
    }else if(id===3||id===8){
      ang=TAU*i/total+t*(id===3?.44:.72);
      y=.56+.35*sin(ang+.44)+.034*cos(t*1.9+i);
      x=sin(ang)*.541;z=cos(ang)*.541;rot=.18*sin(i+t);
      size=id===8&&i<2?.154:i%3?.061:.104;
    }else{
      y=.11+.89*q;alpha=min(1,min(q,1-q)*7);
      x=.44*sin(ang);z=.44*cos(ang);size=.052
    }
    const depth=x*eye.x+z*eye.z,horiz=abs(x*right.x+z*right.z);
    if(glyph){
      if(depth>0)alpha*=max(0,min(1,(horiz-.302)/.15));
      const dx=(x*right.x+z*right.z)/(1-depth*.267);
      const dy=(y-.79-depth*eye.y)/(1-depth*.267);
      for(let j=0;j<i*3;j+=3){
        if(projected[j+2]<.2)continue;
        const d=(dx-projected[j])**2+(dy-projected[j+1])**2;
        alpha*=max(0,min(1,(d-.007)/.025))
      }
      projected[i*3]=dx;projected[i*3+1]=dy;projected[i*3+2]=alpha
    }
    if(depth>0&&horiz<.32&&y>.57)alpha*=max(.015,min(1,(horiz-.215)/.105));
    if(depth>0&&horiz<.23&&y<.57)alpha*=.35+.65*(horiz/.23);
    for(let j=0;j<4;j++){loc.setXYZ(i*4+j,x,y,z);params.setXYZW(i*4+j,size*flip,size,rot,alpha)}
    sparkAt(i,x,y,z,size*1.52,alpha*(id===6?.83:glyph?.69:.39),2,glyph?((i+Math.floor(i/4))%2):i%3*.37);
   }
   for(let i=total;i<count;i++){
    let u=rnd(i*2.4),b=rnd(i*5.6),l=rnd(i*1.046),q=fract(l+t*(.126+.125*u)),w=t*(.36+b*.25)+l*TAU;
    const eyeSpark=pow(max(0,sin(t*(1.8+2.5*u)+b*37)),7);
    if(i<69){
      const radius=(walkR-.08)+.25*b;
      const y=.044+1.02*q,alpha=min(1,min(q,1-q)*6.3);
      const x=radius*cos(w),z=radius*sin(w);
      const front=x*eye.x+z*eye.z>0&&y>.73&&abs(x*right.x+z*right.z)<.26;
      sparkAt(i,x,y,z,.019+.07*eyeSpark,front?.03:(.17+.93*eyeSpark)*alpha,i%3?0:1,b)
    }else if(i<93){
      const r=.193+.133*(1-u),h=.18+u*.485;
      sparkAt(i,r*sin(l*TAU),h,r*cos(l*TAU),.018+.081*eyeSpark,.13+eyeSpark,0,.55+.45*b)
    }else if(i<119){
      const j=fract(.66*t+l),s=i%2?1:-1;
      sparkAt(i,s*(.123+j*.36*b),.061+j*(.12+u*.23),-.11-j*.83,.047+.088*b,pace*(1-j)*1.27,i%2,b)
    }else{
      const h=fract(t*.77+l),s=i%2?1:-1;
      sparkAt(i,s*(.12+.24*h)+.065*sin(12*h+u*TAU),.09+.081*h+.08*b,-.18-h*.66,.23+.17*b,pace*(1-h)*.38,2,b)
    }
   }
   for(let a of [p,f,c,loc,params])a.needsUpdate=true;
 }
 return {group:space,update:tick,dispose(){space.parent?.remove(space);particles.dispose();glints.dispose();magic.dispose();v.dispose()}}
}
window.AtelierFX={create};
})();
