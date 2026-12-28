(()=>{"use strict";
// 短煙火。每發確定位置後都留在原地。尾跡、光芯與星粉共用一份緩衝及一次繪製。
function createRevelryFX(T,root,low){
  const cap=low?3:5, sparks=low?66:110, cuts=low?5:8;
  const verts=(cuts+1)*2+4, count=cap*sparks*verts, stride=14;
  const data=new T.InterleavedBuffer(new Float32Array(count*stride),stride);
  data.setUsage(T.DynamicDrawUsage);
  const geom=new T.BufferGeometry(),uv=new Float32Array(2*count),idx=[];
  for(let i=0;i<count;i+=verts){
    for(let j=0;j<verts;j++){
      uv[(i+j)*2]=(j&1)?1:-1;
      uv[(i+j)*2+1]=j<verts-4?(j>>1)/cuts:j<verts-2?2:4;
    }
    for(let j=0;j<=verts-4;j+=2){
      if(j===verts-6)continue;
      const a=i+j; idx.push(a,a+1,a+2,a+1,a+3,a+2);
    }
  }
  geom.setAttribute('uv',new T.BufferAttribute(uv,2)); geom.setIndex(idx);
  const attr=(k,n,o)=>geom.setAttribute(k,new T.InterleavedBufferAttribute(data,n,o));
  attr('position',3,0);attr('nyDir',4,3);attr('nyLife',4,7);attr('nyColor',3,11);
  const size=new T.Vector2(1280,720);
  const uniforms={nyTime:{value:0},nyNight:{value:0},nyScreen:{value:size}};
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,
    blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,
    blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,
    vertexShader:`
    uniform float nyTime;
    uniform vec2 nyScreen;
    attribute vec4 nyDir,nyLife;
    attribute vec3 nyColor;
    varying vec3 vTint;
    varying vec2 vXY;
    varying float vFade;
    varying float vHead;
    void main(){
      float age=nyTime-nyLife.x;
      float duration=nyLife.y;
      if(age<0.0||age>=duration){gl_Position=vec4(2.,2.,0.,1.);return;}
      float r=age/duration;
      bool rise=nyLife.z<0.;
      bool head=uv.y>1.;
      float u=head?0.:uv.y;
      float t=clamp(r-u*abs(nyLife.z),0.,1.);
      float p=rise ? t*(1.47-.47*t) : 1.14*(1.-exp(-2.12*t));
      float f=rise ? 1.47-.94*t : 2.4168*exp(-2.12*t);
      vec3 pos=position+nyDir.xyz*p;
      vec3 tangent=nyDir.xyz*f;
      pos.y-=nyDir.w*t*t;
      tangent.y-=nyDir.w*t*2.;
      vec4 view=modelViewMatrix*vec4(pos,1.);
      float fade=1.-smoothstep(rise?.90:.42,1.,r);
      float nearK=smoothstep(.4,2.8,-view.z);
      float px=nyLife.w*clamp(nyScreen.y/740.,.79,1.9);
      vec4 clip=projectionMatrix*view;
      vec2 ofs;
      if(head){
        vec2 q=vec2(uv.x,uv.y-3.);
        ofs=q*px*(3.05+1.55*fade);
        vXY=q;
      }else{
        vec3 a=mat3(modelViewMatrix)*tangent;
        vec2 n=vec2(-a.y,a.x)+vec2(-view.y,view.x)*a.z/max(.1,-view.z);
        ofs=n*inversesqrt(max(.0001,dot(n,n)))*uv.x*px*(1.25-u*.82);
        vXY=uv;
      }
      clip.xy+=2.*ofs*clip.w/nyScreen;
      gl_Position=clip;
      vHead=head?1.:0.;
      vTint=nyColor;
      vFade=nearK*fade*(rise?1.:smoothstep(.0,.035,r));
    }`,
    fragmentShader:`
    uniform float nyNight;
    varying vec3 vTint;
    varying vec2 vXY;
    varying float vFade;
    varying float vHead;
    void main(){
      vec2 q=abs(vXY);
      float e,core;
      if(vHead>.5){
        float d=dot(q,q);
        core=exp(-d*120.);
        float glint=exp(-min(q.x,q.y)*28.-d*4.);
        e=(.35*exp(-d*3.8)+.72*exp(-d*23.)+.30*glint)*(1.-smoothstep(.56,1.,d));
      }else{
        core=.42*exp(-15.*q.x*q.x);
        e=(.87*exp(-q.x*q.x*3.4))*(1.-q.y)*(1.-q.y*.42);
      }
      float gain=vFade*e;
      vec3 c=mix(vTint,vec3(1.,.965,.80),core*.92);
      gl_FragColor=vec4(c*gain*mix(.96,1.23,nyNight),min(1.,gain)*mix(.98,.36,nyNight));
    }`
  });
  mat.userData.noSnow=1;const mesh=new T.Mesh(geom,mat);mesh.raycast=()=>{};
  mesh.name='星河迎新・短煙火'; mesh.frustumCulled=false;mesh.renderOrder=11;
  Object.assign(mesh.userData,{mapKeep:1,noMerge:1,noBuild:1,noPick:1});
  mesh.onBeforeRender=r=>r.getDrawingBufferSize(size);
  root.add(mesh);
  const C=new T.Vector3(),U=new T.Vector3(),R=new T.Vector3(),V=new T.Vector3();
  const palettes=[
    [0xff5483,0xffcd54,0xffefae],[0x31dbff,0xffc852,0x9d83ff],
    [0xffb340,0xffed97,0xff7746],[0xbd85ff,0xff86cf,0xffdc7c],
    [0x44eedc,0x67b4ff,0xffd875],[0xff5268,0xfba450,0xfff8c3]
  ];
  const tau=Math.PI*2,random=Math.random;
  let clock=0,next=0,until=0,slot=0,serial=0,show=false,side=1,originX,originZ;
  function reset(){
    clock=0; next=.12;until=0;slot=0;show=false;originX=originZ=undefined;
    mesh.visible=false;data.array.fill(0); data.needsUpdate=true;
  }
  function volley(cam,x,y,z,finale){
    // 在鏡頭左右取一個世界座標，窄螢幕縮小花球，俯角越大發射位置越近。
    const pe=cam.projectionMatrix.elements, q=cam.quaternion, cp=cam.position;
    const invX=1/Math.abs(pe[0]),invY=1/Math.abs(pe[5]);
    side*=-1;
    const sx=side*(.39+.24*random()),sy=.38+.22*random();
    C.set((sx+pe[8])*invX,(sy+pe[9])*invY,-1).applyQuaternion(q);
    const h=cp.y-y;
    const dist=Math.min(30,Math.hypot(cp.x-x,cp.z-z)+10+random()*8);
    let dep=dist;
    if(C.y<-.01)dep=Math.min(dep,Math.max(2.1,Math.min(Math.max(4.8,(h-3.4)/-C.y),(h-1.7)/-C.y)));
    if(C.y>.08)dep=Math.min(dep,Math.max(7,(15-h)/C.y));
    C.multiplyScalar(dep).add(cp);
    const scale=Math.min(4.1,Math.min(invX,invY)*dep*(.24+.061*random()));
    // 升空的引線與兩側火星
    const launch=finale?.43:.51+random()*.18;
    const birth=clock+launch, up=Math.min(7,Math.max(.7,C.y-y-.7),scale*3.1);
    const hue=palettes[(serial*5+(random()*3|0))%palettes.length],shape=[0,1,0,2,3,1,0,3][serial%8];
    serial++;
    let p=slot*sparks*verts*stride;
    slot=(slot+1)%cap;
    const add=(x0,y0,z0,dx,dy,dz,g,t0,life,trail,w,c)=>{
      const b=data.array,red=(c>>16)/255,green=((c>>8)&255)/255,blue=(c&255)/255;
      for(let i=0;i<verts;i++){
        b[p++]=x0;b[p++]=y0;b[p++]=z0;b[p++]=dx;b[p++]=dy;b[p++]=dz;b[p++]=g;
        b[p++]=t0;b[p++]=life;b[p++]=trail;b[p++]=w;b[p++]=red;b[p++]=green;b[p++]=blue;
      }
    };
    const drift=scale*(random()-.5)*.65;
    for(let i=0;i<6;i++){
      const a=tau*i/5, e=i?scale*(.025+.08*random()):0;
      add(C.x-drift+e*Math.cos(a),C.y-up,C.z+e*Math.sin(a),drift,up,0,0,clock,launch*(1-i*.024),i?-.20:-.45,i?.79:2.52,i?0xff9f44:0xffdc75);
    }
    R.set(1,0,0).applyQuaternion(q); U.set(0,1,0).applyQuaternion(q);
    const n=low?42:72,spin=random()*tau;
    for(let i=0;i<sparks-6;i++){
      const dust=i>=n, a=tau*i/n, rad=scale*(.88+.13*random());
      let col=hue[i%5===0?2:0],life=1.1+random()*.38,fall=.49,tail=.31,w=1.58+random()*.45;
      if(dust||shape===0){
        // 金芯菊，內圈金色星粉比外圈晚熄滅
        const f=dust?random()*2-1:(i+.5)*2/n-1;
        const k=Math.sqrt(1-f*f),b=i*2.399963+spin;
        V.set(k*Math.cos(b),f,k*Math.sin(b)).multiplyScalar(rad*(dust?.23+.54*random():1));
        if(dust){col=hue[1];life=1.48+random()*.35;fall=.68;tail=.12;w=.86+random()*.48;}
        else if(i%3===2)col=hue[1];
      }else if(shape===1){
        // 雙層光輪
        const k=i%3===0?.51:1;
        V.copy(R).multiplyScalar(Math.cos(a+spin)).addScaledVector(U,Math.sin(a+spin)).multiplyScalar(scale*k);
        col=k<1?hue[1]:(i%2?hue[2]:hue[0]);fall=.34;life=1.42;tail=.20;
      }else if(shape===2){
        // 五芒星
        const f=i*10/n,j=Math.floor(f),m=f-j,h0=Math.PI*.5+j*Math.PI*.2,h1=h0+Math.PI*.2;
        const r0=(1-m)*(j%2?.46:1),r1=m*(j%2?1:.46);
        V.copy(R).multiplyScalar(Math.cos(h0)*r0+Math.cos(h1)*r1)
          .addScaledVector(U,Math.sin(h0)*r0+Math.sin(h1)*r1).multiplyScalar(scale);
        col=i%2?0xffdf65:hue[1];life=1.35;fall=.26;tail=.19;
      }else{
        // 金柳，彎曲的長尾
        const b=spin+tau*(i%12)/12+(random()-.5)*.075;
        V.set(Math.cos(b),.51+(i%4)*.18+random()*.12,Math.sin(b)).multiplyScalar(rad*.83);
        col=i%4===0?hue[0]:0xffc661;tail=.49;life=1.87;fall=1.38;w=1.14+random()*.58;
      }
      add(C.x,C.y,C.z,V.x,V.y,V.z,fall*scale,birth+(dust?.04+random()*.21:0),life,tail,w,col);
    }
    data.needsUpdate=true;until=birth+2.1;
  }
  function tick(dt,time,camera,x,y,z,night,finale){
    if(originX!=null&&Math.abs(x-originX)+Math.abs(z-originZ)>63)reset();
    originX=x;originZ=z;
    clock+=Math.min(.11,Math.max(0,dt));
    if(finale&&!show)next=clock;
    show=!!finale;
    if(clock>=next){
      volley(camera,x,y,z,show);
      next=clock+(show?(low?.88:.51)+random()*.17:(serial%5===2?1.06:2.85+random()*1.92));
    }
    uniforms.nyTime.value=clock; uniforms.nyNight.value=night;
    mesh.visible=clock<until;
  }
  function dispose(){root.remove(mesh);geom.dispose();mat.dispose();}
  reset();return {tick,dispose,reset};
}
// 星河迎新 2027 · All anchors are in town coordinates. No collision or save data.
window.TianhouNY27=function(T,scene,opts){
  const PI=Math.PI,TAU=PI*2,{sin,cos}=Math,low=!!opts.low,modern=!!opts.modern;
  const ground=(x,z)=>{const a=opts.ground(x,z);return Number.isFinite(a)?a:0;};
  const root=new T.Group(),keep={mapKeep:1,mzRC:'g',noBuild:1,zoneKeep:1,noMerge:1,noPick:1};
  Object.assign(root.userData,keep);root.name='星河迎新・2027';scene.add(root);
  const gold=0xffc457,light=0xffefab,amber=0xff9b32,ivory=0xfffae0,apricot=0xff7f42,red=0xe33222,
    jade=0x007478,pearl=0xaffbff,cyan=0x32e4ed,berry=0xff4575,pink=0xff9ab7,blue=0x356aca,
    copper=0xad501f,bronze=0x81401c,wine=0x972230,mid=0x13355d,ink=0x0b1c3e;
  const cache=new Map(), color=h=>{if(!cache.has(h))cache.set(h,new T.Color(h).convertSRGBToLinear());return cache.get(h);};
  const solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  solid.userData.noSnow=1;
  // Sprite cores are opaque geometry. A single soft point per lamp carries its halo.
  const glow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{px:{value:600},night:{value:1}},
    vertexShader:'attribute vec3 tint; attribute float reach; varying vec3 tintV; uniform float px; void main(){vec4 v=modelViewMatrix*vec4(position,1.); tintV=tint; gl_Position=projectionMatrix*v; gl_PointSize=clamp(reach*px/max(.1,-v.z),1.,78.);}',
    fragmentShader:'varying vec3 tintV; uniform float night; void main(){vec2 q=2.*gl_PointCoord-1.;float r2=dot(q,q);float a=pow(max(0.,1.-sqrt(r2)),3.); gl_FragColor=vec4(tintV,(a*.66+.26*exp(-68.*r2))*(.25+.75*night));}'
  });
  glow.userData.noSnow=1;
  const clockAt=Date.UTC(2026,11,31,16);
  const chunks=[],fx=createRevelryFX(T,root,low);
  let shapes=null,dial=null,ribbon=null,tm=0,scan=-1,wasOn=false,wasFx=false;
  const guard=o=>{o.raycast=noHit;Object.assign(o.userData,keep);return o;};
  function noHit(){}
  function batch(group){
    const P=[],C=[],I=[],A=[],B=[],R=[];
    let X=0,Y=0,Z=0,U=1,V=0,K=1;
    function at(x,y,z,a=0,k=1){X=x;Y=y;Z=z;U=cos(a);V=sin(a);K=k;}
    function v(x,y,z,h,l=1){
      const c=color(h);C.push(c.r*l,c.g*l,c.b*l);P.push(X+K*(x*U+z*V),Y+K*y,Z+K*(z*U-x*V));return P.length/3-1;
    }
    function halo(x,y,z,col,r){
      const c=color(col); A.push(X+K*(x*U+z*V),Y+K*y,Z+K*(z*U-x*V));B.push(c.r,c.g,c.b);R.push(r*K);
    }
    function join(a,b,n){
      for(let j=0;j<n;j++){let t=(j+1)%n;I.push(a+j,b+j,b+t,a+j,b+t,a+t);}
    }
    // Rings of a lathe, with inset gold rims and a baked strip of warm grazing light.
    function lathe(x,y,z,rows,n=8){
      let last=-1;
      for(const [h,r,c,lum=1] of rows){
        let b=P.length/3;
        for(let i=0;i<n;i++){const t=TAU*i/n;v(x+r*cos(t),y+h,z+r*sin(t),c,lum*(.83+.16*sin(t-.6)+.28*Math.pow(Math.max(0,sin(t+.6)),10)));}
        if(last>=0)join(last,b,n);last=b;
      }
    }
    function rod(x,y,z,a,b,c,r,col,n=4,r1=r){
      const dx=a-x,dy=b-y,dz=c-z,l=Math.hypot(dx,dy,dz)||1,d=Math.hypot(dx,dz);
      const ax=d?dz/d:1,az=d?-dx/d:0,ux=dy*az/l,uy=d/l,uz=-dy*ax/l,k=P.length/3;
      for(let i=0;i<n;i++){const t=TAU*i/n+.36,s=sin(t),f=cos(t),rx=ax*f+ux*s,ry=uy*s,rz=az*f+uz*s;
        v(x+rx*r,y+ry*r,z+rz*r,col,.85+.22*s+.11*f);}
      for(let i=0;i<n;i++){const t=TAU*i/n+.36,s=sin(t),f=cos(t);
        v(a+(ax*f+ux*s)*r1,b+uy*s*r1,c+(az*f+uz*s)*r1,col,.85+.22*s+.11*f);}
      join(k,k+n,n);
    }
    function gem(x,y,z,r,h,c,bright=1){
      let p=v(x,y+h,z,c,bright*1.25);v(x,y-h,z,c,.69*bright);
      for(let i=0;i<4;i++){let a=p+2+i,b=p+2+(i+1)%4;v(x+r*cos(i*PI/2),y,z+r*sin(i*PI/2),c,bright);I.push(p,a,b,p+1,b,a);}
    }
    function star(x,y,z,r,c,turn=0,n=5){
      const k=v(x,y,z+r*.28,ivory,1.32);v(x,y,z-r*.28,light,1.05);
      for(let i=0;i<n*2;i++){const a=i*PI/n+turn,w=i%2?r*(n===4?.24:.44):r;
        v(x+sin(a)*w,y+cos(a)*w,z,c,i%2?.79:1.12);let m=k+2+i,t=k+2+(i+1)%(2*n);I.push(k,m,t,k+1,t,m);}
    }
    function band(x,y,z,hw,hh,d,c,round=.08){
      const a=Math.min(round,hw,hh),k=P.length/3;
      for(let s of [-1,1])for(let [i,j] of [[hw-a,hh],[-hw+a,hh],[-hw,hh-a],[-hw,-hh+a],[-hw+a,-hh],[hw-a,-hh],[hw,-hh+a],[hw,hh-a]])v(x+i,y+j,z+s*d,c,1+j/hh*.16);
      join(k,k+8,8);
      for(let j=1;j<=6;j++)I.push(k,k+j+1,k+j,k+8,k+8+j,k+9+j);
    }
    function hoop(x,y,z,r,w,c,n=40,start=0,arc=TAU){
      for(let i=0;i<=n;i++){
        let a=start+arc*i/n,u=cos(a),t=sin(a),p=P.length/3;
        v(x+u*(r-w),y+t*(r-w),z,c,.74);v(x+u*r,y+t*r,z+w*.85,c,1.45);v(x+u*(r+w),y+t*(r+w),z,c,.86);
        if(i)I.push(p-3,p-2,p,p,p-2,p+1,p-2,p-1,p+1,p+1,p-1,p+2);
      }
    }
    function lantern(x,y,z,r,c=red,rich=false){
      const hot=c===red?apricot:c===jade?cyan:c===wine?pink:ivory;
      const n=rich?12:7;
      lathe(x,y,z,[[-1.13*r,.31*r,copper],[-.94*r,.43*r,light],[-.81*r,.56*r,c,.85],[-.48*r,.91*r,c,1.18],[.02*r,r,hot,1.09],[.5*r,.9*r,c,1.38],[.84*r,.52*r,c,.95],[.92*r,.4*r,gold],[1.05*r,.38*r,light]],n);
      rod(x,y-r,z,x,y-r*1.78,z,r*.078,amber,4,r*.18);
      gem(x,y-1.25*r,z,r*.17,r*.21,light);
      if(rich){
        for(let i=0;i<6;i++){
          const a=TAU*i/6,u=cos(a)*r,w=sin(a)*r;
          for(let s of [-1,1]){
            rod(x+u,y,z+w,x+u*.897,y+s*r*.54,z+w*.897,r*.029,gold);
            rod(x+u*.897,y+s*r*.54,z+w*.897,x+.4*u,y+s*.93*r,z+.4*w,r*.028,gold);
          }
        }
        for(let i=-1;i<=1;i++)rod(x+i*r*.075,y-1.4*r,z,x+i*r*.16,y-2.11*r,z,.045*r,i===0?gold:red);
        for(const s of [-1,1]) star(x,y,z+s*r*1.01,r*.33,light,0,4);
      }
      halo(x,y,z,hot,r*5.7);
    }
    function pole(x,y,z,h,r,accent=jade){
      lathe(x,y,z,[[0,r*2.6,bronze],[.11,r*2.6,gold],[.23,r*1.49,accent],[.35,r*1.3,gold],[.39,r,bronze],[h-.32,r*.75,accent],[h-.27,r*1.34,gold],[h-.21,r*.8,bronze],[h,r*.87,light]],6);
      gem(x,y+h+.075,z,r*1.52,r*2,light);halo(x,y+h+.08,z,amber,.65);
    }
    function wire(ax,ay,az,bx,by,bz,sag,n,colors,type=0,r=.071){
      let lx=ax,ly=ay,lz=az;
      for(let i=1;i<=n;i++){
        const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t-4*t*(1-t)*sag,z=az+(bz-az)*t;
        rod(lx,ly,lz,x,y,z,.0155,bronze,3);lx=x;ly=y;lz=z;
        if(i===n)continue;
        const c=colors[(i-1)%colors.length], l=type?(.12+[.14,.025,.09,.36][i%4]):.027;
        if(type)rod(x,y,z,x,y-l,z,.009,amber,3);
        const h=y-l;
        if(type===2&&i%4===0)lantern(x,h-.18,z,.179,i%8===0?red:jade);
        else if(type&&i%4===0){star(x,h-.115,z,.17,c,0,4);halo(x,h-.115,z,c,.79);}
        else{gem(x,h,z,r,r*1.4,c,1.34);halo(x,h,z,c,r*6.9);}
      }
    }
    function finish(){
      if(P.length){
        const g=new T.BufferGeometry();
        g.setAttribute("position",new T.Float32BufferAttribute(P,3));
        g.setAttribute("color",new T.Float32BufferAttribute(C,3));
        g.setIndex(I);g.computeBoundingSphere();group.add(guard(new T.Mesh(g,solid)));
      }
      if(A.length){
        const g=new T.BufferGeometry();
        g.setAttribute("position",new T.Float32BufferAttribute(A,3));
        g.setAttribute("tint",new T.Float32BufferAttribute(B,3));
        g.setAttribute("reach",new T.Float32BufferAttribute(R,1));g.computeBoundingSphere();g.boundingSphere.radius+=2;
        group.add(guard(new T.Points(g,glow)));
      }
    }
    return {at,v,I,P,halo,lathe,rod,gem,star,band,hoop,lantern,pole,wire,finish};
  }
  // The gold numbers are bevelled solids. Clock and time board share textures at all gates.
  function numerals(){
    if(shapes)return shapes;
    shapes=[];
    const a=new T.Shape();a.moveTo(-.49,.43);a.bezierCurveTo(-.43,.98,.5,.97,.5,.36);a.bezierCurveTo(.5,.04,.24,-.11,-.16,-.44);
    a.lineTo(.51,-.44);a.lineTo(.51,-.7);a.lineTo(-.5,-.7);a.lineTo(-.5,-.44);a.bezierCurveTo(-.09,-.055,.21,.099,.21,.35);a.bezierCurveTo(.21,.61,-.17,.6,-.21,.375);a.closePath();
    const b=new T.Shape();b.absellipse(0,.021,.55,.76,0,TAU,false);const hole=new T.Path();hole.absellipse(0,.021,.255,.485,0,TAU,true);b.holes.push(hole);
    const c=new T.Shape();c.moveTo(-.5,.72);c.lineTo(.5,.72);c.lineTo(.5,.485);c.bezierCurveTo(.25,.12,.06,-.36,.025,-.705);c.lineTo(-.32,-.705);c.bezierCurveTo(-.254,-.245,-.01,.23,.15,.44);c.lineTo(-.5,.44);c.closePath();
    for(const s of [a,b,c])shapes.push(new T.ExtrudeGeometry(s,{depth:.1,curveSegments:8,bevelEnabled:true,bevelSize:.043,bevelThickness:.045,bevelSegments:2}));
    return shapes;
  }
  function year(q,y,z,scale,reverse){
    const set=numerals(),sign=reverse?-1:1;
    for(const [j,n] of [0,1,0,2].entries()){
      const G=set[n],p=G.attributes.position,nm=G.attributes.normal;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),dy=p.getY(i),nz=nm.getZ(i),hi=dy-.15*x;
        const h=nz<.12?bronze:nz<.93?(nm.getY(i)>.06?ivory:amber):hi>.25?ivory:hi>-.045?light:hi>-.42?gold:amber;
        q.I.push(q.v(sign*((j-1.5)*1.338+x)*scale,y+dy*scale,sign*(z+p.getZ(i)*scale),h,.91+.23*dy+.15*nm.getY(i)));
      }
    }
  }
  function plaque(w,h){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);
    tex.encoding=T.sRGBEncoding;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
    const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.1,depthWrite:true});
    mat.userData.noSnow=1;
    return {mat,ctx,tex,key:null};
  }
  function writeClock(ms){
    if(!dial)return;
    const v=Math.ceil((clockAt-ms)/1000);
    if(v===ribbon.key)return;
    ribbon.key=v;
    const d=new Date(ms+28800000),m=d.getUTCMinutes(),s=d.getUTCSeconds(),h=d.getUTCHours()%12;
    const ctx=dial.ctx;
    ctx.setTransform(1,0,0,1,256,256);ctx.clearRect(-256,-256,512,512);
    const circle=(r,c,u)=>{ctx.beginPath();ctx.arc(0,0,r,0,TAU);if(u){ctx.strokeStyle=c;ctx.lineWidth=u;ctx.stroke();}else{ctx.fillStyle=c;ctx.fill();}};
    const grd=ctx.createRadialGradient(-52,-105,18,0,0,249);
    grd.addColorStop(0,'#23657a');grd.addColorStop(1,'#101735');
    circle(253,grd);circle(248,'#f3b359',6);circle(231,'#fde4a1',2);circle(155,'#d4aa64',2);
    for(let i=0;i<60;i++){ctx.rotate(TAU/60);ctx.fillStyle=i%5?'#ffd887':'#fff4bc';ctx.fillRect(i%5?-1:-3,-224,i%5?2:6,i%5?9:19);}
    ctx.fillStyle='#ffefbb';ctx.font='bold 35px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((txt,i)=>ctx.fillText(txt,182*sin(i*PI/6),-182*cos(i*PI/6)+2));
    ctx.font='bold 21px Georgia,serif';ctx.fillStyle='#ffe095';ctx.fillText('✦   2027   ✦',0,-76);
    for(const [f,l,w,c] of [[(h+m/60)/12,99,14,'#ffe295'],[(m+s/60)/60,154,10,'#fff7d5'],[s/60,211,3,'#ff8355']]){
      ctx.save();ctx.rotate(f*TAU);ctx.beginPath();ctx.moveTo(0,29);ctx.lineTo(w,-l*.69);ctx.lineTo(0,-l);ctx.lineTo(-w,-l*.69);ctx.fillStyle=c;ctx.fill();ctx.restore();
    }
    circle(13,'#ffc55a');circle(6,'#fff8cd');dial.tex.needsUpdate=true;
    const t=ribbon.ctx,pad=n=>String(n).padStart(2,'0');
    t.fillStyle='#0a2037';t.fillRect(0,0,768,108);t.textAlign='center';t.textBaseline='middle';
    t.strokeStyle='#f5b34b';t.lineWidth=3;t.strokeRect(5,5,758,98);
    t.fillStyle='#ffeeb4';t.shadowColor='#ffb222';t.shadowBlur=6;
    const label=v<=0?'新 年 快 樂  ✦  2 0 2 7':v<=10?String(v):'跨年倒數   '+(v>=86400?Math.floor(v/86400)+' 天  ':'')+pad(Math.floor(v/3600)%24)+' : '+pad(Math.floor(v/60)%60)+' : '+pad(v%60);
    t.font='bold '+(v>0&&v<=10?86:57)+'px system-ui,sans-serif';
    t.fillText(label,384,55,701);ribbon.tex.needsUpdate=true;
  }
  function gate(q,g){
    if(!dial){dial=plaque(512,512);ribbon=plaque(768,108);}
    const {pole,wire,star,band,gem,rod,hoop,lantern,halo}=q;
    // Both directions have their own front-facing numbers and time, never mirrored.
    for(const side of [-1,1]){
      const x=5.25*side;
      pole(x,0,0,5.38,.148,red);
      for(const y of [.63,.73,3.4,3.49,4.48,4.57])q.lathe(x,0,0,[[y,.158,amber],[y+.054,.16,light]],9);
      rod(x,3.34,0,x*.72,4.83,0,.082,gold,6);rod(x,4.36,0,x*1.17,5.2,0,.076,light,6);
      lantern(x*1.116,4.16,0,.421,red,true);rod(x*1.116,4.5,0,x*1.116,5.14,0,.023,gold);
      lantern(x*.933,3.88,0,.295,jade,true);star(x,5.87,0,.52,light,.16*side);halo(x,5.87,0,gold,2.15);
      wire(x,5.65,-.13,0,8.12,-.13,1.32,13,[gold,ivory,amber,ivory],0,.059);
      for(let i=0;i<3;i++){
        const h=4.9+i*.37,l=5.48-i*.53;
        rod(side*1.9,h,0,side*l,h+.18,0,.178,jade,6,.077);
        rod(side*1.97,h+.14,0,side*l,h+.28,0,.049,light,5,.025);
        gem(side*l,h+.2,0,.084,.14,gold);
      }
      star(side*3.61,5.57,.06,.598,gold,-.12*side);halo(side*3.61,5.57,.06,gold,1.54);
      for(let i=0;i<3;i++){
        const sx=side*(2.95+i*.52);rod(sx,5.89,0,sx,6.23+i*.14,0,.017,gold,3);
        star(sx,6.33+i*.14,0,.23-i*.03,i===1?pink:light,0,4);halo(sx,6.33+i*.14,0,gold,.79);
      }
    }
    band(0,4.965,0,5.48,.226,.134,bronze,.17);band(0,4.84,0,5.49,.054,.16,light);
    band(0,5.82,0,2.998,1.04,.182,gold,.37);
    band(0,5.82,0,2.9,.96,.215,mid,.32);
    band(0,4.471,0,2.7,.42,.252,gold,.11);
    for(let i=-16;i<=16;i++){const x=i*.313;gem(x,4.974,.157,.047,.047,ivory);gem(x,4.974,-.157,.047,.047,ivory);}
    for(let i=-5;i<=5;i++){
      const a=i*.252,u=sin(a),v=cos(a),l=i%2?1.62:1.4;
      rod(u,7.67+v,0,l*u,7.67+l*v,0,.074,gold,4,.012);gem(l*u,7.67+l*v,0,.044,.091,light);
    }
    hoop(0,7.67,0,1.166,.067,gold,56);
    hoop(0,7.67,0,1.317,.024,amber,45);
    for(let i=0;i<28;i++){
      const a=i*TAU/28;gem(1.266*cos(a),7.67+1.266*sin(a),0,.049,.049,ivory);
    }
    for(const s of [-1,1]){
      year(q,5.84,.238,1.02,s<0);
      for(const [pl,w,h,y,z] of [[dial,2.25,2.25,7.67,.047],[ribbon,5.19,.73,4.47,.263]]){
        const face=guard(new T.Mesh(new T.PlaneGeometry(w,h),pl.mat));
        face.position.set(0,y,z*s);face.rotation.y=s===1?0:PI;g.add(face);
      }
      for(let i=1;i<=8;i++){
        const a=i*PI/9,dx=1.75+.48*cos(a),dy=6.64+.75*sin(a);
        rod(1.22*s,6.67,0,dx*s,dy,0,.046,gold,4,.023);
      }
    }
  }
  const warm=[ivory,amber,gold,light], sea=[pearl,cyan,gold,light], rose=[pink,ivory,amber,berry];
  function add(name,x,z,size,build,kind='',yaw=0,scale=1){
    chunks.push({name,x,z,size,build,kind,yaw,scale,g:null,last:0});
  }
  // A pair of slender lamps carries a double scallop of lights. Its whole centre is open.
  function canopy(q,w,h,pal,mode,festive){
    const {pole,rod,wire,lantern,star,halo}=q;
    for(const s of [-1,1]){
      const x=w*s;
      pole(x,0,0,h,.076,mode===2?red:jade);
      rod(x+s*.1,h-.2,0,x-s*.76,h-.2,0,.036,light,5);
      rod(x,h-.63,0,x-s*.51,h-.19,0,.026,gold);
      lantern(x-s*.55,h-.713,0,.304,mode===2?red:jade,festive);
      rod(x-s*.55,h-.2,0,x-s*.55,h-.46,0,.02,gold);
      if(festive){star(x,h+.39,0,.25,gold,.24*s);halo(x,h+.39,0,light,1);}
    }
    const count=w>4?20:16;
    wire(-w,h,0,w,h,0,w*.156,count,pal,mode,.063);
    wire(-w,h-.08,.021,w,h-.08,.021,w*.066,count-3,warm,0,.041);
    if(festive){
      for(let i=-2;i<=2;i++){
        const x=i*w*.247,y=h-.156*w-.86+Math.abs(i)*.176;
        star(x,y,0,i?.144:.301,light,.12*i,i?4:5);halo(x,y,0,gold,i?.69:1.21);
        rod(x,y,0,x,h-w*.156*(1-(x/w)**2),0,.011,gold,3);
      }
    }
  }
  function spans(label,a,b,list,width,height,pal,mode,angle=0){
    for(let i=0;i<list.length;i+=3){
      const start=list[i],end=list[Math.min(i+2,list.length-1)],m=(start+end)/2;
      const x=angle?m:a,z=angle?b:m,arr=list.slice(i,i+3).map((v,j)=>[v,((i+j)%3===0)]);
      add(label,x,z,Math.abs(start-end)/2+width,q=>{
        for(const [d,festive] of arr){
          const px=angle?d:a,pz=angle?b:d;
          q.at(px-x,ground(px,pz)-ground(x,z),pz-z,angle);
          canopy(q,width,height,pal,mode,festive);
        }
      });
    }
  }
  add('廟埕・迎新鐘樓',0,30.6,10,gate,'mainGate');
  add('天后大街・金色拱門',29.1,-64,8,gate,'gate',0,.777);
  add('南岸・星海之門',0,79,9,gate,'gate',PI,.846);
  // The temple square and the market. No columns on the main incense route.
  spans('天后宮・迎賓燈',0,0,[18.8,40.3],5.74,5.53,warm,1);
  // The ice shop's scalloped awning extends 1.35 m from the facade, leaving 2.65 m to the centreline.
  spans('老街・萬家燈火',0,-77,[36,45.4,54.7,64.4,74.9,85.4],2.42,4.64,warm,2,PI/2);
  spans('天后大街・星瀑',29.1,0,[48.7,30,12,-4.9,-20,-37,-51,-77,-95,-110,-122],2.75,4.92,sea,1);
  spans('住宅區・花燈',-23,0,[-58,-73,-94,-115,-126],2.62,4.58,rose,2);
  spans('美容院前・星雨',0,-87,[-15,1.2,18.3],2.58,4.35,rose,1,PI/2);
  spans('東村・曙光',0,-77,[97,115,130],2.53,4.55,warm,1,PI/2);
  spans('南岸・流星',0,60.6,[-33,-16,0,16,34],2.48,4.45,sea,1,PI/2);
  // A glowing fan motif on either side of the small clock square and along the coast.
  function spray(q,r,c){
    const {gem,rod,halo,star}=q;
    for(let i=-5;i<=5;i++){
      const a=i*.244,l=r*(i%2?.79:1);
      const x=l*sin(a),y=l*cos(a);
      rod(0,0,0,x,y,0,.028,gold,4,.012);gem(x*.77,y*.77,0,.045,.06,ivory);
      if(i%2)gem(x,y,0,.073,.111,c);else star(x,y,0,.149,light,a,4);
      halo(x,y,0,i%2?c:light,.66);
    }
    star(0,0,.036,.267,gold);halo(0,0,0,ivory,1.41);
  }
  add('夜市・鎏金燈籠',14,33.9,11,q=>{
    q.at(0,0,0,PI/2);
    for(const x of [-10.5,0,10.5])q.pole(x,0,0,4.19,.073,red);
    for(const x of [-10.5,0])q.wire(x,4.1,0,x+10.5,4.1,0,.37,20,warm,2);
  });
  add('美食廣場・扇形花火',46.9,-91,15,q=>{
    for(const s of [-1,1]){
      q.at(s*11,0,0);q.pole(0,0,0,2.3,.089,red);q.at(s*11,2.3,0);spray(q,1.62,pink);
      q.at(0,0,0);
      q.wire(s*11,3.55,0,s*2.82,4.15,-8.38,.5,17,rose,1);
      q.pole(s*2.82,0,-8.38,4.15,.079);
    }
  });
  // Porch lights stay on the edges of the facade, deliberately clear of door centres.
  const homes=new Map();
  for(const b of opts.houses||[]){
    if(b.deco||!['house','shop'].includes(b.kind)||!(b.w>=3&&b.w<18)||!Number.isFinite(b.ry+b.x+b.z))continue;
    const a=Math.floor(b.x/22),d=Math.floor(b.z/22),id=a+','+d;
    if(!homes.has(id)) homes.set(id,{x:22*a+11,z:22*d+11,list:[]});
    homes.get(id).list.push(b);
  }
  for(const {x,z,list} of homes.values())add('街坊・簷下燈彩',x,z,17,q=>{
    for(const b of list){
      const shop=b.kind==='shop',w=Math.min(b.w*(shop?.447:.413),3.77),u=Math.sin(b.ry),v=Math.cos(b.ry);
      const reach=shop?.90:.49,bx=b.x+u*reach,bz=b.z+v*reach,h=shop?4.92:3.01;
      q.at(bx-x,ground(bx,bz)-ground(x,z),bz-z,b.ry);
      q.wire(-w,h,0,w,h,0,.29,shop?14:9,shop?warm:rose,0,.054);
      for(const s of [-1,1]){
        q.rod(w*s,h,-reach-.03,w*s,h,.072,.027,gold);
        if(shop||s===1){q.rod(w*s,h,0,w*s,h-.23,0,.015,copper);q.lantern(w*s,h-.4,0,shop?.227:.172,shop?red:(b.x<0?wine:jade));}
        else q.star(-w,h-.13,0,.197,gold);
      }
    }
  });
  // Match the deck and rail dimensions of both versions of the three bridges.
  for(const [cx,W,L] of (modern?[[-23,6.35,12],[29.12,8,13],[61.5,2.91,12.7]]:[[-23,6.4,12.8],[28,3.5,14],[61.5,3.2,12.8]])){
    add('河橋・星河長廊',cx,-137.5,10,q=>{
      const w=W*.5-.112;
      for(const i of [0,1,2]){
        const z=(i-1)*(L-.24)*.5,y=ground(cx,z-137.5)-ground(cx,-137.5);
        q.at(0,y,z);
        for(const s of [-1,1]){
          q.pole(s*w,0,0,4.15,.061);
          q.lantern(s*w,1.4,0,.212,i===1?jade:red);
          q.star(s*w,4.46,0,.242,light,.14*s);q.halo(s*w,4.46,0,light,1.4);
        }
        q.wire(-w,4.12,0,w,4.12,0,.33,12,sea,1);
      }
      q.at(0,0,0);
      for(const s of [-1,1])for(let j=-1;j<=1;j++){
        const x=s*w,a=(L-.24)/2;
        const y1=ground(cx,-137.5-a)-ground(cx,-137.5),y2=ground(cx,-137.5+a)-ground(cx,-137.5);
        if(j===0){q.wire(x,1.22+y1,-a,x,1.22+y2,a,-.18,22,sea);continue;}
        q.wire(x,4.1,0,x,4.1+(j<0?y1:y2),a*j,.49,12,warm,1);
      }
    });
  }
  // Lantern reflections are suggested with beads running along the park paths.
  function boardwalk(label,x,z,yaw,count,d,h,pal,accent){
    add(label,x,z,count*d/2+3,q=>{
      q.at(0,0,0,yaw);
      let last,prev;
      for(let i=0;i<=count;i++){
        const a=(i-count/2)*d,y=ground(x+a*cos(yaw),z-a*sin(yaw))-ground(x,z);
        q.pole(a,y,0,h,.062,accent);
        if(i>0) q.wire(last,prev+h,0,a,y+h,0,.38,12,pal,1,.052);
        q.star(a,y+h+.32,0,.233,light,.08*(i%2?1:-1),4);
        q.halo(a,y+h+.32,0,pal[0],1.2);last=a;prev=y;
      }
    });
  }
  boardwalk('河畔・星光步道',9.5,-118.7,0,4,6.1,3.2,warm,jade);
  boardwalk('溫室・星光步道',49,-118.7,0,5,6.2,3.25,sea,jade);
  boardwalk('禪堂・祈福燈',-31,-26.46,0,3,3.6,2.8,warm,red);
  boardwalk('禪堂・祈福燈',-31,-28.74,0,3,3.6,2.8,warm,red);
  boardwalk('湯屋・小徑',34.5,-28,PI/2,4,5.9,4.1,rose,red);
  boardwalk('西村・夜遊',-20.62,-94,PI/2,5,6.25,3.42,warm,red);
  for(const s of [-1,1]){
    boardwalk('海濱・星光岸',s*22,71.2,0,5,6.24,3.15,sea,jade);
    boardwalk('海岸・燈塔步道',s*49,87,0,4,6.2,2.74,warm,jade);
    boardwalk('廟埕・星垂',s*6.56,31,PI/2,4,6.18,4.95,warm,red);
    add('海岸・星焰',s*9,86,5,q=>{
      for(let i=0;i<3;i++){
        const x=(i-1)*2.26,h=i===1?2.49:1.52;
        q.at(x,0,0);q.pole(0,0,0,h,.08,jade);q.at(x,h,0);spray(q,i===1?1.98:1.17,cyan);
      }
    });
  }
  // Build nearby decorations in small batches. Decorations don't participate in floor picking or the town collider.
  // A quieter finish in the forest. Low lanterns leave the view from the campsite open.
  boardwalk('北岸・林道燈',27,-147,0,3,4.95,3.14,warm,jade);
  for(const s of [-1,1]){
    boardwalk('西村・巷燈',-59,-84+s*18,0,4,7,2.93,rose,red);
    add('天后山・星願',66+s*4.7,-211,4,q=>{
      q.pole(0,0,0,2.16,.085,red);q.at(0,2.18,0);spray(q,1.32,gold);
    });
  }
  boardwalk('北岸・東池',98,-159,0,3,4.5,2.96,warm,jade);
  boardwalk('北岸・西池',29,-162,0,3,4.5,2.96,warm,jade);
  let gateMaster=null;
  function make(e){
    let g;
    if(e.build===gate&&gateMaster){
      g=gateMaster.clone();g.traverse(guard);
    }else{
      g=guard(new T.Group());const q=batch(g);e.build(q,g);q.finish();
      if(e.build===gate)gateMaster=g;
    }
    g.name=e.name;g.position.set(e.x,ground(e.x,e.z),e.z);g.rotation.y=e.yaw;
    g.scale.setScalar(e.scale);g.updateMatrixWorld(true);
    e.g=g;root.add(g);
  }
  function release(e){
    if(!e.g)return;
    root.remove(e.g);
    if(e.build!==gate)for(const c of e.g.children)c.geometry?.dispose();
    e.g=null;
  }
  const queue=[];
  function around(x,z,hide){
    queue.length=0;
    for(const e of chunks){
      const d=Math.hypot(e.x-x,e.z-z)-e.size,ok=d<(e.kind?low?38:59:low?24:36)&&!(hide&&e.kind==='mainGate');
      if(e.g)e.g.visible=ok;
      if(ok){e.last=tm;if(!e.g){e.cost=d-(e.kind?7:0);queue.push(e);}}
      else if(e.g&&e.build!==gate&&(d>(low?54:81)||tm-e.last>12))release(e);
    }
    queue.sort((a,b)=>b.cost-a.cost);
  }
  let lastX=1e4,lastZ=1e4,hiddenStage=false;
  function step(dt,camera,x,z,night,frame){
    if(!frame.active){
      if(wasOn){root.visible=false;wasOn=false;wasFx=false;fx.reset();queue.length=0;}
      if(root.visible)root.visible=false;
      return;
    }
    night=Math.max(0,Math.min(1,night||0));root.visible=true;tm+=Math.min(.1,dt);
    if(!wasOn||tm>=scan||Math.abs(lastX-x)+Math.abs(lastZ-z)>5||hiddenStage!==!!frame.stage){
      hiddenStage=!!frame.stage;lastX=x;lastZ=z;scan=tm+.34;around(x,z,hiddenStage);
    }
    wasOn=true;
    for(let i=0;i<(low?1:2)&&queue.length;i++)make(queue.pop());
    const now=frame.now??Date.now();
    if(chunks.some(e=>e.kind&&e.g?.visible))writeClock(now);
    solid.color.setRGB(1,.94+.04*night,.92+.05*night);
    glow.uniforms.px.value=(frame.height||Math.min(1440,innerHeight*(window.devicePixelRatio||1)))*.5*camera.projectionMatrix.elements[5];
    glow.uniforms.night.value=night;
    if(frame.quiet){
      if(wasFx){fx.reset();wasFx=false;}
    }else{
      wasFx=true;fx.tick(dt,tm,camera,x,ground(x,z),z,night,!!frame.finale||(now>=clockAt&&now<clockAt+20000));
    }
  }
  function dispose(){
    for(const e of chunks)release(e);
    if(gateMaster)for(const c of gateMaster.children)c.geometry?.dispose();
    if(shapes)for(const s of shapes)s.dispose();
    for(const c of [dial,ribbon])if(c){c.tex.dispose();c.mat.dispose();}
    glow.dispose();solid.dispose();fx.dispose();scene.remove(root);
  }
  return {step,dispose};
};
})();
