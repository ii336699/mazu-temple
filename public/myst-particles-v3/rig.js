window.MystFiles={};
(function(){
const paths={},root=document.currentScript.src.replace(/rig\.js.*$/,'');
window.mystLoad=function(T,k){
 const key=k[0]+Math.floor(+k.slice(1)/5);
 if(!paths[key]) paths[key]=new Promise((yes,no)=>{if(MystFiles[k])return yes();let s=document.createElement('script');s.src=root+key+'.js';s.onload=yes;s.onerror=()=>{delete paths[key];no(Error(key))};document.head.append(s)});
 return paths[key].then(()=>new Promise((ok,no)=>new T.GLTFLoader().parse(Uint8Array.from(atob(MystFiles[k]),c=>c.charCodeAt(0)).buffer,'',ok,no)))
};
const names='琥珀晶砂 翠羽露珠 銅鉗火星 紫絮飛雪 潮藍泡沫 金瞳流金 朱砂白斑 蜂巢蜜晶 桃羽花雨 鎏金葉屑 月蛾鱗粉 丹漆墨滴 松鱗秋風 嫩芽新綠 銀河三尾 茶霧浮羽 櫻淚雙流 蒼刃碎冰 獄火六翼 白曜玉鋒'.split(' ');
MYST.forEach((d,i)=>d.fx=names[i]);
const styles=[
['honey','ff942b','ffeaa2'],['drop','56efc4','d7ffdb'],['spark','ff5b25','ffdd7a'],['plume','bf88ff','f9eaff'],['bubble','09d5e9','bbfcff'],
['star','ffaf29','fff3ab'],['spot','ef3745','fff0cb'],['hex','ff9b10','ffe675'],['petal','ff829f','ffe4be'],['leaf','f3c329','ecff8a'],
['moon','b670f0','f7d0ff'],['ink','fa302f','4a0825'],['scale','c57b3e','ffcf82'],['leaf','69c939','dfff79'],['streak','6f9bef','f4faff'],
['plume','cb8451','ffedc8'],['petal','ff669a','ffd9ec'],['shard','3189dc','bafaff'],['flame','fd2650','ffb53b'],['shard','31ccaa','fff4ca']];
const tau=Math.PI*2,{sin,cos,pow,abs,max,min}=Math;
function atlas(i){
 const [form,one,two]=styles[i],c=document.createElement('canvas');c.width=384;c.height=64;
 const g=c.getContext('2d');
 for(let n=0;n<6;n++){
  const a='#'+one,b='#'+two,m=n===2?'dust':n===3?'glint':n===4?'mist':n===5?'streak':form;
  g.save();g.translate(32+n*64,32);g.beginPath();g.rect(-32,-32,64,64);g.clip();
  let grad=g.createLinearGradient(-10,-18,12,20);grad.addColorStop(0,n?b:'#fff9e6');grad.addColorStop(.44,n?b:a);grad.addColorStop(1,n?a:b);
  g.fillStyle=grad;g.strokeStyle=b;g.lineWidth=2;g.shadowColor=a;g.shadowBlur=m==='glint'?8:4;g.beginPath();
  function poly(p){p.forEach(([x,y])=>g.lineTo(x,y));g.closePath()}
  switch(m){
   case 'mist':case 'dust':{let r=m==='mist'?31:23,q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,m==='mist'?a+'aa':'#fff');q.addColorStop(.32,m==='mist'?a+'55':b);q.addColorStop(1,a+'00');g.fillStyle=q;g.shadowBlur=0;g.arc(0,0,r,0,tau);break}
   case 'star':case 'glint':for(let j=0;j<8;j++){let r=j%2?5:24;g.lineTo(cos(j*tau/8)*r,sin(j*tau/8)*r)}break;
   case 'honey':case 'hex':for(let j=0;j<6;j++)g.lineTo(18*cos(j*tau/6),18*sin(j*tau/6));g.closePath();if(m==='hex'&&!n){g.lineWidth=3;g.stroke();g.restore();continue}break;
   case 'spark':case 'streak':poly([[0,-28],[m==='spark'?5:3,11],[0,23],[-3,10]]);break;
   case 'shard':poly([[1,-27],[10,7],[4,22],[-6,16],[-9,5]]);break;
   case 'scale':g.moveTo(0,22);g.bezierCurveTo(-5,18,-30,-3,-8,-18);g.lineTo(7,-18);g.bezierCurveTo(24,-1,12,14,0,22);break;
   case 'drop':case 'ink':g.moveTo(0,-22);g.bezierCurveTo(7,-4,24,11,0,19);g.bezierCurveTo(-24,11,-7,-4,0,-22);break;
   case 'spot':g.fillStyle=n?b:a;g.arc(0,0,14,0,tau);break;
   case 'moon':g.arc(0,0,20,.8,5.48);g.bezierCurveTo(-10,-21,-10,21,14,14);break;
   case 'flame':g.moveTo(4,-26);g.bezierCurveTo(-6,-11,11,-8,12,5);g.bezierCurveTo(16,24,-21,24,-13,0);g.lineTo(-8,6);g.quadraticCurveTo(-10,-11,4,-26);break;
   case 'leaf':case 'plume':{let w=m==='leaf'?21:10;g.moveTo(7,-24);g.quadraticCurveTo(-w,-10,-6,23);g.quadraticCurveTo(w,7,7,-24);break}
   case 'petal':g.moveTo(0,22);g.bezierCurveTo(-22,2,-18,-23,-5,-18);g.lineTo(0,-11);g.lineTo(5,-19);g.bezierCurveTo(21,-18,18,5,0,22);break;
   case 'bubble':g.arc(0,0,20,0,tau);g.stroke();g.fillStyle=a+'33';g.fill();g.beginPath();g.strokeStyle='#edffff';g.lineWidth=4;g.arc(0,0,14,3.5,4.68);g.stroke();g.restore();continue;
  }
  g.fill();g.shadowBlur=0;g.strokeStyle='#fff9cbac';g.lineWidth=1.4;
  if(['leaf','plume','scale','shard','honey'].includes(m)){g.beginPath();g.moveTo(-3,16);g.quadraticCurveTo(1,6,3,-15);g.stroke()}
  g.restore()
 }
 return c
}
function batch(T,i,count){
 const img=atlas(i),tex=new T.CanvasTexture(img);tex.flipY=false;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*12),3),quad=new T.BufferAttribute(new Float32Array(count*16),4),uv=new T.BufferAttribute(new Float32Array(count*8),2),idx=[];
 for(let n=0;n<count;n++){const k=n*4;idx.push(k,k+1,k+2,k,k+2,k+3)}
 geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('info',quad);geo.setAttribute('uv',uv);
 const mat=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,uniforms:{sheet:{value:tex}},
 vertexShader:`attribute vec4 info;varying vec2 v;varying float opacityFx;
 void main(){v=uv;opacityFx=info.z;vec4 center=modelViewMatrix*vec4(position,1.);
 center.xy+=info.xy*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*center;}`,
 fragmentShader:`uniform sampler2D sheet; varying vec2 v; varying float opacityFx;
 void main(){vec4 col=texture2D(sheet,v);gl_FragColor=vec4(col.rgb,col.a*opacityFx);}`});
 const fx=new T.Mesh(geo,mat);fx.name='ParticleBatch';fx.frustumCulled=false;fx.renderOrder=3;
 const particles=Array.from({length:count},()=>new Float32Array(7));
 function set(j,x,h,z,r,rot,alpha,n){
  let a=cos(rot)*r*.5,b=sin(rot)*r*.5;
  let P=particles[j];P[0]=x;P[1]=h;P[2]=z;P[3]=r;P[4]=rot;P[5]=alpha;P[6]=n;
  for(let k=0;k<4;k++){let X=k===0||k===3?-1:1,Y=k<2?-1:1,t=j*4+k;
   pos.setXYZ(t,x,h,z);quad.setXYZW(t,X*a-Y*b,-(X*b+Y*a),alpha,0);uv.setXY(t,(n+.5+X*.49)/6,.5+Y*.49)}
 }
 return {fx,img,particles,set,tex,flush(){pos.needsUpdate=quad.needsUpdate=uv.needsUpdate=true}}
}
function fxStep(i,b,t,phase,frequency){
 const N=b.particles.length;
 const rnd=k=>{let a=sin(k*12.9898+i*72.125)*43758.5453;return a-Math.floor(a)};
 for(let j=0;j<N;j++){
  let s=j%2?1:-1,k=j>>1,p=rnd(k+31),q=rnd(j+91),l=rnd(j+257),life=.73+p*.53;
  let u=(t/life+(k*.61803398875)%1)%1,age=u*life,angle=tau*(phase-frequency*age),w=.26+.59*sin(angle);
  let x=.26,h=.01,z=.18,r=.08,rot=l*tau+u*3,n=k%5===0?3:k%3===0?2:k%2,a=1;
  const jitt=(q-.5)*u,spin=tau*(p+t*.34);
  switch(i){
   case 0:{let v=-1+2.8*p;x=(.4+.19*u)*cos(v);z=.412*sin(v)+.13*u;h=.03+.26*u+.05*sin(spin);r=.046+.079*q;rot=spin+s*u;n=k%4===0?3:k%2;break}
   case 1:{let R=[.46,.38,.26][k%3];x=.04+R*cos(w)+.08*u+jitt*.18;z=[-.18,.05,.28][k%3]+.51*u;h=R*sin(w)+.12*u-.22*u*u;r=.05+.05*l;rot=s*(.4+u);break}
   case 2:x=.13+.31*u*q;z=.29+.41*u+.1*jitt;h=.02+.85*u*(1-u)-.05*u;r=.075+.12*p;rot=s*(2.3+q*.7);n=k%4?0:2;break;
   case 3:x=.19+.39*u+.07*sin(u*6+p*7);z=.08+p*.28+.33*u;h=.12+.38*u-.14*u*u+.085*sin(u*6);rot=s*(sin(spin+u*2)*1.2);r=.105+.09*q;n=k%5?1:2;break;
   case 4:x=.28+.18*u+.13*sin(u*5+p*4);z=p*.42-.12+.3*u;h=.025+.5*u;r=(.067+l*.17)*(.55+u);n=k%4?0:2;break;
   case 5:if(k%3===0){x=.37+.18*u*q;z=-.31+.23*jitt+.14*u;h=.06+.27*u;r=.06+.081*l;n=l>.5?3:2;rot=spin}
    else{x=.058+.43*cos(w)+.15*u;h=.05+.43*sin(w)-.23*u;z=.25+.42*u+.16*jitt;n=k%4?2:0;r=.037+.059*l;rot=t*2}break;
   case 6:x=.18+u*.29+.055*sin(u*6);z=p*.38+.23*u;h=.025+u*.22;rot=0;r=.059+.073*l;n=k%4===0?3:k%2;break;
   case 7:x=.27+.28*u+.045*cos(u*7+p);z=-.17+.66*u+.1*jitt;h=.09+.24*sin(angle)*.32+.15*u;r=.078+.119*l;rot=s*u*.79;n=k%5===0?2:k%3?0:1;break;
   case 8:x=.31*cos(w)+.22*u+.105*sin(p*6+u*3);z=p*.54-.28+.49*u;h=.18+.28*sin(w)-.47*u*u;r=.083+.087*l;rot=s*(u*5+p*4);n=k%5===0?2:k%2;break;
   case 9:x=.32+.19*u+.06*sin(4*u+p*5);z=.21+.48*u+.12*jitt;h=.24*sin(3.14*u)+.038;rot=s*(.1+u*1.17);r=.081+.11*q;n=k%3?0:3;break;
   case 10:{let v=.33+1.26*u;x=(.46+.17*p)*cos(v)+.09;z=(.46+.17*p)*sin(v)-.02;h=.19*sin(angle)+.16*u;rot=s*(v+.4);r=k%6?.037+.046*q:.158;n=k%6?k%4?2:3:0;break}
   case 11:x=.105+.24*u*q;h=.045+.22*sin(3.14*u);z=.18+.48*u;rot=s*(2.75+.29*p);r=.088+.063*q;n=k%4===0?1:0;break;
   case 12:case 13:{let leg=k%3,step=phase+.5*((leg+(s===1?1:0))%2);u=(step+.96+p*.13)%1;
    x=(i===12?.37:.33)+(leg===1?.04:0)+u*(.054+.179*q);z=[-.29,-.021,.242][leg]+(i===13?.149:0)+u*.259;h=-.135+(i===12?.172:.105)*sin(Math.PI*u)*(.45+l);
    rot=i===12?s*(p*3+u*5):s*(.57+sin(spin)*.57);n=k%4===0?2:k%2;r=(i===12?.064:.092)+q*.077;break}
   case 14:{let tail=k%3-1;x=tail*(.36+.18*u)+.043*sin(spin+6*u);z=.26+.48*u+.08*cos(spin);h=.075+.09*sin(u*6+tail);n=k%6===0?3:k%4?5:2;r=.046+.149*l;rot=tail*-.4;break}
   case 15:x=.18+.26*cos(w)+.085*sin(u*7+q*5);z=.23+.49*u;h=.07+.29*sin(w)+.32*u;r=.12+.145*l;rot=spin+.7;n=k%3===0?0:k%2?4:2;break;
   case 16:x=.23+.16*sin(3.7*u)+.055*sin(6*t-9*u);z=.31+.49*u+.048*jitt;h=.055+.15*sin(6*u+spin*.1);r=.049+.096*l;rot=s*(1+u*2);n=k%4===0?3:k%2;break;
   case 17:x=.185+.14*u+.11*jitt;z=-.37+.99*u;h=.06+.27*sin(Math.PI*u)*l;r=.078+.159*p;rot=s*(.46+u*1.2);n=k%4===0?3:k%2;break;
   case 18:{let m=k%3,R=[.415,.37,.26][m];x=.07+R*cos(w)+.21*u+.12*jitt;z=[-.16,.08,.34][m]+u*.32+.08*sin(spin);h=R*sin(w)+.44*u;rot=s*(.63+.25*sin(11*u+spin));n=k%5===0?2:k%4===0?4:k%2;r=(.091+.172*q)*(1-.45*u);break}
   case 19:{let m=k%3;x=[.34,.36,.25][m]+.23*sin(u*2.8)+jitt*.12;z=m*.212-.34+.34*u;h=.09+.34*u+.046*cos(spin);r=.071+.17*l;rot=s*(.64-u*1.7);n=k%5===0?3:k%2;break}
  }
  a=min(1,u*9)*pow(1-u,1.18)*1.32;
  b.set(j,s*x,h,z,r*(.83+.24*sin(spin*4+q)),rot,min(1,a),n)
 }
 b.flush()
}
window.mystRig=function(T,g,d){
 const body=new T.Group(),mesh=g.scene;body.add(mesh);mesh.rotation.x=-Math.PI/2;
 const mixer=new T.AnimationMixer(mesh),clip=g.animations[0],act=mixer.clipAction(clip);act.play();
 const i=d.i,rate=d.fly?.74+.063*(i%6):1,b=batch(T,i,[34,56,36,36,26,64,26,32,38,30,62,24,24,24,62,38,50,38,88,52][i]);
 body.add(b.fx);let time=0;
 return {body,b,step(dt){time+=dt;mixer.update(dt*rate);if(b.fx.visible)fxStep(i,b,time,act.time/clip.duration,rate/clip.duration)},
 free(){mixer.stopAllAction();b.tex.dispose();body.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();o.skeleton?.dispose?.()})}}
}
})();
