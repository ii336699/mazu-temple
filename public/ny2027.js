/* 跨年夜煙火。
   12/25 16:02 主委「跨年全伺服器煙火 廟裡更是全廟煙火 整座廟都放 要華麗 有安排 不是隨便亂放」
   12/28 14:08 主委「煙火每個地區煙火不一樣 你設計一下 每個都１分半 我之後給你音樂 你先拿現有的做 每個地區的時間不同 晚上21 22 23 00:00 各一場
   最後一場在廟裡 是整間廟的煙火 也是最精彩的這個三分鐘 最後會有happy new year閃亮字樣煙火」
   Four shows: 21:00 天后小鎮 W, 22:00 海邊 S, 23:00 森林 F（人在望月丘陵的看 M）— 90 s each; 00:00 天后宮 T — three minutes, the whole temple, 2027 / HAPPY NEW YEAR.
   Loaded only when one of them is announced. Every star is one row in a buffer, written once when its shell is fired; where it is, how long its tail is and what
   colour it has is worked out on the graphics card from the time alone. So thousands can be up at once, tails follow the real curved path, and anyone who
   joins half-way simply starts at the right moment. The stars stand at their real place in the world: from the next area they are seen far away over the roofs. */
window.MZ_NY2027=function(A){
const T=A.T, LOW=!!A.low, DEN=A.mini?(LOW?.24:.3):LOW?.55:1, LEN=A.len||184;
/* ---------------- stars on the graphics card ---------------- */
const VS=`attribute vec4 a0,a1,a2,a3,a4; uniform float uT,uAsp,uMinW,uL,uSea; uniform vec4 uW;
varying vec3 vC; varying float vA,vU,vCap,vS,vK,vG,vM; varying vec2 vQ;
float hs(float n){ return fract(sin(n)*43758.5453); }
vec3 at(float t){ float k=a4.x, e=1.-exp(-k*t); vec3 p=a0.xyz+a1.xyz*e/k; p.y-=a4.y*(t-e/k)/k; float kd=floor(a3.w+.5), s=a4.w*6.283;
  if(kd==6.){ float m=min(t,1.5); p+=vec3(sin(t*1.9+s)*.9*m,sin(t*2.7+s)*.25*m,cos(t*1.5+s*2.)*.9*m); }
  if(kd==9.){ float m=min(t,1.2); p+=m*vec3(sin(t*7.+s),sin(t*6.1+s*2.),sin(t*6.6+s*3.)); }
  return p; }
vec4 pr(vec3 p){ vec4 w=modelMatrix*vec4(p,1.);
#ifdef MIR
  vec3 m=vec3(w.x,2.*uL-w.y,w.z), C=cameraPosition; float s=(C.y-uL)/max(.01,C.y-m.y); vec3 q=C+(m-C)*s; vQ=q.xz; vM=w.y>uL?1.:0.;
  vec4 h=projectionMatrix*viewMatrix*vec4(m,1.), b=projectionMatrix*viewMatrix*vec4(q+vec3(0.,.06,0.),1.); h.x+=h.w*(sin(q.z*1.9+uT*2.1)*.008+sin(q.x*.8-uT*1.3)*.006); h.z=b.z/max(.01,b.w)*h.w; return h;
#else
  return projectionMatrix*viewMatrix*w;
#endif
}
void main(){ float t=uT-a0.w, L=a1.w, kd=floor(a3.w+.5); vA=0.; vQ=vec2(0.); vM=1.;
  if(t<0.||t>L){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float f=t/L, u=position.x, tr=a4.z, tu=max(0.,t-tr*(1.-u)); vec3 P=at(tu); vec4 h=pr(P);
  if(h.w<.3){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec4 n=pr(at(tu+.03+tr*.06)), o=pr(at(max(0.,tu-.03-tr*.06))); vec2 d=(n.xy/max(.3,n.w)-o.xy/max(.3,o.w))*vec2(uAsp,1.); float l=length(d); vec2 dir=l>1e-6?d/l:vec2(0.,1.), nr=vec2(-dir.y,dir.x);
  h.z=min(h.z,h.w*.9998); float w=a2.w*.25/pow(h.w,.75); if(kd==10.) w=a2.w/h.w; else w=clamp(w,uMinW,max(uMinW*2.6,kd==11.?.024:.0125));
  if(tr>.0) w*=.55+.45*u;
#ifdef MIR
  w*=kd==10.?1.:2.2;
#endif
  vec2 p=h.xy/h.w*vec2(uAsp,1.)+dir*position.z*w+nr*position.y*w; float zz=h.z;
#ifndef MIR
  if(kd==4.||kd==11.) zz=-h.w*.98; /* the letters: never hidden behind a roof */
#endif
  gl_Position=vec4(p/vec2(uAsp,1.)*h.w,zz,h.w);
  vec3 c=mix(a2.rgb,a3.rgb,smoothstep(.22,.6,f)); float a=f<.5?1.:pow(1.-(f-.5)*2.,1.5), sd=a4.w;
  if(kd==1.) a*=f<.12?1.:(fract(t*(4.5+sd*2.)+sd*9.)<.38?1.25:.03);
  else if(kd==2.) a*=.25+.95*pow(.5+.5*sin(t*(5.+sd*5.)+sd*40.),2.);
  else if(kd==3.){ float q=fract(t*.42+sd*.12); c=clamp(abs(fract(q+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.)*.85+.15; }
  else if(kd==4.) a=smoothstep(0.,.25,t)*(1.-smoothstep(.8,1.,f))*(.8+.2*sin(t*4.+sd*44.));
  else if(kd==11.){ float q=fract(t*(.55+sd*.5)+sd*17.), k=pow(max(0.,1.-abs(q-.5)*7.),2.); c=mix(c,vec3(1.),k*.9); a=smoothstep(0.,.2,t)*(1.-smoothstep(.84,1.,f))*(.62+1.1*k); gl_Position.xy+=vec2(-position.y/uAsp,position.z)*w*.55*k*h.w; }
  else if(kd==5.){ float q=(a1.x/max(.01,length(a1.xyz)))*.5+.5, g=f*1.75-.3-q*.8; c=g>0.?a3.rgb:a2.rgb; a*=smoothstep(.0,.14,abs(g)); }
  else if(kd==7.&&f>.62){ float r=hs(floor(t*26.)+sd*91.); c=vec3(1.,.93,.72); a=r>.6?1.3:.05; a*=1.-smoothstep(.9,1.,f); }
  else if(kd==10.) a=smoothstep(0.,.07,f)*pow(1.-f,1.7);
  if(kd!=10.) c=pow(c,vec3(kd==4.||kd==11.?1.25:1.75)); if(kd!=4.&&kd!=10.&&kd!=11.) a*=mix(.16,1.,smoothstep(0.,.34,t)); vC=c; vA=a; vU=tr>0.?u:1.; vCap=position.z; vS=position.y; vK=kd; vG=tu*19.+sd*50.; }`;
const FS=`uniform float uT,uGain; uniform vec4 uW; varying vec3 vC; varying float vA,vU,vCap,vS,vK,vG,vM; varying vec2 vQ;
float hs(float n){ return fract(sin(n)*43758.5453); }
void main(){ float d=length(vec2(vCap,vS)); if(d>1.||vA<.004) discard;
#ifdef MIR
  if(vM<.5||vQ.x<uW.x||vQ.x>uW.y||vQ.y<uW.z||vQ.y>uW.w) discard;
#endif
  if(vK>9.5&&vK<10.5){ float g=exp(-d*d*3.6)-.027; if(g<=0.) discard; gl_FragColor=vec4(vC,g*vA*uGain); return; }
  float g=exp(-d*d*4.2), a=vA*g*mix(.1,1.,vU*vU)*uGain; if(vK>7.5&&vK<8.5){ float q=hs(floor(vG)+floor(uT*9.+hs(floor(vG))*9.)*3.1); a*=vU>.93?1.:.3+1.1*step(.52,q); }
  if(a<.004) discard; float core=exp(-d*d*11.)*vU*vU; gl_FragColor=vec4(mix(vC*1.12,vec3(1.),core*.2),min(a,.95)); }`;
const uni={uT:{value:0},uAsp:{value:1},uMinW:{value:.0016},uGain:{value:1.3},uL:{value:0},uSea:{value:0},uW:{value:new T.Vector4()}};
const mat=new T.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
const mir=new T.ShaderMaterial({uniforms:{...uni,uGain:{value:.42}},defines:{MIR:1},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
const root=new T.Group(), roots=[]; root.name="2027 跨年煙火"; Object.assign(root.userData,{mapKeep:1,mzRC:"g",noBuild:1,zoneKeep:1,islKeep:1,noMerge:1});
function pool(N,S){ const rows=[[1,1]]; for(let i=0;i<=S;i++) rows.push([1-i/S,0]); rows.push([0,-1]); const p=[], ix=[]; rows.forEach(([u,c],i)=>{ p.push(u,-1,c,u,1,c); if(i) ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2); });
  const g=new T.InstancedBufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(p,3)); g.setIndex(ix); const D=new Float32Array(N*20).fill(0), b=new T.InstancedInterleavedBuffer(D,20,1); b.setUsage(T.DynamicDrawUsage); for(let k=0;k<5;k++) g.setAttribute("a"+k,new T.InterleavedBufferAttribute(b,4,k*4)); g.instanceCount=0;
  const P={N,D,b,g,head:0,used:0,lo:1e9,hi:-1,end:-1e9,peak:0}; for(const m of [mat,mir]){ const o=new T.Mesh(g,m); o.frustumCulled=false; o.renderOrder=m===mir?6:5; Object.assign(o.userData,root.userData); o.visible=m!==mir; root.add(o); if(m===mir) roots.push(o); } return P; }
const PS=A.mini?pool(2600,1):pool(LOW?18000:46000,1), PL=A.mini?pool(900,7):pool(LOW?3400:9500,LOW?7:10);
const HEX=new Map(), rgb=h=>{ if(typeof h!=="string") return h; let c=HEX.get(h); if(!c){ const n=parseInt(h.slice(1),16); c=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]; HEX.set(h,c); } return c; };
let R=Math.random; const rng=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
let FL=1; /* the audience side: 1 looks north (−z), −1 looks out to sea (+z) */ let OX=0,OZ=0;
/* one star. t birth; x,y,z local (x right, z towards the audience); v; o: L life, c,d colours, s size, k drag, g gravity, r tail in seconds, q kind */
function star(long,t,x,y,z,vx,vy,vz,L,c,d,s,k,g,r,q){ const P=long?PL:PS, i=P.head, D=P.D, j=i*20; P.head=(i+1)%P.N; if(D[j+3]+D[j+7]>NOW&&D[j+7]) lost++; if(i+1>P.used) P.used=i+1; if(i<P.lo) P.lo=i; if(i>P.hi) P.hi=i; if(t+L>P.end) P.end=t+L; c=rgb(c); d=rgb(d||c);
  D[j]=OX+x*FL; D[j+1]=y; D[j+2]=OZ+z*FL; D[j+3]=t; D[j+4]=vx*FL; D[j+5]=vy; D[j+6]=vz*FL; D[j+7]=L; D[j+8]=c[0]; D[j+9]=c[1]; D[j+10]=c[2]; D[j+11]=s; D[j+12]=d[0]; D[j+13]=d[1]; D[j+14]=d[2]; D[j+15]=q||0; D[j+16]=k; D[j+17]=g; D[j+18]=r||0; D[j+19]=R(); }
const GA=Math.PI*(3-Math.sqrt(5)); function ball(n,cb){ n=Math.max(6,Math.round(n*DEN*(n>100?1.3:1))); const o=R()*6.28; for(let i=0;i<n;i++){ const u=1-2*(i+.5)/n, th=i*GA+o, q=Math.sqrt(1-u*u); cb(q*Math.cos(th),u,q*Math.sin(th),i,n); } }
const halo=(t,x,y,z,c,s,L=1.5,a=.13)=>{ const q=rgb(c); star(0,t,x,y,z,0,0,0,L,[q[0]*a,q[1]*a,q[2]*a],null,s,1,0,0,10); };
const where=(p0,v,k,g,t)=>{ const e=1-Math.exp(-k*t); return [p0[0]+v[0]*e/k,p0[1]+v[1]*e/k-g*(t-e/k)/k,p0[2]+v[2]*e/k]; };
/* ---------------- pictures and letters: drawn on a small canvas, one star per dot ---------------- */
const PIC=new Map();
function pic(key,draw,step,W=360,H=260){ let p=PIC.get(key); if(p) return p; const c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"); x.fillStyle=x.strokeStyle="#fff"; x.lineCap=x.lineJoin="round"; x.translate(W/2,H/2); draw(x); const d=x.getImageData(0,0,W,H).data; p=[]; let row=0, a=1e9,b=-1e9,e=1e9,f=-1e9;
  for(let yy=step/2;yy<H;yy+=step*.866,row++) for(let xx=(row%2?step:step/2);xx<W;xx+=step){ const i=((yy|0)*W+(xx|0))*4; if(d[i+3]>120){ p.push([xx-W/2,H/2-yy,d[i]>200&&d[i+1]<120?1:d[i+2]>200&&d[i]<120?2:0]); a=Math.min(a,xx); b=Math.max(b,xx); e=Math.min(e,yy); f=Math.max(f,yy); } }
  p.w=b-a; p.h=f-e; p.forEach(q=>{ q[0]-=(a+b)/2-W/2; q[1]-=H/2-(e+f)/2; }); PIC.set(key,p); return p; }
const FONT="900 %px 'Arial Black','Arial Rounded MT Bold','Helvetica Neue',Arial,sans-serif";
/* a line of words, fine enough to read: fifteen rows of stars to a letter */
const line=(s,step=5.2)=>pic("l"+s,x=>{ x.font=FONT.replace("%",96); x.textAlign="center"; x.textBaseline="middle"; const m=x.measureText(s).width; if(m>1160) x.scale(1160/m,1160/m); x.fillText(s,0,0); },step,1200,130);
const word=(s,px=120,step=6.2)=>pic("w"+s+step,x=>{ x.font=FONT.replace("%",px); x.textAlign="center"; x.textBaseline="middle"; const m=x.measureText(s).width; if(m>340) x.scale(340/m,340/m); x.fillText(s,0,0); },step);
/* where this phone's owner is and which way the sky show lies from there: pictures turn to face them, and the letters open in front of them */
function facing(cx,cz){ const e=A.eye(), wx=OX+cx*FL, wz=OZ+cz*FL; let dx=wx-e.x, dz=wz-e.z, l=Math.hypot(dx,dz); if(l<8){ dx=e.fx; dz=e.fz; l=Math.hypot(dx,dz)||1; } return {e,dx:dx/l,dz:dz/l}; }
/* stars glide out from the middle and stop on the drawing (kind 4: steady, over the roofs) */
function drawPic(t,p,cx,cy,cz,h,o={}){ const F=facing(cx,cz), sc=h/p.h, K=o.k||3.4, rx=-F.dz*FL, rz=F.dx*FL, L=o.L||3.2; const st=LOW&&!o.full?2:1; for(let i=0;i<p.length;i+=st){ const [a,b,ink]=p[i], X=a*sc, Y=b*sc; const c=typeof o.c==="function"?o.c(a/(p.w/2),b/(p.h/2),ink,i):(o.c||["#ffd98a","#ff9a2b"]); const dl=o.sweep?(a/p.w+.5)*o.sweep+R()*.12:0; /* (sweep: written from left to right) */ star(0,t+dl,cx,cy,cz,X*rx*K,Y*K,X*rz*K,(L-dl)*(.92+R()*.16),c[0],c[1],o.s||.95,K,o.g||0,0,o.q==null?4:o.q); } }
/* a place in front of the viewer, for the countdown and the last words: returns local x,y,z and how wide it may be */
function ahead(D,upLo){ const e=A.eye(), f=facing(ST.c[0],ST.c[2]); let dx=f.dx,dz=f.dz; if(dx*e.fx+dz*e.fz<.62){ dx=e.fx; dz=e.fz; } const wide=2*D*Math.tan(e.fov*Math.PI/360)*e.asp; return {x:(e.x+dx*D-OX)*FL,z:(e.z+dz*D-OZ)*FL,y:e.y+D*Math.tan(upLo*Math.PI/180),wide,tall:e.asp<1}; }
/* ---------------- the shells ---------------- */
const GOLD=["#ffcc6a","#ff8418"], SILV=["#f4f8ff","#9fb6dc"], W="#ffffff";
const B={
 /* 牡丹: round stars, no tails, a different heart */
 peony(t,x,y,z,r,c){ const k=1.5; ball(190,(a,b,d)=>star(0,t,x,y,z,a*r*k,b*r*k,d*r*k,2+R()*.5,c[0],c[1],1,k,1.9,.2)); ball(60,(a,b,d)=>star(0,t,x,y,z,a*r*.42*k,b*r*.42*k,d*r*.42*k,1.9+R()*.4,c[2]||GOLD[0],c[1],.95,k,1.9,0)); },
 /* 大理花: fewer, fat stars that fly far */
 dahlia(t,x,y,z,r,c){ const k=1.25; ball(74,(a,b,d,i)=>star(1,t,x,y,z,a*r*k,b*r*k,d*r*k,2.3+R()*.4,c[i%2],c[1],1.5,k,2.2,.32)); ball(40,(a,b,d)=>star(0,t,x,y,z,a*r*.5,b*r*.5,d*r*.5,2,c[2]||W,c[0],1.1,1.3,2,0,2)); },
 /* 菊: every star draws its line; the tips change colour */
 chrys(t,x,y,z,r,c){ const k=1.3; ball(150,(a,b,d)=>star(1,t,x,y,z,a*r*k,b*r*k,d*r*k,2.5+R()*.6,c[0],c[1],.85,k,2.3,.6)); if(c[2]) ball(60,(a,b,d)=>star(0,t,x,y,z,a*r*.45*k,b*r*.45*k,d*r*.45*k,2.1,c[2],c[2],.9,k,2,0)); },
 /* 錦冠: a thick gold crown that hangs and crackles away */
 kamuro(t,x,y,z,r,c){ const k=1.35; c=c||GOLD; ball(120,(a,b,d)=>star(1,t,x,y,z,a*r*k,b*r*k+1.5,d*r*k,4.4+R()*1.2,c[0],c[1],.8,k,3.2,1.5,8)); ball(70,(a,b,d)=>star(0,t+.02,x,y,z,a*r*k*.97,b*r*k*.97+1.5,d*r*k*.97,4.2+R(),c[0],W,.7,k,3.2,0,7)); },
 /* 垂柳: slow, long, down to the ground */
 willow(t,x,y,z,r,c){ const k=1.6; c=c||GOLD; ball(96,(a,b,d)=>{ if(b<-.55) return; star(1,t,x,y,z,a*r*k,b*r*k*.8+4,d*r*k,6.4+R()*1.6,c[0],c[1],.75,k,3.6,2.5,8); }); },
 /* 椰子樹 */
 palm(t,x,y,z,r,c){ const k=1.2; c=c||GOLD; const o=R()*6; for(let q=0;q<9;q++){ const th=o+q/9*6.283, el=.35+(q%2)*.45, ax=Math.cos(th)*Math.cos(el), ay=Math.sin(el), az=Math.sin(th)*Math.cos(el); const m=Math.round(9*DEN)+2; for(let i=0;i<m;i++){ const v=r*k*(.8+i/m*.4); star(1,t+i*.018,x,y,z,ax*v+(R()-.5),ay*v+2+(R()-.5),az*v+(R()-.5),2.7+R()*.5,c[0],c[1],1.25,k,4.6,.85,8); } } },
 /* 十字分裂: comets that each break into four */
 cross(t,x,y,z,r,c){ const k=1.1, ts=.85; ball(LOW?26:18,(a,b,d,i)=>{ const v=[a*r*k*1.25,b*r*k*1.25,d*r*k*1.25]; star(1,t,x,y,z,...v,ts,W,c[0],1.4,k,1.6,.3); const p=where([x,y,z],v,k,1.6,ts), l=Math.hypot(a,d)||1, e1=[-d/l,0,a/l], e2=[a*b,-(a*a+d*d),b*d]; for(let q=0;q<4;q++){ const th=q*Math.PI/2+.4, u=Math.cos(th)*r*.62, w=Math.sin(th)*r*.62; star(1,t+ts,...p,e1[0]*u+e2[0]*w,e1[1]*u+e2[1]*w,e1[2]*u+e2[2]*w,1.3+R()*.3,c[i%2],c[1],1.15,1.5,2,.3); } }); },
 /* 千輪: the shell scatters, a breath, then dozens of small flowers all over */
 senrin(t,x,y,z,r,c){ const k=1.5; ball(38,(a,b,d,i)=>{ const v=[a*r*k*1.15,b*r*k*1.15,d*r*k*1.15], ts=.75+R()*.55; star(0,t,x,y,z,...v,ts,"#ffe9b0","#ffb860",.55,k,1.4,.12); const p=where([x,y,z],v,k,1.4,ts), q=c[i%c.length]; ball(26,(e,f,g)=>star(0,t+ts,...p,e*r*.36,f*r*.36,g*r*.36,1.3+R()*.5,W,q,.85,1.8,1.2,0)); }); },
 /* 時差變色: the colour sweeps across the ball from one side to the other */
 ghost(t,x,y,z,r,c){ const k=1.55; ball(260,(a,b,d)=>star(0,t,x,y,z,a*r*k,b*r*k,d*r*k,3+R()*.15,c[0],c[1],1.05,k,1,.16,5)); ball(60,(a,b,d)=>star(0,t,x,y,z,a*r*.4*k,b*r*.4*k,d*r*.4*k,2.6,c[1],c[0],.9,k,1,0,5)); },
 /* 閃爍: stars that hang and blink */
 strobe(t,x,y,z,r,c){ const k=1.9; ball(120,(a,b,d)=>star(0,t,x,y,z,a*r*k*(.6+R()*.4),b*r*k*(.6+R()*.4),d*r*k*(.6+R()*.4),3.4+R()*1.2,c[0],c[1]||c[0],1,k,.9,0,1)); },
 /* 彩虹變色 */
 rainbow(t,x,y,z,r){ const k=1.3; ball(220,(a,b,d)=>star(0,t,x,y,z,a*r*k,b*r*k,d*r*k,3+R()*.5,W,W,1,k,1.6,.2,3)); },
 /* 金碎: a ball that breaks into crackle */
 crackle(t,x,y,z,r,c){ const k=1.5; ball(190,(a,b,d)=>star(0,t,x,y,z,a*r*k,b*r*k,d*r*k,2.1+R()*.5,c[0],c[1],.9,k,2,.08,7)); },
 /* 落葉: slow leaves of light */
 leaves(t,x,y,z,r,c){ const k=2; ball(64,(a,b,d,i)=>star(0,t,x,y,z,a*r*k*(.3+R()*.7),b*r*k*.6,d*r*k*(.3+R()*.7),6+R()*1.6,c[i%c.length],c[(i+1)%c.length],1.5,k,2.6,0,6)); },
 /* 流蜂 / 螢火: stars that wander by themselves */
 bees(t,x,y,z,r,c){ const k=1.7; ball(54,(a,b,d,i)=>star(1,t,x,y,z,a*r*k,b*r*k,d*r*k,3+R()*1.2,c[i%c.length],W,.8,k,.6,.3,9)); },
 /* 半球水花: opens on the water */
 half(t,x,y,z,r,c){ const k=1.25; ball(230,(a,b,d,i)=>{ if(b<.02) return; star(i%3?0:1,t,x,y,z,a*r*k,b*r*k*1.1,d*r*k,2.3+R()*.5,c[0],c[1],.95,k,2.4,i%3?.06:.5); }); ball(80,(a,b,d)=>{ if(b>0) star(0,t,x,y,z,a*r*.5*k,b*r*.6*k,d*r*.5*k,2,W,c[2]||c[1],.9,k,2,0,2); }); },
 /* 水母: a soft dome with long threads */
 jelly(t,x,y,z,r,c){ const k=1.7; ball(170,(a,b,d)=>{ if(b>-.05) star(0,t,x,y,z,a*r*k,b*r*k*.72,d*r*k,3.6+R()*.5,c[0],c[1],1,k,.7,0,2); }); const m=LOW?10:16; for(let i=0;i<m;i++){ const th=i/m*6.283; star(1,t+.1,x,y,z,Math.cos(th)*r*.72*k,0,Math.sin(th)*r*.72*k,4+R()*.6,c[1],c[0],.8,k,4.4,1.7,8); } }
};
let CUE=[], NOW=-99, lost=0; const at=(t,f)=>CUE.push({t,f});
const snd=(t,k,x,y,z)=>at(t,late=>{ if(!late) A.sound(k,OX+x*FL,y,OZ+z*FL); });
/* a shell that bursts exactly at t (on the beat): the climb starts earlier. from: [x,y,z] it is fired from */
let RS=1.28; /* how big a flower opens; each place has its own (below), for how far away the crowd stands */
function shell(t,ty,x,y,z,r,c,o={}){ r*=o.rs||RS; const fl=o.fl||Math.min(2.1,.9+y/55), f=o.from||[x*.55,ST.y0,z+4]; at(t-fl-.05,()=>{ const k=1.5, e=1-Math.exp(-k*fl), v=[(x-f[0])*k/e,(y-f[1])*k/e,(z-f[2])*k/e]; const g=o.tail||["#ffe2a6","#ff8a30"]; star(1,t-fl,...f,...v,fl,g[0],g[1],o.trunk?1.5:.7,k,0,o.trunk?.9:.3,8); if(o.trunk) for(let q=0;q<6;q++) star(1,t-fl+q*.03,f[0]+(R()-.5)*.5,f[1],f[2]+(R()-.5)*.5,...v,fl,g[0],g[1],1,k,0,1,8);
    B[ty](t,x,y,z,r,c,o); if(ty!=="leaves"&&ty!=="bees") { halo(t,x,y,z,(c||GOLD)[1]||GOLD[1],r*2.3,1.7,.17); { const q=rgb((c||GOLD)[0]); halo(t,x,y,z,[.45+q[0]*.55,.42+q[1]*.55,.38+q[2]*.55],r*.55,.3,.8); } } }); /* (the flash at the heart, then the glow in the smoke) */ if(!o.mute){ snd(t,r>21?"big":r>9?"boom":"pop",x,y,z); if(r>15||A.mini) snd(t-fl,"lift",f[0],f[1],f[2]); } if(ty==="crackle"||ty==="kamuro") snd(t+1.6,"crackle",x,y,z); }
/* the layer underneath: a steady, mirrored beat of middle-sized flowers, so the sky never empties between the big moments */
function under(t0,t1,step,kinds,pal,o={}){ let i=0; for(let t=t0;t<t1;t+=step,i++){ if(LOW&&i%2) continue; const c=pal[(i>>1)%pal.length], x=[14,34,24,44][i%4]*(o.k||1), y=(o.y||40)+[0,12,22,6][i%4]; pair(t,kinds[i%kinds.length],x,y,(o.z??-30)-(i%3)*3,o.r||10,c); } }
/* the outer sky, left and right: so the picture is as wide as the screen */
function wide(t0,t1,step,kinds,pal,o={}){ let i=0; for(let t=t0;t<t1;t+=step,i++){ if(LOW&&i%2) continue; pair(t,kinds[i%kinds.length],[56,68,48][i%3]*(o.k||1),(o.y||38)+[0,14,24][i%3],(o.z??-34),(o.r||12)+(i%2)*3,pal[i%pal.length]); } }
const pair=(t,ty,x,y,z,r,c,o)=>{ shell(t,ty,x,y,z,r,c,o); shell(t,ty,-x,y,z,r,c,{...o,mute:1}); };
/* 噴泉: a fountain burning from t for len seconds */
function gerb(t,x,y,z,len,h,c,o={}){ const st=.5; for(let q=0;q<len;q+=st) at(t+q-.05,()=>{ const n=Math.max(3,Math.round((o.n||11)*2*DEN)), v=Math.sqrt(h)*4.9; for(let i=0;i<n;i++){ const a=R()*6.283, s=R()*(o.sp||.9); star(0,t+q+R()*st,x,y,z,Math.cos(a)*s+(o.lx||0)*v,v*(.8+R()*.25),Math.sin(a)*s+(o.lz||0)*v,.75+Math.sqrt(h)*.14+R()*.3,c[0],c[1],.95,.7,9,.12,R()<.3?2:0); } }); }
/* 花束: a bouquet thrown straight up from the ground or a roof */
function mine(t,x,y,z,h,c,o={}){ at(t-.05,()=>{ const n=Math.round((o.n||44)*DEN), v=h*1.9; for(let i=0;i<n;i++){ const a=R()*6.283, s=Math.sqrt(R())*(o.sp||.26); star(i%4?0:1,t+R()*.06,x,y,z,Math.cos(a)*s*v,v*(.55+R()*.5),Math.sin(a)*s*v,1.3+R()*.7,c[0],c[1],.85,1.5,5,i%4?.07:.4,i%5?0:2); } halo(t,x,y+h*.35,z,c[1],h*1.1,.9,.1); }); if(!o.mute) snd(t,"pop",x,y,z); }
/* one comet from a to b, arriving after fl; ends in a small flower */
function comet(t,x,y,z,ang,h,c,o={}){ at(t-.05,()=>{ const fl=o.fl||1.15, k=1.4, e=1-Math.exp(-k*fl), dx=Math.sin(ang)*h, dy=Math.cos(ang)*h, dz=(o.lz||0)*h; star(1,t,x,y,z,dx*k/e,dy*k/e,dz*k/e,fl*1.12,c[0],c[1],o.s||1.35,k,o.g||0,o.r||.55,8); if(o.pop!==0) ball(o.pop||18,(a,b,d)=>star(0,t+fl,x+dx,y+dy-(o.g||0)*fl*fl*.25,z+dz,a*4.2,b*4.2,d*4.2,.9+R()*.4,c[1],c[0],.8,1.7,2,0,2)); }); }
/* 錦扇: every tube at once; or one after another (step>0: from left to right, <0: right to left) */
const fan=(t,x,y,z,n,sp,h,c,o={})=>{ for(let i=0;i<n;i++){ const f=n>1?i/(n-1)*2-1:0; comet(t+(o.step?(o.step>0?i:n-1-i)*Math.abs(o.step):0),x,y,z,f*sp+(o.lean||0),h*(o.arch?1-.28*f*f:1),o.cs?o.cs[i%o.cs.length]:c,{...o,pop:o.pop??12}); } snd(t,"pop",x,y,z); };
/* 銀瀑: a line of light that rains down */
function fall(t,x0,x1,y,z,len,drop,c,o={}){ const st=.4, W0=Math.abs(x1-x0); for(let q=0;q<len;q+=st) at(t+q-.05,()=>{ const n=Math.round(W0*(o.n||3.6)*DEN); for(let i=0;i<n;i++){ const f=o.open?Math.min(1,(q+.2)/o.open):1, m=(x0+x1)/2, x=m+(R()-.5)*W0*f; star(i%3?0:1,t+q+R()*st,o.dir==="z"?z:x,y,o.dir==="z"?x:z,(R()-.5)*.5,-1-R(),(o.out||.5)*(.5+R()),Math.sqrt(drop)*(o.fl||.56)+R()*.4,c[0],c[1],.8,.7,6.4,i%3?.12:.5,i%2?8:2); } }); }
/* 風火輪 */
function wheel(t,x,y,z,len,r,c,dir=1){ const st=.4; for(let q=0;q<len;q+=st) at(t+q-.05,()=>{ const n=Math.round(46*DEN); for(let i=0;i<n;i++){ const s=q+i/n*st, w=dir*(5+Math.min(4,q*2)), a=s*w+(i%4)*Math.PI/2, cx=Math.cos(a), sy=Math.sin(a), v=6+R()*3; star(0,t+s,x+cx*r,y+sy*r,z,(cx*.5-sy*dir)*v,(sy*.5+cx*dir)*v,(R()-.5),.7+R()*.35,c[(i%4)%2],c[1],.72,1.2,2,.12,0); } }); }
/* 旋風: a double spiral that climbs */
function twist(t,x,y,z,len,h,r,c,dir=1){ at(t-.05,()=>{ const n=Math.round(150*DEN); for(let i=0;i<n;i++){ const f=i/n, a=dir*f*15+(i%2)*Math.PI, q=r*(1-.35*f); star(0,t+f*len,x+Math.cos(a)*q,y+f*h,z+Math.sin(a)*q,Math.cos(a)*.8,.6,Math.sin(a)*.8,1.5+R()*.4,c[i%2],c[1],1.05,1.2,.8,0,i%3?0:2); } }); }
/* 火龍（火鳳）: something alive flying along a path, trailing fire. path: f 0–1 → [x,y,z] */
function flyer(t,len,path,c,o={}){ const st=.4; for(let q=0;q<len;q+=st) at(t+q-.05,()=>{ const n=Math.round((o.n||62)*DEN*(st/.4)); for(let i=0;i<n;i++){ const s=q+i/n*st; if(s>len) break; const p=path(s/len), p2=path(Math.min(1,s/len+.01)), tx=p2[0]-p[0], ty=p2[1]-p[1], tz=p2[2]-p[2], l=Math.hypot(tx,ty,tz)||1; let x=p[0],y=p[1],z=p[2], vx=(R()-.5)*1.4, vy=(R()-.5)*1.2, vz=(R()-.5)*1.4;
      if(o.wing&&i%3){ const sd=i%2?1:-1, w=Math.pow(R(),.7)*o.wing, fl=Math.sin(s*7)*.55; x+=-tz/l*sd*w-tx/l*w*.55; z+=tx/l*sd*w-tz/l*w*.55; y+=w*fl; vy=-.5; } star(0,t+s,x,y,z,vx,vy,vz,(o.L||1.5)*(.6+R()*.8),i%4?c[0]:W,c[1],i%6?.8:1.3,1,1.3,0,i%3?0:2); }
    const p=path(Math.min(1,q/len)), p2=path(Math.min(1,(q+st)/len)); star(1,t+q,...p,(p2[0]-p[0])/st,(p2[1]-p[1])/st,(p2[2]-p[2])/st,st*1.5,W,c[0],2.4,.05,0,.35,8); halo(t+q,...p,c[1],7,.8,.16); }); }
/* 極光 */
function aurora(t,len,x0,x1,y,z,h,c){ const st=.5; for(let q=0;q<len;q+=st) at(t+q-.05,()=>{ const n=Math.round(46*DEN); for(let i=0;i<n;i++){ const f=R(), s=q+R()*st, x=x0+(x1-x0)*f, k=(Math.sin(f*7+s*.8)+Math.sin(f*13-s*.5))*3; star(1,t+s,x,y+k,z+Math.sin(f*9+s)*4,.4,h*.42,0,2.6+R(),c[(f*c.length)|0],c[((f*c.length)|0)+1]||c[0],1.7,.45,0,1.7,2); } }); }
/* ---------------- colours by act ---------------- */
const C={red:["#ff2430","#ffb03a","#ffe9a0"],pink:["#ff4f9e","#ff9ccb","#ffd98a"],plum:["#a03cff","#ff5fd0","#ffd98a"],blue:["#2f6bff","#5fd8ff","#ffd98a"],teal:["#00e0c0","#6affe6","#ffd98a"],green:["#2dff6a","#d2ff5a","#ffd98a"],lime:["#b8ff3c","#fff29a","#ff9a3c"],orange:["#ff7a1c","#ffe08a","#ff3a3a"],gold:["#ffc55a","#ff8a1e","#fff0b8"],white:["#ffffff","#cfe2ff","#ffd98a"],royal:["#ff2430","#ffc55a","#ffe9a0"],ice:["#bfe8ff","#5aa0ff","#ffffff"],lilac:["#cdb4ff","#7b6bff","#ffffff"]};
const BT=.5575, bar=n=>.1025+BT*4*n, beat=n=>.1025+BT*n; /* (the song's own grid, measured; exact from 64 s on) */
/* ---------------- drawings ---------------- */
const lotus=()=>pic("lotus",x=>{ x.lineWidth=7; const pet=(a,l,w)=>{ x.save(); x.translate(0,60); x.rotate(a); x.beginPath(); x.moveTo(0,0); x.bezierCurveTo(-w,-l*.35,-w*.7,-l*.8,0,-l); x.bezierCurveTo(w*.7,-l*.8,w,-l*.35,0,0); x.stroke(); x.restore(); }; pet(0,150,44); pet(.5,140,40); pet(-.5,140,40); pet(1.0,128,34); pet(-1.0,128,34); pet(1.42,112,24); pet(-1.42,112,24); },6.6);
const heart=()=>pic("heart",x=>{ x.lineWidth=15; x.beginPath(); for(let i=0;i<=60;i++){ const t=i/60*6.2832, a=16*Math.sin(t)**3*6, b=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*6; i?x.lineTo(a,b):x.moveTo(a,b); } x.closePath(); x.stroke(); },7);
const star5=()=>pic("star5",x=>{ x.lineWidth=13; x.beginPath(); for(let i=0;i<11;i++){ const r=i%2?44:105, a=-Math.PI/2+i*Math.PI/5; x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.closePath(); x.stroke(); },7);
const smile=()=>pic("smile",x=>{ x.lineWidth=11; x.beginPath(); x.arc(0,0,100,0,7); x.stroke(); x.beginPath(); x.ellipse(-36,-26,9,17,0,0,7); x.ellipse(36,-26,9,17,0,0,7); x.fill(); x.lineWidth=13; x.beginPath(); x.arc(0,8,56,.35,Math.PI-.35); x.stroke(); },7);
const flutter=()=>pic("flutter",x=>{ x.lineWidth=9; for(const s of [-1,1]){ x.save(); x.scale(s,1); x.beginPath(); x.moveTo(5,-6); x.bezierCurveTo(30,-95,125,-110,128,-55); x.bezierCurveTo(130,-10,60,8,6,8); x.bezierCurveTo(70,12,100,45,78,84); x.bezierCurveTo(50,108,14,60,6,16); x.stroke(); x.beginPath(); x.arc(84,-56,11,0,7); x.arc(58,54,8,0,7); x.fill(); x.lineWidth=5; x.beginPath(); x.moveTo(3,-18); x.quadraticCurveTo(12,-70,34,-92); x.stroke(); x.lineWidth=9; x.restore(); } x.lineWidth=13; x.beginPath(); x.moveTo(0,-20); x.lineTo(0,44); x.stroke(); },6.4);
const moonPic=()=>pic("moon",x=>{ x.beginPath(); x.arc(0,0,112,0,7); x.fill(); x.globalCompositeOperation="destination-out"; x.beginPath(); x.arc(48,-26,98,0,7); x.fill(); },6.6);
const rabbit=()=>pic("rabbit",x=>{ x.lineWidth=9; for(const s of [-1,1]){ x.beginPath(); x.ellipse(s*34,-66,17,50,s*.2,0,7); x.stroke(); x.beginPath(); x.ellipse(s*34,-64,3,26,s*.2,0,7); x.fill(); x.beginPath(); x.ellipse(s*30,34,8,11,0,0,7); x.fill(); x.lineWidth=5; for(const k of [-.14,.14]){ x.beginPath(); x.moveTo(s*52,58+k*40); x.lineTo(s*104,56+k*130); x.stroke(); } x.lineWidth=9; } x.beginPath(); x.ellipse(0,44,78,62,0,-1.02,Math.PI+1.02); x.stroke(); x.beginPath(); x.ellipse(0,-6,22,8,0,Math.PI,0); x.stroke(); x.beginPath(); x.ellipse(0,56,9,7,0,0,7); x.fill(); x.lineWidth=6; x.beginPath(); x.arc(-10,66,10,0,2.6); x.stroke(); x.beginPath(); x.arc(10,66,10,.5,3.14); x.stroke(); },5.8);
const figure=(t,p,x,y,z,h,c,o={})=>{ at(t-1.35,()=>{ const f=[x*.55,ST.y0,z+4], k=1.5, e=1-Math.exp(-k*1.3); star(1,t-1.3,...f,(x-f[0])*k/e,(y-f[1])*k/e,(z-f[2])*k/e,1.3,"#ffe2a6","#ff8a30",.8,k,0,.4,8); }); at(t-.03,()=>{ drawPic(t,p(),x,y,z,h,{c,L:o.L||3.1,q:o.q??0,g:.5,s:1.7,...o}); halo(t,x,y,z,(Array.isArray(c)?c[0]:"#ffd98a"),h*.95,2,.12); }); snd(t,"boom",x,y,z); };
/* ---------------- 1. 天后宮: the whole temple is the launching ground ---------------- */
const RF={front:x=>[x,17.2,8.3],main:x=>[x,14.8,-8.2],rear:x=>[x,14,-39.7],wingB:x=>[x,9.4,-8],wingF:x=>[x,8.2,6.5],rearW:x=>[x,8.6,-36.5]};
function temple(){ const G=C.gold, wall=25.7;
  /* 點燈 0–13.7: fountains run round the temple from the gate, along both walls to the back, then climb the wings and the ridges to the middle */
  const lit=[], put=(t,x,y,z,h)=>lit.push([t,x,y,z,h]);
  for(const x of [-6,6]) put(1,x,7,53.5,3); for(let i=0;i<5;i++) for(const s of [-1,1]) put(1.1+i*.56,s*8,.2,40-i*4.4,4.5);
  for(let i=0;i<9;i++) for(const s of [-1,1]) put(1.6+i*.56,s*wall,3,46-i*11.4,2.6); for(const s of [-1,1]){ put(4.2,s*12,7.6,18.4,2.6); put(4.8,s*18,6.2,12.4,2.4); put(5.3,s*23,6.2,12.4,2.4); }
  for(const s of [-1,1]){ put(5.9,s*22,8.6,-36.5,3); put(6.2,s*16,8.6,-36.5,3); put(6.7,s*11,14,-39.7,4); put(7,s*5,16.5,-39.7,4); put(7.4,s*22,9.4,-8,3.6); put(7.4,s*22,8.2,6.5,3.6); put(8,s*17,9.4,-8,3.6); put(8,s*17,8.2,6.5,3.6); put(9,s*13,15,-8.2,4.4); put(9.6,s*9,14.4,-8.2,4.4); put(10.2,s*5,14.4,-8.2,4.4); put(11.2,s*7,19.4,8.3,5); }
  put(12.5,0,17.4,8.3,7);
  lit.forEach(([t,x,y,z,h])=>gerb(t,x,y,z,13.7-t+(LOW?0:2.2),h,GOLD,{n:LOW?8:9}));
  shell(0,"kamuro",0,62,-26,24,GOLD,{fl:1.9,trunk:1});
  pair(3.2,"strobe",22,46,-28,10,GOLD); pair(6.23,"willow",22,48,-26,13); shell(9.6,"willow",0,58,-28,15); pair(11.94,"crackle",30,46,-28,11,C.gold);
  /* 全廟齊放 13.7–32: every roof at once, then red and gold flowers on each bar with crossing comets from the wings */
  const all=(t,c,h=12)=>{ for(const x of [-7,0,7]) mine(t,...RF.front(x),h,c,{mute:x}); for(const x of [-13,-6.5,6.5,13]) mine(t,...RF.main(x),h,c,{mute:1}); for(const s of [-1,1]){ mine(t,...RF.wingB(s*20),h*.8,c,{mute:1}); mine(t,...RF.wingF(s*20),h*.8,c,{mute:1}); mine(t,...RF.rearW(s*18),h*.9,c,{mute:1}); mine(t,...RF.rear(s*8),h,c,{mute:1}); } };
  /* 整間廟一直亮著: every ridge, wing and wall carries fountains through every act, in that act's colours */
  const roofs=[...[-7,0,7].map(RF.front),...[-13,-6.5,6.5,13].map(RF.main),...[-20,20].map(RF.wingB),...[-20,20].map(RF.wingF),...[-18,18].map(RF.rearW),...[-8,8].map(RF.rear)];
  const alight=(t0,t1,a,b,h=5)=>{ roofs.forEach((q,i)=>gerb(t0+(i%4)*.07,...q,t1-t0,h*(q[1]>12?1.15:.8),i%2?a:b,{n:LOW?4:7,sp:1.1})); for(let i=0;i<8;i++) for(const s of [-1,1]) if(!LOW||i%2) gerb(t0+i*.12,s*wall,3,44-i*12.4,t1-t0-i*.12,h*.62,(i+(s>0))%2?a:b,{n:5}); };
  alight(14.2,31.2,C.gold,["#ff5a30","#ff2430"]); alight(32.2,51,C.pink,C.plum); alight(52.6,73,C.gold,C.teal); alight(74.5,82.4,SILV,C.blue,4); alight(97,113.5,C.gold,["#ff5a30","#ff2430"],4); alight(114.4,133.8,C.gold,C.pink); alight(134.4,141.4,C.red,C.gold,7);
  wide(16.5,31,2.23,["chrys","peony","dahlia"],[C.gold,C.red,C.orange]); wide(33.5,50,2.23,["peony","dahlia","chrys"],[C.pink,C.plum,C.blue]); wide(54.4,73,2.23,["chrys","cross","peony"],[C.gold,C.teal,C.plum]); wide(76.3,93,2.23,["ghost","strobe"],[[C.blue[0],C.pink[0]],SILV,[C.teal[0],C.plum[0]]]); wide(98.2,111,2.23,["kamuro","crackle"],[GOLD,C.red]); wide(115,134,1.115,["peony","chrys","dahlia","crackle"],[C.red,C.gold,C.plum,C.blue,C.teal,C.pink]);
  for(const [t,a,c,b,d] of [[22.6,"dahlia",C.royal,"kamuro",GOLD],[36.9,"chrys",C.pink,"peony",C.plum],[58.8,"dahlia",C.teal,"chrys",C.gold],[70,"peony",C.plum,"kamuro",GOLD],[89.6,"ghost",[C.pink[0],C.blue[0]],"strobe",SILV],[104.9,"kamuro",GOLD,"peony",C.red]]){ shell(t,a,0,62,-26,27,c,{trunk:1}); shell(t+.18,b,0,62,-26,18,d,{mute:1}); }
  const walls=(t,c,h=9,run=0)=>{ for(let i=0;i<8;i++) for(const s of [-1,1]) mine(t+(run?i*run:0),s*wall,3,44-i*12.4,h,c,{mute:1,n:22}); };
  all(13.7,C.royal,15); walls(13.7,C.gold,10); pair(14.3,"kamuro",24,56,-28,19); shell(14.3,"dahlia",0,72,-30,24,C.royal);
  const A1=[["dahlia",C.red],["chrys",C.gold],["peony",C.orange],["dahlia",C.royal],["chrys",C.red],["peony",C.gold]];
  for(let i=0;i<7;i++){ const t=16.5+i*2.23, q=A1[i%6]; pair(t,q[0],15+(i%3)*9,46+(i%2)*13,-26-(i%2)*6,14+(i%3)*2,q[1]); if(i%2) shell(t+1.115,"crackle",0,58,-28,14,C.gold); for(const s of [-1,1]) for(let j=0;j<3;j++) comet(t+j*.279,s*21,9.4,-8,-s*(.45+j*.14),30,j%2?C.gold:C.red); }
  for(let i=0;i<4;i++) walls(15.4+i*4.46,i%2?C.red:C.gold,7,.14);
  under(15.4,31,.7,["peony","strobe","dahlia","crackle"],[C.red,C.gold,C.orange]);
  /* 百花 31.8–51: red to pink to purple to blue; a lotus opens over the main ridge */
  all(31.83,C.pink,13); const A2=[C.red,C.pink,C.pink,C.plum,C.plum,C.blue,C.blue,C.teal];
  for(let i=0;i<8;i++){ const t=32.41+i*2.23, c=A2[i]; shell(t,i%2?"chrys":"peony",0,64,-30,19,c); pair(t+.557,"peony",22,50,-28,14,c); if(i%2===0) pair(t+1.115,"dahlia",38,40,-24,12,c); if(i%2) for(const x of [-13,13]) mine(t+1.67,...RF.main(x),11,c,{mute:x>0}); }
  figure(41.14,lotus,0,58,-24,34,(x,y)=>y>.2?["#ff8ac4","#ffd0e6"]:["#ffe9f4","#ff5fa8"],{L:4.2}); pair(39.17,"senrin",27,50,-28,17,[C.pink[0],C.plum[0],C.gold[0]]); shell(48.6,"senrin",0,58,-28,24,[C.blue[0],C.teal[0],C.plum[0],C.pink[0]]);
  under(33,51,.7,["crackle","peony","strobe","dahlia"],A2);
  /* 錦扇 52–72: fans open on every ridge, first together, then sweeping like a hand across the roofs; wheels turn on the wings */
  const ridge=[-13,-6.5,0,6.5,13];
  const fansAt=(t,c,o)=>{ ridge.forEach((x,i)=>fan(t,x,x?14.8:17.4,x?-8.2:8.3,LOW?7:9,.95,22,c,{...o,s:1.15})); };
  fansAt(52.14,C.gold); fansAt(56.6,C.teal); 
  for(let i=0;i<9;i++){ const t=52.69+i*2.23; pair(t,i%3===2?"cross":"chrys",20+(i%2)*10,52+(i%3)*5,-28,15,[C.gold,C.teal,C.plum][i%3]); }
  for(const [t,dir,c] of [[61.09,1,C.orange],[63.32,-1,C.plum],[65.55,1,C.teal],[67.78,-1,C.pink]]){ for(let i=0;i<13;i++){ const x=-14+i*28/12, j=dir>0?i:12-i; comet(t+j*.0697,x,15,-8.2,(x/14)*.55,25,c,{s:1.4}); comet(t+j*.0697,x*1.6,8.8,x>-15&&x<15?20:6.5,-(x/14)*.35,17,c,{s:1,pop:8}); } snd(t,"boom",0,15,-8); snd(t+.56,"pop",0,15,-8); shell(t+1.115,"dahlia",dir*18,60,-28,17,c); shell(t+1.115,"dahlia",-dir*8,46,-26,11,c,{mute:1}); }
  for(const s of [-1,1]){ wheel(64.32,s*20,17,-6,9,1.7,[C.gold[0],C.red[0]],s); wheel(64.32,s*20,16,-34,9,1.7,[C.pink[0],C.gold[0]],-s); }
  under(53.2,73,.7,["peony","crackle","dahlia"],[C.gold,C.teal,C.plum,C.orange]);
  /* 銀瀑幻彩 74–93: colour-sweeping balls high up while silver water pours from every eave */
  all(74.06,C.white,14); for(let i=0;i<8;i++){ const t=beat(135+i*4), c=[[C.blue[0],C.pink[0]],[C.green[0],C.plum[0]],[C.orange[0],C.blue[0]],[C.pink[0],C.teal[0]]][i%4]; if(i%2) pair(t,"ghost",22,56,-30,18,c); else shell(t,"ghost",0,66,-32,22,c); if(i%2===0) pair(t+1.115,"strobe",36,44,-26,13,SILV); }
  const wf=(t,len)=>{ fall(t,-8,8,9.3,20.2,len,8,SILV,{open:1.2}); for(const s of [-1,1]){ fall(t,s*9,s*14,8,18.6,len,7,SILV,{open:1.2}); fall(t,s*15,s*24,6.2,12.6,len,5,SILV,{open:1.6}); fall(t,-46,50,3,s*wall,len,2.8,SILV,{dir:"z",open:2.4,n:1.3}); } fall(t,-11,11,10,-29,len,8,SILV,{open:1.4}); };
  wf(82.89,LOW?8:10.2); snd(82.89,"crackle",0,9,20);
  under(75.9,82,1.115,["strobe","peony"],[C.white,C.blue,C.plum]); under(97.7,111,1.115,["strobe","crackle","peony"],[C.gold,C.red],{y:46});
  /* 雙龍搶珠 95–113: two fire dragons come round from the back, weave between the roofs and meet over the ridge */
  const drg=s=>f=>{ const a=-Math.PI/2+s*f*Math.PI*2.5, r=(34-25*Math.pow(f,1.6)); return [Math.cos(a)*r*s*s, 9+f*f*36+Math.sin(f*34)*2.2, -12+Math.sin(a)*r*1.05]; };
  flyer(95.86,16,drg(1),[C.gold[0],C.red[0]],{L:2.6,n:120,wing:1.7}); flyer(95.86,16,drg(-1),[C.teal[0],C.blue[0]],{L:2.6,n:120,wing:1.7});
  for(let i=0;i<7;i++){ const t=97.11+i*2.23; for(const s of [-1,1]) mine(t,s*wall,3,40-i*13,9,i%2?C.gold:C.red,{mute:s>0}); if(i%2) pair(t+1.115,"kamuro",30,58,-34,12); }
  shell(111.89,"peony",0,46,-12,15,[C.royal[1],C.red[0],W],{from:[0,17.4,8.3],fl:.9}); shell(112.16,"dahlia",0,46,-12,27,C.royal,{from:[0,17.4,8.3],fl:.9}); shell(112.73,"kamuro",0,48,-14,25,GOLD,{from:[0,17.4,8.3],fl:.9});
  /* 四層花海 114–134: ground, eaves, middle sky and high sky all in step */
  for(let i=0;i<9;i++){ const t=bar(51+i), c=[C.red,C.gold,C.plum,C.blue,C.teal,C.pink,C.orange,C.gold,C.red][i]; walls(t,c,8); if(i%2) ridge.forEach((x,j)=>fan(t+.557,x,x?14.8:17.4,x?-8.2:8.3,5,.6,17,c,{s:1,pop:6})); else for(const s of [-1,1]) twist(t+.557,s*18,9,-8,1.6,22,2.4,c,s); pair(t+1.115,["peony","cross","chrys"][i%3],16+(i%2)*14,46,-26,13,c); shell(t+1.6725,i%2?"rainbow":"senrin",(i%3-1)*12,66,-32,20,[c[0],C.gold[0],c[1]]); }
  /* every hall keeps answering: a bouquet running round the roofs (front → wings → main → rear) once a bar, whatever is up in the sky */
  const halls=[[...RF.front(-7)],[...RF.wingF(-20)],[...RF.wingB(-20)],[...RF.main(-13)],[...RF.rearW(-18)],[...RF.rear(-8)],[0,18.5,-39.7],[...RF.rear(8)],[...RF.rearW(18)],[...RF.main(13)],[...RF.wingB(20)],[...RF.wingF(20)],[...RF.front(7)]];
  for(let i=0;i<26;i++){ const t=[33.5,53.8,75.4,98][i<8?0:i<15?1:i<19?2:3]+(i<8?i:i<15?i-8:i<19?i-15:i-19)*2.23; if(LOW&&i%2) continue; const c=[C.red,C.gold,C.pink,C.gold,C.plum,C.teal][i%6]; halls.forEach((h,j)=>mine(t+j*.139,...h,9,c,{mute:j,n:30})); }
  /* 爬升 134.5–141.5: faster and higher, column by column from both ends to the middle … then the sky goes dark */
  for(let i=0;i<24;i++){ const t=134.47+i*.279, j=i%12, x=(j<6?-1:1)*(14-(j%6)*2.8); comet(t,x,15,-8.2,0,16+i*1.35,i%2?C.gold:C.red,{fl:1,pop:10}); if(i%2===0){ const s=i%4?1:-1; comet(t,s*21,9,-8,s*.12,14+i,C.white,{fl:1,pop:8}); } }
  pair(137.8,"kamuro",26,54,-28,17); shell(140,"kamuro",0,68,-30,22);
  finale(t=>all(t,C.white,15),(t,c)=>{ all(t,c,13); walls(t,c,10); },(t,c,i)=>{ ridge.forEach((x,j)=>fan(t,x,x?14.8:17.4,x?-8.2:8.3,LOW?5:7,.8,20,c,{s:1.1,pop:8})); },-30);
  /* the outline of the temple glows under the letters */
  lit.filter((q,i)=>!LOW||i%2).forEach(([t,x,y,z,h])=>gerb(165+Math.min(2,(t-2)*.2),x,y,z,12.5,h*.75,GOLD,{n:7})); }
/* ---------------- the last act is shared in time, different in what it is made of ---------------- */
function finale(flash,ground,mid,z,o={}){ const K=o.k||1, Y=o.y||0, big=o.big||"kamuro", gc=o.gold||GOLD, P=o.pal||[C.red,C.gold,C.plum,C.blue,C.pink,C.teal], t2=o.kinds||["peony","chrys","dahlia","cross","crackle","rainbow"];
  flash(142.25); for(const x of [-34,-17,0,17,34]) shell(142.25,"strobe",x*K,54+Y+(x%2?10:0),z,13,["#ffffff","#ffffff"],{mute:x}); snd(142.54,"crackle",0,50,z);
  ground(143.95,P[0],0); for(const x of [-30,0,30]) shell(143.95,big,x*K,x?54+Y:70+Y,z,x?19:25,gc,{mute:x});
  for(let i=0;i<25;i++){ const t=beat(260+i), c=P[(i>>1)%P.length], q=i%4; if(q===0) ground(t,c,i); if(q===2) mid(t,c,i); const x=[12,30,20,40][q]*K, y=[62,48,74,56][q]+Y; if(!(LOW&&i%2)) pair(t,t2[(i>>1)%t2.length],x,y,z-(q%2)*6,13+(q===2?4:0),c); if(q===1) shell(t,t2[(i+3)%t2.length],0,58+Y+(i%3)*8,z,17,P[(i+2)%P.length]); }
  wide(144.5,157,.5575,["peony","chrys","crackle","dahlia"],P,{z}); for(const [t,q] of [[146.2,0],[150.6,1],[154.9,2]]){ shell(t,"dahlia",0,66+Y,z,29,P[q],{trunk:1}); shell(t+.2,"kamuro",0,66+Y,z,20,gc,{mute:1}); }
  shell(157.25,"senrin",0,66+Y,z,26,[P[0][0],P[1][0],P[2][0],P[3][0],P[4][0]]); pair(157.25,"senrin",34*K,54+Y,z,18,[P[0][0],P[3][0],P[4][0]]);
  /* one last wide curtain of gold */
  for(const x of [-44,-22,0,22,44]) shell(158.92,o.last||"kamuro",x*K,x?60+Y-Math.abs(x)*.25:74+Y,z,22,gc,{mute:x,fl:1.9}); snd(159.1,"big",0,60,z); }
const p0=()=>A.eye().asp<1?20:21; /* (degrees up: over the roofs) */
function letters(){ /* 倒數 10–1, and 2027 / HAPPY NEW YEAR at the end — the same in every area, in front of whoever is watching */
  const cd=[C.red,C.orange,C.gold,C.lime,C.green,C.teal,C.blue,C.lilac,C.plum,C.pink];
  for(let n=10;n>0;n--) at(-n-.02,()=>{ const p=ahead(62,33), h=Math.min(26,p.wide*(n>9?.42:.6)); drawPic(-n,word(String(n),190,8.2),p.x,p.y,p.z,h,{c:n<4?[["#ffffff","#ff2430"],["#ffffff","#ff7a1c"],["#ffffff","#ffd98a"]][3-n]:[cd[n-1][0],cd[n-1][1]],L:.98,k:9,s:1.9,full:1}); halo(-n,p.x,p.y,p.z,cd[n-1][0],h*1.3,.9,.12); });
  for(let n=10;n>0;n--) at(-n,late=>{ if(!late) A.tick(n); });
  at(160.62,()=>{ const p=ahead(74,p0()), w=Math.min(p.tall?62:112,p.wide*(p.tall?.88:.78)), lines=p.tall?["HAPPY","NEW YEAR"]:["HAPPY NEW YEAR"], H=[], y0=p.y; let y=y0;
    const grad=[["#ff3148","#ff5a48"],["#ff8a1e","#ffa040"],["#ffc21e","#ffd24a"],["#4dff6a","#8dff7a"],["#22e0ff","#6af0ff"],["#5a86ff","#8aa8ff"],["#c05aff","#e88aff"]], gold=(a,b)=>b>.1?["#ffd860","#ffc840"]:["#ffb52a","#ff9a1a"];
    for(let i=lines.length-1;i>=0;i--){ const s=line(lines[i]); let hh=w*s.h/s.w; if(lines[i]==="HAPPY"&&H.length) hh=Math.min(hh,H[0].h*1.25); H.unshift({s,h:hh,y:y+hh/2}); y+=hh*1.36; }
    const fat=(q,h,st)=>1.65*st*h/q.h/Math.tan(A.eye().fov*Math.PI/360); /* (stars just big enough to touch each other) */ const two=word("2027",150,5), h2=H[0].h*(p.tall?1.5:1.75), Y=y+h2*.12+h2/2; for(const s of [-1,1]) halo(161.85,p.x+s*w*.2,Y,p.z,"#ffb84a",h2*1.4,7,.1);
    drawPic(161.85,two,p.x,Y,p.z,h2,{c:gold,L:19.4,k:2.6,s:fat(two,h2,5),full:1,q:11});
    H.forEach((l,i)=>drawPic(164.6+i*1.7,l.s,p.x,l.y,p.z,l.h,{c:a=>grad[Math.min(6,((a+1)/2*7)|0)],L:16.9-i*1.7,k:3,s:fat(l.s,l.h,5.2),full:1,q:11,sweep:lines.length>1?1.5:2.8}));
    /* glitter that keeps dripping from the letters, and small flashes round them */
    const F=facing(p.x,p.z), rx=-F.dz*FL, rz=F.dx*FL, all=[{s:two,h:h2,y:Y,t:162.4,c:()=>"#ffd98a"},...H.map((l,i)=>({...l,t:165.6+i*1.7,c:a=>grad[Math.min(6,((a+1)/2*7)|0)][1]}))];
    for(let q=0;q<(LOW?26:40);q++) at(162.4+q*.4,()=>{ all.forEach(l=>{ const t=162.4+q*.4; if(t<l.t) return; const sc=l.h/l.s.h, n=LOW?5:11; for(let i=0;i<n;i++){ const e=l.s[(R()*l.s.length)|0], X=e[0]*sc; star(0,t+R()*.4,p.x+X*rx,l.y+e[1]*sc,p.z+X*rz,(R()-.5)*1.6,-.6-R(),(R()-.5)*1.6,1.5+R()*.9,l.c(e[0]/(l.s.w/2)),W,.75,.8,2.4,0,i%2?2:7); } }); });
    for(let i=0;i<(LOW?9:16);i++) at(167+i*.8,()=>{ const t=167+i*.8, X=(i%2?1:-1)*w*(.3+R()*.35), yy=y0+(Y+h2-y0)*(R()*1.25-.1); ball(26,(a,b,d)=>star(0,t,p.x+X*rx,yy,p.z+X*rz,a*6,b*6,d*6,1+R()*.5,W,grad[i%7][0],.8,1.9,1.4,0,2)); halo(t,p.x+X*rx,yy,p.z+X*rz,grad[i%7][0],9,1,.12); }); });
  /* flowers left and right of the words, and one last golden pair */
  wide(166.4,177.6,1.115,["peony","chrys","dahlia"],[C.red,C.gold,C.pink,C.teal,C.plum,C.blue],{z:-34,y:34,r:11}); pair(178.4,"kamuro",58,52,-34,20,GOLD);
  for(let i=0;i<8;i++) snd(164.6+i*.42,i%2?"pop":"crackle",0,50,0); for(let i=0;i<6;i++) snd(169+i*1.7,"pop",0,52,0);
  snd(161.85,"big",0,60,0); snd(164.6,"boom",0,50,0); }
/* ================= 跨年夜三個地區的場次（主委 12/28 14:08「煙火每個地區煙火不一樣 你設計一下 每個都１分半 … 每個地區的時間不同 晚上21 22 23 00:00 各一場 最後一場在廟裡」）
   Each area: its own idea, its own launching places, its own way of ending; 90 seconds, cut to a song. Times are the song's own (b: one beat, B(n): beat n from the drop).
   新歌來了：量出拍子和段落，改每一套開頭那一行 b、B 和各幕的秒數就好。 ================= */
/* the last act of a ninety-second show: n beats, every layer at once, then the wide closing curtain at t1 */
function climax(t0,n,b,t1,ground,mid,z,o){ const K=o.k||1, Y=o.y||0, P=o.pal, t2=o.kinds||["peony","chrys","dahlia","cross","crackle","rainbow"], big=o.big||"kamuro", gc=o.gold||GOLD;
  for(const x of [-30,0,30]) shell(t0,big,x*K,x?54+Y:70+Y,z,x?18:24,gc,{mute:x});
  for(let i=1;i<n;i++){ const t=t0+i*b, c=P[(i>>1)%P.length], q=i%4; if(q===0) ground(t,c,i); if(q===2) mid(t,c,i); const x=[12,30,20,40][q]*K, y=[62,48,74,56][q]+Y; if(!(LOW&&i%2)) pair(t,t2[(i>>1)%t2.length],x,y,z-(q%2)*6,12+(q===2?4:0),c); if(q===1) shell(t,t2[(i+3)%t2.length],0,58+Y+(i%3)*8,z,17,P[(i+2)%P.length]); }
  shell(t1-b*4,"senrin",0,66+Y,z,24,[P[0][0],P[1][0],P[2][0],P[3][0]]); pair(t1-b*3,"senrin",32*K,54+Y,z,17,[P[0][0],P[2][0],P[4%P.length][0]]);
  for(const x of [-44,-22,0,22,44]) shell(t1,o.last||"kamuro",x*K,x?60+Y-Math.abs(x)*.25:74+Y,z,o.lr||22,o.lc||gc,{mute:x,fl:1.8}); snd(t1+.2,"big",0,60,z); snd(t1+1.7,"crackle",0,55,z); }
/* ---------------- 21:00 天后小鎮「糖果大街」: a street party — everything is thrown from the two rows of candles along the main street ---------------- */
const catPic=()=>pic("cat",x=>{ x.lineWidth=11; x.beginPath(); x.moveTo(-88,-18); x.lineTo(-78,-104); x.lineTo(-30,-70); x.quadraticCurveTo(0,-78,30,-70); x.lineTo(78,-104); x.lineTo(88,-18); x.quadraticCurveTo(96,74,0,80); x.quadraticCurveTo(-96,74,-88,-18); x.stroke(); for(const s of [-1,1]){ x.beginPath(); x.ellipse(s*36,-6,9,15,0,0,7); x.fill(); x.lineWidth=5; for(const k of [0,1]){ x.beginPath(); x.moveTo(s*62,26+k*14); x.lineTo(s*122,16+k*30); x.stroke(); } x.lineWidth=11; } x.beginPath(); x.ellipse(0,24,8,6,0,0,7); x.fill(); x.lineWidth=7; x.beginPath(); x.arc(-12,32,12,0,2.7); x.stroke(); x.beginPath(); x.arc(12,32,12,.45,3.14); x.stroke(); },6.2);
function town(){ const z=-22, b=.4567, B=n=>71.6+b*n, CN=[C.pink,C.lime,C.teal,C.orange,C.plum,C.blue], st=[]; for(let i=0;i<7;i++) st.push(34-i*11);
  const SW=i=>i%2?["#ffd0e6","#ff5fa8"]:["#fff29a","#ff9a3c"];
  const street=(t,c,h=9,run=0,n=26)=>st.forEach((q,i)=>{ for(const s of [-1,1]) mine(t+i*run,s*5,.3,q,h,c||CN[(i+(s>0?3:0))%6],{mute:i||s>0,n}); });
  /* 點街燈 0–18.7: the candles come on two by two down the street; a smile over the roofs */
  st.forEach((q,i)=>{ for(const s of [-1,1]) gerb(.8+i*1.05,s*5,.3,q,18.4-i*1.05,3.2,SW(i),{n:9}); }); shell(3,"rainbow",0,50,z,20,C.pink,{trunk:1}); for(let i=0;i<4;i++) pair(6.7+i*b*4,i%2?"strobe":"peony",16+i*6,36+i*4,z,8+i,CN[i]);
  figure(14.0,smile,0,48,z,27,["#ffe14a","#ff9a2b"],{L:3.8}); street(16.9,null,6,.12,18);
  /* 圖案 19.6–38.6: 蝴蝶、愛心、貓咪、星星 — each opens on the bar, two flowers answer it, the street throws the colour up */
  [[B(-114),flutter,(x,y)=>y>0?["#ff8ac4","#ffd0e6"]:["#7ae8ff","#b14bff"],30],[B(-103),heart,["#ff3d7f","#ffb0d0"],28],[B(-93),catPic,(x,y)=>y>.35?["#ffb03a","#ff7a1c"]:["#fff0c8","#ffb03a"],30],[B(-83),star5,["#ffe14a","#ff9a2b"],28]].forEach(([t,p,c,h],i)=>{ street(t,CN[i],11); figure(t+b,p,0,52,z,h,c,{L:3.7}); pair(t+b*4,"peony",30,40,z,12,CN[i]); pair(t+b*6,"crackle",20,60,z,11,CN[(i+3)%6]); shell(t+b*8,"senrin",(i%2?-1:1)*14,58,z,15,[CN[i][0],CN[i+1][0],CN[(i+3)%6][0]]); });
  under(B(-112),B(-74),b*2,["peony","dahlia","strobe"],CN,{z,y:32,r:8,k:1.25});
  /* 旋轉木馬 39.1–50.8: wheels on both sides, rainbow fans from the middle of the road, twisters behind the roofs */
  street(B(-71),null,15); for(let i=0;i<3;i++) for(const s of [-1,1]) wheel(B(-71)+i*b,s*5,9,24-i*24,11.4-i*b,1.6,[CN[i*2][0],CN[i*2+1][0]],s*(i%2?-1:1));
  for(let i=0;i<6;i++){ const t=B(-70+i*4); fan(t,0,.4,10,LOW?7:9,.95,24,C.gold,{cs:CN,s:1.25}); pair(t+b,["cross","dahlia","peony"][i%3],20+(i%3)*8,44+(i%2)*12,z,14,CN[i]); shell(t+b*2,"rainbow",(i%3-1)*16,58,z,16,CN[i]); if(i%2) for(const s of [-1,1]) twist(t+b*2,s*22,.5,z+6,1.6,28,2.6,CN[(i+(s>0?1:0))%6],s); street(t+b*3,null,6,.05,16); }
  /* 泡泡 50.8–52.9 */
  for(let i=0;i<5;i++) shell(B(-45)+i*b,"ghost",(i-2)*15,44+(i%2)*9,z,9,[CN[i][0],CN[(i+3)%6][0]],{mute:i%2});
  /* 糖果雨 52.9–64.8: a train of comets runs overhead while sweets of every colour break open on each beat */
  street(B(-41),null,14); const rail=(o,p)=>f=>{ const q=f*3%2, d=q<1?q:2-q; return [Math.sin(f*Math.PI*6+o)*6,13+f*14+Math.sin(f*26+o)*2,p*(38-d*76)]; };
  flyer(B(-40),11,rail(0,1),["#ffe14a","#ff5fa8"],{L:2}); flyer(B(-40),11,rail(3.14,-1),["#7ae8ff","#b14bff"],{L:2});
  for(let i=0;i<13;i++){ const t=B(-41+i*2), c=CN[i%6]; if(i%2) pair(t,["peony","cross","crackle"][i%3],18+(i%3)*10,44+(i%4)*6,z,13,c); else shell(t,"senrin",[0,-18,18][(i>>1)%3],58,z,19,[c[0],CN[(i+2)%6][0],CN[(i+4)%6][0]]); if(i%3===0) street(t+b,null,7,.04,16); }
  under(B(-40),B(-16),b*2,["peony","dahlia"],CN,{z,y:34,r:9});
  /* 大氣泡 65–71: soap bubbles that change colour from one side to the other, floating up slowly; the candles burn low */
  st.forEach((q,i)=>{ for(const s of [-1,1]) gerb(B(-14)+i*.1,s*5,.3,q,6.4,2.4,SW(i),{n:6}); }); for(let i=0;i<10;i++) shell(B(-14)+i*b*1.35,"ghost",Math.sin(i*2.4)*32,38+((i*7)%5)*7,z+Math.cos(i*2.4)*6,8+(i%3)*4,[CN[i%6][0],CN[(i+3)%6][0]],{mute:i%2});
  /* 71.6: the whole street */
  street(B(0),C.white,16); wide(B(1),B(23),b*1.5,["peony","dahlia","crackle"],CN,{z,y:34}); wide(B(-70),B(-46),b*4,["chrys","peony"],CN,{z,y:34}); wide(B(-39),B(-17),b*4,["peony","crackle","dahlia"],CN,{z,y:34}); climax(B(0),23,b,B(24),(t,c,i)=>street(t,i%8?null:c,12),(t,c)=>{ for(const x of [-18,0,18]) fan(t,x,.4,8,LOW?5:7,.8,24,c,{cs:CN,s:1.2,pop:8}); },z,{y:-6,pal:CN,big:"rainbow",last:"kamuro",lc:["#ffd98a","#ff6fb0"]});
  /* … and sugar keeps falling */
  for(let i=0;i<6;i++) shell(B(26)+i*.42,"strobe",(i-2.5)*15,46+(i%2)*10,z,10,[CN[i][0],CN[i][1]],{mute:i%2}); st.forEach((q,i)=>{ for(const s of [-1,1]) gerb(B(24)+i*.12,s*5,.3,q,6.2,3,SW(i),{n:7}); }); }
/* ---------------- 22:00 海邊「海上花」: everything from nine boats on the water, and everything twice (the sea mirrors it) ---------------- */
function sea(){ const z=-50, sy=-1.4, b=.4, B=n=>16+b*n, boats=[-60,-45,-30,-15,0,15,30,45,60], AQ=[C.blue,C.teal,C.ice,C.pink,C.lilac];
  const row=(t,c,h=16,n=30)=>boats.forEach(x=>mine(t,x,sy,z,h,c,{mute:x,n})), wave=(t,c,s,r=16)=>{ for(let j=0;j<3;j++){ const x=s*(-44+j*44); shell(t+j*b*.5,"half",x,sy,z,r,c,{fl:.35,from:[x,sy,z],mute:j}); } };
  /* 漁火 0–16: lights come on along the horizon, one boat after another */
  boats.forEach((x,i)=>gerb(.8+Math.abs(i-4)*1.5,x,sy,z,15-Math.abs(i-4)*1.5,4+(i%2)*1.5,i%2?SILV:["#a8fff0","#2f9bff"],{n:10}));
  shell(3.95,"half",0,sy,z,26,C.ice,{fl:.4,from:[0,sy,z]}); pair(7.2,"willow",30,40,z,11,SILV); pair(10,"half",34,sy,z,18,C.teal,{fl:.4,from:[34,sy,z]}); shell(11.8,"jelly",0,46,z,17,C.lilac); for(let i=0;i<6;i++) mine(13.4+i*b,(i%2?1:-1)*(12+i*8),sy,z,8+i*1.4,C.ice,{mute:i%2,n:20});
  /* 海上花 16–28.8: flowers that open on the surface, rolling in like waves from the left, from the right */
  row(B(0),C.ice,20); for(let i=0;i<8;i++){ const t=B(1+i*4), c=AQ[i%5]; wave(t,c,i%2?1:-1); pair(t+b*2,"peony",24,38+(i%2)*10,z,14,c); if(i%2) shell(t+b*3,"chrys",0,56,z,17,c); }
  under(B(4),B(64),b*2,["strobe","peony","crackle"],AQ,{z,y:33,k:1.2,r:9});
  /* 飛魚 28.8–41.6: fish of light leap from boat to boat, jellyfish sink through the smoke */
  for(let i=0;i<7;i++){ const t=B(32+i*4+(i>5?2:0)), s=i%2?1:-1; for(let j=0;j<5;j++){ const x=s*(-50+j*20), q=t+j*.2; at(q-.05,()=>{ star(1,q,x,sy,z+8,s*13,17,0,1.75,W,C.teal[0],2.2,.25,20,.5,8); star(1,q+.05,x,sy,z+8,s*13,16.4,0,1.7,C.blue[1],C.blue[0],1.7,.25,20,.7,8); }); mine(q+1.7,x+s*18,sy,z+8,3.5,C.ice,{mute:1,n:16,sp:.7}); } snd(t,"lift",0,2,z); if(i%2===0) shell(t+b,"jelly",(i%4?20:-20),46,z,17,[C.lilac,C.pink,C.ice][i%3]); else pair(t+b,"willow",32,46,z,12,SILV); if(i%3===2) row(t+b*2,C.teal,12,20); }
  /* 孔雀與鯨 41.6–64: enormous fans standing on the water; a whale of light swims behind them */
  for(const [n,c] of [[64,C.teal],[80,C.gold],[96,C.plum],[108,C.blue]]){ const t=B(n); fan(t,0,sy,z,LOW?13:21,1.35,44,c,{s:1.7,arch:1,fl:1.3}); for(const x of [-40,40]) fan(t+b*2,x,sy,z,LOW?7:9,.9,26,c,{s:1.2}); for(const x of [-60,60]) fan(t+b*4,x,sy,z,7,.7,24,C.white,{step:x<0?.07:-.07}); shell(t+b*6,"dahlia",0,58,z,21,c); pair(t+b*8,"chrys",30,46,z,14,c); shell(t+b*10,"senrin",0,60,z,18,[c[0],C.ice[0],C.gold[0]]); }
  flyer(B(69),16.5,f=>{ const a=f*Math.PI*3; return [Math.sin(a)*(42-f*20),10+Math.sin(f*Math.PI*5)*8+f*10,z-10+Math.cos(a)*12]; },[C.ice[0],C.blue[0]],{L:2.4,wing:5.5,n:80}); under(B(66),B(118),b*3,["peony","strobe"],AQ,{z,y:40,k:1.25});
  /* 大銀瀑 63.4–72: the sky goes dark; only a hundred metres of silver rain pours into the sea */
  fall(63.4,-56,56,23,z,LOW?8:9.4,25,SILV,{open:3.2,n:3.4,fl:.8}); snd(63.8,"crackle",0,20,z); snd(65.4,"crackle",0,20,z);
  /* 67.6: every boat; 74.0: once more, bigger */
  row(B(129),C.white,23); wide(B(130),B(166),b*2,["peony","chrys","crackle"],[C.blue,C.teal,C.pink,C.gold],{z,y:34}); wide(B(66),B(116),b*6,["chrys","dahlia"],AQ,{z,y:40}); climax(B(129),38,b,B(168),(t,c,i)=>{ row(t,c,16,24); if(i%8===0) wave(t,c,i%16?1:-1,14); },(t,c)=>{ for(const x of [-44,0,44]) fan(t,x,sy,z,LOW?7:9,.95,30,c,{s:1.4,pop:8}); },z,{k:1.15,y:-10,gold:["#fff1c4","#ffb84a"],pal:[C.blue,C.teal,C.pink,C.gold,C.lilac,C.ice],lc:SILV,last:"kamuro",lr:24});
  row(B(145),C.gold,24); fan(B(145),0,sy,z,LOW?13:21,1.4,46,C.gold,{s:1.8,arch:1,fl:1.3}); shell(B(145)+b,"kamuro",0,64,z,26,GOLD); boats.forEach((x,i)=>gerb(B(168)+Math.abs(i-4)*.15,x,sy,z,6.5,4,i%2?GOLD:SILV,{n:9})); }
/* ---------------- 23:00 森林「火山與四季」: the mountain is the stage — the path, the foot, the top ---------------- */
function forest(){ const top=34.6, z=0, b=.4393, B=n=>20.43+b*n, D=74.93, AU=[["#ff7a1c","#ffc23c"],["#ff3a2a","#ff9a3c"],["#ffd98a","#ff7a1c"]], LF=["#ff5a2a","#ffb03a","#ffe27a","#c8ff6a"], ring=(n,r,cb)=>{ for(let i=0;i<n;i++){ const a=i/n*6.283; cb(Math.sin(a)*r,Math.cos(a)*r,i,a); } };
  const crown=(t,c,h=16,n=8)=>{ ring(n,7,(x,q,i,a)=>{ comet(t,x,top,q,Math.sin(a)*.55,h,c,{lz:Math.cos(a)*.42,s:1.5,pop:10}); }); mine(t,0,top,0,h,c); }, foot=(t,c,h=10,n=30)=>ring(10,40,(x,q)=>mine(t,x,2,q,h*1.5,c,{mute:1,n}));
  /* 螢火上山 0–20.4: fireflies in the valley; a line of fire winds up the path and reaches the top exactly on the drop */
  flyer(4.4,16,f=>{ const a=2.6+f*Math.PI*4.4, r=f<.12?44:41-31*Math.pow((f-.12)/.88,1.35); return [Math.sin(a)*r,2.5+f*33.5,Math.cos(a)*r]; },["#ffe27a","#ff8a2b"],{L:2.6}); for(let i=0;i<8;i++) shell(1+i*2.1,"bees",(i%2?1:-1)*(22+(i%4)*5),13+(i%3)*3,26,9,["#c8ff6a","#fff29a"],{fl:.8,mute:1});
  shell(8,"willow",0,top+32,z,18,GOLD); pair(12.4,"leaves",28,top+14,z+8,15,LF); pair(16.8,"willow",30,top+20,z,12,GOLD);
  /* 火山 20.4–32: the summit erupts */
  crown(B(0),C.orange,26,12); foot(B(0),C.gold,13); shell(B(1),"kamuro",0,top+36,z,22,GOLD); gerb(B(0),0,top,0,11.4,10,["#ffe27a","#ff4a1c"],{n:LOW?24:42,sp:2.4});
  for(let i=0;i<6;i++){ const t=B(4+i*4); if(i%2) pair(t,"leaves",26+(i%3)*8,top+20,z,18,LF); else pair(t,"chrys",24,top+26,z,15,AU[(i>>1)%3]); crown(t+b*2,AU[i%3],14,6); if(i%2) shell(t+b*3,"crackle",0,top+38,z,16,AU[i%3]); } under(B(4),B(26),b*3,["crackle","dahlia"],AU,{z,y:48});
  /* 四季 32.1–48: 春 櫻、夏 綠、秋 葉、冬 雪 — the whole wood changes colour every four seconds */
  [[32.1,C.pink,"peony",["#ffd0e6","#ff8ac4","#ffffff"]],[36.1,C.green,"dahlia",["#3dff7a","#c8ff6a"]],[40.1,C.orange,"chrys",LF],[44.1,C.white,"strobe",["#ffffff","#bfe8ff"]]].forEach(([t,c,ty,lf])=>{ foot(t,c,12); ring(6,38,(x,q,i,a)=>comet(t+.2+i*.05,x,1,q,Math.sin(a)*.2,30,c,{s:1.2,pop:8})); shell(t+b,ty,0,top+38,z,23,c); pair(t+b*3,"leaves",30,top+16,z+8,18,lf); pair(t+b*4,ty,32,top+20,z,14,c); shell(t+b*6,"senrin",0,top+28,z,18,[lf[0],lf[1],c[0]]); });
  [[32.6,C.pink],[36.6,C.green],[40.6,C.orange],[44.6,C.white]].forEach(([t,c])=>{ under(t+b,t+3.4,b*2,["peony","dahlia","crackle"],[c],{z,y:46,r:10}); wide(t+b*2,t+3.6,b*4,["chrys","peony"],[c],{z,y:42}); }); wide(50,60,b*5,["chrys","peony","dahlia"],[C.gold,C.red,C.orange],{z,y:44}); under(49,60,b*2,["crackle","chrys","peony"],[C.gold,C.red,C.orange],{z,y:50});
  /* 鳳凰 48–64.3: a phoenix circles the mountain and climbs; fans open under it; at 60.9 it bursts */
  flyer(48,13,f=>{ const a=.6+f*Math.PI*4.2, r=40-30*Math.pow(f,1.4); return [Math.sin(a)*r,10+f*56,Math.cos(a)*r]; },["#ffd24c","#ff4a1c"],{L:2.4,wing:10,n:LOW?100:190});
  [C.gold,C.orange,C.teal].forEach((c,i)=>{ const t=48+i*b*9; fan(t,0,top,2,LOW?11:17,1.35,30,c,{s:1.6,arch:1}); foot(t+b*2,c,9); pair(t+b*4,"cross",24,top+28,z,14,c); for(const s of [-1,1]) twist(t+b*5,s*34,2,12,1.7,30,3,c,s); pair(t+b*7,"palm",30,top+22,z,13,GOLD); });
  shell(60.88,"kamuro",0,top+32,z,27); shell(61.1,"dahlia",0,top+32,z,20,C.red); crown(61.76,C.gold,22,12); foot(62.6,C.gold,12);
  /* 極光 64.3–74.6: quiet — green light walks across the sky, fireflies again */
  aurora(64.4,LOW?8:9.6,-56,56,top+10,z-22,22,["#3dff9a","#00e6c8","#3aa8ff","#9a6bff","#ff6fd0"].map(rgb).map(q=>q.map(v=>v*.62))); for(let i=0;i<4;i++) shell(65.5+i*2,"bees",(i%2?1:-1)*(24+i*3),16,24,11,["#c8ff6a","#7affc0"],{fl:.8,mute:1}); for(let i=0;i<4;i++) shell(66.5+i*1.9,"strobe",Math.sin(i*2.2)*30,top+34,z-8,11,SILV,{mute:i%2});
  for(let i=0;i<12;i++){ const a=i*.9, r=38-i*2.6; comet(72.6+i*.17,Math.sin(a)*r,1+i*2.6,Math.cos(a)*r,0,16+i,C.gold,{fl:.9,pop:8}); }
  /* 74.9: the mountain opens; then golden willows cover all of it and hang */
  crown(D,C.white,26,12); foot(D,C.white,15); wide(D+b,D+b*16,b*1.5,["peony","chrys","crackle"],[C.orange,C.gold,C.green,C.red],{z,y:50}); climax(D,16,b,D+b*17,(t,c)=>{ foot(t,c,13,24); crown(t,c,15,6); },(t,c)=>fan(t,0,top,2,LOW?9:13,1.2,26,c,{s:1.5,pop:8}),z,{y:22,big:"kamuro",last:"willow",lr:23,pal:[C.orange,C.green,C.gold,C.red,C.teal,C.plum]});
  ring(10,40,(x,q,i)=>gerb(D+b*17+i*.1,x,1,q,6.4,4,["#ffe27a","#ff8a2b"],{n:8})); gerb(D+b*17,0,top,0,6.4,6,GOLD,{n:22,sp:1.6}); }
/* ---------------- 23:00 望月丘陵「月下」: the same hour and the same song as the forest, but silver, blue and quiet things in the sky ---------------- */
function moon(){ const z=-24, b=.4393, B=n=>20.43+b*n, D=74.93, h0=A.ground(0,0)||6, SL=[C.ice,C.lilac,C.blue,C.white], ring=(n,r,cb)=>{ for(let i=0;i<n;i++){ const a=i/n*6.283; cb(Math.sin(a)*r,Math.cos(a)*r,i,a); } }, gy=(x,q)=>{ const g=A.ground(x,q); return Number.isFinite(g)?g:0; };
  const lamps=(t,len,n=12,st=.55)=>ring(n,30,(x,q,i)=>gerb(t+i*st,x,gy(x,q)+.2,q,Math.max(1,len-i*st),3.2,i%2?SILV:["#e2d4ff","#7b6bff"],{n:8})), round=(t,c,h=10)=>ring(10,30,(x,q)=>mine(t,x,gy(x,q),q,h,c,{mute:1,n:24}));
  /* 月下點燈 0–20.4 */
  lamps(1,19,12,1.1); shell(4,"jelly",0,52,z,17,C.ice); shell(8,"kamuro",0,54,z,22,SILV); pair(10.2,"peony",40,38,z,10,C.lilac); pair(14.6,"willow",40,46,z,12,SILV); pair(12.4,"strobe",26,44,z,13,["#ffffff","#bfe8ff"]); pair(16.8,"jelly",24,46,z,13,C.lilac);
  /* 流星雨 20.4–32 */
  round(B(0),C.ice,16); shell(B(0),"kamuro",0,60,z,23,SILV); for(let i=0;i<26;i++){ const t=B(0)+.3+i*.43; at(t-.05,()=>{ const x=-54+R()*80, y=62+R()*22; star(1,t,x,y,z-12+R()*20,26,-13,2,1.7,W,i%2?C.ice[1]:C.lilac[1],1.9,.15,0,.75,8); }); } for(let i=0;i<6;i++){ const t=B(4+i*4); if(i%2) pair(t,"peony",24,44,z,14,SL[i%4]); else shell(t,"chrys",0,56,z,18,SL[i%4]); round(t+b*2,SL[i%4],8); } under(B(4),B(26),b*3,["strobe","peony"],SL,{z,y:38});
  /* 月與玉兔 32.1–48 */
  round(32.1,C.white,14); figure(32.5,moonPic,0,56,z,34,(x,y)=>["#fff6cf","#ffd98a"],{L:6.5}); for(let i=0;i<5;i++) shell(33.8+i*b*2,"strobe",(i-2)*18,42+((i*3)%4)*8,z,8,["#ffffff","#bfe8ff"],{mute:i%2}); figure(40.1,rabbit,0,54,z,36,["#ffffff","#cdb4ff"],{L:5}); pair(41.4,"senrin",34,46,z,14,["#ffd98a","#fff2c0","#ffb84a"]); shell(45.4,"senrin",0,58,z,21,["#ffd98a","#ffffff","#cdb4ff"]); pair(46.6,"willow",26,50,z,13,SILV);
  /* 雙月蝶 48–64.3: two moths of light dance round the old tree, silver fans open and close */
  for(const s of [-1,1]) flyer(48,13,f=>{ const a=s*(f*Math.PI*4)+(s>0?0:Math.PI), r=26-17*f; return [Math.sin(a)*r,h0+8+f*36+Math.sin(f*24)*2.5,Math.cos(a)*r]; },s>0?["#e8f4ff","#5aa0ff"]:["#f0e2ff","#b14bff"],{L:2,wing:5,n:70});
  [C.ice,C.lilac,C.pink].forEach((c,i)=>{ const t=48+i*b*9; fan(t,0,h0,6,LOW?11:15,1.2,30,c,{s:1.5,arch:1}); for(const s of [-1,1]) fan(t+b,s*24,gy(s*24,10),10,7,.7,22,c,{step:s*.07}); pair(t+b*4,"dahlia",24,48,z,14,c); shell(t+b*6,"jelly",0,60,z,18,c); round(t+b*7,c,8); }); shell(60.88,"kamuro",0,h0+46,0,24,SILV); shell(61.1,"peony",0,h0+46,0,17,C.lilac); round(61.76,C.white,13);
  wide(22,31,b*4,["strobe","chrys"],SL,{z,y:36}); wide(34,60,b*5,["peony","dahlia","jelly"],SL,{z,y:36}); under(35,47,b*3,["strobe","peony"],SL,{z,y:34,r:9}); under(49,60,b*2,["peony","strobe","crackle"],SL,{z,y:38});
  /* 銀河 64.3–74.6: a slow spiral of stars */
  at(64.3,()=>{ const n=Math.round(2600*DEN); for(let i=0;i<n;i++){ const f=R(), arm=i%3, a=arm*2.094+f*5.2+(R()-.5)*.5, r=6+f*66, x=Math.cos(a)*r, q=Math.sin(a)*r; star(0,64.35+f*4,x*.2,60,z+q*.2,x*.8*.9+(-q)*.05,q*.16+(R()-.5)*2,q*.8*.7,10-f*3+R()*1.5,f<.25?"#fff2c8":i%3?C.ice[0]:C.lilac[0],f<.25?"#ffd98a":C.blue[0],1+R()*.7,.9,.05,0,2); } }); snd(64.35,"boom",0,60,z);
  for(let i=0;i<12;i++){ const a=i*.9, r=30-i*1.8, x=Math.sin(a)*r, q=Math.cos(a)*r; comet(72.6+i*.17,x,gy(x,q),q,0,18+i*1.4,C.ice,{fl:.9,pop:8}); }
  /* 74.9 */
  round(D,C.white,17); wide(D+b,D+b*16,b*1.5,["peony","chrys","strobe"],SL,{z,y:40}); climax(D,16,b,D+b*17,(t,c)=>round(t,c,13),(t,c)=>fan(t,0,h0,6,LOW?9:13,1.1,28,c,{s:1.5,pop:8}),z,{gold:["#fff6dc","#ffc86a"],pal:[C.ice,C.lilac,C.pink,C.blue,C.gold,C.white],lc:SILV,last:"willow",lr:21}); lamps(D+b*17,6.5,12,.1); }
/* c: the middle of the area's sky, for turning towards; o: origin in the world; f: audience side; view: the 看煙火視角 camera; water: [level, x0,x1,z0,z1] the reflections show on */
const STG={T:{n:"天后宮",o:[0,0],f:1,c:[0,40,-14],y0:3,run:temple,rs:1.55,see:[0,38],view:{cam:[0,6,50],tgt:[0,31,-14]}},
  S:{n:"海邊",o:[0,86],f:-1,c:[0,30,-50],y0:-1.4,run:sea,rs:1.36,see:[0,80],view:{cam:[0,5,68],tgt:[0,25,136]},water:[-1.35,-190,190,107,420]},
  W:{n:"天后小鎮",o:[29,-96],f:1,c:[0,40,-20],y0:.3,run:town,rs:1.3,see:[29,-62],view:{cam:[29,12.5,-54],tgt:[29,33.5,-118]}},
  F:{n:"森林",o:[66,-212],f:1,c:[0,60,0],y0:1,run:forest,rs:1.42,see:[58,-150],view:{cam:[58,14,-140],tgt:[66,45,-212]}},
  M:{n:"望月丘陵",o:[3000,0],f:1,c:[0,44,-20],y0:6,run:moon,rs:1.45,see:[3000,60],view:{cam:[3000,9.5,62],tgt:[3000,40,-20]}}};
let ST=STG.T, key="", ci=0, lastT=-1e9, seed=1, dead=false;
function build(k){ key=k; ST=STG[k]||STG.T; RS=ST.rs; OX=ST.o[0]; OZ=ST.o[1]; FL=ST.f; R=rng(seed^k.charCodeAt(0)*7919); CUE=[]; ST.run(); if(k==="T") letters(); CUE.sort((a,b)=>a.t-b.t); ci=0; for(const P of [PS,PL]){ P.D.fill(0); for(let i=0;i<P.used;i++) P.D[i*20+3]=1e6; P.lo=0; P.hi=Math.max(0,P.used-1); P.head=0; P.used=0; P.end=-1e9; }
  const w=ST.water; roots.forEach(o=>{ o.visible=!!w; }); if(w){ uni.uL.value=w[0]; uni.uW.value.set(w[1],w[2],w[3],w[4]); } }
/* (three sets the range's count back to −1 once it has really sent it; until then — frames nobody drew — the new range is joined to the waiting one, so no star is lost) */
function flush(P){ if(P.hi>=0){ const q=P.b.updateRange; let lo=P.lo*20, hi=(P.hi+1)*20; if(q.count>0){ lo=Math.min(lo,q.offset); hi=Math.max(hi,q.offset+q.count); } q.offset=lo; q.count=hi-lo; P.b.needsUpdate=true; P.lo=1e9; P.hi=-1; } P.g.instanceCount=P.used; P.peak=Math.max(P.peak,P.used); }
/* t: seconds since midnight (negative: the countdown); k: which area this player is in */
function tick(t,k){ if(dead) return false; if(k!==key||t<lastT-1){ build(k); } lastT=NOW=t; while(ci<CUE.length&&CUE[ci].t<=t+.02){ const q=CUE[ci++], late=t-q.t; if(late>21||(late>8&&q.t<LEN-29)) continue; q.f(late>.6); }
  if(PS.end<t&&PS.head){ PS.head=PS.used=0; } if(PL.end<t&&PL.head){ PL.head=PL.used=0; } flush(PS); flush(PL);
  const asp=A.aspect(); uni.uT.value=t; uni.uAsp.value=asp; uni.uMinW.value=Math.max(.0013,A.px()*(LOW?1.25:1.1)); if(!root.parent) A.scene.add(root); root.visible=PS.used+PL.used>0; return t<LEN+3; }
function end(){ dead=true; if(root.parent) root.parent.remove(root); for(const P of [PS,PL]) P.g.dispose(); mat.dispose(); mir.dispose(); }
/* the evening's small ones (主委 12/28 15:40「放個兩三發那種 小型煙火 便宜煙火」): the same stars and shells, a tenth of the size, set off wherever the game says. at(now) → adds one; run(now) → draws, false when all is dark again */
function small(t,k,x,y,z,h,r,c,dur){ ST={y0:y,c:[x,y,z]}; OX=OZ=0; FL=1; RS=1; const o={from:[x,y+.2,z],fl:.5+h*.045}, X=x+(R()-.5)*2, Z=z+(R()-.5)*2;
  if(k==="gerb") gerb(t,x,y+.1,z,dur||3,2.6,c,{n:9,sp:.5}); else if(k==="ball"){ comet(t,x,y+.3,z,(R()-.5)*.35,h,c,{fl:.75,s:1.1,pop:14,lz:(R()-.5)*.3}); snd(t,"lift",x,y,z); snd(t+.75,"pop",x,y+h,z); }
  else { shell(t+o.fl,k,X,y+h,Z,r,c,o); } CUE.sort((a,b)=>a.t-b.t); }
function run(t){ if(dead) return false; NOW=t; while(CUE.length&&CUE[0].t<=t+.02){ const q=CUE.shift(); q.f(t-q.t>.6); } flush(PS); flush(PL); uni.uT.value=t; uni.uAsp.value=A.aspect(); uni.uMinW.value=Math.max(.0016,A.px()*1.3); const on=CUE.length>0||PS.end>t||PL.end>t; if(on&&!root.parent) A.scene.add(root); root.visible=PS.used+PL.used>0; if(!on){ if(root.parent) root.parent.remove(root); for(const P of [PS,PL]) P.head=P.used=0; } return on; }
return {tick,end,root,LEN,STG,small,run,rnd:s=>{ R=rng(s|0); },at:k=>STG[k].see,view:k=>({n:"看"+STG[k].n+"全景",cam:STG[k].view.cam,tgt:STG[k].view.tgt}),seed:s=>{ seed=s|0; },stat:()=>({key,ci,n:CUE.length,s:PS.used,l:PL.used,sp:PS.peak,lp:PL.peak,lost}),reset:()=>{ lastT=1e9; }};
};
