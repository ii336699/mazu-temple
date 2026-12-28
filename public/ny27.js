(()=>{"use strict";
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
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const glow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{px:{value:600},night:{value:1},phaseNY:{value:0},shimmerNY:{value:0},gildNY:{value:0}},
    vertexShader:`
      attribute vec3 tint;
      attribute float reach;
      varying vec3 tintV;
      varying float bead;
      uniform float px;
      uniform float phaseNY, shimmerNY, gildNY;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        bead=1.0-step(0.,reach);
        // The luminous front travels along each span. No new lights, passes
        // or position updates. A broad crest never extinguishes a bulb.
        float drift=sin(phaseNY+dot(position,vec3(.48,.17,-.46)));
        float wave=smoothstep(.45,1.,drift)*shimmerNY*bead;
        tintV=mix(tint,vec3(1.,.685,.235),gildNY*.82);
        tintV*=1.+.54*wave+.36*gildNY;
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(abs(reach)*px/max(.1,-v.z),1.+bead*1.35,78.-bead*44.);
      }`,
    fragmentShader:`
      varying vec3 tintV;
      varying float bead;
      uniform float night;
      void main(){
        vec2 q=2.*gl_PointCoord-1.;
        float r2=dot(q,q);
        float a=max(0.,1.-sqrt(r2));
        float bulb=1.-smoothstep(.024,.083,r2);
        float bloom=a*a*a*(.25+.75*night);
        vec3 c=mix(tintV,tintV*.74+.26,bead*bulb);
        float strength=mix(bloom*.66+.26*exp(-68.*r2)*(.25+.75*night),bulb+.76*bloom,bead);
        gl_FragColor=vec4(c,strength);
      }`
  });
  glow.userData.noSnow=1;
  const clockAt=Date.UTC(2026,11,31,16);
  const chunks=[],inlays=[];
  let shapes=null,dial=null,ribbon=null,tm=0,scan=-1,wasOn=false;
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
      const n=rich?(low?9:12):(low?6:7);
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
  // The clock gate uses bevelled numerals. Only the time ribbon is shared across the town.
  function numerals(){
    if(shapes)return shapes;
    shapes=[];
    const a=new T.Shape();a.moveTo(-.49,.43);a.bezierCurveTo(-.43,.98,.5,.97,.5,.36);a.bezierCurveTo(.5,.04,.24,-.11,-.16,-.44);
    a.lineTo(.51,-.44);a.lineTo(.51,-.7);a.lineTo(-.5,-.7);a.lineTo(-.5,-.44);a.bezierCurveTo(-.09,-.055,.21,.099,.21,.35);a.bezierCurveTo(.21,.61,-.17,.6,-.21,.375);a.closePath();
    const b=new T.Shape();b.absellipse(0,.021,.55,.76,0,TAU,false);const hole=new T.Path();hole.absellipse(0,.021,.255,.485,0,TAU,true);b.holes.push(hole);
    const c=new T.Shape();c.moveTo(-.5,.72);c.lineTo(.5,.72);c.lineTo(.5,.485);c.bezierCurveTo(.25,.12,.06,-.36,.025,-.705);c.lineTo(-.32,-.705);c.bezierCurveTo(-.254,-.245,-.01,.23,.15,.44);c.lineTo(-.5,.44);c.closePath();
    for(const s of [a,b,c])shapes.push(new T.ExtrudeGeometry(s,{depth:.1,curveSegments:low?7:8,bevelEnabled:true,bevelSize:.043,bevelThickness:.045,bevelSegments:low?1:2}));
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
    if(!ribbon)return;
    const v=Math.ceil((clockAt-ms)/1000);
    // After the greeting is shown the ribbon remains static. Only the clock
    // hands still need their once-per-second refresh.
    const stamp=Math.max(0,v);
    if(stamp===ribbon.key&&(!dial||dial.key===v))return;
    const dirty=stamp!==ribbon.key;
    ribbon.key=stamp;
    const d=new Date(ms+28800000),m=d.getUTCMinutes(),s=d.getUTCSeconds(),h=d.getUTCHours()%12;
    if(dial&&dial.key!==v){
    dial.key=v;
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
    }
    if(!dirty)return;
    const t=ribbon.ctx,pad=n=>String(n).padStart(2,'0');
    t.fillStyle='#0a2037';t.fillRect(0,0,768,108);t.textAlign='center';t.textBaseline='middle';
    t.strokeStyle='#f5b34b';t.lineWidth=3;t.strokeRect(5,5,758,98);
    t.fillStyle='#ffeeb4';t.shadowColor='#ffb222';t.shadowBlur=6;
    const label=v<=0?'新 年 快 樂  ✦  2 0 2 7':v<=10?String(v):'跨年倒數   '+(v>=86400?Math.floor(v/86400)+' 天  ':'')+pad(Math.floor(v/3600)%24)+' : '+pad(Math.floor(v/60)%60)+' : '+pad(v%60);
    t.font='bold '+(v>0&&v<=10?86:57)+'px system-ui,sans-serif';
    t.fillText(label,384,55,701);ribbon.tex.needsUpdate=true;
  }
  function gate(q,g){
    if(!dial)dial=plaque(512,512);
    const {pole,wire,star,band,gem,rod,hoop,lantern,halo}=q;
    // Both directions have their own front-facing numbers and time, never mirrored.
    for(const side of [-1,1]){
      const x=5.25*side;
      pole(x,0,0,5.38,.148,red);
      for(const y of [.63,.73,3.4,3.49,4.48,4.57])q.lathe(x,0,0,[[y,.158,amber],[y+.054,.16,light]],9);
      rod(x,3.34,0,x*.72,4.83,0,.082,gold,6);rod(x,4.36,0,x*1.17,5.2,0,.076,light,6);
      lantern(x*1.116,4.16,0,.421,red,true);rod(x*1.116,4.5,0,x*1.116,5.14,0,.023,gold);
      lantern(x*.933,3.88,0,.295,jade,true);star(x,5.87,0,.52,light,.16*side);halo(x,5.87,0,gold,2.15);
      wire(x,5.65,0,side*1.31,7.811,0,.98,11,[gold,ivory,amber,ivory],0,.059);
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
  // Materials for fixed inscriptions are drawn once. The reverse faces are upright too.
  function faces(g,p,w,h,y,z){
    for(const s of [1,-1]){
      const face=guard(new T.Mesh(new T.PlaneGeometry(w,h),p.mat));
      face.position.set(0,y,z*s);face.rotation.y=s===1?0:PI;g.add(face);
    }
  }
  function carved(g,txt,w,h,y,z,round){
    const p=plaque(round?384:960,round?384:240),ctx=p.ctx;
    const W=round?384:960,H=round?384:240;
    inlays.push(p);ctx.translate(W/2,H/2);
    const paint=ctx.createLinearGradient(0,-H/2,0,H/2);
    paint.addColorStop(0,'#fff8be');paint.addColorStop(.45,'#ffda75');paint.addColorStop(.71,'#ffa739');paint.addColorStop(1,'#fff4a9');
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+(round?259:178)+'px "DFKai-SB","BiauKai","STKaiti","Kaiti TC","Noto Serif TC",serif';
    ctx.fillStyle=paint;ctx.shadowColor='#51101b';ctx.shadowOffsetY=6;ctx.shadowBlur=3;
    [...txt].forEach((ch,i)=>ctx.fillText(ch,(i-(txt.length-1)*.5)*206,round?10:8));
    p.tex.needsUpdate=true;faces(g,p,w,h,y,z);
  }
  // A shaded curved strip swept along a 3D profile. Keep the beams, fins and tile rows batched.
  function strip(q,n,pts){
    let prev=null;
    for(let j=0;j<=n;j++){
      const row=pts(j/n).map(p=>q.v(...p));
      if(prev)for(let k=1;k<row.length;k++)
        q.I.push(prev[k-1],prev[k],row[k],prev[k-1],row[k],row[k-1]);
      prev=row;
    }
  }
  function thread(q,n,point,r,c,rEnd=r,edges=4){
    // Shared rings remove the wedges that separate adjoining cylinders on tight turns.
    const a=new T.Vector3(),b=new T.Vector3(),tangent=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
    const path=Array.from({length:n+1},(_,i)=>new T.Vector3(...point(i/n)));
    let last=-1;
    for(let j=0;j<=n;j++){
      tangent.subVectors(path[Math.min(n,j+1)],path[Math.max(0,j-1)]).normalize();
      if(!j)a.set(0,Math.abs(tangent.z)>.64?1:0,Math.abs(tangent.z)>.64?0:1);
      u.crossVectors(tangent,a).normalize();v.crossVectors(u,tangent).normalize();a.copy(v);
      const rad=r+(rEnd-r)*j/n;
      const begin=q.P.length/3;
      for(let k=0;k<edges;k++){
        const t=k*TAU/edges;
        b.copy(path[j]).addScaledVector(u,rad*cos(t)).addScaledVector(v,rad*sin(t));
        q.v(b.x,b.y,b.z,c,.96+.195*(u.y*cos(t)+v.y*sin(t))+.12*Math.abs(v.z*sin(t)));
        const f=(k+1)%edges;
        if(j)q.I.push(last+k,begin+k,begin+f,last+k,begin+f,last+f);
        if((j===0||j===n)&&k>1)q.I.push(begin,begin+k-1,begin+k);
      }
      last=begin;
    }
  }
  function streetGate(q,g){
    const {lathe,rod,gem,band,lantern,halo,hoop}=q;
    const enamel=0x11716d,tile=0x124454,scarlet=0xb6211b,wood=0x641c22;
    // Swallowtail ridge and a double row of upturned glazed tiles.
    for(const side of [1,-1]){
      const tilePt=(t,d)=>{
        const x=2*t-1,u=Math.abs(x);
        return [x*(3.73+d*1.12),6.65-.98*d+.25*d*d+.21*u*u+(.86-.18*d)*u**8,side*(.036+1.23*d)];
      };
      strip(q,32,t=>[0,.26,.5,.76,1].map((d,i)=>[...tilePt(t,d),[tile,enamel,tile,enamel,tile][i],.93]));
      for(let j=0;j<=34;j++){
        const t=j/34,[x,y,z]=tilePt(t,1);
        thread(q,3,d=>tilePt(t,d),.043,j%17===0?gold:0x29807c,.057,5);
        rod(x,y,z,x,y,z+.092*side,.064,gold,7);
      }
      for(const [delta,r,col] of [[0,.073,light],[-.116,.087,scarlet],[-.222,.054,gold]]){
        thread(q,32,t=>{const [x,y,z]=tilePt(t,1);return [x,y+delta,z];},r,col,r,5);
      }
      strip(q,32,t=>[1,.36,0].map(d=>{const [x,y,z]=tilePt(t,1);return [x,y-.205,z*d,wood,.86+.14*d];}));
      // Each ridge terminates in a pair of raised gold tails.
      thread(q,18,t=>[side*t*3.81,6.69+.21*t*t+1.07*t**8,0],.129,scarlet,.044,7);
      thread(q,18,t=>[side*t*3.81,6.795+.21*t*t+1.07*t**8,0],.046,gold,.021,6);
      thread(q,9,t=>[side*(2.76+1.05*t),6.85+.24*t+.68*t**3,0],.129,wood,.025,6);
      thread(q,9,t=>[side*(2.89+1.11*t),6.82+.15*t+.44*t*t,0],.097,amber,.024,5);
      const x=side*3.62;
      lathe(x,0,0,[[0,.39,ink],[.11,.39,tile],[.16,.32,gold],[.56,.295,jade],[.64,.365,amber],[.7,.32,gold],[.82,.22,wood],[.89,.231,light],[.99,.208,scarlet],[4.84,.208,red],[4.94,.26,gold],[5.06,.315,wood],[5.21,.342,red],[5.32,.364,gold],[5.66,.32,wood]],14);
      for(const y of [1.06,1.15,3.51,3.57,4.66,4.77])lathe(x,0,0,[[y,.215,amber],[y+.033,.221,light]],12);
      for(let k=0;k<3;k++){
        const l=.39+k*.21,h=5.11+.22*k;
        band(x,h,0,l,.105,.45+.145*k,k%2?enamel:scarlet,.066);
        band(x,h+.102,0,l+.03,.022,.47+.145*k,gold,.016);
      }
      for(const f of [-1,1]){
        const z=f*.69;
        rod(side*4.084,5.68,z,side*4.084,5.02,z,.03,amber);
        lantern(side*4.084,4.54,z,.472,red,true);
        rod(side*2.92,5.1,z,side*2.92,4.74,z,.025,gold);
        lantern(side*2.92,4.41,z,.321,red,true);
        for(let i=0;i<4;i++){
          const t=(i+.5)/4,a=side*(2.63+.212*i),b=3.84+.6*t;
          rod(a,b,f*.06,a,4.68,f*.06,.041,gold);
        }
        thread(q,10,t=>[side*(2.22+1.39*t),3.87+.96*t-.03*sin(t*PI),f*.15],.083,wood,.125);
        thread(q,10,t=>[side*(2.22+1.39*t),3.89+.96*t-.03*sin(t*PI),f*.21],.029,light);
        for(const dx of [.87,1.31,1.75,2.19,2.63]){
          const y=5.299,a=side*dx;
          for(const d of [1,-1]){
            rod(a,y+.179,f*.41,a+.191*d,y,f*.41,.022,gold);
            rod(a,y-.179,f*.41,a+.191*d,y,f*.41,.022,gold);
          }
          gem(a,y,f*.41,.053,.078,light);
        }
      }
    }
    band(0,5.22,0,3.97,.38,.38,wood);
    band(0,5.532,0,4.19,.071,.429,amber);
    band(0,5.022,0,4.16,.096,.48,scarlet);
    band(0,4.918,0,4.16,.03,.5,gold);
    // Front and rear roundel with raised brass rim and a scallop of jade beads.
    rod(0,6.23,-1.329,0,6.23,1.329,.78,wood,44);
    for(const f of [-1,1]){
      const z=f*1.36;
      rod(0,6.23,z,0,6.23,z+.01*f,.715,scarlet,40,.001);
      hoop(0,6.23,z,.81,.099,gold,44);hoop(0,6.23,z,.666,.019,light,44);
      for(let i=0;i<20;i++)gem(.882*cos(TAU*i/20),6.23+.882*sin(TAU*i/20),z,.051,.065,enamel);
      halo(0,7.038,z,light,1.1);
    }
    carved(g,'春',1.32,1.32,6.23,1.408,true);
    band(0,4.815,0,2.286,.584,.59,gold,.21);
    band(0,4.815,0,2.227,.526,.61,wood,.177);
    band(0,4.815,0,2.137,.456,.632,red,.139);
    band(0,4.815,0,2.107,.431,.655,0x8b141e,.113);
    carved(g,'天后大街',3.905,.978,4.815,.671,false);
    band(0,3.869,0,2.249,.361,.202,gold,.063);
    faces(g,ribbon,4.38,.616,3.869,.212);
  }
  // Layered opalescent pearl with a turquoise bounce light and offset specular glint.
  function pearlBall(q,x,y,z,r,n=12){
    if(low&&r<.16)n=Math.min(6,n);
    q.lathe(x,y,z,[[-r,0,0x568cae],[-.83*r,.565*r,0x75d5e4],[-.51*r,.864*r,0xaa9ce1],[-.17*r,r,0xffdcf5],[.24*r,.971*r,0xfffaee],[.59*r,.814*r,0xfff7c9],[.89*r,.456*r,0xf0fffd],[r,0,0xf8ffff]],n);
    for(const s of [1,-1]){
      q.gem(x-.31*r*s,y+.4*r,z+s*r*.879,.172*r,.142*r,0xffffff,1.3);
      q.halo(x-.31*r*s,y+.4*r,z+s*r*.923,0xfffff1,r*2.6);
    }
  }
  // Fluted scallop, with pale pink ridges, an azure throat and gold lip on both sides.
  function shell(q,x,y,z,r,big){
    const lobes=big?9:7,steps=lobes*(big?(low?4:6):(low?2:3));
    function pt(t,h,s){
      const a=(t-.5)*2.53,flute=.5-.5*cos(t*TAU*lobes);
      const length=1.43+.254*cos(2*a)+.124*flute;
      const l=(.065+.935*h)*r*length;
      return [x+l*sin(a)*1.059,y+l*cos(a),z+s*r*(.047+h*(.112-.058*flute)+.231*sin(PI*h))];
    }
    for(const s of [-1,1]){
      strip(q,steps,t=>{
        const lightness=.89+.23*sin(lobes*PI*t)**2;
        return [0,.24,.54,.79,.957,1].map((u,i)=>[...pt(t,u,s),[0x228cad,0x46cfe0,0xd5ffff,0xfdbbd2,0xfff8df,0xffd488][i],lightness]);
      });
      if(big){
        for(let i=0;i<=lobes;i++)thread(q,6,h=>pt(i/lobes,h,s),.011*r,gold,.023*r);
        thread(q,steps,t=>pt(t,1,s),.028*r,light);
      }
      const pz=z+s*r*.483;
      pearlBall(q,x,y+r*.566,pz,r*.453,big?22:9);
      if(big){
        q.star(x-s*.246*r,y+.812*r,pz+s*r*.368,.164*r,ivory,-.13,4);
        q.halo(x-s*.246*r,y+.812*r,pz+s*r*.383,ivory,r*1.74);
        for(const d of [-1,1]){
          thread(q,10,t=>[x+d*r*(.064+.987*t),y+r*(.204+.27*t*t),z+s*r*(.81-.38*t*t)],.111*r,0x55c5df,.032*r,6);
          for(let i=1;i<=5;i++){
            const a=i/5;
            pearlBall(q,x+d*r*(.075+.87*a),y+r*(.296+.25*a*a),z+s*r*(.818-.38*a*a),r*(.081-.036*a),7);
          }
        }
      }
    }
    strip(q,steps,t=>[[...pt(t,1,1),light],[...pt(t,1,-1),gold]]);
    q.halo(x,y+r,z,pearl,r*3.2);
  }
  function pearlGate(q,g){
    const {lathe,gem,halo,star,band,rod}=q;
    const deep=0x0f5489,lagoon=0x068eab,foam=0xa8fbf7,shellGold=0xf9c06a;
    // A deep, continuous arched band. Fin-like shoulders grow into the sea foam.
    const pos=(t,o,z)=>[cos(PI*t)*(4.39+o),.71+(5.56+o)*sin(PI*t),z];
    strip(q,48,t=>[
      [...pos(t,-.34,-.19),deep],[...pos(t,-.34,.19),deep],
      [...pos(t,-.24,.278),lagoon],[...pos(t,.06,.285),0x43c7cf],
      [...pos(t,.34,.189),deep],[...pos(t,.34,-.189),deep],
      [...pos(t,.06,-.285),0x43c7cf],[...pos(t,-.24,-.278),lagoon],[...pos(t,-.34,-.19),deep]]);
    for(const s of [1,-1]){
      for(const [o,z,r,c] of [[-.34,.204,.056,shellGold],[.342,.204,.05,light],[.202,.26,.022,pearl]]){
        thread(q,low?30:40,t=>pos(t,o,z*s),r,c,r,5);
      }
      for(let i=1;i<32;i++){
        const [px,py,pz]=pos(i/32,-.045,.312*s);
        if(i%4===0){star(px,py,pz,.161,light,0,4);halo(px,py,pz,light,1.16);}
        else gem(px,py,pz,.049,.072,ivory);
      }
      const x=4.39*s;
      lathe(x,0,0,[[0,.645,deep],[.129,.69,lagoon],[.176,.692,light],[.23,.584,foam],[.41,.479,lagoon],[.82,.43,deep],[.91,.471,shellGold],[.989,.395,light]],16);
      // Inward spiral, with a second smaller curl on the outer edge of the foot.
      for(const d of [1,-1]){
        const cx=(d>0?4.796:3.864)*s,cy=d>0?2.513:1.53;
        const radius=d>0?.938:.706;
        function curl(t,dz=0){
          const a=t*PI*2.155-.86*PI, b=radius*(1-.923*t);
          return [cx+s*d*b*cos(a),cy+b*sin(a),dz];
        }
        thread(q,low?23:34,t=>curl(t),.361,lagoon,.051,9);
        for(const f of [-1,1]){
          thread(q,low?23:34,t=>curl(t,(.314-.268*t)*f),.111,foam,.043,6);
          thread(q,low?23:34,t=>{let p=curl(t,(.326-.271*t)*f);p[1]+=.089*(1-t);return p;},.024,shellGold,.012);
        }
        pearlBall(q,cx,cy,0,.146,9);
      }
      // No vertical supports in the centre of the walkway.
      for(let j=0;j<3;j++){
        const t=.197+j*.042,[ax,ay]=pos(t,-.3,0),length=[.962,.687,.468][j],px=ax*s;
        rod(px,ay,0,px,ay-length,0,.017,shellGold);
        pearlBall(q,px,ay-.214,0,.079,8);
        gem(px,ay-length+.072,0,.13,.249,j===1?light:cyan);
        halo(px,ay-length+.072,0,cyan,.963);
      }
      for(let i=0;i<3;i++){
        const [px,py]=[[5.16,3.55],[4.76,3.824],[5.07,4.13]][i];
        pearlBall(q,s*px,py,0,.119-i*.02,9);
      }
      star(s*4.49,4.44,0,.274,light,s*.16,4);halo(s*4.49,4.44,0,light,1.73);
      // Two pearl swags, suspended from the crest.
      const strand=t=>[s*(.477+t*3.96),6.357-1.914*t-.666*sin(PI*t),0];
      thread(q,16,strand,.018,shellGold);
      for(let i=1;i<=12;i++){
        const [px,py]=strand(i/12);
        if(i%4===0)pearlBall(q,px,py,0,.111,9);
        else gem(px,py,0,.061,.067,pearl);
      }
    }
    shell(q,0,5.97,0,1.339,true);
    for(const s of [1,-1]){
      rod(s*1.842,5.737,0,s*1.842,4.669,0,.035,shellGold);
      pearlBall(q,s*1.842,5.226,0,.123,10);
      star(2.45*s,4.756,0,.239,ivory,.08*s,4);halo(2.45*s,4.756,0,pearl,1.37);
    }
    band(0,4.763,0,2.216,.413,.157,lagoon,.18);
    band(0,4.763,0,2.109,.349,.189,light,.084);
    faces(g,ribbon,4.112,.579,4.763,.2);
  }
  const warm=[ivory,amber,gold,light], sea=[pearl,cyan,gold,light], rose=[pink,ivory,amber,berry];
  function add(name,x,z,size,build,kind='',yaw=0,scale=1){
    chunks.push({name,x,z,size,build,kind,yaw,scale,g:null,last:0});
  }
  // Double swags and star drops, strung along two eave cables. Ground supports
  // stay on residential verges, the edge of the promenade and the bridge rails.
  function gallery(label,style,axis,across,from,to,count,w,height,hung,bridge=false){
    const [rim,ice,honey,accent,edge,lamp]={
      silk:[0xffae38,0xfff4c7,0xffce57,0xff732e,0xa0431c,red],
      moon:[0x76ecfa,0xc6fbff,0xffde85,0x9397ff,0x3875ac,jade],
      sakura:[0xff77ac,0xffd4e8,0xffe492,0xff94cf,0xb64b78,wine],
      tide:[0x28cfce,0xc3fffa,0xffe89c,0x60bbff,0x146987,jade],
      iris:[0xba91ff,0xe2d8ff,0xffdf99,0xff9ad3,0x8067c1,wine]
    }[style];
    const step=(to-from)/count,mid=(from+to)*.5,x=axis?mid:across,z=axis?across:mid;
    const facades=hung?(opts.houses||[]).filter(b=>!b.deco&&(b.kind==='shop'||b.kind==='house')&&b.w>=3):[];
    const support=(x,z)=>facades.find(b=>Math.abs(b.z-z)<.13&&Math.abs(x-b.x)<b.w*.5-.03);
    add(label,x,z,Math.hypot((to-from)/2,w)+2,(q,g)=>{
      g.userData.arcade=style;
      const {v,I,star,gem,halo,rod,lantern}=q;
      q.at(0,0,0,axis?PI/2:0);
      const offset=t=>ground(axis?mid+t:across,axis?across:mid+t)-ground(x,z);
      const tiny=w<1.9,S=tiny?.71:1;
      // Thin, double-sided cords. Beads use the same point batch as the lamp glow.
      function strand(ax,ay,az,bx,by,bz,sag,n,size,main=false){
        // Each segment shares its neighbour's two vertices. Cant the narrow
        // ribbon across the camera axis so it is visible from the street.
        const t0=main?.012:.008,dx=ax===bx?t0:.22*t0,dz=t0*(axis?-1:1)*(bz===az?1:.34);
        let prev=-1;
        for(let i=0;i<=n;i++){
          const t=i/n,X=ax+(bx-ax)*t,Y=ay+(by-ay)*t-4*t*(1-t)*sag,Z=az+(bz-az)*t;
          const cur=v(X-dx,Y-t0,Z-dz,edge);
          v(X+dx,Y+t0,Z+dz,rim);
          if(i)I.push(prev,prev+1,cur,cur,prev+1,cur+1);
          prev=cur;
          if(!i||i===n)continue;
          const c=i%4===0?accent:i%2?ice:honey;
          halo(X,Y,Z,c,-size*(i%2?1:1.19));
          if(main&&i%2===1){
            const length=i%4===3?.207:.117;
            const a=v(X-.008,Y,Z,rim);
            v(X+.008,Y,Z,ice);v(X-.008,Y-length,Z,rim);v(X+.008,Y-length,Z,ice);
            I.push(a,a+1,a+2,a+2,a+1,a+3);
            if(!low)gem(X,Y-length,Z,.038,.06,c,1.27);
            halo(X,Y-length,Z,i%4===3?honey:rim,-.265);
          }
        }
      }
      function tassel(X,Y,Z){
        if(!low)return lantern(X,Y,Z,.17,lamp);
        const hot=lamp===red?apricot:lamp===wine?pink:cyan;
        q.lathe(X,Y,Z,[[-.183,.061,gold],[-.143,.093,lamp],[-.088,.15,lamp,1.25],[0,.17,hot],[.109,.133,lamp,1.33],[.154,.071,gold],[.174,.058,light]],6);
        rod(X,Y-.17,Z,X,Y-.302,Z,.013,amber,3,.029);
        halo(X,Y,Z,hot,.937);
      }
      // Five neighbourhoods share the same double swag. Their pendants are
      // reliefs built into the same two buffers, including the reversed view.
      function pendant(X,Y,Z,R,i,featured){
        const side=Math.sign(i),end=Math.abs(i)===2;
        const V=(x,y,z,c,l)=>v(X+x*R,Y+y*R,Z+z*R,c,l);
        const jewel=(x,y,r,h,c)=>gem(X+x*R,Y+y*R,Z,r*R,h*R,c,1.17);
        const bead=(x,y,c,d)=>halo(X+x*R,Y+y*R,Z,c,-d*R);
        const point=(x,y,r,c,n=5,a=0)=>star(X+x*R,Y+y*R,Z,r*R,c,a,n);
        function fold(ax,ay,bx,by,c,d,l=.11){
          const a=V(ax,ay,.02,c,1.15),b=V(bx,by,.02,c,.96),
            u=V(l+ax,ay,0,d),w=V(l+bx,by,0,d);
          I.push(a,b,u,b,w,u);
        }
        // A small faceted narrow leaf or petal pointing from root to tip.
        function petal(ax,ay,bx,by,w,c,q){
          const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),u=w*dy/len,t=-w*dx/len;
          const x=ax+dx*.57,y=ay+dy*.57;
          const a=V(ax,ay,0,c,.88),b=V(x+u,y+t,0,c),e=V(bx,by,0,q),
            d=V(x-u,y-t,0,c,.84),m=V(x,y,w*.54,q,1.37);
          I.push(a,b,m,b,e,m,e,d,m,d,a,m);
        }
        function cherry(r){
          // Notch in each petal, with a pale rim and a warm pollen centre.
          for(let j=0;j<5;j++){
            const a=j*TAU/5+.095*side;
            const p=(x,y,z,c,l)=>V(r*(x*cos(a)+y*sin(a)),r*(y*cos(a)-x*sin(a)),z,c,l);
            const k=p(0,.16,0,0xf4356b),m=p(0,.58,.11,0xff7898,1.1);
            p(-.4,.56,0,0xff507c);p(-.39,.87,0,0xff96c0);p(-.15,1,0,0xffd1de);
            p(0,.865,0,0xff80ae);p(.15,1,0,0xffd1de);p(.39,.87,0,0xff99b3);p(.4,.56,0,0xff5386);
            for(let u=k+2;u<k+8;u++)I.push(m,u,u+1);
            I.push(m,k,k+2,m,k+8,k);
          }
          jewel(0,0,.24,.25,light);bead(0,0,light,.96);
        }
        function curve(n,fn,outer,inside){
          for(let j=0;j<=n;j++){
            const [a,b,c,d]=fn(j/n),p=V(a,b,0,outer);V(c,d,.055,inside,1.24);
            if(j)I.push(p-2,p-1,p,p,p-1,p+1);
          }
        }
        if(style==='sakura'&&end){
          cherry(1.59);bead(0,-1.92,honey,1.1);
        }else if(style==='sakura'&&!side&&featured){
          cherry(1.58);point(0,0,.8,honey);
        }else if(style==='moon'&&!side){
          // A crescent traced with two different arcs, open toward the star.
          curve(24,t=>{
            const a=.35+4.47*t;
            return [-.13+1.52*cos(a+1),.1+1.52*sin(a+1),
              -.13+1.52*cos(a+1)+.69*sin(t*PI),.1+1.52*sin(a+1)+.42*sin(PI*t)];
          },0xffae36,0xfff4af);
          point(.31,.29,.88,honey,5,.15);bead(-1.37,-.24,light,.99);
          point(1.14,1.01,.31,ice,4);point(.03,1.7,.17,honey,4);
        }else if(style==='moon'&&end){
          jewel(0,0,.76,1.53,0x73f3ff);bead(0,-1.82,ice,1.08);
        }else if(style==='iris'&&end){
          // Two falling rows, alternating lilac, mauve and lavender.
          for(let j=0;j<4;j++)for(const s of [-1,1]){
            const f=1-j*.145,h=-j*.79+1.04+(s<0?.23:0);
            petal(0,h,s*1.22*f,h-1.37*f,.62*f,j<2?0x8a41e1:0xd270f2,j===0?0xc7a5ff:0xffcffc);
          }
          jewel(0,-2.21,.34,.72,ice);bead(0,-2.96,honey,1.19);
        }else if(style==='iris'&&!side&&featured){
          for(const s of [-1,1])for(let j=0;j<3;j++)
            petal(s*.16,1.36,s*(1.44-.24*j),1.58-j*.49,.216,0x803bca,0xe6c1ff);
          point(0,0,1,honey);jewel(0,-1.21,.136,.35,0xe1acff);
          bead(0,-1.64,ice,.64);
        }else if(style==='silk'&&!side&&featured){
          // Double red and gold diamond with interlocking corner loops.
          for(const r of [1.33,1.53])curve(4,t=>{
            const a=t*TAU;
            return [r*sin(a),r*cos(a),(r-.105)*sin(a),(r-.105)*cos(a)];
          },r>1.4?0xff4811:amber,r>1.4?0xff6f32:light);
          for(const s of [-1,1]){
            jewel(s*1.47,0,.15,.22,light);
            bead(s*1.47,0,light,.73);
          }
          point(0,0,.94,honey);
          jewel(0,-1.46,.18,.2,red);
          for(let j=-1;j<=1;j++)fold(j*.073-.04,-1.53,j*.21-.04,-2.12+.12*Math.abs(j),0xff3511,0xff9d21,.125);
        }else if(style==='silk'&&end){
          point(0,0,1.18,0xff5820,4);
          point(0,0,.84,0xffb334,4,PI/4);jewel(0,0,.37,.42,light);
          fold(-.14,-1,-.18,-2.04,0xfe280e,0xff8826,.29);
          bead(0,-2.21,honey,1.12);
        }else if(style==='tide'&&end){
          // Radial scallop with a pearl nestled at the hinge.
          for(let j=-3;j<=3;j++){
            const a=j*.349;
            petal(0,-.71,1.78*sin(a),-.71+1.96*cos(a),.413,j%2?0x31b6f2:0x279aa6,0xc0fff7);
          }
          jewel(0,-.68,.5,.54,ivory);bead(0,-.68,honey,1.37);
        }else if(style==='tide'&&!side&&featured){
          for(const s of [-1,1])curve(16,t=>{
            const a=t*TAU*.92,r=1.08-.98*t;
            return [s*(1.03-r*cos(a)),.05-r*sin(a),s*(1.03-(r-.19)*cos(a)),.05-(r-.19)*sin(a)];
          },0x25bede,0xaafffa);
          point(0,.17,.97,honey);jewel(0,-.98,.205,.225,ivory);bead(0,-.98,ice,.96);
        }else point(0,0,1,side?ice:honey,side?4:5,.132*i);
        halo(X,Y,Z,side?rim:honey,R*(side?3.18:3.65));
      }
      const n=w>3?24:tiny?12:16;
      const span=w*(bridge?.19:.232),upper=w*.075;
      for(let j=0;j<=count;j++){
        const d=(j-count*.5)*step,H=offset(d),key=j%2===0,y=height+H;
        // Regular jewel drops alternate with the five-pointed star and four sparks.
        const sag=span*(key?1:hung?1.29:1.7);
        strand(-w,y,d,w,y,d,sag,n,key?.258:.217,key);
        if(key)strand(-w,y+.019,d+.035,w,y+.019,d+.035,upper,n-3,.183);
        const num=tiny?1:2;
        for(let i=-num;i<=num;i++){
          if(!key&&Math.abs(i)!==num)continue;
          const u=i/(num+2),X=w*u,top=y-sag*(1-u*u);
          const R=(i?.145:.305)*S,drop=(key?(hung?.799:.685)-.142*Math.abs(i):.365)*S;
          const rise=key&&!tiny&&!i?(style==='silk'?.28:style==='moon'?.15:style==='sakura'?.127:.084):0;
          const Y=top-drop+rise;
          rod(X,top,d,X,Y+R*.43,d,.011,gold,3);
          halo(X,top-(drop-rise)*.32,d,ice,-.19);
          if(key&&!tiny)pendant(X,Y,d,R,i,j%4===0||j===count);
          else {
            star(X,Y,d,R,i?ice:honey,.132*i,i?4:5);
            halo(X,Y,d,i?rim:honey,R*3.83);
          }
        }
        for(const s of [-1,1]){
          const p=w*s,wall=hung&&(key||count===2)&&support(mid+d,across-s*4);
          if(!hung&&key){
            q.lathe(p,H,d,[[0,.128,edge],[.114,.13,honey],[.23,.057,edge],[height-.26,.046,edge],[height-.13,.087,honey],[height,.062,edge]],5);
            for(let i=1;i<12;i++)halo(p-s*.052,H+height*i/12,d,i%3?ice:honey,-.223);
            star(p,y+.219,d,.184,honey,s*.17);halo(p,y+.219,d,rim,.76);
          }else if(wall){
            // Suspended above the shop signs, with no posts along the storefront.
            if(wall.fl===1){
              rod(s*4.06,H+3.04,d,s*4.06,y+.4,d,.032,edge,4);
              gem(s*4.06,y+.438,d,.071,.137,honey);
            }
            rod(p,y,d,s*4.06,y+.08,d,.021,copper,3);
            rod(p,y,d,s*4.06,y+.376,d,.012,gold,3);
          }
          if(key){gem(p,y,d,.069,.109,honey);halo(p,y,d,ice,.471);}
          if(key&&!tiny){
            const X=p*.801,top=y-sag*(1-.801*.801);
            rod(X,top,d,X,top-.4,d,.012,gold,3);
            tassel(X,top-.551,d);
          }
          if(!j)continue;
          const a=d-step,L=offset(a),oldY=height+L;
          // Longitudinal pearl swags carry the eye down the lane.
          rod(p,oldY,a,p,y,d,.018,edge,3);
          strand(p,oldY,a,p,y,d,.49,low?8:12,.216);
          if(bridge&&key){
            const start=d-2*step;
            strand(p,1.15+offset(start),start,p,1.15+H,d,.15,18,.192);
          }
          if(!tiny&&key){
            const u=.614,X=p*u,h=upper*(1-u*u)-.019,start=d-2*step;
            strand(X,height+offset(start)-h,start+.035,X,y-h,d+.035,.28,low?16:24,.183);
          }
        }
      }
    });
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
  add('天后大街・燕尾迎春門',29.1,-64,8,streetGate,'gate');
  add('南岸・珠光貝殼門',0,79,9,pearlGate,'gate',PI);
  // The temple square and the market. No columns on the main incense route.
  spans('天后宮・迎賓燈',0,0,[18.8,38.86],5.74,5.53,warm,1);
  // Keep the gaps in the original red-lantern rows clear on BOTH maps.
  // Shop streets are suspended above all fasciae and have no posts, even at ends.
  if(modern){
    gallery('老街・萬家燈火','silk',true,-77,46.49,85,12,2.42,5.94,true);
  }else{
    gallery('老街・萬家燈火','silk',true,-77,46.49,62.6,6,2.42,5.94,true);
    gallery('老街・萬家燈火','silk',true,-77,69,77,2,2.42,5.94,true);
  }
  gallery('東村・紫藤星雨','iris',true,-77,97.6,121,8,2.42,5.94,true);
  gallery('西村・櫻花迴廊','sakura',false,-23,-115.5,-67.5,14,2.27,4.49,false);
  // Southern promenade left and right. Leave the centre open for the main avenue.
  gallery('南岸・貝浪之徑','tide',true,60.6,-32,-5,8,2.15,4.5,false);
  gallery('南岸・貝浪之徑','tide',true,60.6,5,24,6,2.15,4.5,false);
  // Do not cross the pre-existing gateway (-50.75), main shops, or their doorways.
  spans('天后大街・星瀑',29.1,0,[48.7,30,12,-20,-37,-110,-122],2.58,4.92,sea,1);
  // Small festival lamps and luminous shells mark the paths without aerial effects.
  function knotLamp(q,r,c){
    q.lantern(0,r*.19,0,r*.245,c,true);
    q.hoop(0,r*.21,0,r*.377,.035,gold,24);
    q.star(0,r*.63,0,r*.119,light,0,4);
    q.halo(0,r*.63,0,light,.74);
  }
  add('夜市・鎏金燈籠',12.23,33.9,13,q=>{
    q.at(0,0,0,PI/2);
    for(const x of [-12.25,12.25])q.pole(x,0,0,5.12,.073,red);
    q.wire(-12.25,5.07,0,12.25,5.07,0,.48,40,warm,1);
  });
  add('美食廣場・團圓燈',46.9,-91,15,q=>{
    for(const s of [-1,1]){
      q.at(s*10.1,0,0);q.pole(0,0,0,2.3,.089,red);q.at(s*10.1,2.3,0);knotLamp(q,1.62,red);
      q.at(0,0,0);
      q.wire(s*10.1,3.55,0,s*5.9,4.55,-8.38,.5,17,rose,1);
      q.pole(s*5.9,0,-8.38,4.55,.079);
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
      const shop=b.kind==='shop',w=Math.min(shop?b.w*.5-.78:b.w*.413,3.77),u=Math.sin(b.ry),v=Math.cos(b.ry);
      const reach=shop?.78:.49,bx=b.x+u*reach,bz=b.z+v*reach,h=shop?5.21:(modern?3.054:2.995);
      q.at(bx-x,ground(bx,bz)-ground(x,z),bz-z,b.ry);
      q.wire(-w,h,0,w,h,0,shop?.29:.069,shop?14:9,shop?warm:rose,0,.054);
      for(const s of [-1,1]){
        q.rod(w*s,h,-reach-.03,w*s,h,.072,.027,gold);
        if(shop&&!(b.z>=-90&&b.z<=-84&&b.x>4&&b.x<20)){q.rod(w*s,h,0,w*s,h-.23,0,.015,copper);q.lantern(w*s,h-.4,0,.227,red);}
        else q.star(w*s,h-(shop?.13:.082),0,shop?.166:.092,gold);
      }
    }
  });
  // Match the deck and rail dimensions of both versions of the three bridges.
  for(const [cx,W,L] of (modern?[[-23,6.35,12],[29.12,8,13],[61.5,2.91,12.7]]:[[-23,6.4,12.8],[28,3.5,14],[61.5,3.2,12.8]])){
    const half=L*.5-.27;
    gallery('河橋・星河長廊','moon',false,cx,-137.5-half,-137.5+half,4,W*.5-.123,4.75,false,true);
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

  for(const s of [-1,1]){
    boardwalk('海濱・星光岸',s*22,71.2,0,5,6.24,3.15,sea,jade);
    boardwalk('海岸・燈塔步道',s*49,87,0,4,6.2,2.74,warm,jade);
    boardwalk('廟埕・星垂',s*6.56,31,PI/2,4,6.18,4.95,warm,red);
    add('海岸・夜明珠',s*9,86,5,q=>{
      for(let i=0;i<3;i++){
        const x=(i-1)*2.26,h=i===1?2.49:1.52;
        q.at(x,0,0);q.pole(0,0,0,h,.08,jade);q.at(x,h,0);shell(q,0,0,0,i===1?.62:.43,false);
      }
    });
  }
  // Build nearby decorations in small batches. Decorations don't participate in floor picking or the town collider.
  // A quieter finish in the forest. Low lanterns leave the view from the campsite open.
  boardwalk('北岸・林道燈',27,-147,0,3,4.95,3.14,warm,jade);
  for(const s of [-1,1]){
    boardwalk('西村・巷燈',-57.75,-84+s*20.7,0,3,5.25,5.11,rose,red);
    add('天后山・星願',66+s*4.7,-211,4,q=>{
      q.pole(0,0,0,2.16,.085,red);q.at(0,2.18,0);knotLamp(q,1.32,jade);
    });
  }
  boardwalk('北岸・東池',98,-159,0,3,4.5,2.96,warm,jade);
  boardwalk('北岸・西池',29,-162,0,3,4.5,2.96,warm,jade);
  function make(e){
    if(e.kind&&!ribbon)ribbon=plaque(768,108);
    const g=guard(new T.Group()),q=batch(g);
    e.build(q,g);q.finish();
    g.name=e.name;g.position.set(e.x,ground(e.x,e.z),e.z);g.rotation.y=e.yaw;
    g.scale.setScalar(e.scale);g.updateMatrixWorld(true);
    e.g=g;root.add(g);
  }
  function release(e){
    if(!e.g)return;
    root.remove(e.g);
    for(const c of e.g.children)c.geometry?.dispose();
    e.g=null;
  }
  const queue=[];
  function around(x,z,hide){
    queue.length=0;
    for(const e of chunks){
      const d=Math.hypot(e.x-x,e.z-z)-e.size,ok=d<(e.kind?low?38:59:low?24:36)&&!(hide&&e.kind==='mainGate');
      if(e.g)e.g.visible=ok;
      if(ok){e.last=tm;if(!e.g){e.cost=d-(e.kind?7:0);queue.push(e);}}
      else if(e.g&&!e.kind&&(d>(low?54:81)||tm-e.last>12))release(e);
    }
    queue.sort((a,b)=>b.cost-a.cost);
  }
  let lastX=1e4,lastZ=1e4,hiddenStage=false;
  function step(dt,camera,x,z,night,frame){
    if(!frame.active){
      if(wasOn){root.visible=false;wasOn=false;queue.length=0;}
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
    // Align the glow with the clock at every gate, even after tab suspension.
    const s=(now-clockAt)/1000, goldWash=Math.min(1,Math.max(0,s/.8),Math.max(0,(15-s)/5));
    glow.uniforms.phaseNY.value=TAU*((now%8000)/8000);
    glow.uniforms.shimmerNY.value=reduce?0:night*(s>=-10&&s<0?1.27:.76);
    glow.uniforms.gildNY.value=goldWash;
    if(chunks.some(e=>e.kind&&e.g?.visible))writeClock(now);
    solid.color.setRGB(1,.94+.04*night,.92+.05*night);
    glow.uniforms.px.value=(frame.height||Math.min(1440,innerHeight*(window.devicePixelRatio||1)))*.5*camera.projectionMatrix.elements[5];
    glow.uniforms.night.value=night;
  }
  function dispose(){
    for(const e of chunks)release(e);
    if(shapes)for(const s of shapes)s.dispose();
    for(const c of [dial,ribbon,...inlays])if(c){c.tex.dispose();c.mat.dispose();}
    glow.dispose();solid.dispose();scene.remove(root);
  }
  return {step,dispose};
};
})();
